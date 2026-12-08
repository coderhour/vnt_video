import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ZH_FONT as NUNITO, ZH_FONT } from '../../lib/fonts';
import { AI, AIPanel, AIThumbFrame, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';
import E from './edges.json';

export const SLUG = '2026-12-08-ai-edges-zh';
const CAT = staticFile(`${SLUG}/cat.jpg`);
const CAT_T = staticFile(`${SLUG}/cat-thumb.jpg`);
const EDGES = staticFile(`${SLUG}/edges.png`);
const EDGES_T = staticFile(`${SLUG}/edges-thumb.png`);

const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const ERR = '#ef4343';
const SOFT = '#c9d2ff';
const AMB = AI.amber;

const hf = (x: React.ReactNode) => <span style={{ fontFamily: NUNITO }}>{x}</span>;
// ---------- all on-screen words (the zh twin replaces only this block) ----------
const t = {
  series: 'AI里的数学',
  leg1: '1 = 白色', leg0: '0 = 黑色', edgeChange: '边缘 = 变化', left: '左', right: '右', rule: '右 − 左',
  odd: '1个捣乱的像素', three: '3行', card1: '× 盖在上面的数', card2: '+ 把9个结果加起来', weights: '权重', inputs: '输入', filter: '滤波器',
  drops: '× 0 → 被消掉', same: '× 1 → 不变', up: '暗 → 亮', down: '亮 → 暗', sign: '正负号 = 方向',
  weak: '很弱的边缘', trap5: '5 → 负号都丢了', trap8: '8 → 只加没乘', what: '算出来是多少？', bigOrZero: '大数，还是0？',
  noEdge: '没有变化 → 没有边缘', outside: ['外面', '= 黑色 = 0'], stops: (k: number) => `${k}次`, stops64: ['64次', '→ 8 × 8'], lrOnly: ['左 ↔ 右', '只看左右'],
  both: ['左右的大小', '+ 上下的大小'], twelve: '12 × 12 个像素', nearZero: '≈ 0：几乎没有边缘', px256: '256 像素', stops65: '≈ 65000 次', times9: '每次 × 9 个乘法',
  filters2: '× 两个滤波器', mathTitle: '你用到的数学', cEnd: 0.58, million: '> 100万', mult: '个乘法', smooth: '平滑 → 更暗', f96: '96个滤波器', credit: '示意图（参考：Krizhevsky 等，2012）', notTyped: '不是人填的',
  photos: '≈ 120万张训练照片', measure: '量误差', nudge: '微调', angles: '很多角度的边缘', blobs: '色块', notCat: '边缘 ≠ 猫',
  stages: ['边缘', '形状', '部位（耳朵）'], roughly: '大致如此', timesPlus: '先乘 再加',
  recallBubble: ['太阳', '月亮', '星星'], picNum: '图片 = 数字', patch: '一小块',
  chips: ['像素 × 滤波器的数', '9个结果相加', '负数：正负号 = 方向', '减法：右 − 左'], grade: '小学5–6年级数学',
  summary: <>滤波器滑一滑，乘一乘，<Glow>加</Glow>一加：边缘就亮了。</>, signoff: '去找边缘吧！', next: '下期：一层层的小判断器',
  countdown: <>暂停，试一试<span style={{ color: C.primary }}>！</span></>,
  hook: [hf('9个数'), hf('画出了'), hf(<Glow>这个</Glow>)], hookSize: 124,
  hookB: hf(<>9个数画出了<Glow>这个</Glow></>),
  hookC: [hf('它只看'), hf(<Glow color={AI.amber}>线条</Glow>)],
  rgb: ['红', '绿', '蓝'], CW: 50,
  mul: '×',
};

// ---------- data (verify.py) ----------
const HEART = ['00000000', '01100110', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'];
const X = HEART.map((r) => [...r].map(Number));
const px = (r: number, c: number) => X[r]?.[c] ?? 0; // outside the picture = black
const LRF = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]];
const TBF = [[-1, -1, -1], [0, 0, 0], [1, 1, 1]];
const patch = (r: number, c: number) => range(3).map((i) => range(3).map((j) => px(r + i - 1, c + j - 1)));
const conv = (F: number[][], r: number, c: number) => { const p = patch(r, c); return range(3).reduce((a, i) => a + range(3).reduce((b, j) => b + F[i][j] * p[i][j], 0), 0); };
const OUT = range(8).map((r) => range(8).map((c) => conv(LRF, r, c)));
const OUT_TB = range(8).map((r) => range(8).map((c) => conv(TBF, r, c)));
const BOTH = range(8).map((r) => range(8).map((c) => Math.abs(OUT[r][c]) + Math.abs(OUT_TB[r][c])));
const BMAX = Math.max(...BOTH.flat());
const GRAY = E.gray12 as number[][];
const sg = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

// ---------- layout ----------
const HX = 110, HY = 108, HC = 84; // heart grid
const OX = 830, OY = 108, OC = 84; // output grid
const hx = (c: number) => HX + c * HC, hy = (r: number) => HY + r * HC;
const ox = (c: number) => OX + c * OC, oy = (r: number) => OY + r * OC;
const PX0 = 1530; // right panel (when both grids are shown)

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
      textShadow: glow ? `0 0 24px ${color}99` : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; fg?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, fg, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: fg ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};

