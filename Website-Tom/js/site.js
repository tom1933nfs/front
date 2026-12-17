"use strict";

const page = document.body?.dataset.page || "home";
let lastFocus = null;

const MONTHS = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];

const MONTHS_SHORT = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const TONES = new Set(["wax", "ink", "moss", "gold", "dusk", "clay"]);

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function unique(values) {
  return [...new Set(values)];
}

function safeId(id) {
  const value = String(id || "");
  return /^[A-Za-z][A-Za-z0-9_-]*$/.test(value) ? value : "";
}

function safeLocalHref(href) {
  const value = String(href || "").trim();
  if (/^(?:[a-z0-9_-]+\.html)?(?:#[A-Za-z0-9_-]+)?$/i.test(value) && value) return value;
  return "index.html";
}

function safeHref(href) {
  const value = String(href || "").trim();
  return /^(?:https?:\/\/|mailto:)/i.test(value) ? value : "";
}

function safeSrc(src) {
  const value = String(src || "").trim();
  if (!value || value.includes("..")) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) return "";
  return value;
}

function safeTone(tone) {
  return TONES.has(tone) ? tone : "wax";
}

function parseIso(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function todayIso() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatLong(iso) {
  const date = parseIso(iso);
  if (!date) return String(iso || "");
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function currentHash() {
  try {
    return decodeURIComponent(location.hash.replace(/^#/, ""));
  } catch (error) {
    return "";
  }
}

function isBlankContact(value) {
  const text = String(value || "").trim().toLowerCase();
  if (!text) return true;
  return text.includes("uzupełn") || text === "adres@domena.pl";
}

function isEmailReady(email) {
  const value = String(email || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return false;
  const lower = value.toLowerCase();
  return !lower.endsWith("@domena.pl") && !lower.endsWith("@example.com") && !lower.endsWith("@example.org");
}

function contentIsDraft() {
  if (!SITE.identityReady || SITE.program?.draft) return true;
  return ["writings", "news", "gallery", "events"].some((key) => (SITE[key] || []).some((item) => item.draft));
}

function paragraphs(list) {
  return (list || []).map((paragraph) => `<p>${esc(paragraph)}</p>`).join("");
}

function metaLine(item, tag) {
  const bits = [];
  if (item.category || item.tag) bits.push(esc(item.category || item.tag));
  if (item.date) bits.push(`<time datetime="${esc(item.date)}">${esc(formatLong(item.date))}</time>`);
  if (item.author) bits.push(esc(item.author));
  if (item.draft) bits.push("przykład");
  const safeTag = tag === "span" ? "span" : "p";
  return `<${safeTag} class="meta">${bits.join(" · ")}</${safeTag}>`;
}

function pageHead(kicker, title, lede) {
  return `<header class="page-hero"><p class="kicker">${esc(kicker)}</p><h1>${esc(title)}</h1><p class="lede">${esc(lede)}</p></header>`;
}

function draftHint(items) {
  if (!(items || []).some((item) => item.draft)) return "";
  return `<p class="form-note">Pozycje ze słowem „przykład” trzymają miejsce na wasze własne wpisy.</p>`;
}

function markSvg(large) {
  return `<svg class="mark${large ? " mark-lg" : ""}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="1.5"></circle><path d="M22 46V18l20 28V18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"></path></svg>`;
}

function brandMark(large) {
  const src = safeSrc(SITE.logo);
  if (!src) return markSvg(large);
  return `<span class="crest${large ? " crest-lg" : ""}"><img class="crest-gear" src="assets/logo-gear.png" alt=""><img class="crest-core" src="assets/logo-core.png" alt=""></span>`;
}

function renderNavLinks() {
  return (SITE.nav || [])
    .map((item) => {
      const current = item.id === page ? ' aria-current="page"' : "";
      return `<a href="${safeLocalHref(item.href)}"${current}>${esc(item.label)}</a>`;
    })
    .join("");
}

function renderTopbar() {
  const left = contentIsDraft()
    ? "Wersja robocza — treści do redakcji"
    : isBlankContact(SITE.contact?.place)
      ? SITE.slogan
      : String(SITE.contact.place).trim();
  const email = String(SITE.contact?.email || "").trim();
  const right = isEmailReady(email)
    ? `<a href="mailto:${esc(email)}">${esc(email)}</a>`
    : '<a href="kontakt.html">Kontakt</a>';
  return `<div class="topbar"><div class="wrap topbar-inner"><span>${esc(left)}</span>${right}</div></div>`;
}

function renderHeader() {
  return `<header class="site-header">${renderTopbar()}<div class="wrap bar"><a class="brand" href="index.html">${brandMark(false)}<span class="brand-name">${esc(SITE.name || "")}</span></a><button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nawigacja"><span class="burger" aria-hidden="true"></span><span class="nav-toggle-label">Menu</span></button><nav id="nawigacja" class="nav" aria-label="Główne">${renderNavLinks()}</nav></div></header>`;
}

function renderFooter() {
  const email = String(SITE.contact?.email || "").trim();
  const mail = isEmailReady(email) ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : "Poczta do uzupełnienia";
  const note = contentIsDraft()
    ? '<p class="draft-note">Część tekstów jest robocza. Po wdrożeniu zmieniacie je na stronie /admin, hasłem redakcji.</p>'
    : "";
  return `<footer class="site-footer"><div class="wrap footer-grid"><div><a class="brand" href="index.html">${brandMark(false)}<span class="brand-name">${esc(SITE.name || "")}</span></a><p class="footer-motto">${esc(SITE.motto || "")}</p>${socialBar()}</div><ul class="footer-nav">${(SITE.nav || []).map((item) => `<li><a href="${safeLocalHref(item.href)}">${esc(item.label)}</a></li>`).join("")}</ul><div><p class="meta">Kontakt</p><p class="footer-motto">${mail}</p><p class="footer-motto"><a href="kontakt.html">Dane i miejsce</a></p></div></div><div class="wrap"><p class="draft-note">© ${new Date().getFullYear()} ${esc(SITE.name || "")}</p>${note}</div></footer>`;
}

function stamp(iso) {
  const date = parseIso(iso);
  if (!date) return '<div class="event-date"><span class="event-day">–</span></div>';
  const year = date.getFullYear() === new Date().getFullYear() ? "" : `<span class="event-year">${date.getFullYear()}</span>`;
  return `<div class="event-date"><span class="event-day">${date.getDate()}</span><span class="event-month">${esc(MONTHS_SHORT[date.getMonth()])}</span>${year}</div>`;
}

function upcomingEvents() {
  const today = todayIso();
  return (SITE.events || [])
    .filter((event) => String(event.date) >= today)
    .slice()
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.time || "").localeCompare(String(b.time || "")));
}

function renderNextCard() {
  const next = upcomingEvents()[0];
  if (!next) {
    return '<div class="hero-card"><p class="eyebrow">Najbliższy termin</p><p class="list-title">Termin jeszcze nieustalony</p><a class="text-link" href="kalendarz.html">Otwórz kalendarz</a></div>';
  }
  const place = isBlankContact(next.place) ? "Miejsce do ustalenia" : String(next.place).trim();
  return `<a class="hero-card" href="kalendarz.html#${esc(safeId(next.id) || "")}"><p class="eyebrow">Najbliższy termin</p><span class="list-title">${esc(next.title)}</span><span class="meta">${next.draft ? "przykład · " : ""}<time datetime="${esc(next.date)}">${esc(formatLong(next.date))}</time>${next.time ? ` · ${esc(next.time)}` : ""}</span><span class="excerpt">${esc(place)}</span></a>`;
}

function renderPoint(point, index) {
  const id = safeId(point.anchor);
  return `<li${id ? ` id="${id}"` : ""}><span class="point-no">${String(index + 1).padStart(2, "0")}</span><div><h3>${esc(point.title)}</h3><p>${esc(point.text)}</p></div></li>`;
}

function renderProgram() {
  const program = SITE.program || {};
  const points = program.points || [];
  return `<section class="block block-ink" id="program"><div class="wrap"><div class="program-head"><p class="kicker">Program${program.draft ? " · do redakcji" : ""}</p><h2>Co chcemy robić</h2><p class="lede">${esc(program.lede || "")}</p></div><ol class="program-list">${points.map(renderPoint).join("")}</ol></div></section>`;
}

function sectionCards() {
  return (SITE.sections || [])
    .filter((section) => section.href !== "index.html")
    .map((section) => {
      const badge = section.soon ? '<span class="badge soon">Później</span>' : "";
      return `<a class="card" href="${safeLocalHref(section.href)}">${badge}<h3 class="card-title">${esc(section.title)}</h3><p class="card-text">${esc(section.text)}</p></a>`;
    })
    .join("");
}

function editorNote() {
  if (!contentIsDraft()) return "";
  const steps = [
    "Treści zmieniacie w przeglądarce, pod adresem kończącym się na /admin. Hasło ustawia osoba, która wrzuciła stronę na Vercel.",
    "Slogan, hasło, opis, program, rekrutacja, pisma, aktualności, galeria, kalendarz i kontakt są tam w osobnych kartach.",
    "Gdy slogan, hasło i program będą już wasze, zaznaczcie na karcie Strona, że to wersja ostateczna. Zniknie wtedy pasek „wersja robocza”.",
    "Dopóki poczta to adres@domena.pl, formularz rekrutacji nie otwiera programu pocztowego. Wpiszcie prawdziwy adres w kontakcie.",
  ];
  return `<div class="wrap editor-wrap"><details class="editor-note"><summary>Jak podmienić treści</summary><ol>${steps.map((step) => `<li>${esc(step)}</li>`).join("")}</ol></details></div>`;
}

function renderHome() {
  const showLabels = !SITE.identityReady;
  return `<section class="hero-stage"><div class="wrap hero-grid"><div class="hero"><div class="hero-brand">${brandMark(true)}<div class="hero-copy">${showLabels && !safeSrc(SITE.logo) ? '<p class="kicker">Znak roboczy</p>' : ""}<h1>${esc(SITE.name || "")}</h1>${showLabels ? '<p class="eyebrow">Slogan</p>' : ""}<p class="slogan">${esc(SITE.slogan || "")}</p></div></div>${showLabels ? '<p class="eyebrow">Hasło</p>' : ""}<blockquote class="motto"><p>${esc(SITE.motto || "")}</p></blockquote>${socialBar()}</div>${renderNextCard()}</div></section><section class="block" id="dzialalnosc"><div class="wrap split"><h2>Działalność</h2><div class="prose">${paragraphs(SITE.about)}<a class="text-link" href="rekrutacja.html">Jak do nas dołączyć</a></div></div></section>${renderProgram()}<section class="block" id="dzialy"><div class="wrap"><div class="section-intro"><p class="kicker">Działy</p><h2>Gdzie co leży</h2><p class="lede">Osoba, która trafia tu pierwszy raz, ma znaleźć próg wejścia, słowo i ślad spotkań.</p></div><div class="cards">${sectionCards()}</div></div></section>${editorNote()}<aside class="next-strip"><div class="wrap"><p class="eyebrow">Wejście</p><a href="rekrutacja.html">Chcecie do nas wejść? Zacznijcie od krótkiego zgłoszenia.</a></div></aside>`;
}

function bulletBlock(title, items) {
  return `<section><h2 class="subhead">${esc(title || "")}</h2><ul class="clean">${(items || []).map((item) => `<li>${esc(item)}</li>`).join("")}</ul></section>`;
}

function formField(id, label, type, options) {
  const required = options.required ? ' aria-required="true"' : "";
  const autocomplete = options.autocomplete ? ` autocomplete="${esc(options.autocomplete)}"` : "";
  const max = options.maxlength ? ` maxlength="${esc(options.maxlength)}"` : "";
  const inputmode = options.inputmode ? ` inputmode="${esc(options.inputmode)}"` : "";
  return `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}"${autocomplete}${max}${inputmode}${required} aria-describedby="${id}-error"><p id="${id}-error" class="field-error"></p></div>`;
}

function renderForm() {
  return `<form id="zapis" class="panel" novalidate aria-labelledby="zapis-tytul"><h2 class="subhead" id="zapis-tytul">Zgłoszenie</h2><div hidden aria-hidden="true"><label for="www">Tego pola nie wypełniajcie</label><input id="www" name="website" type="text" tabindex="-1" autocomplete="off"></div>${formField("imie", "Imię i nazwisko", "text", { autocomplete: "name", maxlength: "80", required: true })}${formField("email", "E-mail", "email", { autocomplete: "email", maxlength: "120", required: true, inputmode: "email" })}${formField("miejscowosc", "Miejscowość", "text", { autocomplete: "address-level2", maxlength: "80" })}<div class="field"><label for="rola">W czym chcecie pomagać</label><select id="rola" name="rola" aria-required="true" aria-describedby="rola-error"><option value="">Wybierzcie</option><option>Spotkania</option><option>Pisma</option><option>Zaplecze spotkań</option><option>Jeszcze nie wiem</option></select><p id="rola-error" class="field-error"></p></div><div class="field"><label for="list">Kilka zdań o sobie</label><textarea id="list" name="list" maxlength="2000" aria-required="true" aria-describedby="list-error"></textarea><p id="list-error" class="field-error"></p></div><label class="check"><input id="zgoda" name="zgoda" type="checkbox" aria-describedby="zgoda-error"><span>Rozumiem, że to początek rozmowy, a nie automatyczne przyjęcie.</span></label><p id="zgoda-error" class="field-error"></p><button class="button" type="submit">Złóż zgłoszenie</button><p class="form-note">Zgłoszenie trafia pocztą do osób prowadzących grupę. Strona nie zapisuje go u siebie.</p><div id="wynik" class="result" hidden tabindex="-1"><h3 id="wynik-tytul">Wiadomość gotowa</h3><p id="wynik-tekst" role="status"></p><textarea id="tresc-wiadomosci" readonly aria-label="Treść wiadomości"></textarea><div class="actions" id="wynik-akcje"><a id="otworz-poczte" class="button" hidden>Otwórz w poczcie</a><button type="button" class="button secondary" id="kopiuj">Skopiuj treść</button></div><p id="kopiuj-status" class="form-note" role="status"></p></div></form>`;
}

function renderRecruitment() {
  const intro = SITE.intros?.rekrutacja || {};
  const data = SITE.recruitment || {};
  const steps = (data.steps || [])
    .map(
      (step, index) =>
        `<li><span class="step-no">${String(index + 1).padStart(2, "0")}</span><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></li>`,
    )
    .join("");
  const faq = (data.faq || [])
    .map((item) => `<details class="faq"><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`)
    .join("");
  const external = applicationBlock();
  return `<section class="block"><div class="wrap">${pageHead(intro.kicker || "Ludzie", "Rekrutacja", intro.lede || "")}${external}<h2 class="subhead">Przebieg</h2><ol class="steps">${steps}</ol><div class="recruit-layout"><div>${bulletBlock(data.expectTitle, data.expect)}${bulletBlock(data.offerTitle, data.offer)}</div>${external ? "" : renderForm()}</div><h2 class="subhead">Pytania</h2>${faq}</div></section>`;
}

function renderFilters(values) {
  const buttons = ["all", ...values]
    .map((value, index) => {
      const label = value === "all" ? "Wszystkie" : value;
      return `<button type="button" class="filter" data-filter="${esc(value)}" aria-pressed="${index === 0 ? "true" : "false"}">${esc(label)}</button>`;
    })
    .join("");
  return `<div class="filters" role="group" aria-label="Filtr">${buttons}</div>`;
}

function renderCollection(kind) {
  const news = kind === "news";
  const intro = SITE.intros?.[news ? "aktualnosci" : "pisma"] || {};
  const items = ((news ? SITE.news : SITE.writings) || [])
    .slice()
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const title = news ? "Aktualności" : "Pisma";
  const filterValues = unique(items.map((item) => (news ? item.tag : item.category)).filter(Boolean));
  const buttons = items
    .map((item) => {
      const filter = news ? item.tag : item.category;
      return `<button type="button" class="list-button" data-kind="${news ? "news" : "writing"}" data-id="${esc(item.id)}" data-category="${esc(filter || "")}">${metaLine(item, "span")}<span class="list-title">${esc(item.title)}</span><span class="excerpt">${esc(item.excerpt || "")}</span></button>`;
    })
    .join("");
  const list = items.length ? `<div class="stack">${buttons}</div>` : '<p class="empty">Nie ma tu jeszcze wpisów.</p>';
  return `<section class="block"><div class="wrap">${pageHead(intro.kicker || "", title, intro.lede || "")}${draftHint(items)}${filterValues.length > 1 ? renderFilters(filterValues) : ""}${list}<p class="empty" data-empty hidden>Nic nie pasuje do tego filtru.</p></div></section>`;
}

function plateHtml(item, lazy) {
  const src = safeSrc(item.image);
  if (src) return `<img src="${esc(src)}" alt=""${lazy ? ' loading="lazy"' : ""}>`;
  return `<span class="plate tone-${safeTone(item.tone)}" aria-hidden="true"></span>`;
}

function renderGallery() {
  const intro = SITE.intros?.galeria || {};
  const items = SITE.gallery || [];
  const albums = unique(items.map((item) => item.album).filter(Boolean));
  const tiles = items
    .map(
      (item) =>
        `<button type="button" class="tile${item.wide ? " wide" : ""}" data-kind="photo" data-id="${esc(item.id)}" data-album="${esc(item.album || "")}">${plateHtml(item, true)}<span class="tile-copy"><span class="meta">${esc(item.album || "")}${item.draft ? " · przykład" : ""}</span><span class="tile-title">${esc(item.title)}</span></span></button>`,
    )
    .join("");
  const grid = items.length ? `<div class="gallery">${tiles}</div>` : '<p class="empty">Galeria jest jeszcze pusta.</p>';
  return `<section class="block"><div class="wrap">${pageHead(intro.kicker || "Pamięć", "Galeria", intro.lede || "")}${draftHint(items)}${albums.length > 1 ? renderFilters(albums) : ""}${grid}<p class="empty" data-empty hidden>Nic nie pasuje do tego filtru.</p></div></section>`;
}

function renderEvent(event, today) {
  const place = isBlankContact(event.place) ? "Miejsce do ustalenia" : String(event.place).trim();
  const when = [event.time, place].filter(Boolean).join(" · ");
  const id = safeId(event.id);
  return `<article class="event${event.date < today ? " is-past" : ""}"${id ? ` id="${id}"` : ""}>${stamp(event.date)}<div><h3 class="list-title">${esc(event.title)}</h3><p class="meta">${event.draft ? "przykład · " : ""}${esc(when)}</p><p>${esc(event.text || "")}</p></div></article>`;
}

function renderCalendar() {
  const intro = SITE.intros?.kalendarz || {};
  const today = todayIso();
  const events = (SITE.events || [])
    .slice()
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.time || "").localeCompare(String(b.time || "")));
  const upcoming = events.filter((item) => item.date >= today);
  const past = events.filter((item) => item.date < today).reverse();
  const upcomingHtml = upcoming.length
    ? `<div class="event-list">${upcoming.map((item) => renderEvent(item, today)).join("")}</div>`
    : '<p class="empty">Nie ma jeszcze ustalonych terminów.</p>';
  const pastHtml = past.length
    ? `<div class="event-list">${past.map((item) => renderEvent(item, today)).join("")}</div>`
    : '<p class="empty">Minione spotkania pojawią się tutaj.</p>';
  return `<section class="block"><div class="wrap">${pageHead(intro.kicker || "Rytm", "Kalendarz", intro.lede || "")}${draftHint(events)}<h2 class="group-title">Nadchodzące</h2>${upcomingHtml}<h2 class="group-title">Minione</h2>${pastHtml}</div></section>`;
}

function contactPlain(value) {
  return isBlankContact(value) ? "Do uzupełnienia" : esc(String(value).trim());
}

function hostIs(href, needle) {
  try {
    const host = new URL(href).hostname.replace(/^www\./, "");
    return host === needle || host.endsWith(`.${needle}`);
  } catch (error) {
    return false;
  }
}

function platformName(href) {
  const known = [
    ["instagram.com", "Instagram"],
    ["facebook.com", "Facebook"],
    ["fb.com", "Facebook"],
    ["twitter.com", "X"],
    ["x.com", "X"],
    ["tiktok.com", "TikTok"],
    ["youtube.com", "YouTube"],
    ["youtu.be", "YouTube"],
    ["t.me", "Telegram"],
    ["telegram.org", "Telegram"],
    ["discord.com", "Discord"],
    ["discord.gg", "Discord"],
    ["linkedin.com", "LinkedIn"],
    ["threads.net", "Threads"],
    ["bsky.app", "Bluesky"],
    ["whatsapp.com", "WhatsApp"],
    ["wa.me", "WhatsApp"],
  ];
  const found = known.find(([needle]) => hostIs(href, needle));
  return found ? found[1] : "";
}

function socialIcon(name) {
  const paths = {
    Instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.4" cy="6.6" r="0.9" fill="currentColor"/>',
    Facebook: '<path fill="currentColor" d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z"/>',
    X: '<path fill="currentColor" d="M5 5h3.2l3.3 4.6L15.2 5H19l-5.5 6.6L19.2 19h-3.2l-3.6-5-4.1 5H5.2l5.9-7.1L5 5z"/>',
    TikTok: '<path fill="currentColor" d="M14 4c.6 2.4 2.1 4 4.5 4.4v2.4c-1.5 0-2.9-.5-4.1-1.3v6.2a5.7 5.7 0 1 1-5.7-5.7c.3 0 .6 0 .9.1v2.6a3.1 3.1 0 1 0 2.2 3V4H14z"/>',
    YouTube: '<path fill="currentColor" d="M22 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C18.2 5.4 12 5.4 12 5.4s-6.2 0-7.8.4c-.9.2-1.6.9-1.8 1.8C2 9 2 12.2 2 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6zM10 15.5v-6.6l5.2 3.3-5.2 3.3z"/>',
    Telegram: '<path fill="currentColor" d="M20.5 5.2 3.7 11.6c-1.1.4-1.1 1.1-.2 1.4l4.3 1.3 1.7 5.1c.2.6.1.8.7.8.4 0 .6-.2.8-.4l2.5-2.4 4.3 3.2c.8.4 1.3.2 1.5-.7l2.7-12.8c.3-1.1-.4-1.6-1.5-1.3zM8.8 14.2l8.9-5.6c.4-.3.8-.1.5.2l-7.6 6.9-.3 3.2-1.5-4.7z"/>',
    Discord: '<path fill="currentColor" d="M8 8.5c.7-.3 1.4-.5 2.2-.6l.3.6c.7-.1 1.4-.1 2.1 0l.3-.6c.8.1 1.5.3 2.2.6 1.5 2.2 2.3 4.6 2.1 7.2-1 .7-2 1.3-3.1 1.6l-.5-.8c.4-.2.8-.3 1.2-.6-.5.3-1 .6-1.6.8-.7.2-1.4.4-2.2.4s-1.5-.2-2.2-.4c-.6-.2-1.1-.5-1.6-.8.4.2.8.4 1.2.6l-.5.8c-1.1-.3-2.1-.9-3.1-1.6-.3-2.6.5-5 2.1-7.2zM9.6 14c.5 0 .9-.4.9-1s-.4-1-.9-1-.9.4-.9 1 .4 1 .9 1zm4.8 0c.5 0 .9-.4.9-1s-.4-1-.9-1-.9.4-.9 1 .4 1 .9 1z"/>',
    LinkedIn: '<path fill="currentColor" d="M6.5 9H4V20h2.5V9zM5.2 4C4.4 4 3.8 4.6 3.8 5.4S4.4 6.8 5.2 6.8 6.7 6.2 6.7 5.4 6.1 4 5.2 4zM20 20h-2.5v-5.6c0-1.6-.6-2.6-2-2.6-1 0-1.6.7-1.9 1.4-.1.2-.1.6-.1.9V20H11V9h2.4v1.5c.4-.7 1.3-1.8 3.2-1.8 2.3 0 4 1.5 4 4.8V20z"/>',
  };
  const inner = paths[name] || '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 12h6M13 9l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
}

function socialItems() {
  return (SITE.socials || [])
    .map((item) => {
      const href = safeHref(item.href);
      if (!href || href.startsWith("mailto:")) return null;
      const label = String(item.label || "").trim() || platformName(href) || "Link";
      return { href, label, icon: platformName(href) };
    })
    .filter(Boolean);
}

function socialBar() {
  const items = socialItems();
  if (!items.length) return "";
  return `<ul class="socials">${items.map((item) => `<li><a href="${esc(item.href)}" target="_blank" rel="noopener noreferrer">${socialIcon(item.icon)}<span>${esc(item.label)}</span></a></li>`).join("")}</ul>`;
}

function embedSrc(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "docs.google.com" && parsed.pathname.includes("/forms/")) {
      parsed.searchParams.set("embedded", "true");
      return parsed.toString();
    }
    if (host === "forms.office.com") {
      parsed.searchParams.set("embed", "true");
      return parsed.toString();
    }
  } catch (error) {
    return "";
  }
  return "";
}

