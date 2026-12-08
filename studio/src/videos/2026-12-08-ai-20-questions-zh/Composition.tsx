import { AbsoluteFill, Audio, getInputProps, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ZH_FONT as NUNITO, ZH_FONT } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { AI, AIPanel, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';
import grids from '../2026-12-07-ai-pixels/grids.json';

export const SLUG = '2026-12-08-ai-20-questions-zh';
const IMG = (n: string) => staticFile(`${SLUG}/${n}.jpg`);
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;

// ---------- every word on screen (the zh twin swaps this block) ----------
const S = {
  badge: 'AI里的数学',
  chipRange: '1 … 100万',
  qCount: (n: number) => `问题：${n}个`,
  yes: '是', no: '不是', yesL: '是', noL: '不是',
  left: (n: number) => `还剩${n}个`,
  isN: (n: number) => `是${n}吗？`,
  moreThan: (n: number) => `比${n}大吗？`,
  questions4: '4个问题',
  howMany: '几个问题，最多能分清多少个数？',
  row: (q: number, n: string) => `${q}个问题 → ${n}`,
  patterns: '回答组合',
  tagYY: ['✓✓', '✓✗', '✗✓', '✗✗'],
  eachAnswer: '每个回答：÷ 2',
  eachQuestion: '每个问题：× 2',
  fourTwos: '右上角的小4 = 4个2',
  pause: '暂停，试一试！',
  secret1000: '秘密数：1 … 1,000',
  fewest: '最少问几个问题，一定能找到？',
  hint: '提示：一直翻倍',
  colHead: '问题个数 → 回答组合',
  tooFew: '不够！',
  tenQ: '10个问题',
  twentyGood: '20个好问题',
  answerN: (n: number) => `回答 ${n}/20`,
  yours: '就是它！',
  thirty: '30个问题',
  billion: '> 10亿',
  eight3: '3个问题，每次都分成两半',
  q: { feathers: '有羽毛吗？', fly: '会飞吗？', webbed: '脚有蹼吗？', fur: '有皮毛吗？', legs: '有腿吗？' } as Record<string, string>,
  animal: { duck: '鸭子', eagle: '鹰', penguin: '企鹅', ostrich: '鸵鸟', bat: '蝙蝠', dog: '狗', frog: '青蛙', shark: '鲨鱼' } as Record<string, string>,
  tree: '决策树',
  ans3: ['不是', '不是', '是'],
  frogIt: '青蛙！',
  who: '问题是谁定的？',
  cols: ['有羽毛', '有皮毛', '会飞'],
  isPenguin: '是企鹅吗？',
  noFeathers: '没有羽毛：狗、蝙蝠、青蛙、鲨鱼',
  first: '✓ 排第一',
  halfBest: '最接近对半 = 最不混乱',
  spam: '比如：垃圾邮件还是正常邮件？',
  realTrees: '真正的树：给“混得有多乱”打分',
  birdQ: '是鸟吗？',
  flyC: '会飞吗？',
  furC: '有皮毛吗？',
  rule: '规则：会飞 → 是鸟',
  birdStamp: '是鸟？',
  notBirdStamp: '不是鸟？',
  fits: '符合例子 ≠ 真正的规律',
  zeroTo: '0 … 255',
  q8: '8个问题',
  bit: '比特',
  pixel8: '1个像素 = 8个比特',
  mathChips: ['减半 16 → 8 → 4 → 2 → 1', '翻倍 2, 4, 8, 16 …', '2的次方：2¹⁰ = 1,024'],
  grade: '5–7年级数学',
  sum1: '每个好问题，都把可能砍掉一半。',
  signoff: '多问好问题！',
  next: '下一期：AI出错的时候',
  ai: 'AI',
  ge: (n: number) => `≥ ${n}`,
  hook: ['20个问题', '= 100万？'],
  hookC: ['一直', '减半'],
  plainMil: '1,000,000',
  hello: ['窍门', '数一数', '问题树'],
  recallTitle: '上一期',
  yesNoQ: '是 / 不是？',
  splitTitle: '数一数分成几比几',
};

// ---------- data (verify.py prints all of these) ----------
export const HALVES = [1000000, 500000, 250000, 125000, 62500, 31250, 15625, 7813, 3907, 1954, 977, 489, 245, 123, 62, 31, 16, 8, 4, 2, 1];
const BITS_STEPS: [number, boolean][] = [[128, true], [192, true], [224, false], [208, false], [200, false], [196, true], [198, false], [197, false]];
const LEAVES = ['duck', 'eagle', 'penguin', 'ostrich', 'bat', 'dog', 'frog', 'shark'] as const;
const GRID12 = (grids as unknown as Record<string, { gray: number[][] }>)['12'].gray;
const MAXV = Math.max(...GRID12.flat()); // 196, ep 1's brightest fur cell
const MAXPOS = (() => { for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if (GRID12[y][x] === MAXV) return [x, y]; return [0, 0]; })();
const fmt = (n: number) => n.toLocaleString('en-US');

const GREEN = '#3dff7a', VIOLET = '#7b61ff', BLUE = '#4d7dff', RED = '#ef4343', SOFT = '#c9d2ff';

// ---------- small helpers ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; glow?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 64, color = '#fff', weight = 900, center = true, glow = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.1, fontSize: size, fontWeight: weight, color,
      textShadow: glow ? `0 0 24px ${color}99` : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = true, out = true, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: FONT }}>{children}</AIPanel></AbsoluteFill>;
};
const FONT = NUNITO;

const DarkCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

