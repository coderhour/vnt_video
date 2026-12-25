import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-12-24-diagonal-12-by-9';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GT = 'rgba(12, 194, 129, 0.34)';
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;

// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};

// ---------- geometry ----------
type Geo = { W: number; H: number; u: number; ox: number; oy: number };
const G12: Geo = { W: 12, H: 9, u: 68, ox: 160, oy: 830 };
const G25: Geo = { W: 25, H: 10, u: 40, ox: 100, oy: 740 };
const gx = (g: Geo, x: number) => g.ox + g.u * x;
const gy = (g: Geo, y: number) => g.oy - g.u * y;
/** Cell (i, j) = [i, i+1] x [j, j+1] is crossed by the diagonal of an a by b rectangle (exact, integers). */
const crossed = (i: number, j: number, a: number, b: number) => b * i < a * (j + 1) && a * j < b * (i + 1);
const cellsOf = (a: number, b: number) => range(b).flatMap((j) => range(a).filter((i) => crossed(i, j, a, b)).map((i) => ({ i, j })));
const PX = 1080; // right panel x for the 12 by 9 scenes
const VPX = 1150; // right panel x for the 25 by 10 scenes

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row built piece by piece: each part appears at its own frame. */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 64, gap = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bump = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 26) * Math.PI)) * (f >= pulse && f < pulse + 26 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${1 + 0.28 * bump})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = C.green, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the grid figure (drawn to scale, like grid paper) ----------
type Shade = { i: number; j: number; start: number; color?: string };
const GridFig: React.FC<{ g: Geo; diagW?: number; diagColor?: string; shade?: Shade[]; gridPulse?: number; children?: React.ReactNode }> = ({ g, diagW = 3.5, diagColor = GRN, shade = [], gridPulse, children }) => {
  const f = useCurrentFrame();
  const x0 = gx(g, 0), x1 = gx(g, g.W), y0 = gy(g, 0), y1 = gy(g, g.H);
  const bump = gridPulse === undefined || f < gridPulse || f >= gridPulse + 36 ? 0 : Math.sin(((f - gridPulse) / 36) * Math.PI);
  const gw = 1.6 + 3.4 * bump;
  const gcol = bump > 0 ? '#9aa6c4' : '#cfd5e3';
  return (
    <Stage>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#fff" />
      {shade.map((c, k) => {
        const p = ease(f, c.start, 10);
        return p > 0 ? <rect key={k} x={gx(g, c.i)} y={gy(g, c.j + 1)} width={g.u} height={g.u} fill={c.color ?? GT} opacity={p} /> : null;
      })}
      {range(g.W + 1).map((i) => <line key={`v${i}`} x1={gx(g, i)} y1={y0} x2={gx(g, i)} y2={y1} stroke={gcol} strokeWidth={gw} />)}
      {range(g.H + 1).map((j) => <line key={`h${j}`} x1={x0} y1={gy(g, j)} x2={x1} y2={gy(g, j)} stroke={gcol} strokeWidth={gw} />)}
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="none" stroke="#6b7385" strokeWidth={4.5} />
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={diagColor} strokeWidth={diagW} strokeLinecap="round" />
      {children}
    </Stage>
  );
};

/** "12" under the grid, "9" beside it. `wide` swaps in the words from that frame. */
const SideLabels: React.FC<{ g: Geo; start?: number; end?: number; pulse?: number; wide?: number; dy?: number }> = ({ g, start = 6, end = INF, pulse, wide, dy = 0 }) => {
  const f = useCurrentFrame();
  const words = wide !== undefined && f >= wide;
  return (
    <>
      <Label x={(gx(g, 0) + gx(g, g.W)) / 2} y={gy(g, g.H) - 66 + dy} start={start} end={end} size={52} weight={900} pulse={pulse}>{g.W}{words ? ' wide' : ''}</Label>
      <Label x={g.ox - 44} y={(gy(g, 0) + gy(g, g.H)) / 2 - 36} start={start} end={end} size={52} weight={900} pulse={pulse}>{g.H}</Label>
      {words && <Label x={g.ox - 108} y={(gy(g, 0) + gy(g, g.H)) / 2 - 36} start={start} end={end} size={52} weight={900} rot={-90}>tall</Label>}
    </>
  );
};

