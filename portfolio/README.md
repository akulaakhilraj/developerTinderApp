# Portfolio

A responsive portfolio with a hamburger sidebar, Experience section, and Signup/Contact forms backed by a minimal Node/Express API.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Editing your Experience

Update `public/data/experience.json` with your real experience. Schema:

```json
[
  {
    "company": "Company Name",
    "role": "Your Role",
    "period": "YYYY — YYYY or Present",
    "description": "Short summary",
    "highlights": ["bullet one", "bullet two"],
    "technologies": ["Tech A", "Tech B"]
  }
]
```

## Where form submissions go

- Signup submissions: `data/signups.jsonl`
- Contact submissions: `data/contacts.jsonl`

Each line is a JSON record for easy parsing/ingestion.

## Build/deploy

This is a simple Node server that serves static files and handles POST requests. For production, set `PORT` and run:

```bash
npm run start
```

Consider putting it behind a reverse proxy (e.g., Nginx) and adding HTTPS, rate limiting, and validation per your needs.