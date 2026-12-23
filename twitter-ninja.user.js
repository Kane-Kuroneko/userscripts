// ==UserScript==
// @name Twitter Ninja
// @name:de Twitter Ninja · Timeline-Helfer
// @name:en Twitter Ninja
// @name:es Twitter Ninja · Asistente de cronología
// @name:fr Twitter Ninja · Assistant de fil
// @name:ja Twitter Ninja · タイムライン補助
// @name:ko Twitter Ninja · 타임라인 도우미
// @name:pt-BR Twitter Ninja · Assistente de timeline
// @name:zh-CN Twitter Ninja · 时间线助手
// @description Read posts and replies in a side panel on X, see follow relationships and view profile bios in your timeline.
// @description:de Beiträge und Antworten auf X in der Seitenleiste lesen und Folgebeziehungen sowie Profilbeschreibungen direkt in der Timeline sehen.
// @description:en Read posts and replies in a side panel on X, see follow relationships and view profile bios in your timeline.
// @description:es Lee publicaciones y respuestas en un panel lateral de X y consulta las relaciones de seguimiento y las biografías.
// @description:fr Lisez les publications et les réponses dans un volet latéral sur X et consultez les liens d’abonnement et les biographies.
// @description:ja X のタイムラインで投稿と返信をサイドパネルに表示し、フォロー関係やプロフィールを確認できます。
// @description:ko X 타임라인에서 게시물과 답글을 사이드 패널로 읽고 팔로우 관계와 자기소개를 확인하세요.
// @description:pt-BR Leia posts e respostas no painel lateral do X e veja relações entre seguidores e biografias na timeline.
// @description:zh-CN 在 X 时间线侧栏阅读帖子和回复，查看关注关系与作者简介。
// @version 1.4.0
// @author Kane
// @supportURL https://github.com/Kane-Kuroneko/userscripts/issues
// @match *://x.com/*
// @match *://twitter.com/*
// @connect x.com
// @connect twitter.com
// @connect api.x.com
// @connect 127.0.0.1
// @grant GM.getValue
// @grant GM.setValue
// @grant GM.xmlHttpRequest
// @grant GM.registerMenuCommand
// @icon https://abs.twimg.com/responsive-web/client-web/icon-ios.77d25eba.png
// @license MIT
// @namespace http://tampermonkey.net/
// @require https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js
// @require https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js
// @require https://cdn.jsdelivr.net/npm/mobx@6.16.1/dist/mobx.umd.production.min.js
// @require https://cdn.jsdelivr.net/npm/reaxes-utils@2.2.1/umd/index.js
// @require https://cdn.jsdelivr.net/npm/reaxes@1.6.1/umd/index.js
// @require https://cdn.jsdelivr.net/npm/reaxes-react@0.2.1/umd/index.js
// @run-at document-start
// ==/UserScript==

