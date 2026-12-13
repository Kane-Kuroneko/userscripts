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
   });
   let sequence = 0;

   const open = (slides: readonly GallerySlide[], start: number, tweetId = '', resumeAt = 0) => {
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
      });
      return sequence;
   };
   const replace = (token: number, slides: readonly GallerySlide[]) => {
      if (!store.opened || store.token !== token || !slides.length) return;
      setState({ slides: slides.map(slide => ({ ...slide })) });
   };
   const close = () => {
      if (!store.opened) return;
      setState({ opened: false, slides: [], start: 0, tweetId: '', resumeAt: 0 });
   };
   return { store, open, replace, close };
});
