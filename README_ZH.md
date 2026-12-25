<p align="center">
  <img src="./ModWarden.svg" alt="ModWarden 标志" width="120" />
</p>

<h1 align="center">ModWarden</h1>

<p align="center">
  运行在 Cloudflare Workers 上、兼容 Bitwarden 的密码管理服务端。
</p>

<p align="center">
  <a href="https://workers.cloudflare.com/"><img src="https://img.shields.io/badge/Powered%20by-Cloudflare-F38020?logo=cloudflare&logoColor=white" alt="Powered by Cloudflare" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-LGPL--3.0-2ea44f" alt="License: LGPL-3.0" /></a>
  <a href="https://github.com/AlphaRomeoMike/modwarden/tags"><img src="https://img.shields.io/github/v/tag/AlphaRomeoMike/modwarden?label=release" alt="最新版本" /></a>
</p>

<p align="center">
  <a href="./README.md">English</a> |
  <a href="./RELEASE_NOTES.md">更新日志</a> |
  <a href="./CONTRIBUTING.md">参与贡献</a> |
  <a href="./SECURITY.md">安全政策</a>
</p>

> **免责声明**
> ModWarden 与 Bitwarden 官方无关。请不要向 Bitwarden 官方团队反馈 ModWarden 的问题。
> 请定期备份你的密码库。

---

## 功能对比

| 功能 | Bitwarden 免费版 | ModWarden | 说明 |
|---|---|---|---|
| 网页密码库 | ✅ | ✅ | 黑白网页密码库，键盘焦点清晰可见 |
| TOTP | ❌ | ✅ | 支持 `steam://` |
| **PWA / 离线** | ❌ | ✅ | **可安装，可离线使用** |
| **通行密钥登录** | ✅ | ✅ | **无密码登录** |
| API 密钥 | ✅ | ✅ | CLI 密钥，可创建和轮换 |
| 登录两步验证 | ✅ | ✅ | TOTP、YubiKey、通行密钥 |
| 两步验证恢复码 | ✅ | ✅ | 一次性关闭两步验证的恢复码 |
| 实时推送同步 | ✅ | ✅ | 所有设备同步 |
| 附件 / Send | ✅ | ✅ | Cloudflare KV 或 R2 |
| 导入 / 导出 | ✅ | ✅ | Bitwarden JSON / CSV / **ZIP** |
| **云备份中心** | ❌ | ✅ | **定时 WebDAV / S3 增量备份** |
| 设备管理 | ✅ | ✅ | **移除设备，信任控制** |
| 登录请求 | ✅ | ✅ | **跨设备批准登录 / 解锁** |
| **多用户** | ✅ | ✅ | 邀请码注册 |
| 域名规则 | ✅ | ✅ | 等效域名，全局排除 |
| 填充辅助 | ✅ | ✅ | `POST /fill-assist` |
| 组织 / 集合 / 角色 | ✅ | ❌ | 未实现 |
| SSO / SCIM / 目录 | ✅ | ❌ | 未实现 |

---

## 在 Bitwarden 客户端中使用

在 Bitwarden 移动端、桌面端或浏览器扩展的登录页面选择**自托管**，把你的 Worker 地址填为服务器 URL，例如 `https://modwarden.<你的子域名>.workers.dev`。

第一个注册的账户成为所有者。之后注册新账户需要在**管理面板**中生成邀请码。

---

## 部署

生产环境由 GitHub Actions（[`deploy.yml`](./.github/workflows/deploy.yml)）在推送 `v*` 标签时自动部署，使用 KV 存储模式（[`wrangler.kv.toml`](./wrangler.kv.toml)），因此不需要 R2 存储桶，也不需要绑定银行卡。

### 一次性设置

1. **Cloudflare：** 打开一次 **Workers & Pages**，让账户获得 `workers.dev` 子域名。
2. **数据库：** 创建一个 D1 数据库，并把它的 ID 填入 `wrangler.kv.toml`（`database_id`）。本仓库中的 ID 是 ModWarden 的生产数据库；派生仓库必须使用自己的数据库。
   ```bash
   npx wrangler d1 create modwarden-db-apac --location apac
   ```
