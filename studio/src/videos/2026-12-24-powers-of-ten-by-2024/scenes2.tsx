import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SignOff } from '../../lib/Brand';
import { at } from '../../lib/Explainer';
import { BL, Box, INK, Card, CHIME, GR, L, OR, PillW, RD, Runner, Sfx, Svg, TE, TICK, Trail, VI, W, X, type Mode } from './parts';

const SOFT_T = 'rgba(12,194,129,0.14)';
const SOFT_V = 'rgba(123,97,255,0.14)';

// ============================================================ s2-gap
export const S2Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = L(scene, 1, 0);
  const cancel = L(scene, 1, 0.5);
  const e2 = L(scene, 2, 0);
  const cx = ease(f, cancel, 14);
  return (
    <>
      <Box cx={560} cy={270} w={360} h={160} a={L(scene, 0, 0.3)} b={e1} tex="10^a" size={90} />
      <Box cx={1360} cy={270} w={360} h={160} a={L(scene, 0, 0.5)} b={e1} tex="10^b" size={90} />
      <W x={960} y={430} a={L(scene, 0, 0.7)} b={e1} size={66} center>same remainder?</W>
      {/* bars: equal leftovers cancel */}
      <X x={60} y={170} tex="10^a" size={52} a={e1 + 4} b={e2} />
      <X x={60} y={330} tex="10^b" size={52} a={e1 + 8} b={e2} />
      {range(3).map((k) => <Box key={k} cx={380 + 260 * k} cy={215} w={250} h={100} a={e1 + 6 + k * 5} b={e2} text="2024" size={44} fill={SOFT_T} border={TE} />)}
      <Box cx={1135} cy={215} w={110} h={100} a={e1 + 24} b={cancel} fill="rgba(60,131,246,0.16)" border={BL} text="" />
      {range(5).map((k) => (
        <Box key={k} cx={380 + 260 * k} cy={375} w={250} h={100} a={e1 + 10 + k * 5} b={e2} text="2024" size={44} fill={k < 3 && cx > 0.5 ? '#eef0f6' : SOFT_T} border={k < 3 && cx > 0.5 ? '#c5cad6' : TE} color={k < 3 && cx > 0.5 ? '#b8bfce' : INK} />
      ))}
      <Box cx={1695} cy={375} w={110} h={100} a={e1 + 34} b={cancel} fill="rgba(60,131,246,0.16)" border={BL} text="" />
      <W x={1135} y={265} a={e1 + 30} b={cancel} size={40} color={BL} center>same</W>
      <W x={1695} y={425} a={e1 + 38} b={cancel} size={40} color={BL} center>same</W>
      <PillW x={960} y={500} a={L(scene, 1, 0.7)} b={e2} color={TE} size={50} center>difference = whole copies</PillW>
      <X x={140} y={170} tex="100000-100=99900=100\times999" size={72} a={e2 + 6} />
      <X x={140} y={310} tex="\text{bigger}-\text{smaller}=\text{smaller}\times\textcolor{#7b61ff}{99\ldots9}" size={64} a={L(scene, 3, 0.35)} />
      <X x={140} y={460} tex="10^5-10^2=10^2\times\underbrace{\textcolor{#7b61ff}{999}}_{\text{3 nines}}" size={64} a={L(scene, 4, 0.1)} />
      <X x={1200} y={600} tex="5-2=3" size={72} a={L(scene, 4, 0.55)} />
    </>
  );
};

