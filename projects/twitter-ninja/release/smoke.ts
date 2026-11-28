import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { locales, translate } from '../i18n/catalog';
import { verifySettingsScroll } from './settings-scroll';

async function verify() {
   const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
   try {
      for (const locale of locales) {
         const context = await browser.newContext({ locale });
         const page = await context.newPage();
         const errors: string[] = [];
         page.on('pageerror', error => errors.push(error.message));
         const created = new Date(Date.now() - 7_200_000).toUTCString();
         const entries = ['100', '101'].map(id => ({ content: { itemContent: {
            __typename: 'TimelineTweet', tweet_results: { result: { rest_id: id, core: { user_results: { result: { core: { screen_name: 'reply_fixture' } } } }, legacy: { full_text: id, favorite_count: id === '100' ? 9 : 0, created_at: created, in_reply_to_status_id_str: id === '101' ? '100' : undefined } } },
         } } }));
         await context.route('**/*', route => {
            if (route.request().url() === 'https://x.com/home') return route.fulfill({ contentType: 'text/html', body: `<html lang="${locale}"><body><article data-testid="tweet"><a href="/fixture/status/100"><time>00:00</time></a><button aria-label="Grok actions"></button><p>fixture</p></article></body></html>` });
            if (new URL(route.request().url()).pathname === '/i/grok') return route.fulfill({ contentType: 'text/html', body: 'Grok fixture' });
            if (/\/reply_fixture\/status\/\d+$/.test(new URL(route.request().url()).pathname)) return route.fulfill({ contentType: 'text/html', body: 'Quote fixture' });
            if (route.request().url().includes('/TweetDetail?')) return route.fulfill({ json: { data: { threaded_conversation_with_injections_v2: { instructions: [{ entries }] } } } });
            return route.abort();
         });
         const menus: string[] = [];
         await page.exposeFunction('recordMenu', (label: string) => menus.push(label));
         await page.addInitScript('window.GM = {getValue: async () => null, setValue: async () => {}, registerMenuCommand: label => window.recordMenu(label)}');
         await page.goto('https://x.com/home');
         for (const name of ['react', 'react-dom']) {
            await page.addScriptTag({ path: resolve(`projects/twitter-ninja/node_modules/${name}/umd/${name}.production.min.js`) });
         }
         await page.addScriptTag({ path: resolve('projects/twitter-ninja/dist/publication/twitter-ninja.user.js') });
         await page.locator('.tn-fab').click({ timeout: 5000 });
         await verifySettingsScroll(page);
         assert.ok(menus.some(label => label.includes(translate(locale, 'reset'))));
         const badge = page.getByRole('switch', { name: new RegExp(translate(locale, 'badges')) });
         await badge.click();
         assert.equal(await badge.getAttribute('aria-checked'), 'false');
         if (locale === 'zh-CN') {
            const hidden = page.getByRole('switch', { name: new RegExp(translate(locale, 'hidden')) });
            await page.locator('article').evaluate(article => {
               article.insertAdjacentHTML('beforeend', '<button role="button" id="unrelated">View analytics</button><div data-testid="placementTracking">已屏蔽<button id="native">查看帖子</button></div>');
               article.addEventListener('click', event => {
                  const target = event.target as HTMLElement;
                  if (target.id) article.dataset.clicked = target.id;
               });
            });
            await hidden.click();
            await page.locator('.tn-reveal').waitFor();
            await hidden.click();
            await page.locator('.tn-reveal').waitFor({ state: 'detached' });
            await hidden.click();
            await page.locator('.tn-reveal').evaluate(button => (button as HTMLElement).click());
            assert.equal(await page.locator('article').getAttribute('data-clicked'), 'native');
         }
         if (locale === 'en') {
            const chooser = page.getByRole('combobox');
            await chooser.selectOption('zh-CN');
            assert.equal(await chooser.getAttribute('aria-label') ?? await page.locator('label .tn-setting-label').innerText(), translate('zh-CN', 'language'));
            await chooser.selectOption('auto');
            await page.addStyleTag({ content: 'body { min-height: 300vh; }' });
            await page.mouse.move(5, 5);
            await page.mouse.wheel(0, 800);
            await page.waitForTimeout(120);
            assert.equal(await page.evaluate(() => window.scrollY), 0);
            await context.addCookies([{ name: 'ct0', value: 'fixture', url: 'https://x.com' }]);
            await page.getByRole('switch', { name: new RegExp(translate(locale, 'bios')) }).click();
            let releaseProfile!: () => void;
            const gate = new Promise<void>(resolve => { releaseProfile = resolve; });
            const blocks: string[] = [];
            await page.route('**/UserByScreenName?*', async route => {
               await gate;
               await route.fulfill({ json: { data: { user: { result: { rest_id: '123', legacy: { blocked_by: true, description: 'fixture bio' } } } } } });
            });
            await page.route('**/blocks/create.json', route => {
               blocks.push(route.request().url());
               return route.fulfill({ json: {} });
            });
            await page.locator('article').evaluate(article => article.insertAdjacentHTML('beforeend', '<div style="display:flex;flex-direction:column"><div data-testid="User-Name"><a href="/local_fixture">@local_fixture</a></div></div>'));
            const auto = page.getByRole('switch', { name: new RegExp(translate(locale, 'autoBlock')) });
            const request = page.waitForRequest('**/UserByScreenName?*');
            await auto.click();
            await request;
            const bios = page.getByRole('switch', { name: new RegExp(translate(locale, 'bios')) });
            await bios.click();
            await bios.click();
            await auto.click();
            const received = page.waitForEvent('requestfinished', request => request.url().includes('/UserByScreenName?'));
            releaseProfile();
            await received;
            await page.waitForFunction(() => !document.querySelector('[data-tn-autoblock]'));
            assert.equal(blocks.length, 0);
            assert.equal(await page.locator('[data-tn-timeline-bio]').count(), 0);
            await bios.click();
            await page.locator('[data-tn-timeline-bio]').waitFor();
            await bios.click();
            assert.equal(await page.locator('[data-tn-timeline-bio]').count(), 0);
            await badge.click();
            await page.locator('.tn-badge').waitFor();
            await chooser.selectOption('fr');
            assert.equal(await page.locator('.tn-badge-label').innerText(), translate('fr', 'blocksYou'));
            await chooser.selectOption('auto');
            await badge.click();
            assert.equal(await page.locator('.tn-badge').count(), 0);
            await auto.click();
            await page.locator('[data-tn-autoblock="blocked"]').waitFor({ timeout: 5000 });
            assert.equal(blocks.length, 1);
            await auto.click();
         }
         const side = locale === 'ja' ? 'right' : 'left';
         await page.emulateMedia({ reducedMotion: locale === 'ko' ? 'reduce' : 'no-preference' });
         await page.getByRole('button', { name: translate(locale, side), exact: true }).click();
         await page.getByRole('button', { name: translate(locale, 'close'), exact: true }).click();
         await page.locator('article p').click();
         await page.locator('.tn-reply').waitFor({ timeout: 5000 });
         assert.equal(await page.locator('.tn-drawer-layer').getAttribute('data-position'), side);
         const motion = await page.locator('#twitter-ninja-drawer').evaluate(drawer => {
            const style = getComputedStyle(drawer);
            return [style.getPropertyValue('--tn-slide-start').trim(), style.animationName, style.animationDuration];
         });
         assert.deepEqual(motion, [side === 'left' ? '-100%' : '100%', 'tn-slide-in', '0.3s']);
         assert.equal(await page.locator('.tn-drawer-title').innerText(), translate(locale, 'post'));
         assert.equal(await page.locator('.tn-time').innerText(), new Intl.RelativeTimeFormat(locale, { style: 'short', numeric: 'auto' }).format(-2, 'hour'));
         if (locale === 'en') {
            const widths = await page.locator('.tn-drawer-content').evaluate(content => {
               const initial = content.clientWidth;
               const filler = document.createElement('div');
               filler.style.height = '200vh';
               content.append(filler);
               const overflowing = content.scrollHeight > content.clientHeight;
               const full = content.clientWidth;
               filler.remove();
               return { initial, full, overflowing, gutter: getComputedStyle(content).scrollbarGutter };
            });
            assert.equal(widths.gutter, 'stable');
            assert.ok(widths.overflowing);
            assert.equal(widths.full, widths.initial);
            await page.locator('.tn-drawer-header').getByRole('button', { name: translate(locale, 'settings') }).click();
            await page.getByRole('combobox').selectOption('fr');
            assert.equal(await page.locator('.tn-drawer-title').innerText(), translate('fr', 'post'));
            assert.equal(await page.locator('.tn-reply [data-tone="like"]').getAttribute('aria-label'), translate('fr', 'like'));
            await page.getByRole('combobox').selectOption('auto');
            await page.evaluate(() => { document.documentElement.lang = 'ja'; });
            await page.getByRole('button', { name: translate('ja', 'settings'), exact: true }).waitFor();
            assert.equal(await page.locator('.tn-drawer-title').innerText(), translate('ja', 'post'));
            await page.evaluate(() => { document.documentElement.lang = 'en'; });
            const drawerSwitch = page.getByRole('switch', { name: new RegExp(translate(locale, 'drawer')) });
            await drawerSwitch.click();
            await page.locator('#twitter-ninja-drawer').waitFor({ state: 'detached' });
            assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), 'hidden');
            await drawerSwitch.click();
            await page.locator('.tn-panel-close').click();
            await page.locator('article p').click();
            await page.locator('.tn-reply').waitFor();
            await page.locator('body > article').evaluate(article => {
               for (const [off, on] of [['like', 'unlike'], ['bookmark', 'removeBookmark']]) {
                  const button = document.createElement('button');
                  button.dataset.testid = off;
                  button.addEventListener('click', () => { button.dataset.testid = button.dataset.testid === off ? on : off; });
                  article.appendChild(button);
               }
            });
            const postWrites: string[] = [];
            const postOperations = /\/(CreateBookmark|DeleteBookmark|CreateRetweet|DeleteRetweet)$/;
            await page.route(postOperations, route => {
               const variables = route.request().postDataJSON().variables;
               postWrites.push(`${new URL(route.request().url()).pathname.split('/').pop()}:${variables.source_tweet_id || variables.tweet_id}`);
               return route.fulfill({ json: { data: {} } });
            });
            for (const tone of ['like', 'bookmark']) {
               const button = page.locator(`.tn-focal-footer [data-tone="${tone}"]`);
               await page.locator('#twitter-ninja-drawer').evaluate(async drawer => { await Promise.all(drawer.getAnimations().map(animation => animation.finished)); });
               const positions = () => page.locator('.tn-focal-footer .tn-action-ring').evaluateAll(rings => rings.map(ring => ring.getBoundingClientRect().left));
               const before = await positions();
               await button.click();
               assert.equal(await button.getAttribute('aria-pressed'), 'true');
               if (tone === 'like') {
                  assert.equal(await button.innerText(), '10');
                  assert.deepEqual(await positions(), before);
               }
               await button.click();
               assert.equal(await button.getAttribute('aria-pressed'), 'false');
            }
            const bookmark = page.locator('.tn-reply [data-tone="bookmark"]');
            for (const pressed of ['true', 'false']) {
               await Promise.all([page.waitForResponse(postOperations), bookmark.click()]);
               await page.waitForFunction(expected => document.querySelector('.tn-reply [data-tone="bookmark"]')?.getAttribute('aria-pressed') === expected, pressed);
               assert.equal(await bookmark.getAttribute('aria-pressed'), pressed);
            }
            for (const [selector, id] of [['.tn-reply', '101'], ['.tn-focal-footer', '100']]) {
               const button = page.locator(`${selector} [data-tone="retweet"]`);
               const before = postWrites.length;
               await button.click();
               await page.keyboard.press('Escape');
               assert.equal(await button.getAttribute('aria-expanded'), 'false');
               await button.click();
               const [draft] = await Promise.all([context.waitForEvent('page'), page.getByRole('menuitem', { name: 'Quote', exact: true }).click()]);
               await draft.waitForURL(`**/status/${id}#tn-quote`);
               await draft.close();
               assert.equal(postWrites.length, before);
               for (const pressed of ['true', 'false']) {
                  await button.click();
                  await Promise.all([page.waitForResponse(postOperations), page.getByRole('menuitem', { name: pressed === 'true' ? 'Repost' : 'Undo repost', exact: true }).click()]);
                  assert.equal(await button.getAttribute('aria-pressed'), pressed);
               }
            }
            assert.deepEqual(postWrites, ['CreateBookmark:101', 'DeleteBookmark:101', 'CreateRetweet:101', 'DeleteRetweet:101', 'CreateRetweet:100', 'DeleteRetweet:100']);
            assert.equal(context.pages().length, 1);
            assert.equal(page.url(), 'https://x.com/home');
            for (const [selector, id] of [['.tn-graft [aria-label="Grok actions"]', '100'], ['.tn-reply [data-tone="grok"]', '101']]) {
               const [popup] = await Promise.all([context.waitForEvent('page'), page.locator(selector).click()]);
               await popup.waitForURL('**/i/grok?*');
               assert.equal(new URL(popup.url()).searchParams.get('text'), `Analyze this post: https://x.com/i/web/status/${id}`);
               await popup.close();
            }
            const like = page.locator('.tn-reply [data-tone="like"]');
            const icon = like.locator('path');
            const outline = await icon.getAttribute('d');
            const positions = () => page.locator('.tn-reply .tn-action-ring').evaluateAll(rings => rings.map(ring => ring.getBoundingClientRect().left));
            const initialPositions = await positions();
            await page.route('**/FavoriteTweet', route => route.fulfill({ json: { data: {} } }));
            await page.route('**/UnfavoriteTweet', route => route.fulfill({ json: { errors: [{ message: 'fixture failure' }] } }));
            const finishAction = async (name: string) => {
               await Promise.all([page.waitForResponse(`**/${name}`), like.click()]);
            };
            await finishAction('FavoriteTweet');
            assert.deepEqual(await positions(), initialPositions);
            assert.equal(await like.getAttribute('aria-pressed'), 'true');
            assert.equal(await like.innerText(), '1');
            assert.notEqual(await icon.getAttribute('d'), outline);
            assert.equal(await like.evaluate(button => getComputedStyle(button).color), 'rgb(249, 24, 128)');
            await finishAction('UnfavoriteTweet');
            await page.locator('.tn-toast').filter({ hasText: 'fixture failure' }).waitFor();
            assert.equal(await like.innerText(), '1');
            assert.equal(await like.getAttribute('aria-pressed'), 'true');
            await page.route('**/UnfavoriteTweet', route => route.fulfill({ json: { data: {} } }));
            await finishAction('UnfavoriteTweet');
            assert.equal(await icon.getAttribute('d'), outline);
            assert.equal(await like.getAttribute('aria-pressed'), 'false');
            let releaseLike!: () => void;
            const delayed = new Promise<void>(resolve => { releaseLike = resolve; });
            await page.route('**/FavoriteTweet', async route => { await delayed; await route.fulfill({ json: { data: {} } }); });
            await Promise.all([page.waitForRequest('**/FavoriteTweet'), like.click()]);
            for (const pressed of ['false', 'true', 'false']) {
               await like.click();
               assert.equal(await like.getAttribute('aria-pressed'), pressed);
            }
            const reconciled = page.waitForResponse('**/UnfavoriteTweet');
            releaseLike();
            await reconciled;
            assert.equal(await like.innerText(), '');
            let following = false;
            const writes: string[] = [];
            await page.route('**/UserByScreenName?*', route => route.fulfill({ json: { data: { user: { result: {
               rest_id: '456', relationship_perspectives: { following }, legacy: { description: 'See @fixture #news' },
            } } } } }));
            await page.route('**/friendships/*.json', async route => {
               following = route.request().url().endsWith('/create.json');
               writes.push(following ? 'follow' : 'unfollow');
               await new Promise(resolve => setTimeout(resolve, 300));
               await route.fulfill({ json: { id_str: '456' } });
            });
            await page.locator('.tn-reply [data-tn-avatar]').hover();
            const card = page.locator('.tn-hover-card');
            const button = card.getByRole('button');
            await button.click();
            await page.waitForFunction(() => document.querySelector('.tn-hover-top button')?.textContent === 'Following');
            assert.ok(await card.isVisible());
            assert.equal(await card.getByRole('link', { name: '@fixture', exact: true }).getAttribute('href'), '/fixture');
            assert.ok(await card.getByRole('link', { name: /Profile Summary/ }).isVisible());
            await button.click();
            await page.waitForFunction(() => document.querySelector('.tn-hover-top button')?.textContent === 'Follow');
            assert.ok(await card.isVisible());
            assert.deepEqual(writes, ['follow', 'unfollow']);
         }
         assert.deepEqual(errors, []);
         await context.close();
         console.log(`Browser smoke passed: ${locale}`);
      }
   } finally {
      await browser.close();
   }
}

void verify().catch(error => { console.error(error); process.exitCode = 1; });
