import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Choices } from '../../lib/ui';
import { Badge, Bracket, Capsule, Card, Chip, Coin, EX, Eq, Fade, Flag, Flame, GRN, HC, L, Lbl, ORG, PUR, RED, Row, SLUG, Shot, TICK, TC, X10, X9, pulse, win } from './parts';

export { SLUG };

const eq = String.raw;
const Hl: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const p = ease(useCurrentFrame(), a, 18);
  return <span style={{ backgroundImage: 'linear-gradient(rgba(12,194,129,0.28), rgba(12,194,129,0.28))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>{children}</span>;
};
const CH = ['1', eq`\dfrac98`, eq`\dfrac54`, eq`\dfrac32`, eq`\dfrac94`].map((t) => <Tex key={t} tex={t} size={60} />);
const hit = (i: number) => EX[i - 1] === 'H';

// ================================================================== intro
const IY = 330;
export const Intro: SceneComponent = ({ scene }) => (
  <>
    {range(10).map((i) => <Shot key={i} cx={X10(i + 1)} cy={IY} hit={EX[i] === 'H'} />)}
    <Chip x={690} y={530} size={72} color={GRN} solid start={L(scene, 0, 0.45)}>50–50 each</Chip>
    {[416, 1164].map((x, k) => (
      <div key={k}>
        <Flame cx={x - 30} y={110} start={L(scene, 1, 0.15 + 0.2 * k)} />
        <Lbl x={x + 30} y={120} size={96} color={ORG} weight={900} w={100} start={L(scene, 1, 0.2 + 0.2 * k)}>?</Lbl>
      </div>
    ))}
  </>
);

// ================================================================== question
const QY = 190;
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.5);
  return (
    <>
      {range(10).map((i) => {
        const p = ease(f, t0 + 2 * i, 12);
        return p < 0.5 ? <Shot key={i} cx={X10(i + 1)} cy={QY} hit={hit(i + 1)} sx={1 - 2 * p} /> : <Coin key={i} cx={X10(i + 1)} cy={QY} ch={EX[i]} sx={2 * p - 1} />;
      })}
      <Capsule a={6} b={8} cy={QY} start={L(scene, 2, 0.4)} />
      <Lbl x={X10(5)} y={QY + 70} w={110} align="center" size={48} color={PUR} weight={900} start={L(scene, 2, 0.3)}>T</Lbl>
      <Lbl x={X10(9)} y={QY + 70} w={110} align="center" size={48} color={PUR} weight={900} start={L(scene, 2, 0.6)}>T</Lbl>
      <Card x={210} y={340} w={1500} start={L(scene, 0, 0.05)}>
        <span style={{ fontSize: 44 }}>
          A fair coin is flipped <Hl a={L(scene, 1, 0.3)}>10 times</Hl> in a row. <Hl a={L(scene, 2, 0.15)}>A block is a run of heads that cannot be made longer</Hl> (it has a tail or the end of the list on each side). What is the <Hl a={L(scene, 3, 0.1)}>expected number</Hl> of blocks with <Hl a={L(scene, 3, 0.45)}>at least 2 heads</Hl>?
        </span>
      </Card>
      <Choices x={380} y={720} start={(i) => [L(scene, 4, 0.2), L(scene, 4, 0.35), L(scene, 4, 0.55), L(scene, 4, 0.7), L(scene, 4, 0.88)][i]} items={CH} />
    </>
  );
};

