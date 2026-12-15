const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, 'src');
const OUT_DIR = path.join(__dirname, 'out');

// 1. Extract Translations
const i18nContent = fs.readFileSync(path.join(SRC_DIR, 'js', 'i18n.js'), 'utf8');
const translationsMatch = i18nContent.match(/export const TRANSLATIONS = (\{[\s\S]*?\n\});/);
let TRANSLATIONS;
if (translationsMatch) {
    TRANSLATIONS = eval('(' + translationsMatch[1] + ')');
} else {
    throw new Error('Could not find TRANSLATIONS in i18n.js');
}

// 2. Extract Cities
const configContent = fs.readFileSync(path.join(SRC_DIR, 'js', 'config.js'), 'utf8');
const citiesMatch = configContent.match(/export const KYRGYZSTAN_CITIES = (\[[\s\S]*?\]);/);
let CITIES;
if (citiesMatch) {
    CITIES = eval('(' + citiesMatch[1] + ')');
} else {
    throw new Error('Could not find KYRGYZSTAN_CITIES in config.js');
}
// Villages get pages like cities (no photo, generated FAQ); LOCATIONS = every place with a page.
const villagesMatch = configContent.match(/export const KYRGYZSTAN_VILLAGES = (\[[\s\S]*?\n\]);/);
if (!villagesMatch) throw new Error('Could not find KYRGYZSTAN_VILLAGES in config.js');
const VILLAGES = eval('(' + villagesMatch[1] + ')');
const townsMatch = configContent.match(/export const KYRGYZSTAN_TOWNS = (\[[\s\S]*?\n\]);/);
const TOWNS = townsMatch ? eval('(' + townsMatch[1] + ')') : [];
const LOCATIONS = [...CITIES, ...TOWNS, ...VILLAGES];

// 2b. Extract Blog Posts (drives the homepage "Latest Weather Forecast News" grid,
// so it renders in the correct language instead of the hardcoded English it used
// to be — see renderNewsGridHTML() below)
const blogJsContent = fs.readFileSync(path.join(SRC_DIR, 'js', 'blog-posts-data.js'), 'utf8');
const blogPostsMatch = blogJsContent.match(/export const BLOG_POSTS = (\[[\s\S]*?\n\]);/);
let BLOG_POSTS;
if (blogPostsMatch) {
    BLOG_POSTS = eval('(' + blogPostsMatch[1] + ')');
} else {
    throw new Error('Could not find BLOG_POSTS in blog.js');
}

// 2c. Extract Weather FAQ content (homepage + per-city sections — SSR content
// plus FAQPage JSON-LD, see renderFAQHTML/renderFAQSchema below)
const faqJsContent = fs.readFileSync(path.join(SRC_DIR, 'js', 'faq-data.js'), 'utf8');
const homeFaqMatch = faqJsContent.match(/export const HOME_FAQ = (\{[\s\S]*?\n\});/);
const moreGeneralFaqMatch = faqJsContent.match(/export const MORE_GENERAL_FAQ = (\{[\s\S]*?\n\});/);
const cityFaqMatch = faqJsContent.match(/export const CITY_FAQ = (\{[\s\S]*?\n\});/);
let HOME_FAQ, MORE_GENERAL_FAQ, CITY_FAQ;
if (homeFaqMatch && moreGeneralFaqMatch && cityFaqMatch) {
    HOME_FAQ = eval('(' + homeFaqMatch[1] + ')');
    MORE_GENERAL_FAQ = eval('(' + moreGeneralFaqMatch[1] + ')');
    CITY_FAQ = eval('(' + cityFaqMatch[1] + ')');
} else {
    throw new Error('Could not find HOME_FAQ/MORE_GENERAL_FAQ/CITY_FAQ in faq-data.js');
}

// 2d. Copy and data behind /daily and /passes, so their headings and content are
// in the served HTML in the page's own language (audit H4) rather than English
// placeholders that only JavaScript replaced.
function extractFromJs(file, re) {
    const match = fs.readFileSync(path.join(SRC_DIR, 'js', file), 'utf8').match(re);
    if (!match) throw new Error(`Could not find ${re} in ${file}`);
    return eval('(' + match[1] + ')');
}
const DAILY_COPY = extractFromJs('daily-briefing.js', /const copy = (\{[\s\S]*?\n\});/);
const DAILY_CONDITIONS = extractFromJs('daily-briefing.js', /const conditions = (\{[\s\S]*?\n\});/);
const DAILY_BRIEFING = extractFromJs('daily-briefing-data.js', /export const DAILY_BRIEFING = (\{[\s\S]*?\n\});/);
const PASSES_COPY = extractFromJs('passes.js', /const copy = (\{[\s\S]*?\n\});/);
const KYRGYZSTAN_PASSES = extractFromJs('passes-data.js', /export const KYRGYZSTAN_PASSES = (\[[\s\S]*?\]);/);
const WMO_WEATHER_CODES = extractFromJs('config.js', /export const WMO_WEATHER_CODES = (\{[\s\S]*?\n\});/);
// config.js fills in the remaining provider codes (86 snow showers -> 75, ...) with a
// loop after the literal; without it the build showed no icon or label for them.
const WMO_EQUIVALENTS = extractFromJs('config.js', /for \(const \[code, equivalent\] of Object\.entries\((\{[^}]*\})\)\)/);
for (const [code, equivalent] of Object.entries(WMO_EQUIVALENTS)) WMO_WEATHER_CODES[code] = WMO_WEATHER_CODES[equivalent];
// 7-day forecast for every city, saved each morning by scripts/update-daily-briefing.mjs.
const SNAPSHOT_PATH = path.join(SRC_DIR, 'data', 'forecast-snapshot.json');
const FORECAST_SNAPSHOT = fs.existsSync(SNAPSHOT_PATH) ? JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8')) : null;
// Conditions at the morning run and 48 hourly steps (today and tomorrow) per place.
const HOURLY_PATH = path.join(SRC_DIR, 'data', 'hourly-snapshot.json');
const HOURLY = fs.existsSync(HOURLY_PATH) ? JSON.parse(fs.readFileSync(HOURLY_PATH, 'utf8')) : null;
// Import-free ES modules from src/js, loaded so the server-rendered HTML uses the
// same code as the browser (units, the "tomorrow" view).
function loadPlainModule(file, names) {
    const source = fs.readFileSync(path.join(SRC_DIR, 'js', file), 'utf8').replace(/^export /gm, '');
    return new Function(`${source}\nreturn { ${names.join(', ')} };`)();
}
const UNITS = loadPlainModule('units.js', ['formatWind', 'formatVisibility', 'formatPressure']);
const TOMORROW_VIEW = loadPlainModule('tomorrow-view.js', ['addDays', 'longDate', 'tomorrowBlocks']);
const LONG_VIEW = loadPlainModule('long-view.js', ['LONG_CITIES', 'LONG_DAYS', 'longBlocks', 'longColumns']);
const AIR_VIEW = loadPlainModule('air-view.js', ['AIR_CITIES', 'AIR_HOURS', 'AIR_COPY', 'BAND_COLORS', 'aqiBand', 'airBlocks', 'airColumns', 'bandChip']);
// Bishkek calendar day of an ISO timestamp (or undefined).
const isoDay = value => value && new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek' }).format(new Date(value));
const { OFFICIAL_ROAD_STATUS_URL, OFFICIAL_CAMERAS_URL } = Object.fromEntries(
    [...fs.readFileSync(path.join(SRC_DIR, 'js', 'passes-data.js'), 'utf8').matchAll(/export const (OFFICIAL_\w+_URL) = '([^']+)'/g)].map(m => [m[1], m[2]]));

// 3. Define Languages and their mapping
const LANGS = ['KG', 'RU', 'EN'];
const LANG_CODES = { KG: 'ky', RU: 'ru', EN: 'en' };
const LANG_PREFIXES = { KG: '', RU: '/ru', EN: '/en' };

// <title> / meta description per static page per language. Titles are written to
// fit as-is (core <= 48 chars + " | Pogoda.kg"), so fitSeoTitle() never has to cut
// one mid-phrase. An EN entry without a description keeps the source file's own.
const PAGE_META = {
    // Country, not Bishkek: /bishkek owns "погода в бишкеке" (audit, Dec 2026).
    'index.html': {
        EN: { title: 'Kyrgyzstan Weather Forecast Today and 7 Days', description: `Weather across Kyrgyzstan today: live temperatures and 7-day forecasts for Bishkek, Osh, Jalal-Abad, Karakol, Naryn and ${LOCATIONS.length - 5} more towns and villages.` },
        RU: { title: 'Погода в Кыргызстане (Киргизии) сегодня и на неделю', description: `Погода по всему Кыргызстану: Бишкек, Ош, Джалал-Абад, Каракол, Нарын и ещё ${LOCATIONS.length - 5} городов и сёл. Температура сейчас, почасовой прогноз и на 7 дней.` },
        KG: { title: 'Кыргызстандагы аба ырайы бүгүн жана 7 күнгө', description: `Кыргызстан боюнча аба ырайы: Бишкек, Ош, Жалал-Абад, Каракол, Нарын жана дагы ${LOCATIONS.length - 5} шаар менен айыл. Азыркы температура, сааттык жана 7 күндүк божомол.` }
    },
    'contact.html': {
        EN: { title: 'Contact Us: Weather Data Questions and Feedback' },
        RU: { title: 'Связаться с нами: вопросы о данных о погоде', description: 'Свяжитесь с командой Pogoda Kg по вопросам данных о погоде, предложениям о сотрудничестве, отзывам или другим вопросам о нашем прогнозе погоды Кыргызстана.' },
        KG: { title: 'Байланыш: аба ырайы маалыматы боюнча суроолор', description: 'Аба ырайы маалыматтары, кызматташтык сунуштары, пикирлер же Кыргызстандын аба ырайы божомолу тууралуу суроо-талаптарыңыз боюнча Pogoda Kg тобуна кайрылыңыз.' }
    },
    'map.html': {
        EN: { title: 'Kyrgyzstan Weather Map: Live City Temperatures' },
        RU: { title: 'Интерактивная карта погоды Кыргызстана', description: 'Изучите интерактивную карту погоды Кыргызстана с живыми отметками температуры, данными о ветре и прогнозами для Бишкека, Оша, Каракола, Нарына и других городов.' },
        KG: { title: 'Кыргызстандын интерактивдүү аба ырайы картасы', description: 'Бишкек, Ош, Каракол, Нарын жана башка шаарлардын температура белгилери, шамал маалыматтары жана божомолдору менен интерактивдүү картадан таанышып чыгыңыз.' }
    },
    'blog.html': {
        EN: { title: 'Kyrgyzstan Weather News and Climate Blog' },
        RU: { title: 'Новости погоды и климата в Кыргызстане', description: 'Читайте последние новости о погоде в Кыргызстане, состоянии горных перевалов, отчёты по озеру Иссык-Куль и сезонные климатические обновления от Pogoda Kg.' },
        KG: { title: 'Кыргызстандын аба ырайы жаңылыктары жана блогу', description: 'Кыргызстандын аба ырайы боюнча акыркы жаңылыктарды, тоо ашууларынын абалын, Ысык-Көл жөнүндөгү отчётторду жана мезгилдик климаттык жаңылыктарды окуңуз.' }
    },
    'terms.html': {
        EN: { title: 'Terms of Service' },
        RU: { title: 'Условия использования', description: 'Ознакомьтесь с Условиями использования Pogoda Kg, погодного портала Кыргызстана, включая отказ от ответственности за данные и правила использования сайта.' },
        KG: { title: 'Колдонуу шарттары', description: 'Кыргызстандын аба ырайы порталы Pogoda Kg сайтынын Колдонуу шарттары менен таанышыңыз: маалыматтардын тактыгы жана сайтты колдонуу эрежелери жөнүндө маалымат.' }
    },
    'about.html': {
        EN: { title: 'About Pogoda.kg: Data Sources and Methods', description: 'How Pogoda.kg works: where the forecasts and climate averages come from, how the daily briefing is made, and the limits of mountain forecasts.' },
        RU: { title: 'О Pogoda.kg: источники данных и методы', description: 'Как работает Pogoda.kg: откуда берутся прогнозы и климатические данные, как готовится ежедневная сводка и почему прогноз в горах менее точен.' },
        KG: { title: 'Pogoda.kg жөнүндө: маалымат булактары', description: 'Pogoda.kg кантип иштейт: божомолдор жана климат маалыматы кайдан алынат, күнүмдүк сводка кантип даярдалат жана тоодо божомол эмне үчүн так эмес.' }
    },
    'privacy.html': {
        EN: { title: 'Privacy Policy' },
        RU: { title: 'Политика конфиденциальности', description: 'Ознакомьтесь с Политикой конфиденциальности Pogoda Kg: какие данные мы собираем, как их используем и как хранятся ваши настройки языка и города в браузере.' },
        KG: { title: 'Купуялык саясаты', description: 'Pogoda Kg кандай маалыматтарды чогултарын, аны кантип колдонорун жана тил менен шаар тандооңуз браузериңизде кантип сакталарын Купуялык саясатыбыздан билиңиз.' }
    },
    '404.html': {
        EN: { title: 'Page Not Found (404)' },
        RU: { title: 'Страница не найдена (404)', description: 'Страница погоды, которую вы ищете, не существует на сайте Pogoda Kg. Вернитесь на главную страницу, чтобы увидеть последний прогноз погоды по Кыргызстану.' },
        KG: { title: 'Барак табылган жок (404)', description: 'Сиз издеген аба ырайы барагы Pogoda Kg сайтында такыр эле табылган жок. Кыргызстандын акыркы күндөлүк аба ырайы божомолун көрүү үчүн башкы бетке кайтыңыз.' }
    },
    'faq.html': {
        EN: { title: 'Kyrgyzstan Weather FAQ: Climate Questions', description: "Answers about Kyrgyzstan's weather and climate: general questions, weather in each of the 17 cities we cover, and how Pogoda.kg's forecasts work." },
        RU: { title: 'Вопросы о погоде и климате Кыргызстана', description: 'Ответы о погоде и климате Кыргызстана: общие вопросы, погода в каждом из 17 городов на сайте, а также о том, как работают прогнозы Pogoda.kg.' },
        KG: { title: 'Кыргызстандын аба ырайы боюнча суроо-жооптор', description: 'Кыргызстандын аба ырайы жана климаты тууралуу жооптор: жалпы суроолор, 17 шаардын аба ырайы жана Pogoda.kg божомолдору кантип иштээри.' }
    },
    'passes.html': {
        EN: { title: 'Kyrgyzstan Mountain Pass Weather and Roads', description: 'Mountain pass weather for Too-Ashuu, Ala-Bel, Dolon, Otmek and Tuz-Bel with temperature, wind, visibility and official road-status links before travel.' },
        RU: { title: 'Погода на перевалах Кыргызстана и дороги', description: 'Погода на перевалах Тоо-Ашуу, Ала-Бел, Долон, Отмок и Туз-Бел: температура, ветер, снег и видимость. Перед поездкой проверьте официальную проезжаемость.' },
        KG: { title: 'Кыргызстандын тоо ашууларындагы аба ырайы', description: 'Төө-Ашуу, Ала-Бел, Долон, Өтмөк жана Түз-Бел ашууларындагы аба ырайы. Жолго чыгардан мурун расмий өтүү маалыматын текшериңиз.' }
    },
    'daily.html': {
        EN: { title: 'Kyrgyzstan Weather Today: Daily Briefing', description: `Kyrgyzstan weather today for all ${LOCATIONS.length} cities and villages: highs and lows for today and tomorrow and rain chances. Updated every morning.` },
        RU: { title: 'Погода в Кыргызстане сегодня: сводка', description: `Погода в Кыргызстане сегодня для всех ${LOCATIONS.length} городов и сёл: температура сегодня и завтра и вероятность осадков. Обновляется каждое утро.` },
        KG: { title: 'Кыргызстандагы аба ырайы бүгүн: кыскача сереп', description: `Кыргызстандын бардык ${LOCATIONS.length} шаары жана айылы үчүн бүгүнкү аба ырайы: бүгүн жана эртең температура, жаан-чачын. Ар күнү эртең менен жаңыланат.` }
    }
};

const BRAND_SUFFIX_RE = /\s*[|—–-]\s*Pogoda[\s.]?kg\b.*$/i;
const TITLE_CORE_MAX = 48;
const DANGLING_WORD_RE = /\s+(?:and|or|but|of|for|in|on|at|by|to|from|with|into|through|toward|towards|the|a|жана|менен|же|үчүн|и|а|но|в|на|для|по|с|о|к|от|до)$/i;

// One template for every page: "<core> | Pogoda.kg", at most 60 characters. Any
// brand variant already in the source ("| Pogoda Kg", "— Pogoda.kg сайты") is
// dropped first. A long core is shortened without cutting a phrase in half: at its
// own ":" / "—" / "," break when that keeps enough of it, else kept whole without
// the brand if it fits in 60, and only then cut at a word.
function fitSeoTitle(title) {
    const brand = ' | Pogoda.kg';
    const core = title.replace(BRAND_SUFFIX_RE, '').trim();
    if (core.length <= TITLE_CORE_MAX) return core + brand;

    // A dash followed by a number is a date range ("26-сентябрь — 2-октябрь"), not a break.
    const breaks = [...core.matchAll(/(?::|\s[—–-](?=\s\D)|,)\s/g)].map(m => m.index).filter(i => i <= TITLE_CORE_MAX);
    const atBreak = breaks.length ? core.slice(0, breaks[breaks.length - 1]).trim() : '';
    if (atBreak.length >= 30) return atBreak + brand;
    if (core.length <= TITLE_CORE_MAX + brand.length) return core;
    if (atBreak.length >= 20) return atBreak + brand;

    let cut = trimAtWord(core, TITLE_CORE_MAX), previous;
    do { previous = cut; cut = cut.replace(/[\s,:;—–|-]+$/, '').replace(DANGLING_WORD_RE, ''); } while (cut !== previous);
    return cut + brand;
}

function fitSeoDescription(description, lang) {
    const ending = {
        EN: ' Check current conditions before planning.',
        RU: ' Данные помогут заранее спланировать поездку и день.',
        KG: ' Маалымат сапарды жана күнүңүздү алдын ала пландаштырууга жардам берет.'
    }[lang] || '';
    // Add the closing sentence only when it fits whole: a description cut off
    // mid-sentence ("…Маалымат сапарды жана") reads worse than a shorter one.
    const result = description.length < 150 && (description + ending).length <= 160 ? description + ending : description;
    return trimAtWord(result, 160);
}

function normaliseMeta(meta, lang) {
    return { title: fitSeoTitle(meta.title), description: meta.description && fitSeoDescription(meta.description, lang) };
}

const escAttr = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Writes <title>, meta description and their og:/twitter: copies.
function withHeadMeta(html, { title, description }) {
    let out = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
        .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escAttr(title)}">`)
        .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${escAttr(title)}">`);
    if (description) {
        out = out.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escAttr(description)}">`)
            .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escAttr(description)}">`)
            .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${escAttr(description)}">`);
    }
    return out;
}

// Russian city names in nominative + prepositional case. config.js's nativeName is
// the Kyrgyz spelling (Өзгөн, Жалал-Абад), which shouldn't appear on Russian pages.
// The prepositional form matters for SEO: people search "погода в бишкеке", not
// "погода город бишкек" — see docs/seo-keywords.md.
const RU_CITY_FORMS = {
    'bishkek':    { nom: 'Бишкек',     prep: 'Бишкеке' },
    'osh':        { nom: 'Ош',         prep: 'Оше' },
    'jalal-abad': { nom: 'Джалал-Абад', prep: 'Джалал-Абаде' },
    'karakol':    { nom: 'Каракол',    prep: 'Караколе' },
    'tokmok':     { nom: 'Токмок',     prep: 'Токмоке' },
    'uzgen':      { nom: 'Узген',      prep: 'Узгене' },
    'kara-balta': { nom: 'Кара-Балта', prep: 'Кара-Балте' },
    'balykchy':   { nom: 'Балыкчы',    prep: 'Балыкчы' },
    'naryn':      { nom: 'Нарын',      prep: 'Нарыне' },
    'talas':       { nom: 'Талас',       prep: 'Таласе' },
    'batken':      { nom: 'Баткен',      prep: 'Баткене' },
    'cholpon-ata': { nom: 'Чолпон-Ата',  prep: 'Чолпон-Ате' },
    'kant':        { nom: 'Кант',        prep: 'Канте' },
    'kemin':       { nom: 'Кемин',       prep: 'Кемине' },
    'kyzyl-kiya':  { nom: 'Кызыл-Кия',   prep: 'Кызыл-Кие' },
    'toktogul':    { nom: 'Токтогул',    prep: 'Токтогуле' },
    'razzakov':    { nom: 'Раззаков',    prep: 'Раззакове' }
};

// Villages have only a nominative Russian name (config.js ruName), so they read
// "в селе X" instead of a guessed case ending. Mirrored in app.js.
function ruCity(city) {
    if (RU_CITY_FORMS[city.id]) return RU_CITY_FORMS[city.id];
    if (city.ruPrep) return { nom: city.ruName, prep: city.ruPrep };
    if (city.ruName) return { nom: city.ruName, prep: `${city.kind === 'district' ? 'жилмассиве' : 'селе'} ${city.ruName}` };
    return { nom: city.nativeName || city.name, prep: city.nativeName || city.name };
}

// "city" / "village" / "district" in each language and case the copy needs.
const PLACE_WORDS = {
    city:     { en: 'city',     ruNom: 'Город',     ruPlaced: 'расположен',   ruGen: 'города',     kgNom: 'шаары',   kgGen: 'шаардын' },
    town:     { en: 'town',     ruNom: 'Город',     ruPlaced: 'расположен',   ruGen: 'города',     kgNom: 'шаары',   kgGen: 'шаардын' },
    village:  { en: 'village',  ruNom: 'Село',      ruPlaced: 'расположено', ruGen: 'села',       kgNom: 'айылы',   kgGen: 'айылдын' },
    district: { en: 'district', ruNom: 'Жилмассив', ruPlaced: 'расположен',   ruGen: 'жилмассива', kgNom: 'конушу', kgGen: 'конуштун' }
};
const placeWords = city => PLACE_WORDS[city.kind || 'city'];

// "also known as Масы" for places with a second (often current official) name.
function akaName(lang, city) {
    if (!city.akaRu) return '';
    return lang === 'EN' ? city.akaEn : lang === 'KG' ? (city.akaKg || city.akaRu) : city.akaRu;
}

function cityDisplayName(lang, city) {
    if (lang === 'RU') return ruCity(city).nom;
    if (lang === 'KG') return city.nativeName || city.name;
    return city.name;
}

// Auto-generated daily forecast posts ("daily-weather-forecast-kyrgyzstan-YYYY-MM-DD").
// Every post is indexable; daily posts get previous/next-day, month-archive and city
// links so they read as one linked series rather than isolated pages. Owner's decision
// (9 Dec 2026): the daily posts stay on the blog and the homepage, next to the archive.
const DAILY_POST_RE = /^daily-weather-forecast-kyrgyzstan-(\d{4}-\d{2}-\d{2})$/;
const DAILY_SLUGS = BLOG_POSTS.map(post => post.slug).filter(slug => DAILY_POST_RE.test(slug)).sort();
const dailyPostSlug = date => `daily-weather-forecast-kyrgyzstan-${date}`;
const KG_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];

const PAGE_SLUGS = new Set(fs.readdirSync(SRC_DIR).filter(f => f.endsWith('.html') && f !== 'index.html' && f !== '404.html').map(f => f.replace('.html', '')));
const CITY_IDS = new Set(LOCATIONS.map(city => city.id));
PAGE_SLUGS.add('warnings'); // built from the /daily shell, not a template of its own

// "/map" -> "/ru/map", "/" -> "/ru/", "/blog/x" -> "/ru/blog/x" (KG has no prefix).
function langUrl(lang, basePath) {
    const prefix = LANG_PREFIXES[lang];
    return basePath === '/' ? `${prefix}/` : `${prefix}${basePath}`;
}

