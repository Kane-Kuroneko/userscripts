/**
 * 轮播贴在抽屉旁边。按住图片拖动切换；视频是播放控件，不能拖。
 * 从时间线点进媒体时，左上角关闭同时关掉抽屉；从已经打开的抽屉点进时只关轮播。
 * 点图片四周的空白同时关掉轮播和抽屉。Esc 只关轮播。沉浸式先把抽屉藏起来。原图在新标签打开。
 */

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Download, Expand, Shrink, SquareArrowOutUpRight, X } from 'lucide-react';
import { reaxper } from 'reaxes-react';
import { reaxel_Drawer } from '../drawer/reaxel';
import { showToast } from '../../services/toast.service';
import { t } from '../../i18n';
import { readerShortcut } from '../../platform/x/surface';
import { saveMedia } from '../media-save/save';
import { localBlob, type LocalGroup } from '../media-save/local';
import { usePageMedia } from '../media-save/timeline';
import { hasMediaUrl, resistEdge, settleDrag, type GallerySlide } from './media';
import { GalleryPlayer } from './Player';
import { reaxel_Gallery } from './reaxel';
import './style.less';

async function clipboardPng(group: LocalGroup, index: number) {
   const blob = await localBlob(group, index);
   if (blob.type === 'image/png') return blob;
   const bitmap = await createImageBitmap(blob);
   try {
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d');
      if (!context) throw Error('Canvas unavailable');
      context.drawImage(bitmap, 0, 0);
      return await canvas.convertToBlob({ type: 'image/png' });
   } finally {
      bitmap.close();
   }
}

