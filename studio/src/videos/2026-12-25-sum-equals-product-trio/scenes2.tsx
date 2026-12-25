import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, Chip, CHIME, col, Lbl, Mk, PA, PB, PC, Strip, Table, TexAt, TICK, win } from './parts';

const L = at;
const GREY = '#8a91a0';

// ============================================================ sol2-rule
export const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = ease(f, L(scene, 4, 0.3), 12);
  return (
    <>
      <Strip />
      {['p', 'q', 'r'].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: 150 + i * 150, top: 235, width: 110, height: 110, borderRadius: '50%', background: '#fff', border: `6px solid ${GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(scene, 0, 0.2 + 0.15 * i), 10) }}>
          <Tex tex={v} size={70} color={GREY} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 700, top: 220, width: 1100, height: 140, borderRadius: 28, border: `6px dashed ${fill > 0 ? C.green : C.muted}`, background: fill > 0 ? 'rgba(33,196,93,0.10)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(scene, 0, 0.5), 10) }}>
        {fill > 0 ? <div style={{ opacity: fill }}><Tex tex={'(p+q+r)^2\\ge3(pq+qr+rp)'} size={60} /></div> : <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>the rule</span>}
      </div>
      <TexAt x={960} y={380} w={1700} size={58} start={L(scene, 1, 0.2)} tex={'(p-q)^2+(q-r)^2+(r-p)^2\\ge0'} />
      <TexAt x={960} y={475} w={1700} size={58} start={L(scene, 2, 0.15)} tex={'2(p^2+q^2+r^2)-2(pq+qr+rp)\\ge0'} />
      <TexAt x={960} y={570} w={1700} size={58} start={L(scene, 2, 0.6)} tex={'p^2+q^2+r^2\\ge pq+qr+rp'} />
      <Lbl x={1560} y={586} w={300} size={44} color={C.muted} start={L(scene, 2, 0.6)}>(÷ 2)</Lbl>
      <TexAt x={960} y={665} w={1700} size={58} start={L(scene, 3, 0.2)} tex={'(p+q+r)^2\\ge(pq+qr+rp)+2(pq+qr+rp)'} />
      <Lbl x={960} y={755} w={1000} align="center" size={46} color={C.muted} start={L(scene, 3, 0.55)}>1 + 2 = 3 copies</Lbl>
    </>
  );
};

// ============================================================ sol2-use
export const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = L(scene, 5, 0), l6 = L(scene, 6, 0), l7 = L(scene, 7, 0);
  const keep = 1 - ease(f, l7, 8);
  const tag1 = ease(f, L(scene, 1, 0.5), 10);
  const fly = ease(f, l5 + 10, 20);
  return (
    <>
      <Strip />
      <div style={{ position: 'absolute', left: 70, top: 210, width: 900, height: 110, borderRadius: 28, border: `6px solid ${C.green}`, background: 'rgba(33,196,93,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={'(p+q+r)^2\\ge3(pq+qr+rp)'} size={56} />
      </div>
      <TexAt x={1430} y={205} w={800} size={52} start={L(scene, 0, 0.2)} tex={'T=x+y+z=xyz'} />
      <TexAt x={1430} y={275} w={800} size={52} start={L(scene, 0, 0.6)} tex={'P=xy+yz+zx'} />
      <div style={{ opacity: keep }}>
        <Lbl x={70} y={358} w={400} size={40} color={C.muted} start={L(scene, 1, 0.1)}>rule on x, y, z</Lbl>
        <TexAt x={1000} y={335} w={800} size={60} start={L(scene, 1, 0.3)} tex={'T^2\\ge3P'} />
        <Chip x={1400} y={352} color={C.violet} solid size={44} start={L(scene, 1, 0.5)}>1</Chip>
        <Lbl x={70} y={443} w={400} size={40} color={C.muted} start={L(scene, 2, 0.1)}>rule on xy, yz, zx</Lbl>
        <TexAt x={1100} y={420} w={1300} size={56} start={L(scene, 2, 0.3)} tex={'P^2\\ge3\\left(xy\\cdot yz+yz\\cdot zx+zx\\cdot xy\\right)'} />
        <TexAt x={520} y={510} w={700} size={56} start={L(scene, 3, 0.2)} tex={'xy\\cdot yz=y\\cdot xyz=y\\,T'} />
        <TexAt x={1400} y={510} w={800} size={56} start={L(scene, 4, 0.1)} tex={'yz\\cdot zx=z\\,T,\\quad zx\\cdot xy=x\\,T'} />
        <TexAt x={960} y={595} w={1500} size={56} start={L(scene, 4, 0.45)} tex={'\\text{sum}=(x+y+z)\\,T=T\\cdot T=T^2'} />
      </div>
      <div style={{ opacity: 1 - ease(f, l5, 8) }}>
        <TexAt x={960} y={685} w={1000} size={60} start={L(scene, 4, 0.8)} tex={'P^2\\ge3T^2'} />
        <Chip x={1330} y={698} color={C.amber} solid size={44} start={L(scene, 4, 0.85)}>2</Chip>
      </div>
      <div style={{ opacity: 1 - ease(f, l6, 8) }}>
        <TexAt x={960} y={685} w={1400} size={60} start={l5 + 6} tex={'P^2\\ge3T^2\\ge3\\cdot3P=9P'} />
      </div>
      {tag1 > 0 && l5 < 1e8 && (
        <div style={{ opacity: ease(f, l5 + 10, 8) * (1 - ease(f, l6, 8)) }}>
          <div style={{ position: 'absolute', left: 905 + (1 - fly) * 495, top: 770 + (1 - fly) * -415, background: C.violet, color: '#fff', border: `4px solid ${C.violet}`, borderRadius: 999, padding: '0 22px', fontSize: 44, fontWeight: 900 }}>1</div>
        </div>
      )}
      <TexAt x={760} y={675} w={600} size={72} color={C.primary} start={l6 + 6} tex={'P\\ge9'} />
      <Lbl x={1000} y={695} w={800} size={46} color={C.muted} start={L(scene, 6, 0.5)}>√3, √3, √3 reaches it</Lbl>
      <Card x={160} y={360} w={1600} start={l7 + 8} border={C.violet} size={48}>dividing leaves a plain number → <b style={{ color: C.violet }}>flips</b></Card>
      <Card x={160} y={500} w={1600} start={L(scene, 7, 0.5)} border={C.amber} size={48}>link a sum and a pair total → <b style={{ color: C.amber }}>this rule</b></Card>
    </>
  );
};

// ============================================================ traps
const Letter: React.FC<{ c: string }> = ({ c }) => <span style={{ color: C.violet, fontSize: 56, fontWeight: 900, width: 60 }}>{c}</span>;
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bad = (i: number) => ease(f, L(scene, i, 0.85), 10);
  const border = (i: number) => (bad(i) > 0.5 ? C.red : C.violet);
  const y0 = 215, dy = 125;
  const miniGrid = (
    <svg width={96} height={96} viewBox="0 0 96 96">
      {[0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => <rect key={`${i}${j}`} x={j * 32 + 2} y={i * 32 + 2} width={28} height={28} rx={5} fill={i === j ? '#555' : '#dfe3ee'} />))}
    </svg>
  );
  const cross = (i: number) => bad(i) > 0 && <Mk x={1640} y={y0 + i * dy + 20} ok={false} start={L(scene, i, 0.85)} size={64} />;
  return (
    <>
      <Strip />
      <Card x={140} y={y0} w={1640} h={108} start={L(scene, 0, 0.1)} border={border(0)} size={48}><Letter c="A" /><Tex tex={'(1,1,1):\\ 1+1+1=3\\quad\\text{sum }3\\ne\\text{product }1'} size={52} /></Card>
      {cross(0)}
      <Card x={140} y={y0 + dy} w={1640} h={108} start={L(scene, 1, 0.1)} border={border(1)} size={48}><Letter c="B" />{miniGrid}<Tex tex={'2+2+2=6'} size={52} /><span style={{ color: C.red, fontSize: 48, fontWeight: 900 }}>+ 3 forgotten</span></Card>
      {cross(1)}
      <Card x={140} y={y0 + 2 * dy} w={1640} h={108} start={L(scene, 2, 0.1)} border={border(2)} size={48}><Letter c="D" /><Tex tex={'(2,2,2):\\ 4+4+4=12\\quad\\text{sum }6\\ne\\text{product }8'} size={52} /></Card>
      {cross(2)}
      <Card x={140} y={y0 + 3 * dy} w={1640} h={108} start={L(scene, 3, 0.1)} border={border(3)} size={48}><Letter c="E" /><Tex tex={'(3\\sqrt3)^2=9\\cdot3=27=T^2,\\ \\text{not }P'} size={52} /></Card>
      {cross(3)}
      <Card x={140} y={y0 + 4 * dy} w={1640} h={108} start={L(scene, 4, 0.1)} border={C.green} size={48}>
        {[1, 2, 3].map((n) => <span key={n} style={{ width: 64, height: 64, borderRadius: '50%', border: `5px solid ${C.primary}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>{n}</span>)}
        <span>fits the rule</span><span style={{ color: C.green, fontSize: 56 }}>✓</span><Tex tex={'11>9'} size={52} />
      </Card>
    </>
  );
};

