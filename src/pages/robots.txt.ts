import type { APIRoute } from 'astro';
import { SITE } from '../site.config';

/**
 * robots.txt
 * 明确放行主流搜索与生成式引擎爬虫。
 * GEO 的前提是「能被抓到」——很多站点默认把 AI 爬虫挡在门外，等于放弃 AI 搜索流量。
 */
export const GET: APIRoute = () => {
  const body = `# ${SITE.name}
# ${SITE.url}

User-agent: *
Allow: /
Disallow: /og/

# ---- 搜索引擎 ----
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Baiduspider
Allow: /

User-agent: Sogou web spider
Allow: /

User-agent: Bytespider
Allow: /

# ---- 生成式引擎（GEO）----
# OpenAI：ChatGPT 搜索与引用
User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: GPTBot
Allow: /

# Anthropic：Claude 搜索与引用
User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: anthropic-ai
Allow: /

# Perplexity
User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

# Google Gemini / AI Overviews
User-agent: Google-Extended
Allow: /

# Apple Intelligence
User-agent: Applebot-Extended
Allow: /

# 字节豆包 / 其他中文 AI 搜索
User-agent: DoubaoBot
Allow: /

User-agent: DeepSeekBot
Allow: /

# Common Crawl：多数大模型的训练语料来源
User-agent: CCBot
Allow: /

Sitemap: ${SITE.url}/sitemap-index.xml
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
