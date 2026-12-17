# X Web 兼容性调研

以下结论对应 2026-11-28 的 Chrome Beta 143 和 X Web 构建 `main.b886f4ed06b9dde1a.js`。模块编号用于定位该版本；更新后需重新核实。产品行为见[产品要求](product.md)。

## 回复、编辑框与分页

- 2026-11-29 在同一 Chrome Beta 登录会话验证 `mylifcc/status/2126702116081475897`：原帖标有 3 条回复，原生会话列表为空。X 的 Latest 搜索 `conversation_id:2126702116081475897` 返回两名已拉黑作者的 3 条直接回复，也返回原帖和两条普通嵌套回复。保持拉黑且关闭账号搜索过滤时，脚本使用 X 自带的 `SearchTimeline` 操作补查，校验会话 ID、父帖和作者关系，再按帖子 ID 去重。真机核对了详情补充区和抽屉。该样本未覆盖仅静音账号；搜索索引也不保证完整。

- 2026-11-29 检查 X 网页代码时确认，`TimelineTombstone` 可以通过 `tombstonedTweet.tweet_results` 携带帖子实体。原生回复组件另有 `displayBlocked` 判断，默认会隐藏非焦点的已拉黑作者帖子。抽屉和原生详情页补充区读取当前会话返回的实体，按作者关系筛选。只含提示或缺席的条目没有可展示的正文。

- `TweetDetail` 的单条回复位于 `entry.content.itemContent`，会话模块的回复位于 `entry.content.items[].item.itemContent`。只处理第一种会漏掉整段讨论。分页除了 `Bottom` 也可能给出 `ShowMoreThreads`；拿到游标不代表还有新回复。
- 单独复制展示 DOM 会丢失 React 事件。直接打开带 `attachment_url` 的编辑地址曾得到空编辑器。
- 2026-12-17 在 Chrome Beta 登录的 `/home` 核对官方转发菜单：Quote 指向 `/compose/post`，React 状态是 `{ quotedStatus }` 里的完整帖子实体，不是 id，也不是 `attachment_url`。`history.push` 这份状态后，编辑框占位为 Add a comment，按钮为 Post，并带出引用卡。样本帖 `2133154332795088920`（@NatureScienceA1）。关闭编辑框回到 `/home`，没有发帖。抽屉引用走同一次 push，并沿用回复的返回守卫，避免关掉抽屉。转推外壳引用内层帖。
- 2026-12-17 在 Chrome Beta 登录会话核对回复入口：页面 history 带 `goBackThroughModals`。`push({ pathname: '/compose/post', state: { inReplyToStatusId, isSelfThreadReply: false } })` 打开官方编辑框，发布按钮是 Reply，横幅指向该 id 的作者。屏幕上的 `2132676600835473890` 预览为 TZUYU 那条；不在屏幕上的 `2131684490506580020` 预览为阿姆斯特丹照片那条。编辑框在缺少实体时自己调用 `fetchTweetIfNeeded`。关闭编辑框没有发帖。`history.push` 会补上 `fromApp` 和 `previousPath`。自线程判断为：解开转推后作者是当前用户，且带 `self_thread`，或这条本身不是回复。脚本只做这次 push，不调用发帖 thunk，不代点发布。已登录页面的 iframe 会被 `X-Frame-Options: deny` 拦住。
- 同日核对发送成功后的官方路径，未实际发帖。编辑框 `_handleSendTweet` 成功后弹出指向新帖的提示，只在编辑已有帖子时 `history.replace`，随后关闭编辑框。它不重拉 `TweetDetail`，也不把新回复写入 `urt['conversation-<焦点 id>']` 的 injections。实体模块的 `addTweet` 只更新 `entities.tweets.entities`。相关性排序常常不收录刚发出的回复，重拉还会打乱现有顺序。抽屉因此只读实体表，在本地按父帖插入。

## 收藏、转发与更多菜单

