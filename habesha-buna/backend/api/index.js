require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB } = require('../config/database');
const Reservation = require('../models/Reservation');
const Order = require('../models/Order');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// MIDDLEWARE
// ============================================================
app.use(cors());
app.use(express.json());

// ============================================================
// DATABASE CONNECTION (with fallback)
// ============================================================
let dbConnected = false;
let fallbackReservations = [];
let fallbackOrders = [];

// Try to connect to MongoDB
(async function initDB() {
  try {
    await connectDB();
    dbConnected = true;
    console.log('✅ Using MongoDB database');
  } catch (error) {
    console.warn('⚠️ MongoDB connection failed. Using in-memory fallback.');
    console.warn('   Set MONGODB_URI in .env to enable persistent storage.');
    dbConnected = false;
  }
})();

// ============================================================
// DATABASE HELPERS (works with both MongoDB and fallback)
// ============================================================
async function getReservations() {
  if (dbConnected) {
    return await Reservation.find().sort({ createdAt: -1 });
  }
  return fallbackReservations;
}

async function createReservation(data) {
  if (dbConnected) {
    const reservation = new Reservation(data);
    await reservation.save();
    return reservation;
  }
  const reservation = {
    ...data,
    id: data.id || 'RES-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(),
    createdAt: new Date().toISOString()
  };
  fallbackReservations.push(reservation);
  return reservation;
}

async function getOrders() {
  if (dbConnected) {
    return await Order.find().sort({ createdAt: -1 });
  }
  return fallbackOrders;
}

async function createOrder(data) {
  if (dbConnected) {
    const order = new Order(data);
    await order.save();
    return order;
  }
  const order = {
    ...data,
    id: data.id || 'ORD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(),
    createdAt: new Date().toISOString()
  };
  fallbackOrders.push(order);
  return order;
}

async function getOrderStats() {
  if (dbConnected) {
    const [totalOrders, totalRevenue, statusCounts] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);
    return {
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      statusCounts: statusCounts.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {})
    };
  }
  return {
    totalOrders: fallbackOrders.length,
    totalRevenue: fallbackOrders.reduce((sum, o) => sum + (o.total || 0), 0),
    statusCounts: {}
  };
}

// ============================================================
// API: RESERVATIONS
// ============================================================
app.post('/api/reservations', async (req, res) => {
  const { name, email, phone, date, time, guests, message } = req.body;

  if (!name || !email || !date || !time || !guests) {
    return res.status(400).json({ error: 'All required fields must be filled.' });
  }

  try {
    const reservation = await createReservation({
      name,
      email,
      phone: phone || '',
      date,
      time,
      guests: parseInt(guests),
      message: message || '',
      status: 'confirmed'
    });

    console.log(`✅ Reservation created: ${reservation.id}`);

    res.status(201).json({
      success: true,
      reference: reservation.id,
      message: 'Reservation confirmed!'
    });
  } catch (error) {
    console.error('Reservation error:', error);
    res.status(500).json({ error: 'Failed to create reservation.' });
  }
});

app.get('/api/reservations', async (req, res) => {
  const token = req.headers.authorization;
  if (token !== `Bearer ${process.env.ADMIN_TOKEN || 'test-admin-123'}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const reservations = await getReservations();
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reservations.' });
  }
});

// ============================================================
// API: ORDERS
// ============================================================
app.post('/api/orders', async (req, res) => {
  const { items, total, customer, deliveryAddress, paymentMethod } = req.body;

  if (!items || !items.length || !customer?.name || !customer?.email) {
    return res.status(400).json({ error: 'Order details incomplete.' });
  }

  try {
    const order = await createOrder({
      items,
      total,
      customer,
      deliveryAddress: deliveryAddress || '',
      paymentMethod: paymentMethod || 'cash',
      status: 'received'
    });

    console.log(`✅ Order created: ${order.id}`);

    res.status(201).json({
      success: true,
      reference: order.id,
      message: 'Order placed successfully!'
    });
  } catch (error) {
    console.error('Order error:', error);
    res.status(500).json({ error: 'Failed to place order.' });
  }
});

app.get('/api/orders', async (req, res) => {
  const token = req.headers.authorization;
  if (token !== `Bearer ${process.env.ADMIN_TOKEN || 'test-admin-123'}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const orders = await getOrders();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// ============================================================
// API: ADMIN STATS
// ============================================================
app.get('/api/admin/stats', async (req, res) => {
  const token = req.headers.authorization;
  if (token !== `Bearer ${process.env.ADMIN_TOKEN || 'test-admin-123'}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const stats = await getOrderStats();
    const reservations = await getReservations();
    res.json({
      totalReservations: reservations.length,
      totalOrders: stats.totalOrders,
      totalRevenue: stats.totalRevenue,
      statusCounts: stats.statusCounts,
      recentReservations: reservations.slice(0, 5),
      recentOrders: (await getOrders()).slice(0, 5)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});
// ... after your other routes ...

// ----- Serve Admin Page -----
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/admin.html'));
});

// ... continue with the rest ...
// ============================================================
// API: UPDATE ORDER STATUS (admin)
// ============================================================
app.put('/api/orders/:id', async (req, res) => {
  const token = req.headers.authorization;
  if (token !== `Bearer ${process.env.ADMIN_TOKEN || 'test-admin-123'}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: 'Status is required.' });
  }

  try {
    if (dbConnected) {
      const order = await Order.findOneAndUpdate(
        { id: req.params.id },
        { status },
        { new: true }
      );
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }
      return res.json(order);
    } else {
      // Fallback: find and update in memory
      const order = fallbackOrders.find(o => o.id === req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }
      order.status = status;
      return res.json(order);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order.' });
  }
});

// ============================================================
// HEALTH CHECK
// ============================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: dbConnected ? 'mongodb' : 'memory-fallback'
  });
});

// ============================================================
// SERVE FRONTEND
// ============================================================
app.use(express.static(path.join(__dirname, '../../frontend')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📋 Database: ${dbConnected ? 'MongoDB ✅' : 'In-Memory (fallback) ⚠️'}`);
  console.log(`📋 API endpoints:`);
  console.log(`  POST /api/reservations`);
  console.log(`  POST /api/orders`);
  console.log(`  GET  /api/reservations (admin)`);
  console.log(`  GET  /api/orders (admin)`);
  console.log(`  GET  /api/admin/stats (admin)`);
  console.log(`  PUT  /api/orders/:id (admin)`);
  console.log(`\n🔐 Admin Token: ${process.env.ADMIN_TOKEN || 'test-admin-123'}`);
});