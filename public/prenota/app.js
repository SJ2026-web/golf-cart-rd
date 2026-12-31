// Prenotazione della manutenzione da parte del cliente. Il codice personale sta dopo il # del link:
// non viene mai inviato nell'indirizzo, solo alla funzione che lo controlla.
(() => {
const URL_AG = "https://ugvkztcnbubufhdigkaa.supabase.co/functions/v1/agenda", WA = "https://wa.me/18494100261?text=";
const LL = [["en", "English", "en-US"], ["es", "Español", "es-DO"], ["it", "Italiano", "it-IT"], ["fr", "Français", "fr-FR"], ["pl", "Polski", "pl-PL"], ["ru", "Русский", "ru-RU"]];
const X = {
  titolo: ["Book your maintenance", "Reserva tu mantenimiento", "Prenota la tua manutenzione", "Réservez votre entretien", "Zarezerwuj serwis", "Запишитесь на обслуживание"],
  entra: ["Enter the email you use with TAAAC Solutions: we will send you your personal link.", "Escribe el email que usas con TAAAC Solutions: te enviaremos tu enlace personal.", "Scrivi l'email che usi con TAAAC Solutions: ti mandiamo il tuo link personale.", "Indiquez l'e-mail que vous utilisez avec TAAAC Solutions : nous vous enverrons votre lien personnel.", "Wpisz e-mail, którego używasz w TAAAC Solutions: wyślemy Ci osobisty link.", "Введите email, который вы используете в TAAAC Solutions: мы отправим вам персональную ссылку."],
  invia: ["Send me the link", "Enviarme el enlace", "Mandami il link", "Envoyez-moi le lien", "Wyślij mi link", "Отправить ссылку"],
  mandata: ["If this email has an active maintenance plan, the link will arrive in a few minutes. Check your spam folder too.", "Si este email tiene un plan de mantenimiento activo, el enlace llegará en unos minutos. Revisa también el correo no deseado.", "Se questa email ha un abbonamento attivo, il link arriva tra pochi minuti. Controlla anche lo spam.", "Si cet e-mail a une formule d'entretien active, le lien arrivera dans quelques minutes. Vérifiez aussi vos spams.", "Jeśli ten e-mail ma aktywny plan serwisowy, link dotrze w ciągu kilku minut. Sprawdź też spam.", "Если для этого email есть активный план обслуживания, ссылка придёт через несколько минут. Проверьте также спам."],
  ciao: ["Hello {n}", "Hola {n}", "Ciao {n}", "Bonjour {n}", "Cześć {n}", "Здравствуйте, {n}"],
  piano: ["Maintenance done: {a} of {b}. Your plan is valid until {d}.", "Mantenimientos realizados: {a} de {b}. Tu plan es válido hasta el {d}.", "Manutenzioni fatte: {a} di {b}. Il tuo abbonamento vale fino al {d}.", "Entretiens effectués : {a} sur {b}. Votre formule est valable jusqu'au {d}.", "Wykonane serwisy: {a} z {b}. Twój plan jest ważny do {d}.", "Выполнено обслуживаний: {a} из {b}. Ваш план действует до {d}."],
  pending: ["Waiting for confirmation", "Pendiente de confirmación", "In attesa di conferma", "En attente de confirmation", "Czeka na potwierdzenie", "Ожидает подтверждения"],
  booked: ["Confirmed", "Confirmada", "Confermato", "Confirmé", "Potwierdzona", "Подтверждено"],
  maint: ["Golf cart maintenance", "Mantenimiento del golf cart", "Manutenzione golf cart", "Entretien du golf cart", "Serwis golf carta", "Обслуживание гольф-кара"],
  delivery: ["Assembly and delivery", "Montaje y entrega", "Montaggio e consegna", "Montage et livraison", "Montaż i dostawa", "Сборка и доставка"],
  tutto: ["All day", "Todo el día", "Tutto il giorno", "Toute la journée", "Cały dzień", "Весь день"],
  annulla: ["Cancel the appointment", "Anular la cita", "Annulla l'appuntamento", "Annuler le rendez-vous", "Odwołaj wizytę", "Отменить запись"],
  sicuro: ["Yes, cancel it", "Sí, anularla", "Sì, annullalo", "Oui, l'annuler", "Tak, odwołaj", "Да, отменить"],
  tieni: ["Keep it", "Mantenerla", "Tienilo", "Le garder", "Zostaw", "Оставить"],
  ore24: ["You can cancel up to 24 hours before.", "Puedes anular hasta 24 horas antes.", "Puoi annullare fino a 24 ore prima.", "Vous pouvez annuler jusqu'à 24 heures avant.", "Możesz odwołać do 24 godzin przed.", "Отменить можно не позднее чем за 24 часа."],
  dove: ["Where is the golf cart?", "¿Dónde está el golf cart?", "Dove si trova il golf cart?", "Où se trouve le golf cart ?", "Gdzie jest golf cart?", "Где находится гольф-кар?"],
  zona: ["Area", "Zona", "Zona", "Zone", "Okolica", "Район"],
  scegli: ["Choose", "Elige", "Scegli", "Choisir", "Wybierz", "Выберите"],
  altra: ["Another area", "Otra zona", "Un'altra zona", "Une autre zone", "Inna okolica", "Другой район"],
  quale: ["Which area?", "¿Qué zona?", "Quale zona?", "Quelle zone ?", "Jaka okolica?", "Какой район?"],
  indirizzo: ["Address, villa or hotel", "Dirección, villa u hotel", "Indirizzo, villa o hotel", "Adresse, villa ou hôtel", "Adres, willa lub hotel", "Адрес, вилла или отель"],
  giorno: ["Choose the day", "Elige el día", "Scegli il giorno", "Choisissez le jour", "Wybierz dzień", "Выберите день"],
  ora: ["Choose the time", "Elige la hora", "Scegli l'orario", "Choisissez l'heure", "Wybierz godzinę", "Выберите время"],
  prima: ["Choose the area first to see the free days.", "Elige primero la zona para ver los días libres.", "Scegli prima la zona per vedere i giorni liberi.", "Choisissez d'abord la zone pour voir les jours libres.", "Najpierw wybierz okolicę, aby zobaczyć wolne dni.", "Сначала выберите район, чтобы увидеть свободные дни."],
  vuoto: ["No free days this month.", "No hay días libres este mes.", "Nessun giorno libero in questo mese.", "Aucun jour libre ce mois-ci.", "Brak wolnych dni w tym miesiącu.", "В этом месяце нет свободных дней."],
  note: ["Notes (optional)", "Notas (opcional)", "Note (facoltative)", "Notes (facultatif)", "Uwagi (opcjonalnie)", "Примечания (необязательно)"],
  prenota: ["Request this time", "Solicitar este horario", "Richiedi questo orario", "Demander cet horaire", "Poproś o ten termin", "Запросить это время"],
  attendi: ["Please wait...", "Espera...", "Attendi...", "Patientez...", "Proszę czekać...", "Подождите..."],
  fatto: ["Request sent. The time is reserved for you and we will confirm it shortly.", "Solicitud enviada. El horario queda reservado para ti y te lo confirmaremos en breve.", "Richiesta inviata. L'orario è riservato per te e te lo confermiamo a breve.", "Demande envoyée. L'horaire vous est réservé et nous vous le confirmerons rapidement.", "Wysłano. Termin jest dla Ciebie zarezerwowany i wkrótce go potwierdzimy.", "Запрос отправлен. Время закреплено за вами, скоро мы его подтвердим."],
  finite: ["You have used all the visits in your plan. Write to us to renew it.", "Has usado todas las visitas de tu plan. Escríbenos para renovarlo.", "Hai usato tutte le visite del tuo abbonamento. Scrivici per rinnovarlo.", "Vous avez utilisé toutes les visites de votre formule. Écrivez-nous pour la renouveler.", "Wykorzystano wszystkie wizyty z planu. Napisz do nas, aby go odnowić.", "Вы использовали все визиты по плану. Напишите нам, чтобы продлить его."],
  niente: ["There is no active maintenance plan at the moment. Write to us to activate it.", "Ahora no hay un plan de mantenimiento activo. Escríbenos para activarlo.", "Al momento non c'è un abbonamento attivo. Scrivici per attivarlo.", "Aucune formule d'entretien active pour le moment. Écrivez-nous pour l'activer.", "Obecnie brak aktywnego planu serwisowego. Napisz do nas, aby go aktywować.", "Сейчас нет активного плана обслуживания. Напишите нам, чтобы его подключить."],
  wa: ["Write to us on WhatsApp", "Escríbenos por WhatsApp", "Scrivici su WhatsApp", "Écrivez-nous sur WhatsApp", "Napisz do nas na WhatsApp", "Напишите нам в WhatsApp"],
  msg: ["Hello, I would like to book my golf cart maintenance.", "Hola, quisiera reservar el mantenimiento de mi golf cart.", "Ciao, vorrei prenotare la manutenzione del mio golf cart.", "Bonjour, je voudrais réserver l'entretien de mon golf cart.", "Dzień dobry, chcę zarezerwować serwis golf carta.", "Здравствуйте, хочу записаться на обслуживание гольф-кара."],
  eLink: ["This link is not valid. Ask for a new one with your email.", "Este enlace no es válido. Pide uno nuevo con tu email.", "Questo link non è valido. Chiedine uno nuovo con la tua email.", "Ce lien n'est pas valide. Demandez-en un nouveau avec votre e-mail.", "Ten link jest nieprawidłowy. Poproś o nowy, podając e-mail.", "Эта ссылка недействительна. Запросите новую по email."],
  ePreso: ["This time has just been taken. Choose another one.", "Este horario acaba de ocuparse. Elige otro.", "Questo orario è appena stato preso. Scegline un altro.", "Cet horaire vient d'être pris. Choisissez-en un autre.", "Ten termin właśnie został zajęty. Wybierz inny.", "Это время только что заняли. Выберите другое."],
  eTardi: ["Less than 24 hours left: write to us on WhatsApp.", "Faltan menos de 24 horas: escríbenos por WhatsApp.", "Mancano meno di 24 ore: scrivici su WhatsApp.", "Il reste moins de 24 heures : écrivez-nous sur WhatsApp.", "Zostało mniej niż 24 godziny: napisz na WhatsApp.", "Осталось меньше 24 часов: напишите нам в WhatsApp."],
  eDati: ["Check the fields and try again.", "Revisa los campos e inténtalo de nuevo.", "Controlla i campi e riprova.", "Vérifiez les champs et réessayez.", "Sprawdź pola i spróbuj ponownie.", "Проверьте поля и попробуйте снова."],
  errore: ["This is not available right now. Try again shortly or write to us on WhatsApp.", "Ahora no está disponible. Inténtalo en unos minutos o escríbenos por WhatsApp.", "In questo momento non è disponibile. Riprova tra poco o scrivici su WhatsApp.", "Indisponible pour le moment. Réessayez bientôt ou écrivez-nous sur WhatsApp.", "Chwilowo niedostępne. Spróbuj za chwilę lub napisz na WhatsApp.", "Сейчас недоступно. Попробуйте позже или напишите нам в WhatsApp."],
};
const $ = i => document.getElementById(i), O = window.Orari;
const E = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const k = (location.hash.match(/^#([0-9a-f]{64})$/) || [])[1];
const nota = l => LL.findIndex(x => x[0] === l);
let li = [new URLSearchParams(location.search).get("l"), ...(navigator.languages || [])].map(l => nota(String(l || "").slice(0, 2))).find(i => i >= 0) ?? 1;
const t = (c, o = {}) => X[c][li].replace(/\{(\w)\}/g, (_, x) => o[x]);
const data = (d, o = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => new Date(d + "T12:00:00Z").toLocaleDateString(LL[li][2], { ...o, timeZone: "UTC" });
// D: dati del cliente; F: ciò che ha scelto nel modulo
let D = null, F = { zona: "", altra: "", indirizzo: "", note: "", giorno: "", scelta: null }, L = null, vista = null, avviso = "", err = "", chiede = "", occupato = false, mandata = false;

const chiama = async (azione, p = {}) => {
  let r, j;
  try { r = await fetch(URL_AG, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ azione, k, lingua: LL[li][0], ...p }) }); j = await r.json(); } catch (e) { throw "errore"; }
  if (!j.ok) throw { link: "eLink", slot_taken: "ePreso", slot_blocked: "ePreso", too_late: "eTardi", validation: "eDati", dati: "eDati" }[j.codice] || "errore";
  return j;
};
const wa = () => `<a class="b" href="${WA + encodeURIComponent(t("msg"))}" target="_blank" rel="noopener noreferrer">${t("wa")}</a>`;
const luogo = () => (F.zona === "*" ? F.altra : F.zona).trim();
const nGolf = () => D.piano.golfCart;
const libero = d => O.feriale(d) && d > L.today && d >= L.inicio && d <= L.fin && d <= D.piano.scade && !L.blocked.includes(d) ? O.scelte(nGolf(), L.taken[d]) : [];

const calendario = () => {
  if (!L) return `<p class="m">${t("prima")}</p>`;
  const [a, m] = vista, celle = O.mese(a, m), sett = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(LL[li][2], { weekday: "short", timeZone: "UTC" }));
  const min = L.inicio > L.today ? L.inicio : L.today, max = L.fin < D.piano.scade ? L.fin : D.piano.scade, ym = a + "-" + String(m + 1).padStart(2, "0"), sc = F.giorno ? libero(F.giorno) : [];
  return `<h2>${t("giorno")}</h2><div class="testa"><button type="button" data-m="-1" aria-label="←" ${ym <= min.slice(0, 7) ? "disabled" : ""}>‹</button><b>${E(data(ym + "-15", { month: "long", year: "numeric" }))}</b><button type="button" data-m="1" aria-label="→" ${ym >= max.slice(0, 7) ? "disabled" : ""}>›</button></div>
  <div class="mese">${sett.map(s => `<i>${E(s)}</i>`).join("")}${celle.map(d => d ? `<button type="button" data-g="${d}" aria-label="${E(data(d))}" aria-pressed="${d === F.giorno}" ${libero(d).length ? "" : "disabled"}>${+d.slice(8)}</button>` : "<span></span>").join("")}</div>
  ${celle.some(d => d && libero(d).length) ? "" : `<p class="m">${t("vuoto")}</p>`}
  ${sc.length ? `<h2>${t("ora")}</h2><p class="m">${E(data(F.giorno))}</p><div class="ore">${sc.map((c, i) => `<button type="button" data-o="${i}" aria-pressed="${String(F.scelta) === String(c)}">${O.ora(c)}</button>`).join("")}</div>` : ""}`;
};
const scheda = a => `<section><span class="st ${a.stato === "booked" ? "ok" : ""}">${t(a.stato)}</span><p class="g">${E(data(a.giorno))}<br>${a.tipo === "delivery" ? t("tutto") : O.ora(a.slots.map(s => s.i))}</p><p class="m">${t(a.tipo)}<br>${E(a.indirizzo)}, ${E(a.luogo)}</p>
  ${a.tipo === "delivery" ? "" : chiede === a.id ? `<div class="due"><button data-si="${E(a.id)}">${t("sicuro")}</button><button class="pri" data-no>${t("tieni")}</button></div>` : `<p class="m">${t("ore24")}</p><button data-dis="${E(a.id)}">${t("annulla")}</button>`}</section>`;
const modulo = () => `<form id="f"><section><h2>${t("dove")}</h2><label>${t("zona")}<select id="zona" required><option value="">${t("scegli")}</option>${D.luoghi.map(x => `<option ${F.zona === x ? "selected" : ""}>${E(x)}</option>`).join("")}<option value="*" ${F.zona === "*" ? "selected" : ""}>${t("altra")}</option></select></label>
  ${F.zona === "*" ? `<label>${t("quale")}<input id="altra" maxlength="80" required value="${E(F.altra)}"></label>` : ""}<label style="margin:0">${t("indirizzo")}<input id="indirizzo" maxlength="160" minlength="3" autocomplete="street-address" required value="${E(F.indirizzo)}"></label></section>
  <section id="cal">${calendario()}</section><section><label>${t("note")}<textarea id="note" rows="2" maxlength="1000">${E(F.note)}</textarea></label><p class="e" role="alert">${err ? t(err) : ""}</p><button class="pri" id="ok" ${F.scelta && !occupato ? "" : "disabled"}>${t(occupato ? "attendi" : "prenota")}</button></section></form>`;

const disegna = () => {
  document.documentElement.lang = LL[li][0]; document.title = t("titolo") + " | TAAAC Solutions";
  $("lingua").innerHTML = LL.map((x, i) => `<option value="${i}" ${i === li ? "selected" : ""}>${x[1]}</option>`).join("");
  let h = `<h1>${t("titolo")}</h1>`;
  if (!k || err === "eLink") h += mandata ? `<section><p style="margin:0">${t("mandata")}</p></section>` : `<section><p>${t(err === "eLink" ? "eLink" : "entra")}</p><form id="le"><label>Email<input id="em" type="email" autocomplete="email" required maxlength="200" value="${E(F.email)}"></label><p class="e" role="alert">${err && err !== "eLink" ? t(err) : ""}</p><button class="pri" ${occupato ? "disabled" : ""}>${t(occupato ? "attendi" : "invia")}</button></form></section><section>${wa()}</section>`;
  else if (!D) h += err ? `<section><p class="e">${t(err)}</p>${wa()}</section>` : `<p class="m">${t("attendi")}</p>`;
  else {
    const p = D.piano;
    h += `<p class="g">${E(t("ciao", { n: D.nome.split(" ")[0] }))}</p>${p ? `<p class="m">${E(t("piano", { a: p.fatte, b: p.visite, d: data(p.scade, { day: "numeric", month: "long", year: "numeric" }).replace(/\.$/, "") }))}</p>` : ""}`;
    if (avviso) h += `<section style="border-color:#7fd6a0"><p style="margin:0">${t(avviso)}</p></section>`;
    h += D.appuntamenti.map(scheda).join("");
    if (D.puoPrenotare) h += modulo();
    else { if (err) h += `<p class="e" role="alert" style="margin-top:14px">${t(err)}</p>`; h += `<section>${!p || !p.valido ? `<p>${t("niente")}</p>` : p.fatte >= p.visite ? `<p>${t("finite")}</p>` : ""}${wa()}</section>`; }
  }
  $("p").innerHTML = h;
};
const calRid = () => { $("cal").innerHTML = calendario(); $("ok").disabled = !F.scelta || occupato; };
const orari = async () => {
  const q = luogo(); L = null; F.giorno = ""; F.scelta = null;
  if (q.length < 2) return calRid();
  $("cal").innerHTML = `<p class="m">${t("attendi")}</p>`;
  try { const r = await chiama("liberi", { luogo: q }); if (q !== luogo()) return; L = r; const s = L.inicio > L.today ? L.inicio : L.today; vista = vista || [+s.slice(0, 4), +s.slice(5, 7) - 1]; calRid(); }
  catch (e) { $("cal").innerHTML = `<p class="e">${t(e)}</p>`; }
};
const carica = async () => { D = await chiama("stato"); if (!F.indirizzo) { F.indirizzo = D.indirizzo; if (D.zona) { F.zona = D.luoghi.includes(D.zona) ? D.zona : "*"; F.altra = F.zona === "*" ? D.zona : ""; } } disegna(); if (D.puoPrenotare && luogo()) await orari(); };
const tenta = async fn => { if (occupato) return; occupato = true; err = ""; avviso = ""; disegna(); try { await fn(); } catch (e) { err = typeof e === "string" ? e : "errore"; } finally { occupato = false; } disegna(); if (D?.puoPrenotare && !L && luogo()) orari(); };

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.m) { const [a, m] = vista, d = new Date(Date.UTC(a, m + +b.dataset.m, 1)); vista = [d.getUTCFullYear(), d.getUTCMonth()]; return calRid(); }
  if (b.dataset.g) { F.giorno = b.dataset.g; F.scelta = null; calRid(); return $("cal").querySelector(".ore")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  if (b.dataset.o) { F.scelta = libero(F.giorno)[+b.dataset.o]; return calRid(); }
  if (b.dataset.dis) { chiede = b.dataset.dis; return disegna(); }
  if ("no" in b.dataset) { chiede = ""; return disegna(); }
  if (b.dataset.si) tenta(async () => { await chiama("disdici", { id: b.dataset.si }); chiede = ""; L = null; D = await chiama("stato"); });
});
let tm;
document.addEventListener("input", e => {
  const c = e.target.id; if (c === "em") F.email = e.target.value; else if (c in F) F[c] = e.target.value;
  if (c === "zona") { disegna(); if (F.zona === "*") $("altra").focus(); orari(); }
  if (c === "altra") { clearTimeout(tm); tm = setTimeout(orari, 600); }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "le") return tenta(async () => { await chiama("link", { email: F.email }); mandata = true; err = ""; });
  if (!F.scelta) return;
  tenta(async () => {
    try { await chiama("prenota", { luogo: luogo(), indirizzo: F.indirizzo, note: F.note, slots: F.scelta.map(i => ({ d: F.giorno, i })) }); }
    catch (x) { if (x === "ePreso") { L = null; F.giorno = ""; F.scelta = null; } throw x; }
    F.note = ""; F.giorno = ""; F.scelta = null; L = null; avviso = "fatto"; D = await chiama("stato"); scrollTo(0, 0);
  });
});
$("lingua").addEventListener("change", e => { li = +e.target.value; disegna(); });
window.addEventListener("hashchange", () => location.reload());
disegna();
if (k) carica().catch(e => { err = typeof e === "string" ? e : "errore"; disegna(); });
})();