/** YES (green) / NO (purple) answer chip: a no is never red. */
export const YN: React.FC<{ x: number; y: number; start: number; end?: number; yes: boolean; size?: number }> = ({ x, y, start, end = INF, yes, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: yes ? '#21c45d' : VIOLET, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 0 22px ${yes ? '#21c45d' : VIOLET}aa` }}>{yes ? S.yes : S.no}</div>
  );
};

/** Speech bubble with a tail pointing down at (x, y+h). */
export const Bubble: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 64, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, transformOrigin: '50% 100%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ background: '#fff', color: C.ink, borderRadius: 34, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.22)' }}>{children}</div>
      <svg width={50} height={30} style={{ position: 'absolute', left: '50%', marginLeft: -25, top: '100%', marginTop: -2 }}><path d="M0 0 L25 28 L50 0 Z" fill="#fff" /></svg>
    </div>
  );
};

/** "Pause & try it" ring without digits (digits next to a "how many?" question read as answers). */
const RingTimer: React.FC<{ scene: Scene; seconds: number; x: number; y: number; scale?: number; light?: boolean }> = ({ scene, seconds, x, y, scale = 1, light = true }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 170, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y, width: 460, textAlign: 'center', transformOrigin: '50% 0', ...fadeUp(f, 0), transform: `scale(${scale}) translateY(${(1 - ease(f, 0, 14)) * 24}px)`, color: light ? C.ink : '#fff' }}>
      <div style={{ fontSize: 64, fontWeight: 900, marginBottom: 20 }}>{S.pause}</div>
      <svg width={460} height={420} viewBox="-230 -210 460 420">
        <circle r={R} fill={light ? C.card : 'rgba(255,255,255,0.08)'} stroke={light ? C.line : 'rgba(255,255,255,0.25)'} strokeWidth={22} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <rect x={-50} y={-70} width={30} height={140} rx={10} fill={light ? C.ink : '#fff'} opacity={0.85} />
        <rect x={20} y={-70} width={30} height={140} rx={10} fill={light ? C.ink : '#fff'} opacity={0.85} />
      </svg>
      {range(seconds).map((i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.2} /></Sequence>
      ))}
    </div>
  );
};

const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; radius?: number; width?: number }> = ({ x, y, w, h, start, end = INF, color = AI.amber, radius = 16, width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 4, top: y - 4, width: w + 8, height: h + 8, boxSizing: 'border-box', border: `${width}px solid ${color}`, borderRadius: radius, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      transform: `scale(${1 + (1 - p) * 0.25 + 0.015 * Math.sin((f - start) / 5)})`, boxShadow: `0 0 22px ${color}, inset 0 0 14px ${color}55` }} />
  );
};

// ---------- QTree: the question tree (intro, doubling, million, summary, thumbnails) ----------
/** Glowing nodes + blue edges, one level doubling the last; the yes edge goes UP. Up to `explicit` levels are drawn node by node,
 *  the rest as a glowing band of tiny dots that widens. `progress` = how many levels are visible (0..levels, fractional),
 *  `highlight` = the answers of one path (1 = yes = up), drawn green for `hl` (0..1) of its length. */
export const QTree: React.FC<{ x: number; y: number; w: number; h: number; levels: number; progress?: number; highlight?: number[]; hl?: number; explicit?: number; r?: number; bubble?: number; W?: number; H?: number; dim?: number; thick?: number }> = ({
  x, y, w, h, levels, progress, highlight, hl = 1, explicit = 5, r = 9, bubble = 1, W = 1920, H = 1080, dim = 1, thick = 1,
}) => {
  const p = progress ?? levels;
  const E = Math.min(levels, explicit);
  const band = levels > E;
  const bw = 110 * bubble;
  const x0 = x + bw / 2;
  const span = band ? w * 0.52 : w - bw / 2 - 12;
  const dx = span / E;
  const X = (k: number) => x0 + k * dx;
  const Y = (k: number, i: number) => y + ((i + 0.5) / 2 ** k) * h;
  const bx0 = X(E) + 36, bx1 = x + w;
  const hiIdx: number[] = [0];
  (highlight ?? []).slice(0, E).forEach((b) => hiIdx.push(hiIdx[hiIdx.length - 1] * 2 + (b ? 0 : 1)));
  const out: React.ReactNode[] = [];
  for (let k = 1; k <= E; k++) {
    const a = Math.max(0, Math.min(1, p - (k - 1)));
    if (a <= 0) break;
    const n = 2 ** k;
    for (let i = 0; i < n; i++) {
      const px = X(k - 1), py = Y(k - 1, i >> 1), cx = X(k), cy = Y(k, i);
      out.push(<line key={`e${k}-${i}`} x1={px} y1={py} x2={px + (cx - px) * a} y2={py + (cy - py) * a} stroke={BLUE} strokeWidth={Math.max(1.6, (5 - k * 0.6) * thick)} strokeLinecap="round" opacity={0.85 * dim} />);
    }
    for (let i = 0; i < n; i++) {
      out.push(<circle key={`n${k}-${i}`} cx={X(k)} cy={Y(k, i)} r={Math.max(2.4, r - k * 0.9)} fill={AI.glow} opacity={a * dim} style={{ filter: `drop-shadow(0 0 ${3 + 4 / k}px ${AI.glow})` }} />);
    }
  }
  // the band
  const nb = levels - E;
  if (band && p > E) {
    const frac = Math.min(1, (p - E) / nb);
    out.push(<rect key="bandbg" x={bx0 - 10} y={y - 6} width={Math.max(0, (bx1 - bx0 + 20) * frac)} height={h + 12} rx={18} fill="rgba(125,249,198,0.10)" stroke="rgba(125,249,198,0.35)" strokeWidth={2} opacity={dim} />);
    for (let j = 0; j < nb; j++) {
      const a = Math.max(0, Math.min(1, p - E - j));
      if (a <= 0) break;
      const cnt = Math.min(2 ** (E + 1 + j), 84);
      const cx = bx0 + ((j + 0.5) / nb) * (bx1 - bx0);
      const rr = Math.max(1.6, 4.2 - j * 0.18);
      for (let t = 0; t < cnt; t++) {
        const cy = y + ((t + 0.5 + (j % 2 ? 0.25 : 0)) / cnt) * h;
        out.push(<circle key={`b${j}-${t}`} cx={cx} cy={cy} r={rr} fill={AI.glow} opacity={a * dim * (0.35 + 0.65 * (j / Math.max(1, nb - 1)))} />);
      }
    }
  }
  // the lit path
  if (highlight && hl > 0) {
    const pts: [number, number][] = hiIdx.map((idx, k) => [X(k), Y(k, idx)]);
    const yEnd = pts[pts.length - 1][1];
    if (band) pts.push([bx1, yEnd]);
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ');
    out.push(<path key="hl" d={d} fill="none" stroke={GREEN} strokeWidth={8 * thick} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - hl} style={{ filter: `drop-shadow(0 0 8px ${GREEN})` }} />);
    if (hl >= 0.98) out.push(<circle key="hlend" cx={pts[pts.length - 1][0]} cy={yEnd} r={11 * thick} fill={GREEN} style={{ filter: `drop-shadow(0 0 10px ${GREEN})` }} />);
    void total;
  }
  // the "?" speech-bubble root
  const by = y + h / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={W} height={H} fontFamily={FONT}>
      {out}
      <g opacity={ease(p, 0, 0.4) > 0 ? 1 : 0}>
        <rect x={x0 - bw / 2} y={by - 44 * bubble} width={bw} height={84 * bubble} rx={30 * bubble} fill="#fff" style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))' }} />
        <path d={`M${x0 - 22 * bubble} ${by + 38 * bubble} l-14 ${24 * bubble} l${40 * bubble} -${14 * bubble} Z`} fill="#fff" />
        <text x={x0} y={by + 24 * bubble} textAnchor="middle" fontSize={72 * bubble} fontWeight={900} fill={VIOLET}>?</text>
      </g>
    </svg>
  );
};

/** The big halving counter (million L3–L5): `n` the current number, `step` 0..20. */
export const HalvingCounter: React.FC<{ x: number; y: number; n: number; step: number; size?: number; color?: string }> = ({ x, y, n, step, size = 230, color = AI.amber }) => (
  <>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color, textShadow: `0 0 40px ${color}88`, whiteSpace: 'nowrap', lineHeight: 1 }}>{fmt(n)}</div>
    <div style={{ position: 'absolute', left: x, top: y + size * 1.05, transform: 'translateX(-50%)', fontSize: size * 0.3, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{S.answerN(step)}</div>
  </>
);

// ---------- the animal decision tree ----------
type QNode = { id: string; x: number; y: number; q: string };
const LX = (i: number) => 250 + i * 215;
const LY = 650;
const QNODES: QNode[] = [
  { id: 'r', x: 960, y: 150, q: 'feathers' }, { id: 'l1', x: 572.5, y: 300, q: 'fly' }, { id: 'r1', x: 1432.5, y: 300, q: 'fur' },
  { id: 'll', x: 357.5, y: 450, q: 'webbed' }, { id: 'lr', x: 787.5, y: 450, q: 'webbed' }, { id: 'rl', x: 1217.5, y: 450, q: 'fly' }, { id: 'rr', x: 1647.5, y: 450, q: 'legs' },
];
const EDGES: [string, string, boolean][] = [
  ['r', 'l1', true], ['r', 'r1', false], ['l1', 'll', true], ['l1', 'lr', false], ['r1', 'rl', true], ['r1', 'rr', false],
  ['ll', 'duck', true], ['ll', 'eagle', false], ['lr', 'penguin', true], ['lr', 'ostrich', false], ['rl', 'bat', true], ['rl', 'dog', false], ['rr', 'frog', true], ['rr', 'shark', false],
];
const nodePos = (id: string): [number, number] => {
  const n = QNODES.find((q) => q.id === id);
  if (n) return [n.x, n.y];
  return [LX(LEAVES.indexOf(id as (typeof LEAVES)[number])), LY];
};
/** Opacity (`st`) and green highlight (`hl`) per item id: nodes 'r' 'l1' 'r1' 'll' 'lr' 'rl' 'rr', edges 'e:<child>', leaves by name. */
export const AnimalTree: React.FC<{ st: (id: string) => number; hl?: (id: string) => number; names?: number; photo?: number }> = ({ st, hl = () => 0, names = 1, photo = 1 }) => (
  <>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} fontFamily={FONT}>
      {EDGES.map(([a, b, yes]) => {
        const id = `e:${b}`;
        const [ax, ay] = nodePos(a), [bx, by] = nodePos(b);
        const leaf = !QNODES.some((q) => q.id === b);
        const y1 = ay + 36, y2 = leaf ? LY - 82 : by - 36;
        const o = st(id), h = hl(id);
        const tt = leaf ? 0.62 : 0.45;
        const tx = ax + (bx - ax) * tt, ty = y1 + (y2 - y1) * tt;
        const lab = yes ? S.yesL : S.noL;
        const tw = /[\u4e00-\u9fff]/.test(lab) ? lab.length * 38 + 34 : 80;
        return (
          <g key={id} opacity={o}>
            <line x1={ax} y1={y1} x2={bx} y2={y2} stroke={h > 0 ? GREEN : BLUE} strokeWidth={h > 0 ? 8 : 4} strokeLinecap="round" style={h > 0 ? { filter: `drop-shadow(0 0 8px ${GREEN})` } : undefined} />
            <rect x={tx - tw / 2} y={ty - 22} width={tw} height={44} rx={22} fill={yes ? '#21c45d' : VIOLET} />
            <text x={tx} y={ty + 13} textAnchor="middle" fontSize={36} fontWeight={900} fill="#fff">{yes ? S.yesL : S.noL}</text>
          </g>
        );
      })}
    </svg>
    {QNODES.map((n) => {
      const h = hl(n.id);
      return (
        <div key={n.id} style={{ position: 'absolute', left: n.x, top: n.y - 36, transform: 'translateX(-50%)', opacity: st(n.id), whiteSpace: 'nowrap', background: 'rgba(14,20,64,0.92)', border: `4px solid ${h > 0 ? GREEN : AI.glow}`, borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900, color: '#fff', boxShadow: `0 0 ${h > 0 ? 28 : 14}px ${h > 0 ? GREEN : 'rgba(125,249,198,0.6)'}`, lineHeight: '56px' }}>{S.q[n.q]}</div>
      );
    })}
    {LEAVES.map((a, i) => {
      const h = hl(a);
      return (
        <div key={a} style={{ position: 'absolute', left: LX(i) - 75, top: LY - 75, width: 150, opacity: st(a) }}>
          <div style={{ width: 150, height: 150, borderRadius: 75, overflow: 'hidden', border: `5px solid ${h > 0 ? GREEN : 'rgba(255,255,255,0.35)'}`, boxShadow: h > 0 ? `0 0 34px ${GREEN}` : undefined, background: AI.bg0, opacity: 0.4 + 0.6 * photo }}>
            <Img src={IMG(a)} style={{ width: 150, height: 150, objectFit: 'cover', transform: a === 'shark' ? 'scale(1.5)' : a === 'ostrich' || a === 'duck' ? 'scale(1.15)' : undefined }} />
          </div>
          <div style={{ marginTop: 10, textAlign: 'center', fontSize: 40, fontWeight: 900, color: h > 0 ? GREEN : '#fff', whiteSpace: 'nowrap', opacity: names }}>{S.animal[a]}</div>
        </div>
      );
    })}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const p = 1 + 19 * ease(f, L1 + 18, 105); // levels 1 → 20 after "Twenty yes-or-no questions"
  const lv = Math.max(1, Math.min(20, Math.ceil(p)));
  const pulse = 1 + 0.04 * Math.sin(f / 5);
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ position: 'absolute', left: 100, top: 120, background: 'rgba(125,249,198,0.14)', border: `3px solid ${AI.glow}`, color: AI.glow, borderRadius: 999, padding: '8px 34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{S.chipRange}</div>
      <div style={{ position: 'absolute', left: 660, top: 100, width: 150, height: 150, borderRadius: 30, background: `linear-gradient(135deg, ${AI.bg1}, #4a35a8)`, border: `4px solid ${AI.glow}`, boxShadow: `0 0 ${30 + 18 * Math.sin(f / 6)}px ${AI.glow}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pulse})`, opacity: 1 - ease(f, L2, 10) * 0.5 }}>?</div>
      <Label x={860} y={118} start={L1 + 14} size={64} color={AI.glow} center={false} glow>{S.qCount(lv)}</Label>
      <Label x={1390} y={96} start={at(scene, 1, 0.78)} size={96} color={AI.amber} center={false} glow>1,048,576</Label>
      <QTree x={150} y={290} w={1650} h={400} levels={20} progress={f < L1 + 18 ? 1 : p} highlight={[1, 0, 0, 1, 1]} hl={ease(f, L1 + 125, 25)} r={10} />
      <Win from={L2}>
        <div style={{ position: 'absolute', left: 1070, top: 715, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: AI.glow, background: 'rgba(125,249,198,0.16)', border: `2px solid ${AI.glow}`, borderRadius: 999, padding: '2px 22px' }}>{S.ai}</div>
          {LEAVES.map((a, i) => <Img key={a} src={IMG(a)} style={{ width: 66, height: 66, borderRadius: 33, objectFit: 'cover', opacity: 0.4 * ease(f, L2 + 4 + i * 3, 10), border: '2px solid rgba(255,255,255,0.4)', filter: 'brightness(0.8)' }} />)}
        </div>
      </Win>
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const icons = [
    { t: 'halve', draw: <svg width={200} height={150} viewBox="0 0 200 150"><rect x={10} y={30} width={180} height={80} rx={14} fill="#fff" stroke={C.blue} strokeWidth={6} /><rect x={10} y={30} width={90} height={80} rx={14} fill={C.primarySoft} stroke={C.blue} strokeWidth={6} /><path d="M100 14 V126" stroke={C.violet} strokeWidth={8} strokeDasharray="12 10" /></svg>, label: S.mathChips[0].split(' ')[0], c: C.blue },
    { t: 'count', draw: <svg width={200} height={150} viewBox="0 0 200 150"><circle cx={100} cy={75} r={62} fill="#fff" stroke={C.primary} strokeWidth={8} /><text x={100} y={102} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.primary} fontFamily={FONT}>?</text></svg>, label: '', c: C.primary },
    { t: 'tree', draw: <svg width={200} height={150} viewBox="0 0 200 150"><g stroke={C.violet} strokeWidth={7} fill="none"><path d="M30 75 L90 40 M30 75 L90 110 M90 40 L160 20 M90 40 L160 60 M90 110 L160 90 M90 110 L160 130" /></g>{[[30, 75], [90, 40], [90, 110], [160, 20], [160, 60], [160, 90], [160, 130]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={11} fill={C.primary} />)}</svg>, label: '', c: C.violet },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 230, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', gap: 110 }}>
        {icons.map((ic, i) => {
          const s = at(scene, 1, 0.3 + i * 0.22);
          return (
            <div key={ic.t} style={{ width: 400, height: 300, borderRadius: 40, background: '#fff', boxShadow: '0 10px 36px rgba(30,40,80,0.12)', border: `5px solid ${ic.c}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
              {ic.draw}
              <div style={{ fontSize: 52, fontWeight: 900, color: ic.c }}>{S.hello[i]}</div>
            </div>
          );
        })}
      </div>
    </>
  );
};

const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const dots: [number, number, string][] = [[120, 60, C.blue], [220, 120, C.blue], [90, 170, C.red], [230, 200, C.red]];
  const slide = ease(f, L1 - 6, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 300 - slide * 700, top: 200, width: 700, height: 520, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.12)', opacity: ease(f, 4, 10) * (1 - slide), ...{} }}>
        <div style={{ position: 'absolute', left: 30, top: 24, fontSize: 46, fontWeight: 900, color: C.muted }}>{S.recallTitle}</div>
        <svg style={{ position: 'absolute', left: 40, top: 100 }} width={300} height={290}>
          {dots.map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r={20} fill={c} />)}
          <path d="M20 270 L280 20" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 0" opacity={0.9} />
          <path d="M150 20 V280" stroke={C.muted} strokeWidth={0} />
          <text x={150} y={170} textAnchor="middle" fontSize={0} fill="none">.</text>
        </svg>
        <svg style={{ position: 'absolute', left: 380, top: 100 }} width={300} height={290}>
          {dots.map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r={20} fill={c} />)}
          <path d="M20 50 L280 130" stroke={C.green} strokeWidth={8} strokeLinecap="round" />
          <path d="M20 230 L280 150" stroke={C.green} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 150, top: 410, fontSize: 80, fontWeight: 900, color: RED, opacity: ease(f, at(scene, 0, 0.35), 8) }}>✗</div>
        <div style={{ position: 'absolute', left: 500, top: 410, fontSize: 80, fontWeight: 900, color: C.green, opacity: ease(f, at(scene, 0, 0.6), 8) }}>✓</div>
      </div>
      <Win from={L1 + 6}>
        <Bubble x={960} y={300} start={L1 + 6} size={150}>{S.yesNoQ}</Bubble>
        <YN x={760} y={640} start={at(scene, 1, 0.55)} yes size={90} />
        <YN x={1160} y={640} start={at(scene, 1, 0.7)} yes={false} size={90} />
      </Win>
    </>
  );
};

// ---------- game 1-16 ----------
const TX = (i: number) => 85 + (i - 1) * 110 + 50; // tile centre
const SY = 470;
const Game: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const gone = (n: number): number => {
    let g = 0;
    if (n === 7) g = Math.max(ease(f, a(2, 0.05), 8) * (1 - ease(f, a(3), 6)), 0);
    if (n <= 8) g = Math.max(g, ease(f, a(4, 0.3), 8));
    if (n >= 13) g = ease(f, a(5, 0.88), 8);
    if (n === 9 || n === 10) g = ease(f, a(6, 0.88), 8);
    if (n === 12) g = ease(f, a(7, 0.55), 8);
    return g;
  };
  const flip = ease(f, a(7, 0.9), 10);
  const secretOn = f < a(7, 0.9);
  const bracket = (from: number, to: number, label: string, start: number, end = INF, color = AI.glow) => (
    <Win from={start} to={end}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><path d={`M${TX(from) - 50} ${SY + 140} v14 H${TX(to) + 50} v-14`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" /></svg>
      <div style={{ position: 'absolute', left: (TX(from) + TX(to)) / 2, top: SY + 160, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{label}</div>
    </Win>
  );
  const counter = (txt: string, s: number, e = INF) => <Label x={960} y={735} start={s} end={e} size={64} color={C.muted}>{txt}</Label>;
  return (
    <>
      {/* secret card */}
      <div style={{ position: 'absolute', left: 960 - 85, top: 105, width: 170, height: 150, borderRadius: 30, background: flip > 0 ? C.green : C.violet, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${secretOn ? 24 + 14 * Math.sin(f / 6) : 30}px ${flip > 0 ? C.green : C.violet}`, opacity: ease(f, 2, 10), transform: `scale(${flip > 0 ? pop(f, a(7, 0.9)) : 1})` }}>{secretOn ? '?' : '11'}</div>
      {range(16).map((k) => {
        const n = k + 1, g = gone(n);
        const isEleven = n === 11 && flip > 0;
        return (
          <div key={n} style={{ position: 'absolute', left: TX(n) - 50, top: SY + g * 16, width: 100, height: 120, borderRadius: 22, background: isEleven ? C.green : '#fff', border: `5px solid ${isEleven ? C.green : C.blue}`, color: isEleven ? '#fff' : C.blue, fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: ease(f, 4 + k, 8) * (1 - g * 0.72), filter: g > 0.5 ? 'grayscale(1)' : undefined, transform: isEleven ? `scale(${0.9 + 0.2 * pop(f, a(7, 0.9))})` : undefined, boxShadow: isEleven ? `0 0 34px ${C.green}` : '0 4px 12px rgba(30,40,80,0.1)' }}>{n}</div>
        );
      })}
      <Bubble x={TX(7)} y={330} start={a(1, 0.12)} end={a(3)} size={64}>{S.isN(7)}</Bubble>
      <YN x={TX(7) + 270} y={340} start={a(1, 0.75)} end={a(3)} yes={false} />
      {counter(S.left(15), a(2, 0.55), a(3))}
      <Bubble x={960} y={330} start={a(3, 0.1)} end={a(5)} size={64}>{S.moreThan(8)}</Bubble>
      <YN x={960 + 360} y={340} start={a(4, 0.25)} end={a(5)} yes />
      {bracket(1, 8, '8', a(3, 0.35), a(5))}
      {bracket(9, 16, '8', a(3, 0.35), a(5))}
      {counter(S.left(8), a(4, 0.4), a(5, 0.9))}
      <Bubble x={960} y={330} start={a(5, 0.4)} end={a(6)} size={64}>{S.moreThan(12)}</Bubble>
      <YN x={960 + 360} y={340} start={a(5, 0.9)} end={a(6)} yes={false} />
      {bracket(9, 16, '9 – 16', a(5), a(6), C.green)}
      {counter(S.left(4), a(5, 0.92), a(6, 0.9))}
      <Bubble x={960} y={330} start={a(6, 0.4)} end={a(7)} size={64}>{S.moreThan(10)}</Bubble>
      <YN x={960 + 360} y={340} start={a(6, 0.9)} end={a(7)} yes />
      {bracket(9, 12, '9 – 12', a(6), a(7), C.green)}
      {counter(S.left(2), a(6, 0.92), a(7, 0.6))}
      <Bubble x={960} y={330} start={a(7, 0.25)} end={a(8)} size={64}>{S.moreThan(11)}</Bubble>
      <YN x={960 + 360} y={340} start={a(7, 0.55)} end={a(8)} yes={false} />
      {bracket(11, 12, '11 – 12', a(7), a(8), C.green)}
      {counter(S.left(1), a(7, 0.62), a(8))}
      <Chime start={a(7, 0.88)} />
      {/* halving row */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34 }}>
        {[16, 8, 4, 2, 1].map((n, i) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 34, opacity: ease(f, a(8, 0.05 + i * 0.1), 8), transform: `scale(${pop(f, a(8, 0.05 + i * 0.1))})` }}>
            {i > 0 && <span style={{ fontSize: 72, color: C.muted, fontWeight: 900 }}>→</span>}
            <span style={{ fontSize: 100, fontWeight: 900, color: C.ink }}>{n}</span>
          </div>
        ))}
      </div>
      <Label x={960} y={770} start={a(8, 0.62)} size={72} color={C.primary}>{S.questions4}</Label>
    </>
  );
};

// ---------- doubling ----------
const Doubling: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const lev = f < a(1) ? 0 : f < a(2) ? 1 : f < a(3) ? 2 : f < a(3, 0.45) ? 3 : 4;
  const target = [0, 1, 2, 3, 4][lev];
  const prog = Math.min(target, lev === 0 ? 0 : [0, ease(f, a(1, 0.3), 14), 1 + ease(f, a(2, 0.15), 16), 2 + ease(f, a(3, 0.05), 16), 3 + ease(f, a(3, 0.5), 16)][lev] * 1);
  const rows = [[1, '2', a(1, 0.55)], [2, '4', a(2, 0.55)], [3, '8', a(3, 0.15)], [4, '16', a(3, 0.6)]] as [number, string, number][];
  const rowsFade = 1 - ease(f, a(4), 10);
  const twos = [0, 1, 2, 3];
  return (
    <>
      <Label x={960} y={105} start={4} size={66} color={C.ink}>{S.howMany}</Label>
      <DarkCard x={100} y={200} w={880} h={560} start={8}>
        <QTree x={30} y={30} w={800} h={500} levels={4} progress={prog} r={13} bubble={0.9} explicit={4} />
        {[0, 1, 2, 3].map((i) => f >= a(2, 0.45) && f < a(3, 0.15) ? (
          <div key={i} style={{ position: 'absolute', left: 490, top: 30 + ((i + 0.5) / 4) * 500 - 26, fontSize: 40, fontWeight: 900, color: AI.amber, opacity: ease(f, a(2, 0.45) + i * 4, 8) }}>{S.tagYY[i]}</div>
        ) : null)}
      </DarkCard>
      {rows.map(([q, n, s], i) => (
        <Label key={q} x={1040} y={250 + i * 90} start={s} end={a(4)} size={62} color={i === 3 ? C.primary : C.ink} center={false}>{S.row(q, n)}</Label>
      ))}
      <Label x={1040} y={190} start={a(1, 0.4)} end={a(4)} size={44} color={C.muted} center={false} weight={800}>{rowsFade > 0 ? S.colHead : ''}</Label>
      <div style={{ position: 'absolute', left: 1040, top: 210, display: 'flex', alignItems: 'center', gap: 20, fontSize: 84, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
        {twos.map((i) => {
          const s = a(4, 0.1 + i * 0.12);
          return <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 20, opacity: f >= s ? 1 : 0, transform: `scale(${pop(f, s)})` }}>{i > 0 && <span style={{ color: C.muted }}>×</span>}<span style={{ color: C.primary }}>2</span></span>;
        })}
        <span style={{ opacity: ease(f, a(4, 0.7), 8) }}>= <span style={{ color: C.violet }}>16</span></span>
      </div>
      {/* 2^4 */}
      <Win from={a(5, 0.28)}>
        <div style={{ position: 'absolute', left: 1040, top: 360, display: 'flex', alignItems: 'center', gap: 28 }}><Tex tex={'2^{\\textcolor{#f59f0a}{4}} = 16'} size={130} color={C.ink} /></div>
        <Label x={1040} y={540} start={a(5, 0.5)} size={46} color={C.amber} center={false}>{S.fourTwos}</Label>
      </Win>
      <Win from={a(6, 0.2)}>
        <Pill x={1040} y={640} start={a(6, 0.2)} color={C.blue} size={52}>{S.eachAnswer}</Pill>
        <Pill x={1040} y={725} start={a(6, 0.55)} color={C.violet} size={52}>{S.eachQuestion}</Pill>
      </Win>
    </>
  );
};