- 2026-12-02 对照构建 `main.ada5a435d2606b2aa.js`：点赞按钮的 DOM `onClick` 只是通用按压包装，真正的写入在推文实体模块的 `like` / `unlike`。该 thunk 先按 `favorited` 做乐观更新，再由 `withEndpoint().like` 调用 `FavoriteTweet`；失败走 redux-optimist 回滚。`bookmark` / `unbookmark` 同结构。实体不在 store 时 `canPerformAction` 读不到帖子，必须先 `fetchOneIfNeeded`。脚本派发这两个 thunk，不自己组请求。以前自行发送收藏请求出现过 404。
- 同帖原生按钮仍优先：`button.click()` 会带上时间线组件里的推广曝光参数，实体 thunk 只有 id。按钮卸掉后才派发实体动作。
- 2026-12-17 在 Chrome Beta 登录的 `/home` 核对官方转发菜单。Repost 不跳转，调用 `onRetweet(id, { promotedContent })`，对应实体模块 `799800` 的 `retweet`；已转发时 Undo 调用 `unretweet`。`getParams` 在第二参缺失时只带 id。点时间线上的转发按钮只会打开这层菜单。抽屉因此派发这两个 thunk，只传 id，不打开原帖，也不自己组 `CreateRetweet`。同日已安装脚本实测：抽屉里转发和撤销留在当前页。
- **验证边界**：冒烟测试里，没有原生按钮的回复点赞和收藏只改实体桩，不打开新标签，也不命中 FavoriteTweet 路由。真机尚未在登录会话里点完一次点赞再撤销。
- 自动翻译控件不在主包里。英文文案在 `i18n/en`（`Show original`、`Translate post`、`Translated from …`）。克隆节点没有监听；抽屉把该按钮的点击转给仍连接的官方按钮，再把官方正文同步回来。官方按钮已经卸掉时不调用 `fetchTranslation`，那是 strato 网络接口。
- [更多菜单](../platform/x/post-menu.ts)使用网页自身的 React、上下文和推文实体。Tampermonkey 沙箱的 `window` 可能没有页面模块注册表。打开前核对推文 ID 和作者 ID，避免误用其他帖子的菜单。该构建的加载器为 `432623`、推文实体为 `140401`。
- [快捷拉黑](../platform/x/block-actions.ts)与原生菜单使用同一用户实体模块 `41738`。已安装脚本实测：在 `/home` 抽屉快捷拉黑后，原生菜单显示对应作者的 Unblock；在菜单确认解除后，快捷按钮恢复。另开原生资料页显示 Follow。整个往返未发评论。

## 关注与悬浮资料卡

- 悬浮卡的资料来自用户实体 `fetchOneByScreenNameIfNeeded` 和 `selectByScreenName`。关注、取消关注、撤回申请分别派发 `follow(id, {})`、`unfollow`、`cancelPendingFollow`。当前构建 `main.ada5a435d2606b2aa.js` 里，`follow` 先看实体的 `protected`：普通账号走 `_unprotectedFollow` 并把 `following` 设为 true，受保护账号走 `_protectedFollow` 并写入 `follow_request_sent`。脚本不自己发 `UserByScreenName`，也不 POST `friendships/create.json`。`following` 不是布尔值时记为未知。原生关注按钮变化仍用用户 ID 与 handle 对齐徽章。
- [共同关注者](../services/known-followers.ts)派发带 `FETCH_KNOWN_FOLLOWERS` 和 `fetchFollowersYouFollow` 的官方 thunk，再读它选出的姓名、头像和人数。缺姓名或头像的结果不展示；超过三人时列前两名及其余人数。整行进入 `/<handle>/followers_you_follow`。实机对照样本显示两张头像和 “Followed by Max For AI and AJ”。
- 原生 Profile Summary 在 X 内嵌面板打开；抽屉版在新标签打开 Grok，以保留当前阅读位置。悬浮卡关注/取消关注的一次点击和失败回滚已有模拟验证，不能据此认定真实账号写入成功。
- 2026-12-17 在 Chrome Beta 打开资料页抽屉，从引用卡进入 `2133216631580991564`（@JMilei），再点其中的引用卡进入 `2133141311075365237`（@elonmusk）。这两层都没有原帖 DOM。`TweetDetail` 里的用户已经没有 `legacy`：姓名在 `core.name`，简介在 `profile_bio.description`，认证在 `is_blue_verified` 与 `verification.verified_type`（Milei 为 Government，Musk 为蓝标），关注在 `relationship_perspectives`（当前账号关注 Musk）。只渲染用户名的引用卡会丢掉姓名、认证标、简介和关注徽章。
- 同日在趋势页 `2133431701900865947` 看到未起播的视频不是 `videoPlayer`，而是 `tweetPhoto` 里的封面加 `playButton`（文案 Play this video）。封面地址含 `amplify_video_thumb`，实体 `extended_entities.media` 里已有 mp4。时间线上这个按钮仍交给官方。抽屉里的克隆没有监听，原先又把它当成官方控件放过，所以点击没有反应，画廊也不开。首页 `2133513101504835634` 的封面则是普通 `/media/` 图片，地址里没有视频标记；只看地址会把它当成照片，画廊就停在静图上。有 `playButton` 或 `previewInterstitial` 时按视频打开，mp4 仍从这条实体的 `video_info.variants` 读取。同日在 `/home` 核对关闭：从时间线点进视频后，画廊左上角关闭把抽屉一起关掉；先开抽屉再点里面的播放按钮，这个关闭只收起画廊。抽屉自己的关闭也会收起画廊。沉浸式把抽屉层藏起来，画廊从左侧 600 铺到视口右缘，再按一次恢复。
