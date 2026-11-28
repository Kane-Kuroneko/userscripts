# Twitter Ninja 架构

## 分层

```
index.tsx          启动顺序、菜单注册、React 根节点
app/features.ts    绑定设置与各功能的启停、清理
state/settings.ts  用户偏好 reaxel、GM 读取与顺序保存
platform/x/        会话与 GraphQL 传输
core/              推文解析、主题判定
services/          用户与推文数据、关系同步、AI 评分、通知
features/          每个功能集中管理自己的视图、行为和样式，含 settings 与 drawer
i18n/              翻译目录和跟随页面的语言状态
style.less         全局样式
```

`app` 负责跨功能装配；设置状态不依赖视图；业务服务调用 X 适配器；推文解析不依赖浏览器或 React。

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

React 组件用 `reaxper` 订阅渲染中读取的字段。页面 DOM 功能由 `obsReaction` 分别监听自己的设置：停用时断开观察器、移除注入节点，重新启用时扫描已有页面。GM 写入按变更顺序排队，界面不等待写入。Tampermonkey 菜单标题按页面启动时的语言注册。

## 抽屉

1. 时间线按点击位置区分原帖、引用卡和原生控件。原帖 ID 取时间戳链接；引用卡若没有自己的永久链接或媒体链接，则从外层帖的 `TweetDetail` 读取引用 ID。
2. 原帖保留克隆的展示 DOM。抽屉里的 `Show more` 使用当前详情的完整正文，引用卡进入下一层详情；无原始 DOM 的详情由 React 渲染。回复作者简介直接取同一份 `TweetDetail`，使用时间线签名样式与设置。
3. `navigation.ts` 管理页面事件，`reaxel.ts` 管理栈，`page.ts` 管理每层详情、缓存、异步失效和 DOM 嫁接。进入引用时隐藏上一层；返回时恢复该层，无需重取。每层滚动区预留滚动条位置。抽屉的入场动画独立于系统减少动画偏好。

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

抽屉操作协议维护见 [X 网页写操作](docs/post-actions.md)。

Webpack + Babel。React / ReactDOM 走外置全局（由 `@require` 提供），mobx 与 lodash 打包进产物。
开发模式由 `webpack-dev-server` 在 12301 端口提供 `main.user.js`，并返回
`Cache-Control: no-store`，保证 Tampermonkey 每次加载都取到最新构建。
