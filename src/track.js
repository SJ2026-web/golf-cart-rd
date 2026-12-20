// Eventi per Google Analytics 4: inviati solo se gtag è caricato (rispetta il consenso cookie già gestito dal sito).
export function track(name, params) {
  try { if (typeof window !== "undefined" && typeof window.gtag === "function") window.gtag("event", name, params || {}); } catch (e) {}
}
