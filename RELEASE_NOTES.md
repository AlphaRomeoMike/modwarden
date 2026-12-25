<!--
Release note writing rules:
1. Always add the newest release at the top of this file; do not delete older release notes.
2. Move previous releases down unchanged, then write the new release above them.
3. Use this exact release structure:
   - One H1 title: "# vX.Y.Z - Short English Summary".
   - English section first with "### Added", "### Improved", and "### Fixed".
   - Then a horizontal rule "---".
   - Chinese section second with "### 新增", "### 改进", and "### 修复".
4. Use numbered items under each group. Each item must be:
   - "1. **Short feature/fix title.** One concise paragraph explaining what changed and why it matters."
   - No one-line commit dumps, no raw changelog lists, no vague marketing copy.
   - Merge related commits into one readable item instead of listing every commit separately.
5. Keep the tone user-friendly and concrete:
   - Explain behavior, compatibility, UI impact, migration impact, or bug impact in plain language.
   - Be concise but specific; one item is usually 1-3 sentences.
   - Avoid internal-only implementation details unless they explain a user-visible change.
6. Add GitHub commit links at the end of every numbered item:
   - English: "Commit: [abc1234](...)." or "Commits: [abc1234](...), [def5678](...)."
   - Chinese: "提交：[abc1234](...)。" or "提交：[abc1234](...)、[def5678](...)。"
7. The English and Chinese versions should match in content and ordering, not be two different summaries.
-->

# v1.0.9 - Optional Human Check at Sign-up with Cloudflare Turnstile

### Added

