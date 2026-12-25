import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { at } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { BL, CHIME, Card, Chip, Cross, Dots, FC, GR, L, NEVER, Num, NumChip, OR, PK, PU, QCard, RED, SL, Slot, T, TICK, Tile, Tick, V, X } from './parts';

// ============================================================ 9x9 grid (rows = first digit, columns = second digit)
const ORD = [1, 4, 9, 2, 8, 3, 5, 6, 7];
const fam = (d: number) => (d === 1 || d === 4 || d === 9 ? 'S' : d === 2 || d === 8 ? 'T' : String(d));
export type Cls = 'c1' | 'c2' | 'c3' | 'r23' | 'r26' | 'r36' | 'hatch';
export const cls = (a: number, b: number): Cls => {
  const fa = fam(a), fb = fam(b);
  if (fa === fb) return 'c1';
  if ((fa === 'S' && fb === 'T') || (fa === 'T' && fb === 'S')) return 'c2';
  if (fa === 'S' || fb === 'S') return 'c3';
  const k = [fa, fb].sort().join('');
  if (k === '23' || k === '2T'.split('').reverse().join('') || k === '3T') return 'r23';
  if (k === '36') return 'r36';
  if (k === '6T') return 'r26';
  return 'hatch';
};
const CCOL: Record<Cls, string> = { c1: GR, c2: PU, c3: '#14b8c4', r23: OR, r26: PK, r36: BL, hatch: '#9aa1b0' };
export type Starts = Partial<Record<Cls, number>>;
const CELL = 64, GX = 200, GY = 236;
export const Grid: React.FC<{ a: number; starts: Starts }> = ({ a, starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, a, 14) }} width={900} height={860}>
        <defs>
          <pattern id="hatch" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={12} height={12} fill="#eceef3" /><rect width={4} height={12} fill="#b9bfcc" /></pattern>
        </defs>
        {ORD.map((d, i) => (
          <g key={d}>
            <text x={GX + i * CELL + CELL / 2} y={GY - 14} fontSize={46} fontWeight={900} textAnchor="middle" fill={FC[d]}>{d}</text>
            <text x={GX - 30} y={GY + i * CELL + CELL / 2 + 16} fontSize={46} fontWeight={900} textAnchor="middle" fill={FC[d]}>{d}</text>
          </g>
        ))}
        {ORD.map((a2, r) => ORD.map((b2, c) => {
          const k = cls(a2, b2);
          const s = starts[k];
          const on = s !== undefined ? ease(f, s + (r + c) * 1.5, 10) : 0;
          return (
            <rect key={`${r}-${c}`} x={GX + c * CELL + 2} y={GY + r * CELL + 2} width={CELL - 4} height={CELL - 4} rx={8}
              fill={k === 'hatch' && on > 0 ? 'url(#hatch)' : on > 0 ? CCOL[k] : '#fff'} fillOpacity={k === 'hatch' ? on : 0.25 + 0.65 * on} stroke={on > 0 ? CCOL[k] : C.line} strokeWidth={on > 0 ? 3 : 2} />
          );
        }))}
        {[3, 5, 6, 7, 8].map((i) => null)}
        {[3, 5, 6, 7].map((i) => <g key={i}><line x1={GX + i * CELL} y1={GY} x2={GX + i * CELL} y2={GY + 9 * CELL} stroke={C.ink} strokeWidth={0} /></g>)}
      </svg>
    </>
  );
};
const SLOTS3 = (x: number, y: number, last: React.ReactNode, lastCol: string, glow = false, a = 0) => (
  <>
    <Slot x={x} y={y} size={100} w={250} a={a}>first two</Slot>
    <Slot x={x + 270} y={y} size={100} w={210} color={lastCol} glow={glow} a={a}>{last}</Slot>
  </>
);

// ============================================================ sol2-idea
export const Idea: SceneComponent = ({ scene }) => (
  <>
    <V b={L(scene, 1, 0)}>
      {[0, 1, 2].map((i) => <Slot key={i} x={540 + i * 270} y={330} size={160} w={160} color={i === 2 ? PU : undefined} glow={i === 2} a={L(scene, 0, 0.2 + 0.1 * i)}>{i === 2 ? '?' : ''}</Slot>)}
      <T x={540} y={520} w={700} size={48} color={C.muted}>the last digit does the work</T>
    </V>
    <Grid a={L(scene, 1, 0.05)} starts={{}} />
    <V a={L(scene, 1, 0.1)}>
      {SLOTS3(900, 240, '?', PU, true, L(scene, 1, 0.1))}
      <X x={900} y={400} tex={'9\\times9=81\\text{ pairs}'} size={64} a={L(scene, 1, 0.45)} />
      <T x={900} y={520} w={850} size={48} color={C.muted}>rows = first digit, columns = second</T>
    </V>
  </>
);