/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ 69:
/***/ ((module, __webpack_exports__, __webpack_require__) => {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   A: () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(601);
/* harmony import */ var _node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(314);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__);
// Imports


var ___CSS_LOADER_EXPORT___ = _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default()((_node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default()));
// Module
___CSS_LOADER_EXPORT___.push([module.id, `.tn-drawer-layer{--tn-slide-start:100%;--tn-bg:#ffffff;--tn-fg:#0f1419;--tn-muted:#536471;--tn-border:#eff3f4;--tn-hover:rgba(15,20,25,0.06);--tn-accent:#1d9bf0;--tn-danger:#f4212e;--tn-hint:#f7f9f9;position:fixed;inset:0;z-index:100000;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif;color:var(--tn-fg)}.tn-drawer-layer[data-theme="dark"]{--tn-bg:#000000;--tn-fg:#e7e9ea;--tn-muted:#8b98a5;--tn-border:#2f3336;--tn-hover:rgba(231,233,234,0.08);--tn-hint:#16181c}#layers>#twitter-ninja-root .tn-drawer-layer{z-index:0}#layers>#twitter-ninja-root:has(.tn-drawer-layer) .tn-fab{visibility:hidden}.tn-item-tools{margin-inline-start:auto;display:inline-flex;flex:none;align-items:center}.tn-item-tools>*,.tn-block-cell{flex:0 0 32px}.tn-block-cell,.tn-graft-tools{display:inline-flex;align-items:center}.tn-graft-bio{min-width:0;align-self:stretch}.tn-item-tools button:disabled{cursor:default;opacity:.5}.tn-item-icon{display:inline-grid;place-items:center;width:32px;height:32px;color:var(--tn-muted);background:transparent;border:0;border-radius:50%;cursor:pointer}.tn-item-icon:hover{color:var(--tn-accent);background:var(--tn-hover)}.tn-quick-block:hover{color:var(--tn-danger)}.tn-item-icon.tn-quick-block[aria-pressed="true"]{color:var(--tn-danger, #f4212e);background:rgba(244,33,46,0.14)}.tn-item-icon.tn-quick-block[aria-pressed="true"]>svg{stroke:var(--tn-danger, #f4212e);stroke-width:2.6}.tn-quick-block:disabled{opacity:.5;cursor:default}.tn-timeline-block{display:inline-flex;align-items:center;--tn-muted:#71767b;--tn-hover:rgba(244,33,46,0.1);--tn-danger:#f4212e}.tn-more-host{position:relative;display:inline-grid;width:32px;height:32px;place-items:center}.tn-more-host>*{grid-area:1 / 1}.tn-more-host[data-ready="false"]>span{visibility:hidden}.tn-drawer-graft{position:relative}.tn-drawer-graft>.tn-item-tools{position:absolute;inset-block-start:4px;inset-inline-end:8px}.tn-drawer-mask{position:absolute;inset:0;background:rgba(0,0,0,0.45);animation:tn-fade-in .16s ease-out}#twitter-ninja-drawer{position:absolute;top:0;bottom:0;width:600px;max-width:100%;display:flex;flex-direction:column;background:var(--tn-bg);color:var(--tn-fg);box-shadow:0 0 24px rgba(0,0,0,0.2);animation:tn-slide-in 300ms cubic-bezier(.22, 1, .36, 1)}.tn-drawer-layer[data-position="right"] #twitter-ninja-drawer{right:0}.tn-drawer-layer[data-position="left"] #twitter-ninja-drawer{--tn-slide-start:-100%;left:0}.tn-drawer-header{flex:0 0 auto;display:flex;align-items:center;gap:12px;height:53px;padding:0 16px 0 8px;border-bottom:1px solid var(--tn-border);backdrop-filter:blur(12px)}.tn-drawer-title{flex:1 1 auto;font-size:18px;font-weight:800;line-height:24px}.tn-drawer-close{flex:0 0 auto;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:transparent;color:var(--tn-fg);cursor:pointer;transition:background .15s ease}.tn-drawer-close:hover{background:var(--tn-hover)}.tn-drawer-open{flex:0 0 auto;padding:7px 14px;border:1px solid var(--tn-border);border-radius:999px;color:var(--tn-fg);font-size:13px;font-weight:700;text-decoration:none;transition:background .15s ease}.tn-drawer-open:hover{background:var(--tn-hover)}.tn-drawer-content{flex:1 1 auto;min-height:0;overflow-y:scroll;scrollbar-gutter:stable;overscroll-behavior:contain}.tn-drawer-graft{border-bottom:1px solid var(--tn-border)}.tn-graft article,.tn-graft>article{cursor:default;color:inherit}.tn-graft>article[data-testid="tweet"]{background-color:transparent !important}.tn-graft article *,.tn-graft>article *{animation:none !important}.tn-graft [role="group"]:has([data-testid="reply"]){display:none !important}.tn-graft a[href\$="/analytics"]{display:none !important}.tn-focal{display:block;padding:12px 16px;border-bottom:1px solid var(--tn-border)}.tn-focal-head{min-height:40px;display:flex;align-items:flex-start;gap:10px}.tn-author-info{min-width:0;overflow:hidden;display:flex;flex-direction:column;flex:1 1 auto}.tn-author-line{display:flex;align-items:baseline;gap:5px;line-height:20px;white-space:nowrap}.tn-author-line>.tn-profile{overflow:hidden;text-overflow:ellipsis}.tn-avatar{width:40px;height:40px;flex:0 0 auto;border-radius:50%;object-fit:cover;background:var(--tn-border)}.tn-avatar-link{flex:none;align-self:flex-start;line-height:0;border-radius:50%}.tn-profile,.tn-quote-detail{color:inherit;text-decoration:none}.tn-profile:hover,.tn-profile:focus-visible{text-decoration:underline}.tn-name{font-size:15px;font-weight:700;color:var(--tn-fg);white-space:nowrap}.tn-handle{font-size:15px;color:var(--tn-muted);white-space:nowrap}.tn-time{font-size:15px;color:var(--tn-muted)}.tn-time::before{content:"·";margin-right:4px}.tn-text{margin-top:4px;font-size:15px;line-height:20px;white-space:pre-wrap;overflow-wrap:anywhere}.tn-text a{color:var(--tn-accent);text-decoration:none}.tn-text a:hover{text-decoration:underline}:is(.tn-focal-head, .tn-reply-head):has(.tn-signature)+.tn-text{margin-block-start:8px}.tn-quote{position:relative;box-sizing:border-box;display:grid;width:100%;gap:4px;margin-top:12px;padding:12px;border:1px solid var(--tn-border);border-radius:14px;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer}.tn-quote:hover{background:var(--tn-hover)}.tn-quote-author{display:flex;align-items:center;gap:6px}.tn-quote-author>a{position:relative;z-index:1}.tn-quote-detail::after{content:'';position:absolute;inset:0}.tn-quote-detail span{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;white-space:pre-wrap}.tn-media{display:grid;gap:4px;margin-top:12px;grid-template-columns:repeat(2, minmax(0, 1fr))}.tn-media[data-count="1"]{grid-template-columns:1fr}.tn-media img,.tn-media video{width:100%;max-height:510px;border-radius:16px;border:1px solid var(--tn-border);object-fit:cover;background:var(--tn-hint)}.tn-focal-footer{padding:2px 16px 10px;border-bottom:1px solid var(--tn-border)}.tn-actions{display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:8px;color:var(--tn-muted)}.tn-action{display:inline-flex;align-items:center;gap:2px;padding:0;border:0;background:transparent;color:inherit;font:inherit;font-size:13px;text-decoration:none;cursor:pointer}.tn-action:disabled{cursor:default}.tn-repost-anchor{position:relative;display:flex}.tn-repost-menu{position:absolute;inset-inline-start:0;top:100%;z-index:3;min-width:140px;padding:4px 0;border:1px solid var(--tn-border);border-radius:12px;background:var(--tn-bg);color:var(--tn-fg);box-shadow:0 4px 16px #80808055;overflow:hidden}.tn-repost-menu[data-placement="above"]{top:auto;bottom:100%}.tn-more-host .tn-more-pending{inset-inline:auto 0;width:max-content;max-width:min(240px, 75vw)}.tn-repost-menu [role="menuitem"]{display:block;box-sizing:border-box;width:100%;padding:10px 16px;background:transparent;color:inherit;border:0;font:inherit;font-weight:600;text-align:start;text-decoration:none;cursor:pointer}.tn-repost-menu [role="menuitem"]:is(:hover, :focus-visible){background:var(--tn-hover)}.tn-action-ring{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;transition:background .15s ease,color .15s ease}.tn-action:hover .tn-action-ring{background:rgba(29,155,240,0.12);color:var(--tn-accent)}.tn-action[data-tone="retweet"]:hover .tn-action-ring{background:rgba(0,186,124,0.12);color:#00ba7c}.tn-action[data-tone="retweet"][data-active="true"]{color:#00ba7c}.tn-action[data-tone="like"]:hover .tn-action-ring{background:rgba(249,24,128,0.12);color:#f91880}.tn-action[data-tone="like"][data-active="true"]{color:#f91880}.tn-action[data-tone="like"][data-active="true"] .tn-action-ring svg{transform:scale(1.06)}.tn-action[data-tone="bookmark"]:hover .tn-action-ring{background:rgba(29,155,240,0.12);color:var(--tn-accent)}.tn-action[data-tone="bookmark"][data-active="true"]{color:var(--tn-accent)}.tn-actions{--tn-action-size:1.5rem}.tn-actions[data-compact="true"]{--tn-action-size:1.25rem}.tn-action-ring>svg{width:var(--tn-action-size);height:var(--tn-action-size);flex:none}.tn-drawer-layer[data-open="false"] #twitter-ninja-drawer{pointer-events:none}.tn-action-static{cursor:default}.tn-action-static:hover .tn-action-ring{background:transparent;color:inherit}.tn-action-count{min-width:1ch;font-variant-numeric:tabular-nums}.tn-like-count{display:inline-grid;white-space:nowrap;text-align:start}.tn-like-count>span{grid-area:1 / 1}.tn-count-reserve{visibility:hidden}.tn-composer{display:flex;gap:10px;margin-top:10px;padding-top:12px;border-top:1px solid var(--tn-border)}.tn-avatar-sm{width:32px;height:32px}.tn-composer-main{flex:1 1 auto;min-width:0}.tn-composer-input{width:100%;min-height:56px;padding:0;border:0;outline:0;resize:vertical;background:transparent;color:var(--tn-fg);font:inherit;font-size:15px;line-height:20px}.tn-composer-input::placeholder{color:var(--tn-muted)}.tn-composer-bar{display:flex;align-items:center;justify-content:space-between;margin-top:6px}.tn-composer-count{font-size:12px;color:var(--tn-muted)}.tn-composer-count[data-low="true"]{color:var(--tn-danger)}.tn-composer-buttons{display:flex;align-items:center;gap:8px}.tn-btn-ghost,.tn-btn-primary{padding:7px 14px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer}.tn-btn-ghost{border:1px solid var(--tn-border);background:transparent;color:var(--tn-fg)}.tn-btn-primary{border:0;background:var(--tn-accent);color:#ffffff}.tn-btn-primary:disabled{opacity:.5;cursor:default}.tn-replies{border-top:1px solid var(--tn-border);padding-bottom:48px}.tn-replies-title{display:flex;align-items:center;gap:8px;padding:12px 16px;font-size:17px;font-weight:800;border-bottom:1px solid var(--tn-border)}.tn-replies-count{padding:0 8px;height:18px;display:inline-flex;align-items:center;border-radius:999px;background:var(--tn-hint);color:var(--tn-muted);font-size:11px;font-weight:700}.tn-replies-state{display:flex;align-items:center;gap:10px;padding:20px 16px;color:var(--tn-muted);font-size:14px}.tn-replies-error{color:var(--tn-danger);justify-content:space-between}.tn-replies-error button{padding:6px 14px;border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;font-size:13px;font-weight:700;cursor:pointer}.tn-spinner{width:14px;height:14px;border-radius:50%;border:2px solid rgba(29,155,240,0.25);border-top-color:var(--tn-accent);animation:tn-spin .7s linear infinite}.tn-reply{cursor:pointer;display:flex;gap:10px;padding:12px 16px;border-bottom:1px solid var(--tn-border)}.tn-reply:hover{background-color:var(--tn-hover)}.tn-hover-card{position:fixed;z-index:2;box-sizing:border-box;width:300px;max-height:calc(100vh - 16px);overflow:auto;padding:16px;border:1px solid var(--tn-border);border-radius:16px;background:var(--tn-bg);color:var(--tn-fg);box-shadow:0 2px 12px rgba(100,115,125,0.38);font-size:15px;line-height:20px;overflow-wrap:anywhere}.tn-hover-card a{color:inherit;text-decoration:none}.tn-hover-card a:hover{text-decoration:underline}.tn-hover-bio a,.tn-hover-card .tn-summary-link{color:var(--tn-accent)}.tn-hover-card .tn-summary-link{display:block;margin-top:10px;font-weight:600}.tn-drawer-graft [data-testid="tweet-text-show-more-link"]{cursor:pointer}.tn-hover-card .tn-avatar{width:64px;height:64px}.tn-hover-top{display:flex;align-items:flex-start;justify-content:space-between}.tn-hover-top button{border:1px solid var(--tn-fg);border-radius:999px;background:var(--tn-fg);color:var(--tn-bg);padding:7px 16px;font-weight:700;cursor:pointer}.tn-hover-top button[data-following="true"]{color:var(--tn-fg);background:transparent;border-color:var(--tn-muted)}.tn-hover-name{display:block;font-size:17px;font-weight:700}.tn-hover-name span{color:var(--tn-accent)}.tn-hover-card .tn-handle,.tn-hover-stats{color:var(--tn-muted)}.tn-hover-card small{margin-left:6px}.tn-hover-bio{white-space:pre-wrap;margin-top:10px}.tn-hover-stats{display:flex;flex-wrap:wrap;gap:12px;margin-top:12px}.tn-hover-stats b{color:var(--tn-fg)}.tn-hover-card .tn-known-followers{display:flex;align-items:center;column-gap:12px;margin-top:12px;color:var(--tn-muted);font-size:13px;line-height:16px}.tn-known-avatars{display:inline-flex;flex:none}.tn-known-avatars:empty{display:none}.tn-known-avatars img{box-sizing:content-box;width:22px;height:22px;border:1px solid var(--tn-bg);border-radius:50%;object-fit:cover}.tn-known-avatars img+img{margin-inline-start:-12px}.tn-reply[data-depth="1"]{padding-left:52px}.tn-reply-body{min-width:0;flex:1 1 auto}.tn-reply-head{display:flex;align-items:flex-start;gap:5px;overflow:hidden;line-height:20px}.tn-reply-head .tn-name{overflow:hidden;text-overflow:ellipsis}.tn-reply-meta{margin-top:8px;font-size:13px;color:var(--tn-muted)}.tn-load-more{display:block;margin:12px 16px;padding:10px 16px;width:calc(100% - 32px);border:1px solid var(--tn-border);border-radius:999px;background:transparent;color:var(--tn-accent);font-size:14px;font-weight:700;cursor:pointer}.tn-load-more:hover{background:var(--tn-hover)}@keyframes tn-spin{to{transform:rotate(360deg)}}@keyframes tn-fade-in{from{opacity:0}}@keyframes tn-slide-in{from{transform:translateX(var(--tn-slide-start))}to{transform:translateX(0)}}`, ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ 505:
/***/ ((module, __webpack_exports__, __webpack_require__) => {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   A: () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(601);
/* harmony import */ var _node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(314);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__);
// Imports


var ___CSS_LOADER_EXPORT___ = _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default()((_node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default()));
// Module
___CSS_LOADER_EXPORT___.push([module.id, `.tn-fab{position:fixed;left:20px;bottom:20px;z-index:99998;width:48px;height:48px;display:inline-flex;align-items:center;justify-content:center;border:1px solid rgba(0,0,0,0.08);border-radius:50%;background:#ffffff;box-shadow:0 4px 16px rgba(0,0,0,0.18);font-size:22px;line-height:1;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.tn-fab:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,0.22)}.tn-panel-layer{--tn-panel-bg:#ffffff;--tn-panel-fg:#0f1419;--tn-panel-muted:#536471;--tn-panel-border:#d8e2e9;--tn-panel-surface:#f4f7f9;--tn-panel-ink:#075e87;--tn-panel-hover:rgba(15,20,25,0.05);--tn-panel-accent:#1d9bf0;position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif;color:var(--tn-panel-fg)}.tn-panel-mask{touch-action:none}.tn-ai-connection{display:grid;gap:8px;margin:0 12px 8px;font-size:13px}.tn-ai-connection label{display:grid;gap:4px}.tn-ai-connection input{min-width:0;color:inherit;background:transparent;padding:6px;border:1px solid var(--tn-panel-muted);border-radius:4px}.tn-ai-connection .tn-segment{padding:0}.tn-ai-connection button:disabled{opacity:.5;cursor:default}.tn-ai-connection output{overflow-wrap:anywhere}.tn-ai-connection output:empty{display:none}.tn-language-row{justify-content:space-between;flex-wrap:wrap}.tn-language{position:relative;width:min(100%, 15rem)}.tn-language::after{content:'⌄';position:absolute;inset:7px 12px auto auto;pointer-events:none}.tn-language input,.tn-language ul{box-sizing:border-box;width:100%;color:inherit;border:1px solid var(--tn-panel-border);border-radius:9px;background:var(--tn-panel-bg)}.tn-language input{padding:9px 29px 9px 12px;font:inherit;font-size:13px;cursor:pointer;text-overflow:ellipsis}.tn-language ul{position:absolute;z-index:2;margin:4px 0 0;padding:4px;max-height:13rem;overflow-y:auto;overscroll-behavior:contain;list-style:none;box-shadow:0 8px 20px #0002}.tn-language button{width:100%;border:0;background:transparent;color:inherit;text-align:start;padding:8px;font-size:13px;border-radius:5px;cursor:pointer}.tn-language button:hover,.tn-language button[data-highlighted='true']{background:var(--tn-panel-hover)}.tn-language button[aria-selected='true']{color:var(--tn-panel-ink);font-weight:700}.tn-panel-layer[data-theme="dark"]{--tn-panel-bg:#000000;--tn-panel-fg:#e7e9ea;--tn-panel-muted:#8b98a5;--tn-panel-border:#2f3336;--tn-panel-surface:#10161b;--tn-panel-ink:#72cafd;--tn-panel-hover:rgba(231,233,234,0.08)}.tn-panel-mask{position:absolute;inset:0;background:rgba(0,0,0,0.45);animation:tn-settings-fade .16s ease-out}.tn-panel{position:relative;width:880px;max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;background:var(--tn-panel-surface);border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,0.35);overflow:hidden;animation:tn-settings-enter .2s ease-out}@keyframes tn-settings-fade{from{opacity:0}to{opacity:1}}@keyframes tn-settings-enter{from{opacity:0;transform:translateY(10px) scale(.99)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.tn-panel,.tn-panel-mask{animation:none}}.tn-panel-header{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;padding:20px clamp(16px, 3vw, 30px);background:var(--tn-panel-bg);border-bottom:1px solid var(--tn-panel-border)}.tn-panel-header h2{margin:0;font-size:26px;font-weight:800}.tn-panel-brand{color:var(--tn-panel-muted);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.13em}.tn-panel-notice{margin:6px 0 0;color:var(--tn-panel-ink);font-size:13px;font-weight:650}.tn-panel-notice::before{content:'';display:inline-block;width:7px;height:7px;margin-inline-end:7px;border-radius:50%;background:currentColor}.tn-panel-close{width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:15px;cursor:pointer}.tn-panel-close:hover{background:var(--tn-panel-hover)}.tn-panel-body{overscroll-behavior:contain;min-height:0;padding:clamp(10px, 2vw, 22px);display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:14px;overflow-y:auto}.tn-panel-card{min-width:0;padding:8px 8px 16px;border:1px solid var(--tn-panel-border);border-radius:14px;background:var(--tn-panel-bg)}.tn-ai-connection input[aria-invalid='true']{border-color:#cd4d50}.tn-panel :focus-visible{outline:2px solid var(--tn-panel-accent);outline-offset:2px}@media (max-width:660px){.tn-panel-body{grid-template-columns:minmax(0, 1fr)}}.tn-panel-group{margin:14px 8px 6px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tn-panel-muted)}.tn-setting-row{box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border:0;border-radius:12px;background:transparent;color:inherit;text-align:left;cursor:pointer}.tn-setting-row:hover{background:var(--tn-panel-hover)}.tn-setting-copy{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}.tn-setting-label{font-size:14px;font-weight:600}.tn-setting-hint{font-size:12px;color:var(--tn-panel-muted);line-height:16px}.tn-switch{position:relative;flex:0 0 auto;width:38px;height:22px;border-radius:999px;background:rgba(120,130,140,0.45);transition:background .18s ease}.tn-switch[data-on="true"]{background:var(--tn-panel-accent)}.tn-switch-knob{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#ffffff;transition:transform .18s ease}.tn-switch[data-on="true"] .tn-switch-knob{transform:translateX(16px)}.tn-segment{display:flex;gap:8px;padding:0 8px}.tn-segment button{flex:1 1 0;padding:8px 12px;border:1px solid var(--tn-panel-border);border-radius:999px;background:transparent;color:inherit;font-size:13px;font-weight:600;cursor:pointer}.tn-segment button[data-active="true"]{border-color:var(--tn-panel-accent);background:rgba(29,155,240,0.12);color:var(--tn-panel-accent)}.tn-panel-stat{margin:18px 8px 0;padding-top:14px;border-top:1px solid var(--tn-panel-border);font-size:13px;color:var(--tn-panel-muted)}.tn-setting-row:disabled{opacity:.55;cursor:not-allowed}.tn-filter-info{display:flex;align-items:baseline;gap:6px;margin:0 12px 8px;font-size:12px;color:var(--tn-panel-muted)}.tn-filter-info a,.tn-filter-info button{color:var(--tn-panel-ink)}.tn-filter-info button{font:inherit;background:none;border:0;text-decoration:underline;cursor:pointer}`, ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ 51:
/***/ ((module, __webpack_exports__, __webpack_require__) => {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   A: () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(601);
/* harmony import */ var _node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(314);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__);
// Imports


var ___CSS_LOADER_EXPORT___ = _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default()((_node_modules_css_loader_dist_runtime_noSourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default()));
// Module
___CSS_LOADER_EXPORT___.push([module.id, `.tn-badge{display:inline-flex;align-self:center;flex:0 0 auto;align-items:center;gap:3px;height:16px;margin-left:5px;padding:0 6px;border:1px solid transparent;border-radius:4px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:10.5px;font-weight:700;line-height:16px;letter-spacing:.01em;white-space:nowrap;vertical-align:baseline;user-select:none;pointer-events:none}.tn-badge-dot{width:4px;height:4px;border-radius:50%;background:currentColor}.tn-badge[data-kind="following"]{background:rgba(29,155,240,0.12);border-color:rgba(29,155,240,0.35);color:#1d9bf0}.tn-badge[data-kind="mutual"]{background:rgba(0,186,124,0.12);border-color:rgba(0,186,124,0.35);color:#00a878}.tn-badge[data-kind="follows-you"]{background:rgba(120,86,255,0.12);border-color:rgba(120,86,255,0.35);color:#7856ff}.tn-badge[data-kind="blocked"],.tn-badge[data-kind="blocked-by"]{background:rgba(244,33,46,0.12);border-color:rgba(244,33,46,0.35);color:#f4212e}.tn-signature{margin-top:1px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:13px;line-height:16px;color:#71767b;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;user-select:text}article[data-testid="tweet"] .tn-signature{margin-block-end:8px}.tn-reveal{display:inline-flex;align-items:center;margin-top:8px;padding:6px 14px;border:1px solid #cfd9de;border-radius:999px;background:transparent;color:inherit;font-size:13px;font-weight:600;cursor:pointer}.tn-toast{position:fixed;right:20px;bottom:20px;z-index:100002;display:flex;flex-direction:column;gap:4px;max-width:320px;padding:14px 18px;border-radius:12px;background:#0f1419;color:#ffffff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:13px;box-shadow:0 8px 28px rgba(0,0,0,0.35);animation:tn-toast-in .2s ease-out}.tn-toast-stack{position:fixed;right:20px;bottom:20px;z-index:100002;display:flex;flex-direction:column;align-items:flex-end;gap:8px}.tn-toast-stack .tn-toast{position:static;right:auto;bottom:auto}.tn-toast strong{font-size:14px;font-weight:700}.tn-toast span{opacity:.75;line-height:18px}@keyframes tn-toast-in{from{transform:translateY(8px);opacity:0}}@media (prefers-color-scheme:dark){.tn-signature{color:#8b98a5}}html:root{scrollbar-gutter:stable}html:has(#twitter-ninja-root :is(.tn-drawer-layer, .tn-panel-layer)),body:has(#twitter-ninja-root .tn-panel-layer){overflow:hidden !important;overscroll-behavior:none}.tn-reply-page{display:block;margin:0 auto;padding:10px;background:transparent;border:0;color:#1d9bf0;cursor:pointer}.tn-discover{display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 16px;border:0;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}.tn-discover::after{content:'';width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}.tn-discover[aria-expanded='true']::after{transform:rotate(225deg)}`, ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ 314:
/***/ ((module) => {



/*
  MIT License http://www.opensource.org/licenses/mit-license.php
  Author Tobias Koppers @sokra
*/
module.exports = function (cssWithMappingToString) {
  var list = [];

  // return the list of modules as css string
  list.toString = function toString() {
    return this.map(function (item) {
      var content = "";
      var needLayer = typeof item[5] !== "undefined";
      if (item[4]) {
        content += "@supports (".concat(item[4], ") {");
      }
      if (item[2]) {
        content += "@media ".concat(item[2], " {");
      }
      if (needLayer) {
        content += "@layer".concat(item[5].length > 0 ? " ".concat(item[5]) : "", " {");
      }
      content += cssWithMappingToString(item);
      if (needLayer) {
        content += "}";
      }
      if (item[2]) {
        content += "}";
      }
      if (item[4]) {
        content += "}";
      }
      return content;
    }).join("");
  };

  // import a list of modules into the list
  list.i = function i(modules, media, dedupe, supports, layer) {
    if (typeof modules === "string") {
      modules = [[null, modules, undefined]];
    }
    var alreadyImportedModules = {};
    if (dedupe) {
      for (var k = 0; k < this.length; k++) {
        var id = this[k][0];
        if (id != null) {
          alreadyImportedModules[id] = true;
        }
      }
    }
    for (var _k = 0; _k < modules.length; _k++) {
      var item = [].concat(modules[_k]);
      if (dedupe && alreadyImportedModules[item[0]]) {
        continue;
      }
      if (typeof layer !== "undefined") {
        if (typeof item[5] === "undefined") {
          item[5] = layer;
        } else {
          item[1] = "@layer".concat(item[5].length > 0 ? " ".concat(item[5]) : "", " {").concat(item[1], "}");
          item[5] = layer;
        }
      }
      if (media) {
        if (!item[2]) {
          item[2] = media;
        } else {
          item[1] = "@media ".concat(item[2], " {").concat(item[1], "}");
          item[2] = media;
        }
      }
      if (supports) {
        if (!item[4]) {
          item[4] = "".concat(supports);
        } else {
          item[1] = "@supports (".concat(item[4], ") {").concat(item[1], "}");
          item[4] = supports;
        }
      }
      list.push(item);
    }
  };
  return list;
};

/***/ }),

/***/ 601:
/***/ ((module) => {



module.exports = function (i) {
  return i[1];
};

/***/ }),

/***/ 72:
/***/ ((module) => {



var stylesInDOM = [];
function getIndexByIdentifier(identifier) {
  var result = -1;
  for (var i = 0; i < stylesInDOM.length; i++) {
    if (stylesInDOM[i].identifier === identifier) {
      result = i;
      break;
    }
  }
  return result;
}
function modulesToDom(list, options) {
  var idCountMap = {};
  var identifiers = [];
  for (var i = 0; i < list.length; i++) {
    var item = list[i];
    var id = options.base ? item[0] + options.base : item[0];
    var count = idCountMap[id] || 0;
    var identifier = "".concat(id, " ").concat(count);
    idCountMap[id] = count + 1;
    var indexByIdentifier = getIndexByIdentifier(identifier);
    var obj = {
      css: item[1],
      media: item[2],
      sourceMap: item[3],
      supports: item[4],
      layer: item[5]
    };
    if (indexByIdentifier !== -1) {
      stylesInDOM[indexByIdentifier].references++;
      stylesInDOM[indexByIdentifier].updater(obj);
    } else {
      var updater = addElementStyle(obj, options);
      options.byIndex = i;
      stylesInDOM.splice(i, 0, {
        identifier: identifier,
        updater: updater,
        references: 1
      });
    }
    identifiers.push(identifier);
  }
  return identifiers;
}
function addElementStyle(obj, options) {
  var api = options.domAPI(options);
  api.update(obj);
  var updater = function updater(newObj) {
    if (newObj) {
      if (newObj.css === obj.css && newObj.media === obj.media && newObj.sourceMap === obj.sourceMap && newObj.supports === obj.supports && newObj.layer === obj.layer) {
        return;
      }
      api.update(obj = newObj);
    } else {
      api.remove();
    }
  };
  return updater;
}
module.exports = function (list, options) {
  options = options || {};
  list = list || [];
  var lastIdentifiers = modulesToDom(list, options);
  return function update(newList) {
    newList = newList || [];
    for (var i = 0; i < lastIdentifiers.length; i++) {
      var identifier = lastIdentifiers[i];
      var index = getIndexByIdentifier(identifier);
      stylesInDOM[index].references--;
    }
    var newLastIdentifiers = modulesToDom(newList, options);
    for (var _i = 0; _i < lastIdentifiers.length; _i++) {
      var _identifier = lastIdentifiers[_i];
      var _index = getIndexByIdentifier(_identifier);
      if (stylesInDOM[_index].references === 0) {
        stylesInDOM[_index].updater();
        stylesInDOM.splice(_index, 1);
      }
    }
    lastIdentifiers = newLastIdentifiers;
  };
};

/***/ }),

/***/ 659:
/***/ ((module) => {



var memo = {};

/* istanbul ignore next  */
function getTarget(target) {
  if (typeof memo[target] === "undefined") {
    var styleTarget = document.querySelector(target);

    // Special case to return head of iframe instead of iframe itself
    if (window.HTMLIFrameElement && styleTarget instanceof window.HTMLIFrameElement) {
      try {
        // This will throw an exception if access to iframe is blocked
        // due to cross-origin restrictions
        styleTarget = styleTarget.contentDocument.head;
      } catch (e) {
        // istanbul ignore next
        styleTarget = null;
      }
    }
    memo[target] = styleTarget;
  }
  return memo[target];
}

/* istanbul ignore next  */
function insertBySelector(insert, style) {
  var target = getTarget(insert);
  if (!target) {
    throw new Error("Couldn't find a style target. This probably means that the value for the 'insert' parameter is invalid.");
  }
  target.appendChild(style);
}
module.exports = insertBySelector;

/***/ }),

/***/ 540:
/***/ ((module) => {



/* istanbul ignore next  */
function insertStyleElement(options) {
  var element = document.createElement("style");
  options.setAttributes(element, options.attributes);
  options.insert(element, options.options);
  return element;
}
module.exports = insertStyleElement;

/***/ }),

/***/ 56:
/***/ ((module, __unused_webpack_exports, __webpack_require__) => {



/* istanbul ignore next  */
function setAttributesWithoutAttributes(styleElement) {
  var nonce =  true ? __webpack_require__.nc : 0;
  if (nonce) {
    styleElement.setAttribute("nonce", nonce);
  }
}
module.exports = setAttributesWithoutAttributes;

/***/ }),

/***/ 825:
/***/ ((module) => {



/* istanbul ignore next  */
function apply(styleElement, options, obj) {
  var css = "";
  if (obj.supports) {
    css += "@supports (".concat(obj.supports, ") {");
  }
  if (obj.media) {
    css += "@media ".concat(obj.media, " {");
  }
  var needLayer = typeof obj.layer !== "undefined";
  if (needLayer) {
    css += "@layer".concat(obj.layer.length > 0 ? " ".concat(obj.layer) : "", " {");
  }
  css += obj.css;
  if (needLayer) {
    css += "}";
  }
  if (obj.media) {
    css += "}";
  }
  if (obj.supports) {
    css += "}";
  }
  var sourceMap = obj.sourceMap;
  if (sourceMap && typeof btoa !== "undefined") {
    css += "\n/*# sourceMappingURL=data:application/json;base64,".concat(btoa(unescape(encodeURIComponent(JSON.stringify(sourceMap)))), " */");
  }

  // For old IE
  /* istanbul ignore if  */
  options.styleTagTransform(css, styleElement, options.options);
}
function removeStyleElement(styleElement) {
  // istanbul ignore if
  if (styleElement.parentNode === null) {
    return false;
  }
  styleElement.parentNode.removeChild(styleElement);
}

/* istanbul ignore next  */
function domAPI(options) {
  if (typeof document === "undefined") {
    return {
      update: function update() {},
      remove: function remove() {}
    };
  }
  var styleElement = options.insertStyleElement(options);
  return {
    update: function update(obj) {
      apply(styleElement, options, obj);
    },
    remove: function remove() {
      removeStyleElement(styleElement);
    }
  };
}
module.exports = domAPI;

/***/ }),

/***/ 113:
/***/ ((module) => {



/* istanbul ignore next  */
function styleTagTransform(css, styleElement) {
  if (styleElement.styleSheet) {
    styleElement.styleSheet.cssText = css;
  } else {
    while (styleElement.firstChild) {
      styleElement.removeChild(styleElement.firstChild);
    }
    styleElement.appendChild(document.createTextNode(css));
  }
}
module.exports = styleTagTransform;

/***/ }),

/***/ 962:
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {

var __webpack_unused_export__;


var m = __webpack_require__(206);
if (true) {
  exports.H = m.createRoot;
  __webpack_unused_export__ = m.hydrateRoot;
} else { var i; }


/***/ }),

/***/ 924:
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {

var __webpack_unused_export__;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var f=__webpack_require__(594),k=Symbol.for("react.element"),l=Symbol.for("react.fragment"),m=Object.prototype.hasOwnProperty,n=f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,p={key:!0,ref:!0,__self:!0,__source:!0};
function q(c,a,g){var b,d={},e=null,h=null;void 0!==g&&(e=""+g);void 0!==a.key&&(e=""+a.key);void 0!==a.ref&&(h=a.ref);for(b in a)m.call(a,b)&&!p.hasOwnProperty(b)&&(d[b]=a[b]);if(c&&c.defaultProps)for(b in a=c.defaultProps,a)void 0===d[b]&&(d[b]=a[b]);return{$$typeof:k,type:c,key:e,ref:h,props:d,_owner:n.current}}__webpack_unused_export__=l;exports.jsx=q;exports.jsxs=q;


/***/ }),

/***/ 728:
/***/ ((module, __unused_webpack_exports, __webpack_require__) => {



if (true) {
  module.exports = __webpack_require__(924);
} else {}


/***/ }),

/***/ 594:
/***/ ((module) => {

module.exports = React;

/***/ }),

/***/ 206:
/***/ ((module) => {

module.exports = ReactDOM;

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			id: moduleId,
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/nonce */
/******/ 	(() => {
/******/ 		__webpack_require__.nc = undefined;
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};

// EXTERNAL MODULE: external "React"
var external_React_ = __webpack_require__(594);
var external_React_default = /*#__PURE__*/__webpack_require__.n(external_React_);
// EXTERNAL MODULE: ./projects/twitter-ninja/node_modules/react-dom/client.js
var client = __webpack_require__(962);
;// ./projects/twitter-ninja/i18n/catalog.ts
const locales = ['en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR'];
const messages = {
  collapseDiscover: ['Collapse Discover more', '默认收起「发现更多」', '「さらに見つける」を折りたたむ', '더 찾아보기 접기', 'Contraer «Descubrir más»', 'Replier «Découvrir plus»', '„Mehr entdecken“ einklappen', 'Recolher «Descubra mais»'],
  searchFilterHint: ['Requires “Remove blocked and muted accounts” off in X search settings.', '需在 X 搜索设置中关闭「移除已屏蔽和静音的账号」。', 'X の検索設定でブロック・ミュートしたアカウントの除外をオフにしてください。', 'X 검색 설정에서 차단·뮤트 계정 제외를 꺼야 합니다.', 'Desactiva la exclusión de cuentas bloqueadas y silenciadas en la búsqueda de X.', 'Désactivez l’exclusion des comptes bloqués et masqués dans la recherche X.', 'In der X-Suche blockierte und stummgeschaltete Konten nicht ausschließen.', 'Desative a exclusão de contas bloqueadas e silenciadas na busca do X.'],
  disableFilter: ['Turn off X filter', '关闭 X 账号搜索过滤', 'X の検索フィルターをオフ', 'X 검색 필터 끄기', 'Desactivar filtro de X', 'Désactiver le filtre X', 'X-Filter ausschalten', 'Desativar filtro do X'],
  showBlockedMutedReplies: ['Show replies from blocked or muted accounts', '显示已拉黑或静音账号的回复', 'ブロック・ミュート中のアカウントの返信を表示', '차단하거나 뮤트한 계정의 답글 표시', 'Mostrar respuestas de cuentas bloqueadas o silenciadas', 'Afficher les réponses des comptes bloqués ou masqués', 'Antworten blockierter oder stummgeschalteter Konten anzeigen', 'Mostrar respostas de contas bloqueadas ou silenciadas'],
  blockedMutedRepliesHint: ['Show available replies in the drawer and below the original post on X.', '在抽屉评论区和 X 详情页的原帖下方显示已返回的回复。', 'X が返した返信をパネルと元の投稿の下に表示します。', 'X가 반환한 답글을 패널과 원래 게시물 아래에 표시합니다.', 'Muestra las respuestas disponibles en el panel y debajo de la publicación original en X.', 'Affiche les réponses disponibles dans le volet et sous le post original sur X.', 'Zeigt verfügbare Antworten in der Seitenleiste und unter dem Originalbeitrag auf X.', 'Exibe as respostas disponíveis no painel e abaixo do post original no X.'],
  filteredReplies: ['Replies from blocked or muted accounts are hidden.', '已隐藏来自你拉黑或静音账号的回复。', 'ブロック・ミュート中のアカウントの返信は非表示です。', '차단하거나 뮤트한 계정의 답글이 숨겨졌습니다.', 'Las respuestas de cuentas bloqueadas o silenciadas están ocultas.', 'Les réponses des comptes bloqués ou masqués sont masquées.', 'Antworten blockierter oder stummgeschalteter Konten sind ausgeblendet.', 'Respostas de contas bloqueadas ou silenciadas estão ocultas.'],
  loadingPostActions: ['Loading post actions…', '正在加载此帖操作…', '投稿の操作を読み込み中…', '게시물 작업 불러오는 중…', 'Cargando acciones de la publicación…', 'Chargement des actions du post…', 'Beitragsaktionen werden geladen…', 'Carregando ações do post…'],
  aiRequestFailed: ['Request to {endpoint} failed. Check the service and port.', '请求 {endpoint} 失败，请检查服务和端口。', '{endpoint} への接続に失敗しました。サービスとポートを確認してください。', '{endpoint} 요청 실패. 서비스와 포트를 확인하세요.', 'Falló la solicitud a {endpoint}. Comprueba el servicio y el puerto.', 'Échec de la requête vers {endpoint}. Vérifiez le service et le port.', 'Anfrage an {endpoint} fehlgeschlagen. Dienst und Port prüfen.', 'Falha na solicitação a {endpoint}. Verifique o serviço e a porta.'],
  aiEndpoint: ['Local endpoint', '本地端点', 'ローカルエンドポイント', '로컬 엔드포인트', 'Endpoint local', 'Point de terminaison local', 'Lokaler Endpunkt', 'Endpoint local'],
  aiModel: ['Model ID', '模型 ID', 'モデル ID', '모델 ID', 'ID del modelo', 'ID du modèle', 'Modell-ID', 'ID do modelo'],
  aiTest: ['Test sample profile', '测试样例资料', 'サンプルを評価', '샘플 프로필 평가', 'Evaluar perfil de prueba', 'Évaluer le profil de test', 'Testprofil bewerten', 'Avaliar perfil de teste'],
  instantChanges: ['All changes take effect immediately', '所有改动会立即生效', '変更はすぐに反映されます', '모든 변경 사항은 즉시 적용됩니다', 'Los cambios se aplican al instante', 'Les modifications s’appliquent immédiatement', 'Änderungen gelten sofort', 'As alterações entram em vigor imediatamente'],
  aiInvalid: ['Enter a local HTTP(S) URL and a model ID. Previous valid values stay active.', '请输入有效的本机 HTTP(S) 地址和模型 ID。无效字段保留上一次有效值。', 'ローカルの HTTP(S) URL とモデル ID を入力してください。無効な項目は直前の有効な値を使用します。', '로컬 HTTP(S) 주소와 모델 ID를 입력하세요. 잘못된 항목에는 이전 값이 적용됩니다.', 'Introduce una URL HTTP(S) local y un modelo. Se conservan los últimos valores válidos.', 'Saisissez une URL HTTP(S) locale et un modèle. Les dernières valeurs valides restent actives.', 'Lokale HTTP(S)-URL und Modell-ID eingeben. Bei ungültiger Eingabe gilt der letzte gültige Wert.', 'Informe uma URL HTTP(S) local e um modelo. Os últimos valores válidos continuam ativos.'],
  language: ['Language', '语言', '言語', '언어', 'Idioma', 'Langue', 'Sprache', 'Idioma'],
  automatic: ['Automatic (X, then browser)', '自动（先 X，后浏览器）', '自動（X、次にブラウザー）', '자동 (X, 다음 브라우저)', 'Automático (X, luego navegador)', 'Automatique (X, puis navigateur)', 'Automatisch (X, dann Browser)', 'Automático (X, depois navegador)'],
  profileSummary: ['Profile Summary', '资料摘要', 'プロフィール要約', '프로필 요약', 'Resumen del perfil', 'Résumé du profil', 'Profilübersicht', 'Resumo do perfil'],
  knownFollowers: ['Followers you know', '你认识的关注者', '知り合いのフォロワー', '내가 아는 팔로워', 'Seguidores que conoces', 'Abonnés que vous connaissez', 'Bekannte Follower', 'Seguidores que você conhece'],
  postMore: ['More options', '更多选项', 'その他のオプション', '추가 옵션', 'Más opciones', 'Plus d’options', 'Weitere Optionen', 'Mais opções'],
  quickBlock: ['One-click block', '一键拉黑', 'ワンクリックでブロック', '원클릭 차단', 'Bloquear con un clic', 'Bloquer en un clic', 'Mit einem Klick blockieren', 'Bloquear com um clique'],
  followedByNames: ['Followed by {names}', '{names} 关注了此账号', '{names}さんがフォローしています', '{names} 님이 팔로우합니다', 'Le siguen {names}', 'Suivi par {names}', 'Gefolgt von {names}', 'Seguido por {names}'],
  otherFollowers: ['{n} others you follow', '你关注的另外 {n} 人', 'フォロー中の他{n}人', '내가 팔로우하는 다른 {n}명', 'otras {n} personas que sigues', '{n} autres personnes que vous suivez', '{n} weiteren Personen, denen du folgst', 'mais {n} pessoas que você segue'],
  settings: ['Settings', '设置', '設定', '설정', 'Ajustes', 'Réglages', 'Einstellungen', 'Configurações'],
  close: ['Close', '关闭', '閉じる', '닫기', 'Cerrar', 'Fermer', 'Schließen', 'Fechar'],
  ui: ['Appearance', '界面', '表示', '화면', 'Aspecto', 'Affichage', 'Anzeige', 'Aparência'],
  badges: ['Follow badges', '关注关系徽章', 'フォロー関係バッジ', '팔로우 관계 배지', 'Insignias de seguimiento', 'Badges d’abonnement', 'Beziehungsabzeichen', 'Indicadores de seguidores'],
  badgesHint: ['Show follow relationships next to usernames', '在用户名旁显示关注关系', '名前の横にフォロー関係を表示', '사용자 이름 옆에 팔로우 관계 표시', 'Muestra la relación junto al nombre', 'Affiche la relation à côté du nom', 'Zeigt die Folgebeziehung neben dem Namen', 'Mostra a relação ao lado do nome'],
  bios: ['Profile bios', '作者简介', 'プロフィール', '자기소개', 'Biografías', 'Biographies', 'Profilbeschreibungen', 'Biografias'],
  biosHint: ['Show bios below usernames', '在用户名下方显示简介', '名前の下に自己紹介を表示', '이름 아래에 자기소개 표시', 'Muestra la biografía debajo del nombre', 'Affiche la biographie sous le nom', 'Zeigt den Profiltext unter dem Namen', 'Mostra a biografia abaixo do nome'],
  drawer: ['Side panel', '侧栏阅读', 'サイドパネル', '사이드 패널', 'Panel lateral', 'Volet latéral', 'Seitenleiste', 'Painel lateral'],
  drawerHint: ['Open a post and its replies without leaving the timeline', '不离开时间线即可阅读帖子和回复', 'タイムラインを離れずに投稿と返信を読む', '타임라인을 떠나지 않고 게시물과 답글 읽기', 'Lee el hilo sin salir de la cronología', 'Lisez le fil sans quitter la chronologie', 'Beiträge und Antworten direkt in der Timeline lesen', 'Leia o post e as respostas sem sair da timeline'],
  hidden: ['Hidden content', '折叠内容', '非表示の内容', '숨겨진 콘텐츠', 'Contenido oculto', 'Contenu masqué', 'Ausgeblendete Inhalte', 'Conteúdo oculto'],
  reveal: ['Show hidden content', '展开折叠内容', '非表示の内容を表示', '숨겨진 콘텐츠 보기', 'Mostrar contenido oculto', 'Afficher le contenu masqué', 'Ausgeblendete Inhalte anzeigen', 'Mostrar conteúdo oculto'],
  side: ['Panel position', '侧栏位置', 'パネルの位置', '패널 위치', 'Posición del panel', 'Position du volet', 'Position der Seitenleiste', 'Posição do painel'],
  left: ['Left', '左侧', '左', '왼쪽', 'Izquierda', 'Gauche', 'Links', 'Esquerda'],
  right: ['Right', '右侧', '右', '오른쪽', 'Derecha', 'Droite', 'Rechts', 'Direita'],
  automation: ['Automation', '自动处理', '自動化', '자동화', 'Automatización', 'Automatisation', 'Automatisierung', 'Automação'],
  autoBlock: ['Automatic blocking', '自动拉黑', '自動ブロック', '자동 차단', 'Bloqueo automático', 'Blocage automatique', 'Automatisch blockieren', 'Bloqueio automático'],
  autoHint: ['Apply the enabled blocking rules', '执行已开启的拉黑规则', '有効なブロックルールを適用', '활성화된 차단 규칙 적용', 'Aplica las reglas de bloqueo activadas', 'Applique les règles de blocage activées', 'Wendet die aktiven Blockierregeln an', 'Aplica as regras de bloqueio ativas'],
  blockBack: ['Block accounts that block you', '回拉黑已屏蔽你的账号', '自分をブロックした相手をブロック', '나를 차단한 계정 차단', 'Bloquear a quien te bloquee', 'Bloquer les comptes qui vous bloquent', 'Konten blockieren, die dich blockieren', 'Bloquear quem bloqueou você'],
  ai: ['Local AI evaluation', '本地 AI 评估', 'ローカル AI 評価', '로컬 AI 평가', 'Evaluación con IA local', 'Évaluation par IA locale', 'Lokale KI-Bewertung', 'Avaliação por IA local'],
  aiHint: ['Send profile and post text to the configured model', '将资料和帖子文本发送给配置的模型', 'プロフィールと投稿を設定したモデルに送信', '설정한 모델로 프로필과 게시물 전송', 'Envía el perfil y las publicaciones al modelo configurado', 'Envoie le profil et les publications au modèle configuré', 'Sendet Profil und Beiträge an das konfigurierte Modell', 'Envia o perfil e os posts ao modelo configurado'],
  aiBlock: ['Block based on AI score', '按 AI 评分自动拉黑', 'AI 評価でブロック', 'AI 점수에 따라 차단', 'Bloquear según la puntuación de IA', 'Bloquer selon le score de l’IA', 'Nach KI-Bewertung blockieren', 'Bloquear com base na pontuação da IA'],
  aiBlockHint: ['Block when the score reaches the threshold', '评分达到阈值时拉黑', 'スコアがしきい値に達したらブロック', '점수가 기준에 도달하면 차단', 'Bloquea al alcanzar el umbral', 'Bloque dès que le seuil est atteint', 'Blockiert beim Erreichen des Schwellenwerts', 'Bloqueia ao atingir o limite'],
  blockedCount: ['Blocked accounts: {n}', '已拉黑账号：{n}', 'ブロック済み：{n}', '차단한 계정: {n}', 'Cuentas bloqueadas: {n}', 'Comptes bloqués : {n}', 'Blockierte Konten: {n}', 'Contas bloqueadas: {n}'],
  blockList: ['Blocked accounts', '已拉黑账号', 'ブロック済みアカウント', '차단한 계정', 'Cuentas bloqueadas', 'Comptes bloqués', 'Blockierte Konten', 'Contas bloqueadas'],
  reset: ['Reset settings', '重置设置', '設定をリセット', '설정 초기화', 'Restablecer ajustes', 'Réinitialiser les réglages', 'Einstellungen zurücksetzen', 'Redefinir configurações'],
  resetConfirm: ['Reset all Twitter Ninja settings?', '重置 Twitter Ninja 的全部设置？', 'Twitter Ninja の設定をすべてリセットしますか？', 'Twitter Ninja 설정을 모두 초기화할까요?', '¿Restablecer todos los ajustes de Twitter Ninja?', 'Réinitialiser tous les réglages de Twitter Ninja ?', 'Alle Twitter-Ninja-Einstellungen zurücksetzen?', 'Redefinir todas as configurações do Twitter Ninja?'],
  blocked: ['Blocked', '已拉黑', 'ブロック済み', '차단됨', 'Bloqueado', 'Bloqué', 'Blockiert', 'Bloqueado'],
  unblock: ['Unblock', '解除拉黑', 'ブロックを解除', '차단 해제', 'Desbloquear', 'Débloquer', 'Entblocken', 'Desbloquear'],
  unblocked: ['Unblocked', '已解除拉黑', 'ブロックを解除しました', '차단 해제됨', 'Desbloqueado', 'Débloqué', 'Entblockt', 'Desbloqueado'],
  blocksYou: ['Blocks you', '已屏蔽你', 'ブロックされています', '나를 차단함', 'Te bloquea', 'Vous bloque', 'Blockiert dich', 'Bloqueou você'],
  mutual: ['Mutual', '互相关注', '相互フォロー', '맞팔로우', 'Seguimiento mutuo', 'Abonnement mutuel', 'Gegenseitig', 'Seguem-se'],
  following: ['Following', '已关注', 'フォロー中', '팔로잉', 'Siguiendo', 'Abonnements', 'Gefolgt', 'Seguindo'],
  followsYou: ['Follows you', '关注了你', 'フォローされています', '나를 팔로우함', 'Te sigue', 'Vous suit', 'Folgt dir', 'Segue você'],
  follow: ['Follow', '关注', 'フォロー', '팔로우', 'Seguir', 'Suivre', 'Folgen', 'Seguir'],
  followers: ['Followers', '关注者', 'フォロワー', '팔로워', 'Seguidores', 'Abonnés', 'Follower', 'Seguidores'],
  requested: ['Requested', '已请求关注', '申請済み', '요청됨', 'Solicitado', 'Demande envoyée', 'Angefragt', 'Solicitado'],
  verified: ['Verified account', '认证账号', '認証済みアカウント', '인증된 계정', 'Cuenta verificada', 'Compte certifié', 'Verifiziertes Konto', 'Conta verificada'],
  viewProfile: ['View profile on X', '在 X 查看资料', 'X でプロフィールを見る', 'X에서 프로필 보기', 'Ver perfil en X', 'Voir le profil sur X', 'Profil auf X ansehen', 'Ver perfil no X'],
  profile: ['Profile', '资料', 'プロフィール', '프로필', 'Perfil', 'Profil', 'Profil', 'Perfil'],
  post: ['Post', '帖子', '投稿', '게시물', 'Publicación', 'Publication', 'Beitrag', 'Post'],
  quote: ['Quoted post', '引用的帖子', '引用された投稿', '인용 게시물', 'Publicación citada', 'Publication citée', 'Zitierter Beitrag', 'Post citado'],
  back: ['Back', '返回', '戻る', '뒤로', 'Volver', 'Retour', 'Zurück', 'Voltar'],
  onX: ['Open on X', '在 X 打开', 'X で開く', 'X에서 열기', 'Abrir en X', 'Ouvrir sur X', 'Auf X öffnen', 'Abrir no X'],
  replies: ['Replies', '回复', '返信', '답글', 'Respuestas', 'Réponses', 'Antworten', 'Respostas'],
  loading: ['Loading replies…', '正在加载回复…', '返信を読み込み中…', '답글 불러오는 중…', 'Cargando respuestas…', 'Chargement des réponses…', 'Antworten werden geladen…', 'Carregando respostas…'],
  retry: ['Retry', '重试', '再試行', '다시 시도', 'Reintentar', 'Réessayer', 'Erneut versuchen', 'Tentar novamente'],
  empty: ['No replies yet.', '暂无回复。', 'まだ返信はありません。', '아직 답글이 없습니다.', 'Todavía no hay respuestas.', 'Pas encore de réponse.', 'Noch keine Antworten.', 'Ainda não há respostas.'],
  unavailable: ['Post unavailable.', '帖子不可用。', '投稿を表示できません。', '게시물을 볼 수 없습니다.', 'Publicación no disponible.', 'Publication indisponible.', 'Beitrag nicht verfügbar.', 'Post indisponível.'],
  more: ['Load more replies', '加载更多回复', '返信をさらに表示', '답글 더 보기', 'Cargar más respuestas', 'Charger plus de réponses', 'Weitere Antworten laden', 'Carregar mais respostas'],
  reply: ['Reply', '回复', '返信', '답글', 'Responder', 'Répondre', 'Antworten', 'Responder'],
  repost: ['Repost', '转发', 'リポスト', '재게시', 'Republicar', 'Republier', 'Reposten', 'Repostar'],
  undoRepost: ['Undo repost', '撤销转发', 'リポストを取り消す', '재게시 취소', 'Deshacer repost', 'Annuler le repost', 'Repost rückgängig machen', 'Desfazer repost'],
  quoteAction: ['Quote', '引用', '引用', '인용', 'Citar', 'Citer', 'Zitieren', 'Citar'],
  like: ['Like', '喜欢', 'いいね', '마음에 들어요', 'Me gusta', 'J’aime', 'Gefällt mir', 'Curtir'],
  views: ['Views', '浏览量', '表示回数', '조회수', 'Visualizaciones', 'Vues', 'Aufrufe', 'Visualizações'],
  bookmark: ['Bookmark', '书签', 'ブックマーク', '북마크', 'Guardar', 'Signet', 'Lesezeichen', 'Salvar'],
  share: ['Share', '分享', '共有', '공유', 'Compartir', 'Partager', 'Teilen', 'Compartilhar'],
  copyLink: ['Copy link', '复制链接', 'リンクをコピー', '링크 복사', 'Copiar enlace', 'Copier le lien', 'Link kopieren', 'Copiar link'],
  analyze: ['Analyze with Grok', '用 Grok 分析', 'Grok で分析', 'Grok으로 분석', 'Analizar con Grok', 'Analyser avec Grok', 'Mit Grok analysieren', 'Analisar com Grok'],
  prompt: ['Analyze this post:', '分析这条帖子：', 'この投稿を分析してください：', '이 게시물을 분석해 주세요:', 'Analiza esta publicación:', 'Analyse cette publication :', 'Analysiere diesen Beitrag:', 'Analise este post:'],
  failed: ['Action failed: {action}', '操作失败：{action}', '操作失敗：{action}', '작업 실패: {action}', 'Error: {action}', 'Échec : {action}', 'Fehlgeschlagen: {action}', 'Falha: {action}'],
  unconfirmedAction: ['X did not confirm {action}', 'X 未确认操作：{action}', 'X で未確認：{action}', 'X에서 확인되지 않음: {action}', 'X no confirmó {action}', 'X n’a pas confirmé {action}', 'X hat {action} nicht bestätigt', 'O X não confirmou {action}'],
  reposted: ['Reposted', '已转发', 'リポストしました', '재게시됨', 'Republicado', 'Republié', 'Repostet', 'Repostado'],
  saved: ['Bookmark added', '已加入书签', 'ブックマークに追加しました', '북마크 추가됨', 'Guardado', 'Signet ajouté', 'Lesezeichen hinzugefügt', 'Salvo nos itens favoritos'],
  unsaved: ['Bookmark removed', '已移出书签', 'ブックマークを削除しました', '북마크 삭제됨', 'Eliminado de guardados', 'Signet supprimé', 'Lesezeichen entfernt', 'Removido dos itens salvos'],
  copied: ['Link copied', '链接已复制', 'リンクをコピーしました', '링크 복사됨', 'Enlace copiado', 'Lien copié', 'Link kopiert', 'Link copiado'],
  signIn: ['Sign in to X first', '请先登录 X', '先に X にログインしてください', '먼저 X에 로그인하세요', 'Inicia sesión en X', 'Connectez-vous à X', 'Zuerst bei X anmelden', 'Entre no X primeiro']
};
function resolveLocale(preferences) {
  for (const preference of preferences) {
    const base = preference.toLowerCase().split(/[-_]/)[0];
    const match = locales.find(locale => locale.toLowerCase().split('-')[0] === base);
    if (match) return match;
  }
  return 'en';
}
function translate(locale, key, params = {}) {
  return messages[key][locales.indexOf(locale)].replace(/\{(\w+)\}/g, (original, name) => String(params[name] ?? original));
}
;// external "Reaxes"
const external_Reaxes_namespaceObject = Reaxes;
;// ./projects/twitter-ninja/platform/x/auth.ts
const BEARER_TOKEN = 'AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA';
const readCookie = name => {
  const prefix = `${name}=`;
  const entry = document.cookie.split(';').map(part => part.trim()).find(part => part.startsWith(prefix));
  return entry ? entry.slice(prefix.length) : '';
};
const getCsrfToken = () => readCookie('ct0');
const getCurrentUserId = () => {
  const twid = decodeURIComponent(readCookie('twid'));
  const matched = twid.match(/u=(\d+)/);
  return matched?.[1] ?? '';
};
const getCurrentScreenName = () => {
  const link = document.querySelector('a[data-testid="AppTabBar_Profile_Link"]') ?? document.querySelector('a[aria-label="Profile"][href^="/"]');
  const href = link?.getAttribute('href') ?? '';
  return href.replace(/^\//, '').split(/[/?]/)[0];
};
const buildHeaders = options => {
  const headers = {
    authorization: `Bearer ${BEARER_TOKEN}`,
    'x-twitter-active-user': 'yes',
    'x-twitter-auth-type': 'OAuth2Session',
    'x-twitter-client-language': 'en'
  };
  const csrfToken = getCsrfToken();
  if (csrfToken) {
    headers['x-csrf-token'] = csrfToken;
  }
  if (options?.json) {
    headers['content-type'] = 'application/json';
  }
  return headers;
};
;// ./projects/twitter-ninja/state/settings.ts



const gate = (0,external_Reaxes_namespaceObject.createReaxable)({
  viewer: '',
  status: 'checking'
});
const searchGate = gate.store;
let attempt = 0;
let writing = '';
async function checkSearchFilter(disable = false) {
  const viewer = getCurrentUserId();
  if (writing && writing === viewer) return;
  if (disable && (searchGate.status !== 'locked' || searchGate.viewer !== viewer)) return;
  const ticket = ++attempt;
  if (disable) writing = viewer;
  gate.setState({
    viewer,
    status: 'checking'
  });
  const valid = () => ticket === attempt && getCurrentUserId() === viewer;
  try {
    if (!/^\d+$/.test(viewer)) throw Error();
    const path = `/i/api/1.1/strato/column/User/${viewer}/search/searchSafety`;
    const read = async () => {
      const response = await fetch(`${path}Readonly`, {
        headers: buildHeaders(),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (typeof data?.optInBlocking !== 'boolean') throw Error();
      return data;
    };
    let data = await read();
    if (disable && valid() && data.optInBlocking) {
      if (typeof data.optInFiltering !== 'boolean') throw Error();
      const response = await fetch(path, {
        method: 'POST',
        headers: buildHeaders({
          json: true
        }),
        body: JSON.stringify({
          ...data,
          optInBlocking: false
        }),
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw Error();
      data = await read();
      if (data.optInBlocking) throw Error();
    }
    if (valid()) gate.setState({
      status: data.optInBlocking ? 'locked' : 'allowed'
    });
  } catch {
    if (valid()) gate.setState({
      status: 'error'
    });
  } finally {
    if (disable && writing === viewer) writing = '';
  }
}
const canRevealReplies = () => searchGate.status === 'allowed' && searchGate.viewer === getCurrentUserId();
const STORAGE_KEY = 'twitter-ninja-settings';
const DEFAULT_SETTINGS = {
  language: 'auto',
  autoBlockEnabled: false,
  autoBlockMutualBlockers: true,
  aiEnabled: false,
  aiEndpoint: 'http://127.0.0.1:11434/v1/chat/completions',
  aiModel: 'llama3.2',
  aiAutoEvaluate: false,
  aiBlockThreshold: 75,
  showFollowStatus: true,
  showUserSignature: true,
  enableDrawerView: true,
  showQuickBlock: true,
  drawerPosition: 'right',
  showHiddenContent: false,
  collapseDiscover: true,
  showBlockedMutedReplies: false,
  localBlockList: [],
  requestDelay: 1000
};
const reaxel_Settings = (0,external_Reaxes_namespaceObject.reaxel)(() => {
  const {
    store,
    setState
  } = (0,external_Reaxes_namespaceObject.createReaxable)(DEFAULT_SETTINGS);
  let saving = Promise.resolve();
  const load = async () => {
    try {
      const stored = await GM.getValue(STORAGE_KEY, null);
      if (typeof stored === 'string' && stored.length > 0) {
        const parsed = JSON.parse(stored);
        setState({
          ...DEFAULT_SETTINGS,
          ...parsed,
          language: locales.includes(parsed?.language) ? parsed.language : 'auto'
        });
      }
    } catch (error) {
      console.error('[Twitter Ninja] 设置读取失败:', error);
    }
  };
  const update = partial => {
    setState(partial);
    const value = JSON.stringify(store);
    saving = saving.then(() => GM.setValue(STORAGE_KEY, value)).catch(error => {
      console.error('[Twitter Ninja] 设置保存失败:', error);
    });
  };
  const addToBlockList = userId => {
    if (store.localBlockList.includes(userId)) return;
    update({
      localBlockList: [...store.localBlockList, userId]
    });
  };
  const removeFromBlockList = userId => {
    update({
      localBlockList: store.localBlockList.filter(id => id !== userId)
    });
  };
  const isInBlockList = userId => store.localBlockList.includes(userId);
  return {
    store,
    load,
    update,
    addToBlockList,
    removeFromBlockList,
    isInBlockList
  };
});
;// ./projects/twitter-ninja/i18n/index.ts



const resolvePageLanguage = () => resolveLocale([document.documentElement?.lang || '', ...navigator.languages, navigator.language]);
const pageLanguage = (0,external_Reaxes_namespaceObject.createReaxable)({
  locale: resolvePageLanguage()
});
function observePageLanguage() {
  const refresh = () => pageLanguage.setState({
    locale: resolvePageLanguage()
  });
  refresh();
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang']
  });
  window.addEventListener('languagechange', refresh);
}
function language() {
  if (reaxel_Settings.store.language !== 'auto') return reaxel_Settings.store.language;
  return pageLanguage.store.locale;
}
const t = (key, params) => translate(language(), key, params);
// EXTERNAL MODULE: ./node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js
var injectStylesIntoStyleTag = __webpack_require__(72);
var injectStylesIntoStyleTag_default = /*#__PURE__*/__webpack_require__.n(injectStylesIntoStyleTag);
// EXTERNAL MODULE: ./node_modules/style-loader/dist/runtime/styleDomAPI.js
var styleDomAPI = __webpack_require__(825);
var styleDomAPI_default = /*#__PURE__*/__webpack_require__.n(styleDomAPI);
// EXTERNAL MODULE: ./node_modules/style-loader/dist/runtime/insertBySelector.js
var insertBySelector = __webpack_require__(659);
var insertBySelector_default = /*#__PURE__*/__webpack_require__.n(insertBySelector);
// EXTERNAL MODULE: ./node_modules/style-loader/dist/runtime/setAttributesWithoutAttributes.js
var setAttributesWithoutAttributes = __webpack_require__(56);
var setAttributesWithoutAttributes_default = /*#__PURE__*/__webpack_require__.n(setAttributesWithoutAttributes);
// EXTERNAL MODULE: ./node_modules/style-loader/dist/runtime/insertStyleElement.js
var insertStyleElement = __webpack_require__(540);
var insertStyleElement_default = /*#__PURE__*/__webpack_require__.n(insertStyleElement);
// EXTERNAL MODULE: ./node_modules/style-loader/dist/runtime/styleTagTransform.js
var styleTagTransform = __webpack_require__(113);
var styleTagTransform_default = /*#__PURE__*/__webpack_require__.n(styleTagTransform);
// EXTERNAL MODULE: ./node_modules/css-loader/dist/cjs.js!./node_modules/less-loader/dist/cjs.js??ruleSet[1].rules[2].use[2]!./projects/twitter-ninja/style.less
var style = __webpack_require__(51);
;// ./projects/twitter-ninja/style.less

      
      
      
      
      
      
      
      
      

var options = {};

options.styleTagTransform = (styleTagTransform_default());
options.setAttributes = (setAttributesWithoutAttributes_default());
options.insert = insertBySelector_default().bind(null, "head");
options.domAPI = (styleDomAPI_default());
options.insertStyleElement = (insertStyleElement_default());

var update = injectStylesIntoStyleTag_default()(style/* default */.A, options);




       /* harmony default export */ const twitter_ninja_style = (style/* default */.A && style/* default */.A.locals ? style/* default */.A.locals : undefined);

;// ./projects/twitter-ninja/platform/x/graphql.ts


const DEFAULT_QUERY_IDS = {
  TweetDetail: 'dQDdKtt882nl-Km98FJGSQ',
  UserByScreenName: 'AMIBMjtxEEATh4z8V9GtRg',
  UserTweets: 'V1ze5q3ijDS1VeLwLY0m7g',
  FavoriteTweet: 'lI07N6Otwv1PhnEgXILM7A',
  UnfavoriteTweet: 'ZYKSe-w7KEslx3JhSIk5LA'
};
const operationMeta = new Map();
const parseJsonParam = (params, key) => {
  const raw = params.get(key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};
const isHarvesterInstalled = () => Boolean(window.__tnGraphqlHarvester);
const installGraphqlHarvester = () => {
  if (isHarvesterInstalled()) return;
  window.__tnGraphqlHarvester = true;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    try {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const matched = url.match(/\/i\/api\/graphql\/([^/?]+)\/([^?]+)(?:\?(.*))?$/);
      if (matched) {
        const [, queryId, operationName, query] = matched;
        const params = new URLSearchParams(query ?? '');
        let features = parseJsonParam(params, 'features');
        let fieldToggles = parseJsonParam(params, 'fieldToggles');
        if ((!features || !fieldToggles) && typeof init?.body === 'string') {
          try {
            const body = JSON.parse(init.body);
            features = features ?? (body?.features && typeof body.features === 'object' ? body.features : null);
            fieldToggles = fieldToggles ?? (body?.fieldToggles && typeof body.fieldToggles === 'object' ? body.fieldToggles : null);
          } catch {}
        }
        operationMeta.set(decodeURIComponent(operationName), {
          queryId,
          ...(features ? {
            features
          } : {}),
          ...(fieldToggles ? {
            fieldToggles
          } : {})
        });
      }
    } catch {}
    return originalFetch(input, init);
  };
};
const graphqlRequest = async (operationName, variables, options) => {
  const meta = operationMeta.get(operationName);
  const queryId = meta?.queryId ?? DEFAULT_QUERY_IDS[operationName];
  if (!queryId) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: t('failed', {
        action: `GraphQL · ${operationName}`
      })
    };
  }
  const params = new URLSearchParams();
  params.set('variables', JSON.stringify(variables));
  const features = options?.features ?? meta?.features;
  const fieldToggles = options?.fieldToggles ?? meta?.fieldToggles;
  if (features) params.set('features', JSON.stringify(features));
  if (fieldToggles) params.set('fieldToggles', JSON.stringify(fieldToggles));
  try {
    const response = await fetch(`https://x.com/i/api/graphql/${queryId}/${operationName}?${params.toString()}`, {
      headers: buildHeaders(),
      credentials: 'include'
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      return {
        ok: false,
        status: response.status,
        data: null,
        error: `${operationName} · HTTP ${response.status}: ${body.slice(0, 200)}`
      };
    }
    return {
      ok: true,
      status: response.status,
      data: await response.json(),
      error: ''
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: `${operationName}: ${String(error)}`
    };
  }
};
const graphqlMutation = async (operationName, variables, options) => {
  const meta = operationMeta.get(operationName);
  const queryId = meta?.queryId ?? DEFAULT_QUERY_IDS[operationName];
  if (!queryId) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: t('failed', {
        action: `GraphQL · ${operationName}`
      })
    };
  }
  const features = options?.features ?? meta?.features;
  const fieldToggles = options?.fieldToggles ?? meta?.fieldToggles;
  const body = {
    variables,
    queryId
  };
  if (features) body.features = features;
  if (fieldToggles) body.fieldToggles = fieldToggles;
  try {
    const response = await fetch(`https://x.com/i/api/graphql/${queryId}/${operationName}`, {
      method: 'POST',
      headers: buildHeaders({
        json: true
      }),
      credentials: 'include',
      body: JSON.stringify(body)
    });
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      return {
        ok: false,
        status: response.status,
        data: null,
        error: `${operationName} · HTTP ${response.status}: ${text.slice(0, 200)}`
      };
    }
    return {
      ok: true,
      status: response.status,
      data: await response.json(),
      error: ''
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: `${operationName}: ${String(error)}`
    };
  }
};
;// ./projects/twitter-ninja/features/settings/reaxel.ts

const reaxel_SettingsPanel = (0,external_Reaxes_namespaceObject.reaxel)(() => {
  const {
    store,
    setState
  } = (0,external_Reaxes_namespaceObject.createReaxable)({
    opened: false
  });
  return {
    store,
    open: () => setState({
      opened: true
    }),
    close: () => setState({
      opened: false
    })
  };
});
// EXTERNAL MODULE: external "ReactDOM"
var external_ReactDOM_ = __webpack_require__(206);
;// external "ReaxesReact"
const external_ReaxesReact_namespaceObject = ReaxesReact;
;// ./projects/twitter-ninja/platform/x/web-client.ts
function getPageClient(method) {
  const seen = new Set();
  for (const button of Array.from(document.querySelectorAll('article[data-testid="tweet"] button[data-testid]'))) {
    if (button.closest('#twitter-ninja-root')) continue;
    const key = Object.keys(button).find(name => name.startsWith('__reactFiber$'));
    if (!key) continue;
    let owner = Reflect.get(button, key);
    while (owner) {
      const store = owner.memoizedProps?.value?.store;
      if (store && typeof store.dispatch === 'function' && !seen.has(store)) {
        seen.add(store);
        const client = store.dispatch((_dispatch, _getState, extra) => extra?.api?.apiClient);
        if (client && typeof Reflect.get(client, method) === 'function') return client;
      }
      owner = owner.return;
    }
  }
}
;// ./projects/twitter-ninja/platform/x/post-actions.ts

const queryIds = {
  CreateBookmark: 'aoDbu3RHznuiSkQ9aNM67Q',
  DeleteBookmark: 'Wlmlj2-xzyS1GN3a6cj-mQ',
  CreateRetweet: 'mbRO74GrOvSfRcJnlMapnQ',
  DeleteRetweet: 'ZyZigVsNiFO6v1dEks1eWg'
};
function confirmsPostAction(operation, receipt) {
  switch (operation) {
    case 'CreateBookmark':
      return receipt?.tweet_bookmark_put === 'Done';
    case 'DeleteBookmark':
      return receipt?.tweet_bookmark_delete === 'Done';
    case 'CreateRetweet':
      return Boolean(receipt?.create_retweet?.retweet_results?.result);
    case 'DeleteRetweet':
      return Boolean(receipt?.unretweet?.source_tweet_results?.result);
  }
}
async function sendPostAction(operation, id) {
  if (!/^\d+$/.test(id)) throw Error('Invalid post ID');
  const client = getPageClient('graphQL');
  if (!client) throw Error('X web client unavailable');
  const variables = operation === 'DeleteRetweet' ? {
    source_tweet_id: id
  } : {
    tweet_id: id
  };
  const data = await client.graphQL({
    operationName: operation,
    operationType: 'mutation',
    queryId: queryIds[operation]
  }, variables, (errors, receipt) => Boolean(errors?.length) || !confirmsPostAction(operation, receipt));
  return confirmsPostAction(operation, data);
}
;// ./projects/twitter-ninja/core/tweet-parser.ts
const unwrapTweetResult = result => {
  if (!result || typeof result !== 'object') return null;
  if (result.__typename === 'TweetWithVisibilityResults') {
    return result.tweet ?? null;
  }
  if (result.__typename === 'TweetTombstone' || result.__typename === 'TweetUnavailable') {
    return null;
  }
  return result;
};
const pickText = result => {
  const note = result?.note_tweet?.note_tweet_results?.result?.text;
  if (typeof note === 'string' && note.trim().length > 0) return note;
  const text = result?.legacy?.full_text ?? '';
  const range = result?.legacy?.display_text_range;
  if (!Array.isArray(range) || range.length !== 2 || !range.every(Number.isSafeInteger)) return text;
  const [start, end] = range;
  const characters = Array.from(text);
  return start >= 0 && start <= end && end <= characters.length ? characters.slice(start, end).join('') : text;
};
const pickUser = result => {
  const user = result?.core?.user_results?.result ?? {};
  const legacy = user?.legacy ?? {};
  return {
    name: user?.core?.name ?? legacy?.name ?? '',
    handle: user?.core?.screen_name ?? legacy?.screen_name ?? '',
    avatar: legacy?.profile_image_url_https ?? user?.avatar?.image_url ?? '',
    bio: user?.profile_bio?.description ?? legacy?.description ?? ''
  };
};
const pickMedia = result => {
  const groups = result?.legacy?.extended_entities?.media ?? result?.legacy?.entities?.media ?? [];
  if (!Array.isArray(groups)) return [];
  return groups.map(item => {
    const width = item?.original_info?.width ?? 0;
    const height = item?.original_info?.height ?? 0;
    if (item?.type === 'video' || item?.type === 'animated_gif') {
      const variants = Array.isArray(item?.video_info?.variants) ? item.video_info.variants : [];
      const best = variants.filter(variant => variant?.content_type === 'video/mp4' && typeof variant?.url === 'string').sort((left, right) => (right.bitrate ?? 0) - (left.bitrate ?? 0))[0];
      return {
        kind: item.type === 'animated_gif' ? 'gif' : 'video',
        url: best?.url ?? item?.media_url_https ?? '',
        poster: item?.media_url_https ?? '',
        width,
        height
      };
    }
    return {
      kind: 'photo',
      url: item?.media_url_https ?? '',
      poster: '',
      width,
      height
    };
  }).filter(media => media.url.length > 0);
};
const pickCount = value => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};
const parseTweetResult = rawResult => {
  const tweet = unwrapTweetResult(rawResult);
  if (!tweet?.rest_id) return null;
  const legacy = tweet.legacy ?? {};
  const author = tweet.core?.user_results?.result;
  const user = pickUser(tweet);
  const quoted = unwrapTweetResult(tweet.quoted_status_result?.result);
  const quoteId = quoted?.rest_id ?? legacy.quoted_status_id_str;
  return {
    id: String(tweet.rest_id),
    authorId: String(tweet.core?.user_results?.result?.rest_id ?? legacy.user_id_str ?? ''),
    authorBlocked: (author?.relationship_perspectives?.blocking ?? author?.legacy?.blocking) === true,
    authorMuted: (author?.relationship_perspectives?.muting ?? author?.legacy?.muting) === true,
    ...user,
    quote: /^\d+$/.test(String(quoteId)) ? {
      id: String(quoteId),
      ...pickUser(quoted),
      text: pickText(quoted)
    } : null,
    text: pickText(tweet),
    createdAt: legacy.created_at ?? '',
    likes: legacy.favorite_count ?? 0,
    replyCount: legacy.reply_count ?? 0,
    retweetCount: legacy.retweet_count ?? 0,
    views: pickCount(legacy.ext_views?.count ?? tweet.views?.count),
    favorited: Boolean(legacy.favorited),
    retweeted: Boolean(legacy.retweeted),
    bookmarked: Boolean(legacy.bookmarked),
    media: pickMedia(tweet),
    inReplyToId: legacy.in_reply_to_status_id_str ?? '',
    inReplyToHandle: legacy.in_reply_to_screen_name ?? ''
  };
};
const parseTweetDetail = (json, focalId, knownReplyIds = []) => {
  const instructions = json?.data?.threaded_conversation_with_injections_v2?.instructions ?? json?.data?.threaded_conversation_with_injections?.instructions ?? [];
  let focal = null;
  let bottomCursor = '';
  let moreCursor = '';
  const replies = [];
  const seen = new Set();
  const rootReplies = new Set();
  const pushItemContent = (itemContent, depth) => {
    const type = itemContent?.__typename ?? itemContent?.itemType;
    const tombstone = type === 'TimelineTombstone';
    if (!tombstone && type !== 'TimelineTweet') return;
    const item = tombstone ? itemContent.tombstonedTweet : itemContent;
    if (!item || item.promotedMetadata || itemContent.promotedMetadata) return;
    const parsed = parseTweetResult(item.tweet_results?.result);
    if (!parsed) return;
    if (tombstone && (!parsed.authorBlocked && !parsed.authorMuted || itemContent.tombstoneDisplayType === 'NonCompliant')) return;
    if (parsed.id === focalId) {
      if (!focal) focal = parsed;
      return;
    }
    if (seen.has(parsed.id)) return;
    seen.add(parsed.id);
    const source = unwrapTweetResult(item.tweet_results?.result);
    if (parsed.inReplyToId && source?.legacy?.conversation_id_str === focalId) rootReplies.add(parsed.id);
    const finalDepth = item.tweetDisplayType === 'SelfThread' ? 0 : depth;
    replies.push({
      ...parsed,
      depth: finalDepth
    });
  };
  for (const instruction of instructions) {
    for (const entry of instruction?.entries ?? []) {
      const content = entry?.content;
      if (!content) continue;
      if (content.cursorType) {
        if (typeof content.value === 'string') {
          if (content.cursorType === 'Bottom') bottomCursor = content.value;
          if (content.cursorType === 'ShowMoreThreads') moreCursor = content.value;
        }
        continue;
      }
      if (content.itemContent) {
        pushItemContent(content.itemContent, 0);
      }
      if (Array.isArray(content.items)) {
        content.items.forEach((item, index) => {
          pushItemContent(item?.item?.itemContent, index === 0 ? 0 : 1);
        });
      }
    }
    for (const moduleItem of instruction?.moduleItems ?? []) {
      pushItemContent(moduleItem?.item?.itemContent, 0);
    }
  }
  const byId = new Map(replies.map(reply => [reply.id, reply]));
  const connected = new Set([focalId, ...knownReplyIds]);
  const visibleReplies = replies.filter(reply => {
    if (rootReplies.has(reply.id)) return true;
    const chain = new Set();
    let parentId = reply.inReplyToId;
    while (parentId && !chain.has(parentId)) {
      if (connected.has(parentId)) {
        connected.add(reply.id);
        return true;
      }
      chain.add(parentId);
      parentId = byId.get(parentId)?.inReplyToId ?? '';
    }
    return false;
  });
  return {
    focal,
    replies: visibleReplies,
    bottomCursor: bottomCursor || moreCursor
  };
};
function parseReplySearch(data, id) {
  const instructions = data?.search_by_raw_query?.search_timeline?.timeline?.instructions;
  if (!Array.isArray(instructions)) throw Error('Missing search timeline');
  const replies = [];
  let next = '';
  let items = 0;
  const add = item => {
    if (item?.itemType !== 'TimelineTweet' || item.promotedMetadata) return;
    items++;
    const tweet = unwrapTweetResult(item.tweet_results?.result);
    if (tweet?.legacy?.conversation_id_str !== id || !tweet.legacy.in_reply_to_status_id_str || tweet.rest_id === id) return;
    const parsed = parseTweetResult(tweet);
    if (parsed && (parsed.authorBlocked || parsed.authorMuted)) replies.push({
      ...parsed,
      depth: parsed.inReplyToId === id ? 0 : 1
    });
  };
  for (const instruction of instructions) {
    for (const {
      content
    } of instruction.entries ?? []) {
      if (content?.cursorType === 'Bottom') next = content.value;
      add(content?.itemContent);
      for (const entry of content?.items ?? []) add(entry.item?.itemContent);
    }
  }
  return {
    replies,
    next: items ? next : ''
  };
}
;// ./projects/twitter-ninja/services/api.service.ts





const TWEET_DETAIL_FEATURES = {
  rweb_video_screen_enabled: false,
  rweb_cashtags_enabled: true,
  profile_label_improvements_pcf_label_in_post_enabled: true,
  responsive_web_profile_redirect_enabled: true,
  rweb_tipjar_consumption_enabled: false,
  verified_phone_label_enabled: false,
  creator_subscriptions_tweet_preview_api_enabled: true,
  responsive_web_graphql_timeline_navigation_enabled: true,
  premium_content_api_read_enabled: false,
  communities_web_enable_tweet_community_results_fetch: true,
  c9s_tweet_anatomy_moderator_badge_enabled: true,
  responsive_web_grok_analyze_button_fetch_trends_enabled: false,
  responsive_web_grok_analyze_post_followups_enabled: true,
  rweb_cashtags_composer_attachment_enabled: true,
  responsive_web_jetfuel_frame: true,
  rweb_sports_post_context_enabled: false,
  x_elections_post_context_enabled: true,
  responsive_web_grok_share_attachment_enabled: true,
  responsive_web_grok_annotations_enabled: true,
  articles_preview_enabled: true,
  responsive_web_edit_tweet_api_enabled: true,
  rweb_conversational_replies_downvote_enabled: false,
  graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
  view_counts_everywhere_api_enabled: true,
  longform_notetweets_consumption_enabled: true,
  responsive_web_twitter_article_tweet_consumption_enabled: true,
  content_disclosure_indicator_enabled: true,
  content_disclosure_ai_generated_indicator_enabled: true,
  responsive_web_grok_show_grok_translated_post: true,
  responsive_web_grok_analysis_button_from_backend: true,
  post_ctas_fetch_enabled: true,
  freedom_of_speech_not_reach_fetch_enabled: true,
  standardized_nudges_misinfo: true,
  tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
  longform_notetweets_rich_text_read_enabled: true,
  longform_notetweets_inline_media_enabled: false,
  responsive_web_nested_quote_preview_enabled: true,
  responsive_web_grok_image_annotation_enabled: true,
  responsive_web_grok_imagine_annotation_enabled: true,
  responsive_web_made_on_x_label_enabled: false,
  responsive_web_grok_community_note_auto_translation_is_enabled: true,
  responsive_web_enhance_cards_enabled: false
};
const TWEET_DETAIL_FIELD_TOGGLES = {
  withPayments: false,
  withDmBlocks: false,
  withArticleRichContentState: true,
  withArticlePlainText: false,
  withArticleSummaryText: true,
  withArticleVoiceOver: true,
  withGrokAnalyze: false,
  withDisallowedReplyControls: false
};
const USER_BY_SCREEN_NAME_FEATURES = {
  hidden_profile_likes_enabled: true,
  responsive_web_graphql_exclude_directive_enabled: true,
  verified_phone_label_enabled: false,
  subscriptions_verification_info_verified_since_enabled: true,
  highlights_tweets_tab_ui_enabled: true,
  responsive_web_twitter_article_notes_tab_enabled: true,
  subscriptions_verification_info_is_identity_verified_enabled: true
};
const PROFILE_TTL = 5 * 60 * 1000;
class XApiService {
  profileCache = new Map();
  profileInFlight = new Map();
  lastRequestAt = 0;
  minInterval = 220;
  async throttle() {
    const wait = this.minInterval - (Date.now() - this.lastRequestAt);
    if (wait > 0) {
      await new Promise(resolve => setTimeout(resolve, wait));
    }
    this.lastRequestAt = Date.now();
  }
  async getTweetDetail(tweetId, cursor = '', knownReplyIds = []) {
    await this.throttle();
    const variables = {
      focalTweetId: tweetId,
      with_rux_injections: false,
      includePromotedContent: true,
      withCommunity: true,
      withQuickPromoteEligibilityTweetFields: true,
      withBirdwatchNotes: true,
      withVoice: true,
      rankingMode: 'Relevance'
    };
    if (cursor) {
      variables.cursor = cursor;
    }
    const result = await graphqlRequest('TweetDetail', variables, {
      features: TWEET_DETAIL_FEATURES,
      fieldToggles: TWEET_DETAIL_FIELD_TOGGLES
    });
    if (!result.ok || !result.data) {
      return {
        ok: false,
        status: result.status,
        error: result.error,
        focal: null,
        replies: [],
        bottomCursor: ''
      };
    }
    const parsed = parseTweetDetail(result.data, tweetId, knownReplyIds);
    return {
      ok: true,
      status: result.status,
      error: '',
      ...parsed
    };
  }
  async getUserProfile(screenName) {
    const key = screenName.toLowerCase().replace(/^@/, '');
    if (!key) return null;
    const cached = this.profileCache.get(key);
    if (cached && Date.now() - cached.at < PROFILE_TTL) {
      return cached.value;
    }
    const pending = this.profileInFlight.get(key);
    if (pending) return pending;
    const request = (async () => {
      await this.throttle();
      const result = await graphqlRequest('UserByScreenName', {
        screen_name: key,
        withSafetyModeUserFields: true
      }, {
        features: USER_BY_SCREEN_NAME_FEATURES
      });
      if (!result.ok || !result.data) {
        console.warn('[Twitter Ninja] UserByScreenName 失败:', result.status, result.error);
        return this.fetchRelationshipFallback(key);
      }
      const user = result.data?.data?.user?.result;
      const legacy = user?.legacy ?? {};
      if (!user?.rest_id) {
        return this.fetchRelationshipFallback(key);
      }
      const perspectives = user?.relationship_perspectives ?? {};
      const pick = field => Boolean(perspectives?.[field] ?? legacy?.[field]);
      return {
        userId: String(user.rest_id),
        name: user?.core?.name ?? legacy?.name ?? key,
        handle: user?.core?.screen_name ?? legacy?.screen_name ?? key,
        bio: user?.profile_bio?.description ?? legacy?.description ?? '',
        avatar: user?.avatar?.image_url ?? legacy?.profile_image_url_https ?? '',
        following: pick('following'),
        followingKnown: typeof (perspectives.following ?? legacy.following) === 'boolean',
        followedBy: pick('followed_by'),
        blocking: pick('blocking'),
        blockedBy: pick('blocked_by'),
        followersCount: user.relationship_counts?.followers ?? legacy.followers_count,
        protected: Boolean(user.privacy?.protected ?? legacy.protected),
        withheld: Boolean(user.withheld_in_countries?.length || legacy.withheld_in_countries?.length || user.__typename === 'UserUnavailable'),
        followingCount: user.relationship_counts?.following ?? legacy.friends_count,
        verified: Boolean(user.is_blue_verified || legacy.verified),
        followRequested: pick('follow_request_sent')
      };
    })();
    this.profileInFlight.set(key, request);
    try {
      const value = await request;
      this.profileCache.set(key, {
        at: Date.now(),
        value
      });
      return value;
    } finally {
      this.profileInFlight.delete(key);
    }
  }
  async fetchRelationshipFallback(screenName) {
    const sourceId = getCurrentUserId();
    if (!sourceId) return null;
    const sourceName = getCurrentScreenName();
    const params = new URLSearchParams();
    if (sourceName) {
      params.set('source_screen_name', sourceName);
      params.set('target_screen_name', screenName);
    } else {
      params.set('source_id', sourceId);
      params.set('target_screen_name', screenName);
    }
    try {
      const response = await fetch(`https://x.com/i/api/1.1/friendships/show.json?${params.toString()}`, {
        headers: buildHeaders(),
        credentials: 'include'
      });
      if (!response.ok) {
        console.warn('[Twitter Ninja] friendships/show 失败:', response.status);
        return null;
      }
      const data = await response.json();
      const source = data?.relationship?.source ?? {};
      const target = data?.relationship?.target ?? {};
      return {
        userId: String(target.id ?? ''),
        name: target.name ?? screenName,
        handle: target.screen_name ?? screenName,
        bio: '',
        avatar: '',
        following: Boolean(source.following),
        followingKnown: typeof source.following === 'boolean',
        followedBy: Boolean(source.followed_by),
        blocking: Boolean(source.blocking),
        blockedBy: Boolean(source.blocked_by)
      };
    } catch (error) {
      console.warn('[Twitter Ninja] 关系查询异常:', error);
      return null;
    }
  }
  async getUserTweets(userId, count = 20) {
    await this.throttle();
    const result = await graphqlRequest('UserTweets', {
      userId,
      count,
      includePromotedContent: false,
      withQuickPromoteEligibilityTweetFields: false,
      withVoice: false,
      withV2Timeline: true
    });
    if (!result.ok || !result.data) return [];
    const timeline = result.data?.data?.user?.result?.timeline_v2?.timeline ?? result.data?.data?.user?.result?.timeline?.timeline;
    const tweets = [];
    for (const instruction of timeline?.instructions ?? []) {
      for (const entry of instruction?.entries ?? []) {
        const tweet = entry?.content?.itemContent?.tweet_results?.result;
        if (tweet) tweets.push(tweet.tweet ?? tweet);
      }
    }
    return tweets;
  }
  async setFavorite(tweetId, active) {
    return this.runMutation(active ? 'FavoriteTweet' : 'UnfavoriteTweet', {
      tweet_id: tweetId,
      dark_request: false
    });
  }
  async setFollowing(userId, following, handle) {
    if (!/^\d+$/.test(userId) || !getCsrfToken()) throw new Error(t('signIn'));
    const response = await fetch(`/i/api/1.1/friendships/${following ? 'create' : 'destroy'}.json`, {
      method: 'POST',
      headers: buildHeaders(),
      credentials: 'same-origin',
      body: new URLSearchParams({
        user_id: userId,
        include_following: '1',
        include_follow_request_sent: '1'
      })
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || data?.errors?.length) {
      throw new Error(data?.errors?.[0]?.message || `${t('failed', {
        action: t('follow')
      })} · HTTP ${response.status}`);
    }
    if (String(data?.id_str) === userId && (data.following === following || following && data.follow_request_sent === true)) {
      return {
        following: data.following === true,
        requested: data.follow_request_sent === true
      };
    }
    const fresh = await this.refreshProfile(handle);
    if (fresh?.userId === userId && (fresh.followingKnown && fresh.following === following || following && fresh.followRequested)) {
      return {
        following: fresh.following,
        requested: fresh.followRequested === true
      };
    }
    throw new Error(t('failed', {
      action: t('follow')
    }));
  }
  async setRetweet(tweetId, active) {
    return this.runPostAction(active ? 'CreateRetweet' : 'DeleteRetweet', tweetId);
  }
  async setBookmark(tweetId, active) {
    return this.runPostAction(active ? 'CreateBookmark' : 'DeleteBookmark', tweetId);
  }
  async runPostAction(operation, tweetId) {
    try {
      const confirmed = await sendPostAction(operation, tweetId);
      return {
        ok: confirmed,
        error: confirmed ? '' : t('unconfirmedAction', {
          action: operation
        })
      };
    } catch (error) {
      return {
        ok: false,
        error: String(error)
      };
    }
  }
  async runMutation(operationName, variables, options) {
    await this.throttle();
    const result = await graphqlMutation(operationName, variables, options);
    if (!result.ok) {
      console.warn('[Twitter Ninja] mutation 失败:', operationName, result.status, result.error);
      return {
        ok: false,
        error: result.error
      };
    }
    if (Array.isArray(result.data?.errors) && result.data.errors.length > 0) {
      const message = result.data.errors.map(item => item?.message ?? '').filter(Boolean).join('; ');
      return {
        ok: false,
        error: message || t('failed', {
          action: operationName
        })
      };
    }
    return {
      ok: true,
      error: ''
    };
  }
  patchProfile(screenName, partial) {
    const key = screenName.toLowerCase().replace(/^@/, '');
    const cached = this.profileCache.get(key);
    if (!cached?.value) return;
    this.profileCache.set(key, {
      at: cached.at,
      value: {
        ...cached.value,
        ...partial,
        handle: cached.value.handle || screenName
      }
    });
  }
  async refreshProfile(screenName) {
    const key = screenName.toLowerCase().replace(/^@/, '');
    const pending = this.profileInFlight.get(key);
    if (pending) await pending.catch(() => null);
    this.profileCache.delete(key);
    return this.getUserProfile(key);
  }
  async blockUser(userId) {
    return this.postAction('https://x.com/i/api/1.1/blocks/create.json', userId);
  }
  async unblockUser(userId) {
    return this.postAction('https://x.com/i/api/1.1/blocks/destroy.json', userId);
  }
  async postAction(url, userId) {
    if (!/^\d+$/.test(userId) || userId === getCurrentUserId()) return false;
    await this.throttle();
    if (!getCsrfToken()) {
      console.warn('[Twitter Ninja] 缺少 csrf token，动作已取消');
      return false;
    }
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: buildHeaders(),
        credentials: 'include',
        body: new URLSearchParams({
          user_id: userId
        })
      });
      if (!response.ok) {
        console.warn('[Twitter Ninja] 动作失败:', url, response.status);
      }
      if (!response.ok) return false;
      const user = await response.json();
      return user?.id_str === userId && !user.errors?.length;
    } catch (error) {
      console.error('[Twitter Ninja] 动作异常:', error);
      return false;
    }
  }
  clearProfileCache() {
    this.profileCache.clear();
  }
}
const twitterAPI = new XApiService();
;// ./projects/twitter-ninja/features/drawer/Author.tsx

const profilePath = handle => /^\w{1,20}$/.test(handle) ? `/${handle}` : undefined;
const AuthorAvatar = ({
  author
}) => {
  const image = /*#__PURE__*/external_React_default().createElement("img", {
    className: "tn-avatar",
    src: author.avatar || undefined,
    loading: "lazy",
    alt: ""
  });
  const href = profilePath(author.handle);
  if (!href) return image;
  return /*#__PURE__*/external_React_default().createElement("a", {
    className: "tn-avatar-link",
    "data-tn-avatar": author.handle,
    href: href,
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-label": `@${author.handle}`
  }, image);
};
const AuthorName = ({
  author,
  handle = false
}) => {
  const href = profilePath(author.handle);
  const label = handle ? href && `@${author.handle}` : author.name || author.handle;
  const className = handle ? 'tn-handle' : 'tn-name';
  return href ? /*#__PURE__*/external_React_default().createElement("a", {
    className: `tn-profile ${className}`,
    href: href,
    target: "_blank",
    rel: "noopener noreferrer"
  }, label) : /*#__PURE__*/external_React_default().createElement("span", {
    className: className
  }, label);
};
const bindGraftAuthors = graft => {
  for (const avatar of Array.from(graft.querySelectorAll('[data-testid="Tweet-User-Avatar"]'))) {
    const box = avatar.closest('[data-testid="quoteTweet"], div[role="link"]');
    const name = (box ?? graft).querySelector('[data-testid="User-Name"]');
    const container = avatar.querySelector('[data-testid^="UserAvatar-Container-"]');
    const handle = container?.getAttribute('data-testid')?.slice('UserAvatar-Container-'.length) ?? '';
    const href = profilePath(handle) ?? avatar.querySelector('a[href]')?.pathname;
    if (!href || !/^\/\w{1,20}$/.test(href)) continue;
    const configure = anchor => {
      anchor.setAttribute('data-tn-profile', '');
      anchor.href = href;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.tabIndex = 0;
      anchor.removeAttribute('aria-hidden');
    };
    const wrap = node => {
      const anchor = document.createElement('a');
      configure(anchor);
      anchor.className = 'tn-profile';
      node.replaceWith(anchor);
      anchor.append(node);
      return anchor;
    };
    const avatarLink = avatar.querySelector('a[href]') ?? wrap(avatar);
    configure(avatarLink);
    avatarLink.dataset.tnAvatar = href.slice(1);
    avatarLink.setAttribute('aria-label', `@${href.slice(1)}`);
    if (!name) continue;
    const links = Array.from(name.querySelectorAll('a[href]')).filter(link => link.pathname.toLowerCase() === href.toLowerCase());
    links.forEach(configure);
    if (!links.length && box) {
      const display = name.firstElementChild;
      if (display && !display.querySelector('time, a')) wrap(display);
      const tag = Array.from(name.querySelectorAll('span')).find(node => !node.childElementCount && node.textContent?.toLowerCase() === `@${href.slice(1).toLowerCase()}`);
      if (tag && !tag.closest('a')) wrap(tag);
    }
  }
};
;// ./projects/twitter-ninja/features/drawer/tweet-target.ts
const quoteSelector = '[data-testid="quoteTweet"], div[role="link"], a[href*="/status/"]:has([data-testid="tweetText"])';
const closestQuote = target => {
  const box = target.closest(quoteSelector);
  if (!box || box.closest('[data-testid="card.wrapper"]')) return null;
  return box.matches('[data-testid="quoteTweet"], a[href]') || box.querySelector('time, [data-testid="Tweet-User-Avatar"]') ? box : null;
};
const statusId = anchor => {
  const href = anchor?.getAttribute('href');
  if (!href) return '';
  try {
    const url = new URL(href, location.origin);
    if (!['https://x.com', 'https://twitter.com'].includes(url.origin)) return '';
    return url.pathname.match(/^\/(?:[\w]+|i\/web)\/status\/(\d+)(?:\/)?$/)?.[1] ?? '';
  } catch {
    return '';
  }
};
const quotedId = box => {
  const permalink = statusId(box) || statusId(box.querySelector('time')?.closest('a[href]') ?? null);
  if (permalink) return permalink;
  const media = box.querySelector('[data-testid="tweetPhoto"], [data-testid="videoPlayer"]')?.closest('a[href]');
  return media?.getAttribute('href')?.match(/^\/[\w]+\/status\/(\d+)\/(?:photo|video)\/\d+\/?$/)?.[1] ?? '';
};
const articleId = article => {
  for (const time of Array.from(article.querySelectorAll('time'))) {
    if (closestQuote(time)) continue;
    const id = statusId(time.closest('a[href]'));
    if (id) return id;
  }
  return '';
};
;// ./projects/twitter-ninja/features/drawer/page.ts





const cloneArticle = article => {
  const wrapper = document.createElement('div');
  wrapper.className = 'tn-graft';
  const clone = article.cloneNode(true);
  const outer = selector => Array.from(clone.querySelectorAll(selector)).find(node => !closestQuote(node));
  const initialBio = outer('[data-tn-timeline-bio]')?.textContent ?? '';
  clone.querySelectorAll('.tn-badge, [data-tn-timeline-bio], .tn-reveal, .tn-timeline-block').forEach(node => node.remove());
  for (const mark of ['data-tn-badge', 'data-tn-signature', 'data-tn-hidden']) {
    clone.querySelectorAll(`[${mark}]`).forEach(node => node.removeAttribute(mark));
  }
  clone.removeAttribute('id');
  clone.removeAttribute('tabindex');
  clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  clone.querySelectorAll('[role="group"]').forEach(group => {
    if (group.querySelector('[data-testid="reply"], [data-testid="like"], [data-testid="retweet"]')) {
      group.remove();
    }
  });
  clone.querySelectorAll('a[href$="/analytics"]').forEach(node => node.remove());
  clone.querySelectorAll('a[href]').forEach(node => {
    node.setAttribute('tabindex', '-1');
    node.setAttribute('rel', 'noopener noreferrer');
  });
  clone.querySelectorAll('video').forEach(node => {
    node.removeAttribute('autoplay');
    node.setAttribute('muted', 'true');
  });
  bindGraftAuthors(clone);
  const caret = outer('[data-testid="caret"]');
  const grok = outer('button[aria-label*="grok" i], [role="button"][aria-label*="grok" i]');
  const tools = document.createElement('span');
  tools.className = 'tn-graft-tools';
  const anchor = caret ?? grok;
  const name = outer('[data-testid="User-Name"]');
  const bio = document.createElement('div');
  bio.className = 'tn-graft-bio';
  if (name) {
    const identity = document.createElement('div');
    identity.className = 'tn-author-info';
    name.replaceWith(identity);
    identity.append(name, bio);
  }
  if (caret && grok) grok.remove();
  if (anchor) anchor.replaceWith(tools);
  wrapper.appendChild(clone);
  return {
    element: wrapper,
    tools: anchor ? tools : null,
    bio: name ? bio : null,
    initialBio
  };
};
const createPage = (initialId, article, quoteOf) => {
  const slots = article ? cloneArticle(article) : null;
  const graft = slots?.element ?? null;
  let requestToken = 0;
  const {
    store,
    setState
  } = (0,external_Reaxes_namespaceObject.createReaxable)({
    tweetId: initialId,
    focal: null,
    replies: [],
    cursor: '',
    hasMore: false,
    loading: false,
    loadingMore: false,
    error: ''
  });
  const seenCursors = new Set();
  let buffered = null;
  const loadPage = async (tweetId, cursor) => {
    const token = requestToken += 1;
    const isFirstPage = cursor.length === 0;
    setState(isFirstPage ? {
      loading: true,
      error: ''
    } : {
      loadingMore: true,
      error: ''
    });
    const result = !isFirstPage && buffered || (await twitterAPI.getTweetDetail(tweetId, cursor, store.replies.map(reply => reply.id)));
    if (token !== requestToken || store.tweetId !== tweetId) return;
    buffered = null;
    if (!result.ok) {
      setState({
        loading: false,
        loadingMore: false,
        error: result.error || t('failed', {
          action: t('replies')
        })
      });
      return;
    }
    const nextReplies = isFirstPage ? result.replies : [...store.replies, ...result.replies.filter(reply => !store.replies.some(item => item.id === reply.id))];
    const addedCount = isFirstPage ? result.replies.length : nextReplies.length - store.replies.length;
    const nextCursor = result.bottomCursor;
    const cursorAdvanced = Boolean(nextCursor) && nextCursor !== cursor && !seenCursors.has(nextCursor) && addedCount > 0;
    if (cursor) seenCursors.add(cursor);
    setState({
      focal: result.focal ?? store.focal,
      replies: nextReplies,
      cursor: cursorAdvanced ? nextCursor : '',
      hasMore: false,
      loading: false,
      loadingMore: false,
      error: ''
    });
    if (!cursorAdvanced || nextReplies.length >= 800) return;
    const ids = nextReplies.map(reply => reply.id);
    const next = await twitterAPI.getTweetDetail(tweetId, nextCursor, ids);
    if (token !== requestToken || store.tweetId !== tweetId) return;
    if (!next.ok) {
      setState({
        error: next.error || t('failed', {
          action: t('more')
        })
      });
      return;
    }
    const seenIds = new Set(ids);
    if (!next.replies.some(reply => !seenIds.has(reply.id))) {
      setState({
        cursor: ''
      });
      return;
    }
    buffered = next;
    setState({
      hasMore: true
    });
  };
  const loadMore = () => {
    if (store.loading || store.loadingMore) return;
    if (!store.cursor) return;
    void loadPage(store.tweetId, store.cursor);
  };
  const reload = async () => {
    const token = ++requestToken;
    seenCursors.clear();
    buffered = null;
    setState({
      replies: [],
      cursor: '',
      hasMore: false,
      loading: true,
      loadingMore: false,
      error: ''
    });
    if (!store.tweetId && quoteOf) {
      const parent = await twitterAPI.getTweetDetail(quoteOf);
      if (requestToken !== token) return;
      const id = parent.focal?.quote?.id;
      if (!id || id === quoteOf) {
        setState({
          loading: false,
          error: parent.error || t('unavailable')
        });
        return;
      }
      setState({
        tweetId: id
      });
    }
    await loadPage(store.tweetId, '');
  };
  void reload();
  return {
    store,
    graft,
    slots,
    loadMore,
    reload,
    dispose: () => {
      requestToken++;
    }
  };
};
;// ./projects/twitter-ninja/features/drawer/reaxel.ts



const reaxel_Drawer = (0,external_Reaxes_namespaceObject.reaxel)(() => {
  const pages = [];
  const {
    store,
    setState
  } = (0,external_Reaxes_namespaceObject.createReaxable)({
    depth: 0,
    closing: false
  });
  const close = () => {
    if (store.depth && !store.closing) setState({
      closing: true
    });
  };
  const finishClose = () => {
    if (!store.closing) return;
    pages.splice(0).forEach(page => page.dispose());
    setState({
      depth: 0,
      closing: false
    });
  };
  const open = (id, article, quoteOf) => {
    if (store.closing || !reaxel_Settings.store.enableDrawerView || !id && !quoteOf) return;
    if (id && pages[pages.length - 1]?.store.tweetId === id) return;
    pages.push(createPage(id, article, quoteOf));
    setState({
      depth: pages.length
    });
  };
  const back = () => {
    if (store.closing) return;
    if (store.depth <= 1) return close();
    pages.pop()?.dispose();
    setState({
      depth: pages.length
    });
  };
  return {
    store,
    pages,
    open,
    close,
    finishClose,
    back
  };
});
;// ./projects/twitter-ninja/core/theme.ts
const isDarkTheme = () => {
  try {
    const background = getComputedStyle(document.body).backgroundColor;
    const matched = background.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (matched) {
      const red = Number(matched[1]);
      const green = Number(matched[2]);
      const blue = Number(matched[3]);
      return red * 0.299 + green * 0.587 + blue * 0.114 < 128;
    }
  } catch {}
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};
;// ./projects/twitter-ninja/services/toast.service.ts
let container = null;
const ensureContainer = () => {
  if (container?.isConnected) return container;
  container = document.createElement('div');
  container.className = 'tn-toast-stack';
  container.id = 'twitter-ninja-toasts';
  document.body.appendChild(container);
  return container;
};
const showToast = (title, detail = '', timeout = 4200) => {
  if (!document.body) return;
  const host = ensureContainer();
  const node = document.createElement('div');
  node.className = 'tn-toast';
  const strong = document.createElement('strong');
  strong.textContent = title;
  node.appendChild(strong);
  if (detail) {
    const span = document.createElement('span');
    span.textContent = detail;
    node.appendChild(span);
  }
  host.appendChild(node);
  window.setTimeout(() => node.remove(), timeout);
};
;// ./projects/twitter-ninja/features/drawer/native-actions.ts


const likeSelector = 'button:is([data-testid="like"], [data-testid="unlike"])';
const bookmarkSelector = 'button:is([data-testid="bookmark"], [data-testid="removeBookmark"])';
const articleSelector = 'article[data-testid="tweet"]';
const watchedSelector = `${articleSelector}, ${likeSelector}, ${bookmarkSelector}, time`;
const listeners = new Set();
let observer;
let scheduled = false;
const read = article => {
  const button = selector => Array.from(article.querySelectorAll(selector)).find(node => node.closest('article') === article && !closestQuote(node));
  const like = button(likeSelector);
  const bookmark = button(bookmarkSelector);
  return {
    like,
    liked: like?.dataset.testid === 'unlike',
    bookmark,
    bookmarked: bookmark?.dataset.testid === 'removeBookmark'
  };
};
let indexed = new Map();
const refresh = () => {
  const next = new Map();
  for (const article of Array.from(document.querySelectorAll(articleSelector))) {
    if (article.closest('#twitter-ninja-root')) continue;
    const id = articleId(article);
    if (!id || next.has(id)) continue;
    const buttons = read(article);
    const prev = indexed.get(id);
    next.set(id, prev && prev.like === buttons.like && prev.liked === buttons.liked && prev.bookmark === buttons.bookmark && prev.bookmarked === buttons.bookmarked ? prev : buttons);
  }
  indexed = next;
  listeners.forEach(notify => notify());
};
const subscribe = notify => {
  listeners.add(notify);
  if (!observer) {
    observer = new MutationObserver(records => {
      if (scheduled || !records.some(record => {
        const target = record.target;
        if (!(target instanceof Element) || target.closest('#twitter-ninja-root')) return false;
        if (record.type === 'attributes') return target.matches(watchedSelector) || target.matches('a') && !!target.querySelector('time');
        return [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)].some(node => node instanceof Element && (node.matches(watchedSelector) || !!node.querySelector(watchedSelector)));
      })) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        if (observer) refresh();
      });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-testid', 'href']
    });
    refresh();
  }
  return () => {
    listeners.delete(notify);
    if (listeners.size) return;
    observer?.disconnect();
    observer = undefined;
    indexed.clear();
  };
};
const useNativeActions = id => (0,external_React_.useSyncExternalStore)(subscribe, () => indexed.get(id));
const activateNative = (button, id) => {
  const article = button?.closest(articleSelector);
  if (button?.isConnected && article && !article.closest('#twitter-ninja-root') && articleId(article) === id) button.click();
};
;// ./projects/twitter-ninja/features/drawer/optimistic-action.ts




const intents = new Map();
const optimistic_action_listeners = new Set();
const publish = () => optimistic_action_listeners.forEach(notify => notify());
const optimistic_action_subscribe = notify => {
  optimistic_action_listeners.add(notify);
  return () => {
    optimistic_action_listeners.delete(notify);
  };
};
const flush = async (action, id, intent) => {
  if (intent.saving) return;
  intent.saving = true;
  try {
    while (intent.desired !== intent.confirmed) {
      const target = intent.desired;
      const result = await (action === 'like' ? twitterAPI.setFavorite(id, target) : twitterAPI.setBookmark(id, target));
      if (!result.ok) throw new Error(result.error);
      intent.confirmed = target;
    }
  } catch (error) {
    if (intent.desired !== intent.confirmed) {
      intent.desired = intent.confirmed;
      publish();
      showToast(t('failed', {
        action: t(action)
      }), String(error));
    }
  } finally {
    intent.saving = false;
    if (intents.size > 200) {
      for (const [key, entry] of intents) {
        if (intents.size <= 200) break;
        if (!entry.saving && entry !== intent) intents.delete(key);
      }
    }
  }
};
const useOptimisticAction = (action, id, initial) => {
  const key = `${action}:${id}`;
  const active = (0,external_React_.useSyncExternalStore)(optimistic_action_subscribe, () => intents.get(key)?.desired ?? initial);
  const toggle = () => {
    const intent = intents.get(key) ?? {
      confirmed: initial,
      desired: initial,
      saving: false
    };
    intents.set(key, intent);
    intent.desired = !intent.desired;
    publish();
    void flush(action, id, intent);
  };
  return {
    active,
    toggle
  };
};
;// ./projects/twitter-ninja/features/drawer/quote-compose.ts



const quoteHref = (id, handle) => `https://x.com/${handle ? encodeURIComponent(handle) : 'i/web'}/status/${id}#tn-quote`;
const openRequestedQuote = () => {
  const id = location.pathname.match(/\/status\/(\d+)\/?$/)?.[1];
  if (!id || location.hash !== '#tn-quote') return;
  history.replaceState(history.state, '', location.pathname + location.search);
  let requested = false;
  const stop = () => {
    observer.disconnect();
    clearTimeout(timeout);
    window.removeEventListener('pointerdown', stop, true);
    window.removeEventListener('keydown', stop, true);
  };
  const advance = () => {
    if (!location.pathname.endsWith(`/status/${id}`)) return stop();
    if (!requested) {
      const article = Array.from(document.querySelectorAll('article[data-testid="tweet"]')).find(node => !node.closest('#twitter-ninja-root') && articleId(node) === id);
      const button = Array.from(article?.querySelectorAll('button[data-testid="retweet"], button[data-testid="unretweet"]') ?? []).find(node => !closestQuote(node) && !node.disabled);
      if (!button || document.querySelector('[role="menu"]')) return;
      requested = true;
      button.click();
    }
    const quote = document.querySelector('[role="menu"] a[role="menuitem"][href="/compose/post"]');
    if (quote) {
      stop();
      quote.click();
    }
  };
  const observer = new MutationObserver(advance);
  const timeout = window.setTimeout(() => {
    stop();
    showToast(t('failed', {
      action: t('quoteAction')
    }));
  }, 15000);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled', 'href', 'data-testid']
  });
  window.addEventListener('pointerdown', stop, true);
  window.addEventListener('keydown', stop, true);
  advance();
};
;// ./projects/twitter-ninja/features/drawer/RepostMenu.tsx




const RepostMenu = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  id,
  handle,
  active,
  onRepost,
  children
}) => {
  const [placement, setPlacement] = (0,external_React_.useState)(null);
  const root = (0,external_React_.useRef)(null);
  const trigger = (0,external_React_.useRef)(null);
  const first = (0,external_React_.useRef)(null);
  const menuId = (0,external_React_.useId)();
  const dismiss = () => {
    setPlacement(null);
    trigger.current?.focus({
      preventScroll: true
    });
  };
  (0,external_React_.useLayoutEffect)(() => {
    if (placement) first.current?.focus({
      preventScroll: true
    });
  }, [placement]);
  (0,external_React_.useEffect)(() => {
    if (!placement) return;
    const outside = event => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setPlacement(null);
    };
    const escape = event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    window.addEventListener('keydown', escape, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      window.removeEventListener('keydown', escape, true);
    };
  }, [placement]);
  return /*#__PURE__*/external_React_default().createElement("div", {
    ref: root,
    className: "tn-repost-anchor"
  }, /*#__PURE__*/external_React_default().createElement("button", {
    ref: trigger,
    type: "button",
    className: "tn-action",
    "data-tone": "retweet",
    "data-active": active,
    "aria-pressed": active,
    "aria-label": t('repost'),
    "aria-haspopup": "menu",
    "aria-expanded": !!placement,
    "aria-controls": placement ? menuId : undefined,
    onClick: event => setPlacement(placement ? null : innerHeight - event.currentTarget.getBoundingClientRect().bottom < 110 ? 'above' : 'below')
  }, children), placement && /*#__PURE__*/external_React_default().createElement("div", {
    id: menuId,
    role: "menu",
    "aria-label": t('repost'),
    className: "tn-repost-menu",
    "data-placement": placement,
    onKeyDown: event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const items = event.currentTarget.querySelectorAll('[role="menuitem"]');
      items[document.activeElement === items[0] ? 1 : 0].focus();
    }
  }, /*#__PURE__*/external_React_default().createElement("button", {
    ref: first,
    type: "button",
    role: "menuitem",
    onClick: () => {
      dismiss();
      onRepost();
    }
  }, t(active ? 'undoRepost' : 'repost')), /*#__PURE__*/external_React_default().createElement("a", {
    role: "menuitem",
    href: quoteHref(id, handle),
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: dismiss
  }, t('quoteAction'))));
});
;// ./projects/twitter-ninja/features/drawer/TweetActions.tsx








