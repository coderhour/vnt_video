import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-farthest-holes-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = '#f5a623';
const CREAM = '#fdf3dc';
const INK = '#3a3f55';
const GB = '#dfe7f3';
const TEAL = '#12a5a0';

type P = [number, number];
/** Paper-unit frame: (cx, cy) is unit (0, 0), s px per unit, v grows upward. */
type O = { cx: number; cy: number; s: number };
const mp = (o: O) => ([u, v]: P): P => [o.cx + o.s * u, o.cy - o.s * v];

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; right?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, right = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = center ? '-50%' : right ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${tx}) translateY(${(1 - ease(f, start, 10)) * 10}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : right ? 'right' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textShadow: '0 0 5px #fff, 0 0 5px #fff, 0 0 8px #fff', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A label centred on a paper-unit point (offset in px). */
const UL: React.FC<{ o: O; p: P; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ o, p, dx = 0, dy = 0, start, end, color = C.ink, size = 52, children }) => {
  const [x, y] = mp(o)(p);
  return <Label x={x + dx} y={y + dy - size * 0.6} center start={start} end={end} color={color} size={size} weight={900}>{children}</Label>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const BigBadge: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, end = INF, children, size = 96 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 999, padding: '2px 52px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 32px rgba(33,196,93,0.35)', opacity: 1 - ease(f, end - 7, 7) }}>
      {children}
    </div>
  );
};

/** Equation rows that each fade in at their own frame (a number shows only when said). */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 60, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>;
};

// ---------- drawing ----------
const Hole: React.FC<{ x: number; y: number; r: number; start: number; end?: number; copy?: boolean }> = ({ x, y, r, start, end = INF, copy = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={x} cy={y} r={r * Math.min(1, pop(f, start))} fill={INK} stroke={copy ? VIO : '#fff'} strokeWidth={copy ? 4 : 3} />;
};

/** A hole that slides from unit a to unit b over `dur` frames (the mirror copy). */
const Slide: React.FC<{ o: O; a: P; b: P; start: number; r: number; dur?: number }> = ({ o, a, b, start, r, dur = 22 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = ease(f, start, dur);
  const [x0, y0] = mp(o)(a), [x1, y1] = mp(o)(b);
  return <Hole x={x0 + (x1 - x0) * t} y={y0 + (y1 - y0) * t} r={r} start={start} copy />;
};

const Seg: React.FC<{ o: O; a: P; b: P; start: number; end?: number; color?: string; width?: number; dash?: string; dur?: number }> = ({ o, a, b, start, end = INF, color = INK, width = 6, dash, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x0, y0] = mp(o)(a), [x1, y1] = mp(o)(b);
  const t = ease(f, start, dur);
  return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * t} y2={y0 + (y1 - y0) * t} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />;
};

const Poly: React.FC<{ o: O; ps: P[]; start: number; end?: number; color: string; fill?: string; width?: number }> = ({ o, ps, start, end = INF, color, fill = 'none', width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={ps.map((p) => mp(o)(p).join(',')).join(' ')} fill={fill} stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} />;
};

/** The unfolded sheet, n units from the centre each way. The folded quarter (top right) is cream, the rest light blue-grey. */
const Sheet: React.FC<{ o: O; n: number; start: number; end?: number }> = ({ o, n, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = mp(o);
  const [x0, y0] = m([-n, n]);
  const [xc, yc] = m([0, 0]);
  const w = 2 * n * o.s;
  return (
    <g opacity={ease(f, start, 12) * (1 - ease(f, end - 8, 8))}>
      <rect x={x0} y={y0} width={w} height={w} fill={GB} stroke={INK} strokeWidth={4} />
      <rect x={xc} y={y0} width={n * o.s} height={n * o.s} fill={CREAM} />
      <line x1={x0} y1={yc} x2={x0 + w} y2={yc} stroke={VIO} strokeWidth={5} strokeDasharray="14 9" />
      <line x1={xc} y1={y0} x2={xc} y2={y0 + w} stroke={VIO} strokeWidth={5} strokeDasharray="14 9" />
    </g>
  );
};

/** The folded square: left and bottom are the folds (violet dashed), top and right are open edges. */
const Folded: React.FC<{ o: O; n: number; fold?: number; start?: number; end?: number; stack?: boolean }> = ({ o, n, fold = INF, start = 0, end = INF, stack = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = mp(o);
  const [x, y] = m([0, n]);
  const [xb, yb] = m([0, 0]);
  const w = n * o.s;
  const fo = ease(f, fold, 10);
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 8, 8))}>
      {stack && [3, 2, 1].map((k) => <rect key={k} x={x + 7 * k} y={y - 7 * k} width={w} height={w} fill={CREAM} stroke={INK} strokeWidth={2.5} />)}
      <rect x={x} y={y} width={w} height={w} fill={CREAM} stroke={INK} strokeWidth={3} />
      <line x1={xb} y1={yb} x2={xb} y2={y} stroke={VIO} strokeWidth={8} strokeDasharray="16 10" opacity={fo} />
      <line x1={xb} y1={yb} x2={x + w} y2={yb} stroke={VIO} strokeWidth={8} strokeDasharray="16 10" opacity={fo} />
    </g>
  );
};

