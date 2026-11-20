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

export const SLUG = '2026-11-19-diagonal-30-by-18';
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
const G30: Geo = { W: 30, H: 18, u: 32, ox: 100, oy: 770 };
const G21: Geo = { W: 21, H: 14, u: 40, ox: 100, oy: 760 };
const gx = (g: Geo, x: number) => g.ox + g.u * x;
const gy = (g: Geo, y: number) => g.oy - g.u * y;
/** Cell (i, j) = [i, i+1] x [j, j+1] is crossed by the diagonal of an a by b rectangle (exact, integers). */
const crossed = (i: number, j: number, a: number, b: number) => b * i < a * (j + 1) && a * j < b * (i + 1);
const cellsOf = (a: number, b: number) => range(b).flatMap((j) => range(a).filter((i) => crossed(i, j, a, b)).map((i) => ({ i, j })));
const PX = 1130; // right panel x for the 30 by 18 scenes
const VPX = 1010; // right panel x for the 21 by 14 scenes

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
const GridFig: React.FC<{ g: Geo; diagW?: number; diagColor?: string; diagOpacity?: number; shade?: Shade[]; hi?: { i: number; j: number }; children?: React.ReactNode; below?: React.ReactNode }> = ({ g, diagW = 3.5, diagColor = GRN, diagOpacity = 1, shade = [], children, below }) => {
  const f = useCurrentFrame();
  const x0 = gx(g, 0), x1 = gx(g, g.W), y0 = gy(g, 0), y1 = gy(g, g.H);
  return (
    <Stage>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#fff" />
      {shade.map((c, k) => {
        const p = ease(f, c.start, 10);
        return p > 0 ? <rect key={k} x={gx(g, c.i)} y={gy(g, c.j + 1)} width={g.u} height={g.u} fill={c.color ?? GT} opacity={p} /> : null;
      })}
      {below}
      {range(g.W + 1).map((i) => <line key={`v${i}`} x1={gx(g, i)} y1={y0} x2={gx(g, i)} y2={y1} stroke="#cfd5e3" strokeWidth={1.6} />)}
      {range(g.H + 1).map((j) => <line key={`h${j}`} x1={x0} y1={gy(g, j)} x2={x1} y2={gy(g, j)} stroke="#cfd5e3" strokeWidth={1.6} />)}
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="none" stroke="#6b7385" strokeWidth={4.5} />
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={diagColor} strokeWidth={diagW} strokeLinecap="round" opacity={diagOpacity} />
      {children}
    </Stage>
  );
};

/** "30" under the grid, "18" beside it. `wide` / `tall` swap in the words. */
const SideLabels: React.FC<{ g: Geo; start?: number; end?: number; pulse?: number; wide?: number; hideAt?: number }> = ({ g, start = 6, end = INF, pulse, wide }) => {
  const f = useCurrentFrame();
  const words = wide !== undefined && f >= wide;
  return (
    <>
      <Label x={(gx(g, 0) + gx(g, g.W)) / 2} y={g.oy + 10} start={start} end={end} size={56} weight={900} pulse={pulse}>{g.W}{words ? ' wide' : ''}</Label>
      <Label x={g.ox - 46} y={(gy(g, 0) + gy(g, g.H)) / 2 - 36} start={start} end={end} size={56} weight={900} rot={-90} pulse={pulse}>{g.H}{words ? ' tall' : ''}</Label>
    </>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <GridFig g={G30} />
      <SideLabels g={G30} start={4} />
      <div style={{ position: 'absolute', left: PX + 20, top: 340, width: 700, textAlign: 'center', fontSize: 76, fontWeight: 900, lineHeight: 1.18, ...fadeUp(f, 8) }}>
        How many squares does the diagonal cut?
        <div style={{ color: GRN, marginTop: 14, opacity: ease(f, wf(scene, 0, 'guess'), 10) }}>Guess!</div>
      </div>
    </>
  );
};

