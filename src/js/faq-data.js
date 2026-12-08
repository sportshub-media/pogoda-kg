// Weather FAQ content — Kyrgyzstan-wide (homepage) and per-city (dedicated
// city pages). Grounded in real regional climate data (Kyrgyzhydromet /
// published climate references), written distinctly per city rather than
// templated stat-swapping — both to target real "weather in X in winter/
// summer" search queries and to avoid the near-duplicate content Google
// flags across templated pages. Pure data module (no DOM/page side effects),
// so it's safe for both build.js (SSR + FAQPage JSON-LD) and app.js
// (re-render on client-side language switch) to import directly.

export const HOME_FAQ = {
  EN: [
    { q: "What is Kyrgyzstan's climate like?", a: "Kyrgyzstan has a sharply continental climate that changes dramatically with elevation — hot, dry summers in low valleys around Bishkek, Osh and Jalal-Abad, and much harsher winters in high mountain regions like Naryn." },
    { q: "What is the best time to visit Kyrgyzstan?", a: "Late May through September is generally best, when mountain passes are open and lakeside spots like Issyk-Kul are at their warmest. July and August bring the strongest heat in the south, while June and September are milder with fewer crowds." },
    { q: "How cold does it get in Kyrgyzstan in winter?", a: "It varies sharply by region: lowland cities like Bishkek typically see winter nights around -7°C to -10°C, while high-altitude Naryn regularly drops to -20°C or colder, with extreme cold snaps reaching -40°C." }
  ],
  RU: [
    { q: "Какой климат в Кыргызстане?", a: "В Кыргызстане резко континентальный климат, который сильно меняется с высотой — жаркое сухое лето в низинных долинах вокруг Бишкека, Оша и Джалал-Абада, и куда более суровые зимы в высокогорных районах, таких как Нарын." },
    { q: "Когда лучше всего ехать в Кыргызстан?", a: "Обычно лучшее время — с конца мая по сентябрь, когда открыты горные перевалы, а такие места, как Иссык-Куль, наиболее тёплые. Июль и август приносят самую сильную жару на юге, а июнь и сентябрь мягче и менее многолюдны." },
    { q: "Насколько холодно в Кыргызстане зимой?", a: "Это сильно зависит от региона: в низинных городах вроде Бишкека зимние ночи обычно держатся около -7...-10°C, тогда как высокогорный Нарын регулярно опускается до -20°C и ниже, а в самые суровые морозы столбик термометра может достигать -40°C." }
  ],
  KG: [
    { q: "Кыргызстандын климаты кандай?", a: "Кыргызстанда бийиктикке жараша курч өзгөрүүчү континенталдык климат бар — Бишкек, Ош, Жалал-Абад тегерегиндеги ойдуң өрөөндөрдө ысык, кургак жай, ал эми Нарын сыяктуу бийик тоолуу райондордо алда канча катаал кыш." },
    { q: "Кыргызстанга баруу үчүн эң ыңгайлуу мезгил качан?", a: "Адатта майдын аягынан сентябрга чейинки мезгил эң ылайыктуу, тоо ашуулары ачык турат, ал эми Ысык-Көл сыяктуу жерлер эң жылуу болот. Июль-августта түштүктө эң катуу ысык болот, ал эми июнь менен сентябрь жумшагыраак, эл азыраак." },
    { q: "Кыргызстанда кышында канчалык суук болот?", a: "Бул региондон региондо катуу айырмаланат: Бишкек сыяктуу ойдуң шаарларда кышкы түндөр адатта -7...-10°C тегерегинде болот, ал эми бийик тоолуу Нарын дайыма -20°Cден төмөн, эң катуу суукта -40°Cге чейин түшөт." }
  ]
};

