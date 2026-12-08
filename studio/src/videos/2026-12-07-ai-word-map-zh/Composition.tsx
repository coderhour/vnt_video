import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import { AI, AIChip, AIPanel, AIThumbFrame, Glow, NumberGrid } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';
import grids from '../2026-12-07-ai-pixels/grids.json';

export const SLUG = '2026-12-07-ai-word-map-zh';
const FONT = ZH_FONT;
const pic = (n: string) => staticFile(`${SLUG}/${n}.jpg`);
const PHOTO: Record<string, string> = { cat: pic('cat'), dog: pic('dog'), puppy: pic('puppy'), kitten: pic('kitten') };

// ---------- every word on screen (the zh twin swaps this block) ----------
const T = {
  series: 'AI里的数学',
  chip: 'AI里的数学',
  w: { kitten: '小猫', cat: '猫', dog: '狗', puppy: '小狗', elephant: '大象', bike: '自行车', car: '汽车', truck: '卡车', bus: '公共汽车', king: '国王', man: '男人', woman: '女人', queen: '女王', flurbo: '嘟嘟噜' } as Record<string, string>,
  Puppy: '小狗', Dog: '狗', Cat: '猫',
  eqShort: '小狗 − 狗 + 猫 = ?',
  q2: ['小狗 − 狗', '+ 猫 = ?'],
  picToNum: '图片 → 数字',
  petBlank: '我最爱抱我的',
  onlyNumbers: '只能用数字：0 1 2 3 …',
  spelling: '看拼写？',
  oneLetter: '只差1个字母',
  totallyDiff: '意思完全不同',
  nearlySame: '意思差不多',
  spellWord: '拼写',
  forMeaning: '用数字表示「意思」',
  machine: '机器', animal: '动物', tiny: '很小', huge: '巨大',
  across: '横', up: '竖', acrossUp: '(横, 竖)',
  nAcross: (n: number) => `往右${n}格`, nUp: (n: number) => `往上${n}格`,
  oneApart: '只差1个字母', nextDoor: '挨在一起',
  closeClose: '意思接近 → 位置接近',
  nearestQ1: '离它最近的词？', nearestQ2: '动物还是机器？',
  nearest: '最近', swapped: '写反了！',
  embedding: '词嵌入',
  allCat: '像猫', allDog: '像狗', baby: '宝宝', grownUp: '成年',
  puppyMinusDog: '小狗 − 狗', dogToPuppy: '成年 → 宝宝',
  zeroAcrossFourDown: '横着不动，往下4格',
  startAtCat: '从猫(1, 7)出发，走同样的一步',
  sameMove: '同一步',
  episode1: '第1期',
  credit: 'word2vec（Mikolov 等，2013）',
  closest: '最近',
  hundreds: '几百个方向',
  animalQ: '是动物吗？', howBig: '有多大？',
  onlySeen: '只有见过的词',
  noSpot: '还没有位置',
  chips: ['坐标平面', '有序数对：先横后竖', '移动：加法和减法', '负数 −4'],
  chipW: [380, 700, 620, 400],
  grade: '五、六年级数学',
  big: '每个词都有一个位置，意思接近的词就挨在一起。',
  signText: '下期见！',
  next: '下一期：多近才算近？',
  hello: ['猫', '小狗 − 狗 + 猫 = ?'],
  pauseHead: <>暂停，试一试<span style={{ color: C.primary }}>！</span></>,
  spellA: ['cat', 'car', 'kitten'],
  tileFont: FONT,
};
const FS = 1; // text scale (the zh twin uses a smaller one where hanzi are wide)

// ---------- map geometry (units 0–10 on both axes) ----------
const U = 60, OX = 520, OY = 730;
const px = (x: number) => OX + x * U;
const py = (y: number) => OY - y * U;
const INF = 1e9;
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const RED = '#ff6b6b';
const MAP1: Record<string, [number, number]> = { kitten: [9, 1], cat: [9, 2], dog: [9, 4], elephant: [9, 9], bike: [1, 3], car: [1, 6], truck: [1, 9] };
const MAP2: Record<string, [number, number]> = { cat: [1, 7], dog: [9, 7], puppy: [9, 3], kitten: [1, 3] };
const g8 = (grids as unknown as Record<string, { gray: number[][]; rgb: number[][][] }>)['8'];

// ---------- small helpers ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; right?: boolean; glow?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 64, color = '#fff', weight = 900, center = true, right = false, glow = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = center ? '-50%' : right ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${tx}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.1, fontSize: size * FS, fontWeight: weight, color,
      textShadow: glow ? `0 0 24px ${color}99` : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size * FS, fontWeight: 900, boxShadow: '0 4px 14px rgba(0,0,0,0.25)' }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = false, out = false, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: FONT }}>{children}</AIPanel></AbsoluteFill>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start = 0, end = INF, children, style }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, background: '#fff', boxShadow: '0 14px 44px rgba(20,20,70,0.35)', color: C.ink,
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, ...style }}>{children}</div>
  );
};

const DarkCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)',
      opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

