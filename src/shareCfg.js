// Link condivisibile della configurazione: /configurator?c=<codice>
// Contiene solo le scelte del golf cart (mai i dati personali del cliente).
const toB64Url = (str) => btoa(unescape(encodeURIComponent(str))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64Url = (b64) => decodeURIComponent(escape(atob(b64.replace(/-/g, "+").replace(/_/g, "/"))));

export function encodeCfg(cfg) {
  const o = {
    v: 1, m: cfg.model, s: cfg.seats, n: (cfg.cartName || "").slice(0, 40),
    b: cfg.bodyColor && cfg.bodyColor.code, c: cfg.seatColor && cfg.seatColor.id,
    ba: cfg.battery, mo: cfg.motor, st: cfg.seatType, t: cfg.tire, sw: cfg.steering, w: cfg.windshield,
    o: cfg.optionals || [],
  };
  return toB64Url(JSON.stringify(o));
}

export function shareUrlFor(cfg) {
  return window.location.origin + "/configurator?c=" + encodeCfg(cfg);
}

// Restituisce le scelte valide da applicare alla configurazione, oppure null se il codice non è valido.
export function decodeCfg(code, L) {
  try {
    const o = JSON.parse(fromB64Url(String(code)));
    if (!o || o.v !== 1 || !L.MODELS.some(m => m.id === o.m)) return null;
    const has = (arr, id) => arr.some(x => x.id === id);
    const out = { model: o.m };
    if (typeof o.s === "string" && (has(L.SEATS_OPTIONS, o.s) || /^\d+(\+\d+)?$/.test(o.s))) out.seats = o.s;
    if (typeof o.n === "string") out.cartName = o.n.slice(0, 40);
    const body = L.RAL_COLORS.find(c => c.code === o.b); if (body) out.bodyColor = body;
    const seat = L.SEAT_COLORS.find(c => c.id === o.c); if (seat) out.seatColor = seat;
    if (has(L.BATTERIES, o.ba)) out.battery = o.ba;
    if (has(L.MOTORS, o.mo)) out.motor = o.mo;
    if (has(L.SEAT_TYPES, o.st)) out.seatType = o.st;
    if (has(L.TIRES, o.t)) out.tire = o.t;
    if (has(L.STEERING, o.sw)) out.steering = o.sw;
    if (has(L.WINDSHIELDS, o.w)) out.windshield = o.w;
    if (Array.isArray(o.o)) out.optionals = o.o.filter(id => has(L.OPTIONAL_ITEMS, id));
    return out.seats ? out : null;
  } catch (e) { return null; }
}
