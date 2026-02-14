const config = require('../config');

let publisher;

async function getRedisPublisher() {
  if (!config.redisUrl) {
    return null;
  }

  if (!publisher) {
    // Lazy load to keep test/runtime fallback working when redis package is unavailable.
    const { createClient } = require('redis');
    publisher = createClient({ url: config.redisUrl });
    publisher.on('error', () => {});
    await publisher.connect();
  }

  return publisher;
}

module.exports = {
  getRedisPublisher
};
