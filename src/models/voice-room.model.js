const mongoose = require('mongoose');

const voiceRoomSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, unique: true, index: true },
    participants: {
      type: [
        {
          userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
          joinedAt: { type: Date, default: Date.now },
          leftAt: { type: Date, default: null }
        }
      ],
      default: []
    },
    isAnonymous: { type: Boolean, default: true },
    aiFlags: {
      piiLeakHints: { type: Number, default: 0 },
      highRisk: { type: Boolean, default: false }
    }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('VoiceRoom', voiceRoomSchema);
