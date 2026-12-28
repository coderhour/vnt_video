import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, Cell, Chip, GREEN, Lbl, NEVER, PURPLE, Strip, Svg, Tbl, TexAt, TICK, W, win } from './parts';

const L = at;

// ---------- shared pieces
export const QUESTION = (
  <>
    For how many integers <b>n</b> from <b>1</b> to <b>100</b> does <Tex tex={'x\\lfloor x\\rfloor=n'} size={56} /> have a real solution <b>x</b>?
  </>
);
const CH = ['46', '55', '90', '91', '100'];
export const Choices: React.FC<{ x: number; y: number; w: number; hit?: number; at?: number; size?: number }> = ({ x, y, w, hit = -1, at: t = NEVER, size = 52 }) => {
  const f = useCurrentFrame();
  const g = ease(f, t, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => {
        const on = i === hit && g > 0;
        return (
          <div key={i} style={{ background: on ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${on ? C.green : C.line}`, borderRadius: 20, padding: '4px 22px', display: 'flex', gap: 12, fontSize: size, fontWeight: 900, transform: `scale(${on ? 1 + 0.06 * g : 1})` }}>
            <span style={{ color: on ? C.green : C.muted }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
          </div>
        );
      })}
    </div>
  );
};
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number }> = ({ x, y, w, size = 52 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{QUESTION}</div>
);
const Tile: React.FC<{ x: number; y: number; tex: string; color?: string; o?: number; w?: number }> = ({ x, y, tex, color = C.ink, o = 1, w = 200 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, background: '#fff', border: `6px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <Tex tex={tex} size={96} color={color} />
  </div>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const b = ease(f, l1 + 6, 14);
  return (
    <>
      <Tile x={110} y={220} tex="x" color={C.ink} w={200} />
      <Svg><path d="M 330 295 L 520 295" stroke={C.violet} strokeWidth={10} strokeLinecap="round" /><path d="M 500 270 L 530 295 L 500 320" stroke={C.violet} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
      <Lbl x={310} y={170} w={240} align="center" size={48} color={C.violet} start={0}>round down</Lbl>
      <Tile x={550} y={220} tex={'\\lfloor x\\rfloor'} color={C.violet} w={260} />
      <TexAt x={480} y={480} w={880} size={92} start={0} tex={'x\\times\\lfloor x\\rfloor=n'} />
      <div style={{ position: 'absolute', left: 1010, top: 110, opacity: b }}>
        <div style={{ fontSize: 60, fontWeight: 900, marginLeft: 30 }}>n = 1 to 100</div>
        <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(10, 70px)', gap: 8 }}>
          {range(100).map((i) => <div key={i} style={{ width: 70, height: 46, borderRadius: 12, background: '#fff', border: `3px solid ${C.line}` }} />)}
        </div>
      </div>
      <Chip x={150} y={680} color={C.violet} solid size={64} start={l1 + 20}>more than 60?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={136} w={1720} />
    <Choices x={100} y={450} w={1720} size={64} />
    <Card x={100} y={640} w={1720} start={L(scene, 1, 0.1)} border={C.violet} size={52}>
      <Tex tex={'\\lfloor x\\rfloor=\\text{the greatest integer}\\le x'} size={56} />
    </Card>
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 400 + 300 * v; // 0..4 -> 400..1600
  const y = 400;
  const a = W(scene, 0, 'floor');
  const m = ease(f, a, 16);
  const eq = L(scene, 2, 0.18); // the equation leaves, the goal card comes in
  return (
    <>
      <Svg>
        <line x1={X(0) - 30} y1={y} x2={X(4) + 30} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        {range(5).map((k) => <g key={k}><line x1={X(k)} y1={y - 12} x2={X(k)} y2={y + 12} stroke={C.muted} strokeWidth={4} /><text x={X(k)} y={y + 64} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{k}</text></g>)}
        <circle cx={X(2.5)} cy={y} r={20} fill={GREEN} opacity={ease(f, L(scene, 0, 0.2), 10)} />
        <path d={`M ${X(2.5) - 24} ${y - 70} L ${X(2.5) - 24 - 128 * m} ${y - 70}`} stroke={C.violet} strokeWidth={9} strokeLinecap="round" opacity={m} />
        <path d={`M ${X(2) + 20} ${y - 92} L ${X(2) - 4} ${y - 70} L ${X(2) + 20} ${y - 48}`} stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a + 14, 8)} />
        <circle cx={X(2)} cy={y} r={20} fill={C.violet} opacity={ease(f, a + 14, 8)} />
      </Svg>
      <Lbl x={X(2.5)} y={y - 150} w={240} align="center" size={48} color={GREEN} start={L(scene, 0, 0.2)}>x = 2½</Lbl>
      <Lbl x={X(2) - 30} y={y - 100} w={300} align="right" size={48} color={C.violet} start={a}>round down</Lbl>
      <TexAt x={960} y={474} w={1000} size={68} start={W(scene, 0, 'two', 1)} tex={'\\lfloor 2\\dfrac12\\rfloor=2'} end={eq} />
      <TexAt x={960} y={672} w={1000} size={68} start={L(scene, 1, 0.05)} tex={f < W(scene, 1, 'five') ? '2\\dfrac12\\times2\\phantom{{}=5}' : '2\\dfrac12\\times2=5'} end={eq} />
      <Chip x={1200} y={703} color={C.green} solid size={60} start={W(scene, 1, 'five', 1)} end={eq}>n = 5 ✓</Chip>
      <Card x={300} y={560} w={1320} start={eq + 6} border={C.violet} size={56}>Goal: count every <b>n</b> from 1 to 100 that some real <b>x</b> hits</Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={128} w={1720} />
    <Card x={100} y={560} w={1040} start={0} border={C.violet} size={52}>
      <Tex tex={'\\lfloor x\\rfloor=\\text{the greatest integer}\\le x'} size={56} />
    </Card>
    <Choices x={100} y={360} w={1720} size={56} />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

// ============================================================ strips
const RowCells: React.FC<{ x: number; y: number; label: string; color: string; nums: string[]; start: number; tag?: [number, string]; kind: 'g' | 'p' }> = ({ x, y, label, color, nums, start, tag, kind }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Lbl x={x - 72} y={y + 13} w={230} align="right" size={48} color={color} start={start}>{label}</Lbl>
      {nums.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Cell x={x + i * 106} y={y} label={n} kind={kind} o={ease(f, start + i * 6, 10)} />
        </div>
      ))}
      {tag && <Lbl x={x + nums.length * 106 - 30} y={y + 14} w={300} size={52} color={C.ink} start={start + 14}>{tag[1]}</Lbl>}
    </>
  );
};

export const SolPos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <>
    <Svg>
      <Strip cx={700} y={230} floorN={3} xTicks={['3', '3\\dfrac13', '3\\dfrac23', '4']} pTicks={['9', '10', '11', '12']} tX={W(scene, 0, 'x')} tP={W(scene, 1, 'nine')} tTicks={W(scene, 2, 'ten')} tOpenX={W(scene, 0, 'four')} tOpenP={W(scene, 1, 'twelve')} />
    </Svg>
    <Chip x={1300} y={140} color={GREEN} solid size={60} start={0}>floor = {f < W(scene, 0, 'three') ? '?' : 3}</Chip>
    <TexAt x={240} y={205} w={300} size={64} start={W(scene, 0, 'x')} tex="x" />
    <TexAt x={240} y={425} w={300} size={64} start={L(scene, 1, 0)} tex={'x\\times3'} />
    <TexAt x={1480} y={250} w={600} size={60} start={W(scene, 1, 'nine')} tex={'3\\times3=9'} />
    <Lbl x={1050} y={336} w={830} size={48} color={C.ink} start={W(scene, 1, 'just', 1)}>(just below 4) × 3 → just below 12</Lbl>
    <TexAt x={1480} y={400} w={700} size={56} start={W(scene, 2, 'x')} tex={'10\\div3=3\\dfrac13'} />
    <TexAt x={1480} y={562} w={700} size={56} start={W(scene, 2, 'number')} tex={'11\\div3=3\\dfrac23'} />
    <Lbl x={1480} y={738} w={760} align="center" size={48} color={GREEN} start={W(scene, 2, 'three')}>both between 3 and 4</Lbl>
    <RowCells x={560} y={640} label="floor 3:" color={GREEN} nums={['9', '10', '11']} start={L(scene, 3, 0.05)} tag={[0, 'starts at 3²']} kind="g" />
    <RowCells x={560} y={745} label="floor 2:" color={GREEN} nums={['4', '5']} start={W(scene, 3, 'four')} tag={[0, 'starts at 2²']} kind="g" />
  </>
  );
};

export const SolPosCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const tblO = win(f, 0, L(scene, 3, 0));
  const nl = ease(f, L(scene, 3, 0.2), 30);
  const negO = ease(f, W(scene, 3, 'x'), 14);
  const X = (v: number) => 960 + 190 * v;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: tblO }}>
        <Tbl head={['floor', 'numbers hit', 'how many']} col={GREEN} rows={[
          { a: '1', b: '1', c: '1', t: W(scene, 0, 'one') }, { a: '2', b: '4, 5', c: '2', t: 0 }, { a: '3', b: '9, 10, 11', c: '3', t: 0 },
          { a: '⋮', b: '', c: '', t: W(scene, 0, 'and') }, { a: '9', b: '81 … 89', c: '9', t: W(scene, 0, 'nine', 1) }, { a: '10', b: '100', c: '1', t: W(scene, 1, 'hundred') },
        ]} />
        <Lbl x={620} y={768} w={700} align="center" size={48} color={C.muted} start={W(scene, 1, 'just')}>101 to 109 are past 100</Lbl>
        <Card x={1180} y={150} w={700} start={t(1, 0.05)} border={GREEN}><Tex tex={f < W(scene, 1, 'forty-five') ? '1+2+\\dots+9\\phantom{{}=45}' : '1+2+\\dots+9=45'} size={56} /></Card>
        <Card x={1180} y={290} w={700} start={t(2, 0.05)} border={C.muted}>
          <Tex tex={'\\lfloor x\\rfloor=0:\\ x\\times0=0'} size={56} />
          <div style={{ fontSize: 48, color: C.red, opacity: ease(f, W(scene, 2, 'zero', 1), 10) }}>makes no n</div>
        </Card>
        <Card x={1180} y={510} w={700} start={t(2, 0.5)} border={GREEN}><Tex tex={f < W(scene, 2, 'forty-six') ? '45+1\\phantom{{}=46}' : '45+1=46'} size={56} /></Card>
        <Chip x={1180} y={650} color={GREEN} solid size={56} start={t(2, 0.75)}>positive x: 46</Chip>
      </div>
      <Svg>
        <g opacity={nl}>
          <line x1={X(-4.5)} y1={450} x2={X(4.5)} y2={450} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          {range(9).map((i) => i - 4).map((k) => <g key={k}><line x1={X(k)} y1={438} x2={X(k)} y2={462} stroke={C.muted} strokeWidth={4} /><text x={X(k)} y={518} textAnchor="middle" fontSize={48} fontWeight={800} opacity={k < 0 ? negO : 1} fill={k < 0 ? PURPLE : C.muted}>{k < 0 ? `−${-k}` : k}</text></g>)}
          <line x1={X(0.1)} y1={450} x2={X(4.4)} y2={450} stroke={GREEN} strokeWidth={16} strokeLinecap="round" />
          <line x1={X(-4.4)} y1={450} x2={X(-0.1)} y2={450} stroke={PURPLE} strokeWidth={16} strokeLinecap="round" opacity={negO} />
        </g>
      </Svg>
      <Lbl x={960 + 190 * 2} y={330} w={400} align="center" size={52} color={GREEN} start={L(scene, 3, 0.2)}>positive x</Lbl>
      <Lbl x={960 - 190 * 2} y={330} w={400} align="center" size={52} color={PURPLE} start={W(scene, 3, 'negative')}>negative x?</Lbl>
    </>
  );
};

