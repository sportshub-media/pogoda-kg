import { storage } from './storage.js';
// Pogoda Kg - 3-Language Internationalization (KG, RU, EN)

export const TRANSLATIONS = {
  EN: {
    cond_clear_night: "Clear",
    nav_home: "Home",
    nav_news: "News",
    nav_map: "Map",
    nav_faq: "FAQ",
    nav_contact: "Contact",
    nav_today: "Today",
    nav_passes: "Passes",
    nav_tools: "Weather Tools",
    nav_warnings: "Weather warnings",
    nav_daily_briefing: "Daily Briefing",
    nav_mountain_passes: "Mountain Passes",
    faq_page_desc: "Answers about Kyrgyzstan's weather and climate — by region, by city, and about how Pogoda.kg itself works.",
    faq_section_general: "Weather in Kyrgyzstan",
    faq_section_cities: "Weather FAQ by City",
    faq_section_about: "About Pogoda.kg",
    faq_view_all: "See all FAQs",
    other_cities_title: "Other Cities and Villages",
    other_cities_desc: "Check current conditions in other Kyrgyzstan cities and villages without leaving this page.",
    see_all: "See All",
    today: "Today",
    tomorrow: "Tomorrow",
    tomorrow_link: "Weather tomorrow",
    next_hours: "Next 6 hours",
    tomorrow_parts_title: "Tomorrow by time of day",
    tomorrow_hourly_title: "Tomorrow hour by hour",
    tomorrow_other_title: "Weather tomorrow in other cities",
    part_night: "Night",
    part_morning: "Morning",
    part_day: "Afternoon",
    part_evening: "Evening",
    col_time: "Time",
    col_weather: "Weather",
    col_temp: "Temperature",
    col_precip: "Chance of precipitation",
    col_wind: "Wind",
    dark_mode_label: "Dark mode",
    hero_subtitle: "Weather and Forecast",
    hero_title: "Weather in Kyrgyzstan Today",
    hero_desc: "Live weather and 7-day forecasts for cities, towns and villages in all seven regions of Kyrgyzstan. The card shows the weather in Bishkek right now.",
    search_placeholder: "Search location in Kyrgyzstan...",
    hourly_title: "Hourly Update",
    hourly_desc: "Stay up-to-date with hourly weather predictions. Plan your day with detailed temperature and precipitation metrics.",
    today_details_title: "Today Weather Details",
    today_details_desc: "Comprehensive environmental breakdown including wind speed, relative humidity, visibility, and daylight cycle.",
    feels_like: "Feels like",
    min_temp: "MIN",
    max_temp: "MAX",
    precip_label: "Precipitation",
    wind_prefix: "up to",
    wind_unit: "km/h",
    wind_label: "Wind",
    wind_desc: "Wind speed at 10 m",
    humidity_label: "Humidity",
    humidity_desc: "Relative humidity",
    visibility_label: "Visibility",
    visibility_desc: "Visibility at the current forecast hour",
    pressure_label: "Pressure",
    pressure_desc: "Air pressure at ground level",
    sun_arc_label: "Sun & Daylight Progress",
    sunrise_label: "Sunrise",
    moon_label: "Moon Phase, Moonrise & Moonset",
    moon_phases: ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"],
    moon_illuminated: "Illuminated",
    moonrise_label: "Moonrise",
    moonset_label: "Moonset",
    next_full_moon: "Next full moon",
    next_new_moon: "Next new moon",
    nearby_title: "Weather in Nearby Places",
    nearby_desc: "Current conditions in the cities and villages closest to this place.",
    sunset_label: "Sunset",
    weekly_title: "Weekly Weather Forecast",
    weekly_desc: "Seven days of high and low temperatures and precipitation probability.",
    recent_title: "Recent Search Weather",
    recent_desc: "Quickly access weather reports from cities you previously searched in Kyrgyzstan.",
    news_title: "Latest Weather Forecast News",
    news_desc: "Stay up-to-date with regional Kyrgyzstan weather news, mountain snow reports, and climate trends.",
    gallery_title: "Kyrgyzstan Weather Landscapes & Regions",
    gallery_desc: "Explore live scenic weather photography across Tien-Shan mountains, Issyk-Kul alpine lake, Naryn highlands, and Bishkek city valley.",
    footer_desc: "Weather forecasts for 17 cities in Kyrgyzstan: current conditions, hourly updates and a 7-day outlook, based on Open-Meteo model data.",
    footer_nav: "Navigation",
    footer_locations: "Cities",
    footer_contact: "Contact & Support",
    contact_title: "Contact Pogoda Kg Team",
    contact_desc: "Have a weather data inquiry, partnership proposal, or feedback for our Kyrgyzstan weather forecast system?",
    contact_form_title: "Send Us a Message",
    contact_name_label: "Full Name *",
    contact_email_label: "Email Address *",
    contact_city_label: "Your Location in Kyrgyzstan",
    contact_msg_label: "Message *",
    contact_name_ph: "e.g. Azamat Bakytov",
    contact_email_ph: "e.g. user@gmail.com",
    contact_msg_ph: "How can we help with weather data or another question?",
    contact_other_region: "Other place",
    contact_btn: "Open email app",
    map_title: "Interactive Kyrgyzstan Weather Map",
    map_desc: "Live temperature markers and forecasts for every city, town and village on Pogoda.kg, from Bishkek and Osh to Naryn, Batken and the Issyk-Kul shore.",
    nav_about: "About",
    nav_informer: "Weather widget",
    map_city_conditions_title: "Live weather conditions by city",
    news_latest_heading: "Latest Kyrgyzstan weather reports",
    daily_overview_title: "Today's weather across Kyrgyzstan",
    daily_plan_title: "Plan your day with current forecasts",
    daily_plan_body: "Open any city forecast for hourly conditions, wind, rain probability and a seven-day outlook. This briefing is a quick national overview; city pages provide the most current local forecast.",
    passes_info_title: "Official road information and live weather",
    passes_before_title: "Before travelling through a pass",
    passes_before_body: "Use the weather cards to prepare for temperature, wind and visibility. Only the Ministry of Transport can confirm whether a road is open, restricted or closed, so check its latest update before departure.",
    cookie_text: "This site uses Google Analytics and Yandex Metrica (with session replay); the homepage shows ads from Yandex and Native Network. <a href='/privacy'>Details</a>",
    cookie_btn: "OK",
    close_btn: "Close",
    faq_title: "Frequently Asked Questions",
    faq_q1: "Q: How often is live weather data updated?",
    faq_a1: "A: Pogoda Kg refreshes weather model data every 15 minutes automatically.",
    faq_q2: "Q: Which Kyrgyzstan cities are supported?",
    faq_a2: "A: All 17 cities on the site: Bishkek, Osh, Jalal-Abad, Karakol, Tokmok, Uzgen, Kara-Balta, Balykchy, Naryn, Talas, Batken, Cholpon-Ata, Kant, Kemin, Kyzyl-Kiya, Toktogul and Razzakov.",
    faq_q3: "Q: Do you provide historical weather data?",
    faq_a3: "A: Currently, we focus on real-time and 7-day forecast data. Historical data is not available.",
    faq_q4: "Q: Is there a mobile app available?",
    faq_a4: "A: Our website is fully mobile-responsive and works perfectly on all devices like a native app.",
    faq_q5: "Q: How accurate is the 7-day forecast?",
    faq_a5: "A: Our forecast comes from Open-Meteo, which combines weather models from national weather services. We request it for each city's coordinates and refresh it every 15 minutes. The first two or three days are usually the most reliable; in the mountains, real conditions can differ from the model. For official weather warnings, check the Ministry of Emergency Situations.",
    faq_q1_clean: "How often is live weather data updated?",
    faq_a1_clean: "Pogoda Kg refreshes weather model data every 15 minutes automatically.",
    faq_q2_clean: "Which Kyrgyzstan cities are supported?",
    faq_a2_clean: "All 17 cities on the site: Bishkek, Osh, Jalal-Abad, Karakol, Tokmok, Uzgen, Kara-Balta, Balykchy, Naryn, Talas, Batken, Cholpon-Ata, Kant, Kemin, Kyzyl-Kiya, Toktogul and Razzakov.",
    faq_q3_clean: "Do you provide historical weather data?",
    faq_a3_clean: "Currently, we focus on real-time and 7-day forecast data. Historical data is not available.",
    faq_q4_clean: "Is there a mobile app available?",
    faq_a4_clean: "Our website is fully mobile-responsive and works perfectly on all devices like a native app.",
    faq_q5_clean: "How accurate is the 7-day forecast?",
    faq_a5_clean: "Our forecast comes from Open-Meteo, which combines weather models from national weather services. We request it for each city's coordinates and refresh it every 15 minutes. The first two or three days are usually the most reliable; in the mountains, real conditions can differ from the model. For official weather warnings, check the Ministry of Emergency Situations.",
    contact_office_title: "Contact details",
    contact_support_email_label: "Support Email",
    contact_success_msg: "Your email app should open with a draft. Send it there to deliver your message. If it does not open, email info.pogoda.kg@gmail.com directly.",
    contact_required_alert: "Please fill in all required form fields.",
    footer_privacy: "Privacy Policy",
    footer_terms: "Terms of Service",
    footer_rights: "© 2026 Pogoda Kg (pogoda.kg). All rights reserved.",
    error_title: "Page Not Found",
    error_desc: "The weather page you're looking for doesn't exist or has been moved. Let's get you back to the forecast.",
    error_btn: "Back to Weather Home",
    legal_last_updated: "Last updated: 27 July 2026",
    privacy_last_updated: "Last updated: 15 December 2026",
    terms_page_title: "Terms of Service",
    terms_s1_title: "1. Acceptance of Terms",
    terms_s1_body: "By accessing and using Pogoda Kg (pogoda.kg), you accept and agree to be bound by these Terms of Service. If you do not agree, please do not use the website.",
    terms_s2_title: "2. Weather Data Disclaimer",
    terms_s2_body: "Weather forecasts provided by Pogoda Kg are sourced from the Open-Meteo API and publicly available meteorological models. While we strive for accuracy, weather data is inherently uncertain. Pogoda Kg does not guarantee the accuracy, completeness, or reliability of any forecast information. Official weather warnings are copied each morning, unchanged, from the website of Kyrgyzhydromet (meteo.kg), the national weather service; the original publication on meteo.kg is the authoritative version.",
    terms_s2_note: "Do not rely solely on this service for safety-critical decisions. Always consult official Kyrgyzstan meteorological authorities for severe weather warnings and emergency situations.",
    terms_s3_title: "3. Use of Service",
    terms_s3_intro: "You may use Pogoda Kg for personal, non-commercial purposes. You agree not to:",
    terms_s3_li1: "Scrape, crawl, or mass-download weather data from the website",
    terms_s3_li2: "Use the service to mislead others about weather conditions",
    terms_s3_li3: "Attempt to disrupt or overload the service infrastructure",
    terms_s4_title: "4. Intellectual Property",
    terms_s4_body: "The Pogoda Kg name, logo, design, and original content are the property of the Pogoda Kg team. Weather data is sourced from open public APIs and remains subject to their respective licenses.",
    terms_s5_title: "5. Limitation of Liability",
    terms_s5_body: "Pogoda Kg is provided \"as is\" without warranties of any kind. We are not liable for any damages resulting from the use of or inability to use the weather forecast service.",
    terms_s6_title: "6. Changes to Terms",
    terms_s6_body: "We reserve the right to update these terms at any time. Continued use of the website after changes constitutes acceptance of the revised terms.",
    terms_s7_title: "7. Contact",
    terms_s7_body: "For questions about these terms, contact us at:",
    privacy_page_title: "Privacy Policy",
    privacy_s1_title: "1. Information We Collect",
    privacy_s1_intro: "Pogoda Kg collects minimal data to provide weather forecast services. When you use our website, we may collect:",
    privacy_s1_li1: "Your selected city and language preferences (stored locally in your browser)",
    privacy_s1_li2: "Contact form submissions (name, email, location, message) when you voluntarily submit them",
    privacy_s1_li3: "Usage statistics (pages viewed, device and browser, approximate location, clicks and scrolling) collected by Google Analytics and Yandex Metrica",
    privacy_s2_title: "2. How We Use Your Data",
    privacy_s2_intro: "We use the collected information solely to:",
    privacy_s2_li1: "Provide and improve weather forecast services for Kyrgyzstan",
    privacy_s2_li2: "Respond to your inquiries submitted through the contact form",
    privacy_s2_li3: "Remember your language and city preferences for a better experience",
    privacy_s3_title: "3. Data Storage",
    privacy_s3_body: "Your preferences (language, recent searches) are stored in your browser's localStorage and are never transmitted to our servers. Contact form data is processed securely and used only for responding to your inquiry.",
    privacy_s4_title: "4. Third-Party Services",
    privacy_s4_body: "We use the Open-Meteo API for weather data, which does not track individual users. Official weather warnings are copied once a day by our automated update from Kyrgyzhydromet's website (meteo.kg); your browser does not connect to meteo.kg, so it receives no data about you. We use Cloudflare Pages for hosting, which may log basic request data (IP addresses) as part of standard web server operations. To understand how the site is used, every page loads Google Analytics (via Google Tag Manager) and Yandex Metrica, including Metrica's session replay (Webvisor), which records clicks, scrolling and mouse movement on our pages. These services receive your IP address and device data and handle it under their own privacy policies. The homepage also shows advertising from the Yandex Advertising Network and Native Network (nativenetwork.uz). Their scripts may set cookies and receive your IP address and device data to choose and measure ads, under their own privacy policies.",
    privacy_s5_title: "5. Cookies",
    privacy_s5_body: "Google Analytics and Yandex Metrica set their own analytics cookies when you open the site. You can block or delete them in your browser settings or with an ad/tracker blocker, and the site keeps working. Pogoda Kg itself uses only your browser's localStorage, to remember your language, theme, recent searches and that you have seen the cookie notice.",
    privacy_s6_title: "6. Contact",
    privacy_s6_body: "For privacy-related questions, contact us at:",
    // Weather Conditions
    cond_sunny: "Sunny",
    cond_mainly_clear: "Mainly Clear",
    cond_partly_cloudy: "Partly Cloudy",
    cond_overcast: "Overcast",
    cond_foggy: "Foggy",
    cond_rain: "Rain Showers",
    cond_snow: "Snowfall",
    cond_thunder: "Thunderstorm",
    // Regions & map popup
    kyrgyzstan_label: "Kyrgyzstan",
    view_forecast_btn: "View Full Forecast",
    map_two_finger_hint: "Use two fingers to move the map",
    view_forecast_short: "View Forecast",
    region_chuy: "Chuy Region",
    region_batken: "Batken Region",
    region_osh: "Osh Region",
    region_jalalabad: "Jalal-Abad Region",
    region_issykkul: "Issyk-Kul Region",
    region_naryn: "Naryn Region",
    region_talas: "Talas Region",
    search_no_results: "No Kyrgyzstan location found",
    select_label: "Select"
  },
  KG: {
    cond_clear_night: "Ачык",
    nav_home: "Башкы",
    nav_news: "Жаңылыктар",
    nav_map: "Карта",
    nav_faq: "Суроолор",
    nav_contact: "Байланыш",
    nav_today: "Бүгүн",
    nav_passes: "Ашуулар",
    nav_tools: "Аба ырайы кызматтары",
    nav_warnings: "Бороон эскертүүлөрү",
    nav_daily_briefing: "Күндөлүк маалымат",
    nav_mountain_passes: "Тоо ашуулары",
    faq_page_desc: "Кыргызстандын аба ырайы жана климаты тууралуу жооптор — региондор боюнча, шаарлар боюнча, ошондой эле Pogoda.kg кантип иштээри тууралуу.",
    faq_section_general: "Кыргызстандагы аба ырайы",
    faq_section_cities: "Шаарлар боюнча суроо-жооптор",
    faq_section_about: "Pogoda.kg тууралуу",
    faq_view_all: "Бардык суроолорду көрүү",
    other_cities_title: "Башка шаарлар жана айылдар",
    other_cities_desc: "Кыргызстандын башка шаарларындагы жана айылдарындагы аба ырайын ушул эле баракта көрүп алыңыз.",
    see_all: "Баарын көрүү",
    today: "Бүгүн",
    tomorrow: "Эртең",
    tomorrow_link: "Эртеңки аба ырайы",
    next_hours: "Кийинки 6 саат",
    tomorrow_parts_title: "Эртең күндүн убактысы боюнча",
    tomorrow_hourly_title: "Эртең саат боюнча",
    tomorrow_other_title: "Башка шаарлардагы эртеңки аба ырайы",
    part_night: "Түн",
    part_morning: "Эртең менен",
    part_day: "Күндүз",
    part_evening: "Кечинде",
    col_time: "Убакыт",
    col_weather: "Аба ырайы",
    col_temp: "Температура",
    col_precip: "Жаан-чачын ыктымалдыгы",
    col_wind: "Шамал",
    dark_mode_label: "Караңгы режим",
    hero_subtitle: "Аба ырайы жана божомол",
    hero_title: "Кыргызстандагы аба ырайы бүгүн",
    hero_desc: "Кыргызстандын жети облусундагы шаарлар жана айылдар үчүн азыркы аба ырайы жана 7 күндүк божомол. Карточкада Бишкектеги азыркы аба ырайы көрсөтүлгөн.",
    search_placeholder: "Кыргызстандагы шаарды издөө...",
    hourly_title: "Сааттык божомол",
    hourly_desc: "Саат сайын өзгөргөн аба ырайы маалыматы менен таанышыңыз.",
    today_details_title: "Бүгүнкү аба ырайы чоо-жайы",
    today_details_desc: "Шамалдын ылдамдыгы, нымдуулук, көрүнүү аралыгы жана күн цикли тууралуу кеңири маалымат.",
    feels_like: "Сезилет",
    min_temp: "МИН",
    max_temp: "МАКС",
    precip_label: "Жаан-чачын",
    wind_prefix: "чейин",
    wind_unit: "м/с",
    wind_label: "Шамал",
    wind_desc: "10 м бийиктиктеги шамал",
    humidity_label: "Нымдуулук",
    humidity_desc: "Салыштырмалуу нымдуулук",
    visibility_label: "Көрүнүү",
    visibility_desc: "Азыркы сааттагы көрүнүү аралыгы",
    pressure_label: "Басым",
    pressure_desc: "Жер бетиндеги атмосфералык басым",
    sun_arc_label: "Күн жана күндүзгү цикл",
    sunrise_label: "Күн чыгуу",
    moon_label: "Айдын фазасы, ай чыгышы жана батышы",
    moon_phases: ["Жаңы ай", "Өсүүчү орок ай", "Биринчи чейрек", "Өсүүчү ай", "Толгон ай", "Кемүүчү ай", "Акыркы чейрек", "Кемүүчү орок ай"],
    moon_illuminated: "Жарыгы",
    moonrise_label: "Ай чыгышы",
    moonset_label: "Ай батышы",
    next_full_moon: "Кийинки толгон ай",
    next_new_moon: "Кийинки жаңы ай",
    nearby_title: "Жакынкы жерлердеги аба ырайы",
    nearby_desc: "Ушул жерге эң жакын шаарлардагы жана айылдардагы азыркы аба ырайы.",
    sunset_label: "Күн батуу",
    weekly_title: "Бир жумалык божомол",
    weekly_desc: "7 күндүк эң жогорку жана төмөнкү температуралар, жаан-чачын ыктымалдыгы.",
    recent_title: "Акыркы изделгендер",
    recent_desc: "Сиз мурда көргөн Кыргызстан шаарларынын аба ырайы.",
    news_title: "Акыркы аба ырайы жаңылыктары",
    news_desc: "Кыргызстандын тоо ашуулары, кар абалы жана климаттык жаңылыктары менен кабардар болуңуз.",
    gallery_title: "Кыргызстандын жаратылышы жана аймактары",
    gallery_desc: "Тянь-Шань тоолору, Ысык-Көл, Нарын тоолору жана Чүй өрөөнүнүн сүрөттөрү.",
    footer_desc: "Кыргызстандын 17 шаары үчүн аба ырайы: азыркы абал, сааттык жана 7 күндүк божомол, Open-Meteo маалыматтарынын негизинде.",
    footer_nav: "Навигация",
    footer_locations: "Шаарлар",
    footer_contact: "Байланыш жана колдоо",
    contact_title: "Pogoda Kg тобу менен байланышуу",
    contact_desc: "Суроолоруңуз же сунуштарыңыз барбы? Бизге жазыңыз.",
    contact_form_title: "Кат жөнөтүү",
    contact_name_label: "Толук аты-жөнүңүз *",
    contact_email_label: "Электрондук почта *",
    contact_city_label: "Кыргызстандагы жайгашкан жериңиз",
    contact_msg_label: "Билдирүү *",
    contact_name_ph: "Мисалы: Азамат Бакытов",
    contact_email_ph: "Мисалы: user@gmail.com",
    contact_msg_ph: "Аба ырайы маалыматы же башка суроо боюнча кантип жардам бере алабыз?",
    contact_other_region: "Башка жер",
    contact_btn: "Электрондук почтаны ачуу",
    map_title: "Кыргызстандын интерактивдүү аба ырайы картасы",
    map_desc: "Pogoda.kg камтыган бардык шаарлардагы жана айылдардагы учурдагы температура жана божомол: Бишкек менен Оштон Нарынга, Баткенге жана Ысык-Көлдүн жээгине чейин.",
    nav_about: "Биз жөнүндө",
    nav_informer: "Сайт үчүн информер",
    map_city_conditions_title: "Шаарлар боюнча учурдагы аба ырайы",
    news_latest_heading: "Кыргызстан боюнча акыркы аба ырайы кабарлары",
    daily_overview_title: "Бүгүн Кыргызстан боюнча аба ырайы",
    daily_plan_title: "Учурдагы божомолдор менен күнүңүздү пландаңыз",
    daily_plan_body: "Сааттык абалды, шамалды, жаан-чачын ыктымалдыгын жана жети күндүк божомолду көрүү үчүн каалаган шаардын барагын ачыңыз. Бул сводка жалпы көрүнүш берет; шаар барактары жергиликтүү абалды так көрсөтөт.",
    passes_info_title: "Расмий жол маалыматы жана учурдагы аба ырайы",
    passes_before_title: "Ашуудан өтөөрдүн алдында",
    passes_before_body: "Температурага, шамалга жана көрүү алыстыгына даярдануу үчүн аба ырайы карталарын колдонуңуз. Жолдун ачык же жабык экенин Транспорт министрлиги гана ырастайт, ошондуктан сапар алдында акыркы билдирүүнү текшериңиз.",
    cookie_text: "Сайт Google Analytics жана Яндекс Метриканы (сеанстарды жазуу менен) колдонот; башкы бетте Яндекс жана Native Network жарнамасы көрсөтүлөт. <a href='/privacy'>Кененирээк</a>",
    cookie_btn: "Макул",
    close_btn: "Жабуу",
    faq_title: "Көп берилүүчү суроолор",
    faq_q1: "С: Аба ырайы тууралуу маалымат канчалык тез-тез жаңыланат?",
    faq_a1: "Ж: Pogoda Kg аба ырайы моделинин маалыматтарын ар бир 15 мүнөт сайын автоматтык түрдө жаңыртып турат.",
    faq_q2: "С: Кыргызстандын кайсы шаарлары колдоого алынат?",
    faq_a2: "Ж: Сайттагы бардык 17 шаар: Бишкек, Ош, Жалал-Абад, Каракол, Токмок, Өзгөн, Кара-Балта, Балыкчы, Нарын, Талас, Баткен, Чолпон-Ата, Кант, Кемин, Кызыл-Кыя, Токтогул жана Раззаков.",
    faq_q3: "С: Сиз аба ырайынын тарыхый маалыматтарын бересизби?",
    faq_a3: "Ж: Учурда биз реалдуу убакыт жана 7 күндүк прогноз маалыматтарына басым жасайбыз. Тарыхый маалыматтар жеткиликсиз.",
    faq_q4: "С: Мобилдик тиркеме барбы?",
    faq_a4: "Ж: Биздин веб-сайт мобилдик түзмөктөргө толугу менен ылайыкташтырылган жана бардык түзмөктөрдө жергиликтүү тиркемедей иштейт.",
    faq_q5: "С: 7 күндүк прогноз канчалык так?",
    faq_a5: "Ж: Божомол Open-Meteo кызматынан алынат, ал улуттук метеокызматтардын моделдерин бириктирет. Маалыматты ар бир шаардын координаттары үчүн алып, ар 15 мүнөт сайын жаңыртабыз. Алгачкы эки-үч күн адатта эң ишенимдүү; тоолордо чыныгы шарт моделден айырмаланышы мүмкүн. Расмий эскертүүлөрдү Өзгөчө кырдаалдар министрлигинен текшериңиз.",
    faq_q1_clean: "Аба ырайы тууралуу маалымат канчалык тез-тез жаңыланат?",
    faq_a1_clean: "Pogoda Kg аба ырайы моделинин маалыматтарын ар бир 15 мүнөт сайын автоматтык түрдө жаңыртып турат.",
    faq_q2_clean: "Кыргызстандын кайсы шаарлары колдоого алынат?",
    faq_a2_clean: "Сайттагы бардык 17 шаар: Бишкек, Ош, Жалал-Абад, Каракол, Токмок, Өзгөн, Кара-Балта, Балыкчы, Нарын, Талас, Баткен, Чолпон-Ата, Кант, Кемин, Кызыл-Кыя, Токтогул жана Раззаков.",
    faq_q3_clean: "Сиз аба ырайынын тарыхый маалыматтарын бересизби?",
    faq_a3_clean: "Учурда биз реалдуу убакыт жана 7 күндүк прогноз маалыматтарына басым жасайбыз. Тарыхый маалыматтар жеткиликсиз.",
    faq_q4_clean: "Мобилдик тиркеме барбы?",
    faq_a4_clean: "Биздин веб-сайт мобилдик түзмөктөргө толугу менен ылайыкташтырылган жана бардык түзмөктөрдө жергиликтүү тиркемедей иштейт.",
    faq_q5_clean: "7 күндүк прогноз канчалык так?",
    faq_a5_clean: "Божомол Open-Meteo кызматынан алынат, ал улуттук метеокызматтардын моделдерин бириктирет. Маалыматты ар бир шаардын координаттары үчүн алып, ар 15 мүнөт сайын жаңыртабыз. Алгачкы эки-үч күн адатта эң ишенимдүү; тоолордо чыныгы шарт моделден айырмаланышы мүмкүн. Расмий эскертүүлөрдү Өзгөчө кырдаалдар министрлигинен текшериңиз.",
    contact_office_title: "Байланыш маалыматы",
    contact_support_email_label: "Колдоо кызматынын почтасы",
    contact_success_msg: "Почта колдонмосунда каттын долбоору ачылат. Катты ошол жерден жөнөтүңүз. Ачылбаса, info.pogoda.kg@gmail.com дарегине жазыңыз.",
    contact_required_alert: "Бардык милдеттүү талааларды толтуруңуз.",
    footer_privacy: "Купуялык саясаты",
    footer_terms: "Колдонуу шарттары",
    footer_rights: "© 2026 Pogoda Kg (pogoda.kg). Бардык укуктар корголгон.",
    error_title: "Барак табылган жок",
    error_desc: "Сиз издеген аба ырайы барагы жок же жылдырылган. Сизди божомолго кайра алып барабыз.",
    error_btn: "Башкы бетке кайтуу",
    legal_last_updated: "Акыркы жаңылануу: 2026-жылдын 27-июлу",
    privacy_last_updated: "Акыркы жаңылануу: 2026-жылдын 15-декабры",
    terms_page_title: "Колдонуу шарттары",
    terms_s1_title: "1. Шарттарды кабыл алуу",
    terms_s1_body: "Pogoda Kg (pogoda.kg) сайтын колдонуу менен, сиз ушул Колдонуу шарттарын кабыл алып, аларды сактоого макул болосуз. Эгер сиз макул болбосоңуз, сайтты колдонбоңуз.",
    terms_s2_title: "2. Аба ырайы маалыматтары боюнча жоопкерчиликтен баш тартуу",
    terms_s2_body: "Pogoda Kg берген аба ырайы божомолдору Open-Meteo API жана коомдук метеорологиялык моделдердин негизинде түзүлөт. Биз тактыкка умтулганыбызга карабастан, аба ырайы маалыматтары дайыма так боло бербейт. Pogoda Kg божомолдун тактыгына, толуктугуна же ишенимдүүлүгүнө кепилдик бербейт. Расмий бороон эскертүүлөрү ар күнү эртең менен улуттук метеокызмат Кыргызгидрометтин сайтынан (meteo.kg) өзгөртүүсүз көчүрүлөт; расмий нускасы болуп meteo.kg сайтындагы жарыялоо саналат.",
    terms_s2_note: "Коопсуздукка тиешелүү маанилүү чечимдерди кабыл алууда бул кызматка гана таянбаңыз. Катуу аба ырайы эскертүүлөрү жана өзгөчө кырдаалдарда ар дайым Кыргызстандын расмий метеорологиялык кызматтарына кайрылыңыз.",
    terms_s3_title: "3. Кызматты колдонуу",
    terms_s3_intro: "Pogoda Kg сайтын жеке, коммерциялык эмес максатта колдонсоңуз болот. Сиз төмөнкүлөрдү жасабоого макулсуз:",
    terms_s3_li1: "Сайттан аба ырайы маалыматтарын скрапинг же массалык жүктөп алуу",
    terms_s3_li2: "Кызматты башка колдонуучуларды аба ырайы тууралуу чаташтыруу үчүн колдонуу",
    terms_s3_li3: "Кызматтын инфраструктурасын бузууга же ашыкча жүктөөгө аракет кылуу",
    terms_s4_title: "4. Интеллектуалдык менчик",
    terms_s4_body: "Pogoda Kg аты, логотиби, дизайны жана оригиналдуу мазмуну Pogoda Kg командасынын менчиги болуп саналат. Аба ырайы маалыматтары ачык коомдук API'лерден алынат жана алардын лицензияларына баш ийет.",
    terms_s5_title: "5. Жоопкерчиликти чектөө",
    terms_s5_body: "Pogoda Kg «болгон бойдон» эч кандай кепилдиксиз берилет. Биз аба ырайы божомол кызматын колдонуудан же аны колдоно албастыктан келип чыккан эч кандай зыян үчүн жооп бербейбиз.",
    terms_s6_title: "6. Шарттарга өзгөртүүлөр",
    terms_s6_body: "Биз бул шарттарды каалаган убакта жаңыртууга укуктуубуз. Өзгөртүүлөрдөн кийин сайтты колдонууну улантуу жаңыртылган шарттарды кабыл алганыңызды билдирет.",
    terms_s7_title: "7. Байланыш",
    terms_s7_body: "Бул шарттар боюнча суроолоруңуз болсо, биз менен байланышыңыз:",
    privacy_page_title: "Купуялык саясаты",
    privacy_s1_title: "1. Биз чогулткан маалыматтар",
    privacy_s1_intro: "Pogoda Kg аба ырайы кызматтарын көрсөтүү үчүн эң аз көлөмдөгү маалыматты чогултат. Сайтты колдонгондо биз төмөнкүлөрдү чогулта алабыз:",
    privacy_s1_li1: "Сиз тандаган шаар жана тил тандоолору (браузериңизде жергиликтүү сакталат)",
    privacy_s1_li2: "Байланыш формасы аркылуу өз ыктыярыңыз менен жөнөткөн маалыматтар (аты-жөнү, email, жайгашкан жери, билдирүү)",
    privacy_s1_li3: "Google Analytics жана Яндекс Метрика чогулткан колдонуу статистикасы (көрүлгөн барактар, түзмөк жана браузер, болжолдуу жайгашкан жер, басуулар жана жылдыруу)",
    privacy_s2_title: "2. Маалыматты кантип колдонобуз",
    privacy_s2_intro: "Чогултулган маалыматты биз төмөнкү максаттарда гана колдонобуз:",
    privacy_s2_li1: "Кыргызстан үчүн аба ырайы божомол кызматтарын көрсөтүү жана өркүндөтүү",
    privacy_s2_li2: "Байланыш формасы аркылуу жөнөткөн суроолоруңузга жооп берүү",
    privacy_s2_li3: "Жакшыраак тажрыйба үчүн тил жана шаар тандооңузду эстеп калуу",
    privacy_s3_title: "3. Маалыматты сактоо",
    privacy_s3_body: "Сиздин тандоолоруңуз (тил, акыркы издөөлөр) браузериңиздин localStorage'унда сакталат жана биздин серверлерге эч качан жөнөтүлбөйт. Байланыш формасынын маалыматтары коопсуз иштетилип, суроолоруңузга жооп берүү үчүн гана колдонулат.",
    privacy_s4_title: "4. Үчүнчү тараптын кызматтары",
    privacy_s4_body: "Биз аба ырайы маалыматтары үчүн жеке колдонуучуларды көзөмөлдөбөгөн Open-Meteo API'син колдонобуз. Расмий бороон эскертүүлөрүн күнүнө бир жолу биздин автоматтык жаңыртуу Кыргызгидрометтин сайтынан (meteo.kg) көчүрөт; браузериңиз meteo.kg сайтына кайрылбайт, ошондуктан ал сиз тууралуу эч кандай маалымат албайт. Хостинг үчүн Cloudflare Pages колдонобуз, ал стандарттуу веб-сервер иштеринин алкагында негизги сурам маалыматтарын (IP дарек) катташы мүмкүн. Сайт кантип колдонуларын түшүнүү үчүн ар бир баракта Google Analytics (Google Tag Manager аркылуу) жана Яндекс Метрика иштейт, анын ичинде Метриканын сеанстарды жазуусу (Вебвизор): ал биздин барактардагы басууларды, жылдырууну жана чычкандын кыймылын жазат. Бул кызматтар IP дарегиңизди жана түзмөк маалыматын алып, өздөрүнүн купуялык саясаттарына ылайык иштетет. Башкы бетте Яндекстин Жарнама тармагынын жана Native Network (nativenetwork.uz) жарнамасы да көрсөтүлөт. Алардын скрипттери cookie орнотуп, жарнаманы тандоо жана эсептөө үчүн IP дарегиңизди жана түзмөк маалыматын өздөрүнүн купуялык саясаттарына ылайык алышы мүмкүн.",
    privacy_s5_title: "5. Cookie файлдары",
    privacy_s5_body: "Сайтты ачканыңызда Google Analytics жана Яндекс Метрика өздөрүнүн аналитикалык cookie файлдарын коюшат. Аларды браузериңиздин жөндөөлөрүнөн же трекер бөгөттөгүч менен бөгөттөп же өчүрө аласыз, сайт мындан кийин деле иштей берет. Pogoda Kg өзү браузердин localStorage'ун гана колдонот: тилди, теманы, акыркы издөөлөрдү жана cookie эскертүүсүн көргөнүңүздү эстеп калуу үчүн.",
    privacy_s6_title: "6. Байланыш",
    privacy_s6_body: "Купуялык боюнча суроолоруңуз болсо, биз менен байланышыңыз:",
    // Weather Conditions
    cond_sunny: "Ачык",
    cond_mainly_clear: "Дээрлик ачык",
    cond_partly_cloudy: "Булуттуу",
    cond_overcast: "Калың булуттуу",
    cond_foggy: "Туман",
    cond_rain: "Жамгыр",
    cond_snow: "Кар",
    cond_thunder: "Чагылган",
    // Regions & map popup
    kyrgyzstan_label: "Кыргызстан",
    view_forecast_btn: "Толук божомолду көрүү",
    map_two_finger_hint: "Картаны жылдыруу үчүн эки манжа колдонуңуз",
    view_forecast_short: "Божомол",
    region_chuy: "Чүй облусу",
    region_batken: "Баткен облусу",
    region_osh: "Ош облусу",
    region_jalalabad: "Жалал-Абад облусу",
    region_issykkul: "Ысык-Көл облусу",
    region_naryn: "Нарын облусу",
    region_talas: "Талас облусу",
    search_no_results: "Кыргызстандан жайгашкан жер табылган жок",
    select_label: "Тандоо"
  },
  RU: {
    cond_clear_night: "Ясно",
    nav_home: "Главная",
    nav_news: "Новости",
    nav_map: "Карта",
    nav_faq: "Вопросы",
    nav_contact: "Контакты",
    nav_today: "Сегодня",
    nav_passes: "Перевалы",
    nav_tools: "Сервисы погоды",
    nav_warnings: "Штормовые предупреждения",
    nav_daily_briefing: "Ежедневная сводка",
    nav_mountain_passes: "Горные перевалы",
    faq_page_desc: "Ответы о погоде и климате Кыргызстана — по регионам, по городам, а также о том, как работает сам Pogoda.kg.",
    faq_section_general: "Погода в Кыргызстане",
    faq_section_cities: "Вопросы и ответы по городам",
    faq_section_about: "О Pogoda.kg",
    faq_view_all: "Все вопросы и ответы",
    other_cities_title: "Другие города и сёла",
    other_cities_desc: "Смотрите актуальную погоду в других городах и сёлах Кыргызстана, не покидая эту страницу.",
    see_all: "Смотреть все",
    today: "Сегодня",
    tomorrow: "Завтра",
    tomorrow_link: "Погода на завтра",
    next_hours: "Ближайшие 6 часов",
    tomorrow_parts_title: "Завтра по времени суток",
    tomorrow_hourly_title: "Завтра по часам",
    tomorrow_other_title: "Погода на завтра в других городах",
    part_night: "Ночь",
    part_morning: "Утро",
    part_day: "День",
    part_evening: "Вечер",
    col_time: "Время",
    col_weather: "Погода",
    col_temp: "Температура",
    col_precip: "Вероятность осадков",
    col_wind: "Ветер",
    dark_mode_label: "Тёмная тема",
    hero_subtitle: "Погода и прогноз",
    hero_title: "Погода в Кыргызстане сегодня",
    hero_desc: "Текущая погода и прогноз на 7 дней для городов и сёл во всех семи областях Кыргызстана. На карточке — погода в Бишкеке прямо сейчас.",
    search_placeholder: "Поиск города в Кыргызстане...",
    hourly_title: "Почасовой прогноз",
    hourly_desc: "Будьте в курсе почасового прогноза погоды.",
    today_details_title: "Подробности погоды на сегодня",
    today_details_desc: "Подробные показатели окружающей среды: скорость ветра, влажность, видимость и солнечный цикл.",
    feels_like: "Ощущается",
    min_temp: "МИН",
    max_temp: "МАКС",
    precip_label: "Осадки",
    wind_prefix: "до",
    wind_unit: "м/с",
    wind_label: "Ветер",
    wind_desc: "Ветер на высоте 10 м",
    humidity_label: "Влажность",
    humidity_desc: "Относительная влажность",
    visibility_label: "Видимость",
    visibility_desc: "Видимость на текущий час",
    pressure_label: "Давление",
    pressure_desc: "Атмосферное давление у земли",
    sun_arc_label: "Солнце и световой день",
    sunrise_label: "Восход",
    moon_label: "Фаза луны, восход и заход луны",
    moon_phases: ["Новолуние", "Растущий серп", "Первая четверть", "Растущая луна", "Полнолуние", "Убывающая луна", "Последняя четверть", "Убывающий серп"],
    moon_illuminated: "Освещённость",
    moonrise_label: "Восход луны",
    moonset_label: "Заход луны",
    next_full_moon: "Следующее полнолуние",
    next_new_moon: "Следующее новолуние",
    nearby_title: "Погода в соседних населённых пунктах",
    nearby_desc: "Текущая погода в ближайших к этому месту городах и сёлах.",
    sunset_label: "Закат",
    weekly_title: "Прогноз погоды на неделю",
    weekly_desc: "Температура днём и ночью и вероятность осадков на семь дней.",
    recent_title: "Недавний поиск",
    recent_desc: "Быстрый доступ к погоде в недавно просмотренных городах Кыргызстана.",
    news_title: "Последние новости погоды",
    news_desc: "Актуальные новости погоды Кыргызстана, отчеты о снеге на перевалах и климатические тренды.",
    gallery_title: "Пейзажи и регионы Кыргызстана",
    gallery_desc: "Живописные фотографии гор Тянь-Шань, озера Иссык-Куль, Нарынских высот и Чуйской долины.",
    footer_desc: "Прогноз погоды для 17 городов Кыргызстана: погода сейчас, почасовой прогноз и прогноз на 7 дней по данным Open-Meteo.",
    footer_nav: "Навигация",
    footer_locations: "Города",
    footer_contact: "Контакты и поддержка",
    contact_title: "Связаться с командой Pogoda Kg",
    contact_desc: "Есть вопросы по данным погоды или предложения по сотрудничеству? Напишите нам.",
    contact_form_title: "Отправить сообщение",
    contact_name_label: "Ваше имя *",
    contact_email_label: "Электронная почта *",
    contact_city_label: "Ваше местоположение в Кыргызстане",
    contact_msg_label: "Сообщение *",
    contact_name_ph: "Например: Азамат Бакытов",
    contact_email_ph: "Например: user@gmail.com",
    contact_msg_ph: "Чем мы можем помочь с данными о погоде или другим вопросом?",
    contact_other_region: "Другое место",
    contact_btn: "Открыть почтовое приложение",
    map_title: "Интерактивная погодная карта Кыргызстана",
    map_desc: "Температура в реальном времени и прогнозы для всех городов и сёл на Pogoda.kg — от Бишкека и Оша до Нарына, Баткена и побережья Иссык-Куля.",
    nav_about: "О проекте",
    nav_informer: "Информер для сайта",
    map_city_conditions_title: "Текущая погода по городам",
    news_latest_heading: "Последние сводки о погоде Кыргызстана",
    daily_overview_title: "Погода по Кыргызстану сегодня",
    daily_plan_title: "Планируйте день по актуальным прогнозам",
    daily_plan_body: "Откройте прогноз города, чтобы посмотреть почасовые условия, ветер, вероятность осадков и прогноз на семь дней. Эта сводка даёт общий обзор, а страницы городов показывают наиболее актуальную местную погоду.",
    passes_info_title: "Официальная дорожная информация и текущая погода",
    passes_before_title: "Перед поездкой через перевал",
    passes_before_body: "Используйте погодные карточки, чтобы подготовиться к температуре, ветру и видимости. Только Министерство транспорта подтверждает, открыта, ограничена или закрыта дорога, поэтому перед выездом проверьте последнее сообщение.",
    cookie_text: "Сайт использует Google Analytics и Яндекс Метрику (с записью сеансов); на главной странице показывается реклама Яндекса и Native Network. <a href='/privacy'>Подробнее</a>",
    cookie_btn: "Понятно",
    close_btn: "Закрыть",
    faq_title: "Часто задаваемые вопросы",
    faq_q1: "В: Как часто обновляются данные о погоде?",
    faq_a1: "О: Pogoda Kg автоматически обновляет данные метеорологических моделей каждые 15 минут.",
    faq_q2: "В: Какие города Кыргызстана поддерживаются?",
    faq_a2: "О: Все 17 городов на сайте: Бишкек, Ош, Джалал-Абад, Каракол, Токмок, Узген, Кара-Балта, Балыкчы, Нарын, Талас, Баткен, Чолпон-Ата, Кант, Кемин, Кызыл-Кия, Токтогул и Раззаков.",
    faq_q3: "В: Предоставляете ли вы исторические данные о погоде?",
    faq_a3: "О: В настоящее время мы сосредоточены на данных в реальном времени и 7-дневном прогнозе. Исторические данные недоступны.",
    faq_q4: "В: Есть ли мобильное приложение?",
    faq_a4: "О: Наш веб-сайт полностью адаптирован для мобильных устройств и отлично работает на всех устройствах, как нативное приложение.",
    faq_q5: "В: Насколько точен 7-дневный прогноз?",
    faq_a5: "О: Прогноз берётся из Open-Meteo, который объединяет модели национальных метеослужб. Мы запрашиваем данные по координатам каждого города и обновляем их каждые 15 минут. Первые два-три дня обычно самые надёжные; в горах реальные условия могут отличаться от модели. Официальные предупреждения о погоде публикует МЧС.",
    faq_q1_clean: "Как часто обновляются данные о погоде?",
    faq_a1_clean: "Pogoda Kg автоматически обновляет данные метеорологических моделей каждые 15 минут.",
    faq_q2_clean: "Какие города Кыргызстана поддерживаются?",
    faq_a2_clean: "Все 17 городов на сайте: Бишкек, Ош, Джалал-Абад, Каракол, Токмок, Узген, Кара-Балта, Балыкчы, Нарын, Талас, Баткен, Чолпон-Ата, Кант, Кемин, Кызыл-Кия, Токтогул и Раззаков.",
    faq_q3_clean: "Предоставляете ли вы исторические данные о погоде?",
    faq_a3_clean: "В настоящее время мы сосредоточены на данных в реальном времени и 7-дневном прогнозе. Исторические данные недоступны.",
    faq_q4_clean: "Есть ли мобильное приложение?",
    faq_a4_clean: "Наш веб-сайт полностью адаптирован для мобильных устройств и отлично работает на всех устройствах, как нативное приложение.",
    faq_q5_clean: "Насколько точен 7-дневный прогноз?",
    faq_a5_clean: "Прогноз берётся из Open-Meteo, который объединяет модели национальных метеослужб. Мы запрашиваем данные по координатам каждого города и обновляем их каждые 15 минут. Первые два-три дня обычно самые надёжные; в горах реальные условия могут отличаться от модели. Официальные предупреждения о погоде публикует МЧС.",
    contact_office_title: "Контактные данные",
    contact_support_email_label: "Email поддержки",
    contact_success_msg: "В почтовом приложении откроется черновик. Отправьте его там. Если приложение не открылось, напишите на info.pogoda.kg@gmail.com.",
    contact_required_alert: "Пожалуйста, заполните все обязательные поля формы.",
    footer_privacy: "Политика конфиденциальности",
    footer_terms: "Условия использования",
    footer_rights: "© 2026 Pogoda Kg (pogoda.kg). Все права защищены.",
    error_title: "Страница не найдена",
    error_desc: "Страница, которую вы ищете, не существует или была перемещена. Давайте вернём вас к прогнозу погоды.",
    error_btn: "На главную страницу",
    legal_last_updated: "Последнее обновление: 27 июля 2026",
    privacy_last_updated: "Последнее обновление: 15 декабря 2026",
    terms_page_title: "Условия использования",
    terms_s1_title: "1. Принятие условий",
    terms_s1_body: "Используя Pogoda Kg (pogoda.kg), вы принимаете и соглашаетесь соблюдать настоящие Условия использования. Если вы не согласны, пожалуйста, не пользуйтесь сайтом.",
    terms_s2_title: "2. Отказ от ответственности за данные о погоде",
    terms_s2_body: "Прогнозы погоды на Pogoda Kg предоставляются на основе Open-Meteo API и общедоступных метеорологических моделей. Несмотря на то что мы стремимся к точности, данные о погоде по своей природе неопределённы. Pogoda Kg не гарантирует точность, полноту или достоверность прогнозной информации. Официальные штормовые предупреждения каждое утро копируются без изменений с сайта Кыргызгидромета (meteo.kg) — национальной метеослужбы; официальной считается публикация на meteo.kg.",
    terms_s2_note: "Не полагайтесь исключительно на этот сервис при принятии решений, связанных с безопасностью. Всегда обращайтесь к официальным метеорологическим службам Кыргызстана при штормовых предупреждениях и чрезвычайных ситуациях.",
    terms_s3_title: "3. Использование сервиса",
    terms_s3_intro: "Вы можете использовать Pogoda Kg в личных некоммерческих целях. Вы соглашаетесь не:",
    terms_s3_li1: "Собирать, сканировать или массово скачивать данные о погоде с сайта",
    terms_s3_li2: "Использовать сервис для введения других пользователей в заблуждение относительно погодных условий",
    terms_s3_li3: "Пытаться нарушить работу или перегрузить инфраструктуру сервиса",
    terms_s4_title: "4. Интеллектуальная собственность",
    terms_s4_body: "Название, логотип, дизайн и оригинальный контент Pogoda Kg являются собственностью команды Pogoda Kg. Данные о погоде получены из открытых публичных API и остаются предметом их соответствующих лицензий.",
    terms_s5_title: "5. Ограничение ответственности",
    terms_s5_body: "Pogoda Kg предоставляется «как есть» без каких-либо гарантий. Мы не несём ответственности за любой ущерб, возникший в результате использования сервиса прогноза погоды или невозможности его использования.",
    terms_s6_title: "6. Изменения условий",
    terms_s6_body: "Мы оставляем за собой право обновлять настоящие условия в любое время. Продолжение использования сайта после внесения изменений означает согласие с обновлёнными условиями.",
    terms_s7_title: "7. Контакты",
    terms_s7_body: "По вопросам, связанным с настоящими условиями, свяжитесь с нами:",
    privacy_page_title: "Политика конфиденциальности",
    privacy_s1_title: "1. Какие данные мы собираем",
    privacy_s1_intro: "Pogoda Kg собирает минимальный объём данных для предоставления услуг прогноза погоды. При использовании нашего сайта мы можем собирать:",
    privacy_s1_li1: "Выбранный вами город и языковые предпочтения (хранятся локально в вашем браузере)",
    privacy_s1_li2: "Данные, отправленные через форму обратной связи (имя, email, местоположение, сообщение), когда вы добровольно их отправляете",
    privacy_s1_li3: "Статистику использования (просмотренные страницы, устройство и браузер, примерное местоположение, клики и прокрутка), которую собирают Google Analytics и Яндекс Метрика",
    privacy_s2_title: "2. Как мы используем ваши данные",
    privacy_s2_intro: "Мы используем собранную информацию исключительно для того, чтобы:",
    privacy_s2_li1: "Предоставлять и улучшать услуги прогноза погоды для Кыргызстана",
    privacy_s2_li2: "Отвечать на ваши обращения, отправленные через форму обратной связи",
    privacy_s2_li3: "Запоминать ваши языковые предпочтения и предпочтения по городу для более удобной работы с сайтом",
    privacy_s3_title: "3. Хранение данных",
    privacy_s3_body: "Ваши настройки (язык, недавние поиски) хранятся в localStorage вашего браузера и никогда не передаются на наши серверы. Данные формы обратной связи обрабатываются безопасно и используются только для ответа на ваш запрос.",
    privacy_s4_title: "4. Сторонние сервисы",
    privacy_s4_body: "Мы используем Open-Meteo API для получения данных о погоде — этот сервис не отслеживает отдельных пользователей. Официальные штормовые предупреждения раз в день копирует с сайта Кыргызгидромета (meteo.kg) наше автоматическое обновление; ваш браузер к meteo.kg не обращается, поэтому этот сайт не получает о вас никаких данных. Для хостинга мы используем Cloudflare Pages, который может регистрировать базовые данные запросов (IP-адреса) в рамках стандартной работы веб-сервера. Чтобы понимать, как используется сайт, на каждой странице работают Google Analytics (через Google Tag Manager) и Яндекс Метрика, включая запись сеансов Метрики (Вебвизор): она записывает клики, прокрутку и движения мыши на наших страницах. Эти сервисы получают ваш IP-адрес и данные об устройстве и обрабатывают их по своим политикам конфиденциальности. На главной странице также показывается реклама Рекламной сети Яндекса и Native Network (nativenetwork.uz). Их скрипты могут устанавливать cookie и получать ваш IP-адрес и данные об устройстве, чтобы подбирать и учитывать рекламу, по своим политикам конфиденциальности.",
    privacy_s5_title: "5. Файлы cookie",
    privacy_s5_body: "Google Analytics и Яндекс Метрика устанавливают свои аналитические cookie, когда вы открываете сайт. Вы можете заблокировать или удалить их в настройках браузера или блокировщиком трекеров — сайт продолжит работать. Сам Pogoda Kg использует только localStorage браузера, чтобы запомнить язык, тему, недавние поиски и то, что вы уже видели уведомление о cookie.",
    privacy_s6_title: "6. Контакты",
    privacy_s6_body: "По вопросам конфиденциальности свяжитесь с нами:",
    // Weather Conditions
    cond_sunny: "Солнечно",
    cond_mainly_clear: "В основном ясно",
    cond_partly_cloudy: "Облачно с прояснениями",
    cond_overcast: "Пасмурно",
    cond_foggy: "Туман",
    cond_rain: "Дождь",
    cond_snow: "Снегопад",
    cond_thunder: "Гроза",
    // Regions & map popup
    kyrgyzstan_label: "Кыргызстан",
    view_forecast_btn: "Смотреть полный прогноз",
    map_two_finger_hint: "Перемещайте карту двумя пальцами",
    view_forecast_short: "Прогноз",
    region_chuy: "Чуйская область",
    region_batken: "Баткенская область",
    region_osh: "Ошская область",
    region_jalalabad: "Джалал-Абадская область",
    region_issykkul: "Иссык-Кульская область",
    region_naryn: "Нарынская область",
    region_talas: "Таласская область",
    search_no_results: "Локация в Кыргызстане не найдена",
    select_label: "Выбрать"
  }
};

