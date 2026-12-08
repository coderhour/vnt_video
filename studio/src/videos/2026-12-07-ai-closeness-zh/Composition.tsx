import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Fragment } from 'react';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { AI, AIPanel, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';
import { ZH_FONT } from '../../lib/fonts';

export const SLUG = '2026-12-07-ai-closeness-zh';
const PHOTO = staticFile(`${SLUG}/headphones.jpg`);
const PHOTO_WIDE = staticFile(`${SLUG}/headphones-wide.jpg`);
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const FONT_FIX: React.CSSProperties = {}; // the zh twin sets fontFamily on Explainer / AIPanel

// ---- every on-screen word (the zh twin swaps this object) ----
const L = {
  series: 'AI里的数学',
  chipNow: '歌曲A',
  songs: { A: '歌曲A', B: '歌曲B', C: '歌曲C' } as Record<string, string>,
  xAxis: '安静 → 有活力', yAxis: '伤感 → 开心',
  calm: '安静', energetic: '有活力', sad: '伤感', happy: '开心',
  walk: '走路', fly: '飞',
  closeSim: '近 = 相似',
  words: ['猫', '狗', '汽车', '卡车'],
  measure: ['“近”到底', '怎么量？'],
  tiny: '编出来的小地图', playsClosest: '放最近的歌',
  step: '', stepEnd: '步',
  straight: '直线',
  rightTri: '直角三角形',
  pyth: '勾股定理', everyRT: '每个直角三角形',
  engineer: '选择怎么量“近”，是AI工程师工作的一部分',
  tryWalk: ['从A到B的', '走路距离？'], tryStraight: '直线距离是多少？',
  hintSquares: '画出正方形', notWalk: '这是走路，不是直线',
  howLoud: '多响', many: '很多个数', sqAdd: '平方，相加', sqAndAdd: '平方再相加',
  sameTrick: '还是那个妙招，多一个平方',
  farther: '更远',
  same: '一样', somethingNew: '来点新鲜的',
  sideSide: '边长 × 边长 = 25',
  chips: ['坐标 (2, 3)', '减法 8 − 2', '走路：3 + 4', '勾股定理 3² + 4² = 5²'],
  grade: '5–8年级数学',
  closeLine: ['近 = 地图上', '距离小'],
  keep: '继续动手量一量！', next: '下一期：小判断器',
  hook: ['哪首更', '近？'], hookB: ['还是7？'], hookC: ['就是个', '三角形？'],
};
const ZH = true;

// =====================================================================================================================
// geometry + building blocks
// =====================================================================================================================
type Geo = { mx: number; my: number; cs: number };
const G: Geo = { mx: 190, my: 130, cs: 62 };
const gx = (g: Geo, x: number) => g.mx + x * g.cs;
const gy = (g: Geo, y: number) => g.my + (10 - y) * g.cs;
type Pt = [number, number];
const SONGS: Record<'A' | 'B' | 'C', Pt> = { A: [2, 3], B: [5, 7], C: [8, 3] };
const COL = { A: AI.glow, B: '#6fa8ff', C: '#ff8a7a' };
const RED = '#ff5a5a';
const STAIR: Pt[] = [[2, 3], [5, 3], [5, 7]];
const ROW: Pt[] = [[2, 3], [8, 3]];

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

/** Dark label pill centred on (x, y): the labels on the AI's map. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; light?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 60, light = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: light ? '#fff' : 'rgba(8,10,44,0.92)',
      border: `4px solid ${color}`, color: light ? color : '#fff', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.15, boxShadow: `0 0 22px ${color}66` }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; wide?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, wide = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      whiteSpace: wide ? 'normal' : 'nowrap', maxWidth: wide ? 820 : undefined, lineHeight: 1.15, display: 'flex', alignItems: 'center', gap: 14, background: color, color: '#fff', borderRadius: wide ? 44 : 999, padding: '10px 34px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = true, out = true, children }) => {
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

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, ...style }} width={1920} height={1080}>{children}</svg>
);

const HEART_D = 'M50 88 C10 56 2 36 2 24 C2 10 13 2 26 2 C37 2 46 8 50 18 C54 8 63 2 74 2 C87 2 98 10 98 24 C98 36 90 56 50 88 Z';
const HeartSvg: React.FC<{ size: number; color?: string }> = ({ size, color = '#ff6b9d' }) => (
  <svg width={size} height={size * 0.92} viewBox="0 0 100 92" style={{ filter: `drop-shadow(0 0 8px ${color}99)` }}><path d={HEART_D} fill={color} /></svg>
);
const NoteSvg: React.FC<{ size: number; color?: string }> = ({ size, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M38 20 L82 10 V66" stroke={color} strokeWidth={9} fill="none" strokeLinejoin="round" /><circle cx={28} cy={74} r={16} fill={color} /><circle cx={72} cy={66} r={16} fill={color} /><path d="M38 20 V74" stroke={color} strokeWidth={9} /></svg>
);
const Trophy: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: 'drop-shadow(0 0 10px #ffc247)' }}>
    <path d="M28 12 H72 V40 C72 58 62 66 50 66 C38 66 28 58 28 40 Z" fill="#ffc247" />
    <path d="M28 20 H12 C12 40 20 48 30 50 M72 20 H88 C88 40 80 48 70 50" stroke="#ffc247" strokeWidth={7} fill="none" />
    <rect x={44} y={64} width={12} height={14} fill="#ffc247" /><rect x={30} y={78} width={40} height={10} rx={4} fill="#ffc247" />
  </svg>
);

// ---- the song map (the AI's view): everything in map coordinates through a Geo ----
const MapFrame: React.FC<{ g?: Geo; xs?: number; ys?: number; streets?: number; bare?: boolean; litX?: number; litY?: number; panel?: boolean }> = ({ g = G, xs = 0, ys = 0, streets = 0, bare = false, litX, litY, panel = true }) => {
  const f = useCurrentFrame();
  const s = g.cs, W = 10 * s;
  const xo = bare ? 0 : ease(f, xs, 12), yo = bare ? 0 : ease(f, ys, 12);
  const lit = (start: number | undefined) => (start === undefined ? 0 : ease(f, start, 10) * (1 - ease(f, start + 70, 20)));
  const numStyle = { fontSize: 38, fontWeight: 800, fill: '#c9d2ff' } as const;
  return (
    <g>
      {panel && <rect x={g.mx - 14} y={g.my - 14} width={W + 28} height={W + 28} rx={26} fill="rgba(6,9,36,0.55)" stroke="rgba(140,160,255,0.35)" strokeWidth={2} />}
      {range(11).map((i) => (
        <Fragment key={i}>
          <line x1={g.mx + i * s} y1={g.my} x2={g.mx + i * s} y2={g.my + W} stroke={`rgba(150,170,255,${0.16 + 0.5 * streets})`} strokeWidth={1.5 + 3 * streets} />
          <line x1={g.mx} y1={g.my + i * s} x2={g.mx + W} y2={g.my + i * s} stroke={`rgba(150,170,255,${0.16 + 0.5 * streets})`} strokeWidth={1.5 + 3 * streets} />
        </Fragment>
      ))}
      {!bare && (
        <>
          <line x1={g.mx} y1={g.my + W} x2={g.mx + W} y2={g.my + W} stroke={AI.amber} strokeWidth={7} strokeLinecap="round" opacity={lit(litX)} style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
          <line x1={g.mx} y1={g.my} x2={g.mx} y2={g.my + W} stroke={AI.amber} strokeWidth={7} strokeLinecap="round" opacity={lit(litY)} style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
          <g opacity={xo}>
            {[0, 5, 10].map((v) => <text key={v} x={g.mx + v * s} y={g.my + W + 40} textAnchor="middle" {...numStyle}>{v}</text>)}
            <text x={g.mx + W / 2} y={g.my + W + 80} textAnchor="middle" fontSize={36} fontWeight={700} fill={AI.glow}>{L.xAxis}</text>
          </g>
          <g opacity={yo}>
            {[0, 5, 10].map((v) => <text key={v} x={g.mx - 26} y={g.my + (10 - v) * s + 13} textAnchor="end" {...numStyle}>{v}</text>)}
            <text transform={`translate(${g.mx - 92} ${g.my + W / 2}) rotate(-90)`} textAnchor="middle" fontSize={36} fontWeight={700} fill={AI.glow}>{L.yAxis}</text>
          </g>
        </>
      )}
    </g>
  );
};

const SongDot: React.FC<{ g?: Geo; id: 'A' | 'B' | 'C'; start?: number; r?: number; heart?: boolean; pos?: Pt; fall?: boolean; scale?: number; fs?: number }> = ({ g = G, id, start = 0, r = 30, heart = false, pos, fall = false, scale = 1, fs }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = pos ?? SONGS[id];
  const k = (start < 0 ? 1 : pop(f, start)) * scale;
  const drop = fall ? (1 - ease(f, start, 14)) * -120 : 0;
  const col = COL[id];
  return (
    <g transform={`translate(${gx(g, x)} ${gy(g, y) + drop}) scale(${k})`} opacity={start < 0 ? 1 : ease(f, start, 4)} style={{ filter: `drop-shadow(0 0 16px ${col})` }}>
      <circle r={r + 12} fill={col} opacity={0.22} />
      <circle r={r} fill={col} />
      <text textAnchor="middle" y={r * 0.46} fontSize={fs ?? r * 1.4} fontWeight={900} fill={AI.bg0}>{id}</text>
      {heart && <path transform={`translate(${r * 0.5} ${-r * 1.7}) scale(${r * 0.011})`} d={HEART_D} fill="#fff" />}
    </g>
  );
};

const lenOf = (P: Pt[]) => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
/** The point at progress p (0..1) along a route in map coordinates, and the truncated list of points. */
const along = (pts: Pt[], p: number): { at: Pt; part: Pt[] } => {
  const total = lenOf(pts);
  let rest = Math.max(0, Math.min(1, p)) * total;
  const part: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (rest >= seg - 1e-9) { part.push(pts[i]); rest -= seg; continue; }
    const k = seg ? rest / seg : 0;
    const q: Pt = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    part.push(q);
    return { at: q, part };
  }
  return { at: pts[pts.length - 1], part };
};

