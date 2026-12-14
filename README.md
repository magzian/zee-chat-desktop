# Zee Chat Desktop

Independent React/Vite desktop rebuild for the Zee Chat customer experience. It does not modify the deployed frontend or backend.

## Start locally

1. Copy `.env.example` to `.env.local` and set it to the local Whoxa API/socket origin.
2. Run `npm install`.
3. Run `npm run dev`.

The first implementation slice supports phone OTP login, persisted session restoration, one authenticated Socket.IO connection and a read-only live chat list.

## Local test accounts

For a local backend running with `NODE_ENV=development`, use either of the seeded accounts below. These are development data only:

| Account | Country code | Phone number | OTP |
| --- | --- | --- | --- |
| Dev01 Tester | `+1` | `9100000001` | `123456` |
| Dev02 Tester | `+1` | `9100000002` | `123456` |

Set `VITE_ENABLE_DEV_LOGIN=true` in `.env.local` to display the one-click account buttons. They create a browser-only preview session and never send an SMS, so the desktop UI can be reviewed even if the local backend has not been activated. Live chats, messaging, contacts, and profile updates still require a licensed and reachable backend.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` before a preview deployment.

See [API contracts](docs/api-contracts.md) and [known gaps](docs/known-gaps.md).

For the production MVP topology and release prerequisites, see the [production release runbook](docs/production-release.md).
