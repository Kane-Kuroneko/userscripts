import { randomMs } from '../../core/timing';
import { canSave, fileName, type GallerySlide } from './media';

interface SaveOptions {
   manualSave?: (blob: Blob, filename: string) => Promise<void>;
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
   const jobs = [...new Set(indexes)].map(index => ({ index, slide: slides[index] })).filter(job => job.slide && canSave(job.slide));
   if (!jobs.length) throw Error('Nothing to save');
   for (let position = 0; position < jobs.length; position += 1) {
      onProgress?.(position + 1, jobs.length);
      const job = jobs[position];
      const filename = options.name?.(job.index, job.slide) || fileName(tweetId, job.index, job.slide.downloadUrl, job.slide.kind);
      await saveFile(job.slide, filename, options.manualSave);
      options.onSaved?.(job.index, job.slide);
   }
}

export async function imageBlob(slide: GallerySlide): Promise<Blob> {
   if (slide.kind !== 'photo' || !canSave(slide)) throw Error('Not an image');
   return fetchBlob(slide);
}

// Share simultaneous reads and saves. Settled tasks release the Blob and allow later retries.
const transfers = new Map<string, Promise<Blob>>();
const saves = new Map<string, Promise<void>>();
let tail = Promise.resolve();
function fetchBlob(slide: GallerySlide): Promise<Blob> {
   if (!canSave(slide)) return Promise.reject(Error('Unsupported media URL'));
   const { downloadUrl, kind } = slide;
   const pending = transfers.get(downloadUrl);
   if (pending) return pending;
   const job = tail.then(async () => {
      const delay = randomMs(220, 480);
      await new Promise(resolve => setTimeout(resolve, delay));
      return requestFile(downloadUrl, kind);
   }).finally(() => transfers.delete(downloadUrl));
   transfers.set(downloadUrl, job);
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

function supportsBlobDownload() {
   const info = GM.info;
   if (info?.scriptHandler !== 'Tampermonkey' || info.downloadMode === 'disabled' || typeof GM.download !== 'function') return false;
   const [major, minor, build] = (info.version ?? '').split('.').map(Number);
   return major > 5 || (major === 5 && (minor > 4 || (minor === 4 && build >= 6226)));
}

function saveFile(slide: GallerySlide, filename: string, manualSave: SaveOptions['manualSave']) {
   const key = slide.downloadUrl;
   const pending = saves.get(key);
   if (pending) return pending;
   const job = fetchBlob(slide).then(async blob => {
      if (supportsBlobDownload()) {
         try {
            // Blob support landed in Tampermonkey 5.4.6226, ahead of the installed types.
            const file = { url: blob, name: filename };
            await GM.download(file as unknown as Tampermonkey.DownloadRequest);
            return;
         } catch (error) {
            const reason = (error as Tampermonkey.DownloadErrorResponse | null)?.error;
            if (!reason || !['not_enabled', 'not_supported', 'not_permitted', 'not_whitelisted'].includes(reason)) throw error;
         }
      }
      if (!manualSave) throw Error('Manual save unavailable');
      await manualSave(blob, filename);
   }).finally(() => saves.delete(key));
   saves.set(key, job);
   return job;
}
