# TiziNotes（梯子笔记）搜索引擎配置手册（Bing + Google）

正式生产域名：`https://tizinotes.blog`

本文档记录 TiziNotes 在 Microsoft Bing 与 Google 的收录基础配置、站点验证、Sitemap 提交与 IndexNow 推送流程。**注意：提交 URL 仅代表已通知搜索引擎，不代表已被收录；所有收录状态须在真实上线后于站长后台核验。**

---

## 1. 基础技术 SEO 文件状态

| 项目 | 文件路径 / 线上 URL | 当前状态 |
|---|---|---|
| XML Sitemap 索引 | `https://tizinotes.blog/sitemap-index.xml` | 已由 `@astrojs/sitemap` 自动生成 |
| Robots.txt | `https://tizinotes.blog/robots.txt` | 已配置，声明 Sitemap 地址 |
| RSS 订阅源 | `https://tizinotes.blog/rss.xml` | 已由 `@astrojs/rss` 自动生成 |
| Canonical 规范链接 | 全站 `<link rel="canonical">` | 统一指向 `https://tizinotes.blog/...` |
| 404 页面 | `https://tizinotes.blog/404.html` | 已配置自定义 404 引导页 |
| IndexNow 密钥文件 | `public/<INDEXNOW_KEY>.txt` | 已提供真实密钥占位配置与推送脚本 |

---

## 2. Google Search Console (GSC) 验证步骤

1. 登录 [Google Search Console](https://search.google.com/search-console)。
2. 选择「网域（Domain）」资源类型，输入 `tizinotes.blog`。
3. 复制 Google 提供的 TXT 记录值，前往 Cloudflare DNS 添加一条 `TXT` 记录（名称 `@`，内容为验证串）。
4. 等待 DNS 生效后点击「验证」。
5. 验证通过后，进入「站点地图（Sitemaps）」，提交：`https://tizinotes.blog/sitemap-index.xml`。

---

## 3. Microsoft Bing Webmaster Tools 验证步骤

1. 登录 [Bing Webmaster Tools](https://www.bing.com/webmasters)。
2. 可直接选择「从 Google Search Console 导入」，或手动添加站点 `https://tizinotes.blog`。
3. 如手动验证，在 Cloudflare DNS 添加 Bing 提供的 CNAME 或 TXT 验证记录，或在 `BaseLayout.astro` 中配置 `<meta name="msvalidate.01" content="YOUR_BING_CODE" />`。
4. 验证通过后，在「Sitemaps」中提交：`https://tizinotes.blog/sitemap-index.xml`。

---

## 4. IndexNow 实时推送配置（Bing / Yandex / Seznam 等）

1. 生成一个 32 位十六进制随机密钥（例如使用 PowerShell：`[guid]::NewGuid().ToString("N")`）。
2. 将密钥写入 `public/<你的密钥>.txt`（文件内容即为密钥本身）。
3. 在本地环境变量或 CI 中设置 `INDEXNOW_KEY=<你的密钥>`。
4. 站点部署上线后，执行：
   ```powershell
   $env:INDEXNOW_KEY="你的真实密钥"
   npm run indexnow
   ```
5. 脚本将读取 `dist/sitemap-0.xml` 中的正式 URL 并向 `https://api.indexnow.org/indexnow` 发送标准 JSON 推送请求。

---

## 5. 301 重定向与 Cloudflare Pages 规范

在 `public/_redirects` 中已预留 Cloudflare Pages 重定向规则模板：
- 统一 HTTPS 与非 www 主域名（`www.tizinotes.blog` → `https://tizinotes.blog` 建议在 Cloudflare Redirect Rules 中完成 301 跳转）。
- 未来若调整文章 slug，必须在 `public/_redirects` 中补齐 301 映射，避免产生死链。
