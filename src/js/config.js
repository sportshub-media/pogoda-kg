// Pogoda Kg - Kyrgyzstan Cities & App Configuration

export const KYRGYZSTAN_CITIES = [
  {
    id: "bishkek",
    name: "Bishkek",
    nativeName: "Бишкек",
    region: "Chuy Region",
    regionKey: "chuy",
    lat: 42.8746,
    lon: 74.5698,
    isCapital: true,
    population: "1,074,000",
    elevation: "800 m",
    image: "assets/images/generated/cities/bishkek.jpg"
  },
  {
    id: "osh",
    name: "Osh",
    nativeName: "Ош",
    region: "Osh Region",
    regionKey: "osh",
    lat: 40.5140,
    lon: 72.8161,
    isCapital: false,
    population: "322,000",
    elevation: "963 m",
    image: "assets/images/generated/cities/osh.jpg"
  },
  {
    id: "jalal-abad",
    name: "Jalal-Abad",
    nativeName: "Жалал-Абад",
    region: "Jalal-Abad Region",
    regionKey: "jalalabad",
    lat: 40.9333,
    lon: 72.9833,
    isCapital: false,
    population: "123,000",
    elevation: "763 m",
    image: "assets/images/generated/cities/jalal-abad.jpg"
  },
  {
    id: "karakol",
    name: "Karakol",
    nativeName: "Каракол",
    region: "Issyk-Kul Region",
    regionKey: "issykkul",
    lat: 42.4907,
    lon: 78.3936,
    isCapital: false,
    population: "84,000",
    elevation: "1,760 m",
    image: "assets/images/generated/cities/karakol.jpg"
  },
  {
    id: "tokmok",
    name: "Tokmok",
    nativeName: "Токмок",
    region: "Chuy Region",
    regionKey: "chuy",
    lat: 42.8419,
    lon: 75.3015,
    isCapital: false,
    population: "71,000",
    elevation: "816 m",
    image: "assets/images/generated/cities/tokmok.jpg"
  },
  {
    id: "uzgen",
    name: "Uzgen",
    nativeName: "Өзгөн",
    region: "Osh Region",
    regionKey: "osh",
    lat: 40.7699,
    lon: 73.3005,
    isCapital: false,
    population: "62,000",
    elevation: "1,025 m",
    image: "assets/images/generated/cities/uzgen.jpg"
  },
  {
    id: "kara-balta",
    name: "Kara-Balta",
    nativeName: "Кара-Балта",
    region: "Chuy Region",
    regionKey: "chuy",
    lat: 42.8142,
    lon: 73.8481,
    isCapital: false,
    population: "54,000",
    elevation: "780 m",
    image: "assets/images/generated/cities/kara-balta.jpg"
  },
  {
    id: "balykchy",
    name: "Balykchy",
    nativeName: "Балыкчы",
    region: "Issyk-Kul Region",
    regionKey: "issykkul",
    lat: 42.4602,
    lon: 76.1871,
    isCapital: false,
    population: "51,000",
    elevation: "1,609 m",
    image: "assets/images/generated/cities/balykchy.jpg"
  },
  {
    id: "naryn",
    name: "Naryn",
    nativeName: "Нарын",
    region: "Naryn Region",
    regionKey: "naryn",
    lat: 41.4287,
    lon: 75.9911,
    isCapital: false,
    population: "41,000",
    elevation: "2,044 m",
    image: "assets/images/generated/cities/naryn.jpg"
  },
  {
    id: "talas",
    name: "Talas",
    nativeName: "Талас",
    region: "Talas Region",
    regionKey: "talas",
    lat: 42.5228,
    lon: 72.2427,
    isCapital: false,
    population: "40,000",
    elevation: "1,280 m",
    image: "assets/images/generated/cities/talas.jpg"
  },
  { id: "batken", name: "Batken", nativeName: "Баткен", region: "Batken Region", regionKey: "batken", lat: 40.0626, lon: 70.8194, isCapital: false, population: "23,000", elevation: "1,036 m", image: "assets/images/generated/cities/batken.jpg" },
  { id: "cholpon-ata", name: "Cholpon-Ata", nativeName: "Чолпон-Ата", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.6494, lon: 77.0813, isCapital: false, population: "14,000", elevation: "1,609 m", image: "assets/images/generated/cities/cholpon-ata.jpg" },
  { id: "kant", name: "Kant", nativeName: "Кант", region: "Chuy Region", regionKey: "chuy", lat: 42.8911, lon: 74.8505, isCapital: false, population: "22,000", elevation: "742 m", image: "assets/images/generated/cities/kant.jpg" },
  { id: "kemin", name: "Kemin", nativeName: "Кемин", region: "Chuy Region", regionKey: "chuy", lat: 42.7864, lon: 75.7003, isCapital: false, population: "9,000", elevation: "1,123 m", image: "assets/images/generated/cities/kemin.jpg" },
  { id: "kyzyl-kiya", name: "Kyzyl-Kiya", nativeName: "Кызыл-Кыя", region: "Batken Region", regionKey: "batken", lat: 40.2568, lon: 72.1279, isCapital: false, population: "56,000", elevation: "1,058 m", image: "assets/images/generated/cities/kyzyl-kiya.jpg" },
  { id: "toktogul", name: "Toktogul", nativeName: "Токтогул", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.8731, lon: 72.9416, isCapital: false, population: "19,000", elevation: "1,030 m", image: "assets/images/generated/cities/toktogul.jpg" },
  { id: "razzakov", name: "Razzakov", nativeName: "Раззаков", region: "Batken Region", regionKey: "batken", lat: 39.8389, lon: 69.5306, isCapital: false, population: "28,000", elevation: "1,328 m", image: "assets/images/generated/cities/razzakov.jpg" }
];

