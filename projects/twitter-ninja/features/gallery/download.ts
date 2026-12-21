import { randomMs } from '../../core/timing';
import { canSave, fileName, type GallerySlide } from './media';

interface SaveOptions {
   name?: (index: number, slide: GallerySlide) => string;
   onSaved?: (index: number, slide: GallerySlide) => void;
}

export async function saveSlides(
   slides: readonly GallerySlide[],
   tweetId: string,
   indexes: readonly number[],
   onProgress?: (done: number, total: number) => void,
   options: SaveOptions = {},
): Promise<void> {
   const jobs = indexes.map(index => ({ index, slide: slides[index] })).filter(job => job.slide && canSave(job.slide));
   if (!jobs.length) throw Error('Nothing to save');
   for (let position = 0; position < jobs.length; position += 1) {
      onProgress?.(position + 1, jobs.length);
      const job = jobs[position];
      const filename = options.name?.(job.index, job.slide) || fileName(tweetId, job.index, job.slide.downloadUrl, job.slide.kind);
      saveBlob(await fetchBlob(job.slide), filename);
      options.onSaved?.(job.index, job.slide);
   }
}

export async function imageBlob(slide: GallerySlide): Promise<Blob> {
   if (slide.kind !== 'photo' || !canSave(slide)) throw Error('Not an image');
   return fetchBlob(slide);
}

// One queue for timeline, drawer and gallery. Each transfer, including the first,
// waits after the previous transfer settles. A failed job cannot poison the queue.
let tail = Promise.resolve();
function fetchBlob(slide: GallerySlide): Promise<Blob> {
   if (!canSave(slide)) return Promise.reject(Error('Unsupported media URL'));
   const { downloadUrl, kind } = slide;
   const job = tail.then(async () => {
      const delay = randomMs(220, 480);
      await new Promise(resolve => setTimeout(resolve, delay));
      return requestFile(downloadUrl, kind);
   });
   tail = job.then(() => undefined, () => undefined);
   return job;
}

async function requestFile(url: string, kind: GallerySlide['kind']): Promise<Blob> {
   const response = await GM.xmlHttpRequest({
      method: 'GET',
      url,
      responseType: 'blob',
      anonymous: true,
      redirect: 'error',
      timeout: 120000,
   });
   if (response.finalUrl && response.finalUrl !== url) throw Error('Unexpected redirect');
   if (response.status < 200 || response.status >= 300) throw Error(String(response.status || 'download failed'));
   if (!(response.response instanceof Blob) || response.response.size === 0) throw Error('Empty file');
   const mime = kind === 'photo' ? /^image\/(?:jpeg|png|webp|avif|gif)$/i : /^video\/mp4$/i;
   if (!mime.test(response.response.type)) throw Error('Unexpected media type');
   return response.response;
}

function saveBlob(blob: Blob, filename: string) {
   const objectUrl = URL.createObjectURL(blob);
   const anchor = document.createElement('a');
   anchor.href = objectUrl;
   anchor.download = filename;
   anchor.rel = 'noopener';
   document.body.appendChild(anchor);
   anchor.click();
   anchor.remove();
   window.setTimeout(() => URL.revokeObjectURL(objectUrl), randomMs(4000, 5000));
}
