import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { keepsTimelineClick } from './tweet-target';

const pageHtml = `
<article data-testid="tweet">
   <a href="/fixture/status/100"><time>1h</time></a>
   <span class="tn-timeline-block"><button type="button" class="tn-quick-block"><svg id="block-icon"></svg></button></span>
   <div data-testid="tweetText" id="text">hello</div>
   <div data-testid="tweetPhoto"><button type="button" class="tn-save" id="save"><span id="save-icon"></span></button></div>
   <button data-testid="like" id="like">like</button>
   <button data-testid="unlike" id="unlike">unlike</button>
   <button id="translate">Show original</button>
</article>`;

test('a timeline block click stays with the button instead of opening the drawer', async () => {
   const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
   try {
      const page = await browser.newPage();
      await page.setContent(pageHtml);
      const kept = await page.evaluate(source => {
         const keepsTimelineClick = (0, eval)(`(${source})`) as (target: Element) => boolean;
         return {
            icon: keepsTimelineClick(document.querySelector('#block-icon')!),
            save: keepsTimelineClick(document.querySelector('#save-icon')!),
            button: keepsTimelineClick(document.querySelector('.tn-quick-block')!),
            text: keepsTimelineClick(document.querySelector('#text')!),
            like: keepsTimelineClick(document.querySelector('#like')!),
            unlike: keepsTimelineClick(document.querySelector('#unlike')!),
            translate: keepsTimelineClick(document.querySelector('#translate')!),
         };
      }, keepsTimelineClick.toString());
      assert.equal(kept.icon, true);
      assert.equal(kept.save, true);
      assert.equal(kept.button, true);
      assert.equal(kept.text, false);
      assert.equal(kept.like, true);
      assert.equal(kept.unlike, true);
      assert.equal(kept.translate, true);
   } finally {
      await browser.close();
   }
});
