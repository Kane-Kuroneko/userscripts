export function hasNativeOverlay() {
   const overlays = document.querySelectorAll('#layers :is([role="menu"], [aria-modal="true"], [data-testid="sheetDialog"])');
   return Array.from(overlays).some(node => !node.closest('#twitter-ninja-root'));
}

/** Native settings and media views can retain the timeline underneath a modal. */
export function onReadingSurface() {
   const path = location.pathname;
   if (/^\/(?:i\/)?(?:settings|account|flow|login|logout|messages|chat|compose)(?:\/|$)/i.test(path)) return false;
   if (/\/status\/\d+\/(?:photo|video)(?:\/|$)/i.test(path)) return false;
   if (document.fullscreenElement || document.pictureInPictureElement) return false;
   return !document.querySelector('#layers [aria-modal="true"], #layers [data-testid="sheetDialog"]');
}

export function visibleContent(node: Element) {
   if (node.closest('[hidden], [aria-hidden="true"], [inert], [data-testid="previewInterstitial"]')) return false;
   return !node.checkVisibility || node.checkVisibility({ visibilityProperty: true });
}
