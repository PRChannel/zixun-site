import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { SITE, getCategory } from '../../site.config';
import { getArticles } from '../../lib/articles';
import { formatDate } from '../../lib/format';

/**
 * OG 图片：为每篇文章生成 1200×630 的社交分享图。
 * 好处：分享到微信/微博/X/飞书时有图；Google 与 AI 引擎也有可引用的 image 实体。
 * 构建时用 sharp 渲染，产物是静态 PNG，不占用运行时。
 */

const W = 1200;
const H = 630;

/** 左右安全边距 */
const PAD = 80;
const CONTENT_W = W - PAD * 2;

const FONT_SANS =
  "PingFang SC, Hiragino Sans GB, 'Noto Sans CJK SC', 'Source Han Sans SC', 'Microsoft YaHei', sans-serif";
const FONT_SERIF =
  "Songti SC, STSong, 'Noto Serif CJK SC', 'Source Han Serif SC', SimSun, serif";

/** 字符宽度单位：中日韩按 1，西文按 0.55 */
const isLatin = (ch: string) => /[A-Za-z0-9\s.,%\-]/.test(ch);
const charUnit = (ch: string) => (isLatin(ch) ? 0.55 : 1);

function textUnits(text: string): number {
  let u = 0;
  for (const ch of text) u += charUnit(ch);
  return u;
}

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
  return lines;
}

/** 标题区可用高度（栏目标签下方到页脚上方） */
const TITLE_TOP = 232;
const TITLE_BOTTOM = 500;
const MAX_LINES = 3;

/**
 * 均衡换行：SVG 没有 text-wrap: balance，手动实现。
 * 先按最大宽度贪心换行，若末行过短（孤字），逐步收窄行宽重排，
 * 在行数不变的前提下取末行占比最饱满的一版。
 */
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
  for (const fontSize of [76, 68, 62, 56, 50]) {
    const maxUnits = CONTENT_W / fontSize;
    const lines = balancedWrap(title, maxUnits);
    if (lines.length <= MAX_LINES) {
      return { fontSize, lines, truncated: false };
    }
  }
  // 仍然超长：最小字号截断
  const fontSize = 50;
  const lines = balancedWrap(title, CONTENT_W / fontSize).slice(0, MAX_LINES);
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
  category: string;
  meta: string;
  hue: number;
  seed: number;
}): string {
  const { title, category, meta, hue, seed } = opts;

  const { fontSize, lines } = layoutTitle(title);
  const lineHeight = fontSize * 1.34;
  const blockHeight = lines.length * lineHeight;
  // 标题块在可用区域内垂直居中
  const blockTop =
    TITLE_TOP + Math.max(0, (TITLE_BOTTOM - TITLE_TOP - blockHeight) / 2);
  // 首行基线 = 块顶 + 上行高度
  const firstBaseline = blockTop + fontSize * 0.86;

  const chipTextW = textUnits(category) * 24;
  const chipW = chipTextW + 44;

  const cx1 = 880 + (seed % 160);
  const cy1 = 120 + ((seed >> 3) % 120);
  const r1 = 240 + ((seed >> 5) % 120);
  const cx2 = 700 + ((seed >> 7) % 200);
  const cy2 = 480 + ((seed >> 9) % 100);
  const r2 = 150 + ((seed >> 11) % 90);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(${hue} 46% 18%)"/>
      <stop offset="100%" stop-color="hsl(${(hue + 30) % 360} 52% 10%)"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="hsl(${hue} 80% 62%)" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="hsl(${hue} 80% 62%)" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>

  <g stroke="#ffffff" stroke-opacity="0.05" stroke-width="1">
    ${Array.from({ length: 25 }, (_, i) => `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="${H}"/>`).join('')}
    ${Array.from({ length: 14 }, (_, i) => `<line x1="0" y1="${i * 50}" x2="${W}" y2="${i * 50}"/>`).join('')}
  </g>

  <circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="url(#glow)"/>
  <circle cx="${cx2}" cy="${cy2}" r="${r2}" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="2"/>
  <circle cx="${cx2}" cy="${cy2}" r="${r2 * 0.6}" fill="none" stroke="#fff" stroke-opacity="0.1" stroke-width="2"/>

  <rect x="0" y="0" width="${W}" height="10" fill="hsl(${hue} 70% 55%)"/>

  <g>
    <rect x="${PAD}" y="76" width="34" height="34" rx="8" fill="hsl(${hue} 70% 55%)"/>
    <path d="M${PAD + 8} 86h18M${PAD + 8} 93h12M${PAD + 8} 100h15" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
    <text x="${PAD + 46}" y="102" font-family="${FONT_SERIF}" font-size="30" font-weight="700" fill="#ffffff" fill-opacity="0.95">${esc(SITE.name)}</text>
  </g>

  <rect x="${PAD}" y="146" width="${chipW}" height="44" rx="22" fill="hsl(${hue} 70% 55%)" fill-opacity="0.22" stroke="hsl(${hue} 70% 62%)" stroke-opacity="0.5"/>
  <text x="${PAD + 22}" y="176" font-family="${FONT_SANS}" font-size="24" font-weight="700" fill="hsl(${hue} 85% 82%)">${esc(category)}</text>

  ${lines
    .map(
      (l, i) =>
        `<text x="${PAD}" y="${(firstBaseline + i * lineHeight).toFixed(1)}" font-family="${FONT_SERIF}" font-size="${fontSize}" font-weight="700" fill="#ffffff">${esc(l)}</text>`,
    )
    .join('')}

  <rect x="${PAD}" y="${H - 104}" width="72" height="3" fill="hsl(${hue} 70% 55%)"/>
  <text x="${PAD}" y="${H - 58}" font-family="${FONT_SANS}" font-size="26" fill="#ffffff" fill-opacity="0.78">${esc(meta)}</text>
  <text x="${W - PAD}" y="${H - 58}" text-anchor="end" font-family="${FONT_SANS}" font-size="24" fill="#ffffff" fill-opacity="0.55">${esc(SITE.url.replace(/^https?:\/\//, ''))}</text>
</svg>`;
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export async function getStaticPaths() {
  const all = await getArticles();
  return [
    // 站点默认图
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
      meta: '企业新闻稿 · 行业观察 · 深度解读',
      hue: 356,
      seed: hash(SITE.name),
    });
  } else {
    const a = props.article;
    const cat = getCategory(a.data.category);
    svg = renderSvg({
      title: a.data.title,
      category: cat.name,
      meta: formatDate(a.data.pubDate),
      hue: cat.hue,
      seed: hash(a.data.slug),
    });
  }

  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
