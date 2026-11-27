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
   // Bundle mobx/lodash instead of relying on extra @require globals so the
   // already-installed proxy script keeps working without reinstall.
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
      new webpack.BannerPlugin({
         banner: '/* suppress ResizeObserver loop errors - layer 1: intercept window.addEventListener */\n{const __a=window.addEventListener;window.addEventListener=function(t,l,o){if(t==="error"){const w=function(e){if(e instanceof ErrorEvent&&typeof e.message==="string"&&e.message.indexOf("ResizeObserver loop completed")!==-1){return}return l.call(this,e)};return __a.call(this,t,w,o)}return __a.call(this,t,l,o)}}\n/* suppress ResizeObserver loop errors - layer 2: hide overlay DOM */\n{var __s=document.createElement("style");__s.textContent="#webpack-dev-server-client-overlay{display:none!important}";document.documentElement.appendChild(__s)}\n',
         raw: true,
      }),
      new UserscriptPlugin({
         headers : {
            name : 'Twitter Ninja' ,
            version : process.env.SCRIPT_VERSION || '0.1.0' ,
            author : 'Kane' ,
            description : 'Advanced X/Twitter enhancement: AI-powered auto-block, follow status display, drawer view, signature display, hidden content toggle, and more' ,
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
            ],
            require : [
               'https://unpkg.com/react@18.2.0/umd/react.production.min.js' ,
               'https://unpkg.com/react-dom@18.2.0/umd/react-dom.production.min.js' ,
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