const formatCount = value => {
  return new Intl.NumberFormat(language(), {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value);
};
const ICONS = {
  reply: 'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z',
  retweet: 'M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z',
  like: 'M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
  liked: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54z',
  views: 'M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z',
  bookmark: 'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z',
  bookmarked: 'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z',
  share: 'M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z'
};
const Icon = ({
  name
}) => /*#__PURE__*/external_React_default().createElement("svg", {
  viewBox: "0 0 24 24",
  width: "18",
  height: "18",
  "aria-hidden": "true"
}, /*#__PURE__*/external_React_default().createElement("path", {
  d: ICONS[name],
  fill: "currentColor"
}));
const TweetActions = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  tweet,
  compact = false
}) => {
  const native = useNativeActions(tweet.id);
  const replyLike = useOptimisticAction('like', tweet.id, tweet.favorited);
  const liked = native?.like ? native.liked : replyLike.active;
  const likes = Math.max(0, tweet.likes + Number(liked) - Number(tweet.favorited));
  const [retweeted, setRetweeted] = (0,external_React_.useState)(tweet.retweeted);
  const [retweets, setRetweets] = (0,external_React_.useState)(tweet.retweetCount);
  const replyBookmark = useOptimisticAction('bookmark', tweet.id, tweet.bookmarked);
  const bookmarked = native?.bookmark ? native.bookmarked : replyBookmark.active;
  const retweetBusy = (0,external_React_.useRef)(false);
  const toggleRetweet = async () => {
    if (retweetBusy.current) return;
    retweetBusy.current = true;
    const next = !retweeted;
    setRetweeted(next);
    setRetweets(value => Math.max(0, value + (next ? 1 : -1)));
    try {
      const result = await twitterAPI.setRetweet(tweet.id, next);
      if (!result.ok) throw new Error(result.error);
      if (next) showToast(t('reposted'), `@${tweet.handle}`);
    } catch (error) {
      setRetweeted(!next);
      setRetweets(retweets);
      showToast(t('failed', {
        action: t('repost')
      }), String(error));
    } finally {
      retweetBusy.current = false;
    }
  };
  const share = async () => {
    const url = `https://x.com/${tweet.handle}/status/${tweet.id}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('copied'), url);
    } catch {
      showToast(t('failed', {
        action: t('share')
      }), url);
    }
  };
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-actions",
    "data-compact": compact ? 'true' : 'false'
  }, /*#__PURE__*/external_React_default().createElement("a", {
    href: `https://x.com/intent/tweet?in_reply_to=${encodeURIComponent(tweet.id)}`,
    target: "_blank",
    rel: "noopener noreferrer",
    className: "tn-action",
    "aria-label": t('reply'),
    title: `${t('reply')} · X`
  }, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-ring"
  }, /*#__PURE__*/external_React_default().createElement(Icon, {
    name: "reply"
  })), tweet.replyCount > 0 && /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-count"
  }, formatCount(tweet.replyCount))), /*#__PURE__*/external_React_default().createElement(RepostMenu, {
    id: tweet.id,
    handle: tweet.handle,
    active: retweeted,
    onRepost: toggleRetweet
  }, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-ring"
  }, /*#__PURE__*/external_React_default().createElement(Icon, {
    name: "retweet"
  })), retweets > 0 && /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-count"
  }, formatCount(retweets))), /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    className: "tn-action",
    "data-tone": "like",
    "data-active": liked ? 'true' : 'false',
    "aria-label": t('like'),
    "aria-pressed": liked,
    onClick: () => native?.like ? activateNative(native.like, tweet.id) : replyLike.toggle()
  }, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-ring"
  }, /*#__PURE__*/external_React_default().createElement(Icon, {
    name: liked ? 'liked' : 'like'
  })), /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-count tn-like-count"
  }, /*#__PURE__*/external_React_default().createElement("span", {
    "aria-hidden": "true",
    className: "tn-count-reserve"
  }, formatCount(Math.max(0, likes + (liked ? -1 : 1)))), /*#__PURE__*/external_React_default().createElement("span", null, likes > 0 ? formatCount(likes) : ''))), tweet.views > 0 && /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action tn-action-static",
    "aria-label": t('views')
  }, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-ring"
  }, /*#__PURE__*/external_React_default().createElement(Icon, {
    name: "views"
  })), /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-count"
  }, formatCount(tweet.views))), /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    className: "tn-action",
    "data-tone": "bookmark",
    "data-action-source": native?.bookmark ? 'native-button' : 'x-web-client',
    "data-active": bookmarked ? 'true' : 'false',
    "aria-label": t('bookmark'),
    title: t('bookmark'),
    "aria-pressed": bookmarked,
    onClick: () => native?.bookmark ? activateNative(native.bookmark, tweet.id) : replyBookmark.toggle()
  }, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-ring"
  }, /*#__PURE__*/external_React_default().createElement(Icon, {
    name: bookmarked ? 'bookmarked' : 'bookmark'
  }))), /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    className: "tn-action",
    "aria-label": t('copyLink'),
    title: t('copyLink'),
    onClick: share
  }, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-action-ring"
  }, /*#__PURE__*/external_React_default().createElement(Icon, {
    name: "share"
  }))));
});
;// ./projects/twitter-ninja/features/drawer/grok.ts

