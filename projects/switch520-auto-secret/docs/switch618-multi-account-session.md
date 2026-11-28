# switch618 多账号 Session：技术依据与产品方案

> 调研日期：2026-10-14（已登录点击下载补全）  
> 范围：`www.switch618.com` / `like.switch618.com` / `down.switch618.com`  
> 核验账号：顶栏昵称 `u4577259054928167`，权限「普通用户」，`body.logged-in`，赞助余额 `0.00`  
> 状态：**方案文档，尚未实现**  
> 产品约束（本次修订）：**不自动切号重试**；额度不足时只在被拦截页给切号组件 + 提示；**交付不能要求用户去改 userscript 扩展设置**

---

## 1. 结论先看

| 目标 | 结论 | 依据 |
| --- | --- | --- |
| 有额度时点「下载(主链/备用)」会发生什么 | **已核** | 不是 302。`download.php` 返回 200 HTML，**第一行 JS** `window.location='https://like.switch618.com/{id}.html'`（主链）或 `https://down.switch618.com/{id}.html`（备用）。落地页是**另一套 WordPress**，公开网盘链接，**不带 www 登录态** |
| 无额度/赞助页原文 | **仍未打出** | 额度按 **未下过的资源** 计：已解锁 post 再进 `download.php` 仍会成功跳 like，不能当失败样本。2026-10-15 补测两篇从未打开过的 PC 新游（141714、141712）真实导航仍成功。此号服务端目前没拦住第二份新资源。识别仍用「有无 like/down 的 `window.location`」 |
| 请求级切号（这次下载用号 B，页面仍是号 A） | **可行，且应作为唯一主路径** | Tampermonkey **5.6.6239+** `GM.xmlHttpRequest({ cookie, anonymous: true })` 只武装这一次请求，不改浏览器 Cookie 罐。本站额度闸门只在 www 的 `download.php`，成功后 like/down 落地页可裸开 |
| 无感读写 HttpOnly Cookie / 整页换号 | **页面 JS 做不到；GM.cookie 默认也做不到** | `wordpress_logged_in_*` 是 HttpOnly。`document.cookie` 看不到。`GM.cookie` 列 HttpOnly 要 TM Beta，或稳定版 **Config Mode = Advanced → Security → Allow scripts to access cookies = All**。**违反「用户不操作扩展」约束，产品不做这条** |
| sessionStorage / localStorage | **与登录无关，可无感读写，但没用** | www 与 like 上两者皆空。登录不走 Web Storage。Storage 还是 **origin 隔离**（www ≠ like ≠ down） |
| 保险库（同时持有多套 session） | **可行，且不改扩展设置** | 拦截主题登录表单，用 `GM.xmlHttpRequest`（`anonymous: false`）代发 `login.php`，从 **`responseHeaders` 的 `Set-Cookie`** 采集。登出走站点 `/wp-login.php?action=logout`，不必 `GM.cookie.delete` |
| 右上角「整站换成号 B」 | **能做，但要写 HttpOnly Cookie，依赖扩展设置** | 不做 P0。P0 只在下载拦截层 / 失败页切号 |
| 额度用尽自动切号重试 | **按需求取消** | 失败页只展示提示 + 账号选择器，用户手动点选后再打一次 `download.php` |
| iframe 登录态「没继承」 | **已复现，根因是子域 + host-only Cookie，不是 TM 坏了** | 同源 iframe（www 文章）Cookie 与 parent 完全一致、已登录。`download.php` 在 iframe 里执行 JS 后 iframe **自己跳到 like.**，parent 立刻 `Blocked a frame ... cross-origin`。like/down **没有** www 的 `logged-in` |

**推荐交付（不要求用户碰扩展）：**

1. 账号保险库：引导重新登录一次，脚本拦截 `login.php` 采集 `Set-Cookie`。  
2. 拦截 `a.down[href*="erphpdown/download.php"]`（主链 `route=like`、备用 `route=down`），`preventDefault`，用所选账号 Cookie 请求级打 `download.php`。  
3. 成功：解析 `window.location = like.|down.switch618.com/...`，在脚本弹层或新标签打开落地页（现有二维码/网盘逻辑可在 `*.switch618.com` 上跑）。  
4. 失败：不跳充值、不自动换号；在当前页盖一层「这个号没额度 / 未登录」+ 账号切换组件。