// Additional general-Kyrgyzstan questions for the dedicated /faq page (kept
// separate from HOME_FAQ so the homepage section itself stays short — the
// full FAQ page shows HOME_FAQ + MORE_GENERAL_FAQ together).
export const MORE_GENERAL_FAQ = {
  EN: [
    { q: "Does it rain a lot in Kyrgyzstan?", a: "Not for most of the year — Kyrgyzstan's climate is largely dry, but spring (March through June) is the wettest stretch, with April and May typically bringing the most rain, especially in the foothills. Summers turn hot and dry, particularly in the southern valleys." },
    { q: "When is the rainy season in Kyrgyzstan?", a: "The rainy season generally runs from March to June, with April and May the wettest months — foothill areas can see 60mm to 150mm of rain in April alone. By July, most regions dry out considerably." },
    { q: "What should I pack for a trip to Kyrgyzstan?", a: "Pack in layers regardless of season. Even in summer, mountain nights can drop close to 0°C while lowland afternoons reach +30°C, so bring a warm fleece or wool sweater and a windproof, waterproof jacket alongside lighter clothing for the valleys. Sturdy trekking shoes are essential if you're heading into the mountains." },
    { q: "How much snow does Kyrgyzstan get in winter?", a: "It varies enormously by region — high-altitude areas like Naryn see regular, heavy snowfall through the winter, while some intermountain basins near Issyk-Kul stay comparatively snow-free. Lowland cities like Bishkek typically get light-to-moderate snow on 9 to 11 days a month between December and February." },
    { q: "What causes mudflows (sel) in Kyrgyzstan's mountains?", a: "Mudflows, known locally as \"sel,\" are triggered by intense rainfall in mountainous and foothill areas, especially during the summer storm season. Kyrgyzstan's Ministry of Emergency Situations regularly issues storm warnings advising against travel into mountain gorges or camping near riverbeds when heavy rain is forecast." }
  ],
  RU: [
    { q: "В Кыргызстане часто идут дожди?", a: "Большую часть года — нет: климат в Кыргызстане в основном сухой, но весна (с марта по июнь) — самый дождливый период, при этом больше всего осадков обычно выпадает в апреле и мае, особенно в предгорьях. Лето становится жарким и сухим, особенно в южных долинах." },
    { q: "Когда в Кыргызстане сезон дождей?", a: "Сезон дождей обычно длится с марта по июнь, самые дождливые месяцы — апрель и май: в предгорьях в апреле может выпадать от 60 до 150 мм осадков. К июлю большинство регионов заметно подсыхает." },
    { q: "Что взять с собой в поездку в Кыргызстан?", a: "Берите одежду многослойно, независимо от сезона. Даже летом ночью в горах температура может опускаться почти до 0°C, тогда как днём в долинах бывает до +30°C, поэтому возьмите тёплый флис или шерстяной свитер и непродуваемую непромокаемую куртку вместе с лёгкой одеждой для долин. Если планируете горные походы, обязательно нужна прочная треккинговая обувь." },
    { q: "Сколько снега выпадает в Кыргызстане зимой?", a: "Это сильно зависит от региона: в высокогорных районах вроде Нарына зимой регулярно выпадает много снега, тогда как некоторые межгорные котловины у Иссык-Куля остаются сравнительно малоснежными. В низинных городах вроде Бишкека обычно бывает небольшой-умеренный снег в течение 9-11 дней в месяц с декабря по февраль." },
    { q: "Что вызывает сели в горах Кыргызстана?", a: "Сели вызываются интенсивными ливнями в горных и предгорных районах, особенно в летний грозовой сезон. МЧС Кыргызской Республики регулярно объявляет штормовые предупреждения, рекомендуя воздержаться от поездок в горные ущелья и от лагерей у русел рек при прогнозе сильных дождей." }
  ],
  KG: [
    { q: "Кыргызстанда көп жамгыр жаайбы?", a: "Жылдын көпчүлүк бөлүгүндө — жок: Кыргызстандын климаты негизинен кургак, бирок жаз (мартан июнга чейин) эң жамгырлуу мезгил, эң көп жамгыр адатта апрель менен майда жаайт, өзгөчө тоо этектеринде. Жай ысык жана кургак болуп калат, өзгөчө түштүк өрөөндөрдө." },
    { q: "Кыргызстанда жамгыр мезгили качан?", a: "Жамгыр мезгили адатта мартан июнга чейин созулат, эң жамгырлуу айлар — апрель менен май: тоо этегиндеги аймактарда апрелде 60-150 мм жамгыр жаашы мүмкүн. Июлга карай көпчүлүк региондор кыйла кургайт." },
    { q: "Кыргызстанга сапарга эмне алып барыш керек?", a: "Мезгилине карабастан катмарлап кийинүү керек. Жайында да тоодо түнкүсүн температура нөлгө жакын түшүшү мүмкүн, ал эми күндүз өрөөндөрдө +30°Cге чейин жетет, ошондуктан жылуу флис же жүн свитер жана шамалдан, жамгырдан коргогон курткасын жеңил кийимдер менен кошо алып жүрүңүз. Тоого чыгууну пландасаңыз, бекем треккинг бут кийими сөзсүз керек." },
    { q: "Кыргызстанда кышында канча кар жаайт?", a: "Бул региондон региондо катуу айырмаланат: Нарын сыяктуу бийик тоолуу райондордо кышында дайыма көп кар жаайт, ал эми Ысык-Көл жанындагы кээ бир тоо аралык ойдуңдарда кар салыштырмалуу аз болот. Бишкек сыяктуу ойдуң шаарларда адатта декабрдан февралга чейин айына 9-11 күн орточо кар жаайт." },
    { q: "Кыргызстандын тоолорунда селди эмне пайда кылат?", a: "Сел тоолуу жана тоо этегиндеги райондордогу катуу жамгырлардан пайда болот, өзгөчө жайкы бороон мезгилинде. Кыргыз Республикасынын ӨКМи катуу жамгыр божомолдонгондо тоо капчыгайларына баруудан жана дарыя жээктеринде лагерь тигүүдөн алыс болууну сунуштап, штормдук эскертүүлөрдү үзгүлтүксүз жарыялайт." }
  ]
};

