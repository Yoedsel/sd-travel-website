# Deployment Guide — Hostinger

Target: **Hostinger Node.js Web App** (Business Web Hosting or Cloud plans) + **Hostinger MySQL**.
A VPS also works (section C) if you need more control.

---

## A. One-time setup

### A1. Create the production database
1. hPanel → **Databases → Management** → create database `u123_sdtravels` and user `u123_sdtravels` with a strong password.
2. Note the host (usually `localhost` when the app runs on the same plan).
3. To run migrations or Prisma Studio **from your own laptop**, enable **Remote MySQL** for your IP and use the remote hostname Hostinger shows.

### A2. Create the Node.js web app
1. hPanel → **Websites → Add Website → Node.js web app** → choose the domain (e.g. `sdtravels.bt`).
2. Connect the GitHub repository and choose the **`main`** branch.
3. Build settings:

| Field | Value |
|---|---|
| Framework / application type | Next.js (`next`) |
| Node version | 22.x (20+ required) |
| Build script | `build:production` |
| Output directory | `.next` |

`build:production` runs `prisma generate → prisma migrate deploy → next build`, so every deploy applies pending migrations before the site is built. Hostinger applies `output: "standalone"` itself; our `next.config.ts` already sets it and exports a plain object, as Hostinger requires.

### A3. Environment variables
Add these in the web app's **Environment variables** panel (never in the repository):

```
NEXT_PUBLIC_SITE_URL=https://sdtravels.bt
DATABASE_URL=mysql://u123_sdtravels:<password>@localhost:3306/u123_sdtravels
AUTH_SECRET=<openssl rand -base64 48>
CLOUDINARY_CLOUD_NAME=…
CLOUDINARY_API_KEY=…
CLOUDINARY_API_SECRET=…
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=no-reply@sdtravels.bt
SMTP_PASSWORD=…
SMTP_FROM=SD Travels Bhutan <no-reply@sdtravels.bt>
BUSINESS_EMAIL=hello@sdtravels.bt
NEXT_PUBLIC_WHATSAPP_NUMBER=975XXXXXXXX
SEED_ADMIN_NAME=…
SEED_ADMIN_EMAIL=…
SEED_ADMIN_PASSWORD=<temporary strong password>
```

> `NEXT_PUBLIC_*` values are baked in at build time — redeploy after changing them.
> Special characters in the DB password must be URL-encoded in `DATABASE_URL` (e.g. `@` → `%40`).

### A4. First deploy and seed
1. Click **Deploy**. The first build creates all tables.
2. Seed once — from your laptop with Remote MySQL enabled:
   ```bash
   DATABASE_URL="mysql://user:pass@<remote-host>:3306/db" SEED_ADMIN_EMAIL=… SEED_ADMIN_PASSWORD=… npm run db:seed
   ```
   (or over SSH on the server: `npm run db:seed`).
3. Log in at `https://sdtravels.bt/admin`, then **change the seeded content**: replace placeholder testimonials, phone numbers and the address in Settings.

### A5. Domain, HTTPS, email
- Point the domain's DNS to Hostinger, then enable the free **SSL** certificate and **Force HTTPS**.
- Create the `no-reply@` and `hello@` mailboxes and make sure SPF, DKIM and DMARC DNS records exist for the domain; verify deliverability with mail-tester.com.
- Google Search Console: verify the domain and submit `https://sdtravels.bt/sitemap.xml`.

---

## B. Every release

1. Merge `develop → main` via pull request (lint, typecheck and build must pass).
2. Hostinger rebuilds from `main` (auto-deploy if enabled, otherwise click **Redeploy**).
3. Smoke test: home, a tour page, submit a test enquiry, log in to the CMS, check the enquiry email.
4. If something breaks: redeploy the previous commit from the deployments list. Migrations are forward-only — fix forward with a new migration rather than editing an applied one.

---

## C. Alternative: Hostinger VPS (Ubuntu)

```bash
# once
sudo apt update && sudo apt install -y nginx mysql-server
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm i -g pm2
git clone https://github.com/<org>/sd-travel-website.git /var/www/sdtravels && cd /var/www/sdtravels
cp .env.example .env && nano .env     # production values (cp .env .env.local too)
npm ci && npm run build:production
cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
PORT=3000 pm2 start .next/standalone/server.js --name sdtravels --node-args="--env-file=/var/www/sdtravels/.env" && pm2 save && pm2 startup

# each release
git pull && npm ci && npm run build:production \
 && cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/ \
 && pm2 reload sdtravels
```

Nginx reverse proxy (`/etc/nginx/sites-available/sdtravels`), then `sudo certbot --nginx -d sdtravels.bt -d www.sdtravels.bt`:

```nginx
server {
  server_name sdtravels.bt www.sdtravels.bt;
  client_max_body_size 12m;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Real-IP $remote_addr;
  }
}
```

---

## D. Backups & maintenance

| Task | How | When |
|---|---|---|
| Database backup | hPanel → Backups (daily) **plus** a weekly manual export: `mysqldump --single-transaction u123_sdtravels > backup-$(date +%F).sql` kept off-server | Weekly |
| Restore test | Import the latest dump into a local DB and run the site | Monthly |
| Dependency updates | `npm outdated`, update on a feature branch, run the test checklist | Monthly |
| Security updates | `npm audit` | Monthly |
| Review admins | Deactivate unused accounts (`is_active = 0`) | Quarterly |

## E. Notes and limits
- **The rate limiter is in memory** — correct for one Node process (Hostinger web apps, single PM2 instance). If you scale to several instances, move it to MySQL or Redis (`lib/rate-limit.ts`).
- **Build needs the database** — public pages are pre-rendered at build time from MySQL.
- **Unknown tour slugs** render the not-found page with `noindex` (streamed pages can't change the HTTP status after the shell is sent). Search engines treat this correctly.
