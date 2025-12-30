const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true
    },
    items: [
      {
        name: String,
        price: Number,
        quantity: Number
      }
    ],
    totalAmount: Number,

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending"
    },

    stripeSessionId: String,

    paymentIntentId: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", OrderSchema);

