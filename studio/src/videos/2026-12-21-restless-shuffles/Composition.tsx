import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-restless-shuffles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = '#8d9ab3';
const AF = 'rgba(245, 159, 10, 0.22)';
const VF = 'rgba(123, 97, 255, 0.14)';
const RF = 'rgba(239, 67, 67, 0.12)';

type XY = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const pol = (cx: number, cy: number, r: number, deg: number): XY => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

// ---------- generic building blocks ----------
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number; center?: boolean }> = ({ x, y, tex, size = 60, color = C.ink, start, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - p) * 18}px)`, opacity: p * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Two renderings of one row stacked exactly; the second fades in at `swap`. */
const TexSwap: React.FC<{ x: number; y: number; a: string; b: string; size?: number; start: number; swap: number; colorB?: string }> = ({ x, y, a, b, size = 56, start, swap, colorB = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const s = ease(f, swap, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
      <div style={{ gridArea: '1 / 1', opacity: 1 - s }}><Tex tex={a} size={size} /></div>
      <div style={{ gridArea: '1 / 1', opacity: s }}><Tex tex={b} size={size} color={colorB} /></div>
    </div>
  );
};

const PillAt: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 44, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; letter: string; value: string; start: number }> = ({ x, y, letter, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.05, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 56 }}>{letter}</div>
      <div style={{ fontSize: 100 }}>{value}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; r?: number; color?: string; cross?: boolean }> = ({ x, y, start, r = 30, color = OK, cross = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - r - 4, top: y - r - 4, overflow: 'visible' }} width={2 * r + 8} height={2 * r + 8} viewBox={`${-r - 4} ${-r - 4} ${2 * r + 8} ${2 * r + 8}`}>
      <g transform={`scale(${pop(f, start)})`}>
        <circle r={r} fill={cross ? RED : color} />
        {cross ? (
          <path d={`M ${-r * 0.4} ${-r * 0.4} L ${r * 0.4} ${r * 0.4} M ${r * 0.4} ${-r * 0.4} L ${-r * 0.4} ${r * 0.4}`} stroke="#fff" strokeWidth={r * 0.28} strokeLinecap="round" />
        ) : (
          <path d={`M ${-r * 0.5} 0 L ${-r * 0.1} ${r * 0.4} L ${r * 0.55} ${-r * 0.4}`} stroke="#fff" strokeWidth={r * 0.28} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </g>
    </svg>
  );
};

const ChoiceRow: React.FC<{ cx: number; y: number; start: (i: number) => number; hl?: number; hlColor?: string; size?: number }> = ({ cx, y, start, hl = -1, hlColor = RED, size = 46 }) => {
  const f = useCurrentFrame();
  const items = ['15', '27', '33', '39', '45'];
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 20 }}>
      {items.map((t, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: hl === i ? 'rgba(245,159,10,0.16)' : '#fff', border: `4px solid ${hl === i ? hlColor : 'transparent'}`, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: MUT, fontSize: 36 }}>{'ABCDE'[i]}</span>
          {t}
        </div>
      ))}
    </div>
  );
};

// ---------- arrow pictures ----------
const headPts = (ex: number, ey: number, tx: number, ty: number, hl: number, hw: number) => {
  const nx = -ty, ny = tx;
  return `${ex},${ey} ${ex - tx * hl + (nx * hw) / 2},${ey - ty * hl + (ny * hw) / 2} ${ex - tx * hl - (nx * hw) / 2},${ey - ty * hl - (ny * hw) / 2}`;
};

type Pos = Record<number, XY>;
const P4 = (cx: number, cy: number, r: number): Pos => ({ 1: [cx, cy - r], 2: [cx + r, cy], 3: [cx, cy + r], 4: [cx - r, cy] });

/** Straight (or bent) arrow from point a to point b, leaving a gap at both ends for the chips. */
const Arr: React.FC<{ a: XY; b: XY; nr: number; gap?: number; color?: string; p?: number; bend?: number; w?: number; o?: number }> = ({ a, b, nr, gap, color = GRN, p = 1, bend = 0, w = 7, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const g = gap ?? nr + 8;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const sx = a[0] + ux * g, sy = a[1] + uy * g;
  const ex = b[0] - ux * (g + 2), ey = b[1] - uy * (g + 2);
  const mx = (sx + ex) / 2 - uy * bend * len, my = (sy + ey) / 2 + ux * bend * len;
  const tl = Math.hypot(ex - mx, ey - my) || 1;
  return (
    <g opacity={o}>
      <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />
      {p >= 0.97 && <polygon points={headPts(ex, ey, (ex - mx) / tl, (ey - my) / tl, w * 3.4, w * 2.8)} fill={color} />}
    </g>
  );
};

const Loop: React.FC<{ x: number; y: number; dir: number; rb: number; rl: number; color?: string; o?: number; w?: number }> = ({ x, y, dir, rb, rl, color = GRN, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const [cx, cy] = pol(x, y, rb + rl * 0.7, dir);
  const s = dir + 180 + 50, e = dir + 180 + 310;
  const [sx, sy] = pol(cx, cy, rl, s);
  const [ex, ey] = pol(cx, cy, rl, e);
  return (
    <g opacity={o}>
      <path d={`M ${sx} ${sy} A ${rl} ${rl} 0 1 1 ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={headPts(ex, ey, -Math.sin(rad(e)), Math.cos(rad(e)), w * 3.6, w * 2.8)} fill={color} />
    </g>
  );
};

