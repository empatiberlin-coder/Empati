const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');
const VoiceRoom = require('../models/voice-room.model');
const { getRedisPublisher } = require('../lib/redis');

function createRoomId() {
  return `room_${crypto.randomUUID()}`;
}

function detectPiiHints(metadata = {}) {
  const text = `${metadata.device || ''} ${metadata.network || ''} ${metadata.note || ''}`.toLowerCase();
  const patterns = [
    /\b\+?\d[\d\s-]{7,}\b/,
    /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/,
    /@[a-z0-9_\.]{3,}/,
    /(telegram|instagram|snapchat|discord|whatsapp)/
  ];

  return patterns.some((pattern) => pattern.test(text));
}

function buildSecureConnectionDetails({ roomId, userId, role }) {
  const connectionToken = jwt.sign(
    { roomId, userId, role, scope: 'voice:signal' },
    config.jwtSecret,
    { algorithm: 'HS256', expiresIn: '5m' }
  );

  return {
    roomId,
    tokenType: 'Bearer',
    connectionToken,
    signalingPath: `/api/voice/signal/${roomId}`,
    ttlSeconds: 300
  };
}

async function joinAnonymousRoom({ userId, roomId }) {
  const resolvedRoomId = roomId || createRoomId();

  const room = await VoiceRoom.findOneAndUpdate(
    { roomId: resolvedRoomId },
    {
      $setOnInsert: { roomId: resolvedRoomId, isAnonymous: true },
      $push: { participants: { userId, joinedAt: new Date() } }
    },
    { upsert: true, new: true }
  );

  return room;
}

async function publishSignal({ roomId, payload }) {
  const publisher = await getRedisPublisher();
  if (!publisher) {
    return;
  }

  await publisher.publish(`voice:room:${roomId}`, JSON.stringify(payload));
}

module.exports = {
  detectPiiHints,
  buildSecureConnectionDetails,
  joinAnonymousRoom,
  publishSignal
};
