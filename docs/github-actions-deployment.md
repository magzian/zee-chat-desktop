# GitHub Actions production deployment

Every push to `main` now runs linting, type-checking, unit tests, Chromium end-to-end tests, and a production build. Only a successful run uploads the resulting static artifact and atomically changes `/srv/exotic/releases/zeechat/current` on the VPS.

## 1. Prepare the VPS once

GitHub-hosted runners cannot use the `crm` SSH alias from your Mac. Use the VPS's public IP address or public DNS name in GitHub.

Create a dedicated, non-root deployment user. Replace `deploy` with your chosen username if needed:

```bash
sudo adduser --disabled-password --gecos '' deploy
sudo install -d -o deploy -g deploy -m 0755 /srv/exotic/releases/zeechat
sudo chown -R deploy:deploy /srv/exotic/releases/zeechat
```

Ensure Nginx/Caddy serves the active symlink, not a fixed release directory:

```text
/srv/exotic/releases/zeechat/current
```

Create an SSH key locally, add its public half to `/home/deploy/.ssh/authorized_keys` on the VPS, then keep the private half for GitHub:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/zeechat-github-deploy -C 'zeechat-github-actions'
ssh-copy-id -i ~/.ssh/zeechat-github-deploy.pub deploy@YOUR_VPS_HOST
```

Record the server host key only after checking its fingerprint through your VPS provider or console:

```bash
ssh-keyscan -H -p 22 YOUR_VPS_HOST
```

Do not give this account passwordless `sudo`; it only needs write access to the releases directory it owns.

## 2. Create the GitHub repository and push this code

Create an empty private repository in GitHub, then run this from the React project directory:

```bash
git add .
git commit -m "Configure React application and production deployment"
git remote add origin git@github.com:YOUR_GITHUB_ACCOUNT/zee-chat-desktop.git
git push -u origin main
```

## 3. Configure the GitHub `production` environment

In GitHub: **Settings → Environments → New environment → `production`**. Add an approval rule if you want a human confirmation before deployment.

Add these environment variables. Values beginning with `VITE_` are browser configuration, not secrets; they are included in the public JavaScript bundle:

```text
VITE_API_BASE_URL=/api
VITE_APP_ORIGIN=https://app.zeechat.app
VITE_SOCKET_URL=
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VPS_PORT=22
```

Add these environment secrets:

```text
VPS_HOST=your-public-vps-hostname-or-ip
VPS_USER=deploy
VPS_SSH_KEY=<contents of ~/.ssh/zeechat-github-deploy>
VPS_KNOWN_HOSTS=<verified output from ssh-keyscan -H -p 22 YOUR_VPS_HOST>
```

The workflow deliberately uses `VPS_KNOWN_HOSTS`; it does not accept an unknown SSH host during deployment.

## 4. Deploy and roll back

Push to `main`. GitHub Actions will create releases named `react-<commit-sha>` and update `current` only after verification.

To roll back, SSH to the VPS and point `current` at a previously verified release:

```bash
cd /srv/exotic/releases/zeechat
ln -s react-PREVIOUS_COMMIT_SHA current.next
mv -Tf current.next current
readlink -f current
```

The old release directories are intentionally retained for rollback. Remove them manually only after confirming they are no longer needed.
