import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Card, Chime, Chip, Cross, FB, GRN, MUTED, RED, SLUG, TICK, Tick, TexRow, Txt, VIO } from './kit';

export { SLUG };

const L = at;
const VALS: [string, string][] = [['A', '6'], ['B', '8'], ['C', '12'], ['D', '18'], ['E', '24']];
const AMB = C.amber;
const PRIME: Record<number, string> = { 2: GRN, 3: VIO, 5: AMB };

// ---------- number cards ----------
const edgeOf = (v: number | string) => (typeof v === 'number' ? (v % 2 === 0 ? GRN : RED) : VIO);
/** One card (pure div, no hooks: also used in the Thumb). */
const Ncard: React.FC<{ v: number | string; w?: number; size?: number; edge?: string; h?: number }> = ({ v, w = 210, size = 64, edge, h = 112 }) => (
  <div style={{ boxSizing: 'border-box', width: w, height: h, background: C.card, border: `7px solid ${edge ?? edgeOf(v)}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{v}</div>
);
const Times = () => <span style={{ fontSize: 64, fontWeight: 900, color: MUTED, width: 80, textAlign: 'center' }}>×</span>;

/** Two joined cards (d × partner). */
const Pair: React.FC<{ x: number; y: number; a: number | string; b: number | string; start: number; end?: number; cw?: number; size?: number; mark?: 'ok' | 'bad'; markAt?: number; dim?: number; lost?: number }> = ({ x, y, a, b, start, end, cw = 210, size = 64, mark, markAt, dim, lost }) => {
  const f = useCurrentFrame();
  const o = dim !== undefined ? 1 - 0.55 * ease(f, dim, 12) : 1;
  const mx = 2 * cw + 100;
  return (
    <>
      <FB x={x} y={y} start={start} end={end} style={{ opacity: undefined }}>
        <div style={{ display: 'flex', alignItems: 'center', opacity: o }}>
          <Ncard v={a} w={cw} size={size} />
          <Times />
          <Ncard v={b} w={cw} size={size} />
        </div>
      </FB>
      {mark === 'ok' && <Tick x={x + mx} y={y + 24} start={markAt ?? start + 10} end={end} />}
      {mark === 'bad' && <Cross x={x + mx} y={y + 24} start={markAt ?? start + 10} end={end} />}
      {lost !== undefined && <Txt x={x + mx} y={y + 22} start={lost} end={end} size={52} color={RED}>lost</Txt>}
    </>
  );
};

// ---------- prompt ----------
const Hl: React.FC<{ at?: number; color: string; block?: boolean; children: React.ReactNode }> = ({ at: a, color, block, children }) => {
  const f = useCurrentFrame();
  const k = a === undefined ? 0 : ease(f, a, 10);
  return <span style={{ ...(block ? { display: 'inline-block', lineHeight: 1, padding: '10px 8px', verticalAlign: 'middle' } : {}), background: k > 0 ? `${color}${Math.round(k * 46).toString(16).padStart(2, '0')}` : undefined, borderRadius: 10, padding: '0 8px', margin: '0 -8px', boxShadow: k > 0.5 ? `inset 0 -6px 0 ${color}` : undefined }}>{children}</span>;
};
const Prompt: React.FC<{ n: number; start: number; h1?: number; h2?: number }> = ({ n, start, h1, h2 }) => (
  <FB x={150} y={90} start={start} w={1160} wrap>
    <div style={{ boxSizing: 'border-box', width: 1160, background: C.card, borderRadius: 26, padding: '14px 40px', borderLeft: `14px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 800, color: C.ink, lineHeight: 1.55 }}>
      <div>How many positive <Hl at={h1} color={VIO}>divisors <Tex tex="d" size={58} /> of {n}</Hl></div>
      <div>make both <Hl at={h2} color={GRN}><Tex tex="d" size={58} /></Hl> and <Hl at={h2} color={GRN} block><Tex tex={`\\dfrac{${n}}{d}`} size={54} /></Hl> <Hl at={h2} color={GRN}>even</Hl>?</div>
    </div>
  </FB>
);
const Choices: React.FC<{ y: number; start: number; step?: number }> = ({ y, start, step = 8 }) => (
  <>
    {VALS.map(([l, v], i) => (
      <Chip key={l} x={260 + i * 280} y={y} start={start + i * step} color={C.ink} size={48}>{l} · {v}</Chip>
    ))}
  </>
);

