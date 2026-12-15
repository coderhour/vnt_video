import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-pyramid-midpoint-plane';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const HID = '#9aa3b5';
const GT = 'rgba(12, 194, 129, 0.30)';
const VT = 'rgba(123, 97, 255, 0.28)';
const AT = 'rgba(245, 159, 10, 0.32)';
const RT = 'rgba(239, 67, 67, 0.30)';
const DAMB = '#c27803';

type Words = Record<string, [string, number][]>;
/** Word list of line i (hyphenated words split, both parts share the frame). */
const wsOf = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((x) => [x, f] as [string, number]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = wsOf(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = wsOf(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = wsOf(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const L = (s: Scene, i: number) => s.lines[i].from;

// ---------- geometry ----------
type Pt = [number, number];
/** Projected 3D figure (verify.py), px on the 1920x1080 frame. */
const PTS: Record<string, Pt> = {
  A: [616, 605], B: [987, 524], C: [1184, 675], D: [813, 756], V: [900, 295],
  M: [801, 565], N: [1085, 600], K: [758, 450], T: [1042, 485], Q: [878, 410], X: [517, 529], Y: [1369, 635],
  K2: [687, 527], T2: [1113, 580], Q2: [857, 525],
};
type G = { s: number; x: number; y: number };
const ID: G = { s: 1, x: 900, y: 520 }; // identity: screen-space points (flat panels)
const GC: G = { s: 1.1, x: 960, y: 520 };
const GL: G = { s: 0.85, x: 390, y: 500 }; // figure left of the question card
const GP: G = { s: 0.5, x: 1160, y: 650 }; // small figure on the pause cards
const GS: G = { s: 1, x: 540, y: 520 }; // solution figure, rows on the right
const GM: G = { s: 0.62, x: 340, y: 400 }; // shrunk
const GTH: G = { s: 0.3, x: 1650, y: 290 }; // thumbnail top right
const lerpG = (a: G, b: G, t: number): G => ({ s: a.s + (b.s - a.s) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const fp = (p: string | Pt): Pt => (typeof p === 'string' ? PTS[p] : p);
const sp = (p: string | Pt, g: G): Pt => {
  const q = fp(p);
  return [(q[0] - 900) * g.s + g.x, (q[1] - 520) * g.s + g.y];
};
const mid = (a: string | Pt, b: string | Pt, t = 0.5): Pt => {
  const p = fp(a), q = fp(b);
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
};
const sh = (p: string | Pt, d: Pt): Pt => [fp(p)[0] + d[0], fp(p)[1] + d[1]];
const RX = 1170; // right-hand rows

// ---------- SVG primitives ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const fd = (f: number, s: number, d: number) => (d > 0 ? ease(f, s, d) : 1);

const Seg: React.FC<{ a: string | Pt; b: string | Pt; g: G; color?: string; w?: number; dash?: string; start?: number; end?: number; dur?: number; pr?: (f: number) => number; op?: number }> = ({
  a, b, g, color = INK, w = 6, dash, start = 0, end = INF, dur = 0, pr, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = pr ? pr(f) : dur > 0 ? ease(f, start, dur) : 1;
  const [x1, y1] = sp(a, g);
  const [x2, y2] = sp(b, g);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

const Poly: React.FC<{ pts: (string | Pt)[]; g: G; fill?: string; stroke?: string; w?: number; dash?: string; start?: number; end?: number; fade?: number; op?: number }> = ({
  pts, g, fill = 'none', stroke = 'none', w = 5, dash, start = 0, end = INF, fade = 0, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => sp(p, g).join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={op * fd(f, start, fade) * (1 - ease(f, end - 7, 7))} />;
};

const Dot: React.FC<{ p: string | Pt; g: G; color: string; r?: number; start?: number; end?: number; pulse?: number }> = ({ p, g, color, r = 13, start = 0, end = INF, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = sp(p, g);
  const k = Math.min(1, pop(f, start));
  const q = pulse < INF ? ease(f, pulse, 26) : 1;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      {pulse < INF && f >= pulse && q < 1 && <circle cx={x} cy={y} r={r + q * 36} fill="none" stroke={color} strokeWidth={5} opacity={1 - q} />}
      <circle cx={x} cy={y} r={r * k} fill={color} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

/** HTML label at a figure point (always full size, 48 px). */
const Lb: React.FC<{ p: string | Pt; g: G; dx?: number; dy?: number; start?: number; end?: number; size?: number; color?: string; bg?: string; fill?: string; children: React.ReactNode }> = ({
  p, g, dx = 0, dy = 0, start = 0, end = INF, size = 48, color = INK, bg, fill, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = sp(p, g);
  const k = fill ? Math.min(1.08, pop(f, start)) : 1;
  return (
    <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: `translate(-50%, -50%) scale(${k})`, whiteSpace: 'nowrap', lineHeight: 1, fontSize: size, fontWeight: 900, color: fill ? '#fff' : color,
      padding: bg || fill ? '6px 16px' : 0, background: fill ?? (bg ? 'rgba(255,255,255,0.9)' : 'transparent'), borderRadius: 16,
      opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const LOFF: Record<string, Pt> = { A: [-44, 6], B: [30, -34], C: [46, 6], D: [0, 44], V: [0, -46], M: [-6, 42], N: [8, 44], K: [-46, -6], T: [46, -14], Q: [42, 22], X: [-44, -2], Y: [46, -2] };
const LCOL: Record<string, string> = { M: DAMB, N: DAMB, K: DAMB, T: DAMB, Q: '#12994a' };
const VLabel: React.FC<{ n: string; g: G; start?: number; end?: number; bg?: boolean }> = ({ n, g, start = 0, end = INF, bg }) => (
  <Lb p={n} g={g} dx={LOFF[n][0]} dy={LOFF[n][1]} start={start} end={end} color={LCOL[n] ?? INK} bg={bg ? 'w' : undefined}>{n}</Lb>
);

/** The pyramid (D in front): hidden edges dashed. */
const Pyr: React.FC<{ g: G; op?: number; w?: number }> = ({ g, op = 1, w = 6 }) => (
  <g opacity={op}>
    <Poly pts={['A', 'B', 'C', 'D']} g={g} fill="rgba(51,51,51,0.05)" />
    <Seg a="A" b="B" g={g} color={HID} w={w - 1} dash="11 9" />
    <Seg a="B" b="C" g={g} color={HID} w={w - 1} dash="11 9" />
    <Seg a="B" b="V" g={g} color={HID} w={w - 1} dash="11 9" />
    <Seg a="A" b="D" g={g} w={w} />
    <Seg a="D" b="C" g={g} w={w} />
    <Seg a="V" b="A" g={g} w={w} />
    <Seg a="V" b="C" g={g} w={w} />
    <Seg a="V" b="D" g={g} w={w} />
  </g>
);

/** The three midpoints with the faint triangle MNK. */
const Cut3: React.FC<{ g: G; pulse?: number; k?: string; start?: number }> = ({ g, pulse = INF, k = 'K', start = 0 }) => (
  <>
    <Poly pts={['M', 'N', k]} g={g} fill={AT} stroke={AMB} w={4} start={start} fade={start > 0 ? 10 : 0} />
    <Dot p="M" g={g} color={AMB} pulse={pulse} />
    <Dot p="N" g={g} color={AMB} pulse={pulse} />
    <Dot p={k} g={g} color={AMB} pulse={pulse} start={start} />
  </>
);

// ---------- HTML building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = INK, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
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

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; head?: boolean; m?: number[] }> = ({ x, y, w, head = true, m = [] }) => {
  const f = useCurrentFrame();
  const q = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px 18px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      {head && <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, marginBottom: 8 }}>AMC 10-style</div>}
      <div>
        A pyramid has {mk(q(0), <>square base <V>ABCD</V></>)} and {mk(q(1), <>top point <V>V</V></>)}. A plane passes through {mk(q(2), 'the midpoints of AB, BC and VA')}, and cuts the pyramid into two pieces. What is the ratio of the volume of the {mk(q(3), 'smaller piece')} to the volume of the {mk(q(4), 'larger piece')}?
      </div>
    </div>
  );
};
const CHOICES = [T`\dfrac{5}{27}`, T`\dfrac{7}{25}`, T`\dfrac{9}{32}`, T`\dfrac{9}{23}`, T`\dfrac{7}{9}`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; texSize?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF, texSize = 56 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={texSize} color={green ? '#fff' : INK} />
            {green && <span style={{ fontSize: 52 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = wf(scene, 0, 'five');
  const trap = wf(scene, 0, 'trap');
  return (
    <>
      <Svg>
        <Pyr g={GC} />
        <Cut3 g={GC} />
      </Svg>
      {f >= tag && (
        <div style={{ position: 'absolute', left: 1290, top: 240, transform: `rotate(-4deg) scale(${Math.min(1.05, pop(f, tag))})`, background: '#fff', border: `6px solid ${RED}`, borderRadius: 22, padding: '8px 34px', fontSize: 72, fontWeight: 900, color: RED, fontStyle: 'italic', boxShadow: '0 6px 20px rgba(239,67,67,0.2)' }}>
          Jonah: <Tex tex={T`\dfrac{5}{27}`} size={80} color={RED} />
        </div>
      )}
      {f >= trap && (
        <div style={{ position: 'absolute', left: 1380, top: 470, transform: `rotate(8deg) scale(${Math.min(1.15, pop(f, trap))})`, border: `8px solid ${RED}`, borderRadius: 18, padding: '4px 30px', fontSize: 84, fontWeight: 900, color: RED, background: 'rgba(255,255,255,0.9)' }}>
          trap!
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const [a, b, c, d] = sq(scene, 0, 'a b c d', 'base');
  const [v] = sq(scene, 0, 'v', 'point');
  const pulses = [wf(scene, 3, 'five'), wf(scene, 3, 'seven'), wf(scene, 3, 'nine'), wf(scene, 4, 'nine'), wf(scene, 4, 'seven')];
  return (
    <>
      <Svg>
        <Pyr g={GL} />
        <Cut3 g={GL} pulse={wf(scene, 1, 'midpoints')} />
      </Svg>
      <VLabel n="A" g={GL} start={a} />
      <VLabel n="B" g={GL} start={b} />
      <VLabel n="C" g={GL} start={c} />
      <VLabel n="D" g={GL} start={d} />
      <VLabel n="V" g={GL} start={v} />
      <QCard x={780} y={130} w={1100} m={[wf(scene, 0, 'square'), wf(scene, 0, 'top'), wf(scene, 1, 'midpoints'), wf(scene, 2, 'smaller'), wf(scene, 2, 'larger')]} />
      <ChoiceRow x={780} y={660} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [m, n, k] = sq(scene, 0, 'm n k', 'midpoints');
  const dT = wf(scene, 0, 'corner d', 1);
  const bT = wf(scene, 0, 'corner b', 1);
  return (
    <>
      <Svg>
        <Pyr g={GL} />
        <Cut3 g={GL} />
      </Svg>
      {['A', 'B', 'C', 'D', 'V'].map((n2) => <VLabel key={n2} n={n2} g={GL} />)}
      <VLabel n="M" g={GL} start={m} />
      <VLabel n="N" g={GL} start={n} />
      <VLabel n="K" g={GL} start={k} />
      <Lb p="D" g={GL} dx={-170} dy={8} start={dT} fill={OK}>D piece</Lb>
      <Lb p="B" g={GL} dx={140} dy={-56} start={bT} fill={VIO}>B piece</Lb>
      <QCard x={780} y={130} w={1100} />
      <ChoiceRow x={780} y={660} />
      <Eq x={780} y={772} start={bT + 14} tex={T`\text{smaller} : \text{larger} = ?`} size={60} />
    </>
  );
};

// ---------- pause cards (question stays up, figure small) ----------
const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1280, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px 18px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
        A plane passes through the midpoints of AB and BC and through the point <Tex tex={T`\dfrac{1}{4}`} size={56} /> of the way from A to V. What is <span style={{ whiteSpace: 'nowrap' }}>smaller : larger</span>?
      </div>
    ) : (
      <QCard x={60} y={130} w={1280} head={false} />
    )}
    {!variant && <ChoiceRow x={60} y={500} texSize={56} />}
    <Svg>
      <Pyr g={GP} w={5} />
      <Cut3 g={GP} k={variant ? 'K2' : 'K'} />
    </Svg>
    {!variant && (
      <>
        <VLabel n="M" g={GP} />
        <VLabel n="N" g={GP} />
        <VLabel n="K" g={GP} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- solution 1: extend the cut ----------
const Extend: SceneComponent = ({ scene }) => {
  const e0 = wf(scene, 0, 'extend');
  const two = wf(scene, 0, 'two');
  const mbT = wf(scene, 1, 'm b');
  const bnT = wf(scene, 1, 'b n');
  const degT = wf(scene, 1, 'forty five');
  const mX = wf(scene, 1, 'meets');
  const xF = wf(scene, 1, 'x');
  const oneA = wf(scene, 1, 'one past');
  const mY = wf(scene, 2, 'meets');
  const yF = wf(scene, 2, 'y');
  const oneC = wf(scene, 2, 'one past');
  const dx = wf(scene, 2, 'd x');
  const dy = wf(scene, 2, 'd y');
  const three = wf(scene, 2, 'three');
  const prL = (f: number) => interpolate(f, [e0, e0 + 50, mX, xF], [0, 0.4, 0.4, 1], clamp);
  const prR = (f: number) => interpolate(f, [e0, e0 + 50, mY, yF], [0, 0.4, 0.4, 1], clamp);
  return (
    <>
      <Svg>
        <Pyr g={GS} />
        <Cut3 g={GS} />
        <Seg a="M" b="N" g={GS} color={AMB} w={8} start={e0} dur={14} />
        <Seg a="M" b="X" g={GS} color={AMB} w={7} dash="16 12" start={e0} pr={prL} />
        <Seg a="N" b="Y" g={GS} color={AMB} w={7} dash="16 12" start={e0} pr={prR} />
        <Seg a="M" b="B" g={GS} color={VIO} w={10} start={mbT} dur={10} end={oneA + 60} />
        <Seg a="B" b="N" g={GS} color={VIO} w={10} start={bnT} dur={10} end={oneA + 60} />
        <Seg a="A" b="X" g={GS} color={GRN} w={10} start={oneA} dur={10} />
        <Seg a="C" b="Y" g={GS} color={GRN} w={10} start={oneC} dur={10} />
        <Seg a="D" b="X" g={GS} color={OK} w={9} start={dx} dur={14} />
        <Seg a="D" b="Y" g={GS} color={OK} w={9} start={dy} dur={14} />
      </Svg>
      {['A', 'B', 'C', 'D', 'V', 'K'].map((n) => <VLabel key={n} n={n} g={GS} />)}
      <VLabel n="M" g={GS} />
      <VLabel n="N" g={GS} />
      <VLabel n="X" g={GS} start={xF} />
      <VLabel n="Y" g={GS} start={yF} />
      <Lb p={[760, 540]} g={GS} start={two} bg="w">2</Lb>
      <Lb p={mid('B', 'C', 0.7)} g={GS} dx={52} dy={-32} start={two} bg="w">2</Lb>
      <Lb p="M" g={GS} dx={120} dy={44} start={degT} color={DAMB}>45°</Lb>
      <Lb p={mid('A', 'X')} g={GS} dx={-50} dy={52} start={oneA} color={GRN}>1</Lb>
      <Lb p={mid('C', 'Y')} g={GS} dx={6} dy={48} start={oneC} color={GRN}>1</Lb>
      <Lb p={mid('D', 'X')} g={GS} dx={-36} dy={58} start={three} color="#12994a">3</Lb>
      <Lb p={mid('D', 'Y')} g={GS} dx={0} dy={60} start={three} color="#12994a">3</Lb>
      <Eq x={RX} y={300} start={wf(scene, 1, 'equals')} tex={T`MB = BN = 1`} />
      <Eq x={RX} y={420} start={three} tex={T`DX = DY = 3`} color="#12994a" />
    </>
  );
};

// ---------- solution 1: where does the plane cross VD? ----------
const PanelFace: React.FC<{ s: number; variant?: boolean }> = ({ s, variant }) => {
  // flat face V A D, screen coordinates (x - 100)
  const Dp = PD, Ap = PA, Vp = PV;
  return (
    <>
      <Poly pts={[Dp, Ap, Vp]} g={ID} fill="rgba(123,97,255,0.07)" stroke={INK} w={6} start={s} fade={10} />
      <Seg a={Ap} b={PX} g={ID} color={HID} w={5} dash="11 9" start={s} />
    </>
  );
};
const PD: Pt = [400, 760], PA: Pt = [800, 760], PX: Pt = [1000, 760], PV: Pt = [600, 340];
const PK: Pt = [700, 550], PW: Pt = [500, 550], PQ: Pt = [550, 445];
const PK2: Pt = [750, 655], PW2: Pt = [450, 655], PQ2: Pt = PW; // variant: Q2' = midpoint of V'D' = W'
const TH_ROW = [385, 525, 690];

const SolQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1);
  const k = ease(f, l2, 18);
  const g = lerpG(GS, GTH, k);
  const slide = ease(f, wf(scene, 0, 'call'), 40);
  const qPos = mid('V', 'Q', slide);
  const [vT, aT, dT] = sq(scene, 1, 'v a d', 'face');
  const xT = wf(scene, 1, 'x');
  const kT = wf(scene, 1, 'k', 0, 0, 0);
  const line1 = wf(scene, 1, 'along');
  // L3
  const draw3 = wf(scene, 2, 'draw');
  const midT = wf(scene, 3, 'midpoint');
  const wT = wf(scene, 3, 'w', 0, 0, 0);
  const oneT = wf(scene, 3, 'one');
  // L4
  const [qk, kk, wk] = sq(scene, 4, 'q k w');
  const [qx, xx, dd] = sq(scene, 4, 'q x d', 'and');
  const third = wf(scene, 4, 'one third', 1);
  const l5 = L(scene, 5);
  const qwT = wf(scene, 4, 'one third', 1, 0, 1);
  const fin = wf(scene, 5, 'three quarters');
  return (
    <>
      <Svg>
        <Pyr g={g} w={6 - 3 * k} />
        <Seg a="X" b="Y" g={g} color={AMB} w={8 - 4 * k} dash="16 12" />
        <Seg a="V" b="D" g={g} color={AMB} w={10 - 5 * k} start={wf(scene, 0, 'v d')} dur={10} end={wf(scene, 0, 'call')} />
        <Dot p={qPos} g={g} color={AMB} r={16 - 6 * k} start={wf(scene, 0, 'call')} />
        <Dot p="Q" g={GTH} color={OK} r={11} start={fin} />
        {/* flat panel */}
        <g opacity={ease(f, l2 + 8, 14)}>
          <PanelFace s={0} />
          <Seg a={PX} b={PQ} g={ID} color={AMB} w={8} start={line1} dur={Math.max(8, kT + 12 - line1)} />
          <Dot p={PK} g={ID} color={AMB} start={l2 + 8} />
          <Dot p={PQ} g={ID} color={OK} start={kT + 14} r={14} />
          {/* L3: parallel line */}
          <Seg a={PK} b={PW} g={ID} color={GRN} w={8} start={draw3} dur={26} />
          <Dot p={PW} g={ID} color={GRN} start={midT} r={12} />
          {/* ticks: midpoint of VD, K midpoint of VA */}
          <Seg a={[PW[0] - 14, PW[1] - 36]} b={[PW[0] + 14, PW[1] - 24]} g={ID} color={GRN} w={6} start={midT} />
          <Seg a={[PW[0] - 14, PW[1] + 26]} b={[PW[0] + 14, PW[1] + 36]} g={ID} color={GRN} w={6} start={midT} />
          {/* L4: similar triangles */}
          <Poly pts={[PQ, PK, PW]} g={ID} fill={GT} stroke={GRN} w={4} start={qk} fade={10} end={l5} />
          <Poly pts={[PQ, PX, PD]} g={ID} fill={VT} stroke={VIO} w={4} start={qx} fade={10} end={l5} />
          {/* L5 */}
          <Seg a={PW} b={PD} g={ID} color={GRN} w={12} start={wf(scene, 5, 'w d')} dur={12} />
          <Seg a={PQ} b={PD} g={ID} color={OK} w={12} start={fin - 10} dur={12} />
        </g>
      </Svg>
      {/* 3D labels */}
      <Win from={0} to={l2 + 20}>
        {['A', 'B', 'C', 'D', 'V', 'K', 'M', 'N', 'X', 'Y'].map((n) => <VLabel key={n} n={n} g={g} />)}
        <Lb p={qPos} g={g} dx={40} dy={26} start={wf(scene, 0, 'call') + 10} bg="w" color="#12994a">Q?</Lb>
      </Win>
      <Lb p="Q" g={GTH} dx={36} dy={8} start={fin} color="#12994a">Q</Lb>
      {/* panel labels */}
      <Win from={l2 + 8}>
        <Lb p={PV} g={ID} dy={-46} start={vT}>V</Lb>
        <Lb p={PA} g={ID} dy={46} start={aT}>A</Lb>
        <Lb p={PD} g={ID} dx={-10} dy={46} start={dT}>D</Lb>
        <Lb p={PX} g={ID} dy={46} start={xT}>X</Lb>
        <Lb p={PK} g={ID} dx={44} dy={-6} start={l2 + 8} color={DAMB}>K</Lb>
        <Lb p={PW} g={ID} dx={-44} dy={-6} start={wT} color="#12994a">W</Lb>
        <Lb p={PQ} g={ID} dx={-44} dy={-12} start={kT + 14} color="#12994a">Q</Lb>
        <Lb p={mid(PK, PW)} g={ID} dy={-46} start={oneT} color="#12994a">1</Lb>
        <Lb p={mid(PD, PA)} g={ID} dy={50} start={wf(scene, 3, 'a d')} color={INK}>2</Lb>
      </Win>
      {/* rows */}
      <Eq x={RX} y={385} start={third} end={l5 + 10} tex={T`KW : XD = 1 : 3`} />
      <Eq x={RX} y={480} start={qwT} end={l5 + 10} tex={T`QW = \dfrac{1}{3}\,QD`} />
      <Eq x={RX} y={TH_ROW[0]} start={wf(scene, 5, 'two thirds')} tex={T`WD = \dfrac{2}{3}\,QD`} />
      <Eq x={RX} y={TH_ROW[1]} start={wf(scene, 5, 'half')} tex={T`WD = \dfrac{1}{2}\,VD`} />
      <Eq x={RX} y={TH_ROW[2]} start={fin} tex={T`QD = \dfrac{3}{4}\,VD`} color="#12994a" size={62} />
    </>
  );
};


// ---------- solution 1: volumes ----------
const FOOT_Q: Pt = [878, 669];
const FOOT_V: Pt = [900, 640];
const CORNER_X: string[] = ['K', 'X', 'A', 'M'];
const CORNER_Y: string[] = ['T', 'Y', 'C', 'N'];
const Vol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  const l8 = l(10);
  const g = lerpG(GS, GM, ease(f, l8, 24));
  const labs = 1 - ease(f, l8, 8);
  const t32 = wf(scene, 0, 'thirty two');
  const qxdy = sq(scene, 1, 'q x d y');
  const triT = wf(scene, 1, 'triangle');
  const halfT = wf(scene, 1, 'half');
  const [, three1, three2] = [0, ...sq(scene, 1, 'three three', 'half')];
  const nine2 = wf(scene, 1, 'nine over');
  const fourT = wf(scene, 2, 'four');
  const quartT = wf(scene, 2, 'three quarters');
  const end27 = wf(scene, 9, 'twenty three');
  const nineT = wf(scene, 9, 'nine');
  const cornersT = wf(scene, 6, 'two corners');
  const baseT = wf(scene, 6, 'triangle');
  const tag2x = wf(scene, 8, 'is two');
  const tag2y = wf(scene, 8, 'is two', 1, 0, 1);
  const ratioT = wf(scene, 10, 'smaller');
  const nineA = wf(scene, 11, 'nine');
  const greenAt = wf(scene, 11, 'twenty three', 1, 6);
  const edge = (a: string, b: string, s: number, c = OK, w = 8) => <Seg a={a} b={b} g={g} color={c} w={w} start={s} dur={10} />;
  return (
    <>
      <Svg>
        <Pyr g={g} w={6 - 2 * (g.s < 0.9 ? 1 : 0)} />
        <Seg a="X" b="Y" g={g} color={AMB} w={6} dash="14 11" />
        {/* tetrahedron Q X D Y */}
        <Poly pts={['Q', 'X', 'D']} g={g} fill="rgba(12,194,129,0.12)" start={qxdy[0]} fade={10} end={end27} />
        <Poly pts={['Q', 'D', 'Y']} g={g} fill="rgba(12,194,129,0.12)" start={qxdy[0]} fade={10} end={end27} />
        <Poly pts={['Q', 'X', 'Y']} g={g} fill="rgba(12,194,129,0.10)" start={qxdy[0]} fade={10} end={end27} />
        <Poly pts={['X', 'D', 'Y']} g={g} fill={GT} start={triT} fade={12} end={end27} />
        {edge('Q', 'X', qxdy[1])}
        {edge('Q', 'D', qxdy[2])}
        {edge('Q', 'Y', qxdy[3])}
        {edge('X', 'D', triT, OK, 7)}
        {edge('D', 'Y', triT + 8, OK, 7)}
        {/* height markers */}
        <Seg a="Q" b={FOOT_Q} g={g} color={DAMB} w={6} dash="9 8" start={wf(scene, 2, 'q')} dur={12} end={l(3) + 200} />
        <Seg a="V" b={FOOT_V} g={g} color={HID} w={5} dash="9 8" start={wf(scene, 2, 'q')} dur={12} end={l(3) + 200} />
        {/* the corners that poke out */}
        <Poly pts={CORNER_X} g={g} fill={RT} stroke={RED} w={5} start={cornersT} fade={10} end={l8} />
        <Poly pts={CORNER_Y} g={g} fill={RT} stroke={RED} w={5} start={cornersT} fade={10} end={l8} />
        <Seg a="K" b="A" g={g} color={RED} w={4} dash="8 7" start={cornersT} end={l8} />
        <Seg a="X" b="M" g={g} color={RED} w={4} dash="8 7" start={cornersT} end={l8} />
        <Seg a="T" b="C" g={g} color={RED} w={4} dash="8 7" start={cornersT} end={l8} />
        <Seg a="Y" b="N" g={g} color={RED} w={4} dash="8 7" start={cornersT} end={l8} />
        <Poly pts={['X', 'A', 'M']} g={g} fill={AT} stroke={AMB} w={5} start={baseT} fade={10} end={l(8)} />
        {/* the two pieces */}
        <Poly pts={['K', 'A', 'D', 'Q']} g={g} fill={GT} start={end27} fade={14} />
        <Poly pts={['T', 'C', 'D', 'Q']} g={g} fill={GT} start={end27} fade={14} />
        <Poly pts={['A', 'M', 'N', 'C', 'D']} g={g} fill={GT} start={end27} fade={14} />
        <Poly pts={['V', 'K', 'Q']} g={g} fill={VT} start={nineT} fade={14} />
        <Poly pts={['V', 'T', 'Q']} g={g} fill={VT} start={nineT} fade={14} />
        <Poly pts={['M', 'B', 'N']} g={g} fill={VT} start={nineT} fade={14} />
        <Poly pts={['M', 'N', 'T', 'Q', 'K']} g={g} fill={AT} stroke={AMB} w={6} start={end27} fade={14} />
        <Dot p="M" g={g} color={AMB} />
        <Dot p="N" g={g} color={AMB} />
        <Dot p="K" g={g} color={AMB} />
        <Dot p="Q" g={g} color={OK} r={14} />
      </Svg>
      <div style={{ opacity: labs }}>
        {['A', 'B', 'C', 'D', 'V', 'M', 'N', 'K', 'X', 'Y'].map((n) => <VLabel key={n} n={n} g={g} />)}
        <VLabel n="Q" g={g} bg />
        <Lb p={mid('Q', FOOT_Q, 0.55)} g={g} dx={60} dy={0} start={quartT} bg="w">
          <Tex tex={T`\dfrac{3}{4}`} size={56} />
        </Lb>
        <Lb p={[673, 537]} g={g} start={tag2x} fill={RED}>2</Lb>
        <Lb p={[1170, 599]} g={g} start={tag2y} fill={RED}>2</Lb>
      </div>
      <Chip x={1150} y={150} start={t32} color={VIO} soft>whole pyramid = 32 blocks</Chip>
      {/* rows, L2 - L6 */}
      <EqSplit x={RX} y={270} end={l(3)} parts={[[T`\dfrac{1}{2}`, halfT], [T`\times 3`, three1], [T`\times 3`, three2], [T`= \dfrac{9}{2}`, nine2]]} />
      <Eq x={RX} y={430} start={fourT} end={l(3)} tex={T`\text{square} = 4`} />
      <EqSplit x={RX} y={270} end={l(6)} parts={[[T`\dfrac{1}{3}`, wf(scene, 3, 'third')], [T`\times \text{base}`, wf(scene, 3, 'base')], [T`\times \text{height}`, wf(scene, 3, 'height')]]} />
      <EqSplit x={RX} y={420} end={l(6)} parts={[[T`\dfrac{9}{2} \div 4`, wf(scene, 4, 'nine')], [T`= \dfrac{9}{8}`, wf(scene, 4, 'eight')]]} />
      <EqSplit x={RX} y={580} end={l(6) + 45} lastColor="#12994a" parts={[[T`32`, wf(scene, 5, 'thirty two')], [T`\times \dfrac{9}{8}`, wf(scene, 5, 'eight')], [T`\times \dfrac{3}{4}`, wf(scene, 5, 'three', 0, 0, 0)], [T`= 27`, wf(scene, 5, 'twenty seven')]]} />
      {/* L7 - L9 */}
      <Eq x={RX} y={270} start={wf(scene, 6, 'one over')} end={l(9)} tex={T`\text{base } XAM = \dfrac{1}{2}`} />
      <Eq x={RX} y={400} start={wf(scene, 6, 'half', 0, 0, 0)} end={l(9)} tex={T`\text{height} = \dfrac{1}{2}`} />
      <EqSplit x={RX} y={540} end={l(9)} parts={[[T`\dfrac{1}{2} \div 4`, wf(scene, 7, 'one half')], [T`= \dfrac{1}{8}`, wf(scene, 7, 'one over')]]} />
      <EqSplit x={RX} y={700} end={l(9) + 45} parts={[[T`32`, l(8)], [T`\times \dfrac{1}{8}`, wf(scene, 8, 'over')], [T`\times \dfrac{1}{2}`, wf(scene, 8, 'half')], [T`= 2`, wf(scene, 8, 'is two')]]} />
      {/* L10 */}
      <EqSplit x={RX} y={300} end={l(11)} lastColor="#12994a" parts={[[T`27`, wf(scene, 9, 'twenty seven')], [T`- 2`, wf(scene, 9, 'minus')], [T`- 2`, wf(scene, 9, 'minus', 0, 0, 1)], [T`= 23`, end27]]} />
      <EqSplit x={RX} y={420} end={l(11)} lastColor={VIO} parts={[[T`32`, wf(scene, 9, 'thirty two')], [T`- 23`, wf(scene, 9, 'minus', 0, 0, 2)], [T`= 9`, nineT]]} />
      {/* L11, L12 */}
      <Eq x={640} y={300} start={ratioT} end={l(11)} tex={T`\dfrac{\text{smaller}}{\text{larger}} = ?`} size={72} />
      <Eq x={640} y={300} start={nineA} tex={T`\dfrac{\text{smaller}}{\text{larger}} = \dfrac{9}{23}`} size={72} color="#12994a" />
      <ChoiceRow x={400} y={640} start={l(11)} greenAt={greenAt} />
      <Chime start={lineEnd(scene, 11)} />
    </>
  );
};

// ---------- solution 2: split along the diagonal ----------
const SB: Pt = [34, -42];
const SD: Pt = [-26, 34];
const Tick: React.FC<{ a: string | Pt; b: string | Pt; g: G; t?: number; start?: number; color?: string }> = ({ a, b, g, t = 0.5, start = 0, color = INK }) => {
  const p = fp(a), q = fp(b);
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const n = Math.hypot(dx, dy);
  const c: Pt = [p[0] + dx * t, p[1] + dy * t];
  const nx = -dy / n * 16, ny = dx / n * 16;
  return <Seg a={[c[0] - nx, c[1] - ny]} b={[c[0] + nx, c[1] + ny]} g={g} color={color} w={6} start={start} />;
};
const Chev: React.FC<{ a: string | Pt; b: string | Pt; g: G; start: number; color: string }> = ({ a, b, g, start, color }) => {
  const p = fp(a), q = fp(b);
  const n = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / n, uy = (q[1] - p[1]) / n;
  const c: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const pts: Pt[] = [[c[0] + ux * 18, c[1] + uy * 18], [c[0] - ux * 10 - uy * 16, c[1] - uy * 10 + ux * 16], [c[0] - ux * 10 + uy * 16, c[1] - uy * 10 - ux * 16]];
  return <Poly pts={pts} g={g} fill={color} start={start} fade={8} />;
};

const GS2: G = { s: 0.95, x: 540, y: 470 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  const g = GS2;
  const vacT = wf(scene, 0, 'triangle');
  const splitT = wf(scene, 0, 'into two');
  const sixT = wf(scene, 0, 'sixteen');
  const spl = ease(f, splitT, 26);
  const sb: Pt = [SB[0] * spl, SB[1] * spl];
  const sd: Pt = [SD[0] * spl, SD[1] * spl];
  const ob = 1 - 0.78 * ease(f, l(7), 10);
  const od = 1 - 0.78 * ease(f, l(3), 10) + 0.78 * ease(f, l(7), 10);
  const B = (n: string) => sh(n, sb);
  const D = (n: string) => sh(n, sd);
  const fillA = 0.55 * spl;
  const l2T = wf(scene, 1, 'm n');
  const tT = wf(scene, 1, 'midpoint t', 1);
  const kT2 = wf(scene, 1, 'like k');
  const half4 = wf(scene, 3, 'half');
  const two4 = wf(scene, 3, 'two edges');
  const edges4 = wf(scene, 3, 'two edges', 1);
  const vktq = [0, 1, 2, 3].map((k) => wf(scene, 7, 'v k t q', k));
  const rowEnd = l(7) + 20;
  const tb = sq(scene, 5, 'sixteen four half two', 'height');
  const tagEnd = l(4) + 30;
  return (
    <>
      <Svg>
        <Poly pts={['V', 'A', 'C']} g={g} fill="rgba(123,97,255,0.16)" stroke={VIO} w={6} dash="12 9" start={vacT} fade={12} end={splitT + 30} />
        {/* B half: V A B C */}
        <g opacity={ob}>
          <Poly pts={[B('V'), B('A'), B('C')]} g={g} fill={`rgba(123,97,255,${0.2 * fillA})`} />
          <Seg a={B('A')} b={B('B')} g={g} color={HID} w={5} dash="11 9" />
          <Seg a={B('B')} b={B('C')} g={g} color={HID} w={5} dash="11 9" />
          <Seg a={B('B')} b={B('V')} g={g} color={HID} w={5} dash="11 9" />
          <Seg a={B('V')} b={B('A')} g={g} />
          <Seg a={B('V')} b={B('C')} g={g} />
          <Seg a={B('A')} b={B('C')} g={g} color={VIO} w={6} dash="12 9" />
        </g>
        {/* D half: V A C D */}
        <g opacity={od}>
          <Poly pts={[D('V'), D('A'), D('D'), D('C')]} g={g} fill={`rgba(12,194,129,${0.16 * fillA})`} />
          <Seg a={D('A')} b={D('D')} g={g} />
          <Seg a={D('D')} b={D('C')} g={g} />
          <Seg a={D('V')} b={D('D')} g={g} />
          <Seg a={D('V')} b={D('A')} g={g} />
          <Seg a={D('V')} b={D('C')} g={g} />
          <Seg a={D('A')} b={D('C')} g={g} color={VIO} w={5} dash="12 9" />
        </g>
        {/* L2: M N parallel to A C */}
        <Seg a={B('M')} b={B('N')} g={g} color={AMB} w={8} start={l2T} dur={10} end={l(3)} />
        <Seg a={B('A')} b={B('C')} g={g} color={VIO} w={9} start={l2T} dur={10} end={l(3)} />
        <Chev a={B('M')} b={B('N')} g={g} start={l2T + 14} color={DAMB} />
        <Chev a={B('A')} b={B('C')} g={g} start={l2T + 14} color={VIO} />
        <Dot p={B('M')} g={g} color={AMB} start={l2T} end={l(7)} />
        <Dot p={B('N')} g={g} color={AMB} start={l2T} end={l(7)} />
        <Dot p={B('T')} g={g} color={OK} start={tT} end={l(7)} />
        <Dot p={B('K')} g={g} color={AMB} start={kT2} end={l(7)} pulse={kT2} />
        <Tick a={B('V')} b={B('C')} g={g} t={0.25} start={tT} end={l(7)} color={OK} />
        <Tick a={B('V')} b={B('C')} g={g} t={0.75} start={tT} end={l(7)} color={OK} />
        {/* L4: tip piece V B K T */}
        <Poly pts={[B('V'), B('K'), B('B'), B('T')]} g={g} fill={VT} stroke={VIO} w={5} start={l(3) + 40} fade={12} end={l(7)} />
        <Seg a={B('K')} b={B('T')} g={g} color={VIO} w={6} start={l(3) + 40} end={l(7)} />
        {/* L5: the rest, B M N T K */}
        <Poly pts={[B('M'), B('N'), B('T'), B('K')]} g={g} fill={AT} stroke={AMB} w={5} start={wf(scene, 4, 'pyramid')} fade={12} end={l(7)} />
        <Seg a={B('B')} b={B('M')} g={g} color={VIO} w={5} start={wf(scene, 4, 'b m')} dur={8} end={l(7)} />
        <Seg a={B('B')} b={B('N')} g={g} color={VIO} w={5} start={wf(scene, 4, 'b m')} dur={8} end={l(7)} />
        <Seg a={B('B')} b={B('T')} g={g} color={VIO} w={5} start={wf(scene, 4, 'b m')} dur={8} end={l(7)} />
        <Poly pts={[B('M'), B('N'), B('T')]} g={g} fill="rgba(245,159,10,0.30)" start={wf(scene, 4, 'halves')} fade={12} end={l(7)} />
        <Poly pts={[B('M'), B('T'), B('K')]} g={g} fill="rgba(12,194,129,0.30)" start={wf(scene, 4, 'halves')} fade={12} end={l(7)} />
        <Seg a={B('M')} b={B('T')} g={g} color={DAMB} w={7} dash="10 8" start={wf(scene, 4, 'diagonal')} dur={10} end={l(7)} />
        {/* L6: tip V K T Q on the D half */}
        <Poly pts={[D('V'), D('K'), D('T')]} g={g} fill={GT} stroke={OK} w={5} start={wf(scene, 7, 'tip')} fade={12} />
        <Seg a={D('V')} b={D('Q')} g={g} color={OK} w={6} start={vktq[0]} dur={10} />
        <Seg a={D('K')} b={D('Q')} g={g} color={OK} w={6} start={vktq[2]} dur={10} />
        <Seg a={D('T')} b={D('Q')} g={g} color={OK} w={6} start={vktq[3]} dur={10} />
        <Dot p={D('K')} g={g} color={AMB} start={l(7)} />
        <Dot p={D('T')} g={g} color={OK} start={l(7)} />
        <Dot p={D('Q')} g={g} color={OK} start={vktq[3]} />
      </Svg>
      <Lb p={[880, 450]} g={g} dx={sb[0] - 60} dy={sb[1]} start={sixT} end={l(3) + 10} fill={VIO}>16</Lb>
      <Lb p={[790, 640]} g={g} dx={sd[0]} dy={sd[1]} start={sixT} end={l(3) + 10} fill={OK}>16</Lb>
      {['V', 'A', 'C', 'D'].map((n) => <Lb key={n} p={n} g={g} dx={LOFF[n][0] + (n === 'D' ? sd[0] : n === 'V' ? sb[0] : 0)} dy={LOFF[n][1] + (n === 'D' ? sd[1] : n === 'V' ? sb[1] : 0)}>{n}</Lb>)}
      <Lb p="B" g={g} dx={sb[0] - 52} dy={sb[1] - 34} color={INK} end={l(7)}>B</Lb>
      <Lb p="M" g={g} dx={sb[0] - 8} dy={sb[1] + 42} color={DAMB} start={l2T} end={l(7)}>M</Lb>
      <Lb p="N" g={g} dx={sb[0] + 8} dy={sb[1] + 44} color={DAMB} start={l2T} end={l(7)}>N</Lb>
      <Lb p="T" g={g} dx={sb[0] + 56} dy={sb[1]} color={DAMB} start={tT} end={l(7)}>T</Lb>
      <Lb p="K" g={g} dx={sb[0] - 46} dy={sb[1] - 6} color={DAMB} start={kT2} end={l(7)}>K</Lb>
      <Lb p="K" g={g} dx={sd[0] - 46} dy={sd[1] - 6} color={DAMB} start={l(7)}>K</Lb>
      <Lb p="T" g={g} dx={sd[0] + 46} dy={sd[1] - 14} color={DAMB} start={l(7)}>T</Lb>
      <Lb p="Q" g={g} dx={sd[0] + 44} dy={sd[1] + 30} color="#12994a" start={vktq[3]} bg="w">Q</Lb>
      {/* L3 card */}
      <Win from={l(2)} to={l(3) + 20}>
        <div style={{ position: 'absolute', left: 1150, top: 260, width: 720, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '20px 34px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 52, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <svg width={120} height={110} viewBox="0 0 120 110" style={{ flex: 'none' }}>
            <polygon points="60,8 8,92 112,92" fill="rgba(123,97,255,0.18)" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
            <polygon points="60,8 34,50 86,50" fill={VT} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
          </svg>
          <div>Tip piece = product of the edge fractions</div>
        </div>
      </Win>
      {/* L4: tags and rows */}
      <Lb p={mid('V', 'K')} g={g} dx={sb[0] - 56} dy={sb[1] - 4} start={half4} end={tagEnd} bg="w"><Tex tex={T`\dfrac{1}{2}`} size={52} /></Lb>
      <Lb p={mid('V', 'T')} g={g} dx={sb[0] + 60} dy={sb[1] - 4} start={two4} end={tagEnd} bg="w"><Tex tex={T`\dfrac{1}{2}`} size={52} /></Lb>
      <Lb p={mid('V', 'B')} g={g} dx={sb[0] + 4} dy={sb[1] + 20} start={edges4} end={tagEnd} bg="w">1</Lb>
      <EqSplit x={RX} y={270} end={rowEnd} parts={[[T`16`, wf(scene, 3, 'sixteen')], [T`\times \dfrac{1}{4}`, wf(scene, 3, 'one over')], [T`= 4`, wf(scene, 3, 'is four')]]} />
      <EqSplit x={RX} y={420} end={rowEnd} parts={[[T`16`, tb[0]], [T`\times \dfrac{1}{4}`, tb[1]], [T`\times \dfrac{1}{2}`, tb[2]], [T`= 2`, tb[3]]]} />
      <EqSplit x={RX} y={570} end={rowEnd} parts={[[T`2`, wf(scene, 6, 'two halves')], [T`+ 2`, wf(scene, 6, 'halves of two', 2)], [T`= 4`, wf(scene, 6, 'make four', 1)]]} />
      <EqSplit x={RX} y={680} end={rowEnd} lastColor={VIO} parts={[[T`4`, wf(scene, 6, 'four plus')], [T`+ 4`, wf(scene, 6, 'plus four', 1)], [T`= 8`, wf(scene, 6, 'is eight', 1)]]} />
      {/* L6 tags */}
      <Lb p={mid('V', 'K')} g={g} dx={sd[0] - 56} dy={sd[1] - 4} start={wf(scene, 7, 'one half')} end={l(8) + 20} bg="w"><Tex tex={T`\dfrac{1}{2}`} size={52} /></Lb>
      <Lb p={mid('V', 'T')} g={g} dx={sd[0] + 66} dy={sd[1] - 40} start={wf(scene, 7, 'one half', 0, 0, 1)} end={l(8) + 20} bg="w"><Tex tex={T`\dfrac{1}{2}`} size={52} /></Lb>
      <Lb p={mid('V', 'Q')} g={g} dx={sd[0] + 50} dy={sd[1] - 4} start={wf(scene, 7, 'one quarter')} end={l(8) + 20} bg="w"><Tex tex={T`\dfrac{1}{4}`} size={52} /></Lb>
      {/* L7 rows */}
      <EqSplit x={RX} y={270} end={l(9)} parts={[[T`\dfrac{1}{2} \times \dfrac{1}{2} \times \dfrac{1}{4}`, l(8)], [T`= \dfrac{1}{16}`, wf(scene, 8, 'one over')]]} />
      <EqSplit x={RX} y={425} end={l(9)} parts={[[T`16`, l(8)], [T`\times \dfrac{1}{16}`, wf(scene, 8, 'over sixteen')], [T`= 1`, wf(scene, 8, 'is one')]]} />
      <EqSplit x={RX} y={580} end={l(9)} parts={[[T`8`, wf(scene, 8, 'eight')], [T`+ 1`, wf(scene, 8, 'plus')], [T`= 9`, wf(scene, 8, 'nine')]]} color={VIO} lastColor={VIO} />
      <Eq x={RX} y={670} start={wf(scene, 8, 'twenty three')} end={l(9)} tex={T`9 : 23`} size={64} color="#12994a" />
      {/* L8 */}
      <Chip x={RX} y={270} start={wf(scene, 9, 'when', 0, 0, 1)} color={VIO}>When to use it</Chip>
      <Win from={wf(scene, 9, 'when', 0, 0, 1)}>
        <div style={{ position: 'absolute', left: RX, top: 370, width: 700, fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>
          Cut parallel to a diagonal?<br />
          <span style={{ color: VIO }}>Split along that diagonal first.</span>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [150, 560, 970, 1380];
  const letters = ['A', 'B', 'C', 'E'];
  const texs = [CHOICES[0], CHOICES[1], CHOICES[2], CHOICES[4]];
  return (
    <>
      {xs.map((x, i) => {
        const a = f >= L(scene, i) && f < (i < 3 ? L(scene, i + 1) : INF);
        const done = f >= lineEnd(scene, i) - 10;
        const o = ease(f, 0, 10) * (a ? 1 : 0.4);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 130, display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: `5px solid ${RED}`, borderRadius: 22, padding: '4px 22px', opacity: o, transform: `scale(${a ? 1.06 : 1})`, boxShadow: a ? '0 6px 20px rgba(239,67,67,0.25)' : 'none' }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{letters[i]}</span>
            <Tex tex={texs[i]} size={56} color={RED} />
            {done && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 9, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', opacity: ease(f, lineEnd(scene, i) - 10, 10) }} />}
          </div>
        );
      })}
    </>
  );
};
const GT1: G = { s: 0.62, x: 480, y: 580 };
const TrapFig: React.FC<{ corners: 'both' | 'one' }> = ({ corners }) => (
  <Svg>
    <Pyr g={GT1} w={5} />
    <Seg a="X" b="Y" g={GT1} color={AMB} w={5} dash="12 10" />
    <Poly pts={['Q', 'X', 'D']} g={GT1} fill="rgba(12,194,129,0.14)" />
    <Poly pts={['Q', 'D', 'Y']} g={GT1} fill="rgba(12,194,129,0.14)" />
    <Poly pts={['Q', 'X', 'Y']} g={GT1} fill="rgba(12,194,129,0.10)" />
    <Seg a="Q" b="X" g={GT1} color={OK} w={5} />
    <Seg a="Q" b="Y" g={GT1} color={OK} w={5} />
    <Seg a="Q" b="D" g={GT1} color={OK} w={5} />
    <Seg a="X" b="D" g={GT1} color={OK} w={5} />
    <Seg a="D" b="Y" g={GT1} color={OK} w={5} />
    {corners === 'both' ? (
      <Poly pts={CORNER_X} g={GT1} fill={RT} stroke={RED} w={4} />
    ) : (
      <Poly pts={CORNER_X} g={GT1} fill="rgba(239,67,67,0.08)" stroke={RED} w={4} dash="9 7" />
    )}
    <Poly pts={CORNER_Y} g={GT1} fill={RT} stroke={RED} w={4} />
  </Svg>
);
const P4: Record<string, Pt> = { D: [140, 780], A: [560, 780], V: [350, 350], X: [770, 780], K: [455, 565], W: [245, 565], Q: [297, 457] };

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  const w = (i: number) => ({ from: l(i), to: i < 3 ? l(i + 1) : INF });
  const bars = (y: number, parts: [number, string, string][], start: number) => {
    let x = 90;
    return parts.map(([n, c, label], i) => {
      const x0 = x;
      x += n * 22;
      return (
        <div key={i} style={{ position: 'absolute', left: x0, top: y, width: n * 22 - 4, height: 90, borderRadius: 16, background: c, opacity: ease(f, start + i * 6, 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#fff' }}>{label}</div>
      );
    });
  };
  const q4 = wf(scene, 3, 'sits higher');
  return (
    <>
      <TrapHead scene={scene} />
      {/* A: 5/27 */}
      <Win {...w(0)}>
        <TrapFig corners="both" />
        <Eq x={1000} y={300} start={wf(scene, 0, 'twenty seven')} tex={T`\text{tetrahedron} = 27`} />
        <Eq x={1000} y={405} start={wf(scene, 0, 'five', 0, 0, 0)} tex={T`32 - 27 = 5`} />
        <Eq x={1000} y={520} start={wf(scene, 0, 'five over')} tex={T`\dfrac{5}{27}`} color={RED} size={64} />
      </Win>
      {/* B: 7/25 */}
      <Win {...w(1)}>
        <TrapFig corners="one" />
        <Eq x={1000} y={300} start={wf(scene, 1, 'twenty five')} tex={T`27 - 2 = 25`} />
        <Eq x={1000} y={405} start={wf(scene, 1, 'seven')} tex={T`32 - 25 = 7`} />
        <Eq x={1000} y={520} start={wf(scene, 1, 'seven over')} tex={T`\dfrac{7}{25}`} color={RED} size={64} />
      </Win>
      {/* C: 9/32 */}
      <Win {...w(2)}>
        {bars(400, [[9, VIO, '9'], [23, '#b7bfd1', '']], l(2) + 10)}
        <Lb p={[420, 360]} g={ID} start={wf(scene, 2, 'whole')} color={C.muted} size={48}>{'the whole pyramid: 32'}</Lb>
        {bars(620, [[9, VIO, '9'], [23, OK, '23']], wf(scene, 2, 'larger'))}
        <Lb p={[420, 570]} g={ID} start={wf(scene, 2, 'larger')} color="#12994a" size={48}>{'the larger piece: 23'}</Lb>
        <Eq x={1000} y={380} start={l(2) + 14} tex={T`\dfrac{9}{32}`} color={RED} size={64} />
      </Win>
      {/* E: 7/9 */}
      <Win {...w(3)}>
        <Svg>
          <Poly pts={[P4.D, P4.A, P4.V]} g={ID} fill="rgba(123,97,255,0.07)" stroke={INK} w={6} />
          <Seg a={P4.A} b={P4.X} g={ID} color={HID} w={5} dash="11 9" />
          <Seg a={P4.K} b={P4.W} g={ID} color={RED} w={6} dash="10 8" start={wf(scene, 3, 'midpoint')} dur={14} />
          <Seg a={P4.X} b={P4.Q} g={ID} color={OK} w={6} start={q4} dur={22} />
          <Dot p={P4.K} g={ID} color={AMB} />
          <Dot p={P4.W} g={ID} color={RED} start={wf(scene, 3, 'midpoint')} end={q4 + 24} />
          <Dot p={P4.Q} g={ID} color={OK} start={q4 + 22} r={14} />
        </Svg>
        <Lb p={P4.V} g={ID} dy={-46}>V</Lb>
        <Lb p={P4.D} g={ID} dy={46}>D</Lb>
        <Lb p={P4.A} g={ID} dy={46}>A</Lb>
        <Lb p={P4.K} g={ID} dx={42} dy={-8} color={DAMB}>K</Lb>
        <Lb p={P4.W} g={ID} dx={-62} dy={4} start={wf(scene, 3, 'midpoint')} end={q4 + 20} color={RED}>Q?</Lb>
        <Lb p={P4.Q} g={ID} dx={46} dy={-26} start={q4 + 26} color="#12994a">Q</Lb>
        <Lb p={P4.X} g={ID} dy={46}>X</Lb>
        <EqSplit x={960} y={270} parts={[[T`32 \times \dfrac{9}{8} \times \dfrac{1}{2}`, wf(scene, 3, 'midpoint')], [T`= 18`, wf(scene, 3, 'fourteen')]]} />
        <Eq x={960} y={420} start={wf(scene, 3, 'fourteen')} tex={T`18 - 2 - 2 = 14`} />
        <Eq x={960} y={515} start={wf(scene, 3, 'eighteen')} tex={T`32 - 14 = 18`} />
        <Eq x={960} y={615} start={wf(scene, 3, 'but')} tex={T`\dfrac{14}{18} = \dfrac{7}{9}`} color={RED} size={60} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const qT = wf(scene, 0, 'one quarter');
  return (
    <>
      <Svg>
        <Pyr g={GL} />
        <Dot p="M" g={GL} color={AMB} />
        <Dot p="N" g={GL} color={AMB} />
        <Poly pts={['M', 'N', 'K2']} g={GL} fill={AT} stroke={AMB} w={4} start={qT} fade={10} />
        <Dot p="K2" g={GL} color={AMB} start={qT} pulse={qT} />
      </Svg>
      {['A', 'B', 'C', 'D', 'V'].map((n) => <VLabel key={n} n={n} g={GL} />)}
      <VLabel n="M" g={GL} />
      <VLabel n="N" g={GL} />
      <Lb p="K2" g={GL} dx={-35} dy={-75} start={qT + 8} color={DAMB} bg="w">new point</Lb>
      <div style={{ position: 'absolute', left: 780, top: 150, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px 18px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, marginBottom: 8 }}>Your turn</div>
        <div>
          A plane passes through the midpoints of AB and BC and through the point{' '}
          <span style={{ opacity: ease(f, qT, 10) }}><Tex tex={T`\dfrac{1}{4}`} size={56} /></span> of the way from A to V.
        </div>
        <div style={{ marginTop: 10, opacity: ease(f, wf(scene, 1, 'ratio') - 10, 10) }}><span style={{ fontWeight: 900 }}><Tex tex={T`\text{smaller} : \text{larger} = ?`} size={56} /></span></div>
      </div>
    </>
  );
};

// ---------- variant: the answer ----------
const KLINE = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  const l3 = l(3);
  const k = ease(f, l(3), 16);
  const g = f < l(3) ? GTH : lerpG(GTH, GS, k);
  const bigT = wf(scene, 2, 'thirty two');
  const parT = wf(scene, 0, 'parallel');
  const newT = wf(scene, 0, 'new point');
  const threeT = wf(scene, 0, 'three over');
  const halfT = wf(scene, 0, 'half');
  const q2T = wf(scene, 1, 'q');
  const oneT = wf(scene, 3, 'one block');
  const qtrT = wf(scene, 3, 'quarter');
  const sixT = wf(scene, 4, 'sixteen');
  const ratioT = wf(scene, 4, 'ratio');
  const exactT = wf(scene, 5, 'one');
  const eqT = wf(scene, 5, 'equal');
  const pan = 1 - ease(f, l(3), 10);
  return (
    <>
      <Svg>
        {/* the 3D figure: thumbnail, then big again */}
        <Pyr g={g} w={f < l(3) ? 3 : 6} />
        <Seg a="X" b="Y" g={g} color={AMB} w={f < l(3) ? 4 : 6} dash="12 10" />
        <Dot p="K2" g={g} color={AMB} r={f < l(3) ? 9 : 13} start={l(2)} />
        <Dot p="Q2" g={g} color={OK} r={f < l(3) ? 9 : 14} start={q2T} />
        {/* flat panel */}
        <g opacity={pan}>
          <PanelFace s={0} />
          <Seg a={PD} b={PX} g={ID} color={AMB} w={9} start={0} dur={14} />
          <Seg a={PK2} b={PW2} g={ID} color={GRN} w={8} start={parT} dur={20} />
          <Dot p={PK2} g={ID} color={AMB} start={newT} />
          <Dot p={PW2} g={ID} color={GRN} start={parT + 20} r={12} />
          <Seg a={PX} b={PQ2} g={ID} color={AMB} w={8} start={l(2)} dur={30} />
          <Dot p={PQ2} g={ID} color={OK} start={q2T} r={14} />
          <Seg a={PQ2} b={PD} g={ID} color={OK} w={12} start={wf(scene, 2, 'midpoint')} dur={12} />
        </g>
        {f >= l(3) && (
          <g opacity={k}>
            <Poly pts={['Q2', 'X', 'D']} g={g} fill="rgba(12,194,129,0.10)" />
            <Poly pts={['Q2', 'D', 'Y']} g={g} fill="rgba(12,194,129,0.10)" />
            <Seg a="Q2" b="X" g={g} color={OK} w={6} />
            <Seg a="Q2" b="Y" g={g} color={OK} w={6} />
            <Seg a="Q2" b="D" g={g} color={OK} w={6} />
            <Poly pts={['K2', 'X', 'A', 'M']} g={g} fill={RT} stroke={RED} w={5} start={l(3)} fade={10} />
            <Poly pts={['T2', 'Y', 'C', 'N']} g={g} fill={RT} stroke={RED} w={5} start={l(3)} fade={10} />
            <Seg a="K2" b={[687, 613]} g={g} color={DAMB} w={6} dash="9 8" start={qtrT - 10} dur={12} />
            <Dot p="M" g={g} color={AMB} />
            <Dot p="N" g={g} color={AMB} />
            <Dot p="T2" g={g} color={AMB} />
          </g>
        )}
      </Svg>
      {/* panel labels */}
      <div style={{ opacity: pan }}>
        <Lb p={PV} g={ID} dy={-46}>V</Lb>
        <Lb p={PA} g={ID} dy={46}>A</Lb>
        <Lb p={PD} g={ID} dx={-10} dy={46}>D</Lb>
        <Lb p={PX} g={ID} dy={46}>X</Lb>
        <Lb p={PK2} g={ID} dx={44} dy={-8} start={newT} color={DAMB}>P</Lb>
        <Lb p={PW2} g={ID} dx={-44} dy={-8} start={parT + 20} color="#12994a">W</Lb>
        <Lb p={PQ2} g={ID} dx={-44} dy={-12} start={q2T} color="#12994a">Q</Lb>
      </div>
      {/* 3D labels once big */}
      <Win from={l3 + 8}>
        {['A', 'B', 'C', 'D', 'V', 'M', 'N', 'X', 'Y'].map((n) => <VLabel key={n} n={n} g={GS} />)}
        <Lb p="K2" g={GS} dx={-30} dy={-48} color={DAMB}>P</Lb>
        <Lb p="T2" g={GS} dx={46} dy={-14} color={DAMB}>T</Lb>
        <Lb p="Q2" g={GS} dx={44} dy={22} color="#12994a" bg="w">Q</Lb>
        <Lb p={[687, 570]} g={GS} dx={96} dy={10} start={qtrT} bg="w"><Tex tex={T`\dfrac{1}{4}`} size={52} /></Lb>
        <Lb p={[600, 556]} g={GS} start={oneT} fill={RED}>1</Lb>
        <Lb p={[1190, 610]} g={GS} dy={30} start={oneT + 10} fill={RED}>1</Lb>
      </Win>
      {/* rows: L1 */}
      <Eq x={RX} y={385} start={l(0) + 6} end={l(1) + 45} tex={T`DX = 3`} />
      <EqSplit x={RX} y={480} end={l(1) + 45} parts={[[T`\dfrac{3}{4} \times 2`, newT], [T`= \dfrac{3}{2}`, threeT]]} />
      <Eq x={RX} y={640} start={halfT} end={l(1) + 45} tex={T`\dfrac{3}{2} = \dfrac{1}{2}\,XD`} />
      {/* L2: why Q is the midpoint */}
      <Eq x={1120} y={230} start={wf(scene, 1, 'half')} end={l(2) + 60} tex={T`QW = \dfrac{1}{2}\,QD`} />
      <Eq x={1120} y={370} start={wf(scene, 1, 'too')} end={l(2) + 60} tex={T`WD = \dfrac{1}{2}\,QD`} />
      <Eq x={1120} y={510} start={wf(scene, 1, 'quarter')} end={l(2) + 60} tex={T`WD = \dfrac{1}{4}\,VD`} />
      <Eq x={1120} y={650} start={wf(scene, 1, 'one half')} end={l(2) + 60} tex={T`QD = \dfrac{1}{2}\,VD`} color="#12994a" />
      {/* L3 */}
      <EqSplit x={RX} y={270} end={l(3) + 45} parts={[[T`32`, bigT], [T`\times \dfrac{9}{8}`, wf(scene, 2, 'nine')], [T`\times \dfrac{1}{2}`, wf(scene, 2, 'half')], [T`= 18`, wf(scene, 2, 'eighteen')]]} />
      {/* L4 */}
      <Eq x={RX} y={270} start={oneT} end={l(4)} tex={T`\text{corner} = 1`} />
      <Eq x={RX} y={375} start={qtrT} end={l(4)} tex={T`32 \times \dfrac{1}{8} \times \dfrac{1}{4} = 1`} />
      <EqSplit x={RX} y={500} end={l(4) + 45} lastColor="#12994a" parts={[[T`18`, wf(scene, 3, 'eighteen')], [T`- 1`, wf(scene, 3, 'minus')], [T`- 1`, wf(scene, 3, 'minus', 0, 0, 1)], [T`= 16`, wf(scene, 3, 'sixteen')]]} />
      {/* L4, L5 */}
      <Eq x={RX} y={300} start={sixT} tex={T`32 - 16 = 16`} />
      <Eq x={RX} y={430} start={ratioT} end={exactT} tex={T`\dfrac{\text{smaller}}{\text{larger}} = ?`} size={64} />
      <Eq x={RX} y={430} start={exactT} tex={T`\dfrac{\text{smaller}}{\text{larger}} = 1`} size={64} color="#12994a" />
      <Chip x={RX + 300} y={650} center start={eqT} color={OK}>equal halves</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const stretchT = wf(scene, 0, 'stretch');
  const trimT = wf(scene, 0, 'trim');
  const g = GS;
  return (
    <>
      <Svg>
        <Pyr g={g} />
        <Seg a="X" b="Y" g={g} color={AMB} w={6} dash="14 11" start={stretchT} />
        <Poly pts={['Q', 'X', 'D']} g={g} fill="rgba(12,194,129,0.14)" start={stretchT} fade={14} />
        <Poly pts={['Q', 'D', 'Y']} g={g} fill="rgba(12,194,129,0.14)" start={stretchT} fade={14} />
        <Poly pts={['Q', 'X', 'Y']} g={g} fill="rgba(12,194,129,0.10)" start={stretchT} fade={14} />
        <Seg a="Q" b="X" g={g} color={OK} w={6} start={stretchT} />
        <Seg a="Q" b="Y" g={g} color={OK} w={6} start={stretchT} />
        <Seg a="Q" b="D" g={g} color={OK} w={6} start={stretchT} />
        <Seg a="X" b="D" g={g} color={OK} w={6} start={stretchT} />
        <Seg a="D" b="Y" g={g} color={OK} w={6} start={stretchT} />
        <Poly pts={CORNER_X} g={g} fill={RT} stroke={RED} w={5} start={trimT} fade={12} />
        <Poly pts={CORNER_Y} g={g} fill={RT} stroke={RED} w={5} start={trimT} fade={12} />
      </Svg>
      <Win from={stretchT}>
        <div style={{ position: 'absolute', left: 1130, top: 250, width: 740, boxSizing: 'border-box', background: '#fff', border: `5px solid ${OK}`, borderRadius: 28, padding: '16px 32px', fontSize: 54, fontWeight: 900, lineHeight: 1.2, color: '#12994a' }}>Stretch the cut into one simple tetrahedron</div>
      </Win>
      <Win from={trimT}>
        <div style={{ position: 'absolute', left: 1130, top: 520, width: 740, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 28, padding: '16px 32px', fontSize: 54, fontWeight: 900, lineHeight: 1.2, color: RED }}>then trim the corners that poke out</div>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Slice with care, and see you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-extend': Extend,
  'sol1-q': SolQ,
  'sol1-vol': Vol,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the pyramid with the three midpoints and the faint triangle. No cut, no answer.
const ln = (a: string, b: string, c: string, w = 9, dash?: string) => (
  <line x1={PTS[a][0]} y1={PTS[a][1]} x2={PTS[b][0]} y2={PTS[b][1]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RED }}>5/27?</span>, 'Look Again']}>
    <svg width={660} height={560} viewBox="575 262 650 520">
      <polygon points="616,605 987,524 1184,675 813,756" fill="rgba(51,51,51,0.06)" />
      {ln('A', 'B', HID, 8, '16 12')}
      {ln('B', 'C', HID, 8, '16 12')}
      {ln('B', 'V', HID, 8, '16 12')}
      {ln('A', 'D', INK)}
      {ln('D', 'C', INK)}
      {ln('V', 'A', INK)}
      {ln('V', 'C', INK)}
      {ln('V', 'D', INK)}
      <polygon points="801,565 1085,600 758,450" fill="rgba(245,159,10,0.38)" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
      {['M', 'N', 'K'].map((n) => <circle key={n} cx={PTS[n][0]} cy={PTS[n][1]} r={17} fill={AMB} stroke="#fff" strokeWidth={5} />)}
    </svg>
  </ThumbFrame>
);
