const express = require('express');
const Report  = require('../models/Report');
const auth    = require('../middleware/auth');
const router  = express.Router();

// GET /api/reports — all reports (optionally filtered by radius)
router.get('/', async (req, res) => {
  try {
    const { lat, lng, radius = 5000, severity } = req.query;
    let query = {};
    if (severity && severity !== 'all') query.severity = severity;
    if (lat && lng) {
      const R = 6371000;
      const latDelta = parseFloat(radius) / R * (180 / Math.PI);
      const lngDelta = latDelta / Math.cos(parseFloat(lat) * Math.PI / 180);
      query.lat = { $gte: parseFloat(lat) - latDelta, $lte: parseFloat(lat) + latDelta };
      query.lng = { $gte: parseFloat(lng) - lngDelta, $lte: parseFloat(lng) + lngDelta };
    }
    const reports = await Report.find(query).sort({ createdAt: -1 }).limit(100);
    res.json(reports);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/reports — create a report
router.post('/', auth, async (req, res) => {
  try {
    const { title, type, severity, severityScore, location, lat, lng, description, anonymous } = req.body;
    const report = await Report.create({
      reporter: anonymous ? null : req.user._id,
      anonymous: !!anonymous,
      title, type, severity, severityScore, location, lat, lng, description
    });
    req.app.get('io').emit('report:new', report);
    res.status(201).json(report);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH /api/reports/:id/verify — confirm a report
router.patch('/:id/verify', async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { $inc: { confirmed: 1 } }, { new: true });
    if (!report) return res.status(404).json({ error: 'Report not found' });
    req.app.get('io').emit('report:verified', report);
    res.json(report);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
