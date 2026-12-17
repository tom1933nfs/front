import { readJson, tooLarge } from "../lib/guard.js";
import { LOGO_PNG_BASE64 } from "../lib/email-logo.js";

const ORG_NAME = "Narodowy Front Społeczny";
const SITE_URL = "https://natfrospo.org.pl";

const hits = new Map();
const LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;

function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || "local";
}

function limited(req) {
  const now = Date.now();
  const ip = clientIp(req);
  const recent = (hits.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function oneLine(value, max) {
  return String(value ?? "").replace(/\u0000/g, "").replace(/[\r\n]+/g, " ").trim().slice(0, max);
}

function multiLine(value, max) {
  return String(value ?? "").replace(/\u0000/g, "").replace(/\r\n?/g, "\n").trim().slice(0, max);
}

function recipients() {
  return String(process.env.APPLY_TO_EMAIL || "")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item))
    .slice(0, 5);
}

function sameOrigin(req) {
  const origin = String(req.headers.origin || "");
  if (!origin) return true;
  try {
    return new URL(origin).host === String(req.headers.host || "");
  } catch (error) {
    return false;
  }
}

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderHtml({ name, email, place, role, message }) {
  const row = (label, value) =>
    `<tr><td style="padding:8px 14px 8px 0;color:#6b6b6b;font-size:14px;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:8px 0;font-size:15px;color:#1a1a1a;vertical-align:top">${value}</td></tr>`;
  const body = esc(message).replace(/\n/g, "<br>");
  return `<!doctype html><html lang="pl"><body style="margin:0;padding:24px;background:#f2efe8;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden">
<tr><td style="background:#0e0d0e;padding:18px 24px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:14px;vertical-align:middle"><img src="cid:logo" width="56" height="56" alt="" style="display:block;border-radius:8px"></td>
<td style="vertical-align:middle"><div style="color:#f6f1e7;font-size:19px;font-weight:bold;letter-spacing:0.3px">${ORG_NAME}</div>
<div style="color:#b9b2a3;font-size:13px;margin-top:3px">Nowe zgłoszenie ze strony</div></td>
</tr></table></td></tr>
<tr><td style="height:3px;line-height:3px;font-size:0;background:#a33a4c">&nbsp;</td></tr>
<tr><td style="padding:22px 24px 6px">
<table role="presentation" cellpadding="0" cellspacing="0" width="100%">
${row("Imię i nazwisko", `<strong>${esc(name)}</strong>`)}
${row("E-mail", `<a href="mailto:${esc(email)}" style="color:#1a4d8f">${esc(email)}</a>`)}
${row("Miejscowość", esc(place || "—"))}
${row("Chce pomagać przy", esc(role))}
</table></td></tr>
<tr><td style="padding:10px 24px 24px"><div style="font-size:13px;color:#6b6b6b;margin:0 0 6px">Wiadomość</div>
<div style="border-left:3px solid #b9b2a3;background:#faf8f3;padding:12px 16px;font-size:15px;line-height:1.55;color:#1a1a1a">${body}</div></td></tr>
<tr><td style="padding:14px 24px;background:#f6f4ee;color:#6b6b6b;font-size:12px">Żeby odpisać, użyjcie przycisku Odpowiedz. Wiadomość trafi na adres osoby zgłaszającej.<br><span style="color:#8a8478">${ORG_NAME} · ${SITE_URL.replace("https://", "")}</span></td></tr>
</table></body></html>`;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Niedozwolona metoda." });
    return;
  }
  if (!sameOrigin(req) || String(req.headers["x-nfs-apply"] || "") !== "1") {
    res.status(403).json({ error: "Odrzucone." });
    return;
  }

  const to = recipients();
  if (!process.env.RESEND_API_KEY || !to.length) {
    res.status(503).json({ error: "Wysyłka poczty nie jest jeszcze ustawiona." });
    return;
  }

  let body;
  try {
    body = readJson(req);
  } catch (error) {
    res.status(400).json({ error: "Niepoprawne zgłoszenie." });
    return;
  }
  if (tooLarge(body, 10_000)) {
    res.status(400).json({ error: "Zgłoszenie jest za długie." });
    return;
  }

  if (oneLine(body.website, 200)) {
    res.status(200).json({ ok: true });
    return;
  }

  const name = oneLine(body.name, 80);
  const email = oneLine(body.email, 120);
  const place = oneLine(body.place, 80);
  const role = oneLine(body.role, 60);
  const message = multiLine(body.message, 2000);
  const consent = body.consent === true;

  const valid =
    name.length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    role.length > 0 &&
    message.length >= 20 &&
    consent;
  if (!valid) {
    res.status(400).json({ error: "Uzupełnijcie wszystkie pola." });
    return;
  }

  if (limited(req)) {
    res.status(429).json({ error: "Za dużo zgłoszeń z tego adresu. Spróbujcie później." });
    return;
  }

  const text = [
    "Zgłoszenie ze strony",
    "",
    `Imię i nazwisko: ${name}`,
    `E-mail: ${email}`,
    `Miejscowość: ${place || "—"}`,
    `Chce pomagać przy: ${role}`,
    "",
    message,
  ].join("\n");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.APPLY_FROM || "Strona <onboarding@resend.dev>",
        to,
        reply_to: email,
        subject: `Zgłoszenie — ${name}`,
        html: renderHtml({ name, email, place, role, message }),
        text,
        attachments: [{ filename: "logo.png", content: LOGO_PNG_BASE64, content_id: "logo" }],
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.error("apply: Resend odrzucił wysyłkę, status", response.status);
      res.status(502).json({ error: "Nie udało się wysłać zgłoszenia." });
      return;
    }
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error("apply: błąd wysyłki", error && error.name);
    res.status(502).json({ error: "Nie udało się wysłać zgłoszenia." });
  } finally {
    clearTimeout(timer);
  }
}
