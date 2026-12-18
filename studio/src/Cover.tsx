import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BrandMark, EnHint } from './lib/Brand';
import { ZH_FONT } from './lib/fonts';
import { C } from './lib/theme';

// WeChat Channels covers for the Chinese videos: 3:4 (1080×1440) and 4:3 (1440×1080), rendered as stills with
// --props='{"cn":true}' (logo without ".ai"). `figure` = a crop of the video's own figure (public/<slug>/cover-figure.png),
// never one that shows the answer; the 3:4 cover uses a tighter crop, cover-figure-tall.png, so it stays big.
export type CoverSpec = { slug: string; chip: string; lines: React.ReactNode[] };

export const COVERS: CoverSpec[] = [
  { slug: '2026-10-30-circles-through-grid-points-zh', chip: 'AMC 10 风格 · 第5级', lines: ['9 个点', <>能画出<span style={{ color: C.primary }}>几个</span>圆？</>] },
  { slug: '2026-10-30-geometric-triangle-zh', chip: 'AMC 10 风格 · 第5级', lines: ['三边成等比数列', '最长边 2025', <>能围成<span style={{ color: C.primary }}>几个</span>三角形？</>] },
  { slug: '2026-10-30-polygon-center-zh', chip: 'AMC 10 风格 · 第4级', lines: ['正13边形', '选4个顶点', <>几种能<span style={{ color: C.primary }}>包住中心</span>？</>] },
  { slug: '2026-10-30-midpoint-chase-zh', chip: 'AMC 8 风格 · 第5级', lines: ['中点追逐', <>P<sub style={{ fontSize: '0.6em' }}>10</sub> 停在<span style={{ color: C.primary }}>哪里</span>？</>] },
  { slug: '2026-11-05-amc8-guide-zh', chip: 'AMC 8 备考指南', lines: ['AMC 8 全攻略', <>答错<span style={{ color: C.primary }}>不扣分</span>？</>, '题型 · 计分 · 策略'] },
  { slug: '2026-12-09-amc8-practice-test-score-zh', chip: 'AMC 8 备考', lines: [<>模考只对了<span style={{ color: C.red }}>8</span>道？</>, <>先把错题<span style={{ color: C.primary }}>分四类</span></>] },
  { slug: '2026-11-05-amc10-guide-zh', chip: 'AMC 10 备考指南', lines: ['答对14题', <>为什么能<span style={{ color: C.primary }}>赢过16题</span>？</>] },
  { slug: '2026-11-01-domino-tromino-2x6-zh', chip: 'AMC 10 风格 · 第4级', lines: ['骨牌 + L 形块', '铺满 2×6 的板', <>一共<span style={{ color: C.primary }}>几种</span>铺法？</>] },
  { slug: '2026-11-01-lattice-triangle-10-zh', chip: 'AMC 10 风格 · 第4级', lines: ['直角三角形', <>内部正好 <span style={{ color: C.primary }}>10 个点</span></>, '有几种可能？'] },
  // AMC 8 Core Formulas (zh): figure = the right half of the video's Thumb at 2x
  { slug: '2026-11-11-distance-rate-time-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>路程 = 速度 × 时间</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-percent-change-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>百分比与百分比变化</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-pythagorean-theorem-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>勾股定理</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-ratio-parts-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>比和比例</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-triangle-area-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>三角形面积</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-angle-sums-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>内角和与外角和</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-arcs-and-sectors-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>弧长和扇形</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-arithmetic-series-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>等差数列与高斯求和</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-combinations-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>组合数</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-difference-of-squares-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>平方差公式</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-divisibility-rules-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>整除的规律</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-divisor-count-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>因数个数公式</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-gcd-lcm-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>最大公因数</span>, <span style={{ color: C.primary }}>与最小公倍数</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-multiplication-principle-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>乘法原理</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-similar-triangles-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>相似三角形</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-trapezoid-area-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>梯形面积</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-units-digits-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>个位数字的循环</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-mean-sum-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>平均数与总和</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-circle-area-circumference-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>圆的面积和周长</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-prism-cylinder-volume-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>棱柱与圆柱的体积</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-probability-complement-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>概率与对立事件</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-inclusion-exclusion-zh', chip: 'AMC 8 核心公式', lines: [<span style={{ color: C.primary }}>容斥原理</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-inclusion-exclusion-part1-zh', chip: 'AMC 8 核心公式 · 上集', lines: [<span style={{ color: C.primary }}>容斥原理</span>, '为什么要减去重叠？'] },
  { slug: '2026-11-12-inclusion-exclusion-part2-zh', chip: 'AMC 8 核心公式 · 下集', lines: ['4位密码', <>最小 <span style={{ color: C.primary }}>2</span>，最大 <span style={{ color: C.primary }}>7</span></>, '有几个？'] },
  { slug: '2026-11-12-arithmetic-series-part1-zh', chip: 'AMC 8 核心公式 · 上集', lines: [<span style={{ color: C.primary }}>等差数列</span>, '1加到100怎么秒算？'] },
  { slug: '2026-11-12-arithmetic-series-part2-zh', chip: 'AMC 8 核心公式 · 下集', lines: ['藏起来的数列', <>小于 <span style={{ color: C.primary }}>500</span> 的3的倍数</>, '和是多少？'] },
  { slug: '2026-11-12-gcd-lcm-part1-zh', chip: 'AMC 8 核心公式 · 上集', lines: [<span style={{ color: C.primary }}>最大公因数</span>, <span style={{ color: C.primary }}>与最小公倍数</span>, '证明 + 2道题'] },
  { slug: '2026-11-12-gcd-lcm-part2-zh', chip: 'AMC 8 核心公式 · 下集', lines: ['和是 99，', <span style={{ whiteSpace: 'nowrap' }}>LCM = <span style={{ color: C.primary }}>10</span>×GCD</span>, '乘积是多少？'] },
  { slug: '2026-11-12-divisibility-rules-part1-zh', chip: 'AMC 8 核心公式 · 上集', lines: [<span style={{ color: C.primary }}>整除的规律</span>, '证明 + 2道题'] },
  { slug: '2026-11-12-divisibility-rules-part2-zh', chip: 'AMC 8 核心公式 · 下集', lines: ['全是1的数', <>能被 <span style={{ color: C.primary }}>99</span> 整除</>, '最少几个1？'] },
  { slug: '2026-11-12-difference-of-squares-part1-zh', chip: 'AMC 8 核心公式 · 上集', lines: [<span style={{ color: C.primary }}>平方差公式</span>, '证明 + 2道题'] },
  { slug: '2026-11-12-difference-of-squares-part2-zh', chip: 'AMC 8 核心公式 · 下集', lines: ['一串因数', <>(5+1)(5<sup>2</sup>+1)…</>, '怎么秒算？'] },
  { slug: '2026-11-12-divisor-count-part1-zh', chip: 'AMC 8 核心公式 · 上集', lines: [<span style={{ color: C.primary }}>因数个数公式</span>, '证明 + 2道题'] },
  { slug: '2026-11-12-divisor-count-part2-zh', chip: 'AMC 8 核心公式 · 下集', lines: ['12个因数，', <>2n 有 <span style={{ color: C.primary }}>15</span> 个</>, 'n 是多少？'] },
  { slug: '2026-11-12-units-digits-part1-zh', chip: 'AMC 8 核心公式 · 上集', lines: [<span style={{ color: C.primary }}>个位数字的循环</span>, '证明 + 2道题'] },
  { slug: '2026-11-12-units-digits-part2-zh', chip: 'AMC 8 核心公式 · 下集', lines: ['7的塔', <>个位是<span style={{ color: C.primary }}>几</span>？</>] },
  { slug: '2026-11-11-area-volume-scaling-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>面积与体积的缩放</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-equilateral-triangle-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>等边三角形</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-factoring-identities-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>乘法公式与因式分解</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-sectors-segments-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>扇形与弓形</span>, '证明 + 3道题'] },
  { slug: '2026-11-11-special-right-triangles-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>特殊直角三角形</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-angle-bisector-theorem-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>角平分线定理</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-arrangements-with-repeats-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>有重复的排列</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-complementary-counting-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>补集计数</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-divisibility-3-9-11-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>被3、9、11整除</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-divisors-trailing-zeros-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>因数个数与末尾的零</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-expected-value-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>期望值</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-floor-function-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>向下取整</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-gcd-lcm-toolkit-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}><span style={{ display: 'inline-block' }}>辗转相除法</span><span style={{ display: 'inline-block' }}>求最大公因数</span></span>, '证明 + 3道题'] },
  { slug: '2026-11-12-geometric-probability-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>几何概率</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-geometric-series-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>等比数列与求和</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-inscribed-angle-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>圆周角定理</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-modular-arithmetic-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>同余与模运算</span>, '钟面算术 + 3道题'] },
  { slug: '2026-11-12-number-bases-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>进制</span>, '里程表证明 + 3道题'] },
  { slug: '2026-11-12-pascal-lattice-paths-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>杨辉三角与网格路径</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-quadratic-formula-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}><span style={{ display: 'inline-block' }}>一元二次方程</span><span style={{ display: 'inline-block' }}>求根公式</span></span>, '证明 + 3道题'] },
  { slug: '2026-11-12-recursion-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>递推</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-simons-factoring-trick-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>西蒙因式分解技巧</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-slope-distance-midpoint-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>斜率、距离和中点</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-stars-and-bars-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>隔板法</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-sum-formulas-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}><span style={{ display: 'inline-block' }}>奇数和、</span><span style={{ display: 'inline-block' }}>平方和与立方和</span></span>, '证明 + 3道题'] },
  { slug: '2026-11-12-telescoping-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>裂项相消</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-three-set-inclusion-exclusion-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>三个集合的容斥原理</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-triangle-inequality-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>三角形不等式</span>, '证明 + 3道题'] },
  { slug: '2026-11-12-vietas-formulas-zh', chip: 'AMC 10 核心公式', lines: [<span style={{ color: C.primary }}>韦达定理</span>, '证明 + 3道题'] },
];

// Props are JSON (Remotion serializes them), so the composition gets an index, not the spec with its JSX lines.
export const Cover: React.FC<{ i: number; wide: boolean }> = ({ i, wide }) => <CoverFrame {...COVERS[i]} wide={wide} />;

// A video can instead export `Cover: React.FC<{ wide: boolean }>` returning <CoverFrame …/> from its Composition.tsx
// (registered like Thumb), so parallel builders never edit this file.
export const CoverFrame: React.FC<CoverSpec & { wide: boolean }> = ({ slug, chip, lines, wide }) => {
  const src = staticFile(`${slug}/cover-figure${wide ? '' : '-tall'}.png`);
  return (
  // Flat #f5f6fa = the figure crop's background after video encoding (C.bg is one shade lighter), so its edges don't show.
  <AbsoluteFill style={{ background: '#f5f6fa', fontFamily: ZH_FONT, color: C.ink }}>
    <AbsoluteFill style={{ alignItems: 'center', padding: wide ? '60px 70px 50px' : '110px 30px 90px', gap: wide ? 28 : 44 }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: wide ? 44 : 50, fontWeight: 800 }}>{chip}</div>
      <div style={{ textAlign: 'center', fontSize: wide ? 100 : 104, fontWeight: 900, lineHeight: 1.22 }}>
        {lines.map((l, i) => <div key={i}>{l}</div>)}
      </div>
      <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
      <EnHint size={wide ? 40 : 46} />
      <BrandMark size={wide ? 64 : 76} />
    </AbsoluteFill>
  </AbsoluteFill>
  );
};
