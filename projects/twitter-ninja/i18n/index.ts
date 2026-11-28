import { messages, resolveLocale, translate } from './catalog';
import { reaxel_Settings } from '../state/settings';
import { createReaxable } from 'reaxes';

const resolvePageLanguage = () => resolveLocale([document.documentElement?.lang || '', ...navigator.languages, navigator.language]);
const pageLanguage = createReaxable({ locale: resolvePageLanguage() });

export function observePageLanguage() {
   const refresh = () => pageLanguage.setState({ locale: resolvePageLanguage() });
   refresh();
   new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
   window.addEventListener('languagechange', refresh);
}

export function language() {
   if (reaxel_Settings.store.language !== 'auto') return reaxel_Settings.store.language;
   return pageLanguage.store.locale;
}

export const t = (key: keyof typeof messages, params?: Record<string, string | number>) => translate(language(), key, params);
