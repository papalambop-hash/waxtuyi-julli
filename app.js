
/* ==================================
   WAXTUYI JULLI
   Prayer times - Fatick, Senegal
================================== */

let LATITUDE = 14.33;
let LONGITUDE = -16.41;
const TIME_ZONE = "Africa/Dakar";
let currentLocation = "Fatick";
const LOCATION_STORAGE_KEY = "waxtuyiCurrentLocation";

function updateLocationHeading() {
  document.getElementById("location-name").textContent =
    currentLocation;
}

const prayerNames = {
  subh: "Subë",
  dhuhr: "Tisbaar",
  asr: "Takusaan",
  maghrib: "Timis",
  isha: "Géé"
};

let audioContext = null;
let alarmInterval = null;
let currentAlertKey = null;
let dismissedAlerts = new Set();
let prayerSchedule = [];

/* ---------- TIME HELPERS ---------- */

function formatTime(date) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIME_ZONE
  }).format(date);
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

function getFatickDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const result = {};
  parts.forEach(part => result[part.type] = part.value);
  return result;
}

function makeFatickTime(hour, minute, date = new Date()) {
  const parts = getFatickDate(date);

  return new Date(
    `${parts.year}-${parts.month}-${parts.day}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+00:00`
  );
}

/* ---------- SUNRISE AND SUNSET ---------- */
async function getSunTimes(date = new Date()) {
  const parts = getFatickDate(date);
  const dateString = `${parts.year}-${parts.month}-${parts.day}`;

  const url =
    `https://api.sunrise-sunset.org/json?lat=${LATITUDE}&lng=${LONGITUDE}&date=${dateString}&formatted=0`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Sunrise service unavailable");
  }

  const data = await response.json();

  if (data.status !== "OK") {
    throw new Error("Sunrise data unavailable");
  }

  return {
    sunrise: new Date(data.results.sunrise),
    sunset: new Date(data.results.sunset)
  };
}
/* ---------- PRAYER CALCULATIONS ---------- */
updateLocationHeading();
async function loadPrayerTimes() {
  try {
    const today = new Date();

    const yesterday = new Date(today);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);

    const tomorrow = new Date(today);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

    const dates = [yesterday, today, tomorrow];
    const newSchedule = [];

    for (const date of dates) {
      const sun = await getSunTimes(date);
      const parts = getFatickDate(date);

      const month = Number(parts.month);
      const day = Number(parts.day);

      const earlySeason =
        (month > 9 || (month === 9 && day >= 15)) ||
        (month < 2 || (month === 2 && day <= 14));

      const subh = addMinutes(sun.sunrise, -60);
      const dhuhr = makeFatickTime(14, 15, date);

      const asr = earlySeason
        ? makeFatickTime(16, 45, date)
        : makeFatickTime(17, 0, date);

      const maghrib = sun.sunset;
      const isha = addMinutes(sun.sunset, 60);

      newSchedule.push(
        { name: prayerNames.subh, time: subh },
        { name: prayerNames.dhuhr, time: dhuhr },
        { name: prayerNames.asr, time: asr },
        { name: prayerNames.maghrib, time: maghrib },
        { name: prayerNames.isha, time: isha }
      );
    }

    prayerSchedule = newSchedule.sort(
      (a, b) => a.time.getTime() - b.time.getTime()
    );

    savePrayerTimes();
    updatePrayerCards();

    console.log(
      `${currentLocation} prayer times updated for yesterday, today and tomorrow.`
    );

  } catch (error) {
    console.error("Prayer time update failed:", error);
    loadSavedPrayerTimes();
  }
}

/* ---------- OFFLINE STORAGE ---------- */

function savePrayerTimes() {
  localStorage.setItem(
    "waxtuyiPrayerTimes",
    JSON.stringify(
      prayerSchedule.map(prayer => ({
        name: prayer.name,
        time: prayer.time.toISOString()
      }))
    )
  );
}

function loadSavedPrayerTimes() {
  const saved = localStorage.getItem("waxtuyiPrayerTimes");

  if (!saved) {
    document.getElementById("coming-name").textContent =
      "Horaires indisponibles";
    return;
  }

  prayerSchedule = JSON.parse(saved).map(prayer => ({
    name: prayer.name,
    time: new Date(prayer.time)
  }));

  updatePrayerCards();
}

