/**
 * 图片和视频走公开 CDN。页面 fetch 被跨域拦住时，再用已声明的 GM 请求。
 */

import { canSave, fileName, type GallerySlide } from './media';

export async function saveSlides(
   slides: readonly GallerySlide[],
   tweetId: string,
   indexes: readonly number[],
   onProgress?: (done: number, total: number) => void,
): Promise<void> {
   const jobs = indexes.map(index => ({ index, slide: slides[index] })).filter(job => job.slide && canSave(job.slide));
   if (!jobs.length) throw Error('Nothing to save');
   for (let position = 0; position < jobs.length; position += 1) {
      onProgress?.(position + 1, jobs.length);
      const job = jobs[position];
      const blob = await fetchBlob(job.slide.downloadUrl);
      saveBlob(blob, fileName(tweetId, job.index, job.slide.downloadUrl, job.slide.kind));
      if (position < jobs.length - 1) await wait(180);
   }
}

export async function imageBlob(slide: GallerySlide): Promise<Blob> {
   if (slide.kind !== 'photo' || !canSave(slide)) throw Error('Not an image');
   const blob = await fetchBlob(slide.downloadUrl);
   if (!blob.type.startsWith('image/')) throw Error(blob.type || 'Not an image');
   return blob;
}

async function fetchBlob(url: string): Promise<Blob> {
   try {
      const response = await fetch(url, { credentials: 'omit', mode: 'cors' });
      if (response.ok) {
         const blob = await response.blob();
         if (blob.size > 0) return blob;
      }
   } catch { /* CDN 未开放跨域时改走脚本请求 */ }
   const response = await GM.xmlHttpRequest({
      method: 'GET',
      url,
      responseType: 'blob',
      anonymous: true,
      timeout: 120000,
   });
   if (response.status < 200 || response.status >= 300) throw Error(String(response.status || 'download failed'));
   if (!(response.response instanceof Blob) || response.response.size === 0) throw Error('Empty file');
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
   window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
}

function wait(ms: number) {
   return new Promise(resolve => window.setTimeout(resolve, ms));
}