---

## 2. 已核实的有额度链路

### 2.1 文章页按钮（www）

已登录 `/141538.html`（鬼泣 4）正文 `.erphpdown-cart` 与侧栏 `.widget-erphpdown` 各一对：

```html
<a href="https://www.switch618.com/wp-content/plugins/erphpdown/download.php?postid=141538&route=like"
   target="_blank" class="down">下载(主链)</a>
<a href="https://www.switch618.com/wp-content/plugins/erphpdown/download.php?postid=141538&route=down"
   target="_blank" class="down">下载(备用)</a>
```

- 点击形态：`target="_blank"` **文档导航**，不是 XHR，也不是 layui iframe。  
- 现有 `OpenInModal` 里 `innerText === ' 立即下载'` 对这页是空操作。  
- 文章页本身 **没有 iframe**。`sessionStorage` / `localStorage` 皆空。  
- `document.cookie`（可见）：`zh_choose`、`_ga*`、访问过 `/user` 后有 `PHPSESSID`。**没有** `wordpress_logged_in_*`。

拦截选择器：

```css
.erphpdown-box a.down[href*="erphpdown/download.php"],
.widget-erphpdown a.down[href*="erphpdown/download.php"]
```

### 2.2 `download.php`（闸门，仍在 www）

已登录 `GET download.php?postid=141538&route=like`（`credentials: include` 与真实 `location.href` 导航结果一致）：

| 项 | 值 |
| --- | --- |
| HTTP | **200**，无 302（`redirected: false`） |
| `Content-Type` | `text/html;character=utf-8;charset=UTF-8` |
| 缓存 | 插件页；与 WP Rocket 首页静态缓存无关 |
| HTML 第一行 | `<script>window.location='https://like.switch618.com/104649.html';</script>` |
| 其后整页 | Modown「文件下载」，`body.logged-in`，顶栏仍是 `u4577259054928167` |
| `.erphpdown-msg` | 「下载地址1」+ `a.link`「立即下载」→ 相对地址 `download.php?postid=…&route=like&key=1&index=` |
| 页脚脚本 | `new Clipboard(".erphpdown-down-btn")`（提取码复制；本页主路径已被 JS 跳走，用户通常看不到） |

**浏览器真实点击**不会停留在「文件下载」页：解析到第一行 script 立刻离开。`fetch()` 能看到整页 HTML，是因为 `fetch` 不执行 JS。

备用链同一 post：

```
route=like → window.location='https://like.switch618.com/104649.html'
route=down → window.location='https://down.switch618.com/104649.html'
```

同一 `{id}`（这里是 `104649`），两套资源站。`postid`（www 文章）≠ 落地页 post id（子域文章）。

未登录打 `download.php`（此前已核）：nginx 上表现为 **500** 的 `wp_die`，「友情提示 / 请先登录」。这是身份失败，不是额度失败。

### 2.3 落地页（like. / down.）

真实导航后到达 `https://like.switch618.com/104649.html`（主链）或 `https://down.switch618.com/{id}.html`（备用）。

like 落地页实锤：

- 另一套 Modown/WordPress（`postid-104649`），**没有** `body.logged-in`，没有 `li.nav-login.yes`。  
- `document.cookie` 只剩 `_ga*`，**没有** `PHPSESSID`、没有 www 登录 Cookie。  
- 隐藏 `#sign-in` 是 **like 自己的登录框**（`user_login` / `password` / `user_captcha`），不是文章密码保护。  
- 正文结构：夸克（常见「SWITCH待更新」）+ 度盘「点我」+ 提取码。图源走 `down.switch618.com/wp-content/uploads/…`。  
- 页脚文案自称非商业、无充值 VIP；与 www `/user?action=vip` 的赞助页并存。  
- **知道 URL 即可打开**（本次直接地址栏进入也看到网盘区）。额度闸门在 www `download.php`，不在落地页。

含义：请求级切号 **只需要把号 B 的 Cookie 带到这一次 `download.php`**。成功后把解析出的 like/down URL 打开即可，不必把页面身份切成 B，也不必给 like/down 写 Cookie。