// ============================================================ variant-q
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={300} w={1600} start={L(scene, 0, 0.2)} border={C.violet} size={56}><Tex tex={'x,y,z>0\\ \\text{and}\\ 2(xy+yz+zx)=xyz'} size={68} /></Card>
    <Card x={160} y={500} w={1600} start={L(scene, 1, 0.2)} border={C.primary} size={56}><span>smallest</span><Tex tex={'x+y+z=\\,?'} size={68} /></Card>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={260} w={1150} start={0} border={C.violet} size={48}><Tex tex={'x,y,z>0\\ \\text{and}\\ 2(xy+yz+zx)=xyz'} size={48} /></Card>
    <Card x={60} y={420} w={1150} start={0} border={C.primary} size={48}><span>smallest</span><Tex tex={'x+y+z=\\,?'} size={60} /></Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const end5 = L(scene, 5, 1);
  const chip = ease(f, end5, 10);
  const colors: [string, string, string] = [PA, PB, PC];
  return (
    <>
      <Strip tex={'2(xy+yz+zx)=xyz'} w={900} />
      <div style={{ opacity: 1 - ease(f, l1, 8) }}>
        <TexAt x={960} y={215} w={1300} size={60} start={L(scene, 0, 0.15)} tex={'\\dfrac{2(xy+yz+zx)}{xyz}=1'} />
        <TexAt x={960} y={420} w={1700} size={56} start={L(scene, 0, 0.55)} tex={'\\dfrac{xy}{xyz}=\\dfrac1z,\\quad\\dfrac{yz}{xyz}=\\dfrac1x,\\quad\\dfrac{zx}{xyz}=\\dfrac1y'} />
      </div>
      <div style={{ opacity: 1 - ease(f, l2, 8) }}>
        <TexAt x={960} y={240} w={1300} size={64} start={l1 + 6} tex={'2\\left(\\dfrac1x+\\dfrac1y+\\dfrac1z\\right)=1'} />
        <TexAt x={960} y={470} w={1300} size={64} start={L(scene, 1, 0.55)} tex={'\\dfrac1x+\\dfrac1y+\\dfrac1z=\\dfrac12'} />
      </div>
      <div style={{ opacity: 1 - ease(f, l4, 8) }}>
        <Table letters={['x', 'y', 'z']} colors={colors} tx={60 - 345 * 0.5} ty={250 - 240 * 0.5} sc={0.5} headStart={l2} tileStart={() => l2} plain />
        <TexAt x={1250} y={215} w={1200} size={56} start={L(scene, 2, 0.2)} tex={'(x+y+z)\\left(\\dfrac1x+\\dfrac1y+\\dfrac1z\\right)\\ge9'} />
        <TexAt x={1250} y={420} w={1200} size={60} start={L(scene, 2, 0.6)} tex={'(x+y+z)\\cdot\\dfrac12\\ge9'} />
        <TexAt x={1250} y={620} w={1200} size={64} start={l3 + 6} tex={'x+y+z\\ge9\\cdot2=18'} />
      </div>
      <TexAt x={960} y={290} w={1500} size={64} start={L(scene, 4, 0.15)} end={l5} tex={'2(36+36+36)=2\\cdot108=216'} />
      <TexAt x={960} y={420} w={1500} size={64} start={L(scene, 4, 0.5)} end={l5} tex={'6\\cdot6\\cdot6=216'} />
      <div style={{ opacity: 1 - ease(f, l5, 6) }}><Mk x={1480} y={430} ok start={L(scene, 4, 0.8)} size={70} /></div>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 710, top: 520, width: 500, height: 190, borderRadius: 40, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${chip})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>18</div>
      )}
      <Sequence from={end5} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={960} y={610} start={end5} seed={11} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const boxes = ['sum = product', '÷ product', 'flips'];
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l2 - 6, 8) }}>
        {boxes.map((b, i) => (
          <Chip key={b} x={380 + i * 580} y={260} w={440} color={[C.violet, C.blue, C.primary][i]} solid size={48} start={L(scene, 0, 0.1 + 0.25 * i)} end={l1}>{b}</Chip>
        ))}
        <TexAt x={960} y={250} w={1700} size={70} start={l1 + 6} tex={`(a+b+c)\\left(${col(PA, '\\dfrac1a')}+${col(PB, '\\dfrac1b')}+${col(PC, '\\dfrac1c')}\\right)\\ge9`} />
        <Lbl x={1260} y={560} w={600} size={52} color={C.muted} start={l1 + 20}>a, b, c &gt; 0</Lbl>
        <Table tx={600 - 345 * 0.5} ty={470 - 240 * 0.5} sc={0.5} headStart={-100} tileStart={() => -100} pair={() => -100} diag={-100} plain />
      </div>
      <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

void [win, PB, PC];
