// /informer: builds the embed code for the free weather widget (/widget/<city>) and
// keeps the preview in step with the chosen city, language and style.
import { initTheme } from './theme.js';
import { initLangSwitcher } from './i18n.js';

const PREFIX = { KG: '', RU: '/ru', EN: '/en' };
const TITLE = {
  KG: name => `Аба ырайы: ${name} — Pogoda.kg информери`,
  RU: name => `Погода: ${name} — информер Pogoda.kg`,
  EN: name => `${name} weather — Pogoda.kg informer`
};

function setup() {
  const city = document.getElementById('informerCity');
  const lang = document.getElementById('informerLang');
  const theme = document.getElementById('informerTheme');
  const frame = document.getElementById('informerFrame');
  const code = document.getElementById('informerCode');
  const copy = document.getElementById('informerCopy');
  if (!city || !lang || !theme || !frame || !code) return;

  const render = () => {
    const option = city.selectedOptions[0];
    const name = option.dataset[`name${lang.value[0]}${lang.value[1].toLowerCase()}`] || option.textContent;
    const path = `${PREFIX[lang.value]}/widget/${city.value}${theme.value === 'light' ? '?theme=light' : ''}`;
    const title = TITLE[lang.value](name).replace(/"/g, '&quot;');
    frame.src = path;
    frame.title = title;
    code.value = `<iframe src="https://pogoda.kg${path}" width="300" height="140" style="border:0;max-width:100%;border-radius:16px" title="${title}" loading="lazy"></iframe>\n`
      + `<p style="margin:4px 0 0;font-size:12px"><a href="https://pogoda.kg${PREFIX[lang.value]}/${city.value}">Pogoda.kg</a></p>`;
  };
  [city, lang, theme].forEach(select => select.addEventListener('change', render));
  render();

  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.value);
    } catch {
      code.select();
      document.execCommand('copy');
    }
    const label = copy.textContent;
    copy.textContent = copy.closest('[data-copied]')?.dataset.copied || label;
    setTimeout(() => { copy.textContent = label; }, 2000);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initLangSwitcher();
  setup();
});