// ---------- icons (flat, round badge) ----------
const ICON: Record<string, React.ReactNode> = {
  cat: <g><polygon points="24,44 30,14 48,32" fill="#ffb84d" /><polygon points="76,44 70,14 52,32" fill="#ffb84d" /><circle cx={50} cy={56} r={28} fill="#ffb84d" /><circle cx={40} cy={52} r={4} fill="#222" /><circle cx={60} cy={52} r={4} fill="#222" /><polygon points="46,62 54,62 50,68" fill="#ff7a8a" /></g>,
  kitten: <g><polygon points="26,46 30,20 46,34" fill="#ffc870" /><polygon points="74,46 70,20 54,34" fill="#ffc870" /><circle cx={50} cy={58} r={24} fill="#ffc870" /><circle cx={41} cy={55} r={5} fill="#222" /><circle cx={59} cy={55} r={5} fill="#222" /><polygon points="47,64 53,64 50,69" fill="#ff7a8a" /></g>,
  dog: <g><ellipse cx={25} cy={52} rx={11} ry={22} fill="#9a6a3a" /><ellipse cx={75} cy={52} rx={11} ry={22} fill="#9a6a3a" /><circle cx={50} cy={50} r={26} fill="#e8b878" /><circle cx={41} cy={46} r={4} fill="#222" /><circle cx={59} cy={46} r={4} fill="#222" /><ellipse cx={50} cy={60} rx={8} ry={6} fill="#333" /></g>,
  elephant: <g><circle cx={46} cy={50} r={30} fill="#9db0d8" /><ellipse cx={22} cy={50} rx={12} ry={20} fill="#7f94c4" /><path d="M64 56 Q86 58 80 82 Q78 88 72 84 Q74 70 62 68 Z" fill="#9db0d8" /><circle cx={54} cy={42} r={4} fill="#222" /></g>,
  bike: <g fill="none" stroke="#7df9c6" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"><circle cx={26} cy={64} r={16} /><circle cx={74} cy={64} r={16} /><path d="M26 64 L44 38 L66 38 L74 64 M44 38 L56 64 L66 38 M40 30 H50 M64 30 H72 L66 38" /></g>,
  car: <g><path d="M12 62 L18 46 Q22 40 30 40 H66 Q74 40 80 48 L88 56 Q92 60 90 66 H12 Z" fill="#ff7a7a" /><path d="M28 44 H44 V56 H22 Z M50 44 H68 L78 56 H50 Z" fill="#cfe6ff" /><circle cx={30} cy={68} r={10} fill="#222" /><circle cx={72} cy={68} r={10} fill="#222" /></g>,
  truck: <g><rect x={8} y={30} width={50} height={36} rx={4} fill="#ffc247" /><path d="M58 40 H76 L90 54 V66 H58 Z" fill="#ff8a3d" /><path d="M64 44 H74 L82 54 H64 Z" fill="#cfe6ff" /><circle cx={26} cy={68} r={10} fill="#222" /><circle cx={74} cy={68} r={10} fill="#222" /></g>,
  bus: <g><rect x={8} y={26} width={84} height={44} rx={8} fill="#4d9dff" /><rect x={14} y={34} width={14} height={14} fill="#dff0ff" /><rect x={32} y={34} width={14} height={14} fill="#dff0ff" /><rect x={50} y={34} width={14} height={14} fill="#dff0ff" /><rect x={68} y={34} width={18} height={24} fill="#dff0ff" /><circle cx={28} cy={72} r={9} fill="#222" /><circle cx={72} cy={72} r={9} fill="#222" /></g>,
};
const Badge: React.FC<{ icon: string; size: number; ring?: string }> = ({ icon, size, ring = AI.glow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 ${size * 0.2}px ${ring})` }}>
    <circle cx={50} cy={50} r={47} fill="#12184a" stroke={ring} strokeWidth={5} />
    <g transform="translate(50 50) scale(0.82) translate(-50 -50)">{ICON[icon]}</g>
  </svg>
);
const PhotoBadge: React.FC<{ name: string; size: number; ring?: string; style?: React.CSSProperties }> = ({ name, size, ring = AI.glow, style }) => (
  <Img src={PHOTO[name]} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: `${Math.max(4, size * 0.04)}px solid ${ring}`, boxShadow: `0 0 ${size * 0.25}px ${ring}, 0 8px 24px rgba(0,0,0,0.5)`, boxSizing: 'border-box', ...style }} />
);

// ---------- the plane ----------
const Plane: React.FC<{ start?: number; ticks?: boolean; tickStart?: number; gridAlpha?: number }> = ({ start = 0, ticks = true, tickStart = 0, gridAlpha = 0.3 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
      <g opacity={o}>
        {range(11).map((i) => (
          <g key={i}>
            <line x1={px(i)} y1={py(0)} x2={px(i)} y2={py(10)} stroke={`rgba(140,160,255,${i === 0 || i === 10 ? gridAlpha + 0.2 : gridAlpha})`} strokeWidth={2} />
            <line x1={px(0)} y1={py(i)} x2={px(10)} y2={py(i)} stroke={`rgba(140,160,255,${i === 0 || i === 10 ? gridAlpha + 0.2 : gridAlpha})`} strokeWidth={2} />
          </g>
        ))}
      </g>
      {ticks && (
        <g opacity={ease(f, tickStart + start, 14)} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#c9d2ff">
          {range(11).map((i) => <text key={`x${i}`} x={px(i)} y={py(0) + 36} textAnchor="middle">{i}</text>)}
          {range(11).map((i) => <text key={`y${i}`} x={px(0) - 16} y={py(i) + 11} textAnchor="end">{i}</text>)}
        </g>
      )}
    </svg>
  );
};

/** A glowing axis line along the bottom (across) or left (up) edge, growing in. */
const Axis: React.FC<{ which: 'across' | 'up'; start: number; color?: string }> = ({ which, start, color = AI.glow }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 24);
  if (f < start) return null;
  const a = which === 'across' ? [px(0), py(0), px(0) + 10 * U * p, py(0)] : [px(0), py(0), px(0), py(0) - 10 * U * p];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
      <line x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} stroke={color} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
    </svg>
  );
};

/** Arrow between two points in map units; `trim` px are cut off both ends (to stop at the photo edges). */
const Arr: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number; color?: string; dash?: boolean; w?: number; trimA?: number; trimB?: number; dur?: number; pulse?: number }> = ({
  a, b, start, end = INF, color = AI.glow, dash = false, w = 9, trimA = 50, trimB = 50, dur = 22, pulse,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ax = px(a[0]), ay = py(a[1]), bx = px(b[0]), by = py(b[1]);
  const len = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / len, uy = (by - ay) / len;
  const sx = ax + ux * trimA, sy = ay + uy * trimA;
  const L = len - trimA - trimB;
  const p = ease(f, start, dur);
  const ex = sx + ux * L * p, ey = sy + uy * L * p;
  const ww = pulse !== undefined && f >= pulse ? w + 6 * Math.abs(Math.sin((f - pulse) / 6)) : w;
  const hx = -uy, hy = ux, hs = 26;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={sx} y1={sy} x2={ex - ux * 8} y2={ey - uy * 8} stroke={color} strokeWidth={ww} strokeLinecap="round" strokeDasharray={dash ? '4 18' : undefined} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      {p > 0.05 && <polygon points={`${ex},${ey} ${ex - ux * hs + hx * hs * 0.6},${ey - uy * hs + hy * hs * 0.6} ${ex - ux * hs - hx * hs * 0.6},${ey - uy * hs - hy * hs * 0.6}`} fill={color} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />}
    </svg>
  );
};

type Side = 'l' | 'r' | 'b' | 't';
/** A map dot (round badge or photo) + its label "word (a, b)". */
const Spot: React.FC<{ name: string; at: [number, number]; start: number; end?: number; photo?: boolean; size?: number; side?: Side; label?: boolean; pair?: boolean; dx?: number; ring?: string; dim?: number; word?: string; icon?: string; scale?: number }> = ({
  name, at: [x, y], start, end = INF, photo = false, size = 56, side = 'l', label = true, pair = true, dx = 0, ring = AI.glow, dim = 1, word, icon, scale = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cx = px(x), cy = py(y);
  const r = (size / 2) * scale;
  const s = pop(f, start) * scale;
  const o = ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim;
  const common: React.CSSProperties = { position: 'absolute', whiteSpace: 'nowrap', lineHeight: 1.05, fontFamily: FONT, fontWeight: 900, opacity: o * ease(f, start + 4, 8), textShadow: '0 2px 10px rgba(0,0,0,0.85)' };
  const txt = (
    <>
      <span style={{ fontSize: 50 * FS, color: '#fff' }}>{word ?? T.w[name]}</span>
      {pair && <span style={{ fontSize: 46, color: AI.glow, marginLeft: 12 }}>({x}, {y})</span>}
    </>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, transform: `scale(${s})`, opacity: o }}>
        {photo ? <PhotoBadge name={name} size={size} ring={ring} /> : <Badge icon={icon ?? name} size={size} ring={ring} />}
      </div>
      {label && side === 'l' && <div style={{ ...common, right: 1920 - (cx - r - 14), top: cy - 28 }}>{txt}</div>}
      {label && side === 'r' && <div style={{ ...common, left: cx + r + 14 + dx, top: cy - 28 }}>{txt}</div>}
      {label && side === 'b' && <div style={{ ...common, left: cx, top: cy + r + 6, transform: 'translateX(-50%)' }}>{txt}</div>}
      {label && side === 't' && <div style={{ ...common, left: cx, top: cy - r - 62, transform: 'translateX(-50%)' }}>{txt}</div>}
    </>
  );
};

const SIDE1: Record<string, Side> = { kitten: 'l', cat: 'l', dog: 'l', elephant: 'b', bike: 'r', car: 'r', truck: 'r' };
/** All of map 1. `starts` = frame each word pops in (missing = already there). `labels` = which words show their label. */
const Map1Words: React.FC<{ starts?: Record<string, number>; labels?: string[] | 'all'; dim?: number; skip?: string[]; dx?: Record<string, number> }> = ({ starts = {}, labels = 'all', dim = 1, skip = [], dx = {} }) => (
  <>
    {Object.keys(MAP1).filter((w) => !skip.includes(w)).map((w) => (
      <Spot key={w} name={w} at={MAP1[w]} start={starts[w] ?? -100} side={SIDE1[w]} label={labels === 'all' || labels.includes(w)} dim={dim} dx={dx[w] ?? 0} />
    ))}
  </>
);

const SIDE2: Record<string, Side> = { dog: 't', puppy: 'b', cat: 'r', kitten: 'r' };
const Map2Words: React.FC<{ starts?: Record<string, number>; labels?: string[]; words?: string[]; size?: number; dim?: number; pair?: boolean }> = ({ starts = {}, labels = ['dog', 'puppy', 'cat', 'kitten'], words = ['dog', 'puppy', 'cat'], size = 92, dim = 1, pair = true }) => (
  <>
    {words.map((w) => <Spot key={w} name={w} at={MAP2[w]} start={starts[w] ?? -100} photo size={size} side={SIDE2[w]} label={labels.includes(w)} dim={dim} pair={pair} />)}
  </>
);

/** Axis word labels (map 1 or 2). */
const AxisWords: React.FC<{ across: [string, string]; up: [string, string]; aS: number; uS: number; color?: string }> = ({ across, up, aS, uS }) => (
  <>
    <Label x={px(0) - 40} y={py(0) + 50} start={aS} size={50} color={AI.glow} center={false} glow>{across[0]} <span style={{ color: '#fff' }}>0</span></Label>
    <Label x={px(10) + 40} y={py(0) + 50} start={aS + 6} size={50} color={AI.glow} center={false} right glow>{across[1]} <span style={{ color: '#fff' }}>10</span></Label>
    <Label x={px(0) - 70} y={py(10) - 6} start={uS + 6} size={50} color={AI.amber} center={false} right glow>{up[1]} <span style={{ color: '#fff' }}>10</span></Label>
    <Label x={px(0) - 70} y={py(0) - 28} start={uS} size={50} color={AI.amber} center={false} right glow>{up[0]} <span style={{ color: '#fff' }}>0</span></Label>
  </>
);

// =====================================================================================================================
// Thumbnails
// =====================================================================================================================
const EqPhoto: React.FC<{ name: string; word: string; size: number; wordSize?: number }> = ({ name, word, size, wordSize = 62 }) => (
  <div style={{ width: size, textAlign: 'center' }}>
    <PhotoBadge name={name} size={size} />
    <div style={{ fontSize: wordSize, fontWeight: 900, marginTop: 12, textShadow: '0 4px 18px rgba(0,0,0,0.6)', fontFamily: FONT }}>{word}</div>
  </div>
);
const Op: React.FC<{ t: string; size?: number; color?: string; w?: number }> = ({ t, size = 110, color = '#fff', w = 70 }) => (
  <div style={{ width: w, fontSize: size, fontWeight: 900, textAlign: 'center', lineHeight: 1, marginTop: 70, color, textShadow: `0 0 24px ${color}88`, fontFamily: FONT }}>{t}</div>
);
const QDot: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', border: `${size * 0.03}px dashed ${AI.amber}`, boxShadow: `0 0 ${size * 0.25}px ${AI.amber}88, inset 0 0 ${size * 0.2}px ${AI.amber}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, color: AI.amber, textShadow: `0 0 26px ${AI.amber}`, boxSizing: 'border-box', fontFamily: FONT }}>?</div>
);

