import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Badge, Box, CHIME, Card, G, GREY, L, P, StripRow, T, TICK, TX, YBOT, YTOP, g, p, vis } from './parts';

const OR = '#f59f0a';
const TOP7 = [2, 4, 1, 2, 4, 1, 2, 4, 1, 2, 4, 1];
const BOT7 = [3, 2, 6, 4, 5, 1, 3, 2, 6, 4, 5, 1];

// ============================================================ sol2-slide
export const SolSlide: SceneComponent = ({ scene }) => {
  const e4 = L(scene, 4, 0);
  return (
    <>
      <Card x={510} y={170} w={800} start={L(scene, 0, 0.1)} end={e4} color={G} align="center"><Tex tex={`${g('2^5')}+${p('3^1')}`} size={100} /></Card>
      <Card x={1410} y={170} w={800} start={L(scene, 0, 0.1)} end={e4} color={P} align="center"><Tex tex={`${g('2^3')}+${p('3^3')}`} size={100} /></Card>
      <T x={330} y={370} start={L(scene, 1, 0.3)} end={e4} tex={g('2^5\\to2^3')} size={84} />
      <T x={330} y={510} start={L(scene, 1, 0.6)} end={e4} tex={p('3^1\\to3^3')} size={84} />
      <Box x={820} y={375} start={L(scene, 1, 0.45)} end={e4} style={{ fontSize: 76, fontWeight: 900, color: G }}>−2</Box>
      <Box x={820} y={515} start={L(scene, 1, 0.75)} end={e4} style={{ fontSize: 76, fontWeight: 900, color: P }}>+2</Box>
      <T x={1100} y={370} start={L(scene, 2, 0.15)} end={e4} tex={g('\\div\\,4')} size={84} />
      <T x={1100} y={510} start={L(scene, 2, 0.5)} end={e4} tex={p('\\times\\,9')} size={84} />
      <T x={960} y={650} w={1700} align="center" start={L(scene, 3, 0.3)} end={e4} tex={`4\\times9=36=35+1`} size={116} color="#d98200" />
      <T x={150} y={140} start={L(scene, 4, 0.1)} tex={`4\\underbrace{\\left(${g('2^{m-2}')}+${p('3^{n+2}')}\\right)}_{\\text{new sum}}`} size={68} />
      <T x={150} y={350} start={L(scene, 4, 0.4)} tex={`=${g('2^m')}+36\\cdot${p('3^n')}`} size={68} />
      <T x={150} y={490} start={L(scene, 4, 0.7)} tex={`=\\underbrace{\\left(${g('2^m')}+${p('3^n')}\\right)}_{\\text{old sum}}+35\\cdot${p('3^n')}`} size={68} />
      <Box x={900} y={650} start={L(scene, 5, 0.05)} style={{ fontSize: 46, fontWeight: 900, color: '#fff', background: C.green, borderRadius: 999, padding: '4px 26px' }}>divisible by 35 ✓</Box>
      <T x={1350} y={150} start={L(scene, 5, 0.3)} tex={'4=2\\times2'} size={64} />
      <T x={1350} y={260} start={L(scene, 5, 0.4)} tex={'35=5\\times7'} size={64} />
      <Box x={1350} y={370} w={500} start={L(scene, 5, 0.5)} style={{ fontSize: 40, fontWeight: 800, color: GREY }}>no shared factor</Box>
      <Card x={960} y={730} w={1460} start={L(scene, 5, 0.65)} color={C.violet} size={46} align="center">
        old sum ⇔ new sum: both pass ✓ or both fail ✗
      </Card>
    </>
  );
};

// ============================================================ sol2-rows
const GX = (m: number) => 190 + 50 * (m - 1);
const GY = (n: number) => 760 - 50 * (n - 1);
const REM = [2, 4, 8, 16, 32, 29, 23, 11, 22, 9, 18, 1];
const DOTS: [number, number][] = [[5, 1], [3, 3], [1, 5], [11, 7], [9, 9], [7, 11]];