const openPostInGrok = postId => {
  const url = new URL('https://x.com/i/grok');
  url.searchParams.set('text', `${t('prompt')} https://x.com/i/web/status/${postId}`);
  window.open(url.href, '_blank', 'noopener,noreferrer');
};
;// ./projects/twitter-ninja/services/relationship.service.ts

const nativeStates = new Map();
const relationship_service_listeners = new Set();
const selector = 'button[data-testid$="-follow"], button[data-testid$="-unfollow"]';
let relationship_service_observer;
const relationshipStore = {
  resolve(handle, profile) {
    const native = nativeStates.get(handle.toLowerCase());
    return native && native.userId === profile.userId && Date.now() - native.observedAt < 300_000 ? {
      ...profile,
      following: native.following
    } : profile;
  },
  subscribe(listener) {
    relationship_service_listeners.add(listener);
    return () => {
      relationship_service_listeners.delete(listener);
    };
  },
  update(handle, userId, following) {
    const key = handle.toLowerCase();
    const previous = nativeStates.get(key);
    nativeStates.set(key, {
      userId,
      following,
      observedAt: Date.now()
    });
    twitterAPI.patchProfile(key, {
      following,
      followingKnown: true
    });
    if (previous?.following !== following || previous.userId !== userId) relationship_service_listeners.forEach(listener => listener(key));
  }
};
const mirror = button => {
  if (button.closest('#twitter-ninja-root')) return;
  const match = button.getAttribute('data-testid')?.match(/^(\d+)-(follow|unfollow)$/);
  const scope = button.closest('[data-testid="HoverCard"], [data-testid="UserCell"]');
  const handle = (button.getAttribute('aria-label')?.match(/@(\w{1,20})\b/)?.[1] ?? scope?.querySelector('[data-testid^="UserAvatar-Container-"]')?.getAttribute('data-testid')?.slice('UserAvatar-Container-'.length))?.toLowerCase();
  if (!match || !handle || !button.isConnected) return;
  relationshipStore.update(handle, match[1], match[2] === 'unfollow');
};
const scan = node => {
  if (!(node instanceof Element)) return;
  if (node.matches(selector)) mirror(node);
  node.querySelectorAll(selector).forEach(mirror);
};
const installRelationshipObserver = () => {
  if (relationship_service_observer) return;
  relationship_service_observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') {
        if (record.target instanceof Element && record.target.matches(selector)) mirror(record.target);
      } else record.addedNodes.forEach(scan);
    }
  });
  relationship_service_observer.observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-testid', 'aria-label']
  });
  if (document.documentElement) scan(document.documentElement);
};
;// ./projects/twitter-ninja/services/known-followers.ts


