/**
 * 关注关系徽章
 * 关系数据来自 UserByScreenName 的 legacy 字段，单次请求同时拿到资料与关系。
 * 徽章必须与 @handle 处在同一横向 flex 行内，不能塞进 handle 的纵向包装层。
 */

import { twitterAPI, UserProfile } from '../../services/api.service';
import { reaxel_Settings } from '../../services/settings.service';
import { relationshipStore, RelationshipState } from '../../services/relationship.service';

const MARK = 'data-tn-badge';
const MAX_CONCURRENT = 3;

let observer: MutationObserver | null = null;
let unsubscribe: (() => void) | null = null;
let scheduled = false;
let running = 0;

interface QueueTask {
   cell: HTMLElement;
   handle: string;
}

const queue: QueueTask[] = [];

const pickHandle = (cell: HTMLElement): string => {
   const links = Array.from(cell.querySelectorAll('a[href^="/"]')) as HTMLAnchorElement[];
   for (const link of links) {
      const href = link.getAttribute('href') ?? '';
      const matched = href.match(/^\/([A-Za-z0-9_]{1,20})(?:$|\?)/);
      if (matched) return matched[1];
   }
   return '';
};

const findHandleAnchor = (cell: HTMLElement): HTMLAnchorElement | null => {
   const links = Array.from(cell.querySelectorAll('a[href^="/"]')) as HTMLAnchorElement[];
   return links.find(link => (link.textContent ?? '').trim().startsWith('@')) ?? links[0] ?? null;
};

const ownBadge = (cell: HTMLElement): HTMLElement | null => {
   const badges = Array.from(cell.querySelectorAll('.tn-badge')) as HTMLElement[];
   return badges.find(badge => badge.closest('[data-testid="User-Name"]') === cell) ?? null;
};

/**
 * 插到 handle 包装层的下一个兄弟位置，也就是 [@handle] [badge] · 2h 的同一行。
 */
const mountBadge = (cell: HTMLElement, badge: HTMLElement): boolean => {
   const anchor = findHandleAnchor(cell);
   const wrap = anchor?.parentElement;
   const row = wrap?.parentElement;

   if (wrap && row && getComputedStyle(row).flexDirection === 'row') {
      row.insertBefore(badge, wrap.nextSibling);
      return true;
   }
   if (wrap) {
      wrap.appendChild(badge);
      return true;
   }
   return false;
};

const describe = (state: Partial<RelationshipState>): { text: string; kind: string } | null => {
   if (state.blocking) return { text: 'Blocked', kind: 'blocked' };
   if (state.blockedBy) return { text: 'Blocks you', kind: 'blocked-by' };
   if (state.following && state.followedBy) return { text: 'Mutual', kind: 'mutual' };
   if (state.following) return { text: 'Following', kind: 'following' };
   if (state.followedBy) return { text: 'Follows you', kind: 'follows-you' };
   return null;
};

const updateCell = (
   cell: HTMLElement,
   handle: string,
   described: { text: string; kind: string } | null,
): void => {
   const existing = ownBadge(cell);

   if (!described) {
      existing?.remove();
      cell.setAttribute(MARK, 'none');
      return;
   }

   let badge = existing;
   if (!badge) {
      badge = document.createElement('span');
      badge.className = 'tn-badge';
      const dot = document.createElement('i');
      dot.className = 'tn-badge-dot';
      const label = document.createElement('span');
      label.className = 'tn-badge-label';
      badge.append(dot, label);
      if (!mountBadge(cell, badge)) {
         cell.setAttribute(MARK, 'failed');
         return;
      }
   }

   badge.dataset.kind = described.kind;
   badge.title = `@${handle} · ${described.text}`;
   const label = badge.querySelector('.tn-badge-label');
   if (label) label.textContent = described.text;
   cell.dataset.tnHandle = handle.toLowerCase();
   cell.setAttribute(MARK, described.kind);
};

const mergeProfile = (profile: UserProfile, handle: string): Partial<RelationshipState> => {
   const override = relationshipStore.get(handle);
   return {
      userId: override?.userId || profile.userId,
      following: override ? override.following : profile.following,
      followedBy: override?.followedBy || profile.followedBy,
      blocking: override?.blocking || profile.blocking,
      blockedBy: override?.blockedBy || profile.blockedBy,
   };
};

const pump = (): void => {
   while (running < MAX_CONCURRENT && queue.length > 0) {
      const task = queue.shift();
      if (!task) break;
      running += 1;
      void applyBadge(task.cell, task.handle).finally(() => {
         running -= 1;
         pump();
      });
   }
};

const applyBadge = async (cell: HTMLElement, handle: string): Promise<void> => {
   if (!cell.isConnected) return;

   const profile = await twitterAPI.getUserProfile(handle);
   if (!cell.isConnected) return;

   if (!profile) {
      cell.setAttribute(MARK, 'failed');
      return;
   }

   relationshipStore.hydrate(handle, profile);
   updateCell(cell, handle, describe(mergeProfile(profile, handle)));
};

const renderBadge = (cell: HTMLElement, handle: string): void => {
   cell.setAttribute(MARK, 'pending');
   cell.dataset.tnHandle = handle.toLowerCase();
   queue.push({ cell, handle });
   pump();
};

const cellHasBadge = (cell: HTMLElement): boolean => Boolean(ownBadge(cell));

const scan = (): void => {
   if (!reaxel_Settings.store.showFollowStatus) return;
   const cells = document.querySelectorAll('[data-testid="User-Name"]');
   cells.forEach(node => {
      if (!(node instanceof HTMLElement)) return;
      if (node.closest('#twitter-ninja-drawer')) return;

      const mark = node.getAttribute(MARK);
      if (mark && (cellHasBadge(node) || mark === 'none' || mark === 'no-user')) return;

      const handle = pickHandle(node);
      if (!handle) {
         node.setAttribute(MARK, 'no-user');
         return;
      }
      renderBadge(node, handle);
   });
};

const scheduleScan = (): void => {
   if (scheduled) return;
   scheduled = true;
   requestAnimationFrame(() => {
      scheduled = false;
      scan();
   });
};

const handleRelationshipChange = (handle: string, state: RelationshipState): void => {
   if (!reaxel_Settings.store.showFollowStatus) return;
   document.querySelectorAll('[data-testid="User-Name"]').forEach(node => {
      if (!(node instanceof HTMLElement)) return;
      if (node.dataset.tnHandle !== handle) return;
      updateCell(node, handle, describe(state));
   });
};

export const initFollowBadge = (): void => {
   if (observer) return;
   scan();
   observer = new MutationObserver(scheduleScan);
   observer.observe(document.body, { childList: true, subtree: true });
   unsubscribe = relationshipStore.subscribe(handleRelationshipChange);
};

export const stopFollowBadge = (): void => {
   observer?.disconnect();
   observer = null;
   unsubscribe?.();
   unsubscribe = null;
};
