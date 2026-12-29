import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Confetti } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-sticks-two-rays';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = C.ink;
const R = C.red;
const GRN = C.primary; // the wedge angle (given)
const BLUE = C.blue; // two wedge angles
const AMB = '#d98200'; // three wedge angles
const GREY = '#6b7280'; // the angles at A and B that are not in a pair
const VIO = C.violet; // x
const OK = C.green;
const RAY = '#c3c9d6';
const PX = 1050; // right panel
const PW = 830;

// ---------- figures (stage px, measured by verify.py) ----------
type Fig = Record<'O' | 'A' | 'B' | 'C' | 'D', Pt>;
type K = keyof Fig;
const F1: Fig = { O: [160, 581], A: [396, 581], B: [596, 456], C: [797, 581], D: [900, 369] }; // off-scale
const F2: Fig = { O: [160, 595], A: [413, 595], B: [617, 447], C: [822, 595], D: [900, 355] }; // true
const F3: Fig = { O: [160, 610], A: [433, 610], B: [643, 434], C: [853, 610], D: [900, 340] }; // variant, off-scale
const F4: Fig = { O: [160, 634], A: [484, 634], B: [692, 386], C: [900, 634], D: [844, 316] }; // variant, true
const STICKS = ['OA', 'AB', 'BC', 'CD'];
const loEnd = (g: Fig): Pt => [960, g.O[1]];
const upEnd = (g: Fig): Pt => {
  const d = Math.hypot(g.D[0] - g.O[0], g.D[1] - g.O[1]);
  return [g.D[0] + (60 * (g.D[0] - g.O[0])) / d, g.D[1] + (60 * (g.D[1] - g.O[1])) / d];
};

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of word `skip` of the nth spoken `phrase` in line i (words.json); throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last word of line i (the chime goes here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(L(s, i) + s.lines[i].frames - 4, L(s, i) + ws[ws.length - 1][1] + 14);
};
const pulseAt = (f: number, s: number, dur = 26) => (f <= s || f >= s + dur ? 0 : Math.sin((Math.PI * (f - s)) / dur));

// ---------- primitives ----------
const Lab: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 52, color = INK, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1, textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>{children}</div>
  );

