import { obsReaction } from 'reaxes';
import { reaxel_Settings } from '../state/settings';
import { language, t } from '../i18n';
import { readHandle } from '../features/signature/mount';
import { loadedUsers, relation } from '../platform/x/page-runtime';
import { installReader } from '../features/drawer';
import { downloadHistory } from '../features/media-save/history';
import { installMediaSave } from '../features/media-save/timeline';

function decorateAuthors() {
   const settings = reaxel_Settings.store;
   const users = settings.showFollowStatus || settings.showUserSignature ? loadedUsers() : undefined;
   const live = new Set<Element>();
   for (const cell of document.querySelectorAll<HTMLElement>('article [data-testid="User-Name"]')) {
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
      if (!live.has(node)) node.remove();
   });
}

export async function installFeatures() {
   await downloadHistory.load();
   installMediaSave();
   const updateReader = installReader();
   const settings = reaxel_Settings.store;
   let frame = 0;
   const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
         frame = 0;
         decorateAuthors();
         updateReader();
      });
   };
   obsReaction(schedule, () => [language(), settings.enableDrawerView, settings.showFollowStatus, settings.showUserSignature]);
   new MutationObserver(schedule).observe(document.body, { childList: true, characterData: true, subtree: true });
   window.addEventListener('popstate', schedule);
   window.addEventListener('pageshow', schedule);
   schedule();
}