// Every page language has its own URL with the right <title>/meta baked in at
// build time, so only <html lang> needs syncing here (no client-side rewrite of
// the title — audit check 16).
export function syncPageHeadForLang(lang) {
  document.documentElement.lang = lang === 'KG' ? 'ky' : lang.toLowerCase();
}

export function getCurrentLang() {
  const path = window.location.pathname;
  if (/^\/en(?:\/|$)/.test(path)) return 'EN';
  if (/^\/ru(?:\/|$)/.test(path)) return 'RU';
  return 'KG';
}

export function getRegionName(city, lang = getCurrentLang()) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.EN;
  return dict[`region_${city.regionKey}`] || city.region;
}

export function updateLinksForLang(lang) {
  const prefix = lang === 'KG' ? '' : `/${lang.toLowerCase()}`;
  document.querySelectorAll('a').forEach(a => {
    let href = a.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) return;
    // The EN / KG / RU switcher links deliberately point at the other languages.
    if (a.classList.contains('lang-btn')) return;

    // Remove any existing language prefix
    let cleanHref = href.replace(/^\/(en|ru|kg)(\/|$)/, '/');
    
    if (!cleanHref.startsWith('/')) {
        let currentPath = window.location.pathname;
        let dir = currentPath.substring(0, currentPath.lastIndexOf('/') + 1);
        cleanHref = dir + cleanHref;
        cleanHref = cleanHref.replace(/^\/(en|ru|kg)(\/|$)/, '/');
    }
    
    cleanHref = cleanHref.replace(/\/\//g, '/');
    if (cleanHref === '') cleanHref = '/';
    
    a.setAttribute('href', prefix + cleanHref);
  });
  
  document.querySelectorAll('[onclick^="window.location.href"]').forEach(el => {
    let onclick = el.getAttribute('onclick');
    let match = onclick.match(/window\.location\.href='([^']+)'/);
    if (match) {
        let href = match[1];
        let cleanHref = href.replace(/^\/(en|ru|kg)(\/|$)/, '/');
        if (!cleanHref.startsWith('/')) {
            let currentPath = window.location.pathname;
            let dir = currentPath.substring(0, currentPath.lastIndexOf('/') + 1);
            cleanHref = dir + cleanHref;
            cleanHref = cleanHref.replace(/^\/(en|ru|kg)(\/|$)/, '/');
        }
        cleanHref = cleanHref.replace(/\/\//g, '/');
        el.setAttribute('onclick', `window.location.href='${prefix}${cleanHref}'`);
    }
  });
}

