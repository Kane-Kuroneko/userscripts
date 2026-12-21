# Twitter Ninja 1.0.4 本地阅读分支风险复审

本次正式包中发现一个显式网络入口，供手动保存和复制图片共用。未发现脚本主动提交 X 账号动作、请求 X 业务接口或向统计服务发送点击日志。**仍有三类可核实的风险**，分别是同页交互进入官方监听范围、浏览和下载产生额外媒体流量、网页脚本与 X 自动化规则存在适用范围上的不确定性。

X 将 “Use non-API-based forms of automation, such as scripting the X website” 列入禁止项。本分支读取页面状态、改动 DOM，并可在一次用户操作后依次保存多项媒体。规则没有为此实现提供明确许可，无法由客户端代码确定平台是否采取账号措施，也没有证据表明调整等待分布可以降低这种风险。[X 自动化规则](https://help.x.com/en/rules-and-policies/x-automation)

## 官方 URL 与可信判断复审

**官方有条件地上报路由。** 完整 href 可进入错误日志和部分业务事件，pathname 与 search 可进入用户可见错误的近期历史。网络性能事件分别读取导航 URL 和请求 URL。Chrome Beta 的 HomeTimeline 样本带首页 Referer。不同路径的脱敏和采样条件见[复审正文](./x-official-telemetry-reaudit.md)和[原文、偏移与请求样本](./x-official-telemetry-reaudit.jsonl)。

**官方会按事件可信属性做判断。** 编辑器用非可信键盘和鼠标移动计数生成布尔值。发帖变量可确认来源和粘贴派生标记。Castle 的点击回调也读取可信属性和时间戳。无法据此确认四组统计整体上传、存在账号总分或脚本操作触发了何种处置。脚本的保存按钮也检查事件可信属性，文件交给支持 Blob 的下载管理器，兼容路径由用户点击本地下载链接。[编辑器 I01–J14](./x-official-telemetry-reaudit.jsonl#L77) · [点击 K01–K12](./x-official-telemetry-reaudit.jsonl#L104) · [保存入口](../features/media-save/activate.ts#L25)

## 针对证据的交互改动

| 官方证据 | 脚本改动与验证范围 |
| --- | --- |
| [A01–D17，路由与日志](./x-official-telemetry-reaudit.jsonl#L1) | 抽屉本地切换，回复使用指向对应帖子 ID 的 X 官方 Web Intent 新标签页，编辑和提交由用户在 X 完成。进入 intent、compose 等页面暂停阅读增强。打开链接后，页面仍按 X 自身规则处理来源和 URL。[回复入口](../features/drawer/index.tsx#L124) · [页面范围](../platform/x/surface.ts#L2) · [X Web Intent](https://docs.x.com/x-for-websites/post-button/guides/web-intent) |
| [T01–J14，输入和编辑器](./x-official-telemetry-reaudit.jsonl#L65) | 阅读快捷键让出编辑区、输入法组合、修饰键、进度滑杆及上层菜单。展开长文、查看简介与复制链接都使用本地数据。脚本没有修改事件可信属性或编辑器参数。[键盘判断](../platform/x/surface.ts#L12) |
| [K01–L04，点击与时序](./x-official-telemetry-reaudit.jsonl#L104) | 移除程序生成的下载点击。媒体按钮只处理注册按钮的 click，不再取消四类按下和抬起事件。关闭缩略条后不再拦截下一次点击。手动保存共用已校验的文件，支持时由 GM.download 接收 Blob。兼容模式显示下载和关闭选项，取消时停止当前批次。浏览器最终是否写入磁盘无法由用户点击本身确认。[保存](../features/media-save/save.ts#L14) · [管理器支持范围](https://www.tampermonkey.net/documentation.php?locale=zh&q=GM_download) |
| [L05–L17，活跃与停留](./x-official-telemetry-reaudit.jsonl#L120) | 阅读时锁定底层滚动。抽屉只显示视频封面或播放按钮。画廊切换和关闭时移除旧的媒体加载及定位回调。官方时间线仍在同一文档，无法确定遮罩下的曝光计时结果。[画廊](../features/gallery/Gallery.tsx#L258) · [播放器](../features/gallery/Player.tsx#L58) |

## 逐项核对

下表中 M、C 后接的数字是本次官方静态文件中的 UTF-16 字符偏移，从零计。E 编号对应上一轮 Chrome Beta 审查附件。官方源码中的条件路径仅证明实现存在，实际触发取决于页面状态、功能开关和具体事件。

| 核查对象 | 本分支行为及影响 | 官方证据及判断范围 |
| --- | --- | --- |
| 点击、次数、链路与间隔 | 抽屉在 document 捕获点击，下载控件在 window 捕获事件，拖动只在内存中计算耗时。显式请求参数只有媒体地址和传输选项。用户按下按钮的时间与排队结束时间是两个值。 [导航](../features/drawer/navigation.ts#L9) · [下载按钮](../features/media-save/activate.ts#L13) · [拖动](../features/gallery/Gallery.tsx#L127) | M 564270 创建事件时写入 `triggered_on`，客户端事件带序号与序列起点。M 565278 的日志入口调用该方法。能排列已记录事件并计算时间差。未证实每个脚本按钮都生成 X 业务点击事件，也无法把序号当作物理点击总数。 |
| 页面活跃、视频 | 画廊在同一文档挂载 video。脚本播放仅操作自己的播放器。官方的全局监听路径可能观察到同页活动。 [播放器](../features/gallery/Player.tsx#L57) | M 610424 有开关控制的 `become_active`、`become_inactive` 和 `duration_ms`。现版本也有 window 捕获监听和全页视频播放检查，无法确认实际是否把画廊视频计入活跃时间。[L05–L09](./x-official-telemetry-reaudit.jsonl#L120) |
| 路由、来源和请求 | 抽屉读取 pathname 与 search 来判断切页。保留时间戳链接和手动打开 X 的入口。未发现写入 X 路由、组装详情查询或将当前 URL 附加到媒体请求。 [页面范围](../platform/x/surface.ts#L2) · [抽屉导航](../features/drawer/navigation.ts#L30) | C 70539 和 76512 构造 `referrer`、`controller_data` 等参数，M 930624 详情查询有条件地带入这些值。M 575138 的请求过滤器读取前后台状态。无法据此推断所有请求都含完整路由。 |
| 停留与已看记录 | 打开侧栏时底层时间线仍在文档中。脚本未修改 X 已看缓存，无法确认遮罩期间每条原帖是否满足官方计时条件。 [抽屉](../features/drawer/index.tsx#L207) | M 759298 复核到 `addNewTweets` 更新长短期缓存。现版本可追到停留回调、可见起止时间和首页已看列表传参，实测一条首页请求带非空列表。[L10–L17](./x-official-telemetry-reaudit.jsonl#L125) · [N01](./x-official-telemetry-reaudit.jsonl#L143) |
| 错误日志 | 脚本只读页面实体，UI 和 X 共用文档。没有证据将脚本抛出的任意错误等同于官方收到的错误报告。 [实体读取](../platform/x/page-runtime.ts#L16) | M 559625、762850、763975、764695 显示近期动作类型、路径与查询串缓存、用户可见错误的附加字段以及 `errorLog` 发送路径。 |
| 主动媒体请求 | `GM.xmlHttpRequest` 用匿名 GET 读取限定的图片或 MP4，禁止重定向并校验类型。同标签页串行调度，相同 URL 的并发读取共用一次传输。批量保存仍会逐项传输，多个标签页各有队列。收到 429 时当前批次中断，后续独立任务仍能执行。 [下载](../features/gallery/download.ts#L9) · [地址校验](../features/gallery/media.ts#L86) | 请求包含资源 URL。匿名请求不提供 CDN 侧匿名性保证。现有官方前端源码无法说明服务端如何将这些请求与账号关联。 |
| 浏览器媒体加载 | 画廊先显示缩略图和当前媒体，首次选中视频才挂载播放器。切离时暂停并保留进度。头像、封面及正文图片也可能引起浏览器资源请求。它们由浏览器调度，受缓存影响，未经过手动下载队列。 [画廊](../features/gallery/Gallery.tsx#L258) · [视频](../features/gallery/Player.tsx#L172) · [作者](../features/drawer/Author.tsx#L13) | `@connect` 限定脚本管理器的跨域请求权限。普通 HTML 资源加载和用户打开链接各有单独的网络路径。仅看 `@connect` 数量会低估实际连接范围。 |
| 本地数据、安装依赖 | 下载历史在脚本管理器中最多保留 4,000 个媒体标识，默认启用，关闭后已有记录仍保留，可单独清除。旧名单在本地保留。安装包声明 6 个固定版本的 jsDelivr 依赖和 GitHub 图标，界面隼标通过 SVG 内嵌。 [历史](../features/media-save/history.ts#L8) · [设置](../state/settings.ts#L29) · [依赖](../release/runtime-dependencies.ts#L8) · [标识](../brand/marks.less) | 这些属于脚本自身的存储和依赖。没有在本次脚本中发现将历史列表、旧名单、按键文本或剪贴板内容发给 X 的代码。依赖下载时机由脚本管理器决定。 |

## 首轮比对范围

2026-12-21 UTC 经 BrowserMCP 连接 Chrome Beta，复核已打开的 X 首页。该页部分运行时模块返回包装函数，故从页面引用的公开静态 JS 读取源码。按旧附件中模块编号和函数内区间截取对应片段，逐字符比对下列四个文件中可定位的 93 段，84 段相同，9 段出现差异。旧档案共 328 段，其余 235 段未纳入这批对照。差异包含打包变量名变化及位置偏移，无法仅用字符串差异判断行为增删。

| 文件 | 对照段数 | 相同段数 | 内容或位置变化 | 逐字相同 |
| --- | ---: | ---: | --- | --- |
| [M](https://abs.twimg.com/responsive-web/client-web/main.d06b0ff782c82fd0a.js) | 78 | 73 | E014–E017、E320 | E001–E008、E010–E012、E018–E019、E021–E023、E028、E030–E034、E036、E043–E050、E053、E055、E062–E067、E101–E103、E135、E162–E168、E176–E180、E203–E206、E220–E221、E279、E283、E286、E289–E290、E297–E300、E319、E322、E326 |
| [V](https://abs.twimg.com/responsive-web/client-web/vendor.4d53304a963c1657a.js) | 2 | 2 | 无 | E051、E321 |
| [C](https://abs.twimg.com/responsive-web/client-web/bundle.Conversation.8ae351496a26748aa.js) | 10 | 9 | E035 | E038–E042、E056–E057、E059、E323 |
| [F](https://abs.twimg.com/responsive-web/client-web/bundle.LoggedInApiFilters.ebc37b8363a94c9aa.js) | 3 | 0 | E196–E198 | 无 |

M 564270 对应旧 E016，当前文本仍有 `let i=Date.now(),n={_category_:t,format_version:2,triggered_on:i,...r}` 和 `client_event_sequence_number:e`。C 70539 有 `referrer:e,controller_data:e&&t?.details?.timelinesDetails?.controllerData`。旧证据按 E 编号加 4 定位到原工作区 `projects/twitter-ninja/docs/x-official-telemetry-evidence.jsonl` 的行号。

## 延迟与验证记录

- [随机等待](../core/timing.ts)对两次均匀采样取平均，映射到闭区间并取整。手动传输 220–480 ms，鼠标悬浮 200–300 ms，拖动进度后的误触保护 320–440 ms，关闭抽屉 180–220 ms，提示条 3.8–4.6 秒，兼容模式下载点击后 Blob 地址释放 4–5 秒。区间来自交互设计，未用真人行为样本校准。
- 网络超时为 120 秒。纯 CSS 动画时长、媒体进度单位及语言选择组件内部的事件循环调度属于独立机制。正式包中的 `react-select-search` 还包含可选的异步选项防抖，本项目提供本地选项，未设置 `getOptions`。
- 当前构建包 231,352 字节，SHA-256 为 `475d17d9e9e31dfef79dfa4936a16b64a74e4d4a6f16bc8d7c175bc843363ad3`。类型检查、18 个单元测试、8 种语言离线冒烟与发布检查通过。发布检查拒绝脚本调用 click、dispatchEvent 和构造键鼠输入事件。[发布检查](../release/prepare.ts#L26)
- Chrome Beta 本地合成页面使用模拟 GM 接口。单次保存记录一次匿名传输入口调用、一次 Blob 交接、一次记录写入，页面观察到零次合成点击。模拟旧版时出现本地下载确认框，Esc 取消后无额外交接及记录，原页面按钮可点击。测试了长文展开、简介链接、画廊切换和 Esc 关闭。外部媒体由测试页 CSP 阻止，实际 CDN 传输、管理器落盘、官方账号操作和服务端判定未实测。

### 改造前基线 7e7c566

- 构建包 218,292 字节，SHA-256 为 `670a7b64a39c4117dfbb54f0c4a1f3325075e6fade21c69fc8cd396aab3a7567`。类型检查、17 个单元测试、8 种语言离线冒烟、发布检查通过。静态检查发现 1 处 GM 请求调用和 1 处本地 Blob 保存链接点击。 [发布检查](../release/prepare.ts#L26)
- Chrome Beta 本地合成页面中验证 8 处隼标。模拟媒体接口返回 429，两次手动操作的计时器参数分别为 292 和 419 ms，提示条为 4,334 和 4,360 ms。头像首次悬停的计算样式为 286 ms，移出后下次为 210 ms。页面 CSP 阻止外部媒体请求，未验证真实 CDN 传输、账号上的脚本运行或服务端处置。
