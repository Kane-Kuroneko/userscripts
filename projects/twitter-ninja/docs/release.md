# Twitter Ninja 发布规则

## Greasy Fork 发布规则

Greasy Fork 的元数据规范未提供可用于站内展示与搜索的 `@tag` 字段，未知元数据字段不会产生站内标签。SEO 检索词应自然写入多语言 `@name` 和 `@description`，选用与实际功能相符的词，例如 X/Twitter、时间线、推文、文字侧栏、图片下载、MP4 和用户简介。本项目在脚本头另设 `twitter`、`media`、`reading` 三个 `@tag`，供 Tampermonkey 的标签列表使用。保留默认 `@name` 与 `@namespace`，以便管理器识别原安装。

Greasy Fork 上传的 twitter-ninja.user.js 必须使用**未压缩、可读的正式构建**。禁止上传 webpack minifier 生成的压缩包。压缩会妨碍用户检查脚本源码；这个要求适用于每次发布，不得以体积或构建默认值为理由跳过。

GitHub Actions 的构建必须设置 GREASYFORK_UPLOAD=true。projects/twitter-ninja/release/prepare.ts 从 dist/main.user.js 生成 Greasy Fork 上传文件，并在上传前验证文件超过 100 行且不超过 Greasy Fork 的 2 MB 限制。更改构建流程时，保留这一开关和校验。

本地复现 Greasy Fork 发布构建：

~~~bash
VERSION=1.1.1
SCRIPT_VERSION=$VERSION NODE_ENV=production GREASYFORK_UPLOAD=true npm run build:twitter-ninja
SCRIPT_VERSION=$VERSION npx --no-install tsx projects/twitter-ninja/release/prepare.ts
~~~

将示例版本号替换为准备发布的版本。发布流水线会执行相同的设置和校验。

Greasy Fork 的 HTML 清理器允许 color、background-color、border 这几个 CSS 属性，但线上实测只保留了行内 strong 标签的 color。标题和段落上的 style 会被移除。因此详情页的文字配色应使用 strong 内联颜色。padding、margin 等布局属性也会被删除。每次改变配色后必须检查清理后的实际页面。

## X 请求边界

X 的帖子、评论、搜索、媒体浏览与账号操作交给原生界面。禁止脚本主动调用 X 的内部业务动作、模拟 X 按钮点击、修改路由、手写接口、生成其他清晰度地址或预取。正式包仅允许 pbs.twimg.com 和 video.twimg.com 两个媒体主机。仅在用户明确选定文件后请求其现有地址。脚本管理器所需的 @require 依赖在发布时单独核对。

发布验证只使用本地依赖和合成 DOM。禁止在真实账号或真实浏览器运行脚本。先运行上方构建与发布检查，再执行以下离线验证。

~~~bash
npx --no-install tsc -p projects/twitter-ninja
npx --no-install tsx --test projects/twitter-ninja/features/*/*.test.ts
npx --no-install tsx projects/twitter-ninja/release/smoke.ts
~~~

GitHub Actions 由 twitter-ninja/vX.Y.Z 标签触发，保留 switch520 的发行文件，并通过 latest/download 地址供 Greasy Fork 同步。检查发行文件摘要和版本。同步状态以 Greasy Fork 实际元数据为准。

## 用户脚本管理器兼容性

目前元数据声明了实际使用的 GM.getValue、GM.setValue、GM.xmlHttpRequest 和 GM.registerMenuCommand 权限，并通过 @connect 声明跨域请求主机。React、ReactDOM、MobX 和 Reaxes UMD 依赖通过 HTTPS @require 加载。

Violentmonkey 自 2.12.0 起提供 Greasemonkey 风格 GM.* 别名；本脚本使用返回 Promise 的 GM.xmlHttpRequest，因此建议最低使用 Violentmonkey 2.18.3。ScriptCat 的 API 文档与类型声明也提供本脚本使用的 Promise 风格 API、@grant、@connect 和 @require。因此静态审查表明当前元数据和 API 用法与 Violentmonkey 2.18.3 及 ScriptCat 的公开接口相匹配。

仓库的离线冒烟测试使用 jsdom 和合成页面验证脚本功能，不会安装或启动各个脚本管理器。发布说明应将这项结论表述为基于公开 API 的兼容性审查；只有在 Violentmonkey 和 ScriptCat 中分别完成实际安装及功能验证后，才能声称经过管理器实测。此处的 ScriptCat 指脚本猫。若用户所说的“xxcat”指另一款名为 XCat 的产品，需按该产品文档单独核查。