### 2.4 点击消耗：按「未下过的资源」计，不是按 URL 次数

用户纠正：同一个已解锁资源再点下载 **不会** 出赞助页；换成 **还没下过的** 才会。这与 erphpdown「已购买/已下载资源不受每日次数限制」一致。10-14 首页那 4 个 Switch 帖（141538 / 140618 / 141540 / 141541）以及同帖的 `route=down`，都可能是该号已经解锁过的，**不能**用来证明「站点没执行每天 1 次」。

10-15 补测（同一普通用户，**从未被本调研打开过的 PC 新游**）：

| 次序 | 方式 | post | 标题 | 结果 |
| --- | --- | --- | --- | --- |
| 1 | 真实文档导航 | 141714 | 九州仙侠录 | 成功，落到 like `/104821.html` |
| 2 | 真实文档导航 | 141712 | 虚无之塔 | 成功，落到 like `/104819.html` |

文章页 `a.down` **没有** onclick / jQuery 点击监听，价格文案是「免费」，`target=_blank` 直达 `download.php`。赞助页如果存在，只可能是 `download.php` 自己的失败 HTML，不是文章上的 layer。

结论：

- **已解锁资源再进 = 成功跳 like/down**（用户说的对）。  
- **此号**对两篇全新资源仍然成功，服务端此刻没把第二份新资源拦成赞助页。可能是后台「普通用户每天免费下载个数」为 0/未启用、阈值大于 1、或该号有豁免。`/user?action=vip` 仍无「今日剩余次数」。  
- **赞助页原文仍缺。** 需要一个确认没下过、且服务端会拒绝的号/资源再抓一次。

识别不要赌某一句文案，用结构：

1. **成功（主路径）：** HTML 出现 `window.location='https://like.switch618.com/` 或 `https://down.switch618.com/`。  
2. **未登录：** `wp-die-message` 含「请先登录」，或 HTTP 500 + `<title>友情提示</title>`。  
3. **额度/权限失败（待补原文）：** 没有 like/down 跳转；可能 `wp_die`、可能仍是 Modown 壳 + 赞助/升级 CTA（`.erphpdown-vip`、`/user?action=vip`）。插件 changelog（erphpdown v9.3 起）有「普通用户每天免费资源下载个数限制」；常见中文是「下载次数不足 / 今日下载次数」。实现时关键词表可配置，**第一次在用户机器上打到失败页时把 `wp-die-message` / `.article-content` 打日志补进表**。

失败页产品行为：不要拦着去跳充值；在这页（或拦截层）放切号组件 + 「当前账号无法下载，换一个已保存的账号」提示。

---

## 3. 请求级切号：技术依据、限制、为何可以不改扩展

### 3.1 浏览器同一 origin 只有一套 Cookie 罐

Chrome 配置里 `https://www.switch618.com` 同时只能有一份 `wordpress_logged_in_*`。页面级 JS、iframe、新标签 **共享** 这一罐。所以：

- 不能「两个 iframe 各登一个号」——后登录的覆盖前者。  
- 「整页换成号 B」= 改这一罐再 `location.reload()`。  
- 「这一次下载用号 B、顶栏仍是号 A」= **不要改罐**，只让这一次 HTTP 带 B 的 Cookie。

### 3.2 主路径：`GM.xmlHttpRequest` 的 `cookie` + `anonymous: true`

官方文档（Tampermonkey `GM_xmlhttpRequest`）：

- 请求由 **扩展后台** 发出，不受页面 CORS 限制（www 去打 like. 的 `fetch` 会失败，GM_xhr 可以）。  
- **v5.6.6239+** 增加正式字段 `cookie`：合并进发出的 Cookie 集合，**同名替换**（此前追加导致旧值仍生效，已修）。  
- `anonymous: true`：不带当前页罐子，且强制 fetch 模式。  
- `headers.Cookie` 在 TM 里仍是禁止头，不要用。

本站正确写法：

```ts
GM.xmlHttpRequest({
	method: 'GET',
	url: href, // download.php?postid=&route=like|down
	anonymous: true,
	cookie: serializeAccountCookies(accountB),
	onload(res) {
		const loc = res.responseText.match(/window\.location\s*=\s*['"]([^'"]+)/)?.[1];
		if (loc) openLikeOrDown(loc);
		else showSwitchPanel(res.responseText); // 失败页：提示 + 切号，不自动重试
	},
});
```