// ============================================================ s2-split
export const S2Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, L(scene, 1, 0.45), 24);
  const y8 = 215 + (465 - 215) * mv;
  return (
    <>
      <X x={110} y={170} tex="2024=" size={84} a={L(scene, 0, 0.1)} />
      <Box cx={600} cy={y8} w={170} h={110} a={L(scene, 0, 0.3)} text="8" size={72} border={OR} />
      <W x={735} y={170} a={L(scene, 0, 0.4)} size={84} center>×</W>
      <Box cx={870} cy={215} w={170} h={110} a={L(scene, 0, 0.5)} text="11" size={72} border={VI} />
      <W x={1005} y={170} a={L(scene, 0, 0.6)} size={84} center>×</W>
      <Box cx={1140} cy={215} w={170} h={110} a={L(scene, 0, 0.7)} text="23" size={72} border={VI} />
      <Box cx={600} cy={215} w={170} h={110} a={L(scene, 1, 0.5)} dashed border="#c5cad6" text="" />
      <Box cx={600} cy={465} w={500} h={170} a={L(scene, 1, 0.1)} dashed border={OR} text="" fill="rgba(245,158,11,0.06)" />
      <Box cx={1320} cy={465} w={500} h={170} a={L(scene, 1, 0.1)} dashed border={VI} text="" fill={SOFT_V} />
      <W x={600} y={560} a={L(scene, 1, 0.2)} size={44} color={OR} center>smaller power</W>
      <W x={1320} y={400} a={L(scene, 1, 0.2)} size={72} color={VI} center>99…9</W>
      <PillW x={1320} y={560} a={L(scene, 1, 0.3)} color={VI} size={44} center>odd</PillW>
      <X x={140} y={620} tex="10\div8\to\text{leaves }2" size={56} color={OR} a={L(scene, 2, 0.05)} b={L(scene, 3, 0)} />
      <X x={140} y={710} tex="100\div8\to\text{leaves }4" size={56} color={OR} a={L(scene, 2, 0.25)} b={L(scene, 3, 0)} />
      <PillW x={1000} y={665} a={L(scene, 2, 0.55)} b={L(scene, 3, 0)} color={RD} size={48}>never match</PillW>
      <X x={140} y={620} tex="1000=8\times125" size={60} color={TE} a={L(scene, 3, 0.05)} />
      <W x={640} y={625} a={L(scene, 3, 0.1)} size={60} color={TE}>✓</W>
      <X x={140} y={720} tex="10000=10\times1000\;\checkmark,\;\dots" size={56} color={TE} a={L(scene, 3, 0.45)} />
    </>
  );
};

// ============================================================ s2-eleven
export const S2Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, L(scene, 0, 0.55), 26);
  const lx = (a: number, b: number) => a + (b - a) * mv;
  const ly = 470;
  const Row: React.FC<{ y: number; a: number; label: string; parts: [string, string][]; over?: string }> = ({ y, a, label, parts, over }) => (
    <>
      <X x={110} y={y} tex={label} size={56} a={a} />
      {parts.map(([t, c], i) => <Box key={i} cx={470 + i * 190} cy={y + 36} w={170} h={80} a={a + 4 + i * 5} text={t} size={52} fill={c === 'r' ? 'rgba(239,67,67,0.12)' : SOFT_V} border={c === 'r' ? RD : VI} color={c === 'r' ? RD : INK} />)}
      {over && <W x={830} y={y + 4} a={a + 18} size={44} color={RD}>{over}</W>}
    </>
  );
  return (
    <>
      <X x={110} y={150} tex="10^a=2\cdots2\times5\cdots5" size={68} a={L(scene, 0, 0.1)} />
      <Box cx={1320} cy={ly} w={520} h={170} a={L(scene, 0, 0.35)} dashed border={VI} text="" fill={SOFT_V} />
      <W x={1320} y={ly - 150} a={L(scene, 0, 0.35)} size={44} color={VI} center>99…9</W>
      <Box cx={lx(520, 1210)} cy={ly} w={150} h={100} a={L(scene, 0, 0.3)} text="11" size={64} border={VI} />
      <Box cx={lx(720, 1430)} cy={ly} w={150} h={100} a={L(scene, 0, 0.4)} text="23" size={64} border={VI} />
      <X x={110} y={560} tex="99=9\times11" size={56} a={L(scene, 1, 0.1)} />
      <Row y={640} a={L(scene, 1, 0.3)} label="9999" parts={[['99', 'v'], ['99', 'v']]} />
      <W x={830} y={640} a={L(scene, 1, 0.4)} size={60} color={TE}>✓</W>
      <Row y={730} a={L(scene, 1, 0.6)} label="999" parts={[['99', 'v'], ['9', 'r']]} over="left over" />
      <PillW x={1560} y={640} a={L(scene, 2, 0.3)} color={VI} size={50} center>÷11: gap even</PillW>
    </>
  );
};

