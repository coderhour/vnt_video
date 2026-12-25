import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corners-in-steps-of-thirty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GRN_S = 'rgba(12, 194, 129, 0.16)';
const OK = C.green;
const VIO = C.violet;
const VIO_S = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MUT = C.muted;

// ---------- geometry (brief.md) ----------
const PRE: Pt[] = [[827, 780], [1100, 780], [1254, 583], [1222, 316], [973, 200], [727, 299], [666, 566]];
const PRE_TURNS = [52, 45, 58, 47, 55, 50, 53]; // turn at each corner (verify.py)
const ANS: Pt[] = [[560, 650], [1118, 650], [1360, 511], [1081, 350]]; // angles 30, 150, 60, 120
const ANS_ANG = [30, 150, 60, 120];
const VAR: Pt[] = [[560, 621], [1248, 621], [1360, 581], [1331, 416], [1227, 379]]; // angles 20, 160, 100, 120, 140
const PENT: Pt[] = [0, 1, 2, 3, 4].map((k) => [480 + 230 * Math.sin((k * 2 * Math.PI) / 5), 450 - 230 * Math.cos((k * 2 * Math.PI) / 5)] as Pt);

const tf = (pts: Pt[], cx: number, cy: number, s: number, ox = 960, oy = 490): Pt[] => pts.map(([x, y]) => [cx + (x - ox) * s, cy + (y - oy) * s]);
const ang = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const arcD = (v: Pt, a1: number, a2: number, r: number, sector = false) => {
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1 = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const p2 = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
  const arc = `A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`;
  return sector ? `M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} ${arc} Z` : `M ${p1[0]} ${p1[1]} ${arc}`;
};

