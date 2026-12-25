import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, Cell, Chip, GREEN, Lbl, NEVER, PURPLE, Strip, Svg, Tbl, TexAt, TICK, win } from './parts';

const L = at;

// ---------- shared pieces
export const QUESTION = (
  <>
    For how many integers <b>N</b> from <b>1</b> to <b>100</b> does <Tex tex={'x\\lfloor x\\rfloor=N'} size={56} /> have at least one real solution <b>x</b>?
  </>
);
const CH = ['46', '55', '90', '91', '92'];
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
      <Lbl x={310} y={170} w={240} align="center" size={44} color={C.violet} start={0}>round down</Lbl>
      <Tile x={550} y={220} tex={'\\lfloor x\\rfloor'} color={C.violet} w={260} />
      <TexAt x={480} y={480} w={880} size={92} start={0} tex={'x\\times\\lfloor x\\rfloor=N'} />
      <div style={{ position: 'absolute', left: 1010, top: 110, opacity: b }}>
        <div style={{ fontSize: 60, fontWeight: 900, marginLeft: 30 }}>N = 1 to 100</div>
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
    <QCard x={100} y={120} w={1720} />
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
  const a = L(scene, 0, 0.45);
  const m = ease(f, a, 16);
  return (
    <>
      <Svg>
        <line x1={X(0) - 30} y1={y} x2={X(4) + 30} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        {range(5).map((k) => <g key={k}><line x1={X(k)} y1={y - 12} x2={X(k)} y2={y + 12} stroke={C.muted} strokeWidth={4} /><text x={X(k)} y={y + 64} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{k}</text></g>)}
        <circle cx={X(2.5)} cy={y} r={20} fill={GREEN} opacity={ease(f, L(scene, 0, 0.2), 10)} />
        <path d={`M ${X(2.5) - 24} ${y - 70} L ${X(2.5) - 24 - 150 * m} ${y - 70}`} stroke={C.violet} strokeWidth={9} strokeLinecap="round" opacity={m} />
        <path d={`M ${X(2) + 20} ${y - 92} L ${X(2) - 4} ${y - 70} L ${X(2) + 20} ${y - 48}`} stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a + 14, 8)} />
        <circle cx={X(2)} cy={y} r={20} fill="#fff" stroke={C.violet} strokeWidth={7} opacity={ease(f, a + 14, 8)} />
      </Svg>
      <Lbl x={X(2.5)} y={y - 150} w={240} align="center" size={48} color={GREEN} start={L(scene, 0, 0.2)}>x = 2½</Lbl>
      <Lbl x={X(2) - 320} y={y - 180} w={300} align="center" size={44} color={C.violet} start={a}>round down</Lbl>
      <TexAt x={960} y={600} w={1000} size={72} start={L(scene, 0, 0.7)} tex={'\\lfloor 2\\tfrac12\\rfloor=2'} end={L(scene, 1, 0)} />
      <TexAt x={960} y={600} w={1000} size={72} start={L(scene, 1, 0.05)} tex={'2\\tfrac12\\times2=5'} end={L(scene, 2, 0)} />
      <Chip x={1200} y={604} color={C.green} solid size={60} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)}>N = 5 ✓</Chip>
      <Card x={300} y={560} w={1320} start={L(scene, 2, 0.1)} border={C.violet} size={56}>Goal: count every <b>N</b> from 1 to 100 that some real <b>x</b> hits</Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={132} w={1720} size={46} />
    <Choices x={100} y={346} w={1720} size={56} />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

// ============================================================ strips
const RowCells: React.FC<{ x: number; y: number; label: string; color: string; nums: string[]; start: number; tag?: [number, string]; kind: 'g' | 'p' }> = ({ x, y, label, color, nums, start, tag, kind }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Lbl x={x - 250} y={y + 18} w={230} align="right" size={44} color={color} start={start}>{label}</Lbl>
      {nums.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Cell x={x + i * 106} y={y} label={n} kind={tag && tag[0] === i ? 'sq' : kind} o={ease(f, start + i * 6, 10)} />
        </div>
      ))}
      {tag && <Lbl x={x + nums.length * 106 - 30} y={y + 14} w={300} size={52} color={C.ink} start={start + 24}>{tag[1]}</Lbl>}
    </>
  );
};