// Points an internal <a href> straight at its final clean URL in the page's own
// language: "index.html" -> "/", "blog.html" -> "/ru/blog", "/blog/x.html" ->
// "/en/blog/x". Source templates link to *.html, which 308-redirects (audit H2),
// and /ru/ and /en/ pages linked to the Kyrgyz versions (audit check 10).
function localiseHref(href, lang, baseDir) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return href;
    const [, rawPath, suffix] = href.match(/^([^?#]*)(.*)$/);
    if (!rawPath) return href;
    let p = rawPath.startsWith('/') ? rawPath : baseDir + rawPath.replace(/^\.\//, '');
    p = p.replace(/^\/(?:en|ru|kg)(?=\/|$)/, '') || '/';
    p = p.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (p === '/') return langUrl(lang, '/') + suffix;
    const post = p.match(/^\/blog\/([^/]+)$/);
    if (post) return langUrl(lang, `/blog/${post[1]}`) + suffix;
    const segment = p.slice(1);
    if (PAGE_SLUGS.has(segment) || CITY_IDS.has(segment) || segment === 'informer') return langUrl(lang, p) + suffix;
    const tomorrow = segment.match(/^([^/]+)\/(?:tomorrow|14-days|air-quality|climate(?:\/[a-z]+)?)$/);
    if (tomorrow && CITY_IDS.has(tomorrow[1])) return langUrl(lang, p) + suffix;
    if (/^daily\/\d{4}-\d{2}$/.test(segment) || /^blog\/page\/\d+$/.test(segment)) return langUrl(lang, p) + suffix;
    const region = segment.match(/^region\/([a-z-]+)$/);
    if (region && REGION_KEY_BY_SLUG[region[1]]) return langUrl(lang, p) + suffix;
    return p + suffix;
}

const AI_IMAGE_NOTE = { EN: 'AI-generated illustration', RU: 'Иллюстрация создана ИИ', KG: 'Иллюстрация ЖИ менен түзүлгөн' };

// Everything every generated page needs once its own content is in place.
function finalisePage(html, lang, basePath, baseDir = '/') {
    let out = html.replace(/(<a\b[^>]*?\shref=")([^"]*)(")/g, (m, open, href, close) => open + localiseHref(href, lang, baseDir) + close);

    // EN / KG / RU as real links to this page in each language, so crawlers can
    // reach the /ru/ and /en/ versions (audit C1). i18n.js still saves the choice.
    out = out.replace(/<button class="lang-btn" data-lang="(EN|KG|RU)">\1<\/button>/g, (m, code) =>
        `<a class="lang-btn" data-lang="${code}" href="${langUrl(code, basePath)}" hreflang="${LANG_CODES[code]}">${code}</a>`);

    // Search boxes had only a placeholder, which screen readers don't reliably announce.
    out = out.replace(/<input\b(?![^>]*aria-label)([^>]*?)\splaceholder="([^"]*)"/g, (m, attrs, text) => `<input${attrs} placeholder="${text}" aria-label="${text}"`);

    // Every city page linked from every page (8 of 17 were linked nowhere — audit C1).
    const cityLinks = CITIES.map(city =>
        `<li><a href="${langUrl(lang, `/${city.id}`)}" class="footer-city-link" data-city-id="${city.id}">${cityDisplayName(lang, city)}</a></li>`).join('\n          ');
    out = out.replace(/<ul[^>]*>(\s*<li><a href="[^"]*" class="footer-city-link"[\s\S]*?)<\/ul>/, `<ul class="footer-city-list">\n          ${cityLinks}\n        </ul>`);
    // ...and the seven region hubs under them.
    const regionLinks = REGION_ORDER.map(key => `<li><a href="${langUrl(lang, regionPath(key))}">${regionName(lang, key)}</a></li>`).join('\n          ');
    out = out.replace(/(<ul class="footer-city-list">[\s\S]*?<\/ul>)/, `$1\n        <p class="footer-heading footer-subheading">${REGION_COPY[lang].regions}</p>\n        <ul class="footer-region-list">\n          ${regionLinks}\n        </ul>`);

    // Cloudflare Email Obfuscation rewrites the address into a /cdn-cgi/l/email-protection
    // link that 404s (audit H2); these comments opt the page out of it.
    out = out.replace(/<body([^>]*)>/, '<body$1>\n<!--email_off-->').replace(/<\/body>/, '<!--/email_off-->\n</body>');

    // About page in every footer's navigation list (audit H3: who runs the site and how).
    const footerAt = out.indexOf('<footer');
    if (footerAt !== -1 && !out.includes('data-i18n="nav_about"')) {
        const footer = out.slice(footerAt).replace(/(\s*)(<li><a href="[^"]*" data-i18n="nav_contact">)/,
            (m, space, contact) => `${space}<li><a href="${langUrl(lang, '/about')}" data-i18n="nav_about">${TRANSLATIONS[lang].nav_about}</a></li>${space}<li><a href="${langUrl(lang, '/informer')}" data-i18n="nav_informer">${TRANSLATIONS[lang].nav_informer}</a></li>${space}${contact}`);
        out = out.slice(0, footerAt) + footer;
    }

    // Daily briefing and passes in the menu as real links (audit: i18n.js added them,
    // so crawlers never saw them). i18n.js only binds the dropdown.
    const t = TRANSLATIONS[lang];
    const toolLinks = [['/daily', t.nav_daily_briefing], ['/passes', t.nav_mountain_passes], ['/warnings', t.nav_warnings]];
    out = out.replace(/(<nav class="main-nav">\s*<ul>[\s\S]*?)(\s*<li><a href="[^"]*"[^>]*data-i18n="nav_map">)/, (m, before, mapItem) =>
        `${before}\n          <li class="nav-tools"><button class="nav-tools-toggle" type="button" aria-expanded="false" aria-haspopup="true">${t.nav_tools}</button><ul class="nav-tools-menu">${toolLinks.map(([href, label]) => `<li><a href="${langUrl(lang, href)}">${label}</a></li>`).join('')}</ul></li>${mapItem}`);
    out = out.replace(/(<nav class="mobile-nav">\s*<ul>[\s\S]*?)(\n\s*<\/ul>)/, (m, items, close) =>
        `${items}\n          <li class="mobile-tools-links"><span class="mobile-tools-title">${t.nav_tools}</span>${toolLinks.map(([href, label]) => `<a href="${langUrl(lang, href)}">${label}</a>`).join('')}</li>${close}`);

    // Dark mode as an icon button in the header, and the Bishkek mini widget docked next
    // to it (audit R5, R6: both floated over page content). theme.js and
    // mini-weather.js find them by the same id and class.
    out = out.replace(/\s*<!-- Floating Dark Mode Toggle Widget -->/, '')
        .replace(/\s*<div class="floating-dark-toggle">[\s\S]*?<\/label>\s*<\/div>/, '');
    const hasMini = /<div class="mini-weather-widget" id="miniWeatherWidget"><\/div>/.test(out);
    out = out.replace(/\s*<div class="mini-weather-widget" id="miniWeatherWidget"><\/div>/, '');
    const themeButton = `<label class="theme-toggle-btn" title="${t.dark_mode_label}"><input type="checkbox" id="darkModeToggle" class="theme-toggle-input" aria-label="${t.dark_mode_label}"><svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="currentColor"/></svg><svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></label>`;
    out = out.replace(/(<div class="header-actions">)/, `$1\n        ${hasMini ? '<div class="mini-weather-widget" id="miniWeatherWidget"></div>\n        ' : ''}${themeButton}`);

    // Copyright line in the page's language (audit R3: it was English everywhere).
    out = out.replace(/(?:©|&copy;) 2026 Pogoda Kg(?: \(pogoda\.kg\))?\. All rights reserved\./g, TRANSLATIONS[lang].footer_rights);

    // Generated photos are served as WebP (~50% smaller, audit L1); the JPEGs stay
    // only for og:image / JSON-LD, where some social networks still expect JPEG.
    out = out.replace(/((?:src|href)="|url\(')([^"')]*\/images\/generated\/[^"')]+)\.jpg(?=["'])/g, '$1$2.webp');

    // Images in images/generated/ are AI-made; say so where they are shown large
    // (audit: they were presented as photos). Heroes get a corner note, article
    // images a caption; small card thumbnails are left alone.
    const aiNote = `<span class="ai-image-note">${AI_IMAGE_NOTE[lang]}</span>`;
    out = out.replace(/(<section class="hero-section"[^>]*\/images\/generated\/[^>]*>|<(?:section|div) class="[^"]*\b(?:daily-hero|passes-hero|page-banner--(?:news|map|support))\b[^"]*"[^>]*>)/g, `$1${aiNote}`);
    if (basePath.startsWith('/blog/')) {
        out = out.replace(/(<img [^>]*src="[^"]*\/images\/generated\/[^"]*"[^>]*>)/g, `<figure class="ai-figure">$1<figcaption class="ai-image-caption">${AI_IMAGE_NOTE[lang]}</figcaption></figure>`);
    }

    // Installable app (audit 8.7: add to home screen): a manifest per language, the
    // theme colour where a template lacked it, and the service worker (src/sw.js).
    const pwaHead = [
        `<link rel="manifest" href="${langUrl(lang, '/manifest.webmanifest')}">`,
        out.includes('name="theme-color"') ? '' : '<meta name="theme-color" content="#FF9F43">',
        out.includes('rel="apple-touch-icon"') ? '' : '<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">'
    ].filter(Boolean).join('\n  ');
    out = out.replace('</head>', `  ${pwaHead}\n</head>`)
        .replace(/<\/body>/, `<script>if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));</script>\n</body>`);

    return out.replace(/"https:\/\/pogoda\.kg\/assets\/favicon\.svg"/g, '"https://pogoda.kg/assets/apple-touch-icon.png"');
}

const PWA_COPY = {
    KG: { name: 'Pogoda.kg — Кыргызстандын аба ырайы', description: 'Кыргызстандын шаарлары жана айылдары үчүн аба ырайы: азыр, саат сайын жана 7 күнгө.' },
    RU: { name: 'Pogoda.kg — погода в Кыргызстане', description: 'Погода в городах и сёлах Кыргызстана: сейчас, по часам и на 7 дней.' },
    EN: { name: 'Pogoda.kg — Kyrgyzstan weather', description: 'Weather for the towns and villages of Kyrgyzstan: now, hourly and for 7 days.' }
};
function webManifest(lang) {
    const t = TRANSLATIONS[lang];
    const bishkek = CITIES.find(city => city.id === 'bishkek');
    return JSON.stringify({
        id: '/',
        name: PWA_COPY[lang].name,
        short_name: 'Pogoda.kg',
        description: PWA_COPY[lang].description,
        lang: LANG_CODES[lang],
        dir: 'ltr',
        start_url: langUrl(lang, '/'),
        scope: '/',
        display: 'standalone',
        background_color: '#F4F7FA',
        theme_color: '#FF9F43',
        icons: [
            { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/assets/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [
            { name: cityDisplayName(lang, bishkek), url: langUrl(lang, '/bishkek') },
            { name: t.nav_daily_briefing, url: langUrl(lang, '/daily') },
            { name: t.nav_warnings, url: langUrl(lang, '/warnings') }
        ]
    }, null, 2);
}

// Per-city, per-language <title> and meta description (kept within 50-60 / 150-160 chars)
function getCityMeta(lang, city) {
    const en = city.name;
    const native = city.nativeName || city.name;

    const aka = akaName(lang, city);
    if (lang === 'EN') {
        return {
            title: `${en} Weather Forecast Today & This Week | Pogoda.kg`,
            description: city.kind
                ? `${en}${aka ? ` (${aka})` : ''}, ${city.region}, Kyrgyzstan: live weather forecast — temperature, wind, humidity, hourly and 7-day outlook, sunrise and moon phase.`
                : `Get today's live weather forecast for ${en}, Kyrgyzstan — current temperature, wind, humidity, and a detailed 7-day outlook, refreshed every 15 minutes.`
        };
    }
    if (lang === 'RU') {
        const ru = ruCity(city);
        return {
            title: `Погода в ${ru.prep} сегодня, на неделю | Pogoda.kg`,
            description: `Прогноз погоды в ${ru.prep}${aka ? ` (${aka})` : ''}, Киргизия: температура сейчас, почасовой прогноз, погода на завтра, на неделю. Обновляется каждые 15 минут.`
        };
    }
    // KG
    return {
        title: `${native} аба ырайы бүгүн жана 7 күндүк божомол | Pogoda.kg`,
        description: `${native}${aka ? ` (${aka})` : ''} ${placeWords(city).kgNom} үчүн азыркы аба ырайынын божомолу: температура, шамал, нымдуулук жана 7 күндүк божомолдор ар 15 мүнөт сайын жаңыртылат.`
    };
}

// Unique, visible on-page hero heading/intro for each city page (not just meta tags),
// so each city page is genuinely distinct content rather than a shared template with
// only the URL/meta swapped. Kept in sync with the identical logic in app.js so the
// text stays consistent whether it's server-rendered or updated client-side.
function getCityHeroContent(lang, city) {
    const en = city.name;
    const native = city.nativeName || city.name;

    if (lang === 'EN') {
        return {
            title: `${en} Weather Forecast`,
            desc: `Get the latest real-time weather forecast for ${en}, Kyrgyzstan — current temperature, precipitation, wind speed, and a detailed 7-day outlook, updated every 15 minutes.`
        };
    }
    if (lang === 'RU') {
        const ru = ruCity(city);
        return {
            title: `Погода в ${ru.prep}`,
            desc: `Актуальный прогноз погоды в ${ru.prep}, Киргизия: температура, осадки, скорость ветра, почасовой прогноз и подробный прогноз на неделю, обновляется каждые 15 минут.`
        };
    }
    // KG
    return {
        title: `${native} аба ырайынын божомолу`,
        desc: `${native} үчүн азыркы аба ырайынын божомолу: температура, жаан-чачын, шамал ылдамдыгы жана 7 күндүк так божомол, ар 15 мүнөт сайын жаңыртылат.`
    };
}

// Adds the city name to the "Hourly Update" / "Today Weather Details" / "Weekly Weather
// Forecast" section headings AND the description paragraph under each one, on city
// pages — the paragraphs used to be the same generic sentence on every city page,
// which is exactly the kind of thin/duplicate content Google flags across templated
// pages. Kept in sync with the identical function in app.js so it stays correct after
// a client-side language switch.
function getCitySectionTitles(lang, city) {
    const en = city.name;
    const native = city.nativeName || city.name;

    if (lang === 'EN') {
        return {
            hourly: `Hourly Update for ${en}`,
            hourlyDesc: `Track ${en}'s hour-by-hour forecast — temperature, precipitation chance, and wind, updated every 15 minutes.`,
            todayDetails: `Today Weather Details for ${en}`,
            todayDetailsDesc: `A closer look at current conditions in ${en} — wind speed, humidity, visibility, and today's daylight hours.`,
            weekly: `Weekly Weather Forecast for ${en}`,
            weeklyDesc: `See how the week ahead looks in ${en} — daily highs and lows, conditions, and precipitation chances for the next 7 days.`
        };
    }
    if (lang === 'RU') {
        const ru = ruCity(city);
        return {
            hourly: `Почасовой прогноз погоды в ${ru.prep}`,
            hourlyDesc: `Следите за почасовым прогнозом в ${ru.prep}: температура, вероятность осадков и ветер — обновляется каждые 15 минут.`,
            todayDetails: `Погода в ${ru.prep} сегодня — подробности`,
            todayDetailsDesc: `Подробный обзор текущих условий в ${ru.prep}: скорость ветра, влажность, видимость и продолжительность светового дня.`,
            weekly: `Прогноз погоды в ${ru.prep} на неделю`,
            weeklyDesc: `Узнайте, какой будет неделя в ${ru.prep}: дневные температуры, погодные условия и вероятность осадков на ближайшие 7 дней.`
        };
    }
    // KG — "${native} үчүн" (for {city}) sidesteps Kyrgyz vowel-harmony suffix
    // agreement, which a single hardcoded case ending can't get right across
    // every city name.
    return {
        hourly: `Сааттык божомол — ${native}`,
        hourlyDesc: `${native} үчүн сааттык божомолду көзөмөлдөңүз: температура, жамгыр ыктымалдыгы жана шамал ар 15 мүнөт сайын жаңыртылат.`,
        todayDetails: `Бүгүнкү аба ырайы чоо-жайы — ${native}`,
        todayDetailsDesc: `${native} үчүн азыркы шарттардын толук сереби: шамал ылдамдыгы, нымдуулук, көрүнүү аралыгы жана бүгүнкү күндүн узактыгы.`,
        weekly: `Бир жумалык божомол — ${native}`,
        weeklyDesc: `${native} үчүн алдыдагы жуманы билиңиз: күндүзгү жана түнкү температуралар, аба ырайы шарттары жана 7 күндүк шамал көрсөткүчтөрү.`
    };
}

// Renders the homepage "Latest Weather Forecast News" bento grid (top 5 posts,
// newest first — post[0] is the featured card) in the given language. Used at
// build time here, and mirrored client-side in app.js's renderNewsGrid() so a
// language switch re-renders it correctly instead of leaving it in whichever
// language index.html was originally served in.
function renderNewsGridHTML(lang, posts) {
    return posts.slice(0, 5).map((post, i) => {
        const data = post.translations[lang] || post.translations.EN;
        const isFeatured = i === 0;
        return `
      <a class="news-card${isFeatured ? ' news-card-featured' : ''}" href="/blog/${post.slug}">
        <img src="${post.image}" alt="${data.title}" class="news-card-img" loading="lazy" width="1536" height="1024">
        <div class="news-card-overlay">
          <h3 class="news-title">${data.title}</h3>
          ${isFeatured ? `<p style="font-size:14px; margin-bottom:12px; opacity:0.9; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;">${data.excerpt}</p>` : ''}
          <div class="news-meta">
            <span><svg class="icon"><use href="#icon-user"></use></svg> ${data.author}</span>
            <span><svg class="icon"><use href="#icon-${isFeatured ? 'clock' : 'calendar'}"></use></svg> ${data.date}</span>
          </div>
        </div>
      </a>`;
    }).join('\n');
}

// Renders the visible FAQ list (homepage: HOME_FAQ, dedicated city pages:
// CITY_FAQ[city.id]). Mirrored client-side in app.js's renderFAQ() for a
// language switch.
function renderFAQHTML(faqList) {
    return faqList.map(item => `
      <details class="faq-item">
        <summary class="faq-question">${item.q}</summary>
        <div class="faq-answer">${item.a}</div>
      </details>`).join('\n');
}

// FAQPage structured data matching the visible FAQ content above — Google
// requires FAQ rich-result markup to reflect what's actually shown on the
// page, so this is generated from the exact same faqList as renderFAQHTML().
function renderFAQSchema(faqList) {
    const schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqList.map(item => ({
            "@type": "Question",
            "name": item.q,
            "acceptedAnswer": { "@type": "Answer", "text": item.a }
        }))
    };
    return `<script type="application/ld+json">\n  ${JSON.stringify(schema)}\n  </script>`;
}

// Inserts content before a marker that must occur exactly once (fails the build otherwise).
function insertBefore(html, marker, content) {
    if (html.split(marker).length !== 2) throw new Error(`insertBefore: expected one "${marker.trim()}"`);
    return html.replace(marker, () => content + marker);
}

function fillById(html, id, content) {
    return html.replace(new RegExp(`(<([a-z0-9]+)\\b[^>]*\\sid="${id}"[^>]*>)[\\s\\S]*?(</\\2>)`), (m, open, tag, close) => open + content + close);
}

// Mirrors formatUpdatedAt() in daily-briefing.js.
function formatBriefingTime(value, lang) {
    const date = new Date(value);
    const time = new Intl.DateTimeFormat(lang === 'RU' ? 'ru-RU' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Bishkek' }).format(date);
    if (lang === 'KG') {
        const months = ['янв.', 'фев.', 'март', 'апр.', 'май', 'июнь', 'июль', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'];
        const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek' }).format(date).split('-').map(Number);
        return `${d}-${months[m - 1]} ${y}-ж., ${time}`;
    }
    return new Intl.DateTimeFormat(lang === 'RU' ? 'ru-RU' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bishkek' }).format(date);
}

// Server-rendered /daily: the same cards daily-briefing.js draws, from the same
// morning data file, so the page has its content without JavaScript.
function renderDailyPage(html, lang) {
    const t = DAILY_COPY[lang] || DAILY_COPY.KG;
    const index = { EN: 0, RU: 1, KG: 2 }[lang];
    let out = fillById(html, 'briefingKicker', t.kicker);
    out = fillById(out, 'briefingTitle', t.title);
    out = fillById(out, 'briefingIntro', t.intro);
    out = fillById(out, 'briefingSource', t.source);
    if (!DAILY_BRIEFING.generatedAt || !DAILY_BRIEFING.cities.length) return fillById(out, 'briefingStatus', t.empty);
    out = fillById(out, 'briefingStatus', `${t.updated}: ${formatBriefingTime(DAILY_BRIEFING.generatedAt, lang)} (UTC+6)`);
    const cards = DAILY_BRIEFING.cities.map(city => {
        const name = lang === 'EN' ? city.en : lang === 'RU' ? city.ru : city.kg;
        const condition = (DAILY_CONDITIONS[city.code] || ['Unknown', 'Нет данных', 'Белгисиз'])[index];
        return `<article class="travel-card"><h2>${name}</h2><p class="travel-weather">${city.temp > 0 ? '+' : ''}${city.temp}° · ${condition}</p><p>${t.high}: ${city.high}° · ${t.low}: ${city.low}°</p><p>${t.rain}: ${city.precip}%</p><a class="btn-primary" href="/${city.id}">${t.live}</a></article>`;
    }).join('');
    return fillById(out, 'briefingGrid', cards);
}

const SNAPSHOT_NOTE = {
    EN: time => `Forecast issued ${time} (UTC+6), Open-Meteo data. Live values load in your browser.`,
    RU: time => `Прогноз от ${time} (UTC+6), данные Open-Meteo. Актуальные значения загружаются в браузере.`,
    KG: time => `Божомол ${time} (UTC+6) берилген, Open-Meteo маалыматы. Учурдагы маанилер браузерде жүктөлөт.`
};

// The city's 7-day forecast from the morning snapshot, in the same pills app.js
// draws (audit C2: the forecast was only in the page after JavaScript ran). Days
// are labelled with their date, not "Today", because the page is built once a day.
function withWeeklySnapshot(html, lang, cityId) {
    const days = FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.cities[cityId];
    if (!days) return html;
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek' }).format(new Date());
    const upcoming = days.filter(day => day.date >= today);
    if (upcoming.length < 3) return html;
    const locale = { KG: 'ky-KG', RU: 'ru-RU', EN: 'en-GB' }[lang];
    const pills = upcoming.map(day => {
        const label = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${day.date}T12:00:00Z`));
        const icon = (WMO_WEATHER_CODES[day.code] || {}).svg || '';
        const precip = day.precip > 20 ? `<div style="color:#00c6ff; font-size:10px; margin-top:-10px; margin-bottom:5px;">💧 ${day.precip}%</div>` : '';
        return `<div class="ten-day-pill"><div class="ten-day-day">${label}</div><div class="ten-day-divider"></div><div class="ten-day-icon">${icon}</div>${precip}<div class="ten-day-temp">${day.max}° / ${day.min}°</div></div>`;
    }).join('');
    const note = `<p class="section-desc" id="weeklySnapshotNote" style="font-size:13px; margin-top:12px;">${SNAPSHOT_NOTE[lang](formatBriefingTime(FORECAST_SNAPSHOT.generatedAt, lang))}</p>`;
    return html.replace('<div id="weeklyForecastContainer" class="ten-day-forecast-container"></div>',
        () => `<div id="weeklyForecastContainer" class="ten-day-forecast-container">${pills}</div>\n    ${note}`);
}

// ---- Server-rendered content blocks from the morning snapshot and climate data ----
const CLIMATE_PATH = path.join(SRC_DIR, 'data', 'climate-normals.json');
const CLIMATE = fs.existsSync(CLIMATE_PATH) ? JSON.parse(fs.readFileSync(CLIMATE_PATH, 'utf8')) : null;
const MONTH_NAMES = {
    EN: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    RU: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    KG: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
};
const signedTemp = (value, lang, decimals = 0) => {
    const text = `${value > 0 ? '+' : ''}${value.toFixed(decimals)}`;
    return lang === 'EN' ? text : text.replace('.', ',');
};
// Decimal comma on Russian and Kyrgyz pages (audit R4).
const decimalText = (value, digits, lang) => lang === 'EN' ? value.toFixed(digits) : value.toFixed(digits).replace('.', ',');
const localElevation = (elevation, lang) => lang === 'EN' ? elevation : elevation.replace(',', '\u00a0').replace(/ m$/, ' м');
const conditionLabel = (lang, code) => TRANSLATIONS[lang][(WMO_WEATHER_CODES[code] || {}).labelKey] || '';
// Same unit rules as src/js/units.js: m/s on Russian and Kyrgyz pages, km/h in English.
const windText = (kmh, lang) => UNITS.formatWind(kmh, lang);
// "22 November" / "22 ноября" / "22-ноябрь" for an ISO date.
function dayMonth(lang, iso) {
    if (lang === 'KG') return `${Number(iso.slice(8))}-${KG_MONTHS[Number(iso.slice(5, 7)) - 1]}`;
    return new Intl.DateTimeFormat(lang === 'RU' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
}
function bishkekToday() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek' }).format(new Date());
}
// The snapshot day to show as "today": today's entry if present, else the first one.
function snapshotDay(days) {
    if (!days || !days.length) return null;
    const today = bishkekToday();
    return days.find(day => day.date === today) || days.find(day => day.date > today) || null;
}

const CLIMATE_COPY = {
    EN: {
        title: city => `Climate in ${city.name}: average temperatures by month`,
        facts: f => `${f.name} lies in ${f.region} at about ${f.elev} above sea level (${f.lat}° N, ${f.lon}° E). In ${f.period} its warmest month was ${f.warm}, with an average daytime high of ${f.warmMax}°C, and its coldest was ${f.cold}, with an average night-time low of ${f.coldMin}°C.`,
        cols: ['Month', 'Average high', 'Average low'],
        source: f => `Averages of daily highs and lows for ${f.period} from the ERA5 reanalysis (Open-Meteo historical weather API), for the model grid cell around ${f.name}. That cell's average elevation is ${f.grid} m, so values can differ slightly from a local weather station.`
    },
    RU: {
        title: city => `Климат в ${ruCity(city).prep}: средняя температура по месяцам`,
        facts: f => `${f.placeRu} ${f.name} (${f.region}) ${f.placedRu} на высоте около ${f.elev} над уровнем моря (${f.lat}° с. ш., ${f.lon}° в. д.). В ${f.period} годах самым тёплым месяцем был ${f.warm.toLowerCase()} — средний дневной максимум ${f.warmMax}°C, самым холодным — ${f.cold.toLowerCase()} со средним ночным минимумом ${f.coldMin}°C.`,
        cols: ['Месяц', 'Средний максимум', 'Средний минимум'],
        source: f => `Средние за ${f.period} годы значения дневных максимумов и ночных минимумов по данным реанализа ERA5 (исторический API Open-Meteo) для ячейки модели вокруг ${f.placeRuGen}. Средняя высота ячейки — ${f.grid} м, поэтому значения могут немного отличаться от показаний местной метеостанции.`
    },
    KG: {
        title: city => `${city.nativeName || city.name}: климат жана айлар боюнча орточо температура`,
        facts: f => `${f.name} (${f.region}) деңиз деңгээлинен болжол менен ${f.elev} бийиктикте жайгашкан (${f.lat}° т. к., ${f.lon}° ч. у.). ${f.period}-жылдары эң жылуу ай ${f.warm.toLowerCase()} болгон — орточо күндүзгү максимум ${f.warmMax}°C, эң суук ай ${f.cold.toLowerCase()} — орточо түнкү минимум ${f.coldMin}°C.`,
        cols: ['Ай', 'Орточо максимум', 'Орточо минимум'],
        source: f => `${f.period}-жылдардагы күндүзгү максимум жана түнкү минимум температуранын орточо маанилери, ERA5 реанализи боюнча (Open-Meteo тарыхый API), ${f.placeKgGen} тегерегиндеги модель торчосу үчүн. Торчонун орточо бийиктиги — ${f.grid} м, ошондуктан маанилер жергиликтүү метеостанциянын көрсөткүчтөрүнөн бир аз айырмаланышы мүмкүн.`
    }
};

// Monthly climate table for a city page (audit M4: unique, factual content per city).
function cityClimateSection(lang, city) {
    const data = CLIMATE && CLIMATE.cities[city.id];
    if (!data) return '';
    const t = CLIMATE_COPY[lang], months = data.months;
    const warm = months.reduce((best, m, i) => (m.max > months[best].max ? i : best), 0);
    const cold = months.reduce((best, m, i) => (m.min < months[best].min ? i : best), 0);
    const f = {
        name: cityDisplayName(lang, city), region: TRANSLATIONS[lang][`region_${city.regionKey}`],
        elev: localElevation(city.elevation, lang), lat: decimalText(city.lat, 2, lang), lon: decimalText(city.lon, 2, lang),
        period: data.period || CLIMATE.period, grid: data.gridElevation,
        placeRu: placeWords(city).ruNom, placedRu: placeWords(city).ruPlaced, placeRuGen: placeWords(city).ruGen, placeKgGen: placeWords(city).kgGen,
        warm: MONTH_NAMES[lang][warm], warmMax: signedTemp(months[warm].max, lang, 1),
        cold: MONTH_NAMES[lang][cold], coldMin: signedTemp(months[cold].min, lang, 1)
    };
    const pages = hasClimatePages(city);
    const monthCell = i => (pages ? `<a href="${langUrl(lang, climatePath(city, i))}">${MONTH_NAMES[lang][i]}</a>` : MONTH_NAMES[lang][i]);
    const rows = months.map((m, i) => `<tr><th scope="row">${monthCell(i)}</th><td>${signedTemp(m.max, lang, 1)}°C</td><td>${signedTemp(m.min, lang, 1)}°C</td></tr>`).join('');
    return `<section class="section-wrapper defer-render city-climate">
    <div class="section-header"><h2 class="section-title">${t.title(city)}</h2></div>
    <p class="section-desc">${t.facts(f)}</p>
    <div class="table-scroll"><table class="forecast-table"><thead><tr>${t.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
    <p class="section-desc table-source">${t.source(f)}</p>${pages ? `
    <p class="section-desc"><a class="section-more-link" href="${langUrl(lang, climatePath(city))}">${CLIMATE_PAGE_COPY[lang].link} →</a></p>` : ''}
  </section>

  `;
}

// Straight-line distance in km between two places with lat/lon.
function distanceKm(a, b) {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
}
const elevationMetres = city => Number(String(city.elevation).replace(/[^\d]/g, ''));
const nearestCity = place => CITIES.filter(c => c.id !== place.id).reduce((best, c) => (distanceKm(place, c) < distanceKm(place, best) ? c : best));

// FAQ for a village page, from its own data (cities have hand-written ones in faq-data.js).
function villageFaq(lang, city) {
    const name = cityDisplayName(lang, city), ru = ruCity(city), w = placeWords(city);
    const region = TRANSLATIONS[lang][`region_${city.regionKey}`];
    const near = nearestCity(city), nearName = cityDisplayName(lang, near), km = Math.round(distanceKm(city, near));
    const elev = localElevation(city.elevation, lang), lat = decimalText(city.lat, 2, lang), lon = decimalText(city.lon, 2, lang);
    const diff = elevationMetres(city) - elevationMetres(near), deg = Math.round(Math.abs(diff) * 0.0065);
    const aka = akaName(lang, city);
    const data = CLIMATE && CLIMATE.cities[city.id];
    let climate = null;
    if (data) {
        const m = data.months;
        const warm = m.reduce((best, x, i) => (x.max > m[best].max ? i : best), 0);
        const cold = m.reduce((best, x, i) => (x.min < m[best].min ? i : best), 0);
        climate = { period: data.period || CLIMATE.period, warm: MONTH_NAMES[lang][warm], warmMax: signedTemp(m[warm].max, lang, 1), cold: MONTH_NAMES[lang][cold], coldMin: signedTemp(m[cold].min, lang, 1) };
    }
    const big = Math.abs(diff) >= 300 && deg >= 2;
    const faq = [];
    if (lang === 'EN') {
        faq.push({ q: `How high is ${name} above sea level?`, a: `${name} lies at about ${elev} above sea level in ${region}, Kyrgyzstan (${lat}° N, ${lon}° E).${big ? ` That is about ${Math.abs(diff)} m ${diff > 0 ? 'higher' : 'lower'} than ${nearName}, so it is usually around ${deg}°C ${diff > 0 ? 'colder' : 'warmer'} there.` : ''}` });
        faq.push({ q: `What is the nearest city to ${name}?`, a: `The nearest city with its own forecast on Pogoda.kg is ${nearName}, ${km} km away in a straight line. The forecast on this page is calculated for ${name}'s own coordinates, not taken from ${nearName}.` });
        if (climate) faq.push({ q: `What are the warmest and coldest months in ${name}?`, a: `In ${climate.period}, ${climate.warm} was the warmest month in ${name}, with an average daytime high of ${climate.warmMax}°C, and ${climate.cold} the coldest, with an average night-time low of ${climate.coldMin}°C.` });
        if (aka) faq.push({ q: `Are ${name} and ${aka} the same place?`, a: `Yes. ${name} (${region}) is also known as ${aka}. You can find it on Pogoda.kg under either name.` });
        faq.push({ q: `How often is the ${name} forecast updated?`, a: `The Open-Meteo forecast for the ${w.en}'s coordinates refreshes every 15 minutes while the page is open. The same page shows the 7-day forecast, sunrise and sunset, and the moon phase.` });
    } else if (lang === 'RU') {
        const placeGen = `${w.ruGen} ${ru.nom}`;
        faq.push({ q: `На какой высоте находится ${ru.nom}?`, a: `${w.ruNom} ${ru.nom} (${region}) находится на высоте около ${elev} над уровнем моря (${lat}° с. ш., ${lon}° в. д.).${big ? ` Это примерно на ${Math.abs(diff)} м ${diff > 0 ? 'выше' : 'ниже'}, чем ${nearName}, поэтому здесь обычно на ${deg}°C ${diff > 0 ? 'холоднее' : 'теплее'}.` : ''}` });
        faq.push({ q: `Какой город ближе всего к ${placeGen.replace(/^\S+/, m => ({ села: 'селу', жилмассива: 'жилмассиву', города: 'городу' }[m] || m))}?`, a: `Ближайший город с отдельным прогнозом на Pogoda.kg — ${nearName}, ${km} км по прямой. Прогноз на этой странице рассчитывается по координатам ${placeGen}, а не берётся у соседнего города.` });
        if (climate) faq.push({ q: `Какой месяц самый тёплый и самый холодный в ${ru.prep}?`, a: `В ${climate.period} годах самым тёплым месяцем был ${climate.warm.toLowerCase()} — средний дневной максимум ${climate.warmMax}°C, самым холодным — ${climate.cold.toLowerCase()} со средним ночным минимумом ${climate.coldMin}°C.` });
        if (aka) faq.push({ q: `${ru.nom} и ${aka} — это одно и то же место?`, a: `Да. ${w.ruNom} ${ru.nom} (${region}) также называют ${aka}. На Pogoda.kg его можно найти по любому из этих названий.` });
        faq.push({ q: `Как часто обновляется прогноз погоды в ${ru.prep}?`, a: `Прогноз Open-Meteo для координат ${placeGen} обновляется каждые 15 минут, пока страница открыта. На этой же странице — прогноз на 7 дней, восход и закат солнца и фаза луны.` });
    } else {
        faq.push({ q: `${name} деңиз деңгээлинен канча бийиктикте жайгашкан?`, a: `${name} (${region}) деңиз деңгээлинен болжол менен ${elev} бийиктикте жайгашкан (${lat}° т. к., ${lon}° ч. у.).${big ? ` Бул ${nearName} шаарынан ${Math.abs(diff)} м ${diff > 0 ? 'бийик' : 'төмөн'}, ошондуктан бул жерде адатта ${deg}°C ${diff > 0 ? 'суугураак' : 'жылуураак'}.` : ''}` });
        faq.push({ q: `${name} ${w.kgNom.replace(/ы$|у$/, m => m === 'ы' ? 'ына' : 'уна')} эң жакын шаар кайсы?`, a: `Pogoda.kg сайтында өзүнчө божомолу бар эң жакын шаар — ${nearName}, түз сызык менен ${km} км. Бул барактагы божомол ${name} үчүн анын өз координаттары боюнча эсептелет.` });
        if (climate) faq.push({ q: `${name}: эң жылуу жана эң суук ай кайсы?`, a: `${climate.period}-жылдары эң жылуу ай ${climate.warm.toLowerCase()} болгон — орточо күндүзгү максимум ${climate.warmMax}°C, эң суук ай ${climate.cold.toLowerCase()} — орточо түнкү минимум ${climate.coldMin}°C.` });
        if (aka) faq.push({ q: `${name} жана ${aka} — бир эле жерби?`, a: `Ооба. ${name} (${region}) ${aka} деп да аталат. Pogoda.kg сайтынан аны эки аталышы боюнча тең таба аласыз.` });
        faq.push({ q: `${name} үчүн божомол канча убакытта жаңыртылат?`, a: `Open-Meteo божомолу ${name} координаттары үчүн алынат жана барак ачык турганда ар 15 мүнөт сайын жаңыртылат. Ушул эле баракта 7 күндүк божомол, күндүн чыгышы жана батышы, айдын фазасы бар.` });
    }
    return faq;
}

const NEARBY_COPY = {
    EN: { cols: ['Place', 'Distance', 'Today'], intro: (name, n, d) => `Today's forecast (${d}, issued this morning) for the ${n} places closest to ${name}. Distances are in a straight line.` },
    RU: { cols: ['Населённый пункт', 'Расстояние', 'Сегодня'], intro: (name, n, d) => `Прогноз на ${d} для ${n} ближайших населённых пунктов (по утреннему прогнозу). Расстояния указаны по прямой.` },
    KG: { cols: ['Жер', 'Аралык', 'Бүгүн'], intro: (name, n, d) => `Ушул жерге эң жакын ${n} шаар жана айыл: ${d} күнкү божомол (эртең менен берилген). Аралык түз сызык менен көрсөтүлгөн.` }
};

// The places nearest to this one, with today's forecast and a link to each page
// (every city and village page links to its neighbours).
function nearbySection(lang, city, count = 10) {
    const t = NEARBY_COPY[lang], km = { EN: 'km', RU: 'км', KG: 'км' }[lang];
    const near = LOCATIONS.filter(other => other.id !== city.id)
        .map(other => ({ other, d: distanceKm(city, other) })).sort((a, b) => a.d - b.d).slice(0, count);
    const first = FORECAST_SNAPSHOT && snapshotDay(FORECAST_SNAPSHOT.cities[city.id]);
    const rows = near.map(({ other, d }) => {
        const day = FORECAST_SNAPSHOT && snapshotDay(FORECAST_SNAPSHOT.cities[other.id]);
        const today = day ? `${signedTemp(day.max, lang)}° / ${signedTemp(day.min, lang)}°, ${conditionLabel(lang, day.code).toLowerCase()}` : '—';
        return `<tr><th scope="row"><a href="${langUrl(lang, `/${other.id}`)}">${cityDisplayName(lang, other)}</a></th><td>${Math.round(d)} ${km}</td><td>${today}</td></tr>`;
    }).join('');
    const intro = first ? `<p class="section-desc">${t.intro(cityDisplayName(lang, city), near.length, dayMonth(lang, first.date))}</p>` : '';
    return `<section class="section-wrapper defer-render nearby-places">
    <div class="section-header"><h2 class="section-title">${TRANSLATIONS[lang].nearby_title}</h2></div>
    ${intro}
    <div class="table-scroll"><table class="forecast-table"><thead><tr>${t.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
  </section>

  `;
}

const MAP_COPY = {
    EN: { title: 'Forecast by region', intro: d => `Forecast highs and lows for ${d} for every city and village on the map, grouped by region. Open a city for its hourly and 7-day forecast.`, how: 'Each marker shows the current temperature, loaded from Open-Meteo and refreshed every 15 minutes while the page is open. Tap a marker for wind and a link to the full city forecast.' },
    RU: { title: 'Прогноз по областям', intro: d => `Прогноз максимальной и минимальной температуры на ${d} для всех городов и сёл на карте, по областям. Откройте город, чтобы посмотреть почасовой прогноз и прогноз на 7 дней.`, how: 'Каждая отметка показывает текущую температуру по данным Open-Meteo; пока страница открыта, данные обновляются каждые 15 минут. Нажмите на отметку, чтобы увидеть ветер и ссылку на полный прогноз города.' },
    KG: { title: 'Облустар боюнча божомол', intro: d => `Картадагы бардык шаарлар жана айылдар үчүн ${d} күнкү эң жогорку жана эң төмөнкү температура, облустар боюнча. Сааттык жана 7 күндүк божомолду көрүү үчүн шаарды ачыңыз.`, how: 'Ар бир белги Open-Meteo маалыматы боюнча учурдагы температураны көрсөтөт; барак ачык турганда маалымат ар 15 мүнөттө жаңыланат. Шамалды жана шаардын толук божомолуна шилтемени көрүү үчүн белгини басыңыз.' }
};
const REGION_ORDER = ['chuy', 'issykkul', 'naryn', 'talas', 'jalalabad', 'osh', 'batken'];

// /map: every city's forecast for today as text, grouped by region (the map itself
// is a JavaScript widget, so the page had ~110 words of HTML content).
function renderMapCityList(lang) {
    const t = MAP_COPY[lang];
    const first = FORECAST_SNAPSHOT && snapshotDay(FORECAST_SNAPSHOT.cities.bishkek);
    if (!first) return '';
    const groups = REGION_ORDER.map(key => {
        const items = LOCATIONS.filter(city => city.regionKey === key).map(city => {
            const day = snapshotDay(FORECAST_SNAPSHOT.cities[city.id]);
            const weather = day ? `: ${signedTemp(day.max, lang)}° / ${signedTemp(day.min, lang)}°, ${conditionLabel(lang, day.code).toLowerCase()}` : '';
            return `<li><a href="${langUrl(lang, `/${city.id}`)}">${cityDisplayName(lang, city)}</a>${weather}</li>`;
        }).join('');
        return items ? `<div class="region-group"><h3><a href="${langUrl(lang, regionPath(key))}">${TRANSLATIONS[lang][`region_${key}`]}</a></h3><ul>${items}</ul></div>` : '';
    }).join('');
    return `
    <section class="map-city-forecast">
      <h2 class="section-title">${t.title}</h2>
      <p class="section-desc">${t.intro(dayMonth(lang, first.date))}</p>
      <div class="region-groups">${groups}</div>
      <p class="section-desc table-source">${t.how}</p>
    </section>`;
}

// Homepage: the country, not Bishkek (audit: /ru/ and /ru/bishkek competed for the
// same query). One card per region's main city with today's high/low from the
// morning snapshot, and a clear link to the Bishkek page.
const COUNTRY_CITIES = ['bishkek', 'osh', 'jalal-abad', 'karakol', 'naryn', 'talas', 'batken', 'cholpon-ata'];
const COUNTRY_COPY = {
    EN: { title: 'Weather across Kyrgyzstan today', intro: d => `Forecast for ${d}: the day's high and low in the main city of each of the seven regions. Open a city for its hourly and 7-day forecast, or see all ${LOCATIONS.length} places on the <a href="/map">weather map</a> and in the <a href="/daily">daily briefing</a>.`, bishkek: 'Weather in Bishkek', note: t => `Morning forecast from Open-Meteo, issued ${t}. The live weather for Bishkek is shown above.` },
    RU: { title: 'Погода по областям Кыргызстана сегодня', intro: d => `Прогноз на ${d}: максимальная и минимальная температура в главных городах всех семи областей. Откройте город, чтобы увидеть почасовой прогноз и прогноз на 7 дней, или посмотрите все ${LOCATIONS.length} населённых пунктов на <a href="/map">карте погоды</a> и в <a href="/daily">ежедневной сводке</a>.`, bishkek: 'Погода в Бишкеке', note: t => `Утренний прогноз Open-Meteo, выпущен ${t}. Текущая погода в Бишкеке показана выше.` },
    KG: { title: 'Бүгүн Кыргызстандын облустарындагы аба ырайы', intro: d => `${d} күнгө божомол: жети облустун негизги шаарларындагы эң жогорку жана эң төмөнкү температура. Сааттык жана 7 күндүк божомолду көрүү үчүн шаарды ачыңыз же бардык ${LOCATIONS.length} жерди <a href="/map">аба ырайы картасынан</a> жана <a href="/daily">күнүмдүк сводкадан</a> караңыз.`, bishkek: 'Бишкектеги аба ырайы', note: t => `Open-Meteo эртең мененки божомолу, ${t} чыгарылган. Бишкектеги азыркы аба ырайы жогоруда көрсөтүлгөн.` }
};
// The condition is written next to the icon, so the English alt text would only repeat it.
const lazyIcon = svg => (svg || '').replace(/<img /g, '<img loading="lazy" ').replace(/ alt="[^"]*"/g, ' alt=""');

function renderCountryOverview(lang) {
    const t = COUNTRY_COPY[lang];
    const first = FORECAST_SNAPSHOT && snapshotDay(FORECAST_SNAPSHOT.cities.bishkek);
    if (!first) return '';
    const cards = COUNTRY_CITIES.map(id => {
        const city = CITIES.find(c => c.id === id);
        const day = city && snapshotDay(FORECAST_SNAPSHOT.cities[id]);
        if (!day) return '';
        return `<a class="region-card" href="${langUrl(lang, `/${id}`)}"><span class="region-card-region">${TRANSLATIONS[lang][`region_${city.regionKey}`]}</span><span class="region-card-city">${cityDisplayName(lang, city)}</span><span class="region-card-icon">${lazyIcon((WMO_WEATHER_CODES[day.code] || {}).svg)}</span><span class="region-card-temp">${signedTemp(day.max, lang)}° <small>/ ${signedTemp(day.min, lang)}°</small></span><span class="region-card-cond">${conditionLabel(lang, day.code)}</span></a>`;
    }).join('');
    return `
  <section class="section-wrapper country-overview">
    <div class="section-header">
      <h2 class="section-title">${t.title}</h2>
      <p class="section-desc">${t.intro(dayMonth(lang, first.date))}</p>
    </div>
    <div class="region-card-grid">${cards}</div>
    <p class="section-desc table-source">${t.note(formatBriefingTime(FORECAST_SNAPSHOT.generatedAt, lang))}</p>
  </section>
`;
}

// "Other cities and villages" cards in the HTML from the morning snapshot, so the
// links and a forecast are there without JavaScript and stay when the live
// request fails (audit R1). app.js swaps in current conditions when it can.
function withOtherCards(html, lang, currentId) {
    if (!FORECAST_SNAPSHOT) return html;
    const cards = LOCATIONS.filter(city => city.id !== currentId).map(city => {
        const day = snapshotDay(FORECAST_SNAPSHOT.cities[city.id] || []);
        const weather = day ? `
      <div class="other-country-weather">
        <div class="other-country-icon">${lazyIcon((WMO_WEATHER_CODES[day.code] || {}).svg)}</div>
        <div style="text-align:right;">
          <div class="other-country-temp">${day.max}°</div>
          <div class="other-country-min">${day.min}°</div>
        </div>
      </div>` : '';
        return `<a class="other-country-card" href="${langUrl(lang, `/${city.id}`)}">
      <div class="other-country-info">
        <div class="other-country-name">${TRANSLATIONS[lang].kyrgyzstan_label}</div>
        <div class="other-country-city">${cityDisplayName(lang, city)}</div>
        <div class="other-country-cond">${day ? conditionLabel(lang, day.code) : ''}</div>
      </div>${weather}
    </a>`;
    }).join('\n    ');
    return html.replace(/<div id="otherCountriesContainer" class="other-countries-container">[\s\S]*?<\/div>/,
        () => `<div id="otherCountriesContainer" class="other-countries-container" data-snapshot="true">\n    ${cards}\n    </div>`);
}

// ---- Today's values, the 24-hour strip and the "tomorrow" pages in the HTML (audit:
// /ru/bishkek showed "—" for wind, humidity and visibility and no hourly forecast
// until JavaScript ran). From the morning hourly snapshot; app.js and tomorrow.js
// replace them with live data. ----
const DATA_STAMP_WORD = { EN: 'Weather data', RU: 'Данные погоды', KG: 'Аба ырайы маалыматы' };
// Same night icons as api.js condition().
function conditionInfo(code, isDay = true) {
    const info = WMO_WEATHER_CODES[code] || { labelKey: 'cond_unknown', svg: '<span aria-hidden="true">—</span>' };
    if (isDay || ![0, 1, 2].includes(code)) return info;
    const file = code === 0 ? 'night' : `cloudy-night-${code}`;
    return { ...info, labelKey: code === 0 ? 'cond_clear_night' : info.labelKey, svg: `<img src="/assets/animated/${file}.svg" class="weather-anim-icon" width="64" height="64" alt="">` };
}
// The place's hourly record, only when it was issued today (Bishkek time): an older
// one would put yesterday's hours on the page.
function hourlyToday(id) {
    const place = HOURLY && HOURLY.places[id];
    return place && place.now.time.slice(0, 10) === bishkekToday() ? place : null;
}
// "8 дек., 19:00", the same stamp weather-status.js shows for live data.
function stampText(lang, localIso) {
    const locale = { KG: 'ky-KG', RU: 'ru-RU', EN: 'en-GB' }[lang];
    return new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Bishkek', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(`${localIso}:00+06:00`));
}
const plusTemp = value => `${value > 0 ? '+' : ''}${value}`;
// "693 мм рт. ст.": the number large, the unit small, as app.js setDetailValue().
const detailValue = text => { const m = text.match(/^(\S+)\s(.+)$/); return m ? `${m[1]}<small class="detail-unit"> ${m[2]}</small>` : text; };

function withTodaySnapshot(html, lang, city) {
    const place = hourlyToday(city.id);
    const day = FORECAST_SNAPSHOT && snapshotDay(FORECAST_SNAPSHOT.cities[city.id]);
    if (!place || !day || day.date !== place.now.time.slice(0, 10)) return html;
    const t = TRANSLATIONS[lang], now = place.now, info = conditionInfo(now.code, now.isDay === 1);
    // First phone screen (audit 8.7): the next six hours and tomorrow inside the card.
    const nowHour = Number(now.time.slice(11, 13));
    const nextHours = [];
    for (let i = nowHour + 1; i <= nowHour + 6 && i < place.temp.length; i++) {
        const hour = conditionInfo(place.code[i], place.isDay[i] !== 0);
        nextHours.push(`<li><span class="nh-time">${String(i % 24).padStart(2, '0')}:00</span>${lazyIcon(hour.svg)}<span class="nh-temp">${plusTemp(place.temp[i])}°</span></li>`);
    }
    const snapDays = FORECAST_SNAPSHOT.cities[city.id];
    const next = snapDays[snapDays.indexOf(day) + 1];
    const nextText = next && `${t.tomorrow}: ${plusTemp(next.max)}° / ${plusTemp(next.min)}°`;
    const tomorrowChip = !next ? '' : city.kind ? `<p class="card-tomorrow">${nextText}</p>` : `<a class="card-tomorrow" href="${langUrl(lang, `/${city.id}/tomorrow`)}">${nextText} →</a>`;
    const hero = `
        <p class="weather-status" role="status">${DATA_STAMP_WORD[lang]}: ${stampText(lang, now.time)} (UTC+6)</p>
        <div class="card-top-row"><div class="city-title-new">${cityDisplayName(lang, city)}</div></div>
        <div class="card-main-row">
          <div class="weather-icon-new">${info.svg}</div>
          <div class="card-temp-col">
            <div class="big-temp-new">${plusTemp(now.temp)}°</div>
            <div class="feels-like-new">${t.feels_like} &approx; ${plusTemp(now.feels)}°</div>
          </div>
        </div>
        ${nextHours.length ? `<ul class="card-next-hours" aria-label="${t.next_hours}">${nextHours.join('')}</ul>` : ''}
        ${tomorrowChip}
        <div class="card-divider"></div>
        <div class="card-minmax-row">
          <div class="minmax-col">
            <div class="minmax-label"><svg class="icon" style="color:#93C5FD; margin-right:4px;"><use href="#icon-moon"></use></svg>${t.min_temp}</div>
            <div class="minmax-value">${plusTemp(day.min)}°</div>
          </div>
          <div class="minmax-vert-divider"></div>
          <div class="minmax-col">
            <div class="minmax-label"><svg class="icon" style="color:#FF9F43; margin-right:4px;"><use href="#icon-sun"></use></svg>${t.max_temp}</div>
            <div class="minmax-value">${plusTemp(day.max)}°</div>
          </div>
        </div>
        <div class="card-divider"></div>
        <div class="card-metrics-row">
          <div class="metric-left"><svg class="icon" style="color:#00A2FF;"><use href="#icon-droplet"></use></svg> <span>${t.precip_label}</span></div>
          <div class="metric-right">${day.precip}%</div>
        </div>
        <div class="card-divider"></div>
        <div class="card-metrics-row">
          <div class="metric-left"><svg class="icon" style="color:#94A3B8;"><use href="#icon-wind"></use></svg> <span>${t.wind_label}</span></div>
          <div class="metric-right">${windText(now.wind, lang)}</div>
        </div>
      `;
    let out = replaceDivInner(html, '<div id="heroWeatherCard"', hero)
        .replace('<div id="heroWeatherCard" class="hero-weather-card">', '<div id="heroWeatherCard" class="hero-weather-card" data-snapshot="true">');

    const first = Number(now.time.slice(11, 13));
    const cards = [];
    for (let i = first; i < Math.min(first + 24, place.temp.length); i++) {
        const hour = conditionInfo(place.code[i], place.isDay[i] !== 0);
        cards.push(`<div class="hourly-card"><div class="hourly-time">${String(i % 24).padStart(2, '0')}:00</div><div class="hourly-icon">${lazyIcon(hour.svg)}</div><div class="hourly-temp">${place.temp[i]}°</div><div class="hourly-condition">${t[hour.labelKey] || ''}</div><div class="hourly-details"><span>💧 ${place.precip[i]}%</span><span>💨 ${windText(place.wind[i], lang)}</span></div></div>`);
    }
    out = out.replace('<div id="hourlyCardsContainer" class="hourly-cards-container"></div>',
        () => `<div id="hourlyCardsContainer" class="hourly-cards-container" data-snapshot="true">${cards.join('')}</div>`);

    const details = {
        detailWindValue: windText(now.wind, lang), detailHumidityValue: `${now.humidity}%`,
        detailVisibilityValue: UNITS.formatVisibility(now.visibility, lang), detailPressureValue: UNITS.formatPressure(now.pressure, lang)
    };
    for (const [id, text] of Object.entries(details)) {
        out = out.replace(`<div id="${id}" class="detail-value">—</div>`, () => `<div id="${id}" class="detail-value" data-snapshot="true">${detailValue(text)}</div>`);
    }
    return out;
}

// One day of hourly data for a place, as tomorrow-view.js expects it, or null when
// the snapshot doesn't cover that date.
function snapshotHours(id, date) {
    const place = HOURLY && HOURLY.places[id];
    if (!place) return null;
    const offset = (Date.parse(`${date}T00:00Z`) - Date.parse(`${place.start}Z`)) / 3600000;
    if (offset < 0 || offset + 24 > place.temp.length) return null;
    return {
        hours: Array.from({ length: 24 }, (_, h) => ({ temp: place.temp[offset + h], code: place.code[offset + h], precip: place.precip[offset + h], wind: place.wind[offset + h], isDay: place.isDay[offset + h] })),
        sun: place.sun[offset / 24] || null
    };
}

const TOMORROW_COPY = {
    EN: {
        meta: city => ({ title: `${city.name} Weather Tomorrow: Hourly Forecast`, description: `Tomorrow's weather in ${city.name}, Kyrgyzstan: daytime high and night low, chance of rain or snow and wind hour by hour. Open-Meteo data, updated every morning.` }),
        h1: city => `${city.name} weather tomorrow`,
        today: city => `${city.name} weather today and for 7 days`,
        note: time => `Open-Meteo forecast issued ${time} (UTC+6). The page is rebuilt every morning, and the latest forecast loads in your browser.`
    },
    RU: {
        meta: city => ({ title: `Погода в ${ruCity(city).prep} на завтра по часам`, description: `Прогноз погоды в ${ruCity(city).prep} на завтра: температура днём и ночью, вероятность осадков и ветер по часам. Данные Open-Meteo, обновление каждое утро.` }),
        h1: city => `Погода в ${ruCity(city).prep} на завтра`,
        today: city => `Погода в ${ruCity(city).prep} сегодня и на 7 дней`,
        note: time => `Прогноз Open-Meteo от ${time} (UTC+6). Страница обновляется каждое утро, свежий прогноз загружается в браузере.`
    },
    KG: {
        meta: city => ({ title: `${city.nativeName}: эртеңки аба ырайы саат боюнча`, description: `${city.nativeName} үчүн эртеңки аба ырайы: күндүзгү жана түнкү температура, жаан-чачын ыктымалдыгы жана шамал саат боюнча. Open-Meteo маалыматы, ар күнү эртең менен жаңыланат.` }),
        h1: city => `${city.nativeName}: эртеңки аба ырайы`,
        today: city => `${city.nativeName}: бүгүнкү жана 7 күндүк аба ырайы`,
        note: time => `Open-Meteo божомолу, ${time} (UTC+6) берилген. Барак ар күнү эртең менен жаңыланат, акыркы божомол браузерде жүктөлөт.`
    }
};

// ---- Official warnings (Kyrgyzhydromet), copied each morning by
// scripts/update-daily-briefing.mjs. Shown only when the copy is under 36 hours old,
// always with the time it was copied. Owner's decision (Dec 2026): the site they are
// copied from is named only in the privacy policy and the terms, never on these pages.
// The texts come from another site, so they are escaped. ----
const WARNINGS_PATH = path.join(SRC_DIR, 'data', 'warnings.json');
const WARNINGS = (() => {
    if (!fs.existsSync(WARNINGS_PATH)) return null;
    const data = JSON.parse(fs.readFileSync(WARNINGS_PATH, 'utf8'));
    return Date.now() - Date.parse(data.fetchedAt) < 36 * 3600 * 1000 ? data : null;
})();
const LEVEL_ORDER = level => (level === null ? 4 : level / 100);
const WARNING_COPY = {
    EN: {
        region: r => `Kyrgyzhydromet warning: ${r}`, all: 'Kyrgyzhydromet warnings today', more: 'All warnings',
        source: t => `Updated ${t} (UTC+6). Warnings issued later in the day may not appear here yet.`,
        ruNote: 'Official text in Russian.', levels: { 100: 'Red level', 200: 'Orange level', 300: 'Yellow level' }, plain: 'Warning'
    },
    RU: {
        region: r => `Предупреждение Кыргызгидромета: ${r}`, all: 'Предупреждения Кыргызгидромета на сегодня', more: 'Все предупреждения',
        source: t => `Данные на ${t} (UTC+6). Предупреждения, выпущенные позже в течение дня, могут появиться здесь не сразу.`,
        ruNote: '', levels: { 100: 'Красный уровень', 200: 'Оранжевый уровень', 300: 'Жёлтый уровень' }, plain: 'Предупреждение'
    },
    KG: {
        region: r => `Кыргызгидрометтин эскертүүсү: ${r}`, all: 'Кыргызгидрометтин бүгүнкү эскертүүлөрү', more: 'Бардык эскертүүлөр',
        source: t => `${t} (UTC+6) абалы боюнча. Кийинчерээк чыккан эскертүүлөр бул жерде дароо көрүнбөшү мүмкүн.`,
        ruNote: '', levels: { 100: 'Кызыл деңгээл', 200: 'Кызгылт сары деңгээл', 300: 'Сары деңгээл' }, plain: 'Эскертүү'
    }
};
const warningText = (warning, lang) => escAttr(lang === 'KG' ? warning.kg || warning.ru : warning.ru);
const warningLevel = (level, lang) => `<span class="warning-level level-${level || 'none'}">${WARNING_COPY[lang].levels[level] || WARNING_COPY[lang].plain}</span>`;
const warningSource = lang => `<p class="warning-source">${WARNING_COPY[lang].source(formatBriefingTime(WARNINGS.fetchedAt, lang))}${WARNING_COPY[lang].ruNote ? ` ${WARNING_COPY[lang].ruNote}` : ''}</p>`;

// The strip at the top of a city or tomorrow page (one region), or of the homepage
// (every region, each warning once with the regions it covers).
function warningStrip(lang, regionKey) {
    if (!WARNINGS) return '';
    const t = WARNING_COPY[lang];
    let title, items;
    if (regionKey) {
        const list = WARNINGS.regions[regionKey];
        if (!list || !list.length) return '';
        title = t.region(TRANSLATIONS[lang][`region_${regionKey}`]);
        items = [...list].sort((a, b) => LEVEL_ORDER(a.level) - LEVEL_ORDER(b.level))
            .map(w => `<li>${warningLevel(w.level, lang)} ${warningText(w, lang)}</li>`);
    } else {
        const groups = new Map();
        for (const key of REGION_ORDER) for (const w of WARNINGS.regions[key] || []) {
            const id = `${w.level}|${w.ru}`;
            if (!groups.has(id)) groups.set(id, { w, regions: [] });
            groups.get(id).regions.push(TRANSLATIONS[lang][`region_${key}`]);
        }
        if (!groups.size) return '';
        title = t.all;
        items = [...groups.values()].sort((a, b) => LEVEL_ORDER(a.w.level) - LEVEL_ORDER(b.w.level))
            .map(({ w, regions }) => `<li>${warningLevel(w.level, lang)} ${warningText(w, lang)} <span class="warning-regions">(${regions.join(', ')})</span></li>`);
    }
    const top = Math.min(...(regionKey ? WARNINGS.regions[regionKey] : Object.values(WARNINGS.regions).flat()).map(w => w.level || 400));
    const body = `<ul>${items.join('')}</ul>
      ${warningSource(lang).replace('</p>', ` <a href="${langUrl(lang, '/warnings')}">${t.more} →</a></p>`)}`;
    // The homepage lists every region, so it opens on demand and keeps the weather in view.
    const content = regionKey
        ? `<p class="warning-strip-title"><span aria-hidden="true">⚠</span> ${title}</p>
      ${body}`
        : `<details><summary class="warning-strip-title"><span aria-hidden="true">⚠</span> ${title} (${items.length})${top < 400 ? ` ${warningLevel(top, lang)}` : ''}</summary>
      ${body}</details>`;
    return `
  <aside class="warning-strip level-${top < 400 ? top : 'none'}" aria-label="${escAttr(title)}">
    <div class="warning-strip-inner">
      ${content}
    </div>
  </aside>
`;
}

const WARNINGS_PAGE_COPY = {
    EN: {
        meta: { title: 'Weather Warnings in Kyrgyzstan Today', description: 'Official Kyrgyzhydromet weather warnings for every region of Kyrgyzstan: fog, ice, wind, snow. Updated every morning, with the original wording.' },
        h1: 'Weather warnings in Kyrgyzstan', kicker: d => `As of ${d}`,
        intro: 'Official warnings from Kyrgyzhydromet, the national weather service, for each region: fog, icy roads, strong wind, heavy snow and other hazards. We update them every morning and show the original text (in Russian on this page, as the official warnings have no English version).',
        none: 'No warnings for this region this morning.', cities: 'Forecasts:',
        levels: 'Colours follow the Kyrgyzhydromet map. In rising order of danger: yellow, orange, red. Kyrgyzhydromet publishes avalanche danger separately; in an emergency, follow the <a href="https://www.mchs.gov.kg/" rel="noopener">Ministry of Emergency Situations</a>.',
        empty: 'Kyrgyzhydromet had no warnings for any region this morning.'
    },
    RU: {
        meta: { title: 'Штормовые предупреждения в Кыргызстане сегодня', description: 'Официальные штормовые предупреждения Кыргызгидромета по всем областям Кыргызстана: туман, гололедица, ветер, снег. Обновляется каждое утро.' },
        h1: 'Штормовые предупреждения в Кыргызстане', kicker: d => `На ${d}`,
        intro: 'Официальные предупреждения Кыргызгидромета об опасных явлениях погоды по областям: туман, гололедица, сильный ветер, снегопад и другие. Мы обновляем их каждое утро и публикуем без изменений.',
        none: 'Сегодня утром предупреждений для этой области нет.', cities: 'Прогноз:',
        levels: 'Цвета — как на карте Кыргызгидромета, по возрастанию опасности: жёлтый, оранжевый, красный. Лавинную опасность Кыргызгидромет публикует отдельно; в чрезвычайной ситуации следуйте указаниям <a href="https://www.mchs.gov.kg/" rel="noopener">МЧС</a>.',
        empty: 'Сегодня утром у Кыргызгидромета не было предупреждений ни для одной области.'
    },
    KG: {
        meta: { title: 'Кыргызстандагы бороон эскертүүлөрү бүгүн', description: 'Кыргызгидрометтин Кыргызстандын бардык облустары боюнча расмий бороон эскертүүлөрү: туман, тайгак, шамал, кар. Ар күнү эртең менен жаңыланат.' },
        h1: 'Кыргызстандагы бороон эскертүүлөрү', kicker: d => `${d} абалы боюнча`,
        intro: 'Кыргызгидрометтин облустар боюнча коркунучтуу аба ырайы кубулуштары тууралуу расмий эскертүүлөрү: туман, тайгак жол, катуу шамал, кар жана башкалар. Биз аларды ар күнү эртең менен жаңылап, өзгөртпөй жарыялайбыз.',
        none: 'Бүгүн эртең менен бул облус үчүн эскертүү жок.', cities: 'Божомол:',
        levels: 'Түстөр Кыргызгидрометтин картасындагыдай, коркунуч өсүү тартибинде: сары, кызгылт сары, кызыл. Көчкү коркунучу тууралуу маалыматты Кыргызгидромет өзүнчө жарыялайт; өзгөчө кырдаалда <a href="https://www.mchs.gov.kg/" rel="noopener">Өзгөчө кырдаалдар министрлигинин</a> көрсөтмөлөрүн аткарыңыз.',
        empty: 'Бүгүн эртең менен Кыргызгидрометте эч бир облус үчүн эскертүү болгон жок.'
    }
};

// /warnings: every region's warnings, the source and what the colours mean. Built
// from the /daily page's header and footer, like the tomorrow pages.
function renderWarningsPage(shell, lang) {
    const t = TRANSLATIONS[lang], copy = WARNINGS_PAGE_COPY[lang];
    const url = langUrl(lang, '/warnings');
    const regions = REGION_ORDER.map(key => {
        const list = (WARNINGS && WARNINGS.regions[key]) || [];
        const items = list.length
            ? `<ul class="warning-list">${[...list].sort((a, b) => LEVEL_ORDER(a.level) - LEVEL_ORDER(b.level)).map(w => `<li>${warningLevel(w.level, lang)} ${warningText(w, lang)}</li>`).join('')}</ul>`
            : `<p class="section-desc">${copy.none}</p>`;
        const cities = CITIES.filter(city => city.regionKey === key).map(city => `<a href="${langUrl(lang, `/${city.id}`)}">${cityDisplayName(lang, city)}</a>`).join(', ');
        return `<div class="warning-region"><h2>${t[`region_${key}`]}</h2>${items}<p class="warning-cities">${copy.cities} ${cities}</p></div>`;
    }).join('');
    const any = WARNINGS && Object.keys(WARNINGS.regions).length;
    const main = `<main>
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker">${copy.kicker(WARNINGS ? formatBriefingTime(WARNINGS.fetchedAt, lang) : dayMonth(lang, bishkekToday()))}</p>
      <h1>${copy.h1}</h1>
      <p>${copy.intro}</p>
    </div></section>
    <section class="section-wrapper tomorrow-section warnings-page">
      ${any ? '' : `<p class="section-desc">${copy.empty}</p>`}
      <div class="warning-regions-grid">${regions}</div>
      ${WARNINGS ? warningSource(lang) : ''}
      <p class="section-desc table-source">${copy.levels}</p>
    </section>
  </main>`;
    const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.nav_home, item: `https://pogoda.kg${langUrl(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: t.nav_warnings, item: `https://pogoda.kg${url}` }
    ] };
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, '/warnings')}" />`).join('')
        + '\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg/warnings" />';
    return withHeadMeta(shell, normaliseMeta(copy.meta, lang))
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">${alternates}`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/<link rel="alternate" hreflang="[^"]+" href="https:\/\/pogoda\.kg(?:\/ru|\/en)?\/daily"\s*\/>\n?/g, '')
        .replace(/<script type="module" src="[^"]*daily-briefing\.js\?v=\d+" defer><\/script>/, '<script type="module" src="/js/warnings.js?v=1" defer></script>')
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n</head>`)
        .replace(/(<div class="breadcrumbs-container"[^>]*>[\s\S]*?<span data-i18n=")nav_daily_briefing(">)[^<]*(<\/span>)/, `$1nav_warnings$2${t.nav_warnings}$3`)
        .replace(/<main>[\s\S]*<\/main>/, () => main);
}

// Free weather informer for other websites (audit, 90 days: "informer widget pitched
// to local media, hotels and tour operators"). /widget/<city> is a small page made to
// be framed; /informer builds the embed code. The code puts a plain "Pogoda.kg" link
// next to the iframe (a link inside the frame would not count for the host page).
const WIDGET_COPY = {
    EN: { range: (max, min) => `High ${max}° · Low ${min}°`, more: 'Forecast on Pogoda.kg →', title: name => `${name} weather — Pogoda.kg informer` },
    RU: { range: (max, min) => `Днём ${max}° · ночью ${min}°`, more: 'Прогноз на Pogoda.kg →', title: name => `Погода: ${name} — информер Pogoda.kg` },
    KG: { range: (max, min) => `Күндүз ${max}° · түнкүсүн ${min}°`, more: 'Божомол Pogoda.kg сайтында →', title: name => `Аба ырайы: ${name} — Pogoda.kg информери` }
};
function widgetCodes(lang) {
    const t = TRANSLATIONS[lang];
    const file = svg => ((svg || '').match(/\/assets\/animated\/([^"]+)\.svg/) || [])[1] || 'cloudy';
    return Object.fromEntries(Object.entries(WMO_WEATHER_CODES).map(([code, info]) => {
        const night = conditionInfo(Number(code), false);
        return [code, [file(info.svg), t[info.labelKey] || '', file(night.svg), t[night.labelKey] || '']];
    }));
}
function renderWidget(lang, city) {
    const copy = WIDGET_COPY[lang], name = cityDisplayName(lang, city);
    const place = hourlyToday(city.id);
    const day = FORECAST_SNAPSHOT && snapshotDay(FORECAST_SNAPSHOT.cities[city.id]);
    const now = place && place.now;
    const info = now ? conditionInfo(now.code, now.isDay === 1) : null;
    const icon = info ? ((info.svg.match(/\/assets\/animated\/[^"]+\.svg/) || [])[0] || '') : '';
    const cityUrl = `https://pogoda.kg${langUrl(lang, `/${city.id}`)}`;
    return `<!DOCTYPE html>
<html lang="${LANG_CODES[lang]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${copy.title(name)}</title>
<link rel="canonical" href="${cityUrl}">
<style>
*{box-sizing:border-box;margin:0}
html,body{height:100%;background:transparent}
body{font-family:-apple-system,"Segoe UI",Roboto,Inter,Arial,sans-serif}
.w{display:flex;flex-direction:column;justify-content:space-between;gap:6px;height:100%;min-height:120px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#1e3a5f,#0f172a);color:#fff;text-decoration:none;border:1px solid rgba(255,255,255,.12)}
.light .w{background:#fff;color:#0f172a;border-color:#e2e8f0}
.w-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:14px;font-weight:600}
.w-time{font-size:11px;font-weight:400;opacity:.7;white-space:nowrap}
.w-main{display:flex;align-items:center;gap:10px}
.w-icon{width:48px;height:48px;flex:0 0 48px}
.w-temp{font-size:34px;font-weight:700;line-height:1}
.w-side{display:flex;flex-direction:column;min-width:0;font-size:12px;line-height:1.35;opacity:.9}
.w-brand{font-size:11px;opacity:.75;text-align:right}
</style>
</head>
<body>
<a class="w" href="${cityUrl}" target="_blank" rel="noopener">
  <span class="w-top"><span>${name}</span><span class="w-time" id="wTime">${now ? `${now.time.slice(11, 16)} (UTC+6)` : ''}</span></span>
  <span class="w-main">
    <img class="w-icon" id="wIcon" src="${icon || '/assets/animated/cloudy.svg'}" width="48" height="48" alt="">
    <span class="w-temp" id="wTemp">${now ? `${plusTemp(now.temp)}°` : '—'}</span>
    <span class="w-side"><span id="wCond">${info ? TRANSLATIONS[lang][info.labelKey] || '' : ''}</span><span id="wRange">${day ? copy.range(plusTemp(day.max), plusTemp(day.min)) : ''}</span></span>
  </span>
  <span class="w-brand">${copy.more}</span>
</a>
<script>
(function () {
  if (/[?&]theme=light/.test(location.search)) document.documentElement.className = 'light';
  var codes = ${JSON.stringify(widgetCodes(lang))};
  var sign = function (v) { v = Math.round(v); return (v > 0 ? '+' : '') + v; };
  var range = function (max, min) { return ${JSON.stringify(copy.range('{max}', '{min}'))}.replace('{max}', max).replace('{min}', min); };
  function update() {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=Asia%2FBishkek')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var c = codes[d.current.weather_code] || codes[3], day = d.current.is_day === 1;
        document.getElementById('wTemp').textContent = sign(d.current.temperature_2m) + '°';
        document.getElementById('wIcon').src = '/assets/animated/' + (day ? c[0] : c[2]) + '.svg';
        document.getElementById('wCond').textContent = day ? c[1] : c[3];
        document.getElementById('wRange').textContent = range(sign(d.daily.temperature_2m_max[0]), sign(d.daily.temperature_2m_min[0]));
        document.getElementById('wTime').textContent = d.current.time.slice(11, 16) + ' (UTC+6)';
      })
      .catch(function () {});
  }
  update();
  setInterval(update, 15 * 60 * 1000);
})();
</script>
</body>
</html>
`;
}

const INFORMER_COPY = {
    EN: {
        meta: { title: 'Free Weather Widget for Your Website', description: 'Add the current weather for any city in Kyrgyzstan to your website: a free informer from Pogoda.kg with live temperature, conditions and today\'s high and low.' },
        kicker: 'Free, no registration', h1: 'Free weather widget for your website',
        intro: 'Show the current weather for a city in Kyrgyzstan on your website: temperature, conditions and today\'s high and low, updated every 15 minutes. Made for news sites, hotels, guest houses, tour operators and schools.',
        city: 'City', lang: 'Widget language', theme: 'Style', dark: 'Dark', light: 'Light', preview: 'Preview', code: 'Code to paste into your page', copy: 'Copy code', copied: 'Copied',
        termsTitle: 'Terms', terms: ['The widget is free, also on commercial websites.', 'Keep the “Pogoda.kg” link under the widget.', 'Forecast data: Open-Meteo weather models. The widget has no ads and sets no cookies.', 'Need another city or size? <a href="/contact">Write to us</a>.']
    },
    RU: {
        meta: { title: 'Бесплатный информер погоды для сайта', description: 'Добавьте погоду в любом городе Кыргызстана на свой сайт: бесплатный информер Pogoda.kg с температурой, явлениями и прогнозом на сегодня.' },
        kicker: 'Бесплатно, без регистрации', h1: 'Бесплатный информер погоды для сайта',
        intro: 'Покажите на своём сайте погоду в городе Кыргызстана: температуру, явления, максимум днём и минимум ночью, с обновлением каждые 15 минут. Подходит для новостных сайтов, гостиниц, гостевых домов, туроператоров и школ.',
        city: 'Город', lang: 'Язык информера', theme: 'Оформление', dark: 'Тёмное', light: 'Светлое', preview: 'Как будет выглядеть', code: 'Код для вставки на страницу', copy: 'Скопировать код', copied: 'Скопировано',
        termsTitle: 'Условия', terms: ['Информер бесплатный, в том числе для коммерческих сайтов.', 'Оставьте ссылку «Pogoda.kg» под информером.', 'Данные прогноза: погодные модели Open-Meteo. В информере нет рекламы и cookie.', 'Нужен другой город или размер? <a href="/contact">Напишите нам</a>.']
    },
    KG: {
        meta: { title: 'Сайт үчүн акысыз аба ырайы информери', description: 'Кыргызстандын каалаган шаарынын аба ырайын сайтыңызга кошуңуз: температура, аба ырайы жана бүгүнкү божомол менен Pogoda.kg акысыз информери.' },
        kicker: 'Акысыз, каттоосуз', h1: 'Сайт үчүн акысыз аба ырайы информери',
        intro: 'Сайтыңызда Кыргызстандын шаарындагы аба ырайын көрсөтүңүз: температура, аба ырайы, күндүзгү эң жогорку жана түнкү эң төмөнкү температура, ар 15 мүнөттө жаңыланат. Жаңылык сайттарына, мейманканаларга, конок үйлөрүнө, туроператорлорго жана мектептерге ылайыктуу.',
        city: 'Шаар', lang: 'Информердин тили', theme: 'Көрүнүшү', dark: 'Караңгы', light: 'Ачык', preview: 'Мындай көрүнөт', code: 'Баракка кое турган код', copy: 'Кодду көчүрүү', copied: 'Көчүрүлдү',
        termsTitle: 'Шарттар', terms: ['Информер акысыз, коммерциялык сайттарда да.', 'Информердин астындагы «Pogoda.kg» шилтемесин калтырыңыз.', 'Божомол маалыматы: Open-Meteo аба ырайы моделдери. Информерде жарнама жана cookie жок.', 'Башка шаар же өлчөм керекпи? <a href="/contact">Бизге жазыңыз</a>.']
    }
};
function renderInformerPage(shell, lang) {
    const t = TRANSLATIONS[lang], copy = INFORMER_COPY[lang];
    const url = langUrl(lang, '/informer');
    const options = CITIES.map(city => `<option value="${city.id}"${city.id === 'bishkek' ? ' selected' : ''} data-name-kg="${escAttr(cityDisplayName('KG', city))}" data-name-ru="${escAttr(cityDisplayName('RU', city))}" data-name-en="${escAttr(cityDisplayName('EN', city))}">${cityDisplayName(lang, city)}</option>`).join('');
    const langOptions = ['KG', 'RU', 'EN'].map(code => `<option value="${code}"${code === lang ? ' selected' : ''}>${code === 'KG' ? 'Кыргызча' : code === 'RU' ? 'Русский' : 'English'}</option>`).join('');
    const main = `<main>
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker">${copy.kicker}</p>
      <h1>${copy.h1}</h1>
      <p>${copy.intro}</p>
    </div></section>
    <section class="section-wrapper tomorrow-section informer-page" data-copied="${escAttr(copy.copied)}">
      <div class="informer-grid">
        <form class="informer-form" onsubmit="return false">
          <label>${copy.city}<select id="informerCity">${options}</select></label>
          <label>${copy.lang}<select id="informerLang">${langOptions}</select></label>
          <label>${copy.theme}<select id="informerTheme"><option value="dark">${copy.dark}</option><option value="light">${copy.light}</option></select></label>
        </form>
        <div class="informer-preview">
          <h2>${copy.preview}</h2>
          <iframe id="informerFrame" src="${langUrl(lang, '/widget/bishkek')}" width="300" height="140" title="${escAttr(WIDGET_COPY[lang].title(cityDisplayName(lang, CITIES.find(c => c.id === 'bishkek'))))}" loading="lazy"></iframe>
        </div>
      </div>
      <h2>${copy.code}</h2>
      <textarea id="informerCode" class="informer-code" rows="4" readonly spellcheck="false"></textarea>
      <button type="button" id="informerCopy" class="informer-copy">${copy.copy}</button>
      <h2>${copy.termsTitle}</h2>
      <ul class="informer-terms">${copy.terms.map(item => `<li>${item}</li>`).join('')}</ul>
    </section>
  </main>`;
    const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.nav_home, item: `https://pogoda.kg${langUrl(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: t.nav_informer, item: `https://pogoda.kg${url}` }
    ] };
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, '/informer')}" />`).join('')
        + '\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg/informer" />';
    return withHeadMeta(shell, normaliseMeta(copy.meta, lang))
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">${alternates}`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/<link rel="alternate" hreflang="[^"]+" href="https:\/\/pogoda\.kg(?:\/ru|\/en)?\/daily"\s*\/>\n?/g, '')
        .replace(/<script type="module" src="[^"]*daily-briefing\.js\?v=\d+" defer><\/script>/, '<script type="module" src="/js/informer.js?v=1" defer></script>')
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n</head>`)
        .replace(/(<div class="breadcrumbs-container"[^>]*>[\s\S]*?<span data-i18n=")nav_daily_briefing(">)[^<]*(<\/span>)/, `$1nav_informer$2${t.nav_informer}$3`)
        .replace(/<main>[\s\S]*<\/main>/, () => main);
}

// Cities on the pass roads link to /passes with today's weather on the nearest pass
// (audit: /passes had almost no internal links). Never says whether a road is open.
const CITY_PASSES = { naryn: ['dolon', 'tuz-bel'], toktogul: ['too-ashuu', 'ala-bel'], 'jalal-abad': ['ala-bel', 'too-ashuu'], osh: ['ala-bel', 'too-ashuu'], talas: ['otmok'] };
const CITY_PASSES_COPY = {
    EN: { title: 'Mountain passes on the way', roads: (name, list, n) => `Roads from ${name} cross the ${list} ${n > 1 ? 'passes' : 'pass'}.`, today: (pass, d) => `Today on ${pass}: high ${d.max}°, low ${d.min}°${d.snowCm ? `, ${d.snowCm} cm of snow` : ''}. The forecast is for the model grid cell around the pass, which lies lower, so the top is often colder.`, more: url => `See the 3-day forecast for all passes on the <a href="${url}">mountain passes page</a>.`, road: url => `Whether a road is open is confirmed only by the <a href="${url}" rel="noopener">Ministry of Transport</a>.` },
    RU: { title: 'Перевалы по дороге', roads: (name, list, n) => `Дороги из ${name} проходят через ${n > 1 ? 'перевалы' : 'перевал'} ${list}.`, today: (pass, d) => `Сегодня на перевале ${pass}: днём ${d.max}°, ночью ${d.min}°${d.snowCm ? `, снег ${String(d.snowCm).replace('.', ',')} см` : ''}. Прогноз дан для ячейки погодной модели, которая ниже самого перевала, поэтому наверху обычно холоднее.`, more: url => `Прогноз на 3 дня для всех перевалов — на странице <a href="${url}">«Горные перевалы»</a>.`, road: url => `Открыта ли дорога, подтверждает только <a href="${url}" rel="noopener">Министерство транспорта</a>.` },
    KG: { title: 'Жолдогу ашуулар', roads: (name, list) => `${name}: жакынкы ашуулар — ${list}.`, today: (pass, d) => `Бүгүн ${pass} ашуусунда: күндүз ${d.max}°, түнкүсүн ${d.min}°${d.snowCm ? `, кар ${String(d.snowCm).replace('.', ',')} см` : ''}. Божомол ашуунун тегерегиндеги модель торчосу үчүн берилген, ал ашуудан төмөн жатат, ошондуктан ашуунун үстү көбүнчө суугураак болот.`, more: url => `Бардык ашуулар үчүн 3 күндүк божомол — <a href="${url}">«Тоо ашуулары»</a> барагында.`, road: url => `Жолдун ачыктыгын <a href="${url}" rel="noopener">Транспорт министрлиги</a> гана ырастайт.` }
};
function cityPassesSection(lang, city) {
    const ids = CITY_PASSES[city.id];
    if (!ids) return '';
    const t = CITY_PASSES_COPY[lang];
    const passName = id => { const pass = KYRGYZSTAN_PASSES.find(p => p.id === id); return lang === 'EN' ? pass.en : lang === 'RU' ? pass.ru : pass.name; };
    const names = ids.map(passName);
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} ${{ EN: 'and', RU: 'и', KG: 'жана' }[lang]} ${names[names.length - 1]}` : names[0];
    const snapshot = FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.passes && FORECAST_SNAPSHOT.passes[ids[0]];
    const today = snapshot && snapshot.days.find(d => d.date === bishkekToday());
    const name = lang === 'RU' ? RU_GENITIVE[city.id] : cityDisplayName(lang, city);
    return `<section class="section-wrapper defer-render city-passes">
    <div class="section-header"><h2 class="section-title">${t.title}</h2></div>
    <p class="section-desc">${t.roads(name, list, names.length)} ${today ? t.today(names[0], today) : ''} ${t.more(langUrl(lang, '/passes'))} ${t.road(OFFICIAL_ROAD_STATUS_URL)}</p>
  </section>

  `;
}
const RU_GENITIVE = { naryn: 'Нарына', toktogul: 'Токтогула', 'jalal-abad': 'Джалал-Абада', osh: 'Оша', talas: 'Таласа' };

// Evergreen guides linked from the place pages they concern (audit: 30 articles
// sat 3 clicks deep with 4 inlinks each). By region, or by place id.
const PLACE_GUIDES = [
    { slug: 'issyk-kul-lake-weather-guide-swimming-season', regions: ['issykkul'] },
    { slug: 'issyk-kul-velvet-season-late-summer-guide', regions: ['issykkul'] },
    { slug: 'ala-archa-autumn-hiking-day-trip-bishkek', regions: ['chuy'] },
    { slug: 'arslanbob-walnut-harvest-season-begins', regions: ['jalalabad'] },
    { slug: 'song-kul-lake-alpine-season-closing-september', regions: ['naryn'] },
    { slug: 'kyrgyzstan-watermelon-melon-season-osh-heat', regions: ['osh'] },
    { slug: 'first-snow-watch-kyrgyzstan-high-passes-october', places: Object.keys(CITY_PASSES) },
    { slug: 'kyrgyzstan-summer-mountain-getaways-escape-the-heat', places: ['bishkek', 'osh', 'jalal-abad', 'batken', 'kyzyl-kiya', 'uzgen'] }
];
const PLACE_GUIDES_TITLE = { EN: 'Travel and weather guides', RU: 'Статьи о погоде и поездках', KG: 'Аба ырайы жана саякат боюнча макалалар' };
function placeGuidesSection(lang, city) {
    const guides = PLACE_GUIDES.filter(g => (g.regions || []).includes(city.regionKey) || (g.places || []).includes(city.id))
        .map(g => BLOG_POSTS.find(post => post.slug === g.slug)).filter(Boolean);
    if (!guides.length) return '';
    const items = guides.map(post => {
        const data = post.translations[lang] || post.translations.EN;
        return `<li><a href="${langUrl(lang, `/blog/${post.slug}`)}">${data.title}</a></li>`;
    }).join('');
    return `<section class="section-wrapper defer-render place-guides">
    <div class="section-header"><h2 class="section-title">${PLACE_GUIDES_TITLE[lang]}</h2></div>
    <ul class="place-guides-list">${items}</ul>
  </section>

  `;
}

// Region hubs: /region/<slug>, one per region (audit section 7). Each lists every
// place in the region with today's and tomorrow's forecast from the morning
// snapshot, compares the places' climate, and sits between Home and the place
// pages in the breadcrumbs.
const REGION_SLUGS = { chuy: 'chuy', issykkul: 'issyk-kul', naryn: 'naryn', talas: 'talas', jalalabad: 'jalal-abad', osh: 'osh', batken: 'batken' };
const REGION_KEY_BY_SLUG = Object.fromEntries(Object.entries(REGION_SLUGS).map(([key, slug]) => [slug, key]));
const regionPath = key => `/region/${REGION_SLUGS[key]}`;
const regionName = (lang, key) => TRANSLATIONS[lang][`region_${key}`];
// RU "в Чуйской области"; KG genitive "Чүй облусунун" (locative -нда, attributive -ндагы).
const REGION_RU_PREP = { chuy: 'в Чуйской области', issykkul: 'в Иссык-Кульской области', naryn: 'в Нарынской области', talas: 'в Таласской области', jalalabad: 'в Джалал-Абадской области', osh: 'в Ошской области', batken: 'в Баткенской области' };
const regionKgGen = key => regionName('KG', key).replace(/облусу$/, 'облусунун');
const regionKgAttr = key => regionName('KG', key).replace(/облусу$/, 'облусундагы');
const isVillage = city => city.kind === 'village' || city.kind === 'district';
const REGION_COPY = {
    EN: {
        meta: (key, n) => ({ title: `${regionName('EN', key)} Weather: All ${n} Places Today and Tomorrow`, description: `Today's and tomorrow's weather for every city, town and village in ${regionName('EN', key)}, Kyrgyzstan (${n} places), and how their climate differs: January nights and July days.` }),
        h1: key => `Weather in ${regionName('EN', key)}`,
        kicker: key => `${regionName('EN', key)}, Kyrgyzstan`,
        intro: (key, n, towns, villages) => `Forecasts for ${n} places in ${regionName('EN', key)}: ${towns} ${towns === 1 ? 'city' : 'cities and towns'}${villages ? ` and ${villages} ${villages === 1 ? 'village' : 'villages'}` : ''}.`,
        spread: (low, lowName, high, highName, deg) => ` They lie between ${low} (${lowName}) and ${high} (${highName}) above sea level${deg >= 2 ? `; the height difference alone makes the highest place about ${deg}°C colder on average` : ''}.`,
        tableTitle: key => `Today and tomorrow in ${regionName('EN', key)}`,
        cols: ['Place', 'Today', 'Tomorrow', 'Rain chance today'],
        note: time => `Morning forecast from Open-Meteo, issued ${time}. Open a place for its live, hourly and 7-day forecast.`,
        climateTitle: 'Climate: how the places compare',
        climateCols: ['Place', 'Elevation', 'January: night low', 'July: day high'],
        period: ps => (ps.length === 1 ? `Averages for ${ps[0]}.` : `Averages for ${ps.join(' or ')}, depending on the place.`),
        extremes: (warm, warmV, cold, coldV) => `The warmest summer days are in ${warm} (July highs ${warmV}°C), the coldest winter nights in ${cold} (January lows ${coldV}°C).`,
        source: 'Climate values come from the ERA5 reanalysis via Open-Meteo. They describe a model grid area rather than a single point, so in the mountains they can differ from a weather station.',
        more: 'More for this region', passes: 'Mountain passes: snow and wind forecast', warnings: 'Weather warnings', map: 'Weather map', daily: 'Daily briefing',
        others: 'Other regions', regions: 'Regions'
    },
    RU: {
        meta: (key, n) => key === 'issykkul'
            ? { title: 'Погода на Иссык-Куле: все города и сёла области', description: `Прогноз погоды на сегодня и завтра для всех ${n} населённых пунктов Иссык-Кульской области и климат каждого: январские ночи и июльские дни.` }
            : { title: `Погода ${REGION_RU_PREP[key]}: все города и сёла`, description: `Прогноз погоды на сегодня и завтра для всех населённых пунктов ${REGION_RU_PREP[key]} (${n}) и климат каждого: январские ночи и июльские дни.` },
        h1: key => key === 'issykkul' ? 'Погода на Иссык-Куле и в Иссык-Кульской области' : `Погода ${REGION_RU_PREP[key]}`,
        kicker: key => `${regionName('RU', key)}, Кыргызстан`,
        intro: (key, n, towns, villages) => `Прогноз для ${n} ${ruPlural(n, ['населённого пункта', 'населённых пунктов', 'населённых пунктов'])} ${REGION_RU_PREP[key]}: ${towns} ${ruPlural(towns, ['город', 'города', 'городов'])}${villages ? ` и ${villages} ${ruPlural(villages, ['село', 'села', 'сёл'])}` : ''}.`,
        spread: (low, lowName, high, highName, deg) => ` Они лежат на высоте от ${low} (${lowName}) до ${high} (${highName}) над уровнем моря${deg >= 2 ? `; уже из-за разницы высот в самом высоком из них в среднем примерно на ${deg}°C холоднее` : ''}.`,
        tableTitle: key => key === 'issykkul' ? 'Сегодня и завтра на Иссык-Куле' : `Сегодня и завтра ${REGION_RU_PREP[key]}`,
        cols: ['Населённый пункт', 'Сегодня', 'Завтра', 'Осадки сегодня'],
        note: time => `Утренний прогноз Open-Meteo, выпущен ${time}. Откройте населённый пункт, чтобы увидеть погоду сейчас, почасовой прогноз и прогноз на 7 дней.`,
        climateTitle: 'Климат: чем отличаются населённые пункты',
        climateCols: ['Населённый пункт', 'Высота', 'Январь: ночью', 'Июль: днём'],
        period: ps => (ps.length === 1 ? `Средние за ${ps[0]} годы.` : `Средние за ${ps.join(' или ')} годы, в зависимости от населённого пункта.`),
        extremes: (warm, warmV, cold, coldV) => `Самые тёплые летние дни — в ${warm} (в июле днём ${warmV}°C), самые холодные зимние ночи — в ${cold} (в январе ночью ${coldV}°C).`,
        source: 'Климатические значения взяты из реанализа ERA5 через Open-Meteo. Они описывают ячейку модели, а не одну точку, поэтому в горах могут отличаться от показаний метеостанции.',
        more: 'Ещё по области', passes: 'Перевалы: прогноз снега и ветра', warnings: 'Штормовые предупреждения', map: 'Карта погоды', daily: 'Ежедневная сводка',
        others: 'Другие области', regions: 'Области'
    },
    KG: {
        meta: (key, n) => ({ title: `${regionKgGen(key)} аба ырайы: бардык шаарлар жана айылдар`, description: `${regionKgAttr(key)} бардык ${n} жер үчүн бүгүнкү жана эртеңки аба ырайы жана ар биринин климаты: январдын түндөрү жана июлдун күндөрү.` }),
        h1: key => `${regionKgGen(key)} аба ырайы`,
        kicker: key => `${regionName('KG', key)}, Кыргызстан`,
        intro: (key, n, towns, villages) => `${regionKgAttr(key)} ${n} жер үчүн божомол: ${towns} шаар${villages ? ` жана ${villages} айыл` : ''}.`,
        spread: (low, lowName, high, highName, deg) => ` Алар деңиз деңгээлинен ${low} (${lowName}) менен ${high} (${highName}) бийиктиктин ортосунда жайгашкан${deg >= 2 ? `; бийиктиктин айырмасы эле эң бийик жерди орточо эсеп менен ${deg}°C суугураак кылат` : ''}.`,
        tableTitle: () => 'Бүгүн жана эртең',
        cols: ['Жер', 'Бүгүн', 'Эртең', 'Бүгүн жаан-чачын'],
        note: time => `Open-Meteo эртең мененки божомолу, ${time} чыгарылган. Азыркы аба ырайын, сааттык жана 7 күндүк божомолду көрүү үчүн жерди ачыңыз.`,
        climateTitle: 'Климат: жерлер бири-биринен кантип айырмаланат',
        climateCols: ['Жер', 'Бийиктик', 'Январь: түнкүсүн', 'Июль: күндүз'],
        period: ps => (ps.length === 1 ? `${ps[0]}-жылдардын орточо маанилери.` : `${ps.join(' же ')}-жылдардын орточо маанилери (жерге жараша).`),
        extremes: (warm, warmV, cold, coldV) => `Жайкы эң ысык күндөр: ${warm} (июлда күндүз ${warmV}°C); кышкы эң суук түндөр: ${cold} (январда түнкүсүн ${coldV}°C).`,
        source: 'Климаттык маанилер Open-Meteo аркылуу ERA5 реанализинен алынган. Алар бир чекитти эмес, моделдин торчосун сүрөттөйт, ошондуктан тоолордо метеостанциянын көрсөткүчүнөн айырмаланышы мүмкүн.',
        more: 'Облус боюнча дагы', passes: 'Ашуулар: кар жана шамал божомолу', warnings: 'Бороон эскертүүлөрү', map: 'Аба ырайы картасы', daily: 'Күндөлүк маалымат',
        others: 'Башка облустар', regions: 'Облустар'
    }
};

// Cities first (in config order), then towns and villages alphabetically.
function regionPlaces(lang, key) {
    const byName = (a, b) => cityDisplayName(lang, a).localeCompare(cityDisplayName(lang, b), LANG_CODES[lang]);
    const inRegion = LOCATIONS.filter(city => city.regionKey === key);
    return [...inRegion.filter(c => !c.kind), ...inRegion.filter(c => c.kind === 'town').sort(byName), ...inRegion.filter(isVillage).sort(byName)];
}

// "Home / Chuy Region / Kant" (and "/ Tomorrow" on tomorrow pages), visible and as BreadcrumbList.
function placeCrumbs(lang, city, ...extras) {
    const t = TRANSLATIONS[lang];
    const items = [
        { name: t.nav_home, path: '/' },
        { name: regionName(lang, city.regionKey), path: regionPath(city.regionKey) },
        { name: cityDisplayName(lang, city), path: `/${city.id}` },
        ...extras
    ];
    const schema = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: `https://pogoda.kg${langUrl(lang, item.path)}` })) };
    const sep = '\n    <span style="margin: 0 8px;">/</span>\n    ';
    const html = items.map((item, i) => {
        if (i === items.length - 1) return `<span aria-current="page">${item.name}</span>`;
        const label = i === 0 ? `<svg class="icon"><use href="#icon-house"></use></svg> <span data-i18n="nav_home">${item.name}</span>` : item.name;
        return `<a href="${langUrl(lang, item.path)}" style="color:var(--text-sub); text-decoration:none;">${label}</a>`;
    }).join(sep);
    return { schema, html };
}
const CRUMBS_STYLE = 'max-width:1320px; margin: 20px auto 0; padding: 0 40px; font-size: 14px; color: var(--text-sub);';