// ---------- try 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Label x={560} y={330} start={4} size={80} color={C.ink}>{S.secret1000}</Label>
    <Label x={560} y={460} start={at(scene, 0, 0.55)} size={62} color={C.violet}>{S.fewest}</Label>
    <Pill x={560} y={590} start={at(scene, 1, 0.1)} color={C.amber} size={56} center>{S.hint}</Pill>
    <RingTimer scene={scene} seconds={5} x={1440} y={290} />
  </>
);

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const rows: [number, string, number][] = [
    [1, '2', a(0, 0.12)], [2, '4', a(0, 0.27)], [3, '8', a(0, 0.4)], [4, '16', a(0, 0.52)], [5, '32', a(0, 0.64)], [6, '64', a(0, 0.78)], [7, '128', a(0, 0.9)],
    [8, '256', a(1, 0.18)], [9, '512', a(1, 0.75)], [10, '1,024', a(3, 0.1)],
  ];
  return (
    <>
      <Label x={960} y={120} start={4} size={50} color={C.muted} weight={800}>{S.colHead}</Label>
      {rows.map(([q, n, s], i) => {
        const col = i < 5 ? 0 : 1;
        const x = col === 0 ? 300 : 1000;
        const y = 200 + (i % 5) * 105;
        const bad = q === 9 && f >= a(2, 0.2);
        const good = q === 10;
        return (
          <Label key={q} x={x} y={y} start={s} size={68} color={bad ? RED : good ? C.primary : C.ink} center={false}>
            <span style={{ display: 'inline-block', width: 90, textAlign: 'right' }}>{q}</span> <span style={{ color: C.muted }}>→</span> {n}
            {bad && <span style={{ marginLeft: 20, fontSize: 70 }}>✗</span>}
            {good && <span style={{ marginLeft: 20, fontSize: 70, color: C.green }}>✓</span>}
          </Label>
        );
      })}
      <Label x={1000} y={715} start={a(2, 0.15)} end={a(3)} size={64} color={RED} center={false}>512 &lt; 1,000 <span style={{ fontSize: 50 }}>{S.tooFew}</span></Label>
      <Label x={1000} y={715} start={a(3, 0.3)} size={64} color={C.primary} center={false}>1,024 ≥ 1,000</Label>
      <Pill x={300} y={715} start={a(3, 0.8)} color={C.primary} size={72}>{S.tenQ}</Pill>
      <Chime start={a(3, 0.9)} />
    </>
  );
};

