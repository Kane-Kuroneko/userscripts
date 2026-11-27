# Twitter Ninja - 安装指南

## ✅ 推荐方式：直接安装构建版本

### 步骤 1: 安装 Tampermonkey

访问对应浏览器的扩展商店安装 Tampermonkey：
- **Chrome**: https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo
- **Firefox**: https://addons.mozilla.org/firefox/addon/tampermonkey/
- **Edge**: https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd

### 步骤 2: 安装 Twitter Ninja

**已构建的文件位置**：
```
Z:\tamperMonkey-scripts\projects\twitter-ninja\dist\main.user.js
```

**安装方法**：

**方式 A: 拖拽安装**
1. 打开文件管理器
2. 导航到 `Z:\tamperMonkey-scripts\projects\twitter-ninja\dist\`
3. 将 `main.user.js` 拖拽到浏览器窗口
4. Tampermonkey 会弹出安装提示
5. 点击"安装"

**方式 B: 双击安装**
1. 双击 `main.user.js` 文件
2. 浏览器会自动打开并显示安装页面
3. 点击"安装"

**方式 C: 手动复制**
1. 用文本编辑器打开 `main.user.js`
2. 复制全部内容（Ctrl+A, Ctrl+C）
3. 打开 Tampermonkey 仪表板
4. 点击"+"创建新脚本
5. 粘贴内容（Ctrl+V）
6. 保存（Ctrl+S）

### 步骤 3: 验证安装

1. 访问 https://x.com
2. 确保已登录账号
3. 检查页面左下角是否出现 🥷 按钮
4. 点击按钮应该弹出设置面板

**如果看到设置面板，说明安装成功！** ✅

### 步骤 4: 基础配置

点击 🥷 按钮，推荐配置：

**启用功能**：
- ✅ Show follow status badges
- ✅ Show hidden content button
- ⚠️ Enable auto-block（谨慎使用，建议先了解功能）

**保持默认**：
- Request delay: 1000ms（避免速率限制）
- Drawer position: right（或根据喜好选择 left）

---

## 🐛 故障排查

### 问题 1: 看不到 🥷 按钮

**检查清单**：
```
[ ] Tampermonkey 扩展已启用
[ ] Twitter Ninja 脚本已启用
[ ] 已登录 x.com
[ ] 刷新页面（F5 或 Ctrl+R）
```

**调试步骤**：

1. **检查脚本状态**：
   - 点击浏览器中的 Tampermonkey 图标
   - 应该显示 "Twitter Ninja" 和一个数字
   - 确保前面有绿点（启用状态）

2. **查看控制台日志**：
   - 按 F12 打开开发者工具
   - 切换到 Console 标签
   - 刷新页面
   - 应该看到：
     ```
     [Twitter Ninja] 🥷 Script loaded
     [Twitter Ninja] Initializing...
     [Twitter Ninja] ✅ Initialized successfully
     ```

3. **检查 React 加载**：
   - 在 Console 中输入：
     ```javascript
     console.log(typeof React, typeof ReactDOM)
     ```
   - 应该输出：`object object`
   - 如果是 `undefined`，说明 React 加载失败

**解决方法**：
- 重新安装脚本
- 检查网络连接（React 从 CDN 加载）
- 禁用可能冲突的其他脚本

### 问题 2: 功能不工作

**Follow Status 徽章不显示**：
- 确保已登录 x.com
- 在设置中启用 "Show follow status badges"
- 刷新页面并滚动 timeline
- 只有有关注关系的用户才会显示徽章

**Drawer 不打开**：
- 点击推文时检查控制台是否有错误
- 尝试点击不同的推文
- 检查是否有其他脚本拦截了点击事件

**Auto-block 不触发**：
- 确保在设置中启用了此功能
- 此功能需要检测到被屏蔽的用户才会触发
- 检查控制台是否有 rate limit 错误

### 问题 3: 控制台错误

**常见错误及解决**：

```
Failed to fetch
→ 网络问题或 API 请求失败
→ 检查是否登录、是否触发 rate limit

Cannot read property 'xxx' of undefined
→ DOM 结构变化或元素未找到
→ Twitter 可能更新了页面结构

429 Too Many Requests
→ 触发速率限制
→ 增加 Request delay 或等待一段时间
```

---

## 🔧 高级：从源码构建

如果你想修改代码或使用开发模式：

### 准备环境

```bash
# 确保在项目根目录
cd Z:\tamperMonkey-scripts

# 安装依赖（如果还没有）
npm install
```

### 构建生产版本

```bash
npm run build:twitter-ninja

# 输出：
# twitter-ninja打包完成,成果在dist目录下

# 安装生成的文件：
# projects/twitter-ninja/dist/main.user.js
```

### 开发模式（如果遇到问题）

开发服务器可能在某些环境下有问题。推荐使用构建版本 + 重新构建的方式：

1. 修改源代码
2. 运行 `npm run build:twitter-ninja`
3. 在 Tampermonkey 中点击脚本名称 → 编辑
4. 复制新构建的内容替换
5. 保存并刷新 x.com 测试

---

## ✅ 验证安装成功

### 测试清单

```
[ ] 访问 x.com，页面加载正常
[ ] 看到左下角 🥷 按钮
[ ] 点击按钮，设置面板正常打开
[ ] 修改设置，刷新后设置保持
[ ] Timeline 中用户名旁有徽章（如果有关注关系）
[ ] 点击推文，从侧边弹出抽屉
[ ] 控制台无严重错误
```

**全部通过说明安装成功！** 🎉

---

## 📝 使用建议

### 初次使用

1. **先熟悉基础功能**：
   - Follow status 显示
   - Drawer 推文查看
   
2. **谨慎使用自动功能**：
   - Auto-block 建议先关闭
   - 了解其工作原理后再启用
   - 设置较高的 request delay（1000ms+）

3. **定期检查设置**：
   - 点击 🥷 按钮查看设置
   - 根据需要调整功能开关

### AI 功能（可选）

如果想使用 AI 评估功能，需要额外设置：

**参考文档**：
- `QUICKSTART.md` - AI 设置指南
- `docs/ai-prompts.md` - AI prompt 说明

---

## 🆘 获取帮助

如果遇到问题：

1. **查看文档**：
   - `README.md` - 项目介绍
   - `QUICKSTART.md` - 快速开始
   - `GETTING-STARTED.md` - 详细指南

2. **检查已知问题**：
   - `PROJECT-SUMMARY.md` - 已知限制
   - `todo.md` - 待修复问题

3. **提交 Issue**：
   - 描述问题和重现步骤
   - 附上控制台错误截图
   - 说明浏览器版本和环境

---

## 📌 重要提示

1. **隐私和安全**：
   - 所有数据在本地处理
   - 不会上传任何信息到外部服务器
   - AI 评估（如果启用）在本地运行

2. **使用风险**：
   - 这是非官方工具，使用内部 API
   - Twitter/X 可能随时更新导致功能失效
   - 过度使用自动功能可能触发账号限制

3. **更新**：
   - 定期检查项目更新
   - Twitter/X 更新后可能需要重新构建

---

**准备好了？开始享受更好的 X/Twitter 体验！** 🥷✨