function renderRegionHub(shell, lang, key) {
    const t = TRANSLATIONS[lang], copy = REGION_COPY[lang];
    const places = regionPlaces(lang, key);
    const url = langUrl(lang, regionPath(key));
    const villages = places.filter(isVillage).length, towns = places.length - villages;
    const byHeight = [...places].sort((a, b) => elevationMetres(a) - elevationMetres(b));
    const low = byHeight[0], high = byHeight[byHeight.length - 1];
    const deg = Math.round((elevationMetres(high) - elevationMetres(low)) * 0.0065);
    const link = city => `<a href="${langUrl(lang, `/${city.id}`)}">${cityDisplayName(lang, city)}</a>`;
    let intro = copy.intro(key, places.length, towns, villages);
    if (places.length > 1) intro += copy.spread(localElevation(low.elevation, lang), link(low), localElevation(high.elevation, lang), link(high), deg);

    let table = '';
    if (FORECAST_SNAPSHOT) {
        const range = d => (d ? `${signedTemp(d.max, lang)}° / ${signedTemp(d.min, lang)}°` : '—');
        const rows = places.map(city => {
            const days = FORECAST_SNAPSHOT.cities[city.id] || [];
            const day = snapshotDay(days);
            if (!day) return '';
            const next = days[days.indexOf(day) + 1];
            const tomorrow = next && !city.kind ? `<a href="${langUrl(lang, `/${city.id}/tomorrow`)}">${range(next)}</a>` : range(next);
            return `<tr><th scope="row">${link(city)}</th><td>${range(day)}, ${conditionLabel(lang, day.code).toLowerCase()}</td><td>${tomorrow}</td><td>${day.precip ?? 0}%</td></tr>`;
        }).join('');
        if (rows) table = `<h2 class="section-title">${copy.tableTitle(key)}</h2>
      <div class="table-scroll"><table class="forecast-table region-table"><thead><tr>${copy.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="section-desc table-source">${copy.note(formatBriefingTime(FORECAST_SNAPSHOT.generatedAt, lang))}</p>`;
    }

    let climate = '';
    const withClimate = CLIMATE ? places.filter(city => CLIMATE.cities[city.id]) : [];
    if (withClimate.length) {
        const m = city => CLIMATE.cities[city.id].months;
        const rows = withClimate.map(city => `<tr><th scope="row">${link(city)}</th><td>${localElevation(city.elevation, lang)}</td><td>${signedTemp(m(city)[0].min, lang, 1)}°C</td><td>${signedTemp(m(city)[6].max, lang, 1)}°C</td></tr>`).join('');
        const warm = withClimate.reduce((a, b) => (m(b)[6].max > m(a)[6].max ? b : a));
        const cold = withClimate.reduce((a, b) => (m(b)[0].min < m(a)[0].min ? b : a));
        const where = city => (lang === 'RU' ? `<a href="${langUrl(lang, `/${city.id}`)}">${ruCity(city).prep}</a>` : link(city));
        const periods = [...new Set(withClimate.map(city => CLIMATE.cities[city.id].period || CLIMATE.period))].sort();
        const extremes = `<p class="section-desc">${copy.period(periods)}${withClimate.length > 1 ? ` ${copy.extremes(where(warm), signedTemp(m(warm)[6].max, lang, 1), where(cold), signedTemp(m(cold)[0].min, lang, 1))}` : ''}</p>`;
        climate = `<h2 class="section-title">${copy.climateTitle}</h2>
      ${extremes}
      <div class="table-scroll"><table class="forecast-table region-table"><thead><tr>${copy.climateCols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="section-desc table-source">${copy.source}</p>`;
    }

    const guides = PLACE_GUIDES.filter(g => (g.regions || []).includes(key) || (g.places || []).some(id => places.some(city => city.id === id)))
        .map(g => BLOG_POSTS.find(post => post.slug === g.slug)).filter(Boolean)
        .map(post => `<li><a href="${langUrl(lang, `/blog/${post.slug}`)}">${(post.translations[lang] || post.translations.EN).title}</a></li>`).join('');
    const hasPasses = places.some(city => CITY_PASSES[city.id]);
    const more = [
        hasPasses ? `<li><a href="${langUrl(lang, '/passes')}">${copy.passes}</a></li>` : '',
        `<li><a href="${langUrl(lang, '/warnings')}">${copy.warnings}</a></li>`,
        `<li><a href="${langUrl(lang, '/map')}">${copy.map}</a></li>`,
        `<li><a href="${langUrl(lang, '/daily')}">${copy.daily}</a></li>`
    ].join('');
    const others = REGION_ORDER.filter(other => other !== key).map(other => `<li><a href="${langUrl(lang, regionPath(other))}">${regionName(lang, other)}</a></li>`).join('');

    const main = `<main>
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker">${copy.kicker(key)}</p>
      <h1>${copy.h1(key)}</h1>
      <p>${intro}</p>
    </div></section>
    <section class="section-wrapper tomorrow-section region-section">
      ${table}
      ${climate}
      ${guides ? `<h2 class="section-title">${PLACE_GUIDES_TITLE[lang]}</h2><ul class="place-guides-list">${guides}</ul>` : ''}
      <h2 class="section-title">${copy.more}</h2>
      <ul class="place-guides-list">${more}</ul>
      <h2 class="section-title">${copy.others}</h2>
      <ul class="region-links">${others}</ul>
    </section>
  </main>`;
    const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.nav_home, item: `https://pogoda.kg${langUrl(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: regionName(lang, key), item: `https://pogoda.kg${url}` }
    ] };
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, regionPath(key))}" />`).join('')
        + `\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg${regionPath(key)}" />`;
    return withHeadMeta(shell, normaliseMeta(copy.meta(key, places.length), lang))
        .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '')
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">${alternates}`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/<script type="module" src="[^"]*daily-briefing\.js\?v=\d+" defer><\/script>/, '<script type="module" src="/js/warnings.js?v=1" defer></script>')
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n</head>`)
        .replace(/<div class="breadcrumbs-container"([^>]*)>[\s\S]*?<\/div>\n/, (m, attrs) => `<div class="breadcrumbs-container"${attrs}>
    <a href="${langUrl(lang, '/')}" style="color:var(--text-sub); text-decoration:none;"><svg class="icon"><use href="#icon-house"></use></svg> <span data-i18n="nav_home">${t.nav_home}</span></a>
    <span style="margin: 0 8px;">/</span>
    <span aria-current="page">${regionName(lang, key)}</span>
  </div>\n`)
        .replace(/<main>[\s\S]*<\/main>/, () => warningStrip(lang, key) + main);
}

// /bishkek/tomorrow etc. for the 17 cities, built from the /daily page's header and
// footer. tomorrow.js refreshes the blocks with live data (and with the right day
// when the page was built the day before).
function renderTomorrowPage(shell, lang, city) {
    const t = TRANSLATIONS[lang], copy = TOMORROW_COPY[lang];
    const today = bishkekToday(), date = TOMORROW_VIEW.addDays(today, 1);
    const days = (FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.cities[city.id]) || [];
    const day = days.find(d => d.date === date) || null;
    const todayDay = days.find(d => d.date === today);
    const data = snapshotHours(city.id, date);
    const name = cityDisplayName(lang, city), prep = ruCity(city).prep;
    const blocks = TOMORROW_VIEW.tomorrowBlocks({
        lang, t, place: { name, prep }, date, day, todayMax: todayDay ? todayDay.max : NaN,
        hours: data && data.hours, sun: data && data.sun,
        condition: (code, isDay) => { const info = conditionInfo(code, isDay); return { label: t[info.labelKey] || '', svg: lazyIcon(info.svg) }; },
        wind: kmh => windText(kmh, lang)
    });
    const url = langUrl(lang, `/${city.id}/tomorrow`);
    const head = cols => `<thead><tr>${cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>`;
    const others = CITIES.filter(other => other.id !== city.id).map(other => {
        const d = ((FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.cities[other.id]) || []).find(x => x.date === date);
        return `<li><a href="${langUrl(lang, `/${other.id}/tomorrow`)}">${cityDisplayName(lang, other)}</a>${d ? ` <span>${plusTemp(d.max)}° / ${plusTemp(d.min)}°</span>` : ''}</li>`;
    }).join('');
    const main = `<main id="tomorrowPage" data-city="${city.id}" data-lat="${city.lat}" data-lon="${city.lon}" data-name="${escAttr(name)}" data-prep="${escAttr(prep)}" data-date="${date}">
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker" id="tomorrowDate">${blocks.date}</p>
      <h1>${copy.h1(city)}</h1>
      <p id="tomorrowSummary">${blocks.summary}</p>
      <a class="hero-city-link" href="${langUrl(lang, `/${city.id}`)}">${copy.today(city)} →</a>${LONG_CITY_SET.has(city.id) && FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.long ? `
      <a class="hero-city-link" href="${langUrl(lang, `/${city.id}/14-days`)}">${LONG_COPY[lang].link} →</a>` : ''}
    </div></section>
    <section class="section-wrapper tomorrow-section">
      <h2 class="section-title">${t.tomorrow_parts_title}</h2>
      <div class="table-scroll"><table class="forecast-table tomorrow-table">${head(['', t.col_weather, t.col_temp, t.col_precip, t.col_wind])}<tbody id="tomorrowParts">${blocks.parts}</tbody></table></div>
      <h2 class="section-title">${t.tomorrow_hourly_title}</h2>
      <div class="table-scroll"><table class="forecast-table tomorrow-table">${head([t.col_time, t.col_weather, t.col_temp, t.col_precip, t.col_wind])}<tbody id="tomorrowHourly">${blocks.hourly}</tbody></table></div>
      <p class="section-desc table-source" id="tomorrowNote">${copy.note(formatBriefingTime(HOURLY ? HOURLY.generatedAt : FORECAST_SNAPSHOT.generatedAt, lang))}</p>
    </section>
    <section class="section-wrapper tomorrow-section">
      <h2 class="section-title">${t.tomorrow_other_title}</h2>
      <ul class="tomorrow-other">${others}</ul>
    </section>
  </main>`;
    const crumbs = placeCrumbs(lang, city, { name: t.tomorrow, path: `/${city.id}/tomorrow` });
    let out = withHeadMeta(shell, normaliseMeta(copy.meta(city), lang))
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '')
        .replace(/daily-briefing\.js\?v=\d+/, 'tomorrow.js?v=1')
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs.schema)}</script>\n</head>`)
        .replace(/<div class="breadcrumbs-container"([^>]*)>[\s\S]*?<\/div>\n/, (m, attrs) => `<div class="breadcrumbs-container"${attrs}>\n    ${crumbs.html}\n  </div>\n`)
        .replace(/<main>[\s\S]*<\/main>/, () => warningStrip(lang, city.regionKey) + main);
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, `/${city.id}/tomorrow`)}" />`).join('')
        + `\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg/${city.id}/tomorrow" />`;
    out = out.replace(/(<link rel="canonical" href="[^"]+">)/, `$1${alternates}`);
    if (city.image) {
        out = out.replace(/<meta property="og:image" content="[^"]+">/, `<meta property="og:image" content="https://pogoda.kg/${city.image}">`)
            .replace(/<meta name="twitter:image" content="[^"]+">/, `<meta name="twitter:image" content="https://pogoda.kg/${city.image}">`);
    }
    return out;
}

