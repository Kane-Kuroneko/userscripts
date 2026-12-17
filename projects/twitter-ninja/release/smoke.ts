import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { runtimeDependencies } from './runtime-dependencies';
import { chromium, type Locator, type Page } from 'playwright-core';
import { locales, translate } from '../i18n/catalog';
import { verifySettingsScroll } from './settings-scroll';
import { installBlockFixture } from './block-fixture';
import { parseTweetResult } from '../core/tweet-parser';

async function selectLanguage(page: Page, value: string) {
   const chooser = page.getByRole('combobox');
   await chooser.click();
   const index = ['auto', ...locales].indexOf(value);
   assert.ok(index >= 0);
   await page.getByRole('option').nth(index).click();
   await page.getByRole('listbox').waitFor({ state: 'hidden' });
}

async function verifyFalcon(target: Locator, pseudo: '::before' | '::after', color = false) {
   const size = await target.evaluate(async (node, { pseudo, color }) => {
      const style = getComputedStyle(node, pseudo);
      const image = new Image();
      const url = color ? style.backgroundImage : style.maskImage;
      if (!url.startsWith('url("data:image/svg+xml;base64,')) return null;
      image.src = url.slice(5, -2);
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
   }, { pseudo, color });
   assert.deepEqual(size, [64, 64], 'Expected the embedded 64px falcon on ' + target);
}

async function verifyGallery(page: Page, locale: 'zh-CN' | 'ja') {
   const drawer = page.locator('#twitter-ninja-drawer');
   const gallery = page.locator('.tn-gallery');
   const close = gallery.getByRole('button', { name: translate(locale, 'close'), exact: true });
   const photo = '[data-testid="tweetPhoto"] img';
   const timelinePhoto = page.locator('body > article').locator(photo).first();
   await page.locator('body > article').evaluate(article => {
      article.insertAdjacentHTML('beforeend', '<div data-testid="tweetPhoto"><img width="80" height="60" src="https://pbs.twimg.com/media/fixture.jpg"></div>');
   });
   await verifyFalcon(page.locator('body > article .tn-save-pill').first(), '::after');
   await timelinePhoto.click();
   await drawer.waitFor();
   await verifyFalcon(gallery.locator('.tn-gallery-count'), '::before');
   const normalWidth = await gallery.evaluate(node => node.clientWidth);
   const availableWidth = await page.evaluate(() => document.documentElement.clientWidth);
   assert.equal(normalWidth, availableWidth - await drawer.evaluate(node => node.clientWidth));
   const toggle = gallery.locator('button[aria-pressed]');
   await toggle.click();
   assert.equal(await toggle.innerText(), translate(locale, 'exitImmersive'));
   assert.equal(await drawer.isVisible(), false);
   assert.equal(await gallery.evaluate(node => node.clientWidth), availableWidth);
   await toggle.click();
   assert.equal(await gallery.evaluate(node => node.clientWidth), normalWidth);
   await toggle.click();
   await page.keyboard.press('Escape');
   await gallery.waitFor({ state: 'detached' });
   await drawer.locator(photo).first().click();
   assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
   await close.click();
   await gallery.waitFor({ state: 'detached' });
   await drawer.locator(photo).first().click();
   await drawer.locator('.tn-drawer-close').first().click();
   await drawer.waitFor({ state: 'detached' });
   assert.equal(await gallery.count(), 0);
   const viewport = page.viewportSize()!;
   await page.setViewportSize({ width: 600, height: viewport.height });
   await timelinePhoto.click();
   assert.equal(await gallery.evaluate(node => node.clientWidth), await page.evaluate(() => document.documentElement.clientWidth));
   assert.equal(await toggle.isVisible(), false);
   assert.equal(await drawer.isVisible(), false);
   await close.click();
   await drawer.waitFor({ state: 'detached' });
   assert.equal(await gallery.count(), 0);
   await page.setViewportSize(viewport);
}

