# Portfolio Contact Form Backend

Express.js server that receives contact form submissions from Harsh Jain's portfolio and sends emails via Gmail.

---

## ⚡ Quick Setup (5 minutes)

### Step 1 — Get a Gmail App Password

This is a special password that lets the server send email FROM your Gmail **without exposing your real password**.

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Make sure **2-Step Verification** is ON
3. Search for **"App Passwords"** in the security page search bar
4. Click App Passwords → Select app: **Mail** → Device: **Other** → type `Portfolio`
5. Click **Generate** → copy the 16-character password (looks like: `abcd efgh ijkl mnop`)
6. Remove the spaces: `abcdefghijklmnop`

### Step 2 — Create your .env file

```bash
# In the portfolio-backend folder:
cp .env.example .env
```

Open `.env` and fill in:
```
GMAIL_USER=harrshjain25@gmail.com
GMAIL_PASS=abcdefghijklmnop      ← your 16-char app password (no spaces)
PORT=3001
ALLOWED_ORIGIN=*
```

### Step 3 — Install and run

```bash
npm install
npm start
```

You should see:
```
✅ Email transporter ready — Gmail connected
🚀 Portfolio backend running on http://localhost:3001
```

### Step 4 — Test it

Open your portfolio → go to Contact tab → fill the form → Submit.

You should:
- See a green toast notification in the portfolio
- Receive an email at `harrshjain25@gmail.com`
- The person who contacted you gets an auto-reply

---

## 🌐 Deploy Online (so it works when your laptop is off)

### Option A — Render.com (FREE, recommended)

1. Push this `portfolio-backend` folder to a GitHub repo
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Environment:** Node
5. Add Environment Variables (same as your .env):
   - `GMAIL_USER` = harrshjain25@gmail.com
   - `GMAIL_PASS` = your app password
   - `ALLOWED_ORIGIN` = https://your-portfolio-domain.com
6. Deploy → copy your Render URL (e.g. `https://harsh-portfolio.onrender.com`)

### Step after deploying online

In `assets/js/script.js`, find this line and update with your real Render URL:

```js
const BACKEND_URL = "http://localhost:3001/api/contact";
// Change to:
const BACKEND_URL = "https://harsh-portfolio.onrender.com/api/contact";
```

---

## 📦 What Each File Does

| File | Purpose |
|---|---|
| `server.js` | Main server — Express routes, nodemailer, validation |
| `.env.example` | Template for your credentials (copy to `.env`) |
| `.env` | Your real credentials (never commit this to GitHub!) |
| `.gitignore` | Excludes `.env` and `node_modules` from git |

---

## 🔒 Security Features

- **Rate limiting** — max 5 form submissions per IP per 15 minutes (prevents spam)
- **Input validation** — name/email/message are sanitized and validated
- **CORS control** — only accepts requests from your portfolio origin
- **No credentials in code** — all secrets in `.env` file

---

## API Reference

### `POST /api/contact`

**Request body (JSON):**
```json
{
  "fullname": "John Doe",
  "email": "john@example.com",
  "message": "I'd like to work with you on a campaign."
}
```

**Success response:**
```json
{ "success": true, "message": "Message sent! I'll reply within 24 hours." }
```

**Error response:**
```json
{ "success": false, "message": "Email is required" }
```

### `GET /api/health`
Returns `{ "status": "ok" }` — useful for checking if server is running.
