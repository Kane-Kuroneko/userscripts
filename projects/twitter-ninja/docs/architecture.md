# Twitter Ninja 架构

维护文档集中在 `docs/`，按产品、架构、技术调研、待办归档；移动文件时同步更新引用，删除遗留的空目录。

## 状态与模块边界

- `index.tsx` 启动 React、语言和 Tampermonkey 菜单；[功能装配](../app/features.ts)用 `obsReaction` 将设置变化连接到每个功能的启停与清理。
- [设置状态](../state/settings.ts)使用 reaxes 管理偏好；先更新内存状态，再按顺序写入 GM。设置面板、抽屉栈各有自己的 reaxel，React 视图用 `reaxper` 订阅。关闭功能时释放观察器、注入节点和事件监听。
- `core/` 解析推文、作者、媒体、回复及主题；`platform/x/` 隔离 X 的会话、网页客户端和私有组件；`services/` 提供资料缓存、关系同步、AI 与通知。X 改版时先定位适配器，避免在视图中复制接口协议。
- `i18n/catalog.ts` 维护八语文本，供运行时和发布制品共用。发布用的 `info.*.md` 由 `release/prepare.ts` 生成，无需手工维护。

## 从时间线点击到抽屉

1. [导航](../features/drawer/navigation.ts)先区分原生控件、引用和原帖。引用卡缺少永久链接时，用外层帖详情解析引用 ID。打开或逐层返回均不操作 X 的路由栈。
2. [抽屉栈](../features/drawer/reaxel.ts)持有各层[详情页](../features/drawer/page.ts)。有原帖 DOM 时克隆展示内容并替换失去事件的控件；无 DOM 时用 React 渲染解析结果。两条路径共用操作栏。返回时保留上一层滚动区，过期异步响应不得写入新页面。
3. `TweetDetail` 同时解析普通条目和会话模块中的回复，过滤祖先帖与重复 ID。详情页检查分页游标是否推进，预取下一页；确认存在未显示的回复后才提供加载入口。
4. [点赞与收藏](../features/drawer/optimistic-action.ts)在没有同帖原生控件时区分界面意图与已确认状态，并串行处理写入。快捷拉黑直接订阅 X 用户实体的 `blocking`；GM 中的本地名单只供设置和自动拉黑使用。

## 构建与验证

Twitter Ninja 的 Babel 转译目标为 Chrome 120、Firefox 121、Safari 17 及更新版本；此配置只作用于本项目源码。正式包保留可读代码，未压缩体积预算为 256 KiB。开发服务写入 `build/dev/`，代理的 HTTP 地址保持不变；正式构建独占 `dist/`，发布校验通过后生成 `dist/publication/`。

从仓库根目录执行。日常开发用 `npm run start:twitter-ninja`，代理端口 `12301`。若已安装的代理头仍引用 `amd/index.js` 或只列出 React 和 ReactDOM，请更新一次代理脚本的 `@require` 元数据。之后业务代码继续走代理热更新。

开发代理与正式包按[固定版本的 jsDelivr 清单](../release/runtime-dependencies.ts)加载 UMD：先加载 React、ReactDOM、MobX，再加载 ReaxesUtils、Reaxes、ReaxesReact。webpack 直接引用清单声明的全局变量。三个 Reaxes 包仅作为本地开发依赖供类型检查和离线冒烟测试使用，正式包不内嵌它们的实现。升级依赖后核对发布包头和浏览器冒烟测试。

```bash
npx --no-install tsc -p projects/twitter-ninja
NODE_ENV=production npm run build:twitter-ninja
npx --no-install tsx projects/twitter-ninja/release/prepare.ts
CHROME_CHANNEL=chrome-beta npx --no-install tsx projects/twitter-ninja/release/smoke.ts
```

冒烟测试使用模拟数据，覆盖八语、布局及交互。验证 X 私有接口还需在 Chrome Beta 点击已安装脚本。正式制品及标签规则由[发布工作流](../../../.github/workflows/twitter-ninja.yml)定义。
