import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BASE, BH, BW, Blk, COLN, COLX, ROWC, Tile, Tower30, mix, rowY, stripXY } from './blocks';
import { AMB, BLU, Chime, Eq, GRN, PINK, RED, Say, TEAL, Tag, TokRow, VIO, cl, fl, pulse, t2, t5, tG, win, type Tok } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// =====================================================================================
const DIG = '15511210043330985984000000';
/** "25! =" then its 26 digits; the last six turn green with a bracket and "6 zeros". */
export const DigitRow: React.FC<{ x: number; y: number; size: number; zero: number; label?: boolean; labelSize?: number }> = ({ x, y, size, zero, label = true, labelSize }) => {
  const cell = size * 0.68;
  const pre = size * 3.5;
  const g = (i: number) => (i >= 20 ? zero : 0);
  const bx0 = x + pre + 20 * cell + 4;
  const bx1 = x + pre + 26 * cell - 4;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1 }}>
        <div style={{ width: pre, textAlign: 'left' }}>25! =</div>
        {DIG.split('').map((d, i) => (
          <div key={i} style={{ width: cell, textAlign: 'center', color: g(i) > 0 ? GRN : C.ink }}>
            {d}
          </div>
        ))}
      </div>
      {zero > 0 && (
        <>
          <Stage>
            <path d={`M ${bx0} ${y + size * 1.15} V ${y + size * 1.3} H ${bx1} V ${y + size * 1.15}`} fill="none" stroke={GRN} strokeWidth={Math.max(4, size / 14)} strokeLinecap="round" strokeLinejoin="round" opacity={zero} />
          </Stage>
          {label && (
            <div style={{ position: 'absolute', left: bx0, width: bx1 - bx0, top: y + size * 1.4, textAlign: 'center', fontSize: labelSize ?? size * 0.8, fontWeight: 900, color: GRN, opacity: zero, whiteSpace: 'nowrap' }}>6 zeros</div>
          )}
        </>
      )}
    </>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = at(scene, 0, 0.93);
  const zero = F(f, six, 10);
  const strike = F(f, six, 8);
  return (
    <>
      <DigitRow x={135} y={400} size={76} zero={zero} />
      <Tag x={470} y={540} start={at(scene, 0, 0.3)} color={C.ink} size={64}>10</Tag>
      <Tag x={650} y={540} start={at(scene, 0, 0.4)} color={C.ink} size={64}>20</Tag>
      <div style={{ opacity: 1 - 0.6 * strike }}>
        <Tag x={870} y={540} start={at(scene, 0, 0.55)} color={RED} size={64}>2 zeros?</Tag>
        {strike > 0 && <div style={{ position: 'absolute', left: 860, top: 580, height: 9, width: 330 * strike, background: RED, borderRadius: 5 }} />}
      </div>
      <Say x={960} y={130} w={1700} align="center" size={100} weight={900} start={at(scene, 1, 0.02)}>
        Divisors &amp; Trailing Zeros
      </Say>
    </>
  );
};

// =====================================================================================
const CX = 220; // divisor grid
const CY = 290;
const CW = 170;
const CH = 100;
const GRID = [[1, 5, 25], [2, 10, 50], [4, 20, 100], [8, 40, 200]];