const ThumbA: React.FC = () => (
  <AIPanel>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 175, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <EqPhoto name="puppy" word={T.Puppy} size={250} />
      <Op t="−" />
      <EqPhoto name="dog" word={T.Dog} size={250} />
      <Op t="+" />
      <EqPhoto name="cat" word={T.Cat} size={250} />
      <Op t="=" color={AI.amber} />
      <QDot size={250} />
    </div>
  </AIPanel>
);

/** The map view as a thumbnail plane: 56 px per unit. */
const MiniPlane: React.FC<{ u: number; ox: number; oy: number }> = ({ u, ox, oy }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1280} height={720}>
    {range(11).map((i) => (
      <g key={i} stroke={`rgba(140,160,255,${i === 0 ? 0.7 : 0.28})`} strokeWidth={i === 0 ? 4 : 2}>
        <line x1={ox + i * u} y1={oy} x2={ox + i * u} y2={oy - 10 * u} />
        <line x1={ox} y1={oy - i * u} x2={ox + 10 * u} y2={oy - i * u} />
      </g>
    ))}
    <line x1={ox} y1={oy} x2={ox + 10 * u} y2={oy} stroke={AI.glow} strokeWidth={6} style={{ filter: `drop-shadow(0 0 8px ${AI.glow})` }} />
    <line x1={ox} y1={oy} x2={ox} y2={oy - 10 * u} stroke={AI.amber} strokeWidth={6} style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
  </svg>
);