export const Gallery = reaxper(() => {
   const gallery = reaxel_Gallery;
   const { opened, slides, start, tweetId, token, resumeAt, dismissDrawer } = gallery.store;
   const group = usePageMedia(tweetId, slides);
   const [index, setIndex] = useState(start);
   const [offset, setOffset] = useState(0);
   const [width, setWidth] = useState(0);
   const [dragging, setDragging] = useState(false);
   const [immersive, setImmersive] = useState(false);
   const [saving, setSaving] = useState<{ done: number; total: number } | null>(null);
   const stageRef = useRef<HTMLDivElement>(null);
   const thumbsRef = useRef<HTMLDivElement>(null);
   const drag = useRef({ active: false, x: 0, t: 0, locked: false });
   const settleFrame = useRef(0);
   const skipClick = useRef(false);
   const seen = useRef(token);
   if (seen.current !== token) {
      seen.current = token;
      setIndex(start);
      setOffset(0);
      setDragging(false);
      setImmersive(false);
   }

   const safeIndex = slides.length ? Math.min(index, slides.length - 1) : 0;
   const slide = slides[safeIndex];
   const go = useCallback((next: number) => {
      window.cancelAnimationFrame(settleFrame.current);
      drag.current.active = false;
      setDragging(false);
      setOffset(0);
      setIndex(Math.max(0, Math.min(slides.length - 1, next)));
   }, [slides.length]);
   const closeGallery = dismissDrawer ? reaxel_Drawer.close : gallery.close;

   useLayoutEffect(() => {
      drag.current.active = false;
      skipClick.current = false;
      return () => window.cancelAnimationFrame(settleFrame.current);
   }, [token, opened]);

   useLayoutEffect(() => {
      const stage = stageRef.current;
      if (!opened || !stage) return;
      const measure = () => setWidth(stage.clientWidth);
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(stage);
      return () => observer.disconnect();
   }, [opened]);

   useEffect(() => {
      if (!opened) return;
      const onKey = (event: KeyboardEvent) => {
         if (!readerShortcut(event)) return;
         if (event.key === 'Escape') {
            if (event.repeat || document.fullscreenElement) return;
            event.preventDefault();
            event.stopPropagation();
            gallery.close();
            return;
         }
         if (slides.length < 2 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
         event.preventDefault();
         event.stopPropagation();
         const next = event.key === 'Home' ? 0
            : event.key === 'End' ? slides.length - 1
               : event.key === 'ArrowLeft' ? safeIndex - 1
                  : safeIndex + 1;
         go(next);
      };
      document.addEventListener('keydown', onKey, true);
      return () => document.removeEventListener('keydown', onKey, true);
   }, [opened, safeIndex, slides.length, gallery, go]);

   useEffect(() => {
      thumbsRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
   }, [safeIndex, token]);

   const finishDrag = (raw: number, elapsed: number) => {
      const next = drag.current.locked ? settleDrag(safeIndex, slides.length, raw, elapsed, width) : safeIndex;
      drag.current.locked = false;
      setDragging(false);
      window.cancelAnimationFrame(settleFrame.current);
      settleFrame.current = window.requestAnimationFrame(() => {
         settleFrame.current = window.requestAnimationFrame(() => {
            setOffset(0);
            setIndex(next);
         });
      });
   };

   const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      window.cancelAnimationFrame(settleFrame.current);
      if (event.button !== 0) return;
      const image = event.target instanceof Element ? event.target.closest('.tn-gallery-frame img') : null;
      if (!image || image.closest('.tn-player')) return;
      drag.current = { active: true, x: event.clientX, t: performance.now(), locked: false };
      event.currentTarget.setPointerCapture(event.pointerId);
   };
   const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!drag.current.active) return;
      const raw = event.clientX - drag.current.x;
      if (!drag.current.locked) {
         if (Math.abs(raw) < 8) return;
         drag.current.locked = true;
         setDragging(true);
      }
      setOffset(resistEdge(safeIndex, slides.length, raw));
   };
   const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!drag.current.active) return;
      const raw = event.clientX - drag.current.x;
      const elapsed = performance.now() - drag.current.t;
      skipClick.current = drag.current.locked;
      drag.current.active = false;
      finishDrag(raw, elapsed);
   };
   const onStageClick = (event: React.MouseEvent<HTMLDivElement>) => {
      if (skipClick.current) {
         skipClick.current = false;
         return;
      }
      const target = event.target;
      if (!(target instanceof Element) || target.closest('button, a, img, video, .tn-player')) return;
      if (!target.closest('.tn-gallery-frame')) return;
      reaxel_Drawer.close();
   };

   const save = async (indexes: number[]) => {
      if (!group) return;
      setSaving({ done: 1, total: indexes.length });
      try {
         await saveMedia(group, indexes, (done, total) => setSaving({ done, total }));
         showToast(t('savedFile'));
      } catch (error) {
         if (error instanceof DOMException && error.name === 'AbortError') return;
         showToast(t('failed', { action: t('download') }));
      } finally {
         setSaving(null);
      }
   };
   const openOriginal = () => {
      if (!slide || !hasMediaUrl(slide)) return;
      window.open(slide.downloadUrl, '_blank', 'noopener,noreferrer');
   };
   const copyImage = async () => {
      if (!group || slide?.kind !== 'photo') return;
      try {
         await navigator.clipboard.write([new ClipboardItem({ 'image/png': clipboardPng(group, safeIndex) })]);
         showToast(t('imageCopied'));
      } catch {
         showToast(t('failed', { action: t('copyImage') }));
      }
   };

   if (!opened || !slide) return null;

   return (
      <div className="tn-gallery" role="dialog" aria-modal="true" aria-label={t('gallery')} data-dragging={dragging} data-immersive={immersive || undefined}>
         <header className="tn-gallery-bar">
            <button type="button" className="tn-gallery-icon" aria-label={t('close')} onClick={closeGallery}><X size={20} /></button>
            <div className="tn-gallery-count" aria-live="polite">{safeIndex + 1} / {slides.length}</div>
            <div className="tn-gallery-tools">
               <button type="button" className="tn-gallery-text tn-gallery-immersive" aria-pressed={immersive} onClick={() => setImmersive(value => !value)}>
                  {immersive ? <Shrink size={16} /> : <Expand size={16} />}
                  {t(immersive ? 'exitImmersive' : 'immersive')}
               </button>
               <button type="button" className="tn-gallery-icon" aria-label={t('openOriginal')} disabled={!hasMediaUrl(slide)} onClick={openOriginal}><SquareArrowOutUpRight size={18} /></button>
               {group && <>
                  {slide.kind === 'photo' && <button type="button" className="tn-gallery-icon" aria-label={t('copyImage')} disabled={saving !== null} onClick={event => { if (event.isTrusted) void copyImage(); }}><Copy size={18} /></button>}
                  <button type="button" className="tn-gallery-text" disabled={saving !== null} onClick={event => { if (event.isTrusted) void save([safeIndex]); }}><Download size={16} />{saving ? t('downloading', { n: saving.done, total: saving.total }) : t('download')}</button>
                  {slides.length > 1 && <button type="button" className="tn-gallery-text" disabled={saving !== null} onClick={event => { if (event.isTrusted) void save(slides.map((_, i) => i)); }}>{t('downloadAll')}</button>}
               </>}
            </div>
         </header>
         <div
            className="tn-gallery-stage"
            ref={stageRef}
            onClick={onStageClick}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => go(safeIndex)}
         >
            {slides.length > 1 && <>
               <button type="button" className="tn-gallery-nav tn-gallery-prev" aria-label={t('previousMedia')} disabled={safeIndex === 0} onClick={() => go(safeIndex - 1)}><ChevronLeft size={28} /></button>
               <button type="button" className="tn-gallery-nav tn-gallery-next" aria-label={t('nextMedia')} disabled={safeIndex === slides.length - 1} onClick={() => go(safeIndex + 1)}><ChevronRight size={28} /></button>
            </>}
            <div
               className="tn-gallery-track"
               style={{
                  width: width ? slides.length * width : '100%',
                  transform: `translate3d(${-safeIndex * width + offset}px, 0, 0)`,
                  transition: dragging ? 'none' : undefined,
               }}
            >
               {slides.map((item, itemIndex) => (
                  <SlideView key={`${token}-${itemIndex}-${item.full}`} slide={item} width={width} current={itemIndex === safeIndex} startAt={itemIndex === start ? resumeAt : 0} />
               ))}
            </div>
         </div>
         {slide.alt && <p className="tn-gallery-alt">{slide.alt}</p>}
         <div className="tn-gallery-thumbs" ref={thumbsRef} role="tablist" aria-label={t('gallery')}>
            {slides.map((item, itemIndex) => (
               <button
                  key={`${token}-thumb-${itemIndex}`}
                  type="button"
                  role="tab"
                  aria-selected={itemIndex === safeIndex}
                  aria-current={itemIndex === safeIndex ? 'true' : undefined}
                  aria-label={`${itemIndex + 1}`}
                  data-kind={item.kind}
                  className="tn-gallery-thumb"
                  onClick={() => go(itemIndex)}
               >
                  {item.thumb ? <img src={item.thumb} alt="" draggable={false} /> : <span>{itemIndex + 1}</span>}
               </button>
            ))}
         </div>
      </div>
   );
});

function SlideView({ slide, width, current, startAt }: { slide: GallerySlide; width: number; current: boolean; startAt: number }) {
   // Keep a visited player mounted for its position, volume and playback speed.
   const [visited, setVisited] = useState(current);
   if (current && !visited) setVisited(true);
   const preview = visited && slide.kind === 'photo' ? slide.full || slide.thumb : slide.thumb;
   return (
      <div className="tn-gallery-slide" style={{ width: width || '100%' }} aria-hidden={!current}>
         <div className="tn-gallery-frame">
            {visited && slide.kind !== 'photo' ? (
               <GalleryPlayer slide={slide} active={current} startAt={startAt} />
            ) : preview ? (
               <img src={preview} alt={slide.alt} draggable={false} />
            ) : null}
         </div>
      </div>
   );
}
