import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Answer, Check } from '../../lib/ui';
import { B, CC, CHIME, Card, Chip, col, Lbl, Mk, NEVER, R, S, TexAt, TICK, win } from './parts';
import { C } from '../../lib/theme';

const L = at;

// ============================================================ sol2-formula
export const Sol2Formula: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={560} y={170} w={900} size={80} start={L(scene, 0, 0.35)} tex={`x=\\dfrac{b\\pm\\sqrt D}{2}`} />
    <Lbl x={100} y={420} w={900} size={44} color={C.muted} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)}>x-coefficient is −b, so −(−b) = b, and a = 1</Lbl>
    <TexAt x={1380} y={190} w={800} size={72} start={L(scene, 1, 0.1)} tex={`D=b^2-4c`} />
    <Lbl x={1380} y={310} w={800} align="center" size={44} color={C.muted} start={L(scene, 1, 0.5)}>whole number, ≥ 0 (the roots are real)</Lbl>
    <TexAt x={960} y={450} w={1500} size={64} start={L(scene, 2, 0.15)} tex={`r^3=c\\ge1\\ \\to\\ r\\ge1\\ \\to\\ ${col(S, 'r^2')}\\ge r`} />
    <TexAt x={520} y={590} w={900} size={72} start={L(scene, 3, 0.2)} tex={`${col(R, 'r')}=\\dfrac{b${col(R, '-')}\\sqrt D}{2}`} />
    <TexAt x={1400} y={590} w={900} size={72} start={L(scene, 3, 0.55)} tex={`${col(S, 'r^2')}=\\dfrac{b${col(S, '+')}\\sqrt D}{2}\\ ?`} />
  </>
);

// ============================================================ sol2-sign
export const Sol2Sign: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.08 * Math.sin(Math.max(0, f - L(scene, 2, 0.1)) / 5) * (1 - ease(f, L(scene, 2, 0.8), 10));
  return (
    <>
      <TexAt x={520} y={170} w={900} size={52} start={L(scene, 0, 0.1)} tex={`x^2-8x+11=0,\\ D=20`} color={C.muted} />
      <TexAt x={520} y={270} w={900} size={64} start={L(scene, 0, 0.5)} tex={`${col(R, '4-\\sqrt5')}\\quad ${col(S, '4+\\sqrt5')}`} />
      <TexAt x={520} y={400} w={900} size={54} start={L(scene, 1, 0.3)} tex={`(4-\\sqrt5)^2=16-8\\sqrt5+5`} />
      <TexAt x={520} y={490} w={900} size={60} start={L(scene, 1, 0.7)} tex={`=21-8\\sqrt5`} color={R} />
      <div style={{ position: 'absolute', left: 120, top: 610, width: 800, textAlign: 'center', transform: `scale(${pulse})`, whiteSpace: 'nowrap' }}>
        <TexAt x={400} y={0} w={800} size={60} start={L(scene, 2, 0.1)} tex={`${col(R, '21-8\\sqrt5')}\\ne ${col(S, '4+\\sqrt5')}`} />
      </div>
      <Mk x={880} y={625} ok={false} start={L(scene, 2, 0.5)} />
      <TexAt x={1400} y={170} w={900} size={52} start={L(scene, 3, 0.1)} tex={`(b-\\sqrt D)^2=b^2+D${col(C.red, '-2b\\sqrt D')}`} end={L(scene, 4, 0.05)} />
      <Chip x={1100} y={280} color={C.red} size={44} start={L(scene, 3, 0.55)} end={L(scene, 4, 0.05)}>b &gt; 0</Chip>
      <Lbl x={1250} y={288} w={700} size={44} color={C.muted} start={L(scene, 3, 0.65)} end={L(scene, 4, 0.05)}>÷ 4 doesn't change the sign</Lbl>
      <TexAt x={1400} y={170} w={900} size={52} start={L(scene, 4, 0.1)} tex={`P-Q\\sqrt D=R+T\\sqrt D`} />
      <TexAt x={1400} y={360} w={900} size={52} start={L(scene, 4, 0.3)} tex={`\\sqrt D=\\dfrac{P-R}{Q+T}`} />
      <Lbl x={1000} y={270} w={880} size={48} color={C.muted} start={L(scene, 4, 0.45)}>P, Q, R, T fractions; Q, T &gt; 0</Lbl>
      <Chip x={1050} y={540} color={C.red} size={48} start={L(scene, 4, 0.6)}>√D a fraction ✗</Chip>
      <Lbl x={1000} y={640} w={880} size={48} color={C.red} start={L(scene, 4, 0.75)}>D is not a perfect square</Lbl>
    </>
  );
};