export const SolPos: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Strip cx={700} y={230} floorN={3} xTicks={['3', '3\\dfrac13', '3\\dfrac23', '4']} pTicks={['9', '10', '11', '12']} tX={L(scene, 0, 0.3)} tP={L(scene, 1, 0)} tTicks={L(scene, 2, 0.1)} />
    </Svg>
    <Chip x={1300} y={140} color={GREEN} solid size={60} start={0}>floor = 3</Chip>
    <TexAt x={240} y={205} w={300} size={64} start={L(scene, 0, 0.3)} tex="x" />
    <TexAt x={240} y={425} w={300} size={64} start={L(scene, 1, 0)} tex={'x\\times3'} />
    <TexAt x={1480} y={260} w={600} size={60} start={L(scene, 1, 0.25)} tex={'3\\times3=9'} />
    <Lbl x={1050} y={370} w={830} size={46} color={C.ink} start={L(scene, 1, 0.55)}>(just below 4) × 3 → just below 12</Lbl>
    <TexAt x={1480} y={450} w={700} size={68} start={L(scene, 2, 0.35)} tex={'10\\div3=3\\tfrac13'} />
    <TexAt x={1480} y={590} w={700} size={68} start={L(scene, 2, 0.5)} tex={'11\\div3=3\\tfrac23'} />
    <Lbl x={1110} y={730} w={760} size={48} color={GREEN} start={L(scene, 2, 0.7)}>both between 3 and 4</Lbl>
    <RowCells x={560} y={640} label="floor 3:" color={GREEN} nums={['9', '10', '11']} start={L(scene, 3, 0.05)} tag={[0, 'starts at 3²']} kind="g" />
    <RowCells x={560} y={745} label="floor 2:" color={GREEN} nums={['4', '5']} start={L(scene, 3, 0.6)} tag={[0, 'starts at 2²']} kind="g" />
  </>
);

export const SolPosCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => L(scene, i, k);
  const tblO = win(f, 0, L(scene, 3, 0));
  const nl = ease(f, L(scene, 3, 0.2), 30);
  const X = (v: number) => 960 + 190 * v;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: tblO }}>
        <Tbl head={['floor', 'numbers hit', 'how many']} col={GREEN} rows={[
          { a: '1', b: '1', c: '1', t: t(0, 0.05) }, { a: '2', b: '4, 5', c: '2', t: t(0, 0.2) }, { a: '3', b: '9, 10, 11', c: '3', t: t(0, 0.35) },
          { a: '⋮', b: '', c: '', t: t(0, 0.5) }, { a: '9', b: '81 … 89', c: '9', t: t(0, 0.7) }, { a: '10', b: '100', c: '1', t: t(1, 0.45) },
        ]} />
        <Lbl x={620} y={790} w={700} align="center" size={44} color={C.muted} start={t(1, 0.6)}>101 to 109 are past 100</Lbl>
        <Card x={1180} y={150} w={700} start={t(1, 0.05)} border={GREEN}><Tex tex={'1+2+\\dots+9=45'} size={56} /></Card>
        <Card x={1180} y={290} w={700} start={t(2, 0.05)} border={C.muted}>
          <div style={{ position: 'relative', display: 'inline-block' }}><Tex tex={'\\lfloor x\\rfloor=0:\\ x\\times0=0'} size={52} />
            <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}><line x1={0} y1="55%" x2={`${100 * ease(f, t(2, 0.2), 10)}%`} y2="55%" stroke={C.red} strokeWidth={7} /></svg></div>
          <div style={{ fontSize: 44, color: C.red, opacity: ease(f, t(2, 0.25), 10) }}>makes no N</div>
        </Card>
        <Card x={1180} y={510} w={700} start={t(2, 0.5)} border={GREEN}><Tex tex={'45+1=46'} size={56} /></Card>
        <Chip x={1180} y={650} color={GREEN} solid size={56} start={t(2, 0.75)}>positive x: 46</Chip>
      </div>
      <Svg>
        <g opacity={nl}>
          <line x1={X(-4.5)} y1={450} x2={X(4.5)} y2={450} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          {range(9).map((i) => i - 4).map((k) => <g key={k}><line x1={X(k)} y1={438} x2={X(k)} y2={462} stroke={C.muted} strokeWidth={4} /><text x={X(k)} y={518} textAnchor="middle" fontSize={44} fontWeight={800} fill={k < 0 ? PURPLE : C.muted}>{k < 0 ? `−${-k}` : k}</text></g>)}
          <line x1={X(0.1)} y1={450} x2={X(4.4)} y2={450} stroke={GREEN} strokeWidth={16} strokeLinecap="round" />
          <line x1={X(-4.4)} y1={450} x2={X(-0.1)} y2={450} stroke={PURPLE} strokeWidth={16} strokeLinecap="round" opacity={ease(f, t(3, 0.45), 20)} />
        </g>
      </Svg>
      <Lbl x={960 + 190 * 2} y={330} w={400} align="center" size={52} color={GREEN} start={L(scene, 3, 0.2)}>positive x</Lbl>
      <Lbl x={960 - 190 * 2} y={330} w={400} align="center" size={52} color={PURPLE} start={L(scene, 3, 0.5)}>negative x?</Lbl>
    </>
  );
};

