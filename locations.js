const senegalDepartments = [
  // Dakar
  { name: "Dakar", region: "Dakar", lat: 14.6937, lon: -17.4441 },
  { name: "Guédiawaye", region: "Dakar", lat: 14.7761, lon: -17.3956 },
  { name: "Keur Massar", region: "Dakar", lat: 14.7819, lon: -17.3081 },
  { name: "Pikine", region: "Dakar", lat: 14.7645, lon: -17.3907 },
  { name: "Rufisque", region: "Dakar", lat: 14.7167, lon: -17.2667 },

  // Diourbel
  { name: "Bambey", region: "Diourbel", lat: 14.7000, lon: -16.4500 },
  { name: "Diourbel", region: "Diourbel", lat: 14.6500, lon: -16.2333 },
  { name: "Mbacké", region: "Diourbel", lat: 14.8000, lon: -15.9000 },

  // Fatick
  { name: "Fatick", region: "Fatick", lat: 14.3333, lon: -16.4167 },
  { name: "Foundiougne", region: "Fatick", lat: 14.1333, lon: -16.4667 },
  { name: "Gossas", region: "Fatick", lat: 14.5000, lon: -16.0667 },

  // Kaffrine
  { name: "Birkelane", region: "Kaffrine", lat: 14.1667, lon: -15.7500 },
  { name: "Kaffrine", region: "Kaffrine", lat: 14.1000, lon: -15.5500 },
  { name: "Koungheul", region: "Kaffrine", lat: 13.9833, lon: -14.8000 },
  { name: "Malem Hodar", region: "Kaffrine", lat: 13.8500, lon: -15.0500 },

  // Kaolack
  { name: "Guinguinéo", region: "Kaolack", lat: 14.2667, lon: -15.9500 },
  { name: "Kaolack", region: "Kaolack", lat: 14.1500, lon: -16.0833 },
  { name: "Nioro du Rip", region: "Kaolack", lat: 13.7500, lon: -15.8000 },

  // Kédougou
  { name: "Kédougou", region: "Kédougou", lat: 12.5500, lon: -12.1833 },
  { name: "Salémata", region: "Kédougou", lat: 12.6333, lon: -12.8167 },
  { name: "Saraya", region: "Kédougou", lat: 12.8167, lon: -11.8000 },

  // Kolda
  { name: "Kolda", region: "Kolda", lat: 12.8833, lon: -14.9500 },
  { name: "Médina Yoro Foulah", region: "Kolda", lat: 13.6167, lon: -14.8833 },
  { name: "Vélingara", region: "Kolda", lat: 13.1500, lon: -14.1167 },

  // Louga
  { name: "Kébémer", region: "Louga", lat: 15.0833, lon: -16.4333 },
  { name: "Linguère", region: "Louga", lat: 15.3833, lon: -15.1167 },
  { name: "Louga", region: "Louga", lat: 15.6167, lon: -16.2167 },

  // Matam
  { name: "Kanel", region: "Matam", lat: 15.5000, lon: -13.1833 },
  { name: "Matam", region: "Matam", lat: 15.6500, lon: -13.2500 },
  { name: "Ranérou Ferlo", region: "Matam", lat: 15.3000, lon: -13.9667 },

  // Saint-Louis
  { name: "Dagana", region: "Saint-Louis", lat: 16.5167, lon: -15.5000 },
  { name: "Podor", region: "Saint-Louis", lat: 16.6500, lon: -14.9667 },
  { name: "Saint-Louis", region: "Saint-Louis", lat: 16.0333, lon: -16.5000 },

  // Sédhiou
  { name: "Bounkiling", region: "Sédhiou", lat: 13.1500, lon: -15.6667 },
  { name: "Goudomp", region: "Sédhiou", lat: 12.5667, lon: -15.8333 },
  { name: "Sédhiou", region: "Sédhiou", lat: 12.7000, lon: -15.5500 },

  // Tambacounda
  { name: "Bakel", region: "Tambacounda", lat: 14.9000, lon: -12.4667 },
  { name: "Goudiry", region: "Tambacounda", lat: 14.1833, lon: -12.7167 },
  { name: "Koumpentoum", region: "Tambacounda", lat: 13.9833, lon: -14.0000 },
  { name: "Tambacounda", region: "Tambacounda", lat: 13.7667, lon: -13.6667 },

  // Thiès
  { name: "Mbour", region: "Thiès", lat: 14.4167, lon: -16.9667 },
  { name: "Thiès", region: "Thiès", lat: 14.7833, lon: -16.9167 },
  { name: "Tivaouane", region: "Thiès", lat: 15.0833, lon: -16.7167 },

  // Ziguinchor
  { name: "Bignona", region: "Ziguinchor", lat: 12.8000, lon: -16.2333 },
  { name: "Oussouye", region: "Ziguinchor", lat: 12.4833, lon: -16.5333 },
  { name: "Ziguinchor", region: "Ziguinchor", lat: 12.5833, lon: -16.2667 }
];

console.log("Senegal departments loaded:", senegalDepartments.length);

// Calculate straight-line distance between two GPS positions.
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const earthRadius = 6371;

  const toRadians = degrees => degrees * Math.PI / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
}

// Return the four nearest department reference points.
function findNearestDepartments(latitude, longitude, limit = 4) {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Invalid GPS coordinates");
  }

  return senegalDepartments
    .map(department => ({
      ...department,
      distanceKm: getDistanceKm(
        latitude,
        longitude,
        department.lat,
        department.lon
      )
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}


// Check whether the user has travelled at least 30 km from home.
function hasTravelledFromHome(latitude, longitude) {
  const homeLatitude = 14.3333;
  const homeLongitude = -16.4167;
  const travelThresholdKm = 30;

  const distance = getDistanceKm(
    homeLatitude,
    homeLongitude,
    latitude,
    longitude
  );

  return distance >= travelThresholdKm;
}


// Suggest nearby departments only after significant travel.
function getTravelSuggestions(latitude, longitude) {
  if (!hasTravelledFromHome(latitude, longitude)) {
    return [];
  }

  return findNearestDepartments(latitude, longitude, 4);
}

