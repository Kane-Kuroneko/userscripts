import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { t } from '../../i18n';
import { reaxper } from 'reaxes-react';

interface Props {
   active: boolean;
   canRepost: boolean;
   canQuote: boolean;
   onRepost: () => void;
   onQuote: () => void;
   children: React.ReactNode;
}

export const RepostMenu = reaxper(({ active, canRepost, canQuote, onRepost, onQuote, children }: Props) => {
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
         disabled={!canRepost && !canQuote}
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
         <button ref={first} type="button" role="menuitem" disabled={!canRepost} onClick={() => { dismiss(); onRepost(); }}>{t(active ? 'undoRepost' : 'repost')}</button>
         <button type="button" role="menuitem" disabled={!canQuote} onClick={() => { dismiss(); onQuote(); }}>{t('quoteAction')}</button>
      </div>}
   </div>;
});
