const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  id: { type: Number, required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 }
});

const OrderSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    default: () => 'ORD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase()
  },
  items: { type: [OrderItemSchema], required: true },
  total: { type: Number, required: true, min: 0 },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' }
  },
  deliveryAddress: { type: String, default: '' },
  paymentMethod: {
    type: String,
    enum: ['cash', 'telebirr', 'chapa', 'card'],
    default: 'cash'
  },
  status: {
    type: String,
    enum: ['received', 'preparing', 'ready', 'delivered', 'cancelled'],
    default: 'received'
  },
  createdAt: { type: Date, default: Date.now }
});

// Indexes for fast queries
OrderSchema.index({ status: 1 });
OrderSchema.index({ 'customer.email': 1 });
OrderSchema.index({ createdAt: -1 });

// Virtual for formatted total
OrderSchema.virtual('formattedTotal').get(function() {
  return `ETB ${this.total.toLocaleString()}`;
});

module.exports = mongoose.models.Order || mongoose.model('Order', OrderSchema);