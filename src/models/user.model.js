const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    anonId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    language: {
      type: String,
      enum: ['en', 'tr', 'de'],
      default: 'en'
    },
    plan: {
      type: String,
      enum: ['free', 'premium'],
      default: 'free',
      index: true
    },
    premiumUntil: {
      type: Date,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true
    },
    archetype: {
      key: {
        type: String,
        default: ''
      },
      score: {
        type: Number,
        default: 0
      },
      updatedAt: {
        type: Date,
        default: null
      }
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model('User', userSchema);
