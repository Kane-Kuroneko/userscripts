# Twitter Ninja 发布规则

## Greasy Fork 发布规则

Greasy Fork 的元数据规范未提供可用于站内展示与搜索的 `@tag` 字段，未知元数据字段不会产生站内标签。SEO 检索词应自然写入多语言 `@name` 和 `@description`，选用与实际功能相符的词，例如 X/Twitter、时间线、推文、侧栏、媒体画廊、视频播放和用户简介。本项目在脚本头另设 `twitter`、`media`、`reading` 三个 `@tag`，供 Tampermonkey 的标签列表使用。保留默认 `@name` 与 `@namespace`，以便管理器识别原安装。

Greasy Fork 上传的 twitter-ninja.user.js 必须使用**未压缩、可读的正式构建**。禁止上传 webpack minifier 生成的压缩包。压缩会妨碍用户检查脚本源码；这个要求适用于每次发布，不得以体积或构建默认值为理由跳过。

GitHub Actions 的构建必须设置 GREASYFORK_UPLOAD=true。projects/twitter-ninja/release/prepare.ts 从 dist/main.user.js 生成 Greasy Fork 上传文件，并在上传前验证文件超过 100 行且不超过 Greasy Fork 的 2 MB 限制。更改构建流程时，保留这一开关和校验。

本地复现 Greasy Fork 发布构建：

~~~bash
VERSION=0.1.0
SCRIPT_VERSION=$VERSION NODE_ENV=production GREASYFORK_UPLOAD=true npm run build:twitter-ninja
SCRIPT_VERSION=$VERSION npx --no-install tsx projects/twitter-ninja/release/prepare.ts
~~~

将示例版本号替换为准备发布的版本。发布流水线会执行相同的设置和校验。

Greasy Fork 的 HTML 清理器允许 color、background-color、border 这几个 CSS 属性，但线上实测只保留了行内 strong 标签的 color。标题和段落上的 style 会被移除。因此详情页的文字配色应使用 strong 内联颜色。padding、margin 等布局属性也会被删除。每次改变配色后必须检查清理后的实际页面。

## X 请求边界

正式包只读页面已加载的数据。完整会话、翻页和账号操作通过 X 原生界面完成。发布检查拒绝脚本调用 X 的内部接口、业务动作、路由写入和模拟点击。手动保存和复制共用一个 CDN 请求入口。发布检查还会检查合成输入和 GM.download 的声明。

构建后从仓库根目录执行离线验证。冒烟测试使用 jsdom、合成页面及本地依赖。

~~~bash
npx --no-install tsc -p projects/twitter-ninja
npx --no-install tsx --test projects/twitter-ninja/core/*.test.ts projects/twitter-ninja/features/*/*.test.ts
npx --no-install tsx projects/twitter-ninja/release/smoke.ts
~~~

## 用户脚本管理器兼容性

目前元数据声明了实际使用的 GM.getValue、GM.setValue、GM.xmlHttpRequest、GM.download 和 GM.registerMenuCommand 权限，并通过 @connect 声明跨域请求主机。React、ReactDOM、MobX 和 Reaxes UMD 依赖通过 HTTPS @require 加载。

Tampermonkey 5.4.6226 起接受 Blob 参数。支持该能力时将通过类型和地址校验的文件交给 GM.download。管理器版本较旧、未启用下载权限或不支持此接口时显示本地文件链接，等待用户点击或取消。实际下载失败时当前批次停止。[Tampermonkey 下载接口](https://www.tampermonkey.net/documentation.php?locale=zh&q=GM_download)

Violentmonkey 自 2.12.0 起提供 Greasemonkey 风格 GM.* 别名；本脚本使用返回 Promise 的 GM.xmlHttpRequest，因此建议最低使用 Violentmonkey 2.18.3。ScriptCat 的 API 文档与类型声明也提供本脚本使用的 Promise 风格 API、@grant、@connect 和 @require。这两种管理器走手动确认下载路径。

仓库的离线烟测在测试页面中验证脚本功能，不会安装或启动各个脚本管理器。发布说明应将这项结论表述为基于公开 API 的兼容性审查；只有在 Violentmonkey 和 ScriptCat 中分别完成实际安装及功能验证后，才能声称经过管理器实测。此处的 ScriptCat 指脚本猫。若用户所说的“xxcat”指另一款名为 XCat 的产品，需按该产品文档单独核查。
