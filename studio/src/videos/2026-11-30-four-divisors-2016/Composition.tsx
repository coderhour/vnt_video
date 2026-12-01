import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-four-divisors-2016';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const RT = 'rgba(239, 67, 67, 0.12)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

/** Colour every p and q violet in a plain formula string. */
const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const pv = (s: string) => s.replace(/[pq]/g, (m) => vc(m));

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Cross: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, lineHeight: 1 }}>✗</div>
);
/** Red ✗ at a position (centre x, y = top). */
const X: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }}><Cross size={size} /></div>;
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};
const Num: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, w = 100, color = GRN, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

// ---------- the divisor rectangle ----------
// Local coordinates 800 x 600: cut lines at x = 100 and y = 100. Pieces (order of `pieces`): 1, p, q, pq.
type Lab = [string, number, number?];
const SIDE = { fontSize: 60 };
const LabelStack: React.FC<{ items: Lab[]; cx: number; cy: number; size: number; color?: string; align?: 'center' | 'right'; still?: boolean }> = ({ items, cx, cy, size, color = C.ink, align = 'center', still }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([tex, s, e], i) => {
        const o = still ? 1 : ease(f, s, 8) * (1 - ease(f, (e ?? INF) - 6, 6));
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: align === 'right' ? cx - 600 : cx - 300, top: cy - size * 0.75, width: 600, height: size * 1.5, display: 'flex', alignItems: 'center', justifyContent: align === 'right' ? 'flex-end' : 'center', opacity: o, transform: still ? undefined : `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>
            <Tex tex={tex} size={size} color={color} />
          </div>
        );
      })}
    </>
  );
};

const Rect: React.FC<{ x: number; y: number; s?: number; outline?: number; cuts?: number; braces?: number; pieces?: Lab[][]; top?: Lab[]; left?: Lab[]; still?: boolean; pieceSize?: number }> = ({
  x, y, s = 1, outline = 0, cuts = INF, braces = INF, pieces = [[], [], [], []], top = [], left = [], still = false, pieceSize = 64,
}) => {
  const f = useCurrentFrame();
  const po = still ? 1 : ease(f, outline, 40);
  const pc = still ? 1 : ease(f, cuts, 24);
  const pb = still ? 1 : ease(f, braces, 14);
  const fills: [number, number, number, number, string][] = [
    [0, 0, 100, 100, NEU], // 1
    [0, 100, 100, 500, GT], // p
    [100, 0, 700, 100, GT], // q
    [100, 100, 700, 500, VT], // pq
  ];
  const centres: [number, number][] = [[50, 50], [50, 350], [450, 50], [450, 350]];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 600, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      <svg width={800} height={600} viewBox="0 0 800 600" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {fills.map(([fx, fy, fw, fh, col], i) => (
          <rect key={i} x={fx} y={fy} width={fw} height={fh} fill={col} opacity={pc} />
        ))}
        <rect x={0} y={0} width={800} height={600} rx={6} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray={2800} strokeDashoffset={2800 * (1 - po)} />
        <line x1={100} y1={0} x2={100} y2={600 * pc} stroke={C.ink} strokeWidth={5} />
        <line x1={0} y1={100} x2={800 * pc} y2={100} stroke={C.ink} strokeWidth={5} />
        <g opacity={pb} fill="none" stroke={C.muted} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 -16 L0 -30 L800 -30 L800 -16" />
          <path d="M-16 0 L-30 0 L-30 600 L-16 600" />
        </g>
      </svg>
      {pieces.map((it, i) => (
        <LabelStack key={i} items={it} cx={centres[i][0]} cy={centres[i][1]} size={pieceSize} color={i === 3 ? VIO : C.ink} still={still} />
      ))}
      <LabelStack items={top} cx={400} cy={-92} size={SIDE.fontSize} still={still} />
      <LabelStack items={left} cx={-50} cy={300} size={SIDE.fontSize} align="right" still={still} />
    </div>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; sum?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, sum = '2016' }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A positive integer <i>n</i> has {mk(m1, 'exactly 4 positive divisors')}. Those four divisors {mk(m2, `add up to ${sum}`)}. {mk(m3, 'How many such n are there?')}
    </div>
  );
};
const CHOICES = ['3', '4', '5', '6', '10'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; starts?: number[]; start?: number }> = ({ x, y, size, starts, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', background: C.card, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, starts ? starts[i] : start, 8) }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Rect x={150} y={290} s={0.75} outline={2} cuts={50} pieces={[[[T`1`, 80]], [[T`p`, 90]], [[T`q`, 100]], [[T`pq`, 110]]]} />
      <Chip x={900} y={170} start={2} color={GRN} size={56}>Guess first!</Chip>
      <Eq x={900} y={270} start={4} tex={T`\text{4 divisors}`} size={84} />
      <Eq x={900} y={370} start={30} tex={T`\text{sum} = 2016`} size={84} />
      <Chip x={900} y={490} start={at(scene, 0, 0.7)} color={VIO} size={64}>How many <i>n</i> ?</Chip>
      <Win from={L1} to={INF}>
        <Card x={880} y={620} w={400} h={170} start={L1} color={VIO} />
        <Label x={1080} y={670} size={84} start={at(scene, 1, 0.1)} color={VIO}>1 ?</Label>
        <Card x={1330} y={620} w={500} h={170} start={at(scene, 1, 0.45)} color={GRN} />
        <Label x={1580} y={670} size={72} start={at(scene, 1, 0.5)} color={GRN}>or more?</Label>
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <Win from={4} to={INF}>
        <QCard x={60} y={160} w={1800} sz={52} m1={at(scene, 1, 0.55)} m2={at(scene, 2, 0.25)} m3={at(scene, 2, 0.7)} />
      </Win>
      <ChoiceRow x={120} y={480} size={56} starts={[0.3, 0.42, 0.55, 0.68, 0.86].map((t) => at(scene, 3, t))} />
      <div style={{ display: 'none' }}>{L2 + L3}</div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1800} sz={52} m1={at(scene, 0, 0.45)} m2={at(scene, 1, 0.1)} m3={at(scene, 1, 0.6)} />
    <Chip x={150} y={520} start={at(scene, 0, 0.55)} color={VIO} size={60}>exactly 4 divisors</Chip>
    <Chip x={150} y={650} start={at(scene, 1, 0.2)} color={GRN} size={60}>sum = 2016</Chip>
    <Chip x={800} y={650} start={at(scene, 1, 0.65)} color={AMB} size={60}>count the <i>n</i></Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={480} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the shapes ----------
const SolShape: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L4 = a(4);
  return (
    <>
      <Chip x={960} y={450} center start={6} end={a(1)} color={VIO} soft size={64}>What does a 4-divisor number look like?</Chip>
      <Win from={a(1)} to={L4}>
        <Eq x={100} y={200} start={a(1, 0.1)} tex={T`15 = 3 \times 5`} size={72} />
        <Num x={760} y={195} start={a(1, 0.5)}>1</Num>
        <Num x={880} y={195} start={a(1, 0.62)}>3</Num>
        <Num x={1000} y={195} start={a(1, 0.74)}>5</Num>
        <Num x={1120} y={195} start={a(1, 0.86)} w={120}>15</Num>
        <Chip x={1290} y={200} start={a(1, 0.95)} color={OK} size={52}>4 divisors</Chip>
      </Win>
      <Eq x={100} y={370} start={a(2, 0.2)} tex={pv(T`n = p \times q \to 1,\ p,\ q,\ pq`)} size={64} />
      <Label x={100} y={460} center={false} size={48} color={C.muted} start={a(2, 0.35)}>two different primes, p ≠ q</Label>
      <Eq x={100} y={560} start={a(3, 0.15)} tex={pv(T`n = p^3 \to 1,\ p,\ p^2,\ p^3`)} size={64} />
      <Label x={100} y={665} center={false} size={48} color={C.muted} start={a(3, 0.5)}>like 8:</Label>
      <Num x={320} y={650} start={a(3, 0.62)}>1</Num>
      <Num x={440} y={650} start={a(3, 0.72)}>2</Num>
      <Num x={560} y={650} start={a(3, 0.82)}>4</Num>
      <Num x={680} y={650} start={a(3, 0.92)}>8</Num>
      <Win from={L4} to={INF}>
        <Label x={100} y={190} center={false} size={52} color={C.muted} start={a(4, 0.1)}>other mixes give other counts:</Label>
        <Eq x={100} y={270} start={a(4, 0.35)} tex={T`9 \to 1,\ 3,\ 9 \quad (3 \text{ divisors})`} size={56} color={C.muted} />
        <Eq x={900} y={270} start={a(4, 0.75)} tex={T`12 \to 6 \text{ divisors}`} size={56} color={C.muted} />
      </Win>
    </>
  );
};

// ---------- solution 1: the cube ----------
const NL = (v: number) => 200 + ((v - 1464) / (2380 - 1464)) * 1500;
const SolCube: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const lp = ease(f, a(1, 0.5), 24);
  return (
    <>
      <Chip x={1490} y={190} start={0} color={VIO} size={60}><Tex tex={T`p^3`} size={60} color="#fff" /></Chip>
      <X x={1790} y={186} start={a(2, 0.55)} size={76} />
      <Eq x={100} y={200} start={a(0, 0.25)} tex={T`11^3 = 1331:\ 1 + 11 + 121 + 1331 = 1464`} size={56} />
      <Eq x={100} y={320} start={a(1, 0.1)} tex={T`13^3 = 2197:\ 1 + 13 + 169 + 2197 = 2380`} size={56} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: lp }}>
        <div style={{ position: 'absolute', left: 200, top: 568, width: 1500, height: 8, borderRadius: 4, background: C.line }} />
        {[1464, 2380].map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: NL(v) - 5, top: 540, width: 10, height: 64, borderRadius: 5, background: GRN }} />
            <Label x={NL(v)} y={620} size={52} start={a(1, 0.5)}>{v}</Label>
          </div>
        ))}
        <div style={{ position: 'absolute', left: NL(2016) - 7, top: 520, width: 14, height: 104, borderRadius: 7, background: RED }} />
        <Label x={NL(2016)} y={450} size={60} color={RED} start={a(1, 0.6)}>2016</Label>
        <Label x={NL(2016)} y={640} size={44} color={C.muted} start={a(1, 0.7)}>the gap</Label>
      </div>
      <Label x={960} y={750} size={52} color={C.muted} start={a(2, 0.15)}>smaller p → smaller sum</Label>
    </>
  );
};

// ---------- solution 1: the rectangle ----------
const SolRect: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L3 = a(3), L4 = a(4);
  const pcs: Lab[][] = [
    [[T`1`, a(1, 0.32), L3], [T`1`, L3 + 14, L4], [T`1`, L4 + 8]],
    [[T`p`, a(1, 0.42), L3], [T`3`, L3 + 24, L4], [T`p`, L4 + 8]],
    [[T`q`, a(1, 0.52), L3], [T`5`, L3 + 34, L4], [T`q`, L4 + 8]],
    [[T`pq`, a(1, 0.64), L3], [T`15`, L3 + 44, L4], [T`pq`, L4 + 8]],
  ];
  const top: Lab[] = [[T`1 + q`, a(0, 0.6), L3], [T`6`, L3 + 6, L4], [T`1 + q`, L4 + 8]];
  const left: Lab[] = [[T`1 + p`, a(0, 0.55), L3], [T`4`, L3 + 6, L4], [T`1 + p`, L4 + 8]];
  return (
    <>
      <Rect x={290} y={230} outline={a(0, 0.18)} cuts={a(1, 0.12)} braces={a(0, 0.55)} pieces={pcs} top={top} left={left} />
      <Win from={a(2, 0.15)} to={L4}>
        <Eq x={1230} y={240} start={a(2, 0.25)} tex={T`1 + p + q + pq`} size={60} />
        <Eq x={1230} y={330} start={a(2, 0.6)} tex={T`= (1 + p)(1 + q)`} size={60} color={VIO} />
        <Label x={1230} y={425} center={false} size={44} color={C.muted} start={a(2, 0.75)}>= the area</Label>
      </Win>
      <Eq x={1230} y={470} start={a(3, 0.25)} end={L4} tex={T`4 \times 6 = 24`} size={60} />
      <Eq x={1230} y={560} start={a(3, 0.55)} end={L4} tex={T`1 + 3 + 5 + 15 = 24`} size={60} />
      <Win from={a(3, 0.9)} to={L4}><Tick x={1230} y={660} start={a(3, 0.9)} size={56}>same!</Tick></Win>
      <Win from={L4} to={INF}>
        <Card x={1170} y={290} w={700} h={260} start={L4 + 6} color={GRN} />
        <Label x={1520} y={320} size={44} color={C.muted} start={L4 + 12}>we need</Label>
        <Eq x={1520} y={390} center start={L4 + 18} tex={T`(1 + p)(1 + q) = 2016`} size={56} />
      </Win>
    </>
  );
};

// ---------- solution 1: parity ----------
const SolParity: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L3 = a(3);
  return (
    <>
      <Win from={0} to={L3}>
        <Eq x={100} y={190} start={a(0, 0.3)} tex={T`\text{odd} + 1 = \text{even}`} size={64} />
        <Eq x={100} y={285} start={a(0, 0.65)} tex={T`\text{only even prime: } 2`} size={64} />
        <Eq x={100} y={410} start={a(1, 0.2)} tex={T`p = 2:\ 3 \times (1 + q) = 2016`} size={60} />
        <Eq x={100} y={505} start={a(1, 0.72)} tex={T`1 + q = 672`} size={60} />
        <Eq x={100} y={600} start={a(2, 0.4)} tex={T`q = 671 = 11 \times 61`} size={60} />
        <X x={900} y={603} start={a(2, 0.85)} size={64} />
        <Label x={960} y={612} center={false} size={48} color={RED} start={a(2, 0.88)}>not prime</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Card x={260} y={260} w={1400} h={300} start={L3 + 4} color={GRN} />
        <Eq x={960} y={340} center start={a(3, 0.2)} tex={T`(1 + p)(1 + q) = \text{even} \times \text{even}`} size={72} />
      </Win>
    </>
  );
};

// ---------- solution 1: the factor-pair table ----------
const PAIRS: [number, number][] = [[2, 1008], [4, 504], [6, 336], [8, 252], [12, 168], [14, 144], [16, 126], [18, 112], [24, 84], [28, 72], [36, 56], [42, 48]];
const ROW_X = (r: number) => (r < 6 ? 70 : 920);
const ROW_Y = (r: number) => 200 + (r % 6) * 88;
type Row = { at: number; aAt: number; aBad: number; bAt: number; bBad: number; bOk: number };
const PairRow: React.FC<{ r: number; row: Row }> = ({ r, row }) => {
  const f = useCurrentFrame();
  if (f < row.at) return null;
  const [p, q] = PAIRS[r];
  const x = ROW_X(r), y = ROW_Y(r);
  const bad = f >= Math.min(row.aBad, row.bBad);
  const ok = f >= row.bOk;
  const slot = (left: number, w: number, tex: string, color = C.ink, align: 'flex-start' | 'flex-end' | 'center' = 'center') => (
    <div style={{ position: 'absolute', left, top: 0, width: w, height: 76, display: 'flex', alignItems: 'center', justifyContent: align }}>
      <Tex tex={tex} size={54} color={color} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 700, height: 76, boxSizing: 'border-box', borderRadius: 16, background: bad ? RT : ok ? 'rgba(33,196,93,0.18)' : '#fff', border: `4px solid ${bad ? RED : ok ? OK : C.line}`, boxShadow: '0 3px 10px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1, pop(f, row.at))})`, opacity: ease(f, row.at, 6) }}>
      {slot(0, 120, `${p}`, C.ink, 'flex-end')}
      {slot(124, 40, T`\times`, C.muted)}
      {slot(170, 190, `${q}`, C.ink, 'flex-start')}
      {f >= row.aAt && <div style={{ opacity: ease(f, row.aAt, 8), color: p - 1 === 1 || [15, 27, 35].includes(p - 1) ? (f >= row.aBad ? RED : C.ink) : C.ink }}>{slot(380, 110, `${p - 1}`, f >= row.aBad ? RED : VIO)}</div>}
      {f >= row.bAt && <div style={{ opacity: ease(f, row.bAt, 8) }}>{slot(520, 160, `${q - 1}`, f >= row.bBad ? RED : f >= row.bOk ? OK : VIO)}</div>}
      {f >= row.aBad && f < row.bAt + 99999 && row.aBad < INF && <div style={{ position: 'absolute', left: 8, right: 8, top: 33, height: 8, borderRadius: 4, background: RED, width: `${ease(f, row.aBad, 10) * 100 - 2}%`, transform: 'rotate(-1.2deg)' }} />}
      {f >= row.bBad && row.bBad < INF && <div style={{ position: 'absolute', left: 8, top: 33, height: 8, borderRadius: 4, background: RED, width: `${ease(f, row.bBad, 10) * 100 - 2}%`, transform: 'rotate(-1.2deg)' }} />}
    </div>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const SMALL_BAD: Record<number, number> = { 0: 0.45, 6: 0.62, 9: 0.78, 10: 0.92 };
  const ALIVE = [1, 2, 3, 4, 5, 7, 8, 11];
  const bBadAt: Record<number, number> = { 2: a(5, 0.72), 5: a(6, 0.45), 7: a(6, 0.85) };
  const bOkAt: Record<number, number> = { 1: a(7, 0.88), 3: a(8, 0.2), 4: INF, 8: a(8, 0.55), 11: a(8, 0.82) };
  bOkAt[4] = a(8, 0.38); // 167 (row 4)
  const rows: Row[] = PAIRS.map((_, r) => ({
    at: a(1, 0.2 + (r / 12) * 0.65),
    aAt: a(3, 0.05 + (r / 12) * 0.35),
    aBad: SMALL_BAD[r] !== undefined ? a(3, SMALL_BAD[r]) : INF,
    bAt: ALIVE.includes(r) ? a(5, 0.08 + (ALIVE.indexOf(r) / 8) * 0.4) : INF,
    bBad: bBadAt[r] ?? INF,
    bOk: bOkAt[r] ?? INF,
  }));
  const L9 = a(9);
  const tableEnd = a(9, 0.3);
  const hdr = (l: number, start: number, tex: string) => (
    <Label x={l} y={112} size={48} color={VIO} start={start} end={tableEnd}><Tex tex={tex} size={48} color={VIO} /></Label>
  );
  return (
    <>
      <Eq x={960} y={330} center start={a(0, 0.25)} end={a(1, 0.1)} tex={T`2016 = 2^5 \times 3^2 \times 7`} size={90} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, tableEnd, 12) }}>
        {PAIRS.map((_, r) => <PairRow key={r} r={r} row={rows[r]} />)}
        {hdr(70 + 380 + 55, a(3, 0.05), T`a - 1`)}
        {hdr(920 + 380 + 55, a(3, 0.05), T`a - 1`)}
        {hdr(70 + 520 + 80, a(5, 0.08), T`b - 1`)}
        {hdr(920 + 520 + 80, a(5, 0.08), T`b - 1`)}
        {/* stop line under the last row of the second column */}
        {f >= a(1, 0.78) && <div style={{ position: 'absolute', left: 920, top: 736, width: 700 * ease(f, a(1, 0.78), 14), height: 0, borderTop: `7px dashed ${RED}` }} />}
      </div>
      <Label x={450} y={772} center={false} size={48} color={C.muted} start={a(1, 0.8)} end={a(4, 0.5)}><Tex tex={T`44^2 = 1936 < 2016 < 2025 = 45^2`} size={48} color={C.muted} /></Label>
      <Chip x={70} y={766} start={a(2, 0.3)} end={a(4, 0.5)} color={VIO} size={48}>12 pairs</Chip>
      <Chip x={70} y={766} start={a(4, 0.6)} end={tableEnd} color={GRN} size={48}>8 pairs left</Chip>
      <Label x={450} y={772} center={false} size={48} color={C.ink} start={a(4, 0.6)} end={a(5, 0.5)}>1, 15, 27, 35 are not prime</Label>
      <Label x={450} y={772} center={false} size={48} color={RED} start={a(5, 0.7)} end={a(6, 0.3)}>335 ends in 5</Label>
      <Label x={450} y={772} center={false} size={48} color={RED} start={a(6, 0.3)} end={a(7, 0.1)}><Tex tex={T`143 = 11 \times 13 \qquad 111 = 3 \times 37`} size={48} color={RED} /></Label>
      <Label x={450} y={772} center={false} size={48} color={C.ink} start={a(7, 0.35)} end={a(8, 0.1)}><Tex tex={T`\text{no prime} \le 22 \text{ divides } 503;\ 23^2 = 529 > 503`} size={48} /></Label>
      <Label x={450} y={772} center={false} size={48} color={OK} start={a(8, 0.15)} end={tableEnd}>same test: 251, 167, 83, 47 are prime</Label>
      <Win from={a(9, 0.1)} to={INF}>
        <Label x={960} y={220} size={72} color={C.muted} start={a(9, 0.1)}>so the number of such n is…</Label>
      </Win>
      <Badge x={960} y={520} value="5" start={a(9, 0.8)} />
      <Confetti x={960} y={520} start={a(9, 0.8)} seed={11} />
      <Chime start={L9 + scene.lines[9].frames} />
    </>
  );
};