export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const gridO = 1 - 0.85 * F(f, l3, 14);
  const rowsO = 1 - F(f, l3, 10);
  const hdr = at(scene, 1, 0.12);
  const fill = at(scene, 1, 0.55);
  const tok = (v: number, i: number) => ({ show: F(f, at(scene, 3, 0.28 + i * 0.07), 10), v });
  const toks: { t: string; c: string }[] = [
    { t: '2', c: BLU },
    { t: '2', c: BLU },
    { t: '2', c: BLU },
    { t: '5', c: TEAL },
    { t: '5', c: TEAL },
  ];
  const TX = 1010;
  const tcx = (i: number) => TX + 52 + i * 150;
  const pairs = F(f, at(scene, 3, 0.74), 12);
  const lone = F(f, at(scene, 3, 0.88), 10);
  const arc = (a: number, b: number, d: number) => `M ${tcx(a)} 362 V ${362 + d} H ${tcx(b)} V 362`;
  const w200 = F(f, at(scene, 3, 0.92), 10);
  return (
    <>
      <Eq x={1000} y={240} start={at(scene, 0, 0.45)} out={l3} tex={`200 = ${t2('2^3')} \\times ${t5('5^2')}`} size={80} />
      <div style={{ opacity: gridO }}>
        <div style={{ position: 'absolute', left: 60, top: 135, fontSize: 44, fontWeight: 900, color: BLU, opacity: F(f, hdr, 10) }}>twos</div>
        <div style={{ position: 'absolute', left: CX + 10, top: 135, fontSize: 44, fontWeight: 900, color: TEAL, opacity: F(f, hdr + 14, 10) }}>fives</div>
        {[1, 2, 4, 8].map((v, r) => (
          <div key={r} style={{ position: 'absolute', left: 90, width: 100, top: CY + r * CH + 30, textAlign: 'center', fontSize: 56, fontWeight: 900, color: BLU, opacity: F(f, hdr + r * 4, 10) }}>
            {v}
          </div>
        ))}
        {[1, 5, 25].map((v, c) => (
          <div key={c} style={{ position: 'absolute', left: CX + c * CW, width: CW, top: CY - 78, textAlign: 'center', fontSize: 56, fontWeight: 900, color: TEAL, opacity: F(f, hdr + 14 + c * 4, 10) }}>
            {v}
          </div>
        ))}
        <Stage>
          {GRID.flatMap((row, r) =>
            row.map((v, c) => {
              const o = F(f, fill + (r * 3 + c) * 4, 8);
              return (
                <g key={`${r}${c}`} opacity={o}>
                  <rect x={CX + c * CW + 4} y={CY + r * CH + 4} width={CW - 8} height={CH - 8} rx={16} fill="#fff" stroke={C.line} strokeWidth={3} />
                  <text x={CX + c * CW + CW / 2} y={CY + r * CH + CH / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={C.ink} textAnchor="middle" dominantBaseline="central">
                    {v}
                  </text>
                </g>
              );
            }),
          )}
        </Stage>
        <Eq x={CX} y={705} start={at(scene, 1, 0.72)} tex={`${t2('4')} \\times ${t5('3')} = {\\color{${f >= at(scene, 1, 0.88) ? '#0cc281' : 'transparent'}}12}`} size={68} />
      </div>
      <Eq x={900} y={470} start={at(scene, 2, 0.35)} out={l3} tex="n = p^a q^b \Rightarrow (a + 1)(b + 1)" size={64} bg />
      {/* L3: 200 = 2 x 2 x 2 x 5 x 5, two pairs make tens */}
      <Stage>
        {toks.map((tk, i) => {
          const s = tok(0, i).show;
          const grey = tk.c === BLU && i === 0 ? lone : 0;
          const col = grey > 0 ? mix(BLU, '#b6bcc8', grey) : tk.c;
          return (
            <g key={i} opacity={s * (1 - 0.0)}>
              <rect x={tcx(i) - 52} y={256} width={104} height={104} rx={22} fill={grey > 0 ? '#eef0f5' : tk.c === BLU ? 'rgba(60,131,246,0.16)' : 'rgba(14,165,164,0.18)'} stroke={col} strokeWidth={6} />
              <text x={tcx(i)} y={310} fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={col} textAnchor="middle" dominantBaseline="central">
                {tk.t}
              </text>
              {i < 4 && (
                <text x={tcx(i) + 75} y={310} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.muted} textAnchor="middle" dominantBaseline="central">
                  ×
                </text>
              )}
            </g>
          );
        })}
        <g opacity={pairs} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={arc(2, 3, 42)} />
          <path d={arc(1, 4, 135)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: tcx(2) + 75 - 160, width: 320, top: 418, textAlign: 'center', opacity: pairs }}>
        <Tex tex={`2 \\times 5 = ${tG('10')}`} size={52} />
      </div>
      <div style={{ position: 'absolute', left: tcx(2) + 75 - 160, width: 320, top: 525, textAlign: 'center', opacity: pairs }}>
        <Tex tex={`2 \\times 5 = ${tG('10')}`} size={52} />
      </div>
      <Eq x={TX} y={640} start={at(scene, 3, 0.92)} tex={`200 = 2 \\times 10 \\times 10`} size={64} />
      <div style={{ position: 'absolute', left: TX, top: 740, fontSize: 110, fontWeight: 900, lineHeight: 1, opacity: w200, color: C.ink }}>
        2<span style={{ color: GRN }}>00</span>
      </div>
    </>
  );
};