export function syncSeoTagsForPath(newPath) {
  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.setAttribute('href', `https://pogoda.kg${newPath}`);

  const baseCleanUrl = newPath.replace(/^\/(ru|en)/, '');
  const hreflangHrefs = {
    ru: `https://pogoda.kg/ru${baseCleanUrl}`,
    ky: `https://pogoda.kg${baseCleanUrl}`,
    en: `https://pogoda.kg/en${baseCleanUrl}`,
    'x-default': `https://pogoda.kg${baseCleanUrl}`,
  };
  Object.entries(hreflangHrefs).forEach(([hreflang, href]) => {
    const el = document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
    if (el) el.setAttribute('href', href);
  });
}

export function applyTranslations(lang = getCurrentLang()) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['EN'];

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) {
      el.setAttribute('placeholder', dict[key]);
    }
  });

  // Update active state in language selector UI buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
  });

  updateLinksForLang(lang);
}

// "Weather services" menu (daily briefing, mountain passes). build.js writes it into
// every page's HTML so crawlers see the links; this only binds the dropdown, and
// still creates the items on a page that lacks them.
export function initWeatherToolsNav(lang = getCurrentLang()) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.KG;
  const prefix = lang === 'KG' ? '' : `/${lang.toLowerCase()}`;
  document.querySelectorAll('.main-nav ul').forEach(list => {
    if (list.classList.contains('nav-tools-menu')) return;
    let item = list.querySelector('.nav-tools');
    if (!item) {
      item = document.createElement('li');
      item.className = 'nav-tools';
      item.innerHTML = `<button class="nav-tools-toggle" type="button" aria-expanded="false" aria-haspopup="true">${dict.nav_tools}</button><ul class="nav-tools-menu"><li><a href="${prefix}/daily">${dict.nav_daily_briefing}</a></li><li><a href="${prefix}/passes">${dict.nav_mountain_passes}</a></li></ul>`;
      const before = [...list.children].find(child => child.querySelector('a[href*="map"]'));
      list.insertBefore(item, before || null);
    }
    if (item.dataset.bound) return;
    item.dataset.bound = 'true';
    const button = item.querySelector('.nav-tools-toggle');
    button.addEventListener('click', event => {
      event.stopPropagation();
      const open = item.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(open));
    });
    item.addEventListener('keydown', event => {
      if (event.key === 'Escape') { item.classList.remove('is-open'); button.setAttribute('aria-expanded', 'false'); button.focus(); }
    });
  });
  document.querySelectorAll('.mobile-nav ul').forEach(list => {
    if (list.querySelector('.mobile-tools-links')) return;
    const item = document.createElement('li');
    item.className = 'mobile-tools-links';
    item.innerHTML = `<span class="mobile-tools-title">${dict.nav_tools}</span><a href="${prefix}/daily">${dict.nav_daily_briefing}</a><a href="${prefix}/passes">${dict.nav_mountain_passes}</a>`;
    list.append(item);
  });
  if (!document.documentElement.dataset.weatherToolsCloseListener) {
    document.documentElement.dataset.weatherToolsCloseListener = 'true';
    document.addEventListener('click', () => document.querySelectorAll('.nav-tools.is-open').forEach(item => {
      item.classList.remove('is-open'); item.querySelector('.nav-tools-toggle').setAttribute('aria-expanded', 'false');
    }));
  }
}

