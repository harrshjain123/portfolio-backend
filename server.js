// ============================================================
// server.js — Harsh Jain Portfolio Contact Form Backend
// ============================================================
// SETUP:
//   1. npm install
//   2. Copy .env.example to .env and fill in your Gmail details
//   3. node server.js  (or: npm run dev  for auto-reload)
//
// Receives POST /api/contact  from the portfolio form
// Sends you an email via Gmail SMTP (nodemailer)
// Returns JSON so the frontend can show a success/error toast
// ============================================================

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ───────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Allow requests from your portfolio (update ALLOWED_ORIGIN in .env)
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || "*",
  methods: ["POST", "GET"],
}));

// Rate limit: max 5 form submits per 15 minutes per IP (anti-spam)
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: "Too many requests. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

// ── Nodemailer transporter (Gmail) ───────────────────────────
// Uses Gmail App Password (NOT your regular password)
// To set up: Google Account → Security → 2-Step Verification → App Passwords
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,   // e.g. harrshjain25@gmail.com
    pass: process.env.GMAIL_PASS,   // 16-char App Password (no spaces)
  },
});

// Verify transporter on startup
transporter.verify((error) => {
  if (error) {
    console.error("❌ Email transporter error:", error.message);
    console.log("   → Check GMAIL_USER and GMAIL_PASS in your .env file");
  } else {
    console.log("✅ Email transporter ready — Gmail connected");
  }
});

// ── Validation rules ─────────────────────────────────────────
const contactValidation = [
  body("fullname")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({ max: 100 }).withMessage("Name too long"),

  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email address")
    .normalizeEmail(),

  body("message")
    .trim()
    .notEmpty().withMessage("Message is required")
    .isLength({ min: 10, max: 2000 }).withMessage("Message must be 10–2000 characters"),
];

// ── POST /api/contact ────────────────────────────────────────
app.post("/api/contact", contactLimiter, contactValidation, async (req, res) => {
  // Validation check
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  const { fullname, email, message } = req.body;
  const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const senderIP = req.headers["x-forwarded-for"] || req.socket.remoteAddress;

  // ── Email to YOU (Harsh) ─────────────────────────────────
  const ownerMailOptions = {
    from: `"Portfolio Contact" <${process.env.GMAIL_USER}>`,
    to: process.env.GMAIL_USER,             // You receive it at your own Gmail
    replyTo: email,                          // Clicking Reply will reply to sender
    subject: `📩 New Contact: ${fullname} — Portfolio`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Inter, sans-serif; background: #f4f4f8; margin: 0; padding: 20px; }
          .card { background: #fff; border-radius: 12px; padding: 32px; max-width: 560px; margin: 0 auto; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
          .badge { display: inline-block; background: #4f6ef7; color: #fff; padding: 4px 12px; border-radius: 100px; font-size: 12px; font-weight: 700; margin-bottom: 20px; }
          h2 { color: #0d0f1a; font-size: 22px; margin: 0 0 20px; }
          .row { margin-bottom: 16px; }
          .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #7a7f9a; font-weight: 700; margin-bottom: 4px; }
          .value { font-size: 15px; color: #0d0f1a; font-weight: 500; }
          .message-box { background: #f8f9ff; border: 1px solid #eef0ff; border-radius: 8px; padding: 16px; margin-top: 4px; font-size: 14px; color: #3b3f5c; line-height: 1.7; white-space: pre-wrap; }
          .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #eef0ff; font-size: 12px; color: #9ca3af; }
          .btn { display: inline-block; background: #4f6ef7; color: #fff; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600; margin-top: 16px; }
        </style>
      </head>
      <body>
        <div class="card">
          <span class="badge">New Portfolio Contact</span>
          <h2>Someone reached out from your portfolio!</h2>

          <div class="row">
            <div class="label">Name</div>
            <div class="value">${fullname}</div>
          </div>

          <div class="row">
            <div class="label">Email</div>
            <div class="value"><a href="mailto:${email}">${email}</a></div>
          </div>

          <div class="row">
            <div class="label">Message</div>
            <div class="message-box">${message.replace(/\n/g, "<br>")}</div>
          </div>

          <a href="mailto:${email}" class="btn">Reply to ${fullname} →</a>

          <div class="footer">
            Received at ${timestamp} IST &nbsp;·&nbsp; Sent from harshj.in portfolio contact form<br>
            IP: ${senderIP}
          </div>
        </div>
      </body>
      </html>
    `,
  };

  // ── Auto-reply to SENDER ──────────────────────────────────
  const autoReplyOptions = {
    from: `"Harsh Jain" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: "Thanks for reaching out — Harsh Jain",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Inter, sans-serif; background: #f4f4f8; margin: 0; padding: 20px; }
          .card { background: #fff; border-radius: 12px; padding: 32px; max-width: 520px; margin: 0 auto; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
          .avatar { width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg,#4f6ef7,#8b5cf6); display: grid; place-items: center; font-size: 22px; font-weight: 800; color: #fff; margin-bottom: 20px; }
          h2 { color: #0d0f1a; font-size: 20px; margin: 0 0 12px; }
          p { color: #3b3f5c; font-size: 15px; line-height: 1.7; }
          .quote { background: #f8f9ff; border-left: 3px solid #4f6ef7; padding: 12px 16px; border-radius: 0 8px 8px 0; font-size: 14px; color: #3b3f5c; margin: 20px 0; }
          .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #eef0ff; font-size: 12px; color: #9ca3af; }
          .sig { color: #0d0f1a; font-weight: 700; font-size: 15px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="avatar">HJ</div>
          <h2>Thanks for reaching out, ${fullname}! 👋</h2>
          <p>I've received your message and will get back to you within <strong>24 hours</strong>.</p>

          <div class="quote">
            "${message.length > 150 ? message.substring(0, 150) + "…" : message}"
          </div>

          <p>In the meantime, feel free to connect with me on <a href="https://linkedin.com/in/harshjain" style="color:#4f6ef7">LinkedIn</a>.</p>

          <p class="sig">— Harsh Jain</p>
          <p style="color:#7a7f9a;font-size:13px;">Performance Marketer &amp; Brand Manager · PixellKey · Nagpur</p>

          <div class="footer">
            You're receiving this because you submitted the contact form at harshj.in
          </div>
        </div>
      </body>
      </html>
    `,
  };

  // ── Send both emails ──────────────────────────────────────
  try {
    await transporter.sendMail(ownerMailOptions);
    await transporter.sendMail(autoReplyOptions);

    console.log(`✅ Contact from: ${fullname} <${email}> at ${timestamp}`);

    return res.status(200).json({
      success: true,
      message: "Message sent! I'll reply within 24 hours.",
    });
  } catch (err) {
    console.error("❌ Email send error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to send message. Please email me directly at harrshjain25@gmail.com",
    });
  }
});

// ── Health check ─────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Harsh Jain Portfolio Backend", timestamp: new Date().toISOString() });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Portfolio backend running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
  console.log(`   Contact endpoint: POST http://localhost:${PORT}/api/contact\n`);
});