// =====================================================================================
export const FormulaCard: React.FC<{ x: number; y: number; size: number; shows?: number[]; hl?: number[]; bg?: boolean; w?: number }> = ({ x, y, size, shows = [1, 1, 1, 1, 1, 1, 1], hl = [], bg = true, w = 1620 }) => {
  const toks: Tok[] = [
    { tex: '\\#\\text{zeros of } n! =', show: shows[0], color: C.ink },
    { tex: fl('n', 5), color: TEAL, show: shows[1], hl: hl[1] },
    { tex: '+', show: shows[2] },
    { tex: fl('n', 25), color: AMB, show: shows[3], hl: hl[3] },
    { tex: '+', show: shows[4] },
    { tex: fl('n', 125), color: PINK, show: shows[5], hl: hl[5] },
    { tex: '+ \\cdots', show: shows[6] },
  ];
  return (
    <>
      {bg && <div style={{ position: 'absolute', left: x - 30, top: y - 14, width: w, height: size * 2.0, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: shows[0] }} />}
      <TokRow x={x} y={y} toks={toks} size={size} />
    </>
  );
};

const Strip10: React.FC<{ o: number; f: number; scene: Parameters<SceneComponent>[0]['scene'] }> = ({ o, f, scene }) => {
  const X0 = 140;
  const Y = 340;
  const ev = (n: number) => F(f, at(scene, 2, 0.14 + (n / 2) * 0.07), 8);
  const fv = (n: number) => F(f, at(scene, 2, 0.58 + (n / 5 - 1) * 0.09), 8);
  return (
    <Stage>
      <g opacity={o}>
        {Array.from({ length: 10 }, (_, i) => (
          <Tile key={i} x={X0 + 110 * i} y={Y} n={i + 1} />
        ))}
        {[2, 4, 6, 8, 10].map((n) => {
          const p = ev(n);
          return p <= 0 ? null : (
            <g key={n} transform={`translate(${X0 + 110 * (n - 1) + 50} ${Y - 38}) scale(${p})`}>
              <circle r={34} fill={BLU} />
              <text fontFamily={NUNITO} fontWeight={900} fontSize={44} fill="#fff" textAnchor="middle" dominantBaseline="central">2</text>
            </g>
          );
        })}
        {[5, 10].map((n) => {
          const p = fv(n);
          return p <= 0 ? null : (
            <g key={n} transform={`translate(${X0 + 110 * (n - 1) + 50} ${Y + 118}) scale(${p})`}>
              <circle r={34} fill={TEAL} />
              <text fontFamily={NUNITO} fontWeight={900} fontSize={44} fill="#fff" textAnchor="middle" dominantBaseline="central">5</text>
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const r1 = 1 - F(f, l2, 10);
  const stripO = F(f, l2 + 4, 10) * (1 - F(f, l3, 10));
  const hlA = [0, 0, 0, 0, 0, 0, 0];
  const fl5 = pulse(f, at(scene, 5, 0.05), at(scene, 5, 0.5));
  hlA[1] = fl5;
  hlA[3] = fl5;
  hlA[5] = fl5;
  const shows = [F(f, at(scene, 3, 0.6), 10), ...[0.15, 0.27, 0.4, 0.52, 0.65, 0.9].map((t) => F(f, at(scene, 4, t), 10))];
  const pill = F(f, at(scene, 3, 0.12)) * (1 - F(f, at(scene, 3, 0.58), 8));
  const z10 = F(f, at(scene, 0, 0.42), 10);
  const z200 = F(f, at(scene, 0, 0.5), 10);
  return (
    <>
      {/* L1: each ten makes a zero */}
      <div style={{ opacity: r1 }}>
        <div style={{ position: 'absolute', left: 340, top: 250, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', opacity: F(f, 6, 10) }}>
          <Tex tex={`${t2('2')} \\times 10 \\times 10 =`} size={120} />
          <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1, opacity: z200, color: C.ink }}>
            2<span style={{ color: GRN }}>00</span>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 340, top: 440, opacity: z10 }}>
          <Tex tex={`\\text{each } 10 \\text{ brings a } ${tG('0')}`} size={64} />
        </div>
        <Tag x={340} y={600} start={at(scene, 1, 0.3)} color={VIO} size={52}>AMC 10: again and again</Tag>
      </div>
      <Strip10 o={stripO} f={f} scene={scene} />
      <Eq x={1320} y={300} start={at(scene, 2, 0.45)} out={l3} tex={`\\text{even: } ${t2('5')}`} size={60} />
      <Eq x={1320} y={410} start={at(scene, 2, 0.78)} out={l3} tex={`\\text{has a 5: } ${t5('2')}`} size={60} />
      <Tag x={380} y={620} start={at(scene, 2, 0.82)} out={l3} color={TEAL} size={56}>5s run out first</Tag>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', justifyContent: 'center', opacity: pill, whiteSpace: 'nowrap' }}>
        <Tex tex="\#\text{zeros} = \#\text{5s}" size={120} />
      </div>
      {/* L4-L6 */}
      <FormulaCard x={130} y={250} size={68} shows={shows} hl={hlA} w={1700} />
      <Tag x={150} y={470} start={at(scene, 5, 0.1)} color={VIO} size={56}>round DOWN</Tag>
      <Tag x={640} y={470} start={at(scene, 5, 0.55)} color={C.ink} size={52}>
        stop when <Tex tex="5^k > n" size={52} />
      </Tag>
      <div style={{ position: 'absolute', left: 120, top: 610, width: 1520, height: 190, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 6, 0.1), 10) }} />
      <Eq x={150} y={640} start={at(scene, 6, 0.1)} tex="p\text{'s in } n! = \left\lfloor \dfrac{n}{p} \right\rfloor + \left\lfloor \dfrac{n}{p^2} \right\rfloor + \cdots" size={64} />
    </>
  );
};

// =====================================================================================
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = pulse(f, at(scene, 1, 0.45), at(scene, 1, 0.7));
  const six = at(scene, 1, 0.4);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1, height: 1 }} />
      <DigitRow x={150} y={130} size={50} zero={1} label={false} />
      {z > 0 && (
        <div style={{ position: 'absolute', left: 150 + 50 * 3.5 + 20 * 34 - 6, top: 124, width: 6 * 34 + 12, height: 70, borderRadius: 16, boxShadow: `0 0 0 6px rgba(12,194,129,${z})` }} />
      )}
      <Eq x={250} y={230} start={at(scene, 0, 0.3)} tex={`${fl(25, 5, '#0ea5a4')} = ${t5('5')}`} size={76} />
      <Eq x={900} y={230} start={at(scene, 0, 0.62)} tex={`${fl(25, 25, '#f59f0a')} = ${cl('#f59f0a', '1')}`} size={76} />
      <Tag x={1330} y={300} start={at(scene, 0, 0.8)} color={C.ink} size={44}>
        <Tex tex="125 > 25 \to \text{stop}" size={44} />
      </Tag>
      <Eq x={250} y={500} start={at(scene, 1, 0.1)} tex={`${t5('5')} + ${cl('#f59f0a', '1')} = {\\color{${f >= six ? '#0cc281' : 'transparent'}}6}`} size={84} />
      <Tag x={250} y={700} start={at(scene, 1, 0.62)} color={RED} size={48}>
        counting tens only: 10, 20 &rarr; 2 ?
      </Tag>
    </>
  );
};

