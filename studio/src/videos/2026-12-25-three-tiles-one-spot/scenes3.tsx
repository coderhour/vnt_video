import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Check } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, AM, BL, Card, CHIME, Chip, Choices, COLS, Cross, GR, Lbl, ON, OK, PU, RED, Svg, TexAt, Trio, trioLayout, TICK, tc } from './parts';
import { sector } from './scenes1';

const L = at;
const arr = (a: string, b: string) => `${a}\\times${b}\\ \\xrightarrow{+`;

// ============================================================ solution 2: factor pairs for a = 3
export const Sol2Product: SceneComponent = ({ scene }) => {
  const pairs: [string, string][] = [['1\\times36', '(7,\\ 42)'], ['2\\times18', '(8,\\ 24)'], ['3\\times12', '(9,\\ 18)'], ['4\\times9', '(10,\\ 15)'], ['6\\times6', '(12,\\ 12)']];
  return (
    <>
      <TexAt x={100} y={150} start={L(scene, 0, 0.3)} tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{6}`} size={56} />
      <TexAt x={650} y={170} start={L(scene, 1, 0.1)} tex={String.raw`\times\,6bc`} size={56} color={PU} />
      <TexAt x={100} y={290} start={L(scene, 1, 0.55)} tex={String.raw`6c+6b=bc`} size={56} />
      <TexAt x={100} y={385} start={L(scene, 2, 0.12)} tex={String.raw`bc-6b-6c=0`} size={56} />
      <TexAt x={100} y={470} start={L(scene, 2, 0.4)} tex={String.raw`bc-6b-6c+36=36`} size={56} />
      <Ab x={100} y={555} start={L(scene, 2, 0.7)} style={{ border: `6px solid ${OK}`, background: '#fff', borderRadius: 24, padding: '4px 30px' }}>
        <Tex tex={String.raw`(b-6)(c-6)=36`} size={64} />
      </Ab>
      <TexAt x={100} y={690} start={L(scene, 2, 0.85)} tex={String.raw`(b-6)(c-6)=bc-6b-6c+\underbrace{(-6)(-6)}_{36}`} size={48} color={C.muted} />
      <TexAt x={850} y={575} start={L(scene, 3, 0.3)} tex={String.raw`b>6,\ \ c>6`} size={56} color={RED} />
      {pairs.map(([p, t], i) => (
        <TexAt key={i} x={1280} y={170 + i * 115} start={L(scene, 4, 0.2 + 0.12 * i)} tex={`${p}\\ \\xrightarrow{+6}\\ ${t}`} size={52} />
      ))}
    </>
  );
};

// ============================================================ solution 2: a = 4 and wrap-up
export const Sol2Finish: SceneComponent = ({ scene }) => {
  const pairs: [string, string][] = [['1\\times16', '(5,\\ 20)'], ['2\\times8', '(6,\\ 12)'], ['4\\times4', '(8,\\ 8)']];
  return (
    <>
      <TexAt x={1130} y={110} start={L(scene, 0, 0.3)} align="center" tex={String.raw`\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{4}\ \to\ (b-4)(c-4)=16`} size={60} />
      {pairs.map(([p, t], i) => (
        <TexAt key={i} x={150} y={315 + i * 95} start={L(scene, 1, 0.1 + 0.1 * i)} tex={`${p}\\ \\xrightarrow{+4}\\ ${t}`} size={52} />
      ))}
      <TexAt x={1050} y={320} start={L(scene, 1, 0.5)} tex={`${tc(GR, 'a=5:')}\\ (5,\\ 5,\\ 10)`} size={56} />
      <TexAt x={1050} y={415} start={L(scene, 1, 0.65)} tex={`${tc(GR, 'a=6:')}\\ (6,\\ 6,\\ 6)`} size={56} />
      <TexAt x={150} y={610} start={L(scene, 1, 0.8)} tex={String.raw`5+3+1+1=10`} size={64} />
      <Check x={850} y={625} start={L(scene, 1, 0.9)}> </Check>
      <Card x={100} y={710} w={800} h={100} start={L(scene, 2, 0.15)} border={C.line} style={{ display: 'flex', alignItems: 'center' }}>Short list: test each <i style={{ margin: '0 8px' }}>b</i></Card>
      <Card x={980} y={710} w={800} h={100} start={L(scene, 2, 0.5)} border={C.line} style={{ display: 'flex', alignItems: 'center' }}>Long list: factor pairs</Card>
    </>
  );
};

// ============================================================ common traps
const GapZoom: React.FC<{ P: [number, number]; s: number; cx: number; cy: number; r: number; start: number; end: number }> = ({ P, s, cx, cy, r, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  const k = 45, real = s * Math.sin((0.42 * Math.PI) / 180) * k; // gap of the two edges at the end, magnified
  const q: [number, number] = [P[0] + s, P[1]];
  return (
    <Svg>
      <g opacity={o}>
        <circle cx={q[0]} cy={q[1]} r={14} fill="none" stroke={RED} strokeWidth={5} />
        <line x1={q[0] + 14} y1={q[1] - 4} x2={cx - r + 20} y2={cy + r * 0.3} stroke={RED} strokeWidth={3} strokeDasharray="8 8" />
        <clipPath id="gapclip"><circle cx={cx} cy={cy} r={r} /></clipPath>
        <circle cx={cx} cy={cy} r={r} fill="#fff" />
        <g clipPath="url(#gapclip)">
          <line x1={cx - r} y1={cy - real / 2} x2={cx + 40} y2={cy - real / 2} stroke={GR} strokeWidth={9} strokeLinecap="round" />
          <line x1={cx - r} y1={cy + real / 2} x2={cx + 40} y2={cy + real / 2} stroke={AM} strokeWidth={9} strokeLinecap="round" />
          <rect x={cx + 40} y={cy - real / 2} width={0} height={real} />
          <line x1={cx + 60} y1={cy - real / 2} x2={cx + 60} y2={cy + real / 2} stroke={RED} strokeWidth={5} />
        </g>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={RED} strokeWidth={6} />
      </g>
    </Svg>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BOX: [number, number, number, number] = [1000, 170, 560, 400];
  const { s, px, py } = trioLayout([3, 11, 13], BOX);
  const card = (i: number, y: number, tex: string, t: number) => (
    <Card key={i} x={100} y={y} w={780} h={105} start={t} border={RED} bg="#fff5f5" style={{ display: 'flex', alignItems: 'center' }}>
      <Tex tex={tex} size={56} color={RED} />
    </Card>
  );
  const e1 = L(scene, 1, 0.0), e2 = L(scene, 2, 0.0), e4 = L(scene, 4, 0.0);
  return (
    <>
      {card(0, 150, String.raw`\text{A: }5+3=8`, L(scene, 0, 0.3))}
      {card(1, 275, String.raw`\text{B: }10-1=9`, L(scene, 1, 0.3))}
      {card(2, 400, String.raw`\text{D: }10+1=11`, L(scene, 2, 0.3))}
      {card(3, 525, String.raw`\text{E: }10+2=12`, L(scene, 4, 0.3))}
      {/* A: tabs 5 and 6 left out */}
      {[3, 4, 5, 6].map((a, i) => (
        <Ab key={a} x={1000 + i * 205} y={170} start={L(scene, 0, 0.3)} end={e1} style={{ width: 185, height: 66, boxSizing: 'border-box', borderRadius: 18, background: a >= 5 ? '#eef0f4' : GR, color: a >= 5 ? C.muted : '#fff', border: `5px solid ${a >= 5 ? C.line : GR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>
          <i style={{ marginRight: 8 }}>a</i> = {a}
        </Ab>
      ))}
      {f >= L(scene, 0, 0.6) && f < e1 + 8 && <div style={{ opacity: 1 - ease(f, e1, 8) }}><Cross x={1000 + 2 * 205 + 92} y={203} start={L(scene, 0, 0.6)} size={50} /><Cross x={1000 + 3 * 205 + 92} y={203} start={L(scene, 0, 0.7)} size={50} /></div>}
      <Lbl x={1000} y={260} start={L(scene, 0, 0.7)} end={e1} size={44} color={RED}>stopped after a = 4</Lbl>
      {/* B: the three hexagons */}
      <Trio ns={[6, 6, 6]} box={[1000, 230, 760, 400]} grey start={L(scene, 1, 0.25)} end={e2} />
      <Cross x={1380} y={430} start={L(scene, 1, 0.7)} end={e2} size={170} />
      <Lbl x={1380} y={660} start={L(scene, 1, 0.55)} end={e2} size={44} color={RED} align="center">forgot the three hexagons</Lbl>
      {/* D: near miss */}
      <Trio ns={[3, 11, 13]} box={BOX} cols={[GR, PU, AM]} start={L(scene, 2, 0.35)} end={e4} labels={['3', '11', '13']} />
      <GapZoom P={[px, py]} s={s} cx={1700} cy={330} r={125} start={L(scene, 3, 0.2)} end={e4} />
      <TexAt x={1700} y={470} start={L(scene, 3, 0.45)} end={e4} tex={String.raw`\text{gap}\approx0.42^\circ`} size={48} color={RED} align="center" />
      <TexAt x={1000} y={620} start={L(scene, 3, 0.6)} end={e4} tex={String.raw`\dfrac{1}{3}+\dfrac{1}{11}+\dfrac{1}{13}\approx0.501\ne\dfrac{1}{2}`} size={52} />
      {/* E: two repeats */}
      <Chip x={1380} y={260} start={L(scene, 4, 0.3)} color={RED} size={60} align="center">same trio, counted twice</Chip>
      <TexAt x={1000} y={400} start={L(scene, 5, 0.1)} tex={String.raw`(4,5,20)\ \to\ (5,4,20)`} size={56} />
      <TexAt x={1000} y={510} start={L(scene, 5, 0.45)} tex={String.raw`(4,6,12)\ \to\ (6,4,12)`} size={56} />
      <Lbl x={1380} y={650} start={L(scene, 5, 0.65)} size={56} color={RED} align="center">already counted</Lbl>
    </>
  );
};