/** A glowing ring (absolute coordinates). */
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; radius?: number; width?: number; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = AMB, radius = 14, width = 6, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 4, top: y - 4, width: w + 8, height: h + 8, boxSizing: 'border-box', border: `${width}px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: radius, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      transform: `scale(${1 + (1 - p) * 0.2 + 0.012 * Math.sin((f - start) / 5)})`, boxShadow: `0 0 20px ${color}, inset 0 0 12px ${color}55` }} />
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = false, out = false, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: ZH_FONT }}>{children}</AIPanel></AbsoluteFill>;
};

const DarkCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

const Arrow: React.FC<{ w: number; color?: string }> = ({ w, color = AI.glow }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} /></svg>
);

// ---------- cells: one component draws every grid in the episode ----------
type Spec = { text?: string; fill?: string; color?: string; op?: number; ring?: string; fs?: number; glow?: string; dashed?: boolean; dy?: number };
const Cells: React.FC<{ x: number; y: number; cell: number; rows?: number; cols?: number; fn: (r: number, c: number) => Spec }> = ({ x, y, cell, rows = 8, cols = 8, fn }) => (
  <>
    {range(rows).flatMap((r) => range(cols).map((c) => {
      const s = fn(r, c);
      return (
        <div key={`${r}-${c}`} style={{ position: 'absolute', left: x + c * cell + 2, top: y + r * cell + 2, width: cell - 4, height: cell - 4, boxSizing: 'border-box', borderRadius: cell * 0.12, background: s.fill ?? 'transparent', opacity: s.op ?? 1,
          border: s.ring ? `${s.dashed ? 4 : 5}px ${s.dashed ? 'dashed' : 'solid'} ${s.ring}` : '1px solid rgba(150,170,255,0.10)', boxShadow: s.glow ? `0 0 ${cell * 0.28}px ${s.glow}` : undefined,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO, fontSize: s.fs ?? cell * 0.5, fontWeight: 900, color: s.color ?? '#fff', letterSpacing: -1, paddingTop: s.dy ?? 0, whiteSpace: 'nowrap' }}>{s.text}</div>
      );
    }))}
  </>
);

const mixc = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
const DARKC = [7, 10, 34], WHITEC = [236, 241, 255];
/** One heart pixel: lit white with a green glow, or near-black. */
const heartSpec = (v: number, lit = 1, fs = 48): Spec => (v
  ? { text: '1', fill: mixc(DARKC, WHITEC, lit), color: lit > 0.5 ? '#0b1030' : 'rgba(150,170,255,0.7)', glow: lit > 0.3 ? `rgba(125,249,198,${0.7 * lit})` : undefined, fs, dy: 26 }
  : { text: '0', fill: mixc(DARKC, DARKC, 0), color: 'rgba(150,170,255,0.7)', fs, dy: 26 });

/** One output number: neutral until `mix` = 1, then green (positive) / amber (negative), brightness by size. */
const outSpec = (v: number, shown: boolean, mix: number, numbers = true, fs = 44): Spec => {
  if (!shown) return { fill: 'rgba(255,255,255,0.04)' };
  const col = v > 0 ? [125, 249, 198] : [255, 194, 71];
  const a = v === 0 ? 0 : 0.2 + 0.55 * (Math.abs(v) / 3);
  const neutral = [46, 54, 110];
  const fill = v === 0 ? mixc(neutral, [10, 14, 40], mix) : mixc(neutral, [Math.round(10 + (col[0] - 10) * a), Math.round(14 + (col[1] - 14) * a), Math.round(40 + (col[2] - 40) * a)], mix);
  return { text: numbers ? sg(v) : undefined, fill, color: v === 0 && mix > 0.5 ? 'rgba(200,210,255,0.6)' : '#fff', fs, glow: v !== 0 && mix > 0.5 ? `${v > 0 ? 'rgba(125,249,198' : 'rgba(255,194,71'},${0.6 * a})` : undefined };
};

const Tile: React.FC<{ x: number; y: number; cell: number; F?: number[][]; over?: boolean; colAt?: number[]; rot?: number; op?: number; fs?: number }> = ({ x, y, cell, F = LRF, over = false, colAt, rot = 0, op = 1, fs }) => {
  const f = useCurrentFrame();
  const numCol = (v: number) => (v < 0 ? AMB : v > 0 ? AI.glow : 'rgba(255,255,255,0.6)');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cell * 3, height: cell * 3, opacity: op, transform: `rotate(${rot}deg)`, borderRadius: cell * 0.14, boxSizing: 'border-box', border: `${over ? 6 : 6}px solid ${AI.glow}`, boxShadow: `0 0 28px rgba(125,249,198,0.6), inset 0 0 18px rgba(125,249,198,0.25)`,
      background: over ? 'rgba(125,249,198,0.10)' : 'rgba(14,20,64,0.88)', overflow: 'hidden' }}>
      {range(3).flatMap((i) => range(3).map((j) => {
        const v = F[i][j];
        const o = colAt ? ease(f, colAt[j], 8) : 1;
        return (
          <div key={`${i}${j}`} style={{ position: 'absolute', left: (j * (cell * 3 - 12)) / 3, top: (i * (cell * 3 - 12)) / 3, width: (cell * 3 - 12) / 3, height: (cell * 3 - 12) / 3, boxSizing: 'border-box', border: '2px solid rgba(125,249,198,0.35)', opacity: o,
            display: 'flex', alignItems: over ? 'flex-start' : 'center', justifyContent: over ? 'flex-start' : 'center', padding: over ? '1px 5px' : 0, fontFamily: NUNITO, fontWeight: 900, color: numCol(v), fontSize: over ? 32 : fs ?? cell * 0.52, textShadow: `0 0 10px ${numCol(v)}88`, transform: `scale(${colAt ? 0.7 + 0.3 * pop(f, colAt[j]) : 1})` }}>{fs === 0 ? '' : sg(v)}</div>
        );
      }))}
    </div>
  );
};

/** The thin green line along the heart's outline (cells of 1 next to a 0). */
const Boundary: React.FC<{ x: number; y: number; cell: number; start: number; end?: number; color?: string }> = ({ x, y, cell, start, end = INF, color = AI.glow }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const segs: [number, number, number, number][] = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (X[r][c]) {
    if (!px(r - 1, c)) segs.push([c, r, c + 1, r]);
    if (!px(r + 1, c)) segs.push([c, r + 1, c + 1, r + 1]);
    if (!px(r, c - 1)) segs.push([c, r, c, r + 1]);
    if (!px(r, c + 1)) segs.push([c + 1, r, c + 1, r + 1]);
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      {segs.map((s, i) => <line key={i} x1={x + s[0] * cell} y1={y + s[1] * cell} x2={x + s[2] * cell} y2={y + s[3] * cell} stroke={color} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />)}
    </svg>
  );
};

/** A number that flies from one point to another. */
const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, start, dur = 24, size = 96, color = AI.glow, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const k = ease(f, start, dur);
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * k, top: from[1] + (to[1] - from[1]) * k, transform: 'translate(-50%, -50%)', fontSize: size + (44 - size) * k, fontWeight: 900, color, textShadow: `0 0 20px ${color}`, whiteSpace: 'nowrap' }}>{children}</div>;
};

/** The 3×3 grid of nine products beside the patch, with its column headers. */
const ProdPanel: React.FC<{ x: number; y: number; cell?: number; P: number[][]; colAt: number[]; dimMid?: number; start: number; end?: number; F?: number[][] }> = ({ x, y, cell = 130, P, colAt, dimMid = INF, start, end = INF, F = LRF }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x - 10, top: y - 10, width: cell * 3 + 20, height: cell * 3 + 20, borderRadius: 26, background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(170,180,255,0.3)' }} />
      {range(3).map((j) => <div key={`h${j}`} style={{ position: 'absolute', left: x + j * cell, top: y - 62, width: cell, textAlign: 'center', fontSize: 44, fontWeight: 900, color: F[0][j] < 0 ? AMB : F[0][j] > 0 ? AI.glow : 'rgba(255,255,255,0.65)', opacity: ease(f, start, 10) * (1 - 0.7 * (j === 1 ? ease(f, dimMid, 10) : 0)) }}>{t.mul}{sg(F[0][j])}</div>)}
      {range(3).flatMap((i) => range(3).map((j) => {
        const s = colAt[j];
        if (f < s) return null;
        const v = P[i][j] * F[i][j];
        const col = v > 0 ? AI.glow : v < 0 ? AMB : 'rgba(255,255,255,0.7)';
        return <div key={`${i}${j}`} style={{ position: 'absolute', left: x + j * cell, top: y + i * cell, width: cell, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: col, textShadow: v ? `0 0 16px ${col}88` : undefined,
          transform: `scale(${0.7 + 0.3 * pop(f, s + i * 4)})`, opacity: ease(f, s + i * 4, 6) * (j === 1 ? 1 - 0.72 * ease(f, dimMid, 10) : 1) }}>{sg(v)}</div>;
      }))}
    </div>
  );
};

/** Faint squares for the heart's cells. `dimFn` gives each cell its opacity. */
const HeartGrid: React.FC<{ lit?: (r: number) => number; dimFn?: (r: number, c: number) => number; x?: number; y?: number; cell?: number; fs?: number }> = ({ lit = () => 1, dimFn = () => 1, x = HX, y = HY, cell = HC, fs = 48 }) => (
  <Cells x={x} y={y} cell={cell} fn={(r, c) => ({ ...heartSpec(X[r][c], lit(r), fs), op: dimFn(r, c) })} />
);

const inPatch = (r: number, c: number, r0: number, c0: number) => r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3;

// =============== scenes ===============
const PS = 720, PX = 600, PY = 70; // intro photo

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 0, 0.93);
  const p = interpolate(f, [10, end], [0, 1], clamp);
  const sx = PX + PS * p;
  const L1 = at(scene, 1);
  return (
    <Dark scene={scene} out>
      <Img src={CAT} style={{ position: 'absolute', left: PX, top: PY, width: PS, height: PS, objectFit: 'cover', borderRadius: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
      <div style={{ position: 'absolute', left: PX, top: PY, width: PS * p, height: PS, overflow: 'hidden', borderRadius: 24, background: '#000' }}>
        <Img src={EDGES} style={{ position: 'absolute', left: 0, top: 0, width: PS, height: PS }} />
      </div>
      {p > 0 && p < 1 && <div style={{ position: 'absolute', left: sx - 4, top: PY, width: 8, height: PS, background: AI.glow, boxShadow: `0 0 30px 8px ${AI.glow}` }} />}
      {f >= 6 && <Tile x={sx - 105} y={PY + PS / 2 - 105} cell={70} />}
      <Label x={PX + PS + 150} y={PY + PS / 2 - 80} start={L1 + 6} size={150} color={AMB} glow>?</Label>
    </Dark>
  );
};

const PencilIcon: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 100 100"><g transform="rotate(40 50 50)"><rect x={40} y={6} width={20} height={64} rx={4} fill="#ffc247" /><path d="M40 70 H60 L50 92 Z" fill="#f1d3a1" /><path d="M46 84 H54 L50 92 Z" fill="#333" /><rect x={40} y={6} width={20} height={12} rx={4} fill="#ff7a8a" /></g></svg>
);

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const L1 = at(scene, 1);
  const card = (x: number, s: number, content: React.ReactNode) => <DarkCard x={x} y={500} w={340} h={320} start={s}>{content}</DarkCard>;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 270, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      {card(330, L1 + 4, <><Tile x={50} y={60} cell={64} fs={36} /><div style={{ position: 'absolute', left: 190, top: 170 }}><PencilIcon w={140} /></div></>)}
      <div style={{ position: 'absolute', left: 690, top: 600, opacity: ease(f, L1 + 14, 10) }}><Arrow w={110} /></div>
      {card(830, L1 + 18, <Cells x={50} y={46} cell={30} fn={(r, c) => ({ ...heartSpec(X[r][c], 1), text: undefined })} />)}
      <div style={{ position: 'absolute', left: 1190, top: 600, opacity: ease(f, L1 + 30, 10) }}><Arrow w={110} /></div>
      {card(1330, L1 + 34, <Cells x={50} y={46} cell={30} fn={(r, c) => ({ fill: mixc(DARKC, [125, 249, 198], BOTH[r][c] / BMAX), glow: BOTH[r][c] ? 'rgba(125,249,198,0.35)' : undefined })} />)}
    </>
  );
};

const DialSvg: React.FC<{ size: number; angle?: number }> = ({ size, angle = -40 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 6px ${C.violet}99)` }}>
    <circle cx={50} cy={50} r={44} fill="#fff" stroke={C.violet} strokeWidth={7} />
    {range(9).map((i) => { const a = ((-120 + i * 30) * Math.PI) / 180; return <line key={i} x1={50 + 36 * Math.sin(a)} y1={50 - 36 * Math.cos(a)} x2={50 + 42 * Math.sin(a)} y2={50 - 42 * Math.cos(a)} stroke={C.violet} strokeWidth={4} opacity={0.6} />; })}
    <g transform={`rotate(${angle} 50 50)`}><line x1={50} y1={50} x2={50} y2={20} stroke={C.violet} strokeWidth={9} strokeLinecap="round" /><circle cx={50} cy={50} r={8} fill={C.violet} /></g>
  </svg>
);

