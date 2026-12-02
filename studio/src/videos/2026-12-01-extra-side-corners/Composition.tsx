import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-extra-side-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // inside angles
const OK = C.green;
const VIO = C.violet; // outside angles
const RED = C.red;
const AMB = C.amber;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const DEG = T`^\circ`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textAlign: center && w ? 'center' : 'left' }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; dimFrom?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, dimFrom = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - ease(f, dimFrom, 10) * (1 - dim));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------- geometry helpers ----------
type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Pie wedge at c from angle a0 to a1 (degrees, SVG orientation: increasing = clockwise on screen). */
const wedge = (c: Pt, a0: number, a1: number, r: number) => {
  const p = (a: number): Pt => [c[0] + r * Math.cos(rad(a)), c[1] + r * Math.sin(rad(a))];
  const s = p(a0), e = p(a1);
  return `M${c[0]} ${c[1]} L${s[0]} ${s[1]} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${e[0]} ${e[1]} Z`;
};

/** Polygon fragment (3 solid sides, dashed continuation) whose corners have interior angle `theta`, top side centred on the origin. */
const fragPts = (theta: number) => {
  const t = 180 - theta, L = 150, e = 0.6 * L;
  const P1: Pt = [-L / 2, 0], P2: Pt = [L / 2, 0];
  const P0: Pt = [P1[0] - L * Math.cos(rad(t)), P1[1] + L * Math.sin(rad(t))];
  const P3: Pt = [P2[0] + L * Math.cos(rad(t)), P2[1] + L * Math.sin(rad(t))];
  const Pm: Pt = [P0[0] - e * Math.cos(rad(2 * t)), P0[1] + e * Math.sin(rad(2 * t))];
  const P4: Pt = [P3[0] + e * Math.cos(rad(2 * t)), P3[1] + e * Math.sin(rad(2 * t))];
  return { t, L, P0, P1, P2, P3, Pm, P4 };
};
const FRAG_BOTTOM = 215; // y of the lowest dashed end (unscaled)

const Frag: React.FC<{ cx: number; cy: number; s: number; theta: number; arcR: number; ticks: number }> = ({ cx, cy, s, theta, arcR, ticks }) => {
  const { t, L, P0, P1, P2, P3, Pm, P4 } = fragPts(theta);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const tick = (a: Pt, b: Pt) => {
    const m = mid(a, b);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
    return <line key={`${a}`} x1={m[0] - 14 * Math.cos(ang)} y1={m[1] - 14 * Math.sin(ang)} x2={m[0] + 14 * Math.cos(ang)} y2={m[1] + 14 * Math.sin(ang)} stroke={AMB} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={ticks} />;
  };
  void L;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <path d={wedge(P1, 0, 180 - t, arcR)} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      <path d={wedge(P2, t, 180, arcR)} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      <polyline points={`${Pm} ${P0}`} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="14 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <polyline points={`${P3} ${P4}`} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="14 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <polyline points={`${P0} ${P1} ${P2} ${P3}`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {tick(P0, P1)}{tick(P1, P2)}{tick(P2, P3)}
    </g>
  );
};

