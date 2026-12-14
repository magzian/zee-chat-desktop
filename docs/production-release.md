# Production MVP release

The browser application, REST API, uploads, and Socket.IO endpoint must share one public HTTPS origin. The supplied Nginx configuration serves the React build, proxies `/api`, `/socket`, and `/uploads` to the Node backend, and falls back to `index.html` for client routes.

## Required production inputs

- a licensed backend token (`VALIDATED_TOKEN`) that has been activated for the production host;
- PostgreSQL credentials for the existing production database;
- a durable upload volume or object-storage migration for `/app/uploads`;
- a DNS name and TLS termination, using the supplied Caddy example or equivalent;
- two ordinary user accounts assigned to staff. Existing backend admin accounts are not Socket.IO chat identities, so an admin-to-user identity mapping needs a separate backend feature before administrators can chat using only their admin login.

## Release procedure

1. Back up the production database and retain the current web release.
2. Copy `Whoxa_Backend/.env.production.example` to `Whoxa_Backend/.env.production`, then fill only production values through the host secret manager.
3. Apply reviewed database migrations before the deployment. The app deliberately does **not** auto-sync or alter the production schema.
4. From `Whoxa_Backend`, run `NODE_ENV=production npm run check:production`. It must confirm database connectivity and a configured license token.
5. Build and start the same-origin stack:

   ```sh
   docker compose -f zee-chat-desktop/deploy/compose.production.yaml up --build -d
   ```

6. Put a TLS proxy in front of `127.0.0.1:8080` using `deploy/Caddyfile.example`, replacing `chat.example.com` with the live domain.
7. Test in an incognito browser with two staff user accounts: login, chat-list receipt, send a text message in both directions, refresh, and logout.
8. Inspect browser console/network logs and backend logs. Do not cut over while any standard flow produces an unhandled error.

## Rollback

Keep the previous static release and backend image. Revert the reverse-proxy target or container image, restart the web tier, then verify login and a two-way message from an incognito browser. Database rollbacks require their own tested migration rollback; never restore a database backup without the related application rollback plan.
