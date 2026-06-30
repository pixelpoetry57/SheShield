const express  = require('express');
const Contact  = require('../models/Contact');
const auth     = require('../middleware/auth');
const router   = express.Router();

router.get('/', auth, async (req, res) => {
  const contacts = await Contact.find({ owner: req.user._id });
  res.json(contacts);
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, phone, email, relation } = req.body;
    const contact = await Contact.create({ owner: req.user._id, name, phone, email, relation });
    res.status(201).json(contact);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  await Contact.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  res.json({ success: true });
});

module.exports = router;