// ================================================================== asked
const AY = 320;
const LISTS: [string, number][] = [['HHTHTHHHTT', 2], ['THHTHHTHHT', 3], ['TTTTTTTTTT', 0]];
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fade a={0} b={L(scene, 3, 0)}>
      <Row s={EX} cy={AY} />
      <Capsule a={1} b={2} cy={AY} start={L(scene, 1, 0.3)} />
      <Lbl x={X10(1) + 68} y={AY - 150} w={200} align="center" size={72} color={GRN} weight={900} start={L(scene, 1, 0.35)}>✓</Lbl>
      <Capsule a={4} b={4} cy={AY} start={L(scene, 1, 0.65)} color="#9ca3af" dashed />
      <Lbl x={X10(4)} y={AY + 135} w={300} align="center" size={48} color={C.muted} start={L(scene, 1, 0.7)}>too short</Lbl>
      <Capsule a={6} b={8} cy={AY} start={L(scene, 2, 0.15)} />
      <Lbl x={X10(7)} y={AY + 135} w={500} align="center" size={48} color={GRN} start={L(scene, 2, 0.25)}>1 block, not 2</Lbl>
      <Chip x={700} y={560} size={68} color={C.ink} solid start={L(scene, 2, 0.55)}>this list: 2</Chip>
    </Fade>
    <Fade a={L(scene, 3, 0)}>
      {LISTS.map(([s, n], k) => (
        <div key={k}>
          <Row s={s} cy={190 + 130 * k} d={92} nums={false} />
          <Lbl x={X10(10) + 90} y={190 + 130 * k - 30} w={200} size={60} color={GRN} weight={900} start={L(scene, 3, 0.15 + 0.15 * k)}>{n}</Lbl>
        </div>
      ))}
      <Lbl x={X10(5)} y={540} w={800} align="center" size={72} color={C.muted} start={L(scene, 3, 0.6)}>…</Lbl>
      <Chip x={620} y={650} size={72} color={PUR} solid start={L(scene, 3, 0.7)}>average score = ?</Chip>
    </Fade>
  </>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: 170, width: 1100, lineHeight: 1.25, fontSize: 52, fontWeight: 800 }}>A fair coin is flipped 10 times.<br />Expected number of blocks<br />with at least 2 heads?</div>
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    <Choices x={120} y={560} start={() => 0} items={CH} />
  </>
);

// ================================================================== sol1-flag
const FY = 400;
export const Sol1Flag: SceneComponent = ({ scene }) => {
  const samples = ['HH', 'HHH', 'HHHHHHHHHH'];
  return (
    <>
      <Fade a={0} b={L(scene, 1, 0)}>
        <Row s={EX} cy={FY} />
        <Capsule a={1} b={2} cy={FY} start={L(scene, 0, 0.1)} />
        <Capsule a={6} b={8} cy={FY} start={L(scene, 0, 0.2)} />
        <Lbl x={960} y={640} w={1400} align="center" size={60} color={GRN} weight={900} start={L(scene, 0, 0.45)}>long block = at least 2 heads</Lbl>
      </Fade>
      <Fade a={L(scene, 1, 0)} b={L(scene, 2, 0)}>
        {samples.map((s, k) => (
          <div key={k}>
            <Row s={s} lay={(i) => 400 + 76 * (i - 1)} cy={260 + 130 * k} d={64} nums={false} />
            <Capsule a={1} b={s.length} lay={(i) => 400 + 76 * (i - 1)} cy={260 + 130 * k} h={96} start={L(scene, 1, 0.15 + 0.2 * k)} />
          </div>
        ))}
      </Fade>
      <Fade a={L(scene, 2, 0)}>
        <Row s={EX} cy={FY} />
        <Capsule a={1} b={2} cy={FY} start={0} />
        <Capsule a={6} b={8} cy={FY} start={0} />
        <Flag cx={X10(1)} cy={FY} start={L(scene, 2, 0.45)} />
        <Flag cx={X10(6)} cy={FY} start={L(scene, 2, 0.7)} />
        <Chip x={640} y={620} size={80} color={GRN} solid start={L(scene, 3, 0.55)}>2 flags = 2 long blocks</Chip>
      </Fade>
    </>
  );
};

