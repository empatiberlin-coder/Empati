const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    planId: {
      type: String,
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['pending', 'trialing', 'active', 'past_due', 'canceled', 'incomplete'],
      default: 'pending',
      index: true
    },
    stripeCheckoutSessionId: {
      type: String,
      default: '',
      index: true
    },
    stripeCustomerId: {
      type: String,
      default: '',
      index: true
    },
    stripeSubscriptionId: {
      type: String,
      default: '',
      index: true
    },
    email: {
      type: String,
      default: ''
    },
    name: {
      type: String,
      default: ''
    },
    currentPeriodEnd: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
