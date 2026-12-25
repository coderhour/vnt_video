import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Box, CHIME, Choices5, Chip, col, DIV, fac, Lbl, Mk, NEVER, PINK, QCard, Tc, TICK, win } from './parts';

const L = at;
const G = C.green;
const R = C.red;

// ============================================================ sol1-cases
const CASES: { lab: string; n: string; f: [number, number][]; d: string; ok: boolean }[] = [
  { lab: 'no extras', n: '24', f: [[2, 3], [3, 1]], d: '4\\times2=8', ok: true },
  { lab: 'one extra 2', n: '48', f: [[2, 4], [3, 1]], d: '5\\times2=10', ok: true },
  { lab: 'two extra 2s', n: '96', f: [[2, 5], [3, 1]], d: '6\\times2=12', ok: true },
  { lab: 'one extra 3', n: '72', f: [[2, 3], [3, 2]], d: '4\\times3=12', ok: true },
  { lab: 'three extra 2s', n: '192', f: [[2, 6], [3, 1]], d: '7\\times2=14', ok: false },
  { lab: 'two extra 3s', n: '216', f: [[2, 3], [3, 3]], d: '4\\times4=16', ok: false },
  { lab: 'a 2 and a 3', n: '144', f: [[2, 4], [3, 2]], d: '5\\times3=15', ok: false },
];
const caseT = (scene: Parameters<SceneComponent>[0]['scene'], i: number) => (i === 0 ? L(scene, 2, 0.45) : i < 4 ? L(scene, 3, 0.05 + (i - 1) * 0.3) : L(scene, 4, 0.05 + (i - 4) * 0.2));

export const Sol1Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = ease(f, L(scene, 1, 0.1), 18);
  const leave = ease(f, L(scene, 2, 0.1), 14);
  return (
    <>
      <Lbl x={100} y={122} w={900} size={48} color={C.violet} start={L(scene, 0, 0.6)}>p ≥ 5: 24 × (extras)</Lbl>
      <Chip x={1020} y={120} color={R} size={40} start={L(scene, 4, 0.6)}>more extras → even more divisors</Chip>
      {/* L0, L1 */}
      <Tc cx={700} y={230} w={900} size={72} start={L(scene, 0, 0.1)} end={L(scene, 2, 0.1)} tex={`24=${fac([[2, 3], [3, 1]])}`} />
      <Tc cx={700} y={340} w={900} size={72} start={L(scene, 0, 0.55)} end={L(scene, 2, 0.1)} tex={`4\\times2=8${DIV}`} />
      <div style={{ position: 'absolute', left: 1180 + (1 - snap) * 500 - leave * 500, top: 235, opacity: ease(f, L(scene, 1, 0.0), 10) * (1 - leave), background: PINK, color: '#fff', borderRadius: 22, padding: '10px 30px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>new prime</div>
      <Tc cx={1420} y={340} w={700} size={72} start={L(scene, 1, 0.45)} end={L(scene, 2, 0.1)} tex={'8\\times2=16'} />
      <div style={{ opacity: 1 - leave }}><Mk x={1700} y={350} ok={false} start={L(scene, 1, 0.65)} size={64} /></div>
      <Lbl x={1100} y={450} w={700} size={52} color={R} start={L(scene, 1, 0.7)} end={L(scene, 2, 0.1)}>at least 16 divisors</Lbl>
      {/* table */}
      {CASES.map((c, i) => {
        const t = caseT(scene, i);
        const y = 195 + i * 85;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 90, top: y - 4, width: 1740, height: 74, borderRadius: 18, background: '#fff', border: `3px solid ${C.line}`, opacity: win(f, t) }} />
            <Lbl x={110} y={y + 6} w={430} size={44} start={t}>{c.lab}</Lbl>
            <Tc cx={850} y={y + 2} w={600} size={50} start={t + 2} tex={`${c.n}=${fac(c.f)}`} />
            <Tc cx={1340} y={y + 2} w={400} size={50} start={t + 5} tex={c.d} />
            <Mk x={1580} y={y + 4} ok={c.ok} start={t + 9} size={58} />
            <Lbl x={1650} y={y + 12} w={200} size={36} color={c.ok ? G : R} start={t + 9}>{c.ok ? '≤ 12' : '> 12'}</Lbl>
          </div>
        );
      })}
    </>
  );
};

