/**
 * 在时间线和抽屉原帖的媒体上放保存按钮。
 * 点按留给按钮自己；不占用操作栏，也不把点击画面改成下载。
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { installSaveActivation } from './activate';
import { MediaSave } from './SaveButton';
import { loadScopeSlides, mediaCluster, savePlace, saveScopeId, saveScopes } from './locate';
import { collectSlides } from '../gallery/media';

interface Mount {
   host: HTMLElement;
   root: Root;
   tweetId: string;
   place: 'top' | 'bottom';
   hint: number;
   positioned: boolean;
}

export function installMediaSave() {
   installSaveActivation();
   const mounts = new Map<HTMLElement, Mount>();
   let frame = 0;
   const scan = () => {
      frame = 0;
      const live = new Set<HTMLElement>();
      for (const scope of saveScopes()) {
         const box = mediaCluster(scope);
         if (!box) continue;
         const hint = collectSlides(scope).length;
         if (!hint) continue;
         const tweetId = saveScopeId(scope);
         const place = savePlace(box);
         live.add(box);
         const mount = mounts.get(box);
         if (mount && mount.host.isConnected && mount.tweetId === tweetId && mount.place === place && mount.hint === hint) continue;
         const host = mount?.host ?? Object.assign(document.createElement('div'), { className: 'tn-save-host' });
         const positioned = mount?.positioned ?? getComputedStyle(box).position === 'static';
         if (!host.isConnected) {
            if (positioned) box.dataset.tnSaveBox = '1';
            box.append(host);
         }
         const root = mount?.root ?? createRoot(host);
         const target = scope;
         mounts.set(box, { host, root, tweetId, place, hint, positioned });
         root.render(<MediaSave hint={hint} place={place} preview={() => collectSlides(target)} source={() => loadScopeSlides(target)} />);
      }
      for (const [box, mount] of mounts) {
         if (live.has(box) && box.isConnected && mount.host.isConnected) continue;
         mount.root.unmount();
         mount.host.remove();
         if (mount.positioned) delete box.dataset.tnSaveBox;
         mounts.delete(box);
      }
   };
   const schedule = () => { if (!frame) frame = requestAnimationFrame(scan); };
   const observer = new MutationObserver(schedule);
   scan();
   observer.observe(document.body, { subtree: true, childList: true });
   return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      mounts.forEach((mount, box) => {
         mount.root.unmount();
         mount.host.remove();
         if (mount.positioned) delete box.dataset.tnSaveBox;
      });
      mounts.clear();
   };
}
