// X 的主题同时影响根节点、信息流挂件和挂到 body 下的浮层。
function pageTheme() {
   const root = document.documentElement;
   const theme = root.dataset.theme || document.body.dataset.theme;
   const background = getComputedStyle(document.body).backgroundColor;
   if (theme === 'dim' || background === 'rgb(21, 32, 43)') return 'dim';
   if (theme === 'light' || theme === 'dark') return theme;

   // 兼容仅在 body 上设置背景色的旧版页面。透明背景下读取页面配色偏好。
   for (const color of [background, getComputedStyle(root).backgroundColor]) {
      const rgb = color.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/);
      if (!rgb || Number(rgb[4]) === 0) continue;
      const brightness = Number(rgb[1]) * 0.299 + Number(rgb[2]) * 0.587 + Number(rgb[3]) * 0.114;
      return brightness < 128 ? 'dark' : 'light';
   }
   const scheme = getComputedStyle(root).colorScheme;
   if (scheme === 'light' || scheme === 'dark') return scheme;
   return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function observePageTheme() {
   const sync = () => {
      const theme = pageTheme();
      if (document.body.dataset.tnTheme !== theme) document.body.dataset.tnTheme = theme;
   };
   const observer = new MutationObserver(sync);
   const options = { attributeFilter: ['data-theme', 'class', 'style'] };
   observer.observe(document.documentElement, options);
   observer.observe(document.body, options);
   window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', sync);
   sync();
}
