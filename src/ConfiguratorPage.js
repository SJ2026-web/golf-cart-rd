import PropTypes from "prop-types";
import { useState, useRef } from "react";
import { CARE_PLANS } from "./careData";
import { track } from "./track";
import { shareUrlFor } from "./shareCfg";
import { buildQuote, fmtDate, FOLLOW_UP_DAYS, isOnRequest, LANGS, plusDays, quoteLines, quoteNumber, qx, sendToManager, usd } from "./quoteData";

function CustomerForm({onSubmit, totalPrice, model, cfg, lang="en", BATTERIES, MOTORS, SEAT_TYPES, TIRES, STEERING, WINDSHIELDS, OPTIONAL_ITEMS, ru, fr, pl, Img, cartDisplayName, PaintedCart, quoteD}) {
  const t = (en,es,it) => lang==="ru"?ru(en):lang==="fr"?fr(en):lang==="pl"?pl(en):lang==="es"?es:lang==="it"?it:en;
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  // TAAAC Care facoltativo nel riepilogo: piano scelto (null = nessuno) e formula (1 anno / 3 anni)
  const [care, setCare] = useState(null);
  const [careTerm, setCareTerm] = useState("1y");
  const L6 = ["en","es","it","fr","pl","ru"];
  const t6 = (...a) => { const v = a[L6.indexOf(lang)]; return v === undefined ? a[0] : v; };
  const trA = (arr) => t6(...arr);
  const carePlan = CARE_PLANS.find(p => p.id === care) || null;
  const carePrice = carePlan ? (careTerm === "3y" ? carePlan.promo3 : carePlan.price) : 0;
  const careTermLabel = (lng) => careTerm === "3y"
    ? ({en:"3-year plan",es:"plan de 3 años",it:"formula triennale",fr:"formule 3 ans",pl:"plan 3-letni",ru:"трёхлетний план"})[lng]
    : ({en:"annual",es:"anual",it:"annuale",fr:"annuel",pl:"roczny",ru:"годовой"})[lng];
  const [shareMsg, setShareMsg] = useState("");
  const shareConfig = async () => {
    const url = shareUrlFor(cfg);
    const title = cartName + " — TAAAC Solutions";
    const text = t6("Look at the golf cart I configured with TAAAC Solutions:","Mira el golf cart que configuré con TAAAC Solutions:","Guarda il golf cart che ho configurato con TAAAC Solutions:","Regarde le golf cart que j'ai configuré avec TAAAC Solutions :","Zobacz golf cart, który skonfigurowałem w TAAAC Solutions:","Посмотри гольф-кар, который я настроил в TAAAC Solutions:");
    track("config_share", { model: cfg.model, seats: cfg.seats });
    try {
      if (navigator.share) { await navigator.share({ title, text, url }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    try {
      await navigator.clipboard.writeText(url);
      setShareMsg(t6("Link copied! Paste it in WhatsApp or an email.","¡Enlace copiado! Pégalo en WhatsApp o en un email.","Link copiato! Incollalo su WhatsApp o in un'email.","Lien copié ! Collez-le dans WhatsApp ou un e-mail.","Link skopiowany! Wklej go na WhatsApp lub w e-mailu.","Ссылка скопирована! Вставьте её в WhatsApp или письмо."));
    } catch (e) {
      window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank");
    }
  };
  const pickCare = (id) => { const next = care === id ? null : id; setCare(next); if (next) track("care_summary_select", { plan: next, term: careTerm }); };
  // Schema di pagamento: 50% all'ordine, 50% alla consegna (il secondo è per differenza, così la somma è sempre esatta)
  const payment1 = Math.round(totalPrice * 0.50);
  const payment2 = totalPrice - payment1;
  // Preventivo PDF: il modulo si apre dal pulsante; il file resta disponibile dopo l'invio
  const [formOpen, setFormOpen] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [pdf, setPdf] = useState(null); // { url, file, name }
  const [customer, setCustomer] = useState("");
  const numberRef = useRef(null);
  const nomeRef = useRef();
  const telRef = useRef();
  const emailRef = useRef();
  const paeseRef = useRef();
  const noteRef = useRef();
  const trapRef = useRef();
  const x = qx(lang);
  const onReq = isOnRequest(cfg, quoteD.SEAT_PRICE_EXTRA);
  const bat = BATTERIES.find(b=>b.id===cfg.battery);
  const mot = MOTORS.find(m=>m.id===cfg.motor);
  const st = SEAT_TYPES.find(s=>s.id===cfg.seatType);
  const ti = TIRES.find(tire=>tire.id===cfg.tire);
  const sw = STEERING.find(s=>s.id===cfg.steering);
  const ws = WINDSHIELDS.find(w=>w.id===cfg.windshield);
  const cartName = (cfg.cartName && cfg.cartName.trim()) ? cfg.cartName.trim() : "Golf Cart";
  const inp = {width:"100%",background:"#111",border:"1px solid #333",borderRadius:10,padding:"11px 14px",color:"#F5F0E8",fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit"};
  const inpErr = {...inp, border:"1px solid #e05555"};
  const errText = {color:"#e05555",fontSize:11,marginTop:4};
  const validateFields = (nome, tel, email) => {
    const errs = {};
    if(nome.length < 2) errs.nome = t("Required","Obligatorio","Obbligatorio");
    if(tel.replace(/\D/g,"").length < 7) errs.tel = t6("Enter a valid number","Escribe un número válido","Inserisci un numero valido","Saisissez un numéro valide","Wpisz prawidłowy numer","Введите правильный номер");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = t6("Enter a valid email","Escribe un email válido","Inserisci un'email valida","Saisissez un e-mail valide","Wpisz prawidłowy adres e-mail","Введите правильный email");
    return errs;
  };
  const gold = {background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",border:"none",padding:"13px 28px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer"};
  const out = {background:"transparent",color:"#C9A84C",border:"1.5px solid #C9A84C",padding:"11px 24px",borderRadius:12,fontSize:13,fontWeight:600,cursor:"pointer"};

  const opts = cfg.optionals.map(id=>OPTIONAL_ITEMS.find(o=>o.id===id)).filter(Boolean);
  const careLine = carePlan ? carePlan.name+" — "+careTermLabel(L6.includes(lang)?lang:"en")+" $"+carePrice+(careTerm==="3y" ? "" : t6(" / year"," / año"," / anno"," / an"," / rok"," / год")) : "";

  // Pulsante WhatsApp: messaggio già scritto nella lingua del cliente, inviato solo se è lui a premerlo.
  const openWhatsApp = () => {
    const nome = (nomeRef.current?.value || customer || "").trim();
    const waConfigLines = [
      t("CONFIGURATION:","CONFIGURACIÓN:","CONFIGURAZIONE:"),
      t("Model","Modelo","Modello")+": "+cfg.model,
      t("Seats","Plazas","Posti")+": "+cfg.seats,
      t("Body color","Color de carrocería","Colore carrozzeria")+": "+cfg.bodyColor.code+" "+t(cfg.bodyColor.en,cfg.bodyColor.es,cfg.bodyColor.it),
      t("Battery","Batería","Batteria")+": "+(bat?t(bat.en,bat.es,bat.it):""),
      t("Motor","Motor","Motore")+": "+(mot?t(mot.en,mot.es,mot.it):""),
      t("Seat type","Tipo de asiento","Tipo di sedile")+": "+(st?t(st.en,st.es,st.it):""),
      t("Seat color","Color de asiento","Colore sedile")+": "+t(cfg.seatColor.en,cfg.seatColor.es,cfg.seatColor.it),
      t("Tires","Neumáticos","Pneumatici")+": "+(ti?t(ti.en,ti.es,ti.it):""),
      t("Steering","Volante","Sterzo")+": "+(sw?t(sw.en,sw.es,sw.it):""),
      t("Windshield","Parabrisas","Parabrezza")+": "+(ws?t(ws.en,ws.es,ws.it):""),
      "",
      t("OPTIONS:","OPCIONALES:","OPTIONAL:"),
      ...opts.map(o=>"- "+t(o.en,o.es,o.it)+": "+(o.always?t("Included","Incluido","Incluso"):"$"+o.price)),
    ];

    const waMsg = [
      t("Hi, I'd like a personalized quote for","Hola, me gustaría un presupuesto personalizado para","Ciao, vorrei un preventivo personalizzato per")+" \""+cartName+"\".",
      "",
      ...(nome ? [t("Name","Nombre","Nome")+": "+nome, ""] : []),
      ...waConfigLines,
      "",
      t("Total","Total","Totale")+": "+(onReq ? x("onRequest") : "$"+totalPrice.toLocaleString('en-US')),
      ...(carePlan ? ["", "TAAAC Care: "+careLine] : []),
      ...(sent && numberRef.current ? ["", x("number")+" "+numberRef.current] : []),
    ].join("\n");
    track("quote_whatsapp", { model: cfg.model, seats: cfg.seats });
    window.open("https://wa.me/18494100261?text="+encodeURIComponent(waMsg), "_blank");
  };
  const waButton = (
    <button type="button" onClick={openWhatsApp} style={{...out,width:"100%",minHeight:50,color:"#5fd38a",border:"1.5px solid #2f7d4c",display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontWeight:800,letterSpacing:.6,textTransform:"uppercase",boxSizing:"border-box",fontFamily:"inherit"}}>
      <svg viewBox="0 0 32 32" width="16" height="16" style={{verticalAlign:"middle",flexShrink:0}} fill="currentColor" aria-hidden="true"><path d="M16.001 3C9.373 3 4 8.373 4 15c0 2.625.86 5.055 2.312 7.031L4 29l7.157-2.281A11.94 11.94 0 0 0 16.001 27C22.628 27 28 21.627 28 15S22.628 3 16.001 3zm0 2c5.523 0 10 4.477 10 10s-4.477 10-10 10a9.96 9.96 0 0 1-5.086-1.398l-.365-.217-3.789 1.207 1.229-3.693-.239-.38A9.96 9.96 0 0 1 6 15c0-5.523 4.478-10 10.001-10zm-3.61 5.06c-.198 0-.52.074-.792.372-.271.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.075.148.198 2.057 3.278 5.076 4.462 2.516.988 3.028.792 3.575.743.546-.05 1.762-.72 2.01-1.414.247-.694.247-1.29.173-1.414-.074-.124-.271-.198-.568-.347-.297-.148-1.762-.87-2.036-.968-.273-.099-.472-.148-.67.148-.198.297-.767.968-.94 1.166-.173.198-.347.223-.644.074-.297-.148-1.253-.462-2.387-1.472-.883-.788-1.48-1.762-1.653-2.06-.173-.297-.019-.457.13-.605.134-.133.297-.347.446-.52.148-.174.198-.298.297-.496.099-.198.05-.372-.025-.52-.074-.148-.67-1.613-.918-2.208-.242-.583-.487-.504-.67-.513-.173-.008-.371-.01-.57-.01z"/></svg>
      {t6("Contact us on WhatsApp","Contáctanos por WhatsApp","Contattaci su WhatsApp","Contactez-nous sur WhatsApp","Napisz do nas na WhatsApp","Напишите нам в WhatsApp")}
    </button>
  );

  const downloadPdf = (p) => {
    const a = document.createElement("a");
    a.href = p.url; a.download = p.name; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  };
  const canSharePdf = !!(pdf && navigator.canShare && navigator.canShare({ files: [pdf.file] }));
  const sharePdf = async () => { try { await navigator.share({ files: [pdf.file], title: pdf.name }); } catch(e) { /* chiuso dal cliente */ } };
  const openForm = () => {
    setFormOpen(true);
    track("quote_form_open", { model: cfg.model, seats: cfg.seats });
    import("./quotePdf").then(m => m.preload()).catch(() => {}); // prepara i file mentre il cliente scrive
  };

  if(sent) return (
    <div style={{textAlign:"center",padding:"60px 0"}}>
      <div style={{fontSize:56,marginBottom:18}}>✅</div>
      <h2 style={{color:"#C9A84C",fontSize:24,fontWeight:800,marginBottom:12}}>{t("Request Sent!","¡Solicitud Enviada!","Richiesta Inviata!")}</h2>
      <p style={{color:"#aaa",fontSize:14,maxWidth:440,margin:"0 auto 8px",lineHeight:1.7}}>
        {pdf
          ? t6("Your PDF quote has been downloaded.","Tu cotización en PDF se ha descargado.","Il tuo preventivo PDF è stato scaricato.","Votre devis PDF a été téléchargé.","Twoja oferta PDF została pobrana.","Ваше предложение в PDF скачано.")
          : t6("We received your request, but the PDF could not be created on this device. We will send it to you.","Recibimos tu solicitud, pero no se pudo crear el PDF en este dispositivo. Te lo enviaremos.","Abbiamo ricevuto la richiesta, ma su questo dispositivo non è stato possibile creare il PDF. Te lo mandiamo noi.","Nous avons reçu votre demande, mais le PDF n'a pas pu être créé sur cet appareil. Nous vous l'enverrons.","Otrzymaliśmy zapytanie, ale na tym urządzeniu nie udało się utworzyć PDF. Wyślemy go do Ciebie.","Мы получили запрос, но на этом устройстве не удалось создать PDF. Мы отправим его вам.")}
      </p>
      <p style={{color:"#888",fontSize:14,maxWidth:440,margin:"0 auto 24px",lineHeight:1.7}}>
        {t("Our team will contact you within 24 hours.","Le contactaremos en 24 horas.","Ti contatteremo entro 24 ore.")}
      </p>
      <div style={{maxWidth:380,margin:"0 auto",display:"grid",gap:12}}>
        {pdf && <a href={pdf.url} download={pdf.name} style={{...gold,textDecoration:"none",display:"block",boxSizing:"border-box"}}>{t6("Download the PDF again","Descargar el PDF de nuevo","Scarica di nuovo il PDF","Télécharger à nouveau le PDF","Pobierz PDF ponownie","Скачать PDF ещё раз")}</a>}
        {canSharePdf && <button type="button" style={{...out,minHeight:48,fontFamily:"inherit"}} onClick={sharePdf}>{t6("Save or share the PDF","Guardar o compartir el PDF","Salva o condividi il PDF","Enregistrer ou partager le PDF","Zapisz lub udostępnij PDF","Сохранить или отправить PDF")}</button>}
        {waButton}
        <button type="button" style={{...out,minHeight:48,fontFamily:"inherit"}} onClick={()=>onSubmit()}>{t("Home","Inicio","Home")}</button>
      </div>
    </div>
  );

  const handleSend = async (ev) => {
    if(ev) ev.preventDefault();
    if(isSending) return;
    const val = (r) => (r.current?.value || "").trim();
    const nome = val(nomeRef), tel = val(telRef), email = val(emailRef), paese = val(paeseRef), note = val(noteRef);
    const errs = validateFields(nome, tel, email);
    setFieldErrors(errs);
    setSendError(false);
    if(Object.keys(errs).length > 0) { (errs.nome ? nomeRef : errs.tel ? telRef : emailRef).current?.focus(); return; }

    setIsSending(true);
    setCustomer(nome);
    const now = new Date();
    if(!numberRef.current) numberRef.current = quoteNumber(now);
    const number = numberRef.current;
    const link = shareUrlFor(cfg);

    // 1. PDF, creato nel telefono del cliente e scaricato subito
    let made = null;
    try {
      const lng = LANGS.includes(lang) ? lang : "en";
      const q = buildQuote({ cfg, D: quoteD, total: totalPrice, lang: lng, tr: t, customer: nome, careText: careLine, number, now });
      const { makeQuotePdf } = await import("./quotePdf");
      const blob = await makeQuotePdf(q, PaintedCart?.picture ? PaintedCart.picture(cfg) : null);
      const file = new File([blob], q.fileName, { type: "application/pdf" });
      made = { url: URL.createObjectURL(file), file, name: q.fileName };
      setPdf(made);
      downloadPdf(made);
    } catch(e) { console.error("PDF:", e); }

    // 2. Email interna a TAAAC Solutions
    const msg = [
      "NEW GOLF CART QUOTE REQUEST",
      "=====================================",
      "QUOTE NUMBER: "+number+(made ? "" : " (PDF NOT created on the customer's device: please send it)"),
      "RICONTATTARE DAL: "+fmtDate(plusDays(now, FOLLOW_UP_DAYS)),
      "GOLF CART NAME (chosen by customer): "+cartName,
      "",
      "CUSTOMER INFO:",
      "Name: "+nome,
      "WhatsApp: "+tel,
      "Email: "+email,
      "Country: "+(paese||"-"),
      "Notes: "+(note||"-"),
      "Language: "+lang,
      "",
      "CONFIGURATION:",
      "Model: "+cfg.model,
      "Seats: "+cfg.seats,
      "Body color: "+cfg.bodyColor.code+" "+cfg.bodyColor.en,
      "Battery: "+(bat?.en||""),
      "Motor: "+(mot?.en||""),
      "Seat type: "+(st?.en||""),
      "Seat color: "+cfg.seatColor.en,
      "Tires: "+(ti?.en||""),
      "Steering: "+(sw?.en||""),
      "Windshield: "+(ws?.en||""),
      "",
      "OPTIONS:",
      ...opts.map(o=>"- "+o.en+": "+(o.always?"Included":"$"+o.price)),
      "",
      "PRICING:",
      "Base price: $"+(model?.price?.toLocaleString('en-US')||""),
      ...(onReq
        ? ["Total: ON REQUEST ("+cfg.seats+" seats have no list price). Partial sum without the seats: $"+totalPrice.toLocaleString('en-US')]
        : ["Total: $"+totalPrice.toLocaleString('en-US'),
           "50% on order: $"+payment1.toLocaleString('en-US'),
           "50% on delivery: $"+payment2.toLocaleString('en-US')]),
      "",
      "TAAAC CARE (separate from the golf cart price): "+(carePlan ? carePlan.name+" — "+careTermLabel("en")+" $"+carePrice+(careTerm==="3y" ? " (normal price $"+(carePlan.price*3)+")" : " / year") : "not requested"),
      "",
      "OPEN THIS CONFIGURATION: "+link,
    ].join("\n");
    const internal = () => window.emailjs.send("service_f1ysovn","template_e36a3gp",{
      to_email:"info@taaac.solutions",
      subject:"Golf Cart Quote Request "+number+" — "+nome,
      message:msg,
      name:nome,
      from_name:nome,
      from_email:email,
      email:email,
      phone:tel,
    },"G_ndpmoIfpB6oi8pP");

    // 3. Scheda in "Nuovi" nella gestione, in italiano
    const posti = cfg.seats==="other" ? "altre sedute" : cfg.seats+" posti";
    const CAT_IT = { tire:"Pneumatici", steering:"Volante", windshield:"Parabrezza", motor:"Motore", battery:"Batteria" };
    const card = async () => sendToManager({
      numero: number, nome, tel, email, paese, note, lingua: lang, link, totale: totalPrice, su_richiesta: onReq,
      golf_cart: "Modello "+cfg.model+", "+posti+", "+cfg.bodyColor.it.toLowerCase()+" ("+cfg.bodyColor.code+")",
      care: carePlan ? carePlan.name+", "+careTermLabel("it")+" $"+carePrice : "",
      azienda: trapRef.current?.value || "",
      righe: [{ v: "Colore sedili: "+cfg.seatColor.it, p: 0 }].concat(quoteLines(cfg, quoteD, totalPrice).map(r => ({
        v: r.kind==="base" ? "Prezzo base modello "+cfg.model : r.kind==="seats" ? posti+(onReq ? ": prezzo su richiesta" : "") : (CAT_IT[r.kind] ? CAT_IT[r.kind]+": " : "")+r.label.it, p: r.price }))),
    });

    const [mail, scheda] = await Promise.allSettled([(async () => internal())(), card()]);
    if(mail.status==="rejected") console.error("Email interna:", mail.reason);
    if(scheda.status==="rejected") console.error("Gestione:", scheda.reason);
    if(mail.status==="rejected" && scheda.status==="rejected") { setSendError(true); setIsSending(false); return; }

    // 4. Email di conferma automatica al cliente
    try {
        const confirmTemplates = {
          en: "Hi {name},\n\nWe've received your request for \"{cart}\"! Our team will contact you within 24 hours to finalize the details.\n\nThank you for choosing TAAAC Solutions.",
          es: "Hola {name},\n\n¡Hemos recibido tu solicitud para \"{cart}\"! Nuestro equipo te contactará dentro de 24 horas para finalizar los detalles.\n\nGracias por elegir TAAAC Solutions.",
          it: "Ciao {name},\n\nAbbiamo ricevuto la tua richiesta per \"{cart}\"! Il nostro team ti contatterà entro 24 ore per finalizzare i dettagli.\n\nGrazie per aver scelto TAAAC Solutions.",
          fr: "Bonjour {name},\n\nNous avons bien reçu ta demande pour \"{cart}\" ! Notre équipe te contactera sous 24 heures pour finaliser les détails.\n\nMerci d'avoir choisi TAAAC Solutions.",
          pl: "Cześć {name},\n\nOtrzymaliśmy Twoje zapytanie dotyczące \"{cart}\"! Nasz zespół skontaktuje się z Tobą w ciągu 24 godzin, aby ustalić szczegóły.\n\nDziękujemy za wybór TAAAC Solutions.",
          ru: "Привет, {name}!\n\nМы получили твой запрос на \"{cart}\"! Наша команда свяжется с тобой в течение 24 часов, чтобы уточнить детали.\n\nСпасибо, что выбрал TAAAC Solutions.",
        };
        const confirmMsg = (confirmTemplates[lang] || confirmTemplates.en)
          .split("{name}").join(nome)
          .split("{cart}").join(cartName);
        await window.emailjs.send("service_f1ysovn","template_e36a3gp",{
          to_email:email,
          subject:t("We've received your request!","¡Hemos recibido tu solicitud!","Abbiamo ricevuto la tua richiesta!"),
          message:confirmMsg,
          name:"TAAAC Solutions",
          from_name:"TAAAC Solutions",
          from_email:"info@taaac.solutions",
          email:"info@taaac.solutions",
          phone:"",
        },"G_ndpmoIfpB6oi8pP");
    } catch(confirmErr) {
      console.error("Errore invio email di conferma al cliente:", confirmErr);
      // Non blocco il flusso principale se questa seconda email fallisce
    }

    track("quote_request", { model: cfg.model, seats: cfg.seats, value: totalPrice, currency: "USD", care_plan: care || "none", care_term: care ? careTerm : "none" });
    try { localStorage.removeItem("golfcart_draft"); } catch(e) {}
    setIsSending(false);
    setSent(true);
    window.scrollTo({top:0});
    if (typeof window.gtag === "function") {
      window.gtag('event', 'conversion', {
        'send_to': 'AW-18371544376/-d_QCknUw-AcELiKnrhE'
      });
    }
  };

  const pdfLabel = t6("Download the PDF quote","Descargar la cotización en PDF","Scarica il preventivo PDF","Télécharger le devis PDF","Pobierz ofertę PDF","Скачать предложение в PDF");
  const lab = {display:"block",fontSize:12,color:"#aaa",marginBottom:5};
  const field = (id, ref, label, props) => (
    <div>
      <label htmlFor={"q-"+id} style={lab}>{label}</label>
      <input id={"q-"+id} ref={ref} style={{...(fieldErrors[id]?inpErr:inp),fontSize:16}} aria-invalid={!!fieldErrors[id]} onInput={()=>fieldErrors[id]&&setFieldErrors(f=>({...f,[id]:undefined}))} {...props}/>
      {fieldErrors[id] && <div role="alert" style={errText}>{fieldErrors[id]}</div>}
    </div>
  );

  return (
    <div>
      <div style={{textAlign:"center",padding:"32px 0 40px",display:"flex",flexDirection:"column",alignItems:"center"}}>
        <div style={{color:"#F5F0E8",fontWeight:800,fontSize:"clamp(1.4rem,4.2vw,2rem)",lineHeight:1.4}}>
          {t("You've made every choice.","Has hecho cada elección.","Hai fatto ogni scelta.")}
        </div>
        <div style={{height:20}}/>
        <div style={{color:"#F5F0E8",fontWeight:800,fontSize:"clamp(1.4rem,4.2vw,2rem)",lineHeight:1.4,marginBottom:28}}>
          {t("Every detail carries your signature.","Cada detalle lleva tu firma.","Ogni dettaglio porta la tua firma.")}
        </div>
        {PaintedCart ? <PaintedCart cfg={cfg}/> : <Img k={model?.imgKey} style={{maxHeight:200,maxWidth:"100%",objectFit:"contain"}}/>}
        <div style={{color:"#666",fontSize:11,marginTop:6,marginBottom:18}}>{t("Demo photo","Foto ilustrativa","Foto dimostrativa")}</div>
        <div style={{color:"#C9A84C",fontWeight:900,fontSize:"clamp(1.5rem,5vw,2.1rem)",marginBottom:12}}>🚗 {cartName}</div>
        <div style={{color:"#E2C07A",fontWeight:800,fontSize:26,letterSpacing:2,textTransform:"uppercase"}}>{t("Your Creation","Tu Creación","La Tua Creazione")}</div>
      </div>

      <h1 style={{fontSize:"clamp(1.6rem,4.5vw,2.2rem)",fontWeight:800,color:"#F5F0E8",marginBottom:4}}>{t("Summary","Resumen","Riepilogo")}</h1>
      <div style={{color:"#888",fontSize:12,marginBottom:20}}>{t("Review your configuration and request your personalized quote","Revisa tu configuración y solicita tu presupuesto personalizado","Controlla la configurazione e richiedi il tuo preventivo personalizzato")}</div>

      <div style={{background:"#161616",border:"1px solid #222",borderRadius:18,padding:20,marginBottom:20}}>
        <div style={{textAlign:"center"}}>
          <div style={{color:"#C9A84C",fontWeight:800,fontSize:20}}>{t("Model","Modelo","Modello")} {cfg.model}</div>
          <div style={{color:"#888",marginTop:4,fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",gap:6,flexWrap:"wrap"}}>
            <span>{cfg.seats} {t("seats","plazas","posti")} ·</span>
            <span style={{display:"inline-flex",alignItems:"center",gap:5}}>
              <span style={{display:"inline-block",width:14,height:14,borderRadius:"50%",background:cfg.bodyColor.hex,border:"1px solid #555"}}/>
              {cfg.bodyColor.code} {t(cfg.bodyColor.en,cfg.bodyColor.es,cfg.bodyColor.it)}
            </span>
          </div>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:10,marginBottom:20}}>
        {[
          {it:"Batteria",es:"Batería",en:"Battery",v:`${bat?.it}`},
          {it:"Motore",es:"Motor",en:"Motor",v:`${mot?.it}`},
          {it:"Sedile",es:"Asiento",en:"Seat",v:t(st?.en,st?.es,st?.it)},
          {it:"Col. Sedile",es:"Col. Asiento",en:"Seat Color",v:t(cfg.seatColor.en,cfg.seatColor.es,cfg.seatColor.it)},
          {it:"Pneumatici",es:"Neumáticos",en:"Tires",v:t(ti?.en,ti?.es,ti?.it)},
          {it:"Volante",es:"Volante",en:"Steering",v:t(sw?.en,sw?.es,sw?.it)},
          {it:"Parabrezza",es:"Parabrisas",en:"Windshield",v:t(ws?.en,ws?.es,ws?.it)},
        ].map(r=>(
          <div key={r.it} style={{background:"#1a1a1a",borderRadius:10,padding:12}}>
            <div style={{color:"#888",fontSize:11,marginBottom:3}}>{t(r.en, r.es, r.it)}</div>
            <div style={{color:"#F5F0E8",fontWeight:600,fontSize:12,display:"flex",alignItems:"center",gap:6}}>
              {r.it==="Col. Sedile" && <span style={{display:"inline-block",width:12,height:12,borderRadius:"50%",background:cfg.seatColor.hex,border:"1px solid #555",flexShrink:0}}/>}
              {r.v}
            </div>
          </div>
        ))}
      </div>
      <h3 style={{color:"#C9A84C",marginBottom:12}}>{t("Options","Opcionales","Optional")}</h3>
      <div style={{background:"#161616",borderRadius:14,padding:16,marginBottom:20}}>
        {cfg.optionals.map(id=>{
          const o=OPTIONAL_ITEMS.find(x=>x.id===id);
          return o?(<div key={id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #222",gap:10}}>
            <div style={{display:"flex",alignItems:"center",gap:10,flex:1}}>
              {o.imgKey && <div style={{width:36,height:36,borderRadius:8,background:"#070707",overflow:"hidden",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}><Img k={o.imgKey} style={{width:"100%",height:"100%",objectFit:"cover"}}/></div>}
              <div>
                <span style={{color:"#F5F0E8",fontSize:12}}>{t(o.en,o.es,o.it)}</span>
              </div>
            </div>
            {o.always
              ? <span style={{background:"linear-gradient(135deg,#C9A84C,#3a7d44)",color:"#fff",fontWeight:700,fontSize:10,padding:"3px 8px",borderRadius:8,display:"inline-block",whiteSpace:"nowrap"}}>☀️ {t("Included","Incluido","Incluso")}</span>
              : <span style={{color:"#E2C07A",fontWeight:800,fontSize:12,whiteSpace:"nowrap"}}>+${o.price}</span>
            }
          </div>):null;
        })}
        <div style={{paddingTop:12,marginTop:8,borderTop:"1px solid #222"}}>
          <div style={{color:"#888",fontSize:12}}>* {t("The official quote will be calculated by our team, including any discounts.","El presupuesto será calculado por nuestro equipo, incluyendo posibles descuentos.","Il preventivo ufficiale verrà calcolato dal nostro team, includendo eventuali scontistiche.")}</div>
        </div>
      </div>
      {/* Delivery time */}
      <div style={{background:"#0d1f0d",border:"1px solid #2a4a2a",borderRadius:12,padding:14,marginBottom:16,display:"flex",alignItems:"center",gap:12}}>
        <span style={{fontSize:24}}>🚚</span>
        <div>
          <div style={{color:"#5a9a5a",fontWeight:700,fontSize:13}}>{t("Estimated Delivery","Entrega estimada","Consegna stimata")}</div>
          <div style={{color:"#7ac47a",fontSize:12,marginTop:2}}>{t6("About 60 days from the first payment","Unos 60 días desde el primer pago","Circa 60 giorni dal primo pagamento","Environ 60 jours après le premier paiement","Około 60 dni od pierwszej płatności","Около 60 дней после первого платежа")}</div>
        </div>
      </div>
      {/* Warranty */}
      <div style={{background:"#1a1608",border:"1px solid #4a3f2a",borderRadius:12,padding:14,marginBottom:20,display:"flex",alignItems:"center",gap:12}}>
        <span style={{fontSize:24}}>🛡️</span>
        <div>
          <div style={{color:"#E2C07A",fontWeight:700,fontSize:13}}>{t("12-Month Warranty Included","Garantía de 12 Meses Incluida","Garanzia 12 Mesi Inclusa")}</div>
          <div style={{color:"#888",fontSize:13,marginTop:2}}>{t("See details in the FAQ","Ver detalles en las FAQ","Dettagli nelle FAQ")}</div>
        </div>
      </div>

      {/* TAAAC Care facoltativo: piano di manutenzione da aggiungere alla richiesta (prezzo separato dal golf cart) */}
      <div style={{background:"linear-gradient(165deg,#1d1b16,#141414)",border:"1px solid #C9A84C55",borderRadius:16,padding:18,marginBottom:20}}>
        <div style={{color:"#C9A84C",fontSize:10.5,fontWeight:800,letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>TAAAC Care</div>
        <div style={{color:"#F5F0E8",fontWeight:800,fontSize:17,lineHeight:1.3,marginBottom:6}}>{t6("Protect your golf cart from day one","Protege tu golf cart desde el primer día","Proteggi il tuo golf cart dal primo giorno","Protégez votre golf cart dès le premier jour","Chroń swój golf cart od pierwszego dnia","Защитите свой гольф-кар с первого дня")}</div>
        <div style={{color:"#999",fontSize:12.5,lineHeight:1.55,marginBottom:14}}>{t6("Optional: add a maintenance plan to your request. As a TAAAC customer you can also choose the 3-year offer.","Opcional: añade un plan de mantenimiento a tu solicitud. Como cliente TAAAC también puedes elegir la oferta de 3 años.","Facoltativo: aggiungi un piano di manutenzione alla tua richiesta. Come cliente TAAAC puoi scegliere anche l'offerta triennale.","Facultatif : ajoutez une formule d'entretien à votre demande. En tant que client TAAAC, vous pouvez aussi choisir l'offre 3 ans.","Opcjonalnie: dodaj plan serwisowy do zapytania. Jako klient TAAAC możesz też wybrać ofertę 3-letnią.","По желанию: добавьте план обслуживания к запросу. Как клиент TAAAC вы можете выбрать и трёхлетнее предложение.")}</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:10}}>
          {CARE_PLANS.map(p => {
            const on = care === p.id;
            return (
              <button key={p.id} type="button" onClick={() => pickCare(p.id)} aria-pressed={on}
                style={{position:"relative",textAlign:"left",background:on?"#1f2a1f":"#181818",border:"1.5px solid "+(p.premium?"#C9A84C":"#2a2a2a"),borderRadius:14,padding:"14px 14px 12px",cursor:"pointer",color:"inherit",fontFamily:"inherit",...(on?GREEN_SEL:{})}}>
                {p.premium && <span style={{position:"absolute",top:-9,right:10,background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",fontSize:9,fontWeight:800,letterSpacing:1,padding:"3px 8px",borderRadius:10,textTransform:"uppercase"}}>{t6("Premium","Premium","Premium","Premium","Premium","Премиум")}</span>}
                <div style={{color:"#C9A84C",fontWeight:800,fontSize:12.5,letterSpacing:1,textTransform:"uppercase"}}>{p.name}</div>
                <div style={{color:"#bbb",fontSize:12,lineHeight:1.4,margin:"6px 0 8px"}}>{trA(p.headline)}</div>
                <div style={{color:"#F5F0E8",fontWeight:900,fontSize:20}}>${p.price}<span style={{color:"#888",fontSize:12,fontWeight:600}}> {t6("/ year","/ año","/ anno","/ an","/ rok","/ год")}</span></div>
                {on && <span style={{position:"absolute",top:10,right:10,width:20,height:20,borderRadius:"50%",background:"#2ECC71",color:"#06210f",fontSize:12,fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center"}}>✓</span>}
              </button>
            );
          })}
        </div>
        {carePlan && (
          <div style={{marginTop:14}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[["1y", t6("Annual","Anual","Annuale","Annuel","Roczny","Годовой"), "$"+carePlan.price+" "+t6("/ year","/ año","/ anno","/ an","/ rok","/ год"), null],
                ["3y", t6("3 years","3 años","3 anni","3 ans","3 lata","3 года"), "$"+carePlan.promo3, t6("You save $","Ahorras $","Risparmi $","Vous économisez $","Oszczędzasz $","Экономия $")+(carePlan.price*3-carePlan.promo3)]
              ].map(([id, lbl, pr, save]) => {
                const on = careTerm === id;
                return (
                  <button key={id} type="button" onClick={() => { setCareTerm(id); track("care_summary_select", { plan: care, term: id }); }} aria-pressed={on}
                    style={{textAlign:"left",background:on?"#1f2a1f":"#181818",border:"1.5px solid #2a2a2a",borderRadius:12,padding:"10px 12px",cursor:"pointer",color:"inherit",fontFamily:"inherit",...(on?GREEN_SEL:{})}}>
                    <div style={{color:"#C9A84C",fontSize:10.5,fontWeight:800,letterSpacing:1,textTransform:"uppercase"}}>{lbl}</div>
                    <div style={{color:"#F5F0E8",fontWeight:900,fontSize:17,marginTop:3}}>{pr}</div>
                    {save && <div style={{color:"#7fd68c",fontSize:11.5,fontWeight:700,marginTop:3}}>{save} · <s style={{color:"#e05555",fontWeight:600}}>${carePlan.price*3}</s></div>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap",marginTop:12}}>
          <div style={{color:"#777",fontSize:11.5}}>{t6("TAAAC Care is billed separately from the golf cart.","TAAAC Care se factura aparte del golf cart.","TAAAC Care è separato dal prezzo del golf cart.","TAAAC Care est facturé séparément du golf cart.","TAAAC Care jest rozliczany osobno od golf carta.","TAAAC Care оплачивается отдельно от гольф-кара.")}</div>
          <a href="/maintenance" target="_blank" rel="noopener noreferrer" style={{color:"#E2C07A",fontSize:12,fontWeight:700,textDecoration:"underline",textUnderlineOffset:3}}>{t6("What's included →","Qué incluye →","Cosa include →","Ce qui est inclus →","Co zawiera →","Что входит →")}</a>
        </div>
      </div>

      <div style={{background:"#161616",border:"1px solid #C9A84C",borderRadius:16,padding:20,marginBottom:20,textAlign:"center"}}>
        <div style={{color:"#888",fontSize:11,marginBottom:4}}>{t("Total","Total","Totale")}</div>
        {onReq
          ? <><div style={{color:"#F5F0E8",fontWeight:900,fontSize:26}}>{x("onRequest")}</div><div style={{color:"#aaa",fontSize:12.5,lineHeight:1.5,marginTop:6}}>{x("onReqNote")}</div></>
          : <div style={{color:"#F5F0E8",fontWeight:900,fontSize:34}}>{usd(totalPrice)} <span style={{fontSize:14,fontWeight:700}}>USD</span></div>}
        {/* Rate di pagamento */}
        {!onReq && <div style={{display:"flex",justifyContent:"center",gap:8,flexWrap:"wrap",marginTop:10}}>
          <span style={{background:"#1f1d18",border:"1px solid #3a352a",borderRadius:10,padding:"6px 10px",fontSize:12,color:"#cfcfcf"}}>{t6("50% on order","50% al pedido","50% all'ordine","50 % à la commande","50% przy zamówieniu","50% при заказе")}: <b style={{color:"#F5F0E8"}}>${payment1.toLocaleString('en-US')}</b></span>
          <span style={{background:"#1f1d18",border:"1px solid #3a352a",borderRadius:10,padding:"6px 10px",fontSize:12,color:"#cfcfcf"}}>{t6("50% on delivery","50% a la entrega","50% alla consegna","50 % à la livraison","50% przy odbiorze","50% при доставке")}: <b style={{color:"#F5F0E8"}}>${payment2.toLocaleString('en-US')}</b></span>
        </div>}
        {carePlan && <div style={{color:"#E2C07A",fontSize:13,fontWeight:700,marginTop:6}}>+ {carePlan.name} ({careTermLabel(L6.includes(lang)?lang:"en")}): ${carePrice}</div>}
        <div style={{color:"#7ac47a",fontSize:11,marginTop:4}}>{(onReq ? "" : t6("Price includes taxes.","El precio incluye impuestos.","Il prezzo include le tasse.","Le prix inclut les taxes.","Cena zawiera podatki.","Цена включает налоги.")+" ")+t6("Delivery included in Bayahibe and Dominicus. We also deliver to the rest of the country: the cost is paid by the customer and confirmed before the order.","Entrega incluida en Bayahibe y Dominicus. También entregamos en el resto del país: el costo corre a cargo del cliente y se confirma antes de la orden.","Consegna inclusa a Bayahibe e Dominicus. Consegniamo anche nel resto del paese: il costo è a carico del cliente e viene confermato prima dell'ordine.","Livraison incluse à Bayahibe et Dominicus. Nous livrons aussi dans le reste du pays : le coût est à la charge du client et confirmé avant la commande.","Dostawa w cenie w Bayahibe i Dominicus. Dostarczamy też do reszty kraju: koszt pokrywa klient, a kwotę potwierdzamy przed zamówieniem.","Доставка включена в Bayahibe и Dominicus. Мы также доставляем по всей стране: стоимость оплачивает клиент, она подтверждается до заказа.")}</div>
      </div>

      {/* Condividi la configurazione: link che riapre questo golf cart nel riepilogo */}
      <div style={{marginBottom:20,textAlign:"center"}}>
        <button type="button" onClick={shareConfig}
          style={{...out,width:"100%",minHeight:48,display:"flex",alignItems:"center",justifyContent:"center",gap:10,fontWeight:800,letterSpacing:.6,boxSizing:"border-box",fontFamily:"inherit"}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>
          {t6("Share your configuration","Comparte tu configuración","Condividi la tua configurazione","Partagez votre configuration","Udostępnij konfigurację","Поделиться конфигурацией")}
        </button>
        <div style={{color:"#888",fontSize:11.5,marginTop:6}}>{shareMsg || t6("Send it to your family or partner: the link reopens this exact golf cart.","Envíalo a tu familia o socio: el enlace abre exactamente este golf cart.","Mandalo alla famiglia o al socio: il link riapre esattamente questo golf cart.","Envoyez-le à votre famille ou associé : le lien rouvre exactement ce golf cart.","Wyślij rodzinie lub wspólnikowi: link otworzy dokładnie ten golf cart.","Отправьте семье или партнёру: ссылка откроет именно этот гольф-кар.")}</div>
      </div>

      {/* Preventivo PDF: un solo modulo, aperto dal pulsante */}
      <div style={{display:"grid",gap:12,marginBottom:20}}>
        {!formOpen && <button type="button" onClick={openForm} style={{...gold,width:"100%",minHeight:54,fontSize:15.5,fontWeight:800,fontFamily:"inherit"}}>{pdfLabel}</button>}
        {formOpen && (
          <form onSubmit={handleSend} noValidate style={{background:"#161616",border:"1px solid #C9A84C",borderRadius:16,padding:18}}>
            <div style={{color:"#F5F0E8",fontWeight:800,fontSize:18,lineHeight:1.3,marginBottom:16}}>{t6("Who is the quote for?","¿Para quién es la cotización?","A chi intestiamo il preventivo?","À quel nom établir le devis ?","Dla kogo jest oferta?","На чьё имя оформить предложение?")}</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:14}}>
              {field("nome", nomeRef, t6("Full name *","Nombre y apellido *","Nome e cognome *","Nom et prénom *","Imię i nazwisko *","Имя и фамилия *"), { autoComplete:"name", maxLength:160 })}
              {field("tel", telRef, t6("WhatsApp, with country code *","WhatsApp, con prefijo *","WhatsApp, con prefisso *","WhatsApp, avec indicatif *","WhatsApp, z kierunkowym *","WhatsApp, с кодом страны *"), { type:"tel", inputMode:"tel", autoComplete:"tel", maxLength:60, placeholder:"+1 849 ..." })}
              {field("email", emailRef, "Email *", { type:"email", inputMode:"email", autoComplete:"email", autoCapitalize:"none", maxLength:200, placeholder:"email@example.com" })}
              {field("paese", paeseRef, t6("Country (optional)","País (opcional)","Paese (facoltativo)","Pays (facultatif)","Kraj (opcjonalnie)","Страна (необязательно)"), { autoComplete:"country-name", maxLength:80 })}
            </div>
            <label htmlFor="q-note" style={{...lab,marginTop:14}}>{t6("Notes (optional)","Notas (opcional)","Note (facoltative)","Notes (facultatif)","Uwagi (opcjonalnie)","Примечания (необязательно)")}</label>
            <textarea id="q-note" ref={noteRef} rows={3} maxLength={2000} style={{...inp,fontSize:16,resize:"vertical"}}/>
            <input ref={trapRef} name="azienda" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position:"absolute",left:-9999,width:1,height:1,opacity:0}}/>
            {sendError && <div role="alert" style={{color:"#ff8a8a",fontSize:13,lineHeight:1.5,marginTop:12}}>{t("Error sending request. Please try WhatsApp.","Error al enviar la solicitud. Prueba WhatsApp.","Errore nell'invio della richiesta. Prova WhatsApp.")}</div>}
            <button type="submit" disabled={isSending} style={{...gold,width:"100%",minHeight:54,fontSize:15.5,fontWeight:800,fontFamily:"inherit",marginTop:16,opacity:isSending?0.6:1,cursor:isSending?"not-allowed":"pointer"}}>{isSending ? t6("Preparing the PDF...","Preparando el PDF...","Preparo il PDF...","Préparation du PDF...","Przygotowuję PDF...","Готовим PDF...") : pdfLabel}</button>
            <div style={{textAlign:"center",marginTop:8}}><a href="/privacy" target="_blank" rel="noopener noreferrer" style={{color:"#888",fontSize:12,textDecoration:"underline",textUnderlineOffset:3,display:"inline-block",padding:"6px 10px"}}>Privacy</a></div>
          </form>
        )}
        {waButton}
      </div>
      <button style={out} onClick={()=>onSubmit("back")}>← {t("Back","Atrás","Indietro")}</button>
    </div>
  );
}

// oggetti fluttuanti (volante, ruote, parabrezza, optional) con contorno verde sulla scelta
const CF_CSS = `
@keyframes cfBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.cf-row{display:flex;gap:16px;align-items:flex-start;overflow-x:auto;scroll-snap-type:x proximity;padding:14px 4px 18px;margin:0 -4px 8px;scrollbar-width:none;-webkit-overflow-scrolling:touch;}
.cf-row::-webkit-scrollbar{display:none}
.cf-pod{flex:0 0 auto;scroll-snap-align:center;background:none;border:none;color:inherit;cursor:pointer;padding:0;display:flex;flex-direction:column;align-items:center;gap:8px;font-family:inherit;transition:transform .35s cubic-bezier(.2,.8,.2,1);}
.cf-wrap{padding:4px;border-radius:20px;transition:box-shadow .3s;}
.cf-pod.on{transform:translateY(-6px);}
.cf-pod.on .cf-wrap{box-shadow:0 0 0 2px #2ECC71,0 0 14px rgba(46,204,113,.35);}
.cf-obj{width:132px;height:104px;animation:cfBob 4s ease-in-out infinite;}
.cf-obj img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 12px 10px rgba(0,0,0,.6));}
.cf-lbl{font-size:12.5px;font-weight:600;color:#cfc9bd;max-width:132px;line-height:1.3;text-align:center;}
.cf-pod.on .cf-lbl{color:#E2C07A}
.cf-pr{font-size:11.5px;color:#8d887f;}
.cf-fit{justify-content:center;overflow:visible;}
.cf-fit .cf-wrap{background:none;border:none;cursor:pointer;color:inherit;}
.cf-sizes{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;}
.cf-size{background:rgba(255,255,255,.04);border:1px solid #3a352c;border-radius:12px;color:#cfc9bd;font-family:inherit;font-size:13px;font-weight:700;padding:6px 9px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:44px;transition:all .25s;}
.cf-size small{font-size:9.5px;font-weight:600;color:#8d887f;}
.cf-size.on{border-color:#2ECC71;box-shadow:0 0 0 1px #2ECC71,0 0 10px rgba(46,204,113,.3);color:#E2C07A;}
.cf-grid2{display:grid;grid-template-columns:1fr 1fr;gap:18px 12px;padding:14px 0 18px;justify-items:center;}
.cf-grid2 .cf-pod{width:100%;max-width:160px;}
.cf-grid2 .cf-wrap{width:100%;box-sizing:border-box;}
.cf-grid2 .cf-obj{width:100%;height:auto;aspect-ratio:132/104;}
@media (prefers-reduced-motion: reduce){.cf-obj{animation:none}}
.cf-opt .cf-pod{gap:4px}
.cf-opt .cf-lbl{max-width:100%;font-size:12.5px}
.cf-opt .cf-desc{font-size:10.5px;color:#7d786f;line-height:1.35;text-align:center;max-width:150px}
.cf-opt .cf-chk{position:absolute;top:6px;right:6px;width:20px;height:20px;border-radius:50%;background:#2ECC71;color:#06210f;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(.6);transition:all .25s}
.cf-opt .cf-pod.on .cf-chk{opacity:1;transform:scale(1)}
.cf-opt .cf-wrap{position:relative}
`;
// contorno verde della scelta, come nelle pagine di colore, sedili, volante, ruote e parabrezza
const GREEN_SEL = { border:"1.5px solid #2ECC71", boxShadow:"0 0 0 1px #2ECC71,0 0 14px rgba(46,204,113,.3)" };

function ConfiguratorPage({ t, tName, S, C, setPage, step, setStep, cfg, setCfg, upd, lang, totalPrice, showOptionals, setShowOptionals, MODELS, SEATS_OPTIONS, SEAT_PRICE_EXTRA, TIRE_PRICE_EXTRA, BATTERIES, MOTORS, SEAT_TYPES, TIRES, STEERING, WINDSHIELDS, OPTIONAL_ITEMS, RAL_COLORS, SEAT_COLORS, Img, GolfCartPreview, PaintedCart, defaultMotorFor, defaultBatteryFor, motorPrice, batteryPrice, seatTypePrice, toggleOpt, ru, fr, pl, tNamePrefix, cartDisplayName, SummaryBar, showSeatOpts, setShowSeatOpts, showSteerOpts, setShowSteerOpts, showOtherInch, setShowOtherInch, showGrass, setShowGrass, showWindOpts, setShowWindOpts, showTip, setShowTip, showBattOpts, setShowBattOpts, showMotorOpts, setShowMotorOpts, prevPage }) {
  const model = MODELS.find(m=>m.id===cfg.model);
  const cartNameRef = useRef();
  const previewNameRef = useRef();

  // Step -1 — Name your Golf Cart
  if(step===-1) return (
    <div>
      <div style={{textAlign:"center",padding:"20px 0 8px"}}>
        <div style={{fontSize:36,marginBottom:14}}>🚗</div>
        <h1 style={S.title}>{tName(
          "Name your Golf Cart",
          "Ponle un nombre a tu Golf Cart",
          "Dai un nome al tuo Golf Cart",
          "Donne un nom à ton Golf Cart",
          "Nadaj imię swojemu Golf Cartowi",
          "Дай имя своему гольф-кару"
        )}</h1>
        <div style={{color:C.muted,fontSize:14,maxWidth:420,margin:"0 auto 28px",lineHeight:1.6}}>
          {tName(
            "Give it a name and make it truly yours from the very first choice.",
            "Dale un nombre y hazlo verdaderamente tuyo desde la primera elección.",
            "Dagli un nome e rendilo davvero tuo fin dalla prima scelta.",
            "Donne-lui un nom et rends-le vraiment tien dès le premier choix.",
            "Nadaj mu imię i spraw, by był naprawdę twój od pierwszego wyboru.",
            "Дай ему имя и сделай его по-настоящему своим с самого первого выбора."
          )}
        </div>
        <input
          type="text"
          ref={cartNameRef}
          defaultValue={cfg.cartName}
          onChange={(e)=>{
            const val = e.target.value.trim();
            if(previewNameRef.current) previewNameRef.current.textContent = val || "Golf Cart";
          }}
          placeholder="Golf Cart"
          maxLength={30}
          style={{
            width:"100%", maxWidth:360, background:C.card, border:"1.5px solid #333",
            borderRadius:14, padding:"16px 20px", fontSize:18, color:C.gold,
            textAlign:"center", fontWeight:700, outline:"none"
          }}
        />
        <div style={{color:C.goldLight,fontSize:14,marginTop:16,fontWeight:600}}>
          {tNamePrefix(
            "Perfect, let's start creating ",
            "Perfecto, empecemos a crear ",
            "Perfetto, iniziamo a creare ",
            "Parfait, commençons à créer ",
            "Świetnie, zacznijmy tworzyć ",
            "Отлично, начнём создавать "
          )}<span ref={previewNameRef}>{cartDisplayName}</span>
        </div>
      </div>

      <div style={{marginTop:24,display:"flex",justifyContent:"space-between"}}>
        <button style={S.outBtn} onClick={()=>{upd("cartName",cartNameRef.current.value);setPage(prevPage);}}>← {t("Back","Atrás","Indietro")}</button>
        <button style={S.goldBtn} onClick={()=>{upd("cartName",cartNameRef.current.value);setStep(cfg.model?1:0);window.scrollTo({top:0,behavior:"smooth"});}}>
          {t("Next","Siguiente","Avanti")} →
        </button>
      </div>
    </div>
  );

// Step 0 — Model
  if(step===0) return (
    <div>
      <h1 style={{...S.title,fontSize:"clamp(2.1rem,5.6vw,3.08rem)"}}>{tName(
        "What shape will {name} take?",
        "¿Qué forma tendrá {name}?",
        "Che forme avrà {name}?",
        "Quelle forme aura {name} ?",
        "Jaki kształt będzie mieć {name}?",
        "Какую форму примет {name}?"
      )}</h1>
      <div style={S.grid2}>
        {MODELS.map(m=>(
          <div key={m.id} style={S.card(cfg.model===m.id)} onClick={()=>{upd("model",m.id);upd("motor",defaultMotorFor(m.id,"2"));upd("battery",defaultBatteryFor("2"));upd("seats","2");upd("bodyColor",{code:"RAL 9010",hex:"#FFFFFF",it:"Bianco puro",es:"Blanco puro",en:"Pure white"});upd("seatType",m.id==="A"?"standard":"sport");upd("steering",m.id==="A"?"standard":"sport");upd("tire","offroad-12");setStep(1);window.scrollTo({top:0,behavior:"smooth"});}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              <span style={{background:"#C9A84C22",color:C.gold,padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700}}>{m.tag}</span>
              <span style={{color:C.goldLight,fontWeight:800,fontSize:14}}>{t("from","desde","da")} ${m.price.toLocaleString('en-US')} USD</span>
            </div>
            <div style={{background:"transparent",borderRadius:12,marginBottom:10,display:"flex",justifyContent:"center",alignItems:"center",height:170,overflow:"hidden"}}>
              <Img k={m.imgKey} style={{width:"100%",height:"100%",objectFit:"contain",objectPosition:"center"}}/>
            </div>
            <div style={{color:cfg.model===m.id?C.gold:C.white,fontWeight:700,fontSize:15,marginBottom:8}}>{t("Model","Modelo","Modello")} {m.id}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px 8px"}}>
              <div style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.muted}}>
                <span style={{fontSize:13,flexShrink:0}}>🛣️</span>
                <span>{t("Range","Autonomía","Autonomia")}: {m.specs.en.Range}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.muted}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}>
                  <circle cx="12" cy="7" r="3" fill="#C9A84C"/>
                  <g stroke="#C9A84C" strokeWidth="1.4" strokeLinecap="round">
                    <line x1="12" y1="0.5" x2="12" y2="2.2"/>
                    <line x1="5.5" y1="7" x2="7.2" y2="7"/>
                    <line x1="7" y1="2" x2="8.2" y2="3.2"/>
                    <line x1="17" y1="2" x2="15.8" y2="3.2"/>
                  </g>
                  <path d="M3 22L5 14H19L21 22H3Z" fill="#C9A84C" opacity="0.85"/>
                  <g stroke="#0a0a0a" strokeWidth="0.6">
                    <line x1="9" y1="14" x2="7.7" y2="22"/>
                    <line x1="15" y1="14" x2="16.3" y2="22"/>
                    <line x1="6" y1="18" x2="20" y2="18"/>
                  </g>
                </svg>
                <span>{t("Extended range","Mayor autonomía","Maggiore autonomia")}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.muted}}>
                <span style={{fontSize:13,flexShrink:0}}>⚙️</span>
                <span>{t("Optional","Opcional","Optional")}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:C.muted}}>
                <span style={{fontSize:13,flexShrink:0}}>🔧</span>
                <span>{t("Maintenance","Mantenimiento","Manutenzione")}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={{marginTop:24,display:"flex",justifyContent:"space-between"}}>
        <button style={S.outBtn} onClick={()=>{setStep(-1);window.scrollTo({top:0,behavior:"smooth"});}}>← {t("Back","Atrás","Indietro")}</button>
        <button style={{...S.goldBtn,opacity:cfg.model?1:.4}} disabled={!cfg.model} onClick={()=>{setStep(1);window.scrollTo({top:0,behavior:"smooth"});}}>
          {t("Next","Siguiente","Avanti")} →
        </button>
      </div>
    </div>
  );

  // Step 1 — Body Color
  if(step===1) return (
    <div>
      <SummaryBar/>
      <h1 style={{...S.title,fontSize:"clamp(2.1rem,5.6vw,3.08rem)"}}>{tName(
        "What color will {name} be?",
        "¿De qué color será {name}?",
        "Che colore avrà {name}?",
        "De quelle couleur sera {name} ?",
        "Jaki kolor będzie mieć {name}?",
        "Какого цвета будет {name}?"
      )}</h1>
      <div style={{background:C.card,border:"1px solid #222",borderRadius:14,padding:18,marginBottom:20}}>
        <div style={{display:"flex",flexWrap:"wrap",gap:10,marginBottom:16}}>
          {RAL_COLORS.map(c=>(
            <div key={c.code} title={`${c.code} — ${c.en}`}
              style={{width:40,height:40,borderRadius:9,background:c.hex,cursor:"pointer",border:cfg.bodyColor.code===c.code?"3px solid #C9A84C":"3px solid transparent",transform:cfg.bodyColor.code===c.code?"scale(1.2)":"scale(1)",transition:"transform .15s",boxShadow:c.hex==="#FFFFFF"?"inset 0 0 0 1px #444":""}}
              onClick={()=>upd("bodyColor",c)}/>
          ))}
        </div>
        {cfg.bodyColor&&<div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
          <div style={{width:16,height:16,borderRadius:"50%",background:cfg.bodyColor.hex,border:"2px solid #555"}}/>
          <span style={{color:C.gold,fontWeight:600,fontSize:12}}>{cfg.bodyColor.code}</span>
          <span style={{color:C.muted,fontSize:12}}>— {t(cfg.bodyColor.en, cfg.bodyColor.es, cfg.bodyColor.it)}</span>
        </div>}
        {cfg.bodyColor&&<div style={{color:C.goldLight,fontSize:22,fontWeight:700,marginBottom:16}}>
          {tName(
            "{name} will be "+t(cfg.bodyColor.en, cfg.bodyColor.es, cfg.bodyColor.it),
            "{name} será "+t(cfg.bodyColor.en, cfg.bodyColor.es, cfg.bodyColor.it),
            "{name} sarà "+t(cfg.bodyColor.en, cfg.bodyColor.es, cfg.bodyColor.it),
            "{name} sera "+t(cfg.bodyColor.en, cfg.bodyColor.es, cfg.bodyColor.it),
            "{name} będzie "+t(cfg.bodyColor.en, cfg.bodyColor.es, cfg.bodyColor.it),
            "{name} будет "+t(cfg.bodyColor.en, cfg.bodyColor.es, cfg.bodyColor.it)
          )}
        </div>}
        <div style={{display:"flex",justifyContent:"center"}}>
          <GolfCartPreview bodyColor={cfg.bodyColor?.hex||"#FFFFFF"} seatColor={cfg.seatColor?.hex||"#C8B89A"}/>
        </div>
      </div>
      <div style={{marginTop:24,display:"flex",justifyContent:"space-between"}}>
        <button style={S.outBtn} onClick={()=>{setStep(0);window.scrollTo({top:0,behavior:"smooth"});}}>← {t("Back","Atrás","Indietro")}</button>
        <button style={{...S.goldBtn,opacity:cfg.bodyColor?1:.4}} disabled={!cfg.bodyColor} onClick={()=>{setStep(2);window.scrollTo({top:0,behavior:"smooth"});}}>
          {t("Next","Siguiente","Avanti")} →
        </button>
      </div>
    </div>
  );

  // Step 2 — Seats
  if(step===2) return (
    <div>
      <SummaryBar/>
      <h1 style={{...S.title,fontSize:"clamp(2.1rem,5.6vw,3.08rem)"}}>{tName(
        "How many seats will {name} have?",
        "¿Cuántos asientos tendrá {name}?",
        "Quanti posti avrà {name}?",
        "Combien de places aura {name} ?",
        "Ile miejsc będzie mieć {name}?",
        "Сколько мест будет у {name}?"
      )}</h1>
      <div style={S.grid3}>
        {/* 12 posti disponibile solo sul Modello A; su B/C/D il massimo è 10 */}
        {SEATS_OPTIONS.filter(s=>s.id!=="12" || cfg.model==="A").map(s=>{
          const extra = (cfg.model && SEAT_PRICE_EXTRA[cfg.model] && SEAT_PRICE_EXTRA[cfg.model][s.id]) || 0;
          return (
          <div key={s.id} style={S.card(cfg.seats===s.id)} onClick={()=>{upd("seats",s.id);upd("motor",defaultMotorFor(cfg.model,s.id));upd("battery",defaultBatteryFor(s.id));if(s.id!=="2+2"&&s.id!=="4+2"){setCfg(p=>({...p,optionals:p.optionals.filter(id=>id!=="rear-platform")}));}}}>
            <div style={{background:"#070707",borderRadius:10,marginBottom:10,display:"flex",justifyContent:"center",alignItems:"center",minHeight:110,overflow:"hidden"}}>
              {s.imgKey
                ? <Img k={s.imgKey} style={{width:"100%",maxHeight:130}}/>
                : <div style={{textAlign:"center",padding:16}}>
                    <div style={{fontSize:32,marginBottom:6}}>✉️</div>
                    <div style={{color:C.gold,fontSize:12,fontWeight:700}}>{t("On Request","Bajo Pedido","Su Richiesta")}</div>
                  </div>
              }
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{color:cfg.seats===s.id?C.gold:C.white,fontWeight:700,fontSize:14}}>{t(s.en, s.es, s.it)}</div>
              {extra>0 && s.id!=="other" && <span style={{color:C.goldLight,fontWeight:800,fontSize:13}}>+${extra.toLocaleString('en-US')}</span>}
            </div>
            <div style={{color:C.muted,fontSize:12,marginTop:4}}>{t(s.descEn, s.descEs, s.descIt)}</div>
          </div>
        );})}
      </div>
      <div style={{marginTop:24,display:"flex",justifyContent:"space-between"}}>
        <button style={S.outBtn} onClick={()=>{setStep(1);window.scrollTo({top:0,behavior:"smooth"});}}>← {t("Back","Atrás","Indietro")}</button>
        <button style={{...S.goldBtn,opacity:cfg.seats?1:.4}} disabled={!cfg.seats} onClick={()=>{setStep(3);window.scrollTo({top:0,behavior:"smooth"});}}>
          {t("Next","Siguiente","Avanti")} →
        </button>
      </div>
    </div>
  );

      // Step 3 — Seat Type + Seat Color
  if(step===3) {
    // Sul Modello A il default è il sedile Standard (upgrade Sport a pagamento
    // disponibile). Sui Modelli B/C/D il sedile Sport è incluso di serie: non
    // è più un upgrade a pagamento, quindi diventa lui il default mostrato qui.
    const defaultSeatId = cfg.model==="A" ? "standard" : "sport";
    const stdSeat = SEAT_TYPES.find(s=>s.id===defaultSeatId);
    const stdWind2 = WINDSHIELDS.find(w=>w.id==="standard");
    return (
      <div>
        <SummaryBar/>
        <h1 style={{...S.title,fontSize:"clamp(2.1rem,5.6vw,3.08rem)"}}>💺 {tName(
          "What style will {name}'s seats have?",
          "¿Qué estilo tendrán los asientos de {name}?",
          "Che stile avranno i sedili di {name}?",
          "Quel style auront les sièges de {name} ?",
          "Jaki styl będą mieć siedzenia {name}?",
          "В каком стиле будут сиденья {name}?"
        )}</h1>
        {stdSeat && (
          <div onClick={()=>upd("seatType",defaultSeatId)} style={{background:cfg.seatType===defaultSeatId?"linear-gradient(135deg,#C9A84C20,#C9A84C08)":"#1a1a1a",border:cfg.seatType===defaultSeatId?"2px solid #C9A84C":"1.5px solid #333",borderRadius:16,padding:20,marginBottom:20,display:"flex",gap:16,alignItems:"center",cursor:"pointer"}}>
            <div style={{background:"#070707",borderRadius:12,minWidth:90,minHeight:90,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0}}>
              <Img k={stdSeat.imgKey} style={{width:"100%",maxHeight:100}}/>
            </div>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                <div style={{color:cfg.seatType===defaultSeatId?C.gold:C.white,fontWeight:800,fontSize:15}}>{t(stdSeat.en, stdSeat.es, stdSeat.it)}</div>
                {cfg.seatType===defaultSeatId && <span style={{background:"#C9A84C22",color:C.gold,fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:6}}>✓ {t("Selected","Seleccionado","Selezionato")}</span>}
                {cfg.seatType!==defaultSeatId && <span style={{background:"#22222244",color:"#666",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:6}}>{t("Default","Por defecto","Predefinito")}</span>}
              </div>
              <div style={{color:C.muted,fontSize:13,lineHeight:1.6}}>{t(stdSeat.descEn, stdSeat.descEs, stdSeat.descIt)}</div>
            </div>
          </div>
        )}
        {!showSeatOpts ? (
          <div style={{textAlign:"center",marginBottom:20}}>
            <button style={{...S.goldBtn,width:"100%",maxWidth:420}} onClick={()=>setShowSeatOpts(true)}>
              ⚙️ {t("Other seat options","Otras opciones de asiento","Altre opzioni sedile")}
            </button>
          </div>
        ) : (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <div style={{color:C.muted,fontSize:13}}>{t("Choose your seat type","Elige el tipo de asiento","Scegli il tipo di sedile")}</div>
              <button style={S.outBtn} onClick={()=>setShowSeatOpts(false)}>✕ {t("Close","Cerrar","Chiudi")}</button>
            </div>
            <div style={{...S.grid2,marginBottom:20}}>
              {SEAT_TYPES.filter(s=>s.id!=="standard" && s.id!==defaultSeatId).map(s=>{
                const sp = seatTypePrice(cfg.model, s.id);
                return (
                <div key={s.id} style={S.card(cfg.seatType===s.id)} onClick={()=>upd("seatType",s.id)}>
                  <div style={{background:"#070707",borderRadius:10,marginBottom:10,display:"flex",justifyContent:"center",alignItems:"center",minHeight:100,overflow:"hidden"}}>
                    <Img k={s.imgKey} style={{width:"100%",maxHeight:120}}/>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:2}}>
                    <div style={{color:cfg.seatType===s.id?C.gold:C.white,fontWeight:700,fontSize:13}}>{t(s.en, s.es, s.it)}</div>
                    {sp>0&&<span style={{color:C.goldLight,fontSize:12,fontWeight:800,marginLeft:8}}>+${sp}</span>}
                  </div>
                  <div style={{color:C.muted,fontSize:12}}>{t(s.descEn, s.descEs, s.descIt)}</div>
                </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{borderTop:"1px solid #222",marginTop:8,paddingTop:20}}>
          <h1 style={{...S.title,fontSize:"clamp(1.54rem,4.2vw,1.96rem)"}}>🎨 {tName(
            "What color will {name}'s seats be?",
            "¿De qué color serán los asientos de {name}?",
            "Che colore saranno i sedili di {name}?",
            "De quelle couleur seront les sièges de {name} ?",
            "Jakiego koloru będą siedzenia {name}?",
            "Какого цвета будут сиденья {name}?"
          )}</h1>
          <div style={{background:C.card,border:"1px solid #222",borderRadius:14,padding:18,marginBottom:8}}>
            <div style={{display:"flex",flexWrap:"wrap",gap:10,marginBottom:12}}>
              {SEAT_COLORS.map(c=>(
                <div key={c.id} title={`${c.it} / ${c.es} / ${c.en}`}
                  style={{width:40,height:40,borderRadius:9,background:c.hex,cursor:"pointer",border:cfg.seatColor.id===c.id?"3px solid #C9A84C":"3px solid transparent",transform:cfg.seatColor.id===c.id?"scale(1.2)":"scale(1)",transition:"transform .15s"}}
                  onClick={()=>upd("seatColor",c)}/>
              ))}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:16,height:16,borderRadius:"50%",background:cfg.seatColor.hex,border:"2px solid #555"}}/>
              <span style={{color:C.gold,fontWeight:600,fontSize:12}}>{t(cfg.seatColor.en, cfg.seatColor.es, cfg.seatColor.it)}</span>
            </div>
            <div style={{marginTop:16,display:"flex",justifyContent:"center"}}>
              <GolfCartPreview bodyColor={cfg.bodyColor.hex} seatColor={cfg.seatColor.hex}/>
            </div>
          </div>
        </div>

        <div style={{color:C.goldLight,fontSize:21,fontWeight:600,textAlign:"center",marginTop:20,lineHeight:1.6}}>
          {(() => {
            const currentSeat = SEAT_TYPES.find(s=>s.id===cfg.seatType);
            const seatLabel = currentSeat
              ? (currentSeat.id==="standard"
                  ? t("comfortable","confortable","confortevole")
                  : currentSeat.id==="sport"
                  ? t("sporty","deportivo","sportivo")
                  : t(currentSeat.en, currentSeat.es, currentSeat.it))
              : "";
            const colorLabel = t(cfg.seatColor.en, cfg.seatColor.es, cfg.seatColor.it);
            return tName(
              "{name} will have "+seatLabel+" seats in "+colorLabel,
              "{name} tendrá asientos "+seatLabel+" de color "+colorLabel,
              "{name} avrà uno stile "+seatLabel+" di colore "+colorLabel,
              "{name} aura des sièges "+seatLabel+" de couleur "+colorLabel,
              "{name} będzie mieć siedzenia "+seatLabel+" w kolorze "+colorLabel,
              "{name} будет иметь сиденья "+seatLabel+" цвета "+colorLabel
            );
          })()}
        </div>

        <div style={{marginTop:24,display:"flex",justifyContent:"space-between"}}>
          <button style={S.outBtn} onClick={()=>{setStep(2);window.scrollTo({top:0,behavior:"smooth"});}}>← {t("Back","Atrás","Indietro")}</button>
          <button style={S.goldBtn} onClick={()=>{setStep(4);window.scrollTo({top:0,behavior:"smooth"});}}>
            {t("Next","Siguiente","Avanti")} →
          </button>
        </div>
      </div>
    );
  }

  // Step 4 — Steering + Wheels + Windshield
  if(step===4) {
    // Sul Modello A il volante resta solo Standard (nessun upgrade disponibile,
    // come oggi). Sui Modelli B/C/D il volante Sport è incluso di serie: non è
    // più un upgrade a pagamento, quindi diventa lui il default mostrato qui.
    const defaultSteerId = cfg.model==="A" ? "standard" : "sport";
    const stdSteer = STEERING.find(s=>s.id===defaultSteerId);
    const stdTire = TIRES.find(tire=>tire.id==="offroad-12");
    const stdWind = WINDSHIELDS.find(w=>w.id==="standard");
    // Volante, ruote e parabrezza: oggetti fluttuanti in fila, come i sedili;
    // la scelta attiva ha il contorno verde.
    const steerList = cfg.model==="A" ? STEERING.filter(s=>s.id==="standard") : [stdSteer, ...STEERING.filter(s=>s.id!=="standard" && s.id!==defaultSteerId)].filter(Boolean);
    const tireList = [stdTire, ...TIRES.filter(tire=>tire.id==="offroad-14"), ...TIRES.filter(tire=>tire.type==="grass" && (cfg.model==="A" || tire.id!=="grass-10"))].filter(Boolean);
    void stdWind;
    const tirePx = id => (cfg.model && TIRE_PRICE_EXTRA[cfg.model] && TIRE_PRICE_EXTRA[cfg.model][id]) || 0;
    const tireGroups = [
      {key:"grass", label:t("Grass","Césped","Da prato"), sizes:TIRES.filter(x=>x.type==="grass" && (cfg.model==="A" || x.id!=="grass-10"))},
      {key:"offroad", label:t("Road","Carretera","Da strada"), sizes:TIRES.filter(x=>x.type==="offroad")},
    ].map(g=>({...g, sizes:g.sizes.map(x=>({...x, inch:x.id.split("-")[1]}))})).filter(g=>g.sizes.length);
    const pod = (o, i, on, onClick, extra) => (
      <button key={o.id} type="button" className={"cf-pod"+(on?" on":"")} onClick={onClick} aria-pressed={on}>
        <div className="cf-wrap"><div className="cf-obj" style={{animationDelay:(-i*0.8)+"s"}}><Img k={o.imgKey} eager={false} style={{width:"100%",height:"100%"}}/></div></div>
        <div className="cf-lbl">{t(o.en, o.es, o.it)}</div>
        <div className="cf-pr">{extra>0 ? "+$"+extra : t("Included","Incluido","Incluso")}</div>
      </button>
    );
    return (
      <div>
        <SummaryBar/>

        {/* STEERING */}
        <h1 style={{...S.title,fontSize:"clamp(2.1rem,5.6vw,3.08rem)"}}>{tName(
          "Now take control of {name}",
          "Ahora toma el control de {name}",
          "Ora prendi il controllo di {name}",
          "Prends maintenant le contrôle de {name}",
          "Teraz przejmij kontrolę nad {name}",
          "Теперь возьми {name} под контроль"
        )}</h1>
        <div style={{color:C.muted,fontSize:13,marginBottom:16}}>
          {tName(
            "Choose the steering wheel you'll feel is yours on every journey.",
            "Elige el volante que sentirás tuyo en cada viaje.",
            "Scegli il volante che sentirai tuo ad ogni viaggio.",
            "Choisis le volant que tu sentiras tien à chaque trajet.",
            "Wybierz kierownicę, którą poczujesz jako swoją w każdej podróży.",
            "Выбери руль, который ты будешь чувствовать своим в каждой поездке."
          )}
        </div>
        <style>{CF_CSS}</style>
        <div className="cf-row">
          {steerList.map((s,i)=>pod(s, i, cfg.steering===s.id, ()=>upd("steering",s.id), s.id===defaultSteerId ? 0 : (s.price||0)))}
        </div>

        <div style={{borderTop:"1px solid #222",marginTop:8,paddingTop:20}}>
          {/* WHEELS */}
          <h2 style={{...S.title,fontSize:"clamp(1.54rem,4.2vw,1.96rem)"}}>{tName(
            "What character will {name} have?",
            "¿Qué carácter tendrá {name}?",
            "Che carattere avrà {name}?",
            "Quel caractère aura {name} ?",
            "Jaki charakter będzie mieć {name}?",
            "Какой характер будет у {name}?"
          )}</h2>
          <div className="cf-row cf-fit">
            {tireGroups.map((g,gi)=>{
              const on = g.sizes.some(x=>x.id===cfg.tire);
              const cur = g.sizes.find(x=>x.id===cfg.tire) || g.sizes[0];
              return (
                <div key={g.key} className={"cf-pod"+(on?" on":"")}>
                  <button type="button" className="cf-wrap" onClick={()=>upd("tire",cur.id)} aria-pressed={on}>
                    <div className="cf-obj" style={{animationDelay:(-gi*0.8-0.4)+"s"}}><Img k={cur.imgKey} eager={false} style={{width:"100%",height:"100%"}}/></div>
                  </button>
                  <div className="cf-lbl">{g.label}</div>
                  <div className="cf-sizes">
                    {g.sizes.map(x=>{ const xp=tirePx(x.id); return (
                      <button key={x.id} type="button" className={"cf-size"+(cfg.tire===x.id?" on":"")} onClick={()=>upd("tire",x.id)} aria-pressed={cfg.tire===x.id}>
                        {x.inch}"<small>{xp>0 ? "+$"+xp : t("Included","Incluido","Incluso")}</small>
                      </button>
                    );})}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{borderTop:"1px solid #222",marginTop:8,paddingTop:20}}>
          {/* WINDSHIELD */}
          <h2 style={{...S.title,fontSize:"clamp(1.54rem,4.2vw,1.96rem)"}}>{tName(
            "How do you want to experience the road with {name}?",
            "¿Cómo quieres vivir la carretera con {name}?",
            "Come vuoi vivere la strada con {name}?",
            "Comment veux-tu vivre la route avec {name} ?",
            "Jak chcesz przeżywać drogę z {name}?",
            "Как ты хочешь ощущать дорогу с {name}?"
          )}</h2>
          <div style={{color:C.muted,fontSize:13,marginBottom:4}}>
            {tName(
              "Choose the windshield that will accompany every journey.",
              "Elige el parabrisas que acompañará cada viaje.",
              "Scegli il parabrezza che accompagnerà ogni viaggio.",
              "Choisis le pare-brise qui accompagnera chaque trajet.",
              "Wybierz szybę przednią, która będzie towarzyszyć każdej podróży.",
              "Выбери лобовое стекло, которое будет сопровождать каждую поездку."
            )}
          </div>
          <div className="cf-grid2">
            {WINDSHIELDS.map((w,i)=>pod(w, i+2, cfg.windshield===w.id, ()=>upd("windshield",w.id), w.price||0))}
          </div>
        </div>

        <div style={{marginTop:24,display:"flex",justifyContent:"space-between"}}>
          <button style={S.outBtn} onClick={()=>{ if(prevPage==="quickConfig"){ setPage("quickConfig"); window.scrollTo({top:0}); } else { setStep(3); window.scrollTo({top:0,behavior:"smooth"}); } }}>← {t("Back","Atrás","Indietro")}</button>
          <button style={S.goldBtn} onClick={()=>{setStep(5);window.scrollTo({top:0,behavior:"smooth"});}}>
            {t("Next","Siguiente","Avanti")} →
          </button>
        </div>
      </div>
    );
  }

  // Step 5 — Battery + Motor
  if(step===5) {
    const stdBattId = defaultBatteryFor(cfg.seats);
    const stdBatt = BATTERIES.find(b=>b.id===stdBattId);
    const stdMotor = MOTORS.find(m=>m.id===defaultMotorFor(cfg.model,cfg.seats));
    return (
      <div>
        <SummaryBar/>

        {/* BATTERY */}
        <h1 style={{...S.title,fontSize:"clamp(1.65rem,4.4vw,2.42rem)"}}>🔋 {tName(
          "How far do you want to go with {name}?",
          "¿Hasta dónde quieres llegar con {name}?",
          "Fin dove vuoi arrivare con {name}?",
          "Jusqu'où veux-tu aller avec {name} ?",
          "Jak daleko chcesz zajechać z {name}?",
          "Как далеко ты хочешь уехать на {name}?"
        )}</h1>
        <div style={{color:C.muted,fontSize:13,marginBottom:16}}>
          {t("We've already selected the ideal battery. If you want more range, you can choose to go further.","Ya hemos seleccionado la batería ideal. Si deseas más autonomía, puedes elegir ir más allá.","Abbiamo già selezionato la batteria ideale. Se desideri più autonomia, puoi scegliere di andare oltre.")}
        </div>
        {stdBatt && (
          <div onClick={()=>upd("battery",stdBattId)} style={{background:cfg.battery===stdBattId?"linear-gradient(135deg,rgba(46,204,113,.10),rgba(46,204,113,.02))":"#1a1a1a",border:cfg.battery===stdBattId?"2px solid #2ECC71":"1.5px solid #333",boxShadow:cfg.battery===stdBattId?GREEN_SEL.boxShadow:"none",borderRadius:16,padding:20,marginBottom:16,display:"flex",gap:16,alignItems:"center",cursor:"pointer"}}>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                <div style={{color:cfg.battery===stdBattId?C.gold:C.white,fontWeight:800,fontSize:15}}>{t(stdBatt.en, stdBatt.es, stdBatt.it)}</div>
                {stdBattId==="48v150a-litio" && <span style={{background:"linear-gradient(135deg,#3a7d44,#2d9e3a)",color:"#fff",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:6}}>{t("TAAAC's Choice","Elección TAAAC","Scelta TAAAC")} ✓</span>}
                {cfg.battery===stdBattId && <span style={{background:"rgba(46,204,113,.15)",color:"#2ECC71",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:6}}>✓ {t("Selected","Seleccionado","Selezionato")}</span>}
              </div>
              <div style={{color:C.muted,fontSize:13,lineHeight:1.6}}>{t(stdBatt.descEn||"", stdBatt.descEs||"", stdBatt.descIt||"")}</div>
              {stdBattId==="48v150a-litio" && <div style={{color:C.goldLight,fontSize:12,fontWeight:600,marginTop:6}}>{t("Recommended for daily use.","Recomendada para el uso diario.","Consigliata per l'uso quotidiano.")}</div>}
              {stdBattId==="48v150a-litio" && <button style={{background:"transparent",border:"1px solid #3a7d44",color:"#3a7d44",borderRadius:8,padding:"4px 10px",cursor:"pointer",fontSize:11,marginTop:8}} onClick={(e)=>{e.stopPropagation();setShowTip(true);}}>
                💡 {t("Read our advice","Lee nuestro consejo","Leggi il nostro consiglio")}
              </button>}
            </div>
          </div>
        )}
        {showTip&&(
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
            <div style={{background:C.card,border:"1.5px solid #C9A84C",borderRadius:20,padding:28,maxWidth:500}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <span style={{color:C.gold,fontWeight:700,fontSize:16}}>💡 {t("Advice","Consejo","Consiglio")}</span>
                <button style={{background:"transparent",border:"none",color:C.muted,fontSize:22,cursor:"pointer"}} onClick={()=>setShowTip(false)}>✕</button>
              </div>
              <p style={{color:C.white,lineHeight:1.85,fontSize:13,marginBottom:12}}>
                {t("We recommend a lithium battery because it lasts much longer, with over 3,000 charge cycles. It also charges faster, requires less maintenance, and lithium loses very little charge if the golf car sits idle for weeks. Ideal where heat and humidity are high.",
                "Recomendamos una batería de litio porque dura mucho más, con más de 3.000 ciclos de carga. Además se recarga más rápido, requiere menos mantenimiento, y el litio pierde muy poca carga si el golf car permanece parado semanas. Ideal donde el calor y la humedad son elevados.",
                "Ti consigliamo una batteria al litio perché dura molto più a lungo, con oltre 3.000 cicli di ricarica. Si ricarica più velocemente, richiede meno manutenzione e il litio perde pochissima carica se il golf cart rimane fermo per settimane. Ideale dove il caldo e l'umidità sono elevati.")}
              </p>
            </div>
          </div>
        )}
        {!showBattOpts ? (
          <div style={{textAlign:"center",marginBottom:16}}>
            <button style={{...S.goldBtn,width:"100%",maxWidth:420}} onClick={()=>setShowBattOpts(true)}>
              ⚙️ {t("Other battery options","Otras opciones de batería","Altre opzioni batteria")}
            </button>
          </div>
        ) : (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <div style={{color:C.muted,fontSize:13}}>{t("Choose your battery","Elige tu batería","Scegli la batteria")}</div>
              <button style={S.outBtn} onClick={()=>setShowBattOpts(false)}>✕ {t("Close","Cerrar","Chiudi")}</button>
            </div>
            <div style={{...S.grid2,marginBottom:16}}>
              {BATTERIES.filter(b=>b.id!==stdBattId).map(b=>{
                const bp = batteryPrice(cfg.seats, b.id);
                return (
                <div key={b.id} style={{...S.card(cfg.battery===b.id),...(cfg.battery===b.id?GREEN_SEL:{})}} onClick={()=>upd("battery",b.id)}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div style={{color:cfg.battery===b.id?C.gold:C.white,fontWeight:700,fontSize:13,marginBottom:3}}>{t(b.en, b.es, b.it)}</div>
                    {bp==="onrequest"
                      ? <span style={{color:C.gold,fontSize:11,fontWeight:700,marginLeft:8,whiteSpace:"nowrap"}}>{t("On Request","Bajo Pedido","Su Richiesta")}</span>
                      : (bp>0 && <span style={{color:C.goldLight,fontSize:12,fontWeight:800,marginLeft:8}}>+${bp}</span>)}
                  </div>
                  <div style={{color:C.muted,fontSize:12,marginTop:3}}>{t(b.descEn||"", b.descEs||"", b.descIt||"")}</div>
                </div>
                );})}
            </div>
          </div>
        )}

        <div style={{borderTop:"1px solid #222",marginTop:8,paddingTop:20}}>
          {/* MOTOR */}
          <h2 style={{...S.title,fontSize:"clamp(1.65rem,4.4vw,2.42rem)"}}>⚡ {tName(
            "How much energy do you want to give {name}?",
            "¿Cuánta energía quieres darle a {name}?",
            "Quanta energia vuoi dare a {name}?",
            "Combien d'énergie veux-tu donner à {name} ?",
            "Ile energii chcesz dać {name}?",
            "Сколько энергии ты хочешь дать {name}?"
          )}</h2>
          <div style={{color:C.muted,fontSize:13,marginBottom:16}}>
            {t("We've already chosen the ideal power for daily use. Want a bit more? The choice is yours.","Ya hemos elegido la potencia ideal para el uso diario. ¿Quieres algo más? La elección es tuya.","Abbiamo già scelto la potenza ideale per l'uso quotidiano. Vuoi qualcosa in più? La scelta è tua.")}
          </div>
          {stdMotor && (
            <div onClick={()=>upd("motor",defaultMotorFor(cfg.model,cfg.seats))} style={{background:(cfg.motor===defaultMotorFor(cfg.model,cfg.seats))?"linear-gradient(135deg,rgba(46,204,113,.10),rgba(46,204,113,.02))":"#1a1a1a",border:(cfg.motor===defaultMotorFor(cfg.model,cfg.seats))?"2px solid #2ECC71":"1.5px solid #333",boxShadow:(cfg.motor===defaultMotorFor(cfg.model,cfg.seats))?GREEN_SEL.boxShadow:"none",borderRadius:16,padding:20,marginBottom:16,display:"flex",gap:16,alignItems:"center",cursor:"pointer"}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                  <div style={{color:(cfg.motor===defaultMotorFor(cfg.model,cfg.seats))?C.gold:C.white,fontWeight:800,fontSize:15}}>{t(stdMotor.en, stdMotor.es, stdMotor.it)}</div>
                  <span style={{background:"linear-gradient(135deg,#3a7d44,#2d9e3a)",color:"#fff",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:6}}>{t("TAAAC's Choice","Elección TAAAC","Scelta TAAAC")} ✓</span>
                  {(cfg.motor===defaultMotorFor(cfg.model,cfg.seats)) && <span style={{background:"rgba(46,204,113,.15)",color:"#2ECC71",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:6}}>✓ {t("Selected","Seleccionado","Selezionato")}</span>}
                </div>
                <div style={{color:C.muted,fontSize:13,lineHeight:1.6}}>{t(stdMotor.descEn, stdMotor.descEs, stdMotor.descIt)}</div>
                <div style={{color:C.goldLight,fontSize:12,fontWeight:600,marginTop:6}}>{t("Our recommended balance between performance, efficiency and daily use.","Nuestro equilibrio recomendado entre rendimiento, eficiencia y uso diario.","Il nostro equilibrio consigliato tra prestazioni, efficienza e utilizzo quotidiano.")}</div>
              </div>
            </div>
          )}
          {!showMotorOpts ? (
            <div style={{textAlign:"center",marginBottom:16}}>
              <button style={{...S.goldBtn,width:"100%",maxWidth:420}} onClick={()=>setShowMotorOpts(true)}>
                ⚙️ {t("Other motor options","Otras opciones de motor","Altre opzioni motore")}
              </button>
            </div>
          ) : (
            <div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                <div style={{color:C.muted,fontSize:13}}>{t("Choose your motor","Elige tu motor","Scegli il motore")}</div>
                <button style={S.outBtn} onClick={()=>setShowMotorOpts(false)}>✕ {t("Close","Cerrar","Chiudi")}</button>
              </div>
              <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:16}}>
                {MOTORS.map(m=>{
                  const mp = motorPrice(cfg.model, cfg.seats, m.id);
                  return (
                    <div key={m.id} style={{...S.card(cfg.motor===m.id),...(cfg.motor===m.id?GREEN_SEL:{}),flex:1,minWidth:120,position:"relative"}} onClick={()=>upd("motor",m.id)}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                        <div style={{color:cfg.motor===m.id?C.gold:C.white,fontWeight:900,fontSize:20}}>{t(m.en, m.es, m.it)}</div>
                        {mp>0&&<span style={{color:C.goldLight,fontSize:12,fontWeight:800,marginLeft:8}}>+${mp}</span>}
                      </div>
                      <div style={{color:C.muted,fontSize:12,marginTop:3}}>{t(m.descEn, m.descEs, m.descIt)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div style={{marginTop:24,display:"flex",justifyContent:"space-between"}}>
          <button style={S.outBtn} onClick={()=>{setStep(4);window.scrollTo({top:0,behavior:"smooth"});}}>← {t("Back","Atrás","Indietro")}</button>
          <button style={S.goldBtn} onClick={()=>{setStep(6);window.scrollTo({top:0,behavior:"smooth"});}}>
            {t("Next","Siguiente","Avanti")} →
          </button>
        </div>
      </div>
    );
  }

// Step 6 — Options
  if(step===6) {
    const solarPanel = OPTIONAL_ITEMS.find(o=>o.always);
    return (
      <div>
        <SummaryBar/>
        <h1 style={S.title}>{tName(
          "There's something we've already chosen for {name}.",
          "Hay algo que ya hemos elegido para {name}.",
          "C'è qualcosa che abbiamo già scelto per {name}.",
          "Il y a quelque chose que nous avons déjà choisi pour {name}.",
          "Jest coś, co już wybraliśmy dla {name}.",
          "Есть кое-что, что мы уже выбрали для {name}."
        )}</h1>
        {solarPanel && (
          <div style={{background:"linear-gradient(135deg,#C9A84C20,#3a7d4420)",border:"2px solid",borderImage:"linear-gradient(135deg,#C9A84C,#3a7d44) 1",borderRadius:16,padding:20,marginBottom:28,display:"flex",gap:16,alignItems:"center",boxShadow:"0 0 20px #C9A84C22"}}>
            <div style={{background:"#070707",borderRadius:12,display:"flex",justifyContent:"center",alignItems:"center",minWidth:90,minHeight:90,overflow:"hidden",flexShrink:0}}>
              <Img k={solarPanel.imgKey} style={{width:"100%",maxHeight:100}}/>
            </div>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6,flexWrap:"wrap"}}>
                <div style={{color:C.gold,fontWeight:800,fontSize:15}}>{t("Energy from the sun. Included.","Energía del sol. Incluida.","Energia dal sole. Inclusa.")}</div>
                <span style={{background:"linear-gradient(135deg,#C9A84C,#3a7d44)",color:"#fff",fontWeight:700,fontSize:10,padding:"3px 10px",borderRadius:8}}>☀️ {t("Always Included","Siempre Incluido","Sempre Incluso")}</span>
              </div>
              <div style={{color:C.white,fontSize:14,fontWeight:500,lineHeight:1.7}}>{t("Every Golf Cart is born with a solar panel included. Because under the Caribbean sun, for us, it simply made sense.","Todo Golf Cart nace con panel solar incluido. Porque bajo el sol del Caribe, para nosotros, simplemente tenía sentido.","Ogni Golf Cart nasce con pannello solare incluso. Perché sotto il sole dei Caraibi, per noi, aveva semplicemente senso.")}</div>
            </div>
          </div>
        )}
        <div style={{color:C.goldLight,fontSize:14,fontWeight:600,marginBottom:16,textAlign:"center"}}>
          {tName(
            "{name} already has everything it needs. Now choose what you desire.",
            "{name} ya tiene todo lo que necesita. Ahora elige lo que deseas.",
            "{name} ha già tutto ciò che serve. Ora scegli ciò che desideri.",
            "{name} a déjà tout ce qu'il faut. Maintenant choisis ce que tu désires.",
            "{name} ma już wszystko, czego potrzebuje. Teraz wybierz to, czego pragniesz.",
            "У {name} уже есть всё необходимое. Теперь выбери то, что желаешь."
          )}
        </div>
        {!showOptionals ? (
          <div style={{display:"flex",flexDirection:"column",gap:14,alignItems:"center",marginTop:8}}>
            <button style={{...S.goldBtn,width:"100%",maxWidth:420,padding:"14px 24px",fontSize:15}} onClick={()=>setShowOptionals(true)}>
              ⚙️ {t("Add more options","Añadir más opcionales","Aggiungi altri optional")}
            </button>
            <div style={{color:C.muted,fontSize:13,fontWeight:500}}>{t("Customize your golf cart with accessories","Personaliza tu golf cart con accesorios","Personalizza il tuo golf cart con accessori")}</div>
          </div>
        ) : (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <div style={{color:C.muted,fontSize:13}}>{t("Select the options you want to add","Seleccione las opciones que desea añadir","Seleziona le opzioni che vuoi aggiungere")}</div>
              <button style={S.outBtn} onClick={()=>setShowOptionals(false)}>✕ {t("Close","Cerrar","Chiudi")}</button>
            </div>
            <style>{CF_CSS}</style>
            <div className="cf-grid2 cf-opt">
              {OPTIONAL_ITEMS.filter(o=>!o.always && (o.id!=="rear-platform" || cfg.seats==="2+2" || cfg.seats==="4+2")).map((o,i)=>{
                const sel=cfg.optionals.includes(o.id);
                return (
                  <button key={o.id} type="button" className={"cf-pod"+(sel?" on":"")} onClick={()=>toggleOpt(o.id)} aria-pressed={sel}>
                    <div className="cf-wrap"><div className="cf-obj" style={{animationDelay:(-(i%5)*0.8)+"s"}}><Img k={o.imgKey} eager={false} style={{width:"100%",height:"100%"}}/></div><span className="cf-chk">✓</span></div>
                    <div className="cf-lbl">{t(o.en, o.es, o.it)}</div>
                    <div className="cf-pr">+${o.price}</div>
                    <div className="cf-desc">{t(o.descEn, o.descEs, o.descIt)}</div>
                    {o.noteEn&&<span style={{color:C.gold,fontSize:9}}>⚠️ {t(o.noteEn,o.noteEs,o.noteIt)}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div style={{marginTop:28,display:"flex",justifyContent:"space-between"}}>
          <button style={S.outBtn} onClick={()=>{setStep(5);window.scrollTo({top:0,behavior:"smooth"});}}>← {t("Back","Atrás","Indietro")}</button>
          <button style={S.goldBtn} onClick={()=>{setStep(7);window.scrollTo({top:0,behavior:"smooth"});}}>{t("Continue","Continuar","Continua")} →</button>
        </div>
      </div>
    );
  }

  // Step 7 — Summary
  // Step 7 — Summary & Request Quote (riepilogo unificato con richiesta preventivo, include l'apertura celebrativa)
  if(step===7) {
    return (
      <CustomerForm
        onSubmit={(action)=>{
          if(action==="back") setStep(6);
          else { setPage("home"); setStep(0); setShowOptionals(false); }
        }}
        totalPrice={totalPrice()}
        model={model}
        cfg={cfg}
        lang={lang}
        BATTERIES={BATTERIES}
        MOTORS={MOTORS}
        SEAT_TYPES={SEAT_TYPES}
        TIRES={TIRES}
        STEERING={STEERING}
        WINDSHIELDS={WINDSHIELDS}
        OPTIONAL_ITEMS={OPTIONAL_ITEMS}
        ru={ru}
        fr={fr}
        pl={pl}
        Img={Img}
        cartDisplayName={cartDisplayName}
        PaintedCart={PaintedCart}
        quoteD={{model, SEAT_PRICE_EXTRA, TIRE_PRICE_EXTRA, BATTERIES, MOTORS, SEAT_TYPES, TIRES, STEERING, WINDSHIELDS, OPTIONAL_ITEMS, motorPrice, batteryPrice, seatTypePrice}}
      />
    );
  }

  return null;
}
ConfiguratorPage.propTypes = {
  t: PropTypes.func.isRequired,
  tName: PropTypes.func.isRequired,
  S: PropTypes.object.isRequired,
  C: PropTypes.object.isRequired,
  setPage: PropTypes.func.isRequired,
  step: PropTypes.number.isRequired,
  setStep: PropTypes.func.isRequired,
  cfg: PropTypes.object.isRequired,
  setCfg: PropTypes.func.isRequired,
  upd: PropTypes.func.isRequired,
  lang: PropTypes.string.isRequired,
  totalPrice: PropTypes.func.isRequired,
  showOptionals: PropTypes.bool.isRequired,
  setShowOptionals: PropTypes.func.isRequired,
  MODELS: PropTypes.array.isRequired,
  SEATS_OPTIONS: PropTypes.array.isRequired,
  SEAT_PRICE_EXTRA: PropTypes.object.isRequired,
  TIRE_PRICE_EXTRA: PropTypes.object.isRequired,
  BATTERIES: PropTypes.array.isRequired,
  MOTORS: PropTypes.array.isRequired,
  SEAT_TYPES: PropTypes.array.isRequired,
  TIRES: PropTypes.array.isRequired,
  STEERING: PropTypes.array.isRequired,
  WINDSHIELDS: PropTypes.array.isRequired,
  OPTIONAL_ITEMS: PropTypes.array.isRequired,
  RAL_COLORS: PropTypes.array.isRequired,
  SEAT_COLORS: PropTypes.array.isRequired,
  Img: PropTypes.elementType.isRequired,
  GolfCartPreview: PropTypes.elementType.isRequired,
  defaultMotorFor: PropTypes.func.isRequired,
  defaultBatteryFor: PropTypes.func.isRequired,
  motorPrice: PropTypes.func.isRequired,
  batteryPrice: PropTypes.func.isRequired,
  seatTypePrice: PropTypes.func.isRequired,
  toggleOpt: PropTypes.func.isRequired,
  ru: PropTypes.func.isRequired,
  fr: PropTypes.func.isRequired,
  pl: PropTypes.func.isRequired,
  tNamePrefix: PropTypes.func.isRequired,
  cartDisplayName: PropTypes.string.isRequired,
  SummaryBar: PropTypes.elementType.isRequired,
  showSeatOpts: PropTypes.bool.isRequired,
  setShowSeatOpts: PropTypes.func.isRequired,
  showSteerOpts: PropTypes.bool.isRequired,
  setShowSteerOpts: PropTypes.func.isRequired,
  showOtherInch: PropTypes.bool.isRequired,
  setShowOtherInch: PropTypes.func.isRequired,
  showGrass: PropTypes.bool.isRequired,
  setShowGrass: PropTypes.func.isRequired,
  showWindOpts: PropTypes.bool.isRequired,
  setShowWindOpts: PropTypes.func.isRequired,
  showTip: PropTypes.bool.isRequired,
  setShowTip: PropTypes.func.isRequired,
  showBattOpts: PropTypes.bool.isRequired,
  setShowBattOpts: PropTypes.func.isRequired,
  showMotorOpts: PropTypes.bool.isRequired,
  setShowMotorOpts: PropTypes.func.isRequired,
  prevPage: PropTypes.string.isRequired,
};

export default ConfiguratorPage;
