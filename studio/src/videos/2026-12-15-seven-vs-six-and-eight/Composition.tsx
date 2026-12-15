import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Arrow, Die, G, Sv, W, endV } from './kit';
import { Badge, Card, Chime, ERR, Eq, Fade, MarkIcon, OK, SLUG, Say, Tag, TICK } from './parts';

export { SLUG };

const ANN = C.violet; // 7
const BEN = C.primary; // 6 and 8
const BEN_D = '#087a52'; // darker outline for the 8
const GREY = '#dfe3ea';
const INK2 = '#6b7280';
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const pulse = (f: number, t: number, hold = 30) => ease(f, t, 8) * (1 - ease(f, t + hold, 12));
const col = (n: number) => (n === 7 ? ANN : BEN);

// ---------- sum chip (SVG) ----------
const Chip: React.FC<{ x: number; y: number; n: number | string; color?: string; start?: number; end?: number; w?: number; h?: number; ring?: string; dim?: number; strike?: boolean; glow?: number; font?: number }> = ({
  x, y, n, color, start = -10, end, w = 150, h = 110, ring, dim = 0, strike, glow = 0, font,
}) => {
  const f = useCurrentFrame();
  const s = start < 0 ? 1 : pop(f, start);
  const o = (end === undefined ? 1 : 1 - ease(f, end, 10)) * (1 - 0.75 * dim);
  if (s <= 0.01 || o < 0.01) return null;
  const c = color ?? col(Number(n));
  const fs = font ?? h * 0.74;
  return (
    <g opacity={o} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-(x + w / 2)} ${-(y + h / 2)})`}>
      {glow > 0 && <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={34} fill="none" stroke={c} strokeWidth={10} opacity={0.35 * glow} />}
      <rect x={x} y={y} width={w} height={h} rx={26} fill={c} stroke={ring ?? 'none'} strokeWidth={ring ? 8 : 0} />
      <text x={x + w / 2} y={y + h * 0.5 + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight={900} fill="#fff">
        {n}
      </text>
      {strike && <line x1={x + 8} y1={y + h - 8} x2={x + w - 8} y2={y + 8} stroke={INK2} strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};

/** Crown above a point. */
const Crown: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-50 40 L-60 -20 L-25 10 L0 -35 L25 10 L60 -20 L50 40 Z" fill={C.amber} stroke="#c47d00" strokeWidth={5} strokeLinejoin="round" />
      <rect x={-50} y={40} width={100} height={14} rx={5} fill="#c47d00" />
    </g>
  );
};

// ---------- race bar (SVG): segments sized by ways ----------
type Seg = { n: number | string; ways: number; color: string; ring?: string; label?: string };
const RaceBar: React.FC<{ x: number; y: number; unit: number; segs: Seg[]; start: number; end?: number; h?: number }> = ({ x, y, unit, segs, start, end, h = 80 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  let cx = x;
  return (
    <g opacity={o}>
      {segs.map((s, i) => {
        const w = s.ways * unit * ease(f, start + i * 5, 14);
        const px = cx;
        cx += s.ways * unit + 6;
        return (
          <g key={i}>
            <rect x={px} y={y} width={w} height={h} rx={20} fill={s.color} stroke={s.ring ?? 'none'} strokeWidth={s.ring ? 8 : 0} />
            {w > 120 && (
              <text x={px + w / 2} y={y + h / 2 + 20} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff" opacity={ease(f, start + 14, 8)}>
                {s.label ?? s.n}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

// ---------- ways grid (6 x 6) ----------
type GridState = {
  show?: number; // overall draw-in progress by row, 0..1 for the whole grid
  lit?: Record<number, number>; // 0..1 per sum 6/7/8
  grey?: number; // 1 = grey cells fully visible, 0 = gone
  cross6?: number; // 0..1 sum-6 cells turn grey (crossed out)
  pulseGrey?: number;
};
const WaysGrid: React.FC<{ ox: number; oy: number; cell: number; st: GridState }> = ({ ox, oy, cell, st }) => {
  const show = st.show ?? 1;
  return (
    <g>
      {range(6).map((r) =>
        range(6).map((c) => {
          const sum = r + c + 2;
          const rowP = Math.max(0, Math.min(1, show * 7 - r)); // row-by-row draw
          if (rowP <= 0.01) return null;
          const key = sum >= 6 && sum <= 8;
          const lit = key ? st.lit?.[sum] ?? 0 : 0;
          const crossed = sum === 6 ? st.cross6 ?? 0 : 0;
          let fill = '#fff';
          let stroke = '#c4cad6';
          let sw = 3;
          let o = rowP;
          let txt = C.muted;
          if (key) {
            const base = sum === 7 ? ANN : BEN;
            const k = lit * (1 - crossed);
            fill = k > 0.02 ? base : '#fff';
            if (crossed > 0.5) fill = GREY;
            txt = k > 0.5 ? '#fff' : C.muted;
            if (sum === 8 && lit > 0.02 && crossed < 0.5) {
              stroke = BEN_D;
              sw = 8;
            }
          } else {
            fill = GREY;
            o = rowP * (0.15 + 0.85 * (st.grey ?? 1));
          }
          const pg = !key ? (st.pulseGrey ?? 0) : 0;
          return (
            <g key={`${r}-${c}`} opacity={o}>
              <rect x={ox + c * cell + 3} y={oy + r * cell + 3} width={cell - 6} height={cell - 6} rx={12} fill={fill} stroke={pg > 0.05 ? C.amber : stroke} strokeWidth={pg > 0.05 ? 6 : sw} />
              <text x={ox + c * cell + cell / 2} y={oy + r * cell + cell / 2 + 11} textAnchor="middle" fontSize={32} fontWeight={800} fill={txt}>
                {sum}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );
};

// ---------- question card ----------
const CLAUSES = ['Two fair dice are rolled again and again.', 'The game ends as soon as a sum of 7 appears (Ann wins),', 'or once a sum of 6 and a sum of 8 have both appeared (Ben wins).', 'What is the probability that Ann wins?'];
const Hl: React.FC<{ on?: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = on === undefined ? 0 : ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: (number | undefined)[]; start?: number }> = ({ x, y, w, size, marks = [], start = -10 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.35, padding: '20px 34px' }}>
    {CLAUSES[0]}{' '}
    <Hl on={marks[0]} color={C.violetSoft}>
      <span style={{ color: ANN }}>The game ends as soon as a sum of 7 appears (Ann wins),</span>
    </Hl>{' '}
    <Hl on={marks[1]} color={C.primarySoft}>
      <span style={{ color: '#0a8f61' }}>or once a sum of 6 and a sum of 8 have both appeared (Ben wins).</span>
    </Hl>{' '}
    <Hl on={marks[2]} color="rgba(51,51,51,0.12)">What is the probability that Ann wins?</Hl>
  </Card>
);

const CHOICES = ['\\dfrac{25}{88}', '\\dfrac{3}{8}', '\\dfrac{6}{11}', '\\dfrac{63}{88}', '\\dfrac{96}{121}'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; hl?: (i: number) => number; win?: number; w?: number }> = ({ x, y, size = 60, start = -5, hl, win, w = 330 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const pu = hl ? pulse(f, hl(i), 40) : 0;
        const wn = i === 3 && win !== undefined ? ease(f, win, 12) : 0;
        return (
          <div key={i} style={{ width: w / 2 + 70, boxSizing: 'border-box', background: wn > 0.02 ? OK : C.card, color: wn > 0.5 ? '#fff' : C.ink, borderRadius: 20, padding: '10px 14px', fontSize: size, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `5px solid rgba(51,51,51,${pu})` : '5px solid transparent', transform: `scale(${1 + 0.07 * pu + 0.08 * wn})` }}>
            <span style={{ opacity: 0.55, fontSize: size * 0.6, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const LaneTag: React.FC<{ x: number; y: number; who: 'Ann' | 'Ben'; start: number; end?: number; size?: number }> = ({ x, y, who, start, end, size = 46 }) => (
  <Tag x={x} y={y} start={start} end={end} color={who === 'Ann' ? ANN : BEN} size={size}>{who}</Tag>
);

// ================= intro =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t10 = W(scene, 0, 'a six or');
  const t6 = W(scene, 0, 'A seven');
  const tCrown = at(scene, 1, 0.55);
  const bounce = Math.abs(Math.sin(f / 9)) * 16;
  const fa = [3, 5, 1][Math.floor(f / 14) % 3];
  const fb = [2, 4, 6][Math.floor(f / 14 + 1) % 3];
  return (
    <Bg>
      <Sv>
        <Die x={780} y={120 - bounce * 0.3} s={150} v={fa} rot={-8} />
        <Die x={990} y={130 - bounce * 0.2} s={150} v={fb} rot={9} />
        <Chip x={270} y={370} n={6} start={t10 - 4} />
        <Chip x={450} y={370} n={8} start={t10 + 6} ring={BEN_D} />
        <Chip x={1360} y={370} n={7} start={t6 - 4} />
        <g transform="translate(1522 362) rotate(22)">
          <Crown x={0} y={0} start={tCrown} />
        </g>
      </Sv>
      <LaneTag x={270} y={270} who="Ben" start={t10 - 6} />
      <LaneTag x={1360} y={270} who="Ann" start={t6 - 6} />
      <Say x={375} y={510} start={t10 + 14} size={56} color="#0a8f61" center>5 + 5 = 10 ways</Say>
      <Say x={1435} y={510} start={t6 + 6} size={56} color={ANN} center>6 ways</Say>
      <Sv>
        <RaceBar x={480} y={650} unit={60} start={t10 + 24} segs={[{ n: 10, ways: 10, color: BEN }]} />
        <RaceBar x={1090} y={650} unit={60} start={t6 + 14} segs={[{ n: 6, ways: 6, color: ANN }]} />
      </Sv>
      <Tag x={900} y={395} start={tCrown + 4} color={C.amber} size={44}>usually wins?!</Tag>
    </Bg>
  );
};

// ================= question =================
const Question: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0.05) => at(scene, i, k);
  return (
    <Bg>
      <QCard x={110} y={130} w={1700} size={52} marks={[t(1), t(2), t(3)]} />
      <ChoiceRow x={140} y={600} size={72} hl={(i) => [W(scene, 4, 'Choice A'), W(scene, 4, 'Choice B'), W(scene, 4, 'Choice C'), W(scene, 5, 'Choice D'), W(scene, 5, 'Choice E')][i]} w={480} />
    </Bg>
  );
};

// ================= asked =================
const Box: React.FC<{ x: number; y: number; start: number; tick?: number; cross?: number; label: string; color: string; size?: number }> = ({ x, y, start, tick, cross, label, color, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.01) return null;
  const tk = tick === undefined ? 0 : ease(f, tick, 10);
  const cr = cross === undefined ? 0 : ease(f, cross, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}>
      <svg width={size} height={size} viewBox="0 0 54 54">
        <rect x={3} y={3} width={48} height={48} rx={10} fill={tk > 0.02 ? color : '#fff'} stroke={color} strokeWidth={5} />
        {tk > 0.02 && <path d="M14 28 L23 37 L40 17" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - tk)} />}
        {cr > 0.02 && <path d="M15 15 L39 39 M39 15 L15 39" stroke={ERR} strokeWidth={8} fill="none" strokeLinecap="round" opacity={cr} />}
      </svg>
      <div style={{ fontSize: 60, fontWeight: 800 }}>{label}</div>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const tBen = W(scene, 1, 'Ben needs');
  const tAnd = W(scene, 1, 'AND');
  const tAnn = at(scene, 2, 0.02);
  const L3 = at(scene, 3, 0);
  const strip = [6, 6, 7];
  const tk = [W(scene, 3, 'six, six'), W(scene, 3, 'six, six') + 26, W(scene, 3, 'seven.') ];
  return (
    <Bg>
      <QCard x={110} y={120} w={1700} size={40} start={-100} />
      <Card x={110} y={330} w={760} start={tBen - 4} color={BEN} style={{ height: 330 }}>{null}</Card>
      <Say x={150} y={345} start={tBen} size={56} color="#0a8f61">Ben needs</Say>
      <Box x={150} y={430} start={W(scene, 1, 'at least one six')} tick={tk[0]} label="a 6" color={BEN} />
      <Say x={175} y={512} start={tAnd} size={46} color={INK2} weight={900}>AND</Say>
      <Box x={150} y={565} start={W(scene, 1, 'at least one eight')} cross={at(scene, 3, 0.8)} label="an 8" color={BEN} />
      <Card x={920} y={330} w={890} start={tAnn - 4} color={ANN} style={{ height: 330 }}>{null}</Card>
      <Say x={960} y={345} start={tAnn} size={56} color={ANN}>Ann needs</Say>
      <Box x={960} y={470} start={tAnn + 6} tick={tk[2]} label="one 7 before Ben is done" color={ANN} size={64} />
      <Fade a={tk[2] + 8}>
        <Tag x={1440} y={575} start={tk[2] + 8} color={ANN} size={46}>Ann wins</Tag>
      </Fade>
      {/* roll strip */}
      <Sv>
        {strip.map((n, i) => (
          <Chip key={i} x={730 + i * 150} y={700} w={120} h={90} n={n} start={tk[i]} font={64} />
        ))}
      </Sv>
      <Say x={540} y={720} start={L3 + 2} size={46} color={INK2}>rolls:</Say>
      <Say x={730 + 150 + 60} y={795} start={tk[1] + 4} size={38} color={INK2} center>already have it</Say>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={110} y={130} w={1700} size={48} />
    <ChoiceRow x={140} y={360} size={60} w={480} />
    <Countdown scene={scene} seconds={5} x={960} y={800} tick={TICK} />
  </Bg>
);

// ================= sol1-count =================
const GX = 150, GY = 150, CELL = 100;
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'Two dice');
  const t6 = W(scene, 1, 'A sum of six');
  const t7 = W(scene, 1, 'A sum of seven');
  const t8 = W(scene, 1, 'A sum of eight');
  const tNone = at(scene, 2, 0.35);
  const tFade = at(scene, 3, 0.2);
  const L4 = at(scene, 4, 0);
  const st: GridState = {
    show: ease(f, t0, 40),
    lit: { 6: ease(f, t6, 10), 7: ease(f, t7, 10), 8: ease(f, t8, 10) },
    grey: 1 - ease(f, tFade, 16),
    pulseGrey: pulse(f, tNone, 50),
  };
  return (
    <Bg>
      <Sv>
        <WaysGrid ox={GX} oy={GY} cell={CELL} st={st} />
        <Chip x={880} y={190} w={140} h={100} n={5} color={BEN} start={t6 + 6} font={70} />
        <Chip x={880} y={330} w={140} h={100} n={6} color={ANN} start={t7 + 6} font={70} />
        <Chip x={880} y={470} w={140} h={100} n={5} color={BEN} ring={BEN_D} start={t8 + 6} font={70} />
      </Sv>
      <Say x={150} y={780} start={t0 + 20} size={50} color={INK2}>36 ways</Say>
      <Say x={1040} y={205} start={t6 + 8} size={52} color="#0a8f61">sum 6</Say>
      <Say x={1040} y={345} start={t7 + 8} size={52} color={ANN}>sum 7</Say>
      <Say x={1040} y={485} start={t8 + 8} size={52} color="#0a8f61">sum 8</Say>
      <Tag x={1320} y={250} start={tNone} end={tFade + 10} color={C.amber} size={48}>changes nothing</Tag>
      <Say x={1320} y={330} start={tNone + 6} end={tFade + 10} size={44} color={INK2}>20 grey cells</Say>
      <Eq x={1100} y={640} start={L4 + 4} tex="5 + 6 + 5 = 16" size={72} />
      <Say x={1100} y={740} start={L4 + 14} size={46} color={INK2}>rolls that matter</Say>
    </Bg>
  );
};

// ================= sol1-first =================
// small grid on the left, tree on the right
const MX = 90, MY = 160, MC = 56;
const Node: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode; fill?: boolean; dim?: number }> = ({ x, y, w, h = 90, start, end, color, size = 46, children, fill = true, dim = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * (1 - 0.65 * dim);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: fill ? color : '#fff', color: fill ? '#fff' : color, border: `6px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
      {children}
    </div>
  );
};
const Edge: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color: string; end?: number; dim?: number }> = ({ x1, y1, x2, y2, start, color, end, dim = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * (1 - 0.6 * dim);
  if (p < 0.01) return null;
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * ease(f, start, 14)} y2={y1 + (y2 - y1) * ease(f, start, 14)} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={p} />;
};