const Arrow: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; color?: string; dash?: boolean }> = ({ x0, y0, x1, y1, start, color = OR, dash }) => {
  const f = useCurrentFrame();
  const pr = ease(f, start, 14);
  if (pr <= 0) return null;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const ex = x0 + dx * pr, ey = y0 + dy * pr;
  return (
    <g>
      <line x1={x0} y1={y0} x2={ex - ux * 10} y2={ey - uy * 10} stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={dash ? '12 10' : undefined} />
      {pr > 0.9 && <polygon points={`${ex},${ey} ${ex - ux * 22 - uy * 12},${ey - uy * 22 + ux * 12} ${ex - ux * 22 + uy * 12},${ey - uy * 22 - ux * 12}`} fill={color} />}
    </g>
  );
};
const Dot: React.FC<{ m: number; n: number; start: number; ghost?: boolean }> = ({ m, n, start, ghost }) => {
  const f = useCurrentFrame();
  const sc = pop(f, start, 30);
  if (sc <= 0) return null;
  return (
    <circle cx={GX(m)} cy={GY(n)} r={17 * sc} fill={ghost ? 'rgba(245,159,10,0.18)' : OR} stroke={ghost ? OR : '#fff'} strokeWidth={ghost ? 4 : 4} strokeDasharray={ghost ? '6 5' : undefined} />
  );
};

