const nodemailer = require('nodemailer');

// Create transporter (only if email credentials are set)
let transporter = null;

function getTransporter() {
  if (!transporter) {
    // Check if email credentials are configured
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.EMAIL_USER !== 'your-email@gmail.com') {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      console.log('📧 Email transporter ready.');
    } else {
      console.log('⚠️ Email not configured – emails will be logged instead.');
      // Mock transporter that logs instead of sending
      transporter = {
        sendMail: async (mail) => {
          console.log(`📧 Mock email sent to: ${mail.to}`);
          console.log(`   Subject: ${mail.subject}`);
          console.log(`   Body preview: ${mail.html ? mail.html.substring(0, 100) + '...' : mail.text}`);
          return { messageId: 'mock-' + Date.now() };
        }
      };
    }
  }
  return transporter;
}

// ----- Send Reservation Emails -----
async function sendReservationEmails(reservation) {
  const { name, email, date, time, guests, message, id } = reservation;
  const transporter = getTransporter();

  // Customer confirmation
  const customerMail = {
    from: `"Habesha Buna" <${process.env.EMAIL_USER || 'hello@habesharestaurant.et'}>`,
    to: email,
    subject: `✅ Reservation Confirmed – ${id}`,
    html: `
      <h2>Thank you, ${name}!</h2>
      <p>Your reservation at <strong>Habesha Buna</strong> has been confirmed.</p>
      <p><strong>Date:</strong> ${date} at ${time}</p>
      <p><strong>Guests:</strong> ${guests}</p>
      <p><strong>Special requests:</strong> ${message || 'None'}</p>
      <p>We look forward to welcoming you! 🇪🇹</p>
      <p>— Habesha Buna Team</p>
    `
  };

  // Restaurant notification
  const restaurantMail = {
    from: `"Habesha Buna" <${process.env.EMAIL_USER || 'hello@habesharestaurant.et'}>`,
    to: process.env.RESTAURANT_EMAIL || process.env.EMAIL_USER || 'restaurant@habesharestaurant.et',
    subject: `🆕 New Reservation – ${id}`,
    html: `
      <h2>New Reservation</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Date:</strong> ${date} at ${time}</p>
      <p><strong>Guests:</strong> ${guests}</p>
      <p><strong>Special requests:</strong> ${message || 'None'}</p>
      <p><strong>Reference:</strong> ${id}</p>
    `
  };

  try {
    await transporter.sendMail(customerMail);
    await transporter.sendMail(restaurantMail);
    console.log(`✅ Reservation emails sent for ${id}`);
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
}

// ----- Send Order Emails -----
async function sendOrderEmails(order) {
  const { id, items, total, customer, deliveryAddress } = order;
  const { name, email, phone } = customer;
  const transporter = getTransporter();

  const itemsList = items.map(item =>
    `<li>${item.quantity}x ${item.name} – ETB ${(item.price * item.quantity).toLocaleString()}</li>`
  ).join('');

  // Customer confirmation
  const customerMail = {
    from: `"Habesha Buna" <${process.env.EMAIL_USER || 'hello@habesharestaurant.et'}>`,
    to: email,
    subject: `🍽️ Order Confirmed – ${id}`,
    html: `
      <h2>Thank you, ${name}!</h2>
      <p>Your order has been received and is being prepared.</p>
      <p><strong>Order Reference:</strong> ${id}</p>
      <h3>Items:</h3>
      <ul>${itemsList}</ul>
      <p><strong>Total:</strong> ETB ${total.toLocaleString()}</p>
      <p><strong>Delivery:</strong> ${deliveryAddress || 'Pickup'}</p>
      <p>We'll notify you when your order is ready.</p>
      <p>— Habesha Buna Team</p>
    `
  };

  // Kitchen notification
  const kitchenMail = {
    from: `"Habesha Buna" <${process.env.EMAIL_USER || 'hello@habesharestaurant.et'}>`,
    to: process.env.RESTAURANT_EMAIL || process.env.EMAIL_USER || 'kitchen@habesharestaurant.et',
    subject: `🆕 New Order – ${id}`,
    html: `
      <h2>New Order Received</h2>
      <p><strong>Reference:</strong> ${id}</p>
      <p><strong>Customer:</strong> ${name} (${email})</p>
      <p><strong>Phone:</strong> ${phone || '—'}</p>
      <h3>Items:</h3>
      <ul>${itemsList}</ul>
      <p><strong>Total:</strong> ETB ${total.toLocaleString()}</p>
      <p><strong>Delivery:</strong> ${deliveryAddress || 'Pickup'}</p>
    `
  };

  try {
    await transporter.sendMail(customerMail);
    await transporter.sendMail(kitchenMail);
    console.log(`✅ Order emails sent for ${id}`);
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
}

module.exports = {
  sendReservationEmails,
  sendOrderEmails
};