const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

process.env.JWT_SECRET = 'test-secret';

const originalLoad = Module._load;

const userStore = {
  '507f1f77bcf86cd799439011': { _id: '507f1f77bcf86cd799439011', anonId: 'anon-1', language: 'en' }
};
const profileStore = {
  '507f1f77bcf86cd799439011': { role: 'premium' }
};

const jwtMock = {
  verify(token, secret) {
    if (secret !== 'test-secret') {
      throw new Error('bad secret');
    }

    if (token === 'valid-premium') {
      return { sub: '507f1f77bcf86cd799439011' };
    }

    if (token === 'valid-free') {
      return { sub: '507f1f77bcf86cd799439012' };
    }

    if (token === 'missing-sub') {
      return { anonId: 'anon-x' };
    }

    throw new Error('invalid token');
  }
};

const userModelMock = {
  findById(id) {
    return {
      lean: async () => userStore[id] || null
    };
  }
};

const userProfileModelMock = {
  findOne({ userId }) {
    return {
      select() {
        return {
          lean: async () => profileStore[String(userId)] || null
        };
      }
    };
  }
};

Module._load = function mockedLoad(request, parent, isMain) {
  if (request === 'jsonwebtoken') {
    return jwtMock;
  }

  if (request === 'dotenv') {
    return { config: () => ({}) };
  }

  if (request.endsWith('/models/user.model') || request === '../models/user.model') {
    return userModelMock;
  }

  if (request.endsWith('/models/user-profile.model') || request === '../models/user-profile.model') {
    return userProfileModelMock;
  }

  return originalLoad(request, parent, isMain);
};

const { authenticate, getBearerToken } = require('../src/middleware/auth.middleware');
const { authorizeRoles } = require('../src/middleware/role.middleware');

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

test('getBearerToken reads Authorization Bearer token', () => {
  const req = { headers: { authorization: 'Bearer valid-premium' } };
  assert.equal(getBearerToken(req), 'valid-premium');
});

test('authenticate attaches MongoDB user to req.user', async () => {
  const req = { headers: { authorization: 'Bearer valid-premium' } };
  const res = createRes();
  let nextCalled = false;

  await authenticate(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.id, '507f1f77bcf86cd799439011');
  assert.equal(req.user.anonId, 'anon-1');
  assert.equal(req.user.role, 'premium');
});

test('authenticate returns 401 on invalid token', async () => {
  const req = { headers: { authorization: 'Bearer not-valid' } };
  const res = createRes();

  await authenticate(req, res, () => {});

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { message: 'Invalid token' });
});

test('authenticate returns 401 when user cannot be found', async () => {
  const req = { headers: { authorization: 'Bearer valid-free' } };
  const res = createRes();

  await authenticate(req, res, () => {});

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { message: 'Invalid token' });
});

test('authorizeRoles supports premium vs free checks', () => {
  const req = { user: { role: 'free' } };
  const res = createRes();

  authorizeRoles('premium')(req, res, () => {});

  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.body, { message: 'Forbidden' });
});

test('authorizeRoles accepts legacy normal alias as free', () => {
  const req = { user: { role: 'free' } };
  const res = createRes();
  let nextCalled = false;

  authorizeRoles('normal')(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.statusCode, 200);
});
