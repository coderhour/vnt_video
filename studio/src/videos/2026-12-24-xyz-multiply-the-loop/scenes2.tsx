import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Confetti } from '../../lib/ui';
import { Ab, BL, Card, CHIME, Chip, Choices, Eqs, EQ, EQC, EQV, GR, Lbl, NEVER, OR, PU, TexAt, TexM, Tile, TILES, TICK, tc, win } from './parts';

const L = at;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
/** A row inside a card: fades in at frame t. */
const R: React.FC<{ t: number; h?: number; children: React.ReactNode }> = ({ t, h = 122, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10);
  return <div style={{ opacity: o, height: h, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>{children}</div>;
};
const Ok: React.FC = () => <Tex tex={String.raw`\checkmark`} size={52} color={C.green} />;

// ============================================================ solution 1: check
export const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pul = 1 + 0.06 * Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.2)) / 30)) * Math.PI);
  const rowsA: [string, string][] = [
    [String.raw`1+1=2`, PU],
    [String.raw`1+2=3`, BL],
    [String.raw`\tfrac{1}{2}+1=\tfrac{3}{2}`, OR],
  ];
  const rowsB: [string, string][] = [
    [String.raw`\tfrac{10}{7}+\tfrac{4}{7}=\tfrac{14}{7}=2`, PU],
    [String.raw`\tfrac{7}{4}+\tfrac{5}{4}=\tfrac{12}{4}=3`, BL],
    [String.raw`\tfrac{4}{5}+\tfrac{7}{10}=\tfrac{15}{10}=\tfrac{3}{2}`, OR],
  ];
  return (
    <>
      <Eqs y={125} />
      <Ab x={960} y={290} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} align="center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, transform: `translate(-50%, 0) scale(${pul})` }}>
        {['t = 1/2 : really happens?', 't = 2 : really happens?'].map((t) => <div key={t} style={{ border: `4px solid ${C.muted}`, color: C.muted, background: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 52, fontWeight: 900 }}>{t}</div>)}
        <div style={{ background: PU, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 60, fontWeight: 900 }}>find x, y, z</div>
      </Ab>
      <TexM x={505} cy={320} start={L(scene, 1, 0.08)} end={L(scene, 3, 0)} tex={String.raw`(x,y,z)=(1,\,1,\,\tfrac{1}{2})`} size={46} />
      <TexM x={1415} cy={320} start={L(scene, 2, 0.08)} end={L(scene, 3, 0)} tex={String.raw`(x,y,z)=(\tfrac{10}{7},\tfrac{7}{4},\tfrac{4}{5})`} size={46} />
      <Card x={80} y={385} w={850} h={450} style={{ padding: '6px 30px' }} start={L(scene, 1, 0.05)} end={L(scene, 3, 0)}>
        {rowsA.map(([t, c], i) => <R key={i} h={110} t={L(scene, 1, 0.25 + 0.17 * i)}><Tex tex={t} size={46} color={c} /><Ok /></R>)}
        <R h={110} t={L(scene, 1, 0.78)}><Tex tex={String.raw`xyz=\tfrac{1}{2}`} size={50} color={GR} /></R>
      </Card>
      <Card x={990} y={385} w={850} h={450} style={{ padding: '6px 30px' }} start={L(scene, 2, 0.05)} end={L(scene, 3, 0)}>
        {rowsB.map(([t, c], i) => <R key={i} h={110} t={L(scene, 2, 0.25 + 0.17 * i)}><Tex tex={t} size={46} color={c} /><Ok /></R>)}
        <R h={110} t={L(scene, 2, 0.78)}><Tex tex={String.raw`xyz=\tfrac{10}{7}\cdot\tfrac{7}{4}\cdot\tfrac{4}{5}=2`} size={46} color={GR} /></R>
      </Card>
      <TexM x={700} cy={470} start={L(scene, 3, 0.3)} tex={String.raw`\dfrac{1}{2}+2=\dfrac{5}{2}`} size={110} />
      <Chip x={1480} y={690} align="center" color={GR} solid size={64} start={L(scene, 3, 0.8)}>5/2 · B</Chip>
      <Answer x={1480} y={500} value="B" start={L(scene, 3, 0.8)} chime={CHIME} />
      <Confetti x={1480} y={500} start={L(scene, 3, 0.8)} seed={7} />
    </>
  );
};