3. **API 令牌：** 在 Cloudflare 中打开 **My Profile → API Tokens → Create Custom Token**，并只授权给你的账户：

   | 类型 | 权限 | 访问级别 |
   |---|---|---|
   | Account | Workers Scripts | Edit |
   | Account | Workers KV Storage | Edit |
   | Account | D1 | Edit |
   | Account | Account Settings | Read |
   | User | Memberships | Read |
   | User | User Details | Read |

4. **GitHub 密钥：** 把令牌保存到仓库的 `production` 环境中：
   ```bash
   gh secret set CLOUDFLARE_API_TOKEN --env production
   ```

### 发布新版本

1. 通过拉取请求把改动合并到 `main`。`main` 受保护，CI 必须通过。
2. 在发布用的拉取请求中，更新 `package.json`、`package-lock.json` 和 `shared/app-version.ts` 中的版本号，并在 [`RELEASE_NOTES.md`](./RELEASE_NOTES.md) 中添加一条记录。
3. 给合并后的提交打标签，并只推送这个标签：
   ```bash
   git tag -a v1.2.3 -m "ModWarden v1.2.3"
   git push origin refs/tags/v1.2.3
   ```

工作流会构建网页密码库、部署 Worker，并在首次部署时创建 `JWT_SECRET`。要重新部署已有版本，运行 `gh workflow run deploy.yml --ref v1.2.3`。

