/**
 * 挂在媒体角上的保存。点画面仍然打开画廊。
 * 一个文件立刻保存；多个文件展开缩略条，点一张保存一张，或逐个保存。
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Download } from 'lucide-react';
import { reaxper } from 'reaxes-react';
import { t } from '../../i18n';
import { showToast } from '../../services/toast.service';
import { canSave, type GallerySlide } from '../gallery/media';
import { bindSaveAction } from './activate';
import { downloadHistory } from './history';
import { mediaIdentity } from './name';
import { saveMode } from './plan';
import { saveMedia } from './save';
import type { SavePack } from './locate';
import './style.less';

const kindKey = (kind: GallerySlide['kind']): 'kindVideo' | 'kindGif' | 'kindPhoto' => kind === 'video' ? 'kindVideo' : kind === 'gif' ? 'kindGif' : 'kindPhoto';

const recorded = (slide: GallerySlide, ids: readonly string[]) => {
   const id = mediaIdentity(slide.downloadUrl) || mediaIdentity(slide.thumb) || mediaIdentity(slide.full);
   return !!id && ids.includes(id);
};

export const MediaSave = reaxper(({ hint, place, source, preview }: { hint: number; place: 'top' | 'bottom'; source: () => Promise<SavePack>; preview?: () => GallerySlide[] }) => {
   const root = useRef<HTMLDivElement>(null);
   const tray = useRef<HTMLDivElement>(null);
   const eat = useRef<((event: Event) => void) | null>(null);
   const [open, setOpen] = useState(false);
   const [anchor, setAnchor] = useState<{ top: number; left: number } | null>(null);
   const [pack, setPack] = useState<SavePack | null>(null);
   const [busy, setBusy] = useState(false);
   const [saving, setSaving] = useState<{ done: number; total: number } | null>(null);

   useLayoutEffect(() => {
      if (!open) return;
      const update = () => {
         const pill = root.current?.querySelector('.tn-save-pill');
         if (!(pill instanceof HTMLElement) || !pill.isConnected) {
            setOpen(false);
            return;
         }
         const rect = pill.getBoundingClientRect();
         setAnchor({ top: place === 'bottom' ? rect.top - 8 : rect.bottom + 8, left: Math.max(8, rect.right - 220) });
      };
      update();
      window.addEventListener('scroll', update, true);
      window.addEventListener('resize', update);
      return () => {
         window.removeEventListener('scroll', update, true);
         window.removeEventListener('resize', update);
      };
   }, [open, place]);

   useEffect(() => {
      if (!open) return;
      const inside = (node: Node) => !!root.current?.contains(node) || !!tray.current?.contains(node);
      const outside = (event: Event) => {
         if (event.target instanceof Node && inside(event.target)) return;
         setOpen(false);
         if (eat.current) document.removeEventListener('click', eat.current, true);
         eat.current = (click: Event) => {
            click.preventDefault();
            click.stopPropagation();
            if (eat.current) document.removeEventListener('click', eat.current, true);
            eat.current = null;
         };
         document.addEventListener('click', eat.current, true);
      };
      const escape = (event: KeyboardEvent) => {
         if (event.key !== 'Escape' || event.repeat) return;
         event.preventDefault();
         event.stopPropagation();
         setOpen(false);
      };
      document.addEventListener('pointerdown', outside, true);
      window.addEventListener('keydown', escape, true);
      return () => {
         document.removeEventListener('pointerdown', outside, true);
         window.removeEventListener('keydown', escape, true);
      };
   }, [open]);
   useEffect(() => () => {
      if (eat.current) document.removeEventListener('click', eat.current, true);
   }, []);

   const save = async (indexes: number[], current: SavePack) => {
      const jobs = indexes.filter(index => current.slides[index] && canSave(current.slides[index]));
      if (!jobs.length) {
         showToast(t('nothingToSave'));
         return;
      }
      setSaving({ done: 1, total: jobs.length });
      try {
         await saveMedia(current, jobs, (done, total) => setSaving({ done, total }));
         showToast(t('savedFile'));
         setOpen(false);
      } catch {
         showToast(t('failed', { action: t('download') }));
      } finally {
         setSaving(null);
      }
   };

   const onPill = async () => {
      if (busy || saving) return;
      if (open) {
         setOpen(false);
         return;
      }
      setBusy(true);
      try {
         const next = await source();
         setPack(next);
         if (saveMode(next.slides.length) === 'direct') {
            const ready = next.slides.map((slide, index) => canSave(slide) ? index : -1).filter(index => index >= 0);
            await save(ready, next);
            return;
         }
         setOpen(true);
      } catch {
         showToast(t('failed', { action: t('download') }));
      } finally {
         setBusy(false);
      }
   };

   const recordedIds = downloadHistory.store.ids;
   const slides = pack?.slides.length ? pack.slides : preview?.() ?? [];
   const marked = slides.length > 0 && slides.every(slide => recorded(slide, recordedIds));
   const count = slides.length || hint;
   const label = saving ? t('downloading', { n: saving.done, total: saving.total }) : marked ? t('downloaded') : t('download');

   return (
      <div className="tn-save" data-place={place} ref={root}>
         <button type="button" className="tn-save-pill" data-saved={marked && !saving ? 'true' : 'false'} aria-expanded={open} aria-label={label} title={`Twitter Ninja · ${label}`} disabled={busy || saving !== null} ref={node => bindSaveAction(node, () => void onPill())}>
            {marked && !saving ? <Check size={15} /> : <Download size={15} />}
            <span>{saving ? t('downloading', { n: saving.done, total: saving.total }) : marked ? t('downloaded') : count > 1 ? `${t('download')} ${count}` : t('download')}</span>
         </button>
         {open && anchor && createPortal(
            <div className="tn-save-tray" role="group" aria-label={t('download')} ref={tray} style={{ top: anchor.top, left: anchor.left, transform: place === 'bottom' ? 'translateY(-100%)' : undefined }}>
               {slides.map((slide, index) => (
                  <button
                     key={`${slide.thumb || slide.downloadUrl}-${index}`}
                     type="button"
                     className="tn-save-tile"
                     data-saved={recorded(slide, recordedIds) ? 'true' : 'false'}
                     disabled={!canSave(slide) || saving !== null}
                     aria-label={recorded(slide, recordedIds) ? `${t('downloaded')} ${t('saveItem', { kind: t(kindKey(slide.kind)), n: index + 1 })}` : t('saveItem', { kind: t(kindKey(slide.kind)), n: index + 1 })}
                     ref={node => bindSaveAction(node, () => { if (pack) void save([index], pack); })}
                  >
                     {slide.thumb ? <img src={slide.thumb} alt="" /> : <span>{t(kindKey(slide.kind))}</span>}
                  </button>
               ))}
               <button type="button" className="tn-save-each" disabled={saving !== null} ref={node => bindSaveAction(node, () => { if (pack) void save(slides.map((_, item) => item), pack); })}>
                  {t('saveEach')}
               </button>
            </div>,
            document.body,
         )}
      </div>
   );
});