function applicationBlock() {
  const app = SITE.application || {};
  const url = safeHref(app.url);
  if (!url || url.startsWith("mailto:")) return "";
  const label = String(app.label || "").trim() || "Złóż podanie";
  const note = String(app.note || "").trim();
  const frame = embedSrc(url);
  return `<section class="apply" id="zapis"><h2 class="subhead">${esc(label)}</h2>${note ? `<p>${esc(note)}</p>` : ""}<p><a class="button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Otwórz formularz</a></p>${frame ? `<iframe class="apply-frame" title="${esc(label)}" src="${esc(frame)}" loading="lazy"></iframe>` : ""}</section>`;
}

function renderContact() {
  const intro = SITE.intros?.kontakt || {};
  const email = String(SITE.contact?.email || "").trim();
  const emailCell = isEmailReady(email) ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : "Do uzupełnienia";
  const rows = [
    ["Poczta", emailCell],
    ["Telefon", contactPlain(SITE.contact?.phone)],
    ["Miejsce", contactPlain(SITE.contact?.place)],
    ["Spotkania", contactPlain(SITE.contact?.hours)],
  ];
  const app = SITE.application || {};
  const hasForm = Boolean(safeHref(app.url));
  return `<section class="block"><div class="wrap">${pageHead(intro.kicker || "Drzwi", "Kontakt", intro.lede || "")}<div class="contact-layout"><div><dl class="facts">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>${socialBar()}</div><aside class="panel"><h2 class="subhead">${hasForm ? esc(app.label || "Złóż podanie") : "Zgłoszenie do grupy"}</h2><p>${hasForm ? "Podanie jest w formularzu. Otwiera się na stronie rekrutacji." : "W sprawie dołączenia użyjcie formularza. To początek rozmowy, nie automatyczny zapis."}</p><a class="button" href="rekrutacja.html#zapis">${hasForm ? esc(app.label || "Złóż podanie") : "Przejdź do rekrutacji"}</a></aside></div></div></section>`;
}

