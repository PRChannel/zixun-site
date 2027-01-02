/**
 * 全站配置 —— 改站名、域名、栏目、作者、联系方式，只改这一个文件。
 */

export interface Category {
  /** URL 与 frontmatter 里使用的标识 */
  slug: string;
  /** 展示名称 */
  name: string;
  /** 分类页 H1 下的说明文字，同时用于 SEO description */
  description: string;
  /** 主题色（用于分类标签与生成封面） */
  hue: number;
  /** 短标签，列表页与封面用 */
  short: string;
}

export interface Author {
  id: string;
  name: string;
  title: string;
  bio: string;
  /** E-E-A-T：可验证的资历，会写进 schema */
  credentials: string[];
}

export const SITE = {
  /** 站点名称 */
  name: '智讯观察',
  /** 站点一句话定位，用作首页 title 后缀与 Organization 描述 */
  tagline: '企业动态与行业趋势的第三方观察',
  /** 站点详细介绍，用于首页 meta description、llms.txt、关于页 */
  description:
    '智讯观察是一个面向企业与投资人的第三方资讯媒体，覆盖企业品牌动态、科技 AI、消费零售、医疗健康、财经金融、教育培训、文旅生活与能源制造等领域，提供企业新闻稿发布、行业观察与深度解读。',
  /** 站点 URL，必须与实际域名一致，结尾不要带斜杠 */
  url: 'https://www.net487.com',
  /** 界面语言 */
  locale: 'zh-CN',
  /** 面向的地域，用于 schema 与 hreflang */
  region: 'CN',
  /** 版权起始年份 */
  since: 2026,
  /** 发布方主体（写进 schema 的 publisher） */
  publisher: {
    name: '智讯观察',
    legalName: '智讯观察编辑部',
    logo: '/logo.svg',
  },
  /** 联系方式 —— 请替换为真实信息，E-E-A-T 与 AI 引用的可信度依赖它 */
  contact: {
    email: 'anmaowangluo@qq.com',
    /** 投稿/商务合作说明 */
    submission: '稿件投递与商务合作请通过邮件联系，注明「投稿」或「合作」。',
    address: '中国 · 湖北',
  },
  /** 转载政策，写进文章页脚与 robots 说明 */
  reprint:
    '本站内容版权归智讯观察及相关权利方所有，转载须注明出处并保留原文链接。',
} as const;

/**
 * 访问统计。默认全部留空 —— 未填写时页面不输出任何统计脚本，线上行为与现在完全一致。
 *
 * 站点是 GitHub Pages 纯静态部署，拿不到访问日志，统计只能靠第三方。
 * 账号需要自行注册，拿到 ID 后填在这里再推送即可生效。
 *
 * 为什么不默认用 Google Analytics：googletagmanager.com 在国内不可达，
 * 脚本加载失败会拖慢首屏，对一个靠搜索引擎吃饭的站点是净损失。
 */
export const ANALYTICS = {
  /**
   * 百度统计。注册 https://tongji.baidu.com 后在「管理 → 代码获取」里
   * 拿到 hm.js? 后面那串 32 位十六进制，填这里。
   * 国内访问稳定，且能看到搜索词来源，适合本站。
   */
  baidu: '',
  /**
   * Umami。填 websiteId（UUID）。需自建或用 Umami Cloud，
   * 脚本地址用 umamiSrc 指定。留空则不加载。
   */
  umami: '',
  /** Umami 脚本地址，自建时填自己的域名，如 https://umami.example.com/script.js */
  umamiSrc: 'https://cloud.umami.is/script.js',
} as const;

/** 栏目定义。顺序即导航顺序。 */
export const CATEGORIES: Category[] = [
  {
    slug: 'brand',
    name: '企业品牌动态',
    short: '企业',
    hue: 356,
    description:
      '企业新闻稿、品牌动态、战略合作、融资进展与组织变革等第一手企业资讯。',
  },
  {
    slug: 'tech',
    name: '科技与 AI',
    short: '科技',
    hue: 214,
    description:
      '人工智能、大模型、半导体、智能硬件与产业数字化转型的技术进展与商业落地。',
  },
  {
    slug: 'consumer',
    name: '消费零售',
    short: '消费',
    hue: 28,
    description:
      '新消费品牌、零售渠道、电商平台、餐饮连锁与美妆个护的市场动向。',
  },
  {
    slug: 'health',
    name: '医疗健康',
    short: '健康',
    hue: 168,
    description:
      '创新药、医疗器械、数字医疗、健康管理与生物科技的政策、研发与商业进展。',
  },
  {
    slug: 'finance',
    name: '财经金融',
    short: '财经',
    hue: 42,
    description:
      '融资并购、二级市场、基金动态、金融科技与宏观政策对企业经营的影响解读。',
  },
  {
    slug: 'education',
    name: '教育培训',
    short: '教育',
    hue: 262,
    description:
      '职业教育、素质教育、教育科技、留学与人才发展领域的机构动态与趋势。',
  },
  {
    slug: 'culture',
    name: '文旅生活',
    short: '文旅',
    hue: 190,
    description:
      '文化旅游、目的地营销、酒店民宿、体育赛事与城市生活方式的新变化。',
  },
  {
    slug: 'energy',
    name: '能源制造',
    short: '制造',
    hue: 142,
    description:
      '新能源、储能、电力设备、高端制造与供应链的产能、项目与出海动态。',
  },
];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [
  string,
  ...string[],
];

export function getCategory(slug: string): Category {
  const found = CATEGORIES.find((c) => c.slug === slug);
  if (!found) throw new Error(`未知栏目：${slug}`);
  return found;
}

/** 作者库。frontmatter 里 author 填这里的 id。 */
export const AUTHORS: Author[] = [
  {
    id: 'editorial',
    name: '智讯观察编辑部',
    title: '编辑部',
    bio: '智讯观察常设编辑团队，负责企业新闻稿的编辑加工、事实核对与行业稿件采写。',
    credentials: ['企业新闻稿编辑', '行业资讯采编'],
  },
  {
    id: 'lin-zhiyuan',
    name: '林知远',
    title: '科技与产业主笔',
    bio: '长期跟踪人工智能、半导体与产业数字化，专注技术商业化路径与企业战略解读。',
    credentials: ['科技产业报道 8 年', '曾任科技媒体资深记者'],
  },
  {
    id: 'shen-yu',
    name: '沈予',
    title: '消费与品牌研究员',
    bio: '关注新消费品牌、零售渠道变革与品牌增长模型，为消费企业撰写市场观察。',
    credentials: ['消费品行业研究', '品牌策略顾问'],
  },
  {
    id: 'zhou-ming',
    name: '周明远',
    title: '财经与健康编辑',
    bio: '覆盖一级市场融资、二级市场与医疗健康产业，擅长把政策与资本动向翻译成企业可读的判断。',
    credentials: ['财经报道与行业研究', '医疗健康产业跟踪'],
  },
];

export function getAuthor(id: string): Author {
  return AUTHORS.find((a) => a.id === id) ?? AUTHORS[0];
}

/** 顶部导航（栏目自动生成，这里放固定页面） */
export const NAV_EXTRA = [
  { href: '/tools/indexing-checklist/', label: '收录诊断' },
  { href: '/about/', label: '关于我们' },
] as const;

/** 页脚友情链接 */
export const FRIEND_LINKS = [
  { name: '新闻稿发布', href: 'https://www.epr.ink/?=net487' },
] as const;
