import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Card, CHIME, Chip, cxN, Door, KeyFrame, keyAt, KeysStrip, KEYCOL, Lbl, NEVER, Nums, Bracket, Svg, TexAt, Tile, TICK, win } from './parts';

const L = at;

// ============================================================ solution 2
const SY = 150;
const BX = (i: number) => 50 + i * 342;
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sched: [number, number][] = [[L(scene, 2, 0.0), 1], [L(scene, 3, 0.0), 2], [L(scene, 4, 0.0), 3], [L(scene, 6, 0.0), 4], [L(scene, 8, 0.0), 5]];
  const ks = keyAt(f, sched);
  const badOpen = f >= L(scene, 4, 0.7);
  const vals = [81, 81, 72, 69, 67];
  const vt = [L(scene, 2, 0.75), L(scene, 3, 0.8), L(scene, 5, 0.75), L(scene, 7, 0.8), L(scene, 11, 0.7)];
  const E = (i: number, a: number, b?: number) => [L(scene, i, a), b === undefined ? undefined : L(scene, b, 0)] as const;
  const item = (cx: number, pat: string, n: string, a: number, b: number) => (
    <>
      <Lbl x={cx} y={335} w={420} align="center" size={64} color={C.violet} start={a} end={b}>{pat}</Lbl>
      <Lbl x={cx} y={405} w={420} align="center" size={72} color={C.primary} start={a + 8} end={b}>{n}</Lbl>
    </>
  );
  const l9 = L(scene, 9, 0.1), l12 = L(scene, 12, 0);
  const flash = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 10, 0.1)) / 40)) * Math.PI);
  return (
    <>
      <Svg>
        {f < L(scene, 1, 0) && <Door lit={[L(scene, 0, 0.45), L(scene, 0, 0.58), L(scene, 0, 0.7)]} open={L(scene, 0, 0.8)} scale={0.75} ox={520} oy={10} />}
        {f >= L(scene, 1, 0.05) && (
          <>
            {range(7).map((i) => {
              const n = i + 1;
              const under = n >= ks && n < ks + 3;
              const red = ks === 3 && n < 3 && badOpen;
              return <Tile key={i} cx={cxN(n)} y={SY} ch={under ? 'ABA'[n - ks] : red ? 'AB'[n - 1] : undefined} kind={under ? 'fix' : red ? 'red' : f >= L(scene, 2, 0) ? 'free' : 'blank'} t={L(scene, 1, 0.05)} />;
            })}
            <Nums y={SY} t={L(scene, 1, 0.05)} />
            <KeyFrame y={SY} sched={sched} />
            <Bracket a={1} b={3} y={SY} up col={C.red} t={L(scene, 3, 0.2)} t1={L(scene, 4, 0)} />
          </>
        )}
      </Svg>
      <Chip x={960} y={620} align="center" color={C.primary} size={52} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)}>the first key</Chip>
      <Lbl x={cxN(2)} y={SY - 78} w={260} align="center" size={48} color={C.red} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)}>no fit</Lbl>
      {/* five boxes */}
      {range(5).map((i) => {
        const o = ease(f, L(scene, 1, 0.55) + i * 4, 10);
        const cur = ks === i + 1 && f >= L(scene, 2, 0);
        const v = ease(f, vt[i], 10);
        const done = f >= L(scene, 12, 0.6);
        return (
          <div key={i} style={{ position: 'absolute', left: BX(i), top: 625, width: 320, height: 210, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${done ? C.green : cur ? C.violet : C.line}`, opacity: o, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.muted, marginTop: 12 }}>start {i + 1}</div>
            <div style={{ fontSize: 96, fontWeight: 900, color: C.primary, opacity: v, marginTop: 8 }}>{vals[i]}</div>
          </div>
        );
      })}
      <TexAt x={960} y={350} size={72} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} tex={'3\\cdot3\\cdot3\\cdot3=81'} />
      <TexAt x={960} y={350} size={72} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} tex={'3\\cdot27=81'} />
      <TexAt x={960} y={350} size={72} start={L(scene, 4, 0.55)} end={L(scene, 5, 0)} tex={'3\\cdot3=9'} />
      <TexAt x={960} y={350} size={72} start={L(scene, 5, 0.3)} end={L(scene, 6, 0)} tex={'8\\times9=72'} />
      <TexAt x={960} y={335} size={72} start={L(scene, 6, 0.3)} end={L(scene, 7, 0.1)} tex={'3\\cdot3\\cdot3=27'} />
      <TexAt x={960} y={435} size={64} start={L(scene, 6, 0.6)} end={L(scene, 7, 0.1)} color={C.red} tex={'\\mathrm{ABA,\\ AAB,\\ BAB,\\ CAB}'} />
      <TexAt x={960} y={335} size={72} start={L(scene, 7, 0.15)} end={L(scene, 8, 0)} tex={'27-4=23'} />
      <TexAt x={960} y={435} size={72} start={L(scene, 7, 0.55)} end={L(scene, 8, 0)} tex={'23\\times3=69'} />
      <TexAt x={960} y={350} size={72} start={L(scene, 8, 0.4)} end={L(scene, 9, 0)} tex={'3\\cdot3\\cdot3\\cdot3=81'} />
      {item(420, '_ _ A B', '9', l9, l12)}
      {item(960, 'A B A _', '3', L(scene, 9, 0.45), l12)}
      {item(1500, '_ A B A', '3', L(scene, 9, 0.75), l12)}
      <Chip x={690} y={337} align="center" color={C.amber} solid size={48} start={L(scene, 10, 0.1)} end={l12}>ABAB</Chip>
      <div style={{ position: 'absolute', left: 300, top: 320, width: 1120, height: 150, borderRadius: 24, border: `6px solid ${C.amber}`, opacity: flash * 0.9, pointerEvents: 'none' }} />
      <TexAt x={960} y={500} size={72} start={L(scene, 10, 0.55)} end={L(scene, 11, 0)} tex={'9+3+3-1=14'} />
      <TexAt x={960} y={500} size={72} start={L(scene, 11, 0.1)} end={l12} tex={'81-14=67'} />
      <TexAt x={960} y={360} w={1500} size={80} color={C.green} start={L(scene, 12, 0.5)} tex={'81+81+72+69+67=370\\ \\checkmark'} />
      <Chip x={960} y={470} align="center" color={C.violet} solid size={56} start={L(scene, 13, 0.1)}>Sort by what happens first</Chip>
    </>
  );
};

// ============================================================ traps
const MINI = 66;
const Mini: React.FC<{ s: string; t: number; hi?: number[] }> = ({ s, t, hi = [] }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10);
  return (
    <div style={{ display: 'flex', gap: 8, opacity: o }}>
      {s.split('').map((ch, i) => (
        <div key={i} style={{ width: MINI, height: MINI, borderRadius: 12, border: `4px solid ${hi.includes(i) ? C.red : C.muted}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{ch}</div>
      ))}
    </div>
  );
};
const Trap: React.FC<{ x: number; y: number; t: number; title: string; children: React.ReactNode }> = ({ x, y, t, title, children }) => (
  <Card x={x} y={y} w={880} h={340} start={t} border={C.red} size={48}>
    <div style={{ fontSize: 48, fontWeight: 900, color: C.red, marginBottom: 6 }}>{title}</div>
    {children}
  </Card>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tagO = (a: number, b?: number) => win(f, a, b);
  const tag = (txt: string, a: number, b?: number) => <div style={{ opacity: tagO(a, b), fontSize: 48, fontWeight: 900, color: C.red, marginTop: 6 }}>{txt}</div>;
  return (
    <>
      <Trap x={50} y={110} t={L(scene, 0, 0.3)} title="Choice D">
        <Tex tex={'5\\times81=405'} size={60} />
        <div style={{ marginTop: 10 }}><Mini s="ABABACC" t={L(scene, 0, 0.6)} /></div>
        {tag('counted ×2', L(scene, 0, 0.75))}
      </Trap>
      <Trap x={990} y={110} t={L(scene, 1, 0.3)} title="Choice B">
        <Tex tex={'405-36=369'} size={60} />
        <div style={{ marginTop: 10 }}><Mini s="ABABABA" t={L(scene, 1, 0.55)} /></div>
        {tag('counted 0 times', L(scene, 1, 0.7))}
      </Trap>
      <Trap x={50} y={490} t={L(scene, 2, 0.3)} title="Choice A">
        <Tex tex={`405-27-\\textcolor{#ef4343}{27}-9+1=343`} size={52} />
        {tag('lose 1 count, not 2', L(scene, 2, 0.7))}
      </Trap>
      <Trap x={990} y={490} t={L(scene, 3, 0.3)} title="Choice E">
        <Mini s="CABBACB" t={L(scene, 3, 0.4)} />
        {tag('no ABA anywhere', L(scene, 3, 0.55), L(scene, 4, 0.1))}
        <div style={{ position: 'absolute', left: 34, top: 150 }}>
          <div style={{ opacity: win(f, L(scene, 4, 0.2)) }}><Tex tex={'3^7=2187'} size={60} /></div>
          <div style={{ opacity: win(f, L(scene, 4, 0.55)) }}><Tex tex={'2187-370=1817'} size={60} /></div>
        </div>
      </Trap>
    </>
  );
};

// ============================================================ variant
const Coins: React.FC<{ ox: number; t: number }> = ({ ox, t }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {range(6).map((i) => {
        const p = ease(f, t + i * 4, 12);
        const sx = Math.abs(Math.cos(p * Math.PI * 3)) * (p < 1 ? 1 : 1);
        return (
          <g key={i} transform={`translate(${cxN(i + 1, 6) + ox} 300) scale(${p <= 0 ? 0 : Math.max(0.08, sx)} 1)`}>
            <circle r={60} fill="#fff" stroke={C.violet} strokeWidth={8} />
            <text y={4} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={C.violet}>?</text>
          </g>
        );
      })}
      {range(6).map((i) => <text key={`n${i}`} x={cxN(i + 1, 6) + ox} y={420} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} opacity={ease(f, t + 28, 10)}>{i + 1}</text>)}
    </Svg>
  );
};
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Coins ox={0} t={L(scene, 0, 0.3)} />
    <Chip x={960} y={500} align="center" color={C.violet} solid size={60} start={L(scene, 1, 0.1)}>contains HTH</Chip>
    <TexAt x={960} y={640} size={80} start={L(scene, 1, 0.5)} tex={'2^6=64\\ \\text{lists}'} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Coins ox={-330} t={0} />
    <Chip x={630} y={500} align="center" color={C.violet} solid size={60} start={0}>contains HTH</Chip>
    <TexAt x={630} y={640} size={80} start={0} tex={'2^6=64\\ \\text{lists}'} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

