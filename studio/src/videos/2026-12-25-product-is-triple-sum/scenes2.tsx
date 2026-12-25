import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Banner, Bars, BoundPill, Card, CaseTable, Chime, ChoiceRow, Chip, CX, CY, CZ, Lbl, Mk, NEVER, Shelf, Svg, Tabs, TexAt, TICK, col, win, type Found, type Row } from './parts';

const TOP = 134;
const Top: React.FC<{ vals?: number[]; start: number[]; active: (f: number) => number; count?: (number | null)[]; cstart?: number[]; pill?: number; k?: number; ban?: number }> = ({ vals = [1, 2, 3], start, active, count, cstart, pill = 0, k = 9, ban = 3 }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: TOP - 8 }}><Banner x={0} y={0} size={48} k={ban} /></div>
    <Tabs vals={vals} x={645} y={TOP} start={start} active={active} count={count} cstart={cstart} />
    <BoundPill start={pill} k={k} x={1500} y={TOP} />
  </>
);

const T1: [number, number, number][] = [[1, 4, 15], [1, 5, 9], [1, 6, 7]];

// ============================================================ sol2-one
export const Sol2One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const box = ease(f, l(2, 0.15), 12) * (1 - ease(f, l(3, 0), 10));
  const cell = (k: number) => ease(f, l(2, 0.15 + k * 0.1), 10);
  const pairs = [['1\\times12', '(4,\\ 15)'], ['2\\times6', '(5,\\ 9)'], ['3\\times4', '(6,\\ 7)']];
  const found: (Found & { slot: number })[] = T1.map((t, i) => ({ t, s: l(5, 0.55 + i * 0.12), slot: i }));
  const gx = 1180, gy = 300, cw = 250, ch = 120;
  return (
    <>
      <Top start={[0, 0, 0]} active={() => 0} pill={0} />
      <Chip x={120} y={225} color={C.violet} size={42} start={l(0, 0.4)}>factor pairs</Chip>
      <TexAt x={140} y={310} size={52} start={l(1, 0.0)} tex="yz=3+3y+3z" />
      <TexAt x={140} y={410} size={52} start={l(1, 0.55)} tex="yz-3y-3z=3" />
      <TexAt x={140} y={510} size={52} start={l(2, 0.1)} tex="yz-3y-3z+9=12" />
      <TexAt x={140} y={620} size={56} start={l(2, 0.75)} box={C.green} tex="(y-3)(z-3)=12" />
      {box > 0.01 && (
        <div style={{ opacity: box }}>
          <Lbl x={gx + cw} y={gy - 80} w={cw} align="center" size={56} color={CZ} start={l(2, 0.15)}>z</Lbl>
          <Lbl x={gx + 2 * cw} y={gy - 80} w={cw} align="center" size={56} color={C.ink} start={l(2, 0.15)}>−3</Lbl>
          <Lbl x={gx + 60} y={gy + 36} w={cw} align="center" size={56} color={CY} start={l(2, 0.15)}>y</Lbl>
          <Lbl x={gx + 60} y={gy + ch + 36} w={cw} align="center" size={56} color={C.ink} start={l(2, 0.15)}>−3</Lbl>
          {[['yz', 0, 0], ['-3y', 1, 0], ['-3z', 0, 1], ['+9', 1, 1]].map(([t, cx, cy], k) => (
            <div key={k} style={{ position: 'absolute', left: gx + 150 + (cx as number) * cw, top: gy + (cy as number) * ch, width: cw - 10, height: ch - 10, opacity: cell(k), borderRadius: 18, border: `5px solid ${k === 3 ? C.green : C.line}`, background: k === 3 ? 'rgba(33,196,93,0.16)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tex tex={col(t as string)} size={60} />
            </div>
          ))}
        </div>
      )}
      <Lbl x={1000} y={235} w={850} size={38} color={C.muted} start={l(3, 0.05)}>(y − 3) × (z − 3)</Lbl>
      {pairs.map(([a, b], i) => (
        <div key={i}>
          <TexAt x={1000} y={300 + i * 100} size={56} start={l(3, 0.2 + i * 0.25)} plain tex={a} />
          <TexAt x={1330} y={300 + i * 100} size={56} start={l(5, 0.05 + i * 0.2)} plain tex={`\\to ${b}`} />
          <TexAt x={1330} y={300 + i * 100} size={56} start={l(5, 0.05 + i * 0.2)} end={l(5, 0.06 + i * 0.2)} plain tex="" />
        </div>
      ))}
      <TexAt x={1000} y={690} size={44} start={l(4, 0.1)} end={l(5, 0)} tex="y\ge1\Rightarrow y-3\ge-2" />
      <Lbl x={1000} y={620} w={420} size={36} color={C.muted} start={l(5, 0.05)}>add 3 back to each</Lbl>
      <TexAt x={1000} y={600} size={52} start={l(4, 0.2)} end={l(5, 0)} plain tex="(-2)\times(-2)=4<12" />
      <Mk x={1700} y={610} ok={false} start={l(4, 0.55)} end={l(5, 0)} />
      <Shelf items={found} />
    </>
  );
};

// ============================================================ sol2-rest
export const Sol2Rest: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const x3 = l(3, 0);
  const active = (f: number) => (f >= x3 ? 2 : 1);
  const found: (Found & { slot: number })[] = [
    ...T1.map((t, i) => ({ t, s: 0, slot: i })),
    { t: [2, 2, 12] as [number, number, number], s: l(2, 0.5), slot: 3 }, { t: [2, 3, 5] as [number, number, number], s: l(2, 0.85), slot: 4 }, { t: [3, 3, 3] as [number, number, number], s: l(4, 0.4), slot: 5 },
  ];
  return (
    <>
      <Top start={[0, 0, 0]} active={active} pill={0} count={[3, 2, 1]} cstart={[0, l(2, 0.9), l(5, 0.5)]} />
      <TexAt x={140} y={235} size={50} start={0} end={x3} tex="2yz=6+3y+3z" />
      <TexAt x={140} y={318} size={50} start={l(0, 0.1)} end={x3} tex="2yz-3y-3z=6" />
      <TexAt x={140} y={401} size={50} start={l(0, 0.3)} end={x3} tex="4yz-6y-6z=12" />
      <TexAt x={140} y={484} size={50} start={l(0, 0.52)} end={x3} tex="4yz-6y-6z+9=21" />
      <TexAt x={140} y={580} size={56} start={l(0, 0.74)} end={x3} box={C.green} tex="(2y-3)(2z-3)=21" />
      <Lbl x={760} y={411} w={260} size={44} color={C.violet} start={l(0, 0.3)} end={x3}>× 2</Lbl>
      <Lbl x={860} y={494} w={260} size={44} color={C.violet} start={l(0, 0.52)} end={x3}>+ 9</Lbl>
      <Lbl x={1000} y={570} w={800} size={34} color={C.muted} start={l(2, 0.05)} end={x3}>add 3, divide by 2: 2y − 3 = 1 → 2y = 4 → y = 2</Lbl>
      <TexAt x={1000} y={250} size={50} start={l(1, 0.05)} end={x3} plain tex="y\ge2\Rightarrow 2y-3\ge1" />
      <TexAt x={1000} y={360} size={56} start={l(1, 0.45)} end={x3} plain tex="1\times21" />
      <TexAt x={1000} y={460} size={56} start={l(1, 0.7)} end={x3} plain tex="3\times7" />
      <TexAt x={1330} y={360} size={52} start={l(2, 0.1)} end={x3} tex="\to y=2,\ z=12" />
      <TexAt x={1330} y={460} size={52} start={l(2, 0.55)} end={x3} tex="\to y=3,\ z=5" />
      <TexAt x={140} y={250} size={50} start={x3 + 4} tex="3yz=9+3y+3z" />
      <TexAt x={140} y={345} size={50} start={l(3, 0.28)} tex="yz=3+y+z" />
      <TexAt x={140} y={440} size={50} start={l(3, 0.5)} tex="yz-y-z=3" />
      <TexAt x={140} y={535} size={50} start={l(3, 0.68)} tex="yz-y-z+1=4" />
      <TexAt x={140} y={640} size={56} start={l(3, 0.85)} box={C.green} tex="(y-1)(z-1)=4" />
      <TexAt x={1000} y={280} size={56} start={l(4, 0.05)} end={l(5, 0)} tex="2\times2\to(3,3)" />
      <Mk x={1560} y={284} ok start={l(4, 0.3)} end={l(5, 0)} />
      <TexAt x={1000} y={380} size={56} start={l(4, 0.5)} end={l(5, 0)} tex="1\times4\to(2,5)" />
      <TexAt x={1000} y={470} size={56} start={l(4, 0.75)} end={l(5, 0)} color={C.muted} tex="(3,2,5)" />
      <Chip x={1330} y={470} color={C.red} solid size={38} start={l(4, 0.8)} end={l(5, 0)}>order ✗</Chip>
      <TexAt x={1000} y={300} size={72} start={l(5, 0.15)} plain tex="3+2+1=6" />
      <Card x={1000} y={430} w={800} start={l(5, 0.6)} border={C.violet} size={42}>Short list → try each y.<br />Long list → factor.</Card>
      <Shelf items={found} />
    </>
  );
};