// ---------- million ----------
const Million: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const phaseB = f >= a(3, 0.05);
  const bOp = ease(f, a(3), 12);
  // phase A: tree growing 5 -> 10 -> 20 levels, with a camera-like zoom-out
  const q = f < a(1, 0.04) ? 10 : 10 + 10 * ease(f, a(1, 0.04), Math.round(scene.lines[1].frames * 0.82));
  const prog = f < a(0, 0.02) ? 0 : f < a(1, 0.04) ? 10 * ease(f, a(0, 0.02), 55) : q;
  const showQ = Math.round(prog < 10 ? Math.max(1, prog) : q);
  const leaves = Math.round(2 ** Math.min(20, Math.max(prog, 1)));
  const zoom = 1 + 0.0 * q;
  // phase B: halving
  const halfIdx = (() => {
    if (f < a(4, 0.30)) return 0;
    if (f < a(4, 0.60)) return 1;
    if (f < a(4, 0.92)) return 2;
    if (f < a(5, 0.15)) return 3;
    if (f < a(5, 0.78)) return Math.min(20, 3 + Math.floor(((f - a(5, 0.15)) / (a(5, 0.78) - a(5, 0.15))) * 17) + 1);
    return 20;
  })();
  const nowN = HALVES[halfIdx];
  const yoursAt = a(5, 0.88);
  return (
    <Dark scene={scene}>
      <Win from={0} to={a(3, 0.05)}>
        <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
          <QTree x={150} y={240} w={1650} h={380} levels={20} progress={prog} highlight={undefined} r={10} />
        </AbsoluteFill>
        <Label x={100} y={132} start={a(0, 0.02)} size={64} color={AI.glow} center={false} glow>{S.qCount(showQ)}</Label>
        <Label x={1000} y={106} start={a(0, 0.3)} size={88} color={AI.amber} center={false} glow>{fmt(leaves)}</Label>
        <Label x={1300} y={660} start={a(0, 0.75)} end={a(1)} size={72} color="#fff" glow>≈ 1,000</Label>
        <Win from={a(1, 0.55)}>
          <div style={{ position: 'absolute', left: 140, top: 650, opacity: ease(f, a(1, 0.55), 10) }}><Tex tex={'2^{20}'} size={110} color={AI.amber} /></div>
        </Win>
        <Label x={1060} y={650} start={a(2, 0.08)} size={76} color="#fff" glow>1,048,576 &gt; 1,000,000</Label>
        <Pill x={1060} y={738} start={a(2, 0.4)} color="#21c45d" size={52} center>{S.twentyGood}</Pill>
      </Win>
      {phaseB && (
        <div style={{ position: 'absolute', inset: 0, opacity: bOp }}>
          <HalvingCounter x={960} y={170} n={nowN} step={halfIdx} />
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            {range(20).map((i) => <circle key={i} cx={510 + i * 46} cy={600} r={14} fill={i < halfIdx ? AI.glow : 'rgba(255,255,255,0.18)'} style={i < halfIdx ? { filter: `drop-shadow(0 0 6px ${AI.glow})` } : undefined} />)}
          </svg>
          <Label x={960} y={640} start={yoursAt} end={at(scene, 6, 0.1)} size={96} color={GREEN} glow>{S.yours}</Label>
        </div>
      )}
      <Win from={a(6, 0.25)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 740, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>
          <span>{S.thirty} →</span><Tex tex={'2^{30} = 1{,}073{,}741{,}824'} size={56} color={AI.amber} /><span style={{ color: GREEN }}>{S.billion}</span>
        </div>
      </Win>
      <Chime start={a(5, 0.9)} />
    </Dark>
  );
};

