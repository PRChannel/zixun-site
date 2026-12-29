import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '../site.config';
import { getArticles, articleUrl } from '../lib/articles';

export const GET: APIRoute = async (context) => {
  const all = await getArticles();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site ?? SITE.url,
    trailingSlash: true,
    items: all.map((a) => ({
      title: a.data.title,
      description: a.data.description,
      pubDate: a.data.pubDate,
      link: articleUrl(a),
      categories: [a.data.category, ...a.data.tags],
      author: `${SITE.contact.email} (${SITE.name})`,
    })),
    customData: `<language>zh-cn</language>`,
  });
};
