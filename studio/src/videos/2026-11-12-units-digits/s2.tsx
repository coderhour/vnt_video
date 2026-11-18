import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { BLU, Chip, Eq, F, FRow, Fly, GRN, GRY, Ring, Say, Tag, Tick, VIO, fcx, pulse, tE, tR, type FT, type Hop } from './parts';

const S72 = 72;
const RC2: [number, number] = [1500, 430];

const grey = (g: number) => (g > 0.5 ? '#b3b9c6' : GRY);

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l7 = at(scene, 6, 0.0);
  const g = F(f, at(scene, 5, 0.3), 20); // grey parts fade further
  const gc = grey(g);
  const X = 140;
  const mul = (w = 100): FT => ({ tex: '\\times', w });
  const eq = (w = 90): FT => ({ tex: '=', w });
  const sp = F(f, at(scene, 1, 0.55), 18);
  const land = at(scene, 4, 0.55);
  const r1: FT[] = [{ tex: '34', n: 2, color: gc }, { tex: '3', color: GRN, box: GRN }, mul(), { tex: '7', color: VIO }];
  const r2: FT[] = [eq(), { tex: '(', w: 29 }, { tex: '340', n: 3, color: gc }, { tex: '+', w: 90 + 70 * sp }, { tex: '3', color: GRN, box: GRN }, { tex: ')', w: 29 }, mul(), { tex: '7', color: VIO }];
  const r3: FT[] = [{ tex: '340', n: 3, color: gc }, mul(), { tex: '7', color: VIO }, eq(), { tex: '238', n: 3, color: gc }, { tex: '0', color: gc, box: gc }];
  const r4: FT[] = [{ tex: '3', color: GRN }, mul(), { tex: '7', color: VIO }, eq(), { tex: '2', color: gc }, { tex: '1', color: GRN, box: GRN }];
  const r5: FT[] = [{ tex: '2380', n: 4, color: gc }, { tex: '+', w: 90 }, { tex: '2', color: gc }, { tex: '1', color: GRN }, eq(), { tex: '240', n: 3, color: gc }, { tex: '1', color: GRN, box: GRN, show: F(f, land + 18, 6) }];
  const rt = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const sh = (toks: FT[], s: number): FT[] => toks.map((t) => (t.show === undefined ? { ...t, show: s } : { ...t, show: Math.min(t.show, s) }));
  const from4: [number, number] = [fcx(X, S72, r4, 5), 480 + (S72 * 1.35) / 2];
  const to5: [number, number] = [fcx(X, S72, r5, 6), 580 + (S72 * 1.35) / 2];
  const three4: [number, number] = [fcx(X, S72, r4, 0), 480 + (S72 * 1.35) / 2];
  const out6 = l7;
  // chain rows
  const chain = (a: number, b: number, rest: string, last: string): FT[] => [
    { tex: String(a), color: GRN },
    mul(),
    { tex: '7', color: VIO },
    eq(),
    ...(rest ? [{ tex: rest, color: GRY } as FT] : []),
    { tex: last, color: GRN, box: GRN },
  ];
  const hops: Hop[] = [
    { t: at(scene, 6, 0.05), spot: 0 },
    { t: at(scene, 6, 0.8), spot: 1 },
    { t: at(scene, 7, 0.75), spot: 2 },
    { t: at(scene, 8, 0.33), spot: 3 },
    { t: at(scene, 8, 0.62), spot: 0 },
    ...[1, 2, 3, 0, 1, 2, 3, 0].map((sp, i) => ({ t: at(scene, 9, 0.2) + i * 4, spot: sp })),
  ];
  const ringO = 0.45 + 0.55 * F(f, l7 - 4, 10);
  const loopT = at(scene, 9, 0.2);
  return (
    <>
      {[at(scene, 6, 0.8), at(scene, 7, 0.75), at(scene, 8, 0.33), at(scene, 8, 0.62)].map((t, i) => (
        <Tick key={i} at={t} />
      ))}
      <Stage>
        <Ring cx={RC2[0]} cy={RC2[1]} digits={[7, 9, 3, 1]} o={ringO} hops={f >= l7 ? hops : undefined} flash={pulse(f, at(scene, 8, 0.8), at(scene, 8, 0.8) + 24)} glow={f >= loopT ? [0, 1, 2, 3].map((i) => pulse(f, loopT + i * 4, loopT + i * 4 + 6)) : undefined} />
        {/* L5: the green 1 travels from 21 down to the units place of 2401 */}
        {f >= land - 4 && (
          <g opacity={1 - F(f, out6, 8)}>
            <rect x={from4[0] - 28} y={from4[1] - 40} width={56} height={80} rx={14} fill="none" stroke={GRN} strokeWidth={4 + 8 * pulse(f, land - 4, land + 12)} opacity={pulse(f, land - 4, land + 14)} />
            <rect x={three4[0] - 28} y={three4[1] - 40} width={56} height={80} rx={14} fill="none" stroke={GRN} strokeWidth={4 + 8 * pulse(f, land - 4, land + 12)} opacity={pulse(f, land - 4, land + 14)} />
          </g>
        )}
      </Stage>
      <div style={{ opacity: 1 - F(f, out6, 10) }}>
        <FRow x={X} y={180} size={S72} toks={sh(r1, rt(0, 0.3))} />
        <FRow x={X} y={280} size={S72} toks={sh(r2, rt(1, 0.2))} />
        <FRow x={X} y={380} size={S72} toks={sh(r3, rt(2, 0.35))} />
        <Tag x={700} y={396} start={at(scene, 2, 0.7)} color={GRY} size={42}>
          ends in 0
        </Tag>
        <FRow x={X} y={480} size={S72} toks={sh(r4, rt(3, 0.3))} />
        <FRow x={X} y={580} size={S72} toks={sh(r5, rt(4, 0.3))} />
        <Fly from={from4} to={to5} t0={land - 4} d={22} text="1" size={S72} lift={40} />
        <Tag x={800} y={598} start={land + 18} color={GRN} size={42}>
          the 1 came from the 3
        </Tag>
        <Say x={X} y={712} w={1250} start={at(scene, 5, 0.3)} size={54} weight={900}>
          Only the <span style={{ color: GRN }}>units digit</span> decides the next one.
        </Say>
      </div>
      {/* chain on the ring */}
      <FRow x={X} y={230} size={S72} toks={chain(7, 7, '4', '9').map((t) => ({ ...t, show: rt(6, 0.35) }))} />
      <FRow x={X} y={330} size={S72} toks={chain(9, 7, '6', '3').map((t) => ({ ...t, show: rt(7, 0.1) }))} />
      <FRow x={X} y={430} size={S72} toks={chain(3, 7, '2', '1').map((t) => ({ ...t, show: rt(8, 0.1) }))} />
      <FRow x={X} y={530} size={S72} toks={chain(1, 7, '', '7').map((t) => ({ ...t, show: rt(8, 0.5) }))} />
      <Chip x={RC2[0]} y={RC2[1]} start={at(scene, 8, 0.8)} out={at(scene, 9, 0.0)} color={GRN} size={38}>
        back to
        <br />
        the start!
      </Chip>
      <Chip x={RC2[0]} y={RC2[1]} start={at(scene, 9, 0.7)} color={VIO} size={52}>
        a cycle
      </Chip>
    </>
  );
};