/* ---------- PREVIOUS AND COMING ---------- */

function updatePrayerCards() {
  const now = new Date();

  const previous = [...prayerSchedule]
    .reverse()
    .find(prayer => prayer.time <= now);

  const coming = prayerSchedule.find(
    prayer => prayer.time > now
  );

  if (previous) {
    document.getElementById("previous-name").textContent =
      previous.name;

    document.getElementById("previous-time").textContent =
      formatTime(previous.time);
  }

  if (coming) {
    document.getElementById("coming-name").textContent =
      coming.name;

    document.getElementById("coming-time").textContent =
      formatTime(coming.time);
  }

  checkPrayerAlert(now);
}

/* ---------- SOUND AND VIBRATION ---------- */

async function enableAudio() {
  try {
    if (!audioContext) {
      audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();
    }

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }
  } catch (error) {
    console.error("Audio unavailable:", error);
  }
}

function playBeep() {
  if (!audioContext || audioContext.state !== "running") return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.frequency.value = 880;
  gain.gain.value = 0.12;

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.4);
} const adhanAudio = new Audio("audio/azan.mp3");

function startAlarm() {
  stopAlarm();

  adhanAudio.currentTime = 0;
  adhanAudio.loop = true;

  adhanAudio.play().catch(error => {
    console.log("Adhan playback error:", error);
  });

  if ("vibrate" in navigator) {
    navigator.vibrate([500, 300, 500, 300, 500]);
  }
}
 function stopAlarm() {
  adhanAudio.pause();
  adhanAudio.currentTime = 0;

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  if ("vibrate" in navigator) {
    navigator.vibrate(0);
  }
}
/* ---------- PRAYER ALERT ---------- */

function showPrayerAlert(prayer, key) {
  currentAlertKey = key;

  const alertBox = document.getElementById("alert");

  document.getElementById("alert-name").textContent =
    prayer.name;

  document.getElementById("alert-message").textContent =
    "C'est bientôt l'heure de la prière";

  alertBox.classList.remove("hidden");

  startAlarm();
}

function closePrayerAlert() {
  document.getElementById("alert").classList.add("hidden");

  stopAlarm();

  if (currentAlertKey) {
    dismissedAlerts.add(currentAlertKey);
  }

  currentAlertKey = null;
}

function checkPrayerAlert(now) {
  for (const prayer of prayerSchedule) {
    const key =
      prayer.name + "-" + prayer.time.toISOString();

    const minutesUntil =
      (prayer.time.getTime() - now.getTime()) / 60000;

    if (
      minutesUntil <= 5 &&
      minutesUntil > 0 &&
      !dismissedAlerts.has(key)
    ) {
      if (currentAlertKey !== key) {
        showPrayerAlert(prayer, key);
      }
      return;
    }

    if (
      currentAlertKey === key &&
      minutesUntil <= -2
    ) {
      closePrayerAlert();
    }
  }
}

/* ---------- USER INTERACTION ---------- */

// First user tap enables audio in the browser.
document.addEventListener("pointerdown", enableAudio, {
  once: true
});

// Tap anywhere on the alert to dismiss it.
document.getElementById("alert").addEventListener(
  "click",
  closePrayerAlert
);

/* ---------- SERVICE WORKER ---------- */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .then(() => console.log("Waxtuyi Julli: Offline ready"))
      .catch(error => console.error("Service worker:", error));
  });
}
/* ---------- DAILY MIDNIGHT UPDATE ---------- */
/* ---------- START APP ---------- */

restoreCurrentLocation();

// Load today's prayer times immediately.
loadPrayerTimes();

// Check prayer alerts every second.
setInterval(() => {
  checkPrayerAlert(new Date());
}, 1000);

// Schedule the next midnight update.
scheduleMidnightUpdate();

// Refresh when Grandpa opens or returns to the app.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    loadPrayerTimes();
  }
});
function scheduleMidnightUpdate() {
  const parts = getFatickDate();

  const nextMidnight = new Date(Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day) + 1,
    0, 0, 5
  ));

  const delay = nextMidnight.getTime() - Date.now();

  setTimeout(async () => {
    console.log("Midnight prayer update starting...");

    await loadPrayerTimes();

    scheduleMidnightUpdate();
  }, delay);
}


