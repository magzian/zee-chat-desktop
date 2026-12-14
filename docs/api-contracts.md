# API contracts

These entries were verified against `Whoxa_Backend/src` on 10 December 2026. They are the implementation boundary for the first desktop milestone.

## Authentication

| Flow | Request | Result |
| --- | --- | --- |
| Request phone OTP | `POST /api/users/signup` with `country_code`, `mobile_num`, `country_short_name`, `country`, `login_type: "phone"`, `platform: "web"` | Standard envelope: `{ status, data: { newUser }, message, toast }` |
| Verify phone OTP | `POST /api/users/verfyOtp` with `country_code`, `mobile_num`, `otp`, `login_type: "phone"` | `{ status, data: { token, user }, message, toast }` |
| Logout | `POST /api/users/logout` with bearer token | Standard envelope |

Authenticated HTTP requests require `Authorization: Bearer <token>`. The backend also reads `X-Platform`, so the desktop client sends `web`.

There is no verified token-refresh endpoint; a 401 clears the persisted desktop session.

## Socket and chat list

Connect Socket.IO to `VITE_SOCKET_URL` after a token is restored or verified. The server accepts the JWT at `socket.handshake.auth.token` (the client also supplies the legacy `token` header). On `connect`, emit:

```json
{ "event": "chat_list", "payload": { "page": 1, "pageSize": 50 } }
```

The server emits `chat_list` with `{ Chats, pagination }`. Each `Chats` item has `Records` (one chat record) and `PeerUserData`. Chat records include the latest `Messages`, current participant state and `unseen_count`. This desktop milestone renders this data read-only.

The verified adjacent socket events are `archived_chat_list`, `message_list`, `typing`, `initial_online_user`, `real_time_message_seen`, and `archive_chat`. They are deferred until their UI phases.

## Chat-list preferences

`POST /api/chat/chat-list-preference` requires a bearer token and accepts `{ "chat_id": number, "action": "toggle_pin" | "mark_unread" | "mark_read" }`. The server is authoritative for pin state and rejects a fourth pin with HTTP 409 and its explanatory message. It returns the updated pin/unread preference.

Archive and unarchive use the authenticated socket event `archive_chat` with `{ "chat_id": number }`; the server emits a result event of the same name. Archived list data comes from `archived_chat_list` with the same pagination payload as `chat_list`.

## Messaging and real-time events

Emit `message_list` with `{ "chat_id": number, "page": number, "pageSize": number, "pinned": false }`. The server responds with `{ "message_list": { "Records": Message[], "Pagination": ... } }`; records are newest-first, so the desktop orders them chronologically and de-duplicates on `message_id`.

Send text using `POST /api/chat/send-message` with `{ "chat_id", "chat_type": "private", "message_type": "text", "message_content" }`. The server broadcasts the persisted message to every participant socket through `receive`, wrapped in `{ Records: [Message] }`. The desktop never invents a permanent message identifier.

Typing uses `typing` with `{ "chat_id", "isTyping" }`; delivery/read updates arrive at `real_time_message_seen`. Opening message history marks received messages seen on the backend.

## Supported message actions

Replies are sent through `/chat/send-message` with an additional `reply_to` message ID. Forwarding uses `POST /api/chat/forward-message` with `{ "from_chat_id", "to_chat_id", "message_id" }`.

Deletion uses socket events: `delete_for_me` and `delete_for_everyone`, both with `{ "chat_id", "message_id" }`. The global-delete event returns the updated message record to all participants. The desktop exposes delete-for-everyone only to the sender.

The inspected backend has no reaction route or realtime reaction event, so reactions are intentionally not rendered or persisted in this phase.

## Media, downloads, and locations

Incoming message records expose `message_type`, `message_content`, optional `message_thumbnail`, and `voice_duration`. The desktop supports image/GIF, video, voice, document, and location rendering; direct browser downloads preserve the filename when the URL provides one. `POST /api/chat/chat-media` accepts `{ "chat_id", "message_type": "media", "page", "pageSize" }` for the image/video gallery.

Locations use `POST /api/chat/send-message` with `message_type: "location"` and a coordinate string such as `"-1.286389,36.817223"`.

### Upload blocker

The `send-message` controller requires `req.files` for image, video, document, and voice messages and the Firebase upload path is present. However, the inspected active `/chat/send-message` route does **not** attach `multer` middleware. Attachment sending is therefore intentionally disabled in the desktop app until the backend route is wired to an agreed multipart middleware configuration. Rendering existing stored media, gallery retrieval, and downloads do not require that change.

## Calls, statuses, and notifications

Call initiation uses `POST /api/call/make-call` with `{ "chat_id", "call_type": "audio" | "video" }`; the backend records a call, emits `receiving_call`, and exposes socket handlers for `accept_call`, `decline_call`, `leave_call`, and `call_changes`. It does not define browser WebRTC offer/answer/ICE payloads or a TURN/STUN configuration, so the desktop sends the call request but clearly reports that media connection setup is not yet available.

`GET /api/story/get-stories` returns own, recent, and viewed stories. Viewing calls `PUT /api/story/view-story` with `{ "story_id" }`. Status upload needs multipart files and is disabled for the same missing-upload-middleware reason as message media.

Browser notifications are a local browser permission, requested only after the user activates the explicit setting. The existing backend’s OneSignal notifications do not provide a browser registration/click-navigation contract for this desktop client.
