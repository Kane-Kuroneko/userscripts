# Twitter Ninja 1.2.0 风险复审

## 抽屉回复加载复核

**源码层结论：评论加载不再由 Ninja 发起请求。** 新路径是用户点击普通 status 永久链接，由浏览器打开 X 详情页，再由 X 详情模块调用官方会话查询。Ninja 没有 GraphQL/fetch 调用、内部 API 调度、自动翻页或合成点击。X 页面自己的路由曝光、详情请求和错误日志仍可能运行。前端源码没有暴露服务端的账号判定输入、模型或阈值，因此无法从源码换算封号概率。本地候选包沿用 1.2.0 构建号，已发布标签不含这次改动。

本轮技术判断只依据保存的官方前端源码和浏览器请求机制。打开帖子永久链接由浏览器向 X 发起正常导航，随后 X 原生详情页执行它自己的会话加载链。Ninja 仅读取原生页面已渲染的内容，没有请求其内部 GraphQL endpoint。用户在详情页点击帖子正文后，现有点击处理器才打开侧栏。

| 用户操作 | 候选包的实际行为 | 核对位置 |
| --- | --- | --- |
| 打开时间线抽屉 | 读取已挂载的帖子和当前页面的实体。没有关联回复时展示空状态，等待用户选择。 | [页面读取](../features/drawer/page.ts#L48) · [读取实体](../platform/x/page-runtime.ts#L16) |
| 点击「在新标签页加载回复」 | 普通永久链接打开 X 详情页。浏览器把评论交给 X 页面按其自身会话代码加载。新标签页完成后由用户点击帖子正文打开侧栏。 | [链接](../features/drawer/index.tsx#L235) · [用户点击处理](../features/drawer/navigation.ts#L13) |
| 页面后续显示或隐藏回复 | 侧栏打开期间，原生正文变化会触发当前层列表重新读取。脚本不主动翻页或调用会话接口。渲染头像、图片和视频封面时，浏览器可能请求图片资源。 | [列表同步](../features/drawer/reaxel.ts#L27) · [头像](../features/drawer/Author.tsx#L16) · [缩略图](../features/drawer/index.tsx#L70) |

离线冒烟测试拦截 fetch、XMLHttpRequest、WebSocket、GM.xmlHttpRequest、window.open 和页面 store.dispatch。新增用例核对详情页回复延迟出现后不自行打开侧栏，用户点击帖子后显示已加载回复，隐藏节点会从列表移除。jsdom 未启用外部资源加载，无法据此统计真实浏览器的图片请求。[测试设置](../release/smoke.ts#L21) · [场景断言](../release/smoke.ts#L95) · [包检查](../release/prepare.ts#L26)

**首页回复数与抽屉能读到的回复条数可能不同。** 1.2.0 标签对应的 9ea65e2 在打开时扫描一次已渲染的帖子，只有父帖关系能连回原帖的可见项才进入抽屉。底部原帖链接此前只在列表非空时出现。现在空列表也有入口，后到的可见回复会随原生页面更新。[列表来源](../features/drawer/page.ts#L67) · [页面变化](../app/features.ts#L75) · [抽屉刷新](../features/drawer/reaxel.ts#L27)

归档的 X 官方代码中，详情组件按 statusId 构造会话模块。fetchTweetDetail 的 withReplies 默认开启，含回复的分支读取 threaded_conversation_with_injections_v2。链接导航后，X 自己加载会话。详情组件还执行页面曝光更新 A06，导航来源通过 A09–A10 构成参数，并由 A11–A12 进入详情请求链。这里会出现 X 原生的路由/曝光记录和评论请求。源码没有证据表明 Ninja 生成额外会话请求或重复请求。[官方源码 A06、A09–A12](./x-official-telemetry-reaudit.jsonl#L6) · [会话详情调用链](./x-official-telemetry-reaudit.jsonl#L9)

**浏览器核对。** 通过 BrowserMCP 在 Chrome Beta 打开 [X Developers 示例帖](https://x.com/XDevelopers/status/1228393702244134912)。原帖显示 36 条回复，页面当时挂载 19 条帖子，15 条直接回复。点击原帖后，浏览器原已安装的脚本显示 18 条回复。这个样本包含子回复，无法推算所有页面的覆盖率。

**URL 与遥测复核。** 已移除试验过的 #tn-replies。RFC 9110 §10.1.3 规定生成 Referer 时不得包含 URI fragment，因此浏览器发起的导航 Referer 不会带这个标记。X 的前端仍然可以通过 document.location.href 读取 fragment。官方源码 B02 把完整 href 加入浏览器日志器的 sourceExtras.url。这证明日志记录可取得该值，不证明每次访问必然发送该值。官方源码 A01、A03 把 createPath(location) 的返回值存为本地路由历史，但保存的摘录没有包括 createPath 实现，不能据此确证是否含 fragment。B14 的错误近期历史只拼接 pathname 与 search，不含 fragment。业务详情页印象组件 A06 的变化比较也使用 pathname 和 search。基于这些证据，链接不承载 Ninja 指令，新标签页无自动展开。用户在 X 详情页点击正文后，Ninja 读取已渲染回复并打开侧栏。[RFC 9110 §10.1.3](https://datatracker.ietf.org/doc/html/rfc9110#section-10.1.3) · [B02](./x-official-telemetry-reaudit.jsonl#L16) · [路由 A01、A03](./x-official-telemetry-reaudit.jsonl#L1) · [近期路由 B14](./x-official-telemetry-reaudit.jsonl#L28) · [页面曝光 A06](./x-official-telemetry-reaudit.jsonl#L6) · [链接和用户点击](../features/drawer/index.tsx#L235) · [导航](../features/drawer/navigation.ts#L13)

**候选包验证。** 本地 1.2.0 构建为 238,019 字节，SHA-256 为 d5a394878d77af3f9f965681329aad7d3cd15640c18ac48d7c91571e18445bc9。类型检查、21 项单元测试、8 种语言离线冒烟和发布检查通过。离线冒烟覆盖空状态、详情页延迟挂载评论、用户点击帖子后展示回复，以及隐藏评论移除。jsdom 拦截网络入口，不能验证真实 X 会话和服务端处置结果。[回归用例](../release/smoke.ts#L89)

## 当前构建的媒体保存复核

本节保留 9ea65e2 的媒体专项验收记录。下文包大小、摘要和构建行号对应当时的测试包。

**下载和复制只使用 X 原生帖子中已加载且本地可读的整组媒体。** 旧包 e5659d7 的保存和复制会向 CDN 另发 GET。现已移除该请求、请求调度、GM.xmlHttpRequest 权限及两条 @connect。下方 e5659d7 的网络行为和测试数据仅作为修复前记录。

| 场景 | 当前代码和证据 |
| --- | --- |
| 判定整组 | 仅从 main 内的原生帖子和独立引用卡注册。对照可用的帖子实体数量，检查组内占位、来源和加载状态。抽屉与画廊按帖子、数量、媒体种类与标识匹配原生组。单项保存和复制同样受整组条件约束。[原生组](../features/media-save/local.ts#L86) · [挂载与订阅](../features/media-save/timeline.tsx#L22) |
| 图片 | 检查实际加载来源、完成状态、尺寸和画布可读性。可读像素按页面加载尺寸导出 PNG。跨域限制下仅接受同一资源的可读本地缓存文件。下载选择条用现有图片绘制缩略图。[图片检查](../features/media-save/local.ts#L23) · [导出](../features/media-save/local.ts#L146) · [选择条](../features/media-save/SaveButton.tsx#L23) |
| 视频和动图 | 要求实际 MP4 来源、有限时长、连续缓冲覆盖全片以及对应的 Cache Storage 完整文件。缓存检查拒绝重定向、分段响应、空文件及不符的类型。仅有封面、播放器地址、流媒体或浏览器内部 HTTP 缓存时无法导出。[缓存检查](../features/media-save/local.ts#L47) |
| 保存交接 | 点击后及批次中重新核验整个原生组。来源变化或节点移除会阻止后续交接。支持的管理器接收 Blob，兼容路径由用户点击本地 Blob 链接。单独关闭画廊时，已启动的本地批次仍可继续。浏览画廊、播放和用户主动打开原图仍可加载远程媒体。[重新核验](../features/media-save/local.ts#L137) · [保存](../features/gallery/download.ts#L12) · [打开原图](../features/gallery/Gallery.tsx#L179) |

正式包 234,942 字节，SHA-256 为 `9e3e220a6ff4dbcb14c255b7c42fc7f7c474e9ae1bb4c8f7411cd891658f8306`。第 25–28 行声明四项权限，第 2294 行查询本地缓存，第 2460 行调用 GM.download，第 2596 行生成本地 Blob 链接。类型检查、21 项测试、8 种语言离线冒烟以及[发布检查](../release/prepare.ts#L26)通过。

Chrome Beta 通过 BrowserMCP 打开本地合成页，使用真实渲染的两张 160 × 120 图片、模拟的媒体地址和 GM 接口。第二张未就绪时按钮数为 0。两张就绪后点击逐个保存，模拟管理器分别收到 906 字节和 915 字节的 PNG Blob。移除第一张图片的来源后按钮数恢复为 0。该标签页请求记录只含本地页面和浏览器扩展资源。未在真实账号上验证 CDN 的跨域读取权限、缓存命中率和管理器磁盘写入。

## 修复前记录 · e5659d7

**在 e5659d7 中未发现 Ninja 自动提交账号互动或主动制造浏览量的实现。** 已确认脚本会随 X 页面变化更新控件，点击一次全部下载可触发多个媒体请求，切回已暂停的视频也会再次请求播放。X 的公开规则明确涉及网页脚本。现有前端证据无法确定账号被误判的概率，也无法认定一次具体处置属于误判。

此节是 e5659d7 的历史源码记录，保留其当时的媒体保存与页面脚本实现。当前候选包的评论网络链路判断见本文件开头的源码复核。

### 源码与正式包复核

本轮通过 BrowserMCP 在 Chrome Beta 直接核对两份 X 帮助中心原文。前端实现依据本分支保存的 [2026-12-21 官方 JS 摘录和请求样本](./x-official-telemetry-reaudit.jsonl)。本轮未重新抓取线上 JS，也未进行账号操作。以下按对用户操作的影响排序。

### 1. 网页脚本的规则适用范围

脚本在顶层页面加载后安装观察器。正文节点或指定属性变化时，脚本合并到动画帧内检查页面，再读取已加载实体、更新作者简介与关注标记、挂载或移除保存控件。关闭抽屉功能后，媒体控件仍会按阅读页面条件更新。此路径没有自动翻页、加载下一批帖子或执行关注动作。X 的自动化规则明确列举网页脚本，未对这组本地阅读功能逐项定性。[启动](../index.tsx#L50) · [更新调度](../app/features.ts#L49) · [页面实体](../platform/x/page-runtime.ts#L16) · [控件挂载](../features/media-save/timeline.tsx#L22) · [自动化规则](https://help.x.com/en/rules-and-policies/x-automation)

### 2. 关闭画廊后，多文件保存仍可继续

时间线多文件入口先展开选择条。用户点击逐个保存或画廊的全部下载后，脚本为当前媒体组构造任务列表，逐项等待保存完成。关闭画廊只清空展示状态，关闭缩略条也只改变显示状态。只要原文档仍在运行，保存循环可在界面关闭后发起下一项请求。兼容模式下，取消文件确认框会抛出 AbortError 并中断该批次。[选择条](../features/media-save/SaveButton.tsx#L97) · [全部下载](../features/gallery/Gallery.tsx#L204) · [画廊关闭](../features/gallery/reaxel.ts#L32) · [逐项保存](../features/gallery/download.ts#L17) · [确认框取消](../features/media-save/save.ts#L40)

同一文档按完整下载 URL 复用尚未完成的传输，结束后移除记录。已下载标记仅改变按钮显示，允许再次保存。某项返回 429 会使当前循环退出，已单独排队的其他任务仍可运行。未见自动重试或跨帖批量抓取入口。这里能确认的是额外媒体流量，无法从首页请求样本推导出 CDN 请求对应的账号或浏览量。[按钮状态](../features/media-save/SaveButton.tsx#L120) · [传输队列与响应处理](../features/gallery/download.ts#L33) · [N01](./x-official-telemetry-reaudit.jsonl#L143)

### 3. 手动暂停后切回视频，播放器会再次尝试播放

从时间线进入画廊时只复制播放进度。首次选中后，播放器保留在文档中。切走会暂停，切回时 active 再次生效，元数据就绪后 begin() 会走到 play()，没有保留用户手动暂停的意图。切换浏览器标签页时，播放器也没有依据文档可见性主动暂停的逻辑。浏览器可能拒绝播放。普通视频播放结束后没有自动切到下一条的处理，动图设置为静音循环。[读取进度](../features/gallery/open.ts#L34) · [保留播放器](../features/gallery/Gallery.tsx#L258) · [播放和清理](../features/gallery/Player.tsx#L60) · [循环和结束处理](../features/gallery/Player.tsx#L175)

X 的页面活跃模块检查文档内视频，并按开关记录活跃和空闲时长。时间线停留与已看记录另有帖子 ID 和可见性处理。归档样本没有把 Ninja 播放、页面活跃、帖子曝光和公开浏览量串成一条因果链。无法据此认定重复计数或虚假浏览。[L08–L09](./x-official-telemetry-reaudit.jsonl#L123) · [L10–L17](./x-official-telemetry-reaudit.jsonl#L125)

### 4. 键盘操作可能同时影响底层页面

抽屉和画廊声明了模态语义，并锁定页面滚动。打开时未见把焦点移入对话框、限制 Tab 范围或使底层 X 页面失去交互能力的代码。画廊处理方向键等少数按键，播放器遇到焦点位于按钮或链接上的空格键会直接返回。若焦点留在底层按钮，用户按键可能仍作用于原控件。尚无实测证据表明发生过误点赞、误转发或其他账号操作。[抽屉](../features/drawer/index.tsx#L205) · [画廊快捷键](../features/gallery/Gallery.tsx#L86) · [空格键](../features/gallery/Player.tsx#L99) · [滚动锁定](../style.less#L127)

### 5. 虚假互动与正式包核对

X 真实性规则的 Engagement Spam 条款涉及操纵流量、协调放大浏览量和自动引流等行为。抽屉中的点赞、转发、浏览量和书签是展示元素。回复链接只携带目标帖子 ID，提交由用户在 X 完成。抽屉内容来自已加载实体及页面节点。未发现模拟点击、自动提交、写入已看列表、自动刷新或多账号协同逻辑。[X 真实性规则](https://help.x.com/en/rules-and-policies/authenticity) · [互动区](../features/drawer/index.tsx#L117) · [内容来源](../features/drawer/page.ts#L36)

本地 dist/publication/twitter-ninja.user.js 的版本、字节数和 SHA-256 与下文构建记录一致。第 29 行是权限声明，第 2142 行是唯一的 GM.xmlHttpRequest 调用，第 2174 行将 Blob 交给下载管理器，第 4101 行为回复链接。第 36–41 行声明的六个外部依赖未在本轮逐行审查。下文测试与合成页面结果沿用上轮记录。

## 官方 URL 与可信判断复审

**官方有条件地上报路由。** 完整 href 可进入错误日志和部分业务事件，pathname 与 search 可进入用户可见错误的近期历史。网络性能事件分别读取导航 URL 和请求 URL。Chrome Beta 的 HomeTimeline 样本带首页 Referer。不同路径的脱敏和采样条件见[复审正文](./x-official-telemetry-reaudit.md)和[原文、偏移与请求样本](./x-official-telemetry-reaudit.jsonl)。

**官方会按事件可信属性做判断。** 编辑器用非可信键盘和鼠标移动计数生成布尔值。发帖变量可确认来源和粘贴派生标记。Castle 的点击回调也读取可信属性和时间戳。无法据此确认四组统计整体上传、存在账号总分或脚本操作触发了何种处置。脚本的保存按钮也检查事件可信属性，文件交给支持 Blob 的下载管理器，兼容路径由用户点击本地下载链接。[编辑器 I01–J14](./x-official-telemetry-reaudit.jsonl#L77) · [点击 K01–K12](./x-official-telemetry-reaudit.jsonl#L104) · [保存入口](../features/media-save/activate.ts#L25)

## 针对证据的交互改动

| 官方证据 | 脚本改动与验证范围 |
| --- | --- |
| [A01–D17，路由与日志](./x-official-telemetry-reaudit.jsonl#L1) | 抽屉本地切换，回复使用指向对应帖子 ID 的 X 官方 Web Intent 新标签页，编辑和提交由用户在 X 完成。进入 intent、compose 等页面暂停阅读增强。打开链接后，页面仍按 X 自身规则处理来源和 URL。[回复入口](../features/drawer/index.tsx#L124) · [页面范围](../platform/x/surface.ts#L2) · [X Web Intent](https://docs.x.com/x-for-websites/post-button/guides/web-intent) |
| [T01–J14，输入和编辑器](./x-official-telemetry-reaudit.jsonl#L65) | 阅读快捷键让出编辑区、输入法组合、修饰键、进度滑杆及上层菜单。展开长文、查看简介与复制链接都使用本地数据。脚本启动时安装 fetch 与 XMLHttpRequest 拦截，在 X 遥测和 GraphQL 请求发出前归一化载荷。后端没有接收原始 isTrusted 的链路，真正随发帖请求上传的是 semantic_annotation_options 里的 composition_signal_1（粘贴派生标记）与 source。拦截器删除 composition_signal_1，使其等同于正常输入的 undefined，并把载荷中若出现的 isTrusted 字段置为 true。编辑器本地统计的 group_4 只在本地计算，不随请求上传。[键盘判断](../platform/x/surface.ts#L12) |
| [K01–L04，点击与时序](./x-official-telemetry-reaudit.jsonl#L104) | 移除程序生成的下载点击。媒体按钮只处理注册按钮的 click，不再取消四类按下和抬起事件。关闭缩略条后不再拦截下一次点击。手动保存共用已校验的文件，支持时由 GM.download 接收 Blob。兼容模式显示下载和关闭选项，取消时停止当前批次。浏览器最终是否写入磁盘无法由用户点击本身确认。[保存](../features/media-save/save.ts#L14) · [管理器支持范围](https://www.tampermonkey.net/documentation.php?locale=zh&q=GM_download) |
| [L05–L17，活跃与停留](./x-official-telemetry-reaudit.jsonl#L120) | 阅读时锁定底层滚动。抽屉只显示视频封面或播放按钮。画廊切换和关闭时移除旧的媒体加载及定位回调。官方时间线仍在同一文档，无法确定遮罩下的曝光计时结果。[画廊](../features/gallery/Gallery.tsx#L258) · [播放器](../features/gallery/Player.tsx#L58) |

## e5659d7 逐项核对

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

## e5659d7 延迟与验证记录

- [随机等待](../core/timing.ts)对两次均匀采样取平均，映射到闭区间并取整。手动传输 220–480 ms，鼠标悬浮 200–300 ms，拖动进度后的误触保护 320–440 ms，关闭抽屉 180–220 ms，提示条 3.8–4.6 秒，兼容模式下载点击后 Blob 地址释放 4–5 秒。区间来自交互设计，未用真人行为样本校准。
- 网络超时为 120 秒。纯 CSS 动画时长、媒体进度单位及语言选择组件内部的事件循环调度属于独立机制。正式包中的 `react-select-search` 还包含可选的异步选项防抖，本项目提供本地选项，未设置 `getOptions`。
- e5659d7 构建包 231,352 字节，SHA-256 为 `475d17d9e9e31dfef79dfa4936a16b64a74e4d4a6f16bc8d7c175bc843363ad3`。类型检查、18 个单元测试、8 种语言离线冒烟与发布检查通过。发布检查拒绝脚本调用 click、dispatchEvent 和构造键鼠输入事件。[发布检查](../release/prepare.ts#L26)
- Chrome Beta 本地合成页面使用模拟 GM 接口。单次保存记录一次匿名传输入口调用、一次 Blob 交接、一次记录写入，页面观察到零次合成点击。模拟旧版时出现本地下载确认框，Esc 取消后无额外交接及记录，原页面按钮可点击。测试了长文展开、简介链接、画廊切换和 Esc 关闭。外部媒体由测试页 CSP 阻止，实际 CDN 传输、管理器落盘、官方账号操作和服务端判定未实测。

### 改造前基线 7e7c566

- 构建包 218,292 字节，SHA-256 为 `670a7b64a39c4117dfbb54f0c4a1f3325075e6fade21c69fc8cd396aab3a7567`。类型检查、17 个单元测试、8 种语言离线冒烟、发布检查通过。静态检查发现 1 处 GM 请求调用和 1 处本地 Blob 保存链接点击。 [发布检查](../release/prepare.ts#L26)
- Chrome Beta 本地合成页面中验证 8 处隼标。模拟媒体接口返回 429，两次手动操作的计时器参数分别为 292 和 419 ms，提示条为 4,334 和 4,360 ms。头像首次悬停的计算样式为 286 ms，移出后下次为 210 ms。页面 CSP 阻止外部媒体请求，未验证真实 CDN 传输、账号上的脚本运行或服务端处置。

