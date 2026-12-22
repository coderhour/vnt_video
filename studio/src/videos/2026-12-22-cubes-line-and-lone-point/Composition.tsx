import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-22-cubes-line-and-lone-point';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const LONE = '#8a3ffc'; // the lone point
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const MINUS = '−';

// ---------- the big map (maths coordinates, y up) ----------
const CX = 450;
const CY = 480;
const HALF = 290;
const mapper = (R: number) => {
  const K = HALF / R;
  return { K, m: (x: number, y: number): Pt => [CX + x * K, CY - y * K] };
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 44, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
const Cross: React.FC<{ p: Pt; size?: number; o: number }> = ({ p, size = 40, o }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={10} strokeLinecap="round">
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );

/** The map card: light grid every R/5, axes through 0, ticks at -R, 0, R. Children are drawn on top (pixel coords). */
const BigMap: React.FC<{
  R?: number;
  line?: number; // draw x + y = c from end to end, progress 0..1
  c?: number;
  marker?: number; // small violet square: where the zoom inset sits
  markerAt?: [number, number];
  children?: React.ReactNode;
  o?: number;
}> = ({ R = 100, line = 0, c = 1, marker = 0, markerAt = [0, 0], children, o = 1 }) => {
  const { K, m } = mapper(R);
  const step = R / 5;
  const grid: number[] = [];
  for (let v = -R + step; v < R; v += step) grid.push(v);
  const a = m(c - R, R);
  const b = m(R, c - R);
  const e: Pt = [a[0] + (b[0] - a[0]) * line, a[1] + (b[1] - a[1]) * line];
  const mk = m(markerAt[0], markerAt[1]);
  const h = 3.5 * K;
  return (
    <Stage>
      <g opacity={o}>
        <rect x={CX - HALF} y={CY - HALF} width={2 * HALF} height={2 * HALF} fill="#fff" />
        {grid.map((v) => (
          <g key={v} stroke={C.line} strokeWidth={2}>
            <line x1={m(v, -R)[0]} y1={m(v, -R)[1]} x2={m(v, R)[0]} y2={m(v, R)[1]} />
            <line x1={m(-R, v)[0]} y1={m(-R, v)[1]} x2={m(R, v)[0]} y2={m(R, v)[1]} />
          </g>
        ))}
        <line x1={CX - HALF} y1={CY} x2={CX + HALF} y2={CY} stroke={C.muted} strokeWidth={3} />
        <line x1={CX} y1={CY - HALF} x2={CX} y2={CY + HALF} stroke={C.muted} strokeWidth={3} />
        <rect x={CX - HALF} y={CY - HALF} width={2 * HALF} height={2 * HALF} fill="none" stroke={C.ink} strokeWidth={6} />
        <Lbl p={[CX - HALF, CY + HALF + 38]} text={`${MINUS}${R}`} size={40} color={C.muted} />
        <Lbl p={[CX, CY + HALF + 38]} text="0" size={40} color={C.muted} />
        <Lbl p={[CX + HALF, CY + HALF + 38]} text={`${R}`} size={40} color={C.muted} />
        <Lbl p={[CX - HALF - 14, CY - HALF]} text={`${R}`} size={40} color={C.muted} anchor="end" />
        <Lbl p={[CX - HALF - 14, CY]} text="0" size={40} color={C.muted} anchor="end" />
        <Lbl p={[CX - HALF - 14, CY + HALF]} text={`${MINUS}${R}`} size={40} color={C.muted} anchor="end" />
        <Lbl p={[CX + HALF - 24, CY - 28]} text="x" size={44} color={C.muted} />
        <Lbl p={[CX + 26, CY - HALF + 26]} text="y" size={44} color={C.muted} />
        {line > 0 && (
          <>
            <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={C.green} strokeWidth={14} opacity={0.28} strokeLinecap="round" />
            <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={C.green} strokeWidth={6} strokeLinecap="round" />
          </>
        )}
        {marker > 0 && <rect x={mk[0] - h} y={mk[1] - h} width={2 * h} height={2 * h} fill="none" stroke={LONE} strokeWidth={3.5} opacity={marker} />}
        {children}
      </g>
    </Stage>
  );
};

// ---------- the zoom inset (integer dots) ----------
const IX = 1600;
const IY = 655;
const U = 54;
const Z0: [number, number] = [0, 0];
const insetMap = (ctr: [number, number]) => (x: number, y: number): Pt => [IX + (x - ctr[0]) * U, IY - (y - ctr[1]) * U];

/** Zoom card. `ctr` = the grid point at its centre; window = ±3 units. Children: (im) => svg, clipped to the card. */
const Inset: React.FC<{ o: number; ctr?: [number, number]; xl?: number[]; yl?: number[]; axes?: boolean; id: string; children?: (im: (x: number, y: number) => Pt) => React.ReactNode }> = ({
  o,
  ctr = Z0,
  xl = [-1, 1],
  yl = [-1, 1],
  axes = true,
  id,
  children,
}) => {
  if (o <= 0) return null;
  const im = insetMap(ctr);
  const half = 3.5 * U;
  const dots: Pt[] = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) dots.push([ctr[0] + i, ctr[1] + j]);
  const ax = im(0, 0);
  return (
    <Stage>
      <g opacity={o}>
        <defs>
          <clipPath id={id}>
            <rect x={IX - half} y={IY - half} width={2 * half} height={2 * half} rx={22} />
          </clipPath>
        </defs>
        <rect x={IX - half} y={IY - half} width={2 * half} height={2 * half} rx={22} fill="#fff" stroke={C.violet} strokeWidth={5} />
        <g clipPath={`url(#${id})`}>
          {axes && (
            <>
              <line x1={IX - half} y1={ax[1]} x2={IX + half} y2={ax[1]} stroke={C.muted} strokeWidth={3} />
              <line x1={ax[0]} y1={IY - half} x2={ax[0]} y2={IY + half} stroke={C.muted} strokeWidth={3} />
            </>
          )}
          {dots.map((p, i) => (
            <circle key={i} cx={im(p[0], p[1])[0]} cy={im(p[0], p[1])[1]} r={5} fill={C.muted} opacity={0.55} />
          ))}
          {children?.(im)}
        </g>
        {xl.map((v) => (
          <Lbl key={`x${v}`} p={[im(v, ctr[1])[0], IY + half - 24]} text={`${v < 0 ? MINUS : ''}${Math.abs(v)}`} size={40} color={C.muted} />
        ))}
        {yl.map((v) => (
          <Lbl key={`y${v}`} p={[IX - half + 12, im(ctr[0], v)[1]]} text={`${v < 0 ? MINUS : ''}${Math.abs(v)}`} size={40} color={C.muted} anchor="start" />
        ))}
        <Lbl p={[IX, IY - half - 30]} text="zoom in" size={40} color={LONE} />
      </g>
    </Stage>
  );
};
/** x + y = c across the whole inset window (dashed or solid). */
const InLine: React.FC<{ im: (x: number, y: number) => Pt; c: number; ctr?: [number, number]; o?: number; dash?: boolean; prog?: number }> = ({ im, c, ctr = Z0, o = 1, dash = false, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const x0 = ctr[0] - 5;
  const x1 = ctr[0] + 5;
  const a = im(x0, c - x0);
  const b = im(x1, c - x1);
  const e: Pt = [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog];
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={C.green} strokeWidth={6} opacity={o} strokeDasharray={dash ? '16 12' : undefined} strokeLinecap="round" />;
};
const InDot: React.FC<{ im: (x: number, y: number) => Pt; p: Pt; color: string; o: number; r?: number; label?: string; lx?: number; ly?: number }> = ({ im, p, color, o, r = 15, label, lx = 0, ly = -40 }) => {
  if (o <= 0) return null;
  const q = im(p[0], p[1]);
  return (
    <>
      <circle cx={q[0]} cy={q[1]} r={r * (0.6 + 0.4 * Math.min(1, o))} fill={color} stroke="#fff" strokeWidth={3} opacity={Math.min(1, o)} />
      {label && <Lbl p={[q[0] + lx, q[1] + ly]} text={label} color={color} size={40} o={o} />}
    </>
  );
};

// ---------- HTML helpers ----------
const PX = 800;
const Rw: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; x?: number; end?: number }> = ({ y, start, tex, size = 52, color = C.ink, x = PX, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ from: number; to?: number; y?: number; x?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, y = 300, x = PX, w = 1000, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, w, start, end, color = C.violet, children, size = 52 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '12px 28px', textAlign: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, end, color, children, size = 48 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', padding: '6px 22px', borderRadius: 999, border: `5px solid ${color}`, background: C.card, fontSize: size, fontWeight: 900, color, transform: `scale(${p})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};
const Glow: React.FC<{ g: number; color: string; children: React.ReactNode }> = ({ g, color, children }) => (
  <div style={{ display: 'inline-block', padding: '6px 22px', borderRadius: 22, border: `6px solid ${g > 0.3 ? color : C.line}`, background: g > 0.3 ? `${color}26` : C.card, boxShadow: g > 0 ? `0 0 ${30 * g}px ${color}99` : 'none' }}>{children}</div>
);
const FactorRow: React.FC<{ y: number; start: number; end?: number; gl?: number; gr?: number }> = ({ y, start, end, gl = 0, gr = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <Glow g={gl} color={C.green}>
        <Tex tex={T`(s-1)`} size={52} />
      </Glow>
      <Glow g={gr} color={LONE}>
        <Tex tex={T`(s^2+s+1-3xy)`} size={52} />
      </Glow>
      <Tex tex={T`=0`} size={52} />
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEndFrame = (scene: Scene, i: number, reveal: number) => Math.max(reveal, at(scene, i, 0.97) - 20);

const EQ = T`x^3+y^3+3xy=1`;

// ---------- scenes ----------
const TW: [number, number, string][] = [
  [40, -39, C.amber],
  [-60, 61, C.blue],
  [10, -9, C.primary],
  [-30, 31, LONE],
  [80, -79, C.amber],
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { m } = mapper(100);
  const q = pop(f, l(1, 0.2));
  return (
    <>
      <BigMap>
        {TW.map(([x, y, col], i) => {
          const p = m(x, y);
          const a = 0.5 + 0.5 * Math.sin(f / 7 + i * 1.9);
          return (
            <g key={i}>
              <circle cx={p[0]} cy={p[1]} r={22 * a} fill={col} opacity={0.22 * a} />
              <circle cx={p[0]} cy={p[1]} r={9} fill={col} opacity={0.3 + 0.7 * a} stroke="#fff" strokeWidth={2} />
            </g>
          );
        })}
      </BigMap>
      <Rw y={230} start={l(0, 0.35)} tex={T`-100\le x\le100,\ \ -100\le y\le100`} size={52} />
      <Rw y={340} start={l(1, 0.05)} tex={EQ} size={72} color={C.violet} />
      <Note from={l(1, 0.05)} y={460} size={52}>
        The secret rule lights points up.
      </Note>
      {q > 0.01 && (
        <div style={{ position: 'absolute', left: 1250, top: 580, fontSize: 320, fontWeight: 900, color: LONE, lineHeight: 1, transform: `scale(${q})`, opacity: Math.min(1, q) }}>?</div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <BigMap />
      <Note from={4} y={140} size={52}>
        Count the ordered pairs <Tex tex={T`(x,y)`} size={52} /> with:
      </Note>
      <Rw y={240} start={8} tex={T`x,\ y\ \text{integers},\quad |x|\le100,\ |y|\le100`} size={52} />
      <Rw y={350} start={14} tex={EQ} size={84} color={C.violet} />
      <Choices x={PX} y={560} start={(i) => [l(3, 0.05), l(3, 0.4), l(3, 0.72), l(4, 0.05), l(4, 0.5)][i]} items={['199', '200', '201', '202', '401']} />
      <div style={{ position: 'absolute', left: PX, top: 480, fontSize: 40, fontWeight: 700, color: C.muted, ...fadeUp(f, l(3, 0)) }}>Choose one:</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pop(f, l(1, 0.0));
  return (
    <>
      <BigMap />
      <Note from={4} y={170} size={54}>
        <Mark on={l(0, 0.45)}>
          <Tex tex={T`x,\ y`} size={54} /> are <b>integers</b>
        </Mark>
      </Note>
      <Note from={10} y={290} size={54}>
        <Mark on={l(0, 0.2)}>
          <Tex tex={EQ} size={74} />
        </Mark>
      </Note>
      <Note from={l(0, 0.55)} y={450} size={50} color={C.muted}>
        the two cubes + 3xy make exactly 1
      </Note>
      {p > 0.01 && (
        <div style={{ position: 'absolute', left: CX, top: CY, transform: `translate(-50%,-50%) scale(${p})`, whiteSpace: 'nowrap', background: C.card, border: `7px solid ${LONE}`, borderRadius: 999, padding: '14px 38px', fontSize: 64, fontWeight: 900, color: LONE, boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>
          40,000+ points
        </div>
      )}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <BigMap />
    <Countdown scene={scene} seconds={5} x={1400} y={400} tick={TICK} />
    <Rw y={640} start={4} tex={EQ} size={72} color={C.violet} />
    <Rw y={760} start={8} tex={T`|x|,|y|\le100`} size={52} />
  </>
);

const SolTry: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const io = ease(f, 0, 14);
  const p0 = pop(f, l(0, 0.35));
  const p1 = pop(f, l(1, 0.3));
  return (
    <>
      <BigMap marker={io} />
      <Inset o={io} id="z-try">
        {(im) => (
          <>
            <InLine im={im} c={1} dash prog={ease(f, l(2, 0.35), 24)} o={ease(f, l(2, 0.35), 4)} />
            <InDot im={im} p={[0, 1]} color={C.green} o={p0} label="(0, 1)" lx={70} ly={-30} />
            <InDot im={im} p={[2, -1]} color={C.green} o={p1} label="(2, −1)" lx={-34} ly={44} />
            {l(2, 0.8) < 9e9 && (
              <>
                <InDot im={im} p={[-1, 2]} color={C.green} o={ease(f, l(2, 0.55), 8)} r={9} />
                <InDot im={im} p={[1, 0]} color={C.green} o={ease(f, l(2, 0.6), 8)} r={9} />
              </>
            )}
          </>
        )}
      </Inset>
      <Rw y={500} x={830} start={l(0, 0.55)} tex={T`0+1+0=1`} size={60} color="#12843b" />
      <Rw y={620} x={830} start={l(1, 0.45)} tex={T`8-1-6=1`} size={60} color="#12843b" />
      <Rw y={240} start={l(2, 0.3)} tex={T`x+y=1`} size={110} color={C.green} />
      <Note from={l(2, 0.3)} y={400} size={46} color={C.muted}>
        every time
      </Note>
    </>
  );
};

const SumRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const st = Array.from({ length: 9 }, (_, i) => l(i, 0.1));
  const scroll = [4, 5, 6, 7, 8].reduce((a, i) => a + ease(f, st[i], 16), 0);
  const row = (i: number, node: React.ReactNode, tag?: React.ReactNode) => {
    const r = i - scroll;
    const y = 150 + r * 175;
    const o = ease(f, st[i], 12) * clamp01(1 + r);
    if (o <= 0.01) return null;
    return (
      <div key={i} style={{ position: 'absolute', left: PX, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, st[i], 14)) * 24}px)` }}>
        {node}
        {tag}
      </div>
    );
  };
  const tex = (s: string, color?: string) => <Tex tex={s} size={52} color={color} />;
  const bk = ease(f, l(2, 0.0), 14);
  const dv = ease(f, l(8, 0.55), 12);
  return (
    <>
      <BigMap o={0.55} />
      {row(0, tex(T`s=x+y`))}
      {row(
        1,
        tex(T`s^3=x^3+\textcolor{#f59f0a}{\underbrace{3x^2y+3xy^2}}+y^3`),
        <div style={{ position: 'absolute', left: 340, top: 100, opacity: bk, whiteSpace: 'nowrap', color: C.amber }}>
          <Tex tex={T`3xy\cdot s`} size={50} color={C.amber} />
        </div>,
      )}
      {row(2, tex(T`s^3=x^3+y^3+\textcolor{#f59f0a}{3xy\cdot s}`))}
      {row(3, tex(T`x^3+y^3=s^3-3xys`))}
      {row(4, tex(T`s^3-3xys+3xy=1`))}
      {row(5, tex(T`s^3-1=3xy(s-1)`))}
      {row(6, tex(T`s^3-1=(s-1)(s^2+s+1)`))}
      {row(
        7,
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ padding: '6px 22px', borderRadius: 22, border: `6px solid ${C.green}`, background: 'rgba(33,196,93,0.12)' }}>{tex(T`(s-1)`)}</div>
          <div style={{ padding: '6px 22px', borderRadius: 22, border: `6px solid ${LONE}`, background: 'rgba(138,63,252,0.10)' }}>{tex(T`(s^2+s+1-3xy)`)}</div>
          {tex(T`=0`)}
        </div>,
      )}
      {row(
        8,
        <div style={{ position: 'relative', display: 'inline-block', color: C.red }}>
          {tex(T`\div\,(s-1)`, C.red)}
          <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 9, borderRadius: 5, background: C.red, transform: `scaleX(${dv})`, transformOrigin: 'left center' }} />
        </div>,
      )}
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lineProg = ease(f, l(0, 0.35), 50);
  const io = ease(f, l(8, 0.0), 14);
  const lp = pop(f, l(8, 0.4));
  const tg = (i: number) => l(3, [0.08, 0.38, 0.72][i]);
  return (
    <>
      <BigMap line={lineProg} marker={io}>
        {null}
      </BigMap>
      <FactorRow y={140} start={0} gl={ease(f, l(0, 0.1), 14) * (1 - ease(f, l(1, 0.0), 14))} gr={ease(f, l(1, 0.05), 14)} />
      <Rw y={290} start={l(0, 0.4)} end={l(1, 0.0)} tex={T`s=1\ \Rightarrow\ x+y=1`} color="#12843b" size={56} />
      <Rw y={290} start={l(1, 0.15)} end={l(3, 0)} tex={T`s^2+s+1=3xy`} />
      <Rw y={410} start={l(1, 0.6)} end={l(3, 0)} tex={T`(x+y)^2+(x+y)+1=3xy`} />
      <Rw y={530} start={l(2, 0.1)} end={l(3, 0)} tex={T`x^2-xy+y^2+x+y+1=0`} />
      <Rw y={290} start={l(3, 0.05)} end={l(7, 0)} tex={T`x^2+(1-y)x+(y^2+y+1)=0`} />
      <Pillx x={PX} y={395} start={tg(0)} end={l(7, 0)} color={C.blue}>
        <Tex tex={T`a=1`} size={48} />
      </Pillx>
      <Pillx x={PX + 215} y={395} start={tg(1)} end={l(7, 0)} color={C.amber}>
        <Tex tex={T`b=1-y`} size={48} />
      </Pillx>
      <Pillx x={PX + 530} y={395} start={tg(2)} end={l(7, 0)} color={C.violet}>
        <Tex tex={T`c=y^2+y+1`} size={48} />
      </Pillx>
      <Rw y={520} start={l(4, 0.2)} end={l(7, 0)} tex={T`b^2-4ac=(1-y)^2-4(y^2+y+1)\ge0`} size={44} />
      <Rw y={635} start={l(5, 0.3)} end={l(7, 0)} tex={T`=-3y^2-6y-3=-3(y+1)^2`} />
      <Rw y={750} x={860} start={l(6, 0.15)} end={l(7, 0)} tex={T`\le0,\ \text{so it must be }0,\ \text{so }y=-1`} color={C.red} />
      <Rw y={290} start={l(7, 0.1)} tex={T`x^2+2x+1=(x+1)^2=0`} />
      <Rw y={410} start={l(7, 0.7)} tex={T`x=-1,\ \ y=-1`} color={LONE} size={60} />
      <Inset o={io} id="z-cases">
        {(im) => (
          <>
            <InLine im={im} c={1} o={0.9} />
            <InDot im={im} p={[-1, -1]} color={LONE} o={lp} r={17} label="(−1, −1)" lx={0} ly={46} />
          </>
        )}
      </Inset>
      <Rw y={560} x={830} start={l(8, 0.45)} tex={T`-1-1+3=1`} size={56} color={LONE} />
      <Pillx x={830} y={670} start={l(8, 0.7)} color={LONE}>
        a lone point
      </Pillx>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { m } = mapper(100);
  const e1 = pop(f, l(1, 0.3));
  const e2 = pop(f, l(1, 0.65));
  const io = ease(f, l(3, 0.0), 14);
  const ans = l(4, 0.25);
  const badge = l(4, 0.6);
  const A = m(-99, 100);
  const B = m(100, -99);
  return (
    <>
      <BigMap line={1} marker={io}>
        <Dot p={A} color={C.green} r={10} o={e1} />
        <Dot p={B} color={C.green} r={10} o={e2} />
        <Lbl p={[A[0] - 36, 148]} text="(−99, 100)" size={40} color="#12843b" anchor="start" o={ease(f, l(1, 0.3), 8)} />
        <Lbl p={[B[0] + 16, B[1] + 2]} text="(100, −99)" size={40} color="#12843b" anchor="start" o={ease(f, l(1, 0.65), 8)} />
      </BigMap>
      <Rw y={170} start={l(0, 0.3)} end={l(2, 0)} tex={T`y=1-x,\ \ y\le100`} />
      <Rw y={290} start={l(1, 0.3)} end={l(2, 0)} tex={T`-99\le x\le100`} color="#12843b" />
      <Rw y={170} start={l(2, 0.1)} tex={T`-99,\ldots,0\ \to\ 100`} />
      <Rw y={285} start={l(2, 0.5)} tex={T`1,\ldots,100\ \to\ 100`} />
      <Rw y={400} start={l(2, 0.82)} tex={T`100+100=200`} color="#12843b" size={60} />
      <Inset o={io} id="z-count">
        {(im) => (
          <>
            <InLine im={im} c={1} o={0.9} />
            <InDot im={im} p={[-1, -1]} color={LONE} o={ease(f, l(3, 0.1), 10)} r={17} label="(−1, −1)" lx={0} ly={46} />
          </>
        )}
      </Inset>
      <Rw y={520} x={820} start={l(3, 0.25)} end={l(4, 0.1)} tex={T`-1+(-1)=-2\ne1`} size={48} color={LONE} />
      <Note from={l(3, 0.55)} to={l(4, 0.1)} y={620} x={830} w={560} size={44} color={C.muted}>
        so it is off the line
      </Note>
      <Rw y={510} x={830} start={ans} tex={T`200+1=201`} size={68} color="#12843b" />
      <Box x={1000} y={640} w={380} start={badge} color={C.green}>
        Choice <span style={{ color: '#12843b' }}>C</span> ✓
      </Box>
      <Confetti x={1190} y={700} start={badge} seed={7} />
      <Chime at={lineEndFrame(scene, 4, badge)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const AM = '#f59f0a';
  const lineP = ease(f, l(5, 0.3), 40);
  return (
    <>
      <BigMap line={lineP} o={0.9} />
      <Rw y={140} x={780} start={l(0, 0.55)} end={l(6, 0)} tex={T`a^3+b^3+c^3-3abc=(a+b+c)\times\left[\ \dots\ \right]`} size={50} />
      <Rw y={260} x={780} start={l(1, 0.3)} end={l(6, 0)} tex={T`\left[\ \dots\ \right]=\dfrac12\left[(a-b)^2+(b-c)^2+(c-a)^2\right]`} size={50} />
      <Rw y={410} start={l(2, 0.4)} end={l(6, 0)} tex={T`x^3+y^3+\textcolor{#7b61ff}{3xy}\ \textcolor{#f59f0a}{-1}=0`} size={64} />
      <Rw y={540} start={l(3, 0.15)} end={l(4, 0.0)} tex={T`\textcolor{#f59f0a}{-1=(-1)^3}`} size={56} />
      <Rw y={650} start={l(3, 0.55)} end={l(4, 0.0)} tex={T`\textcolor{#7b61ff}{3xy}=-3\cdot x\cdot y\cdot\textcolor{#f59f0a}{(-1)}`} size={56} />
      {[
        ['a=x', C.blue],
        ['b=y', C.green],
        ['c=-1', AM],
      ].map(([t, col], i) => (
        <Pillx key={i} x={PX + i * 250} y={560} start={l(4, 0.15 + i * 0.22)} end={l(6, 0)} color={col}>
          <Tex tex={t} size={52} />
        </Pillx>
      ))}
      <Rw y={680} start={l(5, 0.1)} end={l(6, 0)} tex={T`(x+y-1)=0\ \Rightarrow\ x+y=1`} color="#12843b" size={56} />
      {[T`(x-y)^2=0`, T`(y+1)^2=0`, T`(-1-x)^2=0`].map((t, i) => (
        <Box key={i} x={PX - 40 + i * 365} y={190} start={l(6, 0.1 + i * 0.2)} color={C.violet} size={48}>
          <Tex tex={t} size={44} />
        </Box>
      ))}
      <Rw y={340} start={l(6, 0.8)} tex={T`x=y=-1`} color={LONE} size={72} />
      <Box x={PX} y={560} w={940} start={l(7, 0.45)} color={C.violet} size={50}>
        cubes + 3 · product <span style={{ color: C.violet }}>→</span> find <span style={{ color: AM }}>c</span>
      </Box>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; tex: string; sub: string }> = ({ y, start, tex, sub }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 560, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '10px 24px', transform: `scale(${p})`, transformOrigin: 'left center', boxShadow: '0 8px 24px rgba(239,67,67,0.15)' }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={54} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.red }}>{sub}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { m } = mapper(100);
  const B = m(100, -99);
  const flash = 0.5 + 0.5 * Math.sin(f / 5);
  const bOn = ease(f, l(0, 0.3), 8) * (1 - ease(f, l(1, 0.0), 10));
  const aOn = ease(f, l(1, 0.35), 8) * (1 - ease(f, l(2, 0.0), 10));
  const dOn = ease(f, l(2, 0.1), 12) * (1 - ease(f, l(4, 0.0), 12));
  const eOn = ease(f, l(4, 0.0), 12);
  const nOn = bOn;
  const Cn: [number, number] = [-98, 99];
  const arrow = ease(f, l(5, 0.3), 18);
  return (
    <>
      <BigMap line={1} marker={Math.max(nOn, eOn)} markerAt={[0, 0]}>
        <circle cx={m(-1, -1)[0]} cy={m(-1, -1)[1]} r={14 + 10 * flash} fill="none" stroke={LONE} strokeWidth={4} opacity={bOn} />
        <Dot p={B} color={C.green} r={10} o={aOn} />
        <Cross p={B} size={44} o={aOn} />
        <Lbl p={[B[0] + 34, B[1] + 2]} text="(100, −99)" size={40} color={C.red} anchor="start" o={aOn} />
        {dOn > 0 && (
          <rect x={m(Cn[0], Cn[1])[0] - 10} y={m(Cn[0], Cn[1])[1] - 10} width={20} height={20} fill="none" stroke={LONE} strokeWidth={3.5} opacity={dOn} />
        )}
      </BigMap>
      <TrapCard y={150} start={l(0, 0.1)} tex={T`200+0=200`} sub="forgot the lone point" />
      <TrapCard y={310} start={l(1, 0.1)} tex={T`200-1=199`} sub="dropped an end" />
      <TrapCard y={470} start={l(2, 0.2)} tex={T`201+1=202`} sub="x = −100 isn't allowed" />
      <TrapCard y={630} start={l(4, 0.1)} tex={T`2\times200+1=401`} sub="doubled the line" />
      <Inset o={bOn + eOn} id="z-trap1">
        {(im) => (
          <>
            <InLine im={im} c={1} o={0.9} />
            <InDot im={im} p={[-1, -1]} color={LONE} o={bOn * (0.4 + 0.6 * flash) + 0.001} r={17} label="(−1, −1)" lx={0} ly={46} />
            <InDot im={im} p={[2, -1]} color={C.green} o={eOn} label="(2, −1)" lx={10} ly={46} />
            <InDot im={im} p={[-1, 2]} color={C.green} o={eOn} label="(−1, 2)" lx={-4} ly={-42} />
            {arrow > 0 && (
              <g opacity={arrow} stroke={C.red} strokeWidth={7} fill="none" strokeLinecap="round">
                <path d={`M ${im(-0.6, 2.3)[0]} ${im(-0.6, 2.3)[1]} Q ${im(2.2, 2.2)[0]} ${im(2.2, 2.2)[1]} ${im(2.3, -0.6)[0]} ${im(2.3, -0.6)[1]}`} />
                <path d={`M ${im(-0.6, 2.3)[0] + 18} ${im(-0.6, 2.3)[1] - 14} L ${im(-0.6, 2.3)[0]} ${im(-0.6, 2.3)[1]} L ${im(-0.6, 2.3)[0] + 18} ${im(-0.6, 2.3)[1] + 14}`} />
                <path d={`M ${im(2.3, -0.6)[0] - 14} ${im(2.3, -0.6)[1] - 18} L ${im(2.3, -0.6)[0]} ${im(2.3, -0.6)[1]} L ${im(2.3, -0.6)[0] + 14} ${im(2.3, -0.6)[1] - 18}`} />
              </g>
            )}
          </>
        )}
      </Inset>
      <Inset o={dOn} ctr={Cn} xl={[-98]} yl={[98]} axes={false} id="z-trap2">
        {(im) => {
          const edgeX = im(-100, 0)[0];
          const edgeY = im(0, 100)[1];
          const P = im(-100, 101);
          const left = IX - 3.5 * U;
          const top = IY - 3.5 * U;
          return (
            <>
              <rect x={left} y={top} width={edgeX - left} height={2 * 3.5 * U} fill={C.red} opacity={0.08} />
              <rect x={left} y={top} width={2 * 3.5 * U} height={edgeY - top} fill={C.red} opacity={0.08} />
              <line x1={edgeX} y1={top} x2={edgeX} y2={top + 7 * U} stroke={C.ink} strokeWidth={6} />
              <line x1={left} y1={edgeY} x2={left + 7 * U} y2={edgeY} stroke={C.ink} strokeWidth={6} />
              <InLine im={im} c={1} ctr={Cn} dash o={0.9} />
              {[-99, -98, -97].map((x) => (
                <InDot key={x} im={im} p={[x, 1 - x]} color={C.green} o={1} r={11} />
              ))}
              <circle cx={P[0]} cy={P[1]} r={15} fill={C.red} stroke="#fff" strokeWidth={3} opacity={ease(f, l(3, 0.2), 8)} />
              <Cross p={P} size={30} o={ease(f, l(3, 0.45), 8)} />
              <Lbl p={[P[0] + 24, P[1] - 36]} text="(−100, 101)" size={38} color={C.red} anchor="start" o={ease(f, l(3, 0.3), 8)} />
            </>
          );
        }}
      </Inset>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <BigMap R={50} />
      <Note from={4} y={150} size={52}>
        Your turn!
      </Note>
      <Rw y={270} start={l(0, 0.45)} tex={T`|x|,|y|\le50`} size={60} />
      <Rw y={400} start={l(1, 0.05)} tex={T`x^3+y^3+6xy=8`} size={90} color={C.violet} />
      <Note from={l(1, 0.5)} y={560} size={48} color={C.muted}>
        How many pairs?
      </Note>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <BigMap R={50} />
    <Countdown scene={scene} seconds={5} x={1400} y={400} tick={TICK} />
    <Rw y={640} start={4} tex={T`x^3+y^3+6xy=8`} size={72} color={C.violet} />
    <Rw y={760} start={8} tex={T`|x|,|y|\le50`} size={52} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const { m } = mapper(50);
  const A = m(-48, 50);
  const B = m(50, -48);
  const lineP = ease(f, l(1, 0.35), 40);
  const io = ease(f, l(1, 0.0), 14);
  const lp = pop(f, l(1, 0.65));
  const e = ease(f, l(2, 0.3), 8);
  const reveal = l(3, 0.35);
  return (
    <>
      <BigMap R={50} c={2} line={lineP} marker={io}>
        <Dot p={A} color={C.green} r={10} o={pop(f, l(2, 0.3))} />
        <Dot p={B} color={C.green} r={10} o={pop(f, l(2, 0.5))} />
        <Lbl p={[A[0] - 36, 148]} text="(−48, 50)" size={40} color="#12843b" anchor="start" o={e} />
        <Lbl p={[B[0] + 16, B[1] + 2]} text="(50, −48)" size={40} color="#12843b" anchor="start" o={ease(f, l(2, 0.5), 8)} />
      </BigMap>
      <Rw y={170} start={l(0, 0.3)} tex={T`8=2^3\ \Rightarrow\ c=-2`} />
      <Rw y={290} start={l(0, 0.6)} tex={T`6xy=-3\cdot x\cdot y\cdot(-2)`} />
      <Rw y={410} start={l(1, 0.15)} tex={T`x+y=2`} color="#12843b" size={60} />
      <Pillx x={830} y={505} start={l(1, 0.6)} color={LONE} size={44}>
        lone point (−2, −2)
      </Pillx>
      <Inset o={io} id="z-var">
        {(im) => (
          <>
            <InLine im={im} c={2} o={0.9} />
            <InDot im={im} p={[-2, -2]} color={LONE} o={lp} r={17} label="(−2, −2)" lx={100} ly={0} />
          </>
        )}
      </Inset>
      <Rw y={605} x={830} start={l(2, 0.35)} tex={T`-48,\ldots,50\ \to\ 99`} size={52} />
      <Rw y={695} x={985} start={reveal} tex={T`99+1=100`} size={56} color="#12843b" />
      <Chime at={lineEndFrame(scene, 3, reveal)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={170} y={170} w={1100} start={l(0, 0.3)} color={C.violet} size={50}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
          <Tex tex={T`a^3+b^3+c^3-3abc=(a+b+c)`} size={50} />
          <Tex tex={T`\times\ \dfrac12\left[(a-b)^2+(b-c)^2+(c-a)^2\right]`} size={50} />
        </div>
      </Box>
      <Box x={170} y={460} w={800} start={l(1, 0.15)} color={C.green} size={54}>
        zero only when <Tex tex={T`a=b=c`} size={54} />
      </Box>
      <Box x={1010} y={460} w={740} start={l(1, 0.6)} color={LONE} size={54}>
        a line + one lone point
      </Box>
      <div style={{ position: 'absolute', left: 170, top: 640, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, l(1, 0.7)) }}>
        Hunt for the hidden third cube.
      </div>
      <SignOff start={l(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-try': SolTry,
  'sol1-sum': SumRows,
  'sol1-cases': Cases,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the map square, the equation above it, a few lit dots along x + y = 1 and a "?".
export const Thumb: React.FC = () => {
  const pts: Pt[] = [-3, -2, -1, 0, 1, 2].map((k) => [330 + k * 46, 270 + k * 46] as Pt);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="a" style={{ color: C.red }}>200?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <text x={340} y={64} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={62} fill={C.violet}>
          x³ + y³ + 3xy = 1
        </text>
        <rect x={80} y={120} width={520} height={500} rx={8} fill="#fff" stroke={C.ink} strokeWidth={8} />
        {[1, 2, 3, 4].map((i) => (
          <g key={i} stroke={C.line} strokeWidth={3}>
            <line x1={80 + i * 104} y1={120} x2={80 + i * 104} y2={620} />
            <line x1={80} y1={120 + i * 100} x2={600} y2={120 + i * 100} />
          </g>
        ))}
        <line x1={340} y1={120} x2={340} y2={620} stroke={C.muted} strokeWidth={4} />
        <line x1={80} y1={370} x2={600} y2={370} stroke={C.muted} strokeWidth={4} />
        {pts.map((p, i) => (
          <circle key={i} cx={p[0] + 6} cy={p[1] + 60 - 10} r={20} fill={C.green} stroke="#fff" strokeWidth={4} />
        ))}
        <text x={470} y={235} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={170} fill={C.red}>
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
