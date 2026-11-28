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
            __typename: 'TimelineTweet', tweet_results: { result: { rest_id: id, core: { user_results: { result: { core: { screen_name: 'reply_fixture' } } } }, legacy: { full_text: id, created_at: created, in_reply_to_status_id_str: id === '101' ? '100' : undefined } } },
         } } }));
         await context.route('**/*', route => {
            if (route.request().url() === 'https://x.com/home') return route.fulfill({ contentType: 'text/html', body: `<html lang="${locale}"><body><article data-testid="tweet"><a href="/fixture/status/100"><time>00:00</time></a><button aria-label="Grok actions"></button><p>fixture</p></article></body></html>` });
            if (new URL(route.request().url()).pathname === '/i/grok') return route.fulfill({ contentType: 'text/html', body: 'Grok fixture' });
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
               await route.fulfill({ json: { data: { user: { result: { rest_id: '123', legacy: { blocked_by: true } } } } } });
            });
            await page.route('**/blocks/create.json', route => {
               blocks.push(route.request().url());
               return route.fulfill({ json: {} });
            });
            await page.locator('article').evaluate(article => article.insertAdjacentHTML('beforeend', '<div data-testid="User-Name"><a href="/local_fixture">@local_fixture</a></div>'));
            const auto = page.getByRole('switch', { name: new RegExp(translate(locale, 'autoBlock')) });
            const request = page.waitForRequest('**/UserByScreenName?*');
            await auto.click();
            await request;
            await auto.click();
            const received = page.waitForEvent('requestfinished', request => request.url().includes('/UserByScreenName?'));
            releaseProfile();
            await received;
            await page.waitForFunction(() => !document.querySelector('[data-tn-autoblock]'));
            assert.equal(blocks.length, 0);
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
         assert.deepEqual(motion, [side === 'left' ? '-100%' : '100%', locale === 'ko' ? 'none' : 'tn-slide-in', locale === 'ko' ? '0s' : '0.3s']);
         assert.equal(await page.locator('.tn-drawer-title').innerText(), translate(locale, 'post'));
         assert.equal(await page.locator('.tn-time').innerText(), new Intl.RelativeTimeFormat(locale, { style: 'short', numeric: 'auto' }).format(-2, 'hour'));
         if (locale === 'en') {
            for (const [selector, id] of [['.tn-graft [aria-label="Grok actions"]', '100'], ['.tn-reply [data-tone="grok"]', '101']]) {
               const [popup] = await Promise.all([context.waitForEvent('page'), page.locator(selector).click()]);
               await popup.waitForURL('**/i/grok?*');
               assert.equal(new URL(popup.url()).searchParams.get('text'), `Analyze this post: https://x.com/i/web/status/${id}`);
               await popup.close();
            }
            const like = page.locator('.tn-reply [data-tone="like"]');
            const icon = like.locator('path');
            const outline = await icon.getAttribute('d');
            await page.route('**/FavoriteTweet', route => route.fulfill({ json: { data: {} } }));
            await page.route('**/UnfavoriteTweet', route => route.fulfill({ json: { errors: [{ message: 'fixture failure' }] } }));
            const finishAction = async (name: string) => {
               await Promise.all([page.waitForResponse(`**/${name}`), like.click()]);
            };
            await finishAction('FavoriteTweet');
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
