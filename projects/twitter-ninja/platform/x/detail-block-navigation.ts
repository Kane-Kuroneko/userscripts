type DetailProps = { tweet?: { id_str?: string; user?: { blocking?: boolean } } };
type Detail = { props: DetailProps; componentDidUpdate(previous: DetailProps, ...args: unknown[]): unknown };
type Owner = { stateNode?: Detail; return?: Owner };

const blockRedirect = /^componentDidUpdate\((\w+)\)\{if\(this\.props\.tweet&&\1\.tweet&&!\1\.tweet\.user\.blocking&&this\.props\.tweet\.user\.blocking\)\{let\{history:(\w+)\}=this\.props;\2\.goBack\(\{backLocation:["']\/["']\}\)\}\}$/;
const guarded = new WeakSet<Detail>();
const statusId = () => location.pathname.match(/^\/(?:\w+|i\/web)\/status\/(\d+)\/?$/)?.[1];

export function installDetailBlockNavigation() {
   const arm = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('.tn-quick-block, [data-testid="caret"], [role="menuitem"], [data-testid="confirmationSheetConfirm"]')) return;
      const id = statusId();
      if (!id) return;
      for (const caret of Array.from(document.querySelectorAll('main article [data-testid="caret"]'))) {
         if (caret.closest('#twitter-ninja-root')) continue;
         const key = Object.keys(caret).find(name => name.startsWith('__reactFiber$'));
         let owner: Owner | undefined = key && Reflect.get(caret, key);
         while (owner) {
            const detail = owner.stateNode;
            if (detail?.props?.tweet?.id_str === id && typeof detail.componentDidUpdate === 'function') {
               if (guarded.has(detail)) return;
               const update = detail.componentDidUpdate;
               if (blockRedirect.test(Function.prototype.toString.call(update).replace(/\s+/g, ''))) {
                  detail.componentDidUpdate = function (previous, ...args) {
                     if (statusId() === this.props.tweet?.id_str && previous.tweet?.user && !previous.tweet.user.blocking && this.props.tweet?.user?.blocking) return;
                     return update.call(this, previous, ...args);
                  };
                  guarded.add(detail);
                  return;
               }
            }
            owner = owner.return;
         }
      }
   };
   window.addEventListener('click', arm, true);
}
