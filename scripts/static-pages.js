// Eseguito dopo "react-scripts build": per ogni pagina della sitemap crea build/<pagina>/index.html
// con titolo, descrizione, anteprima social, dati strutturati e testo (in <noscript>) propri.
// I testi vengono letti dal sito appena compilato, quindi restano sempre allineati ad App.js.
// Chi ha JavaScript vede il sito esattamente come prima: il <noscript> viene ignorato dal browser.
// Se qualcosa va storto la pagina interessata resta quella generica: la build non si blocca.
const fs = require("fs");
const path = require("path");

const BUILD = path.join(__dirname, "..", "build");
const SITE = "https://www.taaac.solutions";
const TIMEOUT_MS = 15000;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clean = (s) => s.replace(/\s+/g, " ").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function textToHtml(root) {
  const out = [];
  let buf = "";
  const flush = () => { const s = clean(buf); if (/[\p{L}\p{N}]/u.test(s)) out.push(`<p>${esc(s)}</p>`); buf = ""; };
  const INLINE = /^(SPAN|STRONG|B|EM|I|SMALL|BR|SUP|SUB)$/;
  const SKIP = /^(NAV|FOOTER|BUTTON|SCRIPT|STYLE|SVG|IMG|INPUT|SELECT|TEXTAREA|IFRAME)$/;
  const walk = (node) => {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { buf += n.data; continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toUpperCase();
      if (SKIP.test(tag)) continue;
      if (/^H[1-6]$/.test(tag)) {
        flush();
        const s = clean(n.textContent);
        if (s) out.push(`<${tag.toLowerCase()}>${esc(s)}</${tag.toLowerCase()}>`);
      } else if (INLINE.test(tag)) { buf += " "; walk(n); buf += " "; }
      else { flush(); walk(n); flush(); }
    }
  };
  walk(root);
  flush();
  return out.filter((x, i) => x !== out[i - 1]).join("\n");
}

async function render(route, template) {
  const { JSDOM, ResourceLoader, VirtualConsole } = require("jsdom");
  // Solo file locali della build: nessuna chiamata a servizi esterni (Analytics, EmailJS, blog).
  class LocalOnly extends ResourceLoader {
    fetch(url) {
      const u = new URL(url);
      if (u.origin !== SITE || !u.pathname.startsWith("/static/js/")) return Promise.resolve(Buffer.from(""));
      return fs.promises.readFile(path.join(BUILD, path.normalize(u.pathname)));
    }
  }
  const dom = new JSDOM(template, {
    url: SITE + route,
    runScripts: "dangerously",
    resources: new LocalOnly(),
    pretendToBeVisual: true,
    virtualConsole: new VirtualConsole(),
    beforeParse(w) {
      w.scrollTo = () => {};
      try { w.localStorage.setItem("cookie_consent", "rejected"); } catch (e) {}
    },
  });
  try {
    const d = dom.window.document;
    const isBlog = route === "/blog";
    const ready = () => {
      const c = d.querySelector('link[rel="canonical"]');
      if (!c || c.href !== SITE + route) return false;
      return isBlog || !!d.querySelector("#root h1");
    };
    const end = Date.now() + TIMEOUT_MS;
    while (!ready()) {
      if (Date.now() > end) throw new Error("pagina non pronta");
      await sleep(25);
    }
    await sleep(50);
    const description = d.querySelector('meta[name="description"]').content;
    const jsonLd = [...d.querySelectorAll('script[type="application/ld+json"][id]')].map((s) => ({ id: s.id, json: s.textContent }));
    const product = jsonLd.find((s) => s.id === "product-structured-data");
    return {
      route,
      title: d.title,
      description,
      jsonLd,
      image: product ? JSON.parse(product.json).image : null,
      body: isBlog ? `<h1>${esc(d.title)}</h1>\n<p>${esc(description)}</p>` : textToHtml(d.getElementById("root")),
    };
  } finally {
    dom.window.close();
  }
}

function buildHtml(template, page, nav) {
  let html = template;
  const swap = (re, value) => {
    if (!re.test(html)) throw new Error("tag non trovato: " + re);
    html = html.replace(re, () => value);
  };
  const t = esc(page.title), d = esc(page.description), url = SITE + page.route;
  swap(/<title>[^<]*<\/title>/, `<title>${t}</title>`);
  swap(/<meta name="description"[^>]*>/, `<meta name="description" content="${d}"/>`);
  swap(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t}"/>`);
  swap(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${d}"/>`);
  swap(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${t}"/>`);
  swap(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${d}"/>`);
  if (page.image) {
    swap(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${esc(page.image)}"/>`);
    swap(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${esc(page.image)}"/>`);
  }
  let head = page.jsonLd.map((s) => `<script id="${esc(s.id)}" type="application/ld+json">${s.json.replace(/</g, "\\u003c")}</script>`).join("");
  // Il file della home serve anche gli indirizzi senza file proprio, quello di /blog anche gli articoli
  // (/blog?post=...): niente canonical/og:url fissi, altrimenti risulterebbero copie della home o dell'elenco.
  if (page.route !== "/" && page.route !== "/blog") head += `<link rel="canonical" href="${url}"/><meta property="og:url" content="${url}"/>`;
  swap(/<\/head>/, head + "</head>");
  swap(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>\n${page.body}\n${nav}\n</noscript>`);
  return html;
}

async function main() {
  const template = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
  const sitemap = fs.readFileSync(path.join(BUILD, "sitemap.xml"), "utf8");
  const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1].trim()).pathname);
  const pages = [];
  for (const route of routes) {
    try { pages.push(await render(route, template)); }
    catch (e) { console.warn(`[static-pages] ATTENZIONE ${route}: ${e.message}`); }
  }
  const nav = "<ul>\n" + pages.map((p) => `<li><a href="${p.route}">${esc(p.title)}</a></li>`).join("\n") + "\n</ul>";
  let done = 0;
  for (const page of pages) {
    try {
      const html = buildHtml(template, page, nav);
      const dir = path.join(BUILD, page.route);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "index.html"), html);
      done++;
    } catch (e) { console.warn(`[static-pages] ATTENZIONE ${page.route}: ${e.message}`); }
  }
  console.log(`[static-pages] ${done}/${routes.length} pagine create`);
}

main().catch((e) => console.warn("[static-pages] ATTENZIONE, pagine statiche non create: " + e.message)).then(() => process.exit(0));
