#!/usr/bin/env node
/**
 * 新建文章脚本
 *
 *   npm run new -- --title "某某公司发布新一代产品" --category tech
 *   npm run new -- --title "..." --category brand --client "某某科技有限公司" --author lin-zhiyuan
 *
 * 会在 src/content/news/ 下生成一个带完整 frontmatter 的 Markdown 文件。
 * frontmatter 里的字段都带中文注释，照着填即可。
 */
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NEWS_DIR = join(ROOT, 'src/content/news');

const CATEGORIES = {
  brand: '企业品牌动态',
  tech: '科技与 AI',
  consumer: '消费零售',
  health: '医疗健康',
  finance: '财经金融',
  education: '教育培训',
  culture: '文旅生活',
  energy: '能源制造',
};

const AUTHORS = {
  editorial: '智讯观察编辑部',
  'lin-zhiyuan': '林知远',
  'shen-yu': '沈予',
  'zhou-ming': '周明远',
};

/** 解析 --key value 形式的参数 */
function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) {
        out[key] = true;
      } else {
        out[key] = next;
        i++;
      }
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));

if (!args.title) {
  console.error(`用法：npm run new -- --title "标题" --category <栏目>

可选参数：
  --slug     自定义 URL 标识（默认由标题生成）
  --client   涉及的企业主体全称
  --author   作者 id：${Object.keys(AUTHORS).join(' / ')}
  --source   消息来源

栏目 id：
${Object.entries(CATEGORIES)
  .map(([k, v]) => `  ${k.padEnd(12)} ${v}`)
  .join('\n')}
`);
  process.exit(1);
}

const category = args.category ?? 'brand';
if (!CATEGORIES[category]) {
  console.error(`未知栏目：${category}。可选：${Object.keys(CATEGORIES).join(', ')}`);
  process.exit(1);
}

const author = args.author ?? 'editorial';
if (!AUTHORS[author]) {
  console.error(`未知作者：${author}。可选：${Object.keys(AUTHORS).join(', ')}`);
  process.exit(1);
}

/** 中文标题转 slug：中文直接丢弃，需要时请用 --slug 手动指定 */
function makeSlug(title) {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (ascii.length >= 6) return ascii;
  // 纯中文标题：退回日期 + 短随机串，务必用 --slug 覆盖
  const d = new Date();
  const stamp = [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('');
  return `post-${stamp}-${Math.random().toString(36).slice(2, 6)}`;
}

const slug = args.slug ?? makeSlug(args.title);
const file = join(NEWS_DIR, `${slug}.md`);

if (existsSync(file)) {
  console.error(`文件已存在：${file}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const escapedTitle = String(args.title).replace(/"/g, '\\"');
const client = args.client ? String(args.client).replace(/"/g, '\\"') : '';
const source = args.source ? String(args.source).replace(/"/g, '\\"') : '';

const content = `---
title: "${escapedTitle}"
slug: ${slug}
# meta description：60–120 字，概括全文结论，会显示在搜索结果里
description: ""
category: ${category}
# 标签：3–5 个，用于内链聚合与长尾词覆盖
tags: []
pubDate: ${today}
# 改稿后务必更新这一项，它是搜索引擎与 AI 的新鲜度信号
# updatedDate: ${today}
author: ${author}
${source ? `source: "${source}"\n` : ''}${
  args.sourceUrl ? `sourceUrl: "${args.sourceUrl}"\n` : ''
}${client ? `client: "${client}"\n` : ''}# 封面图：填 public 下的路径，如 /images/xxx.jpg；留空则使用自动生成的版式封面
cover: ""
coverAlt: ""
featured: false

# 核心要点：3–6 条，每条是一句完整、自洽的事实陈述，脱离上下文也能读懂。
# 这一块会被生成式引擎直接摘录引用，是 GEO 优化的关键。
keyPoints:
  - ""
  - ""
  - ""

# 常见问题：2–4 条，渲染为可见 FAQ 并输出 FAQPage 结构化数据
faq:
  - q: ""
    a: ""

noindex: false
---

## 第一个小标题

正文从这里开始。小标题建议写成用户会搜的问题形式，一个小标题对应一批长尾查询。

## 第二个小标题

- 数据要标注口径与时间范围
- 涉及企业主体时使用全称
- 引用第三方数据时注明来源
`;

mkdirSync(NEWS_DIR, { recursive: true });
writeFileSync(file, content, 'utf8');

console.log(`已创建：${file}`);
console.log(`\n下一步：`);
console.log(`  1. 填好 frontmatter 里的 description / keyPoints / faq`);
console.log(`  2. 写正文，npm run dev 预览效果`);
console.log(`  3. 提交并推送，GitHub Actions 会自动部署`);
if (!args.slug && makeSlug(args.title) !== slug) {
  console.log(`\n提示：标题是纯中文，自动生成的 slug 不够语义化，建议用 --slug 手动指定。`);
}