const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <>
      <Win to={L1}>
        <div style={{ position: 'absolute', left: 330, top: 300, ...fadeUp(f, 4) }}><DialSvg size={300} angle={-40 + 70 * ease(f, 20, 40)} /></div>
        <div style={{ position: 'absolute', left: 700, top: 380, ...fadeUp(f, 14) }}><Arrow w={150} color={C.violet} /></div>
        <div style={{ position: 'absolute', left: 900, top: 290, display: 'flex', gap: 24, background: '#fff', border: `6px solid ${C.violet}`, borderRadius: 48, padding: '40px 44px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)', ...fadeUp(f, 20) }}>
          {t.recallBubble.map((w, i) => <div key={i} style={{ fontSize: 60, fontWeight: 900, color: C.violet, background: C.violetSoft, borderRadius: 999, padding: '10px 30px' }}>{w}</div>)}
        </div>
      </Win>
      <Win from={L1}>
        <Img src={CAT} style={{ position: 'absolute', left: 250, top: 230, width: 340, height: 340, borderRadius: 28, objectFit: 'cover', boxShadow: '0 12px 36px rgba(30,40,80,0.25)', ...fadeUp(f, L1 + 4) }} />
        <div style={{ position: 'absolute', left: 640, top: 340, ...fadeUp(f, L1 + 14) }}><Arrow w={150} color={C.primary} /></div>
        <DarkCard x={850} y={200} w={420} h={420} start={L1 + 16}>
          <Cells x={40} y={40} cell={28} rows={12} cols={12} fn={(r, c) => ({ fill: `rgb(${GRAY[r][c]},${GRAY[r][c]},${GRAY[r][c]})` })} />
        </DarkCard>
        <Label x={760} y={680} start={L1 + 30} size={80} color={C.ink}>{t.picNum}</Label>
      </Win>
    </>
  );
};

