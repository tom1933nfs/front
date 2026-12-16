import crypto from "node:crypto";

const COOKIE = "nfs_session";
const SESSION_MS = 8 * 60 * 60 * 1000;
const failures = new Map();

export function storeReady() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN && process.env.ADMIN_PASSWORD);
}

function password() {
  return String(process.env.ADMIN_PASSWORD || "");
}

function same(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sign(exp) {
  const body = `v1.${exp}`;
  const mac = crypto.createHmac("sha256", password()).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export function readCookie(req, name = COOKIE) {
  const raw = String(req.headers.cookie || "");
  const hit = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  if (!hit) return "";
  try {
    return decodeURIComponent(hit.slice(name.length + 1));
  } catch (error) {
    return "";
  }
}

export function sessionValid(token) {
  if (!password() || !token) return false;
  const parts = String(token).split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Date.now() || exp > Date.now() + SESSION_MS + 60_000) return false;
  const expected = crypto.createHmac("sha256", password()).update(`v1.${parts[1]}`).digest("base64url");
  return same(parts[2], expected);
}

export function issueSession() {
  const exp = Date.now() + SESSION_MS;
  const token = sign(exp);
  return `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}`;
}

export function clearSession() {
  return `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
}

function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || "local";
}

export function lockedOut(req) {
  const now = Date.now();
  const recent = (failures.get(clientIp(req)) || []).filter((time) => now - time < 15 * 60 * 1000);
  failures.set(clientIp(req), recent);
  return recent.length >= 8;
}

export function noteFailure(req) {
  const now = Date.now();
  const recent = (failures.get(clientIp(req)) || []).filter((time) => now - time < 15 * 60 * 1000);
  recent.push(now);
  failures.set(clientIp(req), recent);
}

export function passwordMatches(given) {
  return same(given, password());
}

export function access(req, mutate = false) {
  if (!storeReady()) return "unconfigured";
  if (mutate && String(req.headers["x-nfs-request"] || "") !== "1") return "denied";
  return sessionValid(readCookie(req)) ? "ok" : "denied";
}

export function readJson(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string" && req.body) return JSON.parse(req.body);
  return {};
}

export function tooLarge(body, limit = 1_500_000) {
  try {
    return JSON.stringify(body).length > limit;
  } catch (error) {
    return true;
  }
}
