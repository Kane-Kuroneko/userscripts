# 🚀 Twitter Ninja - 快速开始

5 分钟内完成安装和配置。

## 步骤 1: 安装 Tampermonkey

选择你的浏览器：

- **Chrome**: [Chrome Web Store](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
- **Firefox**: [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tampermonkey/)
- **Edge**: [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd)
- **Safari**: [Safari Extensions](https://apps.apple.com/app/tampermonkey/id1482490089)

## 步骤 2: 安装 Twitter Ninja

### 方式 A: 安装已构建版本（推荐）

1. 下载最新版本：[releases 页面](https://github.com/yourusername/twitter-ninja/releases)
2. 点击 `main.user.js` 文件
3. Tampermonkey 会自动提示安装
4. 点击"安装"

### 方式 B: 从源码构建

```bash
# 克隆仓库
git clone https://github.com/yourusername/tamperMonkey-scripts.git
cd tamperMonkey-scripts

# 安装依赖
npm install

# 构建
npm run build:twitter-ninja

# 安装 dist/main.user.js
```

### 方式 C: 开发模式

```bash
# 启动开发服务器
npm run start:twitter-ninja

# 在浏览器中访问并安装：
# http://127.0.0.1:12301/main.proxy.user.js
```

## 步骤 3: 验证安装

1. 访问 [x.com](https://x.com)
2. 检查右下角是否出现 🥷 按钮
3. 点击按钮打开设置面板
4. 如果看到设置界面，说明安装成功！

## 步骤 4: 基础配置

### 启用核心功能

点击 🥷 按钮，在设置面板中：

✅ **必选**：
- [x] Show follow status badges
- [x] Show user signatures

⚠️ **谨慎使用**：
- [ ] Enable auto-block（需要理解其工作原理）

### 建议配置

- **Request delay**: 保持 1000ms（避免触发速率限制）
- **Drawer position**: 根据个人喜好选择左/右

## 步骤 5: 测试功能

### 测试 Follow Status 显示

1. 刷新 x.com 主页
2. 滚动 timeline
3. 应该看到用户名旁边有彩色徽章：
   - 🟢 Mutual（互关）
   - 🔵 Following（你关注的）
   - 🟣 Follows You（关注你的）

### 测试 Drawer View

1. 点击任意推文
2. 应该从右侧（或左侧）弹出抽屉
3. 点击关闭按钮或遮罩层关闭

### 测试设置保存

1. 修改任意设置
2. 刷新页面
3. 检查设置是否保持

## 可选：设置 AI 功能

如果你想使用 AI 评估功能：

### 方式 A: Ollama（推荐）

```bash
# 安装 Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# 拉取模型
ollama pull llama3.2

# 启动服务器（默认端口 11434）
ollama serve
```

### 方式 B: LM Studio

1. 下载 [LM Studio](https://lmstudio.ai/)
2. 下载模型（推荐 Llama 3.2 或 Mistral 7B）
3. 启动本地服务器
4. 记下端点地址（通常是 `http://127.0.0.1:1234/v1/chat/completions`）

### 配置 AI 设置

在 Twitter Ninja 设置中：

1. ✅ Enable AI evaluation
2. 设置 AI Endpoint: `http://127.0.0.1:11434/v1/chat/completions`
3. 设置 AI Model: `llama3.2`
4. （可选）✅ Auto-block based on AI evaluation
5. 调整 Block threshold: 建议 75-85%

### 测试 AI 功能

```bash
# 测试 Ollama 是否工作
curl http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.2",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

如果返回 JSON 响应，说明配置成功！

## 常见问题

### Q: 脚本没有生效？

**检查清单**：
- [ ] Tampermonkey 扩展已启用
- [ ] Twitter Ninja 脚本已启用（Tampermonkey 图标显示"1"）
- [ ] 已刷新 x.com 页面
- [ ] 检查浏览器控制台是否有错误（F12）

### Q: 看不到 🥷 按钮？

1. 打开浏览器控制台（F12）
2. 查看是否有错误信息
3. 检查 Tampermonkey 仪表板，确认脚本运行
4. 尝试重新安装脚本

### Q: Follow status 不显示？

1. 确保已登录 X/Twitter
2. 检查设置中"Show follow status"已启用
3. 刷新页面
4. 滚动 timeline 触发加载

### Q: AI 评估失败？

1. 确认 Ollama/LM Studio 正在运行
2. 测试 API 端点（见上方 curl 命令）
3. 检查端口是否正确（11434 或 1234）
4. 查看控制台错误信息

### Q: 自动 block 太激进？

1. 提高 Block threshold（例如 85-95%）
2. 关闭"Auto-block based on AI evaluation"
3. 仅启用"Block users who blocked you"
4. 在设置中查看 Block List

### Q: 影响性能？

1. 关闭不需要的功能
2. 增加 Request delay（例如 2000ms）
3. 关闭 AI 自动评估
4. 检查是否有其他脚本冲突

## 卸载

### 完全卸载

1. 打开 Tampermonkey 仪表板
2. 找到"Twitter Ninja"
3. 点击删除图标
4. 确认删除

### 保留设置

设置存储在浏览器中，卸载脚本不会清除。如需清除：

1. 在设置面板中点击"Reset All Settings"
2. 或通过 Tampermonkey 仪表板 → 存储 → 删除 `twitter-ninja-settings`

## 下一步

- 📖 阅读 [完整文档](README.md)
- 🏗️ 查看 [架构设计](ARCHITECTURE.md)
- 💻 参与 [开发](DEVELOPMENT.md)
- 🐛 [报告问题](https://github.com/yourusername/twitter-ninja/issues)

## 获取帮助

- **GitHub Issues**: 技术问题和 bug 报告
- **Discussions**: 功能建议和讨论
- **文档**: 查看 `docs/` 目录

---

**享受更好的 X/Twitter 体验！** 🥷✨
