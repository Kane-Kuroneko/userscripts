/**
 * 轮播贴在抽屉旁边。放大图片时拖动平移；原尺寸图片和暂停的视频可拖动切换。
 * 从时间线点进媒体时，左上角关闭同时关掉抽屉；从已经打开的抽屉点进时只关轮播。
 * 点图片四周的空白同时关掉轮播和抽屉。Esc 只关轮播。沉浸式先把抽屉藏起来。原图在新标签打开。
 */

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Download, Expand, RotateCcw, Shrink, SquareArrowOutUpRight, X } from 'lucide-react';
import { reaxper } from 'reaxes-react';
import { reaxel_Drawer } from '../drawer/reaxel';
import { showToast } from '../../services/toast.service';
import { t } from '../../i18n';
import { hasNativeOverlay } from '../../platform/x/surface';
import { saveMedia } from '../media-save/save';
import { imageBlob } from './download';
import { canSave, nextZoom, resistEdge, settleDrag, type GallerySlide } from './media';
import { GalleryPlayer } from './Player';
import { reaxel_Gallery } from './reaxel';
import './style.less';

const centered = { x: 0, y: 0 };

interface Gesture {
   pointerId: number;
   x: number;
   y: number;
   time: number;
   moved: boolean;
   image?: HTMLImageElement;
   origin: typeof centered;
}