// ---------- animals ----------
const Animals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const L8 = a(8);
  const allLit = ease(f, L8, 12);
  // [reveal frame, dim frame] per id
  const T: Record<string, [number, number]> = {
    r: [a(3, 0.15), a(4)], 'e:l1': [a(3, 0.4), a(4)], 'e:r1': [a(3, 0.75), a(4)], l1: [a(4, 0.05), a(5)], r1: [a(6, 0.05), a(7)],
    'e:ll': [a(4, 0.3), a(5, 0.6)], 'e:lr': [a(4, 0.45), a(5, 0.6)], ll: [a(5, 0.05), a(6)], lr: [a(5, 0.05), a(6)],
    'e:duck': [a(5, 0.3), a(6)], 'e:eagle': [a(5, 0.3), a(6)], 'e:penguin': [a(5, 0.5), a(6)], 'e:ostrich': [a(5, 0.5), a(6)],
    'e:rl': [a(6, 0.3), a(7)], 'e:rr': [a(6, 0.45), a(7)], rl: [a(7, 0.1), a(8)], rr: [a(7, 0.5), a(8)],
    'e:bat': [a(7, 0.3), a(8)], 'e:dog': [a(7, 0.35), a(8)], 'e:frog': [a(7, 0.7), a(8)], 'e:shark': [a(7, 0.75), a(8)],
  };
  const st = (id: string) => {
    const t = T[id];
    if (!t) return 0;
    const vis = ease(f, t[0], 10);
    return vis * (1 - 0.55 * ease(f, t[1], 12) * (1 - allLit));
  };
  // leaves: dim the ones not currently talked about
  const leafOp = (id: string) => {
    const left = ['duck', 'eagle', 'penguin', 'ostrich'].includes(id);
    if (f < a(3)) return 0.55;
    if (f < a(3, 0.4)) return 0.9;
    if (f < a(4)) return left && f < a(3, 0.7) ? 1 : !left && f >= a(3, 0.7) ? 1 : 0.55;
    if (f < a(6)) return left ? 1 : 0.35;
    if (f < a(8)) return left ? 0.5 : 1;
    return 1;
  };
  const sweep = (id: string) => {
    if (f < a(8, 0.1) || f > a(9)) return 0;
    const i = LEAVES.indexOf(id as (typeof LEAVES)[number]);
    const s = a(8, 0.1) + i * 11;
    return f >= s && f < s + 14 ? 1 : 0;
  };
  const hl = (id: string) => {
    const m = id.startsWith('e:') ? id.slice(2) : id;
    if ((LEAVES as readonly string[]).includes(m)) return sweep(m);
    // lit path while sweeping: ancestors of the swept leaf
    const idx = LEAVES.findIndex((lf) => sweep(lf) > 0);
    if (idx < 0) return 0;
    const leaf = LEAVES[idx];
    const anc: string[] = [leaf];
    for (;;) {
      const e = EDGES.find((q) => q[1] === anc[anc.length - 1]);
      if (!e) break;
      anc.push(e[0]);
    }
    return anc.includes(m) ? 1 : 0;
  };
  const namesA = ease(f, a(3, 0.1), 12);
  const treeOp = (id: string) => ((LEAVES as readonly string[]).includes(id) ? leafOp(id) * ease(f, 0, 8) : st(id));
  const lblA = ease(f, a(9, 0.5), 14);
  return (
    <Dark scene={scene} inn={false}>
      <AnimalTree st={treeOp} hl={hl} names={namesA} />
      <Win from={a(1, 0.2)} to={a(3, 0.1)}>
        <Pill x={960} y={170} start={a(1, 0.2)} end={a(3, 0.1)} color={VIOLET} size={72} center>8 = <Tex tex={'2^{3}'} size={72} color="#fff" /></Pill>
        <Label x={960} y={300} start={a(2, 0.2)} end={a(3, 0.1)} size={64} color={AI.glow} glow>{S.eight3}</Label>
      </Win>
      <Label x={330} y={150} start={a(9, 0.5)} size={84} color={AI.amber} glow>{S.tree}</Label>
      {lblA < 0 && null}
    </Dark>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ans = S.ans3;
  return (
    <Dark scene={scene} inn={false} out={false}>
      <AnimalTree st={() => 0.5} names={1} />
      <div style={{ position: 'absolute', left: 80, top: 118, display: 'flex', gap: 24, alignItems: 'center' }}>
        {ans.map((t, i) => {
          const s = at(scene, 0, 0.55 + i * 0.12);
          const yes = t === S.ans3[2] && i === 2;
          return <div key={i} style={{ background: yes ? '#21c45d' : VIOLET, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 78, fontWeight: 900, opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})`, boxShadow: `0 0 26px ${yes ? '#21c45d' : VIOLET}aa` }}>{t}</div>;
        })}
      </div>
      <RingTimer scene={scene} seconds={5} x={1735} y={110} scale={0.58} light={false} />
    </Dark>
  );
};

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const lit: Record<string, number> = { r: a(0, 0.05), 'e:r1': a(0, 0.28), r1: a(0, 0.3), 'e:rr': a(0, 0.58), rr: a(0, 0.6), 'e:frog': a(1, 0.55), frog: a(1, 0.8) };
  const on = (id: string) => (lit[id] !== undefined ? ease(f, lit[id], 10) : 0);
  const ringAt = a(0, 0.85);
  return (
    <Dark scene={scene} inn={false}>
      <AnimalTree st={(id) => 0.3 + 0.7 * on(id)} hl={(id) => (on(id) > 0.5 ? 1 : 0)} />
      <Ring x={LX(6) - 125} y={LY - 90} w={LX(7) - LX(6) + 250} h={230} start={ringAt} color={AI.amber} radius={40} />
      <Chime start={a(1, 0.88)} />
    </Dark>
  );
};

// ---------- learn ----------
const FEATH = [1, 1, 1, 1, 0, 0, 0, 0], FURV = [0, 0, 0, 0, 1, 1, 0, 0], FLYV = [1, 1, 0, 0, 1, 0, 0, 0]; // leaves order: duck eagle penguin ostrich bat dog frog shark → fly: duck, eagle, bat
const FEAT_ROWS: Record<string, [number, number, number]> = {}; // [feathers, fur, fly]
LEAVES.forEach((l, i) => { FEAT_ROWS[l] = [FEATH[i], FURV[i], FLYV[i]]; });
const SplitBar: React.FC<{ x: number; y: number; yes: number; n?: number; start: number; glow?: boolean; label: string }> = ({ x, y, yes, n = 8, start, glow = false, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const cw = n === 8 ? 56 : 90;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: glow ? GREEN : '#fff', whiteSpace: 'nowrap', textShadow: glow ? `0 0 20px ${GREEN}` : undefined }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 6 }}>
        <div style={{ display: 'flex', gap: 4, padding: 5, borderRadius: 14, border: `3px solid ${glow ? GREEN : 'rgba(255,255,255,0.3)'}`, boxShadow: glow ? `0 0 26px ${GREEN}` : undefined }}>
          {range(n).map((i) => <div key={i} style={{ width: cw, height: 44, borderRadius: 8, background: i < yes ? '#21c45d' : VIOLET }} />)}
        </div>
        <div style={{ fontSize: 60, fontWeight: 900, color: glow ? GREEN : AI.amber, whiteSpace: 'nowrap' }}>{yes} : {n - yes}</div>
      </div>
    </div>
  );
};

const Learn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const treeOp = 0.3 * (1 - ease(f, a(0, 0.5), 14)) * ease(f, 2, 8);
  const tOn = ease(f, a(1, 0.1), 12);
  const rowH = 76, tY = 195, tX = 70;
  const cx = [330, 530, 700], cw = [300, 200, 170];
  const nonFeath = (l: string) => FEAT_ROWS[l][0] === 0;
  const rightPhase = f >= a(6, 0.05);
  const hiRows = ease(f, a(6, 0.05), 12);
  const rowOp = (l: string) => 1 - (nonFeath(l) ? 0 : 0.7) * hiRows;
  const ccol = [S.cols[0], S.cols[1], S.cols[2]];
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ opacity: treeOp }}><AnimalTree st={() => 1} names={1} /></div>
      <Label x={960} y={380} start={a(0, 0.1)} end={a(1, 0.1)} size={92} color="#fff" glow>{S.who}</Label>
      {/* table */}
      <div style={{ opacity: tOn }}>
        {ccol.map((c, i) => <div key={c} style={{ position: 'absolute', left: tX + cx[i] - 20, top: 118, width: cw[i], textAlign: 'center', fontSize: 38, fontWeight: 900, color: AI.glow, whiteSpace: 'nowrap', opacity: ease(f, a(1, 0.1 + i * 0.08), 8) }}>{c}</div>)}
        {LEAVES.map((l, r) => {
          const s = a(1, 0.2 + r * 0.075);
          const y = tY + r * rowH;
          return (
            <div key={l} style={{ position: 'absolute', left: tX, top: y, width: 880, height: rowH - 6, opacity: ease(f, s, 8) * rowOp(l), transform: `translateX(${(1 - ease(f, s, 10)) * -30}px)` }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: 'rgba(256,255,255,0.07)', border: '2px solid rgba(256,255,255,0.12)' }} />
              <Img src={IMG(l)} style={{ position: 'absolute', left: 8, top: 4, width: 62, height: 62, borderRadius: 31, objectFit: 'cover' }} />
              <div style={{ position: 'absolute', left: 84, top: 8, fontSize: 40, fontWeight: 900, color: '#fff' }}>{S.animal[l]}</div>
              {FEAT_ROWS[l].map((v, i) => <div key={i} style={{ position: 'absolute', left: cx[i] - 20 - (0) + 0, top: 2, width: cw[i], textAlign: 'center', fontSize: 52, fontWeight: 900, color: v ? GREEN : 'rgba(171,185,255,0.55)', lineHeight: '64px' }}>{v ? '✓' : '✗'}</div>)}
            </div>
          );
        })}
      </div>
      {/* split chips */}
      {!rightPhase && (
        <>
          <Label x={1000} y={118} start={a(2, 0.3)} size={50} color={SOFT} center={false}>{S.splitTitle}</Label>
          <SplitBar x={1000} y={200} yes={1} start={a(3, 0.5)} label={S.isPenguin} />
          <SplitBar x={1000} y={345} yes={2} start={a(4, 0.2)} label={S.q.fur} />
          <SplitBar x={1000} y={490} yes={3} start={a(4, 0.62)} label={S.q.fly} />
          <SplitBar x={1000} y={635} yes={4} start={a(5, 0.1)} glow label={S.q.feathers} />
          <Win from={a(5, 0.35)} to={a(6, 0.05)}><div style={{ position: 'absolute', left: 1260, top: 642, fontSize: 42, fontWeight: 900, color: GREEN, whiteSpace: 'nowrap' }}>{S.first}</div></Win>
        </>
      )}
      <Win from={a(6, 0.05)}>
        <div style={{ position: 'absolute', left: 1000, top: 130, display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ background: 'rgba(15,20,64,0.92)', border: `4px solid ${GREEN}`, borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900, color: '#fff', lineHeight: '56px' }}>{S.q.feathers}</div>
          <div style={{ background: VIOLET, borderRadius: 999, padding: '2px 22px', fontSize: 36, fontWeight: 900, color: '#fff' }}>{S.noL}</div>
        </div>
        <Label x={1000} y={235} start={a(6, 0.1)} size={42} color={SOFT} center={false} weight={800}>{S.noFeathers}</Label>
        <SplitBar x={1000} y={330} yes={2} n={4} start={a(6, 0.45)} glow label={S.q.fur} />
        <SplitBar x={1000} y={490} yes={1} n={4} start={a(6, 0.8)} label={S.q.fly} />
      </Win>
      <Pill x={1000} y={650} start={a(7, 0.3)} color="rgba(256,255,255,0.14)" size={42}>{S.realTrees}</Pill>
      <Pill x={1000} y={735} start={a(8, 0.3)} color="rgba(62,255,122,0.28)" size={42}>{S.halfBest}</Pill>
      <Pill x={1000} y={820} start={a(9, 0.3)} color="rgba(256,255,255,0.14)" size={42}>{S.spam}</Pill>
    </Dark>
  );
};

// ---------- limit ----------
const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const rows: [string, number, number, number][] = [['eagle', 1, 1, 0], ['duck', 1, 1, 0], ['dog', 0, 0, 1], ['frog', 0, 0, 0]]; // bird, fly, fur
  const cols = [{ x: 440, w: 220 }, { x: 680, w: 270 }, { x: 960, w: 200 }];
  const heads = [S.birdQ, S.flyC, S.furC];
  const colStart = [a(0, 0.2), a(1, 0.2), a(2, 0.2)];
  const TL = 150, TT = 140, RH = 108;
  const mark = (v: number, color = GREEN) => <span style={{ color: v ? color : 'rgba(170,185,255,0.55)' }}>{v ? '✓' : '✗'}</span>;
  const stampBat = a(4, 0.1), stampPeng = a(4, 0.55);
  return (
    <Dark scene={scene} inn={false}>
      {heads.map((h, i) => <Label key={h} x={TL + cols[i].x + cols[i].w / 2 - 40} y={TT - 6} start={colStart[i]} size={42} color={i === 0 ? AI.amber : AI.glow} glow>{h}</Label>)}
      {rows.map(([l, bird, fly, fur], r) => (
        <div key={l} style={{ position: 'absolute', left: TL, top: TT + 60 + r * RH, width: 1130, height: RH - 10, opacity: ease(f, 4 + r * 4, 10) }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(255,255,255,0.12)' }} />
          <Img src={IMG(l)} style={{ position: 'absolute', left: 12, top: 8, width: 90, height: 90, borderRadius: 45, objectFit: 'cover' }} />
          <div style={{ position: 'absolute', left: 120, top: 22, fontSize: 46, fontWeight: 900, color: '#fff' }}>{S.animal[l]}</div>
          {[bird, fly, fur].map((v, i) => <div key={i} style={{ position: 'absolute', left: cols[i].x - 20, top: 6, width: cols[i].w, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: '96px', opacity: ease(f, colStart[i] + 8 + r * 4, 8) }}>{mark(v, i === 0 ? AI.amber : GREEN)}</div>)}
        </div>
      ))}
      {/* bracket: the fly column matches the bird column */}
      <Win from={a(3, 0.3)}>
        <div style={{ position: 'absolute', left: TL + cols[0].x - 10, top: TT + 52, width: cols[1].x + cols[1].w - cols[0].x + 20 + 0, height: 4 * RH + 20, border: `6px solid ${GREEN}`, borderRadius: 28, boxShadow: `0 0 28px ${GREEN}`, opacity: ease(f, a(3, 0.3), 10) }} />
        <Label x={TL + 560} y={TT + 62 + 4 * RH + 28} start={a(3, 0.5)} size={56} color={GREEN} glow>{S.rule}</Label>
      </Win>
      {/* newcomers */}
      {[['bat', stampBat, S.birdStamp, 360], ['penguin', stampPeng, S.notBirdStamp, 610]].map(([l, s, txt, y]) => (
        <Win key={l as string} from={(s as number) - 4}>
          <div style={{ position: 'absolute', left: 1330, top: (y as number) - 215, width: 540, height: 230, borderRadius: 30, background: 'rgba(255,255,255,0.08)', border: '3px solid rgba(255,255,255,0.3)', transform: `translateX(${(1 - ease(f, (s as number) - 4, 14)) * 160}px)` }}>
            <Img src={IMG(l as string)} style={{ position: 'absolute', left: 16, top: 16, width: 190, height: 190, borderRadius: 95, objectFit: 'cover' }} />
            <div style={{ position: 'absolute', left: 218, top: 12, fontSize: 44, fontWeight: 900, color: '#fff' }}>{S.animal[l as string]}</div>
            <div style={{ position: 'absolute', left: 218, top: 70, fontSize: 40, fontWeight: 900, color: AI.amber, opacity: ease(f, (s as number) + 4, 8), whiteSpace: 'nowrap' }}>{txt}</div>
            <div style={{ position: 'absolute', left: 218, top: 128, fontSize: 72, fontWeight: 900, color: RED, lineHeight: 1, opacity: ease(f, (s as number) + 22, 8), transform: `scale(${pop(f, (s as number) + 22)})`, textShadow: '0 0 24px rgba(239,67,67,0.7)' }}>✗</div>
          </div>
        </Win>
      ))}
      <Label x={960} y={755} start={a(5, 0.3)} size={58} color={AI.amber} glow>{S.fits}</Label>
    </Dark>
  );
};

// ---------- bits ----------
const GrayGrid: React.FC<{ x: number; y: number; size: number; ring?: number }> = ({ x, y, size, ring = 0 }) => {
  const cell = size / 12;
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, display: 'grid', gridTemplateColumns: `repeat(12, ${cell}px)`, gridAutoRows: `${cell}px`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 0 40px rgba(125,249,198,0.35)' }}>
      {GRID12.flatMap((row, yy) => row.map((v, xx) => {
        const isMax = xx === MAXPOS[0] && yy === MAXPOS[1];
        return <div key={`${xx}-${yy}`} style={{ background: `rgb(${v},${v},${Math.min(255, v + 18)})`, outline: '1px solid rgba(255,255,255,0.06)', boxShadow: isMax && ring ? `inset 0 0 0 4px ${AI.amber}, 0 0 ${16 + 8 * Math.sin(f / 5)}px ${AI.amber}` : undefined, position: 'relative', zIndex: isMax ? 2 : 0 }} />;
      }))}
    </div>
  );
};

const Bits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const G = { x: 100, y: 130, size: 560 };
  const toGrid = ease(f, a(3), 14);
  const chipOp = ease(f, 4, 10) * (1 - ease(f, a(1), 10));
  const catOp = ease(f, a(1), 12) * (1 - toGrid);
  // the range bar (0..255) halves
  const BX = 790, BW = 1000;
  const lohi = (() => {
    let lo = 0, hi = 255;
    const times = [a(3, 0.55), a(4, 0.2), a(4, 0.52), a(4, 0.6), a(4, 0.68), a(4, 0.76), a(4, 0.84), a(4, 0.92)];
    let shown: [number, number] = [0, 255];
    BITS_STEPS.forEach(([m, yes], i) => {
      if (f >= times[i]) { if (yes) lo = m; else hi = m - 1; shown = [lo, hi]; }
    });
    return shown;
  })();
  const barOp = ease(f, a(3, 0.3), 10) * (1 - ease(f, a(5, 0.1), 10));
  const chipTimes = [a(3, 0.55), a(4, 0.2), a(4, 0.52), a(4, 0.6), a(4, 0.68), a(4, 0.76), a(4, 0.84), a(4, 0.92)];
  const chips = BITS_STEPS.map(([m, yes], i) => ({ m, yes, s: chipTimes[i], x: 800 + (i < 4 ? 0 : 520), y: 360 + (i % 4) * 86 }));
  const bits = BITS_STEPS.map(([, y]) => (y ? 1 : 0));
  const chipsOp = 1 - 0.65 * ease(f, a(5, 0.1), 12) - 0.35 * ease(f, a(7), 12);
  return (
    <Dark scene={scene} inn={false}>
      {/* L0: a generic chip */}
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: chipOp }}>
        <svg style={{ position: 'absolute', left: 710, top: 200 }} width={500} height={500} viewBox="0 0 500 500">
          {range(6).map((i) => <g key={i} stroke={AI.glow} strokeWidth={8} strokeLinecap="round"><path d={`M${90 + i * 64} 70 V20`} /><path d={`M${90 + i * 64} 430 V480`} /><path d={`M70 ${90 + i * 64} H20`} /><path d={`M430 ${90 + i * 64} H480`} /></g>)}
          <rect x={70} y={70} width={360} height={360} rx={36} fill="#10173f" stroke={AI.glow} strokeWidth={8} style={{ filter: `drop-shadow(0 0 ${14 + 8 * Math.sin(f / 7)}px ${AI.glow})` }} />
          {range(9).map((i) => <text key={i} x={140 + (i % 3) * 110} y={170 + Math.floor(i / 3) * 105} fontSize={70} fontWeight={900} fill={(i + Math.floor(f / 12)) % 2 ? AI.glow : AMBER_} fontFamily={FONT} textAnchor="middle" opacity={0.95}>{(i * 7 + Math.floor(f / 12)) % 3 === 0 ? 0 : 1}</text>)}
        </svg>
      </div>
      {/* L1: kitten + 0..255 bar */}
      <div style={{ position: 'absolute', left: G.x, top: G.y, width: G.size, height: G.size, borderRadius: 16, overflow: 'hidden', opacity: catOp, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }}><Img src={IMG('cat')} style={{ width: G.size, height: G.size, objectFit: 'cover' }} /></div>
      <Win from={a(1, 0.3)} to={a(3, 0.3)}>
        <div style={{ position: 'absolute', left: BX, top: 300, width: BW, height: 70, borderRadius: 16, background: 'linear-gradient(90deg, #000, #fff)', border: '3px solid rgba(255,255,255,0.4)', opacity: ease(f, a(1, 0.3), 12) }} />
        <Label x={BX} y={385} start={a(1, 0.4)} size={52} color="#fff" center={false}>0</Label>
        <Label x={BX + BW} y={385} start={a(1, 0.4)} size={52} color="#fff" center={false} >255</Label>
      </Win>
      {/* L2 */}
      <Win from={a(2, 0.3)} to={a(3, 0.3)}>
        <div style={{ position: 'absolute', left: 800, top: 520, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex={'256 = 2^{8}'} size={96} color="#fff" /><span style={{ fontSize: 60, color: SOFT, fontWeight: 900 }}>→</span><span style={{ fontSize: 66, fontWeight: 900, color: AI.glow }}>{S.q8}</span>
        </div>
      </Win>
      {/* L3+: the grid */}
      <div style={{ opacity: toGrid }}><GrayGrid x={G.x} y={G.y} size={G.size} ring={1} /></div>
      <Ring x={G.x + MAXPOS[0] * (G.size / 12) - 2} y={G.y + MAXPOS[1] * (G.size / 12) - 2} w={G.size / 12 + 4} h={G.size / 12 + 4} start={a(3, 0.2)} color={AI.amber} radius={8} width={7} />
      <Label x={G.x + G.size / 2} y={G.y + G.size + 28} start={a(3, 0.32)} size={100} color={AI.amber} glow>{MAXV}</Label>
      {/* the range bar */}
      <div style={{ opacity: barOp }}>
        <div style={{ position: 'absolute', left: BX, top: 200, width: BW, height: 60, borderRadius: 14, background: 'rgba(255,255,255,0.12)', border: '3px solid rgba(255,255,255,0.3)' }} />
        <div style={{ position: 'absolute', left: BX + (lohi[0] / 256) * BW, top: 200, width: Math.max(5, ((lohi[1] - lohi[0] + 1) / 256) * BW), height: 60, borderRadius: 10, background: GREEN, boxShadow: `0 0 28px ${GREEN}` }} />
        <div style={{ position: 'absolute', left: BX, top: 266, fontSize: 40, fontWeight: 900, color: SOFT }}>0</div>
        <div style={{ position: 'absolute', left: BX + BW, top: 266, transform: 'translateX(-100%)', fontSize: 40, fontWeight: 900, color: SOFT }}>255</div>
      </div>
      <div style={{ opacity: chipsOp }}>
        {chips.map((c, i) => f >= c.s && (
          <div key={i} style={{ position: 'absolute', left: c.x, top: c.y, display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, c.s, 6), transform: `scale(${pop(f, c.s)})`, transformOrigin: '0 50%' }}>
            <div style={{ background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.3)', borderRadius: 18, padding: '2px 22px', fontSize: 46, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{S.ge(c.m)}</div>
            <div style={{ background: c.yes ? '#21c45d' : VIOLET, borderRadius: 999, padding: '0 24px', fontSize: 40, fontWeight: 900, color: '#fff', lineHeight: '56px' }}>{c.yes ? S.yes : S.no}</div>
          </div>
        ))}
      </div>
      {/* L5: the bits */}
      <div style={{ position: 'absolute', left: BX, top: 710, display: 'flex', gap: 14 }}>
        {bits.map((b, i) => {
          const s = a(5, 0.5 + i * 0.06);
          return <div key={i} style={{ width: 106, height: 112, borderRadius: 20, background: b ? 'rgba(125,249,198,0.22)' : 'rgba(255,255,255,0.08)', border: `4px solid ${b ? AI.glow : 'rgba(255,255,255,0.3)'}`, color: b ? AI.glow : '#fff', fontSize: 82, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: b ? `0 0 20px ${AI.glow}` : undefined, opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})`, boxShadow: i === 0 && f >= a(7, 0.2) ? `0 0 34px ${AI.amber}` : undefined }}>{b}</div>;
        })}
      </div>
      <Label x={BX} y={178} start={a(6, 0.3)} size={100} color="#fff" center={false} glow>{bits.join('')} = {MAXV}</Label>
      <Label x={BX + 53} y={660} start={a(7, 0.15)} size={46} color={AI.amber} glow>{S.bit}</Label>
      <Label x={1300} y={575} start={a(7, 0.5)} size={84} color={AI.glow} glow>{S.pixel8}</Label>
    </Dark>
  );
};
const AMBER_ = AI.amber;

