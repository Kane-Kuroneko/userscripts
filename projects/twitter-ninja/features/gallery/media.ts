/**
 * 从帖子 DOM 或实体里收集轮播项。
 * 图片地址只改 pbs.twimg.com 的 name 参数，不另请求接口。
 */

import { visibleContent } from '../../platform/x/surface';
import { playableVideoUrl } from './playback';
import type { TweetMedia } from '../../core/tweet-parser';
import { quoteCardOf } from '../drawer/tweet-target';

export type GalleryKind = 'photo' | 'video' | 'gif';

export interface GallerySlide {
   kind: GalleryKind;
   thumb: string;
   full: string;
   downloadUrl: string;
   width: number;
   height: number;
   alt: string;
}

export const MEDIA_QUERY = '[data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="videoComponent"]';

const MEDIA_CONTROL = 'button, [role="button"], [role="slider"], input';

/** 官方播放器的按钮、进度和音量留给官方。包住整个视频的外层链接不算控件。 */
export function officialMediaControl(target: Element): boolean {
   const media = target.closest(MEDIA_QUERY);
   if (!media) return false;
   const control = target.closest(MEDIA_CONTROL);
   if (!control || !media.contains(control) || control.querySelector('video')) return false;
   const kind = media.getAttribute('data-testid');
   return kind === 'tweetPhoto' || kind === 'videoPlayer' || kind === 'videoComponent';
}

/** 图片上的敏感内容按钮和视频控件留给官方；点视频画面本身才进画廊。 */
export function galleryClickTarget(target: Element): Element | null {
   const media = target.closest(MEDIA_QUERY);
   if (media) {
      if (officialMediaControl(target)) return null;
      return media;
   }
   const image = target.closest('img');
   if (image instanceof HTMLImageElement && isContentPhoto(image)) return image;
   const anchor = target.closest('a[href]');
   if (anchor && mediaOrdinal(anchor.getAttribute('href') ?? '') > 0) return anchor;
   return null;
}

const GENERIC_ALT = /^(image|photo|picture|video|gif|animated gif|img|图片|图像|照片|视频|动图|画像|写真|동영상|이미지|imagen|vídeo|vidéo|bild|imagem|mídia)$/i;
const STATUS_PATH = /^\/(?:[\w]+|i\/web)\/status\/(\d+)(?:\/(?:photo|video)\/(\d+))?\/?$/;

export function tweetIdFromHref(href: string): string {
   return hrefParts(href).id;
}

export function mediaOrdinal(href: string): number {
   return hrefParts(href).ordinal;
}

function hrefParts(href: string): { id: string; ordinal: number } {
   if (!href) return { id: '', ordinal: 0 };
   try {
      const url = new URL(href, 'https://x.com');
      if (!['https://x.com', 'https://twitter.com', 'http://x.com', 'http://twitter.com'].includes(url.origin)) return { id: '', ordinal: 0 };
      const match = url.pathname.match(STATUS_PATH);
      return { id: match?.[1] ?? '', ordinal: match?.[2] ? Number(match[2]) : 0 };
   } catch {
      return { id: '', ordinal: 0 };
   }
}

export function photoUrl(raw: string, size: 'small' | 'large' | 'orig'): string {
   try {
      const url = new URL(raw);
      if (url.hostname !== 'pbs.twimg.com') return raw;
      if (/\.(mp4|m3u8)$/i.test(url.pathname)) return raw;
      url.searchParams.set('name', size);
      return url.toString();
   } catch {
      return raw;
   }
}

export function hasMediaUrl(slide: GallerySlide): boolean {
   if (slide.kind !== 'photo') return !!playableVideoUrl(slide.downloadUrl);
   try {
      const url = new URL(slide.downloadUrl);
      return url.origin === 'https://pbs.twimg.com' && !url.username && !url.password && url.pathname.startsWith('/media/');
   } catch {
      return false;
   }
}

export function meaningfulAlt(value: string): string {
   const text = value.replace(/\s+/g, ' ').trim().replace(/\bembedded video\b/gi, ' ').replace(/\s+/g, ' ').trim();
   return text && !GENERIC_ALT.test(text) ? text : '';
}

