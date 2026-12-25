import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-faster-runner-one-lap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const ORG = C.amber;
const GTINT = 'rgba(12, 194, 129, 0.16)';

// ---------- the round track ----------
const TAU = Math.PI * 2;
/** Point at `p` laps clockwise from the top (the start line). */
const pt = (cx: number, cy: number, r: number, p: number): [number, number] => [cx + r * Math.sin(TAU * p), cy - r * Math.cos(TAU * p)];
const arcD = (cx: number, cy: number, r: number, p0: number, p1: number) => {
  const [x0, y0] = pt(cx, cy, r, p0);
  const [x1, y1] = pt(cx, cy, r, p1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${Math.abs(p1 - p0) > 0.5 ? 1 : 0} ${p1 > p0 ? 1 : 0} ${x1} ${y1}`;
};
type Runner = { p: number; color: string; dir?: 1 | -1; arrow?: boolean };
type ArcSpec = { from: number; to: number; color: string };
/** A ring with the start line at the top, runners (violet / orange), direction arrows and drawn arcs. */
const Track: React.FC<{ cx: number; cy: number; r: number; start?: number; end?: number; runners?: Runner[]; arcs?: ArcSpec[] }> = ({ cx, cy, r, start = 0, end = INF, runners = [], arcs = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rr = Math.max(13, r * 0.095);
  const sw = r * 0.13;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#dfe3ee" strokeWidth={sw} />
      {arcs.map((a, i) => <path key={i} d={arcD(cx, cy, r, a.from, a.to)} fill="none" stroke={a.color} strokeWidth={sw * 0.8} strokeLinecap="round" />)}
      <line x1={cx - sw * 0.9} y1={cy - r} x2={cx + sw * 0.9} y2={cy - r} stroke={GRN} strokeWidth={Math.max(5, r * 0.04)} />
      {runners.map((u, i) => {
        const [x, y] = pt(cx, cy, r, u.p);
        const d = u.dir ?? 1;
        const tx = Math.cos(TAU * u.p) * d, ty = Math.sin(TAU * u.p) * d;
        const a = rr + 10, b = rr + 10 + Math.max(34, r * 0.3);
        const hx = x + tx * b, hy = y + ty * b, nx = -ty, ny = tx, hs = Math.max(11, r * 0.07);
        return (
          <g key={i}>
            {u.arrow && (
              <>
                <line x1={x + tx * a} y1={y + ty * a} x2={hx} y2={hy} stroke={u.color} strokeWidth={Math.max(6, r * 0.04)} strokeLinecap="round" />
                <polygon points={`${hx + tx * hs * 1.6},${hy + ty * hs * 1.6} ${hx + nx * hs},${hy + ny * hs} ${hx - nx * hs},${hy - ny * hs}`} fill={u.color} />
              </>
            )}
            <circle cx={x} cy={y} r={rr} fill={u.color} stroke="#fff" strokeWidth={Math.max(3, rr * 0.25)} />
          </g>
        );
      })}
    </svg>
  );
};
/** Both runners at the start line with arrows of equal length (nothing measurable). */
const startRunners = (opposite: boolean, off: number): Runner[] => [
  { p: off, color: VIO, dir: 1, arrow: true },
  { p: -off, color: ORG, dir: opposite ? -1 : 1, arrow: true },
];

// ---------- lap bars ----------
const BAR_H = 64;
const LapBar: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; fill?: number; label?: string; size?: number }> = ({ x, y, w = 520, start, end = INF, color = GRN, fill = 1, label, size = 48 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14) * fill;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: BAR_H, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${color}`, background: '#fff', overflow: 'hidden', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: color, opacity: 0.85 }} />
      {label && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: p > 0.55 ? '#fff' : color, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};
type Key = { t: number; x: number; y: number; c?: string };
/** A bar that glides between keys (each key's move starts at its frame). */
const MBar: React.FC<{ keys: Key[]; start: number; end?: number; label?: string; hot?: [number, number] }> = ({ keys, start, end = INF, label, hot }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let prev = keys[0], x = keys[0].x, y = keys[0].y, c = keys[0].c ?? GRN;
  for (const k of keys.slice(1)) {
    if (f < k.t) break;
    const p = ease(f, k.t, 22);
    x = prev.x + (k.x - prev.x) * p; y = prev.y + (k.y - prev.y) * p;
    if (p > 0.5 && k.c) c = k.c;
    prev = k;
  }
  const glow = hot && f >= hot[0] && f < hot[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 520, height: BAR_H, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${glow ? VIO : c}`, background: c, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), boxShadow: glow ? `0 0 22px ${VIO}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 40, fontWeight: 900 }}>{label ?? 'lap'}</div>
  );
};

