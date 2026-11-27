# Twitter Ninja 架构

## 分层

```
index.tsx          入口，装配服务与 React 根节点
core/              纯逻辑：鉴权、GraphQL 通道、响应解析、主题判定
services/          业务封装：X 接口、设置持久化、AI 评分
features/          站点增强：抽屉、关注徽章、签名、隐藏内容、自动拉黑
Components/        React 组件：设置面板
style.less         全局样式
```

依赖方向单向下行：`Components/features → services → core`，`core` 不感知 React。

## 状态

使用 `reaxes`。每个有状态模块导出一个 `reaxel`：

```ts
export const reaxel_Drawer = reaxel(() => {
   const { store, setState } = createReaxable({ opened: false });
   return { store, setState, open, close };
});
```

调用方直接读 `reaxel_Drawer.store`，方法挂在对象上（`reaxel_Drawer.close()`）。
`reaxel()` 返回的就是对象本身，不要再把返回值当工厂函数解构，否则方法引用会变成 `undefined`。

React 组件用 `reaxper` 包裹即可订阅 `store` 字段。

## 抽屉

1. 时间线按点击位置区分原帖、引用卡和原生控件。原帖 ID 取时间戳链接；引用卡若没有自己的永久链接或媒体链接，则从外层帖的 `TweetDetail` 读取引用 ID。
2. 原帖保留克隆的展示 DOM。抽屉里的 `Show more` 使用当前详情的完整正文，引用卡进入下一层详情；无原始 DOM 的详情由 React 渲染。回复作者简介直接取同一份 `TweetDetail`，使用时间线签名样式与设置。
3. 每层详情独立持有评论、分页缓存与滚动容器。进入引用时隐藏上一层；返回时恢复该层，无需重取。Esc 和遮罩关闭整个抽屉。

## TweetDetail 解析

响应里评论有两种形态，必须都处理：

- `TimelineTimelineItem` → `entry.content.itemContent`
- `TimelineTimelineModule` → `entry.content.items[].item.itemContent`

只读第一种会得到空评论区。分页游标在 `TimelineTimelineCursor` 里，`Bottom` 与
`ShowMoreThreads` 都要接受，后续请求把游标塞进 `variables.cursor`。

## 关注关系

`UserByScreenName` 的 `legacy` 已包含 `following` / `followed_by` / `blocking` /
`blocked_by`，无需额外的 `friendships/show`。一次请求同时拿到用户 ID、昵称、简介与关系，
结果缓存 5 分钟。

## 构建

Webpack + Babel。React / ReactDOM 走外置全局（由 `@require` 提供），mobx 与 lodash 打包进产物。
开发模式由 `webpack-dev-server` 在 12301 端口提供 `main.user.js`，并返回
`Cache-Control: no-store`，保证 Tampermonkey 每次加载都取到最新构建。
