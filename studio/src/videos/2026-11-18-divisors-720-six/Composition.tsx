import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, GRN, MarkIcon, OK, PINK, PRIME, SLUG, Say, TICK, Tag, Tile, VIO, Vis, CHIME, range } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [2, 3, 4, 5, 6];
const BLUE = C.blue;
const AMB = C.amber;
const col = (p: number) => PRIME[p];
const tc = (p: number, s: string) => `{\\color{${col(p)}}${s}}`;
const gr = (s: string) => `{\\color{#21c45d}${s}}`;

const Q = <>How many positive divisors of 720 have exactly 6 positive divisors themselves?</>;

// ---------- small pieces ----------
const Para: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, start, end, size = 40, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};

const NumChip: React.FC<{ x: number; y: number; text: string; start: number; end?: number; color?: string; size?: number; fs?: number; ring?: string }> = ({ x, y, text, start, end, color = GRN, size = 96, fs = 56, ring }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: size, height: size, padding: '0 22px', boxSizing: 'border-box', borderRadius: 24, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${0.7 + 0.3 * o})`, border: ring ? `6px solid ${ring}` : undefined }}>
      {text}
    </div>
  );
};

/** A red dashed empty tile slot. */
const Slot: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ x, y, start, end, size = 96, color = ERR }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.2, border: `5px dashed ${color}`, boxSizing: 'border-box', opacity: o }} />;
};

/** Red ring around a tile (or any box). */
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end, color = ERR }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x - 10, top: y - 10, width: w + 20, height: h + 20, borderRadius: 26, border: `7px solid ${color}`, boxSizing: 'border-box', opacity: o }} />;
};

const RuleCard: React.FC<{ start: number; big?: boolean }> = ({ start, big }) => (
  <Card x={big ? 1130 : 1250} y={big ? 150 : 135} w={big ? 730 : 610} start={start} color={VIO} style={{ fontSize: big ? 38 : 32, fontWeight: 700, lineHeight: 1.25, padding: '14px 22px' }}>
    <b style={{ color: VIO }}>Recipe:</b> add 1 to how many times each prime appears, then multiply.
  </Card>
);

/** Violet shape card: a big label (Tex) and optional body. */
const ShapeCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; tex: string; size?: number; outAt?: number; okAt?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, tex, size = 100, outAt, okAt, children }) => {
  const f = useCurrentFrame();
  const out = outAt === undefined ? 0 : ease(f, outAt, 10);
  const ok = okAt === undefined ? 0 : ease(f, okAt, 10);
  const border = out > 0.5 ? ERR : ok > 0.5 ? OK : VIO;
  return (
    <Card x={x} y={y} w={w} start={start} color={border} style={{ height: h >= 200 ? h : undefined, padding: h >= 200 ? '18px 26px' : '6px 26px', background: out > 0.5 ? 'rgba(239,67,67,0.07)' : C.card }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <Tex tex={tex} size={size} color={out > 0.5 ? ERR : VIO} />
        {outAt !== undefined && <div style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: out, fontSize: 44, fontWeight: 900, color: ERR, whiteSpace: 'nowrap' }}><MarkIcon ok={false} size={size * 0.5} start={outAt} />out</div>}
      </div>
      {children}
    </Card>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; marks?: [number, number] }> = ({ x, y, w, size, start, marks }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}>
    {marks ? (
      <>
        How many positive <Mark on={marks[0]}>divisors of 720</Mark> have <Mark on={marks[1]}>exactly 6 positive divisors themselves</Mark>?
      </>
    ) : (
      Q
    )}
  </Card>
);

// ---------- intro ----------
const PAIRS: [number, number][] = [[2, 3], [2, 5], [3, 2], [3, 5], [5, 2], [5, 3]];
const PairCard: React.FC<{ x: number; y: number; p: number; q: number; start: number; end?: number; bad?: number; w?: number; size?: number }> = ({ x, y, p, q, start, end, bad, w = 540, size = 56 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const b = bad === undefined ? 0 : ease(f, bad, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 20px', textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `5px solid ${b > 0.5 ? ERR : 'transparent'}`, opacity: o, transform: `translateY(${(1 - o) * 30}px)` }}>
      <Tex tex={`${tc(p, `${p}`)} \\times ${tc(p, `${p}`)} \\times ${tc(q, `${q}`)}`} size={size} />
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const trap = ease(f, t(0.84), 10);
  return (
    <Bg>
      <Say x={960} y={120} center start={-12} size={200} weight={900}>720</Say>
      {[2, 3, 5].map((p, k) => <Tile key={p} x={771 + k * 134} y={380} p={p} start={-12} size={110} />)}
      <Say x={1190} y={412} start={-12} size={44} color={C.muted}>the primes in 720</Say>
      {PAIRS.map(([p, q], k) => <PairCard key={k} x={120 + (k % 3) * 590} y={610 + Math.floor(k / 3) * 115} p={p} q={q} start={t(0.14 + 0.06 * k)} />)}
      <div style={{ position: 'absolute', left: 150, top: 380, opacity: ease(f, t(0.6), 10), transform: `scale(${0.7 + 0.3 * ease(f, t(0.6), 10)})`, background: VIO, color: '#fff', borderRadius: 30, padding: '4px 40px', fontSize: 96, fontWeight: 900, border: `8px solid ${trap > 0.5 ? ERR : VIO}` }}>6</div>
      <Tag x={150} y={540} start={t(0.84)} color={ERR} size={46}>trap?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={120} y={135} start={at(scene, 1, 0.3)} size={40}>AMC 8-style</Tag>
    <QCard x={120} y={220} w={1680} size={56} start={0} marks={[at(scene, 2, 0.14), at(scene, 2, 0.42)]} />
    <ChoiceRow x={520} y={590} items={CH} size={60} start={() => 4} pulse={(i) => at(scene, 3, 0.1 + 0.17 * i)} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={140} w={1680} size={38} start={-10} />
    <ChoiceRow x={560} y={300} items={CH} size={44} start={() => -10} />
    <Eq x={400} y={470} start={at(scene, 0, 0.35)} tex={`\\fcolorbox{#0cc281}{#ffffff}{$12$} \\times 60 = 720`} size={96} />
    <Tag x={440} y={632} start={at(scene, 0, 0.5)} color={GRN} size={44}>divisor</Tag>
    <Card x={300} y={745} w={1320} start={at(scene, 1, 0.15)} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '14px 24px' }}>
      divisors of 720 with exactly <span style={{ color: VIO }}>6</span> divisors
    </Card>
  </Bg>
);

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={160} w={1060} size={46} start={0} />
    <ChoiceRow x={130} y={520} items={CH} size={48} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-recipe ----------
