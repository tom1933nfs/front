import { head, put } from "@vercel/blob";
import { access, readJson, storeReady, tooLarge } from "../lib/guard.js";
import { sanitizeContent } from "../lib/sanitize.js";

const PATHNAME = "site-content.json";

async function readSaved() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const meta = await head(PATHNAME);
    const response = await fetch(`${meta.url}${meta.url.includes("?") ? "&" : "?"}v=${Date.now()}`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    const content = await readSaved();
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      configured: storeReady(),
      saved: Boolean(content),
      content,
    });
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: "Niedozwolona metoda." });
    return;
  }

  const gate = access(req, true);
  if (gate === "unconfigured") {
    res.status(503).json({ error: "Najpierw ustawcie magazyn Blob i hasło ADMIN_PASSWORD w projekcie Vercel, potem zróbcie Redeploy." });
    return;
  }
  if (gate !== "ok") {
    res.status(401).json({ error: "Sesja wygasła. Wejdźcie ponownie." });
    return;
  }

  try {
    const body = readJson(req);
    if (tooLarge(body)) {
      res.status(413).json({ error: "Za duży zapis. Podzielcie tekst albo zmniejszcie liczbę wpisów." });
      return;
    }
    const content = sanitizeContent(body.content ?? body);
    await put(PATHNAME, JSON.stringify(content), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    res.status(200).json({ ok: true });
  } catch (error) {
    res.status(400).json({ error: "Nie udało się zapisać treści. Sprawdźcie, czy magazyn Blob jest podłączony do projektu." });
  }
}
