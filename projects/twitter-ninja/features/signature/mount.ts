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
