const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('app mounts archetype and test routes on distinct prefixes', () => {
  const appFile = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');

  assert.match(appFile, /app\.use\('\/api\/archetype',\s*archetypeRoutes\);/);
  assert.match(appFile, /app\.use\('\/api\/test',\s*testRoutes\);/);
});
