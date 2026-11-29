import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';

export async function verifySettingsScroll(page: Page) {
   const original = page.viewportSize();
   assert.ok(original);
   await page.locator('.tn-panel').evaluate(async panel => { await Promise.all(panel.getAnimations().map(animation => animation.finished)); });
   try {
      for (const viewport of [{ width: 1440, height: 1080 }, { width: 320, height: 480 }]) {
         await page.setViewportSize(viewport);
         const body = page.locator('.tn-panel-body');
         const dimensions = await body.evaluate(node => ({
            width: node.clientWidth, scrollWidth: node.scrollWidth,
            height: node.clientHeight, scrollHeight: node.scrollHeight,
         }));
         assert.equal(dimensions.scrollWidth, dimensions.width, 'Settings must not scroll horizontally');
         if (viewport.height === 1080) {
            assert.ok(dimensions.width >= 800, 'Desktop settings should use the wider layout');
            assert.equal(dimensions.scrollHeight, dimensions.height, 'Tall viewport should fit the settings');
            continue;
         }
         assert.ok(dimensions.scrollHeight > dimensions.height);
         const header = page.locator('.tn-panel-header');
         const headerBefore = await header.boundingBox();
         const backgroundBefore = await page.evaluate(() => scrollY);
         await body.hover();
         await page.mouse.wheel(0, dimensions.scrollHeight * 2);
         await page.waitForFunction(() => {
            const node = document.querySelector('.tn-panel-body');
            return node && node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
         });
         assert.deepEqual(await header.boundingBox(), headerBefore);
         assert.equal(await page.evaluate(() => scrollY), backgroundBefore);
         const last = await body.locator('.tn-panel-stat').boundingBox();
         const bounds = await body.boundingBox();
         assert.ok(last && bounds && last.y >= bounds.y && last.y + last.height <= bounds.y + bounds.height + 1);
      }
   } finally {
      await page.setViewportSize(original);
   }
}
