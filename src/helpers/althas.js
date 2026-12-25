// The look of the Althas wiki. Every page is put together here from the published notes; styles are in src/site/althas/althas.css.
// Used by src/site/_includes/layouts/{index,note}.njk and src/site/places.njk, registered in userSetup.js.
const fs = require("fs");
const path = require("path");
const { parse } = require("node-html-parser");
const Image = require("@11ty/eleventy-img");

const NATIONS = { Armada: "#4fb8c4", Hilltop: "#e6c36a", Jesthaen: "#8cc46f", Polaris: "#8ab8ff", Voldaen: "#e0677b" };
const REL = [["allied", 2, "Allied"], ["friendly", 1, "Friendly"], ["unfriendly", -1, "Unfriendly"], ["enemies", -2, "Enemies"], ["nemeses", -3, "Nemeses"]];
const KIND = { nation: "Nation", pc: "Player character", npc: "Person", location: "Place", event: "Event", lore: "Lore", quest: "Quest", session: "Session", party: "Who we are", frame: "The campaign", faction: "Faction", item: "Loot", loot: "Loot" };
const GROUPS = [["Towns and harbours", /settlement|port|city|town|village/], ["Strongholds and landmarks", /fortress|outpost|watch|landmark|castle|keep|temple|ruin/], ["Land and sea", /./]];
// lines in the notes that are meant for the writer, not for the reader
const HINTS = /^(Maintained by the player|From the Five Banners Burning map legend|Adding a face)/;

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const arr = (x) => (x == null || x === "" ? [] : Array.isArray(x) ? x : [x]);
const props = (n) => (n && n.data && n.data["dg-note-properties"]) || {};
const target = (x) => { const m = String(x).match(/\[\[([^\]|]+)/); return m ? m[1].replace(/\\$/, "").trim() : null; };
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

module.exports = function (site) {
  // Updates of the Digital Garden template put their own page layouts back. Ours are kept in src/site/althas/layouts and win on every build.
  for (const [from, to] of [["index", "_includes/layouts/index"], ["note", "_includes/layouts/note"], ["404", "404"]]) fs.copyFileSync(path.join(process.cwd(), `src/site/althas/layouts/${from}.njk.tpl`), path.join(process.cwd(), `src/site/${to}.njk`));

  const root = path.join(process.cwd(), "src/site");
  const text = (html) => parse(html || "").textContent.replace(/\s+/g, " ").trim();

  // ---------- pictures ----------
  function find(name) {
    if (!name) return null; const base = path.basename(target(name) || String(name));
    for (const p of [target(name) && path.join(root, "img/user", target(name)), path.join(root, "althas/img", base)]) if (p && fs.existsSync(p)) return p;
    return null;
  }
  async function pic(file, { alt = "", widths = [480, 960], sizes = "100vw", eager = false, cls = "" } = {}) {
    if (!file) return "";
    const m = await Image(file, { widths, formats: ["webp"], outputDir: path.join(process.cwd(), "dist/img/a"), urlPath: "/img/a/", sharpWebpOptions: { quality: 80 } }), L = m.webp, b = L[L.length - 1];
    return `<img src="${b.url}" srcset="${L.map((x) => `${x.url} ${x.width}w`).join(", ")}" sizes="${sizes}" width="${b.width}" height="${b.height}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${cls ? ` class="${cls}"` : ""}>`;
  }
  const banner = (n) => find(props(n).banner);
  const face = (n) => find(props(n).portrait);

  // ---------- notes ----------
  const name = (n) => n.fileSlug === "Morgo" ? "Morgo Amon" : n.data.title || path.basename(n.inputPath, ".md");
  const all = (notes, type) => notes.filter((n) => props(n).type === type && !/99 System/.test(n.inputPath)).sort((a, b) => name(a).localeCompare(name(b)));
  const byPath = (notes, x) => { const t = target(x) || String(x || ""); return notes.find((n) => n.filePathStem.replace(/^\/notes\//, "") === t) || notes.find((n) => name(n) === path.basename(t)); };
  const label = (notes, x) => { const n = byPath(notes, x), t = target(x) || x; return n ? `<a href="${n.url}">${esc(name(n))}</a>` : esc(path.basename(String(t))); };
  const pennant = '<svg class="pen" viewBox="0 0 10 16" aria-hidden="true"><path d="M0 0h10v16l-5-4-5 4z"/></svg>';
  function nationOf(n) {
    const p = props(n); if (p.type === "nation") return name(n);
    for (const x of [...arr(p.nation), ...arr(p.faction)]) { const t = path.basename(target(x) || String(x)); if (NATIONS[t]) return t; } return null;
  }
  const nat = (x) => (NATIONS[x] ? ` style="--nat:${NATIONS[x]}"` : "");
  const DAY = ["Deepfrost", "Thaw"];

  // ---------- the text of a note, without the parts that are only for writing ----------
  function prose(html, type) {
    const r = parse(html || "", { comment: false }), out = { title: null, map: null, html: "" }; const top = () => r.childNodes.filter((n) => n.nodeType === 1);
    const h1 = r.querySelector("h1"); if (h1) { out.title = h1.textContent.trim(); h1.remove(); }
    for (const i of r.querySelectorAll("img")) { const a = i.getAttribute("alt") || ""; if (/(banner|portrait)$/i.test(a)) i.remove(); else if (/^Althas Map \(Wiki\)/.test(a)) { out.map = decodeURI(i.getAttribute("src")); i.remove(); } else i.setAttribute("alt", a.replace(/\|?\d+$/, "").replace(/\.\w+$/, "")); }
    for (const a of r.querySelectorAll("a.is-unresolved")) a.replaceWith(a.innerHTML);
    for (const q of r.querySelectorAll("blockquote")) if (HINTS.test(q.textContent.trim().replace(/^\[!\w+\][-+]?\s*/, ""))) q.remove();
    for (const s of r.querySelectorAll("ul ~ p, p")) if (/^Interactive:/.test(s.textContent.trim())) s.remove();
    for (const li of r.querySelectorAll("li")) { const t = li.textContent.trim(); if (!t || (/^[^:]{1,40}:\s*$/.test(t) && !li.querySelector("ul,ol,a"))) li.remove(); }
    for (const l of r.querySelectorAll("ul,ol")) if (!l.textContent.trim()) l.remove();
    for (const p of r.querySelectorAll("p")) if (!p.textContent.trim() && !p.querySelector("img,svg,iframe")) p.remove();
    const drop = type === "nation" ? /^(Relationships|People)$/ : null, L = top(), kill = [];
    for (let i = 0; i < L.length; i++) { if (!/^H[2-6]$/.test(L[i].tagName)) continue; const lv = Number(L[i].tagName[1]); let j = i + 1; while (j < L.length && !(/^H[1-6]$/.test(L[j].tagName) && Number(L[j].tagName[1]) <= lv)) j++; if (j === i + 1 || (drop && drop.test(L[i].textContent.trim()))) kill.push(...L.slice(i, j)); }
    kill.forEach((n) => n.remove()); out.html = r.toString().trim(); return out;
  }

  // ---------- pieces ----------
  async function card(notes, n, sub, opt = {}) {
    const f = face(n), b = banner(n), x = nationOf(n);
    return `<a class="card${f ? " has-face" : ""}" href="${n.url}"${nat(x)}><span class="card-pic">${await pic(f || b, { widths: [420], sizes: "300px" })}</span><b>${esc(name(n))}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</a>`;
  }
  async function party(notes) {
    // the table on "The Party" names everybody, also those without a page of their own
    const p = all(notes, "party")[0]; if (!p) return ""; const rows = String(p.rawInput || "").split("\n").filter((l) => /^\|/.test(l)).slice(2); let h = "";
    for (const l of rows) {
      const c = l.replace(/\\\|/g, "\u0001").split("|").slice(1, -1).map((s) => s.trim()), who = c[0].replace(/\*\*/g, ""), t = who.match(/\[\[([^\]\u0001]+)\u0001?([^\]]*)\]\]/), nm = t ? t[2] || path.basename(t[1]) : who, n = t && notes.find((k) => k.filePathStem.endsWith("/" + t[1])), first = nm.split(" ")[0];
      const file = (n && face(n)) || find(`${first} Banner.jpg`), x = "Armada", tag = n ? "a" : "div";
      h += `<${tag} class="card is-pc"${n ? ` href="${n.url}"` : ""}${nat(x)}><span class="card-pic">${await pic(file, { widths: [560], sizes: "(max-width:700px) 90vw, 380px" })}</span><b>${esc(nm)}</b><small>${esc(c[2] || "")}<br>${esc(c[3] || "")}</small><small class="by">played by ${esc(c[1] || "")}</small></${tag}>`;
    }
    return h;
  }
  function facts(notes, n) {
    const p = props(n), F = [], add = (k, v) => { if (v) F.push(`<div><dt>${k}</dt><dd>${v}</dd></div>`); }, links = (x) => arr(x).map((y) => label(notes, y)).join(", "), words = (x) => arr(x).map(esc).join(", ");
    if (p.type === "nation") add("Government", esc(p.government));
    if (p.type === "pc") { add("Class", esc([p.class, p.subclass].filter(Boolean).join(", "))); add("Ancestry", esc([p.ancestry, p.community].filter(Boolean).join(", "))); add("Domains", words(p.domains)); add("Home", links(p.nation)); add("Player", esc(p.player)); }
    if (p.type === "npc") { add("Role", esc(p.role)); add("Nation", links(p.faction)); if (p.status && p.status !== "alive") add("Status", esc(cap(p.status))); }
    if (p.type === "location") { add("Kind", esc(cap(p.kind || ""))); add("Nation", links(p.nation)); if (p.visited) add("Visited", "yes"); }
    if (p.type === "quest") { add("Status", esc(cap(p.status || ""))); add("Given by", links(p.giver)); }
    if (p.type === "frame") { add("Themes", words(p.themes)); add("Designed by", esc(p.designer)); }
    return F.length ? `<dl class="facts">${F.join("")}</dl>` : "";
  }
  function relations(notes, n) {
    const p = props(n), rows = []; for (const [k, v, w] of REL) for (const x of arr(p[k])) { const t = path.basename(target(x) || String(x)); if (NATIONS[t]) rows.push([t, v, w, x]); }
    if (!rows.length) return "";
    return `<section class="rels"><h2>Relationships</h2><ul>${rows.map(([t, v, w, x]) => `<li${nat(t)}>${pennant}<span class="who">${label(notes, x)}</span><span class="scale" role="img" aria-label="${v > 0 ? "+" : "−"}${Math.abs(v)} of 3">${[-3, -2, -1, 0, 1, 2, 3].map((i) => `<i class="${i === v ? "on" : ""}${i === 0 ? " mid" : ""}"></i>`).join("")}</span><span class="word">${w}</span></li>`).join("")}</ul></section>`;
  }
  function mentions(notes, n, graph) {
    const G = (graph && graph.nodes) || {}, me = G[n.url]; if (!me) return ""; const L = [...new Set(me.backLinks || [])].map((k) => G[k]).filter((x) => x && x.url && x.url !== n.url && x.url !== "/" && !/99-system/.test(x.url));
    return L.length ? `<nav class="mentions" aria-label="Mentioned in"><h2>Mentioned in</h2><p>${L.map((x) => `<a href="${x.url}">${esc(x.title === "Morgo" ? "Morgo Amon" : x.title)}</a>`).join("")}</p></nav>` : "";
  }
  async function banners(notes) {
    let h = ""; for (const t of Object.keys(NATIONS)) { const n = all(notes, "nation").find((x) => name(x) === t); if (!n) continue; h += `<li${nat(t)}><a href="${n.url}"><span class="cloth">${await pic(find(`${t} tall.jpg`), { widths: [260, 520], sizes: "(max-width:700px) 19vw, 230px", eager: true })}</span><b>${t}</b><small>${esc(props(n).government || "")}</small></a></li>`; } return `<ul class="banners">${h}</ul>`;
  }
  const mapImg = async (file, sizes) => `<a class="map" href="/img/user/Shared/99%20System/Assets/Althas%20Map%20(Wiki).jpg" title="Open the whole map">${await pic(file, { alt: "Map of Althas with the routes and positions of the party", widths: [800, 1600], sizes })}</a>`;
  const wikiMap = () => path.join(root, "img/user/Shared/99 System/Assets/Althas Map (Wiki).jpg");

  // ---------- pages ----------
  async function home(html, notes) {
    const t = prose(html, "home"), r = parse(t.html), lead = r.querySelector("blockquote"), intro = lead ? lead.innerHTML : ""; if (lead) lead.remove(); const rest = r.toString().trim();
    const q = all(notes, "quest").filter((n) => /^open/i.test(props(n).status || "open")), npc = all(notes, "npc"), chron = notes.find((n) => props(n).chronicle), people = notes.find((n) => /\/People$/.test(n.filePathStem)), frame = all(notes, "frame")[0], pt = all(notes, "party")[0];
    const goal = (n) => { const m = String(n.rawInput || "").match(/## Goal\s*\n+([^\n-][^\n]*)/); return m ? m[1].replace(/\[\[[^\]|]*?\\?\|?([^\]|]*)\]\]/g, "$1").trim() : ""; };
    const dated = [...all(notes, "event"), ...all(notes, "lore")].filter((n) => props(n)["fc-date"]).sort((a, b) => String(props(a)["fc-date"]).localeCompare(String(props(b)["fc-date"])));
    const day = (d) => { const [y, m, k] = String(d).split("-").map(Number); return `${k} ${m === 1 ? "Deepfrost" : "month " + m}, ${y} AA`; };
    let h = `<div class="home">${await banners(notes)}<header class="open"><h1>${esc((t.title || "Althas").replace(/^.*?– /, ""))}</h1><div class="intro">${intro}${frame ? `<p><a href="${frame.url}">About the campaign</a></p>` : ""}</div></header>`;
    if (q.length) h += `<section class="now"><h2>What we are up to</h2>${(await Promise.all(q.map(async (n) => `<a class="quest" href="${n.url}">${await pic(banner(n), { widths: [700, 1400], sizes: "(max-width:1160px) 95vw, 1100px" })}<span><b>${esc(name(n))}</b><small>${esc(goal(n))}</small></span></a>`))).join("")}</section>`;
    h += `<section id="party"><h2>${pt ? `<a href="${pt.url}">The party</a>` : "The party"}</h2><div class="cards three">${await party(notes)}</div></section>`;
    if (npc.length) h += `<section><h2>${people ? `<a href="${people.url}">People we have met</a>` : "People we have met"}</h2><div class="cards">${(await Promise.all(npc.slice(0, 8).map((n) => card(notes, n, props(n).role)))).join("")}</div></section>`;
    if (dated.length) h += `<section><h2>${chron ? `<a href="${chron.url}">The story so far</a>` : "The story so far"}</h2><ol class="line">${dated.map((n) => `<li><small>${day(props(n)["fc-date"])}</small><a href="${n.url}">${esc(props(n)["fc-display-name"] || name(n))}</a></li>`).join("")}</ol></section>`;
    h += `<section id="map"><h2><a href="/places/">The land of Althas</a></h2>${await mapImg(wikiMap(), "(max-width:1160px) 95vw, 1100px")}<p class="more"><a href="/places/">All ${all(notes, "location").length} places</a></p></section>`;
    if (rest) h += `<section class="prose cm-s-obsidian">${rest}</section>`;
    return h + "</div>";
  }
  async function hero(n, title, kicker, x, extra) {
    const b = banner(n), f = face(n), nation = props(n).type === "nation";
    return `<header class="hero${b ? "" : " no-pic"}${f ? " has-side" : ""}${nation ? " is-nation" : ""}">${b ? `<div class="hero-pic">${await pic(b, { widths: [800, 1800], eager: true })}</div>` : ""}<div class="hero-in">${f ? `<span class="face">${await pic(f, { widths: [440], sizes: "220px", eager: true, alt: "Portrait of " + title })}</span>` : ""}<div><p class="kick">${esc(kicker)}</p><h1>${esc(title)}</h1>${extra || ""}</div></div></header>`;
  }
  async function note(html, n, notes, graph) {
    const p = props(n), ty = p.type, x = nationOf(n), t = prose(html, ty), title = t.title || name(n); let body = t.html, after = "";
    if (/\/People$/.test(n.filePathStem)) { const npc = all(notes, "npc"); body = ""; after = `<section><h2>The party</h2><div class="cards three">${await party(notes)}</div></section><section><h2>Who we have met</h2><div class="cards">${(await Promise.all(npc.map((k) => card(notes, k, props(k).role)))).join("")}</div></section>`; }
    if (ty === "nation") { after += relations(notes, n); const L = all(notes, "npc").filter((k) => nationOf(k) === title), P = all(notes, "location").filter((k) => nationOf(k) === title); for (const [w, Q, s] of [["People", L, (k) => props(k).role], ["Places", P, (k) => cap(props(k).kind || "")]]) if (Q.length) after += `<section><h2>${w}</h2><div class="cards">${(await Promise.all(Q.map((k) => card(notes, k, s(k))))).join("")}</div></section>`; }
      let before = ""; if (ty === "party") { before = `<div class="cards three first">${await party(notes)}</div>`; const q = parse(body); (q.querySelector(".table-wrapper") || q.querySelector("table") || { remove() {} }).remove(); body = q.toString().trim(); }
    const wide = after && !body, empty = !body && !after && !before ? `<p class="nothing">Nothing written down about ${esc(title)} yet.${ty === "location" ? ' <a href="/places/">See all places</a>' : ""}</p>` : "";
    return `<article class="page t-${esc(ty || "note")}"${nat(x)}>${await hero(n, title, KIND[ty] || (p.chronicle ? "History" : "Althas"), x, facts(notes, n))}${before}${body || empty ? `<div class="prose cm-s-obsidian">${body}${empty}</div>` : ""}${after ? `<div class="after${wide ? " only" : ""}">${after}</div>` : ""}${mentions(notes, n, graph)}</article>`;
  }
  async function places(notes) {
    const L = all(notes, "location"), left = new Set(L); let h = "";
    for (const [w, re] of GROUPS) { const Q = L.filter((n) => left.has(n) && re.test(props(n).kind || "")); Q.forEach((n) => left.delete(n)); if (Q.length) h += `<section><h2>${w}</h2><div class="cards wide">${(await Promise.all(Q.map((n) => card(notes, n, cap(props(n).kind || ""))))).join("")}</div></section>`; }
    return `<div class="places"><header class="plain"><h1>Places</h1><p>Everywhere the map names. A place fills up once we have been there.</p></header>${await mapImg(wikiMap(), "(max-width:1160px) 95vw, 1100px")}${h}</div>`;
  }

  site.addAsyncFilter("althasPage", async function (html, page, notes, graph, isHome) { const L = notes || [], n = L.find((x) => x.url === page.url); if (isHome) return home(html, L); return note(html, n || { url: page.url, fileSlug: page.fileSlug, inputPath: page.inputPath, filePathStem: page.filePathStem, data: {} }, L, graph); });
  site.addAsyncFilter("althasPlaces", async (notes) => places(notes || []));
  site.addFilter("althasDescription", (html) => { const t = text(prose(html || "", "").html); return t.length > 160 ? t.slice(0, 157).replace(/\s+\S*$/, "") + "…" : t; });
  site.addPassthroughCopy({ "src/site/althas/fonts": "althas/fonts", "src/site/althas/althas.css": "althas/althas.css", "src/site/althas/althas.js": "althas/althas.js", "src/site/althas/mark.svg": "althas/mark.svg" });
};
