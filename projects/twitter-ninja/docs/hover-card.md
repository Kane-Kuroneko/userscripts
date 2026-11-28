# 共同关注者

核对对象：Chrome Beta 143 的 X Web，入口资源 `main.b886f4ed06b9dde1a.js`。以下模块编号仅供复查该构建，不作为运行时依赖。

- `457596` 在资料卡挂载或取得新用户 ID 时请求。`101407` 提供 `user_id`、`count: 3` 和 `with_total_count: true`；`606754` 调用 `friends/following/list`；`825369` 提供 v1.1 用户字段参数。脚本借用页面客户端发送同样的只读请求。
- `309945` 保留同时具有 `name` 和 `profile_image_url_https` 的用户，总数扣除剔除的人数。`173048` 在资料卡中隐藏零人数行。`666946` 按 1、2、3 或超过 3 人显示；超过 3 人只列前两名，余数为总数减二。
- `497691` 按返回顺序展示头像，前一个在上层，后一个向前重叠 12px。整行链接为 `/<handle>/followers_you_follow`，其可访问名称与可见文案分开。`@mylifcc` 实测显示两张头像和 “Followed by Max For AI and AJ”。