const SolFirst: SceneComponent = ({ scene }) => {
  const t0 = at(scene, 0, 0.25);
  const t1 = W(scene, 1, 'A seven');
  const t1b = W(scene, 1, 'six over sixteen');
  const t1c = W(scene, 1, 'instant win');
  const t2 = W(scene, 2, 'It\'s a six');
  const t2b = W(scene, 2, 'chance ten');
  const st: GridState = { show: 1, lit: { 6: 1, 7: 1, 8: 1 }, grey: 0 };
  return (
    <Bg>
      <Sv>
        <WaysGrid ox={MX} oy={MY} cell={MC} st={st} />
        <Edge x1={1100} y1={265} x2={800} y2={385} start={t1} color={ANN} />
        <Edge x1={1100} y1={265} x2={1400} y2={385} start={t2} color={BEN} />
      </Sv>
      <Node x={820} y={175} w={560} start={t0} color={INK2} fill={false} size={42}>first roll that matters</Node>
      <Node x={720} y={390} w={160} start={t1 + 8} color={ANN} size={60}>7</Node>
      <Eq x={800} y={500} center start={t1b} tex="\dfrac{6}{16} = \dfrac{3}{8}" size={64} color={ANN} />
      <Tag x={800} y={690} center start={t1c} color={ANN} size={50}>Ann wins</Tag>
      <Node x={1240} y={390} w={320} start={t2 + 8} color={BEN} size={52}>6 or 8</Node>
      <Eq x={1400} y={500} center start={t2b} tex="\dfrac{10}{16} = \dfrac{5}{8}" size={64} color="#0a8f61" />
      <Node x={1310} y={680} w={180} start={t2b + 20} color={C.muted} fill={false} size={62}>?</Node>
    </Bg>
  );
};