// ============================================================ s2-twentythree
const T23 = [10, 8, 11, 18, 19, 6, 14, 2, 20, 16, 22, 13, 15, 12, 5, 4, 17, 9, 21, 3, 7, 1];
export const S2T23: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tx = (j: number) => 290 + 134 * j;
  const ap = (k: number) => {
    if (k < 3) return L(scene, 1, 0.12 + k * 0.17);
    if (k < 11) return L(scene, 1, 0.74 + (k - 3) * 0.03);
    return L(scene, 3, 0.02 + (k - 11) * 0.05);
  };
  const lit22 = L(scene, 2, 0.15);
  const lit1 = L(scene, 4, 0.05);
  const tiles = T23.map((n, k) => {
    const j = k % 11;
    const y = k < 11 ? 400 : 580;
    const hot = (k === 10 && f >= lit22) || (k === 21 && f >= lit1);
    const g = k === 10 ? lit22 : lit1;
    return (
      <div key={k}>
        <Box cx={tx(j)} cy={y} w={104} h={84} a={ap(k)} text={String(n)} size={48} border={hot ? VI : C.line} fill={hot ? SOFT_V : C.card} glow={hot ? g : undefined} />
        <W x={tx(j)} y={k < 11 ? 318 : 628} a={ap(k) + 4} size={30} color={C.muted} center>{k + 1}</W>
      </div>
    );
  });
  const link = (j: number) => L(scene, 3, 0.62 + j * 0.025);
  return (
    <>
      <X x={110} y={125} tex="10^k\;\to\;\text{leaves }1" size={56} a={L(scene, 0, 0.12)} />
      <X x={110} y={205} tex="10^k-1=\textcolor{#7b61ff}{99\ldots9}\;\text{ is a multiple of }23" size={52} a={L(scene, 0, 0.5)} />
      {tiles}
      <X x={160} y={640} tex="10\times10=100=4\times23+8" size={52} a={L(scene, 1, 0.3)} b={L(scene, 2, 0)} />
      <X x={160} y={720} tex="8\times10=80=3\times23+11" size={52} a={L(scene, 1, 0.5)} b={L(scene, 2, 0)} />
      <X x={160} y={640} tex="22\\times10=220=9\\times23+13" size={52} a={L(scene, 3, 0.05)} b={L(scene, 3, 0.6)} />
      <X x={160} y={720} tex="13=23-10" size={52} a={L(scene, 3, 0.25)} b={L(scene, 3, 0.6)} />
      <X x={460} y={640} tex="22=23-1" size={64} a={lit22} b={L(scene, 3, 0)} />
      <PillW x={1100} y={655} a={lit22 + 6} b={L(scene, 3, 0)} color={VI} size={46}>step 11</PillW>
      <Svg>
        {range(11).map((j) => {
          const p = ease(f, link(j), 10);
          return p > 0 ? <line key={j} x1={tx(j)} y1={446} x2={tx(j)} y2={534} stroke={VI} strokeWidth={5} strokeDasharray="8 8" opacity={p} /> : null;
        })}
      </Svg>
      <W x={960} y={690} a={link(0)} b={L(scene, 4, 0)} size={46} color={VI} center>each pair: sum 23</W>
      <PillW x={620} y={690} a={lit1 + 4} color={VI} size={44} center>step 22: first 1</PillW>
      <PillW x={1320} y={690} a={L(scene, 4, 0.5)} color={VI} size={50} center>÷23: gap = 22, 44, 66, …</PillW>
    </>
  );
};

