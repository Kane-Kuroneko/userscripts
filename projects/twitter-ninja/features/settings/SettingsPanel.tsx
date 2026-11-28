/**
 * 设置面板
 */

import React from 'react';
import { reaxel_SettingsPanel } from './reaxel';
import { reaxper } from 'reaxes-react';
import { reaxel_Settings, TwitterNinjaSettings } from '../../state/settings';
import { isDarkTheme } from '../../core/theme';
import { t } from '../../i18n';
import { locales } from '../../i18n/catalog';
import { aiEvaluator } from '../../services/ai-evaluator.service';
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

const AIConnection = () => {
   const store = reaxel_Settings.store;
   const [endpoint, setEndpoint] = React.useState(store.aiEndpoint);
   const [model, setModel] = React.useState(store.aiModel);
   const [busy, setBusy] = React.useState(false);
   const [result, setResult] = React.useState('');
   const connection = { aiEndpoint: endpoint.trim(), aiModel: model.trim() };
   const local = URL.canParse(connection.aiEndpoint) && (() => {
      const url = new URL(connection.aiEndpoint);
      return ['http:', 'https:'].includes(url.protocol) && url.hostname === '127.0.0.1' && !url.username && !url.password;
   })();
   const disabled = busy || !local || !connection.aiModel;
   const test = async () => {
      setBusy(true);
      setResult('');
      try {
         const evaluation = await aiEvaluator.testConnection(connection);
         setResult(`${evaluation.confidence}% · ${evaluation.reasoning}`);
      } catch (error) {
         setResult(t('failed', { action: error instanceof Error ? error.message : 'AI' }));
      } finally {
         setBusy(false);
      }
   };
   return <div className="tn-ai-connection">
      <label>{t('aiEndpoint')} (127.0.0.1)<input type="url" disabled={busy} value={endpoint} onChange={event => { setEndpoint(event.target.value); setResult(''); }} /></label>
      <label>{t('aiModel')}<input disabled={busy} value={model} onChange={event => { setModel(event.target.value); setResult(''); }} /></label>
      <div className="tn-segment">
         <button type="button" disabled={disabled} onClick={test}>{busy ? '…' : t('aiTest')}</button>
         <button type="button" disabled={disabled || (connection.aiEndpoint === store.aiEndpoint && connection.aiModel === store.aiModel)} onClick={() => { reaxel_Settings.update(connection); setResult(t('aiSaved')); }}>{t('aiSave')}</button>
      </div>
      <output aria-live="polite">{result}</output>
   </div>;
};

export const SettingsPanel = reaxper(() => {
   const settings = reaxel_Settings.store;
   const panel = reaxel_SettingsPanel;

   const set = <K extends keyof TwitterNinjaSettings>(key: K, value: TwitterNinjaSettings[K]): void => {
      reaxel_Settings.update({ [key]: value } as Partial<TwitterNinjaSettings>);
   };

   if (!panel.store.opened) {
      return (
         <button className="tn-fab" type="button" title={`Twitter Ninja · ${t('settings')}`} onClick={panel.open}>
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
         aria-label={`Twitter Ninja · ${t('settings')}`}
      >
         <div className="tn-panel-mask" onClick={panel.close} />
         <section className="tn-panel">
            <header className="tn-panel-header">
               <h2>Twitter Ninja</h2>
               <button className="tn-panel-close" type="button" aria-label={t('close')} onClick={panel.close}>
                  ✕
               </button>
            </header>

            <div className="tn-panel-body">
               <label className="tn-setting-row">
                  <span className="tn-setting-copy tn-setting-label">{t('language')}</span>
                  <select value={settings.language} onChange={event => set('language', event.target.value as TwitterNinjaSettings['language'])}>
                     <option value="auto">{t('automatic')}</option>
                     {locales.map(locale => <option key={locale} value={locale}>{new Intl.DisplayNames([locale], { type: 'language' }).of(locale)}</option>)}
                  </select>
               </label>
               <h3 className="tn-panel-group">{t('ui')}</h3>
               <ToggleRow
                  label={t('badges')}
                  hint={t('badgesHint')}
                  checked={settings.showFollowStatus}
                  onChange={next => set('showFollowStatus', next)}
               />
               <ToggleRow
                  label={t('bios')}
                  hint={t('biosHint')}
                  checked={settings.showUserSignature}
                  onChange={next => set('showUserSignature', next)}
               />
               <ToggleRow
                  label={t('drawer')}
                  hint={t('drawerHint')}
                  checked={settings.enableDrawerView}
                  onChange={next => set('enableDrawerView', next)}
               />
               <ToggleRow
                  label={t('hidden')}
                  hint={t('reveal')}
                  checked={settings.showHiddenContent}
                  onChange={next => set('showHiddenContent', next)}
               />
               <ToggleRow label={t('quickBlock')} checked={settings.showQuickBlock} onChange={next => set('showQuickBlock', next)} />

               <h3 className="tn-panel-group">{t('side')}</h3>
               <div className="tn-segment">
                  <button
                     type="button"
                     data-active={settings.drawerPosition === 'left' ? 'true' : 'false'}
                     onClick={() => set('drawerPosition', 'left')}
                  >
                     {t('left')}
                  </button>
                  <button
                     type="button"
                     data-active={settings.drawerPosition === 'right' ? 'true' : 'false'}
                     onClick={() => set('drawerPosition', 'right')}
                  >
                     {t('right')}
                  </button>
               </div>

               <h3 className="tn-panel-group">{t('automation')}</h3>
               <ToggleRow
                  label={t('autoBlock')}
                  hint={t('autoHint')}
                  checked={settings.autoBlockEnabled}
                  onChange={next => set('autoBlockEnabled', next)}
               />
               <ToggleRow
                  label={t('blockBack')}
                  checked={settings.autoBlockMutualBlockers}
                  onChange={next => set('autoBlockMutualBlockers', next)}
               />
               <ToggleRow
                  label={t('ai')}
                  hint={t('aiHint')}
                  checked={settings.aiEnabled}
                  onChange={next => set('aiEnabled', next)}
               />
               <AIConnection />
               <ToggleRow
                  label={t('aiBlock')}
                  hint={t('aiBlockHint')}
                  checked={settings.aiAutoEvaluate}
                  onChange={next => set('aiAutoEvaluate', next)}
               />

               <div className="tn-panel-stat">
                  {t('blockedCount', { n: settings.localBlockList.length })}
               </div>
            </div>
         </section>
      </div>
   );
});
