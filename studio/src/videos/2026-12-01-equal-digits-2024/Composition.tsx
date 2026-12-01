import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';
import { CHIME, SLUG, TICK } from './parts';

export { SLUG };

const VIO = C.violet; // digit a
const GRN = C.primary; // b + 1
const OK = C.green;
const BAD = C.red;
const vi = (s: string) => `\\textcolor{${VIO}}{${s}}`;
const gm = (s: string) => `\\textcolor{${GRN}}{${s}}`;
const gr = (s: string) => `\\textcolor{${OK}}{${s}}`;
const rd = (s: string) => `\\textcolor{${BAD}}{${s}}`;
const DIV = [1, 2, 4, 8, 11, 22, 23, 44, 46, 88, 92, 184, 253, 506, 1012, 2024];
const CX = (i: number) => 160 + 205 * (i % 8);
const RY = [380, 500];

// ---------- building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Fades a whole layer in at frame `a` (and out at `b`). */
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (p <= 0.001) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};

/** Absolutely placed node that fades up at `start`. */
const At: React.FC<{ x: number; y: number; start: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, center, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 24}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; center?: boolean; color?: string }> = ({ x, y, start, tex, size = 60, center, color }) => (
  <At x={x} y={y} start={start} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </At>
);

const Say: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, size = 46, color = C.ink, center, weight = 800, children }) => (
  <At x={x} y={y} start={start} center={center} style={{ fontSize: size, fontWeight: weight, color }}>
    {children}
  </At>
);

const DBox: React.FC<{ d: string; s: number; color?: string; border?: string; o?: number }> = ({ d, s, color = VIO, border, o = 1 }) => (
  <div style={{ minWidth: s, height: s, padding: '0 10px', boxSizing: 'border-box', borderRadius: s * 0.2, background: '#fff', border: `${Math.max(3, s / 26)}px solid ${border ?? color}`, color, fontSize: s * 0.52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 4px 12px rgba(30,40,80,0.07)' }}>{d}</div>
);

/** A numeral as a row of digit boxes with a subscript base. */
const Numeral: React.FC<{ digits: string[]; s: number; base?: string; color?: string; border?: string; ghost?: boolean }> = ({ digits, s, base, color = VIO, border, ghost }) => (
  <div style={{ display: 'flex', alignItems: 'flex-end', gap: Math.round(s * 0.1), opacity: ghost ? 0.35 : 1 }}>
    {digits.map((d, i) => (
      <DBox key={i} d={d} s={s} color={color} border={border} />
    ))}
    {base !== undefined && <div style={{ fontSize: s * 0.42, fontWeight: 800, color: C.ink, marginBottom: -s * 0.06, marginLeft: 2 }}>{base}</div>}
  </div>
);

const NumAt: React.FC<{ x: number; y: number; start: number; digits: string[]; s: number; base?: string; color?: string; border?: string }> = ({ x, y, start, digits, s, base, color, border }) => (
  <At x={x} y={y} start={start}>
    <Numeral digits={digits} s={s} base={base} color={color} border={border} />
  </At>
);

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flexShrink: 0 }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : BAD} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

const MkAt: React.FC<{ x: number; y: number; start: number; ok: boolean; size?: number }> = ({ x, y, start, ok, size }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }}><Mk ok={ok} size={size} /></div>;
};

const PillC: React.FC<{ y: number; start: number; color: string; children: React.ReactNode; size?: number; x?: number; style?: React.CSSProperties }> = ({ y, start, color, children, size = 44, x = 960, style }) => (
  <At x={x} y={y} start={start} center style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: size, fontWeight: 900, ...style }}>
    {children}
  </At>
);

