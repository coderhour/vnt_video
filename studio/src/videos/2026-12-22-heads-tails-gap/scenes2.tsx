import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Check } from '../../lib/ui';
import { binom, CHIME, Card, Chip, Coin, Lbl, Mk, NEVER, Pascal, Strip, Svg, TexAt, TICK, lerp, win } from './parts';

const L = at;
const MIXED8 = [1, 0, 1, 1, 0, 1, 0, 1];

// ---- number line for the steps scene
const NX = (n: number) => 300 + 200 * n;
const NY = 470;
const Arrow: React.FC<{ from: number; to: number; o: number; lift?: number }> = ({ from, to, o, lift = 130 }) => {
  const sx = NX(from), ex = NX(to), cx = (sx + ex) / 2, cy = NY - 36 - lift;
  const y0 = NY - 38;
  const ang = Math.atan2(y0 - cy, ex - cx);
  const hs = 24;
  const p = (a: number, d: number): [number, number] => [ex - Math.cos(ang + a) * d, y0 - Math.sin(ang + a) * d];
  const [a1, a2] = [p(0.45, hs), p(-0.45, hs)];
  return (
    <g opacity={o}>
      <path d={`M ${sx} ${y0} Q ${cx} ${cy} ${ex} ${y0}`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
      <polygon points={`${ex},${y0} ${a1[0]},${a1[1]} ${a2[0]},${a2[1]}`} fill={C.ink} />
    </g>
  );
};

export const Sol2Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = L(scene, 5, 0.0);
  const line = win(f, 6, cut);
  const move = ease(f, L(scene, 3, 0.02), 26);
  const tokenX = lerp(NX(3), NX(0), move);
  const tokenO = ease(f, L(scene, 1, 0.1), 10);
  const a34 = win(f, L(scene, 1, 0.45), L(scene, 3, 0));
  const a32 = win(f, L(scene, 1, 0.65), L(scene, 3, 0));
  const a01 = win(f, L(scene, 3, 0.4), cut);
  return (
    <>
      <Svg>
        {range(10).map((k) => {
          const t0 = L(scene, 0, 0.3) + k * 10;
          const g = ease(f, t0, 10);
          const sx = Math.abs(Math.cos(Math.PI * 2 * g));
          return <Coin key={k} cx={960 + (k - 4.5) * 88} cy={150} r={30} h={[1, 1, 1, 0, 1, 0, 0, 1, 0, 0][k] === 1} sx={Math.max(0.05, sx)} op={g > 0 ? win(f, t0, cut) : 0} />;
        })}
        <rect x={960 - 4.5 * 88 - 40} y={105} width={3 * 88 + 8} height={90} rx={26} fill="none" stroke={C.blue} strokeWidth={7} opacity={win(f, L(scene, 1, 0.05), L(scene, 3, 0))} />
        <g opacity={line}>
          <path d={`M ${NX(0) - 50} ${NY} H ${NX(6) + 50}`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {range(7).map((n) => (
            <g key={n}>
              <path d={`M ${NX(n)} ${NY - 14} v 28`} stroke={C.ink} strokeWidth={6} />
              <text x={NX(n)} y={NY + 66} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink}>{n}</text>
            </g>
          ))}
          <text x={NX(6) + 100} y={NY + 14} fontSize={46} fontWeight={800} fill={C.muted}>gap</text>
        </g>
        <Arrow from={3} to={4} o={a34 * line} />
        <Arrow from={3} to={2} o={a32 * line} />
        <Arrow from={0} to={1} o={a01 * line} lift={110} />
        <circle cx={tokenX} cy={NY} r={22} fill={C.blue} stroke="#fff" strokeWidth={5} opacity={tokenO * line} />
      </Svg>
      <TexAt x={NX(3) + 100} y={190} w={160} size={60} start={L(scene, 1, 0.5)} end={L(scene, 3, 0)} tex={'\\dfrac12'} />
      <TexAt x={NX(3) - 100} y={190} w={160} size={60} start={L(scene, 1, 0.7)} end={L(scene, 3, 0)} tex={'\\dfrac12'} />
      <Lbl x={NX(0) + 100} y={290} w={300} align="center" size={50} color={C.primary} start={L(scene, 3, 0.5)} end={cut}>always</Lbl>
      <TexAt x={960} y={590} w={1500} size={60} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} tex={'\\text{average}=\\dfrac{4+2}{2}=3 \\quad\\to\\quad \\text{no change}'} />
      <Card x={210} y={610} w={1500} start={L(scene, 4, 0.2)} end={cut} border={C.primary} size={52}>average gap grows only at a tie: +1 each time</Card>
      <Lbl x={960} y={150} w={1400} align="center" size={52} color={C.violet} start={cut + 6}>tie before this flip?</Lbl>
      <Strip n={10} x0={186} dx={172} boxW={150} boxY={300} boxH={150} grey={range(10).map(() => NEVER)} val={range(10).map(() => null)} valT={range(10).map(() => NEVER)} hdrT={range(10).map(() => NEVER)} showT={cut + 8} />
    </>
  );
};