/** A convex polygon with violet interior arcs and/or green turn arcs (with dashed extension). `inner(i)` / `turn(i)` = start frame of vertex i's arc. `focus` dims every other vertex's arcs. */
const Fig: React.FC<{
  pts: Pt[];
  prog?: number;
  r?: number;
  turnR?: number;
  inner?: (i: number) => number;
  turn?: (i: number) => number;
  focus?: { i: number; at: number };
  opacity?: number;
  dashed?: boolean;
}> = ({ pts, prog = 1, r = 34, turnR, inner, turn, focus, opacity = 1, dashed = false }) => {
  const f = useCurrentFrame();
  const n = pts.length;
  const tR = turnR ?? r * 1.5;
  return (
    <Stage>
      <g opacity={opacity}>
        <Poly pts={pts} progress={prog} color={C.ink} width={7} fill={GRN} fillOpacity={0.07} dashed={dashed} />
        {pts.map((v, i) => {
          const prev = pts[(i + n - 1) % n];
          const next = pts[(i + 1) % n];
          const pi = ease(f, inner ? inner(i) : INF, 8);
          const pt = ease(f, turn ? turn(i) : INF, 8);
          const dim = focus && i !== focus.i ? 1 - 0.78 * ease(f, focus.at, 8) : 1;
          const dirIn = ang(prev, v);
          return (
            <g key={i} opacity={dim}>
              {pi > 0 && (
                <g opacity={pi}>
                  <path d={arcD(v, ang(v, prev), ang(v, next), r, true)} fill={VIO_S} />
                  <path d={arcD(v, ang(v, prev), ang(v, next), r)} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
                </g>
              )}
              {pt > 0 && (
                <g opacity={pt}>
                  <line x1={v[0]} y1={v[1]} x2={v[0] + Math.cos(dirIn) * tR * 1.5} y2={v[1] + Math.sin(dirIn) * tR * 1.5} stroke={GRN} strokeWidth={5} strokeDasharray="10 9" strokeLinecap="round" />
                  <path d={arcD(v, dirIn, ang(v, next), tR, true)} fill={GRN_S} />
                  <path d={arcD(v, dirIn, ang(v, next), tR)} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" />
                </g>
              )}
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

/** Walker position along `path` (vertex indices) between frames t0 and t1; arrival at path[j] is t0 + j*d. */
const walk = (pts: Pt[], f: number, t0: number, t1: number, path: number[]) => {
  const E = path.length - 1;
  const d = (t1 - t0) / E;
  const k = Math.max(0, Math.min(E - 1, Math.floor((f - t0) / d)));
  const t = Math.max(0, Math.min(1, (f - t0 - k * d) / d));
  const a = pts[path[k]];
  const b = pts[path[k + 1]];
  return { pos: lerp(a, b, t), head: ang(a, b), d };
};

const Walker: React.FC<{ pos: Pt; head: number }> = ({ pos, head }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    <g transform={`translate(${pos[0]} ${pos[1]}) rotate(${(head * 180) / Math.PI})`}>
      <path d="M 24 0 L -16 -18 L -8 0 L -16 18 Z" fill={C.amber} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    </g>
  </svg>
);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** A number chip. `to` swaps its text/colour at a frame; `lift` greys it out and raises it. */
const Num: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; bg: string; size?: number; soft?: boolean; lift?: number; to?: { at: number; text: string; bg: string }; children: React.ReactNode }> = ({ x, y, start, end = INF, w = 165, bg, size = 48, soft = false, lift = INF, to, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  const sw = to ? ease(f, to.at, 10) : 0;
  const lf = ease(f, lift, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y - 30 * lf, width: w, height: 66, boxSizing: 'border-box', borderRadius: 999, background: soft ? '#fff' : lf > 0.5 ? MUT : sw > 0.5 && to ? to.bg : bg, border: soft ? `4px solid ${bg}` : 'none', color: soft ? bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (1 - 0.5 * lf), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ opacity: to ? 1 - sw : 1, position: to ? 'absolute' : 'static', transform: to ? `translateY(${sw * -22}px)` : undefined }}>{children}</span>
      {to && <span style={{ opacity: sw, transform: `translateY(${(1 - sw) * 22}px)` }}>{to.text}</span>}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = OK, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Empty answer box that fills with `value` at `fill`. */
const AnswerBox: React.FC<{ x: number; y: number; start: number; fill: number; value: string; label: string }> = ({ x, y, start, fill, value, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, fill);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, start, 10), whiteSpace: 'nowrap' }}>
      <Tex tex={label} size={64} />
      <div style={{ width: 150, height: 100, boxSizing: 'border-box', border: `7px solid ${f >= fill ? OK : VIO}`, borderRadius: 20, background: f >= fill ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: f >= fill ? `scale(${0.85 + 0.15 * s})` : undefined }}>
        {f >= fill ? value : ''}
      </div>
    </div>
  );
};

const CHOICES = ['3', '4', '5', '6', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ x, y, start, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {good && <span style={{ position: 'absolute', right: -16, top: -20, width: 44, height: 44, borderRadius: 22, background: OK, border: '4px solid #fff', boxSizing: 'border-box', color: '#fff', fontSize: 28, lineHeight: '36px', textAlign: 'center' }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The question card (verbatim prompt), top right. `marks` = frames at which phrases get highlighted. */
const QCard: React.FC<{ start?: number; marks?: [number, number, number] }> = ({ start = 0, marks }) => {
  const f = useCurrentFrame();
  const M = (k: number, children: React.ReactNode) => (marks ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      All the interior angles of a convex polygon are whole-number {M(0, 'multiples of 30°')}, and {M(1, 'no two of its angles are equal')}. What is the {M(2, 'greatest number of sides')} it can have?
    </div>
  );
};

/** Corner piece: a wedge of `a` degrees with its point at (x, y), opening upward. */
const Wedge: React.FC<{ x: number; y: number; a: number; start: number; end?: number; r?: number; color?: string; label?: string; ghost?: boolean }> = ({ x, y, a, start, end = INF, r = 90, color = VIO, label, ghost = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  const h = (a / 2) * (Math.PI / 180);
  const p1 = [r * Math.sin(-h), -r * Math.cos(h)];
  const p2 = [r * Math.sin(h), -r * Math.cos(h)];
  return (
    <>
      <Stage>
        <g transform={`translate(${x} ${y}) scale(${s})`} opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7))}>
          <path d={`M 0 0 L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 1 ${p2[0]} ${p2[1]} Z`} fill={ghost ? 'none' : color} fillOpacity={0.25} stroke={color} strokeWidth={7} strokeLinejoin="round" strokeDasharray={ghost ? '12 10' : undefined} />
        </g>
      </Stage>
      {label && (
        <Label x={x} y={y + 8} size={48} weight={900} color={color} center start={start} end={end}>
          {label}
        </Label>
      )}
    </>
  );
};

type Seg = { a: number; start: number; fade?: number };
const SEG_COL = ['#0cc281', '#38d9a0', '#0aa56d', '#5fe0b4', '#0b8f60', '#2fd096', '#079a66'];
/** A circle that fills with one wedge per turn (clockwise from the top), target 360°. Anything past 360° rings red outside. */
const DialSeg: React.FC<{ cx: number; cy: number; r: number; segs: Seg[]; start: number; label?: string; gap?: boolean }> = ({ cx, cy, r, segs, start, label, gap = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const P = (th: number, rr = r): [number, number] => [cx + rr * Math.sin((th * Math.PI) / 180), cy - rr * Math.cos((th * Math.PI) / 180)];
  const wedge = (t0: number, t1: number, rr = r) => {
    const [x0, y0] = P(t0, rr);
    const [x1, y1] = P(t1, rr);
    return `M ${cx} ${cy} L ${x0} ${y0} A ${rr} ${rr} 0 ${t1 - t0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
  };
  let cum = 0;
  const parts: React.ReactNode[] = [];
  segs.forEach((s, i) => {
    const ea = s.a * ease(f, s.start, 12) * (1 - ease(f, s.fade ?? INF, 14));
    const t0 = cum;
    cum += ea;
    if (ea > 0.05 && t0 < 360) parts.push(<path key={i} d={wedge(t0, Math.min(360, cum))} fill={SEG_COL[i % SEG_COL.length]} fillOpacity={0.85} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />);
  });
  const total = cum;
  const over = Math.max(0, total - 360);
  const full = Math.abs(total - 360) < 0.6;
  const [ox0, oy0] = P(0, r + 20);
  const [ox1, oy1] = P(over, r + 20);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={10} />
          {parts}
          {gap && total < 359 && total > 1 && <path d={wedge(total, 360)} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 10" strokeLinejoin="round" />}
          {over > 0.5 && <path d={`M ${ox0} ${oy0} A ${r + 20} ${r + 20} 0 ${over > 180 ? 1 : 0} 1 ${ox1} ${oy1}`} fill="none" stroke={RED} strokeWidth={16} strokeLinecap="round" />}
          {full && <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke={GRN} strokeWidth={12} />}
        </g>
      </Stage>
      {label && full && (
        <div style={{ position: 'absolute', top: cy - 40, textAlign: 'center', fontSize: 60, fontWeight: 900, color: GRN, background: '#fff', borderRadius: 999, width: 220, left: cx - 110, boxShadow: '0 4px 14px rgba(30,40,80,0.2)', }}>
          {label}
        </div>
      )}
    </>
  );
};

/** Label offset away from the polygon's centre, for angle numbers at corners. */
const outFrom = (pts: Pt[], i: number, d: number): Pt => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const [x, y] = pts[i];
  const l = Math.hypot(x - cx, y - cy);
  return [x + ((x - cx) / l) * d, y + ((y - cy) / l) * d];
};

const NOTREAL = (x: number, y: number, start: number, end = INF) => (
  <Label x={x} y={y} size={44} weight={800} color={MUT} center start={start} end={end}>
    not the real shape
  </Label>
);

// ---------- scene 1: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig pts={tf(PRE, 560, 430, 0.95)} prog={1} dashed />
      {NOTREAL(560, 735, -20)}
      {[30, 60, 90].map((a, i) => (
        <Wedge key={a} x={1130 + i * 200} y={520} a={a} start={L(0, 0.14 + i * 0.13)} label={`${a}°`} />
      ))}
      <Wedge x={1730} y={520} a={60} start={L(0, 0.62)} ghost label="?" />
    </>
  );
};

// ---------- scene 2: question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = ease(f, 0, 22);
  const cx = 560 - 20 * e;
  const cy = 430 + 40 * e;
  const s = 0.95 - 0.25 * e;
  return (
    <>
      <Fig pts={tf(PRE, cx, cy, s)} dashed />
      {NOTREAL(cx, cy + 290 * s + 25, 0)}
      <QCard start={6} marks={[L(2, 0.45), L(2, 0.8), L(3, 0.2)]} />
      <ChoiceRow x={1000} y={600} start={(i) => 14 + i * 6} pulse={(i) => L(4, 0.1 + i * 0.17)} />
    </>
  );
};

// ---------- scene 3: asked ----------
const DENT: Pt[] = [[0, 200], [60, 0], [150, 100], [240, 0], [300, 200]];
const CONV: Pt[] = [[0, 200], [40, 60], [150, 0], [260, 60], [300, 200]];
const shift = (p: Pt[], dx: number, dy: number): Pt[] => p.map(([x, y]) => [x + dx, y + dy]);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pts = tf(PRE, 540, 470, 0.7);
  const n = pts.length;
  return (
    <>
      <Fig pts={pts} dashed />
      {NOTREAL(540, 698, 0)}
      <Win from={0} to={L(1)}>
        <Stage>
          <Poly pts={shift(DENT, 960, 220)} color={RED} width={8} fill={RED} fillOpacity={0.1} />
          <Poly pts={shift(CONV, 1420, 220)} color={OK} width={8} fill={OK} fillOpacity={0.1} />
        </Stage>
        <Label x={1110} y={440} size={52} weight={900} color={RED} center start={L(0, 0.15)}>dented</Label>
        <Label x={1570} y={440} size={52} weight={900} color={OK} center start={L(0, 0.15)}>convex</Label>
        <Cross x={1070} y={130} start={L(0, 0.3)} size={80} />
        <Tick x={1530} y={130} start={L(0, 0.4)} size={80} />
        <Label x={1340} y={570} size={56} weight={900} color={GRN} center start={L(0, 0.5)}>{'every angle < 180°'}</Label>
      </Win>
      <Win from={L(1)}>
        <Stage>
          {pts.map((p, i) => {
            const b = L(1, 0.12 + i * 0.09);
            const q = pts[(i + 1) % n];
            return (
              <g key={i} opacity={ease(f, b, 6)}>
                <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.amber} strokeWidth={13} strokeLinecap="round" />
                <circle cx={p[0]} cy={p[1]} r={20} fill={C.amber} stroke="#fff" strokeWidth={4} />
              </g>
            );
          })}
        </Stage>
        <Label x={1000} y={300} size={80} weight={900} color={VIO} start={L(1, 0.12)}>corners = sides</Label>
      </Win>
    </>
  );
};

// ---------- scene 4: try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} />
    <ChoiceRow x={1000} y={600} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={540} y={600} tick={TICK} />
  </>
);

// ---------- scene 5: sol1-turns ----------
const Sol1Turns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pts = tf(PRE, 520, 480, 0.85);
  const n = pts.length;
  const w0 = L(0, 0.1);
  const w1 = L(0, 0.8);
  const tl0 = L(1, 0.04);
  const tl1 = L(1, 0.9);
  const d = (tl1 - tl0) / n;
  const lap = f >= L(1);
  const wk = lap ? walk(pts, f, tl0, tl1, [0, 1, 2, 3, 4, 5, 6, 0]) : walk(pts, f, w0, w1, [0, 1]);
  const turnAt = (i: number) => (i === 1 ? w1 : i === 0 ? tl0 + n * d : tl0 + i * d);
  const segs: Seg[] = Array.from({ length: n }, (_, k) => ({ a: PRE_TURNS[(k + 1) % n], start: tl0 + (k + 1) * d - 10 }));
  return (
    <>
      <Fig pts={pts} r={34} turnR={62} turn={turnAt} inner={(i) => (i === 2 ? L(2, 0.15) : INF)} focus={{ i: 2, at: L(2, 0.02) }} />
      {f >= w0 - 6 && f < L(2) && <Walker pos={wk.pos} head={wk.head} />}
      <Win from={0} to={L(5)}>
        <DialSeg cx={1640} cy={690} r={130} segs={segs} start={L(1, 0.0)} label="360°" />
        <Label x={1000} y={655} size={54} weight={900} color={GRN} start={L(1, 0.8)}>turns add to 360°</Label>
        <Eq x={1000} y={150} start={L(2, 0.25)} tex={T`\textcolor{#0cc281}{\text{turn}} + \textcolor{#7b61ff}{\text{interior}} = 180^\circ`} size={56} />
        <Eq x={1000} y={250} start={L(3, 0.25)} tex={T`\text{turn} = 180^\circ - \text{angle}`} size={56} />
        <Label x={1000} y={340} w={880} size={46} weight={800} color={VIO} start={L(3, 0.6)}>multiple of 30° − multiple of 30° = multiple of 30°</Label>
        <Eq x={1000} y={490} start={L(4, 0.35)} tex={T`0^\circ < \text{turn} < 180^\circ`} size={56} />
      </Win>
      <Win from={L(5)}>
        <Label x={1000} y={230} size={56} weight={900} color={GRN} start={L(5, 0.02)}>the turns we can use</Label>
        {[30, 60, 90, 120, 150].map((a, i) => (
          <Wedge key={a} x={1090 + i * 170} y={480} a={a} r={80} color={GRN} start={L(5, 0.14 + i * 0.13)} label={`${a}°`} />
        ))}
      </Win>
    </>
  );
};

// ---------- scene 6: sol1-total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const A = [30, 60, 90, 120, 150];
  const lift = L(2, 0.78);
  const segs: Seg[] = A.map((a, k) => ({ a, start: L(1, 0.12 + k * 0.12), fade: a === 90 ? lift : undefined }));
  return (
    <>
      {A.map((a, i) => (
        <Num key={a} x={60 + i * 170} y={190} w={150} bg={GRN} start={L(0, 0.05 + i * 0.08)} lift={a === 90 ? lift : INF}>{`${a}°`}</Num>
      ))}
      {A.map((a, i) => (
        <Label key={a} x={60 + i * 170 + 75} y={262} size={44} weight={800} color={MUT} center start={L(0, 0.35 + i * 0.08)}>once</Label>
      ))}
      <Win from={0} to={L(3)}>
        <Label x={60} y={350} size={60} weight={900} color={VIO} start={L(0, 0.7)}>at most 5 sides</Label>
        <Eq x={60} y={440} start={L(1, 0.3)} tex={T`30 + 60 + 90 + 120 + 150 = 450`} size={52} />
        <Label x={60} y={540} size={64} weight={900} color={RED} start={L(2, 0.08)}>5 sides</Label>
        <Cross x={330} y={534} start={L(2, 0.12)} size={68} />
      </Win>
      <Win from={L(1)} to={L(5)}>
        <DialSeg cx={1450} cy={540} r={180} segs={segs} start={L(1, 0.05)} label="360°" />
        <Label x={1640} y={320} size={64} weight={900} color={RED} start={L(1, 0.7)} end={lift}>+90</Label>
      </Win>
      <Eq x={60} y={350} start={L(3, 0.6)} tex={T`30 + 60 + 120 + 150 = 360`} size={52} color={OK} />
      <AnswerBox x={60} y={470} start={L(4, 0.3)} fill={L(5, 0.4)} value="4" label={T`\text{sides} =`} />
      <Win from={L(5)}>
        <Fig pts={tf(ANS, 1450, 430, 0.65)} prog={ease(f, L(5, 0.05), 14)} opacity={ease(f, L(5, 0.05), 10)} />
        <Label x={60} y={620} size={100} weight={900} color={OK} start={L(5, 0.4)}>4 sides</Label>
        <ChoiceRow x={1000} y={700} start={() => L(5, 0.2)} ok={{ i: 1, at: L(5, 0.45) }} />
      </Win>
      <Chime start={Math.min(scene.frames - 20, L(5, 0.85))} />
    </>
  );
};

// ---------- scene 7: sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pre = tf(PRE, 480, 470, 0.8);
  const q = tf(ANS, 480, 470, 0.7);
  const A = [30, 60, 90, 120, 150];
  const TRI_C = ['#bfeedd', '#d9d0ff', '#ffe0a8'];
  return (
    <>
      <Win from={0} to={L(3)}>
        <Fig pts={pre} inner={(i) => L(0, 0.15 + i * 0.08)} r={36} />
        <Label x={1000} y={170} size={56} weight={900} color={VIO} start={L(0, 0.5)}>interior angles</Label>
      </Win>
      <Win from={L(1)} to={L(3)}>
        {A.map((a, i) => (
          <Wedge key={a} x={1085 + i * 170} y={340} a={a} r={80} start={L(1, 0.1 + i * 0.12)} end={L(3)} label={`${a}°`} />
        ))}
        <Label x={1000} y={440} size={60} weight={900} color={GRN} start={L(1, 0.75)} end={L(2)}>5 sizes</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 1000 + i * 140, top: 520, width: 125, height: 84, boxSizing: 'border-box', border: `5px dashed ${i === 5 ? RED : MUT}`, borderRadius: 18 }} />
        ))}
        {A.map((a, i) => (
          <Num key={a} x={1005 + i * 140} y={529} w={115} size={44} bg={VIO} start={L(2, 0.12 + i * 0.08)}>{`${a}°`}</Num>
        ))}
        <Label x={1762} y={625} size={48} weight={900} color={RED} center start={L(2, 0.55)}>repeat!</Label>
        <Cross x={1790} y={470} start={L(2, 0.6)} size={60} />
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Stage>
          {[1, 2, 3].map((k) => (
            <path key={k} d={`M ${PENT[0].join(' ')} L ${PENT[k].join(' ')} L ${PENT[k + 1].join(' ')} Z`} fill={TRI_C[k - 1]} opacity={ease(f, L(3, 0.1 + k * 0.1), 10)} />
          ))}
          <Poly pts={PENT} progress={ease(f, L(3, 0.02), 16)} color={C.ink} width={7} />
          {[2, 3].map((k) => (
            <line key={k} x1={PENT[0][0]} y1={PENT[0][1]} x2={PENT[k][0]} y2={PENT[k][1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L(3, 0.05 + k * 0.08), 10)} />
          ))}
        </Stage>
        <Label x={480} y={690} size={52} weight={900} color={GRN} center start={L(3, 0.35)}>3 triangles</Label>
        <Eq x={1000} y={150} start={L(3, 0.45)} tex={T`3 \times 180 = 540`} size={60} />
        <Eq x={1000} y={260} start={L(4, 0.1)} tex={T`30 + 60 + 90 + 120 + 150 = 450`} size={48} />
        <Eq x={1000} y={370} start={L(4, 0.55)} tex={T`450 < 540`} size={60} color={RED} />
        <Cross x={1400} y={368} start={L(4, 0.7)} size={68} />
      </Win>
      <Win from={L(5)}>
        <Stage>
          <path d={`M ${q[0].join(' ')} L ${q[1].join(' ')} L ${q[2].join(' ')} Z`} fill="#bfeedd" opacity={ease(f, L(5, 0.15), 10)} />
          <path d={`M ${q[0].join(' ')} L ${q[2].join(' ')} L ${q[3].join(' ')} Z`} fill="#d9d0ff" opacity={ease(f, L(5, 0.22), 10)} />
          <Poly pts={q} progress={ease(f, L(5, 0.02), 16)} color={C.ink} width={7} />
          <line x1={q[0][0]} y1={q[0][1]} x2={q[2][0]} y2={q[2][1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L(5, 0.1), 10)} />
        </Stage>
        {ANS_ANG.map((a, i) => {
          const [lx, ly] = outFrom(q, i, 75);
          return <Label key={i} x={lx} y={ly - 24} size={48} weight={900} color={VIO} center start={L(5, 0.55 + i * 0.07)}>{`${a}°`}</Label>;
        })}
        <Eq x={1000} y={150} start={L(5, 0.1)} tex={T`2 \times 180 = 360`} size={60} />
        {A.map((a, i) => (
          <Num key={a} x={1000 + i * 170} y={270} w={150} bg={VIO} start={L(5, 0.3 + i * 0.05)} lift={a === 90 ? L(5, 0.6) : INF}>{`${a}°`}</Num>
        ))}
        <Eq x={1000} y={400} start={L(5, 0.72)} tex={T`30 + 60 + 120 + 150 = 360`} size={52} color={OK} />
        <Tick x={1780} y={398} start={L(5, 0.85)} size={64} />
        <Num x={1000} y={540} w={760} bg={VIO} size={52} start={L(6, 0.15)}>short list of angles</Num>
      </Win>
    </>
  );
};

