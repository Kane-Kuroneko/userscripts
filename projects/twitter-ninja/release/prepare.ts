import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { locales, messages, resolveLocale } from '../i18n/catalog';
import { publication } from './publication-text';
import { readme, renderReadme } from './readme-content';
import project from '../package.json';
import { falconIcon } from './brand';
import { runtimeDependencies } from './runtime-dependencies';

const version = process.env.SCRIPT_VERSION || project.version;
assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
const dist = 'projects/twitter-ninja/dist';
const script = readFileSync(join(dist, 'main.user.js'), 'utf8');
const header = script.match(/^\/\/ ==UserScript==\r?\n([\s\S]*?)^\/\/ ==\/UserScript==/m)?.[1];
assert.ok(header && script.startsWith('// ==UserScript=='), 'Userscript header missing');
assert.ok(Buffer.byteLength(script) < 2_000_000, 'Greasy Fork size limit');
assert.ok(script.split(/\r?\n/).length > 100, 'Greasy Fork upload must remain readable and unminified');
const fields = [...header.matchAll(/^\/\/\s+@(\S+)\s+([^\r\n]+)\r?$/gm)].map(([, key, value]) => [key, value.trim()]);
const check = (field: string, expected: string[]) => assert.deepEqual(fields.filter(([key]) => key === field).map(([, value]) => value), expected, field);
check('version', [version]);
check('name', ['Twitter Ninja']);
check('description', [publication.en.description]);
check('match', ['*://x.com/*', '*://twitter.com/*']);
for (const [locale, { name, description }] of Object.entries(publication)) {
   assert.ok(name.trim() && name.length <= 100, `Invalid name for ${locale}`);
   assert.ok(description.trim() && description.length <= 500, `Invalid description for ${locale}`);
   check(`name:${locale}`, [name]);
   check(`description:${locale}`, [description]);
}
check('icon', [falconIcon]);
check('icon64', [falconIcon]);
check('tag', ['twitter', 'media', 'reading']);
check('namespace', ['http://tampermonkey.net/']);
check('grant', ['GM.getValue', 'GM.setValue', 'GM.xmlHttpRequest', 'GM.registerMenuCommand']);
check('connect', ['pbs.twimg.com', 'video.twimg.com']);
assert.doesNotMatch(script, /\bnew\s+(?:XMLHttpRequest|WebSocket|EventSource)\s*\(|\bsendBeacon\s*\(|\bwindow\.fetch\s*\(/i, 'Unexpected raw network transport');
assert.equal(script.match(/\bGM\.xmlHttpRequest\s*\(/g)?.length, 1, 'Only media downloads may use GM.xmlHttpRequest');
assert.doesNotMatch(script, /autoBlockEnabled|data-tn-autoblock|aiAutoEvaluate|aiEndpoint|aiBlockThreshold|tn-ai-connection|experiments[\\/]auto-block/i, 'Experimental automation in release');
assert.match(script, /store\.dispatch\(action\)/, 'X page actions must use the X page store');
assert.match(script, /pbs\.twimg\.com/);
assert.match(script, /video\.twimg\.com/);
assert.match(script, /anonymous:\s*(?:!0|true)/, 'External requests must not include X credentials');
check('require', runtimeDependencies.map(({ name, url, version }) => {
   const installed = JSON.parse(readFileSync(`projects/twitter-ninja/node_modules/${name}/package.json`, 'utf8')).version;
   assert.equal(installed, version, name);
   return url;
}));
assert.doesNotMatch(script, /node_modules[/\\](?:reaxes(?:-react|-utils)?|mobx)[/\\]/, 'Bundled external dependency');
check('contributionURL', process.env.TWITTER_NINJA_CONTRIBUTION_URL ? [process.env.TWITTER_NINJA_CONTRIBUTION_URL] : []);
assert.ok(!header.includes('127.0.0.1:12301') && !script.includes('webpack-dev-server-client-overlay'), 'Development artifact');
for (const row of [...Object.values(messages), ...Object.values(readme)]) {
   assert.equal(row.length, locales.length);
   for (const text of row) {
      assert.ok(text.trim());
      assert.deepEqual(text.match(/\{\w+\}/g)?.sort(), row[0].match(/\{\w+\}/g)?.sort());
   }
}
assert.equal(resolveLocale(['it', 'pt-PT']), 'pt-BR');
assert.equal(resolveLocale(['ja-JP', 'en-US']), 'ja');
assert.equal(resolveLocale(['it']), 'en');
const out = join(dist, 'publication');
mkdirSync(out, { recursive: true });
function readListing(locale: string) {
   const html = readFileSync(join(dist, '..', 'README.' + locale + '.html'), 'utf8');
   // Greasy Fork turns literal newlines into <br>, including between inline links.
   return html.replace(/<p>\s*<a [^>]+><img [\s\S]*?<\/p>/g, row => row.trim().replace(/\s*\r?\n\s*/g, ' '));
}
for (const locale of locales) {
   const legacyMarkdown = join(out, 'info.' + locale + '.md');
   if (existsSync(legacyMarkdown)) unlinkSync(legacyMarkdown);
   const listing = readListing(locale);
   assert.equal(listing, renderReadme(locale), `README source is stale for ${locale}`);
   assert.equal(listing.split(falconIcon).length, 2, `Expected one falcon in ${locale}`);
   writeFileSync(join(out, `info.${locale}.html`), listing);
   assert.ok(Buffer.byteLength(listing) > 4500, `Expected full README content for ${locale}`);
   assert.equal(listing.match(/<h3>/g)?.length, 5, `Expected matching sections for ${locale}`);
   assert.equal(listing.match(/<li>/g)?.length, 6, `Expected three installation steps and three privacy details for ${locale}`);
   assert.equal(listing.match(/<img /g)?.length, 5, 'Expected the falcon and four linked previews');
   assert.equal(listing.match(/\/preview-[^"]+\.jpg"/g)?.length, 4, 'Expected thumbnail URLs');
   const rows = [...listing.matchAll(/<p>\s*<a [^>]+><img [\s\S]*?<\/p>/g)].map(([row]) => row);
   assert.equal(rows.length, 2, 'Showcase must have two rows');
   for (const row of rows) {
      assert.equal(row.match(/<img /g)?.length, 2, 'Each showcase row must contain two previews');
      assert.equal(row.match(/width="520"/g)?.length, 2, 'Showcase previews must use the larger size');
   }
   const styles = [...listing.matchAll(/style="([^"]+)"/g)].map(([, value]) => value);
   assert.ok(styles.length >= 10, 'Expected restrained colors in listing details');
   for (const style of styles) {
      for (const declaration of style.split(';').filter(Boolean)) {
         const property = declaration.split(':', 1)[0].trim();
         assert.ok(['color', 'background-color', 'border'].includes(property), 'Greasy Fork removes an unsupported CSS property');
      }
   }
}
writeFileSync(join(out, 'twitter-ninja.user.js'), script);
const assets = join(out, 'showcase');
for (const set of ['zh-CN', 'en']) {
   const destination = join(assets, set);
   mkdirSync(destination, { recursive: true });
   for (const image of ['01-drawer.jpg', '02-gallery.jpg', '03-profile-actions.jpg', '04-settings.jpg']) {
      const source = join('projects/twitter-ninja/release/showcase', set);
      copyFileSync(join(source, image), join(destination, image));
      copyFileSync(join(source, 'preview-' + image), join(destination, 'preview-' + image));
   }
}
console.log(`Verified ${project.name} ${version}: ${Object.keys(publication).length} listings, ${locales.length} READMEs, ${Buffer.byteLength(script)} bytes`);