// ============================================================ sol2-cases
export const Cases: SceneComponent = ({ scene }) => (
  <>
    <Grid a={0} starts={{ c1: L(scene, 0, 0.1), c2: L(scene, 1, 0.35), c3: L(scene, 3, 0.1) }} />
    <V a={0}>{SLOTS3(900, 160, '', PU, false, 0)}</V>
    <V a={L(scene, 0, 0.55)} b={L(scene, 1, 0)}><T x={1275} y={175} w={190} size={52} color={GR} align="center">1 4 9</T></V>
    <V a={L(scene, 2, 0.1)} b={L(scene, 3, 0)}><T x={1275} y={175} w={190} size={52} color={PU} align="center">2 8</T></V>
    <V a={L(scene, 3, 0.55)}><T x={1275} y={175} w={190} size={48} color="#14b8c4" align="center">= loner</T></V>
    <X x={900} y={310} tex={'17\\times3=51'} size={60} a={L(scene, 0, 0.55)} color={GR} />
    <X x={900} y={410} tex={'3\\times2\\times2=12'} size={60} a={L(scene, 1, 0.45)} color={PU} />
    <X x={900} y={510} tex={'12\\times2=24'} size={60} a={L(scene, 2, 0.15)} color={PU} />
    <X x={900} y={610} tex={'3\\times4\\times2=24'} size={60} a={L(scene, 3, 0.3)} color="#14b8c4" />
    <X x={900} y={710} tex={'24\\times1=24'} size={60} a={L(scene, 3, 0.65)} color="#14b8c4" />
  </>
);

// ============================================================ sol2-rest
export const Rest: SceneComponent = ({ scene }) => (
  <>
    <Grid a={0} starts={{ c1: -999, c2: -999, c3: -999, r23: L(scene, 0, 0.3), r26: L(scene, 0, 0.5), r36: L(scene, 0, 0.7), hatch: L(scene, 2, 0.25) }} />
    <X x={900} y={190} tex={'2\\text{ and }3\\to6'} size={56} a={L(scene, 0, 0.3)} color={OR} />
    <X x={900} y={290} tex={'2\\text{ and }6\\to3'} size={56} a={L(scene, 0, 0.5)} color={PK} />
    <X x={900} y={390} tex={'3\\text{ and }6\\to2\\text{ or }8'} size={56} a={L(scene, 0, 0.7)} color={BL} />
    <X x={1500} y={190} tex={'4\\times1=4'} size={56} a={L(scene, 1, 0.05)} />
    <X x={1500} y={290} tex={'4\\times1=4'} size={56} a={L(scene, 1, 0.15)} />
    <X x={1500} y={390} tex={'2\\times2=4'} size={56} a={L(scene, 1, 0.25)} />
    <X x={900} y={510} tex={'4+4+4=12'} size={72} a={L(scene, 1, 0.55)} color={GR} />
    <X x={900} y={640} tex={'2\\times5=10'} size={60} a={L(scene, 2, 0.4)} color={RED} />
    <V a={L(scene, 2, 0.5)}><T x={900} y={730} w={900} size={48} color={SL}>no digit fits: grey cells add 0</T></V>
  </>
);

