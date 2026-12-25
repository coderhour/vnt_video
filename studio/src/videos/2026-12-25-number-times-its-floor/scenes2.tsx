import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Axes2, Card, CHIME, Chip, DashedAt, GP, GraphF, GREEN, Lbl, NEVER, PURPLE, Svg, TexAt, TICK, Tri, win } from './parts';
import { Choices } from './scenes1';

const L = at;

// ============================================================ sol1-join
export const SolJoin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const end3 = t(3, 0.78); // on the spoken number; badge + chime wait for the line end
  return (
    <>
      <Svg>
        <Tri rowT={{ 3: 0, 1: t(1, 0.1), 2: t(1, 0.2), 4: t(1, 0.3), 10: t(1, 0.4) }} slide={{ k: 3, from: t(0, 0.1) }} splitAt={t(1, 0)} pulse={t(1, 0.65)} labelsAt={t(0, 0.6)} />
      </Svg>
      <Choices x={1330} y={110} w={560} hit={3} at={end3} size={48} />
      <Card x={1330} y={300} w={560} start={t(2, 0.2)} border={C.violet} size={38}>
        <Tex tex={'1,4,9,\\dots,100'} size={52} /><div>10 squares, counted twice</div>
      </Card>
      <Card x={1320} y={470} w={580} start={t(3, 0.1)} border={C.green}><div style={{ whiteSpace: 'nowrap' }}><Tex tex={f < end3 ? '46+55-10\\phantom{{}=91}' : '46+55-10=91'} size={48} /></div></Card>
      <Answer x={1610} y={700} value="91" start={t(3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ graph scenes
const floorLabels: { id: string; text: string; x: number; y: number; col: string; align: 'left' | 'right' }[] = [
  { id: 'r1', text: 'floor 1', x: 640, y: 662, col: GREEN, align: 'left' },
  { id: 'r2', text: 'floor 2', x: 930, y: 606, col: GREEN, align: 'left' },
  { id: 'r3', text: 'floor 3', x: 820, y: 327, col: GREEN, align: 'left' },
  { id: 'l1', text: 'floor −1', x: 270, y: 720, col: PURPLE, align: 'right' },
  { id: 'l2', text: 'floor −2', x: 360, y: 625, col: PURPLE, align: 'right' },
  { id: 'l3', text: 'floor −3', x: 300, y: 383, col: PURPLE, align: 'left' },
  { id: 'l4', text: 'floor −4', x: 290, y: 207, col: PURPLE, align: 'left' },
];
const DRAW = (f: number, s0: number, s1: number) => {
  const t: Record<string, number> = {};
  const ids = ['r1', 'r2', 'r3', 'l1', 'l2', 'l3', 'l4'];
  ids.forEach((id, i) => { t[id] = ease(f, s0 + ((s1 - s0) * i) / 7, 22); });
  return t;
};
const ALL = { r1: 1, r2: 1, r3: 1, l1: 1, l2: 1, l3: 1, l4: 1 };

export const SolGraph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const s2 = t(2, 0), s3 = t(3, 0), s4 = t(4, 0);
  const hi = f >= s4 ? [] : f >= s3 ? ['l3'] : f >= s2 ? ['r2'] : [];
  const tr = ease(f, t(3, 0.15), Math.round(scene.lines[3].frames * 0.6)) * 0.88; // stop short: the open end stays visible
  const trace = f >= s3 && f < s4 ? tr : 0;
  const a = GP(-3, 9), b = GP(-2, 6);
  return (
    <>
      <Svg>
        <DashedAt v={6} x0={-2.3} x1={3.3} o={ease(f, s4, 24)} />
        <Axes2 yl={[[4, ease(f, t(2, 0.5), 8)], [6, ease(f, t(2, 0.75), 8)], [9, ease(f, t(3, 0.3), 8)]]} />
        <GraphF t={DRAW(f, t(0, 0.1), t(0, 0.85))} hi={hi} dimOthers={hi.length > 0} zero={ease(f, t(0, 0.9), 10)} />
        {trace > 0 && <circle cx={a[0] + (b[0] - a[0]) * trace} cy={a[1] + (b[1] - a[1]) * trace} r={16} fill={C.amber} stroke="#fff" strokeWidth={4} />}
      </Svg>
      {floorLabels.map((l) => <Lbl key={l.id} x={l.x} y={l.y} w={200} align={l.align} size={44} color={l.col} start={t(0, 0.2 + 0.09 * 'r1r2r3l1l2l3l4'.indexOf(l.id) / 2)}>{l.text}</Lbl>)}
      <Lbl x={1000} y={480} w={260} size={44} color={C.red} start={s4 + 20}>6: missed</Lbl>
      <Lbl x={1280} y={250} w={620} size={56} color={C.ink} start={t(1, 0.1)}>
        <svg width={44} height={44} style={{ verticalAlign: 'middle', marginRight: 16 }}><circle cx={22} cy={22} r={14} fill={C.ink} /></svg>hit
      </Lbl>
      <Lbl x={1280} y={350} w={620} size={56} color={C.ink} start={t(1, 0.45)}>
        <svg width={44} height={44} style={{ verticalAlign: 'middle', marginRight: 16 }}><circle cx={22} cy={22} r={14} fill="#fff" stroke={C.ink} strokeWidth={6} /></svg>not reached
      </Lbl>
    </>
  );
};

export const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const bar = ease(f, t(2, 0.25), 36);
  const [, y4] = GP(0, 4), [, y6] = GP(0, 6), [, y9] = GP(0, 9);
  const x0 = GP(0, 0)[0];
  return (
    <>
      <Svg>
        <DashedAt v={6} x0={-2.3} x1={3.3} o={1} />
        <DashedAt v={2} x0={-1.3} x1={2.3} o={ease(f, t(3, 0.1), 24)} />
        <DashedAt v={12} x0={-3.3} x1={4.3} o={ease(f, t(3, 0.3), 24)} />
        <Axes2 yl={[[4, 1], [6, 1], [9, 1], [2, ease(f, t(3, 0.1), 8)], [12, ease(f, t(3, 0.3), 8)]]} />
        <GraphF t={ALL} zero={1} />
        <circle cx={GP(3, 6)[0]} cy={GP(3, 6)[1]} r={26} fill="none" stroke={GREEN} strokeWidth={5} opacity={win(f, t(0, 0.1), t(1, 0))} />
        <circle cx={GP(-2, 6)[0]} cy={GP(-2, 6)[1]} r={26} fill="none" stroke={PURPLE} strokeWidth={5} opacity={win(f, t(1, 0.1), t(2, 0))} />
        <line x1={x0 + 22} y1={y4} x2={x0 + 22} y2={y4 + (y6 - y4) * bar} stroke={GREEN} strokeWidth={14} strokeLinecap="round" opacity={bar > 0 ? 1 : 0} />
        <line x1={x0 - 22} y1={y9} x2={x0 - 22} y2={y9 + (y6 - y9) * bar} stroke={PURPLE} strokeWidth={14} strokeLinecap="round" opacity={bar > 0 ? 1 : 0} />
        {bar > 0.95 && <><circle cx={x0 + 22} cy={y6} r={11} fill="#fff" stroke={GREEN} strokeWidth={6} /><circle cx={x0 - 22} cy={y6} r={11} fill="#fff" stroke={PURPLE} strokeWidth={6} /></>}
      </Svg>
      <Lbl x={1000} y={480} w={260} size={44} color={C.red} start={0}>6: missed</Lbl>
      <Lbl x={656} y={y4 - 28} w={220} size={46} color={GREEN} start={t(2, 0.55)}>4 = 2²</Lbl>
      <Lbl x={656} y={y9 - 28} w={220} size={46} color={PURPLE} start={t(2, 0.7)}>9 = 3²</Lbl>
      <Lbl x={900} y={GP(0, 2)[1] - 70} w={300} size={44} color={C.red} start={t(3, 0.3)}>2 = 1×2</Lbl>
      <Lbl x={660} y={GP(0, 12)[1] - 70} w={300} size={44} color={C.red} start={t(3, 0.5)}>12 = 3×4</Lbl>
      <Card x={1240} y={170} w={640} start={t(0, 0.1)} border={GREEN}><div style={{ fontSize: 40, color: GREEN }}>right piece</div><Tex tex={'3\\times2=6'} size={60} /></Card>
      <Card x={1240} y={360} w={640} start={t(1, 0.1)} border={PURPLE}><div style={{ fontSize: 40, color: PURPLE }}>left piece</div><Tex tex={'(-2)\\times(-3)=6'} size={56} /></Card>
      <Chip x={1240} y={540} color={C.red} solid size={60} start={t(1, 0.6)}>same!</Chip>
      <Chip x={1240} y={670} color={C.red} size={54} start={t(3, 0.7)}>missed: <Tex tex={'n(n+1)'} size={54} /></Chip>
    </>
  );
};

// ============================================================ sol2-count
const GAPS = [1, 2, 3, 4];
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const lst = win(f, t(0, 0.1), t(3, 0));
  const gapT: Record<number, number> = {};
  GAPS.forEach((k, i) => { gapT[k] = t(0, 0.2 + 0.18 * i); });
  gapT[10] = t(1, 0.1);
  const items = ['1\\times2=2', '2\\times3=6', '3\\times4=12', '\\vdots', '9\\times10=90'];
  return (
    <>
      <Svg>
        <Tri rowT={{ 1: 0, 2: 0, 3: 0, 4: 0, 10: 0 }} gapT={gapT} labelsAt={0} />
      </Svg>
      <div style={{ position: 'absolute', inset: 0, opacity: lst }}>
        {items.map((s, i) => <TexAt key={i} x={1580} y={[120, 205, 290, 350, 450][i]} w={500} size={52} start={t(0, 0.2 + 0.16 * i)} tex={s} />)}
      </div>
      <TexAt x={1610} y={545} w={560} size={52} start={t(1, 0.1)} tex={'10\\times11=110>100'} />
      <Chip x={1320} y={625} color={C.red} solid size={56} start={t(1, 0.6)}>9 gaps</Chip>
      <Card x={1320} y={715} w={560} start={t(2, 0.1)} border={C.green}><Tex tex={'100-9=91'} size={56} /> ✓</Card>
      <Card x={1320} y={150} w={560} start={t(3, 0.3)} border={C.violet} size={46}><b>When to pick it?</b><div>Almost everything works: count what doesn’t.</div></Card>
    </>
  );
};

