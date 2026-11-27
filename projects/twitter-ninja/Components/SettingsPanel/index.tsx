/**
 * 设置面板
 */

import React, { useState } from 'react';
import { reaxper } from 'reaxes-react';
import { reaxel_Settings, TwitterNinjaSettings } from '../../services/settings.service';
import { isDarkTheme } from '../../core/theme';
import './style.less';

interface ToggleRowProps {
   label: string;
   hint?: string;
   checked: boolean;
   onChange: (next: boolean) => void;
}

const ToggleRow = ({ label, hint, checked, onChange }: ToggleRowProps) => (
   <button className="tn-setting-row" type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <span className="tn-setting-copy">
         <span className="tn-setting-label">{label}</span>
         {hint && <span className="tn-setting-hint">{hint}</span>}
      </span>
      <span className="tn-switch" data-on={checked ? 'true' : 'false'}>
         <span className="tn-switch-knob" />
      </span>
   </button>
);

export const SettingsPanel = reaxper(() => {
   const settings = reaxel_Settings.store;
   const [isOpen, setIsOpen] = useState(false);

   const set = <K extends keyof TwitterNinjaSettings>(key: K, value: TwitterNinjaSettings[K]): void => {
      reaxel_Settings.update({ [key]: value } as Partial<TwitterNinjaSettings>);
   };

   if (!isOpen) {
      return (
         <button className="tn-fab" type="button" title="Twitter Ninja 设置" onClick={() => setIsOpen(true)}>
            <span aria-hidden="true">🥷</span>
         </button>
      );
   }

   return (
      <div
         className="tn-panel-layer"
         data-theme={isDarkTheme() ? 'dark' : 'light'}
         role="dialog"
         aria-modal="true"
         aria-label="Twitter Ninja 设置"
      >
         <div className="tn-panel-mask" onClick={() => setIsOpen(false)} />
         <section className="tn-panel">
            <header className="tn-panel-header">
               <h2>Twitter Ninja</h2>
               <button className="tn-panel-close" type="button" aria-label="关闭" onClick={() => setIsOpen(false)}>
                  ✕
               </button>
            </header>

            <div className="tn-panel-body">
               <h3 className="tn-panel-group">界面</h3>
               <ToggleRow
                  label="关注关系徽章"
                  hint="在用户名旁显示 Following / Mutual 等标记"
                  checked={settings.showFollowStatus}
                  onChange={next => set('showFollowStatus', next)}
               />
               <ToggleRow
                  label="签名展示"
                  hint="在用户名下方显示个人简介"
                  checked={settings.showUserSignature}
                  onChange={next => set('showUserSignature', next)}
               />
               <ToggleRow
                  label="抽屉视图"
                  hint="点击推文时在侧边打开详情与评论"
                  checked={settings.enableDrawerView}
                  onChange={next => set('enableDrawerView', next)}
               />
               <ToggleRow
                  label="隐藏内容展开"
                  hint="为被屏蔽或折叠的内容提供展开按钮"
                  checked={settings.showHiddenContent}
                  onChange={next => set('showHiddenContent', next)}
               />

               <h3 className="tn-panel-group">抽屉位置</h3>
               <div className="tn-segment">
                  <button
                     type="button"
                     data-active={settings.drawerPosition === 'left' ? 'true' : 'false'}
                     onClick={() => set('drawerPosition', 'left')}
                  >
                     左侧
                  </button>
                  <button
                     type="button"
                     data-active={settings.drawerPosition === 'right' ? 'true' : 'false'}
                     onClick={() => set('drawerPosition', 'right')}
                  >
                     右侧
                  </button>
               </div>

               <h3 className="tn-panel-group">自动处理</h3>
               <ToggleRow
                  label="自动回拉黑"
                  hint="对方屏蔽你时自动拉黑对方"
                  checked={settings.autoBlockEnabled}
                  onChange={next => set('autoBlockEnabled', next)}
               />
               <ToggleRow
                  label="仅处理互相屏蔽"
                  hint="关闭后会处理所有命中条件的账号"
                  checked={settings.autoBlockMutualBlockers}
                  onChange={next => set('autoBlockMutualBlockers', next)}
               />
               <ToggleRow
                  label="启用本地 AI 评估"
                  hint="使用兼容 OpenAI 的本地模型进行内容评分"
                  checked={settings.aiEnabled}
                  onChange={next => set('aiEnabled', next)}
               />
               <ToggleRow
                  label="AI 自动判定"
                  hint="评分超过阈值时自动拉黑"
                  checked={settings.aiAutoEvaluate}
                  onChange={next => set('aiAutoEvaluate', next)}
               />

               <div className="tn-panel-stat">
                  已拉黑 <strong>{settings.localBlockList.length}</strong> 个账号
               </div>
            </div>
         </section>
      </div>
   );
});