// ============================================================ sol1-finish
export const Sol1Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [
    { n: '24', sq: '1', ok: false, note: ['1 is not prime'] },
    { n: '48', sq: '25', ok: true, p: '5' },
    { n: '96', sq: '73', ok: false, note: ['not a square:', '8² = 64, 9² = 81'] },
    { n: '72', sq: '49', ok: true, p: '7' },
  ];
  const xs = [360, 760, 1160, 1560];
  const grey = (i: number) => (!cols[i].ok ? 1 - 0.65 * ease(f, L(scene, 1, 0.15 + (i === 0 ? 0 : 0.3)), 12) : 1);
  const sl = (t: number) => 1 - ease(f, t, 16);
  return (
    <>
      {cols.map((c, i) => (
        <div key={i} style={{ opacity: grey(i) }}>
          <Tc cx={xs[i]} y={130} w={300} size={80} start={L(scene, 0, 0.05 + i * 0.1)} tex={c.n} />
          <Tc cx={xs[i]} y={235} w={300} size={56} color={C.muted} start={L(scene, 0, 0.3 + i * 0.1)} tex={'-23'} />
          <Tc cx={xs[i]} y={330} w={400} size={80} start={L(scene, 0, 0.6 + i * 0.1)} tex={`p^2=${c.sq}`} color={C.violet} />
        </div>
      ))}
      <Lbl x={xs[0]} y={450} w={400} align="center" size={42} color={R} start={L(scene, 1, 0.2)}>1 is not prime</Lbl>
      <Lbl x={xs[2]} y={450} w={440} align="center" size={42} color={R} start={L(scene, 1, 0.5)}>not a square:</Lbl>
      <Lbl x={xs[2]} y={500} w={440} align="center" size={42} color={R} start={L(scene, 1, 0.5)}>8² = 64, 9² = 81</Lbl>
      <Tc cx={xs[1]} y={450} w={300} size={80} color={G} start={L(scene, 1, 0.45)} tex={'p=5'} />
      <Tc cx={xs[3]} y={450} w={300} size={80} color={G} start={L(scene, 1, 0.75)} tex={'p=7'} />
      {/* L2, L3 */}
      <Box cx={560 + sl(L(scene, 2, 0.0)) * -400} y={620} w={120} h={90} size={64} start={L(scene, 2, 0.0)} color={C.violet}>2</Box>
      <Box cx={700 + sl(L(scene, 2, 0.1)) * -400} y={620} w={120} h={90} size={64} start={L(scene, 2, 0.1)} color={C.violet}>3</Box>
      <Lbl x={630} y={720} w={500} align="center" size={38} color={C.muted} start={L(scene, 2, 0.35)} end={L(scene, 3, 0.05)}>tested first</Lbl>
      <Tc cx={1280} y={615} w={1000} size={84} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.1)} tex={'2+3+5+7=\\,?'} />
      <Tc cx={1280} y={615} w={1000} size={84} start={L(scene, 3, 0.1)} color={G} tex={'2+3+5+7=17'} />
      <Choices5 x={160} y={770} size={50} w={1700} show={() => L(scene, 3, 0.1)} green={3} gAt={L(scene, 3, 0.7)} />
      <Sequence from={L(scene, 3, 0.95)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ sol2-partners
export const Sol2Partners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const D48 = [1, 2, 3, 4, 6, 8, 12, 16, 24, 48];
  const X48 = (i: number) => 160 + i * 170;
  const out0 = L(scene, 1, 0.0);
  const DIVS = [1, 2, 3, 4, 6, 8, 12, 24];
  const cx = (i: number) => 250 + i * 200;
  return (
    <>
      <div style={{ opacity: 1 - ease(f, out0, 10) }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
          {[0, 1, 2, 3, 4].map((i) => {
            const a = X48(i), b = X48(9 - i), peak = 0.14 * (b - a);
            const p = ease(f, L(scene, 0, 0.3 + i * 0.12), 16);
            return <path key={i} d={`M ${a} 392 Q ${(a + b) / 2} ${392 - 2 * peak} ${b} 392`} fill="none" stroke={[C.violet, C.blue, C.primary, C.amber, PINK][i]} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />;
          })}
        </svg>
        {D48.map((d, i) => <Lbl key={d} x={X48(i)} y={405} w={160} align="center" size={56} start={L(scene, 0, 0.1 + i * 0.02)}>{d}</Lbl>)}
        <Chip x={560} y={510} color={C.violet} size={52} solid start={L(scene, 0, 0.6)}>partners multiply to 48</Chip>
      </div>
      <Lbl x={960} y={130} w={1400} align="center" size={50} color={C.violet} start={L(scene, 1, 0.1)}>N = p² + 23, and p ≥ 5</Lbl>
      {DIVS.map((d, i) => <Box key={d} cx={cx(i)} y={230} start={L(scene, 1, 0.2 + i * 0.05)} color={C.violet}>{d}</Box>)}
      <Lbl x={cx(0) - 100} y={325} w={1700} size={0} start={NEVER}>{''}</Lbl>
      <Chip x={620} y={330} color={C.violet} size={40} start={L(scene, 1, 0.6)}>8 divisors of 24</Chip>
      {DIVS.map((d, i) => <Box key={d} cx={cx(i)} y={485} start={L(scene, 2, 0.2 + i * 0.05)} color={i === 7 ? G : C.blue} size={46} fill={i === 7 ? 'rgba(33,196,93,0.12)' : '#fff'}>{`N/${d}`}</Box>)}
      <Lbl x={cx(7)} y={580} w={240} align="center" size={40} color={G} start={L(scene, 2, 0.7)}>smallest</Lbl>
      {/* divider (L3) */}
      <div style={{ position: 'absolute', left: 100, top: 410, width: 1720, borderTop: `5px dashed ${C.muted}`, opacity: win(f, L(scene, 3, 0.4)) }} />
      <Lbl x={110} y={365} w={400} size={38} color={C.violet} start={L(scene, 3, 0.45)}>up to 24</Lbl>
      <Lbl x={110} y={418} w={400} size={38} color={C.blue} start={L(scene, 3, 0.45)}>bigger than 24</Lbl>
      <Tc cx={960} y={640} w={1000} size={64} start={L(scene, 3, 0.1)} end={L(scene, 4, 0.0)} tex={'N>24\\times24'} />
      <Tc cx={960} y={725} w={1000} size={64} start={L(scene, 3, 0.4)} end={L(scene, 4, 0.0)} tex={'N/24>24'} />
      <Tc cx={800} y={650} w={900} size={72} start={L(scene, 4, 0.1)} tex={`8+8=16${DIV}`} />
      <Mk x={1280} y={660} ok={false} start={L(scene, 4, 0.5)} size={64} />
      <Lbl x={500} y={750} w={900} size={52} color={R} start={L(scene, 4, 0.55)}>at least 16 divisors</Lbl>
    </>
  );
};

// ============================================================ sol2-check
const CHK: { p: string; n: string; f: [number, number][]; d: string }[] = [
  { p: '11', n: '144', f: [[2, 4], [3, 2]], d: '5\\times3=15' },
  { p: '13', n: '192', f: [[2, 6], [3, 1]], d: '7\\times2=14' },
  { p: '17', n: '312', f: [[2, 3], [3, 1], [13, 1]], d: '4\\times2\\times2=16' },
  { p: '19', n: '384', f: [[2, 7], [3, 1]], d: '8\\times2=16' },
  { p: '23', n: '552', f: [[2, 3], [3, 1], [23, 1]], d: '4\\times2\\times2=16' },
];
export const Sol2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out0 = L(scene, 1, 0.0);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, out0, 10) }}>
        <Tc cx={960} y={140} w={1200} size={80} start={L(scene, 0, 0.1)} tex={'24\\times24=576'} />
        <div style={{ position: 'absolute', left: 955, top: 300, width: 10, height: 240, background: C.violet, borderRadius: 5, opacity: win(f, L(scene, 0, 0.3)) }} />
        <Lbl x={960} y={550} w={300} align="center" size={56} color={C.violet} start={L(scene, 0, 0.3)}>576</Lbl>
        <Tc cx={560} y={380} w={700} size={56} start={L(scene, 0, 0.55)} tex={'23^2+23=552'} />
        <Lbl x={560} y={460} w={600} align="center" size={44} color={G} start={L(scene, 0, 0.6)}>23: the last prime to test</Lbl>
        <Tc cx={1400} y={380} w={700} size={56} start={L(scene, 0, 0.8)} tex={'29^2+23=864'} />
        <Mk x={1650} y={390} ok={false} start={L(scene, 0, 0.9)} size={56} />
        <Lbl x={1400} y={460} w={600} align="center" size={44} color={R} start={L(scene, 0, 0.85)}>the next prime: too big</Lbl>
      </div>
      {CHK.map((r, i) => {
        const t = L(scene, 1, 0.0 + i * 0.18);
        const y = 150 + i * 98;
        return (
          <div key={r.p}>
            <div style={{ position: 'absolute', left: 90, top: y - 6, width: 1740, height: 80, borderRadius: 18, background: '#fff', border: `3px solid ${C.line}`, opacity: win(f, t) * (1 - ease(f, L(scene, 2, 0), 10)) }} />
            <div style={{ opacity: 1 - ease(f, L(scene, 2, 0), 10) }}>
              <Lbl x={200} y={y + 4} w={200} align="center" size={56} start={t}>{r.p}</Lbl>
              <Tc cx={800} y={y + 2} w={900} size={52} start={t + 4} tex={`${r.p}^2+23=${r.n}=${fac(r.f)}`} />
              <Tc cx={1450} y={y + 2} w={500} size={52} start={t + 12} tex={r.d} />
              <Mk x={1730} y={y + 6} ok={false} start={t + 20} size={58} />
            </div>
          </div>
        );
      })}
      {[2, 3, 5, 7].map((p, i) => (
        <div key={p}>
          <Box cx={360 + i * 220} y={170} w={150} h={100} size={64} start={L(scene, 2, 0.05 + i * 0.08)} color={G} fill="rgba(33,196,93,0.12)">{p}</Box>
          <Mk x={360 + i * 220 - 28} y={285} ok start={L(scene, 2, 0.1 + i * 0.08)} size={56} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1130, top: 140, width: 10, height: 190, background: R, borderRadius: 5, opacity: win(f, L(scene, 2, 0.15)) }} />
      <Lbl x={1160} y={190} w={400} size={52} color={R} start={L(scene, 2, 0.2)}>stop here</Lbl>
      <Chip x={160} y={470} color={C.violet} size={50} start={L(scene, 2, 0.45)}>Prime factors: name every case</Chip>
      <Chip x={160} y={580} color={C.blue} size={50} start={L(scene, 2, 0.75)}>Partners: a safe place to stop</Chip>
    </>
  );
};

