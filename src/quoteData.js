// Dati del preventivo: voci di prezzo e testi nella lingua del cliente.
// Il totale resta quello di totalPrice() in App.js: qui si elencano solo le voci che lo compongono,
// e quoteLines() controlla che la loro somma sia identica prima di permettere il preventivo.
export const LANGS = ["en","es","it","fr","pl","ru"];
export const QUOTE_DAYS = 30;
export const FOLLOW_UP_DAYS = 7;

// Da 6 posti in su il supplemento non è a listino: il prezzo si dà su richiesta.
export const isOnRequest = (cfg, SEAT_PRICE_EXTRA) =>
  !!(cfg.model && cfg.seats && (!SEAT_PRICE_EXTRA[cfg.model] || SEAT_PRICE_EXTRA[cfg.model][cfg.seats] === undefined));

const tri = (o) => ({ en: o.en, es: o.es, it: o.it });

// Voci: { label:{en,es,it} , price, kind }. Le voci a 0 sono incluse nel prezzo.
export function quoteLines(cfg, D, total) {
  const { model, SEAT_PRICE_EXTRA, TIRE_PRICE_EXTRA, BATTERIES, MOTORS, SEAT_TYPES, TIRES, STEERING, WINDSHIELDS, OPTIONAL_ITEMS, motorPrice, batteryPrice, seatTypePrice } = D;
  const by = (arr, id) => arr.find(x => x.id === id);
  const std = ["B","C","D"].includes(cfg.model);
  const out = [];
  const add = (kind, o, price) => { if (o) out.push({ kind, label: tri(o), price: Number(price) || 0 }); };
  add("base", { en: "", es: "", it: "" }, model.price);
  add("seats", { en: "", es: "", it: "" }, (SEAT_PRICE_EXTRA[cfg.model] || {})[cfg.seats]);
  add("seatType", by(SEAT_TYPES, cfg.seatType), cfg.seatType === "sport" && std ? 0 : seatTypePrice(cfg.model, cfg.seatType));
  const sw = by(STEERING, cfg.steering);
  add("steering", sw, sw && !(cfg.steering === "sport" && std) ? sw.price : 0);
  const ws = by(WINDSHIELDS, cfg.windshield);
  add("windshield", ws, ws && ws.price);
  add("tire", by(TIRES, cfg.tire), (TIRE_PRICE_EXTRA[cfg.model] || {})[cfg.tire]);
  add("motor", by(MOTORS, cfg.motor), cfg.motor ? motorPrice(cfg.model, cfg.seats, cfg.motor) : 0);
  add("battery", by(BATTERIES, cfg.battery), cfg.battery ? batteryPrice(cfg.seats, cfg.battery) : 0);
  (cfg.optionals || []).forEach(id => { const o = by(OPTIONAL_ITEMS, id); add("option", o, o && o.price); });
  const sum = out.reduce((s, r) => s + r.price, 0);
  if (sum !== total) throw new Error("Preventivo: somma voci " + sum + " diversa dal totale " + total);
  return out;
}

const pad = (n) => String(n).padStart(2, "0");
export const quoteNumber = (d = new Date()) => {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const r = new Uint32Array(5);
  if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(r);
  else for (let i = 0; i < 5; i++) r[i] = Math.floor(Math.random() * 1e9);
  return "TS-" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + Array.from(r, n => A[n % A.length]).join("");
};
export const plusDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const fmtDate = (d) => pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
export const usd = (n) => "$" + Number(n).toLocaleString("en-US");

