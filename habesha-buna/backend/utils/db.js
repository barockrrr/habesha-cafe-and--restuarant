const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const RESERVATIONS_FILE = path.join(DATA_DIR, 'reservations.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper functions
function readJSON(file) {
  try {
    const data = fs.readFileSync(file, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ----- Reservations -----
async function createReservation(reservation) {
  const reservations = readJSON(RESERVATIONS_FILE);
  reservations.push(reservation);
  writeJSON(RESERVATIONS_FILE, reservations);
  return reservation;
}

async function getReservations() {
  return readJSON(RESERVATIONS_FILE);
}

async function deleteReservation(id) {
  const reservations = readJSON(RESERVATIONS_FILE);
  const filtered = reservations.filter(r => r.id !== id);
  writeJSON(RESERVATIONS_FILE, filtered);
  return filtered;
}

// ----- Orders -----
async function createOrder(order) {
  const orders = readJSON(ORDERS_FILE);
  orders.push(order);
  writeJSON(ORDERS_FILE, orders);
  return order;
}

async function getOrders() {
  return readJSON(ORDERS_FILE);
}

async function updateOrderStatus(id, status) {
  const orders = readJSON(ORDERS_FILE);
  const order = orders.find(o => o.id === id);
  if (order) {
    order.status = status;
    writeJSON(ORDERS_FILE, orders);
  }
  return order;
}

// ----- Health check -----
async function healthCheck() {
  try {
    readJSON(RESERVATIONS_FILE);
    readJSON(ORDERS_FILE);
    return { status: 'ok' };
  } catch (error) {
    return { status: 'error', message: error.message };
  }
}

module.exports = {
  createReservation,
  getReservations,
  deleteReservation,
  createOrder,
  getOrders,
  updateOrderStatus,
  healthCheck
};