/**
 * 设置面板
 */

import React from 'react';
import { useSelect } from 'react-select-search';
import { reaxel_SettingsPanel } from './reaxel';
import { reaxper } from 'reaxes-react';
import { reaxel_Settings, TwitterNinjaSettings } from '../../state/settings';
import { downloadHistory } from '../media-save/history';
import { isDarkTheme } from '../../core/theme';
import { t } from '../../i18n';
import { locales } from '../../i18n/catalog';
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

const LanguageSelect = reaxper(() => {
   const automatic = t('automatic');
   const options = React.useMemo(() => [{ value: 'auto' as const, name: automatic }, ...locales.map(value => ({
      value, name: new Intl.DisplayNames([value], { type: 'language' }).of(value) ?? value,
   }))], [automatic]);
   const [snapshot, trigger, optionProps] = useSelect({
      options, value: reaxel_Settings.store.language,
      onChange: value => {
         const option = options.find(item => item.value === value);
         if (option) reaxel_Settings.update({ language: option.value });
      },
   });
   const highlighted = Number(snapshot.highlighted);
   React.useEffect(() => {
      if (snapshot.focus && highlighted >= 0) document.getElementById(`tn-language-${highlighted}`)?.scrollIntoView({ block: 'nearest' });
   }, [snapshot.focus, highlighted]);
   return <div className="tn-language">
      <input {...trigger as unknown as React.ComponentPropsWithRef<'input'>} id="tn-language" className="tn-language-input" role="combobox"
         value={snapshot.displayValue} readOnly aria-expanded={snapshot.focus} aria-controls="tn-language-options"
         aria-activedescendant={snapshot.focus && highlighted >= 0 ? `tn-language-${highlighted}` : undefined} />
      <ul id="tn-language-options" role="listbox" aria-label={t('language')} hidden={!snapshot.focus}>
         {options.map((option, index) => <li key={option.value} role="presentation"><button {...optionProps as unknown as React.ButtonHTMLAttributes<HTMLButtonElement>}
            id={`tn-language-${index}`} type="button" value={option.value} role="option" aria-selected={option.value === reaxel_Settings.store.language}
            data-highlighted={highlighted === index}>{option.name}</button></li>)}
      </ul>
   </div>;
});

export const SettingsPanel = reaxper(() => {
   const settings = reaxel_Settings.store;
   const panel = reaxel_SettingsPanel;
   const opened = panel.store.opened;
   React.useEffect(() => {
      if (!opened) return;
      const escape = (event: KeyboardEvent) => {
         if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.repeat) return;
         if (document.querySelector('.tn-save-confirm[open], .tn-language-input[aria-expanded="true"]')) return;
         event.preventDefault();
         panel.close();
      };
      document.addEventListener('keydown', escape);
      return () => document.removeEventListener('keydown', escape);
   }, [opened, panel]);
   const set = <K extends keyof TwitterNinjaSettings>(key: K, value: TwitterNinjaSettings[K]): void => {
      reaxel_Settings.update({ [key]: value } as Partial<TwitterNinjaSettings>);
   };

   if (!opened) {
      return (
         <button className="tn-fab" type="button" title={`Twitter Ninja · ${t('settings')}`} aria-label={`Twitter Ninja · ${t('settings')}`} onClick={panel.open} />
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
               <div>
                  <span className="tn-panel-brand" lang="en">Twitter Ninja</span>
                  <h2>{t('settings')}</h2>
                  <p className="tn-panel-notice">{t('instantChanges')}</p>
               </div>
               <button className="tn-panel-close" type="button" aria-label={t('close')} onClick={panel.close}>
                  ✕
               </button>
            </header>

            <div className="tn-panel-body">
               <div className="tn-panel-card">
               <h3 className="tn-panel-group">{t('ui')}</h3>
               <div className="tn-setting-row tn-language-row">
                  <label htmlFor="tn-language" className="tn-setting-label">{t('language')}</label>
                  <LanguageSelect />
               </div>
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
               </div>
               <div className="tn-panel-card">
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
               <h3 className="tn-panel-group">{t('downloads')}</h3>
               <ToggleRow
                  label={t('rememberDownloads')}
                  hint={t('rememberDownloadsHint')}
                  checked={settings.rememberDownloads}
                  onChange={next => set('rememberDownloads', next)}
               />
               <div className="tn-filter-info" role="status">
                  <span>{t('downloadHistory', { n: downloadHistory.store.ids.length })}</span>
                  <button type="button" onClick={() => { if (downloadHistory.store.ids.length && confirm(t('clearDownloadsConfirm'))) downloadHistory.clear(); }}>{t('clearDownloads')}</button>
               </div>

               </div>
            </div>
         </section>
      </div>
   );
});