// Testi del PDF e del modulo: en, es, it, fr, pl, ru
const X = {
  number: ["Quote no.","Cotización n.º","Preventivo n.","Devis n°","Oferta nr","Предложение №"],
  date: ["Date","Fecha","Data","Date","Data","Дата"],
  valid: ["Valid until","Válida hasta","Valido fino al","Valable jusqu'au","Ważna do","Действует до"],
  preparedFor: ["Prepared for","Preparada para","Preparato per","Préparé pour","Przygotowano dla","Подготовлено для"],
  photo: ["Indicative photo: it may show accessories not included.","Foto ilustrativa: puede mostrar accesorios no incluidos.","Foto indicativa: può mostrare accessori non inclusi.","Photo indicative : elle peut montrer des accessoires non inclus.","Zdjęcie poglądowe: może pokazywać akcesoria spoza oferty.","Фото для примера: на нём могут быть аксессуары, не входящие в комплект."],
  model: ["Model","Modelo","Modello","Modèle","Model","Модель"],
  seats: ["Seats","Plazas","Posti","Places","Miejsca","Места"],
  body: ["Body color","Carrocería","Carrozzeria","Carrosserie","Nadwozie","Кузов"],
  seat: ["Seat","Asientos","Sedili","Sièges","Siedzenia","Сиденья"],
  tires: ["Tires","Neumáticos","Pneumatici","Pneus","Opony","Шины"],
  steering: ["Steering","Volante","Volante","Volant","Kierownica","Руль"],
  windshield: ["Windshield","Parabrisas","Parabrezza","Pare-brise","Szyba","Лобовое стекло"],
  motor: ["Motor","Motor","Motore","Moteur","Silnik","Двигатель"],
  battery: ["Battery","Batería","Batteria","Batterie","Akumulator","Батарея"],
  speed: ["Speed","Velocidad","Velocità","Vitesse","Prędkość","Скорость"],
  range: ["Range","Autonomía","Autonomia","Autonomie","Zasięg","Запас хода"],
  rangeV: ["with solar panel","con panel solar","con pannello solare","avec panneau solaire","z panelem słonecznym","с солнечной панелью"],
  slope: ["Max slope","Pendiente","Pendenza","Pente","Nachylenie","Уклон"],
  detail: ["Price details","Detalle de precios","Dettaglio prezzi","Détail des prix","Szczegóły ceny","Детали цены"],
  inUsd: ["Amounts in USD","Importes en USD","Importi in USD","Montants en USD","Kwoty w USD","Суммы в USD"],
  base: ["base price","precio base","prezzo base","prix de base","cena podstawowa","базовая цена"],
  included: ["Included","Incluido","Incluso","Inclus","W cenie","Включено"],
  onRequest: ["Price on request","Precio bajo solicitud","Prezzo su richiesta","Prix sur demande","Cena na zapytanie","Цена по запросу"],
  onReqShort: ["On request","Bajo solicitud","Su richiesta","Sur demande","Na zapytanie","По запросу"],
  onReqNote: ["For this number of seats our team calculates the final price and contacts you.","Para este número de plazas nuestro equipo calcula el precio final y te contacta.","Per questo numero di posti il nostro team calcola il prezzo finale e ti contatta.","Pour ce nombre de places, notre équipe calcule le prix final et vous contacte.","Dla tej liczby miejsc nasz zespół obliczy cenę końcową i skontaktuje się z Tobą.","Для такого количества мест наша команда рассчитает итоговую цену и свяжется с вами."],
  total: ["TOTAL","TOTAL","TOTALE","TOTAL","RAZEM","ИТОГО"],
  payment: ["Payment","Pago","Pagamento","Paiement","Płatność","Оплата"],
  payV: ["50% on order ({a}) and 50% on delivery ({b}).","50% al ordenar ({a}) y 50% a la entrega ({b}).","50% all'ordine ({a}) e 50% alla consegna ({b}).","50 % à la commande ({a}) et 50 % à la livraison ({b}).","50% przy zamówieniu ({a}) i 50% przy dostawie ({b}).","50% при заказе ({a}) и 50% при доставке ({b})."],
  payReq: ["50% on order and 50% on delivery.","50% al ordenar y 50% a la entrega.","50% all'ordine e 50% alla consegna.","50 % à la commande et 50 % à la livraison.","50% przy zamówieniu i 50% przy dostawie.","50% при заказе и 50% при доставке."],
  delivery: ["Delivery","Entrega","Consegna","Livraison","Dostawa","Доставка"],
  delV: ["Included in Bayahibe and Dominicus. We also deliver to the rest of the country: the cost is paid by the customer and confirmed before the order.","Incluida en Bayahibe y Dominicus. También entregamos en el resto del país: el costo corre a cargo del cliente y se confirma antes de la orden.","Inclusa a Bayahibe e Dominicus. Consegniamo anche nel resto del paese: il costo è a carico del cliente e viene confermato prima dell'ordine.","Incluse à Bayahibe et Dominicus. Nous livrons aussi dans le reste du pays : le coût est à la charge du client et confirmé avant la commande.","W cenie w Bayahibe i Dominicus. Dostarczamy też do reszty kraju: koszt pokrywa klient, a kwotę potwierdzamy przed zamówieniem.","Включена в Bayahibe и Dominicus. Мы также доставляем по всей стране: стоимость оплачивает клиент, она подтверждается до заказа."],
  time: ["Timing","Plazo","Tempi","Délai","Termin","Срок"],
  timeV: ["About 60 days from the first payment.","Unos 60 días desde el primer pago.","Circa 60 giorni dal primo pagamento.","Environ 60 jours après le premier paiement.","Około 60 dni od pierwszej płatności.","Около 60 дней после первого платежа."],
  warranty: ["Warranty","Garantía","Garanzia","Garantie","Gwarancja","Гарантия"],
  warV: ["12 months on the vehicle, 5 years on the battery.","12 meses en el vehículo, 5 años en la batería.","12 mesi sul veicolo, 5 anni sulla batteria.","12 mois sur le véhicule, 5 ans sur la batterie.","12 miesięcy na pojazd, 5 lat na akumulator.","12 месяцев на автомобиль, 5 лет на батарею."],
  careSep: ["{p}, not included in the total.","{p}, no incluido en el total.","{p}, non incluso nel totale.","{p}, non inclus dans le total.","{p}, poza sumą całkowitą.","{p}, не входит в итог."],
  noteT: ["Indicative offer, not binding","Oferta indicativa, no vinculante","Offerta indicativa, non vincolante","Offre indicative, sans engagement","Oferta orientacyjna, niewiążąca","Ориентировочное предложение, не является обязательством"],
  noteV: ["This document is not an order or an invoice. Price and availability are confirmed by TAAAC Solutions.","Este documento no es una orden ni una factura. TAAAC Solutions confirma el precio y la disponibilidad.","Questo documento non è un ordine né una fattura. Prezzo e disponibilità vengono confermati da TAAAC Solutions.","Ce document n'est ni une commande ni une facture. Prix et disponibilité sont confirmés par TAAAC Solutions.","Ten dokument nie jest zamówieniem ani fakturą. Cenę i dostępność potwierdza TAAAC Solutions.","Этот документ не является заказом или счётом. Цену и наличие подтверждает TAAAC Solutions."],
};
export const qx = (lang) => { const i = Math.max(0, LANGS.indexOf(lang)); return (k) => X[k][i]; };

