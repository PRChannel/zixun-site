import type { APIRoute } from 'astro';
import { getArticles, articleUrl, getBody } from '../lib/articles';
import { getCategory } from '../site.config';

/**
 * 站内搜索索引。
 * 只输出标题、摘要、标签、企业主体与正文纯文本，供 /search/ 页客户端检索。
 */
export const GET: APIRoute = async () => {
  const all = await getArticles();
  const items = all.map((a) => ({
    t: a.data.title,
    d: a.data.description,
    u: articleUrl(a),
    c: getCategory(a.data.category).name,
    g: a.data.tags,
    e: a.data.client ?? '',
    b: getBody(a).slice(0, 1200),
  }));

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
