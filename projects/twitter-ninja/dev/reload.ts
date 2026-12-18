import { verifyArchitecture } from '../platform/x/runtime-live-entry';
import { decideDevReload } from './reload-decision';

declare const __webpack_hash__: string;

const page = (typeof unsafeWindow === 'undefined' ? window : unsafeWindow) as Window & {
   __tnVerifyArchitecture?: typeof verifyArchitecture;
};
page.__tnVerifyArchitecture = verifyArchitecture;

const running = __webpack_hash__;
const key = 'twitter-ninja:dev-reload';
const root = document.documentElement;
if (root) root.dataset.tnDevBuild = running;

let timer = 0;
let reloading = false;

function storedAttempts(hash: string): number {
   const [target, attempts] = (sessionStorage.getItem(key) ?? '').split(':');
   return target === hash ? Number(attempts) || 0 : 0;
}

function schedule() {
   window.clearTimeout(timer);
   timer = window.setTimeout(() => { void checkBuild(); }, 2500);
}

async function checkBuild() {
   if (reloading) return;
   if (document.hidden || document.readyState !== 'complete') {
      schedule();
      return;
   }
   let serverHash: string | null = null;
   try {
      const response = await GM.xmlHttpRequest({ method: 'GET', url: `http://127.0.0.1:12301/tn-build.json?t=${Date.now()}`, anonymous: true, timeout: 3500 });
      if (response.status === 200) {
         const { hash } = JSON.parse(response.responseText) as { hash?: unknown };
         serverHash = typeof hash === 'string' ? hash : null;
      }
   } catch { /* 开发服务不在时保持当前包 */ }
   const next = decideDevReload({
      ready: document.readyState === 'complete',
      hidden: document.hidden,
      reloading,
      running,
      serverHash,
      attemptsForHash: serverHash ? storedAttempts(serverHash) : 0,
   });
   if (next.action === 'current') sessionStorage.removeItem(key);
   if (next.action === 'give-up' && next.warn && serverHash) {
      console.warn('[Twitter Ninja dev] Cached build is still running. Check the Tampermonkey external resource update interval.');
   }
   if (next.action === 'give-up' && serverHash) sessionStorage.setItem(key, `${serverHash}:${next.nextAttempts}`);
   if (next.action !== 'reload' || !serverHash) {
      schedule();
      return;
   }
   sessionStorage.setItem(key, `${serverHash}:${next.nextAttempts}`);
   console.info(`[Twitter Ninja dev] ${running} -> ${serverHash} (${next.nextAttempts}/5)`);
   reloading = true;
   window.clearTimeout(timer);
   location.reload();
}

window.addEventListener('pagehide', () => window.clearTimeout(timer), { once: true });
window.setTimeout(() => { void checkBuild(); }, 1200);
