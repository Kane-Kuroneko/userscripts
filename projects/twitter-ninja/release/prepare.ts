import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { locales, messages, resolveLocale, translate } from '../i18n/catalog';
import { publication, publicationText } from './publication-text';
import { renderReadme } from './readme-content';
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
check('connect', ['x.com', 'twitter.com', 'api.x.com', '127.0.0.1']);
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
for (const locale of locales) {
   check(`name:${locale}`, [publicationText(locale, 'name')]);
   check(`description:${locale}`, [publicationText(locale, 'description')]);
   const readme = readFileSync(join(dist, '..', `README.${locale}.html`), 'utf8');
   assert.equal(readme, renderReadme(locale, version), `README source is stale for ${locale}`);
   assert.ok(Buffer.byteLength(readme) > 5000, `Expected full README content for ${locale}`);
   assert.equal(readme.match(/<h3>/g)?.length, 6, `Expected matching sections for ${locale}`);
   assert.equal(readme.match(/<img /g)?.length, 5, `Expected the falcon and four linked previews for ${locale}`);
   writeFileSync(join(out, `info.${locale}.md`), readme);
   if (locale === 'zh-CN') writeFileSync(join(out, 'info.zh-CN.html'), readme);
}
writeFileSync(join(out, 'twitter-ninja.user.js'), script);
console.log(`Verified ${project.name} ${version}: ${locales.length} locales, ${Buffer.byteLength(script)} bytes`);
