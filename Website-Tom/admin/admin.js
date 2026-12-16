const TABS = [
  ["wklej", "Wklej"],
  ["strona", "Strona"],
  ["program", "Program"],
  ["rekrutacja", "Rekrutacja"],
  ["pisma", "Pisma"],
  ["aktualnosci", "Aktualności"],
  ["galeria", "Galeria"],
  ["kalendarz", "Kalendarz"],
  ["dzialy", "Działy"],
];

let data = structuredClone(SITE);
let tab = "wklej";
let configured = false;
let offline = false;

const sheet = document.getElementById("sheet");

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function field(label, path, value, extra = "") {
  return `<label>${label}<input data-path="${path}" value="${esc(value)}" ${extra}></label>`;
}

function area(label, path, value) {
  return `<label>${label}<textarea data-path="${path}">${esc(value)}</textarea></label>`;
}

function check(label, path, on) {
  return `<label class="check"><input type="checkbox" data-path="${path}" ${on ? "checked" : ""}><span>${label}</span></label>`;
}

function paragraphs(list) {
  return (list || []).join("\n\n");
}

function itemShell(inner) {
  return `<div class="item" data-item>${inner}<div class="row"><button class="ghost" type="button" data-remove>Usuń</button></div></div>`;
}

function renderList(items, renderer) {
  return items.map((item, index) => renderer(item, index)).join("");
}

function platformLabel(href) {
  let host = "";
  try {
    host = new URL(href).hostname.replace(/^www\./, "");
  } catch (error) {
    host = "";
  }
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
  const found = known.find(([needle]) => host === needle || host.endsWith(`.${needle}`));
  return found ? found[1] : "Link";
}

function socialsToPaste(list) {
  return (list || []).map((item) => {
    const href = String(item.href || "").trim();
    if (!href) return "";
    const auto = platformLabel(href);
    if (!item.label || item.label === auto) return href;
    return `${item.label} | ${href}`;
  }).filter(Boolean).join("\n");
}

function parseSocialPaste(raw) {
  return String(raw || "").split("\n").map((line) => line.trim()).filter(Boolean).slice(0, 16).map((line) => {
    let label = "";
    let href = line;
    if (line.includes("|")) {
      const parts = line.split("|");
      href = parts.pop().trim();
      label = parts.join("|").trim();
    } else {
      const match = line.match(/https?:\/\/\S+/i);
      if (match) {
        href = match[0].replace(/[),.;]+$/, "");
        label = line.replace(match[0], "").trim();
      }
    }
    if (!/^https:\/\//i.test(href)) return null;
    return { label: label || platformLabel(href), href };
  }).filter(Boolean);
}

