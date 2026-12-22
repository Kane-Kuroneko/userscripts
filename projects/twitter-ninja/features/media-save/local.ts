import { loadedEntities } from '../../platform/x/page-runtime';
import { onReadingSurface, visibleContent } from '../../platform/x/surface';
import { hasMediaUrl, ownedMedia, slideFromNode, type GalleryKind, type GallerySlide } from '../gallery/media';
import { resolveScopeId } from './locate';
import { mediaIdentity } from './name';

type NativeMedia = HTMLImageElement | HTMLVideoElement;

export interface LocalFile {
   node: NativeMedia;
   src: string;
   kind: GalleryKind;
   cached?: Blob;
}

export interface LocalGroup {
   scope: Element;
   tweetId: string;
   files: LocalFile[];
}

// A URL in X's post data, a poster or a playable video does not establish file availability.
function loaded(node: NativeMedia): boolean {
   if (!node.isConnected || !node.currentSrc || !visibleContent(node)) return false;
   if (node instanceof HTMLImageElement) return node.complete && node.naturalWidth > 0 && node.naturalHeight > 0;
   const { buffered, duration } = node;
   return !node.error && node.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA
      && Number.isFinite(duration) && duration > 0 && buffered.length === 1
      && buffered.start(0) === 0 && buffered.end(0) >= duration;
}

function readablePixels(image: HTMLImageElement): boolean {
   try {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const context = canvas.getContext('2d');
      if (!context) return false;
      context.drawImage(image, 0, 0, 1, 1);
      context.getImageData(0, 0, 1, 1);
      return true;
   } catch {
      return false;
   }
}

// CacheStorage.match only looks in existing local caches. A miss must stay a miss.
async function cachedFile(src: string, kind: GalleryKind): Promise<Blob | undefined> {
   const response = await window.caches?.match(src);
   if (!response || response.status !== 200 || response.redirected || response.url !== src || response.headers.has('content-range')) return;
   const blob = await response.blob();
   const allowed = kind === 'photo' ? /^image\/(jpeg|png|webp|avif|gif)$/ : /^video\/mp4$/;
   const length = response.headers.get('content-length');
   if (length && !response.headers.has('content-encoding') && Number(length) !== blob.size) return;
   if (blob.size && allowed.test(blob.type)) return blob;
}

interface FileCheck {
   src: string;
   kind: GalleryKind;
   file?: LocalFile;
}

const checks = new WeakMap<NativeMedia, FileCheck>();

function localFile(node: NativeMedia, kind: GalleryKind, refresh: () => void): LocalFile | undefined {
   if (!loaded(node)) {
      checks.delete(node);
      return;
   }
   const src = node.currentSrc;
   const previous = checks.get(node);
   if (previous?.src === src && previous.kind === kind) return previous.file;
   const check: FileCheck = { src, kind };
   checks.set(node, check);
   if (node instanceof HTMLImageElement && readablePixels(node)) {
      check.file = { node, src, kind };
      return check.file;
   }
   void cachedFile(src, kind).then(cached => {
      if (!cached || checks.get(node) !== check || node.currentSrc !== src || !loaded(node)) return;
      check.file = { node, src, kind, cached };
      refresh();
   }).catch(() => { /* Private browsing or a blocked cache leaves the control hidden. */ });
}

function nativeNodes(scope: Element, tweetId: string): NativeMedia[] {
   if (!scope.isConnected || !scope.closest('main') || scope.closest('#twitter-ninja-root, .tn-save-host')) return [];
   if (scope.querySelector('[data-testid="previewInterstitial"]')) return [];
   const nodes = ownedMedia(scope, true);
   const post = loadedEntities()?.tweets?.entities?.[tweetId];
   const expected = post?.extended_entities?.media ?? post?.entities?.media;
   if (expected?.length && expected.length !== nodes.length) return [];
   const result: NativeMedia[] = [];
   for (const host of nodes) {
      const slide = slideFromNode(host)[0];
      if (!slide || !hasMediaUrl(slide)) return [];
      const node = host instanceof HTMLImageElement ? host : host.querySelector(slide.kind === 'photo' ? 'img' : 'video');
      if (!(node instanceof HTMLImageElement || node instanceof HTMLVideoElement)) return [];
      if (!hasMediaUrl({ ...slide, downloadUrl: node.currentSrc })) return [];
      const id = mediaIdentity(node.currentSrc);
      if (!id || id !== mediaIdentity(slide.downloadUrl)) return [];
      const item = expected?.[result.length];
      if (node instanceof HTMLImageElement) {
         if (host.querySelector('video, [data-testid="playButton"]')) return [];
         if (item?.type && item.type !== 'photo') return [];
         if (item?.media_url_https && id !== mediaIdentity(item.media_url_https)) return [];
      } else if (item?.type === 'photo') return [];
      result.push(node);
   }
   return result;
}

export function readGroup(scope: Element, refresh: () => void): LocalGroup | undefined {
   const tweetId = resolveScopeId(scope);
   if (!tweetId) return;
   const nodes = nativeNodes(scope, tweetId);
   if (!nodes.length) return;
   const files: LocalFile[] = [];
   for (const node of nodes) {
      const kind = node instanceof HTMLImageElement ? 'photo' : 'video';
      const file = localFile(node, kind, refresh);
      if (!file) return;
      files.push(file);
   }
   return { scope, tweetId, files };
}

export function matchesSlides(group: LocalGroup, slides: readonly GallerySlide[]) {
   return group.files.length === slides.length && group.files.every((file, index) => {
      const slide = slides[index];
      return (file.kind === 'photo') === (slide.kind === 'photo')
         && mediaIdentity(file.src) === mediaIdentity(slide.downloadUrl);
   });
}

// Check the whole group again at activation and between saves. X can recycle a row before the next frame.
export function requireCurrent(group: LocalGroup) {
   const { scope, tweetId, files } = group;
   const nodes = nativeNodes(scope, tweetId);
   if (!onReadingSurface() || resolveScopeId(scope) !== tweetId || !nodes.length || nodes.length !== files.length
      || files.some(({ node, src }, index) => node !== nodes[index] || node.currentSrc !== src || !loaded(node))) {
      throw new Error('Page media changed');
   }
}

export async function localBlob(group: LocalGroup, index: number): Promise<Blob> {
   requireCurrent(group);
   const file = group.files[index];
   if (file.cached) return file.cached;
   const image = file.node;
   if (!(image instanceof HTMLImageElement)) throw new Error('Missing local video');
   const canvas = document.createElement('canvas');
   canvas.width = image.naturalWidth;
   canvas.height = image.naturalHeight;
   const context = canvas.getContext('2d');
   if (!context) throw new Error('Canvas unavailable');
   context.drawImage(image, 0, 0, canvas.width, canvas.height);
   const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
   if (!blob?.size) throw new Error('Image unavailable');
   requireCurrent(group);
   return blob;
}
