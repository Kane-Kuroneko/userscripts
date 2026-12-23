/**
 * 时间线上的简介插在对应的姓名行下面。
 * 引用卡里的姓名往往没有指向资料页的链接，只能从 @用户名 读出账号。
 */

export const readHandle = (cell: HTMLElement): string => {
   const exactHandle = (node: Element): string => {
      if (node.querySelector('span, a')) return '';
      return (node.textContent ?? '').trim().match(/^@([A-Za-z0-9_]{1,20})$/)?.[1] ?? '';
   };
   for (const link of cell.querySelectorAll('a[href^="/"]')) {
      const matched = (link.getAttribute('href') ?? '').match(/^\/([A-Za-z0-9_]{1,20})(?:$|\?)/);
      if (matched) return matched[1];
   }

   const labeled = Array.from(cell.querySelectorAll('span, a')).flatMap(node => {
      const handle = exactHandle(node);
      return handle ? [{ node, handle }] : [];
   });
   const time = cell.querySelector('time');
   const besideTime = time
      ? labeled.find(({ node }) => {
         let parent = node.parentElement;
         while (parent && parent !== cell) {
            if (parent.contains(time)) return true;
            parent = parent.parentElement;
         }
         return false;
      })
      : undefined;
   return besideTime?.handle ?? labeled[labeled.length - 1]?.handle ?? '';
};

/** 引用卡用的是 48px 小图。放大到 40px 后换成和时间线头像相同的 96px 图。 */
export const largerAvatarSrc = (src: string): string =>
   src.replace(/_normal(\.[a-z0-9]+)(\?[^#]*)?$/i, '_x96$1$2');

/** 插到姓名行所在纵向容器的下一行。同一篇文章里的另一位作者不受影响。 */
export const mountBio = (cell: HTMLElement, bio: string): boolean => {
   /** 姓名行和头像在同一行时，这是引用卡，不是左侧头像栏。 */
   const quoteAvatar = (start: HTMLElement): HTMLElement | null => {
      const scope = start.closest('article');
      let node: HTMLElement | null = start;
      while (node) {
         const parent: HTMLElement | null = node.parentElement;
         if (!parent || parent === document.body || (scope && !scope.contains(parent))) return null;
         const avatar = Array.from(parent.children).find((child): child is HTMLElement =>
            child instanceof HTMLElement && child.getAttribute('data-testid') === 'Tweet-User-Avatar');
         if (avatar) return avatar;
         node = parent;
      }
      return null;
   };
   const sharpenQuoteAvatar = (avatar: HTMLElement): void => {
      const size = Math.round(avatar.getBoundingClientRect().width);
      if (size > 0 && size < 36) avatar.style.setProperty('--tn-avatar-size', String(size));
      const img = avatar.querySelector('img');
      if (!(img instanceof HTMLImageElement)) return;
      const next = largerAvatarSrc(img.src);
      if (!next || next === img.src) return;
      const probe = new Image();
      probe.onload = () => {
         if (img.isConnected && largerAvatarSrc(img.src) === next) img.src = next;
      };
      probe.src = next;
   };
   const scope = cell.closest('article');
   let container: HTMLElement | null = cell.parentElement;
   while (container && container !== document.body) {
      if (scope && !scope.contains(container)) return false;
      if (getComputedStyle(container).flexDirection === 'column') break;
      container = container.parentElement;
   }
   if (!container || container === document.body || (scope && !scope.contains(container))) return false;

   const branch = Array.from(container.children).find(child => child.contains(cell));
   if (!(branch instanceof HTMLElement)) return false;
   if (branch.nextElementSibling?.hasAttribute('data-tn-timeline-bio')) return false;

   const avatar = quoteAvatar(cell);
   if (avatar) sharpenQuoteAvatar(avatar);

   const signature = document.createElement('div');
   signature.className = 'tn-signature';
   signature.dataset.tnTimelineBio = '';
   signature.textContent = bio;
   signature.title = bio;
   container.insertBefore(signature, branch.nextSibling);
   return true;
};
