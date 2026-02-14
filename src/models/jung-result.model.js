const mongoose = require('mongoose');
const { ARCHETYPE_KEYS } = require('../constants/archetypes');

const personalityDimensionsSchema = new mongoose.Schema(
  {
    openness: { type: Number, min: 0, max: 100, required: true },
    emotionalDepth: { type: Number, min: 0, max: 100, required: true },
    socialEnergy: { type: Number, min: 0, max: 100, required: true },
    stability: { type: Number, min: 0, max: 100, required: true }
  },
  { _id: false }
);

const jungResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    archetypeKey: {
      type: String,
      required: true,
      enum: ARCHETYPE_KEYS
    },
    personalityDimensions: {
      type: personalityDimensionsSchema,
      required: true
    },
    language: {
      type: String,
      required: true,
      enum: ['tr', 'en', 'de']
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model('JungResult', jungResultSchema);