/** Angle at v between the directions to a and b: an arc plus a chip, `d` px along the bisector or at v + `off` (with a leader line). */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; chip?: React.ReactNode; d?: number; off?: Pt; pulse?: number; size?: number }> = ({ v, a, b, r, color, o = 1, chip, d = 110, off, pulse = 0, size = 48 }) => {
  if (o <= 0) return null;
  const ta = Math.atan2(a[1] - v[1], a[0] - v[0]);
  let da = Math.atan2(b[1] - v[1], b[0] - v[0]) - ta;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da <= -Math.PI) da += 2 * Math.PI;
  const on = (q: number, t: number): Pt => [v[0] + q * Math.cos(t), v[1] + q * Math.sin(t)];
  const p0 = on(r, ta);
  const p1 = on(r, ta + da);
  const m = on(r, ta + da / 2);
  const c: Pt = off ? [v[0] + off[0], v[1] + off[1]] : on(d, ta + da / 2);
  return (
    <>
      <Stage>
        <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${da > 0 ? 1 : 0} ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={8 + 5 * pulse} strokeLinecap="round" opacity={o} />
        {chip !== undefined && off && <line x1={m[0]} y1={m[1]} x2={c[0]} y2={c[1]} stroke={color} strokeWidth={4} opacity={o * 0.8} />}
      </Stage>
      {chip !== undefined && (
        <div style={{ position: 'absolute', left: c[0], top: c[1], transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * o + 0.18 * pulse})`, opacity: o, background: '#fff', border: `5px solid ${color}`, color, borderRadius: 999, padding: '1px 9px', minWidth: size * 0.75, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.12, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>{chip}</div>
      )}
    </>
  );
};

const Tri: React.FC<{ g: Fig; k: string; color: string; o: number }> = ({ g, k, color, o }) =>
  o <= 0 ? null : <Stage><polygon points={k.split('').map((c) => g[c as K].join(',')).join(' ')} fill={color} opacity={0.24 * o} /></Stage>;

/** A thick see-through highlight that draws itself from a to b. */
const Glow: React.FC<{ a: Pt; b: Pt; p: number; o?: number; color?: string }> = ({ a, b, p, o = 1, color = GRN }) =>
  p <= 0 || o <= 0 ? null : <Stage><line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={26} strokeLinecap="round" opacity={0.32 * o} /></Stage>;

/** Two rays, four sticks, equal marks, letters and the wedge angle at O. `lit` = a 0-1 highlight per stick. */
const Base: React.FC<{ g: Fig; wedge: string; ticks?: number[]; lit?: number[]; size?: number }> = ({ g, wedge, ticks = [1, 1, 1, 1], lit = [0, 0, 0, 0], size = 52 }) => {
  const off: Record<K, Pt> = { O: [-6, 58], A: [0, 58], B: [-34, -46], C: [0, 58], D: [6, -56] };
  return (
    <>
      <Stage>
        {[loEnd(g), upEnd(g)].map((e, i) => <line key={i} x1={g.O[0]} y1={g.O[1]} x2={e[0]} y2={e[1]} stroke={RAY} strokeWidth={8} strokeLinecap="round" />)}
        {STICKS.map((s, i) => {
          const [a, b] = [g[s[0] as K], g[s[1] as K]];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const n: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
          const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          return (
            <g key={s}>
              {lit[i] > 0.01 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.primary} strokeWidth={28} strokeLinecap="round" opacity={0.45 * lit[i]} />}
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={10} strokeLinecap="round" />
              <line x1={m[0] - n[0] * 20} y1={m[1] - n[1] * 20} x2={m[0] + n[0] * 20} y2={m[1] + n[1] * 20} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={ticks[i]} />
            </g>
          );
        })}
        {(Object.keys(off) as K[]).map((k) => <circle key={k} cx={g[k][0]} cy={g[k][1]} r={13} fill={INK} stroke="#fff" strokeWidth={4} />)}
      </Stage>
      {(Object.keys(off) as K[]).map((k) => <Lab key={k} x={g[k][0] + off[k][0]} y={g[k][1] + off[k][1]} size={size}>{k}</Lab>)}
      <Ang v={g.O} a={loEnd(g)} b={upEnd(g)} r={84} color={GRN} />
      <Lab x={g.O[0] + 104} y={g.O[1] + 58} size={size} color={GRN}>{wedge}</Lab>
    </>
  );
};

/** The angles found along the chain. on[key] = the frame it appears (missing = not shown). */
type Key = 'B1' | 'A0' | 'A1' | 'C1' | 'B0' | 'B2' | 'D1';
type Spec = { v: K; a: K; b: K; r: number; color: string; off?: Pt; d?: number };
const SPEC: Record<Key, Spec> = {
  B1: { v: 'B', a: 'O', b: 'A', r: 52, color: GRN, off: [-150, -95] },
  A0: { v: 'A', a: 'O', b: 'B', r: 58, color: GREY, off: [-95, -105] },
  A1: { v: 'A', a: 'B', b: 'C', r: 58, color: BLUE, off: [85, 112] },
  C1: { v: 'C', a: 'B', b: 'A', r: 58, color: BLUE, off: [-85, 112] },
  B0: { v: 'B', a: 'A', b: 'C', r: 52, color: GREY, d: 100 },
  B2: { v: 'B', a: 'C', b: 'D', r: 52, color: AMB, d: 116 },
  D1: { v: 'D', a: 'B', b: 'C', r: 58, color: AMB, off: [-105, -100] },
};
const TIGHT: Partial<Record<Key, Partial<Spec>>> = { B2: { r: 42, d: 102 }, D1: { r: 40 } }; // triangle BCD is narrow in F4
const V18: Record<Key, number> = { B1: 18, A0: 144, A1: 36, C1: 36, B0: 108, B2: 54, D1: 54 };
const V25: Partial<Record<Key, number>> = { B1: 25, C1: 50, B2: 75, D1: 75 };
const Angles: React.FC<{ g: Fig; vals?: Partial<Record<Key, number>>; on: Partial<Record<Key, number>>; off?: Partial<Record<Key, number>>; pulses?: Partial<Record<Key, number>>; red?: Key[] }> = ({ g, vals = V18, on, off = {}, pulses = {}, red = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {(Object.keys(on) as Key[]).map((k) => {
        const s = { ...SPEC[k], ...(g === F4 ? TIGHT[k] : {}) };
        return <Ang key={k} v={g[s.v]} a={g[s.a]} b={g[s.b]} r={s.r} color={red.includes(k) ? R : s.color} off={s.off} d={s.d} chip={`${vals[k]}°`} o={ease(f, on[k]!, 10) * (1 - ease(f, off[k] ?? INF, 10))} pulse={pulseAt(f, pulses[k] ?? INF)} />;
      })}
    </>
  );
};

/** x = angle BCD. Inside the angle before the pause; beside stick CD afterwards (the inside fills up with found angles). */
const Goal: React.FC<{ g: Fig; o?: number; chip?: string; inside?: boolean; pulse?: number; reveal?: number; value?: string; off?: Pt }> = ({ g, o = 1, chip = 'x', inside, pulse = 0, reveal = INF, value, off = [118, -48] }) => {
  const f = useCurrentFrame();
  const hit = f >= reveal;
  return <Ang v={g.C} a={g.B} b={g.D} r={64} color={hit ? OK : VIO} o={o} chip={hit ? value : chip} d={122} off={inside ? undefined : off} pulse={hit ? pulseAt(f, reveal, 30) * 1.4 : pulse} />;
};

const NotScale: React.FC<{ pulse?: number }> = ({ pulse = 0 }) => (
  <div style={{ position: 'absolute', left: 90, top: 170, fontSize: 48, fontWeight: 800, color: '#6b7280', fontStyle: 'italic', transform: `scale(${1 + 0.1 * pulse})`, transformOrigin: '0 50%' }}>not drawn to scale</div>
);

type Part = [string, number, string?];
/** Parts of one KaTeX row, each shown when it is said. */
const Eq: React.FC<{ x?: number; y: number; parts: Part[]; end?: number; size?: number }> = ({ x = PX, y, parts, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end + 10) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, alignItems: 'baseline', whiteSpace: 'nowrap', opacity: 1 - ease(f, end, 10) }}>
      {parts.map(([t, s, color], i) => (
        <span key={i} style={{ marginLeft: /^[+-]/.test(t) ? -14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}><Tex tex={/^[+-]/.test(t) ? `{}${t}` : t} size={size} color={color ?? INK} /></span>
      ))}
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = PX, y, start, end = INF, size = 50, color = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 10) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', lineHeight: 1.25, opacity: ease(f, start, 10) * (1 - ease(f, end, 10)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>;
};

const Card: React.FC<{ y: number; start?: number; end?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, start = -99, end = INF, border, style, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 10) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: PW, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 34px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end, 10)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)`, ...style }}>{children}</div>
  );
};

