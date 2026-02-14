const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

process.env.JWT_SECRET = 'test-secret';

const originalLoad = Module._load;
let updatePayload = null;

const userModelMock = {
  findById(id) {
    return {
      lean: async () => ({ _id: id, language: 'de' })
    };
  },
  async findByIdAndUpdate(id, payload) {
    updatePayload = { id, payload };
  }
};

Module._load = function mockedLoad(request, parent, isMain) {
  if (request === 'dotenv') {
    return { config: () => ({}) };
  }

  if (request.endsWith('/models/user.model') || request === '../models/user.model') {
    return userModelMock;
  }

  return originalLoad(request, parent, isMain);
};

const { submitArchetype } = require('../src/controllers/archetype.controller');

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

test('submitArchetype updates user archetype and returns localized response', async () => {
  const req = {
    user: { id: '507f1f77bcf86cd799439011' },
    body: { answers: [4, 1, 2, 3, 1, 1, 5] }
  };
  const res = createRes();

  await submitArchetype(req, res, () => {});

  assert.equal(res.statusCode, 200);
  assert.ok(res.body.archetype.key);
  assert.ok(res.body.archetype.name);
  assert.ok(updatePayload.payload.$set.archetype.updatedAt);
});
