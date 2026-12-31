// Crea il preventivo PDF nel telefono del cliente. Caricato solo quando serve (import dinamico da ConfiguratorPage).
import { jsPDF } from "jspdf";

const GOLD = [150,112,30], INK = [28,26,22], MUT = [110,104,94], LINE = [224,216,200], SOFT = [250,247,240];
const L = 16, R = 194, BOTTOM = 284;

const toB64 = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + " " + r.status);
  const b = new Uint8Array(await r.arrayBuffer());
  let s = "";
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
  return btoa(s);
};
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });

// Golf cart nel colore scelto: stessa composizione del riepilogo (foto + maschere moltiplicate), su fondo bianco.
async function paintCart(p) {
  const base = await loadImg(p.photo);
  const W = Math.min(1000, base.naturalWidth), H = Math.round(W * base.naturalHeight / base.naturalWidth);
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
  const out = mk(), x = out.getContext("2d");
  x.drawImage(base, 0, 0, W, H);
  for (const [mask, color] of p.layers) {
    const m = await loadImg(mask), c = mk(), y = c.getContext("2d");
    y.drawImage(m, 0, 0, W, H); y.globalCompositeOperation = "source-in"; y.fillStyle = color; y.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "multiply"; x.drawImage(c, 0, 0);
  }
  const f = mk(), z = f.getContext("2d");
  z.fillStyle = "#fff"; z.fillRect(0, 0, W, H); z.drawImage(out, 0, 0);
  return { data: f.toDataURL("image/jpeg", 0.86), ratio: H / W };
}

let assets;
export function preload() {
  if (!assets) {
    assets = Promise.all([toB64("/quote/montserrat-400.ttf"), toB64("/quote/montserrat-600.ttf"), toB64("/quote/montserrat-800.ttf"), toB64("/quote/logo.jpg")]);
    assets.catch(() => { assets = null; });
  }
  return assets;
}

const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

