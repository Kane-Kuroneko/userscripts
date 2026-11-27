/**
 * Twitter Ninja 入口
 *
 * 分层：core 纯逻辑，services 业务封装，features 站点增强，Components React 组件。
 */

'use strict';

import React from 'react';
import { createRoot } from 'react-dom/client';
import { t } from './i18n';

import './style.less';

import { installGraphqlHarvester } from './core/x-graphql';
import { reaxel_Settings } from './services/settings.service';
import { reaxel_Drawer } from './features/drawer/reaxel';
import { Drawer } from './features/drawer';
import { SettingsPanel } from './Components/SettingsPanel';
import { initFollowBadge, stopFollowBadge } from './features/follow-badge';
import { initSignature, stopSignature } from './features/signature';
import { initHiddenContent, stopHiddenContent } from './features/hidden-content';
import { initAutoBlock, stopAutoBlock } from './features/auto-block';
import { installRelationshipObserver } from './services/relationship.service';

/* 抑制 webpack overlay 误捕 ResizeObserver 循环错误 */
window.addEventListener(
   'error',
   (event: ErrorEvent) => {
      if (event.message?.includes('ResizeObserver loop completed with undelivered notifications')) {
         event.stopPropagation();
      }
   },
   true,
);

installGraphqlHarvester();
installRelationshipObserver();

const whenBodyReady = (): Promise<void> =>
   new Promise(resolve => {
      if (document.body) {
         resolve();
         return;
      }
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
   });

const mountReactUI = (): void => {
   const container = document.createElement('div');
   container.id = 'twitter-ninja-root';
   document.body.appendChild(container);

   createRoot(container).render(
      <>
         <SettingsPanel />
         <Drawer />
      </>,
   );
};

const registerMenuCommands = (): void => {
   try {
      GM.registerMenuCommand(`⚙️ Twitter Ninja · ${t('settings')}`, () => {
         const trigger = document.querySelector<HTMLButtonElement>('#twitter-ninja-root .tn-fab');
         trigger?.click();
      });

      GM.registerMenuCommand(`📊 ${t('blockList')}`, () => {
         const count = reaxel_Settings.store.localBlockList.length;
         alert(t('blockedCount', { n: count }));
      });

      GM.registerMenuCommand(`🔄 ${t('reset')}`, async () => {
         if (!confirm(t('resetConfirm'))) return;
         await GM.setValue('twitter-ninja-settings', null);
         location.reload();
      });
   } catch (error) {
      console.warn('[Twitter Ninja] 菜单注册失败:', error);
   }
};

const syncFeatures = (): void => {
   const settings = reaxel_Settings.store;

   if (settings.showFollowStatus) initFollowBadge();
   else stopFollowBadge();

   if (settings.showUserSignature) initSignature();
   else stopSignature();

   if (settings.showHiddenContent) initHiddenContent();
   else stopHiddenContent();

   if (settings.autoBlockEnabled) initAutoBlock();
   else stopAutoBlock();
};

const bootstrap = async (): Promise<void> => {
   await whenBodyReady();

   try {
      await reaxel_Settings.load();
   } catch (error) {
      console.error('[Twitter Ninja] 设置初始化失败:', error);
   }

   try {
      reaxel_Drawer.init();
   } catch (error) {
      console.error('[Twitter Ninja] 抽屉初始化失败:', error);
   }

   syncFeatures();

   try {
      mountReactUI();
   } catch (error) {
      console.error('[Twitter Ninja] React 挂载失败:', error);
   }

   registerMenuCommands();

   reaxel_Settings.onChange(() => {
      syncFeatures();
   });

   console.log('[Twitter Ninja] ✅ 初始化完成');
};

void bootstrap();