// ---------- Question ----------
const CHOICES = ['36', '42', '45', '47', '48'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mk = (p: number) => ({ background: `linear-gradient(${GT}, ${GT})`, backgroundSize: `${ease(f, p, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat' as const, borderRadius: 8, padding: '0 4px' });
  const pc = wf(scene, 1, 'here are the choices');
  const bump = Math.max(0, Math.sin(((f - pc) / 24) * Math.PI)) * (f >= pc && f < pc + 24 ? 1 : 0);
  return (
    <>
      <GridFig g={G30} />
      <SideLabels g={G30} start={0} pulse={wf(scene, 0, 'thirty by eighteen', 2)} />
      <div style={{ position: 'absolute', left: PX - 20, top: 150, width: 770, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 30px', fontSize: 41, fontWeight: 700, lineHeight: 1.34, boxShadow: '0 6px 22px rgba(30,40,80,0.09)' }}>
        A <b>30 by 18</b> rectangle is drawn on grid paper made of unit squares, with its sides on grid lines. A diagonal of the rectangle is drawn.{' '}
        <span style={mk(wf(scene, 1, 'through the inside'))}>Through the inside of how many unit squares does the diagonal pass?</span>
      </div>
      <div style={{ position: 'absolute', left: PX - 20, top: 590, display: 'flex', gap: 16, transform: `scale(${1 + 0.1 * bump})`, transformOrigin: '0 0' }}>
        {CHOICES.map((c, i) => (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '10px 20px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const cs = 150, ix = 1190, iy = 560; // inset: 2x2 cells, bottom-left at (ix, iy)
  const p = (cx: number, cy: number) => [ix + cs * cx, iy - cs * cy];
  const t2 = at(scene, 2);
  const tIn = wf(scene, 2, 'goes through its inside');
  const tCo = wf(scene, 2, 'just touching');
  const brace = ease(f, L1 + 6, 16);
  const g = G30;
  return (
    <>
      <GridFig g={G30}>
        <g opacity={brace} stroke={VIO} strokeWidth={5} fill="none" strokeLinecap="round">
          <line x1={gx(g, 0)} y1={g.oy + 10} x2={gx(g, 30)} y2={g.oy + 10} />
          <line x1={gx(g, 0)} y1={g.oy + 2} x2={gx(g, 0)} y2={g.oy + 18} />
          <line x1={gx(g, 30)} y1={g.oy + 2} x2={gx(g, 30)} y2={g.oy + 18} />
          <line x1={g.ox - 10} y1={gy(g, 0)} x2={g.ox - 10} y2={gy(g, 18)} />
          <line x1={g.ox - 18} y1={gy(g, 0)} x2={g.ox - 2} y2={gy(g, 0)} />
          <line x1={g.ox - 18} y1={gy(g, 18)} x2={g.ox - 2} y2={gy(g, 18)} />
        </g>
      </GridFig>
      <SideLabels g={G30} start={4} wide={L1 + 6} />
      {/* generic 2x2 sketch: not part of the real diagonal */}
      <Stage>
        <g opacity={ease(f, t2 + 2, 12)}>
          <rect x={ix} y={iy - 2 * cs} width={2 * cs} height={2 * cs} fill="#fff" />
          {tIn < INF && <rect x={ix} y={iy - cs} width={cs} height={cs} fill={GT} opacity={ease(f, tIn, 10)} />}
          {tIn < INF && <rect x={ix + cs} y={iy - 2 * cs} width={cs} height={cs} fill={GT} opacity={ease(f, tIn, 10)} />}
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
      <Label x={ix + 2 * cs + 40} y={iy - 2 * cs + 20} start={tIn} size={48} color={C.green} center={false} w={400}>inside: counts</Label>
      <Label x={ix + 2 * cs + 40} y={iy - 2 * cs + 220} start={tCo} size={48} color={RED} center={false} w={400}>corner only: doesn&apos;t count</Label>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <GridFig g={G30} />
    <SideLabels g={G30} start={0} />
    <Countdown scene={scene} seconds={5} x={1480} y={520} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <GridFig g={G21} />
    <SideLabels g={G21} start={0} />
    <Countdown scene={scene} seconds={5} x={1440} y={500} tick={TICK} />
  </>
);

// ---------- Solution 1: count the crossings ----------
const Sol1Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G30;
  const t0 = wf(scene, 0, 'ride', 2);
  const tOne = wf(scene, 1, "that's one");
  const L2 = at(scene, 2);
  const tc1 = L2 + 22;
  const tc2 = L2 + 50;
  const t29 = wf(scene, 3, 'twenty-nine lines', 0);
  const t17 = wf(scene, 4, 'seventeen');
  const tDone = wf(scene, 5, 'done');
  const t47 = wf(scene, 5, 'is forty-seven');
  // rider x position along the diagonal
  const rx = f < L2 ? 0 : f < tc1 + 8 ? 0 + 1.25 * ease(f, L2 + 2, tc1 - L2) : 1.25 + 0.55 * ease(f, tc2 - 16, 24);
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
        {range(29).map((k) => {
          const st = t29 + k * 1.3;
          const p = ease(f, st, 8);
          return p > 0 ? <line key={`v${k}`} x1={gx(g, k + 1)} y1={gy(g, 0)} x2={gx(g, k + 1)} y2={gy(g, 18)} stroke={VIO} strokeWidth={4} opacity={p * (f < vEnd ? 0.95 : 0.35)} /> : null;
        })}
        {range(17).map((k) => {
          const st = t17 + k * 1.6;
          const p = ease(f, st, 8);
          return p > 0 ? <line key={`h${k}`} x1={gx(g, 0)} y1={gy(g, k + 1)} x2={gx(g, 30)} y2={gy(g, k + 1)} stroke={BLU} strokeWidth={4} opacity={p} /> : null;
        })}
        {rider && <circle cx={gx(g, rx)} cy={gy(g, 0.6 * rx)} r={12} fill={AMB} stroke="#fff" strokeWidth={3.5} opacity={ease(f, t0, 8)} />}
      </GridFig>
      <SideLabels g={g} start={0} />
      <Label x={gx(g, 1) + 30} y={gy(g, 0.6) - 100} start={tc1} end={tc2 - 2} size={52} color={VIO} weight={900}>+1</Label>
      <Label x={gx(g, 1.67) + 40} y={gy(g, 1) - 110} start={tc2} end={tc2 + 40} size={52} color={VIO} weight={900}>+1</Label>
      <Build x={PX} y={200} size={72} parts={[['1', tOne], [T`+\,29`, t29], [T`+\,17`, t17], [T`=\,47`, t47]]} />
      <Label x={PX} y={320} start={t29} size={52} color={VIO} center={false} weight={900}>29 lines</Label>
      <Label x={PX} y={400} start={t17} size={52} color={BLU} center={false} weight={900}>17 lines</Label>
      <Chip x={PX} y={540} start={tDone} color={AMB} size={56}>Not quite!</Chip>
      <Label x={PX + 390} y={520} start={tDone} size={110} color={AMB} weight={900} center={false}>?</Label>
    </>
  );
};

// ---------- Solution 1: grid points ----------
const PTS = [5, 10, 15, 20, 25].map((x) => ({ x, y: (3 * x) / 5 }));
const Sol1Points: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G30;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const tPt = wf(scene, 0, 'two lines meet');
  const tFlash = wf(scene, 1, 'crosses two lines');
  const tOnce = wf(scene, 1, 'only one new');
  const tTwice = wf(scene, 1, 'we counted');
  const tUp = wf(scene, 2, 'the diagonal climbs');
  const tAcross = wf(scene, 2, 'while it goes');
  const tDiv = wf(scene, 3, 'divide both');
  const t3up = wf(scene, 3, 'three up');
  const tBy = wf(scene, 3, 'by six');
  const tNoF = L4 + 4;
  const tWhole = wf(scene, 4, 'so its height');
  const dotT = [wf(scene, 5, 'five,'), wf(scene, 5, 'ten'), wf(scene, 5, 'fifteen'), wf(scene, 5, 'twenty and', 0), wf(scene, 5, 'twenty-five')];
  const tFive = wf(scene, 5, 'five grid points');
  const t47 = L6 + 6;
  const t42 = segStart(scene, 6, 1);
  const tB = wf(scene, 6, "that's choice", 0);
  const gone = L6; // panel clears when line 6 starts
  // zoom inset (local patch around the grid point (5,3)): 140 px per cell
  const ps = 140, pxx = 1130, pyy = 500;
  const P = (x: number, y: number) => [pxx + ps * (x - 4), pyy - ps * (y - 2)];
  const insetEnd = L2;
  const shade: Shade[] = f >= t42 ? cellsOf(30, 18).map(({ i, j }) => ({ i, j, start: t42 + Math.floor(i / 5) * 9 + (i % 5) })) : [];
  return (
    <>
      <GridFig g={g} diagW={6.5} shade={shade}>
        {/* zoom ring (first grid point) */}
        <circle cx={gx(g, 5)} cy={gy(g, 3)} r={30} fill="none" stroke={AMB} strokeWidth={5} opacity={ease(f, tPt, 8) * (1 - ease(f, insetEnd, 8))} />
        {/* across and up arrows */}
        <g opacity={ease(f, tUp, 10) * (1 - ease(f, L3, 8))} stroke={VIO} strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={gx(g, 0)} y1={g.oy + 30} x2={gx(g, 30) - 6} y2={g.oy + 30} />
          <path d={`M ${gx(g, 30) - 28} ${g.oy + 14} L ${gx(g, 30) - 4} ${g.oy + 30} L ${gx(g, 30) - 28} ${g.oy + 46}`} />
        </g>
        <g opacity={ease(f, tUp, 10) * (1 - ease(f, L3, 8))} stroke={BLU} strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={gx(g, 30) + 26} y1={gy(g, 0)} x2={gx(g, 30) + 26} y2={gy(g, 18) + 6} />
          <path d={`M ${gx(g, 30) + 10} ${gy(g, 18) + 28} L ${gx(g, 30) + 26} ${gy(g, 18) + 4} L ${gx(g, 30) + 42} ${gy(g, 18) + 28}`} />
        </g>
        {/* step triangle: 5 across, 3 up */}
        <g opacity={ease(f, t3up, 10) * (1 - ease(f, wf(scene, 5, "that's at", 0), 8))} stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M ${gx(g, 0)} ${gy(g, 0)} L ${gx(g, 5)} ${gy(g, 0)} L ${gx(g, 5)} ${gy(g, 3)}`} />
        </g>
        {PTS.map((p, k) => {
          const s = pop(f, dotT[k]);
          return f >= dotT[k] ? <circle key={k} cx={gx(g, p.x)} cy={gy(g, p.y)} r={13 * s} fill={VIO} stroke="#fff" strokeWidth={3.5} /> : null;
        })}
      </GridFig>
      {/* labels: arrows' words, step numbers, point positions */}
      <Label x={gx(g, 2.5)} y={g.oy + 10} start={t3up} end={wf(scene, 5, "that's at", 0)} size={52} color={AMB}>5</Label>
      <Label x={gx(g, 5) + 40} y={gy(g, 1.5) - 30} start={t3up} end={wf(scene, 5, "that's at", 0)} size={52} color={AMB} center={false}>3</Label>
      {PTS.map((p, k) => (
        <Label key={k} x={gx(g, p.x)} y={g.oy + 8} start={dotT[k]} size={52} color={VIO} weight={900}>{p.x}</Label>
      ))}
      {/* zoom inset */}
      <Stage>
        <g opacity={ease(f, tPt, 10) * (1 - ease(f, insetEnd, 8))}>
          <rect x={pxx} y={pyy - 2 * ps} width={2 * ps} height={2 * ps} fill="#fff" />
          <rect x={P(4, 2)[0]} y={P(4, 3)[1]} width={ps} height={ps} fill={GT} opacity={ease(f, tFlash, 10)} />
          <rect x={P(5, 3)[0]} y={P(5, 4)[1]} width={ps} height={ps} fill={GT} opacity={ease(f, tOnce, 10)} />
          {range(3).map((k) => <line key={`a${k}`} x1={pxx + k * ps} y1={pyy} x2={pxx + k * ps} y2={pyy - 2 * ps} stroke="#aab2c3" strokeWidth={3} />)}
          {range(3).map((k) => <line key={`b${k}`} x1={pxx} y1={pyy - k * ps} x2={pxx + 2 * ps} y2={pyy - k * ps} stroke="#aab2c3" strokeWidth={3} />)}
          <line x1={P(5, 2)[0]} y1={P(5, 2)[1]} x2={P(5, 4)[0]} y2={P(5, 4)[1]} stroke={VIO} strokeWidth={ease(f, tFlash, 6) * 7 + 3} opacity={0.6 + 0.4 * ease(f, tFlash, 6)} />
          <line x1={P(4, 3)[0]} y1={P(4, 3)[1]} x2={P(6, 3)[0]} y2={P(6, 3)[1]} stroke={BLU} strokeWidth={ease(f, tFlash, 6) * 7 + 3} opacity={0.6 + 0.4 * ease(f, tFlash, 6)} />
          <line x1={P(4, 2.4)[0]} y1={P(4, 2.4)[1]} x2={P(6, 3.6)[0]} y2={P(6, 3.6)[1]} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
          <circle cx={P(5, 3)[0]} cy={P(5, 3)[1]} r={12} fill={RED} opacity={ease(f, tPt, 8)} />
        </g>
      </Stage>
      <Label x={PX + 320} y={250} start={tFlash} end={insetEnd} size={52} color={C.ink} center={false} w={430}>2 lines, 1 new square</Label>
      <Label x={PX + 320} y={420} start={tTwice} end={insetEnd} size={56} color={RED} center={false} weight={900} w={430}>counted twice</Label>
      {/* rows */}
      <Build x={PX} y={210} size={62} gap={14} end={gone} parts={[[T`18 \div 6`, tBy], [T`= 3`, t3up]]} />
      <Build x={PX} y={300} size={62} gap={14} end={gone} parts={[[T`30 \div 6`, tBy + 18], [T`= 5`, wf(scene, 3, 'five across', 0)]]} />
      <Label x={PX} y={410} start={t3up} end={gone} size={54} color={AMB} center={false} weight={900}>3 up for every 5 across</Label>
      <Label x={PX} y={500} start={tNoF} end={gone} size={48} center={false} w={740}>3 and 5 share no factor</Label>
      <Label x={PX} y={560} start={tWhole} end={gone} size={46} color={C.muted} center={false} w={740}>height is a whole number only every 5 across</Label>
      <Chip x={PX} y={680} start={tFive} end={gone} color={VIO} size={56}>5 grid points</Chip>
      <Label x={PX} y={210} start={tUp} end={tDiv} size={64} color={BLU} center={false} weight={900}>up 18</Label>
      <Label x={PX} y={300} start={tAcross} end={tDiv} size={64} color={VIO} center={false} weight={900}>across 30</Label>
      <Build x={PX} y={230} size={78} parts={[[T`47 - 5 =`, t47], [gc(42), t42]]} />
      <Confetti x={1400} y={560} start={lineEnd(scene, 6) - 14} seed={11} />
      <Badge x={1390} y={560} value="42" start={t42 + 4} />
      <Chip x={1390} y={720} center start={tB} color={C.green} size={56}>Choice B</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- Solution 2: six small blocks ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G30;
  const L = (i: number) => at(scene, i);
  const t6 = wf(scene, 0, 'six equal');
  const tBlk = wf(scene, 1, 'its own small block');
  const tDiv = wf(scene, 2, 'thirty over six');
  const t18 = wf(scene, 2, 'eighteen over six');
  const t53 = wf(scene, 2, 'each block is');
  const tNo = wf(scene, 3, 'three and five');
  const tCross = wf(scene, 4, 'so count crossings', 0);
  const t1 = wf(scene, 4, 'one, plus', 0);
  const t4 = wf(scene, 4, 'plus four');
  const t2 = wf(scene, 4, 'plus two');
  const t7 = wf(scene, 4, 'seven squares');
  const tTouch = wf(scene, 5, 'touch at corners');
  const t42 = wf(scene, 6, 'forty-two');
  const t67 = wf(scene, 6, 'six blocks', 0);
  const tCard = wf(scene, 7, 'width plus');
  const t48 = wf(scene, 8, 'thirty plus');
  const t6m = wf(scene, 8, 'minus six');
  const tTip = wf(scene, 9, 'pick blocks', 0);
  const zs = 100, zx = 1190, zy = 400; // zoom: 100 px per cell, bottom-left at (zx, zy)
  const zEnd = L(5);
  const col = (k: number) => (k % 2 === 0 ? GRN : VIO);
  const dotsVis = true;
  const blockHi = f >= wf(scene, 3, 'inside one block', 0) && f < L(5);
  const shade: Shade[] = f >= t42 ? cellsOf(30, 18).map(({ i, j }) => ({ i, j, start: t42 + Math.floor(i / 5) * 9 + (i % 5) })) : [];
  const first = cellsOf(5, 3);
  return (
    <>
      <GridFig g={g} diagW={3.5} shade={shade}>
        {range(6).map((k) => {
          const p = ease(f, t6 + k * 7, 10);
          return <line key={`p${k}`} x1={gx(g, 5 * k)} y1={gy(g, 3 * k)} x2={gx(g, 5 * k) + (gx(g, 5 * k + 5) - gx(g, 5 * k)) * p} y2={gy(g, 3 * k) + (gy(g, 3 * k + 3) - gy(g, 3 * k)) * p} stroke={col(k)} strokeWidth={9} strokeLinecap="round" />;
        })}
        {range(6).map((k) => {
          const p = ease(f, tBlk + k * 9, 12);
          return p > 0 ? <rect key={`b${k}`} x={gx(g, 5 * k)} y={gy(g, 3 * k + 3)} width={5 * g.u} height={3 * g.u} fill="none" stroke={col(k)} strokeWidth={5} opacity={p} strokeDasharray={blockHi && k === 0 ? undefined : '14 8'} /> : null;
        })}
        {dotsVis && PTS.map((p, k) => <circle key={`d${k}`} cx={gx(g, p.x)} cy={gy(g, p.y)} r={13} fill={VIO} stroke="#fff" strokeWidth={3.5} />)}
        {/* corners pulse */}
        {PTS.map((p, k) => {
          const q = ((f - tTouch - k * 5) % 40) / 40;
          const on = f >= tTouch && f < L(6) + 6 && f - tTouch - k * 5 >= 0;
          return on ? <circle key={`c${k}`} cx={gx(g, p.x)} cy={gy(g, p.y)} r={13 + 30 * q} fill="none" stroke={AMB} strokeWidth={5} opacity={1 - q} /> : null;
        })}
      </GridFig>
      <Chip x={PX} y={240} start={t6} end={L(2)} color={VIO} size={60}>6 pieces</Chip>
      <Eq x={PX} y={200} start={tDiv} end={L(3)} tex={T`30 \div 6 = 5`} />
      <Eq x={PX} y={300} start={t18} end={L(3)} tex={T`18 \div 6 = 3`} />
      <Chip x={PX} y={410} start={t53} end={L(3)} color={GRN} size={60}>block: 5 by 3</Chip>
      {/* zoom into the first block */}
      <Stage>
        <g opacity={ease(f, L(3) + 4, 12) * (1 - ease(f, zEnd, 8))}>
          <rect x={zx} y={zy - 3 * zs} width={5 * zs} height={3 * zs} fill="#fff" />
          {first.map(({ i, j }, k) => {
            const st = t7 - 10 + k * 3;
            return f >= st ? <rect key={k} x={zx + i * zs} y={zy - (j + 1) * zs} width={zs} height={zs} fill={GT} opacity={ease(f, st, 8)} /> : null;
          })}
          {range(6).map((k) => <line key={`a${k}`} x1={zx + k * zs} y1={zy} x2={zx + k * zs} y2={zy - 3 * zs} stroke={k > 0 && k < 5 && f >= t4 ? VIO : '#aab2c3'} strokeWidth={k > 0 && k < 5 && f >= t4 ? 6 : 3} />)}
          {range(4).map((k) => <line key={`b${k}`} x1={zx} y1={zy - k * zs} x2={zx + 5 * zs} y2={zy - k * zs} stroke={k > 0 && k < 3 && f >= t2 ? BLU : '#aab2c3'} strokeWidth={k > 0 && k < 3 && f >= t2 ? 6 : 3} />)}
          <rect x={zx} y={zy - 3 * zs} width={5 * zs} height={3 * zs} fill="none" stroke="#6b7385" strokeWidth={5} />
          <line x1={zx} y1={zy} x2={zx + 5 * zs} y2={zy - 3 * zs} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      <Label x={zx + 250} y={zy + 24} start={tNo} end={zEnd} size={52} color={C.ink}>3 and 5 share no factor</Label>
      <Build x={zx + 60} y={zy + 110} size={72} end={zEnd} parts={[['1', t1], [T`+\,4`, t4], [T`+\,2`, t2], [T`=\,7`, t7]]} />
      <Label x={PX + 20} y={240} start={tTouch} end={L(6)} size={58} color={AMB} center={false} weight={900}>touch only at corners</Label>
      <Build x={PX} y={400} size={78} end={L(7)} parts={[[T`6 \times 7 =`, t67], [gc(42), t42]]} />
      <Card x={PX - 10} y={190} w={750} start={tCard} size={50} border={GRN}>width + height − biggest number that divides both</Card>
      <Build x={PX} y={440} size={68} parts={[[T`30 + 18 = 48`, t48]]} />
      <Build x={PX} y={540} size={68} parts={[[T`48 - 6 = `, t6m], [gc(42), t6m + 14]]} />
      <Card x={PX - 10} y={650} w={770} start={tTip} size={44} color={C.ink}>Big shared factor? Solve one block, then multiply.</Card>
    </>
  );
};

// ---------- Common traps ----------
type TrapRow = { tex: string; start: number; strike?: number };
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
      {note2 && <div style={{ fontSize: 44, fontWeight: 900, color: C.green, opacity: ease(f, note2Start ?? start, 10), lineHeight: 1.2, marginTop: 6 }}>{note2}</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tE = wf(scene, 0, 'choice e', 0), tEn = wf(scene, 1, 'skips');
  const tD = wf(scene, 2, 'choice d', 0), tDn = wf(scene, 2, 'before taking off');
  const tC = wf(scene, 3, 'choice c', 0), tCn = wf(scene, 4, 'three divides');
  const tA = wf(scene, 5, 'choice a', 0);
  const tA1 = wf(scene, 6, 'thirty minus six'), tA2 = wf(scene, 6, 'eighteen minus six'), tA3 = wf(scene, 6, 'together');
  const tTake = wf(scene, 7, 'that takes off'), tOnce = wf(scene, 7, 'shortcut takes');
  return (
    <>
      <Trap x={60} y={140} w={880} h={232} start={tE} letter="E" value="48" rows={[{ tex: T`30 + 18 = 48`, start: tE + 6 }]} note="no fix for the grid points" noteStart={tEn} />
      <Trap x={980} y={140} w={880} h={232} start={tD} letter="D" value="47" rows={[{ tex: T`1 + 29 + 17 = 47`, start: tD + 6 }]} note="forgot to subtract 5" noteStart={tDn} />
      <Trap x={60} y={385} w={880} h={290} start={tC} letter="C" value="45" rows={[{ tex: T`48 - 3 = 45`, start: tC + 6 }]} note="3 divides both, but 6 is the biggest" noteStart={tCn} />
      <Trap x={980} y={385} w={880} h={425} start={tA} letter="A" value="36" rows={[{ tex: T`30 - 6 = 24`, start: tA1 }, { tex: T`18 - 6 = 12`, start: tA2 }, { tex: T`24 + 12 = 36`, start: tA3 }]} note="takes off 12" noteStart={tTake} note2="shortcut takes off 6 once" note2Start={tOnce} />
      {[0, 1, 2].map((k) => (
        <Strike key={k} x={1010} y={385 + 18 + 58 + 6 + 62 * k + 31 + 12} w={420} start={tTake - 8 + k * 6} />
      ))}
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mk = (p: number) => ({ background: `linear-gradient(${GT}, ${GT})`, backgroundSize: `${ease(f, p, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat' as const, borderRadius: 8, padding: '0 4px' });
  return (
    <>
      <GridFig g={G21} />
      <SideLabels g={G21} start={0} pulse={wf(scene, 0, 'twenty-one by fourteen', 2)} />
      <div style={{ position: 'absolute', left: VPX, top: 200, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 30px', fontSize: 50, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, 4) }}>
        A <b>21 by 14</b> rectangle on grid paper. <span style={mk(wf(scene, 1, 'through the inside'))}>Through the inside of how many unit squares does its diagonal pass?</span>
      </div>
    </>
  );
};

// ---------- Variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G21;
  const L = (i: number) => at(scene, i);
  const t0 = wf(scene, 0, 'the biggest');
  const t7 = wf(scene, 0, 'is seven', 0);
  const tA = wf(scene, 1, 'twenty-one over seven');
  const tB = wf(scene, 1, 'fourteen over seven');
  const tBlk = wf(scene, 1, 'seven blocks');
  const t1 = wf(scene, 2, 'one, plus', 0);
  const t2 = wf(scene, 2, 'plus two');
  const t1b = wf(scene, 2, 'plus one hor');
  const t4 = wf(scene, 2, 'four squares');
  const tTimes = L(3) + 4;
  const t28 = segStart(scene, 3, 1);
  const tS = wf(scene, 4, 'twenty-one plus');
  const tM = wf(scene, 4, 'minus seven');
  const zs = 100, zx = VPX + 30, zy = 380; // zoom: 100 px per cell
  const zEnd = L(3);
  const first = cellsOf(3, 2);
  const shade: Shade[] = f >= t28 ? cellsOf(21, 14).map(({ i, j }) => ({ i, j, start: t28 + Math.floor(i / 3) * 8 + (i % 3) })) : [];
  const col = (k: number) => (k % 2 === 0 ? GRN : VIO);
  return (
    <>
      <GridFig g={g} diagW={5} shade={shade}>
        {range(7).map((k) => {
          const p = ease(f, tBlk + k * 7, 12);
          return p > 0 ? <rect key={k} x={gx(g, 3 * k)} y={gy(g, 2 * k + 2)} width={3 * g.u} height={2 * g.u} fill="none" stroke={col(k)} strokeWidth={5} opacity={p} strokeDasharray="14 8" /> : null;
        })}
        {range(6).map((k) => (f >= tBlk + 30 + k * 4 ? <circle key={k} cx={gx(g, 3 * (k + 1))} cy={gy(g, 2 * (k + 1))} r={13} fill={VIO} stroke="#fff" strokeWidth={3.5} /> : null))}
      </GridFig>
      <Label x={VPX} y={190} start={t0} end={L(2)} size={54} center={false} w={860}>
        biggest number that divides 21 and 14:{' '}
        <span style={{ color: GRN, fontWeight: 900, opacity: ease(f, t7, 8) }}>7</span>
      </Label>
      <Eq x={VPX} y={330} start={tA} end={L(2)} tex={T`21 \div 7 = 3`} />
      <Eq x={VPX} y={420} start={tB} end={L(2)} tex={T`14 \div 7 = 2`} />
      <Stage>
        <g opacity={ease(f, L(2) + 4, 12) * (1 - ease(f, zEnd, 8))}>
          <rect x={zx} y={zy - 2 * zs} width={3 * zs} height={2 * zs} fill="#fff" />
          {first.map(({ i, j }, k) => {
            const st = t4 - 12 + k * 3;
            return f >= st ? <rect key={k} x={zx + i * zs} y={zy - (j + 1) * zs} width={zs} height={zs} fill={GT} opacity={ease(f, st, 8)} /> : null;
          })}
          {range(4).map((k) => <line key={`a${k}`} x1={zx + k * zs} y1={zy} x2={zx + k * zs} y2={zy - 2 * zs} stroke={k > 0 && k < 3 && f >= t2 ? VIO : '#aab2c3'} strokeWidth={k > 0 && k < 3 && f >= t2 ? 6 : 3} />)}
          {range(3).map((k) => <line key={`b${k}`} x1={zx} y1={zy - k * zs} x2={zx + 3 * zs} y2={zy - k * zs} stroke={k === 1 && f >= t1b ? BLU : '#aab2c3'} strokeWidth={k === 1 && f >= t1b ? 6 : 3} />)}
          <rect x={zx} y={zy - 2 * zs} width={3 * zs} height={2 * zs} fill="none" stroke="#6b7385" strokeWidth={5} />
          <line x1={zx} y1={zy} x2={zx + 3 * zs} y2={zy - 2 * zs} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      <Build x={zx} y={zy + 40} size={72} end={zEnd} parts={[['1', t1], [T`+\,2`, t2], [T`+\,1`, t1b], [T`=\,4`, t4]]} />
      <Build x={VPX} y={200} size={78} parts={[[T`7 \times 4 =`, tTimes], [gc(28), t28]]} />
      <Build x={VPX} y={320} size={68} parts={[[T`21 + 14 = 35`, tS]]} />
      <Build x={VPX} y={420} size={68} parts={[[T`35 - 7 = `, tM], [gc(28), tM + 14]]} />
      <CheckMark x={VPX + 470} y={428} start={tM + 20} size={64} />
      <Confetti x={1520} y={690} start={lineEnd(scene, 3) - 14} seed={21} />
      <Badge x={1500} y={700} value="28" start={t28 + 4} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Card x={300} y={210} w={1320} start={wf(scene, 0, 'start with', 2)} end={L1 + 400} size={62} border={GRN}>
        1 + grid lines crossed − grid points passed
      </Card>
      <Card x={300} y={470} w={1320} start={wf(scene, 1, 'width plus', 2)} end={at(scene, 2, 0.05)} size={62} border={VIO}>
        width + height − biggest number that divides both
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Test the rule yourself!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 30 by 18 grid with a bright diagonal. No shading, no grid points, no answer.
export const Thumb: React.FC = () => {
  const u = 21, W = 30, H = 18;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', 'Squares?', <span key="s" style={{ fontSize: 64, color: VIO }}>30 × 18</span>]}>
      <svg width={W * u + 24} height={H * u + 24} viewBox={`-12 -12 ${W * u + 24} ${H * u + 24}`}>
        <rect x={0} y={0} width={W * u} height={H * u} fill="#fff" />
        {range(W + 1).map((i) => <line key={`v${i}`} x1={i * u} y1={0} x2={i * u} y2={H * u} stroke="#cfd5e3" strokeWidth={1.6} />)}
        {range(H + 1).map((j) => <line key={`h${j}`} x1={0} y1={j * u} x2={W * u} y2={j * u} stroke="#cfd5e3" strokeWidth={1.6} />)}
        <rect x={0} y={0} width={W * u} height={H * u} fill="none" stroke="#6b7385" strokeWidth={6} />
        <line x1={0} y1={H * u} x2={W * u} y2={0} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