// ---------- scene 8: traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tag = (txt: string, start: number) => (
    <Num x={330} y={170} w={230} start={start} bg={RED} size={52}>{txt}</Num>
  );
  const A = [30, 60, 90, 120, 150];
  const tri: Pt[] = [[520, 680], [901, 680], [901, 460]]; // right angle at index 1, 30 deg at index 0, 60 at index 2
  const dod: Pt[] = Array.from({ length: 12 }, (_, k) => [1300 + 170 * Math.sin((k * Math.PI) / 6), 470 - 170 * Math.cos((k * Math.PI) / 6)] as Pt);
  const segs12: Seg[] = Array.from({ length: 12 }, (_, k) => ({ a: 30, start: L(2, 0.15 + k * 0.035) }));
  return (
    <>
      <Card x={280} y={140} w={1460} h={650} start={0} />
      <Win from={0} to={L(1)}>
        {tag('C · 5', 0)}
        {A.map((a, i) => (
          <Num key={a} x={330 + i * 190} y={300} w={165} bg={VIO} start={L(0, 0.25 + i * 0.08)}>{`${a}°`}</Num>
        ))}
        {A.map((a, i) => (
          <Tick key={a} x={330 + i * 190 + 125} y={262} start={L(0, 0.5 + i * 0.06)} size={52} />
        ))}
        <Label x={330} y={440} size={60} weight={900} color={RED} start={L(0, 0.78)}>total 450: never checked</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        {tag('D · 6', L(1))}
        {A.map((a, i) => (
          <Num key={a} x={330 + i * 190} y={300} w={165} bg={VIO} start={L(1, 0.02)}>{`${a}°`}</Num>
        ))}
        <Num x={330 + 5 * 190} y={300} w={165} bg={RED} start={L(1, 0.3)}>180°</Num>
        <Stage>
          <line x1={510} y1={640} x2={1010} y2={640} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={ease(f, L(1, 0.5), 10)} />
          <path d={arcD([760, 640], Math.PI, 0, 110)} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, L(1, 0.55), 10)} />
        </Stage>
        <Label x={1100} y={575} size={64} weight={900} color={RED} start={L(1, 0.75)}>flat, not a corner</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        {tag('E · 12', L(2))}
        <DialSeg cx={620} cy={470} r={160} segs={segs12} start={L(2, 0.1)} label="360°" />
        <Label x={620} y={655} size={48} weight={900} color={GRN} center start={L(2, 0.55)}>12 turns of 30°</Label>
        <Fig pts={dod} r={32} inner={(i) => L(2, 0.62 + i * 0.015)} />
        <Label x={1300} y={680} size={56} weight={900} color={RED} center start={L(2, 0.85)}>all equal!</Label>
      </Win>
      <Win from={L(3)}>
        {tag('A · 3', L(3))}
        <Stage>
          <Poly pts={tri} progress={ease(f, L(3, 0.1), 20)} color={C.ink} width={8} fill={VIO} fillOpacity={0.08} />
          <path d="M 861 680 L 861 640 L 901 640" fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, L(3, 0.4), 8)} />
        </Stage>
        <Label x={450} y={640} size={48} weight={900} color={VIO} center start={L(3, 0.45)}>30°</Label>
        <Label x={960} y={440} size={48} weight={900} color={VIO} start={L(3, 0.55)}>60°</Label>
        <Label x={960} y={650} size={48} weight={900} color={VIO} start={L(3, 0.65)}>90°</Label>
        <Label x={710} y={725} size={48} weight={900} color={MUT} center start={L(4, 0.1)}>3 sides</Label>
        <Tick x={690} y={400} start={L(4, 0.15)} size={60} />
        <Win from={L(4)}>
          <Fig pts={tf(ANS, 1450, 470, 0.6)} prog={ease(f, L(4, 0.25), 20)} />
          <Label x={1450} y={640} size={48} weight={900} color={OK} center start={L(4, 0.4)}>4 sides</Label>
          <Tick x={1630} y={380} start={L(4, 0.55)} size={60} />
        </Win>
      </Win>
    </>
  );
};