/** The off-scale fragment pair: corner 126° ("n sides") and 133° (the bigger polygon). Labels are plain text, never below 48 px. */
const FragPair: React.FC<{
  cx: number; cy: number; s: number; lab?: number; leftName?: string; rightName?: string; qLeft?: number; qRight?: number; rightQ?: string;
  growAt?: number; tickAt?: number; hlRight?: number; fade?: number;
}> = ({ cx, cy, s, lab = 52, leftName = 'n sides', rightName = 'n + 1 sides', qLeft = INF, qRight = INF, rightQ = '? + 4°', growAt = INF, tickAt = INF, hlRight = INF, fade = 1 }) => {
  const f = useCurrentFrame();
  const dx = 380 * s;
  const arcL = 38;
  const arcR = 38 + 14 * ease(f, growAt, 18);
  const tk = ease(f, tickAt, 12);
  const ly = cy + FRAG_BOTTOM * s + 20;
  const hl = ease(f, hlRight, 12);
  const cl: Pt = [cx - dx, cy - lab * 1.2 - 14];
  const cr: Pt = [cx + dx, cy - lab * 1.2 - 14];
  const qpop = (st: number) => ({ opacity: ease(f, st, 6), transform: `translateX(-50%) scale(${pop(f, st)})` });
  return (
    <div style={{ opacity: fade }}>
      <Svg>
        <Frag cx={cx - dx} cy={cy} s={s} theta={126} arcR={arcL} ticks={tk} />
        <Frag cx={cx + dx} cy={cy} s={s} theta={133} arcR={arcR} ticks={tk} />
      </Svg>
      <div style={{ position: 'absolute', left: cx - dx, top: ly, transform: 'translateX(-50%)', fontSize: lab, fontWeight: 800, whiteSpace: 'nowrap' }}>{leftName}</div>
      <div style={{ position: 'absolute', left: cx + dx, top: ly, transform: `translateX(-50%) scale(${1 + 0.12 * hl})`, fontSize: lab, fontWeight: 800, whiteSpace: 'nowrap', color: hl > 0.02 ? GRN : C.ink }}>{rightName}</div>
      {f >= qLeft && <div style={{ position: 'absolute', left: cl[0], top: cl[1], fontSize: lab, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', ...qpop(qLeft) }}>?</div>}
      {f >= qRight && <div style={{ position: 'absolute', left: cr[0], top: cr[1], fontSize: lab, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', ...qpop(qRight) }}>{rightQ}</div>}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const NN = <i style={{ fontStyle: 'italic', fontWeight: 900 }}>n</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Each interior angle of a {mk(m1, <>regular polygon with {NN} sides</>)} is {mk(m3, '4° smaller')} than each interior angle of a regular polygon with {mk(m2, <>{NN} + 1 sides</>)}. What is {NN}?
    </div>
  );
};
const CHOICES = ['6', '8', '9', '10', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <FragPair cx={960} cy={250} s={1.25} lab={64} growAt={wf(scene, 0, 'widens')} qLeft={0} qRight={wf(scene, 0, 'four')} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['six', 'eight', 'nine', 'ten', 'twelve'].map((w) => wf(scene, 3, w));
  return (
    <>
      <FragPair cx={lerp(960, 1450, k)} cy={lerp(250, 215, k)} s={lerp(1.25, 0.62, k)} lab={lerp(64, 48, k)} qLeft={0} qRight={0} />
      <QCard y={170} w={1000} sz={52} m1={wf(scene, 1, 'regular')} m2={wf(scene, 1, 'plus')} m3={wf(scene, 2, 'four')} />
      <ChoiceRow x={120} y={640} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const q = wf(scene, 1, 'four');
  return (
    <>
      <Label x={100} y={165} center={false} size={60} weight={900} color={GRN} start={0}>What we know</Label>
      <Chip x={100} y={260} start={wf(scene, 0, 'regular')} color={GRN} soft size={50}>Regular: all sides equal, all interior angles equal</Chip>
      <Chip x={100} y={375} start={wf(scene, 1, 'one extra')} color={VIO} soft size={50}>one more side → each corner 4° wider</Chip>
      <Chip x={100} y={490} start={wf(scene, 1, 'we want')} color={RED} soft size={50}>find <i>n</i> (the smaller one)</Chip>
      <FragPair cx={1450} cy={625} s={0.62} lab={52} qLeft={0} qRight={q} tickAt={wf(scene, 0, 'every side')} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={165} />
    <ChoiceRow x={60} y={450} size={54} />
    <FragPair cx={640} cy={615} s={0.55} lab={48} qLeft={0} qRight={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarCard: React.FC<{ a: number; b: number; c: number; wd?: number }> = ({ a, b, c, wd = 1800 }) => {
  const f = useCurrentFrame();
  const sh = (st: number): React.CSSProperties => ({ opacity: ease(f, st, 10), transform: `translateY(${(1 - ease(f, st, 12)) * 14}px)` });
  return (
    <div style={{ position: 'absolute', left: 60, top: 160, width: wd, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35 }}>
      <div style={sh(a)}>The second regular polygon has {NN} + 2 sides.</div>
      <div style={sh(b)}>Each interior angle of the first is 2° smaller.</div>
      <div style={sh(c)}>What is {NN}?</div>
    </div>
  );
};

// ---------- sol1-turns ----------
const PC: Pt = [620, 470];
const PR = 250;
const pv = (k: number): Pt => [PC[0] + PR * Math.cos(rad(-90 + 72 * k)), PC[1] + PR * Math.sin(rad(-90 + 72 * k))];
const hd = (k: number) => 36 + 72 * k; // heading of edge k (vertex k to k + 1)

const Turns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  // schedule
  const w0 = wf(scene, 1, 'walking');
  const a0 = wf(scene, 1, 'corner');
  const arcT = [wf(scene, 1, 'turns'), 0, 0, 0, 0];
  const edgeS: number[] = [w0, 0, 0, 0, 0];
  const edgeE: number[] = [a0, 0, 0, 0, 0];
  for (let j = 1; j <= 4; j++) {
    edgeS[j] = L3 + 6 + (j - 1) * 32;
    edgeE[j] = edgeS[j] + 22;
    arcT[j] = edgeE[j];
  }
  const slideAt = wf(scene, 2, 'all');
  const slide = ease(f, slideAt, 42);
  const CC: Pt = [1420, 330];
  // bug state
  let bx = pv(0)[0], by = pv(0)[1], bh = hd(0);
  for (let k = 0; k <= 4; k++) {
    const A = pv(k), B = pv((k + 1) % 5);
    if (f >= edgeS[k]) {
      const u = Math.min(1, Math.max(0, (f - edgeS[k]) / (edgeE[k] - edgeS[k])));
      bx = lerp(A[0], B[0], u); by = lerp(A[1], B[1], u); bh = hd(k);
      const tu = Math.min(1, Math.max(0, (f - edgeE[k]) / 10));
      if (f >= edgeE[k]) bh = hd(k) + 72 * tu;
    }
  }
  const bugOn = ease(f, wf(scene, 1, 'bug'), 8) * (1 - slide);
  const V = (k: number) => pv(k % 5);
  const sectors = [0, 1, 2, 3, 4].map((k) => {
    const v = V(k + 1);
    const on = f >= arcT[k];
    const g = ease(f, arcT[k], 10);
    const x = lerp(v[0], CC[0], slide), y = lerp(v[1], CC[1], slide), sc = lerp(1, 1.7, slide);
    return (
      <g key={k} opacity={on ? g : 0}>
        <g opacity={1 - slide}>
          <line x1={v[0]} y1={v[1]} x2={v[0] + 150 * Math.cos(rad(hd(k)))} y2={v[1] + 150 * Math.sin(rad(hd(k)))} stroke={VIO} strokeWidth={5} strokeDasharray="12 12" />
        </g>
        <g transform={`translate(${x} ${y}) scale(${sc})`}>
          <path d={wedge([0, 0], hd(k), hd(k) + 72, 76)} fill="rgba(123,97,255,0.30)" stroke={VIO} strokeWidth={4} />
        </g>
      </g>
    );
  });
  const outlineOn = ease(f, 0, 10);
  const poly = [0, 1, 2, 3, 4].map((k) => pv(k).join(',')).join(' ');
  return (
    <>
      <Svg>
        <polygon points={poly} fill="rgba(12,194,129,0.08)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" opacity={outlineOn} />
        {sectors}
        <g opacity={bugOn} transform={`translate(${bx} ${by}) rotate(${bh})`}>
          <circle r={19} fill={AMB} stroke="#fff" strokeWidth={4} />
          <polygon points="34,0 14,-12 14,12" fill={AMB} />
        </g>
        {f >= 0 && f < L2 && (
          <g opacity={ease(f, wf(scene, 0, 'outside'), 10) * (1 - ease(f, L2 - 8, 8))}>
            <path d="M1040 270 Q 960 270 905 345" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
            <polygon points="905,345 931,332 922,312" fill={VIO} transform="rotate(8 905 345)" />
          </g>
        )}
      </Svg>
      <Label x={1060} y={215} center={false} size={64} weight={900} color={VIO} start={wf(scene, 0, 'outside')} end={L2}>outside</Label>
      <Label x={1010} y={215} center={false} size={56} weight={900} color={VIO} start={wf(scene, 1, 'outside')} end={L3}>turn = outside angle</Label>
      <EqSplit x={1420} y={480} center parts={[[T`\text{all turns} = ${vc('360' + DEG)}`, wf(scene, 2, 'sixty')]]} size={64} />
      <EqSplit x={940} y={620} parts={[[T`\text{each outside angle} = \dfrac{${vc('360' + DEG)}}{${vc('n')}}`, wf(scene, 3, 'three')]]} size={64} end={INF} />
    </>
  );
};

// ---------- sol1-flip ----------
const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V: Pt = [560, 440];
  const len = 330;
  const grow = ease(f, wf(scene, 1, 'grows'), 36);
  const t = lerp(54, 50, grow);
  const P0: Pt = [V[0] - len, V[1]];
  const ext: Pt = [V[0] + len, V[1]];
  const P2: Pt = [V[0] + len * Math.cos(rad(t)), V[1] + len * Math.sin(rad(t))];
  const insideBis = rad((t + 180) / 2), outBis = rad(t / 2);
  const line = ease(f, wf(scene, 0, 'straight'), 10);
  return (
    <>
      <Svg>
        <path d={wedge(V, t, 180, 150)} fill="rgba(12,194,129,0.30)" stroke={GRN} strokeWidth={5} opacity={ease(f, wf(scene, 0, 'inside'), 10)} />
        <path d={wedge(V, 0, t, 190)} fill="rgba(123,97,255,0.30)" stroke={VIO} strokeWidth={5} opacity={ease(f, wf(scene, 0, 'outside'), 10)} />
        <line x1={V[0]} y1={V[1]} x2={ext[0]} y2={ext[1]} stroke={C.muted} strokeWidth={7} strokeDasharray="14 14" />
        <line x1={P0[0]} y1={P0[1]} x2={V[0]} y2={V[1]} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={V[0]} y1={V[1]} x2={P2[0]} y2={P2[1]} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={P0[0]} y1={V[1] - 36} x2={ext[0]} y2={V[1] - 36} stroke={AMB} strokeWidth={8} strokeLinecap="round" opacity={line} />
      </Svg>
      <Label x={455} y={500} center={false} size={50} weight={900} color={GRN} start={wf(scene, 0, 'inside')}>inside</Label>
      <Label x={770} y={535} center={false} size={50} weight={900} color={VIO} start={wf(scene, 0, 'outside')}>outside</Label>
      <EqSplit x={1010} y={250} parts={[[T`${gc('\\text{inside}')} + ${vc('\\text{outside}')} =`, wf(scene, 0, 'make')], [T`180${DEG}`, wf(scene, 0, 'one')]]} lastColor={C.ink} />
      <Label x={V[0] - 330} y={V[1] + 110} center={false} size={52} weight={900} color={GRN} start={wf(scene, 1, 'four')} end={INF}>+4°</Label>
      <Label x={V[0] + 370} y={V[1] + 230} center={false} size={52} weight={900} color={VIO} start={wf(scene, 1, 'four', 0, 0, 1)} end={INF}>−4°</Label>
      <EqSplit x={1010} y={420} size={56} parts={[[T`${gc('\\text{inside} +4' + DEG)} \;\Leftrightarrow\; ${vc('\\text{outside} -4' + DEG)}`, wf(scene, 1, 'shrinks', 0, 4)]]} />
    </>
  );
};

// ---------- sol1-table ----------
const TY = (k: number) => (k === 0 ? 225 : 405 + (k - 1) * 88);
const SIDES = [6, 8, 9, 10, 12];
const OUTV = [60, 45, 40, 36, 30];
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const sideF = [wf(scene, 0, 'six'), wf(scene, 1, 'eight'), wf(scene, 1, 'nine'), wf(scene, 1, 'ten'), wf(scene, 1, 'twelve')];
  const valF = [wf(scene, 0, 'sixty'), wf(scene, 1, 'forty-five'), wf(scene, 1, 'forty'), wf(scene, 1, 'thirty-six'), wf(scene, 1, 'thirty')];
  const end = lineEnd(scene, 6);
  const brk = (k0: number, k1: number, color: string, start: number, endF: number) => (
    <Win from={start} to={endF}>
      <Svg>
        <path d={`M690 ${TY(k0) + 40} H722 V ${TY(k1) + 40} H690`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Win>
  );
  const polyPath = (n: number, cx: number, cy: number, r: number) =>
    Array.from({ length: n }, (_, k) => `${cx + r * Math.cos(rad(-90 + (360 / n) * k))},${cy + r * Math.sin(rad(-90 + (360 / n) * k))}`).join(' ');
  const p9 = ease(f, wf(scene, 7, 'nine'), 14), p10 = ease(f, wf(scene, 7, 'ten'), 14);
  return (
    <>
      <Label x={140} y={150} center={false} size={50} weight={900} color={C.muted} start={wf(scene, 0, 'table')}>sides</Label>
      <Label x={300} y={150} center={false} size={50} weight={900} color={VIO} start={wf(scene, 0, 'table')}>outside angle</Label>
      {SIDES.map((n, k) => (
        <EqSplit key={n} x={140} y={TY(k)} size={60} parts={[[`${n}`, sideF[k]]]} />
      ))}
      <EqSplit x={300} y={TY(0) - 20} size={60} parts={[[T`\dfrac{360}{6}`, wf(scene, 0, 'three')], [T`= 60${DEG}`, valF[0]]]} lastColor={VIO} />
      {OUTV.slice(1).map((v, k) => (
        <EqSplit key={v} x={300} y={TY(k + 1)} size={60} parts={[[T`${v}${DEG}`, valF[k + 1]]]} color={VIO} />
      ))}
      {/* L3 note */}
      <EqSplit x={800} y={235} size={56} parts={[[W('neighbors'), wf(scene, 2, 'neighbor')], [T`n,\; n+1`, wf(scene, 2, 'neighbor', 0, 8)]]} end={L6} />
      <EqSplit x={800} y={320} size={56} parts={[[T`\rightarrow`, wf(scene, 2, 'outside')], [W('outside angles'), wf(scene, 2, 'outside')], [T`4${DEG}`, wf(scene, 2, 'four')], [W('apart'), wf(scene, 2, 'apart')]]} end={L4} />
      {/* L4 near miss */}
      {brk(1, 2, RED, wf(scene, 3, 'eight'), L5)}
      <EqSplit x={800} y={445} size={60} parts={[[T`45${DEG} - 40${DEG} =`, wf(scene, 3, 'minus')], [T`${rc('5' + DEG)}`, wf(scene, 3, 'five')], [T`${rc('\\neq 4' + DEG)}`, wf(scene, 3, 'close')]]} end={L5} />
      {/* L5 match */}
      {brk(2, 3, OK, wf(scene, 4, 'forty'), L7)}
      <EqSplit x={800} y={530} size={60} parts={[[T`40${DEG} - 36${DEG} =`, wf(scene, 4, 'minus')], [T`${gc('4' + DEG)}`, wf(scene, 4, 'four')]]} end={L7} />
      {/* L6 and L7 */}
      <EqSplit x={800} y={170} size={72} parts={[[T`\text{smaller polygon: } n = \ldots`, wf(scene, 5, 'smaller')]]} end={L7} />
      <EqSplit x={800} y={150} size={120} parts={[[T`n = ${OKC('9')}`, L7]]} />
      <Win from={wf(scene, 7, 'check')}>
        <Svg>
          <polygon points={polyPath(9, 1250, 560, 105)} fill="rgba(12,194,129,0.14)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={p9} />
          <polygon points={polyPath(10, 1650, 560, 105)} fill="rgba(12,194,129,0.14)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={p10} />
        </Svg>
      </Win>
      <Label x={1250} y={530} size={56} weight={900} color={GRN} start={wf(scene, 7, 'one hundred forty')}>{'140°'}</Label>
      <Label x={1650} y={530} size={56} weight={900} color={GRN} start={wf(scene, 7, 'one hundred forty-four')}>{'144°'}</Label>
      <EqSplit x={1450} y={680} center size={56} parts={[[T`180${DEG} - 40${DEG} =`, wf(scene, 7, 'interior')], [T`140${DEG}`, wf(scene, 7, 'one hundred forty')]]} />
      <EqSplit x={1450} y={762} center size={56} parts={[[T`180${DEG} - 36${DEG} =`, wf(scene, 7, 'gives', 0, 0, 1)], [T`144${DEG}`, wf(scene, 7, 'one hundred forty-four')]]} />
      <Label x={1250} y={400} size={48} weight={800} color={C.muted} start={wf(scene, 7, 'nine')}>9 sides</Label>
      <Label x={1650} y={400} size={48} weight={800} color={C.muted} start={wf(scene, 7, 'ten')}>10 sides</Label>
      <ChoiceRow x={140} y={765} size={52} greenAt={L7} />
      <Confetti x={1000} y={300} start={L7 + 2} seed={4} />
      <Chime start={end} />
    </>
  );
};
const OKC = (s: string) => T`\textcolor{#21c45d}{${s}}`;

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L8 = at(scene, 7);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const BOT = T`\textcolor{#f59f0a}{n(n+1)}`;
  return (
    <>
      <Label x={100} y={160} center={false} size={64} weight={900} color={GRN} start={0}>No choices? Write one equation.</Label>
      <Win from={0} to={L8}>
        {/* L2 */}
        <EqSplit x={100} y={250} size={60} parts={[
          [T`${vc('\\dfrac{360}{n}')}`, w(1, 'three')], [T`-`, w(1, 'minus')], [T`${vc('\\dfrac{360}{n+1}')}`, w(1, 'three', 0, 0, 1)], [T`= 4`, w(1, 'four')]]} />
        {/* L3 */}
        <EqSplit x={100} y={420} size={58} parts={[
          [T`\dfrac{360(n+1)}{${BOT}}`, w(2, 'bottom')], [T`-`, w(2, 'bottom', 0, 12)], [T`\dfrac{360n}{${BOT}}`, w(2, 'bottom', 0, 20)], [T`= 4`, w(2, 'bottom', 0, 28)]]} />
        {/* L4 */}
        <EqSplit x={100} y={620} size={60} parts={[
          [T`360(n+1) \;-`, w(3, 'three')], [T`360n`, w(3, 'minus')], [T`= 360`, w(3, 'leaves')]]} lastColor={GRN} />
        {/* L5 */}
        <EqSplit x={1100} y={235} size={60} parts={[[T`\dfrac{360}{n(n+1)} = 4`, w(4, 'three')]]} />
        {/* L6 */}
        <EqSplit x={1100} y={420} size={60} parts={[[T`360 \div 4 = 90`, w(5, 'divided')]]} />
        <EqSplit x={1100} y={510} size={60} parts={[[T`n(n+1) = 90`, w(5, 'so', 0, 4)]]} />
        {/* L7 */}
        <EqSplit x={1100} y={610} size={60} parts={[[T`9 \times 10 = 90`, w(6, 'nine')]]} />
        <EqSplit x={1100} y={700} size={90} parts={[[T`n = ${OKC('9')}`, w(6, 'so')]]} />
      </Win>
      <Label x={960} y={380} size={72} weight={900} color={VIO} start={L8 + 4} w={1500}>When to use it</Label>
      <Chip x={960} y={500} center start={wf(scene, 7, 'when', 0, 0, 1)} color={VIO} soft size={56}>no choices</Chip>
      <Chip x={960} y={620} center start={wf(scene, 7, 'too')} color={GRN} soft size={56}>too many sides to list</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L6 = L(5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // bars
  const gaps = [8.57, 5, 4, 3.27, 2.31];
  const bx = (k: number) => 460 + k * 230;
  const bars = gaps.map((g, k) => {
    const st = w(5, 'more') + k * 8;
    const hgt = g * 42 * ease(f, st, 18);
    const good = k === 2;
    return (
      <g key={k} opacity={ease(f, st, 6)}>
        <rect x={bx(k)} y={760 - hgt} width={150} height={hgt} rx={12} fill={good ? OK : VIO} opacity={good ? 1 : 0.55} />
      </g>
    );
  });
  return (
    <>
      {/* D */}
      <Win from={L(0)} to={L6} dim={0.45} dimFrom={L(2)}>
        <Card x={60} y={165} w={900} h={640} start={0} color={RED} />
        <Label x={100} y={185} center={false} size={64} weight={900} color={RED} start={0}>D · 10</Label>
        <Label x={100} y={275} center={false} size={50} weight={800} start={w(0, 'bigger', 0, -6)} w={820}><span>the bigger polygon: <i>n</i> + 1 = 10</span></Label>
        <Label x={100} y={400} center={false} size={50} weight={800} color={RED} start={w(0, 'which')} w={820}><span>but <i>n</i> is the smaller one</span></Label>
        <EqSplit x={100} y={510} size={56} parts={[[T`10 \text{ sides: } 36${DEG}`, w(1, 'ten')]]} />
        <EqSplit x={100} y={590} size={56} parts={[[T`11 \text{ sides: } \dfrac{360}{11} \approx 33${DEG}`, w(1, 'eleven')]]} />
        <EqSplit x={100} y={715} size={56} parts={[[T`\text{gap} \approx ${rc('3' + DEG)}`, w(1, 'gap')]]} />
      </Win>
      {/* B */}
      <Win from={L(2)} to={L6} dim={0.45} dimFrom={L(3)}>
        <Card x={1000} y={165} w={860} h={190} start={0} color={RED} />
        <Label x={1040} y={178} center={false} size={56} weight={900} color={RED} start={0}>B · 8</Label>
        <EqSplit x={1040} y={260} size={56} parts={[[T`45${DEG} - 40${DEG} =`, w(2, 'and')], [T`5${DEG}`, w(2, 'five')], [T`${rc('\\neq 4' + DEG)}`, w(2, 'four')]]} />
      </Win>
      {/* A */}
      <Win from={L(3)} to={L6} dim={0.45} dimFrom={L(4)}>
        <Card x={1000} y={385} w={860} h={190} start={0} color={RED} />
        <Label x={1040} y={398} center={false} size={56} weight={900} color={RED} start={0}>A · 6</Label>
        <EqSplit x={1040} y={480} size={52} parts={[[W('6 and 7 sides:'), w(3, 'six', 0, 0, 1)], [T`\text{gap} > 8${DEG}`, w(3, 'more')]]} />
      </Win>
      {/* E */}
      <Win from={L(4)} to={L6}>
        <Card x={1000} y={605} w={860} h={190} start={0} color={RED} />
        <Label x={1040} y={618} center={false} size={56} weight={900} color={RED} start={0}>E · 12</Label>
        <EqSplit x={1040} y={700} size={52} parts={[[W('12 and 13 sides:'), w(4, 'twelve', 0, 0, 1)], [T`\text{gap} \approx 2${DEG}`, w(4, 'two')]]} />
      </Win>
      {/* L6 chart */}
      <Win from={L6}>
        <Label x={960} y={170} size={58} weight={900} start={L6 + 4} w={1500}>more sides → smaller gap → only one <i>n</i></Label>
        <Svg>
          <line x1={420} y1={762} x2={1700} y2={762} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          {bars}
        </Svg>
        {CHOICES.map((c, k) => (
          <Label key={k} x={bx(k) + 75} y={778} size={48} weight={800} color={C.muted} start={w(5, 'more') + k * 8}>{`n = ${c}`}</Label>
        ))}
        <Label x={bx(2) + 75} y={760 - 4 * 42 - 70} size={56} weight={900} color={OK} start={w(5, 'four')}>4°</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarCard a={wf(scene, 0, 'two')} b={wf(scene, 1, 'two')} c={wf(scene, 1, 'what')} />
    <FragPair cx={960} cy={500} s={0.9} lab={52} rightName="n + 2 sides" qLeft={wf(scene, 1, 'two')} qRight={wf(scene, 1, 'two')} rightQ="? + 2°" hlRight={wf(scene, 0, 'plus')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard a={0} b={0} c={0} wd={1240} />
    <FragPair cx={640} cy={520} s={0.8} lab={50} rightName="n + 2 sides" qLeft={0} qRight={0} rightQ="? + 2°" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <EqSplit x={100} y={170} size={60} parts={[[T`${vc('\\dfrac{360}{n}')}`, w(0, 'three')], [T`-`, w(0, 'minus')], [T`${vc('\\dfrac{360}{n+2}')}`, w(0, 'three', 0, 0, 1)], [T`= 2`, w(0, 'equals')]]} />
      <Chip x={100} y={325} start={w(1, 'bottom')} color={AMB} soft size={50}><Tex tex={T`\text{bottom: } n(n+2)`} size={50} color={AMB} /></Chip>
      <EqSplit x={100} y={430} size={60} parts={[[T`360(n+2) - 360n`, w(1, 'three')], [T`= 360 \times 2`, w(1, 'left')]]} />
      <EqSplit x={100} y={520} size={60} parts={[[T`360 \times 2 =`, w(1, 'left', 0, 4)], [T`720`, w(1, 'seven')]]} />
      <EqSplit x={100} y={620} size={60} parts={[[T`n(n+2) =`, w(2, 'so')], [T`720 \div 2`, w(2, 'seven')]]} />
      <EqSplit x={100} y={710} size={60} parts={[[T`720 \div 2 =`, w(2, 'over', 0, 20)], [T`360`, w(2, 'three')]]} />
      <EqSplit x={1100} y={150} size={60} parts={[[T`\dfrac{720}{n(n+2)} = 2`, w(1, 'seven')]]} end={at(scene, 3)} />
      <EqSplit x={1100} y={170} size={72} parts={[[T`? \times (? + 2) = 360`, w(3, 'find')]]} />
      <Win from={at(scene, 4)} to={at(scene, 5)}><EqSplit x={1100} y={280} size={60} parts={[[T`19 \times 19 = 361`, w(4, 'nineteen')]]} /></Win>
      <EqSplit x={1100} y={300} size={120} parts={[[T`n = ${OKC('18')}`, at(scene, 5)]]} />
      <Confetti x={1550} y={300} start={end} seed={9} />
      <Win from={at(scene, 6)}>
        <EqSplit x={1100} y={470} size={60} parts={[[T`18 \times 20 = 360`, w(6, 'eighteen')]]} />
        <EqSplit x={1100} y={570} size={60} parts={[[T`\dfrac{360}{18} = ${vc('20' + DEG)}`, w(6, 'twenty', 0, 0, 1)]]} />
        <EqSplit x={1500} y={570} size={60} parts={[[T`\dfrac{360}{20} = ${vc('18' + DEG)}`, w(6, 'eighteen', 0, 0, 1)]]} />
      </Win>
      <Chip x={1400} y={730} center start={w(6, 'two', 0, 0, 0)} color={OK} size={56}>2° apart</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={wf(scene, 0, 'flip')} to={L2}>
        <Card x={260} y={250} w={1400} h={340} start={0} color={VIO} />
        <Label x={960} y={290} size={64} weight={900} color={VIO} start={0}>Flip to the outside</Label>
      </Win>
      <EqSplit x={960} y={420} center size={64} parts={[[T`\text{each outside angle} = \dfrac{360${DEG}}{n}`, wf(scene, 0, 'three')]]} end={L2} />
      <Win from={L2} to={L3 + 400}>
        <Card x={160} y={250} w={1600} h={360} start={0} color={GRN} />
        <Label x={960} y={290} size={64} weight={900} color={GRN} start={0}>Subtract as one fraction</Label>
        <Label x={960} y={410} size={60} weight={800} start={wf(scene, 1, 'find')} w={1450}>→ side counts that multiply to the number</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Draw some polygons. Keep turning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-turns': Turns,
  'sol1-flip': Flip,
  'sol1-table': Table,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale fragment pair with "?" corner labels. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Corners', <span key="u" style={{ color: RED }}>Widen?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <FragPair cx={325} cy={220} s={0.56} lab={64} leftName="" rightName="" qLeft={-30} qRight={-30} rightQ="? + 4°" />
    </div>
  </ThumbFrame>
);

export type { Scene };
