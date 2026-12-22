import { localBlob, requireCurrent, type LocalGroup } from '../media-save/local';
import { fileName } from './media';

interface SaveOptions {
   manualSave?: (blob: Blob, filename: string) => Promise<void>;
   name?: (index: number) => string;
   onSaved?: (index: number) => void;
}

const saves = new Map<string, Promise<void>>();

export async function saveSlides(
   group: LocalGroup,
   indexes: readonly number[],
   onProgress?: (done: number, total: number) => void,
   options: SaveOptions = {},
): Promise<void> {
   const jobs = [...new Set(indexes)];
   if (!jobs.length || jobs.some(index => !group.files[index])) throw Error('Nothing to save');
   for (const [position, index] of jobs.entries()) {
      requireCurrent(group);
      onProgress?.(position + 1, jobs.length);
      const { src, kind } = group.files[index];
      let job = saves.get(src);
      if (!job) {
         const filename = options.name?.(index) || fileName(group.tweetId, index, src, kind);
         job = localBlob(group, index).then(blob => {
            requireCurrent(group);
            const extension = blob.type.split('/')[1].replace('jpeg', 'jpg');
            return saveFile(blob, filename.replace(/\.[^.]+$/, '.' + extension), options.manualSave);
         }).finally(() => saves.delete(src));
         saves.set(src, job);
      }
      await job;
      options.onSaved?.(index);
   }
}

function supportsBlobDownload() {
   const info = GM.info;
   if (info?.scriptHandler !== 'Tampermonkey' || info.downloadMode === 'disabled' || typeof GM.download !== 'function') return false;
   const [major, minor, build] = (info.version ?? '').split('.').map(Number);
   return major > 5 || (major === 5 && (minor > 4 || (minor === 4 && build >= 6226)));
}

async function saveFile(blob: Blob, filename: string, manualSave: SaveOptions['manualSave']) {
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
}