// ============================================================ solution 2: chain
export const Sol2Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nodes: { l: string; x: number; y: number; c: string }[] = [
    { l: 'x', x: 1650, y: 640, c: GR }, { l: 'z', x: 1490, y: 775, c: OR }, { l: 'y', x: 1810, y: 775, c: BL },
  ];
  const edge = (a: number, b: number, t: number, col: string) => {
    const p = ease(f, t, 16);
    if (p <= 0) return null;
    const A = nodes[a], B = nodes[b];
    const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
    const x1 = A.x + (dx / d) * 62, y1 = A.y + (dy / d) * 62;
    const x2 = x1 + (dx / d) * (d - 124) * p, y2 = y1 + (dy / d) * (d - 124) * p;
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={8} strokeLinecap="round" markerEnd="none" />;
  };
  return (
    <>
      <Eqs y={110} hl={[[L(scene, 1, 0.05), 2], [L(scene, 3, 0.1), 1]]} />
      <Lbl x={1650} y={245} align="center" start={L(scene, 0, 0.25)} size={48} color={C.muted}>where from?</Lbl>
      <TexM x={1650} cy={385} start={L(scene, 0, 0.3)} tex={String.raw`(1,1,\dfrac{1}{2})`} size={48} />
      <TexM x={1650} cy={515} start={L(scene, 0, 0.3)} tex={String.raw`(\dfrac{10}{7},\dfrac{7}{4},\dfrac{4}{5})`} size={48} />
      <TexAt x={60} y={280} align="left" start={L(scene, 1, 0.3)} tex={String.raw`z=\dfrac{3}{2}-\dfrac{1}{x}`} size={56} color={OR} />
      <TexAt x={60} y={440} align="left" start={L(scene, 2, 0.2)} tex={String.raw`z=\dfrac{3x}{2x}-\dfrac{2}{2x}=\dfrac{3x-2}{2x}`} size={56} color={OR} />
      <TexAt x={820} y={280} align="left" start={L(scene, 3, 0.05)} tex={String.raw`\dfrac{1}{z}=\dfrac{2x}{3x-2}`} size={56} color={OR} />
      <TexAt x={820} y={445} align="left" start={L(scene, 3, 0.45)} tex={String.raw`y=3-\dfrac{2x}{3x-2}`} size={56} color={BL} />
      <TexAt x={60} y={600} align="left" start={L(scene, 4, 0.2)} tex={String.raw`y=\dfrac{9x-6-2x}{3x-2}=\dfrac{7x-6}{3x-2}`} size={56} color={BL} />
      <Svg>
        {edge(0, 1, L(scene, 1, 0.3), OR)}
        {edge(1, 2, L(scene, 3, 0.45), BL)}
        {edge(2, 0, L(scene, 4, 0.6), PU)}
        {nodes.map((n, i) => {
          const o = win(f, L(scene, 0, 0.6));
          return o > 0 ? <g key={i} opacity={o}><circle cx={n.x} cy={n.y} r={56} fill="#fff" stroke={n.c} strokeWidth={8} /><text x={n.x} y={n.y + 2} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={n.c}>{n.l}</text></g> : null;
        })}
      </Svg>
      <Lbl x={1722} y={605} start={L(scene, 0, 0.7)} size={44} color={GR}>keep x</Lbl>
    </>
  );
};