const Route: React.FC<{ g?: Geo; pts: Pt[]; p?: number; color: string; dash?: boolean; w?: number; op?: number; ruler?: boolean }> = ({ g = G, pts, p = 1, color, dash = false, w = 10, op = 1, ruler = false }) => {
  const { part } = along(pts, p);
  if (part.length < 2 || p <= 0) return null;
  const str = part.map(([x, y]) => `${gx(g, x)},${gy(g, y)}`).join(' ');
  const ticks: React.ReactNode[] = [];
  if (ruler) {
    const a = part[0], b = part[part.length - 1];
    const n = Math.floor(lenOf(part) * 2);
    const dx = (b[0] - a[0]) / (lenOf(part) || 1), dy = (b[1] - a[1]) / (lenOf(part) || 1);
    for (let i = 1; i <= n; i++) {
      const cx = gx(g, a[0] + dx * i * 0.5), cy = gy(g, a[1] + dy * i * 0.5);
      const nx = dy * 14, ny = dx * 14;
      ticks.push(<line key={i} x1={cx - nx} y1={cy - ny} x2={cx + nx} y2={cy + ny} stroke={color} strokeWidth={4} opacity={0.8} />);
    }
  }
  return (
    <g opacity={op}>
      <polyline points={str} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? `${w * 2} ${w * 1.6}` : undefined} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      {ticks}
    </g>
  );
};

const Walker: React.FC<{ g?: Geo; pts: Pt[]; p: number; color?: string }> = ({ g = G, pts, p, color = AI.amber }) => {
  const [x, y] = along(pts, p).at;
  return <circle cx={gx(g, x)} cy={gy(g, y)} r={17} fill="#fff" stroke={color} strokeWidth={7} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />;
};

// =====================================================================================================================
// thumbnails (1280x720, series look: dark panel, photo + the map, hook)
// =====================================================================================================================
const TG: Geo = { mx: 680, my: 170, cs: 52 };
const ThumbPhoto: React.FC<{ size: number; x: number; y: number }> = ({ size, x, y }) => (
  <Img src={PHOTO} style={{ position: 'absolute', left: x, top: y, width: size, height: size, objectFit: 'cover', borderRadius: 28, boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 40px ${AI.glow}33` }} />
);
const TTag: React.FC<{ x: number; y: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, color, size = 96, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: 'rgba(8,10,44,0.94)', border: `5px solid ${color}`, borderRadius: 999, padding: '0 30px', fontSize: size, fontWeight: 900, lineHeight: 1.15, color: '#fff', boxShadow: `0 0 26px ${color}88`, whiteSpace: 'nowrap' }}>{children}</div>
);
const hookTop = (children: React.ReactNode, size = 112) => (
  <div style={{ position: 'absolute', top: 22, left: 0, right: 0, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>{children}</div>
);

const ThumbA: React.FC = () => (
  <AIPanel style={{ fontFamily: ZH_FONT }}>
    {hookTop(<>{L.hook[0]}<Glow>{L.hook[1]}</Glow></>)}
    <ThumbPhoto size={540} x={40} y={150} />
    <Svg style={{ width: 1280, height: 720 }}>
      <MapFrame g={TG} bare />
      <Route g={TG} pts={STAIR} color={AI.amber} dash w={12} />
      <Route g={TG} pts={ROW} color={COL.C} w={12} ruler />
      <SongDot g={TG} start={-30} id="A" r={32} heart />
      <SongDot g={TG} start={-30} id="B" r={32} />
      <SongDot g={TG} start={-30} id="C" r={32} />
    </Svg>
    <TTag x={gx(TG, 3.7)} y={gy(TG, 5.2)} color={AI.amber}>7</TTag>
    <TTag x={gx(TG, 5.2)} y={gy(TG, 1.6)} color={COL.C}>6</TTag>
    <div style={{ position: 'absolute', left: gx(TG, 6.9), top: gy(TG, 5.6), transform: 'translate(-50%,-50%)', fontSize: 210, fontWeight: 900, color: '#fff', textShadow: '0 0 30px rgba(255,255,255,0.7)' }}>?</div>
  </AIPanel>
);

const ThumbB: React.FC = () => (
  <AIPanel style={{ fontFamily: ZH_FONT }}>
    {hookTop(<><Glow color={AI.amber}>5</Glow> {L.hookB[0]}</>, 128)}
    <ThumbPhoto size={540} x={40} y={150} />
    <Svg style={{ width: 1280, height: 720 }}>
      <MapFrame g={TG} bare />
      <Route g={TG} pts={STAIR} color={AI.amber} dash w={12} />
      <Route g={TG} pts={[SONGS.A, SONGS.B]} color={AI.glow} w={13} ruler />
      <SongDot g={TG} start={-30} id="A" r={32} heart />
      <SongDot g={TG} start={-30} id="B" r={32} />
    </Svg>
    <TTag x={gx(TG, 2.9)} y={gy(TG, 5.9)} color={AI.glow}>5</TTag>
    <TTag x={gx(TG, 6.1)} y={gy(TG, 4.4)} color={AI.amber}>7</TTag>
  </AIPanel>
);

// the 3-4-5 triangle with its three squares as tiles (also drawn, bigger, by the squares scene)
const TRI = { P: [0, 0] as Pt, Q: [3, 0] as Pt, R: [3, 4] as Pt };
const SQ_ACROSS: Pt[] = [[0, 0], [3, 0], [3, -3], [0, -3]];
const SQ_UP: Pt[] = [[3, 0], [7, 0], [7, 4], [3, 4]];
const SQ_SLANT: Pt[] = [[0, 0], [3, 4], [-1, 7], [-4, 3]];
const UV: { u: Pt; v: Pt } = { u: [0.6, 0.8], v: [-0.8, 0.6] };
const THETA = (Math.atan2(-0.8, 0.6) * 180) / Math.PI; // screen rotation of the slanted square's grid
const slotC = (i: number, j: number): Pt => [(i + 0.5) * UV.u[0] + (j + 0.5) * UV.v[0], (i + 0.5) * UV.u[1] + (j + 0.5) * UV.v[1]];
const acrossC = (r: number, c: number): Pt => [c + 0.5, -(r + 0.5)];
const upC = (r: number, c: number): Pt => [3 + c + 0.5, r + 0.5];

const ThumbC: React.FC = () => {
  const u = 58, ox = 800, oy = 470;
  const sx = (x: number) => ox + u * x, sy = (y: number) => oy - u * y;
  const poly = (pts: Pt[]) => pts.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ');
  const tile = (c: Pt, rot: number, fill: string, k: number) => <rect key={`${c[0]}${c[1]}${fill}`} x={-u * 0.46} y={-u * 0.46} width={u * 0.92} height={u * 0.92} rx={5} fill={fill} transform={`translate(${sx(c[0])} ${sy(c[1])}) rotate(${rot})`} style={{ filter: `drop-shadow(0 0 6px ${fill})` }} opacity={k} />;
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <ThumbPhoto size={380} x={36} y={36} />
      <div style={{ position: 'absolute', left: 40, top: 440, fontSize: 104, fontWeight: 900, lineHeight: 1.02, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>{L.hookC[0]}<br /><Glow>{L.hookC[1]}</Glow></div>
      <Svg style={{ width: 1280, height: 720 }}>
        {range(3).flatMap((r) => range(3).map((c) => tile(acrossC(r, c), 0, '#3dff9a', 1)))}
        {range(4).flatMap((r) => range(4).map((c) => tile(upC(r, c), 0, '#6fa8ff', 1)))}
        {range(5).flatMap((j) => range(5).map((i) => tile(slotC(i, j), THETA, AI.amber, 0.95)))}
        <polygon points={poly([TRI.P, TRI.Q, TRI.R])} fill="rgba(125,249,198,0.25)" stroke="#fff" strokeWidth={7} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${AI.glow})` }} />
        <g fontSize={92} fontWeight={900} fill="#0b1030" textAnchor="middle" stroke="#fff" strokeWidth={0} style={{ paintOrder: 'stroke' }}>
          <text x={sx(1.5)} y={sy(-1.5) + 30} fill="#fff" stroke="#0b1030" strokeWidth={10}>9</text>
          <text x={sx(5)} y={sy(2) + 30} fill="#fff" stroke="#0b1030" strokeWidth={10}>16</text>
          <text x={sx(-0.5)} y={sy(3.5) + 34} fontSize={112} fill="#fff" stroke="#0b1030" strokeWidth={12}>25</text>
        </g>
      </Svg>
    </AIPanel>
  );
};