function renderManifest() {
  const manifesto = SITE.manifesto || {};
  const intro = SITE.intros?.manifest || {};
  const body = Array.isArray(manifesto.body) ? manifesto.body.filter(Boolean) : [];
  const text = body.length
    ? `<div class="prose manifesto">${body.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}</div>`
    : '<p class="empty">Manifest jeszcze nie został wklejony. Robi się to w redakcji, w karcie Wklej.</p>';
  return `<section class="block"><div class="wrap">${pageHead(intro.kicker || "Manifest", manifesto.title || "Manifest", intro.lede || "")}${text}</div></section>`;
}

function renderMain() {
  switch (page) {
    case "home":
      return renderHome();
    case "manifest":
      return renderManifest();
    case "rekrutacja":
      return renderRecruitment();
    case "pisma":
      return renderCollection("writing");
    case "aktualnosci":
      return renderCollection("news");
    case "galeria":
      return renderGallery();
    case "kalendarz":
      return renderCalendar();
    case "kontakt":
      return renderContact();
    default:
      return '<section class="block"><div class="wrap"><h1>Nie ma takiej strony</h1><p class="lede"><a href="index.html">Wróć na główną</a></p></div></section>';
  }
}

function renderDialogs() {
  return '<dialog id="czytelnik"><div class="dialog-bar"><button type="button" class="button secondary" data-close>Zamknij</button></div><article id="czytelnik-tresc"></article></dialog><dialog id="podglad" class="lightbox"><div class="dialog-bar"><button type="button" class="button secondary" data-close>Zamknij</button></div><div id="podglad-tresc"></div></dialog>';
}

