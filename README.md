# AIESEC in Chennai · Recruitments 27.1

Front end built from the Figma file "AIESEC in Chennai, Recruitments 27.1"
(https://www.figma.com/design/AhoP1MT2kwliIcef3aFz3z). React + TypeScript + Vite, plain CSS.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production files in dist/
```

## Pages
| Path | Screen in Figma |
|---|---|
| `/` | Home (phone Register bar hides while the footer is on screen) |
| `/register` (`?team=ogx\|icx\|bd\|marketing` pre-picks a team) | Register, Register with errors, Closed (after the deadline in `src/config.ts`) |
| `/pay?id=…&t=…` | Pay |
| `/status?id=…&t=…` | Status: Not paid, Checking, Verified, Rejected |

The host must serve `index.html` for every path (SPA fallback).

## Access
Who can change the sheet, backend and live site, and how updates are published: [ACCESS.md](ACCESS.md).

## Deploy
Live at https://aiesec-chennai-recruitments.pages.dev (Cloudflare Pages).

**Every push to `main` publishes the site automatically** ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)), using the
repository secrets `VITE_API_URL`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Watch it under the repo's Actions tab.
It does not publish the backend; that is still `npm run backend:deploy`.

To publish from your own computer instead, run `npm run deploy`: it builds and uploads `dist/`. It reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`
from `.env` (never commit it; never prefix those with `VITE_`).

## Backend
The Google Sheet backend is in [apps-script/](apps-script/) — follow [apps-script/README.md](apps-script/README.md).

`src/lib/api.ts` defines four calls: `register`, `resume`, `status`, `payment`.
- Set `VITE_API_URL` in `.env` (copy `.env.example`). There is no demo mode: without it, or if the server
  can't be reached, the forms show an error.
- Each call POSTs `{action, ...}` as text/plain JSON, which suits a
  Google Apps Script web app writing to the registrations sheet. Reply with `{ ok, data | error }`.
  Only a team member changing the sheet should ever set `verified`.
- Private links look like `/status#id=CHN271-0001&t=…`. The key is after `#` so it never reaches server logs.

`VITE_TURNSTILE_SITE_KEY` turns on the Cloudflare Turnstile spam check (verify the token on the server).

## Still needed (from the Figma Read me)
Fill these in `src/config.ts` and `src/content.ts`, then drop images into `public/`:
official logo, photos (hero, team at work, one per team, gallery; set `showGallery = true` once they exist),
GPay QR image, UPI ID and account name, contact details, partner logos, a check of the five numbers,
and the privacy note link.