const cache = new Map();
function getKnownFollowers(userId) {
  if (!/^\d+$/.test(userId)) return Promise.resolve(null);
  const key = `${getCurrentUserId()}:${userId}`;
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.result;
  const client = getPageClient('get');
  if (!client) return Promise.resolve(null);
  const result = client.get('friends/following/list', {
    include_profile_interstitial_type: 1,
    include_blocking: 1,
    include_blocked_by: 1,
    include_followed_by: 1,
    include_want_retweets: 1,
    include_mute_edge: 1,
    include_can_dm: 1,
    include_can_media_tag: 1,
    include_ext_is_blue_verified: 1,
    include_ext_verified_type: 1,
    include_ext_profile_image_shape: 1,
    skip_status: 1,
    cursor: -1,
    user_id: userId,
    count: 3,
    with_total_count: true
  }, {}).then(data => {
    if (!Array.isArray(data?.users) || typeof data.total_count !== 'number') throw Error('Missing follower context');
    const users = [];
    for (const user of data.users.slice(0, 3)) {
      if (!user?.name || !user.profile_image_url_https) continue;
      users.push({
        name: user.name,
        avatar: user.profile_image_url_https
      });
    }
    return {
      users,
      total: Math.max(0, data.total_count - (data.users.length - users.length))
    };
  }).catch(() => {
    cache.delete(key);
    return null;
  });
  cache.set(key, {
    expires: Date.now() + 300_000,
    result
  });
  if (cache.size > 100) cache.delete(cache.keys().next().value);
  return result;
}
;// ./projects/twitter-ninja/features/drawer/AuthorHoverCard.tsx
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }








const profileLink = {
  target: '_blank',
  rel: 'noopener noreferrer'
};
const KnownFollowerRow = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  userId,
  href
}) => {
  const [group, setGroup] = (0,external_React_.useState)(null);
  (0,external_React_.useEffect)(() => {
    let active = true;
    void getKnownFollowers(userId).then(result => {
      if (active) setGroup(result);
    });
    return () => {
      active = false;
    };
  }, [userId]);
  if (!group?.total || !group.users.length) return null;
  const labels = group.users.slice(0, group.total > 3 ? 2 : group.total).map(user => user.name);
  if (group.total > 3) labels.push(t('otherFollowers', {
    n: (group.total - 2).toLocaleString(language())
  }));
  return /*#__PURE__*/external_React_default().createElement("a", _extends({
    className: "tn-known-followers",
    href: `${href}/followers_you_follow`
  }, profileLink, {
    "aria-label": t('knownFollowers')
  }), /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-known-avatars",
    "aria-hidden": "true"
  }, group.users.map((user, index) => /*#__PURE__*/external_React_default().createElement("img", {
    key: index,
    style: {
      zIndex: group.users.length - index
    },
    src: user.avatar,
    alt: ""
  }))), /*#__PURE__*/external_React_default().createElement("span", null, t('followedByNames', {
    names: new Intl.ListFormat(language(), {
      type: 'conjunction'
    }).format(labels)
  })));
});
const Bio = ({
  text
}) => /*#__PURE__*/external_React_default().createElement((external_React_default()).Fragment, null, text.split(/(https?:\/\/[^\s<>]+|@[A-Za-z0-9_]{1,20}|#[\p{L}\p{N}_]+)/gu).map((part, index) => {
  const href = /^https?:\/\//.test(part) ? part : part.startsWith('@') ? `/${part.slice(1)}` : part.startsWith('#') ? `/hashtag/${encodeURIComponent(part.slice(1))}` : null;
  return href ? /*#__PURE__*/external_React_default().createElement("a", _extends({
    key: index,
    href: href
  }, profileLink), part) : part;
}));
const Profile = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  handle,
  author
}) => {
  const [profile, setProfile] = (0,external_React_.useState)(null);
  const [intent, setIntent] = (0,external_React_.useState)(null);
  const busy = (0,external_React_.useRef)(false);
  const [loaded, setLoaded] = (0,external_React_.useState)(false);
  (0,external_React_.useEffect)(() => {
    let alive = true;
    const refresh = async () => {
      const result = await twitterAPI.getUserProfile(handle);
      if (!alive) return;
      setProfile(result && {
        ...result,
        ...relationshipStore.resolve(handle, result)
      });
      setLoaded(true);
    };
    void refresh();
    const unsubscribe = relationshipStore.subscribe(key => {
      if (key === handle.toLowerCase()) void refresh();
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, [handle]);
  const toggle = async () => {
    if (!profile || busy.current || profile.followRequested) return;
    busy.current = true;
    const next = !profile.following;
    setIntent(next ? profile.protected ? 'requested' : 'following' : 'follow');
    try {
      const result = await twitterAPI.setFollowing(profile.userId, next, handle);
      twitterAPI.patchProfile(handle, {
        followRequested: result.requested
      });
      relationshipStore.update(handle, profile.userId, result.following);
      setProfile(current => current && {
        ...current,
        following: result.following,
        followingKnown: true,
        followRequested: result.requested
      });
    } catch (error) {
      showToast(t('failed', {
        action: t('follow')
      }), error instanceof Error ? error.message : String(error));
    } finally {
      busy.current = false;
      setIntent(null);
    }
  };
  const href = `/${handle}`;
  const avatar = profile?.avatar || author?.avatar;
  const viewer = getCurrentUserId();
  const followLabel = intent ?? (profile?.followRequested ? 'requested' : profile?.following ? 'following' : 'follow');
  return /*#__PURE__*/external_React_default().createElement((external_React_default()).Fragment, null, /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-hover-top"
  }, /*#__PURE__*/external_React_default().createElement("a", _extends({
    href: href
  }, profileLink, {
    "aria-label": `@${handle}`
  }), /*#__PURE__*/external_React_default().createElement("img", {
    className: "tn-avatar",
    src: avatar || undefined,
    alt: ""
  })), profile && !profile.blocking && !profile.blockedBy && getCurrentScreenName().toLowerCase() !== handle.toLowerCase() && /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    "aria-disabled": intent !== null || profile.followRequested,
    "aria-busy": intent !== null,
    "data-following": followLabel === 'following',
    onClick: toggle
  }, t(followLabel))), /*#__PURE__*/external_React_default().createElement("a", _extends({
    className: "tn-hover-name",
    href: href
  }, profileLink), profile?.name || author?.name || handle, profile?.verified && /*#__PURE__*/external_React_default().createElement("span", {
    "aria-label": t('verified')
  }, " \u2713")), /*#__PURE__*/external_React_default().createElement("a", _extends({
    className: "tn-handle",
    href: href
  }, profileLink), "@", handle), profile?.followedBy && /*#__PURE__*/external_React_default().createElement("small", null, t('followsYou')), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-hover-bio"
  }, /*#__PURE__*/external_React_default().createElement(Bio, {
    text: profile?.bio || author?.bio || ''
  })), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-hover-stats"
  }, profile?.followingCount != null && /*#__PURE__*/external_React_default().createElement("a", _extends({
    href: `${href}/following`
  }, profileLink), /*#__PURE__*/external_React_default().createElement("b", null, profile.followingCount.toLocaleString(language())), " ", t('following')), profile?.followersCount != null && /*#__PURE__*/external_React_default().createElement("a", _extends({
    href: `${href}/verified_followers`
  }, profileLink), /*#__PURE__*/external_React_default().createElement("b", null, profile.followersCount.toLocaleString(language())), " ", t('followers')), loaded && !profile && /*#__PURE__*/external_React_default().createElement("a", _extends({
    href: href
  }, profileLink), t('viewProfile'))), viewer && profile && viewer !== profile.userId && !profile.blockedBy && !profile.blocking && !profile.withheld && (profile.following || profile.protected === false) && /*#__PURE__*/external_React_default().createElement(KnownFollowerRow, {
    key: profile.userId,
    userId: profile.userId,
    href: href
  }), /*#__PURE__*/external_React_default().createElement("a", _extends({
    className: "tn-summary-link",
    href: `/i/grok?text=${encodeURIComponent(`${t('profileSummary')}: @${handle}`)}`
  }, profileLink), t('profileSummary'), " \xB7 Grok"));
});
const AuthorHoverCard = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  page
}) => {
  const host = (0,external_React_.useRef)(null);
  const [anchor, setAnchor] = (0,external_React_.useState)(null);
  (0,external_React_.useEffect)(() => {
    const drawer = host.current?.closest('aside');
    if (!drawer) return;
    let timer = 0;
    let current = null;
    const clear = () => window.clearTimeout(timer);
    const close = () => {
      clear();
      current = null;
      setAnchor(null);
    };
    const move = target => {
      clear();
      if (target instanceof Node && host.current?.contains(target)) return;
      const next = target instanceof Element ? target.closest('a[data-tn-avatar]') : null;
      if (!next || !drawer.contains(next)) {
        timer = window.setTimeout(() => {
          if (host.current?.matches(':hover, :focus-within')) return;
          close();
        }, 220);
      } else if (next !== current) {
        timer = window.setTimeout(() => {
          current = next;
          setAnchor(next);
        }, 350);
      }
    };
    const enter = event => {
      if ('pointerType' in event && event.pointerType === 'touch') return;
      move(event.target);
    };
    const leave = event => move(event.relatedTarget);
    const escape = event => {
      if (event.key !== 'Escape' || !current) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    const scroll = event => {
      if (host.current?.matches(':focus-within') || event.target instanceof Node && host.current?.contains(event.target)) return;
      close();
    };
    drawer.addEventListener('pointerover', enter);
    drawer.addEventListener('pointerout', leave);
    drawer.addEventListener('focusin', enter);
    drawer.addEventListener('focusout', leave);
    drawer.addEventListener('scroll', scroll, true);
    window.addEventListener('keydown', escape, true);
    window.addEventListener('resize', close);
    return () => {
      clear();
      drawer.removeEventListener('pointerover', enter);
      drawer.removeEventListener('pointerout', leave);
      drawer.removeEventListener('focusin', enter);
      drawer.removeEventListener('focusout', leave);
      drawer.removeEventListener('scroll', scroll, true);
      window.removeEventListener('keydown', escape, true);
      window.removeEventListener('resize', close);
    };
  }, []);
  (0,external_React_.useLayoutEffect)(() => {
    const card = host.current;
    if (!card || !anchor) return;
    const position = () => {
      const rect = anchor.getBoundingClientRect();
      card.style.left = `${Math.max(8, Math.min(innerWidth - card.offsetWidth - 8, rect.left + rect.width / 2 - card.offsetWidth / 2))}px`;
      const below = rect.bottom + 4;
      card.style.top = `${Math.max(8, below + card.offsetHeight <= innerHeight - 8 ? below : rect.top - card.offsetHeight - 4)}px`;
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(card);
    return () => observer.disconnect();
  }, [anchor]);
  const handle = anchor?.dataset.tnAvatar;
  const {
    focal,
    replies
  } = page.store;
  const author = handle && [focal, focal?.quote, ...replies, ...replies.map(reply => reply.quote)].find(item => item?.handle.toLowerCase() === handle.toLowerCase());
  return /*#__PURE__*/external_React_default().createElement("div", {
    ref: host,
    hidden: !handle,
    role: "dialog",
    "aria-label": `${t('profile')}: @${handle || ''}`,
    className: "tn-hover-card"
  }, handle && /*#__PURE__*/external_React_default().createElement(Profile, {
    key: handle,
    handle: handle,
    author: author || undefined
  }));
});
;// ./projects/twitter-ninja/node_modules/lucide-react/dist/esm/shared/src/utils.js
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */

const toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();


//# sourceMappingURL=utils.js.map

;// ./projects/twitter-ninja/node_modules/lucide-react/dist/esm/defaultAttributes.js
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */

var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};


//# sourceMappingURL=defaultAttributes.js.map

;// ./projects/twitter-ninja/node_modules/lucide-react/dist/esm/Icon.js
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */





const Icon_Icon = (0,external_React_.forwardRef)(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => {
    return (0,external_React_.createElement)(
      "svg",
      {
        ref,
        ...defaultAttributes,
        width: size,
        height: size,
        stroke: color,
        strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
        className: mergeClasses("lucide", className),
        ...rest
      },
      [
        ...iconNode.map(([tag, attrs]) => (0,external_React_.createElement)(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);


//# sourceMappingURL=Icon.js.map

;// ./projects/twitter-ninja/node_modules/lucide-react/dist/esm/createLucideIcon.js
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */





const createLucideIcon = (iconName, iconNode) => {
  const Component = (0,external_React_.forwardRef)(
    ({ className, ...props }, ref) => (0,external_React_.createElement)(Icon_Icon, {
      ref,
      iconNode,
      className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
      ...props
    })
  );
  Component.displayName = `${iconName}`;
  return Component;
};


//# sourceMappingURL=createLucideIcon.js.map

;// ./projects/twitter-ninja/node_modules/lucide-react/dist/esm/icons/lock-open.js
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */



const LockOpen = createLucideIcon("LockOpen", [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 9.9-1", key: "1mm8w8" }]
]);


//# sourceMappingURL=lock-open.js.map

;// ./projects/twitter-ninja/node_modules/lucide-react/dist/esm/icons/ban.js
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */



const Ban = createLucideIcon("Ban", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m4.9 4.9 14.2 14.2", key: "1m5liu" }]
]);


//# sourceMappingURL=ban.js.map

;// ./projects/twitter-ninja/node_modules/lucide-react/dist/esm/icons/ellipsis.js
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */



const Ellipsis = createLucideIcon("Ellipsis", [
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
  ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
  ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
]);


//# sourceMappingURL=ellipsis.js.map

;// ./projects/twitter-ninja/platform/x/page-runtime.ts
let loader;
function pageModules() {
  if (!loader) {
    const page = typeof unsafeWindow === 'undefined' ? document.defaultView : unsafeWindow;
    const chunks = page && Reflect.get(page, 'webpackChunk_twitter_responsive_web');
    if (Array.isArray(chunks)) chunks.push([[`tn-runtime-${crypto.randomUUID()}`], {}, load => {
      loader = load;
    }]);
  }
  if (!loader) throw Error('X page runtime unavailable');
  return loader;
}
function pageContext() {
  const source = document.querySelector('#react-root main') ?? document.querySelector('main');
  const key = source && Object.keys(source).find(name => name.startsWith('__reactFiber$'));
  let owner = source && key ? Reflect.get(source, key) : undefined;
  const providers = new Map();
  let store;
  while (owner) {
    const type = owner.type;
    if (type?.$$typeof === Symbol.for('react.context') && type.Provider && !providers.has(type.Provider)) {
      const value = owner.memoizedProps?.value;
      providers.set(type.Provider, value);
      if (!store && typeof value?.store?.getState === 'function') store = value.store;
    }
    owner = owner.return;
  }
  if (!store) throw Error('X page context unavailable');
  return {
    providers,
    store
  };
}
;// ./projects/twitter-ninja/platform/x/block-actions.ts


function xActionError(action, cause) {
  const error = cause;
  const detail = error?.errors?.[0] ?? error?.response?.data?.errors?.[0];
  const status = error?.status ?? error?.statusCode ?? error?.response?.status;
  const code = detail?.code ?? error?.code;
  const message = detail?.message ?? error?.message ?? (typeof cause === 'string' ? cause : '');
  return Error([action, status && `HTTP ${status}`, code && `X ${code}`, message.slice(0, 250)].filter(Boolean).join(' · '));
}
function blockActions() {
  const {
    store
  } = pageContext();
  const users = pageModules()(41738)?.Ay;
  if (!['select', 'fetchOneIfNeeded', 'block', 'unblock'].every(key => typeof users?.[key] === 'function')) throw Error('X block actions unavailable');
  const read = id => {
    const user = users.select(store.getState(), id);
    return user?.id_str === id && typeof user.blocking === 'boolean' ? user.blocking : undefined;
  };
  return {
    read,
    readMuted(id) {
      const user = users.select(store.getState(), id);
      return user?.id_str === id && typeof user.muting === 'boolean' ? user.muting : undefined;
    },
    subscribe: store.subscribe,
    async set(id, blocked, valid) {
      const viewer = getCurrentUserId();
      if (!viewer || id === viewer || !/^\d+$/.test(id)) throw Error('Invalid block target');
      if (read(id) === undefined) {
        try {
          await store.dispatch(users.fetchOneIfNeeded(id));
        } catch (error) {
          throw xActionError('X · user lookup', error);
        }
      }
      const previous = read(id);
      if (previous === undefined || getCurrentUserId() !== viewer || !valid()) throw Error('X block target unavailable');
      if (previous !== blocked) {
        try {
          await store.dispatch(blocked ? users.block(id, {}) : users.unblock(id, {}));
        } catch (error) {
          throw xActionError(blocked ? 'X · block' : 'X · unblock', error);
        }
      }
      return read(id) === blocked;
    }
  };
}
;// ./projects/twitter-ninja/platform/x/post-menu.ts


const pending = new WeakMap();
function loadOnce(store, key, fetch) {
  const requests = pending.get(store) ?? new Map();
  pending.set(store, requests);
  let request = requests.get(key);
  if (!request) {
    request = Promise.resolve().then(fetch).finally(() => requests.delete(key));
    requests.set(key, request);
  }
  return request;
}
function isPostMenuCached(id, authorId) {
  const {
    store
  } = pageContext();
  const entities = pageModules()(140401).A;
  const state = store.getState();
  const tweet = entities.selectHydrated(state, id);
  const rootId = tweet?.conversation_id_str;
  return tweet?.id_str === id && tweet.user?.id_str === authorId && (!getCurrentUserId() || !rootId || rootId === id || !!entities.selectHydrated(state, rootId)?.user?.id_str);
}
async function mountPostMenu(host, id, authorId, focal, signal, onReady, onError) {
  const load = pageModules();
  const react = load(174394);
  const renderer = load(267288);
  const Menu = load(432623).A;
  const entities = load(140401).A;
  const {
    providers,
    store
  } = pageContext();
  const viewer = getCurrentUserId();
  const ensure = key => loadOnce(store, `${viewer}:${key}`, () => store.dispatch(entities.fetchOneIfNeeded(key)));
  if (!entities.selectHydrated(store.getState(), id)?.user?.id_str) await ensure(id);
  if (signal.aborted) return;
  const tweet = entities.selectHydrated(store.getState(), id);
  if (tweet?.id_str !== id || !authorId || tweet.user?.id_str !== authorId) throw Error('X menu target mismatch');
  const rootId = tweet.conversation_id_str || id;
  if (viewer && rootId !== id && !entities.selectHydrated(store.getState(), rootId)?.user?.id_str) await ensure(rootId);
  if (signal.aborted || !host.isConnected) return;
  const NativeMenu = () => {
    const state = react.useSyncExternalStore(store.subscribe, store.getState);
    const current = entities.selectHydrated(state, id);
    if (current?.id_str !== id || current.user?.id_str !== authorId) return null;
    const ownPost = !!viewer && viewer === authorId && !current.in_reply_to_status_id_str && !current.community_id_str;
    return react.createElement(Menu, {
      tweet: current,
      withMuteConversation: true,
      withViewHiddenReplies: focal || !!current.hasModeratedReplies,
      withHideReply: !!viewer && entities.selectHydrated(state, rootId)?.user?.id_str === viewer,
      withAddContentDisclosure: ownPost,
      withChangeConversationControls: ownPost,
      isPinned: load(553842).bo(state, id),
      isActiveCreator: load(704098).Fm(state),
      isNsfwUser: load(314896).eN(state),
      withCommunityModerationAuthority: load(880611).Y9(load(730518).hz(state, current)?.role)
    });
  };
  let tree = react.createElement(NativeMenu);
  for (const [provider, value] of providers) tree = react.createElement(provider, {
    value
  }, tree);
  const root = renderer.createRoot(host, {
    onUncaughtError: onError
  });
  const observer = new MutationObserver(() => {
    const button = host.querySelector('button[data-testid="caret"]');
    if (!button) return;
    observer.disconnect();
    if (!signal.aborted) onReady(button);
  });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    queueMicrotask(() => root.unmount());
  }, {
    once: true
  });
  observer.observe(host, {
    subtree: true,
    childList: true
  });
  root.render(tree);
}
;// ./projects/twitter-ninja/features/drawer/ItemTools.tsx











const pendingBlocks = new Set();
const noSubscription = () => () => {};
const QuickBlock = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  tweet,
  validate
}) => {
  const [saving, setSaving] = (0,external_React_.useState)(false);
  const id = tweet.authorId;
  const viewer = getCurrentUserId();
  let actions;
  try {
    actions = blockActions();
  } catch {}
  const live = (0,external_React_.useSyncExternalStore)(actions?.subscribe ?? noSubscription, () => actions?.read(id));
  const blocked = live ?? tweet.authorBlocked;
  (0,external_React_.useEffect)(() => {
    if (live === undefined) return;
    twitterAPI.patchProfile(tweet.handle, {
      blocking: live
    });
    if (!live && reaxel_Settings.isInBlockList(id)) reaxel_Settings.removeFromBlockList(id);
  }, [live, tweet.handle, id]);
  if (!reaxel_Settings.store.showQuickBlock || !viewer || viewer === id || !/^\d+$/.test(id) || !tweet.handle) return null;
  const label = `${t(blocked ? 'unblock' : 'quickBlock')} · @${tweet.handle}`;
  const block = async button => {
    if (pendingBlocks.has(id) || validate && !validate()) return;
    pendingBlocks.add(id);
    setSaving(true);
    try {
      if (!(await (actions ?? blockActions()).set(id, !blocked, () => button.isConnected && (validate?.() ?? true)))) throw Error(t('unconfirmedAction', {
        action: label
      }));
      twitterAPI.patchProfile(tweet.handle, blocked ? {
        blocking: false
      } : {
        blocking: true,
        following: false
      });
      if (blocked) reaxel_Settings.removeFromBlockList(id);else reaxel_Settings.addToBlockList(id);
      showToast(t(blocked ? 'unblocked' : 'blocked'), `@${tweet.handle}`);
    } catch (error) {
      showToast(t('failed', {
        action: label
      }), String(error));
    } finally {
      pendingBlocks.delete(id);
      setSaving(false);
    }
  };
  return /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    className: "tn-item-icon tn-quick-block",
    "data-author-id": id,
    "aria-pressed": blocked,
    disabled: saving,
    "aria-label": label,
    title: label,
    onClick: event => {
      event.stopPropagation();
      void block(event.currentTarget);
    }
  }, blocked ? /*#__PURE__*/external_React_default().createElement(LockOpen, {
    size: 18
  }) : /*#__PURE__*/external_React_default().createElement(Ban, {
    size: 18
  }));
});
const PostMore = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  tweet,
  focal
}) => {
  const host = (0,external_React_.useRef)(null);
  const activate = (0,external_React_.useRef)(null);
  const intent = (0,external_React_.useRef)(false);
  const [waiting, setWaiting] = (0,external_React_.useState)(false);
  const dismiss = () => {
    intent.current = false;
    setWaiting(false);
  };
  (0,external_React_.useEffect)(() => {
    if (!waiting) return;
    const outside = event => {
      if (event.target instanceof Node && !host.current?.parentElement?.contains(event.target)) dismiss();
    };
    const escape = event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      host.current?.parentElement?.querySelector('.tn-item-icon')?.focus();
      dismiss();
    };
    window.addEventListener('keydown', escape, true);
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    return () => {
      window.removeEventListener('keydown', escape, true);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
    };
  }, [waiting]);
  const [ready, setReady] = (0,external_React_.useState)(false);
  const id = tweet?.id;
  const authorId = tweet?.authorId;
  (0,external_React_.useEffect)(() => {
    setReady(false);
    dismiss();
    const node = host.current;
    if (!node || !id || !authorId) return;
    let request;
    const prepare = () => {
      if (request) return;
      const controller = new AbortController();
      request = controller;
      const fail = reason => {
        if (controller.signal.aborted) return;
        controller.abort();
        request = undefined;
        setReady(false);
        if (intent.current) showToast(t('failed', {
          action: t('postMore')
        }), String(reason ?? 'X menu did not mount'));
        dismiss();
      };
      const timeout = window.setTimeout(fail, 12000);
      controller.signal.addEventListener('abort', () => clearTimeout(timeout), {
        once: true
      });
      void mountPostMenu(node, id, authorId, focal, controller.signal, button => {
        clearTimeout(timeout);
        setReady(true);
        if (intent.current && node.isConnected && !node.closest('[hidden], [inert]') && !document.querySelector('.tn-panel-layer')) {
          button.focus({
            preventScroll: true
          });
          button.click();
        }
        dismiss();
      }, fail).catch(fail);
    };
    activate.current = () => {
      intent.current = true;
      setWaiting(true);
      prepare();
    };
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      try {
        if (isPostMenuCached(id, authorId)) prepare();
      } catch {}
    });
    observer.observe(node.parentElement);
    return () => {
      observer.disconnect();
      request?.abort();
      activate.current = null;
    };
  }, [id, authorId, focal]);
  return /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-more-host",
    "data-post-id": tweet?.id,
    "data-ready": ready
  }, /*#__PURE__*/external_React_default().createElement("span", {
    ref: host
  }), !ready && /*#__PURE__*/external_React_default().createElement("button", {
    className: "tn-item-icon",
    type: "button",
    disabled: !id || !authorId,
    title: t('postMore'),
    "aria-label": t('postMore'),
    "aria-haspopup": "menu",
    "aria-expanded": waiting,
    onClick: () => activate.current?.()
  }, /*#__PURE__*/external_React_default().createElement(Ellipsis, {
    size: 18
  })), waiting && !ready && /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-repost-menu tn-more-pending",
    role: "menu",
    "aria-label": t('postMore'),
    onClick: event => event.stopPropagation()
  }, tweet && /^\w{1,20}$/.test(tweet.handle) && /*#__PURE__*/external_React_default().createElement("a", {
    role: "menuitem",
    href: `/${tweet.handle}`,
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: dismiss
  }, t('viewProfile'), " \xB7 @", tweet.handle), /*#__PURE__*/external_React_default().createElement("button", {
    role: "menuitem",
    type: "button",
    disabled: true
  }, t('loadingPostActions'))));
});
const ItemTools = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  tweet,
  focal = false
}) => /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-item-tools",
  "aria-busy": !tweet
}, reaxel_Settings.store.showQuickBlock && getCurrentUserId() && /*#__PURE__*/external_React_default().createElement("span", {
  className: "tn-block-cell"
}, tweet ? /*#__PURE__*/external_React_default().createElement(QuickBlock, {
  tweet: tweet
}) : /*#__PURE__*/external_React_default().createElement("button", {
  type: "button",
  className: "tn-item-icon",
  disabled: true,
  "aria-label": t('quickBlock')
}, /*#__PURE__*/external_React_default().createElement(Ban, {
  size: 18
}))), /*#__PURE__*/external_React_default().createElement("button", {
  type: "button",
  className: "tn-item-icon",
  "data-tone": "grok",
  disabled: !tweet,
  title: t('analyze'),
  "aria-label": t('analyze'),
  onClick: () => tweet && openPostInGrok(tweet.id)
}, /*#__PURE__*/external_React_default().createElement("svg", {
  viewBox: "0 0 33 32",
  width: "19",
  height: "19",
  fill: "currentColor",
  "aria-hidden": "true"
}, /*#__PURE__*/external_React_default().createElement("path", {
  d: "M12.745 20.54l10.97-8.19c.539-.4 1.307-.244 1.564.38 1.349 3.288.746 7.241-1.938 9.955-2.683 2.714-6.417 3.31-9.83 1.954l-3.728 1.745c5.347 3.697 11.84 2.782 15.898-1.324 3.219-3.255 4.216-7.692 3.284-11.693l.008.009c-1.351-5.878.332-8.227 3.782-13.031L33 0l-4.54 4.59v-.014L12.743 20.544m-2.263 1.987c-3.837-3.707-3.175-9.446.1-12.755 2.42-2.449 6.388-3.448 9.852-1.979l3.72-1.737c-.67-.49-1.53-1.017-2.515-1.387-4.455-1.854-9.789-.931-13.41 2.728-3.483 3.523-4.579 8.94-2.697 13.561 1.405 3.454-.899 5.898-3.22 8.364C1.49 30.2.666 31.074 0 32l10.478-9.466"
}))), /*#__PURE__*/external_React_default().createElement(PostMore, {
  tweet: tweet,
  focal: focal
})));
;// ./projects/twitter-ninja/features/hidden-content/search-replies.tsx