// ============================================================ sol2-total
export const Total2: SceneComponent = ({ scene }) => (
  <>
    <Grid a={0} starts={{ c1: -999, c2: -999, c3: -999, r23: -999, r26: -999, r36: -999, hatch: -999 }} />
    <X x={900} y={190} tex={'51+24+24+12=111'} size={64} a={L(scene, 0, 0.15)} color={GR} />
    <X x={900} y={320} tex={'111+20'} size={72} a={L(scene, 1, 0.2)} color={GR} />
    <X x={1220} y={320} tex={'=131'} size={72} a={L(scene, 1, 0.6)} color={GR} />
    <V a={L(scene, 1, 0.1)}><T x={900} y={420} w={900} size={48} color={C.muted}>20 = 3 + 17 shorter numbers</T></V>
    <Card x={900} y={540} w={900} border={PU} a={L(scene, 2, 0.1)} style={{ fontSize: 50, fontWeight: 800 }}>
      First choices fix the last one? Count that way.
    </Card>
  </>
);

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => (
  <>
    <V a={L(scene, 0, 0.05)}>
      <Card x={120} y={140} w={1680} h={200} border={RED}>
        <Chip x={30} y={96} w={170} color={RED}>111</Chip>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>A 111 </span>
        <span style={{ fontSize: 48, fontWeight: 800 }}>three-digit numbers only</span>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginTop: 10 }}>
          <div style={{ width: 400, height: 76 }} />
        </div>
      </Card>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={400}>
        {[[356, '+ 17'], [576, '+ 3']].map(([x, t], i) => (
          <g key={i}><rect x={+x} y={242} width={190} height={76} rx={18} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" /><text x={+x + 95} y={294} fontSize={50} fontWeight={900} textAnchor="middle" fill={RED}>{t}</text></g>
        ))}
      </svg>
    </V>
    <V a={L(scene, 1, 0.05)}>
      <Card x={120} y={380} w={1680} h={400} border={RED}>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>D 140 </span>
        <span style={{ fontSize: 48, fontWeight: 800 }}>if you also let in …</span>
        <div style={{ marginTop: 100 }} />
      </Card>
      <X x={900} y={388} tex={'131+9=140'} size={56} a={L(scene, 1, 0.3)} />
      {range(9).map((i) => <Chip key={i} x={160 + i * 180} y={510} w={160} color={RED} a={L(scene, 1, 0.45 + i * 0.04)}>{(i + 1) * 10}</Chip>)}
    </V>
    <V a={L(scene, 2, 0.05)}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={860}>
        {range(9).map((i) => <line key={i} x1={160 + i * 180} y1={514} x2={320 + i * 180} y2={582} stroke={RED} strokeWidth={8} strokeLinecap="round" />)}
      </svg>
      <X x={160} y={650} tex={'0=0\\times0'} size={56} a={L(scene, 2, 0.05)} />
      <div style={{ position: 'absolute', left: 760, top: 640, background: RED, color: '#fff', borderRadius: 18, padding: '8px 34px', fontSize: 52, fontWeight: 900, transform: 'rotate(-3deg)' }}>no digit 0</div>
    </V>
  </>
);

// ============================================================ spin
const RING = { cx: 470, cy: 460, R: 175 };
export const Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 0, 0.45), t2 = L(scene, 0, 0.65);
  const step = f >= t2 ? 2 : f >= t1 ? 1 : 0;
  const arr = [[1, 2, 8], [2, 8, 1], [8, 1, 2]][step];
  const angs = [-90, 30, 150];
  const num = arr.join('');
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={900} height={860}>
        <circle cx={RING.cx} cy={RING.cy} r={RING.R} fill="none" stroke={C.line} strokeWidth={14} />
      </svg>
      {arr.map((d, i) => (
        <Tile key={d} cx={RING.cx + RING.R * Math.cos((angs[i] * Math.PI) / 180)} cy={RING.cy + RING.R * Math.sin((angs[i] * Math.PI) / 180)} d={d} size={100} color={FC[d]} a={L(scene, 0, 0.1)} />
      ))}
      <T x={RING.cx} y={RING.cy - 62} w={230} size={46} color={C.muted} align="center">product</T>
      <T x={RING.cx} y={RING.cy - 12} w={230} size={64} color={GR} weight={900} align="center">16</T>
      <T x={RING.cx} y={150} w={400} size={64} weight={900} align="center">{num}</T>
      <V a={L(scene, 1, 0.1)}>
        {['128', '281', '812'].map((n, i) => <NumChip key={n} x={140 + i * 150} y={715} n={n} w={136} a={L(scene, 1, 0.15 + i * 0.1)} />)}
        <svg style={{ position: 'absolute', left: 140, top: 701 }} width={440} height={14}><path d="M0 12 V2 H440 V12" stroke={SL} strokeWidth={5} fill="none" /></svg>
        <T x={600} y={723} w={300} size={48} color={SL}>group of 3</T>
      </V>
      <V a={L(scene, 2, 0.2)}>
        {['111', '444', '999'].map((n, i) => <NumChip key={n} x={900 + i * 140} y={190} n={n} w={126} a={L(scene, 2, 0.25 + i * 0.1)} />)}
        <T x={900} y={290} w={440} size={46} color={C.muted}>equal digits: 3 more</T>
        <T x={900} y={370} w={440} size={46} color={C.ink} weight={800}>groups of 3, plus 3</T>
        <T x={900} y={460} w={440} size={52} color={GR}>a multiple of 3</T>
      </V>
      <V a={L(scene, 0, 0.5)}>
        <Card x={1400} y={190} w={460} h={200} border={SL} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}><span style={{ color: C.muted }}>B</span> 120</div>
          <X x={20} y={104} tex={'120-20=100'} size={50} a={L(scene, 3, 0.4)} />
        </Card>
        <Card x={1400} y={420} w={460} h={200} border={SL} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}><span style={{ color: C.muted }}>E</span> 147</div>
          <X x={20} y={104} tex={'147-20=127'} size={50} a={L(scene, 4, 0.4)} />
        </Card>
      </V>
      <V a={L(scene, 5, 0.1)}>
        <T x={1400} y={660} w={470} size={44} color={RED}>100 and 127: not multiples of 3</T>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={860}>
          <line x1={1400} y1={200} x2={1860} y2={390} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          <line x1={1400} y1={430} x2={1860} y2={610} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </V>
    </>
  );
};

