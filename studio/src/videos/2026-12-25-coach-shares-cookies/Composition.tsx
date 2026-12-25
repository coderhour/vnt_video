import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Arrow, Avatar, Badge, Bag, BAGC, BAKED, Brace, Card, CH, Chime, Choices, Chip, Cookie, Cross, CY, Fade, Fig, GRN, KX, L, Lbl, NEVER, O1, ORG, OUT, Ov, Pulse, PUR, QCard, RED, RX, RY, Row, SLUG, T, TICK, Tile, VBrace, VCard, win, OK, INK, type Pt,
} from './parts';

export { SLUG };

const PX = 1060;
const OR = String.raw`\textcolor{#f59e0b}{`;
const red = (s: string) => String.raw`\textcolor{#ef4343}{${s}}`;
const grn = (s: string) => String.raw`\textcolor{#0cc281}{${s}}`;
const org = (s: string) => `${OR}${s}}`;

/** Dashed outline round the four people. */
const People: React.FC<{ start: number; end?: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 188, top: 178, width: 144, height: 622, boxSizing: 'border-box', border: `6px dashed ${PUR}`, borderRadius: 40, opacity: o }} />;
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.1);
  return (
    <>
      <Fig />
      <Bag start={L(scene, 0, 0.4)} />
      <People start={t1} />
      <Lbl x={72} y={400} start={t1 + 10} size={150} color={PUR} weight={900}>?</Lbl>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1720} size={56} frac={96} marks={[L(scene, 0, 0.2), L(scene, 0, 0.62), L(scene, 1, 0.1), L(scene, 1, 0.6)]} />
    <Choices x={100} y={700} w={230} start={(i) => L(scene, 1, 0.7 + 0.06 * i)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.75), b = L(scene, 1, 0.12), c = L(scene, 1, 0.62);
  const n2 = f >= a ? T`\textcolor{#b9791f}{n^2}` : 'n^2';
  const kk = f >= b ? T`\textcolor{#9a6b3f}{k}` : 'k';
  const dn = f >= c ? T`\textcolor{#7b61ff}{n+1}` : 'n+1';
  const tex = T`\dfrac{${n2}+${kk}}{${dn}}`;
  return (
    <>
      <Fig />
      <Bag glow={b} />
      <VBrace y1={206} y2={594} x={770} start={L(scene, 0, 0.1)} />
      <Lbl x={790} y={380} start={L(scene, 0, 0.1)} size={48} color={PUR}>n kids</Lbl>
      <Brace x1={394} x2={726} y={188} start={L(scene, 0, 0.45)} />
      <Lbl x={560} y={120} start={L(scene, 0, 0.45)} size={48} color={PUR} center w={300}>n each</Lbl>
      <Row x={PX + 60} y={110} tex={tex} size={110} start={-99} />
      <People start={c} />
      <Lbl x={PX} y={440} start={c + 6} size={50} color={PUR}>n kids + 1 coach</Lbl>
      <Card x={PX} y={530} w={790} start={L(scene, 2, 0.15)} color={GRN} size={46}>Count each k with exactly 4 team sizes n</Card>
      <Chip x={PX} y={730} start={L(scene, 2, 0.6)} color={PUR} size={44}>nothing left over = integer</Chip>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1270} size={44} frac={72} />
    <Choices x={80} y={520} w={200} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ sol1-share