// ================= sol1-race =================
const SolRace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'Say it was');
  const tCr = W(scene, 0, 'Cross them out');
  const t1 = W(scene, 1, 'It\'s a race');
  const t2 = W(scene, 2, 'Only eleven');
  const t3 = at(scene, 3, 0.02);
  const t3b = W(scene, 3, 'Six over eleven again');
  const st: GridState = { show: 1, lit: { 6: 1, 7: 1, 8: 1 }, grey: 0, cross6: ease(f, tCr, 14) };
  return (
    <Bg>
      <Sv>
        <WaysGrid ox={MX} oy={MY} cell={MC} st={st} />
        <Chip x={500} y={150} w={110} h={86} n={6} start={t0} end={t3 - 6} font={60} />
        <Chip x={500} y={150} w={110} h={86} n={8} start={t3} ring={BEN_D} font={60} />
        <RaceBar x={500} y={290} unit={64} start={t1} end={t3 - 6} segs={[{ n: 8, ways: 5, color: BEN, ring: BEN_D, label: '8' }, { n: 7, ways: 6, color: ANN, label: '7' }]} />
        <RaceBar x={500} y={290} unit={64} start={t3} segs={[{ n: 6, ways: 5, color: BEN, label: '6' }, { n: 7, ways: 6, color: ANN, label: '7' }]} />
        <Edge x1={630} y1={585} x2={500} y2={645} start={t3b + 6} color={ANN} />
        <Edge x1={630} y1={585} x2={900} y2={645} start={t3b + 6} color={C.muted} />
      </Sv>
      <Say x={640} y={170} start={t0 + 4} end={t3 - 6} size={46} color={INK2}>Ben has his 6</Say>
      <Say x={640} y={170} start={t3 + 4} size={46} color={INK2}>Ben has his 8</Say>
      <Say x={660} y={385} start={t1 + 18} size={46} color="#0a8f61" center>5 ways</Say>
      <Say x={1018} y={385} start={t1 + 22} size={46} color={ANN} center>6 ways</Say>
      <Say x={500} y={450} start={t2 - 2} end={t3 - 6} size={46} color={INK2}>11 rolls matter</Say>
      <Say x={500} y={450} start={t3 + 8} size={46} color={INK2}>if 8 first: same race</Say>
      <Eq x={1018} y={448} center start={t2 + 10} tex="\dfrac{6}{11}" size={68} color={ANN} />
      <Tag x={1110} y={490} start={t2 + 14} color={ANN} size={44}>7 wins the race</Tag>
      <Node x={500} y={505} w={260} h={80} start={t3b + 4} color={BEN} size={44}>6 or 8</Node>
      <Node x={330} y={650} w={340} h={150} start={t3b + 14} color={ANN} size={40}>
        <Tex tex="\dfrac{6}{11}" size={56} color="#fff" />&nbsp;Ann wins
      </Node>
      <Node x={730} y={650} w={340} h={150} start={t3b + 24} color={C.muted} size={40}>
        <Tex tex="\dfrac{5}{11}" size={56} color="#fff" />&nbsp;Ben wins
      </Node>
    </Bg>
  );
};