// ============================================================ traps
const Tile: React.FC<{ v: number; x: number; y: number; c?: string; s?: number }> = ({ v, x, y, c = C.ink, s = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, borderRadius: 20, background: '#fff', border: `5px solid ${c}`, color: c, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>{v}</div>
);
const Trip: React.FC<{ t: [number, number, number]; x: number; y: number; start: number; end?: number; c?: string; tag?: string; w?: boolean }> = ({ t, x, y, start, end, c = C.ink, tag, w = true }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', gap: 14, alignItems: 'center' }}>
      {t.map((v, i) => <div key={i} style={{ width: 90, height: 90, borderRadius: 20, background: '#fff', border: `5px solid ${c}`, color: c, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>)}
      {tag && w && <span style={{ background: c, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 38, fontWeight: 900, marginLeft: 10 }}>{tag}</span>}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const hi = f < l(1, 0) ? 3 : f < l(2, 0) ? 4 : f < l(3, 0) ? 0 : 1;
  // D: tiles 3,2,5 slide into 2,3,5
  const sl = ease(f, l(0, 0.55), 24);
  const six: [number, number, number][] = [[1, 4, 15], [1, 5, 9], [1, 6, 7], [2, 2, 12], [2, 3, 5], [3, 3, 3]];
  const dim = (i: number) => (f >= l(2, 0) && f < l(3, 0) && (i === 3 || i === 5) ? 0.3 : 1);
  return (
    <>
      <ChoiceRow x={120} y={135} size={44} ok={0} hi={hi} />
      {/* D */}
      <TexAt x={640} y={270} size={52} start={0} end={l(1, 0)} tex="1\times4\to(3,2,5)" />
      <Chip x={1130} y={274} color={C.red} solid size={38} start={l(0, 0.3)} end={l(1, 0)}>order ✗</Chip>
      <div style={{ opacity: win(f, 0, l(1, 0)) }}>
        <Tile v={3} x={640 + 125 * (1 - 0) * 0 + 210 * 0 + 0 + (sl * 110)} y={400} c={C.red} />
        <Tile v={2} x={640 + 110 - sl * 110 + 0} y={400} c={C.red} />
        <Tile v={5} x={640 + 220} y={400} c={C.red} />
      </div>
      <Lbl x={640} y={520} w={700} size={44} color={C.green} start={l(0, 0.7)} end={l(1, 0)}>same tiles, new order = (2, 3, 5)</Lbl>
      <TexAt x={640} y={620} size={64} start={l(0, 0.8)} end={l(1, 0)} plain tex="6+1\text{ copy}=7" />
      {/* E */}
      <Trip t={[3, 2, 5]} x={560} y={260} start={l(1, 0.1)} end={l(2, 0)} c={C.red} tag="✗" />
      <TexAt x={1060} y={275} size={56} start={l(1, 0.25)} end={l(2, 0)} color={C.red} plain tex="3>2" />
      <Trip t={[3, 5, 2]} x={560} y={400} start={l(1, 0.45)} end={l(2, 0)} c={C.red} tag="✗" />
      <TexAt x={1060} y={415} size={56} start={l(1, 0.6)} end={l(2, 0)} color={C.red} plain tex="5>2" />
      <TexAt x={640} y={570} size={64} start={l(1, 0.8)} end={l(2, 0)} plain tex="6+2\text{ copies}=8" />
      {/* A */}
      <div style={{ opacity: win(f, l(2, 0), l(3, 0)) }}>
        {six.map((t, i) => <div key={i} style={{ position: 'absolute', left: 200 + (i % 3) * 330, top: 270 + Math.floor(i / 3) * 110, width: 300, textAlign: 'center', background: '#fff', border: `4px solid ${dim(i) < 1 ? C.muted : CX}`, borderRadius: 18, fontSize: 42, fontWeight: 900, opacity: dim(i) }}>({t.join(', ')})</div>)}
      </div>
      <TexAt x={640} y={520} size={64} start={l(2, 0.45)} end={l(3, 0)} plain tex="6-2=4" />
      <Chip x={1060} y={522} color={C.green} size={44} start={l(2, 0.7)} end={l(3, 0)}>ties are OK (=)</Chip>
      {/* B */}
      <TexAt x={640} y={300} size={72} start={l(3, 0.1)} plain tex="3+2=5" />
      <Trip t={[3, 3, 3]} x={640} y={450} start={l(3, 0.5)} c={C.green} tag="missed!" />
    </>
  );
};

// ============================================================ variant-q / try2
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Banner x={960} y={250} size={110} k={2} center ineq kPulse={L(scene, 0, 0.55)} />
    <Lbl x={960} y={640} w={1000} align="center" size={72} color={C.violet} start={L(scene, 1, 0.5)}>How many triples?</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Banner x={120} y={200} size={80} k={2} ineq />
    <Lbl x={120} y={520} w={900} size={52} color={C.violet} start={10}>start by finding the limit</Lbl>
    <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const x2 = l(4, 0);
  const rows1: Row[] = [
    { y: 3, z: '8/1=8', st: 'ok', s: l(2, 0.2) }, { y: 4, z: '10/2=5', st: 'ok', s: l(2, 0.65) },
    { y: 5, z: '12/3=4', st: 'order', s: l(3, 0.1) }, { y: 6, z: '14/4', st: 'whole', s: l(3, 0.55) },
  ];
  const rows2: Row[] = [{ y: 2, z: '8/2=4', st: 'ok', s: l(5, 0.1) }, { y: 3, z: '10/4', st: 'whole', s: l(5, 0.6) }];
  const found: (Found & { slot: number })[] = [
    { t: [1, 3, 8], s: l(2, 0.45), slot: 0 }, { t: [1, 4, 5], s: l(2, 0.9), slot: 1 }, { t: [2, 2, 4], s: l(5, 0.4), slot: 3 },
  ];
  const end = l(6, 0.9);
  const p = ease(f, end, 12);
  return (
    <>
      <Top vals={[1, 2]} k={6} ban={2} start={[l(0, 0.7), l(0, 0.85)]} active={(ff) => (ff >= x2 ? 1 : 0)} pill={l(0, 0.5)} count={[2, 1]} cstart={[l(3, 0.9), l(5, 0.9)]} />
      <TexAt x={140} y={260} size={52} start={l(0, 0.1)} end={l(1, 0)} tex="2(x+y+z)\le6z" />
      <TexAt x={140} y={370} size={56} start={l(0, 0.45)} end={l(1, 0)} box={C.green} tex="xy\le6" />
      <TexAt x={140} y={500} size={52} start={l(0, 0.7)} end={l(1, 0)} plain tex="3\times3=9>6" />
      <Mk x={700} y={506} ok={false} start={l(0, 0.85)} end={l(1, 0)} />
      <TexAt x={140} y={240} size={50} start={l(1, 0.05)} end={x2} tex="yz=2+2y+2z" />
      <TexAt x={140} y={350} size={50} start={l(1, 0.3)} end={x2} tex="(y-2)z=2+2y" />
      <TexAt x={140} y={470} size={56} start={l(1, 0.5)} end={x2} box={C.green} tex="z=\dfrac{2+2y}{y-2}" />
      <TexAt x={140} y={640} size={50} start={l(1, 0.75)} end={x2} tex="y>2,\ y\le6:\ y=3,4,5,6" />
      <CaseTable rows={rows1} start={l(2, 0)} end={x2} />
      <TexAt x={140} y={250} size={50} start={x2 + 6} tex="2y\le6\Rightarrow y=2,3" />
      <TexAt x={140} y={350} size={50} start={l(4, 0.5)} tex="2yz=4+2y+2z" />
      <TexAt x={140} y={450} size={50} start={l(4, 0.7)} tex="(2y-2)z=4+2y" />
      <TexAt x={140} y={560} size={56} start={l(4, 0.88)} box={C.green} tex="z=\dfrac{4+2y}{2y-2}" />
      <CaseTable rows={rows2} start={l(5, 0)} />
      <Shelf items={found} />
      <TexAt x={960} y={650} center size={0} start={NEVER} tex="" />
      <div style={{ position: 'absolute', left: 1500, top: 700, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, background: C.green, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>2 + 1 = 3</div>
      <Chime at={l(6, 1)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const f = useCurrentFrame();
  const stretch = (ff: number) => ease(ff, l(0, 0.35), 24);
  const found: (Found & { slot: number })[] = [
    ...T1.map((t, i) => ({ t, s: l(1, 0.1 + i * 0.1), slot: i })),
    { t: [2, 2, 12] as [number, number, number], s: l(1, 0.4), slot: 3 }, { t: [2, 3, 5] as [number, number, number], s: l(1, 0.5), slot: 4 }, { t: [3, 3, 3] as [number, number, number], s: l(1, 0.6), slot: 5 },
  ];
  const glow = ease(f, l(1, 0.7), 10);
  return (
    <>
      <Top start={[l(1, 0), l(1, 0.1), l(1, 0.2)]} active={() => -1} pill={l(0, 0.8)} />
      <Svg><Bars show={0} stretch={stretch} /></Svg>
      <TexAt x={960} y={330} size={64} start={l(0, 0.8)} end={l(1, 0)} box={C.green} tex="xy\le9" />
      <TexAt x={960} y={330} size={72} start={l(1, 0.7)} tex="x\le y\le z" box={glow > 0.5 ? C.violet : undefined} />
      <Shelf items={found} />
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </>
  );
};
