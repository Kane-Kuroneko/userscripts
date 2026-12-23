# Chrome Beta 标签页崩溃调查

## Crashpad 记录

检查 `C:\Users\Kuroneko\AppData\Local\Google\Chrome Beta\User Data\Crashpad\reports` 中的 minidump 后，找到以下本地时间记录：

- 2026-12-14 14:35:00、14:35:51、14:40:08 和 15:06:03 均为 Chrome Beta 143.0.7499.4 的 renderer 进程崩溃。
- 四份报告均为 Windows 异常 `0xC0000005`。访问类型为读取，访问地址为低地址 `0x30`，指令位置均为 `chrome.dll+0xB1BF4F0`。
- 2026-12-12 和 2026-12-13 的多份报告也出现相同 Beta 版本、renderer 类型、异常代码和指令偏移。
- Windows Application 日志没有找到可用于对应报告的应用程序错误事件。

这些记录确认了崩溃落在 Chrome Beta 自身的 renderer 原生代码中，呈现为对低地址 `0x30` 的读取访问冲突。Crashpad 报告没有匹配符号，现有证据还不足以把 `chrome.dll+0xB1BF4F0` 还原到具体函数，也没有建立某次截图调用与异常之间的直接因果。此前展示图截图使用了 2940×1351 的浏览器视口，多次截图调用还出现超过 BrowserMCP 五秒响应窗口的情况。它们增加了页面渲染和截图工作量，与四次崩溃发生时段接近，可能促发已有 Beta renderer 缺陷。

## 后续截图记录

- 优先处理已有截图文件，身份标注和脱敏在本地离线完成。
- 每个页面状态只捕获一次，截图前核对视口尺寸并避免连续重拍大尺寸页面。
- BrowserMCP 截图响应超时后先确认当前标签状态，再决定是否需要新截图，不立即并发打开更多预览页或重复发起捕获。
- 报告截图故障时记录本地时间、标签页 URL、浏览器版本、截图尺寸和最新 Crashpad 报告时间，以便和既有 renderer 崩溃分开核对。