1. **Optional human check at sign-up.** A Cloudflare Turnstile check can now guard the sign-up form. It is off until you store two keys, `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`, as Worker secrets, so existing servers behave as before. When it is on, the sign-up form shows the Turnstile box and the server confirms the answer with Cloudflare before it creates the account. If the check fails or Cloudflare cannot be reached, the sign-up is refused and the invite stays usable. The first (owner) account is not checked, and logins are never checked. While it is on, the sign-up page loads a script from `challenges.cloudflare.com`, and Cloudflare receives the visitor's IP address and browser signals. The README has the setup steps. Commit: [e3e511e](https://github.com/AlphaRomeoMike/modwarden/commit/e3e511e37c40210efe81e0ac90f38341963b612e).
2. **Sign-up settings listed in the Wrangler configs.** Both `wrangler.toml` and `wrangler.kv.toml` now end with a commented-out example that names the optional sign-up settings from v1.0.8 and the Turnstile site key. Nothing changes until you remove the `#` marks. Commit: [e3e511e](https://github.com/AlphaRomeoMike/modwarden/commit/e3e511e37c40210efe81e0ac90f38341963b612e).

---

### 新增

1. **可选的注册人机验证。** 现在可以用 Cloudflare Turnstile 验证来保护注册表单。在你把 `TURNSTILE_SITE_KEY` 和 `TURNSTILE_SECRET_KEY` 这两个密钥保存为 Worker 机密（secret）之前，此功能保持关闭，因此现有服务器的行为不变。开启后，注册表单会显示 Turnstile 验证框，服务端会先向 Cloudflare 确认验证结果，再创建账号。如果验证失败或无法连接 Cloudflare，注册会被拒绝，邀请码仍然可用。第一个（所有者）账号不受检查，登录从不受检查。开启期间，注册页面会从 `challenges.cloudflare.com` 加载脚本，Cloudflare 会收到访问者的 IP 地址和浏览器信号。设置步骤见 README。提交：[e3e511e](https://github.com/AlphaRomeoMike/modwarden/commit/e3e511e37c40210efe81e0ac90f38341963b612e)。
2. **Wrangler 配置中列出了注册相关设置。** `wrangler.toml` 和 `wrangler.kv.toml` 的末尾现在各有一段被注释掉的示例，列出 v1.0.8 的可选注册设置和 Turnstile 站点密钥。在你删除 `#` 之前，不会有任何变化。提交：[e3e511e](https://github.com/AlphaRomeoMike/modwarden/commit/e3e511e37c40210efe81e0ac90f38341963b612e)。

# v1.0.8 - Sign-up Checks for Temporary Emails and Automated Browsers

### Added

1. **Temporary email addresses can't register.** A new account is refused when its email domain is on a list of temporary-mail services bundled with the server, so no address is sent to another service. The first (owner) account is not checked, existing accounts can always log in, and a refused sign-up does not use up its invite. To accept a listed domain, set `DISPOSABLE_EMAIL_ALLOWLIST` under `[vars]` in the Wrangler config; to turn the check off, set `ALLOW_DISPOSABLE_EMAIL` to `1`. Deploy again after either change. Commit: [4c272c7](https://github.com/AlphaRomeoMike/modwarden/commit/4c272c760fd35c330bbdd0b15d55d4e826baa8c4).
2. **Automated sign-ups are refused.** Registration is refused for scripts and bots that identify themselves in their User-Agent, and for browsers driven by tools such as Selenium, Puppeteer or Playwright. This stops simple bots, not someone who hides the automation. Logins are never checked, the owner account is exempt, and nothing about the device is stored or sent anywhere. To turn the check off, for example for your own end-to-end tests, set `ALLOW_AUTOMATED_SIGNUP` to `1` under `[vars]` in the Wrangler config and deploy again. Commit: [4c272c7](https://github.com/AlphaRomeoMike/modwarden/commit/4c272c760fd35c330bbdd0b15d55d4e826baa8c4).

---

### 新增

1. **临时邮箱地址无法注册。** 如果邮箱域名在随服务端一起打包的临时邮箱服务列表中，新账号的注册会被拒绝，因此不会把任何地址发送给其他服务。第一个（所有者）账号不受检查，已有账号始终可以登录，被拒绝的注册也不会消耗邀请码。如需接受列表中的某个域名，请在 Wrangler 配置的 `[vars]` 下设置 `DISPOSABLE_EMAIL_ALLOWLIST`；如需关闭此检查，请将 `ALLOW_DISPOSABLE_EMAIL` 设置为 `1`。修改后需要重新部署。提交：[4c272c7](https://github.com/AlphaRomeoMike/modwarden/commit/4c272c760fd35c330bbdd0b15d55d4e826baa8c4)。
2. **拒绝自动化注册。** 对于在 User-Agent 中表明身份的脚本和机器人，以及由 Selenium、Puppeteer、Playwright 等工具驱动的浏览器，注册会被拒绝。这只能挡住简单的机器人，挡不住刻意隐藏自动化痕迹的人。登录从不受检查，所有者账号不受限制，设备的任何信息都不会被保存或发送到别处。如需关闭此检查（例如用于你自己的端到端测试），请在 Wrangler 配置的 `[vars]` 下将 `ALLOW_AUTOMATED_SIGNUP` 设置为 `1`，然后重新部署。提交：[4c272c7](https://github.com/AlphaRomeoMike/modwarden/commit/4c272c760fd35c330bbdd0b15d55d4e826baa8c4)。

# v1.0.7 - Server Error Logs in the Cloudflare Dashboard

### Added

1. **Server error logs.** Cloudflare now keeps server errors and the app's own messages for 7 days, next to the traces added in v1.0.6. Traces show where a slow request spends its time, and logs show what went wrong when one fails. Logs and traces share the same Cloudflare allowance. To turn logs off, set `enabled = false` under `[observability.logs]` in the Wrangler config and deploy again. Commit: [20841a8](https://github.com/AlphaRomeoMike/modwarden/commit/20841a8fce2aa16b572d80cfaedd8bf595b7f512).
2. **Per-request logs stay off for privacy.** Cloudflare can also log every request with its headers, which would store email addresses, device names and IP addresses. This is turned off, and a test now fails if it is ever turned on by mistake. Commit: [20841a8](https://github.com/AlphaRomeoMike/modwarden/commit/20841a8fce2aa16b572d80cfaedd8bf595b7f512).

---

### 新增

1. **服务端错误日志。** Cloudflare 现在会将服务端错误和应用自身的消息保留 7 天，与 v1.0.6 新增的追踪放在一起。追踪显示缓慢的请求把时间花在哪里，日志显示请求失败时出了什么问题。日志和追踪共用同一份 Cloudflare 用量额度。如需关闭日志，请在 Wrangler 配置的 `[observability.logs]` 下设置 `enabled = false`，然后重新部署。提交：[20841a8](https://github.com/AlphaRomeoMike/modwarden/commit/20841a8fce2aa16b572d80cfaedd8bf595b7f512)。
2. **出于隐私考虑，逐请求日志保持关闭。** Cloudflare 还可以记录每个请求及其请求头，这会保存邮箱地址、设备名称和 IP 地址。此功能已关闭，并新增了一项测试，如果误将其开启，测试会失败。提交：[20841a8](https://github.com/AlphaRomeoMike/modwarden/commit/20841a8fce2aa16b572d80cfaedd8bf595b7f512)。

# v1.0.6 - Cloudflare Traces for Diagnosing Slow or Stuck Servers

### Added

1. **Traces in the Cloudflare dashboard.** Cloudflare now records how long each request, database query and outgoing call takes, so you can see where a slow or stuck server is waiting. Traces are kept for 7 days and count towards your Cloudflare observability allowance. To turn them off, set `enabled = false` under `[observability.traces]` in the Wrangler config and deploy again. Commit: [e603fdd](https://github.com/AlphaRomeoMike/modwarden/commit/e603fddf791d0493d5b53a718ebc771fc868c7de).
2. **Privacy of recorded traces.** Passwords and request contents are not recorded, and Cloudflare is told to remove query strings, which can carry access tokens. Traces do include URLs, approximate location and browser details. Because website icons are loaded by site name, anyone with access to your Cloudflare account can see which sites are saved in the vault. Commit: [e603fdd](https://github.com/AlphaRomeoMike/modwarden/commit/e603fddf791d0493d5b53a718ebc771fc868c7de).

---

### 新增

1. **在 Cloudflare 控制台中查看追踪（Traces）。** Cloudflare 现在会记录每个请求、数据库查询和对外请求的耗时，便于了解服务端缓慢或卡住时在等待什么。追踪数据保留 7 天，并计入你的 Cloudflare 可观测性用量额度。如需关闭，请在 Wrangler 配置的 `[observability.traces]` 下设置 `enabled = false`，然后重新部署。提交：[e603fdd](https://github.com/AlphaRomeoMike/modwarden/commit/e603fddf791d0493d5b53a718ebc771fc868c7de)。
2. **追踪数据的隐私说明。** 密码和请求内容不会被记录，并且已设置由 Cloudflare 移除可能带有访问令牌的 URL 查询参数。追踪数据会包含 URL、大致位置和浏览器信息。由于网站图标按网站名称加载，能访问你的 Cloudflare 账户的人可以看到密码库中保存了哪些网站。提交：[e603fdd](https://github.com/AlphaRomeoMike/modwarden/commit/e603fddf791d0493d5b53a718ebc771fc868c7de)。

# v1.0.5 - Fix for a Server Freeze at Startup

### Improved

1. **Startup no longer waits for Bitwarden's push service.** The server used to contact Bitwarden's push service while starting up, which could hold up every request for up to 5 seconds. It now does this only when a mobile device first needs push notifications. There is nothing to do after updating. Commit: [e673e86](https://github.com/AlphaRomeoMike/modwarden/commit/e673e862cf88dba6952faa2fa444e3e8380d56a3).

### Fixed

1. **Server no longer freezes when a request is interrupted during startup.** If a browser or app disconnected while the server was starting, every later login, sync and API request could hang until the server was redeployed, even though the login page still loaded. Each request now does its own startup check, so one interrupted request no longer affects the others. Commit: [e673e86](https://github.com/AlphaRomeoMike/modwarden/commit/e673e862cf88dba6952faa2fa444e3e8380d56a3).
2. **Clear error when the database does not respond.** If the database does not answer within 10 seconds during startup, requests now return an error instead of waiting forever, and the next request tries again. Commit: [e673e86](https://github.com/AlphaRomeoMike/modwarden/commit/e673e862cf88dba6952faa2fa444e3e8380d56a3).

---

### 改进

1. **启动时不再等待 Bitwarden 推送服务。** 以前服务端在启动时会连接 Bitwarden 的推送服务，最多可能让所有请求延迟 5 秒。现在只有在移动设备首次需要推送通知时才会连接。更新后无需任何操作。提交：[e673e86](https://github.com/AlphaRomeoMike/modwarden/commit/e673e862cf88dba6952faa2fa444e3e8380d56a3)。

### 修复

1. **请求在启动期间中断时，服务端不再卡死。** 如果浏览器或应用在服务端启动时断开连接，之后的所有登录、同步和 API 请求都可能一直没有响应，直到重新部署服务端，而登录页面仍能正常打开。现在每个请求都会单独进行启动检查，因此一个中断的请求不会再影响其他请求。提交：[e673e86](https://github.com/AlphaRomeoMike/modwarden/commit/e673e862cf88dba6952faa2fa444e3e8380d56a3)。
2. **数据库无响应时返回明确的错误。** 如果数据库在启动期间 10 秒内没有响应，请求现在会返回错误，而不是一直等待，下一个请求会重新尝试。提交：[e673e86](https://github.com/AlphaRomeoMike/modwarden/commit/e673e862cf88dba6952faa2fa444e3e8380d56a3)。

# v1.0.4 - Library Updates and Security Fixes in Build Tools

### Improved

1. **Updated libraries in the Web Vault and server.** The libraries that handle the interface (Preact, Lucide icons), data loading (TanStack Query), passkey verification (SimpleWebAuthn), hashing (Noble) and ZIP files (zip.js, fflate) are now on newer minor or patch versions. Features and stored data are unchanged, and there is nothing to do after updating. Commit: [2592c2d](https://github.com/AlphaRomeoMike/modwarden/commit/2592c2d75eb018f9a58efaf258ab1963eb9fe0be).

### Fixed

1. **Known vulnerabilities in build tools.** Three packages used only to build and develop ModWarden (ws, css-what and semver) had five published security advisories, one of them rated high, and are now on patched versions. They are not part of the deployed app or server. Commit: [c86921c](https://github.com/AlphaRomeoMike/modwarden/commit/c86921cbc59ece0e62c6a56d682b747a62df0fcb).

---

### 改进

1. **更新网页密码库和服务端使用的库。** 负责界面（Preact、Lucide 图标）、数据加载（TanStack Query）、通行密钥验证（SimpleWebAuthn）、哈希计算（Noble）和 ZIP 文件（zip.js、fflate）的库已更新到较新的次要版本或补丁版本。功能和已存储的数据保持不变，更新后无需任何操作。提交：[2592c2d](https://github.com/AlphaRomeoMike/modwarden/commit/2592c2d75eb018f9a58efaf258ab1963eb9fe0be)。

### 修复

1. **构建工具中的已知漏洞。** 三个仅用于构建和开发 ModWarden 的软件包（ws、css-what 和 semver）存在五条已公开的安全公告，其中一条为高危，现已更新到修复版本。它们不包含在已部署的应用或服务端中。提交：[c86921c](https://github.com/AlphaRomeoMike/modwarden/commit/c86921cbc59ece0e62c6a56d682b747a62df0fcb)。

# v1.0.3 - Rewritten README and the ModWarden Name Throughout

### Improved

1. **README rewritten for ModWarden.** The English and Chinese READMEs now describe ModWarden itself: features, connecting Bitwarden apps, tag-based deployment with the one-time Cloudflare and GitHub setup, local development and the FAQ. Content that only applied to the upstream project, such as its community links and fork-sync steps, is gone, and these release notes now start at ModWarden v1.0.0. Commit: [0eb2f82](https://github.com/AlphaRomeoMike/modwarden/commit/0eb2f822f15f4039bdf3f58e5e78a74018755be7).
2. **The ModWarden name throughout.** The app, server, translations, logo files, backup file names, export files and request headers now use the ModWarden name. After updating, the Web Vault signs you out once, asks for two-step login again, treats the browser as a new device and resets preferences saved in the browser, such as theme, language and sorting. Bitwarden apps and extensions are not affected, and backup settings saved before the update keep working. JSON exports made before this version still import their items but not their embedded attachments, and the first backup after updating uploads all attachments again. Commits: [0eb2f82](https://github.com/AlphaRomeoMike/modwarden/commit/0eb2f822f15f4039bdf3f58e5e78a74018755be7), [87ed9ba](https://github.com/AlphaRomeoMike/modwarden/commit/87ed9ba2fbbd7550b45642f905e4b5a59fa28583).

---

### 改进

1. **为 ModWarden 重写 README。** 英文和中文 README 现在介绍 ModWarden 本身：功能、连接 Bitwarden 客户端、基于标签的部署（包括一次性的 Cloudflare 和 GitHub 设置）、本地开发和常见问题。只适用于上游项目的内容（例如其社区链接和同步派生仓库的步骤）已移除，更新日志也从 ModWarden v1.0.0 开始。提交：[0eb2f82](https://github.com/AlphaRomeoMike/modwarden/commit/0eb2f822f15f4039bdf3f58e5e78a74018755be7)。
2. **全面使用 ModWarden 名称。** 应用、服务端、翻译、标志文件、备份文件名、导出文件和请求头现在都使用 ModWarden 名称。更新后，网页密码库会让你重新登录一次并再次进行两步验证，把当前浏览器视为新设备，并重置保存在浏览器中的偏好设置，例如主题、语言和排序。Bitwarden 客户端和浏览器扩展不受影响，更新前保存的备份设置也继续有效。此版本之前导出的 JSON 文件仍可导入条目，但不会导入其中嵌入的附件；更新后的第一次备份会重新上传全部附件。提交：[0eb2f82](https://github.com/AlphaRomeoMike/modwarden/commit/0eb2f822f15f4039bdf3f58e5e78a74018755be7)、[87ed9ba](https://github.com/AlphaRomeoMike/modwarden/commit/87ed9ba2fbbd7550b45642f905e4b5a59fa28583)。

# v1.0.2 - Sharp Edges, Visible Keyboard Focus, and Design Polish

### Added

1. **Sharp-edged interface.** Cards, panels, dialogs, menus, buttons, inputs, badges, toggles and focus outlines now all have square corners, giving the black-and-white Web Vault a crisper, more deliberate look. The ModWarden logo keeps its own shape. Commit: [290afa2](https://github.com/AlphaRomeoMike/modwarden/commit/290afa2b5a1be576158bca0bb8fada2f77ad094b).

### Improved

1. **Design polish from a Hallmark review.** Every gray in the Web Vault now comes from one shared set of tokens, sidebar headings and the "or" divider use normal sentence case instead of capitals, animations respect the system's reduce-motion setting, and checkboxes follow the black-and-white theme instead of the browser's blue. Commit: [bbf0a53](https://github.com/AlphaRomeoMike/modwarden/commit/bbf0a531cd199048df2c5a4e05d75b8371291433).

### Fixed

1. **Keyboard focus is visible on every control.** Buttons showed no focus ring because their shadow covered it, so keyboard users could lose track of where they were. Every control now shows a clear outline when focused from the keyboard. Commit: [bbf0a53](https://github.com/AlphaRomeoMike/modwarden/commit/bbf0a531cd199048df2c5a4e05d75b8371291433).

---

### 新增

1. **直角界面。** 卡片、面板、对话框、菜单、按钮、输入框、徽章、开关和焦点轮廓现在全部采用直角，让黑白网页密码库看起来更利落、更有设计感。ModWarden 标志保留原有形状。提交：[290afa2](https://github.com/AlphaRomeoMike/modwarden/commit/290afa2b5a1be576158bca0bb8fada2f77ad094b)。

### 改进

1. **基于 Hallmark 审查的设计打磨。** 网页密码库中的所有灰色现在都来自同一组设计令牌，侧边栏标题和"或"分隔符改用正常的首字母大写而不是全大写，动画遵循系统的"减少动态效果"设置，复选框也跟随黑白主题，而不是浏览器默认的蓝色。提交：[bbf0a53](https://github.com/AlphaRomeoMike/modwarden/commit/bbf0a531cd199048df2c5a4e05d75b8371291433)。

### 修复

1. **所有控件的键盘焦点都清晰可见。** 此前按钮的阴影遮住了焦点环，使用键盘的用户可能找不到当前位置。现在通过键盘聚焦时，每个控件都会显示清晰的轮廓。提交：[bbf0a53](https://github.com/AlphaRomeoMike/modwarden/commit/bbf0a531cd199048df2c5a4e05d75b8371291433)。

# v1.0.1 - Vault Database Moved to Asia-Pacific

### Improved

1. **Vault database moved to Asia-Pacific.** The D1 database now runs in the APAC region instead of western North America, so vault requests from Asia no longer cross the Pacific for every query. The previous database held no accounts or vault data, so nothing needs migrating. Commit: [d3be1a4](https://github.com/AlphaRomeoMike/modwarden/commit/d3be1a4e6336b0c65e921ee6a8d869908635d3b4).

### Fixed

1. **Deploys always use the production database.** The deploy configuration now names the database by its ID. Before, a deploy that could not find the live Worker's database would create a new, empty one and connect the vault to it, which would look like data loss. Commit: [d3be1a4](https://github.com/AlphaRomeoMike/modwarden/commit/d3be1a4e6336b0c65e921ee6a8d869908635d3b4).

---

### 改进

1. **密码库数据库迁移到亚太地区。** D1 数据库现在运行在亚太（APAC）区域，而不是北美西部，因此来自亚洲的密码库请求不再为每次查询跨越太平洋。之前的数据库中没有账户或密码库数据，因此无需迁移。提交：[d3be1a4](https://github.com/AlphaRomeoMike/modwarden/commit/d3be1a4e6336b0c65e921ee6a8d869908635d3b4)。

### 修复

1. **部署始终使用生产数据库。** 部署配置现在通过 ID 指定数据库。此前，如果部署找不到线上 Worker 正在使用的数据库，会创建一个新的空数据库并将密码库连接到它，看起来就像数据丢失。提交：[d3be1a4](https://github.com/AlphaRomeoMike/modwarden/commit/d3be1a4e6336b0c65e921ee6a8d869908635d3b4)。

# v1.0.0 - ModWarden Rebrand, Tag-Based Deploys, and Security Hardening

### Added

1. **ModWarden branding.** The Web Vault now uses the ModWarden name, a new half-gear/half-shield logo and app icons, and a black-and-white theme with inverse, elevated buttons; site and card logos keep their colours. Item icons also fall back to the next link that has a favicon. Commits: [b01419c](https://github.com/AlphaRomeoMike/modwarden/commit/b01419c2cac989d15d495dc036eb776e7262fd17), [7c78f8c](https://github.com/AlphaRomeoMike/modwarden/commit/7c78f8cbe014e147167aca8d67635c3c81f94d62), [db9f52b](https://github.com/AlphaRomeoMike/modwarden/commit/db9f52b9fa161bff3594eef26d0a67c104d23fb8).

1. **Production deploys from version tags.** Pushing a `v*` tag deploys that version to Cloudflare in KV storage mode through the `production` environment, and a manual run is only accepted for a tag, so untagged code never reaches production. Commits: [b3a4a76](https://github.com/AlphaRomeoMike/modwarden/commit/b3a4a766d9bd964e6093f2bea3122cddbe6d0d2a), [81df20e](https://github.com/AlphaRomeoMike/modwarden/commit/81df20e2666ddb47054bb640094afb350eeb5e6a).

### Improved

1. **Checks on every pull request.** CI builds the Web Vault, type-checks, runs every test suite and bundles the Worker before changes merge. Dependabot waits 7 days before proposing a new release, workflows grant write permissions per job only, and SECURITY.md points to this repository's private vulnerability reporting. Commits: [a492fae](https://github.com/AlphaRomeoMike/modwarden/commit/a492faea2db070acf615e160525d2cd0eecd6ea6), [c4b54ae](https://github.com/AlphaRomeoMike/modwarden/commit/c4b54aec37c7f567902d55295134c3a565070e47).

1. **Updated dependencies.** Preact moves to 11.2.0, @simplewebauthn/server to 14.1.0 and TypeScript to 7.0.2, along with minor and patch updates to TanStack Query, zip.js, Lucide icons, Tailwind CSS and Cloudflare Workers types. Commits: [2ec51e9](https://github.com/AlphaRomeoMike/modwarden/commit/2ec51e9dde888ad90dd911e6f182c1e387b36f2d), [38abea9](https://github.com/AlphaRomeoMike/modwarden/commit/38abea91bf6723e12076358f61d8f72e11205d4d), [67846a2](https://github.com/AlphaRomeoMike/modwarden/commit/67846a2aef5de8d4a4e76c634041eeb0b8063409), [ebebc6b](https://github.com/AlphaRomeoMike/modwarden/commit/ebebc6ba067d2115b9de22130a22c6930c6cd34b).

### Fixed

1. **No CPU spikes from long runs of repeated characters.** Trimming trailing slashes, equals signs and similar characters from passkey login fields, request paths and icon hosts now takes linear time. Previously a single crafted request could spend seconds of Worker CPU. Commit: [40d2ef6](https://github.com/AlphaRomeoMike/modwarden/commit/40d2ef6b5231c3f53f5576a71ad0ec0bea6be91c).

1. **Export dialog stays open after a failed export.** The master-password dialog now closes only when the export succeeds, so you can retry without starting over. Commit: [8a939f7](https://github.com/AlphaRomeoMike/modwarden/commit/8a939f7f19026500f72c9df20ba6d77e141f5b4b).

---

### 新增

1. **ModWarden 品牌。** 网页密码库改用 ModWarden 名称、新的半齿轮半盾牌标志和应用图标，以及黑白主题和反色、带阴影的按钮；网站和卡片标志保留原有颜色。项目图标也会回退到下一个带有网站图标的链接。提交：[b01419c](https://github.com/AlphaRomeoMike/modwarden/commit/b01419c2cac989d15d495dc036eb776e7262fd17)、[7c78f8c](https://github.com/AlphaRomeoMike/modwarden/commit/7c78f8cbe014e147167aca8d67635c3c81f94d62)、[db9f52b](https://github.com/AlphaRomeoMike/modwarden/commit/db9f52b9fa161bff3594eef26d0a67c104d23fb8)。

1. **通过版本标签部署生产环境。** 推送 `v*` 标签会通过 `production` 环境以 KV 存储模式将该版本部署到 Cloudflare；手动运行也只接受标签，因此未打标签的代码不会进入生产环境。提交：[b3a4a76](https://github.com/AlphaRomeoMike/modwarden/commit/b3a4a766d9bd964e6093f2bea3122cddbe6d0d2a)、[81df20e](https://github.com/AlphaRomeoMike/modwarden/commit/81df20e2666ddb47054bb640094afb350eeb5e6a)。

### 改进

1. **每个拉取请求都会检查。** 合并前，CI 会构建网页密码库、进行类型检查、运行所有测试并打包 Worker。Dependabot 会在新版本发布 7 天后才提出更新，工作流只为单个任务授予写入权限，SECURITY.md 指向本仓库的私密漏洞报告。提交：[a492fae](https://github.com/AlphaRomeoMike/modwarden/commit/a492faea2db070acf615e160525d2cd0eecd6ea6)、[c4b54ae](https://github.com/AlphaRomeoMike/modwarden/commit/c4b54aec37c7f567902d55295134c3a565070e47)。

1. **依赖更新。** Preact 升级到 11.2.0，@simplewebauthn/server 升级到 14.1.0，TypeScript 升级到 7.0.2，同时对 TanStack Query、zip.js、Lucide 图标、Tailwind CSS 和 Cloudflare Workers 类型进行了小版本和补丁更新。提交：[2ec51e9](https://github.com/AlphaRomeoMike/modwarden/commit/2ec51e9dde888ad90dd911e6f182c1e387b36f2d)、[38abea9](https://github.com/AlphaRomeoMike/modwarden/commit/38abea91bf6723e12076358f61d8f72e11205d4d)、[67846a2](https://github.com/AlphaRomeoMike/modwarden/commit/67846a2aef5de8d4a4e76c634041eeb0b8063409)、[ebebc6b](https://github.com/AlphaRomeoMike/modwarden/commit/ebebc6ba067d2115b9de22130a22c6930c6cd34b)。

### 修复

1. **大量重复字符不再导致 CPU 飙升。** 从通行密钥登录字段、请求路径和图标主机中去除末尾斜杠、等号等字符的操作现在为线性时间。此前，一个精心构造的请求可能消耗数秒的 Worker CPU。提交：[40d2ef6](https://github.com/AlphaRomeoMike/modwarden/commit/40d2ef6b5231c3f53f5576a71ad0ec0bea6be91c)。

1. **导出失败后导出对话框保持打开。** 主密码对话框现在只在导出成功后关闭，因此无需重新开始即可重试。提交：[8a939f7](https://github.com/AlphaRomeoMike/modwarden/commit/8a939f7f19026500f72c9df20ba6d77e141f5b4b)。