// Villages and smaller settlements (coordinates and elevation from GeoNames). Each gets
// its own forecast page like a city, but no photo and no hand-written FAQ: build.js
// generates their FAQ from data. akaRu/akaEn: the other name the place is known by
// (often its current official name where the listed one is the Soviet-era name).
// Russian names are only nominative, so pages say "в селе X" instead of declining them.
export const KYRGYZSTAN_VILLAGES = [
  { id: "otukchu", name: "Otukchu", nativeName: "Өтүкчү", ruName: "Отукчу", region: "Batken Region", regionKey: "batken", lat: 40.1137, lon: 71.0927, elevation: "956 m", kind: "village" },
  { id: "nichke-suu", name: "Nichke-Suu", nativeName: "Ничке-Суу", ruName: "Ничке-Суу", region: "Osh Region", regionKey: "osh", lat: 40.5356, lon: 73.7957, elevation: "1,610 m", kind: "village" },
  { id: "tabylgany", name: "Tabylgany", nativeName: "Табылганы", ruName: "Табылганы", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.7565, lon: 78.8061, elevation: "1,995 m", kind: "village" },
  { id: "namatbek", name: "Namatbek", nativeName: "Наматбек", ruName: "Наматбек", region: "Talas Region", regionKey: "talas", lat: 42.5131, lon: 71.8728, elevation: "1,113 m", kind: "village" },
  { id: "jiydeli", name: "Jiydeli", nativeName: "Жийдели", ruName: "Джийдели", region: "Osh Region", regionKey: "osh", lat: 40.6742, lon: 73.3898, elevation: "1,113 m", kind: "village" },
  { id: "zeleny-gai", name: "Zeleny Gai", nativeName: "Зеленый Гай", ruName: "Зеленый Гай", akaRu: "Койсары", akaEn: "Koysary", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.5504, lon: 78.1679, elevation: "1,622 m", kind: "village" },
  { id: "shalba", name: "Shalba", nativeName: "Шалба", ruName: "Шалба", akaRu: "Тилекмат", akaEn: "Tilekmat", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.4342, lon: 78.1542, elevation: "1,687 m", kind: "village" },
  { id: "minbulak", name: "Minbulak", nativeName: "Миң-Булак", ruName: "Минбулак", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.7282, lon: 78.5143, elevation: "1,648 m", kind: "village" },
  { id: "kosh-korgon", name: "Kosh-Korgon", nativeName: "Кош-Коргон", ruName: "Кош-Коргон", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.0175, lon: 72.7893, elevation: "744 m", kind: "village" },
  { id: "lama", name: "Lama", nativeName: "Лама", ruName: "Лама", region: "Naryn Region", regionKey: "naryn", lat: 42.0401, lon: 74.9132, elevation: "2,179 m", kind: "village" },
  { id: "chaar-tash", name: "Chaar-Tash", nativeName: "Чаар-Таш", ruName: "Чаар-Таш", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.7392, lon: 71.0221, elevation: "1,658 m", kind: "village" },
  { id: "aravan", name: "Aravan", nativeName: "Араван", ruName: "Араван", region: "Osh Region", regionKey: "osh", lat: 40.5161, lon: 72.4996, elevation: "760 m", kind: "village" },
  { id: "khoshchan", name: "Khoshchan", nativeName: "Хошчан", ruName: "Хошчан", region: "Osh Region", regionKey: "osh", lat: 40.3502, lon: 72.6159, elevation: "1,086 m", kind: "village" },
  { id: "svetlaya-polyana", name: "Svetlaya Polyana", nativeName: "Светлая Поляна", ruName: "Светлая Поляна", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.3513, lon: 78.0674, elevation: "1,837 m", kind: "village" },
  { id: "jenish", name: "Jenish", nativeName: "Жеңиш", ruName: "Жениш", akaRu: "Чычкан", akaEn: "Chychkan", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.2748, lon: 77.7852, elevation: "1,643 m", kind: "village" },
  { id: "neldy", name: "Neldy", nativeName: "Нельды", ruName: "Нельды", region: "Talas Region", regionKey: "talas", lat: 42.6221, lon: 72.0826, elevation: "1,366 m", kind: "village" },
  { id: "fedorovka", name: "Fedorovka", nativeName: "Федоровка", ruName: "Федоровка", region: "Chuy Region", regionKey: "chuy", lat: 42.8528, lon: 73.8835, elevation: "734 m", kind: "village" },
  { id: "chong-jon", name: "Chong-Jon", nativeName: "Чоң-Жон", ruName: "Чон-Джон", akaRu: "Джон Первый", akaEn: "Jon Pervyi", oldIds: ["jon-pervyi"], region: "Osh Region", regionKey: "osh", lat: 40.4313, lon: 74.0895, elevation: "2,032 m", kind: "village" },
  { id: "almaly", name: "Almaly", nativeName: "Алмалы", ruName: "Алмалы", region: "Osh Region", regionKey: "osh", lat: 40.2433, lon: 73.5993, elevation: "2,102 m", kind: "village" },
  { id: "natsionalnoye", name: "Natsionalnoye", nativeName: "Национальное", ruName: "Национальное", region: "Chuy Region", regionKey: "chuy", lat: 42.9407, lon: 74.2833, elevation: "669 m", kind: "village" },
  { id: "jolgolot", name: "Jolgolot", nativeName: "Жолголот", ruName: "Жолголот", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.4769, lon: 78.4234, elevation: "1,787 m", kind: "village" },
  { id: "aksay", name: "Aksay", nativeName: "Аксай", ruName: "Аксай", akaRu: "Ак-Сай, Совхоз Аксай", akaEn: "Ak-Say", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.1341, lon: 76.8366, elevation: "1,835 m", kind: "village" },
  { id: "uzbek-abad", name: "Uzbek-Abad", nativeName: "Өзбек-Абад", ruName: "Узбек-Абад", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 40.8585, lon: 72.9456, elevation: "708 m", kind: "village" },
  { id: "vedene", name: "Vedene", nativeName: "Ведене", ruName: "Ведене", region: "Osh Region", regionKey: "osh", lat: 40.2077, lon: 72.9884, elevation: "1,777 m", kind: "village" },
  { id: "orto-suu", name: "Orto-Suu", nativeName: "Орто-Суу", ruName: "Орто-Суу", oldIds: ["ortosu"], region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.2184, lon: 71.0143, elevation: "1,568 m", kind: "village" },
  { id: "jiyde", name: "Jiyde", nativeName: "Жийде", ruName: "Джийде", region: "Osh Region", regionKey: "osh", lat: 40.9549, lon: 73.3569, elevation: "1,276 m", kind: "village" },
  { id: "altyn-kyya", name: "Altyn-Kyya", nativeName: "Алтын-Кыя", ruName: "Алтын-Кыя", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.3947, lon: 73.0638, elevation: "1,296 m", kind: "village" },
  { id: "massy", name: "Massy", nativeName: "Масы", ruName: "Масы", akaRu: "Ленин-Джол", akaKg: "Ленин-Жол", akaEn: "Lenin-Jol", oldIds: ["lenin-jol"], region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.0601, lon: 72.6329, elevation: "690 m", kind: "village" },
  { id: "khojayar", name: "Khojayar", nativeName: "Ходжаяр", ruName: "Ходжаяр", akaRu: "Кой-Жар", akaEn: "Koy-Jar", region: "Issyk-Kul Region", regionKey: "issykkul", lat: 42.7306, lon: 77.5336, elevation: "1,783 m", kind: "village" },
  { id: "uzunbulak", name: "Uzunbulak", nativeName: "Узун-Булак", ruName: "Узунбулак", region: "Naryn Region", regionKey: "naryn", lat: 42.1305, lon: 75.2673, elevation: "2,291 m", kind: "village" },
  { id: "itagar", name: "Itagar", nativeName: "Ит-Агар", ruName: "Итагар", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.6373, lon: 71.8523, elevation: "1,182 m", kind: "village" },
  { id: "shamal-terek", name: "Shamal-Terek", nativeName: "Шамал-Терек", ruName: "Шамал-Терек", region: "Osh Region", regionKey: "osh", lat: 40.7944, lon: 73.5761, elevation: "1,285 m", kind: "village" },
  { id: "kuturgan", name: "Kuturgan", nativeName: "Кутурган", ruName: "Кутурган", region: "Osh Region", regionKey: "osh", lat: 40.9117, lon: 73.5035, elevation: "1,304 m", kind: "village" },
  { id: "pyldyrak", name: "Pyldyrak", nativeName: "Пылдырак", ruName: "Пылдырак", region: "Batken Region", regionKey: "batken", lat: 40.2346, lon: 71.963, elevation: "860 m", kind: "village" },
  { id: "uchbay", name: "Uchbay", nativeName: "Учбай", ruName: "Учбай", region: "Osh Region", regionKey: "osh", lat: 40.3032, lon: 72.7123, elevation: "1,292 m", kind: "village" },
  { id: "tokoy", name: "Tokoy", nativeName: "Токой", ruName: "Токой", region: "Batken Region", regionKey: "batken", lat: 40.1382, lon: 71.0833, elevation: "919 m", kind: "village" },
  { id: "chirlykty", name: "Chirlykty", nativeName: "Чирлыкты", ruName: "Чирлыкты", region: "Naryn Region", regionKey: "naryn", lat: 41.5469, lon: 76.5321, elevation: "2,748 m", kind: "village" },
  { id: "akshar", name: "Akshar", nativeName: "Акшар", ruName: "Акшар", region: "Osh Region", regionKey: "osh", lat: 40.3937, lon: 72.5519, elevation: "1,073 m", kind: "village" },
  { id: "jargylchakty", name: "Jargylchakty", nativeName: "Жаргылчакты", ruName: "Джаргылчакты", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.9855, lon: 72.5279, elevation: "1,368 m", kind: "village" },
  { id: "chogon", name: "Chogon", nativeName: "Чогон", ruName: "Чогон", region: "Osh Region", regionKey: "osh", lat: 40.048, lon: 72.8619, elevation: "2,301 m", kind: "village" },
  { id: "predtechenka", name: "Predtechenka", nativeName: "Предтеченка", ruName: "Предтеченка", region: "Chuy Region", regionKey: "chuy", lat: 42.954, lon: 74.0554, elevation: "636 m", kind: "village" }
];

