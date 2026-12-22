/**
 * 在时间线和抽屉原帖的媒体上放保存按钮。
 * 点按留给按钮自己；不占用操作栏，也不把点击画面改成下载。
 */

import React, { useSyncExternalStore } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { installSaveActivation } from './activate';
import { MediaSave } from './SaveButton';
import { mediaCluster, savePlace, saveScopes } from './locate';
import { matchesSlides, readGroup, type LocalGroup } from './local';
import type { GallerySlide } from '../gallery/media';

interface Mount {
   host: HTMLElement;
   root: Root;
   group: LocalGroup;
   place: 'top' | 'bottom';
   positioned: boolean;
}

// Only X's native media mounts can grant a drawer or gallery access to a local group.
const mounts = new Map<HTMLElement, Mount>();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
   listeners.add(listener);
   return () => { listeners.delete(listener); };
}

export function usePageMedia(tweetId: string, slides: readonly GallerySlide[]) {
   return useSyncExternalStore(subscribe, () => {
      for (const { group } of mounts.values()) {
         if (group.tweetId === tweetId && matchesSlides(group, slides)) return group;
      }
   });
}

export function installMediaSave(refresh: () => void) {
   installSaveActivation();
   return (active: boolean) => {
      let changed = false;
      const live = new Set<HTMLElement>();
      for (const scope of active ? saveScopes() : []) {
         const box = mediaCluster(scope);
         if (!box) continue;
         const group = readGroup(scope, refresh);
         if (!group) continue;
         const place = savePlace(box);
         live.add(box);
         const mount = mounts.get(box);
         const previous = mount?.group;
         if (mount?.host.isConnected && mount.place === place && previous?.scope === scope
            && previous.tweetId === group.tweetId && previous.files.length === group.files.length
            && previous.files.every((file, index) => file === group.files[index])) continue;
         const host = mount?.host ?? Object.assign(document.createElement('div'), { className: 'tn-save-host' });
         const positioned = mount?.positioned ?? getComputedStyle(box).position === 'static';
         if (!host.isConnected) {
            if (positioned) box.dataset.tnSaveBox = '1';
            box.append(host);
         }
         const root = mount?.root ?? createRoot(host);
         mounts.set(box, { host, root, group, place, positioned });
         root.render(<MediaSave key={group.tweetId} group={group} place={place} />);
         changed = true;
      }
      for (const [box, mount] of mounts) {
         if (live.has(box) && box.isConnected && mount.host.isConnected) continue;
         mount.root.unmount();
         mount.host.remove();
         if (mount.positioned) delete box.dataset.tnSaveBox;
         mounts.delete(box);
         changed = true;
      }
      if (changed) listeners.forEach(listener => listener());
   };
}
