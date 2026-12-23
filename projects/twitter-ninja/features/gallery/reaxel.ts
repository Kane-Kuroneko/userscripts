import { createReaxable, reaxel } from 'reaxes';
import type { GallerySlide } from './media';

export const reaxel_Gallery = reaxel(() => {
   const { store, setState } = createReaxable({
      opened: false,
      slides: [] as GallerySlide[],
      start: 0,
      tweetId: '',
      token: 0,
      resumeAt: 0,
      /** 从时间线的图片或视频同时打开抽屉时，左上角关闭要一起关掉抽屉。 */
      dismissDrawer: false,
   });
   let sequence = 0;

   const open = (slides: readonly GallerySlide[], start: number, tweetId = '', resumeAt = 0, dismissDrawer = false) => {
      const next = slides.filter(slide => slide.full || slide.thumb || slide.downloadUrl);
      if (!next.length) return 0;
      sequence += 1;
      setState({
         opened: true,
         slides: next,
         start: Math.min(Math.max(0, start), next.length - 1),
         tweetId,
         token: sequence,
         resumeAt: Number.isFinite(resumeAt) && resumeAt > 0 ? resumeAt : 0,
         dismissDrawer,
      });
      return sequence;
   };
   const replace = (token: number, slides: readonly GallerySlide[], tweetId = '') => {
      if (!store.opened || store.token !== token || !slides.length) return;
      setState({
         slides: slides.map(slide => ({ ...slide })),
         ...(tweetId ? { tweetId } : {}),
      });
   };
   const close = () => {
      if (!store.opened) return;
      setState({ opened: false, slides: [], start: 0, tweetId: '', resumeAt: 0, dismissDrawer: false });
   };
   return { store, open, replace, close };
});
