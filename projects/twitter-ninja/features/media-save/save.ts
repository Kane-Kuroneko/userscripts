/**
 * 按作者、日期和媒体号命名，保存成功后记下这个媒体。
 */

import { saveSlides } from '../gallery/download';
import { randomMs } from '../../core/timing';
import { t } from '../../i18n';
import { downloadHistory } from './history';
import { downloadNames, mediaIdentity, type MediaStamp } from './name';
import type { SavePack } from './locate';
import { stampFor } from './stamp';

// Managers without Blob support can still save the same verified file locally.
async function manualSave(blob: Blob, filename: string) {
   const dialog = document.createElement('dialog');
   dialog.className = 'tn-save-confirm';
   dialog.setAttribute('aria-label', t('download'));
   const link = document.createElement('a');
   link.download = filename;
   link.textContent = t('download') + ' · ' + filename;
   const close = document.createElement('button');
   close.textContent = t('close');
   close.type = 'button';
   dialog.append(link, close);
   const url = URL.createObjectURL(blob);
   link.href = url;
   const cancel = () => dialog.close();
   try {
      document.body.append(dialog);
      window.addEventListener('pagehide', cancel);
      await new Promise<void>(resolve => {
         dialog.onclose = () => resolve();
         close.onclick = cancel;
         link.onclick = event => {
            if (!event.isTrusted || event.defaultPrevented) return false;
            dialog.close('download');
         };
         dialog.showModal();
      });
      if (dialog.returnValue !== 'download') throw new DOMException('Download cancelled', 'AbortError');
   } finally {
      window.removeEventListener('pagehide', cancel);
      dialog.remove();
      if (dialog.returnValue === 'download') window.setTimeout(() => URL.revokeObjectURL(url), randomMs(4000, 5000));
      else URL.revokeObjectURL(url);
   }
}

export async function saveMedia(
   pack: SavePack,
   indexes: readonly number[],
   onProgress?: (done: number, total: number) => void,
): Promise<void> {
   const stamp: MediaStamp = pack.stamp ?? stampFor(pack.tweetId);
   const names = downloadNames(
      pack.slides.map((slide, index) => ({ index, url: slide.downloadUrl || slide.thumb || slide.full, kind: slide.kind })),
      stamp,
   );
   await saveSlides(pack.slides, pack.tweetId, indexes, onProgress, {
      manualSave,
      name: index => names.get(index) ?? '',
      onSaved: (_index, slide) => downloadHistory.remember([mediaIdentity(slide.downloadUrl) || mediaIdentity(slide.thumb) || mediaIdentity(slide.full)]),
   });
}