const Share: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const t3 = l(3, 0.1), t4 = l(4, 0.05);
  const counts = [2, 2, 2, 3];
  return (
    <>
      <Fig lit={[l(0, 0.15), l(0, 0.4), l(0, 0.65)]} litEnd={l(1, 0)} hand={l(1, 0.35)} orange={l(2, 0.25)} />
      <Bag dim={1} />
      <Row x={PX} y={110} tex={T`3 \times 3 = 9`} size={76} start={l(0, 0.75)} />
      {counts.map((c, i) => (
        <Lbl key={i} x={755} y={(i < 3 ? RY[i] : CY) - 32} start={l(2, 0.08 + 0.1 * i)} end={t3} size={56} color={PUR} weight={900}>{c}</Lbl>
      ))}
      <Row x={PX} y={230} tex={T`9 = 4 \times 2 + ${O1}`} size={68} start={l(2, 0.55)} />
      <Lbl x={PX} y={340} start={l(2, 0.35)} size={52} color={ORG}>1 left over</Lbl>
      {/* L3 relabel */}
      <Brace x1={394} x2={726} y={188} start={t3} />
      <Lbl x={560} y={120} start={t3} size={52} color={PUR} center w={300}>n</Lbl>
      <Brace x1={414} x2={586} y={306} start={t3 + 10} up />
      <Lbl x={608} y={296} start={t3 + 10} size={50} color={PUR}>n − 1</Lbl>
      <Lbl x={662} y={218} start={t3 + 4} size={56} color={PUR} weight={900}>1</Lbl>
      <Chip x={PX} y={450} start={l(3, 0.55)} color={GRN} size={44}>same move for any n</Chip>
      {/* L4 coach bracket and equation */}
      <Brace x1={394} x2={726} y={752} start={t4} up={false} />
      <Row x={560} y={762} tex={T`n = (n-1) + ${O1}`} size={52} start={t4} center w={500} />
      <Row x={PX} y={560} tex={T`n^2 = (n+1)(n-1) + ${O1}`} size={58} start={l(4, 0.4)} />
      <Chip x={PX} y={680} start={l(4, 0.75)} color={ORG} size={46}>always 1 left</Chip>
    </>
  );
};