// /bishkek/14-days etc. for LONG_CITIES (long-view.js), built from the /daily page's
// header and footer like the tomorrow pages. long.js swaps in live data.
const LONG_COPY = {
    EN: {
        meta: city => ({ title: `${city.name} Weather: 14-Day Forecast`, description: `14-day weather forecast for ${city.name}, Kyrgyzstan: daytime highs and night lows, chance and amount of rain or snow and wind for two weeks, compared with the month's average.` }),
        h1: city => `${city.name} 14-day weather forecast`,
        crumb: '14 days', link: '14-day forecast',
        today: city => `Weather in ${city.name} today`,
        note: time => `Morning forecast from Open-Meteo, issued ${time}. The page loads the latest forecast when it opens.`,
        others: '14-day forecast for other cities'
    },
    RU: {
        meta: city => ({ title: `Погода в ${ruCity(city).prep} на 14 дней`, description: `Прогноз погоды в ${ruCity(city).prep} на 14 дней: температура днём и ночью, вероятность и количество осадков, ветер на две недели и сравнение с нормой месяца.` }),
        h1: city => `Погода в ${ruCity(city).prep} на 14 дней`,
        crumb: '14 дней', link: 'Погода на 14 дней',
        today: city => `Погода в ${ruCity(city).prep} сегодня`,
        note: time => `Утренний прогноз Open-Meteo, выпущен ${time}. При открытии страница загружает самый свежий прогноз.`,
        others: 'Прогноз на 14 дней в других городах'
    },
    KG: {
        meta: city => ({ title: `${city.nativeName}: 14 күндүк аба ырайы божомолу`, description: `${city.nativeName} үчүн 14 күндүк аба ырайы: күндүзгү жана түнкү температура, жаан-чачын ыктымалдыгы жана көлөмү, шамал жана айдын орточо көрсөткүчү менен салыштыруу.` }),
        h1: city => `${city.nativeName}: 14 күндүк аба ырайы`,
        crumb: '14 күн', link: '14 күндүк божомол',
        today: city => `${city.nativeName}: бүгүнкү аба ырайы`,
        note: time => `Open-Meteo эртең мененки божомолу, ${time} чыгарылган. Барак ачылганда эң акыркы божомол жүктөлөт.`,
        others: 'Башка шаарлар үчүн 14 күндүк божомол'
    }
};
const LONG_CITY_SET = new Set(LONG_VIEW.LONG_CITIES);

