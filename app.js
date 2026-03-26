// ===== MAP SETUP =====
const map = L.map('map').setView([42.8746, 74.5698], 15);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// ===== LOCATIONS =====
const locations = [
  { name: "Ala-Too Square", lat: 42.8746, lng: 74.6122 },
  { name: "Osh Bazaar", lat: 42.8765, lng: 74.5678 },
  { name: "Alatoo Business College", lat: 42.8782, lng: 74.6043 },
  { name: "Dolon Omurzakov Stadium", lat: 42.880175, lng: 74.597939 }
];

// ===== GAME STATE =====
let target;
let markers = [];
let lines = [];
let hintCircle;
let radius = 1000; // meters

function pickTarget() {
    target = locations[Math.floor(Math.random() * locations.length)];
    console.log("Picked target:", target); // for debugging
    document.getElementById("targetInfo").innerText = `Target: ${target.name}`;
  }

// ===== DISTANCE FUNCTION =====
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI/180;
  const dLon = (lon2 - lon1) * Math.PI/180;
  const a =
    Math.sin(dLat/2)**2 +
    Math.cos(lat1*Math.PI/180) *
    Math.cos(lat2*Math.PI/180) *
    Math.sin(dLon/2)**2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

// ===== GAME FUNCTIONS =====
function clearMap() {
  markers.forEach(m => map.removeLayer(m));
  lines.forEach(l => map.removeLayer(l));
  if (hintCircle) map.removeLayer(hintCircle);
  markers = [];
  lines = [];
}

function startHint() {
  radius = 1000;
  hintCircle = L.circle([target.lat, target.lng], {
    radius,
    color: 'blue',
    fillColor: null,
    opacity: 0.7,
    fillOpacity: 0
  }).addTo(map);
}

function newRound() {
    clearMap();
    pickTarget();      // <- must call first
    startHint();
  }

// ===== CLICK HANDLER =====
map.on('click', (e) => {
  const { lat, lng } = e.latlng;
  const distance = getDistance(lat, lng, target.lat, target.lng);

  // markers
  markers.push(L.marker([lat, lng], { title: "Your Guess" }).addTo(map));
  markers.push(L.marker([target.lat, target.lng], { title: "Real Location" }).addTo(map));

  // line
  lines.push(L.polyline([[lat, lng], [target.lat, target.lng]], { color: 'red' }).addTo(map));

  alert(`You are ${distance.toFixed(2)} km away`);
});

// ===== SHRINK BUTTON =====
document.getElementById("shrinkHintBtn").addEventListener("click", () => {
  if (radius > 100) {
    radius -= 100; // shrink by 100m per click
    hintCircle.setRadius(radius);
  }
});

// ===== NEXT ROUND BUTTON =====
document.getElementById("nextRoundBtn").addEventListener("click", () => {
  newRound();
});

// ===== START FIRST ROUND =====
newRound();