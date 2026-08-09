const mongoose = require('mongoose');

const ReservationSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    default: () => 'RES-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase()
  },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: '' },
  date: { type: String, required: true },
  time: { type: String, required: true },
  guests: { type: Number, required: true, min: 1 },
  message: { type: String, default: '' },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'completed', 'no-show'],
    default: 'confirmed'
  },
  createdAt: { type: Date, default: Date.now }
});

// Index for faster queries
ReservationSchema.index({ date: 1, time: 1 });
ReservationSchema.index({ email: 1 });
ReservationSchema.index({ createdAt: -1 });

module.exports = mongoose.models.Reservation || mongoose.model('Reservation', ReservationSchema);