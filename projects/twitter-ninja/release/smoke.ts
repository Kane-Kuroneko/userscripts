import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { locales, translate, type Locale } from '../i18n/catalog';
import { runtimeDependencies } from './runtime-dependencies';

const project = 'projects/twitter-ninja';
const bundle = readFileSync(project + '/dist/publication/twitter-ninja.user.js', 'utf8');
const libraries = runtimeDependencies.map(asset => readFileSync(project + '/node_modules/' + asset.name + '/' + asset.file, 'utf8'));

function post(id: number) {
   return `<article data-testid="tweet">
      <div style="flex-direction:column">
         <div data-testid="User-Name"><a href="/fixture">@fixture</a><a href="/fixture/status/${id}"><time>1h</time></a></div>
         <div data-testid="tweetText">Text ${id}</div>
      </div>
      <div role="group"><button data-testid="reply">Reply</button><button data-testid="like">Like</button></div>
   </article>`;
}

async function verify(locale: Locale, entry: 'home' | 'detail' = 'home') {
   const failures: unknown[] = [];
   const output = new VirtualConsole();
   output.on('jsdomError', error => failures.push(error));
   output.on('error', (...args) => failures.push(args));
   // No browser, profile, resource loader or page-provided JavaScript.
   const dom = new JSDOM(`<html lang="${locale}"><body><main><div data-testid="primaryColumn">${post(10)}${post(11)}</div></main></body></html>`, {
      url: entry === 'home' ? 'https://x.com/home' : 'https://x.com/fixture/status/10',
      pretendToBeVisual: true, runScripts: 'outside-only', virtualConsole: output,
   });
   const { window } = dom;
   const { document } = window;
   const find = (selector: string) => {
      const node = document.querySelector<HTMLElement>(selector);
      assert.ok(node, selector);
      return node;
   };
   const settle = async () => {
      for (let i = 0; i < 4; i++) await new Promise(resolve => window.requestAnimationFrame(resolve));
      assert.deepEqual(failures, []);
   };
   try {
      Object.defineProperty(window.HTMLElement.prototype, 'innerText', { get() { return this.textContent; } });
      Object.assign(window, { ResizeObserver: class { observe() {} disconnect() {} } });
      window.HTMLElement.prototype.scrollIntoView = () => {};
      const forbidden = () => { failures.push('Unexpected transport or account action'); };
      const writes: string[] = [];
      const canvas = { drawImage() {}, getImageData() {} };
      Object.assign(window.HTMLCanvasElement.prototype, { getContext: () => canvas });
      const mp4 = 'https://video.twimg.com/id.mp4';
      const cached = new window.Blob(['video'], { type: 'video/mp4' });
      const caches = { match: async (url: string) => {
         assert.equal(url, mp4);
         return { url, status: 200, headers: new Map(), blob: async () => cached };
      } };
      Object.assign(window, {
         caches, fetch: forbidden, XMLHttpRequest: forbidden, WebSocket: forbidden, open: forbidden,
         GM: {
            getValue: async (key: string) => key.endsWith('history') ? '[]' : JSON.stringify({
               autoBlockEnabled: true, autoBlockMutualBlockers: true, aiAutoEvaluate: true, aiEnabled: true,
               showBlockedMutedReplies: true, showQuickBlock: true, localBlockList: ['42'], drawerPosition: 'left',
            }),
            registerMenuCommand() {}, xmlHttpRequest: forbidden,
            setValue: async (_key: string, value: string) => { writes.push(value); },
         },
      });
      const profile = { screen_name: 'fixture', description: 'Loaded bio', blocked_by: true };
      const tweets = {
         11: { id_str: '11', user: '1', full_text: 'Reply 11', in_reply_to_status_id_str: '10' },
         12: { id_str: '12', full_text: 'Unrelated', in_reply_to_status_id_str: '42' },
      };
      let reads = 0;
      const store = { dispatch: forbidden, getState: () => {
         reads++;
         return { entities: { users: { entities: { 1: profile } }, tweets: { entities: tweets } } };
      } };
      Object.assign(find('main'), { __reactFiber$fixture: { memoizedProps: { value: { store } } } });
      find('article').insertAdjacentHTML('beforeend', '<div data-testid="tweetPhoto"><img></div><div data-testid="videoPlayer" hidden><video></video></div>');
      const image = find('img');
      const video = find('video');
      Object.defineProperties(image, {
         currentSrc: { value: 'https://pbs.twimg.com/media/id?name=small&format=png' },
         naturalWidth: { value: 160 }, naturalHeight: { value: 100 }, complete: { value: false, configurable: true },
      });
      Object.defineProperties(video, {
         currentSrc: { value: 'blob:https://x.com/stream', configurable: true }, readyState: { value: 2, configurable: true },
         duration: { value: 8 }, buffered: { value: { length: 1, start: () => 0, end: () => 8 } },
         play: { value: forbidden }, pause: { value: forbidden },
      });
      const lateReply = document.querySelectorAll('article')[1];
      lateReply.remove();
      for (const source of libraries) window.eval(source);
      window.eval(bundle);
      await settle();
      if (entry !== 'home') {
         assert.equal(document.querySelector('.tn-drawer-layer'), null);
         find('main').insertAdjacentHTML('beforeend', post(12));
         await settle();
         assert.equal(document.querySelector('.tn-drawer-layer'), null);
         find('main').append(lateReply);
         await settle();
         assert.equal(document.querySelector('.tn-drawer-layer'), null);
         find('main article[data-testid="tweet"] [data-testid="tweetText"]').click();
         await settle();
         assert.equal(find('.tn-reply .tn-text').textContent, 'Reply 11');
         assert.equal(find('.tn-replies-count').textContent, '1');
         lateReply.hidden = true;
         await settle();
         assert.equal(document.querySelector('.tn-reply'), null);
         lateReply.hidden = false;
         await settle();
         assert.equal(find('.tn-replies-count').textContent, '1');
         return;
      }
      assert.equal(find('.tn-badge').textContent, translate(locale, 'blocksYou'));
      assert.equal(find('.tn-signature').textContent, 'Loaded bio');
      assert.equal(document.querySelector('.tn-save-pill'), null);
      Object.defineProperty(image, 'complete', { value: true });
      image.dispatchEvent(new window.Event('load'));
      await settle();
      assert.equal(find('.tn-save-pill span').textContent, translate(locale, 'download'));
      const clicks: string[] = [];
      document.addEventListener('click', event => {
         if (!event.defaultPrevented) clicks.push((event.target as HTMLElement).tagName);
      });
      for (const node of [video, find('[data-testid="like"]'), find('[data-testid="reply"]')]) node.click();
      assert.deepEqual(clicks, ['VIDEO', 'BUTTON', 'BUTTON']);
      const panel = '#twitter-ninja-drawer';
      const body = find('[data-testid="tweetText"]');
      assert.equal(document.querySelector(panel), null);
      find('.tn-save-pill').click(); // Synthetic events cannot start a save.
      body.click();
      await settle();
      assert.equal(find('.tn-drawer-layer').dataset.position, 'left');
      assert.equal(find(panel + ' .tn-focal .tn-text').textContent, 'Text 10');
      assert.equal(find(panel + ' .tn-focal .tn-badge').textContent, translate(locale, 'blocksYou'));
      assert.equal(find(panel + ' .tn-focal .tn-signature').textContent, 'Loaded bio');
      const delay = find(panel + ' .tn-avatar-host').style.getPropertyValue('--tn-hover-delay');
      assert.match(delay, /^(2[0-9]{2}|300)ms$/);
      assert.equal(find(panel + ' .tn-drawer-open').getAttribute('href'), 'https://x.com/i/web/status/10');
      assert.equal(document.querySelector('.tn-replies-count'), null);
      assert.equal(find('.tn-replies-state span').textContent, translate(locale, 'noLoadedReplies'));
      const conversation = find('a.tn-conversation-link');
      assert.equal(conversation.getAttribute('target'), '_blank');
      assert.equal(conversation.getAttribute('href'), 'https://x.com/fixture/status/10');
      find('main').append(lateReply);
      await settle();
      assert.equal(document.querySelector('.tn-replies-state span'), null);
      assert.equal(find(panel + ' .tn-reply .tn-text').textContent, 'Reply 11');
      assert.equal(find('.tn-focal .tn-post-stats a').getAttribute('href'), 'https://x.com/intent/tweet?in_reply_to=10');
      assert.equal(find('.tn-reply .tn-post-stats a').getAttribute('href'), 'https://x.com/intent/tweet?in_reply_to=11');
      assert.equal(document.querySelectorAll('.tn-reply').length, 1);
      assert.equal(window.location.pathname, '/home');
      find('.tn-reply').click();
      await settle();
      assert.equal(find('.tn-drawer-content:not([hidden]) .tn-focal .tn-text').textContent, 'Reply 11');
      assert.equal(find('.tn-drawer-content:not([hidden]) .tn-conversation-link').getAttribute('href'), 'https://x.com/fixture/status/11');
      find('.tn-drawer-close').click();
      await settle();
      assert.equal(document.querySelectorAll('.tn-drawer-content').length, 1);
      window.history.pushState(null, '', '/fixture/status/10');
      find('main').insertAdjacentHTML('beforeend', post(12));
      await settle();
      assert.equal(document.querySelector(panel), null);
      image.click();
      await settle();
      assert.equal(find('.tn-gallery-count').textContent, '1 / 1');
      assert.equal(document.querySelectorAll('.tn-reply').length, 1);
      document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
      await settle();
      assert.equal(document.querySelector('.tn-gallery'), null);
      find(panel + ' .tn-drawer-close').click();
      await settle();
      assert.equal(document.querySelector(panel), null);
      assert.equal(window.location.pathname, '/fixture/status/10');
      video.closest('div')!.hidden = false;
      await settle();
      assert.equal(document.querySelector('.tn-save-pill'), null);
      Object.defineProperty(video, 'currentSrc', { value: mp4 });
      video.dispatchEvent(new window.Event('loadedmetadata'));
      await settle();
      assert.equal(document.querySelector('.tn-save-pill'), null);
      Object.defineProperty(video, 'readyState', { value: 4 });
      video.dispatchEvent(new window.Event('progress'));
      await settle();
      assert.ok(find('.tn-save-pill span').textContent?.endsWith(' 2'));
      if (locale === 'en') {
         const original = find('article');
         const longText = 'x'.repeat(489) + ' https://example.org/reader #thread';
         Object.assign(tweets[11], { full_text: longText });
         image.click();
         await settle();
         assert.equal(find('.tn-gallery-count').textContent, '1 / 2');
         assert.equal(document.querySelector('#twitter-ninja-root video'), null);
         assert.ok(find('.tn-gallery-tools').textContent?.includes('Download'));
         assert.ok(find('.tn-drawer-content .tn-save-pill'));
         Object.defineProperty(image, 'complete', { value: false });
         image.dispatchEvent(new window.Event('error'));
         await settle();
         assert.equal(document.querySelector('.tn-save-pill'), null);
         assert.equal(find('.tn-gallery-tools').textContent?.includes('Download'), false);
         Object.defineProperty(image, 'complete', { value: true });
         image.dispatchEvent(new window.Event('load'));
         await settle();
         assert.ok(find('.tn-gallery-tools').textContent?.includes('Download'));
         const editor = document.createElement('textarea');
         document.body.append(editor);
         editor.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
         editor.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
         document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'End', isComposing: true }));
         document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true }));
         await settle();
         assert.equal(find('.tn-gallery-count').textContent, '1 / 2');
         editor.remove();
         document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight' }));
         await settle();
         assert.equal(find('.tn-gallery-count').textContent, '2 / 2');
         assert.equal(find('.tn-gallery video').getAttribute('src'), 'https://video.twimg.com/id.mp4');
         find('.tn-player-seek').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
         await settle();
         assert.equal(find('.tn-gallery-count').textContent, '2 / 2');
         document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Home' }));
         await settle();
         assert.equal(find('.tn-gallery-count').textContent, '1 / 2');
         assert.equal(find('.tn-gallery video').getAttribute('preload'), 'none');
         const reply = find('.tn-reply .tn-text');
         assert.equal(reply.querySelector('a'), null);
         find('.tn-reply .tn-expand-text').click();
         await settle();
         assert.equal(reply.querySelector('a')?.href, 'https://example.org/reader');
         assert.equal(reply.querySelectorAll('a').length, 2);
         assert.equal(document.querySelectorAll('.tn-drawer-content').length, 1);
         find('.tn-gallery-bar button').click();
         await settle();
         assert.equal(document.querySelector('#twitter-ninja-root video'), null);
         const before = reads;
         for (const path of ['/intent/tweet?in_reply_to=10', '/compose/post', '/settings/search', '/settings/content_you_see', '/fixture/status/10/photo/1', '/fixture/status/10/video/1']) {
            window.history.pushState(null, '', path);
            window.dispatchEvent(new window.Event('popstate'));
            window.dispatchEvent(new window.Event('focus'));
            video.dispatchEvent(new window.Event('loadedmetadata'));
            await settle();
            assert.equal(document.querySelector('#twitter-ninja-drawer, .tn-badge, .tn-signature, .tn-save-host'), null, path);
            body.click();
            assert.equal(document.querySelector(panel), null);
            assert.equal(reads, before, path);
         }
         window.history.back();
         await settle();
         assert.equal(reads, before);
         window.history.pushState(null, '', '/home');
         find('main').insertAdjacentHTML('beforeend', '<div id="layers"><div aria-modal="true"></div></div>');
         await settle();
         assert.equal(document.querySelector('.tn-save-host'), null);
         assert.equal(reads, before);
         find('#layers').remove();
         await settle();
         assert.equal(document.querySelectorAll('.tn-save-pill').length, 1);
         video.closest('div')!.hidden = true;
         await settle();
         assert.equal(find('.tn-save-pill span').textContent, 'Download');
         image.setAttribute('aria-hidden', 'true');
         await settle();
         assert.equal(document.querySelector('.tn-save-pill'), null);
         image.removeAttribute('aria-hidden');
         video.closest('div')!.hidden = false;
         await settle();
         original.insertAdjacentHTML('beforeend', '<div data-testid="quoteTweet"><div data-testid="tweetPhoto"><img id="nested"></div></div>');
         Object.defineProperties(find('#nested'), {
            currentSrc: { value: 'https://pbs.twimg.com/media/nested.jpg' }, complete: { value: true }, naturalWidth: { value: 42 }, naturalHeight: { value: 42 },
         });
         find('#nested').insertAdjacentHTML('beforebegin', '<a href="/fixture/status/55"><time>1h</time></a>');
         await settle();
         assert.equal(original.querySelectorAll('.tn-save-pill').length, 2);
         assert.equal(find('[data-testid="quoteTweet"] .tn-save-pill span').textContent, 'Download');
         video.closest('div')!.hidden = true;
         find('#nested').closest('div')!.hidden = true;
         await settle();
         assert.equal(original.querySelectorAll('.tn-save-pill').length, 1);
         assert.equal(find('.tn-save-pill span').textContent, 'Download');
         assert.equal(document.querySelectorAll('video').length, 1);
         assert.equal(document.querySelectorAll('img').length, 2);
      }
      find('.tn-fab').click();
      await settle();
      assert.equal(find('.tn-panel h2').textContent, translate(locale, 'settings'));
      assert.equal(document.querySelectorAll('.tn-panel [role="switch"]').length, 4);
      find('.tn-panel [role="switch"]').click();
      await settle();
      assert.equal(document.querySelector('.tn-badge'), null);
      const settings = JSON.parse(writes[writes.length - 1]);
      assert.equal(settings.autoBlockEnabled, undefined);
      assert.deepEqual(settings.localBlockList, ['42']);
      assert.deepEqual(failures, []);
   } finally {
      window.requestAnimationFrame = () => 0;
      await new Promise(resolve => setTimeout(resolve, 35));
      window.close();
   }
}

async function main() {
   for (const locale of locales) await verify(locale);
   await verify('en', 'detail');
   console.log('Offline bundle passed in all eight locales');
}

void main().catch(error => {
   console.error(error);
   process.exitCode = 1;
});