function pageTitle() {
  const labels = {
    home: SITE.name,
    manifest: "Manifest",
    rekrutacja: "Rekrutacja",
    pisma: "Pisma",
    aktualnosci: "Aktualności",
    galeria: "Galeria",
    kalendarz: "Kalendarz",
    kontakt: "Kontakt",
  };
  const label = labels[page] || "Strona";
  return page === "home" ? label : `${label} — ${SITE.name}`;
}

function pageDescription() {
  if (page === "home") return SITE.slogan || "";
  return SITE.intros?.[page]?.lede || SITE.slogan || "";
}

function setFieldError(input, message) {
  const error = document.getElementById(`${input.id}-error`);
  input.setAttribute("aria-invalid", message ? "true" : "false");
  if (error) error.textContent = message || "";
}

function fillResult(body, lead = "") {
  const box = document.getElementById("wynik");
  const title = document.getElementById("wynik-tytul");
  const actions = document.getElementById("wynik-akcje");
  const text = document.getElementById("wynik-tekst");
  const area = document.getElementById("tresc-wiadomosci");
  const mail = document.getElementById("otworz-poczte");
  const status = document.getElementById("kopiuj-status");
  const email = String(SITE.contact?.email || "").trim();
  const ready = isEmailReady(email);
  if (title) title.textContent = "Wiadomość gotowa";
  if (actions) actions.hidden = false;
  if (area) area.hidden = false;
  if (text) {
    const how = ready
      ? `Możecie otworzyć pocztę albo skopiować tekst i wysłać go na ${email}.`
      : "Poczta grupy nie jest jeszcze wpisana. Skopiujcie tekst i wyślijcie go, gdy adres będzie gotowy.";
    text.textContent = lead ? `${lead} ${how}` : how;
  }
  if (area) area.value = body;
  if (status) status.textContent = "";
  if (mail) {
    if (ready) {
      const subject = `Zgłoszenie — ${SITE.name}`.replace(/[\r\n]+/g, " ");
      mail.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      mail.hidden = false;
    } else {
      mail.hidden = true;
      mail.removeAttribute("href");
    }
  }
  if (box) {
    box.hidden = false;
    box.focus();
  }
}

