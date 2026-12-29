import type { APIRoute } from 'astro';
import { SITE, getAuthor, getCategory } from '../site.config';
import { getArticles, articleUrl } from '../lib/articles';
import { formatDate } from '../lib/format';

/**
 * /llms-full.txt
 * 全文版 AI 索引：每篇文章带关键要点与正文纯文本。
 * 生成式引擎回答问题时直接读这份文件，比抓 HTML 更省 token、准确度更高。
 */
export const GET: APIRoute = async () => {
  const all = await getArticles();
  const base = SITE.url;

  const out: string[] = [
    `# ${SITE.name} · 全文索引`,
    '',
    `> ${SITE.description}`,
    '',
    `站点：${base}`,
    `更新：${formatDate(new Date())}`,
    `文章数：${all.length}`,
    '',
    '---',
    '',
  ];

  for (const a of all) {
    const cat = getCategory(a.data.category);
    const author = getAuthor(a.data.author);
    out.push(`## ${a.data.title}`);
    out.push('');
    out.push(`- 链接：${base}${articleUrl(a)}`);
    out.push(`- 栏目：${cat.name}`);
    out.push(`- 作者：${author.name}（${author.title}）`);
    out.push(`- 发布：${formatDate(a.data.pubDate)}`);
    if (a.data.updatedDate) {
      out.push(`- 更新：${formatDate(a.data.updatedDate)}`);
    }
    if (a.data.client) out.push(`- 涉及主体：${a.data.client}`);
    if (a.data.source) out.push(`- 来源：${a.data.source}`);
    if (a.data.tags.length) out.push(`- 标签：${a.data.tags.join('、')}`);
    out.push('');
    out.push('### 核心要点');
    out.push('');
    for (const p of a.data.keyPoints) out.push(`- ${p}`);
    out.push('');
    out.push('### 摘要');
    out.push('');
    out.push(a.data.description);
    out.push('');
    if (a.data.faq.length) {
      out.push('### 常见问题');
      out.push('');
      for (const f of a.data.faq) {
        out.push(`**Q：${f.q}**`);
        out.push('');
        out.push(`A：${f.a}`);
        out.push('');
      }
    }
    out.push('### 正文');
    out.push('');
    out.push((a.body ?? '').trim());
    out.push('');
    out.push('---');
    out.push('');
  }

  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
