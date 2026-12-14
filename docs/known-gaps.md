# Known gaps

- The first milestone has phone OTP only; email and social login are not yet implemented.
- The login country defaults to Tanzania (`+255`, `TZ`) pending the product country-picker decision.
- The chat list, text conversations, basic preferences, reply, forward, copy, and supported deletion flows are implemented. Media, voice, documents, locations, and message search are Phase 4 work.
- Message reactions remain deferred because the current backend exposes no verified reaction contract.
- Attachment upload is blocked by missing Multer middleware on the active backend `POST /chat/send-message` route. Existing media display, video/audio/document downloads, locations, and the chat media gallery are implemented.
- Calls can be requested and received through the existing backend, but browser audio/video cannot be connected until a WebRTC signalling protocol plus TURN/STUN configuration is specified. Status upload has the same missing multipart-middleware blocker as media uploads. Browser notification registration and click navigation require an agreed web-push/service-worker contract.
- The backend currently exposes no verified token-refresh endpoint, so the desktop clears its session on HTTP 401.
- Visual parity requires approved, non-sensitive reference screenshots before tuning beyond the initial token-based shell.