// ================================================================== sol1-when
const ZY = 360, ZD = 160;
const ZX = [660, 960, 1260];
export const Sol1When: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, L(scene, 1, 0.5), 14);
  const ch = ['T', 'H', 'H'];
  const chances = [0.05, 0.18, 0.3, 0.42, 0.52, 0.62, 0.7, 0.78];
  return (
    <>
      <Fade a={0} b={L(scene, 3, 0)}>
        {ch.map((c, k) => <Coin key={k} cx={ZX[k]} cy={ZY} ch={c} d={ZD} ring={k > 0 && f < L(scene, 2, 0) ? GRN : k === 0 && f >= L(scene, 1, 0.1) && f < L(scene, 2, 0) ? PUR : undefined} />)}
        <Fade a={0} b={L(scene, 2, 0)}>
          {[5, 6, 7].map((n, k) => <Lbl key={n} x={ZX[k]} y={ZY + 110} w={300} align="center" size={52} color={C.muted} start={L(scene, 0, 0.15)}>flip {n}</Lbl>)}
        </Fade>
        <Fade a={L(scene, 2, 0)}>
          {['before', 'this flip', 'next'].map((n, k) => <Lbl key={n} x={ZX[k]} y={ZY + 110} w={300} align="center" size={52} color={C.muted} start={L(scene, 2, 0.05)}>{n}</Lbl>)}
        </Fade>
        <Flag cx={ZX[1] + 250 * slide} cy={ZY} d={ZD} start={L(scene, 0, 0.4)} end={L(scene, 2, 0)} />
        <Lbl x={ZX[0]} y={ZY - 160} w={400} align="center" size={56} color={PUR} weight={900} start={L(scene, 1, 0.15)} end={L(scene, 2, 0)}>must be T</Lbl>
        <Lbl x={ZX[2] + 20} y={ZY - 210} w={600} size={80} color={RED} weight={900} start={L(scene, 1, 0.75)} end={L(scene, 2, 0)}>✗</Lbl>
        <Lbl x={ZX[2] + 120} y={ZY - 200} w={700} size={52} color={RED} start={L(scene, 1, 0.78)} end={L(scene, 2, 0)}>started earlier</Lbl>
        <Chip x={720} y={150} size={56} color={PUR} solid start={L(scene, 2, 0.05)}>any flip from 2 to 9</Chip>
        <Eq x={620} y={570} size={80} tex={eq`\dfrac12\cdot\dfrac12\cdot\dfrac12=\dfrac18`} start={L(scene, 2, 0.5)} />
      </Fade>
      <Fade a={L(scene, 3, 0)} b={L(scene, 4, 0)}>
        <Coin cx={760} cy={ZY} ch="H" d={ZD} ring={GRN} />
        <Coin cx={1060} cy={ZY} ch="H" d={ZD} ring={GRN} />
        <Coin cx={460} cy={ZY} d={ZD} dashed />
        <Lbl x={460} y={ZY + 110} w={400} align="center" size={52} color={C.muted} start={L(scene, 3, 0.3)}>nothing here</Lbl>
        <Lbl x={760} y={ZY + 110} w={200} align="center" size={52} color={C.muted} start={L(scene, 3, 0.1)}>flip 1</Lbl>
        <Lbl x={1060} y={ZY + 110} w={200} align="center" size={52} color={C.muted} start={L(scene, 3, 0.1)}>flip 2</Lbl>
        <Flag cx={760} cy={ZY} d={ZD} start={L(scene, 3, 0.1)} />
        <Eq x={620} y={600} size={80} tex={eq`\dfrac12\cdot\dfrac12=\dfrac14`} start={L(scene, 3, 0.6)} />
      </Fade>
      <Fade a={L(scene, 4, 0)} b={L(scene, 5, 0)}>
        <Coin cx={860} cy={ZY} ch="T" d={ZD} />
        <Coin cx={1160} cy={ZY} d={ZD} dashed />
        <Lbl x={860} y={ZY + 110} w={300} align="center" size={52} color={C.muted} start={L(scene, 4, 0.1)}>flip 10</Lbl>
        <Lbl x={1160} y={ZY + 110} w={400} align="center" size={52} color={C.muted} start={L(scene, 4, 0.25)}>no next flip</Lbl>
        <Chip x={780} y={600} size={72} color={RED} solid start={L(scene, 4, 0.5)}>no flag</Chip>
      </Fade>
      <Fade a={L(scene, 5, 0)}>
        <Row s={EX} cy={260} />
        {[1, ...range(8).map((k) => k + 2), 10].map((i) => {
          const tex = i === 1 ? eq`\dfrac14` : i === 10 ? '0' : eq`\dfrac18`;
          const a = i === 1 ? 0.1 : i === 10 ? 0.85 : chances[i - 2] + 0.1;
          return <Eq key={i} x={X10(i) - (i === 10 ? 16 : 32)} y={470} size={64} color={i === 10 ? RED : C.ink} tex={tex} start={L(scene, 5, Math.min(a, 0.9))} />;
        })}
        <Bracket a={2} n={8} y={645} color={GRN} start={L(scene, 5, 0.3)} />
        <Lbl x={(X10(2) + X10(9)) / 2} y={685} w={600} align="center" size={56} color={GRN} weight={900} start={L(scene, 5, 0.35)}>8 flips</Lbl>
      </Fade>
    </>
  );
};

