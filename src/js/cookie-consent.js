import { storage } from './storage.js';
import { getCurrentLang, TRANSLATIONS } from './i18n.js';

// A notice, not a consent gate: Google Analytics and Yandex Metrica load on every
// page (owner's decision, 2026-12-08). The banner says so plainly and is shown
// until the visitor dismisses it.
export function initCookieConsent() {
  if (storage.getItem('pogoda_cookie_consent')) return;

  const lang = getCurrentLang() || 'EN';
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.EN;
  const prefix = lang === 'KG' ? '' : `/${lang.toLowerCase()}`;
  const text = dict.cookie_text.replace("href='/privacy'", `href='${prefix}/privacy'`);

  const banner = document.createElement('div');
  banner.id = 'cookieConsentBanner';
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookies');
  banner.innerHTML = `
    <p id="cookieText">${text}</p>
    <button id="cookieAcceptBtn" type="button" class="btn-primary cookie-btn">${dict.cookie_btn}</button>
  `;

  document.body.appendChild(banner);

  document.getElementById('cookieAcceptBtn').addEventListener('click', () => {
    storage.setItem('pogoda_cookie_consent', 'true');
    banner.classList.add('hide');
    setTimeout(() => banner.remove(), 300);
  });
}
