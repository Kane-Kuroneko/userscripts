/** Native settings and media views can retain the timeline underneath a modal. */
export function onReadingSurface() {
   const path = location.pathname;
   if (/^\/(?:i\/)?(?:settings|account|flow|login|logout|messages|chat|compose|intent)(?:\/|$)/i.test(path)) return false;
   if (/\/status\/\d+\/(?:photo|video)(?:\/|$)/i.test(path)) return false;
   const player = document.fullscreenElement ?? document.pictureInPictureElement;
   if (player && !player.closest('.tn-gallery')) return false;
   return !document.querySelector('#layers [aria-modal="true"], #layers [data-testid="sheetDialog"]');
}

/** Leave IME, editing, native menus and the topmost dialog in control. */
export function readerShortcut(event: KeyboardEvent) {
   if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
   const target = event.target;
   if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="slider"]')) return false;
   return onReadingSurface() && !document.querySelector('.tn-save-confirm[open], .tn-panel-layer, #layers [role="menu"]');
}

export function visibleContent(node: Element) {
   if (node.closest('[hidden], [aria-hidden="true"], [inert], [data-testid="previewInterstitial"]')) return false;
   return !node.checkVisibility || node.checkVisibility({ visibilityProperty: true });
}
