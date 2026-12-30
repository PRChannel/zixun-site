import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { SITE, getCategory } from '../../../site.config';
import { getArticles } from '../../../lib/articles';
import { formatDate } from '../../../lib/format';

/**
 * OG 图片：1200×630 静态分享图。
 * 微信/QQ 等平台常把 OG 图居中裁成 1:1 缩略图（取 x=285..915），
 * 因此全部关键信息都排布在中央 600px 安全区内，任何裁切比例都不丢字。
 */

const W = 1200;
const H = 630;
const SAFE_W = 600;
const TEXT_W = SAFE_W - 48;

const FONT_SERIF =
  "Songti SC, STSong, 'Noto Serif CJK SC', 'Source Han Serif SC', 'Noto Sans CJK SC', SimSun, serif";
const FONT_SANS =
  "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Source Han Sans SC', 'Microsoft YaHei', sans-serif";

const isLatin = (ch: string) => /[A-Za-z0-9\s.,%\-]/.test(ch);
const charUnit = (ch: string) => (isLatin(ch) ? 0.55 : 1);
const textUnits = (text: string) => {
  let u = 0;
  for (const ch of text) u += charUnit(ch);
  return u;
};

/** 逐字换行：中日韩按字断，西文按词不拆 */
function wrap(text: string, maxUnits: number): string[] {
  const lines: string[] = [];
  let line = '';
  let units = 0;
  const tokens = text.match(/[A-Za-z0-9\s.,%\-]+|[^A-Za-z0-9\s.,%\-]/g) ?? [];
  for (const tk of tokens) {
    const w = textUnits(tk);
    if (units + w > maxUnits && line) {
      lines.push(line.trim());
      line = '';
      units = 0;
    }
    line += tk;
    units += w;
  }
  if (line.trim()) lines.push(line.trim());

  // 中文避头尾：闭合标点不留行首，开括号不留行尾
  const closing = /^[）」』》，。：；！？、%.,]/;
  const opening = /[（「『《]$/;
  for (let i = 1; i < lines.length; i++) {
    if (closing.test(lines[i]) && lines[i - 1]) {
      const ch = lines[i][0];
      lines[i] = lines[i].slice(1).trim();
      lines[i - 1] += ch;
    }
    if (opening.test(lines[i - 1]) && lines[i]) {
      const ch = lines[i - 1].slice(-1);
      lines[i - 1] = lines[i - 1].slice(0, -1).trim();
      lines[i] = ch + lines[i];
    }
  }
  return lines.filter(Boolean);
}

const TITLE_TOP = 216;
const TITLE_BOTTOM = 522;
const MAX_LINES = 3;

/** 均衡换行，避免末行孤字 */
function balancedWrap(title: string, maxUnits: number): string[] {
  const greedy = wrap(title, maxUnits);
  if (greedy.length < 2) return greedy;

  let best = greedy;
  let bestRatio = textUnits(greedy[greedy.length - 1]) / textUnits(greedy[0]);

  for (let i = 1; i <= 12; i++) {
    const width = maxUnits * Math.pow(0.94, i);
    const candidate = wrap(title, width);
    if (candidate.length !== greedy.length) break;
    const ratio =
      textUnits(candidate[candidate.length - 1]) / textUnits(candidate[0]);
    if (ratio > bestRatio) {
      best = candidate;
      bestRatio = ratio;
    }
  }
  return best;
}

function layoutTitle(title: string) {
  for (const fontSize of [46, 42, 38, 34, 30]) {
    const lines = balancedWrap(title, TEXT_W / fontSize);
    if (lines.length <= MAX_LINES) {
      return { fontSize, lines, truncated: false };
    }
  }
  const fontSize = 30;
  const lines = balancedWrap(title, TEXT_W / fontSize).slice(0, MAX_LINES);
  const last = lines[MAX_LINES - 1];
  lines[MAX_LINES - 1] = last.slice(0, Math.max(1, last.length - 1)) + '…';
  return { fontSize, lines, truncated: true };
}

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function renderSvg(opts: {
  title: string;
  meta: string;
  category: string;
}): string {
  const { title, meta, category } = opts;
  const { fontSize, lines } = layoutTitle(title);
  const lineHeight = fontSize * 1.34;
  const blockHeight = lines.length * lineHeight;
  const blockTop =
    TITLE_TOP + Math.max(0, (TITLE_BOTTOM - TITLE_TOP - blockHeight) / 2);
  const firstBaseline = blockTop + fontSize * 0.86;

  // 朱印 + 站名：整组居中于 x=600
  const sealSize = 44;
  const brandGap = 14;
  const nameW = textUnits(SITE.name) * 28;
  const brandStart = (W - (sealSize + brandGap + nameW)) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#ffffff"/>
  <rect width="${W}" height="8" fill="#bf1428"/>

  <g transform="translate(${brandStart.toFixed(1)}, 96)">
    <rect width="${sealSize}" height="${sealSize}" fill="#bf1428"/>
    <rect x="2.5" y="2.5" width="${sealSize - 5}" height="${sealSize - 5}" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.75"/>
    <text x="${sealSize / 2}" y="32" text-anchor="middle" font-family="${FONT_SERIF}" font-size="26" font-weight="700" fill="#ffffff">观</text>
  </g>
  <text x="${(brandStart + sealSize + brandGap).toFixed(1)}" y="129" font-family="${FONT_SERIF}" font-size="28" font-weight="700" letter-spacing="2" fill="#111111">${esc(SITE.name)}</text>

  <line x1="450" y1="176" x2="750" y2="176" stroke="#e4e4e4" stroke-width="1"/>

  ${lines
    .map(
      (l, i) =>
        `<text x="${W / 2}" y="${(firstBaseline + i * lineHeight).toFixed(1)}" text-anchor="middle" font-family="${FONT_SERIF}" font-size="${fontSize}" font-weight="700" fill="#111111">${esc(l)}</text>`,
    )
    .join('')}

  <line x1="564" y1="546" x2="636" y2="546" stroke="#bf1428" stroke-width="2"/>
  <text x="${W / 2}" y="582" text-anchor="middle" font-family="${FONT_SANS}" font-size="18" fill="#737373">${esc(category)} · ${esc(meta)}</text>
</svg>`;
}

export async function getStaticPaths() {
  const all = await getArticles();
  return [
    { params: { slug: 'default' }, props: { kind: 'default' as const } },
    ...all.map((a) => ({
      params: { slug: a.data.slug },
      props: { kind: 'article' as const, article: a },
    })),
  ];
}

export const GET: APIRoute = async ({ props }) => {
  let svg: string;

  if (props.kind === 'default') {
    svg = renderSvg({
      title: SITE.tagline,
      category: '独立第三方资讯媒体',
      meta: '企业新闻稿与行业观察',
    });
  } else {
    const a = props.article;
    const cat = getCategory(a.data.category);
    svg = renderSvg({
      title: a.data.title,
      category: cat.name,
      meta: formatDate(a.data.pubDate),
    });
  }

  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
