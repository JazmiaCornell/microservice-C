require("dotenv").config();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY); // using Stripe for donations/payments
const express = require("express");
const app = express();
const cors = require("cors");
const bodyParser = require("body-parser");

const PORT = process.env.PORT || 8089;
const CORS_ORIGIN = process.env.CORS_ORIGIN;

// Citation Scope: Setting up Stripe implementation for payments
// Date: 05/04/2025
// Originality: Adapted
// Source: https://docs.stripe.com/checkout/custom/quickstart

app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.json());
// app.use(cors());
app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
  })
);

// sends payment request to stripe for processing
app.post("/create-payment-intent", async (req, res) => {
  const { amount, email } = req.body;

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // amount in cents
      currency: "usd",
      receipt_email: email,
      automatic_payment_methods: { enabled: true },
    });

    console.log({ clientSecret: paymentIntent.client_secret });
    res.send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "PaymentIntent creation failed" });
  }
});

// listener
app.listen(PORT, () => {
  console.log(`microservice-C server listening on port ${PORT}`);
});
