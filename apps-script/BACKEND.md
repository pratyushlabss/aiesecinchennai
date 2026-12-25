# Backend and Google Sheet layout

The backend is [Code.gs](Code.gs): a Google Apps Script attached to one Google Sheet.
The website sends every request to it, and it reads and writes the sheet.
Setup steps are in [README.md](README.md).

## How it fits together

```
Website (React)  ──POST {action, ...}──▶  Apps Script web app  ──▶  Google Sheet "Registrations"
                 ◀──{ok, data | error}──                       ◀──  team edits Status by hand
```

| Action | Sent by | Does |
|---|---|---|
| `register` | Register form | Checks the details again, blocks a repeat email or WhatsApp number, adds a row with status **Not paid**, returns ID + private link key |
| `resume` | "Continue your payment" | Finds a registration by email **and** WhatsApp number |
| `status` | Status page | Looks up one registration by ID + private link key |
| `payment` | Pay page | Saves the UPI transaction ID and amount, sets status to **Checking**, flags a transaction ID that someone else already used |

The website gets back `{ id, token, firstName, status }`, where `status` is `not_paid`, `checking`, `verified` or `rejected`.
Nothing else about anyone is ever returned.

## Sheet layout (version 2): tab **Registrations**, one row per person

Orange headers are filled in by the team; every other column is filled in by the website or the script.

| # | Column | Filled by | Rule |
|---|---|---|---|
| A | Registration ID | Website | `CHN271-0001`, in order; a deleted row's number is never reused |
| B | **Status** | Website, then **team** | Not paid / Checking / Verified / Rejected |
| C | **Approved** | **Team** | Yes / No |
| D | **Selected** | **Team** | Selected / Not selected |
| E | Full name | Website | at least 2 letters, up to 100 characters |
| F | Email | Website | lowercase, one registration per email |
| G | WhatsApp (+91) | Website | 10 digits starting 6–9, one registration per number |
| H | College or institution | Website | required, up to 150 characters |
| I | Date of birth | Website | `YYYY-MM-DD` |
| J | Team | Website | Outgoing Global Exchanges / Incoming Global Exchanges / Business Development / Marketing / Not sure yet |
| K | Shared by | Website | up to 100 characters; "None" if empty |
| L | Area of expertise | Website | optional, up to 300 characters |
| M | UPI transaction ID | Website (Pay) | exactly 12 digits |
| N | Amount paid (₹) | Website (Pay) | must be 350 |
| O | Txn ID also used by | Script | other IDs that sent the same transaction ID (red) |
| P | Registered at | Website | India time |
| Q | Payment sent at | Website | India time |
| R | Status changed at | Script | stamped when Status changes |
| S | **Team notes** | **Team** | free text |
| T | Agreed to be contacted | Website | Yes |
| U | Private link key | Website | hidden; never share |
| V | ID emailed at | Script | when the registration-ID email was sent; blank means not sent |

The website sends the team's **full name** (not a short code) and these field names:
`fullName, email, whatsapp, college, dob, team, referredBy, expertise, consent` (register),
`email, whatsapp` (resume), `id, token` (status), `id, token, upiTxnId, amount` (payment).

## Status flow

```
Not paid ──(person sends txn ID)──▶ Checking ──(team finds ₹350 in GPay)──▶ Verified ✅
                                       │
                                       └──(payment not found)──▶ Rejected ──(person resends)──▶ Checking
```

- Only a team member can set **Verified** or **Rejected**.
- A Verified person can't be moved back by the website.

## Columns are created for you

Running **setup** once (see [README.md](README.md)) creates the tab, headers, the Status / Approved / Selected dropdowns
and colours, the hidden private-link-key column, edit warnings on website-filled columns, and a **Recruitments** menu:
Show payments to check, Show everyone, Send missing ID emails, Repair sheet layout.

After registering, each person gets an email with their registration ID (not their private link).
