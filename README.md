# Checkout System with Stripe (MERN)

This project is a simple e-commerce checkout system built using the MERN stack and Stripe Checkout.

## Features
- Product listing with Add to Cart
- Cart count display
- Email validation before checkout
- Stripe Checkout integration
- Payment success and failure handling
- Order tracking using MongoDB
- Stripe Webhook for payment status updates

## Tech Stack
- Frontend: React
- Backend: Node.js, Express
- Database: MongoDB
- Payments: Stripe

## Setup Instructions

### Backend Setup
```bash
cd server
npm install
npm run dev



Create a .env file inside server:

MONGO_URI=your_mongodb_connection_string
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret



Frontend Setup
cd client
npm install
npm start



Stripe Webhook (Local Testing)

Stripe CLI is used to forward webhook events locally.

stripe listen --forward-to localhost:5000/webhook


Test Card Details

Successful Payment: 4242 4242 4242 4242

Failed Payment: 4000 0000 0000 9995



Author

Shreya Upadhyay