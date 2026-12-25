# Google Sheet backend

The website saves registrations to a Google Sheet through a small Apps Script ([Code.gs](Code.gs)).
Setting it up takes about 10 minutes and needs no coding.
For what each column means and how the statuses flow, see [BACKEND.md](BACKEND.md).

## 1. Create the sheet
1. Sign in with the AIESEC in Chennai Google account that should own the data.
2. Go to [sheets.new](https://sheets.new) and name the file **AIESEC in Chennai · Recruitments 27.1**.
3. Open **Extensions → Apps Script**.

## 2. Add the script
1. In the Apps Script editor, delete everything in `Code.gs` and paste in the whole of [Code.gs](Code.gs).
2. Click the gear (**Project Settings**), tick **Show "appsscript.json" manifest file in editor**, then open
   `appsscript.json` and replace it with [appsscript.json](appsscript.json).
3. Save (⌘S).

## 3. Run setup once
1. In the toolbar, choose the function **setup** and click **Run**.
2. Google asks for permission. Click **Review permissions**, choose the account, then
   **Advanced → Go to (project name) → Allow**. (The warning appears because the script is yours, not a published app.)
3. Back in the sheet you now have a **Registrations** tab with coloured headers, a Status dropdown and a
   **Recruitments** menu.

## 4. Spam check (not active yet)
Version 2 of the script does **not** check the Cloudflare Turnstile token, so anyone can send registrations
straight to the script, and each one sends an ID email. Adding a site key to `.env` only shows the widget;
it gives no protection until the script verifies the token. Add that before going live.

## 5. Publish it as a web app
1. **Deploy → New deployment**, type **Web app**.
2. Execute as: **Me**. Who has access: **Anyone**.
3. Click **Deploy** and copy the **Web app URL** (ends in `/exec`).
4. In the website folder, copy `.env.example` to `.env` and set `VITE_API_URL=` that URL.
5. Restart `npm run dev` (or rebuild). Opening the URL in a browser should say the backend is running.

After changing `Code.gs` later, use **Deploy → Manage deployments → Edit → Version: New version**, so the URL stays the same.

## How the team uses it
| Status | Who sets it | What the person sees |
|---|---|---|
| Not paid | The website, on registration | “Your payment is still pending” |
| Checking | The website, when they send a transaction ID | “We’re checking your payment” |
| **Verified** | **A team member**, after finding the ₹350 in GPay with that 12-digit UPI transaction ID | “You’re confirmed” |
| Rejected | A team member, if the payment cannot be found | “We couldn’t find this payment”, with a box to send the ID again |

- Change only **Status**, **Approved**, **Selected** and **Team notes** (orange headers). Other columns are filled by the website; the sheet warns before you edit them.
- **Txn ID also used by** turns red when two registrations send the same transaction ID. Check those carefully.
- **Recruitments → Show payments to check** filters to Checking; **Show everyone** clears it.
- **Recruitments → Send missing ID emails** resends the ID email to anyone whose "ID emailed at" is blank.
- The hidden column U holds each person's private link key. Leave it hidden and never share it.

## Privacy
The sheet holds names, phone numbers, emails and dates of birth. Share it only with the people checking payments,
and keep link sharing **off**. Nobody outside can read it through the website: the site can only add a registration,
look up one person by their own email and number, or by their private link.
