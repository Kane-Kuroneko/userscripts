import { obsReaction } from 'reaxes';
import { canRevealReplies, checkSearchFilter, reaxel_Settings } from '../state/settings';
import { reaxel_SettingsPanel } from '../features/settings/reaxel';
import { language } from '../i18n';
import { initFollowBadge, stopFollowBadge, translateBadges } from '../features/follow-badge';
import { initSignature, stopSignature } from '../features/signature';
import { initHiddenContent, stopHiddenContent, translateRevealButtons } from '../features/hidden-content';
import { initAutoBlock, stopAutoBlock } from '../features/auto-block';
import { installDrawerNavigation } from '../features/drawer/navigation';
import { reaxel_Gallery } from '../features/gallery/reaxel';
import { downloadHistory } from '../features/media-save/history';
import { installMediaSave } from '../features/media-save/timeline';
import { installTimelineBlock } from '../features/quick-block/timeline';
import { installTimelineViews } from '../features/timeline-views';
import { installNativeReplies } from '../features/hidden-content/native-replies';

function bind(enabled: () => boolean, start: () => void, stop: () => void, options: () => unknown[] = () => []) {
   return obsReaction(first => {
      if (!first) stop();
      if (enabled()) start();
   }, () => enabled() ? [true, ...options()] : [false]);
}

export function installFeatures() {
   const settings = reaxel_Settings.store;
   let stopNavigation: (() => void) | undefined;
   let stopTimelineBlock: (() => void) | undefined;
   let stopNativeReplies: (() => void) | undefined;
   const refresh = () => { if (settings.showBlockedMutedReplies || reaxel_SettingsPanel.store.opened) void checkSearchFilter(); };
   refresh();
   window.addEventListener('focus', refresh);
   const reveal = () => settings.showBlockedMutedReplies && canRevealReplies();
   bind(() => settings.collapseDiscover || reveal(), () => { stopNativeReplies = installNativeReplies(settings.collapseDiscover, reveal()); }, () => stopNativeReplies?.(), () => [settings.collapseDiscover, reveal()]);
   bind(() => settings.showQuickBlock, () => { stopTimelineBlock = installTimelineBlock(); }, () => stopTimelineBlock?.());
   void downloadHistory.load();
   installMediaSave();
   const refreshViews = installTimelineViews();
   bind(() => settings.enableDrawerView, () => { stopNavigation = installDrawerNavigation(); }, () => { stopNavigation?.(); reaxel_Gallery.close(); });
   bind(() => settings.showUserSignature, initSignature, stopSignature);
   bind(() => settings.showFollowStatus, initFollowBadge, stopFollowBadge);
   bind(() => settings.showHiddenContent, initHiddenContent, stopHiddenContent);
   bind(() => settings.autoBlockEnabled, initAutoBlock, stopAutoBlock, () => [settings.autoBlockMutualBlockers, settings.aiEnabled, settings.aiAutoEvaluate, settings.aiBlockThreshold, settings.aiEndpoint, settings.aiModel]);
   obsReaction(first => {
      if (first) return;
      translateBadges();
      refreshViews();
      translateRevealButtons();
   }, () => [language()]);
}
