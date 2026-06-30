const express = require('express');
const router  = express.Router();

// Static safety centers data (replace with DB or Google Places API in production)
const CENTERS = [
  { id: 1, name: "Sakhi One Stop Centre", type: "one_stop", lat: 28.6327, lng: 77.2195, phone: "181", open24h: true, address: "Connaught Place, New Delhi" },
  { id: 2, name: "Women Helpline — Delhi Police", type: "police", lat: 28.6290, lng: 77.2260, phone: "1091", open24h: true, address: "MG Road, New Delhi" },
  { id: 3, name: "Jagori Women NGO", type: "ngo", lat: 28.6355, lng: 77.2235, phone: "011-26692700", open24h: false, address: "Janpath Road, New Delhi" },
  { id: 4, name: "Nirbhaya Fund Centre", type: "counselling", lat: 28.6310, lng: 77.2175, phone: "011-23388000", open24h: false, address: "Central Park, New Delhi" },
  { id: 5, name: "AIIMS Emergency", type: "hospital", lat: 28.6340, lng: 77.2280, phone: "011-26588500", open24h: true, address: "Parliament Street, New Delhi" },
  { id: 6, name: "iCall Counselling", type: "counselling", lat: 28.6270, lng: 77.2215, phone: "9152987821", open24h: false, address: "Rajpath, New Delhi" }
];

// GET /api/centers — all centers, optionally sorted by proximity
router.get('/', (req, res) => {
  const { lat, lng } = req.query;
  let centers = [...CENTERS];
  if (lat && lng) {
    const userLat = parseFloat(lat), userLng = parseFloat(lng);
    centers = centers.map(c => ({
      ...c,
      distanceKm: +(Math.sqrt(Math.pow(c.lat - userLat, 2) + Math.pow(c.lng - userLng, 2)) * 111).toFixed(2)
    })).sort((a, b) => a.distanceKm - b.distanceKm);
  }
  res.json(centers);
});

module.exports = router;