const ThumbB: React.FC = () => {
  const u = 55, ox = 640, oy = 665;
  const P = (x: number, y: number) => [ox + x * u, oy - y * u] as const;
  const [dx, dy] = P(9, 7), [ppx, ppy] = P(9, 3), [cx, cy] = P(1, 7), [kx, ky] = P(1, 3);
  const D = 104;
  return (
    <AIPanel>
      <MiniPlane u={u} ox={ox} oy={oy} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1280} height={720}>
        <line x1={dx} y1={dy + 56} x2={ppx} y2={ppy - 58} stroke={AI.glow} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${AI.glow})` }} />
        <polygon points={`${ppx},${ppy - 50} ${ppx - 22},${ppy - 84} ${ppx + 22},${ppy - 84}`} fill={AI.glow} />
        <line x1={cx} y1={cy + 56} x2={kx} y2={ky - 62} stroke={AI.amber} strokeWidth={12} strokeLinecap="round" strokeDasharray="6 20" style={{ filter: `drop-shadow(0 0 10px ${AI.amber})` }} />
        <polygon points={`${kx},${ky - 54} ${kx - 20},${ky - 88} ${kx + 20},${ky - 88}`} fill={AI.amber} />
      </svg>
      {[['dog', dx, dy], ['puppy', ppx, ppy], ['cat', cx, cy]].map(([n, x, y]) => <div key={n as string} style={{ position: 'absolute', left: (x as number) - D / 2, top: (y as number) - D / 2 }}><PhotoBadge name={n as string} size={D} /></div>)}
      <div style={{ position: 'absolute', left: kx - 48, top: ky - 48 }}><QDot size={96} /></div>
      <div style={{ position: 'absolute', left: 40, top: 40, fontSize: 128, fontWeight: 900, lineHeight: 1.02, textShadow: '0 4px 24px rgba(0,0,0,0.6)', fontFamily: FONT }}>
        {['猜猜这个', <Glow key="d" color={AI.amber}>点</Glow>].map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </AIPanel>
  );
};

const ThumbC: React.FC = () => {
  const u = 44, ox = 770, oy = 640;
  const P = (x: number, y: number) => [ox + x * u, oy - y * u] as const;
  const [ctx, cty] = P(9, 2), [trx, tr_y] = P(1, 9);
  return (
    <AIPanel>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 28, textAlign: 'center', fontSize: 118, fontWeight: 900, textShadow: '0 4px 24px rgba(0,0,0,0.6)', fontFamily: FONT }}>猫还是<Glow color={AI.amber}>卡车</Glow>？</div>
      <div style={{ position: 'absolute', left: 40, top: 220, width: 600, background: '#fff', borderRadius: 40, padding: '34px 30px 40px', color: C.ink, boxShadow: '0 14px 44px rgba(0,0,0,0.4)' }}>
        <div style={{ fontSize: 58, fontWeight: 800 }}>{T.petBlank} <span style={{ borderBottom: `6px solid ${C.ink}`, display: 'inline-block', width: 130 }} /></div>
        <div style={{ display: 'flex', gap: 24, marginTop: 36 }}>
          <div style={{ background: '#e7f9ef', border: `5px solid ${C.primary}`, color: '#0a8a5c', fontSize: 58, fontWeight: 900, borderRadius: 999, padding: '4px 30px' }}>猫 ✓</div>
          <div style={{ background: '#ffeaea', border: `5px solid ${RED}`, color: '#d93a3a', fontSize: 58, fontWeight: 900, borderRadius: 999, padding: '4px 30px' }}>卡车 ✗</div>
        </div>
      </div>
      <MiniPlane u={u} ox={ox} oy={oy} />
      <div style={{ position: 'absolute', left: ctx - 62, top: cty - 62 }}><PhotoBadge name="cat" size={124} /></div>
      <div style={{ position: 'absolute', left: trx - 40, top: tr_y - 40 }}><Badge icon="truck" size={92} ring={RED} /></div>
    </AIPanel>
  );
};

export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'a';
  return v === 'b' ? <ThumbB /> : v === 'c' ? <ThumbC /> : <ThumbA />;
};


/** WeChat Channels 3:4 / 4:3 cover (also the Xiaohongshu cover): the riddle, no answer, no link. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const P = wide ? 270 : 300;
  const item = (name: string, w: string) => <EqPhoto name={name} word={w} size={P} wordSize={wide ? 62 : 66} />;
  const op = (t: string, color?: string) => <Op t={t} color={color} w={wide ? 80 : 100} size={wide ? 110 : 120} />;
  const title = <div style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: wide ? 100 : 118, textAlign: 'center', textShadow: '0 4px 24px rgba(0,0,0,0.6)' }}>词语也能做<Glow color={AI.amber}>数学</Glow>？</div>;
  const line = <div style={{ fontFamily: ZH_FONT, fontSize: wide ? 44 : 52, fontWeight: 800, color: '#c9d2ff', textAlign: 'center' }}>AI里的数学 · 第2期</div>;
  if (!wide) {
    return (
      <AIPanel>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 80 }}>{title}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center' }}>{item('puppy', T.Puppy)}{op('−')}{item('dog', T.Dog)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 740, display: 'flex', justifyContent: 'center' }}>{op('+')}{item('cat', T.Cat)}{op('=', AI.amber)}<div>
          <QDot size={P} /></div></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1300 }}>{line}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 70 }}>{title}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center' }}>{item('puppy', T.Puppy)}{op('−')}{item('dog', T.Dog)}{op('+')}{item('cat', T.Cat)}{op('=', AI.amber)}<QDot size={P} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 940 }}>{line}</div>
    </AIPanel>
  );
};

// =====================================================================================================================
// Scenes
// =====================================================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const A = at(scene, 0);
  const cy = 400, S = 280;
  const items = [
    { name: 'puppy', word: T.Puppy, cx: 385, on: 0, to: MAP2.puppy },
    { name: 'dog', word: T.Dog, cx: 785, on: A + 34, to: MAP2.dog },
    { name: 'cat', word: T.Cat, cx: 1185, on: A + 74, to: MAP2.cat },
  ];
  const fly = ease(f, L1 + 2, 44);
  const ops = [{ t: '−', cx: 585, on: A + 30 }, { t: '+', cx: 985, on: A + 70 }, { t: '=', cx: 1385, on: 0 }];
  const qTo: [number, number] = [3.5, 4.8];
  const qSize = S + (92 - S) * fly;
  const qx = 1585 + (px(qTo[0]) - 1585) * fly, qy = cy + (py(qTo[1]) - cy) * fly;
  const pulse = f >= at(scene, 0, 0.82) && f < L1 ? 1 + 0.06 * Math.sin((f - at(scene, 0, 0.82)) / 3) : 1;
  return (
    <Dark scene={scene} out>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L1 + 4, 30) }} width={1920} height={1080}>
        {range(11).map((i) => (
          <g key={i} stroke="rgba(140,160,255,0.2)" strokeWidth={2}>
            <line x1={px(i)} y1={py(0)} x2={px(i)} y2={py(10)} /><line x1={px(0)} y1={py(i)} x2={px(10)} y2={py(i)} />
          </g>
        ))}
      </svg>
      {items.map((it) => {
        const x = it.cx + (px(it.to[0]) - it.cx) * fly, y = cy + (py(it.to[1]) - cy) * fly;
        const size = S + (92 - S) * fly;
        const o = it.on === 0 ? 1 : ease(f, it.on, 8);
        const sc = it.on === 0 ? 1 : pop(f, it.on);
        return (
          <div key={it.name}>
            <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `scale(${sc})` }}><PhotoBadge name={it.name} size={size} /></div>
            <Label x={it.cx} y={cy + S / 2 + 18} start={it.on} size={64} glow={false}><span style={{ opacity: 1 - fly }}>{it.word}</span></Label>
          </div>
        );
      })}
      {ops.map((o) => (
        <div key={o.t} style={{ position: 'absolute', left: o.cx, top: cy - 62, transform: 'translateX(-50%)', fontSize: 130, fontWeight: 900, color: o.t === '=' ? AI.amber : '#fff', opacity: (o.on === 0 ? 1 : ease(f, o.on, 8)) * (1 - fly), textShadow: '0 0 24px #fff6' }}>{o.t}</div>
      ))}
      <div style={{ position: 'absolute', left: qx - qSize / 2, top: qy - qSize / 2, transform: `scale(${pulse})` }}><QDot size={qSize} /></div>
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const up = ease(f, L1, 16);
  const s = at(scene, 1, 0.05), m = at(scene, 1, 0.3), q = at(scene, 1, 0.58);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 270, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      <div style={{ position: 'absolute', left: 330, top: 360, ...fadeUp(f, s) }}>
        <div style={{ width: 320, height: 160, borderRadius: 50, background: '#fff', border: `6px solid ${C.primary}`, boxShadow: '0 8px 24px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84 * FS, fontWeight: 900, color: C.ink }}>{T.w.cat}</div>
      </div>
      <svg style={{ position: 'absolute', left: 700, top: 410 }} width={140} height={72} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={C.primary} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, m - 6, 8)} /></svg>
      <div style={{ position: 'absolute', left: 880, top: 300, ...fadeUp(f, m) }}>
        <div style={{ width: 340, height: 340, borderRadius: 36, background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, position: 'relative', boxShadow: '0 8px 24px rgba(30,40,80,0.3)' }}>
          <svg width={340} height={340} style={{ position: 'absolute', left: 0, top: 0 }}>
            {range(6).map((i) => <g key={i} stroke="rgba(140,160,255,0.28)" strokeWidth={2}><line x1={30 + i * 56} y1={30} x2={30 + i * 56} y2={310} /><line x1={30} y1={30 + i * 56} x2={310} y2={30 + i * 56} /></g>)}
            <circle cx={254} cy={254} r={20} fill={AI.glow} style={{ filter: `drop-shadow(0 0 14px ${AI.glow})` }} opacity={ease(f, m + 10, 6)} />
          </svg>
        </div>
      </div>
      <Label x={960} y={740} start={q} size={80} color={C.ink}>{T.eqShort}</Label>
      <svg style={{ position: 'absolute', left: 1500, top: 690, opacity: ease(f, q + 8, 10) }} width={120} height={120} viewBox="0 0 100 100">
        <g transform="rotate(35 50 50)"><rect x={42} y={6} width={16} height={70} fill="#ffc247" stroke="#c78a00" strokeWidth={3} /><polygon points="42,76 58,76 50,94" fill="#f5d3a0" stroke="#c78a00" strokeWidth={3} /><rect x={42} y={6} width={16} height={12} fill="#ff8a8a" /></g>
      </svg>
    </>
  );
};

const Bubble: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; shake?: number }> = ({ x, y, w, h, children, shake = 0 }) => (
  <div style={{ position: 'absolute', left: x + shake, top: y, width: w, height: h, borderRadius: 60, background: '#fff', border: `6px solid ${C.violet}`, boxShadow: '0 10px 30px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', paddingLeft: 60, fontSize: 104 * FS, fontWeight: 800, color: C.ink, boxSizing: 'border-box' }}>
    {children}
    <div style={{ position: 'absolute', left: 90, bottom: -42, width: 0, height: 0, borderLeft: '30px solid transparent', borderRight: '30px solid transparent', borderTop: `44px solid ${C.violet}` }} />
  </div>
);

const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const g4 = { gray: g8.gray.slice(4, 8).map((r) => r.slice(0, 4)), rgb: g8.rgb.slice(4, 8).map((r) => r.slice(0, 4)) };
  const blink = Math.floor(f / 12) % 2 === 0 ? 1 : 0.25;
  const BX = 280, BY = 260, BW = 1360;
  const catAt = at(scene, 2, 0.05), truckAt = at(scene, 2, 0.4);
  const catIn = ease(f, catAt, 10) * (1 - ease(f, catAt + 50, 10));
  const truckIn = ease(f, truckAt, 10);
  const shake = f >= truckAt + 8 && f < truckAt + 34 ? Math.sin((f - truckAt) * 1.6) * 14 * (1 - (f - truckAt - 8) / 26) : 0;
  const blankX = BX + 60 + 700 + 36 + 190;
  return (
    <>
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 300, top: 220, ...fadeUp(f, 6) }}><Img src={PHOTO.kitten} style={{ width: 340, height: 340, borderRadius: 24, objectFit: 'cover', boxShadow: '0 8px 24px rgba(30,40,80,0.25)' }} /></div>
        <svg style={{ position: 'absolute', left: 700, top: 360 }} width={140} height={72} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={C.primary} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, 18, 8)} /></svg>
        <div style={{ position: 'absolute', left: 880, top: 200 }}><DarkCard x={0} y={0} w={380} h={380} start={22}><div style={{ position: 'absolute', left: 10, top: 10 }}><NumberGrid {...g4} size={360} font={44} glow={false} tint={0.6} /></div></DarkCard></div>
        <Label x={960} y={650} start={34} size={60} color={C.ink}>{T.picToNum}</Label>
      </Win>
      <Win from={L1}>
        <Bubble x={BX} y={BY} w={BW} h={220} shake={shake}>
          <span>{T.petBlank}</span>
          <span style={{ display: 'inline-block', width: 260, height: 8, background: C.ink, marginLeft: 36, marginTop: 70, opacity: f < L2 ? blink : 1 }} />
        </Bubble>
        <div style={{ position: 'absolute', left: blankX - 130 + 260 / 2 - 180, top: BY + 26, width: 360, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ opacity: catIn, transform: `translateY(${(1 - ease(f, catAt, 10)) * -90}px)`, display: 'inline-flex', alignItems: 'center', gap: 12, background: '#e7f9ef', border: `5px solid ${C.primary}`, color: '#0a8a5c', fontSize: 64 * FS, fontWeight: 900, borderRadius: 999, padding: '2px 26px' }}>{T.w.cat} ✓</div>
        </div>
        <div style={{ position: 'absolute', left: blankX - 130 + 260 / 2 - 180 + shake, top: BY + 26, width: 360, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ opacity: truckIn, transform: `translateY(${(1 - ease(f, truckAt, 10)) * -90}px)`, display: 'inline-flex', alignItems: 'center', gap: 12, background: '#ffeaea', border: `5px solid ${RED}`, color: '#d93a3a', fontSize: 64 * FS, fontWeight: 900, borderRadius: 999, padding: '2px 26px' }}>{T.w.truck} ✗</div>
        </div>
        <Pill x={960} y={620} start={at(scene, 2, 0.62)} color={C.violet} size={60} center>{T.onlyNumbers}</Pill>
      </Win>
    </>
  );
};

const Tiles: React.FC<{ word: string; x: number; y: number; start: number; hi?: number; size?: number; hiColor?: string }> = ({ word, x, y, start, hi, size = 130, hiColor = RED }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {word.split('').map((ch, i) => (
        <div key={i} style={{ width: size, height: size * 1.1, borderRadius: 22, background: hi === i ? '#fff0f0' : '#fff', border: `6px solid ${hi === i ? hiColor : '#cfd6ee'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.75, fontWeight: 900, color: hi === i ? hiColor : C.ink,
          opacity: ease(f, start + i * 4, 8), transform: `translateY(${(1 - ease(f, start + i * 4, 10)) * 20}px)`, boxShadow: '0 6px 18px rgba(30,40,80,0.12)', fontFamily: NUNITO }}>{ch}</div>
      ))}
    </div>
  );
};
const CarIcon: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: 24, background: AI.bg0, boxShadow: '0 8px 24px rgba(30,40,80,0.3)' }}><svg viewBox="0 0 100 100" width={size} height={size}>{ICON.car}</svg></div>
);
const Photo: React.FC<{ name: string; size: number }> = ({ name, size }) => <Img src={PHOTO[name]} style={{ width: size, height: size, borderRadius: 24, objectFit: 'cover', boxShadow: '0 8px 24px rgba(30,40,80,0.25)' }} />;

