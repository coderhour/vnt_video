import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { ANS, bx, Cells, CHIME, Choices, GREY, HOLE, Lbl, Mk, Pill, Svg, TexAt, TICK, TileBox, UP, RIGHT, Route, Street, py, px, win } from './parts';
import { Brackets, Row } from './scenes2';

const L = at;

// ============================================================ sol2-build (number board)
const bxy = (n: number): [number, number] => [150 + 88 * (n % 10), 170 + 115 * Math.floor(n / 10)];
export const Sol2Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // frame at which tile n lights (NEVER = stays dim)
  const when: Record<number, number> = {};
  when[0] = L(scene, 0, 0.05);
  [1, 3, 5, 7, 9, 11, 13, 15, 17, 19].forEach((n, i) => (when[n] = L(scene, 0, 0.3 + 0.065 * i)));
  [4, 6, 8, 10, 12, 14, 16, 18, 20].forEach((n, i) => (when[n] = L(scene, 1, 0.25 + 0.07 * i)));
  range(16).forEach((i) => (when[22 + i] = L(scene, 3, 0.45 + 0.03 * i)));
  range(14).forEach((i) => (when[39 + i] = L(scene, 4, 0.45 + 0.035 * i)));
  when[21] = L(scene, 5, 0.55);
  when[38] = L(scene, 6, 0.55);
  const rings = (n: number, a: number, b: number) => win(f, a, b) * (when[n] !== undefined ? 1 : 1);
  return (
    <>
      <Svg>
        {range(53).map((n) => {
          const [x, y] = bxy(n);
          const lit = when[n] !== undefined ? ease(f, when[n], 8) : 0;
          const isHole = n === 2 && f >= L(scene, 2, 0.25);
          return (
            <g key={n}>
              {lit > 0.01 ? <TileBox x={x} y={y} w={80} t={{ n, col: RIGHT, sc: 1 + 0.15 * (1 - lit) * 0 }} /> : <TileBox x={x} y={y} w={80} t={{ n, col: isHole ? '#fff' : '#e3e6ee', hole: isHole }} />}
              {!isHole && lit < 0.01 && <text x={x} y={y + 3} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={800} fill={GREY}>{n}</text>}
            </g>
          );
        })}
        {[21, 38].map((n) => {
          const [x, y] = bxy(n);
          return <rect key={n} x={x - 46} y={y - 46} width={92} height={92} rx={18} fill="none" stroke={HOLE} strokeWidth={7} opacity={rings(n, L(scene, n === 21 ? 5 : 6, 0), when[n])} />;
        })}
      </Svg>
      <TexAt x={1080} y={110} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} tex={'0=\\text{all up}'} size={56} w={800} color={C.violet} />
      <TexAt x={1080} y={200} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} tex={'1,\\,3,\\,5,\\ldots,\\,19\\ \\text{one move}'} size={52} w={800} />
      {[['1+3=4', 0], ['1+5=6', 1], ['\\vdots', 2], ['1+19=20', 3]].map(([t, i]) => (
        <TexAt key={String(t)} x={1080} y={120 + 90 * (i as number) + (i === 3 ? 30 : 0)} start={L(scene, 1, 0.2 + 0.18 * (i as number))} end={L(scene, 2, 0)} tex={String(t)} size={56} w={600} />
      ))}
      <TexAt x={1080} y={150} start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} tex={'2=1+\\cancel{1}'} size={64} w={600} color={HOLE} />
      <Lbl x={1080} y={250} size={48} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} color={HOLE} w={800}>only one 1</Lbl>
      <TexAt x={1080} y={150} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} tex={'19+(3\\text{ to }18)=22\\text{ to }37'} size={50} w={800} />
      <Lbl x={1080} y={240} size={44} start={L(scene, 3, 0.25)} end={L(scene, 4, 0)} color={C.muted} w={800}>3 to 18 use only 1, 3, …, 17</Lbl>
      <TexAt x={1080} y={150} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} tex={'19+17+(3\\text{ to }16)=39\\text{ to }52'} size={50} w={800} />
      <Lbl x={1080} y={240} size={44} start={L(scene, 4, 0.25)} end={L(scene, 5, 0)} color={C.muted} w={800}>3 to 16 use only 1, 3, …, 15</Lbl>
      <TexAt x={1080} y={150} start={L(scene, 5, 0.3)} end={L(scene, 6, 0)} tex={'17+3+1=21'} size={64} w={600} color={RIGHT} />
      <TexAt x={1080} y={150} start={L(scene, 6, 0.3)} tex={'19+15+3+1=38'} size={64} w={700} color={RIGHT} />
    </>
  );
};