export const SolNeg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 1500 + 250 * v; // -4..0 -> 500..1500
  const y = 380;
  const a = L(scene, 0, 0.45);
  const m = ease(f, a, 16);
  const nlO = win(f, 0, L(scene, 1, 0));
  const slide = ease(f, L(scene, 3, 0.1), Math.round(scene.lines[3].frames * 0.6));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: nlO }}>
        <Svg>
          <line x1={X(-4) - 30} y1={y} x2={X(0) + 30} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          {[-4, -3, -2, -1, 0].map((k) => <g key={k}><line x1={X(k)} y1={y - 12} x2={X(k)} y2={y + 12} stroke={C.muted} strokeWidth={4} /><text x={X(k)} y={y + 64} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{k === 0 ? 0 : `−${-k}`}</text></g>)}
          <circle cx={X(-2.5)} cy={y} r={20} fill={PURPLE} opacity={ease(f, L(scene, 0, 0.2), 10)} />
          <path d={`M ${X(-2.5) - 24} ${y - 70} L ${X(-2.5) - 24 - 250 * 0.5 * m} ${y - 70}`} stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={m} />
          <path d={`M ${X(-3) + 20} ${y - 92} L ${X(-3) - 4} ${y - 70} L ${X(-3) + 20} ${y - 48}`} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a + 14, 8)} />
          <circle cx={X(-3)} cy={y} r={20} fill={PURPLE} stroke="#fff" strokeWidth={3} opacity={ease(f, a + 14, 8)} />
        </Svg>
        <Lbl x={X(-2.5)} y={y - 160} w={300} align="center" size={48} color={PURPLE} start={L(scene, 0, 0.2)}>x = −2½</Lbl>
        <Lbl x={X(-3) - 80} y={y + 90} w={360} align="center" size={44} color={C.red} start={a}>floors go DOWN</Lbl>
        <TexAt x={960} y={620} w={1100} size={72} start={L(scene, 0, 0.7)} tex={'\\lfloor -2\\tfrac12\\rfloor=-3'} />
      </div>
      <Svg>
        <Strip cx={700} y={230} neg floorN={-3} xTicks={['-3', '-2\\dfrac23', '-2\\dfrac13', '-2']} pTicks={['9', '8', '7', '6']} tX={L(scene, 1, 0.1)} tP={L(scene, 2, 0.3)} tTicks={L(scene, 4, 0.1)} slide={f >= L(scene, 3, 0) ? slide : undefined} hit={[1, 2]} />
      </Svg>
      <Chip x={1300} y={140} color={PURPLE} solid size={60} start={L(scene, 1, 0)}>floor = −3</Chip>
      <TexAt x={240} y={205} w={300} size={64} start={L(scene, 1, 0.1)} tex="x" />
      <TexAt x={240} y={425} w={300} size={64} start={L(scene, 2, 0.3)} tex={'x\\times(-3)'} />
      <TexAt x={1480} y={260} w={700} size={56} start={L(scene, 2, 0.3)} tex={'(-3)\\times(-3)=9'} />
      <Lbl x={400} y={610} w={600} size={46} color={PURPLE} start={L(scene, 3, 0)}>product gets smaller →</Lbl>
      <TexAt x={1480} y={390} w={700} size={56} start={L(scene, 3, 0.8)} tex={'(-3)\\times(-2)=6'} />
      <Lbl x={1130} y={480} w={620} size={46} color={C.red} start={L(scene, 3, 0.85)}>not reached</Lbl>
      <TexAt x={1480} y={600} w={760} size={52} start={L(scene, 4, 0.2)} tex={'7=-2\\dfrac13\\times(-3)'} end={L(scene, 4, 0.55)} />
      <TexAt x={1480} y={600} w={760} size={52} start={L(scene, 4, 0.58)} tex={'8=-2\\dfrac23\\times(-3)'} />
      <RowCells x={560} y={700} label="floor −3:" color={PURPLE} nums={['7', '8', '9']} start={L(scene, 4, 0.5)} tag={[2, 'ends at 3²']} kind="p" />
    </>
  );
};

export const SolNegCount: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => L(scene, i, k);
  return (
    <>
      <Tbl head={['floor', 'numbers hit', 'how many']} col={PURPLE} rows={[
        { a: '−1', b: '1', c: '1', t: t(0, 0.05) }, { a: '−2', b: '3, 4', c: '2', t: t(0, 0.2) }, { a: '−3', b: '7, 8, 9', c: '3', t: t(0, 0.35) },
        { a: '⋮', b: '', c: '', t: t(0, 0.5) }, { a: '−10', b: '91 … 100', c: '10', t: t(0, 0.7) },
      ]} />
      <Card x={1180} y={150} w={700} start={t(1, 0.05)} border={PURPLE}><Tex tex={'1+2+\\dots+10=55'} size={56} /></Card>
      <Chip x={1180} y={280} color={PURPLE} solid size={56} start={t(1, 0.45)}>negative x: 55</Chip>
      <Chip x={1180} y={380} color={GREEN} solid size={56} start={t(1, 0.6)}>positive x: 46</Chip>
      <Card x={1180} y={490} w={700} start={t(2, 0.35)} border={C.muted}><div style={{ opacity: 0.6 }}><Tex tex={'11\\times11=121>100'} size={52} /></div></Card>
      <Card x={1180} y={620} w={700} start={t(3, 0.3)} border={C.muted}><div style={{ opacity: 0.6, fontSize: 40, color: C.muted }}>floor −11: above</div><div style={{ opacity: 0.6 }}><Tex tex={'(-11)\\times(-10)=110'} size={52} /></div></Card>
    </>
  );
};
