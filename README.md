# Empati Backend

Anonymous-first dating backend with JWT auth, archetype testing, match scoring, Stripe subscriptions, and anonymous voice signaling.

## Stack
- Node.js + Express
- MongoDB (Mongoose)
- JWT
- Stripe Checkout + Webhooks
- Redis Pub/Sub (voice signaling fanout)

## Setup
```bash
cp .env.example .env
npm install
npm run check
npm test
npm start
```

## Core Endpoints

### Auth
- `POST /api/auth/anonymous`
  - Creates an anonymous user (`anonId`, `language`, `createdAt`)
  - Returns JWT bearer token

### Archetype Test
- `POST /api/test/archetype` (auth)
  - Stores latest Jung-style archetype result
  - Returns short description (free)
- `GET /api/test/archetype/detail` (auth + premium)
  - Returns premium long-form archetype detail

### Match
- `POST /api/match/score` (auth)
  - Returns compatibility score only
- `POST /api/match/explanation` (auth + premium)
  - Returns score + AI/localized explanation

### Payments
- `POST /api/payment/subscribe` (auth)
  - Input: `planId`, `customer` (email/name)
  - Creates Stripe Checkout session
  - Persists pending subscription metadata
- `POST /api/payment/webhook`
  - Handles `checkout.session.completed`
  - Handles `customer.subscription.updated|deleted`
  - Syncs profile role and subscription status

### Anonymous Voice (WebRTC signaling scaffold)
- `POST /api/voice/rooms/connect` (auth)
  - Creates/joins anonymous room
  - Returns short-lived secure connection token + signaling path
- `POST /api/voice/signal/:roomId` (auth)
  - Protected by signaling rate limiter
  - Abuse guard scans **speech metadata only** for possible PII leaks
  - Publishes signaling payload to Redis channel `voice:room:{roomId}`

## Privacy and Safety
- No names/photos are used in voice room APIs.
- PII leak detection inspects metadata hints only (e.g. handles, phone/email-like patterns), not speech content.
- Premium gating is enforced for archetype detail and match explanations.

## Environment
See `.env.example` for required settings:
- Auth: `JWT_SECRET`, `JWT_EXPIRES_IN`
- DB: `MONGO_URI`
- Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_SUCCESS_URL`, `STRIPE_CANCEL_URL`
- Voice/Redis: `REDIS_URL`, `VOICE_SIGNAL_RATE_LIMIT_PER_MINUTE`, `VOICE_ABUSE_THRESHOLD`


## Voice Signaling Design
- See `docs/voice-signaling-architecture.md` for anonymous signaling architecture and API contract (design-only, no WebRTC implementation yet).