/* ---------- SAVED LOCATION ---------- */

function saveCurrentLocation() {
  localStorage.setItem(
    LOCATION_STORAGE_KEY,
    JSON.stringify({
      name: currentLocation,
      lat: LATITUDE,
      lon: LONGITUDE
    })
  );
}

function restoreCurrentLocation() {
  const saved = localStorage.getItem(LOCATION_STORAGE_KEY);

  if (!saved) {
    saveCurrentLocation();
    return;
  }

  try {
    const location = JSON.parse(saved);

    if (
      typeof location.name === "string" &&
      Number.isFinite(location.lat) &&
      Number.isFinite(location.lon)
    ) {
      currentLocation = location.name;
      LATITUDE = location.lat;
      LONGITUDE = location.lon;
      updateLocationHeading();
    }
  } catch (error) {
    console.error("Saved location could not be restored:", error);
    saveCurrentLocation();
  }
}



/* ---------- GPS LOCATION DETECTION ---------- */

const HOME_LOCATION = {
  name: "Fatick",
  lat: 14.33,
  lon: -16.41
};

function confirmNewLocation(location) {
  currentLocation = location.name;
  LATITUDE = location.lat;
  LONGITUDE = location.lon;

  saveCurrentLocation();
  updateLocationHeading();

  document.getElementById("travel-panel").classList.add("hidden");

  console.log("Confirmed location:", currentLocation);

  loadPrayerTimes();
}

function detectCurrentPosition() {
  const detectButton = document.getElementById("detect-location");
  const travelPanel = document.getElementById("travel-panel");
  const travelMessage = document.getElementById("travel-message");
  const travelOptions = document.getElementById("travel-options");

  if (!navigator.geolocation) {
    travelMessage.textContent = "La géolocalisation n'est pas disponible.";
    travelOptions.replaceChildren();
    travelPanel.classList.remove("hidden");
    return;
  }

  detectButton.disabled = true;
  detectButton.textContent = "Recherche de votre position...";

  navigator.geolocation.getCurrentPosition(
    position => {
      detectButton.disabled = false;
      detectButton.textContent = "📍 Détecter ma position";

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      const distance = getDistanceKm(
        LATITUDE,
        LONGITUDE,
        latitude,
        longitude
      );

      console.log("Distance from saved location:", distance.toFixed(1), "km");

      if (distance < 30) {
        travelPanel.classList.add("hidden");
        console.log("Still near confirmed location:", currentLocation);
        return;
      }

      const suggestions = findNearestDepartments(
        latitude,
        longitude,
        4
      );

      travelMessage.textContent =
        "Vous êtes à environ " +
        Math.round(distance) +
        " km de " +
        currentLocation +
        ". Choisissez votre nouvelle destination :";

      travelOptions.replaceChildren();

      suggestions.forEach(department => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent =
          department.name +
          " (" +
          department.region +
          ") — " +
          Math.round(department.distanceKm) +
          " km";

        button.addEventListener("click", () => {
          confirmNewLocation(department);
        });

        travelOptions.appendChild(button);
      });

      travelPanel.classList.remove("hidden");
    },

    error => {
      detectButton.disabled = false;
      detectButton.textContent = "📍 Détecter ma position";

      travelOptions.replaceChildren();

      if (error.code === 1) {
        travelMessage.textContent =
          "Autorisez la localisation dans votre navigateur pour continuer.";
      } else if (error.code === 2) {
        travelMessage.textContent =
          "Votre position est actuellement indisponible.";
      } else {
        travelMessage.textContent =
          "La recherche de position a expiré. Réessayez.";
      }

      travelPanel.classList.remove("hidden");

      console.error("GPS error:", error.message);
    },

    {
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: 300000
    }
  );
}

/* ---------- LOCATION BUTTONS ---------- */

document.getElementById("detect-location").addEventListener(
  "click",
  detectCurrentPosition
);

document.getElementById("return-home").addEventListener(
  "click",
  () => {
    confirmNewLocation(HOME_LOCATION);
  }
);

/* ---------- AUTOMATIC GPS CHECK ON OPEN ---------- */

detectCurrentPosition();




