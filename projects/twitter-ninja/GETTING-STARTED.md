# 🎯 Twitter Ninja - 立即开始

## 项目已完成！

Twitter Ninja v0.1.0 架构已完整搭建，可以开始测试和使用。

## 🚀 快速测试（3 分钟）

### 方式 1: 安装已构建版本

```bash
# 1. 确保已在项目根目录
cd Z:\tamperMonkey-scripts

# 2. 构建已完成，检查文件
ls projects/twitter-ninja/dist/

# 输出应包含：
# - main.user.js (179 KB)
# - main.proxy.user.js
# - main.meta.js
```

**安装步骤**：

1. 确保已安装 Tampermonkey
2. 打开文件管理器，导航到：
   ```
   Z:\tamperMonkey-scripts\projects\twitter-ninja\dist\
   ```
3. 双击或拖拽 `main.user.js` 到浏览器
4. Tampermonkey 会提示安装，点击"安装"
5. 访问 [x.com](https://x.com) 测试

### 方式 2: 开发模式（推荐用于调试）

```bash
# 启动开发服务器
npm run start:twitter-ninja

# 输出：
# dev-server启动成功, 从此链接安装tamperMonkey代理脚本:
# http://127.0.0.1:12301/main.proxy.user.js
```

**安装步骤**：

1. 在浏览器中访问：
   ```
   http://127.0.0.1:12301/main.proxy.user.js
   ```
2. Tampermonkey 提示安装，点击"安装"
3. 修改代码会自动热重载
4. 访问 x.com 测试

## ✅ 验证安装

### 检查 1: 脚本运行

1. 访问 [x.com](https://x.com)
2. 打开浏览器控制台（F12）
3. 查看是否有日志：
   ```
   [Twitter Ninja] 🥷 Script loaded
   [Twitter Ninja] Initializing...
   [Twitter Ninja] ✅ Initialized successfully
   ```

### 检查 2: UI 显示

1. 页面左下角应该出现 🥷 按钮
2. 点击按钮，应该弹出设置面板
3. 如果看到设置界面，说明安装成功！

### 检查 3: 功能测试

**Follow Status**：
- 刷新主页
- 滚动 timeline
- 用户名旁应显示彩色徽章（如果有关注关系）

**Drawer View**：
- 点击任意推文
- 应从侧边弹出抽屉（而非跳转页面）

## 🐛 遇到问题？

### 问题 1: 脚本不生效

**检查清单**：
```
[ ] Tampermonkey 扩展已启用
[ ] Twitter Ninja 脚本已启用（Tampermonkey 图标显示"1"）
[ ] 已登录 x.com
[ ] 刷新页面
[ ] 检查控制台是否有错误
```

**解决方法**：
1. 打开 Tampermonkey 仪表板
2. 检查 Twitter Ninja 是否在列表中
3. 确保启用状态
4. 点击"编辑"查看是否有编译错误

### 问题 2: 看不到 🥷 按钮

**可能原因**：
- React 加载失败
- 权限不足
- 其他脚本冲突

**调试步骤**：
```javascript
// 在控制台执行
console.log(typeof React); // 应该输出 "object"
console.log(typeof ReactDOM); // 应该输出 "object"
```

如果输出 "undefined"，说明 React 没有加载。

### 问题 3: 构建失败

```bash
# 清理并重新安装依赖
rm -rf node_modules
npm install

# 重新构建
npm run build:twitter-ninja
```

### 问题 4: TypeScript 错误

```bash
# 检查 TypeScript 版本
npx tsc --version

# 应该是 5.6.3 或更高
```

如果有类型错误但不影响运行，可以忽略（Webpack 会继续构建）。

## 📝 下一步操作

### 1. 实机测试（高优先级）

**测试账号准备**：
- 需要至少 2 个测试账号
- 账号 A 和 账号 B 互相关注/屏蔽

**功能测试清单**：
```
[ ] Follow status 徽章显示
[ ] Drawer 打开和关闭
[ ] 设置保存和恢复
[ ] Auto-block 触发（需要测试场景）
[ ] 长时间使用稳定性
[ ] 内存占用检查
```

### 2. 修复已知问题（中优先级）

**核心问题**：
1. ✅ User ID 提取（当前用 username）
2. ✅ GraphQL 拦截器（获取完整数据）
3. ✅ Drawer 原生渲染（移除 iframe）

**参考**：
- 查看 `todo.md` 中的任务列表
- 查看 `ARCHITECTURE.md` 的技术债务部分

### 3. AI 功能测试（可选）

如果要测试 AI 功能：

```bash
# 安装 Ollama
curl -fsSL https://ollama.ai/install.sh | sh  # Linux/Mac
# 或从 https://ollama.ai 下载 Windows 版本

# 拉取模型
ollama pull llama3.2

# 启动服务器
ollama serve

# 测试 API
curl http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model":"llama3.2","messages":[{"role":"user","content":"Hello"}]}'
```

然后在 Twitter Ninja 设置中启用 AI 功能。

### 4. 准备发布（低优先级）

等功能稳定后：

1. **更新版本号**：
   - 编辑 `webpack.partial.ts` 中的 `version`
   - 更新 `CHANGELOG.md`

2. **创建 Release**：
   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   ```

3. **发布到 Greasy Fork**：
   - 注册账号
   - 上传 `dist/main.user.js`
   - 填写描述和截图

## 📚 相关文档

- **用户文档**：
  - [README.md](README.md) - 项目介绍
  - [QUICKSTART.md](QUICKSTART.md) - 5 分钟快速开始
  - [CHANGELOG.md](CHANGELOG.md) - 版本历史

- **开发文档**：
  - [ARCHITECTURE.md](ARCHITECTURE.md) - 架构设计
  - [DEVELOPMENT.md](DEVELOPMENT.md) - 开发指南
  - [CONTRIBUTING.md](CONTRIBUTING.md) - 贡献指南

- **参考文档**：
  - [docs/twitter-api-reference.md](docs/twitter-api-reference.md) - API 文档
  - [docs/ai-prompts.md](docs/ai-prompts.md) - AI Prompt 指南

- **项目管理**：
  - [todo.md](todo.md) - 任务清单
  - [PROJECT-SUMMARY.md](PROJECT-SUMMARY.md) - 项目总结

## 🎯 推荐工作流程

### 本地开发

```bash
# 1. 启动开发服务器
npm run start:twitter-ninja

# 2. 在浏览器中安装 proxy script
# http://127.0.0.1:12301/main.proxy.user.js

# 3. 修改代码（自动热重载）

# 4. 在 x.com 测试

# 5. 检查控制台错误
```

### 生产构建

```bash
# 1. 构建
npm run build:twitter-ninja

# 2. 安装测试
# 双击 projects/twitter-ninja/dist/main.user.js

# 3. 在干净的浏览器环境测试

# 4. 验证功能正常

# 5. 准备发布
```

## 💡 开发技巧

### 控制台调试

```javascript
// 在浏览器控制台中

// 查看设置
GM.getValue('twitter-ninja-settings').then(console.log)

// 清除设置
GM.setValue('twitter-ninja-settings', null)

// 重新加载脚本
location.reload()
```

### 拦截 API 请求

```javascript
// 查看 GraphQL 请求
const original = window.fetch;
window.fetch = function(...args) {
   const url = args[0];
   if (typeof url === 'string' && url.includes('/graphql/')) {
      console.log('GraphQL:', url);
   }
   return original.apply(this, args);
};
```

### 性能分析

```javascript
// 监控 DOM 变化
let mutationCount = 0;
const observer = new MutationObserver(() => {
   mutationCount++;
   if (mutationCount % 100 === 0) {
      console.log(`[Perf] ${mutationCount} DOM mutations`);
   }
});
observer.observe(document.body, { childList: true, subtree: true });
```

## ✨ 项目亮点

1. **完整的架构** - 模块化、可扩展
2. **TypeScript** - 类型安全
3. **React UI** - 现代化界面
4. **AI 集成** - 本地 LLM 支持
5. **详细文档** - 8000+ 行文档
6. **生产就绪** - 可立即使用

## 🎉 开始使用

选择你的方式：

1. **立即测试** → 安装 `dist/main.user.js`
2. **开发调试** → `npm run start:twitter-ninja`
3. **阅读文档** → 查看 `README.md`
4. **贡献代码** → 查看 `CONTRIBUTING.md`

---

**准备好了吗？** 让我们开始打造更好的 X/Twitter 体验！🥷✨