export function initLangSwitcher() {
  const activeLang = getCurrentLang();
  storage.setItem('pogoda_lang', activeLang);
  syncPageHeadForLang(activeLang);
  applyTranslations(activeLang);
  initWeatherToolsNav(activeLang);
  document.querySelectorAll('.lang-btn').forEach(button => {
    button.addEventListener('click', event => {
      const lang = button.getAttribute('data-lang');
      if (!['KG', 'RU', 'EN'].includes(lang)) return;
      storage.setItem('pogoda_lang', lang);
      // The build makes these real <a href> links; navigating here as well keeps
      // the current query string and hash.
      event.preventDefault();
      const path = location.pathname.replace(/^\/(en|ru|kg)(?=\/|$)/, '').replace(/index\.html$/, '') || '/';
      location.href = `${lang === 'KG' ? '' : '/' + lang.toLowerCase()}${path}${location.search}${location.hash}`;
    });
  });
  initMobileMenu();
  const observer = new MutationObserver(() => updateLinksForLang(getCurrentLang()));
  observer.observe(document.body, { childList: true, subtree: true });
}

export function initMobileMenu() {
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const drawer = document.getElementById('mobileDrawer');
  const overlay = document.getElementById('mobileOverlay');

  if (!toggleBtn || !drawer) return;

  toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.setAttribute('aria-controls', drawer.id);
  drawer.inert = true;
  function openMenu() {
    toggleBtn.classList.add('active');
    toggleBtn.setAttribute('aria-expanded', 'true');
    drawer.inert = false;


    drawer.style.setProperty('opacity', '1', 'important');
    drawer.style.setProperty('z-index', '99999', 'important');
    drawer.classList.add('open');
    drawer.querySelector('button, input, a')?.focus();
    if (overlay) overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    toggleBtn.classList.remove('active');
    toggleBtn.setAttribute('aria-expanded', 'false');
    drawer.inert = true;
    toggleBtn.focus();
    drawer.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  const closeBtn = document.getElementById('mobileDrawerClose');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenu);
  }

  const searchBtn = document.getElementById('mobileSearchBtn');
  const searchInput = document.getElementById('mobileSearchInput');
  if (searchBtn && searchInput) {
    const handleMobileSearch = () => {
      const query = searchInput.value.trim();
      if (query) {
        closeMenu();
        window.location.href = `${getCurrentLang() === 'KG' ? '' : '/' + getCurrentLang().toLowerCase()}/?search=${encodeURIComponent(query)}`;
      }
    };
    searchBtn.addEventListener('click', handleMobileSearch);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleMobileSearch();
    });
  }

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (drawer.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (overlay) {
    overlay.addEventListener('click', closeMenu);
  }

  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && drawer.classList.contains('open')) {
      const items = [...drawer.querySelectorAll('a, button, input, select, textarea')].filter(el => !el.disabled && el.getClientRects().length);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    }
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeMenu();
    }
  });
}