// ============================================================ solution 2: solve
export const Sol2Solve: SceneComponent = ({ scene }) => {
  const e = L(scene, 3, 0);
  return (
    <>
      <Eqs y={110} hl={[[L(scene, 0, 0.5), 0], [L(scene, 1, 0), -1]]} />
      <TexAt x={80} y={280} align="left" start={L(scene, 0, 0.1)} end={e} tex={String.raw`\dfrac{1}{y}=\dfrac{3x-2}{7x-6}`} size={56} color={BL} />
      <TexAt x={80} y={440} align="left" start={L(scene, 0, 0.55)} end={e} tex={String.raw`x+\dfrac{3x-2}{7x-6}=2`} size={56} color={PU} />
      <TexAt x={80} y={620} align="left" start={L(scene, 1, 0.1)} end={e} tex={String.raw`x(7x-6)+3x-2=2(7x-6)`} size={52} />
      <TexAt x={80} y={695} align="left" start={L(scene, 1, 0.4)} end={e} tex={String.raw`7x^2-3x-2=14x-12`} size={52} />
      <TexAt x={80} y={770} align="left" start={L(scene, 1, 0.7)} end={e} tex={String.raw`7x^2-17x+10=0`} size={52} />
      <TexAt x={1470} y={285} start={L(scene, 2, 0.1)} end={e} tex={String.raw`(x-1)(7x-10)=0`} size={56} />
      <Card x={1060} y={415} w={790} h={150} start={L(scene, 2, 0.5)} end={e} border={GR} style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={String.raw`x=1:\;\; y=1,\ z=\dfrac{1}{2}`} size={52} />
      </Card>
      <Card x={1060} y={590} w={790} h={150} start={L(scene, 2, 0.75)} end={e} border={GR} style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={String.raw`x=\dfrac{10}{7}:\;\; y=\dfrac{7}{4},\ z=\dfrac{4}{5}`} size={52} />
      </Card>
      <Card x={260} y={300} w={1400} h={140} start={L(scene, 3, 0.1)} border={PU} style={{ display: 'flex', alignItems: 'center', fontSize: 64 }}>Need only xyz? Multiply the equations.</Card>
      <Card x={260} y={500} w={1400} h={140} start={L(scene, 3, 0.55)} border={BL} style={{ display: 'flex', alignItems: 'center', fontSize: 64 }}>Need x, y and z? Substitute.</Card>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ y: number; h: number; start: number; strike: number; letter: string; expr?: string; val: string; note: React.ReactNode }> = ({ y, h, start, strike, letter, expr, val, note }) => {
  const f = useCurrentFrame();
  const s = ease(f, strike, 12);
  return (
    <Card x={60} y={y} w={1030} h={h} start={start} style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '8px 24px' }}>
      <div style={{ width: 76, height: 76, flex: 'none', borderRadius: '50%', background: C.card, border: `6px solid ${s > 0.5 ? C.red : C.muted}`, color: s > 0.5 ? C.red : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      {expr && <Tex tex={expr} size={50} />}
      <div style={{ position: 'relative', whiteSpace: 'nowrap' }}>
        <Tex tex={val} size={56} />
        {/* strike only the wrong choice value, never the explanation */}
        <div style={{ position: 'absolute', left: -8, top: '50%', width: `${s * 100}%`, height: 8, borderRadius: 4, background: C.red, transform: 'rotate(-6deg)', opacity: 0.85 }} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, lineHeight: 1.2, whiteSpace: 'normal' }}>{note}</div>
    </Card>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BX = [1225, 1410, 1595, 1780], BY = [340, 505];
  const litWin: [number, number][] = [[L(scene, 0, 0.3), L(scene, 1, 0)], [NEVER, NEVER], [L(scene, 2, 0.3), L(scene, 3, 0)], [NEVER, NEVER]];
  const idx = litWin.findIndex(([a, b]) => f >= a && f < b);
  const lit = (i: number) => (idx === 0 ? true : idx === 2 ? i >= 1 && i <= 6 : false);
  return (
    <>
      <TrapCard y={235} h={135} start={L(scene, 0, 0.08)} strike={L(scene, 0, 0.9)} letter="E" expr={String.raw`2\cdot 3\cdot\tfrac{3}{2}=`} val="9" note="xyz + 7 extra terms" />
      <TrapCard y={382} h={135} start={L(scene, 1, 0.08)} strike={L(scene, 1, 0.9)} letter="C" expr={String.raw`2\cdot 3=`} val="6" note="no xyz" />
      <TrapCard y={529} h={135} start={L(scene, 2, 0.08)} strike={L(scene, 2, 0.9)} letter="D" expr={String.raw`2+3+\tfrac{3}{2}=`} val={String.raw`\tfrac{13}{2}`} note="6 middle terms, no xyz" />
      <TrapCard y={676} h={135} start={L(scene, 3, 0.08)} strike={L(scene, 3, 0.9)} letter="A" val="2" note={<Tex tex={String.raw`xyz=2\ \checkmark\quad xyz=\tfrac{1}{2}\ \leftarrow\ \text{missing}`} size={42} />} />
      <Lbl x={1500} y={605} align="center" start={ON0} size={44} color={C.muted}>the 8 terms</Lbl>
      {TILES.map((t, i) => <Tile key={i} cx={BX[t.c]} cy={BY[t.r]} tex={t.tex} col={t.col} lit={lit(i)} start={ON0} w={170} h={145} size={48} />)}
      <TexM x={1500} cy={730} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)} tex={String.raw`\text{all 8 terms}=9`} size={50} color={C.muted} />
      <TexM x={1500} cy={730} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} tex={String.raw`xyz\ \text{isn't here}`} size={50} color={C.muted} />
      <TexM x={1500} cy={730} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} tex={String.raw`\text{only 6 terms, no } xyz`} size={50} color={C.muted} />
    </>
  );
};
const ON0 = -30;