function showSent() {
  const box = document.getElementById("wynik");
  const title = document.getElementById("wynik-tytul");
  const text = document.getElementById("wynik-tekst");
  const area = document.getElementById("tresc-wiadomosci");
  const actions = document.getElementById("wynik-akcje");
  const status = document.getElementById("kopiuj-status");
  if (title) title.textContent = "Zgłoszenie wysłane";
  if (text) text.textContent = "Dziękujemy. Zgłoszenie dotarło do osób prowadzących grupę. Odpiszemy na podany adres e-mail.";
  if (area) area.hidden = true;
  if (actions) actions.hidden = true;
  if (status) status.textContent = "";
  if (box) {
    box.hidden = false;
    box.focus();
  }
}

async function sendApplication(data) {
  try {
    const response = await fetch("/api/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-NFS-Apply": "1" },
      body: JSON.stringify(data),
    });
    if (response.ok) return "sent";
    return response.status === 429 ? "limit" : "failed";
  } catch (error) {
    return "failed";
  }
}

async function copyMessage() {
  const area = document.getElementById("tresc-wiadomosci");
  const status = document.getElementById("kopiuj-status");
  if (!area || !status) return;
  try {
    await navigator.clipboard.writeText(area.value);
    status.textContent = "Skopiowane.";
  } catch (error) {
    area.focus();
    area.select();
    status.textContent = "Nie udało się skopiować automatycznie. Tekst jest zaznaczony — użyjcie Ctrl+C.";
  }
}

function bindNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nawigacja");
  if (!toggle || !nav) return;
  const label = toggle.querySelector(".nav-toggle-label");
  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (label) label.textContent = open ? "Zamknij" : "Menu";
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) setOpen(false);
  });
}

function openReader(item) {
  const dialog = document.getElementById("czytelnik");
  const target = document.getElementById("czytelnik-tresc");
  if (!dialog || !target) return;
  lastFocus = document.activeElement;
  dialog.setAttribute("aria-label", item.title || "Tekst");
  const body = item.body?.length ? item.body : [item.excerpt].filter(Boolean);
  target.innerHTML = `${metaLine(item)}<h2>${esc(item.title)}</h2><div class="reader-body">${body.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}</div>`;
  if (!dialog.open) dialog.showModal();
  const id = safeId(item.id);
  if (id) history.replaceState(null, "", `#${id}`);
}

function openPhoto(item) {
  const dialog = document.getElementById("podglad");
  const target = document.getElementById("podglad-tresc");
  if (!dialog || !target) return;
  lastFocus = document.activeElement;
  dialog.setAttribute("aria-label", item.title || "Zdjęcie");
  target.innerHTML = `${plateHtml(item, false)}<div class="lightbox-copy"><p class="meta">${esc(item.album || "")}${item.draft ? " · przykład" : ""}</p><h2>${esc(item.title)}</h2><p>${esc(item.caption || "")}</p></div>`;
  if (!dialog.open) dialog.showModal();
  const id = safeId(item.id);
  if (id) history.replaceState(null, "", `#${id}`);
}