export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'a'; // a = poster.jpg (packaging.md)
  return v === 'b' ? <ThumbB /> : v === 'c' ? <ThumbC /> : <ThumbA />;
};


/** WeChat Channels 3:4 / 4:3 cover (also the Xiaohongshu cover): the map with both paths, hook, series line. No answer. */
const CoverFig: React.FC<{ S: number }> = ({ S }) => {
  const g = TG;
  const stag = (x: number, y: number, color: string, t: string) => (
    <g key={t} transform={`translate(${gx(g, x)} ${gy(g, y)})`}>
      <rect x={-52} y={-48} width={104} height={96} rx={48} fill="rgba(8,10,44,0.94)" stroke={color} strokeWidth={5} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
      <text textAnchor="middle" y={30} fontSize={84} fontWeight={900} fill="#fff">{t}</text>
    </g>
  );
  return (
    <svg width={S} height={S} viewBox={`${g.mx - 20} ${g.my - 20} 560 560`} style={{ borderRadius: 30 }}>
      <MapFrame g={g} bare />
      <Route g={g} pts={STAIR} color={AI.amber} dash w={12} />
      <Route g={g} pts={ROW} color={COL.C} w={12} ruler />
      <SongDot g={g} start={-30} id="A" r={32} heart />
      <SongDot g={g} start={-30} id="B" r={32} />
      <SongDot g={g} start={-30} id="C" r={32} />
      {stag(3.7, 5.2, AI.amber, '7')}
      {stag(5.2, 1.6, COL.C, '6')}
      <text x={gx(g, 6.9)} y={gy(g, 5.6) + 70} textAnchor="middle" fontSize={190} fontWeight={900} fill="#fff" style={{ filter: 'drop-shadow(0 0 16px rgba(255,255,255,0.7))' }}>?</text>
    </svg>
  );
};
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number, lines: boolean) => (
    <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.08, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
      {lines ? <><div>哪首更</div><div><Glow>近？</Glow></div></> : <>哪首更<Glow>近？</Glow></>}
    </div>
  );
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学 · 第3期</div>;
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <div style={{ position: 'absolute', left: 100, top: 90 }}><CoverFig S={880} /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center' }}>{hook(150, false)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1240, display: 'flex', justifyContent: 'center' }}>{line(52)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <div style={{ position: 'absolute', left: 70, top: 160 }}><CoverFig S={760} /></div>
      <div style={{ position: 'absolute', left: 880, top: 0, bottom: 0, width: 520, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 50 }}>
        {hook(150, true)}
        {line(44)}
      </div>
    </AIPanel>
  );
};