export const SolRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e5 = L(scene, 5, 0);
  const gridO = vis(f, L(scene, 0, 0.05), e5);
  const cols = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const remAt = (k: number) => L(scene, 1, 0.12 + 0.055 * k);
  const rowHi = (n: number, a: number, b: number) => (f >= a && f < b ? 1 : 0);
  const sweepA = L(scene, 3, 0.35), sweepB = L(scene, 3, 0.85);
  const sweepX = GX(1) + (GX(12) - GX(1)) * Math.min(1, Math.max(0, (f - sweepA) / (sweepB - sweepA)));
  const stepAt = [0.08, 0.22, 0.36, 0.5, 0.62, 0.76];
  const evenAt = L(scene, 4, 0.9);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={gridO}>
          {rowHi(1, L(scene, 2, 0), e5) ? <rect x={GX(1) - 25} y={GY(1) - 25} width={600} height={50} fill="rgba(12,194,129,0.22)" /> : null}
          {f >= L(scene, 3, 0) && f < e5 ? <rect x={GX(1) - 25} y={GY(2) - 25} width={600} height={50} fill="rgba(123,97,255,0.2)" /> : null}
          {f >= evenAt && [2, 4, 6, 8, 10, 12].map((n) => <rect key={n} x={GX(1) - 25} y={GY(n) - 25} width={600} height={50} fill="rgba(138,145,160,0.28)" />)}
          {Array.from({ length: 13 }, (_, k) => (
            <g key={k}>
              <line x1={165 + 50 * k} y1={185} x2={165 + 50 * k} y2={785} stroke={C.line} strokeWidth={2} />
              <line x1={165} y1={185 + 50 * k} x2={765} y2={185 + 50 * k} stroke={C.line} strokeWidth={2} />
            </g>
          ))}
          {cols.filter((m) => m % 2 === 1).map((m) => <text key={m} x={GX(m)} y={824} textAnchor="middle" fontSize={40} fontWeight={700} fill={GREY}>{m}</text>)}
          {cols.filter((n) => n % 2 === 1).map((n) => <text key={n} x={140} y={GY(n) + 14} textAnchor="middle" fontSize={40} fontWeight={700} fill={GREY}>{n}</text>)}
          <text x={800} y={824} fontSize={40} fontWeight={900} fill={G} fontStyle="italic">m</text>
          <text x={70} y={480} fontSize={40} fontWeight={900} fill={P} fontStyle="italic" textAnchor="middle">n</text>
          {f >= L(scene, 3, 0.6) && f < L(scene, 4, 0.9) && <text x={790} y={GY(2) + 12} fontSize={36} fontWeight={900} fill={GREY}>0</text>}
          {f >= evenAt && [4, 6, 8, 10, 12].map((n) => <text key={n} x={790} y={GY(n) + 12} fontSize={36} fontWeight={900} fill={GREY} opacity={ease(f, evenAt, 10)}>0</text>)}
          {f >= evenAt && <text x={790} y={GY(2) + 12} fontSize={36} fontWeight={900} fill={GREY}>0</text>}
          {/* ghost slide before any dot pattern */}
          {f < L(scene, 2, 0.2) && (
            <>
              <Dot m={5} n={1} start={L(scene, 0, 0.55)} ghost />
              <Dot m={3} n={3} start={L(scene, 0, 0.7)} ghost />
              <Arrow x0={GX(5) - 16} y0={GY(1) - 16} x1={GX(3) + 16} y1={GY(3) + 16} start={L(scene, 0, 0.75)} dash color={GREY} />
            </>
          )}
          {f >= L(scene, 3, 0.35) && f < sweepB + 6 && <rect x={sweepX - 25} y={190 - 36} width={50} height={46} rx={8} fill="none" stroke={P} strokeWidth={5} />}
          {f >= L(scene, 2, 0.3) && f < e5 && <rect x={1470} y={220} width={130} height={136} rx={22} fill="none" stroke={OR} strokeWidth={6} strokeDasharray="10 7" />}
          {f >= L(scene, 2, 0.2) && <Dot m={5} n={1} start={L(scene, 2, 0.25)} />}
          {f >= L(scene, 4, 0) && (
            <>
              <Arrow x0={GX(5) - 16} y0={GY(1) - 16} x1={GX(3) + 16} y1={GY(3) + 16} start={L(scene, 4, stepAt[0])} />
              <Dot m={3} n={3} start={L(scene, 4, stepAt[0]) + 12} />
              <Arrow x0={GX(3) - 16} y0={GY(3) - 16} x1={GX(1) + 16} y1={GY(5) + 16} start={L(scene, 4, stepAt[1])} />
              <Dot m={1} n={5} start={L(scene, 4, stepAt[1]) + 12} />
              <Arrow x0={GX(1) - 16} y0={GY(5) - 16} x1={GX(1) - 44} y1={GY(5) - 44} start={L(scene, 4, stepAt[2])} dash />
              <Arrow x0={GX(13) + 6} y0={GY(5) + 6} x1={GX(11) + 16} y1={GY(7) + 16} start={L(scene, 4, stepAt[3])} dash />
              <Dot m={11} n={7} start={L(scene, 4, stepAt[3]) + 14} />
              <Arrow x0={GX(11) - 16} y0={GY(7) - 16} x1={GX(9) + 16} y1={GY(9) + 16} start={L(scene, 4, stepAt[4])} />
              <Dot m={9} n={9} start={L(scene, 4, stepAt[4]) + 12} />
              <Arrow x0={GX(9) - 16} y0={GY(9) - 16} x1={GX(7) + 16} y1={GY(11) + 16} start={L(scene, 4, stepAt[5])} />
              <Dot m={7} n={11} start={L(scene, 4, stepAt[5]) + 12} />
            </>
          )}
        </g>
      </svg>
      <Box x={860} y={160} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.1)} style={{ fontSize: 56, fontWeight: 900, color: C.violet }}>columns repeat every 12</Box>
      <Box x={1000} y={165} start={L(scene, 1, 0.08)} end={e5} style={{ fontSize: 40, fontWeight: 800, color: GREY }}><Tex tex={g('2^m')} size={44} /> divided by 35 leaves:</Box>
      {REM.map((v, k) => (
        <Box key={k} x={880 + (k % 6) * 150} y={230 + Math.floor(k / 6) * 126} w={110} align="center" start={remAt(k)} end={e5} style={{ fontSize: 64, fontWeight: 900, color: G, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 18 }}>
          {v}
          <div style={{ fontSize: 30, fontWeight: 700, color: GREY, lineHeight: 1 }}>exp {k + 1}</div>
        </Box>
      ))}
      <T x={900} y={485} start={L(scene, 1, 0.82)} end={e5} tex={`${g('2^{13}')}\\to${g('2')}\\ \\text{again}`} size={56} />
      <T x={900} y={560} start={L(scene, 2, 0.4)} end={e5} tex={`\\text{row }${p('1')}:\\ ${g('32')}+${p('3')}=35`} size={64} />
      <T x={900} y={640} start={L(scene, 3, 0.2)} end={e5} tex={`\\text{row }${p('2')}:\\ ${g('26')}+${p('9')}=35`} size={64} />
      <Box x={900} y={725} start={L(scene, 3, 0.7)} end={L(scene, 4, 0)} style={{ fontSize: 48, fontWeight: 800, color: GREY }}>26 is not in the list: 0 matches</Box>
      <Box x={900} y={725} start={L(scene, 4, 0.8)} end={L(scene, 5, 0.25)} style={{ fontSize: 52, fontWeight: 900, color: OR }}>6 odd rows, 6 dots</Box>
      <Tiles start={L(scene, 5, 0.25)} />
      <T x={860} y={330} start={L(scene, 5, 0.55)} tex={`${p('30')}\\times${g('5')}=150`} size={116} />
      <Box x={860} y={500} w={950} start={L(scene, 5, 0.7)} style={{ fontSize: 46, fontWeight: 800, color: GREY }}>30 odd rows × 5 tiles across</Box>
      <Card x={860} y={590} w={980} start={L(scene, 6, 0.1)} color={G} size={46}>Two tests: works often</Card>
      <Card x={860} y={690} w={980} start={L(scene, 6, 0.35)} color={OR} size={46}>Slide: needs a lucky product (36 = 35 + 1)</Card>
    </>
  );
};
const Tiles: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const tw = 100;
  const x0 = 190, y0 = 230;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {Array.from({ length: 25 }, (_, k) => {
        const c = k % 5, r = Math.floor(k / 5);
        const o = vis(f, start + k * 3);
        if (o <= 0) return null;
        return (
          <g key={k} opacity={o} transform={`translate(${x0 + c * tw} ${y0 + r * tw})`}>
            <rect width={tw - 6} height={tw - 6} rx={8} fill="#fff" stroke={C.line} strokeWidth={3} />
            {[[5, 1], [3, 3], [1, 5], [11, 7], [9, 9], [7, 11]].map(([m, n]) => (
              <circle key={`${m}${n}`} cx={4 + ((m - 0.5) / 12) * (tw - 14)} cy={4 + ((12 - n + 0.5) / 12) * (tw - 14)} r={5} fill={OR} />
            ))}
          </g>
        );
      })}
      <text x={x0 + 250} y={y0 - 16} textAnchor="middle" fontSize={40} fontWeight={800} fill={G}>60 values of m</text>
      <text x={x0 - 24} y={y0 + 250} textAnchor="middle" fontSize={40} fontWeight={800} fill={P} transform={`rotate(-90 ${x0 - 24} ${y0 + 250})`}>60 values of n</text>
    </svg>
  );
};