// ================= sol1-add =================
const SolAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.25);
  const t1 = at(scene, 1, 0.1);
  const t2 = W(scene, 2, 'That\'s sixty-three');
  const tAns = W(scene, 2, 'The answer is D');
  const t3 = at(scene, 3, 0.02);
  const t3b = W(scene, 3, 'Ben needs');
  return (
    <Bg>
      <Eq x={120} y={140} start={t0} tex="P(\text{Ann}) = \dfrac{3}{8} + \dfrac{5}{8}\cdot\dfrac{6}{11}" size={72} />
      <Say x={1030} y={165} start={t0 + 10} size={38} color={ANN} center>7 first</Say>
      <Say x={1030} y={225} start={t0 + 14} size={38} color="#0a8f61">then 6 or 8, then 7 wins</Say>
      <Eq x={420} y={335} start={t1} tex="= \dfrac{33}{88} + \dfrac{30}{88}" size={72} />
      <Eq x={420} y={525} start={t2} tex="= \dfrac{63}{88}" size={80} color={OK} />
      <div style={{ opacity: 1 - ease(f, t3 - 8, 12) }}><ChoiceRow x={140} y={735} size={50} win={tAns} start={tAns - 30} w={400} /></div>
      <div style={{ opacity: 1 - ease(f, t3 - 8, 12) }}><Badge x={1560} y={600} start={tAns + 4} text="D" /></div>
      <Chime at={endV(scene, 2, -4)} volume={0.3} />
      <Eq x={740} y={560} start={t3} tex="\approx 0.716 \approx 72\%" size={64} color={INK2} />
      <Sv>
        <g opacity={ease(f, t3b - 4, 12)}>
          <rect x={1300} y={340} width={300} height={56} rx={16} fill={BEN} />
          <rect x={1606} y={340} width={180} height={56} rx={16} fill={ANN} />
        </g>
      </Sv>
      <Say x={1300} y={410} start={t3b} size={40} color={INK2}>10 ways vs 6 ways</Say>
      <Tag x={1300} y={465} start={t3b + 8} color={BEN} size={42}>but Ben needs TWO hits</Tag>
    </Bg>
  );
};

