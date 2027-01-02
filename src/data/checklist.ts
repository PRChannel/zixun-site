/**
 * 企业内容收录诊断清单 —— 24 项检查的唯一数据源。
 * 页面 /tools/indexing-checklist/ 渲染与计分都读这里，改文案只改这一处。
 */

export interface CheckItem {
  /** 检查项标题 */
  t: string;
  /** 判定方法，写明具体动作 */
  h: string;
  /** 阻断项：任一不通过时整体分数不再有意义 */
  blocker?: boolean;
  /**
   * 不计分项：仍然列出并可判定，但不计入总分。
   * 用于「做了无害、但缺乏证据表明有效」的检查项，避免把未经证实的做法
   * 包装成评分依据。
   */
  unscored?: boolean;
}

export interface CheckGroup {
  name: string;
  /** 该组在总分中的权重，四个组相加为 100 */
  weight: number;
  desc: string;
  items: CheckItem[];
}

export const CHECK_GROUPS: CheckGroup[] = [
  {
    name: '抓取与索引',
    weight: 30,
    desc: '决定搜索引擎能不能拿到这个页面。这一层不通过，后面三层做得再好也无效。',
    items: [
      {
        t: 'robots.txt 未屏蔽新闻与文章目录',
        h: '访问 <code>域名/robots.txt</code>，确认没有 <code>Disallow: /news/</code> 之类的规则，站点地图地址已声明。',
        blocker: true,
      },
      {
        t: '新闻页无需登录、无地区限制',
        h: '用无痕窗口打开一篇新闻稿，若要求登录或返回地区限制提示，搜索引擎同样抓不到。',
        blocker: true,
      },
      {
        t: '站点有 XML 站点地图且包含新闻页',
        h: '访问 <code>域名/sitemap.xml</code> 或 <code>sitemap-index.xml</code>，确认新闻页地址在列表中。',
      },
      {
        t: '文章地址固定，不含随机参数或日期戳',
        h: '同一篇稿件的地址应长期不变。带随机串或每次发布都变的地址，会让权重无法累积。',
      },
      {
        t: '页面首屏是服务端输出的 HTML，不是纯前端渲染',
        h: '在浏览器里禁用 JavaScript 后刷新，正文应仍然可见。纯前端渲染的页面多数爬虫拿不到内容。',
      },
      {
        t: '新闻列表有分页或「更多」，历史稿件可被遍历',
        h: '只展示最新五条且无翻页入口的列表页，会让旧稿件失去被抓取的路径。',
      },
    ],
  },
  {
    name: '页面信号',
    weight: 28,
    desc: '决定单篇稿件的标题、摘要、时间与结构是否被正确理解。',
    items: [
      {
        t: '标题含企业全称与事件核心动词，20–32 字',
        h: '「某某公司发布新一代储能系统，量产成本下降 30%」优于「赋能行业新未来」。',
      },
      {
        t: '有独立的页面描述，60–120 字',
        h: '查看页面源代码中的 <code>&lt;meta name="description"&gt;</code>，不应是正文首句的机械截断。',
      },
      {
        t: '有规范链接标签，指向自身地址',
        h: '源码中应存在 <code>&lt;link rel="canonical"&gt;</code>，且地址与当前页面一致。',
      },
      {
        t: '有新闻或文章类型的结构化数据',
        h: '源码中搜索 <code>application/ld+json</code>，应包含 <code>"@type": "NewsArticle"</code>。',
      },
      {
        t: '有发布时间与修改时间',
        h: '结构化数据中应同时有 <code>datePublished</code> 与 <code>dateModified</code>，改稿后更新后者。',
      },
      {
        t: '正文用小标题切分，不是一整段',
        h: '至少 2–4 个 <code>&lt;h2&gt;</code>，每个小标题回答一个问题。',
      },
      {
        t: '数据标注了统计口径与时间范围',
        h: '「2026 年第三季度营收同比增长 30%」优于「增长 30%」。无口径的数字在传播中会被引成错误版本。',
      },
    ],
  },
  {
    name: '实体一致性',
    weight: 22,
    desc: '决定搜索引擎与生成式引擎能否确认「这些页面说的是同一家企业」。',
    items: [
      {
        t: '企业名称在站内各处写法一致',
        h: '页脚、关于页、联系页、稿件正文中的企业名称应完全一致，并与工商登记全称对齐。',
      },
      {
        t: '有企业主体的结构化数据，含标识与联系方式',
        h: '源码中应存在 <code>"@type": "Organization"</code>，含企业名称、logo、邮箱或地址。',
      },
      {
        t: '联系方式是可抓取的文字，不是图片',
        h: '邮箱、电话、地址写在 HTML 里。做成图片的联系信息无法被索引，也无法被生成式引擎引用。',
      },
      {
        t: '图片有替代文本描述',
        h: '正文配图与 logo 的 <code>alt</code> 属性应描述画面内容，不是空值或文件名。',
      },
      {
        t: '品牌名、简称、英文名有对应关系说明',
        h: '首次出现时用「全称（以下简称某某）」的写法，英文名与简称在站内保持同一套。',
      },
    ],
  },
  {
    name: '生成式引擎引用能力',
    weight: 20,
    desc: '决定生成式引擎在回答用户问题时，是否愿意引用你的内容。这一层目前多数企业站点为零。',
    items: [
      {
        t: '开头提供 3–6 条自洽的事实要点',
        h: '每条脱离上下文也能读懂，生成式引擎才能直接摘录而不产生歧义。',
      },
      {
        t: 'robots.txt 放行主流生成式引擎爬虫',
        h: '未屏蔽 GPTBot、ClaudeBot、PerplexityBot、DoubaoBot、DeepSeekBot 等。',
      },
      {
        t: '有 llms.txt 或等价的机器可读站点说明',
        h: '访问 <code>域名/llms.txt</code>，应说明站点是什么、有哪些栏目、关键页面在哪里。<strong>本项不计分</strong>：Google 搜索已明确不使用该文件，公开研究也未发现部署它与 AI 引用频次存在关联。它成本极低、做了无害，但不该被当成评分依据。',
        unscored: true,
      },
      {
        t: '关键事实是文字，不是图片里的文字或扫描件',
        h: '核心数据写在 HTML 正文里。放在图片或 PDF 扫描件中的信息，生成式引擎拿不到。',
      },
      {
        t: '站内文章之间有内链',
        h: '列表页、标签聚合、相关阅读构成网络，单篇文章不应是孤岛。',
      },
      {
        t: '有 RSS 或其他订阅出口',
        h: '访问 <code>域名/rss.xml</code>，应返回最近稿件列表。',
      },
    ],
  },
];

/** 检查项总数 */
export const CHECK_TOTAL = CHECK_GROUPS.reduce((n, g) => n + g.items.length, 0);

/** 扁平化后的序号，渲染与计分共用，保证编号一致 */
export const CHECK_ITEMS = CHECK_GROUPS.flatMap((g, gi) =>
  g.items.map((item, ii) => ({
    key: `${gi}-${ii}`,
    no: CHECK_GROUPS.slice(0, gi).reduce((n, x) => n + x.items.length, 0) + ii + 1,
    group: g.name,
    ...item,
  })),
);
