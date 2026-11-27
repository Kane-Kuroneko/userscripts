import { messages, resolveLocale, translate } from './catalog';

export function language() {
   return resolveLocale([document.documentElement?.lang || '', ...navigator.languages, navigator.language]);
}

export const t = (key: keyof typeof messages, params?: Record<string, string | number>) => translate(language(), key, params);
