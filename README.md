# All Terrain Tree Service

## Run
    npm install
    cp .env.example .env.local   # then fill it in
    npm run dev                  # or: npm run build && npm start

## Admin
Open `/admin` and log in with `ADMIN_PASSWORD`. Saved changes are live immediately; no rebuild.

## Lead Emails
Estimate form submissions are saved to `data/leads.json` and emailed to `allterraints@gmail.com` (editable in `/admin` under Leads -> Recipient Emails):
- **Default (No credentials required)**: Sends directly via `https://formsubmit.co/ajax/<recipient>` from the form. On your first live form submission, click the one-time activation link sent to `allterraints@gmail.com` by FormSubmit.
- **Optional Direct Server Delivery**: If `SMTP_HOST` (e.g. `smtp.hostinger.com`) or Linux `/usr/sbin/sendmail` is configured, `/api/contact` can deliver directly as a fallback.

## Hosting
Admin changes and uploads are written to `data/` (or `DATA_DIR`). Use a host with a persistent disk
(VPS, or a Node service with a mounted volume) and back that folder up. Serverless hosts such as
Vercel or Netlify have a read-only filesystem, so saving would fail there.
Run a single instance and serve it over HTTPS.

`content/default.json` is only the starting content.