function renderLongPage(shell, lang, city) {
    const t = TRANSLATIONS[lang], copy = LONG_COPY[lang];
    const today = bishkekToday();
    const days = ((FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.long && FORECAST_SNAPSHOT.long[city.id]) || []).filter(d => d.date >= today);
    const month = days.length ? Number(days[0].date.slice(5, 7)) - 1 : null;
    const normals = CLIMATE && CLIMATE.cities[city.id];
    const normal = normals && month != null ? { month, max: normals.months[month].max, min: normals.months[month].min } : null;
    const name = cityDisplayName(lang, city), prep = ruCity(city).prep;
    const blocks = LONG_VIEW.longBlocks({
        lang, place: { name, prep }, days, normal, labels: { today: t.today, tomorrow: t.tomorrow },
        condition: code => { const info = conditionInfo(code, true); return { label: t[info.labelKey] || '', svg: lazyIcon(info.svg) }; },
        wind: kmh => windText(kmh, lang)
    });
    const url = langUrl(lang, `/${city.id}/14-days`);
    const cols = LONG_VIEW.longColumns(lang);
    const others = LONG_VIEW.LONG_CITIES.filter(id => id !== city.id).map(id => CITIES.find(c => c.id === id)).filter(Boolean)
        .map(other => `<li><a href="${langUrl(lang, `/${other.id}/14-days`)}">${cityDisplayName(lang, other)}</a></li>`).join('');
    const main = `<main id="longPage" data-city="${city.id}" data-lat="${city.lat}" data-lon="${city.lon}" data-name="${escAttr(name)}" data-prep="${escAttr(prep)}"${normal ? ` data-norm-month="${normal.month}" data-norm-max="${normal.max}" data-norm-min="${normal.min}"` : ''}>
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker">${regionName(lang, city.regionKey)}</p>
      <h1>${copy.h1(city)}</h1>
      <p id="longSummary">${blocks.summary}</p>
      <a class="hero-city-link" href="${langUrl(lang, `/${city.id}`)}">${copy.today(city)} →</a>
    </div></section>
    <section class="section-wrapper tomorrow-section long-section">
      <div class="table-scroll"><table class="forecast-table long-table"><thead><tr>${cols.map((c, i) => `<th scope="col"${i === 4 ? ' class="col-wind"' : ''}>${c}</th>`).join('')}</tr></thead><tbody id="longRows">${blocks.rows}</tbody></table></div>
      <p class="section-desc table-source" id="longNote">${FORECAST_SNAPSHOT ? copy.note(formatBriefingTime(FORECAST_SNAPSHOT.generatedAt, lang)) : ''}</p>
      <ul class="region-links"><li><a href="${langUrl(lang, `/${city.id}/tomorrow`)}">${t.tomorrow_link}</a></li><li><a href="${langUrl(lang, regionPath(city.regionKey))}">${regionName(lang, city.regionKey)}</a></li></ul>
    </section>
    <section class="section-wrapper tomorrow-section">
      <h2 class="section-title">${copy.others}</h2>
      <ul class="region-links">${others}</ul>
    </section>
  </main>`;
    const crumbs = placeCrumbs(lang, city, { name: copy.crumb, path: `/${city.id}/14-days` });
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, `/${city.id}/14-days`)}" />`).join('')
        + `\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg/${city.id}/14-days" />`;
    let out = withHeadMeta(shell, normaliseMeta(copy.meta(city), lang))
        .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '')
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">${alternates}`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/daily-briefing\.js\?v=\d+/, 'long.js?v=2')
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs.schema)}</script>\n</head>`)
        .replace(/<div class="breadcrumbs-container"([^>]*)>[\s\S]*?<\/div>\n/, (m, attrs) => `<div class="breadcrumbs-container"${attrs}>\n    ${crumbs.html}\n  </div>\n`)
        .replace(/<main>[\s\S]*<\/main>/, () => warningStrip(lang, city.regionKey) + main);
    if (city.image) {
        out = out.replace(/<meta property="og:image" content="[^"]+">/, `<meta property="og:image" content="https://pogoda.kg/${city.image}">`)
            .replace(/<meta name="twitter:image" content="[^"]+">/, `<meta name="twitter:image" content="https://pogoda.kg/${city.image}">`);
    }
    return out;
}

// Air quality for Bishkek and Osh (/bishkek/air-quality; audit, 90 days: "качество
// воздуха бишкек"). The CAMS model forecast from Open-Meteo, always labelled as a model
// estimate (user decision 2026-12-09), with a pointer to station measurements.
const AIR_CITY_SET = new Set(AIR_VIEW.AIR_CITIES);
const STATION_URL = { bishkek: 'https://aqicn.org/city/bishkek/', osh: 'https://aqicn.org/map/kyrgyzstan/' };
const bishkekHourIso = () => `${new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 13)}:00`;
function airHours(city) {
    const hours = (FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.air && FORECAST_SNAPSHOT.air[city.id]) || [];
    const from = bishkekHourIso();
    return hours.filter(h => h.time >= from);
}
const hasAirPage = city => AIR_CITY_SET.has(city.id) && airHours(city).some(h => h.aqi != null);
const AIR_PAGE_COPY = {
    EN: {
        meta: city => ({ title: `Air Quality in ${city.name} Today: PM2.5 Forecast`, description: `PM2.5, PM10 and the US AQI in ${city.name} for the next 48 hours from the CAMS model, what each AQI level means and why the air is worse in winter.` }),
        h1: city => `Air quality in ${city.name}`, kicker: 'CAMS model forecast', crumb: 'Air quality',
        link: band => `Air quality: ${band.toLowerCase()} (model)`,
        modelTitle: 'A model forecast, not a measurement',
        model: (city, url) => `These values come from the CAMS forecast (the EU's Copernicus service) via Open-Meteo. The model works out an average for a grid cell about 45 km across and cannot see the smoke of single districts, so in winter, in fog and calm weather, stations in ${city.name} often show values several times higher. For live station readings see <a href="${url}" rel="noopener">aqicn.org</a>.`,
        tableTitle: 'Next 48 hours', note: time => `Model run fetched ${time}; the page updates the values in your browser.`,
        bandsTitle: 'What the AQI levels mean', bandCols: ['US AQI', 'Level', 'What to do'],
        whyTitle: 'Why the air is worse in winter',
        why: city => `In winter, smoke from heating with coal and other solid fuel and exhaust from traffic stay near the ground. On frosty, windless days a temperature inversion forms over the valley: a warmer layer of air above holds the smoke down. That is why the dirtiest hours in ${city.name} are usually in the evening and at night, and why wind, rain and snow clear the air.`,
        pmTitle: 'What PM2.5 and the AQI are',
        pm: 'PM2.5 are particles of 2.5 micrometres or smaller. They get deep into the lungs, so they matter most for health. The US AQI (0–500) turns the concentration into six levels; the higher the number, the worse the air.',
        others: 'Air quality in another city', today: city => `Weather in ${city.name} today`
    },
    RU: {
        meta: city => ({ title: `Качество воздуха в ${ruCity(city).prep} сегодня: прогноз PM2.5`, description: `PM2.5, PM10 и индекс US AQI в ${ruCity(city).prep} на 48 часов по модели CAMS, что означают уровни индекса и почему зимой воздух хуже.` }),
        h1: city => `Качество воздуха в ${ruCity(city).prep}`, kicker: 'Прогноз модели CAMS', crumb: 'Качество воздуха',
        link: band => `Воздух: ${band.toLowerCase()} (модель)`,
        modelTitle: 'Это прогноз модели, а не измерения',
        model: (city, url) => `Значения взяты из прогноза модели CAMS (служба Copernicus Евросоюза) через Open-Meteo. Модель считает средний уровень для ячейки размером около 45 км и не видит дым отдельных районов, поэтому зимой, в туман и безветрие, станции в ${ruCity(city).prep} часто показывают значения в несколько раз выше. Текущие измерения станций — на <a href="${url}" rel="noopener">aqicn.org</a>.`,
        tableTitle: 'Ближайшие 48 часов', note: time => `Расчёт модели получен ${time}; на странице значения обновляются в браузере.`,
        bandsTitle: 'Что означают уровни индекса', bandCols: ['US AQI', 'Уровень', 'Что делать'],
        whyTitle: 'Почему зимой воздух хуже',
        why: city => `Зимой дым от отопления углём и другим твёрдым топливом и выхлопы машин остаются у земли. В морозные безветренные дни над долиной образуется температурная инверсия: тёплый слой воздуха сверху не даёт дыму подняться. Поэтому самые грязные часы в ${ruCity(city).prep} обычно вечером и ночью, а ветер, дождь и снег очищают воздух.`,
        pmTitle: 'Что такое PM2.5 и индекс AQI',
        pm: 'PM2.5 — частицы размером 2,5 микрометра и меньше. Они проникают глубоко в лёгкие, поэтому важнее всего для здоровья. Индекс US AQI (0–500) переводит концентрацию в шесть уровней: чем выше число, тем хуже воздух.',
        others: 'Качество воздуха в другом городе', today: city => `Погода в ${ruCity(city).prep} сегодня`
    },
    KG: {
        meta: city => ({ title: `${KG_CITY_LOC[city.id]} абанын сапаты: PM2.5 божомолу`, description: `${KG_CITY_LOC[city.id]} 48 саатка PM2.5, PM10 жана US AQI индекси CAMS модели боюнча, индекстин деңгээлдери эмнени билдирет жана кышында аба эмне үчүн начарлайт.` }),
        h1: city => `${KG_CITY_LOC[city.id]} абанын сапаты`, kicker: 'CAMS моделинин божомолу', crumb: 'Абанын сапаты',
        link: band => `Аба: ${band.toLowerCase()} (модель)`,
        modelTitle: 'Бул өлчөө эмес, моделдин божомолу',
        model: (city, url) => `Маанилер Open-Meteo аркылуу CAMS моделинин (Евробиримдиктин Copernicus кызматы) божомолунан алынды. Модель болжол менен 45 км өлчөмүндөгү уячанын орточо деңгээлин эсептейт жана айрым райондордун түтүнүн көрбөйт, ошондуктан кышында, туманда жана шамалсыз күндөрү ${KG_CITY_LOC[city.id]} станциялар бир нече эсе жогору маанилерди көрсөтүшү мүмкүн. Станциялардын учурдагы өлчөөлөрү — <a href="${url}" rel="noopener">aqicn.org</a> сайтында.`,
        tableTitle: 'Кийинки 48 саат', note: time => `Моделдин эсеби ${time} алынды; барактагы маанилер браузерде жаңыланат.`,
        bandsTitle: 'Индекстин деңгээлдери эмнени билдирет', bandCols: ['US AQI', 'Деңгээл', 'Эмне кылуу керек'],
        whyTitle: 'Кышында аба эмне үчүн начарлайт',
        why: city => `Кышында көмүр жана башка катуу отун менен жылытуудан чыккан түтүн жана унаалардын түтүнү жерге жакын калат. Аяздуу, шамалсыз күндөрү өрөөндүн үстүндө температуралык инверсия пайда болот: үстүндөгү жылуу аба катмары түтүндүн көтөрүлүшүнө жол бербейт. Ошондуктан ${KG_CITY_LOC[city.id]} аба көбүнчө кечинде жана түнкүсүн эң булганыч болот, ал эми шамал, жаан жана кар абаны тазалайт.`,
        pmTitle: 'PM2.5 жана AQI индекси деген эмне',
        pm: 'PM2.5 — өлчөмү 2,5 микрометр жана андан кичине бөлүкчөлөр. Алар өпкөгө терең кирет, ошондуктан ден соолук үчүн эң маанилүү. US AQI индекси (0–500) концентрацияны алты деңгээлге бөлөт: сан канчалык жогору болсо, аба ошончолук начар.',
        others: 'Башка шаардагы абанын сапаты', today: city => `${KG_CITY_LOC[city.id]} бүгүнкү аба ырайы`
    }
};
const AQI_RANGES = ['0–50', '51–100', '101–150', '151–200', '201–300', '301–500'];
function airTodayBand(city) {
    const today = bishkekToday();
    const hours = ((FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.air && FORECAST_SNAPSHOT.air[city.id]) || []).filter(h => h.time.startsWith(today) && h.aqi != null);
    return hours.length ? AIR_VIEW.aqiBand(Math.max(...hours.map(h => h.aqi))) : null;
}
function airLink(lang, city) {
    if (!hasAirPage(city)) return '';
    const band = airTodayBand(city);
    if (band == null) return '';
    return `<a class="hero-city-link hero-air-link" href="${langUrl(lang, `/${city.id}/air-quality`)}"><span class="aqi-dot aqi-${band}" aria-hidden="true"></span>${AIR_PAGE_COPY[lang].link(AIR_VIEW.AIR_COPY[lang].bands[band])} →</a>`;
}
function renderAirPage(shell, lang, city) {
    const t = TRANSLATIONS[lang], copy = AIR_PAGE_COPY[lang], air = AIR_VIEW.AIR_COPY[lang];
    const name = cityDisplayName(lang, city), prep = ruCity(city).prep;
    const blocks = AIR_VIEW.airBlocks({ lang, place: { name, prep }, hours: airHours(city) });
    const url = langUrl(lang, `/${city.id}/air-quality`);
    const cols = AIR_VIEW.airColumns(lang);
    const bandRows = air.bands.map((band, i) => `<tr><th scope="row"><span class="aqi-chip aqi-${i}">${AQI_RANGES[i]}</span></th><td>${band}</td><td>${air.advice[i]}</td></tr>`).join('');
    const others = AIR_VIEW.AIR_CITIES.filter(id => id !== city.id).map(id => CITIES.find(c => c.id === id)).filter(Boolean)
        .map(other => `<li><a href="${langUrl(lang, `/${other.id}/air-quality`)}">${cityDisplayName(lang, other)}</a></li>`).join('');
    const main = `<main id="airPage" data-city="${city.id}" data-lat="${city.lat}" data-lon="${city.lon}" data-name="${escAttr(name)}" data-prep="${escAttr(prep)}">
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker">${copy.kicker}</p>
      <h1>${copy.h1(city)}</h1>
      <p id="airSummary">${blocks.summary}</p>
      <a class="hero-city-link" href="${langUrl(lang, `/${city.id}`)}">${copy.today(city)} →</a>
    </div></section>
    <section class="section-wrapper tomorrow-section air-section">
      <div class="air-model-note"><h2>${copy.modelTitle}</h2><p>${copy.model(city, STATION_URL[city.id])}</p></div>
      <h2 class="section-title">${copy.tableTitle}</h2>
      <div class="table-scroll"><table class="forecast-table air-table"><thead><tr>${cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody id="airRows">${blocks.rows}</tbody></table></div>
      <p class="section-desc table-source" id="airNote">${FORECAST_SNAPSHOT ? copy.note(formatBriefingTime(FORECAST_SNAPSHOT.generatedAt, lang)) : ''}</p>
      <h2 class="section-title">${copy.bandsTitle}</h2>
      <div class="table-scroll"><table class="forecast-table air-bands"><thead><tr>${copy.bandCols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${bandRows}</tbody></table></div>
      <h2 class="section-title">${copy.whyTitle}</h2>
      <p class="section-desc">${copy.why(city)}</p>
      <h2 class="section-title">${copy.pmTitle}</h2>
      <p class="section-desc">${copy.pm}</p>
      <h2 class="section-title">${copy.others}</h2>
      <ul class="region-links">${others}<li><a href="${langUrl(lang, regionPath(city.regionKey))}">${regionName(lang, city.regionKey)}</a></li></ul>
    </section>
  </main>`;
    const crumbs = placeCrumbs(lang, city, { name: copy.crumb, path: `/${city.id}/air-quality` });
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, `/${city.id}/air-quality`)}" />`).join('')
        + `\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg/${city.id}/air-quality" />`;
    let out = withHeadMeta(shell, normaliseMeta(copy.meta(city), lang))
        .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '')
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">${alternates}`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/daily-briefing\.js\?v=\d+/, 'air.js?v=1')
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs.schema)}</script>\n</head>`)
        .replace(/<div class="breadcrumbs-container"([^>]*)>[\s\S]*?<\/div>\n/, (m, attrs) => `<div class="breadcrumbs-container"${attrs}>\n    ${crumbs.html}\n  </div>\n`)
        .replace(/<main>[\s\S]*<\/main>/, () => main);
    if (city.image) {
        out = out.replace(/<meta property="og:image" content="[^"]+">/, `<meta property="og:image" content="https://pogoda.kg/${city.image}">`)
            .replace(/<meta name="twitter:image" content="[^"]+">/, `<meta name="twitter:image" content="https://pogoda.kg/${city.image}">`);
    }
    return out;
}

// Climate by month for LONG_CITIES: /bishkek/climate (a 12-month table) and
// /bishkek/climate/january ... (audit: "погода в Бишкеке в январе" queries).
// Averages from climate-normals.json, day counts, records and year-to-year range
// from climate-months.json (scripts/build-climate-months.mjs).
const CLIMATE_MONTHS_PATH = path.join(SRC_DIR, 'data', 'climate-months.json');
const CLIMATE_MONTHS = fs.existsSync(CLIMATE_MONTHS_PATH) ? JSON.parse(fs.readFileSync(CLIMATE_MONTHS_PATH, 'utf8')) : null;
const MONTH_SLUGS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const DAYS_IN_MONTH = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const KG_MONTH_LOC = ['январда', 'февралда', 'мартта', 'апрелде', 'майда', 'июнда', 'июлда', 'августта', 'сентябрда', 'октябрда', 'ноябрда', 'декабрда'];
const KG_CITY_LOC = { bishkek: 'Бишкекте', osh: 'Ошто', 'jalal-abad': 'Жалал-Абадда', karakol: 'Караколдо', tokmok: 'Токмокто' };
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);
const hasClimatePages = city => LONG_CITY_SET.has(city.id) && !!(CLIMATE_MONTHS && CLIMATE_MONTHS.cities[city.id] && CLIMATE && CLIMATE.cities[city.id]);
const climatePath = (city, m) => `/${city.id}/climate${m == null ? '' : `/${MONTH_SLUGS[m]}`}`;
const monthLower = (lang, m) => (lang === 'EN' ? MONTH_NAMES.EN[m] : MONTH_NAMES[lang][m].toLowerCase());
const recordDate = (lang, iso) => (lang === 'KG' ? `${iso.slice(0, 4)}-ж., ${dayMonth(lang, iso)}` : `${dayMonth(lang, iso)} ${iso.slice(0, 4)}`);

const CLIMATE_PAGE_COPY = {
    EN: {
        crumb: 'Climate', link: 'Climate by month',
        indexMeta: (city, p) => ({ title: `${city.name} Climate by Month: Temperature and Rain`, description: `Month-by-month climate of ${city.name}, Kyrgyzstan: average highs and lows, precipitation, frost nights and hot days, from ten years of ERA5 data (${p}).` }),
        indexH1: city => `${city.name} climate by month`,
        indexIntro: (city, p, warm, warmV, cold, coldV, wet, wetMm) => `What each month is usually like in ${city.name}, from ten years of ERA5 reanalysis data (${p}). The warmest month is ${warm} (average high ${warmV}°C), the coldest ${cold} (average low ${coldV}°C), and the wettest ${wet} (${wetMm} mm).`,
        cols: ['Month', 'Day', 'Night', 'Precipitation', 'Days with 1 mm+', 'Frost nights'],
        monthMeta: (city, m, p) => ({ title: `${city.name} Weather in ${MONTH_NAMES.EN[m]}: Climate and Averages`, description: `What ${MONTH_NAMES.EN[m]} is like in ${city.name}: average high and low, rain and snow days, frost nights and the warmest and coldest values of ${p}, from ERA5 data.` }),
        monthH1: (city, m) => `${city.name} weather in ${MONTH_NAMES.EN[m]}: what to expect`,
        lead: (city, m, max, min, p) => `In ${MONTH_NAMES.EN[m]}, ${city.name} averages a daytime high of ${max}°C and a night low of ${min}°C (ERA5, ${p}).`,
        frost: (p, ice) => (p === 0 ? 'Frost is practically unknown in this month.' : `Nights fall below freezing on ${p}% of days${ice >= 5 ? `, and on ${ice}% the temperature stays below zero all day` : ''}.`),
        hot: p => `Afternoons reach +30°C or more on ${p}% of days.`,
        wet: (days, mm) => `Rain or snow of 1 mm or more falls on about ${days} ${days === 1 ? 'day' : 'days'} of the month, ${mm} mm in total on average.`,
        snow: days => `Snow falls on about ${days} ${days === 1 ? 'day' : 'days'}.`,
        records: (m, p, hi, hiDate, lo, loDate) => `In ${p} the highest ${MONTH_NAMES.EN[m]} temperature was ${hi}°C (${hiDate}) and the lowest ${lo}°C (${loDate}).`,
        years: (m, wy, wv, cy, cv) => `Years differ: the warmest ${MONTH_NAMES.EN[m]} was in ${wy} (average high ${wv}°C), the coldest in ${cy} (${cv}°C).`,
        around: (prev, pv, cur, cv, next, nv) => `Average daytime highs: ${prev} ${pv}°C, ${cur} ${cv}°C, ${next} ${nv}°C.`,
        factsTitle: m => `${MONTH_NAMES.EN[m]} in numbers`,
        labels: p => ['Average high', 'Average low', 'Precipitation', 'Days with 1 mm or more', 'Days with snow', 'Frost nights (below 0°C)', 'Days below 0°C all day', 'Days of +30°C or more', `Highest, ${p}`, `Lowest, ${p}`],
        daysUnit: n => `about ${n}`, mm: 'mm',
        otherTitle: m => `${MONTH_NAMES.EN[m]} in other cities`, otherCols: ['City', 'Day', 'Night', 'Precipitation'],
        archive: label => `How ${label} went: forecast vs actual, day by day`,
        long: '14-day forecast', today: city => `Weather in ${city.name} today`, all: 'All months', more: 'See also',
        source: p => `Averages and day counts come from the ERA5 reanalysis (Copernicus/ECMWF) via Open-Meteo for ${p}. They describe a model grid area, not a single weather station, so records can differ from station records.`
    },
    RU: {
        crumb: 'Климат', link: 'Климат по месяцам',
        indexMeta: (city, p) => ({ title: `Климат в ${ruCity(city).prep} по месяцам: температура и осадки`, description: `Погода в ${ruCity(city).prep} по месяцам: средняя температура днём и ночью, осадки, морозные ночи и жаркие дни по данным ERA5 за 10 лет (${p}).` }),
        indexH1: city => `Климат в ${ruCity(city).prep} по месяцам`,
        indexIntro: (city, p, warm, warmV, cold, coldV, wet, wetMm) => `Какая погода обычно бывает в ${ruCity(city).prep} в каждом месяце — по данным реанализа ERA5 за ${p} годы. Самый тёплый месяц — ${warm} (днём в среднем ${warmV}°C), самый холодный — ${cold} (ночью в среднем ${coldV}°C), больше всего осадков — в ${RU_MONTHS_PREP[MONTH_NAMES.RU.map(x => x.toLowerCase()).indexOf(wet)]} (${wetMm} мм).`,
        cols: ['Месяц', 'Днём', 'Ночью', 'Осадки', 'Дней с осадками 1 мм+', 'Морозных ночей'],
        monthMeta: (city, m, p) => ({ title: `Погода в ${ruCity(city).prep} в ${RU_MONTHS_PREP[m]}: климат и норма`, description: `Какая погода в ${ruCity(city).prep} в ${RU_MONTHS_PREP[m]}: средняя температура днём и ночью, дни с дождём и снегом, морозные ночи, самые тёплые и холодные значения за ${p} годы по данным ERA5.` }),
        monthH1: (city, m) => `Погода в ${ruCity(city).prep} в ${RU_MONTHS_PREP[m]}: чего ожидать`,
        lead: (city, m, max, min, p) => `В ${RU_MONTHS_PREP[m]} в ${ruCity(city).prep} днём в среднем ${max}°C, ночью ${min}°C (ERA5, ${p}).`,
        frost: (p, ice) => (p === 0 ? 'Морозов в этом месяце практически не бывает.' : `Ночью ниже нуля в ${p}% дней${ice >= 5 ? `, а в ${ice}% дней температура весь день держится ниже нуля` : ''}.`),
        hot: p => `Днём +30°C и выше — в ${p}% дней.`,
        wet: (days, mm) => `Дождь или снег от 1 мм выпадает примерно в ${days} ${ruPlural(days, ['день', 'дня', 'дней'])} месяца, в сумме в среднем ${mm} мм.`,
        snow: days => `Снег идёт примерно ${days} ${ruPlural(days, ['день', 'дня', 'дней'])} в месяц.`,
        records: (m, p, hi, hiDate, lo, loDate) => `За ${p} годы самая высокая температура в ${RU_MONTHS_PREP[m]} — ${hi}°C (${hiDate}), самая низкая — ${lo}°C (${loDate}).`,
        years: (m, wy, wv, cy, cv) => `Годы различаются: самый тёплый ${MONTH_NAMES.RU[m].toLowerCase()} был в ${wy} году (днём в среднем ${wv}°C), самый холодный — в ${cy} году (${cv}°C).`,
        around: (prev, pv, cur, cv, next, nv) => `Средняя дневная температура: ${prev} ${pv}°C, ${cur} ${cv}°C, ${next} ${nv}°C.`,
        factsTitle: m => `${MONTH_NAMES.RU[m]} в цифрах`,
        labels: p => ['Средний максимум', 'Средний минимум', 'Осадки', 'Дней с осадками от 1 мм', 'Дней со снегом', 'Морозных ночей (ниже 0°C)', 'Дней ниже 0°C весь день', 'Дней с +30°C и выше', `Максимум за ${p}`, `Минимум за ${p}`],
        daysUnit: n => `около ${n}`, mm: 'мм',
        otherTitle: m => `${MONTH_NAMES.RU[m]} в других городах`, otherCols: ['Город', 'Днём', 'Ночью', 'Осадки'],
        archive: label => `Как прошёл ${label}: прогноз и факт по дням`,
        long: 'Погода на 14 дней', today: city => `Погода в ${ruCity(city).prep} сегодня`, all: 'Все месяцы', more: 'Смотрите также',
        source: p => `Средние значения и число дней — по данным реанализа ERA5 (Copernicus/ECMWF) через Open-Meteo за ${p} годы. Они описывают ячейку модели, а не отдельную метеостанцию, поэтому рекорды могут отличаться от станционных.`
    },
    KG: {
        crumb: 'Климат', link: 'Айлар боюнча климат',
        indexMeta: (city, p) => ({ title: `${city.nativeName}: айлар боюнча климат, температура жана жаан-чачын`, description: `${city.nativeName} шаарынын айлар боюнча климаты: күндүзгү жана түнкү орточо температура, жаан-чачын, аяздуу түндөр жана ысык күндөр, ERA5 маалыматы боюнча 10 жыл (${p}).` }),
        indexH1: city => `${city.nativeName}: айлар боюнча климат`,
        indexIntro: (city, p, warm, warmV, cold, coldV, wet, wetMm) => `${KG_CITY_LOC[city.id]} ар бир айда адатта кандай аба ырайы болот — ${p}-жылдардагы ERA5 реанализинин маалыматы боюнча. Эң жылуу ай — ${warm} (күндүз орточо ${warmV}°C), эң суук ай — ${cold} (түнкүсүн орточо ${coldV}°C), эң көп жаан-чачын — ${wet} (${wetMm} мм).`,
        cols: ['Ай', 'Күндүз', 'Түнкүсүн', 'Жаан-чачын', '1 мм+ жаан-чачындуу күндөр', 'Аяздуу түндөр'],
        monthMeta: (city, m, p) => ({ title: `${KG_CITY_LOC[city.id]} ${KG_MONTH_LOC[m]} аба ырайы: климат жана норма`, description: `${KG_CITY_LOC[city.id]} ${KG_MONTH_LOC[m]} аба ырайы кандай: күндүзгү жана түнкү орточо температура, жаан жана кар жааган күндөр, аяздуу түндөр, ${p}-жылдардагы эң жылуу жана эң суук маанилер, ERA5 маалыматы боюнча.` }),
        monthH1: (city, m) => `${KG_CITY_LOC[city.id]} ${KG_MONTH_LOC[m]} аба ырайы: эмнени күтүү керек`,
        lead: (city, m, max, min, p) => `${capital(KG_MONTH_LOC[m])} ${KG_CITY_LOC[city.id]} күндүз орточо ${max}°C, түнкүсүн ${min}°C (ERA5, ${p}).`,
        frost: (p, ice) => (p === 0 ? 'Бул айда аяз дээрлик болбойт.' : `Күндөрдүн ${p}% түнкүсүн нөлдөн төмөн болот${ice >= 5 ? `, ал эми ${ice}% күндөрдө температура күнү бою нөлдөн төмөн турат` : ''}.`),
        hot: p => `Күндөрдүн ${p}% күндүз +30°C жана андан жогору болот.`,
        wet: (days, mm) => `1 мм жана андан көп жаан же кар айына болжол менен ${days} күн жаайт, бардыгы орточо ${mm} мм.`,
        snow: days => `Кар болжол менен ${days} күн жаайт.`,
        records: (m, p, hi, hiDate, lo, loDate) => `${p}-жылдары ${KG_MONTH_LOC[m]} эң жогорку температура ${hi}°C (${hiDate}), эң төмөнкүсү ${lo}°C (${loDate}) болгон.`,
        years: (m, wy, wv, cy, cv) => `Жылдар ар түрдүү: эң жылуу ${MONTH_NAMES.KG[m].toLowerCase()} ${wy}-жылы болгон (күндүз орточо ${wv}°C), эң суугу ${cy}-жылы (${cv}°C).`,
        around: (prev, pv, cur, cv, next, nv) => `Орточо күндүзгү температура: ${prev} ${pv}°C, ${cur} ${cv}°C, ${next} ${nv}°C.`,
        factsTitle: m => `${MONTH_NAMES.KG[m]} сандар менен`,
        labels: p => ['Орточо максимум', 'Орточо минимум', 'Жаан-чачын', '1 мм+ жаан-чачындуу күндөр', 'Кар жааган күндөр', 'Аяздуу түндөр (0°C төмөн)', 'Күнү бою 0°C төмөн күндөр', '+30°C жана андан жогору күндөр', `Эң жогорку, ${p}`, `Эң төмөнкү, ${p}`],
        daysUnit: n => `болжол менен ${n}`, mm: 'мм',
        otherTitle: m => `${MONTH_NAMES.KG[m]} башка шаарларда`, otherCols: ['Шаар', 'Күндүз', 'Түнкүсүн', 'Жаан-чачын'],
        archive: label => `${label}: божомол жана факт күн сайын`,
        long: '14 күндүк божомол', today: city => `${city.nativeName}: бүгүнкү аба ырайы`, all: 'Бардык айлар', more: 'Дагы караңыз',
        source: p => `Орточо маанилер жана күндөрдүн саны ${p}-жылдардагы ERA5 реанализинен (Copernicus/ECMWF) Open-Meteo аркылуу алынган. Алар бир метеостанцияны эмес, моделдин торчосун сүрөттөйт, ошондуктан рекорддор станциянын рекорддорунан айырмаланышы мүмкүн.`
    }
};

// Shared head/breadcrumb plumbing for the climate pages (daily.html shell, like /14-days).
function climateShell(shell, lang, city, meta, pagePath, crumbs, main) {
    const url = langUrl(lang, pagePath);
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, pagePath)}" />`).join('')
        + `\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg${pagePath}" />`;
    let out = withHeadMeta(shell, normaliseMeta(meta, lang))
        .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '')
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">${alternates}`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/<script type="module" src="[^"]*daily-briefing\.js\?v=\d+" defer><\/script>/, '<script type="module" src="/js/warnings.js?v=1" defer></script>')
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs.schema)}</script>\n</head>`)
        .replace(/<div class="breadcrumbs-container"([^>]*)>[\s\S]*?<\/div>\n/, (m, attrs) => `<div class="breadcrumbs-container"${attrs}>\n    ${crumbs.html}\n  </div>\n`)
        .replace(/<main>[\s\S]*<\/main>/, () => main);
    if (city.image) {
        out = out.replace(/<meta property="og:image" content="[^"]+">/, `<meta property="og:image" content="https://pogoda.kg/${city.image}">`)
            .replace(/<meta name="twitter:image" content="[^"]+">/, `<meta name="twitter:image" content="https://pogoda.kg/${city.image}">`);
    }
    return out;
}

function renderClimateIndex(shell, lang, city) {
    const copy = CLIMATE_PAGE_COPY[lang];
    const normals = CLIMATE.cities[city.id], stats = CLIMATE_MONTHS.cities[city.id], period = CLIMATE_MONTHS.period;
    const months = normals.months;
    const pick = better => months.reduce((best, m, i) => (better(m, months[best]) ? i : best), 0);
    const warm = pick((a, b) => a.max > b.max), cold = pick((a, b) => a.min < b.min), wet = pick((a, b) => a.precip > b.precip);
    const intro = copy.indexIntro(city, period, monthLower(lang, warm), signedTemp(months[warm].max, lang, 1), monthLower(lang, cold), signedTemp(months[cold].min, lang, 1), monthLower(lang, wet), Math.round(months[wet].precip));
    const days = (p, m) => Math.round((p / 100) * DAYS_IN_MONTH[m]);
    const rows = months.map((m, i) => `<tr><th scope="row"><a href="${langUrl(lang, climatePath(city, i))}">${MONTH_NAMES[lang][i]}</a></th><td>${signedTemp(m.max, lang, 1)}°C</td><td>${signedTemp(m.min, lang, 1)}°C</td><td>${Math.round(m.precip)} ${copy.mm}</td><td>${days(stats[i].wetPct, i)}</td><td>${days(stats[i].frostPct, i)}</td></tr>`).join('');
    const main = `<main>
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker">${regionName(lang, city.regionKey)}</p>
      <h1>${copy.indexH1(city)}</h1>
      <p>${intro}</p>
      <a class="hero-city-link" href="${langUrl(lang, `/${city.id}`)}">${copy.today(city)} →</a>
    </div></section>
    <section class="section-wrapper tomorrow-section climate-page">
      <div class="table-scroll"><table class="forecast-table climate-months-table"><thead><tr>${copy.cols.map((c, i) => `<th scope="col"${i >= 4 ? ' class="col-extra"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${rows.replace(/<td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g, '<td class="col-extra">$1</td><td class="col-extra">$2</td></tr>')}</tbody></table></div>
      <p class="section-desc table-source">${copy.source(period)}</p>
      <h2 class="section-title">${copy.more}</h2>
      <ul class="region-links"><li><a href="${langUrl(lang, `/${city.id}/14-days`)}">${copy.long}</a></li><li><a href="${langUrl(lang, regionPath(city.regionKey))}">${regionName(lang, city.regionKey)}</a></li></ul>
    </section>
  </main>`;
    const crumbs = placeCrumbs(lang, city, { name: copy.crumb, path: climatePath(city) });
    return climateShell(shell, lang, city, copy.indexMeta(city, period), climatePath(city), crumbs, warningStrip(lang, city.regionKey) + main);
}

function renderClimateMonth(shell, lang, city, m) {
    const copy = CLIMATE_PAGE_COPY[lang];
    const n = CLIMATE.cities[city.id].months[m], s = CLIMATE_MONTHS.cities[city.id][m], period = CLIMATE_MONTHS.period;
    const t1 = v => signedTemp(v, lang, 1);
    const days = p => Math.round((p / 100) * DAYS_IN_MONTH[m]);
    const lead = [copy.lead(city, m, t1(n.max), t1(n.min), period), copy.frost(s.frostPct, s.icePct)];
    if (s.hotPct >= 3) lead.push(copy.hot(s.hotPct));
    lead.push(copy.wet(days(s.wetPct), Math.round(n.precip)));
    if (days(s.snowPct) >= 1) lead.push(copy.snow(days(s.snowPct)));
    const prev = (m + 11) % 12, next = (m + 1) % 12;
    const months = CLIMATE.cities[city.id].months;
    const facts = copy.labels(period);
    const values = [`${t1(n.max)}°C`, `${t1(n.min)}°C`, `${Math.round(n.precip)} ${copy.mm}`, copy.daysUnit(days(s.wetPct)), copy.daysUnit(days(s.snowPct)), copy.daysUnit(days(s.frostPct)), copy.daysUnit(days(s.icePct)), copy.daysUnit(days(s.hotPct)),
        `${t1(s.recMax[0])}°C <span class="archive-note">${recordDate(lang, s.recMax[1])}</span>`, `${t1(s.recMin[0])}°C <span class="archive-note">${recordDate(lang, s.recMin[1])}</span>`];
    const factRows = facts.map((label, i) => ({ label, value: values[i], i }))
        .filter(({ i }) => !((i === 4 && days(s.snowPct) < 1) || (i === 5 && days(s.frostPct) < 1) || (i === 6 && days(s.icePct) < 1) || (i === 7 && days(s.hotPct) < 1)))
        .map(({ label, value }) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join('');
    const others = LONG_VIEW.LONG_CITIES.map(id => CITIES.find(c => c.id === id)).filter(c => c && hasClimatePages(c)).map(other => {
        const o = CLIMATE.cities[other.id].months[m];
        const nameCell = other.id === city.id ? `<strong>${cityDisplayName(lang, other)}</strong>` : `<a href="${langUrl(lang, climatePath(other, m))}">${cityDisplayName(lang, other)}</a>`;
        return `<tr><th scope="row">${nameCell}</th><td>${t1(o.max)}°C</td><td>${t1(o.min)}°C</td><td>${Math.round(o.precip)} ${copy.mm}</td></tr>`;
    }).join('');
    const archiveMonth = ARCHIVE_MONTHS.filter(month => monthIndex(month) === m).pop();
    const more = [
        archiveMonth ? `<li><a href="${langUrl(lang, `/daily/${archiveMonth}`)}">${copy.archive(lang === 'EN' ? ARCHIVE_COPY.EN.monthName(archiveMonth) : ARCHIVE_COPY[lang].monthName(archiveMonth).toLowerCase())}</a></li>` : '',
        `<li><a href="${langUrl(lang, `/${city.id}/14-days`)}">${copy.long}</a></li>`,
        `<li><a href="${langUrl(lang, `/${city.id}`)}">${copy.today(city)}</a></li>`
    ].join('');
    const chips = MONTH_NAMES[lang].map((name, i) => (i === m ? `<li><span aria-current="page">${name}</span></li>` : `<li><a href="${langUrl(lang, climatePath(city, i))}">${name}</a></li>`)).join('');
    const main = `<main>
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker">${regionName(lang, city.regionKey)}</p>
      <h1>${copy.monthH1(city, m)}</h1>
      <p>${lead.join(' ')}</p>
    </div></section>
    <section class="section-wrapper tomorrow-section climate-page">
      <h2 class="section-title">${copy.factsTitle(m)}</h2>
      <div class="table-scroll"><table class="forecast-table climate-facts-table"><tbody>${factRows}</tbody></table></div>
      <p class="section-desc">${copy.records(m, period, t1(s.recMax[0]), recordDate(lang, s.recMax[1]), t1(s.recMin[0]), recordDate(lang, s.recMin[1]))} ${copy.years(m, s.warmYear[0], t1(s.warmYear[1]), s.coldYear[0], t1(s.coldYear[1]))} ${copy.around(monthLower(lang, prev), t1(months[prev].max), monthLower(lang, m), t1(n.max), monthLower(lang, next), t1(months[next].max))}</p>
      <h2 class="section-title">${copy.otherTitle(m)}</h2>
      <div class="table-scroll"><table class="forecast-table"><thead><tr>${copy.otherCols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${others}</tbody></table></div>
      <h2 class="section-title">${copy.more}</h2>
      <ul class="place-guides-list">${more}</ul>
      <h2 class="section-title">${copy.all}</h2>
      <ul class="region-links month-links">${chips}</ul>
      <p class="section-desc table-source">${copy.source(period)}</p>
    </section>
  </main>`;
    const crumbs = placeCrumbs(lang, city, { name: copy.crumb, path: climatePath(city) }, { name: MONTH_NAMES[lang][m], path: climatePath(city, m) });
    return climateShell(shell, lang, city, copy.monthMeta(city, m, period), climatePath(city, m), crumbs, main);
}

// Russian noun form for a count: 1 село, 2–4 села, 5+ сёл (11–14 take the last form).
const ruPlural = (n, [one, few, many]) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
const DAILY_TABLE_COPY = {
    EN: { title: `All ${CITIES.length + TOWNS.length} cities and towns and ${VILLAGES.length} villages: today and tomorrow`, cols: ['Place', 'Region', 'Today', 'Tomorrow', 'Rain chance today'], recent: 'Recent daily forecasts' },
    RU: { title: `Все ${CITIES.length + TOWNS.length} ${ruPlural(CITIES.length + TOWNS.length, ['город', 'города', 'городов'])} и ${VILLAGES.length} ${ruPlural(VILLAGES.length, ['село', 'села', 'сёл'])}: сегодня и завтра`, cols: ['Населённый пункт', 'Область', 'Сегодня', 'Завтра', 'Осадки сегодня'], recent: 'Последние ежедневные прогнозы' },
    KG: { title: `${CITIES.length + TOWNS.length} шаар жана ${VILLAGES.length} айыл: бүгүн жана эртең`, cols: ['Жер', 'Облус', 'Бүгүн', 'Эртең', 'Бүгүн жаан-чачын'], recent: 'Акыркы күнүмдүк божомолдор' }
};

// /daily: a table of every city and village from the morning snapshot, and links to the latest daily posts.
function renderDailyExtras(lang) {
    const t = DAILY_TABLE_COPY[lang];
    let table = '';
    if (FORECAST_SNAPSHOT) {
        const rows = LOCATIONS.map(city => {
            const days = FORECAST_SNAPSHOT.cities[city.id] || [];
            const day = snapshotDay(days);
            if (!day) return '';
            const next = days[days.indexOf(day) + 1];
            const range = d => d ? `${signedTemp(d.max, lang)}° / ${signedTemp(d.min, lang)}°` : '—';
            // The 17 cities' "tomorrow" values link to their tomorrow page.
            const tomorrow = next && !city.kind ? `<a href="${langUrl(lang, `/${city.id}/tomorrow`)}">${range(next)}</a>` : range(next);
            return `<tr><th scope="row"><a href="${langUrl(lang, `/${city.id}`)}">${cityDisplayName(lang, city)}</a></th><td class="col-region"><a href="${langUrl(lang, regionPath(city.regionKey))}">${TRANSLATIONS[lang][`region_${city.regionKey}`]}</a></td><td>${range(day)}, ${conditionLabel(lang, day.code).toLowerCase()}</td><td>${tomorrow}</td><td>${day.precip ?? 0}%</td></tr>`;
        }).join('');
        if (rows) table = `<h2 class="section-title">${t.title}</h2><div class="table-scroll"><table class="forecast-table"><thead><tr>${t.cols.map((c, i) => `<th scope="col"${i === 1 ? ' class="col-region"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    const recent = DAILY_SLUGS.slice(-7).reverse().map(slug => {
        const date = slug.match(DAILY_POST_RE)[1];
        return `<li><a href="${langUrl(lang, `/blog/${slug}`)}">${dayMonth(lang, date)} ${date.slice(0, 4)}</a></li>`;
    }).join('');
    if (recent) table += `<h2 class="section-title">${t.recent}</h2><ul class="recent-daily-list">${recent}</ul>`;
    const months = ARCHIVE_MONTHS.slice().reverse().map(month => `<li><a href="${langUrl(lang, `/daily/${month}`)}">${ARCHIVE_COPY[lang].monthName(month)}</a></li>`).join('');
    return `${table}${months ? `<h2 class="section-title">${ARCHIVE_COPY[lang].listTitle}</h2><p class="section-desc">${ARCHIVE_COPY[lang].listDesc}</p><ul class="recent-daily-list daily-archive-months">${months}</ul>` : ''}`;
}

// /daily/YYYY-MM: the forecast published each day of the month next to the ERA5
// reanalysis of the finished day, for the 17 cities, each day linked to its daily post
// (src/data/daily-archive, scripts/update-daily-archive.mjs).
const ARCHIVE_DIR = path.join(SRC_DIR, 'data', 'daily-archive');
const DAILY_ARCHIVE = fs.existsSync(ARCHIVE_DIR)
    ? Object.fromEntries(fs.readdirSync(ARCHIVE_DIR).filter(f => /^\d{4}-\d{2}\.json$/.test(f)).map(f => {
        const data = JSON.parse(fs.readFileSync(path.join(ARCHIVE_DIR, f), 'utf8'));
        return [data.month, data.days];
    }))
    : {};
const ARCHIVE_MONTHS = Object.keys(DAILY_ARCHIVE).sort();
const RU_MONTHS_PREP = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const monthIndex = month => Number(month.slice(5)) - 1;
const ARCHIVE_COPY = {
    EN: {
        monthName: m => `${MONTH_NAMES.EN[monthIndex(m)]} ${m.slice(0, 4)}`,
        listTitle: 'Daily forecasts by month: forecast vs actual',
        listDesc: 'Every day’s forecast for the 17 cities, kept next to what the day actually brought.',
        meta: m => ({ title: `Kyrgyzstan Weather ${MONTH_NAMES.EN[monthIndex(m)]} ${m.slice(0, 4)}: Forecast vs Actual`, description: `Day-by-day weather in 17 Kyrgyzstan cities in ${MONTH_NAMES.EN[monthIndex(m)]} ${m.slice(0, 4)}: the forecast Pogoda.kg published each day next to the actual highs, lows and precipitation.` }),
        h1: m => `Kyrgyzstan weather in ${MONTH_NAMES.EN[monthIndex(m)]} ${m.slice(0, 4)}: forecast vs actual by day`,
        intro: 'Every day Pogoda.kg publishes a forecast for 17 cities. This page keeps each day’s forecast next to the actual values: the daytime high, the night low, precipitation and the sky.',
        method: 'The actual values come from ERA5, the Copernicus/ECMWF reanalysis (via Open-Meteo), which reconstructs past weather from weather-station, satellite and other observations. They arrive about five days after the day and describe a grid area of about 9 km, so in the mountains they can differ from a single weather station.',
        cols: ['City', 'Forecast', 'Actual', 'High: miss'],
        rain: p => `rain chance ${p}%`, mm: v => `${v}\u00a0mm`,
        pending: 'actual values appear about 5 days later',
        summaryTitle: 'The month in numbers',
        warmest: (c, v, d) => `Warmest day: ${c}, ${v}°, ${d}.`,
        coldest: (c, v, d) => `Coldest night: ${c}, ${v}°, ${d}.`,
        wettest: (c, v, d) => `Most precipitation in a day: ${c}, ${v}\u00a0mm, ${d}.`,
        accuracy: (p, mae, n) => `Forecast accuracy: the forecast daytime high was within 2° of the reanalysis for ${p}% of ${n} city-days; the average miss was ${mae}°.`,
        days: (n, k) => `${n} ${n === 1 ? 'day' : 'days'} recorded${k < n ? `; actual values so far for ${k} ${k === 1 ? 'day' : 'days'}, and the figures below cover only those` : ''}.`,
        daysTitle: 'Day by day',
        dayBrief: (fc, ac) => `Bishkek: forecast ${fc}${ac ? `, actual ${ac}` : ''}`,
        prev: 'Previous month', next: 'Next month', back: 'Today’s weather briefing', cities: '7-day forecast by city', post: 'Forecast post for this day →'
    },
    RU: {
        monthName: m => `${MONTH_NAMES.RU[monthIndex(m)]} ${m.slice(0, 4)}`,
        listTitle: 'Прогнозы по месяцам: прогноз и факт',
        listDesc: 'Прогноз на каждый день для 17 городов рядом с тем, какой погода оказалась на самом деле.',
        meta: m => ({ title: `Погода в Кыргызстане в ${RU_MONTHS_PREP[monthIndex(m)]} ${m.slice(0, 4)}: прогноз и факт`, description: `Погода по дням в 17 городах Кыргызстана в ${RU_MONTHS_PREP[monthIndex(m)]} ${m.slice(0, 4)} года: прогноз Pogoda.kg на каждый день рядом с фактическими температурами и осадками.` }),
        h1: m => `Погода в Кыргызстане в ${RU_MONTHS_PREP[monthIndex(m)]} ${m.slice(0, 4)}: прогноз и факт по дням`,
        intro: 'Каждый день Pogoda.kg публикует прогноз для 17 городов. Здесь прогноз на каждый день месяца стоит рядом с фактическими значениями: дневной максимум, ночной минимум, осадки и облачность.',
        method: 'Фактические значения взяты из реанализа ERA5 (Copernicus/ECMWF, через Open-Meteo), который восстанавливает прошедшую погоду по данным метеостанций, спутников и других наблюдений. Они появляются примерно через пять дней и относятся к ячейке сетки около 9 км, поэтому в горах могут отличаться от показаний отдельной метеостанции.',
        cols: ['Город', 'Прогноз', 'Факт', 'Макс.: ошибка'],
        rain: p => `осадки ${p}%`, mm: v => `${String(v).replace('.', ',')}\u00a0мм`,
        pending: 'факт появится примерно через 5 дней',
        summaryTitle: 'Месяц в цифрах',
        warmest: (c, v, d) => `Самый тёплый день: ${c}, ${v}°, ${d}.`,
        coldest: (c, v, d) => `Самая холодная ночь: ${c}, ${v}°, ${d}.`,
        wettest: (c, v, d) => `Больше всего осадков за день: ${c}, ${v}\u00a0мм, ${d}.`,
        accuracy: (p, mae, n) => `Точность прогноза: прогноз дневного максимума отличался от реанализа не больше чем на 2° в ${p}% из ${n} случаев (город × день); средняя ошибка ${mae}°.`,
        days: (n, k) => `Записано дней: ${n}${k < n ? `; фактические значения пока есть за ${k} ${ruPlural(k, ['день', 'дня', 'дней'])}, и цифры ниже только по ним` : ''}.`,
        daysTitle: 'По дням',
        dayBrief: (fc, ac) => `Бишкек: прогноз ${fc}${ac ? `, факт ${ac}` : ''}`,
        prev: 'Предыдущий месяц', next: 'Следующий месяц', back: 'Сводка погоды на сегодня', cities: 'Прогноз на 7 дней по городам', post: 'Пост с прогнозом на этот день →'
    },
    KG: {
        monthName: m => `${m.slice(0, 4)}-жыл, ${KG_MONTHS[monthIndex(m)]}`,
        listTitle: 'Айлар боюнча божомолдор: божомол жана факт',
        listDesc: '17 шаар үчүн ар бир күндүн божомолу жана аба ырайы чындыгында кандай болгону.',
        meta: m => ({ title: `Кыргызстандагы аба ырайы — ${m.slice(0, 4)}-жыл, ${KG_MONTHS[monthIndex(m)]}: божомол жана факт`, description: `Кыргызстандын 17 шаарындагы аба ырайы күн сайын, ${m.slice(0, 4)}-жыл, ${KG_MONTHS[monthIndex(m)]}: Pogoda.kg ар күнү жарыялаган божомол жана чыныгы температура, жаан-чачын.` }),
        h1: m => `Кыргызстандагы аба ырайы — ${m.slice(0, 4)}-жыл, ${KG_MONTHS[monthIndex(m)]}: күн сайын божомол жана факт`,
        intro: 'Pogoda.kg ар күнү 17 шаар үчүн божомол жарыялайт. Бул бетте айдын ар бир күнүнүн божомолу чыныгы маанилер менен катар турат: күндүзгү эң жогорку жана түнкү эң төмөнкү температура, жаан-чачын жана асман.',
        method: 'Чыныгы маанилер ERA5 реанализинен алынат (Copernicus/ECMWF, Open-Meteo аркылуу): ал өткөн аба ырайын метеостанциялардын, спутниктердин жана башка байкоолордун маалыматы боюнча калыбына келтирет. Алар болжол менен беш күндөн кийин чыгат жана 9 км чамасындагы тор аянтына тиешелүү, ошондуктан тоолордо айрым метеостанциянын көрсөткүчүнөн айырмаланышы мүмкүн.',
        cols: ['Шаар', 'Божомол', 'Факт', 'Макс.: ката'],
        rain: p => `жаан-чачын ${p}%`, mm: v => `${String(v).replace('.', ',')}\u00a0мм`,
        pending: 'факт болжол менен 5 күндөн кийин чыгат',
        summaryTitle: 'Ай сандар менен',
        warmest: (c, v, d) => `Эң жылуу күн: ${c}, ${v}°, ${d}.`,
        coldest: (c, v, d) => `Эң суук түн: ${c}, ${v}°, ${d}.`,
        wettest: (c, v, d) => `Бир күндө эң көп жаан-чачын: ${c}, ${v}\u00a0мм, ${d}.`,
        accuracy: (p, mae, n) => `Божомолдун тактыгы: ${n} учурдун ${p} пайызында күндүзгү эң жогорку температуранын божомолу реанализден 2 градустан ашык айырмаланган жок; орточо ката ${mae}°.`,
        days: (n, k) => `Жазылган күндөр: ${n}${k < n ? `; чыныгы маанилер азырынча ${k} күн үчүн гана бар, төмөнкү сандар ошол күндөр боюнча` : ''}.`,
        daysTitle: 'Күн сайын',
        dayBrief: (fc, ac) => `Бишкек: божомол ${fc}${ac ? `, факт ${ac}` : ''}`,
        prev: 'Мурунку ай', next: 'Кийинки ай', back: 'Бүгүнкү аба ырайы сводкасы', cities: 'Шаарлар боюнча 7 күндүк божомол', post: 'Ушул күндүн божомол макаласы →'
    }
};

function renderArchiveMonth(shell, lang, month) {
    const t = TRANSLATIONS[lang], copy = ARCHIVE_COPY[lang];
    const days = DAILY_ARCHIVE[month];
    const dates = Object.keys(days).sort().reverse();
    const url = langUrl(lang, `/daily/${month}`);
    const cityById = Object.fromEntries(CITIES.map(city => [city.id, city]));
    const pair = v => `${signedTemp(v[0], lang)}° / ${signedTemp(v[1], lang)}°`;
    const sky = code => (code == null ? '' : conditionLabel(lang, code).toLowerCase());
    const note = parts => parts.filter(Boolean).join(', ');

    // Month extremes from the actual values; accuracy from days that have both.
    let warm = null, cold = null, wet = null;
    const misses = [];
    for (const date of dates) {
        const { forecast = {}, actual = {} } = days[date];
        for (const [id, a] of Object.entries(actual)) {
            if (!cityById[id]) continue;
            if (!warm || a[0] > warm.v) warm = { id, v: a[0], date };
            if (!cold || a[1] < cold.v) cold = { id, v: a[1], date };
            if (a[2] > 0 && (!wet || a[2] > wet.v)) wet = { id, v: a[2], date };
            if (forecast[id]) misses.push(Math.abs(forecast[id][0] - a[0]));
        }
    }
    const name = id => cityDisplayName(lang, cityById[id]);
    const factDate = date => `<span class="nowrap">${dayMonth(lang, date)}</span>`;
    const facts = [copy.days(dates.length, dates.filter(date => days[date].actual).length)];
    if (warm) facts.push(copy.warmest(`<a href="${langUrl(lang, `/${warm.id}`)}">${name(warm.id)}</a>`, signedTemp(warm.v, lang), factDate(warm.date)));
    if (cold) facts.push(copy.coldest(`<a href="${langUrl(lang, `/${cold.id}`)}">${name(cold.id)}</a>`, signedTemp(cold.v, lang), factDate(cold.date)));
    if (wet) facts.push(copy.wettest(`<a href="${langUrl(lang, `/${wet.id}`)}">${name(wet.id)}</a>`, decimalText(wet.v, 1, lang), factDate(wet.date)));
    if (misses.length) {
        const within = Math.round(100 * misses.filter(m => m <= 2).length / misses.length);
        facts.push(copy.accuracy(within, decimalText(misses.reduce((s, m) => s + m, 0) / misses.length, 1, lang), misses.length));
    }

    const head = `<thead><tr>${copy.cols.map((c, i) => `<th scope="col"${i === 3 ? ' class="col-miss"' : ''}>${c}</th>`).join('')}</tr></thead>`;
    const sections = dates.map((date, i) => {
        const { forecast = {}, actual = {} } = days[date];
        const ids = CITIES.map(city => city.id).filter(id => forecast[id] || actual[id]);
        const rows = ids.map(id => {
            const f = forecast[id], a = actual[id];
            const fc = f ? `<strong>${pair(f)}</strong><span class="archive-note">${note([sky(f[3]), copy.rain(f[2])])}</span>` : '—';
            const ac = a ? `<strong>${pair(a)}</strong><span class="archive-note">${note([sky(a[3]), copy.mm(a[2])])}</span>` : `<span class="archive-note">${copy.pending}</span>`;
            const miss = f && a ? `${signedTemp(a[0] - f[0], lang)}°` : '—';
            return `<tr><th scope="row"><a href="${langUrl(lang, `/${id}`)}">${name(id)}</a></th><td>${fc}</td><td>${ac}</td><td class="col-miss">${miss}</td></tr>`;
        }).join('');
        const b = id => (forecast[id] ? pair(forecast[id]) : '');
        const brief = forecast.bishkek ? copy.dayBrief(b('bishkek'), actual.bishkek ? pair(actual.bishkek) : '') : '';
        return `<details class="archive-day" id="d${date.slice(8)}"${i === 0 ? ' open' : ''}><summary><span class="archive-date">${TOMORROW_VIEW.longDate(date, lang)}</span>${brief ? ` <span class="archive-brief">${brief}</span>` : ''}</summary><div class="table-scroll"><table class="forecast-table archive-table">${head}<tbody>${rows}</tbody></table></div>${DAILY_SLUGS.includes(dailyPostSlug(date)) ? `<p class="archive-post-link"><a href="${langUrl(lang, `/blog/${dailyPostSlug(date)}`)}">${copy.post}</a></p>` : ''}</details>`;
    }).join('\n      ');

    const i = ARCHIVE_MONTHS.indexOf(month);
    const nav = [];
    if (i > 0) nav.push(`<li>← ${copy.prev}: <a href="${langUrl(lang, `/daily/${ARCHIVE_MONTHS[i - 1]}`)}">${copy.monthName(ARCHIVE_MONTHS[i - 1])}</a></li>`);
    if (i < ARCHIVE_MONTHS.length - 1) nav.push(`<li>${copy.next} →: <a href="${langUrl(lang, `/daily/${ARCHIVE_MONTHS[i + 1]}`)}">${copy.monthName(ARCHIVE_MONTHS[i + 1])}</a></li>`);
    nav.push(`<li><a href="${langUrl(lang, '/daily')}">${copy.back}</a></li>`);
    const cityLinks = CITIES.map(city => `<a href="${langUrl(lang, `/${city.id}`)}">${cityDisplayName(lang, city)}</a>`).join(', ');

    const main = `<main>
    <section class="service-hero daily-hero"><div class="service-hero-content">
      <p class="hero-kicker">${copy.monthName(month)}</p>
      <h1>${copy.h1(month)}</h1>
      <p>${copy.intro}</p>
    </div></section>
    <section class="section-wrapper tomorrow-section archive-section">
      <h2 class="section-title">${copy.summaryTitle}</h2>
      <ul class="archive-facts">${facts.map(f => `<li>${f}</li>`).join('')}</ul>
      <p class="section-desc table-source archive-method">${copy.method}</p>
      <h2 class="section-title">${copy.daysTitle}</h2>
      ${sections}
      <ul class="archive-nav">${nav.join('')}</ul>
      <p class="section-desc"><strong>${copy.cities}:</strong> ${cityLinks}.</p>
    </section>
  </main>`;
    const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.nav_home, item: `https://pogoda.kg${langUrl(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: t.nav_daily_briefing, item: `https://pogoda.kg${langUrl(lang, '/daily')}` },
        { '@type': 'ListItem', position: 3, name: copy.monthName(month), item: `https://pogoda.kg${url}` }
    ] };
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, `/daily/${month}`)}" />`).join('')
        + `\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg/daily/${month}" />`;
    return withHeadMeta(shell, normaliseMeta(copy.meta(month), lang))
        .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '')
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">${alternates}`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/<script type="module" src="[^"]*daily-briefing\.js\?v=\d+" defer><\/script>/, '<script type="module" src="/js/warnings.js?v=1" defer></script>')
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n</head>`)
        .replace(/<div class="breadcrumbs-container"([^>]*)>[\s\S]*?<\/div>\n/, (m, attrs) => `<div class="breadcrumbs-container"${attrs}>
    <a href="${langUrl(lang, '/')}" style="color:var(--text-sub); text-decoration:none;"><svg class="icon"><use href="#icon-house"></use></svg> <span data-i18n="nav_home">${t.nav_home}</span></a>
    <span style="margin: 0 8px;">/</span>
    <a href="${langUrl(lang, '/daily')}" style="color:var(--text-sub); text-decoration:none;">${t.nav_daily_briefing}</a>
    <span style="margin: 0 8px;">/</span>
    <span>${copy.monthName(month)}</span>
  </div>\n`)
        .replace(/<main>[\s\S]*<\/main>/, () => main);
}

const PASS_OUTLOOK_COPY = {
    EN: { title: '3-day forecast for the passes', cols: ['Pass', 'Day', 'High / low', 'Snow', 'Wind', 'Precipitation chance'], why: 'Air cools by roughly 6.5°C for every 1,000 m of height, so a pass at 3,200 m is often around 15°C colder than Bishkek at 800 m, and snow can fall there when it rains in the valleys.', grid: (list) => `Forecasts are for the weather model's grid cell around each pass. Those cells sit lower than the passes themselves (${list}), so the real temperature at the top is often a few degrees colder than shown.`, none: '—' },
    RU: { title: 'Прогноз на 3 дня для перевалов', cols: ['Перевал', 'День', 'Макс. / мин.', 'Снег', 'Ветер', 'Вероятность осадков'], why: 'С каждой тысячей метров высоты воздух в среднем холоднее примерно на 6,5°C, поэтому на перевале высотой 3200 м часто на 15°C холоднее, чем в Бишкеке на высоте 800 м, и там может идти снег, когда в долинах дождь.', grid: (list) => `Прогноз дан для ячейки погодной модели вокруг каждого перевала. Эти ячейки ниже самих перевалов (${list}), поэтому на самом перевале обычно на несколько градусов холоднее, чем указано.`, none: '—' },
    KG: { title: 'Ашуулар үчүн 3 күндүк божомол', cols: ['Ашуу', 'Күн', 'Макс. / мин.', 'Кар', 'Шамал', 'Жаан-чачын ыктымалдыгы'], why: 'Ар бир 1000 метр бийиктикте аба орточо эсеп менен 6,5°C га суук болот, ошондуктан 3200 м бийиктиктеги ашуу 800 м бийиктиктеги Бишкекке караганда көбүнчө 15°C чамасында суук болот жана өрөөндөрдө жамгыр жааганда ал жерде кар жаашы мүмкүн.', grid: (list) => `Божомол ар бир ашуунун тегерегиндеги аба ырайы моделинин торчосу үчүн берилген. Бул торчолор ашуулардын өзүнөн төмөн жайгашкан (${list}), ошондуктан ашуунун үстүндө көрсөтүлгөндөн бир нече градус суук болушу мүмкүн.`, none: '—' }
};