function renderTab() {
  if (tab === "wklej") {
    const manifesto = data.manifesto || {};
    const app = data.application || {};
    return `<div class="stack">
      <h2>Media społecznościowe</h2>
      <p class="hint">Wklejcie linki, jeden na linijkę. Instagram, Facebook, X, TikTok, YouTube, Telegram i inne rozpoznają się same. Własna nazwa: Telegram | https://t.me/nazwa</p>
      <label>Linki<textarea data-social-paste placeholder="https://instagram.com/...">${esc(socialsToPaste(data.socials))}</textarea></label>
      <h2>Manifest</h2>
      <p class="hint">Wklejcie cały tekst. Pusta linijka zaczyna nowy akapit.</p>
      ${field("Tytuł", "manifesto.title", manifesto.title || "Manifest")}
      <label>Treść<textarea data-path="manifesto.body">${esc(paragraphs(manifesto.body))}</textarea></label>
      <h2>Podanie</h2>
      <p class="hint">Wklejcie link do Google Forms, Microsoft Forms albo innego formularza. Puste pole zostawia wbudowane zgłoszenie na stronie rekrutacji. Formularz Google i Microsoft wstawia się na stronę.</p>
      ${field("Link do formularza", "application.url", app.url || "", 'placeholder="https://"')}
      ${field("Napis na przycisku", "application.label", app.label || "Złóż podanie")}
      ${area("Krótka informacja nad przyciskiem", "application.note", app.note || "")}
    </div>`;
  }
  if (tab === "strona") {
    const contact = data.contact || {};
    return `<div class="stack">
      ${field("Nazwa", "name", data.name)}
      ${field("Slogan", "slogan", data.slogan)}
      ${field("Hasło", "motto", data.motto)}
      <label>Opis działalności<textarea data-path="about">${esc(paragraphs(data.about))}</textarea></label>
      <p class="hint">Akapity oddzielcie pustą linijką.</p>
      ${check("To już ostateczna wersja nazwy, sloganu i hasła", "identityReady", data.identityReady)}
      ${field("Poczta", "contact.email", contact.email)}
      ${field("Telefon", "contact.phone", contact.phone)}
      ${field("Miejsce", "contact.place", contact.place)}
      ${field("Kiedy się spotykacie", "contact.hours", contact.hours)}
      <label>Nowe logo<input id="logo-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif"></label>
      <p class="hint">Zostawcie puste, jeśli znak ma zostać ten sam. Teraz: ${esc(data.logo)}</p>
    </div>`;
  }
  if (tab === "program") {
    const program = data.program || { points: [] };
    return `<div class="stack">
      ${area("Wstęp", "program.lede", program.lede)}
      ${check("Program jest nadal szkicem", "program.draft", program.draft)}
      <h2>Punkty</h2>
      <div data-list="points">${renderList(program.points || [], (point) => itemShell(`
        ${field("Tytuł", "", point.title).replace('data-path=""', 'data-key="title"')}
        <label>Treść<textarea data-key="text">${esc(point.text)}</textarea></label>
        ${point.anchor ? `<input type="hidden" data-key="anchor" value="${esc(point.anchor)}">` : ""}
      `))}</div>
      <button class="ghost" type="button" data-add="points">Dodaj punkt</button>
    </div>`;
  }
  if (tab === "rekrutacja") {
    const recruitment = data.recruitment || {};
    return `<div class="stack">
      <h2>Przebieg</h2>
      <div data-list="steps">${renderList(recruitment.steps || [], (step) => itemShell(`
        <label>Tytuł<input data-key="title" value="${esc(step.title)}"></label>
        <label>Treść<textarea data-key="text">${esc(step.text)}</textarea></label>
      `))}</div>
      <button class="ghost" type="button" data-add="steps">Dodaj krok</button>
      ${field("Nagłówek oczekiwań", "recruitment.expectTitle", recruitment.expectTitle)}
      <label>Czego oczekujecie<textarea data-path="recruitment.expect">${esc((recruitment.expect || []).join("\n"))}</textarea></label>
      <p class="hint">Jedna rzecz na linijkę.</p>
      ${field("Nagłówek oferty", "recruitment.offerTitle", recruitment.offerTitle)}
      <label>Co dajecie<textarea data-path="recruitment.offer">${esc((recruitment.offer || []).join("\n"))}</textarea></label>
      <h2>Pytania</h2>
      <div data-list="faq">${renderList(recruitment.faq || [], (item) => itemShell(`
        <label>Pytanie<input data-key="q" value="${esc(item.q)}"></label>
        <label>Odpowiedź<textarea data-key="a">${esc(item.a)}</textarea></label>
      `))}</div>
      <button class="ghost" type="button" data-add="faq">Dodaj pytanie</button>
    </div>`;
  }
  if (tab === "pisma") {
    return listPage(data.writings || [], "writings", (item) => `
      <label>Kategoria<input data-key="category" value="${esc(item.category)}"></label>
      <label>Tytuł<input data-key="title" value="${esc(item.title)}"></label>
      <label>Data<input data-key="date" type="date" value="${esc(item.date)}"></label>
      <label>Autor<input data-key="author" value="${esc(item.author)}"></label>
      <label>Zajawka<textarea data-key="excerpt">${esc(item.excerpt)}</textarea></label>
      <label>Treść<textarea data-key="body">${esc(paragraphs(item.body))}</textarea></label>
      <label class="check"><input type="checkbox" data-key="draft" ${item.draft ? "checked" : ""}><span>To nadal przykład</span></label>
      <input type="hidden" data-key="id" value="${esc(item.id)}">
    `, "Dodaj pismo");
  }
  if (tab === "aktualnosci") {
    return listPage(data.news || [], "news", (item) => `
      <label>Etykieta<input data-key="tag" value="${esc(item.tag)}"></label>
      <label>Tytuł<input data-key="title" value="${esc(item.title)}"></label>
      <label>Data<input data-key="date" type="date" value="${esc(item.date)}"></label>
      <label>Zajawka<textarea data-key="excerpt">${esc(item.excerpt)}</textarea></label>
      <label>Treść<textarea data-key="body">${esc(paragraphs(item.body))}</textarea></label>
      <label class="check"><input type="checkbox" data-key="draft" ${item.draft ? "checked" : ""}><span>To nadal przykład</span></label>
      <input type="hidden" data-key="id" value="${esc(item.id)}">
    `, "Dodaj aktualność");
  }
  if (tab === "galeria") {
    return listPage(data.gallery || [], "gallery", (item) => `
      <label>Album<input data-key="album" value="${esc(item.album)}"></label>
      <label>Tytuł<input data-key="title" value="${esc(item.title)}"></label>
      <label>Podpis<textarea data-key="caption">${esc(item.caption)}</textarea></label>
      <label>Adres zdjęcia<input data-key="image" value="${esc(item.image || "")}"></label>
      <label>Wgraj zdjęcie<input data-file="gallery" type="file" accept="image/jpeg,image/png,image/webp,image/gif"></label>
      <label class="check"><input type="checkbox" data-key="wide" ${item.wide ? "checked" : ""}><span>Szeroki kadr</span></label>
      <label class="check"><input type="checkbox" data-key="draft" ${item.draft ? "checked" : ""}><span>To nadal przykład</span></label>
      <input type="hidden" data-key="id" value="${esc(item.id)}">
      <input type="hidden" data-key="tone" value="${esc(item.tone || "ink")}">
    `, "Dodaj zdjęcie");
  }
  if (tab === "kalendarz") {
    return listPage(data.events || [], "events", (item) => `
      <label>Tytuł<input data-key="title" value="${esc(item.title)}"></label>
      <label>Data<input data-key="date" type="date" value="${esc(item.date)}"></label>
      <label>Godzina<input data-key="time" type="time" value="${esc(item.time)}"></label>
      <label>Miejsce<input data-key="place" value="${esc(item.place)}"></label>
      <label>Opis<textarea data-key="text">${esc(item.text)}</textarea></label>
      <label class="check"><input type="checkbox" data-key="draft" ${item.draft ? "checked" : ""}><span>To nadal przykład</span></label>
      <input type="hidden" data-key="id" value="${esc(item.id)}">
    `, "Dodaj termin");
  }
  const intros = data.intros || {};
  const pages = [
    ["manifest", "Manifest"],
    ["rekrutacja", "Rekrutacja"],
    ["pisma", "Pisma"],
    ["aktualnosci", "Aktualności"],
    ["galeria", "Galeria"],
    ["kalendarz", "Kalendarz"],
    ["kontakt", "Kontakt"],
  ];
  return `<div class="stack">
    <h2>Nazwy w menu</h2>
    ${(data.nav || []).map((item, index) => `<label>${esc(item.href)}<input data-nav="${index}" value="${esc(item.label)}"></label>`).join("")}
    <h2>Wstępy stron</h2>
    ${pages.map(([key, label]) => `<fieldset class="item"><h2>${label}</h2>
      <label>Mały nagłówek<input data-intro="${key}" data-part="kicker" value="${esc(intros[key]?.kicker || "")}"></label>
      <label>Akapit<textarea data-intro="${key}" data-part="lede">${esc(intros[key]?.lede || "")}</textarea></label>
    </fieldset>`).join("")}
  </div>`;
}

