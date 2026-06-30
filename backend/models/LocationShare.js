const mongoose = require('mongoose');

const locationShareSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lat:       { type: Number, required: true },
  lng:       { type: Number, required: true },
  sharedAt:  { type: Date, default: Date.now },
  isSOS:     { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('LocationShare', locationShareSchema);
