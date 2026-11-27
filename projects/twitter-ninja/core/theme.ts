/**
 * 判断 X 当前是浅色还是深色主题
 */

export const isDarkTheme = (): boolean => {
   try {
      const background = getComputedStyle(document.body).backgroundColor;
      const matched = background.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (matched) {
         const red = Number(matched[1]);
         const green = Number(matched[2]);
         const blue = Number(matched[3]);
         return red * 0.299 + green * 0.587 + blue * 0.114 < 128;
      }
   } catch {
      /* 读不到样式时退回系统偏好 */
   }
   return window.matchMedia('(prefers-color-scheme: dark)').matches;
};