function searchPages(id, viewer) {
  const {
    store,
    setState
  } = (0,external_Reaxes_namespaceObject.createReaxable)({
    replies: [],
    cursor: '',
    loading: false,
    error: '',
    started: false
  });
  const seen = new Set();
  const load = async () => {
    if (store.loading || !reaxel_Settings.store.showBlockedMutedReplies || !canRevealReplies() || searchGate.viewer !== viewer) return;
    const cursor = store.cursor;
    setState({
      loading: true,
      started: true,
      error: ''
    });
    try {
      const operation = pageModules()(808098);
      if (operation?.operationName !== 'SearchTimeline') throw Error();
      const client = pageContext().store.dispatch((_dispatch, _getState, extra) => extra.api.apiClient);
      const data = await client.graphQL(operation, {
        rawQuery: `conversation_id:${id}`,
        count: 40,
        product: 'Latest',
        querySource: 'typed_query',
        ...(cursor && {
          cursor
        })
      }, errors => Boolean(errors?.length));
      const {
        replies,
        next
      } = parseReplySearch(data, id);
      seen.add(cursor);
      setState({
        replies: mergeReplies(store.replies, replies),
        cursor: seen.has(next) ? '' : next
      });
    } catch (error) {
      setState({
        error: xActionError('SearchTimeline', error).message
      });
    } finally {
      setState({
        loading: false
      });
    }
  };
  return {
    store,
    load
  };
}
const search_replies_cache = new Map();
function useReplySearch(id, active = true) {
  const viewer = active && id && reaxel_Settings.store.showBlockedMutedReplies && canRevealReplies() ? searchGate.viewer : '';
  const search = (0,external_React_.useMemo)(() => {
    if (!viewer || !/^\d+$/.test(id)) return;
    const now = Date.now();
    for (const [key, item] of search_replies_cache) if (now - item.at > 60000 && !item.search.store.loading) search_replies_cache.delete(key);
    const key = `${viewer}:${id}`;
    if (!search_replies_cache.has(key)) search_replies_cache.set(key, {
      search: searchPages(id, viewer),
      at: now
    });
    return search_replies_cache.get(key).search;
  }, [id, viewer]);
  (0,external_React_.useEffect)(() => {
    if (search && !search.store.started) void search.load();
  }, [search]);
  return search;
}
function mergeReplies(detail, search = []) {
  const ids = new Set(detail.map(reply => reply.id));
  const merged = [...detail];
  for (const reply of search) if (!ids.has(reply.id)) {
    ids.add(reply.id);
    merged.push(reply);
  }
  return merged;
}
const SearchStatus = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  search
}) => {
  const end = (0,external_React_.useRef)(null);
  const cursor = search?.store.cursor;
  const failed = search?.store.error;
  (0,external_React_.useEffect)(() => {
    const node = end.current;
    if (!node || !cursor || !search || failed) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        void search.load();
      }
    }, {
      root: node.closest('.tn-drawer-content')
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [search, cursor, failed]);
  if (failed) return /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    title: failed,
    onClick: search.load
  }, t('retry'));
  return cursor ? /*#__PURE__*/external_React_default().createElement("div", {
    ref: end,
    "aria-hidden": "true",
    style: {
      height: 1
    }
  }) : null;
});
// EXTERNAL MODULE: ./node_modules/css-loader/dist/cjs.js!./node_modules/less-loader/dist/cjs.js??ruleSet[1].rules[2].use[2]!./projects/twitter-ninja/features/drawer/style.less
var drawer_style = __webpack_require__(69);
;// ./projects/twitter-ninja/features/drawer/style.less

      
      
      
      
      
      
      
      
      

var style_options = {};

style_options.styleTagTransform = (styleTagTransform_default());
style_options.setAttributes = (setAttributesWithoutAttributes_default());
style_options.insert = insertBySelector_default().bind(null, "head");
style_options.domAPI = (styleDomAPI_default());
style_options.insertStyleElement = (insertStyleElement_default());

var style_update = injectStylesIntoStyleTag_default()(drawer_style/* default */.A, style_options);




       /* harmony default export */ const features_drawer_style = (drawer_style/* default */.A && drawer_style/* default */.A.locals ? drawer_style/* default */.A.locals : undefined);

;// ./projects/twitter-ninja/features/drawer/index.tsx

















const formatRelativeTime = createdAt => {
  const ts = Date.parse(createdAt);
  if (Number.isNaN(ts)) return '';
  const diff = Math.max(0, Date.now() - ts);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const relative = new Intl.RelativeTimeFormat(language(), {
    style: 'short',
    numeric: 'auto'
  });
  if (diff < minute) return relative.format(0, 'second');
  if (diff < hour) return relative.format(-Math.floor(diff / minute), 'minute');
  if (diff < day) return relative.format(-Math.floor(diff / hour), 'hour');
  if (diff < 7 * day) return relative.format(-Math.floor(diff / day), 'day');
  return new Date(ts).toLocaleDateString(language(), {
    month: 'short',
    day: 'numeric'
  });
};
const TOKEN_PATTERN = /(https?:\/\/[^\s]+|@[A-Za-z0-9_]{1,20}|#[^\s#]+)/g;
const RichText = ({
  text
}) => {
  if (!text) return null;
  const parts = text.split(TOKEN_PATTERN);
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-text"
  }, parts.map((part, index) => {
    if (!part) return null;
    if (/^https?:\/\//.test(part)) {
      return /*#__PURE__*/external_React_default().createElement("a", {
        key: index,
        href: part,
        target: "_blank",
        rel: "noopener noreferrer"
      }, part);
    }
    if (/^@[A-Za-z0-9_]{1,20}$/.test(part)) {
      return /*#__PURE__*/external_React_default().createElement("a", {
        key: index,
        href: `/${part.slice(1)}`,
        target: "_blank",
        rel: "noopener noreferrer"
      }, part);
    }
    if (/^#/.test(part)) {
      return /*#__PURE__*/external_React_default().createElement("a", {
        key: index,
        href: `/hashtag/${encodeURIComponent(part.slice(1))}`,
        target: "_blank",
        rel: "noopener noreferrer"
      }, part);
    }
    return /*#__PURE__*/external_React_default().createElement((external_React_default()).Fragment, {
      key: index
    }, part);
  }));
};
const MediaStrip = ({
  media
}) => {
  if (media.length === 0) return null;
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-media",
    "data-count": Math.min(media.length, 4)
  }, media.slice(0, 4).map((item, index) => item.kind === 'photo' ? /*#__PURE__*/external_React_default().createElement("img", {
    key: `${item.url}-${index}`,
    src: item.url,
    alt: "",
    loading: "lazy",
    style: media.length === 1 && item.width > 0 && item.height > 0 ? {
      aspectRatio: `${item.width} / ${item.height}`
    } : undefined
  }) : /*#__PURE__*/external_React_default().createElement("video", {
    key: `${item.url}-${index}`,
    src: item.url,
    poster: item.poster,
    controls: true,
    preload: "none"
  })));
};
const QuoteCard = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  quote
}) => quote && /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-quote"
}, quote.handle && /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-quote-author"
}, /*#__PURE__*/external_React_default().createElement(AuthorAvatar, {
  author: quote
}), /*#__PURE__*/external_React_default().createElement(AuthorName, {
  author: quote,
  handle: true
})), /*#__PURE__*/external_React_default().createElement("a", {
  className: "tn-quote-detail",
  href: `/i/web/status/${quote.id}`,
  "aria-label": t('quote'),
  onClick: event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    reaxel_Drawer.open(quote.id);
  }
}, /*#__PURE__*/external_React_default().createElement("span", null, quote.text || t('quote')))));
const Signature = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  bio
}) => reaxel_Settings.store.showUserSignature && bio ? /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-signature",
  title: bio
}, bio) : null);
const FocalCard = ({
  tweet
}) => /*#__PURE__*/external_React_default().createElement("article", {
  className: "tn-focal"
}, /*#__PURE__*/external_React_default().createElement("header", {
  className: "tn-focal-head"
}, tweet && /*#__PURE__*/external_React_default().createElement(AuthorAvatar, {
  author: tweet
}), /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-author-info"
}, tweet && /*#__PURE__*/external_React_default().createElement((external_React_default()).Fragment, null, /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-author-line"
}, /*#__PURE__*/external_React_default().createElement(AuthorName, {
  author: tweet
}), /*#__PURE__*/external_React_default().createElement(AuthorName, {
  author: tweet,
  handle: true
})), /*#__PURE__*/external_React_default().createElement(Signature, {
  bio: tweet.bio
}))), /*#__PURE__*/external_React_default().createElement(ItemTools, {
  tweet: tweet,
  focal: true
})), tweet && /*#__PURE__*/external_React_default().createElement((external_React_default()).Fragment, null, /*#__PURE__*/external_React_default().createElement(RichText, {
  text: tweet.text
}), /*#__PURE__*/external_React_default().createElement(MediaStrip, {
  media: tweet.media
}), /*#__PURE__*/external_React_default().createElement(QuoteCard, {
  quote: tweet.quote
})));
const ReplyRow = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  reply
}) => /*#__PURE__*/external_React_default().createElement("article", {
  className: "tn-reply",
  "data-depth": reply.depth,
  onClick: event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (window.getSelection()?.toString() || !(event.target instanceof Element)) return;
    if (event.target.closest('a, button, video, audio, input, [role="button"], .tn-actions, .tn-quote')) return;
    reaxel_Drawer.open(reply.id);
  }
}, /*#__PURE__*/external_React_default().createElement(AuthorAvatar, {
  author: reply
}), /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-reply-body"
}, /*#__PURE__*/external_React_default().createElement("header", {
  className: "tn-reply-head"
}, /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-author-info"
}, /*#__PURE__*/external_React_default().createElement("div", {
  className: "tn-author-line"
}, /*#__PURE__*/external_React_default().createElement(AuthorName, {
  author: reply
}), /*#__PURE__*/external_React_default().createElement(AuthorName, {
  author: reply,
  handle: true
}), /*#__PURE__*/external_React_default().createElement("a", {
  className: "tn-time tn-profile",
  href: `/i/web/status/${reply.id}`,
  "aria-label": `${t('reply')} · @${reply.handle}`,
  onClick: event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    reaxel_Drawer.open(reply.id);
  }
}, formatRelativeTime(reply.createdAt))), /*#__PURE__*/external_React_default().createElement(Signature, {
  bio: reply.bio
})), /*#__PURE__*/external_React_default().createElement(ItemTools, {
  tweet: reply
})), /*#__PURE__*/external_React_default().createElement(RichText, {
  text: reply.text
}), /*#__PURE__*/external_React_default().createElement(MediaStrip, {
  media: reply.media
}), /*#__PURE__*/external_React_default().createElement(QuoteCard, {
  quote: reply.quote
}), /*#__PURE__*/external_React_default().createElement(TweetActions, {
  tweet: reply,
  compact: true
}))));
const GraftedPost = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  page
}) => {
  const graftRef = (0,external_React_.useRef)(null);
  const [expanded, setExpanded] = (0,external_React_.useState)(false);
  const [slot, setSlot] = (0,external_React_.useState)(null);
  const {
    focal
  } = page.store;
  const {
    slots
  } = page;
  const tools = /*#__PURE__*/external_React_default().createElement(ItemTools, {
    tweet: focal,
    focal: true
  });
  (0,external_React_.useLayoutEffect)(() => {
    if (page.graft) graftRef.current?.replaceChildren(page.graft);
  }, [page]);
  (0,external_React_.useLayoutEffect)(() => {
    if (!expanded || !focal?.text || !page.graft) return;
    const button = Array.from(page.graft.querySelectorAll('[data-testid="tweet-text-show-more-link"]')).find(node => !closestQuote(node));
    const preview = button?.parentElement?.querySelector('[data-testid="tweetText"]');
    if (!preview || !button) return;
    const host = document.createElement('div');
    preview.replaceWith(host);
    button.remove();
    setSlot(host);
  }, [page, expanded, focal?.text]);
  const handleContentClick = event => {
    const target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    if (target.closest('.tn-item-tools')) return;
    if (target.closest('a[data-tn-profile]')) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || window.getSelection()?.toString()) return;
    if (target.closest('[data-testid="videoPlayer"], video, [data-testid="videoComponent"]')) return;
    const box = closestQuote(target);
    if (target.closest('button[aria-label*="grok" i], [role="button"][aria-label*="grok" i]')) {
      event.preventDefault();
      const id = box ? focal?.quote?.id || quotedId(box) : page.store.tweetId;
      if (id) openPostInGrok(id);
      return;
    }
    if (box) {
      event.preventDefault();
      reaxel_Drawer.open(focal?.quote?.id || quotedId(box), undefined, page.store.tweetId);
      return;
    }
    if (target.closest('[data-testid="tweet-text-show-more-link"]')) {
      event.preventDefault();
      setExpanded(true);
      return;
    }
    const anchor = target.closest('a[href]');
    if (anchor) {
      event.preventDefault();
      event.stopPropagation();
      const href = anchor.href;
      reaxel_Drawer.close();
      if (href.includes('/status/') || href.includes('/i/web/status/')) {
        window.location.assign(href);
      } else {
        window.open(href, '_blank', 'noopener');
      }
      return;
    }
    if (target.closest('button, [role="button"]')) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-drawer-graft",
    onClick: handleContentClick,
    onKeyDown: event => {
      if (event.key === 'Enter' && event.target instanceof HTMLElement && closestQuote(event.target) === event.target && !event.target.matches('a')) {
        event.preventDefault();
        event.target.click();
      }
    }
  }, /*#__PURE__*/external_React_default().createElement("div", {
    ref: graftRef
  }), slots?.tools ? /*#__PURE__*/(0,external_ReactDOM_.createPortal)(tools, slots.tools) : tools, slots?.bio && /*#__PURE__*/(0,external_ReactDOM_.createPortal)(/*#__PURE__*/external_React_default().createElement(Signature, {
    bio: focal?.bio || slots.initialBio
  }), slots.bio), slot && focal && /*#__PURE__*/(0,external_ReactDOM_.createPortal)(/*#__PURE__*/external_React_default().createElement(RichText, {
    text: focal.text
  }), slot));
});
const OpenOnX = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  page
}) => {
  const {
    tweetId
  } = page.store;
  return tweetId ? /*#__PURE__*/external_React_default().createElement("a", {
    className: "tn-drawer-open",
    href: `https://x.com/i/web/status/${tweetId}`,
    target: "_blank",
    rel: "noopener noreferrer"
  }, t('onX')) : null;
});
const Drawer = (0,external_ReaxesReact_namespaceObject.reaxper)(() => {
  const drawer = reaxel_Drawer;
  const {
    depth,
    closing
  } = drawer.store;
  const {
    drawerPosition
  } = reaxel_Settings.store;
  const panelRef = (0,external_React_.useRef)(null);
  const maskRef = (0,external_React_.useRef)(null);
  const opened = depth > 0;
  (0,external_React_.useLayoutEffect)(() => {
    const root = panelRef.current?.closest('#twitter-ninja-root');
    const layers = document.querySelector('#react-root #layers');
    if (!opened || !root || !layers || root.parentElement === layers) return;
    const parent = root.parentElement;
    layers.prepend(root);
    return () => {
      parent?.appendChild(root);
    };
  }, [opened]);
  (0,external_React_.useLayoutEffect)(() => {
    const panel = panelRef.current;
    const mask = maskRef.current;
    if (!closing || !panel || !mask) return;
    panel.inert = true;
    const style = getComputedStyle(panel);
    const timing = {
      duration: 200,
      easing: 'cubic-bezier(0.4, 0, 1, 1)',
      fill: 'forwards'
    };
    const slide = panel.animate([{
      transform: style.transform
    }, {
      transform: `translateX(${style.getPropertyValue('--tn-slide-start').trim()})`
    }], timing);
    const fade = mask.animate([{
      opacity: getComputedStyle(mask).opacity
    }, {
      opacity: 0
    }], timing);
    let active = true;
    void Promise.allSettled([slide.finished, fade.finished]).then(() => {
      if (active) drawer.finishClose();
    });
    return () => {
      active = false;
      slide.cancel();
      fade.cancel();
      panel.inert = false;
    };
  }, [closing, drawer]);
  if (!depth) return null;
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-drawer-layer",
    "data-position": drawerPosition,
    "data-open": !closing,
    "data-theme": isDarkTheme() ? 'dark' : 'light'
  }, /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-drawer-mask",
    ref: maskRef,
    onClick: drawer.close
  }), /*#__PURE__*/external_React_default().createElement("aside", {
    id: "twitter-ninja-drawer",
    ref: panelRef,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": t('post')
  }, /*#__PURE__*/external_React_default().createElement("header", {
    className: "tn-drawer-header"
  }, /*#__PURE__*/external_React_default().createElement("button", {
    className: "tn-drawer-close",
    type: "button",
    "aria-label": t(depth > 1 ? 'back' : 'close'),
    onClick: drawer.back
  }, /*#__PURE__*/external_React_default().createElement("svg", {
    viewBox: "0 0 24 24",
    width: "20",
    height: "20",
    "aria-hidden": "true"
  }, /*#__PURE__*/external_React_default().createElement("path", {
    d: depth > 1 ? 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z' : 'M10.59 12L4.54 5.96l1.42-1.42L12 10.59l6.04-6.05 1.42 1.42L13.41 12l6.05 6.04-1.42 1.42L12 13.41l-6.04 6.05-1.42-1.42L10.59 12z',
    fill: "currentColor"
  }))), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-drawer-title"
  }, t('post')), /*#__PURE__*/external_React_default().createElement("button", {
    className: "tn-drawer-close",
    type: "button",
    "aria-label": t('settings'),
    title: t('settings'),
    onClick: reaxel_SettingsPanel.open
  }, "\u2699"), /*#__PURE__*/external_React_default().createElement(OpenOnX, {
    page: drawer.pages[depth - 1]
  })), drawer.pages.map((page, index) => /*#__PURE__*/external_React_default().createElement(PageContent, {
    key: index,
    page: page,
    active: index === depth - 1
  })), /*#__PURE__*/external_React_default().createElement(AuthorHoverCard, {
    key: depth,
    page: drawer.pages[depth - 1]
  })));
});
const drawer_noSubscription = () => () => {};
const PageContent = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  page,
  active
}) => {
  const {
    replies,
    loading,
    loadingMore,
    error,
    hasMore,
    focal
  } = page.store;
  const reveal = reaxel_Settings.store.showBlockedMutedReplies && canRevealReplies();
  const search = useReplySearch(page.store.tweetId, active);
  let relations;
  if (!reveal && replies.length) {
    try {
      relations = blockActions();
    } catch {}
  }
  const visibility = (0,external_React_.useSyncExternalStore)(relations?.subscribe ?? drawer_noSubscription, () => reveal ? '' : replies.map(reply => (relations?.read(reply.authorId) ?? reply.authorBlocked) || (relations?.readMuted(reply.authorId) ?? reply.authorMuted) ? '0' : '1').join(''));
  const visibleReplies = reveal ? mergeReplies(replies, search?.store.replies) : replies.filter((_, index) => visibility[index] === '1');
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-drawer-content",
    hidden: !active
  }, page.graft ? /*#__PURE__*/external_React_default().createElement(GraftedPost, {
    page: page
  }) : /*#__PURE__*/external_React_default().createElement(FocalCard, {
    tweet: focal
  }), focal && /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-focal-footer"
  }, /*#__PURE__*/external_React_default().createElement(TweetActions, {
    tweet: focal
  })), /*#__PURE__*/external_React_default().createElement("section", {
    className: "tn-replies"
  }, /*#__PURE__*/external_React_default().createElement("header", {
    className: "tn-replies-title"
  }, /*#__PURE__*/external_React_default().createElement("span", null, t('replies')), visibleReplies.length > 0 && /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-replies-count"
  }, visibleReplies.length)), loading && /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-replies-state"
  }, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-spinner"
  }), t('loading')), !loading && error && /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-replies-state tn-replies-error"
  }, /*#__PURE__*/external_React_default().createElement("span", null, error), /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    onClick: () => page.store.cursor ? page.loadMore() : page.reload()
  }, t('retry'))), !loading && !error && !visibleReplies.length && (!search || search.store.started && !search.store.loading && !search.store.error && !search.store.cursor) && /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-replies-state"
  }, t(replies.length ? 'filteredReplies' : page.graft || focal ? 'empty' : 'unavailable')), visibleReplies.map(reply => /*#__PURE__*/external_React_default().createElement(ReplyRow, {
    key: reply.id,
    reply: reply
  })), /*#__PURE__*/external_React_default().createElement(SearchStatus, {
    search: search
  }), !loading && !loadingMore && hasMore && replies.length > 0 && /*#__PURE__*/external_React_default().createElement("button", {
    className: "tn-load-more",
    type: "button",
    onClick: page.loadMore
  }, t('more')), loadingMore && /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-replies-state"
  }, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-spinner"
  }), t('loading'))));
});
// EXTERNAL MODULE: ./projects/twitter-ninja/node_modules/react/jsx-runtime.js
var jsx_runtime = __webpack_require__(728);
;// ./projects/twitter-ninja/node_modules/react-select-search/dist/esm/index.js








function $f63eea9d7c5f466f$export$2e2bcd8739ae039(v1, v2) {
    return String(v1) === String(v2);
}


function $f7a118348608ef0e$export$2e2bcd8739ae039(value, options) {
    if (Array.isArray(value)) return value.map((v)=>options.find((o)=>(0, $f63eea9d7c5f466f$export$2e2bcd8739ae039)(o.value, v))).filter((o)=>o);
    return options.find((o)=>(0, $f63eea9d7c5f466f$export$2e2bcd8739ae039)(o.value, value)) || null;
}



function $ab17a5af9c7227da$export$2e2bcd8739ae039(value) {
    return Array.isArray(value) ? value : [
        value
    ];
}


function $fcc1d8b4a4fe77ec$export$2e2bcd8739ae039(newOption, oldOption, multiple) {
    if (!newOption) return oldOption;
    if (!multiple) return newOption;
    if (!oldOption) return (0, $ab17a5af9c7227da$export$2e2bcd8739ae039)(newOption);
    const nextOption = [
        ...(0, $ab17a5af9c7227da$export$2e2bcd8739ae039)(oldOption)
    ];
    const newOptionIndex = nextOption.findIndex((o)=>(0, $f63eea9d7c5f466f$export$2e2bcd8739ae039)(o.value, newOption.value));
    if (newOptionIndex >= 0) nextOption.splice(newOptionIndex, 1);
    else nextOption.push(newOption);
    return nextOption;
}


function $29242e7c542b89e5$export$2e2bcd8739ae039(option, options, placeholder) {
    if (!option && !placeholder) return options && options.length ? options[0].name || "" : "";
    const isMultiple = Array.isArray(option);
    if (!option && !isMultiple) return "";
    return isMultiple ? option.map((o)=>o.name).filter(Boolean).join(", ") : option.name || "";
}


function $8f7d71ac34985a60$export$2e2bcd8739ae039(option) {
    if (!option) return null;
    if (Array.isArray(option)) return option.filter(Boolean).map((o)=>o.value);
    return option.value || null;
}


function $559302edb229d5e8$export$2e2bcd8739ae039(options) {
    const nextOptions = [];
    options.forEach((option)=>{
        if (option.group) {
            const group = nextOptions.findIndex((o)=>o.type === "group" && o.name === option.group);
            if (group >= 0) nextOptions[group].items.push(option);
            else nextOptions.push({
                items: [
                    option
                ],
                type: "group",
                name: option.group
            });
        } else nextOptions.push(option);
    });
    return nextOptions;
}


function $e2eb089248fa8007$var$search(q, text) {
    const searchLength = q.length;
    const textLength = text.length;
    if (searchLength > textLength) return false;
    if (text.indexOf(q) >= 0) return true;
    mainLoop: for(let i = 0, j = 0; i < searchLength; i += 1){
        const ch = q.charCodeAt(i);
        while(j < textLength){
            if (text.charCodeAt(j++) === ch) continue mainLoop;
        }
        return false;
    }
    return true;
}
function $e2eb089248fa8007$export$2e2bcd8739ae039(options, query) {
    return !query.length ? options : options.filter((o)=>$e2eb089248fa8007$var$search(query.toLowerCase(), `${o.name} ${o.group || ""}`.trim().toLowerCase()));
}


function $5b742793c6607960$export$2e2bcd8739ae039(middleware, items, query) {
    return middleware.filter(Boolean).reduce((data, cb)=>cb(data, query), items).map((item, i)=>({
            ...item,
            index: i
        }));
}



function $ab7b6b8f43adf325$export$2e2bcd8739ae039(options) {
    let index = 0;
    return options.map((option)=>{
        if (option.type === "group") return option.items.map((o)=>({
                ...o,
                group: option.name,
                index: index++
            }));
        return {
            ...option,
            index: index++
        };
    }).flat();
}


function $21775510bb0d6713$export$2e2bcd8739ae039(defaultOptions, getOptions, debounceTime, search) {
    const [options, setOptions] = (0, external_React_.useState)(()=>(0, $ab7b6b8f43adf325$export$2e2bcd8739ae039)(defaultOptions));
    const [fetching, setFetching] = (0, external_React_.useState)(false);
    (0, external_React_.useEffect)(()=>{
        let timeout;
        if (!getOptions) return;
        timeout = setTimeout(()=>{
            const optionsReq = getOptions(search, options);
            setFetching(true);
            Promise.resolve(optionsReq).then((newOptions)=>setOptions((0, $ab7b6b8f43adf325$export$2e2bcd8739ae039)(newOptions))).finally(()=>setFetching(false));
        }, debounceTime);
        return ()=>{
            clearTimeout(timeout);
        };
    }, [
        search
    ]);
    (0, external_React_.useEffect)(()=>{
        setOptions((0, $ab7b6b8f43adf325$export$2e2bcd8739ae039)(defaultOptions));
    }, [
        defaultOptions
    ]);
    return [
        options,
        fetching
    ];
}



function $e86f7a275d5b9934$export$2e2bcd8739ae039(current, dir, options) {
    const max = options.length - 1;
    let option = null;
    let i = -1;
    let newHighlighted = current;
    while(i++ <= max && (!option || option.disabled)){
        newHighlighted = dir === "down" ? newHighlighted + 1 : newHighlighted - 1;
        if (newHighlighted < 0) newHighlighted = max;
        else if (newHighlighted > max) newHighlighted = 0;
        option = options[newHighlighted];
    }
    return newHighlighted;
}


function $8c63ada902e0d18e$export$2e2bcd8739ae039(options, onSelect, ref) {
    const [highlighted, setHighlighted] = (0, external_React_.useState)(-1);
    return [
        {
            onKeyDown: (e)=>{
                const key = e.key.replace("Arrow", "").toLowerCase();
                if (key === "down" || key === "up") {
                    e.preventDefault();
                    setHighlighted((0, $e86f7a275d5b9934$export$2e2bcd8739ae039)(highlighted, key, options));
                }
            },
            onKeyUp: (e)=>{
                if (e.key === "Escape") {
                    e.preventDefault();
                    ref.current.blur();
                } else if (e.key === "Enter") {
                    e.preventDefault();
                    if (options[highlighted]) onSelect(options[highlighted].value);
                }
            }
        },
        highlighted,
        setHighlighted
    ];
}