function listPage(items, key, renderer, addLabel) {
  return `<div class="stack"><div data-list="${key}">${renderList(items, (item) => itemShell(renderer(item)))}</div><button class="ghost" type="button" data-add="${key}">${addLabel}</button></div>`;
}

function paint() {
  const banner = offline
    ? `<div class="banner">Jesteście na swoim komputerze albo serwer jeszcze nie działa. Można przejrzeć pola. Zapis ruszy dopiero po wdrożeniu na Vercel, zgodnie z plikiem JAK-URUCHOMIC.</div>`
    : configured
      ? ""
      : `<div class="banner">Zapis jest wyłączony, dopóki w projekcie Vercel nie ma magazynu Blob i hasła ADMIN_PASSWORD. Po ich dodaniu zróbcie Redeploy.</div>`;
  sheet.innerHTML = `${banner}
    <h1>Redakcja</h1>
    <div class="tabs">${TABS.map(([id, label]) => `<button type="button" data-tab="${id}" aria-pressed="${id === tab}">${label}</button>`).join("")}</div>
    <form id="editor">${renderTab()}<p id="status" role="status"></p><div class="row"><button class="primary" type="submit" ${offline || !configured ? "disabled" : ""}>Zapisz na stronie</button>${configured && !offline ? `<button class="ghost" type="button" id="wyjdz">Wyloguj</button>` : ""}</div></form>`;
  sheet.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      stashFiles();
      collect();
      tab = button.dataset.tab;
      paint();
    });
  });
  sheet.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      collect();
      addBlank(button.dataset.add);
      paint();
    });
  });
  sheet.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      button.closest("[data-item]").remove();
    });
  });
  document.getElementById("editor").addEventListener("submit", save);
  document.getElementById("wyjdz")?.addEventListener("click", logout);
}