const EDGE_ROW = X[4];
const Edge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5] = range(6).map((i) => at(scene, i));
  const focus = f < L3 ? -1 : f < L4 ? 3 : f < L5 ? 1 : 3;
  const rowDim = ease(f, L2, 12);
  const SX = 960, SY = 520, SC = 100;
  const res = [{ c: 1, s: L4 + 20, v: 1 }, { c: 3, s: L5 + 20, v: 0 }];
  const eq = (s: number, e: number, txt: string, col: string) => <Label x={1360} y={710} start={s} end={e} size={88} color={col} glow>{txt}</Label>;
  const ringStrip = focus >= 0;
  return (
    <Dark scene={scene} inn>
      <HeartGrid lit={(r) => ease(f, 4 + r * 7, 8)} dimFn={(r) => 1 - 0.7 * rowDim * (r === 4 ? 0 : 1)} />
      <Boundary x={HX} y={HY} cell={HC} start={L1 + 4} end={L2} />
      <Pill x={900} y={90} start={L0 + 20} end={L2} color="#ecf1ff" fg="#0b1030" size={56}>{t.leg1}</Pill>
      <Pill x={900} y={200} start={L0 + 34} end={L2} color="#070a22" size={56}><span style={{ color: 'rgba(170,185,255,0.9)' }}>{t.leg0}</span></Pill>
      <Label x={1360} y={340} start={L1 + 10} size={76} color={AI.glow} glow>{t.edgeChange}</Label>
      <Ring x={hx(0)} y={hy(4)} w={8 * HC} h={HC} start={L2 + 4} color={AI.glow} radius={18} />
      <Win from={L2}>
        {range(8).map((c) => {
          const s = L2 + 8 + c * 3;
          const sp = heartSpec(EDGE_ROW[c], 1, 64);
          return <div key={c} style={{ position: 'absolute', left: SX + c * SC + 3, top: SY, width: SC - 6, height: SC - 6, borderRadius: 14, background: sp.fill, boxShadow: sp.glow ? `0 0 20px ${sp.glow}` : undefined, color: sp.color, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * pop(f, s)})` }}>{sp.text}</div>;
        })}
      </Win>
      {ringStrip && <Ring x={SX + focus * SC + 3} y={SY} w={SC - 6} h={SC - 6} start={f < L4 ? L3 : f < L5 ? L4 : L5} end={f < L4 ? L4 : f < L5 ? L5 : INF} color="#fff" radius={14} />}
      {ringStrip && <Ring x={hx(focus)} y={hy(4)} w={HC} h={HC} start={f < L4 ? L3 : f < L5 ? L4 : L5} end={f < L4 ? L4 : f < L5 ? L5 : INF} color="#fff" radius={14} />}
      {range(3).map((k) => {
        const [s, e] = [[L3, L4], [L4, L5], [L5, INF]][k];
        const fc = [3, 1, 3][k];
        return (
          <div key={k}>
            <Label x={SX + (fc - 1) * SC + SC / 2} y={SY - 66} start={s} end={e} size={48} color={AMB}>{t.left}</Label>
            <Label x={SX + (fc + 1) * SC + SC / 2} y={SY - 66} start={s} end={e} size={48} color={AI.glow}>{t.right}</Label>
          </div>
        );
      })}
      <Pill x={1360} y={130} start={L3 + 10} color={C.violet} center size={60}>{t.rule}</Pill>
      {res.map((r) => <Label key={r.c} x={SX + r.c * SC + SC / 2} y={SY + 108} start={r.s} size={68} color={r.v > 0 ? AI.glow : r.v < 0 ? AMB : 'rgba(255,255,255,0.7)'} glow={r.v !== 0}>{sg(r.v)}</Label>)}
      {eq(L4 + 6, L5, '1 − 0 = 1', AI.glow)}
      {eq(L5 + 6, INF, '1 − 1 = 0', 'rgba(255,255,255,0.8)')}
    </Dark>
  );
};

const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4] = range(5).map((i) => at(scene, i));
  const half = at(scene, 0, 0.5);
  // the tile flies from the panel onto the heart patch (rows 4-6, cols 0-2)
  const k = ease(f, L2 + 4, 26);
  const cell = 150 + (HC - 150) * k;
  const tx = 1000 + (hx(0) - 1000) * k, ty = 150 + (hy(4) - 150) * k;
  return (
    <Dark scene={scene}>
      <HeartGrid dimFn={() => (f >= L3 ? 1 : 1)} />
      <Win to={L1}>
        <Cells x={1000} y={190} cell={80} rows={3} cols={7} fn={(r, c) => ({ ...heartSpec(r === 1 && c === 3 ? 1 : 0, 1, 40), text: undefined, op: ease(f, 4 + c * 2, 8) })} />
        <Ring x={1000} y={190 + 80} w={560} h={80} start={6} end={half} color={AMB} radius={12} />
        <Ring x={1000} y={190} w={560} h={240} start={half} color={AI.glow} radius={12} />
        <Label x={1280} y={120} start={6} end={half} size={56} color={AMB}>{t.odd}</Label>
        <Label x={1280} y={460} start={half} size={56} color={AI.glow}>{t.three}</Label>
      </Win>
      {f >= L1 - 4 && <Tile x={tx} y={ty} cell={cell} over={f >= L2 + 30} colAt={[at(scene, 1, 0.05), at(scene, 1, 0.45), at(scene, 1, 0.75)]} />}
      <Win from={L3}>
        <div style={{ position: 'absolute', left: 900, top: 170, width: 960, borderRadius: 36, background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(170,180,255,0.35)', padding: '30px 44px', boxSizing: 'border-box' }}>
          <div style={{ fontSize: 66, fontWeight: 900, color: '#fff', lineHeight: 1.35 }}><span style={{ color: AMB }}>{t.card1.split(' ')[0]}</span> {t.card1.split(' ').slice(1).join(' ')}</div>
          <div style={{ fontSize: 66, fontWeight: 900, color: '#fff', lineHeight: 1.35, opacity: ease(f, at(scene, 3, 0.5), 8) }}><span style={{ color: AI.glow }}>{t.card2.split(' ')[0]}</span> {t.card2.split(' ').slice(1).join(' ')}</div>
        </div>
      </Win>
      <Win from={L4}>
        <div style={{ position: 'absolute', left: 900, top: 520, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, L4 + 6) }}>
          <div style={{ fontSize: 56, fontWeight: 900, background: C.blue, borderRadius: 999, padding: '8px 30px', color: '#fff' }}>{t.inputs}</div>
          <div style={{ fontSize: 64, fontWeight: 900 }}>×</div>
          <div style={{ fontSize: 56, fontWeight: 900, background: C.violet, borderRadius: 999, padding: '8px 30px', color: '#fff' }}>{t.weights}</div>
          <div style={{ fontSize: 64, fontWeight: 900 }}>→ +</div>
        </div>
      </Win>
      <Ring x={hx(0)} y={hy(4)} w={3 * HC} h={3 * HC} start={L4 + 20} color={AI.glow} radius={16} />
    </Dark>
  );
};

/** Common frame for a worked patch: heart dimmed outside the patch, the tile over the patch. */
const PatchHeart: React.FC<{ r0: number; c0: number; tile?: boolean; extraDim?: number }> = ({ r0, c0, tile = true }) => (
  <>
    <HeartGrid dimFn={(r, c) => (inPatch(r, c, r0, c0) ? 1 : 0.28)} />
    {tile && <Tile x={hx(c0)} y={hy(r0)} cell={HC} over />}
  </>
);

const P_STEP1 = patch(5, 1), P_STEP2 = patch(5, 6), P_TRY1 = patch(3, 1), P_TRY2 = patch(3, 3);
const PPX = 830, PPY = 150; // product panel
const TOTX = 1560, TOTY = 190;

const Step1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5] = range(6).map((i) => at(scene, i));
  return (
    <Dark scene={scene}>
      <PatchHeart r0={4} c0={0} />
      <Ring x={hx(0)} y={hy(4)} w={3 * HC} h={3 * HC} start={4} end={L1} color="#fff" radius={16} />
      <ProdPanel x={PPX} y={PPY} P={P_STEP1} colAt={[at(scene, 1, 0.45), L2 + 6, L3 + 30]} dimMid={at(scene, 2, 0.5)} start={L1} end={L5} />
      <Label x={1020} y={620} start={at(scene, 1, 0.5)} end={L2} size={64} color={AMB}>−1 × 0 = 0</Label>
      <Label x={1020} y={620} start={at(scene, 2, 0.3)} end={L3} size={56} color="rgba(255,255,255,0.85)">{t.drops}</Label>
      <Label x={1020} y={620} start={at(scene, 3, 0.2)} end={L4} size={56} color={AI.glow}>{t.same}</Label>
      <Label x={TOTX} y={TOTY} start={at(scene, 4, 0.55)} end={L5 + 6} size={150} color={AI.glow} glow>= 2</Label>
      <Label x={TOTX} y={TOTY + 190} start={at(scene, 4, 0.7)} end={L5} size={60} color={AI.glow}>{t.up}</Label>
      <Win from={L5 - 4}>
        <Cells x={OX} y={OY} cell={OC} fn={(r, c) => outSpec(2, r === 5 && c === 1 && f >= L5 + 28, 0)} />
      </Win>
      <Fly from={[TOTX, TOTY + 80]} to={[ox(1) + OC / 2, oy(5) + OC / 2]} start={L5 + 4} dur={24} size={150}>2</Fly>
    </Dark>
  );
};

const Step2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2] = range(3).map((i) => at(scene, i));
  const M = at(scene, 1, 0.35);
  const tc = Math.min(6, 1 + Math.max(0, Math.floor((f - (L0 + 14)) / 9)));
  const slid = f >= L0 + 14 + 9 * 5;
  return (
    <Dark scene={scene} out>
      <HeartGrid dimFn={(r, c) => (inPatch(r, c, 4, tc - 1) ? 1 : 0.28)} />
      <Tile x={hx(tc - 1)} y={hy(4)} cell={HC} over />
      <Win to={M}>
        <Cells x={OX} y={OY} cell={OC} fn={(r, c) => outSpec(2, r === 5 && c === 1, 0)} />
      </Win>
      {slid && <><Ring x={hx(5)} y={hy(4)} w={HC} h={HC} start={L1 + 6} color={AMB} radius={16} /><Ring x={hx(5)} y={hy(5)} w={HC} h={HC} start={L1 + 6} color={AMB} radius={16} /></>}
      <ProdPanel x={PPX} y={PPY} P={P_STEP2} colAt={[at(scene, 1, 0.4), at(scene, 1, 0.4), at(scene, 1, 0.65)]} dimMid={at(scene, 1, 0.55)} start={M} end={L2} />
      <Label x={TOTX} y={TOTY} start={at(scene, 1, 0.85)} end={L2 + 6} size={150} color={AMB} glow>= −2</Label>
      <Win from={L2 - 4}>
        <Cells x={OX} y={OY} cell={OC} fn={(r, c) => outSpec(r === 5 && c === 1 ? 2 : -2, (r === 5 && c === 1) || (r === 5 && c === 6 && f >= L2 + 28), 0)} />
      </Win>
      <Fly from={[TOTX, TOTY + 80]} to={[ox(6) + OC / 2, oy(5) + OC / 2]} start={L2 + 4} dur={24} size={150} color={AMB}>−2</Fly>
      <Pill x={1545} y={170} start={at(scene, 2, 0.45)} color={C.violet} size={38}>{t.sign}</Pill>
      <Pill x={1545} y={260} start={at(scene, 2, 0.62)} color={AI.glow} fg="#0b1030" size={38}>+ {t.up}</Pill>
      <Pill x={1545} y={350} start={at(scene, 2, 0.8)} color={AMB} fg="#0b1030" size={38}>− {t.down}</Pill>
    </Dark>
  );
};

/** Light "try it" card: the patch and the filter in a dark inset. */
const TryCard: React.FC<{ P: number[][]; scene: Scene; q: string }> = ({ P, scene, q }) => {
  const f = useCurrentFrame();
  return (
    <>
      <DarkCard x={90} y={150} w={1110} h={600} start={0}>
        <Cells x={50} y={74} cell={150} rows={3} cols={3} fn={(r, c) => ({ ...heartSpec(P[r][c], 1, 80), dy: 8 })} />
        <div style={{ position: 'absolute', left: 520, top: 220, fontSize: 100, fontWeight: 900, color: '#fff', ...fadeUp(f, 8) }}>×</div>
        <Tile x={610} y={74} cell={150} />
      </DarkCard>
      <Label x={1530} y={130} start={6} size={q.length > 12 ? 62 : 74} color={C.ink}>{q}</Label>
      <PauseRing scene={scene} seconds={5} x={1530} y={575} />
    </>
  );
};

/** The "pause" ring without the lib's countdown digits (they read as answers). */
const PauseRing: React.FC<{ scene: Scene; seconds: number; x: number; y: number }> = ({ scene, seconds, x, y }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 170, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y - 260, width: 460, textAlign: 'center', ...fadeUp(f, 0) }}>
      <div style={{ fontSize: 64, fontWeight: 900, marginBottom: 20 }}>{t.countdown ?? <>Pause &amp; try it<span style={{ color: C.primary }}>!</span></>}</div>
      <svg width={460} height={420} viewBox="-230 -210 460 420">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={22} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <rect x={-52} y={-62} width={34} height={124} rx={8} fill={C.ink} opacity={0.85} />
        <rect x={18} y={-62} width={34} height={124} rx={8} fill={C.ink} opacity={0.85} />
      </svg>
      {range(seconds).map((i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.2} /></Sequence>
      ))}
    </div>
  );
};

const Try1: SceneComponent = ({ scene }) => <TryCard P={P_TRY1} scene={scene} q={t.what} />;
const Try2: SceneComponent = ({ scene }) => <TryCard P={P_TRY2} scene={scene} q={t.bigOrZero} />;

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5] = range(6).map((i) => at(scene, i));
  return (
    <Dark scene={scene} inn out>
      <PatchHeart r0={2} c0={0} />
      <ProdPanel x={PPX} y={PPY} P={P_TRY1} colAt={[at(scene, 0, 0.35), L1 + 6, at(scene, 1, 0.55)]} dimMid={L1 + 24} start={L0} />
      <Label x={1530} y={290} start={at(scene, 2, 0.4)} size={84} color={AI.glow} glow>−2 + 3 = 1</Label>
      <Ring x={hx(0)} y={hy(4)} w={2 * HC} h={HC} start={L3 + 4} end={L4} color={AI.glow} radius={14} />
      <Label x={1150} y={640} start={L3 + 10} end={L4} size={68} color={AI.glow} glow>0 → 1：{t.weak}</Label>
      <Pill x={PPX} y={620} start={L4 + 6} color={ERR} soft size={48}>{t.trap5}</Pill>
      <Pill x={PPX} y={716} start={at(scene, 4, 0.5)} color={ERR} soft size={48}>{t.trap8}</Pill>
      <Pill x={hx(0) + 20} y={hy(2) - 80} start={L5 + 10} color={AI.glow} fg="#0b1030" size={50}>{t.filter}</Pill>
      <Chime start={at(scene, 2, 0.9)} />
      {f < 0 && null}
    </Dark>
  );
};

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1] = [0, 1].map((i) => at(scene, i));
  return (
    <Dark scene={scene} inn>
      <PatchHeart r0={2} c0={2} />
      <ProdPanel x={PPX} y={PPY} P={P_TRY2} colAt={[L0 + 6, L0 + 6, L0 + 6]} dimMid={L0 + 30} start={L0} />
      <Label x={1560} y={300} start={at(scene, 0, 0.45)} size={100} color={AI.glow} glow>−3 + 3 = 0</Label>
      <Pill x={hx(2) - 20} y={hy(2) - 90} start={L1 + 4} color={C.violet} size={50}>{t.noEdge}</Pill>
      <Chime start={at(scene, 0, 0.85)} />
      {f < 0 && null}
    </Dark>
  );
};

const ZERO_CELLS: [number, number][] = [[3, 2], [3, 3], [3, 4], [3, 5], [4, 3], [4, 4], [6, 0], [7, 0], [7, 1], [6, 7], [7, 6], [7, 7]];
const isZ = (r: number, c: number) => ZERO_CELLS.some(([a, b]) => a === r && b === c);

const Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5] = range(6).map((i) => at(scene, i));
  const s0 = L2 + 6, s1 = at(scene, 2, t.cEnd); // the counter reaches 64 with the word "sixty-four"
  const k2 = f < s0 ? 0 : Math.min(64, Math.floor(((f - s0) / (s1 - s0)) * 64));
  const k0 = Math.max(0, Math.min(7, Math.floor((f - (L0 + 24)) / 12)));
  const stop = f < L1 ? k0 : f < L2 ? 0 : Math.min(63, k2);
  const tr = Math.floor(stop / 8), tcc = stop % 8;
  const shown = (r: number, c: number) => {
    const k = r * 8 + c;
    if (f < L1) return k < k0;
    if (f < L2) return false;
    return k < k2;
  };
  const mix = ease(f, L3, 14);
  const outDim = (r: number, c: number) => {
    if (f >= L5) return (c === 0 || c === 7) && (r === 2 || r === 3) ? 1 : 0.2;
    if (f >= L4) return c >= 2 && c <= 5 ? 0.25 : 1;
    return 1;
  };
  const showTile = f < L3 && f >= L0 + 4;
  const dashed: [number, number][] = [];
  if (f >= L1 && f < L2) range(3).forEach((i) => range(3).forEach((j) => { const r = tr + i - 1, c = tcc + j - 1; if (r < 0 || c < 0 || r > 7 || c > 7) dashed.push([r, c]); }));
  return (
    <Dark scene={scene}>
      <div style={{ position: 'absolute', inset: 0, transform: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(100px) scale(0.88)', transformOrigin: '0 0' }}>
      <HeartGrid dimFn={(r) => (f >= L5 && r !== 2 && r !== 3 ? 0.3 : 1)} />
      {showTile && <Tile x={hx(tcc - 1)} y={hy(tr - 1)} cell={HC} over />}
      {dashed.map(([r, c]) => <div key={`${r}${c}`} style={{ position: 'absolute', left: hx(c) + 4, top: hy(r) + 4, width: HC - 8, height: HC - 8, boxSizing: 'border-box', border: '4px dashed rgba(255,255,255,0.65)', borderRadius: 12, color: 'rgba(255,255,255,0.8)', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L1 + 6, 8) }}>0</div>)}
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: 'translate(60px, 100px) scale(0.88)', transformOrigin: '0 0' }}><Cells x={OX} y={OY} cell={OC} fn={(r, c) => ({ ...outSpec(OUT[r][c], shown(r, c) || f >= L3, mix), op: outDim(r, c) })} /></div>
      <Label x={PX0 + 165} y={130} start={L1 + 10} end={L2} size={44} color="#fff"><div>{t.outside[0]}</div><div>{t.outside[1]}</div></Label>
      <Label x={PX0 + 165} y={110} start={L2 + 4} size={60} color="#fff"><div>{f >= s1 ? t.stops64[0] : t.stops(k2)}</div>{f >= s1 && <div style={{ color: AI.glow }}>{t.stops64[1]}</div>}</Label>
      <Pill x={PX0} y={340} start={L3 + 6} color={AI.glow} fg="#0b1030" size={38}>+ {t.up}</Pill>
      <Pill x={PX0} y={430} start={at(scene, 3, 0.7)} color={AMB} fg="#0b1030" size={38}>− {t.down}</Pill>
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(100px) scale(0.88)', transformOrigin: '0 0' }}>
        <Ring x={hx(0)} y={hy(1)} w={2 * HC} h={7 * HC} start={L4 + 4} end={L5} color={AI.glow} radius={16} />
        <Ring x={hx(0)} y={hy(2)} w={8 * HC} h={2 * HC} start={L5} color="#fff" radius={16} />
        <Ring x={hx(6)} y={hy(1)} w={2 * HC} h={7 * HC} start={L4 + 4} end={L5} color={AMB} radius={16} />
      </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: 'translate(60px, 100px) scale(0.88)', transformOrigin: '0 0' }}>
        {[[2, 0, AI.glow], [3, 0, AI.glow], [2, 7, AMB], [3, 7, AMB]].map(([r, c, col], i) => <Ring key={i} x={ox(c as number)} y={oy(r as number)} w={OC} h={OC} start={L5 + 4 + i * 6} color={col as string} radius={14} />)}
      </div>
    </Dark>
  );
};

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2] = range(3).map((i) => at(scene, i));
  const M = at(scene, 1, 0.68);
  const rot = 90 * ease(f, L1 + 8, 24);
  const swapped = f >= L1 + 40;
  const aLR = 1 - ease(f, M, 12), aTB = ease(f, M, 12) * (1 - ease(f, L2, 12)), aB = ease(f, L2, 14);
  return (
    <Dark scene={scene} out>
      <HeartGrid />
      <Boundary x={HX} y={HY} cell={HC} start={L2 + 6} />
      <div style={{ position: 'absolute', inset: 0, opacity: aLR }}><Cells x={OX} y={OY} cell={OC} fn={(r, c) => outSpec(OUT[r][c], true, 1)} /></div>
      <div style={{ position: 'absolute', inset: 0, opacity: aTB }}><Cells x={OX} y={OY} cell={OC} fn={(r, c) => outSpec(OUT_TB[r][c], true, 1, false)} /></div>
      <div style={{ position: 'absolute', inset: 0, opacity: aB }}><Cells x={OX} y={OY} cell={OC} fn={(r, c) => ({ fill: mixc(DARKC, [125, 249, 198], BOTH[r][c] / BMAX), glow: BOTH[r][c] ? `rgba(125,249,198,${0.5 * BOTH[r][c] / BMAX})` : undefined })} /></div>
      {!swapped ? <Tile x={PX0} y={130} cell={105} F={LRF} rot={rot} /> : <Tile x={PX0} y={130} cell={105} F={TBF} />}
      <Label x={PX0 + 160} y={470} start={4} end={L1} size={44} color="#fff"><div>{t.lrOnly[0]}</div><div>{t.lrOnly[1]}</div></Label>
      <Ring x={hx(1)} y={hy(1)} w={2 * HC} h={HC} start={L0 + 6} end={L1} color={AI.glow} radius={14} />
      <Ring x={hx(5)} y={hy(1)} w={2 * HC} h={HC} start={L0 + 6} end={L1} color={AI.glow} radius={14} />
      <Ring x={hx(3)} y={hy(6)} w={2 * HC} h={HC} start={L0 + 6} end={L1} color={AI.glow} radius={14} />
      <Pill x={PX0 - 10} y={500} start={L2 + 14} color={C.violet} size={40}><div style={{ lineHeight: 1.15 }}><div>{t.both[0]}</div><div>{t.both[1]}</div></div></Pill>
    </Dark>
  );
};

const GR = 60, GX = 60, GY = 116; // 12×12 kitten grid
const Realnums: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5] = range(6).map((i) => at(scene, i));
  // active patch: (4,1) until L4, then (4,5): patch rows 3-5, cols 0-2 / 4-6
  const c0 = f < L4 ? 0 : 4;
  const act = f >= L1;
  const grayC = (v: number) => `rgb(${v},${v},${v})`;
  const eqs = f < L4
    ? [{ s: L2 + 4, txt: '149 + 163 + 174 = 486', col: AI.glow }, { s: at(scene, 2, 0.25), txt: '16 + 18 + 18 = 52', col: AMB }, { s: at(scene, 2, 0.55), txt: '486 − 52', col: '#fff' }]
    : [{ s: L4 + 4, txt: '171 + 158 + 160 = 489', col: AI.glow }, { s: at(scene, 4, 0.3), txt: '164 + 160 + 178 = 502', col: AMB }, { s: at(scene, 4, 0.6), txt: '489 − 502', col: '#fff' }];
  const dimMid = f >= L2 && (f < L4 || f >= L4 + 4);
  return (
    <Dark scene={scene}>
      <Cells x={GX} y={GY} cell={GR} rows={12} cols={12} fn={(r, c) => {
        const v = GRAY[r][c];
        const inP = act && r >= 3 && r <= 5 && c >= c0 && c < c0 + 3;
        const bright = v / 255;
        const col = c - c0;
        return {
          fill: grayC(Math.round(v * (inP ? 1 : 0.55))), text: String(v), fs: inP ? 32 : 30,
          color: bright > 0.55 ? '#0b1030' : '#fff', op: act && !inP ? 0.45 : 1, ring: inP && col === 0 ? AMB : inP && col === 2 ? AI.glow : undefined,
        } as Spec;
      }} />
      {act && <div style={{ position: 'absolute', left: GX + (c0 + 1) * GR, top: GY + 3 * GR, width: GR, height: 3 * GR, background: 'rgba(11,16,48,0.7)', opacity: ease(f, L2, 10), pointerEvents: 'none' }} />}
      <Img src={CAT} style={{ position: 'absolute', left: 1660, top: 90, width: 200, height: 200, borderRadius: 24, objectFit: 'cover', ...fadeUp(f, 4) }} />
      <Label x={1760} y={300} start={L0 + 8} size={38} color={SOFT}>{t.twelve}</Label>
      <Win from={L1}><Tile x={940} y={50} cell={70} /></Win>
      {eqs.map((e, i) => <Label key={`${f < L4}${i}`} x={940} y={390 + i * 88} start={e.s} size={62} color={e.col} center={false}>{e.txt}</Label>)}
      <Label x={940} y={650} start={L3 + 6} end={L4} size={130} color={AI.glow} glow center={false}>= 434</Label>
      <Label x={940} y={650} start={L5} size={86} color="rgba(255,255,255,0.55)" center={false}>= −13</Label>
      <Label x={940} y={770} start={at(scene, 5, 0.5)} size={52} color={SOFT} center={false}>{t.nearZero}</Label>
      <Chime start={at(scene, 3, 0.9)} />
      {dimMid && null}
    </Dark>
  );
};

const KS = 700, KX = 760, KY = 130; // kitten sweep
const Kitten: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4] = range(5).map((i) => at(scene, i));
  const BANDS = 14, BH = KS / BANDS;
  const s0 = L3 + 8, s1 = s0 + 66;
  const q = interpolate(f, [s0, s1], [0, 1], clamp) * BANDS;
  const row = Math.min(BANDS - 1, Math.floor(q));
  const fr = Math.min(1, q - row);
  const sweeping = f >= s0 && f < s1;
  const done = f >= s1;
  const spot = (cx: number, cy: number, w: number, h: number, s: number, key: string | number) => <Ring key={key} x={KX + cx * KS / 700 - w / 2} y={KY + cy * KS / 700 - h / 2} w={w} h={h} start={s} end={s + 34} color="#fff" radius={Math.min(w, h) / 2} width={5} />;
  return (
    <Dark scene={scene}>
      <Img src={CAT} style={{ position: 'absolute', left: KX, top: KY, width: KS, height: KS, objectFit: 'cover', borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
      {(sweeping || done) && (
        <div style={{ position: 'absolute', left: KX, top: KY, width: KS, height: KS, borderRadius: 20, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: KS, height: done ? KS : row * BH, overflow: 'hidden', background: '#000' }}><Img src={EDGES} style={{ position: 'absolute', left: 0, top: 0, width: KS, height: KS }} /></div>
          {!done && <div style={{ position: 'absolute', left: 0, top: row * BH, width: KS * fr, height: BH, overflow: 'hidden', background: '#000' }}><Img src={EDGES} style={{ position: 'absolute', left: 0, top: -row * BH, width: KS, height: KS }} /></div>}
        </div>
      )}
      {sweeping && <Tile x={KX + KS * fr - BH * 1.5} y={KY + row * BH - BH} cell={BH} over={false} F={LRF} fs={0} />}
      {sweeping && <div style={{ position: 'absolute', left: KX + KS * fr - 3, top: KY + row * BH, width: 6, height: BH, background: AI.glow, boxShadow: `0 0 20px 6px ${AI.glow}` }} />}
      {/* brackets: 256 px on two sides */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, L0 + 8, 12)} stroke={AI.glow} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${KX} ${KY - 30} V${KY - 48} H${KX + KS} V${KY - 30}`} />
          <path d={`M${KX - 30} ${KY} H${KX - 48} V${KY + KS} H${KX - 30}`} />
        </g>
      </svg>
      <Label x={KX + KS / 2} y={KY - 118} start={L0 + 12} size={60} color={AI.glow} glow>{t.px256}</Label>
      <Label x={KX - 215} y={KY + KS / 2 - 36} start={L0 + 16} size={60} color={AI.glow} glow>{t.px256}</Label>
      <Label x={380} y={170} start={L1 + 6} size={72} color="#fff" glow>{t.stops65}</Label>
      <Label x={380} y={270} start={at(scene, 1, 0.5)} size={56} color={SOFT}>{t.times9}</Label>
      <Label x={380} y={345} start={at(scene, 1, 0.6)} size={56} color={SOFT}>{t.filters2}</Label>
      <Label x={380} y={560} start={L2 + 6} size={88} color={AMB} glow>{t.million}</Label>
      <Label x={380} y={670} start={at(scene, 2, 0.3)} size={60} color={AMB}>{t.mult}</Label>
      {spot(155, 150, 150, 200, L4 + 4, 'ear1')}
      {spot(545, 140, 150, 200, at(scene, 4, 0.2), 'ear2')}
      {spot(258, 398, 110, 80, at(scene, 4, 0.35), 'eye1')}
      {spot(445, 395, 110, 80, at(scene, 4, 0.4), 'eye2')}
      {spot(353, 508, 120, 90, at(scene, 4, 0.55), 'nose')}
      {spot(100, 495, 190, 70, at(scene, 4, 0.7), 'wh1')}
      {spot(600, 490, 190, 70, at(scene, 4, 0.75), 'wh2')}
    </Dark>
  );
};

// ---- real-ai ----
const WALL_C = 12, WALL_R = 8, WCELL = 56;
const WX = 60, WY = 190;
const rnd = mulberry32(7);
const WALL = range(WALL_C * WALL_R).map((i) => ({ hue: Math.floor(rnd() * 360), a: Math.floor(rnd() * 4), blob: i % 9 === 4 }));
const ANG = [90, 135, 0, 45];
const WallTile: React.FC<{ i: number; stripes: boolean; size: number; hue?: number; ang?: number; blob?: boolean }> = ({ i, stripes, size, hue, ang, blob }) => {
  const w = WALL[i] ?? { hue: 0, a: 0, blob: false };
  const h = hue ?? w.hue, a = ang ?? ANG[w.a], b = blob ?? w.blob;
  const bg = !stripes
    ? `linear-gradient(${(i * 37) % 360}deg, hsl(${h},55%,45%), hsl(${(h + 60) % 360},60%,25%))`
    : b ? `radial-gradient(circle at 50% 50%, hsl(${h},85%,60%) 0 38%, hsl(${(h + 180) % 360},60%,22%) 70%)`
      : `repeating-linear-gradient(${a}deg, #e9eeff 0 ${size * 0.13}px, #121638 ${size * 0.13}px ${size * 0.3}px)`;
  return <div style={{ width: size, height: size, borderRadius: size * 0.14, background: bg, border: '2px solid rgba(125,249,198,0.5)', boxShadow: '0 0 10px rgba(125,249,198,0.25)' }} />;
};

const RealAi: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5] = range(6).map((i) => at(scene, i));
  const stripes = f >= L5 + 6;
  const BX = 1180, BY = 190; // the big filter in the right panel
  const BC = 28; // 11 × 11 cell
  return (
    <Dark scene={scene}>
      {range(WALL_C * WALL_R).map((i) => {
        const r = Math.floor(i / WALL_C), c = i % WALL_C;
        const d = Math.hypot(c - 5.5, r - 3.5);
        const s = L0 + 4 + Math.round(d * 5);
        if (f < s) return null;
        const k = ease(f, s, 14);
        const off = 1 - k;
        const x = WX + c * (WCELL + 6) + (5.5 - c) * 50 * off, y = WY + r * (WCELL + 6) + (3.5 - r) * 50 * off;
        const hi = i === 20 && f >= L2 && f < L3 + 10;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, opacity: k * (hi ? 1 : f >= L2 ? 0.55 : 1), transform: `scale(${0.5 + 0.5 * k})` }}><WallTile i={i} stripes={stripes} size={WCELL} /></div>;
      })}
      <Label x={WX + (WALL_C * (WCELL + 6)) / 2} y={110} start={L1 + 4} size={64} color="#fff" glow>2012 · {t.f96}</Label>
      <Label x={WX + (WALL_C * (WCELL + 6)) / 2} y={WY + WALL_R * (WCELL + 6) + 20} start={L1 + 30} size={36} color={SOFT}>{t.credit}</Label>
      <Win from={L2} to={L3}>
        {['B', 'G', 'R'].map((ch, i) => {
          const col = ['#4d7dff', '#3dff7a', '#ff6b6b'][i];
          return (
            <div key={ch} style={{ position: 'absolute', left: BX + (2 - i) * 34, top: BY + (2 - i) * 34, width: BC * 11, height: BC * 11, border: `5px solid ${col}`, borderRadius: 14, background: `${col}22`, boxShadow: `0 0 18px ${col}88`, opacity: ease(f, L2 + 10 + i * 8, 10) }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${col}55 2px, transparent 2px), linear-gradient(90deg, ${col}55 2px, transparent 2px)`, backgroundSize: `${BC}px ${BC}px` }} />
              {i === 2 && <div style={{ position: 'absolute', left: 0, right: 0, top: -50, textAlign: 'center', fontSize: 40, fontWeight: 900, color: '#fff' }}>11 × 11</div>}
              <div style={{ position: 'absolute', right: -52, top: 0, fontSize: 40, fontWeight: 900, color: col }}>{['B', 'G', 'R'][i] === 'B' ? '' : ''}</div>
            </div>
          );
        })}
        {[[t.rgb[0], '#ff6b6b'], [t.rgb[1], '#3dff7a'], [t.rgb[2], '#4d7dff']].map(([ch, col], i) => <Label key={ch} x={BX + BC * 11 + 100 + (i === 0 ? -4 : i * 0) } y={BY + 20 + i * 70} start={L2 + 30 + i * 8} size={56} color={col} center={false}>{ch}</Label>)}
      </Win>
      <Label x={1470} y={620} start={at(scene, 2, 0.6)} end={L3} size={80} color="#fff" glow>11 × 11 × 3 = 363</Label>
      <Label x={1470} y={730} start={at(scene, 2, 0.85)} end={L3} size={80} color={SOFT}>3 × 3 = 9</Label>
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 1100, top: 220, ...fadeUp(f, L3 + 4) }}><PencilIcon w={260} /></div>
        <svg style={{ position: 'absolute', left: 1080, top: 200, opacity: ease(f, L3 + 14, 8) }} width={320} height={320}><path d="M40 40 L280 280 M280 40 L40 280" stroke={ERR} strokeWidth={22} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${ERR})` }} /></svg>
        <Label x={1500} y={520} start={L3 + 18} size={72} color={AMB} glow>{t.notTyped}</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Label x={1330} y={200} start={L4 + 6} end={L5} size={72} color="#fff" glow>{t.photos}</Label>
        <div style={{ position: 'absolute', left: 960, top: 380, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, at(scene, 4, 0.5)) }}>
          <div style={{ fontSize: 58, fontWeight: 900, background: C.violet, borderRadius: 999, padding: '8px 34px', color: '#fff' }}>{t.measure}</div>
          <Arrow w={90} />
          <div style={{ fontSize: 58, fontWeight: 900, background: AI.glow, color: '#0b1030', borderRadius: 999, padding: '8px 34px' }}>{t.nudge}</div>
          <svg width={70} height={70} viewBox="0 0 100 100"><path d="M80 30 A34 34 0 1 0 84 56" stroke={AI.glow} strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M64 26 L84 32 L76 12" stroke={AI.glow} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </Win>
      <Win from={L5}>
        <div style={{ position: 'absolute', left: 1130, top: 200, display: 'flex', gap: 22 }}>
          {[0, 45, 90, 135].map((a, i) => <div key={a} style={{ opacity: ease(f, L5 + 10 + i * 8, 8), transform: `scale(${pop(f, L5 + 10 + i * 8)})` }}><WallTile i={0} stripes size={140} ang={a} blob={false} /></div>)}
        </div>
        <Label x={1350} y={370} start={L5 + 44} size={50} color={AI.glow} center>{t.angles}</Label>
        <div style={{ position: 'absolute', left: 1130, top: 500, display: 'flex', gap: 22 }}>
          {[20, 190, 320].map((h, i) => <div key={h} style={{ opacity: ease(f, at(scene, 5, 0.6) + i * 8, 8), transform: `scale(${pop(f, at(scene, 5, 0.6) + i * 8)})` }}><WallTile i={0} stripes size={140} hue={h} blob /></div>)}
        </div>
        <Label x={1350} y={670} start={at(scene, 5, 0.75)} size={50} color={AMB}>{t.blobs}</Label>
      </Win>
    </Dark>
  );
};

