<p align="center">
  <img src="./ModWarden.svg" alt="ModWarden logo" width="120" />
</p>

<h1 align="center">ModWarden</h1>

<p align="center">
  A Bitwarden-compatible password manager server that runs on Cloudflare Workers.
</p>

<p align="center">
  <a href="https://workers.cloudflare.com/"><img src="https://img.shields.io/badge/Powered%20by-Cloudflare-F38020?logo=cloudflare&logoColor=white" alt="Powered by Cloudflare" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-LGPL--3.0-2ea44f" alt="License: LGPL-3.0" /></a>
  <a href="https://github.com/AlphaRomeoMike/modwarden/tags"><img src="https://img.shields.io/github/v/tag/AlphaRomeoMike/modwarden?label=release" alt="Latest release" /></a>
</p>

<p align="center">
  <a href="./README_ZH.md">中文</a> |
  <a href="./RELEASE_NOTES.md">Release notes</a> |
  <a href="./CONTRIBUTING.md">Contributing</a> |
  <a href="./SECURITY.md">Security</a>
</p>

> **Disclaimer**
> ModWarden is not affiliated with Bitwarden. Please don't report ModWarden issues to the Bitwarden team.
> Back up your vault regularly.

---

## Features

| Feature | Bitwarden Free | ModWarden | Notes |
|---|---|---|---|
| Web vault | ✅ | ✅ | Black-and-white Web Vault with keyboard-visible focus |
| TOTP | ❌ | ✅ | Includes `steam://` support |
| **PWA / offline** | ❌ | ✅ | **Installable, offline** |
| **Passkey login** | ✅ | ✅ | **Passwordless auth** |
| API keys | ✅ | ✅ | CLI keys; create and rotate |
| Login 2FA | ✅ | ✅ | TOTP, YubiKey, Passkey |
| 2FA recovery codes | ✅ | ✅ | One-time 2FA disable codes |
| Real-time push sync | ✅ | ✅ | All device sync |
| Attachments / Send | ✅ | ✅ | Cloudflare KV or R2 |
| Import / export | ✅ | ✅ | Bitwarden JSON / CSV / **ZIP** |
| **Cloud backup center** | ❌ | ✅ | **Scheduled WebDAV / S3 incrementals** |
| Device management | ✅ | ✅ | **Remove devices; trust controls** |
| Login requests | ✅ | ✅ | **Cross-device login approval/unlock** |
| **Multi-user** | ✅ | ✅ | Invite-code registration |
| Domain rules | ✅ | ✅ | Equivalent domains, global exclusions |
| Fill-assist | ✅ | ✅ | `POST /fill-assist` |
| Organizations / collections / roles | ✅ | ❌ | Not implemented |
| SSO / SCIM / directory | ✅ | ❌ | Not implemented |

---

## Use it with Bitwarden apps

In the Bitwarden mobile or desktop app or the browser extension, choose **Self-hosted** on the login screen and enter your Worker's address as the server URL, for example `https://modwarden.<your-subdomain>.workers.dev`.

The first account registered becomes the owner. After that, new accounts need an invite code from the **Admin Panel**.

---

## Deploy

Production deploys run in GitHub Actions ([`deploy.yml`](./.github/workflows/deploy.yml)) whenever a `v*` tag is pushed. They use KV storage mode ([`wrangler.kv.toml`](./wrangler.kv.toml)), so no R2 bucket or card on file is needed.

### One-time setup

1. **Cloudflare:** open **Workers & Pages** once so the account gets a `workers.dev` subdomain.
2. **Database:** create a D1 database and put its ID in `wrangler.kv.toml` (`database_id`). The ID in this repository is ModWarden's production database; a fork must use its own.
   ```bash
   npx wrangler d1 create modwarden-db-apac --location apac
   ```
3. **API token:** in Cloudflare, **My Profile → API Tokens → Create Custom Token**, limited to your account:

   | Type | Permission | Access |
   |---|---|---|
   | Account | Workers Scripts | Edit |
   | Account | Workers KV Storage | Edit |
   | Account | D1 | Edit |
   | Account | Account Settings | Read |
   | User | Memberships | Read |
   | User | User Details | Read |

4. **GitHub secret:** save the token in the repository's `production` environment:
   ```bash
   gh secret set CLOUDFLARE_API_TOKEN --env production
   ```

### Releasing

1. Merge changes into `main` through a pull request. `main` is protected and CI must pass.
2. In a release pull request, bump the version in `package.json`, `package-lock.json` and `shared/app-version.ts`, and add an entry to [`RELEASE_NOTES.md`](./RELEASE_NOTES.md).
3. Tag the merged commit and push only that tag:
   ```bash
   git tag -a v1.2.3 -m "ModWarden v1.2.3"
   git push origin refs/tags/v1.2.3
   ```

The workflow builds the Web Vault, deploys the Worker, and creates the `JWT_SECRET` on the first deploy. To redeploy an existing version, run `gh workflow run deploy.yml --ref v1.2.3`.

