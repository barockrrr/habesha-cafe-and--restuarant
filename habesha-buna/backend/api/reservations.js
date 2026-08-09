const express = require('express');
const router = express.Router();
const { createReservation, getReservations } = require('../utils/db');
const { sendReservationEmails } = require('../utils/email');

// POST /api/reservations
router.post('/', async (req, res) => {
  const { name, email, phone, date, time, guests, message } = req.body;

  // Validate
  if (!name || !email || !date || !time || !guests) {
    return res.status(400).json({ error: 'All required fields must be filled.' });
  }

  try {
    const reservation = {
      id: 'RES-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(),
      name,
      email,
      phone: phone || '',
      date,
      time,
      guests: parseInt(guests),
      message: message || '',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    // Save to database
    await createReservation(reservation);

    // Send emails (optional – skip if email not configured)
    try {
      await sendReservationEmails(reservation);
    } catch (emailError) {
      console.warn('⚠️ Email not sent:', emailError.message);
    }

    res.status(201).json({
      success: true,
      reference: reservation.id,
      message: 'Reservation confirmed! Check your email.'
    });
  } catch (error) {
    console.error('Reservation error:', error);
    res.status(500).json({ error: 'Failed to create reservation. Please try again.' });
  }
});

// GET /api/reservations (admin only)
router.get('/', async (req, res) => {
  const auth = req.headers.authorization;
  if (auth !== `Bearer ${process.env.ADMIN_TOKEN || 'test-admin-123'}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const reservations = await getReservations();
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reservations.' });
  }
});

module.exports = router;