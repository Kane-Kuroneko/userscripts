# Twitter Ninja 上架手册

1. **本地验证**：从仓库根目录运行 `npm install`、`npm ci --prefix projects/twitter-ninja`。Git Bash 中运行 `export NODE_ENV=production`、`npm run build:twitter-ninja`、`npx --no-install tsx projects/twitter-ninja/release/prepare.ts`。有 Google Chrome 时运行 `npx --no-install tsx projects/twitter-ninja/release/smoke.ts` 验证八语。安装包为 `projects/twitter-ninja/dist/publication/twitter-ninja.user.js`；勿上传开发代理。
2. **发布标签**：仓库需公开可读，Actions 需有权限写入 Release 和 `twitter-ninja-dist`。将审核过的改动合入默认分支，再从该提交创建并推送 `twitter-ninja/v0.1.0`（`git tag twitter-ninja/v0.1.0`、`git push origin twitter-ninja/v0.1.0`）。裸版本标签留给 Switch520。脚本版本取自标签；本地默认使用项目版本。首次暂不设 webhook。
3. **首发导入**：发布成功后，登录 Greasy Fork，通过「从 URL 导入」填写 `https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/twitter-ninja-dist/twitter-ninja.user.js`，默认语言选 English。这个固定地址在首次发布后生效；不用仓库全局 `latest` 或带版本号的 asset。流水线同时建立版本化 Release，不抢占仓库的 latest。
4. **绑定八语说明**：在脚本同步设置中选择自动同步。默认 additional info 选 Markdown，绑定 `https://raw.githubusercontent.com/Kane-Kuroneko/userscripts/twitter-ninja-dist/info.en.md`。通过「添加本地化的同步附加信息」分别绑定同一目录的 `info.zh-CN.md`、`info.ja.md`、`info.ko.md`、`info.es.md`、`info.fr.md`、`info.de.md`、`info.pt-BR.md`。标题和短简介随脚本头更新，长说明需要这八个绑定。切换站点语言检查结果。
5. **即时同步（可选）**：从 [Greasy Fork Webhook 设置](https://greasyfork.org/en/users/webhook-info) 取得 GitHub webhook 地址和签名密钥，分别存为 Actions secrets `TWITTER_NINJA_GF_WEBHOOK_URL` 和 `TWITTER_NINJA_GF_WEBHOOK_SECRET`。两项均缺省时沿用站点轮询；只填一项会报错。无需再注册重复的 GitHub webhook。发布后签名发送 push 事件，并要求站点返回非空更新列表且没有失败项。
6. **后续版本**：递增三段式版本后推送新标签。若 webhook 失败，检查脚本/详情页绑定，再重跑失败作业；同版本只接受相同制品。首次发布后应从站点实际安装，核对版本，并在未开启 AI、未自动拉黑的状态下检查抽屉。

## 自愿赞助

可信收款产品核实后，将公开 HTTPS 赞助页填写到 Actions **variable** `TWITTER_NINJA_CONTRIBUTION_URL`。下一次构建会写入 `@contributionURL`；留空时无赞助入口。赞助页可独立更换渠道，脚本不弹窗、不收集付款信息、不锁定功能。建议写明「Twitter Ninja 免费使用；自愿支持个人维护，不解锁功能，无需代付或返利」。支付与税务性质取决于实际交易。见 [收款评估](sponsorship.md)。

## 语言和隐私

脚本优先匹配 X 页面语言，再匹配浏览器偏好，最后回退英语。`pt` 匹配巴西葡语，`zh` 匹配简体中文。`i18n/catalog.ts` 同时供运行时、元数据与详情页使用。用户内容、模型输出及平台原始错误不强制翻译。隔离测试不代表所有实际 X 页面均已验收。

抽屉和关系信息使用当前 X 会话；自动拉黑与 AI 默认关闭。启用 AI 会向所配模型发送资料和帖子文本；主动选择 Grok 会将帖子文本带给 X/Grok。

参考：[元数据](https://greasyfork.org/en/help/meta-keys)、[代码规则](https://greasyfork.org/en/help/code-rules)、[Webhook 实现](https://github.com/JasonBarnabe/greasyfork/blob/master/app/controllers/concerns/webhooks.rb)。
