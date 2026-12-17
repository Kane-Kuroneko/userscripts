import type {} from 'webpack-dev-server';
import { UserscriptPlugin } from 'webpack-userscript';
import { Headers, IsMultiValue, IsOptional, Main } from 'webpack-userscript/dist/features/validate-headers';
import { locales } from './i18n/catalog';
import { publicationText } from './release/publication-text';
import project from './package.json';
import { falconIcon } from './release/brand';
import { runtimeDependencies } from './release/runtime-dependencies';

const sponsor = process.env.TWITTER_NINJA_CONTRIBUTION_URL;
if (sponsor && (!/^https:\/\/[^\s]+$/.test(sponsor) || new URL(sponsor).username || new URL(sponsor).password)) {
   throw new Error('TWITTER_NINJA_CONTRIBUTION_URL must be a public HTTPS page');
}

export const replacePortListener = true;

// webpack-userscript's built-in header schema predates Tampermonkey's @tag.
class TwitterNinjaHeaders extends Headers {}
Main(IsOptional(), IsMultiValue())(TwitterNinjaHeaders.prototype, 'tag');

export const development: Configuration = {
   entry: ['./projects/twitter-ninja/dev/reload.ts', './projects/twitter-ninja/index.tsx'],
   output: { path: path.resolve('projects/twitter-ninja/build/dev') },
   plugins: [{ apply(compiler) {
      compiler.hooks.thisCompilation.tap('TwitterNinjaDevBuild', compilation => {
         compilation.hooks.processAssets.tap({ name: 'TwitterNinjaDevBuild', stage: webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT }, () => {
            if (!compilation.errors.length) compilation.emitAsset('tn-build.json', new webpack.sources.RawSource(JSON.stringify({ hash: compilation.hash })));
         });
      });
   } }],
};

const conf: Configuration = {
   entry: './projects/twitter-ninja/index.tsx',
   output : {
      path : path.join( process.cwd() , './projects/twitter-ninja/dist' ) ,
   } ,
   devServer : {
      port : 12301 ,
      hot: false,
      liveReload: false,
      // 让 Tampermonkey 每次抓取 @require 都拿到最新构建，避免命中浏览器磁盘缓存
      headers : {
         'Cache-Control' : 'no-store, no-cache, must-revalidate' ,
      } ,
      client: false,
      webSocketServer: false,
   } ,
   externals: Object.fromEntries(runtimeDependencies.map(({ name, global }) => [name, global])),
   plugins : [
      new UserscriptPlugin({
         headersClass: TwitterNinjaHeaders,
         i18n: Object.fromEntries(locales.map(locale => [locale, {
            name: publicationText(locale, 'name'), description: publicationText(locale, 'description'),
         }])),
         headers : {
            name : 'Twitter Ninja' ,
            version : process.env.SCRIPT_VERSION || project.version ,
            author : 'Kane' ,
            description : publicationText('en', 'description'),
            supportURL: 'https://github.com/Kane-Kuroneko/userscripts/issues',
            ...(sponsor ? { contributionURL: sponsor } : {}),
            namespace : 'http://tampermonkey.net/' ,
            icon: falconIcon,
            icon64: falconIcon,
            license : 'MIT',
            tag: ['twitter', 'media', 'reading'],
            'run-at' : 'document-start',
            match : [
               "*://x.com/*" ,
               "*://twitter.com/*" ,
            ] ,
            connect : [
               'x.com',
               'twitter.com',
               'api.x.com',
               'pbs.twimg.com',
               'video.twimg.com',
               '127.0.0.1',
            ],
            require: runtimeDependencies.map(asset => asset.url),
            grant: [
               'GM.getValue',
               'GM.setValue',
               'GM.xmlHttpRequest',
               'GM.registerMenuCommand',
            ],
         } ,
         proxyScript : {
            baseURL : 'http://127.0.0.1:12301' ,
            filename : '[basename].proxy.user.js' ,
         } ,
      })
   ]
};

if (process.env.NODE_ENV === 'production') {
   conf.optimization = {
      ...(conf.optimization ?? {}),
      // Greasy Fork must receive a readable bundle so users can inspect its source.
      minimize: process.env.GREASYFORK_UPLOAD !== 'true',
   };
}


import webpack from 'webpack';
import { Configuration } from 'webpack';
import path from 'node:path';
import process from 'node:process';

export default conf;
