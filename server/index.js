const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Order = require("./models/Order");

const Stripe = require("stripe");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const app = express();

/* ===================== MIDDLEWARE ===================== */

app.use(cors());

// Stripe webhook needs RAW body
app.use(
  "/webhook",
  express.raw({ type: "application/json" })
);

// Normal JSON for rest of app
app.use(express.json());

/* ===================== DATABASE ===================== */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err =>
    console.log("MongoDB Connection Error:", err.message)
  );

/* ===================== ROUTES ===================== */

// Test route
app.get("/", (req, res) => {
  res.send("Checkout System Backend Running");
});

/* ---------- CREATE CHECKOUT SESSION ---------- */
app.post("/create-checkout-session", async (req, res) => {
  try {
    const { items, email } = req.body;

    if (!email || !items || items.length === 0) {
      return res.status(400).json({ error: "Invalid request" });
    }

    // Calculate total
    const totalAmount = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Stripe line items
    const lineItems = items.map(item => ({
      price_data: {
        currency: "inr",
        product_data: {
          name: item.name
        },
        unit_amount: item.price * 100
      },
      quantity: item.quantity
    }));

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      billing_address_collection: "required",
      line_items: lineItems,
      success_url: "http://localhost:3000/success",
      cancel_url: "http://localhost:3000/cancel"
    });

    // Save order as PENDING
    await Order.create({
      email,
      items,
      totalAmount,
      paymentStatus: "pending",
      stripeSessionId: session.id
    });

    console.log("Order created (pending):", session.id);

    res.json({ url: session.url });

  } catch (error) {
    console.error("Checkout Error:", error.message);
    res.status(500).json({ error: "Checkout failed" });
  }
});

/* ---------- STRIPE WEBHOOK ---------- */
app.post("/webhook", (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle events
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;

      Order.findOneAndUpdate(
        { stripeSessionId: session.id },
        {
          paymentStatus: "paid",
          paymentIntentId: session.payment_intent
        }
      ).exec();

      console.log(" Order marked as PAID");
      break;
    }

    case "payment_intent.payment_failed": {
      const intent = event.data.object;

      Order.findOneAndUpdate(
        { paymentIntentId: intent.id },
        { paymentStatus: "failed" }
      ).exec();

      console.log(" Order marked as FAILED");
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
});

/* ===================== SERVER ===================== */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

