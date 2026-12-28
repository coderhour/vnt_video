import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Axes2, Card, CHIME, Chip, DashedAt, GP, GraphF, GREEN, Lbl, NEVER, PIECES, PURPLE, Svg, TexAt, TICK, Tri, W, win } from './parts';
import { Choices } from './scenes1';

const L = at;

// ============================================================ sol1-join
export const SolJoin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const end3 = W(scene, 3, 'ninety-one'); // on the spoken number; badge + chime wait for the line end
  return (
    <>
      <Svg>
        <Tri rowT={{ 3: 0, 1: t(1, 0.1), 2: t(1, 0.2), 4: t(1, 0.3), 10: t(1, 0.4) }} slide={{ k: 3, from: W(scene, 0, 'floor') }} splitAt={t(1, 0)} pulse={t(1, 0.65)} labelsAt={t(0, 0.6)} />
      </Svg>
      <Choices x={1330} y={110} w={550} hit={3} at={W(scene, 3, 'd')} size={48} />
      <Card x={1330} y={300} w={540} start={W(scene, 2, 'squares')} border={C.violet} size={48}>
        <Tex tex={'1,4,9,\\dots,100'} size={52} /><div>10 squares,<br />counted twice</div>
      </Card>
      <Card x={1330} y={550} w={540} start={t(3, 0.02)} border={C.green}><div style={{ whiteSpace: 'nowrap' }}><Tex tex={f < W(scene, 3, 'ten') ? '46+55\\phantom{{}-10=91}' : f < end3 ? '46+55-10\\phantom{{}=91}' : '46+55-10=91'} size={48} /></div></Card>
      <Answer x={1200} y={715} value="91" start={t(3, 1)} chime={CHIME} />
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
  const tr = ease(f, W(scene, 3, 'nine'), Math.round(scene.lines[3].frames * 0.32)) * 0.78; // stop short: the open end stays visible
  const trace = f >= s3 && f < s4 ? tr : 0;
  const a = GP(-3, 9), b = GP(-2, 6);
  return (
    <>
      <Svg>
        <DashedAt v={6} x0={-2.3} x1={3.3} o={ease(f, s4, 24)} />
        <Axes2 yl={[[4, ease(f, t(2, 0.5), 8)], [6, ease(f, W(scene, 2, 'six'), 8)], [9, ease(f, W(scene, 3, 'nine'), 8)]]} />
        <GraphF t={DRAW(f, t(0, 0.1), t(0, 0.85))} hi={hi} dimOthers={hi.length > 0} zero={ease(f, t(0, 0.9), 10)} />
        {trace > 0 && <circle cx={a[0] + (b[0] - a[0]) * trace} cy={a[1] + (b[1] - a[1]) * trace} r={16} fill={C.amber} stroke="#fff" strokeWidth={4} />}
      </Svg>
      {floorLabels.map((l) => <Lbl key={l.id} x={l.x} y={l.y} w={200} align={l.align} size={48} color={l.col} start={t(0, 0.2 + 0.09 * 'r1r2r3l1l2l3l4'.indexOf(l.id) / 2)}>{l.text}</Lbl>)}
      <Lbl x={1000} y={480} w={260} size={48} color={C.red} start={W(scene, 4, 'six')}>6: missed</Lbl>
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
  const bar = ease(f, W(scene, 2, 'four'), 36);
  const bar2 = ease(f, W(scene, 2, 'six', 1), 26);
  const both = W(scene, 1, 'both');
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
        <line x1={x0 - 22} y1={y6} x2={x0 - 22} y2={y6 + (y9 - y6) * bar2} stroke={PURPLE} strokeWidth={14} strokeLinecap="round" opacity={bar2 > 0 ? 1 : 0} />
        {bar > 0.95 && <circle cx={x0 + 22} cy={y6} r={11} fill="#fff" stroke={GREEN} strokeWidth={6} />}
        {bar2 > 0 && <circle cx={x0 - 22} cy={y6} r={11} fill="#fff" stroke={PURPLE} strokeWidth={6} />}
      </Svg>
      <Lbl x={1000} y={480} w={260} size={48} color={C.red} start={0}>6: missed</Lbl>
      <Lbl x={668} y={y4 - 28} w={220} size={48} color={GREEN} start={W(scene, 2, 'four')}>4 = 2²</Lbl>
      <Lbl x={668} y={y9 - 28} w={220} size={48} color={PURPLE} start={W(scene, 2, 'nine')}>9 = 3²</Lbl>
      <Lbl x={900} y={GP(0, 2)[1] - 70} w={300} size={48} color={C.red} start={t(3, 0.3)}>2 = 1×2</Lbl>
      <Lbl x={660} y={GP(0, 12)[1] - 70} w={300} size={48} color={C.red} start={t(3, 0.5)}>12 = 3×4</Lbl>
      <Card x={1240} y={130} w={630} start={W(scene, 0, 'three')} border={GREEN}><div style={{ fontSize: 48, color: GREEN }}>right piece</div><Tex tex={f < both ? '3\\times2\\phantom{{}=6}' : '3\\times2=6'} size={60} /></Card>
      <Card x={1240} y={335} w={630} start={W(scene, 1, 'negative')} border={PURPLE}><div style={{ fontSize: 48, color: PURPLE }}>left piece</div><Tex tex={f < both ? '(-2)\\times(-3)\\phantom{{}=6}' : '(-2)\\times(-3)=6'} size={56} /></Card>
      <Chip x={1240} y={540} color={C.red} solid size={60} start={both}>same!</Chip>
      <Chip x={1240} y={670} color={C.red} size={54} start={W(scene, 3, 'two')}>missed: <Tex tex={'k(k+1)'} size={54} /></Chip>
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
  const said = [W(scene, 0, 'two', 1), W(scene, 0, 'six'), W(scene, 0, 'keep'), W(scene, 0, 'up'), W(scene, 0, 'ninety')];
  GAPS.forEach((k, i) => { gapT[k] = said[i]; });
  const n110 = W(scene, 1, 'hundred');
  const n91 = W(scene, 2, 'ninety-one');
  gapT[10] = n110;
  const items = ['1\\times2=2', '2\\times3=6', '3\\times4=12', '\\vdots', '9\\times10=90'];
  return (
    <>
      <Svg>
        <Tri rowT={{ 1: 0, 2: 0, 3: 0, 4: 0, 10: 0 }} gapT={gapT} labelsAt={0} />
      </Svg>
      <div style={{ position: 'absolute', inset: 0, opacity: lst }}>
        {items.map((s, i) => <TexAt key={i} x={1600} y={[115, 195, 275, 319, 430][i]} w={500} size={56} start={said[i]} tex={s} />)}
      </div>
      <TexAt x={1600} y={518} w={540} size={50} start={n110} tex={'10\\times11=110>100'} />
      <Chip x={1330} y={598} color={C.red} solid size={56} start={W(scene, 1, 'nine')}>9 gaps</Chip>
      <Card x={1330} y={712} w={540} start={t(2, 0.1)} border={C.green}><Tex tex={f < n91 ? '100-9\\phantom{{}=91}' : '100-9=91\\ \\checkmark'} size={56} /></Card>
      <Card x={1330} y={130} w={540} start={t(3, 0.3)} border={C.violet} size={48}><b>When to pick it?</b><div>Almost everything works: count what doesn’t.</div></Card>
    </>
  );
};

// ============================================================ traps
const Trap: React.FC<{ x: number; y: number; w?: number; start: number; letter: string; value: string; tex: string; tag?: string; tagAt?: number; muted?: boolean; texAt?: number }> = ({ x, y, w = 1100, start, letter, value, tex, tag, tagAt = start + 10, muted, texAt = start }) => (
  <Card x={x} y={y} w={w} start={start} border={muted ? C.amber : C.red}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      {letter && <span style={{ color: C.red, fontWeight: 900, fontSize: 56 }}>{letter} {value}</span>}
      <span style={{ opacity: win(useCurrentFrame(), texAt) }}><Tex tex={tex} size={56} /></span>
    </div>
    {tag && <Chip x={w - 345} y={18} color={C.red} size={48} start={tagAt}>{tag}</Chip>}
  </Card>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const list = ['2', '6', '12', '20', '30', '42', '56', '72', '90'];
  return (
    <>
      <Trap x={40} y={150} start={t(0, 0.1)} letter="A" value="46" tex={'1+2+\\dots+9+1'} tag="x > 0 only" tagAt={W(scene, 0, 'only')} />
      <Trap x={40} y={330} start={t(1, 0.1)} letter="B" value="55" tex={'1+2+\\dots+10'} tag="x < 0 only" tagAt={W(scene, 1, 'only')} />
      <Trap x={40} y={510} start={t(2, 0.1)} letter="C" value="90" tex={'100-10'} texAt={W(scene, 2, 'took')} />
      <Card x={40} y={660} w={1100} start={W(scene, 3, 'hundred')} border={C.red}>
        <Tex tex={'10\\times11=110'} size={56} />
        <span style={{ color: C.red, fontSize: 48, marginLeft: 24, opacity: ease(f, W(scene, 3, 'past'), 8) }}>past 100</span>
      </Card>
      <Trap x={1170} y={150} w={700} start={t(4, 0.04)} letter="E" value="100" tex={'\\text{every number?}'} texAt={W(scene, 4, 'every')} />
      <div style={{ position: 'absolute', left: 1170, top: 300, width: 700, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, W(scene, 4, 'nine'), 10) }}>
        {list.map((s) => <div key={s} style={{ background: 'rgba(239,67,67,0.12)', border: `4px solid ${C.red}`, borderRadius: 16, boxSizing: 'border-box', width: 126, height: 74, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.red }}>{s}</div>)}
      </div>
      <Lbl x={1170} y={480} w={700} size={48} color={C.red} start={W(scene, 4, 'nine')}>9 are missed</Lbl>
      <Trap x={1170} y={575} w={700} start={W(scene, 5, 'hundred')} letter="" value="" tex={'46+55=101>100'} muted />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ y?: number; size?: number; start?: number }> = ({ y = 140, size = 56, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10), textAlign: 'center' }}>
      <Tex tex={'x\\lfloor x\\rfloor=n'} size={size + 8} />, n from 1 to <Mark on={start + 16}><b>300</b></Mark>. How many n?
    </div>
  );
};
export const Variant: SceneComponent = () => <VCard y={300} size={64} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={130} />
    <Countdown scene={scene} seconds={5} x={960} y={540} tick={TICK} />
  </>
);
export const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const end = W(scene, 3, 'eighty-four'); // on the spoken number; badge + chime wait for the line end
  return (
    <>
      <VCard y={130} size={52} />
      <TexAt x={760} y={300} w={1000} size={64} start={W(scene, 0, 'one')} tex={'1\\times2,\\ 2\\times3,\\ 3\\times4,\\ \\dots'} />
      <TexAt x={760} y={420} w={1000} size={64} start={W(scene, 1, 'hundred')} tex={'16\\times17=272\\le300\\ \\checkmark'} />
      <TexAt x={760} y={540} w={1000} size={64} color={C.red} start={W(scene, 2, 'hundred')} tex={'17\\times18=306>300'} />
      <Chip x={1180} y={536} color={C.red} solid size={56} start={W(scene, 2, 'sixteen')}>16 gaps</Chip>
      <TexAt x={760} y={680} w={1000} size={72} start={W(scene, 3, 'minus')} tex={f < end ? '300-16\\phantom{{}=284}' : '300-16=284'} />
      <Answer x={1640} y={640} value="284" start={t(3, 1)} chime={CHIME} />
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
          <g opacity={win(f, t(1, 0.2), t(2, 0))} stroke={PURPLE} strokeWidth={8 + 28 * (pulse - 1)} fill="none" strokeLinecap="round">
            {PIECES.filter((p) => p.n < 0).map((p) => <line key={p.id} x1={GP(...p.a)[0]} y1={GP(...p.a)[1]} x2={GP(...p.b)[0]} y2={GP(...p.b)[1]} />)}
          </g>
          <GraphF t={ALL} zero={1} />
        </g>
      </svg>
      <Card x={920} y={160} w={940} start={t(0, 0.2)} border={GREEN} size={52}><b>1.</b> Fix <Tex tex={'\\lfloor x\\rfloor=k'} size={56} /></Card>
      <Card x={920} y={330} w={940} start={t(0, 0.55)} border={GREEN} size={52}><b>2.</b> <Tex tex={'k\\le x<k+1'} size={56} /> → which <b>n</b>?</Card>
      <Chip x={920} y={540} color={PURPLE} solid size={60} start={t(1, 0.2)}>x &lt; 0 too!</Chip>
      <SignOff start={t(2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void NEVER;