// ============================================================ variant
const Dice: React.FC<{ a: number }> = ({ a }) => (
  <>{range(6).map((i) => <Tile key={i} cx={420 + i * 210} cy={260} d={i + 1} size={130} a={a + i * 4} />)}</>
);
const VQ = 'Digits 1 to 6 only. How many numbers under 1000 have a digit product that is a perfect square?';
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Dice a={L(scene, 0, 0.3)} />
    <Card x={120} y={440} w={1680} a={L(scene, 1, 0.05)} style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.35 }}>{VQ}</Card>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={200} w={1060} a={0} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>{VQ}</Card>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const t = (d: number) => FC[d];
  return (
    <>
      {[1, 2, 3, 4, 5, 6].map((d, i) => <Tile key={d} cx={230 + i * 140} cy={200} d={d} size={90} color={t(d)} badge={d === 4 ? 1 : d === 2 ? 2 : undefined} badgeAt={L(scene, 0, 0.4)} a={-999} />)}
      <T x={1100} y={160} w={760} size={46} color={C.muted}>squares: 1, 4 · loners: 2, 3, 5, 6</T>
      <V a={L(scene, 1, 0.05)}>
        <T x={120} y={310} w={700} size={44} color={C.muted}>1 digit</T>
        <X x={300} y={290} tex={'2'} size={60} a={L(scene, 1, 0.1)} />
        <T x={120} y={400} w={700} size={44} color={C.muted}>2 digits</T>
        <X x={300} y={380} tex={'2\\times2+4=8'} size={60} a={L(scene, 1, 0.5)} color={GR} />
        {['11', '14', '41', '44'].map((n, i) => <NumChip key={n} x={120 + i * 124} y={490} n={n} w={110} a={L(scene, 1, 0.3 + i * 0.05)} />)}
        {['22', '33', '55', '66'].map((n, i) => <NumChip key={n} x={120 + i * 124} y={580} n={n} w={110} a={L(scene, 1, 0.55 + i * 0.05)} />)}
      </V>
      <V a={L(scene, 2, 0.1)}>
        <T x={960} y={290} w={700} size={44} color={C.muted}>3 squares</T>
        <X x={960} y={330} tex={'2\\times2\\times2=8'} size={56} a={L(scene, 2, 0.5)} color={GR} />
      </V>
      <V a={L(scene, 3, 0.1)}>
        <T x={960} y={420} w={700} size={44} color={C.muted}>loner pair + square</T>
        <X x={960} y={460} tex={'4\\times2\\times3=24'} size={56} a={L(scene, 3, 0.55)} color={GR} />
      </V>
      <V a={L(scene, 4, 0.05)}>
        <T x={960} y={550} w={700} size={44} color={C.muted}>2, 3, 6: six orders</T>
        {['236', '263', '326', '362', '623', '632'].map((n, i) => <NumChip key={n} x={960 + i * 125} y={610} n={n} w={112} a={L(scene, 4, 0.1 + i * 0.07)} />)}
        <X x={960} y={690} tex={'6'} size={56} a={L(scene, 4, 0.5)} color={GR} />
        <X x={1060} y={690} tex={'8+24+6=38'} size={56} a={L(scene, 4, 0.7)} color={GR} />
      </V>
      <V a={L(scene, 5, 0.1)}>
        <X x={120} y={720} tex={'2+8+38'} size={72} a={L(scene, 5, 0.1)} color={GR} />
        <X x={560} y={720} tex={'=48'} size={72} a={L(scene, 5, 0.7)} color={GR} />
        <Answer x={1720} y={400} value="48" start={L(scene, 5, 0.85)} chime={CHIME} />
      </V>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={170} w={1100} border={GR} a={L(scene, 0, 0.1)} style={{ height: 300 }}>
      <X x={30} y={34} tex={'8=4\\times2'} size={76} a={L(scene, 0, 0.15)} color={PU} />
      <T x={30} y={150} w={1000} size={46} color={GR}>pull out the square, keep the leftover</T>
      <X x={30} y={210} tex={'2\\cdot3\\cdot6=36=6\\times6'} size={56} a={L(scene, 0, 0.6)} />
    </Card>
    <Card x={160} y={520} w={1100} border={PU} a={L(scene, 1, 0.1)} style={{ fontSize: 52, fontWeight: 900, textAlign: 'center' }}>
      1-digit and 2-digit numbers count too
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </>
);
