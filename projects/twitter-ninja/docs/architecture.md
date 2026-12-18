# Twitter Ninja 架构

维护文档集中在 `docs/`，按产品、架构、技术调研、待办归档；移动文件时同步更新引用，删除遗留的空目录。

## 状态与模块边界

- `index.tsx` 启动 React、语言和 Tampermonkey 菜单；[功能装配](../app/features.ts)用 `obsReaction` 将设置变化连接到每个功能的启停与清理。
- [设置状态](../state/settings.ts)使用 reaxes 管理偏好；先更新内存状态，再按顺序写入 GM。设置面板、抽屉栈各有自己的 reaxel，React 视图用 `reaxper` 订阅。关闭功能时释放观察器、注入节点和事件监听。
- `core/` 解析推文、作者、媒体、回复及主题；`platform/x/` 隔离 X 的会话、网页客户端和私有组件；`services/` 提供资料缓存、关系同步、AI 与通知。X 改版时先定位适配器，避免在视图中复制接口协议。
- `platform/x/runtime-catalog.ts` 识别 X 已加载的页面业务模块。相同 React 函数的多次导出视为同一实现。出现歧义时停用对应适配器。
- 用户资料、关注、取消关注和拉黑走用户实体 thunk，共同关注走官方 known followers thunk。脚本从页面 store 取得当前账号 ID，账号切换后隔离缓存并丢弃过期响应。
- [时间线适配器](../platform/x/conversation-timeline.ts) 使用 X 会话和搜索时间线的 `fetchInitial` 与 `fetchCursor` 动作。优先读取已有条目，翻页时只接受同一时间线提供的游标。帖子、引用和用户资料由 X 实体模块的 `selectHydrated` 提供。模块缺失时显示失败和重试入口。
- 搜索设置链接在当前标签页打开 X 的 `/settings/search`。Ninja 只订阅 X 已加载的 `safeSearch` 状态。当前账号设置未知或仍启用过滤时，暂停回复补查。AI 评估使用页面已加载的该作者最近至多 20 条原创帖子，排除转推。
- X 业务功能禁止自行构造网络请求、读取认证凭据、接管底层客户端或调用其接口。独立网络请求限于媒体 CDN、用户配置的模型服务和开发环境的本地构建检查。
- `i18n/catalog.ts` 维护八语界面文本及脚本元数据。Greasy Fork 中文详细介绍维护在 [HTML 说明](../README.zh-CN.html)，发布脚本将其复制为 `info.zh-CN.html`，并同步到既有 `info.zh-CN.md` 路径。其他语言的 `info.*.md` 仍由词典生成。

## 从时间线点击到抽屉

1. [导航](../features/drawer/navigation.ts)先区分原生控件、引用和原帖。引用卡缺少永久链接时，用外层帖详情解析引用 ID。打开或逐层返回均不操作 X 的路由栈。点图片或视频画面不进入 `/photo`：脚本画廊用页面上的图和实体里已经有的 mp4 播放并下载，不请求 GraphQL，也不挂官方 `VideoPlayerEventsUI`。官方播放器的按钮、进度和音量仍交给官方，不打开画廊或抽屉。点进画廊时暂停帖内官方播放器，画廊开着时它们不会再自己播。转推读内层帖子里已经有的 mp4。图片按长边放进剩余画框并居中，可以拖动切换。视频使用对齐 `VideoPlayerDefaultUI` 的控件，不能拖动，倍速用速度表图标。打开后自动播放；已经在播的从当前进度续播，刚开头或快结束则从头。拖动进度条时画面同步，正在播放则不暂停。说明文字丢掉 Embedded video。画廊避开抽屉所占的一侧。沉浸式给画廊加上 `data-immersive`，藏起抽屉层并取消这一侧留白。从时间线点媒体时 `open` 记下 `dismissDrawer`，左上角关闭走抽屉的 `close`（画廊一并关掉）；从已打开的抽屉点媒体时只关画廊。抽屉自己的 `close` 也会关画廊。点画框里图片四周的空白同时关闭画廊和抽屉。图片上的敏感内容按钮仍交给官方。Esc 只关画廊。时间线是否自动播放沿用 X 数据用量的 `videoAutoplay`，设置里的开关读这个值，并用官方的 `updateDataUsageSettings` 写回。