这就是「请求级切号可行」的全部硬依据：

1. 闸门 URL 在 www，身份只看请求里的 WordPress 登录 Cookie。  
2. TM 后台 XHR 可以带**任意** Cookie 字符串，不写回页面罐。  
3. 成功响应是内嵌 JS 跳转，脚本解析 URL 后自己打开 like/down。落地页本次验证为公开，不需要号 B 的 Cookie。  
4. 用户 Tampermonkey 默认就能 `GM.xmlHttpRequest`（本项目已计划 `@grant`）；**不必**打开 Advanced / 允许脚本访问全部 Cookie。

`@connect`：把 `www.switch618.com`、`like.switch618.com`、`down.switch618.com` 写进脚本头。TM/脚本猫对已声明 host **不会再弹一次「允许此域」**。这是脚本元数据，不是用户去扩展设置页操作。

当前 `webpack.partial.ts` 的 `@grant` 仍只有 `GM.registerMenuCommand` / `GM.getValue` / `GM.setValue`。实现时加 `GM.xmlHttpRequest`，**不要**为了 P0 去加 `GM.cookie`（避免有人以为必须开 HttpOnly 权限）。

### 3.3 保险库怎么在「不改扩展」前提下拿到 HttpOnly Cookie

| 做法 | 能否无感 | 要不要用户操作扩展 | 结论 |
| --- | --- | --- | --- |
| `document.cookie` | 能读非 HttpOnly | 否 | **读不到登录态**，禁止当快照 |
| `GM.cookie.list/set` | 扩展 API，可读写 HttpOnly | **要**。官方仍写 HttpOnly「目前仅 BETA」；稳定版需 Advanced + Allow cookies = All。Safari 即使开了也列不出 HttpOnly（WebExtension `cookies.getAll` 限制） | **产品禁止依赖** |
| 拦截登录，`GM.xmlHttpRequest` 看 `responseHeaders` 的 `Set-Cookie` | 登录这一下要用户填验证码/扫码（站点操作，不是扩展操作） | 否（Chrome TM 常见能看到 Set-Cookie） | **P0 采集路径** |
| 用户已登录、从未被脚本拦过登录 | 无法从罐里抄出 HttpOnly | 若用 GM.cookie 则要改设置 | UX：**「保存此账号请再登录一次」** |

登录真实接口（此前已核，主题 Modown）：

```
POST https://www.switch618.com/wp-content/themes/modown/action/login.php
body: log, pwd, cpt, action=mobantu_login
成功：纯文本 "1"，前端 location.reload()
验证码：.../modown/action/captcha2.php
另有微信扫码
```

采集流程：

1. 钩 `#sign-in` / `.signinsubmit-loader`（like 子域也有同构表单，**不要**当成 www 登录态）。只拦 `www.switch618.com`。  
2. `GM.xmlHttpRequest({ method:'POST', url: login.php, anonymous: false, data: ... })`。`anonymous: false` 让 Set-Cookie **同时写入浏览器罐**，reload 后顶栏就是这个号。  
3. 解析 `responseHeaders` 里全部 `set-cookie`，至少要有 `wordpress_logged_in_`。没有则提示「当前环境无法保存登录 Cookie，请用 Chrome + Tampermonkey 5.6+」，**不要**叫用户去改 Security。  
4. `GM.setValue` 只存 Cookie 快照 + 用户名，**不存密码**。  
5. 加号：先点站点「退出」（带 `_wpnonce` 的 `wp-login.php?action=logout`）清罐，再登录下一号并采集。

已知风险：