// ============================================================ s2-answer
export const S2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, L(scene, 0, 0.55), 26);
  const mode = (k: number): Mode => (k >= 2 ? 't' : 'o');
  const e1 = L(scene, 1, 0);
  return (
    <>
      <PillW x={560 + (960 - 560) * m} y={470} a={L(scene, 0, 0.1)} b={L(scene, 0, 0.62) + 14} color={VI} size={60} center>gap even</PillW>
      <PillW x={1360 + (960 - 1360) * m} y={470} a={L(scene, 0, 0.3)} b={L(scene, 0, 0.62) + 14} color={VI} size={60} center>gap 22, 44, …</PillW>
      <PillW x={960} y={470} a={L(scene, 0, 0.65)} b={e1} color={VI} size={76} center>gap 22</PillW>
      <Trail ap={() => e1 + 4} mode={mode} tf="translate(400px,-25px) scale(0.6)" op={ease(f, e1, 12)} close={-99} />
      <PillW x={520} y={440} a={L(scene, 1, 0.2)} color={TE} size={60} center>loop 22</PillW>
      <W x={820} y={430} a={L(scene, 1, 0.35)} size={68} center>+</W>
      <PillW x={1090} y={440} a={L(scene, 1, 0.45)} color={OR} size={60} center>10, 100</PillW>
      <X x={1340} y={420} tex="=24" size={84} color={GR} a={L(scene, 1, 0.65)} />
      {f >= L(scene, 1, 0.8) && <W x={1600} y={420} a={L(scene, 1, 0.8)} size={90} color={GR}>✓</W>}
      <Sfx src={CHIME} a={L(scene, 1, 1)} />
      <Card x={380} y={610} w={1160} h={150} a={L(scene, 2, 0.1)} border={VI}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>
          Long loop? Use the <span style={{ color: VI, marginLeft: 16 }}>nines</span>.
        </div>
      </Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mode = (k: number): Mode => (k >= 2 ? 't' : 'o');
  const row = (y: number, a: number, letter: string, tex: string, tag?: string, tagX = 820) => (
    <>
      <W x={90} y={y} a={a} size={64} color={C.muted}>{letter}</W>
      <X x={190} y={y - 4} tex={tex} size={64} color={RD} a={a} />
      {tag && <W x={tagX} y={y + 6} a={a + 10} size={46} color={RD}>{tag}</W>}
    </>
  );
  const g100 = L(scene, 2, 0.5);
  return (
    <>
      <Trail ap={() => -99} mode={mode} op={0.55} close={-99} tf="translate(400px,-25px) scale(0.6)" cross={L(scene, 0, 0.45)} crossEnd={L(scene, 1, 0)} glow={(k) => (k === 1 ? g100 : -999)} />
      <Runner start={L(scene, 3, 0.25)} dur={L(scene, 3, 0.75) - L(scene, 3, 0.25)} laps={2} tf="translate(400px,-25px) scale(0.6)" />
      {row(400, L(scene, 0, 0.1), 'A', '22', 'forgot 10 and 100', 400)}
      {row(500, L(scene, 1, 0.1), 'B', '22+1=23')}
      {row(600, L(scene, 3, 0.15), 'D', '2\\times22=44', '2 laps', 640)}
      {row(700, L(scene, 4, 0.15), 'E', '44+2=46')}
      <Card x={1010} y={450} w={830} h={290} a={L(scene, 2, 0.35)} border={OR}>
        <div style={{ position: 'absolute', left: 40, top: 20 }}><Tex tex="100=4\times25" size={56} /></div>
        <div style={{ position: 'absolute', left: 40, top: 100 }}><Tex tex="100=8\times12+4" size={56} /></div>
        <div style={{ position: 'absolute', left: 40, top: 190, fontSize: 44, fontWeight: 800, color: OR }}>stays outside the loop</div>
      </Card>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ scene: Scene; live?: boolean }> = ({ scene, live = true }) => {
  const f = useCurrentFrame();
  const a = live ? L(scene, 0, 0.05) : -99;
  const p = ease(f, a, 14);
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 600, lineHeight: 1.3, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
      <div>How many different remainders appear when</div>
      <div style={{ textAlign: 'center', padding: '6px 0' }}><Tex tex="10,\;10^2,\;10^3,\;\dots" size={60} /></div>
      <div>are divided by 1232?</div>
    </div>
  );
};
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} />
    <X x={80} y={500} tex="1232=16\times7\times11" size={84} a={L(scene, 1, 0.3)} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} live={false} />
    <X x={80} y={500} tex="1232=16\times7\times11" size={84} a={-99} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VW = [3, 2, 6, 4, 5, 1];
