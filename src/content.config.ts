import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { CATEGORY_SLUGS } from './site.config';

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    /** 文章标题，建议 20-32 字，含核心实体与关键词 */
    title: z.string().min(4).max(80),
    /** URL 标识，只用小写字母、数字与连字符 */
    slug: z.string().regex(/^[a-z0-9-]+$/),
    /** meta description，60-120 字，概括全文结论 */
    description: z.string().min(20).max(160),
    /** 栏目 slug，见 site.config.ts */
    category: z.enum(CATEGORY_SLUGS),
    /** 标签，用于内链聚合 */
    tags: z.array(z.string()).default([]),
    /** 发布时间 */
    pubDate: z.coerce.date(),
    /** 最后修改时间；改稿后务必更新，dateModified 是 AI 与搜索的 freshness 信号 */
    updatedDate: z.coerce.date().optional(),
    /** 作者 id，见 site.config.ts 的 AUTHORS */
    author: z.string().default('editorial'),
    /** 消息来源，如「公司公告」「官方新闻稿」「智讯观察采访」 */
    source: z.string().optional(),
    /** 来源链接 */
    sourceUrl: z.string().url().optional(),
    /** 企业/主体名称，用于实体标注与内链聚合 */
    client: z.string().optional(),
    /** 封面图，填 public 下路径；不填则使用自动生成的版式封面 */
    cover: z.string().optional(),
    /** 封面图 alt，必须描述画面内容 */
    coverAlt: z.string().optional(),
    /** 首页头条位 */
    featured: z.boolean().default(false),
    /**
     * GEO 核心：3-6 条可直接被引用的要点。
     * 每条是一句完整、自洽的事实陈述，脱离上下文也能读懂。
     */
    keyPoints: z.array(z.string()).min(3).max(6),
    /** 问答对，渲染为可见 FAQ 并输出 FAQPage 结构化数据 */
    faq: z
      .array(z.object({ q: z.string(), a: z.string() }))
      .default([]),
    /** 设为 true 则不收录 */
    noindex: z.boolean().default(false),
  }),
});

export const collections = { news };
