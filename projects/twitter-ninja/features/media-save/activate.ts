import { onReadingSurface } from '../../platform/x/surface';

/**
 * X 在 document 捕获阶段处理媒体链接。
 * 窗口捕获更早，这里停掉事件并自己执行按钮动作，避免帖子被换掉。
 */

const actions = new WeakMap<HTMLButtonElement, () => void>();
let installed = false;

export function bindSaveAction(node: HTMLButtonElement | null, action: () => void) {
   if (node) actions.set(node, action);
}

export function installSaveActivation() {
   if (installed) return;
   installed = true;
   window.addEventListener('click', event => {
      const button = event.target instanceof Element ? event.target.closest('button') : null;
      if (!button || event.defaultPrevented || event.button !== 0) return;
      const action = actions.get(button);
      if (!action || !onReadingSurface()) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.isTrusted && !button.disabled && button.isConnected) action();
   }, true);
}