async function verify() {
   const visibleText = (full_text: string, display_text_range?: number[]) => parseTweetResult({ rest_id: '1', legacy: { full_text, display_text_range } })?.text;
   assert.equal(visibleText('@feishutoday 这个确实', [13, 17]), '这个确实');
   assert.equal(visibleText('@As9kg 🥹 @As9kg', [7, 15]), '🥹 @As9kg');
   assert.equal(visibleText('@explicit hello'), '@explicit hello');
   const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
   try {
      for (const locale of locales) {
         const context = await browser.newContext({ locale });
         const page = await context.newPage();
         const errors: string[] = [];
         page.on('pageerror', error => errors.push(error.message));
         const created = new Date(Date.now() - 7_200_000).toUTCString();
         const entries = (locale === 'en' ? ['100', '101', '102'] : ['100', '101']).map(id => ({ content: { itemContent: {
            __typename: 'TimelineTweet', tweet_results: { result: { rest_id: id, core: { user_results: { result: { rest_id: id === '100' ? '42' : '456', core: { screen_name: 'reply_fixture' } } } }, legacy: { full_text: id, favorite_count: id === '100' ? 9 : 0, created_at: created, in_reply_to_status_id_str: id !== '100' ? '100' : undefined } } },
         } } }));
         let detailGate: Promise<void> | undefined;
         let nativeRestrictions = false;
         let detailReads = 0;
         let searchReads = 0;
         let optInBlocking = true;
         const restrictionCases = ['blocked reply', 'muted reply', 'tombstone', 'unavailable'].map((text, index) => {
            const tweet = { rest_id: String(201 + index), core: { user_results: { result: {
               rest_id: String(701 + index), core: { screen_name: `restricted_${index}` },
               ...(index === 0 ? { relationship_perspectives: { blocking: true } } : { legacy: { muting: true } }),
            } } }, legacy: { full_text: text, in_reply_to_status_id_str: '100' } };
            const result = index === 0 ? tweet : index === 1 ? { __typename: 'TweetWithVisibilityResults', tweet } : { __typename: index === 2 ? 'TweetTombstone' : 'TweetUnavailable' };
            return { item: { itemContent: index === 0
               ? { __typename: 'TimelineTombstone', tombstoneDisplayType: 'EntireTweet', tombstonedTweet: { tweet_results: { result } } }
               : { __typename: 'TimelineTweet', tweet_results: { result } } } };
         });
         await context.route('**/*', async route => {
            if (route.request().url().includes('/search/searchSafety')) {
               return route.fulfill({ json: { optInBlocking, optInFiltering: true } });
            }
            if (route.request().url().includes('/i/api/graphql/fixture-search/SearchTimeline?')) {
               searchReads++;
               const vars = JSON.parse(new URL(route.request().url()).searchParams.get('variables')!);
               assert.equal(optInBlocking, false);
               const hit = (id: string, conversation: string, blocked: boolean) => ({ content: { itemContent: { itemType: 'TimelineTweet', tweet_results: { result: {
                  rest_id: id, core: { user_results: { result: { relationship_perspectives: { blocking: blocked } } } },
                  legacy: { full_text: `search-${id}`, conversation_id_str: conversation, in_reply_to_status_id_str: '100' },
               } } } } });
               const entries = vars.rawQuery !== 'conversation_id:100' ? [] : vars.cursor ? [hit('205', '100', true), hit('206', '99', true), hit('207', '100', false)] : [hit('207', '100', false), { content: { cursorType: 'Bottom', value: 'next' } }];
               return route.fulfill({ json: { search_by_raw_query: { search_timeline: { timeline: { instructions: [{ entries }] } } } } });
            }
            if (route.request().url() === 'https://x.com/home') return route.fulfill({ contentType: 'text/html', body: `<html lang="${locale}"><body><article data-testid="tweet"><a href="/fixture/status/100"><time>00:00</time></a><button aria-label="Grok actions"></button><div data-testid="tweetText">fixture</div><div><button type="button">Show original</button></div><p>fixture</p></article></body></html>` });
            if (new URL(route.request().url()).pathname === '/i/grok') return route.fulfill({ contentType: 'text/html', body: 'Grok fixture' });
            if (/\/reply_fixture\/status\/\d+$/.test(new URL(route.request().url()).pathname)) return route.fulfill({ contentType: 'text/html', body: 'Quote fixture' });
            if (route.request().url().includes('/TweetDetail?')) {
               detailReads++;
               await detailGate;
               const timeline = locale === 'en' && (entries.length === 3 || nativeRestrictions) ? [...entries, { content: { items: restrictionCases } }] : entries;
               return route.fulfill({ json: { data: { threaded_conversation_with_injections_v2: { instructions: [{ entries: timeline }] } } } });
            }
            return route.abort();
         });
         const menus: string[] = [];
         await page.exposeFunction('recordMenu', (label: string) => menus.push(label));
         await page.addInitScript('globalThis.__name = target => target');
         await page.addInitScript('window.GM = {getValue: async key => localStorage.getItem(key), setValue: async (key, value) => localStorage.setItem(key, value), registerMenuCommand: label => window.recordMenu(label)}');
         await page.goto('https://x.com/home');
         // tsx 会给送进页面的函数补上 __name。页面里没有这个助手，先放一个原样返回的。
         if (locale === 'en') await page.evaluate(`globalThis.__name = target => target; ${installBlockFixture.toString()}; installBlockFixture();`);
         const sources = runtimeDependencies.map(({ name, file }) => resolve('projects/twitter-ninja/node_modules', name, file));
         sources.push(resolve('projects/twitter-ninja/dist/publication/twitter-ninja.user.js'));
         await page.addScriptTag({ content: `(function(define, module, exports) {\n${sources.map(path => readFileSync(path, 'utf8')).join('\n;\n')}\n}).call(window);` });
         await verifyFalcon(page.locator('.tn-fab'), '::before', true);
         await page.locator('.tn-fab').click({ timeout: 5000 });
         await verifyFalcon(page.locator('.tn-panel-brand'), '::before', true);
         await verifySettingsScroll(page);
         await page.getByText(translate(locale, 'instantChanges'), { exact: true }).waitFor();
         assert.ok(menus.some(label => label.includes(translate(locale, 'reset'))));
         const badge = page.getByRole('switch', { name: new RegExp(translate(locale, 'badges')) });
         await badge.click();
         assert.equal(await badge.getAttribute('aria-checked'), 'false');
         if (locale === 'zh-CN') {
            const hidden = page.getByRole('switch', { name: new RegExp(translate(locale, 'hidden')) });
            await page.locator('article').evaluate(article => {
               article.insertAdjacentHTML('beforeend', '<button role="button" id="unrelated">View analytics</button><div data-testid="placementTracking">已屏蔽<button id="native">查看帖子</button></div>');
            });
            await hidden.click();
            await page.locator('.tn-reveal').waitFor();
            await hidden.click();
            await page.locator('.tn-reveal').waitFor({ state: 'detached' });
            await hidden.click();
            assert.equal(await page.locator('body > article .tn-reveal').count(), 1);
         }
         if (locale === 'en') {
            const chooser = page.getByRole('combobox');
            await selectLanguage(page, 'zh-CN');
            assert.equal(await page.getByRole('combobox', { name: translate('zh-CN', 'language') }).count(), 1);
            await chooser.focus();
            await chooser.press('ArrowDown');
            await chooser.press('Enter');
            await page.getByRole('combobox', { name: translate(locale, 'language') }).waitFor();
            await page.getByLabel(translate(locale, 'aiModel')).fill('fixture-model');
            await page.waitForFunction(() => JSON.parse(localStorage.getItem('twitter-ninja-settings') || '{}').aiModel === 'fixture-model');
            await page.getByLabel(translate(locale, 'aiEndpoint'), { exact: false }).fill('https://example.invalid/');
            assert.equal(await page.getByRole('button', { name: translate(locale, 'aiTest') }).isDisabled(), true);
            assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('twitter-ninja-settings')!).aiEndpoint), 'http://127.0.0.1:11434/v1/chat/completions');
            await page.addStyleTag({ content: 'body { min-height: 300vh; }' });
            await page.mouse.move(5, 5);
            await page.mouse.wheel(0, 800);
            await page.waitForTimeout(120);
            assert.equal(await page.evaluate(() => window.scrollY), 0);
            await context.addCookies([{ name: 'ct0', value: 'fixture', url: 'https://x.com' }, { name: 'twid', value: 'u%3D42', url: 'https://x.com' }]);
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
               return route.fulfill({ json: { id_str: '123' } });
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
            await selectLanguage(page, 'fr');
            assert.equal(await page.locator('.tn-badge-label').innerText(), translate('fr', 'blocksYou'));
            await selectLanguage(page, 'auto');
            await badge.click();
            assert.equal(await page.locator('.tn-badge').count(), 0);
            await auto.click();
            await page.locator('[data-tn-autoblock="blocked"]').waitFor({ timeout: 5000 });
            assert.equal(blocks.length, 1);
            await auto.click();
         }
         const side = locale === 'ja' ? 'right' : 'left';
         if (locale !== 'en') await page.evaluate(installBlockFixture as unknown as (mountUi: boolean) => void, false);
         await page.emulateMedia({ reducedMotion: locale === 'ko' ? 'reduce' : 'no-preference' });
         await page.getByRole('button', { name: translate(locale, side), exact: true }).click();
         await page.getByRole('button', { name: translate(locale, 'close'), exact: true }).click();
         if (locale === 'ja') {
            await context.addCookies([{ name: 'twid', value: 'u%3D789', url: 'https://x.com' }]);
            await page.locator('article').evaluate(article => {
               const header = document.createElement('header');
               header.style.cssText = 'display:flex;justify-content:space-between';
               header.innerHTML = '<div data-testid="User-Name">Author</div><button data-testid="caret"></button>';
               article.prepend(header);
               header.after(Object.assign(document.createElement('div'), { className: 'tn-signature', textContent: 'Bio '.repeat(48) }));
               header.nextElementSibling!.setAttribute('data-tn-timeline-bio', '');
            });
            let releaseDetail!: () => void;
            detailGate = new Promise<void>(resolve => { releaseDetail = resolve; });
            await page.locator('article p').click();
            const tools = page.locator('.tn-graft-tools .tn-item-tools');
            await tools.waitFor();
            await page.locator('#twitter-ninja-drawer').evaluate(async panel => { await Promise.all(panel.getAnimations().map(animation => animation.finished)); });
            assert.equal(await tools.locator('button:disabled').count(), 3);
            await tools.evaluate(host => host.querySelectorAll('button').forEach(button => button.click()));
            assert.equal(context.pages().length, 1);
            const measure = () => page.locator('.tn-drawer-content').evaluate(content => {
               return [content.clientWidth, ...Array.from(content.querySelectorAll('.tn-graft-tools button,.tn-graft-bio .tn-signature')).flatMap(node => {
                  const rect = node.getBoundingClientRect();
                  return [rect.x, rect.y, rect.width, rect.height];
               })];
            });
            const before = await measure();
            assert.equal(before.length, 17);
            const bioGap = await page.locator('.tn-graft-bio .tn-signature').evaluate(bio => {
               const name = bio.closest('.tn-author-info')!.querySelector('[data-testid="User-Name"]')!;
               return bio.getBoundingClientRect().top - name.getBoundingClientRect().bottom;
            });
            assert.ok(bioGap >= 0 && bioGap <= 2, `Gap between author and bio: ${bioGap}px`);
            releaseDetail();
            await page.locator('.tn-reply').waitFor();
            await page.locator('.tn-replies').evaluate(section => { (section as HTMLElement).style.minHeight = '200vh'; });
            assert.deepEqual(await measure(), before);
            assert.equal(await tools.locator('button:disabled').count(), 0);
         } else {
            await page.locator('article p').click();
         }
         await page.locator('.tn-reply').first().waitFor({ timeout: 5000 });
         assert.equal(await page.locator('.tn-drawer-layer').getAttribute('data-position'), side);
         const motion = await page.locator('#twitter-ninja-drawer').evaluate(drawer => {
            const style = getComputedStyle(drawer);
            return [style.getPropertyValue('--tn-slide-start').trim(), style.animationName, style.animationDuration];
         });
         assert.deepEqual(motion, [side === 'left' ? '-100%' : '100%', 'tn-slide-in', '0.3s']);
         assert.equal(await page.locator('.tn-drawer-title').innerText(), translate(locale, 'post'));
         assert.equal(await page.locator('.tn-time').first().innerText(), new Intl.RelativeTimeFormat(locale, { style: 'short', numeric: 'auto' }).format(-2, 'hour'));
         if (locale === 'en') {
            const nativeMore = (id: string) => page.locator(`.tn-more-host[data-post-id="${id}"]`);
            const fixture = page.locator('main');
            await nativeMore('100').scrollIntoViewIfNeeded();
            await nativeMore('100').locator('[data-testid="caret"]').waitFor({ timeout: 5000 });
            assert.equal(await fixture.getAttribute('data-menu-clicks'), null);
            await nativeMore('100').locator('[data-testid="caret"]').click();
            assert.equal(await fixture.getAttribute('data-menu-clicks'), '100;');
            await nativeMore('101').scrollIntoViewIfNeeded();
            await nativeMore('102').scrollIntoViewIfNeeded();
            assert.equal(await fixture.getAttribute('data-menu-fetches'), null);
            await nativeMore('101').locator('button').click();
            await page.waitForFunction(() => document.querySelector('main')?.dataset.menuFetches === '101;');
            assert.ok(await nativeMore('101').getByRole('menuitem', { name: translate(locale, 'loadingPostActions') }).isDisabled());
            assert.equal(await nativeMore('101').getByRole('menuitem', { name: /@reply_fixture/ }).getAttribute('href'), '/reply_fixture');
            await page.keyboard.press('Escape');
            await nativeMore('102').locator('button').click();
            await page.waitForFunction(() => document.querySelector('main')?.dataset.menuFetches === '101;102;');
            await fixture.dispatchEvent('release-menu');
            await page.waitForFunction(() => document.querySelector('main')?.dataset.menuFetches === '101;102;99;');
            await fixture.dispatchEvent('release-menu');
            await page.waitForFunction(() => document.querySelector('main')?.dataset.menuClicks === '100;102;');
            await nativeMore('101').locator('[data-testid="caret"]').click();
            assert.equal(await fixture.getAttribute('data-menu-clicks'), '100;102;101;');
            assert.equal(await fixture.getAttribute('data-menu-fetches'), '101;102;99;');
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
            const reveal = page.getByRole('switch', { name: new RegExp(translate(locale, 'showBlockedMutedReplies')) });
            const filterHint = page.getByRole('link', { name: translate(locale, 'searchFilterHint'), exact: true });
            assert.equal(await filterHint.getAttribute('href'), '/settings/search');
            assert.ok(await reveal.isDisabled());
            optInBlocking = false;
            await page.locator('main').evaluate(main => main.dispatchEvent(new CustomEvent('fixture-search-setting', { detail: false })));
            await filterHint.waitFor({ state: 'detached' });
            assert.ok(await reveal.isEnabled());
            const initialReads = detailReads;
            assert.equal(await reveal.getAttribute('aria-checked'), 'false');
            assert.equal(searchReads, 0);
            await reveal.click();
            assert.equal(await page.locator('.tn-reply').filter({ hasNotText: 'search-205' }).count(), 4);
            assert.equal(await page.locator('.tn-reply').filter({ hasText: 'muted reply' }).count(), 1);
            assert.equal(await page.locator('.tn-replies').getByRole('button', { name: translate(locale, 'more') }).count(), 0);
            const redLock = page.locator('.tn-reply').filter({ hasText: 'blocked reply' }).locator('.tn-quick-block[aria-pressed="true"] svg');
            assert.equal(await redLock.evaluate(icon => getComputedStyle(icon).stroke), 'rgb(244, 33, 46)');
            await reveal.click();
            assert.equal(await page.locator('.tn-reply').count(), 2);
            assert.equal(detailReads, initialReads);
            const quickSwitch = page.getByRole('switch', { name: translate(locale, 'quickBlock') });
            assert.equal(await page.locator('.tn-quick-block').count(), 2);
            await quickSwitch.click();
            assert.equal(await page.locator('.tn-quick-block').count(), 0);
            await quickSwitch.click();
            assert.equal(await page.locator('.tn-quick-block').count(), 2);
            await selectLanguage(page, 'fr');
            assert.equal(await page.locator('.tn-drawer-title').innerText(), translate('fr', 'post'));
            assert.equal(await page.locator('.tn-reply [data-tone="like"]').first().getAttribute('aria-label'), translate('fr', 'like'));
            await selectLanguage(page, 'auto');
            await page.evaluate(() => { document.documentElement.lang = 'ja'; });
            await page.getByRole('button', { name: translate('ja', 'settings'), exact: true }).waitFor();
            assert.equal(await page.locator('.tn-drawer-title').innerText(), translate('ja', 'post'));
            await page.evaluate(() => { document.documentElement.lang = 'en'; });
            const drawerSwitch = page.getByRole('switch', { name: new RegExp(translate(locale, 'drawer')) });
            await drawerSwitch.click();
            await page.locator('#twitter-ninja-drawer').waitFor({ state: 'detached' });
            entries.pop();
            await reveal.click();
            assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), 'hidden');
            await drawerSwitch.click();
            await page.locator('.tn-panel-close').click();
            await page.locator('article p').click();
            await page.locator('.tn-reply').filter({ hasText: 'search-205' }).waitFor();
            assert.equal(await page.locator('.tn-replies').getByRole('button', { name: translate(locale, 'more') }).count(), 0);
            await page.locator('.tn-drawer-header').getByRole('button', { name: translate(locale, 'settings') }).click();
            await reveal.click();
            await page.locator('.tn-panel-close').click();
            await page.locator('body > article').evaluate(article => {
               for (const [off, on] of [['like', 'unlike'], ['bookmark', 'removeBookmark']]) {
                  const button = document.createElement('button');
                  button.dataset.testid = off;
                  const client = { async get(path: string, params: Record<string, string>) {
                     return (await fetch(`/i/api/1.1/${path}.json?${new URLSearchParams(params)}`)).json();
                  }, async post(path: string, params: Record<string, string>) {
                     return (await fetch(`/i/api/1.1/${path}.json`, { method: 'POST', body: new URLSearchParams(params) })).json();
                  }, async graphQL(op: { queryId: string; operationName: string }, variables: object, invalid: (errors: unknown[], data: object) => boolean) {
                     const response = await fetch(`/i/api/graphql/${op.queryId}/${op.operationName}`, { method: 'POST', body: JSON.stringify({ variables, queryId: op.queryId }) });
                     const { data, errors } = await response.json();
                     if (invalid(errors || [], data)) throw Error('Unconfirmed fixture response');
                     return data;
                  } };
                  const store = { dispatch(read: Function) { return read(null, null, { api: { apiClient: client } }); } };
                  Object.assign(button, { '__reactFiber$fixture': { memoizedProps: { value: { store } } } });
                  button.addEventListener('click', () => { button.dataset.testid = button.dataset.testid === off ? on : off; });
                  article.appendChild(button);
               }
            });
            const postWrites: string[] = [];
            await context.route('**/i/web/status/*', route => route.fulfill({ contentType: 'text/html', body: 'Official post fixture' }));
            await context.route(/\/(?:UnfavoriteTweet|FavoriteTweet|CreateBookmark|DeleteBookmark|CreateRetweet|DeleteRetweet)$/, route => {
               postWrites.push(route.request().url());
               return route.abort();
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
            for (const tone of ['bookmark', 'like'] as const) {
               const control = page.locator(`.tn-reply [data-tone="${tone}"]`).first();
               assert.equal(await control.getAttribute('data-action-source'), 'entity');
               const pressed = (value: string) => page.waitForFunction(
                  ([name, expected]) => document.querySelector(`.tn-reply [data-tone="${name}"]`)?.getAttribute('aria-pressed') === expected,
                  [tone, value] as const,
               );
               await control.click();
               await pressed('true');
               await control.click();
               await pressed('false');
            }
            assert.equal(context.pages().length, 1);
            await page.locator('body > article').evaluate(article => {
               const button = [...article.querySelectorAll('button')].find(item => item.textContent === 'Show original');
               button?.addEventListener('click', () => {
                  const text = article.querySelector('[data-testid="tweetText"]');
                  if (!text || !button) return;
                  const showingOriginal = button.textContent === 'Show original';
                  button.textContent = showingOriginal ? 'Translate post' : 'Show original';
                  text.textContent = showingOriginal ? 'translated fixture' : 'fixture';
               });
            });
            const graftTranslation = page.locator('.tn-graft [data-tn-translation]');
            await graftTranslation.click();
            await page.waitForFunction(() => document.querySelector('body > article [data-testid="tweetText"]')?.textContent === 'translated fixture');
            assert.equal(await page.locator('.tn-graft [data-testid="tweetText"]').innerText(), 'translated fixture');
            assert.equal(await graftTranslation.innerText(), 'Translate post');
            await graftTranslation.click();
            await page.waitForFunction(() => document.querySelector('.tn-graft [data-testid="tweetText"]')?.textContent === 'fixture');
            assert.equal(context.pages().length, 1);
            for (const selector of ['.tn-reply', '.tn-focal-footer']) {
               const button = page.locator(`${selector} [data-tone="retweet"]`);
               const before = postWrites.length;
               await button.click();
               await page.keyboard.press('Escape');
               assert.equal(await button.getAttribute('aria-expanded'), 'false');
               await button.click();
               const pages = context.pages().length;
               await page.getByRole('menuitem', { name: translate(locale, 'quoteAction'), exact: true }).click();
               await page.locator('.tn-toast').filter({ hasText: translate(locale, 'failed', { action: translate(locale, 'quoteAction') }) }).last().waitFor();
               assert.equal(context.pages().length, pages);
               assert.equal(postWrites.length, before);
               assert.equal(await button.getAttribute('aria-pressed'), 'false');
               await button.click();
               await page.getByRole('menuitem', { name: translate(locale, 'repost'), exact: true }).click();
               await page.waitForFunction(sel => document.querySelector(`${sel} [data-tone="retweet"]`)?.getAttribute('aria-pressed') === 'true', selector);
               assert.equal(context.pages().length, pages);
               assert.equal(postWrites.length, before);
               assert.equal(page.url(), 'https://x.com/home');
               await button.click();
               await page.getByRole('menuitem', { name: translate(locale, 'undoRepost'), exact: true }).click();
               await page.waitForFunction(sel => document.querySelector(`${sel} [data-tone="retweet"]`)?.getAttribute('aria-pressed') === 'false', selector);
            }
            assert.deepEqual(postWrites, []);
            assert.equal(context.pages().length, 1);
            assert.equal(page.url(), 'https://x.com/home');
            for (const [selector, id] of [['.tn-graft [data-tone="grok"]', '100'], ['.tn-reply [data-tone="grok"]', '101']]) {
               const [popup] = await Promise.all([context.waitForEvent('page'), page.locator(selector).click()]);
               await popup.waitForURL('**/i/grok?*');
               assert.equal(new URL(popup.url()).searchParams.get('text'), `Analyze this post: https://x.com/i/web/status/${id}`);
               await popup.close();
            }
            let following = false;
            const writes: string[] = [];
            let releaseRelationship!: () => void;
            let rejectRelationship = false;
            let knownRequests = 0;
            await page.route('**/friends/following/list.json?*', route => {
               knownRequests++;
               const params = new URL(route.request().url()).searchParams;
               assert.equal(params.get('count'), '3');
               assert.equal(params.get('with_total_count'), 'true');
               assert.equal(params.get('user_id'), '456');
               return route.fulfill({ json: { users: ['Max For AI', 'AJ'].map(name => ({ name, profile_image_url_https: '/avatar.png' })), total_count: 2 } });
            });
            await page.route('**/UserByScreenName?*', route => route.fulfill({ json: { data: { user: { result: {
               rest_id: '456', relationship_perspectives: { following }, legacy: { description: 'See @fixture #news' },
            } } } } }));
            await page.route('**/friendships/*.json', async route => {
               const next = route.request().url().endsWith('/create.json');
               writes.push(next ? 'follow' : 'unfollow');
               await new Promise<void>(resolve => { releaseRelationship = resolve; });
               if (rejectRelationship) return route.fulfill({ status: 403, json: { errors: [{ message: 'fixture denied' }] } });
               following = next;
               await route.fulfill({ json: { id_str: '456' } });
            });
            await page.locator('.tn-reply [data-tn-avatar]').hover();
            const card = page.locator('.tn-hover-card');
            const contextRow = card.getByRole('link', { name: 'Followers you know' });
            assert.equal(await contextRow.innerText(), 'Followed by Max For AI and AJ');
            assert.equal(await contextRow.getAttribute('href'), '/reply_fixture/followers_you_follow');
            assert.equal(await contextRow.locator('img').count(), 2);
            const button = card.getByRole('button');
            const toggleBeforeResponse = async (label: string, failure = false) => {
               rejectRelationship = failure;
               await Promise.all([page.waitForRequest('**/friendships/*.json'), button.click()]);
               assert.equal(await button.innerText(), label);
               assert.equal(await button.getAttribute('aria-busy'), 'true');
               await button.dispatchEvent('click');
               releaseRelationship();
               await page.waitForFunction(() => document.querySelector('.tn-hover-top button')?.getAttribute('aria-busy') === 'false');
               assert.ok(await card.isVisible());
            };
            await toggleBeforeResponse('Following');
            assert.equal(await card.getByRole('link', { name: '@fixture', exact: true }).getAttribute('href'), '/fixture');
            assert.ok(await card.getByRole('link', { name: /Profile Summary/ }).isVisible());
            await toggleBeforeResponse('Follow', true);
            assert.equal(await button.innerText(), 'Following');
            await toggleBeforeResponse('Follow');
            assert.equal(await button.innerText(), 'Follow');
            assert.deepEqual(writes, ['follow', 'unfollow', 'unfollow']);
            assert.equal(knownRequests, 1);
            const panelButton = page.locator('.tn-drawer-header').getByRole('button', { name: translate(locale, 'settings') });
            await panelButton.click();
            await reveal.click();
            await page.locator('.tn-panel-close').click();
            const quick = page.locator('.tn-reply .tn-quick-block[data-author-id="456"]');
            const targets: string[] = [];
            await page.route('**/blocks/*.json', route => {
               const id = new URLSearchParams(route.request().postData()!).get('user_id')!;
               targets.push(`${route.request().url().split('/').pop()}:${id}`);
               if (targets.length === 1) return route.fulfill({ status: 403, json: { errors: [{ code: 999, message: 'Fixture denial' }] } });
               return route.fulfill({ json: { id_str: targets.length === 2 ? 'wrong' : id } });
            });
            await quick.click();
            await page.locator('.tn-toast').filter({ hasText: 'X · block · HTTP 403 · X 999 · Fixture denial' }).waitFor();
            assert.equal(await quick.getAttribute('aria-pressed'), 'false');
            assert.equal(targets.length, 1);
            await quick.click();
            await page.locator('.tn-toast').filter({ hasText: 'X did not confirm' }).waitFor();
            assert.equal(await quick.isEnabled(), true);
            await quick.click();
            await page.waitForFunction(() => document.querySelector<HTMLButtonElement>('.tn-reply .tn-quick-block:enabled')?.getAttribute('aria-pressed') === 'true');
            assert.match(await quick.getAttribute('aria-label') || '', /^Unblock/);
            await quick.evaluate(button => { (button as HTMLButtonElement).click(); (button as HTMLButtonElement).click(); });
            await page.waitForFunction(() => document.querySelector('.tn-reply .tn-quick-block:enabled')?.getAttribute('aria-pressed') === 'false');
            assert.deepEqual(targets, ['create.json:456', 'create.json:456', 'create.json:456', 'destroy.json:456']);
            await panelButton.click();
            await reveal.click();
            await page.locator('.tn-panel-close').click();
            assert.equal(await page.locator('.tn-more-host').count(), 2);
            await page.locator('body > article').evaluate(article => {
               const caret = document.createElement('button');
               caret.dataset.testid = 'caret';
               Object.assign(caret, { '__reactFiber$fixture': { memoizedProps: { tweet: { id_str: '100', user: { id_str: '789', screen_name: 'timeline_fixture' } } } } });
               article.append(caret);
            });
            const timelineBlock = page.locator('.tn-timeline-block button');
            await timelineBlock.waitFor({ state: 'attached' });
            assert.match(await timelineBlock.getAttribute('aria-label') || '', /@timeline_fixture/);
            await page.locator('body > article time').evaluate(time => {
               time.closest('a')!.href = '/another/status/999';
               document.querySelector<HTMLButtonElement>('.tn-timeline-block button')!.click();
            });
            await timelineBlock.waitFor({ state: 'detached' });
            assert.deepEqual(targets, ['create.json:456', 'create.json:456', 'create.json:456', 'destroy.json:456']);
         }
         await page.addStyleTag({ content: 'html { font-size: 15px; }' });
         const sizes = await page.locator('.tn-actions [data-tone="bookmark"] svg').evaluateAll(icons => icons.map(icon => getComputedStyle(icon).width));
         assert.deepEqual(sizes, ['22.5px', '18.75px']);
         for (const bar of await page.locator('.tn-actions').all()) {
            assert.equal(await bar.locator('[data-tone="grok"]').count(), 0);
            assert.deepEqual(await bar.locator('svg').evaluateAll(icons => new Set(icons.map(icon => getComputedStyle(icon).width)).size), 1);
            assert.equal(await bar.locator('button').last().getAttribute('aria-label'), translate(locale, 'copyLink'));
         }
         const closing = await page.locator('#twitter-ninja-drawer').evaluate(async panel => {
            const layer = panel.closest('.tn-drawer-layer')!;
            (panel.querySelector('.tn-drawer-close') as HTMLElement).click();
            await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
            const slide = panel.getAnimations().find(animation => !(animation instanceof CSSAnimation));
            const fade = layer.querySelector('.tn-drawer-mask')!.getAnimations().find(animation => !(animation instanceof CSSAnimation));
            return [layer.getAttribute('data-open'), panel.hasAttribute('inert'), (slide?.effect as KeyframeEffect)?.getKeyframes().pop()?.transform,
               (fade?.effect as KeyframeEffect)?.getKeyframes().pop()?.opacity];
         });
         assert.deepEqual(closing, ['false', true, `translateX(${side === 'left' ? '-' : ''}100%)`, '0']);
         await page.locator('#twitter-ninja-drawer').waitFor({ state: 'detached' });
         assert.equal(page.url(), 'https://x.com/home');
         if (locale === 'zh-CN' || locale === 'ja') await verifyGallery(page, locale);
         if (locale === 'en') {
            await page.locator('.tn-fab').click();
            await badge.click();
            await page.getByRole('switch', { name: new RegExp(translate(locale, 'showBlockedMutedReplies')) }).click();
            await page.locator('.tn-panel-close').click();
            await page.evaluate(`(() => {
               history.pushState({}, '', '/fixture/status/100');
               const main = document.querySelector('main');
               const article = document.createElement('article');
               article.dataset.testid = 'tweet';
               article.innerHTML = '<a href="/fixture/status/100"><time>12:00</time></a><div data-testid="User-Name"><a href="/reply_fixture">@reply_fixture</a></div><button data-testid="caret"></button>';
               const tweet = {id_str:'100',user:{id_str:'456',screen_name:'reply_fixture',blocking:false}};
               const goBack = () => history.pushState({}, '', '/home');
               const detail = {props:{tweet,history:{goBack}},componentDidUpdate(e){if(this.props.tweet&&e.tweet&&!e.tweet.user.blocking&&this.props.tweet.user.blocking){let{history:e}=this.props;e.goBack({backLocation:"/"})}}};
               const store = main.__reactFiber$fixture.memoizedProps.value.store;
               store.subscribe(() => {
                  const previous = detail.props;
                  detail.props = {...previous, tweet:{...tweet,user:{...tweet.user,blocking:store.getState().users.get('456') === true}}};
                  detail.componentDidUpdate(previous);
               });
               const caret = article.querySelector('button');
               caret.__reactFiber$fixture = {memoizedProps:{tweet},stateNode:detail};
               main.append(article);
            })()`);
            const article = page.locator('main article').last();
            const quick = article.locator('.tn-quick-block');
            await verifyFalcon(quick, '::before');
            await quick.click();
            await verifyFalcon(article.locator('.tn-badge[data-kind=blocked]'), '::before');
            await verifyFalcon(quick, '::before');
            await article.locator('.tn-badge[data-kind="blocked"]').waitFor();
            assert.equal(new URL(page.url()).pathname, '/fixture/status/100');
            await quick.click();
            await article.locator('.tn-badge[data-kind="blocked"]').waitFor({ state: 'detached' });
            assert.equal(new URL(page.url()).pathname, '/fixture/status/100');
            await article.locator('[data-testid="caret"]').click();
            await page.locator('main').evaluate(node => node.dispatchEvent(new CustomEvent('fixture-native-block', { detail: true })));
            await article.locator('.tn-badge[data-kind="blocked"]').waitFor();
            assert.equal(new URL(page.url()).pathname, '/fixture/status/100');
            await page.locator('main').evaluate(node => node.dispatchEvent(new CustomEvent('fixture-native-block', { detail: false })));
            await article.locator('.tn-badge[data-kind="blocked"]').waitFor({ state: 'detached' });
            nativeRestrictions = true;
            await page.locator('main').evaluate(main => main.dispatchEvent(new CustomEvent('fixture-react-ready', { detail: false })));
            await page.evaluate(`(() => {
               const node = document.querySelector('main article:last-of-type');
               const column = document.createElement('div');
               column.dataset.testid = 'primaryColumn';
               const region = document.createElement('section');
               region.setAttribute('role', 'region');
               node.replaceWith(column);
               column.append(region);
               region.append(node);
               const cell = document.createElement('div');
               cell.dataset.testid = 'cellInnerDiv';
               node.replaceWith(cell);
               cell.append(node);
               const host = document.createElement('div');
               region.append(host);
               const win = window;
               const root = win.ReactDOM.createRoot(host);
               class Cell {
                  constructor(id, data, renderItem, anchor = true, sortIndex = '0') { Object.assign(this, { id, data, renderItem, anchor, sortIndex }); }
               }
               const normal = id => new Cell(id, { content: { id } }, () => id === '100' ? null : 'normal-' + id);
               const rows = [normal('100'), normal('200'), new Cell('$footer', null, () => win.React.createElement('div', { style: { height: 200 } }, 'footer'))];
               const list = {
                  props: { cacheKey: 'conversation-100' }, _getList() { return rows; },
                  forceUpdate() { root.render(this._getList().slice(1).map(row => win.React.createElement('div', { key: row.id, 'data-cell': row.id }, row.renderItem(row.data)))); },
               };
               Object.assign(cell, { '__reactFiber$fixture': { stateNode: list } });
               cell.addEventListener('fixture-discover', () => {
                  rows.splice(rows.length - 1, 0, new Cell('header-tweetdetailrelatedtweets-42', { type: 'ui_moduleHeader', content: { header: { text: 'Discover more' } } }, () => 'Discover more'), new Cell('tweetdetailrelatedtweets-42-tweet-42', {}, () => 'recommendation'));
                  list.forceUpdate();
               }, { once: true });
               list.forceUpdate();
            })()`);
            const supplement = page.locator('[data-testid="primaryColumn"] [role="region"]');
            await supplement.getByText('normal-200').waitFor();
            await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            assert.equal(await supplement.locator('[data-cell^="tn-"]').count(), 0);
            await page.locator('main').evaluate(main => main.dispatchEvent(new CustomEvent('fixture-react-ready', { detail: true })));
            await supplement.getByText('row-201').waitFor();
            assert.ok(await supplement.getByText('row-202').isVisible());
            assert.equal(await supplement.locator('details, summary').count(), 0);
            await supplement.getByText('row-205').waitFor();
            assert.deepEqual(await supplement.locator('[data-cell]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-cell'))), ['tn-205', 'tn-202', 'tn-201', '200', '$footer']);
            const reads = searchReads;
            await page.locator('main a[href="/fixture/status/100"] time').click();
            await page.locator('.tn-reply').filter({ hasText: 'search-205' }).waitFor();
            assert.equal(searchReads, reads);
            await page.keyboard.press('Escape');
            await page.locator('.tn-fab').click();
            await page.getByRole('switch', { name: new RegExp(translate(locale, 'showBlockedMutedReplies')) }).click();
            await supplement.getByText('row-205').waitFor({ state: 'detached' });
            assert.deepEqual(await supplement.locator('[data-cell]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-cell'))), ['200', '$footer']);
            const setting = page.getByRole('switch', { name: translate(locale, 'collapseDiscover') });
            await setting.click();
            await supplement.locator('[data-testid="cellInnerDiv"]').dispatchEvent('fixture-discover');
            await supplement.getByText('recommendation').waitFor();
            await setting.click();
            const toggle = supplement.getByRole('button', { name: 'Discover more' });
            await page.locator('.tn-panel-close').click();
            assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
            assert.equal(await supplement.getByText('recommendation').count(), 0);
            await toggle.press('Enter');
            await supplement.getByText('recommendation').waitFor();
            await toggle.click();
            await supplement.getByText('recommendation').waitFor({ state: 'detached' });
            await page.locator('.tn-fab').click();
            await setting.click();
            await supplement.getByText('recommendation').waitFor();
            assert.equal(await toggle.count(), 0);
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