const Fade: React.FC<{ to: number; children: React.ReactNode }> = ({ to, children }) => <div style={{ opacity: 1 - ease(useCurrentFrame(), to, 12) }}>{children}</div>;

export const Sol2Ties: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const val = ['1', null, '\\dfrac24', null, '\\dfrac{6}{16}', null, '\\dfrac{20}{64}', null, '\\dfrac{70}{256}', null];
  const valT = [L(scene, 1, 0.5), 0, L(scene, 2, 0.6), 0, L(scene, 4, 0.05), 0, L(scene, 4, 0.4), 0, L(scene, 4, 0.75), 0];
  const grey = range(10).map((i) => (i % 2 === 1 ? L(scene, 0, 0.3 + (i >> 1) * 0.06) : NEVER));
  const hdrT = range(10).map((i) => (i % 2 === 0 ? L(scene, 0, 0.6 + (i >> 1) * 0.06) : NEVER));
  const circ = (r: number) => (r % 2 === 0 ? L(scene, 3, 0.55 + r * 0.05) : NEVER);
  return (
    <>
      <Lbl x={960} y={150} w={1400} align="center" size={52} color={C.violet} start={0}>tie before this flip?</Lbl>
      <Strip n={10} x0={186} dx={172} boxW={150} boxY={300} boxH={150} grey={grey} val={val} valT={valT} hdrT={hdrT} showT={0} />
      <Svg>
        <g opacity={win(f, L(scene, 2, 0.3), L(scene, 3, 0))}>
          <Coin cx={820} cy={640} r={36} h />
          <Coin cx={900} cy={640} r={36} h={false} />
          <Coin cx={1180} cy={640} r={36} h={false} />
          <Coin cx={1260} cy={640} r={36} h />
        </g>
      </Svg>
      <Lbl x={1040} y={700} w={900} align="center" size={50} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)}>2 of the 4 ways are ties</Lbl>
      <Fade to={L(scene, 8, 0.2)}>
        {[2, 4, 6, 8].map((r, i) => (
          <Lbl key={r} x={100} y={560 + i * 66} w={560} size={50} start={circ(r)}>row {r}: <span style={{ color: C.primary }}>{binom(r, r / 2)}</span></Lbl>
        ))}
      </Fade>
      <TexAt x={720} y={545} w={720} align="left" size={52} start={L(scene, 5, 0.3)} tex={'\\dfrac{256+128+96+80+70}{256}'} />
      <TexAt x={1450} y={545} w={380} align="left" size={52} start={L(scene, 6, 0.4)} tex={'=\\dfrac{630}{256}'} />
      <TexAt x={720} y={690} w={400} align="left" size={60} start={L(scene, 7, 0.45)} tex={'=\\dfrac{315}{128}'} />
      <Check x={1100} y={725} start={L(scene, 7, 0.65)}>same answer!</Check>
      <Card x={100} y={560} w={560} start={L(scene, 8, 0.45)} border={C.violet} size={42}>pick this when the flips come one at a time, or the table gets huge</Card>
    </>
  );
};