const VY = 180;
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sched: [number, number][] = [[L(scene, 0, 0.4), 1], [L(scene, 0, 0.52), 2], [L(scene, 0, 0.66), 3], [L(scene, 0, 0.82), 4]];
  const k = keyAt(f, sched);
  const l1 = L(scene, 1, 0);
  const tk = (txt: string, a: number, b?: number) => <Lbl x={1470} y={VY + 20} w={420} size={56} color={C.violet} start={a} end={b}>{txt}</Lbl>;
  const W = { word: 'HTH', n: 6, y: VY };
  return (
    <>
      <Svg>
        {f < l1 && range(6).map((i) => {
          const n = i + 1;
          const under = n >= k && n < k + 3 && f >= sched[0][0];
          return <Tile key={i} cx={cxN(n, 6)} y={VY} ch={under ? 'HTH'[n - k] : undefined} kind={under ? 'fix' : 'blank'} t={L(scene, 0, 0.15)} t1={l1} />;
        })}
        <KeyFrame y={VY} n={6} sched={sched} t1={l1} />
        <KeysStrip {...W} keys={[1]} t={l1} t1={L(scene, 2, 0)} free free_label="×2" />
        <KeysStrip {...W} keys={[1, 3]} t={L(scene, 2, 0.05)} t1={L(scene, 2, 0.5)} free free_label="×2" />
        <KeysStrip {...W} keys={[2, 4]} t={L(scene, 2, 0.5)} t1={L(scene, 3, 0)} free free_label="×2" />
        <KeysStrip {...W} keys={[1, 4]} t={L(scene, 3, 0.05)} />
        <Nums n={6} y={VY} t={L(scene, 0, 0.15)} />
      </Svg>
      <Lbl x={1470} y={VY + 20} w={420} size={56} color={C.primary} start={sched[0][0]} end={l1}>start {k}</Lbl>
      {tk('(1, 3)', L(scene, 2, 0.1), L(scene, 2, 0.5))}{tk('(2, 4)', L(scene, 2, 0.55), L(scene, 3, 0))}{tk('(1, 4)', L(scene, 3, 0.1))}
      <TexAt x={330} y={470} w={560} size={72} start={L(scene, 1, 0.3)} tex={'2\\cdot2\\cdot2=8'} />
      <TexAt x={330} y={570} w={560} size={72} start={L(scene, 1, 0.65)} tex={'4\\times8=32'} />
      <TexAt x={1250} y={470} w={560} size={72} start={L(scene, 2, 0.7)} tex={'2+2=4'} />
      <TexAt x={1250} y={570} w={560} size={72} start={L(scene, 3, 0.7)} end={L(scene, 4, 0.2)} tex={'1'} />
      <TexAt x={1250} y={570} w={560} size={72} start={L(scene, 4, 0.2)} tex={'4+1=5'} />
      <TexAt x={960} y={690} w={900} size={80} start={L(scene, 4, 0.6)} end={L(scene, 5, 0.0)} tex={'32-5=\\,?'} />
      <TexAt x={960} y={690} w={900} size={80} start={L(scene, 5, 0.05)} tex={'32-5=27'} />
      <Answer x={1680} y={720} value="27" start={L(scene, 5, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <KeysStrip keys={[1, 3]} n={5} y={230} t={L(scene, 0, 0.3)} />
      <Nums n={5} y={230} t={L(scene, 0, 0.3)} />
    </Svg>
    <TexAt x={960} y={560} w={1200} size={96} start={L(scene, 1, 0.1)} tex={'405-36+1=\\color{#0cc281}{370}'} />
    <Lbl x={850} y={680} w={300} align="center" size={52} color={KEYCOL[1]} start={L(scene, 1, 0.35)}>pairs</Lbl>
    <Lbl x={1080} y={680} w={300} align="center" size={52} color={KEYCOL[2]} start={L(scene, 1, 0.55)}>triple</Lbl>
    <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);
void [NEVER];