// ================================================================== sol1-lists
const DX = 120, DY = 130, DS = 22;
export const Sol1Lists: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = win(f, L(scene, 1, 0.1), L(scene, 2, 0));
  const g2 = win(f, L(scene, 2, 0.1));
  return (
    <>
      <svg width={32 * DS} height={32 * DS} style={{ position: 'absolute', left: DX, top: DY }}>
        {range(32).map((r) => {
          const shown = ease(f, L(scene, 0, 0.1 + 0.6 * (r / 32)), 6);
          const green = r < 8 ? g1 : r >= 16 && r < 20 ? g2 : 0;
          return range(32).map((c) => <circle key={`${r}-${c}`} cx={DS / 2 + DS * c} cy={DS / 2 + DS * r} r={8 * shown} fill={green > 0.5 ? GRN : '#cbd5e1'} />);
        })}
      </svg>
      <Lbl x={1000} y={140} w={800} size={80} weight={900} start={L(scene, 0, 0.1)}>1024 lists</Lbl>
      <Lbl x={1000} y={250} w={800} size={44} color={C.muted} start={L(scene, 0, 0.5)}>row = first 5 flips · dot = last 5</Lbl>
      <Lbl x={1000} y={340} w={800} size={64} color={GRN} weight={900} start={L(scene, 1, 0.5)}>flip 1: 256</Lbl>
      <Lbl x={1000} y={430} w={800} size={64} color={GRN} weight={900} start={L(scene, 2, 0.35)}>flip 2: 128</Lbl>
      <Lbl x={1000} y={520} w={800} size={56} color={C.ink} start={L(scene, 2, 0.7)}>flips 2–9: 128 each</Lbl>
      <Eq x={1000} y={620} size={64} tex={eq`8\times128=1024`} start={L(scene, 3, 0.15)} />
      <Eq x={1000} y={730} size={64} color={GRN} tex={eq`1024+256=1280\text{ flags}`} start={L(scene, 3, 0.65)} />
    </>
  );
};

// ================================================================== sol1-total
const MINI: [string, number][] = [['HHTHTHHHTT', 2], ['TTTTTTTTTT', 0], ['HHTTTTTTTT', 1]];
export const Sol1Total: SceneComponent = ({ scene }) => (
  <>
    <Eq x={300} y={150} size={92} tex={eq`\dfrac{256}{1024}+8\cdot\dfrac{128}{1024}`} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)} />
    <Eq x={300} y={150} size={92} tex={eq`\dfrac14+8\cdot\dfrac18`} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
    <Eq x={300} y={150} size={100} tex={eq`\dfrac14+1={}`} start={L(scene, 2, 0.25)} />
    <Eq x={300} y={150} size={100} tex={eq`\phantom{\dfrac14+1={}}\dfrac54`} start={L(scene, 2, 0.5)} />
    <Badge x={1400} y={230} start={L(scene, 2, 0.98)} text="C" />
    <Lbl x={960} y={470} w={1500} align="center" size={56} color={C.muted} start={L(scene, 3, 0.1)}>average, not one list</Lbl>
    {MINI.map(([s, n], k) => (
      <div key={k}>
        <Row s={s} lay={(i) => 480 + 80 * (i - 1)} cy={600 + 90 * k} d={64} nums={false} o={win(useCurrentFrame(), L(scene, 3, 0.25 + 0.15 * k))} />
        <Lbl x={1330} y={600 + 90 * k - 30} w={200} size={56} color={GRN} weight={900} start={L(scene, 3, 0.3 + 0.15 * k)}>{n}</Lbl>
      </div>
    ))}
  </>
);