// ============================================================ traps
const TW = 330;
const TX = (i: number) => 95 + i * 350;
type TrapDef = { i: number; a: string; b: string; note: React.ReactNode; t: number; ok?: boolean };
const TrapCard: React.FC<TrapDef> = ({ i, a, b, note, t, ok }) => {
  const f = useCurrentFrame();
  const o = win(f, t);
  if (o <= 0) return null;
  const col = ok ? C.green : C.red;
  const x = ease(f, t + 14, 8);
  return (
    <div style={{ position: 'absolute', left: TX(i), top: 240, width: TW, height: 500, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `6px solid ${x > 0 ? col : C.line}`, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', textAlign: 'center', padding: '14px 8px' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</div>
      <div style={{ marginTop: 6 }}><Tex tex={a} size={56} /></div>
      <div style={{ marginTop: 22 }}><Tex tex={b} size={48} color={ok ? C.green : C.red} /></div>
      <div style={{ marginTop: 14, fontSize: 40, fontWeight: 800, color: ok ? C.green : C.ink, lineHeight: 1.15 }}>{note}</div>
      <Mk x={TW - 74} y={14} ok={!!ok} start={t + 14} size={50} />
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={84} w={1400} size={56} start={L(scene, 0, 0.3)} tex={'\\text{our total: }\\dfrac{2520}{1024}'} />
    <TrapCard i={2} a={'\\dfrac{315}{128}'} b={'=\\dfrac{2520}{1024}'} note="ours" t={L(scene, 0, 0.75)} ok />
    <TrapCard i={0} a={'\\dfrac{315}{256}'} b={'=\\dfrac{1260}{1024}'} note="exactly half" t={L(scene, 1, 0.3)} />
    <Lbl x={110} y={748} w={1700} size={42} start={L(scene, 2, 0.2)} end={L(scene, 3, 0.05)}>① |heads − 5|: 6 heads gives 1, but D = 2</Lbl>
    <Lbl x={110} y={792} w={1700} size={42} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.05)}>② add one side only: 1260, never doubled</Lbl>
    <TrapCard i={4} a={'\\dfrac{315}{64}'} b={'=\\dfrac{5040}{1024}'} note="twice ours" t={L(scene, 3, 0.3)} />
    <TrapCard i={1} a={'\\dfrac{63}{32}'} b={'=\\dfrac{2016}{1024}'} note="not ours" t={L(scene, 4, 0.35)} />
    <TrapCard i={3} a={'\\dfrac52'} b={'=\\dfrac{2560}{1024}'} note={<><div style={{ whiteSpace: 'nowrap' }}><Tex tex={'2560-2520'} size={40} /></div><div>= 40 too many</div></>} t={L(scene, 5, 0.3)} />
  </>
);

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => <VariantBase scene={scene} pause={false} />;
export const Try2: SceneComponent = ({ scene }) => <VariantBase scene={scene} pause />;
const VariantBase: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; pause: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>{MIXED8.map((h, k) => <Coin key={k} cx={(pause ? 560 : 960) + (k - 3.5) * 120} cy={260} r={50} h={h === 1} op={ease(f, 4 + k * 3, 10)} />)}</Svg>
      <Lbl x={pause ? 560 : 960} y={380} w={1000} align="center" size={60} start={8}>8 fair coins</Lbl>
      <TexAt x={pause ? 560 : 960} y={480} w={1100} size={72} start={12} tex={'D=|\\text{heads}-\\text{tails}|'} />
      <TexAt x={pause ? 560 : 960} y={620} w={1100} size={80} start={L(scene, 0, 0.5)} tex={'E[D]=\\,?'} />
      {pause && <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />}
    </>
  );
};

export const VariantSol: SceneComponent = ({ scene }) => {
  const val = ['1', null, '\\dfrac24', null, '\\dfrac{6}{16}', null, '\\dfrac{20}{64}', null];
  const valT = [L(scene, 1, 0.05), 0, L(scene, 1, 0.3), 0, L(scene, 1, 0.55), 0, L(scene, 1, 0.8), 0];
  const grey = range(8).map((i) => (i % 2 === 1 ? L(scene, 0, 0.3 + (i >> 1) * 0.07) : NEVER));
  const hdrT = range(8).map((i) => (i % 2 === 0 ? L(scene, 0, 0.55 + (i >> 1) * 0.07) : NEVER));
  const mk = L(scene, 3, 0.85);
  return (
    <>
      <Lbl x={960} y={150} w={1400} align="center" size={52} color={C.violet} start={0}>tie before this flip?</Lbl>
      <Strip n={8} x0={260} dx={200} boxW={170} boxY={300} boxH={150} grey={grey} val={val} valT={valT} hdrT={hdrT} showT={0} />
      <TexAt x={100} y={560} w={1200} align="left" size={72} start={L(scene, 2, 0.5)} tex={'\\dfrac{64+32+24+20}{64}=\\dfrac{140}{64}'} />
      <TexAt x={1260} y={560} w={400} align="left" size={84} start={L(scene, 3, 0.2)} tex={'=\\dfrac{35}{16}'} />
      <Lbl x={100} y={790} w={1100} size={42} color={C.muted} start={L(scene, 3, 0.5)}>table method: 560/256 = 35/16</Lbl>
      <Answer x={1640} y={700} value="✓" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      {range(4).map((r) => range(3).map((c) => <rect key={`${r}${c}`} x={140 + c * 60} y={200 + r * 36} width={52} height={30} rx={6} fill={r === 0 ? C.violetSoft : '#fff'} stroke={C.violet} strokeWidth={3} opacity={win(useCurrentFrame(), L(scene, 0, 0.05 + r * 0.04))} />))}
    </Svg>
    <Card x={400} y={190} w={1480} start={L(scene, 0, 0.3)} border={C.primary} size={50}>gaps × Pascal ways, use the symmetry, divide by the total</Card>
    <Card x={400} y={400} w={1480} start={L(scene, 1, 0.3)} border={C.violet} size={50}>expected gap = expected ties before the last flip</Card>
    <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);
void [Chip, lerp];
