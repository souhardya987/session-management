const mongoose = require('mongoose');

const expertSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  experience: { type: Number, required: true }, // years
  rating: { type: Number, required: true, default: 0 },
  avatar: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Expert', expertSchema);