- Firefox TM 有过 `responseHeaders` 里多个 `set-cookie` 被拼坏的 bug（[TM #2320](https://github.com/Tampermonkey/tampermonkey/issues/2320)）。主目标按 Chrome TM。  
- 微信扫码登录若完全不走 `login.php`，拦不到 Set-Cookie。扫码成功后若没有 `wordpress_logged_in` 快照，只能提示改用账密，或（非默认）等以后做 GM.cookie 增强。  
- 已登录用户第一次用脚本：**必须再登一次**才能入库。这是「不改扩展」的代价，写进 UI，不要静默存一份没有 `wordpress_logged_in` 的废快照。

### 3.4 sessionStorage / localStorage / Cookie 无感操作清单

| 存储 | 谁能读 | 本站用途 | 切号要不要动 |
| --- | --- | --- | --- |
| `document.cookie` 非 HttpOnly | 页面 JS / 脚本，无 grant | `zh_choose`、GA、`PHPSESSID`（可见） | 登录身份 **不在这里**。请求级切号不必改 |
| HttpOnly `wordpress_logged_in_*` | 仅 HTTP；页面 JS 永不可见 | **真正的登录态** | 请求级：放进 GM_xhr `cookie` 字符串。页面级换罐：必须 GM.cookie（不做） |
| `PHPSESSID` | 有时非 HttpOnly | PHP session，非 WP 用户身份 | 快照可带上；切换身份以 wordpress_logged_in 为准 |
| `server_name_session` | 多为 HttpOnly | nginx 粘滞，**不是**登录 | 快照可带；出问题再试「只带 wordpress_*」 |
| `sessionStorage` | 页面 JS，**按 origin + 顶层浏览上下文** | www / like 均为空 | 切号不用动。iframe 同源共享，跨 origin 不共享 |
| `localStorage` | 页面 JS，按 origin | 空 | 同上。保险库 **禁止** 写入，避免页面脚本/XSS 读到 token |
| `GM.setValue` | 仅扩展存储 | 保险库 | 唯一允许持久化 Cookie 的地方 |

「无感」定义：用户不用打开 `chrome://extensions`、不用改 TM Dashboard 的 Config/Security。站点内点保存/登录/退出可以。

做不到无感的：把已经存在于浏览器罐里的 HttpOnly Cookie **抄出来**（没有 GM.cookie 设置时）；Safari 上即使 GM.cookie 也抄不出来。

### 3.5 其它 userscript 扩展（主流）

产品默认按 **Chrome Tampermonkey 5.6.6239+** 交付。下列能力决定「同一套代码在别的管理器上会不会 silently 坏掉」。

| 管理器 | 请求级带指定 Cookie | 采集 Set-Cookie | 读写 HttpOnly（GM.cookie） | 要用户操作扩展？ | 本功能 |
| --- | --- | --- | --- | --- | --- |
| **Tampermonkey** Chrome/Edge | `cookie` + `anonymous`（5.6.6239+） | 后台 XHR 的 `responseHeaders` 通常含 Set-Cookie | 有 API；HttpOnly 默认关，要 Advanced/All 或 Beta | HttpOnly 列表：**要**。主路径：**不要** | **唯一承诺环境** |
| **脚本猫 ScriptCat** | 有 `cookie`；文档写明 `anonymous: true` **且**带 `cookie` 时 **只发你给的串**（比 TM 更干净） | 有 GM_xhr；Firefox 文档写 cookie 功能不全 | 有，且宣称支持 HttpOnly；**必须 `@connect` + 用户授权该 host** | 未声明 `@connect` 时会弹授权 | 把 `@connect` 写全后，请求级路径可兼容；不要走 GM.cookie |
| **Violentmonkey** | **没有** TM 那种 `cookie` 字段；但 **允许 `headers.Cookie`** | `anonymous: true` 时忽略响应 Cookie（2.12.5+）；历史 bug 曾把 Set-Cookie 写回罐 | **有** `GM_cookie`，但 HttpOnly 要 **脚本选项 + 扩展全局** 都打开 | HttpOnly：**要改扩展** | 可用 `headers.Cookie` 做请求级（实现时 feature detect）。不要承诺 GM.cookie |
| **Greasemonkey 4** | 老 GM 允许自定义 Cookie 头；GM4 后台 origin 是 `moz-extension://`，默认不带页面 Cookie；`withCredentials` 才去抓目标域 Cookie | 不把 Set-Cookie 暴露给脚本 | **无 GM.cookie** | — | **不支持** 本功能 |
| **FireMonkey** | 后台发 XHR；Cookie 跟容器/隐私模式隔离；可用 header 覆盖 | 响应 Cookie 交给 Firefox | 无对等 GM.cookie | — | **不支持** 作为交付目标 |
| **Stay / Userscripts（Safari）** | 有 GM.xmlHttpRequest，无完整 cookie 字段文档 | Safari 扩展拿不到 HttpOnly | TM Safari：开了 All 也列不出 HttpOnly（[TM #2252](https://github.com/Tampermonkey/tampermonkey/issues/2252)） | — | **不支持** |

实现时 `GM.info.scriptHandler` + 探测 `cookie` 字段 / `headers.Cookie`：TM 与脚本猫走 `cookie`+`anonymous`；VM 走 `headers.Cookie`+`anonymous`。其它 handler 直接 UI 说明「请用 Tampermonkey」。**不要**在 README 写「请到 TM 设置里打开 Allow cookies」。

---

## 4. iframe 与 parent 登录态（本站实锤 + 与 gamer520 的差别）

用户担心的「iframe 的 cookie 没正确继承 parent」在本站 **能复现，但机制和 gamer520 不完全一样**。

### 4.1 本次实验（parent = `https://www.switch618.com/141538.html`，已登录）

| iframe `src` | parent 能否读 iframe | iframe 登录态 |
| --- | --- | --- |
| `https://www.switch618.com/141538.html`（同源文章） | 能 | `logged-in`，昵称相同，`document.cookie` 与 parent **逐字相同**（`zh_choose`、`_ga*`、`PHPSESSID`） |
| `download.php?postid=141538&route=like` | **不能**。`Blocked a frame with origin "https://www.switch618.com" from accessing a cross-origin frame` | 同源文档执行完第一行 JS 后，iframe **自己变成** `like.switch618.com` |
| `https://like.switch618.com/104649.html` | 不能（跨 origin） | like 顶层已核：未登录，无 www Cookie |

结论拆开写：

1. **同源 iframe 会继承 parent 的 Cookie 罐**（含 HttpOnly，虽然 JS 看不见）。OpenInModal 把 www 文章塞进 iframe 时，顶栏登录态是对的。  
2. **不能继承的是「跨子域」**。WordPress 登录 Cookie 默认 **host-only**（Set-Cookie 不带 `Domain=`，只发给 `www.switch618.com`）。`like.` / `down.` / `sy.` 是不同 origin。顶层打开 like. 也是未登录——**不是 iframe 独有 bug**。  
3. **iframe 把问题放大：** `download.php` 用 JS `window.location = like.…` 导航的是 **iframe 自己**，不是 top。parent 脚本立刻丢掉 DOM 访问；弹层里的转换逻辑若还假设 iframe 仍是 www，会静默失败。  
4. **SameSite 第三方策略在这里不是主因。** www 与 like 是同一 eTLD+1（`switch618.com`），算 same-site。gamer520 那次是 `switch520.com` iframe 套 `gamers520.com`（**跨站**），`SameSite=Lax` 的 `wp-postpass_*` 在第三方上下文被丢弃。详见仓库 `docs/GAMER520-IFRAME-COOKIE-ISOLATION.md`。  
5. 现有 `index.tsx`：在 iframe 里把所有 `a` 改成 `target=_blank`。所以用户在弹层里点「下载(主链)」会 **新标签**打开 `download.php`，反而躲过「iframe 跳到 like.」。多账号拦截若在 iframe 里 `location.href = download.php`，会把弹层跳进跨域，是回归。  
6. `sessionStorage`：同源 iframe 与 parent 共享；like iframe 是另一 origin，空的，互不影响。

### 4.2 产品上怎么处理 iframe

- 拦截下载必须在 **捕获阶段** 对 iframe 内 `a.down` 也生效（脚本 `@match *://*.switch618.com/*`，文章 iframe 会再跑一份）。  
- 不要让 iframe `location` 去 `download.php`。一律 GM_xhr → 解析 like/down URL → `postMessage` 给 top 打开（新标签或换 modal 的 `src`）。  
- 切号（请求级）不改罐，已打开的文章 iframe **不会**突然变成另一个用户。若将来做页面级换罐，必须先关 modal 再刷新（旧文档这点仍对）。  
- like/down 落地页再跑一遍脚本时，不要把 like 的 `#sign-in` 当成 www 登录去采集。  
- 二维码/网盘转换：对 like/down 文档跑即可（`@match` 已覆盖）。不要从 www parent 去读跨域 iframe DOM。

### 4.3 子域地图

| Host | 角色 | 登录罐 |
| --- | --- | --- |
| `www.switch618.com` | 列表、文章、`/user`、`/login`、**额度闸门 `download.php`** | WordPress 登录在这里 |
| `like.switch618.com` | 主链落地、网盘链接 | 独立 WP，通常未登录；有自己的 `#sign-in` |
| `down.switch618.com` | 备用链落地 + 上传图床 | 独立 origin |
| `sy.switch618.com` | 手游 | 独立 origin |

GM_xhr 与 `@connect` / `@match` 三处都要覆盖 like 与 down。

---

## 5. 产品行为（已按本次需求改）

### 5.1 明确不做

- 额度不足自动换下一个号重试。  
- 拦充值页强行改跳转。失败页可以留着站点自己的赞助链接，我们只在上面叠切号 UI。  
- 要求用户改 Tampermonkey Security / 装 Beta / 开「允许脚本访问全部 Cookie」。  
- 用 GM.cookie 做 P0 全局换罐。  
- 存密码、打码、扫码中继养号。  
- 拿 `download.php` 批量探所有号的额度。  
- 把 Cookie 快照写进 `localStorage` / git。

### 5.2 账号保险库

`GM.setValue('switch618::accounts', …)`：

```ts
type Switch618Account = {
	id: string;
	username: string;
	savedAt: number;
	cookies: Array<{
		name: string;
		value: string;
		domain?: string;
		path?: string;
		secure?: boolean;
		httpOnly?: boolean;
		sameSite?: string;
		expirationDate?: number;
	}>;
	quota?: {
		date: string;      // 东八区 YYYY-MM-DD
		used: number;      // 本脚本观察到的成功次数（有 like/down 跳转）
		exhausted: boolean; // 用户手动切号时见到失败页
	};
};
```

Cookie 只存在 TM 存储。过期：WP 登录 Cookie 常见 14 天；失败页若变「请先登录」则标记失效，提示再登录采集。

### 5.3 下载拦截

```
点击 a.down[href*="download.php"]（capture + preventDefault，含 iframe 与侧栏）
  → 用「当前选中账号」的 Cookie 打该 href（无选中则 anonymous:false 用页面罐）
  → 有 like./down. 的 window.location：记 used++，打开落地页
  → 请先登录：标记该快照失效，展示切号组件
  → 其它（无跳转）：当作额度/权限失败，展示提示 + 切号组件
       用户另选一个号 → 再打一次（仅一次，不循环）
```

切号组件文案方向：「当前账号无法下载（未登录或次数用尽）。选择已保存的其它账号再试。不会自动换号。」

成功落地：优先脚本弹层加载 like/down URL（注意跨 origin：用 iframe `src=` 整页，不要 parent 去读 DOM）；或 `GM.openInTab`。弹层内 like 页由**那一层的脚本实例**跑二维码/网盘。

### 5.4 和现有脚本

| 模块 | 关系 |
| --- | --- |
| `OpenInModal` | www 列表点卡片 → iframe 仍是 www 文章，登录继承。下载拦截后 **不要**在 iframe 内跳 `download.php`。`innerText === ' 立即下载'` 必须改绑 `a.down[href*="erphpdown/download.php"]` |
| `index.tsx` iframe `a.target=_blank` | 保留作兜底；我们的 preventDefault 应先于它 |
| `download-jump.service.ts` | 未注册，且是 gamer520 跨站 iframe + `wp-postpass`。本功能新建 `services/switch618-accounts.service.ts` |
| `@match *://*.switch618.com/*` | 已覆盖 like/down；实现时再加 `@connect` 与 `@grant GM.xmlHttpRequest` |
| gamer520 iframe 文档 | 跨**站** SameSite 问题，不要套到 switch618 跨**子域**上；两套都要在实现注释里写清 |

---

## 6. 风险

1. **额度误耗：** 任何真实 `download.php` 都可能记账。不自动连打；本地 `exhausted` 仅作 UI 提示。  
2. **站点当日未执行 1 次上限：** 失败页选择器可能以后才校准。成功识别已硬核（JS 跳 like/down）。  
3. **微信登录拦不到 Set-Cookie：** 账密路径才保证入库。  
4. **Firefox / Safari：** 不作为承诺环境。  
5. **多标签：** 请求级不改罐，比整页换号安全。  
6. **ToS：** 按「用户自己的多个 session」做，不提供批量注册。  
7. **like/down 若改为要登录才能看盘：** 请求级仍能过闸门，但落地页会变成 like 自己的登录态；那时再评估是否只开新标签（顶层 like 仍没有 www Cookie）。不要幻想 iframe 会带上 www 的 `wordpress_logged_in`。

---

## 7. 建议实现阶段

**P0 — 能保存号、能按号下载、失败可手动切**

- 拦截 www 登录，采集 `Set-Cookie`，`GM.setValue` 保险库  
- 菜单：保存当前（若快照里没有 `wordpress_logged_in` 则引导再登录）、删除  
- 拦截主链/备用，GM_xhr + `anonymous` + `cookie`  
- 成功打开 like/down；失败层：提示 + 账号列表（点选后再请求一次）  
- iframe：postMessage 出 top，禁止 iframe 内导航 `download.php`

**P1 — 补失败原文、修 OpenInModal 选择器、`@connect`**

- 用户一旦打到失败页，把 HTML 片段补进 `DOM-finder/switch618.com/`  
- 去掉「立即下载」死选择器

**P2 — 可选增强（仍不改扩展设置）**

- Violentmonkey `headers.Cookie` 分支  
- 文章按钮 split-button（主按钮用当前选中号）  
- **不要**做自动 failover

**不做（除非以后明确接受「请用户改 TM 设置」）：**

- 右上角整页 `GM.cookie` 换罐  
- 依赖 HttpOnly `list()` 保存「已经登录、未再走登录表单」的号

---

## 8. 核对清单

| 项 | 状态 | 结果 |
| --- | --- | --- |
| 登录后按钮 | **已核** | `a.down` `target=_blank`，主链 `route=like`，备用 `route=down` |
| 有额度 `download.php` | **已核** | 200 + 第一行 JS 跳 like. 或 down.；其后「文件下载」壳仍 logged-in |
| 主链落地 | **已核** | `like.switch618.com/{id}.html`，独立 WP，未登录，网盘+提取码 |
| 备用落地 | **已核** | `down.switch618.com/{id}.html`（fetch 见 JS 跳转；未再整页打开） |
| 无额度/赞助页原文 | **未打出** | 已解锁资源会成功，不能当样本。10-15 两篇全新 PC 帖仍成功跳 like。等确认会被拒的号再补 HTML |
| `/user` 剩余次数 | **没有** | 赞助 0.00 / 普通用户 |
| `document.cookie` | **已核** | 无 `wordpress_logged_in_*` |
| sessionStorage / localStorage | **已核** | www、like 皆空 |
| 同源 iframe | **已核** | Cookie 与登录态与 parent 一致 |
| download.php 放进 iframe | **已核** | 执行 JS 后变 like. 跨域，parent 读不到 |
| like 顶层 Cookie | **已核** | 无 www 登录罐 |
| HttpOnly 名字 | **未在 CDP 列出**（API 禁用）；实现时从登录 `Set-Cookie` 学名 |

---

## 9. 调研方法

- 内置浏览器已登录：`/141538.html`、`/user?action=vip`、真实导航 `download.php`、like 落地页、同源/跨子域 iframe 实验。未用 `browser_tabs list`（Cursor forum #172347 会死锁）。  
- `fetch` 同源可拉 `download.php`；www → like 的 `fetch` CORS 失败，与「必须用 GM_xhr 打开落地页」一致。  
- 扩展能力：Tampermonkey 官方 `GM_xmlhttpRequest` / `GM_cookie` 文档与 changelog 5.6.6239 `cookie` 字段；脚本猫 API 文档（`anonymous`+`cookie` 只发指定串）；Violentmonkey Privileged APIs（`headers.Cookie`、GM_cookie 双开关）；Greasemonkey #2826；Safari TM #2252；本仓库 gamer520 iframe 复盘。

未授权前不写功能代码。P0 不再依赖点下载扣额度，也不再依赖用户改扩展。
