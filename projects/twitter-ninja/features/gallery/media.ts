/**
 * 从帖子 DOM 或实体里收集轮播项。
 * 图片地址只改 pbs.twimg.com 的 name 参数，不另请求接口。
 */

import type { TweetMedia } from '../../core/tweet-parser';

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

/** 图片上的敏感内容按钮留给官方；播放器内部的点击改走画廊。 */
export function galleryClickTarget(target: Element): Element | null {
   const media = target.closest(MEDIA_QUERY);
   if (media) {
      const control = target.closest('button, [role="button"]');
      if (media.getAttribute('data-testid') === 'tweetPhoto' && control && media.contains(control)) return null;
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

export function canSave(slide: GallerySlide): boolean {
   return /^https?:\/\//i.test(slide.downloadUrl) && !/\.m3u8(\?|$)/i.test(slide.downloadUrl);
}

export function meaningfulAlt(value: string): string {
   const text = value.replace(/\s+/g, ' ').trim();
   return text && !GENERIC_ALT.test(text) ? text : '';
}

export function fileName(tweetId: string, index: number, url: string, kind: GalleryKind): string {
   const id = /^\d+$/.test(tweetId) ? tweetId : 'media';
   return `x-${id}-${index + 1}.${extensionOf(url, kind)}`;
}

function extensionOf(url: string, kind: GalleryKind): string {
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
            alt: '',
         }];
      }
      return [{
         kind: item.kind,
         thumb: item.poster ? photoUrl(item.poster, 'small') : '',
         full: item.url,
         downloadUrl: item.url,
         width: item.width,
         height: item.height,
         alt: '',
      }];
   });
}

export function slidesFromEntity(tweet: unknown): GallerySlide[] {
   if (!tweet || typeof tweet !== 'object') return [];
   const record = tweet as Record<string, unknown>;
   const legacy = record.legacy && typeof record.legacy === 'object' ? record.legacy as Record<string, unknown> : undefined;
   const groups = mediaList(record.extended_entities) ?? mediaList(legacy?.extended_entities) ?? mediaList(record.entities) ?? mediaList(legacy?.entities);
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
      const full = canSave(next) ? next.full : slide.full;
      const downloadUrl = canSave(next) ? next.downloadUrl : slide.downloadUrl;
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
   if (node.getAttribute('data-testid') === 'tweetPhoto') return !!node.querySelector('img');
   return !!node.querySelector('video, img');
}

function belongsToScope(node: Element, scope: Element): boolean {
   const quote = node.closest('[data-testid="quoteTweet"]');
   return !quote || quote === scope || !scope.contains(quote);
}

function ownedMedia(scope: Element): Element[] {
   const tested = Array.from(scope.querySelectorAll(MEDIA_QUERY)).filter(node => belongsToScope(node, scope) && hasPlayableMedia(node));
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
   if (!src.includes('pbs.twimg.com') || !src.includes('/media/')) return false;
   const anchor = img.closest('a[href]');
   if (!anchor) return true;
   return mediaOrdinal(anchor.getAttribute('href') ?? '') > 0;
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

function slideFromImage(img: HTMLImageElement | null): GallerySlide[] {
   const raw = img ? largestImageUrl(img) : '';
   if (!raw) return [];
   return [{
      kind: 'photo',
      thumb: photoUrl(raw, 'small'),
      full: photoUrl(raw, 'large'),
      downloadUrl: photoUrl(raw, 'orig'),
      width: img?.naturalWidth ?? 0,
      height: img?.naturalHeight ?? 0,
      alt: meaningfulAlt(img?.alt ?? ''),
   }];
}

function slideFromNode(node: Element): GallerySlide[] {
   if (node instanceof HTMLImageElement) return slideFromImage(node);
   if (node.getAttribute('data-testid') === 'tweetPhoto') return slideFromImage(node.querySelector('img'));
   const video = node instanceof HTMLVideoElement ? node : node.querySelector('video');
   const poster = video?.getAttribute('poster') || '';
   const source = [video?.currentSrc, video?.src, ...Array.from(video?.querySelectorAll('source') ?? []).map(item => item.src)]
      .find(url => /^https?:\/\//i.test(url || '')) ?? '';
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