// ================= sol2-setup =================
const STRIP = [4, 9, 6, 11, 6, 3, 8, 5, 7];
const SolSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.3);
  const t1 = at(scene, 1, 0.05);
  const t2 = at(scene, 2, 0.35);
  const t3 = at(scene, 3, 0.02);
  const t4 = at(scene, 4, 0.1);
  const t4b = W(scene, 4, 'An eight before');
  const t5 = at(scene, 5, 0.02);
  const cw = 130, gap = 14, sx = 150, sy = 230;
  const cx = (i: number) => sx + i * (cw + gap);
  const ring = (i: number) => (i === 8 ? ANN : i === 2 || i === 6 ? BEN : undefined);
  return (
    <Bg>
      <Eq x={140} y={110} start={t0} tex="P(\text{Ann}) = 1 - P(\text{Ben})" size={64} />
      <Sv>
        {STRIP.map((n, i) => {
          const rg = ring(i);
          const rt = i === 8 ? t2 : t2 + 10 + (i === 2 ? 0 : 14);
          const ro = rg ? ease(f, rt, 10) : 0;
          return (
            <g key={i}>
              <Chip x={cx(i)} y={sy} w={cw} h={100} n={n} color={n === 7 ? ANN : n === 6 || n === 8 ? BEN : '#9aa3b2'} start={t1 + i * 7} font={66} />
              {ro > 0.02 && <rect x={cx(i) - 10} y={sy - 10} width={cw + 20} height={120} rx={30} fill="none" stroke={rg} strokeWidth={9} opacity={ro} />}
            </g>
          );
        })}
        <text x={cx(9) + 10} y={sy + 76} fontSize={80} fontWeight={900} fill={C.muted} opacity={ease(f, t1 + 66, 10)}>…</text>
        <RaceBar x={150} y={510} unit={52} start={t3} end={t5 - 4} segs={[{ n: 6, ways: 5, color: BEN, label: '6' }, { n: 7, ways: 6, color: ANN, label: '7' }]} h={70} />
      </Sv>
      <Say x={cx(1)} y={350} start={t2 + 30} size={44} color="#0a8f61" center>a 6 and an 8 before…</Say>
      <Say x={cx(8) + 70} y={350} start={t2 + 6} size={44} color={ANN} center>first 7</Say>
      <Tag x={cx(3)} y={410} start={t2 + 34} color={BEN} size={44}>Ben wins</Tag>
      <Eq x={800} y={430} start={t4} end={t5 - 4} tex="P(6 \text{ before } 7) = \dfrac{5}{11}" size={64} />
      <Eq x={800} y={610} start={t4b} end={t5 - 4} tex="P(8 \text{ before } 7) = \dfrac{5}{11}" size={64} />
      <Eq x={150} y={520} start={t5} tex="P(6 \text{ or } 8 \text{ before } 7) = \dfrac{5}{8}" size={68} color="#0a8f61" />
      <Say x={150} y={690} start={t5 + 8} size={44} color={INK2}>= the green branch of our first-roll tree</Say>
    </Bg>
  );
};