export const Gallery = reaxper(() => {
   const gallery = reaxel_Gallery;
   const { opened, slides, start, tweetId, token, resumeAt, dismissDrawer } = gallery.store;
   const [index, setIndex] = useState(start);
   const [offset, setOffset] = useState(0);
   const [width, setWidth] = useState(0);
   const [dragging, setDragging] = useState(false);
   const [immersive, setImmersive] = useState(false);
   const [zoom, setZoom] = useState(1);
   const [pan, setPan] = useState(centered);
   const [saving, setSaving] = useState<{ done: number; total: number } | null>(null);
   useEffect(() => {
      if (!opened) return;
      const foreign = (node: EventTarget | null): node is HTMLVideoElement => node instanceof HTMLVideoElement && !node.closest('.tn-player');
      const stop = (event: Event) => { if (foreign(event.target)) event.target.pause(); };
      document.querySelectorAll('video').forEach(video => { if (foreign(video)) video.pause(); });
      document.addEventListener('play', stop, true);
      document.addEventListener('playing', stop, true);
      return () => {
         document.removeEventListener('play', stop, true);
         document.removeEventListener('playing', stop, true);
      };
   }, [opened]);
   const stageRef = useRef<HTMLDivElement>(null);
   const thumbsRef = useRef<HTMLDivElement>(null);
   const drag = useRef<Gesture | null>(null);
   const skipClick = useRef(false);
   const resetZoom = () => {
      setZoom(1);
      setPan(centered);
   };
   const seen = useRef(token);
   if (seen.current !== token) {
      seen.current = token;
      setIndex(start);
      setOffset(0);
      setDragging(false);
      setImmersive(false);
      drag.current = null;
      resetZoom();
   }

   const safeIndex = slides.length ? Math.min(index, slides.length - 1) : 0;
   const slide = slides[safeIndex];
   const go = useCallback((next: number) => {
      drag.current = null;
      setDragging(false);
      setOffset(0);
      setIndex(Math.max(0, Math.min(slides.length - 1, next)));
      setZoom(1);
      setPan(centered);
   }, [slides.length]);
   useEffect(() => {
      const stage = stageRef.current;
      if (!stage || slide?.kind !== 'photo') return;
      const wheel = (event: WheelEvent) => {
         if (event.ctrlKey || !event.deltaY) return;
         event.preventDefault();
         if (drag.current || stage.querySelector('.tn-gallery-slide[data-current] img[data-placeholder]')) return;
         setZoom(value => nextZoom(value, event.deltaY));
      };
      stage.addEventListener('wheel', wheel, { passive: false });
      return () => stage.removeEventListener('wheel', wheel);
   }, [slide?.kind, opened]);
   useLayoutEffect(() => {
      if (zoom === 1) setPan(centered);
   }, [zoom]);
   const closeGallery = dismissDrawer ? reaxel_Drawer.close : gallery.close;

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
         if (!['Escape', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || hasNativeOverlay()) return;
         if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            gallery.close();
            return;
         }
         event.preventDefault();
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

   const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 || !event.isPrimary || drag.current) return;
      skipClick.current = false;
      const target = event.target;
      if (!(target instanceof Element) || target.closest('.tn-player-bar, .tn-gallery-nav')) return;
      const frame = target.closest('.tn-gallery-frame');
      if (!frame || document.fullscreenElement?.matches('.tn-player')) return;
      const video = frame.querySelector('video');
      if (video && !video.paused && !video.ended) return;
      const image = frame.querySelector<HTMLImageElement>(':scope > img');
      if (image && zoom === 1 && target !== image) return;
      drag.current = {
         pointerId: event.pointerId, x: event.clientX, y: event.clientY,
         time: performance.now(), moved: false, origin: pan,
         image: zoom > 1 && image ? image : undefined,
      };
      // Capture on the hit element so a tap still reaches the central play button.
      target.setPointerCapture(event.pointerId);
   };
   const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      const gesture = drag.current;
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      const image = gesture.image;
      if (!gesture.moved) {
         if ((image ? Math.hypot(dx, dy) : Math.abs(dx)) < (image ? 2 : 8)) return;
         gesture.moved = true;
         setDragging(true);
      }
      if (image) {
         // Store the offset as a fraction of the extra image area so resizing and zooming keep it in bounds.
         const move = (origin: number, delta: number, length: number) => {
            const range = length * (zoom - 1) / 2;
            return range > 0 ? Math.max(-1, Math.min(1, origin + delta / range)) : 0;
         };
         setPan({
            x: move(gesture.origin.x, dx, image.offsetWidth),
            y: move(gesture.origin.y, dy, image.offsetHeight),
         });
         return;
      }
      setOffset(resistEdge(safeIndex, slides.length, dx));
   };
   const finishGesture = (event: React.PointerEvent<HTMLDivElement>) => {
      const gesture = drag.current;
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      drag.current = null;
      setDragging(false);
      setOffset(0);
      if (!gesture.moved || event.type !== 'pointerup') return;
      skipClick.current = true;
      if (gesture.image) return;
      const dx = event.clientX - gesture.x;
      go(settleDrag(safeIndex, slides.length, dx, performance.now() - gesture.time, width));
   };
   const onStageClick = (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target;
      if (!(target instanceof Element) || target.closest('button, a, img, video, .tn-player')) return;
      if (!target.closest('.tn-gallery-frame')) return;
      reaxel_Drawer.close();
   };

   const save = async (indexes: number[]) => {
      setSaving({ done: 1, total: indexes.length });
      try {
         await saveMedia({ tweetId, slides }, indexes, (done, total) => setSaving({ done, total }));
         showToast(t('savedFile'));
      } catch {
         showToast(t('failed', { action: t('download') }));
      } finally {
         setSaving(null);
      }
   };
   const openOriginal = () => {
      if (!slide || !canSave(slide)) return;
      window.open(slide.downloadUrl, '_blank', 'noopener,noreferrer');
   };
   const copyImage = async () => {
      if (!slide) return;
      try {
         const blob = await imageBlob(slide);
         await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
         showToast(t('imageCopied'));
      } catch {
         showToast(t('failed', { action: t('copyImage') }));
      }
   };

   if (!opened || !slide) return null;
   const savable = slides.map((item, itemIndex) => canSave(item) ? itemIndex : -1).filter(itemIndex => itemIndex >= 0);

   return (
      <div className="tn-gallery" role="dialog" aria-modal="true" aria-label={t('gallery')} data-dragging={dragging} data-immersive={immersive || undefined}>
         <header className="tn-gallery-bar">
            <div className="tn-gallery-leading">
               <button type="button" className="tn-gallery-icon" aria-label={t('close')} onClick={closeGallery}><X size={20} /></button>
               <div className="tn-gallery-count" aria-live="polite">{safeIndex + 1} / {slides.length}</div>
            </div>
            <div className="tn-gallery-brand"><span>{t('galleryBy')}</span></div>
            <div className="tn-gallery-tools">
               {zoom > 1 && <button type="button" className="tn-gallery-text" aria-label={t('resetZoom')} onClick={resetZoom}><RotateCcw size={16} />{t('resetZoom')}</button>}
               <button type="button" className="tn-gallery-text tn-gallery-immersive" aria-pressed={immersive} onClick={() => setImmersive(value => !value)}>
                  {immersive ? <Shrink size={16} /> : <Expand size={16} />}
                  {t(immersive ? 'exitImmersive' : 'immersive')}
               </button>
               <button type="button" className="tn-gallery-icon" aria-label={t('openOriginal')} disabled={!canSave(slide)} onClick={openOriginal}><SquareArrowOutUpRight size={18} /></button>
               {slide.kind === 'photo' && <button type="button" className="tn-gallery-icon" aria-label={t('copyImage')} disabled={!canSave(slide) || saving !== null} onClick={() => void copyImage()}><Copy size={18} /></button>}
               <button type="button" className="tn-gallery-text" disabled={!canSave(slide) || saving !== null} onClick={() => void save([safeIndex])}><Download size={16} />{saving ? t('downloading', { n: saving.done, total: saving.total }) : t('download')}</button>
               {savable.length > 1 && <button type="button" className="tn-gallery-text" disabled={saving !== null} onClick={() => void save(savable)}>{t('downloadAll')}</button>}
            </div>
         </header>
         <div
            className="tn-gallery-stage"
            ref={stageRef}
            onClick={onStageClick}
            onClickCapture={event => {
               if (!skipClick.current || !event.detail) return;
               skipClick.current = false;
               event.stopPropagation();
               event.preventDefault();
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={finishGesture}
            onPointerCancel={finishGesture}
            onLostPointerCapture={finishGesture}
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
                  <SlideView key={`${token}-${itemIndex}-${item.full}`} slide={item} width={width} current={itemIndex === safeIndex} startAt={itemIndex === start ? resumeAt : 0} zoom={itemIndex === safeIndex ? zoom : 1} pan={pan} />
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
                  {item.thumb || item.full ? <img src={item.thumb || item.full} alt="" draggable={false} /> : <span />}
               </button>
            ))}
         </div>
      </div>
   );
});

