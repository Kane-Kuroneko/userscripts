# Twitter Ninja release process

## Greasy Fork description assets

Greasy Fork does not use `@tag` as a site search field. Put relevant search terms naturally in localized `@name` and `@description` metadata. The script header also carries Tampermonkey tags.

The Greasy Fork description has eight complete localized HTML files, one for each locale in `i18n/catalog.ts`. `release/readme-content.ts` is the content source. Run `npm run readme:twitter-ninja` to update the checked-in `README.<locale>.html` files. Keep the same feature, setup, privacy, account-risk and feedback sections in every locale. The release check compares the files with the rendered source and checks section, list item and image counts.

Every published HTML attachment is named `info.<locale>.html`. Greasy Fork should use the English file as its default additional information and attach the other seven files to matching localized names.

Greasy Fork requires a readable, unminified userscript. Builds for upload set `GREASYFORK_UPLOAD=true`. `release/prepare.ts` checks the script header, size, line count, dependencies and all eight descriptions.

Prepare a version locally with the following commands.

~~~bash
VERSION=1.4.5
SCRIPT_VERSION=$VERSION npm run readme:twitter-ninja
SCRIPT_VERSION=$VERSION NODE_ENV=production GREASYFORK_UPLOAD=true npm run build:twitter-ninja
SCRIPT_VERSION=$VERSION npx --no-install tsx projects/twitter-ninja/release/prepare.ts
npx --no-install tsc -p projects/twitter-ninja
npx --no-install tsx --test projects/twitter-ninja/core/*.test.ts projects/twitter-ninja/{features,platform}/*/*.test.ts
npx --no-install tsx projects/twitter-ninja/release/smoke.ts
~~~

The browser tests use Playwright Chromium against synthetic pages. They do not open a real X account.

Greasy Fork removes most inline layout styles. Use supported inline color styles on text. Check rendered listing content after a sync.

## X actions and request boundaries

Timeline reads and account actions use the modules and store exposed by the current X page. The script does not construct X requests or supply X authentication tokens. The configurable delay separates automatic account checks. Automatic blocking is opt-in and disabled by default. Neither mechanism guarantees protection from account restrictions.

`GM.xmlHttpRequest` has two purposes. A manual media save requests one selected file from `pbs.twimg.com` or `video.twimg.com`. An enabled AI evaluation sends loaded profile text anonymously to the endpoint selected by the user. The AI endpoint rejects X and Twitter hosts. The `@connect *` grant supports user-selected model endpoints, so it permits the userscript manager to offer access to that configured destination. AI evaluation remains disabled by default.

Do not add raw `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon` transports. Preserve account identity checks, account-action confirmation, rate delay, AI opt-in, anonymous requests and X-host rejection when modifying these paths.

## Manager compatibility

The script declares the GM APIs and network grants used by its runtime. Violentmonkey 2.18.3 or later and ScriptCat expose the Promise-style APIs used here. These are API compatibility reviews. Claim tested manager compatibility only after installing and exercising the script in each manager.

## Release tags

The `twitter-ninja` workflow runs TypeScript, readable bundle, release asset, feature tests and offline DOM checks. Push a `twitter-ninja/vX.Y.Z` tag to publish the versioned GitHub release. The release also keeps the Switch520 download files available.
