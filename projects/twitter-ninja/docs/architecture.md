# Twitter Ninja 架构

维护文档集中在 `docs/`，按产品、架构、技术调研、待办归档；移动文件时同步更新引用，删除遗留的空目录。

## 状态与模块边界

- `index.tsx` 启动 React、语言和 Tampermonkey 菜单；[功能装配](../app/features.ts)用 `obsReaction` 将设置变化连接到每个功能的启停与清理。
- [设置状态](../state/settings.ts)使用 reaxes 管理偏好；先更新内存状态，再按顺序写入 GM。设置面板、抽屉栈各有自己的 reaxel，React 视图用 `reaxper` 订阅。关闭功能时释放观察器、注入节点和事件监听。
- `core/` 解析推文、作者、媒体、回复及主题；`platform/x/` 隔离 X 的会话、网页客户端和私有组件；`services/` 提供资料缓存、关系同步、AI 与通知。X 改版时先定位适配器，避免在视图中复制接口协议。
- `platform/x/runtime-catalog.ts` 在 document-start 接管 webpack chunk 数组，按已求值模块的导出槽位、操作名、query ID 和方法集合建立构建级目录。菜单、会话、搜索和关系操作都从同一目录解析；角色重复、store 不完整或官方客户端缺失时直接停用。
- `i18n/catalog.ts` 维护八语界面文本及脚本元数据。Greasy Fork 中文详细介绍维护在 [HTML 说明](../README.zh-CN.html)，发布脚本将其复制为 `info.zh-CN.html`，并同步到既有 `info.zh-CN.md` 路径。其他语言的 `info.*.md` 仍由词典生成。

## 从时间线点击到抽屉

1. [导航](../features/drawer/navigation.ts)先区分原生控件、引用和原帖。引用卡缺少永久链接时，用外层帖详情解析引用 ID。打开或逐层返回均不操作 X 的路由栈。
2. [抽屉栈](../features/drawer/reaxel.ts)持有各层[详情页](../features/drawer/page.ts)。有原帖 DOM 时克隆展示内容并替换失去事件的控件；无 DOM 时用 React 渲染解析结果。两条路径共用操作栏。返回时保留上一层滚动区，过期异步响应不得写入新页面。
3. `TweetDetail` 同时解析普通条目和会话模块中的回复，过滤祖先帖与重复 ID。详情页检查分页游标是否推进，预取下一页；确认存在未显示的回复后才提供加载入口。
   开启屏蔽回复补查时，只适配当前 `conversation-<id>` 虚拟列表实例，保留原生评论的顺序和页尾占位。已有条目沿用原位置，缺失条目按父帖位置、帖子 ID 的时间顺序补入；搜索数据没有 X 的相关性排名。布局、行高测量和滚动由 X 负责。关闭设置或切换会话后恢复原列表方法。
4. [点赞与收藏](../features/drawer/native-actions.ts)在用户点击时核对原页帖 ID，使用实际挂载的 X 按钮并从按钮读取状态。缺少控件时打开官方原帖，转发也交由用户在原帖操作。快捷拉黑直接订阅 X 用户实体的 `blocking`；GM 中的本地名单只供设置和自动拉黑使用。
5. 三点按钮进入视野时只读 X 缓存。帖子和所需根帖齐备时预挂载原生控件；缺数据时等用户点击，先展示可用的作者资料入口，帖子操作保持禁用。相同 X store、登录账号和实体 ID 的在途读取共用一次，成功后继续以 X store 为准。不同评论分别校验帖 ID 和作者 ID；取消等待、切换目标或关闭抽屉后不自动打开旧菜单。

## 构建与验证

Twitter Ninja 的 Babel 转译目标为 Chrome 120、Firefox 121、Safari 17 及更新版本；此配置只作用于本项目源码。正式包启用压缩以满足 256 KiB 体积预算。开发服务写入 `build/dev/`，代理的 HTTP 地址保持不变；正式构建独占 `dist/`，发布校验通过后生成 `dist/publication/`。

从仓库根目录执行 `npm run start:twitter-ninja`，安装 `http://127.0.0.1:12301/main.proxy.user.js`。仍由 webpack-userscript 生成 `@require` 代理；仅开发包通过 `GM.xmlHttpRequest` 从本机 `tn-build.json` 检查成功构建的哈希，不依赖 X 页面的 WebSocket 权限。可见页在哈希落后时刷新，同一目标最多重试五次。开发端诊断：页面的 `document.documentElement.dataset.tnDevBuild` 应与该 JSON 的 `hash` 相同。TM 的外部资源更新间隔需允许每次加载时更新；首次从旧包迁移可能需刷新两次，或更新一次本地外部资源。正式包不包含该检查。

开发命令会在编译成功后接管固定 TCP 端口 `12301`：若已有服务监听，即使来自其他项目，也会终止其进程，等端口释放后再启动。请勿与其他需要保留的服务共享此端口。Windows 使用系统自带的 `netstat`；macOS/Linux 在端口被占用时需要 `lsof`。权限不足或端口未释放时会报错退出，不会切换到其他端口。

开发代理与正式包按[固定版本的 jsDelivr 清单](../release/runtime-dependencies.ts)加载 UMD：先加载 React、ReactDOM、MobX，再加载 ReaxesUtils、Reaxes、ReaxesReact。webpack 直接引用清单声明的全局变量。三个 Reaxes 包仅作为本地开发依赖供类型检查和离线冒烟测试使用，正式包不内嵌它们的实现。升级依赖后核对发布包头和浏览器冒烟测试。

```bash
npx --no-install tsc -p projects/twitter-ninja
NODE_ENV=production npm run build:twitter-ninja
npx --no-install tsx projects/twitter-ninja/release/prepare.ts
CHROME_CHANNEL=chrome-beta npx --no-install tsx projects/twitter-ninja/release/smoke.ts
```

冒烟测试使用模拟数据，覆盖八语、布局及交互。验证 X 私有接口还需在 Chrome Beta 点击已安装脚本。正式制品及标签规则由[发布工作流](../../../.github/workflows/twitter-ninja.yml)定义。