// ---------- question card ----------
const CHOICES = ['4', '5', '6', '8', '9'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Two runners go around a circular track at steady speeds. {mk(m1, 'When they start together and run in the same direction, the faster one passes the slower one every 15 minutes.')} {mk(m2, 'When they run in opposite directions, they meet every 3 minutes.')} {mk(m3, 'How many minutes does the faster runner take to run one lap?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {'ABCDE'[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = at(scene, 0, 0.3);
  return (
    <>
      <Track cx={500} cy={470} r={190} runners={startRunners(false, 0.012)} />
      <Track cx={1420} cy={470} r={190} runners={startRunners(true, 0.012)} />
      <Label x={500} y={715} size={56} weight={900} color={VIO} start={s}>same way: 15 min</Label>
      <Label x={1420} y={715} size={56} weight={900} color={ORG} start={s + 12}>opposite ways: 3 min</Label>
      <Chip x={960} y={160} center start={at(scene, 0, 0.7)} color={GRN} size={64}>why?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.05, 0.25, 0.45, 0.65, 0.85].map((t) => L(5, t));
  return (
    <>
      <Track cx={300} cy={290} r={100} start={0} runners={startRunners(false, 0.03)} />
      <Label x={300} y={420} size={48} weight={900} color={VIO} start={0}>same way: 15 min</Label>
      <Track cx={300} cy={620} r={100} start={0} runners={startRunners(true, 0.03)} />
      <Label x={300} y={750} size={48} weight={900} color={ORG} start={0}>opposite: 3 min</Label>
      <QCard x={640} y={150} w={1220} sz={42} start={0} m1={L(2, 0.3)} m2={L(3, 0.3)} m3={L(4, 0.3)} />
      <ChoiceRow x={660} y={650} size={48} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.3), s1 = at(scene, 1, 0.1);
  return (
    <>
      <Chip x={120} y={170} start={s0} color={GRN} size={56}>unit = 1 lap</Chip>
      <div style={{ position: 'absolute', left: 120, top: 310, width: 1200 * ease(f, s0 + 8, 24), height: 100, borderRadius: 26, border: `6px solid ${GRN}`, background: GTINT, boxSizing: 'border-box', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>{f >= s0 + 24 ? 'one lap' : ''}</div>
      <Chip x={120} y={500} start={s1} color={VIO} soft size={52}>same speeds, different directions</Chip>
      <Track cx={1560} cy={640} r={110} start={s1 + 6} runners={startRunners(false, 0.03)} />
      <Track cx={1200} cy={640} r={110} start={s1 + 12} runners={startRunners(true, 0.03)} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={40} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: opposite directions ----------
const BX = 1000;
const Opposite: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const go = L(0, 0.55), met = L(1, 0.6);
  const m = ease(f, go, met - go);
  const cx = 520, cy = 480, r = 230;
  const pv = 0.6 * m, po = -0.4 * m;
  const moving = f >= go;
  return (
    <>
      <Track cx={cx} cy={cy} r={r}
        runners={moving ? [{ p: pv, color: VIO, arrow: f < go + 1 }, { p: po, color: ORG, dir: -1 }] : startRunners(true, 0.01)}
        arcs={moving ? [{ from: 0, to: Math.max(0.0001, pv), color: VIO }, { from: 0, to: Math.min(-0.0001, po), color: ORG }] : []} />
      <Chip x={cx} y={cy - 40} center start={L(1, 0.7)} color={GRN} size={50}>together: 1 lap</Chip>
      <Label x={cx} y={cy + 48} size={44} color={C.muted} start={L(1, 0.7)}>they meet</Label>
      <Eq x={BX} y={170} start={L(2, 0.25)} tex={T`15 = 5 \times 3`} size={72} />
      {[0, 1, 2, 3, 4].map((k) => (
        <LapBar key={k} x={BX} y={300 + 85 * k} w={760} start={L(2, 0.3 + 0.1 * k)} label="3 min" />
      ))}
      <Chip x={BX} y={745} start={L(2, 0.82)} color={GRN} size={54}>together: 5 laps</Chip>
    </>
  );
};

// ---------- solution 1: same direction ----------
const Same: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const a = L(0, 0.35), b = L(0, 0.95);
  const m = ease(f, a, b - a);
  const cx = 520, cy = 480, r = 230;
  const moving = f >= a;
  return (
    <>
      <Track cx={cx} cy={cy} r={r}
        runners={moving ? [{ p: 3 * m + 0.02, color: VIO }, { p: 2 * m - 0.02, color: ORG }] : startRunners(false, 0.01)} />
      <Label x={cx} y={cy - 30} size={46} color={C.muted} start={L(0, 0.3)}>same way</Label>
      <Chip x={1040} y={330} start={L(1, 0.5)} color={VIO} size={60}>in 15 min: +1 lap</Chip>
      <LapBar x={1040} y={470} w={760} color={VIO} start={L(1, 0.55)} label="1 extra lap" />
    </>
  );
};

// ---------- solution 1: split ----------
const COLX = [120, 700, 1280];
const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const sy = (k: number) => 250 + 95 * k;
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const bars: Key[][] = [
    [{ t: 0, x: COLX[1], y: sy(0) }, { t: L(1, 0.3), x: COLX[0], y: sy(0), c: VIO }],
    [{ t: 0, x: COLX[1], y: sy(1) }, { t: L(1, 0.3), x: COLX[0], y: sy(1), c: VIO }],
    [{ t: 0, x: COLX[1], y: sy(2) }, { t: L(1, 0.3), x: COLX[1], y: sy(0), c: ORG }],
    [{ t: 0, x: COLX[1], y: sy(3) }, { t: L(1, 0.3), x: COLX[1], y: sy(1), c: ORG }],
    [{ t: 0, x: COLX[1], y: sy(4) }, { t: L(1, 0.05), x: COLX[2], y: 540 }, { t: L(2, 0.2), x: COLX[0], y: sy(2), c: VIO }],
  ];
  return (
    <>
      {bars.map((ks, k) => <MBar key={k} keys={ks} start={L(0, 0.15 + 0.08 * k)} label="lap" hot={k === 4 ? [L(0, 0.75), L(1, 0.05)] : undefined} />)}
      <Label x={640 + 120} y={165} size={46} weight={900} color={GRN} start={L(0, 0.3)} end={L(1, 0.3)}>together: 5 laps</Label>
      <Chip x={COLX[2]} y={640} start={L(0, 0.75)} end={L(2, 0.2)} color={VIO} size={46}>faster: +1 lap</Chip>
      <Label x={COLX[0] + 260} y={165} size={52} weight={900} color={VIO} start={L(2, 0.3)}>faster</Label>
      <Label x={COLX[1] + 260} y={165} size={52} weight={900} color={ORG} start={L(2, 0.3)}>slower</Label>
      <Label x={COLX[0] + 260} y={560} size={56} weight={900} color={VIO} start={L(2, 0.55)}>3 laps</Label>
      <Label x={COLX[1] + 260} y={560} size={56} weight={900} color={ORG} start={L(2, 0.55)}>2 laps</Label>
      <Eq x={COLX[2]} y={250} start={L(3, 0.2)} end={L(4)} tex={T`15 \div 3 = ?`} size={64} />
      <Win from={L(4)} to={INF}>
        <Eq x={COLX[2]} y={250} start={L(4)} tex={T`15 \div 3 = 5`} size={64} color={OK} />
        <Chip x={COLX[2]} y={400} start={L(4, 0.05)} color={OK} size={72}>5 minutes</Chip>
      </Win>
      <ChoiceRow x={640} y={740} size={48} start={L(4, 0.1)} greenAt={L(4, 0.5)} />
      {f >= end && <Confetti x={1700} y={560} start={end} seed={4} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={120} y={150} center={false} size={44} color={C.muted} start={L(0, 0.4)}>f = faster, s = slower (laps per minute)</Label>
      <Eq x={120} y={240} start={L(1, 0.5)} tex={T`f + s = \dfrac{1}{3}`} size={56} />
      <Eq x={120} y={400} start={L(2, 0.5)} tex={T`f - s = \dfrac{1}{15}`} size={56} />
      <Win from={L(3)} to={INF}>
        <div style={{ position: 'absolute', left: 120, top: 540, width: 560, height: 6, borderRadius: 3, background: C.muted, opacity: ease(useCurrentFrame(), L(3), 10) }} />
        <Eq x={120} y={560} start={L(3, 0.45)} tex={T`2f = \dfrac{1}{3} + \dfrac{1}{15}`} size={56} />
      </Win>
      <Chip x={720} y={420} start={L(3, 0.3)} end={L(4)} color={RED} soft size={44}>+s and −s cancel</Chip>
      <Eq x={1000} y={230} start={L(4, 0.4)} tex={T`\dfrac{5}{15} + \dfrac{1}{15} = \dfrac{6}{15}`} size={56} />
      <Eq x={1000} y={385} start={L(5, 0.3)} tex={T`f = \dfrac{3}{15} = \dfrac{1}{5}`} size={56} color={OK} />
      <Chip x={1000} y={600} start={L(5, 0.7)} color={OK} size={52}>1 lap in 5 min</Chip>
      <Chip x={120} y={750} start={L(6, 0.4)} color={VIO} soft size={46}>when the times don't divide evenly</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const BXL = 160, BW = 1600, BY = 230;
  const fills = [0.6, 0.5, 1 / 3, 3 / 8, 3 / 4];
  const starts = [L(0, 0.3), L(1), L(2), L(3), L(4)];
  let fill = 0, from = 0;
  fills.forEach((v, i) => { if (f >= starts[i]) { from = i ? fills[i - 1] : 0; fill = from + (v - from) * ease(f, starts[i], 22); } });
  const barOn = f < L(5);
  const shown = f >= starts[4] ? 3 / 4 : 0;
  return (
    <>
      {barOn && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, L(0), 10) * (1 - ease(f, L(5) - 8, 8)) }}>
          <div style={{ position: 'absolute', left: BXL, top: BY, width: BW, height: 90, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${GRN}`, background: '#fff', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: VIO, opacity: 0.85 }} />
            {shown > 0 && <div style={{ position: 'absolute', left: `${fill * 100}%`, top: 0, bottom: 0, right: 0, background: ORG, opacity: ease(f, starts[4] + 10, 10) * 0.85 }} />}
          </div>
          <div style={{ position: 'absolute', left: BXL + BW / 2 - 3, top: BY - 24, width: 6, height: 138, background: C.ink, borderRadius: 3 }} />
          <div style={{ position: 'absolute', left: BXL + BW / 2 - 100, top: BY - 78, width: 200, textAlign: 'center', fontSize: 46, fontWeight: 900 }}>half</div>
          <Label x={BXL} y={BY + 110} center={false} size={40} color={C.muted} start={L(0, 0.3)}>one lap, the first 3 minutes</Label>
        </div>
      )}
      <Chip x={160} y={470} start={L(0, 0.55)} end={L(1)} color={OK} soft size={52}>faster: more than half</Chip>
      <Chip x={160} y={470} start={L(1, 0.15)} end={L(2)} color={RED} soft size={52}>C 6: exactly half</Chip>
      <Label x={160} y={580} center={false} size={50} color={RED} start={L(1, 0.6)} end={L(2)}>equal speeds: never passes</Label>
      <Chip x={160} y={470} start={L(2, 0.15)} end={L(3)} color={RED} soft size={52}>E 9</Chip>
      <Eq x={160} y={570} start={L(2, 0.35)} end={L(3)} tex={T`(15 + 3) \div 2 = 9`} size={60} />
      <Label x={160} y={700} center={false} size={50} color={RED} start={L(2, 0.7)} end={L(3)}>only 1/3 of the lap</Label>
      <Chip x={160} y={470} start={L(3, 0.15)} end={L(4)} color={RED} soft size={52}>D 8</Chip>
      <Eq x={160} y={570} start={L(3, 0.4)} end={L(4)} tex={T`\dfrac{3}{8} < \dfrac{1}{2}`} size={64} />
      <Chip x={160} y={470} start={L(4, 0.15)} end={L(5)} color={RED} soft size={52}>A 4</Chip>
      <Eq x={160} y={570} start={L(4, 0.4)} end={L(5)} tex={T`\dfrac{3}{4}\ \text{for the faster, } \dfrac{1}{4}\ \text{for the slower}`} size={56} />
      <Win from={L(5)} to={INF}>
        <Eq x={160} y={240} start={L(5, 0.1)} tex={T`\text{gain } \dfrac{1}{2}\ \text{lap every 3 min}`} size={60} />
        <Eq x={160} y={420} start={L(5, 0.45)} tex={T`5 \times \dfrac{1}{2} = 2\dfrac{1}{2}\ \text{laps in 15 min}`} size={60} />
        <Chip x={160} y={620} start={L(5, 0.75)} color={RED} soft size={56}>✗ it should be 1 lap</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={1150} y={200} size={52} weight={900} start={at(scene, 1, 0.5)}>Faster runner: one lap = ? min</Label>
    <Track cx={500} cy={500} r={170} runners={startRunners(false, 0.015)} />
    <Track cx={1420} cy={500} r={170} runners={startRunners(true, 0.015)} />
    <Label x={500} y={720} size={54} weight={900} color={VIO} start={at(scene, 0, 0.6)}>same way: 18 min</Label>
    <Label x={1420} y={720} size={54} weight={900} color={ORG} start={at(scene, 1, 0.1)}>opposite: 6 min</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Track cx={300} cy={520} r={130} runners={startRunners(false, 0.02)} />
    <Track cx={860} cy={520} r={130} runners={startRunners(true, 0.02)} />
    <Label x={300} y={700} size={48} weight={900} color={VIO} start={0}>same way: 18 min</Label>
    <Label x={860} y={700} size={48} weight={900} color={ORG} start={0}>opposite: 6 min</Label>
    <Label x={580} y={270} size={52} weight={900} start={0}>Faster runner: one lap = ? min</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  const sy = (k: number) => 300 + 95 * k;
  const bars: Key[][] = [
    [{ t: 0, x: COLX[1], y: sy(0) }, { t: L(1, 0.4), x: COLX[1], y: sy(0), c: ORG }],
    [{ t: 0, x: COLX[1], y: sy(1) }, { t: L(1, 0.4), x: COLX[0], y: sy(0), c: VIO }],
    [{ t: 0, x: COLX[1], y: sy(2) }, { t: L(1, 0.4), x: COLX[0], y: sy(1), c: VIO }],
  ];
  return (
    <>
      <Eq x={120} y={170} start={L(0, 0.3)} tex={T`18 = 3 \times 6`} size={64} />
      {bars.map((ks, k) => <MBar key={k} keys={ks} start={L(0, 0.35 + 0.12 * k)} label="lap" />)}
      <Chip x={COLX[2]} y={300} start={L(0, 0.8)} end={L(1)} color={GRN} size={46}>together: 3 laps</Chip>
      <Label x={COLX[0] + 260} y={500} size={50} weight={900} color={VIO} start={L(1, 0.5)} end={L(4)}>faster: 2 laps</Label>
      <Label x={COLX[1] + 260} y={500} size={50} weight={900} color={ORG} start={L(1, 0.5)} end={L(4)}>slower: 1 lap</Label>
      <Eq x={COLX[2]} y={250} start={L(2, 0.3)} end={L(3)} tex={T`18 \div 2 = ?`} size={60} />
      <Win from={L(3)} to={L(4)}>
        <Eq x={COLX[2]} y={250} start={L(3)} tex={T`18 \div 2 = 9`} size={60} color={OK} />
        <Chip x={COLX[2]} y={390} start={L(3, 0.05)} color={OK} size={68}>9 minutes</Chip>
      </Win>
      <Win from={L(4)} to={INF}>
        <Card x={260} y={560} w={1400} h={230} start={L(4)} />
        <Eq x={340} y={620} start={L(4, 0.25)} tex={T`18 \div 6 = 3`} size={68} color={RED} />
        <Label x={820} y={625} center={false} size={50} color={RED} start={L(4, 0.5)}>laps together,<br />not minutes</Label>
      </Win>
      {f >= end && <Confetti x={1700} y={470} start={end} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={at(scene, 0, 0.3)} end={L2} size={74} weight={900} color={ORG}>opposite ways: add</Label>
      <Label x={960} y={380} start={at(scene, 0, 0.7)} end={L2} size={74} weight={900} color={VIO}>same way: subtract</Label>
      <Label x={960} y={260} start={L2 + 6} end={L3 + 400} size={74} weight={900} color={GRN}>sum + difference</Label>
      <Label x={960} y={370} start={at(scene, 1, 0.6)} end={L3 + 400} size={64} weight={800}>→ each speed</Label>
      <SignOff start={at(scene, 2, 0.6)} text="Keep those legs moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-opposite': Opposite,
  'sol1-same': Same,
  'sol1-split': Split,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the round track with both runners at the start line and the two times. No 5, no lap bars.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Time One', <span key="u" style={{ color: RED }}>Lap!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Track cx={330} cy={215} r={165} start={-10} runners={startRunners(false, 0.012)} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>same way: 15 min</div>
        <div style={{ background: ORG, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>opposite: 3 min</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
