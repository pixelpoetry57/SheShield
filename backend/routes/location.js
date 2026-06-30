const express       = require('express');
const auth          = require('../middleware/auth');
const Contact       = require('../models/Contact');
const LocationShare = require('../models/LocationShare');
const { sendLocationShare } = require('../config/mailer');
const router        = express.Router();

// POST /api/location/share — called on app open or periodic update
router.post('/share', auth, async (req, res) => {
  try {
    const { lat, lng, notifyContacts = true } = req.body;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    await LocationShare.create({ user: req.user._id, lat, lng });

    // Emit real-time to socket contacts
    const contacts = await Contact.find({ owner: req.user._id });
    const io = req.app.get('io');
    contacts.forEach(c => {
      if (c.userId) io.to('user:' + c.userId).emit('contact:location', { userId: req.user._id, lat, lng });
    });

    // Send email if first share of session (notifyContacts flag)
    if (notifyContacts) {
      const emailContacts = contacts.filter(c => c.email);
      await Promise.allSettled(emailContacts.map(c =>
        sendLocationShare({ to: c.email, name: c.name, senderName: req.user.name, lat, lng })
      ));
    }

    res.json({ success: true, sharedWith: contacts.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