// =====================================================================================================================
// scenes
// =====================================================================================================================
const IG: Geo = { mx: 1000, my: 150, cs: 66 };

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const push = 1 + 0.06 * ease(f, 0, L1 + 30);
  const photoO = 1 - 0.82 * ease(f, L1, 26);
  const mapO = ease(f, L1 + 4, 24);
  const k = ease(f, L1, 20);
  const cardX = 1250 + (1132 - 1250 - 260 + 260) * k; // card centre moves towards the A dot
  const A: Pt = [gx(IG, 2), gy(IG, 3)];
  const cx = 1510 + (A[0] - 1510) * k, cy = 715 + (A[1] - 715) * k;
  void cardX;
  const bAt = at(scene, 1, 0.2), cAt = at(scene, 1, 0.3), sAt = at(scene, 1, 0.45), rAt = at(scene, 1, 0.78);
  const q = pop(f, at(scene, 2, 0.0));
  return (
    <Dark scene={scene} inn={false}>
      <Img src={PHOTO_WIDE} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, objectFit: 'cover', opacity: photoO, transform: `scale(${push})`, transformOrigin: '30% 55%' }} />
      <div style={{ position: 'absolute', inset: 0, opacity: mapO }}>
        <Svg>
          <MapFrame g={IG} bare />
          <Route g={IG} pts={STAIR} p={ease(f, sAt, 40)} color={AI.amber} dash w={13} />
          <Route g={IG} pts={ROW} p={ease(f, rAt, 30)} color={COL.C} w={13} ruler />
          <SongDot g={IG} id="A" start={L1 + 16} heart />
          <SongDot g={IG} id="B" start={bAt} />
          <SongDot g={IG} id="C" start={cAt} />
        </Svg>
        <Tag x={gx(IG, 3.55)} y={gy(IG, 5.3)} start={sAt + 30} color={AI.amber} size={64}>{L.farther}</Tag>
        <Tag x={gx(IG, 5.0)} y={gy(IG, 1.7)} start={rAt + 22} color={COL.C} size={72}>6</Tag>
      </div>
      {f >= L2 && (
        <div style={{ position: 'absolute', left: gx(IG, 6.9), top: gy(IG, 5.6), transform: `translate(-50%,-50%) scale(${q})`, fontSize: 230, fontWeight: 900, color: '#fff', textShadow: '0 0 34px rgba(255,255,255,0.7)', opacity: 1 - ease(f, at(scene, 2, 0.8), 14) * 0.2 }}>?</div>
      )}
      {f >= at(scene, 2, 0.58) && (
        <div style={{ position: 'absolute', left: gx(IG, 5.0) + 120, top: gy(IG, 1.7) - 52, width: 84, height: 84, borderRadius: 42, background: RED, color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(14deg) scale(${pop(f, at(scene, 2, 0.58))})`, boxShadow: `0 0 26px ${RED}` }}>!</div>
      )}
      {/* generic "now playing" card, shrinks into the A dot */}
      <div style={{ position: 'absolute', left: cx - 260, top: cy - 70, width: 520, height: 140, borderRadius: 28, background: 'rgba(10,12,40,0.88)', border: `3px solid ${AI.glow}`, boxShadow: `0 0 30px ${AI.glow}55`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px',
        transform: `scale(${1 - 0.95 * k})`, opacity: 1 - ease(f, L1 + 12, 8) }}>
        <NoteSvg size={72} color={AI.glow} />
        <div style={{ fontSize: 60, fontWeight: 900, flex: 1 }}>{L.chipNow}</div>
        <HeartSvg size={64} />
      </div>
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const card = (x: number, k: number, children: React.ReactNode, lab: string) => (
    <div style={{ position: 'absolute', left: x, top: 430, width: 360, textAlign: 'center', ...fadeUp(f, k) }}>
      <div style={{ width: 360, height: 240, borderRadius: 30, background: AI.bg0, boxShadow: '0 8px 24px rgba(30,40,80,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
      <div style={{ fontSize: 64, fontWeight: 900, marginTop: 16, color: C.ink }}>{lab}</div>
    </div>
  );
  const t = at(scene, 1, 0.5);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 230, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      {card(180, at(scene, 1, 0.05), <svg width={300} height={190} viewBox="0 0 300 190"><path d="M20 170 H110 V100 H200 V30 H280" stroke={AI.amber} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30 22" /></svg>, L.walk)}
      {card(620, at(scene, 1, 0.25), <svg width={300} height={190} viewBox="0 0 300 190"><path d="M20 170 L280 30" stroke={AI.glow} strokeWidth={14} strokeLinecap="round" />{range(8).map((i) => <path key={i} d={`M${40 + i * 32} ${158 - i * 17.6} l-10 -18`} stroke={AI.glow} strokeWidth={5} />)}</svg>, L.fly)}
      <div style={{ position: 'absolute', left: 1130, top: 430, opacity: ease(f, t, 12) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 40 }}>
          <div style={{ textAlign: 'center' }}><Trophy size={170} /><div style={{ fontSize: 64, fontWeight: 900, color: COL.B }}>B</div></div>
          <svg width={150} height={90} viewBox="0 0 150 90"><path d="M20 30 H125 M105 10 L128 30 L105 50 M130 62 H25 M45 42 L22 62 L45 82" stroke={C.primary} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ textAlign: 'center' }}><Trophy size={170} /><div style={{ fontSize: 64, fontWeight: 900, color: COL.C }}>C</div></div>
        </div>
      </div>
    </>
  );
};

const SongMap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const words: [string, number, number][] = [[L.words[0], 420, 330], [L.words[1], 560, 420], [L.words[2], 1100, 640], [L.words[3], 1280, 560]];
  const rec = ease(f, 6, 14) * (1 - ease(f, L1 - 6, 10));
  const hl = (start: number, id: 'A' | 'B' | 'C', label: string, dx: number, stopX = 0) => (
    <>
      <Svg>
        {f >= start + 6 && [0, 1].map((k) => {
          const [x, y] = SONGS[id];
          return <line key={k} x1={gx(G, x)} y1={gy(G, y)} x2={k ? gx(G, stopX) : gx(G, x)} y2={k ? gy(G, y) : gy(G, 0)} stroke={COL[id]} strokeWidth={4} strokeDasharray="10 10" opacity={ease(f, start + 6, 10) * (1 - ease(f, start + 100, 14))} />;
        })}
      </Svg>
      <Tag x={gx(G, SONGS[id][0]) + dx} y={gy(G, SONGS[id][1])} start={start + 12} color={COL[id]} size={56}>{label}</Tag>
    </>
  );
  return (
    <Dark scene={scene}>
      <Win from={0} to={L1 + 8}>
        <div style={{ position: 'absolute', inset: 0, opacity: rec }}>
          {words.map(([w, x, y]) => (
            <Fragment key={w}>
              <div style={{ position: 'absolute', left: x - 24, top: y - 24, width: 48, height: 48, borderRadius: 24, background: '#9fb0ff', boxShadow: '0 0 24px #9fb0ff' }} />
              <div style={{ position: 'absolute', left: x + 36, top: y - 22, fontSize: 52, fontWeight: 800, color: '#c9d2ff' }}>{w}</div>
            </Fragment>
          ))}
          <div style={{ position: 'absolute', left: 340, top: 270, width: 360, height: 220, borderRadius: 110, border: `5px solid ${AI.glow}`, boxShadow: `0 0 26px ${AI.glow}`, opacity: ease(f, 40, 14) }} />
          <Label x={520} y={520} start={46} size={64} color={AI.glow} glow>{L.closeSim}</Label>
        </div>
      </Win>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, L1, 16) }}>
        <Svg>
          <MapFrame g={G} xs={L2} ys={L3} litX={L2} litY={L3} />
          <SongDot id="A" start={L4} fall heart />
          <SongDot id="B" start={L5} fall />
          <SongDot id="C" start={at(scene, 5, 0.55)} fall />
        </Svg>
      </div>
      <Win from={L1 + 6} to={L2}>
        <div style={{ position: 'absolute', left: 1000, top: 260 }}>
          <svg width={220} height={140} viewBox="0 0 220 140"><rect x={10} y={40} width={200} height={64} rx={10} fill="none" stroke={AI.amber} strokeWidth={8} />{range(11).map((i) => <path key={i} d={`M${20 + i * 18} 40 v${i % 5 === 0 ? 34 : 20}`} stroke={AI.amber} strokeWidth={5} />)}</svg>
        </div>
        <Label x={1260} y={250} start={L1 + 14} size={150} color={AI.amber} glow center={false}>?</Label>
        <Label x={1000} y={450} start={L1 + 20} size={72} color="#fff" center={false}>{L.measure[0]}</Label>
        <Label x={1000} y={540} start={L1 + 20} size={72} color="#fff" center={false}>{L.measure[1]}</Label>
      </Win>
      <Win from={L2 + 4} to={L3 + 40}>
        <Tag x={1180} y={300} start={L2 + 14} color={AI.amber} size={64}>0 = {L.calm}</Tag>
        <Tag x={1180} y={430} start={at(scene, 2, 0.5)} color={AI.amber} size={64}>10 = {L.energetic}</Tag>
      </Win>
      <Win from={L3 + 4} to={L4 + 20}>
        <Tag x={1180} y={300} start={L3 + 14} color={AI.amber} size={64}>0 = {L.sad}</Tag>
        <Tag x={1180} y={430} start={at(scene, 3, 0.5)} color={AI.amber} size={64}>10 = {L.happy}</Tag>
      </Win>
      {hl(L4, 'A', '(2, 3)', 140)}
      {hl(L5, 'B', '(5, 7)', 140)}
      {hl(at(scene, 5, 0.55), 'C', '(8, 3)', 140, 5.8)}
      <Win from={L6}>
        <Pill x={1000} y={300} start={L6 + 6} color="#4b3fb5" size={60}>{L.tiny}</Pill>
        <Pill x={1000} y={440} start={at(scene, 6, 0.5)} color={C.primary} size={60}><NoteSvg size={52} /> {L.playsClosest}</Pill>
      </Win>
    </Dark>
  );
};

const AllDots: React.FC<{ start?: number; only?: ('A' | 'B' | 'C')[] }> = ({ start = 0, only = ['A', 'B', 'C'] }) => (
  <>{only.map((id) => <SongDot key={id} id={id} start={start} heart={id === 'A'} />)}</>
);

const Walking: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const streets = ease(f, 8, 20);
  const s0 = L1 + 22;
  const stepN = Math.min(6, Math.max(0, Math.floor((f - s0) / 17) + (f >= s0 ? 1 : 0)));
  const p = f < s0 ? 0 : Math.min(1, (f - s0) / (6 * 17));
  const walkerP = f < s0 ? 0 : stepN >= 6 && f >= s0 + 6 * 17 - 4 ? 1 : (Math.max(0, stepN - 1) + ease(f, s0 + (stepN - 1) * 17, 10)) / 6;
  return (
    <Dark scene={scene}>
      <Svg>
        <MapFrame g={G} streets={streets} />
        <Route pts={ROW} p={p} color={AI.amber} dash w={12} />
        <AllDots />
        {f >= 8 && <Walker pts={ROW} p={walkerP} />}
      </Svg>
      <Label x={1000} y={150} start={at(scene, 0, 0.55)} size={60} color="#c9d2ff" center={false} weight={800}>{L.walk}：A → C</Label>
      {f >= s0 && f < L2 && <Label x={1000} y={300} start={s0} size={96} color={AI.amber} glow center={false}>{L.step}{Math.max(1, stepN)}{L.stepEnd}</Label>}
      <Label x={1000} y={450} start={at(scene, 1, 0.6)} size={84} center={false}>8 − 2 = <span style={{ color: AI.amber }}>6</span></Label>
      <Label x={1000} y={580} start={L2 + 10} size={84} center={false}>{ZH ? '向上' : 'up'}: 3 − 3 = <span style={{ color: AI.glow }}>0</span></Label>
      <Label x={1000} y={710} start={L3 + 6} size={96} center={false} glow color="#fff">6 + 0 = <span style={{ color: AI.amber }}>6</span></Label>
      <Tag x={gx(G, 5)} y={gy(G, 3) - 80} start={L3 + 40} color={AI.amber} size={60}>{L.walk} 6</Tag>
    </Dark>
  );
};

const MapCard: React.FC<{ children: React.ReactNode; start?: number }> = ({ children, start = 0 }) => (
  <DarkCard x={30} y={96} w={900} h={756} start={start}>
    <Svg style={{ left: -30, top: -96 }}>{children}</Svg>
  </DarkCard>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <MapCard>
      <MapFrame g={G} />
      <SongDot id="A" heart />
      <SongDot id="B" />
    </MapCard>
    <Label x={1380} y={150} start={4} size={76} color={C.ink}>{L.tryWalk[0]}</Label>
    <Label x={1380} y={245} start={8} size={76} color={C.ink}>{L.tryWalk[1]}</Label>
    <Countdown scene={scene} seconds={5} x={1380} y={680} tick={TICK} label={ZH ? <span style={{ fontFamily: 'inherit' }}>暂停，试一试！</span> : undefined} />
  </>
);

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const mid: Pt[] = [[2, 3], [5, 3]];
  const s1 = 14, s2 = L1 + 10;
  const p1 = ease(f, s1, 30), p2 = ease(f, s2, 36);
  const walkP = f < L1 ? 3 * p1 / 7 : (3 + 4 * p2) / 7;
  const win = at(scene, 2, 0.78);
  return (
    <Dark scene={scene}>
      <Svg>
        <MapFrame g={G} streets={0.5} />
        <Route pts={STAIR} p={f < L1 ? (3 * p1) / 7 : (3 + 4 * p2) / 7} color={AI.amber} dash w={12} />
        <AllDots />
        <Walker pts={STAIR} p={walkP} />
        {void mid}
      </Svg>
      <Label x={1000} y={170} start={s1 + 20} size={84} center={false}>5 − 2 = <span style={{ color: AI.amber }}>3</span></Label>
      <Label x={1000} y={310} start={s2 + 14} size={84} center={false}>7 − 3 = <span style={{ color: AI.glow }}>4</span></Label>
      <Label x={1000} y={470} start={L2 + 6} size={96} center={false} glow>3 + 4 = <span style={{ color: AI.amber }}>7</span></Label>
      <Tag x={gx(G, 7.0)} y={gy(G, 5.2)} start={L2 + 20} color={AI.amber} size={60}>{L.walk} 7</Tag>
      {f >= win && <div style={{ position: 'absolute', left: gx(G, 8) + 46, top: gy(G, 3) - 120, transform: `scale(${pop(f, win)})` }}><Trophy size={96} /></div>}
      <Tag x={1000 + 330} y={660} start={win + 6} color={AI.glow} size={60}>{L.walk}：C 6 · B 7</Tag>
      <Chime start={win} />
    </Dark>
  );
};

const Straight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const bird = ease(f, 6, at(scene, 0, 0.9));
  const bx = gx(G, 2) + (gx(G, 8) - gx(G, 2)) * bird * 0.6, by = gy(G, 3) - 60 * Math.sin(bird * Math.PI) - 40;
  const tri = ease(f, L3 + 24, 20);
  return (
    <Dark scene={scene}>
      <Svg>
        <MapFrame g={G} />
        <Route pts={STAIR} color={AI.amber} dash w={10} op={f >= L2 ? 0.55 : 0.85} />
        {f >= L3 + 20 && <polygon points={`${gx(G, 2)},${gy(G, 3)} ${gx(G, 5)},${gy(G, 3)} ${gx(G, 5)},${gy(G, 7)}`} fill={`rgba(111,168,255,${0.22 * tri})`} />}
        <Route pts={ROW} p={ease(f, L1 + 6, 24)} color={COL.C} w={14} ruler />
        <Route pts={[SONGS.A, SONGS.B]} p={ease(f, L2 + 8, 30)} color={COL.B} w={14} ruler />
        <AllDots />
        {f >= L3 + 4 && <path d={`M${gx(G, 5) - 30} ${gy(G, 3)} v-30 h30`} fill="none" stroke="#fff" strokeWidth={6} opacity={ease(f, L3 + 4, 8)} />}
        {f < L1 && f > 6 && (
          <g transform={`translate(${bx} ${by})`} opacity={0.95}>
            <path d="M-34 6 C-18 -26 -6 -26 0 0 C6 -26 18 -26 34 6 C16 -6 6 -4 0 10 C-6 -4 -16 -6 -34 6 Z" fill="#fff" style={{ filter: 'drop-shadow(0 0 8px #fff)' }} />
          </g>
        )}
      </Svg>
      <Tag x={gx(G, 5)} y={gy(G, 3) + 66} start={L1 + 30} end={L3 + 6} color={COL.C} size={60}>{L.straight} 6</Tag>
      <Tag x={gx(G, 6.7)} y={gy(G, 5.6)} start={L2 + 34} end={L3 + 6} color={COL.B} size={72}>{'< 7'}</Tag>
      <Label x={1000} y={260} start={L3 + 14} size={84} color="#fff" glow center={false}>{L.rightTri}</Label>
      <Label x={gx(G, 3.5)} y={gy(G, 3) + 14} start={L3 + 40} size={60} color="#fff" glow>3</Label>
      <Label x={gx(G, 5) + 42} y={gy(G, 5) - 32} start={L3 + 56} size={60} color="#fff" glow>4</Label>
    </Dark>
  );
};

// ---------- squares on the sides (light card) ----------
const SU = 70, SOX = 410, SOY = 600;
const ssx = (x: number) => SOX + SU * x, ssy = (y: number) => SOY - SU * y;
const growSq = (poly: Pt[], i: number, k: number): Pt[] => {
  const o = poly.map((p) => [...p] as Pt);
  const a = poly[i], b = poly[(i + 1) % 4];
  const c = poly[(i + 2) % 4], d = poly[(i + 3) % 4];
  o[(i + 2) % 4] = [b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k];
  o[(i + 3) % 4] = [a[0] + (d[0] - a[0]) * k, a[1] + (d[1] - a[1]) * k];
  return o;
};
const Tile: React.FC<{ x: number; y: number; rot?: number; fill: string; o?: number; s?: number; u?: number }> = ({ x, y, rot = 0, fill, o = 1, s = 1, u = SU }) => (
  <rect x={-u * 0.46} y={-u * 0.46} width={u * 0.92} height={u * 0.92} rx={6} fill={fill} opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />
);

const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const GREEN = '#2fbf71', BLUE = '#4d8dff', AMB = '#f5b301';
  const outline = (poly: Pt[], i: number, start: number, color: string, fill: number) => {
    const k = ease(f, start, 26);
    if (k <= 0) return null;
    return <polygon points={growSq(poly, i, k).map(([x, y]) => `${ssx(x)},${ssy(y)}`).join(' ')} fill={color} fillOpacity={fill} stroke={color} strokeWidth={6} strokeLinejoin="round" />;
  };
  const sl = (k: number) => 34 + k * 2;
  const flight = (k: number) => ease(f, L3 + 14 + k * 2, 42);
  const tiles: React.ReactNode[] = [];
  range(25).forEach((k) => {
    const i = k % 5, j = Math.floor(k / 5);
    const green = k < 9;
    const idx = green ? k : k - 9;
    const src: Pt = green ? acrossC(Math.floor(idx / 3), idx % 3) : upC(Math.floor(idx / 4), idx % 4);
    const dst = slotC(i, j);
    const appear = green ? ease(f, L1 + 10 + idx * 4, 8) : ease(f, L2 + 10 + idx * 3, 8);
    const e = flight(k);
    const x = ssx(src[0] + (dst[0] - src[0]) * e), y = ssy(src[1] + (dst[1] - src[1]) * e);
    const arc = Math.sin(e * Math.PI) * 40;
    tiles.push(<Tile key={k} x={x} y={y - arc} rot={THETA * e} fill={green ? GREEN : BLUE} o={appear} s={0.65 + 0.35 * appear} />);
  });
  void sl;
  const done = ease(f, L3 + 14 + 24 * 2 + 40, 10);
  const rowStyle = { color: C.ink };
  return (
    <>
      <Svg>
        {outline(SQ_ACROSS, 0, at(scene, 0, 0.3), GREEN, f >= L1 ? 0.12 : 0.04)}
        {outline(SQ_UP, 3, at(scene, 0, 0.5), BLUE, f >= L2 ? 0.12 : 0.04)}
        {outline(SQ_SLANT, 0, at(scene, 0, 0.7), AMB, 0.05 + 0.1 * done)}
        <polygon points={[TRI.P, TRI.Q, TRI.R].map(([x, y]) => `${ssx(x)},${ssy(y)}`).join(' ')} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M${ssx(3) - 24} ${ssy(0)} v-24 h24`} fill="none" stroke={C.ink} strokeWidth={5} />
        {tiles}
      </Svg>
      <Label x={ssx(1.5)} y={ssy(0.62)} start={4} size={60} color={C.ink}>3</Label>
      <Label x={ssx(2.62)} y={ssy(2.45)} start={8} size={60} color={C.ink}>4</Label>
      <Tag x={ssx(0.95)} y={ssy(2.45)} start={at(scene, 4, 0.7)} color={AMB} size={60} light>5</Tag>
      <Win to={L5}>
        <Label x={1000} y={170} start={L1 + 30} size={92} center={false} color={GREEN}>3 × 3 = 9</Label>
        <Label x={1000} y={300} start={L2 + 30} size={92} center={false} color={BLUE}>4 × 4 = 16</Label>
        <Label x={1000} y={430} start={at(scene, 3, 0.68)} size={92} center={false} {...rowStyle}>9 + 16 = <span style={{ color: AMB }}>25</span></Label>
        <Label x={1000} y={560} start={L4 + 6} size={72} center={false} color={C.muted}>{L.sideSide}</Label>
        <Label x={1000} y={680} start={at(scene, 4, 0.5)} size={92} center={false} color={C.ink}>5 × 5 = <span style={{ color: AMB }}>25</span></Label>
      </Win>
      <Win from={L5}>
        <Pill x={1000} y={150} start={L5 + 6} color={C.violet} size={64}>{L.pyth}</Pill>
        <Svg><polygon points="1180,500 1480,500 1480,290" fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, L5 + 14, 12)} /><path d="M1456 500 v-24 h24" stroke={C.ink} strokeWidth={5} fill="none" opacity={ease(f, L5 + 14, 12)} /></Svg>
        <Label x={1330} y={515} start={L5 + 16} size={60} color={C.ink}>a</Label>
        <Label x={1510} y={380} start={L5 + 20} size={60} color={C.ink} center={false}>b</Label>
        <Label x={1290} y={350} start={L5 + 24} size={60} color={C.ink}>c</Label>
        <Label x={1330} y={600} start={L5 + 30} size={56} color={C.muted} weight={800}>{L.everyRT}</Label>
        <Label x={1330} y={680} start={L5 + 40} size={92} color={C.ink}>a² + b² = c²</Label>
      </Win>
      <Chime start={at(scene, 3, 0.9)} />
    </>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const jumpAt = at(scene, 1, 0.78);
  const j = ease(f, jumpAt, 22);
  const tx = gx(G, 8) + 46 + (gx(G, 5) + 46 - gx(G, 8) - 46) * j, ty = gy(G, 3) - 120 + (gy(G, 7) - 120 - gy(G, 3) + 120) * j - Math.sin(j * Math.PI) * 90;
  const row = (y: number, start: number, lab: string, a: string, b: string, hi: 'a' | 'b') => (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 800, height: 110, borderRadius: 28, background: 'rgba(8,10,44,0.85)', border: '3px solid rgba(150,170,255,0.4)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', fontSize: 58, fontWeight: 900, ...fadeUp(f, start) }}>
      <span style={{ color: '#c9d2ff', width: 250 }}>{lab}：</span>
      <span style={{ color: hi === 'a' ? AI.glow : '#8c93c8', background: hi === 'a' ? 'rgba(125,249,198,0.18)' : undefined, borderRadius: 16, padding: '0 14px' }}>{a}</span>
      <span style={{ color: '#8c93c8' }}>·</span>
      <span style={{ color: hi === 'b' ? AI.glow : '#8c93c8', background: hi === 'b' ? 'rgba(125,249,198,0.18)' : undefined, borderRadius: 16, padding: '0 14px' }}>{b}</span>
    </div>
  );
  return (
    <Dark scene={scene}>
      <Svg>
        <MapFrame g={G} />
        {f >= L2 && <Route pts={STAIR} p={ease(f, L2 + 4, 24)} color={AI.amber} dash w={11} />}
        {f >= L2 && <Route pts={[SONGS.A, SONGS.B]} p={ease(f, L2 + 24, 24)} color={COL.B} w={13} ruler />}
        <AllDots />
      </Svg>
      {row(160, 6, L.walk, 'C 6', 'B 7', 'a')}
      {f >= L1 + 20 && row(300, L1 + 20, L.straight, 'B 5', 'C 6', 'a')}
      <div style={{ position: 'absolute', left: tx, top: ty, transform: f >= at(scene, 0, 0.3) ? undefined : 'scale(0)', opacity: ease(f, at(scene, 0, 0.3), 8) }}><Trophy size={100} /></div>
      <Tag x={gx(G, 6.0)} y={gy(G, 5.0)} start={L2 + 30} color={AI.amber} size={64}>7</Tag>
      <Tag x={gx(G, 2.9)} y={gy(G, 6.1)} start={L2 + 50} color={COL.B} size={64}>5</Tag>
      <Pill x={1000} y={520} start={L3 + 6} color="#4b3fb5" size={54} wide>{L.engineer}</Pill>
    </Dark>
  );
};