const CHOICES = ['36', '54', '72', '90', '108'];
const QY = 118;
const CY = 374;
const ChoiceRow: React.FC<{ pulse?: number }> = ({ pulse = 0 }) => (
  <div style={{ position: 'absolute', left: PX, top: CY, width: PW, display: 'flex', justifyContent: 'space-between', transform: `scale(${1 + 0.03 * pulse})` }}>
    {CHOICES.map((c, i) => (
      <div key={c} style={{ width: 160, boxSizing: 'border-box', textAlign: 'center', background: C.card, borderRadius: 18, padding: '7px 0', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
        {c}
      </div>
    ))}
  </div>
);

const NOWRAP = { whiteSpace: 'nowrap' } as const;
/** A highlight sweep that never changes the text weight, so the card doesn't re-wrap. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const Q: React.FC<{ m?: [number, number, number] }> = ({ m = [INF, INF, INF] }) => (
  <Card y={QY}>
    <div style={NOWRAP}><Hl on={m[0]}>The two rays from O form an 18°</Hl></div>
    <div style={NOWRAP}><Hl on={m[0]}>angle,</Hl> and <Hl on={m[1]}>OA = AB = BC = CD.</Hl></div>
    <div style={NOWRAP}><Hl on={m[2]}>What is the value of <i>x</i>?</Hl></div>
  </Card>
);
const VQ: React.FC = () => (
  <Card y={QY}>
    <div style={NOWRAP}>Now the rays form a <b style={{ color: '#0a9e69' }}>25°</b> angle,</div>
    <div style={NOWRAP}>and OA = AB = BC = CD.</div>
    <div style={NOWRAP}>What is angle BCD?</div>
  </Card>
);

const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 105, top: y - 105, width: 210, height: 210, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- question ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a = wf(s, 0, 'four');
  const step = (wf(s, 0, 'two rays') - a) / 4;
  const q = wf(s, 0, 'angle at c');
  return (
    <>
      <Base g={F1} wedge="18°" lit={[0, 1, 2, 3].map((i) => pulseAt(f, a + i * step, 34))} />
      <Goal g={F1} inside chip="?" o={ease(f, q, 8)} pulse={pulseAt(f, q + 6)} />
      <NotScale />
      <div style={{ position: 'absolute', left: PX, top: 270, width: PW, fontSize: 92, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, 4, 12) }}>
        4 equal sticks.
        <div style={{ opacity: ease(f, wf(s, 0, "what's"), 10) }}>What's the angle <span style={{ color: VIO }}>at C?</span></div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const o1 = wf(s, 1, 'two rays');
  const ac = wf(s, 2, 'a and c');
  const bd = wf(s, 2, 'b and d');
  const off = 1 - ease(f, L(s, 3), 10);
  const ray = 1 - ease(f, L(s, 2), 10);
  const lit = (['o a', 'a b', 'b c', 'c d']).map((p) => wf(s, 3, p));
  const x = wf(s, 4, 'angle b c d');
  const ring = (k: K, at: number) => <circle key={k} cx={F1[k][0]} cy={F1[k][1]} r={27} fill="none" stroke={BLUE} strokeWidth={7} opacity={ease(f, at, 8) * off} />;
  return (
    <>
      <Glow a={F1.O} b={loEnd(F1)} p={ease(f, o1, 24)} o={ray} />
      <Glow a={F1.O} b={upEnd(F1)} p={ease(f, o1, 24)} o={ray} />
      <Glow a={F1.O} b={loEnd(F1)} p={ease(f, ac, 14)} o={off} color={BLUE} />
      <Glow a={F1.O} b={upEnd(F1)} p={ease(f, bd, 14)} o={off} color={BLUE} />
      <Base g={F1} wedge="18°" lit={lit.map((t) => pulseAt(f, t, 40))} />
      <Stage>{ring('A', ac)}{ring('C', ac)}{ring('B', bd)}{ring('D', bd)}</Stage>
      <Goal g={F1} inside o={ease(f, x, 10)} pulse={pulseAt(f, wf(s, 4, 'marked x', 1))} />
      <NotScale />
      <Q m={[o1, lit[0], wf(s, 4, 'what is')]} />
      <ChoiceRow pulse={pulseAt(f, wf(s, 4, 'the choices'))} />
      <Note y={510} start={wf(s, 4, 'marked x', 1)} size={60} color={VIO}><i>x</i> = angle BCD</Note>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t = [wf(s, 0, 'o a b'), wf(s, 0, 'a b c'), wf(s, 0, 'b c d')];
    const cols = [GRN, BLUE, AMB];
  const cb = wf(s, 1, 'c b');
  const cd = wf(s, 1, 'c d');
  const ends = [t[1], t[2], cb];
  return (
    <>
      {['OAB', 'ABC', 'BCD'].map((k, i) => <Tri key={k} g={F1} k={k} color={cols[i]} o={ease(f, t[i], 8) * (1 - ease(f, ends[i], 8))} />)}
      <Glow a={F1.C} b={F1.B} p={ease(f, cb, 12)} color={VIO} />
      <Glow a={F1.C} b={F1.D} p={ease(f, cd, 12)} color={VIO} />
      <Base g={F1} wedge="18°" />
      <Goal g={F1} inside pulse={pulseAt(f, wf(s, 1, 'angle at c'))} />
      <NotScale pulse={pulseAt(f, wf(s, 1, 'not drawn'), 34)} />
      <Q />
      <ChoiceRow />
      <Note y={510} start={wf(s, 0, 'two equal sides')}>3 triangles with 2 equal sides:</Note>
      {['OAB', 'ABC', 'BCD'].map((k, i) => <Note key={k} x={PX + i * 250} y={590} start={t[i]} size={64} color={['#0a9e69', BLUE, AMB][i]}>{k}</Note>)}
      <Note y={710} start={wf(s, 1, 'goal')} size={54} color={VIO}>Goal: angle between CB and CD</Note>
    </>
  );
};

const makePause = (g: Fig, wedge: string, chip: string, card: React.ReactNode): SceneComponent => ({ scene }) => (
  <>
    <Base g={g} wedge={wedge} />
    <Goal g={g} inside chip={chip} />
    <NotScale />
    {card}
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.75)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={1465 / 0.75} y={458 / 0.75 + 260} tick={TICK} />
    </div>
  </>
);

// ---------- solution 1 ----------
const Tool: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const sides = ease(f, wf(s, 1, 'equal sides'), 8);
  const base = ease(f, wf(s, 1, 'base angles'), 8);
  return (
    <Card y={150} start={wf(s, 1, 'tool')} end={L(s, 3)} border={GRN} style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
      <svg width={300} height={210} viewBox="0 0 300 210" style={{ flex: 'none' }}>
        <polygon points="40,190 260,190 150,20" fill="rgba(12,194,129,0.12)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <g stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={sides}><line x1={81} y1={96} x2={109} y2={114} /><line x1={219} y1={96} x2={191} y2={114} /></g>
        <path d="M 84 190 A 44 44 0 0 0 63.9 153 M 216 190 A 44 44 0 0 1 236.1 153" fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={base} />
      </svg>
      <div style={{ fontWeight: 900 }}>
        <div style={{ opacity: sides }}>2 equal sides</div>
        <div style={{ opacity: base, color: '#0a9e69' }}>→ 2 equal<br />base angles</div>
      </div>
    </Card>
  );
};

const Sol1First: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tri = wf(s, 2, 'triangle');
  return (
    <>
      <Tri g={F2} k="OAB" color={GRN} o={ease(f, tri, 10) * (1 - ease(f, L(s, 5), 10))} />
      <Glow a={F2.O} b={F2.C} p={ease(f, wf(s, 5, 'straight'), 16)} />
      <Base g={F2} wedge="18°" lit={[pulseAt(f, wf(s, 2, 'o a equal'), 40), pulseAt(f, wf(s, 2, 'to a b', 1), 40), 0, 0]} />
      <Goal g={F2} />
      <Angles g={F2} on={{ B1: wf(s, 2, 'eighteen'), A0: wf(s, 4, 'one hundred forty four'), A1: wf(s, 5, 'thirty six') }} pulses={{ B1: wf(s, 4, 'eighteen', 0, 1) }} />
      <Tool s={s} />
      <Eq y={150} parts={[[T`\angle O + \angle A + \angle B`, wf(s, 3, "triangle's")], [T`= 180^\circ`, wf(s, 3, 'one hundred eighty')]]} />
      <Eq y={270} parts={[[T`180^\circ`, wf(s, 4, 'one hundred eighty')], [T`- 18^\circ`, wf(s, 4, 'eighteen')], [T`- 18^\circ`, wf(s, 4, 'eighteen', 0, 1)], [T`= 144^\circ`, wf(s, 4, 'one hundred forty four'), GREY]]} />
      <Note y={400} start={wf(s, 5, 'straight')}>O, A, C: a straight line</Note>
      <Eq y={480} parts={[[T`180^\circ`, wf(s, 5, 'one hundred eighty')], [T`- 144^\circ`, wf(s, 5, 'one hundred forty four')], [T`= 36^\circ`, wf(s, 5, 'thirty six'), BLUE]]} />
    </>
  );
};

const Sol1Second: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c36 = wf(s, 0, 'thirty six');
  return (
    <>
      <Tri g={F2} k="ABC" color={BLUE} o={ease(f, wf(s, 0, 'triangle'), 10)} />
      <Base g={F2} wedge="18°" lit={[0, pulseAt(f, wf(s, 0, 'a b equals'), 40), pulseAt(f, wf(s, 0, 'equals b c', 1), 40), 0]} />
      <Goal g={F2} />
      <Angles g={F2} on={{ B1: -99, A1: -99, C1: c36, B0: wf(s, 1, 'one hundred eight') }} pulses={{ A1: wf(s, 0, 'angle b a c') }} />
      <Eq y={210} parts={[[T`\angle BCA`, wf(s, 0, 'angle b c a')], [T`= \angle BAC`, wf(s, 0, 'angle b a c')], [T`= 36^\circ`, c36, BLUE]]} />
      <Eq y={350} parts={[[T`180^\circ`, wf(s, 1, 'one hundred eighty')], [T`- 36^\circ`, wf(s, 1, 'thirty six')], [T`- 36^\circ`, wf(s, 1, 'thirty six', 0, 1)], [T`= 108^\circ`, wf(s, 1, 'one hundred eight'), GREY]]} />
    </>
  );
};

const Sol1Third: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const line = wf(s, 0, 'line');
  const q = wf(s, 1, 'angle c b d');
  const b54 = wf(s, 2, 'fifty four');
  const ans = wf(s, 5, 'seventy two');
  const ch = wf(s, 5, 'choice c');
  return (
    <>
      <Confetti x={1165} y={670} start={ch} seed={18} />
      <Tri g={F2} k="BCD" color={AMB} o={ease(f, wf(s, 3, 'triangle'), 10)} />
      <Glow a={F2.O} b={F2.D} p={ease(f, line, 30)} o={1 - ease(f, L(s, 3), 10)} />
      <Base g={F2} wedge="18°" lit={[0, 0, pulseAt(f, wf(s, 3, 'b c equals'), 40), pulseAt(f, wf(s, 3, 'equals c d', 1), 40)]} />
      <Ang v={F2.B} a={F2.C} b={F2.D} r={52} color={AMB} chip="?" d={116} o={ease(f, q, 8) * (f < b54 ? 1 : 0)} />
      <Angles g={F2} on={{ B1: -99, A1: -99, C1: -99, B0: -99, B2: b54, D1: wf(s, 3, 'fifty four') }} off={{ A1: L(s, 1), C1: L(s, 1) }} pulses={{ B1: wf(s, 1, 'eighteen'), B0: wf(s, 1, 'one hundred eight') }} />
      <Goal g={F2} reveal={ans} value="72°" pulse={pulseAt(f, wf(s, 4, 'angle b c d'))} />
      <Note y={130} start={wf(s, 0, 'straight')}>O, B, D: a straight line</Note>
      <Eq y={210} parts={[[T`18^\circ`, wf(s, 2, 'eighteen')], [T`+ 108^\circ`, wf(s, 2, 'one hundred eight')], [T`= 126^\circ`, wf(s, 2, 'one hundred twenty six')]]} />
      <Eq y={310} parts={[[T`180^\circ`, wf(s, 2, 'one hundred eighty')], [T`- 126^\circ`, wf(s, 2, 'minus that')], [T`= 54^\circ`, b54, AMB]]} />
      <Eq y={440} parts={[[T`180^\circ`, wf(s, 4, 'one hundred eighty')], [T`- 54^\circ`, wf(s, 4, 'fifty four')], [T`- 54^\circ`, wf(s, 4, 'fifty four', 0, 1)], [T`= 72^\circ`, ans, '#159a47']]} />
      <Badge x={1165} y={670} start={ch}>C</Badge>
      <Note x={1310} y={630} start={ch} size={64} color="#159a47"><span style={{ background: C.bg, borderRadius: 16, padding: '4px 12px' }}>72° is choice C</span></Note>
      <Chime start={lineEnd(s, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
const GEN = { Q: [130, 690] as Pt, R: [610, 690] as Pt, P: [300, 300] as Pt, X: [930, 690] as Pt };
const Sol2Fact: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const { Q: q, R: r, P: p, X: x } = GEN;
  const out = ease(f, wf(s, 1, 'outside angle'), 10);
  const far = ease(f, wf(s, 1, 'two far', 1), 10);
  const nb = ease(f, wf(s, 2, 'neighbor'), 10);
  const ext = ease(f, wf(s, 1, 'stretch'), 24);
  const pl = pulseAt(f, wf(s, 2, 'two far', 1));
  return (
    <>
      <Stage>
        <polygon points={[q, r, p].map((v) => v.join(',')).join(' ')} fill="rgba(60,131,246,0.08)" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {ext > 0 && <line x1={r[0]} y1={r[1]} x2={r[0] + (x[0] - r[0]) * ext} y2={r[1]} stroke={INK} strokeWidth={10} strokeLinecap="round" />}
      </Stage>
      <Ang v={p} a={q} b={r} r={60} color={BLUE} o={far} chip="far" d={130} pulse={pl} />
      <Ang v={q} a={p} b={r} r={60} color={BLUE} o={far} chip="far" d={150} pulse={pl} />
      <Ang v={r} a={p} b={q} r={60} color={GREY} o={nb} chip="neighbor" off={[-120, 100]} pulse={pulseAt(f, wf(s, 2, 'same neighbor', 1))} />
      <Ang v={r} a={x} b={p} r={76} color={GRN} o={out} chip="outside" d={185} pulse={pulseAt(f, wf(s, 2, 'outside angle'))} />
      <Eq y={170} size={64} parts={[[T`\text{outside}`, wf(s, 1, 'outside angle'), '#0a9e69'], [T`= \text{far} + \text{far}`, wf(s, 1, 'two far', 1), BLUE]]} />
      <Note y={310} start={wf(s, 2, 'why')}>Why?</Note>
      <Eq y={400} size={56} parts={[[T`\text{outside} + \text{neighbor}`, wf(s, 2, 'neighbor')], [T`= 180^\circ`, wf(s, 2, 'one hundred eighty')]]} />
      <Eq y={510} size={56} parts={[[T`\text{far} + \text{far}`, wf(s, 2, 'two far', 1)], [T`+ \text{neighbor}`, wf(s, 2, 'plus that')], [T`= 180^\circ`, wf(s, 2, 'plus that') + 8]]} />
    </>
  );
};

/** The landing angles in a row, one wedge step apart. */
const Steps: React.FC<{ y: number; vals: [number, number, number]; add: string; on: [number, number, number]; addOn: [number, number]; end?: number }> = ({ y, vals, add, on, addOn, end = INF }) => {
  const f = useCurrentFrame();
  if (f < on[0] || f >= end + 10) return null;
  const chip = (i: number) => <div style={{ opacity: ease(f, on[i], 8), background: '#fff', border: `6px solid ${[GRN, BLUE, AMB][i]}`, color: ['#0a9e69', BLUE, AMB][i], borderRadius: 999, padding: '4px 20px', fontSize: 64, fontWeight: 900 }}>{vals[i]}°</div>;
  const plus = (i: number) => <div style={{ opacity: ease(f, addOn[i], 8), fontSize: 50, fontWeight: 900, color: GREY }}>{add} →</div>;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end, 10) }}>
      {chip(0)}{plus(0)}{chip(1)}{plus(1)}{chip(2)}
    </div>
  );
};