const Spelling: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  return (
    <>
      <Label x={960} y={380} start={4} end={L1} size={150} color={C.ink}>{T.spelling}</Label>
      <Win from={L1} to={L2}>
        <Tiles word="cat" x={200} y={150} start={L1 + 4} hi={2} />
        <Tiles word="car" x={200} y={380} start={L1 + 14} hi={2} />
        <Label x={420} y={610} start={at(scene, 1, 0.3)} size={64} color={RED}>{T.oneLetter}</Label>
        <div style={{ position: 'absolute', left: 1020, top: 130, ...fadeUp(f, at(scene, 1, 0.5)) }}><Photo name="cat" size={230} /></div>
        <div style={{ position: 'absolute', left: 1020, top: 380, ...fadeUp(f, at(scene, 1, 0.58)) }}><CarIcon size={230} /></div>
        <Label x={1135} y={640} start={at(scene, 1, 0.65)} size={64} color={C.primary}>{T.totallyDiff}</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Tiles word="cat" x={200} y={150} start={L2 + 4} size={116} hi={-1} />
        <Tiles word="kitten" x={200} y={380} start={L2 + 14} size={116} hi={-1} />
        <div style={{ position: 'absolute', left: 1120, top: 140, ...fadeUp(f, at(scene, 2, 0.5)) }}><Photo name="cat" size={230} /></div>
        <div style={{ position: 'absolute', left: 1400, top: 140, ...fadeUp(f, at(scene, 2, 0.6)) }}><Photo name="kitten" size={230} /></div>
        <Label x={1385} y={410} start={at(scene, 2, 0.7)} size={64} color={C.primary}>{T.nearlySame}</Label>
      </Win>
      <Win from={L3}>
        <Label x={960} y={90} start={L3 + 2} size={120} color={C.ink}>{T.spellWord}</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g opacity={ease(f, L3 + 12, 10)} stroke={RED} strokeWidth={22} strokeLinecap="round"><path d="M810 70 L1110 240 M1110 70 L810 240" /></g>
        </svg>
        <div style={{ position: 'absolute', left: 360, top: 300, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, L3 + 20) }}><Photo name="cat" size={200} /><CarIcon size={200} /></div>
        <div style={{ position: 'absolute', left: 1040, top: 300, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, L3 + 28) }}><Photo name="cat" size={200} /><Photo name="kitten" size={200} /></div>
        <Pill x={960} y={640} start={L3 + 46} color={C.violet} size={76} center>{T.forMeaning}</Pill>
      </Win>
    </>
  );
};

// ---------- map 1 ----------
const Map1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(8).map((i) => at(scene, i));
  const walk = ease(f, L[3] + 4, 78);
  const walkUp = ease(f, L[3] + 86, 36);
  const x = 9 * walk, y = 2 * walkUp;
  const counter = Math.min(9, Math.ceil(walk * 9));
  const catSt = L[3] + 130;
  const pathO = 1 - ease(f, L[5] + 4, 12);
  return (
    <Dark scene={scene} inn>
      <Plane start={0} tickStart={6} />
      <Axis which="across" start={L[1] + 8} />
      <Axis which="up" start={L[2] + 8} color={AI.amber} />
      <AxisWords across={[T.machine, T.animal]} up={[T.tiny, T.huge]} aS={L[1] + 12} uS={L[2] + 12} />
      {/* the travelling cat */}
      <Win from={L[3] + 2} to={catSt}>
        <div style={{ position: 'absolute', left: px(x) - 28, top: py(y) - 28 }}><Badge icon="cat" size={56} /></div>
        <Pill x={px(x)} y={py(y) - 66} start={L[3] + 4} end={L[3] + 84 + 40} color={AI.glow} soft size={48} center>{counter}</Pill>
      </Win>
      <Spot name="cat" at={[9, 2]} start={catSt} />
      <div style={{ opacity: pathO }}>
        <Arr a={[0, 0]} b={[9, 0]} start={L[4] + 4} color={AI.glow} dash trimA={0} trimB={0} w={7} />
        <Arr a={[9, 0]} b={[9, 2]} start={L[4] + 30} color={AI.amber} dash trimA={0} trimB={28} w={7} />
        <Pill x={px(4.5)} y={py(0) - 52} start={L[4] + 8} color={AI.glow} soft size={48} center>{T.nAcross(9)}</Pill>
        <Pill x={px(9) + 50} y={py(1) - 12} start={L[4] + 34} color={AI.amber} soft size={48}>{T.nUp(2)}</Pill>
      </div>
      <Pill x={1330} y={170} start={L[4] + 50} color={C.violet} size={56}>{T.acrossUp}</Pill>
      <Spot name="kitten" at={MAP1.kitten} start={at(scene, 5, 0.12)} side="l" />
      <Spot name="dog" at={MAP1.dog} start={at(scene, 5, 0.6)} side="l" />
      <Spot name="elephant" at={MAP1.elephant} start={L[6] + 40} side="b" />
      <Spot name="bike" at={MAP1.bike} start={at(scene, 7, 0.2)} side="r" />
      <Spot name="car" at={MAP1.car} start={at(scene, 7, 0.45)} side="r" />
      <Spot name="truck" at={MAP1.truck} start={at(scene, 7, 0.72)} side="r" />
      <Chime start={L[3] + 130} />
    </Dark>
  );
};

