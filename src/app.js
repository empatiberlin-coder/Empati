const express = require('express');
const authRoutes = require('./routes/auth.routes');
const archetypeRoutes = require('./routes/archetype.routes');
const testRoutes = require('./routes/test.routes');
const matchRoutes = require('./routes/match.routes');
const paymentRoutes = require('./routes/payment.routes');
const voiceRoutes = require('./routes/voice.routes');

const app = express();

app.use((req, res, next) => {
  if (req.path === '/api/payment/webhook') {
    return express.raw({ type: 'application/json' })(req, res, next);
  }

  return express.json({ limit: '100kb' })(req, res, next);
});

app.get('/health', (req, res) => {
  res.status(200).json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/archetype', archetypeRoutes);
app.use('/api/test', testRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/voice', voiceRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((error, req, res, next) => {
  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    message: error.message || 'Internal server error'
  });
});

module.exports = app;
