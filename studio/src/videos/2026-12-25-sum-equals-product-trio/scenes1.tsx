import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, Chip, CHIME, col, Lbl, LC, Mk, NEVER, PA, PAIR, PB, PC, QBlock, Strip, Table, TexAt, TICK, win } from './parts';

const L = at;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const xs = [560, 960, 1360], cy = 300;
  const old = 1 - ease(f, l1, 10);
  const arc = (a: number, b: number, up: boolean, c: string, k: number) => {
    const o = ease(f, L(scene, 1, 0.1 + 0.12 * k), 14);
    const x1 = xs[a], x2 = xs[b], dy = up ? -1 : 1;
    return <path d={`M${x1} ${cy + dy * 84} Q${(x1 + x2) / 2} ${cy + dy * (up ? 200 : 190)} ${x2} ${cy + dy * 84}`} fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" opacity={o} />;
  };
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[1, 2, 3].map((n, i) => (
          <g key={n}>
            <circle cx={xs[i]} cy={cy} r={80} fill="#fff" stroke={C.primary} strokeWidth={8} />
            <text x={xs[i]} y={cy + 30} textAnchor="middle" fontSize={92} fontWeight={900} fill={C.ink}>{n}</text>
          </g>
        ))}
        {arc(0, 1, true, PAIR[0], 0)}
        {arc(1, 2, true, PAIR[1], 1)}
        {arc(0, 2, false, PAIR[2], 2)}
      </svg>
      <div style={{ opacity: old }}>
        <TexAt x={880} y={470} w={760} size={80} start={L(scene, 0, 0.3)} tex="1+2+3=6" />
        <TexAt x={880} y={590} w={760} size={80} start={L(scene, 0, 0.6)} tex={'1\\times2\\times3=6'} />
        <Lbl x={1190} y={500} w={100} size={130} color={C.primary} start={L(scene, 0, 0.8)}>=</Lbl>
      </div>
      <TexAt x={960} y={580} w={1500} size={72} start={L(scene, 1, 0.25)} tex={'1\\cdot2+2\\cdot3+3\\cdot1=2+6+3=11'} />
      <Chip x={960} y={730} w={620} color={C.violet} solid size={60} start={L(scene, 1, 0.6)}>lower than 11?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Strip start={L(scene, 1, 0.9)} />
    <QBlock y={235} marks={[L(scene, 0, 0.5), L(scene, 1, 0.2), L(scene, 2, 0.3)]} lit={(i) => L(scene, 3, 0.3 + 0.12 * i)} choicesY={480} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.1);
  const x0 = 400, y = 330;
  const dots: [number, string][] = [[1, '1'], [1.5, '1.5'], [2.7, '2.7'], [3.2, '3.2']];
  const dx = (v: number) => x0 + 300 * v;
  return (
    <>
      <Strip />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x0 - 160} y1={y} x2={1560} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        <line x1={x0} y1={y} x2={x0 + (1560 - x0) * ease(f, a, 24)} y2={y} stroke={C.green} strokeWidth={18} strokeLinecap="round" />
        {ease(f, a + 20, 8) > 0 && <path d={`M1500 ${y - 28} L1560 ${y} L1500 ${y + 28}`} fill="none" stroke={C.green} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />}
        <circle cx={x0} cy={y} r={20} fill="#fff" stroke={C.green} strokeWidth={8} />
        <text x={x0} y={y + 74} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>0</text>
        {dots.map(([v, t], i) => (
          <g key={t} opacity={ease(f, a + 24 + i * 6, 8)}>
            <circle cx={dx(v)} cy={y} r={15} fill={C.violet} />
            <text x={dx(v)} y={y - 34} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.violet}>{t}</text>
          </g>
        ))}
      </svg>
      <Chip x={960} y={440} w={760} color={C.green} solid size={56} start={L(scene, 0, 0.5)}>not only whole numbers</Chip>
      <Card x={560} y={560} w={800} start={L(scene, 1, 0.1)} border={C.violet} size={56}><Tex tex="x+y+z=xyz" size={58} /><span style={{ color: C.green, fontSize: 64 }}>✓</span></Card>
      <Card x={360} y={690} w={1200} start={L(scene, 1, 0.5)} border={C.primary} size={50}><Tex tex="xy+yz+zx" size={58} /><span>= as small as possible</span></Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Strip />
    <QBlock y={235} size={48} x={60} w={1100} choicesY={620} chipSize={48} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-divide
