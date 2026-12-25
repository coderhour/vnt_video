import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corners-on-circle-34';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const GREY = '#8a91a0';
const INK = C.ink;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;

/** Frame just before the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; center?: boolean; end?: number }> = ({ x, y, start, tex, size = 60, color = INK, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})`, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const OnLine: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 56, color = VIO, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: C.bg, borderRadius: 14, padding: '0 14px', fontSize: size, lineHeight: 1.1, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Horizontal dimension bar from x1 to x2 at y, with a label pill centred on it. */
const Bar: React.FC<{ x1: number; x2: number; y: number; start: number; label: string; color?: string; lx?: number }> = ({ x1, x2, y, start, label, color = VIO, lx }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
        <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={7} />
        <line x1={x1} y1={y - 16} x2={x1} y2={y + 16} stroke={color} strokeWidth={7} />
        <line x1={x2} y1={y - 16} x2={x2} y2={y + 16} stroke={color} strokeWidth={7} />
      </svg>
      <OnLine x={lx ?? (x1 + x2) / 2} y={y} start={start} color={color} size={58}>{label}</OnLine>
    </>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ y?: number; sz: number }> = ({ y = 130, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      A rectangle has perimeter 34, and all four of its corners are on a circle with diameter 13. What is the area of the rectangle?
    </div>
  );
};
const CHOICES = [['A', '30'], ['B', '60'], ['C', '65'], ['D', '78'], ['E', '120']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; greenAt?: number }> = ({ x, y, size, start = 0, greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.12, pop(f, greenAt)) : 1})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{l}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the circle and its rectangle ----------
type Pt = [number, number];
type Geo = { cx: number; cy: number; R: number; hw: number; hh: number };
/** Rectangle half sizes as fractions of R: `off` (deliberately off-scale) morphing to `tr` (true shape) by m in 0..1. Corners always sit on the circle. */
const geo = (cx: number, cy: number, R: number, m = 0, off: Pt = [0.8, 0.6], tr: Pt = [12 / 13, 5 / 13]): Geo => ({ cx, cy, R, hw: R * (off[0] + (tr[0] - off[0]) * m), hh: R * (off[1] + (tr[1] - off[1]) * m) });
const corners = (g: Geo): Pt[] => [[g.cx - g.hw, g.cy - g.hh], [g.cx + g.hw, g.cy - g.hh], [g.cx + g.hw, g.cy + g.hh], [g.cx - g.hw, g.cy + g.hh]];
const poly = (...p: Pt[]) => p.map((v) => v.join(',')).join(' ');

