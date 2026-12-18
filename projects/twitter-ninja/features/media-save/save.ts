import { saveFile } from '../gallery/download';
import type { GallerySlide } from '../gallery/media';
import { downloadHistory } from './history';
import { downloadNames, mediaIdentity } from './name';
import { stampFromScope } from './stamp';

export async function saveMedia(scope: Element, slides: GallerySlide[], index: number) {
   const names = downloadNames(slides.map((slide, position) => ({
      index: position, url: slide.downloadUrl, kind: slide.kind,
   })), stampFromScope(scope));
   const filename = names.get(index);
   if (!filename) throw Error('Missing file');
   const slide = slides[index];
   await saveFile(slide, filename);
   downloadHistory.remember([mediaIdentity(slide.downloadUrl)]);
}