// /passes: 3-day outlook per pass from the morning snapshot, plus why passes are colder.
function renderPassOutlook(lang) {
    const passes = FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.passes;
    if (!passes) return '';
    const t = PASS_OUTLOOK_COPY[lang], today = bishkekToday();
    const cm = lang === 'EN' ? 'cm' : 'см';
    const rows = KYRGYZSTAN_PASSES.map(pass => {
        const entry = passes[pass.id];
        if (!entry) return '';
        const name = lang === 'EN' ? pass.en : lang === 'RU' ? pass.ru : pass.name;
        const days = entry.days.filter(day => day.date >= today);
        return days.map((day, i) => `<tr>${i === 0 ? `<th scope="rowgroup" rowspan="${days.length}">${name}</th>` : ''}<td>${dayMonth(lang, day.date)}</td><td>${signedTemp(day.max, lang)}° / ${signedTemp(day.min, lang)}°</td><td>${day.snowCm >= 0.5 ? `${String(day.snowCm).replace('.', lang === 'EN' ? '.' : ',')} ${cm}` : t.none}</td><td>${windText(day.wind, lang)}</td><td>${day.precip ?? 0}%</td></tr>`).join('');
    }).join('');
    if (!rows) return '';
    const gridList = KYRGYZSTAN_PASSES.filter(pass => passes[pass.id]).map(pass => `${lang === 'EN' ? pass.en : lang === 'RU' ? pass.ru : pass.name}: ${localElevation(pass.elevation, lang)} → ${passes[pass.id].gridElevation} ${lang === 'EN' ? 'm' : 'м'}`).join('; ');
    return `<h2 class="section-title">${t.title}</h2><div class="table-scroll"><table class="forecast-table"><thead><tr>${t.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div><p class="safety-note">${t.why}</p><p class="safety-note table-source">${t.grid(gridList)}</p>`;
}

