const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

process.env.JWT_SECRET = 'test-secret';

const originalLoad = Module._load;
let currentUser = {
  plan: 'premium',
  premiumUntil: new Date(Date.now() + 60_000).toISOString()
};
let currentProfile = null;

const jwtMock = {
  sign(payload, secret, options) {
    return `signed:${payload.roomId}:${payload.userId}:${options.expiresIn}`;
  }
};

const userModelMock = {
  findById() {
    return {
      select() {
        return {
          lean: async () => currentUser
        };
      }
    };
  }
};

const userProfileModelMock = {
  findOne() {
    return {
      select() {
        return {
          lean: async () => currentProfile
        };
      }
    };
  }
};

Module._load = function mockedLoad(request, parent, isMain) {
  if (request === 'dotenv') {
    return { config: () => ({}) };
  }

  if (request === 'jsonwebtoken') {
    return jwtMock;
  }

  if (request === 'mongoose') {
    return {
      Schema: Object.assign(class Schema {
        constructor() {}
      }, { Types: { ObjectId: function ObjectId() {} } }),
      model() {
        return {};
      }
    };
  }

  if (request.endsWith('/models/user.model') || request === '../models/user.model') {
    return userModelMock;
  }

  if (request.endsWith('/models/user-profile.model') || request === '../models/user-profile.model') {
    return userProfileModelMock;
  }

  return originalLoad(request, parent, isMain);
};

const { detectPiiHints, buildSecureConnectionDetails } = require('../src/services/voice.service');
const { requirePremium } = require('../src/middleware/subscription.middleware');

Module._load = originalLoad;

function createRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

test('detectPiiHints flags metadata with phone or handle patterns', () => {
  assert.equal(detectPiiHints({ note: 'telegram @hidden_user' }), true);
  assert.equal(detectPiiHints({ note: 'generic rtc stats only' }), false);
});

test('buildSecureConnectionDetails returns secure tokenized payload', () => {
  const details = buildSecureConnectionDetails({ roomId: 'room_1', userId: 'u1', role: 'free' });

  assert.equal(details.roomId, 'room_1');
  assert.equal(details.tokenType, 'Bearer');
  assert.match(details.connectionToken, /^signed:room_1:u1:/);
});

test('requirePremium allows active premium users', async () => {
  currentUser = {
    plan: 'premium',
    premiumUntil: new Date(Date.now() + 60_000).toISOString()
  };
  currentProfile = null;

  const req = { user: { id: '507f1f77bcf86cd799439011' } };
  const res = createRes();
  let nextCalled = false;

  await requirePremium(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.statusCode, 200);
});

test('requirePremium blocks expired premium users', async () => {
  currentUser = {
    plan: 'premium',
    premiumUntil: new Date(Date.now() - 60_000).toISOString()
  };
  currentProfile = null;

  const req = { user: { id: '507f1f77bcf86cd799439011' } };
  const res = createRes();

  await requirePremium(req, res, () => {});

  assert.equal(res.statusCode, 402);
  assert.deepEqual(res.body, { message: 'Premium access required' });
});


test('requirePremium allows premium users from profile subscription state', async () => {
  currentUser = {
    plan: 'free',
    premiumUntil: null
  };
  currentProfile = {
    role: 'premium',
    subscription: { status: 'active' }
  };

  const req = { user: { id: '507f1f77bcf86cd799439011' } };
  const res = createRes();
  let nextCalled = false;

  await requirePremium(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.statusCode, 200);
});