/** Clockwise arc arrow along a circle between two chips (angles in degrees). */
const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a1: number; a2: number; color?: string; o?: number; p?: number; w?: number; rb: number }> = ({ cx, cy, r, a1, a2, color = GRN, o = 1, p = 1, w = 8, rb }) => {
  if (o <= 0 || p <= 0) return null;
  const gap = (((rb + 9) / r) * 180) / Math.PI;
  const s = a1 + gap, e = a2 - gap;
  const [sx, sy] = pol(cx, cy, r, s);
  const [ex, ey] = pol(cx, cy, r, e);
  return (
    <g opacity={o}>
      <path d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />
      {p >= 0.97 && <polygon points={headPts(ex, ey, -Math.sin(rad(e)), Math.cos(rad(e)), w * 3.4, w * 2.8)} fill={color} />}
    </g>
  );
};

type Edge = { a: number; b: number; color?: string; p?: number; bend?: number; w?: number; o?: number };
type LoopD = { id: number; color?: string; o?: number };

const Node: React.FC<{ x: number; y: number; r: number; id?: number | string; fs?: number; fill?: string; stroke?: string; tc?: string; hl?: boolean; o?: number; s?: number }> = ({
  x, y, r, id, fs, fill = '#fff', stroke = '#aeb6c8', tc = C.ink, hl = false, o = 1, s = 1,
}) => {
  if (o <= 0 || s <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {hl && <circle r={r + 11} fill="rgba(245, 159, 10, 0.4)" />}
      <circle r={r} fill={hl ? AF : fill} stroke={hl ? AMB : stroke} strokeWidth={r > 20 ? 5 : 3} />
      {id !== undefined && id !== '' && (
        <text textAnchor="middle" dominantBaseline="central" y={2} fontFamily={NUNITO} fontWeight={900} fontSize={fs ?? Math.round(r * 1.2)} fill={tc}>{id}</text>
      )}
    </g>
  );
};

/** One arrow picture: chips at `pos`, an arrow per edge, a small loop per fixed point. */
const Pic: React.FC<{ loopDir?: number; pos: Pos; edges?: Edge[]; loops?: LoopD[]; nr?: number; fs?: number; w?: number; hl?: number[]; plain?: boolean; o?: number; gap?: number; rl?: number }> = ({
  loopDir, pos, edges = [], loops = [], nr = 44, fs, w = 7, hl = [], plain = false, o = 1, gap, rl,
}) => {
  const ids = Object.keys(pos).map(Number);
  const cen: XY = [ids.reduce((s, i) => s + pos[i][0], 0) / ids.length, ids.reduce((s, i) => s + pos[i][1], 0) / ids.length];
  return (
    <g opacity={o}>
      {edges.map((e, i) => <Arr key={i} a={pos[e.a]} b={pos[e.b]} nr={nr} gap={gap} color={e.color} p={e.p} bend={e.bend} w={e.w ?? w} o={e.o} />)}
      {loops.map((l) => {
        const [px, py] = pos[l.id];
        const dir = loopDir ?? (Math.atan2(py - cen[1], px - cen[0]) * 180) / Math.PI;
        return <Loop key={l.id} x={px} y={py} dir={dir} rb={nr} rl={rl ?? Math.round(nr * 0.68)} color={l.color} o={l.o} w={w} />;
      })}
      {ids.map((i) => <Node key={i} x={pos[i][0]} y={pos[i][1]} r={nr} id={plain ? '' : i} fs={fs} hl={hl.includes(i)} />)}
    </g>
  );
};

// ---------- shuffles ----------
type Perm = Record<number, number>;
const S4 = (cx: number, cy: number, r: number): Pos => ({ 1: [cx - r, cy - r], 2: [cx + r, cy - r], 3: [cx + r, cy + r], 4: [cx - r, cy + r] });
const P5 = (cx: number, cy: number, r: number): Pos => {
  const o: Pos = {};
  for (let k = 1; k <= 5; k++) o[k] = pol(cx, cy, r, -90 + 72 * (k - 1));
  return o;
};
// double swaps
const D1: Perm = { 1: 2, 2: 1, 3: 4, 4: 3 };
const D2: Perm = { 1: 3, 3: 1, 2: 4, 4: 2 };
const D3: Perm = { 1: 4, 4: 1, 2: 3, 3: 2 };
// loops (all start at 1): L1 1>3>2>4, L2 1>4>2>3, L3 1>2>3>4, L4 1>4>3>2, L5 1>2>4>3, L6 1>3>4>2
const L1: Perm = { 1: 3, 3: 2, 2: 4, 4: 1 };
const L2: Perm = { 1: 4, 4: 2, 2: 3, 3: 1 };
const L3: Perm = { 1: 2, 2: 3, 3: 4, 4: 1 };
const L4: Perm = { 1: 4, 4: 3, 3: 2, 2: 1 };
const L5: Perm = { 1: 2, 2: 4, 4: 3, 3: 1 };
const L6: Perm = { 1: 3, 3: 4, 4: 2, 2: 1 };
const ALL9: Perm[] = [D1, D2, D3, L1, L2, L3, L4, L5, L6];
const LOOPS6: Perm[] = [L1, L2, L3, L4, L5, L6];

const grow = (f: number, s: number, step = 5) => (a: number) => ease(f, s + (a - 1) * step, 14);