// ============================================================ sol2-count
const sx = (t: number) => 1060 + 7.8 * t;
export const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const l2 = L(scene, 2, 0);
  const board = (n: number) => bxy(n);
  return (
    <>
      <Svg>
        {range(53).map((n) => {
          const [x, y] = board(n);
          return n === 2 ? <TileBox key={n} x={x} y={y} w={80} t={{ n, col: '#fff', hole: true }} /> : <TileBox key={n} x={x} y={y} w={80} t={{ n, col: RIGHT }} />;
        })}
        <g opacity={ease(f, L(scene, 0, 0.45), 12)}>
          {range(101).map((t) => (t === 2 || t === 98 ? <rect key={t} x={sx(t)} y={470} width={7.8} height={64} fill="none" stroke={HOLE} strokeWidth={3} /> : <rect key={t} x={sx(t)} y={470} width={7.8} height={64} fill="#c3c8d4" />))}
          <path d={`M ${sx(2) + 4} 466 C ${sx(2) + 4} 330, ${sx(98) + 4} 330, ${sx(98) + 4} 466`} fill="none" stroke={C.violet} strokeWidth={6} />
          <text x={sx(2)} y={600} textAnchor="middle" fontSize={48} fontWeight={900} fill={HOLE}>2</text>
          <text x={sx(98)} y={600} textAnchor="middle" fontSize={48} fontWeight={900} fill={HOLE}>98</text>
        </g>
      </Svg>
      <Lbl x={1080} y={250} size={48} start={L(scene, 0, 0.45)} end={l1} color={C.violet} w={780}>partners fail together</Lbl>
      <TexAt x={1080} y={650} start={l1 + 6} end={l2} tex={'101-2=99'} size={80} color={ANS} w={700} />
      <Pill x={1000} y={620} color={C.violet} start={L(scene, 2, 0.2)} size={40}>grow the list → the pattern</Pill>
      <Pill x={1000} y={710} color={RIGHT} start={L(scene, 2, 0.55)} size={40}>build and flip → one answer fast</Pill>
      <span style={{ display: 'none' }}>{l2}</span>
    </>
  );
};

