import { onReadingSurface, visibleContent } from '../platform/x/surface';
import { obsReaction } from 'reaxes';
import { reaxel_Settings } from '../state/settings';
import { language, t } from '../i18n';
import { readHandle } from '../features/signature/mount';
import { loadedUsers, relation } from '../platform/x/page-runtime';
import { installDrawerNavigation } from '../features/drawer/navigation';
import { downloadHistory } from '../features/media-save/history';
import { installMediaSave } from '../features/media-save/timeline';

function decorateAuthors(active: boolean) {
   const settings = reaxel_Settings.store;
   const cells = active && (settings.showFollowStatus || settings.showUserSignature)
      ? Array.from(document.querySelectorAll<HTMLElement>('article[data-testid="tweet"] [data-testid="User-Name"]')).filter(visibleContent)
      : [];
   const users = cells.length ? loadedUsers() : undefined;
   const live = new Set<Element>();
   for (const cell of cells) {
      const user = users?.get(readHandle(cell).toLowerCase());
      if (!user) continue;
      const key = settings.showFollowStatus && relation(user);
      if (key) {
         const badge = cell.querySelector<HTMLElement>('.tn-badge') ?? document.createElement('span');
         badge.className = 'tn-badge';
         badge.dataset.kind = key;
         if (badge.textContent !== t(key)) badge.textContent = t(key);
         if (!badge.isConnected) cell.append(badge);
         live.add(badge);
      }
      if (settings.showUserSignature && typeof user.description === 'string' && user.description.trim()) {
         // Keep the bio inside the author's column, away from the post action menu.
         const parent = cell.parentElement;
         if (!parent || getComputedStyle(parent).flexDirection !== 'column') continue;
         let bio = cell.nextElementSibling;
         if (!bio?.matches('.tn-signature')) {
            bio = document.createElement('div');
            bio.className = 'tn-signature';
            cell.after(bio);
         }
         if (bio.textContent !== user.description) bio.textContent = user.description;
         live.add(bio);
      }
   }
   document.querySelectorAll('.tn-badge, .tn-signature').forEach(node => {
      if (!live.has(node) && !node.closest('#twitter-ninja-root')) node.remove();
   });
}

export async function installFeatures() {
   await downloadHistory.load();
   const updateMedia = installMediaSave(() => schedule());
   const updateReader = installDrawerNavigation();
   const settings = reaxel_Settings.store;
   let frame = 0;
   let wasActive = true;
   let contentChanged = true;
   let main = document.querySelector('main');
   const update = () => {
      const active = onReadingSurface();
      if (!active && !wasActive) return;
      wasActive = active;
      updateReader(active, contentChanged);
      contentChanged = false;
      updateMedia(active);
      decorateAuthors(active);
   };
   const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
         frame = 0;
         update();
      });
   };
   obsReaction(schedule, () => [language(), settings.enableDrawerView, settings.showFollowStatus, settings.showUserSignature]);
   new MutationObserver(records => {
      const current = document.querySelector('main');
      contentChanged ||= current !== main || records.some(record => current?.contains(record.target));
      main = current;
      schedule();
   }).observe(document.body, {
      subtree: true, childList: true, attributes: true,
      attributeFilter: ['href', 'src', 'srcset', 'hidden', 'inert', 'aria-hidden', 'aria-modal', 'data-testid'],
   });
   for (const event of ['load', 'loadstart', 'progress', 'suspend', 'canplaythrough', 'durationchange', 'loadedmetadata', 'emptied', 'error', 'fullscreenchange', 'enterpictureinpicture', 'leavepictureinpicture']) {
      document.addEventListener(event, schedule, true);
   }
   // Navigation API covers same-document transitions without patching X history methods.
   if ('navigation' in window && window.navigation instanceof EventTarget) {
      window.navigation.addEventListener('currententrychange', schedule);
   }
   window.addEventListener('popstate', schedule);
   window.addEventListener('pageshow', schedule);
   schedule();
}
