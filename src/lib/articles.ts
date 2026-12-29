import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, getCategory, getAuthor } from '../site.config';

export type Article = CollectionEntry<'news'>;

/** 全部可收录文章，按发布时间倒序 */
export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('news', ({ data }) => !data.noindex);
  return all.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}

/** 文章正文纯文本（用于字数、摘要、llms.txt） */
export function getBody(article: Article): string {
  return (article.body ?? '').replace(/\s+/g, ' ').trim();
}

/** 中文字数估算 */
export function wordCount(article: Article): number {
  const body = article.body ?? '';
  const cjk = (body.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  const latin = (body.match(/[A-Za-z0-9]+/g) ?? []).length;
  return cjk + latin;
}

/** 预计阅读分钟数，中文按 400 字/分钟 */
export function readingMinutes(article: Article): number {
  return Math.max(1, Math.round(wordCount(article) / 400));
}

/** 文章固定链接 */
export function articleUrl(article: Article): string {
  return `/news/${article.data.slug}/`;
}

/**
 * 相关文章：同栏目 +3，共享标签每个 +2，同主体 +2，按分值排序。
 * 内链是 SEO 与 AI 抓取路径的核心，务必保证每篇都有出口。
 */
export function getRelated(
  current: Article,
  all: Article[],
  limit = 3,
): Article[] {
  const tags = new Set(current.data.tags);
  const scored = all
    .filter((a) => a.data.slug !== current.data.slug)
    .map((a) => {
      let score = 0;
      if (a.data.category === current.data.category) score += 3;
      for (const t of a.data.tags) if (tags.has(t)) score += 2;
      if (current.data.client && a.data.client === current.data.client)
        score += 2;
      return { a, score };
    })
    .filter((x) => x.score > 0)
    .sort(
      (x, y) =>
        y.score - x.score ||
        y.a.data.pubDate.valueOf() - x.a.data.pubDate.valueOf(),
    );
  return scored.slice(0, limit).map((x) => x.a);
}

/** 按栏目分组，栏目顺序跟随 site.config */
export async function getArticlesByCategory(): Promise<
  { category: (typeof CATEGORIES)[number]; articles: Article[] }[]
> {
  const all = await getArticles();
  return CATEGORIES.map((category) => ({
    category,
    articles: all.filter((a) => a.data.category === category.slug),
  }));
}

/** 标签聚合 */
export async function getTagMap(): Promise<Map<string, Article[]>> {
  const all = await getArticles();
  const map = new Map<string, Article[]>();
  for (const a of all) {
    for (const t of a.data.tags) {
      const list = map.get(t) ?? [];
      list.push(a);
      map.set(t, list);
    }
  }
  return map;
}

/** 供 JSON-LD / llms.txt 使用的规范信息 */
export function describe(article: Article) {
  return {
    url: articleUrl(article),
    title: article.data.title,
    description: article.data.description,
    category: getCategory(article.data.category),
    author: getAuthor(article.data.author),
    pubDate: article.data.pubDate,
    updatedDate: article.data.updatedDate ?? article.data.pubDate,
    keyPoints: article.data.keyPoints,
    client: article.data.client,
    source: article.data.source,
  };
}
