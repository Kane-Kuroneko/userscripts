# Twitter Ninja - 开发指南

## 开发环境设置

### 前置要求

1. Node.js >= 18
2. npm 或 pnpm
3. Chrome Beta 或 Chrome Canary（用于测试）
4. Tampermonkey 扩展

### 克隆和安装

```bash
# 在 monorepo 根目录
cd tamperMonkey-scripts

# 安装依赖
npm install

# 启动开发服务器
npm run start:twitter-ninja
```

### 安装开发版脚本

1. 开发服务器启动后，访问：
   ```
   http://127.0.0.1:12301/main.proxy.user.js
   ```

2. Tampermonkey 会提示安装，点击"安装"

3. 访问 x.com，脚本自动生效

### 热重载

- 修改 `src/` 下任何文件会自动重新编译
- Webpack 会通知 Tampermonkey 重新加载
- 刷新 x.com 页面查看变化

## 项目结构

```
projects/twitter-ninja/
├── src/
│   ├── core/              # 核心模块
│   │   ├── twitter-api-client.ts
│   │   ├── settings-manager.ts
│   │   └── ai-evaluator.ts
│   ├── features/          # 功能模块
│   │   ├── follow-status-display.ts
│   │   ├── signature-display.ts
│   │   ├── drawer-view.ts
│   │   ├── auto-block.ts
│   │   └── hidden-content-toggle.ts
│   ├── ui/                # React 组件
│   │   └── settings-panel.tsx
│   ├── types/             # TypeScript 类型定义
│   │   └── twitter-api.d.ts
│   └── index.tsx          # 入口文件
├── dist/                  # 构建输出
├── webpack.partial.ts     # Webpack 配置
├── package.json
├── tsconfig.json
├── README.md
├── ARCHITECTURE.md
└── DEVELOPMENT.md (本文件)
```

## 开发工作流

### 1. 添加新功能

**示例：添加"静音建议"功能**

```typescript
// src/features/mute-suggestion.ts
export class MuteSuggestion {
   private observer: MutationObserver | null = null;

   start(): void {
      // 实现功能
   }

   stop(): void {
      if (this.observer) {
         this.observer.disconnect();
      }
   }
}

export const muteSuggestion = new MuteSuggestion();
```

**注册功能：**

```typescript
// src/index.tsx
import { muteSuggestion } from './features/mute-suggestion';

// 在 init() 中：
if (settings.muteSuggestionEnabled) {
   muteSuggestion.start();
}
```

**添加设置：**

```typescript
// src/core/settings-manager.ts
export interface TwitterNinjaSettings {
   // ... 现有设置
   muteSuggestionEnabled: boolean;
}

const DEFAULT_SETTINGS = {
   // ... 现有默认值
   muteSuggestionEnabled: true,
};
```

**添加 UI 控制：**

```tsx
// src/ui/settings-panel.tsx
<Toggle
   label="Enable mute suggestions"
   checked={settings.muteSuggestionEnabled}
   onChange={(v) => updateSetting('muteSuggestionEnabled', v)}
/>
```

### 2. 调试技巧

**控制台日志：**

所有模块使用统一前缀：
```typescript
console.log('[Twitter Ninja] Feature started');
console.error('[Twitter Ninja] Error:', error);
```

**Chrome DevTools：**

1. 打开 DevTools (F12)
2. Sources 标签 → webpack:// → 找到源文件
3. 设置断点调试
4. Console 标签查看日志

**MutationObserver 调试：**

```typescript
this.observer = new MutationObserver((mutations) => {
   console.log('[Debug] DOM mutations:', mutations.length);
   this.scanPage();
});
```

**API 请求调试：**

1. Network 标签
2. 过滤：`api.x.com` 或 `x.com/i/api`
3. 查看请求/响应
4. 复制为 cURL 或 Fetch

### 3. 测试 API 集成

**测试账号准备：**

- 需要 2 个测试账号
- 账号 A block 账号 B
- 用账号 B 测试 auto-block

**测试 AI 评估：**

```bash
# 启动 Ollama
ollama serve

# 拉取模型
ollama pull llama3.2

# 测试 API
curl http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.2",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

**在脚本中测试：**

1. 打开设置面板
2. 启用 AI 功能
3. 设置正确的 endpoint 和 model
4. 浏览 timeline，观察控制台

## 常见问题

### 1. 脚本不生效

**检查清单：**
- [ ] Tampermonkey 已启用
- [ ] 脚本已启用（Tampermonkey 图标应显示"1"）
- [ ] 匹配规则正确（`x.com` 或 `twitter.com`）
- [ ] 控制台无错误
- [ ] 刷新页面

### 2. 热重载不工作

**解决方法：**
- 检查开发服务器是否运行
- 检查端口 12301 是否被占用
- 卸载并重新安装 proxy script
- 检查 Tampermonkey 设置 → 允许访问 `127.0.0.1`

### 3. API 请求失败

**可能原因：**
- 未登录 X/Twitter
- CSRF token 过期（刷新页面）
- Rate limit（等待或增加 requestDelay）
- GraphQL query ID 变化（需要更新代码）

**调试步骤：**
```typescript
console.log('CSRF Token:', this.csrfToken);
console.log('Auth Token:', this.authToken ? 'Present' : 'Missing');
```

### 4. TypeScript 编译错误

**常见错误：**

```
Cannot find module 'react'
→ npm install

