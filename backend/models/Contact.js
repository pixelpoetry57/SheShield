const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  owner:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, required: true },
  email:    { type: String, default: '' },
  relation: { type: String, enum: ['Family','Friend','Partner','Colleague','Other'], default: 'Other' },
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);
