import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-pyramid-noon-shadow';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = '#7b61ff'; // top edge
const GRN = '#0cc281'; // bottom edge
const INK = '#333333';
const SUN = '#f5b50a';
const SOFT = '0 6px 22px rgba(30,40,80,0.09)';
const HALO = '0 0 5px #fff, 0 0 5px #fff, 0 0 9px #fff, 0 0 9px #fff';
const wave = (f: number, s: number, e: number, r = 8) => ease(f, s, r) * (1 - ease(f, e, r));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ------------------------------------------------------------ geometry (side view pixels from verify.py)
type P2 = [number, number];
type View = { dx: number; dy: number; s: number };
const ID: View = { dx: 0, dy: 0, s: 1 };
const mp = (v: View, p: P2): P2 => [v.dx + v.s * p[0], v.dy + v.s * p[1]];
const TL: P2 = [388, 211], TR: P2 = [732, 151], BN: P2 = [640, 495], BF: P2 = [480, 365];
const GS: P2[] = [[388, 654], [640, 688], [732, 594], [480, 559]]; // true ground shadow, round the outline
const GROUND: P2[] = [[875, 666], [675, 506], [245, 582], [445, 742]];
const CB: P2[] = [[388, 460], [640, 495], [732, 400], [480, 365]]; // cube bottom face
const CT: P2[] = [[388, 211], [640, 245], [732, 151], [480, 116]]; // cube top face
const FACES4: P2[][] = [[TL, TR, BN], [TL, BN, BF], [TR, BN, BF], [TL, TR, BF]];
// view from above: 150 px per unit, centre (560, 470)
const aTL: P2 = [260, 470], aTR: P2 = [860, 470], aBN: P2 = [560, 770], aBF: P2 = [560, 170];
const pts = (a: P2[]) => a.map((p) => p.join(',')).join(' ');

// ------------------------------------------------------------ svg primitives
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <defs>
      <filter id="bl" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="16" /></filter>
    </defs>
    {children}
  </svg>
);
const G: React.FC<{ v?: View; op?: number; children: React.ReactNode }> = ({ v = ID, op = 1, children }) =>
  op <= 0 ? null : <g opacity={op} transform={`translate(${v.dx} ${v.dy}) scale(${v.s})`}>{children}</g>;
const Ln: React.FC<{ a: P2; b: P2; color?: string; w?: number; dash?: string; p?: number; op?: number }> = ({ a, b, color = INK, w = 8, dash, p = 1, op = 1 }) =>
  p <= 0 || op <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op} />;
const Poly: React.FC<{ p: P2[]; fill?: string; op?: number; stroke?: string; sw?: number; dash?: string }> = ({ p, fill = 'none', op = 1, stroke, sw = 0, dash }) =>
  op <= 0 ? null : <polygon points={pts(p)} fill={fill} opacity={op} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />;
const Dot: React.FC<{ p: P2; fill?: string; r?: number; s?: number }> = ({ p, fill = INK, r = 14, s = 1 }) =>
  s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * s} fill={fill} stroke="#fff" strokeWidth={3} />;
/** Right-angle mark at corner `p` between directions d1 and d2 (unit-ish vectors). */
const RA: React.FC<{ p: P2; d1: P2; d2: P2; size?: number; color?: string; op?: number }> = ({ p, d1, d2, size = 28, color = INK, op = 1 }) =>
  op <= 0 ? null : (
    <path d={`M ${p[0] + d1[0] * size} ${p[1] + d1[1] * size} L ${p[0] + (d1[0] + d2[0]) * size} ${p[1] + (d1[1] + d2[1]) * size} L ${p[0] + d2[0] * size} ${p[1] + d2[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />
  );
/** Equal-length tick mark across segment a-b. */
const TickM: React.FC<{ a: P2; b: P2; t?: number; color?: string; op?: number; n?: number }> = ({ a, b, t = 0.5, color = INK, op = 1, n = 1 }) => {
  if (op <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  const nx = -dy / L, ny = dx / L;
  return (
    <>
      {range(n).map((i) => {
        const k = t + (i - (n - 1) / 2) * (14 / L);
        const cx = a[0] + dx * k, cy = a[1] + dy * k;
        return <line key={i} x1={cx - nx * 14} y1={cy - ny * 14} x2={cx + nx * 14} y2={cy + ny * 14} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op} />;
      })}
    </>
  );
};

const Lab: React.FC<{ x: number; y: number; op?: number; size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, op = 1, size = 56, color = INK, style, children }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: op, whiteSpace: 'nowrap', textShadow: HALO, fontWeight: 900, lineHeight: 1, fontSize: size, color, ...style }}>{children}</div>
  );
const LT: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string }> = ({ x, y, tex, op = 1, size = 56, color = INK }) =>
  op <= 0 ? null : <Lab x={x} y={y} op={op} size={size} color={color}><Tex tex={tex} size={size} color={color} /></Lab>;

const Tag: React.FC<{ x: number; y: number; color: string; start: number; size?: number; op?: number; children: React.ReactNode }> = ({ x, y, color, start, size = 44, op = 1, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0 || op <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.08, s)})`, transformOrigin: '0 50%', boxShadow: SOFT, opacity: op }}>{children}</div>;
};

const Sfx: React.FC<{ src: string; frame: number; volume?: number }> = ({ src, frame, volume = 0.3 }) => (
  <Sequence from={Math.max(0, frame)} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);

