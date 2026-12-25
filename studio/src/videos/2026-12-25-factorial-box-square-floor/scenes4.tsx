import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { BoxRow, Card, Chip, CHIME, Lbl, Mk, PUR, QCard, TexAt, TICK } from './parts';

const L = at;

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = L(scene, 0, 0.55);
  const sp = ease(f, sw, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 190, width: 1920, display: 'flex', justifyContent: 'center', transform: `scale(${1 + 0.1 * Math.sin(Math.PI * sp)})` }}>
        <Tex tex={f < sw ? 'x^2 = y! + 2024' : 'x^2 = y! + 3'} size={120} color={f < sw ? C.ink : PUR} />
      </div>
      <QCard x={160} y={460} w={1600} size={50} c="3" def={false} marks={[NEVER_, NEVER_, L(scene, 1, 0.2)]} />
    </>
  );
};
const NEVER_ = 1e9;

// ============================================================ try2
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={200} w={1000} size={44} c="3" def={false} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const DIG = [0, 1, 4, 9, 6, 5, 6, 9, 4, 1];
const GOOD = new Set(DIG);
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={520} y={150} size={80} start={l(0, 0.1)} end={l(1)} tex={'y! + 3'} w={600} />
      <Chip x={520} y={290} center color={C.amber} size={52} start={l(0, 0.35)} end={l(1)}>÷ 3 leaves 0</Chip>
      <Card x={920} y={150} w={880} start={l(0, 0.5)} end={l(1)} border={C.green}>squares leave 0 or 1</Card>
      <Chip x={1360} y={300} center color={C.amber} size={52} start={l(0, 0.75)} end={l(1)}>0 is allowed: no help</Chip>
      <TexAt x={960} y={170} size={80} start={l(1, 0.1)} end={l(2)} tex={'5! = 1 \\times \\textcolor{#7b61ff}{\\mathbf{2}} \\times 3 \\times 4 \\times \\textcolor{#7b61ff}{\\mathbf{5}}'} w={1500} />
      <TexAt x={960} y={330} size={88} start={l(1, 0.65)} end={l(2)} tex={'2 \\times 5 = 10'} w={800} />
      {/* last digits */}
      <TexAt x={960} y={120} size={72} start={l(2, 0.0)} end={l(3)} tex={'\\ldots 0 + 3 = \\ldots 3'} />
      <Lbl x={160} y={225} size={44} color={C.muted} w={700} start={l(2, 0.15)} end={l(3)}>0² to 9²</Lbl>
      {Array.from({ length: 10 }, (_, i) => (
        <Lbl key={i} x={240 + i * 150} y={285} size={56} w={140} align="center" start={l(2, 0.2 + 0.02 * i)} end={l(3)}>{i * i}</Lbl>
      ))}
      <Lbl x={160} y={385} size={44} color={C.muted} w={700} start={l(2, 0.4)} end={l(3)}>last digits that squares can end in</Lbl>
      {Array.from({ length: 10 }, (_, d) => {
        const ok = GOOD.has(d);
        const three = d === 3;
        const o = ease(f, l(2, 0.45 + 0.02 * d), 8) * (1 - ease(f, l(3), 8));
        return (
          <div key={d} style={{ position: 'absolute', left: 240 + d * 150 + 20, top: 440, width: 100, height: 100, boxSizing: 'border-box', opacity: o, borderRadius: 20, border: `6px ${ok ? 'solid' : 'dashed'} ${three && f >= l(2, 0.7) ? C.red : ok ? C.green : C.line}`, background: ok ? 'rgba(33,196,93,0.12)' : three && f >= l(2, 0.7) ? 'rgba(239,67,67,0.12)' : '#fff', color: ok ? C.ink : three && f >= l(2, 0.7) ? C.red : C.muted, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
        );
      })}
      <Lbl x={960} y={555} size={52} color={C.red} w={900} align="center" start={l(2, 0.7)} end={l(3)}>no square ends in 3</Lbl>
      <BoxRow x={380} y={650} s={100} gap={22} labels={[1, 2, 3, 4, 5, 6, 7, '…']} start={l(2, 0.5)} step={2} end={l(3)} crosses={{ 4: l(2, 0.72), 5: l(2, 0.75), 6: l(2, 0.78), 7: l(2, 0.81) }} />
      {/* totals */}
      {[[1, 4], [2, 5], [6, 9], [24, 27]].map(([a, b], i) => (
        <TexAt key={i} x={620} y={150 + i * 130} size={84} start={l(3, 0.1 + 0.2 * i)} w={700} tex={`${a} + 3 = ${b}`} />
      ))}
      {[true, false, true, false].map((ok, i) => <Mk key={i} x={960} y={162 + i * 130} ok={ok} start={l(4, 0.1 + 0.1 * i)} size={64} />)}
      <TexAt x={1330} y={150} size={72} start={l(4, 0.15)} w={500} tex={'4 = 2^2'} />
      <TexAt x={1330} y={410} size={72} start={l(4, 0.3)} w={500} tex={'9 = 3^2'} />
      <TexAt x={700} y={680} size={72} start={l(4, 0.5)} w={1100} tex={'(x,y) = (2,1) \\text{ and } (3,3)'} />
      <Answer x={1560} y={700} value="2" start={l(4, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={680} y={170} size={110} start={0} end={l(0, 0.45)} tex={'y!'} w={300} />
      <TexAt x={680} y={170} size={110} color={C.green} start={l(0, 0.5)} tex={'0'} w={300} />
      <TexAt x={780} y={170} size={110} start={0} tex={'+\\ \\text{number}'} w={700} align="left" />
      <Chip x={680} y={340} center color={C.green} size={56} start={l(0, 0.6)}>y! leaves 0</Chip>
      <BoxRow x={150} y={520} s={100} gap={22} labels={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} start={l(1, 0.05)} step={3} crosses={{ 4: l(1, 0.35), 5: l(1, 0.4), 6: l(1, 0.45), 7: l(1, 0.5), 8: l(1, 0.55), 9: l(1, 0.6) }} />
      <Lbl x={1400} y={525} size={80} color={C.muted} w={120} start={l(1, 0.6)}>…</Lbl>
      <svg style={{ position: 'absolute', left: 60, top: 470, opacity: ease(useCurrentFrame(), l(1, 0.7), 10) }} width={620} height={460} viewBox="0 0 620 460">
        <ellipse cx={300} cy={100} rx={262} ry={90} fill="none" stroke={PUR} strokeWidth={10} />
        <path d="M340 190 Q460 330 560 410" stroke={PUR} strokeWidth={12} fill="none" strokeLinecap="round" />
      </svg>
      <Chip x={960} y={740} center color={PUR} solid size={52} start={l(1, 0.8)}>check the few small ones</Chip>
      <SignOff start={l(2, 0.1)} text="Happy solving!" />
    </>
  );
};
