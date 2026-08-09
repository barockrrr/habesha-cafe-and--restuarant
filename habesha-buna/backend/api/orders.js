const express = require('express');
const router = express.Router();
const { createOrder, getOrders } = require('../utils/db');
const { sendOrderEmails } = require('../utils/email');

// POST /api/orders
router.post('/', async (req, res) => {
  const { items, total, customer, deliveryAddress, paymentMethod } = req.body;

  // Validate
  if (!items || !items.length || !customer?.name || !customer?.email) {
    return res.status(400).json({ error: 'Order details incomplete.' });
  }

  try {
    const order = {
      id: 'ORD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(),
      items,
      total,
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone || ''
      },
      deliveryAddress: deliveryAddress || '',
      paymentMethod: paymentMethod || 'cash',
      status: 'received',
      createdAt: new Date().toISOString()
    };

    // Save to database
    await createOrder(order);

    // Send emails (optional – skip if email not configured)
    try {
      await sendOrderEmails(order);
    } catch (emailError) {
      console.warn('⚠️ Email not sent:', emailError.message);
    }

    res.status(201).json({
      success: true,
      reference: order.id,
      message: 'Order placed successfully! Check your email.'
    });
  } catch (error) {
    console.error('Order error:', error);
    res.status(500).json({ error: 'Failed to place order. Please try again.' });
  }
});

// GET /api/orders (admin only)
router.get('/', async (req, res) => {
  const auth = req.headers.authorization;
  if (auth !== `Bearer ${process.env.ADMIN_TOKEN || 'test-admin-123'}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const orders = await getOrders();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

module.exports = router;