import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { t } from '../../i18n';
import { reaxper } from 'reaxes-react';
import { quoteHref } from './quote-compose';

interface Props {
   id: string;
   handle: string;
   active: boolean;
   onRepost: () => void;
   children: React.ReactNode;
}

export const RepostMenu = reaxper(({ id, handle, active, onRepost, children }: Props) => {
   const [placement, setPlacement] = useState<'above' | 'below' | null>(null);
   const root = useRef<HTMLDivElement>(null);
   const trigger = useRef<HTMLButtonElement>(null);
   const first = useRef<HTMLButtonElement>(null);
   const menuId = useId();
   const dismiss = () => { setPlacement(null); trigger.current?.focus({ preventScroll: true }); };
   useLayoutEffect(() => { if (placement) first.current?.focus({ preventScroll: true }); }, [placement]);
   useEffect(() => {
      if (!placement) return;
      const outside = (event: Event) => {
         if (event.target instanceof Node && !root.current?.contains(event.target)) setPlacement(null);
      };
      const escape = (event: KeyboardEvent) => {
         if (event.key !== 'Escape') return;
         event.preventDefault();
         event.stopPropagation();
         dismiss();
      };
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('focusin', outside, true);
      window.addEventListener('keydown', escape, true);
      return () => {
         document.removeEventListener('pointerdown', outside, true);
         document.removeEventListener('focusin', outside, true);
         window.removeEventListener('keydown', escape, true);
      };
   }, [placement]);
   return <div ref={root} className="tn-repost-anchor">
      <button ref={trigger} type="button" className="tn-action" data-tone="retweet" data-active={active} aria-pressed={active}
         aria-label={t('repost')} aria-haspopup="menu" aria-expanded={!!placement} aria-controls={placement ? menuId : undefined}
         onClick={event => setPlacement(placement ? null : innerHeight - event.currentTarget.getBoundingClientRect().bottom < 110 ? 'above' : 'below')}>
         {children}
      </button>
      {placement && <div id={menuId} role="menu" aria-label={t('repost')} className="tn-repost-menu" data-placement={placement}
         onKeyDown={event => {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            const items = event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]');
            items[document.activeElement === items[0] ? 1 : 0].focus();
         }}>
         <button ref={first} type="button" role="menuitem" onClick={() => { dismiss(); onRepost(); }}>{t(active ? 'undoRepost' : 'repost')} · {t('onX')}</button>
         <a role="menuitem" href={quoteHref(id, handle)} target="_blank" rel="noopener noreferrer" onClick={dismiss}>{t('quoteAction')}</a>
      </div>}
   </div>;
});
