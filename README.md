# TiziNotes｜梯子笔记 (`tizinotes.blog`)

**2026梯子推荐与网络技术研究博客** · 视觉系统：`KINETIC FIELD NOTES`（动态数字研究笔记风）

正式生产域名：`https://tizinotes.blog`

---

## 技术栈

- **框架**：Astro 5 + TypeScript + Markdown/MDX
- **内容管理**：Astro Content Collections (`src/content/`)
- **全站搜索**：Pagefind 静态全文索引
- **SEO / GEO / AEO**：`@astrojs/sitemap`、`@astrojs/rss`、规范 Canonical、JSON-LD 结构化数据、IndexNow 推送脚本
- **部署**：GitHub + Cloudflare Pages

---

## 1. 本地开发与预览

```powershell
# 安装依赖
npm install

# 启动本地开发服务器（默认 http://localhost:4321）
npm run dev

# 构建生产站点并生成 Pagefind 搜索索引
npm run build

# 本地预览生产构建（包含完整 Pagefind 搜索）
npm run preview
```

---

## 2. 自动化校验与 SEO 审计

```powershell
# TypeScript 与 Astro 类型检查
npm run check

# 校验品牌数据库字段完整性
npm run audit:brands

# 全站 SEO 审计（Title/H1/Description/Canonical/JSON-LD/Sitemap/Robots/RSS/Pagefind）
npm run audit:seo

# 一键运行全部检查
npm run audit:all
```

---

## 3. GitHub + Cloudflare Pages 部署指南

> 注意：未经明确授权，脚本不会自动推送 GitHub 或修改 DNS。

1. **上传至 GitHub**：
   ```powershell
   git init
   git add .
   git commit -m "feat: initial TiziNotes (tizinotes.blog) build"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/tizinotes.blog.git
   git push -u origin main
   ```
2. **连接 Cloudflare Pages**：
   - 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
   - 选择 `tizinotes.blog` 仓库。
   - **Production branch**：`main`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
3. **绑定自定义域名与 HTTPS**：
   - 在 Cloudflare Pages 项目的 **Custom domains** 中添加 `tizinotes.blog`。
   - Cloudflare 将自动签发免费 SSL/TLS 证书并启用强制 HTTPS。
   - 建议配置 Redirect Rule 将 `www.tizinotes.blog` 301 重定向至 `https://tizinotes.blog`。

---

## 4. 搜索引擎配置（Google + Bing + IndexNow）

详细操作步骤请参阅 [docs/seo/search-engine-setup.md](docs/seo/search-engine-setup.md)。

- **Sitemap**：`https://tizinotes.blog/sitemap-index.xml`
- **Robots**：`https://tizinotes.blog/robots.txt`
- **RSS**：`https://tizinotes.blog/rss.xml`
- **关键词库**：`docs/seo/keyword-research.csv`
- **验收报告**：`docs/quality/acceptance-report.md`