export async function makeQuotePdf(q, picture) {
  const [f4, f6, f8, logo] = await preload();
  let cart = null;
  try { if (picture) cart = await paintCart(picture); } catch (e) { cart = null; } // senza foto il preventivo resta valido

  const d = new jsPDF({ unit: "mm", format: "a4", compress: true });
  [["400", f4], ["600", f6], ["800", f8]].forEach(([w, f]) => { d.addFileToVFS(w + ".ttf", f); d.addFont(w + ".ttf", "M" + w, "normal"); });
  const font = (sz, w, c) => { d.setFont("M" + w, "normal"); d.setFontSize(sz); d.setTextColor(...c); };
  const T = (s, x, y, sz = 9, w = 400, c = INK, o = {}) => { font(sz, w, c); d.text(s, x, y, o); };
  // riduce il carattere finché il testo sta nella larghezza data
  const fit = (s, x, y, max, sz, w, c, o) => { let z = sz; font(z, w, c); while (z > 5.5 && d.getTextWidth(s) > max) { z -= 0.2; font(z, w, c); } d.text(s, x, y, o || {}); };
  const wrap = (s, max, sz, w) => { font(sz, w, INK); return d.splitTextToSize(s, max); };

  d.addImage("data:image/jpeg;base64," + logo, "JPEG", L, 11, 44.6, 24);
  q.head.forEach(([a, b], i) => { const y = 17 + i * 6.5; T(a, 152, y, 8.3, 400, MUT, { align: "right" }); T(b, R, y, 9, 600, INK, { align: "right" }); });
  d.setDrawColor(201,168,76); d.setLineWidth(0.4); d.line(L, 39.5, R, 39.5);
  T("COTIZACIÓN PERSONALIZADA", L, 50, 17, 800);
  T("DE CARRITO DE GOLF", L, 57.5, 17, 800, GOLD);
  if (q.prepared) fit(q.prepared, R, 57.5, 92, 9, 600, MUT, { align: "right" });

  d.setDrawColor(...LINE); d.setFillColor(255,255,255); d.setLineWidth(0.3); d.roundedRect(L, 63, 84, 74, 3, 3, "FD");
  if (cart) {
    const w = Math.min(76, 64 / cart.ratio), h = w * cart.ratio;
    d.addImage(cart.data, "JPEG", L + 42 - w / 2, 65 + (64 - h) / 2, w, h);
    fit(q.photoNote, L + 42, 133.8, 78, 6.6, 400, MUT, { align: "center" });
  }
  T(q.title, 106, 69, 15, 800);
  if (q.cartName) fit("“" + q.cartName + "”", 106, 75.3, 88, 9.5, 600, GOLD);
  q.specs.forEach(([a, b, c], i) => {
    const y = 82.5 + i * 5.2; let x = 133;
    fit(a, 106, y, 26, 8.3, 400, MUT);
    if (c) { d.setFillColor(...rgb(c)); d.setDrawColor(170,165,155); d.setLineWidth(0.1); d.circle(134.4, y - 1.05, 1.35, "FD"); x = 137.5; }
    fit(b, x, y, R - x, 8.3, 600, INK);
    if (i < q.specs.length - 1) { d.setDrawColor(...LINE); d.setLineWidth(0.15); d.line(106, y + 1.7, R, y + 1.7); }
  });

  let y = 147;
  const space = (h) => { if (y + h > BOTTOM) { d.addPage(); y = 20; } };
  T(q.detail, L, y, 12, 800); T(q.inUsd, R, y, 8, 400, MUT, { align: "right" }); y += 3.5;
  q.rows.forEach(([a, p], i) => {
    const w = i ? 400 : 600, ls = wrap(a, 128, 8.8, w), h = 2.8 + ls.length * 3.8;
    space(h);
    if (i % 2 === 0) { d.setFillColor(...SOFT); d.rect(L, y, R - L, h, "F"); }
    T(ls, L + 3, y + 4.5, 8.8, w, INK, { lineHeightFactor: 1.22 });
    T(p, R - 3, y + 4.5, 8.8, 600, p[0] === "$" ? INK : GOLD, { align: "right" }); y += h;
  });
  space(22); y += 2;
  d.setDrawColor(...INK); d.setLineWidth(0.5); d.line(L, y, R, y);
  T(q.totalLabel, L + 3, y + 8.6, 12, 800); fit(q.total, R - 3, y + 9, 120, 17, 800, INK, { align: "right" });
  d.line(L, y + 13.5, R, y + 13.5); y += 20;
  const blocks = (q.onReqNote ? [["", q.onReqNote]] : []).concat(q.cond);
  blocks.forEach(([a, b]) => {
    const x = a ? L + 27 : L, ls = wrap(b, R - x, 8.3, 400), h = ls.length * 4 + 1.5;
    space(h); if (a) fit(a, L, y, 25, 8.3, 600, GOLD); T(ls, x, y, 8.3, 400, INK, { lineHeightFactor: 1.35 }); y += h;
  });
  const nl = wrap(q.noteV, R - L - 8, 7.9, 400), nh = 10 + nl.length * 3.8;
  space(nh);
  d.setDrawColor(201,168,76); d.setFillColor(...SOFT); d.setLineWidth(0.35); d.roundedRect(L, y, R - L, nh, 2, 2, "FD");
  T(q.noteT, L + 4, y + 5.4, 8.8, 800); T(nl, L + 4, y + 10.4, 7.9, 400, MUT, { lineHeightFactor: 1.3 });
  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i++) { d.setPage(i); T(q.number + (n > 1 ? "  ·  " + i + "/" + n : ""), L, 291.5, 7, 400, MUT); T("www.taaac.solutions", R, 291.5, 7.5, 600, GOLD, { align: "right" }); }
  d.setProperties({ title: "Cotización " + q.number, author: "TAAAC Solutions", creator: "TAAAC Solutions" });
  return d.output("blob");
}