const SlideView = ({ slide, width, current, startAt, zoom, pan }: { slide: GallerySlide; width: number; current: boolean; startAt: number; zoom: number; pan: typeof centered }) => (
   <div className="tn-gallery-slide" data-current={current || undefined} style={{ width: width || '100%' }}>
      <div className="tn-gallery-frame">
         {slide.kind === 'photo' ? (
            <GalleryPhoto slide={slide} zoom={zoom} pan={pan} />
         ) : (
            <GalleryPlayer slide={slide} active={current} startAt={startAt} />
         )}
      </div>
   </div>
);

function GalleryPhoto({ slide, zoom, pan }: { slide: GallerySlide; zoom: number; pan: typeof centered }) {
   const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
   const [attempt, setAttempt] = useState(0);
   const retry = () => {
      setStatus('loading');
      setAttempt(value => value + 1);
   };

   return <>
      <img
         key={attempt}
         src={slide.full || slide.thumb}
         alt={slide.alt}
         draggable={false}
         data-placeholder={status !== 'ready' || undefined}
         onLoad={() => setStatus('ready')}
         onError={() => setStatus('failed')}
         style={{ transform: `translate(${(pan.x * (zoom - 1) - 1) * 50}%, ${(pan.y * (zoom - 1) - 1) * 50}%) scale(${zoom})` }}
      />
      {status === 'loading' && <div className="tn-gallery-placeholder" role="status">
         <span className="tn-spinner" aria-hidden="true" />{t('loadingImage')}
      </div>}
      {status === 'failed' && <div className="tn-gallery-placeholder">
         {t('imageLoadFailed')}
         <button type="button" className="tn-gallery-text" onClick={retry}>{t('retry')}</button>
      </div>}
   </>;
}
