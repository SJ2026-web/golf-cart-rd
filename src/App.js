import { useState, useRef, useCallback, useEffect, lazy, Suspense } from "react";
import { CARE_WA, CARE_ITEMS, CARE_PLANS, CARE_TERMS } from "./careData";
import { track } from "./track";
import { decodeCfg } from "./shareCfg";
import { GOOGLE_REVIEW_URL } from "./links";

const PrivacyPage = lazy(() => import("./PrivacyPage"));
const FAQPage = lazy(() => import("./FAQPage"));
const ContactPage = lazy(() => import("./ContactPage"));
const AboutPage = lazy(() => import("./AboutPage"));
const GuideChooseGolfCartPage = lazy(() => import("./GuideChooseGolfCartPage"));
const GuideLithiumVsLeadPage = lazy(() => import("./GuideLithiumVsLeadPage"));
const Guide48vVs72vPage = lazy(() => import("./Guide48vVs72vPage"));
const GuideSeatsPage = lazy(() => import("./GuideSeatsPage"));
const GuideBeforeBuyingPage = lazy(() => import("./GuideBeforeBuyingPage"));
const GuideSeaMaintenancePage = lazy(() => import("./GuideSeaMaintenancePage"));
const GolfCartsDRPage = lazy(() => import("./GolfCartsDRPage"));
const GolfCartsBayahibePage = lazy(() => import("./GolfCartsBayahibePage"));
const GolfCartsPuntaCanaPage = lazy(() => import("./GolfCartsPuntaCanaPage"));
const ConfiguratorPage = lazy(() => import("./ConfiguratorPage"));
const BlogPage = lazy(() => import("./BlogPage"));


const IMGS = {"modA": "/images/foto-modello-a1.jpg", "modB": "/images/foto-modello-b1.jpg", "homeImg": "/images/foto-home-page.jpg", "modC": "/images/foto-modello-c1.jpg", "modD": "/images/foto-modello-d1.jpg", "mod2p": "/images/foto-2-posti.jpg", "mod2p2": "/images/foto-2-2-posti.jpg", "mod4p2": "/images/foto-4-2-posti.jpg", "solar": "/images/optional/pannello-solare.webp", "opt_rain": "/images/optional/copertura-antipioggia.webp", "opt_cover": "/images/optional/cover-protezione.webp", "opt_sun": "/images/optional/tende-parasole.webp", "opt_mirror": "/images/optional/specchietti-led.webp", "opt_spots": "/images/optional/faretti-led-tetto.webp", "opt_led": "/images/optional/striscia-led-sottotetto.webp", "opt_emerg": "/images/optional/kit-luci-emergenza.webp", "opt_disp": "/images/optional/display-touch.webp", "opt_stereo": "/images/optional/stereo-bluetooth.webp", "opt_table": "/images/optional/tavolino-posteriore.webp", "opt_frtlt": "/images/optional/faro-led-frontale.webp", "opt_rearlt": "/images/optional/luci-targa-stop.webp", "opt_rseat": "/images/optional/sedile-cintura.webp", "opt_rplat": "/images/optional/pianale-ribaltabile.webp", "opt_storecov": "/images/optional/vano-bagagli.webp", "opt_ball": "/images/optional/porta-palline.webp", "opt_fbask": "/images/optional/cestello-frontale.webp", "opt_trunk": "/images/optional/baule-posteriore.webp", "opt_wiper": "/images/optional/tergicristallo.webp", "opt_steps": "/images/optional/pedane-alluminio.webp", "opt_tow": "/images/optional/gancio-traino.webp", "opt_water": "/images/optional/porta-bottiglie.webp", "opt_pedals": "/images/optional/pedane-posteriori.webp", "opt_cargo": "/images/optional/cassone-lavoro.webp", "opt_ropen": "/images/optional/pianale-corrimano.webp", "opt_bull": "/images/optional/bull-bar.webp", "opt_speak": "/images/optional/speaker-marino.webp", "opt_cdash": "/images/optional/pannello-carbon.webp", "opt_vdisp": "/images/optional/display-verticale.webp", "seat_std": "/images/sedili/sedile-standard.webp", "seat_sport": "/images/sedili/sedile-sport.webp", "seat_prem": "/images/sedili/sedile-premium.webp", "seat_head": "/images/sedili/sedile-premium-poggiatesta.webp", "tire_g10": "/images/pneumatici/ruota-prato.webp", "tire_g12": "/images/pneumatici/ruota-prato.webp", "tire_g14": "/images/pneumatici/ruota-prato.webp", "tire_or12": "/images/pneumatici/ruota-strada-12.webp", "tire_or14": "/images/pneumatici/ruota-strada-14.webp", "steer_std": "/images/volanti/volante-standard.webp", "steer_sp": "/images/volanti/volante-sportivo.webp", "steer_cf": "/images/volanti/volante-carbon.webp", "wind_std": "/images/parabrezza/parabrezza-standard.webp", "wind_ft": "/images/parabrezza/parabrezza-pieghevole-trasparente.webp", "wind_fb": "/images/parabrezza/parabrezza-pieghevole-marrone.webp", "wind_tmp": "/images/parabrezza/parabrezza-temperato.webp", "seat4p": "/images/foto-4-posti.jpg", "readyW1": "/images/golf-cart-bianco/golf-cart-c2-2-bianco-1.jpg", "readyW2": "/images/golf-cart-bianco/golf-cart-c2-2-bianco-2.jpg", "readyW3": "/images/golf-cart-bianco/golf-cart-c2-2-bianco-3.jpg", "readyW4": "/images/golf-cart-bianco/golf-cart-c2-2-bianco-4.jpg", "readyW5": "/images/golf-cart-bianco/golf-cart-c2-2-bianco-5.jpg", };

const C = {
  bg:"#0a0a0a",surface:"#111111",card:"#161616",border:"#222222",
  gold:"#C9A84C",goldLight:"#E2C07A",goldDim:"#7a6230",
  green:"#3a7d44",white:"#F5F0E8",muted:"#a8a8a8",red:"#E53935",
};

// ── RUSSIAN TRANSLATION DICTIONARY (keyed by the English source string) ────
const RU_DICT = {
  "Add more options":"Добавить ещё опции",
  "Address":"Адрес",
  "Advice":"Советы",
  "All rights reserved":"Все права защищены",
  "Always Included":"Всегда включено",
  "Back":"Назад",
  "Back to Home":"Вернуться на главную",
  "Balance on delivery":"Остаток при доставке",
  "Battery":"Аккумулятор",
  "Body Color":"Цвет кузова",
  "Book":"Забронировать",
  "Book a Service":"Записаться на обслуживание",
  "Booking Sent!":"Заявка отправлена!",
  "Browse models":"Смотреть модели",
  "Browse ready-to-buy golf carts already set up and available now.":"Просмотрите уже готовые к покупке гольф-кары, доступные прямо сейчас.",
  "Choose the Model":"Выберите модель",
  "Choose your Golf Cart":"Выберите свой гольф-кар",
  "Choose your battery":"Выберите аккумулятор",
  "Choose your motor":"Выберите двигатель",
  "Choose your seat type":"Выберите тип сидений",
  "Choose your steering wheel":"Выберите руль",
  "Choose your style":"Выберите стиль",
  "Choose your windshield":"Выберите лобовое стекло",
  "Click to open":"Нажмите, чтобы открыть",
  "Close":"Закрыть",
  "Coming soon":"Скоро появится",
  "Configure your own":"Настроить свой",
  "Confirm & Details":"Подтверждение и данные",
  "Contact":"Контакты",
  "Contact Us":"Связаться с нами",
  "Continue":"Продолжить",
  "Customize your golf cart with accessories":"Настройте свой гольф-кар с помощью аксессуаров",
  "Default":"По умолчанию",
  "Delivery across Dominican Republic":"Доставка по всей Доминиканской Республике",
  "Delivery location":"Место доставки",
  "Describe what you need...":"Опишите, что вам нужно...",
  "Edit":"Изменить",
  "Estimated Delivery":"Ориентировочный срок доставки",
  "Everything you need to know about TAAAC Solutions":"Всё, что нужно знать о TAAAC Solutions",
  "Fill in your details to receive the official quote":"Заполните свои данные, чтобы получить официальное предложение",
  "For Sale":"В продаже",
  "Frequently Asked Questions":"Часто задаваемые вопросы",
  "TAAAC Solutions declines all responsibility for use of the vehicle that does not comply with the laws, regulations, and requirements in force in the Dominican Republic or in any other country where the vehicle is used. It is the sole responsibility of the buyer to obtain any required insurance, licenses, or permits.":"TAAAC Solutions снимает с себя всякую ответственность за использование транспортного средства, не соответствующее законам, нормам и требованиям, действующим в Доминиканской Республике или в любой другой стране использования транспортного средства. Покупатель несёт единоличную ответственность за получение необходимых страховок, лицензий или разрешений.",
  "Golf Cart for every need":"Гольф-кар на любые нужды",
  "Grass tires":"Шины для травы",
  "How would you like to proceed?":"Как вы хотите продолжить?",
  "Included":"Включено",
  "Join Our Team":"Присоединяйтесь к нашей команде",
  "Last updated: 2026":"Последнее обновление: 2026",
  "When you submit a quote request or collaboration request, we collect: first name, last name, phone number, email address, delivery address, and any notes you provide. Data may also be collected through Facebook and Instagram lead forms, and may include your name, email address, phone or WhatsApp number, and any information you voluntarily provide.":"Когда вы отправляете запрос на предложение цены или запрос о сотрудничестве, мы собираем: имя, фамилию, номер телефона, адрес электронной почты, адрес доставки и любые заметки, которые вы предоставляете. Данные также могут собираться через формы для потенциальных клиентов Facebook и Instagram и могут включать ваше имя, адрес электронной почты, номер телефона или WhatsApp, а также любую информацию, предоставленную вами добровольно.",
  "Your data is used to: respond to your request; contact you by email, phone, or WhatsApp when needed; prepare a quote; verify payments; and organize the delivery of your golf cart. We do not sell or rent your personal data. We only share it with third parties when necessary to provide the requested service, process payments or organize delivery, or when required by law.":"Ваши данные используются для того, чтобы: ответить на ваш запрос; связаться с вами по электронной почте, телефону или WhatsApp при необходимости; подготовить предложение цены; проверить платежи; и организовать доставку вашего гольф-кара. Мы не продаём и не сдаём в аренду ваши персональные данные. Мы передаём их третьим лицам только тогда, когда это необходимо для предоставления запрошенной услуги, обработки платежей или организации доставки, либо когда этого требует закон.",
  "Legal Disclaimer":"Юридический отказ от ответственности",
  "Location":"Местоположение",
  "Model":"Модель",
  "Motor":"Двигатель",
  "Name *":"Имя *",
  "Next":"Далее",
  "Not available Model A":"Модель A недоступна",
  "Notes":"Примечания",
  "Number of Seats":"Количество мест",
  "On Request":"По запросу",
  "Options":"Опции",
  "Options & Accessories":"Опции и аксессуары",
  "Other":"Другое",
  "Other battery options":"Другие варианты аккумуляторов",
  "Other inches":"Другой размер (дюймы)",
  "Other motor options":"Другие варианты двигателя",
  "Other seat options":"Другие варианты сидений",
  "Other steering options":"Другие варианты руля",
  "Other windshield options":"Другие варианты лобового стекла",
  "Our categories":"Наши категории",
  "Our team will contact you within 24 hours.":"Наша команда свяжется с вами в течение 24 часов.",
  "Our team will contact you within 24 hours to schedule your interview.":"Наша команда свяжется с вами в течение 24 часов, чтобы назначить собеседование.",
  "Partner with us":"Станьте нашим партнёром",
  "Phone *":"Телефон *",
  "Please enter a valid email":"Пожалуйста, введите действительный email",
  "Please fill Name, Email and Phone":"Пожалуйста, заполните имя, email и телефон",
  "Please select at least one service":"Пожалуйста, выберите хотя бы одну услугу",
  "Pre-configured models":"Готовые конфигурации",
  "Premium Golf Cart":"Премиальный гольф-кар",
  "Privacy Policy":"Политика конфиденциальности",
  "Quick reply":"Быстрый ответ",
  "Read our advice":"Прочитать наши советы",
  "Ready to Buy":"Готовы к покупке",
  "Recommended":"Рекомендуется",
  "Repair Service":"Ремонтные услуги",
  "Repairs":"Ремонт",
  "Reply in 24h":"Ответ в течение 24 часов",
  "Request":"Запрос",
  "Request Sent!":"Запрос отправлен!",
  "Request a free interview":"Запросить бесплатное собеседование",
  "Review your configuration":"Проверьте свою конфигурацию",
  "Scheduled Maintenance":"Плановое обслуживание",
  "Seat":"Сиденье",
  "Seat Color":"Цвет сидений",
  "Select one or more services":"Выберите одну или несколько услуг",
  "Select the options you want to add":"Выберите опции, которые хотите добавить",
  "Selected":"Выбрано",
  "Send":"Отправить",
  "Service":"Сервис",
  "Standard only":"Только стандартный",
  "Start configuring":"Начать настройку",
  "Starting from":"Начиная от",
  "Steering Wheel":"Руль",
  "Step":"Шаг",
  "Still have questions? Contact us":"Остались вопросы? Свяжитесь с нами",
  "Summary":"Сводка",
  "Surname":"Фамилия",
  "Surname *":"Фамилия *",
  "The official quote will be calculated by our team, including any discounts.":"Официальное предложение будет рассчитано нашей командой с учётом всех скидок.",
  "Tires & Wheels":"Шины и диски",
  "Total":"Итого",
  "Trusted by Our Customers":"Нам доверяют клиенты",
  "Want to grow with us?":"Хотите расти вместе с нами?",
  "We are TAAAC Solutions, a premium golf cart sales company based in Bayahibe and Dominicus, Dominican Republic. We are looking for motivated partners and collaborators across the entire country to help us grow and bring premium golf carts to more communities, resorts, and residences.":"Мы — TAAAC Solutions, компания премиум-класса по продаже гольф-каров, базирующаяся в Байяибе и Доминикусе, Доминиканская Республика. Мы ищем мотивированных партнёров и сотрудников по всей стране, которые помогут нам расти и привозить премиальные гольф-кары в новые районы, курорты и жилые комплексы.",
  "We recommend a lithium battery because it lasts much longer, with over 3,000 charge cycles. It also charges faster, requires less maintenance, and lithium loses very little charge if the golf car sits idle for weeks. Ideal where heat and humidity are high.":"Мы рекомендуем литиевый аккумулятор, так как он служит намного дольше — более 3000 циклов зарядки. Он также заряжается быстрее, требует меньше обслуживания и почти не теряет заряд, если гольф-кар простаивает несколько недель. Идеален в условиях высокой жары и влажности.",
  "We'll get back to you to schedule your free interview":"Мы свяжемся с вами, чтобы назначить бесплатное собеседование",
  "We're preparing a selection of ready-to-buy golf carts. Check back soon, or configure your own right now.":"Мы готовим подборку гольф-каров, готовых к покупке. Загляните позже или настройте свой прямо сейчас.",
  "What they say about us":"Что говорят о нас наши клиенты",
  "Windshield":"Лобовое стекло",
  "Your Details":"Ваши данные",
  "from":"от",
  "of":"из",
  "seats":"мест",
  "Error sending. Please try WhatsApp.":"Ошибка отправки. Пожалуйста, попробуйте WhatsApp.",
  "Error sending request. Please try WhatsApp.":"Ошибка отправки запроса. Пожалуйста, попробуйте WhatsApp.",
  "Error sending request. Please try again.":"Ошибка отправки запроса. Пожалуйста, попробуйте снова.",
  "+2 models only":"Только для моделей +2",
  "1. Data Controller":"1. Ответственный за обработку данных",
  "TAAAC Solutions is the Data Controller responsible for the processing of personal data collected through taaac.solutions and TAAAC Solutions contact forms. Contact: info@taaac.solutions":"TAAAC Solutions является Оператором персональных данных, ответственным за обработку персональных данных, собираемых через taaac.solutions и контактные формы TAAAC Solutions. Контакт: info@taaac.solutions",
  "2. Data We Collect":"2. Какие данные мы собираем",
  "When you submit a quote request or collaboration request, we collect: first name, last name, phone number, email address, delivery address, and any notes you provide.":"Когда вы отправляете запрос на предложение цены или на сотрудничество, мы собираем: имя, фамилию, номер телефона, адрес электронной почты, адрес доставки и любые указанные вами примечания.",
  "3. How We Use Your Data":"3. Как мы используем ваши данные",
  "Your data is used exclusively to respond to your request, provide a quote, or schedule a meeting. We do not sell, rent, or share your data with third parties.":"Ваши данные используются исключительно для ответа на ваш запрос, предоставления коммерческого предложения или назначения встречи. Мы не продаём, не сдаём в аренду и не передаём ваши данные третьим лицам.",
  "4. Data Retention":"4. Хранение данных",
  "We retain your data only for as long as necessary to fulfill your request, and for a maximum of 12 months unless you request earlier deletion.":"Мы храним ваши данные только столько, сколько необходимо для выполнения вашего запроса, но не более 12 месяцев, если вы не запросите более раннее удаление.",
  "5. Your Rights":"5. Ваши права",
  "You have the right to: access your data, request correction or deletion, and withdraw consent at any time. To exercise these rights, contact us at info@taaac.solutions.":"Вы имеете право: получить доступ к своим данным, запросить их исправление или удаление, а также отозвать согласие в любое время. Чтобы воспользоваться этими правами, свяжитесь с нами по адресу info@taaac.solutions.",
  "6. Applicable Law":"6. Применимое законодательство",
  "This privacy policy is governed by Law 172-13 on the Protection of Personal Data of the Dominican Republic.":"Настоящая политика конфиденциальности регулируется Законом 172-13 о защите персональных данных Доминиканской Республики.",

  // Model descriptions
  "Classic and elegant. Perfect for golf courses, resorts and hotels.":"Классический и элегантный. Идеален для полей для гольфа, курортов и отелей.",
  "Powerful off-road. Conquers any terrain.":"Мощный внедорожный. Покоряет любую местность.",
  "Sporty and refined. Leather seats and premium wheels.":"Спортивный и утончённый. Кожаные сиденья и премиальные диски.",
  "Maximum family comfort. Extra space with golf bag holder.":"Максимальный комфорт для семьи. Дополнительное пространство с держателем для сумки для гольфа.",

  // Seats options
  "2 Seats":"2 места",
  "Compact and agile":"Компактный и манёвренный",
  "2+2 Seats":"2+2 места",
  "With rear seat":"С задним сиденьем",
  "4 Seats":"4 места",
  "Ideal for families":"Идеально для семей",
  "4+2 Seats":"4+2 места",
  "Extra rear space":"Дополнительное место сзади",
  "Other Seats":"Другое количество мест",
  "On request":"По запросу",

  // Seat types
  "Standard Seat":"Стандартное сиденье",
  "Ergonomic and comfortable. Default.":"Эргономичное и удобное. По умолчанию.",
  "Sport Seat":"Спортивное сиденье",
  "Black leather with red stitching.":"Чёрная кожа с красной прострочкой.",
  "Premium Padded Seat":"Премиальное мягкое сиденье",
  "Thickened with integrated seatbelt.":"Утолщённое, со встроенным ремнём безопасности.",
  "Premium with Headrest":"Премиум с подголовником",
  "Maximum comfort with headrests.":"Максимальный комфорт с подголовниками.",

  // Steering wheels
  "Standard Steering Wheel":"Стандартный руль",
  "Classic black, included in all models":"Классический чёрный, включён во все модели",
  "Sport Steering Wheel":"Спортивный руль",
  "Carbon fiber with display":"Карбон с дисплеем",
  "Carbon Fiber Wheel":"Карбоновый руль",
  "Black leather with carbon fiber spokes":"Чёрная кожа со спицами из карбона",

  // Tires
  "Grass 10\"":"Для травы 10\"",
  "Standard for golf courses":"Стандарт для полей для гольфа",
  "Grass 12\"":"Для травы 12\"",
  "Greater stability":"Повышенная устойчивость",
  "Grass 14\"":"Для травы 14\"",
  "Maximum contact surface":"Максимальная площадь контакта",
  "Off-Road 12\"":"Внедорожные 12\"",
  "Knobby tire":"Шина с грунтозацепами",
  "Off-Road 14\"":"Внедорожные 14\"",
  "Premium aggressive knobby":"Премиальный агрессивный протектор",

  // Windshields
  "Standard Windshield":"Стандартное лобовое стекло",
  "Fixed transparent, classic":"Фиксированное прозрачное, классическое",
  "Folding Transparent":"Складное прозрачное",
  "Foldable transparent":"Складное прозрачное стекло",
  "Folding Brown":"Складное коричневое",
  "Smoked/bronze foldable":"Дымчатое/бронзовое складное",
  "Tempered Windshield":"Закалённое лобовое стекло",
  "Tempered glass, maximum resistance":"Закалённое стекло, максимальная прочность",

  // Batteries
  "48V 150A — Lead-acid battery":"48В 150А — свинцово-кислотный аккумулятор",
  "48V 150A — Lithium battery":"48В 150А — литиевый аккумулятор",
  "60V 100A / 72V 100A — Lead-acid":"60В 100А / 72В 100А — свинцово-кислотный",
  "60V 150A — Lithium battery":"60В 150А — литиевый аккумулятор",

  // Motors
  "Efficient and silent":"Эффективный и тихий",
  "Perfect balance":"Идеальный баланс",
  "Maximum power":"Максимальная мощность",

  // Optional items
  "500W Solar Panel":"Солнечная панель 500Вт",
  "Integrated solar charging. Always included.":"Встроенная солнечная зарядка. Включена всегда.",
  "Rain Cover":"Защита от дождя",
  "Full protection from rain and wind.":"Полная защита от дождя и ветра.",
  "Protective Cover":"Защитный чехол",
  "Full protective cover for parking.":"Полный защитный чехол для стоянки.",
  "Sun Shade Curtains":"Шторки от солнца",
  "Roll-up curtains against tropical sun.":"Рулонные шторки от тропического солнца.",
  "LED Mirrors":"Зеркала со светодиодами",
  "Mirrors with integrated LED indicators.":"Зеркала со встроенными светодиодными указателями поворота.",
  "Roof LED Spotlights":"Светодиодные фары на крыше",
  "4 high-brightness lights for nighttime.":"4 ярких фонаря для ночного времени.",
  "Under-Roof LED Strip":"Светодиодная лента под крышей",
  "Ambient LED blue lighting.":"Атмосферная синяя светодиодная подсветка.",
  "Emergency Light Kit":"Комплект аварийных огней",
  "Flashers + professional siren.":"Проблесковые маячки + профессиональная сирена.",
  "Touch Screen Display":"Сенсорный дисплей",
  "Digital screen with vehicle data.":"Цифровой экран с данными автомобиля.",
  "Bluetooth Stereo":"Bluetooth-стереосистема",
  "4-speaker audio system with LED.":"Аудиосистема с 4 динамиками и подсветкой.",
  "Rear Folding Table":"Складной задний столик",
  "Rear foldable table.":"Складной столик сзади.",
  "Front LED Light":"Передняя светодиодная фара",
  "Additional front LED bar.":"Дополнительная передняя светодиодная балка.",
  "License + LED Stop Lights":"Подсветка номера + светодиодные стоп-сигналы",
  "Rear LED lights kit.":"Комплект задних светодиодных фонарей.",
  "Seat with Seatbelt":"Сиденье с ремнём безопасности",
  "Rear seat with certified seatbelt.":"Заднее сиденье с сертифицированным ремнём безопасности.",
  "Folding Platform":"Откидная платформа",
  "+2 models only. Folding platform.":"Только для моделей +2. Откидная платформа.",
  "Luggage Compartment":"Багажное отделение",
  "Rear compartment with cover.":"Заднее отделение с крышкой.",
  "Golf Ball Holder":"Держатель для мячей для гольфа",
  "Specific container for golf balls.":"Специальный контейнер для мячей для гольфа.",
  "Front Basket":"Передняя корзина",
  "Net basket on front hood.":"Сетчатая корзина на переднем капоте.",
  "Rear Trunk":"Задний багажник",
  "Locked rear storage box.":"Запираемый задний багажный ящик.",
  "Windshield Wiper":"Стеклоочиститель",
  "Wiper for tempered windshield.":"Дворник для закалённого лобового стекла.",
  "Aluminum Steps":"Алюминиевые подножки",
  "Anti-slip side running boards.":"Противоскользящие боковые подножки.",
  "Tow Hook":"Буксировочный крюк",
  "Chrome rear ball hitch.":"Хромированное заднее буксировочное устройство.",
  "Bottle Holder":"Держатель для бутылок",
  "Integrated bottle dispenser.":"Встроенный держатель для бутылок.",
  "Rear Steps":"Задние подножки",
  "Rear anti-slip steps.":"Задние противоскользящие подножки.",
  "Cargo Bed":"Грузовая платформа",
  "Rear platform with high sides.":"Задняя платформа с высокими бортами.",
  "Platform with Railing":"Платформа с поручнем",
  "Load platform with tubular railing.":"Грузовая платформа с трубчатым поручнем.",
  "Front Bull Bar":"Передняя защитная дуга",
  "Reinforced front tubular bumper.":"Усиленный передний трубчатый бампер.",
  "Marine LED Speaker":"Морская колонка со светодиодами",
  "Waterproof speaker with blue LED.":"Водонепроницаемая колонка с синей подсветкой.",
  "Carbon Fiber Panel":"Панель из карбона",
  "Carbon fiber dashboard with Start/Stop.":"Карбоновая приборная панель с функцией Start/Stop.",
  "Vertical Touch Display":"Вертикальный сенсорный дисплей",
  "Vertical screen with speed and music.":"Вертикальный экран со скоростью и музыкой.",

  // Service page
  "Battery Check":"Проверка аккумулятора",
  "Brakes":"Тормоза",
  "Tires":"Шины",
  "Electrical System":"Электрическая система",
  "Professional Cleaning":"Профессиональная чистка",
  "General Inspection":"Общий осмотр",

  // Repair/Maintenance page
  "Batteries":"Аккумуляторы",
  "Electric Motor":"Электродвигатель",
  "Steering":"Рулевое управление",
  "Body":"Кузов",

  // Partner page
  "Nationwide opportunity":"Возможность по всей стране",
  "Attractive commissions":"Привлекательные комиссионные",
  "Growing market":"Растущий рынок",
  "Full support":"Полная поддержка",

  // Configurator step labels
  "Color":"Цвет",
  "Seats":"Места",
  "Exterior":"Экстерьер",
  "Engine":"Двигатель",
  "Confirm":"Подтверждение",

  // FAQ
  "What payment methods do you accept?":"Какие способы оплаты вы принимаете?",
  "We accept bank transfer, Visa, Mastercard, Revolut, and Wise. Payment can be made in US Dollars. We also accept Euros, Dominican Pesos, or other currencies upon request.":"Мы принимаем банковский перевод, Visa, Mastercard, Revolut и Wise. Оплата может быть произведена в долларах США. По запросу мы также принимаем евро, доминиканские песо или другие валюты.",
  "How long does delivery take?":"Сколько времени занимает доставка?",
  "Do you deliver across the Dominican Republic?":"Вы осуществляете доставку по всей Доминиканской Республике?",
  "Yes, we deliver across the entire Dominican Republic. However, we reserve the right to adjust the price for deliveries to particularly difficult or remote locations.":"Да, мы доставляем по всей территории Доминиканской Республики. Однако мы оставляем за собой право корректировать стоимость доставки в особо труднодоступные или отдалённые места.",
  "Can I test a golf cart before buying?":"Могу ли я протестировать гольф-кар перед покупкой?",
  "Yes, you can request a test drive on a similar model. However, it is not possible to see the exact golf cart you ordered before delivery, as each configured cart is built to order. The only exception is for pre-configured models available in our showroom.":"Да, вы можете запросить тест-драйв на похожей модели. Однако увидеть именно тот гольф-кар, который вы заказали, до доставки невозможно, так как каждый сконфигурированный автомобиль изготавливается на заказ. Исключение составляют готовые модели, доступные в нашем шоуруме.",
  "What is the battery range?":"Какой запас хода у аккумулятора?",
  "The range is approximately 70–80 km on a full charge. With the 500W solar panel, always included, it reaches approximately 80–100 km in good sunlight: 2 hours of full sun recover about 7–12 km.":"Запас хода составляет примерно 70–80 км на полном заряде. С солнечной панелью мощностью 500 Вт, которая всегда включена в комплект, он достигает примерно 80–100 км при хорошем солнце: за 2 часа яркого солнца восстанавливается около 7–12 км.",
  "Can the solar panel fully charge the battery?":"Может ли солнечная панель полностью зарядить аккумулятор?",
  "The solar panel alone can fully recharge the battery in approximately 4 days of full sun without using the golf cart. It is designed to extend range and reduce consumption, not as the primary charging source.":"Одна только солнечная панель может полностью зарядить аккумулятор примерно за 4 дня полного солнца без использования гольф-кара. Она предназначена для увеличения запаса хода и снижения расхода энергии, а не как основной источник зарядки.",
  "How long does the battery last over time?":"Как долго служит аккумулятор?",
  "A lithium battery of this type lasts approximately 5–8 years, and even longer if you avoid fully discharging it regularly.":"Литиевый аккумулятор такого типа служит примерно 5–8 лет, а если избегать регулярной полной разрядки — ещё дольше.",
  "What is included in the base price?":"Что входит в базовую цену?",
  "The base price includes the golf cart with standard options and the 500W solar panel on the roof. Standard delivery across the Dominican Republic is also included; remote or difficult-access locations may require a delivery adjustment.":"Базовая цена включает гольф-кар со стандартными опциями и солнечную панель 500Вт на крыше. Также включена стандартная доставка по всей Доминиканской Республике; отдалённые или труднодоступные места могут потребовать корректировки стоимости доставки.",
  "What is the warranty?":"Какая предоставляется гарантия?",
  "The warranty period is 12 months. During this period, if any part fails due to non-artificial causes, the seller will replace it free of charge based on photos of the damaged parts provided by the buyer.":"Гарантийный период составляет 12 месяцев. В течение этого срока, если какая-либо деталь выйдет из строя по причинам, не связанным с неправильной эксплуатацией, продавец бесплатно заменит её на основании фотографий повреждённых деталей, предоставленных покупателем.",
  "Can I request maintenance for my golf cart?":"Могу ли я запросить техническое обслуживание своего гольф-кара?",
  "Yes, you can request maintenance through the website under the 'Service' section. We also offer repair services for golf carts not purchased from us, subject to prior assessment.":"Да, вы можете запросить обслуживание через сайт в разделе «Сервис». Мы также предлагаем ремонт гольф-каров, приобретённых не у нас, после предварительной оценки.",
  "Can I modify my configuration after ordering?":"Могу ли я изменить конфигурацию после оформления заказа?",
  "Can I add options after delivery?":"Могу ли я добавить опции после доставки?",
  "Yes, you can add options after delivery. These will require a separate payment and a new quote.":"Да, вы можете добавить опции после доставки. Это потребует отдельной оплаты и нового расчёта стоимости.",
  "Is the quote binding?":"Является ли предложение цены обязывающим?",
  "Is financing available?":"Доступно ли финансирование?",
  "Yes, it is possible to finance the purchase through installment payments, to be agreed upon at the time of purchase.":"Да, возможна оплата покупки в рассрочку, условия которой согласовываются в момент покупки.",
  "What is the maximum speed and passenger capacity?":"Какова максимальная скорость и вместимость пассажиров?",
  "The maximum speed is 20–25 km/h. The passenger capacity depends on the number of seats chosen during configuration.":"Максимальная скорость составляет 20–25 км/ч. Вместимость пассажиров зависит от количества мест, выбранных при конфигурации.",
  "Can I use the golf cart in the rain?":"Могу ли я использовать гольф-кар под дождём?",
  "Yes, the golf cart can be used in the rain. For added protection, you can add rain covers from the optional accessories section.":"Да, гольф-кар можно использовать под дождём. Для дополнительной защиты вы можете добавить защиту от дождя из раздела дополнительных аксессуаров.",
  "Is the golf cart street legal? Do I need insurance?":"Разрешена ли эксплуатация гольф-кара на дорогах общего пользования? Нужна ли страховка?",
  "The golf cart is approved for road use. However, TAAAC Solutions declines all responsibility for use that does not comply with the laws and regulations of the Dominican Republic. It is the buyer's responsibility to ensure compliance with local regulations regarding insurance, licensing, and road use.":"Гольф-кар допущен к эксплуатации на дорогах. Однако TAAAC Solutions снимает с себя всякую ответственность за использование, не соответствующее законам и нормам Доминиканской Республики. Покупатель несёт ответственность за соблюдение местных норм в отношении страхования, получения прав и использования на дорогах.",

  // Home categories
  "For Golf":"Для гольфа",
  "Road Use":"Для дорожного использования",
  "Golf courses":"Поля для гольфа",
  "Resorts":"Курорты",
  "Hotels":"Отели",
  "Golfers":"Игроки в гольф",
  "Private residences":"Частные резиденции",
  "Gated communities":"Закрытые жилые комплексы",
  "Villas":"Виллы",
  "We use cookies to analyze site traffic and improve your experience. See our Privacy Policy for details.":"Мы используем файлы cookie для анализа посещаемости сайта и улучшения вашего опыта. Подробности смотрите в нашей Политике конфиденциальности.",
  "Reject":"Отклонить",
  "Accept":"Принять",
  "7. Cookies and Google Analytics":"7. Файлы cookie и Google Analytics",
  "With your consent, our website uses Google Analytics to collect anonymous statistics on site usage, such as the pages visited, time spent on the site, and the general geographic location of visitors (country/region). This data is collected exclusively to understand how our website is used and to improve it, and is not sold, rented, or shared with third parties for marketing purposes. You can accept or decline this data collection at any time via the cookie banner shown on the site.":"С вашего согласия наш сайт использует Google Analytics для сбора анонимной статистики об использовании сайта, такой как посещённые страницы, время, проведённое на сайте, и общее географическое местоположение посетителей (страна/регион). Эти данные собираются исключительно для понимания того, как используется наш сайт, и для его улучшения; они не продаются, не сдаются в аренду и не передаются третьим лицам в маркетинговых целях. Вы можете в любой момент принять или отклонить сбор этих данных через баннер cookie, отображаемый на сайте.",
  "60V 100A — Lead-acid":"60В 100А — свинцово-кислотный",
  "72V 100A — Lead-acid":"72В 100А — свинцово-кислотный",
  "Delivery takes approximately 60 days after the initial 50% payment. This is because each golf cart is custom-built according to your configuration.":"Доставка занимает примерно 60 дней после первого платежа в размере 50%. Это связано с тем, что каждый гольф-кар изготавливается индивидуально по вашей конфигурации.",
  "Yes, modifications can be requested up to 7 days after the initial 50% payment.":"Да, изменения можно запросить в течение 7 дней после первого платежа в размере 50%.",
  "No, the quote itself is not binding. After placing your order, you have a 14-day window before the initial 50% payment becomes binding, giving you time to confirm every detail of your custom golf cart.":"Нет, само предложение цены не является обязывающим. После оформления заказа у вас есть 14 дней, прежде чем первый платёж в размере 50% станет обязательным — это даёт время подтвердить все детали вашего индивидуального гольф-кара.",
  "What happens if I cancel my order?":"Что произойдёт, если я отменю заказ?",
  "If you cancel within 14 days of placing your order, no fee applies. After that period, once the initial 50% payment is binding, cancelling will retain 50% of that first payment as a cancellation fee.":"Если вы отмените заказ в течение 14 дней с момента оформления, штраф не взимается. По истечении этого срока, когда первый платёж в размере 50% становится обязательным, при отмене будет удержано 50% этого первого платежа в качестве штрафа за отмену.",
  "Price includes taxes and standard delivery in the Dominican Republic. Remote or difficult-access locations may require a delivery adjustment.":"Цена включает налоги и стандартную доставку по Доминиканской Республике. Отдалённые или труднодоступные места могут потребовать корректировки стоимости доставки.",
  "On Order":"При заказе",
  "On Completion":"При завершении",
  "On Delivery":"При доставке",
  "To start building your golf cart":"Чтобы начать изготовление вашего гольф-кара",
  "Verified by photo, video or video call":"Подтверждается фото, видео или видеозвонком",
  "Turnkey delivery":"Доставка «под ключ»",
  "Select your language":"Выберите язык",
  "I have read and accept the ":"Я прочитал(а) и принимаю ",
  "$500 OFF your purchase!":"Скидка $500 на вашу покупку!",
  "Offer valid until December 31, 2026":"Предложение действует до 31 декабря 2026 года",
  "Got it!":"Понятно!",
  "Discount":"Скидка",
  "Subtotal":"Подытог",
  "By continuing, you accept our ":"Продолжая, вы принимаете нашу ",
  "Designing":"Настройка",
  "TAAAC's Choice":"Выбор TAAAC",
  "Last Step":"Последний Шаг",
  "Your Creation":"Твоё Творение",
  "You've made every choice.":"Ты сделал каждый выбор.",
  "Every detail carries your signature.":"Каждая деталь несёт твою подпись.",
  "Recommended for daily use.":"Рекомендуется для повседневного использования.",
  "We've already chosen the ideal power for daily use. Want a bit more? The choice is yours.":"Мы уже выбрали идеальную мощность для повседневного использования. Хочешь больше? Выбор за тобой.",
  "Our recommended balance between performance, efficiency and daily use.":"Наш рекомендованный баланс между производительностью, эффективностью и повседневным использованием.",
  "Energy from the sun. Included.":"Энергия солнца. Включена.",
  "Every Golf Cart is born with a solar panel included. Because under the Caribbean sun, for us, it simply made sense.":"Каждый гольф-кар рождается со встроенной солнечной панелью. Потому что под карибским солнцем для нас это просто имело смысл.",
  "We've already selected the ideal battery. If you want more range, you can choose to go further.":"Мы уже выбрали идеальную батарею. Если хочешь больше автономности, можешь выбрать больше.",
  "comfortable":"комфортный",
  "sporty":"спортивный",
  "You have a configuration in progress for":"У тебя есть незавершённая конфигурация для",
  "Do you want to continue where you left off?":"Хочешь продолжить с того места, где остановился?",
  "Start Over":"Начать заново",
  "Create your TAAAC":"Создай свой TAAAC",
  "12-Month Warranty Included":"Гарантия 12 месяцев включена",
  "See details in the FAQ":"Подробности в FAQ",
  "No reviews yet — be the first to share your experience!":"Пока нет отзывов — стань первым, кто поделится своим опытом!",
  "We've received your request!":"Мы получили твой запрос!",
  "Follow us":"Подписывайся",
  "Configure":"Настроить",
  "First things first — what would you like to name your golf cart?":"Прежде всего — как бы ты хотел назвать свой гольф-кар?",
  "Golf Course":"Поле для гольфа",
  "Here are a few accessories we recommend:":"Вот несколько аксессуаров, которые мы рекомендуем:",
  "How to Choose Your Golf Cart":"Как выбрать свой гольф-кар",
  "Let's Start":"Начнём",
  "Off-Road":"Бездорожье",
  "Show me other accessories":"Покажи другие аксессуары",
  "Showing grass tires, ideal for golf courses":"Показываю шины для травы, идеальные для полей для гольфа",
  "Showing off-road tires, ideal for rough terrain":"Показываю внедорожные шины, идеальные для сложной местности",
  "Letters only":"Только буквы",
  "Must start with + and have at least 11 digits":"Должен начинаться с + и содержать не менее 11 цифр",
  "Must contain @":"Должен содержать @",
  "A gift for your review — TAAAC Solutions":"Подарок за твой отзыв — TAAAC Solutions",
  "Service & Repairs":"Сервис и Ремонт",
  "Maintenance & Repairs":"Обслуживание и Ремонт",
  "Electric Motor Repair":"Ремонт электродвигателя",
  "Steering Repair":"Ремонт рулевого управления",
  "Bodywork":"Кузовные работы",
  "What's included":"Что включено",
  "Solar panel included on every unit":"Солнечная панель включена в каждый экземпляр",
  "Fully customizable body color, seats and accessories":"Полностью настраиваемый цвет кузова, сиденья и аксессуары",
  "Configure this Model":"Настроить эту модель",
  "12-month warranty included":"Гарантия 12 месяцев включена",
  "About Us":"О нас",
  "Our Models":"Наши модели",
  "Back to Home":"Вернуться на главную",
  "20 customers":"20 клиентов",
  "Cancel":"Отмена",
  "Error sending review. Please try again.":"Ошибка при отправке отзыва. Попробуйте снова.",
  "Location (optional)":"Местоположение (необязательно)",
  "Please fill in your name and review":"Пожалуйста, укажите имя и отзыв",
  "Sending...":"Отправка...",
  "Thank you for your review!":"Спасибо за твой отзыв!",
  "Write a Review":"Написать отзыв",
  "Your name":"Твоё имя",
  "Your review":"Твой отзыв",
  "Create your unique golf cart":"Создай свой уникальный гольф-кар",
  "and":"и",
  "get it delivered straight to your door":"получи его с доставкой на дом",
  "Custom golf carts, local support and":"Индивидуальные гольф-кары, местная поддержка и",
  "delivery throughout the Dominican Republic.":"доставка по всей Доминиканской Республике.",
  "Get Started":"Начать",
  "Create your personal golf cart and":"Создай свой личный гольф-кар и",
  "get it delivered straight to your door.":"получите его с доставкой на дом.",
  "Freedom is measured by the emotions you live along the way.":"Свобода измеряется эмоциями, которые ты переживаешь в пути.",
  "Golf Cart Guides":"Гиды по гольф-карам",
  "See All Guides →":"Все гиды →",
  "Choose Your Cart":"Выбери свой гольф-кар",
  "How to Choose a Golf Cart":"Как выбрать гольф-кар",
  "2, 4 or 6 Seats":"2, 4 или 6 мест",
  "Battery & Power":"Батарея и мощность",
  "Lithium vs Lead":"Литий против свинца",
  "48V vs 72V":"48В против 72В",
  "Buying & Maintenance":"Покупка и обслуживание",
  "What to Check Before Buying":"Что проверить перед покупкой",
  "Caring for It Near the Sea":"Уход за гольф-каром у моря",
  "Range":"Запас хода",
  "Extended range":"Увеличенный запас хода",
  "Optional":"Опции",
  "Maintenance":"Обслуживание",
  "Home":"Главная",
  "Premium Golf Cart · Bayahibe & Dominicus · Dominican Republic":"Premium Golf Cart · Bayahibe & Dominicus · Доминиканская Республика",
  "We deliver electric golf carts across the whole country — see our ":"Мы доставляем электрические гольф-кары по всей стране — смотрите наши ",
  "golf carts available across the Dominican Republic":"гольф-кары, доступные по всей Доминиканской Республике",
  "Pure white":"Чисто-белый",
  "Cream":"Кремово-белый",
  "Traffic red":"Транспортный красный",
  "Traffic orange":"Транспортный оранжевый",
  "Yellow orange":"Жёлто-оранжевый",
  "Signal yellow":"Сигнальный жёлтый",
  "Yellow green":"Жёлто-зелёный",
  "Traffic green":"Транспортный зелёный",
  "Traffic blue":"Транспортный синий",
  "Traffic purple":"Транспортный пурпурный",
  "48V 150Ah — Elite Lithium Battery":"48V 150Ah — литиевая батарея Elite",
  "60V 150Ah — Elite Lithium Battery":"60V 150Ah — литиевая батарея Elite",
  "72V 120Ah — Elite Lithium Battery":"72V 120Ah — литиевая батарея Elite",
  "Cream white":"Кремово-белый",
  "Grey white":"Серо-белый",
  "White":"Белый",
  "Light grey":"Светло-серый",
  "Silver grey":"Серебристо-серый",
  "Anthracite grey":"Антрацитово-серый",
  "Black grey":"Чёрно-серый",
  "Black":"Чёрный",
  "Jet black":"Глубокий чёрный",
  "Graphite black":"Графитово-чёрный",
  "Flame red":"Пламенно-красный",
  "Carmine red":"Кармин",
  "Red":"Красный",
  "Orange":"Оранжевый",
  "Yellow":"Жёлтый",
  "Zinc yellow":"Цинково-жёлтый",
  "Emerald green":"Изумрудно-зелёный",
  "Grass green":"Травянисто-зелёный",
  "Yellow-green":"Жёлто-зелёный",
  "Green":"Зелёный",
  "Ultramarine blue":"Ультрамариновый синий",
  "Blue":"Синий",
  "Sky blue":"Небесно-голубой",
  "Pastel blue":"Пастельно-голубой",
  "Purple":"Фиолетовый",
  "Ochre brown":"Охристо-коричневый",
  "Chocolate brown":"Шоколадно-коричневый",
  "Sand beige":"Песочно-бежевый",
  "Camel brown":"Верблюжий коричневый",
  "Chocolate":"Шоколадный",
  "Night blue":"Ночной синий",
  "Bordeaux":"Бордовый",
  "Grey":"Серый",
  "Cognac":"Коньячный",
  "Forest green":"Лесной зелёный",
  "Sport red":"Спортивный красный",
  "Welcome! Thank you for visiting our site. We sell golf carts for every need — let's find the right one for you together.":"Добро пожаловать! Спасибо, что посетили наш сайт. Мы продаём гольф-кары на любой случай — давайте вместе найдём подходящий именно вам.",
  "About TAAAC Solutions – Electric Golf Carts in Bayahibe":"О компании TAAAC Solutions – электрические гольф-кары в Байяибе",
  "Do you deliver golf carts throughout the Dominican Republic?":"Осуществляете ли вы доставку гольф-каров по всей Доминиканской Республике?",
  "Yes. TAAAC Solutions is based in Bayahibe and delivers electric golf carts across the Dominican Republic.":"Да. TAAAC Solutions базируется в Байяибе и доставляет электрические гольф-кары по всей Доминиканской Республике.",
  "Can I customize my golf cart?":"Могу ли я настроить свой гольф-кар по индивидуальным параметрам?",
  "Yes. Our online configurator lets you choose colors, seats, wheels, steering wheel and accessories for your golf cart.":"Да. Наш онлайн-конфигуратор позволяет выбрать цвета, сиденья, колёса, руль и аксессуары для вашего гольф-кара.",
  "Which golf cart model should I choose?":"Какую модель гольф-кара мне выбрать?",
  "It depends on your needs: Model A is classic and elegant, Model B is built for off-road terrain, Model C is sporty, and Model D is designed for family comfort.":"Это зависит от ваших потребностей: Модель A — классическая и элегантная, Модель B создана для бездорожья, Модель C — спортивная, а Модель D разработана для комфорта всей семьи.",
  "How can I request information or a quote?":"Как я могу запросить информацию или расчёт стоимости?",
  "You can configure your golf cart online and submit a request, or contact us directly through our contact page.":"Вы можете настроить гольф-кар онлайн и отправить запрос, либо связаться с нами напрямую через страницу контактов.",
  "Choose Your Golf Cart":"Выберите Свой Гольф-кар",
  "Customize Your Golf Cart":"Настройте Свой Гольф-кар",
  "Every TAAAC Solutions golf cart can be personalized through our online configurator — choose your model, colors, seats, wheels, steering wheel and accessories to build a golf cart that's truly yours.":"Каждый гольф-кар TAAAC Solutions можно персонализировать с помощью нашего онлайн-конфигуратора — выберите модель, цвета, сиденья, колёса, руль и аксессуары, чтобы создать гольф-кар, который по-настоящему ваш.",
  "Start configuring your electric golf cart →":"Начните настройку своего электрического гольф-кара →",
  "Delivery Across the Dominican Republic":"Доставка по Всей Доминиканской Республике",
  "TAAAC Solutions delivers electric golf carts throughout the Dominican Republic. We are based in Bayahibe and also deliver on request to Punta Cana, Bávaro, Santo Domingo and the rest of the country, with the delivery cost confirmed before you order.":"TAAAC Solutions доставляет электрические гольф-кары по всей Доминиканской Республике. Мы находимся в Байяибе и также доставляем по запросу в Пунта-Кану, Баваро, Санто-Доминго и по всей стране; стоимость доставки подтверждается до заказа.",
  "Why Choose an Electric Golf Cart?":"Почему Стоит Выбрать Электрический Гольф-кар?",
  "Electric golf carts are a practical, quiet and low-impact way to get around residences, villas, resorts, private communities and tourist properties in the Dominican Republic — as well as for local trips where their use is permitted.":"Электрические гольф-кары — это практичный, тихий и щадящий способ передвижения по жилым комплексам, виллам, курортам, закрытым посёлкам и туристическим объектам в Доминиканской Республике, а также для местных поездок там, где это разрешено.",
  "Service & Support":"Сервис и Поддержка",
  "TAAAC Solutions also offers maintenance, service and repairs for your golf cart, with local support in Bayahibe and La Romana.":"TAAAC Solutions также предлагает техническое обслуживание, сервис и ремонт вашего гольф-кара с локальной поддержкой в Байяибе и Ла-Романа.",
  "Learn more about our service & repairs →":"Узнать больше о нашем сервисе и ремонте →",
  "See all FAQs →":"Смотреть все вопросы и ответы →",
  "Ready to Find Your Golf Cart?":"Готовы Найти Свой Гольф-кар?",
  "Configure Now":"Настроить Сейчас",
  "A lithium battery of this type lasts approximately 5–8 years, and potentially even longer if you avoid fully discharging it regularly.":"Литиевый аккумулятор такого типа служит примерно 5–8 лет, а если избегать регулярной полной разрядки — потенциально ещё дольше.",
  "Required":"Обязательно",
  "Please fill in all required fields":"Пожалуйста, заполните все обязательные поля",
  "Review your configuration and request your personalized quote":"Проверьте свою конфигурацию и запросите персональное предложение",
  "Request a personalized quote":"Запросить персональное предложение",
  "Address *":"Адрес *",
  "Delivery location *":"Место доставки *",
  "Hi, I'd like a personalized quote for":"Здравствуйте, я хотел(а) бы получить персональное предложение для",
  "Name":"Имя",
  "Body color":"Цвет кузова",
  "Seat type":"Тип сиденья",
  "Seat color":"Цвет сиденья",
  "CONFIGURATION:":"КОНФИГУРАЦИЯ:",
  "OPTIONS:":"ОПЦИИ:",
  "Assistance & Repairs":"Помощь и Ремонт",
  "Maintenance Plans":"Планы Обслуживания",
  "Good morning, I would like more information.":"Здравствуйте, я хотел(а) бы получить дополнительную информацию.",
  "Yes, you can choose one of our maintenance plans in the 'Maintenance' section. We also accept golf carts not purchased from us, subject to a free technical assessment.":"Да, вы можете выбрать один из наших планов обслуживания в разделе «Обслуживание». Мы также принимаем гольф-кары, приобретённые не у нас, после бесплатной технической оценки.",
  "Fill in your details for the booking":"Заполните данные для бронирования",
  "Demo photo":"Демонстрационное фото",
  // SEO (titoli e descrizioni delle pagine)
  "Custom Electric Golf Carts in Bayahibe | TAAAC Solutions":"Электрические гольф-кары на заказ в Bayahibe | TAAAC Solutions",
  "Discover custom electric golf carts in Bayahibe, La Romana, Dominican Republic. Choose your model, personalize your golf cart and contact TAAAC Solutions.":"Электрические гольф-кары на заказ в Bayahibe, La Romana, Доминиканская Республика. Выберите модель, настройте свой гольф-кар и свяжитесь с TAAAC Solutions.",
  "About TAAAC Solutions | Electric Golf Carts Bayahibe":"О TAAAC Solutions | Электрические гольф-кары в Bayahibe",
  "Learn about TAAAC Solutions, specializing in custom electric golf carts in Bayahibe and La Romana, Dominican Republic.":"Узнайте о TAAAC Solutions — специалистах по электрическим гольф-карам на заказ в Bayahibe и La Romana, Доминиканская Республика.",
  "Golf Cart Service & Repairs in Bayahibe | TAAAC Solutions":"Сервис и ремонт гольф-каров в Bayahibe | TAAAC Solutions",
  "Golf cart maintenance, service and repairs in Bayahibe and La Romana, Dominican Republic. Contact TAAAC Solutions for assistance.":"Обслуживание, сервис и ремонт гольф-каров в Bayahibe и La Romana, Доминиканская Республика. Свяжитесь с TAAAC Solutions для помощи.",
  "TAAAC Care Maintenance Plans in Bayahibe | TAAAC Solutions":"Планы обслуживания TAAAC Care в Bayahibe | TAAAC Solutions",
  "Annual maintenance plans for electric golf carts in Bayahibe and La Romana, Dominican Republic: TAAAC Basic, TAAAC Care and TAAAC Care Plus with courtesy golf cart.":"Годовые планы обслуживания электрических гольф-каров в Bayahibe и La Romana, Доминиканская Республика: TAAAC Basic, TAAAC Care и TAAAC Care Plus с подменным гольф-каром.",
  "Contact TAAAC Solutions | Golf Carts in Bayahibe":"Связаться с TAAAC Solutions | Гольф-кары в Bayahibe",
  "Contact TAAAC Solutions for electric golf carts, customization, sales and assistance in Bayahibe and La Romana, Dominican Republic.":"Свяжитесь с TAAAC Solutions по вопросам электрических гольф-каров, персонализации, продажи и поддержки в Bayahibe и La Romana, Доминиканская Республика.",
  "Golf Cart FAQ | TAAAC Solutions Dominican Republic":"Вопросы о гольф-карах | TAAAC Solutions Доминикана",
  "Answers to common questions about electric golf carts, batteries, maintenance, customization and delivery in the Dominican Republic.":"Ответы на частые вопросы об электрических гольф-карах, батареях, обслуживании, персонализации и доставке в Доминиканской Республике.",
  "Privacy Policy | TAAAC Solutions":"Политика конфиденциальности | TAAAC Solutions",
  "Read the TAAAC Solutions privacy policy and learn how personal data is handled and protected.":"Ознакомьтесь с политикой конфиденциальности TAAAC Solutions и узнайте, как обрабатываются и защищаются персональные данные.",
  "Model A Electric Golf Cart | TAAAC Solutions Dominican Republic":"Электрический гольф-кар Модель A | TAAAC Solutions Доминикана",
  "Discover the TAAAC Solutions Model A electric golf cart. Custom configurations and accessories available in Bayahibe, La Romana, Dominican Republic.":"Электрический гольф-кар Модель A от TAAAC Solutions. Индивидуальные конфигурации и аксессуары в Bayahibe, La Romana, Доминиканская Республика.",
  "Model B Off-Road Golf Cart | TAAAC Solutions Dominican Republic":"Внедорожный гольф-кар Модель B | TAAAC Solutions Доминикана",
  "Discover the TAAAC Solutions Model B off-road electric golf cart, designed for versatility and customizable in Bayahibe, Dominican Republic.":"Внедорожный электрический гольф-кар Модель B от TAAAC Solutions — универсальный и настраиваемый, в Bayahibe, Доминиканская Республика.",
  "Model C Sport Golf Cart | TAAAC Solutions Dominican Republic":"Спортивный гольф-кар Модель C | TAAAC Solutions Доминикана",
  "Discover the sporty TAAAC Solutions Model C electric golf cart with customizable colors, seats and accessories in the Dominican Republic.":"Спортивный электрический гольф-кар Модель C от TAAAC Solutions с выбором цветов, сидений и аксессуаров в Доминиканской Республике.",
  "Model D Family Golf Cart | TAAAC Solutions Dominican Republic":"Семейный гольф-кар Модель D | TAAAC Solutions Доминикана",
  "Discover the TAAAC Solutions Model D family electric golf cart, designed for comfort and customizable in Bayahibe, Dominican Republic.":"Семейный электрический гольф-кар Модель D от TAAAC Solutions — комфортный и настраиваемый, в Bayahibe, Доминиканская Республика.",
  "Customize Your Electric Golf Cart | TAAAC Solutions Bayahibe":"Настройте свой электрический гольф-кар | TAAAC Solutions Bayahibe",
  "Configure your electric golf cart online. Choose your model, colors, seats, wheels and accessories with TAAAC Solutions in Bayahibe.":"Настройте электрический гольф-кар онлайн. Выберите модель, цвета, сиденья, колёса и аксессуары с TAAAC Solutions в Bayahibe.",
  // FAQ TAAAC Care e condivisione configurazione
  "What is the difference between TAAAC Basic, TAAAC Care and TAAAC Care Plus?":"Чем отличаются TAAAC Basic, TAAAC Care и TAAAC Care Plus?",
  "TAAAC Basic ($99/year) includes 2 at-home maintenance visits per year scheduled by TAAAC, complete technical checks, a technical report and digital history. TAAAC Care ($149/year) adds direct booking with priority access and WhatsApp technical support. TAAAC Care Plus ($249/year) adds a courtesy golf cart, up to 25% off spare parts, pickup and return, and priority WhatsApp response.":"TAAAC Basic ($99 в год) включает 2 обслуживания в год на дому по графику TAAAC, полные технические проверки, технический отчёт и цифровую историю. TAAAC Care ($149 в год) добавляет прямую запись с приоритетом и техническую поддержку в WhatsApp. TAAAC Care Plus ($249 в год) добавляет подменный гольф-кар, скидку до 25% на запчасти, забор и возврат транспортного средства и приоритетный ответ в WhatsApp.",
  "How does the TAAAC Care Plus courtesy golf cart work?":"Как работает подменный гольф-кар в TAAAC Care Plus?",
  "If your golf cart's repair takes at least 24 hours, we provide a courtesy golf cart at no extra cost until the repair is completed, subject to availability. The service covers Bayahibe, Dominicus and Casa de Campo. Charging the courtesy vehicle is the customer's responsibility, and the vehicle is checked together at handover and return.":"Если ремонт вашего гольф-кара занимает не менее 24 часов, мы предоставляем подменный гольф-кар без дополнительной оплаты до окончания ремонта, при наличии. Услуга действует в Байяибе, Доминикусе и Casa de Campo. Зарядка подменного транспортного средства — за счёт клиента, а его состояние проверяется вместе при выдаче и возврате.",
  "Is there a discount for paying TAAAC Care for 3 years?":"Есть ли скидка при оплате TAAAC Care на 3 года?",
  "Yes. TAAAC Solutions customers who pay three years in advance pay $250 for Basic (instead of $297), $370 for Care (instead of $447) and $620 for Care Plus (instead of $747).":"Да. Клиенты TAAAC Solutions, оплачивающие три года вперёд, платят $250 за Basic (вместо $297), $370 за Care (вместо $447) и $620 за Care Plus (вместо $747).",
  "Can I share my golf cart configuration?":"Могу ли я поделиться конфигурацией своего гольф-кара?",
  "Yes. In the configurator summary, tap \"Share your configuration\": you get a link that reopens exactly the same golf cart, to send to family or partners via WhatsApp or email.":"Да. В итоге конфигуратора нажмите «Поделиться конфигурацией»: вы получите ссылку, которая откроет точно такой же гольф-кар, — её можно отправить семье или партнёрам в WhatsApp или по почте.",
};
function ru(en) { return RU_DICT[en] || en; }

// ── FRENCH TRANSLATION DICTIONARY (keyed by the English source string) ─────
const FR_DICT = {
  "Add more options":"Ajouter d'autres options",
  "Address":"Adresse",
  "Advice":"Conseils",
  "All rights reserved":"Tous droits réservés",
  "Always Included":"Toujours inclus",
  "Back":"Retour",
  "Back to Home":"Retour à l'accueil",
  "Balance on delivery":"Solde à la livraison",
  "Battery":"Batterie",
  "Body Color":"Couleur de carrosserie",
  "Book":"Réserver",
  "Book a Service":"Réserver un entretien",
  "Booking Sent!":"Réservation envoyée !",
  "Browse models":"Parcourir les modèles",
  "Browse ready-to-buy golf carts already set up and available now.":"Découvrez les voiturettes de golf prêtes à l'achat, déjà configurées et disponibles dès maintenant.",
  "Build your golf cart from scratch, choosing every detail yourself.":"Créez votre voiturette de golf de A à Z, en choisissant chaque détail vous-même.",
  "Choose the Model":"Choisissez le modèle",
  "Choose your Golf Cart":"Choisissez votre voiturette de golf",
  "Choose your battery":"Choisissez votre batterie",
  "Choose your motor":"Choisissez votre moteur",
  "Choose your seat type":"Choisissez votre type de siège",
  "Choose your steering wheel":"Choisissez votre volant",
  "Choose your style":"Choisissez votre style",
  "Choose your windshield":"Choisissez votre pare-brise",
  "Click to open":"Cliquez pour ouvrir",
  "Close":"Fermer",
  "Coming soon":"Bientôt disponible",
  "Configure your own":"Configurez la vôtre",
  "Confirm & Details":"Confirmation et coordonnées",
  "Contact":"Contact",
  "Contact Us":"Contactez-nous",
  "Continue":"Continuer",
  "Customize your golf cart with accessories":"Personnalisez votre voiturette de golf avec des accessoires",
  "Default":"Par défaut",
  "Delivery across Dominican Republic":"Livraison dans toute la République Dominicaine",
  "Delivery location":"Lieu de livraison",
  "Describe what you need...":"Décrivez ce dont vous avez besoin...",
  "Edit":"Modifier",
  "Estimated Delivery":"Délai de livraison estimé",
  "Everything you need to know about TAAAC Solutions":"Tout ce que vous devez savoir sur TAAAC Solutions",
  "Fill in your details to receive the official quote":"Renseignez vos coordonnées pour recevoir le devis officiel",
  "For Sale":"À vendre",
  "Frequently Asked Questions":"Foire aux questions",
  "TAAAC Solutions declines all responsibility for use of the vehicle that does not comply with the laws, regulations, and requirements in force in the Dominican Republic or in any other country where the vehicle is used. It is the sole responsibility of the buyer to obtain any required insurance, licenses, or permits.":"TAAAC Solutions décline toute responsabilité quant à l'utilisation du véhicule non conforme aux lois, règlements et exigences en vigueur en République Dominicaine ou dans tout autre pays où le véhicule est utilisé. Il incombe uniquement à l'acheteur d'obtenir toute assurance, licence ou permis requis.",
  "Golf Cart for every need":"Une voiturette de golf pour chaque besoin",
  "Grass tires":"Pneus pour gazon",
  "How would you like to proceed?":"Comment souhaitez-vous procéder ?",
  "Included":"Inclus",
  "Join Our Team":"Rejoignez notre équipe",
  "Last updated: 2026":"Dernière mise à jour : 2026",
  "When you submit a quote request or collaboration request, we collect: first name, last name, phone number, email address, delivery address, and any notes you provide. Data may also be collected through Facebook and Instagram lead forms, and may include your name, email address, phone or WhatsApp number, and any information you voluntarily provide.":"Lorsque vous soumettez une demande de devis ou de collaboration, nous collectons : prénom, nom, numéro de téléphone, adresse e-mail, adresse de livraison, et toute note que vous fournissez. Les données peuvent également être collectées via les formulaires de prospects Facebook et Instagram, et peuvent inclure votre nom, votre adresse e-mail, votre numéro de téléphone ou WhatsApp, et toute information que vous fournissez volontairement.",
  "Your data is used to: respond to your request; contact you by email, phone, or WhatsApp when needed; prepare a quote; verify payments; and organize the delivery of your golf cart. We do not sell or rent your personal data. We only share it with third parties when necessary to provide the requested service, process payments or organize delivery, or when required by law.":"Vos données sont utilisées pour : répondre à votre demande ; vous contacter par e-mail, téléphone ou WhatsApp lorsque nécessaire ; préparer un devis ; vérifier les paiements ; et organiser la livraison de votre golf cart. Nous ne vendons ni ne louons vos données personnelles. Nous ne les partageons avec des tiers que lorsque cela est nécessaire pour fournir le service demandé, traiter les paiements ou organiser la livraison, ou lorsque la loi l'exige.",
  "Legal Disclaimer":"Avertissement légal",
  "Location":"Emplacement",
  "Model":"Modèle",
  "Motor":"Moteur",
  "Name *":"Prénom *",
  "Next":"Suivant",
  "Not available Model A":"Non disponible pour le Modèle A",
  "Notes":"Remarques",
  "Number of Seats":"Nombre de places",
  "On Request":"Sur demande",
  "Options":"Options",
  "Options & Accessories":"Options et accessoires",
  "Other":"Autre",
  "Other battery options":"Autres options de batterie",
  "Other inches":"Autre taille (pouces)",
  "Other motor options":"Autres options de moteur",
  "Other seat options":"Autres options de siège",
  "Other steering options":"Autres options de volant",
  "Other windshield options":"Autres options de pare-brise",
  "Our categories":"Nos catégories",
  "Our team will contact you within 24 hours.":"Notre équipe vous contactera sous 24 heures.",
  "Our team will contact you within 24 hours to schedule your interview.":"Notre équipe vous contactera sous 24 heures pour planifier votre entretien.",
  "Partner with us":"Devenez partenaire",
  "Phone *":"Téléphone *",
  "Please enter a valid email":"Veuillez saisir un email valide",
  "Please fill Name, Email and Phone":"Veuillez remplir le nom, l'email et le téléphone",
  "Please select at least one service":"Veuillez sélectionner au moins un service",
  "Pre-configured models":"Modèles préconfigurés",
  "Premium Golf Cart":"Voiturette de golf premium",
  "Privacy Policy":"Politique de confidentialité",
  "Quick reply":"Réponse rapide",
  "Read our advice":"Lire nos conseils",
  "Ready to Buy":"Prêt à l'achat",
  "Recommended":"Recommandé",
  "Repair Service":"Service de réparation",
  "Repairs":"Réparations",
  "Reply in 24h":"Réponse sous 24h",
  "Request":"Demande",
  "Request Sent!":"Demande envoyée !",
  "Request a free interview":"Demander un entretien gratuit",
  "Review your configuration":"Vérifiez votre configuration",
  "Scheduled Maintenance":"Entretien programmé",
  "Seat":"Siège",
  "Seat Color":"Couleur du siège",
  "Select one or more services":"Sélectionnez un ou plusieurs services",
  "Select the options you want to add":"Sélectionnez les options que vous souhaitez ajouter",
  "Selected":"Sélectionné",
  "Send":"Envoyer",
  "Service":"Service",
  "Standard only":"Standard uniquement",
  "Start configuring":"Commencer la configuration",
  "Starting from":"À partir de",
  "Steering Wheel":"Volant",
  "Step":"Étape",
  "Still have questions? Contact us":"Encore des questions ? Contactez-nous",
  "Summary":"Résumé",
  "Surname":"Nom de famille",
  "Surname *":"Nom de famille *",
  "The official quote will be calculated by our team, including any discounts.":"Le devis officiel sera calculé par notre équipe, remises éventuelles incluses.",
  "Tires & Wheels":"Pneus et roues",
  "Total":"Total",
  "Trusted by Our Customers":"La confiance de nos clients",
  "Want to grow with us?":"Envie de grandir avec nous ?",
  "We are TAAAC Solutions, a premium golf cart sales company based in Bayahibe and Dominicus, Dominican Republic. We are looking for motivated partners and collaborators across the entire country to help us grow and bring premium golf carts to more communities, resorts, and residences.":"Nous sommes TAAAC Solutions, une entreprise premium de vente de voiturettes de golf basée à Bayahibe et Dominicus, en République Dominicaine. Nous recherchons des partenaires et collaborateurs motivés dans tout le pays pour nous aider à grandir et à apporter des voiturettes de golf premium à davantage de communautés, resorts et résidences.",
  "We recommend a lithium battery because it lasts much longer, with over 3,000 charge cycles. It also charges faster, requires less maintenance, and lithium loses very little charge if the golf car sits idle for weeks. Ideal where heat and humidity are high.":"Nous recommandons une batterie au lithium, car elle dure beaucoup plus longtemps, avec plus de 3 000 cycles de charge. Elle se recharge aussi plus rapidement, nécessite moins d'entretien, et perd très peu de charge si la voiturette reste inutilisée pendant plusieurs semaines. Idéale dans les zones à forte chaleur et humidité.",
  "We'll get back to you to schedule your free interview":"Nous vous recontacterons pour planifier votre entretien gratuit",
  "We're preparing a selection of ready-to-buy golf carts. Check back soon, or configure your own right now.":"Nous préparons une sélection de voiturettes de golf prêtes à l'achat. Revenez bientôt, ou configurez la vôtre dès maintenant.",
  "What they say about us":"Ce que disent nos clients à propos de nous",
  "Windshield":"Pare-brise",
  "Your Details":"Vos coordonnées",
  "from":"à partir de",
  "of":"sur",
  "seats":"places",
  "Error sending. Please try WhatsApp.":"Erreur d'envoi. Veuillez essayer WhatsApp.",
  "Error sending request. Please try WhatsApp.":"Erreur lors de l'envoi de la demande. Veuillez essayer WhatsApp.",
  "Error sending request. Please try again.":"Erreur lors de l'envoi de la demande. Veuillez réessayer.",
  "+2 models only":"Modèles +2 uniquement",
  "1. Data Controller":"1. Responsable du traitement",
  "TAAAC Solutions is the Data Controller responsible for the processing of personal data collected through taaac.solutions and TAAAC Solutions contact forms. Contact: info@taaac.solutions":"TAAAC Solutions est le Responsable du Traitement des données personnelles collectées via taaac.solutions et les formulaires de contact de TAAAC Solutions. Contact : info@taaac.solutions",
  "2. Data We Collect":"2. Données que nous collectons",
  "When you submit a quote request or collaboration request, we collect: first name, last name, phone number, email address, delivery address, and any notes you provide.":"Lorsque vous soumettez une demande de devis ou de collaboration, nous collectons : prénom, nom, numéro de téléphone, adresse email, adresse de livraison et toute remarque que vous fournissez.",
  "3. How We Use Your Data":"3. Comment nous utilisons vos données",
  "Your data is used exclusively to respond to your request, provide a quote, or schedule a meeting. We do not sell, rent, or share your data with third parties.":"Vos données sont utilisées exclusivement pour répondre à votre demande, fournir un devis ou planifier un rendez-vous. Nous ne vendons, ne louons ni ne partageons vos données avec des tiers.",
  "4. Data Retention":"4. Conservation des données",
  "We retain your data only for as long as necessary to fulfill your request, and for a maximum of 12 months unless you request earlier deletion.":"Nous conservons vos données uniquement le temps nécessaire pour traiter votre demande, et pour une durée maximale de 12 mois, sauf si vous demandez une suppression anticipée.",
  "5. Your Rights":"5. Vos droits",
  "You have the right to: access your data, request correction or deletion, and withdraw consent at any time. To exercise these rights, contact us at info@taaac.solutions.":"Vous avez le droit : d'accéder à vos données, d'en demander la correction ou la suppression, et de retirer votre consentement à tout moment. Pour exercer ces droits, contactez-nous à info@taaac.solutions.",
  "6. Applicable Law":"6. Loi applicable",
  "This privacy policy is governed by Law 172-13 on the Protection of Personal Data of the Dominican Republic.":"Cette politique de confidentialité est régie par la loi 172-13 relative à la protection des données personnelles de la République Dominicaine.",

  // Model descriptions
  "Classic and elegant. Perfect for golf courses, resorts and hotels.":"Classique et élégant. Parfait pour les golfs, les resorts et les hôtels.",
  "Powerful off-road. Conquers any terrain.":"Puissant tout-terrain. Conquiert tous les terrains.",
  "Sporty and refined. Leather seats and premium wheels.":"Sportif et raffiné. Sièges en cuir et jantes premium.",
  "Maximum family comfort. Extra space with golf bag holder.":"Confort familial maximal. Espace supplémentaire avec porte-sac de golf.",

  // Seats options
  "2 Seats":"2 places",
  "Compact and agile":"Compact et agile",
  "2+2 Seats":"2+2 places",
  "With rear seat":"Avec siège arrière",
  "4 Seats":"4 places",
  "Ideal for families":"Idéal pour les familles",
  "4+2 Seats":"4+2 places",
  "Extra rear space":"Espace supplémentaire à l'arrière",
  "Other Seats":"Autre nombre de places",
  "On request":"Sur demande",

  // Seat types
  "Standard Seat":"Siège standard",
  "Ergonomic and comfortable. Default.":"Ergonomique et confortable. Par défaut.",
  "Sport Seat":"Siège sport",
  "Black leather with red stitching.":"Cuir noir avec surpiqûres rouges.",
  "Premium Padded Seat":"Siège premium rembourré",
  "Thickened with integrated seatbelt.":"Rembourrage épaissi avec ceinture intégrée.",
  "Premium with Headrest":"Premium avec appuie-tête",
  "Maximum comfort with headrests.":"Confort maximal avec appuie-têtes.",

  // Steering wheels
  "Standard Steering Wheel":"Volant standard",
  "Classic black, included in all models":"Noir classique, inclus sur tous les modèles",
  "Sport Steering Wheel":"Volant sport",
  "Carbon fiber with display":"Fibre de carbone avec écran",
  "Carbon Fiber Wheel":"Volant en fibre de carbone",
  "Black leather with carbon fiber spokes":"Cuir noir avec rayons en fibre de carbone",

  // Tires
  "Grass 10\"":"Gazon 10\"",
  "Standard for golf courses":"Standard pour les golfs",
  "Grass 12\"":"Gazon 12\"",
  "Greater stability":"Plus grande stabilité",
  "Grass 14\"":"Gazon 14\"",
  "Maximum contact surface":"Surface de contact maximale",
  "Off-Road 12\"":"Tout-terrain 12\"",
  "Knobby tire":"Pneu crampons",
  "Off-Road 14\"":"Tout-terrain 14\"",
  "Premium aggressive knobby":"Crampons agressifs premium",

  // Windshields
  "Standard Windshield":"Pare-brise standard",
  "Fixed transparent, classic":"Fixe transparent, classique",
  "Folding Transparent":"Pliable transparent",
  "Foldable transparent":"Pare-brise pliable transparent",
  "Folding Brown":"Pliable marron",
  "Smoked/bronze foldable":"Fumé/bronze pliable",
  "Tempered Windshield":"Pare-brise trempé",
  "Tempered glass, maximum resistance":"Verre trempé, résistance maximale",

  // Batteries
  "48V 150A — Lead-acid battery":"48V 150A — Batterie plomb-acide",
  "48V 150A — Lithium battery":"48V 150A — Batterie au lithium",
  "60V 100A / 72V 100A — Lead-acid":"60V 100A / 72V 100A — Plomb-acide",
  "60V 150A — Lithium battery":"60V 150A — Batterie au lithium",

  // Motors
  "Efficient and silent":"Efficace et silencieux",
  "Perfect balance":"Équilibre parfait",
  "Maximum power":"Puissance maximale",

  // Optional items
  "500W Solar Panel":"Panneau solaire 500W",
  "Integrated solar charging. Always included.":"Charge solaire intégrée. Toujours inclus.",
  "Rain Cover":"Housse anti-pluie",
  "Full protection from rain and wind.":"Protection complète contre la pluie et le vent.",
  "Protective Cover":"Housse de protection",
  "Full protective cover for parking.":"Housse de protection intégrale pour le stationnement.",
  "Sun Shade Curtains":"Rideaux pare-soleil",
  "Roll-up curtains against tropical sun.":"Rideaux enroulables contre le soleil tropical.",
  "LED Mirrors":"Rétroviseurs à LED",
  "Mirrors with integrated LED indicators.":"Rétroviseurs avec clignotants LED intégrés.",
  "Roof LED Spotlights":"Projecteurs LED de toit",
  "4 high-brightness lights for nighttime.":"4 phares haute luminosité pour la nuit.",
  "Under-Roof LED Strip":"Bandeau LED sous le toit",
  "Ambient LED blue lighting.":"Éclairage d'ambiance LED bleu.",
  "Emergency Light Kit":"Kit de feux d'urgence",
  "Flashers + professional siren.":"Gyrophares + sirène professionnelle.",
  "Touch Screen Display":"Écran tactile",
  "Digital screen with vehicle data.":"Écran numérique avec données du véhicule.",
  "Bluetooth Stereo":"Autoradio Bluetooth",
  "4-speaker audio system with LED.":"Système audio 4 haut-parleurs avec LED.",
  "Rear Folding Table":"Table pliante arrière",
  "Rear foldable table.":"Table pliante à l'arrière.",
  "Front LED Light":"Feu LED avant",
  "Additional front LED bar.":"Barre LED avant supplémentaire.",
  "License + LED Stop Lights":"Éclairage de plaque + feux stop LED",
  "Rear LED lights kit.":"Kit de feux arrière LED.",
  "Seat with Seatbelt":"Siège avec ceinture de sécurité",
  "Rear seat with certified seatbelt.":"Siège arrière avec ceinture de sécurité homologuée.",
  "Folding Platform":"Plateforme rabattable",
  "+2 models only. Folding platform.":"Modèles +2 uniquement. Plateforme rabattable.",
  "Luggage Compartment":"Coffre à bagages",
  "Rear compartment with cover.":"Compartiment arrière avec couvercle.",
  "Golf Ball Holder":"Porte-balles de golf",
  "Specific container for golf balls.":"Conteneur spécifique pour balles de golf.",
  "Front Basket":"Panier avant",
  "Net basket on front hood.":"Panier filet sur le capot avant.",
  "Rear Trunk":"Coffre arrière",
  "Locked rear storage box.":"Coffre de rangement arrière verrouillable.",
  "Windshield Wiper":"Essuie-glace",
  "Wiper for tempered windshield.":"Essuie-glace pour pare-brise trempé.",
  "Aluminum Steps":"Marchepieds en aluminium",
  "Anti-slip side running boards.":"Marchepieds latéraux antidérapants.",
  "Tow Hook":"Crochet de remorquage",
  "Chrome rear ball hitch.":"Attelage à boule chromé arrière.",
  "Bottle Holder":"Porte-bouteille",
  "Integrated bottle dispenser.":"Porte-bouteille intégré.",
  "Rear Steps":"Marchepieds arrière",
  "Rear anti-slip steps.":"Marchepieds antidérapants arrière.",
  "Cargo Bed":"Plateau de chargement",
  "Rear platform with high sides.":"Plateforme arrière à hauts rebords.",
  "Platform with Railing":"Plateforme avec rambarde",
  "Load platform with tubular railing.":"Plateforme de charge avec rambarde tubulaire.",
  "Front Bull Bar":"Pare-buffle avant",
  "Reinforced front tubular bumper.":"Pare-chocs tubulaire avant renforcé.",
  "Marine LED Speaker":"Haut-parleur marine LED",
  "Waterproof speaker with blue LED.":"Haut-parleur étanche avec LED bleue.",
  "Carbon Fiber Panel":"Panneau en fibre de carbone",
  "Carbon fiber dashboard with Start/Stop.":"Tableau de bord en fibre de carbone avec Start/Stop.",
  "Vertical Touch Display":"Écran tactile vertical",
  "Vertical screen with speed and music.":"Écran vertical avec vitesse et musique.",

  // Service page
  "Battery Check":"Contrôle de la batterie",
  "Brakes":"Freins",
  "Tires":"Pneus",
  "Electrical System":"Système électrique",
  "Professional Cleaning":"Nettoyage professionnel",
  "General Inspection":"Inspection générale",

  // Repair/Maintenance page
  "Batteries":"Batteries",
  "Electric Motor":"Moteur électrique",
  "Steering":"Direction",
  "Body":"Carrosserie",

  // Partner page
  "Nationwide opportunity":"Opportunité à l'échelle nationale",
  "Attractive commissions":"Commissions attractives",
  "Growing market":"Marché en croissance",
  "Full support":"Accompagnement complet",

  // Configurator step labels
  "Color":"Couleur",
  "Seats":"Places",
  "Exterior":"Extérieur",
  "Engine":"Moteur",
  "Confirm":"Confirmation",

  // FAQ
  "What payment methods do you accept?":"Quels moyens de paiement acceptez-vous ?",
  "We accept bank transfer, Visa, Mastercard, Revolut, and Wise. Payment can be made in US Dollars. We also accept Euros, Dominican Pesos, or other currencies upon request.":"Nous acceptons le virement bancaire, Visa, Mastercard, Revolut et Wise. Le paiement peut être effectué en dollars américains. Nous acceptons également les euros, les pesos dominicains ou d'autres devises sur demande.",
  "How long does delivery take?":"Combien de temps prend la livraison ?",
  "Do you deliver across the Dominican Republic?":"Livrez-vous dans toute la République Dominicaine ?",
  "Yes, we deliver across the entire Dominican Republic. However, we reserve the right to adjust the price for deliveries to particularly difficult or remote locations.":"Oui, nous livrons dans toute la République Dominicaine. Nous nous réservons toutefois le droit d'ajuster le prix pour les livraisons vers des lieux particulièrement difficiles ou isolés.",
  "Can I test a golf cart before buying?":"Puis-je essayer une voiturette avant l'achat ?",
  "Yes, you can request a test drive on a similar model. However, it is not possible to see the exact golf cart you ordered before delivery, as each configured cart is built to order. The only exception is for pre-configured models available in our showroom.":"Oui, vous pouvez demander un essai sur un modèle similaire. Il n'est cependant pas possible de voir la voiturette exacte que vous avez commandée avant la livraison, car chaque voiturette configurée est fabriquée sur commande. La seule exception concerne les modèles préconfigurés disponibles dans notre showroom.",
  "What is the battery range?":"Quelle est l'autonomie de la batterie ?",
  "The range is approximately 70–80 km on a full charge. With the 500W solar panel, always included, it reaches approximately 80–100 km in good sunlight: 2 hours of full sun recover about 7–12 km.":"L'autonomie est d'environ 70 à 80 km avec une charge complète. Avec le panneau solaire de 500W, toujours inclus, elle atteint environ 80 à 100 km par bon ensoleillement : 2 heures de plein soleil permettent de récupérer environ 7 à 12 km.",
  "Can the solar panel fully charge the battery?":"Le panneau solaire peut-il recharger complètement la batterie ?",
  "The solar panel alone can fully recharge the battery in approximately 4 days of full sun without using the golf cart. It is designed to extend range and reduce consumption, not as the primary charging source.":"Le panneau solaire seul peut recharger complètement la batterie en environ 4 jours de plein soleil sans utiliser la voiturette. Il est conçu pour prolonger l'autonomie et réduire la consommation, et non comme source de charge principale.",
  "How long does the battery last over time?":"Quelle est la durée de vie de la batterie ?",
  "A lithium battery of this type lasts approximately 5–8 years, and even longer if you avoid fully discharging it regularly.":"Une batterie au lithium de ce type dure environ 5 à 8 ans, voire plus longtemps si vous évitez de la décharger complètement de façon régulière.",
  "What is included in the base price?":"Qu'est-ce qui est inclus dans le prix de base ?",
  "The base price includes the golf cart with standard options and the 500W solar panel on the roof. Standard delivery across the Dominican Republic is also included; remote or difficult-access locations may require a delivery adjustment.":"Le prix de base comprend la voiturette avec les options standard et le panneau solaire de 500W sur le toit. La livraison standard dans toute la République Dominicaine est également incluse ; les zones reculées ou difficiles d'accès peuvent nécessiter un ajustement du coût de livraison.",
  "What is the warranty?":"Quelle est la garantie ?",
  "The warranty period is 12 months. During this period, if any part fails due to non-artificial causes, the seller will replace it free of charge based on photos of the damaged parts provided by the buyer.":"La période de garantie est de 12 mois. Durant cette période, si une pièce tombe en panne pour des causes non artificielles, le vendeur la remplacera gratuitement sur la base de photos des pièces endommagées fournies par l'acheteur.",
  "Can I request maintenance for my golf cart?":"Puis-je demander un entretien pour ma voiturette ?",
  "Yes, you can request maintenance through the website under the 'Service' section. We also offer repair services for golf carts not purchased from us, subject to prior assessment.":"Oui, vous pouvez demander un entretien via le site dans la section « Service ». Nous proposons également des réparations pour les voiturettes non achetées chez nous, sous réserve d'une évaluation préalable.",
  "Can I modify my configuration after ordering?":"Puis-je modifier ma configuration après la commande ?",
  "Can I add options after delivery?":"Puis-je ajouter des options après la livraison ?",
  "Yes, you can add options after delivery. These will require a separate payment and a new quote.":"Oui, vous pouvez ajouter des options après la livraison. Cela nécessitera un paiement séparé et un nouveau devis.",
  "Is the quote binding?":"Le devis est-il contraignant ?",
  "Is financing available?":"Un financement est-il disponible ?",
  "Yes, it is possible to finance the purchase through installment payments, to be agreed upon at the time of purchase.":"Oui, il est possible de financer l'achat par paiements échelonnés, à convenir au moment de l'achat.",
  "What is the maximum speed and passenger capacity?":"Quelle est la vitesse maximale et la capacité de passagers ?",
  "The maximum speed is 20–25 km/h. The passenger capacity depends on the number of seats chosen during configuration.":"La vitesse maximale est de 20 à 25 km/h. La capacité de passagers dépend du nombre de places choisi lors de la configuration.",
  "Can I use the golf cart in the rain?":"Puis-je utiliser la voiturette sous la pluie ?",
  "Yes, the golf cart can be used in the rain. For added protection, you can add rain covers from the optional accessories section.":"Oui, la voiturette peut être utilisée sous la pluie. Pour une protection supplémentaire, vous pouvez ajouter des housses anti-pluie depuis la section des accessoires en option.",
  "Is the golf cart street legal? Do I need insurance?":"La voiturette est-elle homologuée pour la route ? Ai-je besoin d'une assurance ?",
  "The golf cart is approved for road use. However, TAAAC Solutions declines all responsibility for use that does not comply with the laws and regulations of the Dominican Republic. It is the buyer's responsibility to ensure compliance with local regulations regarding insurance, licensing, and road use.":"La voiturette est homologuée pour un usage routier. Toutefois, TAAAC Solutions décline toute responsabilité quant à une utilisation non conforme aux lois et règlements de la République Dominicaine. Il incombe à l'acheteur de veiller au respect des réglementations locales en matière d'assurance, de permis et d'usage routier.",

  // Home categories
  "For Golf":"Pour le golf",
  "Road Use":"Usage routier",
  "Golf courses":"Golfs",
  "Resorts":"Resorts",
  "Hotels":"Hôtels",
  "Golfers":"Golfeurs",
  "Private residences":"Résidences privées",
  "Gated communities":"Résidences fermées",
  "Villas":"Villas",
  "We use cookies to analyze site traffic and improve your experience. See our Privacy Policy for details.":"Nous utilisons des cookies pour analyser le trafic du site et améliorer votre expérience. Consultez notre Politique de confidentialité pour plus de détails.",
  "Reject":"Refuser",
  "Accept":"Accepter",
  "7. Cookies and Google Analytics":"7. Cookies et Google Analytics",
  "With your consent, our website uses Google Analytics to collect anonymous statistics on site usage, such as the pages visited, time spent on the site, and the general geographic location of visitors (country/region). This data is collected exclusively to understand how our website is used and to improve it, and is not sold, rented, or shared with third parties for marketing purposes. You can accept or decline this data collection at any time via the cookie banner shown on the site.":"Avec votre consentement, notre site utilise Google Analytics pour collecter des statistiques anonymes sur l'utilisation du site, telles que les pages visitées, le temps passé sur le site et la localisation géographique générale des visiteurs (pays/région). Ces données sont collectées exclusivement pour comprendre comment notre site est utilisé et pour l'améliorer ; elles ne sont ni vendues, ni louées, ni partagées avec des tiers à des fins marketing. Vous pouvez accepter ou refuser cette collecte de données à tout moment via la bannière de cookies affichée sur le site.",
  "60V 100A — Lead-acid":"60V 100A — Plomb-acide",
  "72V 100A — Lead-acid":"72V 100A — Plomb-acide",
  "Delivery takes approximately 60 days after the initial 50% payment. This is because each golf cart is custom-built according to your configuration.":"La livraison prend environ 60 jours après le premier paiement de 50 %. Cela s'explique par le fait que chaque voiturette est fabriquée sur mesure selon votre configuration.",
  "Yes, modifications can be requested up to 7 days after the initial 50% payment.":"Oui, des modifications peuvent être demandées jusqu'à 7 jours après le premier paiement de 50 %.",
  "No, the quote itself is not binding. After placing your order, you have a 14-day window before the initial 50% payment becomes binding, giving you time to confirm every detail of your custom golf cart.":"Non, le devis en lui-même n'est pas contraignant. Après avoir passé votre commande, vous disposez de 14 jours avant que le premier paiement de 50 % ne devienne contraignant, ce qui vous laisse le temps de confirmer chaque détail de votre voiturette personnalisée.",
  "What happens if I cancel my order?":"Que se passe-t-il si j'annule ma commande ?",
  "If you cancel within 14 days of placing your order, no fee applies. After that period, once the initial 50% payment is binding, cancelling will retain 50% of that first payment as a cancellation fee.":"Si vous annulez dans les 14 jours suivant votre commande, aucuns frais ne s'appliquent. Passé ce délai, une fois le premier paiement de 50 % devenu contraignant, l'annulation entraînera la retenue de 50 % de ce premier paiement à titre de frais d'annulation.",
  "Price includes taxes and standard delivery in the Dominican Republic. Remote or difficult-access locations may require a delivery adjustment.":"Le prix inclut les taxes et la livraison standard en République Dominicaine. Les zones reculées ou difficiles d'accès peuvent nécessiter un ajustement du coût de livraison.",
  "On Order":"À la commande",
  "On Completion":"À la finalisation",
  "On Delivery":"À la livraison",
  "To start building your golf cart":"Pour démarrer la fabrication de votre voiturette",
  "Verified by photo, video or video call":"Vérifié par photo, vidéo ou appel vidéo",
  "Turnkey delivery":"Livraison clé en main",
  "Select your language":"Sélectionnez votre langue",
  "I have read and accept the ":"J'ai lu et j'accepte la ",
  "$500 OFF your purchase!":"500 $ de réduction sur votre achat !",
  "Offer valid until December 31, 2026":"Offre valable jusqu'au 31 décembre 2026",
  "Got it!":"Compris !",
  "Discount":"Remise",
  "Subtotal":"Sous-total",
  "By continuing, you accept our ":"En continuant, vous acceptez notre ",
  "Designing":"Configuration de",
  "TAAAC's Choice":"Choix TAAAC",
  "Last Step":"Dernière Étape",
  "Your Creation":"Ta Création",
  "You've made every choice.":"Tu as fait chaque choix.",
  "Every detail carries your signature.":"Chaque détail porte ta signature.",
  "Recommended for daily use.":"Recommandée pour un usage quotidien.",
  "We've already chosen the ideal power for daily use. Want a bit more? The choice is yours.":"Nous avons déjà choisi la puissance idéale pour un usage quotidien. Tu en veux plus ? Le choix t'appartient.",
  "Our recommended balance between performance, efficiency and daily use.":"Notre équilibre recommandé entre performance, efficacité et usage quotidien.",
  "Energy from the sun. Included.":"Énergie du soleil. Incluse.",
  "Every Golf Cart is born with a solar panel included. Because under the Caribbean sun, for us, it simply made sense.":"Chaque Golf Cart naît avec un panneau solaire inclus. Parce que sous le soleil des Caraïbes, pour nous, cela avait tout simplement du sens.",
  "We've already selected the ideal battery. If you want more range, you can choose to go further.":"Nous avons déjà sélectionné la batterie idéale. Si tu veux plus d'autonomie, tu peux choisir d'aller plus loin.",
  "comfortable":"confortable",
  "sporty":"sportif",
  "You have a configuration in progress for":"Tu as une configuration en cours pour",
  "Do you want to continue where you left off?":"Veux-tu continuer là où tu t'es arrêté ?",
  "Start Over":"Recommencer",
  "Create your TAAAC":"Crée ton TAAAC",
  "12-Month Warranty Included":"Garantie de 12 mois incluse",
  "See details in the FAQ":"Voir les détails dans la FAQ",
  "No reviews yet — be the first to share your experience!":"Pas encore d'avis — sois le premier à partager ton expérience !",
  "We've received your request!":"Nous avons bien reçu ta demande !",
  "Follow us":"Suis-nous",
  "Configure":"Configurer",
  "First things first — what would you like to name your golf cart?":"Tout d'abord — comment aimerais-tu appeler ton golf cart ?",
  "Golf Course":"Terrain de Golf",
  "Here are a few accessories we recommend:":"Voici quelques accessoires que nous recommandons :",
  "How to Choose Your Golf Cart":"Comment Choisir ton Golf Cart",
  "Let's Start":"Commençons",
  "Off-Road":"Tout-Terrain",
  "Show me other accessories":"Montre-moi d'autres accessoires",
  "Showing grass tires, ideal for golf courses":"Affichage des pneus gazon, idéaux pour les terrains de golf",
  "Showing off-road tires, ideal for rough terrain":"Affichage des pneus tout-terrain, idéaux pour les terrains difficiles",
  "Letters only":"Lettres uniquement",
  "Must start with + and have at least 11 digits":"Doit commencer par + et contenir au moins 11 chiffres",
  "Must contain @":"Doit contenir @",
  "A gift for your review — TAAAC Solutions":"Un cadeau pour ton avis — TAAAC Solutions",
  "Service & Repairs":"Entretien et Réparations",
  "Maintenance & Repairs":"Maintenance et Réparations",
  "Electric Motor Repair":"Réparation du moteur électrique",
  "Steering Repair":"Réparation de la direction",
  "Bodywork":"Carrosserie",
  "What's included":"Ce qui est inclus",
  "Solar panel included on every unit":"Panneau solaire inclus sur chaque unité",
  "Fully customizable body color, seats and accessories":"Couleur de carrosserie, sièges et accessoires entièrement personnalisables",
  "Configure this Model":"Configurer ce modèle",
  "12-month warranty included":"Garantie de 12 mois incluse",
  "About Us":"À propos de nous",
  "Our Models":"Nos Modèles",
  "Back to Home":"Retour à l'accueil",
  "20 customers":"20 prochains clients",
  "Cancel":"Annuler",
  "Error sending review. Please try again.":"Erreur lors de l'envoi de l'avis. Veuillez réessayer.",
  "Location (optional)":"Lieu (facultatif)",
  "Please fill in your name and review":"Merci de renseigner ton nom et ton avis",
  "Sending...":"Envoi...",
  "Thank you for your review!":"Merci pour ton avis !",
  "Write a Review":"Écrire un Avis",
  "Your name":"Ton nom",
  "Your review":"Ton avis",
  "Create your unique golf cart":"Crée ton golf cart unique",
  "and":"et",
  "get it delivered straight to your door":"reçois-le directement chez toi",
  "Custom golf carts, local support and":"Voiturettes de golf personnalisées, assistance locale et",
  "delivery throughout the Dominican Republic.":"livraison dans toute la République Dominicaine.",
  "Get Started":"Commencer",
  "Create your personal golf cart and":"Crée ton golf cart personnel et",
  "get it delivered straight to your door.":"recevez-le directement chez vous.",
  "Freedom is measured by the emotions you live along the way.":"La liberté se mesure aux émotions vécues tout au long du chemin.",
  "Golf Cart Guides":"Guides sur les golf carts",
  "See All Guides →":"Voir tous les guides →",
  "Choose Your Cart":"Choisir ton golf cart",
  "How to Choose a Golf Cart":"Comment choisir un golf cart",
  "2, 4 or 6 Seats":"2, 4 ou 6 places",
  "Battery & Power":"Batterie et puissance",
  "Lithium vs Lead":"Lithium vs plomb",
  "48V vs 72V":"48V vs 72V",
  "Buying & Maintenance":"Achat et entretien",
  "What to Check Before Buying":"Que vérifier avant d'acheter",
  "Caring for It Near the Sea":"L'entretenir près de la mer",
  "Range":"Autonomie",
  "Extended range":"Autonomie accrue",
  "Optional":"En option",
  "Maintenance":"Entretien",
  "Home":"Accueil",
  "Premium Golf Cart · Bayahibe & Dominicus · Dominican Republic":"Premium Golf Cart · Bayahibe & Dominicus · République Dominicaine",
  "We deliver electric golf carts across the whole country — see our ":"Nous livrons des voiturettes de golf électriques dans tout le pays — découvrez nos ",
  "golf carts available across the Dominican Republic":"voiturettes de golf disponibles dans toute la République Dominicaine",
  "Pure white":"Blanc pur",
  "Cream":"Blanc crème",
  "Traffic red":"Rouge signalisation",
  "Traffic orange":"Orange signalisation",
  "Yellow orange":"Orangé jaune",
  "Signal yellow":"Jaune de sécurité",
  "Yellow green":"Vert jaune",
  "Traffic green":"Vert signalisation",
  "Traffic blue":"Bleu signalisation",
  "Traffic purple":"Pourpre signalisation",
  "48V 150Ah — Elite Lithium Battery":"48V 150Ah — batterie lithium Elite",
  "60V 150Ah — Elite Lithium Battery":"60V 150Ah — batterie lithium Elite",
  "72V 120Ah — Elite Lithium Battery":"72V 120Ah — batterie lithium Elite",
  "Cream white":"Blanc crème",
  "Grey white":"Blanc grisâtre",
  "White":"Blanc",
  "Light grey":"Gris clair",
  "Silver grey":"Gris argent",
  "Anthracite grey":"Gris anthracite",
  "Black grey":"Gris noir",
  "Black":"Noir",
  "Jet black":"Noir intense",
  "Graphite black":"Noir graphite",
  "Flame red":"Rouge flamme",
  "Carmine red":"Rouge carmin",
  "Red":"Rouge",
  "Orange":"Orange",
  "Yellow":"Jaune",
  "Zinc yellow":"Jaune zinc",
  "Emerald green":"Vert émeraude",
  "Grass green":"Vert gazon",
  "Yellow-green":"Jaune-vert",
  "Green":"Vert",
  "Ultramarine blue":"Bleu outremer",
  "Blue":"Bleu",
  "Sky blue":"Bleu ciel",
  "Pastel blue":"Bleu pastel",
  "Purple":"Violet",
  "Ochre brown":"Brun ocre",
  "Chocolate brown":"Brun chocolat",
  "Sand beige":"Beige sable",
  "Camel brown":"Brun camel",
  "Chocolate":"Chocolat",
  "Night blue":"Bleu nuit",
  "Bordeaux":"Bordeaux",
  "Grey":"Gris",
  "Cognac":"Cognac",
  "Forest green":"Vert forêt",
  "Sport red":"Rouge sport",
  "Welcome! Thank you for visiting our site. We sell golf carts for every need — let's find the right one for you together.":"Bienvenue ! Merci de votre visite sur notre site. Nous vendons des voiturettes de golf pour tous les besoins — trouvons ensemble celle qui vous convient.",
  "About TAAAC Solutions – Electric Golf Carts in Bayahibe":"À propos de TAAAC Solutions – Voiturettes de Golf Électriques à Bayahibe",
  "Do you deliver golf carts throughout the Dominican Republic?":"Livrez-vous des voiturettes de golf dans toute la République Dominicaine ?",
  "Yes. TAAAC Solutions is based in Bayahibe and delivers electric golf carts across the Dominican Republic.":"Oui. TAAAC Solutions est basée à Bayahibe et livre des voiturettes de golf électriques dans toute la République Dominicaine.",
  "Can I customize my golf cart?":"Puis-je personnaliser ma voiturette de golf ?",
  "Yes. Our online configurator lets you choose colors, seats, wheels, steering wheel and accessories for your golf cart.":"Oui. Notre configurateur en ligne vous permet de choisir les couleurs, les sièges, les roues, le volant et les accessoires de votre voiturette de golf.",
  "Which golf cart model should I choose?":"Quel modèle de voiturette de golf dois-je choisir ?",
  "It depends on your needs: Model A is classic and elegant, Model B is built for off-road terrain, Model C is sporty, and Model D is designed for family comfort.":"Cela dépend de vos besoins : le Modèle A est classique et élégant, le Modèle B est conçu pour les terrains tout-terrain, le Modèle C est sportif, et le Modèle D est pensé pour le confort familial.",
  "How can I request information or a quote?":"Comment puis-je demander des informations ou un devis ?",
  "You can configure your golf cart online and submit a request, or contact us directly through our contact page.":"Vous pouvez configurer votre voiturette de golf en ligne et envoyer une demande, ou nous contacter directement via notre page de contact.",
  "Choose Your Golf Cart":"Choisissez Votre Voiturette de Golf",
  "Customize Your Golf Cart":"Personnalisez Votre Voiturette de Golf",
  "Every TAAAC Solutions golf cart can be personalized through our online configurator — choose your model, colors, seats, wheels, steering wheel and accessories to build a golf cart that's truly yours.":"Chaque voiturette de golf TAAAC Solutions peut être personnalisée grâce à notre configurateur en ligne — choisissez votre modèle, les couleurs, les sièges, les roues, le volant et les accessoires pour créer une voiturette vraiment à votre image.",
  "Start configuring your electric golf cart →":"Commencez à configurer votre voiturette de golf électrique →",
  "Delivery Across the Dominican Republic":"Livraison dans Toute la République Dominicaine",
  "TAAAC Solutions delivers electric golf carts throughout the Dominican Republic. We are based in Bayahibe and also deliver on request to Punta Cana, Bávaro, Santo Domingo and the rest of the country, with the delivery cost confirmed before you order.":"TAAAC Solutions livre des voiturettes de golf électriques dans toute la République Dominicaine. Nous sommes basés à Bayahibe et livrons aussi sur demande à Punta Cana, Bávaro, Santo Domingo et dans le reste du pays, avec un coût de livraison confirmé avant la commande.",
  "Why Choose an Electric Golf Cart?":"Pourquoi Choisir une Voiturette de Golf Électrique ?",
  "Electric golf carts are a practical, quiet and low-impact way to get around residences, villas, resorts, private communities and tourist properties in the Dominican Republic — as well as for local trips where their use is permitted.":"Les voiturettes de golf électriques sont un moyen pratique, silencieux et à faible impact pour se déplacer dans les résidences, villas, resorts, communautés privées et propriétés touristiques de la République Dominicaine — ainsi que pour les trajets locaux où leur usage est autorisé.",
  "Service & Support":"Service et Assistance",
  "TAAAC Solutions also offers maintenance, service and repairs for your golf cart, with local support in Bayahibe and La Romana.":"TAAAC Solutions propose également l'entretien, le service et les réparations de votre voiturette de golf, avec une assistance locale à Bayahibe et La Romana.",
  "Learn more about our service & repairs →":"En savoir plus sur notre service et nos réparations →",
  "See all FAQs →":"Voir toutes les FAQ →",
  "Ready to Find Your Golf Cart?":"Prêt à Trouver Votre Voiturette de Golf ?",
  "Configure Now":"Configurer Maintenant",
  "A lithium battery of this type lasts approximately 5–8 years, and potentially even longer if you avoid fully discharging it regularly.":"Une batterie au lithium de ce type dure environ 5 à 8 ans, voire potentiellement plus longtemps si vous évitez de la décharger complètement de façon régulière.",
  "Required":"Obligatoire",
  "Please fill in all required fields":"Veuillez remplir tous les champs obligatoires",
  "Review your configuration and request your personalized quote":"Vérifiez votre configuration et demandez votre devis personnalisé",
  "Request a personalized quote":"Demander un devis personnalisé",
  "Address *":"Adresse *",
  "Delivery location *":"Lieu de livraison *",
  "Hi, I'd like a personalized quote for":"Bonjour, je souhaiterais un devis personnalisé pour",
  "Name":"Nom",
  "Body color":"Couleur de la carrosserie",
  "Seat type":"Type de siège",
  "Seat color":"Couleur du siège",
  "CONFIGURATION:":"CONFIGURATION :",
  "OPTIONS:":"OPTIONS :",
  "Assistance & Repairs":"Assistance et Réparations",
  "Maintenance Plans":"Programmes d'Entretien",
  "Good morning, I would like more information.":"Bonjour, je souhaiterais obtenir plus d'informations.",
  "Yes, you can choose one of our maintenance plans in the 'Maintenance' section. We also accept golf carts not purchased from us, subject to a free technical assessment.":"Oui, vous pouvez choisir l'un de nos programmes d'entretien dans la section « Entretien ». Nous acceptons également les voiturettes non achetées chez nous, sous réserve d'une évaluation technique gratuite.",
  "Fill in your details for the booking":"Remplissez vos informations pour la réservation",
  "Demo photo":"Photo illustrative",
  // SEO (titoli e descrizioni delle pagine)
  "Custom Electric Golf Carts in Bayahibe | TAAAC Solutions":"Voiturettes de golf électriques sur mesure à Bayahibe | TAAAC Solutions",
  "Discover custom electric golf carts in Bayahibe, La Romana, Dominican Republic. Choose your model, personalize your golf cart and contact TAAAC Solutions.":"Découvrez des voiturettes de golf électriques sur mesure à Bayahibe, La Romana, République Dominicaine. Choisissez votre modèle, personnalisez votre golf cart et contactez TAAAC Solutions.",
  "About TAAAC Solutions | Electric Golf Carts Bayahibe":"À propos de TAAAC Solutions | Voiturettes de golf électriques Bayahibe",
  "Learn about TAAAC Solutions, specializing in custom electric golf carts in Bayahibe and La Romana, Dominican Republic.":"Découvrez TAAAC Solutions, spécialiste des voiturettes de golf électriques sur mesure à Bayahibe et La Romana, République Dominicaine.",
  "Golf Cart Service & Repairs in Bayahibe | TAAAC Solutions":"Entretien et réparation de golf carts à Bayahibe | TAAAC Solutions",
  "Golf cart maintenance, service and repairs in Bayahibe and La Romana, Dominican Republic. Contact TAAAC Solutions for assistance.":"Entretien, service et réparation de golf carts à Bayahibe et La Romana, République Dominicaine. Contactez TAAAC Solutions pour une assistance.",
  "TAAAC Care Maintenance Plans in Bayahibe | TAAAC Solutions":"Formules d'entretien TAAAC Care à Bayahibe | TAAAC Solutions",
  "Annual maintenance plans for electric golf carts in Bayahibe and La Romana, Dominican Republic: TAAAC Basic, TAAAC Care and TAAAC Care Plus with courtesy golf cart.":"Formules d'entretien annuelles pour golf carts électriques à Bayahibe et La Romana, République Dominicaine : TAAAC Basic, TAAAC Care et TAAAC Care Plus avec golf cart de courtoisie.",
  "Contact TAAAC Solutions | Golf Carts in Bayahibe":"Contacter TAAAC Solutions | Golf carts à Bayahibe",
  "Contact TAAAC Solutions for electric golf carts, customization, sales and assistance in Bayahibe and La Romana, Dominican Republic.":"Contactez TAAAC Solutions pour les voiturettes de golf électriques, la personnalisation, la vente et l'assistance à Bayahibe et La Romana, République Dominicaine.",
  "Golf Cart FAQ | TAAAC Solutions Dominican Republic":"FAQ Golf Cart | TAAAC Solutions République Dominicaine",
  "Answers to common questions about electric golf carts, batteries, maintenance, customization and delivery in the Dominican Republic.":"Réponses aux questions fréquentes sur les voiturettes de golf électriques, les batteries, l'entretien, la personnalisation et la livraison en République Dominicaine.",
  "Privacy Policy | TAAAC Solutions":"Politique de confidentialité | TAAAC Solutions",
  "Read the TAAAC Solutions privacy policy and learn how personal data is handled and protected.":"Consultez la politique de confidentialité de TAAAC Solutions et découvrez comment les données personnelles sont traitées et protégées.",
  "Model A Electric Golf Cart | TAAAC Solutions Dominican Republic":"Golf cart électrique Modèle A | TAAAC Solutions République Dominicaine",
  "Discover the TAAAC Solutions Model A electric golf cart. Custom configurations and accessories available in Bayahibe, La Romana, Dominican Republic.":"Découvrez le golf cart électrique Modèle A de TAAAC Solutions. Configurations et accessoires sur mesure disponibles à Bayahibe, La Romana, République Dominicaine.",
  "Model B Off-Road Golf Cart | TAAAC Solutions Dominican Republic":"Golf cart tout-terrain Modèle B | TAAAC Solutions République Dominicaine",
  "Discover the TAAAC Solutions Model B off-road electric golf cart, designed for versatility and customizable in Bayahibe, Dominican Republic.":"Découvrez le golf cart électrique tout-terrain Modèle B de TAAAC Solutions, conçu pour la polyvalence et personnalisable à Bayahibe, République Dominicaine.",
  "Model C Sport Golf Cart | TAAAC Solutions Dominican Republic":"Golf cart sport Modèle C | TAAAC Solutions République Dominicaine",
  "Discover the sporty TAAAC Solutions Model C electric golf cart with customizable colors, seats and accessories in the Dominican Republic.":"Découvrez le golf cart électrique sportif Modèle C de TAAAC Solutions, avec couleurs, sièges et accessoires personnalisables en République Dominicaine.",
  "Model D Family Golf Cart | TAAAC Solutions Dominican Republic":"Golf cart familial Modèle D | TAAAC Solutions République Dominicaine",
  "Discover the TAAAC Solutions Model D family electric golf cart, designed for comfort and customizable in Bayahibe, Dominican Republic.":"Découvrez le golf cart électrique familial Modèle D de TAAAC Solutions, conçu pour le confort et personnalisable à Bayahibe, République Dominicaine.",
  "Customize Your Electric Golf Cart | TAAAC Solutions Bayahibe":"Personnalisez votre golf cart électrique | TAAAC Solutions Bayahibe",
  "Configure your electric golf cart online. Choose your model, colors, seats, wheels and accessories with TAAAC Solutions in Bayahibe.":"Configurez votre golf cart électrique en ligne. Choisissez le modèle, les couleurs, les sièges, les roues et les accessoires avec TAAAC Solutions à Bayahibe.",
  // FAQ TAAAC Care e condivisione configurazione
  "What is the difference between TAAAC Basic, TAAAC Care and TAAAC Care Plus?":"Quelle est la différence entre TAAAC Basic, TAAAC Care et TAAAC Care Plus ?",
  "TAAAC Basic ($99/year) includes 2 at-home maintenance visits per year scheduled by TAAAC, complete technical checks, a technical report and digital history. TAAAC Care ($149/year) adds direct booking with priority access and WhatsApp technical support. TAAAC Care Plus ($249/year) adds a courtesy golf cart, up to 25% off spare parts, pickup and return, and priority WhatsApp response.":"TAAAC Basic (99 $/an) comprend 2 entretiens annuels à domicile programmés par TAAAC, des contrôles techniques complets, un rapport technique et un historique numérique. TAAAC Care (149 $/an) ajoute la réservation directe avec accès prioritaire et l'assistance technique WhatsApp. TAAAC Care Plus (249 $/an) ajoute un golf cart de courtoisie, jusqu'à 25 % de remise sur les pièces, l'enlèvement et la restitution, et une réponse prioritaire sur WhatsApp.",
  "How does the TAAAC Care Plus courtesy golf cart work?":"Comment fonctionne le golf cart de courtoisie de TAAAC Care Plus ?",
  "If your golf cart's repair takes at least 24 hours, we provide a courtesy golf cart at no extra cost until the repair is completed, subject to availability. The service covers Bayahibe, Dominicus and Casa de Campo. Charging the courtesy vehicle is the customer's responsibility, and the vehicle is checked together at handover and return.":"Si la réparation de votre golf cart nécessite au moins 24 heures, nous vous prêtons un golf cart de courtoisie sans frais supplémentaires jusqu'à la fin de la réparation, selon disponibilité. Le service couvre Bayahibe, Dominicus et Casa de Campo. La recharge du véhicule de courtoisie est à la charge du client, et le véhicule est contrôlé ensemble à la remise et au retour.",
  "Is there a discount for paying TAAAC Care for 3 years?":"Y a-t-il une remise si je paie TAAAC Care pour 3 ans ?",
  "Yes. TAAAC Solutions customers who pay three years in advance pay $250 for Basic (instead of $297), $370 for Care (instead of $447) and $620 for Care Plus (instead of $747).":"Oui. Les clients TAAAC Solutions qui règlent trois ans à l'avance paient 250 $ pour Basic (au lieu de 297 $), 370 $ pour Care (au lieu de 447 $) et 620 $ pour Care Plus (au lieu de 747 $).",
  "Can I share my golf cart configuration?":"Puis-je partager la configuration de mon golf cart ?",
  "Yes. In the configurator summary, tap \"Share your configuration\": you get a link that reopens exactly the same golf cart, to send to family or partners via WhatsApp or email.":"Oui. Dans le récapitulatif du configurateur, touchez « Partagez votre configuration » : vous obtenez un lien qui rouvre exactement le même golf cart, à envoyer à votre famille ou à vos associés par WhatsApp ou e-mail.",
};
function fr(en) { return FR_DICT[en] || en; }

// ── POLISH TRANSLATION DICTIONARY (keyed by the English source string) ─────
const PL_DICT = {
  "Add more options":"Dodaj więcej opcji",
  "Address":"Adres",
  "Advice":"Porady",
  "All rights reserved":"Wszelkie prawa zastrzeżone",
  "Always Included":"Zawsze w zestawie",
  "Back":"Wstecz",
  "Back to Home":"Powrót do strony głównej",
  "Balance on delivery":"Pozostała kwota przy dostawie",
  "Battery":"Akumulator",
  "Body Color":"Kolor nadwozia",
  "Book":"Zarezerwuj",
  "Book a Service":"Zarezerwuj serwis",
  "Booking Sent!":"Rezerwacja wysłana!",
  "Browse models":"Przeglądaj modele",
  "Browse ready-to-buy golf carts already set up and available now.":"Przeglądaj gotowe do zakupu wózki golfowe, już skonfigurowane i dostępne od ręki.",
  "Build your golf cart from scratch, choosing every detail yourself.":"Zbuduj swój wózek golfowy od podstaw, wybierając każdy szczegół samodzielnie.",
  "Choose the Model":"Wybierz model",
  "Choose your Golf Cart":"Wybierz swój wózek golfowy",
  "Choose your battery":"Wybierz akumulator",
  "Choose your motor":"Wybierz silnik",
  "Choose your seat type":"Wybierz typ siedzenia",
  "Choose your steering wheel":"Wybierz kierownicę",
  "Choose your style":"Wybierz styl",
  "Choose your windshield":"Wybierz szybę przednią",
  "Click to open":"Kliknij, aby otworzyć",
  "Close":"Zamknij",
  "Coming soon":"Wkrótce dostępne",
  "Configure your own":"Skonfiguruj swój",
  "Confirm & Details":"Potwierdzenie i dane",
  "Contact":"Kontakt",
  "Contact Us":"Skontaktuj się z nami",
  "Continue":"Kontynuuj",
  "Customize your golf cart with accessories":"Dostosuj swój wózek golfowy dodatkami",
  "Default":"Domyślny",
  "Delivery across Dominican Republic":"Dostawa na terenie całej Dominikany",
  "Delivery location":"Miejsce dostawy",
  "Describe what you need...":"Opisz, czego potrzebujesz...",
  "Edit":"Edytuj",
  "Estimated Delivery":"Szacowany czas dostawy",
  "Everything you need to know about TAAAC Solutions":"Wszystko, co warto wiedzieć o TAAAC Solutions",
  "Fill in your details to receive the official quote":"Wypełnij swoje dane, aby otrzymać oficjalną wycenę",
  "For Sale":"Na sprzedaż",
  "Frequently Asked Questions":"Najczęściej zadawane pytania",
  "TAAAC Solutions declines all responsibility for use of the vehicle that does not comply with the laws, regulations, and requirements in force in the Dominican Republic or in any other country where the vehicle is used. It is the sole responsibility of the buyer to obtain any required insurance, licenses, or permits.":"TAAAC Solutions nie ponosi żadnej odpowiedzialności za użytkowanie pojazdu niezgodne z przepisami, regulacjami i wymogami obowiązującymi w Dominikanie lub w jakimkolwiek innym kraju, w którym pojazd jest użytkowany. Wyłączną odpowiedzialnością kupującego jest uzyskanie wymaganych ubezpieczeń, licencji lub pozwoleń.",
  "Golf Cart for every need":"Wózek golfowy na każdą potrzebę",
  "Grass tires":"Opony do trawy",
  "How would you like to proceed?":"Jak chcesz kontynuować?",
  "Included":"Wliczone",
  "Join Our Team":"Dołącz do naszego zespołu",
  "Last updated: 2026":"Ostatnia aktualizacja: 2026",
  "When you submit a quote request or collaboration request, we collect: first name, last name, phone number, email address, delivery address, and any notes you provide. Data may also be collected through Facebook and Instagram lead forms, and may include your name, email address, phone or WhatsApp number, and any information you voluntarily provide.":"Gdy przesyłasz zapytanie o wycenę lub prośbę o współpracę, zbieramy: imię, nazwisko, numer telefonu, adres e-mail, adres dostawy oraz wszelkie uwagi, które podasz. Dane mogą być również zbierane za pośrednictwem formularzy kontaktowych na Facebooku i Instagramie i mogą obejmować imię i nazwisko, adres e-mail, numer telefonu lub WhatsApp oraz wszelkie informacje podane dobrowolnie.",
  "Your data is used to: respond to your request; contact you by email, phone, or WhatsApp when needed; prepare a quote; verify payments; and organize the delivery of your golf cart. We do not sell or rent your personal data. We only share it with third parties when necessary to provide the requested service, process payments or organize delivery, or when required by law.":"Twoje dane są wykorzystywane do: odpowiedzi na Twoje zapytanie; kontaktu z Tobą e-mailem, telefonicznie lub przez WhatsApp w razie potrzeby; przygotowania wyceny; weryfikacji płatności; oraz organizacji dostawy Twojego wózka golfowego. Nie sprzedajemy ani nie wynajmujemy Twoich danych osobowych. Udostępniamy je stronom trzecim wyłącznie wtedy, gdy jest to konieczne do świadczenia żądanej usługi, przetwarzania płatności lub organizacji dostawy, albo gdy wymaga tego prawo.",
  "Legal Disclaimer":"Zastrzeżenie prawne",
  "Location":"Lokalizacja",
  "Model":"Model",
  "Motor":"Silnik",
  "Name *":"Imię *",
  "Next":"Dalej",
  "Not available Model A":"Model A niedostępny",
  "Notes":"Uwagi",
  "Number of Seats":"Liczba miejsc",
  "On Request":"Na życzenie",
  "Options":"Opcje",
  "Options & Accessories":"Opcje i akcesoria",
  "Other":"Inne",
  "Other battery options":"Inne opcje akumulatora",
  "Other inches":"Inny rozmiar (cale)",
  "Other motor options":"Inne opcje silnika",
  "Other seat options":"Inne opcje siedzeń",
  "Other steering options":"Inne opcje kierownicy",
  "Other windshield options":"Inne opcje szyby przedniej",
  "Our categories":"Nasze kategorie",
  "Our team will contact you within 24 hours.":"Nasz zespół skontaktuje się z Tobą w ciągu 24 godzin.",
  "Our team will contact you within 24 hours to schedule your interview.":"Nasz zespół skontaktuje się z Tobą w ciągu 24 godzin, aby umówić rozmowę.",
  "Partner with us":"Zostań naszym partnerem",
  "Phone *":"Telefon *",
  "Please enter a valid email":"Proszę podać prawidłowy adres e-mail",
  "Please fill Name, Email and Phone":"Proszę uzupełnić imię, e-mail i telefon",
  "Please select at least one service":"Proszę wybrać co najmniej jedną usługę",
  "Pre-configured models":"Gotowe konfiguracje",
  "Premium Golf Cart":"Luksusowy wózek golfowy",
  "Privacy Policy":"Polityka prywatności",
  "Quick reply":"Szybka odpowiedź",
  "Read our advice":"Przeczytaj nasze porady",
  "Ready to Buy":"Gotowe do zakupu",
  "Recommended":"Polecane",
  "Repair Service":"Serwis naprawczy",
  "Repairs":"Naprawy",
  "Reply in 24h":"Odpowiedź w ciągu 24h",
  "Request":"Zapytanie",
  "Request Sent!":"Zapytanie wysłane!",
  "Request a free interview":"Poproś o bezpłatną rozmowę",
  "Review your configuration":"Sprawdź swoją konfigurację",
  "Scheduled Maintenance":"Planowa konserwacja",
  "Seat":"Siedzenie",
  "Seat Color":"Kolor siedzenia",
  "Select one or more services":"Wybierz jedną lub więcej usług",
  "Select the options you want to add":"Wybierz opcje, które chcesz dodać",
  "Selected":"Wybrano",
  "Send":"Wyślij",
  "Service":"Serwis",
  "Standard only":"Tylko standardowy",
  "Start configuring":"Rozpocznij konfigurację",
  "Starting from":"Od",
  "Steering Wheel":"Kierownica",
  "Step":"Krok",
  "Still have questions? Contact us":"Masz jeszcze pytania? Skontaktuj się z nami",
  "Summary":"Podsumowanie",
  "Surname":"Nazwisko",
  "Surname *":"Nazwisko *",
  "The official quote will be calculated by our team, including any discounts.":"Oficjalna wycena zostanie obliczona przez nasz zespół, z uwzględnieniem ewentualnych rabatów.",
  "Tires & Wheels":"Opony i koła",
  "Total":"Suma",
  "Trusted by Our Customers":"Zaufali nam nasi klienci",
  "Want to grow with us?":"Chcesz rozwijać się razem z nami?",
  "We are TAAAC Solutions, a premium golf cart sales company based in Bayahibe and Dominicus, Dominican Republic. We are looking for motivated partners and collaborators across the entire country to help us grow and bring premium golf carts to more communities, resorts, and residences.":"Jesteśmy TAAAC Solutions, firmą premium sprzedającą wózki golfowe z siedzibą w Bayahibe i Dominicus w Dominikanie. Szukamy zmotywowanych partnerów i współpracowników w całym kraju, którzy pomogą nam się rozwijać i dostarczać luksusowe wózki golfowe do kolejnych społeczności, ośrodków wypoczynkowych i rezydencji.",
  "We recommend a lithium battery because it lasts much longer, with over 3,000 charge cycles. It also charges faster, requires less maintenance, and lithium loses very little charge if the golf car sits idle for weeks. Ideal where heat and humidity are high.":"Zalecamy akumulator litowy, ponieważ wytrzymuje znacznie dłużej, ponad 3000 cykli ładowania. Ładuje się także szybciej, wymaga mniej konserwacji, a lit traci bardzo mało energii, jeśli wózek golfowy stoi nieużywany przez kilka tygodni. Idealny w miejscach o wysokiej temperaturze i wilgotności.",
  "We'll get back to you to schedule your free interview":"Skontaktujemy się z Tobą, aby umówić bezpłatną rozmowę",
  "We're preparing a selection of ready-to-buy golf carts. Check back soon, or configure your own right now.":"Przygotowujemy wybór wózków golfowych gotowych do zakupu. Zajrzyj ponownie wkrótce lub skonfiguruj swój już teraz.",
  "What they say about us":"Co mówią o nas nasi klienci",
  "Windshield":"Szyba przednia",
  "Your Details":"Twoje dane",
  "from":"od",
  "of":"z",
  "seats":"miejsc",
  "Error sending. Please try WhatsApp.":"Błąd wysyłania. Spróbuj przez WhatsApp.",
  "Error sending request. Please try WhatsApp.":"Błąd wysyłania zapytania. Spróbuj przez WhatsApp.",
  "Error sending request. Please try again.":"Błąd wysyłania zapytania. Spróbuj ponownie.",
  "+2 models only":"Tylko dla modeli +2",
  "1. Data Controller":"1. Administrator danych",
  "TAAAC Solutions is the Data Controller responsible for the processing of personal data collected through taaac.solutions and TAAAC Solutions contact forms. Contact: info@taaac.solutions":"TAAAC Solutions jest Administratorem Danych odpowiedzialnym za przetwarzanie danych osobowych zbieranych za pośrednictwem taaac.solutions oraz formularzy kontaktowych TAAAC Solutions. Kontakt: info@taaac.solutions",
  "2. Data We Collect":"2. Dane, które zbieramy",
  "When you submit a quote request or collaboration request, we collect: first name, last name, phone number, email address, delivery address, and any notes you provide.":"Kiedy przesyłasz zapytanie o wycenę lub o współpracę, zbieramy: imię, nazwisko, numer telefonu, adres e-mail, adres dostawy oraz wszelkie podane przez Ciebie uwagi.",
  "3. How We Use Your Data":"3. Jak wykorzystujemy Twoje dane",
  "Your data is used exclusively to respond to your request, provide a quote, or schedule a meeting. We do not sell, rent, or share your data with third parties.":"Twoje dane są wykorzystywane wyłącznie w celu odpowiedzi na Twoje zapytanie, przygotowania wyceny lub umówienia spotkania. Nie sprzedajemy, nie wynajmujemy ani nie udostępniamy Twoich danych osobom trzecim.",
  "4. Data Retention":"4. Przechowywanie danych",
  "We retain your data only for as long as necessary to fulfill your request, and for a maximum of 12 months unless you request earlier deletion.":"Przechowujemy Twoje dane tylko tak długo, jak jest to konieczne do realizacji Twojego zapytania, maksymalnie przez 12 miesięcy, chyba że poprosisz o wcześniejsze usunięcie.",
  "5. Your Rights":"5. Twoje prawa",
  "You have the right to: access your data, request correction or deletion, and withdraw consent at any time. To exercise these rights, contact us at info@taaac.solutions.":"Masz prawo do: dostępu do swoich danych, żądania ich poprawienia lub usunięcia oraz wycofania zgody w dowolnym momencie. Aby skorzystać z tych praw, skontaktuj się z nami pod adresem info@taaac.solutions.",
  "6. Applicable Law":"6. Obowiązujące prawo",
  "This privacy policy is governed by Law 172-13 on the Protection of Personal Data of the Dominican Republic.":"Niniejsza polityka prywatności podlega Ustawie 172-13 o ochronie danych osobowych Dominikany.",
  "Classic and elegant. Perfect for golf courses, resorts and hotels.":"Klasyczny i elegancki. Idealny na pola golfowe, do ośrodków wypoczynkowych i hoteli.",
  "Powerful off-road. Conquers any terrain.":"Mocny w terenie. Pokonuje każdy teren.",
  "Sporty and refined. Leather seats and premium wheels.":"Sportowy i wyrafinowany. Skórzane siedzenia i felgi premium.",
  "Maximum family comfort. Extra space with golf bag holder.":"Maksymalny komfort dla rodziny. Dodatkowa przestrzeń z uchwytem na torbę golfową.",
  "2 Seats":"2 miejsca",
  "Compact and agile":"Kompaktowy i zwrotny",
  "2+2 Seats":"2+2 miejsca",
  "With rear seat":"Z tylnym siedzeniem",
  "4 Seats":"4 miejsca",
  "Ideal for families":"Idealny dla rodzin",
  "4+2 Seats":"4+2 miejsca",
  "Extra rear space":"Dodatkowa przestrzeń z tyłu",
  "Other Seats":"Inna liczba miejsc",
  "On request":"Na życzenie",
  "Standard Seat":"Siedzenie standardowe",
  "Ergonomic and comfortable. Default.":"Ergonomiczne i wygodne. Domyślne.",
  "Sport Seat":"Siedzenie sportowe",
  "Black leather with red stitching.":"Czarna skóra z czerwonymi przeszyciami.",
  "Premium Padded Seat":"Siedzenie premium z wyściełaniem",
  "Thickened with integrated seatbelt.":"Pogrubione, z wbudowanym pasem bezpieczeństwa.",
  "Premium with Headrest":"Premium z zagłówkiem",
  "Maximum comfort with headrests.":"Maksymalny komfort z zagłówkami.",
  "Standard Steering Wheel":"Kierownica standardowa",
  "Classic black, included in all models":"Klasyczna czarna, w zestawie we wszystkich modelach",
  "Sport Steering Wheel":"Kierownica sportowa",
  "Carbon fiber with display":"Włókno węglowe z wyświetlaczem",
  "Carbon Fiber Wheel":"Kierownica z włókna węglowego",
  "Black leather with carbon fiber spokes":"Czarna skóra ze szprychami z włókna węglowego",
  "Grass 10\"":"Trawiaste 10\"",
  "Standard for golf courses":"Standard na pola golfowe",
  "Grass 12\"":"Trawiaste 12\"",
  "Greater stability":"Większa stabilność",
  "Grass 14\"":"Trawiaste 14\"",
  "Maximum contact surface":"Maksymalna powierzchnia styku",
  "Off-Road 12\"":"Terenowe 12\"",
  "Knobby tire":"Opona z bieżnikiem terenowym",
  "Off-Road 14\"":"Terenowe 14\"",
  "Premium aggressive knobby":"Premium agresywny bieżnik",
  "Standard Windshield":"Szyba standardowa",
  "Fixed transparent, classic":"Stała przezroczysta, klasyczna",
  "Folding Transparent":"Składana przezroczysta",
  "Foldable transparent":"Składana przezroczysta szyba",
  "Folding Brown":"Składana brązowa",
  "Smoked/bronze foldable":"Przydymiona/brązowa składana",
  "Tempered Windshield":"Szyba hartowana",
  "Tempered glass, maximum resistance":"Szkło hartowane, maksymalna wytrzymałość",
  "48V 150A — Lead-acid battery":"48V 150A — akumulator kwasowo-ołowiowy",
  "48V 150A — Lithium battery":"48V 150A — akumulator litowy",
  "60V 100A / 72V 100A — Lead-acid":"60V 100A / 72V 100A — kwasowo-ołowiowy",
  "60V 150A — Lithium battery":"60V 150A — akumulator litowy",
  "Efficient and silent":"Wydajny i cichy",
  "Perfect balance":"Idealna równowaga",
  "Maximum power":"Maksymalna moc",
  "500W Solar Panel":"Panel słoneczny 500W",
  "Integrated solar charging. Always included.":"Zintegrowane ładowanie słoneczne. Zawsze w zestawie.",
  "Rain Cover":"Osłona przeciwdeszczowa",
  "Full protection from rain and wind.":"Pełna ochrona przed deszczem i wiatrem.",
  "Protective Cover":"Pokrowiec ochronny",
  "Full protective cover for parking.":"Pełny pokrowiec ochronny na postój.",
  "Sun Shade Curtains":"Zasłony przeciwsłoneczne",
  "Roll-up curtains against tropical sun.":"Zwijane zasłony chroniące przed tropikalnym słońcem.",
  "LED Mirrors":"Lusterka LED",
  "Mirrors with integrated LED indicators.":"Lusterka ze zintegrowanymi kierunkowskazami LED.",
  "Roof LED Spotlights":"Reflektory LED na dachu",
  "4 high-brightness lights for nighttime.":"4 mocne światła do jazdy nocnej.",
  "Under-Roof LED Strip":"Taśma LED pod dachem",
  "Ambient LED blue lighting.":"Niebieskie oświetlenie ambientowe LED.",
  "Emergency Light Kit":"Zestaw świateł awaryjnych",
  "Flashers + professional siren.":"Lampy błyskowe + profesjonalna syrena.",
  "Touch Screen Display":"Ekran dotykowy",
  "Digital screen with vehicle data.":"Cyfrowy ekran z danymi pojazdu.",
  "Bluetooth Stereo":"System audio Bluetooth",
  "4-speaker audio system with LED.":"System audio z 4 głośnikami i podświetleniem LED.",
  "Rear Folding Table":"Składany stolik z tyłu",
  "Rear foldable table.":"Składany stolik z tyłu.",
  "Front LED Light":"Przednie światło LED",
  "Additional front LED bar.":"Dodatkowy przedni pas LED.",
  "License + LED Stop Lights":"Oświetlenie tablicy rejestracyjnej + światła stopu LED",
  "Rear LED lights kit.":"Zestaw tylnych świateł LED.",
  "Seat with Seatbelt":"Siedzenie z pasem bezpieczeństwa",
  "Rear seat with certified seatbelt.":"Tylne siedzenie z certyfikowanym pasem bezpieczeństwa.",
  "Folding Platform":"Składana platforma",
  "+2 models only. Folding platform.":"Tylko dla modeli +2. Składana platforma.",
  "Luggage Compartment":"Schowek bagażowy",
  "Rear compartment with cover.":"Tylny schowek z pokrywą.",
  "Golf Ball Holder":"Uchwyt na piłki golfowe",
  "Specific container for golf balls.":"Specjalny pojemnik na piłki golfowe.",
  "Front Basket":"Przedni koszyk",
  "Net basket on front hood.":"Siatkowy koszyk na przedniej masce.",
  "Rear Trunk":"Tylny bagażnik",
  "Locked rear storage box.":"Zamykana tylna skrzynia magazynowa.",
  "Windshield Wiper":"Wycieraczka szyby przedniej",
  "Wiper for tempered windshield.":"Wycieraczka do hartowanej szyby przedniej.",
  "Aluminum Steps":"Aluminiowe stopnie",
  "Anti-slip side running boards.":"Antypoślizgowe boczne stopnie.",
  "Tow Hook":"Hak holowniczy",
  "Chrome rear ball hitch.":"Chromowany tylny hak kulowy.",
  "Bottle Holder":"Uchwyt na butelkę",
  "Integrated bottle dispenser.":"Zintegrowany uchwyt na butelkę.",
  "Rear Steps":"Tylne stopnie",
  "Rear anti-slip steps.":"Tylne antypoślizgowe stopnie.",
  "Cargo Bed":"Platforma ładunkowa",
  "Rear platform with high sides.":"Tylna platforma z wysokimi burtami.",
  "Platform with Railing":"Platforma z poręczą",
  "Load platform with tubular railing.":"Platforma ładunkowa z rurową poręczą.",
  "Front Bull Bar":"Przednie orurowanie ochronne",
  "Reinforced front tubular bumper.":"Wzmocniony przedni zderzak rurowy.",
  "Marine LED Speaker":"Morski głośnik LED",
  "Waterproof speaker with blue LED.":"Wodoodporny głośnik z niebieskim podświetleniem LED.",
  "Carbon Fiber Panel":"Panel z włókna węglowego",
  "Carbon fiber dashboard with Start/Stop.":"Deska rozdzielcza z włókna węglowego z funkcją Start/Stop.",
  "Vertical Touch Display":"Pionowy ekran dotykowy",
  "Vertical screen with speed and music.":"Pionowy ekran z prędkością i muzyką.",
  "Battery Check":"Kontrola akumulatora",
  "Brakes":"Hamulce",
  "Tires":"Opony",
  "Electrical System":"Instalacja elektryczna",
  "Professional Cleaning":"Profesjonalne czyszczenie",
  "General Inspection":"Przegląd ogólny",
  "Batteries":"Akumulatory",
  "Electric Motor":"Silnik elektryczny",
  "Steering":"Układ kierowniczy",
  "Body":"Nadwozie",
  "Nationwide opportunity":"Możliwość działania w całym kraju",
  "Attractive commissions":"Atrakcyjne prowizje",
  "Growing market":"Rozwijający się rynek",
  "Full support":"Pełne wsparcie",
  "Color":"Kolor",
  "Seats":"Miejsca",
  "Exterior":"Elementy zewnętrzne",
  "Engine":"Silnik",
  "Confirm":"Potwierdzenie",
  "What payment methods do you accept?":"Jakie metody płatności akceptujecie?",
  "We accept bank transfer, Visa, Mastercard, Revolut, and Wise. Payment can be made in US Dollars. We also accept Euros, Dominican Pesos, or other currencies upon request.":"Akceptujemy przelew bankowy, Visa, Mastercard, Revolut i Wise. Płatność można zrealizować w dolarach amerykańskich. Na życzenie akceptujemy również euro, peso dominikańskie lub inne waluty.",
  "How long does delivery take?":"Ile trwa dostawa?",
  "Do you deliver across the Dominican Republic?":"Czy dostarczacie na terenie całej Dominikany?",
  "Yes, we deliver across the entire Dominican Republic. However, we reserve the right to adjust the price for deliveries to particularly difficult or remote locations.":"Tak, dostarczamy na terenie całej Dominikany. Zastrzegamy sobie jednak prawo do korekty ceny dla dostaw do szczególnie trudno dostępnych lub odległych miejsc.",
  "Can I test a golf cart before buying?":"Czy mogę przetestować wózek golfowy przed zakupem?",
  "Yes, you can request a test drive on a similar model. However, it is not possible to see the exact golf cart you ordered before delivery, as each configured cart is built to order. The only exception is for pre-configured models available in our showroom.":"Tak, możesz poprosić o jazdę testową na podobnym modelu. Nie ma jednak możliwości zobaczenia dokładnie tego wózka golfowego, który zamówiłeś, przed dostawą, ponieważ każdy skonfigurowany wózek jest budowany na zamówienie. Jedynym wyjątkiem są gotowe modele dostępne w naszym salonie.",
  "What is the battery range?":"Jaki jest zasięg akumulatora?",
  "The range is approximately 70–80 km on a full charge. With the 500W solar panel, always included, it reaches approximately 80–100 km in good sunlight: 2 hours of full sun recover about 7–12 km.":"Zasięg wynosi około 70–80 km na pełnym ładowaniu. Dzięki panelowi słonecznemu 500W, zawsze w zestawie, sięga około 80–100 km przy dobrym nasłonecznieniu: 2 godziny pełnego słońca pozwalają odzyskać około 7–12 km.",
  "Can the solar panel fully charge the battery?":"Czy panel słoneczny może w pełni naładować akumulator?",
  "The solar panel alone can fully recharge the battery in approximately 4 days of full sun without using the golf cart. It is designed to extend range and reduce consumption, not as the primary charging source.":"Sam panel słoneczny może w pełni naładować akumulator w ciągu około 4 dni pełnego słońca bez użytkowania wózka golfowego. Został zaprojektowany, aby zwiększyć zasięg i zmniejszyć zużycie energii, a nie jako główne źródło ładowania.",
  "How long does the battery last over time?":"Jak długo wytrzymuje akumulator?",
  "A lithium battery of this type lasts approximately 5–8 years, and even longer if you avoid fully discharging it regularly.":"Akumulator litowy tego typu wytrzymuje około 5–8 lat, a nawet dłużej, jeśli unikasz regularnego całkowitego rozładowywania.",
  "What is included in the base price?":"Co jest wliczone w cenę podstawową?",
  "The base price includes the golf cart with standard options and the 500W solar panel on the roof. Standard delivery across the Dominican Republic is also included; remote or difficult-access locations may require a delivery adjustment.":"Cena podstawowa obejmuje wózek golfowy ze standardowymi opcjami oraz panel słoneczny 500W na dachu. Wliczona jest również standardowa dostawa na terenie całej Dominikany; odległe lub trudno dostępne lokalizacje mogą wymagać korekty kosztu dostawy.",
  "What is the warranty?":"Jaka jest gwarancja?",
  "The warranty period is 12 months. During this period, if any part fails due to non-artificial causes, the seller will replace it free of charge based on photos of the damaged parts provided by the buyer.":"Okres gwarancji wynosi 12 miesięcy. W tym czasie, jeśli jakaś część ulegnie awarii z przyczyn niewynikających z niewłaściwego użytkowania, sprzedawca wymieni ją bezpłatnie na podstawie zdjęć uszkodzonych części dostarczonych przez kupującego.",
  "Can I request maintenance for my golf cart?":"Czy mogę zamówić konserwację mojego wózka golfowego?",
  "Yes, you can request maintenance through the website under the 'Service' section. We also offer repair services for golf carts not purchased from us, subject to prior assessment.":"Tak, możesz zamówić konserwację przez stronę internetową w sekcji „Serwis”. Oferujemy również naprawy wózków golfowych zakupionych gdzie indziej, po wcześniejszej ocenie.",
  "Can I modify my configuration after ordering?":"Czy mogę zmienić konfigurację po złożeniu zamówienia?",
  "Can I add options after delivery?":"Czy mogę dodać opcje po dostawie?",
  "Yes, you can add options after delivery. These will require a separate payment and a new quote.":"Tak, możesz dodać opcje po dostawie. Będzie to wymagało oddzielnej płatności i nowej wyceny.",
  "Is the quote binding?":"Czy wycena jest wiążąca?",
  "Is financing available?":"Czy dostępne jest finansowanie?",
  "Yes, it is possible to finance the purchase through installment payments, to be agreed upon at the time of purchase.":"Tak, możliwe jest sfinansowanie zakupu w ratach, do uzgodnienia w momencie zakupu.",
  "What is the maximum speed and passenger capacity?":"Jaka jest maksymalna prędkość i pojemność pasażerska?",
  "The maximum speed is 20–25 km/h. The passenger capacity depends on the number of seats chosen during configuration.":"Maksymalna prędkość wynosi 20–25 km/h. Pojemność pasażerska zależy od liczby miejsc wybranych podczas konfiguracji.",
  "Can I use the golf cart in the rain?":"Czy mogę używać wózka golfowego w deszczu?",
  "Yes, the golf cart can be used in the rain. For added protection, you can add rain covers from the optional accessories section.":"Tak, wózek golfowy można używać w deszczu. Dla dodatkowej ochrony możesz dodać osłony przeciwdeszczowe z sekcji akcesoriów dodatkowych.",
  "Is the golf cart street legal? Do I need insurance?":"Czy wózek golfowy jest dopuszczony do ruchu drogowego? Czy potrzebuję ubezpieczenia?",
  "The golf cart is approved for road use. However, TAAAC Solutions declines all responsibility for use that does not comply with the laws and regulations of the Dominican Republic. It is the buyer's responsibility to ensure compliance with local regulations regarding insurance, licensing, and road use.":"Wózek golfowy jest dopuszczony do użytku drogowego. Jednak TAAAC Solutions nie ponosi żadnej odpowiedzialności za użytkowanie niezgodne z przepisami i regulacjami Dominikany. Obowiązkiem kupującego jest zapewnienie zgodności z lokalnymi przepisami dotyczącymi ubezpieczenia, uprawnień i użytkowania na drogach.",
  "For Golf":"Do gry w golfa",
  "Road Use":"Do jazdy drogowej",
  "Golf courses":"Pola golfowe",
  "Resorts":"Ośrodki wypoczynkowe",
  "Hotels":"Hotele",
  "Golfers":"Golfiści",
  "Private residences":"Rezydencje prywatne",
  "Gated communities":"Zamknięte osiedla",
  "Villas":"Wille",
  "We use cookies to analyze site traffic and improve your experience. See our Privacy Policy for details.":"Używamy plików cookie do analizy ruchu na stronie i poprawy jakości korzystania z niej. Szczegóły znajdziesz w naszej Polityce prywatności.",
  "Reject":"Odrzuć",
  "Accept":"Akceptuj",
  "7. Cookies and Google Analytics":"7. Pliki cookie i Google Analytics",
  "With your consent, our website uses Google Analytics to collect anonymous statistics on site usage, such as the pages visited, time spent on the site, and the general geographic location of visitors (country/region). This data is collected exclusively to understand how our website is used and to improve it, and is not sold, rented, or shared with third parties for marketing purposes. You can accept or decline this data collection at any time via the cookie banner shown on the site.":"Za Twoją zgodą nasza strona korzysta z Google Analytics w celu zbierania anonimowych statystyk dotyczących korzystania ze strony, takich jak odwiedzone strony, czas spędzony na stronie oraz ogólna lokalizacja geograficzna odwiedzających (kraj/region). Dane te są zbierane wyłącznie w celu zrozumienia, jak korzysta się z naszej strony, i jej ulepszenia, i nie są sprzedawane, wynajmowane ani udostępniane osobom trzecim w celach marketingowych. Możesz zaakceptować lub odrzucić zbieranie tych danych w dowolnym momencie za pomocą banera cookie wyświetlanego na stronie.",
  "60V 100A — Lead-acid":"60V 100A — kwasowo-ołowiowy",
  "72V 100A — Lead-acid":"72V 100A — kwasowo-ołowiowy",
  "Delivery takes approximately 60 days after the initial 50% payment. This is because each golf cart is custom-built according to your configuration.":"Dostawa trwa około 60 dni od pierwszej wpłaty w wysokości 50%. Wynika to z faktu, że każdy wózek golfowy jest budowany na zamówienie zgodnie z Twoją konfiguracją.",
  "Yes, modifications can be requested up to 7 days after the initial 50% payment.":"Tak, zmiany można zgłaszać do 7 dni po pierwszej wpłacie w wysokości 50%.",
  "No, the quote itself is not binding. After placing your order, you have a 14-day window before the initial 50% payment becomes binding, giving you time to confirm every detail of your custom golf cart.":"Nie, sama wycena nie jest wiążąca. Po złożeniu zamówienia masz 14 dni, zanim pierwsza wpłata w wysokości 50% stanie się wiążąca, co daje czas na potwierdzenie każdego szczegółu Twojego spersonalizowanego wózka golfowego.",
  "What happens if I cancel my order?":"Co się stanie, jeśli anuluję zamówienie?",
  "If you cancel within 14 days of placing your order, no fee applies. After that period, once the initial 50% payment is binding, cancelling will retain 50% of that first payment as a cancellation fee.":"Jeśli anulujesz zamówienie w ciągu 14 dni od jego złożenia, nie zostanie naliczona żadna opłata. Po tym okresie, gdy pierwsza wpłata w wysokości 50% staje się wiążąca, anulowanie spowoduje zatrzymanie 50% tej pierwszej wpłaty jako opłaty za anulowanie.",
  "Price includes taxes and standard delivery in the Dominican Republic. Remote or difficult-access locations may require a delivery adjustment.":"Cena obejmuje podatki i standardową dostawę na terenie Dominikany. Odległe lub trudno dostępne lokalizacje mogą wymagać korekty kosztu dostawy.",
  "On Order":"Przy zamówieniu",
  "On Completion":"Po zakończeniu",
  "On Delivery":"Przy dostawie",
  "To start building your golf cart":"Aby rozpocząć budowę Twojego wózka golfowego",
  "Verified by photo, video or video call":"Potwierdzone zdjęciem, wideo lub rozmową wideo",
  "Turnkey delivery":"Dostawa pod klucz",
  "Select your language":"Wybierz swój język",
  "I have read and accept the ":"Przeczytałem/am i akceptuję ",
  "$500 OFF your purchase!":"500 USD zniżki na Twój zakup!",
  "Offer valid until December 31, 2026":"Oferta ważna do 31 grudnia 2026",
  "Got it!":"Rozumiem!",
  "Discount":"Zniżka",
  "Subtotal":"Suma częściowa",
  "By continuing, you accept our ":"Kontynuując, akceptujesz naszą ",
  "Designing":"Konfigurowanie",
  "TAAAC's Choice":"Wybór TAAAC",
  "Last Step":"Ostatni Krok",
  "Your Creation":"Twoje Dzieło",
  "You've made every choice.":"Dokonałeś każdego wyboru.",
  "Every detail carries your signature.":"Każdy szczegół niesie twój podpis.",
  "Recommended for daily use.":"Zalecana do codziennego użytku.",
  "We've already chosen the ideal power for daily use. Want a bit more? The choice is yours.":"Już wybraliśmy idealną moc do codziennego użytku. Chcesz więcej? Wybór należy do ciebie.",
  "Our recommended balance between performance, efficiency and daily use.":"Nasza zalecana równowaga między wydajnością, efektywnością a codziennym użytkiem.",
  "Energy from the sun. Included.":"Energia ze słońca. W cenie.",
  "Every Golf Cart is born with a solar panel included. Because under the Caribbean sun, for us, it simply made sense.":"Każdy Golf Cart rodzi się z panelem słonecznym w zestawie. Bo pod karaibskim słońcem, dla nas, to po prostu miało sens.",
  "We've already selected the ideal battery. If you want more range, you can choose to go further.":"Już wybraliśmy idealną baterię. Jeśli chcesz większego zasięgu, możesz wybrać coś więcej.",
  "comfortable":"komfortowy",
  "sporty":"sportowy",
  "You have a configuration in progress for":"Masz niedokończoną konfigurację dla",
  "Do you want to continue where you left off?":"Czy chcesz kontynuować od miejsca, w którym skończyłeś?",
  "Start Over":"Zacznij od Nowa",
  "Create your TAAAC":"Stwórz swój TAAAC",
  "12-Month Warranty Included":"Gwarancja 12 miesięcy w cenie",
  "See details in the FAQ":"Zobacz szczegóły w FAQ",
  "No reviews yet — be the first to share your experience!":"Jeszcze nie ma opinii — bądź pierwszy, który podzieli się swoim doświadczeniem!",
  "We've received your request!":"Otrzymaliśmy Twoje zapytanie!",
  "Follow us":"Obserwuj nas",
  "Configure":"Skonfiguruj",
  "First things first — what would you like to name your golf cart?":"Najpierw najważniejsze — jak chciałbyś nazwać swój wózek golfowy?",
  "Golf Course":"Pole Golfowe",
  "Here are a few accessories we recommend:":"Oto kilka akcesoriów, które polecamy:",
  "How to Choose Your Golf Cart":"Jak Wybrać Swój Wózek Golfowy",
  "Let's Start":"Zaczynajmy",
  "Off-Road":"Off-Road",
  "Show me other accessories":"Pokaż mi inne akcesoria",
  "Showing grass tires, ideal for golf courses":"Pokazuję opony trawiaste, idealne na pola golfowe",
  "Showing off-road tires, ideal for rough terrain":"Pokazuję opony terenowe, idealne na trudny teren",
  "Letters only":"Tylko litery",
  "Must start with + and have at least 11 digits":"Musi zaczynać się od + i zawierać co najmniej 11 cyfr",
  "Must contain @":"Musi zawierać @",
  "A gift for your review — TAAAC Solutions":"Prezent za Twoją opinię — TAAAC Solutions",
  "Service & Repairs":"Serwis i Naprawy",
  "Maintenance & Repairs":"Konserwacja i Naprawy",
  "Electric Motor Repair":"Naprawa silnika elektrycznego",
  "Steering Repair":"Naprawa układu kierowniczego",
  "Bodywork":"Naprawa nadwozia",
  "What's included":"Co jest wliczone",
  "Solar panel included on every unit":"Panel słoneczny w zestawie z każdym egzemplarzem",
  "Fully customizable body color, seats and accessories":"W pełni konfigurowalny kolor nadwozia, siedzenia i akcesoria",
  "Configure this Model":"Skonfiguruj ten model",
  "12-month warranty included":"Gwarancja 12 miesięcy w cenie",
  "About Us":"O Nas",
  "Our Models":"Nasze Modele",
  "Back to Home":"Powrót do strony głównej",
  "20 customers":"20 klientów",
  "Cancel":"Anuluj",
  "Error sending review. Please try again.":"Błąd podczas wysyłania opinii. Spróbuj ponownie.",
  "Location (optional)":"Lokalizacja (opcjonalnie)",
  "Please fill in your name and review":"Proszę podać imię i opinię",
  "Sending...":"Wysyłanie...",
  "Thank you for your review!":"Dziękujemy za Twoją opinię!",
  "Write a Review":"Napisz Opinię",
  "Your name":"Twoje imię",
  "Your review":"Twoja opinia",
  "Create your unique golf cart":"Stwórz swój unikalny wózek golfowy",
  "and":"i",
  "get it delivered straight to your door":"odbierz go prosto pod swoje drzwi",
  "Custom golf carts, local support and":"Personalizowane wózki golfowe, lokalne wsparcie i",
  "delivery throughout the Dominican Republic.":"dostawa na terenie całej Republiki Dominikańskiej.",
  "Get Started":"Zacznij Teraz",
  "Create your personal golf cart and":"Stwórz swój osobisty wózek golfowy i",
  "get it delivered straight to your door.":"odbierz go prosto pod swoje drzwi.",
  "Freedom is measured by the emotions you live along the way.":"Wolność mierzy się emocjami, które przeżywasz po drodze.",
  "Golf Cart Guides":"Poradniki o wózkach golfowych",
  "See All Guides →":"Zobacz wszystkie poradniki →",
  "Choose Your Cart":"Wybierz swój wózek",
  "How to Choose a Golf Cart":"Jak wybrać wózek golfowy",
  "2, 4 or 6 Seats":"2, 4 lub 6 miejsc",
  "Battery & Power":"Bateria i moc",
  "Lithium vs Lead":"Lit kontra ołów",
  "48V vs 72V":"48V vs 72V",
  "Buying & Maintenance":"Zakup i konserwacja",
  "What to Check Before Buying":"Co sprawdzić przed zakupem",
  "Caring for It Near the Sea":"Pielęgnacja wózka nad morzem",
  "Range":"Zasięg",
  "Extended range":"Większy zasięg",
  "Optional":"Opcje",
  "Maintenance":"Konserwacja",
  "Home":"Strona główna",
  "Premium Golf Cart · Bayahibe & Dominicus · Dominican Republic":"Premium Golf Cart · Bayahibe & Dominicus · Dominikana",
  "We deliver electric golf carts across the whole country — see our ":"Dostarczamy elektryczne wózki golfowe na terenie całego kraju — zobacz nasze ",
  "golf carts available across the Dominican Republic":"wózki golfowe dostępne na terenie całej Dominikany",
  "Pure white":"Biel czysta",
  "Cream":"Biel kremowa",
  "Traffic red":"Czerwień drogowa",
  "Traffic orange":"Pomarańcz drogowy",
  "Yellow orange":"Żółtopomarańczowy",
  "Signal yellow":"Żółty sygnałowy",
  "Yellow green":"Żółtozielony",
  "Traffic green":"Zieleń drogowa",
  "Traffic blue":"Błękit drogowy",
  "Traffic purple":"Purpura drogowa",
  "48V 150Ah — Elite Lithium Battery":"48V 150Ah — akumulator litowy Elite",
  "60V 150Ah — Elite Lithium Battery":"60V 150Ah — akumulator litowy Elite",
  "72V 120Ah — Elite Lithium Battery":"72V 120Ah — akumulator litowy Elite",
  "Cream white":"Biel kremowa",
  "Grey white":"Biel szarawa",
  "White":"Biały",
  "Light grey":"Jasny szary",
  "Silver grey":"Srebrny szary",
  "Anthracite grey":"Antracytowy szary",
  "Black grey":"Czarno-szary",
  "Black":"Czarny",
  "Jet black":"Głęboka czerń",
  "Graphite black":"Grafitowa czerń",
  "Flame red":"Płomienna czerwień",
  "Carmine red":"Karminowa czerwień",
  "Red":"Czerwony",
  "Orange":"Pomarańczowy",
  "Yellow":"Żółty",
  "Zinc yellow":"Cynkowy żółty",
  "Emerald green":"Szmaragdowa zieleń",
  "Grass green":"Trawiasta zieleń",
  "Yellow-green":"Żółto-zielony",
  "Green":"Zielony",
  "Ultramarine blue":"Ultramarynowy błękit",
  "Blue":"Niebieski",
  "Sky blue":"Błękit nieba",
  "Pastel blue":"Pastelowy błękit",
  "Purple":"Fioletowy",
  "Ochre brown":"Ochrowy brąz",
  "Chocolate brown":"Czekoladowy brąz",
  "Sand beige":"Piaskowy beż",
  "Camel brown":"Wielbłądzi brąz",
  "Chocolate":"Czekoladowy",
  "Night blue":"Nocny błękit",
  "Bordeaux":"Bordowy",
  "Grey":"Szary",
  "Cognac":"Koniakowy",
  "Forest green":"Leśna zieleń",
  "Sport red":"Sportowa czerwień",
  "Welcome! Thank you for visiting our site. We sell golf carts for every need — let's find the right one for you together.":"Witamy! Dziękujemy za odwiedzenie naszej strony. Sprzedajemy wózki golfowe do każdego zastosowania — znajdźmy razem ten odpowiedni dla Ciebie.",
  "About TAAAC Solutions – Electric Golf Carts in Bayahibe":"O TAAAC Solutions – Elektryczne Wózki Golfowe w Bayahibe",
  "Do you deliver golf carts throughout the Dominican Republic?":"Czy dostarczacie wózki golfowe na terenie całej Republiki Dominikańskiej?",
  "Yes. TAAAC Solutions is based in Bayahibe and delivers electric golf carts across the Dominican Republic.":"Tak. TAAAC Solutions ma siedzibę w Bayahibe i dostarcza elektryczne wózki golfowe na terenie całej Republiki Dominikańskiej.",
  "Can I customize my golf cart?":"Czy mogę spersonalizować swój wózek golfowy?",
  "Yes. Our online configurator lets you choose colors, seats, wheels, steering wheel and accessories for your golf cart.":"Tak. Nasz konfigurator online pozwala wybrać kolory, siedzenia, koła, kierownicę i akcesoria do Twojego wózka golfowego.",
  "Which golf cart model should I choose?":"Który model wózka golfowego powinienem wybrać?",
  "It depends on your needs: Model A is classic and elegant, Model B is built for off-road terrain, Model C is sporty, and Model D is designed for family comfort.":"Zależy to od Twoich potrzeb: Model A jest klasyczny i elegancki, Model B stworzony jest do terenów off-road, Model C jest sportowy, a Model D zaprojektowano z myślą o komforcie rodzinnym.",
  "How can I request information or a quote?":"Jak mogę poprosić o informacje lub wycenę?",
  "You can configure your golf cart online and submit a request, or contact us directly through our contact page.":"Możesz skonfigurować swój wózek golfowy online i wysłać zapytanie, lub skontaktować się z nami bezpośrednio przez naszą stronę kontaktową.",
  "Choose Your Golf Cart":"Wybierz Swój Wózek Golfowy",
  "Customize Your Golf Cart":"Spersonalizuj Swój Wózek Golfowy",
  "Every TAAAC Solutions golf cart can be personalized through our online configurator — choose your model, colors, seats, wheels, steering wheel and accessories to build a golf cart that's truly yours.":"Każdy wózek golfowy TAAAC Solutions można spersonalizować za pomocą naszego konfiguratora online — wybierz model, kolory, siedzenia, koła, kierownicę i akcesoria, aby stworzyć wózek naprawdę Twój.",
  "Start configuring your electric golf cart →":"Zacznij konfigurować swój elektryczny wózek golfowy →",
  "Delivery Across the Dominican Republic":"Dostawa na Terenie Całej Republiki Dominikańskiej",
  "TAAAC Solutions delivers electric golf carts throughout the Dominican Republic. We are based in Bayahibe and also deliver on request to Punta Cana, Bávaro, Santo Domingo and the rest of the country, with the delivery cost confirmed before you order.":"TAAAC Solutions dostarcza elektryczne wózki golfowe na terenie całej Republiki Dominikańskiej. Nasza siedziba jest w Bayahibe, a na życzenie dostarczamy także do Punta Cana, Bávaro, Santo Domingo i reszty kraju; koszt dostawy potwierdzamy przed zamówieniem.",
  "Why Choose an Electric Golf Cart?":"Dlaczego Warto Wybrać Elektryczny Wózek Golfowy?",
  "Electric golf carts are a practical, quiet and low-impact way to get around residences, villas, resorts, private communities and tourist properties in the Dominican Republic — as well as for local trips where their use is permitted.":"Elektryczne wózki golfowe to praktyczny, cichy i mało uciążliwy sposób poruszania się po osiedlach, willach, ośrodkach wypoczynkowych, zamkniętych społecznościach i obiektach turystycznych w Republice Dominikańskiej — a także do lokalnych przejazdów tam, gdzie jest to dozwolone.",
  "Service & Support":"Serwis i Wsparcie",
  "TAAAC Solutions also offers maintenance, service and repairs for your golf cart, with local support in Bayahibe and La Romana.":"TAAAC Solutions oferuje również konserwację, serwis i naprawy Twojego wózka golfowego, z lokalnym wsparciem w Bayahibe i La Romana.",
  "Learn more about our service & repairs →":"Dowiedz się więcej o naszym serwisie i naprawach →",
  "See all FAQs →":"Zobacz wszystkie FAQ →",
  "Ready to Find Your Golf Cart?":"Gotowy, aby Znaleźć Swój Wózek Golfowy?",
  "Configure Now":"Konfiguruj Teraz",
  "A lithium battery of this type lasts approximately 5–8 years, and potentially even longer if you avoid fully discharging it regularly.":"Akumulator litowy tego typu wytrzymuje około 5–8 lat, a potencjalnie nawet dłużej, jeśli unikasz regularnego całkowitego rozładowywania.",
  "Required":"Wymagane",
  "Please fill in all required fields":"Wypełnij wszystkie wymagane pola",
  "Review your configuration and request your personalized quote":"Sprawdź swoją konfigurację i poproś o spersonalizowaną wycenę",
  "Request a personalized quote":"Poproś o spersonalizowaną wycenę",
  "Address *":"Adres *",
  "Delivery location *":"Miejsce dostawy *",
  "Hi, I'd like a personalized quote for":"Cześć, chciałbym/chciałabym otrzymać spersonalizowaną wycenę dla",
  "Name":"Imię i nazwisko",
  "Body color":"Kolor karoserii",
  "Seat type":"Typ siedzenia",
  "Seat color":"Kolor siedzenia",
  "CONFIGURATION:":"KONFIGURACJA:",
  "OPTIONS:":"OPCJE:",
  "Assistance & Repairs":"Pomoc i Naprawy",
  "Maintenance Plans":"Plany Konserwacji",
  "Good morning, I would like more information.":"Dzień dobry, chciałbym/chciałabym uzyskać więcej informacji.",
  "Yes, you can choose one of our maintenance plans in the 'Maintenance' section. We also accept golf carts not purchased from us, subject to a free technical assessment.":"Tak, możesz wybrać jeden z naszych planów konserwacji w sekcji „Konserwacja”. Akceptujemy również wózki golfowe niekupione u nas, po bezpłatnej ocenie technicznej.",
  "Fill in your details for the booking":"Wypełnij swoje dane do rezerwacji",
  "Demo photo":"Zdjęcie poglądowe",
  // SEO (titoli e descrizioni delle pagine)
  "Custom Electric Golf Carts in Bayahibe | TAAAC Solutions":"Elektryczne wózki golfowe na zamówienie w Bayahibe | TAAAC Solutions",
  "Discover custom electric golf carts in Bayahibe, La Romana, Dominican Republic. Choose your model, personalize your golf cart and contact TAAAC Solutions.":"Odkryj elektryczne wózki golfowe na zamówienie w Bayahibe, La Romana, Dominikana. Wybierz model, spersonalizuj swój wózek i skontaktuj się z TAAAC Solutions.",
  "About TAAAC Solutions | Electric Golf Carts Bayahibe":"O TAAAC Solutions | Elektryczne wózki golfowe Bayahibe",
  "Learn about TAAAC Solutions, specializing in custom electric golf carts in Bayahibe and La Romana, Dominican Republic.":"Poznaj TAAAC Solutions, specjalistów od elektrycznych wózków golfowych na zamówienie w Bayahibe i La Romana na Dominikanie.",
  "Golf Cart Service & Repairs in Bayahibe | TAAAC Solutions":"Serwis i naprawa wózków golfowych w Bayahibe | TAAAC Solutions",
  "Golf cart maintenance, service and repairs in Bayahibe and La Romana, Dominican Republic. Contact TAAAC Solutions for assistance.":"Przeglądy, serwis i naprawy wózków golfowych w Bayahibe i La Romana na Dominikanie. Skontaktuj się z TAAAC Solutions, aby uzyskać pomoc.",
  "TAAAC Care Maintenance Plans in Bayahibe | TAAAC Solutions":"Plany serwisowe TAAAC Care w Bayahibe | TAAAC Solutions",
  "Annual maintenance plans for electric golf carts in Bayahibe and La Romana, Dominican Republic: TAAAC Basic, TAAAC Care and TAAAC Care Plus with courtesy golf cart.":"Roczne plany serwisowe dla elektrycznych wózków golfowych w Bayahibe i La Romana na Dominikanie: TAAAC Basic, TAAAC Care i TAAAC Care Plus z zastępczym golf cartem.",
  "Contact TAAAC Solutions | Golf Carts in Bayahibe":"Kontakt z TAAAC Solutions | Wózki golfowe w Bayahibe",
  "Contact TAAAC Solutions for electric golf carts, customization, sales and assistance in Bayahibe and La Romana, Dominican Republic.":"Skontaktuj się z TAAAC Solutions w sprawie elektrycznych wózków golfowych, personalizacji, sprzedaży i wsparcia w Bayahibe i La Romana na Dominikanie.",
  "Golf Cart FAQ | TAAAC Solutions Dominican Republic":"FAQ o wózkach golfowych | TAAAC Solutions Dominikana",
  "Answers to common questions about electric golf carts, batteries, maintenance, customization and delivery in the Dominican Republic.":"Odpowiedzi na najczęstsze pytania o elektryczne wózki golfowe, akumulatory, serwis, personalizację i dostawę na Dominikanie.",
  "Privacy Policy | TAAAC Solutions":"Polityka prywatności | TAAAC Solutions",
  "Read the TAAAC Solutions privacy policy and learn how personal data is handled and protected.":"Przeczytaj politykę prywatności TAAAC Solutions i dowiedz się, jak przetwarzamy i chronimy dane osobowe.",
  "Model A Electric Golf Cart | TAAAC Solutions Dominican Republic":"Elektryczny wózek golfowy Model A | TAAAC Solutions Dominikana",
  "Discover the TAAAC Solutions Model A electric golf cart. Custom configurations and accessories available in Bayahibe, La Romana, Dominican Republic.":"Poznaj elektryczny wózek golfowy Model A od TAAAC Solutions. Konfiguracje i akcesoria na zamówienie dostępne w Bayahibe, La Romana, Dominikana.",
  "Model B Off-Road Golf Cart | TAAAC Solutions Dominican Republic":"Terenowy wózek golfowy Model B | TAAAC Solutions Dominikana",
  "Discover the TAAAC Solutions Model B off-road electric golf cart, designed for versatility and customizable in Bayahibe, Dominican Republic.":"Poznaj terenowy elektryczny wózek golfowy Model B od TAAAC Solutions – wszechstronny i konfigurowalny w Bayahibe na Dominikanie.",
  "Model C Sport Golf Cart | TAAAC Solutions Dominican Republic":"Sportowy wózek golfowy Model C | TAAAC Solutions Dominikana",
  "Discover the sporty TAAAC Solutions Model C electric golf cart with customizable colors, seats and accessories in the Dominican Republic.":"Poznaj sportowy elektryczny wózek golfowy Model C od TAAAC Solutions z konfigurowalnymi kolorami, siedzeniami i akcesoriami na Dominikanie.",
  "Model D Family Golf Cart | TAAAC Solutions Dominican Republic":"Rodzinny wózek golfowy Model D | TAAAC Solutions Dominikana",
  "Discover the TAAAC Solutions Model D family electric golf cart, designed for comfort and customizable in Bayahibe, Dominican Republic.":"Poznaj rodzinny elektryczny wózek golfowy Model D od TAAAC Solutions – komfortowy i konfigurowalny w Bayahibe na Dominikanie.",
  "Customize Your Electric Golf Cart | TAAAC Solutions Bayahibe":"Skonfiguruj swój elektryczny wózek golfowy | TAAAC Solutions Bayahibe",
  "Configure your electric golf cart online. Choose your model, colors, seats, wheels and accessories with TAAAC Solutions in Bayahibe.":"Skonfiguruj swój elektryczny wózek golfowy online. Wybierz model, kolory, siedzenia, koła i akcesoria z TAAAC Solutions w Bayahibe.",
  // FAQ TAAAC Care e condivisione configurazione
  "What is the difference between TAAAC Basic, TAAAC Care and TAAAC Care Plus?":"Czym różnią się TAAAC Basic, TAAAC Care i TAAAC Care Plus?",
  "TAAAC Basic ($99/year) includes 2 at-home maintenance visits per year scheduled by TAAAC, complete technical checks, a technical report and digital history. TAAAC Care ($149/year) adds direct booking with priority access and WhatsApp technical support. TAAAC Care Plus ($249/year) adds a courtesy golf cart, up to 25% off spare parts, pickup and return, and priority WhatsApp response.":"TAAAC Basic (99 $/rok) obejmuje 2 przeglądy rocznie u klienta planowane przez TAAAC, kompleksowe kontrole techniczne, raport techniczny i historię cyfrową. TAAAC Care (149 $/rok) dodaje bezpośrednią rezerwację z priorytetem i wsparcie techniczne przez WhatsApp. TAAAC Care Plus (249 $/rok) dodaje zastępczy golf cart, rabat do 25% na części, odbiór i zwrot pojazdu oraz priorytetową odpowiedź na WhatsApp.",
  "How does the TAAAC Care Plus courtesy golf cart work?":"Jak działa zastępczy golf cart w TAAAC Care Plus?",
  "If your golf cart's repair takes at least 24 hours, we provide a courtesy golf cart at no extra cost until the repair is completed, subject to availability. The service covers Bayahibe, Dominicus and Casa de Campo. Charging the courtesy vehicle is the customer's responsibility, and the vehicle is checked together at handover and return.":"Jeśli naprawa Twojego golf carta wymaga co najmniej 24 godzin, zapewniamy zastępczy golf cart bez dodatkowych kosztów do końca naprawy, w zależności od dostępności. Usługa obejmuje Bayahibe, Dominicus i Casa de Campo. Ładowanie pojazdu zastępczego leży po stronie klienta, a pojazd jest wspólnie sprawdzany przy wydaniu i zwrocie.",
  "Is there a discount for paying TAAAC Care for 3 years?":"Czy jest rabat za opłacenie TAAAC Care na 3 lata?",
  "Yes. TAAAC Solutions customers who pay three years in advance pay $250 for Basic (instead of $297), $370 for Care (instead of $447) and $620 for Care Plus (instead of $747).":"Tak. Klienci TAAAC Solutions, którzy płacą z góry za trzy lata, płacą 250 $ za Basic (zamiast 297 $), 370 $ za Care (zamiast 447 $) i 620 $ za Care Plus (zamiast 747 $).",
  "Can I share my golf cart configuration?":"Czy mogę udostępnić konfigurację mojego golf carta?",
  "Yes. In the configurator summary, tap \"Share your configuration\": you get a link that reopens exactly the same golf cart, to send to family or partners via WhatsApp or email.":"Tak. W podsumowaniu konfiguratora dotknij „Udostępnij konfigurację”: otrzymasz link, który otworzy dokładnie ten sam golf cart — możesz go wysłać rodzinie lub wspólnikom przez WhatsApp lub e-mail.",
};
function pl(en) { return PL_DICT[en] || en; }

const MODELS = [
  { id:"A", name:"Model A / Modelo A / Modello A", price:11080, tag:"Classic",imgKey:"modA",
    desc:{it:"Classico ed elegante. Perfetto per campi da golf, resort e hotel.",es:"Clásico y elegante. Perfecto para campos de golf, resorts y hoteles.",en:"Classic and elegant. Perfect for golf courses, resorts and hotels."},
    specs:{it:{"Velocità":"20-25 km/h","Autonomia":"80-100 km","Pendenza":"25%","Motore":"3.5kW AC"},es:{"Velocidad":"20-25 km/h","Autonomía":"80-100 km","Pendiente":"25%","Motor":"3.5kW AC"},en:{"Speed":"20-25 km/h","Range":"80-100 km","Slope":"25%","Motor":"3.5kW AC"}}},
  { id:"B", name:"Model B / Modelo B / Modello B", price:11305, tag:"Off-Road",imgKey:"modB",
    desc:{it:"Off-road potente. Conquista ogni terreno.",es:"Todoterreno potente. Conquista cualquier terreno.",en:"Powerful off-road. Conquers any terrain."},
    specs:{it:{"Velocità":"20-25 km/h","Autonomia":"80-100 km","Pendenza":"25%","Motore":"4kW AC"},es:{"Velocidad":"20-25 km/h","Autonomía":"80-100 km","Pendiente":"25%","Motor":"4kW AC"},en:{"Speed":"20-25 km/h","Range":"80-100 km","Slope":"25%","Motor":"4kW AC"}}},
  { id:"C", name:"Model C / Modelo C / Modello C", price:11412, tag:"Sport",imgKey:"modC",
    desc:{it:"Sportivo e raffinato. Sedili in pelle e cerchi premium.",es:"Deportivo y refinado. Asientos de cuero y llantas premium.",en:"Sporty and refined. Leather seats and premium wheels."},
    specs:{it:{"Velocità":"20-25 km/h","Autonomia":"80-100 km","Pendenza":"25%","Motore":"4kW AC"},es:{"Velocidad":"20-25 km/h","Autonomía":"80-100 km","Pendiente":"25%","Motor":"4kW AC"},en:{"Speed":"20-25 km/h","Range":"80-100 km","Slope":"25%","Motor":"4kW AC"}}},
  { id:"D", name:"Model D / Modelo D / Modello D", price:11523, tag:"Family",imgKey:"modD",
    desc:{it:"Massimo comfort per famiglie e gruppi.",es:"Máximo confort familiar. Espacio extra con portapalos de golf.",en:"Maximum family comfort. Extra space with golf bag holder."},
    specs:{it:{"Velocità":"20-25 km/h","Autonomia":"80-100 km","Pendenza":"25%","Motore":"4kW AC"},es:{"Velocidad":"20-25 km/h","Autonomía":"80-100 km","Pendiente":"25%","Motor":"4kW AC"},en:{"Speed":"20-25 km/h","Range":"80-100 km","Slope":"25%","Motor":"4kW AC"}}},
];

const SEATS_OPTIONS = [
  {id:"2",it:"2 Posti",es:"2 Plazas",en:"2 Seats",imgKey:"mod2p",descIt:"Compatto e agile",descEs:"Compacto y ágil",descEn:"Compact and agile"},
  {id:"2+2",it:"2+2 Posti",es:"2+2 Plazas",en:"2+2 Seats",imgKey:"mod2p2",descIt:"Con sedile posteriore",descEs:"Con asiento trasero",descEn:"With rear seat"},
  {id:"4",it:"4 Posti",es:"4 Plazas",en:"4 Seats",imgKey:"seat4p",descIt:"Ideale per famiglie",descEs:"Ideal para familias",descEn:"Ideal for families"},
  {id:"4+2",it:"4+2 Posti",es:"4+2 Plazas",en:"4+2 Seats",imgKey:"mod4p2",descIt:"Spazio extra posteriore",descEs:"Espacio extra trasero",descEn:"Extra rear space"},
  {id:"6",it:"6 Posti",es:"6 Plazas",en:"6 Seats",imgKey:null,descIt:"Su richiesta",descEs:"Bajo pedido",descEn:"On request"},
  {id:"8",it:"8 Posti",es:"8 Plazas",en:"8 Seats",imgKey:null,descIt:"Su richiesta",descEs:"Bajo pedido",descEn:"On request"},
  {id:"10",it:"10 Posti",es:"10 Plazas",en:"10 Seats",imgKey:null,descIt:"Su richiesta",descEs:"Bajo pedido",descEn:"On request"},
  {id:"12",it:"12 Posti",es:"12 Plazas",en:"12 Seats",imgKey:null,descIt:"Su richiesta",descEs:"Bajo pedido",descEn:"On request"},
  {id:"other",it:"Altre sedute",es:"Otras plazas",en:"Other Seats",imgKey:null,descIt:"Su richiesta",descEs:"Bajo pedido",descEn:"On request"},
];
const SEAT_PRICE_EXTRA = {
  A: {"2":0, "2+2":225, "4":551, "4+2":1365},
  B: {"2":0, "2+2":243, "4":604, "4+2":1438},
  C: {"2":0, "2+2":213, "4":497, "4+2":1331},
  D: {"2":0, "2+2":219, "4":553, "4+2":1328},
};

const TIRE_PRICE_EXTRA = {
  A: {"offroad-12":0, "offroad-14":205, "grass-10":0, "grass-12":130, "grass-14":210},
  B: {"offroad-12":0, "offroad-14":95, "grass-12":0, "grass-14":96},
  C: {"offroad-12":0, "offroad-14":95, "grass-12":0, "grass-14":96},
  D: {"offroad-12":0, "offroad-14":95, "grass-12":0, "grass-14":96},
};


const RAL_COLORS = [
  {code:"RAL 9010",hex:"#FFFFFF",it:"Bianco puro",es:"Blanco puro",en:"Pure white"},
  {code:"RAL 9001",hex:"#FDF4E3",it:"Bianco crema",es:"Blanco crema",en:"Cream"},
  {code:"RAL 7035",hex:"#D7D7D7",it:"Grigio luce",es:"Gris luminoso",en:"Light grey"},
  {code:"RAL 7001",hex:"#8A9597",it:"Grigio argento",es:"Gris plata",en:"Silver grey"},
  {code:"RAL 7016",hex:"#293133",it:"Grigio antracite",es:"Gris antracita",en:"Anthracite grey"},
  {code:"RAL 9005",hex:"#0A0A0A",it:"Nero intenso",es:"Negro intenso",en:"Jet black"},
  {code:"RAL 3020",hex:"#CC0500",it:"Rosso traffico",es:"Rojo tráfico",en:"Traffic red"},
  {code:"RAL 3000",hex:"#AF2B1E",it:"Rosso fuoco",es:"Rojo vivo",en:"Flame red"},
  {code:"RAL 2009",hex:"#F54021",it:"Arancio traffico",es:"Naranja tráfico",en:"Traffic orange"},
  {code:"RAL 2000",hex:"#ED760E",it:"Arancio giallastro",es:"Naranja amarillento",en:"Yellow orange"},
  {code:"RAL 1003",hex:"#F9A800",it:"Giallo segnale",es:"Amarillo señales",en:"Signal yellow"},
  {code:"RAL 1018",hex:"#F3DA0B",it:"Giallo zinco",es:"Amarillo de zinc",en:"Zinc yellow"},
  {code:"RAL 6001",hex:"#28713E",it:"Verde smeraldo",es:"Verde esmeralda",en:"Emerald green"},
  {code:"RAL 6018",hex:"#57A639",it:"Verde giallastro",es:"Verde amarillento",en:"Yellow green"},
  {code:"RAL 6024",hex:"#008754",it:"Verde traffico",es:"Verde tráfico",en:"Traffic green"},
  {code:"RAL 5002",hex:"#20214F",it:"Blu oltremare",es:"Azul ultramar",en:"Ultramarine blue"},
  {code:"RAL 5017",hex:"#065F8D",it:"Blu traffico",es:"Azul tráfico",en:"Traffic blue"},
  {code:"RAL 5015",hex:"#2271B3",it:"Blu cielo",es:"Azul celeste",en:"Sky blue"},
  {code:"RAL 5024",hex:"#6A93B0",it:"Blu pastello",es:"Azul pastel",en:"Pastel blue"},
  {code:"RAL 4006",hex:"#A03472",it:"Porpora traffico",es:"Púrpura tráfico",en:"Traffic purple"},
  {code:"RAL 8001",hex:"#955F20",it:"Marrone ocra",es:"Pardo ocre",en:"Ochre brown"},
  {code:"RAL 8017",hex:"#45322E",it:"Marrone cioccolato",es:"Marrón chocolate",en:"Chocolate brown"}
];

const SEAT_COLORS = [
  {id:1,hex:"#C8B89A",it:"Beige sabbia",es:"Beige arena",en:"Sand beige"},
  {id:2,hex:"#8B7355",it:"Marrone cammello",es:"Marrón camello",en:"Camel brown"},
  {id:3,hex:"#5C4033",it:"Cioccolato",es:"Chocolate",en:"Chocolate"},
  {id:4,hex:"#1a1a1a",it:"Nero",es:"Negro",en:"Black"},
  {id:5,hex:"#2C3E50",it:"Blu notte",es:"Azul noche",en:"Night blue"},
  {id:6,hex:"#8B0000",it:"Bordeaux",es:"Burdeos",en:"Bordeaux"},
  {id:7,hex:"#808080",it:"Grigio",es:"Gris",en:"Grey"},
  {id:8,hex:"#D2691E",it:"Cognac",es:"Coñac",en:"Cognac"},
  {id:9,hex:"#F5F5DC",it:"Bianco crema",es:"Blanco crema",en:"Cream white"},
  {id:10,hex:"#228B22",it:"Verde bosco",es:"Verde bosque",en:"Forest green"},
  {id:11,hex:"#E74C3C",it:"Rosso sportivo",es:"Rojo deportivo",en:"Sport red"},
  {id:12,hex:"#F39C12",it:"Arancio",es:"Naranja",en:"Orange"},
];

const BATTERIES = [
  {id:"48v150a-litio",it:"48V 150Ah — Batteria Elite al Litio",es:"48V 150Ah — Batería Elite de Litio",en:"48V 150Ah — Elite Lithium Battery",recommended:true},
  {id:"60v150a-litio",it:"60V 150Ah — Batteria Elite al Litio",es:"60V 150Ah — Batería Elite de Litio",en:"60V 150Ah — Elite Lithium Battery",recommended:false},
  {id:"72v120a-litio",it:"72V 120Ah — Batteria Elite al Litio",es:"72V 120Ah — Batería Elite de Litio",en:"72V 120Ah — Elite Lithium Battery",recommended:false},
];

const MOTORS = [
  {id:"3.5kw",it:"3.5 kW",es:"3.5 kW",en:"3.5 kW",descIt:"Efficiente e silenzioso",descEs:"Eficiente y silencioso",descEn:"Efficient and silent"},
  {id:"4kw",it:"4 kW",es:"4 kW",en:"4 kW",descIt:"Equilibrio perfetto",descEs:"Equilibrio perfecto",descEn:"Perfect balance"},
  {id:"5kw",it:"5 kW",es:"5 kW",en:"5 kW",descIt:"Massima potenza",descEs:"Máxima potencia",descEn:"Maximum power"},
  {id:"7.5kw",it:"7.5 kW",es:"7.5 kW",en:"7.5 kW",descIt:"Potenza extra per grandi capacità",descEs:"Potencia extra para gran capacidad",descEn:"Extra power for large capacity"},
];

const SEAT_TYPES = [
  {id:"standard",it:"Sedile Standard",es:"Asiento Estándar",en:"Standard Seat",imgKey:"seat_std",descIt:"Ergonomico e confortevole. Default.",descEs:"Ergonómico y confortable. Por defecto.",descEn:"Ergonomic and comfortable. Default."},
  {id:"sport",it:"Sedile Sport",es:"Asiento Sport",en:"Sport Seat",imgKey:"seat_sport",price:68,descIt:"Pelle nera con cuciture rosse.",descEs:"Cuero negro con costuras rojas.",descEn:"Black leather with red stitching."},
  {id:"premium",it:"Sedile Premium Imbottito",es:"Asiento Premium Acolchado",en:"Premium Padded Seat",imgKey:"seat_prem",price:60,priceA:104,descIt:"Ispessito con cintura integrata.",descEs:"Reforzado con cinturón integrado.",descEn:"Thickened with integrated seatbelt."},
  {id:"premium-headrest",it:"Premium con Poggiatesta",es:"Premium con Reposacabezas",en:"Premium with Headrest",imgKey:"seat_head",price:105,priceA:117,descIt:"Massimo comfort con poggiatesta.",descEs:"Máximo confort con reposacabezas.",descEn:"Maximum comfort with headrests."},
];

const TIRES = [
  {id:"grass-10",it:"Da Erba 10\"",es:"Césped 10\"",en:"Grass 10\"",imgKey:"tire_g10",type:"grass",default:true,descIt:"Standard per campi da golf",descEs:"Estándar para campos de golf",descEn:"Standard for golf courses"},
  {id:"grass-12",it:"Da Erba 12\"",es:"Césped 12\"",en:"Grass 12\"",imgKey:"tire_g12",type:"grass",default:false,descIt:"Maggiore stabilità",descEs:"Mayor estabilidad",descEn:"Greater stability"},
  {id:"grass-14",it:"Da Erba 14\"",es:"Césped 14\"",en:"Grass 14\"",imgKey:"tire_g14",type:"grass",default:false,descIt:"Massima superficie di contatto",descEs:"Máxima superficie de contacto",descEn:"Maximum contact surface"},
  {id:"offroad-12",it:"Off-Road 12\"",es:"Todoterreno 12\"",en:"Off-Road 12\"",imgKey:"tire_or12",type:"offroad",default:false,descIt:"Pneumatico tassellato",descEs:"Neumático con tacos",descEn:"Knobby tire"},
  {id:"offroad-14",it:"Off-Road 14\"",es:"Todoterreno 14\"",en:"Off-Road 14\"",imgKey:"tire_or14",type:"offroad",default:false,descIt:"Tassellato aggressivo premium",descEs:"Taco agresivo premium",descEn:"Premium aggressive knobby"},
];

const STEERING = [
  {id:"standard",it:"Volante Standard",es:"Volante Estándar",en:"Standard Steering Wheel",imgKey:"steer_std",descIt:"Nero classico, incluso in tutti i modelli",descEs:"Negro clásico, incluido en todos los modelos",descEn:"Classic black, included in all models"},
  {id:"sport",it:"Volante Sportivo",es:"Volante Deportivo",en:"Sport Steering Wheel",imgKey:"steer_sp",price:50,descIt:"Carbon fiber con display",descEs:"Fibra de carbono con pantalla",descEn:"Carbon fiber with display",models:["B","C","D"]},
  {id:"carbon",it:"Volante Carbon Fiber",es:"Volante Fibra de Carbono",en:"Carbon Fiber Wheel",imgKey:"steer_cf",price:50,descIt:"Pelle nera con raggi in carbon fiber",descEs:"Cuero negro con radios de fibra de carbono",descEn:"Black leather with carbon fiber spokes",models:["B","C","D"]},
];

const WINDSHIELDS = [
  {id:"standard",it:"Parabrezza Standard",es:"Parabrisas Estándar",en:"Standard Windshield",imgKey:"wind_std",descIt:"Trasparente fisso, classico",descEs:"Transparente fijo, clásico",descEn:"Fixed transparent, classic"},
  {id:"fold-transparent",it:"Pieghevole Trasparente",es:"Plegable Transparente",en:"Folding Transparent",imgKey:"wind_ft",price:15,descIt:"Trasparente apribile",descEs:"Transparente plegable",descEn:"Foldable transparent"},
  {id:"fold-brown",it:"Pieghevole Marrone",es:"Plegable Marrón",en:"Folding Brown",imgKey:"wind_fb",price:68,descIt:"Fumé/bronzo apribile",descEs:"Ahumado/bronce plegable",descEn:"Smoked/bronze foldable"},
  {id:"tempered",it:"Parabrezza Temperato",es:"Parabrisas Templado",en:"Tempered Windshield",imgKey:"wind_tmp",price:68,descIt:"Vetro temperato, massima resistenza",descEs:"Vidrio templado, máxima resistencia",descEn:"Tempered glass, maximum resistance"},
];

const OPTIONAL_ITEMS = [
  {id:"solar",it:"Pannello Solare 500W",es:"Panel Solar 500W",en:"500W Solar Panel",imgKey:"solar",always:true,price:0,descIt:"Ricarica solare integrata. Sempre incluso.",descEs:"Carga solar integrada. Siempre incluido.",descEn:"Integrated solar charging. Always included."},
  {id:"rain-cover",it:"Copertura Anti-Pioggia",es:"Cubierta Antiluvia",en:"Rain Cover",imgKey:"opt_rain",price:180,descIt:"Protezione completa da pioggia e vento.",descEs:"Protección completa contra lluvia y viento.",descEn:"Full protection from rain and wind."},
  {id:"car-cover",it:"Cover di Protezione",es:"Funda de Protección",en:"Protective Cover",imgKey:"opt_cover",price:50,descIt:"Telo protettivo integrale per la sosta.",descEs:"Cubierta protectora integral para estacionar.",descEn:"Full protective cover for parking."},
  {id:"sunshade",it:"Tende Parasole",es:"Cortinas Parasol",en:"Sun Shade Curtains",imgKey:"opt_sun",price:40,descIt:"Tende avvolgibili contro il sole tropicale.",descEs:"Cortinas enrollables contra el sol tropical.",descEn:"Roll-up curtains against tropical sun."},
  {id:"mirror-led",it:"Specchietti con LED",es:"Espejos con LED",en:"LED Mirrors",imgKey:"opt_mirror",price:60,descIt:"Specchietti con indicatori LED integrati.",descEs:"Espejos con indicadores LED integrados.",descEn:"Mirrors with integrated LED indicators."},
  {id:"roof-spots",it:"Faretti LED sul Tetto",es:"Focos LED en Techo",en:"Roof LED Spotlights",imgKey:"opt_spots",price:100,descIt:"4 fari ad alta luminosità per la notte.",descEs:"4 focos de alta luminosidad para la noche.",descEn:"4 high-brightness lights for nighttime."},
  {id:"led-strip",it:"Striscia LED Sottotetto",es:"Tira LED Bajo Techo",en:"Under-Roof LED Strip",imgKey:"opt_led",price:120,descIt:"Illuminazione ambientale in LED blu.",descEs:"Iluminación ambiental en LED azul.",descEn:"Ambient LED blue lighting."},
  {id:"emergency-kit",it:"Kit Luci Emergenza",es:"Kit Luces Emergencia",en:"Emergency Light Kit",imgKey:"opt_emerg",price:140,descIt:"Lampeggianti + sirena professionale.",descEs:"Destelladores + sirena profesional.",descEn:"Flashers + professional siren."},
  {id:"display",it:"Display Touch Screen",es:"Pantalla Táctil",en:"Touch Screen Display",imgKey:"opt_disp",price:150,descIt:"Schermo digitale con dati veicolo.",descEs:"Pantalla digital con datos del vehículo.",descEn:"Digital screen with vehicle data."},
  {id:"stereo",it:"Stereo Bluetooth",es:"Estéreo Bluetooth",en:"Bluetooth Stereo",imgKey:"opt_stereo",price:220,descIt:"Sistema audio 4 altoparlanti con LED.",descEs:"Sistema de audio 4 altavoces con LED.",descEn:"4-speaker audio system with LED."},
  {id:"rear-table",it:"Tavolino Posteriore",es:"Mesa Trasera",en:"Rear Folding Table",imgKey:"opt_table",price:100,descIt:"Tavolino pieghevole posteriore.",descEs:"Mesa plegable trasera.",descEn:"Rear foldable table."},
  {id:"front-light",it:"Faro LED Frontale",es:"Faro LED Frontal",en:"Front LED Light",imgKey:"opt_frtlt",price:60,descIt:"Barra LED frontale aggiuntiva.",descEs:"Barra LED frontal adicional.",descEn:"Additional front LED bar."},
  {id:"rear-lights",it:"Luci Targa + Stop LED",es:"Luces Placa + Stop LED",en:"License + LED Stop Lights",imgKey:"opt_rearlt",price:60,descIt:"Kit luci posteriori LED.",descEs:"Kit de luces traseras LED.",descEn:"Rear LED lights kit."},
  {id:"rear-seat-belt",it:"Sedile con Cintura",es:"Asiento con Cinturón",en:"Seat with Seatbelt",imgKey:"opt_rseat",price:50,descIt:"Sedile posteriore con cintura omologata.",descEs:"Asiento trasero con cinturón homologado.",descEn:"Rear seat with certified seatbelt."},
  {id:"rear-platform",it:"Pianale Ribaltabile",es:"Plataforma Abatible",en:"Folding Platform",imgKey:"opt_rplat",price:110,descIt:"Solo modelli +2. Piattaforma ribaltabile.",descEs:"Solo modelos +2. Plataforma abatible.",descEn:"+2 models only. Folding platform.",noteEn:"+2 models only",noteEs:"Solo modelos +2",noteIt:"Solo modelli +2"},
  {id:"storage-cover",it:"Vano Bagagli",es:"Compartimento Equipaje",en:"Luggage Compartment",imgKey:"opt_storecov",price:160,descIt:"Vano posteriore con copertura.",descEs:"Compartimento trasero con cubierta.",descEn:"Rear compartment with cover."},
  {id:"ball-box",it:"Porta Palline Golf",es:"Portapelotas Golf",en:"Golf Ball Holder",imgKey:"opt_ball",price:120,descIt:"Contenitore specifico per palline golf.",descEs:"Contenedor específico para pelotas de golf.",descEn:"Specific container for golf balls."},
  {id:"front-basket",it:"Cestello Frontale",es:"Cesta Frontal",en:"Front Basket",imgKey:"opt_fbask",price:70,descIt:"Cestello in rete sul cofano anteriore.",descEs:"Cesta de red en el capó delantero.",descEn:"Net basket on front hood."},
  {id:"rear-trunk",it:"Baule Posteriore",es:"Maletero Trasero",en:"Rear Trunk",imgKey:"opt_trunk",price:160,descIt:"Vano chiuso con serratura.",descEs:"Compartimento cerrado con cerradura.",descEn:"Locked rear storage box."},
  {id:"windshield-wiper",it:"Tergicristallo",es:"Limpiaparabrisas",en:"Windshield Wiper",imgKey:"opt_wiper",price:60,descIt:"Tergicristallo per parabrezza temperato.",descEs:"Limpiaparabrisas para parabrisas templado.",descEn:"Wiper for tempered windshield."},
  {id:"side-steps",it:"Pedane in Alluminio",es:"Estribos de Aluminio",en:"Aluminum Steps",imgKey:"opt_steps",price:70,descIt:"Pedane antiscivolo laterali.",descEs:"Estribos antideslizantes laterales.",descEn:"Anti-slip side running boards."},
  {id:"tow-hook",it:"Gancio Traino",es:"Gancho Remolque",en:"Tow Hook",imgKey:"opt_tow",price:170,descIt:"Aggancio a sfera cromato posteriore.",descEs:"Enganche de bola cromado trasero.",descEn:"Chrome rear ball hitch."},
  {id:"water-dispenser",it:"Porta Bottiglie",es:"Portabotella",en:"Bottle Holder",imgKey:"opt_water",price:70,descIt:"Dispenser integrato per bottiglie.",descEs:"Dispensador integrado para botellas.",descEn:"Integrated bottle dispenser."},
  {id:"rear-pedals",it:"Pedane Posteriori",es:"Estribos Traseros",en:"Rear Steps",imgKey:"opt_pedals",price:50,descIt:"Pedane antiscivolo posteriori.",descEs:"Estribos antideslizantes traseros.",descEn:"Rear anti-slip steps."},
  {id:"cargo-bed",it:"Cassone da Lavoro",es:"Caja de Carga",en:"Cargo Bed",imgKey:"opt_cargo",price:110,descIt:"Pianale posteriore con sponde alte.",descEs:"Plataforma trasera con paredes altas.",descEn:"Rear platform with high sides."},
  {id:"rear-platform-open",it:"Pianale con Corrimano",es:"Plataforma con Baranda",en:"Platform with Railing",imgKey:"opt_ropen",price:110,descIt:"Piano carico con corrimano tubolare.",descEs:"Plataforma de carga con barandilla.",descEn:"Load platform with tubular railing."},
  {id:"bull-bar",it:"Bull Bar Frontale",es:"Bull Bar Frontal",en:"Front Bull Bar",imgKey:"opt_bull",price:80,descIt:"Paraurti tubolare rinforzato anteriore.",descEs:"Parachoques tubular reforzado delantero.",descEn:"Reinforced front tubular bumper."},
  {id:"marine-speaker",it:"Speaker Marino LED",es:"Altavoz Marino LED",en:"Marine LED Speaker",imgKey:"opt_speak",price:160,descIt:"Altoparlante impermeabile con LED blu.",descEs:"Altavoz impermeable con LED azul.",descEn:"Waterproof speaker with blue LED."},
  {id:"carbon-dash",it:"Pannello Carbon Fiber",es:"Panel Fibra de Carbono",en:"Carbon Fiber Panel",imgKey:"opt_cdash",price:150,descIt:"Cruscotto carbon fiber con Start/Stop.",descEs:"Salpicadero de fibra de carbono con Start/Stop.",descEn:"Carbon fiber dashboard with Start/Stop.",models:["B","C","D"]},
  {id:"vertical-display",it:"Display Touch Verticale",es:"Pantalla Táctil Vertical",en:"Vertical Touch Display",imgKey:"opt_vdisp",price:300,descIt:"Schermo verticale con velocità e musica.",descEs:"Pantalla vertical con velocidad y música.",descEn:"Vertical screen with speed and music.",models:["B","C","D"]},
];

const STEPS = [
  {it:"Nome",es:"Nombre",en:"Name"},
  {it:"Modello",es:"Modelo",en:"Model"},
  {it:"Colore",es:"Color",en:"Color"},
  {it:"Numero di posti",es:"Plazas",en:"Seats"},
  {it:"Sedile",es:"Asiento",en:"Seat"},
  {it:"Esterni",es:"Externos",en:"Exterior"},
  {it:"Motore",es:"Motor",en:"Engine"},
  {it:"Optional",es:"Opcionales",en:"Options"},
  {it:"Riepilogo",es:"Resumen",en:"Summary"},
];

function Img({k, style={}, eager=false}) {
  if (!IMGS[k]) return null;
  const src = IMGS[k];
  const webpSrc = src.replace(/\.(jpe?g|png)(\?.*)?$/i, ".webp$2");
  return (
    <picture style={{display:"contents"}}>
      {webpSrc !== src && <source srcSet={webpSrc} type="image/webp" />}
      <img
        src={src}
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        style={{objectFit:"contain", ...style}}
      />
    </picture>
  );
}

function GolfCartPreview({bodyColor="#ffffff", seatColor="#C8B89A"}) {
  return (
    <svg viewBox="0 0 320 200" style={{width:"100%",maxWidth:320,filter:"drop-shadow(0 8px 24px rgba(0,0,0,0.6))"}}>
      <ellipse cx="160" cy="52" rx="110" ry="18" fill={bodyColor} opacity="0.9"/>
      <rect x="50" y="52" width="220" height="8" fill={bodyColor} opacity="0.85"/>
      <rect x="62" y="56" width="8" height="60" fill="#333" rx="2"/>
      <rect x="250" y="56" width="8" height="60" fill="#333" rx="2"/>
      <rect x="50" y="105" width="220" height="55" rx="14" fill={bodyColor}/>
      <ellipse cx="80" cy="132" rx="35" ry="22" fill={bodyColor}/>
      <rect x="45" y="118" width="40" height="30" rx="6" fill={bodyColor}/>
      <rect x="42" y="122" width="14" height="8" rx="3" fill="#ffe082"/>
      <rect x="100" y="108" width="40" height="28" rx="6" fill={seatColor}/>
      <rect x="148" y="108" width="40" height="28" rx="6" fill={seatColor}/>
      <rect x="100" y="100" width="38" height="14" rx="4" fill={seatColor} opacity="0.8"/>
      <rect x="148" y="100" width="38" height="14" rx="4" fill={seatColor} opacity="0.8"/>
      <rect x="90" y="72" width="140" height="38" rx="4" fill="rgba(180,220,255,0.18)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5"/>
      <circle cx="90" cy="163" r="22" fill="#222"/><circle cx="90" cy="163" r="14" fill="#555"/><circle cx="90" cy="163" r="6" fill="#888"/>
      <circle cx="230" cy="163" r="22" fill="#222"/><circle cx="230" cy="163" r="14" fill="#555"/><circle cx="230" cy="163" r="6" fill="#888"/>
      <rect x="260" y="118" width="18" height="30" rx="4" fill={bodyColor} opacity="0.85"/>
      <rect x="262" y="128" width="10" height="6" rx="2" fill="#ff1744" opacity="0.9"/>
      <rect x="68" y="152" width="184" height="12" rx="4" fill={bodyColor} opacity="0.6"/>
    </svg>
  );
}




// ── SERVICE CONFIRM v2 — reuses CustomerForm style ──
function ServiceConfirm({serviceNote, goBack, goHome, lang="en"}) {
  const t = (en,es,it) => lang==="ru"?ru(en):lang==="fr"?fr(en):lang==="pl"?pl(en):lang==="es"?es:lang==="it"?it:en;
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const nomeRef = useRef();
  const cognomeRef = useRef();
  const telefonoRef = useRef();
  const emailRef = useRef();
  const indirizzoRef = useRef();
  const consegnaRef = useRef();
  const noteRef = useRef();
  const inp = {width:"100%",background:"#111",border:"1px solid #333",borderRadius:10,padding:"11px 14px",color:"#F5F0E8",fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit"};
  const inpErr = {...inp, border:"1px solid #e05555"};
  const errText = {color:"#e05555",fontSize:11,marginTop:4};
  const validateFields = (nome, telefono, email) => {
    const errs = {};
    if(!nome.trim() || !/^[A-Za-zÀ-ÿ\s]+$/.test(nome.trim())) errs.nome = t("Letters only","Solo letras","Solo lettere");
    const digitCount = (telefono.match(/\d/g)||[]).length;
    if(!telefono.trim().startsWith("+") || digitCount < 11) errs.telefono = t("Must start with + and have at least 11 digits","Debe empezar con + y tener al menos 11 dígitos","Deve iniziare con + e avere almeno 11 cifre");
    if(!email.includes("@")) errs.email = t("Must contain @","Debe contener @","Deve contenere @");
    return errs;
  };
  const gold = {background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",border:"none",padding:"13px 28px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer"};
  const out = {background:"transparent",color:"#C9A84C",border:"1.5px solid #C9A84C",padding:"11px 24px",borderRadius:12,fontSize:13,fontWeight:600,cursor:"pointer"};

  if(sent) return (
    <div style={{textAlign:"center",padding:"60px 20px"}}>
      <div style={{fontSize:56,marginBottom:18}}>✅</div>
      <h2 style={{color:"#C9A84C",fontSize:24,fontWeight:800,marginBottom:12}}>{t("Booking Sent!","¡Reserva Enviada!","Prenotazione Inviata!")}</h2>
      <p style={{color:"#888",fontSize:14,maxWidth:440,margin:"0 auto 24px",lineHeight:1.7}}>
        {t("Our team will contact you within 24 hours.","Le contactaremos en 24 horas.","Ti contatteremo entro 24 ore.")}
      </p>
      <button style={gold} onClick={goHome}>🏠 {t("Home","Inicio","Home")}</button>
    </div>
  );

  const handleSend = async () => {
    if(isSending) return;
    const nome = nomeRef.current?.value || "";
    const cognome = cognomeRef.current?.value || "";
    const telefono = telefonoRef.current?.value || "";
    const email = emailRef.current?.value || "";
    const indirizzo = indirizzoRef.current?.value || "";
    const consegna = consegnaRef.current?.value || "";
    const note = noteRef.current?.value || "";
    if(!nome || !email || !telefono) { alert(t("Please fill Name, Email and Phone","Por favor completa Nombre, Email y Teléfono","Per favore compila Nome, Email e Telefono")); return; }
    const errs = validateFields(nome, telefono, email);
    setFieldErrors(errs);
    if(Object.keys(errs).length > 0) return;

    const msg = [
      "NEW SERVICE BOOKING",
      "=====================================",
      serviceNote,
      "",
      "CUSTOMER INFO:",
      "Name: "+nome+" "+cognome,
      "Phone: "+telefono,
      "Email: "+email,
      "Address: "+indirizzo,
      "Location: "+consegna,
      "Notes: "+note,
    ].join("\n");

    setIsSending(true);
    try {
      await window.emailjs.send("service_f1ysovn","template_e36a3gp",{
        to_email:"info@taaac.solutions",
        subject:"Golf Cart SERVICE - "+nome+" "+cognome,
        message:msg,
        name:nome+" "+cognome,
        from_name:nome+" "+cognome,
        from_email:email,
        email:email,
        phone:telefono,
      },"G_ndpmoIfpB6oi8pP");

      try {
        const confirmTemplates = {
          en: "Hi {name},\n\nWe've received your service request! Our team will contact you within 24 hours.\n\nThank you for choosing TAAAC Solutions.",
          es: "Hola {name},\n\n¡Hemos recibido tu solicitud de asistencia! Nuestro equipo te contactará dentro de 24 horas.\n\nGracias por elegir TAAAC Solutions.",
          it: "Ciao {name},\n\nAbbiamo ricevuto la tua richiesta di assistenza! Il nostro team ti contatterà entro 24 ore.\n\nGrazie per aver scelto TAAAC Solutions.",
          fr: "Bonjour {name},\n\nNous avons bien reçu ta demande d'assistance ! Notre équipe te contactera sous 24 heures.\n\nMerci d'avoir choisi TAAAC Solutions.",
          pl: "Cześć {name},\n\nOtrzymaliśmy Twoje zgłoszenie serwisowe! Nasz zespół skontaktuje się z Tobą w ciągu 24 godzin.\n\nDziękujemy za wybór TAAAC Solutions.",
          ru: "Привет, {name}!\n\nМы получили твой запрос на обслуживание! Наша команда свяжется с тобой в течение 24 часов.\n\nСпасибо, что выбрал TAAAC Solutions.",
        };
        const confirmMsg = (confirmTemplates[lang] || confirmTemplates.en).split("{name}").join(nome);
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
      }

      setSent(true);
    } catch(err) {
      console.error(err);
      alert(t("Error sending. Please try WhatsApp.","Error al enviar. Prueba WhatsApp.","Errore nell'invio. Prova WhatsApp."));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div>
      <h2 style={{fontSize:"clamp(1.4rem,4vw,2rem)",fontWeight:800,color:"#F5F0E8",marginBottom:4}}>
        {t("Book a Service","Reservar un Servicio","Prenota un Servizio")}
      </h2>
      <div style={{color:"#888",fontSize:12,marginBottom:16}}>{t("Fill in your details for the booking","Completa los datos para la reserva","Compila i dati per la prenotazione")}</div>

      <div style={{background:"#161616",border:"1px solid #C9A84C22",borderRadius:12,padding:14,marginBottom:20}}>
        {serviceNote.split("\n").filter(l=>l.startsWith("-")).map((l,i)=>(
          <div key={i} style={{color:gold,fontSize:13,padding:"4px 0"}}>{l}</div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16,marginBottom:20}}>
        <div><div style={{fontSize:11,color:"#888",marginBottom:4}}>{t("Name *","Nombre *","Nome *")}</div><input ref={nomeRef} style={fieldErrors.nome?inpErr:inp} placeholder="Mario"/>{fieldErrors.nome&&<div style={errText}>{fieldErrors.nome}</div>}</div>
        <div><div style={{fontSize:11,color:"#888",marginBottom:4}}>{t("Surname","Apellido","Cognome")}</div><input ref={cognomeRef} style={inp} placeholder="Rossi"/></div>
        <div><div style={{fontSize:11,color:"#888",marginBottom:4}}>{t("Phone *","Teléfono *","Telefono *")}</div><input ref={telefonoRef} defaultValue="+" style={fieldErrors.telefono?inpErr:inp} placeholder="+1 809 000 0000"/>{fieldErrors.telefono&&<div style={errText}>{fieldErrors.telefono}</div>}</div>
        <div><div style={{fontSize:11,color:"#888",marginBottom:4}}>Email *</div><input ref={emailRef} style={fieldErrors.email?inpErr:inp} placeholder="email@example.com"/>{fieldErrors.email&&<div style={errText}>{fieldErrors.email}</div>}</div>
        <div><div style={{fontSize:11,color:"#888",marginBottom:4}}>{t("Address","Dirección","Indirizzo")}</div><input ref={indirizzoRef} style={inp} placeholder="Bayahibe, Dominicus"/></div>
        <div><div style={{fontSize:11,color:"#888",marginBottom:4}}>{t("Delivery location","Lugar de entrega","Luogo consegna")}</div><input ref={consegnaRef} style={inp} placeholder="Hotel, Villa..."/></div>
        <div style={{gridColumn:"1 / -1"}}><div style={{fontSize:11,color:"#888",marginBottom:4}}>{t("Notes","Notas","Note")}</div><textarea ref={noteRef} style={{...inp,minHeight:70,resize:"vertical"}} placeholder="Additional notes..."/></div>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
        <button style={out} onClick={goBack}>← {t("Back","Atrás","Indietro")}</button>
        <button style={{...gold, opacity:isSending?0.6:1, cursor:isSending?"not-allowed":"pointer"}} onClick={handleSend} disabled={isSending}>
          {isSending ? "…" : "📩"} {isSending ? t("Sending...","Enviando...","Invio...") : t("Send","Enviar","Invia")}
        </button>
      </div>
    </div>
  );
}

// ── CUSTOMER FORM COMPONENT (inline) ──
// ── Nuovo percorso d'acquisto · Tappa 2: "Rendilo tuo" (posti, colore, sedili) ──
// Showroom: il golf cart scelto fluttua in alto (resta visibile mentre si scorre) e cambia colore dal vivo
// grazie a una maschera della carrozzeria (multiply). Le opzioni sono oggetti fluttuanti, non pulsanti piatti.
// Prezzi e regole sono quelli del configuratore: stessi dati (SEAT_PRICE_EXTRA, seatTypePrice, totalPrice).
const QC_RATIO = { A: "900 / 878", B: "900 / 874", C: "900 / 935", D: "900 / 860" };
const QC_CSS = `
.qc{min-height:100vh;background:radial-gradient(120% 60% at 50% 0%,#1b1810 0%,#0b0b0b 55%,#080808 100%);color:#F5F0E8;padding-bottom:24px;overflow-x:clip;}
.qc-top{display:flex;align-items:center;justify-content:space-between;padding:10px 16px 0;}
.qc-back{background:none;border:none;color:#C9A84C;font-size:14px;font-weight:600;cursor:pointer;padding:8px 4px;}
.qc-step{color:#8d887f;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;}
.qc-stage{position:sticky;top:0;z-index:5;padding:4px 0 10px;
  background:#0b0b0b;}
.qc-stage::after{content:"";position:absolute;left:0;right:0;top:100%;height:22px;background:linear-gradient(180deg,#0b0b0b,rgba(11,11,11,0));pointer-events:none;}
.qc-title{text-align:center;font-size:12px;letter-spacing:3px;color:#C9A84C;text-transform:uppercase;margin:0 0 2px;font-weight:700;}
.qc-name{text-align:center;font-size:24px;font-weight:800;margin:0;}
.qc-scene{position:relative;height:min(46vw,230px);display:flex;align-items:flex-end;justify-content:center;margin-top:4px;}
.qc-glow{position:absolute;left:50%;top:48%;width:70%;height:76%;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(201,168,76,.20),rgba(201,168,76,0) 72%);}
.qc-cart{position:relative;z-index:1;height:94%;animation:qcFloat 4.2s ease-in-out infinite;filter:drop-shadow(0 16px 16px rgba(0,0,0,.55));}
.qc-cart img{display:block;width:100%;height:100%;}
.qc-paint{position:absolute;inset:0;mix-blend-mode:multiply;transition:background-color .5s ease;
  -webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;}
.qc-shadow{position:absolute;bottom:0;left:50%;width:52%;height:12px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.8),rgba(0,0,0,0));animation:qcShadow 4.2s ease-in-out infinite;}
@keyframes qcFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes qcShadow{0%,100%{transform:translateX(-50%) scaleX(1);opacity:.9}50%{transform:translateX(-50%) scaleX(.84);opacity:.55}}
@keyframes qcBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.qc-sec{margin:18px 0 0;}
.qc-h{display:flex;justify-content:space-between;align-items:baseline;padding:0 18px;margin-bottom:6px;}
.qc-h b{font-size:15px;font-weight:700;letter-spacing:.3px;}
.qc-h span{color:#C9A84C;font-size:13px;font-weight:600;}
.qc-row{display:flex;gap:16px;align-items:flex-start;overflow-x:auto;scroll-snap-type:x proximity;padding:14px 18px 16px;scrollbar-width:none;-webkit-overflow-scrolling:touch;}
.qc-row::-webkit-scrollbar{display:none}
.qc-row.fit{gap:10px;justify-content:center;}
.qc-row.fit .qc-pod{flex:1 1 0;min-width:0;max-width:140px;}
.qc-row.fit .qc-objwrap{width:100%;box-sizing:border-box;}
.qc-row.fit .qc-obj{width:100%;height:auto;aspect-ratio:132/104;}
.qc-pod{flex:0 0 auto;scroll-snap-align:center;background:none;border:none;color:inherit;cursor:pointer;padding:0;display:flex;flex-direction:column;align-items:center;gap:8px;
  transition:transform .35s cubic-bezier(.2,.8,.2,1);}
.qc-pod .qc-lbl{font-size:12.5px;font-weight:600;color:#cfc9bd;max-width:132px;line-height:1.3;text-align:center;}
.qc-pod .qc-pr{font-size:11.5px;color:#8d887f;}
.qc-pod.on{transform:translateY(-6px);}
.qc-pod.on .qc-lbl{color:#E2C07A}
/* sfere di colore: vernice lucida */
.qc-orb{width:46px;height:46px;border-radius:50%;position:relative;animation:qcBob 3.6s ease-in-out infinite;
  box-shadow:0 10px 16px rgba(0,0,0,.6), inset 0 -7px 12px rgba(0,0,0,.38), inset 0 3px 6px rgba(255,255,255,.18);}
.qc-orb:before{content:"";position:absolute;left:18%;top:12%;width:42%;height:30%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.85),rgba(255,255,255,0));}
.qc-pod.on .qc-orb{outline:2px solid #2ECC71;outline-offset:5px;box-shadow:0 0 16px rgba(46,204,113,.45),0 10px 16px rgba(0,0,0,.6), inset 0 -7px 12px rgba(0,0,0,.38);}
.qc-orb.sm{width:36px;height:36px}
/* colori: righe da 7, tutti visibili senza scorrere */
.qc-grid7{display:grid;grid-template-columns:repeat(7,1fr);gap:14px 6px;padding:14px 14px 10px;justify-items:center;max-width:460px;margin:0 auto;}
.qc-grid7 .qc-pod{gap:0}
.qc-colmore{display:flex;flex-direction:column;align-items:center;gap:0;margin:2px auto 0;background:none;border:none;color:#C9A84C;cursor:pointer;font-family:inherit;font-size:12px;font-weight:700;letter-spacing:.4px;padding:4px 12px;}
.qc-colmore svg{transition:transform .35s ease;animation:qcNudge 2.4s ease-in-out infinite;}
.qc-colmore.open svg{transform:rotate(180deg);animation:none;}
@keyframes qcNudge{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
.qc-grid7 .qc-orb{width:min(38px,calc((100vw - 64px) / 7));height:min(38px,calc((100vw - 64px) / 7));}
.qc-grid7 .qc-pod.on{transform:translateY(-4px);}
.qc-grid7 .qc-pod.on .qc-orb{outline-offset:3px;}
.qc-grid6{display:grid;grid-template-columns:repeat(6,1fr);gap:14px 6px;padding:14px 14px 10px;justify-items:center;max-width:420px;margin:0 auto;}
.qc-grid6 .qc-pod{gap:0}
.qc-grid6 .qc-orb{width:min(36px,calc((100vw - 64px) / 6));height:min(36px,calc((100vw - 64px) / 6));}
.qc-grid6 .qc-pod.on{transform:translateY(-4px);}
.qc-grid6 .qc-pod.on .qc-orb{outline-offset:3px;}
/* posti: sagome viste dall'alto */
.qc-seat{width:78px;height:96px;border-radius:18px;display:flex;align-items:center;justify-content:center;
  background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.01));border:1px solid rgba(201,168,76,.18);
  box-shadow:0 12px 22px rgba(0,0,0,.45);backdrop-filter:blur(4px);transition:border-color .3s, box-shadow .3s;}
.qc-pod.on .qc-seat{border-color:#C9A84C;box-shadow:0 0 22px rgba(201,168,76,.32),0 12px 22px rgba(0,0,0,.45);}
/* sedili: oggetti che emergono dal buio */
.qc-obj{width:132px;height:104px;position:relative;animation:qcBob 4s ease-in-out infinite;}
.qc-obj img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 12px 10px rgba(0,0,0,.6));}
.qc-ring{position:absolute;inset:6px;border-radius:50%;border:1px solid transparent;pointer-events:none;}
/* colore sedile: tinge solo schienale e seduta del Sedile Standard (maschera ricavata dalla foto) */
.qc-seatpaint{position:absolute;inset:0;mix-blend-mode:multiply;pointer-events:none;transition:background-color .5s ease;
  -webkit-mask-size:contain;mask-size:contain;-webkit-mask-position:center;mask-position:center;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;}
.qc-seatneutral{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;}
.qc-pod.on .qc-objwrap{border-radius:20px;box-shadow:0 0 0 2px #2ECC71,0 0 14px rgba(46,204,113,.35);}
.qc-objwrap{padding:4px;border-radius:20px;}
.qc-more{flex:0 0 auto;align-self:center;display:flex;flex-direction:column;align-items:center;gap:8px;background:none;border:none;cursor:pointer;color:#C9A84C;font-size:12.5px;font-weight:700;padding:6px 4px;}
.qc-more-ic{width:44px;height:44px;border-radius:50%;border:1px solid rgba(201,168,76,.45);display:flex;align-items:center;justify-content:center;font-size:22px;line-height:1;background:rgba(201,168,76,.06);}
.qc-note{color:#8d887f;font-size:12px;padding:0 18px;line-height:1.5;}
.qc-bar{position:relative;margin:28px 10px 0;z-index:1;display:flex;align-items:center;gap:12px;padding:12px;border-radius:20px;
  background:rgba(20,18,14,.72);border:1px solid rgba(201,168,76,.28);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 14px 40px rgba(0,0,0,.6);}
.qc-tot{flex:1;min-width:0;text-align:center}
.qc-prev{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:1px solid rgba(201,168,76,.4);border-radius:14px;color:#C9A84C;font-size:18px;font-weight:700;padding:8px 12px;cursor:pointer;font-family:inherit;line-height:1;}
.qc-prev span{font-size:11px;letter-spacing:.3px;}
.qc-tot small{display:block;color:#8d887f;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;}
.qc-tot b{font-size:22px;color:#E2C07A;font-variant-numeric:tabular-nums;}
.qc-next{border:none;border-radius:14px;padding:14px 20px;font-size:15px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#C9A84C,#E2C07A);color:#000;white-space:nowrap;}
@media (min-width:900px){
  .qc-inner{max-width:760px;margin:0 auto}
  .qc-scene{height:300px}
  .qc-bar{margin:28px auto 0;width:min(720px,92vw);box-sizing:border-box;}
  .qc-row{flex-wrap:wrap;justify-content:center;overflow:visible}
}
/* libro dei posti (Modello A): si sfoglia col dito */
.sb{position:relative;margin:2px auto 0;width:min(80vw,390px);touch-action:pan-y;user-select:none;-webkit-user-select:none;}
.sb-scene{position:relative;aspect-ratio:900 / 760;perspective:1300px;}
.sb-float{position:absolute;inset:0;animation:qcFloat 4.2s ease-in-out infinite;filter:drop-shadow(0 16px 16px rgba(0,0,0,.55));}
.sb-page{position:absolute;inset:0;transform-style:preserve-3d;backface-visibility:hidden;-webkit-backface-visibility:hidden;will-change:transform,opacity;}
.sb-page img{display:block;width:100%;height:100%;-webkit-user-drag:none;pointer-events:none;}
.sb-page .qc-paint{pointer-events:none}
.sb-in-next{animation:sbInNext .55s cubic-bezier(.2,.8,.2,1) both}
.sb-in-prev{animation:sbInPrev .55s cubic-bezier(.2,.8,.2,1) both}
.sb-out-next{transform-origin:12% 50%;animation:sbOutNext .55s cubic-bezier(.4,.1,.3,1) forwards}
.sb-out-prev{transform-origin:88% 50%;animation:sbOutPrev .55s cubic-bezier(.4,.1,.3,1) forwards}
@keyframes sbOutNext{from{transform:rotateY(var(--a0,0deg));opacity:1}70%{opacity:.6}to{transform:rotateY(-110deg);opacity:0}}
@keyframes sbOutPrev{from{transform:rotateY(var(--a0,0deg));opacity:1}70%{opacity:.6}to{transform:rotateY(110deg);opacity:0}}
@keyframes sbInNext{from{transform:translateX(9%) scale(.9);opacity:0}to{transform:none;opacity:1}}
@keyframes sbInPrev{from{transform:translateX(-9%) scale(.9);opacity:0}to{transform:none;opacity:1}}
.sb-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:34px;height:34px;border-radius:50%;border:1px solid rgba(201,168,76,.35);
  background:rgba(20,18,14,.55);color:#E2C07A;font-size:18px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);}
.sb-arrow:disabled{opacity:.18;cursor:default}
.sb-arrow.l{left:-30px}.sb-arrow.r{right:-30px}
.sb-cap{text-align:center;margin-top:4px;min-height:40px;}
.sb-cap b{display:block;font-size:17px;font-weight:800;letter-spacing:.3px;}
.sb-cap span{font-size:12.5px;color:#C9A84C;font-weight:600;}
.sb-dots{display:flex;justify-content:center;gap:6px;margin-top:6px;}
.sb-dots i{width:6px;height:6px;border-radius:3px;background:#3a352a;transition:all .3s ease;}
.sb-dots i.on{width:18px;background:linear-gradient(90deg,#C9A84C,#E2C07A);}
.sb-hint{text-align:center;font-size:11px;color:#8d887f;letter-spacing:1.5px;text-transform:uppercase;margin-top:6px;animation:sbHint 2.4s ease-in-out infinite;}
@keyframes sbHint{0%,100%{opacity:.45}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.qc-cart,.qc-shadow,.qc-orb,.qc-obj,.sb-float,.sb-hint{animation:none}.sb-in-next,.sb-in-prev,.sb-out-next,.sb-out-prev{animation-duration:.01s}}
`;

// Modello A: le 10 configurazioni posti, nell'ordine in cui si sfogliano.
// ── TAAAC CARE: componente della pagina Manutenzione (dati in ./careData) ──
const CARE_CSS = `
.tc{--g:#C9A84C;--gl:#E2C07A;--w:#F5F0E8;--m:#a8a8a8}
.tc-sub{font-size:clamp(1.15rem,3vw,1.5rem);font-weight:700;color:var(--w);margin:0 0 10px;line-height:1.3}
.tc-intro{color:var(--m);font-size:14.5px;line-height:1.7;max-width:660px;margin:0 0 18px}
.tc-hl{display:inline-flex;gap:10px;align-items:flex-start;background:linear-gradient(135deg,#C9A84C1f,#C9A84C08);border:1px solid #C9A84C55;border-radius:12px;padding:12px 16px;color:var(--gl);font-weight:600;font-size:14px;line-height:1.5;margin-bottom:34px;max-width:660px}
.tc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:stretch}
.tc-card{position:relative;display:flex;flex-direction:column;background:#161616;border:1.5px solid #222;border-radius:18px;padding:26px 22px 22px;opacity:0;animation:tcUp .6s cubic-bezier(.2,.8,.2,1) forwards;transition:transform .25s,border-color .25s,box-shadow .25s}
.tc-card:nth-child(2){animation-delay:.08s}.tc-card:nth-child(3){animation-delay:.16s}
.tc-card:hover{transform:translateY(-4px);border-color:#C9A84C66;box-shadow:0 16px 36px rgba(0,0,0,.45)}
.tc-card.pr{background:linear-gradient(165deg,#2a2418 0%,#171511 55%,#141310 100%);border-color:var(--g);box-shadow:0 0 0 1px #C9A84C55,0 18px 40px rgba(0,0,0,.5),0 0 34px rgba(201,168,76,.14)}
.tc-badge{position:absolute;top:-12px;left:22px;background:linear-gradient(135deg,#C9A84C,#E2C07A);color:#000;font-size:10.5px;font-weight:800;letter-spacing:1.4px;padding:5px 12px;border-radius:20px;text-transform:uppercase}
.tc-nm{color:var(--g);font-weight:800;font-size:14px;letter-spacing:1.6px;text-transform:uppercase;margin-bottom:12px}
.tc-pr{display:flex;align-items:baseline;gap:6px;margin-bottom:12px}
.tc-pr b{color:var(--w);font-size:42px;font-weight:900;line-height:1;letter-spacing:-1px}
.tc-pr span{color:var(--m);font-size:14px}
.tc-card .tc-hd{min-height:2.6em}
.tc-hd{color:var(--w);font-size:19px;font-weight:800;line-height:1.3;margin:0 0 10px}
.tc-concept{margin-top:14px;border-left:3px solid var(--g);padding:4px 0 4px 12px;color:var(--gl);font-weight:700;font-size:14px;line-height:1.5}
.tc-sh{color:var(--w);font-size:15px;font-weight:800;margin:6px 0 2px;padding-bottom:8px;border-bottom:1px solid #222}
.tc-ck.x{background:#e0555514;border-color:#e0555555}
.tc-fm{display:grid;grid-template-columns:1fr 1.15fr;gap:12px;margin-top:14px}
.tc-f{position:relative;border:1px solid #2a2a2a;border-radius:14px;padding:16px;background:#181818}
.tc-f.best{border-color:var(--g);background:linear-gradient(135deg,#C9A84C1f,#C9A84C08);box-shadow:0 0 22px rgba(201,168,76,.12)}
.tc-f-tag{position:absolute;top:-10px;right:12px;background:#5fbf6e;color:#06210c;font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;padding:3px 9px;border-radius:12px}
.tc-f-k{color:var(--g);font-size:11px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase}
.tc-f .tc-pr b{font-size:32px}
.tc-f-s{color:var(--m);font-size:12.5px;margin-top:6px}
.tc-f-s s{color:#e05555}
.tc-f-n{color:var(--m);font-size:12.5px;line-height:1.55;margin:12px 0 0}
.tc-cmpbox{margin:22px 0 4px;border:1px solid #2a2a2a;border-radius:14px;padding:16px;background:#111}
.tc-cmpbox-h{color:var(--w);font-weight:800;font-size:14.5px;margin-bottom:12px}
.tc-cmpbox-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tc-sm{min-height:46px;font-size:12px;letter-spacing:.6px;padding:10px 10px}
.tc-linkb{display:block;margin:12px auto 0;background:none;border:none;color:var(--gl);font-weight:800;font-size:13px;letter-spacing:.8px;text-transform:uppercase;cursor:pointer;padding:10px;font-family:inherit;text-decoration:underline;text-underline-offset:4px}
.tc-desc{color:var(--m);font-size:14px;line-height:1.6;margin:0 0 18px}
.tc-ul{list-style:none;padding:0;margin:0 0 22px;display:flex;flex-direction:column;gap:10px;flex:1}
.tc-ul li{display:flex;gap:10px;align-items:flex-start;color:var(--w);font-size:14px;line-height:1.45}
.tc-ck{flex:0 0 auto;width:20px;height:20px;border-radius:50%;background:#C9A84C22;border:1px solid #C9A84C66;display:flex;align-items:center;justify-content:center;margin-top:1px}
.tc-btn{display:block;width:100%;box-sizing:border-box;min-height:50px;border-radius:12px;font-size:13.5px;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;cursor:pointer;text-align:center;text-decoration:none;padding:14px 16px;transition:filter .2s,transform .15s,background .2s;font-family:inherit}
.tc-btn:active{transform:scale(.98)}
.tc-out{background:transparent;color:var(--g);border:1.5px solid var(--g)}
.tc-out:hover{background:#C9A84C14}
.tc-gold{background:linear-gradient(135deg,#C9A84C,#E2C07A);color:#000;border:none}
.tc-gold:hover{filter:brightness(1.07)}
.tc-cmpw{text-align:center;margin:28px 0 8px}
.tc-cmpb{display:inline-flex;align-items:center;gap:10px;width:auto;padding:14px 26px}
.tc-cmpb svg{transition:transform .3s}.tc-cmpb.on svg{transform:rotate(180deg)}
.tc-tw{margin-top:18px;border:1px solid #2a2a2a;border-radius:16px;overflow:hidden;background:#121212;animation:tcFade .35s ease}
.tc-t{width:100%;border-collapse:collapse;table-layout:fixed;font-size:13.5px}
.tc-t th,.tc-t td{padding:11px 8px;border-bottom:1px solid #1f1f1f;text-align:center;vertical-align:middle}
.tc-t th:first-child,.tc-t td:first-child{text-align:left;padding-left:16px;color:var(--w);width:52%}
.tc-t thead th{background:#181818;color:var(--g);font-size:12px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;position:sticky;top:0}
.tc-t thead th.pr,.tc-t td.pr{background:#C9A84C10}
.tc-t thead th.pr{color:var(--gl)}
.tc-t tr.price td{font-weight:900;color:var(--w);font-size:15px}
.tc-t .tc-ck{width:22px;height:22px}
.tc-t tr.grp td{background:#0f0f0f;color:var(--g);font-size:10.5px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;text-align:left;padding:9px 16px}
.tc-no{color:#555;font-weight:700}
.tc-note{color:var(--gl);font-size:13px;font-weight:600;padding:12px 16px;text-align:center;background:#C9A84C0d}
.tc-cp{display:grid;grid-template-columns:1.3fr 1fr;gap:0;margin:22px 0 0;border-radius:20px;overflow:hidden;border:1.5px solid var(--g);background:#141310;box-shadow:0 0 0 1px #C9A84C55,0 18px 40px rgba(0,0,0,.5),0 0 34px rgba(201,168,76,.14)}
.tc-cp-img{position:relative;min-height:340px;background:#111}
.tc-cp-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:42% 60%}
.tc-cp-img:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,19,16,0) 78%,rgba(20,19,16,.9) 100%)}
.tc-cp-tx{padding:34px 32px}
.tc-cp-k{color:var(--g);font-size:10.5px;font-weight:800;letter-spacing:2.4px;text-transform:uppercase;margin-bottom:10px}
.tc-cp-h{color:var(--w);font-size:clamp(1.25rem,2.8vw,1.75rem);font-weight:900;line-height:1.2;margin:0 0 16px;text-transform:uppercase}
.tc-cp-tx p{color:var(--m);font-size:14.5px;line-height:1.7;margin:0 0 12px}
.tc-cp-q{border-left:3px solid var(--g);padding:6px 0 6px 14px;margin:18px 0 22px;color:var(--gl);font-weight:700;font-size:15.5px;line-height:1.5}
.tc-terms{margin-top:36px;border-top:1px solid #222;padding-top:6px}
.tc-terms-b{background:none;border:none;color:var(--m);font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;padding:12px 0;font-family:inherit}
.tc-terms-b svg{transition:transform .3s}.tc-terms-b.on svg{transform:rotate(180deg)}
.tc-terms-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;padding:6px 0 10px;animation:tcFade .3s ease}
.tc-terms-c{background:#141414;border:1px solid #222;border-radius:14px;padding:16px 18px}
.tc-terms-c h4{color:var(--g);font-size:12.5px;font-weight:700;margin:0 0 8px}
.tc-terms-c ul{margin:0;padding-left:16px;color:var(--m);font-size:12.5px;line-height:1.7}
.tc-ov{position:fixed;inset:0;z-index:800;background:rgba(0,0,0,.78);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px;animation:tcFade .25s ease}
.tc-md{position:relative;width:100%;max-width:560px;max-height:calc(100vh - 40px);max-height:calc(100dvh - 40px);overflow-y:auto;overscroll-behavior:contain;background:#141414;border:1.5px solid #2a2a2a;border-radius:20px;box-shadow:0 30px 80px rgba(0,0,0,.7);animation:tcPop .32s cubic-bezier(.2,.8,.2,1)}
.tc-md.pr{border-color:var(--g)}
.tc-mh{padding:26px 24px 18px;border-bottom:1px solid #222;background:linear-gradient(165deg,#1d1b16,#141414)}
.tc-md.pr .tc-mh{background:linear-gradient(165deg,#2a2418,#141310)}
.tc-x{position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:50%;border:1px solid #333;background:#0f0f0fcc;color:var(--w);cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2}
.tc-mb{padding:18px 24px 6px}
.tc-gh{color:var(--g);font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;margin:14px 0 10px}
.tc-gh.off{color:#666}
.tc-li{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45;color:var(--w);padding:6px 0}
.tc-li.off{color:#5f5f5f}
.tc-promo-r{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px}
.tc-promo-r b{color:#5fbf6e;font-size:32px;font-weight:900;line-height:1}
.tc-promo-r span{color:var(--m);font-size:12.5px}
.tc-save{display:inline-block;margin-top:10px;background:#5fbf6e1f;color:#7fd68c;border:1px solid #5fbf6e55;border-radius:8px;padding:5px 10px;font-size:12.5px;font-weight:700}
.tc-mf{position:sticky;bottom:0;padding:14px 24px 20px;background:linear-gradient(180deg,rgba(20,20,20,0),#141414 30%)}
@keyframes tcUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@keyframes tcFade{from{opacity:0}to{opacity:1}}
@keyframes tcPop{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
@media (max-width:860px){
  .tc-grid{grid-template-columns:1fr;gap:22px}
  .tc-desc{min-height:0}
  .tc-cp{grid-template-columns:1fr}
  .tc-cp-img{min-height:0;aspect-ratio:1000/747}
  .tc-cp-img:after{background:linear-gradient(180deg,rgba(20,19,16,0) 88%,rgba(20,19,16,.9) 100%)}
  .tc-cp-tx{padding:22px 20px 24px}
}
@media (max-width:560px){
  .tc-card{padding:24px 18px 18px}
  .tc-pr b{font-size:38px}
  .tc-cmpb{width:100%;justify-content:center}
  .tc-t{font-size:14px}
  .tc-t th,.tc-t td{padding:13px 2px;line-height:1.35}
  .tc-t th:first-child,.tc-t td:first-child{padding-left:12px;padding-right:6px;width:55%}
  .tc-t thead th{font-size:11.5px;letter-spacing:.2px;line-height:1.2;padding-top:12px;padding-bottom:12px}
  .tc-t tr.price td{font-size:15px}
  .tc-t .tc-ck{width:24px;height:24px}
  .tc-fm{grid-template-columns:1fr;gap:16px}
  .tc-cmpbox-g{grid-template-columns:1fr}
  .tc-card .tc-hd{min-height:0}
  .tc-ov{padding:0;align-items:flex-end}
  .tc-md{max-width:none;max-height:92vh;max-height:92dvh;border-radius:20px 20px 0 0;border-bottom:none}
  .tc-mh{padding:24px 18px 16px}
  .tc-mb{padding:14px 18px 4px}
  .tc-mf{padding:12px 18px calc(16px + env(safe-area-inset-bottom))}
}
@media (prefers-reduced-motion:reduce){.tc-card,.tc-tw,.tc-ov,.tc-md,.tc-terms-g{animation:none;opacity:1}.tc-card{transition:none}}
`;

function CareCheck({ off }) {
  return off
    ? <span className="tc-ck x"><svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M1 1l7 7M8 1 1 8" stroke="#e05555" strokeWidth="1.7" strokeLinecap="round"/></svg></span>
    : <span className="tc-ck"><svg width="11" height="9" viewBox="0 0 11 9" fill="none"><path d="M1 4.6 4 7.5 10 1.3" stroke="#E2C07A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span>;
}
function CareChevron() {
  return <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function TaaacCarePlans({ t6 }) {
  const tr = (a) => t6(a[0], a[1], a[2], a[3], a[4], a[5]);
  const [open, setOpen] = useState(null);
  const [cmp, setCmp] = useState(false);
  const [terms, setTerms] = useState(false);
  const closeRef = useRef(null);
  const modalRef = useRef(null);
  const tableRef = useRef(null);
  const plan = CARE_PLANS.find(p => p.id === open);
  useEffect(() => {
    if (!open) return undefined;
    if (modalRef.current) modalRef.current.scrollTop = 0;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", onKey);
    if (closeRef.current) closeRef.current.focus();
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);
  const premiumLbl = t6("Premium plan","Plan premium","Piano premium","Formule premium","Plan premium","Премиум-план");
  const perYear = t6("/ year","/ año","/ anno","/ an","/ rok","/ год");
  const discover = t6("Learn more","Descubre más","Scopri di più","En savoir plus","Dowiedz się więcej","Подробнее");
  const openPlan = (id, source) => { setOpen(id); track("care_plan_view", { plan: id, source }); };
  const goCompareAll = () => {
    track("care_compare_all", { from_plan: open });
    setOpen(null); setCmp(true);
    setTimeout(() => { if (tableRef.current) tableRef.current.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
  };
  const groups = [
    t6("Included in all plans","Incluido en todos los planes","Inclusi in tutti i piani","Inclus dans toutes les formules","W każdym planie","Входит во все планы"),
    t6("Care and Care Plus benefits","Ventajas Care y Care Plus","Vantaggi Care e Care Plus","Avantages Care et Care Plus","Korzyści Care i Care Plus","Преимущества Care и Care Plus"),
    t6("Exclusive Care Plus benefits","Ventajas exclusivas Care Plus","Vantaggi esclusivi Care Plus","Avantages exclusifs Care Plus","Wyłączne korzyści Care Plus","Эксклюзивные преимущества Care Plus"),
  ];
  const maxSave = Math.max(...CARE_PLANS.map(p => p.price * 3 - p.promo3));
  const saveUpTo = t6("Save up to $" + maxSave + " by choosing the 3-year plan.","Ahorra hasta $" + maxSave + " eligiendo el plan de 3 años.","Risparmia fino a $" + maxSave + " scegliendo il piano triennale.","Économisez jusqu'à $" + maxSave + " en choisissant la formule 3 ans.","Oszczędź do $" + maxSave + ", wybierając plan 3-letni.","Сэкономьте до $" + maxSave + ", выбрав трёхлетний план.");
  return (
    <div className="tc">
      <style>{CARE_CSS}</style>
      <h2 className="tc-sub">{t6("Peace of mind, with your golf cart always under control.","La tranquilidad de tener siempre tu golf cart bajo control.","La tranquillità di avere sempre il tuo golf cart sotto controllo.","La tranquillité d'avoir toujours votre golf cart sous contrôle.","Spokój ducha dzięki stałej kontroli nad Twoim golf cartem.","Спокойствие: ваш гольф-кар всегда под контролем.")}</h2>
      <div className="tc-hl"><CareCheck/><span>{t6("The same quality of maintenance for everyone. More exclusive benefits with the higher plans.","La misma calidad de mantenimiento para todos. Más ventajas exclusivas con los planes superiores.","La stessa qualità di manutenzione per tutti. Più vantaggi esclusivi con i piani superiori.","La même qualité d'entretien pour tous. Plus d'avantages exclusifs avec les formules supérieures.","Ta sama jakość obsługi dla wszystkich. Więcej wyjątkowych korzyści w wyższych planach.","Одинаковое качество обслуживания для всех. Больше эксклюзивных преимуществ в старших планах.")}</span></div>

      <div className="tc-grid">
        {CARE_PLANS.map(p => (
          <div key={p.id} className={"tc-card" + (p.premium ? " pr" : "")}>
            {p.premium && <div className="tc-badge">{premiumLbl}</div>}
            <div className="tc-nm">{p.name}</div>
            <h3 className="tc-hd">{tr(p.headline)}</h3>
            <p className="tc-desc">{tr(p.desc)}</p>
            <ul className="tc-ul">{p.perks.map((k, i) => <li key={i}><CareCheck/><span>{tr(k)}</span></li>)}</ul>
            <button type="button" className={"tc-btn " + (p.premium ? "tc-gold" : "tc-out")} onClick={() => openPlan(p.id, "card")}>{discover}</button>
          </div>
        ))}
      </div>

      <div className="tc-cp">
        <div className="tc-cp-img"><img src="/images/taaac-care-residence.webp" alt={t6("TAAAC golf cart in a tropical residence in Bayahibe","Golf cart TAAAC en un residencial tropical en Bayahibe","Golf cart TAAAC in un residence tropicale a Bayahibe","Golf cart TAAAC dans une résidence tropicale à Bayahibe","Golf cart TAAAC na tropikalnym osiedlu w Bayahibe","Гольф-кар TAAAC в тропической резиденции в Bayahibe")} loading="lazy" decoding="async"/></div>
        <div className="tc-cp-tx">
          <div className="tc-cp-k">{t6("Included in TAAAC Care Plus","Incluido en TAAAC Care Plus","Incluso in TAAAC Care Plus","Inclus dans TAAAC Care Plus","W pakiecie TAAAC Care Plus","Входит в TAAAC Care Plus")}</div>
          <h3 className="tc-cp-h">{t6("Your golf cart stops. Your service keeps going.","Tu golf cart se detiene. Tu servicio continúa.","Il tuo golf cart si ferma. Il tuo servizio continua.","Votre golf cart s'arrête. Votre service continue.","Twój golf cart staje. Twoja usługa trwa dalej.","Ваш гольф-кар остановился. Ваш сервис продолжается.")}</h3>
          <p>{t6("Imagine renting out your apartment with a golf cart included.","Imagina que alquilas tu apartamento con un golf cart incluido.","Immagina di affittare il tuo appartamento con un golf cart incluso.","Imaginez que vous louez votre appartement avec un golf cart inclus.","Wyobraź sobie, że wynajmujesz mieszkanie z golf cartem w pakiecie.","Представьте, что вы сдаёте квартиру вместе с гольф-каром.")}</p>
          <p>{t6("During your guests' stay, the vehicle has a technical problem and needs a repair.","Durante la estancia de tus huéspedes, el vehículo presenta un problema técnico y necesita una reparación.","Durante il soggiorno dei tuoi ospiti, il veicolo presenta un problema tecnico e necessita di una riparazione.","Pendant le séjour de vos hôtes, le véhicule présente un problème technique et doit être réparé.","W trakcie pobytu Twoich gości pojazd ma usterkę i wymaga naprawy.","Во время пребывания ваших гостей у транспортного средства возникает техническая неисправность, и ему нужен ремонт.")}</p>
          <p>{t6("With TAAAC Care Plus you can request a courtesy golf cart for the duration of the repair, subject to availability and the service conditions.","Con TAAAC Care Plus puedes solicitar un golf cart de cortesía durante el período de reparación, según disponibilidad y las condiciones del servicio.","Con TAAAC Care Plus puoi richiedere un golf cart di cortesia durante il periodo di riparazione, secondo disponibilità e condizioni del servizio.","Avec TAAAC Care Plus, vous pouvez demander un golf cart de courtoisie pendant la durée de la réparation, selon disponibilité et les conditions du service.","Z TAAAC Care Plus możesz poprosić o zastępczy golf cart na czas naprawy, w zależności od dostępności i warunków usługi.","С TAAAC Care Plus вы можете запросить подменный гольф-кар на время ремонта — при наличии и согласно условиям услуги.")}</p>
          <p>{t6("Your guests keep enjoying their holiday, while you protect the quality of your service and your business.","Tus huéspedes siguen disfrutando de sus vacaciones, mientras tú proteges la calidad de tu servicio y tu negocio.","I tuoi ospiti continuano a godersi la vacanza, mentre tu proteggi la qualità del tuo servizio e la tua attività.","Vos hôtes continuent de profiter de leurs vacances, tandis que vous protégez la qualité de votre service et votre activité.","Twoi goście dalej cieszą się urlopem, a Ty chronisz jakość swojej usługi i swój biznes.","Ваши гости продолжают наслаждаться отдыхом, а вы сохраняете качество своего сервиса и свой бизнес.")}</p>
          <div className="tc-cp-q">{t6("Don't let a technical problem spoil your guests' holiday.","No dejes que un problema técnico arruine las vacaciones de tus huéspedes.","Non lasciare che un problema tecnico comprometta la vacanza dei tuoi ospiti.","Ne laissez pas un problème technique gâcher les vacances de vos hôtes.","Nie pozwól, by usterka zepsuła urlop Twoich gości.","Не позволяйте технической неисправности испортить отдых ваших гостей.")}</div>
          <button type="button" className="tc-btn tc-gold" onClick={() => openPlan("plus", "courtesy_section")}>{t6("Discover Care Plus","Descubre Care Plus","Scopri Care Plus","Découvrez Care Plus","Poznaj Care Plus","Подробнее о Care Plus")}</button>
        </div>
      </div>

      <div className="tc-cmpw">
        <button type="button" className={"tc-btn tc-out tc-cmpb" + (cmp ? " on" : "")} aria-expanded={cmp} onClick={() => { if (!cmp) track("care_compare_table", { source: "page" }); setCmp(v => !v); }}>
          {t6("Compare the plans","Compara los planes","Confronta gli abbonamenti","Comparez les formules","Porównaj plany","Сравнить планы")} <CareChevron/>
        </button>
      </div>
      {cmp && (
        <div className="tc-tw" ref={tableRef}>
          <table className="tc-t">
            <thead><tr>
              <th>{t6("Services and benefits","Servicios y ventajas","Servizi e vantaggi","Services et avantages","Usługi i korzyści","Услуги и преимущества")}</th>
              <th>Basic</th><th>Care</th><th className="pr">Care Plus</th>
            </tr></thead>
            <tbody>
              <tr className="price"><td>{t6("Annual price","Precio anual","Prezzo annuale","Prix annuel","Cena roczna","Годовая цена")}</td>{CARE_PLANS.map(p => <td key={p.id} className={p.premium ? "pr" : ""}>${p.price}</td>)}</tr>
              {CARE_ITEMS.map((it, i) => (
                <tr key={i}>
                  <td>{tr(it.short || it.full)}</td>
                  {CARE_PLANS.map(p => <td key={p.id} className={p.premium ? "pr" : ""}>{p.tier >= it.tier ? <span style={{display:"inline-flex"}}><CareCheck/></span> : <span className="tc-no">—</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="tc-note">{saveUpTo}</div>
        </div>
      )}

      <div className="tc-terms">
        <button type="button" className={"tc-terms-b" + (terms ? " on" : "")} aria-expanded={terms} onClick={() => setTerms(v => !v)}>
          {t6("Service conditions","Condiciones de los servicios","Condizioni dei servizi","Conditions des services","Warunki usług","Условия услуг")} <CareChevron/>
        </button>
        {terms && (
          <div className="tc-terms-g">
            {CARE_TERMS.map((g, i) => (
              <div key={i} className="tc-terms-c"><h4>{tr(g.title)}</h4><ul>{g.lines.map((l, j) => <li key={j}>{tr(l)}</li>)}</ul></div>
            ))}
          </div>
        )}
      </div>

      {plan && (
        <div className="tc-ov" onClick={() => setOpen(null)}>
          <div ref={modalRef} className={"tc-md" + (plan.premium ? " pr" : "")} role="dialog" aria-modal="true" aria-label={plan.name} onClick={e => e.stopPropagation()}>
            <button ref={closeRef} type="button" className="tc-x" onClick={() => setOpen(null)} aria-label={t6("Close","Cerrar","Chiudi","Fermer","Zamknij","Закрыть")}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1 1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </button>
            {/* A · presentazione */}
            <div className="tc-mh" key={plan.id}>
              {plan.premium && <div className="tc-badge" style={{position:"static",display:"inline-block",marginBottom:12}}>{premiumLbl}</div>}
              <div className="tc-nm">{plan.name}</div>
              <h3 className="tc-hd" style={{paddingRight:40}}>{tr(plan.headline)}</h3>
              <p className="tc-desc" style={{margin:0,minHeight:0}}>{tr(plan.desc)}</p>
              {plan.concept && <div className="tc-concept">{tr(plan.concept)}</div>}
            </div>
            <div className="tc-mb">
              {/* B · servizi inclusi */}
              <div className="tc-sh">{t6("Included services","Servicios incluidos","Servizi inclusi","Services inclus","Usługi w pakiecie","Включённые услуги")}</div>
              {[0, 1, 2].map(g => {
                const off = plan.tier < g;
                return (
                  <div key={g}>
                    <div className={"tc-gh" + (off ? " off" : "")}>{groups[g]}{off ? " · " + t6("not included","no incluido","non incluso","non inclus","nie obejmuje","не входит") : ""}</div>
                    {CARE_ITEMS.filter(it => it.tier === g).map((it, i) => <div key={i} className={"tc-li" + (off ? " off" : "")}><CareCheck off={off}/><span>{tr(it.full)}</span></div>)}
                  </div>
                );
              })}
              {/* C · prezzi e formule */}
              <div className="tc-sh" style={{marginTop:26}}>{t6("Prices and plans","Precios y modalidades","Prezzi e formule","Prix et formules","Ceny i warianty","Цены и варианты")}</div>
              <div className="tc-fm">
                <div className="tc-f">
                  <div className="tc-f-k">{t6("Annual","Anual","Annuale","Annuel","Roczny","Годовой")}</div>
                  <div className="tc-pr" style={{margin:"6px 0 0"}}><b>${plan.price}</b><span>{perYear}</span></div>
                  <div className="tc-f-s">{t6("Renewed every year","Se renueva cada año","Si rinnova ogni anno","Renouvelé chaque année","Odnawiany co roku","Продлевается каждый год")}</div>
                </div>
                <div className="tc-f best">
                  <div className="tc-f-tag">{t6("Best value","Más conveniente","Più conveniente","Plus avantageux","Najkorzystniej","Выгоднее всего")}</div>
                  <div className="tc-f-k">{t6("3-year plan","Plan de 3 años","Triennale","Formule 3 ans","Plan 3-letni","Трёхлетний план")}</div>
                  <div className="tc-promo-r" style={{marginTop:6}}><b>${plan.promo3}</b><span>{t6("for 3 years","por 3 años","per 3 anni","pour 3 ans","za 3 lata","за 3 года")}</span></div>
                  <div className="tc-f-s">{t6("Normal price","Precio normal","Prezzo normale","Prix normal","Cena standardowa","Обычная цена")}: <s>${plan.price * 3}</s></div>
                  <div className="tc-save">{t6("You save $","Ahorras $","Risparmi $","Vous économisez $","Oszczędzasz $","Экономия $")}{plan.price * 3 - plan.promo3}</div>
                </div>
              </div>
              <div className="tc-f-n">{t6("The 3-year offer is reserved for TAAAC Solutions customers who purchase three years of subscription in advance.","La oferta de 3 años está reservada a los clientes TAAAC Solutions que contratan tres años de suscripción por adelantado.","La promozione triennale è riservata ai clienti TAAAC Solutions che acquistano anticipatamente tre anni di abbonamento.","L'offre 3 ans est réservée aux clients TAAAC Solutions qui souscrivent trois ans d'abonnement à l'avance.","Oferta 3-letnia jest zarezerwowana dla klientów TAAAC Solutions, którzy wykupią trzy lata subskrypcji z góry.","Трёхлетнее предложение действует для клиентов TAAAC Solutions, оплачивающих три года подписки вперёд.")} {saveUpTo}</div>
              {/* confronto */}
              <div className="tc-cmpbox">
                <div className="tc-cmpbox-h">{t6("Want to compare this plan?","¿Quieres comparar este plan?","Vuoi confrontare questo piano?","Vous voulez comparer cette formule ?","Chcesz porównać ten plan?","Хотите сравнить этот план?")}</div>
                <div className="tc-cmpbox-g">
                  {CARE_PLANS.filter(o => o.id !== plan.id).map(o => (
                    <button key={o.id} type="button" className="tc-btn tc-out tc-sm" onClick={() => openPlan(o.id, "compare_" + plan.id)}>{t6("Compare with","Comparar con","Confronta con","Comparer avec","Porównaj z","Сравнить с")} {o.name}</button>
                  ))}
                </div>
                <button type="button" className="tc-linkb" onClick={goCompareAll}>{t6("Compare all plans","Comparar todos los planes","Confronta tutti gli abbonamenti","Comparer toutes les formules","Porównaj wszystkie plany","Сравнить все планы")} →</button>
              </div>
            </div>
            <div className="tc-mf">
              <a className="tc-btn tc-gold" href={CARE_WA + encodeURIComponent(tr(plan.wa))} target="_blank" rel="noopener noreferrer" onClick={() => track("care_request", { plan: plan.id, source: "maintenance_page" })}>
                {t6("Request","Solicita","Richiedi","Demander","Zamów","Оформить")} {plan.name}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const A_SEAT_BOOK = ["2","2+2","4","4+2","6","6+2","8","8+2","10","10+2"];
// Modelli con il libro dei posti: foto per configurazione; paintable = ci sono già le maschere colore (carrozzeria/sedili)
const SEAT_BOOKS = {
  A: { ids: A_SEAT_BOOK, dir: "modello-a", pfx: "a", paintable: true, seatPaintable: true },
  B: { ids: ["2","2+2","4","4+2","6","6+2"], dir: "modello-b", pfx: "b", paintable: true, seatPaintable: true },
  C: { ids: A_SEAT_BOOK, dir: "modello-c", pfx: "c", paintable: true, seatPaintable: true },
  D: { ids: ["2","2+2","4","4+2"], dir: "modello-d", pfx: "d", paintable: true, seatPaintable: true },
};
const seatFile = (id) => id.replace("+", "p");

// Libro sfogliabile: trascinando, la pagina corrente ruota attorno al "dorso" come una pagina di un libro;
// rilasciando oltre la soglia gira del tutto e compare la configurazione successiva.
// È definito a livello di modulo e montato da QuickConfig (stabile), quindi può tenere stato e riferimenti propri.
// Foto del golf cart scelto, con carrozzeria e sedili nel colore scelto (per il riepilogo).
// Se per quei posti non c'è ancora la foto, usa la configurazione più grande disponibile.
function PaintedCart({ cfg }) {
  const book = SEAT_BOOKS[cfg.model];
  if (!book) return null;
  const sid = book.ids.includes(cfg.seats) ? cfg.seats : book.ids[book.ids.length - 1];
  const f = seatFile(sid);
  const base = "/images/" + book.dir + "/";
  const paint = cfg.bodyColor && cfg.bodyColor.hex ? cfg.bodyColor.hex : "#FFFFFF";
  const mask = "url(" + base + "carrozzeria-" + book.pfx + "-" + f + ".png)";
  const smask = "url(" + base + "sedili-" + book.pfx + "-" + f + ".png)";
  const pstyle = { position:"absolute", inset:0, mixBlendMode:"multiply", WebkitMaskSize:"100% 100%", maskSize:"100% 100%", pointerEvents:"none" };
  return (
    <div className="pc-wrap">
      <style>{`.pc-wrap{position:relative;width:min(92vw,520px);margin:0 auto}
.pc-ph{position:relative;width:100%;aspect-ratio:900/760;animation:pcFloat 4.2s ease-in-out infinite}
.pc-ph img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 18px 18px rgba(0,0,0,.6))}
.pc-sh{width:60%;height:18px;margin:-14px auto 0;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.75),rgba(0,0,0,0));animation:pcShadow 4.2s ease-in-out infinite}
@keyframes pcFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes pcShadow{0%,100%{transform:scaleX(1);opacity:.9}50%{transform:scaleX(.82);opacity:.55}}
@media (prefers-reduced-motion: reduce){.pc-ph,.pc-sh{animation:none}}`}</style>
      <div className="pc-ph">
        <img src={base + "golf-cart-" + book.pfx + "-" + f + ".webp"} alt={"Golf cart " + cfg.model + " " + sid} decoding="async"/>
        {book.paintable && <div style={{ ...pstyle, backgroundColor: paint, WebkitMaskImage: mask, maskImage: mask }}/>}
        {book.paintable && book.seatPaintable && cfg.seatColor && cfg.seatColor.hex && <div style={{ ...pstyle, backgroundColor: cfg.seatColor.hex, WebkitMaskImage: smask, maskImage: smask }}/>}
      </div>
      <div className="pc-sh"/>
    </div>
  );
}
// Foto e maschere dello stesso golf cart, per il PDF del preventivo.
PaintedCart.picture = (cfg) => {
  const book = SEAT_BOOKS[cfg.model];
  if (!book) return null;
  const f = seatFile(book.ids.includes(cfg.seats) ? cfg.seats : book.ids[book.ids.length - 1]);
  const at = (n, ext) => "/images/" + book.dir + "/" + n + "-" + book.pfx + "-" + f + ext;
  const layers = [];
  if (book.paintable) layers.push([at("carrozzeria", ".png"), (cfg.bodyColor && cfg.bodyColor.hex) || "#FFFFFF"]);
  if (book.paintable && book.seatPaintable && cfg.seatColor && cfg.seatColor.hex) layers.push([at("sedili", ".png"), cfg.seatColor.hex]);
  return { photo: at("golf-cart", ".webp"), layers };
};
// Girello dei posti: stesse schede sfogliabili dei modelli; la scheda al centro è la scelta (contorno verde).
let QS_HINTED = false;
function SeatWheel({ ids, dir, pfx, paintable = true, seatPaintable = true, value, onChange, paint, seatPaint, label, priceLabel, tag, altText, hint, t6 }) {
  const N = ids.length;
  const start = Math.max(0, ids.indexOf(value));
  const [cur, setCur] = useState(start);
  const pos = useRef(start);
  const cardsRef = useRef([]);
  const drag = useRef(null);
  const moved = useRef(false);
  const wrap = (x) => { let r = ((x % N) + N) % N; if (r > N - 2) r -= N; return r; };
  const place = (anim) => {
    cardsRef.current.forEach((c, i) => {
      if (!c) return;
      const r = wrap(i - pos.current);
      let x, y, sc, rot, op, br;
      if (r < 0) { const k = Math.min(1, -r); x = -k * 72; y = k * 14; sc = 1 - k * 0.1; rot = -k * 8; op = 1 - k * 0.25; br = 1 - k * 0.35; }
      else { x = r * 7; y = 0; sc = 1 - r * 0.09; rot = r * 1.2; op = r > 2.5 ? Math.max(0, 1 - (r - 2.5) * 0.9) : 1; br = 1 - r * 0.2; }
      c.style.transition = anim ? "" : "none";
      c.style.transform = "translate(" + x + "%," + y + "px) scale(" + sc + ") rotate(" + rot + "deg)";
      c.style.zIndex = String(Math.round(100 - Math.abs(r) * 10 - (r < 0 ? 5 : 0)));
      c.style.opacity = String(op);
      c.style.pointerEvents = op > 0 ? "" : "none";
      c.style.filter = Math.abs(r) > 0.05 ? "brightness(" + br + ")" : "none";
    });
  };
  useEffect(() => {
    place(false);
    if (QS_HINTED) return undefined;
    QS_HINTED = true;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;
    const t1 = setTimeout(() => { if (drag.current) return; const p0 = pos.current; pos.current = p0 + 0.22; place(true);
      setTimeout(() => { pos.current = p0; place(true); }, 420); }, 900);
    return () => clearTimeout(t1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const vi = ids.indexOf(value);
    if (vi >= 0 && vi !== (((Math.round(pos.current) % N) + N) % N)) { pos.current = vi; setCur(vi); place(true); }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const settle = (p) => {
    const before = Math.round(pos.current);
    pos.current = p; place(true);
    const c = ((p % N) + N) % N; setCur(c);
    if (ids[c] !== value) onChange(ids[c]);
    if (Math.round(p) !== before && navigator.vibrate) { try { navigator.vibrate(8); } catch (er) { /* non supportato */ } }
  };
  const go = (d) => settle(Math.round(pos.current) + d);
  const onDown = (e) => { if (e.target.closest(".qg-arr")) return; drag.current = { x: e.clientX, y: e.clientY, p0: Math.round(pos.current), on: false }; moved.current = false; };
  const onMove = (e) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { d.on = true; moved.current = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { /* ok */ } } else if (Math.abs(dy) > 10) { drag.current = null; return; } else return; }
    pos.current = d.p0 + Math.max(-1.2, Math.min(1.2, -dx / 240)); place(false);
  };
  const onUp = () => {
    const d = drag.current; drag.current = null; if (!d || !d.on) return;
    const f = pos.current - d.p0; settle(d.p0 + (f > 0.18 ? 1 : f < -0.18 ? -1 : 0));
    setTimeout(() => { moved.current = false; }, 60);
  };
  const base = "/images/" + dir + "/";
  return (
    <div className="qg qs">
      <div className="qg-wheel" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {ids.map((id, i) => {
          const f = seatFile(id);
          const near = Math.abs(wrap(i - cur)) <= 2;
          const mask = "url(" + base + "carrozzeria-" + pfx + "-" + f + ".png)";
          const smask = "url(" + base + "sedili-" + pfx + "-" + f + ".png)";
          return (
            <div key={id} ref={el => { cardsRef.current[i] = el; }} className={"qg-card" + (i === cur ? " on" : "")}
              onClick={() => { if (moved.current) return; const r = Math.round(wrap(i - Math.round(pos.current))); if (r) go(r); }}
              role="button" aria-pressed={i === cur} aria-label={label(id)}>
              <span className="qg-letter">{i + 1} / {N}</span>
              <div className="qg-ph">
                {near && <img src={base + "golf-cart-" + pfx + "-" + f + ".webp"} alt={altText(id)} decoding="async" draggable="false"/>}
                {near && paintable && <div className="qg-paint" style={{ backgroundColor: paint, WebkitMaskImage: mask, maskImage: mask }}/>}
                {near && paintable && seatPaintable && seatPaint && <div className="qg-paint" style={{ backgroundColor: seatPaint, WebkitMaskImage: smask, maskImage: smask }}/>}
              </div>
              <div className="qg-info">
                <div className="qg-row">
                  <div><div className="qg-tag">{tag}</div><div className="qg-nm">{label(id)}</div></div>
                  <div className="qg-pr"><b>{priceLabel(id)}</b></div>
                </div>
              </div>
            </div>
          );
        })}
        <button className="qg-arr l" onClick={() => go(-1)} aria-label={t6("Previous","Anterior","Precedente","Précédent","Poprzedni","Назад")}>‹</button>
        <button className="qg-arr r" onClick={() => go(1)} aria-label={t6("Next","Siguiente","Successivo","Suivant","Następny","Далее")}>›</button>
      </div>
      <div className="qp-dots">{ids.map((id, i) => (<button key={id} className={i === cur ? "on" : ""} onClick={() => go(Math.round(wrap(i - Math.round(pos.current))))} aria-label={label(id)}/>))}</div>
      <div className="qs-hint">‹ {hint} ›</div>
    </div>
  );
}
function SeatLayoutIcon({ id }) {
  // sagome dei posti viste dall'alto: file di sedili, quelle "+2" rivolte all'indietro
  const rows = { "2":[["f"]], "2+2":[["f"],["b"]], "4":[["f"],["f"]], "4+2":[["f"],["f"],["b"]], "6":[["f"],["f"],["f"]], "8":[["f"],["f"],["f"],["f"]], "10":[["f"],["f"],["f"],["f"],["f"]], "12":[["f"],["f"],["f"],["f"],["f"],["f"]] }[id] || [["f"]];
  const n = rows.length, h = 12, gap = 4, total = n*h + (n-1)*gap, y0 = (70 - total)/2;
  return (
    <svg viewBox="0 0 50 70" width="44" height="62" aria-hidden="true">
      <rect x="5" y="2" width="40" height="66" rx="12" fill="none" stroke="#C9A84C" strokeOpacity=".35"/>
      {rows.map((r,i)=>{ const y = y0 + i*(h+gap); const back = r[0]==="b";
        return (<g key={i}>
          <rect x="11" y={y} width="12.5" height={h} rx="3" fill={back?"none":"#C9A84C"} stroke="#C9A84C" strokeWidth="1.2"/>
          <rect x="26.5" y={y} width="12.5" height={h} rx="3" fill={back?"none":"#C9A84C"} stroke="#C9A84C" strokeWidth="1.2"/>
        </g>);})}
    </svg>
  );
}
function useAnimatedNumber(value) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now(), a = from.current, b = value, dur = 450;
    if (a === b) return undefined;
    let raf;
    const step = (now) => { const k = Math.min(1, (now - start) / dur); const e = 1 - Math.pow(1 - k, 3); setShown(Math.round(a + (b - a) * e)); if (k < 1) raf = requestAnimationFrame(step); else from.current = b; };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); from.current = b; };
  }, [value]);
  return shown;
}
// sedili che si possono ricolorare: maschera di schienale/seduta/poggiatesta; per quelli marroni una versione neutra su cui tingere
const SEAT_PAINT = {
  standard: { mask:"/images/sedili/imbottitura-standard.png" },
  premium: { mask:"/images/sedili/imbottitura-premium.png", neutral:"/images/sedili/neutro-premium.webp" },
  "premium-headrest": { mask:"/images/sedili/imbottitura-premium-poggiatesta.png", neutral:"/images/sedili/neutro-premium-poggiatesta.webp" },
};
function QuickConfig({ cfg, setCfg, upd, t, t6, total, onBack, onNext, MODELS, SEATS_OPTIONS, SEAT_PRICE_EXTRA, RAL_COLORS, SEAT_TYPES, SEAT_COLORS, seatTypePrice, defaultMotorFor, defaultBatteryFor, IMGS }) {
  const shownTotal = useAnimatedNumber(total);
  const model = MODELS.find(m => m.id === cfg.model) || MODELS[0];
  const mid = model.id, low = mid.toLowerCase();
  const nm = (o) => t(o.en, o.es, o.it);
  const money = (n) => "$" + n.toLocaleString("en-US");
  const book = SEAT_BOOKS[mid];
  const isA = !!book;
  const seats = SEATS_OPTIONS.filter(s => s.id !== "12");
  const seatsWord = t6("seats","plazas","posti","places","miejsc","мест");
  const seatPriceLabel = (id) => {
    const extra = SEAT_PRICE_EXTRA[mid] && SEAT_PRICE_EXTRA[mid][id];
    if (extra === undefined) return t6("On request","Bajo pedido","Su richiesta","Sur demande","Na zamówienie","По запросу");
    return extra ? "+" + money(extra) : t6("Included","Incluido","Incluso","Inclus","W cenie","Включено");
  };
  const defaultSeatId = mid === "A" ? "standard" : "sport";
  const seatTypes = [SEAT_TYPES.find(s => s.id === defaultSeatId), ...SEAT_TYPES.filter(s => s.id !== "standard" && s.id !== defaultSeatId)].filter(Boolean);
  const seatTypeExtra = (id) => (id === "sport" && mid !== "A") ? 0 : seatTypePrice(mid, id);
  const chooseSeats = (id) => {
    upd("seats", id); upd("motor", defaultMotorFor(mid, id)); upd("battery", defaultBatteryFor(id));
    if (id !== "2+2" && id !== "4+2") setCfg(p => ({ ...p, optionals: p.optionals.filter(x => x !== "rear-platform") }));
  };
  const paint = cfg.bodyColor && cfg.bodyColor.hex ? cfg.bodyColor.hex : "#FFFFFF";
  const maskUrl = "url(/images/modelli-scontornati/carrozzeria-modello-" + low + ".png)";
  const curSeat = SEATS_OPTIONS.find(s => s.id === cfg.seats);
  const curType = SEAT_TYPES.find(s => s.id === cfg.seatType);
  // tutti gli stili di sedile sono visibili uno accanto all'altro
  const seatTypesShown = seatTypes;
  const [moreColors, setMoreColors] = useState(false);
  return (
    <div className="qc">
      <style>{QC_CSS}</style>
      <style>{QG_CSS}</style>
      <div className="qc-inner">
        <div className="qc-top">
          <div className="qc-step">2 / 4 · {t6("Make it yours","Hazlo tuyo","Rendilo tuo","Faites-le vôtre","Uczyń go swoim","Сделайте его своим")}</div>
        </div>
        <div className="qc-stage">
          <h1 className="qc-name">{model.tag}</h1>
          {isA ? (
            <div style={{position:"relative"}}>
              <div className="qc-glow"/>
              <SeatWheel ids={book.ids} dir={book.dir} pfx={book.pfx} paintable={book.paintable} seatPaintable={book.seatPaintable} value={cfg.seats || book.ids[0]} onChange={chooseSeats} paint={paint} seatPaint={cfg.seatColor ? cfg.seatColor.hex : null} t6={t6}
                tag={model.tag} label={(id) => id + " " + seatsWord} priceLabel={seatPriceLabel}
                hint={t6("Swipe to choose the seats","Desliza para elegir las plazas","Scorri per scegliere i posti","Glissez pour choisir les places","Przesuń, aby wybrać miejsca","Листайте, чтобы выбрать места")}
                altText={(id) => t("Electric golf cart","Golf cart eléctrico","Golf cart elettrico") + " " + model.tag + " " + id + " " + seatsWord}/>
            </div>
          ) : (
          <div className="qc-scene">
            <div className="qc-glow"/>
            <div className="qc-cart" style={{aspectRatio: QC_RATIO[mid]}}>
              <picture>
                <source srcSet={"/images/modelli-scontornati/golf-cart-modello-"+low+".webp"} type="image/webp"/>
                <img src={"/images/modelli-scontornati/golf-cart-modello-"+low+".png"} alt={t("Electric golf cart","Golf cart eléctrico","Golf cart elettrico")+" "+model.tag+" – "+nm(cfg.bodyColor||RAL_COLORS[0])} decoding="async"/>
              </picture>
              <div className="qc-paint" style={{backgroundColor: paint, WebkitMaskImage: maskUrl, maskImage: maskUrl}}/>
            </div>
            <div className="qc-shadow"/>
          </div>
          )}
        </div>

        {!isA && <section className="qc-sec">
          <div className="qc-h"><b>{t6("Seats","Plazas","Posti","Places","Miejsca","Места")}</b><span>{curSeat ? nm(curSeat) : ""}</span></div>
          <div className="qc-row">
            {seats.map(s => {
              const extra = (SEAT_PRICE_EXTRA[mid] && SEAT_PRICE_EXTRA[mid][s.id]);
              const onReq = extra === undefined;
              return (
                <button key={s.id} className={"qc-pod"+(cfg.seats===s.id?" on":"")} onClick={()=>chooseSeats(s.id)} aria-pressed={cfg.seats===s.id}>
                  <div className="qc-seat"><SeatLayoutIcon id={s.id}/></div>
                  <div className="qc-lbl">{s.id}</div>
                  <div className="qc-pr">{onReq ? t6("On request","Bajo pedido","Su richiesta","Sur demande","Na zamówienie","По запросу") : (extra ? "+"+money(extra) : t6("Included","Incluido","Incluso","Inclus","W cenie","Включено"))}</div>
                </button>
              );
            })}
          </div>
        </section>}

        <section className="qc-sec">
          <div className="qc-h"><b>{t6("Body colour","Color de carrocería","Colore carrozzeria","Couleur de carrosserie","Kolor nadwozia","Цвет кузова")}</b><span>{cfg.bodyColor ? nm(cfg.bodyColor)+" · "+cfg.bodyColor.code.replace("RAL ","RAL\u00a0") : ""}</span></div>
          <div className="qc-grid7">
            {(moreColors ? RAL_COLORS : (() => { const f = RAL_COLORS.slice(0,7); const si = cfg.bodyColor ? RAL_COLORS.findIndex(c=>c.code===cfg.bodyColor.code) : -1; if (si >= 7) f[6] = RAL_COLORS[si]; return f; })()).map((c,i) => (
              <button key={c.code} className={"qc-pod"+(cfg.bodyColor&&cfg.bodyColor.code===c.code?" on":"")} onClick={()=>upd("bodyColor",c)} aria-label={nm(c)+" · "+c.code} aria-pressed={!!(cfg.bodyColor&&cfg.bodyColor.code===c.code)}>
                <div className="qc-orb" style={{background:c.hex, animationDelay:(-(i%7)*0.5)+"s"}}/>
              </button>
            ))}
          </div>
          <button type="button" className={"qc-colmore"+(moreColors?" open":"")} onClick={()=>setMoreColors(v=>!v)} aria-expanded={moreColors} aria-label={moreColors ? t6("Fewer colours","Menos colores","Meno colori","Moins de couleurs","Mniej kolorów","Меньше цветов") : t6("More colours","Más colores","Altri colori","Plus de couleurs","Więcej kolorów","Больше цветов")}>
            <span className="qc-colmore-txt">{moreColors ? t6("Fewer colours","Menos colores","Meno colori","Moins de couleurs","Mniej kolorów","Меньше цветов") : t6("Other colours","Otros colores","Altri colori","Autres couleurs","Inne kolory","Другие цвета")}</span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
          </button>
          <div className="qc-note">{t6("Indicative preview: the final shade follows the RAL code.","Vista previa indicativa: el tono final sigue el código RAL.","Anteprima indicativa: la tinta finale segue il codice RAL.","Aperçu indicatif : la teinte finale suit le code RAL.","Podgląd poglądowy: ostateczny odcień zgodny z kodem RAL.","Примерный вид: итоговый оттенок соответствует коду RAL.")}</div>
        </section>

        <section className="qc-sec">
          <div className="qc-h"><b>{t6("Seats style","Estilo de asientos","Stile sedili","Style des sièges","Styl siedzeń","Стиль сидений")}</b><span>{curType ? nm(curType) : ""}</span></div>
          <div className="qc-row fit">
            {seatTypesShown.map((s,i) => {
              const ex = seatTypeExtra(s.id);
              return (
                <button key={s.id} className={"qc-pod"+(cfg.seatType===s.id?" on":"")} onClick={()=>upd("seatType",s.id)} aria-pressed={cfg.seatType===s.id}>
                  <div className="qc-objwrap"><div className="qc-obj" style={{animationDelay:(-i*0.8)+"s"}}><img src={IMGS[s.imgKey]} alt="" loading="lazy" decoding="async"/>
                    {cfg.seatType===s.id && cfg.seatColor && SEAT_PAINT[s.id] && (
                      <>
                        {SEAT_PAINT[s.id].neutral && <img className="qc-seatneutral" src={SEAT_PAINT[s.id].neutral} alt="" decoding="async"/>}
                        <div className="qc-seatpaint" style={{backgroundColor:cfg.seatColor.hex, WebkitMaskImage:"url("+SEAT_PAINT[s.id].mask+")", maskImage:"url("+SEAT_PAINT[s.id].mask+")"}}/>
                      </>
                    )}
                  </div></div>
                  <div className="qc-lbl">{nm(s)}</div>
                  <div className="qc-pr">{ex ? "+"+money(ex) : t6("Included","Incluido","Incluso","Inclus","W cenie","Включено")}</div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="qc-sec">
          <div className="qc-h"><b>{t6("Seat colour","Color de asientos","Colore sedili","Couleur des sièges","Kolor siedzeń","Цвет сидений")}</b><span>{cfg.seatColor ? nm(cfg.seatColor) : ""}</span></div>
          <div className="qc-grid6">
            {SEAT_COLORS.map((c,i) => (
              <button key={c.id} className={"qc-pod"+(cfg.seatColor&&cfg.seatColor.id===c.id?" on":"")} onClick={()=>upd("seatColor",c)} aria-label={nm(c)} aria-pressed={!!(cfg.seatColor&&cfg.seatColor.id===c.id)}>
                <div className="qc-orb sm" style={{background:c.hex, animationDelay:(-(i%6)*0.6)+"s"}}/>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="qc-bar">
        <button className="qc-prev" onClick={onBack} aria-label={t6("Back to models","Volver a los modelos","Torna ai modelli","Retour aux modèles","Wróć do modeli","Назад к моделям")}>←<span>{t6("Models","Modelos","Modelli","Modèles","Modele","Модели")}</span></button>
        <div className="qc-tot"><small>{t6("Total","Total","Totale","Total","Razem","Итого")}</small>{cfg.seats && SEAT_PRICE_EXTRA[mid]?.[cfg.seats] === undefined
          ? <b style={{fontSize:16}}>{t6("On request","Bajo pedido","Su richiesta","Sur demande","Na zamówienie","По запросу")}</b>
          : <><b>{money(shownTotal)}</b> <span style={{color:"#8d887f",fontSize:12}}>USD</span></>}</div>
        <button className="qc-next" onClick={onNext}>{t6("Next","Siguiente","Avanti","Suivant","Dalej","Далее")} →</button>
      </div>
    </div>
  );
}

// ── Nuovo percorso d'acquisto · Tappa 1: scelta del modello con golf cart fluttuanti ──
// Mobile: un golf cart alla volta, si scorre col dito (scroll-snap nativo). Computer: i 4 modelli affiancati.
// Home è definito dentro App e viene ricostruito a ogni cambio di stato: l'indice vive in App (qpIndex)
// e la posizione dello scorrimento viene ripristinata al montaggio, senza aggiornare lo stato durante lo swipe.
const QG_CSS = `
.qg{display:block;width:100%;max-width:430px;margin:0 auto;padding:4px 16px 0;}
.qg-wheel{position:relative;height:376px;touch-action:pan-y;user-select:none;-webkit-user-select:none;}
.qg-card{position:absolute;left:50%;top:8px;width:72%;height:358px;margin-left:-36%;border-radius:22px;text-align:left;
  background:linear-gradient(160deg,#25221c 0%,#141310 70%);border:1px solid rgba(201,168,76,.28);box-shadow:0 18px 40px rgba(0,0,0,.55);
  overflow:hidden;cursor:pointer;transform-origin:100% 50%;will-change:transform;-webkit-tap-highlight-color:transparent;
  transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .55s,filter .55s;}
.qg-card.on{border-color:#C9A84C;box-shadow:0 0 0 1px #C9A84C,0 22px 50px rgba(0,0,0,.7),0 0 30px rgba(201,168,76,.18);}
.qg-ph{position:absolute;left:4%;width:86%;top:26px;aspect-ratio:900/760;}
.qg-card.on .qg-ph{animation:qgFloat 4.2s ease-in-out infinite;}
@keyframes qgFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.qg-ph img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 14px 14px rgba(0,0,0,.6));pointer-events:none;}
.qg-paint{position:absolute;inset:0;mix-blend-mode:multiply;-webkit-mask-size:100% 100%;mask-size:100% 100%;transition:background-color .45s ease;pointer-events:none;}
.qg-badge{position:absolute;left:12px;top:10px;z-index:3;background:linear-gradient(135deg,#C9A84C,#E2C07A);color:#1a1608;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 9px;border-radius:999px;}
.qg-letter{position:absolute;right:14px;top:11px;font-size:12px;color:#8d887f;letter-spacing:.15em;}
.qg-sw{position:absolute;right:10px;top:42px;display:flex;flex-direction:column;gap:8px;z-index:3;opacity:0;pointer-events:none;transition:opacity .3s;}
.qg-card.on .qg-sw{opacity:1;pointer-events:auto;}
.qg-sw button{width:20px;height:20px;border-radius:50%;border:2px solid rgba(255,255,255,.25);padding:0;cursor:pointer;}
.qg-sw button.sel{border-color:#2ECC71;box-shadow:0 0 0 2px rgba(46,204,113,.45),0 0 10px rgba(46,204,113,.35);}
.qg-info{position:absolute;left:14px;right:14px;bottom:14px;}
.qg-row{display:flex;justify-content:space-between;align-items:flex-end;gap:8px;}
.qg-tag{font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;color:#C9A84C;}
.qg-nm{font-size:21px;font-weight:800;color:#F5F0E8;margin-top:2px;}
.qg-pr{font-size:12px;color:#cfc9bd;text-align:right;white-space:nowrap;}
.qg-pr b{display:block;font-size:17px;color:#E2C07A;}
.qg-chips{display:flex;gap:5px;margin-top:9px;flex-wrap:wrap;}
.qg-chips span{font-size:10.5px;color:#d8d2c4;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);border-radius:999px;padding:3px 8px;white-space:nowrap;}
.qg-go{display:none;margin-top:9px;font-size:12.5px;font-weight:800;color:#C9A84C;}
.qg-card.on .qg-go{display:block;}
.qg-arr{position:absolute;top:150px;width:38px;height:38px;border-radius:50%;border:1px solid rgba(201,168,76,.4);background:rgba(20,18,14,.85);
  color:#C9A84C;font-size:24px;line-height:1;z-index:200;cursor:pointer;padding:0;}
.qg-arr.l{left:0}.qg-arr.r{right:0}
.qg .qp-cta{margin-top:12px}
@media (min-width:900px){
  .qg{max-width:900px}
  .qg-wheel{height:470px}
  .qg-card{width:42%;margin-left:-21%;height:450px}
  .qg-ph{top:36px}
  .qg-nm{font-size:26px}
  .qg-arr{top:200px}.qg-arr.l{left:40px}.qg-arr.r{right:40px}
  .qg .qp-cta{max-width:380px}
}
@media (prefers-reduced-motion: reduce){.qg-card{transition:none}.qg-card.on .qg-ph{animation:none}}
.qs{overflow-x:clip;padding-left:0;padding-right:0}
.qs .qg-wheel{height:352px}
.qs .qg-card{height:330px}
.qs .qg-ph{top:30px}
.qs .qg-card.on{border-color:#2ECC71;box-shadow:0 0 0 1px #2ECC71,0 22px 50px rgba(0,0,0,.7),0 0 26px rgba(46,204,113,.22);}
.qs .qp-dots{display:flex;justify-content:center;gap:6px;margin-top:6px}
.qs .qp-dots button{width:7px;height:7px;border-radius:50%;border:none;padding:0;background:#3a352c;cursor:pointer}
.qs .qp-dots button.on{width:20px;border-radius:4px;background:#C9A84C}
.qs-hint{text-align:center;color:#8d887f;font-size:11px;letter-spacing:.2em;text-transform:uppercase;margin-top:8px}
@media (min-width:900px){.qs .qg-wheel{height:440px}.qs .qg-card{height:420px}}
`;
const QP_CSS = `
.qp-hero{position:relative;overflow:hidden;text-align:center;padding:0 0 30px;
  background:radial-gradient(120% 70% at 50% 38%,#1a1710 0%,#0c0c0c 55%,#080808 100%);}
.qp-logo{display:block;width:min(200px,54vw);margin:4px auto 10px;mix-blend-mode:lighten;}
.qp-h1{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:0;font-size:clamp(1.35rem,5.6vw,2.6rem);font-weight:800;letter-spacing:.5px;line-height:1.1;
  background:linear-gradient(135deg,#F5F0E8 0%,#C9A84C 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}
.qp-claim{display:none;color:#9a958c;font-size:14px;line-height:1.5;max-width:420px;margin:0 auto 18px;padding:0 20px;}
.qp-kicker{color:#C9A84C;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin-bottom:10px;}
.qp-cta{width:100%;max-width:320px;border:none;border-radius:14px;padding:16px 20px;font-size:16px;font-weight:800;cursor:pointer;
  background:linear-gradient(135deg,#C9A84C,#E2C07A);color:#000;box-shadow:0 10px 28px rgba(201,168,76,.22);transition:transform .15s ease;}
.qp-cta:active{transform:scale(.97)}
.qp-more{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:6px 10px;margin-top:22px;padding:0 16px;}
.qp-chip{background:rgba(201,168,76,.08);border:1px solid rgba(201,168,76,.55);color:#E2C07A;font-size:15px;font-weight:700;letter-spacing:.3px;border-radius:999px;padding:12px 26px;cursor:pointer;transition:background .2s ease;}
.qp-chip:active,.qp-chip:hover{background:rgba(201,168,76,.18)}
.qp-dots{display:flex;justify-content:center;gap:7px;margin:14px 0 0;}
.qp-dots button{width:7px;height:7px;padding:0;border:none;border-radius:4px;background:#3a352a;cursor:pointer;transition:all .3s ease;}
.qp-dots button.on{width:20px;background:linear-gradient(90deg,#C9A84C,#E2C07A);}
@media (min-width:900px){
  .qp-hero{padding:10px 0 48px}
  .qp-logo{width:280px}
  .qp-dots{display:none}
  .qp-claim{display:block}
}
${QG_CSS}`;
// Girello dei modelli (telefono): scheda scelta al centro, la precedente inclinata a sinistra,
// le successive impilate a destra; si sfoglia col dito da destra a sinistra o con le frecce, a giro continuo.
// Home viene ricostruito a ogni cambio di stato di App: l'indice vive qui e in QG_LAST (sopravvive ai rimontaggi);
// ad App passa solo quando si sceglie il modello.
let QG_LAST = null;
// Accenno di rotazione del girello: vive fuori dal componente perché la home viene ricostruita spesso
// (ogni ricostruzione annullerebbe i timer). Piccola oscillazione a sinistra, fino a 3 volte; si ferma quando il cliente sfoglia il girello.
const QG_HINT = { started: false, done: false, n: 0, base: null, inst: null, idle: 0 };
const QG_HINT_TR = "transform .3s ease-in-out,opacity .3s,filter .3s";
function qgHintNudge() {
  const H = QG_HINT; if (H.done) return;
  const I = H.inst;
  if (!I || I.drag.current) { if (++H.idle > 20) { H.done = true; return; } setTimeout(qgHintNudge, 1000); return; }
  // Oscillazione "sfogliami": la card davanti va un po' a sinistra, torna, un secondo colpetto più piccolo, torna.
  const p0 = Math.round(I.pos.current);
  H.base = p0;
  const steps = [[0, 0.14], [300, 0], [600, 0.07], [850, 0]];
  steps.forEach(([at, off]) => setTimeout(() => {
    const J = H.inst;
    if (H.base === null || !J || J.drag.current) return;
    J.pos.current = H.base + off; J.place(true, QG_HINT_TR);
  }, at));
  setTimeout(() => {
    H.base = null; H.n += 1;
    if (H.n < 3 && !H.done) setTimeout(qgHintNudge, 5000);
  }, 1150);
}
function qgHintStart() {
  if (QG_HINT.started) return;
  QG_HINT.started = true;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { QG_HINT.done = true; return; }
  setTimeout(qgHintNudge, 1500);
}
// colori di prova sulla scheda (stessi codici RAL del configuratore)
const QG_COLORS = ["RAL 9010","RAL 7016","RAL 3020","RAL 5015","RAL 6018"];
// colore di partenza di ogni modello nel girello della home
const QG_DEFAULT = { A:"RAL 9010", B:"RAL 5015", C:"RAL 3020", D:"RAL 6018" };
const QG_SEATS = { A: "2–10+2", B: "2–6+2", C: "2–10+2", D: "2–4+2" };
const QG_BADGE = { C: "top", D: "new" };
function ModelWheel({ models, index, setIndex, onChoose, t, t6 }) {
  const N = models.length;
  const [cur, setCur] = useState(() => (QG_LAST !== null ? QG_LAST : index) % N);
  const [cols, setCols] = useState({});
  const pos = useRef(cur);
  const cardsRef = useRef([]);
  const drag = useRef(null);
  const moved = useRef(false);
  const palette = QG_COLORS.map(code => RAL_COLORS.find(c => c.code === code)).filter(Boolean);
  const colOf = (id) => cols[id] || palette.find(c => c.code === QG_DEFAULT[id]) || palette[0];
  const wrap = (x) => { let r = ((x % N) + N) % N; if (r > N - 2) r -= N; return r; };
  const place = (anim, tr) => {
    cardsRef.current.forEach((c, i) => {
      if (!c) return;
      const r = wrap(i - pos.current);
      let x, y, sc, rot, op, br;
      if (r < 0) { const k = Math.min(1, -r); x = -k * 72; y = k * 14; sc = 1 - k * 0.1; rot = -k * 8; op = 1 - k * 0.25; br = 1 - k * 0.35; }
      else { x = r * 7; y = 0; sc = 1 - r * 0.09; rot = r * 1.2; op = r > 2.5 ? 1 - (r - 2.5) * 0.9 : 1; br = 1 - r * 0.2; }
      c.style.transition = anim ? (tr || "") : "none";
      c.style.transform = "translate(" + x + "%," + y + "px) scale(" + sc + ") rotate(" + rot + "deg)";
      c.style.zIndex = String(Math.round(100 - Math.abs(r) * 10 - (r < 0 ? 5 : 0)));
      c.style.opacity = String(op);
      c.style.filter = Math.abs(r) > 0.05 ? "brightness(" + br + ")" : "none";
    });
  };
  useEffect(() => {
    place(false);
    const inst = { pos, place, drag };
    QG_HINT.inst = inst;
    qgHintStart();
    return () => { if (QG_HINT.inst === inst) QG_HINT.inst = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const settle = (p) => {
    const before = Math.round(pos.current);
    pos.current = p; place(true);
    const c = ((p % N) + N) % N; QG_LAST = c; setCur(c);
    if (Math.round(p) !== before && navigator.vibrate) { try { navigator.vibrate(8); } catch (er) { /* non supportato */ } }
  };
  const stopHint = () => {
    QG_HINT.done = true;
    if (QG_HINT.base !== null) { pos.current = QG_HINT.base; QG_HINT.base = null; }
  };
  const go = (d) => { stopHint(); settle(Math.round(pos.current) + d); };
  const choose = (i) => { setIndex(i); track("model_wheel_choose", { model: models[i].id, color: colOf(models[i].id).code }); onChoose(models[i].id, colOf(models[i].id)); };
  const onDown = (e) => { if (e.target.closest(".qg-arr,.qg-sw")) return; drag.current = { x: e.clientX, y: e.clientY, p0: Math.round(pos.current), on: false }; moved.current = false; };
  const onMove = (e) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { d.on = true; moved.current = true; stopHint(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { /* ok */ } } else if (Math.abs(dy) > 10) { drag.current = null; return; } else return; }
    pos.current = d.p0 + Math.max(-1.2, Math.min(1.2, -dx / 240)); place(false);
  };
  const onUp = () => {
    const d = drag.current; drag.current = null; if (!d || !d.on) return;
    const f = pos.current - d.p0; settle(d.p0 + (f > 0.18 ? 1 : f < -0.18 ? -1 : 0));
    setTimeout(() => { moved.current = false; }, 60);
  };
  const badgeTxt = { top: t6("Most popular","Más elegido","Più scelto","Le plus choisi","Najczęściej wybierany","Самый популярный"), new: t6("New","Novedad","Novità","Nouveau","Nowość","Новинка") };
  return (
    <div className="qg">
      <div className="qg-wheel" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {models.map((md, i) => {
          const k = md.id.toLowerCase();
          const mask = "url(/images/modello-" + k + "/carrozzeria-" + k + "-2.png)";
          const col = colOf(md.id);
          const sp = (md.specs && md.specs.en) || {};
          return (
          <div key={md.id} ref={el => { cardsRef.current[i] = el; }} className={"qg-card" + (i === cur ? " on" : "")}
            onClick={() => { if (moved.current) return; const r = Math.round(wrap(i - Math.round(pos.current))); if (r) go(r); else choose(i); }}
            role="button" aria-label={md.tag}>
            {QG_BADGE[md.id] && <span className="qg-badge">{badgeTxt[QG_BADGE[md.id]]}</span>}
            <span className="qg-letter">{md.id}</span>
            <div className="qg-ph">
              <img src={"/images/modello-" + k + "/golf-cart-" + k + "-2.webp"} alt={t("Electric golf cart","Golf cart eléctrico","Golf cart elettrico") + " " + md.tag}
                loading={i < 2 || i === N - 1 ? "eager" : "lazy"} decoding="async" draggable="false"/>
              <div className="qg-paint" style={{ backgroundColor: col ? col.hex : "#FFFFFF", WebkitMaskImage: mask, maskImage: mask }}/>
            </div>
            <div className="qg-sw" onClick={e => e.stopPropagation()}>
              {palette.map(c => (
                <button key={c.code} className={col && col.code === c.code ? "sel" : ""} style={{ background: c.hex }}
                  aria-label={t(c.en, c.es, c.it)} title={t(c.en, c.es, c.it)}
                  onClick={(e) => { e.stopPropagation(); stopHint(); setCols(o => ({ ...o, [md.id]: c })); }}/>
              ))}
            </div>
            <div className="qg-info">
              <div className="qg-row">
                <div><div className="qg-tag">{md.tag}</div><div className="qg-nm">{t6("Model","Modelo","Modello","Modèle","Model","Модель")} {md.id}</div></div>
                <div className="qg-pr">{t("from","desde","da")}<b>${md.price.toLocaleString("en-US")}</b></div>
              </div>
              <div className="qg-chips">
                {sp.Motor && <span>{sp.Motor.replace(" AC","")}</span>}
                {sp.Range && <span>{sp.Range}</span>}
                <span>{QG_SEATS[md.id]} {t6("seats","plazas","posti","places","miejsc","мест")}</span>
              </div>
              <div className="qg-go">{t6("Tap to configure it","Toca para configurarlo","Tocca per configurarlo","Touchez pour le configurer","Dotknij, aby skonfigurować","Нажмите, чтобы настроить")} →</div>
            </div>
          </div>
        ); })}
        <button className="qg-arr l" onClick={() => go(-1)} aria-label={t6("Previous","Anterior","Precedente","Précédent","Poprzedni","Назад")}>‹</button>
        <button className="qg-arr r" onClick={() => go(1)} aria-label={t6("Next","Siguiente","Successivo","Suivant","Następny","Далее")}>›</button>
      </div>
      <div className="qp-dots" style={{display:"flex"}}>{models.map((md, i) => (<button key={md.id} className={i === cur ? "on" : ""} onClick={() => go(Math.round(wrap(i - Math.round(pos.current))))} aria-label={md.tag}/>))}</div>
    </div>
  );
}
// ── Consegnati da TAAAC: una scheda per ogni golf cart consegnato (home) ──
// Per aggiungere una consegna: nuova voce in DELIVERED; foto in /images/consegnati/<nome>.webp (900 px) e <nome>-sm.webp (420 px).
const DELIVERED = [
  { id: "c2p2-bayahibe", model: "C 2+2", place: "Bayahibe",
    photos: ["c2p2-bayahibe-1", "c2p2-bayahibe-2", "c2p2-bayahibe-3", "c2p2-bayahibe-4", "c2p2-bayahibe-5"] },
];
const DG_CSS = `
.dg{padding:40px 0 34px;border-top:1px solid #222;text-align:center}
.dg-k{color:#C9A84C;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin-bottom:8px}
.dg-h{color:#F5F0E8;font-size:clamp(1.3rem,4.6vw,1.9rem);font-weight:800;margin:0 0 20px;padding:0 20px}
.dg-row{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding:0 20px 6px;scrollbar-width:none}
.dg-row.one{justify-content:center}
.dg-row::-webkit-scrollbar{display:none}
.dg-it{flex:0 0 72vw;max-width:300px;scroll-snap-align:center;position:relative;border-radius:18px;overflow:hidden;border:1px solid rgba(201,168,76,.4);background:#141310;cursor:pointer;padding:0;text-align:left;font-family:inherit;box-shadow:0 14px 34px rgba(0,0,0,.5);transition:transform .25s}
.dg-it:hover{transform:translateY(-3px)}
.dg-it img{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:cover}
.dg-cap{position:absolute;left:0;right:0;bottom:0;padding:34px 14px 14px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.85));color:#F5F0E8}
.dg-cap b{display:block;font-size:17px;font-weight:800}
.dg-cap span{display:block;color:#E2C07A;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:3px}
.dg-cap i{display:inline-block;margin-top:8px;font-style:normal;color:#000;background:linear-gradient(135deg,#C9A84C,#E2C07A);border-radius:20px;padding:5px 12px;font-size:11.5px;font-weight:800}
.dg-num{position:absolute;top:10px;left:10px;background:rgba(0,0,0,.6);color:#E2C07A;border:1px solid rgba(201,168,76,.5);border-radius:14px;padding:3px 10px;font-size:11px;font-weight:800}
.dg-ov{position:fixed;inset:0;z-index:820;background:#0b0b0b;display:flex;flex-direction:column;animation:dgFade .2s ease}
.dg-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 14px 10px 18px}
.dg-tt{color:#F5F0E8;font-weight:800;font-size:16px;line-height:1.25;text-align:left}
.dg-tt span{display:block;color:#C9A84C;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;font-weight:700}
.dg-x{flex:0 0 auto;width:44px;height:44px;border-radius:50%;border:1px solid #444;background:#151515;color:#F5F0E8;font-size:22px;cursor:pointer}
.dg-main{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
.dg-main img{max-width:100%;max-height:100%;object-fit:contain}
.dg-nav{position:absolute;top:50%;margin-top:-23px;width:46px;height:46px;border-radius:50%;border:1px solid #444;background:rgba(15,15,15,.8);color:#F5F0E8;font-size:24px;cursor:pointer}
.dg-nav.l{left:10px}.dg-nav.r{right:10px}
.dg-th{display:flex;gap:8px;overflow-x:auto;padding:12px 14px calc(14px + env(safe-area-inset-bottom));justify-content:center;scrollbar-width:none}
.dg-th::-webkit-scrollbar{display:none}
.dg-th button{flex:0 0 auto;width:58px;height:58px;padding:0;border-radius:10px;overflow:hidden;border:2px solid transparent;background:#111;cursor:pointer;opacity:.6}
.dg-th button.on{border-color:#2ECC71;opacity:1}
.dg-th img{width:100%;height:100%;object-fit:cover;display:block}
@keyframes dgFade{from{opacity:0}to{opacity:1}}
@media (min-width:900px){.dg-it{flex:0 0 260px}}
@media (prefers-reduced-motion:reduce){.dg-ov{animation:none}.dg-it{transition:none}}
`;
function DeliveredGallery({ t6 }) {
  const [open, setOpen] = useState(null);   // indice della scheda aperta
  const [ph, setPh] = useState(0);          // foto mostrata nella scheda
  const touchX = useRef(null);
  const pushed = useRef(false);
  const cart = open !== null ? DELIVERED[open] : null;
  const np = cart ? cart.photos.length : 0;
  const close = () => { if (pushed.current) { pushed.current = false; window.history.back(); } setOpen(null); };
  const openCart = (i) => {
    setOpen(i); setPh(0);
    try { window.history.pushState({ page: "home", dg: 1 }, ""); pushed.current = true; } catch (e) { pushed.current = false; }
    track("delivered_open", { cart: DELIVERED[i].id });
  };
  useEffect(() => {
    if (open === null) return undefined;
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") setPh(i => (i + 1) % np); else if (e.key === "ArrowLeft") setPh(i => (i - 1 + np) % np); };
    const onPop = () => { pushed.current = false; setOpen(null); };   // tasto indietro del telefono
    window.addEventListener("keydown", onKey); window.addEventListener("popstate", onPop);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); window.removeEventListener("popstate", onPop); };
  }, [open, np]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!DELIVERED.length) return null;
  const delivered = (d) => t6("Delivered in ","Entregado en ","Consegnato a ","Livré à ","Dostarczony do ","Доставлен в ") + d.place;
  const modelLbl = (d) => t6("Model","Modelo","Modello","Modèle","Model","Модель") + " " + d.model;
  const nPhotos = (n) => n + " " + t6("photos","fotos","foto","photos","zdjęć","фото");
  return (
    <section className="dg">
      <style>{DG_CSS}</style>
      <div className="dg-k">{t6("Delivered by TAAAC","Entregados por TAAAC","Consegnati da TAAAC","Livrés par TAAAC","Dostarczone przez TAAAC","Доставлено TAAAC")}</div>
      <h2 className="dg-h">{t6("Golf carts delivered to our customers","Golf carts entregados a nuestros clientes","Golf cart consegnati ai nostri clienti","Golf carts livrés à nos clients","Golf carty dostarczone naszym klientom","Гольф-кары, доставленные нашим клиентам")}</h2>
      <div className={"dg-row" + (DELIVERED.length === 1 ? " one" : "")}>
        {DELIVERED.map((d, i) => (
          <button key={d.id} type="button" className="dg-it" onClick={() => openCart(i)} aria-label={modelLbl(d) + " · " + delivered(d)}>
            <img src={"/images/consegnati/" + d.photos[0] + "-sm.webp"} alt={"Golf cart TAAAC " + modelLbl(d) + " · " + delivered(d)} loading="lazy" decoding="async" width="420" height="560"/>
            <span className="dg-num">{i + 1}</span>
            <div className="dg-cap"><span>{delivered(d)}</span><b>{modelLbl(d)}</b><i>{nPhotos(d.photos.length)} →</i></div>
          </button>
        ))}
      </div>
      {cart && (
        <div className="dg-ov" role="dialog" aria-modal="true" aria-label={modelLbl(cart) + " · " + delivered(cart)}>
          <div className="dg-top">
            <div className="dg-tt"><span>{delivered(cart)}</span>{modelLbl(cart)}</div>
            <button type="button" className="dg-x" onClick={close} aria-label={t6("Close","Cerrar","Chiudi","Fermer","Zamknij","Закрыть")}>×</button>
          </div>
          <div className="dg-main"
            onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={e => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 45) setPh(i => (i + (dx < 0 ? 1 : -1) + np) % np); }}>
            <img src={"/images/consegnati/" + cart.photos[ph] + ".webp"} alt={"Golf cart TAAAC " + modelLbl(cart) + " · " + delivered(cart) + " · " + (ph + 1) + "/" + np}/>
            {np > 1 && <button type="button" className="dg-nav l" onClick={() => setPh(i => (i - 1 + np) % np)} aria-label="‹">‹</button>}
            {np > 1 && <button type="button" className="dg-nav r" onClick={() => setPh(i => (i + 1) % np)} aria-label="›">›</button>}
          </div>
          {np > 1 && (
            <div className="dg-th">
              {cart.photos.map((f, i) => (
                <button key={f} type="button" className={i === ph ? "on" : ""} onClick={() => setPh(i)} aria-label={(i + 1) + "/" + np}>
                  <img src={"/images/consegnati/" + f + "-sm.webp"} alt="" loading="lazy" decoding="async"/>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function QuickPick({ models, index, setIndex, onChoose, t, t6 }) {
  return (
    <div className="qp">
      <style>{QP_CSS}</style>
      <div className="qp-kicker">{t6("Choose your golf cart","Elige tu golf cart","Scegli il tuo golf cart","Choisissez votre golf cart","Wybierz swój wózek golfowy","Выберите свой гольф-кар")}</div>
      <ModelWheel models={models} index={index} setIndex={setIndex} onChoose={onChoose} t={t} t6={t6}/>
    </div>
  );
}

// Album nella scheda: foto principale (scorrimento col dito / frecce) + fila di miniature scorrevole.
// La miniatura della foto mostrata resta evidenziata e viene portata al centro della fila.
function ReadyAlbum({ photos, index, setIndex, onOpen, t6 }) {
  const touchX = useRef(null);
  const stripRef = useRef(null);
  const thumbRefs = useRef([]);
  const count = photos.length;
  const go = (d) => setIndex((index + d + count) % count);
  useEffect(() => {
    const strip = stripRef.current, th = thumbRefs.current[index];
    if (strip && th) strip.scrollTo({ left: th.offsetLeft - (strip.clientWidth - th.clientWidth) / 2, behavior: "smooth" });
  }, [index]);
  const arrow = {position:"absolute",top:"50%",transform:"translateY(-50%)",width:40,height:40,borderRadius:"50%",border:"1px solid #C9A84C66",background:"rgba(0,0,0,0.55)",color:"#E2C07A",fontSize:24,lineHeight:"36px",textAlign:"center",cursor:"pointer",padding:0};
  return (
    <div style={{width:"100%",maxWidth:420,margin:"0 auto 22px"}}>
      <div style={{position:"relative",borderRadius:14,overflow:"hidden",background:"#111",border:"1px solid #222",aspectRatio:"3 / 4"}}
        onTouchStart={(e)=>{touchX.current = e.touches[0].clientX;}}
        onTouchEnd={(e)=>{ if(touchX.current===null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if(Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
        <button onClick={onOpen} aria-label={t6("Open photo in full screen","Abrir foto a pantalla completa","Apri la foto a schermo intero","Ouvrir la photo en plein écran","Otwórz zdjęcie na pełnym ekranie","Открыть фото на весь экран")}
          style={{display:"block",width:"100%",height:"100%",padding:0,border:"none",background:"transparent",cursor:"zoom-in"}}>
          <img src={photos[index].src} alt={photos[index].alt} loading={index===0?"eager":"lazy"} decoding="async" style={{width:"100%",height:"100%",objectFit:"contain",display:"block"}}/>
        </button>
        <button onClick={()=>go(-1)} aria-label={t6("Previous photo","Foto anterior","Foto precedente","Photo précédente","Poprzednie zdjęcie","Предыдущее фото")} style={{...arrow,left:8}}>‹</button>
        <button onClick={()=>go(1)} aria-label={t6("Next photo","Foto siguiente","Foto successiva","Photo suivante","Następne zdjęcie","Следующее фото")} style={{...arrow,right:8}}>›</button>
        <span style={{position:"absolute",right:10,bottom:10,background:"rgba(0,0,0,0.7)",color:"#F5F0E8",border:"1px solid #C9A84C66",borderRadius:20,padding:"4px 10px",fontSize:12,fontWeight:700,pointerEvents:"none"}}>{index + 1} / {count}</span>
      </div>
      <div ref={stripRef} style={{display:"flex",gap:8,marginTop:10,overflowX:"auto",scrollbarWidth:"thin",padding:"2px 2px 6px"}}>
        {photos.map((p,i)=>(
          <button key={p.src} ref={(el)=>{thumbRefs.current[i]=el;}} onClick={()=>setIndex(i)} aria-label={(i+1)+" / "+count} aria-current={i===index}
            style={{flex:"0 0 auto",width:72,height:72,padding:0,borderRadius:10,overflow:"hidden",border:i===index?"2px solid #C9A84C":"2px solid #222",opacity:i===index?1:0.6,background:"#111",cursor:"pointer",transition:"opacity .2s, border-color .2s"}}>
            <img src={p.src} alt="" loading="lazy" decoding="async" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
          </button>
        ))}
      </div>
    </div>
  );
}

// Galleria a schermo intero per i modelli già configurati.
// L'indice della foto (readyPhoto) e l'apertura della galleria vivono nello stato di App per sopravvivere ai re-render.
function ReadyGallery({ photos, index, setIndex, onClose, t6 }) {
  const touchX = useRef(null);
  const count = photos.length;
  const go = useCallback((d) => setIndex((index + d + count) % count), [index, count, setIndex]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prevOverflow; };
  }, [go, onClose]);
  const arrow = {position:"absolute",top:"50%",transform:"translateY(-50%)",width:48,height:48,borderRadius:"50%",border:"1px solid #C9A84C66",background:"rgba(0,0,0,0.55)",color:"#E2C07A",fontSize:26,lineHeight:"44px",textAlign:"center",cursor:"pointer",padding:0};
  return (
    <div role="dialog" aria-modal="true" aria-label={t6("Photo gallery","Galería de fotos","Galleria foto","Galerie photos","Galeria zdjęć","Фотогалерея")}
      onClick={onClose}
      style={{position:"fixed",inset:0,zIndex:700,background:"rgba(0,0,0,0.94)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"56px 12px 16px"}}>
      <button onClick={(e)=>{e.stopPropagation();onClose();}} aria-label={t6("Close","Cerrar","Chiudi","Fermer","Zamknij","Закрыть")}
        style={{position:"absolute",top:12,right:12,width:44,height:44,borderRadius:"50%",border:"1px solid #444",background:"rgba(0,0,0,0.6)",color:"#F5F0E8",fontSize:22,cursor:"pointer"}}>✕</button>
      <div style={{position:"absolute",top:22,left:0,right:0,textAlign:"center",color:"#E2C07A",fontSize:13,fontWeight:700,letterSpacing:1,pointerEvents:"none"}}>{index + 1} / {count}</div>
      <div onClick={(e)=>e.stopPropagation()}
        onTouchStart={(e)=>{touchX.current = e.touches[0].clientX;}}
        onTouchEnd={(e)=>{ if(touchX.current===null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if(Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}
        style={{position:"relative",flex:1,width:"100%",maxWidth:900,display:"flex",alignItems:"center",justifyContent:"center",minHeight:0}}>
        <img src={photos[index].src} alt={photos[index].alt} decoding="async" style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain",borderRadius:10,userSelect:"none"}}/>
        <button onClick={()=>go(-1)} aria-label={t6("Previous photo","Foto anterior","Foto precedente","Photo précédente","Poprzednie zdjęcie","Предыдущее фото")} style={{...arrow,left:4}}>‹</button>
        <button onClick={()=>go(1)} aria-label={t6("Next photo","Foto siguiente","Foto successiva","Photo suivante","Następne zdjęcie","Следующее фото")} style={{...arrow,right:4}}>›</button>
      </div>
      <div onClick={(e)=>e.stopPropagation()} style={{display:"flex",gap:8,marginTop:12,overflowX:"auto",maxWidth:"100%",padding:"2px 4px"}}>
        {photos.map((p,i)=>(
          <button key={p.src} onClick={()=>setIndex(i)} aria-label={(i+1)+" / "+count}
            style={{flex:"0 0 auto",width:54,height:54,padding:0,borderRadius:8,overflow:"hidden",border:i===index?"2px solid #C9A84C":"2px solid transparent",opacity:i===index?1:0.55,background:"#111",cursor:"pointer"}}>
            <img src={p.src} alt="" loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const VALID_PAGES = ["home","about","configurator","service","maintenance","contact","faq","privacy","model-a","model-b","model-c","model-d","golf-carts-dominican-republic","golf-carts-bayahibe","golf-carts-punta-cana","guias","como-elegir-carrito-de-golf-republica-dominicana","bateria-litio-vs-plomo-carrito-de-golf","48v-vs-72v-carrito-de-golf","carrito-de-golf-2-4-o-6-plazas","que-revisar-antes-de-comprar-carrito-de-golf","mantenimiento-carrito-de-golf-cerca-del-mar","chooseMode","readyModels","blog","quickConfig"];
  const pathToPage = (pathname) => {
    const clean = pathname.replace(/^\/+|\/+$/g, "");
    if (!clean) return "home";
    if (clean === "modelli-configurati") return "readyModels";
    if (clean === "configura") return "quickConfig";
    return VALID_PAGES.includes(clean) ? clean : "home";
  };
  const pageToPath = (p) => {
    if (p === "home") return "/";
    if (p === "readyModels") return "/modelli-configurati";
    if (p === "quickConfig") return "/configura";
    return "/" + p;
  };

  // Helper riutilizzabile per link interni realmente crawlable (<a href> vero + navigazione SPA)
  // Mantiene: href reale (crawling, copia link, apertura in nuova scheda), click normale = navigazione SPA senza reload,
  // Ctrl/Cmd/Shift/Alt+click o click centrale = comportamento nativo del browser (mai intercettato).
  const navigateTo = (path, e) => {
    if (e && ((typeof e.button === "number" && e.button !== 0) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    if (e) e.preventDefault();
    setPage(pathToPage(path));
  };

  const [page, setPage] = useState(()=>{
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.has("configura")) return "configurator";
      return pathToPage(window.location.pathname);
    } catch(e) {}
    return "home";
  });
  const [step, setStep] = useState(0);
  const [readyPhoto, setReadyPhoto] = useState(0);
  const [readyGalleryOpen, setReadyGalleryOpen] = useState(false);
  // Sul telefono la home è già il percorso d'acquisto: Instagram fluttuante coprirebbe il golf cart
  // (Instagram resta nel piè di pagina).
  const narrowScreen = typeof window !== "undefined" && window.innerWidth < 700;
  const [lang, setLang] = useState(() => {
    try {
      const supported = ["en","es","it","fr","pl","ru"];
      const browserLangs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
      for (const bl of browserLangs) {
        const code = String(bl).slice(0,2).toLowerCase();
        if (supported.includes(code)) return code;
      }
    } catch(e) {}
    return "en";
  });
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [guidesOpen, setGuidesOpen] = useState(false);
  const selectLang = (code) => {
    setLang(code);
    setLangMenuOpen(false);
    try {
      if(typeof window.gtag === "function") {
        window.gtag("event", "language_selected", { language: code });
      }
    } catch(e) {}
  };
  const [cookieConsent, setCookieConsent] = useState(()=>{
    try { return localStorage.getItem("cookie_consent"); } catch(e) { return "accepted"; }
  });
  const [showOptionals, setShowOptionals] = useState(false);
  const [showSeatOpts, setShowSeatOpts] = useState(false);
  const [showSteerOpts, setShowSteerOpts] = useState(false);
  const [showWheelOpts, setShowWheelOpts] = useState(false);
  const [showWindOpts, setShowWindOpts] = useState(false);
  const [showBattOpts, setShowBattOpts] = useState(false);
  const [showMotorOpts, setShowMotorOpts] = useState(false);
  const [showOtherInch, setShowOtherInch] = useState(false);
  const [showGrass, setShowGrass] = useState(false);
  const [serviceNote, setServiceNote] = useState("");
  const [prevPage, setPrevPage] = useState("home");
  const [qpIndex, setQpIndex] = useState(0);
  const t = (en, es, it) => lang==="ru" ? ru(en) : lang==="fr" ? fr(en) : lang==="pl" ? pl(en) : lang==="es" ? es : lang==="it" ? it : en;
  // Estensione a 6 argomenti dello stesso identico pattern di t() sopra — usata solo per contenuto originale
  // (pagine SEO locali) dove servono traduzioni FR/PL/RU dedicate invece del fallback sui dizionari RU/FR/PL_DICT.
  const t6 = (en, es, it, fr, pl, ru) => lang==="ru" ? ru : lang==="fr" ? fr : lang==="pl" ? pl : lang==="es" ? es : lang==="it" ? it : en;
  const scrollTop = () => window.scrollTo({top:0, behavior:"smooth"});

  useEffect(() => {
    window.scrollTo({top:0, behavior:"instant"});
  }, [page, step]);

  useEffect(() => {
    if (cookieConsent === "accepted" && window.gtag) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
    }
  }, [cookieConsent]);

  const acceptCookies = () => {
    try { localStorage.setItem("cookie_consent", "accepted"); } catch(e) {}
    setCookieConsent("accepted");
  };
  const rejectCookies = () => {
    try { localStorage.setItem("cookie_consent", "rejected"); } catch(e) {}
    setCookieConsent("rejected");
  };

  const [showTip, setShowTip] = useState(false);
  const [sent, setSent] = useState(false);
  const [cfg, setCfg] = useState({
    model:null,seats:null,cartName:"",
    bodyColor:{code:"RAL 9010",hex:"#FFFFFF",it:"Bianco puro",es:"Blanco puro",en:"Pure white"},
    seatColor:{id:9,hex:"#F5F5DC",it:"Bianco crema",es:"Blanco crema",en:"Cream white"},
    battery:"48v150a-litio",motor:null,
    seatType:"standard",tire:"offroad-12",
    steering:"standard",windshield:"standard",
    optionals:["solar"],
    data:{nome:"",cognome:"",telefono:"",email:"",indirizzo:"",consegna:"",note:""},
  });

  const upd = (k,v) => setCfg(p=>({...p,[k]:v}));
  const cartDisplayName = (cfg.cartName && cfg.cartName.trim()) ? cfg.cartName.trim() : "Golf Cart";
  const tName = (en,es,it,fr,pl,ru) => {
    const templates = {en,es,it,fr,pl,ru};
    const template = templates[lang] || templates.en;
    return template.split("{name}").join(cartDisplayName);
  };
  const tNamePrefix = (en,es,it,fr,pl,ru) => {
    const templates = {en,es,it,fr,pl,ru};
    return templates[lang] || templates.en;
  };

  // Funzione SEO centralizzata: aggiorna title, meta description, canonical, og:*, twitter:*
  // Crea i tag se mancanti, li aggiorna se già presenti — mai duplicati.
  const setSEO = (title, description, path) => {
    try {
      document.title = title;
      const url = "https://www.taaac.solutions" + (path === "/" ? "/" : path);
      const setMetaByName = (name, content) => {
        let el = document.querySelector(`meta[name="${name}"]`);
        if(!el) { el = document.createElement("meta"); el.setAttribute("name", name); document.head.appendChild(el); }
        el.setAttribute("content", content);
      };
      const setMetaByProp = (prop, content) => {
        let el = document.querySelector(`meta[property="${prop}"]`);
        if(!el) { el = document.createElement("meta"); el.setAttribute("property", prop); document.head.appendChild(el); }
        el.setAttribute("content", content);
      };
      setMetaByName("description", description);
      setMetaByProp("og:title", title);
      setMetaByProp("og:description", description);
      setMetaByProp("og:url", url);
      setMetaByName("twitter:title", title);
      setMetaByName("twitter:description", description);
      let canonical = document.querySelector('link[rel="canonical"]');
      if(!canonical) { canonical = document.createElement("link"); canonical.setAttribute("rel", "canonical"); document.head.appendChild(canonical); }
      canonical.setAttribute("href", url);
    } catch(e) {}
  };

  // Structured data (Article + BreadcrumbList) per le sole pagine Guida — solo dati realmente disponibili
  // (nessuna data/autore/rating inventati). Rimuove lo script quando si esce da una pagina Guida.
  const GUIDE_HOME_LABEL = { en:"Home", es:"Inicio", it:"Home", fr:"Accueil", pl:"Strona główna", ru:"Главная" };
  const setGuideStructuredData = (headline, description, path, guidesTitle) => {
    try {
      const url = "https://www.taaac.solutions" + path;
      const homeLabel = GUIDE_HOME_LABEL[lang] || GUIDE_HOME_LABEL.en;
      const data = {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Article",
            "headline": headline,
            "description": description,
            "url": url,
            "inLanguage": lang,
            "publisher": { "@type": "Organization", "name": "TAAAC Solutions" }
          },
          {
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": homeLabel, "item": "https://www.taaac.solutions/" },
              { "@type": "ListItem", "position": 2, "name": guidesTitle, "item": "https://www.taaac.solutions/guias" },
              { "@type": "ListItem", "position": 3, "name": headline, "item": url }
            ]
          }
        ]
      };
      let el = document.getElementById("guide-structured-data");
      if(!el) { el = document.createElement("script"); el.id = "guide-structured-data"; el.type = "application/ld+json"; document.head.appendChild(el); }
      el.textContent = JSON.stringify(data);
    } catch(e) {}
  };
  const removeGuideStructuredData = () => {
    try {
      const el = document.getElementById("guide-structured-data");
      if(el) el.remove();
    } catch(e) {}
  };

  // Structured data (Product) per le pagine Modello — solo dati realmente disponibili in MODELS.
  // Nessuna disponibilita' dichiarata (i golf cart sono configurati su richiesta, non "in stock"),
  // nessuna valutazione/recensione inventata.
  const setProductStructuredData = (model, description, path) => {
    try {
      const url = "https://www.taaac.solutions" + path;
      const imageUrl = "https://www.taaac.solutions" + IMGS[model.imgKey];
      const modelName = model.name.split(" / ")[0];
      const data = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": modelName,
        "description": description,
        "image": imageUrl,
        "url": url,
        "brand": { "@type": "Brand", "name": "TAAAC Solutions" },
        "offers": {
          "@type": "Offer",
          "url": url,
          "priceCurrency": "USD",
          "price": String(model.price)
        }
      };
      let el = document.getElementById("product-structured-data");
      if(!el) { el = document.createElement("script"); el.id = "product-structured-data"; el.type = "application/ld+json"; document.head.appendChild(el); }
      el.textContent = JSON.stringify(data);
    } catch(e) {}
  };
  const removeProductStructuredData = () => {
    try {
      const el = document.getElementById("product-structured-data");
      if(el) el.remove();
    } catch(e) {}
  };

  // Structured data (LocalBusiness) per le due landing geografiche — solo dati realmente pubblici
  // (nessun indirizzo fisico: TAAAC Solutions opera online senza sede al pubblico).
  // areaServed riflette esattamente la zona reale gia' dichiarata nel testo del sito per ciascuna pagina.
  const setLocalBusinessStructuredData = (areaServed, description, path) => {
    try {
      const url = "https://www.taaac.solutions" + path;
      const data = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": "TAAAC Solutions",
        "description": description,
        "url": url,
        "telephone": "+18494100261",
        "areaServed": areaServed
      };
      let el = document.getElementById("localbusiness-structured-data");
      if(!el) { el = document.createElement("script"); el.id = "localbusiness-structured-data"; el.type = "application/ld+json"; document.head.appendChild(el); }
      el.textContent = JSON.stringify(data);
    } catch(e) {}
  };
  // Structured data (Service + offerte) per la pagina TAAAC Care — prezzi presi da CARE_PLANS, gli stessi mostrati in pagina.
  const setCareStructuredData = (description, path) => {
    try {
      const url = "https://www.taaac.solutions" + path;
      const data = {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "TAAAC Care",
        "serviceType": "Golf cart maintenance plans",
        "description": description,
        "url": url,
        "provider": { "@type": "Organization", "name": "TAAAC Solutions", "telephone": "+18494100261", "url": "https://www.taaac.solutions/" },
        "areaServed": ["Bayahibe", "La Romana"],
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "TAAAC Care",
          "itemListElement": CARE_PLANS.map(p => ({
            "@type": "Offer",
            "name": p.name,
            "url": url,
            "priceCurrency": "USD",
            "price": String(p.price),
            "priceSpecification": { "@type": "UnitPriceSpecification", "price": String(p.price), "priceCurrency": "USD", "unitText": "YEAR" }
          }))
        }
      };
      let el = document.getElementById("care-structured-data");
      if(!el) { el = document.createElement("script"); el.id = "care-structured-data"; el.type = "application/ld+json"; document.head.appendChild(el); }
      el.textContent = JSON.stringify(data);
    } catch(e) {}
  };
  const removeCareStructuredData = () => {
    try {
      const el = document.getElementById("care-structured-data");
      if(el) el.remove();
    } catch(e) {}
  };
  const removeLocalBusinessStructuredData = () => {
    try {
      const el = document.getElementById("localbusiness-structured-data");
      if(el) el.remove();
    } catch(e) {}
  };

  useEffect(() => {
    // Contenuti SEO localizzati EN/ES/IT per ogni pagina pubblica.
    // FR/PL/RU: le traduzioni SEO sono nei dizionari FR_DICT/PL_DICT/RU_DICT (chiave = testo inglese).
    const seoContent = {
      home: {
        title: t("Custom Electric Golf Carts in Bayahibe | TAAAC Solutions","Golf Carts Eléctricos Personalizados en Bayahibe | TAAAC Solutions","Golf Cart Elettrici Personalizzati a Bayahibe | TAAAC Solutions"),
        description: t("Discover custom electric golf carts in Bayahibe, La Romana, Dominican Republic. Choose your model, personalize your golf cart and contact TAAAC Solutions.","Golf carts eléctricos personalizados en Bayahibe y La Romana, República Dominicana. Elige tu modelo, personalízalo y contáctanos hoy mismo.","Golf cart elettrici su misura a Bayahibe e La Romana, Repubblica Dominicana. Scegli il modello, personalizzalo e contattaci per un preventivo."),
      },
      about: {
        title: t("About TAAAC Solutions | Electric Golf Carts Bayahibe","Sobre TAAAC Solutions | Golf Carts Eléctricos en Bayahibe","Chi Siamo | TAAAC Solutions Golf Cart Elettrici Bayahibe"),
        description: t("Learn about TAAAC Solutions, specializing in custom electric golf carts in Bayahibe and La Romana, Dominican Republic.","Conoce a TAAAC Solutions, especialistas en golf carts eléctricos personalizados en Bayahibe y La Romana, República Dominicana.","Scopri TAAAC Solutions, specialisti in golf cart elettrici personalizzati a Bayahibe e La Romana, Repubblica Dominicana."),
      },
      service: {
        title: t("Golf Cart Service & Repairs in Bayahibe | TAAAC Solutions","Servicio y Reparación de Golf Carts en Bayahibe | TAAAC Solutions","Assistenza e Riparazione Golf Cart a Bayahibe | TAAAC Solutions"),
        description: t("Golf cart maintenance, service and repairs in Bayahibe and La Romana, Dominican Republic. Contact TAAAC Solutions for assistance.","Mantenimiento, servicio técnico y reparación de golf carts en Bayahibe y La Romana, República Dominicana. Contáctanos para recibir asistencia.","Manutenzione, assistenza e riparazione golf cart a Bayahibe e La Romana, Repubblica Dominicana. Contattaci per richiedere assistenza tecnica."),
      },
      maintenance: {
        title: t("TAAAC Care Maintenance Plans in Bayahibe | TAAAC Solutions","Planes de Mantenimiento TAAAC Care en Bayahibe | TAAAC Solutions","Piani di Manutenzione TAAAC Care a Bayahibe | TAAAC Solutions"),
        description: t("Annual maintenance plans for electric golf carts in Bayahibe and La Romana, Dominican Republic: TAAAC Basic, TAAAC Care and TAAAC Care Plus with courtesy golf cart.","Planes de mantenimiento anual para golf carts eléctricos en Bayahibe y La Romana, República Dominicana: TAAAC Basic, TAAAC Care y TAAAC Care Plus con golf cart de cortesía.","Piani di manutenzione annuale per golf cart elettrici a Bayahibe e La Romana, Repubblica Dominicana: TAAAC Basic, TAAAC Care e TAAAC Care Plus con golf cart di cortesia."),
      },
      contact: {
        title: t("Contact TAAAC Solutions | Golf Carts in Bayahibe","Contacta a TAAAC Solutions | Golf Carts en Bayahibe","Contatta TAAAC Solutions | Golf Cart a Bayahibe"),
        description: t("Contact TAAAC Solutions for electric golf carts, customization, sales and assistance in Bayahibe and La Romana, Dominican Republic.","Contáctanos para conocer nuestros golf carts eléctricos, personalización, ventas y asistencia en Bayahibe y La Romana, República Dominicana.","Contattaci per i nostri golf cart elettrici, personalizzazione, vendita e assistenza a Bayahibe e La Romana, Repubblica Dominicana."),
      },
      faq: {
        title: t("Golf Cart FAQ | TAAAC Solutions Dominican Republic","Preguntas Frecuentes sobre Golf Carts | TAAAC Solutions","Domande Frequenti sui Golf Cart | TAAAC Solutions"),
        description: t("Answers to common questions about electric golf carts, batteries, maintenance, customization and delivery in the Dominican Republic.","Respuestas a las preguntas más frecuentes sobre golf carts eléctricos, baterías, mantenimiento, personalización y entrega en República Dominicana.","Risposte alle domande più frequenti su golf cart elettrici, batterie, manutenzione, personalizzazione e consegna in Repubblica Dominicana."),
      },
      privacy: {
        title: t("Privacy Policy | TAAAC Solutions","Política de Privacidad | TAAAC Solutions","Informativa Privacy | TAAAC Solutions"),
        description: t("Read the TAAAC Solutions privacy policy and learn how personal data is handled and protected.","Consulta la política de privacidad de TAAAC Solutions y descubre cómo protegemos y gestionamos tus datos personales.","Consulta l'informativa privacy di TAAAC Solutions e scopri come trattiamo e proteggiamo i tuoi dati personali."),
      },
      "model-a": {
        title: t("Model A Electric Golf Cart | TAAAC Solutions Dominican Republic","Golf Cart Eléctrico Modelo A | TAAAC Solutions República Dominicana","Golf Cart Elettrico Modello A | TAAAC Solutions Repubblica Dominicana"),
        description: t("Discover the TAAAC Solutions Model A electric golf cart. Custom configurations and accessories available in Bayahibe, La Romana, Dominican Republic.","Descubre el golf cart eléctrico Modelo A de TAAAC Solutions. Configuraciones y accesorios personalizados disponibles en Bayahibe, República Dominicana.","Scopri il golf cart elettrico Modello A di TAAAC Solutions. Configurazioni e accessori personalizzabili disponibili a Bayahibe, Repubblica Dominicana."),
      },
      "model-b": {
        title: t("Model B Off-Road Golf Cart | TAAAC Solutions Dominican Republic","Golf Cart Todoterreno Modelo B | TAAAC Solutions República Dominicana","Golf Cart Off-Road Modello B | TAAAC Solutions Repubblica Dominicana"),
        description: t("Discover the TAAAC Solutions Model B off-road electric golf cart, designed for versatility and customizable in Bayahibe, Dominican Republic.","Conoce el golf cart eléctrico todoterreno Modelo B de TAAAC Solutions, versátil y totalmente personalizable en Bayahibe, República Dominicana.","Scopri il golf cart elettrico off-road Modello B di TAAAC Solutions, versatile e personalizzabile, disponibile a Bayahibe, Repubblica Dominicana."),
      },
      "model-c": {
        title: t("Model C Sport Golf Cart | TAAAC Solutions Dominican Republic","Golf Cart Deportivo Modelo C | TAAAC Solutions República Dominicana","Golf Cart Sportivo Modello C | TAAAC Solutions Repubblica Dominicana"),
        description: t("Discover the sporty TAAAC Solutions Model C electric golf cart with customizable colors, seats and accessories in the Dominican Republic.","Descubre el golf cart eléctrico deportivo Modelo C de TAAAC Solutions, con colores, asientos y accesorios personalizables en República Dominicana.","Scopri il golf cart elettrico sportivo Modello C di TAAAC Solutions, con colori, sedili e accessori personalizzabili in Repubblica Dominicana."),
      },
      "model-d": {
        title: t("Model D Family Golf Cart | TAAAC Solutions Dominican Republic","Golf Cart Familiar Modelo D | TAAAC Solutions República Dominicana","Golf Cart Familiare Modello D | TAAAC Solutions Repubblica Dominicana"),
        description: t("Discover the TAAAC Solutions Model D family electric golf cart, designed for comfort and customizable in Bayahibe, Dominican Republic.","Descubre el golf cart eléctrico familiar Modelo D de TAAAC Solutions, pensado para el confort y personalizable en Bayahibe, República Dominicana.","Scopri il golf cart elettrico familiare Modello D di TAAAC Solutions, pensato per il comfort e personalizzabile a Bayahibe, Repubblica Dominicana."),
      },
      configurator: {
        title: t("Customize Your Electric Golf Cart | TAAAC Solutions Bayahibe","Personaliza tu Golf Cart Eléctrico | TAAAC Solutions Bayahibe","Personalizza il Tuo Golf Cart Elettrico | TAAAC Solutions Bayahibe"),
        description: t("Configure your electric golf cart online. Choose your model, colors, seats, wheels and accessories with TAAAC Solutions in Bayahibe.","Configura tu golf cart eléctrico en línea. Elige modelo, colores, asientos, ruedas y accesorios con TAAAC Solutions en Bayahibe, República Dominicana.","Configura online il tuo golf cart elettrico. Scegli modello, colori, sedili, ruote e accessori con TAAAC Solutions a Bayahibe, Repubblica Dominicana."),
      },
      "golf-carts-dominican-republic": {
        title: t6(
          "Golf Carts for Sale in Dominican Republic | TAAAC Solutions",
          "Carritos de Golf en República Dominicana | TAAAC Solutions",
          "Golf Cart in Repubblica Dominicana | TAAAC Solutions",
          "Voiturettes de Golf en République Dominicaine | TAAAC Solutions",
          "Wózki Golfowe na Dominikanie | TAAAC Solutions",
          "Гольф-кары в Доминиканской Республике | TAAAC Solutions"
        ),
        description: t6(
          "Custom electric golf carts available across the Dominican Republic, including Bayahibe, La Romana, Punta Cana and Cap Cana. Configure your TAAAC online.",
          "Carritos de golf eléctricos personalizables disponibles en República Dominicana, incluyendo Bayahibe, La Romana, Punta Cana y Cap Cana. Configura tu TAAAC online.",
          "Golf cart elettrici personalizzabili disponibili in Repubblica Dominicana, inclusi Bayahibe, La Romana, Punta Cana e Cap Cana. Configura il tuo TAAAC online.",
          "Voiturettes de golf électriques personnalisables disponibles en République Dominicaine, notamment à Bayahibe, La Romana, Punta Cana et Cap Cana. Configurez votre TAAAC en ligne.",
          "Personalizowane elektryczne wózki golfowe dostępne na Dominikanie, m.in. w Bayahibe, La Romana, Punta Cana i Cap Cana. Skonfiguruj swój TAAAC online.",
          "Персонализируемые электрические гольф-кары доступны по всей Доминиканской Республике, включая Bayahibe, La Romana, Punta Cana и Cap Cana. Настройте свой TAAAC онлайн."
        ),
      },
      "golf-carts-punta-cana": {
        title: t6("Golf Carts for Sale in Punta Cana & Bávaro | TAAAC Solutions","Carritos de Golf en Punta Cana y Bávaro | TAAAC Solutions","Golf Cart a Punta Cana e Bávaro | TAAAC Solutions","Voiturettes de Golf à Punta Cana et Bávaro | TAAAC Solutions","Wózki Golfowe w Punta Cana i Bávaro | TAAAC Solutions","Гольф-кары в Punta Cana и Bávaro | TAAAC Solutions"),
        description: t6("New electric golf carts for sale in Punta Cana, Bávaro and Cap Cana. Four customizable models with solar panel included, clear prices and delivery on request.","Carritos de golf eléctricos nuevos en venta en Punta Cana, Bávaro y Cap Cana. Cuatro modelos personalizables con panel solar incluido, precios claros y entrega bajo pedido.","Golf cart elettrici nuovi in vendita a Punta Cana, Bávaro e Cap Cana. Quattro modelli personalizzabili con pannello solare incluso, prezzi chiari e consegna su richiesta.","Voiturettes de golf électriques neuves à vendre à Punta Cana, Bávaro et Cap Cana. Quatre modèles personnalisables avec panneau solaire inclus, prix clairs et livraison sur demande.","Nowe elektryczne wózki golfowe na sprzedaż w Punta Cana, Bávaro i Cap Cana. Cztery personalizowane modele z panelem słonecznym, jasne ceny i dostawa na życzenie.","Новые электрические гольф-кары в Punta Cana, Bávaro и Cap Cana. Четыре настраиваемые модели с солнечной панелью, понятные цены и доставка по запросу."),
      },
      "golf-carts-bayahibe": {
        title: t6(
          "Golf Carts for Sale in Bayahibe & Dominicus | TAAAC Solutions",
          "Carritos de Golf en Bayahibe y Dominicus | TAAAC Solutions",
          "Golf Cart a Bayahibe e Dominicus | TAAAC Solutions",
          "Voiturettes de Golf à Bayahibe et Dominicus | TAAAC Solutions",
          "Wózki Golfowe w Bayahibe i Dominicus | TAAAC Solutions",
          "Гольф-кары в Bayahibe и Dominicus | TAAAC Solutions"
        ),
        description: t6(
          "Electric golf carts for sale in Bayahibe and Dominicus, with customizable models, online configurator and local support for La Romana and Casa de Campo.",
          "Carritos de golf eléctricos en Bayahibe y Dominicus, con modelos personalizables, configurador online y asistencia local para La Romana y Casa de Campo.",
          "Golf cart elettrici a Bayahibe e Dominicus, con modelli personalizzabili, configuratore online e assistenza locale per La Romana e Casa de Campo.",
          "Voiturettes de golf électriques à Bayahibe et Dominicus, avec modèles personnalisables, configurateur en ligne et assistance locale pour La Romana et Casa de Campo.",
          "Elektryczne wózki golfowe w Bayahibe i Dominicus, z personalizacją, konfiguracją online oraz lokalnym wsparciem dla La Romana i Casa de Campo.",
          "Электрические гольф-кары в Bayahibe и Dominicus, с персонализацией, онлайн-конфигуратором и локальной поддержкой для La Romana и Casa de Campo."
        ),
      },
      "guias": {
        title: t6(
          "Golf Cart Guides | TAAAC Solutions",
          "Guías de Golf Cart | TAAAC Solutions",
          "Guide Golf Cart | TAAAC Solutions",
          "Guides Golf Cart | TAAAC Solutions",
          "Poradniki Golf Cart | TAAAC Solutions",
          "Гайды по гольф-карам | TAAAC Solutions"
        ),
        description: t6(
          "Practical golf cart guides to help you choose, configure and understand electric golf carts in the Dominican Republic.",
          "Guías prácticas para ayudarte a elegir, configurar y conocer mejor los carritos de golf eléctricos en República Dominicana.",
          "Guide pratiche per aiutarti a scegliere, configurare e conoscere meglio i golf cart elettrici in Repubblica Dominicana.",
          "Des guides pratiques pour vous aider à choisir, configurer et mieux comprendre les voiturettes de golf électriques en République Dominicaine.",
          "Praktyczne poradniki, które pomogą Ci wybrać, skonfigurować i lepiej poznać elektryczne wózki golfowe na Dominikanie.",
          "Практические гайды, которые помогут выбрать, настроить и лучше понять электрические гольф-кары в Доминиканской Республике."
        ),
      },
      "quickConfig": {
        title: t6(
          "Configure your electric golf cart | TAAAC Solutions",
          "Configura tu carrito de golf eléctrico | TAAAC Solutions",
          "Configura il tuo golf cart elettrico | TAAAC Solutions",
          "Configurez votre voiturette de golf électrique | TAAAC Solutions",
          "Skonfiguruj swój elektryczny wózek golfowy | TAAAC Solutions",
          "Настройте свой электрический гольф-кар | TAAAC Solutions"
        ),
        description: t6(
          "Choose seats, colour and seats style of your electric golf cart in a few taps, with the price always in view.",
          "Elige plazas, color y estilo de asientos de tu carrito de golf eléctrico en pocos toques, con el precio siempre a la vista.",
          "Scegli posti, colore e stile dei sedili del tuo golf cart elettrico in pochi tocchi, con il prezzo sempre in vista.",
          "Choisissez places, couleur et style des sièges de votre voiturette électrique en quelques gestes, prix toujours visible.",
          "Wybierz miejsca, kolor i styl siedzeń swojego elektrycznego wózka golfowego w kilku dotknięciach, z ceną zawsze na widoku.",
          "Выберите места, цвет и стиль сидений электрического гольф-кара в несколько касаний, цена всегда на виду."
        ),
      },
      "blog": {
        title: t6(
          "Golf Cart Blog | TAAAC Solutions Dominican Republic",
          "Blog de Carritos de Golf | TAAAC Solutions República Dominicana",
          "Blog sui Golf Cart | TAAAC Solutions Repubblica Dominicana",
          "Blog Golf Cart | TAAAC Solutions République Dominicaine",
          "Blog o Wózkach Golfowych | TAAAC Solutions Dominikana",
          "Блог о гольф-карах | TAAAC Solutions Доминикана"
        ),
        description: t6(
          "News, tips and insights on electric golf carts in Bayahibe, Dominicus and the Dominican Republic from TAAAC Solutions.",
          "Noticias, consejos y novedades sobre carritos de golf eléctricos en Bayahibe, Dominicus y República Dominicana, por TAAAC Solutions.",
          "Novità, consigli e approfondimenti sui golf cart elettrici a Bayahibe, Dominicus e in Repubblica Dominicana, a cura di TAAAC Solutions.",
          "Actualités, conseils et analyses sur les voiturettes de golf électriques à Bayahibe, Dominicus et en République Dominicaine, par TAAAC Solutions.",
          "Aktualności, porady i ciekawostki o elektrycznych wózkach golfowych w Bayahibe, Dominicus i na Dominikanie od TAAAC Solutions.",
          "Новости, советы и материалы об электрических гольф-карах в Bayahibe, Dominicus и Доминиканской Республике от TAAAC Solutions."
        ),
      },
      "como-elegir-carrito-de-golf-republica-dominicana": {
        title: t6(
          "How to Choose a Golf Cart in the Dominican Republic | TAAAC",
          "Cómo Elegir un Carrito de Golf en República Dominicana | TAAAC",
          "Come Scegliere un Golf Cart nella Repubblica Dominicana | TAAAC",
          "Comment Choisir un Golf Cart en République Dominicaine | TAAAC",
          "Jak Wybrać Wózek Golfowy w Dominikanie | TAAAC",
          "Как Выбрать Гольф-кар в Доминиканской Республике | TAAAC"
        ),
        description: t6(
          "What golf cart should you choose in the Dominican Republic? Learn to evaluate battery, power, range, seats, terrain, maintenance and support before buying.",
          "¿Qué carrito de golf elegir en República Dominicana? Aprende a evaluar batería, potencia, autonomía, asientos, terreno, mantenimiento y asistencia antes de comprar.",
          "Quale golf cart scegliere in Repubblica Dominicana? Impara a valutare batteria, potenza, autonomia, posti, terreno, manutenzione e assistenza prima di comprare.",
          "Quel golf cart choisir en République Dominicaine ? Apprenez à évaluer la batterie, la puissance, l'autonomie, les places, le terrain, l'entretien et l'assistance avant d'acheter.",
          "Jaki wózek golfowy wybrać w Dominikanie? Naucz się oceniać baterię, moc, zasięg, liczbę miejsc, teren, konserwację i wsparcie przed zakupem.",
          "Какой гольф-кар выбрать в Доминиканской Республике? Узнайте, как оценить батарею, мощность, запас хода, количество мест, местность, обслуживание и поддержку перед покупкой."
        ),
      },
      "bateria-litio-vs-plomo-carrito-de-golf": {
        title: t6(
          "Lithium vs Lead Battery for a Golf Cart | TAAAC",
          "Batería de Litio vs Plomo para Carrito de Golf | TAAAC",
          "Batteria al Litio vs Piombo per un Golf Cart | TAAAC",
          "Batterie Lithium vs Plomb pour un Golf Cart | TAAAC",
          "Bateria Litowa czy Ołowiowa do Wózka Golfowego | TAAAC",
          "Литиевая или Свинцовая Батарея для Гольф-кара | TAAAC"
        ),
        description: t6(
          "Lithium or lead for a golf cart? Compare maintenance, weight, range, charging, BMS, cost and behavior in the Dominican Republic's climate.",
          "¿Litio o plomo para un carrito de golf? Compara mantenimiento, peso, autonomía, carga, BMS, coste y comportamiento en el clima de República Dominicana.",
          "Litio o piombo per un golf cart? Confronta manutenzione, peso, autonomia, ricarica, BMS, costo e comportamento nel clima della Repubblica Dominicana.",
          "Lithium ou plomb pour un golf cart ? Comparez entretien, poids, autonomie, charge, BMS, coût et comportement dans le climat de la République Dominicaine.",
          "Lit czy ołów do wózka golfowego? Porównaj konserwację, wagę, zasięg, ładowanie, BMS, koszt i zachowanie w klimacie Dominikany.",
          "Литий или свинец для гольф-кара? Сравните обслуживание, вес, запас хода, зарядку, BMS, стоимость и поведение в климате Доминиканской Республики."
        ),
      },
      "48v-vs-72v-carrito-de-golf": {
        title: t6(
          "48V vs 72V for a Golf Cart: Which Should You Choose? | TAAAC",
          "48V vs 72V para Carrito de Golf: ¿Cuál Elegir? | TAAAC",
          "48V vs 72V per un Golf Cart: Quale Scegliere? | TAAAC",
          "48V ou 72V pour un Golf Cart : Lequel Choisir ? | TAAAC",
          "48V vs 72V do Wózka Golfowego: Który Wybrać? | TAAAC",
          "48В против 72В для Гольф-кара: Что Выбрать? | TAAAC"
        ),
        description: t6(
          "48V or 72V for a golf cart? Discover the real differences in power, range, speed, slopes, battery, motor and use in the Dominican Republic.",
          "¿48V o 72V para un carrito de golf? Descubre diferencias en potencia, autonomía, velocidad, pendientes, batería, motor y uso en República Dominicana.",
          "48V o 72V per un golf cart? Scopri le differenze reali in potenza, autonomia, velocità, pendenze, batteria, motore e uso in Repubblica Dominicana.",
          "48V ou 72V pour un golf cart ? Découvrez les vraies différences en puissance, autonomie, vitesse, pentes, batterie, moteur et usage en République Dominicaine.",
          "48V czy 72V do wózka golfowego? Poznaj rzeczywiste różnice w mocy, zasięgu, prędkości, nachyleniach, baterii, silniku i zastosowaniu w Dominikanie.",
          "48В или 72В для гольф-кара? Узнайте реальные различия в мощности, запасе хода, скорости, уклонах, батарее, двигателе и использовании в Доминиканской Республике."
        ),
      },
      "carrito-de-golf-2-4-o-6-plazas": {
        title: t6(
          "2, 4, or 6-Seat Golf Cart: Which Should You Choose? | TAAAC",
          "Carrito de Golf de 2, 4 o 6 Plazas: ¿Cuál Elegir? | TAAAC",
          "Golf Cart da 2, 4 o 6 Posti: Quale Scegliere? | TAAAC",
          "Golf Cart 2, 4 ou 6 Places : Lequel Choisir ? | TAAAC",
          "Wózek Golfowy na 2, 4 czy 6 Miejsc: Który Wybrać? | TAAAC",
          "Гольф-кар на 2, 4 или 6 Мест: Что Выбрать? | TAAAC"
        ),
        description: t6(
          "2, 4, or 6-seat golf cart? Discover which configuration to choose based on passengers, space, weight, range, terrain and real use in the Dominican Republic.",
          "¿Carrito de golf de 2, 4 o 6 plazas? Descubre qué configuración elegir según pasajeros, espacio, peso, autonomía, terreno y uso en República Dominicana.",
          "Golf cart da 2, 4 o 6 posti? Scopri quale configurazione scegliere in base a passeggeri, spazio, peso, autonomia, terreno e uso reale in Repubblica Dominicana.",
          "Golf cart 2, 4 ou 6 places ? Découvrez quelle configuration choisir selon les passagers, l'espace, le poids, l'autonomie, le terrain et l'usage réel en République Dominicaine.",
          "Wózek golfowy na 2, 4 czy 6 miejsc? Dowiedz się, którą konfigurację wybrać w zależności od pasażerów, przestrzeni, wagi, zasięgu, terenu i rzeczywistego użytkowania w Dominikanie.",
          "Гольф-кар на 2, 4 или 6 мест? Узнайте, какую конфигурацию выбрать в зависимости от пассажиров, пространства, веса, запаса хода, местности и реального использования в Доминиканской Республике."
        ),
      },
      "que-revisar-antes-de-comprar-carrito-de-golf": {
        title: t6(
          "What to Check Before Buying a Golf Cart | Checklist TAAAC",
          "Qué Revisar Antes de Comprar un Carrito de Golf | Checklist TAAAC",
          "Cosa Controllare Prima di Comprare un Golf Cart | Checklist TAAAC",
          "Que Vérifier Avant d'Acheter un Golf Cart | Checklist TAAAC",
          "Co Sprawdzić Przed Zakupem Wózka Golfowego | Checklist TAAAC",
          "Что Проверить Перед Покупкой Гольф-кара | Чек-лист TAAAC"
        ),
        description: t6(
          "Buying a golf cart? Check battery, BMS, motor, controller, brakes, chassis, warranty, spare parts, service and real cost before deciding.",
          "¿Vas a comprar un carrito de golf? Revisa batería, BMS, motor, controlador, frenos, chasis, garantía, repuestos, servicio y coste real antes de decidir.",
          "Stai per comprare un golf cart? Controlla batteria, BMS, motore, controller, freni, telaio, garanzia, ricambi, assistenza e costo reale prima di decidere.",
          "Vous allez acheter un golf cart ? Vérifiez la batterie, le BMS, le moteur, le contrôleur, les freins, le châssis, la garantie, les pièces de rechange, le service et le coût réel avant de décider.",
          "Zamierzasz kupić wózek golfowy? Sprawdź baterię, BMS, silnik, kontroler, hamulce, podwozie, gwarancję, części zamienne, serwis i rzeczywisty koszt przed podjęciem decyzji.",
          "Собираетесь купить гольф-кар? Проверьте батарею, BMS, двигатель, контроллер, тормоза, шасси, гарантию, запчасти, сервис и реальную стоимость перед принятием решения."
        ),
      },
      "mantenimiento-carrito-de-golf-cerca-del-mar": {
        title: t6(
          "Golf Cart Maintenance Near the Sea | TAAAC Guide",
          "Mantenimiento de Carrito de Golf Cerca del Mar | Guía TAAAC",
          "Manutenzione Golf Cart Vicino al Mare | Guida TAAAC",
          "Entretien Golf Cart Près de la Mer | Guide TAAAC",
          "Konserwacja Wózka Golfowego nad Morzem | Poradnik TAAAC",
          "Обслуживание Гольф-кара у Моря | Гид TAAAC"
        ),
        description: t6(
          "Learn how to protect a golf cart from sea salt, humidity, sand and corrosion in the Dominican Republic. Chassis, battery, connectors, brakes, washing and maintenance.",
          "Aprende cómo proteger un carrito de golf del salitre, humedad, arena y corrosión en República Dominicana. Chasis, batería, conectores, frenos, lavado y mantenimiento.",
          "Impara a proteggere un golf cart da salsedine, umidità, sabbia e corrosione in Repubblica Dominicana. Telaio, batteria, connettori, freni, lavaggio e manutenzione.",
          "Apprenez à protéger un golf cart du sel marin, de l'humidité, du sable et de la corrosion en République Dominicaine. Châssis, batterie, connecteurs, freins, lavage et entretien.",
          "Dowiedz się, jak chronić wózek golfowy przed solą, wilgocią, piaskiem i korozją w Dominikanie. Podwozie, bateria, złącza, hamulce, mycie i konserwacja.",
          "Узнайте, как защитить гольф-кар от морской соли, влажности, песка и коррозии в Доминиканской Республике. Шасси, батарея, разъёмы, тормоза, мойка и обслуживание."
        ),
      },
    };

    const path = pageToPath(page);
    let title, description;
    if(page==="configurator") {
      // Titolo personalizzato solo se il cliente ha dato un nome al golf cart; altrimenti titolo SEO
      title = (cfg.cartName && cfg.cartName.trim()) ? `${t("Designing","Diseñando","Configurando")} ${cartDisplayName} 🚗` : seoContent.configurator.title;
      description = seoContent.configurator.description;
    } else {
      const entry = seoContent[page] || seoContent.home;
      title = entry.title;
      description = entry.description;
    }
    setSEO(title, description, path);

    const GUIDE_SLUGS = ["como-elegir-carrito-de-golf-republica-dominicana","bateria-litio-vs-plomo-carrito-de-golf","48v-vs-72v-carrito-de-golf","carrito-de-golf-2-4-o-6-plazas","que-revisar-antes-de-comprar-carrito-de-golf","mantenimiento-carrito-de-golf-cerca-del-mar"];
    if(GUIDE_SLUGS.includes(page)) {
      setGuideStructuredData(title, description, path, seoContent.guias.title);
    } else {
      removeGuideStructuredData();
    }

    const MODEL_PAGE_IDS = { "model-a":"A", "model-b":"B", "model-c":"C", "model-d":"D" };
    if(MODEL_PAGE_IDS[page]) {
      const pageModel = MODELS.find(m => m.id === MODEL_PAGE_IDS[page]);
      if(pageModel) setProductStructuredData(pageModel, description, path);
      else removeProductStructuredData();
    } else {
      removeProductStructuredData();
    }

    if(page === "golf-carts-dominican-republic") {
      setLocalBusinessStructuredData(["Dominican Republic"], description, path);
    } else if(page === "golf-carts-punta-cana") {
      setLocalBusinessStructuredData(["Punta Cana", "Bávaro", "Cap Cana"], description, path);
    } else if(page === "golf-carts-bayahibe") {
      setLocalBusinessStructuredData(["Bayahibe", "Dominicus", "Casa de Campo"], description, path);
    } else {
      removeLocalBusinessStructuredData();
    }

    if(page === "maintenance") setCareStructuredData(description, path);
    else removeCareStructuredData();
  }, [page, cartDisplayName, lang]);

  // Sincronizza l'indirizzo del browser con la pagina corrente
  useEffect(() => {
    try {
      const targetPath = pageToPath(page);
      if(window.location.pathname !== targetPath) {
        window.history.pushState({page}, "", targetPath);
      }
    } catch(e) {}
  }, [page]);

  // Analytics: passaggi del configuratore (1 = modello … 7 = riepilogo)
  useEffect(() => {
    if (page === "configurator") track("configurator_step", { step });
  }, [page, step]);

  // Analytics: ogni clic su un link WhatsApp del sito, con la pagina da cui parte
  const pageRef = useRef(page);
  pageRef.current = page;
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href*="wa.me/"]') : null;
      if (a) track("whatsapp_click", { page: pageRef.current });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Segnala a Google Analytics ogni cambio di pagina (necessario perché il sito è una SPA)
  useEffect(() => {
    try {
      if(typeof window.gtag === "function") {
        window.gtag("event", "page_view", {
          page_path: pageToPath(page),
          page_title: document.title,
        });
      }
    } catch(e) {}
  }, [page]);

  // Gestisce i tasti Avanti/Indietro del browser
  useEffect(() => {
    const onPopState = (e) => {
      const p = (e.state && e.state.page) || pathToPage(window.location.pathname);
      setPage(p);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const DRAFT_KEY = "golfcart_draft";
  const DRAFT_MAX_AGE = 5 * 24 * 60 * 60 * 1000; // 5 giorni

  const [resumeDraft, setResumeDraft] = useState(null);

  // Controlla, una sola volta all'avvio, se esiste una configurazione salvata valida
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if(raw) {
        const parsed = JSON.parse(raw);
        const isFresh = parsed.savedAt && (Date.now() - parsed.savedAt) < DRAFT_MAX_AGE;
        const hasProgress = parsed.cfg && (parsed.cfg.model || (parsed.cfg.cartName && parsed.cfg.cartName.trim()));
        if(isFresh && hasProgress) {
          setResumeDraft(parsed);
        } else {
          localStorage.removeItem(DRAFT_KEY);
        }
      }
    } catch(e) {}
  }, []);

  // Salva automaticamente la configurazione mentre l'utente naviga nel configuratore
  useEffect(() => {
    if(page !== "configurator") return;
    const hasProgress = cfg.model || (cfg.cartName && cfg.cartName.trim()) || step > -1;
    if(!hasProgress) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({cfg, step, savedAt: Date.now()}));
    } catch(e) {}
  }, [cfg, step, page]);

  const clearDraft = () => {
    try { localStorage.removeItem(DRAFT_KEY); } catch(e) {}
  };

  // Configurazione condivisa (/configurator?c=…): letta una sola volta all'apertura e mostrata nel riepilogo
  const [sharedCfg] = useState(() => {
    try {
      const code = new URLSearchParams(window.location.search).get("c");
      if (!code || pathToPage(window.location.pathname) !== "configurator") return null;
      return decodeCfg(code, { MODELS, SEATS_OPTIONS, RAL_COLORS, SEAT_COLORS, BATTERIES, MOTORS, SEAT_TYPES, TIRES, STEERING, WINDSHIELDS, OPTIONAL_ITEMS });
    } catch(e) { return null; }
  });
  useEffect(() => {
    if (!sharedCfg) return;
    setCfg(p => ({ ...p, ...sharedCfg }));
    setResumeDraft(null);
    setPage("configurator");
    setStep(7);
    track("shared_config_open", { model: sharedCfg.model, seats: sharedCfg.seats });
  }, [sharedCfg]); // eslint-disable-line react-hooks/exhaustive-deps

  // Posti da 6 a 12 sono ordinabili solo su richiesta (nessuna foto, prezzo "Su
  // Richiesta"), ma il motore di serie assegnato di default segue comunque la
  // stessa logica delle altre configurazioni.
  const defaultMotorFor = (mdl, seatsId) => {
    if(seatsId === "other") return "5kw";
    if(mdl === "A") {
      if(seatsId === "2") return "3.5kw";
      if(seatsId === "2+2" || seatsId === "4" || seatsId === "4+2") return "4kw";
      if(["6","6+2","8","8+2","10","10+2","12"].includes(seatsId)) return "5kw";
      return "4kw";
    }
    // Modelli B, C, D
    if(["6","6+2","8","10"].includes(seatsId)) return "5kw";
    return "4kw";
  };
  const motorPrice = (mdl, seatsId, motorId) => {
    if(motorId === "3.5kw") return 0;
    if(motorId === "4kw") return (mdl==="A" && seatsId==="2") ? 60 : 0;
    if(motorId === "5kw") {
      // Gratuito quando è già il motore di serie per quella configurazione posti.
      const fivekwIncluded = mdl==="A" ? ["6","6+2","8","8+2","10","10+2","12"] : ["6","6+2","8","10"];
      return (seatsId==="other" || fivekwIncluded.includes(seatsId)) ? 0 : 250;
    }
    if(motorId === "7.5kw") return 550;
    return 0;
  };
  const defaultBatteryFor = (seatsId) => "48v150a-litio";
  // returns a number (extra $) or the string "onrequest"
  const batteryPrice = (seatsId, batteryId) => {
    if(batteryId === "72v120a-litio") return 490;
    if(batteryId === "60v150a-litio") return 520;
    return 0; // 48v150a-litio (default) — costo interno $450, non mostrato come sovrapprezzo nel configuratore
  };
  // Prezzo del sedile in base al modello: su B/C/D si applica lo sconto (SEAT_TYPES.price),
  // sul Modello A resta il prezzo pieno (SEAT_TYPES.priceA), quando presente.
  const seatTypePrice = (modelId, seatId) => {
    const s = SEAT_TYPES.find(x => x.id === seatId);
    if(!s) return 0;
    if(modelId === "A" && typeof s.priceA === "number") return s.priceA;
    return s.price || 0;
  };
  const model = MODELS.find(m=>m.id===cfg.model);
  const totalPrice = () => {
    if(!model) return 0;
    let total = model.price;
    if(cfg.model && cfg.seats && SEAT_PRICE_EXTRA[cfg.model] && SEAT_PRICE_EXTRA[cfg.model][cfg.seats] !== undefined) {
      total += SEAT_PRICE_EXTRA[cfg.model][cfg.seats];
    }
    cfg.optionals.forEach(id => {
      const o = OPTIONAL_ITEMS.find(x => x.id === id);
      if(o && o.price) total += o.price;
    });
    const seatT = SEAT_TYPES.find(s => s.id === cfg.seatType);
    // Il sedile Sport è incluso di serie (gratis) sui Modelli B/C/D: il
    // sovrapprezzo va sommato solo se scelto come upgrade sul Modello A.
    const seatSportIncluded = cfg.seatType === "sport" && ["B","C","D"].includes(cfg.model);
    if(seatT && !seatSportIncluded) {
      const sp = seatTypePrice(cfg.model, cfg.seatType);
      if(sp) total += sp;
    }
    const steerT = STEERING.find(s => s.id === cfg.steering);
    // Il volante Sport è incluso di serie (gratis) sui Modelli B/C/D (unici
    // modelli per cui è selezionabile).
    const steerSportIncluded = cfg.steering === "sport" && ["B","C","D"].includes(cfg.model);
    if(steerT && steerT.price && !steerSportIncluded) total += steerT.price;
    const windT = WINDSHIELDS.find(w => w.id === cfg.windshield);
    if(windT && windT.price) total += windT.price;
    if(cfg.model && cfg.tire && TIRE_PRICE_EXTRA[cfg.model] && TIRE_PRICE_EXTRA[cfg.model][cfg.tire] !== undefined) {
      total += TIRE_PRICE_EXTRA[cfg.model][cfg.tire];
    }
    if(cfg.model && cfg.seats && cfg.motor) {
      total += motorPrice(cfg.model, cfg.seats, cfg.motor);
    }
    if(cfg.seats && cfg.battery) {
      const bp = batteryPrice(cfg.seats, cfg.battery);
      if(typeof bp === "number") total += bp;
    }
    return total;
  };
  const toggleOpt = id => {
    if(id==="solar") return;
    setCfg(p=>({...p,optionals:p.optionals.includes(id)?p.optionals.filter(x=>x!==id):[...p.optionals,id]}));
  };

  const S = {
    app:{minHeight:"100vh",background:C.bg,color:C.white,fontFamily:"'Segoe UI',system-ui,sans-serif"},
    nav:{background:"transparent",padding:"10px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",minHeight:60,flexWrap:"wrap",gap:8,position:"relative",zIndex:650},
    logo:{color:C.gold,fontWeight:900,fontSize:16,letterSpacing:2,cursor:"pointer",whiteSpace:"nowrap"},
    navLinks:{display:"flex",gap:4,flexWrap:"wrap"},
    navBtn:a=>({background:a?`${C.gold}22`:"transparent",color:a?C.gold:C.muted,border:a?`1px solid ${C.goldDim}`:"1px solid transparent",padding:"6px 10px",borderRadius:8,cursor:"pointer",fontSize:12,fontWeight:a?700:400}),
    goldBtn:{background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",border:"none",padding:"13px 28px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer"},
    outBtn:{background:"transparent",color:C.gold,border:"1.5px solid #C9A84C",padding:"11px 24px",borderRadius:12,fontSize:13,fontWeight:600,cursor:"pointer"},
    card:sel=>({background:sel?`${C.gold}11`:C.card,border:sel?"1.5px solid #C9A84C":"1.5px solid #222",borderRadius:16,padding:18,cursor:"pointer",transition:"all .2s"}),
    sec:{padding:"60px 20px",maxWidth:1100,margin:"0 auto"},
    title:{fontSize:"clamp(1.5rem,4vw,2.2rem)",fontWeight:800,color:C.white,marginBottom:4},
    grid2:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:18},
    grid3:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14},
    input:{width:"100%",background:C.surface,border:"1px solid #222",borderRadius:10,padding:"10px 13px",color:C.white,fontSize:13,outline:"none",boxSizing:"border-box"},
    stepDot:(a,d)=>({flex:"0 0 auto",padding:"4px 10px",borderRadius:20,fontSize:10,fontWeight:700,background:d?`${C.gold}33`:a?C.gold:C.surface,color:d?C.goldLight:a?"#000":C.muted,border:(d||a)?"1px solid #C9A84C":"1px solid #222",marginRight:4,whiteSpace:"nowrap"}),
    goldLine:{width:50,height:3,background:"linear-gradient(90deg,#C9A84C,transparent)",borderRadius:2,marginBottom:28},
  };

  function SummaryBar() {
    if(!cfg.model) return null;
    return (
      <div style={{background:"linear-gradient(135deg,#C9A84C18,#C9A84C08)",border:"1.5px solid #C9A84C66",borderRadius:11,padding:"11px 14px",marginBottom:18,display:"flex",flexWrap:"wrap",gap:10,alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,alignItems:"center"}}>
          <span style={{color:C.white,fontWeight:800,fontSize:11}}>🚗 {cartDisplayName}</span>
          <span style={{color:"#555"}}>|</span>
          <span style={{color:C.gold,fontWeight:700,fontSize:10}}>{t("Model","Modelo","Modello")} {cfg.model}</span>
          {cfg.seats&&<span style={{color:C.muted,fontSize:11}}>· {cfg.seats}</span>}
          {cfg.bodyColor&&<span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:9,height:9,borderRadius:"50%",background:cfg.bodyColor.hex,border:"1px solid #555",display:"inline-block"}}/><span style={{color:C.muted,fontSize:10}}>{cfg.bodyColor.code}</span></span>}
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{color:"#888",fontSize:8,fontWeight:600,letterSpacing:1,textTransform:"uppercase"}}>{t("Total","Total","Totale")}</div>
          {cfg.seats && SEAT_PRICE_EXTRA[cfg.model]?.[cfg.seats] === undefined
            ? <div style={{color:C.goldLight,fontWeight:900,fontSize:17,lineHeight:1.2}}>{t6("On request","Bajo pedido","Su richiesta","Sur demande","Na zamówienie","По запросу")}</div>
            : <div style={{color:C.goldLight,fontWeight:900,fontSize:22,lineHeight:1.1}}>${totalPrice().toLocaleString('en-US')} <span style={{fontSize:10,fontWeight:700}}>USD</span></div>}
        </div>
      </div>
    );
  }

  const navItems = [
    {id:"home",it:"Home",es:"Inicio",en:"Home"},
    {id:"about",it:"Chi Siamo",es:"Quiénes Somos",en:"About Us"},
    {id:"service",it:"Assistenza",es:"Asistencia",en:"Service"},
    {id:"maintenance",it:"Manutenzione",es:"Mantenimiento",en:"Maintenance"},
    {id:"contact",it:"Contatti",es:"Contacto",en:"Contact"},
  ];

  // Struttura del sotto-menu "Guías de Golf Cart" nel menu principale.
  // Le 3 categorie sono esclusivamente raggruppamenti visivi (non pagine, non route).
  const GUIDE_MENU_SECTIONS = [
    {
      cat: {en:"Choose Your Cart", es:"Elegir Tu Carrito", it:"Scegli il Tuo Carrito"},
      items: [
        {slug:"como-elegir-carrito-de-golf-republica-dominicana", en:"How to Choose a Golf Cart", es:"Cómo Elegir un Carrito de Golf", it:"Come Scegliere un Golf Cart"},
        {slug:"carrito-de-golf-2-4-o-6-plazas", en:"2, 4 or 6 Seats", es:"2, 4 o 6 Plazas", it:"2, 4 o 6 Posti"},
      ],
    },
    {
      cat: {en:"Battery & Power", es:"Batería y Potencia", it:"Batteria e Potenza"},
      items: [
        {slug:"bateria-litio-vs-plomo-carrito-de-golf", en:"Lithium vs Lead", es:"Litio vs Plomo", it:"Litio vs Piombo"},
        {slug:"48v-vs-72v-carrito-de-golf", en:"48V vs 72V", es:"48V vs 72V", it:"48V vs 72V"},
      ],
    },
    {
      cat: {en:"Buying & Maintenance", es:"Compra y Mantenimiento", it:"Acquisto e Manutenzione"},
      items: [
        {slug:"que-revisar-antes-de-comprar-carrito-de-golf", en:"What to Check Before Buying", es:"Qué Revisar Antes de Comprar", it:"Cosa Controllare Prima di Comprare"},
        {slug:"mantenimiento-carrito-de-golf-cerca-del-mar", en:"Caring for It Near the Sea", es:"Cómo Cuidarlo Cerca del Mar", it:"Come Curarlo Vicino al Mare"},
      ],
    },
  ];

  // Nuovo percorso d'acquisto (tappa 1): scelta del modello dalla Home.
  // Stesse impostazioni iniziali della scelta del modello nel configuratore (ConfiguratorPage, step 0);
  // porta alla schermata "Rendilo tuo" (tappa 2).
  const chooseModelQuick = (id, color) => {
    upd("model",id);
    upd("motor",defaultMotorFor(id,"2"));
    upd("battery",defaultBatteryFor("2"));
    upd("seats","2");
    upd("bodyColor",color||{code:"RAL 9010",hex:"#FFFFFF",it:"Bianco puro",es:"Blanco puro",en:"Pure white"});
    upd("seatType",id==="A"?"standard":"sport");
    upd("steering",id==="A"?"standard":"sport");
    upd("tire","offroad-12");
    setPrevPage(page);
    setPage("quickConfig");
    window.scrollTo({top:0});
  };

  function Home() {
    return (
      <div>
        <div className="qp-hero">
          <img src="/images/logo-taaac.jpg" alt="TAAAC Solutions" className="qp-logo"/>
          <h1 className="qp-h1">{t("Premium Golf Cart","Premium Golf Cart","Premium Golf Cart")}</h1>
          <div className="qp-claim">{t("Freedom is measured by the emotions you live along the way.","La libertad se mide por las emociones que vives en el camino.","La libertà si misura nelle emozioni che vivi lungo il percorso.")}</div>

          <QuickPick models={MODELS} index={qpIndex} setIndex={setQpIndex} onChoose={chooseModelQuick} t={t} t6={t6}/>

          <div className="qp-more">
            <button className="qp-chip" onClick={()=>setPage("readyModels")}>{t6("Choose a ready-for-delivery model","Elige un modelo de entrega inmediata","Scegli un modello pronta consegna","Choisir un modèle en livraison immédiate","Wybierz model dostępny od ręki","Выбрать модель из наличия")}</button>
          </div>
        </div>

        <DeliveredGallery t6={t6}/>

        <div style={{...S.sec,borderTop:"1px solid #222",paddingTop:40,paddingBottom:40,textAlign:"center"}}>
          <h2 style={{...S.title,marginBottom:8}}>
            {t6("Included from the start.","Incluido desde el inicio.","Incluso fin dall'inizio.","Inclus dès le départ.","W cenie od samego początku.","Включено с самого начала.")}
          </h2>
          <div style={{color:C.goldLight,fontSize:13,fontWeight:600,marginBottom:28}}>
            {t6("Every TAAAC comes with solar power included.","Cada TAAAC nace con energía solar incluida.","Ogni TAAAC nasce con l'energia solare inclusa.","Chaque TAAAC est livré avec l'énergie solaire incluse.","Każdy TAAAC ma energię słoneczną w cenie.","Каждый TAAAC поставляется с солнечной энергией в комплекте.")}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12,maxWidth:720,margin:"0 auto"}}>
            {[
              {icon:"☀️",
                title:t6("500 W Solar","Solar 500 W","Solare 500 W","Solaire 500 W","Solar 500 W","Солнечная панель 500 Вт"),
                sub:t6("Included","Incluido","Incluso","Inclus","W cenie","Включено")},
              {icon:"🤝",
                title:t6("Direct Assistance","Asistencia directa","Assistenza diretta","Assistance directe","Bezpośrednia pomoc","Прямая поддержка"),
                sub:t6("One direct contact from configuration to delivery.","Un contacto directo desde la configuración hasta la entrega.","Un contatto diretto dalla configurazione fino alla consegna.","Un contact direct de la configuration jusqu'à la livraison.","Jeden bezpośredni kontakt od konfiguracji aż po dostawę.","Один прямой контакт — от конфигурации до доставки.")},
              {icon:"🛡️",
                title:t6("12-Month Warranty","Garantía 12 meses","Garanzia 12 mesi","Garantie 12 mois","12 miesięcy gwarancji","Гарантия 12 месяцев"),
                sub:t6("On the vehicle · 5 years on the battery","En el vehículo · 5 años en la batería","Sul veicolo · 5 anni sulla batteria","Sur le véhicule · 5 ans sur la batterie","Na pojazd · 5 lat na baterię","На автомобиль · 5 лет на батарею")},
              {icon:"🎨",
                title:t6("Customizable","Personalizable","Personalizzabile","Personnalisable","Personalizowany","Настраиваемый"),
                sub:t6("Your choices","Tú eliges","Scegli tu","À vous de choisir","Ty wybierasz","Вы выбираете")},
            ].map((card,i)=>(
              <div key={i} style={{background:C.card,border:"1px solid #222",borderRadius:14,padding:"16px 12px"}}>
                <div style={{fontSize:24,marginBottom:6}}>{card.icon}</div>
                <div style={{color:C.gold,fontWeight:700,fontSize:13,marginBottom:2}}>{card.title}</div>
                <div style={{color:C.muted,fontSize:12.5}}>{card.sub}</div>
              </div>
            ))}
          </div>
          <div style={{color:C.muted,fontSize:13.5,fontStyle:"italic",marginTop:24,maxWidth:560,marginLeft:"auto",marginRight:"auto"}}>
            {t6("The starting price already includes the essentials. Customize only what you want to change or add.","El precio inicial ya incluye lo esencial. Personaliza solo lo que quieras cambiar o añadir.","Il prezzo iniziale include già l'essenziale. Personalizza solo ciò che vuoi cambiare o aggiungere.","Le prix de départ inclut déjà l'essentiel. Personnalisez uniquement ce que vous souhaitez modifier ou ajouter.","Cena początkowa obejmuje już najważniejsze elementy. Personalizuj tylko to, co chcesz zmienić lub dodać.","Начальная цена уже включает всё необходимое. Настраивайте только то, что хотите изменить или добавить.")}
          </div>
        </div>

      </div>
    );
  }

  function Service() {
    const [selServices, setSelServices] = useState([]);
    const [altroText, setAltroText] = useState("");
    const services = [
      {icon:"🔋",en:"Battery Check",es:"Control de Baterías",it:"Controllo Batterie"},
      {icon:"🛑",en:"Brakes",es:"Frenos",it:"Freni"},
      {icon:"🛞",en:"Tires",es:"Neumáticos",it:"Pneumatici"},
      {icon:"⚡",en:"Electrical System",es:"Sistema Eléctrico",it:"Impianto Elettrico"},
      {icon:"🧹",en:"Professional Cleaning",es:"Limpieza Profesional",it:"Pulizia Professionale"},
      {icon:"🔧",en:"General Inspection",es:"Inspección General",it:"Ispezione Generale"},
      {icon:"⚙️",en:"Electric Motor Repair",es:"Reparación Motor Eléctrico",it:"Riparazione Motore Elettrico"},
      {icon:"🔄",en:"Steering Repair",es:"Reparación de Dirección",it:"Riparazione Sterzo"},
      {icon:"🎨",en:"Bodywork",es:"Carrocería",it:"Carrozzeria"},
    ];
    const toggleSvc = (id) => setSelServices(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
    const altroSel = selServices.includes("altro");

    const handleBook = () => {
      const svcList = selServices.filter(x=>x!=="altro").map(id=>{
        const s = services.find(x=>x.en===id);
        return s ? t(s.en,s.es,s.it) : id;
      });
      if(altroSel && altroText.trim()) svcList.push(altroText.trim());
      if(svcList.length===0){ alert(t("Please select at least one service","Selecciona al menos un servicio","Seleziona almeno un servizio")); return; }
      setServiceNote("SERVICE BOOKING:\n" + svcList.map(s=>"- "+s).join("\n"));
      setPage("serviceConfirm");
    };

    return (
      <div style={S.sec}>
        <div style={{color:C.gold,fontSize:10,letterSpacing:4,fontWeight:700,marginBottom:14,textTransform:"uppercase"}}>{t("Service & Repairs","Asistencia y Reparaciones","Assistenza & Riparazioni")}</div>
        <h1 style={S.title}>{t("Assistance & Repairs","Asistencia y Reparaciones","Assistenza e Riparazioni")}</h1>
        <div style={S.goldLine}/>

        <div style={{marginBottom:40}}>
          <h2 style={{...S.title,fontSize:"clamp(1.3rem,3.4vw,1.8rem)",marginBottom:10}}>
            {t6("Support continues after delivery.","El soporte continúa después de la entrega.","Il supporto continua anche dopo la consegna.","L'assistance continue après la livraison.","Wsparcie trwa również po dostawie.","Поддержка продолжается и после доставки.")}
          </h2>
          <p style={{color:C.muted,fontSize:14,lineHeight:1.7,maxWidth:640,marginBottom:28}}>
            {t6("From warranty support to maintenance, diagnostics and replacement parts, we stay available to help keep your TAAAC running.","Desde la garantía hasta el mantenimiento, el diagnóstico y los repuestos, seguimos disponibles para ayudarte a mantener tu TAAAC en marcha.","Dalla garanzia alla manutenzione, alla diagnosi e ai ricambi, restiamo a disposizione per aiutarti a mantenere operativo il tuo TAAAC.","De la garantie à l'entretien, au diagnostic et aux pièces de rechange, nous restons disponibles pour vous aider à maintenir votre TAAAC opérationnel.","Od obsługi gwarancyjnej po konserwację, diagnostykę i części zamienne — pozostajemy do dyspozycji, aby pomóc utrzymać Twój TAAAC w sprawności.","От гарантийной поддержки до обслуживания, диагностики и запасных частей — мы остаёмся на связи, чтобы помочь вашему TAAAC оставаться в рабочем состоянии.")}
          </p>

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14,marginBottom:32}}>
            {[
              {icon:"🛡️",
                title:t6("Warranty Support","Soporte de garantía","Assistenza in garanzia","Assistance sous garantie","Wsparcie gwarancyjne","Гарантийная поддержка"),
                desc:t6("Direct assistance for issues covered by your TAAAC warranty.","Atención directa para los problemas cubiertos por la garantía de tu TAAAC.","Assistenza diretta per i problemi coperti dalla garanzia del tuo TAAAC.","Assistance directe pour les problèmes couverts par la garantie de votre TAAAC.","Bezpośrednia pomoc w przypadku problemów objętych gwarancją Twojego TAAAC.","Прямая помощь по вопросам, покрываемым гарантией вашего TAAAC.")},
              {icon:"🔍",
                title:t6("Maintenance & Diagnostics","Mantenimiento y diagnóstico","Manutenzione e diagnosi","Entretien et diagnostic","Konserwacja i diagnostyka","Обслуживание и диагностика"),
                desc:t6("We help identify problems, plan maintenance and determine the right solution before unnecessary parts are replaced.","Te ayudamos a identificar problemas, planificar el mantenimiento y encontrar la solución adecuada antes de sustituir piezas innecesariamente.","Ti aiutiamo a identificare i problemi, pianificare la manutenzione e individuare la soluzione corretta prima di sostituire componenti inutilmente.","Nous vous aidons à identifier les problèmes, planifier l'entretien et trouver la bonne solution avant de remplacer inutilement des pièces.","Pomagamy zidentyfikować problem, zaplanować konserwację i dobrać właściwe rozwiązanie przed niepotrzebną wymianą części.","Мы помогаем определить проблему, спланировать обслуживание и подобрать правильное решение до ненужной замены деталей.")},
              {icon:"🧰",
                title:t6("Parts & Repairs","Repuestos y reparaciones","Ricambi e riparazioni","Pièces et réparations","Części i naprawy","Запчасти и ремонт"),
                desc:t6("Support for replacement parts, compatible components and repairs when your golf cart needs attention.","Soporte para repuestos, componentes compatibles y reparaciones cuando tu golf cart necesita atención.","Supporto per ricambi, componenti compatibili e riparazioni quando il tuo golf cart necessita di un intervento.","Assistance pour les pièces de rechange, les composants compatibles et les réparations lorsque votre golf cart nécessite une intervention.","Pomoc w zakresie części zamiennych, kompatybilnych komponentów i napraw, gdy Twój golf cart wymaga interwencji.","Помощь с запасными частями, совместимыми компонентами и ремонтом, когда вашему гольф-кару требуется обслуживание.")},
            ].map((area,i)=>(
              <div key={i} style={{...S.card(false)}}>
                <div style={{fontSize:24,marginBottom:8}}>{area.icon}</div>
                <div style={{color:C.gold,fontWeight:700,fontSize:14,marginBottom:6}}>{area.title}</div>
                <div style={{color:C.muted,fontSize:13.5,lineHeight:1.6}}>{area.desc}</div>
              </div>
            ))}
          </div>

          <div style={{background:C.card,border:"1px solid #222",borderRadius:16,padding:24,marginBottom:20}}>
            <div style={{color:C.gold,fontWeight:700,fontSize:15,marginBottom:8}}>
              📦 {t6("Critical parts, closer when you need them.","Repuestos esenciales, más cerca cuando los necesitas.","Ricambi essenziali, più vicini quando servono.","Les pièces essentielles, plus proches lorsque vous en avez besoin.","Najważniejsze części bliżej, gdy ich potrzebujesz.","Ключевые запчасти ближе, когда они вам нужны.")}
            </div>
            <p style={{color:C.muted,fontSize:13,lineHeight:1.7,marginBottom:12}}>
              {t6("We keep a selected stock of frequently needed and critical components for TAAAC models. When a part is used, we can replenish the stock through our supply channel.","Mantenemos una selección de componentes críticos y de uso frecuente para los modelos TAAAC. Cuando utilizamos una pieza, podemos reponer el stock a través de nuestro canal de suministro.","Manteniamo una selezione di componenti critici e più frequentemente necessari per i modelli TAAAC. Quando utilizziamo un ricambio, possiamo reintegrare la scorta attraverso il nostro canale di fornitura.","Nous conservons une sélection de composants critiques et fréquemment nécessaires pour les modèles TAAAC. Lorsqu'une pièce est utilisée, nous pouvons réapprovisionner le stock par notre canal d'approvisionnement.","Utrzymujemy wybrany zapas najważniejszych i częściej potrzebnych komponentów do modeli TAAAC. Po wykorzystaniu części możemy uzupełnić zapas poprzez nasz kanał dostaw.","Мы поддерживаем выбранный запас наиболее важных и часто необходимых компонентов для моделей TAAAC. После использования детали запас может быть пополнен через наш канал поставок.")}
            </p>
            <p style={{color:C.muted,fontSize:13.5,lineHeight:1.6,fontStyle:"italic",margin:0}}>
              {t6("If a specific component is not in local stock, we help identify and source the correct part for your TAAAC.","Si un componente específico no está disponible en nuestro stock local, te ayudamos a identificar y conseguir la pieza correcta para tu TAAAC.","Se un componente specifico non è disponibile nella nostra scorta locale, ti aiutiamo a identificare e reperire il ricambio corretto per il tuo TAAAC.","Si un composant spécifique n'est pas disponible dans notre stock local, nous vous aidons à identifier et obtenir la pièce adaptée à votre TAAAC.","Jeśli konkretnego komponentu nie ma w lokalnym zapasie, pomagamy zidentyfikować i pozyskać właściwą część do Twojego TAAAC.","Если нужного компонента нет в локальном запасе, мы поможем определить и заказать подходящую деталь для вашего TAAAC.")}
            </p>
          </div>

          <div style={{marginBottom:28}}>
            <div style={{color:C.gold,fontWeight:700,fontSize:13,letterSpacing:1,textTransform:"uppercase",marginBottom:14}}>
              {t6("How assistance works","Cómo funciona la asistencia","Come funziona l'assistenza","Comment fonctionne l'assistance","Jak działa wsparcie","Как работает поддержка")}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}>
              {[
                {step:t6("Contact us","Contáctanos","Contattaci","Contactez-nous","Skontaktuj się z nami","Свяжитесь с нами"),
                  desc:t6("Tell us what is happening and, when useful, send photos or a short video.","Explícanos qué ocurre y, cuando sea útil, envíanos fotos o un breve vídeo.","Spiegaci cosa sta succedendo e, quando utile, inviaci foto o un breve video.","Expliquez-nous le problème et, si utile, envoyez-nous des photos ou une courte vidéo.","Opisz problem i, jeśli to pomocne, prześlij zdjęcia lub krótki film.","Опишите проблему и, при необходимости, отправьте фотографии или короткое видео.")},
                {step:t6("We assess it","Lo evaluamos","Valutiamo il problema","Nous l'évaluons","Oceniamy problem","Мы оцениваем проблему"),
                  desc:t6("We identify the likely issue and the most appropriate next step.","Identificamos la causa probable y el siguiente paso más adecuado.","Identifichiamo la possibile causa e il passo successivo più appropriato.","Nous identifions la cause probable et l'étape suivante la plus appropriée.","Określamy prawdopodobną przyczynę i odpowiedni kolejny krok.","Мы определяем вероятную причину и наиболее подходящий следующий шаг.")},
                {step:t6("We coordinate the solution","Coordinamos la solución","Coordiniamo la soluzione","Nous coordonnons la solution","Koordynujemy rozwiązanie","Мы координируем решение"),
                  desc:t6("Maintenance, repair or replacement part — depending on what your golf cart actually needs.","Mantenimiento, reparación o repuesto, según lo que realmente necesite tu golf cart.","Manutenzione, riparazione o ricambio, in base a ciò di cui il tuo golf cart ha realmente bisogno.","Entretien, réparation ou pièce de rechange, selon les besoins réels de votre golf cart.","Konserwacja, naprawa lub część zamienna — zależnie od rzeczywistych potrzeb Twojego golf carta.","Обслуживание, ремонт или запасная часть — в зависимости от того, что действительно требуется вашему гольф-кару.")},
              ].map((s,i)=>(
                <div key={i} style={{background:"#0000002a",border:"1px solid #C9A84C33",borderRadius:14,padding:"18px 14px"}}>
                  <div style={{width:26,height:26,borderRadius:"50%",background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",fontWeight:800,fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10}}>{i+1}</div>
                  <div style={{color:C.white,fontWeight:700,fontSize:13,marginBottom:5}}>{s.step}</div>
                  <div style={{color:C.muted,fontSize:13,lineHeight:1.5}}>{s.desc}</div>
                </div>
              ))}
            </div>
          </div>


          <a href={"https://wa.me/18494100261?text="+encodeURIComponent(t6("Good morning, I have a question about assistance.","Buenos días, tengo una pregunta sobre la asistencia.","Buongiorno, ho una domanda sull'assistenza.","Bonjour, j'ai une question sur l'assistance.","Dzień dobry, mam pytanie dotyczące pomocy technicznej.","Здравствуйте, у меня вопрос по поводу поддержки."))} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:"transparent",color:"#25D366",border:"1.5px solid #25D366",borderRadius:14,padding:"14px 20px",fontSize:14,fontWeight:700,textDecoration:"none",marginBottom:12}}>
            <svg viewBox="0 0 32 32" width="18" height="18" fill="#25D366"><path d="M16.001 3C9.373 3 4 8.373 4 15c0 2.625.86 5.055 2.312 7.031L4 29l7.157-2.281A11.94 11.94 0 0 0 16.001 27C22.628 27 28 21.627 28 15S22.628 3 16.001 3zm0 2c5.523 0 10 4.477 10 10s-4.477 10-10 10a9.96 9.96 0 0 1-5.086-1.398l-.365-.217-3.789 1.207 1.229-3.693-.239-.38A9.96 9.96 0 0 1 6 15c0-5.523 4.478-10 10.001-10zm-3.61 5.06c-.198 0-.52.074-.792.372-.271.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.075.148.198 2.057 3.278 5.076 4.462 2.516.988 3.028.792 3.575.743.546-.05 1.762-.72 2.01-1.414.247-.694.247-1.29.173-1.414-.074-.124-.271-.198-.568-.347-.297-.148-1.762-.87-2.036-.968-.273-.099-.472-.148-.67.148-.198.297-.767.968-.94 1.166-.173.198-.347.223-.644.074-.297-.148-1.253-.462-2.387-1.472-.883-.788-1.48-1.762-1.653-2.06-.173-.297-.019-.457.13-.605.134-.133.297-.347.446-.52.148-.174.198-.298.297-.496.099-.198.05-.372-.025-.52-.074-.148-.67-1.613-.918-2.208-.242-.583-.487-.504-.67-.513-.173-.008-.371-.01-.57-.01z"/></svg>
            {t6("Need assistance? Contact us on WhatsApp","¿Necesitas asistencia? Contáctanos por WhatsApp","Hai bisogno di assistenza? Contattaci su WhatsApp","Besoin d'assistance ? Contactez-nous sur WhatsApp","Potrzebujesz pomocy? Skontaktuj się z nami przez WhatsApp","Нужна помощь? Свяжитесь с нами в WhatsApp")}
          </a>
          <div style={{color:C.muted,fontSize:13,textAlign:"center",opacity:0.8}}>
            {t6("Support remains available after the warranty period.","El soporte sigue disponible después del período de garantía.","Il supporto resta disponibile anche dopo il periodo di garanzia.","L'assistance reste disponible après la période de garantie.","Wsparcie pozostaje dostępne również po okresie gwarancyjnym.","Поддержка остаётся доступной и после окончания гарантийного периода.")}
          </div>
        </div>

        <p style={{color:C.muted,fontSize:13,marginBottom:20}}>{t("Select one or more services","Selecciona uno o más servicios","Seleziona uno o più servizi")}</p>
        <div style={S.grid2}>
          {services.map(svc=>{
            const sel = selServices.includes(svc.en);
            return (
              <div key={svc.en}
                onClick={()=>toggleSvc(svc.en)}
                style={{...S.card(sel),display:"flex",alignItems:"center",gap:14,cursor:"pointer",transition:"all .15s"}}>
                <span style={{fontSize:24}}>{svc.icon}</span>
                <div style={{flex:1}}>
                  <div style={{color:sel?C.gold:C.white,fontWeight:700,fontSize:14}}>{t(svc.en,svc.es,svc.it)}</div>
                </div>
                {sel && <span style={{color:C.gold,fontSize:18}}>✓</span>}
              </div>
            );
          })}

          {/* Casella ALTRO */}
          <div
            onClick={()=>toggleSvc("altro")}
            style={{...S.card(altroSel),display:"flex",alignItems:"center",gap:14,cursor:"pointer",transition:"all .15s"}}>
            <span style={{fontSize:24}}>✏️</span>
            <div style={{flex:1}}>
              <div style={{color:altroSel?C.gold:C.white,fontWeight:700,fontSize:14}}>{t("Other","Otro","Altro")}</div>
            </div>
            {altroSel && <span style={{color:C.gold,fontSize:18}}>✓</span>}
          </div>
        </div>

        {/* Campo testo se ALTRO selezionato */}
        {altroSel && (
          <div style={{marginTop:16}}>
            <textarea
              placeholder={t("Describe what you need...","Describe lo que necesitas...","Descrivi cosa ti serve...")}
              value={altroText}
              onChange={e=>setAltroText(e.target.value)}
              style={{width:"100%",background:"#111",border:"1.5px solid #C9A84C",borderRadius:10,padding:"12px 14px",color:"#F5F0E8",fontSize:13,outline:"none",boxSizing:"border-box",minHeight:80,resize:"vertical",fontFamily:"inherit"}}
            />
          </div>
        )}

        <div style={{marginTop:28,display:"flex",gap:12,flexWrap:"wrap"}}>
          <button
            onClick={handleBook}
            style={{flex:1,minWidth:160,background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",border:"none",borderRadius:14,padding:"14px 20px",fontSize:14,fontWeight:800,cursor:"pointer",letterSpacing:.5}}>
            📅 {t("Book","Reservar","Prenota")}
          </button>
          <button
            onClick={()=>{setPrevPage("service");setPage("contact");}}
            style={{flex:1,minWidth:160,background:"transparent",color:"#C9A84C",border:"1.5px solid #C9A84C",borderRadius:14,padding:"14px 20px",fontSize:14,fontWeight:700,cursor:"pointer"}}>
            📞 {t("Contact Us","Contáctanos","Contattaci")}
          </button>
        </div>
        <div style={{marginTop:12}}>
          <button style={S.outBtn} onClick={()=>setPage(prevPage)}>← {t("Back","Atrás","Indietro")}</button>
        </div>
      </div>
    );
  }

  function Maintenance() {
    return (
      <div style={S.sec}>
        <div style={{color:C.gold,fontSize:10,letterSpacing:4,fontWeight:700,marginBottom:14,textTransform:"uppercase"}}>{t("Maintenance Plans","Planes de Mantenimiento","Piani di Manutenzione")}</div>
        <h1 style={S.title}>TAAAC CARE</h1>
        <div style={S.goldLine}/>

          <div style={{marginBottom:48}}>
            <a href={"/prenota?l=" + lang} onClick={() => track("care_booking_open", {})} style={{display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:12,background:C.card,border:"1px solid #C9A84C66",borderRadius:16,padding:"18px 20px",marginBottom:28,textDecoration:"none"}}>
              <span style={{color:C.white,fontWeight:700,fontSize:16}}>{t6("Already a customer?","¿Ya eres cliente?","Sei già cliente?","Déjà client ?","Jesteś już klientem?","Уже наш клиент?")}</span>
              <span style={{color:C.gold,fontWeight:800,fontSize:15}}>{t6("Book your maintenance","Reserva tu mantenimiento","Prenota la tua manutenzione","Réservez votre entretien","Zarezerwuj serwis","Записаться на обслуживание")} →</span>
            </a>
            <TaaacCarePlans t6={t6}/>
          </div>

          {/* Golf cart esterni */}
          <div style={{marginBottom:20,paddingTop:20,borderTop:"1px solid #222"}}>
            <h2 style={{...S.title,fontSize:"clamp(1.2rem,3.2vw,1.6rem)",marginBottom:10}}>
              🔄 TAAAC Care — {t6("External Golf Carts","Golf Carts Externos","Golf Cart Esterni","Voiturettes de Golf Externes","Zewnętrzne Wózki Golfowe","Гольф-кары со стороны")}
            </h2>
            <p style={{color:C.muted,fontSize:14,lineHeight:1.7,maxWidth:640,marginBottom:20}}>
              {t6("Do you have a golf cart you didn't purchase from TAAAC Solutions? No problem — you can still access our maintenance programs.","¿Tienes un golf cart que no compraste en TAAAC Solutions? No hay problema: igualmente puedes acceder a nuestros programas de mantenimiento.","Hai un golf cart che non hai acquistato da TAAAC Solutions? Nessun problema. Puoi comunque accedere ai nostri programmi di manutenzione.","Avez-vous une voiturette de golf que vous n'avez pas achetée chez TAAAC Solutions ? Aucun problème — vous pouvez tout de même accéder à nos programmes d'entretien.","Masz wózek golfowy, którego nie kupiłeś/aś w TAAAC Solutions? Żaden problem — nadal możesz skorzystać z naszych programów konserwacji.","У вас гольф-кар, который вы приобрели не в TAAAC Solutions? Не проблема — вы всё равно можете воспользоваться нашими программами обслуживания.")}
            </p>

            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:16,marginBottom:20}}>
              <div style={{background:C.card,border:"1px solid #222",borderRadius:14,padding:18}}>
                <div style={{color:C.gold,fontWeight:700,fontSize:13.5,marginBottom:8}}>
                  1. {t6("Free Initial Technical Assessment","Evaluación Técnica Inicial Gratuita","Valutazione Tecnica Iniziale Gratuita","Évaluation Technique Initiale Gratuite","Bezpłatna Wstępna Ocena Techniczna","Бесплатная первичная техническая оценка")} 🎁
                </div>
                <div style={{color:C.muted,fontSize:12.5,lineHeight:1.7}}>
                  {t6("We bring the golf cart in for a full assessment to check it's eligible for TAAAC maintenance.","Llevamos el golf cart a una evaluación completa para verificar que sea apto para el mantenimiento TAAAC.","Portiamo il golf cart a una valutazione completa per verificare che sia idoneo alla manutenzione TAAAC.","Nous procédons à une évaluation complète de la voiturette pour vérifier qu'elle est éligible à l'entretien TAAAC.","Przeprowadzamy pełną ocenę wózka golfowego, aby sprawdzić, czy kwalifikuje się do konserwacji TAAAC.","Мы проводим полную оценку гольф-кара, чтобы проверить его пригодность для обслуживания TAAAC.")}
                </div>
              </div>
              <div style={{background:C.card,border:"1px solid #222",borderRadius:14,padding:18}}>
                <div style={{color:C.gold,fontWeight:700,fontSize:13.5,marginBottom:8}}>
                  2. {t6("The Golf Cart Must Be Eligible","El Golf Cart Debe Ser Apto","Il Golf Cart Deve Risultare Idoneo","La Voiturette Doit Être Éligible","Wózek Golfowy Musi Się Kwalifikować","Гольф-кар должен подходить")}
                </div>
                <div style={{color:C.muted,fontSize:12.5,lineHeight:1.7}}>
                  {t6("If our technician approves it, you can choose one of our maintenance plans.","Si nuestro técnico lo considera apto, podrás elegir uno de nuestros planes de mantenimiento.","Se il nostro tecnico lo ritiene idoneo, potrai scegliere uno dei nostri abbonamenti di manutenzione.","Si notre technicien l'approuve, vous pourrez choisir l'un de nos programmes d'entretien.","Jeśli nasz technik go zatwierdzi, będziesz mógł/mogła wybrać jeden z naszych planów konserwacji.","Если наш техник одобрит его, вы сможете выбрать один из наших планов обслуживания.")}
                </div>
              </div>
              <div style={{background:C.card,border:"1px solid #222",borderRadius:14,padding:18}}>
                <div style={{color:C.gold,fontWeight:700,fontSize:13.5,marginBottom:8}}>
                  3. {t6("Free First Check-Up","Primer Control Gratuito","Primo Controllo Gratuito","Premier Contrôle Gratuit","Bezpłatny Pierwszy Przegląd","Бесплатный первый осмотр")} 🎁
                </div>
                <div style={{color:C.muted,fontSize:12.5,lineHeight:1.7}}>
                  {t6("Once you subscribe, your first maintenance check is included for free. After that, you'll enjoy the maintenance visits included in your chosen plan.","Una vez suscrito el plan, el primer control de mantenimiento está incluido de forma gratuita. Después, disfrutarás de los mantenimientos previstos por el plan elegido.","Una volta sottoscritto l'abbonamento, il primo controllo di manutenzione è incluso gratuitamente. Successivamente, usufruirai delle manutenzioni previste dall'abbonamento scelto.","Une fois abonné, votre premier contrôle de maintenance est inclus gratuitement. Ensuite, vous profiterez des visites d'entretien prévues par le programme choisi.","Po wykupieniu abonamentu pierwszy przegląd konserwacyjny jest bezpłatny. Później będziesz korzystać z przeglądów przewidzianych w wybranym planie.","После оформления подписки первый осмотр включён бесплатно. После этого вы будете пользоваться визитами обслуживания, предусмотренными выбранным планом.")}
                </div>
              </div>
            </div>

            <div style={{background:C.card,border:"1px solid #222",borderRadius:14,padding:"18px 20px",marginBottom:20}}>
              <div style={{color:C.gold,fontWeight:700,fontSize:11,letterSpacing:1,textTransform:"uppercase",marginBottom:8}}>
                {t6("3-Year Plan","Plan de 3 Años","Piano Triennale","Programme de 3 Ans","Plan 3-letni","3-летний план")}
              </div>
              <div style={{color:C.muted,fontSize:12.5,lineHeight:1.8}}>
                {t6("The 3-year offer reserved for TAAAC Solutions customers does not apply to golf carts not purchased from TAAAC Solutions.","La oferta de 3 años reservada a nuestros clientes TAAAC Solutions no se aplica a los golf carts no comprados en TAAAC Solutions.","Per i golf cart non acquistati da TAAAC Solutions non si applica l'offerta triennale riservata ai nostri clienti TAAAC Solutions.","L'offre de 3 ans réservée aux clients TAAAC Solutions ne s'applique pas aux voiturettes non achetées chez TAAAC Solutions.","Oferta 3-letnia zarezerwowana dla klientów TAAAC Solutions nie dotyczy wózków golfowych niekupionych w TAAAC Solutions.","Трёхлетнее предложение, зарезервированное для клиентов TAAAC Solutions, не распространяется на гольф-кары, приобретённые не в TAAAC Solutions.")}
              </div>
            </div>

            <a href={"https://wa.me/18494100261?text="+encodeURIComponent(t6("Hi, I have a golf cart that wasn't purchased from TAAAC Solutions and I'd like information about your maintenance plans.","Hola, tengo un golf cart que no compré en TAAAC Solutions y me gustaría información sobre sus planes de mantenimiento.","Ciao, ho un golf cart non acquistato da TAAAC Solutions e vorrei informazioni sui vostri piani di manutenzione.","Bonjour, j'ai une voiturette de golf qui n'a pas été achetée chez TAAAC Solutions et je souhaiterais des informations sur vos programmes d'entretien.","Cześć, mam wózek golfowy, który nie został zakupiony w TAAAC Solutions, i chciałbym/chciałabym uzyskać informacje o programach konserwacji.","Здравствуйте, у меня гольф-кар, который был приобретён не в TAAAC Solutions, и я хотел(а) бы получить информацию о ваших программах обслуживания."))} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:"transparent",color:"#25D366",border:"1.5px solid #25D366",borderRadius:14,padding:"14px 20px",fontSize:14,fontWeight:700,textDecoration:"none"}}>
              💬 {t6("Ask About External Golf Carts","Preguntar sobre Golf Carts Externos","Chiedi Informazioni sui Golf Cart Esterni","Demander des Informations sur les Voiturettes Externes","Zapytaj o Zewnętrzne Wózki Golfowe","Спросить о гольф-карах со стороны")}
            </a>
          </div>

        <div style={{marginTop:12}}>
          <button style={S.outBtn} onClick={()=>setPage(prevPage)}>← {t("Back","Atrás","Indietro")}</button>
        </div>
      </div>
    );
  }


  function ModelPage() {
    const modelId = page.replace("model-","").toUpperCase();
    const model = MODELS.find(m=>m.id===modelId);
    if(!model) return null;

    const intros = {
      A: {
        en: "The elegant choice for golf courses, resorts and hotels in the Dominican Republic. Timeless design, a smooth 3.5kW motor, and an 80-100 km range built for effortless everyday use. Fully customizable — from body color to seats — and ready to become uniquely yours.",
        es: "La elección elegante para campos de golf, resorts y hoteles en República Dominicana. Diseño atemporal, motor suave de 3.5kW y una autonomía de 80-100 km pensada para el uso diario sin esfuerzo. Totalmente personalizable — desde el color hasta los asientos — y listo para ser único, tuyo.",
        it: "La scelta elegante per campi da golf, resort e hotel in Repubblica Dominicana. Design senza tempo, motore fluido da 3.5kW e un'autonomia di 80-100 km pensata per l'uso quotidiano senza pensieri. Completamente personalizzabile — dal colore della carrozzeria ai sedili — pronto per diventare unico, tuo.",
      },
      B: {
        en: "Built for terrain that says no to ordinary carts. With a powerful 4kW motor and 25% slope capability, Model B conquers unpaved roads, hillside properties and rugged Caribbean landscapes without compromise. Rugged outside, fully personalizable inside.",
        es: "Construido para terrenos que dicen no a los carritos comunes. Con un potente motor de 4kW y capacidad de pendiente del 25%, el Model B conquista caminos sin asfaltar, propiedades en cuestas y paisajes caribeños difíciles sin comprometer nada. Robusto por fuera, totalmente personalizable por dentro.",
        it: "Costruito per terreni che dicono no ai carrelli comuni. Con un potente motore da 4kW e una pendenza superabile del 25%, il Model B conquista strade sterrate, proprietà in collina e paesaggi caraibici impegnativi senza compromessi. Robusto fuori, completamente personalizzabile dentro.",
      },
      C: {
        en: "Refined performance meets bold style. Leather seating, premium wheels, and the same dependable 4kW motor as our Off-Road line — Model C is built to turn heads on the roads of your residence, resort or private community.",
        es: "Rendimiento refinado con estilo audaz. Asientos de cuero, llantas premium y el mismo motor confiable de 4kW de nuestra línea Off-Road — el Model C está hecho para destacar en las calles de tu residencia, resort o comunidad privada.",
        it: "Prestazioni raffinate incontrano uno stile audace. Sedili in pelle, cerchi premium e lo stesso affidabile motore da 4kW della nostra linea Off-Road — il Model C è pensato per farsi notare sulle strade della tua residenza, resort o community privata.",
      },
      D: {
        en: "Maximum comfort for families and groups. Extra seating configurations, a spacious layout, and room for golf bags make Model D the go-to choice for larger households and properties that host guests often.",
        es: "Máximo confort para familias y grupos. Configuraciones de asientos adicionales, un diseño espacioso y espacio para bolsas de golf hacen del Model D la opción ideal para hogares numerosos y propiedades que reciben huéspedes con frecuencia.",
        it: "Massimo comfort per famiglie e gruppi. Configurazioni sedili extra, un layout spazioso e spazio per le sacche da golf rendono il Model D la scelta ideale per famiglie numerose e proprietà che ospitano spesso.",
      },
    };
    const intro = intros[modelId];
    const specs = model.specs[lang] || model.specs.en;

    const handleConfigureThis = () => {
      upd("model", modelId);
      upd("motor", defaultMotorFor(modelId, "2"));
      upd("battery", defaultBatteryFor("2"));
      upd("seats", "2");
      upd("bodyColor", {code:"RAL 9010",hex:"#FFFFFF",it:"Bianco puro",es:"Blanco puro",en:"Pure white"});
      upd("seatType", modelId==="A"?"standard":"sport");
      upd("steering", modelId==="A"?"standard":"sport");
      upd("tire", "offroad-12");
      setPrevPage(page);
      setPage("configurator");
      setStep(-1);
    };

    return (
      <div style={S.sec}>
        <div style={{color:C.gold,fontSize:10,letterSpacing:4,fontWeight:700,marginBottom:14,textTransform:"uppercase"}}>{model.tag}</div>
        <h1 style={S.title}>{t(model.name.split(" / ")[0], model.name.split(" / ")[1], model.name.split(" / ")[2])}</h1>
        <div style={S.goldLine}/>

        <div style={{display:"flex",justifyContent:"center",marginBottom:20}}>
          <Img k={model.imgKey} eager={true} style={{maxHeight:260,maxWidth:"100%",objectFit:"contain"}}/>
        </div>

        <div style={{color:C.goldLight,fontWeight:800,fontSize:22,textAlign:"center",marginBottom:6}}>
          {t("Starting from","Desde","A partire da")} ${model.price.toLocaleString('en-US')} USD
        </div>
        <div style={{color:C.muted,fontSize:13.5,fontWeight:500,textAlign:"center",marginBottom:20}}>
          {t6("Configure it your way. Clear pricing from the start.","Configúralo a tu manera. Precio claro desde el principio.","Configuralo a modo tuo. Prezzo chiaro fin dall'inizio.","Configurez-le à votre façon. Un prix clair dès le départ.","Skonfiguruj go po swojemu. Jasna cena od samego początku.","Настройте его по-своему. Понятная цена с самого начала.")}
        </div>

        <p style={{color:C.muted,fontSize:15,lineHeight:1.8,marginBottom:28,textAlign:"center",maxWidth:640,marginLeft:"auto",marginRight:"auto"}}>
          {intro[lang] || intro.en}
        </p>

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:28}}>
          {Object.entries(specs).map(([k,v])=>(
            <div key={k} style={{background:C.surface,borderRadius:10,padding:12,textAlign:"center"}}>
              <div style={{color:C.muted,fontSize:11,marginBottom:3}}>{k}</div>
              <div style={{color:C.white,fontWeight:700,fontSize:13}}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{background:C.card,borderRadius:14,padding:20,marginBottom:20,border:"1px solid #C9A84C33"}}>
          <div style={{color:C.gold,fontWeight:700,fontSize:13,marginBottom:4}}>{t("What's included","Qué incluye","Cosa include")}</div>
          <div style={{color:C.goldLight,fontSize:12,fontWeight:600,fontStyle:"italic",marginBottom:14}}>
            {t6("Complete from the start. Personalized by you.","Completo desde el inicio. Personalizado por ti.","Completo fin dall'inizio. Personalizzato da te.","Complet dès le départ. Personnalisé par vous.","Kompletny od samego początku. Spersonalizowany przez Ciebie.","Полностью укомплектован с самого начала. Персонализирован вами.")}
          </div>

          <div style={{color:C.gold,fontSize:10,letterSpacing:1.5,fontWeight:700,textTransform:"uppercase",marginBottom:6}}>
            {t6("Included in the price","Incluido en el precio","Incluso nel prezzo","Inclus dans le prix","W cenie","Включено в цену")}
          </div>
          <div style={{color:C.muted,fontSize:13,lineHeight:1.9,marginBottom:14}}>
            ⚙️ {t6("Standard model configuration included.","Configuración estándar del modelo incluida.","Configurazione standard del modello inclusa.","Configuration standard du modèle incluse.","Standardowa konfiguracja modelu w cenie.","Стандартная комплектация модели включена.")}<br/>
            ☀️ {t("Solar panel included on every unit","Panel solar incluido en cada unidad","Pannello solare incluso su ogni unità")}<br/>
            🛡️ {t("12-month warranty included","Garantía de 12 meses incluida","Garanzia 12 mesi inclusa")}<br/>
            🚚 {t6("Standard delivery included for Bayahibe and Dominicus; other areas are quoted separately.","Entrega estándar incluida para Bayahibe y Dominicus; otras zonas se cotizan aparte.","Consegna standard inclusa per Bayahibe e Dominicus; per le altre zone il costo va calcolato a parte.","Livraison standard incluse pour Bayahibe et Dominicus ; les autres zones sont calculées séparément.","Standardowa dostawa wliczona dla Bayahibe i Dominicus; inne strefy są wyceniane osobno.","Стандартная доставка включена для Баяибе и Доминикуса; другие зоны рассчитываются отдельно.")}
          </div>

          <div style={{color:C.gold,fontSize:10,letterSpacing:1.5,fontWeight:700,textTransform:"uppercase",marginBottom:6}}>
            {t6("Customizable","Personalizable","Personalizzabile","Personnalisable","Personalizowany","Настраиваемый")}
          </div>
          <div style={{color:C.muted,fontSize:13,lineHeight:1.9,marginBottom:14}}>
            🎨 {t("Fully customizable body color, seats and accessories","Color, asientos y accesorios totalmente personalizables","Colore carrozzeria, sedili e accessori completamente personalizzabili")}<br/>
            🪑 {(() => { const [lo, hi] = (QG_SEATS[model.id] || "2–4+2").split("–"); return t6("Seat configurations: from "+lo+" to "+hi,"Configuraciones de asientos: de "+lo+" a "+hi,"Configurazioni sedili: da "+lo+" a "+hi,"Configurations de sièges : de "+lo+" à "+hi,"Konfiguracje miejsc: od "+lo+" do "+hi,"Конфигурации сидений: от "+lo+" до "+hi); })()}
          </div>

          <div style={{borderTop:"1px solid #222",paddingTop:10}}>
            <span style={{color:C.muted,fontSize:13,opacity:0.75}}>🕒 {t6("Estimated delivery: about 60 days from the first payment","Entrega estimada: unos 60 días desde el primer pago","Consegna stimata: circa 60 giorni dal primo pagamento","Livraison estimée : environ 60 jours après le premier paiement","Szacowana dostawa: około 60 dni od pierwszej płatności","Ориентировочная доставка: около 60 дней после первого платежа")}</span>
          </div>
        </div>

        <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:12}}>
          <button onClick={handleConfigureThis} style={{flex:1,minWidth:200,background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",border:"none",borderRadius:14,padding:"16px 20px",fontSize:15,fontWeight:800,cursor:"pointer"}}>
            🚗 {t("Configure this Model","Configurar este Modelo","Configura questo Modello")}
          </button>
          <a href={"https://wa.me/18494100261?text="+encodeURIComponent(t6("Hi, I'm interested in Model "+modelId+".","Hola, me interesa el Modelo "+modelId+".","Ciao, sono interessato al Modello "+modelId+".","Bonjour, je suis intéressé par le Modèle "+modelId+".","Cześć, jestem zainteresowany/a Modelem "+modelId+".","Здравствуйте, меня интересует Модель "+modelId+"."))} target="_blank" rel="noopener noreferrer" style={{flex:1,minWidth:200,background:"transparent",color:"#25D366",border:"1.5px solid #25D366",borderRadius:14,padding:"16px 20px",fontSize:15,fontWeight:700,cursor:"pointer",textDecoration:"none",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            <svg viewBox="0 0 32 32" width="18" height="18" fill="#25D366"><path d="M16.001 3C9.373 3 4 8.373 4 15c0 2.625.86 5.055 2.312 7.031L4 29l7.157-2.281A11.94 11.94 0 0 0 16.001 27C22.628 27 28 21.627 28 15S22.628 3 16.001 3zm0 2c5.523 0 10 4.477 10 10s-4.477 10-10 10a9.96 9.96 0 0 1-5.086-1.398l-.365-.217-3.789 1.207 1.229-3.693-.239-.38A9.96 9.96 0 0 1 6 15c0-5.523 4.478-10 10.001-10zm-3.61 5.06c-.198 0-.52.074-.792.372-.271.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.075.148.198 2.057 3.278 5.076 4.462 2.516.988 3.028.792 3.575.743.546-.05 1.762-.72 2.01-1.414.247-.694.247-1.29.173-1.414-.074-.124-.271-.198-.568-.347-.297-.148-1.762-.87-2.036-.968-.273-.099-.472-.148-.67.148-.198.297-.767.968-.94 1.166-.173.198-.347.223-.644.074-.297-.148-1.253-.462-2.387-1.472-.883-.788-1.48-1.762-1.653-2.06-.173-.297-.019-.457.13-.605.134-.133.297-.347.446-.52.148-.174.198-.298.297-.496.099-.198.05-.372-.025-.52-.074-.148-.67-1.613-.918-2.208-.242-.583-.487-.504-.67-.513-.173-.008-.371-.01-.57-.01z"/></svg>
            WhatsApp
          </a>
        </div>
        <button style={S.outBtn} onClick={()=>setPage("home")}>← {t("Back to Home","Volver al Inicio","Torna alla Home")}</button>
      </div>
    );
  }

  // Registro delle guide pubblicate — aggiungere qui le prossime guide per farle comparire automaticamente su /guias.
  const GUIDES_REGISTRY = [
    {
      slug: "como-elegir-carrito-de-golf-republica-dominicana",
      title: {en:"How to Choose a Golf Cart in the Dominican Republic",es:"Cómo Elegir un Carrito de Golf en República Dominicana",it:"Come Scegliere un Golf Cart nella Repubblica Dominicana",fr:"Comment Choisir un Golf Cart en République Dominicaine",pl:"Jak Wybrać Wózek Golfowy w Dominikanie",ru:"Как Выбрать Гольф-кар в Доминиканской Республике"},
      excerpt: {en:"Discover what to consider before buying: battery, power, range, number of seats, terrain, maintenance and support.",es:"Descubre qué debes tener en cuenta antes de comprar: batería, potencia, autonomía, número de plazas, terreno, mantenimiento y asistencia.",it:"Scopri cosa considerare prima di comprare: batteria, potenza, autonomia, numero di posti, terreno, manutenzione e assistenza.",fr:"Découvrez ce qu'il faut prendre en compte avant d'acheter : batterie, puissance, autonomie, nombre de places, terrain, entretien et assistance.",pl:"Dowiedz się, co wziąć pod uwagę przed zakupem: baterię, moc, zasięg, liczbę miejsc, teren, konserwację i wsparcie.",ru:"Узнайте, что учитывать перед покупкой: батарею, мощность, запас хода, количество мест, местность, обслуживание и поддержку."},
    },
    {
      slug: "bateria-litio-vs-plomo-carrito-de-golf",
      title: {en:"Lithium vs Lead Battery for a Golf Cart",es:"Batería de Litio vs Plomo para Carrito de Golf",it:"Batteria al Litio vs Piombo per un Golf Cart",fr:"Batterie Lithium vs Plomb pour un Golf Cart",pl:"Bateria Litowa czy Ołowiowa do Wózka Golfowego",ru:"Литиевая или Свинцовая Батарея для Гольф-кара"},
      excerpt: {en:"Discover the differences between LiFePO4, flooded lead-acid and AGM: maintenance, weight, range, charging, BMS, cost and what to consider in the Dominican Republic.",es:"Descubre las diferencias entre LiFePO4, plomo-ácido flooded y AGM: mantenimiento, peso, autonomía, carga, BMS, coste y qué conviene valorar en República Dominicana.",it:"Scopri le differenze tra LiFePO4, piombo-acido flooded e AGM: manutenzione, peso, autonomia, ricarica, BMS, costo e cosa valutare in Repubblica Dominicana.",fr:"Découvrez les différences entre LiFePO4, plomb-acide flooded et AGM : entretien, poids, autonomie, charge, BMS, coût et ce qu'il convient d'évaluer en République Dominicaine.",pl:"Poznaj różnice między LiFePO4, zalewowym ołowiem kwasowym i AGM: konserwacja, waga, zasięg, ładowanie, BMS, koszt i co warto ocenić w Dominikanie.",ru:"Узнайте различия между LiFePO4, заливными свинцово-кислотными и AGM батареями: обслуживание, вес, запас хода, зарядка, BMS, стоимость и что учитывать в Доминиканской Республике."},
    },
    {
      slug: "48v-vs-72v-carrito-de-golf",
      title: {en:"48V vs 72V: Which Voltage Should You Choose for Your Golf Cart?",es:"48V vs 72V: ¿Qué Voltaje Elegir para tu Carrito de Golf?",it:"48V vs 72V: Quale Voltaggio Scegliere per il Tuo Golf Cart?",fr:"48V ou 72V : Quelle Tension Choisir pour Votre Golf Cart ?",pl:"48V czy 72V: Jakie Napięcie Wybrać do Wózka Golfowego?",ru:"48В или 72В: Какое Напряжение Выбрать для Гольф-кара?"},
      excerpt: {en:"Discover what really changes between 48V and 72V: power, range, speed, slopes, battery, motor, controller and which configuration to choose based on your use.",es:"Descubre qué cambia realmente entre 48V y 72V: potencia, autonomía, velocidad, pendientes, batería, motor, controlador y qué configuración elegir según tu uso.",it:"Scopri cosa cambia realmente tra 48V e 72V: potenza, autonomia, velocità, pendenze, batteria, motore, controller e quale configurazione scegliere in base al tuo utilizzo.",fr:"Découvrez ce qui change vraiment entre 48V et 72V : puissance, autonomie, vitesse, pentes, batterie, moteur, contrôleur et quelle configuration choisir selon votre usage.",pl:"Dowiedz się, co naprawdę zmienia się między 48V a 72V: moc, zasięg, prędkość, nachylenia, bateria, silnik, kontroler i którą konfigurację wybrać w zależności od zastosowania.",ru:"Узнайте, что на самом деле меняется между 48В и 72В: мощность, запас хода, скорость, уклоны, батарея, двигатель, контроллер и какую конфигурацию выбрать в зависимости от использования."},
    },
    {
      slug: "carrito-de-golf-2-4-o-6-plazas",
      title: {en:"2, 4, or 6-Seat Golf Cart: Which Should You Choose?",es:"Carrito de Golf de 2, 4 o 6 Plazas: ¿Cuál Elegir?",it:"Golf Cart da 2, 4 o 6 Posti: Quale Scegliere?",fr:"Golf Cart 2, 4 ou 6 Places : Lequel Choisir ?",pl:"Wózek Golfowy na 2, 4 czy 6 Miejsc: Który Wybrać?",ru:"Гольф-кар на 2, 4 или 6 Мест: Что Выбрать?"},
      excerpt: {en:"Discover which configuration to choose based on passengers, space, weight, range, maneuverability and real use in the Dominican Republic.",es:"Descubre qué configuración elegir según pasajeros, espacio, peso, autonomía, maniobrabilidad y uso real en República Dominicana.",it:"Scopri quale configurazione scegliere in base a passeggeri, spazio, peso, autonomia, maneggevolezza e uso reale in Repubblica Dominicana.",fr:"Découvrez quelle configuration choisir selon les passagers, l'espace, le poids, l'autonomie, la maniabilité et l'usage réel en République Dominicaine.",pl:"Dowiedz się, którą konfigurację wybrać w zależności od pasażerów, przestrzeni, wagi, zasięgu, zwrotności i rzeczywistego użytkowania w Dominikanie.",ru:"Узнайте, какую конфигурацию выбрать в зависимости от пассажиров, пространства, веса, запаса хода, манёвренности и реального использования в Доминиканской Республике."},
    },
    {
      slug: "que-revisar-antes-de-comprar-carrito-de-golf",
      title: {en:"What to Check Before Buying a Golf Cart",es:"Qué Revisar Antes de Comprar un Carrito de Golf",it:"Cosa Controllare Prima di Comprare un Golf Cart",fr:"Que Vérifier Avant d'Acheter un Golf Cart",pl:"Co Sprawdzić Przed Zakupem Wózka Golfowego",ru:"Что Проверить Перед Покупкой Гольф-кара"},
      excerpt: {en:"A complete checklist to check battery, BMS, motor, brakes, chassis, warranty, spare parts, service and real cost before buying.",es:"Una checklist completa para revisar batería, BMS, motor, frenos, chasis, garantía, repuestos, servicio y coste real antes de comprar.",it:"Una checklist completa per controllare batteria, BMS, motore, freni, telaio, garanzia, ricambi, assistenza e costo reale prima di comprare.",fr:"Une checklist complète pour vérifier la batterie, le BMS, le moteur, les freins, le châssis, la garantie, les pièces de rechange, le service et le coût réel avant d'acheter.",pl:"Pełna lista kontrolna do sprawdzenia baterii, BMS, silnika, hamulców, podwozia, gwarancji, części zamiennych, serwisu i rzeczywistego kosztu przed zakupem.",ru:"Полный чек-лист для проверки батареи, BMS, двигателя, тормозов, шасси, гарантии, запчастей, сервиса и реальной стоимости перед покупкой."},
    },
    {
      slug: "mantenimiento-carrito-de-golf-cerca-del-mar",
      title: {en:"How to Care for a Golf Cart Near the Sea",es:"Cómo Cuidar un Carrito de Golf Cerca del Mar",it:"Come Curare un Golf Cart Vicino al Mare",fr:"Comment Entretenir un Golf Cart Près de la Mer",pl:"Jak Dbać o Wózek Golfowy nad Morzem",ru:"Как Ухаживать за Гольф-каром у Моря"},
      excerpt: {en:"A practical guide to protecting your cart from sea salt, humidity, sand, corrosion and tropical exposure in the Dominican Republic.",es:"Guía práctica para proteger tu carrito del salitre, humedad, arena, corrosión y exposición tropical en República Dominicana.",it:"Una guida pratica per proteggere il tuo golf cart da salsedine, umidità, sabbia, corrosione ed esposizione tropicale in Repubblica Dominicana.",fr:"Un guide pratique pour protéger votre golf cart du sel marin, de l'humidité, du sable, de la corrosion et de l'exposition tropicale en République Dominicaine.",pl:"Praktyczny poradnik ochrony wózka golfowego przed solą, wilgocią, piaskiem, korozją i tropikalną ekspozycją w Dominikanie.",ru:"Практическое руководство по защите гольф-кара от морской соли, влажности, песка, коррозии и тропического воздействия в Доминиканской Республике."},
    },
  ];

  function GuidesPage() {
    return (
      <div style={{...S.sec, maxWidth:820}}>
        <h1 style={{...S.title,textAlign:"center"}}>{t6("Golf Cart Guides","Guías de Golf Cart","Guide Golf Cart","Guides Golf Cart","Poradniki Golf Cart","Гайды по гольф-карам")}</h1>
        <p style={{color:C.muted,fontSize:15,lineHeight:1.8,marginBottom:32,textAlign:"center"}}>
          {t6("Practical information to help you choose, use and maintain your golf cart in the Dominican Republic.","Información práctica para ayudarte a elegir, utilizar y mantener tu carrito de golf en República Dominicana.","Informazioni pratiche per aiutarti a scegliere, utilizzare e mantenere il tuo golf cart in Repubblica Dominicana.","Des informations pratiques pour vous aider à choisir, utiliser et entretenir votre golf cart en République Dominicaine.","Praktyczne informacje, które pomogą Ci wybrać, użytkować i konserwować wózek golfowy na Dominikanie.","Практическая информация, которая поможет выбрать, использовать и обслуживать ваш гольф-кар в Доминиканской Республике.")}
        </p>
        <div style={S.grid2}>
          {GUIDES_REGISTRY.map(g => (
            <a key={g.slug} href={`/${g.slug}`} onClick={(e)=>navigateTo(`/${g.slug}`, e)} style={{...S.card(false), textDecoration:"none", color:"inherit", display:"block"}}>
              <div style={{color:C.gold,fontWeight:800,fontSize:16,marginBottom:8}}>{t6(g.title.en,g.title.es,g.title.it,g.title.fr,g.title.pl,g.title.ru)}</div>
              <div style={{color:C.muted,fontSize:13,lineHeight:1.7,marginBottom:14}}>{t6(g.excerpt.en,g.excerpt.es,g.excerpt.it,g.excerpt.fr,g.excerpt.pl,g.excerpt.ru)}</div>
              <div style={{color:C.gold,fontWeight:600,fontSize:13}}>{t6("Read the guide →","Leer la guía →","Leggi la guida →","Lire le guide →","Przeczytaj poradnik →","Читать гайд →")}</div>
            </a>
          ))}
        </div>
      </div>
    );
  }

  function Partner() {
    return (
      <div style={S.sec}>
        <div style={{color:C.gold,fontSize:10,letterSpacing:4,fontWeight:700,marginBottom:14,textTransform:"uppercase"}}>{t("Partner with us","Colabora con nosotros","Collabora con noi")}</div>
        <h2 style={S.title}>{t("Join Our Team","Únete a nuestro equipo","Unisciti al nostro team")}</h2>
        <div style={S.goldLine}/>

        <div style={{background:C.card,border:"1px solid #222",borderRadius:20,padding:28,marginBottom:24}}>
          <div style={{fontSize:36,marginBottom:16,textAlign:"center"}}>🏌️⛳🤝</div>
          <p style={{color:C.white,lineHeight:1.85,fontSize:14,textAlign:"center"}}>
            {t(
              "We are TAAAC Solutions, a premium golf cart sales company based in Bayahibe and Dominicus, Dominican Republic. We are looking for motivated partners and collaborators across the entire country to help us grow and bring premium golf carts to more communities, resorts, and residences.",
              "Somos TAAAC Solutions, una empresa de venta de golf carts premium con sede en Bayahibe y Dominicus, República Dominicana. Buscamos colaboradores motivados en todo el país para ayudarnos a crecer y llevar golf carts premium a más comunidades, resorts y residencias.",
              "Siamo TAAAC Solutions, un'azienda di vendita di golf cart premium con sede a Bayahibe e Dominicus, Repubblica Dominicana. Cerchiamo collaboratori motivati in tutto il paese per aiutarci a crescere e portare golf cart premium in più comunità, resort e residenze."
            )}
          </p>
        </div>

        <div style={S.grid2}>
          {[
            {icon:"🌴",en:"Nationwide opportunity",es:"Oportunidad a nivel nacional",it:"Opportunità in tutto il paese"},
            {icon:"💰",en:"Attractive commissions",es:"Comisiones atractivas",it:"Commissioni interessanti"},
            {icon:"📈",en:"Growing market",es:"Mercado en crecimiento",it:"Mercato in crescita"},
            {icon:"🤝",en:"Full support",es:"Apoyo completo",it:"Supporto completo"},
          ].map((item,i)=>(
            <div key={i} style={{...S.card(false),textAlign:"center"}}>
              <div style={{fontSize:28,marginBottom:8}}>{item.icon}</div>
              <div style={{color:C.gold,fontWeight:700,fontSize:14}}>{t(item.en,item.es,item.it)}</div>
            </div>
          ))}
        </div>

        <div style={{marginTop:36,textAlign:"center",display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
          <button style={S.outBtn} onClick={()=>setPage("home")}>← {t("Back","Atrás","Indietro")}</button>
          <button style={S.goldBtn} onClick={()=>setPage("partnerForm")}>
            📞 {t("Request a free interview","Solicita una entrevista gratis","Richiedi gratuitamente un colloquio")}
          </button>
        </div>
      </div>
    );
  }

  function ChooseMode() {
    return (
      <div style={{...S.sec, paddingTop:30}}>
        <div style={{color:C.gold,fontSize:10,letterSpacing:4,fontWeight:700,marginBottom:14,textTransform:"uppercase"}}>{t("Choose your Golf Cart","Elige tu Golf Cart","Scegli il tuo Golf Cart")}</div>
        <h2 style={S.title}>{t("How would you like to proceed?","¿Cómo deseas continuar?","Come vuoi procedere?")}</h2>
        <div style={S.goldLine}/>
        <div style={S.grid2}>
          <div style={{...S.card(false),textAlign:"center",padding:32,border:"1.5px solid #C9A84C"}} onClick={()=>{upd("model",null);setPrevPage(page);setPage("configurator");setStep(-1);}}>
            <div style={{fontSize:44,marginBottom:14}}>🛺🔧</div>
            <div style={{color:C.gold,fontWeight:800,fontSize:18,marginBottom:6}}>{t("Configure your own","Configura el tuyo","Configura il tuo")}</div>
            <div style={{color:C.muted,fontSize:13,lineHeight:1.6,marginBottom:16}}>{t6("Start with your model and personalize it your way.","Elige tu modelo y personalízalo a tu manera.","Parti dal tuo modello e personalizzalo a modo tuo.","Partez de votre modèle et personnalisez-le à votre façon.","Zacznij od wybranego modelu i spersonalizuj go po swojemu.","Начните с выбранной модели и настройте её по-своему.")}</div>
            <button style={{...S.goldBtn,marginTop:18,width:"100%"}}>{t("Start configuring","Empezar","Inizia")} →</button>
          </div>
          <div style={{...S.card(false),textAlign:"center",padding:32}} onClick={()=>setPage("readyModels")}>
            <div style={{fontSize:44,marginBottom:14}}>🛺</div>
            <div style={{color:C.gold,fontWeight:800,fontSize:18,marginBottom:6}}>{t("Pre-configured models","Modelos preconfigurados","Modelli già configurati")}</div>
            <div style={{color:C.muted,fontSize:13,lineHeight:1.6,marginBottom:16}}>{t("Browse ready-to-buy golf carts already set up and available now.","Ver golf carts listos para comprar.","Vedi golf cart già configurati pronti all'acquisto.")}</div>
            <button style={{...S.outBtn,marginTop:18,width:"100%"}}>{t("Browse models","Ver modelos","Vedi modelli")} →</button>
          </div>
        </div>
        <div style={{marginTop:28,textAlign:"center"}}>
          <button style={S.outBtn} onClick={()=>setPage(prevPage)}>← {t("Back","Atrás","Indietro")}</button>
        </div>
      </div>
    );
  }

  function ReadyModels() {
    const readyPrice = 11999;
    const readyPhotos = [
      { src: IMGS.readyW1, alt: t6("White C2+2 golf cart – front view","Golf cart C2+2 blanco – vista frontal","Golf cart C2+2 bianco – vista frontale","Golf cart C2+2 blanc – vue de face","Biały wózek golfowy C2+2 – widok z przodu","Белый гольф-кар C2+2 – вид спереди") },
      { src: IMGS.readyW2, alt: t6("White C2+2 golf cart – rear three-quarter view","Golf cart C2+2 blanco – vista trasera tres cuartos","Golf cart C2+2 bianco – vista posteriore tre quarti","Golf cart C2+2 blanc – vue arrière trois quarts","Biały wózek golfowy C2+2 – widok z tyłu pod kątem","Белый гольф-кар C2+2 – вид сзади в три четверти") },
      { src: IMGS.readyW3, alt: t6("White C2+2 golf cart – side view","Golf cart C2+2 blanco – vista lateral","Golf cart C2+2 bianco – vista laterale","Golf cart C2+2 blanc – vue latérale","Biały wózek golfowy C2+2 – widok z boku","Белый гольф-кар C2+2 – вид сбоку") },
      { src: IMGS.readyW4, alt: t6("White C2+2 golf cart – rear view with rear seat and car cover","Golf cart C2+2 blanco – vista trasera con asiento trasero y funda","Golf cart C2+2 bianco – vista posteriore con sedile posteriore e car cover","Golf cart C2+2 blanc – vue arrière avec siège arrière et housse","Biały wózek golfowy C2+2 – widok z tyłu z tylnym siedzeniem i pokrowcem","Белый гольф-кар C2+2 – вид сзади с задним сиденьем и чехлом") },
      { src: IMGS.readyW5, alt: t6("White C2+2 golf cart – digital dashboard display","Golf cart C2+2 blanco – pantalla digital del tablero","Golf cart C2+2 bianco – display digitale del cruscotto","Golf cart C2+2 blanc – écran numérique du tableau de bord","Biały wózek golfowy C2+2 – cyfrowy wyświetlacz deski rozdzielczej","Белый гольф-кар C2+2 – цифровой дисплей приборной панели") },
    ];
    const handleConfigureOwn = () => {
      upd("model", null);
      setPrevPage(page);
      setPage("configurator");
      setStep(-1);
    };
    return (
      <div style={S.sec}>
        <div style={{color:C.gold,fontSize:10,letterSpacing:4,fontWeight:700,marginBottom:14,textTransform:"uppercase"}}>{t("Pre-configured models","Modelos preconfigurados","Modelli già configurati")}</div>
        <h2 style={S.title}>{t("Ready to Buy","Listos para comprar","Pronti all'acquisto")}</h2>
        <div style={S.goldLine}/>

        <div style={{background:C.card,border:"1px solid #222",borderRadius:18,padding:"28px 24px",marginBottom:24}}>
          <ReadyAlbum photos={readyPhotos} index={readyPhoto} setIndex={setReadyPhoto} onOpen={()=>setReadyGalleryOpen(true)} t6={t6}/>

          <h3 style={{color:C.white,fontWeight:800,fontSize:"clamp(1.2rem,3.4vw,1.6rem)",textAlign:"center",marginBottom:6}}>
            Golf Cart C2+2 <span style={{color:"#2ECC71",fontWeight:900,fontSize:"1.35em",letterSpacing:1.5,marginLeft:4,textShadow:"0 0 14px rgba(46,204,113,0.35)",verticalAlign:"middle"}}>{t6("NEW","NUEVO","NUOVO","NOUVEAU","NOWY","НОВЫЙ")}</span>
          </h3>

          <div style={{color:C.goldLight,fontWeight:800,fontSize:24,textAlign:"center",marginBottom:20}}>
            ${readyPrice.toLocaleString('en-US')} USD
          </div>

          <p style={{color:C.muted,fontSize:14,lineHeight:1.8,marginBottom:20,maxWidth:640,marginLeft:"auto",marginRight:"auto",textAlign:"center"}}>
            {t6(
              "A 4-seat electric golf cart with a modern, sporty and robust design, ideal for private use, villas, residential complexes, resorts, hotels and tourist areas.",
              "Golf cart eléctrico de 4 plazas, con un diseño moderno, deportivo y robusto, ideal para uso privado, villas, residenciales, resorts, hoteles y zonas turísticas.",
              "Golf cart elettrico da 4 posti, con un design moderno, sportivo e robusto, ideale per uso privato, ville, residence, resort, hotel e zone turistiche.",
              "Voiturette de golf électrique 4 places, au design moderne, sportif et robuste, idéale pour un usage privé, villas, résidences, resorts, hôtels et zones touristiques.",
              "Elektryczny wózek golfowy na 4 miejsca, o nowoczesnym, sportowym i solidnym designie, idealny do użytku prywatnego, willi, osiedli, resortów, hoteli i stref turystycznych.",
              "Электрический гольф-кар на 4 места с современным, спортивным и надёжным дизайном, идеально подходящий для частного использования, вилл, жилых комплексов, курортов, отелей и туристических зон."
            )}
          </p>

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:10,marginBottom:4}}>
            <div style={{background:C.surface,borderRadius:10,padding:14,textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:6}}>🔋</div>
              <div style={{color:C.gold,fontSize:11,fontWeight:700,marginBottom:2}}>{t6("Battery","Batería","Batteria","Batterie","Bateria","Батарея")}</div>
              <div style={{color:C.muted,fontSize:12}}>{t6("48V 150Ah Lithium","48V 150Ah Litio","48V 150Ah Litio","48V 150Ah Lithium","48V 150Ah Litowa","48В 150Ач Литий")}</div>
            </div>
            <div style={{background:C.surface,borderRadius:10,padding:14,textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:6}}>⚡</div>
              <div style={{color:C.gold,fontSize:11,fontWeight:700,marginBottom:2}}>{t6("Motor","Motor","Motore","Moteur","Silnik","Двигатель")}</div>
              <div style={{color:C.muted,fontSize:12}}>{t6("4 kW Electric","4 kW Eléctrico","4 kW Elettrico","4 kW Électrique","4 kW Elektryczny","4 кВт Электрический")}</div>
            </div>
            <div style={{background:C.surface,borderRadius:10,padding:14,textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:6}}>🛞</div>
              <div style={{color:C.gold,fontSize:11,fontWeight:700,marginBottom:2}}>{t6("Tires","Neumáticos","Pneumatici","Pneus","Opony","Шины")}</div>
              <div style={{color:C.muted,fontSize:12}}>14"</div>
            </div>
            <div style={{background:C.surface,borderRadius:10,padding:14,textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:6}}>☀️</div>
              <div style={{color:C.gold,fontSize:11,fontWeight:700,marginBottom:2}}>{t6("Solar Panel","Panel Solar","Pannello Solare","Panneau Solaire","Panel Słoneczny","Солнечная Панель")}</div>
              <div style={{color:C.muted,fontSize:12}}>{t6("500W Included","500W Incluido","500W Incluso","500W Inclus","500W w Cenie","500 Вт Включена")}</div>
            </div>
            <div style={{background:C.surface,borderRadius:10,padding:14,textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:6}}>🛡️</div>
              <div style={{color:C.gold,fontSize:11,fontWeight:700,marginBottom:2}}>{t6("Bumper","Paragolpes","Paraurti","Pare-chocs","Zderzak","Бампер")}</div>
              <div style={{color:C.muted,fontSize:12}}>{t6("Extra reinforced","Reforzado extra","Rinforzato extra","Renforcé supplémentaire","Dodatkowo wzmocniony","Дополнительно усиленный")}</div>
            </div>
            <div style={{background:C.surface,borderRadius:10,padding:14,textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:6}}>☂️</div>
              <div style={{color:C.gold,fontSize:11,fontWeight:700,marginBottom:2}}>{t6("Car Cover","Funda","Car Cover","Housse","Pokrowiec","Чехол")}</div>
              <div style={{color:C.muted,fontSize:12}}>{t6("Included","Incluida","Inclusa","Incluse","W zestawie","В комплекте")}</div>
            </div>
          </div>
        </div>

        <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:12}}>
          <a href={"https://wa.me/18494100261?text="+encodeURIComponent(t6(
              "Hi, I'm interested in the already configured white C2+2 golf cart.",
              "Hola, estoy interesado en el golf cart C2+2 Blanco, ya configurado.",
              "Ciao, sono interessato al golf cart C2+2 Bianco, già configurato.",
              "Bonjour, je suis intéressé par le golf cart C2+2 Blanc, déjà configuré.",
              "Cześć, jestem zainteresowany/a już skonfigurowanym białym wózkiem golfowym C2+2.",
              "Здравствуйте, меня интересует уже укомплектованный белый гольф-кар C2+2."
            ))} target="_blank" rel="noopener noreferrer"
            style={{flex:1,minWidth:220,background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",border:"none",borderRadius:14,padding:"16px 20px",fontSize:15,fontWeight:800,cursor:"pointer",textDecoration:"none",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            <svg viewBox="0 0 32 32" width="18" height="18" fill="#000"><path d="M16.001 3C9.373 3 4 8.373 4 15c0 2.625.86 5.055 2.312 7.031L4 29l7.157-2.281A11.94 11.94 0 0 0 16.001 27C22.628 27 28 21.627 28 15S22.628 3 16.001 3zm0 2c5.523 0 10 4.477 10 10s-4.477 10-10 10a9.96 9.96 0 0 1-5.086-1.398l-.365-.217-3.789 1.207 1.229-3.693-.239-.38A9.96 9.96 0 0 1 6 15c0-5.523 4.478-10 10.001-10zm-3.61 5.06c-.198 0-.52.074-.792.372-.271.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.075.148.198 2.057 3.278 5.076 4.462 2.516.988 3.028.792 3.575.743.546-.05 1.762-.72 2.01-1.414.247-.694.247-1.29.173-1.414-.074-.124-.271-.198-.568-.347-.297-.148-1.762-.87-2.036-.968-.273-.099-.472-.148-.67.148-.198.297-.767.968-.94 1.166-.173.198-.347.223-.644.074-.297-.148-1.253-.462-2.387-1.472-.883-.788-1.48-1.762-1.653-2.06-.173-.297-.019-.457.13-.605.134-.133.297-.347.446-.52.148-.174.198-.298.297-.496.099-.198.05-.372-.025-.52-.074-.148-.67-1.613-.918-2.208-.242-.583-.487-.504-.67-.513-.173-.008-.371-.01-.57-.01z"/></svg>
            {t6("Contact us for a personalized quote","Contáctanos para un presupuesto personalizado","Contattaci per un preventivo personalizzato","Contactez-nous pour un devis personnalisé","Skontaktuj się z nami po indywidualną wycenę","Свяжитесь с нами для индивидуального расчёта стоимости")}
          </a>
        </div>

        <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:12}}>
          <button onClick={handleConfigureOwn} style={{...S.outBtn,flex:1,minWidth:220,textAlign:"center"}}>
            🚗 {t6("Configure your own personal model","Configura tu propio modelo personal","Configura il tuo modello personale","Configurez votre propre modèle personnel","Skonfiguruj swój własny model","Настройте свою личную модель")}
          </button>
        </div>

        <div style={{marginTop:8,textAlign:"center"}}>
          <button style={S.outBtn} onClick={()=>setPage("home")}>← {t("Back","Atrás","Indietro")}</button>
        </div>

        {readyGalleryOpen && (
          <ReadyGallery photos={readyPhotos} index={readyPhoto} setIndex={setReadyPhoto} onClose={()=>setReadyGalleryOpen(false)} t6={t6}/>
        )}
      </div>
    );
  }

  function PartnerForm() {
    const [partnerSent, setPartnerSent] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const pNomeRef = useRef();
    const pCognomeRef = useRef();
    const pTelefonoRef = useRef();
    const pEmailRef = useRef();
    const pIndirizzoRef = useRef();
    const pNoteRef = useRef();
    const inpErr = {...S.input, border:"1px solid #e05555"};
    const errText = {color:"#e05555",fontSize:11,marginTop:4};
    const validateFields = (nome, telefono, email) => {
      const errs = {};
      if(!nome.trim() || !/^[A-Za-zÀ-ÿ\s]+$/.test(nome.trim())) errs.nome = t("Letters only","Solo letras","Solo lettere");
      const digitCount = (telefono.match(/\d/g)||[]).length;
      if(!telefono.trim().startsWith("+") || digitCount < 11) errs.telefono = t("Must start with + and have at least 11 digits","Debe empezar con + y tener al menos 11 dígitos","Deve iniziare con + e avere almeno 11 cifre");
      if(!email.includes("@")) errs.email = t("Must contain @","Debe contener @","Deve contenere @");
      return errs;
    };

    if(partnerSent) return (
      <div style={S.sec}>
        <div style={{textAlign:"center",padding:"60px 20px"}}>
          <div style={{fontSize:56,marginBottom:18}}>✅</div>
          <h2 style={{color:C.gold,fontSize:24,fontWeight:800,marginBottom:12}}>{t("Request Sent!","¡Solicitud Enviada!","Richiesta Inviata!")}</h2>
          <p style={{color:C.muted,fontSize:14,maxWidth:440,margin:"0 auto 24px",lineHeight:1.7}}>
            {t("Our team will contact you within 24 hours to schedule your interview.","Le contactaremos en 24 horas para programar su entrevista.","Ti contatteremo entro 24 ore per programmare il colloquio.")}
          </p>
          <button style={S.goldBtn} onClick={()=>setPage("home")}>🏠 {t("Home","Inicio","Home")}</button>
        </div>
      </div>
    );

    const handlePartnerSend = async () => {
      if(isSending) return;
      const nome = pNomeRef.current?.value || "";
      const cognome = pCognomeRef.current?.value || "";
      const telefono = pTelefonoRef.current?.value || "";
      const email = pEmailRef.current?.value || "";
      const indirizzo = pIndirizzoRef.current?.value || "";
      const note = pNoteRef.current?.value || "";
      if(!nome || !email || !telefono) { alert(t("Please fill Name, Email and Phone","Completa Nombre, Email y Teléfono","Compila Nome, Email e Telefono")); return; }
      const errs = validateFields(nome, telefono, email);
      setFieldErrors(errs);
      if(Object.keys(errs).length > 0) return;

      const msg = [
        "NEW PARTNER / COLLABORATION REQUEST",
        "=====================================",
        "CONTACT INFO:",
        "Name: "+nome+" "+cognome,
        "Phone: "+telefono,
        "Email: "+email,
        "Location/Address: "+indirizzo,
        "Notes: "+note,
      ].join("\n");

      setIsSending(true);
      try {
        const emailjs = await import("@emailjs/browser");
        await emailjs.send("service_f1ysovn","template_e36a3gp",{
          to_email:"info@taaac.solutions",
          subject:"Partner Request - "+nome+" "+cognome,
          message:msg,
          name:nome+" "+cognome,
          from_name:nome+" "+cognome,
          from_email:email,
          email:email,
          phone:telefono,
        },"G_ndpmoIfpB6oi8pP");

        try {
          const confirmTemplates = {
            en: "Hi {name},\n\nWe've received your collaboration request! Our team will contact you within 48 hours to discuss the details.\n\nThank you for your interest in TAAAC Solutions.",
            es: "Hola {name},\n\n¡Hemos recibido tu solicitud de colaboración! Nuestro equipo te contactará dentro de 48 horas para hablar de los detalles.\n\nGracias por tu interés en TAAAC Solutions.",
            it: "Ciao {name},\n\nAbbiamo ricevuto la tua richiesta di collaborazione! Il nostro team ti contatterà entro 48 ore per discutere i dettagli.\n\nGrazie per l'interesse verso TAAAC Solutions.",
            fr: "Bonjour {name},\n\nNous avons bien reçu ta demande de collaboration ! Notre équipe te contactera sous 48 heures pour discuter des détails.\n\nMerci de l'intérêt porté à TAAAC Solutions.",
            pl: "Cześć {name},\n\nOtrzymaliśmy Twoje zgłoszenie współpracy! Nasz zespół skontaktuje się z Tobą w ciągu 48 godzin, aby omówić szczegóły.\n\nDziękujemy za zainteresowanie TAAAC Solutions.",
            ru: "Привет, {name}!\n\nМы получили твой запрос на сотрудничество! Наша команда свяжется с тобой в течение 48 часов, чтобы обсудить детали.\n\nСпасибо за интерес к TAAAC Solutions.",
          };
          const confirmMsg = (confirmTemplates[lang] || confirmTemplates.en).split("{name}").join(nome);
          await emailjs.send("service_f1ysovn","template_e36a3gp",{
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
        }

        setPartnerSent(true);
      } catch(err) {
        console.error(err);
        alert(t("Error sending request. Please try again.","Error al enviar la solicitud. Inténtalo de nuevo.","Errore nell'invio della richiesta. Riprova."));
      } finally {
        setIsSending(false);
      }
    };

    return (
      <div style={S.sec}>
        <div style={{color:C.gold,fontSize:10,letterSpacing:4,fontWeight:700,marginBottom:14,textTransform:"uppercase"}}>{t("Partner with us","Colabora con nosotros","Collabora con noi")}</div>
        <h2 style={S.title}>{t("Your Details","Tus Datos","I Tuoi Dati")}</h2>
        <div style={S.goldLine}/>

        <div style={{background:C.card,border:"1px solid #C9A84C",borderRadius:16,padding:20,marginBottom:24,textAlign:"center"}}>
          <div style={{fontSize:28,marginBottom:8}}>🤝</div>
          <div style={{color:C.white,fontSize:14,fontWeight:600}}>{t("We'll get back to you to schedule your free interview","Te contactaremos para programar tu entrevista gratuita","Ti ricontatteremo per programmare il colloquio gratuito")}</div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16,marginBottom:24}}>
          <div>
            <div style={{fontSize:12,color:C.muted,marginBottom:4,fontWeight:600}}>{t("Name *","Nombre *","Nome *")}</div>
            <input ref={pNomeRef} style={fieldErrors.nome?inpErr:S.input} placeholder="Mario"/>
            {fieldErrors.nome&&<div style={errText}>{fieldErrors.nome}</div>}
          </div>
          <div>
            <div style={{fontSize:12,color:C.muted,marginBottom:4,fontWeight:600}}>{t("Surname *","Apellido *","Cognome *")}</div>
            <input ref={pCognomeRef} style={S.input} placeholder="Rossi"/>
          </div>
          <div>
            <div style={{fontSize:12,color:C.muted,marginBottom:4,fontWeight:600}}>{t("Phone *","Teléfono *","Telefono *")}</div>
            <input ref={pTelefonoRef} defaultValue="+" style={fieldErrors.telefono?inpErr:S.input} placeholder="+1 809 000 0000"/>
            {fieldErrors.telefono&&<div style={errText}>{fieldErrors.telefono}</div>}
          </div>
          <div>
            <div style={{fontSize:12,color:C.muted,marginBottom:4,fontWeight:600}}>Email *</div>
            <input ref={pEmailRef} style={fieldErrors.email?inpErr:S.input} placeholder="email@example.com"/>
            {fieldErrors.email&&<div style={errText}>{fieldErrors.email}</div>}
          </div>
          <div>
            <div style={{fontSize:12,color:C.muted,marginBottom:4,fontWeight:600}}>{t("Address","Dirección","Indirizzo")}</div>
            <input ref={pIndirizzoRef} style={S.input} placeholder="Bayahibe, Dominicus"/>
          </div>
          <div style={{gridColumn:"1 / -1"}}>
            <div style={{fontSize:12,color:C.muted,marginBottom:4,fontWeight:600}}>{t("Notes","Notas","Note")}</div>
            <textarea ref={pNoteRef} style={{...S.input,minHeight:80,resize:"vertical"}} placeholder="Additional notes..."/>
          </div>
        </div>

        <div style={{display:"flex",justifyContent:"space-between"}}>
          <button style={S.outBtn} onClick={()=>setPage("partner")}>← {t("Back","Atrás","Indietro")}</button>
          <button style={{...S.goldBtn, opacity:isSending?0.6:1, cursor:isSending?"not-allowed":"pointer"}} onClick={handlePartnerSend} disabled={isSending}>
            {isSending ? "…" : "📩"} {isSending ? t("Sending...","Enviando...","Invio...") : t("Send","Enviar","Invia")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={S.app}>
      <nav style={S.nav}>
        <div style={{display:"flex",alignItems:"center",gap:10,background:"#080808",borderRadius:16,padding:6}}>
          <div style={{position:"relative"}}>
            <button onClick={()=>setMenuOpen(v=>!v)} style={{background:"transparent",border:"1px solid #555",color:"#aaa",borderRadius:9,padding:"7px 16px",cursor:"pointer",fontSize:15,fontWeight:600,lineHeight:1,display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:18}}>☰</span>
              <span>{lang==="ru"?"Меню":lang==="es"?"Menú":"Menu"}</span>
            </button>
            {menuOpen && (
              <>
                <div onClick={()=>{setMenuOpen(false);setGuidesOpen(false);}} style={{position:"fixed",inset:0,zIndex:590}}/>
                <div style={{position:"absolute",top:"calc(100% + 6px)",left:0,background:"#111",border:"1px solid #333",borderRadius:10,padding:6,zIndex:600,display:"flex",flexDirection:"column",gap:4,minWidth:190,maxWidth:260,maxHeight:"78vh",overflowY:"auto",boxShadow:"0 8px 24px rgba(0,0,0,0.5)"}}>
                  {navItems.map(n=>(
                    <button key={n.id}
                      style={{background:page===n.id?"linear-gradient(135deg,#C9A84C,#E2C07A)":"transparent",color:page===n.id?"#000":"#aaa",border:"none",borderRadius:7,padding:"9px 14px",cursor:"pointer",fontSize:14,fontWeight:page===n.id?800:500,textAlign:"left"}}
                      onClick={()=>{if(n.id==="configurator"){setPrevPage(page);setStep(-1);}setPage(n.id);setMenuOpen(false);setGuidesOpen(false);}}>
                      {t(n.en, n.es, n.it)}
                    </button>
                  ))}

                  <div style={{height:1,background:"#2a2a2a",margin:"4px 2px"}}/>

                  <button onClick={()=>setGuidesOpen(v=>!v)} style={{background:"transparent",color:"#aaa",border:"none",borderRadius:7,padding:"9px 14px",cursor:"pointer",fontSize:14,fontWeight:600,textAlign:"left",display:"flex",alignItems:"center",justifyContent:"space-between",gap:8}}>
                    <span>{t("Golf Cart Guides","Guías de Golf Cart","Guide sui Golf Cart")}</span>
                    <span style={{fontSize:10,transform:guidesOpen?"rotate(180deg)":"none",transition:"transform 0.2s"}}>▾</span>
                  </button>

                  {guidesOpen && (
                    <div style={{display:"flex",flexDirection:"column",gap:2,paddingLeft:4}}>
                      <a href="/guias" onClick={(e)=>{navigateTo("/guias", e);setMenuOpen(false);setGuidesOpen(false);}}
                        style={{color:C.gold,textDecoration:"none",fontWeight:700,fontSize:13,padding:"8px 14px",borderRadius:7,cursor:"pointer"}}>
                        {t("See All Guides →","Ver Todas las Guías →","Vedi Tutte le Guide →")}
                      </a>
                      {GUIDE_MENU_SECTIONS.map((section,si)=>(
                        <div key={si} style={{marginTop:4}}>
                          <div style={{color:"#777",fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,padding:"6px 14px 2px"}}>
                            {t(section.cat.en, section.cat.es, section.cat.it)}
                          </div>
                          {section.items.map(item=>(
                            <a key={item.slug} href={"/"+item.slug} onClick={(e)=>{navigateTo("/"+item.slug, e);setMenuOpen(false);setGuidesOpen(false);}}
                              style={{display:"block",color:page===item.slug?"#000":"#aaa",background:page===item.slug?"linear-gradient(135deg,#C9A84C,#E2C07A)":"transparent",textDecoration:"none",fontSize:13,fontWeight:page===item.slug?800:500,padding:"8px 14px",borderRadius:7,cursor:"pointer"}}>
                              {t(item.en, item.es, item.it)}
                            </a>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}

                  <a href="/blog" onClick={(e)=>{navigateTo("/blog", e);setMenuOpen(false);setGuidesOpen(false);}}
                    style={{display:"block",color:page==="blog"?"#000":C.gold,background:page==="blog"?"linear-gradient(135deg,#C9A84C,#E2C07A)":"transparent",textDecoration:"none",fontWeight:700,fontSize:13,padding:"8px 14px",borderRadius:7,cursor:"pointer"}}>
                    {t6("Blog","Blog","Blog","Blog","Blog","Блог")}
                  </a>
                </div>
              </>
            )}
          </div>
          <div style={{position:"relative"}}>
            <button onClick={()=>setLangMenuOpen(v=>!v)} style={{background:"transparent",color:"#aaa",border:"1px solid #555",borderRadius:9,padding:"7px 14px",cursor:"pointer",fontSize:14,fontWeight:600,display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:16,lineHeight:1}}>🌐</span>
              <span>{t("Select your language","Selecciona tu idioma","Scegli la tua lingua")}</span>
              <span style={{fontSize:10,transform:langMenuOpen?"rotate(180deg)":"none",transition:"transform 0.2s"}}>▾</span>
            </button>
            {langMenuOpen && (
              <>
                <div onClick={()=>setLangMenuOpen(false)} style={{position:"fixed",inset:0,zIndex:590}}/>
                <div style={{position:"absolute",top:"calc(100% + 6px)",left:0,background:"#111",border:"1px solid #333",borderRadius:10,padding:6,zIndex:600,display:"flex",flexDirection:"column",gap:4,minWidth:120,boxShadow:"0 8px 24px rgba(0,0,0,0.5)"}}>
                  {[
                    {code:"en", cc:"gb"},
                    {code:"es", cc:"es"},
                    {code:"it", cc:"it"},
                    {code:"fr", cc:"fr"},
                    {code:"pl", cc:"pl"},
                    {code:"ru", cc:"ru"},
                  ].map(l=>(
                    <button key={l.code} onClick={()=>selectLang(l.code)} style={{background:lang===l.code?"#C9A84C":"transparent",color:lang===l.code?"#000":"#aaa",border:"none",borderRadius:7,padding:"7px 12px",cursor:"pointer",fontSize:14,fontWeight:lang===l.code?700:500,textTransform:"uppercase",display:"flex",alignItems:"center",gap:8,textAlign:"left"}}>
                      <img src={`https://flagcdn.com/24x18/${l.cc}.png`} alt="" style={{width:22,height:16,objectFit:"cover",borderRadius:2}}/> {l.code.toUpperCase()}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </nav>
      {page==="home"&&<Home/>}
      {page==="about"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <AboutPage t={t} S={S} C={C} setPage={setPage} lang={lang} />
        </Suspense>
      )}
      {page==="service"&&<Service/>}
      {page==="maintenance"&&<Maintenance/>}
      {page==="contact"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <ContactPage t={t} t6={t6} S={S} C={C} setPage={setPage} prevPage={prevPage} />
        </Suspense>
      )}
      {page==="partner"&&<Partner/>}
      {page==="partnerForm"&&<PartnerForm/>}
      {page==="chooseMode"&&<ChooseMode/>}
      {page==="readyModels"&&<ReadyModels/>}
      {page==="privacy"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <PrivacyPage t={t} S={S} C={C} setPage={setPage} />
        </Suspense>
      )}
      {(page==="model-a"||page==="model-b"||page==="model-c"||page==="model-d")&&<ModelPage/>}
      {page==="faq"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <FAQPage t={t} S={S} C={C} setPage={setPage} />
        </Suspense>
      )}
      {page==="golf-carts-dominican-republic"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <GolfCartsDRPage t={t} t6={t6} S={S} C={C} navigateTo={navigateTo} MODELS={MODELS} Img={Img} />
        </Suspense>
      )}
      {page==="golf-carts-punta-cana"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <GolfCartsPuntaCanaPage t={t} t6={t6} S={S} C={C} navigateTo={navigateTo} MODELS={MODELS} Img={Img} />
        </Suspense>
      )}
      {page==="golf-carts-bayahibe"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <GolfCartsBayahibePage t={t} t6={t6} S={S} C={C} navigateTo={navigateTo} MODELS={MODELS} Img={Img} />
        </Suspense>
      )}
      {page==="guias"&&<GuidesPage/>}
      {page==="quickConfig"&&(
        <QuickConfig cfg={cfg} setCfg={setCfg} upd={upd} t={t} t6={t6} total={totalPrice()}
          onBack={()=>{setPage("home");window.scrollTo({top:0});}}
          onNext={()=>{setPrevPage("quickConfig");setPage("configurator");setStep(4);window.scrollTo({top:0});}}
          MODELS={MODELS} SEATS_OPTIONS={SEATS_OPTIONS} SEAT_PRICE_EXTRA={SEAT_PRICE_EXTRA} RAL_COLORS={RAL_COLORS} SEAT_TYPES={SEAT_TYPES} SEAT_COLORS={SEAT_COLORS}
          seatTypePrice={seatTypePrice} defaultMotorFor={defaultMotorFor} defaultBatteryFor={defaultBatteryFor} IMGS={IMGS}/>
      )}
      {page==="blog"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <BlogPage t6={t6} S={S} C={C} navigateTo={navigateTo} />
        </Suspense>
      )}
      {page==="como-elegir-carrito-de-golf-republica-dominicana"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <GuideChooseGolfCartPage t6={t6} S={S} C={C} navigateTo={navigateTo} />
        </Suspense>
      )}
      {page==="bateria-litio-vs-plomo-carrito-de-golf"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <GuideLithiumVsLeadPage t6={t6} S={S} C={C} navigateTo={navigateTo} />
        </Suspense>
      )}
      {page==="48v-vs-72v-carrito-de-golf"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <Guide48vVs72vPage t6={t6} S={S} C={C} navigateTo={navigateTo} />
        </Suspense>
      )}
      {page==="carrito-de-golf-2-4-o-6-plazas"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <GuideSeatsPage t6={t6} S={S} C={C} navigateTo={navigateTo} />
        </Suspense>
      )}
      {page==="que-revisar-antes-de-comprar-carrito-de-golf"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <GuideBeforeBuyingPage t6={t6} S={S} C={C} navigateTo={navigateTo} />
        </Suspense>
      )}
      {page==="mantenimiento-carrito-de-golf-cerca-del-mar"&&(
        <Suspense fallback={
          <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
            Loading...
          </div>
        }>
          <GuideSeaMaintenancePage t6={t6} S={S} C={C} navigateTo={navigateTo} />
        </Suspense>
      )}
      {page==="serviceConfirm"&&<ServiceConfirm serviceNote={serviceNote} goBack={()=>setPage("service")} goHome={()=>setPage("home")} lang={lang}/>}
      {page==="configurator"&&(
        <div style={{maxWidth:1000,margin:"0 auto",padding:"32px 20px 80px"}}>
          {resumeDraft && (
            <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
              <div style={{background:C.card,border:"1.5px solid #C9A84C",borderRadius:20,padding:28,maxWidth:420,textAlign:"center"}}>
                <div style={{fontSize:32,marginBottom:12}}>🚗</div>
                <div style={{color:C.white,fontWeight:700,fontSize:16,lineHeight:1.6,marginBottom:8}}>
                  {t("You have a configuration in progress for","Tienes una configuración en curso para","Hai una configurazione in corso per")}
                </div>
                <div style={{color:C.gold,fontWeight:900,fontSize:22,marginBottom:20}}>
                  🚗 {(resumeDraft.cfg.cartName && resumeDraft.cfg.cartName.trim()) ? resumeDraft.cfg.cartName.trim() : "Golf Cart"}
                </div>
                <div style={{color:C.muted,fontSize:13,marginBottom:24}}>
                  {t("Do you want to continue where you left off?","¿Quieres continuar donde lo dejaste?","Vuoi continuare da dove avevi lasciato?")}
                </div>
                <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
                  <button style={S.outBtn} onClick={()=>{clearDraft();setResumeDraft(null);setStep(-1);}}>
                    {t("Start Over","Empezar de Nuevo","Ricomincia")}
                  </button>
                  <button style={S.goldBtn} onClick={()=>{setCfg(resumeDraft.cfg);setStep(resumeDraft.step);setResumeDraft(null);window.scrollTo({top:0,behavior:"smooth"});}}>
                    {t("Continue","Continuar","Continua")}
                  </button>
                </div>
              </div>
            </div>
          )}
          <div style={{textAlign:"center",marginBottom:10}}>
            <span style={{color:C.gold,fontWeight:700,fontSize:13}}>{t("Step","Paso","Passo")} {step+2} {t("of","de","di")} {STEPS.length}</span>
            <span style={{color:"#666",fontSize:11}}> </span>
          </div>
          {/* Barra progresso */}
          <div style={{marginBottom:16,background:"#1a1a1a",borderRadius:50,height:6,overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:50,background:"linear-gradient(90deg,#C9A84C,#E2C07A)",width:((step+2)/STEPS.length*100)+"%",transition:"width .4s ease"}}/>
          </div>
          <div style={{display:"flex",gap:0,marginBottom:28,overflowX:"auto",paddingBottom:4}}>
            {STEPS.map((s,i)=>(
              <div key={i} style={S.stepDot(i-1===step,i-1<step)}>
                {i-1<step?"✓ ":""}{t(s.en, s.es, s.it)}
              </div>
            ))}
          </div>
          <div key={step} style={{animation:"stepFadeIn 0.35s ease"}}>
            <Suspense fallback={
              <div style={{minHeight:"40vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#888"}}>
                Loading...
              </div>
            }>
              <ConfiguratorPage t={t} tName={tName} S={S} C={C} setPage={setPage} step={step} setStep={setStep} cfg={cfg} setCfg={setCfg} upd={upd} lang={lang} totalPrice={totalPrice} showOptionals={showOptionals} setShowOptionals={setShowOptionals} MODELS={MODELS} SEATS_OPTIONS={SEATS_OPTIONS} SEAT_PRICE_EXTRA={SEAT_PRICE_EXTRA} TIRE_PRICE_EXTRA={TIRE_PRICE_EXTRA} BATTERIES={BATTERIES} MOTORS={MOTORS} SEAT_TYPES={SEAT_TYPES} TIRES={TIRES} STEERING={STEERING} WINDSHIELDS={WINDSHIELDS} OPTIONAL_ITEMS={OPTIONAL_ITEMS} RAL_COLORS={RAL_COLORS} SEAT_COLORS={SEAT_COLORS} Img={Img} GolfCartPreview={GolfCartPreview} PaintedCart={PaintedCart} defaultMotorFor={defaultMotorFor} defaultBatteryFor={defaultBatteryFor} motorPrice={motorPrice} batteryPrice={batteryPrice} seatTypePrice={seatTypePrice} toggleOpt={toggleOpt} ru={ru} fr={fr} pl={pl} tNamePrefix={tNamePrefix} cartDisplayName={cartDisplayName} SummaryBar={SummaryBar} showSeatOpts={showSeatOpts} setShowSeatOpts={setShowSeatOpts} showSteerOpts={showSteerOpts} setShowSteerOpts={setShowSteerOpts} showOtherInch={showOtherInch} setShowOtherInch={setShowOtherInch} showGrass={showGrass} setShowGrass={setShowGrass} showWindOpts={showWindOpts} setShowWindOpts={setShowWindOpts} showTip={showTip} setShowTip={setShowTip} showBattOpts={showBattOpts} setShowBattOpts={setShowBattOpts} showMotorOpts={showMotorOpts} setShowMotorOpts={setShowMotorOpts} prevPage={prevPage} />
            </Suspense>
          </div>
        </div>
      )}
      <footer style={{borderTop:"1px solid #222",padding:"24px 20px",textAlign:"center"}}>
        <div style={{color:C.muted,fontSize:13}}>{t("Premium Golf Cart · Bayahibe & Dominicus · Dominican Republic","Premium Golf Cart · Bayahibe & Dominicus · República Dominicana","Premium Golf Cart · Bayahibe & Dominicus · Repubblica Dominicana")}</div>
        <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer" onClick={()=>track("review_click",{source:"footer",page})}
          style={{display:"inline-block",marginTop:8,color:"#C9A84C",fontSize:12,fontWeight:600,textDecoration:"none"}}>
          {t6("★ Leave us a review on Google","★ Déjanos una reseña en Google","★ Lasciaci una recensione su Google","★ Laissez-nous un avis sur Google","★ Zostaw nam opinię w Google","★ Оставьте нам отзыв в Google")}
        </a>
        <div style={{color:"#555",fontSize:11,marginTop:4}}>© {new Date().getFullYear()} TAAAC Solutions. {t("All rights reserved","Todos los derechos reservados","Tutti i diritti riservati")}.</div>
        <div style={{marginTop:8,display:"flex",gap:16,justifyContent:"center",alignItems:"center"}}>
          <span style={{color:"#555",fontSize:10,cursor:"pointer",textDecoration:"underline"}} onClick={()=>setPage("faq")}>
            FAQ
          </span>
          <span style={{color:"#555",fontSize:10,cursor:"pointer",textDecoration:"underline"}} onClick={()=>setPage("privacy")}>
            {t("Privacy Policy","Política de Privacidad","Informativa Privacy")}
          </span>
          <a href="/blog" onClick={(e)=>navigateTo("/blog", e)} style={{color:"#555",fontSize:10,cursor:"pointer",textDecoration:"underline"}}>
            {t6("Blog","Blog","Blog","Blog","Blog","Блог")}
          </a>
          <a href="https://www.instagram.com/taaac.solutions" target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",color:"#555"}} title="Instagram">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="#555"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
          </a>
        </div>
        </footer>
      {!(page==="configurator" && step===7) && page!=="quickConfig" && (
      <a href={"https://wa.me/18494100261?text="+encodeURIComponent(
          (page==="configurator" && cfg.model)
            ? t6("Hi, I have a question about the Model "+cfg.model+" golf cart.","Hola, tengo una pregunta sobre el golf cart Modelo "+cfg.model+".","Ciao, ho una domanda sui golf cart modello "+cfg.model+".","Bonjour, j'ai une question sur la voiturette de golf Modèle "+cfg.model+".","Cześć, mam pytanie dotyczące wózka golfowego Model "+cfg.model+".","Здравствуйте, у меня вопрос о гольф-каре Модель "+cfg.model+".")
            : t6("Hi, I have a question about TAAAC Solutions golf carts.","Hola, tengo una pregunta sobre los golf carts de TAAAC Solutions.","Ciao, ho una domanda sui golf cart TAAAC Solutions.","Bonjour, j'ai une question sur les voiturettes de golf TAAAC Solutions.","Cześć, mam pytanie dotyczące wózków golfowych TAAAC Solutions.","Здравствуйте, у меня вопрос о гольф-карах TAAAC Solutions.")
        )} target="_blank" rel="noopener noreferrer"
        style={{position:"fixed",bottom:20,right:20,zIndex:300,width:56,height:56,borderRadius:"50%",background:"#25D366",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 16px rgba(0,0,0,0.4)",textDecoration:"none"}}
        title="WhatsApp">
        <svg viewBox="0 0 32 32" width="28" height="28" fill="#fff"><path d="M16.001 3C9.373 3 4 8.373 4 15c0 2.625.86 5.055 2.312 7.031L4 29l7.157-2.281A11.94 11.94 0 0 0 16.001 27C22.628 27 28 21.627 28 15S22.628 3 16.001 3zm0 2c5.523 0 10 4.477 10 10s-4.477 10-10 10a9.96 9.96 0 0 1-5.086-1.398l-.365-.217-3.789 1.207 1.229-3.693-.239-.38A9.96 9.96 0 0 1 6 15c0-5.523 4.478-10 10.001-10zm-3.61 5.06c-.198 0-.52.074-.792.372-.271.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.075.148.198 2.057 3.278 5.076 4.462 2.516.988 3.028.792 3.575.743.546-.05 1.762-.72 2.01-1.414.247-.694.247-1.29.173-1.414-.074-.124-.271-.198-.568-.347-.297-.148-1.762-.87-2.036-.968-.273-.099-.472-.148-.67.148-.198.297-.767.968-.94 1.166-.173.198-.347.223-.644.074-.297-.148-1.253-.462-2.387-1.472-.883-.788-1.48-1.762-1.653-2.06-.173-.297-.019-.457.13-.605.134-.133.297-.347.446-.52.148-.174.198-.298.297-.496.099-.198.05-.372-.025-.52-.074-.148-.67-1.613-.918-2.208-.242-.583-.487-.504-.67-.513-.173-.008-.371-.01-.57-.01z"/></svg>
      </a>
      )}
      {page==="home" && !narrowScreen && (
        <a href="https://www.instagram.com/taaac.solutions" target="_blank" rel="noopener noreferrer"
          style={{position:"fixed",bottom:86,right:20,zIndex:300,width:56,height:56,borderRadius:"50%",background:"radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285AEB 90%)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 16px rgba(0,0,0,0.4)",textDecoration:"none"}}
          title="Instagram">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
        </a>
      )}
      {!cookieConsent && (
        <div style={{position:"fixed",bottom:0,left:0,right:0,zIndex:400,background:"#111",borderTop:"1px solid #333",padding:"16px 20px",display:"flex",flexWrap:"wrap",gap:16,alignItems:"center",justifyContent:"center",boxShadow:"0 -4px 20px rgba(0,0,0,0.4)"}}>
          <div style={{color:C.muted,fontSize:13,maxWidth:560,textAlign:"center"}}>
            {t(
              "We use cookies to analyze site traffic and improve your experience. See our Privacy Policy for details.",
              "Utilizamos cookies para analizar el tráfico del sitio y mejorar tu experiencia. Consulta nuestra Política de Privacidad para más información.",
              "Utilizziamo cookie per analizzare il traffico del sito e migliorare la tua esperienza. Consulta la nostra Informativa Privacy per maggiori dettagli."
            )}
            {" "}
            <span style={{color:"#C9A84C",textDecoration:"underline",cursor:"pointer"}} onClick={()=>setPage("privacy")}>
              {t("Privacy Policy","Política de Privacidad","Informativa Privacy")}
            </span>
          </div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={rejectCookies} style={{background:"transparent",color:C.muted,border:"1px solid #555",borderRadius:8,padding:"8px 18px",cursor:"pointer",fontSize:13,fontWeight:600}}>
              {t("Reject","Rechazar","Rifiuta")}
            </button>
            <button onClick={acceptCookies} style={{background:"linear-gradient(135deg,#C9A84C,#E2C07A)",color:"#000",border:"none",borderRadius:8,padding:"8px 18px",cursor:"pointer",fontSize:13,fontWeight:700}}>
              {t("Accept","Aceptar","Accetta")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
