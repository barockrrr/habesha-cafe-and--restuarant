# Habesha Buna – Premium Ethiopian Restaurant

A modern, fast, and premium website for an Ethiopian restaurant & café with online ordering and reservations.

## Features
- Responsive design
- Dark/Light mode toggle
- Interactive 3D coffee cup background
- Menu with categories (Traditional, Breakfast, Drinks, Pastries)
- Online ordering with shopping cart
- Reservation form with email confirmation
- Image gallery
- Google Maps integration
- Admin dashboard (view reservations & orders)

## Technology
- HTML5, CSS3, JavaScript
- Three.js for 3D background
- Node.js + Express backend
- Nodemailer for email notifications
- Vercel for deployment

## Local Development
1. Clone the repository
2. Install dependencies: `cd backend && npm install`
3. Create `.env` file with your email credentials
4. Run: `npm run dev`
5. Open `http://localhost:3000`

## Deployment
Deploy to Vercel:
1. `vercel login`
2. `vercel`
3. Add environment variables in Vercel dashboard

## Environment Variables
- `EMAIL_USER` – Gmail address for sending emails
- `EMAIL_PASS` – Gmail App Password
- `RESTAURANT_EMAIL` – Email to receive notifications
- `ADMIN_TOKEN` – Secret token for admin API

## Admin Access
- GET `/api/admin/reservations` – View all reservations
- GET `/api/admin/orders` – View all orders
- GET `/api/admin/stats` – View statistics
- (Requires `Authorization: Bearer your-admin-token` header)

## License
MIT