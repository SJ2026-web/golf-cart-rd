import PropTypes from "prop-types";

// Pagina locale Punta Cana / Bávaro / Cap Cana. Consegna e assistenza sono "su richiesta":
// la sede resta a Bayahibe. Prezzi letti da MODELS, mai scritti qui.
function GolfCartsPuntaCanaPage({ t, t6, S, C, navigateTo, MODELS, Img }) {
  const faqs = [
    { q: t6("Do you deliver golf carts to Punta Cana?","¿Entregan carritos de golf en Punta Cana?","Consegnate golf cart a Punta Cana?","Livrez-vous des voiturettes de golf à Punta Cana ?","Czy dostarczacie wózki golfowe do Punta Cana?","Вы доставляете гольф-кары в Punta Cana?"),
      a: t6("Yes, on request, from our base in Bayahibe. We also deliver to Bávaro and Cap Cana.","Sí, bajo pedido, desde nuestra base en Bayahibe. También entregamos en Bávaro y Cap Cana.","Sì, su richiesta, dalla nostra sede di Bayahibe. Consegniamo anche a Bávaro e Cap Cana.","Oui, sur demande, depuis notre base de Bayahibe. Nous livrons aussi à Bávaro et Cap Cana.","Tak, na życzenie, z naszej siedziby w Bayahibe. Dostarczamy również do Bávaro i Cap Cana.","Да, по запросу, из нашей базы в Bayahibe. Также доставляем в Bávaro и Cap Cana.") },
    { q: t6("How much does delivery to Punta Cana cost?","¿Cuánto cuesta la entrega en Punta Cana?","Quanto costa la consegna a Punta Cana?","Combien coûte la livraison à Punta Cana ?","Ile kosztuje dostawa do Punta Cana?","Сколько стоит доставка в Punta Cana?"),
      a: t6("It is quoted case by case, based on your location. We tell you the amount before you order.","Se cotiza caso por caso, según tu ubicación. Te indicamos el importe antes de la orden.","Si calcola caso per caso, in base alla località. Ti comunichiamo l'importo prima dell'ordine.","Elle est chiffrée au cas par cas, selon le lieu. Nous vous indiquons le montant avant la commande.","Wyceniamy ją indywidualnie, zależnie od lokalizacji. Kwotę podajemy przed zamówieniem.","Она рассчитывается индивидуально в зависимости от места. Сумму мы сообщаем до заказа.") },
    { q: t6("Do you have a shop in Punta Cana?","¿Tienen tienda en Punta Cana?","Avete un negozio a Punta Cana?","Avez-vous un magasin à Punta Cana ?","Czy macie sklep w Punta Cana?","У вас есть магазин в Punta Cana?"),
      a: t6("No, we are based in Bayahibe. You can choose and configure your golf cart online and talk to us on WhatsApp.","No, nuestra base está en Bayahibe. Puedes elegir y configurar tu carrito online y hablar con nosotros por WhatsApp.","No, abbiamo sede a Bayahibe. Puoi scegliere e configurare il golf cart online e parlare con noi su WhatsApp.","Non, nous sommes basés à Bayahibe. Vous pouvez choisir et configurer votre voiturette en ligne et nous parler sur WhatsApp.","Nie, nasza siedziba jest w Bayahibe. Możesz wybrać i skonfigurować wózek online oraz porozmawiać z nami przez WhatsApp.","Нет, мы находимся в Bayahibe. Вы можете выбрать и настроить гольф-кар онлайн и связаться с нами в WhatsApp.") },
    { q: t6("How do I pay?","¿Cómo se paga?","Come si paga?","Comment payer ?","Jak zapłacić?","Как оплатить?"),
      a: t6("50% when you order and 50% on delivery.","50% al ordenar y 50% a la entrega.","50% all'ordine e 50% alla consegna.","50 % à la commande et 50 % à la livraison.","50% przy zamówieniu i 50% przy dostawie.","50% при заказе и 50% при доставке.") },
  ];

  const linkStyle = {color:C.gold,textDecoration:"underline",cursor:"pointer",fontWeight:600};

  return (
    <div style={{...S.sec, maxWidth:820}}>
      <h1 style={{...S.title,textAlign:"center"}}>
        {t6("Golf Carts for Sale in Punta Cana & Bávaro","Carritos de Golf en Venta en Punta Cana y Bávaro","Golf Cart in Vendita a Punta Cana e Bávaro","Voiturettes de Golf à Vendre à Punta Cana et Bávaro","Wózki Golfowe na Sprzedaż w Punta Cana i Bávaro","Продажа гольф-каров в Punta Cana и Bávaro")}
      </h1>
      <p style={{color:C.muted,fontSize:15,lineHeight:1.8,marginBottom:32,textAlign:"center"}}>
        {t6("TAAAC Solutions sells new, customizable electric golf carts to customers in Punta Cana, Bávaro and Cap Cana. We are based in Bayahibe and deliver to Punta Cana on request: choose your model, configure it online and we confirm the delivery cost before you order.","TAAAC Solutions vende carritos de golf eléctricos nuevos y personalizables a clientes de Punta Cana, Bávaro y Cap Cana. Tenemos nuestra base en Bayahibe y entregamos en Punta Cana bajo pedido: elige tu modelo, configúralo online y te confirmamos el costo de entrega antes de tu orden.","TAAAC Solutions vende golf cart elettrici nuovi e personalizzabili a clienti di Punta Cana, Bávaro e Cap Cana. Abbiamo sede a Bayahibe e consegniamo a Punta Cana su richiesta: scegli il modello, configuralo online e ti confermiamo il costo di consegna prima dell'ordine.","TAAAC Solutions vend des voiturettes de golf électriques neuves et personnalisables aux clients de Punta Cana, Bávaro et Cap Cana. Nous sommes basés à Bayahibe et livrons à Punta Cana sur demande : choisissez votre modèle, configurez-le en ligne et nous confirmons le coût de livraison avant votre commande.","TAAAC Solutions sprzedaje nowe, personalizowane elektryczne wózki golfowe klientom z Punta Cana, Bávaro i Cap Cana. Nasza siedziba znajduje się w Bayahibe, a do Punta Cana dostarczamy na życzenie: wybierz model, skonfiguruj go online, a koszt dostawy potwierdzimy przed złożeniem zamówienia.","TAAAC Solutions продаёт новые электрические гольф-кары с индивидуальной настройкой клиентам в Punta Cana, Bávaro и Cap Cana. Мы находимся в Bayahibe и доставляем в Punta Cana по запросу: выберите модель, настройте её онлайн, а стоимость доставки мы подтвердим до оформления заказа.")}
      </p>

      <h2 style={S.title}>
        {t6("Models and Prices","Modelos y Precios","Modelli e Prezzi","Modèles et Prix","Modele i Ceny","Модели и цены")}
      </h2>
      <p style={{color:C.muted,fontSize:15,lineHeight:1.8,marginBottom:16}}>
        {t6("Four models, all with a 500 W solar panel included. These are starting prices: the total updates as you configure, and delivery to Punta Cana is quoted separately.","Cuatro modelos, todos con panel solar de 500 W incluido. Son precios de partida: el total se actualiza al configurar, y la entrega en Punta Cana se cotiza aparte.","Quattro modelli, tutti con pannello solare da 500 W incluso. Sono prezzi di partenza: il totale si aggiorna mentre configuri e la consegna a Punta Cana si calcola a parte.","Quatre modèles, tous avec panneau solaire de 500 W inclus. Ce sont des prix de départ : le total s'actualise pendant la configuration et la livraison à Punta Cana fait l'objet d'un devis séparé.","Cztery modele, wszystkie z panelem słonecznym 500 W w zestawie. Są to ceny wyjściowe: suma aktualizuje się podczas konfiguracji, a dostawa do Punta Cana wyceniana jest osobno.","Четыре модели, все с солнечной панелью 500 Вт в комплекте. Указаны начальные цены: итог обновляется при настройке, а доставка в Punta Cana рассчитывается отдельно.")}
      </p>
      <div style={{...S.grid2, marginBottom:16}}>
        {MODELS.map(m => {
          const path = `/model-${m.id.toLowerCase()}`;
          return (
            <a key={m.id} href={path} onClick={(e)=>navigateTo(path, e)} style={{...S.card(false), textDecoration:"none", color:"inherit", display:"block"}}>
              <div style={{background:"#070707",borderRadius:10,marginBottom:10,display:"flex",justifyContent:"center",alignItems:"center",minHeight:110,overflow:"hidden"}}>
                <Img k={m.imgKey} style={{width:"100%",maxHeight:130}}/>
              </div>
              <div style={{color:C.gold,fontWeight:800,fontSize:15,marginBottom:4}}>
                {t(m.name.split(" / ")[0], m.name.split(" / ")[1], m.name.split(" / ")[2])}
              </div>
              <div style={{color:C.muted,fontSize:13,lineHeight:1.6}}>{t(m.desc.en, m.desc.es, m.desc.it)}</div>
              <div style={{color:C.gold,fontWeight:700,fontSize:14,marginTop:8}}>
                {t6("from","desde","da","à partir de","od","от")} ${m.price.toLocaleString("en-US")} USD
              </div>
            </a>
          );
        })}
      </div>
      <p style={{marginBottom:32}}>
        <a href="/configurator" onClick={(e)=>navigateTo("/configurator", e)} style={linkStyle}>
          {t6("Configure your golf cart and see the price →","Configura tu carrito de golf y mira el precio →","Configura il tuo golf cart e vedi il prezzo →","Configurez votre voiturette et voyez le prix →","Skonfiguruj swój wózek i zobacz cenę →","Настройте свой гольф-кар и узнайте цену →")}
        </a>
      </p>

      <h2 style={S.title}>
        {t6("A Golf Cart for Your Villa or Resort in Punta Cana","Un Carrito de Golf para tu Villa o Resort en Punta Cana","Un Golf Cart per la Tua Villa o il Tuo Resort a Punta Cana","Une Voiturette de Golf pour Votre Villa ou Resort à Punta Cana","Wózek Golfowy do Twojej Willi lub Resortu w Punta Cana","Гольф-кар для вашей виллы или резорта в Punta Cana")}
      </h2>
      <p style={{color:C.muted,fontSize:15,lineHeight:1.8,marginBottom:32}}>
        {t6("Residential communities, villas, hotels and golf courses are where an electric golf cart is most useful: short trips to the beach, the course or the restaurant, moving guests and staff, quietly and without fuel. Before driving outside private property, check the rules of your community and local regulations.","Residenciales, villas, hoteles y campos de golf son los lugares donde un carrito de golf eléctrico resulta más útil: trayectos cortos a la playa, al campo o al restaurante, y traslado de huéspedes y personal, en silencio y sin combustible. Antes de circular fuera de una propiedad privada, consulta las normas de tu residencial y la normativa local.","Residence, ville, hotel e campi da golf sono i luoghi dove un golf cart elettrico è più utile: brevi tragitti verso la spiaggia, il campo o il ristorante, spostamento di ospiti e personale, in silenzio e senza carburante. Prima di circolare fuori da una proprietà privata, verifica le regole del tuo residence e le norme locali.","Résidences, villas, hôtels et parcours de golf sont les lieux où une voiturette électrique est la plus utile : petits trajets vers la plage, le parcours ou le restaurant, transport des clients et du personnel, en silence et sans carburant. Avant de circuler hors d'une propriété privée, vérifiez le règlement de votre résidence et la réglementation locale.","Osiedla, wille, hotele i pola golfowe to miejsca, w których elektryczny wózek golfowy przydaje się najbardziej: krótkie przejazdy na plażę, pole golfowe czy do restauracji oraz przewóz gości i personelu, cicho i bez paliwa. Przed wyjazdem poza teren prywatny sprawdź regulamin osiedla i lokalne przepisy.","Жилые комплексы, виллы, отели и гольф-поля — места, где электрический гольф-кар наиболее полезен: короткие поездки на пляж, поле или в ресторан, перевозка гостей и персонала, тихо и без топлива. Перед выездом за пределы частной территории уточните правила вашего комплекса и местные нормы.")}
      </p>

      <h2 style={S.title}>
        {t6("Delivery to Punta Cana, Bávaro and Cap Cana","Entrega en Punta Cana, Bávaro y Cap Cana","Consegna a Punta Cana, Bávaro e Cap Cana","Livraison à Punta Cana, Bávaro et Cap Cana","Dostawa do Punta Cana, Bávaro i Cap Cana","Доставка в Punta Cana, Bávaro и Cap Cana")}
      </h2>
      <p style={{color:C.muted,fontSize:15,lineHeight:1.8,marginBottom:16}}>
        {t6("We deliver from Bayahibe to Punta Cana, Bávaro and Cap Cana on request. The cost depends on the location and is confirmed before you order, so you know the total in advance. Each golf cart is built to order: delivery takes about 60 days from the first payment.","Entregamos desde Bayahibe en Punta Cana, Bávaro y Cap Cana bajo pedido. El costo depende de la ubicación y se confirma antes de la orden, así conoces el total por adelantado. Cada carrito se fabrica bajo pedido: la entrega tarda unos 60 días desde el primer pago.","Consegniamo da Bayahibe a Punta Cana, Bávaro e Cap Cana su richiesta. Il costo dipende dalla località e viene confermato prima dell'ordine, così conosci il totale in anticipo. Ogni golf cart è costruito su ordinazione: la consegna richiede circa 60 giorni dal primo pagamento.","Nous livrons depuis Bayahibe à Punta Cana, Bávaro et Cap Cana sur demande. Le coût dépend du lieu et est confirmé avant la commande : vous connaissez donc le total à l'avance. Chaque voiturette est fabriquée sur commande : la livraison prend environ 60 jours à compter du premier paiement.","Dostarczamy z Bayahibe do Punta Cana, Bávaro i Cap Cana na życzenie. Koszt zależy od lokalizacji i jest potwierdzany przed zamówieniem, więc znasz całkowitą kwotę z góry. Każdy wózek powstaje na zamówienie: dostawa trwa około 60 dni od pierwszej płatności.","Мы доставляем из Bayahibe в Punta Cana, Bávaro и Cap Cana по запросу. Стоимость зависит от места и подтверждается до заказа, поэтому итоговая сумма известна заранее. Каждый гольф-кар изготавливается на заказ: доставка занимает около 60 дней с момента первого платежа.")}
      </p>
      <p style={{marginBottom:12}}>
        <a href="/golf-carts-dominican-republic" onClick={(e)=>navigateTo("/golf-carts-dominican-republic", e)} style={linkStyle}>
          {t6("golf carts across the Dominican Republic →","carritos de golf en República Dominicana →","golf cart in Repubblica Dominicana →","voiturettes de golf en République Dominicaine →","wózki golfowe na Dominikanie →","гольф-кары в Доминиканской Республике →")}
        </a>
      </p>
      <p style={{marginBottom:32}}>
        <a href="/golf-carts-bayahibe" onClick={(e)=>navigateTo("/golf-carts-bayahibe", e)} style={linkStyle}>
          {t6("golf carts in Bayahibe and Dominicus →","carritos de golf en Bayahibe y Dominicus →","golf cart a Bayahibe e Dominicus →","voiturettes de golf à Bayahibe et Dominicus →","wózki golfowe w Bayahibe i Dominicus →","гольф-кары в Bayahibe и Dominicus →")}
        </a>
      </p>

      <h2 style={S.title}>
        {t6("Warranty and Support","Garantía y Asistencia","Garanzia e Assistenza","Garantie et Assistance","Gwarancja i Wsparcie","Гарантия и поддержка")}
      </h2>
      <p style={{color:C.muted,fontSize:15,lineHeight:1.8,marginBottom:16}}>
        {t6("Every golf cart has a 12-month warranty on the vehicle and 5 years on the battery. In Punta Cana, technical assistance and TAAAC Care maintenance plans are available on request: write to us with your location and we will confirm what we can offer.","Cada carrito tiene 12 meses de garantía en el vehículo y 5 años en la batería. En Punta Cana, la asistencia técnica y los planes de mantenimiento TAAAC Care están disponibles bajo pedido: escríbenos con tu ubicación y te confirmamos qué podemos ofrecerte.","Ogni golf cart ha 12 mesi di garanzia sul veicolo e 5 anni sulla batteria. A Punta Cana l'assistenza tecnica e i piani di manutenzione TAAAC Care sono disponibili su richiesta: scrivici la tua località e ti confermiamo cosa possiamo offrirti.","Chaque voiturette est garantie 12 mois pour le véhicule et 5 ans pour la batterie. À Punta Cana, l'assistance technique et les formules d'entretien TAAAC Care sont disponibles sur demande : indiquez-nous votre lieu et nous vous confirmerons ce que nous pouvons proposer.","Każdy wózek ma 12 miesięcy gwarancji na pojazd i 5 lat na baterię. W Punta Cana pomoc techniczna i plany serwisowe TAAAC Care są dostępne na życzenie: napisz do nas, podając lokalizację, a potwierdzimy, co możemy zaoferować.","На каждый гольф-кар действует гарантия 12 месяцев, на батарею — 5 лет. В Punta Cana техническая помощь и планы обслуживания TAAAC Care доступны по запросу: напишите нам, где вы находитесь, и мы подтвердим, что можем предложить.")}
      </p>
      <p style={{marginBottom:32}}>
        <a href="/maintenance" onClick={(e)=>navigateTo("/maintenance", e)} style={linkStyle}>
          {t6("See the TAAAC Care plans →","Ver los planes TAAAC Care →","Vedi i piani TAAAC Care →","Voir les formules TAAAC Care →","Zobacz plany TAAAC Care →","Смотреть планы TAAAC Care →")}
        </a>
      </p>

      <h2 style={S.title}>
        {t6("Frequently Asked Questions","Preguntas Frecuentes","Domande Frequenti","Foire Aux Questions","Najczęściej Zadawane Pytania","Часто Задаваемые Вопросы")}
      </h2>
      <div style={{margin:"16px 0 40px"}}>
        {faqs.map((f,i)=>(
          <div key={i} style={{marginBottom:20}}>
            <h3 style={{color:C.gold,fontWeight:700,fontSize:14,margin:"0 0 6px"}}>{f.q}</h3>
            <div style={{color:C.muted,fontSize:14,lineHeight:1.7}}>{f.a}</div>
          </div>
        ))}
      </div>

      <div style={{textAlign:"center",borderTop:"1px solid #222",paddingTop:32}}>
        <h2 style={{...S.title,fontSize:"clamp(1.4rem,4vw,1.9rem)"}}>
          {t6("Ask for a Quote with Delivery to Punta Cana","Pide una Cotización con Entrega en Punta Cana","Chiedi un Preventivo con Consegna a Punta Cana","Demandez un Devis avec Livraison à Punta Cana","Poproś o Wycenę z Dostawą do Punta Cana","Запросите расчёт с доставкой в Punta Cana")}
        </h2>
        <div style={{display:"flex",flexWrap:"wrap",gap:12,justifyContent:"center",marginTop:16}}>
          <a href="/configurator" onClick={(e)=>navigateTo("/configurator", e)} style={{...S.goldBtn,textDecoration:"none",display:"inline-block"}}>
            {t6("Configure Now","Configurar Ahora","Configura Ora","Configurer Maintenant","Konfiguruj Teraz","Настроить Сейчас")}
          </a>
          <a href={"https://wa.me/18494100261?text="+encodeURIComponent(t6("Hi, I'm interested in a golf cart with delivery to Punta Cana.","Hola, me interesa un carrito de golf con entrega en Punta Cana.","Ciao, mi interessa un golf cart con consegna a Punta Cana.","Bonjour, je suis intéressé par une voiturette de golf avec livraison à Punta Cana.","Dzień dobry, interesuje mnie wózek golfowy z dostawą do Punta Cana.","Здравствуйте, меня интересует гольф-кар с доставкой в Punta Cana."))} target="_blank" rel="noopener noreferrer" style={{...S.outBtn,textDecoration:"none",display:"inline-block"}}>
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

GolfCartsPuntaCanaPage.propTypes = {
  t: PropTypes.func.isRequired,
  t6: PropTypes.func.isRequired,
  S: PropTypes.object.isRequired,
  C: PropTypes.object.isRequired,
  navigateTo: PropTypes.func.isRequired,
  MODELS: PropTypes.array.isRequired,
  Img: PropTypes.elementType.isRequired,
};

export default GolfCartsPuntaCanaPage;