const Sol1Recipe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const DIV = [1, 2, 3, 4, 6, 12];
  const dt = [0.12, 0.3, 0.46, 0.62, 0.76, 0.9];
  return (
    <Bg>
      <Say x={160} y={140} start={at(scene, 0, 0.5)} size={150} weight={900}>12</Say>
      <Tag x={400} y={180} start={at(scene, 0, 0.7)} end={at(scene, 1, 0.92)} size={54}>6 divisors?</Tag>
      {DIV.map((d, k) => <NumChip key={d} x={160 + k * 112} y={320} text={`${d}`} start={at(scene, 1, dt[k] * 0.9)} color={d === 12 ? GRN : VIO} size={96} />)}
      <Tag x={860} y={334} start={at(scene, 1, 0.94)} color={OK} size={54}>6 ✓</Tag>
      <Eq x={160} y={450} start={at(scene, 2, 0.1)} tex={'12 ='} size={84} />
      {[2, 2, 3].map((p, k) => <Tile key={k} x={420 + k * 110} y={450} p={p} start={at(scene, 2, 0.35 + 0.15 * k)} size={100} />)}
      <Say x={420} y={570} start={at(scene, 3, 0.1)} size={56} color={BLUE}>0, 1, 2</Say>
      <Tag x={420} y={650} start={at(scene, 3, 0.25)} color={BLUE} size={38}>3 options</Tag>
      <Say x={650} y={570} start={at(scene, 3, 0.55)} size={56} color={AMB}>out / in</Say>
      <Tag x={650} y={650} start={at(scene, 3, 0.7)} color={AMB} size={38}>2 options</Tag>
      <Eq x={160} y={730} start={at(scene, 4, 0.1)} tex={`${tc(2, '3')} \\times ${tc(3, '2')} = ${gr('6')}`} size={76} />
      <RuleCard start={at(scene, 4, 0.5)} big />
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

// ---------- sol1-shapes ----------
const Sol1Shapes: SceneComponent = ({ scene }) => (
  <Bg>
    <RuleCard start={-10} />
    <ShapeCard x={120} y={300} w={560} h={470} start={at(scene, 0, 0.2)} tex={'6'} />
    <ShapeCard x={740} y={300} w={1060} h={470} start={at(scene, 0, 0.55)} tex={'3 \\times 2'} />
    <Para x={150} y={470} w={500} start={at(scene, 1, 0.1)} size={42}>one prime, 5 times</Para>
    {range(5).map((k) => <Tile key={k} x={150 + k * 102} y={560} p={2} start={at(scene, 1, 0.3 + 0.08 * k)} size={90} />)}
    <Eq x={160} y={670} start={at(scene, 1, 0.7)} tex={`2^5 = ${gr('32')}`} size={70} />
    <Para x={780} y={470} w={980} start={at(scene, 2, 0.1)} size={42}>one prime twice × a different prime once</Para>
    {[2, 2, 3].map((p, k) => <Tile key={k} x={780 + k * 102} y={560} p={p} start={at(scene, 2, 0.35 + 0.12 * k)} size={90} />)}
    <Eq x={1110} y={560} start={at(scene, 2, 0.7)} tex={`= ${gr('12')}`} size={80} />
  </Bg>
);

// ---------- sol1-check ----------
const TX = [160, 266, 372, 478]; // four blue tiles
const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bad = ease(f, at(scene, 1, 0.55), 10);
  const lit = ease(f, at(scene, 5, 0.76), 10);
  return (
    <Bg>
      <RuleCard start={-10} />
      <ShapeCard x={120} y={135} w={330} h={95} start={-10} tex={'6'} size={64} outAt={at(scene, 1, 0.55)} />
      <ShapeCard x={500} y={135} w={450} h={95} start={-10} tex={'3 \\times 2'} size={64} />
      <Eq x={160} y={245} start={at(scene, 0, 0.1)} tex={'720 = 16 \\times 45'} size={74} />
      <Eq x={820} y={262} start={at(scene, 0, 0.8)} tex={'\\color{#8a91a0}2^4 \\times 3^2 \\times 5'} size={52} />
      {TX.map((x, k) => <Tile key={k} x={x} y={350} p={2} start={at(scene, 0, 0.3 + 0.08 * k)} size={96} />)}
      {[0, 1].map((k) => <Tile key={k} x={760 + k * 106} y={350} p={3} start={at(scene, 0, 0.6 + 0.08 * k)} size={96} />)}
      <Tile x={972} y={350} p={5} start={at(scene, 0, 0.72)} size={96} />
      <Say x={160} y={460} start={at(scene, 0, 0.85)} size={40} color={BLUE}>four 2s</Say>
      <Say x={760} y={460} start={at(scene, 0, 0.88)} size={40} color={AMB}>two 3s</Say>
      <Say x={972} y={460} start={at(scene, 0, 0.92)} size={40} color={PINK}>one 5</Say>
      <Slot x={584} y={350} start={at(scene, 1, 0.1)} />
      <Say x={540} y={510} start={at(scene, 1, 0.3)} end={at(scene, 2, 0.7)} size={40} color={ERR}>no fifth 2</Say>
      <Ring x={972} y={350} w={96} h={96} start={at(scene, 2, 0.45)} />
      <Tag x={1140} y={365} start={at(scene, 2, 0.1)} color={GRN} size={40} end={at(scene, 3, 0)}>squared prime: 2 or 3</Tag>
      <Tag x={1140} y={440} start={at(scene, 2, 0.5)} color={ERR} size={40} end={at(scene, 3, 0)}>only one 5</Tag>
      <Eq x={160} y={540} start={at(scene, 3, 0.05)} tex={'2 \\times 2 = 4'} size={58} />
      <Eq x={160} y={610} start={at(scene, 3, 0.4)} tex={`4 \\times 3 = ${gr('12')}`} size={58} />
      <Eq x={160} y={680} start={at(scene, 3, 0.75)} tex={`4 \\times 5 = ${gr('20')}`} size={58} />
      <Eq x={640} y={540} start={at(scene, 4, 0.05)} tex={'3 \\times 3 = 9'} size={58} />
      <Eq x={640} y={610} start={at(scene, 4, 0.4)} tex={`9 \\times 2 = ${gr('18')}`} size={58} />
      <Eq x={640} y={680} start={at(scene, 4, 0.75)} tex={`9 \\times 5 = ${gr('45')}`} size={58} />
      {[12, 20, 18, 45].map((v, k) => <NumChip key={v} x={1110 + k * 160} y={490} text={`${v}`} start={at(scene, 5, 0.1 + 0.1 * k)} size={90} fs={54} />)}
      <div style={{ position: 'absolute', left: 160, top: 785, display: 'flex', gap: 14 }}>
        {CH.map((c, i) => {
          const on = i === 2 ? lit : 0;
          return (
            <div key={i} style={{ background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 16, padding: '4px 22px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * on})` }}>
              <span style={{ opacity: 0.7, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
      <Chime at={at(scene, 5, 0.74)} />
      <Confetti x={1500} y={715} start={at(scene, 5, 0.68)} seed={720} />
      <Answer x={1520} y={725} value="4" start={at(scene, 5, 0.68)} chime={CHIME} />
      <div style={{ display: 'none' }}>{bad}</div>
    </Bg>
  );
};

// ---------- sol2 ----------
const ROWS: [number, number, number][] = [[6, 1, 1], [1, 6, 1], [1, 1, 6], [3, 2, 1], [2, 3, 1], [3, 1, 2], [1, 3, 2], [2, 1, 3], [1, 2, 3]];
const RES: Record<number, string> = {
  3: `${tc(2, '2')} \\times ${tc(2, '2')} \\times ${tc(3, '3')} = ${gr('12')}`,
  4: `${tc(2, '2')} \\times ${tc(3, '3')} \\times ${tc(3, '3')} = ${gr('18')}`,
  5: `${tc(2, '2')} \\times ${tc(2, '2')} \\times ${tc(5, '5')} = ${gr('20')}`,
  6: `${tc(3, '3')} \\times ${tc(3, '3')} \\times ${tc(5, '5')} = ${gr('45')}`,
};
const CAPS = ['≤ 5', '≤ 3', '≤ 2'];
const CX = [280, 580, 880];
const RY = 292;
const RH = 58;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const t4 = s(4, 0);
  const rowOn = (k: number) => ease(f, s(5, 0.1 + 0.08 * k), 8);
  const flash6 = (k: number) => ease(f, s(6, 0.08 + 0.2 * k), 8);
  const strike = (k: number): number => (k < 3 ? ease(f, s(6, 0.7 + 0.08 * k), 10) : k >= 7 ? ease(f, s(7, 0.6 + 0.08 * (k - 7)), 10) : 0);
  const flash3 = (k: number) => ease(f, s(7, 0.12 + 0.2 * (k - 7)), 8);
  const capBad = (c: number) => {
    if (c === 0) return flash6(0) * (1 - ease(f, s(6, 0.5), 10));
    if (c === 1) return flash6(1) * (1 - ease(f, s(6, 0.5), 10));
    return Math.max(flash6(2) * (1 - ease(f, s(6, 0.5), 10)), flash3(7) * (1 - ease(f, s(7, 0.5), 10)));
  };
  const surv = ease(f, s(8, 0.05), 12);
  return (
    <Bg>
      <RuleCard start={-10} />
      {/* L1-L3: the prime row and the recipe, cleared when the table starts */}
      <Vis b={t4}>
        <Eq x={160} y={150} start={s(0, 0.3)} tex={'720 ='} size={72} />
        {[2, 2, 2, 2, 3, 3, 5].map((p, k) => <Tile key={k} x={450 + k * 88 + (k > 3 ? 30 : 0) + (k > 5 ? 30 : 0)} y={150} p={p} start={s(0, 0.4 + 0.07 * k)} size={80} />)}
        <Say x={450} y={245} start={s(1, 0.2)} size={38} color={BLUE}>0–4 twos</Say>
        <Say x={820} y={245} start={s(1, 0.5)} size={38} color={AMB}>0–2 threes</Say>
        <Say x={1050} y={245} start={s(1, 0.8)} size={38} color={PINK}>0–1 five</Say>
        <Eq x={160} y={340} start={s(2, 0.45)} tex={tc(2, '(\\text{twos} + 1)')} size={60} />
        <Eq x={160} y={340} start={s(3, 0.05)} tex={`\\phantom{${tc(2, '(\\text{twos} + 1)')}} \\times ${tc(3, '(\\text{threes} + 1)')} \\times ${tc(5, '(\\text{fives} + 1)')}`} size={60} />
      </Vis>
      {/* L4: slot headers */}
      {[['twos', 2, '4 + 1'], ['threes', 3, '2 + 1'], ['fives', 5, '1 + 1']].map(([w, p, sm], c) => (
        <Vis key={c} a={t4 + c * 6}>
          <div style={{ position: 'absolute', left: CX[c] - 150, top: 150, width: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <div style={{ width: 62, height: 62, borderRadius: 13, background: col(p as number), color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
            <div style={{ fontSize: 44, fontWeight: 800, color: col(p as number), whiteSpace: 'nowrap' }}>{w} + 1</div>
          </div>
          <div style={{ position: 'absolute', left: CX[c] - 110, top: 222, width: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <div style={{ background: capBad(c) > 0.3 ? ERR : VIO, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900, transform: `scale(${1 + 0.15 * capBad(c)})` }}>{CAPS[c]}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>{sm}</div>
          </div>
        </Vis>
      ))}
      <Tag x={1040} y={215} start={s(4, 0.55)} size={40}>= 6</Tag>
      {ROWS.map((r, k) => {
        const o = rowOn(k);
        const st = strike(k);
        const bad = k < 3 ? flash6(k) : k >= 7 ? flash3(k) : 0;
        const badIdx = k < 3 ? k : 2;
        const y = RY + k * RH;
        const survive = k >= 3 && k <= 6;
        return (
          <div key={k} style={{ position: 'absolute', left: 130, top: y, height: RH, display: 'flex', alignItems: 'center', opacity: o * (1 - 0.65 * st), transform: `translateX(${(1 - o) * -30}px)`, whiteSpace: 'nowrap', textDecoration: st > 0.5 ? 'line-through' : undefined, textDecorationColor: ERR, textDecorationThickness: 5, color: st > 0.5 ? ERR : C.ink }}>
            {r.map((v, c) => (
              <div key={c} style={{ width: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 52, fontWeight: 900, color: bad > 0.4 && c === badIdx ? ERR : st > 0.5 ? ERR : survive && surv > 0.5 ? OK : C.ink, position: 'relative' }}>
                {v}
                {c < 2 && <span style={{ position: 'absolute', right: -14, fontSize: 40, color: C.muted, fontWeight: 700 }}>×</span>}
              </div>
            ))}
            <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginLeft: 20 }}>= 6</div>
            <div style={{ position: 'absolute', left: 0, top: RH / 2 + 5, height: 6, borderRadius: 3, background: ERR, width: 1010 * st }} />
          </div>
        );
      })}
      <Tag x={1220} y={300} start={s(5, 0.1)} end={s(6, 0.6)} size={44}>9 rows</Tag>
      <Tag x={1220} y={300} start={s(6, 0.7)} color={ERR} size={44}>−3</Tag>
      <Para x={1220} y={712} w={420} start={s(7, 0.3)} size={36} color={ERR}>3 = two fives + 1</Para>
      <Tag x={1650} y={700} start={s(7, 0.75)} color={ERR} size={44}>−2</Tag>
      {[3, 4, 5, 6].map((k) => (
        <Eq key={k} x={1220} y={RY + k * RH - 2} start={s(8, 0.15 + 0.12 * (k - 3))} tex={RES[k]} size={46} />
      ))}
      <Tag x={1650} y={RY + 4 * RH - 4} start={s(8, 0.7)} color={OK} size={44}>4 rows</Tag>
      <Tag x={1220} y={770} start={s(9, 0.2)} size={38}>many primes → slot table</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => s(i + 1, 0);
  const slide = ease(f, s(1, 0.55), 18);
  return (
    <Bg>
      {/* L1: A 2 */}
      <ChoiceChip x={160} y={150} letter="A" value={2} start={s(0, 0.05)} end={e(0)} />
      <Card x={160} y={300} w={560} start={s(0, 0.2)} end={e(0)} style={{ textAlign: 'center' }}><Tex tex={`4 \\times 3 = ${gr('12')}`} size={64} /></Card>
      <Card x={780} y={300} w={560} start={s(0, 0.4)} end={e(0)} style={{ textAlign: 'center' }}><Tex tex={`4 \\times 5 = ${gr('20')}`} size={64} /></Card>
      <Card x={160} y={470} w={560} start={s(0, 0.65)} end={e(0)} style={{ textAlign: 'center', border: `5px dashed ${C.muted}`, background: 'transparent', boxShadow: 'none' }}><Tex tex={'\\color{#8a91a0}9 \\times 2 = 18'} size={64} /></Card>
      <Card x={780} y={470} w={560} start={s(0, 0.78)} end={e(0)} style={{ textAlign: 'center', border: `5px dashed ${C.muted}`, background: 'transparent', boxShadow: 'none' }}><Tex tex={'\\color{#8a91a0}9 \\times 5 = 45'} size={64} /></Card>
      <Para x={1400} y={500} w={400} start={s(0, 0.8)} end={e(0)} size={44} color={ERR}>missed!</Para>
      {/* L2: B 3 */}
      <ChoiceChip x={160} y={150} letter="B" value={3} start={s(1, 0.05)} end={s(3, 0)} />
      {[['12', 0], ['20', 1]].map(([v, k]) => <NumChip key={v} x={160 + (k as number) * 170} y={320} text={`${v}`} start={s(1, 0.2 + 0.1 * (k as number))} end={s(3, 0)} size={96} />)}
      <Slot x={500} y={320} start={s(1, 0.4)} end={s(3, 0)} />
      <NumChip x={670} y={320} text="45" start={s(1, 0.35)} end={s(3, 0)} size={96} />
      <Eq x={160} y={520} start={s(2, 0.05)} end={s(3, 0)} tex={`9 \\times 2 = ${gr('18')}`} size={72} />
      <NumChip x={500} y={320 + (1 - slide) * 200} text="18" start={s(1, 0.55)} end={s(3, 0)} size={96} />
      {/* L3: D 5 */}
      <ChoiceChip x={160} y={150} letter="D" value={5} start={s(3, 0.05)} end={s(4, 0)} />
      {[12, 18, 20, 45].map((v, k) => <NumChip key={v} x={160 + k * 150} y={300} text={`${v}`} start={s(3, 0.15 + 0.07 * k)} end={s(4, 0)} size={90} fs={52} />)}
      <NumChip x={800} y={300} text="32" color={ERR} start={s(3, 0.45)} end={s(4, 0)} size={90} fs={52} />
      <Eq x={160} y={460} start={s(3, 0.6)} end={s(4, 0)} tex={'720'} size={64} />
      {range(4).map((k) => <Vis key={k} a={s(3, 0.6)} b={s(4, 0)}><Tile x={340 + k * 100} y={455} p={2} start={s(3, 0.62)} size={84} /></Vis>)}
      <Eq x={160} y={600} start={s(3, 0.7)} end={s(4, 0)} tex={'32'} size={64} />
      {range(5).map((k) => <Vis key={k} a={s(3, 0.7)} b={s(4, 0)}><Tile x={340 + k * 100} y={595} p={2} start={s(3, 0.72 + 0.03 * k)} size={84} /></Vis>)}
      <Vis a={s(3, 0.82)} b={s(4, 0)}>
        <Ring x={740} y={595} w={84} h={84} start={s(3, 0.85)} />
        <MarkIcon ok={false} size={64} x={870} y={605} start={s(3, 0.85)} />
      </Vis>
      {/* L4: E 6 */}
      <ChoiceChip x={160} y={150} letter="E" value={6} start={s(4, 0.05)} end={s(6, 0)} />
      {PAIRS.map(([p, q], k) => <PairCard key={k} x={160 + (k % 3) * 570} y={290 + Math.floor(k / 3) * 120} w={520} p={p} q={q} start={s(4, 0.1 + 0.07 * k)} end={s(6, 0)} />)}
      <Eq x={160} y={570} start={s(5, 0.65)} end={s(6, 0)} tex={`${tc(2, '3')} \\times ${tc(3, '2')} = 6`} size={80} />
      <Para x={640} y={602} w={1150} start={s(5, 0.75)} end={s(6, 0)} size={40} color={C.muted}>3 primes to square × 2 picks for the other</Para>
      {/* L5: 50 and 75 */}
      <Card x={160} y={190} w={760} start={s(6, 0.1)} end={s(7, 0)} color={ERR} style={{ textAlign: 'center' }}>
        <Tex tex={`${tc(5, '5')} \\times ${tc(5, '5')} \\times ${tc(2, '2')} = ${'{\\color{#ef4343}50}'}`} size={64} />
      </Card>
      <Card x={1000} y={190} w={760} start={s(6, 0.1)} end={s(7, 0)} color={ERR} style={{ textAlign: 'center' }}>
        <Tex tex={`${tc(5, '5')} \\times ${tc(5, '5')} \\times ${tc(3, '3')} = ${'{\\color{#ef4343}75}'}`} size={64} />
      </Card>
      <Vis a={s(6, 0.3)} b={s(7, 0)}>
        {[0, 1].map((k) => <Tile key={k} x={420 + k * 100} y={370} p={5} start={s(6, 0.32 + 0.05 * k)} size={84} />)}
        {[0, 1].map((k) => <Tile key={k} x={1260 + k * 100} y={370} p={5} start={s(6, 0.37 + 0.05 * k)} size={84} />)}
        <Say x={160} y={385} start={s(6, 0.3)} size={44} color={ERR}>two 5s</Say>
        <Say x={1000} y={385} start={s(6, 0.35)} size={44} color={ERR}>two 5s</Say>
        <Eq x={160} y={560} start={s(6, 0.6)} tex={'720'} size={64} />
        <Tile x={340} y={555} p={5} start={s(6, 0.65)} size={84} />
        <Say x={460} y={570} start={s(6, 0.7)} size={44} color={C.muted}>just one 5</Say>
      </Vis>
      {/* L6 */}
      <Card x={260} y={330} w={1400} start={s(7, 0.15)} color={VIO} style={{ fontSize: 62, fontWeight: 800, textAlign: 'center', padding: '30px 40px', lineHeight: 1.3 }}>
        Check each shape against the primes your number really has.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <>
    <Card x={160} y={150} w={1060} start={a} style={{ padding: '14px 30px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 48, fontWeight: 800 }}>
        Same number: <span style={{ fontSize: 80, fontWeight: 900 }}>720</span>
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
        {[2, 2, 2, 2, 3, 3, 5].map((p, k) => (
          <div key={k} style={{ width: 90, height: 90, borderRadius: 18, background: col(p), color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
        ))}
      </div>
    </Card>
    <Card x={160} y={500} w={1060} start={b} color={VIO} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.25, padding: '20px 30px' }}>
      How many divisors of 720 have exactly <span style={{ fontSize: 110, fontWeight: 900, color: VIO, lineHeight: 1 }}>8</span> divisors?
    </Card>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VarCard a={at(scene, 0, 0.2)} b={at(scene, 1, 0.1)} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VarCard a={-10} b={-10} />
    <Countdown scene={scene} seconds={5} x={1540} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <ShapeCard x={120} y={150} w={500} h={120} start={s(0, 0.15)} tex={'8'} size={80} outAt={s(1, 0.8)} />
      <ShapeCard x={680} y={150} w={520} h={120} start={s(0, 0.45)} tex={'4 \\times 2'} size={80} okAt={s(2, 0.8)} />
      <ShapeCard x={1260} y={150} w={570} h={120} start={s(0, 0.75)} tex={'2 \\times 2 \\times 2'} size={80} okAt={s(4, 0.3)} />
      {/* col 1 */}
      <Para x={130} y={300} w={480} start={s(1, 0.08)} size={40}>one prime, 7 times</Para>
      {range(7).map((k) => <Slot key={k} x={130 + k * 68} y={380} start={s(1, 0.2 + 0.05 * k)} size={58} color={BLUE} />)}
      <Eq x={130} y={470} start={s(1, 0.5)} tex={'720'} size={52} />
      {range(4).map((k) => <Tile key={k} x={270 + k * 68} y={470} p={2} start={s(1, 0.55 + 0.04 * k)} size={58} />)}
      <Para x={130} y={550} w={480} start={s(1, 0.7)} size={40} color={ERR}>only 4 twos</Para>
      {/* col 2 */}
      <Para x={690} y={300} w={500} start={s(2, 0.08)} size={38}>one prime 3 times × another prime</Para>
      {[2, 2, 2, 2, 3, 3, 5].map((p, k) => <Tile key={k} x={690 + k * 66 + (k > 3 ? 14 : 0) + (k > 5 ? 14 : 0)} y={420} p={p} start={s(2, 0.3)} size={58} />)}
      <MarkIcon ok size={46} x={770} y={490} start={s(2, 0.55)} />
      <MarkIcon ok={false} size={46} x={1005} y={490} start={s(2, 0.7)} />
      <MarkIcon ok={false} size={46} x={1120} y={490} start={s(2, 0.78)} />
      <Eq x={690} y={570} start={s(3, 0.05)} tex={'2 \\times 2 \\times 2 = 8'} size={56} />
      <Eq x={690} y={640} start={s(3, 0.4)} tex={`8 \\times 3 = ${gr('24')}`} size={56} />
      <Eq x={690} y={710} start={s(3, 0.75)} tex={`8 \\times 5 = ${gr('40')}`} size={56} />
      {/* col 3 */}
      <Para x={1270} y={300} w={560} start={s(4, 0.05)} size={40}>3 different primes, once each</Para>
      {[2, 3, 5].map((p, k) => <Tile key={k} x={1270 + k * 100} y={400} p={p} start={s(4, 0.3 + 0.12 * k)} size={84} />)}
      <Eq x={1270} y={510} start={s(4, 0.65)} tex={`2 \\times 3 \\times 5 = ${gr('30')}`} size={56} />
      {/* gather */}
      {[24, 40, 30].map((v, k) => <NumChip key={v} x={1100 + k * 140} y={625} text={`${v}`} start={s(5, 0.1 + 0.1 * k)} size={90} fs={54} />)}
      <Chime at={s(5, 0.92)} />
      <Confetti x={1620} y={725} start={s(5, 0.9)} seed={8} />
      <Answer x={1620} y={725} value="3" start={s(5, 0.9)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={260} y={170} w={1400} start={at(scene, 0, 0.3)} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.4, padding: '24px 40px' }}>
      <span style={{ color: VIO }}>1.</span> Find the shapes with 6 divisors
    </Card>
    <Card x={260} y={310} w={1400} start={at(scene, 1, 0.15)} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.4, padding: '24px 40px' }}>
      <span style={{ color: VIO }}>2.</span> Check which ones your number can afford
    </Card>
    <Card x={260} y={500} w={640} start={at(scene, 2, 0.1)} color={VIO} style={{ textAlign: 'center' }}>
      <Tex tex={'p \\times p \\times p \\times p \\times p'} size={56} />
      <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, marginTop: 8 }}>one prime, 5 times</div>
    </Card>
    <Card x={960} y={500} w={700} start={at(scene, 2, 0.5)} color={VIO} style={{ textAlign: 'center' }}>
      <Tex tex={'p \\times p \\times q'} size={56} />
      <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, marginTop: 8 }}>p, q = different primes</div>
    </Card>
    <SignOff start={at(scene, 3, 0.1)} text="Happy counting!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-recipe': Sol1Recipe,
  'sol1-shapes': Sol1Shapes,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: 720 = its primes over three blank pairing cards ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Think</span>, <span key="b">it&apos;s <span style={{ color: ERR }}>6?</span></span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <text x={20} y={110} fontSize={110} fontWeight={900} fill={C.ink}>720 =</text>
      {[2, 2, 2, 2, 3, 3, 5].map((p, k) => (
        <g key={k}>
          <rect x={20 + k * 92} y={150} width={80} height={80} rx={16} fill={col(p)} />
          <text x={60 + k * 92} y={209} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff">{p}</text>
        </g>
      ))}
      {[[2, 2, 3], [3, 3, 5], [5, 5, 2]].map((t, k) => (
        <g key={k}>
          <rect x={20} y={290 + k * 100} width={470} height={84} rx={22} fill="#fff" stroke={C.line} strokeWidth={4} />
          {t.map((p, j) => (
            <g key={j}>
              <text x={50 + j * 140} y={350 + k * 100} fontSize={56} fontWeight={900} fill={col(p)}>{p}</text>
              {j < 2 && <text x={110 + j * 140} y={350 + k * 100} fontSize={50} fontWeight={800} fill={C.muted}>×</text>}
            </g>
          ))}
          <text x={560} y={355 + k * 100} fontSize={70} fontWeight={900} fill={C.muted}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
