const Stripe = require('stripe');
const config = require('../config');

let stripeClient;

function getStripeClient() {
  if (!config.stripeSecretKey) {
    throw new Error('STRIPE_SECRET_KEY is required for payment operations');
  }

  if (!stripeClient) {
    stripeClient = new Stripe(config.stripeSecretKey);
  }

  return stripeClient;
}

module.exports = {
  getStripeClient
};