// ================================================================== sol2-pairs
const PX = (i: number) => 300 + 110 * (i - 1);
const PR = [{ s: 'HH', y: 300, p: 1, t: 0 }, { s: 'HHH', y: 450, p: 2, t: 1 }, { s: 'HHHH', y: 640, p: 3, t: 2 }];
const COLX = [920, 1290, 1660];
export const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const MY = 250;
  const row = (r: (typeof PR)[number], k: number) => (
    <div key={k}>
      <Row s={r.s} lay={PX} cy={r.y} d={96} nums={false} />
      {range(r.p).map((j) => <Bracket key={`p${j}`} a={j + 1} n={2} lay={PX} d={96} y={r.y + 62 + 22 * (j % 2)} color={PUR} start={L(scene, 1, 0.1 + 0.2 * k + 0.07 * j)} />)}
      {range(r.t).map((j) => <Bracket key={`t${j}`} a={j + 1} n={3} lay={PX} d={96} y={r.y + 108 + 20 * (j % 3)} color={ORG} start={L(scene, 3, 0.15 + 0.2 * k + 0.07 * j)} />)}
      <Lbl x={COLX[0]} y={r.y - 36} w={200} align="center" size={72} color={PUR} weight={900} start={L(scene, 1, 0.3 + 0.2 * k)}>{k === 2 && f >= L(scene, 4, 0.75) ? 4 : r.p}</Lbl>
      <Lbl x={COLX[1]} y={r.y - 36} w={200} align="center" size={72} color={ORG} weight={900} start={L(scene, 3, 0.4 + 0.15 * k)}>{k === 2 && f >= L(scene, 4, 0.85) ? 3 : r.t}</Lbl>
      <Lbl x={COLX[2]} y={r.y - 36} w={200} align="center" size={72} color={GRN} weight={900} start={L(scene, 4, 0.1 + 0.12 * k)}>1</Lbl>
    </div>
  );
  return (
    <>
      <Fade a={0} b={L(scene, 1, 0)}>
        <Row s={EX} cy={MY} />
        <Bracket a={1} n={2} y={MY + 135} color={PUR} start={L(scene, 0, 0.35)} />
        <Bracket a={6} n={2} y={MY + 135} color={PUR} start={L(scene, 0, 0.55)} />
        <Bracket a={7} n={2} y={MY + 163} color={PUR} start={L(scene, 0, 0.75)} />
      </Fade>
      <Fade a={L(scene, 1, 0)} b={L(scene, 5, 0)}>
        {[['pairs', PUR], ['triples', ORG], ['pairs − triples', GRN]].map(([t, c], k) => <Lbl key={t} x={COLX[k]} y={150} w={400} align="center" size={52} color={c} weight={900} start={L(scene, k === 1 ? 3 : k === 2 ? 4 : 1, 0.05)}>{t}</Lbl>)}
        {PR.map(row)}
        {/* one more H joins HHHH: one new bracket of each colour */}
        <Coin cx={PX(5)} cy={640} ch="H" d={96} o={win(f, L(scene, 4, 0.6))} />
        <Bracket a={4} n={2} lay={PX} d={96} y={640 + 84} color={PUR} start={L(scene, 4, 0.75)} hot={L(scene, 4, 0.75)} />
        <Bracket a={3} n={3} lay={PX} d={96} y={640 + 148} color={ORG} start={L(scene, 4, 0.85)} hot={L(scene, 4, 0.85)} />
        <Lbl x={990} y={PR[1].y - 30} w={400} size={52} color={RED} weight={900} start={L(scene, 2, 0.35)} end={L(scene, 3, 0.2)}>too many</Lbl>
        <Lbl x={990} y={PR[2].y - 30} w={400} size={52} color={RED} weight={900} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.2)}>too many</Lbl>
      </Fade>
      <Fade a={L(scene, 5, 0)}>
        {[['pairs', PUR], ['triples', ORG], ['pairs − triples', GRN]].map(([t, c], k) => <Lbl key={t} x={COLX[k]} y={150} w={400} align="center" size={52} color={c} weight={900} start={0}>{t}</Lbl>)}
        <Row s="H" lay={PX} cy={300} d={96} nums={false} />
        {[0, 1, 2].map((k) => <Lbl key={k} x={COLX[k]} y={264} w={200} align="center" size={72} color={[PUR, ORG, GRN][k]} weight={900} start={L(scene, 5, 0.1 + 0.08 * k)}>0</Lbl>)}
        <Row s={EX} cy={440} nums={false} o={win(f, L(scene, 5, 0.4))} />
        {[[1, 0], [6, 0], [7, 1]].map(([a, l], k) => <Bracket key={k} a={a} n={2} y={440 + 62 + 24 * l} color={PUR} start={L(scene, 5, 0.45)} />)}
        <Bracket a={6} n={3} y={440 + 118} color={ORG} start={L(scene, 5, 0.5)} />
        <Eq x={620} y={620} size={80} tex={eq`3-1=2`} start={L(scene, 5, 0.6)} />
        <Lbl x={1040} y={615} w={300} size={96} color={GRN} weight={900} start={L(scene, 5, 0.75)}>✓</Lbl>
        <Lbl x={620} y={760} w={900} size={48} color={C.muted} start={L(scene, 5, 0.7)}>3 pairs, 1 triple = 2 long blocks</Lbl>
      </Fade>
    </>
  );
};

