import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as atS, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Candy, Card, Chime, Chip, Kid, KIDC, L, Lbl, Mk, NAMES, PURPLE, SBRow, Svg, TICK, TexRow, tG, tR, win } from './parts';

// ============================================================ traps
const Trap: React.FC<{ y: number; letter: string; tex: string; note: string; start: number }> = ({ y, letter, tex, note, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1090, height: 150, boxSizing: 'border-box', background: 'rgba(239,67,67,0.08)', border: `5px solid ${C.red}`, borderRadius: 24, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px' }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: C.red, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <Tex tex={tex} size={50} />
      <div style={{ fontSize: 32, fontWeight: 800, color: C.red, lineHeight: 1.15, flex: 1 }}>{note}</div>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const RX = 1270;
  const xo = ease(f, a(6, 0.25), 8);
  return (
    <>
      <Trap y={100} letter="A" tex={'\\dfrac{3}{13}'} note="only Ben's chance" start={a(0, 0.08)} />
      <Trap y={270} letter="B" tex={'\\dfrac{101}{143} = \\dfrac{202}{286}'} note="chance at least one kid is empty" start={a(1, 0.08)} />
      <Trap y={440} letter="C" tex={'\\dfrac{10}{13} = 1 - \\dfrac{3}{13}'} note="Ben gets SOME candy" start={a(4, 0.08)} />
      <Trap y={610} letter="E" tex={'\\dfrac{12}{11} = 4 \\times \\dfrac{3}{11}'} note="3/11 is not each kid's chance" start={a(5, 0.08)} />
      {/* A */}
      <Lbl x={RX} y={110} start={a(0, 0.45)} end={a(1, 0)} size={44} color={PURPLE}>× 4 kids</Lbl>
      <TexRow x={RX} y={180} tex={`4 \\times \\dfrac{3}{13} = ${tG('\\dfrac{12}{13}')}`} size={56} start={a(0, 0.6)} end={a(1, 0)} />
      {/* B */}
      <TexRow x={RX} y={120} tex={'202 = 144 + 54 + 4'} size={52} start={a(1, 0.4)} end={a(3, 0)} />
      <TexRow x={RX} y={200} tex={'\\phantom{202} = 286 - 84'} size={52} start={a(1, 0.75)} end={a(3, 0)} />
      <Chip x={RX} y={320} start={a(2, 0.2)} end={a(3, 0)} color={PURPLE} solid size={40}>most ways: someone gets 0</Chip>
      <Lbl x={RX} y={395} start={a(2, 0.5)} end={a(3, 0)} size={38} color={C.muted}>the surprise from the start</Lbl>
      <Svg>
        {[1290, 1450, 1610, 1770].map((x, i) => <Kid key={i} cx={x} ty={110} i={i} n={[4, 0, 6, 0][i]} sc={0.6} dash={[4, 0, 6, 0][i] === 0} op={ease(f, a(3, 0.1), 10) * (1 - ease(f, a(4, 0), 8))} />)}
      </Svg>
      <Lbl x={RX} y={300} start={a(3, 0.35)} end={a(4, 0)} size={44} color={C.red}>B counts this way: once</Lbl>
      <Lbl x={RX} y={365} start={a(3, 0.65)} end={a(4, 0)} size={44} color={C.green}>expected count: twice</Lbl>
      {/* C */}
      <TexRow x={RX} y={450} tex={'286 - 66 = 220'} size={52} start={a(4, 0.35)} end={a(5, 0)} />
      <TexRow x={RX} y={530} tex={'\\dfrac{220}{286} = \\dfrac{10}{13}'} size={52} start={a(4, 0.65)} end={a(5, 0)} />
      {/* E */}
      <TexRow x={RX} y={620} tex={'\\dfrac{3}{11}'} size={68} color={C.red} start={a(5, 0.4)} />
      <Mk x={RX + 130} y={640} ok={false} start={a(6, 0.15)} size={64} />
      <TexRow x={RX + 220} y={620} tex={`${tG('\\dfrac{3}{13}')}`} size={68} start={a(6, 0.4)} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={RX - 10} y1={700} x2={RX + 110} y2={640} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={xo} />
      </svg>
    </>
  );
};

// ============================================================ variant
const VKX = [1290, 1520, 1750];
export const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} size={size} start={start}>
    Now: 8 identical candies, 3 kids (Ben, Kai, Leo), every way equally likely. What is the expected number of kids who get no candies?
  </Card>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, L(scene, 0, 0.3), 14);
  return (
    <>
      <VCard x={90} y={125} w={1040} size={50} start={L(scene, 0, 0.05)} />
      <Svg>
        {VKX.map((x, i) => <Kid key={i} cx={x} ty={160} i={i} n={0} sc={1} op={o} />)}
        {range(8).map((k) => { const p = ease(f, L(scene, 0, 0.55) + k * 3, 10); return p > 0 ? <Candy key={k} cx={190 + 100 * k} cy={640} r={38 * p} /> : null; })}
      </Svg>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={110} w={1180} size={44} start={-999} />
    <Svg>{range(8).map((k) => <Candy key={k} cx={190 + 100 * k} cy={560} r={36} />)}</Svg>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const KX = [200, 460, 720];
  const ben = f >= a(1, 0);
  const splits = range(9);
  return (
    <>
      <Svg>
        {KX.map((x, i) => <Kid key={i} cx={x} ty={110} i={i} n={0} sc={0.9} dash={i === 0 && ben} hi={i === 0 && ben} op={i === 0 || !ben ? 1 : 1} />)}
      </Svg>
      <SBRow x0={110} y={470} sp={78} items="***|***|**" start={a(0, 0.05)} stag={3} />
      <TexRow x={110} y={530} tex={'\\binom{10}{2} = 45'} size={72} start={a(0, 0.55)} />
      {splits.map((k) => (
        <Chip key={k} x={1000 + (k % 3) * 290} y={130 + Math.floor(k / 3) * 100} start={a(1, 0.2 + k * 0.05)} color={KIDC[1]} size={52}>{`${k}+${8 - k}`}</Chip>
      ))}
      <Lbl x={1000} y={90} start={a(1, 0.1)} size={36} color={C.muted}>Kai + Leo split the 8</Lbl>
      <TexRow x={1000} y={430} tex={'9 \\text{ ways}'} size={64} start={a(1, 0.8)} />
      <TexRow x={1000} y={520} tex={'\\dfrac{9}{45} = \\dfrac{1}{5}'} size={68} start={a(2, 0.25)} />
      <TexRow x={110} y={690} tex={`3 \\times \\dfrac{1}{5} = ${tG('\\dfrac{3}{5}')}`} size={72} start={a(3, 0.3)} />
      <Chime at={scene.lines[3].from + scene.lines[3].frames - 14} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const KX = [360, 760, 1160, 1560];
  return (
    <>
      <TexRow x={960} y={130} w={1700} tex={'\\text{expected count} = \\text{sum of the chances}'} size={72} start={a(0, 0.1)} />
      <Svg>
        {KX.map((x, i) => <Kid key={i} cx={x} ty={190} i={i} n={0} sc={0.8} tray={false} op={ease(f, a(0, 0.3 + i * 0.1), 10)} />)}
      </Svg>
      {KX.map((x, i) => <TexRow key={i} x={x} y={425} w={260} tex={'\\dfrac{3}{13}'} size={56} color={KIDC[i]} start={a(0, 0.5 + i * 0.08)} />)}
      <Chip x={620} y={600} start={a(1, 0.1)} color={C.primary} size={44}>same chance for every kid</Chip>
      <TexRow x={960} y={680} w={1500} tex={`4 \\times \\dfrac{3}{13} = ${tG('\\dfrac{12}{13}')}`} size={60} start={a(1, 0.5)} />
      <SignOff start={atS(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
void [Mk, NAMES, SBRow, tR, Chime, win];