Property 'xxx' does not exist on type 'yyy'
→ 检查类型定义，更新 interface

Type 'string' is not assignable to type 'number'
→ 修复类型不匹配
```

## 性能分析

### 1. 渲染性能

**使用 Chrome Performance 面板：**

1. 打开 DevTools → Performance
2. 点击 Record
3. 滚动 timeline
4. 停止录制
5. 查看火焰图，找到瓶颈

**优化重点：**
- MutationObserver 回调时间
- DOM 操作频率
- 重排/重绘次数

### 2. 内存泄漏检查

**使用 Memory 面板：**

1. 拍摄初始 Heap Snapshot
2. 使用功能（如打开/关闭 drawer 多次）
3. 拍摄第二个 Snapshot
4. 对比，查看 Detached DOM 节点

**常见泄漏源：**
- 事件监听器未移除
- WeakSet/WeakMap 使用不当
- 闭包持有大对象引用

### 3. 网络请求监控

```typescript
class PerformanceMonitor {
   private requestCount = 0;
   private requestTimes: number[] = [];

   logRequest(duration: number): void {
      this.requestCount++;
      this.requestTimes.push(duration);
      
      if (this.requestCount % 10 === 0) {
         const avg = this.requestTimes.reduce((a, b) => a + b) / this.requestTimes.length;
         console.log(`[Perf] ${this.requestCount} requests, avg ${avg.toFixed(2)}ms`);
      }
   }
}
```

## 代码规范

### 命名约定

- **文件名**：kebab-case (`auto-block.ts`)
- **类名**：PascalCase (`AutoBlock`)
- **变量/函数**：camelCase (`getUserId`)
- **常量**：UPPER_SNAKE_CASE (`DEFAULT_SETTINGS`)
- **接口**：PascalCase (`TwitterNinjaSettings`)

### 注释规范

```typescript
/**
 * 类或函数的描述
 * 
 * @param userId 参数说明
 * @returns 返回值说明
 */
export class Example {
   // 单行注释用于简短说明
   private cache = new Map();

   /**
    * 方法的详细说明
    */
   async doSomething(userId: string): Promise<void> {
      // 实现
   }
}
```

### 错误处理

**统一模式：**

```typescript
async function riskyOperation(): Promise<Result | null> {
   try {
      const result = await someAPI();
      return result;
   } catch (error) {
      console.error('[Twitter Ninja] Operation failed:', error);
      return null; // 返回安全默认值
   }
}
```

**不要：**
- 吞掉错误不记录
- 抛出未捕获的异常（会中断脚本）
- 使用 `any` 类型忽略错误

## Git 工作流

### 分支策略

```
main          → 稳定版本
  ↓
develop       → 开发版本
  ↓
feature/xxx   → 功能分支
```

### Commit 规范

```
feat: 添加 AI 评估功能
fix: 修复 drawer 关闭后无法重新打开
refactor: 重构 API 客户端代码
docs: 更新开发文档
style: 格式化代码
perf: 优化 MutationObserver 性能
test: 添加单元测试
chore: 更新依赖版本
```

## 发布流程

### 1. 准备发布

```bash
# 更新版本号
# 编辑 webpack.partial.ts 中的 version

# 更新 CHANGELOG
# 记录新功能、修复、变更

# 构建生产版本
npm run build:twitter-ninja
```

### 2. 测试

- [ ] 安装 dist 版本到干净浏览器
- [ ] 测试所有核心功能
- [ ] 检查控制台无错误
- [ ] 验证设置保存/恢复

### 3. 发布

**GitHub Release：**

1. 创建 Git tag：`git tag v0.1.0`
2. 推送 tag：`git push origin v0.1.0`
3. 创建 GitHub Release
4. 上传 `dist/main.user.js`

**Greasy Fork：**

1. 登录 greasyfork.org
2. 上传新版本
3. 填写更新日志

## 调试工具和技巧

### 1. Twitter API 分析

**抓取 GraphQL Query ID：**

```bash
# 在 Chrome DevTools Console 执行
(() => {
   const original = window.fetch;
   window.fetch = function(...args) {
      const url = args[0];
      if (url.includes('/graphql/')) {
         console.log('GraphQL:', url);
      }
      return original.apply(this, args);
   };
})();
```

### 2. DOM 结构分析

**找到正确的选择器：**

```javascript
// 在 Console 执行
document.querySelectorAll('[data-testid]').forEach(el => {
   console.log(el.getAttribute('data-testid'), el);
});
```

### 3. React DevTools

虽然是注入的脚本，但可以尝试：

1. 安装 React DevTools 扩展
2. 查看 Twitter 的 React 组件树
3. 理解数据流和状态管理

## 相关资源

### 文档

- [Tampermonkey API](https://www.tampermonkey.net/documentation.php)
- [Twitter Internal API](https://github.com/fa0311/TwitterInternalAPIDocument)
- [Webpack 文档](https://webpack.js.org/)
- [TypeScript 手册](https://www.typescriptlang.org/docs/)

### 工具

- [Greasy Fork](https://greasyfork.org/) - 脚本分发平台
- [Ollama](https://ollama.ai/) - 本地 LLM
- [Postman](https://www.postman.com/) - API 测试

### 社区

- [r/userscripts](https://reddit.com/r/userscripts)
- [Tampermonkey 论坛](https://www.tampermonkey.net/forum.php)

---

**有问题？** 提 Issue 或查看 ARCHITECTURE.md 了解更多技术细节。