// ============================================================ variant
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    {EQV.map((e, i) => <TexM key={i} x={960} cy={225 + i * 190} start={[L(scene, 0, 0.4), L(scene, 1, 0.1), L(scene, 1, 0.55)][i]} tex={e} size={68} color={EQC[i]} />)}
    <TexM x={960} cy={790} start={L(scene, 2, 0.1)} tex={String.raw`\text{sum of all possible values of } xyz=\ ?`} size={60} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    {EQV.map((e, i) => <TexM key={i} x={600} cy={225 + i * 190} start={-30} tex={e} size={68} color={EQC[i]} />)}
    <Lbl x={80} y={740} start={-30} size={52} weight={700}>Sum of all possible values of <i>xyz</i>?</Lbl>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);
export const VariantA: SceneComponent = ({ scene }) => (
  <>
    <Eqs y={110} eqs={EQV} />
    <TexM x={480} cy={345} start={L(scene, 0, 0.1)} end={L(scene, 4, 0)} tex={`${tc(PU, '1')}\\cdot${tc(BL, '2')}\\cdot${tc(OR, '5')}=10`} size={64} />
    <TexM x={1400} cy={345} start={L(scene, 0, 0.55)} end={L(scene, 4, 0)} tex={`${tc(PU, '1')}+${tc(BL, '2')}+${tc(OR, '5')}=8`} size={64} />
    <TexM x={960} cy={490} start={L(scene, 1, 0.2)} end={L(scene, 4, 0)} tex={String.raw`t+\dfrac{1}{t}+8=10\;\Rightarrow\;t+\dfrac{1}{t}=2`} size={64} />
    <TexM x={960} cy={625} start={L(scene, 2, 0.2)} end={L(scene, 4, 0)} tex={String.raw`t^2+1=2t\;\Rightarrow\;t^2-2t+1=0`} size={64} />
    <TexM x={900} cy={750} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} tex={String.raw`(t-1)^2=0\;\Rightarrow\;t=1`} size={64} />
    <Chip x={1330} y={715} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} color={PU} solid size={52}>only one value</Chip>
    <TexM x={960} cy={290} start={L(scene, 4, 0.05)} end={L(scene, 5, 0)} tex={String.raw`(x,y,z)=(\dfrac{1}{3},\dfrac{3}{2},2)`} size={56} />
    <Card x={160} y={370} w={1600} h={330} start={L(scene, 4, 0.05)} end={L(scene, 5, 0)} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', padding: '10px 50px' }}>
      <R t={L(scene, 4, 0.25)}><Tex tex={String.raw`\dfrac{1}{3}+\dfrac{2}{3}=1`} size={52} color={PU} /><Ok /></R>
      <R t={L(scene, 4, 0.42)}><Tex tex={String.raw`\dfrac{3}{2}+\dfrac{1}{2}=2`} size={52} color={BL} /><Ok /></R>
      <R t={L(scene, 4, 0.59)}><Tex tex={String.raw`2+3=5`} size={52} color={OR} /><Ok /></R>
      <R t={L(scene, 4, 0.78)}><Tex tex={String.raw`xyz=\dfrac{1}{3}\cdot\dfrac{3}{2}\cdot 2=1`} size={52} color={GR} /></R>
    </Card>
    <Card x={120} y={260} w={900} h={210} start={L(scene, 5, 0.05)} border={C.red} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
      <Tex tex={String.raw`1+1=2`} size={80} />
      <span style={{ color: C.red, fontSize: 48 }}>counts 1 twice</span>
      <div style={{ position: 'absolute', left: 20, top: '50%', width: '94%', height: 10, borderRadius: 5, background: C.red, opacity: 0.85 }} />
    </Card>
    <Chip x={1450} y={640} align="center" color={GR} solid size={72} start={L(scene, 5, 0.82)}>sum = 1</Chip>
    <Answer x={1450} y={470} value="1" start={L(scene, 5, 0.82)} chime={CHIME} />
  </>
);

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pills: { x: number; y: number; tex: string; c: string }[] = [
    { x: 960, y: 120, tex: String.raw`\square+\dfrac{1}{\triangle}`, c: PU },
    { x: 1360, y: 360, tex: String.raw`\triangle+\dfrac{1}{\bigcirc}`, c: BL },
    { x: 560, y: 360, tex: String.raw`\bigcirc+\dfrac{1}{\square}`, c: OR },
  ];
  const arrows: [number, number, number, number][] = [[1110, 285, 1300, 350], [1165, 440, 760, 440], [600, 350, 820, 285]];
  return (
    <>
      <Svg>
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={C.muted} /></marker>
        </defs>
        {arrows.map(([a, b, c, d], i) => {
          const p = ease(f, L(scene, 0, 0.25 + 0.12 * i), 14);
          return p > 0 ? <line key={i} x1={a} y1={b} x2={a + (c - a) * p} y2={b + (d - b) * p} stroke={C.muted} strokeWidth={7} strokeLinecap="round" markerEnd="url(#ah)" /> : null;
        })}
      </Svg>
      {pills.map((p, i) => (
        <Card key={i} x={p.x - 190} y={p.y} w={380} h={160} start={L(scene, 0, 0.1 + 0.1 * i)} border={p.c} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={p.tex} size={56} color={p.c} />
        </Card>
      ))}
      <TexM x={960} cy={640} start={L(scene, 0, 0.6)} tex={String.raw`\text{multiply}\ \Rightarrow\ \text{old sums}+\text{product}+\dfrac{1}{\text{product}}`} size={52} />
      <Chip x={620} y={730} start={L(scene, 1, 0.1)} color={GR} solid size={52}>solve for t ✓</Chip>
      <Chip x={1000} y={730} start={L(scene, 1, 0.5)} color={PU} solid size={52}>check it happens ✓</Chip>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
void [EQ, Choices, NEVER];