const V_TR = [
  { n: 10, o: true }, { n: 100, o: true }, { n: 1000, o: true },
  { n: 144 }, { n: 208 }, { n: 848 }, { n: 1088 }, { n: 1024 }, { n: 384 },
];
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e4 = L(scene, 4, 0);
  const vx = (k: number) => (k < 3 ? 190 + 150 * k : 760 + 140 * (k - 3));
  return (
    <>
      <X x={90} y={125} tex="16=2\times2\times2\times2" size={56} a={L(scene, 0, 0.1)} b={e4} />
      <X x={90} y={205} tex="10000=16\times625" size={56} a={L(scene, 0, 0.55)} b={e4} />
      {[10, 100, 1000].map((n, i) => <Box key={n} cx={1000 + 190 * i} cy={165} w={170} h={90} a={L(scene, 1, 0.25 + i * 0.2)} b={e4} text={String(n)} size={46} fill={OR} border={OR} color="#3a2a00" />)}
      <PillW x={1270} y={285} a={L(scene, 1, 0.8)} b={e4} color={OR} size={46} center>3 in front</PillW>
      <PillW x={400} y={340} a={L(scene, 2, 0.1)} b={e4} color={VI} size={50} center>÷11: gap even</PillW>
      {VW.map((n, i) => <Box key={i} cx={260 + 170 * i} cy={500} w={130} h={96} a={L(scene, 2, 0.4 + i * 0.09)} b={e4} text={String(n)} size={56} fill={C.card} border={VI} />)}
      <PillW x={1550} y={500} a={L(scene, 3, 0.1)} b={e4} color={VI} size={50} center>÷7: gap 6</PillW>
      <PillW x={1550} y={600} a={L(scene, 3, 0.45)} b={e4} color={TE} size={56} center>loop = 6</PillW>
      <Svg>
        {ease(f, e4 + 40, 14) > 0 && (
          <g opacity={ease(f, e4 + 40, 14)} stroke={BL} strokeWidth={7} fill="none" strokeLinecap="round">
            <path d={`M${vx(8)} 400 V455 H${vx(3)} V402`} />
            <polygon points={`${vx(3)},398 ${vx(3) - 11},418 ${vx(3) + 11},418`} fill={BL} stroke="none" />
          </g>
        )}
      </Svg>
      {V_TR.map((c, k) => <Box key={k} cx={vx(k)} cy={340} w={112} h={84} a={e4 + k * 4} text={String(c.n)} size={38} fill={c.o ? OR : TE} border={c.o ? OR : TE} color={c.o ? '#3a2a00' : '#fff'} />)}
      <X x={380} y={520} tex="3840-3\times1232=144" size={64} a={e4 + 40} />
      <X x={380} y={640} tex="6+3=9" size={96} color={GR} a={L(scene, 4, 0.55)} />
      <Sfx src={CHIME} a={L(scene, 4, 1)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = ease(f, L(scene, 0, 0.1), 20);
  const n = 10;
  return (
    <>
      <Svg>
        <circle cx={1200} cy={430} r={190} fill="none" stroke={TE} strokeWidth={22} opacity={r} />
        {range(n).map((i) => {
          const a = ((i / n) * 360 - 90) * (Math.PI / 180);
          return <circle key={i} cx={1200 + 190 * Math.cos(a)} cy={430 + 190 * Math.sin(a)} r={20} fill={TE} opacity={r} />;
        })}
        {ease(f, L(scene, 1, 0.1), 16) > 0 && (
          <g opacity={ease(f, L(scene, 1, 0.1), 16)} stroke={OR} strokeWidth={7} strokeLinecap="round" fill={OR}>
            <line x1={580} y1={430} x2={970} y2={430} />
            <polygon points="1000,430 970,414 970,446" />
          </g>
        )}
      </Svg>
      <W x={1200} y={395} a={L(scene, 0, 0.2)} size={52} color={TE} center>loop length</W>
      <Box cx={260} cy={430} w={170} h={100} a={L(scene, 1, 0.1)} text="10" size={56} fill={OR} border={OR} color="#3a2a00" />
      <Box cx={460} cy={430} w={170} h={100} a={L(scene, 1, 0.25)} text="100" size={56} fill={OR} border={OR} color="#3a2a00" />
      <PillW x={400} y={520} a={L(scene, 1, 0.4)} color={OR} size={50} center>+ early ones</PillW>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
