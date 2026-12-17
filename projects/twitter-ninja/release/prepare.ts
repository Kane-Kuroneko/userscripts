import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { locales, messages, resolveLocale, translate } from '../i18n/catalog';
import { publication, publicationText } from './publication-text';
import project from '../package.json';
import { runtimeDependencies } from './runtime-dependencies';

const version = process.env.SCRIPT_VERSION || project.version;
assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
const dist = 'projects/twitter-ninja/dist';
const script = readFileSync(join(dist, 'main.user.js'), 'utf8');
const header = script.match(/^\/\/ ==UserScript==\r?\n([\s\S]*?)^\/\/ ==\/UserScript==/m)?.[1];
assert.ok(header && script.startsWith('// ==UserScript=='), 'Userscript header missing');
assert.ok(Buffer.byteLength(script) < 2_000_000, 'Greasy Fork size limit');
assert.ok(Buffer.byteLength(script) <= 256 * 1024, 'Uncompressed userscript exceeds the 256 KiB project budget');
const fields = [...header.matchAll(/^\/\/\s+@(\S+)\s+([^\r\n]+)\r?$/gm)].map(([, key, value]) => [key, value.trim()]);
const check = (field: string, expected: string[]) => assert.deepEqual(fields.filter(([key]) => key === field).map(([, value]) => value), expected, field);
check('version', [version]);
check('name', ['Twitter Ninja']);
check('namespace', ['http://tampermonkey.net/']);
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
assert.equal(translate('de', 'blockedCount', { n: 12 }), 'Blockierte Konten: 12');
const out = join(dist, 'publication');
mkdirSync(out, { recursive: true });
const chineseReadme = readFileSync(join(dist, '..', 'README.zh-CN.html'), 'utf8');
writeFileSync(join(out, 'info.zh-CN.html'), chineseReadme);
const showcaseLocale = (locale: string) => locale === 'zh-CN' ? 'zh-CN' : 'en';
const showcaseImageUrl = (locale: string, image: string) =>
   `https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/twitter-ninja-dist/showcase/${showcaseLocale(locale)}/${image}`;
for (const locale of locales) {
   check(`name:${locale}`, [publicationText(locale, 'name')]);
   check(`description:${locale}`, [publicationText(locale, 'description')]);
   const paragraphs = ['name', 'description', 'setup', 'privacy'] as const;
   const body = locale === 'zh-CN'
      ? chineseReadme
      : paragraphs.map((key, index) => `${index ? '' : '## '}${publicationText(locale, key)}`).join('\n\n')
         + '\n\n## Showcase · 功能展示\n\n'
            + `![Sidebar reading / 侧栏阅读](${showcaseImageUrl(locale, '01-drawer.jpg')})\n\n`
            + `![Media gallery / 媒体画廊](${showcaseImageUrl(locale, '02-gallery.jpg')})\n\n`
            + `![Follow status, profile bio and quick block / 关注状态、用户简介与一键拉黑](${showcaseImageUrl(locale, '03-profile-actions.jpg')})\n`;
   writeFileSync(join(out, `info.${locale}.md`), body);
}
writeFileSync(join(out, 'twitter-ninja.user.js'), script);
const showcase = join(out, 'showcase');
mkdirSync(showcase, { recursive: true });
for (const set of ['zh-CN', 'en']) {
   const destination = join(showcase, set);
   mkdirSync(destination, { recursive: true });
   for (const image of ['01-drawer.jpg', '02-gallery.jpg', '03-profile-actions.jpg']) {
      copyFileSync(join('projects/twitter-ninja/release/showcase', set, image), join(destination, image));
   }
}
console.log(`Verified ${project.name} ${version}: ${locales.length} locales, ${Buffer.byteLength(script)} bytes`);