// Towns (шаар / город) that are not among the 17 main cities. ruPrep is the
// Russian prepositional form ("в Гульче"); villages read "в селе X" instead.
// Gulcha became a town of district significance in autumn 2025. The rest are the
// towns from Wikipedia's list of cities in Kyrgyzstan; coordinates and elevation
// from GeoNames (via the Open-Meteo geocoding API).
export const KYRGYZSTAN_TOWNS = [
  { id: "gulcha", name: "Gulcha", nativeName: "Гүлчө", ruName: "Гульча", ruPrep: "Гульче", region: "Osh Region", regionKey: "osh", lat: 40.3138, lon: 73.4442, elevation: "1,546 m", kind: "town" },
  { id: "kara-kul", name: "Kara-Kul", nativeName: "Кара-Көл", ruName: "Кара-Куль", ruPrep: "Кара-Куле", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.6283, lon: 72.6703, elevation: "942 m", kind: "town" },
  { id: "bazar-korgon", name: "Bazar-Korgon", nativeName: "Базар-Коргон", ruName: "Базар-Коргон", ruPrep: "Базар-Коргоне", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.0376, lon: 72.7459, elevation: "729 m", kind: "town" },
  { id: "kara-suu", name: "Kara-Suu", nativeName: "Кара-Суу", ruName: "Кара-Суу", ruPrep: "Кара-Суу", region: "Osh Region", regionKey: "osh", lat: 40.7046, lon: 72.8667, elevation: "744 m", kind: "town" },
  { id: "kerben", name: "Kerben", nativeName: "Кербен", ruName: "Кербен", ruPrep: "Кербене", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.494, lon: 71.7583, elevation: "1,307 m", kind: "town" },
  { id: "mailuu-suu", name: "Mailuu-Suu", nativeName: "Майлуу-Суу", ruName: "Майлуу-Суу", ruPrep: "Майлуу-Суу", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.2492, lon: 72.4559, elevation: "931 m", kind: "town" },
  { id: "tash-kumyr", name: "Tash-Kumyr", nativeName: "Таш-Көмүр", ruName: "Таш-Кумыр", ruPrep: "Таш-Кумыре", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.3461, lon: 72.2171, elevation: "612 m", kind: "town" },
  { id: "kochkor-ata", name: "Kochkor-Ata", nativeName: "Кочкор-Ата", ruName: "Кочкор-Ата", ruPrep: "Кочкор-Ате", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.0371, lon: 72.4832, elevation: "618 m", kind: "town" },
  { id: "nookat", name: "Nookat", nativeName: "Ноокат", ruName: "Ноокат", ruPrep: "Ноокате", region: "Osh Region", regionKey: "osh", lat: 40.266, lon: 72.6183, elevation: "1,295 m", kind: "town" },
  { id: "kadamjay", name: "Kadamjay", nativeName: "Кадамжай", ruName: "Кадамжай", ruPrep: "Кадамжае", region: "Batken Region", regionKey: "batken", lat: 40.1277, lon: 71.7235, elevation: "1,027 m", kind: "town" },
  { id: "sulukta", name: "Sulukta", nativeName: "Сүлүктү", ruName: "Сулюкта", ruPrep: "Сулюкте", region: "Batken Region", regionKey: "batken", lat: 39.9365, lon: 69.5678, elevation: "1,251 m", kind: "town" },
  { id: "kok-janggak", name: "Kok-Janggak", nativeName: "Көк-Жаңгак", ruName: "Кок-Джангак", ruPrep: "Кок-Джангаке", region: "Jalal-Abad Region", regionKey: "jalalabad", lat: 41.0303, lon: 73.1961, elevation: "1,315 m", kind: "town" },
  { id: "aidarken", name: "Aidarken", nativeName: "Айдаркен", ruName: "Айдаркен", ruPrep: "Айдаркене", akaRu: "Хайдаркан", akaEn: "Khaydarkan", region: "Batken Region", regionKey: "batken", lat: 39.9432, lon: 71.3418, elevation: "1,928 m", kind: "town" },
  { id: "kaindy", name: "Kaindy", nativeName: "Кайыңды", ruName: "Каинды", ruPrep: "Каинды", region: "Chuy Region", regionKey: "chuy", lat: 42.8247, lon: 73.6759, elevation: "738 m", kind: "town" },
  { id: "shopokov", name: "Shopokov", nativeName: "Шопоков", ruName: "Шопоков", ruPrep: "Шопокове", region: "Chuy Region", regionKey: "chuy", lat: 42.8547, lon: 74.3422, elevation: "745 m", kind: "town" },
  { id: "orlovka", name: "Orlovka", nativeName: "Орловка", ruName: "Орловка", ruPrep: "Орловке", region: "Chuy Region", regionKey: "chuy", lat: 42.7471, lon: 75.5923, elevation: "1,112 m", kind: "town" }
];