function bindDialogs() {
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      const id = currentHash();
      const known = [...(SITE.writings || []), ...(SITE.news || []), ...(SITE.gallery || [])].some((item) => item.id === id);
      if (known) history.replaceState(null, "", location.pathname + location.search);
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    });
  });

  document.body.addEventListener("click", (event) => {
    const closer = event.target.closest("[data-close]");
    if (closer) {
      closer.closest("dialog")?.close();
      return;
    }
    const opener = event.target.closest("[data-kind]");
    if (!opener) return;
    const kind = opener.dataset.kind;
    const source = kind === "news" ? SITE.news : kind === "photo" ? SITE.gallery : SITE.writings;
    const item = (source || []).find((entry) => entry.id === opener.dataset.id);
    if (!item) return;
    if (kind === "photo") openPhoto(item);
    else openReader(item);
  });
}

function bindFilters(itemSelector, dataKey) {
  const buttons = [...document.querySelectorAll(".filter")];
  const items = [...document.querySelectorAll(itemSelector)];
  const empty = document.querySelector("[data-empty]");
  if (!buttons.length || !items.length) return;
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.filter || "all";
      buttons.forEach((item) => item.setAttribute("aria-pressed", item === button ? "true" : "false"));
      items.forEach((item) => {
        item.hidden = value !== "all" && item.dataset[dataKey] !== value;
      });
      if (empty) empty.hidden = items.some((item) => !item.hidden);
    });
  });
}

function bindForm() {
  const form = document.getElementById("zapis");
  if (!form) return;
  ["imie", "email", "rola", "list", "zgoda"].forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    const clear = () => setFieldError(input, "");
    input.addEventListener("input", clear);
    input.addEventListener("change", clear);
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const imie = document.getElementById("imie");
    const email = document.getElementById("email");
    const place = document.getElementById("miejscowosc");
    const role = document.getElementById("rola");
    const message = document.getElementById("list");
    const consent = document.getElementById("zgoda");
    const data = {
      name: imie.value.trim(),
      email: email.value.trim(),
      place: place.value.trim(),
      role: role.value.trim(),
      message: message.value.trim(),
      consent: consent.checked,
    };
    let invalid = null;
    const check = (input, text) => {
      setFieldError(input, text);
      if (text && !invalid) invalid = input;
    };
    check(imie, data.name.length < 2 ? "Wpiszcie imię i nazwisko." : "");
    check(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? "" : "Wpiszcie poprawny adres e-mail, żebyśmy mogli odpisać.");
    check(role, data.role ? "" : "Wybierzcie, w czym chcecie pomagać.");
    check(message, data.message.length < 20 ? "Napiszcie kilka zdań — przynajmniej dwadzieścia znaków." : "");
    check(consent, data.consent ? "" : "Potwierdźcie, że to początek rozmowy.");
    const result = document.getElementById("wynik");
    if (invalid) {
      if (result) result.hidden = true;
      invalid.focus();
      return;
    }
    const submit = form.querySelector('button[type="submit"]');
    const trap = document.getElementById("www");
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Wysyłam…";
    }
    const outcome = await sendApplication({ ...data, website: trap ? trap.value : "" });
    if (submit) {
      submit.disabled = false;
      submit.textContent = "Złóż zgłoszenie";
    }
    if (outcome === "sent") {
      showSent();
      [imie, email, place, message].forEach((input) => {
        input.value = "";
      });
      role.value = "";
      consent.checked = false;
      return;
    }
    const lead =
      outcome === "limit"
        ? "Z tego adresu poszło już kilka zgłoszeń, spróbujcie za godzinę."
        : "Nie udało się wysłać zgłoszenia automatycznie.";
    fillResult(
      [
        `Zgłoszenie do ${SITE.name}`,
        "",
        `Imię i nazwisko: ${data.name}`,
        `E-mail: ${data.email}`,
        `Miejscowość: ${data.place || "—"}`,
        `Chce pomagać przy: ${data.role}`,
        "",
        data.message,
      ].join("\n"),
      lead,
    );
  });
  document.getElementById("kopiuj")?.addEventListener("click", () => {
    copyMessage();
  });
}

function openFromHash() {
  const id = currentHash();
  if (!id) return;
  try {
    if (page === "pisma") {
      const item = (SITE.writings || []).find((entry) => entry.id === id);
      if (item) openReader(item);
    } else if (page === "aktualnosci") {
      const item = (SITE.news || []).find((entry) => entry.id === id);
      if (item) openReader(item);
    } else if (page === "galeria") {
      const item = (SITE.gallery || []).find((entry) => entry.id === id);
      if (item) openPhoto(item);
    }
  } catch (error) {
    console.error(error);
  }
}

