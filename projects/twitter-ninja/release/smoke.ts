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

async function verify(locale: Locale) {
   const failures: unknown[] = [];
   const output = new VirtualConsole();
   output.on('jsdomError', error => failures.push(error));
   output.on('error', (...args) => failures.push(args));
   // No browser, profile, resource loader or page-provided JavaScript.
   const dom = new JSDOM(`<html lang="${locale}"><body><main><div data-testid="primaryColumn">${post(10)}${post(11)}</div></main></body></html>`, {
      url: 'https://x.com/home', pretendToBeVisual: true, runScripts: 'outside-only', virtualConsole: output,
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
      const forbidden = () => { failures.push('Unexpected transport or account action'); };
      const writes: string[] = [];
      Object.assign(window, {
         fetch: forbidden, XMLHttpRequest: forbidden, WebSocket: forbidden,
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
      let reads = 0;
      const store = { dispatch: forbidden, getState: () => {
         reads++;
         return { entities: { users: { entities: { 1: profile } } } };
      } };
      Object.assign(find('main'), { __reactFiber$fixture: { memoizedProps: { value: { store } } } });
      find('article').insertAdjacentHTML('beforeend', '<div data-testid="tweetPhoto"><img></div><div data-testid="videoPlayer"><video></video></div>');
      const image = find('img');
      const video = find('video');
      Object.defineProperties(image, {
         currentSrc: { value: 'https://pbs.twimg.com/media/id?name=small&format=png' },
         naturalWidth: { value: 160 }, complete: { value: true },
      });
      Object.defineProperties(video, {
         currentSrc: { value: 'blob:https://x.com/stream', configurable: true }, readyState: { value: 2 },
         play: { value: forbidden }, pause: { value: forbidden },
      });
      for (const source of libraries) window.eval(source);
      window.eval(bundle);
      await settle();
      assert.equal(find('.tn-badge').textContent, translate(locale, 'blocksYou'));
      assert.equal(find('.tn-signature').textContent, 'Loaded bio');
      assert.equal(find('.tn-save-pill span').textContent, translate(locale, 'download'));
      const clicks: string[] = [];
      document.addEventListener('click', event => {
         if (!event.defaultPrevented) clicks.push((event.target as HTMLElement).tagName);
      });
      for (const node of [image, video, find('[data-testid="tweetText"]'), find('[data-testid="reply"]')]) node.click();
      assert.deepEqual(clicks, ['IMG', 'VIDEO', 'DIV', 'BUTTON']);
      assert.equal(document.querySelector('#twitter-ninja-drawer'), null);
      find('.tn-save-pill').click(); // untrusted events must never initiate saves
      find('.tn-read').click();
      await settle();
      const panel = '#twitter-ninja-drawer';
      assert.equal(find(panel).dataset.side, 'left');
      assert.equal(find(panel + ' p').textContent, 'Text 10');
      assert.equal(document.querySelectorAll(panel + ' section').length, 1);
      assert.equal(document.querySelector(panel + ' :is(img,video,iframe)'), null);
      assert.equal(window.location.pathname, '/home');
      window.history.pushState(null, '', '/fixture/status/10');
      find('main').append(document.createElement('div'));
      await settle();
      assert.equal(document.querySelector(panel), null);
      find('.tn-read').click();
      await settle();
      assert.equal(document.querySelectorAll(panel + ' section').length, 2);
      assert.equal(window.location.pathname, '/fixture/status/10');
      Object.defineProperty(video, 'currentSrc', { value: 'https://video.twimg.com/id.mp4' });
      video.dispatchEvent(new window.Event('loadedmetadata'));
      await settle();
      assert.ok(find('.tn-save-pill span').textContent?.endsWith(' 2'));
      assert.equal(document.querySelectorAll('.tn-read').length, 2);
      if (locale === 'en') {
         const original = find('article');
         const before = reads;
         for (const path of ['/settings/search', '/settings/content_you_see', '/fixture/status/10/photo/1', '/fixture/status/10/video/1']) {
            window.history.pushState(null, '', path);
            window.dispatchEvent(new window.Event('popstate'));
            window.dispatchEvent(new window.Event('focus'));
            video.dispatchEvent(new window.Event('loadedmetadata'));
            await settle();
            assert.equal(document.querySelector('#twitter-ninja-drawer, .tn-read, .tn-badge, .tn-signature, .tn-save-host'), null, path);
            assert.equal(reads, before, path);
         }
         window.history.back();
         await settle();
         assert.equal(reads, before);
         window.history.pushState(null, '', '/home');
         find('main').insertAdjacentHTML('beforeend', '<div id="layers"><div aria-modal="true"></div></div>');
         await settle();
         assert.equal(document.querySelector('.tn-read, .tn-save-host'), null);
         assert.equal(reads, before);
         find('#layers').remove();
         await settle();
         assert.equal(document.querySelectorAll('.tn-read').length, 2);
         assert.equal(document.querySelectorAll('.tn-save-pill').length, 1);
         video.hidden = true;
         await settle();
         assert.equal(find('.tn-save-pill span').textContent, 'Download');
         image.setAttribute('aria-hidden', 'true');
         await settle();
         assert.equal(document.querySelector('.tn-save-pill'), null);
         image.removeAttribute('aria-hidden');
         video.hidden = false;
         await settle();
         original.insertAdjacentHTML('beforeend', '<div data-testid="quoteTweet"><div data-testid="tweetPhoto"><img id="nested"></div></div>');
         Object.defineProperties(find('#nested'), {
            currentSrc: { value: 'https://pbs.twimg.com/media/nested.jpg' }, complete: { value: true }, naturalWidth: { value: 42 },
         });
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
   console.log('Offline bundle passed in all eight locales');
}

void main().catch(error => {
   console.error(error);
   process.exitCode = 1;
});
