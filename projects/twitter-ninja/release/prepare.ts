import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { locales, messages, resolveLocale, translate } from '../i18n/catalog';
import { publication, publicationText } from './publication-text';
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
check('icon', [falconIcon]);
check('icon64', [falconIcon]);
check('tag', ['twitter', 'media', 'reading']);
check('namespace', ['http://tampermonkey.net/']);
check('grant', ['GM.getValue', 'GM.setValue', 'GM.xmlHttpRequest', 'GM.download', 'GM.registerMenuCommand']);
check('connect', ['pbs.twimg.com', 'video.twimg.com']);
assert.doesNotMatch(script, /\/i\/api\/|api\.(?:x|twitter)\.com|searchSafety|safeSearch|searchSettings|fetchDataUsageSettings|updateDataUsageSettings|optInBlocking|\/settings\/search|\bapiClient\b|\.graphQL\b|\bqueryId\b|\bwithEndpoint\b|\bgetEndpoint\b|x-csrf-token|\bBearer\s|document\.cookie/i, 'Direct X transport in release');
assert.doesNotMatch(script, /\bfetch\s*\(|\.dispatch\s*\(|fetchInitial|fetchCursor|fetchOneIfNeeded|fetchOneByScreenNameIfNeeded|fetchTweetDetail|fetchSearchGraphQL|fetchManyIfNeeded|webpackChunk_twitter|conversation_id:|\.pushState\(|\.replaceState\(/, 'Ninja must leave navigation and account actions to X');
assert.equal(script.match(/\bGM\.xmlHttpRequest\s*\(/g)?.length, 1, 'Only the shared manual CDN transfer may issue a request');
assert.doesNotMatch(script, /\.click\s*\(|\.dispatchEvent\s*\(|new (?:Mouse|Pointer|Keyboard)Event\s*\(/, 'Synthetic input in release');
assert.match(script, /GM\.download\(/, 'Missing download manager handoff');
assert.doesNotMatch(script, /\bnew\s+(?:XMLHttpRequest|WebSocket|EventSource)\b|\.sendBeacon\s*\(/, 'Unexpected network transport');
check('require', runtimeDependencies.map(({ name, url, version }) => {
   const installed = JSON.parse(readFileSync(`projects/twitter-ninja/node_modules/${name}/package.json`, 'utf8')).version;
   assert.equal(installed, version, name);
   return url;
}));
assert.doesNotMatch(script, /node_modules[/\\](?:reaxes(?:-react|-utils)?|mobx)[/\\]/, 'Bundled external dependency');
check('contributionURL', process.env.TWITTER_NINJA_CONTRIBUTION_URL ? [process.env.TWITTER_NINJA_CONTRIBUTION_URL] : []);
assert.ok(!header.includes('127.0.0.1:12301') && !script.includes('webpack-dev-server-client-overlay'), 'Development artifact');
for (const row of Object.values({ ...messages, ...publication })) {
   assert.equal(row.length, locales.length);
   for (const text of row) {
      assert.ok(text.trim());
      assert.deepEqual(text.match(/\{\w+\}/g)?.sort(), row[0].match(/\{\w+\}/g)?.sort());
   }
}
assert.equal(resolveLocale(['it', 'pt-PT']), 'pt-BR');
assert.equal(resolveLocale(['ja-JP', 'en-US']), 'ja');
assert.equal(resolveLocale(['it']), 'en');
assert.equal(translate('en', 'openOnX'), 'Open on X');
const out = join(dist, 'publication');
mkdirSync(out, { recursive: true });
function readListing(locale: string) {
   const html = readFileSync(join(dist, '..', 'README.' + locale + '.html'), 'utf8');
   // Greasy Fork turns literal newlines into <br>, including between inline links.
   return html.replace(/<p>\s*<a [^>]+><img [\s\S]*?<\/p>/g, row => row.trim().replace(/\s*\r?\n\s*/g, ' '));
}
const chineseReadme = readListing('zh-CN');
const englishReadme = readListing('en');
writeFileSync(join(out, 'info.zh-CN.html'), chineseReadme);
writeFileSync(join(out, 'info.en.html'), englishReadme);
const showcaseRows = [...englishReadme.matchAll(/<p>\s*<a [^>]+><img [\s\S]*?<\/p>/g)].map(([row]) => row);
assert.equal(showcaseRows.length, 2, 'Expected two showcase rows');
const showcase = showcaseRows.join('\n\n');
for (const listing of [englishReadme, chineseReadme]) {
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
const headingIcon = '<img src="' + falconIcon + '" alt="" width="36" height="36" align="middle">';
for (const locale of locales) {
   check(`name:${locale}`, [publicationText(locale, 'name')]);
   check(`description:${locale}`, [publicationText(locale, 'description')]);
   const paragraphs = ['description', 'setup', 'privacy'] as const;
   const body = locale === 'zh-CN'
      ? chineseReadme
      : locale === 'en'
         ? englishReadme
         : [
            `## ${headingIcon} ${publicationText(locale, 'name')}`,
            ...paragraphs.map(key => publicationText(locale, key)),
            publicationText(locale, 'archive'),
            showcase,
         ].join('\n\n');
   assert.equal(body.split(falconIcon).length, 2, `Expected one falcon in ${locale}`);
   writeFileSync(join(out, `info.${locale}.md`), body);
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
console.log(`Verified ${project.name} ${version}: ${locales.length} locales, ${Buffer.byteLength(script)} bytes`);