- To hide the Web Vault, add a text variable named `HIDE_WEB_VAULT` with the value `1` under **Workers settings → Variables and Secrets**. While enabled, server-hosted frontend pages and static assets return `404 Not Found`, while the login, sync, attachment, icon, notification, and other server endpoints used by Bitwarden clients remain available; an already installed or cached PWA can continue using its local frontend. Delete the variable (or change it to anything other than `1`) to restore the server-hosted Web Vault.
- **Temporary email addresses** can't be used to create an account. The Worker compares the domain with a list bundled from [disposable-email-domains-js](https://github.com/mziyut/disposable-email-domains-js), so no address is sent anywhere. The first (owner) account isn't checked, and existing accounts can always log in. To change this, add text variables under `[vars]` in the Wrangler config and deploy again (variables set only in the Cloudflare dashboard are removed by the next deploy):
  - `DISPOSABLE_EMAIL_ALLOWLIST`: comma-separated domains to accept even though they are on the list, for example `example.com,example.org`. Subdomains are included.
  - `ALLOW_DISPOSABLE_EMAIL`: set to `1` to turn the check off.
- **Automated sign-ups** are refused: scripts and bots that identify themselves in their User-Agent, and browsers driven by tools such as Selenium, Puppeteer or Playwright. This stops simple bots, not someone who hides the automation. The first (owner) account isn't checked, logins are never checked, and nothing about the device is stored or sent to anyone else. To turn the check off, for example for your own end-to-end tests, set `ALLOW_AUTOMATED_SIGNUP` to `1` under `[vars]` in the Wrangler config and deploy again.
- **A human check at sign-up** with [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) is off until you set two keys. The sign-up form then shows the Turnstile widget, and the Worker asks Cloudflare whether the answer is valid before it creates the account. If Cloudflare can't be reached, the sign-up is refused and the invite code stays usable. The first (owner) account isn't checked, and logins are never checked. While the check is on, the sign-up page loads a script from `challenges.cloudflare.com`, and Cloudflare receives the visitor's IP address and browser signals. To turn it on:
  1. In the Cloudflare dashboard, open **Turnstile**, select **Add widget**, add your vault's hostname (for example `vault.example.com`) and choose the **Managed** mode. Use this widget only for the vault. Copy the site key and the secret key.
  2. Store both as Worker secrets, and enter each value when asked. Use `-c wrangler.toml` if you deploy with R2.
     ```bash
     npx wrangler secret put TURNSTILE_SITE_KEY -c wrangler.kv.toml
     npx wrangler secret put TURNSTILE_SECRET_KEY -c wrangler.kv.toml
     ```
     You can also add them under **Workers settings → Variables and Secrets** with the type **Secret**. Secrets take effect right away, are kept by later deploys and stay out of your fork. The site key is public, so it can also go under `[vars]` in the Wrangler config, but don't set it in both places. Never put the secret key in a config file.

  To turn it off, delete either secret. If only one key is set, the check stays off.
- **Traces** record how long each request, database query and outgoing call takes, which helps when something is slow or stuck. Cloudflare keeps them for 7 days, under **Observability** in its dashboard. Passwords, request contents and query strings aren't recorded, but URLs, approximate location and browser details are. Anyone with access to your Cloudflare account can therefore see which websites' icons were loaded, which reveals sites saved in the vault. To turn traces off, set `enabled = false` under `[observability.traces]` in the Wrangler config and deploy again.
- **Logs** record server errors and the app's own messages, in the same place and for the same 7 days. Cloudflare's per-request logs are off, because they would store each request's headers, including email addresses, device names and IP addresses. To turn logs off, set `enabled = false` under `[observability.logs]` and deploy again.

> [!TIP]
> KV (default here) vs R2 ([`wrangler.toml`](./wrangler.toml), `npm run deploy`):
>   | Storage | Card required | Max single attachment / Send file | Free tier |
>   |---|---|---|---|
>   | KV | No | 25 MiB (Cloudflare limit) | 1 GB |
>   | R2 | Yes | 100 MB (soft limit, adjustable) | 10 GB |

---

## Local development

```bash
npm install
npm run dev:kv     # Worker with local D1 and KV at http://localhost:8787 (needs JWT_SECRET in .dev.vars)
npm run dev:demo   # Web Vault with demo data and no backend
npm test           # translations and all test suites
```

---

## FAQ

- **I deleted my deployment and redeployed it. Why does registration require an invite code again?**
  Deleting or redeploying the Worker doesn't delete its data. The users, invite codes and settings in the D1 database and KV namespace are still there, so the new deployment keeps enforcing invite codes. To start from scratch, delete the **D1 database and KV namespace** as well.

- **The site says `JWT_SECRET` is missing. Why?**
  `JWT_SECRET` must be a **Secret** (a runtime value) under **Workers → Settings → Variables and Secrets**, not a build variable, which the Worker can't read at runtime. The deploy workflow creates it on the first deploy; if it was removed, the next deploy creates a new one, which signs everyone out.

---

## License

[LGPL-3.0](./LICENSE)

## Credits

- [Bitwarden](https://bitwarden.com/) - original design and clients
- [Vaultwarden](https://github.com/dani-garcia/vaultwarden) - server implementation reference
- [Cloudflare Workers](https://workers.cloudflare.com/) - serverless platform