// ================================================================== sol2-count
const CY2 = 280;
export const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pos = (ln: number, n: number) => Math.min(n, Math.floor(ease(f, L(scene, ln, 0.08), Math.round((L(scene, ln, 0.7) - L(scene, ln, 0.08)))) * n + 1e-6) + 1);
  const k9 = pos(0, 9) - 0, k8 = pos(1, 8) - 0;
  return (
    <>
      <Row s={' '.repeat(10)} cy={CY2} />
      <Bracket a={Math.max(1, Math.min(9, k9))} n={2} y={CY2 + 130} color={PUR} start={L(scene, 0, 0.05)} end={L(scene, 1, 0)} />
      <Lbl x={1450} y={CY2 + 150} w={400} size={56} color={PUR} weight={900} start={L(scene, 0, 0.05)} end={L(scene, 1, 0)}>place {Math.max(1, Math.min(9, k9))}</Lbl>
      <Bracket a={Math.max(1, Math.min(8, k8))} n={3} y={CY2 + 130} color={ORG} start={L(scene, 1, 0.05)} end={L(scene, 2, 0)} />
      <Lbl x={1450} y={CY2 + 150} w={400} size={56} color={ORG} weight={900} start={L(scene, 1, 0.05)} end={L(scene, 2, 0)}>place {Math.max(1, Math.min(8, k8))}</Lbl>
      <Eq x={300} y={520} size={72} tex={eq`9\cdot\dfrac14=\dfrac94`} start={L(scene, 0, 0.72)} end={L(scene, 2, 0)} />
      <Eq x={900} y={520} size={72} tex={eq`8\cdot\dfrac18=1`} start={L(scene, 1, 0.72)} end={L(scene, 2, 0)} />
      <Eq x={300} y={430} size={92} color={GRN} tex={eq`\dfrac94-1=\dfrac54`} start={L(scene, 2, 0.3)} />
      <Lbl x={900} y={440} w={300} size={110} color={GRN} weight={900} start={L(scene, 2, 0.8)}>✓</Lbl>
      <Card x={140} y={690} w={780} border={PUR} start={L(scene, 3, 0.5)}><span style={{ fontSize: 46, fontWeight: 900 }}>flags: watch flip 1</span></Card>
      <Card x={1000} y={690} w={780} border={ORG} start={L(scene, 3, 0.7)}><span style={{ fontSize: 46, fontWeight: 900 }}>pairs − triples: no special flip</span></Card>
    </>
  );
};