// ============================================================ traps
const Trap: React.FC<{ x: number; y: number; w?: number; start: number; letter: string; value: string; tex: string; tag?: string; tagAt?: number; muted?: boolean }> = ({ x, y, w = 1100, start, letter, value, tex, tag, tagAt = start + 10, muted }) => (
  <Card x={x} y={y} w={w} start={start} border={muted ? C.amber : C.red}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      {letter && <span style={{ color: C.red, fontWeight: 900, fontSize: 56 }}>{letter} {value}</span>}
      <Tex tex={tex} size={52} />
    </div>
    {tag && <Chip x={w - 290} y={24} color={C.red} size={40} start={tagAt}>{tag}</Chip>}
  </Card>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const strike = ease(f, t(3, 0.5), 10);
  const list = ['2', '6', '12', '20', '30', '42', '56', '72'];
  return (
    <>
      <Trap x={40} y={150} start={t(0, 0.1)} letter="A" value="46" tex={'1+2+\\dots+9+1'} tag="x > 0 only" tagAt={t(0, 0.5)} />
      <Trap x={40} y={330} start={t(1, 0.1)} letter="B" value="55" tex={'1+2+\\dots+10'} tag="x < 0 only" tagAt={t(1, 0.45)} />
      <Trap x={40} y={510} start={t(2, 0.1)} letter="C" value="90" tex={'100-10'} />
      <Card x={40} y={660} w={1100} start={t(3, 0.1)} border={C.red}>
        <div style={{ position: 'relative', display: 'inline-block' }}><Tex tex={'10\\times11=110'} size={52} /><svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}><line x1={0} y1="55%" x2={`${100 * strike}%`} y2="55%" stroke={C.red} strokeWidth={7} /></svg></div>
        <span style={{ color: C.red, fontSize: 44, marginLeft: 24 }}>past 100</span>
      </Card>
      <Trap x={1170} y={150} w={720} start={t(4, 0.1)} letter="E" value="92" tex={'100-8'} />
      <div style={{ position: 'absolute', left: 1170, top: 320, width: 730, display: 'flex', flexWrap: 'wrap', gap: 8, opacity: ease(f, t(4, 0.4), 10) }}>
        {list.map((s) => <div key={s} style={{ background: 'rgba(239,67,67,0.12)', border: `4px solid ${C.red}`, borderRadius: 16, width: 72, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.red }}>{s}</div>)}
        <div style={{ border: `4px dashed ${C.red}`, borderRadius: 16, width: 72, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.red, opacity: 0.7 }}>90</div>
      </div>
      <Lbl x={1170} y={410} w={720} size={44} color={C.red} start={t(4, 0.6)}>forgot the last gap, 90</Lbl>
      <Trap x={1170} y={520} w={720} start={t(5, 0.1)} letter="" value="" tex={'46+55=101>100?!'} muted />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ y?: number; size?: number; start?: number }> = ({ y = 140, size = 56, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10), textAlign: 'center' }}>
      <Tex tex={'x\\lfloor x\\rfloor=N'} size={size + 8} />, N from 1 to <Mark on={start + 16}><b>200</b></Mark>. How many N?
    </div>
  );
};
export const Variant: SceneComponent = () => <VCard y={300} size={64} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={110} />
    <Countdown scene={scene} seconds={5} x={960} y={540} tick={TICK} />
  </>
);
export const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const strike = ease(f, t(2, 0.3), 10);
  const end = t(3, 0.65); // on the spoken number; badge + chime wait for the line end
  return (
    <>
      <VCard y={110} size={52} />
      <TexAt x={760} y={300} w={1000} size={64} start={t(0, 0.2)} tex={'1\\times2,\\ 2\\times3,\\ 3\\times4,\\ \\dots'} />
      <TexAt x={760} y={420} w={1000} size={64} start={t(1, 0.3)} tex={'13\\times14=182\\le200\\ \\checkmark'} />
      <div style={{ position: 'absolute', left: 260, top: 540, opacity: ease(f, t(2, 0.1), 10) }}>
        <div style={{ position: 'relative', display: 'inline-block' }}><Tex tex={'14\\times15=210>200'} size={64} /><svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}><line x1={0} y1="55%" x2={`${100 * strike}%`} y2="55%" stroke={C.red} strokeWidth={8} /></svg></div>
      </div>
      <Chip x={1000} y={546} color={C.red} solid size={56} start={t(2, 0.6)}>13 gaps</Chip>
      <TexAt x={760} y={680} w={1000} size={72} start={t(3, 0.2)} tex={f < end ? '200-13\\phantom{{}=187}' : '200-13=187'} />
      <Answer x={1640} y={640} value="187" start={t(3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const pulse = 1 + 0.5 * Math.max(0, Math.sin(((f - t(1, 0.2)) / 18) * Math.PI)) * (f > t(1, 0.2) && f < t(1, 0.2) + 54 ? 1 : 0);
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g transform="translate(-30,90) scale(0.74)">
          <Axes2 showX={false} />
          <GraphF t={ALL} zero={1} w={8 * pulse * 0 + 9} />
          <g opacity={win(f, t(1, 0.2), t(2, 0))} stroke={PURPLE} strokeWidth={8 + 10 * (pulse - 1)} fill="none" strokeLinecap="round">
            <line x1={GP(-4, 16)[0]} y1={GP(-4, 16)[1]} x2={GP(-3, 12)[0]} y2={GP(-3, 12)[1]} />
            <line x1={GP(-3, 9)[0]} y1={GP(-3, 9)[1]} x2={GP(-2, 6)[0]} y2={GP(-2, 6)[1]} />
            <line x1={GP(-2, 4)[0]} y1={GP(-2, 4)[1]} x2={GP(-1, 2)[0]} y2={GP(-1, 2)[1]} />
          </g>
        </g>
      </svg>
      <Card x={920} y={160} w={940} start={t(0, 0.2)} border={GREEN} size={52}><b>1.</b> Fix <Tex tex={'\\lfloor x\\rfloor=n'} size={56} /></Card>
      <Card x={920} y={330} w={940} start={t(0, 0.55)} border={GREEN} size={52}><b>2.</b> <Tex tex={'n\\le x<n+1'} size={56} /> → which <b>N</b>?</Card>
      <Chip x={920} y={540} color={PURPLE} solid size={60} start={t(1, 0.2)}>x &lt; 0 too!</Chip>
      <SignOff start={t(2, 0.1)} text="You have got this!" />
    </>
  );
};
void NEVER;
