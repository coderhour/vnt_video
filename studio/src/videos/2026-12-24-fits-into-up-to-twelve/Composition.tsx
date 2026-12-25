import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fits-into-up-to-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

/** Frame (scene-relative) a fraction t into line i. */
const q = (s: Scene, i: number, t = 0) => at(s, i, t);
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number, string?];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: col ?? color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={col ?? color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Fraction whose numerator / denominator show at their own frames. */
const Frac: React.FC<{ x: number; y: number; n: string; d: string; size: number; nAt: number; dAt: number; color?: string; bg?: string; end?: number }> = ({
  x, y, n, d, size, nAt, dAt, color = C.ink, bg, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < Math.min(nAt, dAt) || f >= end) return null;
  const barW = Math.max(n.length, d.length) * size * 0.62 + 24;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', background: bg, borderRadius: 36, padding: bg ? '18px 56px' : 0, opacity: 1 - ease(f, end - 7, 7), boxShadow: bg ? '0 16px 40px rgba(33,196,93,0.35)' : undefined }}>
      <span style={{ fontSize: size, fontWeight: 900, lineHeight: 1.1, color, opacity: ease(f, nAt, 8) }}>{n}</span>
      <span style={{ width: barW, height: Math.max(6, size / 14), borderRadius: 4, background: color, opacity: ease(f, nAt, 8) }} />
      <span style={{ fontSize: size, fontWeight: 900, lineHeight: 1.1, color, opacity: ease(f, dAt, 6) }}>{d}</span>
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number tiles ----------
type Kind = 'none' | 'back' | 'good' | 'purple' | 'grey' | 'dash' | 'amber';
const kindStyle = (k: Kind): React.CSSProperties => {
  switch (k) {
    case 'back': return { background: '#d8d2ff', color: '#d8d2ff', border: `6px solid ${VIO}` };
    case 'good': return { background: OK, color: '#fff', border: `6px solid ${OK}` };
    case 'purple': return { background: VIO, color: '#fff', border: `6px solid ${VIO}` };
    case 'amber': return { background: NEU, color: C.ink, border: `6px solid ${AMB}` };
    case 'grey': return { background: '#d5d9e4', color: '#9aa1b2', border: '6px solid #c3c8d6' };
    case 'dash': return { background: '#fff', color: C.ink, border: `6px dashed ${RED}` };
    default: return { background: NEU, color: C.ink, border: '6px solid #cfd4e2' };
  }
};

const TW = 108, GAP = 14, STEP = TW + GAP;
/** Strip of n tiles 1..n, centred at cx; `faceDown` hides the numbers, `lifts` = [index, from frame, label?]. */
const Strip: React.FC<{ cx: number; y: number; n?: number; scale?: number; start?: number; end?: number; faceDown?: boolean; lifts?: [number, number, string?][] }> = ({
  cx, y, n = 12, scale = 1, start = 0, end = INF, faceDown = false, lifts = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sw = n * TW + (n - 1) * GAP;
  return (
    <div style={{ position: 'absolute', left: cx - (sw * scale) / 2, top: y, width: sw, height: TW, display: 'flex', gap: GAP, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const lf = lifts.find(([t, from]) => t === i && f >= from);
        const lift = lf ? ease(f, lf[1], 8) : 0;
        const st = kindStyle(lf ? 'amber' : faceDown ? 'back' : 'none');
        return (
          <div key={i} style={{ width: TW, height: TW, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, ...st, transform: `translateY(${-lift * 36}px)`, boxShadow: lf ? '0 10px 22px rgba(245,159,10,0.45)' : 'none' }}>
            {lf ? lf[2] ?? i + 1 : i + 1}
          </div>
        );
      })}
    </div>
  );
};

const Mini: React.FC<{ x: number; y: number; s?: number; label: React.ReactNode; kind?: Kind; start: number; end?: number }> = ({ x, y, s = 80, label, kind = 'none', start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, ...kindStyle(kind),
      transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {label}
    </div>
  );
};

/** Table row: smaller number tile, its multiples (tiles at given frames) and the count. */
const TRow: React.FC<{ y: number; n: number; mult: number[]; tAt: number; mAt: number[]; cAt: number; s?: number; step?: number; end?: number; x0?: number; dim?: boolean }> = ({
  y, n, mult, tAt, mAt, cAt, s = 80, step = 90, end = INF, x0 = 100, dim = false,
}) => {
  const xm = x0 + s + 50;
  return (
    <>
      <Mini x={x0} y={y} s={s} label={n} kind={dim ? 'grey' : 'purple'} start={tAt} end={end} />
      {mult.map((m, k) => <Mini key={m} x={xm + k * step} y={y} s={s} label={m} kind={dim ? 'grey' : 'good'} start={mAt[k]} end={end} />)}
      <Label x={xm + mult.length * step + 20} y={y + s / 2 - 36} center={false} start={cAt} end={end} size={56} color={OK} weight={900}>{`${mult.length}`}</Label>
    </>
  );
};
const seq = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1)));