- 如果要隐藏网页密码库，在 **Workers 设置 → Variables and Secrets** 中添加名为 `HIDE_WEB_VAULT`、值为 `1` 的文本变量。启用后，服务端托管的前端页面和静态资源返回 `404 Not Found`，而 Bitwarden 客户端使用的登录、同步、附件、图标、通知等服务端接口仍可正常使用；已安装或已缓存的 PWA 可以继续使用本地前端。删除该变量（或改为 `1` 以外的值）即可恢复服务端托管的网页密码库。
- **临时邮箱** 不能用于注册账户。Worker 会将邮箱域名与内置列表（来自 [disposable-email-domains-js](https://github.com/mziyut/disposable-email-domains-js)）比对，不会把邮箱地址发送到任何地方。首个（所有者）账户不受检查，已有账户始终可以登录。如需调整，请在 Wrangler 配置的 `[vars]` 下添加以下文本变量，然后重新部署（仅在 Cloudflare 控制台中设置的变量会在下次部署时被删除）：
  - `DISPOSABLE_EMAIL_ALLOWLIST`：以逗号分隔的域名，即使在列表中也允许注册，例如 `example.com,example.org`，包括其子域名。
  - `ALLOW_DISPOSABLE_EMAIL`：设为 `1` 可关闭此检查。
- **自动化注册** 会被拒绝：包括在 User-Agent 中表明身份的脚本和机器人，以及由 Selenium、Puppeteer、Playwright 等工具控制的浏览器。它只能阻止简单的机器人，无法阻止刻意隐藏自动化特征的人。首个（所有者）账户不受检查，登录也从不检查；设备信息不会被保存，也不会发送给任何第三方。如需关闭此检查（例如用于自己的端到端测试），请在 Wrangler 配置的 `[vars]` 下将 `ALLOW_AUTOMATED_SIGNUP` 设为 `1`，然后重新部署。
- **注册真人验证** 使用 [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/)，在设置两个密钥之前保持关闭。启用后，注册表单会显示 Turnstile 组件，Worker 会先向 Cloudflare 确认验证结果有效，再创建账户。如果无法连接 Cloudflare，注册会被拒绝，邀请码仍可使用。首个（所有者）账户不受检查，登录也从不检查。启用期间，注册页面会从 `challenges.cloudflare.com` 加载脚本，Cloudflare 会收到访问者的 IP 地址和浏览器信息。启用方法：
  1. 在 Cloudflare 控制台中打开 **Turnstile**，选择 **Add widget**，添加密码库的主机名（例如 `vault.example.com`），并选择 **Managed** 模式。此组件请仅用于密码库。复制站点密钥（site key）和私密密钥（secret key）。
  2. 将两者都保存为 Worker 机密（Secret），并按提示输入各自的值。如果使用 R2 部署，请改用 `-c wrangler.toml`。
     ```bash
     npx wrangler secret put TURNSTILE_SITE_KEY -c wrangler.kv.toml
     npx wrangler secret put TURNSTILE_SECRET_KEY -c wrangler.kv.toml
     ```
     也可以在 **Workers 设置 → Variables and Secrets** 中添加，类型选择 **Secret**。机密会立即生效，之后的部署会保留它们，也不会出现在你的 fork 中。站点密钥是公开的，因此也可以写在 Wrangler 配置的 `[vars]` 下，但不要在两处同时设置。切勿将私密密钥写入配置文件。

  如需关闭，删除其中任意一个机密即可。只设置一个密钥时，此检查保持关闭。
- **追踪（Traces）** 会记录每个请求、数据库查询和对外请求的耗时，便于排查缓慢或卡住的问题。Cloudflare 会保留 7 天，可在其控制台的 **Observability** 中查看。密码、请求内容和 URL 查询参数不会被记录，但 URL、大致位置和浏览器信息会被记录。因此，能访问你的 Cloudflare 账户的人可以看到加载过哪些网站的图标，从而得知密码库中保存了哪些网站。如需关闭，请在 Wrangler 配置的 `[observability.traces]` 下设置 `enabled = false`，然后重新部署。
- **日志（Logs）** 会记录服务端错误和应用自身的消息，查看位置和 7 天的保留时间与追踪相同。Cloudflare 的逐请求日志已关闭，因为它会保存每个请求的请求头，其中包括邮箱地址、设备名称和 IP 地址。如需关闭日志，请在 `[observability.logs]` 下设置 `enabled = false`，然后重新部署。

> [!TIP]
> KV（本仓库默认）与 R2（[`wrangler.toml`](./wrangler.toml)，`npm run deploy`）对比：
>   | 存储 | 需要绑卡 | 单个附件 / Send 文件上限 | 免费额度 |
>   |---|---|---|---|
>   | KV | 否 | 25 MiB（Cloudflare 限制） | 1 GB |
>   | R2 | 是 | 100 MB（软限制，可调整） | 10 GB |

---

## 本地开发

```bash
npm install
npm run dev:kv     # 本地 D1 和 KV 的 Worker，地址 http://localhost:8787（需要在 .dev.vars 中设置 JWT_SECRET）
npm run dev:demo   # 使用演示数据、无需后端的网页密码库
npm test           # 翻译检查和全部测试
```

---

## 常见问题

- **删除部署后重新部署，为什么注册又需要邀请码？**
  删除或重新部署 Worker 不会删除它的数据。D1 数据库和 KV 命名空间中的用户、邀请码和设置仍然存在，所以新部署会继续要求邀请码。如果要完全重新开始，还需要删除对应的 **D1 数据库和 KV 命名空间**。

- **网站提示缺少 `JWT_SECRET`，为什么？**
  `JWT_SECRET` 必须作为 **Secret**（运行时变量）配置在 **Workers → Settings → Variables and Secrets** 中，而不是构建变量；Worker 在运行时读取不到构建变量。部署工作流会在首次部署时创建它；如果它被删除，下一次部署会创建新的值，所有人都需要重新登录。

---

## 许可证

[LGPL-3.0](./LICENSE)

## 致谢

- [Bitwarden](https://bitwarden.com/) - 原始设计和客户端
- [Vaultwarden](https://github.com/dani-garcia/vaultwarden) - 服务端实现参考
- [Cloudflare Workers](https://workers.cloudflare.com/) - 无服务器平台
