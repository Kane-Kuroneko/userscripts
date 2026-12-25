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
         <button data-testid="tweet-text-show-more-link"><span>Show more</span></button>
         <button data-testid="caret">More</button>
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
      const menu: string[] = [];
      Object.assign(window, {
         fetch: forbidden, XMLHttpRequest: forbidden, WebSocket: forbidden,
         GM: {
            getValue: async (key: string) => key.endsWith('history') ? '[]' : JSON.stringify({
               autoBlockEnabled: true, autoBlockMutualBlockers: true, aiAutoEvaluate: true, aiEnabled: true,
               aiEndpoint: 'https://example.invalid/ai', aiBlockThreshold: 10, aiModel: 'legacy', requestDelay: 1000,
               showFollowStatus: true, showUserSignature: true, showBlockedMutedReplies: true, showQuickBlock: true,
               localBlockList: ['42'], drawerPosition: 'left',
            }),
            registerMenuCommand(label: string) { menu.push(label); }, xmlHttpRequest: forbidden,
            setValue: async (_key: string, value: string) => { writes.push(value); },
         },
      });
      const profile = { id_str: '1', blocking: false, screen_name: 'fixture', description: 'Loaded bio', blocked_by: true };
      Object.assign(find('[data-testid="caret"]'), {
         __reactFiber$author: { memoizedProps: { tweet: { id_str: '10', user: profile } } },
      });
      const tweets = {
         10: { id_str: '10', views: { state: 'EnabledWithCount', count: 13241 } },
         11: { id_str: '11', views: { state: 'Disabled', count: 123 } },
      };
      const store = {
         dispatch: forbidden,
         subscribe: () => () => {},
         getState: () => ({ session: { user_id: '2' }, entities: { users: { entities: { 1: profile } }, tweets: { entities: tweets } } }),
      };
      // Simulate a loaded author who blocks the viewer. Every fetch or write fails the test.
      const users = {
         select: () => profile, selectByScreenName: () => profile, selectViewerUser: () => ({}),
         fetchOneByScreenNameIfNeeded: forbidden, fetchOneIfNeeded: forbidden,
         follow: forbidden, unfollow: forbidden, cancelPendingFollow: forbidden, block: forbidden, unblock: forbidden,
      };
      const load = Object.assign(() => users, { c: { 41: { exports: users } } });
      Object.assign(window.performance, { getEntriesByType: () => [] });
      const chunks: unknown[] = [];
      chunks.push = (chunk: unknown) => {
         if (Array.isArray(chunk)) chunk[2]?.(load);
         return 1;
      };
      Object.assign(window, { webpackChunk_twitter_responsive_web: chunks });
      const type = { $$typeof: Symbol.for('react.context'), Provider: {} };
      Object.assign(find('main'), { __reactFiber$fixture: { type, memoizedProps: { value: { store } } } });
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
      assert.equal(document.querySelector('[data-tn-autoblock]'), null);
      assert.equal(find('.tn-badge-label').textContent, translate(locale, 'blocksYou'));
      assert.equal(find('[data-tn-timeline-bio]').textContent, profile.description);
      find('.tn-quick-block').click(); // Scripted clicks must never block a user.
      await settle();
      assert.deepEqual(writes, []);
      assert.deepEqual(menu, ['⚙️ Twitter Ninja · ' + translate(locale, 'settings'), '🔄 ' + translate(locale, 'reset')]);
      assert.equal(document.querySelectorAll('.tn-timeline-views').length, 1);
      assert.equal(find('.tn-timeline-views').title, new Intl.NumberFormat(locale).format(13241) + ' · ' + translate(locale, 'views'));
      const link = document.createElement('a');
      link.href = '/fixture/status/10/analytics';
      find('[role="group"]').append(link);
      await settle();
      assert.equal(document.querySelector('.tn-timeline-views'), null);
      link.remove();
      const time = find('time').closest('a')!;
      time.href = '/fixture/status/11';
      await settle();
      assert.equal(document.querySelector('.tn-timeline-views'), null);
      time.href = '/fixture/status/10';
      await settle();
      assert.equal(document.querySelectorAll('.tn-timeline-views').length, 1);
      assert.equal(find('.tn-save-pill span').textContent, translate(locale, 'download'));
      const clicks: string[] = [];
      document.addEventListener('click', event => {
         if (!event.defaultPrevented) clicks.push((event.target as HTMLElement).tagName);
      });
      // Native reply controls should remain available to X.
      find('[data-testid="reply"]').click();
      find('[data-testid="tweet-text-show-more-link"] span').click();
      assert.deepEqual(clicks, ['BUTTON', 'SPAN']);
      find('.tn-save-pill').click(); // untrusted events must never initiate saves
      assert.equal(window.location.pathname, '/home');
      Object.defineProperty(video, 'currentSrc', { value: 'https://video.twimg.com/id.mp4' });
      video.dispatchEvent(new window.Event('loadedmetadata'));
      await settle();
      assert.equal(find('.tn-save-pill span').textContent, translate(locale, 'download'));
      window.history.pushState(null, '', '/fixture/status/10');
      find('main').append(document.createElement('div'));
      await settle();
      assert.equal(document.querySelector('#twitter-ninja-drawer'), null);
      assert.equal(window.location.pathname, '/fixture/status/10');
      find('.tn-fab').click();
      await settle();
      assert.equal(find('.tn-panel h2').textContent, translate(locale, 'settings'));
      assert.ok(document.querySelectorAll('.tn-panel [role="switch"]').length >= 4);
      find('.tn-panel [role="switch"]').click();
      await settle();
      assert.equal(document.querySelector('.tn-badge'), null);
      const settings = JSON.parse(writes[writes.length - 1]);
      assert.equal(settings.showFollowStatus, false);
      assert.equal(settings.showQuickBlock, true);
      assert.equal(settings.drawerPosition, 'left');
      assert.deepEqual(Object.keys(settings).filter(key => /^(autoBlock|ai[A-Z]|requestDelay)/.test(key)), []);
      assert.equal(document.querySelector('.tn-ai-connection'), null);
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
