import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Scene, type Timeline, Explainer, at as L } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Mark, Pill } from '../../lib/ui';

export const SLUG = '2026-12-25-when-trinomial-divides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const t = String.raw;
const G = C.primary;
const GREY = '#d5d9e3';
const col = (c: string, s: string) => t`\textcolor{${c}}{${s}}`;
const DIV = t`x^2+x+1`;
const BIG = t`x^{2n}+x^{n}+1`;

// ---------------------------------------------------------------- helpers
/** Absolutely placed block that fades up at `s` and out at `e`. */
const At: React.FC<{ s?: number; e?: number; x: number; y: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ s = -5, e, x, y, w, style, children }) => {
  const f = useCurrentFrame();
  const o = e === undefined ? 1 : 1 - ease(f, e, 10);
  if (f < s - 1 || o <= 0) return null;
  const fu = fadeUp(f, s);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', ...fu, opacity: (fu.opacity as number) * o, ...style }}>{children}</div>;
};
const X: React.FC<{ s?: number; e?: number; x: number; y: number; tex: string; size?: number; color?: string }> = ({ s, e, x, y, tex, size = 64, color }) => (
  <At s={s} e={e} x={x} y={y}><Tex tex={tex} size={size} color={color} /></At>
);
const Words: React.FC<{ s?: number; e?: number; x: number; y: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ s, e, x, y, size = 44, color = C.ink, weight = 800, children }) => (
  <At s={s} e={e} x={x} y={y}><div style={{ fontSize: size, fontWeight: weight, color }}>{children}</div></At>
);
const Tag: React.FC<{ s?: number; e?: number; x: number; y: number; color: string; children: React.ReactNode }> = ({ s, e, x, y, color, children }) => (
  <At s={s} e={e} x={x} y={y}><div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 40, fontWeight: 900 }}>{children}</div></At>
);
const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.25} /></Sequence>
);

const TILE = { g: C.green, r: C.red } as const;
const Tile: React.FC<{ x: number; y: number; size?: number; label?: string; to?: 'g' | 'r'; at?: number; s?: number; e?: number; pulse?: number; fs?: number }> = ({ x, y, size = 84, label = '', to, at = -5, s = -5, e, pulse, fs }) => {
  const f = useCurrentFrame();
  const o = e === undefined ? 1 : 1 - ease(f, e, 10);
  if (f < s - 1 || o <= 0) return null;
  const on = to && f >= at;
  const pop = on ? 1 + 0.18 * (1 - ease(f, at, 10)) : 1;
  const pl = pulse === undefined ? 1 : 1 + 0.25 * Math.sin(Math.PI * ease(f, pulse, 24)) * (1 - ease(f, pulse + 24, 1));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.2, background: on ? TILE[to] : GREY, color: on ? '#fff' : '#5b6272', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (label.length > 2 ? 40 : 48), fontWeight: 900, opacity: (fadeUp(f, s, 10).opacity as number) * o, transform: `scale(${pop * pl})` }}>
      {label}
    </div>
  );
};
/** Tile row: items [label, colour, frame]. */
const TileRow: React.FC<{ x: number; y: number; items: [string, ('g' | 'r')?, number?][]; s?: number; e?: number; pitch?: number; gap?: number }> = ({ x, y, items, s = -5, e, pitch = 100, gap = 0 }) => (
  <>{items.map(([l, c, a], i) => <Tile key={i} x={x + i * pitch} y={y} label={l} to={c} at={a} s={s + i * gap} e={e} />)}</>
);

/** The number strip n = 1..N (84 px tiles, pitch 100, centred for 12). */
const X0 = 368;
const Strip: React.FC<{ n: number; y?: number; s?: number; cols?: Record<number, ['g' | 'r', number]>; appear?: (i: number) => number; q?: number[]; qEnd?: (i: number) => number }> = ({ n, y = 730, s = -5, cols = {}, appear, q = [], qEnd }) => (
  <>
    {range(n).map((k) => {
      const i = k + 1;
      const c = cols[i];
      return <Tile key={i} x={X0 + k * 100} y={y} label={String(i)} to={c?.[0]} at={c?.[1]} s={appear ? appear(i) : s} />;
    })}
    {q.map((i) => <At key={i} s={s} e={qEnd?.(i)} x={X0 + (i - 1) * 100 + 26} y={y - 62}><div style={{ fontSize: 52, fontWeight: 900, color: C.violet }}>?</div></At>)}
  </>
);

