# 贡献指南

感谢考虑为 Twitter Ninja 做贡献！

## 行为准则

- 尊重他人
- 保持专业和建设性
- 欢迎新手
- 鼓励学习和成长

## 如何贡献

### 报告 Bug

提交 Issue 时请包含：

1. **环境信息**
   - 浏览器和版本
   - Tampermonkey 版本
   - Twitter Ninja 版本
   - 操作系统

2. **重现步骤**
   - 详细的操作步骤
   - 预期行为
   - 实际行为

3. **截图或日志**
   - 控制台错误（F12）
   - 截图（如果适用）

**模板**：
```markdown
### Bug 描述
简要描述问题

### 重现步骤
1. 访问 x.com
2. 点击设置按钮
3. ...

### 预期行为
应该发生什么

### 实际行为
实际发生了什么

### 环境
- Browser: Chrome 120
- OS: Windows 11
- Version: 0.1.0

### 控制台错误
```
[Twitter Ninja] Error: ...
```
```

### 功能建议

提交功能请求时：

1. **问题陈述**: 你遇到了什么问题？
2. **建议方案**: 你希望如何解决？
3. **替代方案**: 还有其他方法吗？
4. **使用场景**: 什么情况下会用到？

### 提交 Pull Request

#### 准备工作

1. Fork 仓库
2. 创建功能分支：`git checkout -b feature/my-feature`
3. 安装依赖：`npm install`
4. 启动开发服务器：`npm run start:twitter-ninja`

#### 开发规范

**代码风格**：
- 使用 TypeScript
- 3 空格缩进（项目约定）
- 有意义的变量名
- 添加注释说明复杂逻辑

**Commit 规范**：
```
feat: 添加新功能
fix: 修复 bug
refactor: 重构代码
docs: 更新文档
style: 格式调整
test: 添加测试
chore: 构建/工具变更
```

**示例**：
```bash
git commit -m "feat: add mute suggestion feature"
git commit -m "fix: drawer not closing on overlay click"
git commit -m "docs: update API reference"
```

#### PR 检查清单

提交前确认：

- [ ] 代码遵循项目风格
- [ ] 添加了必要的注释
- [ ] 更新了相关文档
- [ ] 本地测试通过
- [ ] 没有引入新的 console.error
- [ ] PR 描述清晰

#### PR 模板

```markdown
## 变更类型
- [ ] Bug fix
- [ ] New feature
- [ ] Refactoring
- [ ] Documentation

## 变更描述
简要说明这个 PR 做了什么

## 相关 Issue
Closes #123

## 测试
- [ ] 本地测试通过
- [ ] 在 x.com 验证
- [ ] 检查控制台无错误

## 截图
（如果适用）
```

### 文档贡献

改进文档也是重要贡献：

- 修正错别字
- 改进说明
- 添加示例
- 翻译（TODO）

**文档位置**：
- `README.md`: 项目概述
- `ARCHITECTURE.md`: 技术架构
- `DEVELOPMENT.md`: 开发指南
- `docs/`: 详细文档

## 开发流程

### 1. 选择任务

查看 [Issues](https://github.com/yourusername/twitter-ninja/issues)：
- `good first issue`: 适合新手
- `help wanted`: 需要帮助
- `enhancement`: 功能增强

或查看 `todo.md` 中的任务列表。

### 2. 开发

```bash
# 创建分支
git checkout -b feature/my-feature

# 开发
npm run start:twitter-ninja
# 在 x.com 测试

# 提交
git add .
git commit -m "feat: add feature"
git push origin feature/my-feature
```

### 3. 测试

**必须测试**：
- 功能正常工作
- 不影响现有功能
- 控制台无错误
- 设置保存/恢复正常

**建议测试**：
- 多个浏览器
- 不同屏幕尺寸
- 边界情况

### 4. 提交 PR

1. 推送到你的 fork
2. 创建 Pull Request
3. 填写 PR 模板
4. 等待审查

### 5. 代码审查

维护者会审查你的 PR：
- 检查代码质量
- 测试功能
- 提出改进建议

根据反馈进行调整，直到合并。

## 项目结构

```
projects/twitter-ninja/
├── src/
│   ├── core/           # 核心逻辑
│   ├── features/       # 功能模块
│   ├── ui/             # UI 组件
│   └── types/          # 类型定义
├── docs/               # 文档
├── dist/               # 构建输出
└── webpack.partial.ts  # 配置
```

## 添加新功能

### 示例：添加"推文翻译"功能

**1. 创建功能模块**

```typescript
// src/features/tweet-translator.ts
export class TweetTranslator {
   start(): void {
      // 实现
   }

   stop(): void {
      // 清理
   }
}

export const tweetTranslator = new TweetTranslator();
```

**2. 添加设置**

```typescript
// src/core/settings-manager.ts
export interface TwitterNinjaSettings {
   // ...
   translateEnabled: boolean;
   translateTargetLang: string;
}
```

**3. 注册功能**

```typescript
// src/index.tsx
import { tweetTranslator } from './features/tweet-translator';

if (settings.translateEnabled) {
   tweetTranslator.start();
}
```

**4. 添加 UI**

```tsx
// src/ui/settings-panel.tsx
<Toggle
   label="Enable tweet translation"
   checked={settings.translateEnabled}
   onChange={(v) => updateSetting('translateEnabled', v)}
/>
```

**5. 测试**

```bash
npm run start:twitter-ninja
# 访问 x.com 测试
```

**6. 提交**

```bash
git add .
git commit -m "feat: add tweet translation feature"
git push
```

## 代码审查标准

### 必须满足

- ✅ 功能正常工作
- ✅ 无控制台错误
- ✅ 代码可读性好
- ✅ 遵循项目结构

### 建议满足

- ⭐ 添加了注释
- ⭐ 性能优化
- ⭐ 错误处理完善
- ⭐ 更新了文档

## 获取帮助

### 提问方式

- **GitHub Discussions**: 一般性问题
- **Issue Comments**: 特定问题讨论
- **PR Comments**: 代码相关问题

### 学习资源

- [TypeScript 文档](https://www.typescriptlang.org/docs/)
- [React 文档](https://react.dev/)
- [Tampermonkey API](https://www.tampermonkey.net/documentation.php)
- 项目的 `ARCHITECTURE.md`

## 认可贡献者

所有贡献者将被列入：
- README.md 的贡献者部分
- GitHub Contributors 页面
- Release Notes

感谢你的贡献！🎉

## 许可证

提交代码即表示同意以 MIT 许可证发布。

---

**有问题？** 随时在 Issues 中提问！
