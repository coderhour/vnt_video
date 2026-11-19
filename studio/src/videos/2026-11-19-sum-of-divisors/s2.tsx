import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ALL9, AMB, BLU, CW, CH, cellC, Chime, F, FormulaSmall, GRN, GridG, GV, GX, GY, NEVER, Pl, Row, SLATE, Tile, VIO, lerp, tA, tB, tG, tV, Card, colHdrC, rowHdrC } from './parts';

/** A tile that flies from `from` to `to`, changes its text mid-flight and settles as a plain header. */
const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; color: string; before: string; after: string; outline?: string }> = ({ from, to, start, dur = 20, color, before, after, outline }) => {
  const f = useCurrentFrame();
  const k = ease(f, start, dur);
  const x = lerp(from[0], to[0], k);
  const y = lerp(from[1], to[1], k);
  const settle = ease(f, start + dur - 4, 8);
  return (
    <div style={{ position: 'absolute', left: x - 45, top: y - 40, width: 90, height: 80, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${outline ?? color}`, borderColor: `${outline ?? color}${Math.round((1 - settle) * 255).toString(16).padStart(2, '0')}`, background: settle < 1 ? `rgba(255,255,255,${1 - settle})` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: lerp(52, 56, settle), fontWeight: 900, color }}>
      {k < 0.5 ? before : after}
    </div>
  );
};

const BoxRow: React.FC<{ y: number; start: number; out: number; color: string; label: string; tiles: number[] }> = ({ y, start, out, color, label, tiles }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1230, top: y - 62, width: 650, height: 124, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${color}`, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 0, height: 112, display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 800, color }}>{label}</div>
    </div>
  );
};