/** Curved "+k" arrow between tiles a and b of the strip. */
const Arc: React.FC<{ a: number; b: number; s: number; label: string; y?: number }> = ({ a, b, s, label, y = 722 }) => {
  const f = useCurrentFrame();
  const x1 = X0 + (a - 1) * 100 + 42;
  const x2 = X0 + (b - 1) * 100 + 42;
  const p = ease(f, s, 18);
  if (p <= 0) return null;
  const mid = (x1 + x2) / 2;
  const d = `M ${x1} ${y} Q ${mid} ${y - 110} ${x2 - 4} ${y - 8}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
      <path d={d} fill="none" stroke={C.violet} strokeWidth={6} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - p)} />
      <polygon points={`${x2 - 4},${y - 2} ${x2 - 26},${y - 36} ${x2 + 10},${y - 34}`} fill={C.violet} opacity={p > 0.95 ? 1 : 0} />
      <text x={mid} y={y - 70} fontSize={48} fontWeight={900} fill={C.violet} textAnchor="middle" opacity={p}>{label}</text>
    </svg>
  );
};

/** Tool card: "x³ → 1" with a caption word. */
const Card: React.FC<{ x: number; y: number; s: number; word: string; tex?: string }> = ({ x, y, s, word, tex = t`x^3\to 1` }) => (
  <At s={s} x={x} y={y}>
    <div style={{ background: C.card, border: `4px solid ${C.violet}`, borderRadius: 26, padding: '14px 36px', textAlign: 'center', boxShadow: '0 8px 24px rgba(123,97,255,0.18)' }}>
      <Tex tex={tex} size={84} />
      <div style={{ fontSize: 40, fontWeight: 800, color: C.violet, marginTop: -4 }}>{word}</div>
    </div>
  </At>
);

/** Machine row: power on the left, an arrow labelled "leaves", the small leftover on the right. */
const Mach: React.FC<{ x: number; y: number; a: string; b: string; s: number; e?: number; word?: string; size?: number; bColor?: string }> = ({ x, y, a, b, s, e, word = 'leaves', size = 76, bColor }) => (
  <At s={s} e={e} x={x} y={y}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <Tex tex={a} size={size} />
      <div style={{ textAlign: 'center', width: 220 }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.violet }}>{word}</div>
        <svg width={220} height={30} viewBox="0 0 220 30"><line x1={4} y1={15} x2={196} y2={15} stroke={C.violet} strokeWidth={7} strokeLinecap="round" /><polygon points="216,15 192,2 192,28" fill={C.violet} /></svg>
      </div>
      <Tex tex={b} size={size} color={bColor} />
    </div>
  </At>
);

const Meter: React.FC<{ x: number; y: number; label: string; color?: string; frac?: number; at?: number; val?: string; s?: number; e?: number }> = ({ x, y, label, color = C.muted, frac, at = 0, val, s = -5, e }) => {
  const f = useCurrentFrame();
  const h = frac === undefined ? 0 : 400 * frac * ease(f, at, 40);
  return (
    <At s={s} e={e} x={x} y={y}>
      <div style={{ width: 200, textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, color, marginBottom: 14 }}>{label}</div>
        <div style={{ position: 'relative', width: 200, height: 400, borderRadius: 28, border: `6px solid ${C.line}`, background: C.card, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h, background: color }} />
          {frac === undefined && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.line }}>?</div>}
        </div>
        {val && <div style={{ fontSize: 76, fontWeight: 900, color, marginTop: 8, opacity: ease(f, at + 30, 10) }}>{val}</div>}
      </div>
    </At>
  );
};

const CHOICES = ['33', '34', '50', '66', '67'];
const ChoiceRow: React.FC<{ x: number; y: number; s?: number; hl?: (i: number) => number; done?: Record<number, [string, number]> }> = ({ x, y, s = -5, hl, done = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, opacity: ease(f, s, 10) }}>
      {CHOICES.map((c, i) => {
        const h = hl ? ease(f, hl(i), 6) * (1 - ease(f, hl(i) + 16, 10)) : 0;
        const d = done[i];
        const on = d && f >= d[1];
        return (
          <div key={i} style={{ background: on ? d[0] : h > 0 ? C.violetSoft : C.card, color: on ? '#fff' : C.ink, border: `4px solid ${on ? d[0] : h > 0 ? C.violet : 'transparent'}`, borderRadius: 20, padding: '12px 30px', fontSize: 56, fontWeight: 800, transform: `scale(${1 + 0.08 * h})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.55, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ scene?: Scene; w?: number; size?: number }> = ({ scene, w = 1640, size = 56 }) => {
  const m = (i: number, o = 0.1) => (scene ? L(scene, i, o) : 1e9);
  return (
    <At x={140} y={130} w={w} style={{ whiteSpace: 'normal' }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '26px 40px', fontSize: size, lineHeight: 1.55, fontWeight: 700, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        For how many integers <Tex tex="n" size={size + 4} />, <Mark on={m(0)}><Tex tex={t`1\le n\le 100`} size={size + 4} /></Mark>, is{' '}
        <Mark on={m(1)}><Tex tex={DIV} size={size + 4} /></Mark> a factor of <Mark on={m(1, 0.55)}><Tex tex={BIG} size={size + 4} /></Mark>?
      </div>
    </At>
  );
};

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => (
  <>
    <X x={140} y={150} size={120} tex={t`\dfrac{${BIG}}{${col(G, DIV)}}`} />
    <X x={140} y={515} size={76} tex={t`n = 1, 2, 3, \dots, 100`} />
    <Meter x={1200} y={170} label="works ?" s={L(scene, 0, 0.1)} />
    <Meter x={1500} y={170} label="fails ?" s={L(scene, 0, 0.1)} />
    <At s={L(scene, 1, 0.05)} x={140} y={650}><Pill x={0} y={0} color={C.violet} style={{ fontSize: 64, padding: '14px 44px' }}>Guess now!</Pill></At>
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <ChoiceRow x={140} y={520} hl={(i) => L(scene, 2, 0.05 + i * 0.17)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const cols = [C.amber, C.violet, C.blue, G];
  return (
    <>
      {range(4).map((r) => (
        <At key={r} s={L(scene, 0, 0.05 + r * 0.06)} x={140} y={130 + r * 76}>
          <svg width={240} height={70}>{range(3).map((c) => <circle key={c} cx={30 + c * 76} cy={32} r={28} fill={cols[r]} />)}</svg>
        </At>
      ))}
      <X s={L(scene, 0, 0.3)} x={470} y={150} size={68} tex={t`12\div 3 \to \text{remainder } 0`} />
      <Words s={L(scene, 0, 0.55)} x={470} y={260} size={52} color={G}>so 3 is a factor of 12</Words>
      <X s={L(scene, 1, 0.05)} x={140} y={500} size={60} tex={t`(${BIG})\div(${DIV}) \to \text{remainder } 0\,?`} />
      <At s={L(scene, 1, 0.5)} x={140} y={650}><Pill x={0} y={0} color={G} style={{ fontSize: 48 }}>count every n with remainder 0</Pill></At>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1100} size={46} />
    <ChoiceRow x={140} y={540} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const S1Small: SceneComponent = ({ scene }) => (
  <>
    <X x={140} y={130} tex={t`n=1:\;\; ${DIV}`} s={L(scene, 0, 0.05)} />
    <Tag s={L(scene, 0, 0.5)} x={1000} y={150} color={G}>the divisor itself</Tag>
    <X x={140} y={240} tex={t`n=2:\;\; x^{4}+x^{2}+1`} s={L(scene, 1, 0.05)} />
    <Words s={L(scene, 1, 0.5)} x={1000} y={252} color={C.muted} size={46}>2n = 4, n = 2</Words>
    <X x={140} y={350} tex={t`(x^2+1)^2 = x^4+${col(C.amber, '2x^2')}+1`} s={L(scene, 2, 0.05)} />
    <X x={140} y={460} tex={t`x^4+x^2+1 = (x^2+1)^2 - x^2`} s={L(scene, 2, 0.6)} />
    <X x={140} y={570} tex={t`= (x^2+1+x)(x^2+1-x)`} s={L(scene, 3, 0.05)} e={L(scene, 3, 0.5)} />
    <X x={140} y={570} tex={t`= (${col(G, DIV)})(x^2-x+1)`} s={L(scene, 3, 0.5)} />
    <X x={1240} y={580} size={48} color={C.muted} tex={t`a^2-b^2=(a+b)(a-b)`} s={L(scene, 3, 0.05)} />
    <Strip n={6} cols={{ 1: ['g', L(scene, 0, 0.85)], 2: ['g', L(scene, 3, 0.85)] }} />
  </>
);

const S1Three: SceneComponent = ({ scene }) => (
  <>
    <X x={140} y={130} tex={t`n=3:\;\; x^6+x^3+1`} s={L(scene, 0, 0.05)} />
    <X x={140} y={250} size={52} tex={t`(x-1)(${DIV}) = x^3+x^2+x-x^2-x-1`} s={L(scene, 1, 0.05)} e={L(scene, 1, 0.5)} />
    <X x={140} y={250} size={52} tex={t`(x-1)(${DIV}) = x^3+\cancel{x^2}+\cancel{x}-\cancel{x^2}-\cancel{x}-1`} s={L(scene, 1, 0.5)} e={L(scene, 2, 0)} />
    <X x={140} y={360} tex={t`= x^3-1`} s={L(scene, 1, 0.7)} e={L(scene, 2, 0)} />
    <X x={140} y={250} tex={t`x^3 = ${col(C.muted, '(x^3-1)')} + ${col(G, '1')}`} s={L(scene, 2, 0.05)} />
    <Words s={L(scene, 2, 0.4)} x={760} y={266} color={C.muted} size={40}>multiple of the divisor</Words>
    <Card x={1400} y={130} s={L(scene, 2, 0.1)} word="leaves" />
    <X x={140} y={360} tex={t`x^6 = x^3\cdot x^3 \to 1\cdot 1`} s={L(scene, 3, 0.05)} />
    <X x={140} y={470} size={52} tex={t`x^6 = ${col(C.muted, '(x^3-1)(x^3+1)')} + ${col(G, '1')}`} s={L(scene, 3, 0.45)} />
    <Words s={L(scene, 3, 0.6)} x={900} y={480} color={C.muted} size={40}>multiple of the divisor</Words>
    <X x={140} y={590} tex={t`x^6+x^3+1 \to 1+1+1 = 3`} s={L(scene, 4, 0.05)} />
    <Tag s={L(scene, 4, 0.5)} x={1200} y={605} color={C.red}>3 ≠ 0</Tag>
    <Strip n={6} cols={{ 1: ['g', -5], 2: ['g', -5], 3: ['r', L(scene, 4, 0.7)] }} />
  </>
);

const S1Repeat: SceneComponent = ({ scene }) => {
  const k = L(scene, 2, 0.55);
  const c = (n: number): ['g' | 'r', number] => [n % 3 === 0 ? 'r' : 'g', n <= 3 ? -5 : k + (n - 4) * 7];
  const cols: Record<number, ['g' | 'r', number]> = {};
  range(12).forEach((i) => { cols[i + 1] = c(i + 1); });
  return (
    <>
      <Card x={1400} y={130} s={-5} word="leaves" />
      <X x={140} y={130} tex={t`x^{n+3} = x^{n}\cdot x^{3}`} s={L(scene, 1, 0.05)} />
      <X x={140} y={240} tex={t`\to\; x^{n}\cdot 1`} s={L(scene, 1, 0.5)} />
      <Tag s={L(scene, 1, 0.65)} x={560} y={246} color={G}>same remainder as <Tex tex="x^{n}" size={48} /></Tag>
      <X x={140} y={360} size={56} tex={t`x^{2(n+3)} = x^{2n+6} = x^{2n}\cdot x^{6}`} s={L(scene, 2, 0.05)} />
      <X x={140} y={470} tex={t`\to\; x^{2n}\cdot 1`} s={L(scene, 2, 0.35)} />
      <Tag s={L(scene, 2, 0.45)} x={640} y={476} color={G}>same remainder as <Tex tex="x^{2n}" size={48} /></Tag>
      <Strip n={12} cols={cols} appear={(i) => (i <= 6 ? -5 : L(scene, 2, 0.5))} q={[4, 5, 6]} qEnd={(i) => (i === 4 ? L(scene, 0, 0.5) : L(scene, 2, 0.5 + (i - 5) * 0.1))} />
      <Arc a={1} b={4} s={L(scene, 0, 0.5)} label="+3" />
      <Arc a={2} b={5} s={L(scene, 2, 0.5)} label="+3" y={722} />
      <Arc a={3} b={6} s={L(scene, 2, 0.6)} label="+3" y={722} />
    </>
  );
};

const S1Count: SceneComponent = ({ scene }) => {
  const f0 = L(scene, 0, 0.05);
  const step = (scene.lines[0].frames * 0.6) / 33;
  const tiles = range(99).map((k) => {
    const b = Math.floor(k / 3);
    const j = k % 3;
    return <Tile key={k} x={140 + (b % 11) * 150 + j * 46} y={300 + Math.floor(b / 11) * 100} size={42} to={j === 2 ? 'r' : 'g'} at={f0 + b * step} />;
  });
  return (
    <>
      <Words x={140} y={230} size={48} color={C.muted}>1</Words>
      {tiles}
      <Words x={1790} y={490} size={48} color={C.muted} s={f0}>99</Words>
      <Tile x={140} y={600} size={42} to="g" at={L(scene, 1, 0.5)} s={L(scene, 1, 0.1)} pulse={L(scene, 1, 0.1)} />
      <Words s={L(scene, 1, 0.1)} x={200} y={592} size={48} color={C.muted}>100</Words>
      <Tag s={L(scene, 1, 0.55)} x={400} y={596} color={G}>first of a new group, like n = 1</Tag>
      <X s={L(scene, 0, 0.2)} e={L(scene, 2, 0)} x={140} y={690} size={64} tex={t`99 = 33\times 3`} />
      <X s={L(scene, 0, 0.65)} e={L(scene, 2, 0)} x={760} y={690} size={64} tex={t`33\times 2 = 66`} />
      <X s={L(scene, 2, 0.1)} x={140} y={690} size={76} color={C.green} tex={t`66+1 =`} />
      <X s={L(scene, 2, 0.58)} x={140} y={690} size={76} color={C.green} tex={t`${col('transparent', '66+1 =')} 67`} />
      <At s={L(scene, 2, 0.8)} x={700} y={696}><div style={{ background: C.green, color: '#fff', borderRadius: 20, padding: '8px 30px', fontSize: 56, fontWeight: 900 }}><span style={{ opacity: 0.7, fontSize: 40, marginRight: 12 }}>E</span>67</div></At>
      <Chime at={L(scene, 2, 1)} />
    </>
  );
};

const S2Swap: SceneComponent = ({ scene }) => {
  const sq = (i: number, c: string) => <div key={i} style={{ width: 54, height: 54, borderRadius: 10, background: c }} />;
  return (
    <>
      <Card x={1450} y={110} s={L(scene, 0, 0.1)} word="swap" />
      <X s={L(scene, 1, 0.1)} e={L(scene, 2, 0)} x={140} y={140} size={76} tex={t`x^{13}`} />
      <At s={L(scene, 1, 0.1)} e={L(scene, 2, 0)} x={320} y={150}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <div style={{ display: 'flex', gap: 28 }}>
            {range(3).map((g) => <div key={g} style={{ display: 'flex', gap: 6, padding: 10, borderRadius: 16, background: 'rgba(138,145,160,0.18)' }}>{range(3).map((i) => sq(i, GREY))}</div>)}
          </div>
          <div style={{ display: 'flex', gap: 28 }}>
            <div style={{ display: 'flex', gap: 6, padding: 10, borderRadius: 16, background: 'rgba(138,145,160,0.18)' }}>{range(3).map((i) => sq(i, GREY))}</div>
            <div style={{ padding: 10 }}>{sq(0, C.violet)}</div>
          </div>
        </div>
      </At>
      <Tag s={L(scene, 1, 0.5)} e={L(scene, 2, 0)} x={320} y={320} color={C.muted}>throw away 3s</Tag>
      <X s={L(scene, 1, 0.7)} e={L(scene, 2, 0)} x={860} y={300} tex={t`x^{13}\to x`} size={84} color={C.violet} />
      <X s={L(scene, 2, 0.05)} x={140} y={135} size={76} tex={t`n=50:\;\; x^{100}+x^{50}+1`} />
      <Mach x={140} y={290} a={t`x^{100}`} b="x" s={L(scene, 3, 0.1)} />
      <X s={L(scene, 3, 0.35)} x={830} y={300} size={56} tex={t`100 = 33\cdot 3 + 1`} />
      <Mach x={140} y={440} a={t`x^{50}`} b={t`x^{2}`} s={L(scene, 4, 0.1)} />
      <X s={L(scene, 4, 0.35)} x={830} y={450} size={56} tex={t`50 = 16\cdot 3 + 2`} />
      <X s={L(scene, 5, 0.05)} x={140} y={590} size={72} tex={t`x + x^2 + 1`} e={L(scene, 5, 0.4)} />
      <X s={L(scene, 5, 0.4)} x={140} y={590} size={72} tex={col(G, DIV)} />
      <Tag s={L(scene, 5, 0.55)} x={700} y={602} color={G}>the divisor itself → remainder 0</Tag>
      <Tile x={1650} y={590} size={96} label="50" to="g" at={L(scene, 5, 0.8)} s={L(scene, 5, 0.7)} />
    </>
  );
};

const S2Cases: SceneComponent = ({ scene }) => {
  const Y = [250, 390, 530];
  const cell = (r: number, cX: number, tex: string, s: number, color?: string) => <X key={`${r}${cX}`} s={s} x={cX} y={Y[r]} size={64} tex={tex} color={color} />;
  return (
    <>
      <Words x={140} y={140} color={C.muted}><Tex tex="n" size={48} /> leaves</Words>
      <Words x={470} y={140} color={C.muted}><Tex tex="2n" size={48} /> leaves</Words>
      <Words x={950} y={140} color={C.muted}><Tex tex={BIG} size={48} /> leaves</Words>
      {cell(0, 140, '1', L(scene, 0, 0.1))}
      {cell(0, 470, '2', L(scene, 0, 0.5))}
      {cell(1, 140, '2', L(scene, 1, 0.1))}
      {cell(1, 470, t`4 - 3 = 1`, L(scene, 1, 0.5))}
      {cell(0, 950, DIV, L(scene, 2, 0.1))}
      {cell(1, 950, t`x+x^2+1`, L(scene, 2, 0.3))}
      <Tag s={L(scene, 2, 0.5)} x={1480} y={Y[0] + 8} color={G}>remainder 0</Tag>
      <Tag s={L(scene, 2, 0.65)} x={1480} y={Y[1] + 8} color={G}>remainder 0</Tag>
      {cell(2, 140, '0', L(scene, 3, 0.1))}
      {cell(2, 470, '0', L(scene, 3, 0.3))}
      {cell(2, 950, t`1+1+1 = 3`, L(scene, 3, 0.55), C.red)}
      <Tag s={L(scene, 3, 0.75)} x={1480} y={Y[2] + 8} color={C.red}>fails</Tag>
    </>
  );
};

const S2Count: SceneComponent = ({ scene }) => {
  const e2 = L(scene, 2, 0);
  const e3 = L(scene, 3, 0);
  return (
    <>
      <TileRow x={X0} y={140} pitch={130} s={L(scene, 0, 0.1)} gap={6} e={e2} items={[['3', 'r', 0], ['6', 'r', 0], ['9', 'r', 0], ['…', 'r', 0], ['99', 'r', 0]]} />
      <X s={L(scene, 0, 0.55)} e={e2} x={X0} y={270} tex={t`99\div 3 = 33`} />
      <X s={L(scene, 1, 0.1)} e={e2} x={X0} y={400} size={76} tex={t`100 - 33 = 67`} />
      <At s={L(scene, 1, 0.6)} e={e2} x={X0 + 640} y={410}><div style={{ background: C.green, color: '#fff', borderRadius: 20, padding: '8px 30px', fontSize: 56, fontWeight: 900 }}><span style={{ opacity: 0.7, fontSize: 40, marginRight: 12 }}>E</span>67</div></At>
      <Chime at={L(scene, 1, 1)} />
      <Meter x={560} y={150} label="works" color={C.green} frac={0.67} at={L(scene, 2, 0.1)} val="67" s={L(scene, 2, 0.05)} e={e3} />
      <Meter x={960} y={150} label="fails" color={C.red} frac={0.33} at={L(scene, 2, 0.1)} val="33" s={L(scene, 2, 0.05)} e={e3} />
      <X s={L(scene, 3, 0.1)} x={140} y={130} size={60} tex={t`x=10:\;\; 10^2+10+1 = 111`} />
      <X s={L(scene, 4, 0.1)} x={140} y={250} size={60} tex={t`10^4+10^2+1 = 10101 = 91\times 111`} />
      <X s={L(scene, 5, 0.1)} x={140} y={370} size={60} tex={t`10^6+10^3+1 = 1001001 = 9018\times 111 + ${col(C.red, '3')}`} />
      <Tag s={L(scene, 3, 0.4)} x={140} y={500} color={C.amber}>a check, not a proof</Tag>
      <At s={L(scene, 6, 0.1)} x={140} y={620}><Pill x={0} y={0} color={C.violet} style={{ fontSize: 52 }}>Huge or letter exponents? Shrink them.</Pill></At>
    </>
  );
};

const Trap: React.FC<{ s: number; e?: number; letter: string; val: string; children?: React.ReactNode }> = ({ s, e, letter, val }) => (
  <At s={s} e={e} x={140} y={125}>
    <div style={{ display: 'inline-block', background: 'rgba(239,67,67,0.12)', border: `4px solid ${C.red}`, color: C.red, borderRadius: 22, padding: '8px 36px', fontSize: 68, fontWeight: 900 }}>
      <span style={{ opacity: 0.6, fontSize: 48, marginRight: 14 }}>{letter}</span>{val}
    </div>
  </At>
);

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number) => L(scene, i, 0);
  const e = (i: number) => L(scene, i + 1, 0);
  return (
    <>
      <Trap s={s(0)} e={e(0)} letter="A" val="33" />
      <TileRow x={X0} y={290} pitch={130} s={L(scene, 0, 0.1)} e={e(0)} gap={5} items={[['3', 'r', 0], ['6', 'r', 0], ['9', 'r', 0], ['…', 'r', 0], ['99', 'r', 0]]} />
      <Words s={L(scene, 0, 0.3)} e={e(0)} x={X0} y={400} color={C.red}>these are the values that fail</Words>
      <X s={L(scene, 0, 0.55)} e={e(0)} x={X0} y={490} size={72} tex={t`100-33=67`} />

      <Trap s={s(1)} e={e(1)} letter="B" val="34" />
      <TileRow x={X0} y={290} pitch={130} s={L(scene, 1, 0.1)} e={e(1)} gap={4} items={[['1', 'g', 0], ['4', 'g', 0], ['7', 'g', 0], ['…', 'g', 0], ['100', 'g', 0]]} />
      <X s={L(scene, 1, 0.3)} e={e(1)} x={X0 + 720} y={286} size={64} tex={t`= 34\text{ values}`} />
      <TileRow x={X0} y={450} pitch={130} s={L(scene, 1, 0.6)} e={e(1)} gap={5} items={[['2', 'g', L(scene, 1, 0.65)], ['5', 'g', L(scene, 1, 0.7)], ['8', 'g', L(scene, 1, 0.75)]]} />
      <Tag s={L(scene, 1, 0.8)} e={e(1)} x={X0 + 440} y={462} color={C.amber}>missed</Tag>

      <Trap s={s(2)} e={e(2)} letter="C" val="50" />
      <TileRow x={X0} y={290} pitch={130} s={L(scene, 2, 0.1)} e={e(2)} gap={4} items={[['1', 'g', 0], ['3', 'g', 0], ['5', 'g', 0], ['…', 'g', 0], ['99', 'g', 0]]} />
      <Words s={L(scene, 2, 0.3)} e={e(2)} x={X0 + 720} y={300} color={C.muted}>only odd n?</Words>
      <Tile x={X0} y={450} label="2" to="g" at={L(scene, 2, 0.55)} s={L(scene, 2, 0.5)} e={e(2)} />
      <Tag s={L(scene, 2, 0.6)} e={e(2)} x={X0 + 110} y={462} color={C.green}>works</Tag>
      <Tile x={X0 + 400} y={450} label="3" to="r" at={L(scene, 2, 0.75)} s={L(scene, 2, 0.7)} e={e(2)} />
      <Tag s={L(scene, 2, 0.8)} e={e(2)} x={X0 + 510} y={462} color={C.red}>fails</Tag>

      <Trap s={s(3)} letter="D" val="66" />
      <X s={L(scene, 3, 0.1)} x={X0} y={280} size={76} tex={t`33\times 2 = 66`} />
      <Tile x={X0} y={450} size={96} label="100" fs={40} to="g" at={L(scene, 3, 0.45)} s={L(scene, 3, 0.35)} pulse={L(scene, 3, 0.4)} />
      <X s={L(scene, 3, 0.7)} x={X0 + 160} y={450} size={76} tex={t`66+1=67`} />
    </>
  );
};

const VarCard: React.FC<{ scene: Scene; instant?: boolean }> = ({ scene, instant }) => {
  const q = (i: number) => (instant ? -5 : L(scene, i, 0.05));
  return (
    <>
      <X s={q(0)} x={140} y={130} size={72} tex={t`\text{divisor: } x^3+x^2+x+1`} />
      <X s={q(1)} x={140} y={270} size={72} tex={t`x^{3n}+x^{2n}+x^{n}+1`} />
      <X s={q(2)} x={140} y={410} size={72} tex={t`n=1,2,\dots,30`} />
      <Tag s={instant ? -5 : L(scene, 2, 0.5)} x={900} y={425} color={C.violet}>how many n?</Tag>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} instant />
    <At x={140} y={560}><div style={{ background: C.violetSoft, border: `4px solid ${C.violet}`, borderRadius: 24, padding: '8px 36px' }}><Tex tex={t`x^{?}\text{ leaves } 1`} size={68} /></div></At>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const e2 = L(scene, 5, 0);
  const cols: Record<number, ['g' | 'r', number]> = { 1: ['g', L(scene, 2, 0.1)], 3: ['g', L(scene, 2, 0.85)], 2: ['r', L(scene, 3, 0.85)], 4: ['r', L(scene, 4, 0.85)] };
  range(8).forEach((k) => { const n = k + 5; cols[n] = [n % 2 ? 'g' : 'r', L(scene, 5, 0.1) + k * 8]; });
  const D = t`x^3+x^2+x+1`;
  return (
    <>
      <X s={L(scene, 0, 0.05)} e={L(scene, 0, 0.5)} x={140} y={130} size={50} tex={t`(x-1)(${D}) = x^4+x^3+x^2+x-x^3-x^2-x-1`} />
      <X s={L(scene, 0, 0.5)} x={140} y={130} size={50} tex={t`(x-1)(${D}) = x^4+\cancel{x^3}+\cancel{x^2}+\cancel{x}-\cancel{x^3}-\cancel{x^2}-\cancel{x}-1`} />
      <X s={L(scene, 0, 0.75)} x={140} y={230} size={64} tex={t`= x^4-1`} />
      <Card x={1330} y={260} s={L(scene, 1, 0.05)} word="throw away 4s" tex={t`x^4\to 1`} />
      {/* n = 3 */}
      <X s={L(scene, 2, 0.2)} e={L(scene, 3, 0)} x={140} y={500} size={60} tex={t`n=3:\;\; 9,\,6,\,3 \to 1,\,2,\,3`} />
      <X s={L(scene, 2, 0.5)} e={L(scene, 3, 0)} x={140} y={600} size={60} tex={t`x+x^2+x^3+1 = ${col(G, 'divisor')}`} />
      {/* n = 2 */}
      <X s={L(scene, 3, 0.1)} e={L(scene, 4, 0)} x={140} y={500} size={60} tex={t`n=2:\;\; 6,\,4,\,2 \to 2,\,0,\,2`} />
      <X s={L(scene, 3, 0.45)} e={L(scene, 4, 0)} x={140} y={600} size={60} tex={t`x^2+1+x^2+1 = 2x^2+2`} />
      <Tag s={L(scene, 3, 0.7)} e={L(scene, 4, 0)} x={1000} y={612} color={C.red}>not 0</Tag>
      {/* n = 4 */}
      <X s={L(scene, 4, 0.1)} e={e2} x={140} y={500} size={60} tex={t`n=4:\;\; 12,\,8,\,4 \to 0,\,0,\,0`} />
      <X s={L(scene, 4, 0.45)} e={e2} x={140} y={600} size={60} tex={t`1+1+1+1 = 4`} />
      <Tag s={L(scene, 4, 0.7)} e={e2} x={800} y={612} color={C.red}>not 0</Tag>
      {/* repeat */}
      <Words s={L(scene, 5, 0.1)} x={140} y={440} size={44} color={C.muted}>n up by 4: exponents up by 12, 8, 4, only extra 4s</Words>
      <X s={L(scene, 5, 0.55)} x={140} y={520} size={64} tex={t`1,3,5,\dots,29`} />
      <X s={L(scene, 5, 0.8)} x={900} y={520} size={64} tex={t`30\div 2 = `} />
      <At s={L(scene, 5, 0.88)} x={1280} y={518}><div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 38px', fontSize: 72, fontWeight: 900 }}>15</div></At>
      <Chime at={L(scene, 5, 1)} />
      <Strip n={12} cols={cols} />
      <Arc a={1} b={5} s={L(scene, 5, 0.05)} label="+4" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <X s={L(scene, 0, 0.05)} x={140} y={130} tex={t`x^3-1=(x-1)(${DIV})`} e={L(scene, 2, 0)} />
    <Card x={140} y={290} s={L(scene, 0, 0.5)} word="leaves" />
    <Mach x={140} y={540} a={t`x^{100}`} b="x" s={L(scene, 1, 0.1)} e={L(scene, 2, 0)} />
    <Strip n={3} y={680} s={L(scene, 1, 0.4)} cols={{ 1: ['g', L(scene, 1, 0.5)], 2: ['g', L(scene, 1, 0.65)], 3: ['r', L(scene, 1, 0.8)] }} />
    <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-small': S1Small,
  's1-three': S1Three,
  's1-repeat': S1Repeat,
  's1-count': S1Count,
  's2-swap': S2Swap,
  's2-cases': S2Cases,
  's2-count': S2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the fraction (divisor in green) over five untested n tiles. Hook "Does It Fit?". No colours, no x³, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Does', 'It', <span key="l" style={{ color: C.red }}>Fit?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <Tex tex={t`\dfrac{${BIG}}{${col(G, DIV)}}`} size={92} />
      <div style={{ display: 'flex', gap: 12 }}>
        {['1?', '2?', '3?', '…', '100?'].map((l) => (
          <div key={l} style={{ width: 118, height: 96, borderRadius: 20, background: GREY, color: '#5b6272', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: l.length > 3 ? 38 : 48, fontWeight: 900 }}>{l}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