export const CITY_FAQ = {
  bishkek: {
    EN: [
      { q: "What's the weather like in Bishkek in winter?", a: "Winters in Bishkek are cold and fairly dry: in January, highs average about +1°C and lows about -8°C. Snow is common from December through February, typically falling on 9 to 11 days a month." },
      { q: "What's the weather like in Bishkek in summer?", a: "Summers are hot and largely dry: in July, highs average about +32°C and lows about +19°C. The city's continental climate brings sharp swings between a hot afternoon and a much cooler evening." },
      { q: "What's the best time to visit Bishkek?", a: "Late spring (May) and early autumn (September) offer the most comfortable conditions, avoiding both the winter cold and the peak summer heat." }
    ],
    RU: [
      { q: "Какая погода в Бишкеке зимой?", a: "Зимы в Бишкеке холодные и довольно сухие: в январе днём в среднем около +1°C, ночью около -8°C. С декабря по февраль часто идёт снег — в среднем 9-11 снежных дней в месяц." },
      { q: "Какая погода в Бишкеке летом?", a: "Лето жаркое и в основном сухое: в июле днём в среднем около +32°C, ночью около +19°C. Резко континентальный климат города даёт заметный перепад между жарким днём и куда более прохладным вечером." },
      { q: "Когда лучше всего ехать в Бишкек?", a: "Поздняя весна (май) и начало осени (сентябрь) — самое комфортное время, без зимнего холода и пиковой летней жары." }
    ],
    KG: [
      { q: "Бишкекте кышында аба ырайы кандай?", a: "Бишкекте кыш суук жана салыштырмалуу кургак: январда күндүз орточо +1°C, түнкүсүн -8°C тегерегинде. Декабрдан февралга чейин көбүнчө кар жаайт — айына орто эсеп менен 9-11 күн." },
      { q: "Бишкекте жайында аба ырайы кандай?", a: "Жай ысык жана негизинен кургак: июлда күндүз орточо +32°C, түнкүсүн +19°C тегерегинде. Шаардын курч континенталдык климаты ысык күн менен алда канча салкын кечтин ортосунда курч айырманы берет." },
      { q: "Бишкекке баруу үчүн эң ылайыктуу мезгил качан?", a: "Жаздын аягы (май) жана күздүн башы (сентябрь) эң ыңгайлуу мезгил, кыштын суугу да, жайдын эң ысыгы да жок." }
    ]
  },
  tokmok: {
    EN: [
      { q: "What's the weather like in Tokmok in winter?", a: "Like the rest of the Chuy valley, Tokmok has cold, dry winters, with nights regularly falling below freezing and periodic snow between December and February." },
      { q: "What's the weather like in Tokmok in summer?", a: "Summers in Tokmok are hot and dry, similar to nearby Bishkek: in July, highs average about +32°C and lows about +18°C." },
      { q: "What's the best time to visit Tokmok?", a: "May and September bring the mildest weather, sitting comfortably between the winter cold and the peak summer heat of the Chuy valley." }
    ],
    RU: [
      { q: "Какая погода в Токмоке зимой?", a: "Как и во всей Чуйской долине, зима в Токмоке холодная и сухая, ночи регулярно опускаются ниже нуля, а с декабря по февраль периодически идёт снег." },
      { q: "Какая погода в Токмоке летом?", a: "Лето в Токмоке жаркое и сухое, как и в соседнем Бишкеке: в июле днём в среднем около +32°C, ночью около +18°C." },
      { q: "Когда лучше всего ехать в Токмок?", a: "Май и сентябрь — самое мягкое время, между зимним холодом и пиковой летней жарой Чуйской долины." }
    ],
    KG: [
      { q: "Токмокто кышында аба ырайы кандай?", a: "Бүткүл Чүй өрөөнүндөгүдөй эле, Токмокто кыш суук жана кургак, түндөр дайыма нөлдөн төмөн түшөт, декабрдан февралга чейин мезгил-мезгили менен кар жаайт." },
      { q: "Токмокто жайында аба ырайы кандай?", a: "Токмоктогу жай, жакын жердеги Бишкектегидей эле, ысык жана кургак: июлда күндүз орточо +32°C, түнкүсүн +18°C тегерегинде." },
      { q: "Токмокко баруу үчүн эң ылайыктуу мезгил качан?", a: "Май жана сентябрь — Чүй өрөөнүнүн кышкы суугу менен жайкы эң ысыгынын ортосундагы эң жумшак мезгил." }
    ]
  },
  osh: {
    EN: [
      { q: "What's the weather like in Osh in winter?", a: "Winters in Osh are relatively mild for Kyrgyzstan, with daytime temperatures often staying just above freezing, though nights turn consistently cold. Severe frost is uncommon compared to the north of the country." },
      { q: "What's the weather like in Osh in summer?", a: "Summers in Osh are hot: in July, highs average about +32°C and lows about +21°C, and heat waves push afternoons past +35°C and occasionally to +40°C." },
      { q: "What's the best time to visit Osh?", a: "April-May and September-October are the most comfortable months, avoiding both the intense summer heat and the coldest winter nights." }
    ],
    RU: [
      { q: "Какая погода в Оше зимой?", a: "Зима в Оше сравнительно мягкая для Кыргызстана: днём температура часто держится чуть выше нуля, хотя ночи стабильно холодные. Сильные морозы бывают редко — реже, чем на севере страны." },
      { q: "Какая погода в Оше летом?", a: "Лето в Оше жаркое: в июле днём в среднем около +32°C, ночью около +21°C, а в жару днём бывает выше +35°C и иногда до +40°C." },
      { q: "Когда лучше всего ехать в Ош?", a: "Апрель-май и сентябрь-октябрь — самые комфортные месяцы, без сильной летней жары и самых холодных зимних ночей." }
    ],
    KG: [
      { q: "Ошто кышында аба ырайы кандай?", a: "Ош үчүн кыш Кыргызстандын башка жерлерине караганда бир кыйла жумшак: күндүз температура көбүнчө нөлдөн бир аз жогору турат, бирок түндөр дайыма суук. Катуу аяз өлкөнүн түндүгүнө караганда сейрек кездешет." },
      { q: "Ошто жайында аба ырайы кандай?", a: "Ош үчүн жай ысык: июлда күндүз орточо +32°C, түнкүсүн +21°C тегерегинде, ысык мезгилде +35°Cден ашып, кээде +40°Cге чейин жетет." },
      { q: "Ошко баруу үчүн эң ылайыктуу мезгил качан?", a: "Апрель-май жана сентябрь-октябрь эң ыңгайлуу айлар, катуу жайкы ысыктан жана эң суук кыштан алыс." }
    ]
  },
  uzgen: {
    EN: [
      { q: "What's the weather like in Uzgen in winter?", a: "Uzgen shares the Osh region's relatively mild winter climate, with daytime temperatures usually close to or just above freezing and only occasional hard frost." },
      { q: "What's the weather like in Uzgen in summer?", a: "Summers in Uzgen are hot, much like nearby Osh: in July, highs average about +30°C and lows about +18°C, and heat waves push afternoons above +35°C." },
      { q: "What's the best time to visit Uzgen?", a: "Spring and early autumn bring the most comfortable weather, avoiding the harshest summer heat of the southern valley." }
    ],
    RU: [
      { q: "Какая погода в Узгене зимой?", a: "В Узгене, как и во всей Ошской области, зима сравнительно мягкая: дневная температура обычно держится около нуля или чуть выше, сильные морозы редки." },
      { q: "Какая погода в Узгене летом?", a: "Лето в Узгене жаркое, как и в соседнем Оше: в июле днём в среднем около +30°C, ночью около +18°C, а в жару бывает выше +35°C." },
      { q: "Когда лучше всего ехать в Узген?", a: "Весна и начало осени — самое комфортное время, без сильнейшей летней жары южной долины." }
    ],
    KG: [
      { q: "Өзгөндө кышында аба ырайы кандай?", a: "Өзгөн Ош облусунун калган бөлүгүндөгүдөй эле салыштырмалуу жумшак кышы менен айырмаланат: күндүзгү температура адатта нөлгө жакын же андан бир аз жогору, катуу аяз сейрек болот." },
      { q: "Өзгөндө жайында аба ырайы кандай?", a: "Өзгөндөгү жай, жакын жердеги Оштогудай эле, ысык: июлда күндүз орточо +30°C, түнкүсүн +18°C тегерегинде, ысык мезгилде +35°Cден жогору көтөрүлөт." },
      { q: "Өзгөнгө баруу үчүн эң ылайыктуу мезгил качан?", a: "Жаз жана күздүн башы эң ыңгайлуу мезгил, түштүк өрөөндүн эң катуу жайкы ысыгынан алыс." }
    ]
  },
  'jalal-abad': {
    EN: [
      { q: "What's the weather like in Jalal-Abad in winter?", a: "Winters in Jalal-Abad are comparatively mild: in January, highs average about +6°C and lows about -5°C, with only occasional hard freezes." },
      { q: "What's the weather like in Jalal-Abad in summer?", a: "Summers are hot and dry: in July, highs average about +33°C and lows about +19°C, and the hottest stretches can pass +40°C." },
      { q: "What's the best time to visit Jalal-Abad?", a: "Late spring and early autumn offer the mildest conditions, avoiding the intense midsummer heat of the valley." }
    ],
    RU: [
      { q: "Какая погода в Джалал-Абаде зимой?", a: "Зима в Джалал-Абаде сравнительно мягкая: в январе днём в среднем около +6°C, ночью около -5°C, сильные морозы бывают лишь изредка." },
      { q: "Какая погода в Джалал-Абаде летом?", a: "Лето жаркое и сухое: в июле днём в среднем около +33°C, ночью около +19°C, а в самые жаркие периоды бывает выше +40°C." },
      { q: "Когда лучше всего ехать в Джалал-Абад?", a: "Поздняя весна и начало осени дают самые мягкие условия, без изнуряющей жары середины лета в долине." }
    ],
    KG: [
      { q: "Жалал-Абадда кышында аба ырайы кандай?", a: "Жалал-Абадда кыш салыштырмалуу жумшак: январда күндүз орточо +6°C, түнкүсүн -5°C тегерегинде, катуу аяз сейрек гана болот." },
      { q: "Жалал-Абадда жайында аба ырайы кандай?", a: "Жай ысык жана кургак: июлда күндүз орточо +33°C, түнкүсүн +19°C тегерегинде, эң ысык мезгилдерде +40°Cден да жогору көтөрүлүшү мүмкүн." },
      { q: "Жалал-Абадга баруу үчүн эң ылайыктуу мезгил качан?", a: "Жаздын аягы жана күздүн башы өрөөндүн жайкы ысыгынан алыс, эң жумшак шарттарды берет." }
    ]
  },
  'kara-balta': {
    EN: [
      { q: "What's the weather like in Kara-Balta in winter?", a: "Kara-Balta sees a typical Chuy valley winter — cold and largely dry, with average daytime temperatures dipping toward freezing and colder nights common from December to February." },
      { q: "What's the weather like in Kara-Balta in summer?", a: "Summer in Kara-Balta is hot: in July, highs average about +32°C and lows about +18°C, and heat spells push afternoons higher still." },
      { q: "What's the best time to visit Kara-Balta?", a: "Late spring and early autumn offer the most balanced conditions, avoiding the extremes of the Chuy valley's winter cold and summer heat." }
    ],
    RU: [
      { q: "Какая погода в Кара-Балте зимой?", a: "В Кара-Балте, как и во всей Чуйской долине, зима холодная и в основном сухая: средняя дневная температура опускается к нулю, а с декабря по февраль часто бывают холодные ночи." },
      { q: "Какая погода в Кара-Балте летом?", a: "Лето в Кара-Балте жаркое: в июле днём в среднем около +32°C, ночью около +18°C, а в периоды жары бывает и выше." },
      { q: "Когда лучше всего ехать в Кара-Балту?", a: "Поздняя весна и начало осени дают самые сбалансированные условия, без крайностей зимнего холода и летней жары Чуйской долины." }
    ],
    KG: [
      { q: "Кара-Балтада кышында аба ырайы кандай?", a: "Кара-Балтада, бүткүл Чүй өрөөнүндөгүдөй эле, кыш суук жана негизинен кургак: орточо күндүзгү температура нөлгө жакындайт, декабрдан февралга чейин суук түндөр көп кездешет." },
      { q: "Кара-Балтада жайында аба ырайы кандай?", a: "Кара-Балтадагы жай ысык: июлда күндүз орточо +32°C, түнкүсүн +18°C тегерегинде, ысык мезгилдерде андан да жогору көтөрүлөт." },
      { q: "Кара-Балтага баруу үчүн эң ылайыктуу мезгил качан?", a: "Жаздын аягы жана күздүн башы Чүй өрөөнүнүн кышкы суугу менен жайкы ысыгынын ортосундагы эң тең салмактуу шарттарды берет." }
    ]
  },
  karakol: {
    EN: [
      { q: "What's the weather like in Karakol in winter?", a: "Karakol's winters are milder than much of highland Kyrgyzstan thanks to Issyk-Kul, which rarely freezes: in January, highs average about -2°C and lows about -10°C." },
      { q: "What's the weather like in Karakol in summer?", a: "Summers in Karakol are warm and dry without the intense heat of the southern valleys: in July, highs average about +22°C and lows about +12°C, ideal for hiking and mountain trips." },
      { q: "What's the best time to visit Karakol?", a: "Late June through September is the classic window, combining warm, stable weather with open mountain trails around the lake." }
    ],
    RU: [
      { q: "Какая погода в Караколе зимой?", a: "Зима в Караколе мягче, чем в большинстве высокогорных районов Кыргызстана, благодаря Иссык-Кулю, который почти никогда не замерзает: в январе днём в среднем около -2°C, ночью около -10°C." },
      { q: "Какая погода в Караколе летом?", a: "Лето в Караколе тёплое и сухое, без изнуряющей жары южных долин: в июле днём в среднем около +22°C, ночью около +12°C — отличные условия для походов и горных экскурсий." },
      { q: "Когда лучше всего ехать в Каракол?", a: "С конца июня по сентябрь — классическое время: тёплая устойчивая погода сочетается с открытыми горными тропами вокруг озера." }
    ],
    KG: [
      { q: "Караколдо кышында аба ырайы кандай?", a: "Караколдогу кыш Кыргызстандын көпчүлүк бийик тоолуу райондоруна караганда жумшагыраак, себеби Ысык-Көл дээрлик тоңбойт: январда күндүз орточо -2°C, түнкүсүн -10°C тегерегинде." },
      { q: "Караколдо жайында аба ырайы кандай?", a: "Караколдогу жай жылуу жана кургак, түштүк өрөөндөрдүн катуу ысыгы жок: июлда күндүз орточо +22°C, түнкүсүн +12°C тегерегинде — жөө жүрүш жана тоо экскурсиялары үчүн эң ылайыктуу." },
      { q: "Караколго баруу үчүн эң ылайыктуу мезгил качан?", a: "Июндун аягынан сентябрга чейин — классикалык мезгил: жылуу, туруктуу аба ырайы көл тегерегиндеги ачык тоо жолдору менен айкалышат." }
    ]
  },
  balykchy: {
    EN: [
      { q: "What's the weather like in Balykchy in winter?", a: "Balykchy, on Issyk-Kul's western shore, shares the lake's moderating effect, with winter temperatures generally milder than in the surrounding highlands, though it's also drier and windier than the eastern shore." },
      { q: "What's the weather like in Balykchy in summer?", a: "Summers are warm and notably dry — the western end of the lake receives far less rainfall than Karakol's side, making for consistently sunny conditions." },
      { q: "What's the best time to visit Balykchy?", a: "Summer, from June through September, brings the warmest and driest conditions for exploring the lake's western shore." }
    ],
    RU: [
      { q: "Какая погода в Балыкчы зимой?", a: "Балыкчы на западном берегу Иссык-Куля тоже ощущает смягчающее влияние озера: зимние температуры обычно мягче, чем в окрестных высокогорьях, хотя здесь суше и ветренее, чем на восточном берегу." },
      { q: "Какая погода в Балыкчы летом?", a: "Лето тёплое и заметно сухое — западная оконечность озера получает намного меньше осадков, чем сторона Каракола, поэтому погода стабильно солнечная." },
      { q: "Когда лучше всего ехать в Балыкчы?", a: "Лето, с июня по сентябрь, приносит самые тёплые и сухие условия для знакомства с западным берегом озера." }
    ],
    KG: [
      { q: "Балыкчыда кышында аба ырайы кандай?", a: "Ысык-Көлдүн батыш жээгиндеги Балыкчы да көлдүн жумшартуучу таасирин сезет: кышкы температура тегеректеги бийик тоолорго караганда адатта жумшагыраак, бирок чыгыш жээкке караганда кургагыраак жана шамалдуураак." },
      { q: "Балыкчыда жайында аба ырайы кандай?", a: "Жай жылуу жана байкаларлык кургак — көлдүн батыш учу Каракол тарабына караганда алда канча аз жамгыр алат, ошондуктан аба ырайы туруктуу күндүү болот." },
      { q: "Балыкчыга баруу үчүн эң ылайыктуу мезгил качан?", a: "Июндан сентябрга чейинки жай көлдүн батыш жээгин кыдыруу үчүн эң жылуу жана эң кургак шарттарды берет." }
    ]
  },
  naryn: {
    EN: [
      { q: "What's the weather like in Naryn in winter?", a: "Naryn has the coldest winters of the cities on this site: in January, highs average about -2°C and lows about -13°C, and because cold air collects in its valley, cold snaps bring nights below -20°C." },
      { q: "What's the weather like in Naryn in summer?", a: "Summers are short but pleasantly warm: in July, highs average about +25°C and lows about +12°C, a welcome break from the long, harsh winter." },
      { q: "What's the best time to visit Naryn?", a: "July and August are by far the most comfortable months, since Naryn's high-altitude winters are severe even by Kyrgyzstan standards." }
    ],
    RU: [
      { q: "Какая погода в Нарыне зимой?", a: "Нарын — город с самой холодной зимой среди городов на сайте: в январе днём в среднем около -2°C, ночью около -13°C, а так как в долине скапливается холодный воздух, в морозы ночью бывает ниже -20°C." },
      { q: "Какая погода в Нарыне летом?", a: "Лето короткое, но приятно тёплое: в июле днём в среднем около +25°C, ночью около +12°C — долгожданная передышка после долгой суровой зимы." },
      { q: "Когда лучше всего ехать в Нарын?", a: "Июль и август — безусловно самые комфортные месяцы, ведь высокогорная зима в Нарыне сурова даже по меркам Кыргызстана." }
    ],
    KG: [
      { q: "Нарында кышында аба ырайы кандай?", a: "Нарын — сайттагы шаарлардын ичинен кышы эң суук шаар: январда күндүз орточо -2°C, түнкүсүн -13°C тегерегинде, ал эми өрөөнгө суук аба топтолгондуктан, катуу суукта түндө аба -20°Cден төмөн түшөт." },
      { q: "Нарында жайында аба ырайы кандай?", a: "Жай кыска, бирок жагымдуу жылуу: июлда күндүз орточо +25°C, түнкүсүн +12°C тегерегинде — узак жана катаал кыштан кийинки күтүлгөн эс алуу." },
      { q: "Нарынга баруу үчүн эң ылайыктуу мезгил качан?", a: "Июль жана август — эч талашсыз эң ыңгайлуу айлар, себеби Нарындын бийик тоолуу кышы Кыргызстандын өз чени боюнча да катаал." }
    ]
  },
  talas: {
    EN: [
      { q: "What's the weather like in Talas in winter?", a: "Talas has a continental valley climate with cold, dry winters, similar in character to Kyrgyzstan's other lowland regions, with temperatures regularly dropping below freezing overnight." },
      { q: "What's the weather like in Talas in summer?", a: "Summers in Talas are warm to hot: in July, highs average about +30°C and lows about +16°C." },
      { q: "What's the best time to visit Talas?", a: "Late spring and early autumn provide the most comfortable balance between the region's cold winters and hot summers." }
    ],
    RU: [
      { q: "Какая погода в Таласе зимой?", a: "В Таласе континентальный климат долины с холодной сухой зимой, похожий по характеру на другие низинные регионы Кыргызстана: ночью температура регулярно опускается ниже нуля." },
      { q: "Какая погода в Таласе летом?", a: "Лето в Таласе тёплое, местами жаркое: в июле днём в среднем около +30°C, ночью около +16°C." },
      { q: "Когда лучше всего ехать в Талас?", a: "Поздняя весна и начало осени дают самый комфортный баланс между холодной зимой и жарким летом региона." }
    ],
    KG: [
      { q: "Таласта кышында аба ырайы кандай?", a: "Таласта суук, кургак кышы бар континенталдык өрөөн климаты бар, мүнөзү боюнча Кыргызстандын башка ойдуң региондоруна окшош: түнкүсүн температура дайыма нөлдөн төмөн түшөт." },
      { q: "Таласта жайында аба ырайы кандай?", a: "Таласта жай жылуу, кээде ысык: июлда күндүз орточо +30°C, түнкүсүн +16°C тегерегинде." },
      { q: "Таласка баруу үчүн эң ылайыктуу мезгил качан?", a: "Жаздын аягы жана күздүн башы региондун суук кышы менен ысык жайынын ортосундагы эң ыңгайлуу балансты берет." }
    ]
  },
  batken: {
    EN: [
      { q: "What's the weather like in Batken in winter?", a: "Winters in Batken are short and mild for Kyrgyzstan: in January, highs average about +5°C and lows about -2°C. Snow falls on only a few days a month and rarely stays long." },
      { q: "What's the weather like in Batken in summer?", a: "Summers are hot and dry: in July, highs average about +34°C and lows about +21°C. July to September is the driest part of the year, with very little rain." },
      { q: "What's the best time to visit Batken?", a: "April-May and September-October are the most comfortable months. Spring is the wettest season and the time of apricot blossom; early autumn is dry and warm without the peak summer heat." }
    ],
    RU: [
      { q: "Какая погода в Баткене зимой?", a: "Зима в Баткене короткая и мягкая для Кыргызстана: в январе днём в среднем около +5°C, ночью около -2°C. Снег идёт лишь несколько дней в месяц и долго не лежит." },
      { q: "Какая погода в Баткене летом?", a: "Лето жаркое и сухое: в июле днём в среднем около +34°C, ночью около +21°C. С июля по сентябрь — самое сухое время года, дождей почти нет." },
      { q: "Когда лучше всего ехать в Баткен?", a: "Апрель-май и сентябрь-октябрь — самые комфортные месяцы. Весна — самый дождливый сезон и время цветения абрикосов; начало осени сухое и тёплое, без пиковой летней жары." }
    ],
    KG: [
      { q: "Баткенде кышында аба ырайы кандай?", a: "Баткенде кыш Кыргызстан үчүн кыска жана жумшак: январда күндүз орточо +5°C, түнкүсүн -2°C тегерегинде. Кар айына бир нече күн гана жаайт жана көпкө жатпайт." },
      { q: "Баткенде жайында аба ырайы кандай?", a: "Жай ысык жана кургак: июлда күндүз орточо +34°C, түнкүсүн +21°C тегерегинде. Июлдан сентябрга чейин — жылдын эң кургак мезгили, жамгыр дээрлик жаабайт." },
      { q: "Баткенге баруу үчүн эң ылайыктуу мезгил качан?", a: "Апрель-май жана сентябрь-октябрь эң ыңгайлуу айлар. Жаз — эң жаан-чачындуу мезгил жана өрүк гүлдөгөн убак; күздүн башы кургак жана жылуу, жайдын эң ысыгы жок." }
    ]
  },
  'cholpon-ata': {
    EN: [
      { q: "What's the weather like in Cholpon-Ata in winter?", a: "Cholpon-Ata sits on Issyk-Kul's northern shore, and the lake, which never freezes, softens the winter compared with the surrounding mountains, although nights are still frosty and snow falls from November to March." },
      { q: "What's the weather like in Cholpon-Ata in summer?", a: "Summers are warm rather than hot. The lake keeps afternoons cooler than in Bishkek, and evenings by the water can be fresh, so a light jacket is useful even in July." },
      { q: "What's the best time to visit Cholpon-Ata?", a: "July and August are the beach season, when the lake water is at its warmest. June and September are quieter and still pleasant for walking, the petroglyph field and trips into the mountain gorges." }
    ],
    RU: [
      { q: "Какая погода в Чолпон-Ате зимой?", a: "Чолпон-Ата стоит на северном берегу Иссык-Куля, а незамерзающее озеро смягчает зиму по сравнению с окрестными горами, хотя ночи всё равно морозные, а снег идёт с ноября по март." },
      { q: "Какая погода в Чолпон-Ате летом?", a: "Лето скорее тёплое, чем жаркое. Озеро делает день прохладнее, чем в Бишкеке, а вечера у воды бывают свежими, поэтому лёгкая куртка пригодится даже в июле." },
      { q: "Когда лучше всего ехать в Чолпон-Ату?", a: "Июль и август — пляжный сезон, когда вода в озере самая тёплая. Июнь и сентябрь спокойнее и тоже хороши для прогулок, поля петроглифов и поездок в горные ущелья." }
    ],
    KG: [
      { q: "Чолпон-Атада кышында аба ырайы кандай?", a: "Чолпон-Ата Ысык-Көлдүн түндүк жээгинде жайгашкан, ал эми тоңбогон көл кышты тегеректеги тоолорго караганда жумшартат, бирок түндөр баары бир аяздуу, кар ноябрдан мартка чейин жаайт." },
      { q: "Чолпон-Атада жайында аба ырайы кандай?", a: "Жай ысык эмес, жылуу. Көл күндүзү Бишкекке караганда салкыныраак кылат, ал эми суу жээгиндеги кечтер салкын болушу мүмкүн, ошондуктан июлда да жеңил куртка керек болот." },
      { q: "Чолпон-Атага баруу үчүн эң ылайыктуу мезгил качан?", a: "Июль жана август — пляж мезгили, көлдүн суусу эң жылуу болот. Июнь жана сентябрь тынчыраак, сейилдөө, петроглифтер талаасы жана тоо капчыгайларына барууга да ыңгайлуу." }
    ]
  },
  kant: {
    EN: [
      { q: "What's the weather like in Kant in winter?", a: "Kant, about 20 km east of Bishkek in the Chuy valley, has cold winters: in January, highs average about +3°C and lows about -8°C. Snow is common from November to February." },
      { q: "What's the weather like in Kant in summer?", a: "Summers are hot and mostly dry: in July, highs average about +33°C and lows about +19°C. Rain is rare from July to September." },
      { q: "What's the best time to visit Kant?", a: "May and September are the most comfortable months. March to May is the wettest part of the year, while July and August bring the strongest heat." }
    ],
    RU: [
      { q: "Какая погода в Канте зимой?", a: "Кант, примерно в 20 км к востоку от Бишкека в Чуйской долине, зимой холодный: в январе днём в среднем около +3°C, ночью около -8°C. С ноября по февраль часто идёт снег." },
      { q: "Какая погода в Канте летом?", a: "Лето жаркое и в основном сухое: в июле днём в среднем около +33°C, ночью около +19°C. С июля по сентябрь дожди бывают редко." },
      { q: "Когда лучше всего ехать в Кант?", a: "Май и сентябрь — самые комфортные месяцы. С марта по май — самое дождливое время года, а июль и август приносят самую сильную жару." }
    ],
    KG: [
      { q: "Кантта кышында аба ырайы кандай?", a: "Чүй өрөөнүндө, Бишкектен 20 км чамасы чыгышта жайгашкан Кантта кыш суук: январда күндүз орточо +3°C, түнкүсүн -8°C тегерегинде. Ноябрдан февралга чейин көп кар жаайт." },
      { q: "Кантта жайында аба ырайы кандай?", a: "Жай ысык жана негизинен кургак: июлда күндүз орточо +33°C, түнкүсүн +19°C тегерегинде. Июлдан сентябрга чейин жамгыр сейрек жаайт." },
      { q: "Кантка баруу үчүн эң ылайыктуу мезгил качан?", a: "Май жана сентябрь эң ыңгайлуу айлар. Марттан майга чейин жылдын эң жаан-чачындуу мезгили, ал эми июль менен август эң катуу ысыкты алып келет." }
    ]
  },
  kemin: {
    EN: [
      { q: "What's the weather like in Kemin in winter?", a: "Kemin lies in the east of the Chuy valley, on the road from Bishkek to Issyk-Kul. Winters are cold: in January, highs average about +4°C and lows about -7°C, with snow most often from November to February." },
      { q: "What's the weather like in Kemin in summer?", a: "Summers are warm: in July, highs average about +30°C and lows about +16°C, so nights are noticeably cooler than in Bishkek. Summer showers are more frequent than in the lower Chuy valley." },
      { q: "What's the best time to visit Kemin?", a: "Late May to September is the best time for trips into the Kemin valley and the mountains around it. April and May are the wettest months." }
    ],
    RU: [
      { q: "Какая погода в Кемине зимой?", a: "Кемин находится на востоке Чуйской долины, на дороге из Бишкека на Иссык-Куль. Зима холодная: в январе днём в среднем около +4°C, ночью около -7°C, снег чаще всего идёт с ноября по февраль." },
      { q: "Какая погода в Кемине летом?", a: "Лето тёплое: в июле днём в среднем около +30°C, ночью около +16°C, то есть ночи заметно прохладнее, чем в Бишкеке. Летние ливни здесь бывают чаще, чем в низовьях Чуйской долины." },
      { q: "Когда лучше всего ехать в Кемин?", a: "С конца мая по сентябрь — лучшее время для поездок в Кеминскую долину и окрестные горы. Апрель и май — самые дождливые месяцы." }
    ],
    KG: [
      { q: "Кеминде кышында аба ырайы кандай?", a: "Кемин Чүй өрөөнүнүн чыгышында, Бишкектен Ысык-Көлгө баруучу жолдо жайгашкан. Кыш суук: январда күндүз орточо +4°C, түнкүсүн -7°C тегерегинде, кар көбүнчө ноябрдан февралга чейин жаайт." },
      { q: "Кеминде жайында аба ырайы кандай?", a: "Жай жылуу: июлда күндүз орточо +30°C, түнкүсүн +16°C тегерегинде, башкача айтканда түндөр Бишкекке караганда байкаларлык салкын. Жайкы нөшөрлөр Чүй өрөөнүнүн төмөнкү бөлүгүнө караганда көбүрөөк болот." },
      { q: "Кеминге баруу үчүн эң ылайыктуу мезгил качан?", a: "Майдын аягынан сентябрга чейин Кемин өрөөнүнө жана тегеректеги тоолорго саякаттоо үчүн эң жакшы мезгил. Апрель жана май эң жаан-чачындуу айлар." }
    ]
  },
  'kyzyl-kiya': {
    EN: [
      { q: "What's the weather like in Kyzyl-Kiya in winter?", a: "Kyzyl-Kiya, on the southern edge of the Fergana valley, has mild winters for Kyrgyzstan: in January, highs average about +5°C and lows about -2°C. Snow falls now and then but seldom stays." },
      { q: "What's the weather like in Kyzyl-Kiya in summer?", a: "Summers are hot and dry: in July, highs average about +33°C and lows about +20°C. August is usually the driest month of the year." },
      { q: "What's the best time to visit Kyzyl-Kiya?", a: "April-May and September-October bring the most comfortable weather, between the peak summer heat and the cooler, wetter months." }
    ],
    RU: [
      { q: "Какая погода в Кызыл-Кие зимой?", a: "В Кызыл-Кие, на южном краю Ферганской долины, зима мягкая для Кыргызстана: в январе днём в среднем около +5°C, ночью около -2°C. Снег выпадает время от времени, но лежит недолго." },
      { q: "Какая погода в Кызыл-Кие летом?", a: "Лето жаркое и сухое: в июле днём в среднем около +33°C, ночью около +20°C. Август обычно самый сухой месяц года." },
      { q: "Когда лучше всего ехать в Кызыл-Кию?", a: "Апрель-май и сентябрь-октябрь — самая комфортная погода, между пиковой летней жарой и более прохладными и влажными месяцами." }
    ],
    KG: [
      { q: "Кызыл-Кыяда кышында аба ырайы кандай?", a: "Фергана өрөөнүнүн түштүк четиндеги Кызыл-Кыяда кыш Кыргызстан үчүн жумшак: январда күндүз орточо +5°C, түнкүсүн -2°C тегерегинде. Кар анда-санда жаайт, бирок көпкө жатпайт." },
      { q: "Кызыл-Кыяда жайында аба ырайы кандай?", a: "Жай ысык жана кургак: июлда күндүз орточо +33°C, түнкүсүн +20°C тегерегинде. Август адатта жылдын эң кургак айы." },
      { q: "Кызыл-Кыяга баруу үчүн эң ылайыктуу мезгил качан?", a: "Апрель-май жана сентябрь-октябрь жайдын эң ысыгы менен салкыныраак, нымдуураак айлардын ортосундагы эң ыңгайлуу аба ырайын берет." }
    ]
  },
  toktogul: {
    EN: [
      { q: "What's the weather like in Toktogul in winter?", a: "Toktogul lies in the sheltered Ketmen-Tobo basin on the northern shore of the Toktogul Reservoir, so its winters are milder than in the mountains around it, with daytime temperatures usually just above freezing. The Bishkek-Osh road to Toktogul crosses the Too-Ashuu and Ala-Bel passes, where winter conditions are far harsher; check the pass forecast and official road notices before travelling." },
      { q: "What's the weather like in Toktogul in summer?", a: "Summers are hot: in July, highs average about +29°C and lows about +19°C. Rain is most likely in spring." },
      { q: "What's the best time to visit Toktogul?", a: "June to September is the best time, when the mountain passes on the road are free of winter weather and the reservoir shore is warm." }
    ],
    RU: [
      { q: "Какая погода в Токтогуле зимой?", a: "Токтогул лежит в защищённой Кетмень-Тюбинской котловине на северном берегу Токтогульского водохранилища, поэтому зима здесь мягче, чем в окрестных горах, а днём температура обычно чуть выше нуля. Дорога Бишкек-Ош в Токтогул идёт через перевалы Тоо-Ашуу и Ала-Бель, где зимой условия гораздо суровее; перед поездкой проверьте прогноз для перевалов и официальные сообщения о дорогах." },
      { q: "Какая погода в Токтогуле летом?", a: "Лето жаркое: в июле днём в среднем около +29°C, ночью около +19°C. Дожди чаще всего бывают весной." },
      { q: "Когда лучше всего ехать в Токтогул?", a: "С июня по сентябрь — лучшее время: на горных перевалах по дороге нет зимней погоды, а на берегу водохранилища тепло." }
    ],
    KG: [
      { q: "Токтогулда кышында аба ырайы кандай?", a: "Токтогул Токтогул суу сактагычынын түндүк жээгиндеги корголгон Кетмен-Төбө ойдуңунда жайгашкан, ошондуктан бул жерде кыш тегеректеги тоолорго караганда жумшагыраак, күндүз температура адатта нөлдөн бир аз жогору. Бишкек-Ош жолу Токтогулга Төө-Ашуу жана Ала-Бел ашуулары аркылуу өтөт, ал жерде кышкы шарттар алда канча оор; жолго чыгардан мурун ашуулардын божомолун жана жолдор боюнча расмий билдирүүлөрдү текшериңиз." },
      { q: "Токтогулда жайында аба ырайы кандай?", a: "Жай ысык: июлда күндүз орточо +29°C, түнкүсүн +19°C тегерегинде. Жамгыр көбүнчө жазында жаайт." },
      { q: "Токтогулга баруу үчүн эң ылайыктуу мезгил качан?", a: "Июндан сентябрга чейин эң жакшы мезгил: жолдогу тоо ашууларында кышкы аба ырайы жок, суу сактагычтын жээги жылуу." }
    ]
  },
  razzakov: {
    EN: [
      { q: "What's the weather like in Razzakov in winter?", a: "Razzakov, in the far west of Batken Region at about 1,330 m, has fairly mild winters: in January, highs average about +4°C and lows about -4°C. Snow is most likely from November to March." },
      { q: "What's the weather like in Razzakov in summer?", a: "Summers are warm to hot: in July, highs average about +29°C and lows about +18°C, a few degrees cooler than in Batken or Kyzyl-Kiya thanks to the higher altitude. July to September is very dry." },
      { q: "What's the best time to visit Razzakov?", a: "May-June and September-October are the most pleasant months. March to May is the wettest time of year." }
    ],
    RU: [
      { q: "Какая погода в Раззакове зимой?", a: "Раззаков, на крайнем западе Баткенской области на высоте около 1330 м, зимой довольно мягкий: в январе днём в среднем около +4°C, ночью около -4°C. Снег чаще всего идёт с ноября по март." },
      { q: "Какая погода в Раззакове летом?", a: "Лето тёплое и жаркое: в июле днём в среднем около +29°C, ночью около +18°C — на несколько градусов прохладнее, чем в Баткене или Кызыл-Кие, благодаря высоте. С июля по сентябрь очень сухо." },
      { q: "Когда лучше всего ехать в Раззаков?", a: "Май-июнь и сентябрь-октябрь — самые приятные месяцы. С марта по май — самое дождливое время года." }
    ],
    KG: [
      { q: "Раззаковдо кышында аба ырайы кандай?", a: "Баткен облусунун эң батышында, болжол менен 1330 м бийиктикте жайгашкан Раззаковдо кыш салыштырмалуу жумшак: январда күндүз орточо +4°C, түнкүсүн -4°C тегерегинде. Кар көбүнчө ноябрдан мартка чейин жаайт." },
      { q: "Раззаковдо жайында аба ырайы кандай?", a: "Жай жылуу жана ысык: июлда күндүз орточо +29°C, түнкүсүн +18°C тегерегинде — бийиктиктин эсебинен Баткенге же Кызыл-Кыяга караганда бир нече градус салкыныраак. Июлдан сентябрга чейин абдан кургак." },
      { q: "Раззаковго баруу үчүн эң ылайыктуу мезгил качан?", a: "Май-июнь жана сентябрь-октябрь эң жагымдуу айлар. Марттан майга чейин жылдын эң жаан-чачындуу мезгили." }
    ]
  }
};
