import { t } from '../../i18n';

export const openPostInGrok = (postId: string): void => {
   const url = new URL('https://x.com/i/grok');
   url.searchParams.set('text', `${t('prompt')} https://x.com/i/web/status/${postId}`);
   window.open(url.href, '_blank', 'popup,noopener,noreferrer,width=720,height=800');
};