const ABOUT_COPY = {
    EN: {
        h1: 'About Pogoda.kg',
        body: `<p>Pogoda.kg publishes weather forecasts for ${CITIES.length + TOWNS.length} cities and towns and ${VILLAGES.length} villages in Kyrgyzstan in Kyrgyz, Russian and English: current conditions, an hourly forecast and a 7-day outlook for each city, a <a href="/daily">daily national briefing</a>, <a href="/passes">mountain pass weather</a>, a <a href="/map">weather map</a> and <a href="/blog">articles</a> about the country's weather and climate.</p>
<h2>Where the forecasts come from</h2>
<p>Forecasts come from <a href="https://open-meteo.com/" rel="noopener">Open-Meteo</a>, which combines numerical weather models run by national and international weather services, such as ECMWF, DWD (Germany) and NOAA (USA). Your browser requests the forecast for each city's coordinates and refreshes it every 15 minutes while the page is open.</p>
<p>The monthly climate tables on city pages are averages for 2016–2025 from the ERA5 reanalysis, taken from Open-Meteo's historical weather API; on town and village pages they cover 2021–2025.</p>
<h2>How the daily briefing and articles are made</h2>
<p>Every morning at 09:20 Bishkek time an automated job collects the forecast for all 17 cities. It updates the <a href="/daily">daily briefing</a> and publishes a dated forecast article built from those figures: the day's warmest and coldest places, the change since yesterday and a two-day outlook. Longer guides and seasonal articles are written by the Pogoda Weather Team from the same data.</p>
<h2>Limits of the forecasts</h2>
<p>A forecast is a model estimate, not a measurement. In the mountains the model's grid can sit several hundred metres below a pass or a high valley, so temperatures there may be colder than shown. Pogoda.kg does not issue official warnings or road closures: for severe-weather warnings follow Kyrgyzhydromet and the Ministry of Emergency Situations, and for road conditions the <a href="${OFFICIAL_ROAD_STATUS_URL}" rel="noopener">Ministry of Transport</a>.</p>
<h2>Corrections and contact</h2>
<p>If you see a mistake on a forecast page or in an article, please tell us through the <a href="/contact">contact page</a>. Answers to common questions are on the <a href="/faq">FAQ page</a>.</p>`
    },
    RU: {
        h1: 'О проекте Pogoda.kg',
        body: `<p>Pogoda.kg публикует прогноз погоды для ${CITIES.length + TOWNS.length} ${ruPlural(CITIES.length + TOWNS.length, ['города', 'городов', 'городов'])} и ${VILLAGES.length} ${ruPlural(VILLAGES.length, ['села', 'сёл', 'сёл'])} Кыргызстана на кыргызском, русском и английском языках: погода сейчас, почасовой прогноз и прогноз на 7 дней для каждого города, <a href="/daily">ежедневная сводка по стране</a>, <a href="/passes">погода на перевалах</a>, <a href="/map">карта погоды</a> и <a href="/blog">статьи</a> о погоде и климате страны.</p>
<h2>Откуда берутся прогнозы</h2>
<p>Прогнозы предоставляет <a href="https://open-meteo.com/" rel="noopener">Open-Meteo</a>, который объединяет численные модели погоды национальных и международных метеослужб, например ECMWF, DWD (Германия) и NOAA (США). Браузер запрашивает прогноз по координатам каждого города и обновляет его каждые 15 минут, пока страница открыта.</p>
<p>Таблицы климата на страницах городов — средние значения за 2016–2025 годы по данным реанализа ERA5 из исторического API Open-Meteo; на страницах малых городов и сёл — за 2021–2025 годы.</p>
<h2>Как готовятся сводка и статьи</h2>
<p>Каждое утро в 09:20 по времени Бишкека автоматическая задача получает прогноз для всех 17 городов. Она обновляет <a href="/daily">ежедневную сводку</a> и публикует статью с прогнозом на дату: самые тёплые и холодные места, изменение по сравнению со вчерашним днём и прогноз на два дня. Подробные руководства и сезонные статьи пишет команда Pogoda Weather Team на основе тех же данных.</p>
<h2>Ограничения прогнозов</h2>
<p>Прогноз — это оценка модели, а не измерение. В горах ячейка модели может быть на несколько сотен метров ниже перевала или высокогорной долины, поэтому там бывает холоднее, чем указано. Pogoda.kg не выпускает официальных предупреждений и не сообщает о закрытии дорог: штормовые предупреждения публикуют Кыргызгидромет и Министерство чрезвычайных ситуаций, информацию о дорогах — <a href="${OFFICIAL_ROAD_STATUS_URL}" rel="noopener">Министерство транспорта</a>.</p>
<h2>Исправления и связь</h2>
<p>Если вы заметили ошибку в прогнозе или статье, сообщите нам через <a href="/contact">страницу контактов</a>. Ответы на частые вопросы — на <a href="/faq">странице FAQ</a>.</p>`
    },
    KG: {
        h1: 'Pogoda.kg жөнүндө',
        body: `<p>Pogoda.kg Кыргызстандын ${CITIES.length + TOWNS.length} шаары жана ${VILLAGES.length} айылы үчүн аба ырайы божомолун кыргыз, орус жана англис тилдеринде жарыялайт: ар бир шаар үчүн учурдагы аба ырайы, сааттык жана 7 күндүк божомол, <a href="/daily">өлкө боюнча күнүмдүк сводка</a>, <a href="/passes">тоо ашууларындагы аба ырайы</a>, <a href="/map">аба ырайы картасы</a> жана өлкөнүн аба ырайы менен климаты тууралуу <a href="/blog">макалалар</a>.</p>
<h2>Божомолдор кайдан алынат</h2>
<p>Божомолдорду <a href="https://open-meteo.com/" rel="noopener">Open-Meteo</a> берет. Ал улуттук жана эл аралык метеокызматтардын, мисалы ECMWF, DWD (Германия) жана NOAA (АКШ), сандык аба ырайы моделдерин бириктирет. Браузериңиз ар бир шаардын координаттары боюнча божомолду сурайт жана барак ачык турганда аны ар 15 мүнөттө жаңылайт.</p>
<p>Шаар барактарындагы климат таблицалары — Open-Meteo тарыхый API аркылуу алынган ERA5 реанализи боюнча 2016–2025-жылдардын орточо маанилери; кичи шаар жана айыл барактарында — 2021–2025-жылдар.</p>
<h2>Сводка жана макалалар кантип даярдалат</h2>
<p>Ар күнү эртең менен Бишкек убактысы менен саат 09:20да автоматтык тапшырма 17 шаардын баары үчүн божомолду алат. Ал <a href="/daily">күнүмдүк сводканы</a> жаңылайт жана ошол сандардан түзүлгөн датасы бар макаланы жарыялайт: күндүн эң жылуу жана эң суук жерлери, кечээ менен салыштырганда өзгөрүү жана эки күндүк божомол. Кеңири колдонмолорду жана мезгилдик макалаларды ошол эле маалыматтын негизинде Pogoda Weather Team жазат.</p>
<h2>Божомолдордун чектөөлөрү</h2>
<p>Божомол — моделдин баалоосу, өлчөө эмес. Тоолордо моделдин торчосу ашуудан же бийик өрөөндөн бир нече жүз метр төмөн болушу мүмкүн, ошондуктан ал жерде көрсөтүлгөндөн суук болушу ыктымал. Pogoda.kg расмий эскертүүлөрдү чыгарбайт жана жолдордун жабылышы тууралуу кабарлабайт: катаал аба ырайы боюнча эскертүүлөрдү Кыргызгидромет жана Өзгөчө кырдаалдар министрлиги, жолдор боюнча маалыматты <a href="${OFFICIAL_ROAD_STATUS_URL}" rel="noopener">Транспорт министрлиги</a> берет.</p>
<h2>Оңдоолор жана байланыш</h2>
<p>Божомолдо же макалада ката байкасаңыз, <a href="/contact">байланыш барагы</a> аркылуу кабарлаңыз. Көп берилүүчү суроолордун жооптору — <a href="/faq">FAQ барагында</a>.</p>`
    }
};

function renderAboutPage(html, lang) {
    const t = ABOUT_COPY[lang];
    return fillById(fillById(fillById(html, 'aboutTitle', t.h1), 'aboutCrumb', t.h1), 'aboutContent', `\n${t.body}\n  `);
}

// Server-rendered /passes: names, routes, elevations and the official road-status
// links. Weather values stay live in passes.js, which redraws the cards.
function renderPassesPage(html, lang) {
    const t = PASSES_COPY[lang] || PASSES_COPY.KG;
    let out = fillById(html, 'passesKicker', t.kicker);
    out = fillById(out, 'passesTitle', t.title);
    out = fillById(out, 'passesIntro', t.intro);
    out = fillById(out, 'passesSafety', t.safety);
    out = fillById(out, 'roadStatusLink', t.source).replace('id="roadStatusLink"', `id="roadStatusLink" href="${OFFICIAL_ROAD_STATUS_URL}"`);
    out = fillById(out, 'cameraLink', t.cameras).replace('id="cameraLink"', `id="cameraLink" href="${OFFICIAL_CAMERAS_URL}"`);
    const cards = KYRGYZSTAN_PASSES.map(pass => {
        const name = lang === 'EN' ? pass.en : lang === 'RU' ? pass.ru : pass.name;
        return `<article class="travel-card"><h2>${name}</h2><p class="travel-meta">${lang === 'EN' ? pass.routeEn : pass.route} · ${localElevation(pass.elevation, lang)}</p></article>`;
    }).join('');
    return fillById(out, 'passesGrid', cards);
}