const files = new Map();

function freshId(prefix) {
  return `${prefix}-${Date.now().toString(36)}`;
}

function stashFiles() {
  const logo = document.getElementById("logo-file");
  if (logo?.files?.[0]) files.set("logo", logo.files[0]);
  document.querySelectorAll("[data-file='gallery']").forEach((input) => {
    const id = input.closest("[data-item]")?.querySelector("[data-key='id']")?.value;
    if (input.files?.[0] && id) files.set(id, input.files[0]);
  });
}

function addBlank(key) {
  const blank = {
    points: { title: "", text: "" },
    steps: { title: "", text: "" },
    faq: { q: "", a: "" },
    writings: { id: freshId("pismo"), category: "Tekst", title: "", date: "", author: "", excerpt: "", body: [], draft: false },
    news: { id: freshId("news"), tag: "Wieść", title: "", date: "", excerpt: "", body: [], draft: false },
    gallery: { id: freshId("foto"), album: "Spotkania", title: "", caption: "", image: "", tone: "ink", draft: false },
    events: { id: freshId("event"), title: "", date: "", time: "", place: "", text: "", draft: false },
  }[key];
  if (key === "points") data.program.points.push(blank);
  else if (key === "steps") data.recruitment.steps.push(blank);
  else if (key === "faq") data.recruitment.faq.push(blank);
  else data[key].push(blank);
}

function valueAt(path) {
  const node = document.querySelector(`[data-path="${path}"]`);
  if (!node) return undefined;
  if (node.type === "checkbox") return node.checked;
  return node.value;
}

function setPath(object, path, value) {
  const parts = path.split(".");
  let cursor = object;
  parts.slice(0, -1).forEach((part) => {
    cursor = cursor[part];
  });
  cursor[parts.at(-1)] = value;
}

function readItems(listName, keys) {
  const root = document.querySelector(`[data-list="${listName}"]`);
  if (!root) return null;
  return [...root.querySelectorAll(":scope > [data-item]")].map((item) => {
    const record = {};
    keys.forEach((key) => {
      const node = item.querySelector(`[data-key="${key}"]`);
      if (!node) return;
      if (node.type === "checkbox") record[key] = node.checked;
      else if (key === "body") record[key] = node.value.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
      else record[key] = node.value;
    });
    return record;
  });
}

function ensureShape() {
  data.manifesto = data.manifesto || { title: "Manifest", body: [] };
  data.application = data.application || { url: "", label: "Złóż podanie", note: "" };
  data.socials = data.socials || [];
  data.program = data.program || { points: [] };
  data.program.points = data.program.points || [];
  data.recruitment = data.recruitment || { steps: [], faq: [], expect: [], offer: [] };
  data.recruitment.steps = data.recruitment.steps || [];
  data.recruitment.faq = data.recruitment.faq || [];
  data.intros = data.intros || {};
  data.nav = data.nav || [];
  ["writings", "news", "gallery", "events"].forEach((key) => {
    data[key] = data[key] || [];
  });
}

