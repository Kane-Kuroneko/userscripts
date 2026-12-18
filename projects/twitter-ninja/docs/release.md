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

X 业务只能通过原生界面、页面业务动作或已加载的状态实现。缺少官方模块时暂停相应功能。禁止手写请求、直接调用底层客户端或自行拼装鉴权头。正式包的 @connect 仅允许图片和视频 CDN 以及本地模型地址。发布校验检查上述权限、私有接口特征和独立网络调用数量。冒烟测试仅模拟页面业务动作，对直连 X 的请求报错。

发布前用 Chrome Beta 核对抽屉的首屏、分页、嵌套回复和原生搜索设置入口。切换账号、过滤开关和未加载状态用模拟数据覆盖。

## 用户脚本管理器兼容性

目前元数据声明了实际使用的 GM.getValue、GM.setValue、GM.xmlHttpRequest 和 GM.registerMenuCommand 权限，并通过 @connect 声明跨域请求主机。React、ReactDOM、MobX 和 Reaxes UMD 依赖通过 HTTPS @require 加载。

Violentmonkey 自 2.12.0 起提供 Greasemonkey 风格 GM.* 别名；本脚本使用返回 Promise 的 GM.xmlHttpRequest，因此建议最低使用 Violentmonkey 2.18.3。ScriptCat 的 API 文档与类型声明也提供本脚本使用的 Promise 风格 API、@grant、@connect 和 @require。因此静态审查表明当前元数据和 API 用法与 Violentmonkey 2.18.3 及 ScriptCat 的公开接口相匹配。

仓库的浏览器烟测在测试页面中验证脚本功能，不会安装或启动各个脚本管理器。发布说明应将这项结论表述为基于公开 API 的兼容性审查；只有在 Violentmonkey 和 ScriptCat 中分别完成实际安装及功能验证后，才能声称经过管理器实测。此处的 ScriptCat 指脚本猫。若用户所说的“xxcat”指另一款名为 XCat 的产品，需按该产品文档单独核查。
