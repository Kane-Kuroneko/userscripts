import type {} from 'webpack-dev-server';
import { locales, translate } from './i18n/catalog';
import project from './package.json';

const sponsor = process.env.TWITTER_NINJA_CONTRIBUTION_URL;
if (sponsor && (!/^https:\/\/[^\s]+$/.test(sponsor) || new URL(sponsor).username || new URL(sponsor).password)) {
   throw new Error('TWITTER_NINJA_CONTRIBUTION_URL must be a public HTTPS page');
}

const conf: Configuration = {
   entry : './projects/twitter-ninja/index.tsx' ,
   output : {
      path : path.join( process.cwd() , './projects/twitter-ninja/dist' ) ,
   } ,
   devServer : {
      port : 12301 ,
      hot: true,
      // 让 Tampermonkey 每次抓取 @require 都拿到最新构建，避免命中浏览器磁盘缓存
      headers : {
         'Cache-Control' : 'no-store, no-cache, must-revalidate' ,
      } ,
      client: {
         webSocketURL: {
            hostname: 'localhost',
            port: 12301,
            protocol: 'ws'
         }
      }
   } ,
   externals : [
      {
         'react' : 'React' ,
         'react-dom' : 'ReactDOM' ,
         'antd' : 'antd' ,
         'dayjs' : 'dayjs' ,
         'jsqr' : 'jsQR' ,
      }
   ] ,
   plugins : [
      // Suppress ResizeObserver loop errors
      ...(process.env.NODE_ENV === 'production' ? [] : [new webpack.BannerPlugin({
         banner: '/* suppress ResizeObserver loop errors - layer 1: intercept window.addEventListener */\n{const __a=window.addEventListener;window.addEventListener=function(t,l,o){if(t==="error"){const w=function(e){if(e instanceof ErrorEvent&&typeof e.message==="string"&&e.message.indexOf("ResizeObserver loop completed")!==-1){return}return l.call(this,e)};return __a.call(this,t,w,o)}return __a.call(this,t,l,o)}}\n/* suppress ResizeObserver loop errors - layer 2: hide overlay DOM */\n{var __s=document.createElement("style");__s.textContent="#webpack-dev-server-client-overlay{display:none!important}";document.documentElement.appendChild(__s)}\n',
         raw: true,
      })]),
      new UserscriptPlugin({
         i18n: Object.fromEntries(locales.map(locale => [locale, {
            name: translate(locale, 'name'), description: translate(locale, 'description'),
         }])),
         headers : {
            name : 'Twitter Ninja' ,
            version : process.env.SCRIPT_VERSION || project.version ,
            author : 'Kane' ,
            description : translate('en', 'description'),
            supportURL: 'https://github.com/Kane-Kuroneko/userscripts/issues',
            ...(sponsor ? { contributionURL: sponsor } : {}),
            namespace : 'http://tampermonkey.net/' ,
            icon : 'https://abs.twimg.com/responsive-web/client-web/icon-ios.77d25eba.png',
            license : 'MIT',
            'run-at' : 'document-start',
            match : [
               "*://x.com/*" ,
               "*://twitter.com/*" ,
            ] ,
            connect : [
               'x.com',
               'twitter.com',
               'api.x.com',
               '127.0.0.1',
            ],
            require : [
               ...(['react', 'react-dom'] as const).map(name => `https://unpkg.com/${name}@${project.dependencies[name]}/umd/${name}.production.min.js`),
            ],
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


import webpack from 'webpack';
import { UserscriptPlugin } from 'webpack-userscript';
import { Configuration } from 'webpack';
import path from 'node:path';
import process from 'node:process';

export default conf;
