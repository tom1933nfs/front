import { access, clearSession, issueSession, lockedOut, noteFailure, passwordMatches, readJson, storeReady, tooLarge } from "../lib/guard.js";

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    res.setHeader("Cache-Control", "no-store");
    res.status(access(req) === "ok" ? 200 : 401).json({ ok: access(req) === "ok" });
    return;
  }

  if (req.method === "DELETE") {
    if (String(req.headers["x-nfs-request"] || "") !== "1") {
      res.status(401).json({ error: "Brak sesji." });
      return;
    }
    res.setHeader("Set-Cookie", clearSession());
    res.status(200).json({ ok: true });
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST, DELETE");
    res.status(405).json({ error: "Niedozwolona metoda." });
    return;
  }

  if (!storeReady()) {
    res.status(503).json({ error: "Najpierw ustawcie magazyn Blob i hasło ADMIN_PASSWORD w projekcie Vercel, potem zróbcie Redeploy." });
    return;
  }
  if (lockedOut(req)) {
    await wait(800);
    res.status(429).json({ error: "Za dużo prób. Odczekajcie kwadrans." });
    return;
  }

  try {
    const body = readJson(req);
    if (tooLarge(body, 4_000)) {
      res.status(400).json({ error: "Nie udało się wejść." });
      return;
    }
    if (!passwordMatches(body.password)) {
      noteFailure(req);
      await wait(800);
      res.status(401).json({ error: "Nie udało się wejść. Sprawdźcie hasło." });
      return;
    }
    res.setHeader("Set-Cookie", issueSession());
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ ok: true });
  } catch (error) {
    res.status(400).json({ error: "Nie udało się wejść." });
  }
}
