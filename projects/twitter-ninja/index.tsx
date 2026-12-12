import React from 'react';
import { createRoot } from 'react-dom/client';
import { observePageLanguage, t } from './i18n';

import './style.less';

import { installPageHook } from './platform/x/page-bridge';
import { reaxel_SettingsPanel } from './features/settings/reaxel';
import { reaxel_Settings } from './state/settings';
import { Drawer } from './features/drawer';
import { Gallery } from './features/gallery/Gallery';
import { openRequestedQuote } from './features/drawer/quote-compose';
import { SettingsPanel } from './features/settings/SettingsPanel';
import { installFeatures } from './app/features';
import { installRelationshipObserver } from './services/relationship.service';
import { installDetailBlockNavigation } from './platform/x/detail-block-navigation';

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

installPageHook();
installRelationshipObserver();
installDetailBlockNavigation();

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
         <Gallery />
      </>,
   );
};

const registerMenuCommands = (): void => {
   try {
      GM.registerMenuCommand(`⚙️ Twitter Ninja · ${t('settings')}`, reaxel_SettingsPanel.open);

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

const bootstrap = async (): Promise<void> => {
   await whenBodyReady();
   observePageLanguage();
   openRequestedQuote();

   try {
      await reaxel_Settings.load();
   } catch (error) {
      console.error('[Twitter Ninja] 设置初始化失败:', error);
   }

   installFeatures();

   try {
      mountReactUI();
   } catch (error) {
      console.error('[Twitter Ninja] React 挂载失败:', error);
   }

   registerMenuCommands();

   console.log('[Twitter Ninja] ✅ 初始化完成');
};

void bootstrap();