// ---------- math used ----------
const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const defs = [
    { t: S.mathChips[0], color: C.primary, s: at(scene, 1, 0.05) },
    { t: S.mathChips[1], color: C.violet, s: at(scene, 1, 0.6) },
    { t: S.mathChips[2], color: C.blue, s: at(scene, 2, 0.25) },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 120, width: 1620, height: 700, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {defs.map((c, i) => f >= c.s && (
        <div key={i} style={{ position: 'absolute', left: 960, top: 170 + i * 150, transform: `translateX(-50%) scale(${pop(f, c.s)})`, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', padding: '0 70px', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>
      ))}
      <div style={{ position: 'absolute', left: 230, top: 650, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{S.grade}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <Dark scene={scene} out={false}>
      <div style={{ position: 'absolute', left: 120, top: 128, width: 1680, fontSize: 66, fontWeight: 900, lineHeight: 1.12, textAlign: 'center', ...fadeUp(f, 6) }}><Glow>{S.sum1}</Glow></div>
      <QTree x={150} y={300} w={1620} h={400} levels={20} highlight={[1, 0, 0, 1, 1]} r={10} />
      <Label x={1320} y={725} start={14} size={90} color={AI.amber} glow>1,048,576</Label>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text={S.signoff} tagline={S.badge} />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{S.next}</div>
      </div>
    </Dark>
  );
};

// ---------- thumbnails (packaging.md): a = default ----------
const ThumbHook: React.FC<{ lines: React.ReactNode[]; size?: number; top?: number }> = ({ lines, size = 112, top = 34 }) => (
  <div style={{ position: 'absolute', left: 56, top, fontSize: size, fontWeight: 900, lineHeight: 1.0, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.6)', fontFamily: FONT }}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const ThumbTree: React.FC<{ x?: number; y?: number; w?: number; h?: number; bubble?: number }> = ({ x = 40, y = 370, w = 1200, h = 300, bubble = 1.1 }) => (
  <QTree x={x} y={y} w={w} h={h} levels={20} highlight={[1, 0, 0, 1, 1]} r={9} bubble={bubble} W={1280} H={720} thick={1.25} />
);
const ThumbBrand: React.FC = () => <div style={{ position: 'absolute', left: 56, bottom: 22, background: 'rgba(255,255,255,0.92)', borderRadius: 18, padding: '8px 18px' }}><BrandMark size={36} /></div>;
const ThumbA: React.FC = () => (
  <AIPanel style={{ fontFamily: FONT }}>
    <ThumbHook lines={[S.hook[0], <Glow key="g" color={GREEN}>{S.hook[1]}</Glow>]} />
    <div style={{ position: 'absolute', right: 40, top: 190, fontSize: 88, fontWeight: 900, color: AI.amber, textShadow: `0 0 30px ${AI.amber}aa`, fontFamily: FONT }}>1,048,576</div>
    <ThumbTree y={340} h={300} />
    <ThumbBrand />
  </AIPanel>
);
const ThumbB: React.FC = () => (
  <AIPanel style={{ fontFamily: FONT }}>
    <div style={{ position: 'absolute', left: 770, top: 215, width: 470, height: 470, overflow: 'hidden', borderRadius: 30, boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}><Img src={IMG('penguin')} style={{ width: 470, height: 470, objectFit: 'cover' }} /></div>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1280} height={720}>
      {(() => { const rnd = mulberry32(7); return range(520).map((i) => {
        const t = rnd(), u = rnd();
        const px = 30 + t * 740, spread = 0.1 + (1 - t) * 0.9;
        const py = 450 + (u - 0.5) * 2 * 250 * spread;
        return <circle key={i} cx={px} cy={py} r={3 + t * 3} fill={AI.glow} opacity={0.2 + t * 0.55} />;
      }); })()}
      <path d="M40 450 L170 390 L290 500 L420 410 L550 490 L680 430 L790 460" fill="none" stroke={GREEN} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${GREEN})` }} />
      <circle cx={790} cy={460} r={15} fill={GREEN} style={{ filter: `drop-shadow(0 0 12px ${GREEN})` }} />
    </svg>
    <ThumbHook lines={[S.hook[0], <Glow key="g" color={GREEN}>{S.hook[1]}</Glow>]} />
    <ThumbBrand />
  </AIPanel>
);
const ThumbC: React.FC = () => (
  <AIPanel style={{ fontFamily: FONT }}>
    <ThumbHook lines={[S.hookC[0], <Glow key="g" color={AI.amber}>{S.hookC[1]}</Glow>]} size={130} />
    <div style={{ position: 'absolute', right: 40, top: 215, fontSize: 88, fontWeight: 900, color: AI.amber, textShadow: `0 0 30px ${AI.amber}aa`, fontFamily: FONT }}>1,048,576</div>
    <ThumbTree y={340} h={300} />
    <ThumbBrand />
  </AIPanel>
);
export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'a';
  return v === 'b' ? <ThumbB /> : v === 'c' ? <ThumbC /> : <ThumbA />;
};


export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const W = wide ? 1440 : 1080, H = wide ? 1080 : 1440;
  const hs = wide ? 120 : 132;
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: wide ? 60 : 110, textAlign: 'center', fontSize: hs, fontWeight: 900, lineHeight: 1.08, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.6)' }}>
        <div>{S.hook[0]}</div><div><Glow color={GREEN}>{S.hook[1]}</Glow></div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: wide ? 400 : 520, textAlign: 'center', fontSize: wide ? 104 : 110, fontWeight: 900, color: AI.amber, textShadow: `0 0 30px ${AI.amber}aa` }}>1,048,576</div>
      <QTree x={wide ? 60 : 40} y={wide ? 560 : 760} w={wide ? 1320 : 1000} h={wide ? 330 : 400} levels={20} highlight={[1, 0, 0, 1, 1]} r={10} bubble={1.2} W={W} H={H} thick={1.4} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: wide ? 60 : 130, textAlign: 'center', fontSize: wide ? 48 : 54, fontWeight: 800, color: SOFT }}>AI里的数学 · 第11期</div>
    </AIPanel>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, game: Game, doubling: Doubling, try1: Try1, 'try1-answer': Try1Answer, million: Million, animals: Animals,
  try2: Try2, 'try2-answer': Try2Answer, learn: Learn, limit: Limit, bits: Bits, 'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={S.badge} font={ZH_FONT} /> : null;
