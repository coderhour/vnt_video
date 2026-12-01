import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-six-ten-fifteen-thousand';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = '#0cc281'; // x / a
const P = '#7b61ff'; // y / b
const A = '#f5a524'; // z / c
const GREY = '#b5bac6';
const GREEN_T = '#119c47';
const tc = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const TX = (s: string) => tc(G, s);
const TY = (s: string) => tc(P, s);
const TZ = (s: string) => tc(A, s);

// ---------- small helpers ----------
/** Absolutely positioned box that fades up at `a` and out at `b`. */
const Fx: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; center?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, b = 1e6, x, y, w, center, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 0) / 2 : x, top: y, width: w, opacity: o, transform: `translateY(${(1 - ease(f, a, 10)) * 18}px)`, whiteSpace: 'nowrap', textAlign: center ? 'center' : 'left', ...style }}>{children}</div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Chip: React.FC<{ color: string; size?: number; solid?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ color, size = 52, solid, children, style }) => (
  <div style={{ display: 'inline-block', background: solid ? color : C.card, color: solid ? '#fff' : C.ink, border: `6px solid ${color}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

// ---------- the equation row, each term in its colour, optional underline + tags ----------
const Eq: React.FC<{ x: number; y: number; size: number; rhs?: string; under?: number; tags?: Record<number, React.ReactNode>; dim?: number[] }> = ({ x, y, size, rhs = '1000', under, tags = {}, dim = [] }) => {
  const f = useCurrentFrame();
  const terms: [string, string][] = [['6x', G], ['10y', P], ['15z', A], [rhs, C.ink]];
  const ops = ['+', '+', '='];
  const nodes: React.ReactNode[] = [];
  terms.forEach(([t, c], i) => {
    nodes.push(
      <div key={`t${i}`} style={{ position: 'relative', padding: '0 6px', opacity: dim.includes(i) ? 0.35 : 1 }}>
        <Tex tex={t} size={size} color={c} />
        {under !== undefined && <div style={{ position: 'absolute', left: 0, right: 0, bottom: -4, height: 10, borderRadius: 5, background: i < 3 ? c : 'transparent', transform: `scaleX(${ease(f, under + i * 8, 14)})`, transformOrigin: 'left' }} />}
        <div style={{ position: 'absolute', left: '50%', top: '100%', transform: 'translateX(-50%)', marginTop: 14 }}>{tags[i]}</div>
      </div>,
    );
    if (i < 3) nodes.push(<div key={`o${i}`} style={{ padding: '0 8px' }}><Tex tex={ops[i]} size={size} /></div>);
  });
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', lineHeight: 1.2, whiteSpace: 'nowrap' }}>{nodes}</div>;
};
const Tag: React.FC<{ a: number; b?: number; color?: string; children: React.ReactNode }> = ({ a, b = 1e6, color = C.muted, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * (1 - ease(f, b, 8));
  if (o <= 0) return null;
  return <div style={{ opacity: o, fontSize: 44, fontWeight: 900, color, whiteSpace: 'nowrap', background: C.card, borderRadius: 14, padding: '0 14px', boxShadow: '0 3px 10px rgba(30,40,80,0.08)' }}>{children}</div>;
};

// ---------- block rows ----------
const STEP = 46;
const Blocks: React.FC<{ x0: number; y: number; n: number; col: (i: number) => string; show?: (i: number) => number; h?: number }> = ({ x0, y, n, col, show = () => 0, h = 56 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const s = show(i);
        if (f < s) return null;
        return <div key={i} style={{ position: 'absolute', left: x0 + i * STEP, top: y, width: 40, height: h, borderRadius: 8, background: col(i), opacity: ease(f, s, 6) }} />;
      })}
    </>
  );
};

// ---------- the question card ----------
const CHOICES = ['465', '496', '528', '561', '595'];
const QCard: React.FC<{ x: number; y: number; w: number; big?: boolean; t0: number; mark?: number; chAt: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, w, big = true, t0, mark, chAt }) => {
  const f = useCurrentFrame();
  const sz = big ? 48 : 42;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: big ? '30px 44px 36px' : '24px 36px 28px', boxShadow: '0 8px 28px rgba(30,40,80,0.09)', ...fadeUp(f, t0) }}>
        <div style={{ fontSize: sz, fontWeight: 700, lineHeight: 1.3 }}>
          How many ordered triples <span style={{ whiteSpace: 'nowrap' }}>(x, y, z)</span> of{' '}
          {mark !== undefined ? <Mark on={mark}>positive</Mark> : 'positive'} whole numbers solve
        </div>
        <div style={{ textAlign: 'center', marginTop: 10 }}>
          <Tex tex={`${TX('6x')}+${TY('10y')}+${TZ('15z')}=1000`} size={big ? 84 : 66} />
        </div>
        <div style={{ display: 'flex', gap: 18, justifyContent: 'center', marginTop: 22 }}>
          {CHOICES.map((c, i) => (
            <div key={i} style={{ ...fadeUp(f, chAt(i), 10), background: C.bg, borderRadius: 18, padding: '8px 22px', fontSize: big ? 48 : 40, fontWeight: 800, whiteSpace: 'nowrap' }}>
              <span style={{ color: C.muted, fontSize: big ? 34 : 30, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Eq x={190} y={230} size={118} under={L(0, 0.15)} />
      <Fx a={L(0, 0.45)} x={170} y={560} style={{}}>
        <div style={{ background: C.card, border: `6px solid ${P}`, borderRadius: 999, padding: '14px 44px', fontSize: 58, fontWeight: 900 }}>more than 500?</div>
      </Fx>
      <Fx a={L(0, 0.7)} x={1030} y={560}>
        <div style={{ background: C.card, border: `6px solid ${GREY}`, borderRadius: 999, padding: '14px 44px', fontSize: 58, fontWeight: 900 }}>fewer than 500?</div>
      </Fx>
      <Text x={960} y={540} w={140} size={110} weight={900} color={P} align="center" style={{ ...fadeUp(f, L(0, 0.55)), transform: `scale(${Math.min(1.1, pop(f, L(0, 0.55)))})` }}>?</Text>
      <Fx a={L(1, 0.05)} x={960} y={720} w={420} center>
        <div style={{ background: P, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 58, fontWeight: 900 }}>Guess now!</div>
      </Fx>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => (
  <QCard x={160} y={140} w={1600} t0={at(s, 0, 0.02)} chAt={(i) => at(s, 0, 0.45 + i * 0.07)} />
);

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, fontSize: 56, fontWeight: 700 }}>
        <Mark on={L(0, 0.1)}>Positive</Mark> whole numbers: no zeros allowed.
      </div>
      <div style={{ position: 'absolute', left: 160, top: 250, display: 'flex', gap: 60, ...fadeUp(f, L(0, 0.4)) }}>
        <Tex tex={`${TX('x')}\\ge 1`} size={84} />
        <Tex tex={`${TY('y')}\\ge 1`} size={84} />
        <Tex tex={`${TZ('z')}\\ge 1`} size={84} />
      </div>
      <Fx a={L(1, 0.35)} x={160} y={400}>
        <Chip color={P} size={60}>example (x, y, z) = (5, 1, 64)</Chip>
      </Fx>
      <Fx a={L(2, 0.1)} x={160} y={550}>
        <Tex tex={`6\\cdot${TX('5')}+10\\cdot${TY('1')}+15\\cdot${TZ('64')}=30+10+960=1000`} size={62} />
      </Fx>
      <Fx a={L(2, 0.8)} x={1690} y={540}>
        <svg width={80} height={80} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Fx>
      <Fx a={L(3, 0.1)} x={160} y={700}>
        <Chip color={G} solid size={54}>goal: count every (x, y, z)</Chip>
      </Fx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={160} w={1060} big={false} t0={0} chAt={() => 4} />
    <Countdown scene={scene} seconds={5} x={1540} y={470} tick={TICK} />
  </>
);

const PatCard: React.FC<{ y: number; label: string; text: React.ReactNode; a: number; on: number; color: string }> = ({ y, label, text, a, on, color }) => {
  const f = useCurrentFrame();
  const filled = f >= on;
  return (
    <div style={{ position: 'absolute', left: 1120, top: y, width: 740, height: 150, background: C.card, borderRadius: 28, border: `6px solid ${filled ? color : C.line}`, display: 'flex', alignItems: 'center', gap: 34, padding: '0 34px', boxShadow: '0 6px 18px rgba(30,40,80,0.08)', ...fadeUp(f, a) }}>
      <div style={{ fontSize: 66, fontWeight: 900, color: filled ? color : C.muted, width: 150 }}>{label}</div>
      <div style={{ opacity: ease(f, on, 10), fontSize: 54, fontWeight: 900, color }}>{text}</div>
    </div>
  );
};

const Forms: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Eq
        x={90}
        y={170}
        size={86}
        dim={f >= L(7, 0.1) && f < L(8) ? [] : []}
        tags={{
          0: (
            <>
              <Tag a={L(1, 0.25)} b={L(3)} color={GREEN_T}>even</Tag>
              <Tag a={L(3, 0.3)} b={L(5)} color={A}>×5?</Tag>
              <Tag a={L(5, 0.3)} color={GREEN_T}>×3</Tag>
            </>
          ),
          1: (
            <>
              <Tag a={L(1, 0.4)} b={L(3)} color={GREEN_T}>even</Tag>
              <Tag a={L(3, 0.1)} b={L(5)} color={GREEN_T}>×5</Tag>
            </>
          ),
          2: (
            <>
              <Tag a={L(1, 0.7)} b={L(3)} color={A}>even?</Tag>
              <Tag a={L(3, 0.2)} b={L(5)} color={GREEN_T}>×5</Tag>
              <Tag a={L(5, 0.5)} color={GREEN_T}>×3</Tag>
            </>
          ),
          3: (
            <>
              <Tag a={L(1, 0.55)} b={L(3)} color={GREEN_T}>even</Tag>
              <Tag a={L(3, 0.4)} b={L(5)} color={GREEN_T}>×5</Tag>
            </>
          ),
        }}
      />
      <Fx a={L(0, 0.5)} b={L(1)} x={90} y={420} style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>find a pattern for each letter</Fx>
      <Fx a={L(2, 0.15)} b={L(3)} x={90} y={430} style={{ fontSize: 56, fontWeight: 800 }}>
        15 is odd, so <span style={{ color: A }}>z</span> is even
      </Fx>
      <Fx a={L(4, 0.15)} b={L(5)} x={90} y={430} style={{ fontSize: 56, fontWeight: 800 }}>
        6 is not a multiple of 5, so <span style={{ color: G }}>x</span> is
      </Fx>
      <Fx a={L(6, 0.1)} b={L(8, 0)} x={90} y={430}>
        <Tex tex={`1000=999+1`} size={72} />
      </Fx>
      <Fx a={L(6, 0.4)} b={L(8, 0)} x={90} y={540}>
        <Tex tex={`999=3\\times333`} size={56} color={C.muted} />
      </Fx>
      <Fx a={L(6, 0.7)} x={90} y={640} style={{ fontSize: 52, fontWeight: 900, color: P }}>1000 leaves remainder 1</Fx>
      <Fx a={L(7, 0.25)} b={L(8, 0)} x={90} y={740} style={{ fontSize: 52, fontWeight: 900, color: P }}>so 10y leaves remainder 1 too</Fx>
      <Fx a={L(8, 0.05)} x={90} y={430} b={L(9, 0.2)}>
        <Tex tex={`10y=\\textcolor{#b5bac6}{9y}+${TY('y')}`} size={72} />
      </Fx>
      <Fx a={L(8, 0.45)} x={90} y={540} b={L(9, 0.2)} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>9y is a multiple of 3</Fx>
      <Fx a={L(8, 0.7)} x={90} y={740} b={L(9, 0.2)} style={{ fontSize: 52, fontWeight: 900, color: P }}>so y leaves remainder 1</Fx>
      <PatCard y={160} label="÷ 2" a={L(0, 0.2)} on={L(2, 0.55)} color={A} text="z = 2, 4, 6, …" />
      <PatCard y={350} label="÷ 5" a={L(0, 0.35)} on={L(4, 0.6)} color={G} text="x = 5, 10, 15, …" />
      <PatCard y={540} label="÷ 3" a={L(0, 0.5)} on={L(9, 0.3)} color={P} text="y = 1, 4, 7, …" />
    </>
  );
};

const Blocks1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const stubOut = 1 - ease(f, L(4, 0.15), 12);
  return (
    <>
      <Fx a={L(1, 0.3)} x={110} y={150}>
        <Tex tex={`${TX('x')}=5${TX('a')}\\;\\Rightarrow\\;6x=30${TX('a')}`} size={62} />
      </Fx>
      <Fx a={L(2, 0.3)} x={110} y={235}>
        <Tex tex={`${TZ('z')}=2${TZ('c')}\\;\\Rightarrow\\;15z=30${TZ('c')}`} size={62} />
      </Fx>
      <Fx a={L(3, 0.3)} x={110} y={320}>
        <Tex tex={`${TY('y')}=3${TY('b')}+1\\;\\Rightarrow\\;10y=30${TY('b')}+10`} size={62} />
      </Fx>
      <Fx a={L(4, 0.2)} x={110} y={425}>
        <Tex tex={`30${TX('a')}+30${TY('b')}+30${TZ('c')}+10=1000`} size={62} />
      </Fx>
      <Fx a={L(5, 0.05)} x={110} y={515}>
        <Tex tex={`30(${TX('a')}+${TY('b')}+${TZ('c')})=990`} size={62} />
      </Fx>
      <Fx a={L(5, 0.55)} x={900} y={515}>
        <Tex tex={`${TX('a')}+${TY('b')}+${TZ('c')}=33`} size={72} />
      </Fx>
      {/* the stub (10) and the 33 blocks of 30 */}
      <div style={{ position: 'absolute', left: 178, top: 650, width: 14, height: 56, borderRadius: 4, background: GREY, opacity: ease(f, L(4, 0.35), 8) * stubOut }} />
      <Fx a={L(4, 0.35)} b={L(4, 0.15)} x={150} y={715} style={{ display: 'none' }}>.</Fx>
      <div style={{ position: 'absolute', left: 150, top: 712, width: 70, textAlign: 'center', fontSize: 34, fontWeight: 900, color: C.muted, opacity: ease(f, L(4, 0.35), 8) * stubOut }}>10</div>
      <Blocks x0={200} y={650} n={33} col={() => '#d5d9e4'} show={(i) => L(4, 0.4) + i * 2} />
      <Fx a={L(5, 0.4)} x={960} y={730} w={600} center style={{ fontSize: 50, fontWeight: 900, color: C.ink }}>33 blocks of 30</Fx>
      <Fx a={L(5, 0.15)} x={150} y={715} style={{ fontSize: 44, fontWeight: 900, color: C.muted }}>−10</Fx>
      <Fx a={L(0, 0.1)} b={L(6, 0.3)} x={1180} y={150}>
        <Chip color={G} size={54}>x = 5, 10, …</Chip>
      </Fx>
      <Fx a={L(0, 0.2)} b={L(6, 0.6)} x={1180} y={265}>
        <Chip color={A} size={54}>z = 2, 4, …</Chip>
      </Fx>
      <Fx a={L(0, 0.3)} b={L(7, 0.25)} x={1180} y={380}>
        <Chip color={P} size={54}>y = 1, 4, 7, …</Chip>
      </Fx>
      <Fx a={L(6, 0.3)} x={1180} y={150}>
        <Chip color={G} size={54}>a ≥ 1 <span style={{ color: C.muted, fontSize: 48 }}>(x ≥ 5)</span></Chip>
      </Fx>
      <Fx a={L(6, 0.6)} x={1180} y={265}>
        <Chip color={A} size={54}>c ≥ 1 <span style={{ color: C.muted, fontSize: 48 }}>(z ≥ 2)</span></Chip>
      </Fx>
      <Fx a={L(7, 0.25)} x={1180} y={380}>
        <Chip color={P} solid size={54}>b ≥ 0 <span style={{ opacity: 0.85, fontSize: 48 }}>(y = 1 ok)</span></Chip>
      </Fx>
    </>
  );
};

const Count: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  // block state: whole blocks only, stepped one at a time
  let st: { a: number; c: number } | null = null;
  const stepC = (i: number, max: number) => 1 + Math.min(max - 1, Math.max(0, Math.floor(((f - L(i, 0.2)) / (L(i, 0.9) - L(i, 0.2))) * max)));
  if (f >= L(1, 0.15) && f < L(2, 0.15)) st = { a: 1, c: stepC(1, 32) };
  else if (f >= L(2, 0.15) && f < L(3, 0.4)) st = { a: 2, c: stepC(2, 31) };
  else if (f >= L(3, 0.4)) st = { a: 32, c: 1 };
  const col = (i: number) => (!st ? '#d5d9e4' : i < st.a ? G : i >= 33 - st.c ? A : P);
  const cols = [1120, 1300, 1690];
  const Row: React.FC<{ y: number; a: number; cells: [string, string, string]; mute?: boolean }> = ({ y, a, cells, mute }) => (
    <Fx a={a} x={1100} y={y}>
      <div style={{ display: 'flex', fontSize: 52, fontWeight: 900, width: 760 }}>
        <div style={{ width: 200, color: G }}>{cells[0]}</div>
        <div style={{ width: 400, color: mute ? C.muted : A }}>{cells[1]}</div>
        <div style={{ width: 160, color: C.ink, textAlign: 'right' }}>{cells[2]}</div>
      </div>
    </Fx>
  );
  void cols;
  const px = (i: number) => 120 + i * 150 + 50;
  return (
    <>
      <Blocks x0={200} y={160} n={33} col={col} show={(i) => i * 1} />
      <Fx a={L(0, 0.3)} b={L(4)} x={100} y={270} style={{ fontSize: 46, fontWeight: 800 }}>pick a and c, and b fills the gap</Fx>
      <Fx a={L(0, 0.55)} b={L(4)} x={100} y={340}>
        <Tex tex={`${TY('b')}=33-${TX('a')}-${TZ('c')}\\ge 0`} size={60} />
      </Fx>
      {/* table */}
      <Fx a={L(0, 0.7)} x={1100} y={270}>
        <div style={{ display: 'flex', fontSize: 42, fontWeight: 800, color: C.muted, width: 760, borderBottom: `4px solid ${C.line}`, paddingBottom: 6 }}>
          <div style={{ width: 200 }}>a</div>
          <div style={{ width: 400 }}>c can be</div>
          <div style={{ width: 160, textAlign: 'right' }}>choices</div>
        </div>
      </Fx>
      <Row y={345} a={L(1, 0.12)} cells={['1', '1 … 32', '32']} />
      <Row y={420} a={L(2, 0.12)} cells={['2', '1 … 31', '31']} />
      <Row y={495} a={L(3, 0.1)} cells={['⋮', '⋮', '⋮']} mute />
      <Row y={570} a={L(3, 0.3)} cells={['32', '1', '1']} />
      {/* sum row with pairing arcs */}
      <Fx a={L(4, 0.05)} x={100} y={600} style={{ fontSize: 60, fontWeight: 900 }}>
        <div style={{ position: 'relative', width: 800, height: 80 }}>
          {['32', '31', '⋯', '2', '1'].map((t, i) => (
            <div key={i} style={{ position: 'absolute', left: i * 150, top: 0, width: 100, textAlign: 'center' }}>{t}</div>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: 'absolute', left: i * 150 + 100, top: 0, width: 50, textAlign: 'center', color: C.muted }}>+</div>
          ))}
        </div>
      </Fx>
      <Stage>
        {[[0, 4, 390, 425], [1, 3, 497, 505]].map(([i2, j2, top, ly], n) => {
          const o = ease(f, L(4, 0.35 + n * 0.12), 12);
          const x1 = px(i2);
          const x2 = px(j2);
          return (
            <g key={n} opacity={o}>
              <path d={`M${x1} 590 C${x1} ${top} ${x2} ${top} ${x2} 590`} fill="none" stroke={n === 0 ? P : '#9a89ff'} strokeWidth={6} strokeLinecap="round" />
              <text x={(x1 + x2) / 2} y={ly} fontSize={44} fontWeight={900} fill={P} textAnchor="middle" fontFamily="Nunito">33</text>
            </g>
          );
        })}
      </Stage>

      <Fx a={L(4, 0.7)} x={100} y={680} style={{ fontSize: 46, fontWeight: 800, color: P }}>16 pairs, each adds up to 33</Fx>
      <Fx a={L(5, 0.05)} x={100} y={735}>
        <Tex tex={`16\\times33=`} size={80} />
      </Fx>
      <Fx a={L(5, 0.73)} x={560} y={735}>
        <Tex tex="528" size={80} color={GREEN_T} />
      </Fx>
      {(() => {
        const g = ease(f, L(6, 0.2), 10);
        if (g <= 0) return null;
        const pulse = 0.5 + 0.5 * Math.sin((f - L(6, 0.2)) / 5);
        return (
          <div style={{ position: 'absolute', left: 760, top: 745, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900, opacity: g, whiteSpace: 'nowrap', boxShadow: `0 0 ${18 + 22 * pulse}px rgba(33,196,93,0.65)` }}>
            528 &gt; 500 ✓
          </div>
        );
      })()}
      <Fx a={L(6, 0.55)} x={1250} y={650}>
        <div style={{ transform: `scale(${Math.min(1.08, pop(f, L(6, 0.55)))})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 30, padding: '2px 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>C &nbsp;528</div>
      </Fx>
      <Chime at={at(s, 6, 0.96)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const X0 = 180;
  const Y = 250;
  const D1 = 5; // divider after block 5
  const D2 = 12; // divider after block 12
  const cut = f >= L(4, 0.45);
  const col = (i: number) => {
    if (i === 33) return P;
    if (!cut) return '#d5d9e4';
    return i < D1 ? G : i < D2 ? P : A;
  };
  const gaps = Math.min(33, Math.max(0, Math.floor(((f - L(3, 0.2)) / (L(3, 0.85) - L(3, 0.2))) * 33) + 1));
  const gapOn = f >= L(3, 0.2);
  const label = (a: number, b: number, t: React.ReactNode) => <Fx a={a} b={b} x={960} y={150} w={1400} center style={{ fontSize: 54, fontWeight: 900 }}>{t}</Fx>;
  const dropX = (k: number) => X0 + k * STEP - 3 - 4;
  return (
    <>
      {label(L(0, 0.15), L(1, 0.05), '33 blocks to share')}
      {label(L(1, 0.05), L(2), <>lend <span style={{ color: P }}>b</span> one extra block</>)}
      {label(L(2, 0.05), L(3, 0.1), '34 blocks, every part ≥ 1')}
      {label(L(3, 0.1), L(4, 0.2), gapOn ? `${gaps} gaps between neighbours` : '')}
      {label(L(4, 0.2), L(5, 0.1), 'two dividers make three parts')}
      <Blocks x0={X0} y={Y} n={33} col={col} show={(i) => L(0, 0.1) + i * 1} />
      {/* the lent block drops in */}
      {(() => {
        const a = L(1, 0.35);
        const p = ease(f, a, 18);
        if (f < a) return null;
        return <div style={{ position: 'absolute', left: X0 + 33 * STEP, top: Y - (1 - p) * 90, width: 40, height: 56, borderRadius: 8, background: cut ? A : P, opacity: Math.min(1, p * 2), boxShadow: p < 1 ? '0 0 18px rgba(123,97,255,0.6)' : 'none' }} />;
      })()}
      {/* gap dots */}
      {gapOn && (
        <Stage>
          {range(33).map((g) => (g < gaps ? <circle key={g} cx={X0 + g * STEP + 43} cy={Y + 80} r={7} fill={C.muted} opacity={f >= L(4, 0.2) && (g === D1 - 1 || g === D2 - 1) ? 0 : 0.85} /> : null))}
        </Stage>
      )}
      {/* dividers */}
      {[D1, D2].map((k, i) => {
        const a = L(4, 0.15 + i * 0.12);
        if (f < a) return null;
        const p = ease(f, a, 12);
        return <div key={k} style={{ position: 'absolute', left: dropX(k) + 3, top: Y - 24 - (1 - p) * 70, width: 8, height: 104, borderRadius: 4, background: C.ink, opacity: p }} />;
      })}
      {/* part labels */}
      {[
        [0, D1, 'a = 5', G],
        [D1, D2, 'b + 1 = 7', P],
        [D2, 34, 'c = 22', A],
      ].map(([lo, hi, t, c], i) => (
        <Fx key={i} a={L(4, 0.5 + i * 0.1)} b={L(5, 0.05)} x={X0 + ((lo as number) + (hi as number)) * STEP / 2 - 3} y={Y + 110} w={300} center style={{ fontSize: 44, fontWeight: 900, color: c as string }}>{t}</Fx>
      ))}
      <Fx a={L(1, 0.6)} b={L(4, 0.3)} x={960} y={450} w={1200} center>
        <Tex tex={`${TX('a')}+(${TY('b')}+1)+${TZ('c')}=34`} size={80} />
      </Fx>
      <Fx a={L(4, 0.6)} b={L(5, 0.05)} x={960} y={440} w={1200} center>
        <Tex tex={`${TX('5')}+${TY('7')}+${TZ('22')}=34`} size={80} />
      </Fx>
      <Fx a={L(4, 0.8)} b={L(5, 0.05)} x={960} y={560} w={1300} center>
        <Tex tex={`(x,y,z)=(25,19,44):\\;150+190+660=1000`} size={52} color={C.muted} />
      </Fx>
      <Fx a={L(5, 0.1)} x={100} y={440}>
        <Tex tex={`33\\times32`} size={96} />
      </Fx>
      <Fx a={L(5, 0.15)} x={100} y={580} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>33 choices for one divider, 32 for the other</Fx>
      <Fx a={L(6, 0.55)} x={520} y={440}>
        <Tex tex={`\\div\\,2`} size={96} />
      </Fx>
      <Fx a={L(6, 0.15)} x={100} y={660} style={{ fontSize: 48, fontWeight: 800, color: P }}>swapping the two dividers = the same split</Fx>
      <Fx a={L(7, 0.1)} x={760} y={440}>
        <Tex tex="=528" size={96} color={GREEN_T} />
      </Fx>
      <Fx a={L(7, 0.35)} x={1140} y={450}>
        <svg width={92} height={92} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Fx>
      <Fx a={L(8, 0.2)} x={960} y={730} w={1300} center>
        <Chip color={P} solid size={52}>fixed total → blocks and dividers</Chip>
      </Fx>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const Card: React.FC<{ x: number; y: number; a: number; letter: string; val: string; tex: string; note: React.ReactNode; noteAt?: number; children?: React.ReactNode }> = ({ x, y, a, letter, val, tex, note, noteAt = a, children }) => (
    <Fx a={a} x={x} y={y} w={840}>
      <div style={{ width: 840, height: 330, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 30, padding: '12px 30px', boxShadow: '0 8px 22px rgba(239,67,67,0.12)', whiteSpace: 'normal', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ background: C.red, color: '#fff', borderRadius: 16, padding: '0 22px', fontSize: 52, fontWeight: 900 }}>{letter}</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>{val}</div>
          <svg width={50} height={50} viewBox="0 0 50 50" style={{ marginLeft: 'auto' }}><path d="M8 8 L42 42 M42 8 L8 42" stroke={C.red} strokeWidth={8} strokeLinecap="round" /></svg>
        </div>
        <div style={{ marginTop: 10 }}><Tex tex={tex} size={52} /></div>
        <div style={{ position: 'absolute', left: 30, bottom: 12, fontSize: 46, fontWeight: 800, color: C.muted, opacity: ease(f, noteAt, 10), lineHeight: 1.25, whiteSpace: 'nowrap' }}>{note}</div>
        {children}
      </div>
    </Fx>
  );
  return (
    <>
      <Card x={90} y={130} a={L(0, 0.05)} letter="B" val="496" tex={`b\\ge1\\;\\Rightarrow\\;\\dbinom{32}{2}=496`} note={<>drops the 32 triples with y = 1</>} noteAt={L(1, 0.2)} />
      <Card x={990} y={130} a={L(2, 0.05)} letter="D" val="561" tex={`\\dbinom{34}{2}=561`} note="if x or z could be 0" noteAt={L(2, 0.3)} />
      <Card x={90} y={490} a={L(3, 0.05)} letter="E" val="595" tex={`\\dbinom{35}{2}=595`} note="both could be 0" noteAt={L(3, 0.25)}>
        <div style={{ position: 'absolute', right: 30, bottom: 26, transform: `rotate(-6deg) scale(${Math.min(1.1, pop(f, L(3, 0.6)))})`, opacity: f >= L(3, 0.6) ? 1 : 0, border: `5px solid ${C.red}`, color: C.red, borderRadius: 14, padding: '2px 18px', fontSize: 48, fontWeight: 900 }}>0 isn’t positive</div>
      </Card>
      <Card x={990} y={490} a={L(4, 0.05)} letter="A" val="465" tex={`1+2+\\cdots+30=465`} note={<>the list is missing <span style={{ color: C.red }}>31 and 32</span></>} noteAt={L(5, 0.3)}>
        <div style={{ position: 'absolute', left: 30, top: 172, opacity: ease(f, L(5, 0.1), 10) }}><Tex tex={`\\text{real list: }1+\\cdots+30+${tc(C.red, '31+32')}`} size={48} /></div>
      </Card>
      <Fx a={L(5, 0.75)} x={760} y={48} style={{}}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 50, fontWeight: 900 }}>C 528 ✓</div>
      </Fx>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fx a={at(s, 0, 0.05)} x={960} y={260} w={1600} center>
        <Tex tex={`${TX('6x')}+${TY('10y')}+${TZ('15z')}=500`} size={120} />
      </Fx>
      <Fx a={at(s, 0, 0.45)} x={960} y={470} w={1500} center style={{ fontSize: 56, fontWeight: 800 }}>
        positive whole numbers: how many <span style={{ whiteSpace: 'nowrap' }}>(x, y, z)</span>?
      </Fx>
      <div style={{ opacity: ease(f, 0, 1) }} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fx a={4} x={560} y={200} w={1000} center>
      <Tex tex={`${TX('6x')}+${TY('10y')}+${TZ('15z')}=500`} size={96} />
    </Fx>
    <Fx a={10} x={560} y={380} w={1000} center style={{ fontSize: 52, fontWeight: 800 }}>
      positive whole numbers: how many?
    </Fx>
    <Countdown scene={scene} seconds={5} x={1500} y={470} tick={TICK} />
  </>
);

const VarSolve: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Fx a={L(0, 0.2)} x={100} y={150}>
        <Chip color={A} size={50}>z = 2, 4, 6, …</Chip>
      </Fx>
      <Fx a={L(0, 0.55)} x={560} y={150}>
        <Chip color={G} size={50}>x = 5, 10, 15, …</Chip>
      </Fx>
      <Fx a={L(1, 0.2)} x={100} y={275}>
        <Tex tex={`500=498+2`} size={64} />
      </Fx>
      <Fx a={L(1, 0.5)} x={700} y={275}>
        <Tex tex={`${TY('y')}=2,\\,5,\\,8,\\,\\dots`} size={64} />
      </Fx>
      <Fx a={L(2, 0.1)} x={100} y={385}>
        <Tex tex={`10${TY('y')}=30${TY('b')}+20`} size={64} />
      </Fx>
      <Fx a={L(2, 0.5)} x={700} y={385}>
        <Tex tex={`500-20=480`} size={64} />
      </Fx>
      <Fx a={L(3, 0.2)} x={100} y={495}>
        <Tex tex={`${TX('a')}+${TY('b')}+${TZ('c')}=16`} size={72} />
      </Fx>
      <Fx a={L(3, 0.5)} x={700} y={505}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>a, c ≥ 1 and b ≥ 0, as before</span>
      </Fx>
      <Fx a={L(4, 0.1)} x={100} y={620}>
        <Tex tex={`15+14+\\cdots+1=`} size={72} />
      </Fx>
      <Fx a={L(4, 0.78)} x={850} y={612}>
        <Tex tex="120" size={88} color={GREEN_T} />
      </Fx>
      <Fx a={L(4, 0.82)} x={1130} y={620}>
        <svg width={88} height={88} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Fx>
      <Fx a={L(4, 0.88)} x={1250} y={632} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>
        check: (75, 2, 2)
      </Fx>
      <Chime at={at(s, 4, 0.98)} />
    </>
  );
};

const MiniCard: React.FC<{ x: number; y: number; a: number; label: string; color: string }> = ({ x, y, a, label, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 170, background: C.card, border: `6px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color, boxShadow: '0 6px 18px rgba(30,40,80,0.08)', ...fadeUp(f, a) }}>{label}</div>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const cut = (i: number) => (i < 8 ? G : i < 18 ? P : A);
  return (
    <>
      <MiniCard x={190} y={180} a={L(0, 0.1)} label="÷ 2" color={A} />
      <MiniCard x={770} y={180} a={L(0, 0.25)} label="÷ 3" color={P} />
      <MiniCard x={1350} y={180} a={L(0, 0.4)} label="÷ 5" color={G} />
      <Fx a={L(0, 0.55)} x={960} y={400} w={1500} center style={{ fontSize: 56, fontWeight: 900 }}>find each letter’s pattern</Fx>
      <Blocks x0={200} y={560} n={33} col={cut} show={(i) => L(1, 0.05) + i} />
      {[8, 18].map((k, i) => (
        <Fx key={k} a={L(1, 0.3 + i * 0.1)} x={200 + k * STEP - 7} y={540} w={8}>
          <div style={{ width: 8, height: 96, borderRadius: 4, background: C.ink }} />
        </Fx>
      ))}
      <Fx a={L(1, 0.5)} x={960} y={680} w={1500} center style={{ fontSize: 54, fontWeight: 900 }}>share the blocks, count the ways</Fx>
      <SignOff start={at(s, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-forms': Forms,
  'sol1-blocks': Blocks1,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the coloured equation above a coloured row of blocks of 30 with two dividers. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span style={{ color: P }}>500?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={110} fontSize={104} fontWeight={900} textAnchor="middle" fontFamily="Nunito">
        <tspan fill={G}>6x</tspan><tspan fill={C.ink}>+</tspan><tspan fill={P}>10y</tspan><tspan fill={C.ink}>+</tspan><tspan fill={A}>15z</tspan>
      </text>
      <text x={340} y={235} fontSize={112} fontWeight={900} textAnchor="middle" fontFamily="Nunito" fill={C.ink}>= 1000</text>
      {range(33).map((i) => (
        <rect key={i} x={10 + i * 20.3} y={350} width={16} height={170} rx={4} fill={i < 8 ? G : i < 18 ? P : A} />
      ))}
      {[8, 18].map((k) => (
        <rect key={k} x={10 + k * 20.3 - 6} y={320} width={9} height={230} rx={4} fill={C.ink} />
      ))}
      <text x={340} y={610} fontSize={60} fontWeight={900} textAnchor="middle" fontFamily="Nunito" fill={C.muted}>blocks of 30</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