// ================= sol2-overlap =================
const SolOverlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const t0 = L(0), t0b = W(scene, 0, 'twice');
  const t1 = L(1);
  const t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5);
  const cxL = 330, cxR = 570, cy = 450, R = 190;
  const pL = ease(f, t0, 16), pR = ease(f, t0 + 20, 16);
  const outer = 1 - 0.85 * ease(f, t1, 14);
  const ov = ease(f, t0b - 10, 12);
  const mid = (cxL + cxR) / 2;
  return (
    <Bg>
      <Sv>
        <defs>
          <clipPath id="clipL"><circle cx={cxL} cy={cy} r={R} /></clipPath>
        </defs>
        <circle cx={cxL} cy={cy} r={R * pL} fill={BEN} opacity={0.35 * outer} stroke={BEN_D} strokeWidth={6} />
        <circle cx={cxR} cy={cy} r={R * pR} fill={BEN} opacity={0.35 * outer} stroke={BEN_D} strokeWidth={6} />
        <g clipPath="url(#clipL)">
          <circle cx={cxR} cy={cy} r={R} fill="#087a52" opacity={0.55 * ov} />
        </g>
        <text x={cxL - 75} y={cy - 40} textAnchor="middle" fontSize={40} fontWeight={900} fill="#0a5c3e" opacity={outer * pL}>6 before 7</text>
        <text x={cxR + 75} y={cy - 40} textAnchor="middle" fontSize={40} fontWeight={900} fill="#0a5c3e" opacity={outer * pR}>8 before 7</text>
      </Sv>
      <div style={{ opacity: outer }}>
        <Eq x={cxL - 75} y={cy - 5} center start={t0 + 14} tex="\dfrac{5}{11}" size={56} color="#0a8f61" />
        <Eq x={cxR + 75} y={cy - 5} center start={t0 + 34} tex="\dfrac{5}{11}" size={56} color="#0a8f61" />
      </div>
      <Say x={mid} y={190} start={t0b} size={44} color={C.amber} center>both</Say>
      <Tag x={mid} y={cy - 40} center start={t0b + 4} end={t3} color={C.amber} size={52}>×2</Tag>
      <Eq x={mid} y={665} center start={t1 + 6} tex="\text{either} = \dfrac{5}{8}" size={56} color={INK2} />
      <Tag x={mid} y={cy - 40} center start={t3 + 10} color={BEN_D} size={50}>Ben</Tag>
      <Eq x={900} y={130} start={t2} tex="P(\text{both}) = \dfrac{5}{11} + \dfrac{5}{11} - \dfrac{5}{8}" size={56} />
      <Eq x={900} y={285} start={t3} tex="= \dfrac{80}{88} - \dfrac{55}{88} = \dfrac{25}{88}" size={60} color="#0a8f61" />
      <Eq x={900} y={450} start={t4} tex="P(\text{Ann}) = 1 - \dfrac{25}{88} = \dfrac{63}{88}" size={60} color={OK} />
      <Tag x={900} y={625} start={t4 + 16} color={OK} size={52}>✓ Same answer!</Tag>
      <Card x={730} y={715} w={1150} start={t5} color={ANN} style={{ padding: '10px 24px', textAlign: 'center', whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 38, fontWeight: 800 }}>needs BOTH → </span>
        <Tex tex="P(A) + P(B) - P(A \text{ or } B)" size={56} />
      </Card>
    </Bg>
  );
};