const CHOICES = ['12', '18', '19', '20', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number; hi?: number; hiStart?: number }> = ({ x, y, start, pulse, hi, hiStart = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const bump = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 24) * Math.PI)) * (f >= pulse && f < pulse + 24 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: ease(f, start, 10), transform: `scale(${1 + 0.1 * bump})`, transformOrigin: '0 0' }}>
      {CHOICES.map((c, i) => {
        const on = hi === i && f >= hiStart;
        return (
          <div key={i} style={{ background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 20px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 36, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <GridFig g={G12} />
      <div style={{ position: 'absolute', left: PX + 20, top: 330, width: 720, textAlign: 'center', fontSize: 80, fontWeight: 900, lineHeight: 1.18, ...fadeUp(f, 8) }}>
        How many squares does the line slice?
      </div>
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const mk = (p: number) => ({ background: `linear-gradient(${GT}, ${GT})`, backgroundSize: `${ease(f, p, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat' as const, borderRadius: 8, padding: '0 4px' });
  const L3 = at(scene, 3);
  const corners: [string, number, number, number][] = [
    ['(0, 0)', 0, 0, wf(scene, 0, 'zero, zero, then')],
    ['(12, 0)', 12, 0, wf(scene, 0, 'then twelve, zero')],
    ['(12, 9)', 12, 9, wf(scene, 0, 'then twelve, nine')],
    ['(0, 9)', 0, 9, wf(scene, 0, 'and zero, nine')],
  ];
  return (
    <>
      <GridFig g={g} gridPulse={wf(scene, 1, 'split into', 2)} diagW={3.5 + 3 * Math.max(0, Math.sin(((f - wf(scene, 1, 'a diagonal', 2)) / 30) * Math.PI)) * (f >= wf(scene, 1, 'a diagonal', 2) && f < wf(scene, 1, 'a diagonal', 2) + 30 ? 1 : 0)}>
        {corners.map(([, x, y, st], k) => (f >= st ? <circle key={k} cx={gx(g, x)} cy={gy(g, y)} r={11 * pop(f, st)} fill={VIO} stroke="#fff" strokeWidth={3} /> : null))}
      </GridFig>
      {corners.map(([t, x, y, st], k) => (
        <Label key={k} x={x === 0 ? gx(g, 0) - 76 : y === 0 ? gx(g, 12) + 14 : gx(g, 12) - 50} y={y === 0 ? gy(g, 0) - 56 : gy(g, 9) - 62} start={st} size={46} color={VIO} weight={900} center={!(x === 12 && y === 0)}>{t}</Label>
      ))}
      <div style={{ position: 'absolute', left: PX, top: 130, width: 790, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 30px', fontSize: 39, fontWeight: 700, lineHeight: 1.34, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, 4) }}>
        A rectangle has corners (0, 0), (12, 0), (12, 9) and (0, 9), and it is split into 1 by 1 grid squares. A diagonal is drawn from (0, 0) to (12, 9).{' '}
        <span style={mk(wf(scene, 2, 'inside of'))}>How many grid squares does the diagonal pass through the inside of?</span>
      </div>
      <ChoiceRow x={PX} y={650} start={L3} pulse={L3 + 4} />
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const L1 = at(scene, 1);
  const cs = 130, ix = 1090, iy = 560; // inset: 2x2 cells, bottom-left at (ix, iy)
  const p = (cx: number, cy: number) => [ix + cs * cx, iy - cs * cy];
  const t2 = at(scene, 2);
  const tIn = wf(scene, 2, 'goes through its inside');
  const tCo = wf(scene, 2, 'just touching');
  const brace = ease(f, L1 + 6, 16);
  return (
    <>
      <GridFig g={g}>
        <g opacity={brace} stroke={VIO} strokeWidth={5} fill="none" strokeLinecap="round">
          <line x1={gx(g, 0)} y1={gy(g, 9) - 10} x2={gx(g, 12)} y2={gy(g, 9) - 10} />
          <line x1={gx(g, 0)} y1={gy(g, 9) - 18} x2={gx(g, 0)} y2={gy(g, 9) - 2} />
          <line x1={gx(g, 12)} y1={gy(g, 9) - 18} x2={gx(g, 12)} y2={gy(g, 9) - 2} />
          <line x1={g.ox - 10} y1={gy(g, 0)} x2={g.ox - 10} y2={gy(g, 9)} />
          <line x1={g.ox - 18} y1={gy(g, 0)} x2={g.ox - 2} y2={gy(g, 0)} />
          <line x1={g.ox - 18} y1={gy(g, 9)} x2={g.ox - 2} y2={gy(g, 9)} />
        </g>
      </GridFig>
      <SideLabels g={g} start={L1 + 4} wide={L1 + 4} dy={-14} />
      {/* generic 2x2 sketch: not part of the real diagonal */}
      <Stage>
        <g opacity={ease(f, t2 + 2, 12)}>
          <rect x={ix} y={iy - 2 * cs} width={2 * cs} height={2 * cs} fill="#fff" />
          <rect x={ix} y={iy - cs} width={cs} height={cs} fill={GT} opacity={ease(f, tIn, 10)} />
          <rect x={ix + cs} y={iy - 2 * cs} width={cs} height={cs} fill={GT} opacity={ease(f, tIn, 10)} />
          {range(3).map((k) => <line key={`a${k}`} x1={ix + k * cs} y1={iy} x2={ix + k * cs} y2={iy - 2 * cs} stroke="#aab2c3" strokeWidth={3} />)}
          {range(3).map((k) => <line key={`b${k}`} x1={ix} y1={iy - k * cs} x2={ix + 2 * cs} y2={iy - k * cs} stroke="#aab2c3" strokeWidth={3} />)}
          <line x1={p(0, 0)[0]} y1={p(0, 0)[1]} x2={p(2, 2)[0]} y2={p(2, 2)[1]} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
          <circle cx={p(1, 1)[0]} cy={p(1, 1)[1]} r={11} fill={RED} opacity={ease(f, tCo, 8)} />
        </g>
      </Stage>
      <CheckMark x={ix + cs / 2 - 35} y={iy - cs / 2 - 35} start={tIn} />
      <CheckMark x={ix + cs * 1.5 - 35} y={iy - cs * 1.5 - 35} start={tIn + 4} />
      {[[1.5, 0.5], [0.5, 1.5]].map(([cx, cy], k) => (
        <svg key={k} style={{ position: 'absolute', left: p(cx, cy)[0] - 30, top: p(cx, cy)[1] - 30 }} width={60} height={60} viewBox="0 0 60 60" opacity={ease(f, tCo + k * 4, 8)}>
          <path d="M8 8 L52 52 M52 8 L8 52" stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
      ))}
      <Label x={ix + 2 * cs + 40} y={iy - 2 * cs + 20} start={tIn} size={48} color={C.green} center={false} w={440}>inside: counts</Label>
      <Label x={ix + 2 * cs + 40} y={iy - 2 * cs + 200} start={tCo} size={48} color={RED} center={false} w={440}>corner only: doesn&apos;t count</Label>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <GridFig g={G12} />
    <SideLabels g={G12} start={0} />
    <Label x={PX} y={100} start={0} size={52} center={false} w={790}>How many squares does the diagonal cut through?</Label>
    <Countdown scene={scene} seconds={5} x={1470} y={490} tick={TICK} />
    <ChoiceRow x={PX} y={730} start={0} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <GridFig g={G25} />
    <SideLabels g={G25} start={0} />
    <Label x={1150} y={100} start={0} size={52} center={false} w={720}>How many squares does the diagonal cut through?</Label>
    <Countdown scene={scene} seconds={5} x={1480} y={500} tick={TICK} />
  </>
);

// ---------- Solution 1: count the crossings ----------
const Sol1Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const t0 = wf(scene, 0, 'ride', 2);
  const tOne = wf(scene, 1, "that's one");
  const L2 = at(scene, 2);
  const tc1 = L2 + 22;
  const tc2 = L2 + 50;
  const t11 = wf(scene, 3, 'the diagonal crosses', 0);
  const t8 = wf(scene, 4, 'it crosses those', 0);
  const tDone = wf(scene, 5, 'done');
  const t20 = wf(scene, 5, 'is twenty');
  const tn11 = wf(scene, 3, 'all eleven', 0);
  // rider: 0 -> x = 1 (first vertical line) -> x = 4/3 (first horizontal line)
  const rx = f < L2 ? 0 : f < tc1 + 8 ? ease(f, L2 + 2, tc1 - L2) : 1 + (1 / 3) * ease(f, tc2 - 16, 24);
  const rider = f >= t0;
  const shade: Shade[] = [
    { i: 0, j: 0, start: tOne },
    { i: 1, j: 0, start: tc1 },
    { i: 1, j: 1, start: tc2 },
  ];
  const vEnd = at(scene, 4) + 10;
  return (
    <>
      <GridFig g={g} diagW={ease(f, t0, 12) * 3 + 3.5} shade={shade}>
        {range(11).map((k) => {
          const p = ease(f, t11 + k * 3, 8);
          return p > 0 ? <line key={`v${k}`} x1={gx(g, k + 1)} y1={gy(g, 0)} x2={gx(g, k + 1)} y2={gy(g, 9)} stroke={VIO} strokeWidth={5} opacity={p * (f < vEnd ? 0.95 : 0.35)} /> : null;
        })}
        {range(8).map((k) => {
          const p = ease(f, t8 + k * 4, 8);
          return p > 0 ? <line key={`h${k}`} x1={gx(g, 0)} y1={gy(g, k + 1)} x2={gx(g, 12)} y2={gy(g, k + 1)} stroke={BLU} strokeWidth={5} opacity={p} /> : null;
        })}
        {rider && <circle cx={gx(g, rx)} cy={gy(g, 0.75 * rx)} r={13} fill={AMB} stroke="#fff" strokeWidth={3.5} opacity={ease(f, t0, 8)} />}
      </GridFig>
      <SideLabels g={g} start={0} />
      <Label x={gx(g, 1) + 24} y={gy(g, 0.75) - 100} start={tc1} end={tc2 - 2} size={52} color={VIO} weight={900}>+1</Label>
      <Label x={gx(g, 1.33) + 40} y={gy(g, 1) - 100} start={tc2} end={tc2 + 40} size={52} color={VIO} weight={900}>+1</Label>
      <Build x={PX} y={200} size={72} parts={[['1', tOne], [T`+\,11`, tn11], [T`+\,8`, wf(scene, 4, 'those too', 0)], [T`=\,20`, t20]]} />
      <Label x={PX} y={320} start={t11} size={52} color={VIO} center={false} weight={900}>11 vertical lines</Label>
      <Label x={PX} y={400} start={t8} size={52} color={BLU} center={false} weight={900}>8 horizontal lines</Label>
      <Chip x={PX} y={540} start={tDone} color={AMB} size={56}>Not quite!</Chip>
      <Label x={PX + 400} y={520} start={tDone} size={110} color={AMB} weight={900} center={false}>?</Label>
    </>
  );
};

// ---------- Solution 1: grid points ----------
const PTS = [4, 8].map((x) => ({ x, y: (3 * x) / 4 }));
const Sol1Points: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const tPt = wf(scene, 0, 'two lines meet');
  const tFlash = wf(scene, 1, 'crosses two lines');
  const tOnce = wf(scene, 1, 'only one new');
  const tTwice = wf(scene, 1, 'we counted');
  const tUp = wf(scene, 2, 'the diagonal climbs');
  const tAcross = wf(scene, 2, 'while it goes');
  const tDiv = wf(scene, 3, 'divide both');
  const tBy = wf(scene, 3, 'by three');
  const tBig = wf(scene, 3, 'the biggest');
  const t3up = wf(scene, 3, 'three up');
  const tNoF = L4 + 4;
  const tWhole = wf(scene, 4, 'so its height');
  const tAt = wf(scene, 5, "that's at", 0);
  const dotT = [wf(scene, 5, 'four and'), wf(scene, 5, 'eight')];
  const tTwo = wf(scene, 5, 'two grid points');
  const t20 = L6 + 6;
  const t18 = L7 + 6;
  const gone = L6; // panel clears when line 6 starts
  // zoom inset: patch of 2 x 2 cells around the grid point (4, 3), 140 px per cell
  const ps = 140, pxx = PX, pyy = 520;
  const P = (x: number, y: number) => [pxx + ps * (x - 3), pyy - ps * (y - 2)];
  const insetEnd = L2;
  const shade: Shade[] = f >= t18 ? cellsOf(12, 9).map(({ i, j }) => ({ i, j, start: t18 + Math.floor(i / 4) * 9 + (i % 4) })) : [];
  return (
    <>
      <GridFig g={g} diagW={6.5} shade={shade}>
        <circle cx={gx(g, 4)} cy={gy(g, 3)} r={32} fill="none" stroke={AMB} strokeWidth={5} opacity={ease(f, tPt, 8) * (1 - ease(f, insetEnd, 8))} />
        {/* across and up arrows */}
        <g opacity={ease(f, tUp, 10) * (1 - ease(f, L3, 8))} stroke={VIO} strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={gx(g, 0)} y1={gy(g, 9) - 34} x2={gx(g, 12) - 6} y2={gy(g, 9) - 34} />
          <path d={`M ${gx(g, 12) - 28} ${gy(g, 9) - 50} L ${gx(g, 12) - 4} ${gy(g, 9) - 34} L ${gx(g, 12) - 28} ${gy(g, 9) - 18}`} />
        </g>
        <g opacity={ease(f, tUp, 10) * (1 - ease(f, L3, 8))} stroke={BLU} strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={gx(g, 12) + 26} y1={gy(g, 0)} x2={gx(g, 12) + 26} y2={gy(g, 9) + 6} />
          <path d={`M ${gx(g, 12) + 10} ${gy(g, 9) + 28} L ${gx(g, 12) + 26} ${gy(g, 9) + 4} L ${gx(g, 12) + 42} ${gy(g, 9) + 28}`} />
        </g>
        {/* step triangle: 4 across, 3 up */}
        <g opacity={ease(f, t3up, 10) * (1 - ease(f, tAt, 8))} stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M ${gx(g, 0)} ${gy(g, 0)} L ${gx(g, 4)} ${gy(g, 0)} L ${gx(g, 4)} ${gy(g, 3)}`} />
        </g>
        {PTS.map((p, k) => {
          const s = pop(f, dotT[k]);
          return f >= dotT[k] ? <circle key={k} cx={gx(g, p.x)} cy={gy(g, p.y)} r={14 * s} fill={VIO} stroke="#fff" strokeWidth={3.5} /> : null;
        })}
      </GridFig>
      <Label x={gx(g, 2)} y={gy(g, 0) - 66} start={t3up} end={tAt} size={52} color={AMB}>4</Label>
      <Label x={gx(g, 4) + 40} y={gy(g, 1.5) - 30} start={t3up} end={tAt} size={52} color={AMB} center={false}>3</Label>
      {PTS.map((p, k) => (
        <Label key={k} x={gx(g, p.x) + 20} y={gy(g, p.y) + 12} start={dotT[k]} size={46} color={VIO} weight={900} center={false}>({p.x}, {p.y})</Label>
      ))}
      <SideLabels g={g} start={0} end={tUp} />
      {/* zoom inset */}
      <Stage>
        <g opacity={ease(f, tPt, 10) * (1 - ease(f, insetEnd, 8))}>
          <rect x={pxx} y={pyy - 2 * ps} width={2 * ps} height={2 * ps} fill="#fff" />
          <rect x={P(3, 2)[0]} y={P(3, 3)[1]} width={ps} height={ps} fill={GT} opacity={ease(f, tFlash, 10)} />
          <rect x={P(4, 3)[0]} y={P(4, 4)[1]} width={ps} height={ps} fill={GT} opacity={ease(f, tOnce, 10)} />
          {range(3).map((k) => <line key={`a${k}`} x1={pxx + k * ps} y1={pyy} x2={pxx + k * ps} y2={pyy - 2 * ps} stroke="#aab2c3" strokeWidth={3} />)}
          {range(3).map((k) => <line key={`b${k}`} x1={pxx} y1={pyy - k * ps} x2={pxx + 2 * ps} y2={pyy - k * ps} stroke="#aab2c3" strokeWidth={3} />)}
          <line x1={P(4, 2)[0]} y1={P(4, 2)[1]} x2={P(4, 4)[0]} y2={P(4, 4)[1]} stroke={VIO} strokeWidth={ease(f, tFlash, 6) * 7 + 3} opacity={0.6 + 0.4 * ease(f, tFlash, 6)} />
          <line x1={P(3, 3)[0]} y1={P(3, 3)[1]} x2={P(5, 3)[0]} y2={P(5, 3)[1]} stroke={BLU} strokeWidth={ease(f, tFlash, 6) * 7 + 3} opacity={0.6 + 0.4 * ease(f, tFlash, 6)} />
          <line x1={P(3, 2.25)[0]} y1={P(3, 2.25)[1]} x2={P(5, 3.75)[0]} y2={P(5, 3.75)[1]} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
          <circle cx={P(4, 3)[0]} cy={P(4, 3)[1]} r={12} fill={RED} opacity={ease(f, tPt, 8)} />
        </g>
      </Stage>
      <Label x={PX + 320} y={270} start={tFlash} end={insetEnd} size={52} color={C.ink} center={false} w={440}>2 lines, 1 new square</Label>
      <Label x={PX + 320} y={440} start={tTwice} end={insetEnd} size={56} color={RED} center={false} weight={900} w={440}>counted twice</Label>
      {/* rows */}
      <Label x={PX} y={210} start={tUp} end={tDiv} size={64} color={BLU} center={false} weight={900}>up 9</Label>
      <Label x={PX} y={300} start={tAcross} end={tDiv} size={64} color={VIO} center={false} weight={900}>across 12</Label>
      <Build x={PX} y={200} size={62} gap={14} end={gone} parts={[[T`9 \div 3 = 3`, tBy]]} />
      <Build x={PX} y={290} size={62} gap={14} end={gone} parts={[[T`12 \div 3 = 4`, tBig]]} />
      <Label x={PX} y={400} start={t3up} end={gone} size={54} color={AMB} center={false} weight={900}>3 up for every 4 across</Label>
      <Label x={PX} y={490} start={tNoF} end={gone} size={48} center={false} w={760}>3 and 4 share no factor</Label>
      <Label x={PX} y={550} start={tWhole} end={gone} size={46} color={C.muted} center={false} w={760}>height is a whole number only every 4 across</Label>
      <Chip x={PX} y={680} start={tTwo} end={gone} color={VIO} size={56}>2 grid points</Chip>
      <Build x={PX} y={230} size={78} parts={[[T`20 - 2 =`, t20], [gc(18), t18]]} />
      <ChoiceRow x={PX} y={790} start={L6 + 10} hi={1} hiStart={t18 + 4} />
      <Confetti x={1400} y={560} start={lineEnd(scene, 7) - 14} seed={11} />
      <Badge x={1400} y={540} value="18" start={t18 + 4} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- Solution 2: three small blocks ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const L = (i: number) => at(scene, i);
  const t3 = wf(scene, 0, 'three equal');
  const tBlk = wf(scene, 1, 'its own small block');
  const t1 = wf(scene, 2, 'one, plus', 0);
  const t3v = wf(scene, 2, 'plus three');
  const t2h = wf(scene, 2, 'plus two');
  const t6 = wf(scene, 2, 'six squares');
  const tTouch = wf(scene, 3, 'touch at corners');
  const t18 = wf(scene, 4, 'eighteen');
  const t36 = wf(scene, 4, 'three times six', 0);
  const tCard = wf(scene, 5, 'width plus');
  const tEach = wf(scene, 6, 'each block', 0);
  const t3b = wf(scene, 6, 'three blocks are');
  const tTip = wf(scene, 7, 'pick blocks', 0);
  const zs = 110, zx = 1100, zy = 480; // zoom: 110 px per cell, bottom-left at (zx, zy)
  const zEnd = L(3);
  const col = (k: number) => (k % 2 === 0 ? GRN : VIO);
  const shade: Shade[] = f >= t18 ? cellsOf(12, 9).map(({ i, j }) => ({ i, j, start: t18 + Math.floor(i / 4) * 9 + (i % 4) })) : [];
  const first = cellsOf(4, 3);
  return (
    <>
      <GridFig g={g} diagW={3.5} shade={shade}>
        {range(3).map((k) => {
          const p = ease(f, t3 + k * 8, 10);
          return <line key={`p${k}`} x1={gx(g, 4 * k)} y1={gy(g, 3 * k)} x2={gx(g, 4 * k) + (gx(g, 4 * k + 4) - gx(g, 4 * k)) * p} y2={gy(g, 3 * k) + (gy(g, 3 * k + 3) - gy(g, 3 * k)) * p} stroke={col(k)} strokeWidth={9} strokeLinecap="round" />;
        })}
        {range(3).map((k) => {
          const p = ease(f, tBlk + k * 9, 12);
          return p > 0 ? <rect key={`b${k}`} x={gx(g, 4 * k)} y={gy(g, 3 * k + 3)} width={4 * g.u} height={3 * g.u} fill="none" stroke={col(k)} strokeWidth={5} opacity={p} strokeDasharray="14 8" /> : null;
        })}
        {PTS.map((p, k) => <circle key={`d${k}`} cx={gx(g, p.x)} cy={gy(g, p.y)} r={14} fill={VIO} stroke="#fff" strokeWidth={3.5} />)}
        {PTS.map((p, k) => {
          const q = ((f - tTouch - k * 5) % 40) / 40;
          const on = f >= tTouch && f < L(4) + 6 && f - tTouch - k * 5 >= 0;
          return on ? <circle key={`c${k}`} cx={gx(g, p.x)} cy={gy(g, p.y)} r={14 + 30 * q} fill="none" stroke={AMB} strokeWidth={5} opacity={1 - q} /> : null;
        })}
      </GridFig>
      <SideLabels g={g} start={0} />
      <Chip x={PX} y={240} start={t3} end={L(2)} color={VIO} size={60}>3 equal pieces</Chip>
      <Chip x={PX} y={360} start={tBlk} end={L(2)} color={GRN} size={60}>each: 4 by 3 block</Chip>
      {/* zoom into the first block */}
      <Stage>
        <g opacity={ease(f, L(2) + 4, 12) * (1 - ease(f, zEnd, 8))}>
          <rect x={zx} y={zy - 3 * zs} width={4 * zs} height={3 * zs} fill="#fff" />
          {first.map(({ i, j }, k) => {
            const st = t6 - 10 + k * 3;
            return f >= st ? <rect key={k} x={zx + i * zs} y={zy - (j + 1) * zs} width={zs} height={zs} fill={GT} opacity={ease(f, st, 8)} /> : null;
          })}
          {range(5).map((k) => <line key={`a${k}`} x1={zx + k * zs} y1={zy} x2={zx + k * zs} y2={zy - 3 * zs} stroke={k > 0 && k < 4 && f >= t3v ? VIO : '#aab2c3'} strokeWidth={k > 0 && k < 4 && f >= t3v ? 6 : 3} />)}
          {range(4).map((k) => <line key={`b${k}`} x1={zx} y1={zy - k * zs} x2={zx + 4 * zs} y2={zy - k * zs} stroke={k > 0 && k < 3 && f >= t2h ? BLU : '#aab2c3'} strokeWidth={k > 0 && k < 3 && f >= t2h ? 6 : 3} />)}
          <rect x={zx} y={zy - 3 * zs} width={4 * zs} height={3 * zs} fill="none" stroke="#6b7385" strokeWidth={5} />
          <line x1={zx} y1={zy} x2={zx + 4 * zs} y2={zy - 3 * zs} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      <Build x={zx + 20} y={zy + 40} size={72} end={zEnd} parts={[['1', t1], [T`+\,3`, t3v], [T`+\,2`, t2h], [T`=\,6`, t6]]} />
      <Label x={PX + 20} y={240} start={tTouch} end={L(4)} size={58} color={AMB} center={false} weight={900}>touch only at corners</Label>
      <Build x={PX} y={400} size={78} end={L(5)} parts={[[T`3 \times 6 =`, t36], [gc(18), t18]]} />
      <Card x={PX - 10} y={190} w={780} start={tCard} size={50} border={GRN}>width + height − biggest number that divides both</Card>
      <Build x={PX} y={450} size={64} parts={[[T`4 + 3 - 1 = 6`, tEach]]} />
      <Build x={PX} y={540} size={64} parts={[[T`12 + 9 - 3 = `, t3b], [gc(18), t3b + 20]]} />
      <Card x={PX - 10} y={650} w={780} start={tTip} size={44} color={C.ink}>Big shared factor? Solve one block, then multiply.</Card>
    </>
  );
};

// ---------- Common traps ----------
type TrapRow = { tex: string; start: number };
const Trap: React.FC<{ x: number; y: number; w: number; h: number; start: number; letter: string; value: string; rows: TrapRow[]; note?: string; noteStart?: number; note2?: string; note2Start?: number }> = ({ x, y, w, h, start, letter, value, rows, note, noteStart, note2, note2Start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${RED}`, padding: '18px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start) }}>
      <div style={{ display: 'inline-flex', background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 46, fontWeight: 900 }}>{letter} · {value}</div>
      <div style={{ marginTop: 6 }}>
        {rows.map((r, i) => (
          <div key={i} style={{ position: 'relative', height: 62, display: 'flex', alignItems: 'center', opacity: ease(f, r.start, 10), whiteSpace: 'nowrap' }}>
            <Tex tex={r.tex} size={56} color={RED} />
          </div>
        ))}
      </div>
      {note && <div style={{ fontSize: 44, fontWeight: 800, color: C.ink, opacity: ease(f, noteStart ?? start, 10), lineHeight: 1.2 }}>{note}</div>}
      {note2 && <div style={{ fontSize: 50, fontWeight: 900, color: C.green, opacity: ease(f, note2Start ?? start, 10), lineHeight: 1.2, marginTop: 6 }}>{note2}</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tE = wf(scene, 0, 'choice e', 0);
  const tD = wf(scene, 1, 'choice d', 0), tDn = wf(scene, 1, 'before taking off');
  const tC = wf(scene, 2, 'choice c', 0);
  const tC2 = wf(scene, 3, 'one more than');
  const tA = wf(scene, 4, 'choice a', 0), tAn = wf(scene, 4, 'in some columns');
  // column 2 (x from 1 to 2): cells (1,0) and (1,1) are both cut
  const cu = 60, cx0 = 1400, cy0 = 815; // mini column, 70 px per cell, bottom-left (cx0, cy0)
  const colP = (x: number, y: number) => [cx0 + cu * (x - 1), cy0 - cu * y];
  return (
    <>
      <Trap x={60} y={140} w={880} h={232} start={tE} letter="E" value="21" rows={[{ tex: T`12 + 9 = 21`, start: tE + 6 }]} note="just adds the sides" noteStart={tE + 30} />
      <Trap x={980} y={140} w={880} h={232} start={tD} letter="D" value="20" rows={[{ tex: T`1 + 11 + 8 = 20`, start: tD + 6 }]} note="before the 2 double crossings" noteStart={tDn} />
      <Trap x={60} y={385} w={880} h={340} start={tC} letter="C" value="19" rows={[{ tex: T`21 - 2 = 19`, start: tC + 6 }]} note="one off for each grid point" noteStart={tC + 40} note2="21 = 20 + 1, so 21 − 3 = 18" note2Start={tC2} />
      <Trap x={980} y={385} w={880} h={280} start={tA} letter="A" value="12" rows={[{ tex: T`12 \text{ columns} \times 1 = 12`, start: tA + 6 }]} note="but some columns have 2 cut squares" noteStart={tAn} />
      <Label x={1000} y={700} start={tAn} size={48} color={RED} center={false} weight={900} w={380}>column 2: both squares cut</Label>
      <Stage>
        <g opacity={ease(f, tAn, 12)}>
          <rect x={cx0} y={cy0 - 2 * cu} width={cu} height={2 * cu} fill="#fff" />
          <rect x={colP(1, 0)[0]} y={colP(1, 1)[1]} width={cu} height={cu} fill={GT} />
          <rect x={colP(1, 1)[0]} y={colP(1, 2)[1]} width={cu} height={cu} fill={GT} />
          {range(2).map((k) => <line key={`a${k}`} x1={cx0 + k * cu} y1={cy0} x2={cx0 + k * cu} y2={cy0 - 2 * cu} stroke="#aab2c3" strokeWidth={3} />)}
          {range(3).map((k) => <line key={`b${k}`} x1={cx0} y1={cy0 - k * cu} x2={cx0 + cu} y2={cy0 - k * cu} stroke="#aab2c3" strokeWidth={3} />)}
          <line x1={colP(1, 0.75)[0]} y1={colP(1, 0.75)[1]} x2={colP(2, 1.5)[0]} y2={colP(2, 1.5)[1]} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
        </g>
      </Stage>
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mk = (p: number) => ({ background: `linear-gradient(${GT}, ${GT})`, backgroundSize: `${ease(f, p, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat' as const, borderRadius: 8, padding: '0 4px' });
  return (
    <>
      <GridFig g={G25} />
      <SideLabels g={G25} start={0} pulse={wf(scene, 0, 'twenty-five squares wide', 2)} />
      <div style={{ position: 'absolute', left: VPX, top: 200, width: 700, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 30px', fontSize: 50, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, 4) }}>
        A <b>25 by 10</b> grid. <span style={mk(wf(scene, 1, 'through the inside'))}>Through the inside of how many squares does its diagonal pass?</span>
      </div>
    </>
  );
};

// ---------- Variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G25;
  const L = (i: number) => at(scene, i);
  const t0 = wf(scene, 0, 'the biggest');
  const t5 = wf(scene, 0, 'ten is five', 0) + 14;
  const tBlk = wf(scene, 0, 'five blocks');
  const tBy = wf(scene, 0, 'each five by two');
  const t1 = wf(scene, 1, 'one, plus', 0);
  const t4 = wf(scene, 1, 'plus four');
  const t1b = wf(scene, 1, 'plus one horizontal');
  const t6 = wf(scene, 1, 'six squares');
  const tTimes = L(2) + 4;
  const t30 = L(3) + 6;
  const tS = wf(scene, 4, 'twenty-five plus');
  const tM = wf(scene, 4, 'minus five');
  const zs = 120, zx = VPX, zy = 470; // zoom: 120 px per cell
  const zEnd = L(2);
  const first = cellsOf(5, 2);
  const shade: Shade[] = f >= t30 ? cellsOf(25, 10).map(({ i, j }) => ({ i, j, start: t30 + Math.floor(i / 5) * 8 + (i % 5) })) : [];
  const col = (k: number) => (k % 2 === 0 ? GRN : VIO);
  return (
    <>
      <GridFig g={g} diagW={5} shade={shade}>
        {range(5).map((k) => {
          const p = ease(f, tBlk + k * 7, 12);
          return p > 0 ? <rect key={k} x={gx(g, 5 * k)} y={gy(g, 2 * k + 2)} width={5 * g.u} height={2 * g.u} fill="none" stroke={col(k)} strokeWidth={5} opacity={p} strokeDasharray="14 8" /> : null;
        })}
        {range(4).map((k) => (f >= tBlk + 30 + k * 4 ? <circle key={k} cx={gx(g, 5 * (k + 1))} cy={gy(g, 2 * (k + 1))} r={12} fill={VIO} stroke="#fff" strokeWidth={3.5} /> : null))}
      </GridFig>
      <SideLabels g={g} start={0} />
      <Label x={VPX} y={190} start={t0} end={L(1)} size={50} center={false} w={700}>
        biggest number that divides 25 and 10:{' '}
        <span style={{ color: GRN, fontWeight: 900, opacity: ease(f, t5, 8) }}>5</span>
      </Label>
      <Chip x={VPX} y={380} start={tBlk} end={L(1)} color={VIO} size={56}>5 blocks</Chip>
      <Chip x={VPX} y={500} start={tBy} end={L(1)} color={GRN} size={56}>each: 5 by 2</Chip>
      <Stage>
        <g opacity={ease(f, L(1) + 4, 12) * (1 - ease(f, zEnd, 8))}>
          <rect x={zx} y={zy - 2 * zs} width={5 * zs} height={2 * zs} fill="#fff" />
          {first.map(({ i, j }, k) => {
            const st = t6 - 12 + k * 3;
            return f >= st ? <rect key={k} x={zx + i * zs} y={zy - (j + 1) * zs} width={zs} height={zs} fill={GT} opacity={ease(f, st, 8)} /> : null;
          })}
          {range(6).map((k) => <line key={`a${k}`} x1={zx + k * zs} y1={zy} x2={zx + k * zs} y2={zy - 2 * zs} stroke={k > 0 && k < 5 && f >= t4 ? VIO : '#aab2c3'} strokeWidth={k > 0 && k < 5 && f >= t4 ? 6 : 3} />)}
          {range(3).map((k) => <line key={`b${k}`} x1={zx} y1={zy - k * zs} x2={zx + 5 * zs} y2={zy - k * zs} stroke={k === 1 && f >= t1b ? BLU : '#aab2c3'} strokeWidth={k === 1 && f >= t1b ? 6 : 3} />)}
          <rect x={zx} y={zy - 2 * zs} width={5 * zs} height={2 * zs} fill="none" stroke="#6b7385" strokeWidth={5} />
          <line x1={zx} y1={zy} x2={zx + 5 * zs} y2={zy - 2 * zs} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      <Build x={zx} y={zy + 40} size={72} end={zEnd} parts={[['1', t1], [T`+\,4`, t4], [T`+\,1`, t1b], [T`=\,6`, t6]]} />
      <Build x={VPX} y={200} size={78} end={L(4)} parts={[[T`5 \times 6 =`, tTimes], [gc(30), t30]]} />
      <Build x={VPX} y={320} size={68} parts={[[T`25 + 10 = 35`, tS]]} />
      <Build x={VPX} y={420} size={68} parts={[[T`35 - 5 = `, tM], [gc(30), tM + 14]]} />
      <CheckMark x={VPX + 440} y={428} start={tM + 20} size={64} />
      <Confetti x={1500} y={690} start={lineEnd(scene, 3) - 14} seed={21} />
      <Badge x={1500} y={700} value="30" start={t30 + 4} end={L(4)} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card x={300} y={300} w={1320} start={wf(scene, 0, 'one square', 2)} end={at(scene, 1, 0.05)} size={62} border={GRN}>
        1 + grid lines crossed − grid points passed inside
      </Card>
      <SignOff start={at(scene, 1, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-walk': Sol1Walk,
  'sol1-points': Sol1Points,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 12 by 9 grid with a bright diagonal and a "?". No shading, no grid points, no answer.
export const Thumb: React.FC = () => {
  const u = 48, W = 12, H = 9;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Slice the', <span key="s" style={{ color: RED }}>Grid!</span>]}>
      <svg width={W * u + 24} height={H * u + 24} viewBox={`-12 -12 ${W * u + 24} ${H * u + 24}`}>
        <rect x={0} y={0} width={W * u} height={H * u} fill="#fff" />
        {range(W + 1).map((i) => <line key={`v${i}`} x1={i * u} y1={0} x2={i * u} y2={H * u} stroke="#cfd5e3" strokeWidth={2} />)}
        {range(H + 1).map((j) => <line key={`h${j}`} x1={0} y1={j * u} x2={W * u} y2={j * u} stroke="#cfd5e3" strokeWidth={2} />)}
        <rect x={0} y={0} width={W * u} height={H * u} fill="none" stroke="#6b7385" strokeWidth={6} />
        <line x1={0} y1={H * u} x2={W * u} y2={0} stroke={GRN} strokeWidth={13} strokeLinecap="round" />
        <circle cx={(W * u) / 2} cy={(H * u) / 2} r={46} fill="#fff" stroke={GRN} strokeWidth={8} />
        <text x={(W * u) / 2} y={(H * u) / 2 + 2} fontSize={74} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
