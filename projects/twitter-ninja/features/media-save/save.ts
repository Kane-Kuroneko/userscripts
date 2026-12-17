/**
 * 按作者、日期和媒体号命名，保存成功后记下这个媒体。
 */

import { saveSlides } from '../gallery/download';
import { downloadHistory } from './history';
import { downloadNames, mediaIdentity, type MediaStamp } from './name';
import type { SavePack } from './locate';
import { stampFor } from './stamp';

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
      name: index => names.get(index) ?? '',
      onSaved: (_index, slide) => downloadHistory.remember([mediaIdentity(slide.downloadUrl) || mediaIdentity(slide.thumb) || mediaIdentity(slide.full)]),
   });
}