// ================= traps =================
const ChoiceChip: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: 125, background: ERR, color: '#fff', borderRadius: 28, padding: '12px 34px', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14, opacity: o }}>
      <span style={{ opacity: 0.8, fontSize: 46 }}>{letter}</span>
      <Tex tex={value} size={64} color="#fff" />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const [L1, L2, L3, L4, L5, L6] = [L(1, 0), L(2, 0), L(3, 0), L(4, 0), L(5, 0), L(6, 0)];
  const flash = pulse(f, L2 + 10, 70);
  const tEarly = W(scene, 6, 'One early seven');
  const strikeBoth = ease(f, tEarly, 12);
  return (
    <Bg>
      <ChoiceChip letter="A" value="\dfrac{25}{88}" start={-10} end={L1} />
      <ChoiceChip letter="B" value="\dfrac{3}{8}" start={L1} end={L3} />
      <ChoiceChip letter="C" value="\dfrac{6}{11}" start={L3} end={L5} />
      <ChoiceChip letter="E" value="\dfrac{96}{121}" start={L5} />
      {/* A */}
      <Fade a={-10} b={L1}>
        <Say x={470} y={190} start={W(scene, 0, 'Ben\'s chance')} size={56} color="#0a8f61">= Ben's chance</Say>
        <Eq x={110} y={420} start={W(scene, 0, 'Don\'t stop')} tex="P(\text{Ann}) = {\color{#ef4343}\boxed{1 -}}\ \dfrac{25}{88}" size={72} />
        <Tag x={430} y={620} start={W(scene, 0, 'Don\'t stop') + 12} color={ERR} size={48}>missing "1 −"</Tag>
      </Fade>
      {/* B */}
      <Fade a={L1} b={L3}>
        <Sv>
          <Edge x1={1250} y1={390} x2={1050} y2={480} start={L1 + 6} color={ANN} />
          <Edge x1={1250} y1={390} x2={1470} y2={480} start={L1 + 6} color={BEN} />
          <Edge x1={1470} y1={570} x2={1470} y2={650} start={L2 + 6} color={ANN} />
          <rect x={1310} y={465} width={320} height={120} rx={30} fill="none" stroke={ERR} strokeWidth={8} opacity={flash} />
        </Sv>
        <Eq x={110} y={420} start={L1 + 4} tex="\dfrac{3}{8} = \dfrac{6}{16}" size={72} color={ANN} />
        <Say x={110} y={600} start={L1 + 14} size={44} color={INK2}>only this 7 first</Say>
        <Node x={970} y={485} w={160} start={L1 + 10} color={ANN} size={60}>7</Node>
        <Node x={1340} y={485} w={260} start={L1 + 10} color={BEN} size={50}>6 or 8</Node>
        <Tag x={1300} y={655} start={L2 + 8} color={ERR} size={42}>forgot this path</Tag>
        <Say x={1300} y={730} start={L2 + 14} size={40} color={ANN}>…and then a 7 wins</Say>
      </Fade>
      {/* C */}
      <Fade a={L3} b={L5}>
        <Sv>
          <RaceBar x={300} y={420} unit={64} start={L3 + 6} segs={[{ n: 8, ways: 5, color: BEN, ring: BEN_D, label: '8' }, { n: 7, ways: 6, color: ANN, label: '7' }]} />
        </Sv>
        <Say x={300} y={520} start={L3 + 20} size={44} color={INK2}>the race alone</Say>
        <Node x={700} y={600} w={560} start={L4} color={INK2} fill={false} size={40} dim={0.6}>first roll that matters</Node>
        <Tag x={640} y={720} start={L4 + 10} color={ERR} size={42}>skipped: 7 can win at once</Tag>
      </Fade>
      {/* E */}
      <Fade a={L5} b={L6 - 4}>
        <Eq x={110} y={400} start={L5 + 6} tex="\dfrac{96}{121} = 1 - \left(\dfrac{5}{11}\right)^2 = 1 - \dfrac{25}{121}" size={60} />
      </Fade>
      <Fade a={L6 - 4}>
        <Sv>
          <circle cx={430} cy={520} r={135} fill={BEN} opacity={0.3 * (1 - 0.7 * strikeBoth)} stroke={BEN_D} strokeWidth={6} />
          <circle cx={600} cy={520} r={135} fill={BEN} opacity={0.3 * (1 - 0.7 * strikeBoth)} stroke={BEN_D} strokeWidth={6} />
          <g opacity={strikeBoth}>
            <path d="M330 410 L700 630 M700 410 L330 630" stroke={ERR} strokeWidth={14} strokeLinecap="round" />
          </g>
          <Chip x={1100} y={430} w={130} h={100} n={4} color="#9aa3b2" start={L6 + 4} font={66} />
          <Chip x={1244} y={430} w={130} h={100} n={7} start={tEarly} font={66} />
        </Sv>
        <Eq x={515} y={680} center start={L6 + 10} tex="\text{really } \dfrac{25}{88}\text{, not } \dfrac{25}{121}" size={56} color="#0a8f61" />
        <Say x={1240} y={570} start={tEarly} size={44} color={ERR} center>early 7 ends BOTH races</Say>
      </Fade>
    </Bg>
  );
};

// ================= variant =================
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'now Ben needs');
  const t4 = W(scene, 0, 'four');
  const t1 = at(scene, 1, 0.02);
  const sw = ease(f, t4 - 4, 12);
  return (
    <Bg>
      <LaneTag x={350} y={170} who="Ben" start={-5} />
      <LaneTag x={1370} y={170} who="Ann" start={-5} />
      <Sv>
        <g opacity={1 - sw}>
          <Chip x={330} y={260} n={6} start={-5} />
          <Chip x={510} y={260} n={8} start={-5} ring={BEN_D} />
        </g>
        <g opacity={sw}>
          <Chip x={330} y={260} n={4} />
          <Chip x={510} y={260} n={10} />
        </g>
        <Chip x={1370} y={260} n={7} start={-5} />
        <text x={930} y={345} fontSize={56} fontWeight={900} fill={INK2} textAnchor="middle">vs</text>
      </Sv>
      <Say x={450} y={400} start={t0} size={46} color="#0a8f61" center>needs both</Say>
      <Say x={1445} y={400} start={t0} size={46} color={ANN} center>one 7 is enough</Say>
      <Card x={540} y={520} w={840} start={t1} color={ANN} style={{ textAlign: 'center', padding: '16px 30px' }}>
        <Tex tex="P(\text{Ann}) = \ ?" size={84} />
      </Card>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <LaneTag x={350} y={140} who="Ben" start={-5} />
    <LaneTag x={1370} y={140} who="Ann" start={-5} />
    <Sv>
      <Chip x={330} y={230} n={4} />
      <Chip x={510} y={230} n={10} />
      <Chip x={1370} y={230} n={7} />
    </Sv>
    <Card x={540} y={390} w={840} start={-5} color={ANN} style={{ textAlign: 'center', padding: '10px 30px' }}>
      <Tex tex="P(\text{Ann}) = \ ?" size={72} />
    </Card>
    <Countdown scene={scene} seconds={5} x={960} y={800} tick={TICK} />
  </Bg>
);