// ================================================================== traps
const TY = 426;
const TrapCard: React.FC<{ k: number; letter: string; tex: string; start: number; park: number }> = ({ k, letter, tex, start, park }) => {
  const f = useCurrentFrame();
  const p = ease(f, park, 18);
  const x = 100 + (90 + k * 455 - 100) * p, y = 120 + (654 - 120) * p;
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 164, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${RED}`, opacity: o, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(239,67,67,0.18)' }}>
      <span style={{ color: C.muted, fontSize: 52 }}>{letter}</span><Tex tex={tex} size={48} /><span style={{ marginLeft: 'auto', color: RED, fontSize: 66 }}>✗</span>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flash = pulse(f, L(scene, 0, 0.5), 30);
  return (
    <>
      <TrapCard k={0} letter="A" tex="1" start={L(scene, 0, 0)} park={L(scene, 1, 0)} />
      <TrapCard k={1} letter="B" tex={eq`\dfrac98`} start={L(scene, 1, 0)} park={L(scene, 2, 0)} />
      <TrapCard k={2} letter="E" tex={eq`\dfrac94`} start={L(scene, 2, 0)} park={L(scene, 3, 0)} />
      <TrapCard k={3} letter="D" tex={eq`\dfrac32`} start={L(scene, 3, 0)} park={L(scene, 4, 0)} />
      <Eq x={560} y={140} size={72} tex={eq`8\cdot\dfrac18=1`} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} />
      <Eq x={560} y={140} size={72} tex={eq`9\cdot\dfrac18=\dfrac98`} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} />
      <Eq x={560} y={140} size={72} tex={eq`9\cdot\dfrac14=\dfrac94`} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)} />
      <Eq x={560} y={140} size={72} tex={eq`\dfrac14+8\cdot\dfrac18+{\color{#ef4343}\dfrac14}=\dfrac32`} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)} />
      <Fade a={0} b={L(scene, 4, 0)}>
        <Row s={EX} cy={TY} ring={(i) => (i === 1 && f >= L(scene, 0, 0.45) && f < L(scene, 1, 0) ? RED : undefined)} />
        <Coin cx={X10(0)} cy={TY} d={116} dashed o={win(f, L(scene, 1, 0.45), L(scene, 2, 0))} />
        <Lbl x={X10(1)} y={TY + 150} w={500} align="center" size={52} color={RED} weight={900} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)}>forgotten</Lbl>
        <Lbl x={X10(1) - 40} y={TY + 150} w={500} align="center" size={52} color={RED} weight={900} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)}>no tail needed</Lbl>
        <Bracket a={6} n={2} y={TY + 140} color={PUR} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} />
        <Bracket a={7} n={2} y={TY + 168} color={PUR} start={L(scene, 2, 0.65)} end={L(scene, 3, 0)} />
        <Lbl x={X10(8) + 90} y={TY + 135} w={300} size={64} color={PUR} weight={900} start={L(scene, 2, 0.75)} end={L(scene, 3, 0)}>×2</Lbl>
      </Fade>
      <Fade a={L(scene, 4, 0)}>
        <Row s="THHTTHTTHH" cy={TY} />
        <Capsule a={9} b={10} cy={TY} start={L(scene, 4, 0.2)} />
        <Flag cx={X10(9)} cy={TY} start={L(scene, 4, 0.3)} k={pulse(f, L(scene, 4, 0.5), 30)} />
        <Lbl x={X10(9)} y={TY + 150} w={600} align="center" size={52} color={GRN} weight={900} start={L(scene, 4, 0.6)}>already counted</Lbl>
      </Fade>
    </>
  );
};

// ================================================================== variant
const VCard = (
  <span style={{ fontSize: 56 }}>9 flips. Expected number of blocks with at least <span style={{ color: PUR, fontWeight: 900 }}>3</span> heads?</span>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Row s={' '.repeat(9)} lay={X9} cy={230} o={win(useCurrentFrame(), L(scene, 0, 0.5))} />
    <Card x={310} y={440} w={1300} start={L(scene, 1, 0.15)}>{VCard}</Card>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Row s={' '.repeat(9)} lay={X9} cy={230} />
    <Card x={160} y={440} w={1000} start={0}>{VCard}</Card>
    <Countdown scene={scene} seconds={5} x={1560} y={650} tick={TICK} />
  </>
);

