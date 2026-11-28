import { messages, resolveLocale, translate } from './catalog';
import { reaxel_Settings } from '../services/settings.service';

export function language() {
   if (reaxel_Settings.store.language !== 'auto') return reaxel_Settings.store.language;
   return resolveLocale([document.documentElement?.lang || '', ...navigator.languages, navigator.language]);
}

export const t = (key: keyof typeof messages, params?: Record<string, string | number>) => translate(language(), key, params);