// Un nome in caratteri che il font del PDF non ha (arabo, cinese...) uscirebbe vuoto: in quel caso la riga si omette.
const canPrint = (s) => /^[\u0020-\u024F\u0400-\u04FF\u2010-\u2026]*$/.test(s);

// Tutto ciò che serve al PDF, già scritto nella lingua del cliente. tr = funzione t(en,es,it) del sito.
export function buildQuote({ cfg, D, total, lang, tr, customer, careText, number, now }) {
  const x = qx(lang), model = D.model, onReq = isOnRequest(cfg, D.SEAT_PRICE_EXTRA);
  const lines = quoteLines(cfg, D, total);
  const nm = (o) => tr(o.en, o.es, o.it), of = (k) => { const l = lines.find(r => r.kind === k); return l ? nm(l.label) : ""; };
  const price = (p) => p ? usd(p) : x("included");
  const mName = x("model") + " " + cfg.model;
  const main = lines.filter(r => r.kind === "base" || r.kind === "seats" || r.price > 0 || r.kind === "option");
  const free = lines.filter(r => !main.includes(r));
  const seatsText = cfg.seats === "other" ? tr("Other Seats", "Otras plazas", "Altre sedute") : cfg.seats;
  // "Parabrezza: Pieghevole marrone": la categoria rende chiara ogni voce
  const CAT = { tire: "tires", steering: "steering", windshield: "windshield", motor: "motor", battery: "battery" };
  const named = (r) => (CAT[r.kind] ? x(CAT[r.kind]) + ": " : "") + nm(r.label);
  const rows = main.map(r => r.kind === "base" ? [mName + ", " + x("base"), price(r.price)]
    : r.kind === "seats" ? [x("seats") + ": " + seatsText, onReq ? x("onReqShort") : price(r.price)]
    : [named(r), price(r.price)]);
  if (free.length) rows.push([free.map(named).join(" · "), x("included")]);
  const a = Math.round(total * 0.5);
  const cond = [
    [x("payment"), onReq ? x("payReq") : x("payV").replace("{a}", usd(a)).replace("{b}", usd(total - a))],
    [x("delivery"), x("delV")], [x("time"), x("timeV")], [x("warranty"), x("warV")],
  ];
  if (careText) cond.push(["TAAAC Care", x("careSep").replace("{p}", careText)]);
  const sp = model.specs.en, when = now || new Date();
  return {
    number, onReq, rows, cond, fileName: "TAAAC-" + number + ".pdf",
    head: [[x("number"), number], [x("date"), fmtDate(when)], [x("valid"), fmtDate(plusDays(when, QUOTE_DAYS))]],
    prepared: customer && canPrint(customer) ? x("preparedFor") + ": " + customer : "",
    title: mName + " · " + model.tag, cartName: canPrint(cfg.cartName || "") ? (cfg.cartName || "").trim() : "", photoNote: x("photo"),
    specs: [
      [x("seats"), seatsText],
      [x("body"), nm(cfg.bodyColor) + " (" + cfg.bodyColor.code + ")", cfg.bodyColor.hex],
      [x("seat"), of("seatType") + ", " + nm(cfg.seatColor).toLowerCase(), cfg.seatColor.hex],
      [x("tires"), of("tire")], [x("steering"), of("steering")], [x("windshield"), of("windshield")],
      [x("motor"), of("motor")], [x("battery"), of("battery").split("—")[0].trim()],
      [x("speed"), sp.Speed], [x("range"), sp.Range + " " + x("rangeV")], [x("slope"), sp.Slope],
    ],
    detail: x("detail"), inUsd: x("inUsd"), totalLabel: x("total"), total: onReq ? x("onRequest") : usd(total) + " USD",
    onReqNote: onReq ? x("onReqNote") : "", noteT: x("noteT"), noteV: x("noteV"),
  };
}

// Invio alla gestione TAAAC (scheda "Nuovi"). La funzione sul server controlla e limita le richieste.
export async function sendToManager(body) {
  const r = await fetch("https://ugvkztcnbubufhdigkaa.supabase.co/functions/v1/preventivo", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true,
  });
  if (!r.ok) throw new Error("gestione " + r.status);
}