// ---------- try2 / try2-answer (light, on a plain grid card, no coordinates) ----------
const TCELL = 62, TX0 = 190, TY0 = 150;
const tgx = (c: number) => TX0 + c * TCELL, tgy = (r: number) => TY0 + r * TCELL;
const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P1: Pt = [tgx(1), tgy(9)], P2: Pt = [tgx(7), tgy(1)], Q: Pt = [tgx(7), tgy(9)];
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 100, width: 700, height: 740, borderRadius: 36, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.12)', ...fadeUp(f, 0) }} />
      <Svg>
        {range(9).map((c) => <line key={`c${c}`} x1={tgx(c)} y1={tgy(0)} x2={tgx(c)} y2={tgy(10)} stroke="#e3e6ee" strokeWidth={2} />)}
        {range(11).map((r) => <line key={`r${r}`} x1={tgx(0)} y1={tgy(r)} x2={tgx(8)} y2={tgy(r)} stroke="#e3e6ee" strokeWidth={2} />)}
        <polygon points={`${P1} ${Q} ${P2}`.replace(/,/g, ' ')} fill="rgba(77,141,255,0.10)" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, 8, 14)} />
        <path d={`M${Q[0] - 24} ${Q[1]} v-24 h24`} fill="none" stroke={C.ink} strokeWidth={5} />
        <circle cx={P1[0]} cy={P1[1]} r={26} fill={COL.A} stroke="#fff" strokeWidth={5} />
        <circle cx={P2[0]} cy={P2[1]} r={26} fill={COL.B} stroke="#fff" strokeWidth={5} />
        <g fill="#0b1030" fontSize={32} fontWeight={900} textAnchor="middle"><text x={P1[0]} y={P1[1] + 11}>♪</text><text x={P2[0]} y={P2[1] + 11}>♪</text></g>
      </Svg>
      <Label x={(P1[0] + Q[0]) / 2} y={P1[1] + 30} start={10} size={64} color={C.ink}>6</Label>
      <Label x={Q[0] + 40} y={(Q[1] + P2[1]) / 2 - 34} start={16} size={64} color={C.ink} center={false}>8</Label>
      <Label x={1380} y={150} start={4} size={80} color={C.ink}>{L.tryStraight}</Label>
      <Pill x={1380} y={290} center start={at(scene, 0, 0.55)} color={C.primary} size={60}>{L.hintSquares}</Pill>
      <Countdown scene={scene} seconds={5} x={1380} y={640} tick={TICK} label={ZH ? <span style={{ fontFamily: 'inherit' }}>暂停，试一试！</span> : undefined} />
    </>
  );
};

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const u = 36, ox = 388, oy = 604;
  const X = (x: number) => ox + u * x, Y = (y: number) => oy - u * y;
  const A: Pt[] = [[0, 0], [6, 0], [6, -6], [0, -6]];
  const U: Pt[] = [[6, 0], [14, 0], [14, 8], [6, 8]];
  const S: Pt[] = [[0, 0], [6, 8], [-2, 14], [-8, 6]];
  const poly = (p: Pt[], color: string, fill: number, k: number) => <polygon points={p.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} fill={color} fillOpacity={fill * k} stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={Math.min(1, k * 2)} />;
  const g = (p: Pt[], i: number, k: number) => growSq(p, i, k);
  const k1 = ease(f, 6, 22), k2 = ease(f, at(scene, 0, 0.45), 22), k3 = ease(f, L1 + 6, 30);
  const stair = ease(f, L3 + 8, 30);
  return (
    <>
      <Svg>
        {poly(g(A, 0, k1), '#2fbf71', 0.18, k1)}
        {poly(g(U, 3, k2), '#4d8dff', 0.18, k2)}
        {f >= L1 && poly(g(S, 0, k3), '#f5b301', 0.22, k3)}
        <polygon points={`${X(0)},${Y(0)} ${X(6)},${Y(0)} ${X(6)},${Y(8)}`} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M${X(6) - 22} ${Y(0)} v-22 h22`} fill="none" stroke={C.ink} strokeWidth={5} />
        {f >= L3 && <polyline points={`${X(0)},${Y(0)} ${X(6)},${Y(0)} ${X(6)},${Y(8) + (1 - stair) * 8 * u}`} fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="26 16" opacity={0.9} />}
      </Svg>
      <Label x={X(3)} y={Y(-3) - 36} start={8} size={64} color="#1f8f55">36</Label>
      <Label x={X(10)} y={Y(4) - 36} start={at(scene, 0, 0.5)} size={64} color="#2b6fe0">64</Label>
      <Label x={X(-1)} y={Y(7) - 36} start={L1 + 30} size={80} color="#b98400">100</Label>
      <Label x={X(3)} y={Y(0) - 70} start={10} size={50} color={C.ink}>6</Label>
      <Label x={X(6) + 14} y={Y(4) - 30} start={14} size={50} color={C.ink} center={false}>8</Label>
      <Win to={L3}>
        <Label x={1000} y={170} start={at(scene, 0, 0.1)} size={88} center={false} color="#1f8f55">6 × 6 = 36</Label>
        <Label x={1000} y={300} start={at(scene, 0, 0.5)} size={88} center={false} color="#2b6fe0">8 × 8 = 64</Label>
        <Label x={1000} y={450} start={L1 + 10} size={92} center={false} color={C.ink}>36 + 64 = <span style={{ color: '#b98400' }}>100</span></Label>
        <Label x={1000} y={600} start={L2 + 6} size={92} center={false} color={C.ink}>10 × 10 = <span style={{ color: '#b98400' }}>100</span></Label>
      </Win>
      <Tag x={X(4.1)} y={Y(3.0)} start={L2 + 40} color="#b98400" size={56} light>10</Tag>
      <Win from={L3}>
        <Label x={1000} y={300} start={L3 + 14} size={96} center={false} color={C.ink}>6 + 8 = <span style={{ color: RED }}>14</span></Label>
        <Pill x={1000} y={450} start={L3 + 30} color={RED} size={60}>✗ {L.notWalk}</Pill>
      </Win>
      <Chime start={L2 + 30} />
    </>
  );
};

// ---------- scale: the flat map becomes a box ----------
const ScaleScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const t = ease(f, L1 + 12, 50);
  const U = 62 - 8 * t, ox = 190 + 10 * t, oy = 750 + 45 * t, dx = 22 * t, dy = -14 * t;
  const P = (x: number, y: number, z: number): Pt => [ox + x * U + z * dx, oy - y * U + z * dy];
  const s = (p: Pt) => `${p[0]},${p[1]}`;
  const boxO = 1 - ease(f, L5, 20);
  const rise = ease(f, L1 + 40, 30);
  const heights = { A: 3, B: 8, C: 5 };
  const fadeABC = 1 - ease(f, L2 - 4, 12);
  const dot = (id: 'A' | 'B' | 'C') => {
    const [x, y] = SONGS[id];
    const z = heights[id] * rise;
    const [px, py] = P(x, y, z);
    const col = COL[id];
    const base = P(x, y, 0);
    return (
      <g key={id} opacity={fadeABC}>
        <line x1={base[0]} y1={base[1]} x2={px} y2={py} stroke={col} strokeWidth={4} strokeDasharray="6 8" opacity={0.7} />
        <g transform={`translate(${px} ${py})`} style={{ filter: `drop-shadow(0 0 14px ${col})` }}><circle r={26} fill={col} /><text textAnchor="middle" y={13} fontSize={36} fontWeight={900} fill={AI.bg0}>{id}</text></g>
      </g>
    );
  };
  const p3: [number, number, number] = [1, 2, 3], q3: [number, number, number] = [3, 5, 9];
  const pq = ease(f, L2, 14);
  const edgeLit = (a: [number, number, number], b: [number, number, number], start: number, color: string, w = 9) => {
    const k = ease(f, start, 18);
    const e: Pt = P(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
    const st = P(...a);
    return <line x1={st[0]} y1={st[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />;
  };
  const corner = [p3, q3];
  const boxEdges: Pt[][] = [];
  const xs = [p3[0], q3[0]], ys = [p3[1], q3[1]], zs = [p3[2], q3[2]];
  xs.forEach((x) => ys.forEach((y) => boxEdges.push([P(x, y, zs[0]), P(x, y, zs[1])])));
  xs.forEach((x) => zs.forEach((z) => boxEdges.push([P(x, ys[0], z), P(x, ys[1], z)])));
  ys.forEach((y) => zs.forEach((z) => boxEdges.push([P(xs[0], y, z), P(xs[1], y, z)])));
  void corner;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const strips = ease(f, L5 + 4, 24) * (1 - ease(f, L7, 16));
  const rnd = mulberry32(7);
  const bars = range(2).map(() => range(40).map(() => 0.25 + 0.75 * rnd()));
  const scan = interpolate(f, [L6 + 10, L6 + 10 + 150], [0, 40], clamp);
  const frame = (p: Pt) => P(...([p[0], p[1], 0] as [number, number, number]));
  void frame;
  const pA = P(...p3), pB = P(...q3);
  return (
    <Dark scene={scene}>
      <Svg>
        <g opacity={boxO}>
          <MapFrame g={{ mx: ox, my: oy - 10 * U, cs: U }} bare panel={false} />
          <rect x={ox - 14} y={oy - 10 * U - 14} width={10 * U + 28} height={10 * U + 28} rx={26} fill="none" stroke="rgba(140,160,255,0.35)" strokeWidth={2} opacity={1 - t} />
          {t > 0.02 && (
            <g opacity={t} stroke="rgba(170,190,255,0.85)" strokeWidth={3} fill="none">
              <polygon points={[P(0, 0, 10), P(10, 0, 10), P(10, 10, 10), P(0, 10, 10)].map(s).join(' ')} />
              {[[0, 0], [10, 0], [10, 10], [0, 10]].map(([x, y], i) => <line key={i} x1={P(x, y, 0)[0]} y1={P(x, y, 0)[1]} x2={P(x, y, 10)[0]} y2={P(x, y, 10)[1]} />)}
              {range(11).map((i) => <line key={i} x1={P(i, 0, 0)[0]} y1={P(i, 0, 0)[1]} x2={P(i, 0, 10)[0]} y2={P(i, 0, 10)[1]} opacity={0.4} />)}
            </g>
          )}
          {f >= L1 + 20 && (
            <g opacity={ease(f, L1 + 24, 14) * fadeABC}>
              <line x1={P(10, 0, 0)[0]} y1={P(10, 0, 0)[1]} x2={P(10, 0, 10)[0]} y2={P(10, 0, 10)[1]} stroke={AI.amber} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
            </g>
          )}
          {(['A', 'B', 'C'] as const).map(dot)}
          {f >= L2 && (
            <g opacity={pq}>
              {boxEdges.map((e, i) => <line key={i} x1={e[0][0]} y1={e[0][1]} x2={e[1][0]} y2={e[1][1]} stroke="#fff" strokeWidth={3} strokeDasharray="9 8" opacity={0.7} />)}
              {edgeLit(p3, [3, 2, 3], L2 + 24, AI.amber)}
              {edgeLit([3, 2, 3], [3, 5, 3], at(scene, 2, 0.5) + 6, AI.glow)}
              {edgeLit([3, 5, 3], q3, at(scene, 2, 0.7) + 6, COL.C)}
              {f >= L4 + 20 && <line x1={pA[0]} y1={pA[1]} x2={pB[0]} y2={pB[1]} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={ease(f, L4 + 20, 18)} style={{ filter: 'drop-shadow(0 0 10px #fff)' }} />}
              <g style={{ filter: `drop-shadow(0 0 14px ${COL.B})` }}>
                <circle cx={pA[0]} cy={pA[1]} r={24} fill="#d6dcff" /><circle cx={pB[0]} cy={pB[1]} r={24} fill={COL.B} />
              </g>
            </g>
          )}
        </g>
        {/* long strips: a song as many numbers */}
        <g opacity={strips}>
          {range(2).map((r) => (
            <g key={r} transform={`translate(0 ${r ? 430 : 230})`}>
              <rect x={170} y={-14} width={1580} height={188} rx={28} fill="rgba(6,9,36,0.7)" stroke={r ? COL.B : AI.glow} strokeWidth={4} />
              {bars[r].map((v, i) => (
                <rect key={i} x={196 + i * 38.5} y={160 - v * 130} width={30} height={v * 130} rx={7} fill={r ? COL.B : AI.glow} opacity={0.5 + 0.5 * v} style={{ filter: `drop-shadow(0 0 6px ${r ? COL.B : AI.glow})` }} />
              ))}
              {f >= L6 + 10 && range(40).map((i) => i < scan && <rect key={`t${i}`} x={196 + i * 38.5} y={196} width={30} height={0} />)}
            </g>
          ))}
          {f >= L6 + 10 && (
            <>
              <rect x={190 + Math.min(39, scan) * 38.5} y={212} width={42} height={402} rx={14} fill="none" stroke={AI.amber} strokeWidth={5} style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
              {range(40).map((i) => i + 1 <= scan && <rect key={i} x={199 + i * 38.5} y={640} width={24} height={14} rx={5} fill={AI.amber} />)}
            </>
          )}
        </g>
        {/* L7: three rulers, one lit */}
        {f >= L7 - 2 && range(3).map((i) => {
          const lit = i === 0;
          const k = ease(f, L7 + i * 8, 14);
          return (
            <g key={i} transform={`translate(${480 + i * 480} 360)`} opacity={k * (lit ? 1 : 0.4)} style={{ filter: lit ? `drop-shadow(0 0 14px ${AI.glow})` : undefined }}>
              <rect x={-150} y={-40} width={300} height={90} rx={14} fill="none" stroke={lit ? AI.glow : '#8c93c8'} strokeWidth={8} />
              {range(11).map((j) => <path key={j} d={`M${-130 + j * 26} -40 v${j % 5 === 0 ? 44 : 26}`} stroke={lit ? AI.glow : '#8c93c8'} strokeWidth={5} />)}
              {!lit && <text y={150} textAnchor="middle" fontSize={120} fontWeight={900} fill="#8c93c8">?</text>}
            </g>
          );
        })}
      </Svg>
      <Tag x={1080} y={300} start={at(scene, 0, 0.55)} end={L1 + 14} color={AI.amber} size={72}>{L.howLoud}</Tag>
      <Tag x={P(10, 0, 5)[0] + 130} y={P(10, 0, 5)[1] - 10} start={L1 + 30} end={L2} color={AI.amber} size={52}>{L.howLoud}</Tag>
      <Win from={L2} to={L5}>
        <Tag x={mid(P(1, 2, 3), P(3, 2, 3))[0]} y={mid(P(1, 2, 3), P(3, 2, 3))[1] + 44} start={L2 + 36} color={AI.amber} size={56}>2</Tag>
        <Tag x={mid(P(3, 2, 3), P(3, 5, 3))[0] + 90} y={mid(P(3, 2, 3), P(3, 5, 3))[1]} start={at(scene, 2, 0.5) + 14} color={AI.glow} size={56}>3</Tag>
        <Tag x={mid(P(3, 5, 3), P(3, 5, 9))[0] + 100} y={mid(P(3, 5, 3), P(3, 5, 9))[1]} start={at(scene, 2, 0.7) + 14} color={COL.C} size={56}>6</Tag>
        <Label x={1000} y={120} start={L3 + 4} size={80} center={false}>2 × 2 = <span style={{ color: AI.amber }}>4</span></Label>
        <Label x={1000} y={220} start={at(scene, 3, 0.2)} size={80} center={false}>3 × 3 = <span style={{ color: AI.glow }}>9</span></Label>
        <Label x={1000} y={320} start={at(scene, 3, 0.38)} size={80} center={false}>6 × 6 = <span style={{ color: COL.C }}>36</span></Label>
        <Label x={1000} y={440} start={at(scene, 3, 0.62)} size={88} center={false} glow>4 + 9 + 36 = <span style={{ color: AI.amber }}>49</span></Label>
        <Label x={1000} y={550} start={at(scene, 4, 0.1)} size={88} center={false} glow>7 × 7 = <span style={{ color: AI.amber }}>49</span></Label>
        <Tag x={P(2, 3.5, 6)[0] - 110} y={P(2, 3.5, 6)[1] - 60} start={L4 + 40} color="#fff" size={72}>7</Tag>
        <Pill x={1000} y={680} start={at(scene, 4, 0.6)} color="#4b3fb5" size={52}>{L.sameTrick}</Pill>
      </Win>
      <Label x={960} y={90} start={L5 + 12} end={L6 + 20} size={96} color={AI.glow} glow>{L.many}</Label>
      <Label x={960} y={690} start={L6 + 24} end={L7} size={84} color={AI.amber} glow>{L.sqAdd}</Label>
      <Label x={480} y={560} start={L7 + 20} size={60} color={AI.glow} glow>{L.sqAndAdd}</Label>
      <Chime start={L1 + 40} />
    </Dark>
  );
};

const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const near: Pt[] = [[1.5, 3.4], [2.5, 2.6], [2.3, 3.7], [1.4, 2.4], [2.8, 3.3], [1.9, 2.1]];
  const spin = f * 3;
  const far: Pt = [8, 8];
  const fly = ease(f, L2 + 40, 36);
  const slotX = (i: number) => 960 + i * 220, slotY = 560;
  const chip = (i: number, color: string, label: React.ReactNode, o: number) => (
    <div key={i} style={{ position: 'absolute', left: slotX(i), top: slotY, width: 200, height: 100, borderRadius: 26, background: color, color: AI.bg0, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: o, boxShadow: `0 0 20px ${color}88` }}>{label}</div>
  );
  const fx = gx(G, far[0]) + (slotX(3) + 100 - gx(G, far[0])) * fly, fy = gy(G, far[1]) + (slotY + 50 - gy(G, far[1])) * fly;
  return (
    <Dark scene={scene}>
      <Svg>
        <MapFrame g={G} />
        {near.map(([x, y], i) => <circle key={i} cx={gx(G, x)} cy={gy(G, y)} r={17} fill={AI.glow} opacity={0.55 * ease(f, 4 + i * 3, 8)} />)}
        <SongDot id="A" heart start={2} />
        <g transform={`translate(${gx(G, 2)} ${gy(G, 3)}) rotate(${spin})`} opacity={ease(f, at(scene, 0, 0.4), 12)}>
          <circle r={118} fill="none" stroke={AI.amber} strokeWidth={8} strokeDasharray="190 80" strokeLinecap="round" />
          <path d="M118 0 l-18 -22 m18 22 l24 -18" stroke={AI.amber} strokeWidth={8} strokeLinecap="round" fill="none" />
        </g>
        {f >= L2 && f < L2 + 40 + 36 && <circle cx={gx(G, far[0])} cy={gy(G, far[1])} r={30} fill={COL.C} style={{ filter: `drop-shadow(0 0 14px ${COL.C})` }} opacity={ease(f, L2, 10)} />}
        {f >= L2 + 40 && f < L2 + 80 && <circle cx={fx} cy={fy} r={30 - 10 * fly} fill={COL.C} />}
      </Svg>
      {range(3).map((i) => f >= L1 + 6 + i * 14 && chip(i, AI.glow, <><NoteSvg size={40} color={AI.bg0} />{L.same}</>, ease(f, L1 + 6 + i * 14, 8)))}
      {f >= L2 + 70 && chip(3, COL.C, <NoteSvg size={44} color={AI.bg0} />, pop(f, L2 + 70))}
      <Label x={slotX(3) - 40} y={700} start={L2 + 80} size={64} color={COL.C} glow>✨ {L.somethingNew}</Label>
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const chips = [
    { t: L.chips[0], color: C.primary, start: L1 + 4, w: 660, gx: 230, gy: 210, rx: 230, ry: 250 },
    { t: L.chips[1], color: C.violet, start: at(scene, 1, 0.55), w: 600, gx: 920, gy: 210, rx: 920, ry: 250 },
    { t: L.chips[2], color: C.blue, start: L2 + 4, w: 540, gx: 230, gy: 390, rx: 230, ry: 370 },
    { t: L.chips[3], color: C.amber, start: at(scene, 2, 0.55), w: 940, gx: 800, gy: 390, rx: 800, ry: 370 },
  ];
  const g = ease(f, L3, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, height: 640, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {chips.map((c, i) => {
        if (f < c.start) return null;
        const x = c.gx + (c.rx - c.gx) * g;
        const y = c.gy + (c.ry - c.gy) * g;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
            transform: `scale(${pop(f, c.start)})`, boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 1580, top: 200, opacity: ease(f, L3 + 10, 14), transform: `scale(${pop(f, L3 + 10)})` }}><NoteSvg size={190} color={C.violet} /></div>
      <div style={{ position: 'absolute', left: 230, top: 620, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{L.grade}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const sc = 0.78, tx = 650 - 176 * sc, ty = 150 - 116 * sc;
  return (
    <Dark scene={scene} out={false}>
      <Img src={PHOTO} style={{ position: 'absolute', left: 90, top: 150, width: 500, height: 500, objectFit: 'cover', borderRadius: 30, boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 40px ${AI.glow}33`, ...fadeUp(f, 4) }} />
      <div style={{ position: 'absolute', left: tx, top: ty, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: '0 0', opacity: ease(f, 8, 14) }}>
        <Svg>
          <MapFrame g={G} bare />
          <Route pts={STAIR} color={AI.amber} dash w={12} op={0.6} />
          <Route pts={[SONGS.A, SONGS.B]} color={COL.B} w={14} ruler />
          <SongDot id="A" heart />
          <SongDot id="B" />
        </Svg>
        <Tag x={gx(G, 2.9)} y={gy(G, 5.9)} start={14} color={COL.B} size={80}>5</Tag>
      </div>
      <div style={{ position: 'absolute', left: 1180, top: 230, width: 660, fontSize: 84, fontWeight: 900, lineHeight: 1.14, ...fadeUp(f, 12) }}>
        <Glow>{L.closeLine[0]}</Glow><br />{L.closeLine[1]}
      </div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text={L.keep} tagline={L.series} />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 722, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{L.next}</div>
      </div>
    </Dark>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  'song-map': SongMap,
  walking: Walking,
  try1: Try1,
  'try1-answer': Try1Answer,
  straight: Straight,
  squares: Squares,
  flip: Flip,
  try2: Try2,
  'try2-answer': Try2Answer,
  scale: ScaleScene,
  limit: Limit,
  'math-used': MathUsed,
  summary: Summary,
};

void FONT_FIX;
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={L.series} font={ZH_FONT} /> : null;