const Sol2Chain: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a36 = wf(s, 0, 'thirty six');
  const p = [wf(s, 4, 'at eighteen', 1), wf(s, 4, 'thirty six'), wf(s, 4, 'fifty four')] as [number, number, number];
  const add = wf(s, 4, 'eighteen steeper');
  const b54 = wf(s, 2, 'fifty four');
  return (
    <>
      <Tri g={F2} k="OAB" color={GRN} o={ease(f, wf(s, 0, 'triangle'), 10) * (1 - ease(f, L(s, 1), 10))} />
      <Tri g={F2} k="OBC" color={BLUE} o={ease(f, wf(s, 2, 'triangle'), 10) * (1 - ease(f, L(s, 3), 10))} />
      <Tri g={F2} k="BCD" color={AMB} o={ease(f, L(s, 3), 10)} />
      <Glow a={F2.A} b={F2.C} p={ease(f, wf(s, 0, 'outside'), 14)} o={1 - ease(f, L(s, 1), 10)} />
      <Glow a={F2.B} b={F2.D} p={ease(f, wf(s, 2, 'outside'), 14)} o={1 - ease(f, L(s, 3), 10)} />
      <Base g={F2} wedge="18°" lit={[pulseAt(f, wf(s, 0, 'o a equals'), 40), Math.max(pulseAt(f, wf(s, 0, 'equals a b', 1), 40), pulseAt(f, wf(s, 1, 'a b equals'), 40)), Math.max(pulseAt(f, wf(s, 1, 'equals b c', 1), 40), pulseAt(f, wf(s, 3, 'b c equals'), 40)), pulseAt(f, wf(s, 3, 'equals c d', 1), 40)]} />
      <Goal g={F2} reveal={wf(s, 5, 'seventy two')} value="72°" />
      <Angles g={F2} on={{ B1: wf(s, 0, 'at b', 1), A1: a36, C1: wf(s, 1, 'thirty six'), B2: b54, D1: wf(s, 3, 'fifty four') }} pulses={{ B1: p[0], C1: p[1], D1: p[2] }} />
      <Eq y={150} end={L(s, 4)} parts={[[T`18^\circ + 18^\circ`, wf(s, 0, 'outside')], [T`= 36^\circ`, a36, BLUE]]} />
      <Eq y={270} end={L(s, 4)} parts={[[T`18^\circ`, wf(s, 2, 'eighteen')], [T`+ 36^\circ`, wf(s, 2, 'thirty six')], [T`= 54^\circ`, b54, AMB]]} />
      <Steps y={150} vals={[18, 36, 54]} add="+18" on={p} addOn={[add, add]} />
      <Eq y={310} parts={[[T`54^\circ`, wf(s, 5, 'fifty four'), AMB], [T`+ 54^\circ`, wf(s, 5, 'plus fifty four'), AMB], [T`= 108^\circ`, wf(s, 5, 'one hundred eight')]]} />
      <Eq y={420} parts={[[T`180^\circ`, wf(s, 5, 'one hundred eighty')], [T`- 108^\circ`, wf(s, 5, 'minus that')], [T`= 72^\circ`, wf(s, 5, 'seventy two'), '#159a47']]} />
      <Card y={560} start={wf(s, 6, 'equal sticks')} border={VIO} style={{ fontWeight: 900 }}>
        Equal sticks zigzag?
        <div style={{ color: VIO, opacity: ease(f, wf(s, 6, 'climbs'), 8) }}>Climb the chain!</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ letter: string; value: string; start: number; end: number }> = ({ letter, value, start, end }) => (
  <Card y={130} start={start} end={end} border={R} style={{ width: 520, display: 'flex', alignItems: 'center', gap: 26, padding: '12px 30px', fontSize: 92, fontWeight: 900, lineHeight: 1.1 }}>
    <span style={{ color: C.muted, fontSize: 64 }}>{letter}</span>
    {value}
    <svg width={70} height={70} viewBox="0 0 54 54" style={{ marginLeft: 'auto' }}>
      <circle cx={27} cy={27} r={27} fill={R} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  </Card>
);

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const e = [L(s, 1), L(s, 2), L(s, 3), INF];
  const ray = wf(s, 0, 'the ray', 1);
  const cd = wf(s, 0, 'stick c d');
  const b = wf(s, 1, 'base angle');
  const [d36, d54] = [wf(s, 2, 'thirty six'), wf(s, 2, 'fifty four')];
  const [e54, e180] = [wf(s, 3, 'two fifty'), wf(s, 3, 'one hundred eighty')];
  return (
    <>
      <Glow a={F2.C} b={F2.A} p={ease(f, ray, 14)} o={1 - ease(f, e[0], 10)} color={R} />
      <Glow a={F2.C} b={F2.D} p={ease(f, cd, 14)} o={1 - ease(f, e[0], 10)} color={OK} />
      <Tri g={F2} k="BCD" color={AMB} o={ease(f, wf(s, 1, 'triangle'), 10)} />
      <Base g={F2} wedge="18°" />
      <Goal g={F2} reveal={-99} value="72°" />
      <Angles g={F2} red={['C1']} on={{ C1: wf(s, 0, 'angle b c a') }} off={{ C1: e[0] }} />
      <Angles g={F2} red={['D1']} on={{ D1: b }} off={{ D1: e[1] }} />
      <Angles g={F2} on={{ C1: d36, D1: d54 }} off={{ C1: e[2], D1: e[2] }} />
      <Angles g={F2} on={{ B2: e54, D1: e54 }} />
      <Trap letter="A" value="36" start={L(s, 0)} end={e[0]} />
      <Note y={310} start={wf(s, 0, 'angle b c a')} end={e[0]} color={R}>That's angle BCA.</Note>
      <Note y={385} start={ray} end={e[0]}>It uses the ray,</Note>
      <Note y={450} start={ray} end={e[0]}>not stick CD.</Note>
      <Trap letter="B" value="54" start={e[0]} end={e[1]} />
      <Note y={310} start={b} end={e[1]} color={R}>Stopped at a base angle<br />of triangle BCD.</Note>
      <Trap letter="D" value="90" start={e[1]} end={e[2]} />
      <Eq y={310} end={e[2]} parts={[[T`36^\circ`, d36], [T`+ 54^\circ`, d54], [T`= 90^\circ`, d54 + 6]]} />
      <Note y={420} start={d54 + 6} end={e[2]} color={R}>Adding them is not a rule<br />for angle BCD!</Note>
      <Trap letter="E" value="108" start={e[2]} end={INF} />
      <Eq y={310} parts={[[T`54^\circ + 54^\circ`, e54], [T`= 108^\circ`, e54 + 12]]} />
      <Note y={420} start={wf(s, 3, 'never')} color={R}>One step is missing:</Note>
      <Eq y={500} parts={[[T`180^\circ - 108^\circ`, e180, '#159a47']]} />
    </>
  );
};