export const SolNeg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 1500 + 250 * v; // -4..0 -> 500..1500
  const y = 380;
  const a = W(scene, 0, 'half');
  const m = ease(f, a, 16);
  const nlO = win(f, 0, L(scene, 1, 0.38));
  const slide = ease(f, W(scene, 3, 'climbs'), Math.round(scene.lines[3].frames * 0.55)) * 0.95; // stop short: the open end stays visible
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: nlO }}>
        <Svg>
          <line x1={X(-4) - 30} y1={y} x2={X(0) + 30} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          {[-4, -3, -2, -1, 0].map((k) => <g key={k}><line x1={X(k)} y1={y - 12} x2={X(k)} y2={y + 12} stroke={C.muted} strokeWidth={4} /><text x={X(k)} y={y + 64} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{k === 0 ? 0 : `−${-k}`}</text></g>)}
          <circle cx={X(-2.5)} cy={y} r={20} fill={PURPLE} opacity={ease(f, W(scene, 0, 'negative'), 10)} />
          <path d={`M ${X(-2.5) - 24} ${y - 70} L ${X(-2.5) - 24 - 103 * m} ${y - 70}`} stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={m} />
          <path d={`M ${X(-3) + 20} ${y - 92} L ${X(-3) - 4} ${y - 70} L ${X(-3) + 20} ${y - 48}`} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a + 14, 8)} />
          <circle cx={X(-3)} cy={y} r={20} fill={PURPLE} stroke="#fff" strokeWidth={3} opacity={ease(f, a + 14, 8)} />
        </Svg>
        <Lbl x={X(-2.5)} y={y - 160} w={300} align="center" size={48} color={PURPLE} start={W(scene, 0, 'negative')}>x = −2½</Lbl>
        <Lbl x={X(-3) - 80} y={y + 90} w={360} align="center" size={48} color={C.red} start={W(scene, 0, 'down')}>floors go DOWN</Lbl>
        <TexAt x={960} y={620} w={1100} size={72} start={W(scene, 0, 'three')} tex={'\\lfloor -2\\dfrac12\\rfloor=-3'} />
      </div>
      <Svg>
        <Strip cx={700} y={230} neg floorN={-3} xTicks={['-3', '-2\\dfrac23', '-2\\dfrac13', '-2']} pTicks={['9', '8', '7', '6']} tX={W(scene, 1, 'x')} tP={W(scene, 2, 'nine')} tTicks={W(scene, 4, 'seven')} tOpenX={W(scene, 1, 'two')} tOpenP={W(scene, 3, 'six')} slide={f >= L(scene, 3, 0) && f < L(scene, 4, 0) ? slide : undefined} />
      </Svg>
      <Chip x={1300} y={140} color={PURPLE} solid size={60} start={W(scene, 1, 'three')}>floor = −3</Chip>
      <TexAt x={240} y={205} w={300} size={64} start={W(scene, 1, 'x')} tex="x" />
      <TexAt x={240} y={425} w={300} size={64} start={W(scene, 2, 'times')} tex={'x\\times(-3)'} />
      <TexAt x={1480} y={260} w={700} size={56} start={W(scene, 2, 'nine')} tex={'(-3)\\times(-3)=9'} />
      <Lbl x={400} y={610} w={600} size={48} color={PURPLE} start={W(scene, 3, 'falls')}>product gets smaller →</Lbl>
      <TexAt x={1480} y={370} w={700} size={56} start={W(scene, 3, 'six')} tex={'(-3)\\times(-2)=6'} />
      <Lbl x={1480} y={448} w={620} align="center" size={48} color={C.red} start={W(scene, 3, 'never')}>not reached</Lbl>
      <TexAt x={1480} y={528} w={760} size={56} start={W(scene, 4, 'seven')} tex={'7=-2\\dfrac13\\times(-3)'} />
      <TexAt x={1480} y={700} w={760} size={56} start={W(scene, 4, 'eight')} tex={'8=-2\\dfrac23\\times(-3)'} />
      <RowCells x={560} y={700} label="floor −3:" color={PURPLE} nums={['7', '8', '9']} start={W(scene, 4, 'three')} tag={[2, 'ends at 3²']} kind="p" />
    </>
  );
};

