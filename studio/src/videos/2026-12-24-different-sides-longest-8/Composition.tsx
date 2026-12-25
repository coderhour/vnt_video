import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-different-sides-longest-8';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

/** Scene-relative frame of the nth spoken `w` in line i, placed by its position in the line's text (the voice has no word timing here). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const l = s.lines[i];
  const t = l.text.toLowerCase();
  let seen = 0;
  for (const m of t.matchAll(/[a-z0-9'-]+/g)) {
    if (m[0] === w && seen++ === nth) return l.from + Math.round(l.frames * (0.03 + 0.88 * (m.index as number) / t.length)) + off;
  }
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

const SH = T`\textcolor{#7b61ff}{\text{short}}`;
const MD = T`\textcolor{#0cc281}{\text{middle}}`;
const QM = T`\textcolor{#f59f0a}{?}`;
const GREY = '#7d8498';

// ---------- the staircase grid (short side across, middle side down) ----------
type Cell = { a: number; b: number; tl: [number, string][]; txt?: string; tc?: string; dashed?: boolean; end?: number };
type Head = { from: number; to?: number; text: (a: number) => string; color: (a: number) => string };
type Cnt = { b: number; txt: string; at: number; end?: number; color?: string };
const Grid: React.FC<{ x0: number; y0: number; pw: number; ph: number; cols: number; rows: number[]; cells: Cell[]; heads?: Head[]; rowLab?: number; cnts?: Cnt[]; fs?: number }> = ({
  x0, y0, pw, ph, cols, rows, cells, heads = [], rowLab = 0, cnts = [], fs = 48,
}) => {
  const f = useCurrentFrame();
  const L = (a: number) => x0 + (a - 1) * pw;
  const Tp = (b: number) => y0 + rows.indexOf(b) * ph;
  return (
    <>
      {rows.map((b) => Array.from({ length: cols }, (_, k) => k + 1).map((a) => (
        <div key={`${a}-${b}`} style={{ position: 'absolute', left: L(a) + 2, top: Tp(b) + 2, width: pw - 4, height: ph - 4, borderRadius: 12, boxSizing: 'border-box', background: a >= b ? '#e9ebf2' : '#fff', border: a >= b ? 'none' : '3px solid #d9dcea' }} />
      )))}
      {rows.map((b) => (
        <div key={b} style={{ position: 'absolute', left: x0 - 100, top: Tp(b), width: 84, height: ph, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: fs, fontWeight: 900, color: GRN, opacity: ease(f, rowLab, 8) }}>{b}</div>
      ))}
      {heads.map((h, hi) => {
        const o = ease(f, h.from, 8) * (h.to === undefined ? 1 : 1 - ease(f, h.to - 8, 8));
        return o > 0 ? Array.from({ length: cols }, (_, k) => k + 1).map((a) => (
          <div key={`${hi}-${a}`} style={{ position: 'absolute', left: L(a), top: y0 - 64, width: pw, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: 1.2, color: h.color(a), opacity: o }}>{h.text(a)}</div>
        )) : null;
      })}
      {cells.map((c, i) => {
        const t0 = c.tl[0][0];
        if (f < t0) return null;
        let cur = c.tl[0][1];
        let prev = cur;
        let tc = t0;
        for (const [t, col] of c.tl) if (f >= t) { prev = cur; cur = col; tc = t; }
        const col = tc === t0 ? cur : interpolateColors(ease(f, tc, 8), [0, 1], [prev, cur]);
        const fade = c.end === undefined ? 1 : 1 - ease(f, c.end - 8, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: L(c.a) + 2, top: Tp(c.b) + 2, width: pw - 4, height: ph - 4, boxSizing: 'border-box', borderRadius: 12, background: c.dashed ? 'rgba(239,67,67,0.08)' : col, border: c.dashed ? `4px dashed ${RED}` : 'none', color: c.tc ?? '#fff', fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.15, pop(f, t0))})`, opacity: fade }}>
            {c.txt}
          </div>
        );
      })}
      {cnts.map((c, i) => (f < c.at ? null : (
        <div key={i} style={{ position: 'absolute', left: L(cols) + pw + 16, top: Tp(c.b), height: ph, display: 'flex', alignItems: 'center', fontSize: 56, fontWeight: 900, color: c.color ?? OK, transform: `scale(${Math.min(1.2, pop(f, c.at))})`, transformOrigin: '0 50%', opacity: c.end === undefined ? 1 : 1 - ease(f, c.end - 8, 8) }}>{c.txt}</div>
      )))}
    </>
  );
};

const NOW = -100;
const RC = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const LGREY = '#c4c9d8';

// ---------- the hero triangle (off-scale on purpose) ----------
const Tri: React.FC<{ cx: number; cy: number; s: number; base?: string; flat?: number; red?: number; qFrom?: number; fs?: number }> = ({
  cx, cy, s, base = '8', flat = 0, red = 0, qFrom = 0, fs = 56,
}) => {
  const f = useCurrentFrame();
  const P = (x: number, y: number): [number, number] => [cx + s * (x - 960), cy + s * (y - 530)];
  const BL = P(520, 700), BR = P(1400, 700), AP = P(900, 330 + flat * 370);
  const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const mL = mid(BL, AP), mR = mid(AP, BR), mB = mid(BL, BR);
  const ctr = [(BL[0] + BR[0] + AP[0]) / 3, (BL[1] + BR[1] + AP[1]) / 3];
  const q = (c: string, m: number[]) => {
    const d = Math.hypot(m[0] - ctr[0], m[1] - ctr[1]) || 1;
    const nx = (m[0] - ctr[0]) / d, ny = (m[1] - ctr[1]) / d;
    return <div style={{ position: 'absolute', left: m[0] + nx * 55 - 60, top: m[1] + ny * 55 - fs * 0.62, width: 120, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: 1.2, color: c, opacity: (1 - flat) * ease(f, qFrom, 8) }}>?</div>;
  };
  const pts = `${BL.join(',')} ${BR.join(',')} ${AP.join(',')}`;
  const sw = Math.max(8, 12 * s);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points={pts} fill="rgba(12,194,129,0.07)" stroke="none" />
        <line x1={BL[0]} y1={BL[1]} x2={AP[0]} y2={AP[1]} stroke={VIO} strokeWidth={sw} strokeLinecap="round" />
        <line x1={AP[0]} y1={AP[1]} x2={BR[0]} y2={BR[1]} stroke={GRN} strokeWidth={sw} strokeLinecap="round" />
        <line x1={BL[0]} y1={BL[1]} x2={BR[0]} y2={BR[1]} stroke="#333" strokeWidth={sw} strokeLinecap="round" />
        {red > 0 && <polygon points={pts} fill={`rgba(239,67,67,${0.25 * red})`} stroke={RED} strokeOpacity={red} strokeWidth={sw + 2} strokeLinejoin="round" />}
      </svg>
      <div style={{ position: 'absolute', left: mB[0] - 80, top: mB[1] + 12, width: 160, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: 1.2, color: '#333' }}>{base}</div>
      {q(VIO, mL)}
      {q(GRN, mR)}
    </>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A triangle has {mk(m1, 'three different')} whole-number side lengths. Its {mk(m2, 'longest side is 8')}. How many such triangles are there?
    </div>
  );
};
const CHOICES = ['6', '8', '9', '12', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; glow?: Record<number, [number, number]> }> = ({ x, y, size, pulses = [], greenAt = INF, glow = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const g = glow[i] ? ease(f, glow[i][0], 8) * (1 - ease(f, glow[i][1] - 8, 8)) : 0;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : g > 0.05 ? 'rgba(239,67,67,0.15)' : C.card, color: green ? '#fff' : g > 0.05 ? RED : C.ink, border: `4px solid ${green ? OK : g > 0.05 ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: g > 0.05 ? '0 0 26px rgba(239,67,67,0.55)' : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * Math.max(p, g)) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : g > 0.05 ? RED : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- grids ----------
const G1 = { x0: 420, y0: 262, pw: 90, ph: 88 };
const R1 = [7, 6, 5, 4];
const GREENS = (a: number, b: number, at: number): Cell => ({ a, b, tl: [[at, GRN]], txt: String(a) });
const GHOST = (a: number, b: number, at: number): Cell => ({ a, b, tl: [[at, RED]], dashed: true, txt: String(a), tc: RED });
/** The 9 real triangles as (short, middle). */
const NINE: [number, number][] = [[2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [3, 6], [4, 6], [5, 6], [4, 5]];
const axisLabels = (g: { x0: number; y0: number }, start: number) => (
  <>
    <Label x={g.x0 - 170} y={g.y0 - 66} start={start} size={48} color={VIO} weight={900}>short →</Label>
    <Label x={104} y={g.y0 - 4} start={start} size={48} color={GRN} weight={900} center={false}>middle ↓</Label>
  </>
);
const Pill = ({ x, y, start, children, color = '#7d8498', size = 48, center = true }: { x: number; y: number; start: number; children: React.ReactNode; color?: string; size?: number; center?: boolean }) => (
  <Chip x={x} y={y} start={start} color={color} size={size} center={center}>{children}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Tri cx={960} cy={470} s={1} qFrom={wd(scene, 0, 'other')} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['six', 'eight', 'nine', 'twelve', 'sixteen'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Tri cx={960 + 580 * k} cy={500 - 130 * k} s={1 - 0.45 * k} fs={56} qFrom={0} />
      <QCard w={1130} sz={48} m1={wd(scene, 1, 'three')} m2={wd(scene, 2, 'longest')} />
      <ChoiceRow x={60} y={690} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const lt = wd(scene, 0, 'less');
  return (
    <>
      <QCard w={1800} sz={48} y={120} />
      <ChoiceRow x={60} y={380} size={48} />
      <Tri cx={800} cy={620} s={0.5} fs={56} />
      <Label x={420} y={500} start={lt} size={48} color={VIO} weight={900}>short side</Label>
      <Label x={420} y={560} start={lt + 6} size={48} color={VIO} weight={900}>{'< 8'}</Label>
      <Label x={1020} y={440} start={lt} size={48} color={GRN} weight={900} center={false}>middle side</Label>
      <Label x={1020} y={500} start={lt + 6} size={48} color={GRN} weight={900} center={false}>{'< 8'}</Label>
      <Chip x={1230} y={600} start={wd(scene, 0, 'match')} color={VIO} soft size={48}>① all different</Chip>
      <Chip x={1230} y={700} start={wd(scene, 1, 'close')} color={GRN} soft size={48}>② short + middle {'> 8'}</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} sz={48} y={130} />
    <ChoiceRow x={60} y={400} size={48} />
    <Tri cx={1080} cy={690} s={0.38} fs={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const back = 1 - ease(f, L1 - 24, 18);
  const flat = ease(f, w(0, 'lie'), 30) * back;
  const red = Math.min(ease(f, w(0, 'flat'), 6), back);
  return (
    <>
      <Tri cx={1480} cy={440} s={0.62} flat={flat} red={red} fs={56} />
      <Label x={1480} y={650} start={w(0, 'flat')} end={L1 - 10} size={56} color={RED} weight={900}>= 8 → flat</Label>
      <Win from={0} to={L1}>
        <EqSplit x={80} y={190} size={64} parts={[[T`${SH} + ${MD}`, w(0, 'shorter')], [T`= 8`, w(0, 'eight')]]} />
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={80} y={190} size={64} parts={[[T`${SH} + ${MD}`, w(1, 'sum')], [T`\ge 9`, w(1, 'nine')]]} />
      </Win>
      <Win from={L2} to={INF}>
        <Chip x={80} y={170} start={w(2, 'short')} color={VIO} size={56}>short side</Chip>
        <Chip x={80} y={290} start={w(2, 'middle')} color={GRN} size={56}>middle side</Chip>
        <Chip x={80} y={410} start={w(2, 'list')} color={GRN} soft size={56}>list by the middle side</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: the list ----------
const List1: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const cells: Cell[] = [
    GREENS(2, 7, w(0, 'two')),
    ...(['three', 'four', 'five', 'six'] as const).map((t, k) => GREENS(k + 3, 7, w(1, t))),
    ...(['three', 'four', 'five'] as const).map((t, k) => GREENS(k + 3, 6, w(2, t))),
    GREENS(4, 5, w(3, 'four')),
    GHOST(5, 4, w(4, 'five')),
  ];
  const cnts: Cnt[] = [
    { b: 7, txt: '5', at: w(1, 'five', 1) }, { b: 6, txt: '3', at: w(2, 'three', 1) }, { b: 5, txt: '1', at: w(3, 'one') },
  ];
  return (
    <>
      <Grid {...G1} cols={7} rows={R1} cells={cells} cnts={cnts} rowLab={w(0, 'middle')} heads={[{ from: w(0, 'short'), text: (a) => String(a), color: () => VIO }]} />
      {axisLabels(G1, w(0, 'short'))}
      <Label x={1250} y={262} start={w(0, 'nine')} size={52} center={false} color={C.ink}>short + middle</Label>
      <Label x={1250} y={330} start={w(0, 'nine')} size={52} center={false} color="#7d8498" weight={900}>{'at least 9'}</Label>
      <Eq x={1250} y={410} size={64} start={w(0, 'because')} end={at(scene, 1)} tex={T`2 + 7 = 9`} />
      <Label x={1250} y={410} start={w(1, 'below')} end={at(scene, 2)} size={52} center={false} color="#6b7088">short side {'<'} middle</Label>
      <Chip x={1250} y={520} start={w(4, 'stop')} color={RED} size={60}>stop</Chip>
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 1);
  const cells = NINE.map(([a, b]) => GREENS(a, b, NOW));
  const cnts: Cnt[] = [[7, '5'], [6, '3'], [5, '1']].map(([b, t]) => ({ b: Number(b), txt: String(t), at: NOW }));
  return (
    <>
      <Grid {...G1} cols={7} rows={R1} cells={cells} cnts={cnts} rowLab={NOW} heads={[{ from: NOW, text: (a) => String(a), color: () => VIO }]} />
      {axisLabels(G1, NOW)}
      <EqSplit x={1250} y={262} size={60} parts={[[T`5`, w(0, 'five')], [T`{}+ 3`, w(0, 'three')], [T`{}+ 1`, w(0, 'one')]]} />
      <Confetti x={1560} y={560} start={end} seed={9} />
      <Badge x={1560} y={560} value="9" start={w(1, 'nine')} />
      <Chime start={end} />
      <ChoiceRow x={60} y={725} size={54} greenAt={w(2, 'c')} />
    </>
  );
};

// ---------- solution 2: the flip trick ----------
const DEF = '#e3e6f0';
const DotRow: React.FC<{ marks: Record<number, [number, string][]> }> = ({ marks }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[1, 2, 3, 4, 5, 6, 7].map((k) => {
        let col = DEF;
        for (const [t, c] of marks[k] ?? []) if (f >= t) col = c;
        const on = col !== DEF;
        return (
          <div key={k} style={{ position: 'absolute', left: 270 + (k - 1) * 230 - 50, top: 200, width: 100, height: 100, borderRadius: '50%', background: col, color: on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, transform: `scale(${on ? 1 + 0.08 * Math.min(1, pop(f, 0)) : 1})`, opacity: ease(f, 6, 10) }}>{k}</div>
        );
      })}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const P3 = [VIO, GRN, AMB];
  const marks: Record<number, [number, string][]> = {
    2: [[w(2, 'two'), VIO], [L[4], DEF], [w(5, 'two'), P3[1]], [L[6], DEF]],
    7: [[w(2, 'seven'), VIO], [L[4], DEF], [w(5, 'seven'), P3[0]], [L[6], DEF]],
    6: [[w(2, 'six'), GRN], [L[4], DEF], [w(5, 'six'), P3[1]], [L[6], DEF]],
    1: [[w(2, 'one'), GRN], [L[4], DEF], [w(5, 'one'), P3[0]], [L[6], DEF]],
    3: [[w(5, 'three', 1), P3[2]], [L[6], DEF]],
    5: [[w(5, 'five'), P3[2]], [L[6], DEF]],
  };
  const end6 = lineEnd(scene, 6);
  return (
    <>
      <DotRow marks={marks} />
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={140} y={400} size={64} parts={[[T`7`, w(1, 'seven')], [T`{}\times 6`, w(1, 'six')], [T`{}= 42`, w(1, 'forty-two')]]} />
        <EqSplit x={140} y={520} size={64} parts={[[T`42 \div 2`, w(1, 'two')], [T`{}= 21`, w(1, 'twenty-one')], [T`\text{ pairs}`, w(1, 'pairs')]]} />
      </Win>
      <Win from={L[2]} to={L[4]}>
        <EqSplit x={140} y={370} size={64} parts={[[T`(2, 7)`, w(2, 'two')], [T`\to (6, 1)`, w(2, 'flips')]]} />
        <EqSplit x={140} y={480} size={60} parts={[[T`8 - 2 = 6`, w(2, 'take')], [T`\qquad 8 - 7 = 1`, w(2, 'take', 0, 30)]]} />
        <Eq x={140} y={600} size={60} start={w(3, 'sixteen')} tex={T`\text{new sum} = 8 + 8 - \text{old sum} = 16 - \text{old sum}`} />
        <Eq x={140} y={710} size={60} start={w(3, 'above')} tex={T`\text{sum} > 8 \;\to\; \text{sum} < 8`} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Card x={260} y={380} w={560} h={230} color={VIO} start={w(4, 'above')} />
        <Label x={540} y={450} start={w(4, 'above')} size={64} color={VIO} weight={900}>pairs above 8</Label>
        <Label x={960} y={440} start={w(4, 'back')} size={110} weight={900} color={C.ink}>⇄</Label>
        <Card x={1100} y={380} w={560} h={230} color={GRN} start={w(4, 'below')} />
        <Label x={1380} y={450} start={w(4, 'below')} size={64} color={GRN} weight={900}>pairs below 8</Label>
        <Label x={960} y={680} start={w(4, 'many')} size={64} color={C.ink} weight={900}>as many above as below</Label>
      </Win>
      <Win from={L[5]} to={L[6]}>
        <Eq x={140} y={380} size={64} start={w(5, 'seven')} tex={T`\textcolor{#7b61ff}{1 + 7 = 8}`} />
        <Eq x={140} y={490} size={64} start={w(5, 'six')} tex={T`\textcolor{#0cc281}{2 + 6 = 8}`} />
        <Eq x={140} y={600} size={64} start={w(5, 'five')} tex={T`\textcolor{#f59f0a}{3 + 5 = 8}`} />
      </Win>
      <Win from={L[6]} to={L[7]}>
        <EqSplit x={140} y={380} size={64} parts={[[T`21`, w(6, 'twenty-one')], [T`{}- 3`, w(6, 'three')], [T`{}= 18`, w(6, 'eighteen')]]} />
        <EqSplit x={140} y={500} size={64} lastColor={OK} parts={[[T`18 \div 2`, w(6, 'half')], [T`{}= 9`, w(6, 'nine')]]} />
      </Win>
      <Chime start={end6} />
      <Win from={L[7]} to={INF}>
        <Chip x={140} y={380} start={w(7, 'big')} color={VIO} soft size={56}>the longest side is big</Chip>
        <Chip x={140} y={500} start={w(7, 'long')} color={GRN} soft size={56}>the list gets long</Chip>
        <Chip x={140} y={640} start={w(7, 'long', 0, 24)} color={GRN} size={60}>use the flip trick</Chip>
      </Win>
    </>
  );
};

// ---------- common traps ----------
const GT = { x0: 300, y0: 240, pw: 64, ph: 64 };
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const g: [number, number][] = [[L[0], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], INF]];
  const glow: Record<number, [number, number]> = { 3: g[0], 4: g[1], 1: g[2], 0: g[3] };
  const real = (extra: Cell[] = []) => [...NINE.map(([a, b]) => GREENS(a, b, NOW)), ...extra];
  const row8: Cell[] = [1, 2, 3, 4, 5, 6, 7].map((a, k) => ({ a, b: 8, tl: [[w(2, 'adds') + k * 5, RED]] as [number, string][], txt: String(a) }));
  const lost: Cell[] = [[2, 7, 'seven'], [3, 6, 'six'], [4, 5, 'five']].map(([a, b, t]) => ({ a: Number(a), b: Number(b), tl: [[NOW, GRN], [w(5, String(t)), 'rgba(239,67,67,0.08)']] as [number, string][], txt: String(a), tc: '#fff', dashed: false }));
  const lostRed: Cell[] = [[2, 7, 'seven'], [3, 6, 'six'], [4, 5, 'five']].map(([a, b, t]) => GHOST(Number(a), Number(b), w(5, String(t))));
  void lost;
  const six = [[3, 7], [4, 7], [5, 7], [6, 7], [4, 6], [5, 6]];
  return (
    <>
      <Win from={g[0][0]} to={g[0][1]}><Card x={120} y={150} w={1680} h={530} start={g[0][0]} /></Win>
      <Win from={g[1][0]} to={g[1][1]}><Card x={120} y={150} w={1680} h={530} start={g[1][0]} /></Win>
      <Win from={g[2][0]} to={g[2][1]}><Card x={120} y={150} w={1680} h={530} start={g[2][0]} /></Win>
      <Win from={g[3][0]} to={g[3][1]}><Card x={120} y={150} w={1680} h={530} start={g[3][0]} /></Win>
      <ChoiceRow x={60} y={740} size={54} glow={glow} />
      {/* D: 12 */}
      <Win from={g[0][0]} to={g[0][1]}>
        <Label x={200} y={190} center={false} start={w(0, 'twelve')} size={130} color={RED} weight={900}>12</Label>
        <Chip x={200} y={400} start={w(0, 'five', 1)} color={RED} soft size={60}>5, 5, 8</Chip>
        <Chip x={640} y={400} start={w(0, 'six', 1)} color={RED} soft size={60}>6, 6, 8</Chip>
        <Chip x={1080} y={400} start={w(0, 'seven', 1)} color={RED} soft size={60}>7, 7, 8</Chip>
        <Strike x={190} y={448} w={250} start={w(1, 'different')} />
        <Strike x={630} y={448} w={250} start={w(1, 'different', 0, 6)} />
        <Strike x={1070} y={448} w={250} start={w(1, 'different', 0, 12)} />
        <Label x={200} y={540} center={false} start={w(1, 'different')} size={56} weight={800}>two sides the same: not allowed</Label>
      </Win>
      {/* E: 16 */}
      <Win from={g[1][0]} to={g[1][1]}>
        <Grid {...GT} y0={200} cols={7} rows={[8, 7, 6, 5, 4]} cells={real(row8)} rowLab={NOW} />
        <Label x={1050} y={190} center={false} start={w(2, 'sixteen')} size={130} color={RED} weight={900}>16</Label>
        <EqSplit x={1050} y={400} size={64} parts={[[T`9`, w(2, 'adds')], [T`{}+ 7`, w(2, 'seven')], [T`{}= 16`, w(2, 'seven', 1)]]} />
        <Label x={1050} y={500} center={false} start={w(2, 'eight')} size={52} weight={800}>middle side 8 too</Label>
      </Win>
      {/* B: 8 */}
      <Win from={g[2][0]} to={g[2][1]}>
        <Grid {...GT} cols={7} rows={[7, 6, 5]} cells={[...NINE.slice(0, 8).map(([a, b]) => GREENS(a, b, NOW)), { a: 4, b: 5, tl: [[NOW, GRN], [w(3, 'stopped'), LGREY]], txt: '4' }]} rowLab={NOW} />
        <Label x={1000} y={190} center={false} start={w(3, 'eight')} size={130} color={RED} weight={900}>8</Label>
        <EqSplit x={1000} y={380} size={64} parts={[[T`5`, w(3, 'after')], [T`{}+ 3`, w(3, 'six')]]} />
        <Label x={1000} y={490} center={false} start={w(3, 'missed')} size={56} weight={800}>missed 4, 5, 8</Label>
      </Win>
      {/* A: 6 */}
      <Win from={g[3][0]} to={g[3][1]}>
        <Grid {...GT} cols={7} rows={[7, 6, 5]} cells={[...six.map(([a, b]) => GREENS(a, b, NOW)), ...lostRed]} rowLab={NOW} />
        <Label x={1000} y={190} center={false} start={w(4, 'six')} size={130} color={RED} weight={900}>6</Label>
        <Label x={1000} y={380} center={false} start={w(4, 'ten')} size={56} weight={800}>{'short + middle ≥ 10'}</Label>
        <Label x={1000} y={470} center={false} start={w(5, 'enough')} size={56} weight={800} color={GRN}>{'9 is enough'}</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; s: [number, number, number]; size?: number }> = ({ x, y, w, s, size = 60 }) => {
  const f = useCurrentFrame();
  const rows: [string, React.ReactNode][] = [['Longest side', <b key="a" style={{ color: GRN }}>12</b>], ['Sides', <b key="b" style={{ color: VIO }}>all different</b>], ['How many?', <></>]];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 800, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {rows.map(([t, v], i) => (
        <div key={i} style={{ opacity: ease(f, s[i], 8), display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>{t} {v}</div>
      ))}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={80} y={170} w={1000} s={[wd(scene, 0, 'longest'), wd(scene, 0, 'different'), wd(scene, 1, 'how')]} />
    <Tri cx={1500} cy={470} s={0.62} base="12" fs={56} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard x={60} y={250} w={800} s={[0, 0, 0]} />
    <Tri cx={1130} cy={600} s={0.4} base="12" fs={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const G3 = { x0: 300, y0: 262, pw: 72, ph: 64 };
const R3 = [11, 10, 9, 8, 7, 6];
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 6);
  const span = (b: number, a0: number, a1: number, t0: number, t1: number): Cell[] =>
    Array.from({ length: a1 - a0 + 1 }, (_, k) => GREENS(a0 + k, b, Math.round(t0 + ((t1 - t0) * k) / Math.max(1, a1 - a0))));
  const cells: Cell[] = [
    ...span(11, 2, 10, w(1, 'two'), w(1, 'ten')),
    ...span(10, 3, 9, w(2, 'three'), w(2, 'nine')),
    ...span(9, 4, 8, w(3, 'nine'), w(3, 'five') - 4),
    ...span(8, 5, 7, w(3, 'eight'), w(3, 'three') - 4),
    ...span(7, 6, 6, w(3, 'seven'), w(3, 'seven')),
    GHOST(7, 6, w(4, 'seven')),
  ];
  const cnts: Cnt[] = [[11, '9', w(1, 'nine')], [10, '7', w(2, 'seven')], [9, '5', w(3, 'five')], [8, '3', w(3, 'three')], [7, '1', w(3, 'one')]].map(([b, t, a]) => ({ b: Number(b), txt: String(t), at: Number(a) }));
  return (
    <>
      <Win from={w(0, 'start')} to={INF}>
        <Grid {...G3} cols={11} rows={R3} cells={cells} cnts={cnts} rowLab={w(0, 'eleven')} heads={[{ from: w(0, 'eleven'), text: (a) => String(a), color: () => VIO }]} />
        <Label x={G3.x0 - 130} y={G3.y0 - 66} start={w(0, 'eleven')} size={48} color={VIO} weight={900}>short →</Label>
      </Win>
      <EqSplit x={1220} y={262} size={56} parts={[[T`${SH} + ${MD}`, w(0, 'add')], [T`\ge 13`, w(0, 'thirteen')]]} />
      <Chip x={1220} y={400} start={w(4, 'stop')} color={RED} size={60}>stop</Chip>
      <EqSplit x={1220} y={520} size={56} parts={[[T`9`, w(5, 'nine')], [T`{}+ 7`, w(5, 'seven')], [T`{}+ 5`, w(5, 'five')], [T`{}+ 3`, w(5, 'three')], [T`{}+ 1`, w(5, 'one')]]} />
      <Confetti x={1560} y={760} start={end} seed={25} />
      <Badge x={1560} y={760} value="25" start={w(6, 'twenty-five')} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  return (
    <>
      <Win from={0} to={L3 + 400}>
        <Tri cx={470} cy={450} s={0.55} fs={56} />
      </Win>
      <Chip x={900} y={200} start={w(0, 'fix')} end={L2} color={VIO} size={60}>fix the longest side</Chip>
      <Chip x={900} y={330} start={w(0, 'step')} end={L2} color={GRN} size={60}>step down the middle side</Chip>
      <Chip x={900} y={460} start={w(0, 'count')} end={L2} color={VIO} soft size={60}>count the short sides</Chip>
      <Chip x={900} y={230} start={w(1, 'closes')} end={L3 + 400} color={VIO} soft size={56}><Tex tex={T`${SH} + ${MD} > \text{longest}`} size={56} color={C.ink} /></Chip>
      <Chip x={900} y={380} start={w(1, 'different')} end={L3 + 400} color={GRN} size={56}>all three sides different</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Pick your own longest side and count again. Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-list': List1,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a triangle with base 8, two "?" sides, open at the top. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which Ones', <span key="u"><span style={{ color: RED }}>Close?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} viewBox="0 0 660 560" style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={20} y1={430} x2={262} y2={205} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        <line x1={650} y1={430} x2={372} y2={205} stroke={GRN} strokeWidth={16} strokeLinecap="round" />
        <line x1={20} y1={430} x2={650} y2={430} stroke="#333" strokeWidth={16} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 285, top: 440, width: 100, textAlign: 'center', fontSize: 84, fontWeight: 900 }}>8</div>
      <div style={{ position: 'absolute', left: 30, top: 215, width: 100, textAlign: 'center', fontSize: 84, fontWeight: 900, color: VIO }}>?</div>
      <div style={{ position: 'absolute', left: 500, top: 215, width: 100, textAlign: 'center', fontSize: 84, fontWeight: 900, color: GRN }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void Pill;
void RC;