const $0d0f732c1d5a71da$var$nullCb = ()=>{};
function $0d0f732c1d5a71da$export$2e2bcd8739ae039({ options: defaultOptions, defaultValue: defaultValue, value: value, multiple: multiple, search: search, onChange: onChange = $0d0f732c1d5a71da$var$nullCb, onFocus: onFocus = $0d0f732c1d5a71da$var$nullCb, onBlur: onBlur = $0d0f732c1d5a71da$var$nullCb, closeOnSelect: closeOnSelect = true, placeholder: placeholder, getOptions: getOptions, filterOptions: filterOptions, useFuzzySearch: useFuzzySearch = true, debounce: debounce }) {
    const ref = (0, external_React_.useRef)();
    const [option, setOption] = (0, external_React_.useState)(null);
    const [q, setSearch] = (0, external_React_.useState)("");
    const [focus, setFocus] = (0, external_React_.useState)(false);
    const [options, fetching] = (0, $21775510bb0d6713$export$2e2bcd8739ae039)(defaultOptions, getOptions, debounce, q);
    const onSelect = (v)=>{
        const newOption = (0, $fcc1d8b4a4fe77ec$export$2e2bcd8739ae039)((0, $f7a118348608ef0e$export$2e2bcd8739ae039)(decodeURIComponent(v), options), option, multiple);
        if (value === undefined) setOption(newOption);
        onChange((0, $8f7d71ac34985a60$export$2e2bcd8739ae039)(newOption), newOption);
        setTimeout(()=>{
            if (ref.current && closeOnSelect) ref.current.blur();
        }, 0);
    };
    const middleware = [
        useFuzzySearch ? (0, $e2eb089248fa8007$export$2e2bcd8739ae039) : null,
        ...filterOptions ? filterOptions : []
    ];
    const filteredOptions = (0, $559302edb229d5e8$export$2e2bcd8739ae039)((0, $5b742793c6607960$export$2e2bcd8739ae039)(middleware, options, q));
    const [keyHandlers, highlighted, setHighlighted] = (0, $8c63ada902e0d18e$export$2e2bcd8739ae039)(filteredOptions, onSelect, ref);
    const snapshot = {
        search: q,
        focus: focus,
        option: option,
        value: (0, $8f7d71ac34985a60$export$2e2bcd8739ae039)(option),
        fetching: fetching,
        highlighted: highlighted,
        options: filteredOptions,
        displayValue: (0, $29242e7c542b89e5$export$2e2bcd8739ae039)(option, options, placeholder)
    };
    const valueProps = {
        tabIndex: "0",
        readOnly: !search,
        placeholder: placeholder,
        value: focus && search ? q : snapshot.displayValue,
        ref: ref,
        ...keyHandlers,
        onFocus: (e)=>{
            setFocus(true);
            onFocus(e);
        },
        onBlur: (e)=>{
            setFocus(false);
            !option && setSearch("");
            setHighlighted(-1);
            onBlur(e);
        },
        onMouseDown: (e)=>{
            if (focus) {
                e.preventDefault();
                ref.current.blur();
            }
        },
        onChange: search ? ({ target: target })=>setSearch(target.value) : null
    };
    const optionProps = {
        tabIndex: "-1",
        onMouseDown (e) {
            e.preventDefault();
            onSelect(e.currentTarget.value);
        }
    };
    (0, external_React_.useEffect)(()=>{
        setOption((0, $f7a118348608ef0e$export$2e2bcd8739ae039)(value === undefined ? defaultValue : value, options));
    }, [
        value,
        options
    ]);
    return [
        snapshot,
        valueProps,
        optionProps
    ];
}


const $461fda4bde208857$var$isString = (str)=>typeof str === "string";
const $461fda4bde208857$var$getClassName = (str, className)=>$461fda4bde208857$var$isString(className) ? `${className}-${str}` : className[str];
function $461fda4bde208857$export$2e2bcd8739ae039(classNames, className) {
    if ($461fda4bde208857$var$isString(classNames)) return $461fda4bde208857$var$getClassName(classNames, className);
    return Object.entries(classNames).filter(([cls, display])=>cls && display).map(([cls])=>$461fda4bde208857$var$getClassName(cls, className)).join(" ");
}






function $9b55b4f5631730e8$var$Option({ optionProps: optionProps, highlighted: highlighted, selected: selected, option: option, cls: cls, renderOption: renderOption, disabled: disabled }) {
    const props = {
        ...optionProps,
        value: encodeURIComponent(option.value),
        disabled: disabled
    };
    const className = cls({
        option: true,
        "is-selected": selected,
        "is-highlighted": highlighted
    });
    return /*#__PURE__*/ (0, jsx_runtime.jsxs)("li", {
        className: cls("row"),
        role: "menuitem",
        "data-index": option.index,
        children: [
            renderOption && renderOption(props, option, {
                selected: selected,
                highlighted: highlighted
            }, className),
            !renderOption && /*#__PURE__*/ (0, jsx_runtime.jsx)("button", {
                type: "button",
                className: className,
                ...props,
                children: option.name
            })
        ]
    });
}
var $9b55b4f5631730e8$export$2e2bcd8739ae039 = $9b55b4f5631730e8$var$Option;


function $b5eecf9f88e2d7ae$export$2e2bcd8739ae039(option, selectedOption) {
    if (!selectedOption) return false;
    return Array.isArray(selectedOption) ? selectedOption.findIndex((o)=>o.value === option.value) >= 0 : selectedOption.value === option.value;
}


function $1b5fcad01c07e709$var$Options(props) {
    const { options: options, cls: cls, renderOption: renderOption, renderGroupHeader: renderGroupHeader, optionProps: optionProps, snapshot: snapshot, disabled: disabled } = props;
    return /*#__PURE__*/ (0, jsx_runtime.jsx)("ul", {
        className: cls("options"),
        children: options.map((o)=>{
            if (o.type === "group") return /*#__PURE__*/ (0, jsx_runtime.jsx)("li", {
                role: "none",
                className: cls("row"),
                children: /*#__PURE__*/ (0, jsx_runtime.jsxs)("div", {
                    className: cls("group"),
                    children: [
                        /*#__PURE__*/ (0, jsx_runtime.jsx)("div", {
                            className: cls("group-header"),
                            children: renderGroupHeader ? renderGroupHeader(o.name) : o.name
                        }),
                        /*#__PURE__*/ (0, jsx_runtime.jsx)($1b5fcad01c07e709$var$Options, {
                            ...props,
                            options: o.items
                        })
                    ]
                })
            }, o.name);
            return /*#__PURE__*/ (0, jsx_runtime.jsx)((0, $9b55b4f5631730e8$export$2e2bcd8739ae039), {
                option: o,
                optionProps: optionProps,
                cls: cls,
                renderOption: renderOption,
                selected: (0, $b5eecf9f88e2d7ae$export$2e2bcd8739ae039)(o, snapshot.option),
                highlighted: snapshot.highlighted === o.index,
                disabled: o.disabled || disabled
            }, o.value);
        })
    });
}
var $1b5fcad01c07e709$export$2e2bcd8739ae039 = $1b5fcad01c07e709$var$Options;


const $00d3317695af813e$var$SelectSearch = /*#__PURE__*/ (0, external_React_.forwardRef)(({ disabled: disabled, placeholder: placeholder, multiple: multiple, search: search, autoFocus: autoFocus, autoComplete: autoComplete = "on", id: id, closeOnSelect: closeOnSelect = true, className: className = "select-search", renderValue: renderValue, renderOption: renderOption, renderGroupHeader: renderGroupHeader, fuzzySearch: fuzzySearch = true, emptyMessage: emptyMessage, value: value, debounce: debounce = 250, printOptions: printOptions = "auto", options: options = [], ...hookProps }, ref)=>{
    const selectRef = (0, external_React_.useRef)(null);
    const cls = (classNames)=>(0, $461fda4bde208857$export$2e2bcd8739ae039)(classNames, className);
    const [controlledValue, setControlledValue] = (0, external_React_.useState)(value);
    const [snapshot, valueProps, optionProps] = (0, $0d0f732c1d5a71da$export$2e2bcd8739ae039)({
        value: controlledValue,
        placeholder: placeholder,
        multiple: multiple,
        search: search,
        closeOnSelect: closeOnSelect && !multiple,
        useFuzzySearch: fuzzySearch,
        options: options,
        printOptions: printOptions,
        debounce: debounce,
        ...hookProps
    });
    const { highlighted: highlighted, value: snapValue, fetching: fetching, focus: focus } = snapshot;
    const props = {
        ...valueProps,
        autoFocus: autoFocus,
        autoComplete: autoComplete,
        disabled: disabled
    };
    (0, external_React_.useEffect)(()=>{
        const { current: current } = selectRef;
        if (current) {
            const val = Array.isArray(snapValue) ? snapValue[0] : snapValue;
            const selected = current.querySelector(highlighted > -1 ? `[data-index="${highlighted}"]` : `[value="${encodeURIComponent(val)}"]`);
            if (selected) {
                const rect = current.getBoundingClientRect();
                const selectedRect = selected.getBoundingClientRect();
                current.scrollTop = selected.offsetTop - rect.height / 2 + selectedRect.height / 2;
            }
        }
    }, [
        snapValue,
        highlighted,
        selectRef.current
    ]);
    (0, external_React_.useEffect)(()=>setControlledValue(value), [
        value
    ]);
    return /*#__PURE__*/ (0, jsx_runtime.jsxs)("div", {
        ref: ref,
        id: id,
        className: cls({
            container: true,
            "is-multiple": multiple,
            "is-disabled": disabled,
            "is-loading": fetching,
            "has-focus": focus
        }),
        children: [
            (!multiple || placeholder || search) && /*#__PURE__*/ (0, jsx_runtime.jsxs)("div", {
                className: cls("value"),
                children: [
                    renderValue && renderValue(props, snapshot, cls("input")),
                    !renderValue && /*#__PURE__*/ (0, jsx_runtime.jsx)("input", {
                        ...props,
                        className: cls("input")
                    })
                ]
            }),
            /*#__PURE__*/ (0, jsx_runtime.jsxs)("div", {
                className: cls("select"),
                ref: selectRef,
                onMouseDown: (e)=>e.preventDefault(),
                children: [
                    snapshot.options.length > 0 && /*#__PURE__*/ (0, jsx_runtime.jsx)((0, $1b5fcad01c07e709$export$2e2bcd8739ae039), {
                        options: snapshot.options,
                        optionProps: optionProps,
                        renderOption: renderOption,
                        renderGroupHeader: renderGroupHeader,
                        disabled: disabled,
                        snapshot: snapshot,
                        cls: cls
                    }),
                    !snapshot.options.length && /*#__PURE__*/ (0, jsx_runtime.jsx)("ul", {
                        className: cls("options"),
                        children: !snapshot.options.length && emptyMessage && /*#__PURE__*/ (0, jsx_runtime.jsx)("li", {
                            className: cls("not-found"),
                            children: emptyMessage
                        })
                    })
                ]
            })
        ]
    });
});
$00d3317695af813e$var$SelectSearch.displayName = "SelectSearch";
var $00d3317695af813e$export$2e2bcd8739ae039 = (/* unused pure expression or super */ null && ($00d3317695af813e$var$SelectSearch));



var $cf838c15c8b009ba$export$2e2bcd8739ae039 = ((/* unused pure expression or super */ null && (0, $00d3317695af813e$export$2e2bcd8739ae039)));



//# sourceMappingURL=index.js.map

;// ./projects/twitter-ninja/services/ai-evaluator.service.ts


class AIEvaluator {
  async callLLM(prompt, settings) {
    const response = await GM.xmlHttpRequest({
      method: 'POST',
      url: settings.aiEndpoint,
      anonymous: true,
      timeout: 60000,
      headers: {
        'Content-Type': 'application/json'
      },
      data: JSON.stringify({
        model: settings.aiModel,
        messages: [{
          role: 'system',
          content: `You are a content moderation assistant. Analyze Twitter/X user profiles and determine if they should be blocked or muted based on toxicity, spam, harassment, or low-quality content. Respond only in valid JSON format. Write the reasoning in ${language()}.`
        }, {
          role: 'user',
          content: prompt
        }],
        temperature: 0.3,
        max_tokens: 500
      })
    }).catch(cause => {
      const detail = typeof cause === 'string' ? cause : cause && typeof cause === 'object' ? ['message', 'error', 'statusText'].map(key => Reflect.get(cause, key)).find(value => typeof value === 'string' && value.trim()) : undefined;
      const hint = t('aiRequestFailed', {
        endpoint: new URL(settings.aiEndpoint).origin
      });
      throw new Error(detail ? `${hint} (${detail})` : hint);
    });
    if (response.status !== 200) {
      throw new Error(`LLM request failed: ${response.status}`);
    }
    const data = JSON.parse(response.responseText);
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) throw new Error('Empty AI response');
    return content;
  }
  async evaluate(profile, connection) {
    const prompt = `
Analyze this Twitter/X user profile and determine if they should be blocked or muted:

Username: @${profile.username}
Display Name: ${profile.displayName}
Bio: ${profile.bio}

Recent Tweets (${profile.tweets.length}):
${profile.tweets.slice(0, 10).map(tweet => `- ${tweet.text}`).join('\n')}

Recent Replies (${profile.replies.length}):
${profile.replies.slice(0, 10).map(reply => `- ${reply.text}`).join('\n')}

Evaluate based on:
1. Toxicity (harassment, hate speech, aggression)
2. Spam patterns (repetitive content, promotional spam)
3. Bot-like behavior (low-quality automated posts)
4. Engagement patterns (trolling, bad-faith arguments)

Respond in this exact JSON format:
{
  "shouldBlock": boolean,
  "shouldMute": boolean,
  "confidence": number (0-100),
  "reasoning": "brief explanation",
  "flags": ["flag1", "flag2"]
}
`;
    const response = await this.callLLM(prompt, connection);
    const text = response.trim();
    const evaluation = JSON.parse(text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)?.[1] ?? text);
    if (!evaluation || typeof evaluation.shouldBlock !== 'boolean' || typeof evaluation.shouldMute !== 'boolean' || !Number.isFinite(evaluation.confidence) || evaluation.confidence < 0 || evaluation.confidence > 100 || typeof evaluation.reasoning !== 'string' || !evaluation.reasoning.trim() || !Array.isArray(evaluation.flags) || !evaluation.flags.every(flag => typeof flag === 'string')) {
      throw new Error('Invalid AI response format');
    }
    return evaluation;
  }
  testConnection(connection) {
    return this.evaluate({
      userId: 'sample',
      username: 'sample_garden',
      displayName: 'Sample Gardener',
      bio: 'Community gardener sharing growing notes.',
      tweets: [{
        text: 'The first basil seedlings are up this week.',
        timestamp: ''
      }],
      replies: []
    }, connection);
  }
  async evaluateUser(profile) {
    try {
      if (!reaxel_Settings.store.aiEnabled) throw new Error('AI evaluation is disabled');
      return await this.evaluate(profile, reaxel_Settings.store);
    } catch (error) {
      console.error('[Twitter Ninja] AI 评估失败:', error);
      return {
        shouldBlock: false,
        shouldMute: false,
        confidence: 0,
        reasoning: 'Evaluation failed',
        flags: ['error']
      };
    }
  }
  shouldAutoBlock(evaluation) {
    const settings = reaxel_Settings.store;
    return settings.aiAutoEvaluate && evaluation.shouldBlock && evaluation.confidence >= settings.aiBlockThreshold;
  }
}
const aiEvaluator = new AIEvaluator();
// EXTERNAL MODULE: ./node_modules/css-loader/dist/cjs.js!./node_modules/less-loader/dist/cjs.js??ruleSet[1].rules[2].use[2]!./projects/twitter-ninja/features/settings/style.less
var settings_style = __webpack_require__(505);
;// ./projects/twitter-ninja/features/settings/style.less

      
      
      
      
      
      
      
      
      

var settings_style_options = {};

settings_style_options.styleTagTransform = (styleTagTransform_default());
settings_style_options.setAttributes = (setAttributesWithoutAttributes_default());
settings_style_options.insert = insertBySelector_default().bind(null, "head");
settings_style_options.domAPI = (styleDomAPI_default());
settings_style_options.insertStyleElement = (insertStyleElement_default());

var settings_style_update = injectStylesIntoStyleTag_default()(settings_style/* default */.A, settings_style_options);




       /* harmony default export */ const features_settings_style = (settings_style/* default */.A && settings_style/* default */.A.locals ? settings_style/* default */.A.locals : undefined);

;// ./projects/twitter-ninja/features/settings/SettingsPanel.tsx
function SettingsPanel_extends() { return SettingsPanel_extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, SettingsPanel_extends.apply(null, arguments); }










const ToggleRow = ({
  label,
  hint,
  checked,
  disabled,
  onChange
}) => /*#__PURE__*/external_React_default().createElement("button", {
  className: "tn-setting-row",
  type: "button",
  role: "switch",
  disabled: disabled,
  "aria-checked": checked,
  onClick: () => onChange(!checked)
}, /*#__PURE__*/external_React_default().createElement("span", {
  className: "tn-setting-copy"
}, /*#__PURE__*/external_React_default().createElement("span", {
  className: "tn-setting-label"
}, label), hint && /*#__PURE__*/external_React_default().createElement("span", {
  className: "tn-setting-hint"
}, hint)), /*#__PURE__*/external_React_default().createElement("span", {
  className: "tn-switch",
  "data-on": checked ? 'true' : 'false'
}, /*#__PURE__*/external_React_default().createElement("span", {
  className: "tn-switch-knob"
})));
const AIConnection = () => {
  const store = reaxel_Settings.store;
  const [endpoint, setEndpoint] = external_React_default().useState(store.aiEndpoint);
  const [model, setModel] = external_React_default().useState(store.aiModel);
  const [busy, setBusy] = external_React_default().useState(false);
  const [result, setResult] = external_React_default().useState('');
  const connection = {
    aiEndpoint: endpoint.trim(),
    aiModel: model.trim()
  };
  const isLocal = value => URL.canParse(value) && (() => {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && url.hostname === '127.0.0.1' && !url.username && !url.password;
  })();
  const valid = isLocal(connection.aiEndpoint) && Boolean(connection.aiModel);
  const test = async () => {
    setBusy(true);
    setResult('');
    try {
      const evaluation = await aiEvaluator.testConnection(connection);
      setResult(`${evaluation.confidence}% · ${evaluation.reasoning}`);
    } catch (error) {
      setResult(t('failed', {
        action: error instanceof Error ? error.message : 'AI'
      }));
    } finally {
      setBusy(false);
    }
  };
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-ai-connection"
  }, /*#__PURE__*/external_React_default().createElement("label", null, t('aiEndpoint'), " (127.0.0.1)", /*#__PURE__*/external_React_default().createElement("input", {
    type: "url",
    disabled: busy,
    value: endpoint,
    "aria-invalid": !isLocal(connection.aiEndpoint),
    onChange: event => {
      const value = event.target.value;
      setEndpoint(value);
      setResult('');
      if (isLocal(value.trim())) reaxel_Settings.update({
        aiEndpoint: value.trim()
      });
    }
  })), /*#__PURE__*/external_React_default().createElement("label", null, t('aiModel'), /*#__PURE__*/external_React_default().createElement("input", {
    disabled: busy,
    value: model,
    "aria-invalid": !connection.aiModel,
    onChange: event => {
      const value = event.target.value;
      setModel(value);
      setResult('');
      if (value.trim()) reaxel_Settings.update({
        aiModel: value.trim()
      });
    }
  })), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-segment"
  }, /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    disabled: busy || !valid,
    onClick: test
  }, busy ? '…' : t('aiTest'))), /*#__PURE__*/external_React_default().createElement("output", {
    "aria-live": "polite"
  }, valid ? result : t('aiInvalid')));
};
const LanguageSelect = (0,external_ReaxesReact_namespaceObject.reaxper)(() => {
  const automatic = t('automatic');
  const options = external_React_default().useMemo(() => [{
    value: 'auto',
    name: automatic
  }, ...locales.map(value => ({
    value,
    name: new Intl.DisplayNames([value], {
      type: 'language'
    }).of(value) ?? value
  }))], [automatic]);
  const [snapshot, trigger, optionProps] = $0d0f732c1d5a71da$export$2e2bcd8739ae039({
    options,
    value: reaxel_Settings.store.language,
    onChange: value => {
      const option = options.find(item => item.value === value);
      if (option) reaxel_Settings.update({
        language: option.value
      });
    }
  });
  const highlighted = Number(snapshot.highlighted);
  external_React_default().useEffect(() => {
    if (snapshot.focus && highlighted >= 0) document.getElementById(`tn-language-${highlighted}`)?.scrollIntoView({
      block: 'nearest'
    });
  }, [snapshot.focus, highlighted]);
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-language"
  }, /*#__PURE__*/external_React_default().createElement("input", SettingsPanel_extends({}, trigger, {
    id: "tn-language",
    className: "tn-language-input",
    role: "combobox",
    value: snapshot.displayValue,
    readOnly: true,
    "aria-expanded": snapshot.focus,
    "aria-controls": "tn-language-options",
    "aria-activedescendant": snapshot.focus && highlighted >= 0 ? `tn-language-${highlighted}` : undefined
  })), /*#__PURE__*/external_React_default().createElement("ul", {
    id: "tn-language-options",
    role: "listbox",
    "aria-label": t('language'),
    hidden: !snapshot.focus
  }, options.map((option, index) => /*#__PURE__*/external_React_default().createElement("li", {
    key: option.value,
    role: "presentation"
  }, /*#__PURE__*/external_React_default().createElement("button", SettingsPanel_extends({}, optionProps, {
    id: `tn-language-${index}`,
    type: "button",
    value: option.value,
    role: "option",
    "aria-selected": option.value === reaxel_Settings.store.language,
    "data-highlighted": highlighted === index
  }), option.name)))));
});
const SettingsPanel = (0,external_ReaxesReact_namespaceObject.reaxper)(() => {
  const settings = reaxel_Settings.store;
  const panel = reaxel_SettingsPanel;
  external_React_default().useLayoutEffect(() => {
    if (panel.store.opened) void checkSearchFilter();
  }, [panel.store.opened]);
  const set = (key, value) => {
    reaxel_Settings.update({
      [key]: value
    });
  };
  if (!panel.store.opened) {
    return /*#__PURE__*/external_React_default().createElement("button", {
      className: "tn-fab",
      type: "button",
      title: `Twitter Ninja · ${t('settings')}`,
      onClick: panel.open
    }, /*#__PURE__*/external_React_default().createElement("span", {
      "aria-hidden": "true"
    }, "\uD83E\uDD77"));
  }
  return /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-panel-layer",
    "data-theme": isDarkTheme() ? 'dark' : 'light',
    role: "dialog",
    "aria-modal": "true",
    "aria-label": `Twitter Ninja · ${t('settings')}`
  }, /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-panel-mask",
    onClick: panel.close
  }), /*#__PURE__*/external_React_default().createElement("section", {
    className: "tn-panel"
  }, /*#__PURE__*/external_React_default().createElement("header", {
    className: "tn-panel-header"
  }, /*#__PURE__*/external_React_default().createElement("div", null, /*#__PURE__*/external_React_default().createElement("span", {
    className: "tn-panel-brand",
    lang: "en"
  }, "Twitter Ninja"), /*#__PURE__*/external_React_default().createElement("h2", null, t('settings')), /*#__PURE__*/external_React_default().createElement("p", {
    className: "tn-panel-notice"
  }, t('instantChanges'))), /*#__PURE__*/external_React_default().createElement("button", {
    className: "tn-panel-close",
    type: "button",
    "aria-label": t('close'),
    onClick: panel.close
  }, "\u2715")), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-panel-body"
  }, /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-panel-card"
  }, /*#__PURE__*/external_React_default().createElement("h3", {
    className: "tn-panel-group"
  }, t('ui')), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-setting-row tn-language-row"
  }, /*#__PURE__*/external_React_default().createElement("label", {
    htmlFor: "tn-language",
    className: "tn-setting-label"
  }, t('language')), /*#__PURE__*/external_React_default().createElement(LanguageSelect, null)), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('badges'),
    hint: t('badgesHint'),
    checked: settings.showFollowStatus,
    onChange: next => set('showFollowStatus', next)
  }), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('bios'),
    hint: t('biosHint'),
    checked: settings.showUserSignature,
    onChange: next => set('showUserSignature', next)
  }), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('drawer'),
    hint: t('drawerHint'),
    checked: settings.enableDrawerView,
    onChange: next => set('enableDrawerView', next)
  }), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('hidden'),
    hint: t('reveal'),
    checked: settings.showHiddenContent,
    onChange: next => set('showHiddenContent', next)
  }), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('quickBlock'),
    checked: settings.showQuickBlock,
    onChange: next => set('showQuickBlock', next)
  }), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('collapseDiscover'),
    checked: settings.collapseDiscover,
    onChange: next => set('collapseDiscover', next)
  }), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('showBlockedMutedReplies'),
    hint: t('blockedMutedRepliesHint'),
    disabled: !canRevealReplies(),
    checked: canRevealReplies() && settings.showBlockedMutedReplies,
    onChange: next => {
      if (canRevealReplies()) set('showBlockedMutedReplies', next);
    }
  }), !canRevealReplies() && /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-filter-info",
    role: "status"
  }, /*#__PURE__*/external_React_default().createElement("span", {
    "aria-hidden": "true"
  }, "\u24D8"), /*#__PURE__*/external_React_default().createElement("div", null, /*#__PURE__*/external_React_default().createElement("a", {
    href: "/settings/search",
    target: "_blank",
    rel: "noopener noreferrer"
  }, t('searchFilterHint')), /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    disabled: searchGate.status === 'checking',
    onClick: () => void checkSearchFilter(searchGate.status === 'locked')
  }, searchGate.status === 'checking' ? '…' : t(searchGate.status === 'locked' ? 'disableFilter' : 'retry')))), /*#__PURE__*/external_React_default().createElement("h3", {
    className: "tn-panel-group"
  }, t('side')), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-segment"
  }, /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    "data-active": settings.drawerPosition === 'left' ? 'true' : 'false',
    onClick: () => set('drawerPosition', 'left')
  }, t('left')), /*#__PURE__*/external_React_default().createElement("button", {
    type: "button",
    "data-active": settings.drawerPosition === 'right' ? 'true' : 'false',
    onClick: () => set('drawerPosition', 'right')
  }, t('right')))), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-panel-card"
  }, /*#__PURE__*/external_React_default().createElement("h3", {
    className: "tn-panel-group"
  }, t('automation')), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('autoBlock'),
    hint: t('autoHint'),
    checked: settings.autoBlockEnabled,
    onChange: next => set('autoBlockEnabled', next)
  }), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('blockBack'),
    checked: settings.autoBlockMutualBlockers,
    onChange: next => set('autoBlockMutualBlockers', next)
  }), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('ai'),
    hint: t('aiHint'),
    checked: settings.aiEnabled,
    onChange: next => set('aiEnabled', next)
  }), /*#__PURE__*/external_React_default().createElement(AIConnection, null), /*#__PURE__*/external_React_default().createElement(ToggleRow, {
    label: t('aiBlock'),
    hint: t('aiBlockHint'),
    checked: settings.aiAutoEvaluate,
    onChange: next => set('aiAutoEvaluate', next)
  }), /*#__PURE__*/external_React_default().createElement("div", {
    className: "tn-panel-stat"
  }, t('blockedCount', {
    n: settings.localBlockList.length
  }))))));
});
;// ./projects/twitter-ninja/features/follow-badge/index.ts





const MARK = 'data-tn-badge';
const MAX_CONCURRENT = 3;
let follow_badge_observer = null;
let unsubscribe = null;
let follow_badge_scheduled = false;
let running = 0;
let blocks;
let stopBlocks;
const cellProfiles = new WeakMap();
const queue = [];
const pickHandle = cell => {
  const links = Array.from(cell.querySelectorAll('a[href^="/"]'));
  for (const link of links) {
    const href = link.getAttribute('href') ?? '';
    const matched = href.match(/^\/([A-Za-z0-9_]{1,20})(?:$|\?)/);
    if (matched) return matched[1];
  }
  return '';
};
const findHandleAnchor = cell => {
  const links = Array.from(cell.querySelectorAll('a[href^="/"]'));
  return links.find(link => (link.textContent ?? '').trim().startsWith('@')) ?? links[0] ?? null;
};
const ownBadge = cell => {
  const badges = Array.from(cell.querySelectorAll('.tn-badge'));
  return badges.find(badge => badge.closest('[data-testid="User-Name"]') === cell) ?? null;
};
const mountBadge = (cell, badge) => {
  const anchor = findHandleAnchor(cell);
  const wrap = anchor?.parentElement;
  const row = wrap?.parentElement;
  if (wrap && row && cell.contains(row) && getComputedStyle(row).flexDirection === 'row') {
    row.insertBefore(badge, wrap.nextSibling);
    return true;
  }
  if (wrap) {
    wrap.appendChild(badge);
    return true;
  }
  return false;
};
const describe = state => {
  if (state.blocking) return {
    text: t('blocked'),
    kind: 'blocked'
  };
  if (state.blockedBy) return {
    text: t('blocksYou'),
    kind: 'blocked-by'
  };
  if (state.following && state.followedBy) return {
    text: t('mutual'),
    kind: 'mutual'
  };
  if (state.following) return {
    text: t('following'),
    kind: 'following'
  };
  if (state.followedBy) return {
    text: t('followsYou'),
    kind: 'follows-you'
  };
  return null;
};
const updateCell = (cell, handle, described) => {
  const existing = ownBadge(cell);
  if (!described) {
    existing?.remove();
    cell.setAttribute(MARK, 'none');
    return;
  }
  let badge = existing;
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'tn-badge';
    const dot = document.createElement('i');
    dot.className = 'tn-badge-dot';
    const label = document.createElement('span');
    label.className = 'tn-badge-label';
    badge.append(dot, label);
    if (!mountBadge(cell, badge)) {
      cell.setAttribute(MARK, 'failed');
      return;
    }
  }
  badge.dataset.kind = described.kind;
  badge.title = `@${handle} · ${described.text}`;
  const label = badge.querySelector('.tn-badge-label');
  if (label) label.textContent = described.text;
  cell.dataset.tnHandle = handle.toLowerCase();
  cell.setAttribute(MARK, described.kind);
};
const pump = () => {
  while (running < MAX_CONCURRENT && queue.length > 0) {
    const task = queue.shift();
    if (!task) break;
    running += 1;
    void applyBadge(task.cell, task.handle).finally(() => {
      running -= 1;
      pump();
    });
  }
};
const applyBadge = async (cell, handle) => {
  if (!cell.isConnected) return;
  const profile = await twitterAPI.getUserProfile(handle);
  if (!cell.isConnected || pickHandle(cell).toLowerCase() !== handle.toLowerCase() || !reaxel_Settings.store.showFollowStatus) return;
  if (!profile) {
    cell.setAttribute(MARK, 'failed');
    return;
  }
  cellProfiles.set(cell, profile);
  const relation = relationshipStore.resolve(handle, profile);
  updateCell(cell, handle, describe({
    ...relation,
    blocking: blocks?.read(profile.userId) ?? relation.blocking
  }));
};
const renderBadge = (cell, handle) => {
  cell.setAttribute(MARK, 'pending');
  cell.dataset.tnHandle = handle.toLowerCase();
  queue.push({
    cell,
    handle
  });
  pump();
};
const cellHasBadge = cell => Boolean(ownBadge(cell));
const follow_badge_scan = () => {
  if (!reaxel_Settings.store.showFollowStatus) return;
  if (!blocks) {
    try {
      blocks = blockActions();
      stopBlocks = blocks.subscribe(scheduleScan);
    } catch {}
  }
  const cells = document.querySelectorAll('[data-testid="User-Name"]');
  cells.forEach(node => {
    if (!(node instanceof HTMLElement)) return;
    const handle = pickHandle(node);
    const mark = node.getAttribute(MARK);
    const profile = cellProfiles.get(node);
    if (profile && handle.toLowerCase() === node.dataset.tnHandle) {
      const live = blocks?.read(profile.userId);
      if (live !== undefined && mark === 'blocked' !== live) {
        updateCell(node, handle, describe({
          ...relationshipStore.resolve(handle, profile),
          blocking: live
        }));
        return;
      }
    }
    if (handle.toLowerCase() === node.dataset.tnHandle && (cellHasBadge(node) || ['none', 'failed', 'pending'].includes(mark ?? ''))) return;
    if (handle.toLowerCase() !== node.dataset.tnHandle) {
      ownBadge(node)?.remove();
      cellProfiles.delete(node);
    }
    if (!handle) {
      node.setAttribute(MARK, 'no-user');
      return;
    }
    renderBadge(node, handle);
  });
};
const scheduleScan = () => {
  if (follow_badge_scheduled) return;
  follow_badge_scheduled = true;
  requestAnimationFrame(() => {
    follow_badge_scheduled = false;
    follow_badge_scan();
  });
};
const handleRelationshipChange = handle => {
  if (!reaxel_Settings.store.showFollowStatus) return;
  document.querySelectorAll('[data-testid="User-Name"]').forEach(node => {
    if (!(node instanceof HTMLElement)) return;
    if (node.dataset.tnHandle !== handle) return;
    void applyBadge(node, handle);
  });
};
const initFollowBadge = () => {
  if (follow_badge_observer) return;
  follow_badge_scan();
  follow_badge_observer = new MutationObserver(scheduleScan);
  follow_badge_observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  unsubscribe = relationshipStore.subscribe(handleRelationshipChange);
};
function translateBadges() {
  const labels = {
    blocked: 'blocked',
    'blocked-by': 'blocksYou',
    mutual: 'mutual',
    following: 'following',
    'follows-you': 'followsYou'
  };
  document.querySelectorAll('.tn-badge[data-kind]').forEach(badge => {
    const key = labels[badge.dataset.kind];
    const label = badge.querySelector('.tn-badge-label');
    if (!key || !label) return;
    label.textContent = t(key);
    badge.title = `@${badge.closest('[data-tn-handle]')?.dataset.tnHandle} · ${label.textContent}`;
  });
}
const stopFollowBadge = () => {
  stopBlocks?.();
  stopBlocks = undefined;
  blocks = undefined;
  follow_badge_observer?.disconnect();
  follow_badge_observer = null;
  unsubscribe?.();
  unsubscribe = null;
  queue.length = 0;
  document.querySelectorAll(`[${MARK}]`).forEach(cell => {
    cell.querySelector('.tn-badge')?.remove();
    cell.removeAttribute(MARK);
    cell.removeAttribute('data-tn-handle');
  });
};
;// ./projects/twitter-ninja/features/signature/index.ts


