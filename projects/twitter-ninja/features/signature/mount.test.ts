import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { largerAvatarSrc, mountBio, readHandle } from './mount';

const pageHtml = `
<article data-testid="tweet" style="display:flex;flex-direction:row;width:480px">
   <div>
      <div data-testid="Tweet-User-Avatar" style="width:40px;height:40px">
         <img id="outer-avatar" alt="" src="https://pbs.twimg.com/profile_images/1/outer_normal.jpg">
      </div>
   </div>
   <div style="display:flex;flex-direction:column">
      <div data-testid="User-Name" id="outer">
         <a href="/outer_user">Outer</a>
         <a href="/outer_user">@outer_user</a>
         <a href="/outer_user/status/1">1h</a>
      </div>
      <div class="tn-signature" data-tn-timeline-bio>outer bio</div>
   </div>
   <div id="quote" style="display:flex;flex-direction:column">
      <div id="quote-row" style="display:flex;flex-direction:row;align-items:center">
         <div data-testid="Tweet-User-Avatar" style="width:24px;height:24px">
            <img id="quoted-avatar" alt="" src="https://pbs.twimg.com/profile_images/1/face_normal.jpg">
         </div>
         <div style="display:flex;flex-direction:column">
            <div data-testid="User-Name" id="quoted">
               <div><span><span>@not_the_handle</span></span></div>
               <div>
                  <div><span>@leo_chenghui</span></div>
                  <div><span>·</span></div>
                  <div><time datetime="2026-12-16T16:06:00.000Z">4h</time></div>
               </div>
            </div>
         </div>
      </div>
      <div data-testid="tweetText">quoted text</div>
   </div>
</article>
<article data-testid="tweet">
   <div data-testid="User-Name" id="status-only"><a href="/someone/status/9">@someone</a></div>
</article>`;

test('a quoted name without a profile link gets its own bio under the nickname', async () => {
   const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
   try {
      const page = await browser.newPage();
      await page.route('**/face_x96.jpg', route => route.fulfill({
         status: 200,
         contentType: 'image/gif',
         body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'),
      }));
      await page.setContent(pageHtml);
      const placed = await page.evaluate(({ htmlReaders }) => {
         const pageGlobal = globalThis as unknown as { __name: (fn: unknown) => unknown; largerAvatarSrc: (src: string) => string };
         pageGlobal.__name = fn => fn;
         pageGlobal.largerAvatarSrc = (0, eval)(`(${htmlReaders.larger})`);
         const readHandle = (0, eval)(`(${htmlReaders.read})`) as (cell: HTMLElement) => string;
         const mountBio = (0, eval)(`(${htmlReaders.mount})`) as (cell: HTMLElement, bio: string) => boolean;
         const quoted = document.getElementById('quoted')!;
         const outer = document.getElementById('outer')!;
         const statusOnly = document.getElementById('status-only')!;
         const avatar = document.getElementById('quoted-avatar') as HTMLImageElement;
         const outerAvatar = document.getElementById('outer-avatar') as HTMLImageElement;
         const mounted = mountBio(quoted, 'quoted bio');
         const again = mountBio(quoted, 'quoted bio');
         const signature = quoted.nextElementSibling as HTMLElement | null;
         const quote = document.getElementById('quote')!;
         return {
            outer: readHandle(outer),
            quoted: readHandle(quoted),
            statusOnly: readHandle(statusOnly),
            mounted,
            again,
            underName: signature?.previousElementSibling === quoted,
            text: signature?.textContent ?? '',
            insideQuote: quote.contains(signature),
            aboveText: signature?.compareDocumentPosition(quote.querySelector('[data-testid="tweetText"]')!) === Node.DOCUMENT_POSITION_FOLLOWING,
            outerLeft: document.querySelectorAll('#outer ~ [data-tn-timeline-bio]').length,
            avatarSize: (avatar.closest('[data-testid="Tweet-User-Avatar"]') as HTMLElement).style.getPropertyValue('--tn-avatar-size'),
            outerAvatarSize: (outerAvatar.closest('[data-testid="Tweet-User-Avatar"]') as HTMLElement).style.getPropertyValue('--tn-avatar-size'),
            outerAvatarSrc: outerAvatar.src,
         };
      }, { htmlReaders: { read: readHandle.toString(), mount: mountBio.toString(), larger: largerAvatarSrc.toString() } });

      assert.equal(placed.outer, 'outer_user');
      assert.equal(placed.quoted, 'leo_chenghui');
      assert.equal(placed.statusOnly, 'someone');
      assert.equal(placed.mounted, true);
      assert.equal(placed.again, false);
      assert.equal(placed.underName, true);
      assert.equal(placed.text, 'quoted bio');
      assert.equal(placed.insideQuote, true);
      assert.equal(placed.aboveText, true);
      assert.equal(placed.outerLeft, 1);
      assert.equal(placed.avatarSize, '24');
      assert.equal(placed.outerAvatarSize, '');
      assert.match(placed.outerAvatarSrc, /outer_normal\.jpg$/);
      await page.waitForFunction(() => /face_x96\.jpg$/.test((document.getElementById('quoted-avatar') as HTMLImageElement).src));
   } finally {
      await browser.close();
   }
});

test('quote avatars swap the small profile image for the 96px one', () => {
   assert.equal(
      largerAvatarSrc('https://pbs.twimg.com/profile_images/1/face_normal.jpg'),
      'https://pbs.twimg.com/profile_images/1/face_x96.jpg',
   );
   assert.equal(
      largerAvatarSrc('https://pbs.twimg.com/profile_images/1/face_normal.png?name=a'),
      'https://pbs.twimg.com/profile_images/1/face_x96.png?name=a',
   );
   assert.equal(
      largerAvatarSrc('https://pbs.twimg.com/profile_images/1/face_x96.jpg'),
      'https://pbs.twimg.com/profile_images/1/face_x96.jpg',
   );
});
