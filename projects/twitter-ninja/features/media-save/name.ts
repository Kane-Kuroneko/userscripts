/**
 * 下载文件名：twi-显示名(@用户名)-日期-媒体号后 6 位。
 * 同一批里后 6 位撞车时，再补上序号。
 */

import { fileExtension, type GalleryKind } from '../gallery/media';

const MARKS: Record<string, string> = {
   '\\': '＼', '/': '／', ':': '：', '*': '＊', '?': '？', '"': '＂', '<': '＜', '>': '＞', '|': '｜',
};

export interface MediaStamp {
   name: string;
   handle: string;
   date: string;
}

export interface NamedFile {
   index: number;
   url: string;
   kind: GalleryKind;
}

/** 显示名在页面上常被拆成多段。拼到 @用户名 为止。 */
export function displayNameFromLeaves(leaves: readonly string[]): { name: string; handle: string } {
   const parts: string[] = [];
   let handle = '';
   for (const raw of leaves) {
      const text = raw.replace(/\s+/g, ' ').trim();
      if (!text) continue;
      if (text === '·' || /^@\w{1,15}$/.test(text)) {
         if (text.startsWith('@')) handle = text.slice(1);
         break;
      }
      parts.push(text);
   }
   return { name: parts.join(' '), handle };
}

export function sanitizeFilePart(value: string): string {
   return value.replace(/[\\/:*?"<>|\u0000-\u001f]/g, char => MARKS[char] ?? '').replace(/\s+/g, ' ').trim();
}

/** 封面和成片共用的媒体号。视频是路径里的雪花号，图片是文件名。 */
export function mediaIdentity(url: string): string {
   const match = url.match(/\/(\d{15,})(?=\/|$|\?)/);
   if (match) return match[1];
   try {
      const base = decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '');
      return base.replace(/\.[a-z0-9]{2,5}$/i, '');
   } catch {
      return '';
   }
}

export function mediaTail(url: string): string {
   const chars = mediaIdentity(url).replace(/[^A-Za-z0-9]/g, '');
   return (chars || 'media').slice(-6);
}

export function dayStamp(value: string): string {
   const parsed = Date.parse(value);
   if (!Number.isFinite(parsed)) return '';
   const date = new Date(parsed);
   const month = String(date.getMonth() + 1).padStart(2, '0');
   const day = String(date.getDate()).padStart(2, '0');
   return `${date.getFullYear()}${month}${day}`;
}

export function todayStamp(): string {
   return dayStamp(new Date().toISOString()) || '00000000';
}

export function downloadNames(files: readonly NamedFile[], stamp: MediaStamp): Map<number, string> {
   const name = sanitizeFilePart(stamp.name).slice(0, 40) || 'post';
   const handle = sanitizeFilePart(stamp.handle).replace(/^@/, '').slice(0, 15) || 'user';
   const date = /^\d{8}$/.test(stamp.date) ? stamp.date : todayStamp();
   const tails = files.map(file => mediaTail(file.url));
   const seen = new Map<string, number>();
   for (const tail of tails) seen.set(tail, (seen.get(tail) ?? 0) + 1);
   const names = new Map<number, string>();
   files.forEach((file, position) => {
      const tail = tails[position];
      const extra = (seen.get(tail) ?? 0) > 1 ? `-${file.index + 1}` : '';
      names.set(file.index, `twi-${name}(@${handle})-${date}-${tail}${extra}.${fileExtension(file.url, file.kind)}`);
   });
   return names;
}
