const express   = require('express');
const auth      = require('../middleware/auth');
const Contact   = require('../models/Contact');
const { sendSOS } = require('../config/mailer');
const router    = express.Router();

// POST /api/sos/trigger
router.post('/trigger', auth, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (!lat || !lng) return res.status(400).json({ error: 'Location required for SOS' });

    const contacts = await Contact.find({ owner: req.user._id });
    const io = req.app.get('io');

    // Real-time SOS to all contacts
    contacts.forEach(c => {
      if (c.userId) io.to('user:' + c.userId).emit('sos:alert', {
        userId: req.user._id, name: req.user.name, lat, lng, time: Date.now()
      });
    });

    // Email every contact that has an email
    const emailContacts = contacts.filter(c => c.email);
    const results = await Promise.allSettled(emailContacts.map(c =>
      sendSOS({ to: c.email, name: c.name, senderName: req.user.name, lat, lng })
    ));

    res.json({ success: true, notified: results.filter(r => r.status === 'fulfilled').length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
