# 🥷 Twitter Ninja

Advanced X/Twitter enhancement userscript with AI-powered features for a better browsing experience.

**Greasy Fork:** [Release, eight-language listings and optional sponsorship setup](docs/publication.md). The interface follows the X page or browser language: English, 简体中文, 日本語, 한국어, español, français, Deutsch and português brasileiro.

## ✨ Features

### Core Features

- **🚫 Auto-Block**: Automatically block users who have blocked you
- **👁️ Follow Status Display**: Show follow relationship badges next to usernames
   - Mutual, Following, Follows You, Blocked, Blocks You
- **📝 Signature Display**: Show user bio/description below their name in timeline
- **🗂️ Drawer View**: Open tweets in a side drawer instead of navigating away
- **🔓 Hidden Content Toggle**: Button to reveal blocked/hidden comments

### 🤖 AI-Powered Features

- **AI User Evaluation**: Use local LLM to analyze user behavior
- **Smart Auto-Block**: Automatically block toxic/spam accounts based on AI analysis
- **Configurable Threshold**: Set confidence level for auto-block decisions
- **Local Processing**: All AI analysis runs on your machine via local API

## 📦 Installation

### Prerequisites

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/)
2. (Optional) For AI features: Install a local LLM like [Ollama](https://ollama.ai/)

### Install Script

#### Development Mode

```bash
# From monorepo root
npm run start:twitter-ninja

# Install proxy script from:
# http://127.0.0.1:12301/main.proxy.user.js
```

#### Production Build

```bash
NODE_ENV=production npm run build:twitter-ninja

# Install from: projects/twitter-ninja/dist/main.user.js
```

## ⚙️ Configuration

Click the 🥷 button in the bottom-left corner to open settings.

### Auto-Block Settings

- **Enable auto-block**: Turn on automatic blocking feature
- **Block mutual blockers**: Automatically block users who blocked you

### AI Settings

- **AI Endpoint**: Local LLM API endpoint (default: `http://127.0.0.1:11434/v1/chat/completions`)
- **AI Model**: Model name (e.g., `llama3.2`, `mistral`, `qwen2.5`)
- **Auto-evaluate**: Enable AI-based auto-blocking
- **Block Threshold**: Confidence level (0-100%) required for auto-block

### UI Settings

- **Show follow status**: Display relationship badges
- **Show signatures**: Display user bios in timeline
- **Show hidden content**: Add button to reveal blocked comments
- **Drawer position**: Left or right side

### Advanced

- **Request delay**: Time between API calls (avoid rate limiting)

## 🤖 Setting Up Local AI

### Using Ollama

```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull a model
ollama pull llama3.2

# Start Ollama server (runs on port 11434 by default)
ollama serve
```

### Using LM Studio

1. Download [LM Studio](https://lmstudio.ai/)
2. Load a model (e.g., Llama 3.2)
3. Start local server
4. Use endpoint: `http://127.0.0.1:1234/v1/chat/completions`

### Using Custom OpenAI-Compatible API

Any OpenAI-compatible API endpoint works:
- Local: vLLM, text-generation-webui, koboldcpp
- Remote: OpenRouter, Together AI, etc.

## 🔒 Privacy & Safety

- **No data collection**: All processing happens in your browser
- **Local AI**: AI evaluation runs on your machine (if enabled)
- **Rate limiting**: Built-in delays to avoid triggering X's anti-spam
- **Manual control**: All features can be toggled on/off

## ⚠️ Risk Mitigation

To avoid triggering X's detection:

1. **Don't spam**: Keep request delays at 1000ms or higher
2. **Be selective**: Don't auto-block too aggressively
3. **Monitor behavior**: Check if actions work before scaling up
4. **Use AI wisely**: Set high confidence thresholds (75%+)

## 🏗️ Architecture

```
index.tsx                       # 入口：装配各服务与 React 根节点
style.less                      # 全局样式（徽章 / 签名 / 提示）
core/                           # 纯逻辑，不碰 React
│   ├── x-auth.ts               # csrf / twid / 请求头
│   ├── x-graphql.ts            # queryID 采集 + GraphQL 通道
│   ├── tweet-parser.ts         # TweetDetail 解析（含评论 module 与游标）
│   └── theme.ts                # 深浅色判定
services/
│   ├── api.service.ts          # TweetDetail / UserByScreenName / 拉黑
│   ├── settings.service.ts     # reaxel_Settings + settingsManager
│   └── ai-evaluator.service.ts # 本地 LLM 评分
features/
│   ├── drawer/                 # 抽屉：reaxel.tsx + index.tsx + style.less
│   ├── follow-badge/           # 关注关系徽章
│   ├── signature/              # 简介展示
│   ├── hidden-content/         # 隐藏内容展开
│   └── auto-block/             # 自动回拉黑
Components/
│   └── SettingsPanel/          # 设置面板
```

## 🚀 Development

### Project Structure

This is part of a monorepo containing multiple userscripts.

### Build System

- **Webpack**: Bundles TypeScript + React
- **Hot Reload**: Dev server with live updates
- **Proxy Script**: Tampermonkey proxy for development

### Adding Features

1. 在 `features/<name>/` 新建模块，导出 `initXxx()` 与 `stopXxx()`
2. 设置和抽屉使用 `core/store.ts`，React 组件通过 `useStore()` 订阅快照。
3. 在 `index.tsx` 的 `syncFeatures()` 中挂载与停用
4. 在 `services/settings.service.ts` 增加字段，并在设置面板补一行开关

## 💰 Monetization Possibilities

### Freemium Model

- **Free tier**: Basic UI enhancements (follow status, drawer view)
- **Pro tier ($2-5/month)**: AI features, cloud sync, advanced auto-block

### Implementation Options

1. **Browser Extension**: Convert to Chrome/Firefox extension for easier payments
2. **Cloud Backend**: Shared block lists, sync across devices
3. **API Access**: Premium users get higher rate limits
4. **Custom AI Models**: Fine-tuned models for better detection

### Challenges

- Userscripts are hard to monetize (easy to copy)
- Need backend for payments (Stripe, Paddle)
- Chrome Web Store allows subscriptions
- Conversion from userscript to extension loses some users

## 🤝 Contributing

Contributions welcome! This is a personal project but PRs are accepted.

## 📄 License

MIT License - See LICENSE file

## ⚡ Roadmap

### v0.2 (Next)

- [ ] GraphQL response interception for better data
- [ ] User bio caching via API
- [ ] Thread view in drawer
- [ ] Export/import block lists

### v0.3 (Future)

- [ ] Cloud sync for settings
- [ ] Shared community block lists
- [ ] Browser extension version
- [ ] Mobile support (Kiwi Browser)

### v1.0 (Stable)

- [ ] Full AI evaluation pipeline
- [ ] Multi-account support
- [ ] Custom AI prompts
- [ ] Analytics dashboard

## ⚠️ Disclaimer

This is an unofficial userscript. Use at your own risk. Twitter/X may update their site and break functionality. Auto-blocking features could potentially violate Terms of Service - use responsibly.

## 🐛 Known Issues

- User ID extraction needs improvement (currently using usernames)
- X can change its markup or GraphQL responses and break drawer rendering.
- Signature display needs GraphQL interception for bio data
- Rate limiting needs more sophisticated tracking

## 📞 Support

- Create an issue on GitHub
- Check existing issues for solutions
- Read the technical evaluation doc for architecture details

---

**Made with 🥷 for better X/Twitter browsing**
