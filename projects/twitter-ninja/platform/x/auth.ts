/**
 * X (Twitter) 会话凭证读取
 * 所有请求都复用站内 cookie 与 bearer，不引入额外登录态。
 */

export const BEARER_TOKEN =
   'AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA';

const readCookie = (name: string): string => {
   const prefix = `${name}=`;
   const entry = document.cookie
      .split(';')
      .map(part => part.trim())
      .find(part => part.startsWith(prefix));
   return entry ? entry.slice(prefix.length) : '';
};

export const getCsrfToken = (): string => readCookie('ct0');

export const getCurrentUserId = (): string => {
   const twid = decodeURIComponent(readCookie('twid'));
   const matched = twid.match(/u=(\d+)/);
   return matched?.[1] ?? '';
};

export const getCurrentScreenName = (): string => {
   const link =
      (document.querySelector('a[data-testid="AppTabBar_Profile_Link"]') as HTMLAnchorElement | null) ??
      (document.querySelector('a[aria-label="Profile"][href^="/"]') as HTMLAnchorElement | null);
   const href = link?.getAttribute('href') ?? '';
   return href.replace(/^\//, '').split(/[/?]/)[0];
};

export const buildHeaders = (options?: { json?: boolean }): Record<string, string> => {
   const headers: Record<string, string> = {
      authorization: `Bearer ${BEARER_TOKEN}`,
      'x-twitter-active-user': 'yes',
      'x-twitter-auth-type': 'OAuth2Session',
      'x-twitter-client-language': 'en',
   };

   const csrfToken = getCsrfToken();
   if (csrfToken) {
      headers['x-csrf-token'] = csrfToken;
   }
   if (options?.json) {
      headers['content-type'] = 'application/json';
   }
   return headers;
};