// ---------- scene 9/10: variant ----------
const VarCard: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, 0, 14);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      All the interior angles of a convex polygon are whole-number <Mark on={L(0, 0.35)}>multiples of 20°</Mark>, and no two are equal. What is the <Mark on={L(1, 0.5)}>greatest number of sides</Mark>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={tf(PRE, 540, 470, 0.7)} dashed />
    {NOTREAL(540, 698, 0)}
    <VarCard scene={scene} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} />
    <Countdown scene={scene} seconds={5} x={540} y={600} tick={TICK} />
  </>
);

// ---------- scene 11: variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const six = [20, 40, 60, 80, 100, 120];
  const grow = 100 + 60 * ease(f, L(4, 0.3), 24);
  const lift = L(3, 0.1);
  const segs: Seg[] = [20, 40, 60, 80, 100, 120].map((a, k) => ({ a: k === 4 ? grow : a, start: L(1, 0.1 + k * 0.1), fade: k === 5 ? lift : undefined }));
  return (
    <>
      <Eq x={60} y={140} start={L(0, 0.35)} tex={T`180 = 9 \times 20`} size={56} />
      {six.map((a, i) => (
        <Num key={a} x={60 + i * 125} y={250} w={110} size={44} bg={VIO} start={L(0, 0.55 + i * 0.05)} lift={a === 120 ? lift : INF} to={a === 100 ? { at: L(4, 0.3), text: '160°', bg: OK } : undefined}>{`${a}°`}</Num>
      ))}
      <Num x={60 + 6 * 125} y={250} w={80} size={44} bg={MUT} start={L(0, 0.8)}>…</Num>
      <Win from={L(1)} to={L(3)}>
        <Eq x={60} y={380} start={L(1, 0.4)} tex={T`20 + 40 + 60 + 80 + 100 + 120 = 420`} size={50} />
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Eq x={60} y={380} start={L(3, 0.3)} tex={T`20 + 40 + 60 + 80 + 100 = 300`} size={50} />
      </Win>
      <Eq x={60} y={380} start={L(5, 0.15)} tex={T`20 + 40 + 60 + 80 + 160 = 360`} size={50} color={OK} />
      <Win from={L(2)} to={L(3)}>
        <Label x={60} y={480} size={64} weight={900} color={RED} start={L(2, 0.5)}>6 sides</Label>
        <Cross x={300} y={474} start={L(2, 0.55)} size={68} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Label x={60} y={480} size={64} weight={900} color={RED} start={L(3, 0.5)}>60 short</Label>
      </Win>
      <Eq x={60} y={480} start={L(4, 0.4)} tex={T`100 + 60 = 160`} size={56} />
      <Win from={L(1)} to={L(6)}>
        <DialSeg cx={1450} cy={540} r={180} segs={segs} start={L(1, 0.05)} label="360°" gap />
        <Label x={1640} y={320} size={64} weight={900} color={RED} start={L(1, 0.8)} end={lift}>+60</Label>
      </Win>
      <AnswerBox x={60} y={600} start={L(5, 0.5)} fill={L(6, 0.4)} value="5" label={T`\text{sides} =`} />
      <Win from={L(6)}>
        <Fig pts={tf(VAR, 1450, 460, 0.7)} prog={ease(f, L(6, 0.3), 24)} opacity={ease(f, L(6, 0.3), 14)} />
        <Label x={1450} y={580} size={100} weight={900} color={OK} center start={L(6, 0.4)}>5 sides</Label>
      </Win>
      <Chime start={Math.min(scene.frames - 20, L(6, 0.85))} />
    </>
  );
};

