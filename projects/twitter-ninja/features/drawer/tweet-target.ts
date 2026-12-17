const quoteSelector = '[data-testid="quoteTweet"], div[role="link"], a[href*="/status/"]:has([data-testid="tweetText"])';

/** 这些点击留给原有控件。抽屉监听在捕获阶段，按钮自己的 stopPropagation 来不及拦住它。 */
export const keepsTimelineClick = (target: Element): boolean => {
   const button = target.closest('button, [role="button"]');
   const text = (button?.getAttribute('aria-label') || button?.textContent || '').replace(/\s+/g, ' ').trim();
   if (text === 'Show original' || text === 'Translate post' || text === 'Show translation' || text === 'Hide translated post' || text.startsWith('Translated from ')) return true;
   return !!target.closest('.tn-timeline-block, .tn-quick-block, [data-testid="card.wrapper"], [data-testid="reply"], [data-testid="retweet"], [data-testid="unretweet"], [data-testid="like"], [data-testid="unlike"], [data-testid="bookmark"], [data-testid="removeBookmark"], [data-testid="caret"]');
};

export const closestQuote = (target: Element): HTMLElement | null => {
   const box = target.closest<HTMLElement>(quoteSelector);
   if (!box || box.closest('[data-testid="card.wrapper"]')) return null;
   return box.matches('[data-testid="quoteTweet"], a[href]') || box.querySelector('time, [data-testid="Tweet-User-Avatar"]') ? box : null;
};

export const statusId = (anchor: Element | null): string => {
   const href = anchor?.getAttribute('href');
   if (!href) return '';
   try {
      const url = new URL(href, location.origin);
      if (!['https://x.com', 'https://twitter.com'].includes(url.origin)) return '';
      return url.pathname.match(/^\/(?:[\w]+|i\/web)\/status\/(\d+)(?:\/)?$/)?.[1] ?? '';
   } catch {
      return '';
   }
};

export const quotedId = (box: HTMLElement): string => {
   const permalink = statusId(box) || statusId(box.querySelector('time')?.closest('a[href]') ?? null);
   if (permalink) return permalink;
   const media = box.querySelector('[data-testid="tweetPhoto"], [data-testid="videoPlayer"]')?.closest('a[href]');
   return media?.getAttribute('href')?.match(/^\/[\w]+\/status\/(\d+)\/(?:photo|video)\/\d+\/?$/)?.[1] ?? '';
};

export const articleId = (article: HTMLElement): string => {
   for (const time of Array.from(article.querySelectorAll('time'))) {
      if (closestQuote(time)) continue;
      const id = statusId(time.closest('a[href]'));
      if (id) return id;
   }
   return '';
};
