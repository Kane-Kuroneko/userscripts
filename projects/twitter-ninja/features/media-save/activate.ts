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
   for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
      window.addEventListener(type, event => {
         const target = event.target;
         if (!(target instanceof Element) || !target.closest('.tn-save, .tn-save-tray')) return;
         event.preventDefault();
         event.stopPropagation();
         if (type !== 'click' || !(event instanceof MouseEvent) || event.button !== 0) return;
         const button = target.closest('button');
         if (event.isTrusted && button && !button.disabled && button.isConnected) actions.get(button)?.();
      }, true);
   }
}