// Every place with its own page: the 17 cities first, then towns, then villages.
export const ALL_LOCATIONS = [...KYRGYZSTAN_CITIES, ...KYRGYZSTAN_TOWNS, ...KYRGYZSTAN_VILLAGES];

export const DEFAULT_CITY = KYRGYZSTAN_CITIES[0]; // Bishkek

export const WMO_WEATHER_CODES = {
  0: { labelKey: "cond_sunny", icon: "sun", svg: `<img src="/assets/animated/day.svg" class="weather-anim-icon" width="64" height="64" alt="Sunny">` },
  1: { labelKey: "cond_mainly_clear", icon: "sun-cloud", svg: `<img src="/assets/animated/cloudy-day-1.svg" class="weather-anim-icon" width="64" height="64" alt="Mainly Clear">` },
  2: { labelKey: "cond_partly_cloudy", icon: "cloud-sun", svg: `<img src="/assets/animated/cloudy-day-3.svg" class="weather-anim-icon" width="64" height="64" alt="Partly Cloudy">` },
  3: { labelKey: "cond_overcast", icon: "cloud", svg: `<img src="/assets/animated/cloudy.svg" class="weather-anim-icon" width="64" height="64" alt="Overcast">` },
  45: { labelKey: "cond_foggy", icon: "fog", svg: `<img src="/assets/animated/cloudy.svg" class="weather-anim-icon" width="64" height="64" alt="Foggy">` },
  48: { labelKey: "cond_foggy", icon: "fog", svg: `<img src="/assets/animated/cloudy.svg" class="weather-anim-icon" width="64" height="64" alt="Foggy">` },
  51: { labelKey: "cond_rain", icon: "rain", svg: `<img src="/assets/animated/rainy-4.svg" class="weather-anim-icon" width="64" height="64" alt="Light Rain">` },
  61: { labelKey: "cond_rain", icon: "rain", svg: `<img src="/assets/animated/rainy-5.svg" class="weather-anim-icon" width="64" height="64" alt="Rain">` },
  63: { labelKey: "cond_rain", icon: "rain", svg: `<img src="/assets/animated/rainy-6.svg" class="weather-anim-icon" width="64" height="64" alt="Heavy Rain">` },
  65: { labelKey: "cond_rain", icon: "heavy-rain", svg: `<img src="/assets/animated/rainy-7.svg" class="weather-anim-icon" width="64" height="64" alt="Very Heavy Rain">` },
  71: { labelKey: "cond_snow", icon: "snow", svg: `<img src="/assets/animated/snowy-4.svg" class="weather-anim-icon" width="64" height="64" alt="Light Snow">` },
  73: { labelKey: "cond_snow", icon: "snow", svg: `<img src="/assets/animated/snowy-5.svg" class="weather-anim-icon" width="64" height="64" alt="Snow">` },
  75: { labelKey: "cond_snow", icon: "snow", svg: `<img src="/assets/animated/snowy-6.svg" class="weather-anim-icon" width="64" height="64" alt="Heavy Snow">` },
  80: { labelKey: "cond_rain", icon: "rain-showers", svg: `<img src="/assets/animated/rainy-6.svg" class="weather-anim-icon" width="64" height="64" alt="Rain Showers">` },
  95: { labelKey: "cond_thunder", icon: "thunder", svg: `<img src="/assets/animated/thunder.svg" class="weather-anim-icon" width="64" height="64" alt="Thunder">` }
};

// Complete the provider's precipitation codes; unknown values remain unknown.
for (const [code, equivalent] of Object.entries({53:51,55:51,56:61,57:65,66:61,67:65,77:71,81:63,82:65,85:71,86:75,96:95,99:95})) {
  WMO_WEATHER_CODES[code] = WMO_WEATHER_CODES[equivalent];
}