// =====================================================================================
const STRIP_N = Array.from({ length: 30 }, (_, i) => i + 1);
const MULT = [5, 10, 15, 20, 25, 30];
const SLOT_Y = 778;

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sf = at(scene, 1, 0); // L2
  const grey = F(f, at(scene, 1, 0.1), 10);
  const glowT = (m: number) => at(scene, 1, 0.42 + m * 0.095);
  const dropT = (m: number) => at(scene, 1, 0.97) + m * 3;
  const l3 = at(scene, 2, 0);
  const b1 = MULT.map((_, m) => at(scene, 2, 0.08) + m * 6);
  const b2 = at(scene, 3, 0.62);
  const stripOut = 1 - F(f, l3, 10);
  const cardO = F(f, l3 + 10, 12) * (1 - F(f, at(scene, 7, 0), 10));
  const l8 = at(scene, 7, 0);
  const l9 = at(scene, 8, 0);
  // L6 sweep
  const sw0 = at(scene, 5, 0.1);
  const sweep = (i: number) => F(f, sw0 + i * 12, 8);
  const sw2 = F(f, sw0 + 6 * 12 + 8, 8);
  const hl = [pulse(f, at(scene, 6, 0.55), at(scene, 6, 0.7)), pulse(f, at(scene, 6, 0.7), at(scene, 6, 0.85)), pulse(f, at(scene, 6, 0.85), at(scene, 6, 1.0))];
  const ghost = win(f, at(scene, 6, 0.0), l8);
  // L8: evens, twos, pairs
  const s2O = F(f, l8, 10) * (1 - F(f, l9, 10));
  const evT = (k: number) => at(scene, 7, 0.1 + k * 0.016);
  const pairT = (k: number) => at(scene, 7, 0.7 + k * 0.03);
  const l8Out = 1 - F(f, l8, 8);
  const l9Out = 1 - F(f, l9, 10);
  const gl = (i: number) => (l9 > 0 ? F(f, l9 + 10, 10) : 0) * (i === 0 || i === 2 ? 1 : 0);
  return (
    <>
      <Stage>
        {/* strip tiles */}
        {STRIP_N.map((n) => {
          const [x, y] = stripXY(n);
          const mi = MULT.indexOf(n);
          const appear = F(f, 6 + n * 2, 8);
          if (mi < 0) return <Tile key={n} x={x} y={y} n={n} o={appear * stripOut * (1 - 0.0)} bg={mix('#ffffff', '#eceef3', grey)} color={mix(C.ink, '#b5bac6', grey)} />;
          const g = F(f, glowT(mi), 8);
          const fly = F(f, dropT(mi), 26);
          const tx = COLX[mi] - 50;
          const px = x + (tx - x) * fly;
          const py = y + (SLOT_Y - y) * fly;
          return <Tile key={n} x={px} y={py} n={n} o={appear} h={80 - 18 * fly} fs={50 - 0 * fly} bg={mix('#ffffff', '#c9ecec', g)} stroke={mix(C.line, TEAL, g)} color={mix(C.ink, '#0b7f7e', g)} />;
        })}
        <Tower30 b1={b1} b2={b2} rowGlow={hl as [number, number, number]} glow={[0, 0, 0, 0, 0, 0].map((_, i) => gl(i))} baseO={F(f, l3, 10)} />
        {/* column highlights in L9 */}
        {[0, 2].map((i) => (
          <rect key={i} x={COLX[i] - 100} y={470} width={200} height={400} rx={26} fill="rgba(14,165,164,0.12)" stroke={TEAL} strokeWidth={4} opacity={gl(i)} />
        ))}
        {/* 25 = 5 x 5, L4 */}
        <g opacity={F(f, at(scene, 3, 0.3), 10) * l8Out}>
          <text x={COLX[4]} y={470} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={AMB} textAnchor="middle" dominantBaseline="central">
            5 × 5
          </text>
        </g>
        {/* sweep badges */}
        {MULT.map((_, m) => {
          const p = sweep(m);
          return p <= 0 ? null : (
            <g key={m} transform={`translate(${COLX[m] - 75} ${rowY(0)}) scale(${p})`} opacity={l8Out}>
              <circle r={27} fill={GRN} />
              <text fontFamily={NUNITO} fontWeight={900} fontSize={38} fill="#fff" textAnchor="middle" dominantBaseline="central">{m + 1}</text>
            </g>
          );
        })}
        {sw2 > 0 && (
          <g transform={`translate(${COLX[4] - 75} ${rowY(1)}) scale(${sw2})`} opacity={l8Out}>
            <circle r={27} fill={GRN} />
            <text fontFamily={NUNITO} fontWeight={900} fontSize={38} fill="#fff" textAnchor="middle" dominantBaseline="central">7</text>
          </g>
        )}
        {/* ghost 125 (L7) */}
        {ghost > 0 && (
          <g opacity={ghost}>
            <rect x={1450} y={190} width={430} height={290} rx={26} fill="#fff" stroke={C.line} strokeWidth={4} />
            <foreignObject x={1455} y={192} width={420} height={70}>
              <div style={{ textAlign: 'center' }}>
                <Tex tex="125 = 5 \times 5 \times 5" size={48} />
              </div>
            </foreignObject>
            {[0, 1, 2].map((r) => (
              <Blk key={r} x={1575} y={410 - r * 64} w={190} h={56} fs={38} color={ROWC[r]} o={F(f, at(scene, 6, 0.1 + r * 0.1), 8)} />
            ))}
          </g>
        )}
        {/* second strip for L8 */}
        {s2O > 0 &&
          STRIP_N.map((n) => {
            const [x, y] = stripXY(n);
            const k = F(f, evT(n / 2), 8);
            const even = n % 2 === 0;
            return <Tile key={`s${n}`} x={x} y={y} n={n} o={s2O} bg={even ? mix('#ffffff', '#cfe0fd', k) : '#fff'} stroke={even ? mix(C.line, BLU, k) : C.line} color={even ? mix(C.ink, BLU, k) : C.ink} />;
          })}
        {/* pair chips */}
        {Array.from({ length: 7 }, (_, k) => {
          const p = F(f, pairT(k), 8);
          return p <= 0 ? null : (
            <g key={k} opacity={p * s2O} transform={`translate(${160 + k * 168} ${500 + (1 - p) * 20})`}>
              <rect width={148} height={76} rx={38} fill="#fff" stroke={C.line} strokeWidth={3} />
              <path d="M 74 0 H 110 A 38 38 0 0 1 110 76 H 74 Z" fill={TEAL} />
              <path d="M 74 0 H 38 A 38 38 0 0 0 38 76 H 74 Z" fill={BLU} />
              <text x={42} y={40} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff" textAnchor="middle" dominantBaseline="central">2</text>
              <text x={108} y={40} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff" textAnchor="middle" dominantBaseline="central">5</text>
            </g>
          );
        })}
      </Stage>
      {/* counters on the right */}
      <Eq x={1590} y={690} start={at(scene, 2, 0.45)} out={l8} tex={`\\dfrac{30}{5} = ${F(f, at(scene, 2, 0.72), 6) > 0.5 ? t5('6') : '\\,'}`} size={52} color={TEAL} />
      <Eq x={1590} y={525} start={at(scene, 4, 0.45)} out={l8} tex={`\\dfrac{30}{25} \\to ${F(f, at(scene, 4, 0.85), 6) > 0.5 ? tA1('1') : '\\,'}`} size={52} color={AMB} />
      {/* L6 readout */}
      <Eq x={640} y={340} start={at(scene, 5, 0.42)} out={l8} tex={`${t5('6')} + ${cl('#f59f0a', '1')} = {\\color{${f >= at(scene, 5, 0.8) ? '#0cc281' : 'transparent'}}7}`} size={100} />
      <Chime at={at(scene, 5, 0.97)} />
      {/* formula card, small */}
      <div style={{ opacity: cardO }}>
        <FormulaCard x={160} y={160} size={46} w={1180} bg />
      </div>
      {/* L8 text */}
      <Eq x={150} y={375} start={at(scene, 7, 0.45)} out={l9} tex={`${t2('15')} \\text{ evens} \\to \\ge ${t2('15')} \\text{ twos} > 7`} size={64} />
      <div style={{ position: 'absolute', left: 1350, top: 490, fontSize: 100, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: F(f, at(scene, 7, 0.9), 8) * l9Out, transform: `scale(${0.7 + 0.3 * pop(f, at(scene, 7, 0.9))})`, transformOrigin: 'left center' }}>7 zeros</div>
      {/* L9 */}
      <Say x={180} y={190} w={700} size={60} weight={900} color={RED} start={l9 + 20}>
        tens: 10, 20, 30 &rarr; 3 &#10007;
      </Say>
      <Say x={980} y={190} w={820} size={60} weight={900} color={TEAL} start={at(scene, 8, 0.42)}>
        fives in 5 and 15 too
      </Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', justifyContent: 'center', opacity: F(f, at(scene, 8, 0.74), 10) }}>
        <div style={{ background: C.card, border: `6px solid ${TEAL}`, borderRadius: 40, padding: '14px 52px', fontSize: 70, fontWeight: 900, boxShadow: '0 10px 30px rgba(14,165,164,0.18)' }}>Count every 5, row by row.</div>
      </div>
    </>
  );
};
const tA1 = (s: string) => cl('#f59f0a', s);

void [VIO, BASE, BW, F, COLN];