// ============================================================ sol2-count
export const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [1, 8, 27, 64], bs = [2, 6, 12, 20];
  const X = (i: number) => 480 + 230 * i;
  const slide = (i: number) => ease(f, L(scene, 3, 0.1 + 0.15 * i), 14);
  const card = (v: number, x: number, y: number, c: string, o = 1) => (
    <div style={{ position: 'absolute', left: x - 90, top: y, width: 180, height: 100, borderRadius: 24, background: '#fff', border: `5px solid ${c}`, color: c, fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{v}</div>
  );
  return (
    <>
      <TexAt x={420} y={170} w={700} size={64} start={L(scene, 0, 0.1)} tex={`D=k^2`} />
      <TexAt x={1250} y={170} w={1200} size={60} start={L(scene, 0, 0.45)} tex={`\\dfrac{b-k}{2}\\ \\text{and}\\ \\dfrac{b+k}{2}`} />
      <TexAt x={560} y={320} w={1000} size={52} start={L(scene, 1, 0.1)} tex={`b^2-k^2=4c,\\ \\text{even}`} />
      <Lbl x={960} y={400} w={1700} align="center" size={44} color={C.muted} start={L(scene, 1, 0.5)}>b, k both even or both odd → b ± k even → roots whole</Lbl>
      <Lbl x={110} y={497} w={300} size={52} color={CC} start={L(scene, 2, 0.1)}>c = r³</Lbl>
      {cs.map((v, i) => <div key={i} style={{ opacity: win(f, L(scene, 2, 0.4 + 0.1 * i)) }}>{card(v, X(i), 470, CC)}</div>)}
      <div style={{ opacity: 0.35 * win(f, L(scene, 2, 0.85)) }}>{card(125, X(4), 470, C.red)}</div>
      <Lbl x={110} y={612} w={300} size={52} color={B} start={L(scene, 3, 0.05)}>b</Lbl>
      {bs.map((v, i) => <div key={i} style={{ transform: `translateY(${(1 - slide(i)) * -40}px)` }}>{card(v, X(i), 585, B, slide(i))}</div>)}
      {bs.map((_, i) => <Mk key={i} x={X(i) - 28} y={695} ok start={L(scene, 3, 0.2 + 0.15 * i)} size={50} />)}
      <Answer x={1690} y={520} value="4" start={L(scene, 3, 1)} chime={CHIME} />
      <Chip x={90} y={765} color={S} size={44} start={L(scene, 4, 0.3)}>Solution 1: quick list</Chip>
      <Chip x={730} y={765} color={R} size={44} start={L(scene, 4, 0.55)}>Solution 2: signs in the quadratic formula</Chip>
    </>
  );
};

// ============================================================ traps
const Trap: React.FC<{ x: number; y: number; start: number; title: string; lines: React.ReactNode[] }> = ({ x, y, start, title, lines }) => (
  <Card x={x} y={y} w={850} start={start} border={C.red} size={46}>
    <div style={{ color: C.red, fontSize: 52, fontWeight: 900 }}>{title}</div>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </Card>
);
export const Traps: SceneComponent = ({ scene }) => (
  <>
    <Trap x={90} y={170} start={L(scene, 0, 0.1)} title="Choice E: 9" lines={['r = 9: b = 9 + 81 = 90 ✓', <span key="c">c = 9³ = <b style={{ color: C.red }}>729</b> ✗</span>]} />
    <Trap x={980} y={170} start={L(scene, 1, 0.1)} title="Choice D: 5" lines={['r = 5: b = 30 ✓', <span key="c">c = 5³ = <b style={{ color: C.red }}>125</b> ✗</span>]} />
    <Trap x={90} y={470} start={L(scene, 2, 0.1)} title="Choice B: 3" lines={['r = 1: roots 1 and 1, 1 = 1² ✓', <span key="c" style={{ color: C.muted }}>not necessarily different</span>]} />
    <Trap x={980} y={470} start={L(scene, 3, 0.1)} title="Choice A: 2" lines={['only r = 2, 3', <span key="a" style={{ color: B }}>forgotten: r = 1 and r = 4,<br />the pairs (2, 1) and (20, 64)</span>]} />
  </>
);

// ============================================================ variant / try2
const VCard: React.FC<{ pulse?: number; size?: number; y?: number; w?: number; x?: number }> = ({ pulse = NEVER, size = 52, y = 150, w = 1700, x = 110 }) => {
  const f = useCurrentFrame();
  const p = ease(f, pulse, 10) * (1 - ease(f, pulse + 40, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div><Tex2 t="x^2-bx+c=0" size={size} />, real roots <Tex2 t="r" size={size} /> and <Tex2 t="s=r^2" size={size} />; equal roots allowed.</div>
      <div>b, c integers, <span style={{ display: 'inline-block', transform: `scale(${1 + 0.12 * p})`, color: p > 0.3 ? C.red : undefined, fontWeight: p > 0.3 ? 900 : 600 }}><Tex2 t="-30\le b\le 30" size={size} /></span>, <Tex2 t="-30\le c\le 30" size={size} />.</div>
      <div>How many pairs <Tex2 t="(b,c)" size={size} />?</div>
    </div>
  );
};
import { Tex } from '../../lib/Tex';
const Tex2: React.FC<{ t: string; size: number }> = ({ t, size }) => <Tex tex={t} size={size} />;

export const Variant: SceneComponent = ({ scene }) => <VCard pulse={L(scene, 1, 0.45)} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={135} size={44} w={1050} x={80} />
    <Countdown scene={scene} seconds={5} x={1500} y={580} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const rs = [-3, -2, -1, 0, 1, 2, 3];
  const X = (i: number) => 520 + 200 * i;
  const NL = (v: number) => 520 + 200 * (v + 3);
  const upper = (a: number, b?: number) => win(f, a, b);
  const rowT = (i: number) => L(scene, 4, 0.42 + 0.075 * i);
  const lit = ease(f, L(scene, 1, 0.5), 10);
  return (
    <>
      <TexAt x={960} y={145} w={1500} size={60} start={L(scene, 0, 0.35)} end={l4} tex={`c=r^3,\\quad r<0\\ \\text{or}\\ r=0\\ \\text{allowed}`} />
      <div style={{ opacity: upper(L(scene, 1, 0.1), l4) }}>
        <TexAt x={500} y={250} w={800} size={60} start={0} tex={`r=\\dfrac{b+c}{${col(lit > 0.3 ? C.red : C.ink, 'b+1')}}`} />
      </div>
      <TexAt x={1330} y={240} w={800} size={52} start={L(scene, 1, 0.65)} end={l4} tex={`b=-1:\\ r^2+r+1=0`} />
      <TexAt x={1330} y={340} w={800} size={48} start={L(scene, 2, 0.15)} end={l4} tex={`D=1^2-4\\cdot1=1-4=-3<0`} />
      <Chip x={1000} y={450} color={C.red} size={44} start={L(scene, 2, 0.5)} end={l4}>no real roots</Chip>
      <Chip x={1400} y={450} color={C.green} size={44} start={L(scene, 2, 0.8)} end={l4}>r is whole</Chip>
      <TexAt x={520} y={440} w={800} size={52} start={l3 + 4} end={l4} tex={`3^3=27\\ \\checkmark,\\ 4^3=64\\ ${col(C.red, '✗')}`} />
      <TexAt x={520} y={525} w={800} size={52} start={L(scene, 3, 0.4)} end={l4} tex={`(-3)^3=-27\\ \\checkmark,\\ (-4)^3=-64\\ ${col(C.red, '✗')}`} />
      {/* number line */}
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <g opacity={win(f, L(scene, 3, 0.65), l4 + 20)}>
          <line x1={440} y1={650} x2={1800} y2={650} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          {rs.map((v) => (
            <g key={v}>
              <circle cx={NL(v)} cy={650} r={16} fill={R} />
              <text x={NL(v)} y={720} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{v}</text>
            </g>
          ))}
        </g>
      </svg>
      <div style={{ opacity: win(f, l4 + 6) }}>
        <Lbl x={100} y={520} w={300} size={46} color={R} start={0}>r</Lbl>
        <Lbl x={100} y={610} w={400} size={46} color={B} start={0}>b = r + r²</Lbl>
        <Lbl x={100} y={700} w={300} size={46} color={CC} start={0}>c = r³</Lbl>
        {rs.map((r, i) => (
          <div key={i}>
            <Lbl x={X(i) - 70} y={520} w={140} align="center" size={52} color={R} start={l4 + 6}>{r}</Lbl>
            <Lbl x={X(i) - 70} y={610} w={140} align="center" size={52} color={B} start={rowT(i)}>{r + r * r}</Lbl>
            <Lbl x={X(i) - 70} y={700} w={140} align="center" size={52} color={CC} start={l4 + 12}>{r ** 3}</Lbl>
          </div>
        ))}
      </div>
      <Answer x={1640} y={300} value="7" start={L(scene, 5, 0.85)} chime={CHIME} />
      <Lbl x={1640} y={440} w={500} align="center" size={60} color={S} start={L(scene, 5, 0.85)}>7 pairs</Lbl>
      <div style={{ display: 'none' }}>{l5}</div>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={190} w={1200} size={84} start={L(scene, 0, 0.2)} tex={`${col(B, 'b')}=${col(R, 'r')}+${col(S, 'r^2')}`} />
    <TexAt x={960} y={330} w={1200} size={84} start={L(scene, 0, 0.45)} tex={`${col(CC, 'c')}=r^3`} />
    <Chip x={820} y={470} color={S} solid size={64} start={L(scene, 0, 0.75)}>count r</Chip>
    <Check x={500} y={640} start={L(scene, 1, 0.15)}>whole? fraction? negative? zero?</Check>
    <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </>
);
