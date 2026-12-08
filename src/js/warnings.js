// Pogoda Kg - /warnings. The page is written by build.js from the morning copy of
// Kyrgyzhydromet's warnings; this only sets up the shared header and widgets.
import { initTheme } from './theme.js';
import { initLangSwitcher } from './i18n.js';
import { initMiniWeather, refreshMiniWeather } from './mini-weather.js';

document.addEventListener('DOMContentLoaded', () => { initTheme(); initMiniWeather(); initLangSwitcher(lang => refreshMiniWeather(lang)); });