// ---------- solution 2: the prime ladder ----------
const PR = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
const PARTNER: Record<number, number> = { 3: 503, 5: 335, 7: 251, 11: 167, 13: 143, 17: 111, 23: 83, 31: 62, 41: 47 };
const COLX = (i: number) => 90 + i * 137 + 68;
const Cell: React.FC<{ i: number; y: number; start: number; end?: number; children: React.ReactNode; color?: string; fill?: string; grey?: number; ok?: number; bad?: number }> = ({ i, y, start, end = INF, children, color = VIO, fill = '#fff', grey = INF, ok = INF, bad = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= grey;
  const good = f >= ok;
  const b = f >= bad;
  return (
    <div style={{ position: 'absolute', left: COLX(i) - 62, top: y, width: 124, height: 78, boxSizing: 'border-box', borderRadius: 16, background: b ? RT : good ? 'rgba(33,196,93,0.18)' : g ? '#eceef3' : fill, border: `5px solid ${b ? RED : good ? OK : g ? '#c5cad6' : color}`, color: g ? C.muted : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6), boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const FAIL = [6, 8, 10, 12]; // p = 19, 29, 37, 43
  const failAt = [a(3, 0.3), a(3, 0.5), a(3, 0.65), a(3, 0.8)];
  const passIdx = PR.map((p, i) => [p, i] as const).filter(([p]) => PARTNER[p] !== undefined);
  const okIdx: Record<number, number> = { 0: a(6, 0.5), 2: a(6, 0.6), 3: a(6, 0.7), 7: a(6, 0.8), 11: a(6, 0.9) };
  const badAt: Record<number, number> = { 9: a(5, 0.35), 1: a(5, 0.6), 5: a(5, 0.88), 4: a(6, 0.25) };
  const reasons: [number, string, number][] = [
    [9, T`\text{even}`, a(5, 0.37)],
    [1, T`\text{ends in } 5`, a(5, 0.62)],
    [5, T`1 + 1 + 1 = 3`, a(5, 0.9)],
    [4, T`11 \times 13`, a(6, 0.27)],
  ];
  return (
    <>
      <Eq x={960} y={185} center start={a(1, 0.3)} end={a(2, 0.2)} tex={T`(1 + p)^2 < 2016 \;\Rightarrow\; p \le 43`} size={56} />
      <Label x={960} y={190} size={50} start={a(2, 0.25)} end={a(4, 0.1)}>does 1 + p divide 2016 ?</Label>
      <Label x={960} y={190} size={50} start={a(4, 0.1)} end={INF}><Tex tex={T`q = 2016 \div (1 + p) - 1`} size={50} /></Label>
      {PR.map((p, i) => (
        <Cell key={`p${i}`} i={i} y={290} start={a(0, 0.2 + i * 0.05)} grey={FAIL.includes(i) ? failAt[FAIL.indexOf(i)] : INF}>{p}</Cell>
      ))}
      {PR.map((p, i) => (
        <Cell key={`s${i}`} i={i} y={410} start={a(2, 0.35 + i * 0.045)} color="#8d9ab3" grey={FAIL.includes(i) ? failAt[FAIL.indexOf(i)] : INF}>{p + 1}</Cell>
      ))}
      {FAIL.map((i, k) => <X key={i} x={COLX(i)} y={414} start={failAt[k]} size={58} />)}
      {passIdx.map(([p, i], k) => (
        <Cell key={`q${i}`} i={i} y={540} start={a(4, 0.2 + k * 0.075)} color={GRN} ok={okIdx[i] ?? INF} bad={badAt[i] ?? INF}>{PARTNER[p]}</Cell>
      ))}
      {reasons.map(([i, tex, s]) => (
        <Label key={`r${i}`} x={COLX(i) + (i === 4 ? -95 : i === 5 ? 80 : 0)} y={635} size={48} color={RED} start={s}><Tex tex={tex} size={48} color={RED} /></Label>
      ))}
      <Win from={a(7, 0.1)} to={INF}>
        <Card x={260} y={700} w={1400} h={110} start={a(7, 0.1)} color={GRN} />
        <Label x={960} y={722} size={50} start={a(7, 0.2)}>many factors → check primes, not pairs</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; letter: string; value: string; children: React.ReactNode }> = ({ from, to, letter, value, children }) => (
  <Win from={from} to={to}>
    <Card x={100} y={170} w={1720} h={620} start={from + 2} />
    <Chip x={140} y={195} start={from + 6} color={RED} size={56}>{letter}: {value}</Chip>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard from={0} to={a(2)} letter="E" value="10">
        <Eq x={180} y={330} start={a(0, 0.35)} tex={T`3 \times 503 = 503 \times 3 \quad \text{same } n`} size={64} />
        <Eq x={180} y={470} start={a(1, 0.1)} tex={T`5 \text{ pairs} \times 2 = 10 \text{ ordered pairs}`} size={64} color={RED} />
        <Eq x={180} y={610} start={a(1, 0.55)} tex={T`10 \div 2 = 5 \text{ numbers } n`} size={64} color={OK} />
      </TrapCard>
      <TrapCard from={a(2)} to={a(3)} letter="D" value="6">
        <Eq x={180} y={330} start={a(2, 0.2)} tex={T`143 \to \text{looks prime}`} size={64} />
        <Eq x={180} y={450} start={a(2, 0.5)} tex={T`143 = 11 \times 13`} size={64} color={RED} />
        <X x={820} y={455} start={a(2, 0.55)} size={64} />
        <Eq x={180} y={600} start={a(2, 0.75)} tex={T`5 + 1 = 6`} size={64} />
      </TrapCard>
      <TrapCard from={a(3)} to={a(4)} letter="B" value="4">
        <Eq x={180} y={320} start={a(3, 0.15)} tex={T`28 \times 72 \qquad 36 \times 56`} size={60} />
        <Win from={a(3, 0.25)} to={a(4)}>
          <div style={{ position: 'absolute', left: 180, top: 428, width: 900, borderTop: `7px dashed ${RED}` }} />
          <Label x={1120} y={402} center={false} size={44} color={RED} start={a(3, 0.3)}>stopped here too early</Label>
        </Win>
        <Eq x={180} y={455} start={a(3, 0.45)} tex={T`42 \times 48 \quad \leftarrow \text{missed!}`} size={60} color={RED} />
        <Eq x={180} y={600} start={a(3, 0.75)} tex={T`5 - 1 = 4`} size={64} />
      </TrapCard>
      <TrapCard from={a(4)} to={INF} letter="A" value="3">
        <Eq x={180} y={330} start={a(4, 0.2)} tex={T`503 \quad 251 \quad \text{“too big to check”}`} size={64} />
        <X x={1260} y={335} start={a(4, 0.45)} size={64} />
        <Eq x={180} y={600} start={a(4, 0.7)} tex={T`5 - 2 = 3`} size={64} />
        <Label x={180} y={460} center={false} size={48} color={C.muted} start={a(4, 0.55)}>no: test primes up to the square root</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={225} w={1240} sz={48} sum="1464" />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={225} w={1240} sz={48} sum="1464" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const L3 = a(3), L4 = a(4);
  const found = f >= a(2, 0.72) ? 2 : f >= a(0, 0.75) ? 1 : 0;
  const PV: [string, string, number][] = [
    [T`2 \times 732 \to 1`, '', a(3, 0.15)],
    [T`4 \times 366 \to 365 = 5 \times 73`, '', a(3, 0.35)],
    [T`6 \times 244 \to 243 = 3^5`, '', a(3, 0.55)],
    [T`12 \times 122 \to 121 = 11^2`, '', a(3, 0.75)],
  ];
  return (
    <>
      <Win from={0} to={L3}>
        <Eq x={100} y={185} start={a(0, 0.3)} tex={T`11^3 = 1331:\ 1 + 11 + 121 + 1331 = 1464`} size={56} />
        <Tick x={100} y={275} start={a(0, 0.72)} size={52}>1331 works: one number!</Tick>
        <Eq x={100} y={370} start={a(1, 0.3)} tex={T`p = 2:\ 3 \times (1 + q) = 1464`} size={56} />
        <Eq x={100} y={455} start={a(1, 0.65)} tex={T`1 + q = 1464 \div 3 = 488`} size={56} />
        <Eq x={100} y={540} start={a(2, 0.2)} tex={T`q = 487`} size={56} />
        <Tick x={420} y={545} start={a(2, 0.5)} size={46}>no prime ≤ 22 divides 487</Tick>
        <Eq x={100} y={640} start={a(2, 0.82)} tex={T`n = 2 \times 487 = 974`} size={56} />
        {found > 0 && <Chip x={1450} y={190} start={a(0, 0.75)} color={OK} size={50}>found: {found}</Chip>}
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={960} y={185} center start={L3 + 6} tex={T`1464 = 2^3 \times 3 \times 61 \quad \text{even pairs}`} size={52} />
        {PV.map(([tex, , s], k) => (
          <div key={k}>
            <Eq x={160} y={290 + k * 110} start={s} tex={tex} size={58} />
            <X x={1330} y={293 + k * 110} start={s + 14} size={60} />
          </div>
        ))}
      </Win>
      <Win from={L4} to={INF}>
        <Chip x={300} y={330} start={a(4, 0.45)} color={OK} size={90}>1331</Chip>
        <Chip x={300} y={500} start={a(4, 0.7)} color={OK} size={90}>974</Chip>
        <Label x={1440} y={160} size={52} color={C.muted} start={a(4, 0.1)}>answer</Label>
      </Win>
      <Badge x={1440} y={460} value="2" start={a(4, 0.1)} />
      <Chime start={a(4) + scene.lines[4].frames} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={a(1)}>
        <Card x={150} y={190} w={760} h={420} start={4} color={VIO} />
        <Label x={530} y={230} size={52} color={C.muted} start={a(0, 0.3)}>two different primes</Label>
        <Eq x={530} y={330} center start={a(0, 0.4)} tex={pv(T`p \times q`)} size={110} />
        <Card x={1010} y={190} w={760} h={420} start={a(0, 0.6)} color={GRN} />
        <Label x={1390} y={230} size={52} color={C.muted} start={a(0, 0.65)}>a prime cubed</Label>
        <Eq x={1390} y={330} center start={a(0, 0.7)} tex={pv(T`p^3`)} size={110} />
      </Win>
      <Win from={a(1)} to={a(2)}>
        <Rect x={200} y={290} s={0.8} outline={a(1)} cuts={a(1, 0.1)} braces={a(1, 0.1)} pieces={[[[T`1`, a(1, 0.2)]], [[T`p`, a(1, 0.25)]], [[T`q`, a(1, 0.3)]], [[T`pq`, a(1, 0.35)]]]} top={[[T`1 + q`, a(1, 0.1)]]} left={[[T`1 + p`, a(1, 0.1)]]} />
        <Eq x={1100} y={330} start={a(1, 0.45)} tex={T`(1 + p)(1 + q)`} size={84} color={VIO} />
        <Label x={1100} y={450} center={false} size={50} color={C.muted} start={a(1, 0.6)}>= sum of the divisors</Label>
      </Win>
      <SignOff start={a(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-shape': SolShape,
  'sol1-cube': SolCube,
  'sol1-rect': SolRect,
  'sol1-parity': SolParity,
  'sol1-table': SolTable,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the divisor rectangle (1, p, q, pq) with "= 2016". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Only One?', <span key="u" style={{ color: VIO }}>Guess!</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <Rect x={40} y={20} s={0.78} still pieces={[[[T`1`, 0]], [[T`p`, 0]], [[T`q`, 0]], [[T`pq`, 0]]]} pieceSize={78} />
      <div style={{ position: 'absolute', left: 0, top: 500, width: 700, textAlign: 'center', fontSize: 120, fontWeight: 900, lineHeight: 1 }}>= 2016</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
