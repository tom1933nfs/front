import { put } from "@vercel/blob";
import { access, readJson, tooLarge } from "../lib/guard.js";

const TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function sniff(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 6) {
    const head = bytes.toString("ascii", 0, 6);
    if (head === "GIF87a" || head === "GIF89a") return "image/gif";
  }
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return "";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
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
    if (tooLarge(body, 5_000_000)) {
      res.status(413).json({ error: "Zdjęcie jest większe niż 3,5 MB." });
      return;
    }
    const raw = String(body.data || "").replace(/^data:[^,]+,/, "");
    const bytes = Buffer.from(raw, "base64");
    const type = sniff(bytes);
    if (!type || !TYPES[type] || bytes.length > 3_500_000) {
      res.status(400).json({ error: "Przyjmujemy tylko prawdziwe zdjęcia JPG, PNG, WEBP albo GIF, do 3,5 MB." });
      return;
    }
    const folder = body.kind === "logo" ? "logo" : "galeria";
    const blob = await put(`${folder}/${Date.now()}.${TYPES[type]}`, bytes, {
      access: "public",
      addRandomSuffix: true,
      contentType: type,
    });
    res.status(200).json({ url: blob.url });
  } catch (error) {
    res.status(400).json({ error: "Nie udało się wgrać zdjęcia." });
  }
}
