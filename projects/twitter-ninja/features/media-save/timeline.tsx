import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { installSaveActivation } from './activate';
import { MediaSave } from './SaveButton';
import { mediaCluster, savePlace, saveScopes } from './locate';
import { collectSlides } from '../gallery/media';

interface Mount {
   host: HTMLElement;
   root: Root;
   scope: Element;
   sources: string;
   place: 'top' | 'bottom';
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
         const slides = collectSlides(scope);
         if (!slides.length) continue;
         const sources = JSON.stringify(slides);
         const place = savePlace(box);
         live.add(box);
         const mount = mounts.get(box);
         if (mount && mount.host.isConnected && mount.scope === scope && mount.sources === sources && mount.place === place) continue;
         const host = mount?.host ?? Object.assign(document.createElement('div'), { className: 'tn-save-host' });
         const positioned = mount?.positioned ?? getComputedStyle(box).position === 'static';
         if (!host.isConnected) {
            if (positioned) box.dataset.tnSaveBox = '1';
            box.append(host);
         }
         const root = mount?.root ?? createRoot(host);
         mounts.set(box, { host, root, scope, sources, place, positioned });
         root.render(<MediaSave key={sources} place={place} slides={slides} scope={scope} />);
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
   for (const event of ['load', 'loadedmetadata', 'emptied', 'error']) document.addEventListener(event, schedule, true);
   observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'srcset', 'hidden', 'aria-hidden'] });
   return () => {
      observer.disconnect();
      for (const event of ['load', 'loadedmetadata', 'emptied', 'error']) document.removeEventListener(event, schedule, true);
      cancelAnimationFrame(frame);
      mounts.forEach((mount, box) => {
         mount.root.unmount();
         mount.host.remove();
         if (mount.positioned) delete box.dataset.tnSaveBox;
      });
      mounts.clear();
   };
}
