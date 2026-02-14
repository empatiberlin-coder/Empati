const mongoose = require('mongoose');
const { ARCHETYPE_KEYS } = require('../constants/archetypes');

const personalityScoresSchema = new mongoose.Schema(
  {
    openness: { type: Number, min: 0, max: 100, default: 50 },
    emotionalStability: { type: Number, min: 0, max: 100, default: 50 },
    socialEnergy: { type: Number, min: 0, max: 100, default: 50 },
    relationshipFocus: { type: Number, min: 0, max: 100, default: 50 }
  },
  { _id: false }
);

const preferencesSchema = new mongoose.Schema(
  {
    preferredArchetypes: {
      type: [String],
      enum: ARCHETYPE_KEYS,
      default: []
    }
  },
  { _id: false }
);

const subscriptionSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['inactive', 'trialing', 'active', 'past_due', 'canceled'],
      default: 'inactive'
    },
    planId: {
      type: String,
      default: ''
    },
    stripeCustomerId: {
      type: String,
      default: ''
    },
    stripeSubscriptionId: {
      type: String,
      default: ''
    },
    currentPeriodEnd: {
      type: Date,
      default: null
    }
  },
  { _id: false }
);

const userProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      required: true,
      index: true
    },
    role: {
      type: String,
      enum: ['free', 'premium'],
      default: 'free',
      index: true
    },
    archetypeKey: {
      type: String,
      enum: ARCHETYPE_KEYS,
      default: 'explorer'
    },
    personalityScores: {
      type: personalityScoresSchema,
      default: () => ({})
    },
    preferences: {
      type: preferencesSchema,
      default: () => ({})
    },
    subscription: {
      type: subscriptionSchema,
      default: () => ({})
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model('UserProfile', userProfileSchema);