时间线和抽屉原帖的媒体组由 [保存按钮](../features/media-save/timeline.tsx) 挂上控件。点按钮不打开画廊。视频地址走画廊的 `completeSlides`：先读页面实体里已有的最高码率 mp4，没有再让官方 `fetchOneIfNeeded` 补这条帖子。多个文件逐个触发浏览器下载。文件名是 `twi-显示名(@用户名)-YYYYMMDD-媒体号后6位`。媒体号取封面和成片共用的雪花号或图片文件名，记在 `twitter-ninja-download-history`；设置关闭记录后不再新增。文件由页面直接保存到浏览器的下载目录。引用卡是另一组，包括没有 `quoteTweet`、只有 `div[role=link]` 的卡片。卡片上没有永久链接时，用外层帖实体里的 quoted status 解析被引用的帖子号，再保存那条上的 mp4，不把外层帖的文件套到引用视频上。链接卡片没有 `tweetPhoto` / `videoPlayer`，不挂按钮。

2. [抽屉栈](../features/drawer/reaxel.ts)持有各层[详情页](../features/drawer/page.ts)。有原帖 DOM 时克隆展示内容。`cloneNode` 不复制 React 监听：操作栏整组移除，改由 TweetActions 接管；引用、链接、展开、Grok 和作者工具由抽屉自己的点击处理；自动翻译按钮保留，点击转回时间线上仍挂载的官方按钮，官方正文更新后再写回克隆。视频、投票和卡片没有可转发的官方按钮，克隆后不能操作。未起播的封面播放按钮（`playButton`）因此改开画廊。封面即使是普通 `/media/` 图片，只要有播放按钮或 `previewInterstitial`，也按视频打开，mp4 从这条实体已有的 `video_info` 补上。进度、音量和敏感内容按钮仍不拦截。无 DOM 时用 React 渲染解析结果，作者栏与时间线一致：认证标、姓名、用户名、关注徽章和简介都来自 X 已加载的帖子和作者实体，徽章再对齐页面上刚发生的关注或拉黑。引用卡用同一栏。两条路径共用操作栏。回复调用页面上带 `goBackThroughModals` 的 `history.push`，打开官方 `/compose/post`，状态只带这条帖子的 id 和是否延续自己的帖子串。引用转发用同一次 push，状态是官方菜单里的整条 `quotedStatus`；转推外壳换成内层帖。编辑、上传和发布留在 X 的编辑框里。这次压入的记录在 `popstate` 回到原路径时不关闭抽屉。发送成功后的插入见下一节。返回时保留上一层滚动区，过期异步响应不得写入新页面。

## 刚发出的回复怎么插入

官方发送成功后只把新帖写入 `entities.tweets`，不重拉会话，也不把新回复写进 `urt` 会话。抽屉因此在本地插入，不重新请求整段会话。

1. [TweetActions](../features/drawer/TweetActions.tsx)只在 `openOfficialReply` 返回 `opened` 后调用 [watchPostedReply](../features/drawer/posted-reply-watch.ts)。`official-reply` 不引用这段监听，避免节点测试在加载语言包时碰到 `document`。
2. 监听订阅页面 store，对比 `entities.tweets.entities` 的新增 id。只收下当前账号发出、`in_reply_to` 是本次点击的那条或其后刚被收下的回复、且雪花时间不早于打开编辑框前 15 秒的帖。编辑框关闭后再留 1.5 秒，最长 120 秒，真正离开页面时停止。
3. [抽屉栈](../features/drawer/reaxel.ts)的 `prependPosted` 从栈顶往下找：这一层的 `tweetId`、主帖 id，或已列出的某条评论 id，等于本次点击的那条。抽屉正在关闭时不写入。页面已释放时晚到的插入作废。
4. 详情页把收下的回复留在 `postedReplies`。[placePostedReplies](../features/drawer/posted-reply.ts)按 id 从旧到新插入，使后发出的更靠近被回复的那条。`inReplyToId` 等于这一层主帖 id（`focal.id`，没有主帖时用 `tweetId`）时，`depth` 为 0 并放在列表最前。父评论已在列表中时，`depth` 为 1，插在该行的下一行。父评论既不是主帖也不在列表中时，`depth` 为 1 并附在末尾。样式只缩进 `data-depth="1"`。
5. 插入时给被回复的那一行回复数加一；回复的是主帖则给主帖加一。之后会话时间线合并仍走 `placePostedReplies`，回复数取已有值和接口值中较大的一个，避免新回复被翻页冲掉或计数回退。新行用评论区里指向 `/i/web/status/<id>` 的链接滚进视野。
3. 递归读取 X 会话的单条和分组条目，过滤广告、祖先帖、相关推荐及重复 ID。仅当下一页有新回复时显示加载入口。
   开启屏蔽回复补查时，只适配当前 `conversation-<id>` 虚拟列表实例，保留原生评论的顺序和页尾占位。已有条目沿用原位置，缺失条目按父帖位置、帖子 ID 的时间顺序补入；搜索数据没有 X 的相关性排名。布局、行高测量和滚动由 X 负责。关闭设置或切换会话后恢复原列表方法。
