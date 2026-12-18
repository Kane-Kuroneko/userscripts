import { canSave, type GallerySlide } from './media';

export async function saveFile(slide: GallerySlide, filename: string) {
   if (!canSave(slide)) throw Error('Unsupported media URL');
   const response = await GM.xmlHttpRequest({
      method: 'GET',
      url: slide.downloadUrl,
      responseType: 'blob',
      anonymous: true,
      redirect: 'error',
      timeout: 120000,
   });
   if (response.finalUrl && response.finalUrl !== slide.downloadUrl) throw Error('Unexpected redirect');
   if (response.status < 200 || response.status >= 300) throw Error(String(response.status || 'download failed'));
   if (!(response.response instanceof Blob) || response.response.size === 0) throw Error('Empty file');
   const mime = slide.kind === 'photo' ? /^image\/(?:jpeg|png|webp|avif|gif)$/i : /^video\/mp4$/i;
   if (!mime.test(response.response.type)) throw Error('Unexpected media type');
   saveBlob(response.response, filename);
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