// ---------- scene 12: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pts = tf(ANS, 520, 470, 0.85);
  const n = 4;
  const t0 = L(0, 0.12);
  const t1 = L(0, 0.85);
  const d = (t1 - t0) / n;
  const wk = walk(pts, f, t0, t1, [0, 1, 2, 3, 0]);
  const turns = ANS_ANG.map((a) => 180 - a);
  const segs: Seg[] = Array.from({ length: n }, (_, k) => ({ a: turns[(k + 1) % n], start: t0 + (k + 1) * d - 10 }));
  const steps = ['turns add to 360°', 'list the turns we can use', 'fit in the most different turns'];
  return (
    <>
      <Fig pts={pts} r={34} turnR={60} turn={(i) => (i === 0 ? t0 + n * d : t0 + i * d)} />
      {f >= t0 - 6 && f < L(1) && <Walker pos={wk.pos} head={wk.head} />}
      <Win from={0} to={L(1)}>
        <DialSeg cx={1450} cy={470} r={170} segs={segs} start={L(0, 0.05)} label="360°" />
      </Win>
      <Win from={L(1)}>
        {steps.map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: 1000, top: 150 + i * 130, width: 880, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, L(1, 0.05 + i * 0.2), 12), transform: `translateY(${(1 - ease(f, L(1, 0.05 + i * 0.2), 12)) * 20}px)` }}>
            <div style={{ flex: 'none', width: 76, height: 76, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.2 }}>{t}</div>
          </div>
        ))}
        {[30, 60, 120, 150].map((a, i) => (
          <Num key={a} x={1000 + i * 190} y={600} w={165} bg={GRN} start={L(1, 0.7 + i * 0.07)}>{`${a}°`}</Num>
        ))}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy drawing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-turns': Sol1Turns,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the blunt 7-gon with a big "?" and one loose 30° piece. No answer, no choices.
export const Thumb: React.FC = () => {
  const pts = tf(PRE, 300, 290, 0.9);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Never', <span key="t" style={{ color: RED }}>Repeat?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: 660, height: 660 }}>
          <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={GRN_S} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" strokeDasharray="22 14" />
          <path d="M 575 640 L 548 545 A 100 100 0 0 1 602 545 Z" fill={VIO} fillOpacity={0.3} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: 300, top: 150, transform: 'translateX(-50%)', fontSize: 260, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
        <div style={{ position: 'absolute', left: 430, top: 585, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 56, fontWeight: 900 }}>30°</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
