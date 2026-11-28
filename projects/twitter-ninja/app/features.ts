import { obsReaction } from 'reaxes';
import { reaxel_Settings } from '../state/settings';
import { language } from '../i18n';
import { initFollowBadge, stopFollowBadge, translateBadges } from '../features/follow-badge';
import { initSignature, stopSignature } from '../features/signature';
import { initHiddenContent, stopHiddenContent, translateRevealButtons } from '../features/hidden-content';
import { initAutoBlock, stopAutoBlock } from '../features/auto-block';
import { installDrawerNavigation } from '../features/drawer/navigation';
import { installTimelineBlock } from '../features/quick-block/timeline';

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
   bind(() => settings.showQuickBlock, () => { stopTimelineBlock = installTimelineBlock(); }, () => stopTimelineBlock?.());
   bind(() => settings.enableDrawerView, () => { stopNavigation = installDrawerNavigation(); }, () => stopNavigation?.());
   bind(() => settings.showUserSignature, initSignature, stopSignature);
   bind(() => settings.showFollowStatus, initFollowBadge, stopFollowBadge);
   bind(() => settings.showHiddenContent, initHiddenContent, stopHiddenContent);
   bind(() => settings.autoBlockEnabled, initAutoBlock, stopAutoBlock, () => [settings.autoBlockMutualBlockers, settings.aiEnabled, settings.aiAutoEvaluate, settings.aiBlockThreshold, settings.aiEndpoint, settings.aiModel]);
   obsReaction(first => {
      if (first) return;
      translateBadges();
      translateRevealButtons();
   }, () => [language()]);
}