// ---------- question card and choice row ----------
const QCard: React.FC<{ y: number; w: number; sz: number; hi: number; m1?: number; m2?: number; m3?: number }> = ({ y, w, sz, hi, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Two different whole numbers')} are picked at random {mk(m2, `from 1 to ${hi}`)}. What is the probability that {mk(m3, 'the larger number is a multiple of the smaller one')}?
    </div>
  );
};
const VALS = [T`\dfrac{1}{3}`, T`\dfrac{23}{66}`, T`\dfrac{4}{11}`, T`\dfrac{5}{12}`, T`\dfrac{1}{2}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ fontSize: 48, color: C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size + 4} color={C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** "66 pairs" / "105 pairs" pill parked at the top right. */
const Park: React.FC<{ start: number; text: string }> = ({ start, text }) => (
  <Chip x={1490} y={112} start={start} color={VIO} soft size={56}>{text}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={960} y={420} faceDown lifts={[[3, q(scene, 0, 0.3), '?'], [11, q(scene, 0, 0.4), '?']]} />
    <Chip x={960} y={680} center start={q(scene, 0, 0.62)} color={VIO} size={64}>fits?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = interpolate(useCurrentFrame(), [0, 22], [1, 0.6], clamp);
  return (
    <>
      <Strip cx={960} y={interpolate(useCurrentFrame(), [0, 22], [380, 90], clamp)} scale={s} />
      <QCard w={1800} sz={48} y={230} hi={12} m1={q(scene, 1, 0.45)} m2={q(scene, 1, 0.82)} m3={q(scene, 2, 0.2)} />
      <ChoiceRow x={60} y={520} size={52} pulses={[q(scene, 3, 0.03), q(scene, 3, 0.36), q(scene, 3, 0.7), q(scene, 4, 0.03), q(scene, 4, 0.55)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Mini x={110} y={150} s={110} label="3" kind="purple" start={q(scene, 0, 0.05)} />
    <Mini x={250} y={150} s={110} label="12" kind="good" start={q(scene, 0, 0.12)} />
    <EqSplit x={420} y={160} size={72} parts={[[T`12 = 4 \times 3`, q(scene, 0, 0.3)]]} />
    <Chip x={960} y={165} start={q(scene, 0, 0.42)} color={OK} soft size={52}>✓ good pair</Chip>
    <Mini x={110} y={320} s={110} label="5" kind="purple" start={q(scene, 0, 0.62)} />
    <Mini x={250} y={320} s={110} label="12" kind="none" start={q(scene, 0, 0.66)} />
    <Chip x={420} y={335} start={q(scene, 0, 0.8)} color={RED} soft size={52}>✗ not a multiple</Chip>
    <Mini x={110} y={500} s={110} label="5" start={q(scene, 1, 0.5)} />
    <Mini x={250} y={500} s={110} label="5" start={q(scene, 1, 0.58)} />
    <Chip x={420} y={512} start={q(scene, 1, 0.7)} color={RED} soft size={52}>✗ same number twice</Chip>
    <EqSplit x={110} y={680} size={72} parts={[[T`\{3,4\}`, q(scene, 2, 0.4)], [T`=`, q(scene, 2, 0.6)], [T`\{4,3\}`, q(scene, 2, 0.7)]]} />
    <Chip x={720} y={682} start={q(scene, 2, 0.5)} color={OK} soft size={52}>same pair</Chip>
  </>
);

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={780} y={135} scale={0.7} />
    <QCard w={1240} sz={48} y={230} hi={12} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={780} y={135} n={15} scale={0.62} />
    <QCard w={1240} sz={48} y={230} hi={15} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const slot = (x: number, label: string, val: string, a: number, b: number) => (
    <>
      <Label x={x} y={290} start={a} end={L2} size={56} color={C.muted}>{label}</Label>
      <div style={{ position: 'absolute', left: x - 110, top: 360, width: 220, height: 170, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 26, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, opacity: ease(f, b, 8) * (1 - ease(f, L2 - 7, 7)), transform: `scale(${pop(f, b)})` }}>{val}</div>
    </>
  );
  return (
    <>
      <Strip cx={780} y={135} scale={0.8} />
      {slot(640, '1st pick', '12', q(scene, 0, 0.4), q(scene, 0, 0.5))}
      {slot(1100, '2nd pick', '11', q(scene, 0, 0.4), q(scene, 0, 0.78))}
      <EqSplit x={200} y={270} size={72} parts={[[T`12 \times 11 =`, q(scene, 1, 0.02)], [T`132`, q(scene, 1, 0.1)]]} />
      <EqSplit x={200} y={410} size={64} parts={[[T`(3,4),`, q(scene, 1, 0.22)], [T`(4,3)`, q(scene, 1, 0.3)]]} />
      <Chip x={820} y={415} start={q(scene, 1, 0.34)} color={RED} soft size={52}>counted twice</Chip>
      <EqSplit x={200} y={560} size={72} parts={[[T`132 \div 2 =`, q(scene, 1, 0.55)], [T`66`, q(scene, 1, 0.72)], [W('pairs'), q(scene, 1, 0.74)]]} />
      <Park start={q(scene, 1, 0.8)} text="66 pairs" />
    </>
  );
};

const List: SceneComponent = ({ scene }) => {
  const L = (i: number, t: number) => q(scene, i, t);
  const Y = (k: number) => 150 + k * 92;
  const stopAt = L(5, 0.12);
  return (
    <>
      <Label x={800} y={50} center={false} start={L(0, 0.45)} size={48} color={C.muted}>smaller → its multiples</Label>
      <TRow y={Y(0)} n={1} mult={seq(2, 12, 11)} tAt={L(1, 0.05)} mAt={seq(L(1, 0.2), L(1, 0.7), 11)} cAt={L(1, 0.85)} />
      <TRow y={Y(1)} n={2} mult={[4, 6, 8, 10, 12]} tAt={L(2, 0.05)} mAt={seq(L(2, 0.2), L(2, 0.65), 5)} cAt={L(2, 0.88)} />
      <TRow y={Y(2)} n={3} mult={[6, 9, 12]} tAt={L(3, 0.03)} mAt={seq(L(3, 0.1), L(3, 0.3), 3)} cAt={L(3, 0.4)} />
      <TRow y={Y(3)} n={4} mult={[8, 12]} tAt={L(3, 0.5)} mAt={seq(L(3, 0.6), L(3, 0.75), 2)} cAt={L(3, 0.88)} />
      <TRow y={Y(4)} n={5} mult={[10]} tAt={L(4, 0.05)} mAt={[L(4, 0.2)]} cAt={L(4, 0.35)} />
      <TRow y={Y(5)} n={6} mult={[12]} tAt={L(4, 0.55)} mAt={[L(4, 0.7)]} cAt={L(4, 0.85)} />
      <EqSplit x={760} y={430} size={64} parts={[[T`2 \times 7 = 14 > 12`, L(5, 0.3)]]} />
      {[7, 8, 9, 10, 11, 12].map((n, k) => <Mini key={n} x={100 + k * 90} y={Y(6)} label={n} kind="grey" start={stopAt + k * 3} />)}
      <Chip x={740} y={Y(6) + 2} start={L(5, 0.5)} color={RED} soft size={52}>stop</Chip>
      <Park start={0} text="66 pairs" />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const end2 = lineEndOf(scene, 1);
  return (
    <>
      <EqSplit x={960} y={170} center size={72} end={at(scene, 1)} parts={[[T`11`, q(scene, 0, 0.1)], [T`+\,5`, q(scene, 0, 0.26)], [T`+\,3`, q(scene, 0, 0.38)], [T`+\,2`, q(scene, 0, 0.48)], [T`+\,1`, q(scene, 0, 0.56)], [T`+\,1`, q(scene, 0, 0.64)], [T`=`, q(scene, 0, 0.68)]]} />
      <Label x={960} y={290} start={q(scene, 0, 0.72)} end={at(scene, 1)} size={64} color={VIO}>out of 66 pairs</Label>
      <Frac x={960} y={250} n="23" d="66" size={170} color="#fff" bg={OK} nAt={q(scene, 1, 0.02)} dAt={q(scene, 1, 0.06)} />
      <Chip x={960} y={700} center start={q(scene, 1, 0.5)} color={OK} size={64}>✓ Choice B</Chip>
      <Confetti x={960} y={380} start={end2} seed={5} />
      <Chime start={end2} />
      <Park start={0} text="66 pairs" />
    </>
  );
};
const lineEndOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t: number) => q(scene, i, t);
  const S = 76, ST = 86, YY = 140;
  const ent = (n: number, x: number, y: number, parts: number[], tAt: number, pAt: number[]) => (
    <>
      <Mini x={x} y={y} s={S} label={n} kind="purple" start={tAt} />
      {parts.map((p, k) => <Mini key={p} x={x + S + 24 + k * ST} y={y} s={S} label={p} kind="good" start={pAt[k]} />)}
    </>
  );
  const cnt = (x: number, y: number, t: string, a: number) => <Chip x={x} y={y} start={a} color={OK} soft size={56}>{t}</Chip>;
  const primes = [2, 3, 5, 7, 11];
  return (
    <>
      <Label x={800} y={50} center={false} start={L(0, 0.5)} size={48} color={C.muted}>sorted by the larger number</Label>
      {primes.map((n, k) => ent(n, 100, YY + k * 86, [1], L(1, 0.05 + k * 0.07), [L(1, 0.55)]))}
      {cnt(330, 300, '5', L(1, 0.85))}
      {ent(4, 900, YY, [1, 2], L(2, 0.05), [L(2, 0.2), L(2, 0.28)])}
      {ent(9, 900, YY + 86, [1, 3], L(2, 0.4), [L(2, 0.55), L(2, 0.63)])}
      {cnt(1500, YY + 40, '4', L(2, 0.88))}
      {ent(6, 900, 340, [1, 2, 3], L(3, 0.05), [L(3, 0.35), L(3, 0.42), L(3, 0.48)])}
      {ent(8, 900, 426, [1, 2, 4], L(3, 0.12), [L(3, 0.4), L(3, 0.46), L(3, 0.52)])}
      {ent(10, 900, 512, [1, 2, 5], L(3, 0.19), [L(3, 0.45), L(3, 0.5), L(3, 0.56)])}
      {cnt(1500, 426, '9', L(3, 0.88))}
      {ent(12, 900, 640, [1, 2, 3, 4, 6], L(4, 0.05), [L(4, 0.35), L(4, 0.47), L(4, 0.58), L(4, 0.7), L(4, 0.82)])}
      {cnt(1580, 640, '5', L(4, 0.95))}
      <EqSplit x={100} y={640} size={64} parts={[[T`5`, L(5, 0.08)], [T`+\,4`, L(5, 0.25)], [T`+\,9`, L(5, 0.42)], [T`+\,5`, L(5, 0.58)], [T`=\,23`, L(5, 0.8), OK]]} />
      <Chip x={100} y={750} start={L(6, 0.45)} color={VIO} soft size={52}>small numbers you can factor</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => q(scene, i, t);
  const L5 = at(scene, 4);
  const loopOn = ease(f, L(3, 0.1), 14);
  return (
    <>
      <EqSplit x={100} y={125} size={72} end={L5} parts={[[W('A'), L(0, 0.05), VIO], [T`\dfrac{1}{3}`, L(0, 0.14)], [T`=\dfrac{22}{66}`, L(0, 0.35)]]} />
      <Chip x={900} y={190} start={L(0, 0.75)} end={L5} color={RED} soft size={52}>one pair short</Chip>
      <Mini x={100} y={320} s={100} label="6" kind="dash" start={L(1, 0.1)} end={L5} />
      <Mini x={230} y={320} s={100} label="12" kind="dash" start={L(1, 0.15)} end={L5} />
      <Chip x={380} y={330} start={L(1, 0.5)} end={L5} color={RED} soft size={52}>missed pair</Chip>
      <EqSplit x={100} y={450} size={72} end={L5} parts={[[W('C'), L(2, 0.05), VIO], [T`\dfrac{4}{11}`, L(2, 0.14)], [T`=\dfrac{24}{66}`, L(2, 0.4)]]} />
      <Chip x={900} y={510} start={L(2, 0.8)} end={L5} color={RED} soft size={52}>one pair too many</Chip>
      <Mini x={100} y={730} s={100} label="1" kind="none" start={L(3, 0.1)} end={L5} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: loopOn * (1 - ease(f, L5 - 7, 7)) }}>
        <path d="M 120 730 C 70 660 230 660 180 730" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" />
        <path d="M 168 712 L 182 732 L 160 734" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Chip x={250} y={745} start={L(3, 0.3)} end={L5} color={RED} soft size={52}>✗ 1 with itself</Chip>
      <EqSplit x={800} y={740} size={64} end={L5} parts={[[T`11,\ \text{not}\ 12`, L(3, 0.7)]]} />
      <EqSplit x={100} y={200} size={72} end={at(scene, 5)} parts={[[W('D'), L(4, 0.05), VIO], [T`\dfrac{5}{12}`, L(4, 0.12)], [W('would need 27½ pairs'), L(4, 0.4)]]} />
      <Chip x={100} y={400} start={L(4, 0.75)} end={at(scene, 5)} color={RED} soft size={56}>✗ half a pair?</Chip>
      <EqSplit x={100} y={440} size={72} parts={[[W('E'), L(5, 0.05), VIO], [T`\dfrac{1}{2}`, L(5, 0.12)], [W('would need 33 pairs'), L(5, 0.4)]]} />
      <Chip x={100} y={640} start={L(5, 0.75)} color={RED} soft size={56}>10 more than 23</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={960} y={130} n={15} scale={0.85} />
    <QCard w={1800} sz={52} y={330} hi={15} m1={q(scene, 0, 0.5)} m2={q(scene, 0, 0.85)} m3={q(scene, 1, 0.3)} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t: number) => q(scene, i, t);
  const Y = (k: number) => 210 + k * 84;
  const o = { s: 76, step: 86 };
  const L5 = at(scene, 4);
  const end6 = lineEndOf(scene, 5);
  return (
    <>
      <EqSplit x={100} y={125} size={64} parts={[[T`15 \times 14`, L(0, 0.15)], [T`\div 2`, L(0, 0.5)], [T`=\,105`, L(0, 0.75)]]} />
      <Park start={L(0, 0.85)} text="105 pairs" />
      <TRow {...o} y={Y(0)} n={1} mult={seq(2, 15, 14)} tAt={L(1, 0.03)} mAt={seq(L(1, 0.12), L(1, 0.4), 14)} cAt={L(1, 0.45)} end={L5} />
      <TRow {...o} y={Y(1)} n={2} mult={[4, 6, 8, 10, 12, 14]} tAt={L(1, 0.55)} mAt={seq(L(1, 0.65), L(1, 0.88), 6)} cAt={L(1, 0.96)} end={L5} />
      <TRow {...o} y={Y(2)} n={3} mult={[6, 9, 12, 15]} tAt={L(2, 0.05)} mAt={seq(L(2, 0.12), L(2, 0.3), 4)} cAt={L(2, 0.38)} end={L5} />
      <TRow {...o} y={Y(3)} n={4} mult={[8, 12]} tAt={L(2, 0.42)} mAt={seq(L(2, 0.5), L(2, 0.6), 2)} cAt={L(2, 0.68)} end={L5} />
      <TRow {...o} y={Y(4)} n={5} mult={[10, 15]} tAt={L(2, 0.72)} mAt={seq(L(2, 0.78), L(2, 0.86), 2)} cAt={L(2, 0.94)} end={L5} />
      <TRow {...o} y={Y(5)} n={6} mult={[12]} tAt={L(3, 0.05)} mAt={[L(3, 0.14)]} cAt={L(3, 0.25)} end={L5} />
      <TRow {...o} y={Y(6)} n={7} mult={[14]} tAt={L(3, 0.35)} mAt={[L(3, 0.43)]} cAt={L(3, 0.55)} end={L5} />
      <EqSplit x={700} y={500} size={64} end={L5} parts={[[T`2 \times 8 = 16 > 15`, L(3, 0.75)]]} />
      <Chip x={1180} y={Y(6)} start={L(3, 0.82)} end={L5} color={RED} soft size={52}>stop</Chip>
      <EqSplit x={960} y={250} center size={68} end={L(5, 0)} parts={[[T`14`, L(4, 0.03)], [T`+\,6`, L(4, 0.1)], [T`+\,4`, L(4, 0.16)], [T`+\,2`, L(4, 0.22)], [T`+\,2`, L(4, 0.28)], [T`+\,1`, L(4, 0.34)], [T`+\,1`, L(4, 0.4)], [T`=\,30`, L(4, 0.45), OK]]} />
      <Frac x={960} y={390} n="30" d="105" size={120} nAt={L(4, 0.5)} dAt={L(4, 0.55)} end={L(5, 0)} />
      <Chip x={1230} y={410} start={L(4, 0.68)} end={L(5, 0)} color={VIO} soft size={52}>÷ 15</Chip>
      <Chip x={1230} y={540} start={L(4, 0.72)} end={L(5, 0)} color={VIO} soft size={52}>÷ 15</Chip>
      <Frac x={960} y={340} n="2" d="7" size={170} color="#fff" bg={OK} nAt={L(5, 0.05)} dAt={L(5, 0.1)} />
      <Confetti x={960} y={460} start={end6} seed={11} />
      <Chime start={end6} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t: number) => q(scene, i, t);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={100} y={140} center={false} start={L(0, 0.05)} end={L2} size={56}>each smaller number → its multiples</Label>
      <TRow y={250} n={2} mult={[4, 6, 8, 10, 12]} tAt={L(0, 0.15)} mAt={seq(L(0, 0.2), L(0, 0.35), 5)} cAt={INF} end={L2} />
      <TRow y={350} n={3} mult={[6, 9, 12]} tAt={L(0, 0.3)} mAt={seq(L(0, 0.35), L(0, 0.45), 3)} cAt={INF} end={L2} />
      <TRow y={450} n={4} mult={[8, 12]} tAt={L(0, 0.45)} mAt={seq(L(0, 0.5), L(0, 0.55), 2)} cAt={INF} end={L2} />
      <Chip x={960} y={620} center start={L(0, 0.7)} end={L2} color={VIO} soft size={60}>÷ all the pairs</Chip>
      <Label x={960} y={220} start={L(1, 0.3)} end={L3} size={72} weight={900}>Stop when double is too big</Label>
      <EqSplit x={960} y={380} center size={72} end={L3} parts={[[T`2 \times 7 = 14 > 12`, L(1, 0.55)]]} />
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-list': List,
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

// YouTube thumbnail (`<slug>-thumb`): two big cards 4 and 12 joined by a "?" bridge, other cards fanned behind. No answer.
export const Thumb: React.FC = () => {
  const card = (n: number, big: boolean, rot: number, left: number, top: number) => (
    <div key={`${n}-${left}`} style={{ position: 'absolute', left, top, width: big ? 190 : 120, height: big ? 190 : 120, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: big ? 120 : 70, fontWeight: 900,
      background: big ? '#fff' : '#d8d2ff', color: big ? C.ink : VIO, border: `7px solid ${big ? AMB : VIO}`, transform: `rotate(${rot}deg)`, boxShadow: big ? '0 12px 28px rgba(245,159,10,0.45)' : 'none' }}>{n}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['A Lucky', <span key="u" style={{ color: RED }}>Pair?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        {[[2, -22, 10, 60], [7, -10, 110, 20], [9, 8, 250, 10], [11, 20, 390, 40], [5, -14, 20, 330], [8, 10, 430, 340], [1, 6, 300, 420]].map(([n, r, l, t]) => card(n, false, r, l, t))}
        {card(4, true, -6, 70, 190)}
        {card(12, true, 6, 400, 170)}
        <div style={{ position: 'absolute', left: 330, top: 255, transform: 'translate(-50%, 0)', width: 96, height: 96, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