// ============================================================ traps
const dimOf = (f: number, scene: Parameters<SceneComponent>[0]['scene'], i: number) => {
  const on = ease(f, L(scene, i, 0), 10);
  const cur = [0, 1, 2, 3].filter((j) => f >= L(scene, j, 0)).pop() ?? 0;
  return on * (cur === i ? 1 : 0.4);
};
const TCard: React.FC<{ i: number; scene: Parameters<SceneComponent>[0]['scene']; x: number; y: number; title: string; children: React.ReactNode }> = ({ i, scene, x, y, title, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 348, boxSizing: 'border-box', background: '#fff', border: `5px solid ${R}`, borderRadius: 28, padding: '14px 32px', opacity: dimOf(f, scene, i), transform: `translateY(${(1 - ease(f, L(scene, i, 0), 12)) * 20}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: R, marginBottom: 2 }}>{title}</div>
      {children}
    </div>
  );
};
const TL: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; i: number; t: number; children: React.ReactNode }> = ({ scene, i, t, children }) => {
  const o = win(useCurrentFrame(), L(scene, i, t));
  return <div style={{ opacity: o, margin: '6px 0', fontSize: 46, fontWeight: 800 }}>{children}</div>;
};
export const Traps: SceneComponent = ({ scene }) => (
  <>
    <TCard i={0} scene={scene} x={50} y={115} title="Choice A: 10">
      <TL scene={scene} i={0} t={0.25}><Tex tex={'2+3+5=10'} size={54} /></TL>
      <TL scene={scene} i={0} t={0.5}><Tex tex={`72=${fac([[2, 3], [3, 2]])},\\ 12${DIV}`} size={50} /></TL>
      <TL scene={scene} i={0} t={0.75}><span style={{ color: C.violet }}>12 is allowed</span></TL>
    </TCard>
    <TCard i={1} scene={scene} x={1010} y={115} title="Choice B: 12">
      <TL scene={scene} i={1} t={0.2}><Tex tex={'5+7=12'} size={54} /></TL>
      <div style={{ display: 'flex', gap: 24, marginTop: 14 }}>
        {[2, 3, 5, 7].map((p) => <TChip key={p} scene={scene} i={1} p={p} miss={p < 5} />)}
      </div>
    </TCard>
    <TCard i={2} scene={scene} x={50} y={470} title="Choice C: 15">
      <TL scene={scene} i={2} t={0.2}><Tex tex={'3+5+7=15'} size={54} /></TL>
      <div style={{ display: 'flex', gap: 24, marginTop: 14 }}>
        {[2, 3, 5, 7].map((p) => <TChip key={p} scene={scene} i={2} p={p} miss={p === 2} />)}
      </div>
      <TL scene={scene} i={2} t={0.5}><span style={{ color: R }}>2 is the even prime</span></TL>
    </TCard>
    <TCard i={3} scene={scene} x={1010} y={470} title="Choice E: 28">
      <TL scene={scene} i={3} t={0.15}><Tex tex={'2+3+5+7+11=28'} size={52} /></TL>
      <TL scene={scene} i={3} t={0.4}><Tex tex={`144=${fac([[2, 4], [3, 2]])}`} size={50} /></TL>
      <TL scene={scene} i={3} t={0.6}><Tex tex={`5\\times3=15${DIV}`} size={50} /> <span style={{ color: R }}>✗</span></TL>
    </TCard>
  </>
);
const TChip: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; i: number; p: number; miss: boolean }> = ({ scene, i, p, miss }) => {
  const o = win(useCurrentFrame(), L(scene, i, 0.45));
  return <div style={{ opacity: o, width: 110, height: 80, boxSizing: 'border-box', border: `5px ${miss ? 'dashed' : 'solid'} ${miss ? R : C.violet}`, borderRadius: 22, fontSize: 50, fontWeight: 900, color: miss ? R : C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>;
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = ease(f, L(scene, 0, 0.55), 18);
  return (
    <>
      <div style={{ position: 'absolute', left: 560, top: 150, width: 800, textAlign: 'center', fontSize: 120, fontWeight: 900, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
        <Tex tex={'p^2+'} size={120} />
        <div style={{ position: 'relative', width: 190, height: 140, transform: `scaleY(${Math.abs(Math.cos(fl * Math.PI))})` }}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', color: fl < 0.5 ? C.ink : C.violet }}>{fl < 0.5 ? '23' : '71'}</div>
        </div>
      </div>
      <QCard x={150} y={420} w={1620} size={54} k={71} m1={L(scene, 1, 0.45)} m2={L(scene, 1, 0.6)} m3={L(scene, 1, 0.8)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1200} size={46} k={71} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = (i: number) => 1 - ease(f, L(scene, 3, i), 10);
  const chips = [24, 48, 72, 96];
  const ok = (n: number) => (n === 24 || n === 48 ? 1 - 0.65 * ease(f, L(scene, 3, 0.15), 12) : 1);
  return (
    <>
      <Tc cx={560} y={130} w={1000} size={56} start={L(scene, 0, 0.1)} tex={`4+71=75=${fac([[3, 1], [5, 2]])}`} />
      <Tc cx={1300} y={130} w={500} size={56} start={L(scene, 0, 0.25)} tex={'2\\times3=6'} />
      <Mk x={1560} y={135} ok start={L(scene, 0, 0.35)} size={56} />
      <Tc cx={560} y={215} w={1000} size={56} start={L(scene, 0, 0.5)} tex={`9+71=80=${fac([[2, 4], [5, 1]])}`} />
      <Tc cx={1300} y={215} w={500} size={56} start={L(scene, 0, 0.65)} tex={'5\\times2=10'} />
      <Mk x={1560} y={220} ok start={L(scene, 0, 0.75)} size={56} />
      <Tc cx={560} y={320} w={1000} size={58} start={L(scene, 1, 0.1)} tex={`p^2+71=(p^2-1)+${col(C.violet, '72')}`} />
      <Tc cx={1450} y={320} w={500} size={58} start={L(scene, 1, 0.5)} tex={`72=${col(C.violet, '24')}\\times3`} />
      {chips.map((n, i) => <Box key={n} cx={250 + i * 330} y={440} w={170} start={L(scene, 2, 0.1 + i * 0.12)} color={C.violet} dim={ok(n)}>{n}</Box>)}
      <Lbl x={415} y={540} w={500} align="center" size={42} color={C.muted} start={L(scene, 3, 0.2)}>less than 71</Lbl>
      <Tc cx={250 + 2 * 330 - 30} y={545} w={300} size={52} start={L(scene, 3, 0.45)} tex={'72-71=1'} />
      <Tc cx={250 + 3 * 330 + 40} y={545} w={300} size={52} start={L(scene, 3, 0.7)} tex={'96-71=25'} />
            <Lbl x={250 + 2 * 330} y={630} w={400} align="center" size={42} color={R} start={L(scene, 4, 0.05)}>1 is not prime</Lbl>
      <div style={{ opacity: out(0) * 0 }} />
      <Tc cx={250 + 3 * 330} y={625} w={400} size={64} color={G} start={L(scene, 4, 0.2)} tex={'p=5'} />
      <Tc cx={960} y={730} w={1000} size={80} start={L(scene, 4, 0.45)} end={L(scene, 4, 0.78)} tex={'2+3+5=\\,?'} />
      <Tc cx={960} y={730} w={1000} size={80} color={G} start={L(scene, 4, 0.78)} tex={'2+3+5=10'} />
      <Sequence from={L(scene, 4, 0.85)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
const arr = (n: number) => {
  const rows: [string, string, string][] = [['5^2', '24', '+1'], ['7^2', '48', '+1'], ['11^2', '120', '+1']];
  const cell = (s: string, i: number) => (i < n ? s : `\\phantom{${s}}`);
  return `\\begin{array}{rcrl}${rows.map((r, i) => `${cell(r[0], i)}&${i < n ? '=' : '\\phantom{=}'}&${cell(r[1], i)}&${i < n ? col(C.violet, r[2]) : '\\phantom{+1}'}`).join('\\\\')}\\end{array}`;
};
export const Recap: SceneComponent = ({ scene }) => {
  const P = ['2', '3', '5', '7', '11', '…'];
  return (
    <>
      {[1, 2, 3].map((n) => <Tc key={n} cx={960} y={120} w={1000} size={80} start={L(scene, 0, 0.05 + (n - 1) * 0.3)} end={n < 3 ? L(scene, 0, 0.05 + n * 0.3) : undefined} tex={arr(n)} />)}
      {P.map((p, i) => <Box key={p} cx={330 + i * 250} y={620} w={160} h={100} size={64} start={L(scene, 1, 0.1 + i * 0.07)} color={i < 2 ? C.blue : G}>{p}</Box>)}
      <Chip x={295} y={520} color={C.blue} size={44} start={L(scene, 1, 0.35)}>test by hand</Chip>
      <Chip x={890} y={520} color={G} size={44} start={L(scene, 1, 0.55)}>p² = multiple of 24, plus 1</Chip>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
void [Choices5, QCard, NEVER, Lbl];