function collect() {
  ensureShape();
  const socialBox = document.querySelector("[data-social-paste]");
  if (socialBox) data.socials = parseSocialPaste(socialBox.value);
  document.querySelectorAll("[data-path]").forEach((node) => {
    const path = node.dataset.path;
    if (path === "about" || path === "manifesto.body") {
      const parts = node.value.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
      if (path === "about") data.about = parts;
      else data.manifesto.body = parts;
      return;
    }
    if (path === "recruitment.expect" || path === "recruitment.offer") {
      setPath(data, path, node.value.split("\n").map((part) => part.trim()).filter(Boolean));
      return;
    }
    setPath(data, path, node.type === "checkbox" ? node.checked : node.value);
  });
  const points = readItems("points", ["title", "text", "anchor"]);
  if (points) data.program.points = points.map((point) => ({ title: point.title, text: point.text, ...(point.anchor ? { anchor: point.anchor } : {}) }));
  const steps = readItems("steps", ["title", "text"]);
  if (steps) data.recruitment.steps = steps;
  const faq = readItems("faq", ["q", "a"]);
  if (faq) data.recruitment.faq = faq;
  ["writings", "news", "gallery", "events"].forEach((key) => {
    const items = readItems(key, key === "writings"
      ? ["id", "category", "title", "date", "author", "excerpt", "body", "draft"]
      : key === "news"
        ? ["id", "tag", "title", "date", "excerpt", "body", "draft"]
        : key === "gallery"
          ? ["id", "album", "title", "caption", "image", "wide", "draft", "tone"]
          : ["id", "title", "date", "time", "place", "text", "draft"]);
    if (items) data[key] = items;
  });
  document.querySelectorAll("[data-nav]").forEach((node) => {
    const item = data.nav[Number(node.dataset.nav)];
    if (item) item.label = node.value;
  });
  document.querySelectorAll("[data-intro]").forEach((node) => {
    const key = node.dataset.intro;
    data.intros[key] = data.intros[key] || { kicker: "", lede: "" };
    data.intros[key][node.dataset.part] = node.value;
  });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(new Error("Nie udało się odczytać pliku."));
    reader.readAsDataURL(file);
  });
}

function api(url, options = {}) {
  return fetch(url, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
    headers: {
      "X-NFS-Request": "1",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
}

async function upload(file, kind) {
  const response = await api("/api/upload", {
    method: "POST",
    body: JSON.stringify({ data: await fileToBase64(file), kind }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Nie udało się wgrać zdjęcia.");
  return payload.url;
}

async function save(event) {
  event.preventDefault();
  const status = document.getElementById("status");
  status.textContent = "Zapisuję…";
  try {
    stashFiles();
    collect();
    if (files.get("logo")) data.logo = await upload(files.get("logo"), "logo");
    for (const item of data.gallery || []) {
      if (files.get(item.id)) item.image = await upload(files.get(item.id), "gallery");
    }
    files.clear();
    const response = await api("/api/content", {
      method: "POST",
      body: JSON.stringify({ content: data }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "Zapis nie wyszedł.");
    status.textContent = "Zapisane. Odświeżcie stronę za minutę.";
  } catch (error) {
    status.textContent = error.message;
  }
}

function askPassword(message = "") {
  sheet.innerHTML = `<h1>Redakcja</h1><form class="stack" id="wejscie"><label>Hasło<input type="password" id="haslo" autocomplete="current-password"></label><button class="primary" type="submit">Wejdź</button><p class="hint">Hasło nie zostaje w przeglądarce. Sesja trwa osiem godzin, potem trzeba wejść znowu.</p>${message ? `<p class="hint">${esc(message)}</p>` : ""}</form>`;
  document.getElementById("wejscie").addEventListener("submit", async (event) => {
    event.preventDefault();
    const response = await api("/api/session", {
      method: "POST",
      body: JSON.stringify({ password: document.getElementById("haslo").value }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      askPassword(payload.error || "Nie udało się wejść.");
      return;
    }
    paint();
  });
}

async function logout() {
  await api("/api/session", { method: "DELETE" });
  askPassword();
}

async function start() {
  ensureShape();
  try {
    const response = await fetch("/api/content", { cache: "no-store", credentials: "same-origin" });
    if (!response.ok) {
      offline = true;
    } else {
      const payload = await response.json();
      configured = Boolean(payload.configured);
      if (payload.content && payload.content.name) data = payload.content;
    }
  } catch (error) {
    offline = true;
  }
  ensureShape();
  if (offline || !configured) {
    paint();
    return;
  }
  const session = await fetch("/api/session", { cache: "no-store", credentials: "same-origin" });
  if (!session.ok) {
    askPassword();
    return;
  }
  paint();
}

start();