// ============================================================ traps
const Bar: React.FC<{ rings: number[]; op: number }> = ({ rings, op }) => (
  <g opacity={op}>
    <Cells from={0} to={100} y={150} col={RIGHT} holes={[2, 98]} />
    {rings.map((t) => <rect key={t} x={bx(t) - 4} y={146} width={23.6} height={88} rx={6} fill="none" stroke={HOLE} strokeWidth={7} />)}
    <text x={bx(2) + 8} y={290} textAnchor="middle" fontSize={48} fontWeight={900} fill={HOLE}>2</text>
    <text x={bx(98) + 8} y={290} textAnchor="middle" fontSize={48} fontWeight={900} fill={HOLE}>98</text>
  </g>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i, 0);
  const barOp = win(f, 0, l(3)) + win(f, l(4));
  const ringsNow = f < l(1) ? [2] : f < l(2) ? [98] : f < l(3) ? [0, 2, 98, 100] : [];
  const sl = ease(f, l(3), 10) * (1 - ease(f, l(4), 10));
  return (
    <>
      <Svg>
        <Bar rings={ringsNow} op={Math.min(1, barOp)} />
        <g opacity={sl} transform="translate(120 70) scale(0.78)">
          <Street />
          <Route pts={[[0, 0], [0, 100]]} p={ease(f, l(3) + 15, 30)} w={12} />
          <Route pts={[[0, 0], [100, 0]]} p={ease(f, l(3) + 70, 30)} w={12} />
        </g>
      </Svg>
      <TexAt x={150} y={380} start={l(0) + 4} end={l(1)} tex={'0,1,2,\\ldots,100\\ \\to\\ 101'} size={80} w={1200} />
      <TexAt x={150} y={380} start={l(1) + 4} end={l(2)} tex={'101-1=100'} size={80} w={1200} />
      <TexAt x={150} y={520} start={l(1) + 60} end={l(2)} tex={'98\\text{ right}\\to \\cancel{2}\\text{ up}'} size={64} w={1200} color={HOLE} />
      <TexAt x={150} y={380} start={l(2) + 4} end={l(3)} tex={'101-4=97'} size={80} w={1200} />
      <TexAt x={150} y={520} start={l(2) + 40} end={l(3)} tex={'\\text{removed: }0,\\,2,\\,98,\\,100'} size={64} w={1200} color={HOLE} />
      <Lbl x={990} y={330} size={56} start={l(3) + 25} end={l(4)} color={UP} w={800}>all up: 0 right</Lbl>
      <Lbl x={990} y={640} size={56} start={l(3) + 80} end={l(4)} color={RIGHT} w={800}>all right: 100 right</Lbl>
      {f >= l(3) && f < l(4) && <Mk x={900} y={325} ok start={l(3) + 50} />}
      {f >= l(3) && f < l(4) && <Mk x={900} y={635} ok start={l(3) + 100} />}
      <TexAt x={150} y={380} start={l(4) + 4} tex={'0,2,4,\\ldots,100\\ \\to\\ 51'} size={80} w={1200} />
      <TexAt x={150} y={520} start={l(4) + 60} tex={'1\\text{ right},\\ 99\\text{ up}\\ \\checkmark'} size={72} w={1200} color={RIGHT} />
      <Choices x={150} y={725} size={52} show={l(0)} light={(i) => (i === 4 ? l(0) : i === 3 ? l(1) : i === 1 ? l(2) : i === 0 ? l(4) : 1e9)} />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ goalT?: number; sweepT?: number }> = ({ goalT = 1e9, sweepT = 1e9 }) => {
  const f = useCurrentFrame();
  const g = ease(f, goalT, 10);
  const s = ease(f, sweepT, 10);
  const hl = (a: number) => ({ background: `rgba(245,159,10,${0.35 * a})`, borderRadius: 10, padding: '0 8px', fontWeight: 900 });
  return (
    <div style={{ position: 'absolute', left: 100, top: 110, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>A robot makes <Tex tex="6" size={54} /> moves: <Tex tex="3,\ 4,\ 5,\ 6,\ 7" size={54} /> and <Tex tex="8" size={54} /> units, each <span style={hl(s)}>right or up</span>.</div>
      <div><span style={hl(g)}>How many different points</span> can it end at?</div>
    </div>
  );
};
const VChips: React.FC<{ y: number; op?: number }> = ({ y, op = 1 }) => (
  <Svg>
    {[3, 4, 5, 6, 7, 8].map((n, i) => <TileBox key={n} x={160 + 100 * i} y={y} t={{ n, col: '#7d8aa8', op }} />)}
  </Svg>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard sweepT={at(scene, 1, 0)} goalT={at(scene, 1, 0.5)} />
    <VChips y={470} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard sweepT={0} goalT={0} />
    <VChips y={470} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const Y1 = 300;
const Y2 = 640;
const tx = (t: number) => 256 + 88 * t;
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (t: number, a: number) => ease(f, a, 8);
  const on: Record<number, number> = { 0: L(scene, 1, 0.05) };
  [3, 4, 5, 6, 7, 8].forEach((n, i) => (on[n] = L(scene, 2, 0.1 + 0.07 * i)));
  [9, 10, 11].forEach((n, i) => (on[n] = L(scene, 2, 0.6 + 0.12 * i)));
  [12, 13, 14, 15].forEach((n, i) => (on[n] = L(scene, 3, 0.1 + 0.15 * i)));
  on[16] = L(scene, 3, 0.8);
  const holes = ease(f, L(scene, 1, 0.5), 8);
  const l4 = L(scene, 4, 0);
  const low = ease(f, L(scene, 0, 0.5), 12);
  const lowFill = ease(f, l4 + 20, 10);
  return (
    <>
      <Svg>
        {range(17).map((t) => {
          const o = on[t] !== undefined ? lit(t, on[t]) : 0;
          if (t === 1 || t === 2) return holes > 0.01 ? <TileBox key={t} x={tx(t)} y={Y1} t={{ n: t, col: '#fff', hole: true, op: holes }} /> : <g key={t}><rect x={tx(t) - 39} y={Y1 - 39} width={78} height={78} rx={14} fill="#e3e6ee" /><text x={tx(t)} y={Y1 + 3} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={800} fill={GREY}>{t}</text></g>;
          return o > 0.01 ? <TileBox key={t} x={tx(t)} y={Y1} t={{ n: t, col: t >= 9 ? UP : RIGHT }} /> : <g key={t}><rect x={tx(t) - 39} y={Y1 - 39} width={78} height={78} rx={14} fill="#e3e6ee" /><text x={tx(t)} y={Y1 + 3} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={800} fill={GREY}>{t}</text></g>;
        })}
        <rect x={tx(0) - 46} y={Y1 - 50} width={88 * 17} height={100} rx={20} fill="none" stroke={C.violet} strokeWidth={5} opacity={ease(f, L(scene, 0, 0.3), 10)} />
        <g opacity={low * 0.6}>
          {range(17).map((i) => {
            const t = 33 - i; // lowest tile = 17 at left
            const n = 33 - i;
            void t;
            const miss = n === 31 || n === 32;
            const filled = lowFill > 0.01 && !miss;
            return miss && lowFill > 0.01 ? <TileBox key={i} x={tx(i)} y={Y2} t={{ n, col: '#fff', hole: true }} /> : <TileBox key={i} x={tx(i)} y={Y2} t={{ n, col: filled ? UP : '#c3c8d4' }} />;
          })}
        </g>
        <g opacity={low}>
          <text x={tx(16) + 90} y={(Y1 + Y2) / 2} textAnchor="middle" dominantBaseline="central" fontSize={110} fontWeight={900} fill={GREY}>⇅</text>
        </g>
      </Svg>
      <TexAt x={tx(0) - 40} y={110} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} tex={'3+4+5+6+7+8=33'} size={64} w={900} />
      <TexAt x={tx(0) - 40} y={110} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} tex={'1,2\\ \\text{fail: smallest move is }3'} size={60} w={900} color={HOLE} />
      {[['3+6=9', 0.6], ['3+7=10', 0.72], ['3+8=11', 0.84]].map(([t, a]) => <TexAt key={String(t)} x={tx(0) - 40} y={110} start={L(scene, 2, Number(a))} end={L(scene, 2, Number(a) + 0.12 > 1 ? 1 : Number(a) + 0.12)} tex={String(t)} size={60} w={600} />)}
      {[['8+4=12', 0.1], ['8+5=13', 0.25], ['8+6=14', 0.4], ['8+7=15', 0.55], ['8+5+3=16', 0.8]].map(([t, a], i, arr) => <TexAt key={String(t)} x={tx(0) - 40} y={110} start={L(scene, 3, Number(a))} end={L(scene, 3, i === arr.length - 1 ? 1 : Number(arr[i + 1][1]))} tex={String(t)} size={60} w={600} />)}
      <TexAt x={tx(0) - 40} y={110} start={l4 + 4} tex={'17-2=15'} size={64} w={600} color={C.violet} />
      <TexAt x={1150} y={110} start={L(scene, 0, 0.55)} tex={'t\\leftrightarrow 33-t'} size={56} w={700} color={GREY} />
      <TexAt x={tx(0) - 40} y={440} start={L(scene, 4, 0.45)} end={L(scene, 4, 0.8)} tex={'15+15'} size={72} w={700} color={ANS} />
      <TexAt x={tx(0) - 40} y={440} start={L(scene, 4, 0.8)} tex={'15+15=30'} size={72} w={700} color={ANS} />
      <Answer x={1300} y={470} value="30" start={L(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = win(f, L(scene, 1, 0.1), L(scene, 2, 0));
  const arcT = ease(f, L(scene, 1, 0.45), 20);
  void interpolate; void clamp; void Brackets; void Row; void Route; void px; void py; void bx;
  return (
    <>
      <Svg>
        <Cells from={0} to={100} y={400} col={RIGHT} holes={[2, 98]} />
        <g opacity={g}>
          <circle cx={bx(2) + 8} cy={440} r={46} fill="none" stroke={HOLE} strokeWidth={8} />
        </g>
        <path d={`M ${bx(2) + 8} 396 C ${bx(2) + 8} 220, ${bx(98) + 8} 220, ${bx(98) + 8} 396`} fill="none" stroke={C.violet} strokeWidth={7} strokeDasharray={1800} strokeDashoffset={1800 * (1 - arcT)} opacity={win(f, L(scene, 1, 0.4), L(scene, 2, 0))} />
        <g opacity={ease(f, L(scene, 1, 0.1), 10)}>
          <text x={bx(2) + 8} y={540} textAnchor="middle" fontSize={48} fontWeight={900} fill={HOLE}>2</text>
          <text x={bx(98) + 8} y={540} textAnchor="middle" fontSize={48} fontWeight={900} fill={HOLE} opacity={arcT}>98</text>
        </g>
      </Svg>
      <Pill x={560} y={150} color={C.violet} start={L(scene, 0, 0.1)} size={52}>count the totals, not the routes</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