// ============================================================ traps
const RED = C.red;
const TrapCard: React.FC<{ letter: string; val: string; start: number; end?: number; children?: React.ReactNode }> = ({ letter, val, start, end, children }) => (
  <>
    <Box x={110} y={120} start={start} end={end} style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 56, fontWeight: 900 }}>Trap · Choice {letter}: {val}</Box>
    {children}
  </>
);
const MiniTile: React.FC<{ x: number; y: number; v: string | number; color: string; start: number; end?: number; cross?: boolean; faded?: boolean }> = ({ x, y, v, color, start, end, cross, faded }) => (
  <Box x={x - 42} y={y - 42} start={start} end={end}>
    <div style={{ width: 84, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${cross ? RED : color}`, background: cross ? '#fde8e8' : `${color}22`, opacity: faded ? 0.3 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: cross ? RED : C.ink, position: 'relative' }}>
      {v}
      {cross && <span style={{ position: 'absolute', fontSize: 100, color: RED, opacity: 0.8 }}>✕</span>}
    </div>
  </Box>
);
export const Traps: SceneComponent = ({ scene }) => {
  const e0 = L(scene, 1, 0), e1 = L(scene, 2, 0), e3 = L(scene, 4, 0);
  return (
    <>
      <TrapCard letter="D" val="300" start={L(scene, 0, 0.05)} end={e0}>
        <T x={110} y={240} start={L(scene, 0, 0.2)} end={e0} tex={`60\\times${g('5')}=300`} size={116} />
        <Box x={110} y={400} start={L(scene, 0, 0.45)} end={e0} style={{ fontSize: 52, fontWeight: 800 }}>all 60 values of <Tex tex={p('n')} size={56} />, not just the odd ones</Box>
        {Array.from({ length: 12 }, (_, k) => k + 1).map((i) => (
          <MiniTile key={i} x={TX(i)} y={620} v={i} color={P} start={L(scene, 0, 0.55) + i * 2} end={e0} cross={i % 2 === 0 && true} />
        ))}
        <Box x={110} y={700} start={L(scene, 0, 0.7)} end={e0} style={{ fontSize: 44, fontWeight: 800, color: GREY }}>even exponents on 3 never pass the 7 test</Box>
      </TrapCard>
      <TrapCard letter="E" val="450" start={L(scene, 1, 0.05)} end={e1}>
        <T x={110} y={240} start={L(scene, 1, 0.2)} end={e1} tex={`30\\times15=450`} size={116} />
        <T x={110} y={400} start={L(scene, 1, 0.45)} end={e1} tex={`${g('60')}\\div4=15`} size={76} />
        <Badge x={110} y={560} n={7} start={L(scene, 1, 0.55)} end={e1} dim={L(scene, 1, 0.6)} />
        <Badge x={460} y={560} n={5} start={L(scene, 1, 0.55)} end={e1} lit={L(scene, 1, 0.6)} />
        <Box x={110} y={680} start={L(scene, 1, 0.7)} end={e1} style={{ fontSize: 48, fontWeight: 800, color: GREY }}>only the 5 test was used for m</Box>
      </TrapCard>
      <TrapCard letter="B" val="120" start={L(scene, 2, 0.05)} end={e3}>
        <T x={110} y={240} start={L(scene, 2, 0.2)} end={e3} tex={`30\\times4=120`} size={116} />
        <T x={110} y={400} start={L(scene, 2, 0.5)} end={e3} tex={`60\\div15=4`} size={76} />
        <Box x={110} y={520} start={L(scene, 3, 0.25)} end={e3} style={{ fontSize: 76, fontWeight: 900, color: RED, textDecoration: 'line-through' }}><Tex tex="3\times5=15" size={76} color={RED} /></Box>
        <T x={700} y={520} start={L(scene, 3, 0.55)} end={e3} tex={`${g('3\\times4=12')}`} size={76} />
        {[2, 4, 3, 1].map((v, k) => (
          <MiniTile key={k} x={TX(1) + k * 104} y={740} v={v} color={G} start={L(scene, 3, 0.65) + k * 4} end={e3} />
        ))}
        <Box x={TX(1) + 4 * 104 - 20} y={715} start={L(scene, 3, 0.8)} end={e3} style={{ fontSize: 44, fontWeight: 800, color: GREY }}>the 5-cycle: 4 spots</Box>
      </TrapCard>
      <TrapCard letter="A" val="75" start={L(scene, 4, 0.05)}>
        <T x={110} y={240} start={L(scene, 4, 0.2)} tex={`15\\times5=75`} size={116} />
        <Box x={110} y={400} start={L(scene, 4, 0.45)} style={{ fontSize: 52, fontWeight: 800 }}>30 odd exponents, but only half kept</Box>
        {Array.from({ length: 30 }, (_, k) => (
          <MiniTile key={k} x={150 + (k % 15) * 110} y={560 + Math.floor(k / 15) * 120} v={2 * k + 1} color={P} start={L(scene, 4, 0.5) + k} faded={k >= 15} />
        ))}
      </TrapCard>
    </>
  );
};

// ============================================================ variant
const VCards: React.FC<{ w: number; y1: number; y2: number; s1: number; s2: number }> = ({ w, y1, y2, s1, s2 }) => (
  <>
    <Card x={110 + w / 2} y={y1} w={w} start={s1} color={C.line} align="center"><Tex tex={`1\\le ${g('m')},\\ ${p('n')}\\le 36`} size={96} /></Card>
    <Card x={110} y={y2} w={w} start={s2} color={C.line} size={52}>
      How many ordered pairs <Tex tex="(m,\,n)" size={60} /> give <Tex tex={g('2^m')} size={60} /> and <Tex tex={p('3^n')} size={60} /> the <span style={{ color: C.violet }}>SAME</span> remainder when divided by 35?
    </Card>
  </>
);
export const Variant: SceneComponent = ({ scene }) => <VCards w={1700} y1={170} y2={420} s1={L(scene, 0, 0.2)} s2={L(scene, 1, 0.1)} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCards w={1150} y1={150} y2={380} s1={-12} s2={-12} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1, 0), e3 = L(scene, 3, 0), e4 = L(scene, 4, 0);
  const bt = [2, 4, 6];
  return (
    <>
      <Badge x={330} y={300} n={7} start={L(scene, 0, 0.15)} end={e1} />
      <T x={720} y={300} start={L(scene, 0, 0.3)} end={e1} tex={`${g('\\square')}\\ =\\ ${p('\\square')}`} size={84} />
      <Badge x={330} y={450} n={5} start={L(scene, 0, 0.45)} end={e1} />
      <T x={720} y={450} start={L(scene, 0, 0.6)} end={e1} tex={`${g('\\square')}\\ =\\ ${p('\\square')}`} size={84} />
      <Box x={1100} y={380} w={750} start={L(scene, 0, 0.75)} end={e1} style={{ fontSize: 50, fontWeight: 800, color: GREY }}>same remainder: remainder of <Tex tex={g('2^m')} size={54} /> = remainder of <Tex tex={p('3^n')} size={54} /></Box>
      <Badge x={330} y={118} n={7} start={L(scene, 1, 0.05)} end={e3} lit={0} />
      <StripRow y={YTOP} color={G} vals={TOP7} cyc={3} label={g('2^m')} shell={L(scene, 1, 0.05)} end={e3} spotAt={L(scene, 1, 0.1)} spots="above" at={(i) => L(scene, 1, 0.12) + i * 2}
        ring={(i) => (i <= 3 ? [L(scene, 1, 0.45 + 0.15 * (i - 1)), G] : undefined)} />
      <StripRow y={YBOT} color={P} vals={BOT7} cyc={6} label={p('3^n')} shell={L(scene, 1, 0.05)} end={e3} spotAt={L(scene, 1, 0.1)} spots="below" at={(i) => L(scene, 1, 0.14) + i * 2}
        ring={(i) => (bt.indexOf(i) >= 0 ? [L(scene, 1, 0.45 + 0.15 * bt.indexOf(i)), P] : undefined)} />
      <Card x={330} y={700} w={560} start={L(scene, 1, 0.85)} end={L(scene, 2, 0)} color={P} size={52}><Tex tex={p('n')} size={56} /> is even</Card>
      <T x={330} y={715} start={L(scene, 2, 0.2)} end={e3} tex={`36\\div2=18\\ \\text{values}`} size={64} />
      <Box x={1000} y={717} start={L(scene, 2, 0.6)} end={e3} style={{ fontSize: 46, fontWeight: 900, color: C.violet, background: '#fff', border: `5px solid ${C.violet}`, borderRadius: 999, padding: '6px 26px' }}>1 of 3</Box>
      <Box x={1260} y={717} start={L(scene, 2, 0.8)} end={e3} style={{ fontSize: 46, fontWeight: 900, color: C.violet, background: '#fff', border: `5px solid ${C.violet}`, borderRadius: 999, padding: '6px 26px' }}>1 of 4</Box>
      <Line36 s={L(scene, 3, 0.05)} end={e4} markAt={(k) => L(scene, 3, 0.4 + 0.08 * k)} />
      <T x={210} y={470} start={L(scene, 3, 0.2)} end={e4} tex={`${p('n')}=2:\\quad ${p('3^2')}=9`} size={76} />
      <T x={210} y={600} start={L(scene, 3, 0.45)} end={e4} tex={`${g('2^{10}')}=1024\\ \\to\\ 9`} size={76} />
      <T x={960} y={280} w={1700} align="center" start={L(scene, 4, 0.05)} tex={`${p('18')}\\times${g('3')}=54`} size={130} />
      <Answer x={960} y={620} value="54" start={L(scene, 4, 0.78)} chime={CHIME} />
    </>
  );
};
const Line36: React.FC<{ s: number; end: number; markAt: (k: number) => number }> = ({ s, end, markAt }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end, 10);
  const u = 1500 / 36;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {[0, 1, 2].map((k) => {
        const a = vis(f, s + k * 4);
        return (
          <g key={k} opacity={a}>
            <rect x={210 + k * 12 * u + 3} y={294} width={12 * u - 6} height={72} rx={14} fill={k % 2 ? 'rgba(123,97,255,0.10)' : 'rgba(12,194,129,0.14)'} stroke={k % 2 ? P : G} strokeWidth={4} />
            <text x={210 + (k + 0.5) * 12 * u} y={410} textAnchor="middle" fontSize={44} fontWeight={800} fill={GREY}>12</text>
          </g>
        );
      })}
      {[10, 22, 34].map((m, k) => {
        const sc = pop(f, markAt(k), 30);
        if (sc <= 0) return null;
        return (
          <g key={m} transform={`translate(${210 + (m - 0.5) * u} 330) scale(${sc})`}>
            <circle r={16} fill={OR} stroke="#fff" strokeWidth={4} />
            <text y={-52} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>{m}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const tile = (x: number, y: number, v: number, c: string, s: number) => (
    <Box key={`${x}${y}`} x={x - 42} y={y - 42} start={s}>
      <div style={{ width: 84, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${c}`, background: `${c}2a`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>{v}</div>
    </Box>
  );
  const e1 = L(scene, 1, 0);
  return (
    <>
      <T x={960} y={110} w={1700} align="center" start={L(scene, 0, 0.1)} end={L(scene, 2, 0)} tex={`35=${g('5')}\\times${p('7')}`} size={112} />
      <Badge x={230} y={260} n={5} start={L(scene, 0, 0.35)} end={e1} lit={-1} />
      {[2, 4, 3, 1].map((v, k) => tile(250 + k * 104, 420, v, G, L(scene, 0, 0.45) + k * 6))}
      <Box x={690} y={385} start={L(scene, 0, 0.6)} end={e1} style={{ fontSize: 70, fontWeight: 900, color: GREY }}>↻</Box>
      <Badge x={1060} y={260} n={7} start={L(scene, 0, 0.55)} end={e1} lit={-1} />
      {[2, 4, 1].map((v, k) => tile(1080 + k * 104, 420, v, P, L(scene, 0, 0.65) + k * 6))}
      <Box x={1400} y={385} start={L(scene, 0, 0.8)} end={e1} style={{ fontSize: 70, fontWeight: 900, color: GREY }}>↻</Box>
      <Box x={330} y={480} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>7 test: <Tex tex={p('n')} size={64} /> even is out</Box>
      <StripRow y={650} color={P} vals={BOT7} cyc={6} label={p('3^n')} shell={L(scene, 1, 0.05)} end={L(scene, 2, 0)} spotAt={L(scene, 1, 0.1)} spots="below" at={() => -12}
        drop={(i) => (i % 2 === 0 ? L(scene, 1, 0.45 + 0.025 * i) : undefined)} />
      <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void [TX, YBOT];