export function fileName(tweetId: string, index: number, url: string, kind: GalleryKind): string {
   const id = /^\d+$/.test(tweetId) ? tweetId : 'media';
   return `x-${id}-${index + 1}.${fileExtension(url, kind)}`;
}

export function fileExtension(url: string, kind: GalleryKind): string {
   try {
      const parsed = new URL(url);
      const format = parsed.searchParams.get('format');
      if (format && /^[a-z0-9]{2,5}$/i.test(format)) return format.toLowerCase() === 'jpeg' ? 'jpg' : format.toLowerCase();
      const match = parsed.pathname.match(/\.([a-z0-9]{2,5})$/i);
      if (match) return match[1].toLowerCase();
   } catch { /* 无扩展名时按种类命名 */ }
   return kind === 'photo' ? 'jpg' : 'mp4';
}

export function settleDrag(index: number, count: number, dx: number, elapsedMs: number, width: number): number {
   if (count <= 1 || width <= 0) return index;
   const threshold = Math.min(96, width * 0.18);
   const velocity = dx / Math.max(elapsedMs, 1);
   const forward = dx <= -threshold || (dx < -24 && velocity <= -0.45);
   const backward = dx >= threshold || (dx > 24 && velocity >= 0.45);
   if (forward) return Math.min(count - 1, index + 1);
   if (backward) return Math.max(0, index - 1);
   return index;
}

export function resistEdge(index: number, count: number, dx: number): number {
   const atStart = index <= 0 && dx > 0;
   const atEnd = index >= count - 1 && dx < 0;
   return atStart || atEnd ? dx * 0.32 : dx;
}

interface RawVariant {
   content_type?: string;
   url?: string;
   bitrate?: number;
}

interface RawMedia {
   type?: string;
   media_url_https?: string;
   ext_alt_text?: string;
   original_info?: { width?: number; height?: number };
   video_info?: { variants?: RawVariant[] };
}

export function slidesFromParsed(media: readonly TweetMedia[]): GallerySlide[] {
   return media.flatMap((item): GallerySlide[] => {
      if (!item.url) return [];
      if (item.kind === 'photo') {
         return [{
            kind: 'photo' as const,
            thumb: photoUrl(item.url, 'small'),
            full: photoUrl(item.url, 'large'),
            downloadUrl: photoUrl(item.url, 'orig'),
            width: item.width,
            height: item.height,
            alt: meaningfulAlt(item.alt ?? ''),
         }];
      }
      return [{
         kind: item.kind,
         thumb: item.poster ? photoUrl(item.poster, 'small') : '',
         full: item.url,
         downloadUrl: item.url,
         width: item.width,
         height: item.height,
         alt: meaningfulAlt(item.alt ?? ''),
      }];
   });
}

function asRecord(value: unknown): Record<string, unknown> | null {
   return value !== null && typeof value === 'object' ? value as Record<string, unknown> : null;
}

/** 转推的外层帖子经常没有 mp4，媒体在被转发的那条上。 */
function visibleTweet(value: unknown, depth = 0): Record<string, unknown> | null {
   const record = asRecord(value);
   if (!record || depth > 5) return null;
   const tweet = record.__typename === 'TweetWithVisibilityResults' ? asRecord(record.tweet) : null;
   if (tweet) return visibleTweet(tweet, depth + 1);
   const result = asRecord(record.result);
   return result && result !== record ? visibleTweet(result, depth + 1) : record;
}

function statusMedia(record: Record<string, unknown>): RawMedia[] | null {
   const legacy = asRecord(record.legacy);
   return mediaList(record.extended_entities) ?? mediaList(legacy?.extended_entities) ?? mediaList(record.entities) ?? mediaList(legacy?.entities);
}

