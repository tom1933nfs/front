const TEXT = 4000;
const SHORT = 240;

function text(value, max = TEXT) {
  return String(value ?? "").replace(/\u0000/g, "").trim().slice(0, max);
}

function flag(value) {
  return value === true || value === "true";
}

function date(value) {
  const raw = text(value, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : "";
}

function slug(value, fallback) {
  const raw = text(value, 80)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return /^[a-z]/.test(raw) ? raw : fallback;
}

function paragraphs(value) {
  const source = Array.isArray(value) ? value : String(value ?? "").split(/\n\s*\n/);
  return source.map((item) => text(item)).filter(Boolean).slice(0, 12);
}

function lines(value) {
  const source = Array.isArray(value) ? value : String(value ?? "").split("\n");
  return source.map((item) => text(item, SHORT)).filter(Boolean).slice(0, 20);
}

function link(value) {
  const raw = text(value, 160);
  if (/^(?:[a-z0-9_-]+\.html)?(?:#[A-Za-z0-9_-]+)?$/i.test(raw) && raw) return raw;
  return "";
}

function image(value) {
  const raw = text(value, 400);
  if (!raw || raw.includes("..")) return "";
  if (/^https:\/\//i.test(raw) || /^assets\/[A-Za-z0-9_./-]+$/.test(raw)) return raw;
  return "";
}

export function sanitizeContent(input) {
  const source = input && typeof input === "object" ? input : {};
  const contact = source.contact && typeof source.contact === "object" ? source.contact : {};
  const program = source.program && typeof source.program === "object" ? source.program : {};
  const recruitment = source.recruitment && typeof source.recruitment === "object" ? source.recruitment : {};
  const points = Array.isArray(program.points) ? program.points : [];
  const steps = Array.isArray(recruitment.steps) ? recruitment.steps : [];
  const faq = Array.isArray(recruitment.faq) ? recruitment.faq : [];

  return {
    identityReady: flag(source.identityReady),
    name: text(source.name, 80) || "Narodowy Front Społeczny",
    logo: image(source.logo) || "assets/logo.png",
    logoAlt: "",
    slogan: text(source.slogan, 220),
    motto: text(source.motto, 220),
    about: paragraphs(source.about),
    program: {
      draft: flag(program.draft),
      lede: text(program.lede, 500),
      points: points.slice(0, 16).map((point, index) => ({
        title: text(point?.title, SHORT) || `Punkt ${index + 1}`,
        text: text(point?.text),
        ...(text(point?.anchor, 40) ? { anchor: slug(point.anchor, "punkt") } : {}),
      })),
    },
    contact: {
      email: text(contact.email, 120),
      phone: text(contact.phone, 40),
      place: text(contact.place, SHORT),
      hours: text(contact.hours, SHORT),
    },
    socials: (Array.isArray(source.socials) ? source.socials : []).slice(0, 16).map((item) => ({
      label: text(item?.label, 40),
      href: /^https:\/\//i.test(text(item?.href, 300)) ? text(item.href, 300) : "",
    })).filter((item) => item.label && item.href),
    manifesto: {
      title: text(source.manifesto?.title, 80) || "Manifest",
      body: (Array.isArray(source.manifesto?.body) ? source.manifesto.body : []).map((item) => text(item, 2000)).filter(Boolean).slice(0, 40),
    },
    application: {
      url: /^https:\/\//i.test(text(source.application?.url, 500)) ? text(source.application.url, 500) : "",
      label: text(source.application?.label, 60) || "Złóż podanie",
      note: text(source.application?.note, 400),
    },
    nav: (Array.isArray(source.nav) ? source.nav : []).slice(0, 12).map((item) => ({
      href: link(item?.href) || "index.html",
      id: slug(item?.id, "dzial"),
      label: text(item?.label, 40) || "Dział",
    })),
    intros: sanitizeIntros(source.intros),
    sections: (Array.isArray(source.sections) ? source.sections : []).slice(0, 12).map((item) => ({
      href: link(item?.href) || "index.html",
      title: text(item?.title, 40),
      text: text(item?.text, 240),
      ...(item?.proposed ? { proposed: true } : {}),
      ...(item?.soon ? { soon: true } : {}),
    })),
    recruitment: {
      steps: steps.slice(0, 6).map((step, index) => ({
        title: text(step?.title, SHORT) || `Krok ${index + 1}`,
        text: text(step?.text),
      })),
      expectTitle: text(recruitment.expectTitle, SHORT) || "Czego oczekujemy",
      expect: lines(recruitment.expect),
      offerTitle: text(recruitment.offerTitle, SHORT) || "Co dajemy",
      offer: lines(recruitment.offer),
      faq: faq.slice(0, 12).map((item) => ({
        q: text(item?.q, SHORT),
        a: text(item?.a),
      })).filter((item) => item.q && item.a),
    },
    writings: listOf(source.writings, 60).map((item, index) => ({
      id: slug(item?.id, `pismo-${index + 1}`),
      category: text(item?.category, 40) || "Tekst",
      title: text(item?.title, SHORT) || "Bez tytułu",
      date: date(item?.date),
      author: text(item?.author, 80),
      excerpt: text(item?.excerpt, 400),
      body: paragraphs(item?.body),
      ...(flag(item?.draft) ? { draft: true } : {}),
    })),
    news: listOf(source.news, 60).map((item, index) => ({
      id: slug(item?.id, `news-${index + 1}`),
      tag: text(item?.tag, 40) || "Wieść",
      title: text(item?.title, SHORT) || "Bez tytułu",
      date: date(item?.date),
      excerpt: text(item?.excerpt, 400),
      body: paragraphs(item?.body),
      ...(flag(item?.draft) ? { draft: true } : {}),
    })),
    gallery: listOf(source.gallery, 60).map((item, index) => ({
      id: slug(item?.id, `foto-${index + 1}`),
      album: text(item?.album, 40) || "Galeria",
      title: text(item?.title, SHORT) || "Zdjęcie",
      caption: text(item?.caption, 400),
      tone: ["wax", "ink", "moss", "gold", "dusk", "clay"].includes(item?.tone) ? item.tone : "ink",
      ...(item?.wide ? { wide: true } : {}),
      ...(image(item?.image) ? { image: image(item.image) } : {}),
      ...(flag(item?.draft) ? { draft: true } : {}),
    })),
    events: listOf(source.events, 60).map((item, index) => ({
      id: slug(item?.id, `event-${index + 1}`),
      title: text(item?.title, SHORT) || "Spotkanie",
      date: date(item?.date),
      time: /^\d{2}:\d{2}$/.test(text(item?.time, 5)) ? text(item.time, 5) : "",
      place: text(item?.place, SHORT),
      text: text(item?.text),
      ...(flag(item?.draft) ? { draft: true } : {}),
    })),
  };
}

function listOf(value, max) {
  return Array.isArray(value) ? value.slice(0, max) : [];
}

function sanitizeIntros(value) {
  const source = value && typeof value === "object" ? value : {};
  const keys = ["manifest", "rekrutacja", "pisma", "aktualnosci", "galeria", "kalendarz", "kontakt"];
  return Object.fromEntries(keys.map((key) => {
    const item = source[key] && typeof source[key] === "object" ? source[key] : {};
    return [key, { kicker: text(item.kicker, 40), lede: text(item.lede, 400) }];
  }));
}
