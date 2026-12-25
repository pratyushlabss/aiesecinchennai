# Who can change what

| Part | Where it lives | Who can change it | How to give access |
|---|---|---|---|
| Registrations data (rows, Status, Approved, Selected, Team notes) | The Google Sheet | Anyone the sheet is shared with as **Editor** | Sheet → **Share** → add their email → **Editor** |
| Backend code (Code.gs) | Extensions → Apps Script inside the sheet | Sheet editors can edit it | Same as above |
| Publishing backend changes (same URL) | Apps Script deployment | The sheet **owner**, or Claude through clasp (below) | Keep publishing with the owner's account |
| Website (pages, text, design) | This folder | Anyone with the folder or the Git repository | Share the repository |
| Live website | Cloudflare Pages project `aiesec-chennai-recruitments` | Cloudflare account members | Cloudflare → **Manage account → Members → Invite** |

## Rules for the team
- Edit only the orange columns in the sheet: **Status, Approved, Selected, Team notes**. The others are filled in by the website.
- Do not rename the **Registrations** tab or change row 1. The website stops working if the headers change.
  If that happens, use **Recruitments → Repair sheet layout**.
- Never share the sheet link publicly, and never unhide column U (private link keys).
- Code changes: edit, then ask the owner (or Claude) to publish with **Deploy → Manage deployments → Edit → Version: New version**.
  Never use **New deployment**: it creates a different URL, and the website would keep calling the old one.
  The web app runs as whoever deployed it, so publish from the owner's account.

## How Claude updates things from this folder
| Task | Command | Needs |
|---|---|---|
| Update and publish the website | `npm run deploy` | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` in `.env` |
| Download the live backend code | `npm run backend:pull` | clasp login + `apps-script/.clasp.json` |
| Upload backend code (not published yet) | `npm run backend:push` | same |
| Upload and publish backend code on the same URL | `npm run backend:deploy` | same + `APPS_SCRIPT_DEPLOYMENT_ID` in `.env` |
| Read or edit sheet rows | Google Drive connector in claude.ai | Owner connects Google Drive in claude.ai connector settings |

### One-time setup for the backend commands (owner does this once)
1. Turn on the Apps Script API: https://script.google.com/home/usersettings → **Google Apps Script API: On**.
2. In this folder's terminal run `npx @google/clasp@3 login` and sign in with the account that owns the sheet.
   This saves a login in your home folder (`~/.clasprc.json`), not in this project.
3. In Apps Script → **Project Settings**, copy the **Script ID**. It goes into `apps-script/.clasp.json`:
   `{ "scriptId": "<Script ID>", "rootDir": "." }`