function hasMp4(groups: RawMedia[] | null): boolean {
   return !!groups?.some(item => (item.type === 'video' || item.type === 'animated_gif')
      && (item.video_info?.variants ?? []).some(variant => variant.content_type === 'video/mp4' && typeof variant.url === 'string' && /^https?:\/\//i.test(variant.url)));
}

export function nestedStatusId(tweet: unknown): string {
   const record = visibleTweet(tweet);
   if (!record) return '';
   const legacy = asRecord(record.legacy);
   const direct = record.retweeted_status_id_str ?? legacy?.retweeted_status_id_str;
   if (typeof direct === 'string' && /^\d+$/.test(direct)) return direct;
   const nested = visibleTweet(record.retweeted_status_result ?? legacy?.retweeted_status);
   if (!nested || nested === record) return '';
   const id = nested.rest_id ?? nested.id_str ?? asRecord(nested.legacy)?.id_str;
   return typeof id === 'string' && /^\d+$/.test(id) ? id : '';
}

/** 被引用的那条帖。引用卡上常常没有链接，id 在外层帖的实体里。 */
export function quotedStatusId(tweet: unknown): string {
   const record = visibleTweet(tweet);
   if (!record) return '';
   const legacy = asRecord(record.legacy);
   const own = record.rest_id ?? record.id_str ?? legacy?.id_str;
   const direct = record.quoted_status_id_str ?? legacy?.quoted_status_id_str
      ?? (typeof record.quoted_status === 'string' ? record.quoted_status : undefined);
   if (typeof direct === 'string' && /^\d+$/.test(direct) && direct !== own) return direct;
   const quoted = visibleTweet(record.quoted_status_result ?? record.quoted_status ?? legacy?.quoted_status_result ?? legacy?.quoted_status);
   if (!quoted || quoted === record) return '';
   const id = quoted.rest_id ?? quoted.id_str ?? asRecord(quoted.legacy)?.id_str;
   return typeof id === 'string' && /^\d+$/.test(id) && id !== own ? id : '';
}

export function slidesFromEntity(tweet: unknown): GallerySlide[] {
   const record = visibleTweet(tweet);
   if (!record) return [];
   const legacy = asRecord(record.legacy);
   const nested = visibleTweet(record.retweeted_status_result ?? legacy?.retweeted_status);
   const own = statusMedia(record);
   const inner = nested && nested !== record ? statusMedia(nested) : null;
   const groups = hasMp4(own) ? own : inner ?? own;
   if (!groups) return [];
   return groups.flatMap(slideFromRaw);
}

function mediaList(value: unknown): RawMedia[] | null {
   if (!value || typeof value !== 'object') return null;
   const media = (value as { media?: unknown }).media;
   return Array.isArray(media) ? media as RawMedia[] : null;
}

function slideFromRaw(item: RawMedia): GallerySlide[] {
   const poster = typeof item.media_url_https === 'string' ? item.media_url_https : '';
   const width = numberOf(item.original_info?.width);
   const height = numberOf(item.original_info?.height);
   const alt = meaningfulAlt(typeof item.ext_alt_text === 'string' ? item.ext_alt_text : '');
   if (item.type === 'video' || item.type === 'animated_gif') {
      const variants = Array.isArray(item.video_info?.variants) ? item.video_info.variants : [];
      const best = variants
         .filter(variant => variant.content_type === 'video/mp4' && typeof variant.url === 'string' && /^https?:\/\//i.test(variant.url))
         .sort((left, right) => (right.bitrate ?? 0) - (left.bitrate ?? 0))[0];
      if (!best?.url && !poster) return [];
      return [{
         kind: item.type === 'animated_gif' ? 'gif' : 'video',
         thumb: poster ? photoUrl(poster, 'small') : '',
         full: best?.url ?? '',
         downloadUrl: best?.url ?? '',
         width,
         height,
         alt,
      }];
   }
   if (!poster) return [];
   return [{
      kind: 'photo',
      thumb: photoUrl(poster, 'small'),
      full: photoUrl(poster, 'large'),
      downloadUrl: photoUrl(poster, 'orig'),
      width,
      height,
      alt,
   }];
}

function numberOf(value: unknown): number {
   return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

export function mergeSlides(current: readonly GallerySlide[], incoming: readonly GallerySlide[]): GallerySlide[] {
   if (!incoming.length) return [...current];
   if (incoming.length !== current.length) return incoming.map(slide => ({ ...slide }));
   return current.map((slide, index) => {
      const next = incoming[index];
      const full = hasMediaUrl(next) ? next.full : slide.full;
      const downloadUrl = hasMediaUrl(next) ? next.downloadUrl : slide.downloadUrl;
      return {
         kind: next.kind || slide.kind,
         thumb: slide.thumb || next.thumb,
         full: full || slide.full,
         downloadUrl: downloadUrl || slide.downloadUrl,
         width: next.width || slide.width,
         height: next.height || slide.height,
         alt: slide.alt || next.alt,
      };
   });
}

export function collectSlides(scope: Element): GallerySlide[] {
   return ownedMedia(scope).flatMap(slideFromNode);
}

/** 媒体链接上的帖子号。转推时这是内层帖，不是外层转发。 */
export function firstMediaStatusId(scope: Element): string {
   for (const node of ownedMedia(scope)) {
      const id = tweetIdFromHref(node.closest('a[href]')?.getAttribute('href') ?? '');
      if (id) return id;
   }
   return '';
}

/** 包住这一侧全部媒体、又不包正文和操作栏的那一层。保存按钮挂在这里。 */
export function mediaCluster(scope: Element): HTMLElement | null {
   const nodes = ownedMedia(scope).filter((node): node is HTMLElement => node instanceof HTMLElement);
   if (!nodes.length) return null;
   const text = Array.from(scope.querySelectorAll('[data-testid="tweetText"]')).find(node => belongsToScope(node, scope));
   let box: HTMLElement = nodes[0];
   let cursor = nodes[0].parentElement;
   while (cursor && cursor !== scope) {
      if (!nodes.every(node => cursor!.contains(node))) {
         cursor = cursor.parentElement;
         continue;
      }
      if ((text && cursor.contains(text)) || cursor.querySelector('[role="group"]')) break;
      box = cursor;
      cursor = cursor.parentElement;
   }
   return box;
}

export function indexInScope(scope: Element, target: Element): number {
   const nodes = ownedMedia(scope);
   const hit = target.closest(MEDIA_QUERY) ?? target.closest('img');
   let found = hit ? nodes.indexOf(hit) : -1;
   if (found < 0 && hit instanceof HTMLImageElement) {
      const key = imageKey(hit);
      found = nodes.findIndex(node => node instanceof HTMLImageElement && imageKey(node) === key);
   }
   if (found >= 0) return found;
   const ordinal = mediaOrdinal(target.closest('a[href]')?.getAttribute('href') ?? '');
   return ordinal > 0 && ordinal <= nodes.length ? ordinal - 1 : 0;
}

function hasPlayableMedia(node: Element): boolean {
   const selector = node.getAttribute('data-testid') === 'tweetPhoto' ? 'img' : 'video, img';
   return Array.from(node.querySelectorAll(selector)).some(visibleContent);
}

function belongsToScope(node: Element, scope: Element): boolean {
   if (!visibleContent(node) || node.querySelector('[data-testid="previewInterstitial"]')) return false;
   const quote = quoteCardOf(node);
   return !quote || quote === scope || !scope.contains(quote);
}

export function ownedMedia(scope: Element, includePending = false): Element[] {
   const tested = Array.from(scope.querySelectorAll(MEDIA_QUERY)).filter(node => belongsToScope(node, scope) && (includePending || hasPlayableMedia(node)));
   const compact = tested.filter(node => !tested.some(other => other !== node && other.contains(node)));
   if (compact.length) return compact;
   const seen = new Set<string>();
   return Array.from(scope.querySelectorAll('img')).filter(img => {
      if (!(img instanceof HTMLImageElement) || !isContentPhoto(img) || !belongsToScope(img, scope)) return false;
      const key = imageKey(img);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
   });
}

function isContentPhoto(img: HTMLImageElement): boolean {
   const src = img.currentSrc || img.getAttribute('src') || '';
   if (!src.includes('pbs.twimg.com') || src.includes('/profile_images/') || src.includes('/profile_banners/')) return false;
   const thumb = src.includes('/media/') || src.includes('_video_thumb/') || src.includes('/tweet_video');
   if (!thumb) return false;
   const anchor = img.closest('a[href]');
   if (!anchor) return src.includes('_video_thumb/') || src.includes('/tweet_video');
   const href = anchor.getAttribute('href') ?? '';
   return mediaOrdinal(href) > 0 || /\/status\/\d+/.test(href);
}

function imageKey(img: HTMLImageElement): string {
   const raw = largestImageUrl(img);
   try {
      const url = new URL(raw);
      url.search = '';
      return url.toString();
   } catch {
      return raw;
   }
}

/** 未起播的封面经常是普通 /media/ 图片。有播放按钮时按视频处理，地址再从实体补。 */
export function kindFromPoster(raw: string, href: string, controlLabel: string): GalleryKind {
   if (raw.includes('/tweet_video') || /\bgif\b/i.test(controlLabel)) return 'gif';
   if (raw.includes('_video_thumb/') || /\/video\/\d+/.test(href) || controlLabel.trim()) return 'video';
   return 'photo';
}

function playbackControlLabel(node: Element): string {
   const button = node.querySelector('[data-testid="playButton"]')?.getAttribute('aria-label') ?? '';
   const preview = node.querySelector('[data-testid="previewInterstitial"]')?.getAttribute('aria-label') ?? '';
   return `${button} ${preview}`.trim();
}

function slideFromImage(img: HTMLImageElement | null, host: Element | null = null): GallerySlide[] {
   const raw = img ? largestImageUrl(img) : '';
   if (!raw || !img || !raw.startsWith('https://pbs.twimg.com/')) return [];
   const href = img.closest('a[href]')?.getAttribute('href') ?? '';
   const kind = kindFromPoster(raw, href, host ? playbackControlLabel(host) : '');
   const still = kind === 'photo';
   return [{
      kind,
      thumb: photoUrl(raw, 'small'),
      full: still ? photoUrl(raw, 'large') : '',
      downloadUrl: still ? photoUrl(raw, 'orig') : '',
      width: img.naturalWidth ?? 0,
      height: img.naturalHeight ?? 0,
      alt: meaningfulAlt(img.alt ?? ''),
   }];
}

export function slideFromNode(node: Element): GallerySlide[] {
   if (node instanceof HTMLImageElement) return slideFromImage(node);
   if (node.getAttribute('data-testid') === 'tweetPhoto') return slideFromImage(node.querySelector('img'), node);
   const video = node instanceof HTMLVideoElement ? node : node.querySelector('video');
   const poster = video?.getAttribute('poster') || '';
   const source = [video?.currentSrc, video?.src, ...Array.from(video?.querySelectorAll('source') ?? []).map(item => item.src)]
      .find(url => playableVideoUrl(url ?? '')) ?? '';
   if (!poster && !source) return [];
   const label = `${node.getAttribute('aria-label') ?? ''} ${video?.getAttribute('aria-label') ?? ''}`;
   return [{
      kind: /gif/i.test(label) ? 'gif' : 'video',
      thumb: poster ? photoUrl(poster, 'small') : '',
      full: source,
      downloadUrl: /\.m3u8(\?|$)/i.test(source) ? '' : source,
      width: video?.videoWidth ?? 0,
      height: video?.videoHeight ?? 0,
      alt: meaningfulAlt(label),
   }];
}

function largestImageUrl(img: HTMLImageElement): string {
   let best = img.currentSrc || img.getAttribute('src') || '';
   let bestWidth = 0;
   for (const part of (img.getAttribute('srcset') || '').split(',')) {
      const [url, descriptor] = part.trim().split(/\s+/);
      const width = Number.parseInt(descriptor || '', 10) || 0;
      if (url && width >= bestWidth) {
         best = url;
         bestWidth = width;
      }
   }
   return best;
}