// =====================================================================================
const PITCH = 112;
const Y0 = 175;
const XS = [160, 1000];
const CYC: Record<number, number[]> = { 0: [0], 1: [1], 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 4: [4, 6], 5: [5], 6: [6], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6], 9: [9, 1] };
const rowY = (d: number) => Y0 + (d % 5) * PITCH;
const rowX = (d: number) => XS[d < 5 ? 0 : 1];
const chipX = (d: number, j: number) => rowX(d) + 210 + j * 85;

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  // when each chip (row d, slot j) appears
  const times: Record<number, number[]> = {
    2: [w(1, 0.14), w(1, 0.21), w(1, 0.28), w(1, 0.34)],
    3: [w(1, 0.53), w(1, 0.6), w(1, 0.68), w(1, 0.76)],
    8: [w(2, 0.3), w(2, 0.46), w(2, 0.62), w(2, 0.78)],
    4: [w(3, 0.15), w(3, 0.25)],
    9: [w(3, 0.33), w(3, 0.43)],
    0: [w(3, 0.62)],
    1: [w(3, 0.66)],
    5: [w(3, 0.7)],
    6: [w(3, 0.74)],
    7: [w(3, 0.0), w(3, 0.02), w(3, 0.04), w(3, 0.06)],
  };
  const lenTag = (d: number) => CYC[d].length;
  const ext = (d: number, j: number) => w(4, 0.55 + 0.04 * ((d * 3 + j) % 9));
  const l7 = w(6, 0.0);
  const loopO = (d: number) => F(f, (times[d]?.[CYC[d].length - 1] ?? 0) + 6, 10) * (1 - F(f, w(4, 0.55), 10));
  return (
    <>
      <Stage>
        {Array.from({ length: 10 }, (_, d) => {
          const y = rowY(d);
          const x0 = rowX(d);
          const cyc = CYC[d];
          const baseO = F(f, w(0, 0.3 + d * 0.06), 8);
          const pulseRow7 = d === 7 ? pulse(f, w(3, 0.92), w(3, 0.92) + 14) : 0;
          return (
            <g key={d}>
              {pulseRow7 > 0.01 && <rect x={x0 - 20} y={y - 52} width={560} height={104} rx={26} fill={`rgba(12,194,129,${0.18 * pulseRow7})`} stroke={GRN} strokeWidth={5} opacity={pulseRow7} />}
              <g opacity={baseO}>
                <circle cx={x0 + 40} cy={y} r={40} fill={VIO} />
                <text x={x0 + 40} y={y} fontSize={56} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">
                  {d}
                </text>
                <g stroke="#b8bfcc" strokeWidth={5} strokeLinecap="round" fill="none">
                  <line x1={x0 + 98} y1={y} x2={x0 + 150} y2={y} />
                  <path d={`M ${x0 + 138} ${y - 12} L ${x0 + 152} ${y} L ${x0 + 138} ${y + 12}`} />
                </g>
              </g>
              {[0, 1, 2, 3].map((j) => {
                const real = j < cyc.length;
                const t = real ? times[d]?.[j] ?? 99999 : ext(d, j);
                const o = F(f, t, 8);
                const sc = real ? Math.min(1.15, pop(f, t)) : 1;
                if (o <= 0.01) return null;
                const digit = cyc[j % cyc.length];
                return (
                  <g key={j} opacity={real ? o : 0.38 * o} transform={`translate(${chipX(d, j)} ${y}) scale(${sc})`}>
                    <circle r={35} fill={real ? GRN : '#fff'} stroke={GRN} strokeWidth={4} />
                    <text fontSize={48} fontWeight={900} fill={real ? '#fff' : GRN} textAnchor="middle" dominantBaseline="central">
                      {digit}
                    </text>
                  </g>
                );
              })}
              {/* loop-back arrow */}
              {loopO(d) > 0.01 && (() => {
                const a = chipX(d, cyc.length - 1);
                const b = chipX(d, 0);
                return (
                  <g opacity={loopO(d)} stroke={GRN} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {cyc.length > 1 ? (
                      <>
                        <path d={`M ${a} ${y + 40} Q ${(a + b) / 2} ${y + 92} ${b} ${y + 40}`} />
                        <path d={`M ${b + 14} ${y + 62} L ${b} ${y + 40} L ${b + 4} ${y + 66}`} />
                      </>
                    ) : (
                      <>
                        <path d={`M ${a + 22} ${y + 38} C ${a + 50} ${y + 90} ${a - 50} ${y + 90} ${a - 22} ${y + 38}`} />
                        <path d={`M ${a - 12} ${y + 56} L ${a - 22} ${y + 38} L ${a - 32} ${y + 54}`} />
                      </>
                    )}
                  </g>
                );
              })()}
            </g>
          );
        })}
        {/* L6: column frames round the 4th chip of every row */}
        {[0, 1].map((c) => (
          <rect key={c} x={chipX(c * 5, 3) - 48} y={Y0 - 56} width={96} height={4 * PITCH + 112} rx={30} fill="rgba(12,194,129,0.07)" stroke={GRN} strokeWidth={6} opacity={F(f, w(5, 0.15), 10) * (1 - F(f, l7, 8))} />
        ))}
      </Stage>
      {/* length tags */}
      {Array.from({ length: 10 }, (_, d) => (
        <Tag key={d} x={rowX(d) + 560} y={rowY(d) - 30} start={w(4, 0.08 + 0.015 * d)} color={BLU} size={40}>
          {lenTag(d)} long
        </Tag>
      ))}
      <Chip x={960} y={760} start={w(5, 0.2)} out={l7} color={BLU} size={52}>
        ÷ 4 works for every base
      </Chip>
      <Say x={960} y={725} w={1700} align="center" start={l7 + 4} size={58} weight={900}>
        Only the <span style={{ color: GRN }}>units digit</span> matters when you multiply.
      </Say>
    </>
  );
};
void [Eq, tE, tR];