// ---------- your turn ----------
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const st = wf(s, 0, 'four equal sticks');
  const q = wf(s, 0, 'angle b c d');
  return (
    <>
      <Glow a={F3.O} b={loEnd(F3)} p={ease(f, wf(s, 0, 'wedge'), 18)} o={1 - ease(f, wf(s, 0, 'find'), 10)} />
      <Glow a={F3.O} b={upEnd(F3)} p={ease(f, wf(s, 0, 'wedge'), 18)} o={1 - ease(f, wf(s, 0, 'find'), 10)} />
      <Base g={F3} wedge="25°" lit={[0, 1, 2, 3].map((i) => pulseAt(f, st + i * 8, 34))} />
      <Goal g={F3} inside chip="?" o={ease(f, q, 8)} pulse={pulseAt(f, q + 6)} />
      <NotScale />
      <VQ />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const n = [wf(s, 0, 'twenty five'), wf(s, 0, 'fifty'), wf(s, 0, 'seventy five')] as [number, number, number];
  const b75 = wf(s, 1, 'seventy five');
  const ans = wf(s, 3, 'thirty');
  return (
    <>
      <Confetti x={1465} y={670} start={ans} seed={30} />
      <Tri g={F4} k="BCD" color={AMB} o={ease(f, wf(s, 1, 'triangle'), 10)} />
      <Base g={F4} wedge="25°" />
      <Goal g={F4} chip="?" off={[72, -84]} reveal={ans} value="30°" />
      <Angles g={F4} vals={V25} on={{ B1: n[0], C1: n[1], D1: n[2], B2: b75 }} pulses={{ D1: b75 }} />
      <Steps y={150} vals={[25, 50, 75]} add="+25" on={n} addOn={[n[1], n[2]]} />
      <Eq y={310} parts={[[T`75^\circ + 75^\circ`, wf(s, 1, 'together'), AMB], [T`= 150^\circ`, wf(s, 1, 'one hundred fifty')]]} />
      <Eq y={420} parts={[[T`180^\circ`, wf(s, 2, 'one hundred eighty')], [T`- 150^\circ`, wf(s, 2, 'one hundred fifty')], [T`= 30^\circ`, ans, '#159a47']]} />
      <Badge x={1465} y={670} start={ans}>30°</Badge>
      <Chime start={lineEnd(s, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const z = wf(s, 0, 'zigzag');
  const m = wf(s, 1, 'each stick');
  const st = wf(s, 1, 'steeper');
  const step = (st - m) / 2;
  const on = [m, m + step, st] as [number, number, number];
  return (
    <>
      <Base g={F2} wedge="18°" lit={[0, 1, 2, 3].map((i) => pulseAt(f, z + i * 8, 34))} />
      <Angles g={F2} on={{ B1: on[0], C1: on[1], D1: on[2] }} />
      <Card y={130} start={z} border={VIO} style={{ fontWeight: 900 }}>A zigzag of equal sticks</Card>
      <Steps y={280} vals={[18, 36, 54]} add="+18" on={on} addOn={[on[1], on[2]]} />
      <Note y={402} start={m} size={50}>One wedge angle steeper</Note>
      {(['sketch', 'label', 'climb'] as const).map((w, i) => (
        <Note key={w} y={500 + i * 84} start={wf(s, 2, w)} size={56} color={VIO}>{i + 1}. {['Sketch the sticks', 'Label each angle', 'Climb the chain'][i]}</Note>
      ))}
      <SignOff start={wf(s, 2, 'bye')} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(F1, '18°', 'x', <><Q /><ChoiceRow /></>),
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  'sol1-third': Sol1Third,
  'sol2-fact': Sol2Fact,
  'sol2-chain': Sol2Chain,
  traps: Traps,
  variant: Variant,
  try2: makePause(F3, '25°', '?', <VQ />),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the off-scale figure with "?" at C. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Wide', <span style={{ color: R }}>Is C?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 420 }}>
      <div style={{ position: 'absolute', left: -112 * 0.76, top: -240 * 0.76, width: 1920, height: 1080, transform: 'scale(0.76)', transformOrigin: '0 0' }}>
        <Base g={F1} wedge="18°" size={76} />
        <Ang v={F1.C} a={F1.B} b={F1.D} r={64} color={R} chip="?" d={124} size={62} />
      </div>
    </div>
  </ThumbFrame>
);
