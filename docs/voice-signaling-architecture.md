# Anonymous Voice Chat Signaling Architecture (Design-Only)

## Goals
- Preserve anonymity (no name/photo/PII exchange in signaling layer).
- Use temporary `voiceId` per session.
- Enforce 10-minute signaling/session validity.
- Allow signaling only for **mutual matches**.
- Keep WebRTC transport implementation out of scope for now.

## Core Design

### 1) Identity Model
- **User ID**: internal server-side Mongo `_id` (never exposed to peers).
- **voiceId**: random temporary identifier (UUID-like) minted per room/session.
  - Scope: one room + one user.
  - Lifetime: 10 minutes max.
  - Exposed to signaling clients instead of user identity.

### 2) Mutual Match Gate
- Before creating/joining a voice room, server checks a **mutual match** relation:
  - `match(A -> B) == true` and `match(B -> A) == true`
- If not mutual, deny room creation/join with `403`.

### 3) Session TTL and Tokens
- Signaling session token (`signalToken`) is server-signed and includes:
  - `roomId`
  - caller `voiceId`
  - `exp` = now + 10 minutes
- All signaling routes require valid JWT + valid `signalToken`.
- Expired token/session returns `401` with `session_expired` code.

### 4) Data Components
- **MongoDB** (durable metadata):
  - `VoiceSession`
    - `roomId`
    - `participantAUserId`, `participantBUserId` (server-side only)
    - `participantAVoiceId`, `participantBVoiceId` (public-safe)
    - `status` (`pending`, `active`, `expired`, `closed`)
    - `expiresAt` (10-min TTL)
- **Redis** (ephemeral signaling fanout):
  - channel per room: `voice:signal:{roomId}`
  - pub/sub for offer/answer/ice envelopes (future implementation)

### 5) Privacy Rules
- API responses never include names/photos/emails/handles.
- Signaling payload envelopes should use only:
  - `roomId`
  - sender `voiceId`
  - message type metadata
- Audit logs must store internal user IDs only server-side.

## API Route Design (No WebRTC Logic Yet)

Base path: `/api/voice`

### `POST /api/voice/session`
Create a 1:1 anonymous voice session for a matched pair.

**Auth**: JWT required.

**Request**
```json
{
  "peerUserId": "<mongoId>"
}
```

**Server checks**
1. Caller JWT valid.
2. `peerUserId` valid.
3. Mutual match exists.
4. Create (or reuse active) room with 10-min expiry.
5. Mint caller `voiceId` + `signalToken` (10 min).

**Response (201)**
```json
{
  "roomId": "room_xxx",
  "voiceId": "v_xxx",
  "signalToken": "<jwt>",
  "expiresInSec": 600
}
```

---

### `POST /api/voice/session/join`
Join existing active voice room by `roomId` (peer side).

**Auth**: JWT required.

**Request**
```json
{
  "roomId": "room_xxx"
}
```

**Server checks**
1. Caller belongs to the same mutual match pair.
2. Session is active and not expired.
3. Mint/return caller-specific `voiceId` + `signalToken`.

**Response (200)**
```json
{
  "roomId": "room_xxx",
  "voiceId": "v_xxx",
  "signalToken": "<jwt>",
  "expiresInSec": 600
}
```

---

### `POST /api/voice/signal`
Signaling envelope endpoint (transport-only contract, no WebRTC internals yet).

**Auth**: JWT + `signalToken` required.

**Request**
```json
{
  "roomId": "room_xxx",
  "voiceId": "v_sender",
  "type": "signal_message",
  "payload": {}
}
```

**Server checks**
1. `signalToken` is valid and not expired.
2. `voiceId` belongs to caller in room.
3. Room not expired.
4. Publish envelope to Redis room channel.

**Response (202)**
```json
{
  "accepted": true
}
```

---

### `POST /api/voice/session/close`
Close room early (hangup or moderation path).

**Auth**: JWT + `signalToken` required.

**Request**
```json
{
  "roomId": "room_xxx"
}
```

**Response (200)**
```json
{
  "closed": true
}
```

---

### `GET /api/voice/session/:roomId/status`
Check room status and remaining TTL.

**Auth**: JWT required.

**Response (200)**
```json
{
  "roomId": "room_xxx",
  "status": "active",
  "expiresInSec": 412
}
```

## Error Contract (Suggested)
- `401 unauthorized`
- `401 session_expired`
- `403 mutual_match_required`
- `404 room_not_found`
- `409 session_conflict`
- `429 rate_limited`

## Future Extensions
- Add anti-abuse scoring on signaling metadata.
- Add short-lived token refresh endpoint (without extending room lifetime beyond 10 min).
- Add moderation hooks and forced close flows.
