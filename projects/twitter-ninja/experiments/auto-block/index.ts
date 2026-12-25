/**
 * 自动拉黑
 * 对已屏蔽自己的账号自动回拉，可选接入本地 LLM 评分。
 */

import { twitterAPI } from '../../services/api.service';
import { getCurrentUserId } from '../../platform/x/auth';
import { blockActions } from '../../platform/x/block-actions';
import { reaxel_Settings } from '../../state/settings';
import { aiEvaluator } from './ai-evaluator.service';
import { experimentSettings } from './settings';
import { recentAuthorPosts } from './recent-author-posts';
import { t } from '../../i18n';

const MARK = 'data-tn-autoblock';

let observer: MutationObserver | null = null;
let scheduled = false;
let processing = false;
let generation = 0;
const pending: HTMLElement[] = [];

const sleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

const notify = (title: string, detail: string): void => {
   const node = document.createElement('div');
   node.className = 'tn-toast';
   const strong = document.createElement('strong');
   strong.textContent = title;
   const span = document.createElement('span');
   span.textContent = detail;
   node.append(strong, span);
   document.body.appendChild(node);
   setTimeout(() => node.remove(), 5000);
};

const pickHandle = (cell: HTMLElement): string => {
   const links = Array.from(cell.querySelectorAll('a[href^="/"]')) as HTMLAnchorElement[];
   for (const link of links) {
      const matched = (link.getAttribute('href') ?? '').match(/^\/([A-Za-z0-9_]{1,20})(?:$|\?)/);
      if (matched) return matched[1];
   }
   return '';
};

const inspect = async (cell: HTMLElement, handle: string): Promise<void> => {
   const started = generation;
   const viewer = getCurrentUserId();
   const active = () => !!viewer && viewer === getCurrentUserId() && started === generation && experimentSettings.autoBlockEnabled && cell.isConnected && pickHandle(cell) === handle;
   if (!active()) return;
   const profile = await twitterAPI.getUserProfile(handle);
   if (!active() || !profile) return;
   if (reaxel_Settings.isInBlockList(profile.userId)) return;

   let aiReason = '';

   if (experimentSettings.aiEnabled && experimentSettings.aiAutoEvaluate) {
      const tweets = recentAuthorPosts(profile.userId, 20);
      if (!active() || !experimentSettings.aiEnabled || !experimentSettings.aiAutoEvaluate) return;
      const evaluation = await aiEvaluator.evaluateUser({
         userId: profile.userId,
         username: profile.handle,
         displayName: profile.name,
         bio: profile.bio,
         tweets,
         replies: [],
      });
      if (experimentSettings.aiEnabled && aiEvaluator.shouldAutoBlock(evaluation)) {
         aiReason = `AI ${evaluation.confidence}%: ${evaluation.reasoning}`;
      }
   }

   if (!active()) return;
   const reason = aiReason || (experimentSettings.autoBlockMutualBlockers && profile.blockedBy ? t('blocksYou') : '');
   if (!reason) {
      cell.setAttribute(MARK, 'skipped');
      return;
   }

   const success = await blockActions().set(profile.userId, true, active);
   if (success) {
      reaxel_Settings.addToBlockList(profile.userId);
      cell.setAttribute(MARK, 'blocked');
      notify(`${t('blocked')} · @${profile.handle}`, reason);
   }
};

const drain = async (): Promise<void> => {
   if (processing) return;
   processing = true;
   while (pending.length > 0) {
      const cell = pending.shift();
      if (!cell) break;
      const handle = pickHandle(cell);
      try {
         if (handle) await inspect(cell, handle);
      } catch (error) {
         console.error('[Twitter Ninja] 自动拉黑失败:', error);
      }
      await sleep(experimentSettings.requestDelay);
   }
   processing = false;
};

const scan = (): void => {
   if (!experimentSettings.autoBlockEnabled) return;
   document.querySelectorAll('[data-testid="User-Name"]').forEach(node => {
      if (!(node instanceof HTMLElement)) return;
      if (node.getAttribute(MARK)) return;
      if (node.closest('#twitter-ninja-drawer')) return;
      node.setAttribute(MARK, 'queued');
      pending.push(node);
   });
   void drain();
};

const scheduleScan = (): void => {
   if (scheduled) return;
   scheduled = true;
   requestAnimationFrame(() => {
      scheduled = false;
      scan();
   });
};

export const initAutoBlock = (): void => {
   if (observer) return;
   scan();
   observer = new MutationObserver(scheduleScan);
   observer.observe(document.body, { childList: true, subtree: true });
};

export const stopAutoBlock = (): void => {
   if (!observer) return;
   generation++;
   observer?.disconnect();
   observer = null;
   pending.length = 0;
   document.querySelectorAll(`[${MARK}]`).forEach(cell => cell.removeAttribute(MARK));
};
