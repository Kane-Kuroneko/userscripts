# X Web 兼容性调研

以下结论对应 2026-11-28 的 Chrome Beta 143 和 X Web 构建 `main.b886f4ed06b9dde1a.js`。模块编号用于定位该版本；更新后需重新核实。产品行为见[产品要求](product.md)。

## 回复、编辑框与分页

- 抽屉仅处理当前会话 `TweetDetail` 返回的回复。可解析普通帖子及 `TweetWithVisibilityResults.tweet`；没有帖子实体的 `TweetTombstone`、`TweetUnavailable` 或缺席条目均无正文可展示。block/mute 按作者关系识别，不能仅凭可见性包装推断原因。设置切换与关系变动只更新视图，不重新拉取回复。本项已用模拟响应验证，尚缺真实拉黑、静音账号各自的对照响应。

- `TweetDetail` 的单条回复位于 `entry.content.itemContent`，会话模块的回复位于 `entry.content.items[].item.itemContent`。只处理第一种会漏掉整段讨论。分页除了 `Bottom` 也可能给出 `ShowMoreThreads`；拿到游标不代表还有新回复。
- 单独复制展示 DOM 会丢失 React 事件。直接打开带 `attachment_url` 的编辑地址曾得到空编辑器。引用转发因此在新标签打开目标帖，核对帖子 ID 后选择原生 Quote；回复使用官方编辑框，脚本不点击发布。

## 收藏、转发与更多菜单

- 同帖原生收藏按钮存在时优先使用。未挂载的回复可能没有原生组件所需的实体；脚本自行发送收藏请求曾返回 404，具体传输差异未确定。[操作适配器](../platform/x/post-actions.ts)复用页面客户端，集中校验收藏的 `Done` 回执，以及普通转发、撤销转发各自的结果字段。失败不自动重发。
- **验证边界**：编译后的收藏适配器对非帖主回复完成真实收藏与撤销，独立原生详情页核对过结果。普通转发、撤销和失败回滚有模拟回归；未以公开转发作为实机证据。
- [更多菜单](../platform/x/post-menu.ts)使用网页自身的 React、上下文和推文实体。Tampermonkey 沙箱的 `window` 可能没有页面模块注册表。打开前核对推文 ID 和作者 ID，避免误用其他帖子的菜单。该构建的加载器为 `432623`、推文实体为 `140401`。
- [快捷拉黑](../platform/x/block-actions.ts)与原生菜单使用同一用户实体模块 `41738`。已安装脚本实测：在 `/home` 抽屉快捷拉黑后，原生菜单显示对应作者的 Unblock；在菜单确认解除后，快捷按钮恢复。另开原生资料页显示 Follow。整个往返未发评论。

## 关注与悬浮资料卡

- 旧的 `friendships/show` 路径出现过 403。`UserByScreenName` 可同时返回作者 ID、简介与关系。原生关注按钮变化通过用户 ID 与 handle 对齐徽章；关注回执字段缺失时需要区分「未关注」和「未知」。
- [共同关注者](../services/known-followers.ts)借用页面客户端读取 `friends/following/list`，请求最多三人及总人数。缺姓名或头像的结果不展示；超过三人时列前两名及其余人数。整行进入 `/<handle>/followers_you_follow`。实机对照样本显示两张头像和 “Followed by Max For AI and AJ”。
- 原生 Profile Summary 在 X 内嵌面板打开；抽屉版在新标签打开 Grok，以保留当前阅读位置。悬浮卡关注/取消关注的一次点击和失败回滚已有模拟验证，不能据此认定真实账号写入成功。
