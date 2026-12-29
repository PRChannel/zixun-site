// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './src/site.config';

// https://astro.build/config
export default defineConfig({
  // canonical / sitemap / RSS 全部依赖这个值
  site: SITE.url,
  // GitHub Pages + 自定义域名，部署在根路径
  base: '/',
  // 统一用目录式 URL（/news/xxx/），避免同一内容出现多个可访问地址
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      // 给 Google 与 AI 引擎的 lastmod 信号
      lastmod: new Date(),
      changefreq: 'daily',
      priority: 0.7,
      serialize(item) {
        if (item.url === SITE.url + '/') return { ...item, priority: 1.0 };
        if (item.url.includes('/category/')) return { ...item, priority: 0.8 };
        if (item.url.includes('/tag/')) return { ...item, priority: 0.6 };
        if (item.url.includes('/news/')) return { ...item, priority: 0.9 };
        return item;
      },
    }),
  ],
  markdown: {
    shikiConfig: { theme: 'github-light' },
  },
  compressHTML: true,
});
