import PropTypes from "prop-types";
import { useState, useEffect } from "react";

function FAQPage({ t, S, C, setPage }) {
  const [openIdx, setOpenIdx] = useState(null);

  const faqs = [
    {
      q: {en:"What payment methods do you accept?", es:"¿Qué métodos de pago aceptan?", it:"Quali metodi di pagamento accettate?"},
      a: {
        en:"We accept bank transfer, Visa, Mastercard, Revolut, and Wise. Payment can be made in US Dollars. We also accept Euros, Dominican Pesos, or other currencies upon request.",
        es:"Aceptamos transferencia bancaria, Visa, Mastercard, Revolut y Wise. El pago puede realizarse en dólares estadounidenses. También aceptamos euros, pesos dominicanos u otras monedas bajo petición.",
        it:"Accettiamo bonifico bancario, Visa, Mastercard, Revolut e Wise. Il pagamento può essere effettuato in dollari americani. Accettiamo anche euro, pesos dominicani o altre valute su richiesta."
      }
    },
    {
      q: {en:"How long does delivery take?", es:"¿Cuánto tiempo tarda la entrega?", it:"Quanto tempo richiede la consegna?"},
      a: {
        en:"Delivery takes approximately 60 days after the initial 50% payment. This is because each golf cart is custom-built according to your configuration.",
        es:"La entrega tarda aproximadamente 60 días tras el primer pago del 50%. Esto se debe a que cada golf cart se construye según su configuración personalizada.",
        it:"La consegna richiede circa 60 giorni dal primo pagamento del 50%. Questo perché ogni golf cart viene costruito su misura in base alla tua configurazione."
      }
    },
    {
      q: {en:"Do you deliver across the Dominican Republic?", es:"¿Entregan en toda la República Dominicana?", it:"Consegnate in tutta la Repubblica Dominicana?"},
      a: {
        en:"Yes, we deliver across the entire Dominican Republic. Standard delivery included in the price covers the Bayahibe and Dominicus area; for other locations, the delivery cost is calculated separately based on distance.",
        es:"Sí, entregamos en toda la República Dominicana. La entrega estándar incluida en el precio cubre el área de Bayahibe y Dominicus; para otras zonas, el costo de entrega se calcula aparte según la distancia.",
        it:"Sì, consegniamo in tutta la Repubblica Dominicana. La consegna standard inclusa nel prezzo copre l'area di Bayahibe e Dominicus; per le altre zone il costo di consegna viene calcolato a parte in base alla distanza."
      }
    },
    {
      q: {en:"Can I test a golf cart before buying?", es:"¿Puedo probar un golf cart antes de comprar?", it:"Posso provare un golf cart prima di acquistare?"},
      a: {
        en:"Yes, you can request a test drive on a similar model. However, it is not possible to see the exact golf cart you ordered before delivery, as each configured cart is built to order. The only exception is for pre-configured models available in our showroom.",
        es:"Sí, puede solicitar una prueba de manejo en un modelo similar. Sin embargo, no es posible ver el golf cart exacto que ordenó antes de la entrega, ya que cada carrito configurado se construye bajo pedido. La única excepción son los modelos preconfigurados disponibles en nuestro showroom.",
        it:"Sì, puoi richiedere un giro di prova su un modello simile. Non è però possibile vedere il golf cart esatto ordinato prima della consegna, poiché ogni cart configurato viene costruito su ordinazione. L'unica eccezione è per i modelli già configurati disponibili in vetrina."
      }
    },
    {
      q: {en:"What is the battery range?", es:"¿Cuál es la autonomía de la batería?", it:"Qual è l'autonomia della batteria?"},
      a: {
        en:"The realistic range is approximately 70–80 km per charge. With the 500W solar panel included on every golf cart, in 2 hours of full sun you recover approximately 0.7–0.9 kWh, equivalent to about 7–12 extra km.",
        es:"La autonomía realista es de aproximadamente 70–80 km por carga. Con el panel solar de 500W incluido en cada golf cart, en 2 horas de sol pleno se recuperan aproximadamente 0,7–0,9 kWh, equivalentes a unos 7–12 km adicionales.",
        it:"L'autonomia realistica è di circa 70–80 km per carica. Con il pannello solare da 500W incluso su ogni golf cart, in 2 ore di sole pieno si recuperano circa 0,7–0,9 kWh, equivalenti a circa 7–12 km aggiuntivi."
      }
    },
    {
      q: {en:"Can the solar panel fully charge the battery?", es:"¿El panel solar puede cargar completamente la batería?", it:"Il pannello solare può caricare completamente la batteria?"},
      a: {
        en:"The solar panel alone can fully recharge the battery in approximately 4 days of full sun without using the golf cart. It is designed to extend range and reduce consumption, not as the primary charging source.",
        es:"El panel solar por sí solo puede recargar completamente la batería en aproximadamente 4 días de sol pleno sin usar el golf cart. Está diseñado para extender la autonomía y reducir el consumo, no como fuente principal de carga.",
        it:"Il pannello solare da solo può ricaricare completamente la batteria in circa 4 giorni di sole pieno senza utilizzare il golf cart. È progettato per estendere l'autonomia e ridurre i consumi, non come fonte primaria di ricarica."
      }
    },
    {
      q: {en:"How long does the battery last over time?", es:"¿Cuánto dura la batería con el tiempo?", it:"Quanto dura la batteria nel tempo?"},
      a: {
        en:"A lithium battery of this type lasts approximately 5–8 years, and even longer if you avoid fully discharging it regularly.",
        es:"Una batería de litio de este tipo dura aproximadamente 5–8 años, e incluso más si evita descargarla por completo con regularidad.",
        it:"Una batteria al litio di questo tipo dura circa 5–8 anni, anche di più se si evita di scaricarla completamente in modo regolare."
      }
    },
    {
      q: {en:"What is included in the base price?", es:"¿Qué incluye el precio base?", it:"Cosa è incluso nel prezzo base?"},
      a: {
        en:"The base price includes the golf cart with standard options and the 500W solar panel on the roof. Standard delivery for the Bayahibe and Dominicus area is also included; for other areas of the Dominican Republic, the delivery cost is calculated separately.",
        es:"El precio base incluye el golf cart con las opciones estándar y el panel solar de 500W en el techo. También está incluida la entrega estándar para el área de Bayahibe y Dominicus; para otras zonas de la República Dominicana, el costo de entrega se calcula aparte.",
        it:"Il prezzo base include il golf cart con le opzioni standard e il pannello solare da 500W sul tetto. È inclusa anche la consegna standard per l'area di Bayahibe e Dominicus; per le altre zone della Repubblica Dominicana il costo di consegna viene calcolato a parte."
      }
    },
    {
      q: {en:"What is the warranty?", es:"¿Cuál es la garantía?", it:"Qual è la garanzia?"},
      a: {
        en:"The warranty period is 12 months. During this period, if any spare part breaks due to causes not attributable to damage caused by the user, the seller will replace the part free of charge, based on photos of the damaged components provided by the buyer.",
        es:"El período de garantía es de 12 meses. Durante este período, si alguna pieza de repuesto se rompe por causas no imputables a daños provocados por el usuario, el vendedor sustituirá la pieza de forma gratuita, según las fotos de los componentes dañados proporcionadas por el comprador.",
        it:"Il periodo di garanzia è di 12 mesi. Durante questo periodo, se un qualsiasi pezzo di ricambio si rompe per cause non imputabili a danni provocati dall'utente, il venditore sostituirà gratuitamente il pezzo, sulla base delle foto dei componenti danneggiati fornite dall'acquirente."
      }
    },
    {
      q: {en:"Can I request maintenance for my golf cart?", es:"¿Puedo solicitar mantenimiento para mi golf cart?", it:"Posso richiedere manutenzione per il mio golf cart?"},
      a: {
        en:"Yes, you can request maintenance through the website under the 'Service' section. We also offer repair services for golf carts not purchased from us, subject to prior assessment.",
        es:"Sí, puede solicitar mantenimiento a través del sitio web en la sección 'Servicio'. También ofrecemos servicios de reparación para golf carts no adquiridos con nosotros, previa evaluación.",
        it:"Sì, puoi richiedere manutenzione tramite il sito nella sezione 'Assistenza'. Offriamo anche riparazioni per golf cart non acquistati da noi, previa valutazione."
      }
    },
    {
      q: {en:"Can I modify my configuration after ordering?", es:"¿Puedo modificar mi configuración tras el pedido?", it:"Posso modificare la configurazione dopo l'ordine?"},
      a: {
        en:"Yes, modifications can be requested up to 7 days after the initial 50% payment.",
        es:"Sí, se pueden solicitar modificaciones hasta 7 días después del primer pago del 50%.",
        it:"Sì, è possibile richiedere modifiche fino a 7 giorni dopo il primo pagamento del 50%."
      }
    },
    {
      q: {en:"Can I add options after delivery?", es:"¿Puedo añadir opciones después de la entrega?", it:"Posso aggiungere optional dopo la consegna?"},
      a: {
        en:"Yes, you can add options after delivery. These will require a separate payment and a new quote.",
        es:"Sí, puede añadir opciones después de la entrega. Esto requerirá un pago adicional y un nuevo presupuesto.",
        it:"Sì, è possibile aggiungere optional dopo la consegna. Sarà necessario un pagamento separato e un nuovo preventivo."
      }
    },
    {
      q: {en:"Is the quote binding?", es:"¿El presupuesto es vinculante?", it:"Il preventivo è vincolante?"},
      a: {
        en:"No, the quote itself is not binding. After placing your order, you have a 14-day window before the initial 50% payment becomes binding, giving you time to confirm every detail of your custom golf cart.",
        es:"No, el presupuesto en sí no es vinculante. Tras realizar el pedido, dispone de 14 días antes de que el primer pago del 50% se vuelva vinculante, lo que le da tiempo para confirmar cada detalle de su golf cart personalizado.",
        it:"No, il preventivo in sé non è vincolante. Dopo aver effettuato l'ordine, hai 14 giorni prima che il primo pagamento del 50% diventi vincolante, così hai il tempo di confermare ogni dettaglio del tuo golf cart personalizzato."
      }
    },
    {
      q: {en:"What happens if I cancel my order?", es:"¿Qué pasa si cancelo mi pedido?", it:"Cosa succede se annullo il mio ordine?"},
      a: {
        en:"If you cancel within 14 days of placing your order, no fee applies. After that period, once the initial 50% payment is binding, cancelling will retain 50% of that first payment as a cancellation fee.",
        es:"Si cancela dentro de los 14 días posteriores al pedido, no se aplica ningún cargo. Pasado ese período, una vez que el primer pago del 50% es vinculante, la cancelación retendrá el 50% de ese primer pago como penalización.",
        it:"Se annulli entro 14 giorni dall'ordine, non viene applicata alcuna penale. Trascorso questo periodo, una volta che il primo pagamento del 50% è vincolante, l'annullamento comporterà la trattenuta del 50% di quel primo pagamento come penale di cancellazione."
      }
    },
    {
      q: {en:"Is financing available?", es:"¿Hay posibilidad de financiación?", it:"È possibile un finanziamento?"},
      a: {
        en:"Yes, it is possible to finance the purchase through installment payments, to be agreed upon at the time of purchase.",
        es:"Sí, es posible financiar la compra mediante pagos a plazos, a acordar en el momento de la compra.",
        it:"Sì, è possibile finanziare l'acquisto tramite rate di pagamento, da concordare al momento dell'acquisto."
      }
    },
    {
      q: {en:"What is the maximum speed and passenger capacity?", es:"¿Cuál es la velocidad máxima y capacidad de pasajeros?", it:"Qual è la velocità massima e la capacità passeggeri?"},
      a: {
        en:"The maximum speed is 30 km/h. The passenger capacity depends on the number of seats chosen during configuration.",
        es:"La velocidad máxima es de 30 km/h. La capacidad de pasajeros depende del número de asientos elegidos durante la configuración.",
        it:"La velocità massima è di 30 km/h. La capacità passeggeri dipende dal numero di posti scelti durante la configurazione."
      }
    },
    {
      q: {en:"Can I use the golf cart in the rain?", es:"¿Puedo usar el golf cart bajo la lluvia?", it:"Posso usare il golf cart sotto la pioggia?"},
      a: {
        en:"Yes, the golf cart can be used in the rain. For added protection, you can add rain covers from the optional accessories section.",
        es:"Sí, el golf cart se puede usar bajo la lluvia. Para mayor protección, puede añadir cubiertas antiluvia desde la sección de opcionales.",
        it:"Sì, il golf cart può essere utilizzato sotto la pioggia. Per una protezione maggiore, è possibile aggiungere coperture anti-pioggia dalla sezione optional."
      }
    },
    {
      q: {en:"Is the golf cart street legal? Do I need insurance?", es:"¿El golf cart es legal en la vía pública? ¿Necesito seguro?", it:"Il golf cart è omologato per la strada? Serve l'assicurazione?"},
      a: {
        en:"The golf cart is approved for road use. However, TAAAC Solutions declines all responsibility for use that does not comply with the laws and regulations of the Dominican Republic. It is the buyer's responsibility to ensure compliance with local regulations regarding insurance, licensing, and road use.",
        es:"El golf cart está homologado para circular por la vía pública. Sin embargo, TAAAC Solutions declina toda responsabilidad por un uso que no cumpla con las leyes y reglamentos de la República Dominicana. Es responsabilidad del comprador asegurarse del cumplimiento de la normativa local en materia de seguro, licencias y uso vial.",
        it:"Il golf cart è omologato per la circolazione su strada. Tuttavia, TAAAC Solutions declina ogni responsabilità per un utilizzo non conforme alle leggi e ai regolamenti della Repubblica Dominicana. È responsabilità dell'acquirente garantire il rispetto delle normative locali in materia di assicurazione, patente e circolazione."
      }
    },
    {
      q: {en:"What is the difference between TAAAC Basic, TAAAC Care and TAAAC Care Plus?", es:"¿Qué diferencia hay entre TAAAC Basic, TAAAC Care y TAAAC Care Plus?", it:"Che differenza c'è tra TAAAC Basic, TAAAC Care e TAAAC Care Plus?"},
      a: {
        en:"TAAAC Basic ($99/year) includes 2 at-home maintenance visits per year scheduled by TAAAC, complete technical checks, a technical report and digital history. TAAAC Care ($149/year) adds direct booking with priority access and WhatsApp technical support. TAAAC Care Plus ($249/year) adds a courtesy golf cart, up to 25% off spare parts, pickup and return, and priority WhatsApp response.",
        es:"TAAAC Basic ($99/año) incluye 2 mantenimientos anuales a domicilio programados por TAAAC, controles técnicos completos, informe técnico e historial digital. TAAAC Care ($149/año) añade reserva directa con acceso prioritario y asistencia técnica por WhatsApp. TAAAC Care Plus ($249/año) añade golf cart de cortesía, hasta un 25% de descuento en repuestos, recogida y entrega, y respuesta prioritaria por WhatsApp.",
        it:"TAAAC Basic ($99/anno) include 2 manutenzioni annuali a domicilio programmate da TAAAC, controlli tecnici completi, report tecnico e storico digitale. TAAAC Care ($149/anno) aggiunge la prenotazione diretta con accesso prioritario e l'assistenza tecnica WhatsApp. TAAAC Care Plus ($249/anno) aggiunge golf cart di cortesia, sconto fino al 25% sui ricambi, ritiro e riconsegna e risposta prioritaria WhatsApp."
      }
    },
    {
      q: {en:"How does the TAAAC Care Plus courtesy golf cart work?", es:"¿Cómo funciona el golf cart de cortesía de TAAAC Care Plus?", it:"Come funziona il golf cart di cortesia di TAAAC Care Plus?"},
      a: {
        en:"If your golf cart's repair takes at least 24 hours, we provide a courtesy golf cart at no extra cost until the repair is completed, subject to availability. The service covers Bayahibe, Dominicus and Casa de Campo. Charging the courtesy vehicle is the customer's responsibility, and the vehicle is checked together at handover and return.",
        es:"Si la reparación de tu golf cart requiere al menos 24 horas, te damos un golf cart de cortesía sin costes adicionales hasta el final de la reparación, según disponibilidad. El servicio cubre Bayahibe, Dominicus y Casa de Campo. La recarga del vehículo de cortesía corre a cargo del cliente y el vehículo se revisa juntos en la entrega y en la devolución.",
        it:"Se la riparazione del tuo golf cart richiede almeno 24 ore, ti diamo un golf cart di cortesia senza costi aggiuntivi fino alla fine della riparazione, secondo disponibilità. Il servizio copre Bayahibe, Dominicus e Casa de Campo. La ricarica del veicolo sostitutivo è a carico del cliente e il veicolo viene controllato insieme alla consegna e alla restituzione."
      }
    },
    {
      q: {en:"Is there a discount for paying TAAAC Care for 3 years?", es:"¿Hay descuento si pago TAAAC Care por 3 años?", it:"C'è uno sconto se pago TAAAC Care per 3 anni?"},
      a: {
        en:"Yes. TAAAC Solutions customers who pay three years in advance pay $250 for Basic (instead of $297), $370 for Care (instead of $447) and $620 for Care Plus (instead of $747).",
        es:"Sí. Los clientes de TAAAC Solutions que pagan tres años por adelantado pagan $250 por Basic (en lugar de $297), $370 por Care (en lugar de $447) y $620 por Care Plus (en lugar de $747).",
        it:"Sì. I clienti TAAAC Solutions che pagano tre anni in anticipo pagano $250 per Basic (invece di $297), $370 per Care (invece di $447) e $620 per Care Plus (invece di $747)."
      }
    },
    {
      q: {en:"Can I share my golf cart configuration?", es:"¿Puedo compartir la configuración de mi golf cart?", it:"Posso condividere la configurazione del mio golf cart?"},
      a: {
        en:"Yes. In the configurator summary, tap \"Share your configuration\": you get a link that reopens exactly the same golf cart, to send to family or partners via WhatsApp or email.",
        es:"Sí. En el resumen del configurador, toca \"Comparte tu configuración\": obtienes un enlace que abre exactamente el mismo golf cart, para enviarlo a tu familia o socios por WhatsApp o email.",
        it:"Sì. Nel riepilogo del configuratore tocca \"Condividi la tua configurazione\": ottieni un link che riapre esattamente lo stesso golf cart, da mandare a famiglia o soci su WhatsApp o via email."
      }
    },
  ];

  // Dati strutturati FAQPage per Google, nella lingua mostrata; rimossi quando si lascia la pagina
  const ldText = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": t(f.q.en, f.q.es, f.q.it),
      "acceptedAnswer": { "@type": "Answer", "text": t(f.a.en, f.a.es, f.a.it) }
    }))
  });
  useEffect(() => {
    try {
      let el = document.getElementById("faq-structured-data");
      if (!el) { el = document.createElement("script"); el.id = "faq-structured-data"; el.type = "application/ld+json"; document.head.appendChild(el); }
      el.textContent = ldText;
    } catch (e) { /* ignora */ }
  }, [ldText]);
  useEffect(() => () => { try { const el = document.getElementById("faq-structured-data"); if (el) el.remove(); } catch (e) { /* ignora */ } }, []);

  return (
    <div style={S.sec}>
      <div style={{color:C.gold,fontSize:10,letterSpacing:4,fontWeight:700,marginBottom:14,textTransform:"uppercase"}}>FAQ</div>
      <h1 style={S.title}>{t("Frequently Asked Questions","Preguntas Frecuentes","Domande Frequenti")}</h1>
      <div style={{color:C.muted,fontSize:13,marginBottom:24}}>{t("Everything you need to know about TAAAC Solutions","Todo lo que necesita saber sobre TAAAC Solutions","Tutto quello che devi sapere su TAAAC Solutions")}</div>
      <div style={S.goldLine}/>
      <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:32}}>
        {faqs.map((faq,i)=>(
          <div key={i} style={{background:C.card,border:"1px solid "+(openIdx===i?"#C9A84C":"#222"),borderRadius:14,overflow:"hidden",transition:"border .2s"}}>
            <div style={{padding:"16px 20px",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}} onClick={()=>setOpenIdx(openIdx===i?null:i)}>
              <div style={{color:openIdx===i?C.gold:C.white,fontWeight:600,fontSize:14,flex:1,paddingRight:12}}>{t(faq.q.en, faq.q.es, faq.q.it)}</div>
              <div style={{color:C.gold,fontSize:20,fontWeight:700,flexShrink:0}}>{openIdx===i?"−":"+"}</div>
            </div>
            {openIdx===i&&(
              <div style={{padding:"0 20px 16px",color:C.muted,fontSize:13,lineHeight:1.8,borderTop:"1px solid #222"}}>
                <div style={{paddingTop:12}}>{t(faq.a.en, faq.a.es, faq.a.it)}</div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div style={{background:"#C9A84C11",border:"1px solid #7a6230",borderRadius:14,padding:18,marginBottom:24}}>
        <div style={{color:C.gold,fontWeight:700,fontSize:13,marginBottom:6}}>⚖️ {t("Legal Disclaimer","Aviso Legal","Disclaimer Legale")}</div>
        <div style={{color:C.muted,fontSize:13,lineHeight:1.8}}>
          {t(
            "TAAAC Solutions declines all responsibility for use of the vehicle that does not comply with the laws, regulations, and requirements in force in the Dominican Republic or in any other country where the vehicle is used. It is the sole responsibility of the buyer to obtain any required insurance, licenses, or permits.",
            "TAAAC Solutions declina toda responsabilidad por el uso del vehículo que no cumpla con las leyes, reglamentos y requisitos vigentes en la República Dominicana o en cualquier otro país donde se utilice el vehículo. Es responsabilidad exclusiva del comprador obtener cualquier seguro, licencia o permiso requerido.",
            "TAAAC Solutions declina ogni responsabilità per l'utilizzo del veicolo non conforme alle leggi, ai regolamenti e ai requisiti vigenti nella Repubblica Dominicana o in qualsiasi altro paese in cui il veicolo viene utilizzato. È responsabilità esclusiva dell'acquirente ottenere qualsiasi assicurazione, licenza o permesso richiesto."
          )}
        </div>
      </div>
      <div style={{textAlign:"center",display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
        <button style={S.outBtn} onClick={()=>setPage("home")}>← {t("Back","Atrás","Indietro")}</button>
        <button style={S.goldBtn} onClick={()=>setPage("contact")}>📞 {t("Still have questions? Contact us","¿Tienes más preguntas? Contáctanos","Hai altre domande? Contattaci")}</button>
      </div>
    </div>
  );
}

FAQPage.propTypes = {
  t: PropTypes.func.isRequired,
  S: PropTypes.object.isRequired,
  C: PropTypes.object.isRequired,
  setPage: PropTypes.func.isRequired,
};

export default FAQPage;