/** Arrow picture of one shuffle: swaps purple (two bent arrows), loops green, nodes on top. */
const PermPic: React.FC<{ pos: Pos; perm: Perm; nr?: number; w?: number; fs?: number; pf?: (a: number) => number; o?: number; color?: string; ring?: number[]; hl?: number[]; gap?: number; ec?: (a: number) => [string, number] | undefined }> = ({
  pos, perm, nr = 44, w = 7, fs, pf, o = 1, color, ring = [], hl = [], gap, ec,
}) => {
  const ids = Object.keys(pos).map(Number);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {ids.filter((a) => perm[a] !== a).map((a) => {
        const b = perm[a];
        const swap = perm[b] === a;
        const e = ec ? ec(a) : undefined;
        return <Arr key={a} a={pos[a]} b={pos[b]} nr={nr} gap={gap} color={e ? e[0] : color ?? (swap ? VIO : GRN)} p={pf ? pf(a) : 1} bend={swap ? 0.14 : 0} w={e ? e[1] : w} />;
      })}
      {ids.map((i) => <Node key={i} x={pos[i][0]} y={pos[i][1]} r={nr} id={i} fs={fs} hl={hl.includes(i)} />)}
      {ring.map((i) => <circle key={`r${i}`} cx={pos[i][0]} cy={pos[i][1]} r={nr + 9} fill="none" stroke={RED} strokeWidth={6} />)}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = S4(480, 470, 130);
  const B = S4(1440, 470, 130);
  const strike = ease(f, L(0, 0.72), 8) * 100;
  return (
    <>
      <Layer>
        <PermPic pos={A} perm={D1} nr={38} />
        <PermPic pos={B} perm={L3} nr={38} />
      </Layer>
      <Label x={960} y={100} center size={116} weight={900} color={RED} start={-20}>
        9 × 5 = <span style={{ position: 'relative' }}>45?<span style={{ position: 'absolute', left: 0, top: '54%', height: 12, borderRadius: 6, background: C.ink, width: `${strike}%` }} /></span>
      </Label>
      <Label x={480} y={655} center size={46} weight={900} color={VIO} start={-20}>double swap</Label>
      <Label x={1440} y={655} center size={46} weight={900} color={GRN} start={-20}>loop</Label>
      <PillAt x={480} y={725} center color={OK} soft size={44} start={L(1, 0.35)}>5 partners ✓</PillAt>
      <PillAt x={1440} y={725} center color={RED} soft size={44} start={L(1, 0.55)}>5 partners? ✗</PillAt>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ln = scene.lines[5];
  const hl = f >= L(5, 0) && f < L(5, 0) + ln.frames ? Math.min(4, Math.floor((f - L(5, 0)) / (ln.frames / 5))) : -1;
  const pos = S4(400, 520, 105);
  return (
    <>
      <Label x={960} y={85} center size={44} color={MUT} start={L(0, 0.15)}>one-to-one functions</Label>
      <TexAt x={960} y={140} center tex="\{1,2,3,4\}\to\{1,2,3,4\}" size={72} start={L(0, 0.35)} />
      <Layer>
        <PermPic pos={pos} perm={L1} nr={34} w={6} pf={grow(f, L(1, 0.25), 8)} o={ease(f, L(1, 0.05), 10)} />
      </Layer>
      <Label x={400} y={690} center size={44} color={MUT} start={L(1, 0.5)}>one shuffle</Label>
      <Label x={720} y={290} size={54} start={L(2, 0.1)}>ordered pairs <Tex tex="(\sigma,\tau)" size={58} /></Label>
      <div style={{ position: 'absolute', left: 720, top: 385, whiteSpace: 'nowrap', opacity: ease(f, L(3, 0.05), 12) }}>
        <Mark on={L(3, 0.4)}><Tex tex="\sigma(\tau(x))=\tau(\sigma(x))" size={64} /></Mark>
        <span style={{ fontSize: 44, fontWeight: 800, marginLeft: 20 }}>for every x</span>
      </div>
      <div style={{ position: 'absolute', left: 720, top: 505, whiteSpace: 'nowrap', opacity: ease(f, L(4, 0.05), 12) }}>
        <Mark on={L(4, 0.45)}><Tex tex="\sigma(x)\neq x\ \text{ and }\ \tau(x)\neq x" size={60} /></Mark>
      </div>
      <Label x={720} y={610} size={46} color={RED} start={L(4, 0.6)}>no number stays put</Label>
      <ChoiceRow cx={960} y={745} start={(i) => L(5, 0.02 + i * 0.03)} hl={hl} hlColor={AMB} />
    </>
  );
};

const Chip: React.FC<{ y: number; start: number; color: string; children: React.ReactNode }> = ({ y, start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ ...fadeUp(f, start, 14), position: 'absolute', left: 300, top: y, width: 1320, height: 130, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip y={170} start={L(0, 0.08)} color={RED}><Tex tex="\sigma" size={56} /> and <Tex tex="\tau" size={56} /> both move every number</Chip>
      <Chip y={360} start={L(0, 0.38)} color={VIO}>order matters: <Tex tex="(\sigma,\tau)\neq(\tau,\sigma)" size={56} /></Chip>
      <Chip y={550} start={L(0, 0.68)} color={GRN}><Tex tex="\tau\text{ then }\sigma\ =\ \sigma\text{ then }\tau" size={52} /> (they commute)</Chip>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <>
        <Label x={960} y={95} center size={50} start={-20}>numbers 1 to 5: how many pairs commute?</Label>
        <TexAt x={960} y={185} center tex="\{1,2,3,4,5\}\to\{1,2,3,4,5\}" size={62} start={-20} />
      </>
    ) : (
      <>
        <TexAt x={960} y={70} center tex="\sigma(\tau(x))=\tau(\sigma(x))" size={52} start={-20} />
        <TexAt x={960} y={140} center tex="\sigma(x)\neq x,\ \tau(x)\neq x" size={52} start={-20} />
        <ChoiceRow cx={960} y={215} start={() => -20} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- Solution 1 ----------
const SolShapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const big = S4(960, 470, 190);
  const trio = [S4(420, 430, 120), S4(960, 430, 120), S4(1500, 430, 120)];
  const six = [0, 1, 2, 3, 4, 5].map((i) => S4([420, 960, 1500][i % 3], i < 3 ? 330 : 600, 82));
  return (
    <>
      <Win to={L(2, 0)}>
        <Layer>
          <PermPic pos={big} perm={L1} nr={44} pf={grow(f, L(0, 0.3), 14)} />
          <Loop x={big[1][0]} y={big[1][1]} dir={180} rb={44} rl={34} color={RED} o={ease(f, L(1, 0.3), 10)} w={8} />
        </Layer>
        <CheckMark x={big[1][0] - 78} y={big[1][1]} r={22} start={L(1, 0.45)} cross />
        <PillAt x={960} y={105} center color={RED} soft size={46} start={L(1, 0.5)}>no number points to itself</PillAt>
      </Win>
      <Win from={L(2, 0)} to={L(3, 0)}>
        <Layer><PermPic pos={big} perm={D1} nr={44} pf={grow(f, L(2, 0.2), 12)} /></Layer>
        <TexAt x={960} y={105} center tex="1\leftrightarrow2\qquad3\leftrightarrow4" size={64} color={VIO} start={L(2, 0.4)} />
      </Win>
      <Win from={L(3, 0)} to={L(4, 0)}>
        <Label x={960} y={105} center size={54} start={L(3, 0.1)}>1's partner is 2, 3 or 4</Label>
        <Layer>
          {[D1, D2, D3].map((d, i) => <PermPic key={i} pos={trio[i]} perm={d} nr={36} w={6} o={ease(f, L(3, 0.4 + i * 0.12), 12)} />)}
        </Layer>
        <TexAt x={420} y={625} center tex="1\leftrightarrow2,\ 3\leftrightarrow4" size={46} color={VIO} start={L(3, 0.45)} />
        <TexAt x={960} y={625} center tex="1\leftrightarrow3,\ 2\leftrightarrow4" size={46} color={VIO} start={L(3, 0.57)} />
        <TexAt x={1500} y={625} center tex="1\leftrightarrow4,\ 2\leftrightarrow3" size={46} color={VIO} start={L(3, 0.69)} />
        <Label x={960} y={725} center size={66} weight={900} color={VIO} start={L(3, 0.82)}>3 double swaps</Label>
      </Win>
      <Win from={L(4, 0)} to={L(5, 0)}>
        <TexAt x={1000} y={105} center tex="1\to\_\to\_\to\_\ :\ \ 3\times2\times1=6" size={56} start={L(4, 0.4)} />
        <Layer>
          {LOOPS6.map((p, i) => <PermPic key={i} pos={six[i]} perm={p} nr={28} w={5} o={ease(f, L(4, 0.12 + i * 0.1), 12)} />)}
        </Layer>
        <Label x={960} y={745} center size={60} weight={900} color={GRN} start={L(4, 0.85)}>6 loops</Label>
      </Win>
      <Win from={L(5, 0)}>
        <TexAt x={960} y={250} center tex="\color{#7b61ff}{3}+\color{#0cc281}{6}=9" size={190} start={L(5, 0.2)} />
        <Label x={960} y={520} center size={54} color={MUT} start={L(5, 0.5)}>shuffles that move every number</Label>
      </Win>
    </>
  );
};

const SolLoop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pos = S4(430, 480, 150);
  const small = [S4(400, 430, 100), S4(960, 430, 100), S4(1520, 430, 100)];
  const amber = (a: number): [string, number] | undefined => (a === 1 && f >= L(1, 0.72) ? [AMB, 12] : undefined);
  return (
    <>
      <Win from={L(1, 0)} to={L(5, 0)}>
        <TexAt x={430} y={150} center tex="\sigma" size={80} color={GRN} start={L(1, 0.05)} />
        <Layer><PermPic pos={pos} perm={L3} nr={44} pf={grow(f, L(1, 0.12), 20)} ec={amber} /></Layer>
      </Win>
      <Win to={L(4, 0)}>
        <TexAt x={800} y={110} tex="\tau(\sigma(x))=\sigma(\tau(x))" size={58} start={L(0, 0.35)} />
        <TexAt x={800} y={225} tex="\sigma(1)=2" size={58} color={GRN} start={L(1, 0.75)} />
        <TexAt x={800} y={335} tex="\tau(\sigma(1))=\sigma(\tau(1))" size={58} start={L(2, 0.15)} />
        <TexAt x={800} y={445} tex="\tau(2)=\sigma(\tau(1))" size={62} color={OK} start={L(2, 0.6)} />
        {[0, 1, 2, 3].map((i) => (
          <TexAt key={i} x={760 + i * 285} y={630} center tex={`\\tau(${i + 1})`} size={54} color={i === 0 ? C.ink : VIO} start={L(3, 0.1 + i * 0.22)} />
        ))}
        {[0, 1, 2].map((i) => (
          <TexAt key={i} x={900 + i * 285} y={630} center tex="\xrightarrow{\ \sigma\ }" size={44} start={L(3, 0.18 + i * 0.22)} />
        ))}
      </Win>
      <Win from={L(4, 0)} to={L(5, 0)}>
        <TexAt x={1280} y={130} center tex="\tau(1)=\ ?" size={96} start={L(4, 0.05)} />
        <PillAt x={1010} y={330} center color={RED} soft size={64} start={L(4, 0.3)}>1 ✗</PillAt>
        <PillAt x={1190} y={330} center color={OK} soft size={64} start={L(4, 0.42)}>2</PillAt>
        <PillAt x={1370} y={330} center color={OK} soft size={64} start={L(4, 0.52)}>3</PillAt>
        <PillAt x={1550} y={330} center color={OK} soft size={64} start={L(4, 0.62)}>4</PillAt>
        <Label x={1280} y={500} center size={64} weight={900} color={GRN} start={L(4, 0.78)}>at most 3 partners</Label>
      </Win>
      <Win from={L(5, 0)} to={L(6, 0)}>
        <Layer>
          {[L3, D2, L4].map((p, i) => <PermPic key={i} pos={small[i]} perm={p} nr={32} w={6} o={ease(f, L(5, 0.15 + i * 0.22), 12)} />)}
        </Layer>
        {['once', 'twice', 'three times'].map((t, i) => (
          <Label key={i} x={[400, 960, 1520][i]} y={190} center size={52} weight={900} color={i === 1 ? VIO : GRN} start={L(5, 0.15 + i * 0.22)}>{t}</Label>
        ))}
        {[2, 3, 4].map((v, i) => (
          <TexAt key={i} x={[400, 960, 1520][i]} y={610} center tex={`\\tau(1)=${v}`} size={64} start={L(5, 0.25 + i * 0.22)} />
        ))}
      </Win>
      <Win from={L(6, 0)}>
        <TexAt x={960} y={230} center tex="\color{#0cc281}{6}\times\color{#7b61ff}{3}=18" size={190} start={L(6, 0.35)} />
        <Label x={960} y={500} center size={54} color={MUT} start={L(6, 0.55)}>loops × partners each</Label>
      </Win>
    </>
  );
};

const SolSwaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const big = S4(330, 300, 115);
  const rows = [190, 450, 710];
  const leaf = (cx: number, c: number) => S4(cx, c, 52);
  return (
    <>
      <TexAt x={95} y={235} center tex="\sigma" size={64} color={VIO} start={-20} />
      <Layer>
        <PermPic pos={big} perm={D1} nr={36} w={6} />
      </Layer>
      <TexAt x={330} y={490} center tex="\tau(2)=\sigma(\tau(1))" size={50} start={L(0, 0.35)} />
      <TexAt x={330} y={600} center tex="1+2+2=5" size={80} color={OK} start={L(5, 0.3)} />
      <Label x={330} y={730} center size={40} color={MUT} start={L(5, 0.6)} w={560}>3 double swaps + 2 loops</Label>
      {/* branch 1: tau(1)=2 */}
      <TexAt x={690} y={rows[0] - 30} tex="\tau(1)=2" size={54} color={VIO} start={L(1, 0.05)} />
      <TexAt x={1010} y={rows[0] - 85} tex="\tau(2)=1" size={44} start={L(1, 0.5)} />
      <TexAt x={1010} y={rows[0] - 25} tex="\color{#ef4343}{\cancel{\tau(3)=3}}" size={44} start={L(2, 0.1)} />
      <Label x={1240} y={rows[0] - 22} size={34} color={RED} start={L(2, 0.15)}>stays put</Label>
      <TexAt x={1010} y={rows[0] + 35} tex="\tau(3)=4,\ \tau(4)=3" size={44} start={L(2, 0.5)} />
      {/* branch 2: tau(1)=3 */}
      <TexAt x={690} y={rows[1] - 30} tex="\tau(1)=3" size={54} color={VIO} start={L(3, 0.05)} />
      <TexAt x={1010} y={rows[1] - 85} tex="\tau(2)=4" size={44} start={L(3, 0.2)} />
      <TexAt x={1010} y={rows[1] - 25} tex="\tau(3)=1,\ \tau(4)=2" size={44} start={L(3, 0.45)} />
      <TexAt x={1010} y={rows[1] + 35} tex="\tau(3)=2,\ \tau(4)=1" size={44} start={L(3, 0.65)} />
      {/* branch 3: tau(1)=4 */}
      <TexAt x={690} y={rows[2] - 30} tex="\tau(1)=4" size={54} color={VIO} start={L(4, 0.05)} />
      <TexAt x={1010} y={rows[2] - 85} tex="\tau(2)=3" size={44} start={L(4, 0.2)} />
      <TexAt x={1010} y={rows[2] - 25} tex="\tau(3)=1,\ \tau(4)=2" size={44} start={L(4, 0.45)} />
      <TexAt x={1010} y={rows[2] + 35} tex="\tau(3)=2,\ \tau(4)=1" size={44} start={L(4, 0.65)} />
      <Layer>
        <PermPic pos={leaf(1540, rows[0])} perm={D1} nr={20} w={5} gap={24} o={ease(f, L(2, 0.7), 12)} />
        <PermPic pos={leaf(1540, rows[1])} perm={D2} nr={20} w={5} gap={24} o={ease(f, L(3, 0.5), 12)} />
        <PermPic pos={leaf(1760, rows[1])} perm={L1} nr={20} w={5} gap={24} o={ease(f, L(3, 0.7), 12)} />
        <PermPic pos={leaf(1540, rows[2])} perm={L2} nr={20} w={5} gap={24} o={ease(f, L(4, 0.5), 12)} />
        <PermPic pos={leaf(1760, rows[2])} perm={D3} nr={20} w={5} gap={24} o={ease(f, L(4, 0.7), 12)} />
      </Layer>
      <Label x={1540} y={rows[0] + 82} center size={38} weight={900} color={GRN} start={L(2, 0.85)}>1 partner</Label>
      <Label x={1650} y={rows[1] + 82} center size={38} weight={900} color={GRN} start={L(3, 0.9)}>2 partners</Label>
      <Label x={1650} y={rows[2] + 82} center size={38} weight={900} color={GRN} start={L(4, 0.9)}>2 partners</Label>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  void f;
  return (
    <>
      <TexAt x={560} y={150} center tex="3\times5=15" size={96} color={VIO} start={L(0, 0.15)} />
      <Label x={560} y={275} center size={42} color={VIO} start={L(0, 0.25)}>double swaps × partners</Label>
      <TexAt x={1260} y={150} center tex="+\ 18" size={96} color={GRN} start={L(0, 0.6)} />
      <Label x={1260} y={275} center size={42} color={GRN} start={L(0, 0.65)}>from the loops</Label>
      <TexAt x={860} y={380} center tex="15+18=33" size={130} start={L(1, 0.08)} />
      <Badge x={1560} y={440} letter="C" value="33" start={L(1, 0.97)} />
      <Chime start={L(1, 0.97)} />
      <ChoiceRow cx={960} y={680} start={() => -20} hl={f >= L(1, 0.97) ? 2 : -1} hlColor={OK} />
    </>
  );
};

// ---------- Solution 2: the 9 by 9 table ----------
const GX = 560, GY = 215, CS = 66;
const NAMES = ['D1', 'D2', 'D3', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
const cellXY = (r: number, c: number): XY => [GX + c * CS, GY + r * CS];
const B9: XY[] = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) B9.push([r, c]);
const B12: XY[] = [];
for (let k = 0; k < 3; k++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) B12.push([3 + 2 * k + a, 3 + 2 * k + b]);
const B6: XY[] = [0, 1, 2, 3, 4, 5].map((i) => [3 + i, [0, 0, 1, 1, 2, 2][i]] as XY);
const M6: XY[] = B6.map(([r, c]) => [c, r] as XY);
const LEG = ['D_1:\\ 1\\leftrightarrow2,\\ 3\\leftrightarrow4', 'D_2:\\ 1\\leftrightarrow3,\\ 2\\leftrightarrow4', 'D_3:\\ 1\\leftrightarrow4,\\ 2\\leftrightarrow3', 'L_1:\\ 1\\to3\\to2\\to4', 'L_2:\\ 1\\to4\\to2\\to3', 'L_3:\\ 1\\to2\\to3\\to4', 'L_4:\\ 1\\to4\\to3\\to2', 'L_5:\\ 1\\to2\\to4\\to3', 'L_6:\\ 1\\to3\\to4\\to2'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cells = (list: XY[], start: number, fill: string, edge: string, step = 3) =>
    list.map(([r, c], i) => {
      const [x, y] = cellXY(r, c);
      const o = ease(f, start + i * step, 10);
      return <rect key={`${r}-${c}`} x={x + 3} y={y + 3} width={CS - 6} height={CS - 6} rx={10} fill={fill} stroke={edge} strokeWidth={3} opacity={o} />;
    });
  const s6 = L(6, 0.3);
  const mir = M6.map(([r, c], i) => {
    const [sx, sy] = cellXY(B6[i][0], B6[i][1]);
    const [dx, dy] = cellXY(r, c);
    const e = ease(f, s6 + i * 4, 26);
    return <rect key={`m${i}`} x={sx + (dx - sx) * e + 3} y={sy + (dy - sy) * e + 3} width={CS - 6} height={CS - 6} rx={10} fill="rgba(245,159,10,0.38)" stroke={AMB} strokeWidth={3} strokeDasharray="8 5" opacity={ease(f, s6 + i * 4, 6)} />;
  });
  const tag = (y: number, num: string, cap: string, color: string, start: number) => (
    <>
      <Label x={70} y={y} size={96} weight={900} color={color} start={start}>{num}</Label>
      <Label x={175} y={y + 2} size={40} color={MUT} w={330} start={start + 4}>{cap}</Label>
    </>
  );
  return (
    <>
      <Label x={GX + 3 * CS / 2} y={112} center size={36} weight={900} color={VIO} start={L(1, 0.15)}>double swaps</Label>
      <Label x={GX + 3 * CS + 3 * CS} y={112} center size={36} weight={900} color={GRN} start={L(1, 0.3)}>loops</Label>
      {NAMES.map((n, i) => (
        <div key={n}>
          <Label x={GX + i * CS + CS / 2} y={GY - 50} center size={34} weight={900} color={i < 3 ? VIO : GRN} start={L(0, 0.3)}>{n}</Label>
          <div style={{ position: 'absolute', left: GX - 110, top: GY + i * CS + 14, width: 90, textAlign: 'right', fontSize: 34, fontWeight: 900, color: i < 3 ? VIO : GRN, opacity: ease(f, L(0, 0.3), 10) }}>{n}</div>
        </div>
      ))}
      <Layer>
        <rect x={GX} y={GY} width={9 * CS} height={9 * CS} rx={8} fill="#fff" opacity={ease(f, L(0, 0.15), 12)} />
        {range(10).map((i) => (
          <g key={i} opacity={ease(f, L(0, 0.2), 12)}>
            <line x1={GX} y1={GY + i * CS} x2={GX + 9 * CS} y2={GY + i * CS} stroke={i === 3 ? '#8d9ab3' : '#d6dbe8'} strokeWidth={i === 3 ? 5 : 2} />
            <line x1={GX + i * CS} y1={GY} x2={GX + i * CS} y2={GY + 9 * CS} stroke={i === 3 ? '#8d9ab3' : '#d6dbe8'} strokeWidth={i === 3 ? 5 : 2} />
          </g>
        ))}
        {cells(B9, L(2, 0.55), 'rgba(123,97,255,0.5)', VIO)}
        {cells(B12, L(4, 0.38), 'rgba(12,194,129,0.5)', GRN, 4)}
        {cells(B6, L(5, 0.5), 'rgba(245,159,10,0.38)', AMB, 5)}
        {mir}
        {f >= L(8, 0.15) && <line x1={GX} y1={GY} x2={GX + 9 * CS * ease(f, L(8, 0.15), 30)} y2={GY + 9 * CS * ease(f, L(8, 0.15), 30)} stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 10" />}
      </Layer>
      {LEG.map((t, i) => (
        <TexAt key={i} x={1250} y={GY - 4 + i * 66} tex={t} size={40} color={i < 3 ? VIO : GRN} start={L(0, 0.55 + i * 0.04)} end={L(7, 0)} />
      ))}
      {tag(185, '9', '2 double swaps', VIO, L(2, 0.55))}
      {tag(350, '12', 'loop + backward loop', GRN, L(4, 0.38))}
      {tag(515, '6', 'loop + its square', AMB, L(5, 0.5))}
      {tag(680, '6', 'mirror', AMB, L(6, 0.55))}
      {/* L3 aside: a loop turned three times is the loop backward */}
      <Win from={L(3, 0)} to={L(4, 0)}>
        <Layer>
          <PermPic pos={S4(130, 560, 45)} perm={L3} nr={20} w={4} gap={24} />
          <PermPic pos={S4(400, 560, 45)} perm={L4} nr={20} w={4} gap={24} />
        </Layer>
        <TexAt x={265} y={540} center tex="\xrightarrow{\ \times3\ }" size={44} start={L(3, 0.35)} />
        <Label x={265} y={660} center size={34} color={MUT} w={420} start={L(3, 0.5)}>the same loop, backward</Label>
      </Win>
      <TexAt x={1240} y={300} tex="9+12+6+6" size={70} start={L(7, 0.2)} />
      <TexAt x={1240} y={410} tex="=33" size={110} color={OK} start={L(7, 0.55)} />
      <Label x={1240} y={570} size={48} color={VIO} w={600} start={L(8, 0.3)}>a mirror image</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; color?: string; children: React.ReactNode }> = ({ from, to = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: 240, top: 250, width: 1440, height: 540, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)), transform: `translateY(${(1 - ease(f, from, 12)) * 20}px)` }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hl = f < L(1, 0) ? 4 : f < L(3, 0) ? 3 : f < L(5, 0) ? 1 : 0;
  const pic = (cx: number, cy: number, perm: Perm, start: number, extra: Partial<React.ComponentProps<typeof PermPic>> = {}) => (
    <PermPic pos={S4(cx, cy, 75)} perm={perm} nr={26} w={6} o={ease(f, start, 12)} {...extra} />
  );
  return (
    <>
      <ChoiceRow cx={900} y={125} start={() => -20} hl={hl} />
      <PillAt x={1480} y={125} color={OK} soft size={40} start={-20}>✓ C is 33</PillAt>
      {/* E */}
      <TrapCard from={0} to={L(1, 0)}>
        <TexAt x={720} y={30} center tex="9\times5=45" size={100} start={L(0, 0.3)} />
        <Label x={720} y={165} center size={46} color={RED} start={L(0, 0.55)} w={1300}>only double swaps have 5 partners</Label>
        <CheckMark x={1250} y={95} start={L(0, 0.6)} cross />
      </TrapCard>
      <Win to={L(1, 0)}>
        <Layer>
          {pic(700, 590, D1, L(0, 0.62))}
          {pic(1220, 590, L3, L(0, 0.72))}
        </Layer>
        <Label x={700} y={690} center size={40} weight={900} color={VIO} start={L(0, 0.65)}>5 partners</Label>
        <Label x={1220} y={690} center size={40} weight={900} color={GRN} start={L(0, 0.75)}>only 3 partners</Label>
      </Win>
      {/* D */}
      <TrapCard from={L(1, 0)} to={L(3, 0)}>
        <TexAt x={720} y={40} center tex="3\times7+18=21+18=39" size={80} start={L(1, 0.4)} />
        <CheckMark x={1330} y={80} start={L(1, 0.85)} cross />
      </TrapCard>
      <Win from={L(2, 0.1)} to={L(3, 0)}>
        <Layer>
          {pic(780, 590, { 1: 2, 2: 1, 3: 3, 4: 4 }, L(2, 0.2), { ring: [3, 4] })}
          {pic(1140, 590, { 3: 4, 4: 3, 1: 1, 2: 2 }, L(2, 0.35), { ring: [1, 2] })}
        </Layer>
        <Label x={960} y={720} center size={42} color={RED} start={L(2, 0.55)}>two numbers stay put</Label>
      </Win>
      {/* B */}
      <TrapCard from={L(3, 0)} to={L(5, 0)}>
        <TexAt x={720} y={40} center tex="3\times3+18=9+18=27" size={80} start={L(3, 0.4)} />
        <CheckMark x={1330} y={80} start={L(3, 0.85)} cross />
      </TrapCard>
      <Win from={L(4, 0.1)} to={L(5, 0)}>
        <Layer>
          {pic(780, 590, L1, L(4, 0.3), { color: '#b4bccd' })}
          {pic(1140, 590, L2, L(4, 0.45), { color: '#b4bccd' })}
        </Layer>
        <Label x={960} y={720} center size={42} color={RED} start={L(4, 0.6)}>the 2 loops we missed</Label>
      </Win>
      {/* A */}
      <TrapCard from={L(5, 0)}>
        <TexAt x={720} y={60} center tex="3\times5=15" size={100} start={L(5, 0.3)} />
        <Label x={720} y={230} center size={50} color={RED} start={L(5, 0.55)} w={1300}>forgot that <Tex tex="\sigma" size={54} color={RED} /> can be a loop</Label>
        <CheckMark x={1100} y={95} start={L(5, 0.7)} cross />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexAt x={960} y={170} center tex="\{1,2,3,4,5\}\to\{1,2,3,4,5\}" size={90} start={L(0, 0.35)} />
      <Label x={960} y={340} center size={56} weight={900} color={RED} start={L(1, 0.1)}>both shuffles move every number</Label>
      <Label x={960} y={470} center size={60} start={L(1, 0.3)} w={1500}>How many ordered pairs commute?</Label>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const V5: Perm = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 1 };
  const V3: Perm = { 1: 2, 2: 3, 3: 1, 4: 5, 5: 4 };
  const left = P5(500, 470, 175);
  const w0a = P5(500, 440, 150);
  const w0b = P5(1400, 440, 150);
  return (
    <>
      <Win to={L(1, 0)}>
        <Layer>
          <PermPic pos={w0a} perm={V5} nr={38} pf={grow(f, L(0, 0.15), 14)} />
          <PermPic pos={w0b} perm={V3} nr={38} pf={grow(f, L(0, 0.45), 14)} />
        </Layer>
        <Label x={500} y={690} center size={50} weight={900} color={GRN} start={L(0, 0.3)}>five-loop</Label>
        <Label x={1400} y={690} center size={50} weight={900} color={GRN} start={L(0, 0.6)}>three-loop + swap</Label>
      </Win>
      <Win from={L(1, 0)} to={L(3, 0)}>
        <Layer><PermPic pos={left} perm={V5} nr={40} /></Layer>
        <TexAt x={960} y={190} tex="4\times3\times2\times1=24" size={80} start={L(1, 0.35)} />
        <Label x={960} y={310} size={46} color={MUT} start={L(1, 0.55)}>five-loops</Label>
        <TexAt x={960} y={440} tex="\tau(1)\in\{2,3,4,5\}" size={72} start={L(2, 0.15)} />
        <Label x={960} y={570} size={64} weight={900} color={GRN} start={L(2, 0.6)}>4 partners each</Label>
      </Win>
      <Win from={L(3, 0)} to={L(6, 0)}>
        <Layer><PermPic pos={left} perm={V3} nr={40} /></Layer>
      </Win>
      <Win from={L(3, 0)} to={L(5, 0)}>
        <TexAt x={960} y={170} tex="10\times2=20" size={90} start={L(3, 0.45)} />
        <Label x={960} y={290} size={44} color={MUT} start={L(3, 0.55)}>swap pair × direction</Label>
        <Label x={960} y={440} size={52} color={VIO} start={L(4, 0.35)}>triangle: turn 0, 1 or 2 steps</Label>
        <Label x={960} y={540} size={52} color={VIO} start={L(4, 0.6)}>pair: keep or flip</Label>
      </Win>
      <Win from={L(5, 0)} to={L(6, 0)}>
        <TexAt x={940} y={150} tex="1\to2\to3\to1,\ 4\leftrightarrow5" size={52} color={OK} start={L(5, 0.15)} />
        <CheckMark x={1640} y={178} start={L(5, 0.2)} />
        <TexAt x={940} y={250} tex="1\to3\to2\to1,\ 4\leftrightarrow5" size={52} color={OK} start={L(5, 0.35)} />
        <CheckMark x={1640} y={278} start={L(5, 0.4)} />
        <Label x={940} y={400} size={44} color={RED} start={L(5, 0.55)}>turn 0 steps: 1, 2, 3 stay put ✗</Label>
        <Label x={940} y={480} size={44} color={RED} start={L(5, 0.65)}>keep the pair: 4, 5 stay put ✗</Label>
        <Label x={940} y={610} size={64} weight={900} color={GRN} start={L(5, 0.8)}>2 partners each</Label>
      </Win>
      <Win from={L(6, 0)}>
        <TexAt x={960} y={150} center tex="24\times4+20\times2" size={90} start={L(6, 0.12)} />
        <TexAt x={960} y={300} center tex="=96+40" size={90} start={L(6, 0.5)} />
        <TexAt x={960} y={430} center tex="=136" size={90} start={L(6, 0.8)} />
        <Badge x={960} y={640} letter="" value="136" start={L(6, 0.97)} />
        <Chime start={L(6, 0.97)} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const steps: [string, string, string][] = [['1.', 'Sort the shuffles by shape', VIO], ['2.', 'List each shape\'s partners', GRN], ['3.', 'Keep the ones that move every number', RED]];
  return (
    <>
      <div style={{ ...fadeUp(f, L(0, 0.1), 14), position: 'absolute', left: 210, top: 130, width: 1500, height: 420, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }} />
      {steps.map(([n, t, c], i) => (
        <Label key={i} x={290} y={180 + i * 120} size={60} weight={900} color={c} start={L(0, 0.25 + i * 0.22)}>{n} <span style={{ color: C.ink }}>{t}</span></Label>
      ))}
      <div style={{ ...fadeUp(f, L(1, 0.25), 14), position: 'absolute', left: 210, top: 600, width: 1500, height: 190, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
        <Tex tex="\tau(1)\to\tau(2)\to\tau(3)\to\tau(4)" size={76} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-shapes': SolShapes,
  'sol1-loop': SolLoop,
  'sol1-swaps': SolSwaps,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the loop and the double swap, no answer.
export const Thumb: React.FC = () => {
  const R = 92, nr = 28, cy = 340;
  const A = S4(135, cy, R);
  const B = S4(525, cy, R);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Is It', <span key="n" style={{ color: RED }}>45?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} viewBox="0 0 660 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          <PermPic pos={A} perm={L3} nr={nr} w={9} fs={34} />
          <PermPic pos={B} perm={D1} nr={nr} w={9} fs={34} />
        </svg>
        <div style={{ position: 'absolute', left: 330, top: 70, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex="\sigma\tau=\tau\sigma\ ?" size={84} /></div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
