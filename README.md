# 智讯观察 · 资讯站

面向企业与投资人的第三方资讯媒体站点。基于 Astro 构建，输出纯静态 HTML，
部署在 GitHub Pages，使用自定义域名 `zixun.net487.com`。

## 快速开始

```bash
npm install      # 安装依赖
npm run dev      # 本地预览 http://localhost:4321
npm run build    # 构建到 ./dist
npm run preview  # 预览构建结果
```

## 发文章

### 方式一：用脚本生成模板

```bash
npm run new -- --title "某某公司发布新一代产品" --category tech --client "某某科技有限公司"
```

脚本会在 `src/content/news/` 下生成一个带完整中文注释的 Markdown 文件，填好内容后提交即可。

可选参数：

| 参数 | 说明 |
| --- | --- |
| `--title` | 标题（必填） |
| `--category` | 栏目 id，见下表，默认 `brand` |
| `--slug` | 自定义 URL 标识，标题是纯中文时建议手动指定 |
| `--client` | 涉及的企业主体全称 |
| `--author` | 作者 id，默认 `editorial` |
| `--source` | 消息来源 |
| `--sourceUrl` | 来源链接 |

### 方式二：在 GitHub 网页上直接写

打开仓库 → `src/content/news/` → Add file → Create new file，
文件名用 `英文-slug.md`，粘贴模板内容，Commit 后自动部署。

### 栏目 id

| id | 栏目 |
| --- | --- |
| `brand` | 企业品牌动态 |
| `tech` | 科技与 AI |
| `consumer` | 消费零售 |
| `health` | 医疗健康 |
| `finance` | 财经金融 |
| `education` | 教育培训 |
| `culture` | 文旅生活 |
| `energy` | 能源制造 |

## 改站名、域名、联系方式

全部集中在 `src/site.config.ts`，改这一个文件即可：

- `SITE.name` / `SITE.tagline` — 站名与一句话定位
- `SITE.url` — 域名，必须与实际域名一致（影响 canonical、sitemap、RSS）
- `SITE.description` — 站点详细介绍
- `SITE.contact` — 邮箱、地址，**请替换为真实信息**
- `CATEGORIES` — 栏目定义（增删栏目后需同步修改文章 frontmatter 里的 `category`）
- `AUTHORS` — 作者库

改域名时还要同步更新 `public/CNAME`。

## 部署

推送到 `main` 分支后，GitHub Actions 自动构建并发布到 GitHub Pages。

首次部署：

1. 在 GitHub 创建仓库（公开或私有均可）
2. 仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**
3. Settings → Pages → Custom domain 填 `zixun.net487.com`，勾选 Enforce HTTPS
4. 在域名服务商处添加 DNS 记录：
   - `zixun` 子域 → CNAME 指向 `你的GitHub用户名.github.io`

DNS 生效后 GitHub 会自动签发 HTTPS 证书。

## SEO 做了什么

- 每页独立 title、description、canonical，URL 统一为目录式（`/news/xxx/`）
- JSON-LD 结构化数据：
  - 文章页：`NewsArticle` + `BreadcrumbList`
  - 列表页：`CollectionPage` + `ItemList` + `BreadcrumbList`
  - 首页与关于页：`NewsMediaOrganization` + `WebSite`
- 自动生成 `sitemap-index.xml`（含 lastmod）与 `robots.txt`
- Open Graph 与 Twitter Card 完整，每篇文章自动生成 1200×630 分享图
- RSS 订阅源
- 语义化 HTML，标题层级正确，内链网络（栏目、标签、相关文章、面包屑）
- 零客户端 JS 渲染依赖，搜索引擎抓到的就是完整正文
- 零外部字体请求，中文使用系统字体栈，首屏无阻塞资源

## GEO（生成式引擎优化）做了什么

- `llms.txt` — 站点索引，告诉 AI 这个站是什么、有哪些栏目、哪篇文章讲什么
- `llms-full.txt` — 全文索引，包含每篇文章的正文纯文本
- `robots.txt` 明确放行 AI 爬虫：GPTBot、OAI-SearchBot、ChatGPT-User、ClaudeBot、
  Claude-SearchBot、PerplexityBot、Google-Extended、Applebot-Extended、DoubaoBot、
  DeepSeekBot、CCBot
- 文章 schema 的 `abstract` 由 frontmatter 中的 `keyPoints` 生成，供机器摘要使用；页面本身保持通讯社式纯阅读排版，不展示要点或问答模块
- 文章 schema 含 `abstract`、`wordCount`、`dateModified`、作者资历（E-E-A-T）
- 涉及企业主体时输出 `about` 实体标注

## 目录结构

```text
src/
├── site.config.ts          # 全站配置：站名、域名、栏目、作者
├── content.config.ts       # 文章 frontmatter 校验规则
├── content/news/*.md        # 文章内容
├── layouts/BaseLayout.astro # 页面骨架与 head
├── components/             # 图文条目、纯标题条目
├── lib/                    # 文章查询、SEO/GEO 结构化数据、日期格式
├── pages/                  # 路由：首页、文章、栏目、标签、归档、RSS、llms.txt、OG 图
└── styles/global.css       # 全站样式（设计令牌 + 组件）
scripts/new-post.mjs        # 新建文章脚本
.github/workflows/deploy.yml # 自动部署
public/                     # 静态资源、CNAME
```

## 内容规范

写稿时建议遵循以下规范，这也是站内内容的质量标准：

1. 标题包含企业全称与事件核心动词，20–32 字
2. 导语用一两句交代事实结论，不堆修辞
3. 正文按事实顺序展开，小标题简洁
4. 数据标注口径与时间范围
5. 涉及企业主体使用工商登记全称
6. `keyPoints` 只写入 frontmatter 供结构化数据摘要使用，不在页面展示
7. 改稿后更新 `updatedDate`
