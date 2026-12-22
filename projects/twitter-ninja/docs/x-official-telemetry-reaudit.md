# X 网页端复审：URL 路由上报与可信判断

**会有条件地上报 URL。** X 的浏览器错误日志能携带当前完整地址和近期路径，部分业务事件、外部引荐也有明确的 URL 发送路径。导航性能事件拆开记录路径和查询串。实际观察到的一条首页请求带有首页 Referer。上述路径都不能证明每次 API 请求都会额外附上当前地址、历史路由或完整查询串。[日志 B01–B17](./x-official-telemetry-reaudit.jsonl#L15) · [请求 N01](./x-official-telemetry-reaudit.jsonl#L143)

**前端会判断事件可信性，也会组合多项信号。** 编辑器根据非可信键盘和鼠标移动计数生成布尔值，Castle 的点击回调也读取浏览器事件的可信属性。可追到发帖 GraphQL 变量的行为字段是来源分类和一个粘贴派生标记。未见该分支直接提交整组交互数据或上述可信布尔值。无法确定平台是否为账号、设备、会话或单次请求计算综合信任分。[编辑器 I01–J14](./x-official-telemetry-reaudit.jsonl#L77) · [SDK K01–K12](./x-official-telemetry-reaudit.jsonl#L104)

此前分支报告在「路由、来源和请求」「错误日志」中提到详情参数与路由缓存，缺少完整 URL 到发送函数的链路及可信判断专节。本次逐项复核当前打包文件。文中的编号直接对应本分支附件。

## 样本和证据强度

2026-12-21 UTC，经 BrowserMCP 连接 Chrome Beta，在 [X 首页](https://x.com/home) 取得官方发布的前端脚本。入口为 [main.d06b0ff782c82fd0a.js](https://abs.twimg.com/responsive-web/client-web/main.d06b0ff782c82fd0a.js) 和 [vendor.4d53304a963c1657a.js](https://abs.twimg.com/responsive-web/client-web/vendor.4d53304a963c1657a.js)。登记表检查时有 178 个 chunk 记录、5,082 个模块键，部分函数已被包装。下文引用 CDN 文件文本及页面内联文本。

| 证据 | 本次覆盖 | 可复核范围 |
| --- | --- | --- |
| [文件清单与检索词](./x-official-telemetry-reaudit.jsonl#L144) | 177 个静态 JS，均返回 200，共 19,032,156 个 UTF-16 代码单元。70 个区分大小写的字面量 | 每个文件的 URL、长度、SHA-256 和命中位置。未命中只表示该拼写未出现，混淆、计算属性和延迟加载均会影响检索 |
| [源码摘录](./x-official-telemetry-reaudit.jsonl#L1) | 17 个文件的 132 段关键上下文，逐段再读取并比对文件摘要和文本 | 证明代码的输入、判断、赋值和调用。条件分支、队列和采样均影响是否实际发送 |
| [内联样本](./x-official-telemetry-reaudit.jsonl#L133) | 8 个配置值及 2 段加载器代码 | 仅代表采样页面的内联文本，运行中可能还有覆盖值 |
| [请求样本](./x-official-telemetry-reaudit.jsonl#L143) | Chrome Beta 请求记录 #8，HomeTimeline，POST，HTTP 200 | 请求头 Referer 为 https://x.com/home。JSON 顶层含 variables、features、fieldToggles、queryId，variables.seenTweetIds 为非空数组。只存操作名、字段名与存在性，省略实际标识符和认证信息 |

样本没有覆盖所有按需页面、实验版本或服务端实现。此次未发帖、提交举报或主动制造错误。没有对应的实际日志请求体可证明本次会话发送过下述错误历史、可信信号或某个具体查询值。

## 一、页面 URL、路由历史与来源

### 错误日志有两套实现

| 核对项 | 浏览器日志器 596968 | 日志模块 440861 |
| --- | --- | --- |
| 当前地址 | 启动函数 e8 在相应分支创建日志器。sourceExtras 返回 `url:document.location.href`，包含浏览器当前地址中实际存在的查询串和片段。格式化后合并到 source | 上下文模块 172159 默认读取 window.location.href，调用方可覆盖。写入 c.url 时执行 w(a.url,I) |
| 历史记录 | 初始化和路由变化时拼接 pathname + search。每次更新保留新位置、上一个位置和此前约 3 秒内的更早位置。上一位置可能超过 3 秒 | 初次取样，包装 pushState、replaceState 并监听 popstate。每次更新按约 3 秒窗口修剪，至少留一条。两条路径的历史字符串都没有拼接 hash |
| 附加条件 | Error 且 userVisible 时加上带 ISO 时间的 recentLocations 和 actions。中间件最多保留十组动作类型，同批动作可合为一组。还有登录态、用户 ID、会话时长与错误栈等上下文 | 达到日志级别后构造记录。Error 且 userVisible 时才附加 recentLocations。上下文可含用户或访客标识、会话时长 |
| 参数处理 | 本段直接取 href 并拼接路径和查询串，未看到另一实现的替换函数。不能以另一实现的处理推断这里也做过脱敏 | w 会替换 input_flow_data、code 以及名称含 token、secret 或 password 的查询参数值，另可调用 redactUrl。该规则只覆盖匹配的参数 |
| 发送 | 合并 source → transport → errorLog({log:JSON.stringify(t)},!0) → POST graphql/app_context，后缀 .json | O.send 入队 → sendBatch → 将 JSON 序列化到 log → POST /1.1/graphql/app_context.json |
| 附件 | [B01–B09](./x-official-telemetry-reaudit.jsonl#L15) | [B10–B17](./x-official-telemetry-reaudit.jsonl#L24) |

当前地址和历史路由的条件不同。第一套实现的 href 在日志器补充上下文时获得，userVisible 条件约束的是动作和近期历史。当路由含搜索词或标识符时，保留查询串的路径可携带这些值。无法从拼接表达式确定最终存储内容或保存周期。

### 页面变更、业务事件与引荐

| 场景 | 取值、去向与边界 | 证据 |
| --- | --- | --- |
| 本地路由器 | 条目含 locationKey、locationPathname、createPath 的返回值。pagehide 时把 locationsHistory 与 currentLocationIndex 写入 sessionStorage。另有滚动处理比较 document.location.toString()。未找到把整个 sessionStorage 历史数组上传的直接调用 | [A01–A04、A14](./x-official-telemetry-reaudit.jsonl#L1) |
| 页面曝光 | 初次挂载和位置键、路径、查询串变化或从背景路由恢复时可执行页面更新。scribePageImpression 合并页面命名空间和数据，动作是 show。特定回退分支把处理过的路由模板放进 redirect 事件的 element | [A05–A07](./x-official-telemetry-reaudit.jsonl#L5) |
| 详情请求 | 更新动作取事件上下文的 page 存入 tweetDetailNav。详情页用它生成 referrer，并有条件地取时间线 controllerData。fetchTweetDetail 的 withReplies 分支把两者交给 graphQL。另一个分支单独构造参数。读取 location.search 也不等于原样提交查询串 | [A08–A12](./x-official-telemetry-reaudit.jsonl#L8) |
| 常规请求头 | 请求过滤器根据前后台及账号上下文设置 x-twitter-active-user。该字段没有表达完整 URL 或距上次点击的时间。HTTP Referer 的实际样本见 N01 | [A13](./x-official-telemetry-reaudit.jsonl#L13) |
| 业务事件 | quick_promote 和一处 API 响应到界面布局的耗时包装器以 window.location.href 作为 data.url，调用方后续展开的 data 可以覆盖它。交给 scribe 的事件可走客户端日志通道 | [C01–C02](./x-official-telemetry-reaudit.jsonl#L32) · [D15–D17](./x-official-telemetry-reaudit.jsonl#L62) |
| 举报入口 | 把 window.location.pathname 放进 clientReferer，构造 requested_variant。client_referer 使用该值，client_location 由 page、section、component 拼接。本段证实表单路由状态及参数构造 | [C03–C04](./x-official-telemetry-reaudit.jsonl#L34) |
| 外部引荐 | 默认读 document.referrer、location.search、location.href。实际调用可传路由查询对象。解析 ref_src、ref_url、original_referer、refsrc、partner、url 和邮件等参数。候选来源按 ref_url、original_referer、url、HTTP 来源依次用 ?? 回退，仅 null 和 undefined 会触发回退。最多取前 256 个 UTF-16 单元，落地地址另存 | [C05–C12](./x-official-telemetry-reaudit.jsonl#L36) |
| 引荐发送 | 过滤空结果及部分内部来源后，组装 external/referred 事件，可带引荐 Cookie 值。一路经 externalReferer 到 jot/external_referer，另一路将 landing_url、referral_details、referrer_url 交给 onboarding/referrer | [C13–C16](./x-official-telemetry-reaudit.jsonl#L44) · [B09](./x-official-telemetry-reaudit.jsonl#L23) |
| 内联加载器 | 脚本加载失败可通过 Beacon 或 fetch 向 /i/script-load-failure 发送 failedScript、source、phase。另一处用 self.location.href 作为资源基址回退。仅凭这两段无法认定 source 一定是当前页完整地址 | [H01–H02](./x-official-telemetry-reaudit.jsonl#L141) |

### 导航和请求性能事件

**导航 URL 与请求 URL 要分别核对。** 网络模块 61205 初始化时先取首个 navigation 性能条目的 name，构造 web:nav 事件。缺少相应接口时还有 performance.timing 与 window.location 分支。资源和 API 事件使用资源 name 或本次请求 URL。共同字段有 uri_scheme、uri_host_name、uri_path、uri_query。现代路径用 searchParams.toString() 重新序列化查询，旧分支直接取 search。该结构未见片段字段。单页应用内部的每次 pushState 是否产生新的导航性能条目，无法由此确认。[D01–D07](./x-official-telemetry-reaudit.jsonl#L48)

请求匹配后可补入方法、响应状态、开始时间、耗时、追踪标识、请求及响应体积、网络环境、DNS、TCP、TLS、首字节时间。正文体积字段只能证明计算了大小。URL 自身如果带查询参数，查询内容可单独进入 uri_query。[D06–D11](./x-official-telemetry-reaudit.jsonl#L53)

**发送链**为 scribeRequest → 缓冲区 → _flushBuffer → _record → 采样命中后 _scribe.log → logRaw → transport 或 unloadTransport → clientEvent。普通批次经 JSON.stringify 放到 log，默认调用 flow/timeline。perftown 有独立目标。代码包含过滤、缓存和退出刷新逻辑，无法把本地生成事件数当作实际请求数。[D10–D17](./x-official-telemetry-reaudit.jsonl#L57) · [B09](./x-official-telemetry-reaudit.jsonl#L23)

入口把开关数值除以 10,000，随后比较 Math.random()。按内联配置换算，导航 100 对应 1%，普通 API 100 对应 1%，CDN 50 对应 0.5%，专门的 API 错误采样 0 对应 0%。错误事件还可能复制到 api:all 参加普通抽样。这些分支概率仅适用于该网络模块，无法用于推断错误日志、引荐、发帖或实际流量占比。[D01](./x-official-telemetry-reaudit.jsonl#L48) · [D10–D11](./x-official-telemetry-reaudit.jsonl#L57) · [F02–F05](./x-official-telemetry-reaudit.jsonl#L134)

## 二、可信判断的对象与发送范围

| 前端位置 | 源码直接支持的判断 | 证据 |
| --- | --- | --- |
| 框架和性能观察 | 框架复制原生 isTrusted。绘制性能逻辑监听 keydown、click、visibilitychange，检查 isTrusted 和当前处理状态再结束观察 | [T01–T02](./x-official-telemetry-reaudit.jsonl#L65) |
| 短时交互与指针工具 | 临时点击处理器在 isTrusted 为真时阻止默认行为、停止传播并清理监听。指针辅助函数结合 isTrusted、pointerType、事件类型、buttons 和 detail 做条件判断。局部返回值无法证明账号评级 | [T03–T04](./x-official-telemetry-reaudit.jsonl#L67) |
| inputDetect | 监听鼠标移动、触摸结束和键盘事件，根据移动计数、计时、修饰键和输入目标更新键盘或鼠标检测状态，并通知回调。此段没有直接的请求调用 | [C05–C06](./x-official-telemetry-reaudit.jsonl#L36) · [T05–T06](./x-official-telemetry-reaudit.jsonl#L69) |
| 同名字段 | isTrustedPublicPath 用于远程模块资源路径，数学渲染器检查链接命令。收件箱枚举含 trusted、untrusted 和 untrusted_low_quality。另有聊天对象 isUntrusted、Trusted Friends 帖子字段。location_history 出现在位置个性化设置中。这些命中各有独立对象 | [T07–T12](./x-official-telemetry-reaudit.jsonl#L71) |

### 编辑器的四组本地统计

编辑器根节点可用时初始化检测器。键盘和粘贴监听挂在编辑器目标上，鼠标移动挂在 document，失焦和可见性监听分别在 window 与 document。成功回调可重置统计，卸载时销毁检测器。[I01–I13](./x-official-telemetry-reaudit.jsonl#L77)

| 组 | 按实际 signal 顺序记录的内容 | 证据 |
| --- | --- | --- |
| group_1 | 首次输入是否为粘贴、计入按键数、粘贴次数、粘贴纯文本累计长度、非可信按键数。非可信计数在按键过滤前更新。粘贴读取 text/plain 后取 length | [I02–I03](./x-official-telemetry-reaudit.jsonl#L78) |
| group_2 | 跳变次数、最大跳变距离、是否移动、累计移动距离、处理过的移动次数、非可信移动数。节流发生在计数之前，距离从相邻坐标计算 | [I04–I05](./x-official-telemetry-reaudit.jsonl#L80) |
| group_3 | 初始化到收集的时长、首次输入延迟、距最近粘贴时长、估算每分钟词数。实现临时累积可计入的键值文本，使用输入时间和长停顿状态决定是否估算。返回值中没有单列长停顿标记或逐键序列 | [I06–I07](./x-official-telemetry-reaudit.jsonl#L82) |
| group_4 | 窗口失焦次数、文档累计隐藏时长、是否出现过非可信按键或鼠标移动。最后一项由前两组的非可信计数计算 | [I08–I09](./x-official-telemetry-reaudit.jsonl#L84) |

**本地计算**用 `this._trust.signal_3=e.signal_5>0||t.signal_6>0`。这里 e 和 t 分别来自键盘与鼠标收集器。任一计数大于零就置真。这项布尔值表达检测到非可信事件，不能解释为「用户可信」。[I09](./x-official-telemetry-reaudit.jsonl#L85)

**请求构造**用 `composition_signal_1:null!=s&&s.group_1.signal_3>0&&0===s.group_1.signal_2||void 0,source:d`。内联样本中 composer_composition_signals_enabled 为 true。开关开启时，存在交互对象、粘贴计数大于零且计入按键数为零才赋 true，其他情况为 undefined。来源字段独立取值。这里读的是键盘组的粘贴次数和按键数。[J10](./x-official-telemetry-reaudit.jsonl#L99) · [F01](./x-official-telemetry-reaudit.jsonl#L133)

**来源分类也使用路由规则。** intent 或缺少 fromApp 时返回 UniversalLink。其余情况下内联编辑器取当前路径，弹窗优先取最近非弹窗路径。精确匹配 /home 返回 Htl，匹配资料路由且排除其 status 路由返回 Profile，其余返回 Unknown。[I10](./x-official-telemetry-reaudit.jsonl#L86)

**从编辑器到 GraphQL 的链路。** _handleSendTweet 取 collect() 和 _getCompositionSource()，把 interactionSignals 和 compositionSource 交给 send。模块 318800 将 send 映射到 643712 的 tN，后者转到 615436。线程发送函数把参数传给单帖函数 k。k 构造 semantic_annotation_options 并调用 950231 的 sendTweet。变量构造器 z 显式保留该字段，普通帖和长文分支都将变量交给 graphQL。[I11–I12](./x-official-telemetry-reaudit.jsonl#L87) · [J01–J14](./x-official-telemetry-reaudit.jsonl#L90)

在 177 个文件中，interactionSignals 有 4 个字面命中，composition_signal_ 前缀有 1 个，group_4 有 1 个。结合赋值和调用点，未找到这条发帖链整体提交四组原始统计、单独提交 group_4.signal_3，或作为行为附件上传逐键文本、剪贴板原文和鼠标轨迹的证据。帖子本身的正文属于业务数据。其他 SDK 数据格式与服务端如何使用这些信息仍无法确定。[检索清单](./x-official-telemetry-reaudit.jsonl#L144)

### Castle 与点击、时序

1. 入口调用 436434。初始化有 SDK 开关与配置前提，客户端事件令牌另有开关。本页内联值分别为 true、false。公开文件 ondemand.castle.460059543362cdf8a.js 中含 194031。仅由开关值无法推断 SDK 的全部网络行为。[K01–K03](./x-official-telemetry-reaudit.jsonl#L104) · [F07–F08](./x-official-telemetry-reaudit.jsonl#L139)
2. 同一文件的常量把 bk、AN、T8 分别映射为 addEventListener、timeStamp、isTrusted。点击回调中可见自增、`eZ(nev.Click,!!n[T8])` 和 `e0(r)`。eZ 对事件类别做累加，布尔值控制附加累加。证据支持本地按事件类型与可信属性处理，无法确定统计窗口或服务端计数。[K04–K08](./x-official-telemetry-reaudit.jsonl#L107)
3. e0 计算传入时间与前一保存值之差并更新前值。mousedown、mouseup、click 都调用它。还可见 eventId、timestamp 结构。因多个事件共用同一处理函数，无法认定差值专指相邻两次点击，也无法确认这些数值逐条上传。[K09–K12](./x-official-telemetry-reaudit.jsonl#L112)

## 三、点击链路、停留与脚本影响

| 行为 | 官方证据与判断范围 |
| --- | --- |
| 已记录的业务点击 | 接受全部与拒绝非必要 Cookie 分别产生带 element 的 click 事件。客户端事件可合并 client、page、section、component、element、action。triggered_on 默认为 Date.now()，事件数据可覆盖。序号管理器取值后自增，附序列起点。同序列可排序并对已有时间求差，不能还原每次物理点击或把序号当成点击总数。[A07](./x-official-telemetry-reaudit.jsonl#L7) · [D17](./x-official-telemetry-reaudit.jsonl#L64) · [L01–L03](./x-official-telemetry-reaudit.jsonl#L116) |
| 外链和页面活跃 | 外链逻辑结合可见性记录会话时长。活跃模块捕获键鼠、滚轮、触摸、复制、剪切、粘贴和页面生命周期事件，检查全页视频播放状态。启动分支可发送 become_active、become_inactive 和 duration_ms。无法由活跃回调推断每个输入都独立上传。[L04–L09](./x-official-telemetry-reaudit.jsonl#L119) · [F06](./x-official-telemetry-reaudit.jsonl#L138) |
| 停留和已看 | 停留事件可带 visibility_start、visibility_end、首次曝光和可用的 fair_view_time。页面隐藏时有暂停逻辑。指定时间线记录帖子 ID 并更新长短期缓存。首页查询在短期列表非空时带 seenTweetIds，N01 实测该数组非空。单条样本无法说明具体哪次曝光产生了其中的 ID。[L10–L17](./x-official-telemetry-reaudit.jsonl#L125) · [N01](./x-official-telemetry-reaudit.jsonl#L143) |

**对 Twitter Ninja 1.0.4 分支的历史复核（截至 e5659d7）。** 当前构建已移除下载和复制图片的网络请求，见[媒体保存复核](./script-risk-review.md#当前构建的媒体保存复核)。 抽屉比较 pathname + search 来处理切页。媒体保存和画廊按钮也检查 event.isTrusted。初次复审的 7e7c566 使用 GM.xmlHttpRequest 取媒体后调用本地 Blob 链接的 click()。后续改造已删除这次程序点击，改为向管理器交付文件或由用户确认下载。未在该请求构造中看到附加页面历史、按键统计、点击间隔或 X 发帖参数。[抽屉](../features/drawer/navigation.ts#L10) · [媒体入口](../features/media-save/activate.ts#L25) · [画廊](../features/gallery/Gallery.tsx#L204) · [下载](../features/gallery/download.ts#L52)

同页 document 和 window 监听器可能接触脚本相关交互，官方活跃逻辑也会查询文档内视频。是否命中取决于组件挂载、事件传播和实际运行条件。无法确认官方为某个脚本按钮创建了业务事件、把画廊视频计入时长、把匿名媒体请求关联到账号，或根据脚本等待时间给出某种处置。随机延迟对评估账号可信度没有可核实的依据。[脚本风险复审](./script-risk-review.md)

## 附件复核方法

[JSONL 附件](./x-official-telemetry-reaudit.jsonl) 每行一个对象。第 1–132 行给出官方文件 URL、起止位置、原文和可证明的事实。第 133–142 行为内联摘录，第 143 行为脱敏请求。第 144 行说明口径，余下 177 行按文件列出摘要和关键词出现位置。摘要输入是 Response.text() 经 UTF-8 编码后的字节。静态摘录对完整文件文本执行 `text.slice(start,end)` 即可比对 source，位置按 UTF-16 从零计，右端不含。内联序号按当前页面 document.scripts 过滤无 src 的脚本后从零计，偏移针对该脚本的 textContent。

例如 B02 在 main 的区间 [599380,600073) 可查到完整地址取值，B08 在同文件 [764500,764826) 可查到 transport 和 errorLog。附件内的片段保留压缩变量名与原始边界，不能作为独立脚本执行。不同版本先核对文件摘要，位置不可跨版本套用。
