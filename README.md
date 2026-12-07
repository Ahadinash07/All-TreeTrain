# All Terrain Tree Service

## Run
    npm install
    cp .env.example .env.local   # then fill it in
    npm run dev                  # or: npm run build && npm start

## Admin
Open `/admin` and log in with `ADMIN_PASSWORD`. Saved changes are live immediately; no rebuild.

## Hosting
Admin changes and uploads are written to `data/` (or `DATA_DIR`). Use a host with a persistent disk
(VPS, or a Node service with a mounted volume) and back that folder up. Serverless hosts such as
Vercel or Netlify have a read-only filesystem, so saving would fail there.
Run a single instance and serve it over HTTPS.

`content/default.json` is only the starting content.