/** Fixed-pitch token row: ( 1 + 2 + 4 ) ( 1 + 3 + 9 ), so the proof can point at single digits. */
const BR_TOK = [
  ['(', C.ink], ['1', AMB], ['+', C.ink], ['2', BLU], ['+', C.ink], ['4', BLU], [')', C.ink],
  ['(', C.ink], ['1', AMB], ['+', C.ink], ['3', VIO], ['+', C.ink], ['9', VIO], [')', C.ink],
] as const;
const BR_X = 1190;
const BR_P = 48;
const brC = (k: number): [number, number] => [BR_X + BR_P * k + BR_P / 2, 620];

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const order = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]];
  const wordT = [0.4, 0.46, 0.52, 0.6, 0.66, 0.74, 0.82, 0.88, 0.95];
  const vals = ALL9(NEVER);
  order.forEach(([i, j], n) => (vals[i][j] = t(4, wordT[n])));
  const rings = ALL9(NEVER);
  order.forEach(([i, j], n) => (rings[i][j] = t(5, 0.25) + n * 4));
  const lines = ease(f, t(3, 0.8), 20);
  const arrowsR = ease(f, t(3, 0.4), 10);
  const arrowsC = ease(f, t(3, 0.9), 10);
  // L7/L8 tints
  const row0 = F(f, t(6, 0.05), 10);
  const row1 = F(f, t(7, 0.45), 10);
  const row2 = F(f, t(7, 0.9), 10);
  const pairs: [number, number, number, number, number][] = [
    [3, 12, 1, 2, t(10, 0.05)],
    [5, 10, 2, 1, t(10, 0.3)],
    [1, 8, 0, 0, t(10, 0.52)],
  ];
  const all9 = F(f, t(10, 0.72), 10) * (1 - F(f, t(10, 0.72) + 34, 14));
  const tagO = 1 - 0.7 * (F(f, t(10, 0), 8) * (1 - F(f, t(10, 0.72) + 30, 12)));
  const pairTint = (i: number, j: number) => {
    let m = 0;
    for (const p of pairs) if (p[2] === i && p[3] === j) m = Math.max(m, ease(f, p[4] + 14, 6) * (1 - ease(f, p[4] + 44, 12)));
    return Math.max(m, all9 * 0.7) + Math.max(row0 * 0 , 0);
  };
  const tintAll = (i: number, j: number) => {
    const base = i === 0 ? 0 : i === 1 ? row1 * 0.6 : row2 * 0.6;
    return Math.max(base, pairTint(i, j));
  };
  // ghosts
  const g1 = ease(f, t(7, 0.05), 30);
  const g1o = 1 - ease(f, t(7, 0.05) + 36, 10);
  const g2 = ease(f, t(7, 0.58), 30);
  const g2o = 1 - ease(f, t(7, 0.58) + 36, 10);
  const plusO = F(f, t(6, 0.3), 10) * (1 - F(f, t(7, 0), 10));
  const fly9 = ease(f, t(8, 0.05), 24);
  const row9 = F(f, t(8, 0.2), 10);
  const glow = ease(f, t(9, 0.85), 6) * (1 - ease(f, t(9, 0.85) + 24, 14));
  const topOne = f >= t(7, 0.95);
  return (
    <>
      <FormulaSmall o={F(f, 0, 10)} glow={glow} />
      <Chime at={t(8, 0.97)} />
      {/* L1: 36 */}
      <div style={{ position: 'absolute', left: 300, width: 600, top: 340, textAlign: 'center', fontSize: 190, fontWeight: 900, opacity: F(f, t(0, 0.5), 12) * (1 - F(f, t(3, 0), 14)) }}>36</div>
      <Pl cx={600} y={600} start={t(0, 0.12)} out={t(3, 0)} size={48} color={VIO}>lay out every divisor</Pl>
      <Row x={1240} y={290} tex={`36 = ${tB('2^2')} \\times ${tV('3^2')}`} start={t(1, 0.4)} size={64} />
      {/* L3: choice boxes */}
      <BoxRow y={450} start={t(2, 0.12)} out={t(3, 0.55)} color={BLU} label="how many 2s?" tiles={[0, 1, 2]} />
      <BoxRow y={590} start={t(2, 0.6)} out={t(3, 0.55)} color={VIO} label="how many 3s?" tiles={[0, 1, 2]} />
      {[0, 1, 2].map((i) => (
        <Tile key={`a${i}`} x={1620 + 90 * i} y={450} w={86} h={78} size={50} text={String(i)} start={t(2, 0.45 + 0.07 * i)} out={t(3, 0.1 + 0.07 * i)} color={BLU} outline={i === 0 ? AMB : BLU} />
      ))}
      {[0, 1, 2].map((i) => (
        <Tile key={`b${i}`} x={1620 + 90 * i} y={590} w={86} h={78} size={50} text={String(i)} start={t(2, 0.86 + 0.045 * i)} out={t(3, 0.5 + 0.07 * i)} color={VIO} outline={i === 0 ? AMB : VIO} />
      ))}
      {/* L4: flyers */}
      {[0, 1, 2].map((i) => f >= t(3, 0.1 + 0.07 * i) - 1 && (
        <Fly key={`fa${i}`} from={[1620 + 90 * i, 450]} to={[275, rowHdrC(i)[1]]} start={t(3, 0.1 + 0.07 * i)} color={BLU} before={String(i)} after={String(ROW_V[i])} outline={i === 0 ? AMB : BLU} />
      ))}
      {[0, 1, 2].map((i) => f >= t(3, 0.5 + 0.07 * i) - 1 && (
        <Fly key={`fb${i}`} from={[1620 + 90 * i, 590]} to={[colHdrC(i)[0], 255]} start={t(3, 0.5 + 0.07 * i)} color={VIO} before={String(i)} after={String(COL_V[i])} outline={i === 0 ? AMB : VIO} />
      ))}
      <Stage>
        <GridG lines={lines} rowHdr={0} colHdr={0} arrows={0} vals={vals} rings={rings} ringsOut={t(6, 0)} tint={tintAll} vtint={(i) => (i === 0 ? row0 : 0)} />
        {/* x2 / x3 arrows */}
        {[0, 1].map((i) => (
          <text key={`ra${i}`} x={118} y={GY + CH * (i + 1)} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={BLU} opacity={arrowsR}>×2</text>
        ))}
        {[0, 1].map((j) => (
          <text key={`ca${j}`} x={GX + CW * (j + 1)} y={192} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={VIO} opacity={arrowsC}>×3</text>
        ))}
        {/* ghosts */}
        {[0, 1, 2].map((j) => (
          <g key={`g${j}`}>
            {g1o > 0 && g1 > 0 && (
              <text x={cellC(0, j)[0]} y={cellC(0, j)[1] + 120 * g1} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={VIO} opacity={0.5 * g1o * (g1 > 0 ? 1 : 0)}>{GV[0][j]}</text>
            )}
            {g2o > 0 && g2 > 0 && (
              <text x={cellC(0, j)[0]} y={cellC(0, j)[1] + 240 * g2} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={VIO} opacity={0.5 * g2o}>{GV[0][j]}</text>
            )}
          </g>
        ))}
        {g1 > 0 && g1o > 0 && (
          <text x={GX + 18} y={cellC(0, 0)[1] + 120 * g1 - 34} fontSize={40} fontWeight={900} fill={BLU} opacity={g1o}>×2</text>
        )}
        {g2 > 0 && g2o > 0 && (
          <text x={GX + 18} y={cellC(0, 0)[1] + 240 * g2 - 34} fontSize={40} fontWeight={900} fill={BLU} opacity={g2o}>×4</text>
        )}
        {/* L11: pair lines */}
        {pairs.map((p, n) => {
          const a = ease(f, p[4], 8) * (1 - ease(f, p[4] + 44, 12));
          if (a <= 0) return null;
          const [cx, cy] = cellC(p[2], p[3]);
          return (
            <g key={n} opacity={a}>
              {p[2] === 2 ? (
                <>
                  <path d={`M ${brC(p[0])[0]} ${brC(p[0])[1] + 38} C ${brC(p[0])[0]} 790, ${cx} 790, ${cx} ${cy + 62}`} fill="none" stroke={BLU} strokeWidth={6} strokeLinecap="round" />
                  <path d={`M ${brC(p[1])[0]} ${brC(p[1])[1] + 38} C ${brC(p[1])[0]} 800, ${cx + 30} 800, ${cx + 30} ${cy + 62}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <line x1={brC(p[0])[0]} y1={brC(p[0])[1] - 36} x2={cx + 40} y2={cy} stroke={BLU} strokeWidth={6} strokeLinecap="round" />
                  <line x1={brC(p[1])[0]} y1={brC(p[1])[1] - 36} x2={cx + 40} y2={cy} stroke={VIO} strokeWidth={6} strokeLinecap="round" />
                </>
              )}
              <circle cx={brC(p[0])[0]} cy={brC(p[0])[1]} r={34} fill="none" stroke={BLU} strokeWidth={6} />
              <circle cx={brC(p[1])[0]} cy={brC(p[1])[1]} r={34} fill="none" stroke={VIO} strokeWidth={6} />
            </g>
          );
        })}
      </Stage>
      {/* L5 hint */}
      <Row x={900} y={380} tex={`${tB('2')} \\times ${tV('9')} = 18`} start={t(4, 0.04)} out={t(4, 0.3)} size={56} />
      {/* L6 counter */}
      <Row x={600} y={700} center w={600} tex={`${tG('9')} \\text{ divisors}`} start={t(5, 0.3)} out={t(6, 0)} size={64} />
      {/* L7 plus signs and tags */}
      {[510, 690].map((x, i) => (
        <div key={x} style={{ position: 'absolute', left: x - 30, width: 60, top: 322, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GRN, opacity: plusO * ease(f, t(6, 0.3 + 0.12 * i), 8) }}>+</div>
      ))}
      <div style={{ opacity: tagO }}>
        <Row x={900} y={330} tex={`= ${topOne ? `${tB('1')} \\times ` : ''}${tV('13')}`} start={t(6, 0.82)} size={52} />
        <Row x={900} y={450} tex={`= ${tB('2')} \\times ${tV('13')}`} start={t(7, 0.45)} size={52} />
        <Row x={900} y={570} tex={`= ${tB('4')} \\times ${tV('13')}`} start={t(7, 0.88)} size={52} />
      </div>
      {/* L9: the blue factors fly into one bracket */}
      {fly9 > 0 && fly9 < 1 &&
        [1, 2, 4].map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: lerp(930, 1262 + 100 * i, fly9) - 30, top: lerp(330 + 120 * i, 392, fly9), width: 60, textAlign: 'center', fontSize: 56, fontWeight: 900, color: BLU }}>{v}</div>
        ))}
      <Row x={1190} y={380} tex={`(${tA('1')} + ${tB('2 + 4')}) \\times ${f >= t(9, 0.1) ? tV('13') : '13'}`} start={t(8, 0.18)} size={64} />
      <Row x={1190} y={480} tex={`= 7 \\times ${tV('13')} = ${tG('91')}`} start={t(8, 0.62)} out={undefined} size={64} />
      {/* L10: the 13 unfolds */}
      <div style={{ position: 'absolute', left: BR_X, top: 620 - 44, opacity: F(f, t(9, 0.4), 10), whiteSpace: 'nowrap' }}>
        {BR_TOK.map(([s, c], k) => (
          <span key={k} style={{ display: 'inline-block', width: BR_P, textAlign: 'center', verticalAlign: 'middle' }}><Tex tex={s} color={c} size={56} /></span>
        ))}
      </div>
      {/* L11: highlight chips on the tokens */}
      {pairs.map((p, n) => {
        const a = ease(f, p[4], 8) * (1 - ease(f, p[4] + 44, 12));
        if (a <= 0) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: 0, top: 0, opacity: a }}>
            {[p[0], p[1]].map((k) => (
              <div key={k} style={{ position: 'absolute', left: brC(k)[0] - 28, top: brC(k)[1] - 38, width: 56, height: 76, borderRadius: 18, background: k < 7 ? 'rgba(60,131,246,0.16)' : 'rgba(123,97,255,0.16)' }} />
            ))}
          </div>
        );
      })}
      <Pl cx={1530} y={740} start={t(10, 0.74)} out={t(11, 0)} size={44} color={GRN}>every pair = one cell</Pl>
      {/* L12 */}
      <Card x={260} y={722} w={1400} start={t(11, 0.1)} size={54} color={GRN}>
        <div style={{ textAlign: 'center' }}>The formula = the divisor grid, added up.</div>
      </Card>
    </>
  );
};
const ROW_V = [1, 2, 4];
const COL_V = [1, 3, 9];