const Fig: React.FC<{ g: Geo; dots?: number; spokes?: number; diag?: number; pulse?: number; center?: number; glow?: number; shade?: number; tri?: number; hot?: number; diagColor?: string; children?: React.ReactNode }> = ({
  g, dots = INF, spokes = INF, diag = INF, pulse = INF, center = INF, glow = INF, shade = 0, tri = INF, hot = INF, diagColor = INK, children,
}) => {
  const f = useCurrentFrame();
  const [TL, TR, BR, BL] = corners(g);
  const per = 2 * (2 * g.hw + 2 * g.hh);
  const gp = ease(f, glow, 40);
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <circle cx={g.cx} cy={g.cy} r={g.R} fill="rgba(60,131,246,0.06)" stroke={BLU} strokeWidth={8} />
      <polygon points={poly(TL, TR, BR, BL)} fill={`rgba(12,194,129,${0.16 + shade})`} />
      {f >= tri && <polygon points={poly(BL, BR, TR)} fill="rgba(123,97,255,0.30)" opacity={ease(f, tri, 12)} />}
      {f >= spokes && corners(g).map(([x, y], i) => {
        const p = ease(f, spokes + i * 4, 14);
        return <line key={i} x1={g.cx} y1={g.cy} x2={g.cx + (x - g.cx) * p} y2={g.cy + (y - g.cy) * p} stroke={VIO} strokeWidth={8} strokeLinecap="round" />;
      })}
      {f >= diag && (
        <g stroke={diagColor} strokeWidth={6} strokeLinecap="round" opacity={ease(f, diag, 14)}>
          <line x1={TL[0]} y1={TL[1]} x2={BR[0]} y2={BR[1]} />
          <line x1={TR[0]} y1={TR[1]} x2={BL[0]} y2={BL[1]} />
        </g>
      )}
      {f >= hot && <line x1={TL[0]} y1={TL[1]} x2={BR[0]} y2={BR[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={ease(f, hot, 10)} />}
      <polygon points={poly(TL, TR, BR, BL)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {f >= glow && <polygon points={poly(TL, TR, BR, BL)} fill="none" stroke={AMB} strokeWidth={13} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - gp)} opacity={1 - 0.0 * gp} />}
      {f >= center && <circle cx={g.cx} cy={g.cy} r={11} fill={VIO} />}
      {f >= pulse && pl > 0 && <circle cx={g.cx} cy={g.cy} r={14 + 44 * pl} fill="none" stroke={AMB} strokeWidth={8} opacity={1 - 0.5 * pl} />}
      {corners(g).map(([x, y], i) => {
        const lit = f >= dots + i * 5;
        const p = lit ? pop(f, dots + i * 5) : 0;
        return <circle key={i} cx={x} cy={y} r={lit ? 16 * p : 8} fill={lit ? GRN : GREY} stroke="#fff" strokeWidth={4} />;
      })}
      {children}
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig g={geo(560, 460, 250)} dots={30} />
    <Chip x={1300} y={410} center start={at(scene, 0, 0.7)} color={VIO} size={84}>Area = ?</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const g = geo(400, 610, 150);
  return (
    <>
      <QCard sz={48} />
      <Fig g={g} glow={at(scene, 1)} dots={at(scene, 2)} />
      <Bar x1={g.cx - g.R} x2={g.cx + g.R} y={g.cy + g.R + 55} start={at(scene, 2, 0.5)} label="13" />
      <Chip x={800} y={520} start={at(scene, 1, 0.5)} color={VIO} soft size={56}>perimeter 34</Chip>
      <ChoiceRow x={60} y={340} size={52} start={at(scene, 3)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(480, 420, 230);
  return (
    <>
      <Fig g={g} glow={at(scene, 0)} shade={0.26 * ease(f, at(scene, 1, 0.5), 24)} />
      <Bar x1={g.cx - g.R} x2={g.cx + g.R} y={g.cy + g.R + 55} start={at(scene, 0, 0.55)} label="13" />
      <OnLine x={g.cx} y={g.cy - g.hh - 4} start={at(scene, 1)} size={64}>?</OnLine>
      <OnLine x={g.cx + g.hw} y={g.cy} start={at(scene, 1, 0.1)} size={64}>?</OnLine>
      <Label x={960} y={150} start={0} size={58} color={GRN}>What we know</Label>
      <Chip x={960} y={250} start={at(scene, 0)} color={VIO} soft size={56}>perimeter 34</Chip>
      <Chip x={960} y={360} start={at(scene, 0, 0.55)} color={VIO} soft size={56}>diameter 13</Chip>
      <Label x={960} y={500} start={at(scene, 1, 0.45)} size={58} color={GRN}>Goal: the area inside</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const g = geo(400, 610, 150);
  return (
    <>
      <QCard sz={48} />
      <ChoiceRow x={60} y={340} size={52} />
      <Fig g={g} dots={0} />
      <Bar x1={g.cx - g.R} x2={g.cx + g.R} y={g.cy + g.R + 55} start={0} label="13" />
      <Chip x={800} y={520} start={0} color={VIO} soft size={56}>perimeter 34</Chip>
      <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
    </>
  );
};

const Diag: SceneComponent = ({ scene }) => {
  const g = geo(520, 430, 250);
  const [TL, , BR] = corners(g);
  const px = TL[0] + (BR[0] - TL[0]) * 0.25, py = TL[1] + (BR[1] - TL[1]) * 0.25;
  return (
    <>
      <Fig g={g} dots={0} spokes={at(scene, 0, 0.35)} center={at(scene, 0, 0.35)} diag={at(scene, 1, 0.2)} pulse={at(scene, 1, 0.65)} hot={at(scene, 3)} />
      <Bar x1={g.cx - g.R} x2={g.cx + g.R} y={g.cy + g.R + 55} start={0} label="13" color={GREY} />
      <Label x={1020} y={190} start={at(scene, 0, 0.45)} size={54} color={VIO}>4 corners, same distance</Label>
      <Label x={1020} y={290} start={at(scene, 1, 0.55)} size={54}>diagonals cross here</Label>
      <Chip x={1020} y={390} start={at(scene, 2, 0.35)} color={VIO} size={54}>crossing = center</Chip>
      <OnLine x={px} y={py} start={at(scene, 3, 0.5)} color={VIO}>13</OnLine>
      <Eq x={1020} y={520} start={at(scene, 3, 0.45)} tex={T`\text{diagonal} = \text{diameter} = 13`} size={56} />
    </>
  );
};

const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = ease(f, L(5), 30);
  const g = geo(480, 400, 230, m);
  const [, TR, , BL] = corners(g);
  const hx = BL[0] + (TR[0] - BL[0]) * 0.3, hy = BL[1] + (TR[1] - BL[1]) * 0.3;
  const rev = L(6, 0.06);
  // legs bar: total 17, the split slides both ways (no numbers)
  const t = Math.min(1, Math.max(0, (f - L(4)) / scene.lines[4].frames));
  // keyframes follow the voice: "closer legs… shorter" at 0.25–0.61, "further apart… longer" at 0.67–1
  const a = interpolate(t, [0, 0.25, 0.5, 0.61, 0.67, 0.93, 1], [12, 12, 8.5, 8.5, 12, 15.5, 15.5]);
  const u = 28, ox = 1050, oy = 720;
  return (
    <>
      <Fig g={g} diag={0} diagColor={GREY} tri={L(1, 0.4)} />
      <Bar x1={g.cx - g.R} x2={g.cx + g.R} y={g.cy + g.R + 55} start={0} label="13" color={GREY} />
      <OnLine x={hx} y={hy} start={L(1, 0.5)} color={VIO}>13</OnLine>
      <Win from={0} to={L(4)}>
        <Eq x={1000} y={150} start={L(0, 0.35)} tex={T`34 \div 2 = 17`} size={56} />
        <Eq x={1000} y={240} start={L(0, 0.7)} tex={T`\text{length} + \text{width} = 17`} size={56} />
        <Eq x={1000} y={330} start={L(1, 0.7)} tex={T`\text{leg} + \text{leg} = 17`} size={56} />
        <Chip x={1000} y={430} start={L(2, 0.1)} color={VIO} size={56}>5 – 12 – 13</Chip>
        <Eq x={1000} y={540} start={L(2, 0.5)} tex={T`5 + 12 = ${gc(17)}`} size={56} />
        <Eq x={1000} y={630} start={L(3, 0.1)} tex={T`25 + 144 = 169`} size={56} />
        <Eq x={1000} y={720} start={L(3, 0.55)} tex={T`13^2 = 169`} size={56} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={ox} y={190} width={a * u} height={34} fill={AMB} rx={6} />
          <rect x={ox + a * u} y={190} width={(17 - a) * u} height={34} fill={VIO} rx={6} />
          <polygon points={`${ox},${oy} ${ox + a * u},${oy} ${ox},${oy - (17 - a) * u}`} fill="rgba(123,97,255,0.2)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <line x1={ox + a * u} y1={oy} x2={ox} y2={oy - (17 - a) * u} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
        <Label x={ox} y={130} start={L(4)} size={48} color={GREY}>legs total 17 · long side changes</Label>
      </Win>
      <OnLine x={g.cx} y={g.cy - g.hh - 6} start={L(5, 0.6)} color={INK} size={60}>12</OnLine>
      <OnLine x={g.cx + g.hw + 6} y={g.cy} start={L(5, 0.5)} color={INK} size={60}>5</OnLine>
      <Eq x={1000} y={300} start={L(5, 0.55)} tex={T`5 \times 12 = \;?`} size={84} end={rev} />
      <Eq x={1000} y={300} start={rev} tex={T`5 \times 12 = ${gc(60)}`} size={84} />
      <ChoiceRow x={60} y={775} size={50} start={L(5)} greenAt={rev} />
      <Confetti x={1500} y={560} start={rev} seed={4} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: ring of triangles ----------
const U = 26, SX = 130, SY = 230;
const Q: Pt[] = [[5, 0], [17, 5], [12, 17], [0, 12]];
const TRIS: { pts: Pt[]; out: Pt }[] = [
  { pts: [[0, 0], [5, 0], [0, 12]], out: [-1, -1] },
  { pts: [[17, 0], [17, 5], [5, 0]], out: [1, -1] },
  { pts: [[17, 17], [12, 17], [17, 5]], out: [1, 1] },
  { pts: [[0, 17], [0, 12], [12, 17]], out: [-1, 1] },
];
const px = (p: Pt, o: Pt = [0, 0]): string => `${SX + p[0] * U + o[0]},${SY + p[1] * U + o[1]}`;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 5);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={SX} y={SY} width={17 * U} height={17 * U} fill="none" stroke={GREY} strokeWidth={5} opacity={ease(f, L(1), 10)} />
        {TRIS.map((t, i) => {
          const s = L(0, 0.2 + 0.18 * i);
          const k = 1 - ease(f, s, 26);
          if (f < s) return null;
          return <polygon key={i} points={t.pts.map((p) => px(p, [t.out[0] * 240 * k, t.out[1] * 160 * k])).join(' ')} fill="rgba(12,194,129,0.35)" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={ease(f, s, 8)} />;
        })}
        {f >= L(2) && <polygon points={Q.map((p) => px(p)).join(' ')} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" opacity={ease(f, L(2), 10)} />}
      </svg>
      <OnLine x={SX + 1.8 * U} y={SY - 36} start={L(1, 0.35)} color={INK} size={52}>short</OnLine>
      <OnLine x={SX + 11 * U} y={SY - 36} start={L(1, 0.5)} color={INK} size={52}>long</OnLine>
      <OnLine x={SX + 8.5 * U} y={SY + 17 * U + 40} start={L(1, 0.65)} color={VIO} size={52}>17</OnLine>
      <OnLine x={SX + 11.2 * U + 40} y={SY + 2.5 * U + 10} start={L(2, 0.55)} color={VIO} size={52}>13</OnLine>
      <Eq x={800} y={200} start={L(3, 0.35)} tex={T`17^2 = 289`} size={60} />
      <Eq x={800} y={290} start={L(3, 0.75)} tex={T`13^2 = 169`} size={60} />
      <Eq x={800} y={380} start={L(4, 0.5)} tex={T`289 - 169 = 120`} size={60} />
      <Win from={L(5)} to={INF}>
        {[0, 1].map((r) => (
          <svg key={r} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <rect x={800} y={490 + r * 140} width={12 * U} height={5 * U} fill="rgba(12,194,129,0.28)" stroke={INK} strokeWidth={5} />
            <polygon points={`800,${490 + r * 140} ${800 + 12 * U},${490 + r * 140} 800,${490 + r * 140 + 5 * U}`} fill="rgba(123,97,255,0.25)" stroke={INK} strokeWidth={4} />
            <line x1={800 + 12 * U} y1={490 + r * 140} x2={800} y2={490 + r * 140 + 5 * U} stroke={INK} strokeWidth={4} />
          </svg>
        ))}
      </Win>
      <Eq x={1230} y={560} start={L(5, 0.5)} tex={T`120 \div 2 = ${gc(60)}`} size={60} />
      <Chip x={1230} y={680} start={L(6, 0.2)} color={VIO} size={52}>No nice triangle?</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TC = [['A', '30'], ['E', '120'], ['C', '65'], ['D', '78']];
const TrapCard: React.FC<{ k: number; start: number; active: [number, number] }> = ({ k, start, active }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= active[0] && f < active[1] ? 1 : 0.35;
  return (
    <div style={{ position: 'absolute', left: 60 + k * 450, top: 124, width: 420, height: 90, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 8) * dim, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <span style={{ color: VIO }}>{TC[k][0]}</span>
      <span style={{ color: RED }}>{TC[k][1]}</span>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [0, 1, 2, 4, 5].map((i) => at(scene, i));
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = geo(1330, 560, 180, 1);
  const [TL, TR, BR, BL] = corners(g);
  const flash = f >= L(3, 0.2) && f < L(4) ? 0.5 + 0.5 * Math.sin((f - L(3, 0.2)) / 4) : 0;
  return (
    <>
      <TrapCard k={0} start={P[0]} active={[P[0], P[1]]} />
      <TrapCard k={1} start={P[1]} active={[P[1], P[2]]} />
      <TrapCard k={2} start={P[2]} active={[P[2], P[3]]} />
      <TrapCard k={3} start={P[3]} active={[P[3], INF]} />
      {/* the true-shape rectangle, circle left out so the sums read */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points={poly(TL, TR, BR, BL)} fill="rgba(12,194,129,0.16)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <Win2 f={f} a={L(0, 0.3)} b={L(1)}><polygon points={poly(BL, BR, TR)} fill="rgba(239,67,67,0.30)" /></Win2>
        <Win2 f={f} a={L(1, 0.3)} b={L(2)}>
          {[0, 2 * g.hh + 20].map((dy) => (
            <g key={dy} transform={`translate(0 ${dy})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
              <polygon points={poly(TL, TR, BR, BL)} fill={C.bg} />
              <polygon points={poly(TL, TR, BL)} fill="rgba(239,67,67,0.22)" />
              <polygon points={poly(BL, BR, TR)} fill="rgba(239,67,67,0.44)" />
            </g>
          ))}
        </Win2>
        <Win2 f={f} a={L(2, 0.3)} b={INF}><line x1={BL[0]} y1={BL[1]} x2={TR[0]} y2={TR[1]} stroke={RED} strokeWidth={5 + 9 * flash} strokeLinecap="round" /></Win2>
      </svg>
      <OnLine x={g.cx} y={g.cy - g.hh - 6} start={L(0)} color={INK} size={52}>12</OnLine>
      <OnLine x={g.cx + g.hw + 4} y={g.cy} start={L(0)} color={INK} size={52}>5</OnLine>
      <Win from={P[0]} to={P[1]}><Eq x={100} y={300} start={P[0] + 40} tex={T`\dfrac{5 \times 12}{2} = 30`} size={64} color={RED} /></Win>
      <Win from={P[1]} to={P[2]}><Eq x={100} y={300} start={P[1] + 40} tex={T`4 \times 30 = 120`} size={64} color={RED} /></Win>
      <Win from={P[2]} to={P[3]}>
        <Eq x={100} y={300} start={P[2] + 30} tex={T`5 \times 13 = 65`} size={64} color={RED} />
        <Chip x={100} y={430} start={L(3, 0.2)} color={RED} size={54}>13 is the diagonal, not a side</Chip>
      </Win>
      <Win from={P[3]} to={INF}><Eq x={100} y={300} start={P[3] + 40} tex={T`\dfrac{12 \times 13}{2} = 78`} size={64} color={RED} /></Win>
    </>
  );
};
const Win2: React.FC<{ f: number; a: number; b: number; children: React.ReactNode }> = ({ f, a, b, children }) => (f >= a && f < b ? <g opacity={ease(f, a, 10)}>{children}</g> : null);

// ---------- variant ----------
const VOFF: Pt = [0.928, 0.372];
const VTRUE: Pt = [0.8, 0.6];
const Variant: SceneComponent = ({ scene }) => {
  const g = geo(520, 400, 250, 0, VOFF, VTRUE);
  return (
    <>
      <Chip x={960} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig g={g} dots={at(scene, 0, 0.6)} />
      <Bar x1={g.cx - g.R} x2={g.cx} y={g.cy + g.R + 55} start={at(scene, 0, 0.75)} label="5" />
      <Label x={960} y={290} start={at(scene, 0, 0.4)} size={54} color={VIO}>radius 5</Label>
      <Chip x={960} y={380} start={at(scene, 0, 0.3)} color={VIO} soft size={56}>perimeter 28</Chip>
      <Chip x={960} y={500} start={at(scene, 1)} color={VIO} size={80}>Area = ?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const g = geo(480, 430, 220, 0, VOFF, VTRUE);
  return (
    <>
      <Chip x={800} y={380} start={0} color={GRN} size={52}>Your turn!</Chip>
      <Fig g={g} dots={0} />
      <Bar x1={g.cx - g.R} x2={g.cx} y={g.cy + g.R + 55} start={0} label="5" />
      <Chip x={800} y={500} start={0} color={VIO} soft size={56}>perimeter 28</Chip>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = ease(f, L(5), 30);
  const g = geo(380, 400, 200, m, VOFF, VTRUE);
  const dbl = ease(f, L(0, 0.35), 24);
  const rev = L(4, 0.05);
  const [, , BR] = corners(g);
  return (
    <>
      <Fig g={g} dots={0} />
      <Bar x1={g.cx - g.R} x2={g.cx - g.R + g.R * (1 + dbl)} y={g.cy + g.R + 55} start={0} label={dbl > 0.95 ? '10' : '5'} lx={g.cx - g.R + (g.R * (1 + dbl)) / 2} />
      {m > 0.9 && <OnLine x={g.cx} y={g.cy - g.hh - 6} start={L(5, 0.12)} color={INK} size={56}>8</OnLine>}
      {m > 0.9 && <OnLine x={BR[0] + 4} y={g.cy} start={L(5, 0.05)} color={INK} size={56}>6</OnLine>}
      <Eq x={800} y={150} start={L(1, 0.4)} tex={T`28 \div 2 = 14`} size={58} />
      <Eq x={800} y={240} start={L(2, 0.1)} tex={T`14^2 = 196`} size={58} />
      <Eq x={800} y={330} start={L(2, 0.45)} tex={T`10^2 = 100`} size={58} />
      <Eq x={800} y={420} start={L(2, 0.75)} tex={T`196 - 100 = 96`} size={58} />
      <Eq x={800} y={510} start={L(3, 0.2)} tex={T`96 \div 2 = \;?`} size={58} end={rev} />
      <Eq x={800} y={510} start={rev} tex={T`96 \div 2 = ${gc(48)}`} size={58} />
      <Eq x={800} y={620} start={L(5, 0.3)} tex={T`6 + 8 = 14`} size={58} />
      <Eq x={800} y={710} start={L(5, 0.6)} tex={T`36 + 64 = 100`} size={58} />
      <Confetti x={1500} y={450} start={rev} seed={6} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = geo(520, 420, 250, 1);
  return (
    <>
      <Fig g={g} dots={0} diag={0} hot={L(0, 0.5)} />
      <Bar x1={g.cx - g.R} x2={g.cx + g.R} y={g.cy + g.R + 55} start={L(0, 0.5)} label="diameter" />
      <Chip x={1020} y={230} start={L(0, 0.3)} color={VIO} size={60}>diagonal = diameter</Chip>
      <Chip x={1020} y={360} start={L(1, 0.2)} color={GRN} soft size={56}>half the perimeter</Chip>
      <Chip x={1020} y={470} start={L(1, 0.5)} color={GRN} soft size={56}>the diagonal</Chip>
      <Label x={1020} y={580} start={L(1, 0.75)} size={58} color={GRN}>are enough for the area</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-diagonal': Diag,
  'sol1-sides': Sides,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: off-scale circle and rectangle, the 13 bar and a perimeter chip. No diagonal, no answer.
export const Thumb: React.FC = () => {
  const cx = 280, cy = 190, R = 170, hw = 136, hh = 102;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One', 'Hidden', <span key="l" style={{ color: RED }}>Length</span>]}>
      <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <svg width={560} height={440} viewBox="0 0 560 440">
          <circle cx={cx} cy={cy} r={R} fill="rgba(60,131,246,0.08)" stroke={BLU} strokeWidth={10} />
          <rect x={cx - hw} y={cy - hh} width={2 * hw} height={2 * hh} fill="rgba(12,194,129,0.28)" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => <circle key={i} cx={cx + a * hw} cy={cy + b * hh} r={13} fill={GRN} stroke="#fff" strokeWidth={4} />)}
          <line x1={cx - R} y1={410} x2={cx + R} y2={410} stroke={VIO} strokeWidth={9} />
          <line x1={cx - R} y1={392} x2={cx - R} y2={428} stroke={VIO} strokeWidth={9} />
          <line x1={cx + R} y1={392} x2={cx + R} y2={428} stroke={VIO} strokeWidth={9} />
          <rect x={cx - 52} y={378} width={104} height={62} rx={18} fill={C.bg} />
          <text x={cx} y={432} fontSize={64} fontWeight={900} fill={VIO} textAnchor="middle">13</text>
        </svg>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>perimeter 34</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
