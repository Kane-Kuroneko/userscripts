import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Download } from 'lucide-react';
import { reaxper } from 'reaxes-react';
import { t } from '../../i18n';
import { showToast } from '../../services/toast.service';
import { collectSlides, type GallerySlide } from '../gallery/media';
import { bindSaveAction } from './activate';
import { downloadHistory } from './history';
import { mediaIdentity } from './name';
import { saveMode } from './plan';
import { saveMedia } from './save';

import './style.less';

const kindKey = (kind: GallerySlide['kind']): 'kindVideo' | 'kindGif' | 'kindPhoto' => kind === 'video' ? 'kindVideo' : kind === 'gif' ? 'kindGif' : 'kindPhoto';

const recorded = (slide: GallerySlide, ids: readonly string[]) => {
   const id = mediaIdentity(slide.downloadUrl);
   return !!id && ids.includes(id);
};

export const MediaSave = reaxper(({ scope, place, slides }: { scope: Element; place: 'top' | 'bottom'; slides: GallerySlide[] }) => {
   const root = useRef<HTMLDivElement>(null);
   const tray = useRef<HTMLDivElement>(null);
   const [open, setOpen] = useState(false);
   const [anchor, setAnchor] = useState<{ top: number; left: number } | null>(null);
   const [saving, setSaving] = useState(false);
   const inFlight = useRef(false);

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

   const save = async (index: number) => {
      if (inFlight.current) return;
      const current = collectSlides(scope);
      if (!scope.isConnected || slides[index]?.downloadUrl !== current[index]?.downloadUrl) {
         setOpen(false);
         showToast(t('nothingToSave'));
         return;
      }
      inFlight.current = true;
      setSaving(true);
      try {
         await saveMedia(scope, current, index);
         showToast(t('savedFile'));
         setOpen(false);
      } catch {
         showToast(t('failed', { action: t('download') }));
      } finally {
         inFlight.current = false;
         setSaving(false);
      }
   };

   const onPill = () => {
      if (saveMode(slides.length) === 'direct') void save(0);
      else setOpen(value => !value);
   };

   const recordedIds = downloadHistory.store.ids;
   const marked = slides.length > 0 && slides.every(slide => recorded(slide, recordedIds));
   const count = slides.length;
   const label = saving ? t('downloading', { n: 1, total: 1 }) : marked ? t('downloaded') : t('download');

   return (
      <div className="tn-save" data-place={place} ref={root}>
         <button type="button" className="tn-save-pill" data-saved={marked && !saving ? 'true' : 'false'} aria-expanded={open} aria-label={label} title={`Twitter Ninja · ${label}`} disabled={saving} ref={node => bindSaveAction(node, () => void onPill())}>
            {marked && !saving ? <Check size={15} /> : <Download size={15} />}
            <span>{!saving && !marked && count > 1 ? `${t('download')} ${count}` : label}</span>
         </button>
         {open && anchor && createPortal(
            <div className="tn-save-tray" role="group" aria-label={t('download')} ref={tray} style={{ top: anchor.top, left: anchor.left, transform: place === 'bottom' ? 'translateY(-100%)' : undefined }}>
               {slides.map((slide, index) => (
                  <button
                     key={`${slide.downloadUrl}-${index}`}
                     type="button"
                     className="tn-save-tile"
                     data-saved={recorded(slide, recordedIds) ? 'true' : 'false'}
                     disabled={saving}
                     aria-label={recorded(slide, recordedIds) ? `${t('downloaded')} ${t('saveItem', { kind: t(kindKey(slide.kind)), n: index + 1 })}` : t('saveItem', { kind: t(kindKey(slide.kind)), n: index + 1 })}
                     ref={node => bindSaveAction(node, () => { void save(index); })}
                  >
                     <span>{t(kindKey(slide.kind))} {index + 1}</span>
                  </button>
               ))}
            </div>,
            document.body,
         )}
      </div>
   );
});
