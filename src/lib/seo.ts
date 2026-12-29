import { SITE, getAuthor, getCategory } from '../site.config';
import type { Article } from './articles';
import { articleUrl, describe, readingMinutes, wordCount } from './articles';
import { isoDateTime } from './format';

const abs = (path: string) => new URL(path, SITE.url + '/').href;

export const OG_IMAGE = (slug: string) => `/og/${slug}.png`;

/** 站点级实体：Organization + WebSite。首页与关于页使用。 */
export function siteGraph() {
  const org = {
    '@type': 'NewsMediaOrganization',
    '@id': SITE.url + '/#organization',
    name: SITE.publisher.name,
    legalName: SITE.publisher.legalName,
    url: SITE.url + '/',
    description: SITE.description,
    logo: {
      '@type': 'ImageObject',
      url: abs(SITE.publisher.logo),
      width: 512,
      height: 512,
    },
    email: SITE.contact.email,
    address: {
      '@type': 'PostalAddress',
      addressRegion: SITE.contact.address,
      addressCountry: SITE.region,
    },
    knowsAbout: [
      '企业新闻稿发布',
      '品牌传播',
      '人工智能',
      '消费零售',
      '医疗健康',
      '财经金融',
      '教育培训',
      '文化旅游',
      '能源制造',
    ],
  };

  const website = {
    '@type': 'WebSite',
    '@id': SITE.url + '/#website',
    url: SITE.url + '/',
    name: SITE.name,
    description: SITE.description,
    inLanguage: SITE.locale,
    publisher: { '@id': SITE.url + '/#organization' },
  };

  return { '@context': 'https://schema.org', '@graph': [org, website] };
}

/** 文章页：NewsArticle + BreadcrumbList (+ FAQPage) */
export function articleGraph(article: Article) {
  const d = describe(article);
  const url = abs(d.url);
  const image = abs(OG_IMAGE(article.data.slug));
  const author = getAuthor(article.data.author);
  const category = getCategory(article.data.category);

  const newsArticle = {
    '@type': 'NewsArticle',
    '@id': url + '#article',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    headline: article.data.title,
    description: article.data.description,
    image: [{ '@type': 'ImageObject', url: image, width: 1200, height: 630 }],
    datePublished: isoDateTime(article.data.pubDate),
    dateModified: isoDateTime(article.data.updatedDate ?? article.data.pubDate),
    inLanguage: SITE.locale,
    articleSection: category.name,
    keywords: article.data.tags.join(','),
    /** 让生成式引擎能直接抽取要点摘要 */
    abstract: article.data.keyPoints.join(' '),
    wordCount: wordCount(article),
    timeRequired: `PT${readingMinutes(article)}M`,
    isAccessibleForFree: true,
    author: {
      '@type': 'Person',
      name: author.name,
      jobTitle: author.title,
      description: author.bio,
      knowsAbout: author.credentials,
    },
    publisher: { '@id': SITE.url + '/#organization' },
    ...(article.data.client
      ? {
          about: {
            '@type': 'Organization',
            name: article.data.client,
          },
        }
      : {}),
    ...(article.data.source
      ? {
          sourceOrganization: { '@type': 'Organization', name: article.data.source },
        }
      : {}),
    ...(article.data.sourceUrl
      ? { citation: article.data.sourceUrl, isBasedOn: article.data.sourceUrl }
      : {}),
  };

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': url + '#breadcrumb',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首页', item: SITE.url + '/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: category.name,
        item: abs(`/category/${category.slug}/`),
      },
      { '@type': 'ListItem', position: 3, name: article.data.title, item: url },
    ],
  };

  const graph: Record<string, unknown>[] = [newsArticle, breadcrumb];

  if (article.data.faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': url + '#faq',
      mainEntity: article.data.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** 列表页：CollectionPage + ItemList + BreadcrumbList */
export function listGraph(opts: {
  name: string;
  description: string;
  path: string;
  articles: Article[];
  breadcrumbs: { name: string; path: string }[];
}) {
  const url = abs(opts.path);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'CollectionPage',
      '@id': url + '#collection',
      url,
      name: opts.name,
      description: opts.description,
      inLanguage: SITE.locale,
      isPartOf: { '@id': SITE.url + '/#website' },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: opts.articles.length,
        itemListOrder: 'https://schema.org/ItemListOrderDescending',
        itemListElement: opts.articles.map((a, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: abs(articleUrl(a)),
          name: a.data.title,
        })),
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': url + '#breadcrumb',
      itemListElement: opts.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: abs(b.path),
      })),
    },
  ];
  return { '@context': 'https://schema.org', '@graph': graph };
}