const signature_MARK = 'data-tn-signature';
let signature_observer = null;
let signature_scheduled = false;
const signature_pickHandle = cell => {
  const links = Array.from(cell.querySelectorAll('a[href^="/"]'));
  for (const link of links) {
    const matched = (link.getAttribute('href') ?? '').match(/^\/([A-Za-z0-9_]{1,20})(?:$|\?)/);
    if (matched) return matched[1];
  }
  return '';
};
const apply = async (cell, handle) => {
  const profile = await twitterAPI.getUserProfile(handle);
  if (!cell.isConnected || !profile?.bio || !reaxel_Settings.store.showUserSignature || signature_pickHandle(cell) !== handle) return;
  if (cell.closest('article')?.querySelector('.tn-signature')) return;
  let container = cell.parentElement;
  while (container && container !== document.body) {
    if (getComputedStyle(container).flexDirection === 'column') break;
    container = container.parentElement;
  }
  if (!container || container === document.body) return;
  const branch = Array.from(container.children).find(child => child.contains(cell));
  if (!branch) return;
  const signature = document.createElement('div');
  signature.className = 'tn-signature';
  signature.dataset.tnTimelineBio = '';
  signature.textContent = profile.bio;
  signature.title = profile.bio;
  container.insertBefore(signature, branch.nextSibling);
};
const signature_scan = () => {
  if (!reaxel_Settings.store.showUserSignature) return;
  document.querySelectorAll('[data-testid="User-Name"]').forEach(node => {
    if (!(node instanceof HTMLElement)) return;
    if (node.closest('#twitter-ninja-drawer')) return;
    if (node.getAttribute(signature_MARK)) return;
    const handle = signature_pickHandle(node);
    if (!handle) {
      node.setAttribute(signature_MARK, 'no-user');
      return;
    }
    node.setAttribute(signature_MARK, 'pending');
    void apply(node, handle);
  });
};
const signature_scheduleScan = () => {
  if (signature_scheduled) return;
  signature_scheduled = true;
  requestAnimationFrame(() => {
    signature_scheduled = false;
    signature_scan();
  });
};
const initSignature = () => {
  if (signature_observer) return;
  signature_scan();
  signature_observer = new MutationObserver(signature_scheduleScan);
  signature_observer.observe(document.body, {
    childList: true,
    subtree: true
  });
};
const stopSignature = () => {
  signature_observer?.disconnect();
  signature_observer = null;
  document.querySelectorAll('[data-tn-timeline-bio]').forEach(node => node.remove());
  document.querySelectorAll(`[${signature_MARK}]`).forEach(node => node.removeAttribute(signature_MARK));
};
;// ./projects/twitter-ninja/features/hidden-content/index.ts


const hidden_content_MARK = 'data-tn-hidden';
let hidden_content_observer = null;
let hidden_content_scheduled = false;
const reveal = notice => {
  const nativeShow = Array.from(notice.querySelectorAll('button:not(.tn-reveal), [role="button"]:not(.tn-reveal)')).find(button => /^(?:(?:show|view|ver|mostrar|voir|afficher|anzeigen|ansehen|exibir)(?:\s|$)|查看|显示|表示|보기|게시물 보기)/i.test(button.textContent?.trim() ?? ''));
  if (nativeShow) {
    nativeShow.click();
    return;
  }
  notice.querySelectorAll('[style*="display: none"]').forEach(node => {
    node.style.display = '';
  });
  notice.querySelectorAll('[style*="filter: blur"]').forEach(node => {
    node.style.filter = '';
  });
};
const hidden_content_scan = () => {
  if (!reaxel_Settings.store.showHiddenContent) return;
  document.querySelectorAll('[data-testid="placementTracking"]').forEach(element => {
    if (element.getAttribute(hidden_content_MARK)) return;
    const text = element.textContent ?? '';
    if (!/blocked|muted|unavailable|屏蔽|静音|不可用|ブロック|ミュート|表示できません|차단|뮤트|볼 수 없|bloquead|silenciad|no disponible|bloqué|masqué|indisponible|blockiert|stummgeschaltet|nicht verfügbar|indisponível/i.test(text)) return;
    const container = element.closest('article') ?? element.closest('[data-testid="cellInnerDiv"]');
    if (!(container instanceof HTMLElement)) return;
    element.setAttribute(hidden_content_MARK, 'done');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tn-reveal';
    button.textContent = t('reveal');
    button.addEventListener('click', () => {
      reveal(element);
      button.remove();
    });
    element.appendChild(button);
  });
};
const hidden_content_scheduleScan = () => {
  if (hidden_content_scheduled) return;
  hidden_content_scheduled = true;
  requestAnimationFrame(() => {
    hidden_content_scheduled = false;
    hidden_content_scan();
  });
};
const initHiddenContent = () => {
  if (hidden_content_observer) return;
  hidden_content_scan();
  hidden_content_observer = new MutationObserver(hidden_content_scheduleScan);
  hidden_content_observer.observe(document.body, {
    childList: true,
    subtree: true
  });
};
function translateRevealButtons() {
  document.querySelectorAll('.tn-reveal').forEach(button => {
    button.textContent = t('reveal');
  });
}
const stopHiddenContent = () => {
  if (!hidden_content_observer) return;
  hidden_content_observer?.disconnect();
  hidden_content_observer = null;
  document.querySelectorAll(`[${hidden_content_MARK}]`).forEach(notice => {
    notice.querySelector('.tn-reveal')?.remove();
    notice.removeAttribute(hidden_content_MARK);
  });
};
;// ./projects/twitter-ninja/features/auto-block/index.ts




const auto_block_MARK = 'data-tn-autoblock';
let auto_block_observer = null;
let auto_block_scheduled = false;
let processing = false;
let generation = 0;
const auto_block_pending = [];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const notify = (title, detail) => {
  const node = document.createElement('div');
  node.className = 'tn-toast';
  const strong = document.createElement('strong');
  strong.textContent = title;
  const span = document.createElement('span');
  span.textContent = detail;
  node.append(strong, span);
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 5000);
};
const auto_block_pickHandle = cell => {
  const links = Array.from(cell.querySelectorAll('a[href^="/"]'));
  for (const link of links) {
    const matched = (link.getAttribute('href') ?? '').match(/^\/([A-Za-z0-9_]{1,20})(?:$|\?)/);
    if (matched) return matched[1];
  }
  return '';
};
const inspect = async (cell, handle) => {
  const started = generation;
  const active = () => started === generation && reaxel_Settings.store.autoBlockEnabled && cell.isConnected && auto_block_pickHandle(cell) === handle;
  if (!active()) return;
  const profile = await twitterAPI.getUserProfile(handle);
  if (!active() || !profile) return;
  if (reaxel_Settings.isInBlockList(profile.userId)) return;
  let aiReason = '';
  if (reaxel_Settings.store.aiEnabled && reaxel_Settings.store.aiAutoEvaluate) {
    const tweets = await twitterAPI.getUserTweets(profile.userId, 20);
    if (!active() || !reaxel_Settings.store.aiEnabled || !reaxel_Settings.store.aiAutoEvaluate) return;
    const evaluation = await aiEvaluator.evaluateUser({
      userId: profile.userId,
      username: profile.handle,
      displayName: profile.name,
      bio: profile.bio,
      tweets: tweets.map(tweet => ({
        text: tweet?.legacy?.full_text ?? '',
        timestamp: tweet?.legacy?.created_at ?? ''
      })),
      replies: []
    });
    if (reaxel_Settings.store.aiEnabled && aiEvaluator.shouldAutoBlock(evaluation)) {
      aiReason = `AI ${evaluation.confidence}%: ${evaluation.reasoning}`;
    }
  }
  if (!active()) return;
  const reason = aiReason || (reaxel_Settings.store.autoBlockMutualBlockers && profile.blockedBy ? t('blocksYou') : '');
  if (!reason) {
    cell.setAttribute(auto_block_MARK, 'skipped');
    return;
  }
  const success = await twitterAPI.blockUser(profile.userId);
  if (success) {
    reaxel_Settings.addToBlockList(profile.userId);
    cell.setAttribute(auto_block_MARK, 'blocked');
    notify(`${t('blocked')} · @${profile.handle}`, reason);
  }
};
const drain = async () => {
  if (processing) return;
  processing = true;
  while (auto_block_pending.length > 0) {
    const cell = auto_block_pending.shift();
    if (!cell) break;
    const handle = auto_block_pickHandle(cell);
    try {
      if (handle) await inspect(cell, handle);
    } catch (error) {
      console.error('[Twitter Ninja] 自动拉黑失败:', error);
    }
    await sleep(reaxel_Settings.store.requestDelay);
  }
  processing = false;
};
const auto_block_scan = () => {
  if (!reaxel_Settings.store.autoBlockEnabled) return;
  document.querySelectorAll('[data-testid="User-Name"]').forEach(node => {
    if (!(node instanceof HTMLElement)) return;
    if (node.getAttribute(auto_block_MARK)) return;
    if (node.closest('#twitter-ninja-drawer')) return;
    node.setAttribute(auto_block_MARK, 'queued');
    auto_block_pending.push(node);
  });
  void drain();
};
const auto_block_scheduleScan = () => {
  if (auto_block_scheduled) return;
  auto_block_scheduled = true;
  requestAnimationFrame(() => {
    auto_block_scheduled = false;
    auto_block_scan();
  });
};
const initAutoBlock = () => {
  if (auto_block_observer) return;
  auto_block_scan();
  auto_block_observer = new MutationObserver(auto_block_scheduleScan);
  auto_block_observer.observe(document.body, {
    childList: true,
    subtree: true
  });
};
const stopAutoBlock = () => {
  if (!auto_block_observer) return;
  generation++;
  auto_block_observer?.disconnect();
  auto_block_observer = null;
  auto_block_pending.length = 0;
  document.querySelectorAll(`[${auto_block_MARK}]`).forEach(cell => cell.removeAttribute(auto_block_MARK));
};
;// ./projects/twitter-ninja/features/drawer/navigation.ts


function installDrawerNavigation() {
  const onClick = event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target;
    if (!(target instanceof Element) || target.closest('#twitter-ninja-root, button, [role="button"], video, [data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="tweetPhoto"], [data-testid="card.wrapper"], [data-testid="reply"], [data-testid="retweet"], [data-testid="like"], [data-testid="bookmark"], [data-testid="caret"]')) return;
    if (window.getSelection()?.toString()) return;
    const article = target.closest('article');
    if (!article) return;
    const quote = closestQuote(target);
    const anchor = target.closest('a[href]');
    const linkedId = statusId(anchor);
    if (anchor && !linkedId) return;
    const parentId = articleId(article);
    const id = linkedId || (quote ? quotedId(quote) : parentId);
    if (!id && !(quote && parentId)) return;
    event.preventDefault();
    event.stopPropagation();
    reaxel_Drawer.open(id, !quote && id === parentId ? article : undefined, quote ? parentId : undefined);
  };
  const onKey = event => {
    if (event.key !== 'Escape' || !reaxel_Drawer.store.depth || document.querySelector('.tn-panel-layer')) return;
    if (Array.from(document.querySelectorAll('#layers [role="menu"], #layers [aria-modal="true"], #layers [data-testid="sheetDialog"]')).some(node => !node.closest('#twitter-ninja-root'))) return;
    event.preventDefault();
    event.stopPropagation();
    reaxel_Drawer.close();
  };
  const controller = new AbortController();
  const options = {
    capture: true,
    signal: controller.signal
  };
  document.addEventListener('click', onClick, options);
  document.addEventListener('keydown', onKey, options);
  window.addEventListener('popstate', reaxel_Drawer.close, options);
  return () => {
    controller.abort();
    reaxel_Drawer.close();
  };
}
;// ./projects/twitter-ninja/features/drawer/header-actions.ts

function headerActionStart(article, caret) {
  const grok = Array.from(article.querySelectorAll('[aria-label*="grok" i]')).find(node => !closestQuote(node) && !node.closest('[role="group"]'));
  if (!grok) return caret;
  let start = grok;
  while (start.parentElement && !start.parentElement.contains(caret)) start = start.parentElement;
  return start !== article && article.contains(start) ? start : caret;
}
;// ./projects/twitter-ninja/features/quick-block/timeline.tsx






function targetOf(caret, id) {
  const key = Object.keys(caret).find(name => name.startsWith('__reactFiber$'));
  let owner = key ? Reflect.get(caret, key) : undefined;
  while (owner) {
    const tweet = owner.memoizedProps?.tweet;
    if (tweet?.id_str === id && tweet.user?.id_str && tweet.user.screen_name) {
      return {
        authorId: tweet.user.id_str,
        handle: tweet.user.screen_name,
        authorBlocked: !!tweet.user.blocking
      };
    }
    owner = owner.return;
  }
}
function installTimelineBlock() {
  const mounts = new Map();
  let frame = 0;
  const scan = () => {
    frame = 0;
    for (const [caret, mount] of mounts) {
      if (!caret.isConnected || !mount.host.isConnected) {
        mount.root.unmount();
        mount.host.remove();
        mounts.delete(caret);
      }
    }
    document.querySelectorAll('article[data-testid="tweet"] [data-testid="caret"]').forEach(caret => {
      if (caret.closest('#twitter-ninja-root') || closestQuote(caret)) return;
      const article = caret.closest('article');
      const id = articleId(article);
      const target = id ? targetOf(caret, id) : undefined;
      const mount = mounts.get(caret);
      if (!target || target.authorId === getCurrentUserId()) {
        if (mount) {
          mount.root.unmount();
          mount.host.remove();
          mounts.delete(caret);
        }
        return;
      }
      if (mount && mount.target.authorId === target.authorId && mount.target.handle === target.handle && mount.target.authorBlocked === target.authorBlocked) return;
      const host = mount?.host ?? document.createElement('span');
      if (!mount) {
        host.className = 'tn-timeline-block';
        headerActionStart(article, caret).before(host);
      }
      const root = mount?.root ?? (0,client/* createRoot */.H)(host);
      mounts.set(caret, {
        host,
        root,
        target
      });
      root.render(/*#__PURE__*/external_React_default().createElement(QuickBlock, {
        key: target.authorId,
        tweet: target,
        validate: () => targetOf(caret, articleId(article))?.authorId === target.authorId
      }));
    });
  };
  const observer = new MutationObserver(() => {
    if (!frame) frame = requestAnimationFrame(scan);
  });
  scan();
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['href', 'data-testid']
  });
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    mounts.forEach(({
      root,
      host
    }) => {
      root.unmount();
      host.remove();
    });
    mounts.clear();
  };
}
;// ./projects/twitter-ninja/features/hidden-content/native-replies.tsx








function listFor(id) {
  const cell = document.querySelector('main [data-testid="primaryColumn"] [role="region"] [data-testid="cellInnerDiv"]');
  const key = cell && Object.keys(cell).find(name => name.startsWith('__reactFiber$'));
  for (let owner = key && Reflect.get(cell, key); owner; owner = owner.return) {
    const list = owner.stateNode;
    if (list?.props?.cacheKey === `conversation-${id}` && typeof list._getList === 'function') return list;
  }
}
const Controller = (0,external_ReaxesReact_namespaceObject.reaxper)(({
  page,
  list
}) => {
  const focal = page.store.tweetId;
  const search = useReplySearch(focal);
  const replies = mergeReplies(page.store.replies, search?.store.replies);
  const relations = blockActions();
  const targets = (0,external_React_.useSyncExternalStore)(relations.subscribe, () => replies.filter(reply => (relations.read(reply.authorId) ?? reply.authorBlocked) || (relations.readMuted(reply.authorId) ?? reply.authorMuted)).map(reply => `${reply.id}:${reply.inReplyToId}`).join(','));
  const [attempt, retry] = (0,external_React_.useState)(0);
  const [failed, fail] = (0,external_React_.useState)('');
  const reason = failed || search?.store.error || page.store.error;
  const action = failed ? () => {
    fail('');
    retry(attempt + 1);
  } : search?.store.error ? search.load : page.store.error ? page.store.cursor ? page.loadMore : page.reload : search?.store.cursor && !search.store.loading ? search.load : page.store.hasMore ? page.loadMore : undefined;
  const label = action ? t(reason ? 'retry' : 'more') : '';
  (0,external_React_.useEffect)(() => {
    let active = true;
    const load = pageModules();
    const react = load(174394);
    const entities = load(140401).A;
    const {
      store
    } = pageContext();
    const pairs = targets ? targets.split(',').map(pair => pair.split(':')) : [];
    const original = list._getList;
    let installed;
    const mount = async () => {
      if (pairs.length && !failed) await store.dispatch(entities.fetchManyIfNeeded(pairs.map(([id]) => id)));
      if (!active) return;
      let previous;
      let merged;
      installed = (...args) => {
        const native = original.apply(list, args);
        if (native === previous) return merged;
        previous = native;
        merged = [...native];
        const idOf = row => row.data?.content?.id;
        const first = merged.findIndex(row => idOf(row) === focal);
        if (first < 0) return merged;
        const Cell = merged[first].constructor;
        for (const [id, parent] of pairs) {
          if (!entities.selectHydrated(store.getState(), id)) continue;
          const current = merged.findIndex(row => idOf(row) === id);
          const parentIndex = merged.findIndex(row => idOf(row) === parent);
          const start = Math.max(first, parentIndex) + 1;
          const at = merged.findIndex((row, index) => index >= start && (row.id === '$footer' || /^\d+$/.test(idOf(row)) && BigInt(idOf(row)) < BigInt(id)));
          const index = current >= 0 ? current : at < 0 ? merged.length : at;
          merged.splice(index, current >= 0 ? 1 : 0, new Cell(`tn-${id}`, {
            content: {
              id
            }
          }, () => react.createElement(load(902873).a6, {
            tweetId: id,
            focalTweetId: focal,
            displayBlocked: true,
            withActions: true,
            withInlineMedia: true,
            withMuteConversation: true
          }), true, merged[index]?.sortIndex ?? '0'));
        }
        if (action) {
          const end = merged.findIndex(row => /^(?:impressionPlaceholder-|header-)tweetdetailrelatedtweets-|^\$footer$/.test(row.id));
          merged.splice(end < 0 ? merged.length : end, 0, new Cell('tn-reply-page', null, () => react.createElement('button', {
            className: 'tn-reply-page',
            title: reason || undefined,
            onClick: action
          }, reason ? `${t('replies')} · ${label}` : label), false, '0'));
        }
        return merged;
      };
      list._getList = installed;
      list.forceUpdate();
    };
    void mount().catch(error => active && fail(xActionError('X · reply hydration', error).message));
    return () => {
      active = false;
      if (list._getList === installed) {
        list._getList = original;
        list.forceUpdate();
      }
    };
  }, [list, targets, action, label, reason, attempt]);
  return null;
});
const expanded = new WeakSet();
function foldDiscover(list) {
  const original = list._getList;
  const react = pageModules()(174394);
  let previous;
  let result;
  list._getList = (...args) => {
    const rows = original.apply(list, args);
    if (previous === rows) return result;
    previous = rows;
    const heading = rows.find(row => row.id.startsWith('header-tweetdetailrelatedtweets-') && row.data?.type === 'ui_moduleHeader' && row.data.content?.header?.text);
    if (!heading) return result = rows;
    const module = heading.id.slice(7);
    const open = expanded.has(list);
    const toggle = () => {
      if (open) expanded.delete(list);else expanded.add(list);
      previous = undefined;
      list.forceUpdate();
    };
    result = rows.filter(row => open || !row.id.startsWith(`${module}-`)).map(row => row === heading ? new heading.constructor(heading.id, heading.data, () => react.createElement('button', {
      type: 'button',
      className: 'tn-discover',
      'aria-expanded': open,
      onClick: toggle
    }, heading.data.content.header.text), heading.canBeAnchor, heading.sortIndex) : row);
    return result;
  };
  list.forceUpdate();
  return () => {
    list._getList = original;
    list.forceUpdate();
  };
}
function installNativeReplies(collapse, reveal) {
  let frame = 0;
  let current;
  let root;
  let page;
  let unfold;
  const stop = () => {
    root?.unmount();
    page?.dispose();
    unfold?.();
    root = undefined;
    unfold = undefined;
    current = undefined;
  };
  const scan = () => {
    frame = 0;
    const id = location.pathname.match(/^\/(?:\w+|i\/web)\/status\/(\d+)\/?$/)?.[1];
    const list = id ? listFor(id) : undefined;
    if (list === current) return;
    stop();
    if (!list || !id) return;
    current = list;
    if (collapse) unfold = foldDiscover(list);else expanded.delete(list);
    if (!reveal) return;
    page = createPage(id);
    root = (0,client/* createRoot */.H)(document.createElement('div'));
    root.render(/*#__PURE__*/external_React_default().createElement(Controller, {
      list: list,
      page: page
    }));
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(scan);
  };
  const observer = new MutationObserver(schedule);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  window.addEventListener('popstate', schedule);
  schedule();
  return () => {
    observer.disconnect();
    window.removeEventListener('popstate', schedule);
    cancelAnimationFrame(frame);
    stop();
  };
}
;// ./projects/twitter-ninja/app/features.ts











function bind(enabled, start, stop, options = () => []) {
  return (0,external_Reaxes_namespaceObject.obsReaction)(first => {
    if (!first) stop();
    if (enabled()) start();
  }, () => enabled() ? [true, ...options()] : [false]);
}
function installFeatures() {
  const settings = reaxel_Settings.store;
  let stopNavigation;
  let stopTimelineBlock;
  let stopNativeReplies;
  const refresh = () => {
    if (settings.showBlockedMutedReplies || reaxel_SettingsPanel.store.opened) void checkSearchFilter();
  };
  refresh();
  window.addEventListener('focus', refresh);
  const reveal = () => settings.showBlockedMutedReplies && canRevealReplies();
  bind(() => settings.collapseDiscover || reveal(), () => {
    stopNativeReplies = installNativeReplies(settings.collapseDiscover, reveal());
  }, () => stopNativeReplies?.(), () => [settings.collapseDiscover, reveal()]);
  bind(() => settings.showQuickBlock, () => {
    stopTimelineBlock = installTimelineBlock();
  }, () => stopTimelineBlock?.());
  bind(() => settings.enableDrawerView, () => {
    stopNavigation = installDrawerNavigation();
  }, () => stopNavigation?.());
  bind(() => settings.showUserSignature, initSignature, stopSignature);
  bind(() => settings.showFollowStatus, initFollowBadge, stopFollowBadge);
  bind(() => settings.showHiddenContent, initHiddenContent, stopHiddenContent);
  bind(() => settings.autoBlockEnabled, initAutoBlock, stopAutoBlock, () => [settings.autoBlockMutualBlockers, settings.aiEnabled, settings.aiAutoEvaluate, settings.aiBlockThreshold, settings.aiEndpoint, settings.aiModel]);
  (0,external_Reaxes_namespaceObject.obsReaction)(first => {
    if (first) return;
    translateBadges();
    translateRevealButtons();
  }, () => [language()]);
}
;// ./projects/twitter-ninja/platform/x/detail-block-navigation.ts
const blockRedirect = /^componentDidUpdate\((\w+)\)\{if\(this\.props\.tweet&&\1\.tweet&&!\1\.tweet\.user\.blocking&&this\.props\.tweet\.user\.blocking\)\{let\{history:(\w+)\}=this\.props;\2\.goBack\(\{backLocation:["']\/["']\}\)\}\}$/;
const guarded = new WeakSet();
const detail_block_navigation_statusId = () => location.pathname.match(/^\/(?:\w+|i\/web)\/status\/(\d+)\/?$/)?.[1];
function installDetailBlockNavigation() {
  const arm = event => {
    if (!(event.target instanceof Element) || !event.target.closest('.tn-quick-block, [data-testid="caret"], [role="menuitem"], [data-testid="confirmationSheetConfirm"]')) return;
    const id = detail_block_navigation_statusId();
    if (!id) return;
    for (const caret of Array.from(document.querySelectorAll('main article [data-testid="caret"]'))) {
      if (caret.closest('#twitter-ninja-root')) continue;
      const key = Object.keys(caret).find(name => name.startsWith('__reactFiber$'));
      let owner = key && Reflect.get(caret, key);
      while (owner) {
        const detail = owner.stateNode;
        if (detail?.props?.tweet?.id_str === id && typeof detail.componentDidUpdate === 'function') {
          if (guarded.has(detail)) return;
          const update = detail.componentDidUpdate;
          if (blockRedirect.test(Function.prototype.toString.call(update).replace(/\s+/g, ''))) {
            detail.componentDidUpdate = function (previous, ...args) {
              if (detail_block_navigation_statusId() === this.props.tweet?.id_str && previous.tweet?.user && !previous.tweet.user.blocking && this.props.tweet?.user?.blocking) return;
              return update.call(this, previous, ...args);
            };
            guarded.add(detail);
            return;
          }
        }
        owner = owner.return;
      }
    }
  };
  window.addEventListener('click', arm, true);
}
;// ./projects/twitter-ninja/index.tsx














/* 抑制 webpack overlay 误捕 ResizeObserver 循环错误 */
window.addEventListener('error', event => {
  if (event.message?.includes('ResizeObserver loop completed with undelivered notifications')) {
    event.stopPropagation();
  }
}, true);
installGraphqlHarvester();
installRelationshipObserver();
installDetailBlockNavigation();
const whenBodyReady = () => new Promise(resolve => {
  if (document.body) {
    resolve();
    return;
  }
  document.addEventListener('DOMContentLoaded', () => resolve(), {
    once: true
  });
});
const mountReactUI = () => {
  const container = document.createElement('div');
  container.id = 'twitter-ninja-root';
  document.body.appendChild(container);
  (0,client/* createRoot */.H)(container).render(/*#__PURE__*/external_React_default().createElement((external_React_default()).Fragment, null, /*#__PURE__*/external_React_default().createElement(SettingsPanel, null), /*#__PURE__*/external_React_default().createElement(Drawer, null)));
};
const registerMenuCommands = () => {
  try {
    GM.registerMenuCommand(`⚙️ Twitter Ninja · ${t('settings')}`, reaxel_SettingsPanel.open);
    GM.registerMenuCommand(`📊 ${t('blockList')}`, () => {
      const count = reaxel_Settings.store.localBlockList.length;
      alert(t('blockedCount', {
        n: count
      }));
    });
    GM.registerMenuCommand(`🔄 ${t('reset')}`, async () => {
      if (!confirm(t('resetConfirm'))) return;
      await GM.setValue('twitter-ninja-settings', null);
      location.reload();
    });
  } catch (error) {
    console.warn('[Twitter Ninja] 菜单注册失败:', error);
  }
};
const bootstrap = async () => {
  await whenBodyReady();
  observePageLanguage();
  openRequestedQuote();
  try {
    await reaxel_Settings.load();
  } catch (error) {
    console.error('[Twitter Ninja] 设置初始化失败:', error);
  }
  installFeatures();
  try {
    mountReactUI();
  } catch (error) {
    console.error('[Twitter Ninja] React 挂载失败:', error);
  }
  registerMenuCommands();
  console.log('[Twitter Ninja] ✅ 初始化完成');
};
void bootstrap();
/******/ })()
;