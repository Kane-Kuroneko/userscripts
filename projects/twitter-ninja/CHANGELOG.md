# Changelog

All notable changes to Twitter Ninja will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- GraphQL response interception for better data extraction
- Complete user bio caching via API
- Thread view in drawer (recursive reply rendering)
- Export/import block lists
- Cloud sync for settings (requires backend)
- Shared community block lists

## [0.1.0] - 2026-11-27

### Added
- 🥷 Initial release of Twitter Ninja
- Core API client for X/Twitter GraphQL endpoints
- Settings management with GM storage
- AI evaluator with local LLM integration

### Features
- **Follow Status Display**: Show relationship badges (Mutual, Following, Blocks You, etc.)
- **Signature Display**: Show user bios in timeline (placeholder, needs API work)
- **Drawer View**: Open tweets in side panel instead of navigation
- **Auto-Block**: Automatically block users who blocked you
- **AI-Powered Auto-Block**: Use LLM to evaluate and block toxic users
- **Hidden Content Toggle**: Reveal blocked/hidden comments
- **Settings Panel**: React-based UI for configuration

### Technical
- TypeScript + React codebase
- Webpack build system with hot reload
- Modular architecture with feature isolation
- MutationObserver-based DOM monitoring
- Rate limiting and request queue
- Memory caching with TTL

### Known Issues
- User ID extraction uses usernames instead of numeric IDs
- Drawer uses iframe approach (should render natively)
- Signature display lacks data source (needs GraphQL interception)
- Rate limiter is simple fixed-delay (should be adaptive)
- No unit tests yet

### Security
- All processing happens locally in browser
- No data collection or external tracking
- AI evaluation runs on local LLM (optional)
- Settings stored in GM storage (private)

---

## Version History

- **0.1.0** (2026-11-27): Initial release with core features
- **0.2.0** (Planned): GraphQL interception, improved data extraction
- **0.3.0** (Planned): Cloud sync, community features
- **1.0.0** (Planned): Stable release, Chrome Extension version

---

[Unreleased]: https://github.com/yourusername/twitter-ninja/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/yourusername/twitter-ninja/releases/tag/v0.1.0
