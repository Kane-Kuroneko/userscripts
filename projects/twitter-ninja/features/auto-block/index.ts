/**
 * 自动拉黑
 * 对已屏蔽自己的账号自动回拉，可选接入本地 LLM 评分。
 */

import { twitterAPI } from '../../services/api.service';
import { reaxel_Settings, settingsManager } from '../../services/settings.service';
import { aiEvaluator } from '../../services/ai-evaluator.service';

const MARK = 'data-tn-autoblock';

let observer: MutationObserver | null = null;
let scheduled = false;
let processing = false;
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
   const profile = await twitterAPI.getUserProfile(handle);
   if (!profile) return;
   if (settingsManager.isInBlockList(profile.userId)) return;

   let shouldBlock = false;
   let reason = '';

   if (reaxel_Settings.store.autoBlockMutualBlockers && profile.blockedBy) {
      shouldBlock = true;
      reason = '对方已屏蔽你';
   }

   if (reaxel_Settings.store.aiEnabled && reaxel_Settings.store.aiAutoEvaluate) {
      const tweets = await twitterAPI.getUserTweets(profile.userId, 20);
      const evaluation = await aiEvaluator.evaluateUser({
         userId: profile.userId,
         username: profile.handle,
         displayName: profile.name,
         bio: profile.bio,
         tweets: tweets.map(tweet => ({
            text: tweet?.legacy?.full_text ?? '',
            timestamp: tweet?.legacy?.created_at ?? '',
         })),
         replies: [],
      });
      if (aiEvaluator.shouldAutoBlock(evaluation)) {
         shouldBlock = true;
         reason = `AI ${evaluation.confidence}%: ${evaluation.reasoning}`;
      }
   }

   if (!shouldBlock) {
      cell.setAttribute(MARK, 'skipped');
      return;
   }

   const success = await twitterAPI.blockUser(profile.userId);
   if (success) {
      settingsManager.addToBlockList(profile.userId);
      cell.setAttribute(MARK, 'blocked');
      notify(`已拉黑 @${profile.handle}`, reason);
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
      await sleep(reaxel_Settings.store.requestDelay);
   }
   processing = false;
};

const scan = (): void => {
   if (!reaxel_Settings.store.autoBlockEnabled) return;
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
   observer?.disconnect();
   observer = null;
   pending.length = 0;
};
