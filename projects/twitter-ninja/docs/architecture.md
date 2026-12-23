# Twitter Ninja 架构

维护文档集中在 `docs/`，按产品、架构、技术调研、待办归档；移动文件时同步更新引用，删除遗留的空目录。

## 状态与模块边界

- `index.tsx` 启动 React、语言和 Tampermonkey 菜单；[功能装配](../app/features.ts)用 `obsReaction` 将设置变化连接到每个功能的启停与清理。
- [设置状态](../state/settings.ts)使用 reaxes 管理偏好；先更新内存状态，再按顺序写入 GM。设置面板、抽屉栈各有自己的 reaxel，React 视图用 `reaxper` 订阅。关闭功能时释放观察器、注入节点和事件监听。
- [页面数据](../platform/x/page-runtime.ts)从当前页面的 React 上下文只读获取用户和帖子实体。上下文不可用时，主帖可从页面正文和媒体生成快照。个人资料和回复缺失时留给用户在 X 打开。
- [页面边界](../platform/x/surface.ts)在设置、账号、私信、原生媒体详情和原生弹窗等场景暂停增强。页面路径改变、禁用抽屉或离开页面时关闭快照。设置保留旧版的本地名单，旧自动化开关不参与功能装配。

## 从时间线点击到抽屉

1. [导航](../features/drawer/navigation.ts)保留原生控件、时间戳、外链和修饰键点击。点击正文时按时间戳链接核对帖子 ID。引用卡优先使用自身链接，也可读取外层实体的引用 ID。
2. [抽屉](../features/drawer/page.ts)按当前页面顺序选取可见帖子，通过父帖 ID 链确认回复归属，过滤无关条目和已知的屏蔽或静音作者。原生正文区域发生变化时重新核对正在阅读的一层。用户选择「在新标签页加载回复」后，由 X 原生详情页加载讨论。用户在该页点击帖子正文后打开抽屉，展示页面已加载的回复。主帖和回复的撰写入口使用 X Web Intent。
3. [画廊](../features/gallery/open.ts)按媒体组从页面及已有实体取得图片和 MP4。播放控件只控制画廊内的播放器。抽屉显示封面，画廊在首次选中时载入大图或视频。已访问的播放器在切离时暂停并保留进度。
4. [媒体就绪检查](../features/media-save/local.ts)只接受官方页面的原生媒体。整组加载完成且本地可读后，[时间线](../features/media-save/timeline.tsx)向抽屉及画廊共享可保存的媒体组。点击和批次执行期间复核原生节点、实际来源、帖子和组内数量。
5. [下载](../features/gallery/download.ts)使用本地 Blob。图片由画布按已加载尺寸导出 PNG，画布不可读时仅查找同一地址的 Cache Storage 文件。视频需要连续缓冲完整并有本地 MP4。下载选择条复用图片像素。手动保存和复制均无网络回退。管理器支持时接收 Blob，其他情况按[兼容规则](release.md)提供本地确认链接。

## 构建与验证

Twitter Ninja 的 Babel 转译目标为 Chrome 120、Firefox 121、Safari 17 及更新版本；此配置只作用于本项目源码。Greasy Fork 使用未压缩的可读构建，体积上限为 2 MB。开发服务写入 `build/dev/`，代理的 HTTP 地址保持不变；正式构建独占 `dist/`，发布校验通过后生成 `dist/publication/`。

从仓库根目录执行 `npm run start:twitter-ninja`，安装 `http://127.0.0.1:12301/main.proxy.user.js`。

开发命令会在编译成功后接管固定 TCP 端口 `12301`：若已有服务监听，即使来自其他项目，也会终止其进程，等端口释放后再启动。请勿与其他需要保留的服务共享此端口。Windows 使用系统自带的 `netstat`；macOS/Linux 在端口被占用时需要 `lsof`。权限不足或端口未释放时会报错退出，不会切换到其他端口。

开发代理与正式包按[固定版本的 jsDelivr 清单](../release/runtime-dependencies.ts)加载 UMD：先加载 React、ReactDOM、MobX，再加载 ReaxesUtils、Reaxes、ReaxesReact。webpack 直接引用清单声明的全局变量。三个 Reaxes 包仅作为本地开发依赖供类型检查和离线冒烟测试使用，正式包不内嵌它们的实现。升级依赖后核对发布包头和浏览器冒烟测试。

```bash
npx --no-install tsc -p projects/twitter-ninja
NODE_ENV=production GREASYFORK_UPLOAD=true npm run build:twitter-ninja
npx --no-install tsx projects/twitter-ninja/release/prepare.ts
npx --no-install tsx --test projects/twitter-ninja/core/*.test.ts projects/twitter-ninja/features/*/*.test.ts
npx --no-install tsx projects/twitter-ninja/release/smoke.ts
```

离线冒烟测试用 jsdom 载入正式构建和本地依赖，验证八语、交互和请求边界。正式制品及标签规则由[发布工作流](../../../.github/workflows/twitter-ninja.yml)定义。