export const Divide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const t = (c: string, s: string) => col(c, s);
  const cancel = (v: string, rest: string) => `\\dfrac{\\cancel{${v}}}{${rest}}`;
  void f;
  return (
    <>
      <Strip />
      <TexAt x={960} y={205} size={64} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} tex={`${t(PC, 'xy')}+${t(PA, 'yz')}+${t(PB, 'zx')}`} />
      <TexAt x={960} y={205} size={64} start={l4 + 4} end={l5} tex={`${t(PC, 'xy')}+${t(PA, 'yz')}+${t(PB, 'zx')}`} />
      <div style={{ opacity: 1 - ease(f, l4, 8) }}>
        <TexAt x={960} y={215} size={60} start={L(scene, 1, 0.2)} tex={'\\dfrac{x}{xyz}+\\dfrac{y}{xyz}+\\dfrac{z}{xyz}=\\dfrac{xyz}{xyz}'} />
        <TexAt x={560} y={410} w={700} size={56} start={L(scene, 2, 0.15)} tex={'\\dfrac{xyz}{xyz}=1'} />
        <TexAt x={1340} y={410} w={800} size={56} start={L(scene, 2, 0.5)} tex={`\\dfrac{\\cancel{x}}{\\cancel{x}\\,yz}=${t(PA, '\\dfrac{1}{yz}')}`} />
        <TexAt x={560} y={610} w={800} size={56} start={L(scene, 3, 0.1)} tex={`\\dfrac{\\cancel{y}}{\\cancel{y}\\,zx}=${t(PB, '\\dfrac{1}{zx}')}`} />
        <TexAt x={1340} y={610} w={800} size={56} start={L(scene, 3, 0.5)} tex={`\\dfrac{\\cancel{z}}{xy\\,\\cancel{z}}=${t(PC, '\\dfrac{1}{xy}')}`} />
      </div>
      {void cancel}
      <TexAt x={960} y={380} w={1300} size={72} start={l4 + 4} end={l5} tex={`\\boxed{${t(PA, '\\dfrac{1}{yz}')}+${t(PB, '\\dfrac{1}{zx}')}+${t(PC, '\\dfrac{1}{xy}')}=1}`} />
      <Lbl x={960} y={690} w={900} align="center" size={48} color={C.muted} start={L(scene, 4, 0.5)} end={l5}>flip = 1 over the number</Lbl>
      <TexAt x={960} y={225} w={1300} size={64} start={l5 + 4} tex={`${t(PA, 'a=yz')},\\quad ${t(PB, 'b=zx')},\\quad ${t(PC, 'c=xy')}`} />
      <TexAt x={960} y={380} w={1300} size={72} start={l5 + 20} tex={`${t(PA, '\\dfrac{1}{a}')}+${t(PB, '\\dfrac{1}{b}')}+${t(PC, '\\dfrac{1}{c}')}=1`} />
      <Chip x={960} y={600} w={760} color={C.violet} solid size={56} start={L(scene, 5, 0.5)}>smallest a + b + c = ?</Chip>
    </>
  );
};

// ============================================================ sol1-grid
export const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const tileStart = (k: number) => L(scene, 1, 0.2 + 0.07 * k);
  const count = Math.max(0, Math.min(9, [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((k) => f >= tileStart(k)).length));
  const sum = `(${col(PA, 'a')}+${col(PB, 'b')}+${col(PC, 'c')})`;
  const inv = `\\left(${col(PA, '\\dfrac1a')}+${col(PB, '\\dfrac1b')}+${col(PC, '\\dfrac1c')}\\right)`;
  return (
    <>
      <Strip />
      <TexAt x={960} y={290} w={1600} size={66} start={L(scene, 0, 0.1)} end={l1} tex={`${sum}\\underbrace{${inv}}_{=\\,1}=a+b+c`} />
      <Table headStart={l1} tileStart={tileStart} diag={L(scene, 2, 0.5)} pair={(k) => L(scene, 3, 0.1 + 0.28 * k)} />
      <Lbl x={1720} y={300} w={300} align="center" size={44} color={C.muted} start={l1 + 10}>tiles</Lbl>
      <Lbl x={1720} y={340} w={300} align="center" size={110} color={C.ink} start={tileStart(0)}>{count}</Lbl>
      <TexAt x={1730} y={560} w={330} size={64} color={C.green} start={L(scene, 2, 0.6)} tex="1+1+1" />
    </>
  );
};