const Ring: React.FC<{ x: number; y: number; r: number; start: number; end?: number; color?: string; width?: number }> = ({ x, y, r, start, end = INF, color = AI.amber, width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${width}px solid ${color}`, boxSizing: 'border-box', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
    transform: `scale(${1 + (1 - p) * 0.3 + 0.02 * Math.sin((f - start) / 5)})`, boxShadow: `0 0 22px ${color}, inset 0 0 14px ${color}55` }} />;
};

const DashLine: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number; color: string }> = ({ a, b, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 26);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={px(a[0])} y1={py(a[1])} x2={px(a[0]) + (px(b[0]) - px(a[0])) * p} y2={py(a[1]) + (py(b[1]) - py(a[1])) * p} stroke={color} strokeWidth={7} strokeDasharray="4 16" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
    </svg>
  );
};

const Map1Look: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(5).map((i) => at(scene, i));
  const mid = (a: [number, number], b: [number, number]): [number, number] => [px((a[0] + b[0]) / 2), py((a[1] + b[1]) / 2)];
  void mid;
  return (
    <Dark scene={scene}>
      <Plane />
      <Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
      <AxisWords across={[T.machine, T.animal]} up={[T.tiny, T.huge]} aS={-100} uS={-100} />
      <Win from={L[3]}>
        <div style={{ position: 'absolute', left: px(8.5) - 210, top: py(2.5) - 190, width: 420, height: 380, borderRadius: '45%', background: 'radial-gradient(closest-side, rgba(125,249,198,0.38), rgba(125,249,198,0.08) 80%, transparent)', transform: `scale(${0.7 + 0.3 * ease(f, L[3], 20)})` }} />
      </Win>
      <Map1Words labels={f < L[1] ? ['cat', 'car'] : 'all'} />
      <Win from={L[0]} to={L[1]}>
        <Ring x={px(9)} y={py(2)} r={38} start={L[0] + 8} color={AI.amber} />
        <Ring x={px(1)} y={py(6)} r={38} start={L[0] + 22} color={AI.amber} />
        <DashLine a={MAP1.cat} b={MAP1.car} start={L[0] + 34} color={AI.amber} />
        <Pill x={px(5)} y={py(4)} start={L[0] + 60} color={AI.amber} size={48} center>{T.oneApart}</Pill>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Ring x={px(9)} y={py(2)} r={38} start={L[1] + 4} color={AI.glow} />
        <Ring x={px(9)} y={py(1)} r={38} start={L[1] + 14} color={AI.glow} />
        <Pill x={px(9) + 70} y={py(1.5) - 6} start={L[1] + 30} color={AI.glow} soft size={52}>{T.nextDoor}</Pill>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Card x={1230} y={300} w={660} h={200} start={L[2] + 6} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 30px', boxSizing: 'border-box', fontSize: 54 * FS, fontWeight: 900, lineHeight: 1.15 }}>{T.closeClose}</Card>
      </Win>
      <Win from={L[3]}>
        <div style={{ position: 'absolute', left: px(10) + 90, top: 250, width: 520, height: 150, borderRadius: 50, background: '#fff', border: `5px solid ${C.violet}`, color: C.ink, fontSize: 56 * FS, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, L[3] + 14)})`, whiteSpace: 'nowrap' }}>{T.petBlank} ___</div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M${px(10) + 90} 340 Q${px(10) + 20} 380 ${px(9) + 40} ${py(3.4)}`} stroke={C.violet} strokeWidth={6} fill="none" strokeDasharray="4 12" strokeLinecap="round" opacity={ease(f, L[3] + 24, 12)} />
        </svg>
      </Win>
      <Win from={L[4]}>
        <Ring x={px(1)} y={py(9)} r={38} start={L[4] + 4} color={RED} />
        <Arr a={[7.2, 3.2]} b={[1, 9]} start={L[4] + 18} color={RED} dur={40} trimA={0} trimB={52} />
      </Win>
    </Dark>
  );
};

// ---------- pause: the question card on the right ----------
const QCard: React.FC<{ scene: Scene; lines: React.ReactNode[]; sub?: React.ReactNode }> = ({ scene, lines, sub }) => (
  <>
    <Card x={1230} y={100} w={660} h={756} start={4} />
    <div style={{ position: 'absolute', left: 1230, top: 128, color: C.ink, width: 660, textAlign: 'center', color: C.ink, fontWeight: 900, fontSize: 60 * FS, lineHeight: 1.12 }}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
      {sub && <div style={{ fontSize: 42 * FS, fontWeight: 800, color: C.ink, marginTop: 14, padding: '0 10px', whiteSpace: 'nowrap' }}>{sub}</div>}
    </div>
    <div style={{ position: 'absolute', inset: 0, color: C.ink }}><Countdown scene={scene} seconds={5} x={1560} y={596} tick={TICK} label={T.pauseHead} /></div>
  </>
);

const AmberDot: React.FC<{ x: number; y: number; size?: number; start?: number }> = ({ x, y, size = 56, start = 0 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return <div style={{ position: 'absolute', left: px(x) - size / 2, top: py(y) - size / 2, transform: `scale(${s * (1 + 0.04 * Math.sin(f / 6))})` }}><QDot size={size} /></div>;
};

const Try1: SceneComponent = ({ scene }) => (
  <Dark scene={scene}>
    <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
    <Map1Words dim={0.5} />
    <AmberDot x={1} y={8} start={6} />
    <Label x={px(1) + 52} y={py(8) - 28} start={14} size={46} color={AI.amber} center={false}>(1, 8)</Label>
    <QCard scene={scene} lines={[T.nearestQ1, T.nearestQ2]} />
  </Dark>
);

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(5).map((i) => at(scene, i));
  const bx = px(1) + 46;
  const brk = (y1: number, y2: number, n: number, start: number, end: number) => (
    <Win from={start} to={end}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${bx} ${py(y1) - 4 * Math.sign(y2 - y1)} h12 V${py(y2) + 4 * Math.sign(y2 - y1)} h-12`} stroke={AI.amber} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      <Label x={bx + 24} y={py((y1 + y2) / 2) - 28} start={start + 4} size={52} color={AI.amber} center={false} glow>{n}</Label>
    </Win>
  );
  const busT = ease(f, L[2] + 4, 14);
  return (
    <Dark scene={scene}>
      <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
      <Win from={L[2] + 2}><div style={{ position: 'absolute', left: px(0), top: py(10), width: 5 * U, height: 10 * U, background: 'rgba(77,157,255,0.14)' }} /></Win>
      <Map1Words labels={f >= L[3] - 4 ? [] : ['truck', 'car']} dx={{ truck: 120, car: 120 }} />
      {/* path of the new word */}
      <Win from={L[0]} to={L[2]}>
        <Arr a={[0, 0]} b={[1, 0]} start={L[0] + 4} color={AI.amber} dash trimA={0} trimB={0} w={7} dur={14} />
        <Arr a={[1, 0]} b={[1, 8]} start={L[0] + 22} color={AI.amber} dash trimA={0} trimB={30} w={7} dur={40} />
        <Pill x={px(2.4)} y={py(0) - 50} start={L[0] + 6} color={AI.amber} soft size={46} center>{T.nAcross(1)}</Pill>
        <Pill x={px(2.4)} y={py(4.8)} start={L[0] + 28} color={AI.amber} soft size={46} center>{T.nUp(8)}</Pill>
      </Win>
      <Win from={L[0] + 6} to={L[2]}><AmberDot x={1} y={8} start={0} /></Win>
      <Win from={L[0] + 6} to={L[2] + 30}><Label x={px(1) + 164} y={py(8) - 28} start={L[0] + 20} size={46} color={AI.amber} center={false}>(1, 8)</Label></Win>
      {brk(8, 9, 1, L[1] + 8, L[2])}
      {brk(8, 6, 2, L[1] + 56, L[2])}
      <Ring x={px(1)} y={py(9)} r={38} start={L[1] + 100} end={L[2] + 40} color={AI.glow} />
      <Pill x={px(1) + 740} y={py(9)} start={L[1] + 104} end={L[2] + 40} color={AI.glow} soft size={44} center>{T.nearest}</Pill>
      {/* bus */}
      <Win from={L[2] + 4}>
        <div style={{ position: 'absolute', left: px(1) - 28, top: py(8) - 28, transform: `scale(${pop(f, L[2] + 6)})`, opacity: busT }}><Badge icon="bus" size={56} /></div>
        <Label x={px(1) + 52 + 0} y={py(8) - 28} start={L[2] + 14} size={50} center={false}>{T.w.bus} <span style={{ color: AI.glow, fontSize: 46 }}>(1, 8)</span></Label>
      </Win>
      <Chime start={L[2] + 4} />
      {/* the swap slip */}
      <Win from={L[3]} to={L[4] - 4}>
        <Label x={px(9) + 44} y={py(1) - 26} start={L[3] + 2} size={46} color="#c9d2ff" center={false}>{T.w.kitten}</Label>
        <div style={{ position: 'absolute', left: px(8) - 28, top: py(1) - 28, opacity: 0.8 + 0.2 * Math.sin(f / 4), transform: `scale(${pop(f, L[3] + 10)})` }}><div style={{ width: 56, height: 56, borderRadius: '50%', border: `5px dashed ${RED}`, boxSizing: 'border-box', background: 'rgba(255,107,107,0.25)' }} /></div>
        <Label x={px(8) - 44} y={py(1) - 28} start={L[3] + 14} size={50} color={AI.amber} center={false} right>(8, 1)</Label>
        <Pill x={px(6.2)} y={py(2.4)} start={L[3] + 40} color={RED} size={46} center>{T.swapped}</Pill>
      </Win>
      {/* embedding card */}
      <Win from={L[4]}>
        <Card x={410} y={190} w={1100} h={470} start={L[4] + 2} style={{ textAlign: 'center' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 54, fontSize: 104, fontWeight: 900, color: C.ink, opacity: ease(f, L[4] + 8, 10) }}>{T.w.cat} → (9, 2)</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 230, fontSize: 118 * FS, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 4, 0.45), 12), transform: `scale(${pop(f, at(scene, 4, 0.45))})` }}>{T.embedding}</div>
        </Card>
      </Win>
    </Dark>
  );
};

