const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reporter:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  anonymous: { type: Boolean, default: true },
  title:     { type: String, required: true },
  type:      { type: String, enum: ['dark_lane','harassment','broken_light','unsafe_toilet','other'], required: true },
  severity:  { type: String, enum: ['high','med','safe'], default: 'med' },
  severityScore: { type: Number, default: 3 },
  location:  { type: String, required: true },
  lat:       { type: Number, required: true },
  lng:       { type: Number, required: true },
  description: { type: String, default: '' },
  aiTag:     { type: String, default: '' },
  confirmed: { type: Number, default: 0 },
  status:    { type: String, enum: ['Open','Authority notified','Resolved'], default: 'Open' }
}, { timestamps: true });

reportSchema.index({ lat: 1, lng: 1 });
module.exports = mongoose.model('Report', reportSchema);