const EarSvg: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M18 88 L30 12 L84 60 Z" fill="none" stroke={AI.glow} strokeWidth={6} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${AI.glow})` }} /><path d="M34 70 L38 36 L64 60 Z" fill="none" stroke={AI.glow} strokeWidth={5} strokeLinejoin="round" opacity={0.7} /></svg>
);
const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2] = range(3).map((i) => at(scene, i));
  const S = 640;
  const rows = [
    { y: 110, icon: <svg width={170} height={170} viewBox="0 0 100 100" fill="none" stroke={AI.glow} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${AI.glow})` }}><path d="M10 80 L40 20" /><path d="M42 85 L88 70" /><path d="M50 15 L88 40" /></svg>, w: t.stages[0] },
    { y: 330, icon: <svg width={170} height={170} viewBox="0 0 100 100"><path d="M14 84 L50 14 L88 84 Z" fill="none" stroke={AI.glow} strokeWidth={6} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${AI.glow})` }} /></svg>, w: t.stages[1] },
    { y: 550, icon: <EarSvg s={170} />, w: t.stages[2] },
  ];
  return (
    <Dark scene={scene} out>
      <div style={{ position: 'absolute', left: 90, top: 120, width: S, height: S, borderRadius: 20, overflow: 'hidden', ...fadeUp(f, 2) }}>
        <Img src={EDGES} style={{ position: 'absolute', left: 0, top: 0, width: S, height: S }} />
      </div>
      <Tile x={90 + S * 0.62} y={120 + S * 0.36} cell={46} over={false} fs={32} op={ease(f, 8, 10)} />
      <Label x={90 + S / 2} y={120 + S + 20} start={L0 + 14} size={64} color={AMB} glow>{t.notCat}</Label>
      {rows.map((r, i) => {
        const s = L1 + 4 + i * 26;
        return (
          <div key={i} style={{ position: 'absolute', left: 850, top: r.y, width: 1000, height: 200, borderRadius: 30, background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(170,180,255,0.3)', display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', boxSizing: 'border-box', opacity: ease(f, s, 10), transform: `translateX(${(1 - ease(f, s, 14)) * 40}px)` }}>
            {r.icon}
            <div style={{ fontSize: 64, fontWeight: 900, color: '#fff', flex: 1 }}>{r.w}</div>
            <div style={{ fontSize: 50, fontWeight: 900, color: '#0b1030', background: AI.glow, borderRadius: 999, padding: '4px 26px', opacity: ease(f, L2 + 6 + i * 10, 8), transform: `scale(${pop(f, L2 + 6 + i * 10)})`, whiteSpace: 'nowrap' }}>{t.timesPlus}</div>
          </div>
        );
      })}
      <Pill x={860} y={766} start={L1 + 70} color={AMB} fg="#0b1030" size={40}>{t.roughly}</Pill>
      {f < 0 && null}
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const FS = 50;
  const defs = [
    { t: t.chips[0], color: C.primary, start: at(scene, 1, 0.02) + 4, gx: 200, gy: 250 },
    { t: t.chips[1], color: C.violet, start: at(scene, 1, 0.5), gx: 0, gy: 250 },
    { t: t.chips[2], color: C.blue, start: at(scene, 2, 0.05), gx: 200, gy: 390 },
    { t: t.chips[3], color: C.amber, start: at(scene, 2, 0.55), gx: 200, gy: 530 },
  ].map((c) => ({ ...c, w: Math.round(c.t.length * t.CW + 70) }));
  defs[1].gx = 200 + defs[0].w + 30;
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 120, width: 1620, height: 700, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      <Label x={960} y={140} start={8} size={64} color={C.ink}>{t.mathTitle}</Label>
      {defs.map((c, i) => {
        if (f < c.start) return null;
        return <div key={i} style={{ position: 'absolute', left: c.gx, top: c.gy, width: c.w, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: FS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, c.start)})`, transformOrigin: '0 50%', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>;
      })}
      <div style={{ position: 'absolute', left: 230, top: 690, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, at(scene, 2, 0.7)) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{t.grade}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

// ---------- the split picture (kitten | its outline) used by the thumbnails, the cover and the summary ----------
const SplitPic: React.FC<{ size: number; tile?: number; seam?: number }> = ({ size, tile = 0.116, seam = 0.5 }) => (
  <div style={{ position: 'relative', width: size, height: size, borderRadius: size * 0.04, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)', background: '#000' }}>
    <Img src={CAT_T} style={{ position: 'absolute', left: 0, top: 0, width: size, height: size }} />
    <div style={{ position: 'absolute', left: size * seam, top: 0, width: size * (1 - seam), height: size, overflow: 'hidden', background: '#000' }}>
      <Img src={EDGES_T} style={{ position: 'absolute', left: -size * seam, top: 0, width: size, height: size }} />
    </div>
    <div style={{ position: 'absolute', left: size * seam - 4, top: 0, width: 8, height: size, background: AI.glow, boxShadow: `0 0 26px 8px ${AI.glow}` }} />
    {tile > 0 && <Tile x={size * seam - size * tile * 1.5} y={size * 0.74 - size * tile * 1.5} cell={size * tile} />}
  </div>
);

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const S = 640;
  return (
    <Dark scene={scene} inn>
      <div style={{ position: 'absolute', left: 110, top: 150, ...fadeUp(f, 4) }}><SplitPic size={S} tile={0.1} /></div>
      <div style={{ position: 'absolute', left: 860, top: 220, width: 960, fontSize: 84, fontWeight: 900, lineHeight: 1.12, ...fadeUp(f, 12) }}>{t.summary}</div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text={t.signoff} tagline={t.series} />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{t.next}</div>
      </div>
    </Dark>
  );
};

// ---------- thumbnails (packaging.md): a = default ----------
const ThumbA: React.FC = () => (
  <>
    <AIThumbFrame hook={t.hook} hookSize={t.hookSize} leftWidth={580} chip={false}>{null}</AIThumbFrame>
    <div style={{ position: 'absolute', left: 610, top: 40 }}><SplitPic size={640} tile={0.116} /></div>
  </>
);

const ThumbB: React.FC = () => (
  <AIPanel style={{ fontFamily: ZH_FONT }}>
    <div style={{ position: 'absolute', top: 20, left: 0, right: 0, textAlign: 'center', fontSize: 112, fontWeight: 900, lineHeight: 1.05, fontFamily: NUNITO, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>{t.hookB}</div>
    <Img src={CAT_T} style={{ position: 'absolute', left: 40, top: 220, width: 360, height: 360, borderRadius: 24, objectFit: 'cover', boxShadow: '0 16px 50px rgba(0,0,0,0.55)' }} />
    <div style={{ position: 'absolute', left: 404, top: 380 }}><Arrow w={76} /></div>
    <Tile x={486} y={336} cell={56} />
    <div style={{ position: 'absolute', left: 660, top: 380 }}><Arrow w={76} /></div>
    <Img src={EDGES_T} style={{ position: 'absolute', left: 740, top: 190, width: 500, height: 500, borderRadius: 24, boxShadow: `0 0 50px rgba(125,249,198,0.35)` }} />
  </AIPanel>
);

const ThumbC: React.FC = () => (
  <>
    <AIThumbFrame hook={t.hookC} hookSize={t.hookSize + 8} leftWidth={580} chip={false}>{null}</AIThumbFrame>
    <div style={{ position: 'absolute', left: 610, top: 40 }}><SplitPic size={640} tile={0.116} /></div>
  </>
);

export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'a';
  return v === 'b' ? <ThumbB /> : v === 'c' ? <ThumbC /> : <ThumbA />;
};
/** WeChat Channels 3:4 / 4:3 cover (also the Xiaohongshu cover): the kitten | outline split with the filter on the seam, hook, series line. No answer, no link. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number, lines: boolean) => (
    <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
      {lines ? <><div>9个数</div><div>画出了<Glow>这个</Glow></div></> : <>9个数画出了<Glow>这个</Glow></>}
    </div>
  );
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学 · 第9期</div>;
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <div style={{ position: 'absolute', left: 100, top: 90 }}><SplitPic size={880} tile={0.116} /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center' }}>{hook(124, false)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, display: 'flex', justifyContent: 'center' }}>{line(52)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <div style={{ position: 'absolute', left: 70, top: 160 }}><SplitPic size={760} tile={0.116} /></div>
      <div style={{ position: 'absolute', left: 870, top: 0, bottom: 0, width: 540, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 50 }}>
        {hook(92, true)}
        {line(44)}
      </div>
    </AIPanel>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, edge: Edge, grid: Grid, step1: Step1, step2: Step2, try1: Try1, 'try1-answer': Try1Answer,
  try2: Try2, 'try2-answer': Try2Answer, slide: Slide, turn: Turn, realnums: Realnums, kitten: Kitten, 'real-ai': RealAi, limit: Limit,
  'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={t.series} font={ZH_FONT} /> : null;