// ---------- the question ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz = 44, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A 20 by 20 square of paper is folded in half and then in half again to make the 10 by 10 square shown. {mk(m1, 'A hole is punched through all the layers, 3 from one fold and 4 from the other fold.')} After unfolding, what is the {mk(m3, 'greatest distance')} between the centers of two of the holes?
      {m2 < INF && <></>}
    </div>
  );
};

const CHOICES = ['5', '7', '8', '10', '14'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; mark?: Record<number, number> }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, mark = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const pl = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const bad = mark[i] !== undefined && f >= mark[i];
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : bad ? RED : C.ink, border: `4px solid ${green ? OK : bad ? RED : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : bad ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// geometry: folded square FO (10 units at 40 px) and the open sheet OS (20 units at 30 px)
const FO: O = { cx: 300, cy: 720, s: 40 };
const OS: O = { cx: 1450, cy: 460, s: 30 };
const HOLE: P = [3, 4];
const HR = 14; // hole radius on FO
const SR = 9; // hole radius on the sheet
const sheetHoles = (o: O, a: number, b: number, starts: number[], r = SR) =>
  ([[a, b], [-a, b], [a, -b], [-a, -b]] as P[]).map(([u, v], i) => {
    const [x, y] = mp(o)([u, v]);
    return <Hole key={i} x={x} y={y} r={r} start={starts[i]} copy={i > 0} />;
  });
const NOW = 0;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o: O = { cx: 640, cy: 760, s: 52 };
  const [hx, hy] = mp(o)([3.2, 4.2]);
  const hit = at(scene, 0, 0.42);
  const down = ease(f, hit - 26, 22);
  const up = ease(f, hit + 8, 18);
  const py = hy - 330 + 330 * down - 330 * up;
  return (
    <Stage>
      <Folded o={o} n={10} fold={NOW} stack />
      <Hole x={hx} y={hy} r={18} start={hit} />
      <g transform={`translate(${hx} ${py})`}>
        <rect x={-26} y={-190} width={52} height={150} rx={10} fill="#8a90a8" stroke={INK} strokeWidth={4} />
        <rect x={-62} y={-205} width={124} height={30} rx={12} fill={INK} />
        <polygon points="-14,-40 14,-40 8,-4 -8,-4" fill="#c3cde0" stroke={INK} strokeWidth={3} />
      </g>
    </Stage>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const f2 = L(1, 0.35), f3 = L(2, 0);
  const t1 = 1 - 2 * ease(f, f2 + 10, 26); // left half flips over the vertical crease
  const t2 = 1 - 2 * ease(f, f2 + 60, 26); // bottom half flips up
  const D: O = { cx: 400, cy: 520, s: 20 };
  const [x0, y0] = mp(D)([-10, 10]);
  const Q = (x: number, y: number) => <rect x={x} y={y} width={200} height={200} fill={CREAM} stroke={INK} strokeWidth={3} />;
  const demo = f >= L(1) && f < f3 + 8;
  const pulses = [0, 1, 2, 3, 4].map((i) => L(5, 0.12 + i * 0.16));
  return (
    <>
      <Stage>
        <Folded o={FO} n={10} fold={L(2, 0.5)} start={0} end={L(1)} />
        <Folded o={FO} n={10} fold={L(2, 0.5)} start={f3} />
        {demo && (
          <g opacity={ease(f, L(1), 8) * (1 - ease(f, f3 - 2, 10))}>
            {Q(400, 320)}
            <g transform={`translate(400 0) scale(${t1} 1) translate(-400 0)`}>{Q(200, 320)}</g>
            <g transform={`translate(0 520) scale(1 ${t2}) translate(0 -520)`}>
              {Q(400, 520)}
              <g transform={`translate(400 0) scale(${t1} 1) translate(-400 0)`}>{Q(200, 520)}</g>
            </g>
          </g>
        )}
        <Hole x={mp(FO)(HOLE)[0]} y={mp(FO)(HOLE)[1]} r={HR} start={L(3, 0.3)} />
        <Seg o={FO} a={[0, 4]} b={[3, 4]} start={L(3, 0.45)} color={OK} width={7} dash="14 10" />
        <Seg o={FO} a={[3, 0]} b={[3, 4]} start={L(3, 0.7)} color={OK} width={7} dash="14 10" />
      </Stage>
      <QCard x={740} y={110} w={1140} m1={L(3)} m3={L(4, 0.5)} />
      <ChoiceRow x={760} y={600} start={L(1)} pulses={pulses} />
      <UL o={FO} p={[1.5, 4]} dy={-40} start={L(3, 0.5)} color={OK}>3</UL>
      <UL o={FO} p={[3, 2]} dx={36} start={L(3, 0.75)} color={OK}>4</UL>
      <Label x={FO.cx - 40} y={FO.cy - 200 - 40} right start={L(2, 0.5)} color={VIO} size={52}>fold</Label>
      <Label x={FO.cx + 200} y={FO.cy + 16} center start={L(2, 0.6)} color={VIO} size={52}>fold</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hp = mp(FO)(HOLE);
  const pul = 1 + 0.35 * Math.max(0, Math.sin(((f - L(0, 0.2)) / 9)));
  return (
    <>
      <Stage>
        <Folded o={FO} n={10} fold={0} />
        <Seg o={FO} a={[0, 4]} b={[3, 4]} start={L(0, 0.15)} color={OK} width={9} dur={18} />
        <Seg o={FO} a={[3, 0]} b={[3, 4]} start={L(0, 0.4)} color={OK} width={9} dur={18} />
        <Hole x={hp[0]} y={hp[1]} r={HR * (f >= L(0, 0.2) ? pul : 1)} start={0} />
      </Stage>
      <UL o={FO} p={[1.5, 4]} dy={-40} start={L(0, 0.2)} color={OK}>3</UL>
      <UL o={FO} p={[3, 2]} dx={36} start={L(0, 0.5)} color={OK}>4</UL>
      <Label x={FO.cx - 40} y={FO.cy - 240} right start={0} color={VIO} size={52}>fold</Label>
      <Label x={FO.cx + 200} y={FO.cy + 16} center start={0} color={VIO} size={52}>fold</Label>
      <Chip x={740} y={300} start={L(1, 0.3)} color={VIO} size={50}>Greatest distance between two holes?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const o: O = { cx: 170, cy: 760, s: 28 };
  const hp = mp(o)(HOLE);
  return (
    <>
      <Stage>
        <Folded o={o} n={10} fold={0} />
        <Hole x={hp[0]} y={hp[1]} r={10} start={0} />
        <Seg o={o} a={[0, 4]} b={[3, 4]} start={0} color={OK} width={6} dash="14 10" />
        <Seg o={o} a={[3, 0]} b={[3, 4]} start={0} color={OK} width={6} dash="14 10" />
      </Stage>
      <UL o={o} p={[1.5, 4]} dy={-36} start={0} color={OK} size={40}>3</UL>
      <UL o={o} p={[3, 2]} dx={32} start={0} color={OK} size={40}>4</UL>
      <Label x={o.cx - 30} y={o.cy - 10 * o.s - 30} right start={0} color={VIO} size={40}>fold</Label>
      <Label x={o.cx + 5 * o.s} y={o.cy + 14} center start={0} color={VIO} size={40}>fold</Label>
      <QCard x={480} y={110} w={900} sz={40} />
      <ChoiceRow x={500} y={640} />
      <Countdown scene={scene} seconds={5} x={1640} y={500} tick={TICK} />
    </>
  );
};

// ---------- solution 1: unfold ----------
const Open: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hp = mp(FO)(HOLE);
  const c = [L(1, 0.3), L(3, 0.3)];
  return (
    <>
      <Stage>
        <Folded o={FO} n={10} fold={0} />
        <Hole x={hp[0]} y={hp[1]} r={HR} start={0} />
        <Sheet o={OS} n={10} start={L(0, 0.2)} />
        <Hole x={mp(OS)([3, 4])[0]} y={mp(OS)([3, 4])[1]} r={SR} start={L(0, 0.2)} />
        <Slide o={OS} a={[3, 4]} b={[-3, 4]} start={c[0]} r={SR} />
        <Slide o={OS} a={[3, 4]} b={[3, -4]} start={c[1]} r={SR} />
        <Slide o={OS} a={[-3, 4]} b={[-3, -4]} start={c[1]} r={SR} />
        <Seg o={OS} a={[0, 4]} b={[3, 4]} start={L(1, 0.55)} color={OK} width={6} />
        <Seg o={OS} a={[0, 4]} b={[-3, 4]} start={L(1, 0.65)} color={OK} width={6} />
        <Seg o={OS} a={[-3, 4]} b={[3, 4]} start={L(2, 0.3)} color={TEAL} width={6} dur={14} end={L(4, 0.5)} />
        <Seg o={OS} a={[3, 0]} b={[3, 4]} start={L(3, 0.55)} color={OK} width={6} end={L(4, 0.5)} />
        <Seg o={OS} a={[3, 0]} b={[3, -4]} start={L(3, 0.65)} color={OK} width={6} end={L(4, 0.5)} />
        <Poly o={OS} ps={[[-3, -4], [3, -4], [3, 4], [-3, 4]]} start={L(4, 0.55)} color={AMB} width={7} />
      </Stage>
      <Chip x={100} y={170} start={L(0, 0.3)} color={VIO} size={52} soft>a fold = a mirror</Chip>
      <Label x={FO.cx - 40} y={FO.cy - 240} right start={0} color={VIO} size={52}>fold</Label>
      <Label x={FO.cx + 200} y={FO.cy + 16} center start={0} color={VIO} size={52}>fold</Label>
      <UL o={FO} p={[1.5, 4]} dy={-40} start={L(1, 0.1)} color={OK}>3</UL>
      <UL o={OS} p={[1.5, 4]} dy={44} start={L(1, 0.6)} end={L(4, 0.5)} color={OK}>3</UL>
      <UL o={OS} p={[-1.5, 4]} dy={44} start={L(1, 0.7)} end={L(4, 0.5)} color={OK}>3</UL>
      <UL o={OS} p={[0, 4]} dy={-62} start={L(2, 0.35)} end={L(4, 0.5)} color={TEAL}>6</UL>
      <UL o={OS} p={[3.9, 2]} dx={0} start={L(3, 0.6)} end={L(4, 0.5)} color={OK}>4</UL>
      <UL o={OS} p={[3.9, -2]} dx={0} start={L(3, 0.7)} end={L(4, 0.5)} color={OK}>4</UL>
      <UL o={OS} p={[0, 4]} dy={-62} start={L(4, 0.5)} color={AMB}>6</UL>
      <UL o={OS} p={[4.2, 0]} start={L(4, 0.55)} color={AMB}>8</UL>
      <Eq x={780} y={200} start={L(2, 0.3)}>3 + 3 = 6</Eq>
      <Eq x={780} y={290} start={L(4, 0.1)}>4 + 4 = 8</Eq>
      <Label x={780} y={400} w={360} start={L(4, 0.6)} size={48} color="#c9820a">rectangle<br />6 by 8</Label>
    </>
  );
};

const RECT: P[] = [[-3, -4], [3, -4], [3, 4], [-3, 4]];
const allHoles = (o: O, a: number, b: number, r = SR) => sheetHoles(o, a, b, [0, 0, 0, 0], r);

const Diagonal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const [cx, cy] = mp(OS)([3, -4]);
  const end = at(scene, 4, 0.95);
  return (
    <>
      <Stage>
        <Sheet o={OS} n={10} start={0} />
        <Poly o={OS} ps={RECT} start={0} color={AMB} width={7} />
        {allHoles(OS, 3, 4)}
        <Seg o={OS} a={[-3, -4]} b={[3, 4]} start={L(0, 0.55)} color={OK} width={9} />
        <path d={`M ${cx - 30} ${cy} L ${cx - 30} ${cy - 30} L ${cx} ${cy - 30}`} fill="none" stroke={INK} strokeWidth={5} opacity={ease(useCurrentFrame(), L(1, 0.5), 8)} />
      </Stage>
      <UL o={OS} p={[0, -4]} dy={64} start={0} color={AMB}>6</UL>
      <UL o={OS} p={[4.2, 0]} start={0} color={AMB}>8</UL>
      <UL o={OS} p={[-1.1, 1.1]} start={L(0, 0.6)} end={L(4, 0.3)} color={OK}>?</UL>
      <UL o={OS} p={[-1.1, 1.1]} start={L(4, 0.35)} color={OK}>10</UL>
      <Eq x={100} y={190} start={L(2, 0.15)}>6² = 36</Eq>
      <Eq x={100} y={280} start={L(2, 0.35)}>8² = 64</Eq>
      <Eq x={100} y={370} start={L(2, 0.7)}>36 + 64 = 100</Eq>
      <Eq x={100} y={470} start={L(3, 0.1)} color={VIO}>? × ? = 100</Eq>
      <ChoiceRow x={80} y={640} size={44} greenAt={end} />
      <Confetti x={900} y={700} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const hs = [3, 4, 5, 6].map((k) => L(k === 3 ? 3 : k - 1, 0.2));
  void hs;
  const [x0, y0] = mp(OS)([0, 0]);
  const tri = [[0, 0], [3, 0], [3, 4]] as P[];
  const spokeStart = [L(3, 0.2), L(3, 0.35), L(3, 0.5), L(3, 0.65)];
  return (
    <>
      <Stage>
        <Sheet o={OS} n={10} start={0} />
        {allHoles(OS, 3, 4)}
        <circle cx={x0} cy={y0} r={12 * Math.min(1, pop(f, L(0, 0.55)))} fill={VIO} stroke="#fff" strokeWidth={4} opacity={f >= L(0, 0.55) ? 1 : 0} />
        <Poly o={OS} ps={tri} start={L(1, 0.3)} color={OK} width={6} />
        {([[3, 4], [-3, 4], [3, -4], [-3, -4]] as P[]).map((p, i) => (
          <Seg key={i} o={OS} a={[0, 0]} b={p} start={spokeStart[i]} end={i === 0 ? INF : INF} color={i < 4 ? VIO : OK} width={i === 0 ? 7 : 6} />
        ))}
        <Seg o={OS} a={[-3, 4]} b={[3, -4]} start={L(4, 0.35)} end={L(5, 0.2)} color={OK} width={10} />
        <Seg o={OS} a={[3, -4]} b={[-3, 4]} start={L(4, 0.35)} end={L(5, 0.2)} color={OK} width={10} />
        <Seg o={OS} a={[3, 4]} b={[0, 0]} start={L(5, 0.15)} color={AMB} width={10} end={L(6, 0)} />
        <Seg o={OS} a={[0, 0]} b={[-3, 4]} start={L(5, 0.2)} color={AMB} width={10} end={L(6, 0)} />
        <Seg o={OS} a={[3, 4]} b={[-3, 4]} start={L(5, 0.4)} color={TEAL} width={8} end={L(6, 0)} />
      </Stage>
      <Label x={x0 - 100} y={y0 - 70} right start={L(0, 0.55)} color={VIO} size={48}>center</Label>
      <UL o={OS} p={[3.9, 2]} start={L(1, 0.35)} color={OK}>4</UL>
      <UL o={OS} p={[1.5, 0]} dy={44} start={L(1, 0.45)} color={OK}>3</UL>
      <UL o={OS} p={[1.5, 2]} dx={-30} dy={-24} start={L(2, 0.3)} color={VIO}>5</UL>
      <UL o={OS} p={[-1.5, 2]} dx={-32} dy={-14} start={L(3, 0.3)} color={VIO}>5</UL>
      <UL o={OS} p={[1.5, -2]} dx={34} dy={10} start={L(3, 0.5)} color={VIO}>5</UL>
      <UL o={OS} p={[-1.5, -2]} dx={-32} dy={20} start={L(3, 0.6)} color={VIO}>5</UL>
      <Eq x={100} y={200} start={L(1, 0.4)}>3² + 4² = 9 + 16 = 25</Eq>
      <Eq x={100} y={300} start={L(2, 0.3)} color={VIO}>5 × 5 = 25</Eq>
      <Eq x={100} y={400} start={L(4, 0.5)} color={OK}>5 + 5 = 10</Eq>
      <Label x={100} y={510} w={800} start={L(5, 0.5)} size={48} color="#c9820a">bent path through the center: 10</Label>
      <Label x={100} y={580} w={800} start={L(5, 0.7)} size={48} color={TEAL}>straight side: 6</Label>
      <Card x={100} y={670} w={920} h={170} start={L(6, 0.35)} color={VIO}>
        <div style={{ padding: '14px 30px', fontSize: 50, fontWeight: 900, lineHeight: 1.2, color: VIO }}>Pick it when you spot a 3-4-5 right triangle</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const [x0, y0] = mp(OS)([0, 0]);
  const dia: P[] = [[-3, -4], [3, 4]];
  return (
    <>
      <Stage>
        <Sheet o={OS} n={10} start={0} />
        {allHoles(OS, 3, 4)}
        <circle cx={x0} cy={y0} r={11} fill={VIO} stroke="#fff" strokeWidth={4} />
        <Seg o={OS} a={[0, 0]} b={[3, 4]} start={L(0, 0.2)} end={L(1, 0)} color={RED} width={8} />
        <Seg o={OS} a={[0, 0]} b={[3, 0]} start={L(1, 0.3)} end={L(3, 0)} color={RED} width={8} />
        <Seg o={OS} a={[3, 0]} b={[3, 4]} start={L(1, 0.5)} end={L(3, 0)} color={RED} width={8} />
        <Seg o={OS} a={[3, -4]} b={[3, 4]} start={L(3, 0.25)} end={L(4, 0)} color={RED} width={8} />
        <Seg o={OS} a={dia[0]} b={dia[1]} start={L(3, 0.55)} color={OK} width={7} />
        <Seg o={OS} a={[-3, -4]} b={[3, -4]} start={L(4, 0.2)} color={RED} width={8} />
        <Seg o={OS} a={[3, -4]} b={[3, 4]} start={L(4, 0.4)} color={RED} width={8} />
      </Stage>
      <UL o={OS} p={[1.5, 2]} dx={-26} dy={-28} start={L(0, 0.3)} end={L(1, 0)} color={RED}>5</UL>
      <UL o={OS} p={[1.5, 0]} dy={44} start={L(1, 0.4)} end={L(3, 0)} color={RED}>3</UL>
      <UL o={OS} p={[3.9, 2]} start={L(1, 0.55)} end={L(3, 0)} color={RED}>4</UL>
      <UL o={OS} p={[4.2, 0]} start={L(3, 0.3)} end={L(4, 0)} color={RED}>8</UL>
      <UL o={OS} p={[-1.1, 1.1]} start={L(3, 0.6)} color={OK}>10</UL>
      <UL o={OS} p={[0, -4]} dy={64} start={L(4, 0.25)} color={RED}>6</UL>
      <UL o={OS} p={[4.2, 0]} start={L(4, 0.45)} color={RED}>8</UL>
      <ChoiceRow x={80} y={150} size={44} start={0} mark={{ 0: L(0, 0.5), 1: L(2, 0.3), 2: L(3, 0.8), 4: L(5, 0.3) }} />
      <Eq x={100} y={250} start={L(1, 0.4)} end={L(3, 0)} color={RED}>3 + 4 = 7</Eq>
      <Eq x={100} y={250} start={L(4, 0.5)} color={RED}>6 + 8 = 14</Eq>
      <Label x={100} y={340} w={720} start={L(2, 0.3)} end={L(3, 0)} size={48} color={RED}>meet at a square corner, reach only the center</Label>
      <Label x={100} y={340} w={720} start={L(5, 0.3)} size={48} color={RED}>a walk along two sides is longer than the straight line</Label>
      <Card x={80} y={620} w={1000} h={200} start={L(6, 0.35)} color={VIO}>
        <div style={{ padding: '14px 30px', fontSize: 48, fontWeight: 900, lineHeight: 1.25, color: VIO }}>Draw the open sheet, mark every hole, pick the farthest pair</div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const VF: O = { cx: 300, cy: 720, s: 26 };
const VarFig: React.FC<{ o: O; at?: number }> = ({ o, at: ls = 0 }) => {
  const hp = mp(o)([5, 12]);
  return (
    <>
      <Stage>
        <Folded o={o} n={15} fold={0} />
        <Hole x={hp[0]} y={hp[1]} r={12} start={0} />
        <Seg o={o} a={[0, 12]} b={[5, 12]} start={ls} color={OK} width={7} dash="14 10" />
        <Seg o={o} a={[5, 0]} b={[5, 12]} start={ls} color={OK} width={7} dash="14 10" />
      </Stage>
      <UL o={o} p={[2.5, 12]} dy={-40} start={ls} color={OK}>5</UL>
      <UL o={o} p={[5, 6]} dx={40} start={ls} color={OK}>12</UL>
      <Label x={o.cx - 40} y={o.cy - 15 * o.s - 40} right start={0} color={VIO} size={52}>fold</Label>
      <Label x={o.cx + 7.5 * o.s} y={o.cy + 16} center start={0} color={VIO} size={52}>fold</Label>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig o={VF} at={at(scene, 1, 0.3)} />
    <Card x={800} y={200} w={1070} h={440} start={at(scene, 0, 0.3)} color={VIO}>
      <div style={{ padding: '18px 36px', fontSize: 46, fontWeight: 700, lineHeight: 1.36 }}>
        A 30 by 30 square is folded the same way, into a 15 by 15 square. This hole is 5 from one fold and 12 from the other. After unfolding, what is the <Mark on={at(scene, 2, 0.3)}>greatest distance</Mark> between the centers of two of the holes?
      </div>
    </Card>
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const o: O = { cx: 150, cy: 780, s: 20 };
  return (
    <>
      <VarFig o={o} />
      <Card x={520} y={150} w={880} h={470} start={0} color={VIO}>
        <div style={{ padding: '18px 36px', fontSize: 42, fontWeight: 700, lineHeight: 1.36 }}>
          A 30 by 30 square is folded the same way, into a 15 by 15 square. This hole is 5 from one fold and 12 from the other. After unfolding, what is the greatest distance between the centers of two of the holes?
        </div>
      </Card>
      <Countdown scene={scene} seconds={5} x={1640} y={500} tick={TICK} />
    </>
  );
};

const VO: O = { cx: 1450, cy: 450, s: 18 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const VR: P[] = [[-5, -12], [5, -12], [5, 12], [-5, 12]];
  const end = at(scene, 3, 0.95);
  const [cx, cy] = mp(VO)([5, -12]);
  return (
    <>
      <Stage>
        <Sheet o={VO} n={15} start={0} />
        <Poly o={VO} ps={VR} start={L(0, 0.2)} color={AMB} width={6} />
        {allHoles(VO, 5, 12, 8)}
        <Seg o={VO} a={[-5, -12]} b={[5, 12]} start={L(2, 0.4)} color={OK} width={8} end={L(4, 0)} />
        <path d={`M ${cx - 24} ${cy} L ${cx - 24} ${cy - 24} L ${cx} ${cy - 24}`} fill="none" stroke={INK} strokeWidth={4} opacity={ease(useCurrentFrame(), L(1, 0.3), 8)} />
        <Poly o={VO} ps={[[0, 0], [5, 0], [5, 12]]} start={L(4, 0.1)} color={OK} width={6} />
        {([[5, 12], [-5, 12], [5, -12], [-5, -12]] as P[]).map((p, i) => <Seg key={i} o={VO} a={[0, 0]} b={p} start={L(4, 0.2 + 0.08 * i)} color={VIO} width={6} />)}
      </Stage>
      <UL o={VO} p={[0, -12]} dy={-40} start={L(0, 0.3)} end={L(4, 0)} color={AMB} size={48}>10</UL>
      <UL o={VO} p={[9, 0]} start={L(0, 0.75)} end={L(4, 0)} color={AMB} size={48}>24</UL>
      <Eq x={100} y={190} start={L(0, 0.2)} end={L(1, 0.1)}>5 + 5 = 10</Eq>
      <Eq x={100} y={280} start={L(0, 0.7)} end={L(1, 0.1)}>12 + 12 = 24</Eq>
      <UL o={VO} p={[2.5, 0]} dy={44} start={L(4, 0.4)} color={OK} size={44}>5</UL>
      <UL o={VO} p={[5, 6]} dx={40} start={L(4, 0.5)} color={OK} size={44}>12</UL>
      <Eq x={100} y={190} start={L(1, 0.15)}>10² = 100</Eq>
      <Eq x={100} y={280} start={L(1, 0.45)}>24² = 576</Eq>
      <Eq x={100} y={370} start={L(1, 0.75)}>100 + 576 = 676</Eq>
      <Eq x={100} y={470} start={L(2, 0.1)} color={VIO}>? × ? = 676</Eq>
      <BigBadge x={430} y={560} start={L(3, 0.3)} size={88}>26</BigBadge>
      <Eq x={100} y={700} start={L(4, 0.55)} color={VIO}>13 + 13 = 26</Eq>
      <UL o={VO} p={[3.3, 8]} dx={-34} start={L(4, 0.35)} color={VIO} size={44}>13</UL>
      <Confetti x={500} y={500} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const [x, y] = mp(OS)([3, 4]);
  void x; void y;
  return (
    <>
      <Stage>
        <Sheet o={OS} n={10} start={0} />
        {allHoles(OS, 3, 4)}
        <Seg o={OS} a={[0, 4]} b={[3, 4]} start={L(0, 0.4)} end={L(1, 0)} color={OK} width={7} />
        <Seg o={OS} a={[0, 4]} b={[-3, 4]} start={L(0, 0.5)} end={L(1, 0)} color={OK} width={7} />
        <Poly o={OS} ps={RECT} start={L(1, 0.1)} color={AMB} width={7} />
        <Seg o={OS} a={[-3, -4]} b={[3, 4]} start={L(1, 0.5)} color={OK} width={9} />
      </Stage>
      <UL o={OS} p={[1.5, 4]} dy={44} start={L(0, 0.45)} end={L(1, 0)} color={OK}>3</UL>
      <UL o={OS} p={[-1.5, 4]} dy={44} start={L(0, 0.55)} end={L(1, 0)} color={OK}>3</UL>
      <UL o={OS} p={[0, -4]} dy={64} start={L(1, 0.15)} color={AMB}>6</UL>
      <UL o={OS} p={[4.2, 0]} start={L(1, 0.25)} color={AMB}>8</UL>
      <Card x={100} y={200} w={880} h={230} start={L(0, 0.2)} end={L(1, 0)} color={VIO}>
        <div style={{ padding: '14px 30px', fontSize: 52, fontWeight: 900, lineHeight: 1.25, color: VIO }}>a fold is a mirror: same distance on both sides</div>
      </Card>
      <Card x={100} y={200} w={880} h={230} start={L(1, 0.1)} color={OK}>
        <div style={{ padding: '14px 30px', fontSize: 52, fontWeight: 900, lineHeight: 1.25, color: OK }}>two gaps make a square corner: the farthest pair is the diagonal</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-open': Open,
  'sol1-diagonal': Diagonal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded square with one hole and its violet fold sides, "?" beside it.
export const Thumb: React.FC = () => {
  const o: O = { cx: 130, cy: 560, s: 42 };
  const hp = mp(o)([3, 4]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Open It', <span key="u" style={{ color: RED }}>Up?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640" style={{ overflow: 'visible' }}>
        <g transform="translate(40 -10)">
          <Folded o={o} n={10} fold={-100} start={-100} stack />
          <Hole x={hp[0]} y={hp[1]} r={20} start={-100} />
          <circle cx={560} cy={110} r={62} fill={VIO} />
          <text x={560} y={136} textAnchor="middle" fontSize={88} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">?</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