function bindCrest() {
  const crests = [...document.querySelectorAll(".crest")];
  if (!crests.length) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let hot = false;
  let torque = 0;
  crests.forEach((crest) => {
    crest.addEventListener("pointerenter", () => {
      crest.classList.add("is-hot");
      hot = true;
    });
    crest.addEventListener("pointerleave", () => {
      crest.classList.remove("is-hot");
      hot = crests.some((item) => item.matches(":hover"));
    });
  });
  const hero = document.querySelector(".crest-lg");
  if (hero) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      if (reduced) return;
      hero.style.translate = `${(x * 20).toFixed(1)}px ${(y * 14).toFixed(1)}px`;
      hero.style.rotate = `${(x * 7).toFixed(2)}deg`;
      torque += event.movementX * 0.16 + event.movementY * 0.04;
    });
    hero.addEventListener("pointerleave", () => {
      hero.style.translate = "";
      hero.style.rotate = "";
    });
  }
  if (reduced) return;
  let angle = 0;
  let velocity = 3.2;
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    document.documentElement.style.setProperty("--scroll", `${((y / max) * 100).toFixed(2)}%`);
    torque += (y - lastY) * 0.045;
    lastY = y;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  const frame = () => {
    const drive = hot ? 1.7 : 0.14;
    velocity = velocity * 0.92 + torque + (drive - velocity) * 0.04;
    torque *= 0.72;
    velocity = Math.max(-9, Math.min(9, velocity));
    angle = (angle + velocity + 360) % 360;
    document.documentElement.style.setProperty("--gear", `${angle.toFixed(2)}deg`);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function bindGlide() {
  const nav = document.getElementById("nawigacja");
  if (!nav || window.matchMedia("(max-width: 860px)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const glide = document.createElement("span");
  glide.className = "nav-glide";
  nav.append(glide);
  const place = (link) => {
    if (!link) return;
    const navBox = nav.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    glide.style.width = `${box.width}px`;
    glide.style.transform = `translate(${(box.left - navBox.left).toFixed(1)}px, ${(box.bottom - navBox.top - 2).toFixed(1)}px)`;
  };
  const current = () => nav.querySelector("[aria-current='page']");
  place(current());
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("pointerenter", () => place(link));
  });
  nav.addEventListener("pointerleave", () => place(current()));
  window.addEventListener("resize", () => place(current()));
}

function bindMotion() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".card, .panel, .hero-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });
  if (reduced || typeof IntersectionObserver !== "function") return;
  const nodes = [...document.querySelectorAll(".card, .program-list li, .steps li, .event, .tile, .list-button, .split, .page-hero")];
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
  );
  nodes.forEach((node, index) => {
    node.classList.add("rise");
    node.style.setProperty("--d", `${(index % 6) * 70}ms`);
    observer.observe(node);
  });
}

function bindPage() {
  bindNav();
  bindDialogs();
  bindCrest();
  bindGlide();
  bindMotion();
  if (document.querySelector("[data-album]")) bindFilters("[data-album]", "album");
  else if (document.querySelector(".stack [data-category]")) bindFilters(".stack [data-category]", "category");
  bindForm();
}

function init() {
  const root = document.getElementById("app");
  if (!root) return;
  if (typeof SITE !== "object" || !SITE) {
    root.textContent = "Brak treści strony.";
    return;
  }
  document.title = pageTitle();
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", pageDescription());
  root.innerHTML = `${renderHeader()}<main id="tresc" tabindex="-1">${renderMain()}</main>${renderFooter()}${renderDialogs()}`;
  bindPage();
  openFromHash();
}

async function boot() {
  try {
    const response = await fetch("/api/content", { cache: "no-store" });
    if (response.ok) {
      const payload = await response.json();
      if (payload && payload.content && typeof payload.content.name === "string") {
        Object.keys(SITE).forEach((key) => {
          delete SITE[key];
        });
        Object.assign(SITE, payload.content);
      }
    }
  } catch (error) {
    // Bez serwera zostaje treść wbudowana w stronę.
  }
  try {
    init();
  } catch (error) {
    const root = document.getElementById("app");
    if (root) root.textContent = "Nie udało się złożyć strony.";
    console.error(error);
  }
}

boot();
(function () {
  function setup(nav) {
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    if (!links.length) return;

    var line = document.createElement('span');
    line.className = 'nav-line';
    line.setAttribute('aria-hidden', 'true');
    nav.appendChild(line);

    var current = nav.querySelector('[aria-current="page"], .is-active, .active');
    if (!current) {
      var page = location.pathname.split('/').pop() || 'index.html';
      current = links.filter(function (a) {
        return (a.getAttribute('href') || '').split('/').pop() === page;
      })[0];
    }

    function moveTo(a) {
      if (!a) { line.style.opacity = '0'; return; }
      var n = nav.getBoundingClientRect();
      var r = a.getBoundingClientRect();
      line.style.opacity = '1';
      line.style.width = r.width + 'px';
      line.style.transform =
        'translate(' + (r.left - n.left) + 'px,' + (r.bottom - n.top + 2) + 'px)';
    }

    links.forEach(function (a) {
      a.addEventListener('mouseenter', function () { moveTo(a); });
      a.addEventListener('focus', function () { moveTo(a); });
    });
    nav.addEventListener('mouseleave', function () { moveTo(current); });
    nav.addEventListener('focusout', function () { moveTo(current); });
    window.addEventListener('resize', function () { moveTo(current); });
    window.addEventListener('load', function () { moveTo(current); });

    moveTo(current);
    requestAnimationFrame(function () { line.classList.add('ready'); });
  }

  var existing = document.querySelector('.site-header nav');
  if (existing) {
    setup(existing);
  } else {
    var observer = new MutationObserver(function () {
      var nav = document.querySelector('.site-header nav');
      if (nav) {
        observer.disconnect();
        setup(nav);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
