# 抽屉收藏与转发

`platform/x/post-actions.ts` 集中维护四个普通推文操作的 query ID、变量与业务回执。2026-11-28 在 Chrome Beta 143 核对的 X 主资源是 `main.b886f4ed06b9dde1a.js`。适配器通过已挂载时间线组件的 store 获取 X 当前页面的 `apiClient.graphQL`；不读取其认证信息，不替换请求拦截器，不自动重发。已有同帖收藏按钮时仍优先走原生按钮。

- 收藏和撤销收藏均传 `tweet_id`，成功时分别要求 `tweet_bookmark_put`、`tweet_bookmark_delete` 等于 `Done`。
- 普通转发传 `tweet_id`，撤销传 `source_tweet_id`。成功分别要求 `create_retweet.retweet_results.result`、`unretweet.source_tweet_results.result` 存在。不适用于推广帖专有参数。
- 旧的脚本 fetch 在一次对照中返回 404。原生操作使用相同的目标 URL、query ID 和业务变量，成功时返回 200。该对照没有确定产生 404 的具体传输差异。
- 若 X 更新，先比对当前发布的操作定义、普通帖子端点的变量及其响应校验器，再分别检查客户端发现和网络回执。找不到客户端时直接报错，避免对同一目标进行第二次写入。

真机验证在 `/home` 对未挂载原生按钮的非帖主回复调用编译后的适配器，并在另一标签刷新原生详情核对收藏与撤销。未公开转发。八语浏览器回归覆盖原帖与回复的转发菜单、请求变量、确认回执和缺失回执；测试传输不访问真实账号。