// ---------- prime tiles and baskets ----------
type Loc = 't' | 'd' | 'p';
type KF = [number, Loc];
const DX = 180, PX = 1020, BW = 600, SP = 96;

const Basket: React.FC<{ x: number; y: number; label: string; start: number; end?: number }> = ({ x, y, label, start, end }) => (
  <>
    <Txt x={x + 4} y={y - 78} start={start} end={end} size={56} color={C.ink}>{label}</Txt>
    <FB x={x} y={y} start={start} end={end}>
      <div style={{ boxSizing: 'border-box', width: BW, height: 200, border: `7px solid ${C.line}`, borderTop: 'none', borderRadius: '0 0 40px 40px', background: 'rgba(255,255,255,0.7)' }} />
    </FB>
  </>
);
const Tile: React.FC<{ i: number; v: number; appear: number; kf: KF[]; top: [number, number]; by: number; lock?: number }> = ({ i, v, appear, kf, top, by, lock }) => {
  const f = useCurrentFrame();
  const pos = (k: Loc): [number, number, number] => (k === 't' ? [top[0], top[1], 1] : [(k === 'd' ? DX : PX) + 60 + i * SP, by, 0.8]);
  const all: KF[] = [[-1e6, 't'], ...kf];
  let j = 0;
  all.forEach((e, n) => { if (f >= e[0]) j = n; });
  const cur = pos(all[j][1]);
  const prev = pos(all[Math.max(0, j - 1)][1]);
  const p = j === 0 ? 1 : ease(f, all[j][0], 16);
  const arc = j === 0 ? 0 : Math.sin(Math.PI * p) * 90;
  const cx = prev[0] + (cur[0] - prev[0]) * p, cy = prev[1] + (cur[1] - prev[1]) * p - arc, s = prev[2] + (cur[2] - prev[2]) * p;
  const o = ease(f, appear, 10);
  if (o <= 0) return null;
  const locked = lock !== undefined && f >= lock;
  return (
    <>
      {j > 0 && <div style={{ position: 'absolute', left: top[0] - 55, top: top[1] - 55, width: 110, height: 110, borderRadius: 24, border: `5px dashed ${C.line}`, boxSizing: 'border-box' }} />}
      <div style={{ position: 'absolute', left: cx - 55, top: cy - 55, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 24, background: PRIME[v], color: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${s})`, border: locked ? `8px solid ${C.ink}` : '8px solid transparent', boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{v}</div>
    </>
  );
};
/** Tiles + two baskets. top = centre of tile 0, gap between tiles in the top row. */
const Tiles: React.FC<{ vals: number[]; appear: number[]; kfs: KF[][]; locks?: (number | undefined)[]; topX: number; topY: number; by: number; gap?: number }> = ({ vals, appear, kfs, locks = [], topX, topY, by, gap = 150 }) => (
  <>
    {vals.map((v, i) => <Tile key={i} i={i} v={v} appear={appear[i]} kf={kfs[i] ?? []} lock={locks[i]} top={[topX + i * gap, topY]} by={by} />)}
  </>
);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Txt x={620} y={110} start={2} size={170} weight={900}>360</Txt>
    <Txt x={900} y={330} start={L(scene, 0, 0.3)} size={60} color={MUTED}>split</Txt>
    <FB x={480} y={450} start={L(scene, 0, 0.35)}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Ncard v="even?" w={380} size={60} edge={VIO} h={130} />
        <Times />
        <Ncard v="even?" w={380} size={60} edge={VIO} h={130} />
      </div>
    </FB>
  </>
);

// ================================================================ question / asked / try1
const Question: SceneComponent = ({ scene }) => (
  <>
    <Prompt n={360} start={L(scene, 0, 0.3)} h1={L(scene, 1, 0.3)} h2={L(scene, 2, 0.15)} />
    <Choices y={690} start={L(scene, 3, 0.1)} step={14} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={150} y={110} tex="\\dfrac{360}{d} = \\text{partner}" size={72} start={L(scene, 0, 0.1)} end={L(scene, 0, 0.55)} />
    <FB x={150} y={110} start={L(scene, 0, 0.55)}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Ncard v="d" w={260} edge={VIO} size={60} />
        <Times />
        <Ncard v="partner" w={330} edge={VIO} size={54} />
        <span style={{ fontSize: 64, fontWeight: 900, marginLeft: 36 }}>= 360</span>
      </div>
    </FB>
    <Pair x={150} y={330} a={4} b={90} start={L(scene, 1, 0.2)} mark="ok" markAt={L(scene, 1, 0.8)} />
    <Txt x={900} y={350} start={L(scene, 1, 0.3)} size={52}>d = 4, partner = 90</Txt>
    <Pair x={150} y={530} a={8} b={45} start={L(scene, 2, 0.15)} mark="bad" markAt={L(scene, 2, 0.8)} />
    <Txt x={900} y={550} start={L(scene, 2, 0.3)} size={52}>d = 8, partner = 45</Txt>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Prompt n={360} start={-30} />
    <Choices y={690} start={-30} step={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
  </>
);

// ================================================================ sol1-out
const Out: SceneComponent = ({ scene }) => {
  const dim = L(scene, 2, 0.9);
  return (
    <>
      <Txt x={150} y={90} start={L(scene, 0, 0.5)} size={56} color={RED}>pairs with an odd number</Txt>
      <Pair x={150} y={210} a={1} b={360} start={L(scene, 1, 0.1)} dim={dim} />
      <Pair x={150} y={360} a={3} b={120} start={L(scene, 1, 0.4)} dim={dim} />
      <Pair x={150} y={510} a={5} b={72} start={L(scene, 1, 0.7)} dim={dim} />
      <Pair x={900} y={210} a={8} b={45} start={L(scene, 2, 0.1)} dim={dim} />
      <Pair x={900} y={360} a={9} b={40} start={L(scene, 2, 0.4)} dim={dim} />
      <Pair x={900} y={510} a={15} b={24} start={L(scene, 2, 0.7)} dim={dim} />
    </>
  );
};

// ================================================================ sol1-in
const In: SceneComponent = ({ scene }) => {
  const fl = L(scene, 4, 0.55);
  return (
    <>
      <Txt x={100} y={70} start={L(scene, 0, 0.1)} size={52} color={GRN}>both even</Txt>
      <Pair x={100} y={170} a={2} b={180} start={L(scene, 0, 0.3)} />
      <Pair x={100} y={320} a={4} b={90} start={L(scene, 0, 0.55)} end={fl} />
      <Pair x={100} y={320} a={90} b={4} start={fl} />
      <Pair x={100} y={470} a={6} b={60} start={L(scene, 0, 0.8)} />
      <Pair x={800} y={170} a={10} b={36} start={L(scene, 1, 0.1)} />
      <Pair x={800} y={320} a={12} b={30} start={L(scene, 1, 0.4)} />
      <Pair x={800} y={470} a={18} b={20} start={L(scene, 1, 0.7)} />
      <TexRow x={100} y={680} tex="19 \times 19 = 361" size={60} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} />
      <Txt x={640} y={684} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} size={52} color={RED}>too big</Txt>
      <Chip x={100} y={680} start={L(scene, 3, 0.35)} strike={L(scene, 3, 0.55)} color={C.ink} size={56}>7</Chip>
      <Chip x={260} y={680} start={L(scene, 3, 0.4)} strike={L(scene, 3, 0.6)} color={C.ink} size={56}>16</Chip>
      <Txt x={480} y={684} start={L(scene, 3, 0.65)} size={52} color={RED}>not divisors</Txt>
      <Txt x={1400} y={190} start={L(scene, 4, 0.1)} size={64} color={GRN}>6 pairs</Txt>
      <TexRow x={1400} y={310} tex="6 \times 2" size={72} start={L(scene, 5, 0.3)} />
      <Chip x={1400} y={440} start={L(scene, 6, 0.1)} color={C.green} solid size={110}>12</Chip>
      <Chip x={1400} y={640} start={L(scene, 7, 0.3)} color={C.green} size={52}>C · 12</Chip>
      <Tick x={1700} y={650} start={L(scene, 7, 0.5)} />
      <Chime at={L(scene, 7, 1)} />
    </>
  );
};

// ================================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const BY = 410;
  const kfs: KF[][] = [
    [[L(scene, 2, 0.1), 'd']],
    [[L(scene, 2, 0.2), 'p']],
    [[L(scene, 2, 0.45), 'd'], [L(scene, 2, 0.65), 'p'], [L(scene, 2, 0.82), 'd']],
    [[L(scene, 3, 0.1), 'p'], [L(scene, 3, 0.4), 'd']],
    [[L(scene, 3, 0.15), 'p'], [L(scene, 3, 0.65), 'd']],
    [[L(scene, 4, 0.1), 'p'], [L(scene, 4, 0.45), 'd']],
  ];
  const vals = [2, 2, 2, 3, 3, 5];
  return (
    <>
      <TexRow x={100} y={125} tex="360 =" size={80} start={L(scene, 0, 0.1)} />
      <Basket x={DX} y={310} label="d" start={L(scene, 1, 0.3)} />
      <Basket x={PX} y={310} label="partner" start={L(scene, 1, 0.45)} />
      <Tiles vals={vals} appear={vals.map((_, i) => L(scene, 0, 0.2 + 0.09 * i))} kfs={kfs} locks={[L(scene, 2, 0.1), L(scene, 2, 0.2)]} topX={470} topY={165} by={BY} />
      <Txt x={DX} y={540} start={L(scene, 3, 0.12)} end={L(scene, 3, 0.4)} size={52}>3s in d: 0</Txt>
      <Txt x={DX} y={540} start={L(scene, 3, 0.4)} end={L(scene, 3, 0.65)} size={52}>3s in d: 1</Txt>
      <Txt x={DX} y={540} start={L(scene, 3, 0.65)} end={L(scene, 4, 0)} size={52}>3s in d: 2</Txt>
      <Txt x={1000} y={534} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} size={64} color={GRN}>2 choices</Txt>
      <Txt x={1000} y={534} start={L(scene, 3, 0.85)} end={L(scene, 4, 0)} size={64} color={VIO}>3 choices</Txt>
      <Txt x={1000} y={534} start={L(scene, 4, 0.7)} end={L(scene, 5, 0)} size={64} color={AMB}>2 choices</Txt>
      <TexRow x={DX} y={535} tex="2 \times 3 \times 2 = 12" size={80} start={L(scene, 5, 0.3)} />
      <Card x={DX} y={665} w={1400} start={L(scene, 6, 0.3)} size={50} color={C.blue}>big number → share the primes</Card>
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number) => L(scene, i, 0);
  return (
    <>
      <Card x={150} y={100} w={1300} start={L(scene, 0, 0.1)} end={e(1)} size={52} color={RED}>A · 6: counts the pairs</Card>
      <Pair x={150} y={300} a={4} b={90} start={L(scene, 0, 0.45)} end={e(1)} />
      <Txt x={760} y={325} start={L(scene, 0, 0.6)} end={e(1)} size={56} color={RED}>flip ⇄ missing</Txt>
      <Pair x={150} y={470} a={90} b={4} start={L(scene, 0, 0.8)} end={e(1)} dim={0} />

      <Card x={150} y={100} w={1300} start={L(scene, 1, 0.1)} end={e(2)} size={52} color={RED}>D · 18: d takes all three 2s</Card>
      <TexRow x={150} y={290} tex="2 \times 2 \times 2 = 8" size={70} start={L(scene, 1, 0.4)} end={e(2)} />
      <Pair x={150} y={450} a={8} b={45} start={L(scene, 1, 0.6)} end={e(2)} mark="bad" markAt={L(scene, 1, 0.85)} />
      <Txt x={900} y={470} start={L(scene, 1, 0.7)} end={e(2)} size={52} color={RED}>no 2 left: 45 is odd</Txt>

      <Card x={150} y={100} w={1300} start={L(scene, 2, 0.1)} end={e(3)} size={52} color={RED}>E · 24: every divisor, no check</Card>
      {[1, 2, 3, 4, 5, 6, 8, 9].map((v, i) => <Chip key={v} x={150 + i * 130} y={310} start={L(scene, 2, 0.3 + 0.04 * i)} end={e(3)} color={edgeOf(v)} size={52}>{v}</Chip>)}
      <Chip x={1190} y={310} start={L(scene, 2, 0.62)} end={e(3)} color={C.ink} size={52}>… 360</Chip>
      <Txt x={150} y={450} start={L(scene, 2, 0.7)} end={e(3)} size={56} color={RED}>odd ones counted too</Txt>

      <Card x={150} y={100} w={1300} start={L(scene, 3, 0.1)} end={e(5)} size={52} color={RED}>B · 8: forgets zero 3s</Card>
      <Chip x={150} y={290} start={L(scene, 3, 0.35)} strike={L(scene, 3, 0.65)} end={e(4)} color={VIO} size={52}>0 threes</Chip>
      <Chip x={540} y={290} start={L(scene, 3, 0.45)} end={e(4)} color={VIO} size={52}>1 three</Chip>
      <Chip x={900} y={290} start={L(scene, 3, 0.55)} end={e(4)} color={VIO} size={52}>2 threes</Chip>
      <Txt x={150} y={410} start={L(scene, 3, 0.8)} end={e(4)} size={52} color={RED}>only 2 choices left</Txt>
      <TexRow x={150} y={300} tex="2 \times 2 \times 2 = 8" size={72} start={L(scene, 4, 0.25)} />
      <Pair x={150} y={450} a={4} b={90} start={L(scene, 4, 0.5)} lost={L(scene, 4, 0.8)} />
      <Pair x={150} y={600} a={10} b={36} start={L(scene, 4, 0.65)} lost={L(scene, 4, 0.85)} />
    </>
  );
};

// ================================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Prompt n={400} start={L(scene, 0, 0.3)} h1={L(scene, 0, 0.35)} h2={L(scene, 0, 0.6)} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Prompt n={400} start={-30} />
    <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const BY = 495;
  const kfs: KF[][] = [
    [[L(scene, 1, 0.1), 'd']],
    [[L(scene, 1, 0.2), 'p']],
    [[L(scene, 1, 0.3), 'p'], [L(scene, 1, 0.5), 'd']],
    [[L(scene, 1, 0.45), 'p'], [L(scene, 1, 0.7), 'd']],
    [[L(scene, 2, 0.1), 'p'], [L(scene, 2, 0.4), 'd']],
    [[L(scene, 2, 0.15), 'p'], [L(scene, 2, 0.65), 'd']],
  ];
  const vals = [2, 2, 2, 2, 5, 5];
  const mg = L(scene, 5, 0.6);
  return (
    <>
      <TexRow x={200} y={95} tex="400 = 4 \times 100" size={72} start={L(scene, 0, 0.1)} />
      <Basket x={DX} y={395} label="d" start={L(scene, 0, 0.7)} />
      <Basket x={PX} y={395} label="partner" start={L(scene, 0, 0.8)} />
      <Tiles vals={vals} appear={vals.map((_, i) => L(scene, 0, 0.45 + 0.08 * i))} kfs={kfs} locks={[L(scene, 1, 0.1), L(scene, 1, 0.2)]} topX={400} topY={250} by={BY} />
      <Txt x={DX} y={625} start={L(scene, 1, 0.8)} end={L(scene, 3, 0)} size={56} color={GRN}>2s: 3 choices</Txt>
      <Txt x={DX + 560} y={625} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} size={56} color={AMB}>5s: 3 choices</Txt>
      <TexRow x={DX} y={615} tex="3 \times 3" size={76} start={L(scene, 3, 0.3)} end={L(scene, 5, 0)} />
      <Chip x={600} y={625} start={L(scene, 4, 0.2)} color={C.green} solid size={90}>9</Chip>
      <Chime at={L(scene, 4, 1)} />
      <FB x={1000} y={620} start={L(scene, 5, 0.1)}>
        <Merge at={mg} />
      </FB>
      <Txt x={1240} y={635} start={mg} size={52} color={C.green}>one value of d</Txt>
    </>
  );
};

const Merge: React.FC<{ at: number }> = ({ at: a }) => {
  const m = ease(useCurrentFrame(), a, 16);
  return (
    <div style={{ position: 'relative', width: 500, height: 112 }}>
      <div style={{ position: 'absolute', left: 0 }}><Ncard v={20} edge={m > 0.9 ? C.green : undefined} /></div>
      <div style={{ position: 'absolute', left: 210, opacity: 1 - m }}><Times /></div>
      <div style={{ position: 'absolute', left: 290 - 290 * m, opacity: m >= 1 ? 0 : 1 }}><Ncard v={20} /></div>
    </div>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const vals = [2, 2, 2, 3, 3, 5];
  const kfs: KF[][] = [
    [[L(scene, 1, 0.1), 'd']],
    [[L(scene, 1, 0.2), 'p']],
    [[L(scene, 1, 0.4), 'p']],
    [[L(scene, 1, 0.5), 'd']],
    [[L(scene, 1, 0.6), 'p']],
    [[L(scene, 1, 0.7), 'd']],
  ];
  return (
    <>
      <Basket x={DX} y={310} label="d" start={L(scene, 0, 0.2)} />
      <Basket x={PX} y={310} label="partner" start={L(scene, 0, 0.3)} />
      <Tiles vals={vals} appear={vals.map((_, i) => L(scene, 0, 0.35 + 0.06 * i))} kfs={kfs} locks={[L(scene, 1, 0.1), L(scene, 1, 0.2)]} topX={470} topY={165} by={410} />
      <Card x={DX} y={600} w={1400} start={L(scene, 1, 0.8)} size={52} color={C.blue}>give each side what it needs, share the rest</Card>
      <SignOff start={L(scene, 2, 0.5)} text="Happy sharing!" />
    </>
  );
};

const RAW: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-out': Out,
  'sol1-in': In,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

// every scene sits 36 px lower, clear of the chapter pill
const SCENES: Record<string, SceneComponent> = Object.fromEntries(
  Object.entries(RAW).map(([k, C0]) => [k, (p) => <div style={{ position: 'absolute', inset: 0, transform: 'translateY(36px)' }}><C0 {...p} /></div>]),
);

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: 360 splitting into two blank cards with "?" on each. Hook "Fair Share?". No pairs, no count. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Fair</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Share?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ fontSize: 190, fontWeight: 900, lineHeight: 1 }}>360</div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Ncard v="?" w={210} size={110} edge={VIO} h={170} />
        <Times />
        <Ncard v="?" w={210} size={110} edge={VIO} h={170} />
      </div>
    </div>
  </ThumbFrame>
);