// ============================================================ sol1-left
const Dots: React.FC<{ x: number; y: number; groups: number; per: number; start: number; end?: number }> = ({ x, y, groups, per, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const bw = per * 22 + 10;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 6, opacity: o }}>
      {Array.from({ length: groups }, (_, g) => (
        <div key={g} style={{ width: bw, height: 44, boxSizing: 'border-box', border: `4px solid ${PUR}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, background: '#fff' }}>
          {Array.from({ length: per }, (_, i) => <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: g === 0 && i === per - 1 ? ORG : '#e8b866', border: `3px solid ${OUT}`, boxSizing: 'border-box' }} />)}
        </div>
      ))}
    </div>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const t1 = l(1, 0.05), t2 = l(2, 0.1), t3 = l(3, 0.05), t4 = l(4, 0.05), t5 = l(5, 0.05);
  const P = 1110;
  const small = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <>
      <Fig done orangeGo={{ t: l(0, 0.12), to: [1030, CY] }} />
      <Bag />
      <Lbl x={900} y={560} start={l(0, 0.4)} size={42} color={C.muted} center w={300}>still to share</Lbl>
      <Row x={900} y={768} tex={T`k + ${O1}`} size={64} start={l(0, 0.4)} center w={300} />
      {/* panel */}
      <Row x={P} y={110} tex={T`k + ${O1}`} size={80} start={l(0, 0.45)} end={t1} />
      <Row x={P} y={80} tex={T`\dfrac{k + ${O1}}{n + 1 \text{ people}}`} size={64} start={t1} end={l(1, 0.45)} />
      <Card x={P} y={110} w={740} start={l(1, 0.5)} color={GRN} size={44}>
        <Tex tex="n+1" size={50} /> is a divisor of <Tex tex={T`k+${O1}`} size={50} />
      </Card>
      <Chip x={P} y={235} start={t2} color={PUR} size={44}>Test: k = 7</Chip>
      {small.map((i) => (
        <Cookie key={i} x={P + 40 + i * 82} y={370} r={32} start={t2 + 6 + 4 * i} end={t4} {...(i === 7 ? { orange: -99 } : {})} />
      ))}
      <Row x={P} y={420} tex={T`8:\ 1,\ 2,\ 4,\ 8`} size={60} start={l(2, 0.55)} end={t4} tex2={T`8:\ ${red(T`\cancel{1}`)},\ 2,\ 4,\ 8`} at2={t3} />
      <Lbl x={P} y={520} start={t3 + 10} end={t4} size={48} color={RED}>group of 1 = 0 kids</Lbl>
      {/* L4 regroup */}
      {[[2, 4, '2 people: 4 each'], [4, 2, '4 people: 2 each'], [8, 1, '8 people: 1 each']].map(([g, p, s], i) => (
        <Fade key={i} from={t4 + 10 * i} to={t5}>
          <Lbl x={P} y={370 + 75 * i} start={t4 + 10 * i} size={48} color={PUR}>{s as string}</Lbl>
          <Dots x={1540} y={377 + 75 * i} groups={g as number} per={p as number} start={t4 + 10 * i} end={t5} />
        </Fade>
      ))}
      <Row x={P} y={600} tex={T`\begin{array}{c|ccc} n+1 & 2 & 4 & 8 \\ n & 1 & 3 & 7 \end{array}`} size={48} start={l(4, 0.55)} end={t5} />
      <Chip x={1560} y={660} start={l(4, 0.7)} end={t5} color={GRN} size={42}>3 team sizes</Chip>
      {/* L5 */}
      <Row x={P} y={500} tex={T`4 \text{ divisors} - 1 = 3`} size={56} start={t5} />
      <Row x={P} y={610} tex={T`\mathbf{5} \text{ divisors} - 1 = 4`} size={56} start={l(5, 0.45)} />
      <Ov><Pulse p={[P + 26, 646]} start={l(5, 0.5)} color={GRN} r={44} /></Ov>
    </>
  );
};

// ============================================================ sol1-five
const SX = [360, 660, 960, 1260, 1560];
const SY = 480;
const Slot: React.FC<{ i: number; tex?: string; start: number; color?: string }> = ({ i, tex, start, color = GRN }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: SX[i] - 80, top: SY - 60, width: 160, height: 120, boxSizing: 'border-box', borderRadius: 22, border: `6px ${tex && o > 0 ? 'solid' : 'dashed'} ${tex && o > 0 ? color : '#c8cddb'}`, background: tex && o > 0 ? '#fff' : '#f6f7fb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {tex && o > 0 && <div style={{ opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}><Tex tex={tex} size={60} color={color} /></div>}
    </div>
  );
};
const Arc: React.FC<{ a: number; b: number; start: number; end?: number; color?: string; h?: number }> = ({ a, b, start, end, color = PUR, h }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x1 = SX[a], x2 = SX[b], top = SY - 60 - 10;
  const hh = h ?? 150;
  const d = `M${x1} ${top} C${x1} ${top - hh * 1.3} ${x2} ${top - hh * 1.3} ${x2} ${top}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray="1600" strokeDashoffset={1600 * (1 - ease(f, start, 18))} opacity={o} />;
};
const Loop: React.FC<{ i: number; start: number; end?: number; color?: string }> = ({ i, start, end, color = ORG }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x = SX[i], top = SY - 70;
  return <path d={`M${x - 30} ${top} C${x - 90} ${top - 110} ${x + 90} ${top - 110} ${x + 30} ${top}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray="500" strokeDashoffset={500 * (1 - ease(f, start, 18))} opacity={o} />;
};

const Five: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const t2 = l(2, 0.05), t3 = l(3, 0.05), t4 = l(4, 0.05), t5 = l(5, 0.05);
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const tex = ['1', 'p', 'm', 'q', 'm^2'][i];
        const st = i === 2 ? l(1, 0.4) : l(2, 0.1 + 0.16 * (i === 4 ? 3 : i === 3 ? 2 : i));
        return <Slot key={i} i={i} tex={tex} start={st} color={i === 2 ? ORG : GRN} />;
      })}
      <Ov>
        <Arc a={0} b={4} start={l(0, 0.35)} end={t2} h={150} />
        <Arc a={1} b={3} start={l(0, 0.55)} end={t2} h={90} />
        <Loop i={2} start={l(1, 0.15)} />
      </Ov>
      <Lbl x={960} y={130} start={l(0, 0.7)} end={l(1, 0.5)} size={50} color={PUR} center w={1000}>partners multiply to the number</Lbl>
      <Row x={960} y={130} tex={T`m \times m = m^2`} size={64} start={l(1, 0.6)} center w={600} />
      <Brace x1={SX[0] + 80} x2={SX[2] - 80} y={SY + 100} start={l(2, 0.85)} end={t3} up />
      <Lbl x={810} y={SY + 112} start={l(2, 0.85)} end={t3} size={46} color={PUR} center w={800}>only p between 1 and m</Lbl>
      {/* L3 */}
      <Row x={230} y={620} tex={T`\text{divisors of } m \text{ are on the list: } 1,\ p?,\ m`} size={54} start={t3 + 6} end={t5} tex2={T`\text{divisors of } m:\ 1,\ p,\ m`} at2={t4} />
      <Row x={230} y={720} tex={T`\text{if } m \text{ is prime: } m^2 \text{ has only } 1,\ m,\ m^2`} size={54} start={l(3, 0.5)} end={t4} />
      <Lbl x={1280} y={728} start={l(3, 0.78)} end={t4} size={46} color={RED}>3 divisors, not 5</Lbl>
      <Row x={230} y={720} tex={T`m = p \times p`} size={64} start={l(4, 0.55)} end={t5} />
      <Lbl x={700} y={735} start={l(4, 0.7)} end={t5} size={46} color={ORG}>p pairs with itself</Lbl>
      {/* L5 */}
      <Ov><Pulse p={[(SX[0] + SX[1]) / 2, SY]} start={t5} color={RED} r={50} /></Ov>
      <Lbl x={510} y={SY + 100} start={t5 + 6} size={46} color={RED} center w={700}>nothing here → p is prime</Lbl>
      <Row x={960} y={640} tex={T`m^2 = (p \times p)^2 = p^4`} size={64} start={l(5, 0.45)} center w={900} />
      <Chip x={620} y={745} start={l(5, 0.8)} color={GRN} size={46} solid>exactly 5 divisors → prime⁴</Chip>
    </>
  );
};

// ============================================================ sol1-answer
const Answer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const ys = [270, 390, 510];
  const rows = [T`2^4 = 16`, T`3^4 = 81`, T`5^4 = 625`];
  const ks = [T`k = 15`, T`k = 80`, T`k = 624`];
  const t3 = l(3, 0.1);
  return (
    <>
      <Row x={160} y={130} tex={T`k + ${O1} = p^4 \le 1001`} size={72} start={l(0, 0.45)} />
      {rows.map((r, i) => <Row key={i} x={200} y={ys[i]} tex={r} size={68} start={l(1, 0.04 + 0.34 * i)} />)}
      <Row x={200} y={630} tex={T`7^4 = 2401`} size={68} color={RED} start={l(2, 0.1)} />
      <Lbl x={640} y={640} start={l(2, 0.5)} size={56} color={RED}>{'> 1001'}</Lbl>
      <Ov>
        <line x1={190} y1={668} x2={600} y2={668} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(useCurrentFrame(), l(2, 0.55), 10)} />
      </Ov>
      <Lbl x={570} y={224} start={t3} size={44} color={ORG}>take away 1</Lbl>
      <Ov>
        {ys.map((y, i) => (
          <Arrow key={i} a={[600, y + 36]} b={[800, y + 36]} start={t3 + 8 * i} color={ORG} />
        ))}
      </Ov>
      {ks.map((k, i) => <Row key={i} x={850} y={ys[i]} tex={k} size={68} color={GRN} start={t3 + 10 + 10 * i} />)}
      <Badge x={1640} y={400} value="B  3" start={l(3, 0.85)} size={90} />
      <Chime start={l(3, 0.97)} />
    </>
  );
};

// ============================================================ sol2-divide
const Divide: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const t2 = l(2, 0.35), t3 = l(3, 0.1);
  return (
    <>
      <Row x={200} y={110} tex={T`n^2 - 1 = (n+1)(n-1)`} size={68} start={l(0, 0.4)} />
      <Row x={200} y={235} tex={T`n^2 + k = (n^2 \textcolor{#f59e0b}{-1}) + (k \textcolor{#f59e0b}{+1})`} size={68} start={l(1, 0.3)} />
      <Lbl x={1250} y={255} start={l(1, 0.6)} size={44} color={ORG}>take 1 away, add 1 back</Lbl>
      <Row
        x={200} y={370} size={68} start={l(2, 0.05)}
        tex={T`\dfrac{(n+1)(n-1)}{n+1} + \dfrac{k+1}{n+1}`}
        tex2={T`\dfrac{\cancel{(n+1)}(n-1)}{\cancel{n+1}} + \dfrac{k+1}{n+1}`} at2={t2}
      />
      <Row
        x={200} y={560} size={68} start={l(2, 0.62)}
        tex={T`= (n-1) + \dfrac{k+1}{n+1}`}
        tex2={T`= (n-1) + \dfrac{\textcolor{#f59e0b}{k+1}}{n+1}`} at2={t3}
      />
      <Lbl x={400} y={745} start={t3 + 6} size={44} color={GRN}>integer</Lbl>
      <Lbl x={640} y={745} start={t3 + 16} size={44} color={ORG}>must be an integer</Lbl>
    </>
  );
};

// ============================================================ sol2-count
const Count: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const t4 = l(4, 0), t6 = l(6, 0.05);
  const cols = [460, 800, 1140, 1480];
  const ns = ['1', '3', '7', '15'];
  const res = [T`\dfrac{16}{2} = 8`, T`\dfrac{24}{4} = 6`, T`\dfrac{64}{8} = 8`, T`\dfrac{240}{16} = 15`];
  return (
    <>
      <Fade from={-99} to={t4}>
        <Row x={100} y={110} tex={T`4 \text{ values of } n + \text{the divisor } 1 = 5`} size={56} start={l(0, 0.2)} />
        <Chip x={100} y={215} start={l(0, 0.55)} color={PUR} size={46}>each exponent + 1, then multiply</Chip>
        <Row x={100} y={330} tex={T`p^t`} size={72} start={l(1, 0.2)} />
        <Row x={300} y={340} tex={T`0,\ 1,\ \ldots,\ t`} size={60} start={l(1, 0.4)} />
        <Lbl x={100} y={440} start={l(1, 0.65)} size={46} color={GRN}>t + 1 choices</Lbl>
        <Row x={100} y={520} tex={T`(t+1) = 5`} size={68} start={l(2, 0.25)} />
        <Lbl x={100} y={620} start={l(2, 0.55)} size={44} color={PUR}>5 is prime: 5 = 5 × 1 only</Lbl>
        <Row x={100} y={700} tex={T`t = 4`} size={68} start={l(3, 0.15)} />
        <Row x={380} y={700} tex={T`p^4:\ 16,\ 81,\ 625`} size={60} start={l(3, 0.55)} />
      </Fade>
      <Fade from={t4} to={t6}>
        <Chip x={300} y={125} start={l(4, 0.1)} color={PUR} size={52}>k = 15</Chip>
        <Row x={300} y={225} tex={T`\dfrac{n^2+15}{n+1}`} size={72} start={l(4, 0.35)} />
        {cols.map((x, i) => <Lbl key={i} x={x} y={440} start={l(4, 0.5 + 0.1 * i)} size={56} color={PUR} center w={200}>{`n = ${ns[i]}`}</Lbl>)}
        {cols.map((x, i) => (
          <Fade key={i} from={l(5, 0.04 + 0.22 * i)}>
            <Row x={x} y={540} tex={res[i]} size={56} start={l(5, 0.04 + 0.22 * i)} center w={320} />
            <Lbl x={x} y={700} center w={200} start={l(5, 0.12 + 0.22 * i)} size={64} color={OK}>✓</Lbl>
          </Fade>
        ))}
      </Fade>
      <Fade from={t6}>
        <Card x={430} y={190} w={1060} start={t6 + 6} color={GRN} size={64}>algebra = speed</Card>
        <Card x={430} y={420} w={1060} start={l(6, 0.55)} color={PUR} size={64}>cookies = why</Card>
      </Fade>
    </>
  );
};

// ============================================================ traps
const X0 = 920;
const SLOT = (i: number) => X0 + (i - 1) * 160;
const TileRow: React.FC<{ from: number; to?: number; ids: number[]; hotIdx?: Record<number, number>; dashedAt?: number; hotSixth?: number; y?: number }> = ({ from, to, ids, hotIdx = {}, dashedAt, y = 190 }) => {
  const vals: Record<number, string> = { 1: '1', 2: '16', 3: '81', 4: '256', 5: '625', 6: '1296' };
  return (
    <>
      {ids.map((i, j) => <Tile key={i} x={SLOT(i)} y={y} w={150} top={`${i}^4`} bot={vals[i]} start={from + 4 * j} end={to} hot={hotIdx[i]} color={C.line} />)}
      {dashedAt !== undefined && <Tile x={SLOT(dashedAt)} y={y} w={150} top="" start={from} end={to} dashed color="#c8cddb" fill="#f6f7fb" />}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const [a, b, c, d, e, g, h] = [0, 1, 2, 3, 4, 5, 6].map((i) => l(i));
  const BIG = (txt: string, s: number, en?: number) => <Chip x={100} y={130} start={s} end={en} color={RED} solid size={64}>{txt}</Chip>;
  return (
    <>
      {BIG('4 divisors?', a, b)}
      <Row x={100} y={280} tex={T`8:\ ${red(T`\cancel{1}`)},\ 2,\ 4,\ 8`} size={64} start={l(0, 0.45)} end={b} />
      <Row x={100} y={400} tex={T`\text{only 3 values of } n`} size={60} start={l(0, 0.7)} end={b} color={RED} />
      {BIG('D   5', b, e)}
      <Fade from={b} to={e}>
        <TileRow from={b} ids={[1, 2, 3, 4, 5]} hotIdx={{ 1: c, 4: d }} />
        <Lbl x={X0} y={375} start={l(1, 0.7)} size={52} color={RED}>count: 5</Lbl>
        <Row x={100} y={300} tex={T`k + ${O1} = 1 \to k = 0`} size={58} start={c + 10} end={d} color={RED} />
        <Lbl x={100} y={400} start={c + 24} end={d} size={46} color={RED}>k starts at 1</Lbl>
        <Row x={100} y={300} tex={T`256 = 2^8`} size={58} start={d + 10} />
        <Row x={100} y={390} tex={T`\to 8 + 1 = 9 \text{ divisors}`} size={58} start={d + 24} />
      </Fade>
      {BIG('C   4', e, g)}
      <Fade from={e} to={g}>
        <TileRow from={e} ids={[2, 3, 4, 5]} hotIdx={{ 4: e + 8 }} />
        <Lbl x={X0} y={375} start={e + 20} size={52} color={RED}>count: 4</Lbl>
      </Fade>
      {BIG('A   2', g, h)}
      <Fade from={g} to={h}>
        <TileRow from={g} ids={[3, 5]} dashedAt={2} />
        <Lbl x={SLOT(2)} y={375} start={g + 14} size={50} color={RED}>2 is prime!</Lbl>
        <Lbl x={X0} y={450} start={g + 24} size={52} color={RED}>count: 2</Lbl>
      </Fade>
      {BIG('E   6', h)}
      <Fade from={h}>
        <TileRow from={h} ids={[1, 2, 3, 4, 5, 6]} hotIdx={{ 6: h + 14 }} />
        <Lbl x={SLOT(6) - 40} y={375} start={h + 20} size={52} color={RED}>{'> 1001'}</Lbl>
      </Fade>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={150} y={140} w={1620} size={56} frac={90} m200={L(scene, 0, 0.55)} m2={L(scene, 1, 0.45)} ask={L(scene, 1, 0.1)} />
    <Chip x={700} y={600} start={L(scene, 1, 0.8)} color={GRN} size={52}>How many k?</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={110} w={1270} size={44} frac={70} m200={-99} m2={-99} ask={-99} />
    <Chip x={80} y={520} start={-99} color={GRN} size={52}>How many k?</Chip>
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VA: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const sq = [[2, '4'], [3, '9'], [5, '25'], [7, '49'], [11, '121'], [13, '169']] as const;
  const kx = [160, 330, 500, 670, 840, 1030];
  const ks = ['3', '8', '24', '48', '120', '168'];
  return (
    <>
      <Row x={200} y={110} tex={T`2 + 1 = 3 \text{ divisors of } k + ${O1}`} size={64} start={l(0, 0.3)} />
      {(['1', 'p', 'p^2'] as const).map((t, i) => (
        <Tile key={t} x={500 + 330 * i} y={260} w={200} h={150} top={t} start={l(1, 0.12 + 0.14 * i)} color={i === 1 ? ORG : GRN} />
      ))}
      <Ov>
        {(() => {
          const g = ease(useCurrentFrame(), l(1, 0.4), 16);
          const x = 930;
          return g > 0 ? <path d={`M${x - 40} 252 C${x - 100} 190 ${x + 100} 190 ${x + 40} 252`} fill="none" stroke={ORG} strokeWidth={7} strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - g)} /> : null;
        })()}
      </Ov>
      <Lbl x={930} y={425} start={l(1, 0.6)} size={46} color={ORG} center w={400}>p prime</Lbl>
      {sq.map(([p, v], i) => (
        <Tile key={p} x={130 + 215 * i} y={490} w={190} h={150} top={`${p}^2`} bot={v} start={i < 4 ? l(2, 0.12 + 0.2 * i) : l(3, 0.05 + 0.2 * (i - 4))} color={GRN} />
      ))}
      <Tile x={130 + 215 * 6} y={490} w={250} h={150} top={T`17^2`} bot="289" start={l(3, 0.5)} color={RED} hot={l(3, 0.6)} />
      <Lbl x={1460} y={655} start={l(3, 0.62)} size={46} color={RED}>{'> 201'}</Lbl>
      <Lbl x={140} y={680} start={l(4, 0.1)} size={44} color={ORG}>take away 1</Lbl>
      {kx.map((x, i) => (
        <Row key={i} x={x} y={740} tex={`${ks[i]}${i < 5 ? ',' : ''}`} size={64} color={GRN} start={l(4, 0.12 + 0.1 * i)} />
      ))}
      <Chip x={1330} y={745} start={l(4, 0.8)} color={OK} size={48} solid>6 values of k</Chip>
      <Chime start={l(4, 0.97)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const f = useCurrentFrame();
  const pul = 1 + 0.08 * Math.max(0, Math.sin((f - l(0, 0.5)) / 5)) * (f > l(0, 0.5) ? 1 : 0);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pul})`, transformOrigin: '50% 25%' }}>
        <Row x={960} y={140} center w={1800} tex={T`\dfrac{n^2+k}{n+1} = (n-1) + \dfrac{\textcolor{#f59e0b}{k+1}}{n+1}`} size={84} start={l(0, 0.15)} />
      </div>
      <Chip x={420} y={480} start={l(1, 0.1)} color={PUR} size={56}>n + 1 divides k + 1</Chip>
      <Row x={420} y={620} tex={T`${red(T`\cancel{1}`)},\ p,\ p^2,\ p^3,\ p^4`} size={72} start={l(1, 0.5)} />
      <Lbl x={1260} y={640} start={l(1, 0.75)} size={52} color={GRN}>4 allowed</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-share': Share,
  'sol1-left': Left,
  'sol1-five': Five,
  'sol1-answer': Answer,
  'sol2-divide': Divide,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: 3 rows of 3 cookies, a closed bag "k", 3 kids + the coach round them, one "?". No answer. */
export const Thumb: React.FC = () => {
  const cx = [200, 320, 440], cy = [120, 250, 380];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Fair</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Share?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640, transform: 'scale(0.98)', transformOrigin: 'center' }}>
        {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <Cookie key={`${r}${c}`} x={cx[c]} y={cy[r]} r={52} />))}
        {[0, 1, 2].map((r) => <Avatar key={r} x={62} y={cy[r]} />)}
        <Avatar x={582} y={250} coach />
        <Bag x={320} y={555} scale={1.1} />
        <div style={{ position: 'absolute', left: 320 - 52, top: 250 - 56, width: 104, height: 112, borderRadius: 56, background: '#fff', border: `8px solid ${PUR}`, color: PUR, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.18)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};
void [Cross, Card, CH, Chime, Choices, Arrow, KX, RX, RY, NEVER, GRN, BAGC, BAKED, OUT, INK, red, grn, org, Avatar, VBrace];
export type { Pt };
