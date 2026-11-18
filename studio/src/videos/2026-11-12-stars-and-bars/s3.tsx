import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bowl } from './s1';
import { AMB, BLU, Braces, FORMULA, GRN, Mk, Pieces, Say, Tag, T, TexChip, VIO, tN, type Lay, type Pc } from './parts';

const RED = C.red;
const TOY: [string, string, string][] = [['B', 'ball', '#e056a8'], ['C', 'car', '#14b8a6'], ['K', 'kite', '#64748b']];

const Tile: React.FC<{ x: number; y: number; s: number; col: string; label: string; o?: number; size?: number }> = ({ x, y, s, col, label, o = 1, size }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={s} height={s} rx={s * 0.2} fill={col} />
    <T x={x + s / 2} y={y + s / 2 + 2} size={size ?? s * 0.55} color="#fff">{label}</T>
  </g>
);

const LAY5: Lay = { L: 5, p: 140, cx: 1050, cy: 400 };
const LAY4: Lay = { L: 4, p: 130, cx: 1500, cy: 420 };

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, p: number) => at(scene, i, p);
  const t1Out = A(2, 0.0);
  const g1 = 1 - ease(f, t1Out, 10);
  // trap 1 row `*|**|` then one bar fades
  const pcs1: Pc[] = [
    { k: 's', s0: 0, at: A(1, 0.04) },
    { k: 'b', s0: 1, at: A(1, 0.1), drop: 200 },
    { k: 's', s0: 2, at: A(1, 0.18) },
    { k: 's', s0: 3, at: A(1, 0.22) },
    { k: 'b', s0: 4, at: A(1, 0.28), drop: 200, out: A(1, 0.88) },
  ];
  const bf = ease(f, A(1, 0.88), 10);
  const sp3 = [
    { b: ease(f, A(1, 0.34), 8) * (1 - bf), n: ease(f, A(1, 0.34), 8) * (1 - bf), c: ease(f, A(1, 0.38), 8) * (1 - bf) },
    { b: ease(f, A(1, 0.38), 8) * (1 - bf), n: ease(f, A(1, 0.38), 8) * (1 - bf), c: ease(f, A(1, 0.42), 8) * (1 - bf) },
    { b: ease(f, A(1, 0.42), 8) * (1 - bf), n: 0, c: 0 },
  ];
  const sp2 = [{ b: bf, n: bf, c: bf }, { b: bf, n: bf, c: bf }];
  const kid3x = LAY5.cx + 2 * LAY5.p + 0.55 * LAY5.p;
  // trap 2
  const rows: [number, number, number][] = [];
  for (let a = 1; a <= 2; a++) for (let b = 1; b <= 2; b++) for (let c = 1; c <= 2; c++) rows.push([a, b, c]);
  const g2 = ease(f, A(2, 0.0), 10) * (1 - ease(f, A(4, 0.0), 10));
  const tiles2 = ease(f, A(2, 0.3), 10) * (1 - ease(f, A(3, 0.0), 10));
  const rowsO = ease(f, A(3, 0.05), 6) * (1 - ease(f, A(4, 0.0), 10));
  const t3 = ease(f, A(4, 0.0), 10);
  const SH = ['{ball, car} | {kite}', '{ball, kite} | {car}', '{car, kite} | {ball}'];
  const pcs3: Pc[] = [
    { k: 's', s0: 0, at: A(4, 0.42) },
    { k: 's', s0: 1, at: A(4, 0.45) },
    { k: 'b', s0: 2, at: A(4, 0.48), drop: 200 },
    { k: 's', s0: 3, at: A(4, 0.52) },
  ];
  const arrow = (i: number) => {
    const x0 = 1010;
    const y0 = 300 + i * 120;
    const x1 = LAY4.cx - 1.5 * LAY4.p - 60;
    const y1 = LAY4.cy;
    const a = ease(f, A(4, 0.56 + 0.07 * i), 8);
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const h = (q: number) => `${x1 - 26 * Math.cos(ang + q)} ${y1 - 26 * Math.sin(ang + q)}`;
    return (
      <g key={i} opacity={a} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none">
        <line x1={x0} y1={y0} x2={x1} y2={y1} />
        <path d={`M ${h(0.5)} L ${x1} ${y1} L ${h(-0.5)}`} />
      </g>
    );
  };
  return (
    <>
      {/* Trap 1 */}
      <div style={{ opacity: g1 }}>
        <Say x={960} y={118} w={1300} align="center" start={A(0, 0.1)} out={t1Out} size={72} weight={900} color={RED}>Trap 1: a bar for every box</Say>
        <div style={{ position: 'absolute', left: 80, top: 250, width: 420, opacity: ease(f, A(0, 0.55), 10) }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.4 }}>3 candies, 2 kids</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, lineHeight: 1.5 }}>0, 3 &nbsp; 1, 2<br />2, 1 &nbsp; 3, 0</div>
          <div style={{ fontSize: 52, fontWeight: 900, color: GRN }}>4 ways</div>
        </div>
        <Stage>
          <Pieces lay={LAY5} pcs={pcs1} />
          <Braces row="*|**|" lay={LAY5} specs={sp3} names={['kid 1', 'kid 2', '']} nameSize={48} />
          <Braces row="*|**" lay={LAY5} specs={sp2} names={['kid 1', 'kid 2']} nameSize={48} />
          <T x={kid3x} y={LAY5.cy + 148} size={48} color={RED} o={ease(f, A(1, 0.42), 8) * (1 - bf)}>kid 3?</T>
        </Stage>
        <Tag x={0} y={0} start={-999} color={RED}>{''}</Tag>
        <div style={{ position: 'absolute', left: 560, top: 668, opacity: ease(f, A(1, 0.5), 8) }}>
          <Tex tex={`\\dbinom{5}{2} = ${f >= A(1, 0.66) ? '{\\color{#ef4343}10}' : '{\\color{transparent}10}'}`} size={60} color={RED} />
        </div>
        <Mk x={960} y={715} ok={false} start={A(1, 0.7)} out={bf > 0 ? A(1, 0.88) : undefined} />
        <Tag x={1080} y={705} start={A(1, 0.82)} color={GRN} size={56}>4</Tag>
        <Mk x={1190} y={712} ok start={A(1, 0.92)} />
      </div>

      {/* Trap 2 */}
      <div style={{ opacity: g2 }}>
        <Say x={960} y={118} w={1300} align="center" start={A(2, 0.1)} size={72} weight={900} color={RED}>Trap 2: different things</Say>
        <Stage>
          <g opacity={tiles2}>
            {TOY.map(([l, , col], i) => (
              <Tile key={l} x={430 + i * 210} y={300} s={150} col={col} label={l} />
            ))}
            {TOY.map(([l, n], i) => (
              <T key={n + l} x={505 + i * 210} y={500} size={48} color={C.ink}>{n}</T>
            ))}
            <Bowl x={1370} y={330} w={190} label="kid 1" lsize={48} />
            <Bowl x={1640} y={330} w={190} label="kid 2" lsize={48} />
          </g>
          <g opacity={rowsO}>
            {TOY.map(([l, , col], i) => (
              <Tile key={l} x={290 + i * 72} y={200} s={60} col={col} label={l} />
            ))}
            {rows.map((r, k) => {
              const x0 = 290 + (k >= 4 ? 330 : 0);
              const y0 = 290 + (k % 4) * 90;
              const a = ease(f, A(3, 0.08 + 0.05 * k), 6);
              return (
                <g key={k} opacity={a}>
                  {r.map((kid, i) => (
                    <Tile key={i} x={x0 + i * 72} y={y0} s={60} col={TOY[i][2]} label={String(kid)} />
                  ))}
                </g>
              );
            })}
          </g>
        </Stage>
        <Say x={290} y={640} w={640} start={A(3, 0.1)} out={A(4, 0)} size={40} weight={800} color={C.muted}>number = which kid gets the toy</Say>
        <div style={{ position: 'absolute', left: 1000, top: 300, opacity: rowsO }}>
          <Tex tex={`2 \\times 2 \\times 2 = ${f >= A(3, 0.5) ? '8' : '{\\color{transparent}8}'}`} size={84} />
        </div>
        <div style={{ position: 'absolute', left: 1000, top: 460, opacity: ease(f, A(3, 0.72), 10) * rowsO }}>
          <div style={{ background: C.card, border: `5px solid ${RED}`, borderRadius: 26, padding: '6px 30px', fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>stars and bars: 4 ✗</div>
        </div>
      </div>

      {/* sharings -> one row */}
      <div style={{ opacity: t3 }}>
        <Say x={960} y={118} w={1300} align="center" start={A(4, 0.0)} size={72} weight={900} color={RED}>Trap 2: different things</Say>
        {SH.map((s, i) => (
          <Say key={i} x={110} y={270 + i * 120} w={900} start={A(4, 0.1 + 0.12 * i)} size={50} weight={800} color={C.ink}>{s}</Say>
        ))}
        <Stage>
          <Pieces lay={LAY4} pcs={pcs3} />
          {range(3).map(arrow)}
        </Stage>
        <Tag x={0} center y={650} start={A(4, 0.74)} color={VIO} size={52}>counts only HOW MANY</Tag>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- summary

const LAYS: Lay = { L: 8, p: 88, cx: 1330, cy: 300 };

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, p: number) => at(scene, i, p);
  const pcs: Pc[] = '**|***|*'.split('').map((c, i) => ({ k: c === '|' ? 'b' : 's', s0: i, at: A(0, 0.6 + 0.02 * i), drop: c === '|' ? 150 : undefined } as Pc));
  const rem = (t: number, label: React.ReactNode) => (
    <div style={{ background: C.bg, borderRadius: 24, padding: '8px 30px', fontSize: 42, fontWeight: 800, opacity: ease(f, t, 10), transform: `translateY(${(1 - ease(f, t, 10)) * 16}px)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12 }}>{label}</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 125, width: 1520, height: 690, background: C.card, borderRadius: 44, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }} />
      <div style={{ position: 'absolute', left: 240, width: 700, top: 190, display: 'flex', justifyContent: 'center', opacity: ease(f, A(0, 0.1), 12) }}>
        <Tex tex={FORMULA} size={100} />
      </div>
      <Say x={590} y={512} w={680} align="center" start={A(0, 0.35)} size={52} weight={800} color={C.ink}>
        <div style={{ color: AMB }}>n identical things</div>
        <div style={{ color: BLU }}>→ k different boxes</div>
      </Say>
      <Tag x={420} y={650} start={A(0, 0.5)} color={GRN} size={36}>a box may be empty</Tag>
      <Stage>
        <Pieces lay={LAYS} pcs={pcs} />
        <Braces row="**|***|*" lay={LAYS} specs={[0, 1, 2].map(() => ({ b: ease(f, A(0, 0.85), 10), c: ease(f, A(0, 0.9), 10) }))} dy={70} cdy={140} countSize={52} />
      </Stage>
      <div style={{ position: 'absolute', left: 200, width: 1520, top: 705, display: 'flex', justifyContent: 'center', gap: 28 }}>
        {rem(A(1, 0.2), <>Ice cream: <Tex tex="\binom{9}{4}" size={46} /></>)}
        {rem(A(1, 0.5), 'Minimums first')}
        {rem(A(1, 0.78), 'Digit sums: 1st ≥ 1, no 10s')}
      </div>
      <SignOff start={A(2, 0.6)} text="Line up the stars, drop in the bars!" />
    </>
  );
};

void [TexChip, tN];
