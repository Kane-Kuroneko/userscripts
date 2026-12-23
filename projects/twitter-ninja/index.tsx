import React from 'react';
import { createRoot } from 'react-dom/client';
import { observePageLanguage, t } from './i18n';

import './style.less';

import { reaxel_SettingsPanel } from './features/settings/reaxel';
import { reaxel_Settings } from './state/settings';
import { Gallery } from './features/gallery/Gallery';
import { Drawer } from './features/drawer';
import { SettingsPanel } from './features/settings/SettingsPanel';
import { installFeatures } from './app/features';
import { installTrustNormalizer } from './core/trust';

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

      GM.registerMenuCommand(`🔄 ${t('reset')}`, () => {
         if (!confirm(t('resetConfirm'))) return;
         reaxel_Settings.reset();
      });
   } catch (error) {
      console.warn('[Twitter Ninja] 菜单注册失败:', error);
   }
};

const bootstrap = async (): Promise<void> => {
   installTrustNormalizer();
   await whenBodyReady();
   observePageLanguage();
   try {
      await reaxel_Settings.load();
   } catch (error) {
      console.error('[Twitter Ninja] 设置初始化失败:', error);
   }

   await installFeatures();

   try {
      mountReactUI();
   } catch (error) {
      console.error('[Twitter Ninja] React 挂载失败:', error);
   }

   registerMenuCommands();

   console.log('[Twitter Ninja] ✅ 初始化完成');
};

if (window.top === window.self) void bootstrap();