// ============================================================ variant
const WEDGES = [0, 100, 170, 280, 360];
const Wedges: React.FC<{ cx: number; cy: number; r: number; start: number }> = ({ cx, cy, r, start }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {[0, 1, 2, 3].map((i) => {
        const o = ease(f, start + i * 10, 12);
        const mid = (WEDGES[i] + WEDGES[i + 1]) / 2;
        return (
          <g key={i} opacity={o}>
            <path d={sector(cx, cy, r, WEDGES[i], WEDGES[i + 1])} fill={`${COLS[i]}22`} stroke={COLS[i]} strokeWidth={6} strokeDasharray="16 12" strokeLinejoin="round" />
            <text x={cx + r * 0.62 * Math.cos((mid * Math.PI) / 180)} y={cy - r * 0.62 * Math.sin((mid * Math.PI) / 180)} fontSize={80} fontWeight={900} fill={COLS[i]} textAnchor="middle" dominantBaseline="central">?</text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={10} fill={C.ink} opacity={ease(f, start, 8)} />
    </Svg>
  );
};

export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Wedges cx={620} cy={450} r={300} start={L(scene, 0, 0.35)} />
    <TexAt x={1400} y={250} start={L(scene, 1, 0.2)} align="center" tex={String.raw`(\,?,\ ?,\ ?,\ ?\,)`} size={100} />
    <Lbl x={1400} y={420} start={L(scene, 1, 0.45)} size={52} color={C.muted} align="center">smallest → largest</Lbl>
    <Chip x={1400} y={540} start={L(scene, 1, 0.7)} color={PU} solid size={56} align="center">how many lists?</Chip>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={100} y={150} start={ON} size={50} weight={700} style={{ whiteSpace: 'normal', width: 1050, lineHeight: 1.35 }}>
      FOUR regular polygons fit around a point with no gaps or overlaps. Write their side numbers from smallest to largest. How many different lists are there?
    </Lbl>
    <TexAt x={600} y={470} start={ON} align="center" tex={String.raw`(\,?,\ ?,\ ?,\ ?\,)`} size={100} />
    <Countdown scene={scene} seconds={5} x={1500} y={540} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const e2 = L(scene, 2, 0.0), e3 = L(scene, 3, 0.0), e4 = L(scene, 4, 0.0);
  const FB: [number, number, number, number] = [1150, 300, 700, 500];
  const lists = ['(3,3,4,12)', '(3,3,6,6)', '(3,4,4,6)', '(4,4,4,4)'];
  const f = useCurrentFrame();
  const t1 = L(scene, 4, 0.15), t2 = L(scene, 4, 0.5);
  return (
    <>
      <TexAt x={100} y={134} start={L(scene, 0, 0.15)} end={L(scene, 1, 0)} tex={String.raw`4\times\dfrac{1}{2}-\left(\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}+\dfrac{1}{d}\right)=1`} size={48} />
      <TexAt x={100} y={285} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} tex={String.raw`\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}+\dfrac{1}{d}=2-1=1`} size={48} />
      <TexAt x={100} y={134} start={L(scene, 1, 0)} end={e4} tex={String.raw`\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}+\dfrac{1}{d}=1`} size={48} />
      <TexAt x={100} y={310} start={L(scene, 1, 0.15)} end={e2} tex={String.raw`\dfrac{4}{5}<1\ \to\ a\le4`} size={56} />
      <TexAt x={100} y={500} start={L(scene, 1, 0.6)} end={e2} tex={String.raw`a=4:\ (4,4,4,4)`} size={56} />
      <Trio ns={[4, 4, 4, 4]} box={FB} labels={['4', '4', '4', '4']} start={L(scene, 1, 0.6)} end={e2} />
      <TexAt x={100} y={310} start={L(scene, 2, 0.1)} end={e3} tex={String.raw`1-\dfrac{1}{3}=\dfrac{2}{3}`} size={52} />
      <TexAt x={620} y={310} start={L(scene, 2, 0.3)} end={e3} tex={String.raw`\dfrac{2}{3}-\dfrac{1}{3}=\dfrac{1}{3}`} size={52} />
      <TexAt x={100} y={485} start={L(scene, 2, 0.45)} end={e3} tex={`${tc(PU, '(3,3,4,12)')}\\ \\ ${tc(PU, '(3,3,6,6)')}`} size={52} />
      <TexAt x={100} y={600} start={L(scene, 2, 0.75)} end={e3} tex={String.raw`5:\ \dfrac{1}{3}-\dfrac{1}{5}=\dfrac{2}{15}\ \text{fails}`} size={48} color={C.muted} />
      <Trio ns={[3, 3, 4, 12]} box={FB} labels={['3', '3', '4', '12']} start={L(scene, 2, 0.45)} end={L(scene, 2, 0.7)} />
      <Trio ns={[3, 3, 6, 6]} box={FB} labels={['3', '3', '6', '6']} start={L(scene, 2, 0.7)} end={e3} />
      <TexAt x={100} y={284} start={L(scene, 3, 0.1)} end={e4} tex={String.raw`\dfrac{2}{3}-\dfrac{1}{4}=\dfrac{5}{12}=\dfrac{1}{4}+\dfrac{1}{6}`} size={48} />
      <TexAt x={100} y={435} start={L(scene, 3, 0.25)} end={e4} tex={`${tc(AM, '(3,4,4,6)')}`} size={48} />
      <TexAt x={100} y={530} start={L(scene, 3, 0.5)} end={e4} tex={String.raw`\dfrac{2}{5}<\dfrac{5}{12}`} size={48} color={RED} />
      <Lbl x={460} y={568} start={L(scene, 3, 0.52)} end={e4} size={48} color={RED}>two 5s are too small</Lbl>
      <TexAt x={100} y={680} start={L(scene, 3, 0.75)} end={e4} tex={String.raw`\dfrac{3}{5}<\dfrac{2}{3}`} size={48} color={RED} />
      <Lbl x={460} y={718} start={L(scene, 3, 0.77)} end={e4} size={48} color={RED}>three 5s are too small</Lbl>
      <Trio ns={[3, 4, 4, 6]} box={FB} labels={['3', '4', '4', '6']} start={L(scene, 3, 0.25)} end={e4} />
      <TexAt x={960} y={170} start={t1} align="center" tex={lists.map((l, i) => tc([PU, PU, AM, BL][i], l)).join('\\ \\ ')} size={64} />
      <Ab x={960} y={380} start={t1 + 20} align="center" style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={`${tc(BL, '1')}+${tc(PU, '2')}+${tc(AM, '1')}`} size={110} />
        <span style={{ opacity: ease(f, t2, 10) }}><Tex tex="{}=4" size={110} /></span>
      </Ab>
      <Answer x={960} y={690} value="4" start={L(scene, 4, 0.78)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BX = 900, BW = 900;
  const pcs = [0.46, 0.32, 0.22];
  let acc = 0;
  return (
    <>
      <Trio ns={[4, 8, 8]} box={[60, 150, 720, 620]} labels={['a', 'b', 'c']} arcs={ease(f, L(scene, 0, 0.35), 18)} />
      <TexAt x={1350} y={190} start={L(scene, 0, 0.7)} align="center" tex={String.raw`\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{2}`} size={64} />
      <Svg>
        {pcs.map((w, i) => {
          const x = BX + acc * BW; acc += w;
          const o = ease(f, L(scene, 1, 0.2 + 0.12 * i), 12);
          return <rect key={i} x={x} y={430} width={w * BW} height={80} rx={14} fill={[GR, PU, AM][i]} fillOpacity={0.45} stroke={[GR, PU, AM][i]} strokeWidth={5} opacity={o} />;
        })}
      </Svg>
      <Chip x={1350} y={570} start={L(scene, 1, 0.55)} color={GR} solid size={52} align="center">start small: a ≤ 6</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