// ---------- map 2 ----------
const Map2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(5).map((i) => at(scene, i));
  const slide = ease(f, 4, 30);
  return (
    <Dark scene={scene}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-slide * 1500}px)`, opacity: 1 - slide }}>
        <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
        <AxisWords across={[T.machine, T.animal]} up={[T.tiny, T.huge]} aS={-100} uS={-100} />
        <Map1Words />
      </div>
      <Plane start={26} tickStart={4} />
      <Axis which="across" start={L[1] + 8} />
      <Axis which="up" start={L[2] + 8} color={AI.amber} />
      <AxisWords across={[T.allCat, T.allDog]} up={[T.baby, T.grownUp]} aS={L[1] + 12} uS={L[2] + 12} />
      <Map2Words starts={{ dog: at(scene, 3, 0.15), puppy: at(scene, 3, 0.62), cat: L[4] + 4 }} />
    </Dark>
  );
};

const Move: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2] = [0, 1, 2].map((i) => at(scene, i));
  const rows = [
    { t: '(9, 3) − (9, 7)', s: L1 + 6, c: C.ink },
    { t: '9 − 9 = 0', s: at(scene, 1, 0.45), c: C.primary },
    { t: '3 − 7 = −4', s: at(scene, 1, 0.72), c: C.violet },
  ];
  return (
    <Dark scene={scene}>
      <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
      <AxisWords across={[T.allCat, T.allDog]} up={[T.baby, T.grownUp]} aS={-100} uS={-100} />
      <Map2Words labels={[]} />
      <Arr a={MAP2.dog} b={MAP2.puppy} start={L0 + 6} dur={30} />
      <Label x={px(9) - 50} y={py(6) - 28} start={L0 + 24} size={54} color={AI.glow} center={false} right glow>{T.puppyMinusDog}</Label>
      <Pill x={px(9) - 130} y={py(4.8)} start={L2 + 6} color={AI.glow} soft size={54} center>(0, −4)</Pill>
      <Card x={1230} y={90} w={660} h={680} start={L1 - 4}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center' }}>
          {rows.map((r, i) => <div key={i} style={{ fontSize: 62, fontWeight: 900, color: r.c, margin: '22px 0', opacity: ease(f, r.s, 10), transform: `translateY(${(1 - ease(f, r.s, 12)) * 16}px)` }}>{r.t}</div>)}
          <div style={{ fontSize: 60 * FS, fontWeight: 900, color: C.ink, marginTop: 40, opacity: ease(f, L2 + 4, 10) }}>{T.zeroAcrossFourDown}</div>
          <div style={{ marginTop: 22, opacity: ease(f, at(scene, 2, 0.55), 10) }}><span style={{ background: C.violet, color: '#fff', fontSize: 48 * FS, fontWeight: 900, borderRadius: 999, padding: '4px 30px' }}>{T.dogToPuppy}</span></div>
        </div>
      </Card>
    </Dark>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hover = 4 * Math.sin(f / 10);
  return (
    <Dark scene={scene}>
      <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
      <AxisWords across={[T.allCat, T.allDog]} up={[T.baby, T.grownUp]} aS={-100} uS={-100} />
      <Map2Words labels={[]} />
      <Arr a={MAP2.dog} b={MAP2.puppy} start={-100} />
      <div style={{ transform: `translateY(${hover}px)` }}><Arr a={[2.7, 6.9]} b={[2.7, 2.9]} start={8} dash color={AI.glow} trimA={0} trimB={0} w={8} dur={26} /></div>
      <Label x={px(2.7) + 30} y={py(5) - 28} start={30} size={44} color={AI.glow} center={false}>(0, −4)</Label>
      <QCard scene={scene} lines={T.q2} sub={T.startAtCat} />
    </Dark>
  );
};

const KittenBloom: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  return (
    <>
      <div style={{ position: 'absolute', left: px(1) - 150, top: py(3) - 150, width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(closest-side, ${AI.glow}aa, transparent)`, opacity: (1 - ease(f, start + 8, 40)) * p, transform: `scale(${1 + 1.2 * ease(f, start, 40)})` }} />
      <div style={{ position: 'absolute', left: px(1) - 46, top: py(3) - 46, transform: `scale(${pop(f, start + 2)})`, opacity: p }}><PhotoBadge name="kitten" size={92} /></div>
    </>
  );
};

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(6).map((i) => at(scene, i));
  const slide = ease(f, L[2] + 2, 40);
  const ghostY = 7 - 4 * slide;
  const endL3 = L[3] + scene.lines[3].frames - 10;
  const eqOn = ease(f, L[4], 14) * (1 - ease(f, L[5] - 2, 12));
  const rows = [
    { t: '(1, 7) + (0, −4)', s: L[1] + 6, c: C.ink },
    { t: '1 + 0 = 1', s: at(scene, 1, 0.4), c: C.primary },
    { t: '7 − 4 = 3', s: at(scene, 1, 0.68), c: C.violet },
  ];
  const E = (name: string, w: string) => <div style={{ textAlign: 'center', width: 250 }}><PhotoBadge name={name} size={230} /><div style={{ fontSize: 56 * FS, fontWeight: 900, marginTop: 10 }}>{w}</div></div>;
  const eo = (t: string) => <div style={{ fontSize: 100, fontWeight: 900, width: 80, textAlign: 'center', marginTop: 70, color: AI.amber }}>{t}</div>;
  return (
    <Dark scene={scene}>
      <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
      <AxisWords across={[T.allCat, T.allDog]} up={[T.baby, T.grownUp]} aS={-100} uS={-100} />
      <Map2Words labels={[]} />
      <Arr a={MAP2.dog} b={MAP2.puppy} start={-100} />
      <Arr a={[2.7, 6.9]} b={[2.7, 2.9]} start={-100} end={L[0] + 4} dash color={AI.glow} trimA={0} trimB={0} w={8} />
      <Arr a={MAP2.cat} b={MAP2.kitten} start={L[0] + 8} end={L[5]} dash color={AI.glow} trimA={50} trimB={50} w={9} dur={26} />
      <Pill x={px(1) + 90} y={py(5)} start={L[0] + 26} end={L[5]} color={AI.glow} soft size={52} center>(0, −4)</Pill>
      <Card x={1230} y={120} w={660} h={560} start={L[1] - 2} end={L[4]}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center' }}>
          {rows.map((r, i) => <div key={i} style={{ fontSize: 62, fontWeight: 900, color: r.c, margin: '24px 0', opacity: ease(f, r.s, 10), transform: `translateY(${(1 - ease(f, r.s, 12)) * 16}px)` }}>{r.t}</div>)}
          <div style={{ fontSize: 76, fontWeight: 900, color: C.ink, marginTop: 40, opacity: ease(f, L[2] + 30, 10) }}>= (1, 3)</div>
        </div>
      </Card>
      {/* the cat's ghost slides down to (1, 3) */}
      <Win from={L[2]} to={L[2] + 50}>
        <div style={{ position: 'absolute', left: px(1) - 46, top: py(ghostY) - 46, opacity: 0.7 }}><PhotoBadge name="cat" size={92} ring={AI.amber} /></div>
        </Win>
      <Label x={px(1) + 90} y={py(3) - 28} start={L[2] + 40} end={L[3] + 8} size={54} color={AI.amber} center={false} glow>(1, 3)</Label>
      <Win from={L[2] + 46} to={L[3] + 8}>
        <div style={{ position: 'absolute', left: px(1) - 46, top: py(3) - 46, opacity: 0.9 }}><QDot size={92} /></div>
      </Win>
      <KittenBloom start={endL3 - 4} />
      <Chime start={endL3} />
      <Label x={px(1) + 88} y={py(3) - 28} start={endL3 + 4} size={50} center={false} glow>{T.w.kitten} <span style={{ color: AI.glow, fontSize: 46 }}>(1, 3)</span></Label>
      <Pill x={px(1) - 60} y={py(3) + 60} start={endL3 + 14} end={L[4]} color={C.violet} size={42} center>{T.episode1}</Pill>
      {/* equation row */}
      <div style={{ position: 'absolute', inset: 0, opacity: eqOn, pointerEvents: 'none' }}>
        <AbsoluteFill style={{ background: 'rgba(11,16,48,0.98)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 220, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', transform: `scale(${0.96 + 0.04 * eqOn})` }}>
          {E('puppy', T.w.puppy)}{eo('−')}{E('dog', T.w.dog)}{eo('+')}{E('cat', T.w.cat)}{eo('=')}{E('kitten', T.w.kitten)}
        </div>
      </div>
      {/* L5: same move */}
      <Arr a={MAP2.dog} b={MAP2.puppy} start={L[5]} pulse={L[5] + 6} dur={10} color={AI.glow} w={9} />
      <Arr a={MAP2.cat} b={MAP2.kitten} start={L[5]} pulse={L[5] + 6} dur={10} color={AI.glow} w={9} />
      <Win from={L[5]}>
        <Pill x={px(5)} y={py(5)} start={L[5] + 14} color={AI.glow} soft size={56} center>{T.sameMove}</Pill>
        <Map2Words starts={{}} labels={[]} words={['kitten']} />
      </Win>
    </Dark>
  );
};

