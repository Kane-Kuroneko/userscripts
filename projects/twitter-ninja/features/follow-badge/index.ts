/**
 * 关注关系徽章
 * 关系数据来自 X 用户实体，不自己发 GraphQL。
 * 徽章必须与 @handle 处在同一横向 flex 行内，不能塞进 handle 的纵向包装层。
 */

import { twitterAPI, type UserProfile } from '../../services/api.service';
import { blockActions } from '../../platform/x/block-actions';
import { t } from '../../i18n';
import { reaxel_Settings } from '../../state/settings';
import { relationshipStore, RelationshipState } from '../../services/relationship.service';
import { isDarkTheme } from '../../core/theme';

const MARK = 'data-tn-badge';
const MAX_CONCURRENT = 3;

let observer: MutationObserver | null = null;
let unsubscribe: (() => void) | null = null;
let scheduled = false;
let running = 0;
let blocks: ReturnType<typeof blockActions> | undefined;
let stopBlocks: (() => void) | undefined;
const cellProfiles = new WeakMap<HTMLElement, UserProfile>();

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

   if (wrap && row && cell.contains(row) && getComputedStyle(row).flexDirection === 'row') {
      row.insertBefore(badge, wrap.nextSibling);
      return true;
   }
   if (wrap) {
      wrap.appendChild(badge);
      return true;
   }
   return false;
};

export const relationshipLabel = (state: Partial<RelationshipState>): { text: string; kind: string } | null => {
   if (state.blocking) return { text: t('blocked'), kind: 'blocked' };
   if (state.blockedBy) return { text: t('blocksYou'), kind: 'blocked-by' };
   if (state.following && state.followedBy) return { text: t('mutual'), kind: 'mutual' };
   if (state.following) return { text: t('following'), kind: 'following' };
   if (state.followedBy) return { text: t('followsYou'), kind: 'follows-you' };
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
      const label = document.createElement('span');
      label.className = 'tn-badge-label';
      badge.append(label);
      if (!mountBadge(cell, badge)) {
         cell.setAttribute(MARK, 'failed');
         return;
      }
   }

   badge.dataset.kind = described.kind;
   badge.dataset.theme = isDarkTheme() ? 'dark' : 'light';
   badge.title = `Twitter Ninja · @${handle} · ${described.text}`;
   const label = badge.querySelector('.tn-badge-label');
   if (label) label.textContent = described.text;
   cell.dataset.tnHandle = handle.toLowerCase();
   cell.setAttribute(MARK, described.kind);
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
   if (!cell.isConnected || pickHandle(cell).toLowerCase() !== handle.toLowerCase() || !reaxel_Settings.store.showFollowStatus) return;

   if (!profile) {
      cell.setAttribute(MARK, 'failed');
      return;
   }

   cellProfiles.set(cell, profile);
   const relation = relationshipStore.resolve(handle, profile);
   updateCell(cell, handle, relationshipLabel({ ...relation, blocking: blocks?.read(profile.userId) ?? relation.blocking }));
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
   if (!blocks) {
      try {
         blocks = blockActions();
         stopBlocks = blocks.subscribe(scheduleScan);
      } catch { /* X may still be mounting. */ }
   }
   const cells = document.querySelectorAll('[data-testid="User-Name"]');
   cells.forEach(node => {
      if (!(node instanceof HTMLElement)) return;

      const handle = pickHandle(node);
      const mark = node.getAttribute(MARK);
      const profile = cellProfiles.get(node);
      if (profile && handle.toLowerCase() === node.dataset.tnHandle) {
         const live = blocks?.read(profile.userId);
         if (live !== undefined && (mark === 'blocked') !== live) {
            updateCell(node, handle, relationshipLabel({ ...relationshipStore.resolve(handle, profile), blocking: live }));
            return;
         }
      }
      if (handle.toLowerCase() === node.dataset.tnHandle && (cellHasBadge(node) || ['none', 'failed', 'pending'].includes(mark ?? ''))) return;
      if (handle.toLowerCase() !== node.dataset.tnHandle) {
         ownBadge(node)?.remove();
         cellProfiles.delete(node);
      }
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

const handleRelationshipChange = (handle: string): void => {
   if (!reaxel_Settings.store.showFollowStatus) return;
   document.querySelectorAll('[data-testid="User-Name"]').forEach(node => {
      if (!(node instanceof HTMLElement)) return;
      if (node.dataset.tnHandle !== handle) return;
      void applyBadge(node, handle);
   });
};

export const initFollowBadge = (): void => {
   if (observer) return;
   scan();
   observer = new MutationObserver(scheduleScan);
   observer.observe(document.body, { childList: true, subtree: true });
   unsubscribe = relationshipStore.subscribe(handleRelationshipChange);
};

export function translateBadges() {
   const labels = { blocked: 'blocked', 'blocked-by': 'blocksYou', mutual: 'mutual', following: 'following', 'follows-you': 'followsYou' } as const;
   document.querySelectorAll<HTMLElement>('.tn-badge[data-kind]').forEach(badge => {
      const key = labels[badge.dataset.kind as keyof typeof labels];
      const label = badge.querySelector('.tn-badge-label');
      if (!key || !label) return;
      label.textContent = t(key);
      badge.title = `Twitter Ninja · @${badge.closest<HTMLElement>('[data-tn-handle]')?.dataset.tnHandle} · ${label.textContent}`;
   });
}

export const stopFollowBadge = (): void => {
   stopBlocks?.();
   stopBlocks = undefined;
   blocks = undefined;
   observer?.disconnect();
   observer = null;
   unsubscribe?.();
   unsubscribe = null;
   queue.length = 0;
   document.querySelectorAll(`[${MARK}]`).forEach(cell => {
      cell.querySelector('.tn-badge')?.remove();
      cell.removeAttribute(MARK);
      cell.removeAttribute('data-tn-handle');
   });
};
