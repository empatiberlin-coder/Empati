const {
  buildSecureConnectionDetails,
  joinAnonymousRoom,
  publishSignal
} = require('../services/voice.service');

async function createOrJoinRoom(req, res, next) {
  try {
    const room = await joinAnonymousRoom({
      userId: req.user.id,
      roomId: req.body?.roomId
    });

    const details = buildSecureConnectionDetails({
      roomId: room.roomId,
      userId: req.user.id,
      role: req.user.role
    });

    return res.status(200).json({
      anonymous: true,
      participants: room.participants.length,
      connection: details
    });
  } catch (error) {
    return next(error);
  }
}

async function signal(req, res, next) {
  try {
    const { roomId } = req.params;
    const { type, sdp, candidate, metadata } = req.body;

    if (!type) {
      return res.status(400).json({ message: 'Signal type is required' });
    }

    await publishSignal({
      roomId,
      payload: {
        userId: req.user.id,
        type,
        sdp: sdp || '',
        candidate: candidate || '',
        metadata: metadata || {},
        timestamp: Date.now()
      }
    });

    return res.status(202).json({ delivered: true });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createOrJoinRoom,
  signal
};