// ================================================================== variant-answer
const VY = 300;
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = f >= L(scene, 2, 0);
  return (
    <>
      <Row s={swap ? 'THTTHTHHH' : 'HHHTTHHHH'} lay={X9} cy={VY}
        ring={(i) => (swap ? (i === 8 || i === 9 ? GRN : undefined) : f >= L(scene, 1, 0.1) && i >= 5 && i <= 8 ? (i === 5 ? PUR : GRN) : undefined)} />
      <Flag cx={X9(1)} cy={VY} start={L(scene, 0, 0.3)} end={L(scene, 2, 0)} />
      <Flag cx={X9(6)} cy={VY} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} />
      <Flag cx={X9(7)} cy={VY} start={L(scene, 2, 0.15)} />
      <Eq x={640} y={500} size={88} tex={eq`\left(\dfrac12\right)^3=\dfrac18`} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} />
      <Eq x={640} y={500} size={88} tex={eq`\left(\dfrac12\right)^4=\dfrac1{16}`} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} />
      <Bracket a={2} n={6} lay={X9} y={VY + 130} color={GRN} start={L(scene, 2, 0.45)} />
      <Lbl x={(X9(2) + X9(7)) / 2} y={VY + 170} w={500} align="center" size={56} color={GRN} weight={900} start={L(scene, 2, 0.5)}>6 flips</Lbl>
      <Eq x={640} y={560} size={88} tex={eq`6\cdot\dfrac1{16}=\dfrac38`} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)} />
      <Eq x={440} y={560} size={88} tex={eq`\dfrac38+\dfrac18`} start={L(scene, 4, 0.2)} />
      <Eq x={440} y={560} size={88} tex={eq`\phantom{\dfrac38+\dfrac18}=\dfrac48=\dfrac12`} start={L(scene, 4, 0.8)} />
      <Badge x={1500} y={720} start={L(scene, 4, 0.98)} text="1/2" />
    </>
  );
};

// ================================================================== recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RY = 330;
  return (
    <>
      <Fade a={0} b={L(scene, 2, 0)}>
        <Row s={EX} cy={RY} />
        <Capsule a={1} b={2} cy={RY} start={0} />
        <Capsule a={6} b={8} cy={RY} start={0} />
        <Flag cx={X10(1)} cy={RY} start={0} k={pulse(f, L(scene, 1, 0.2), 30)} />
        <Flag cx={X10(6)} cy={RY} start={0} />
        <Chip x={420} y={600} size={64} color={GRN} solid start={L(scene, 0, 0.4)}>count the starts, add the chances</Chip>
        <Coin cx={X10(0)} cy={RY} d={116} dashed o={win(f, L(scene, 1, 0.15))} />
        <Coin cx={X10(11)} cy={RY} d={116} dashed o={win(f, L(scene, 1, 0.5))} />
        <Lbl x={X10(0)} y={RY + 130} w={400} align="center" size={48} color={C.muted} start={L(scene, 1, 0.2)}>no flip before</Lbl>
        <Lbl x={X10(11)} y={RY + 130} w={400} align="center" size={48} color={C.muted} start={L(scene, 1, 0.55)}>no flip after</Lbl>
      </Fade>
      <Fade a={L(scene, 2, 0)}>
        {range(10).map((i) => <Shot key={i} cx={X10(i + 1)} cy={330} hit={EX[i] === 'H'} />)}
        <Eq x={560} y={500} size={96} color={GRN} tex={eq`\dfrac54`} start={L(scene, 2, 0.15)} />
        <Lbl x={760} y={530} w={900} size={72} weight={900} start={L(scene, 2, 0.2)}>hot streaks on average</Lbl>
      </Fade>
      <SignOff start={L(scene, 2, 0.65)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-flag': Sol1Flag, 'sol1-when': Sol1When, 'sol1-lists': Sol1Lists, 'sol1-total': Sol1Total,
  'sol2-pairs': Sol2Pairs, 'sol2-count': Sol2Count, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: ten coins HHTHT / HHHTT, blocks outlined, a "?" badge. No answer, no count. */
export const Thumb: React.FC = () => {
  const rows = ['HHTHT', 'HHHTT'];
  const W = 104, G = 12, X0 = 12, Y0 = [130, 310];
  const boxes: [number, number, number][] = [[0, 0, 2], [1, 0, 3]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Count the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Runs?</span>]}>
      <div style={{ position: 'relative', width: 600, height: 600 }}>
        {rows.map((r, ri) => [...r].map((ch, i) => <Coin key={`${ri}${i}`} cx={X0 + W / 2 + i * (W + G)} cy={Y0[ri] + W / 2} ch={ch} d={W} />))}
        {boxes.map(([ri, i, n], k) => <div key={k} style={{ position: 'absolute', left: X0 + i * (W + G) - 12, top: Y0[ri] - 12, width: n * W + (n - 1) * G + 24, height: W + 24, boxSizing: 'border-box', borderRadius: 60, border: `10px solid ${GRN}` }} />)}
        <div style={{ position: 'absolute', left: 440, top: 470, width: 130, height: 130, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </ThumbFrame>
  );
};
