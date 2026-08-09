const express = require('express');
const router = express.Router();
const { getReservations, getOrders } = require('../utils/db');

// Auth middleware
const isAdmin = (req, res, next) => {
  const auth = req.headers.authorization;
  if (auth && auth === `Bearer ${process.env.ADMIN_TOKEN || 'test-admin-123'}`) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
};

// GET /api/admin/reservations
router.get('/reservations', isAdmin, async (req, res) => {
  try {
    const reservations = await getReservations();
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reservations.' });
  }
});

// GET /api/admin/orders
router.get('/orders', isAdmin, async (req, res) => {
  try {
    const orders = await getOrders();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// GET /api/admin/stats
router.get('/stats', isAdmin, async (req, res) => {
  try {
    const reservations = await getReservations();
    const orders = await getOrders();

    // Calculate total revenue
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);

    res.json({
      totalReservations: reservations.length,
      totalOrders: orders.length,
      totalRevenue: totalRevenue,
      recentReservations: reservations.slice(-5),
      recentOrders: orders.slice(-5)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

module.exports = router;