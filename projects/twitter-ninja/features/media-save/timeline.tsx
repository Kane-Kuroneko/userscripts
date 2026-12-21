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
   signature: string;
   positioned: boolean;
}

export function installMediaSave() {
   installSaveActivation();
   const mounts = new Map<HTMLElement, Mount>();
   return (active: boolean) => {
      const live = new Set<HTMLElement>();
      for (const scope of active ? saveScopes() : []) {
         const box = mediaCluster(scope);
         if (!box) continue;
         const slides = collectSlides(scope);
         if (!slides.length) continue;
         const signature = JSON.stringify(slides.map(slide => [slide.downloadUrl, slide.thumb]));
         const tweetId = saveScopeId(scope);
         const place = savePlace(box);
         live.add(box);
         const mount = mounts.get(box);
         if (mount && mount.host.isConnected && mount.tweetId === tweetId && mount.place === place && mount.signature === signature) continue;
         const host = mount?.host ?? Object.assign(document.createElement('div'), { className: 'tn-save-host' });
         const positioned = mount?.positioned ?? getComputedStyle(box).position === 'static';
         if (!host.isConnected) {
            if (positioned) box.dataset.tnSaveBox = '1';
            box.append(host);
         }
         const root = mount?.root ?? createRoot(host);
         const target = scope;
         mounts.set(box, { host, root, tweetId, place, signature, positioned });
         root.render(<MediaSave key={tweetId + signature} hint={slides.length} place={place} preview={() => collectSlides(target)} source={() => loadScopeSlides(target)} />);
      }
      for (const [box, mount] of mounts) {
         if (live.has(box) && box.isConnected && mount.host.isConnected) continue;
         mount.root.unmount();
         mount.host.remove();
         if (mount.positioned) delete box.dataset.tnSaveBox;
         mounts.delete(box);
      }
   };
}
