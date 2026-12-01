import { verifyAndRelease } from '../platform/x/runtime-live-entry';

declare const __webpack_hash__: string;

const page = (typeof unsafeWindow === 'undefined' ? window : unsafeWindow) as Window & {
   __tnVerifyArchitecture?: typeof verifyAndRelease;
};
page.__tnVerifyArchitecture = verifyAndRelease;

const running = __webpack_hash__;
const key = 'twitter-ninja:dev-reload';
document.documentElement.dataset.tnDevBuild = running;

async function checkBuild() {
   try {
      if (document.hidden) return;
      const response = await GM.xmlHttpRequest({ method: 'GET', url: `http://127.0.0.1:12301/tn-build.json?t=${Date.now()}`, anonymous: true, timeout: 3500 });
      if (response.status !== 200) return;
      const { hash } = JSON.parse(response.responseText);
      if (typeof hash !== 'string' || !/^[a-f0-9]{8,64}$/.test(hash)) return;
      if (hash === running) { sessionStorage.removeItem(key); return; }
      const [target, attempts] = (sessionStorage.getItem(key) ?? '').split(':');
      const count = target === hash ? Number(attempts) || 0 : 0;
      if (count >= 5) {
         if (count === 5) {
            console.warn('[Twitter Ninja dev] Cached build is still running. Check the Tampermonkey external resource update interval.');
            sessionStorage.setItem(key, `${hash}:6`);
         }
         return;
      }
      sessionStorage.setItem(key, `${hash}:${count + 1}`);
      console.info(`[Twitter Ninja dev] ${running} -> ${hash} (${count + 1}/5)`);
      location.reload();
   } catch {
      return;
   } finally { setTimeout(checkBuild, 2500); }
}

setTimeout(checkBuild, 1200);