// Server-rendered /blog list (mirrors renderBlogPosts() in blog.js) so every post
// has a crawlable link — 83 of 88 were reachable only through JavaScript (audit C1).
// /blog: evergreen guides first, then the dated reports (audit R13: guides were
// lost among 100+ cards). Daily forecast posts are reports; the monthly archive keeps
// each day's forecast next to the actual values.
const BLOG_SECTIONS_COPY = {
    EN: { guides: 'Guides: travel and seasonal weather', reports: 'Weather reports and forecasts', archive: url => `Every day’s forecast is also kept in the <a href="${url}">monthly archive, forecast vs actual</a>.` },
    RU: { guides: 'Гиды: поездки и сезонная погода', reports: 'Обзоры и прогнозы погоды', archive: url => `Прогноз на каждый день также хранится в <a href="${url}">архиве по месяцам: прогноз и факт</a>.` },
    KG: { guides: 'Колдонмолор: саякат жана мезгилдик аба ырайы', reports: 'Аба ырайы боюнча баяндамалар жана божомолдор', archive: url => `Ар бир күндүн божомолу <a href="${url}">айлар боюнча архивде (божомол жана факт)</a> да сакталат.` }
};
// Reports are paged with real URLs (/blog, /blog/page/2, ...) so the list stays short
// as articles are added (audit R13: 103 cards on one page). Guides stay on page 1.
const BLOG_PAGE_SIZE = 12;
const BLOG_PAGER_COPY = {
    EN: { label: 'Report pages', prev: '← Previous', next: 'Next →', page: n => `page ${n}` },
    RU: { label: 'Страницы обзоров', prev: '← Предыдущая', next: 'Следующая →', page: n => `страница ${n}` },
    KG: { label: 'Баяндамалардын барактары', prev: '← Мурунку', next: 'Кийинки →', page: n => `${n}-бет` }
};
function blogLists() {
    const guideSlugs = new Set(PLACE_GUIDES.filter(g => g.regions || g.slug !== 'first-snow-watch-kyrgyzstan-high-passes-october').map(g => g.slug));
    const guides = BLOG_POSTS.filter(post => guideSlugs.has(post.slug));
    const reports = BLOG_POSTS.filter(post => !guideSlugs.has(post.slug));
    return { guides, reports, pages: Math.max(1, Math.ceil(reports.length / BLOG_PAGE_SIZE)) };
}
const blogPagePath = n => (n === 1 ? '/blog' : `/blog/page/${n}`);
function blogPager(lang, page, pages) {
    if (pages < 2) return '';
    const t = BLOG_PAGER_COPY[lang];
    const link = (n, text, rel) => `<a href="${langUrl(lang, blogPagePath(n))}"${rel ? ` rel="${rel}"` : ''}>${text}</a>`;
    const numbers = Array.from({ length: pages }, (_, i) => i + 1)
        .map(n => (n === page ? `<span aria-current="page">${n}</span>` : link(n, n))).join('');
    return `<nav class="blog-pager" aria-label="${t.label}">${page > 1 ? link(page - 1, t.prev, 'prev') : ''}${numbers}${page < pages ? link(page + 1, t.next, 'next') : ''}</nav>`;
}
function renderBlogSections(lang, page = 1) {
    const t = BLOG_SECTIONS_COPY[lang];
    const { guides, reports, pages } = blogLists();
    const shown = reports.slice((page - 1) * BLOG_PAGE_SIZE, page * BLOG_PAGE_SIZE);
    const latestMonth = ARCHIVE_MONTHS[ARCHIVE_MONTHS.length - 1];
    return `${page === 1 ? `<h2 class="section-title">${t.guides}</h2>
    <div class="blog-grid">${renderBlogListHTML(lang, guides)}\n    </div>
    ` : ''}<h2 class="section-title blog-reports-title">${t.reports}${page > 1 ? ` — ${BLOG_PAGER_COPY[lang].page(page)}` : ''}</h2>
    ${latestMonth ? `<p class="section-desc">${t.archive(langUrl(lang, `/daily/${latestMonth}`))}</p>` : ''}
    <div id="blogCardsGrid" class="blog-grid">${renderBlogListHTML(lang, shown)}\n    </div>
    ${blogPager(lang, page, pages)}`;
}
// Page 2+ of /blog: same shell, its own title, canonical and hreflang.
function renderBlogPage(shell, lang, page) {
    const suffix = ` — ${BLOG_PAGER_COPY[lang].page(page)}`;
    const url = langUrl(lang, blogPagePath(page));
    const title = (shell.match(/<title>(.*?)<\/title>/) || [])[1] || '';
    const description = (shell.match(/<meta name="description" content="([^"]*)">/) || [])[1] || '';
    const alternates = ['RU', 'KG', 'EN'].map(code => `\n  <link rel="alternate" hreflang="${LANG_CODES[code]}" href="https://pogoda.kg${langUrl(code, blogPagePath(page))}" />`).join('')
        + `\n  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg${blogPagePath(page)}" />`;
    return withHeadMeta(shell, { title: title.replace(/( \| Pogoda\.kg)?$/, `${suffix}$1`), description: description && `${description.replace(/\.$/, '')}${suffix}.` })
        .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '')
        .replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${url}">${alternates}`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${url}">`)
        .replace(/(<h1\b[^>]*?) data-i18n="news_title"([^>]*>)([^<]*)/, (m, open, close, text) => `${open}${close}${text.trim()}${suffix}`)
        .replace(BLOG_GRID_RE, () => renderBlogSections(lang, page));
}
const BLOG_GRID_RE = /<h2 class="section-title" data-i18n="news_latest_heading">[^<]*<\/h2>\s*<div id="blogCardsGrid" class="blog-grid"><\/div>/;

function renderBlogListHTML(lang, posts = BLOG_POSTS) {
    return posts.map(post => {
        const data = post.translations[lang] || post.translations.EN;
        return `
      <a href="/blog/${post.slug}" style="text-decoration: none; color: inherit;">
        <div class="news-card" style="min-height: 220px;">
          <img src="${post.image}" alt="${escAttr(data.title)}" class="news-card-img" loading="lazy" width="1536" height="1024">
          <div class="news-card-overlay">
            <span class="news-tag">${data.category}</span>
            <h3 class="news-title" style="font-size:18px;">${data.title}</h3>
            <p style="font-size:13px; opacity:0.85; margin-bottom:10px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${data.excerpt}</p>
            <div class="news-meta">
              <span><svg class="icon"><use href="#icon-user"></use></svg> ${data.author}</span>
              <span><svg class="icon"><use href="#icon-calendar"></use></svg> ${data.date}</span>
            </div>
          </div>
        </div>
      </a>`;
    }).join('');
}

// Fills #faqContainer and injects FAQPage schema for a given faqList, against
// a page HTML string whose #faqContainer is still the pristine (comment-only)
// placeholder from the template. Must run on template-derived HTML BEFORE any
// other FAQ fill — the rendered .faq-item markup contains nested <div>s, so a
// non-greedy regex can't safely re-match an already-filled container on a
// second pass (this is why the homepage's HOME_FAQ fill and each city page's
// CITY_FAQ fill both branch from the same pristine `translated`, rather than
// the city branch overwriting an already-filled homepage copy).
function withFAQ(html, faqList) {
    let out = html.replace(
        /<div id="faqContainer" class="faq-list">[\s\S]*?<\/div>/,
        `<div id="faqContainer" class="faq-list">${renderFAQHTML(faqList)}\n    </div>`
    );
    return out.replace('</body>', `  ${renderFAQSchema(faqList)}\n</body>`);
}

// Same city-heading logic as cityHeadingName() in faq.js — RU uses the
// prepositional-case table (not the Kyrgyz nativeName), KG/EN use their own
// name fields directly.
function faqCityHeadingName(lang, city) {
    if (lang === 'RU') return ruCity(city).nom;
    if (lang === 'KG') return city.nativeName || city.name;
    return city.name;
}

// Fills the dedicated /faq page's two dynamic sections (#faqGeneralContainer,
// #faqCitiesContainer) and injects one combined FAQPage schema covering every
// question actually visible on the page — the general ones, every city's,
// and the 5 "About Pogoda.kg" ones already baked into the template via
// data-i18n (siteFaqList is read from the same TRANSLATIONS dict as those).
function withFullFAQPage(html, lang, siteFaqList) {
    const generalList = [...(HOME_FAQ[lang] || HOME_FAQ.EN), ...(MORE_GENERAL_FAQ[lang] || MORE_GENERAL_FAQ.EN)];
    let out = html.replace(
        /<div id="faqGeneralContainer" class="faq-list">[\s\S]*?<\/div>/,
        `<div id="faqGeneralContainer" class="faq-list">${renderFAQHTML(generalList)}\n    </div>`
    );

    const citiesHTML = CITIES.map(city => {
        const cityFaq = CITY_FAQ[city.id];
        if (!cityFaq) return '';
        const list = cityFaq[lang] || cityFaq.EN;
        return `
      <div style="margin-bottom: 28px;">
        <h3 style="font-size:18px; font-weight:700; margin-bottom:12px; text-align:center;">${faqCityHeadingName(lang, city)}</h3>
        <div class="faq-list">${renderFAQHTML(list)}</div>
      </div>`;
    }).join('\n');
    out = out.replace(
        /<div id="faqCitiesContainer">[\s\S]*?<\/div>\s*<\/section>/,
        `<div id="faqCitiesContainer">${citiesHTML}\n    </div>\n  </section>`
    );

    const allFaq = [...generalList, ...CITIES.flatMap(city => (CITY_FAQ[city.id] && (CITY_FAQ[city.id][lang] || CITY_FAQ[city.id].EN)) || []), ...siteFaqList];
    return out.replace('</body>', `  ${renderFAQSchema(allFaq)}\n</body>`);
}

// 4. Utility: copy folder recursively
function copyFolderSync(from, to) {
    if (!fs.existsSync(to)) fs.mkdirSync(to, { recursive: true });
    fs.readdirSync(from).forEach(element => {
        if (fs.lstatSync(path.join(from, element)).isFile()) {
            fs.copyFileSync(path.join(from, element), path.join(to, element));
        } else {
            copyFolderSync(path.join(from, element), path.join(to, element));
        }
    });
}

// Start fresh
if (fs.existsSync(OUT_DIR)) {
    fs.rmSync(OUT_DIR, { recursive: true, force: true });
}
fs.mkdirSync(OUT_DIR);

// Copy static assets
console.log('Copying static assets...');
['css', 'js', 'assets'].forEach(folder => {
    const fromPath = path.join(SRC_DIR, folder);
    if (fs.existsSync(fromPath)) {
        copyFolderSync(fromPath, path.join(OUT_DIR, folder));
    }
});

// Helper to translate HTML string
function translateHTML(html, lang, dict, currentUrl) {
    let result = html;
    
    // 1. Replace <html lang="...">
    result = result.replace(/<html\s+lang="[^"]+"/i, `<html lang="${LANG_CODES[lang]}"`);
    
    // 2. Replace data-i18n attributes with text
    result = result.replace(/data-i18n="([^"]+)">([^<]*)</g, (match, key, currentText) => {
        if (dict[key]) {
            return `data-i18n="${key}">${dict[key]}<`;
        }
        return match;
    });
    
    // 3. Replace data-i18n-placeholder (swapping the source's English placeholder,
    // not adding a second one — browsers use the first of duplicate attributes)
    result = result.replace(/<(input|textarea)\b[^>]*\sdata-i18n-placeholder="([^"]+)"[^>]*>/g, (tag, name, key) => {
        if (!dict[key]) return tag;
        const withoutOld = tag.replace(/\splaceholder="[^"]*"/g, '');
        return withoutOld.replace(/\sdata-i18n-placeholder="/, ` placeholder="${dict[key]}" data-i18n-placeholder="`);
    });
    
    // 4. Fix Canonical Link
    result = result.replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${currentUrl}">`);
    result = result.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${currentUrl}">`);

    // 5. Fix Hreflang Tags (rebuild them)
    // Remove existing
    result = result.replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '');
    
    // Create new hreflang block
    const baseCleanUrl = currentUrl.replace(/^\/(ru|en)/, '');
    let hreflangBlock = `
  <link rel="alternate" hreflang="ru" href="https://pogoda.kg/ru${baseCleanUrl}" />
  <link rel="alternate" hreflang="ky" href="https://pogoda.kg${baseCleanUrl}" />
  <link rel="alternate" hreflang="en" href="https://pogoda.kg/en${baseCleanUrl}" />
  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg${baseCleanUrl}" />`;
    
    // Inject before </head> or after canonical
    result = result.replace(/(<link rel="canonical" href="[^"]+">)/, `$1${hreflangBlock}`);
    
    // 6. Fix Relative Asset Paths
    result = result.replace(/(href|src)="css\//g, '$1="/css/');
    result = result.replace(/(href|src)="js\//g, '$1="/js/');
    result = result.replace(/(href|src)="assets\//g, '$1="/assets/');
    // CSS url() references (e.g. the hero background-image) aren't caught by the
    // href/src fix above and were 404ing on every /en/* and /ru/* page.
    result = result.replace(/url\('assets\//g, "url('/assets/");

    return result;
}

// Collect urls for sitemap
const sitemapUrls = [];

// 5. Process HTML Files
const htmlFiles = fs.readdirSync(SRC_DIR).filter(f => f.endsWith('.html'));

// Advertising on the homepage (Yandex Advertising Network + Native Network). The
// networks load their creatives, trackers and video from changing third-party hosts,
// so the homepage CSP allows any https source for scripts, frames, media and requests.
// Every other page keeps the strict policy above.
const HOME_ADS_HEAD = `<script>window.yaContextCb = window.yaContextCb || []</script>
<script src="https://yandex.ru/ads/system/context.js" async></script>
<script>
    const nnlJS = document.createElement('script'); 
    nnlJS.src = "https://ads.nativenetwork.uz/nnl.js?ts="+new Date().getTime();
    nnlJS.async = true;
    document.head.appendChild(nnlJS);
</script>
`;
const HOME_ADS_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https:; style-src 'self' 'unsafe-inline' https:; font-src 'self' data: https:; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https: wss:; frame-src 'self' https:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'";

htmlFiles.forEach(file => {
    const rawHtml = fs.readFileSync(path.join(SRC_DIR, file), 'utf8');
    
    LANGS.forEach(lang => {
        const dict = TRANSLATIONS[lang] || TRANSLATIONS['EN'];
        const prefix = LANG_PREFIXES[lang];
        
        // Base URL for this page
        let pageUrl = file === 'index.html' ? '' : `/${file.replace('.html', '')}`;
        let fullUrl = prefix + pageUrl;
        // Index pages are served as directories (with a trailing-slash redirect), so
        // their canonical URL must include the trailing slash to match what's actually served.
        if (file === 'index.html') fullUrl = fullUrl === '' ? '/' : `${fullUrl}/`;
        
        let translated = translateHTML(rawHtml, lang, dict, fullUrl);

        // Translate <title>/meta description (and matching og:/twitter: tags) per language.
        const rawPageMeta = PAGE_META[file] && PAGE_META[file][lang];
        if (rawPageMeta) translated = withHeadMeta(translated, normaliseMeta(rawPageMeta, lang));

        // The "tomorrow" pages reuse /daily's header and footer.
        if (file === 'daily.html') {
            CITIES.forEach(city => {
                const tomorrowPath = path.join(OUT_DIR, prefix, city.id, 'tomorrow.html');
                fs.mkdirSync(path.dirname(tomorrowPath), { recursive: true });
                fs.writeFileSync(tomorrowPath, finalisePage(renderTomorrowPage(translated, lang, city), lang, `/${city.id}/tomorrow`));
                sitemapUrls.push({ loc: langUrl(lang, `/${city.id}/tomorrow`), sources: ['src/js/tomorrow-view.js'], dates: [isoDay(HOURLY && HOURLY.generatedAt)] });
            });
            CITIES.filter(hasAirPage).forEach(city => {
                fs.mkdirSync(path.join(OUT_DIR, prefix, city.id), { recursive: true });
                fs.writeFileSync(path.join(OUT_DIR, prefix, city.id, 'air-quality.html'), finalisePage(renderAirPage(translated, lang, city), lang, `/${city.id}/air-quality`));
                sitemapUrls.push({ loc: langUrl(lang, `/${city.id}/air-quality`), sources: [], dates: [isoDay(FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.generatedAt)] });
            });
            if (FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.long) CITIES.filter(city => LONG_CITY_SET.has(city.id) && FORECAST_SNAPSHOT.long[city.id]).forEach(city => {
                const longPath = path.join(OUT_DIR, prefix, city.id, '14-days.html');
                fs.mkdirSync(path.dirname(longPath), { recursive: true });
                fs.writeFileSync(longPath, finalisePage(renderLongPage(translated, lang, city), lang, `/${city.id}/14-days`));
                sitemapUrls.push({ loc: langUrl(lang, `/${city.id}/14-days`), sources: ['src/js/long-view.js'], dates: [isoDay(FORECAST_SNAPSHOT.generatedAt)] });
            });
            CITIES.filter(hasClimatePages).forEach(city => {
                const climateSources = ['src/data/climate-normals.json', 'src/data/climate-months.json'];
                const indexPath = path.join(OUT_DIR, prefix, city.id, 'climate.html');
                fs.mkdirSync(path.join(OUT_DIR, prefix, city.id, 'climate'), { recursive: true });
                fs.writeFileSync(indexPath, finalisePage(renderClimateIndex(translated, lang, city), lang, climatePath(city)));
                sitemapUrls.push({ loc: langUrl(lang, climatePath(city)), sources: climateSources });
                MONTH_SLUGS.forEach((slug, m) => {
                    fs.writeFileSync(path.join(OUT_DIR, prefix, city.id, 'climate', `${slug}.html`), finalisePage(renderClimateMonth(translated, lang, city, m), lang, climatePath(city, m)));
                    sitemapUrls.push({ loc: langUrl(lang, climatePath(city, m)), sources: climateSources });
                });
            });
            fs.writeFileSync(path.join(OUT_DIR, prefix, 'informer.html'), finalisePage(renderInformerPage(translated, lang), lang, '/informer'));
            sitemapUrls.push({ loc: langUrl(lang, '/informer'), sources: [] });
            fs.mkdirSync(path.join(OUT_DIR, prefix, 'widget'), { recursive: true });
            CITIES.forEach(city => fs.writeFileSync(path.join(OUT_DIR, prefix, 'widget', `${city.id}.html`), renderWidget(lang, city)));
            const warningsPath = path.join(OUT_DIR, prefix, 'warnings.html');
            fs.writeFileSync(warningsPath, finalisePage(renderWarningsPage(translated, lang), lang, '/warnings'));
            sitemapUrls.push({ loc: langUrl(lang, '/warnings'), sources: [], dates: [isoDay(WARNINGS && WARNINGS.fetchedAt)] });
            ARCHIVE_MONTHS.forEach(month => {
                const archivePath = path.join(OUT_DIR, prefix, 'daily', `${month}.html`);
                fs.mkdirSync(path.dirname(archivePath), { recursive: true });
                fs.writeFileSync(archivePath, finalisePage(renderArchiveMonth(translated, lang, month), lang, `/daily/${month}`));
                sitemapUrls.push({ loc: langUrl(lang, `/daily/${month}`), sources: [`src/data/daily-archive/${month}.json`], dates: [Object.keys(DAILY_ARCHIVE[month]).sort().pop()] });
            });
            REGION_ORDER.forEach(key => {
                const hubPath = path.join(OUT_DIR, prefix, 'region', `${REGION_SLUGS[key]}.html`);
                fs.mkdirSync(path.dirname(hubPath), { recursive: true });
                fs.writeFileSync(hubPath, finalisePage(renderRegionHub(translated, lang, key), lang, regionPath(key)));
                sitemapUrls.push({ loc: langUrl(lang, regionPath(key)), sources: ['src/js/config.js', 'src/data/climate-normals.json'], dates: [isoDay(FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.generatedAt)] });
            });
        }
        if (file === 'daily.html') translated = renderDailyPage(translated, lang);
        if (file === 'passes.html') translated = renderPassesPage(translated, lang);
        if (file === 'daily.html') translated = insertBefore(translated, '<h2 class="section-title" data-i18n="daily_plan_title">', renderDailyExtras(lang));
        if (file === 'passes.html') translated = insertBefore(translated, '<h2 class="section-title" data-i18n="passes_before_title">', renderPassOutlook(lang));
        if (file === 'map.html') translated = insertBefore(translated, '\n  </main>', renderMapCityList(lang));
        if (file === 'about.html') translated = renderAboutPage(translated, lang);
        // Contact form: every city in the page's language (the source lists 10 in English).
        // The value stays English so the drafted email reads the same for us.
        if (file === 'contact.html') {
            const options = [...CITIES.map(city => `<option value="${city.name}">${cityDisplayName(lang, city)}</option>`),
                `<option value="Other">${dict.contact_other_region}</option>`].join('\n              ');
            translated = translated.replace(/(<select id="contactCity"[^>]*>)[\s\S]*?(<\/select>)/, `$1\n              ${options}\n            $2`);
        }
        if (file === 'daily.html' || file === 'passes.html') {
            const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
                { '@type': 'ListItem', position: 1, name: dict.nav_home, item: `https://pogoda.kg${langUrl(lang, '/')}` },
                { '@type': 'ListItem', position: 2, name: dict[file === 'daily.html' ? 'nav_daily_briefing' : 'nav_mountain_passes'], item: `https://pogoda.kg${fullUrl}` }
            ] };
            translated = translated.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs)}</script>
</head>`);
        }
        if (file === 'blog.html') {
            const blogShell = translated.replace('"url": "https://pogoda.kg/blog"', `"url": "https://pogoda.kg${fullUrl}"`);
            translated = mustReplace(blogShell, BLOG_GRID_RE, () => renderBlogSections(lang, 1), 'blog sections', 'blog.html');
            for (let page = 2; page <= blogLists().pages; page++) {
                const pagePath = path.join(OUT_DIR, prefix, 'blog', 'page', `${page}.html`);
                fs.mkdirSync(path.dirname(pagePath), { recursive: true });
                fs.writeFileSync(pagePath, finalisePage(renderBlogPage(blogShell, lang, page), lang, blogPagePath(page)));
                sitemapUrls.push({ loc: langUrl(lang, blogPagePath(page)), sources: ['src/blog.html', 'src/js/blog-posts-data.js'] });
            }
        }

        // Fill in the homepage's news grid with the current top 5 blog posts, in
        // this build's language.
        if (file === 'index.html') {
            translated = translated.replace(
                /<div class="news-bento-grid" id="newsBentoGrid">[\s\S]*?<\/div>/,
                `<div class="news-bento-grid" id="newsBentoGrid">${renderNewsGridHTML(lang, BLOG_POSTS)}\n    </div>`
            );
        }

        // The homepage gets the Kyrgyzstan-wide FAQ (dedicated city pages get
        // their own city-specific one further down, from the same pristine
        // #faqContainer placeholder — see withFAQ()'s doc comment). contact.html
        // already has its own 5 site-usage FAQs baked into the template via
        // data-i18n — just add matching FAQPage schema so they're eligible for
        // rich results too, without touching the visible markup.
        // The homepage shows Bishkek, so it gets Bishkek's 7-day snapshot.
        let pageOutput = file === 'index.html'
            ? withTodaySnapshot(withOtherCards(withWeeklySnapshot(withFAQ(translated, HOME_FAQ[lang] || HOME_FAQ.EN), lang, 'bishkek'), lang, 'bishkek'), lang, CITIES.find(city => city.id === 'bishkek'))
            : translated;
        if (file === 'index.html') {
            // Owner's request (15 Dec 2026): advertising code in the homepage <head>,
            // exactly as the networks supplied it. Only the homepage loads it, and only
            // the homepage gets the wider Content-Security-Policy it needs (see _headers).
            pageOutput = pageOutput.replace('</head>', `${HOME_ADS_HEAD}</head>`);
            // Country page: overview of all regions, plus a clear way to the Bishkek page
            // (the live card on the homepage shows Bishkek).
            pageOutput = pageOutput.replace(/(<p class="hero-desc" data-i18n="hero_desc">[\s\S]*?<\/p>)/,
                (m, desc) => `${desc}\n        <a class="hero-city-link" href="${langUrl(lang, '/bishkek')}">${COUNTRY_COPY[lang].bishkek} →</a>`);
            pageOutput = insertBefore(pageOutput, '<!-- Other Cities Horizontal Scrolling Section -->', renderCountryOverview(lang));
            pageOutput = insertBefore(pageOutput, '<!-- Hero Section -->', warningStrip(lang));
        }
        if (file === 'contact.html') {
            const contactFaqList = [1, 2, 3, 4, 5].map(n => ({
                q: (dict[`faq_q${n}`] || '').replace(/^[A-ZА-ЯЁӨҮ]:\s*/u, ''),
                a: (dict[`faq_a${n}`] || '').replace(/^[A-ZА-ЯЁӨҮ]:\s*/u, '')
            }));
            pageOutput = pageOutput.replace('</body>', `  ${renderFAQSchema(contactFaqList)}\n</body>`);
        }
        if (file === 'faq.html') {
            const siteFaqList = [1, 2, 3, 4, 5].map(n => ({
                q: dict[`faq_q${n}_clean`] || '',
                a: dict[`faq_a${n}_clean`] || ''
            }));
            pageOutput = withFullFAQPage(pageOutput, lang, siteFaqList);
        }

        // Save file
        const outFilePath = file === 'index.html'
            ? path.join(OUT_DIR, prefix, 'index.html')
            : path.join(OUT_DIR, prefix, file);

        fs.mkdirSync(path.dirname(outFilePath), { recursive: true });
        fs.writeFileSync(outFilePath, finalisePage(pageOutput, lang, file === 'index.html' ? '/' : pageUrl));
        // The 404 page isn't a real, indexable page — don't submit it to Google via the sitemap.
        const pageSources = { 'daily.html': ['src/js/daily-briefing-data.js'], 'blog.html': ['src/js/blog-posts-data.js'], 'faq.html': ['src/js/faq-data.js'], 'index.html': ['src/js/faq-data.js'] };
        const contentDates = { 'daily.html': [isoDay(DAILY_BRIEFING.generatedAt)], 'index.html': [isoDay(FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.generatedAt)] };
        if (file !== '404.html') sitemapUrls.push({ loc: fullUrl, sources: [`src/${file}`, ...(pageSources[file] || [])], dates: contentDates[file] || [] });

        // Special Case: If it's index.html, generate city pages!
        if (file === 'index.html') {
            LOCATIONS.forEach(city => {
                let cityUrl = prefix + `/${city.id}`;
                if (prefix === '') cityUrl = `/${city.id}`;
                
                let cityHtml = translated;
                // The Yandex site-verification tag only belongs on the homepage, not on
                // every generated city page.
                cityHtml = cityHtml.replace(/\s*<meta name="yandex-verification" content="[^"]*"\s*\/>\n?/, '\n');

                // Update title & meta description to be unique per city (50-60 / 150-160 chars)
                cityHtml = withHeadMeta(cityHtml, normaliseMeta(getCityMeta(lang, city), lang));
                cityHtml = cityHtml.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="https://pogoda.kg${cityUrl}">`);

                // Breadcrumbs Home > Region > Place, visible and as BreadcrumbList (audit section 7).
                const crumbs = placeCrumbs(lang, city);
                cityHtml = cityHtml.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(crumbs.schema)}</script>\n</head>`);
                cityHtml = mustReplace(cityHtml, /(<\/header>\n)/, (m, close) => `${close}\n  <div class="breadcrumbs-container place-crumbs" style="${CRUMBS_STYLE}">\n    ${crumbs.html}\n  </div>\n`, 'place breadcrumbs', city.id);

                // Replace the hero heading/intro with real, unique on-page content for this
                // city (not just meta tags) — this is what makes it a genuine dedicated page
                // rather than the homepage template with only the URL swapped. The data-i18n
                // attributes are dropped so the client-side translator can't overwrite them;
                // app.js keeps this text in sync client-side using the same wording.
                const cityHero = getCityHeroContent(lang, city);
                cityHtml = cityHtml.replace(
                    /<h1 class="hero-title" data-i18n="hero_title">[\s\S]*?<\/h1>/,
                    `<h1 class="hero-title">${cityHero.title}</h1>`
                );
                cityHtml = cityHtml.replace(
                    /<p class="hero-desc" data-i18n="hero_desc">[\s\S]*?<\/p>/,
                    `<p class="hero-desc">${cityHero.desc}</p>`
                );

                // Same treatment for the "Hourly Update" / "Today Weather Details" /
                // "Weekly Weather Forecast" section headings — name the city directly.
                const citySections = getCitySectionTitles(lang, city);
                cityHtml = cityHtml.replace(
                    /<h2 class="section-title" id="hourlyUpdateTitle" data-i18n="hourly_title">[\s\S]*?<\/h2>/,
                    `<h2 class="section-title" id="hourlyUpdateTitle">${citySections.hourly}</h2>`
                );
                cityHtml = cityHtml.replace(
                    /<p class="section-desc" id="hourlyUpdateDesc" data-i18n="hourly_desc">[\s\S]*?<\/p>/,
                    `<p class="section-desc" id="hourlyUpdateDesc">${citySections.hourlyDesc}</p>`
                );
                cityHtml = cityHtml.replace(
                    /<h2 class="section-title" id="todayDetailsTitle" data-i18n="today_details_title">[\s\S]*?<\/h2>/,
                    `<h2 class="section-title" id="todayDetailsTitle">${citySections.todayDetails}</h2>`
                );
                cityHtml = cityHtml.replace(
                    /<p class="section-desc" id="todayDetailsDesc" data-i18n="today_details_desc">[\s\S]*?<\/p>/,
                    `<p class="section-desc" id="todayDetailsDesc">${citySections.todayDetailsDesc}</p>`
                );
                cityHtml = cityHtml.replace(
                    /<h2 class="section-title" id="weeklyForecastTitle" data-i18n="weekly_title">[\s\S]*?<\/h2>/,
                    `<h2 class="section-title" id="weeklyForecastTitle">${citySections.weekly}</h2>`
                );
                cityHtml = cityHtml.replace(
                    /<p class="section-desc" id="weeklyForecastDesc" data-i18n="weekly_desc">[\s\S]*?<\/p>/,
                    `<p class="section-desc" id="weeklyForecastDesc">${citySections.weeklyDesc}</p>`
                );

                // Social share previews use the city's own image; the hero keeps the
                // homepage background (and its preload). Villages have no image of their own.
                if (city.image) {
                const cityImageUrl = `https://pogoda.kg/${city.image}`;
                cityHtml = cityHtml.replace(/<meta property="og:image" content="[^"]+">/, `<meta property="og:image" content="${cityImageUrl}">`);
                cityHtml = cityHtml.replace(/<meta name="twitter:image" content="[^"]+">/, `<meta name="twitter:image" content="${cityImageUrl}">`);
                }

                // Update Canonical & Hreflang for the City Page
                cityHtml = cityHtml.replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="https://pogoda.kg${cityUrl}">`);
                
                // Rebuild hreflang block for the city
                cityHtml = cityHtml.replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+"\s*\/>\n?/g, '');
                let cityHreflangBlock = `
  <link rel="alternate" hreflang="ru" href="https://pogoda.kg/ru/${city.id}" />
  <link rel="alternate" hreflang="ky" href="https://pogoda.kg/${city.id}" />
  <link rel="alternate" hreflang="en" href="https://pogoda.kg/en/${city.id}" />
  <link rel="alternate" hreflang="x-default" href="https://pogoda.kg/${city.id}" />`;
                cityHtml = cityHtml.replace(/(<link rel="canonical" href="[^"]+">)/, `$1${cityHreflangBlock}`);

                // City-specific weather FAQ (real regional climate facts, not
                // templated stat-swapping) plus matching FAQPage schema.
                const cityFaqList = CITY_FAQ[city.id] ? (CITY_FAQ[city.id][lang] || CITY_FAQ[city.id].EN) : villageFaq(lang, city);
                cityHtml = withTodaySnapshot(withOtherCards(withWeeklySnapshot(withFAQ(cityHtml, cityFaqList), lang, city.id), lang, city.id), lang, city);
                // The 17 cities have a "tomorrow" page; link it from the hero.
                if (!city.kind) {
                    cityHtml = cityHtml.replace(/(<p class="hero-desc">[\s\S]*?<\/p>)/,
                        (m, desc) => `${desc}\n        <a class="hero-city-link" href="${langUrl(lang, `/${city.id}/tomorrow`)}">${dict.tomorrow_link} →</a>`
                            + (LONG_CITY_SET.has(city.id) && FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.long ? `\n        <a class="hero-city-link" href="${langUrl(lang, `/${city.id}/14-days`)}">${LONG_COPY[lang].link} →</a>` : '')
                            + (airLink(lang, city) ? `\n        ${airLink(lang, city)}` : ''));
                }
                cityHtml = insertBefore(cityHtml, '<!-- Weather FAQ Section -->', cityClimateSection(lang, city) + cityPassesSection(lang, city) + placeGuidesSection(lang, city) + nearbySection(lang, city));
                cityHtml = insertBefore(cityHtml, '<!-- Hero Section -->', warningStrip(lang, city.regionKey));

                // Write city file
                const cityOutPath = path.join(OUT_DIR, prefix, `${city.id}.html`);
                fs.mkdirSync(path.dirname(cityOutPath), { recursive: true });
                fs.writeFileSync(cityOutPath, finalisePage(cityHtml, lang, `/${city.id}`));
                sitemapUrls.push({ loc: cityUrl, sources: ['src/index.html', 'src/js/faq-data.js', 'src/js/config.js'], dates: [isoDay(FORECAST_SNAPSHOT && FORECAST_SNAPSHOT.generatedAt)] });
            });
        }
    });
});

function trimAtWord(text, max) {
    if (text.length <= max) return text;
    const cut = text.slice(0, max + 1).replace(/\s+\S*$/, '').trim();
    return cut || text.slice(0, max).trim();
}

// Replaces everything between `<div ...>` (the first tag starting with openPrefix)
// and its matching </div>, counting nested divs.
function replaceDivInner(html, openPrefix, inner) {
    const start = html.indexOf(openPrefix);
    if (start === -1) throw new Error(`${openPrefix} not found`);
    const openEnd = html.indexOf('>', start) + 1;
    const tags = /<\/?div\b/g;
    tags.lastIndex = openEnd;
    let depth = 1, match;
    while ((match = tags.exec(html))) {
        depth += match[0] === '<div' ? 1 : -1;
        if (depth === 0) return html.slice(0, openEnd) + inner + html.slice(match.index);
    }
    throw new Error(`${openPrefix} has no closing </div>`);
}

function mustReplace(html, pattern, replacement, what, slug) {
    if (!pattern.test(html)) throw new Error(`Article ${slug}: could not find ${what}`);
    return html.replace(pattern, replacement);
}

const DAILY_SERIES_COPY = {
    KG: { heading: 'Башка күндөрдүн божомолу', prev: 'Мурунку күн', next: 'Кийинки күн', today: 'Бүгүнкү аба ырайы сводкасы', month: m => `Божомол жана факт: ${m}`, cities: 'Шаарлар боюнча 7 күндүк божомол' },
    RU: { heading: 'Прогнозы на другие дни', prev: 'Предыдущий день', next: 'Следующий день', today: 'Сводка погоды на сегодня', month: m => `Прогноз и факт: ${m}`, cities: 'Прогноз на 7 дней по городам' },
    EN: { heading: 'Forecasts for other days', prev: 'Previous day', next: 'Next day', today: "Today's weather briefing", month: m => `Forecast vs actual: ${m}`, cities: '7-day forecast by city' }
};

// Previous/next-day links, the month's forecast-vs-actual page, /daily and the 17
// city pages under every daily post.
function dailySeriesNav(post, lang) {
    const i = DAILY_SLUGS.indexOf(post.slug);
    if (i === -1) return '';
    const t = DAILY_SERIES_COPY[lang];
    const dateOf = slug => slug.match(DAILY_POST_RE)[1];
    const links = [];
    if (i > 0) links.push(`<li>← ${t.prev}: <a href="${langUrl(lang, `/blog/${DAILY_SLUGS[i - 1]}`)}">${dayMonth(lang, dateOf(DAILY_SLUGS[i - 1]))}</a></li>`);
    if (i < DAILY_SLUGS.length - 1) links.push(`<li>${t.next} →: <a href="${langUrl(lang, `/blog/${DAILY_SLUGS[i + 1]}`)}">${dayMonth(lang, dateOf(DAILY_SLUGS[i + 1]))}</a></li>`);
    const month = dateOf(post.slug).slice(0, 7);
    if (ARCHIVE_MONTHS.includes(month)) links.push(`<li><a href="${langUrl(lang, `/daily/${month}`)}#d${dateOf(post.slug).slice(8)}">${t.month(ARCHIVE_COPY[lang].monthName(month))}</a></li>`);
    links.push(`<li><a href="${langUrl(lang, '/daily')}">${t.today}</a></li>`);
    const cities = CITIES.map(city => `<a href="${langUrl(lang, `/${city.id}`)}">${cityDisplayName(lang, city)}</a>`).join(', ');
    return `<h2>${t.heading}</h2><ul>${links.join('')}</ul><p><strong>${t.cities}:</strong> ${cities}.</p>`;
}

const BACK_TO_NEWS = { KG: 'Жаңылыктарга кайтуу', RU: 'Назад к новостям', EN: 'Back to News' };

// Each article is published in all three languages from its BLOG_POSTS translations:
// Kyrgyz at /blog/<slug>, Russian at /ru/blog/<slug>, English at /en/blog/<slug>.
// Before, /blog/<slug> served English HTML that JavaScript then swapped for the
// Kyrgyz text, and its hreflang pointed ky/ru/en all at that one URL (audit H1).
// src/blog/<slug>.html is the page shell; only its article-specific parts change.
function renderArticle(template, post, lang) {
    const data = post.translations[lang] || post.translations.EN;
    const dict = TRANSLATIONS[lang];
    const url = langUrl(lang, `/blog/${post.slug}`);
    const canonical = `https://pogoda.kg${url}`;
    const description = trimAtWord((data.seoDesc || data.excerpt).replace(/\s+/g, ' ').trim(), 160);

    const title = fitSeoTitle(data.seoTitle || data.title);
    let html = translateHTML(template, lang, dict, url);
    // Hand-written article templates never had Open Graph / Twitter tags.
    if (!/property="og:title"/.test(html)) {
        const image = `https://pogoda.kg${post.image}`;
        html = html.replace('</head>', `  <meta property="og:type" content="article">\n  <meta property="og:title" content="">\n  <meta property="og:description" content="">\n  <meta property="og:url" content="${canonical}">\n  <meta property="og:image" content="${image}">\n  <meta property="og:site_name" content="Pogoda Kg">\n  <meta name="twitter:card" content="summary_large_image">\n  <meta name="twitter:title" content="">\n  <meta name="twitter:description" content="">\n  <meta name="twitter:image" content="${image}">\n</head>`);
    }
    html = withHeadMeta(html, { title, description });
    html = html.replace(/\s*<meta name="robots" content="noindex[^"]*">/g, '');
    if (!/<meta name="robots"/.test(html)) {
        html = html.replace('</head>', '  <meta name="robots" content="max-image-preview:large">\n</head>');
    }

    html = mustReplace(html, /(<h1 class="post-title"[^>]*>)[\s\S]*?(<\/h1>)/, `$1${data.title}$2`, 'h1.post-title', post.slug);
    html = mustReplace(html, /(<span class="news-tag"[^>]*>)[^<]*(<\/span>)/, `$1${data.category}$2`, 'span.news-tag', post.slug);
    html = mustReplace(html, /(class="back-btn"[^>]*>[\s\S]*?<\/svg>)[^<]*(<\/a>)/, `$1 ${BACK_TO_NEWS[lang]}$2`, 'a.back-btn', post.slug);
    html = mustReplace(html,
        /(<div class="breadcrumbs-container"[^>]*>\s*<a [^>]*><svg[\s\S]*?<\/svg>)[^<]*(<\/a>\s*<span[^>]*>\/<\/span>\s*<a [^>]*>)[^<]*(<\/a>\s*<span[^>]*>\/<\/span>\s*<span>)[^<]*(<\/span>)/,
        (m, home, news, current, close) => `${home} ${dict.nav_home}${news}${dict.nav_news}${current}${data.title}${close}`, 'breadcrumbs', post.slug);
    html = replaceDivInner(html, '<div class="post-meta"', `\n      <span><svg class="icon"><use href="#icon-user"></use></svg> ${data.author}</span>\n      <span><svg class="icon"><use href="#icon-calendar"></use></svg> ${data.date}</span>\n    `);
    html = replaceDivInner(html, '<div class="post-content"', `\n      ${data.content}${dailySeriesNav(post, lang)}\n    `);

    html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, open, body, close) => {
        let schema;
        try { schema = JSON.parse(body); } catch { return m; }
        if (['NewsArticle', 'BlogPosting', 'Article'].includes(schema['@type'])) {
            // BlogPosting, not NewsArticle: these are guides and forecasts, not news reports (audit check 30).
            Object.assign(schema, { '@type': 'BlogPosting', headline: data.title, description, inLanguage: LANG_CODES[lang], mainEntityOfPage: { '@type': 'WebPage', '@id': canonical } });
        } else if (schema['@type'] === 'BreadcrumbList') {
            schema.itemListElement = [
                { '@type': 'ListItem', position: 1, name: dict.nav_home, item: `https://pogoda.kg${langUrl(lang, '/')}` },
                { '@type': 'ListItem', position: 2, name: dict.nav_news, item: `https://pogoda.kg${langUrl(lang, '/blog')}` },
                { '@type': 'ListItem', position: 3, name: data.title, item: canonical }
            ];
        } else {
            return m;
        }
        return `${open}\n  ${JSON.stringify(schema, null, 2).replace(/\n/g, '\n  ')}\n  ${close}`;
    });

    // Article templates historically jumped from their H1 directly to H3.
    // Promote content headings to H2 and keep the decorative footer labels out
    // of the document outline.
    html = html.replace(/<h3\b/g, '<h2').replace(/<\/h3>/g, '</h2>');
    html = html.replace(/<h4\b/g, '<p class="footer-heading"').replace(/<\/h4>/g, '</p>');
    return finalisePage(html, lang, `/blog/${post.slug}`, '/blog/');
}

BLOG_POSTS.forEach(post => {
    const template = fs.readFileSync(path.join(SRC_DIR, 'blog', `${post.slug}.html`), 'utf8');
    LANGS.forEach(lang => {
        const outPath = path.join(OUT_DIR, LANG_PREFIXES[lang], 'blog', `${post.slug}.html`);
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, renderArticle(template, post, lang));
        sitemapUrls.push({ loc: langUrl(lang, `/blog/${post.slug}`), sources: [`src/blog/${post.slug}.html`], dates: [(template.match(/"dateModified":\s*"(\d{4}-\d{2}-\d{2})/) || [])[1]] });
    });
});

// Last commit date of every file under src/, for <lastmod>. Cloudflare Pages builds
// from a shallow clone, where every file would wrongly share the latest commit's
// date, so fetch the full history first; returns null if that isn't possible.
function gitLastModifiedDates() {
    try {
        const git = args => require('child_process').execFileSync('git', args, { cwd: __dirname, maxBuffer: 64 * 1024 * 1024, timeout: 120000, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
        if (git(['rev-parse', '--is-shallow-repository']).trim() === 'true') git(['fetch', '--unshallow', '--quiet']);
        if (git(['rev-parse', '--is-shallow-repository']).trim() === 'true') return null;
        const dates = new Map();
        let current = null;
        for (const line of git(['log', '--format=%x00%cs', '--name-only', '--', 'src']).split('\n')) {
            if (line.startsWith('\0')) current = line.slice(1);
            else if (line && current && !dates.has(line)) dates.set(line, current);
        }
        return dates;
    } catch {
        return null;
    }
}
const lastModified = gitLastModifiedDates();
if (!lastModified) console.warn('Sitemap: no full git history available, <lastmod> omitted.');

// Sitemaps: one file per page type under a sitemap index at /sitemap.xml (the URL
// robots.txt and Search Console already use), so each type's indexed share shows
// on its own in Search Console (audit: villages in their own file).
const SITEMAP_GROUPS = ['pages', 'regions', 'cities', 'towns', 'villages', 'daily-archive', 'news'];
const placeGroup = new Map([...CITIES.map(c => [c.id, 'cities']), ...TOWNS.map(c => [c.id, 'towns']), ...VILLAGES.map(c => [c.id, 'villages'])]);
function sitemapGroup(loc) {
    const p = loc.replace(/^\/(?:ru|en)(?=\/|$)/, '') || '/';
    if (/^\/blog(?:\/|$)/.test(p)) return 'news';
    if (/^\/daily\/\d{4}-\d{2}$/.test(p)) return 'daily-archive';
    if (/^\/region\//.test(p)) return 'regions';
    const place = p.match(/^\/([^/]+)(?:\/tomorrow|\/14-days|\/air-quality|\/climate(?:\/[a-z]+)?)?$/);
    return (place && placeGroup.get(place[1])) || 'pages';
}
const sitemapFiles = Object.fromEntries(SITEMAP_GROUPS.map(group => [group, []]));
sitemapUrls.forEach(({ loc, sources, dates = [] }) => {
    const lastmod = [...(lastModified ? sources.map(source => lastModified.get(source)) : []), ...dates].filter(Boolean).sort().pop();
    sitemapFiles[sitemapGroup(loc)].push({ loc, lastmod });
});
const sitemapIndex = [];
for (const group of SITEMAP_GROUPS) {
    const entries = sitemapFiles[group];
    if (!entries.length) continue;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(({ loc, lastmod }) => `  <url>\n    <loc>https://pogoda.kg${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`).join('\n')}
</urlset>`;
    fs.writeFileSync(path.join(OUT_DIR, `sitemap-${group}.xml`), xml);
    const lastmod = entries.map(e => e.lastmod).filter(Boolean).sort().pop();
    sitemapIndex.push(`  <sitemap>\n    <loc>https://pogoda.kg/sitemap-${group}.xml</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </sitemap>`);
}
fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapIndex.join('\n')}
</sitemapindex>`);

// Copy robots.txt into the build output
if (fs.existsSync(path.join(__dirname, 'robots.txt'))) {
    fs.copyFileSync(path.join(__dirname, 'robots.txt'), path.join(OUT_DIR, 'robots.txt'));
}

// Copy favicon.ico to the site root — some browsers/crawlers request it there
// by convention regardless of the <link rel="icon"> tag in the page head.
if (fs.existsSync(path.join(__dirname, 'favicon.ico'))) {
    fs.copyFileSync(path.join(__dirname, 'favicon.ico'), path.join(OUT_DIR, 'favicon.ico'));
}

// Copy llms.txt into the build output
if (fs.existsSync(path.join(__dirname, 'llms.txt'))) {
    fs.copyFileSync(path.join(__dirname, 'llms.txt'), path.join(OUT_DIR, 'llms.txt'));
}

// Service worker at the site root (its scope is the whole site) and one web app
// manifest per language.
fs.copyFileSync(path.join(SRC_DIR, 'sw.js'), path.join(OUT_DIR, 'sw.js'));
LANGS.forEach(lang => {
    const manifestPath = path.join(OUT_DIR, LANG_PREFIXES[lang], 'manifest.webmanifest');
    fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
    fs.writeFileSync(manifestPath, webManifest(lang));
});

// Copy the IndexNow ownership key file (<32-hex-key>.txt) to the site root so
// search engines can verify our submissions (see scripts/indexnow.mjs).
fs.readdirSync(__dirname).filter(f => /^[0-9a-f]{32}\.txt$/.test(f)).forEach(f => {
    fs.copyFileSync(path.join(__dirname, f), path.join(OUT_DIR, f));
});

// Write _redirects. Renamed places keep their old URLs as 301s (config.js oldIds),
// and removed places point at the page that now covers them.
// Orto-Say is a Bishkek district with the same forecast as /bishkek. "Imeni Frunze"
// was a GeoNames point with no settlement, 2.4 km from the town of Kara-Köl.
const REMOVED_PLACES = { 'orto-say': 'bishkek', 'imeni-frunze': 'kara-kul' };
const placeRedirects = [
    ...LOCATIONS.flatMap(city => (city.oldIds || []).map(oldId => [oldId, city.id])),
    ...Object.entries(REMOVED_PLACES)
].flatMap(([from, to]) => ['', '/ru', '/en'].map(prefix => `${prefix}/${from}  ${prefix}/${to}  301`));
// Static rules must come before any splat rule: after one, Cloudflare treats every
// rule as dynamic, and only the first 100 dynamic rules are applied.
const redirects = `# Clean URLs
/kg  /  301
# Renamed or merged places
${placeRedirects.join('\n')}
# Old /kg/ prefix (splat rules last)
/kg/*  /:splat  301
`;
fs.writeFileSync(path.join(OUT_DIR, '_redirects'), redirects);

// Write _headers (Cloudflare Pages). Cloudflare already sends
// x-content-type-options and referrer-policy; the rest were missing.
//
// The CSP origins below are the complete set the site actually talks to,
// captured from a real browser run: GTM/GA + Yandex Metrika (analytics),
// Cloudflare Web Analytics (beacon, injected by Cloudflare; audit R19),
// unpkg (Leaflet), OpenStreetMap (map tiles), Google Fonts, Open-Meteo
// (forecast API), plus the Metrika Webvisor WebSocket. 'unsafe-inline' is unavoidable here — the GTM, Metrika
// and gtag snippets are inline by design, and the markup uses inline
// styles and onclick handlers throughout.
const headers = `/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Permissions-Policy: geolocation=(self), microphone=(), camera=(), payment=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://mc.yandex.ru https://unpkg.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https://cloudflareinsights.com https://api.open-meteo.com https://air-quality-api.open-meteo.com https://www.googletagmanager.com https://www.google-analytics.com https://mc.yandex.ru https://yandex.ru https://cm.g.doubleclick.net https://stats.g.doubleclick.net wss://mc.yandex.ru; frame-src 'self' https://www.googletagmanager.com https://mc.yandex.ru; object-src 'none'; base-uri 'self'; form-action 'self'

/js/*
  Cache-Control: public, max-age=300, must-revalidate

/sw.js
  Cache-Control: no-cache

${['/', '/ru/', '/en/'].map(home => `${home}
  ! Content-Security-Policy
  Content-Security-Policy: ${HOME_ADS_CSP}`).join('\n\n')}

${['', '/ru', '/en'].map(prefix => `${prefix}/widget/*
  ! X-Frame-Options
  Cache-Control: public, max-age=900`).join('\n\n')}

${['', '/ru', '/en'].map(prefix => `${prefix}/manifest.webmanifest
  Content-Type: application/manifest+json
  Cache-Control: public, max-age=3600`).join('\n\n')}
`;
fs.writeFileSync(path.join(OUT_DIR, '_headers'), headers);

console.log('Build complete. Output generated in out/ folder.');