const TRow: React.FC<{ x?: number; y: number; tex: string; size?: number; color?: string; start: number; op?: number }> = ({ x = 1020, y, tex, size = 56, color = C.ink, start, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string; op?: number; children?: React.ReactNode }> = ({ x, y, w, h, color = C.line, op = 1, children }) =>
  op <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${color}`, boxShadow: SOFT, opacity: op }}>{children}</div>;

const ChoiceChip: React.FC<{ x: number; y: number; letter: string; tex: string; start: number; color?: string; op?: number }> = ({ x, y, letter, tex, start, color, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0 || op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, background: color ?? C.card, color: color ? '#fff' : INK, borderRadius: 18, padding: '8px 24px', fontWeight: 800, boxShadow: SOFT, transform: `scale(${Math.min(1.06, s)})`, transformOrigin: '0 50%', opacity: op, whiteSpace: 'nowrap' }}>
      <span style={{ color: color ? '#fff' : C.muted, fontSize: 36 }}>{letter}</span>
      <Tex tex={tex} size={52} color={color ? '#fff' : INK} />
    </div>
  );
};

// ------------------------------------------------------------ figure pieces (original side-view coordinates)
const Sun: React.FC<{ x?: number; y?: number; op?: number }> = ({ x = 560, y = 62, op = 1 }) => (
  <g opacity={op}>
    {range(8).map((i) => {
      const a = (i * Math.PI) / 4;
      return <line key={i} x1={x + Math.cos(a) * 44} y1={y + Math.sin(a) * 44} x2={x + Math.cos(a) * 60} y2={y + Math.sin(a) * 60} stroke={SUN} strokeWidth={8} strokeLinecap="round" />;
    })}
    <circle cx={x} cy={y} r={32} fill={SUN} />
  </g>
);
const RAYX = [330, 445, 560, 675, 790];
const Rays: React.FC<{ off?: number; op?: number; y1?: number; y2?: number }> = ({ off = 0, op = 0.5, y1 = 120, y2 = 740 }) => (
  <g opacity={op}>
    {RAYX.map((x) => <line key={x} x1={x} y1={y1} x2={x} y2={y2} stroke={SUN} strokeWidth={5} strokeDasharray="16 14" strokeDashoffset={-off} strokeLinecap="round" />)}
  </g>
);
const Ground: React.FC<{ op?: number }> = ({ op = 1 }) => <Poly p={GROUND} fill="#e6e9f2" op={op} />;
/** Soft, edgeless patch: the shadow before we know its shape. */
const Blur: React.FC<{ op?: number; k?: number }> = ({ op = 1, k = 1 }) =>
  op <= 0 ? null : <ellipse cx={560} cy={624} rx={190 * k} ry={62 * k} fill="#333" opacity={0.26 * op} filter="url(#bl)" />;
const TrueShadow: React.FC<{ op?: number }> = ({ op = 1 }) => <Poly p={GS} fill="#333" op={0.6 * op} />;

const Solid: React.FC<{ top?: string; bot?: string; w?: number; shade?: number; pulse?: number[]; glowTop?: number; glowBot?: number; slantHl?: number[]; op?: number }> = ({
  top = INK, bot = INK, w = 8, shade = 0.16, pulse = [0, 0, 0, 0], glowTop = 0, glowBot = 0, slantHl = [0, 0, 0, 0], op = 1,
}) => {
  const SL: [P2, P2][] = [[TL, BN], [TL, BF], [TR, BN], [TR, BF]];
  return (
    <g opacity={op}>
      <Poly p={FACES4[0]} fill={PUR} op={shade} />
      <Poly p={FACES4[1]} fill={GRN} op={shade} />
      {pulse.map((q, i) => <Poly key={i} p={FACES4[i]} fill={SUN} op={q} />)}
      {glowTop > 0 && <Ln a={TL} b={TR} color={top} w={w + 22} op={0.28 * glowTop} />}
      {glowBot > 0 && <Ln a={BN} b={BF} color={bot} w={w + 22} op={0.28 * glowBot} />}
      {SL.map(([a, b], i) => (
        <g key={i}>
          {slantHl[i] > 0 && <Ln a={a} b={b} color={SUN} w={w + 20} op={0.4 * slantHl[i]} />}
          <Ln a={a} b={b} color={INK} w={w} dash={i === 3 ? '14 12' : undefined} op={i === 3 ? 0.7 : 1} />
        </g>
      ))}
      <Ln a={TL} b={TR} color={top} w={w} />
      <Ln a={BN} b={BF} color={bot} w={w} />
    </g>
  );
};

const Cube: React.FC<{ op?: number; color?: string; w?: number }> = ({ op = 1, color = '#9aa3b5', w = 6 }) => {
  const E = (a: P2, b: P2, hid = false, k: string | number = '') => <Ln key={`${a}-${b}-${k}`} a={a} b={b} color={color} w={w} dash={hid ? '12 11' : undefined} />;
  return (
    <g opacity={op}>
      {E(CT[0], CT[1])}{E(CT[1], CT[2])}{E(CT[2], CT[3])}{E(CT[3], CT[0])}
      {E(CB[0], CB[1])}{E(CB[1], CB[2])}{E(CB[2], CB[3], true)}{E(CB[3], CB[0], true)}
      {E(CT[0], CB[0])}{E(CT[1], CB[1])}{E(CT[2], CB[2])}{E(CT[3], CB[3], true)}
    </g>
  );
};

/** The four corner levels as a view from above. */
const AboveSquare: React.FC<{ fill?: number; outline?: number; color?: string; w?: number }> = ({ fill = 0, outline = 1, color = INK, w = 8 }) => (
  <>
    <Poly p={[aTL, aBF, aTR, aBN]} fill="#333" op={0.55 * fill} />
    <Poly p={[aTL, aBF, aTR, aBN]} stroke={color} sw={w} op={outline} />
  </>
);

const Eye: React.FC<{ x: number; y: number; op?: number }> = ({ x, y, op = 1 }) => (
  <g opacity={op} transform={`translate(${x} ${y})`}>
    <path d="M -54 0 Q 0 -52 54 0 Q 0 52 -54 0 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle r={20} fill="#3c83f6" />
    <circle r={8} fill={INK} />
  </g>
);

const Mini: React.FC<{ v: View; op?: number; shadow?: number; colored?: boolean; sun?: boolean; rays?: number; w?: number }> = ({ v, op = 1, shadow = 0, colored = true, sun = true, rays = 0, w = 8 }) => (
  <G v={v} op={op}>
    <Ground />
    {rays > 0 && <Rays op={0.5 * rays} />}
    {sun && <Sun />}
    <Blur op={1 - shadow} />
    <TrueShadow op={shadow} />
    <Solid top={colored ? PUR : INK} bot={colored ? GRN : INK} w={w} />
  </G>
);

// the six "4" labels of the side view: midpoint + offset
const EDGE4: { a: P2; b: P2; off: P2 }[] = [
  { a: TL, b: TR, off: [80, -52] },
  { a: BN, b: BF, off: [0, 46] },
  { a: TL, b: BN, off: [61, -3] },
  { a: TL, b: BF, off: [-48, -8] },
  { a: TR, b: BN, off: [48, 0] },
  { a: TR, b: BF, off: [4, -40] },
];
const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// ------------------------------------------------------------ 1 intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v: View = { dx: 400, dy: 0, s: 1 };
  const pulse = range(4).map((i) => 0.5 * wave(f, A(0, 0.04 + 0.13 * i), A(0, 0.16 + 0.13 * i), 5));
  // the face triangle, squashed, floats down to the blur
  const fc: P2 = [(TL[0] + TR[0] + BN[0]) / 3, (TL[1] + TR[1] + BN[1]) / 3];
  const dest = (p: P2): P2 => [560 + (p[0] - fc[0]) * 0.7, 624 + (p[1] - fc[1]) * 0.4];
  const k = ease(f, A(0, 0.55), 40);
  const tri = ([TL, TR, BN] as P2[]).map((p): P2 => { const d = dest(p); return [lerp(p[0], d[0], k), lerp(p[1], d[1], k)]; });
  const out = 1 - ease(f, A(1, 0.9), 8);
  const cross = ease(f, A(1, 0.05), 8);
  const tc = mp(v, dest(fc));
  return (
    <>
      <Svg>
        <G v={v}>
          <Ground />
          <Rays />
          <Sun />
          <Blur />
          <Solid top={INK} bot={INK} pulse={pulse} />
        </G>
        <G v={v} op={ease(f, A(0, 0.55), 6) * out}>
          <Poly p={tri} fill={C.red} op={0.1} />
          <Poly p={tri} stroke={C.red} sw={8} dash="18 12" />
        </G>
        <G v={v} op={cross * out}>
          <Ln a={[dest(fc)[0] - 70, dest(fc)[1] - 55]} b={[dest(fc)[0] + 70, dest(fc)[1] + 55]} color={C.red} w={16} p={cross} />
          <Ln a={[dest(fc)[0] + 70, dest(fc)[1] - 55]} b={[dest(fc)[0] - 70, dest(fc)[1] + 55]} color={C.red} w={16} p={ease(f, A(1, 0.12), 8)} />
        </G>
      </Svg>
      <Lab x={tc[0]} y={tc[1] + 4} op={ease(f, A(0, 0.55), 8) * (1 - cross) * out} size={90} color={C.red}>?</Lab>
      <Lab x={mp(v, [560, 640])[0]} y={mp(v, [560, 640])[1]} op={(1 - ease(f, A(0, 0.5), 8))} size={90} color={C.muted}>?</Lab>
    </>
  );
};

// ------------------------------------------------------------ 2 question
const Q_ITEMS: [string, string][] = [['A', '4'], ['B', '4\\sqrt2'], ['C', '4\\sqrt3'], ['D', '8'], ['E', '16']];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; op?: number; gap?: number }> = ({ x, y, start, op = 1, gap = 18 }) => {
  // two rows: A B C / D E
  const X = [0, 190, 440, 0, 190];
  return (
    <>
      {Q_ITEMS.map(([l, t], i) => <ChoiceChip key={l} x={x + X[i] + (i > 2 ? 0 : 0)} y={y + (i > 2 ? 86 + gap : 0)} letter={l} tex={t} start={start(i)} op={op} />)}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const col = ease(f, A(1, 0.1), 14);
  const rays = ease(f, A(2, 0.05), 10);
  const lvl = (p: P2, k: number, ang: number) => (
    <g opacity={k} transform={`rotate(${ang} ${p[0]} ${p[1]})`}>
      <rect x={p[0] - 34} y={p[1] - 12} width={68} height={24} rx={12} fill="#fff" stroke={INK} strokeWidth={5} />
      <circle cx={p[0]} cy={p[1]} r={7} fill={C.green} />
    </g>
  );
  return (
    <>
      <Svg>
        <G>
          <Ground />
          <Rays off={f * 3} op={0.3 + 0.3 * rays} />
          <Sun />
          <Blur />
          <Solid top={col > 0 ? PUR : INK} bot={col > 0 ? GRN : INK} w={8} />
          {lvl([474, 160], col, -9.9)}
          {lvl([560, 486], col, 39)}
        </G>
      </Svg>
      <Lab x={640} y={128} op={ease(f, A(0, 0.5), 10)} size={60} color={PUR}>4</Lab>
      <Lab x={560} y={640} size={90} color={C.muted} op={0.9}>?</Lab>
      <Card x={960} y={110} w={900} h={390} color={C.violet} op={ease(f, 0, 10)}>
        <div style={{ padding: '26px 34px', fontSize: 42, fontWeight: 700, lineHeight: 1.32 }}>
          A solid regular tetrahedron with edge length <Tex tex="4" size={46} /> is held so that two opposite edges are both level, one directly above the other. Sunlight shines straight down. What is the area of its shadow on the flat ground?
        </div>
      </Card>
      <ChoiceRow x={980} y={530} start={(i) => A(3, 0.06 + 0.17 * i)} />
      <div style={{ position: 'absolute', left: 980, top: 735, fontSize: 56, fontWeight: 900, ...fadeUp(f, A(2, 0.4)) }}>
        area of the shadow = <span style={{ color: C.red }}>?</span>
      </div>
    </>
  );
};

// ------------------------------------------------------------ 3 asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v: View = { dx: 250, dy: 0, s: 1 };
  const g = ease(f, A(1, 0.1), 14);
  const pulse = 1 + 0.22 * wave(f, A(2, 0.3), A(2, 0.55), 8);
  return (
    <>
      <Svg>
        <G v={v}>
          <Ground />
          <Rays op={0.3} />
          <Sun />
          <g transform={`translate(560 624) scale(${pulse}) translate(-560 -624)`}><Blur op={1} k={1} /></g>
          <Solid top={PUR} bot={GRN} glowTop={g} glowBot={g} />
        </G>
      </Svg>
      {EDGE4.map((e, i) => {
        const m = mid(e.a, e.b);
        const p = mp(v, [m[0] + e.off[0], m[1] + e.off[1]]);
        return <Lab key={i} x={p[0]} y={p[1]} op={ease(f, A(0, 0.1 + 0.12 * i), 8) * (1 - 0.0)} color={i === 0 ? PUR : i === 1 ? '#0a9a66' : INK}>4</Lab>;
      })}
      <Tag x={mp(v, [800, 120])[0]} y={mp(v, [800, 120])[1]} color={PUR} start={A(1, 0.1)}>top edge</Tag>
      <Tag x={mp(v, [750, 520])[0]} y={mp(v, [750, 520])[1]} color={GRN} start={A(1, 0.5)}>bottom edge</Tag>
      <Lab x={mp(v, [560, 640])[0]} y={mp(v, [560, 640])[1]} size={90} color={C.muted} op={0.5 + 0.5 * wave(f, A(2, 0.25), A(2, 0.6), 8)}>?</Lab>
    </>
  );
};

// ------------------------------------------------------------ 4 / 12 pause
const Try: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Mini v={ID} />
      </Svg>
      <Lab x={560} y={640} size={variant ? 56 : 90} color={C.muted} op={0.9}>{variant ? <Tex tex={'\\text{area } 18'} size={56} color={C.muted} /> : '?'}</Lab>
      {!variant ? (
        <>
          <div style={{ position: 'absolute', left: 830, top: 130, width: 560, fontSize: 44, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 4) }}>
            Edge <Tex tex="4" size={48} />. Two opposite edges level. Sun straight down.
            <div style={{ marginTop: 10 }}>Shadow area = <span style={{ color: C.red }}>?</span></div>
          </div>
          <ChoiceRow x={840} y={440} start={(i) => 8 + i * 3} />
        </>
      ) : (
        <div style={{ position: 'absolute', left: 840, top: 160, fontSize: 56, fontWeight: 900, lineHeight: 1.4, ...fadeUp(f, 4) }}>
          <Tex tex={'\\text{area} = 18'} size={60} />
          <div>edge = <span style={{ color: C.red }}>?</span></div>
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1670} y={420} tick={TICK} />
    </>
  );
};

// ------------------------------------------------------------ 5 sol1-above
const Sol1Above: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v: View = { dx: 300, dy: 0, s: 1 };
  const rise = ease(f, A(0, 0.05), 40);
  const eye: P2 = [lerp(1160, 860, rise), lerp(560, 92, rise)];
  const solidOp = 1 - ease(f, A(0, 0.3), 40);
  const frameOp = ease(f, A(0, 0.55), 24);
  const insetOp = ease(f, A(1, 0.05), 14) * (1 - ease(f, A(2, 0.02), 10));
  const patchOp = frameOp * (1 - ease(f, A(2, 0.15), 14));
  const inset: View = { dx: 1224, dy: 100, s: 0.6 };
  const pTop = ease(f, A(2, 0.25), 24);
  const pBot = ease(f, A(3, 0.2), 24);
  return (
    <>
      <Svg>
        <G v={v} op={solidOp}>
          <Ground />
          <Rays op={0.4} />
          <Sun op={1 - rise} />
          <Blur />
          <Solid top={PUR} bot={GRN} />
        </G>
        <rect x={150} y={130} width={820} height={705} rx={36} fill="#e6e9f2" opacity={0.7 * frameOp} stroke={C.line} strokeWidth={6} />
        {patchOp > 0 && <ellipse cx={560} cy={490} rx={230} ry={210} fill="#333" opacity={0.26 * patchOp} filter="url(#bl)" />}
        <Eye x={eye[0]} y={eye[1]} op={1 - ease(f, A(1, 0), 10)} />
        {/* inset: rays and sight lines are the same vertical lines */}
        <Mini v={inset} op={insetOp} rays={1} />
        <G v={inset} op={insetOp}>
          {RAYX.map((x) => <line key={x} x1={x + 8} y1={120} x2={x + 8} y2={740} stroke="#3c83f6" strokeWidth={4} strokeDasharray="4 18" opacity={0.9} strokeLinecap="round" />)}
        </G>
        <Ln a={aTL} b={aTR} color={PUR} w={14} p={pTop} />
        <Ln a={[1300, 170]} b={[1300, 770]} color={GRN} w={14} p={pBot} />
        {pBot > 0 && <rect x={1060} y={110} width={780} height={690} rx={30} fill="none" stroke={C.line} strokeWidth={6} opacity={pBot} />}
      </Svg>
      <Lab x={560} y={490} op={patchOp} color={C.muted} size={110}>?</Lab>
      <Lab x={560} y={435} op={pTop} color={PUR} size={64}>4</Lab>
      <Lab x={1250} y={470} op={pBot} color="#0a9a66" size={64}>4</Lab>
      <Tag x={1370} y={440} color={C.violet} start={A(3, 0.55)} size={40}>where does it go?</Tag>
      <Tag x={1360} y={590} color="#3c83f6" start={A(1, 0.1)} size={36} op={insetOp}>light = sight lines</Tag>
      <Tag x={190} y={155} color="#6b7a99" start={A(0, 0.6)} size={36}>looking straight down</Tag>
    </>
  );
};

// ------------------------------------------------------------ 6 sol1-cross
const Sol1Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v: View = { dx: 673, dy: -16, s: 1.1 };
  const s0 = pop(f, A(0, 0.2), 30);
  const slant = wave(f, A(1, 0.1), A(2, 0), 10);
  const slants = [slant, 0, slant, 0];
  const drop = ease(f, A(2, 0.1), 16);
  const s3 = pop(f, A(3, 0.45), 30), s4 = pop(f, A(4, 0.45), 30);
  const seg3 = ease(f, A(2, 0.2), 20), seg4 = ease(f, A(4, 0.05), 20);
  const bold = ease(f, A(6, 0.05), 14);
  const dashX = ease(f, A(5, 0.05), 12);
  const gp = ease(f, A(5, 0.2), 20);
  const mk = (p: P2) => mp(v, p);
  return (
    <>
      <Svg>
        <G v={v}>
          <Solid top={PUR} bot={GRN} w={7} slantHl={slants} />
          <Dot p={BN} fill={GRN} r={16} s={Math.min(1.2, s0)} />
          <Ln a={TL} b={[388, 460]} color={INK} w={6} dash="10 10" p={drop} />
          <Ln a={TR} b={[732, 400]} color={INK} w={6} dash="10 10" p={drop} />
          <TickM a={TL} b={[388, 460]} color={INK} op={drop} />
          <TickM a={TR} b={[732, 400]} color={INK} op={drop} />
        </G>
        {/* above */}
        <Ln a={[200, 470]} b={[920, 470]} color="#aab1c3" w={5} dash="14 12" op={dashX} />
        <Ln a={aTL} b={aBN} color="#9aa3b5" w={6} p={seg3} op={0.7} />
        <Ln a={aTR} b={aBN} color="#9aa3b5" w={6} p={seg3} op={0.7} />
        <TickM a={aTL} b={aBN} color="#6b7a99" op={seg3} />
        <TickM a={aTR} b={aBN} color="#6b7a99" op={seg3} />
        <Ln a={aTL} b={aBF} color="#9aa3b5" w={6} p={seg4} op={0.7} />
        <Ln a={aTR} b={aBF} color="#9aa3b5" w={6} p={seg4} op={0.7} />
        <TickM a={aTL} b={aBF} color="#6b7a99" op={seg4} n={2} />
        <TickM a={aTR} b={aBF} color="#6b7a99" op={seg4} n={2} />
        <Ln a={[560, 470]} b={aBN} color={INK} w={6} dash="12 11" p={ease(f, A(3, 0.2), 20)} op={1 - gp} />
        <Ln a={[560, 470]} b={aBF} color={INK} w={6} dash="12 11" p={ease(f, A(4, 0.05), 20)} op={1 - gp} />
        <Ln a={aBF} b={aBN} color={GRN} w={bold > 0 ? 16 : 10} p={gp} />
        <Ln a={aTL} b={aTR} color={PUR} w={bold > 0 ? 16 : 10} />
        <RA p={[560, 470]} d1={[1, 0]} d2={[0, 1]} op={Math.max(ease(f, A(3, 0.4), 8), bold)} size={30} />
        <Dot p={aBN} fill={GRN} r={18} s={Math.min(1.2, s3)} />
        <Dot p={aBF} fill={GRN} r={18} s={Math.min(1.2, s4)} />
        <Dot p={aTL} fill={PUR} r={14} />
        <Dot p={aTR} fill={PUR} r={14} />
      </Svg>
      <Lab x={440} y={428} op={1 - bold} color={PUR} size={60}>4</Lab>
      <Lab x={mk(mid(TL, BN))[0] + 67} y={mk(mid(TL, BN))[1] - 3} color={'#d98200'} op={ease(f, A(1, 0.15), 8) * (1 - drop)}>4</Lab>
      <Lab x={mk(mid(TR, BN))[0] + 54} y={mk(mid(TR, BN))[1]} color={'#d98200'} op={ease(f, A(1, 0.35), 8) * (1 - drop)}>4</Lab>
      <Lab x={610} y={320} op={ease(f, A(5, 0.5), 10)} color="#0a9a66" size={60}>2</Lab>
      <Lab x={610} y={620} op={ease(f, A(5, 0.7), 10)} color="#0a9a66" size={60}>2</Lab>
      <Lab x={410} y={430} op={bold} color={PUR} size={60}>2</Lab>
      <Lab x={710} y={430} op={bold} color={PUR} size={60}>2</Lab>
    </>
  );
};

// ------------------------------------------------------------ 7 sol1-area
const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const fill = ease(f, A(0, 0.35), 24);
  const sq = ease(f, A(1, 0.1), 10);
  const lift = ease(f, A(2, 0.3), 20);
  const inset: View = { dx: 1192, dy: 20, s: 0.55 };
  const yl = -34 * lift;
  const rowsOp = 1 - 0.7 * ease(f, A(4, 0.0), 10);
  const ans = ease(f, A(4, 0.1), 12);
  const dD = pop(f, A(4, 0.55), 30);
  return (
    <>
      <Svg>
        <Mini v={inset} op={ease(f, A(0, 0.1), 14)} shadow={ease(f, A(0, 0.4), 20)} sun={false} w={9} />
        <Poly p={[aTL, aTR, aBN]} fill="#333" op={0.5 * fill} />
        {/* lower triangle + upper triangle (lifted) */}
        <Poly p={[aTL, aTR, aBN]} stroke={INK} sw={8} op={fill} />
        <g transform={`translate(0 ${yl})`}>
          <Poly p={[aTL, aBF, aTR]} fill="#333" op={0.5 * fill} />
          <Poly p={[aTL, aBF, aTR]} stroke={INK} sw={8} op={fill} />
          <Ln a={aBF} b={[560, 470]} color={INK} w={7} dash="12 11" op={lift} />
          <RA p={[560, 470]} d1={[0, -1]} d2={[1, 0]} op={lift} size={30} />
        </g>
        <Ln a={[560, 470]} b={aBN} color={INK} w={7} dash="12 11" op={lift} />
        <RA p={[560, 470]} d1={[0, 1]} d2={[1, 0]} op={lift} size={30} />
        <Ln a={aTL} b={aTR} color={PUR} w={12} />
        <Ln a={aBF} b={aBN} color={GRN} w={12} op={1 - lift} />
        {[aTL, aTR, [aBF[0], aBF[1] + yl] as P2, aBN].map((p, i) => <Dot key={i} p={p} fill={i < 2 ? PUR : GRN} r={14} />)}
      </Svg>
      <Lab x={410} y={436} op={sq * (1 - lift)} color={PUR} size={60}>4</Lab>
      <Lab x={612} y={660} op={sq * (1 - lift)} color="#0a9a66" size={60}>4</Lab>
      <Lab x={440} y={522} op={lift} color={PUR} size={60}>4</Lab>
      <Lab x={610} y={590} op={lift} size={60}>2</Lab>
      <Lab x={610} y={330 + yl} op={lift} size={60}>2</Lab>
      <Tag x={880} y={320} color={C.violet} start={A(1, 0.4)} op={1 - lift}>square</Tag>
      <TRow y={460} tex={'\\dfrac{4 \\cdot 2}{2} = 4'} start={A(3, 0.1)} op={rowsOp} />
      <TRow y={600} tex={'4 + 4 = 8'} start={A(3, 0.6)} op={rowsOp} />
      <div style={{ position: 'absolute', left: 1020, top: 735, opacity: ans, display: 'flex', alignItems: 'center', gap: 26 }}>
        <Tex tex={'\\text{Shadow area} = 8'} size={64} color="#12763c" />
      </div>
      {dD > 0 && <ChoiceChip x={1640} y={735} letter="D" tex="8" start={A(4, 0.55)} color={C.green} />}
      <Sfx src={CHIME} frame={A(4, 1)} />
    </>
  );
};

// ------------------------------------------------------------ 8 sol2-cube
const Sol2Cube: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v: View = { dx: 100, dy: 110, s: 1 };
  const cubeOp = ease(f, 4, 14) * (1 - 0.72 * ease(f, A(4, 0.1), 16));
  const top = ease(f, A(0, 0.35), 20);
  const bot = ease(f, A(1, 0.2), 20);
  const sl = [A(2, 0.0), A(2, 0.25), A(2, 0.5), A(2, 0.75)].map((s) => ease(f, s, 14));
  const lit = [A(2, 0.0), A(2, 0.25), A(2, 0.5), A(2, 0.75)].map((s) => 0.28 * wave(f, s, s + 22, 6));
  const FQ: P2[][] = [
    [CT[0], CT[1], CB[1], CB[0]],
    [CT[0], CT[3], CB[3], CB[0]],
    [CT[1], CT[2], CB[2], CB[1]],
    [CT[3], CT[2], CB[2], CB[3]],
  ];
  const SLn: [P2, P2][] = [[TL, BN], [TL, BF], [TR, BN], [TR, BF]];
  const shaded = ease(f, A(4, 0.1), 16);
  return (
    <>
      <Svg>
        <G v={v}>
          <Poly p={FACES4[0]} fill={PUR} op={0.16 * shaded} />
          <Poly p={FACES4[1]} fill={GRN} op={0.16 * shaded} />
          {FQ.map((q, i) => <Poly key={i} p={q} fill={SUN} op={lit[i]} />)}
          <Cube op={cubeOp} />
          <Ln a={CB[0]} b={CB[2]} color={PUR} w={7} op={0.25 * bot} />
          <Ln a={TL} b={TR} color={PUR} w={10} p={top} />
          <Ln a={BN} b={BF} color={GRN} w={10} p={bot} />
          {SLn.map(([a, b], i) => <Ln key={i} a={a} b={b} color={INK} w={9} p={sl[i]} dash={i === 3 ? '14 12' : undefined} />)}
          {[TL, TR, BN, BF].map((p, i) => <Dot key={i} p={p} fill={i < 2 ? PUR : GRN} r={13} s={i < 2 ? top : bot} />)}
        </G>
      </Svg>
      <Tag x={1000} y={400} color={C.red} start={A(3, 0.25)} size={44}>6 equal edges = 6 face diagonals</Tag>
      <Tag x={mp(v, [770, 70])[0]} y={mp(v, [770, 70])[1]} color={PUR} start={A(4, 0.3)}>top edge</Tag>
      <Tag x={mp(v, [700, 530])[0]} y={mp(v, [700, 530])[1]} color={GRN} start={A(4, 0.55)}>bottom edge</Tag>
    </>
  );
};

// ------------------------------------------------------------ 9 sol2-solve
const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const aboveOp = 1 - ease(f, A(5, 0.0), 12);
  const fill = ease(f, A(1, 0.1), 20);
  const sidesOp = ease(f, A(2, 0.2), 12);
  const cube5 = ease(f, A(5, 0.1), 14);
  const cube0 = ease(f, A(0, 0), 10) * (1 - ease(f, A(2, 0), 10));
  const gl = 0.5 + 0.5 * wave(f, A(5, 0.2), A(5, 0.9), 10);
  const SIDES: [P2, P2, P2][] = [
    [aTL, aBF, [-46, -34]], [aBF, aTR, [46, -34]], [aTR, aBN, [46, 34]], [aBN, aTL, [-46, 34]],
  ];
  return (
    <>
      <Svg>
        <g opacity={aboveOp}>
          <AboveSquare fill={fill} outline={ease(f, A(0, 0.15), 16)} color="#6b7a99" w={7} />
          <Ln a={aTL} b={aTR} color={PUR} w={12} p={ease(f, A(0, 0.8), 14)} />
          <Ln a={aBF} b={aBN} color={GRN} w={12} p={ease(f, A(0, 0.88), 14)} />
          {[aTL, aBF, aTR, aBN].map((p, i) => <Dot key={i} p={p} fill={INK} r={16} s={pop(f, A(0, 0.55 + 0.06 * i), 30)} />)}
          <RA p={aTL} d1={[0.707, -0.707]} d2={[0.707, 0.707]} size={34} op={sidesOp} />
        </g>
        {/* the same cube from the side, being looked at from above */}
        <Eye x={1430} y={190} op={cube0} />
        <G v={{ dx: 870, dy: 170, s: 1 }} op={0.6 * cube0}>
          <Cube op={1} />
          <Solid top={PUR} bot={GRN} />
        </G>
        <G v={{ dx: 0, dy: 110, s: 1 }} op={cube5}>
          <Cube op={1} />
          <Ln a={CB[0]} b={CB[1]} color={SUN} w={16} op={gl} />
          <Ln a={CB[0]} b={CB[3]} color={SUN} w={16} op={gl} />
          <Ln a={CB[0]} b={CT[0]} color={SUN} w={16} op={gl} />
        </G>
      </Svg>
      <Tag x={110} y={170} color="#6b7a99" start={A(0, 0.1)} size={36} op={cube0}>seen from above</Tag>
      <Lab x={410} y={438} op={ease(f, A(1, 0.4), 10) * aboveOp} color={PUR} size={60}>4</Lab>
      {SIDES.map(([a, b, o], i) => {
        const m = mid(a, b);
        return <Lab key={i} x={m[0] + o[0]} y={m[1] + o[1]} op={sidesOp * aboveOp} size={60} color={C.ink}><Tex tex="x" size={64} /></Lab>;
      })}
      <TRow y={150} tex={'x^2 + x^2 = 16'} start={A(2, 0.45)} />
      <TRow y={235} tex={'4^2 = 16'} size={48} color={C.muted} start={A(2, 0.65)} />
      <TRow y={330} tex={'2x^2 = 16'} start={A(3, 0.05)} />
      <TRow y={430} tex={'x^2 = 8'} start={A(3, 0.3)} />
      <TRow y={530} tex={'\\text{area} = x^2 = 8'} color="#12763c" start={A(3, 0.6)} />
      {pop(f, A(3, 0.78), 30) > 0 && <ChoiceChip x={1560} y={525} letter="D" tex="8" start={A(3, 0.78)} color={C.green} />}
      <Sfx src={CHIME} frame={A(3, 1)} />
      <Tag x={1000} y={680} color={C.violet} start={A(4, 0.3)} size={40}>Need a height or volume? → Use the cube</Tag>
    </>
  );
};

// ------------------------------------------------------------ 10 traps
const seg = (f: number, s: number, e: number, r = 8) => ease(f, s, r) * (1 - ease(f, e, r));
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const END = 1e7;
  const aOp = seg(f, 0, A(1, 0), 8); // C: triangle + equation
  const bOp = seg(f, A(1, 0), A(2, 0), 8); // flat vs ours
  const cOp = seg(f, A(2, 0), A(4, 0.45), 8); // cube + bracket
  const dOp = seg(f, A(4, 0.3), A(5, 0), 10); // above, dot
  const eOp = seg(f, A(5, 0), A(5, 0.55), 8); // square 16
  const hOp = seg(f, A(5, 0.55), END, 8); // diamond in square
  const rightC = seg(f, A(2, 0), A(5, 0), 8);
  const shrink = 1 - ease(f, A(4, 0.0), 22);
  const e1: View = { dx: 790, dy: 49, s: 0.8 };
  // equilateral triangle, side 4 at 120 px per unit
  const T3: P2[] = [[240, 650], [720, 650], [480, 234]];
  // flat tetrahedron
  const FA: P2 = [350, 290], F1: P2 = [150, 600], F2: P2 = [440, 660], F3: P2 = [620, 560];
  return (
    <>
      <Card x={60} y={130} w={840} h={690} color={C.red} op={Math.max(aOp, bOp, cOp, dOp, eOp, hOp) > 0.01 ? 1 : 0} />
      <Card x={960} y={130} w={900} h={690} color={C.red} />
      <Svg>
        <G op={aOp}>
          <Poly p={T3} fill={SUN} op={0.25} stroke={INK} sw={8} />
        </G>
        <G op={bOp}>
          <Poly p={[[100, 560], [560, 520], [700, 630], [240, 700]]} fill="#e6e9f2" />
          <Poly p={[F1, F2, F3]} fill="#333" op={0.6} />
          <Ln a={FA} b={F1} w={8} /><Ln a={FA} b={F2} w={8} /><Ln a={FA} b={F3} w={8} />
          <Ln a={F1} b={F2} w={8} /><Ln a={F2} b={F3} w={8} /><Ln a={F1} b={F3} w={8} dash="12 11" />
        </G>
        <Mini v={e1} op={bOp} shadow={1} sun={false} w={9} />
        <G v={{ dx: 80, dy: 90, s: 1 }} op={cOp}>
          <Cube op={0.8} />
          <Solid top={PUR} bot={GRN} w={7} />
          <path d={`M 358 211 H 336 V ${211 + 249 * shrink} H 358`} fill="none" stroke={C.red} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
        </G>
        <g opacity={dOp}>
          <AboveSquare fill={0.5} color={INK} w={8} />
          <Ln a={aTL} b={aTR} color={PUR} w={12} /><Ln a={aBF} b={aBN} color={GRN} w={12} />
          <circle cx={560} cy={470} r={20 * pop(f, A(4, 0.55), 30)} fill={C.red} stroke="#fff" strokeWidth={4} />
        </g>
        <g opacity={eOp}>
          <Poly p={[[260, 170], [860, 170], [860, 770], [260, 770]]} fill={C.red} op={0.12} stroke={INK} sw={8} />
        </g>
        <g opacity={hOp}>
          <Poly p={[[260, 170], [860, 170], [860, 770], [260, 770]]} fill={C.red} op={0.08} stroke="#b7bdcc" sw={6} />
          <Poly p={[aTL, aBF, aTR, aBN]} fill="#333" op={0.5} stroke={SUN} sw={14} />
          <Ln a={aTL} b={aTR} color={PUR} w={16} />
        </g>
      </Svg>
      {/* a: C */}
      <Lab x={480} y={690} op={aOp} color={INK}>4</Lab>
      <Lab x={330} y={430} op={aOp}>4</Lab>
      <Lab x={640} y={430} op={aOp}>4</Lab>
      <Tag x={90} y={150} color={C.red} start={A(0, 0.05)} size={40} op={aOp}>C = 4√3</Tag>
      <TRow x={1000} y={300} tex={'\\dfrac{\\sqrt3}{4} \\cdot 4^2 = 4\\sqrt3'} color={C.red} start={A(0, 0.35)} op={aOp} />
      <Lab x={1430} y={540} size={44} op={aOp} color={C.muted}>area of one face</Lab>
      {/* b */}
      <Lab x={400} y={770} size={42} op={bOp} color={C.ink}>flat on a face</Lab>
      <Lab x={1380} y={770} size={42} op={bOp} color={C.ink}>edge at the bottom</Lab>
      <Lab x={780} y={250} size={110} op={bOp * pop(f, A(1, 0.2), 30)} color={C.green}>✓</Lab>
      <Lab x={1720} y={250} size={110} op={bOp * pop(f, A(1, 0.55), 30)} color={C.red}>✗</Lab>
      {/* c */}
      <TRow x={1000} y={200} tex={'x^2 = 8 \\Rightarrow x = 2\\sqrt2'} color={C.red} start={A(2, 0.3)} op={rightC} />
      <LT x={250} y={428} tex={'2\\sqrt2'} op={cOp} color={C.red} size={56} />
      <TRow x={1000} y={300} tex={'\\dfrac{2\\sqrt2 \\cdot 2\\sqrt2}{2} = 4'} start={A(3, 0.1)} op={rightC} />
      <Tag x={1700} y={330} color={C.red} start={A(3, 0.1)} size={40} op={rightC}>A</Tag>
      <TRow x={1000} y={510} tex={'\\dfrac{4 \\cdot 2\\sqrt2}{2} = 4\\sqrt2'} start={A(3, 0.6)} op={rightC} />
      <Tag x={1700} y={540} color={C.red} start={A(3, 0.6)} size={40} op={rightC}>B</Tag>
      <Tag x={588} y={385} color={C.red} start={A(4, 0.6)} size={38} op={dOp}>a dot!</Tag>
      {/* e, h */}
      <Lab x={560} y={215} size={58} op={eOp} color={C.ink}>4</Lab>
      <Lab x={305} y={470} size={58} op={eOp} color={C.ink}>4</Lab>
      <TRow x={1000} y={300} tex={'4 \\cdot 4 = 16'} color={C.red} start={A(5, 0.3)} op={seg(f, A(5, 0), END, 8)} />
      <Tag x={1000} y={160} color={C.red} start={A(5, 0.05)} size={40} op={seg(f, A(5, 0), END, 8)}>E = 16</Tag>
      <Lab x={440} y={428} size={58} op={hOp} color={PUR}>4</Lab>
      <TRow x={1000} y={480} tex={'2\\sqrt2 < 4'} color={C.red} start={A(6, 0.5)} op={hOp} />
      <Tag x={1000} y={600} color="#6b7a99" start={A(6, 0.3)} size={38} op={hOp}>slanted edges = the sides</Tag>
    </>
  );
};

// ------------------------------------------------------------ 11 variant-q
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const a18 = ease(f, A(1, 0.25), 10);
  return (
    <>
      <Svg><Mini v={ID} /></Svg>
      <Lab x={560} y={640} size={90} color={C.muted} op={1 - a18}>?</Lab>
      <LT x={560} y={640} tex={'\\text{area } 18'} size={58} color={INK} op={a18} />
      <Tag x={420} y={770} color="#6b7a99" start={A(0, 0.4)} size={36}>not to scale</Tag>
      <div style={{ position: 'absolute', left: 1020, top: 220, fontSize: 60, fontWeight: 900, ...fadeUp(f, A(0, 0.3)) }}>Same set-up, new solid</div>
      <TRow y={350} tex={'\\text{area} = 18'} start={A(1, 0.25)} size={64} />
      <TRow y={470} tex={'\\text{edge} = ?'} start={A(1, 0.6)} size={64} color={C.red} />
    </>
  );
};

// ------------------------------------------------------------ 13 variant-a
const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const K = 75;
  const c: P2 = [560, 470];
  const vL: P2 = [c[0] - 3 * K, c[1]], vR: P2 = [c[0] + 3 * K, c[1]], vT: P2 = [c[0], c[1] - 3 * K], vB: P2 = [c[0], c[1] + 3 * K];
  const k0 = ease(f, A(0, 0.1), 20);
  const side = ease(f, A(3, 0.1), 16);
  const m = mid(vT, vR);
  return (
    <>
      <Svg>
        <Poly p={[vL, vT, vR, vB]} fill="#333" op={0.5 * k0} stroke={INK} sw={8} />
        <Ln a={vL} b={vR} color={PUR} w={12} p={k0} />
        <Ln a={vT} b={vB} color={GRN} w={12} p={k0} />
        {[vL, vR, vT, vB].map((p, i) => <Dot key={i} p={p} fill={i < 2 ? PUR : GRN} r={14} s={k0} />)}
        <Ln a={vT} b={vR} color={C.red} w={16} p={side} />
      </Svg>
      <Lab x={460} y={425} op={k0} color={PUR}><Tex tex="y" size={64} color={PUR} /></Lab>
      <Lab x={612} y={600} op={k0} color="#0a9a66"><Tex tex="y" size={64} color="#0a9a66" /></Lab>
      <LT x={m[0] + 70} y={m[1] - 40} tex={'3\\sqrt2'} color={C.red} op={side} />
      <TRow y={160} tex={'\\dfrac{y \\cdot y}{2} = 18'} start={A(1, 0.2)} />
      <TRow y={300} tex={'y \\cdot y = 36'} start={A(2, 0.2)} />
      <TRow y={400} tex={'y = 6'} color="#12763c" start={A(2, 0.5)} />
      <Card x={1000} y={540} w={860} h={260} color={C.red} op={side} />
      <TRow y={565} x={1030} tex={'(3\\sqrt2)^2 = 18'} color={C.red} start={A(3, 0.2)} size={52} />
      <TRow y={665} x={1030} tex={'\\text{diagonal} = \\text{edge} = 6'} color={C.ink} start={A(3, 0.55)} size={52} />
      <Sfx src={CHIME} frame={A(2, 1)} />
    </>
  );
};

// ------------------------------------------------------------ 14 recap
const D2R = Math.PI / 180;
const P3: [number, number, number][] = [[-2, 0, 2 * Math.SQRT2], [2, 0, 2 * Math.SQRT2], [0, -2, 0], [0, 2, 0]]; // TL TR BN BF
const proj3 = (p: [number, number, number], t: number): P2 => {
  const yaw = lerp(25, 0, t) * D2R, tilt = lerp(22, 90, t) * D2R, K = lerp(95, 150, t), cy = lerp(430, 470, t);
  const r = p[0] * Math.cos(yaw) - p[1] * Math.sin(yaw), d = p[0] * Math.sin(yaw) + p[1] * Math.cos(yaw);
  return [560 + K * r, cy - K * (p[2] * Math.cos(tilt) + d * Math.sin(tilt))];
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const t = ease(f, A(0, 0.1), 60);
  const [pTL, pTR, pBN, pBF] = P3.map((p) => proj3(p, t));
  const dots = ease(f, A(0, 0.75), 10);
  const sq = ease(f, A(0, 0.85), 16);
  const lvl = wave(f, A(1, 0.05), A(1, 0.5), 8);
  const slt = wave(f, A(1, 0.5), A(2, 0), 8);
  return (
    <>
      <Svg>
        <Poly p={[pTL, pBF, pTR, pBN]} fill="#333" op={0.45 * sq} />
        <g opacity={1 - t * 0.0}>
          <Ln a={pTL} b={pBN} w={9} /><Ln a={pTL} b={pBF} w={9} /><Ln a={pTR} b={pBN} w={9} />
          <Ln a={pTR} b={pBF} w={9} dash={t < 0.5 ? '14 12' : undefined} op={t < 0.5 ? 0.7 : 1} />
        </g>
        {lvl > 0 && <><Ln a={pTL} b={pTR} color={PUR} w={30} op={0.3 * lvl} /><Ln a={pBN} b={pBF} color={GRN} w={30} op={0.3 * lvl} /></>}
        {slt > 0 && ([[pTL, pBN], [pTL, pBF], [pTR, pBN], [pTR, pBF]] as [P2, P2][]).map(([a, b], i) => <Ln key={i} a={a} b={b} color={SUN} w={26} op={0.45 * slt} />)}
        <Ln a={pTL} b={pTR} color={PUR} w={12} />
        <Ln a={pBN} b={pBF} color={GRN} w={12} />
        {[pTL, pTR, pBN, pBF].map((p, i) => <Dot key={i} p={p} fill={i < 2 ? PUR : GRN} r={15} s={Math.max(0.0, t > 0.7 ? dots : 0.5)} />)}
      </Svg>
      <Tag x={1000} y={250} color={PUR} start={A(1, 0.05)}>level edges: full length</Tag>
      <Tag x={1000} y={400} color="#d98200" start={A(1, 0.5)}>slanted edges: look shorter</Tag>
      <SignOff start={A(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

// ------------------------------------------------------------ registry
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Try scene={scene} />,
  'sol1-above': Sol1Above,
  'sol1-cross': Sol1Cross,
  'sol1-area': Sol1Area,
  'sol2-cube': Sol2Cube,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  'variant-q': VariantQ,
  try2: ({ scene }) => <Try scene={scene} variant />,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-Style" /> : null;

// ------------------------------------------------------------ thumbnail
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Guess the', <span style={{ color: C.red }}>Shape</span>]}>
    <svg viewBox="215 -10 700 770" style={{ width: '100%', height: '100%' }}>
      <defs><filter id="bl" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="16" /></filter></defs>
      <Ground />
      <Rays op={0.55} />
      <Sun />
      <Blur />
      <Solid top={PUR} bot={GRN} w={16} shade={0.2} />
      <text x={560} y={652} fontSize={150} fontWeight={900} fontFamily="Nunito, sans-serif" textAnchor="middle" fill={C.red} stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
      <text x={665} y={135} fontSize={92} fontWeight={900} fontFamily="Nunito, sans-serif" textAnchor="middle" fill={PUR} stroke="#fff" strokeWidth={14} paintOrder="stroke">4</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void fadeTo;