export const SolNegCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  return (
    <>
      <Tbl head={['floor', 'numbers hit', 'how many']} col={PURPLE} rows={[
        { a: '−1', b: '1', c: '1', t: t(0, 0.05) }, { a: '−2', b: '3, 4', c: '2', t: t(0, 0.2) }, { a: '−3', b: '7, 8, 9', c: '3', t: t(0, 0.35) },
        { a: '⋮', b: '', c: '', t: t(0, 0.5) }, { a: '−10', b: '91 … 100', c: '10', t: t(0, 0.7) },
      ]} />
      <Card x={1180} y={150} w={700} start={t(1, 0.05)} border={PURPLE}><Tex tex={f < W(scene, 1, 'fifty-five') ? '1+2+\\dots+10\\phantom{{}=55}' : '1+2+\\dots+10=55'} size={56} /></Card>
      <Chip x={1180} y={292} color={PURPLE} solid size={56} start={W(scene, 1, 'fifty-five', 1)}>negative x: 55</Chip>
      <Chip x={1180} y={402} color={GREEN} solid size={56} start={t(1, 1)}>positive x: 46</Chip>
      <Card x={1180} y={520} w={700} start={W(scene, 2, 'hundred')} border={C.muted}><div style={{ opacity: 0.6 }}><Tex tex={'11\\times11=121>100'} size={52} /></div></Card>
      <Card x={1180} y={656} w={700} start={W(scene, 3, 'above')} border={C.muted}><div style={{ fontSize: 48, color: C.muted }}>floor −11: above</div><div style={{ opacity: 0.6 }}><Tex tex={'(-11)\\times(-10)=110'} size={52} /></div></Card>
    </>
  );
};
