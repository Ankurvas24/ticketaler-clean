# TicketAlert

**Availability monitor and alarm notifier for BookMyShow & District.in.**

Paste any event URL. The server watches it 24/7 and the moment tickets go on
sale, it fires:

- 🔔 A loud browser push notification (works even when your screen is off)
- 📲 An SMS via Twilio
- 📞 A phone call via Twilio reading the event name aloud
- 📧 An email

Every alert includes a **direct booking link**. You open the link and complete
the purchase yourself. TicketAlert does not automate purchasing.

---

## Quick Start

### 1. Clone and set up

```bash
git clone <your-repo>
cd ticket-notifier
pip install -r requirements.txt
playwright install chromium --with-deps
```

### 2. Generate VAPID keys (Web Push)

```bash
python generate_keys.py
```

Copy the output into `.env`.

### 3. Configure `.env`

```bash
cp .env.example .env
# Edit .env — at minimum set VAPID keys + CONTACT_EMAIL
```

### 4. Run

```bash
python start.py
# or with gunicorn:
gunicorn -c backend/gunicorn_config.py backend.app:app
```

Open `http://localhost:8000`.

---

## Deploy to Railway

1. Push to GitHub.
2. New Railway project → "Deploy from GitHub repo".
3. Add all env vars from `.env.example` in the Railway dashboard.
4. Set `DATABASE_URL` to a Railway PostgreSQL addon for persistence.
5. Done — Railway auto-deploys on every push.

---

## Supported Sites

- `in.bookmyshow.com` — BookMyShow
- `district.in` — District
- `insider.in` — Insider
- `paytm.com/event` — Paytm Events
- `zomato.com/events` — Zomato Events
- `ticketnew.com`
- `kyazoonga.com`

---

## How It Checks Availability

**BookMyShow** (fastest): hits the BMS internal JSON API directly — no browser
needed, result in < 1 s.

**All other platforms**: headless Playwright + optional residential proxy
(`PROXY_SERVER` / `PROXY_USERNAME` / `PROXY_PASSWORD`). The browser parses the
page for availability keywords like "Book Now", "Sold Out", "Coming Soon".

Checks respect a minimum 15-second interval per watcher to avoid overloading
the ticketing platforms.

---

## Architecture

```
Flask backend (app.py)
  ├── Monitor loop thread     — polls watched URLs on a timer
  ├── scraper.py              — BMS API + Playwright HTML parser
  ├── auth.py                 — Google OAuth per-user sessions
  └── Notify on "available":
        ├── Web Push (pywebpush)
        ├── SMS (Twilio)
        ├── Voice call (Twilio TTS)
        └── Email (SMTP)

Frontend (index.html + sw.js)
  ├── Service worker          — receives push notifications
  ├── Alarm sound             — Web Audio API burst on availability
  └── Booking link            — direct URL to event's ticket page
```

---

## Environment Variables

See `.env.example` for the full list with descriptions.

Only `VAPID_PRIVATE_KEY` and `VAPID_PUBLIC_KEY` are strictly required to run.
Everything else (Twilio, SMTP, Google OAuth, PostgreSQL) is optional — the app
works without them, just without those specific alert channels.