// ---------- scale ----------
const STARS = (() => {
  const r = mulberry32(7);
  const out: { x: number; y: number; r: number; o: number }[] = [];
  for (let i = 0; i < 360; i++) out.push({ x: -500 + r() * 2900, y: -400 + r() * 1700, r: 2 + r() * 3.5, o: 0.35 + r() * 0.5 });
  for (const [cx, cy] of [[1500, 220], [620, 330], [1650, 650], [880, 760], [1000, 100]]) for (let i = 0; i < 16; i++) out.push({ x: cx + (r() - 0.5) * 120, y: cy + (r() - 0.5) * 100, r: 2.5 + r() * 2.5, o: 0.7 });
  return out.filter((s) => !(s.x < 330 && s.y > 520 && s.y < 840));
})();
const KING: [number, number] = [1010, 300], MAN: [number, number] = [720, 500], WOMAN: [number, number] = [980, 610], QUEEN: [number, number] = [1320, 442];
const LAND: [number, number] = [KING[0] + WOMAN[0] - MAN[0], KING[1] + WOMAN[1] - MAN[1]];
const FAN_C: [number, number] = [1180, 480];

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(7).map((i) => at(scene, i));
  const shrink = ease(f, 10, 44);
  const s = 1 - 0.7 * shrink;
  const zoom = 2.3 - 1.3 * ease(f, L[0] + 10, L[1] - L[0] + 110);
  const starO = ease(f, L[0] + 24, 40) * (1 - 0.7 * ease(f, L[4], 14));
  const nStar = (x: number, y: number, c: string, rr = 9) => <circle cx={x} cy={y} r={rr} fill={c} style={{ filter: `drop-shadow(0 0 8px ${c})` }} />;
  const lit = (a: [number, number], name: string, st: number, color = AI.glow, lx = 20) => (
    <>
      <Win from={st}><svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{nStar(a[0], a[1], color, 13)}<circle cx={a[0]} cy={a[1]} r={26} fill="none" stroke={color} strokeWidth={4} /></svg></Win>
      <Label x={a[0] + lx} y={a[1] - 104} start={st + 4} size={56} color={color} center glow>{name}</Label>
    </>
  );
  const nLines = 28;
  const fanP = (k: number) => ease(f, L[4] + 10 + k * 2.2, 12);
  const pages = range(16);
  const angle = (k: number) => (k / nLines) * Math.PI;
  return (
    <Dark scene={scene}>
      {/* the starfield */}
      <div style={{ position: 'absolute', inset: 0, opacity: starO, transform: `scale(${zoom})`, transformOrigin: '160px 700px' }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {STARS.map((st, i) => <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#cfd8ff" opacity={st.o} />)}
          <circle cx={QUEEN[0]} cy={QUEEN[1]} r={5} fill="#cfd8ff" opacity={0.9} />
        </svg>
      </div>
      {/* our map shrinks to a corner */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${-96 * shrink}px, ${561 * shrink}px) scale(${s})` }}>
        <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
        <Map2Words labels={[]} words={['dog', 'puppy', 'cat', 'kitten']} />
        <Arr a={MAP2.dog} b={MAP2.puppy} start={-100} /><Arr a={MAP2.cat} b={MAP2.kitten} start={-100} />
      </div>
      <div style={{ position: 'absolute', left: 70, top: 500, opacity: ease(f, 60, 10) * (1 - ease(f, L[1] + 4, 10)), }} />
      <Label x={960} y={780} start={L[1] + 36} end={L[2] + 40} size={44} color="#c9d2ff" weight={700}>{T.credit}</Label>
      {/* king - man + woman */}
      <Win from={L[2] - 2} to={L[4]}>
        {lit(KING, T.w.king, L[2] + 4, AI.glow)}
        {lit(MAN, T.w.man, L[2] + 30, AI.glow, -60)}
        {lit(WOMAN, T.w.woman, at(scene, 2, 0.55), AI.glow, 70)}
        <Card x={560} y={70} w={800} h={96} start={at(scene, 2, 0.7)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56 * FS, fontWeight: 900, borderRadius: 48 }}>{T.w.king} − {T.w.man} + {T.w.woman}</Card>
      </Win>
      <Win from={L[3] - 6} to={L[4]}>
        <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
          <line x1={MAN[0]} y1={MAN[1]} x2={WOMAN[0]} y2={WOMAN[1]} stroke={AI.glow} strokeWidth={6} opacity={0.8} />
          <line x1={KING[0]} y1={KING[1]} x2={KING[0] + (LAND[0] - KING[0]) * ease(f, L[3], 26)} y2={KING[1] + (LAND[1] - KING[1]) * ease(f, L[3], 26)} stroke={AI.amber} strokeWidth={7} strokeDasharray="4 14" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
        </svg>
        <Win from={L[3] + 30}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <circle cx={LAND[0]} cy={LAND[1]} r={7} fill={AI.amber} />
            {nStar(QUEEN[0], QUEEN[1], AI.amber, 15)}
            <circle cx={QUEEN[0]} cy={QUEEN[1]} r={30} fill="none" stroke={AI.amber} strokeWidth={4} />
          </svg>
          <Label x={QUEEN[0] + 20} y={QUEEN[1] - 90} start={L[3] + 34} size={64} color={AI.amber} glow>{T.w.queen}</Label>
          <Label x={QUEEN[0] + 50} y={QUEEN[1] + 36} start={L[3] + 48} size={46} color="#fff" center={false}>{T.closest}</Label>
        </Win>
      </Win>
      {/* a fan of many directions */}
      <Win from={L[4] - 2}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {range(nLines).map((k) => {
            const hi = f >= L[6] && (k === 0 || k === 14);
            const col = hi ? (k === 0 ? AI.glow : AI.amber) : '#9db0ff';
            const len = 340 * fanP(k);
            return <line key={k} x1={FAN_C[0] - Math.cos(angle(k)) * len} y1={FAN_C[1] + Math.sin(angle(k)) * len} x2={FAN_C[0] + Math.cos(angle(k)) * len} y2={FAN_C[1] - Math.sin(angle(k)) * len} stroke={col} strokeWidth={hi ? 8 : 3} opacity={hi ? 1 : 0.75} style={hi ? { filter: `drop-shadow(0 0 10px ${col})` } : undefined} />;
          })}
          <circle cx={FAN_C[0]} cy={FAN_C[1]} r={9} fill="#fff" />
        </svg>
        <Label x={FAN_C[0]} y={70} start={L[4] + 40} end={L[5] + 20} size={60} glow>{T.hundreds}</Label>
      </Win>
      <Win from={L[5]}>
        {pages.map((i) => {
          const st = L[5] + 4 + i * 7;
          const p = ease(f, st, 55);
          if (f < st || p >= 1) return null;
          const sy = 120 + ((i * 97) % 640);
          const x = 1900 + (FAN_C[0] - 1900) * p, y = sy + (FAN_C[1] - sy) * p;
          return (
            <div key={i} style={{ position: 'absolute', left: x - 30, top: y - 39, width: 60, height: 78, background: '#fff', borderRadius: 8, transform: `scale(${1 - 0.7 * p}) rotate(${(i % 3) * 8 - 8}deg)`, opacity: 1 - 0.3 * p, boxShadow: '0 4px 14px rgba(0,0,0,0.4)' }}>
              {range(5).map((j) => <div key={j} style={{ margin: '9px 8px 0', height: 5, background: '#b7c1e0', borderRadius: 3, width: j % 2 ? 36 : 44 }} />)}
            </div>
          );
        })}
      </Win>
      <Win from={L[6]}>
        <Label x={FAN_C[0] + 360} y={FAN_C[1] - 70} start={L[6] + 4} size={54} color={AI.glow} center={false} glow>{T.animalQ}</Label>
        <Label x={FAN_C[0]} y={FAN_C[1] - 430} start={L[6] + 24} size={54} color={AI.amber} glow>{T.howBig}</Label>
        {[30, 60, 120, 150, 210, 240, 300, 330].map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          return <Label key={i} x={FAN_C[0] + Math.cos(a) * 380} y={FAN_C[1] - Math.sin(a) * 380 - 28} start={L[6] + 40 + i * 8} size={48} color="#c9d2ff" glow={false}>?</Label>;
        })}
      </Win>
    </Dark>
  );
};

const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1] = [0, 1].map((i) => at(scene, i));
  const t = ease(f, L1 + 4, 90);
  const cx = 1500 - 520 * t + 40 * Math.sin(f / 9), cy = 330 + 130 * Math.sin(t * 6) + 40;
  const gray = ease(f, L1 + 100, 20);
  return (
    <Dark scene={scene} out>
      <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
      <Map2Words labels={[]} words={['dog', 'puppy', 'cat', 'kitten']} />
      <Pill x={960} y={64} start={L0 + 6} color={AI.glow} soft size={56} center>{T.onlySeen}</Pill>
      <Win from={L1}>
        <div style={{ position: 'absolute', left: cx - 120, top: cy - 120, width: 240, height: 240, borderRadius: '50%', border: `6px dashed ${AI.amber}`, boxSizing: 'border-box', opacity: 0.8 * (1 - 0.4 * gray), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: AI.amber }}>?</div>
        <div style={{ position: 'absolute', left: cx - 130, top: cy - 160, width: 260, height: 100, borderRadius: 24, background: `rgb(${255 - 90 * gray},${255 - 90 * gray},${255 - 90 * gray})`, boxShadow: '0 10px 30px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62 * FS, fontWeight: 900, color: gray > 0.5 ? '#667' : C.ink }}>{T.w.flurbo}</div>
        <Label x={cx} y={cy + 130} start={L1 + 100} size={56} color={RED} glow>{T.noSpot}</Label>
      </Win>
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const col = [C.primary, C.violet, C.blue, C.amber];
  const pos = [{ gx: 190, gy: 230, s: L1 + 4 }, { gx: 780, gy: 230, s: at(scene, 1, 0.55) }, { gx: 190, gy: 400, s: L2 + 4 }, { gx: 920, gy: 400, s: at(scene, 2, 0.55) }];
  const K = 0.76;
  const rowW = (r: number) => [0, 1].reduce((a, j) => a + T.chipW[r * 2 + j] * K, 0) + 20;
  const g = ease(f, L3, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, height: 640, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {T.chips.map((t, i) => {
        const r = i < 2 ? 0 : 1;
        const rx = (1920 - rowW(r)) / 2 + (i % 2 ? T.chipW[r * 2] * K + 20 : 0);
        const p = pos[i];
        const x = p.gx + (rx - p.gx) * g, y = p.gy + ((r ? 440 : 290) - p.gy) * g;
        const sc = 1 - (1 - K) * g;
        if (f < p.s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: T.chipW[i], height: 120, borderRadius: 60, background: col[i], color: i === 3 ? C.ink : '#fff', fontSize: 56 * FS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
            transform: `scale(${pop(f, p.s) * sc})`, transformOrigin: '0 50%', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{t}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 230, top: 620, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64 * FS, fontWeight: 900, color: C.ink }}>{T.grade}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <Dark scene={scene} inn>
      <Plane /><Axis which="across" start={-100} /><Axis which="up" start={-100} color={AI.amber} />
      <Map2Words labels={['dog', 'puppy', 'cat', 'kitten']} words={['dog', 'puppy', 'cat', 'kitten']} pair={false} />
      <Arr a={MAP2.dog} b={MAP2.puppy} start={4} /><Arr a={MAP2.cat} b={MAP2.kitten} start={14} />
      <div style={{ position: 'absolute', left: 1230, top: 190, width: 620, fontSize: 70 * FS, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, 12) }}>
        {T.big}
      </div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text={T.signText} tagline={T.series} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 722, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
          <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52 * FS, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22 }}>
            <svg width={120} height={44} viewBox="0 0 120 44"><line x1={14} y1={22} x2={106} y2={22} stroke="#fff" strokeWidth={5} />{range(7).map((i) => <line key={i} x1={14 + i * 15.3} y1={i % 2 ? 14 : 8} x2={14 + i * 15.3} y2={i % 2 ? 30 : 36} stroke="#fff" strokeWidth={4} />)}<circle cx={14} cy={22} r={10} fill="#fff" /><circle cx={106} cy={22} r={10} fill="#fff" /></svg>
            {T.next}
          </div>
        </div>
      </Win>
    </Dark>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  recall: Recall,
  spelling: Spelling,
  map1: Map1,
  'map1-look': Map1Look,
  try1: Try1,
  'try1-answer': Try1Answer,
  map2: Map2,
  move: Move,
  try2: Try2,
  'try2-answer': Try2Answer,
  scale: Scale,
  limit: Limit,
  'math-used': MathUsed,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={T.series} font={ZH_FONT} /> : null;

void AIChip; void AIThumbFrame; void interpolate; void clamp;