// ============================================================ sol1-pair
export const Pair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Strip />
      {[['a/b', PA, PB, PAIR[0], 40], ['b/a', PB, PA, PAIR[0], 340]].map(([s, c1, c2, bc, x], k) => (
        <div key={k} style={{ position: 'absolute', left: x as number, top: 330, width: 260, height: 160, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${bc}`, background: `${bc}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: win(f, L(scene, 0, 0.1 + 0.2 * k)) }}>
          <Tex tex={col(c1 as string, (s as string)[0]) + '/' + col(c2 as string, (s as string)[2])} size={84} />
        </div>
      ))}
      <TexAt x={1250} y={205} w={900} size={64} start={L(scene, 0, 0.55)} tex={`(${col(PA, 'a')}-${col(PB, 'b')})^2\\ge0`} />
      <TexAt x={1250} y={295} w={900} size={64} start={L(scene, 1, 0.1)} tex={'a^2-2ab+b^2\\ge0'} />
      <TexAt x={1250} y={385} w={900} size={64} start={L(scene, 1, 0.55)} tex={'a^2+b^2\\ge2ab'} />
      <TexAt x={1250} y={470} w={1000} size={64} start={L(scene, 2, 0.1)} tex={'\\dfrac{a^2}{ab}+\\dfrac{b^2}{ab}\\ge2'} />
      <TexAt x={1250} y={650} w={1000} size={64} start={L(scene, 2, 0.5)} color={C.primary} tex={`${col(PA, '\\dfrac{a}{b}')}+${col(PB, '\\dfrac{b}{a}')}\\ge2`} />
      <TexAt x={1700} y={510} w={300} size={52} color={C.muted} start={L(scene, 2, 0.7)} tex="ab>0" />
    </>
  );
};

// ============================================================ sol1-total
export const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aha = ease(f, L(scene, 1, 0.75), 10);
  return (
    <>
      <Strip />
      <Table headStart={-100} tileStart={() => -100} pair={() => -100} diag={L(scene, 1, 0.05)} badge={(k) => L(scene, 0, 0.1 + 0.18 * k)} />
      <TexAt x={1710} y={400} w={330} size={48} start={L(scene, 0, 0.7)} tex="2+2+2=6" />
      <TexAt x={1710} y={540} w={330} size={52} color={C.green} start={L(scene, 1, 0.25)} tex="3+6=9" />
      <div style={{ position: 'absolute', left: 1520, top: 650, width: 380, whiteSpace: 'nowrap', textAlign: 'center', opacity: aha, transform: `scale(${0.8 + 0.2 * aha})` }}>
        <Tex tex={'a+b+c\\ge9'} size={52} color={C.primary} />
      </div>
    </>
  );
};

// ============================================================ sol1-reach
export const Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const end3 = L(scene, 3, 1);
  const chip = ease(f, end3, 10);
  return (
    <>
      <Strip />
      <TexAt x={760} y={240} w={900} size={80} end={l1} start={L(scene, 0, 0.1)} tex={'a+b+c\\ge9'} />
      <Chip x={1340} y={250} color={C.violet} solid size={60} start={L(scene, 0, 0.3)} end={l1}>= 9 ?</Chip>
      <TexAt x={960} y={400} w={1700} size={52} start={L(scene, 0, 0.55)} end={l1} tex={'\\dfrac ab+\\dfrac ba=2\\ \\text{only when}\\ (a-b)^2=0,\\ \\text{so}\\ a=b'} />
      <TexAt x={960} y={290} w={1700} size={64} start={L(scene, 1, 0.1)} end={l2} tex={`a=b=c\\ \\text{and}\\ a+b+c=9\\ \\Rightarrow\\ ${col(PA, 'a')}=${col(PB, 'b')}=${col(PC, 'c')}=3`} />
      <TexAt x={960} y={450} w={1700} size={64} start={L(scene, 1, 0.55)} end={l2} tex={'x^2=3,\\quad x=y=z=\\sqrt3'} />
      <TexAt x={960} y={290} w={1700} size={72} start={L(scene, 2, 0.1)} end={l3} tex={'\\text{sum: }\\sqrt3+\\sqrt3+\\sqrt3=3\\sqrt3'} />
      <TexAt x={960} y={440} w={1700} size={72} start={L(scene, 2, 0.45)} end={l3} tex={'\\text{product: }\\sqrt3\\cdot\\sqrt3\\cdot\\sqrt3=3\\sqrt3'} />
      <div style={{ opacity: 1 - ease(f, l3, 6) }}><Mk x={1560} y={355} ok start={L(scene, 2, 0.8)} size={90} /></div>
      <TexAt x={960} y={290} w={1700} size={80} start={l3 + 4} tex={'3+3+3=9'} />
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 660, top: 470, width: 600, height: 190, borderRadius: 40, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${chip})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>9 · C</div>
      )}
      <Sequence from={end3} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={960} y={560} start={end3} seed={7} />
    </>
  );
};

void [LC, PAIR, Card, win];