4. [点赞与收藏](../features/drawer/native-actions.ts)在用户点击时核对原页帖 ID。原页仍挂着该帖的 X 按钮时点击该按钮，状态从按钮读取。按钮已卸载时，[帖子动作](../platform/x/post-actions.ts)派发 X 推文实体的 `like` / `unlike` 或 `bookmark` / `unbookmark`；实体不在 store 里时先走官方 `fetchOneIfNeeded`。普通转发不点时间线上的转发按钮，那个按钮只会再打开一层菜单。菜单里的转发和撤销改派发同一实体的 `retweet` / `unretweet`，只传帖子 id，不打开新页面。脚本不拼 GraphQL。失败由 X 的乐观更新回滚。快捷拉黑直接订阅 X 用户实体的 `blocking`；GM 中的本地名单只供设置和自动拉黑使用。
5. 三点按钮进入视野时只读 X 缓存。帖子和所需根帖齐备时预挂载原生控件；缺数据时等用户点击，先展示可用的作者资料入口，帖子操作保持禁用。相同 X store、登录账号和实体 ID 的在途读取共用一次，成功后继续以 X store 为准。不同评论分别校验帖 ID 和作者 ID；取消等待、切换目标或关闭抽屉后不自动打开旧菜单。

## 构建与验证

Twitter Ninja 的 Babel 转译目标为 Chrome 120、Firefox 121、Safari 17 及更新版本；此配置只作用于本项目源码。Greasy Fork 使用未压缩的可读构建，体积上限为 2 MB。开发服务写入 `build/dev/`，代理的 HTTP 地址保持不变；正式构建独占 `dist/`，发布校验通过后生成 `dist/publication/`。

从仓库根目录执行 `npm run start:twitter-ninja`，安装 `http://127.0.0.1:12301/main.proxy.user.js`。仍由 webpack-userscript 生成 `@require` 代理；仅开发包通过 `GM.xmlHttpRequest` 从本机 `tn-build.json` 检查成功构建的哈希，不依赖 X 页面的 WebSocket 权限。可见且已经加载完的页面在哈希落后时刷新一次；同一次打开最多重试五次，正在刷新时不再排下一次，避免两次导航叠在一起把标签打崩。开发端诊断：页面的 `document.documentElement.dataset.tnDevBuild` 应与该 JSON 的 `hash` 相同。TM 的外部资源更新间隔需允许每次加载时更新；首次从旧包迁移可能需刷新两次，或更新一次本地外部资源。正式包不包含该检查。

开发命令会在编译成功后接管固定 TCP 端口 `12301`：若已有服务监听，即使来自其他项目，也会终止其进程，等端口释放后再启动。请勿与其他需要保留的服务共享此端口。Windows 使用系统自带的 `netstat`；macOS/Linux 在端口被占用时需要 `lsof`。权限不足或端口未释放时会报错退出，不会切换到其他端口。

开发代理与正式包按[固定版本的 jsDelivr 清单](../release/runtime-dependencies.ts)加载 UMD：先加载 React、ReactDOM、MobX，再加载 ReaxesUtils、Reaxes、ReaxesReact。webpack 直接引用清单声明的全局变量。三个 Reaxes 包仅作为本地开发依赖供类型检查和离线冒烟测试使用，正式包不内嵌它们的实现。升级依赖后核对发布包头和浏览器冒烟测试。

```bash
npx --no-install tsc -p projects/twitter-ninja
NODE_ENV=production GREASYFORK_UPLOAD=true npm run build:twitter-ninja
npx --no-install tsx projects/twitter-ninja/release/prepare.ts
CHROME_CHANNEL=chrome-beta npx --no-install tsx projects/twitter-ninja/release/smoke.ts
```

冒烟测试使用模拟数据，覆盖八语、布局及交互。验证 X 页面业务动作还需在 Chrome Beta 点击已安装脚本。正式制品及标签规则由[发布工作流](../../../.github/workflows/twitter-ninja.yml)定义。
