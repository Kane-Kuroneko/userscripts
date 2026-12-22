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
import { bindSaveAction } from './activate';
import { downloadHistory } from './history';
import { mediaIdentity } from './name';
import { saveMode } from './plan';
import { saveMedia } from './save';
import { requireCurrent, type LocalFile, type LocalGroup } from './local';
import './style.less';

const recorded = (file: LocalFile, ids: readonly string[]) => ids.includes(mediaIdentity(file.src));

// Reuse the native image pixels. An <img src> here could cause another request when opening the tray.
function Tile({ file, position }: { file: LocalFile; position: number }) {
   const ref = useRef<HTMLCanvasElement>(null);
   useLayoutEffect(() => {
      const image = file.node;
      if (!(image instanceof HTMLImageElement) || !image.complete || image.currentSrc !== file.src) return;
      const { naturalWidth: width, naturalHeight: height } = image;
      const size = Math.min(width, height);
      if (size) ref.current?.getContext('2d')?.drawImage(image, (width - size) / 2, (height - size) / 2, size, size, 0, 0, 48, 48);
   }, [file]);
   return file.node instanceof HTMLImageElement ? <canvas ref={ref} width={48} height={48} /> : <span>{position}</span>;
}

export const MediaSave = reaxper(({ group, place }: { group: LocalGroup; place: 'top' | 'bottom' }) => {
   const root = useRef<HTMLDivElement>(null);
   const tray = useRef<HTMLDivElement>(null);
   const [open, setOpen] = useState(false);
   const [anchor, setAnchor] = useState<{ top: number; left: number } | null>(null);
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
      };
      const escape = (event: KeyboardEvent) => {
         if (event.key !== 'Escape' || event.repeat || event.isComposing || document.querySelector('.tn-save-confirm[open]')) return;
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

   const save = async (indexes: number[]) => {
      setSaving({ done: 1, total: indexes.length });
      try {
         await saveMedia(group, indexes, (done, total) => setSaving({ done, total }));
         showToast(t('savedFile'));
         setOpen(false);
      } catch (error) {
         if (error instanceof DOMException && error.name === 'AbortError') return;
         showToast(t('failed', { action: t('download') }));
      } finally {
         setSaving(null);
      }
   };

   const onPill = () => {
      if (saving) return;
      try {
         requireCurrent(group);
      } catch {
         setOpen(false);
         showToast(t('nothingToSave'));
         return;
      }
      if (saveMode(group.files.length) === 'direct') void save([0]);
      else setOpen(!open);
   };

   const recordedIds = downloadHistory.store.ids;
   const { files } = group;
   const marked = files.every(file => recorded(file, recordedIds));
   const count = files.length;
   const label = saving ? t('downloading', { n: saving.done, total: saving.total }) : marked ? t('downloaded') : t('download');

   return (
      <div className="tn-save" data-place={place} ref={root}>
         <button type="button" className="tn-save-pill" data-saved={marked && !saving ? 'true' : 'false'} aria-expanded={open} aria-label={label} title={`Twitter Ninja · ${label}`} disabled={saving !== null} ref={node => bindSaveAction(node, onPill)}>
            {marked && !saving ? <Check size={15} /> : <Download size={15} />}
            <span>{saving ? t('downloading', { n: saving.done, total: saving.total }) : marked ? t('downloaded') : count > 1 ? `${t('download')} ${count}` : t('download')}</span>
         </button>
         {open && anchor && createPortal(
            <div className="tn-save-tray" role="group" aria-label={t('download')} ref={tray} style={{ top: anchor.top, left: anchor.left, transform: place === 'bottom' ? 'translateY(-100%)' : undefined }}>
               {files.map((file, index) => {
                  const kind = t(file.kind === 'photo' ? 'kindPhoto' : 'kindVideo');
                  const saved = recorded(file, recordedIds);
                  const itemLabel = t('saveItem', { kind, n: index + 1 });
                  return (
                     <button
                        key={file.src + index}
                        type="button"
                        className="tn-save-tile"
                        data-saved={saved ? 'true' : 'false'}
                        disabled={saving !== null}
                        aria-label={saved ? t('downloaded') + ' · ' + itemLabel : itemLabel}
                        ref={node => bindSaveAction(node, () => void save([index]))}
                     >
                        <Tile file={file} position={index + 1} />
                     </button>
                  );
               })}
               <button type="button" className="tn-save-each" disabled={saving !== null} ref={node => bindSaveAction(node, () => void save(files.map((_, item) => item)))}>
                  {t('saveEach')}
               </button>
            </div>,
            document.body,
         )}
      </div>
   );
});