// divisor chips
type CS = 'n' | 'g' | 'r' | 'v' | 'p' | 'x' | 'hl';
const CHIP: Record<CS, { bd: string; bg: string; fg: string }> = {
  n: { bd: C.line, bg: '#fff', fg: C.ink },
  g: { bd: OK, bg: '#d6f5e7', fg: '#128a40' },
  r: { bd: BAD, bg: '#fde3e3', fg: BAD },
  v: { bd: VIO, bg: '#e6e1ff', fg: VIO },
  p: { bd: GRN, bg: '#d3f5e8', fg: '#0a8f60' },
  x: { bd: C.line, bg: '#eef0f5', fg: '#b0b7c3' },
  hl: { bd: C.amber, bg: '#fff4dc', fg: C.ink },
};
const Chip: React.FC<{ x: number; y: number; label: string | number; st?: CS; start?: number; w?: number; h?: number; size?: number }> = ({ x, y, label, st = 'n', start = 0, w = 180, h = 90, size = 52 }) => {
  const f = useCurrentFrame();
  const p = start <= 0 ? 1 : pop(f, start);
  if (p <= 0.01) return null;
  const c = CHIP[st];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: c.bg, border: `5px solid ${c.bd}`, color: c.fg, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(p, 1.08)})`, opacity: Math.min(1, p * 1.5), boxShadow: '0 4px 12px rgba(30,40,80,0.07)' }}>{label}</div>
  );
};

const Strip: React.FC<{ states?: (i: number) => CS; start?: (i: number) => number; only1?: boolean }> = ({ states = () => 'n', start = () => 0, only1 }) => (
  <>
    {DIV.map((d, i) => (only1 && i >= 8 ? null : <Chip key={i} x={CX(i)} y={RY[i < 8 ? 0 : 1]} label={d} st={states(i)} start={start(i)} />))}
  </>
);

const PinPill: React.FC<{ start: number }> = ({ start }) => (
  <At x={1560} y={125} start={start} style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 34px' }}>
    <Tex tex="a < b" size={56} color="#fff" />
  </At>
);

// ---------- question card (shared by question / try1) ----------
const QCard: React.FC<{ w: number; m1: number; m2: number; start?: number }> = ({ w, m1, m2, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 125, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 44, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      For how many integers <i>b</i> ≥ 2 is 2024, written in base <i>b</i>, a number with <Mark on={m1}>at least two digits</Mark> that are <Mark on={m2}>all the same</Mark>?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; ok?: number; okStart?: number }> = ({ x, y, start, ok, okStart = 0 }) => {
  const f = useCurrentFrame();
  const vals = ['7', '8', '9', '15', '16'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {vals.map((v, i) => {
        const g = ok === i ? ease(f, okStart, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0.5 ? '#d6f5e7' : C.card, border: `5px solid ${g > 0.5 ? OK : 'transparent'}`, borderRadius: 20, padding: '10px 28px', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: C.muted, fontSize: 38 }}>{'ABCDE'[i]}</span>
            {v}
            {g > 0.5 && <Mk ok size={44} />}
          </div>
        );
      })}
    </div>
  );
};

const SmallFig: React.FC<{ start: number; start2?: number }> = ({ start, start2 = start }) => (
  <>
    <NumAt x={1450} y={150} start={start} digits={['44', '44']} s={115} base="45" />
    <Say x={1450} y={280} start={start} size={56} weight={900}>= 2024</Say>
    <NumAt x={1450} y={420} start={start2} digits={['1', '1']} s={115} base="2023" />
    <Say x={1450} y={550} start={start2} size={56} weight={900}>= 2024</Say>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  const o = ease(f, 0, 8) * (1 - ease(f, l2, 12));
  return (
    <Bg>
      {o > 0.001 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 56, opacity: o }}>
          <Numeral digits={['44', '44']} s={190} base="45" />
          <div style={{ fontSize: 110, fontWeight: 900 }}>= 2024</div>
        </div>
      )}
      {f >= l2 && (
        <>
          <QCard w={1250} m1={0} m2={0} start={l2 + 4} />
          <SmallFig start={l2 + 4} start2={at(scene, 1, 0.3)} />
        </>
      )}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard w={1250} m1={at(scene, 2, 0.1)} m2={at(scene, 2, 0.55)} start={-30} />
    <SmallFig start={-30} />
    <ChoiceRow x={100} y={560} start={(i) => at(scene, 3, 0.04 + i * 0.18)} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  const gone = 1 - ease(f, l2 - 4, 10);
  return (
    <Bg>
      <div style={{ opacity: gone }}>
        <Say x={160} y={130} start={at(scene, 0, 0.05)} size={46} color={C.muted}>base 10 digits</Say>
        <At x={160} y={200} start={at(scene, 0, 0.12)}>
          <div style={{ display: 'flex', gap: 14 }}>
            {range(10).map((d) => <DBox key={d} d={String(d)} s={100} color={C.ink} border={C.line} />)}
          </div>
        </At>
        <Say x={160} y={350} start={at(scene, 0, 0.45)} size={46} color={C.muted}>base b digits</Say>
        <At x={160} y={420} start={at(scene, 0, 0.5)}>
          <div style={{ display: 'flex', gap: 14 }}>
            {['0', '1', '…', 'b − 1'].map((d, i) => <DBox key={i} d={d} s={100} color={C.ink} border={C.line} />)}
          </div>
        </At>
      </div>
      <PillC y={gone > 0.5 ? 570 : 570} start={at(scene, 0, 0.72)} color={VIO} size={56} x={960}>digit &lt; base</PillC>
      <Win a={l2}>
        <At x={640} y={150} start={l2 + 4}><Numeral digits={['44', '44']} s={180} base="45" /></At>
        <At x={640} y={350} start={l2 + 14} style={{ width: 180, textAlign: 'center', fontSize: 64, color: C.red, lineHeight: 1 }}>↑</At>
        <Say x={730} y={420} start={l2 + 14} size={52} color={C.red} center>one digit</Say>
      </Win>
      <Win a={at(scene, 2, 0.05)}>
        <At x={960} y={690} start={at(scene, 2, 0.05)} center style={{ display: 'flex', alignItems: 'center', gap: 22, background: GRN, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 44, fontWeight: 900 }}>
          Count bases b ≥ 2 where 2024 =
          <Numeral digits={['a', 'a', '…', 'a']} s={70} color={VIO} border={VIO} />
        </At>
      </Win>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard w={1180} m1={0} m2={0} />
    <ChoiceRow x={100} y={560} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-two ----------
const Sol1Two: SceneComponent = ({ scene }) => (
  <Bg>
    <NumAt x={160} y={135} start={at(scene, 0, 0.2)} digits={['a', 'a']} s={90} base="b" />
    <Say x={560} y={165} start={at(scene, 0, 0.35)} size={44} color={C.muted}>two equal digits, digit <span style={{ color: VIO }}>a</span>, base <i>b</i></Say>
    <NumAt x={160} y={290} start={at(scene, 1, 0.05)} digits={['7', '7']} s={90} base="10" />
    <TexAt x={580} y={305} start={at(scene, 1, 0.35)} tex={`= ${vi('7')} \\times 10 + ${vi('7')}`} size={56} />
    <TexAt x={1060} y={305} start={at(scene, 1, 0.75)} tex={`= ${vi('7')} \\times 11`} size={56} />
    <NumAt x={160} y={450} start={at(scene, 2, 0.05)} digits={['a', 'a']} s={90} base="b" />
    <TexAt x={580} y={465} start={at(scene, 2, 0.3)} tex={`= ${vi('a')} \\times b + ${vi('a')}`} size={56} />
    <TexAt x={1060} y={465} start={at(scene, 2, 0.7)} tex={`= ${vi('a')} \\times ${gm('(b+1)')}`} size={56} />
    <At x={960} y={590} start={at(scene, 3, 0.15)} center style={{ border: `6px solid ${C.ink}`, borderRadius: 26, padding: '12px 44px', background: '#fff' }}>
      <Tex tex={`2024 = ${vi('a')} \\times ${gm('(b+1)')}`} size={80} />
    </At>
    <PinPill start={at(scene, 4, 0.1)} />
    <Say x={960} y={745} start={at(scene, 4, 0.25)} size={46} color={C.muted} center>the digit must be smaller than the base</Say>
  </Bg>
);

// ---------- sol1-list ----------
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t46 = at(scene, 5, 0.1);
  const t44 = at(scene, 7, 0.1);
  const r1 = (i: number) => at(scene, 8, 0.1) + i * 4;
  const r2 = (j: number) => at(scene, 9, 0.1) + j * 12;
  const states = (i: number): CS => {
    if (i >= 8) {
      if (i === 8 && f >= t46 && f < r2(0)) return 'g';
      if (f >= r2(i - 8)) return 'g';
      if (i === 8 && f >= at(scene, 4, 0)) return 'hl';
      return 'n';
    }
    if (f >= r1(i)) return 'r';
    if (i === 7 && f >= t44) return 'r';
    if (i === 7 && f >= at(scene, 6, 0)) return 'hl';
    return 'n';
  };
  const cnt = range(8).filter((j) => f >= r2(j)).length;
  return (
    <Bg>
      <TexAt x={160} y={125} start={at(scene, 0, 0.25)} tex={`2024 = 2^3 \\times 11 \\times 23`} size={66} />
      <PinPill start={0} />
      <Strip
        states={states}
        start={(i) => (i < 8 ? at(scene, 1, 0.04) + i * 30 : at(scene, 2, 0.03) + (i - 8) * 48)}
      />
      <TexAt x={160} y={290} start={at(scene, 3, 0.1)} tex={`${gm('b + 1')} = \\,?`} size={64} />
      <Win a={at(scene, 4, 0)} b={at(scene, 6, 0)}>
        <TexAt x={160} y={630} start={at(scene, 4, 0.05)} tex={`${gm('b+1 = 46')}`} size={56} />
        <TexAt x={560} y={630} start={at(scene, 4, 0.4)} tex={`\\to\\; b = 45`} size={56} />
        <TexAt x={940} y={630} start={at(scene, 4, 0.7)} tex={`${vi('a')} = 2024 \\div 46 = ${vi('44')}`} size={56} />
        <TexAt x={160} y={725} start={at(scene, 5, 0.15)} tex={gr('44 < 45')} size={64} />
        <MkAt x={560} y={730} start={at(scene, 5, 0.3)} ok />
      </Win>
      <Win a={at(scene, 6, 0)} b={at(scene, 8, 0)}>
        <TexAt x={160} y={630} start={at(scene, 6, 0.05)} tex={`${gm('b+1 = 44')}`} size={56} />
        <TexAt x={560} y={630} start={at(scene, 6, 0.4)} tex={`\\to\\; b = 43`} size={56} />
        <TexAt x={940} y={630} start={at(scene, 6, 0.7)} tex={`${vi('a')} = 2024 \\div 44 = ${vi('46')}`} size={56} />
        <TexAt x={160} y={725} start={at(scene, 7, 0.15)} tex={rd('46 > 43')} size={64} />
        <MkAt x={560} y={730} start={at(scene, 7, 0.3)} ok={false} />
        <Say x={650} y={735} start={at(scene, 7, 0.4)} size={44} color={BAD}>digit too big</Say>
      </Win>
      <Win a={at(scene, 8, 0.15)} b={at(scene, 9, 0)}>
        <Say x={160} y={640} start={at(scene, 8, 0.2)} size={52} color={BAD}>← smaller b + 1: b gets smaller, a gets bigger</Say>
      </Win>
      <At x={30} y={600} start={r2(0) + 4} style={{ width: 120, textAlign: 'right', fontSize: 48, fontWeight: 800, color: '#128a40' }}>b =</At>
      {range(8).map((j) => (
        <At key={j} x={CX(8 + j)} y={600} start={r2(j) + 4} style={{ width: 180, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#128a40' }}>
          {DIV[8 + j] - 1}
        </At>
      ))}
      <At x={960} y={700} start={r2(0)} center style={{ fontSize: 60, fontWeight: 900, color: OK }}>works: {cnt}</At>
    </Bg>
  );
};

// ---------- sol1-more ----------
const TABLE: [number, string][] = [[2, '11111101000'], [3, '2202222'], [4, '133220'], [5, '31044'], [6, '13212'], [7, '5621'], [8, '3750'], [9, '2688'], [10, '2024'], [11, '1580'], [12, '1208']];

const NumberLine: React.FC<{ scene: Parameters<typeof at>[0] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const AY = 560;
  const gx = (v: number) => (v < 100 ? 160 + v * 20 : 1200 + (v - 240) * 14);
  const greens = [7, 13, 21, 31, 43, 241, 273];
  const reds = [11, 23, 253];
  const a = at(scene, 6, 0);
  const t = (i: number) => a + 14 + i * 18;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }} fontFamily="inherit">
      <g opacity={ease(f, a, 12)}>
        <line x1={160} y1={AY} x2={1070} y2={AY} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        <line x1={1160} y1={AY} x2={1760} y2={AY} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
                <path d={`M1100 ${AY - 22} L1084 ${AY + 22} M1140 ${AY - 22} L1124 ${AY + 22}`} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      </g>
      {greens.map((v, i) => {
        const p = ease(f, t(i), 8);
        return (
          <g key={v} opacity={p}>
            <circle cx={gx(v)} cy={AY} r={15} fill={OK} />
            <text x={gx(v)} y={AY + 62} fontSize={42} fontWeight={800} fill="#128a40" textAnchor="middle">{v}</text>
          </g>
        );
      })}
      {reds.map((v, i) => {
        const p = ease(f, at(scene, 6, 0.6 + i * 0.12), 8);
        return (
          <g key={v} opacity={p}>
            <circle cx={gx(v)} cy={AY} r={15} fill={BAD} />
            <text x={gx(v)} y={AY - 40} fontSize={42} fontWeight={900} fill={BAD} textAnchor="middle">{v}</text>
          </g>
        );
      })}
    </svg>
  );
};

const Sol1More: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = at(scene, 5, 0);
  const rowStart = at(scene, 9, 0);
  return (
    <Bg>
      <Win a={0} b={at(scene, 9, 0)}>
        <PillC y={125} x={620} start={at(scene, 0, 0.2)} color={VIO} size={46}>3 or more equal digits?</PillC>
      </Win>
      <Win a={0} b={A}>
        <NumAt x={160} y={215} start={at(scene, 1, 0.05)} digits={['a', 'a', 'a']} s={90} base="b" />
        <TexAt x={590} y={232} start={at(scene, 1, 0.3)} tex={`= ${vi('a')} \\times b^2 + ${vi('a')} \\times b + ${vi('a')}`} size={58} />
        <TexAt x={1270} y={232} start={at(scene, 2, 0.3)} tex={`= ${vi('a')} \\times (b^2 + b + 1)`} size={58} />
        <TexAt x={160} y={370} start={at(scene, 3, 0.3)} tex={`b^2 + b = b \\times (b+1)`} size={58} />
        <Say x={940} y={372} start={at(scene, 3, 0.65)} size={44} color={C.muted}>two in a row: even</Say>
        <TexAt x={940} y={440} start={at(scene, 3, 0.8)} tex={`5 \\times 6 = 30`} size={52} />
        <TexAt x={160} y={560} start={at(scene, 4, 0.3)} tex={`b^2 + b + 1`} size={62} />
        <At x={560} y={565} start={at(scene, 4, 0.55)} style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900 }}>always odd</At>
      </Win>
      <Win a={A} b={at(scene, 6, 0)}>
        <TexAt x={160} y={230} start={at(scene, 5, 0.1)} tex={`2024 = 8 \\times 253`} size={72} />
        <Say x={160} y={380} start={at(scene, 5, 0.4)} size={46} color={C.muted}>odd divisors</Say>
        {[1, 11, 23, 253].map((d, i) => (
          <Chip key={d} x={160 + i * 230} y={450} label={d} st="v" start={at(scene, 5, 0.5 + i * 0.12)} />
        ))}
      </Win>
      <Win a={at(scene, 6, 0)} b={at(scene, 7, 0)}>
        <TexAt x={160} y={240} start={at(scene, 6, 0.05)} tex={`b^2 + b + 1 = ${gr('7, 13, 21, 31, 43, \\dots')}`} size={62} />
        <NumberLine scene={scene} />
        <TexAt x={160} y={700} start={at(scene, 6, 0.85)} tex={rd('11,\\; 23,\\; 253') + '\\ \\text{are skipped}'} size={56} />
      </Win>
      <Win a={at(scene, 7, 0)} b={at(scene, 8, 0)}>
        <TexAt x={140} y={230} start={at(scene, 7, 0.1)} tex={`b^3 \\le 2024 \\;\\Rightarrow\\; b \\le 12`} size={56} />
        <TexAt x={140} y={340} start={at(scene, 7, 0.55)} tex={`12^3 = 1728,\\; 13^3 = 2197`} size={52} />
      </Win>
      <Win a={at(scene, 8, 0)} b={rowStart}>
        <TexAt x={140} y={225} start={at(scene, 8, 0.02)} tex={`b \\le 12`} size={56} />
        {TABLE.map(([b, s], i) => {
          const st = at(scene, 8, 0.08) + i * 11;
          const col = i < 6 ? 0 : 1;
          const row = i < 6 ? i : i - 6;
          return (
            <At key={b} x={col ? 1060 : 160} y={320 + row * 84} start={st} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ width: 170, fontSize: 52, fontWeight: 800, color: C.muted }}>b = {b}</div>
              <div style={{ width: 420, fontSize: 54, fontWeight: 900, color: C.ink, letterSpacing: 1, fontVariantNumeric: 'tabular-nums' }}>{s}</div>
              <div style={{ opacity: ease(f, st + 8, 6) }}><Mk ok={false} size={50} /></div>
            </At>
          );
        })}
      </Win>
      <Win a={rowStart}>
        <PillC y={190} x={960} start={rowStart} color={C.muted} size={46}>only the two-digit bases count</PillC>
      </Win>
      <Answer x={960} y={470} value="8" start={at(scene, 9, 0.93)} chime={CHIME} />
      <Win a={at(scene, 10, 0)}>
        <At x={960} y={598} start={at(scene, 10, 0.3)} center style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Numeral digits={['1', '1']} s={100} base="2023" />
          <div style={{ fontSize: 56, fontWeight: 900 }}>= 2024</div>
          <Mk ok size={54} />
        </At>
        <ChoiceRow x={470} y={730} start={() => 0} ok={1} okStart={at(scene, 10, 0.1)} />
      </Win>
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, at(scene, 0, 0.45), 34);
  const col = at(scene, 0, 0.85);
  const paired = f >= col;
  const hl = f >= at(scene, 0, 0.1) && f < at(scene, 0, 0.45);
  return (
    <Bg>
      {range(8).map((i) => {
        const big = DIV[15 - i];
        const fromX = CX(7 - i);
        const x = fromX + (CX(i) - fromX) * slide;
        const ex = i === 7;
        const l4 = f >= at(scene, 3, 0) && f < at(scene, 4, 0);
        const sSt: CS = ex && (hl || (l4 && paired)) ? 'hl' : paired ? 'v' : 'n';
        const bSt: CS = ex && (hl || (l4 && paired)) ? 'hl' : paired ? 'p' : 'n';
        return (
          <div key={i}>
            <Chip x={CX(i)} y={RY[0]} label={DIV[i]} st={sSt} />
            <Chip x={x} y={RY[1]} label={big} st={bSt} />
          </div>
        );
      })}
      <Win a={at(scene, 1, 0)} b={at(scene, 3, 0)}>
        <Say x={160} y={300} start={at(scene, 1, 0.05)} size={44} color={VIO}>smaller one: the digit a</Say>
        <Say x={160} y={598} start={at(scene, 1, 0.4)} size={44} color={GRN}>bigger one: b + 1</Say>
      </Win>
      <Win a={at(scene, 2, 0)} b={at(scene, 3, 0)}>
        <At x={960} y={690} start={at(scene, 2, 0.3)} center style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#fde3e3', border: `5px solid ${BAD}`, borderRadius: 26, padding: '12px 38px' }}>
          <Tex tex={`(s,\\; s+1) \\;\\Rightarrow\\; ${rd('a = b')}`} size={60} />
          <Mk ok={false} />
        </At>
      </Win>
      <Win a={at(scene, 3, 0)} b={at(scene, 4, 0)}>
        <TexAt x={160} y={650} start={at(scene, 3, 0.15)} tex={`46 - 44 = 2`} size={60} />
        <TexAt x={160} y={740} start={at(scene, 3, 0.45)} tex={`${vi('a = 44')} < ${gm('b = 45')}`} size={60} />
        <MkAt x={760} y={745} start={at(scene, 3, 0.7)} ok />
      </Win>
      <Win a={at(scene, 4, 0)} b={at(scene, 5, 0)}>
        <TexAt x={160} y={625} start={at(scene, 4, 0.1)} tex={`2^3 \\to 1, 2, 4, 8 \\quad (4)`} size={52} />
        <TexAt x={160} y={695} start={at(scene, 4, 0.4)} tex={`11 \\to 1, 11 \\quad (2)`} size={52} />
        <TexAt x={160} y={765} start={at(scene, 4, 0.5)} tex={`23 \\to 1, 23 \\quad (2)`} size={52} />
        <TexAt x={1000} y={680} start={at(scene, 4, 0.8)} tex={`4 \\times 2 \\times 2 = 16`} size={72} />
      </Win>
      <Win a={at(scene, 5, 0)}>
        <TexAt x={960} y={630} start={at(scene, 5, 0.1)} tex={`16 \\div 2 = 8 \\text{ pairs} = ${gr('8 \\text{ bases}')}`} size={66} center />
      </Win>
      <PillC y={750} start={at(scene, 6, 0.1)} color={VIO} size={44}>too many divisors to test? Pair them!</PillC>
    </Bg>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ y?: number; letter: string; v: string; start: number }> = ({ letter, v, start, y = 125 }) => (
  <At x={960} y={y} start={start} center style={{ background: BAD, color: '#fff', borderRadius: 999, padding: '8px 38px', fontSize: 52, fontWeight: 900 }}>
    Choice {letter}: {v}
  </At>
);

const Traps: SceneComponent = ({ scene }) => (
  <Bg>
    <Win a={0} b={at(scene, 2, 0)}>
      <TrapHead letter="A" v="7" start={0} />
      <TexAt x={960} y={260} start={at(scene, 0, 0.2)} tex={`8 - 1 = 7`} size={72} center />
      <Say x={960} y={380} start={at(scene, 0, 0.55)} size={52} color={BAD} center>skipped <i>b</i> = 2023</Say>
      <At x={560} y={500} start={at(scene, 1, 0.1)}><Numeral digits={['1', '1']} s={130} base="2023" /></At>
      <TexAt x={1180} y={520} start={at(scene, 1, 0.5)} tex={`= 1 \\times 2024`} size={64} />
      <MkAt x={1590} y={535} start={at(scene, 1, 0.75)} ok size={70} />
    </Win>
    <Win a={at(scene, 2, 0)} b={at(scene, 4, 0)}>
      <TrapHead letter="C" v="9" start={at(scene, 2, 0)} />
      <TexAt x={960} y={260} start={at(scene, 2, 0.2)} tex={`8 + 1 = 9`} size={72} center />
      <TexAt x={960} y={380} start={at(scene, 2, 0.55)} tex={`b + 1 = 44`} size={66} center />
      <TexAt x={960} y={490} start={at(scene, 3, 0.1)} tex={`b = 43,\\quad ${vi('a')} = 46`} size={62} center />
      <TexAt x={960} y={590} start={at(scene, 3, 0.45)} tex={`\\text{digits in base 43: } 0, 1, \\dots, 42`} size={52} center />
      <TexAt x={900} y={690} start={at(scene, 3, 0.7)} tex={rd('46 > 42')} size={66} center />
      <MkAt x={1090} y={685} start={at(scene, 3, 0.8)} ok={false} size={64} />
    </Win>
    <Win a={at(scene, 4, 0)} b={at(scene, 6, 0)}>
      <TrapHead letter="D" v="15" start={at(scene, 4, 0)} />
      <TexAt x={960} y={225} start={at(scene, 4, 0.15)} tex={`16 - 1 = 15`} size={66} center />
      <TrapStrip scene={scene} kind="D" />
      <Say x={960} y={640} start={at(scene, 4, 0.5)} size={52} color={C.muted} center>15 divisors above 1</Say>
      <Say x={960} y={720} start={at(scene, 5, 0.1)} size={52} color={BAD} center>digit too big: 7 of them</Say>
    </Win>
    <Win a={at(scene, 6, 0)}>
      <TrapHead letter="E" v="16" start={at(scene, 6, 0)} />
      <TexAt x={960} y={225} start={at(scene, 6, 0.1)} tex={`\\text{all 16 divisors}`} size={66} center />
      <TrapStrip scene={scene} kind="E" />
      <PillC y={720} start={at(scene, 6, 0.8)} color={VIO} size={52}>base ≥ 2</PillC>
    </Win>
  </Bg>
);

const TrapStrip: React.FC<{ scene: Parameters<typeof at>[0]; kind: 'D' | 'E' }> = ({ scene, kind }) => {
  const f = useCurrentFrame();
  const t = kind === 'D' ? at(scene, 5, 0.1) : at(scene, 6, 0.4);
  const st = (i: number): CS => {
    if (kind === 'D') {
      if (i === 0) return 'x';
      if (i < 8 && f >= t) return f % 20 < 12 || f >= t + 40 ? 'r' : 'hl';
      return 'n';
    }
    if (i < 2 && f >= t) return 'r';
    return 'n';
  };
  return (
    <>
      <Strip states={st} start={(i) => (kind === 'D' ? at(scene, 4, 0.2) : at(scene, 6, 0.15)) + i * 3} />
      {kind === 'E' && (
        <>
          <At x={CX(0)} y={326} start={t} style={{ width: 180, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: BAD }}>b = 0</At>
          <At x={CX(1)} y={326} start={t + 8} style={{ width: 180, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: BAD }}>b = 1</At>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ w: number; hint: number }> = ({ w, hint }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 135, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 50, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }}>
        For how many bases is 2025 written with <b>exactly two digits</b>, both the same?
      </div>
      <At x={100} y={440} start={10}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Numeral digits={['a', 'a']} s={120} base="b" />
          <div style={{ fontSize: 80, fontWeight: 900 }}>= 2025</div>
        </div>
      </At>
      <TexAt x={100} y={640} start={hint} tex={`2025 = 45^2`} size={84} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VariantCard w={1500} hint={at(scene, 1, 0.5)} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VariantCard w={1130} hint={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const PAIRS25 = [[1, 2025], [3, 675], [5, 405], [9, 225], [15, 135], [25, 81], [27, 75]];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const PX = (i: number) => 190 + 245 * i;
  return (
    <Bg>
      <TexAt x={160} y={120} start={at(scene, 0, 0.1)} tex={`2025 = 45^2 = 3^4 \\times 5^2`} size={60} />
      <At x={160} y={215} start={at(scene, 1, 0.05)} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <Tex tex={`3^4 \\to 5,\\;\\; 5^2 \\to 3,\\;\\; 5 \\times 3 =`} size={56} />
      </At>
      <At x={935} y={207} start={at(scene, 1, 0.75)} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ background: '#fff', border: `5px solid ${C.ink}`, borderRadius: 24, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>15 divisors</div>
      </At>
      <At x={1325} y={213} start={at(scene, 2, 0.1)} style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900 }}>odd</At>
      {PAIRS25.map(([s, b], i) => (
        <div key={i}>
          <Chip x={PX(i)} y={340} label={s} st="v" start={at(scene, 3, 0.05 + i * 0.1)} />
          <Chip x={PX(i)} y={455} label={b} st="p" start={at(scene, 3, 0.1 + i * 0.1)} />
        </div>
      ))}
      <Win a={at(scene, 4, 0)} b={at(scene, 5, 0)}>
        <At x={960} y={620} start={at(scene, 4, 0.2)} center style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex={`45 \\times 45 \\to b = 44,\\; ${vi('a')} = 45`} size={62} />
          <Mk ok={false} />
        </At>
        <Say x={960} y={720} start={at(scene, 4, 0.6)} size={46} color={BAD} center>digit 45 is not less than base 44</Say>
      </Win>
      <Answer x={960} y={690} value="7" start={at(scene, 5, 0.85)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Say x={960} y={140} start={at(scene, 0, 0.1)} size={64} weight={900} center>The big idea</Say>
    <At x={960} y={280} start={at(scene, 1, 0.1)} center style={{ display: 'flex', alignItems: 'center', gap: 36, background: C.card, borderRadius: 30, padding: '28px 50px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Numeral digits={['a', 'a']} s={110} base="b" />
      <Tex tex={`= ${vi('a')} \\times ${gm('(b+1)')}`} size={72} />
    </At>
    <TexAt x={960} y={500} start={at(scene, 1, 0.55)} tex={`${gm('b+1')} \\text{ is a divisor of the number}`} size={60} center />
    <PillC y={660} start={at(scene, 2, 0.15)} color={VIO} size={60}>digit &lt; base</PillC>
    <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-two': Sol1Two,
  'sol1-list': Sol1List,
  'sol1-more': Sol1More,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Find Them</span>, <span key="b"><span style={{ color: VIO }}>All</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <Numeral digits={['44', '44']} s={210} base="45" />
      <div style={{ fontSize: 110, fontWeight: 900 }}>= 2024</div>
      <Numeral digits={['?', '?']} s={110} base="b" color={C.muted} ghost />
    </div>
  </ThumbFrame>
);

void clamp;