// ================= variant-answer =================
const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const t0 = W(scene, 0, 'A four');
  const t0b = W(scene, 0, 'a ten');
  const t0c = W(scene, 0, 'a seven');
  const t1 = L(1), t1b = W(scene, 1, 'chance six over twelve'), t2 = L(2), t3 = L(3), t3b = W(scene, 3, 'So Ann');
  const e = t3 - 6;
  return (
    <Bg>
      <Sv>
        <Chip x={150} y={140} w={120} h={90} n={4} start={t0} end={e} font={64} />
        <Chip x={450} y={140} w={120} h={90} n={10} start={t0b} end={e} font={64} />
        <Chip x={750} y={140} w={120} h={90} n={7} start={t0c} end={e} font={64} />
        <RaceBar x={1000} y={350} unit={60} start={t2 + 4} end={e} segs={[{ n: 10, ways: 3, color: BEN, label: '10' }, { n: 7, ways: 6, color: ANN, label: '7' }]} h={70} />
      </Sv>
      <Say x={210} y={240} start={t0 + 8} end={e} size={46} color="#0a8f61" center>3 ways</Say>
      <Say x={510} y={240} start={t0b + 8} end={e} size={46} color="#0a8f61" center>3 ways</Say>
      <Say x={810} y={240} start={t0c + 8} end={e} size={46} color={ANN} center>6 ways</Say>
      <Eq x={1000} y={150} start={t1} end={e} tex="3 + 3 + 6 = 12" size={64} />
      <Say x={1000} y={235} start={t1 + 10} end={e} size={44} color={INK2}>12 rolls matter</Say>
      <Eq x={150} y={330} start={t1b} end={e} tex="\dfrac{6}{12} = \dfrac{1}{2}" size={72} color="#0a8f61" />
      <Say x={150} y={510} start={t1b + 8} end={e} size={44} color={INK2}>a 4 or a 10 comes first</Say>
      <Say x={1000} y={440} start={t2 + 8} end={e} size={44} color={INK2}>his other number vs the 7</Say>
      <Eq x={1000} y={530} start={t2 + 18} end={e} tex="\dfrac{3}{9} = \dfrac{1}{3}" size={72} color={ANN} />
      <Eq x={140} y={150} start={t3} tex="P(\text{Ben}) = \dfrac{1}{2}\cdot\dfrac{1}{3} = \dfrac{1}{6}" size={80} color="#0a8f61" />
      <Eq x={140} y={400} start={t3b} tex="P(\text{Ann}) = 1 - \dfrac{1}{6} = \dfrac{5}{6}" size={88} color={OK} />
      <Badge x={1400} y={620} start={endV(scene, 3, -14)} text="5/6" />
      <Chime at={endV(scene, 3, -4)} volume={0.3} />
    </Bg>
  );
};

// ================= recap =================
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.05), t1 = at(scene, 1, 0), t2 = at(scene, 2, 0);
  const st: GridState = { show: 1, lit: { 6: 1, 7: 1, 8: 1 }, grey: 1 - ease(f, t0 + 40, 20) };
  const o = 1 - ease(f, t2 - 6, 10);
  return (
    <Bg>
      <div style={{ opacity: o }}>
        <Sv>
          <WaysGrid ox={130} oy={150} cell={80} st={st} />
        </Sv>
        <Card x={720} y={170} w={1050} start={t0} color={ANN} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>Cross out the rolls that change nothing</Card>
        <Sv>
          <RaceBar x={760} y={470} unit={64} start={t1 + 6} segs={[{ n: 8, ways: 5, color: BEN, ring: BEN_D, label: '8' }, { n: 7, ways: 6, color: ANN, label: '7' }]} />
        </Sv>
        <Say x={760} y={580} start={t1 + 14} size={52} color={INK2}>then a simple race</Say>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-count': SolCount,
  'sol1-first': SolFirst,
  'sol1-race': SolRace,
  'sol1-add': SolAdd,
  'sol2-setup': SolSetup,
  'sol2-overlap': SolOverlap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[
      <span key="a"><span style={{ color: ANN }}>Ann</span> or</span>,
      <span key="b"><span style={{ color: BEN }}>Ben</span>?</span>,
    ]}
  >
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <Die x={20} y={40} s={190} v={3} rot={-10} />
      <Die x={190} y={230} s={190} v={4} rot={8} />
      <rect x={300} y={40} width={160} height={150} rx={34} fill={ANN} />
      <text x={380} y={150} textAnchor="middle" fontSize={120} fontWeight={900} fill="#fff">7</text>
      <text x={555} y={130} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>VS</text>
      <rect x={470} y={250} width={130} height={130} rx={30} fill={BEN} />
      <text x={535} y={350} textAnchor="middle" fontSize={100} fontWeight={900} fill="#fff">6</text>
      <text x={555} y={425} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.ink}>AND</text>
      <rect x={470} y={450} width={130} height={130} rx={30} fill={BEN} stroke={BEN_D} strokeWidth={8} />
      <text x={535} y={550} textAnchor="middle" fontSize={100} fontWeight={900} fill="#fff">8</text>
    </svg>
  </ThumbFrame>
);
void G; void Arrow; void MarkIcon;
