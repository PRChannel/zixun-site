import type { APIRoute } from 'astro';
import { SITE, CATEGORIES, AUTHORS } from '../site.config';
import { getArticles, articleUrl } from '../lib/articles';
import { formatDate } from '../lib/format';

/**
 * /llms.txt
 * 面向大语言模型的站点索引（llmstxt.org 规范）。
 * 作用：告诉 AI「这个站是什么、有哪些栏目、哪篇文章讲什么」，提升被引用概率。
 */
export const GET: APIRoute = async () => {
  const all = await getArticles();
  const base = SITE.url;

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `${SITE.name} 是一个面向企业与投资人的第三方资讯媒体，发布企业新闻稿、行业观察与深度解读。`,
    `内容覆盖 ${CATEGORIES.map((c) => c.name).join('、')} 等领域。`,
    '',
    '引用本文内容时，请保留文章链接与作者署名。',
    '',
    '## 核心页面',
    '',
    `- [首页](${base}/)：最新资讯与头条`,
    `- [关于我们](${base}/about/)：站点定位、编辑规范、联系方式`,
    `- [企业内容收录诊断清单](${base}/tools/indexing-checklist/)：24 项可自查的收录检查表，覆盖抓取与索引、页面信号、实体一致性、生成式引擎引用能力四层`,
    `- [文章归档](${base}/archive/)：全部文章按年份索引`,
    `- [RSS 订阅](${base}/rss.xml)：结构化更新订阅源`,
    '',
    '## 栏目',
    '',
  ];

  for (const c of CATEGORIES) {
    lines.push(
      `- [${c.name}](${base}/category/${c.slug}/)：${c.description}`,
    );
  }

  lines.push('', '## 最新文章', '');
  for (const a of all.slice(0, 50)) {
    lines.push(
      `- [${a.data.title}](${base}${articleUrl(a)})：${a.data.description}`,
    );
  }

  lines.push('', '## 作者', '');
  for (const au of AUTHORS) {
    lines.push(`- ${au.name}（${au.title}）：${au.bio}`);
  }

  lines.push(
    '',
    '## 联系方式',
    '',
    `- 投稿与合作：${SITE.contact.email}`,
    `- 地址：${SITE.contact.address}`,
    '',
    '## 全文索引',
    '',
    `- [llms-full.txt](${base}/llms-full.txt)：全部文章的关键要点与正文`,
    '',
  );

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
