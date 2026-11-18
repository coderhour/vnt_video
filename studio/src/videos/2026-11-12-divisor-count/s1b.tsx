import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, ALL, BLU, Chime, F, FormulaSmall, GRN, Grid100, HookChips, Mk, NEVER, P1, Pl, RED, Row, SLATE, TEAL, Tile, VIO, tB, tG, tR, tT, tV } from './parts';

const GX = 300;
const GY = 370;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const Token: React.FC<{ x: number; y: number; text: string; color: string; start: number; out?: number; r?: number; o?: number }> = ({ x, y, text, color, start, out, r = 32, o = 1 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const op = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * o;
  if (op <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: color, color: '#fff', fontSize: r * 1.1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, opacity: op, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
      {text}
    </div>
  );
};

const Jar: React.FC<{ x: number; y: number; color: string; start: number; out?: number }> = ({ x, y, color, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 250, height: 190, border: `8px solid ${color}`, borderTop: 'none', borderRadius: '0 0 40px 40px', background: `${color}22`, opacity: o }} />;
};

const BoxCard: React.FC<{ y: number; start: number; color: string; title: string; label: string; out?: number }> = ({ y, start, color, title, label, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1070, top: y, width: 780, height: 140, borderRadius: 28, background: C.card, border: `6px solid ${color}`, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 28, top: 8, fontSize: 34, fontWeight: 800, color: C.muted }}>{label}</div>
      <div style={{ position: 'absolute', left: 28, top: 52, fontSize: 44, fontWeight: 900, color }}>{title}</div>
    </div>
  );
};

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const L8 = t(7, 0);
  const gridIn = F(f, L8 + 0.3 * scene.lines[7].frames, 40);
  const hdrIn = F(f, t(7, 0.5), 12);
  const order = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]];
  const wordT = [0.03, 0.12, 0.22, 0.36, 0.46, 0.56, 0.68, 0.78, 0.88];
  const vals = ALL(NEVER);
  order.forEach(([i, j], n) => (vals[i][j] = t(8, wordT[n])));
  const rings = ALL(NEVER);
  order.forEach(([i, j], n) => (rings[i][j] = t(9, 0.35) + n * 4));
  const sample = ease(f, t(7, 0.7), 10) * (1 - ease(f, t(8, 0), 10));
  // Row and column tiles slide from their boxes to the grid headers.
  const cw = 190;
  const ch = 130;
  const slide = F(f, t(7, 0.08), 24);
  const slideOut = F(f, t(7, 0.5), 10);
  const rowTx = (i: number): [number, number] => [GX - 82, GY + ch * (i + 0.5)];
  const colTx = (j: number): [number, number] => [GX + cw * (j + 0.5), GY - 46];
  const boxO = 1 - F(f, t(7, 0.04), 10);
  const hide = F(f, L8, 10);
  const tintSample = (i: number, j: number) => (i === 1 && j === 2 ? sample : 0);
  const readT = [0.05, 0.2, 0.25, 0.45].map((p) => t(10, p));
  // tree
  const T0 = t(11, 0.05);
  const rootX = 1470;
  const mid = [1250, 1470, 1690];
  const treeEdge = (x1: number, y1: number, x2: number, y2: number, c: string, s: number) => {
    const k = ease(f, s, 10);
    return k > 0 ? <line x1={x1} y1={y1} x2={lerp(x1, x2, k)} y2={lerp(y1, y2, k)} stroke={c} strokeWidth={6} strokeLinecap="round" /> : null;
  };
  return (
    <>
      <HookChips a={f >= readT[3] ? '9' : '?'} b="?" aAt={readT[3]} />
      <FormulaSmall o={F(f, 0, 10)} glow={ease(f, t(5, 0.62), 6) * (1 - ease(f, t(5, 0.62) + 24, 14))} />
      {/* L1: 100 */}
      <div style={{ position: 'absolute', left: 340, width: 480, top: 380, textAlign: 'center', fontSize: 250, fontWeight: 900, opacity: F(f, 0, 12) * (1 - hide) }}>100</div>
      <Pl cx={580} y={300} start={t(0, 0.4)} out={L8} color={GRN} size={50}>build every divisor</Pl>
      {/* L2 row */}
      <Row x={1080} y={222} tex={`100 = ${tB('2^2')} \\times ${tT('5^2')}`} start={t(1, 0.2)} out={L8} size={74} />
      {/* L3 jars */}
      <Jar x={1110} y={400} color={BLU} start={t(2, 0.05)} out={t(4, 0)} />
      <Jar x={1500} y={400} color={TEAL} start={t(2, 0.05)} out={t(4, 0)} />
      {[0, 1].map((i) => <Token key={`b${i}`} x={1190 + i * 90} y={540} text="2" color={BLU} start={t(2, 0.25 + i * 0.12)} out={t(4, 0)} />)}
      {[0, 1].map((i) => <Token key={`t${i}`} x={1580 + i * 90} y={540} text="5" color={TEAL} start={t(2, 0.5 + i * 0.12)} out={t(4, 0)} />)}
      <Pl cx={1470} y={625} start={t(2, 0.55)} out={t(4, 0)} color={VIO} size={40}>only 2s and 5s, at most two of each</Pl>
      {/* L4: a 3 and a third 2 don't fit */}
      {(() => {
        const a = t(3, 0.12);
        const d = Math.min(1, Math.max(0, (f - a) / 14));
        const back = Math.min(1, Math.max(0, (f - a - 14) / 12));
        const y = 330 + 135 * d - 90 * back;
        return <Token x={1700} y={y} text="3" color={RED} start={a - 2} out={t(4, 0)} r={36} />;
      })()}
      <Mk x={1735} y={300} ok={false} start={t(3, 0.4)} out={t(4, 0)} />
      <Token x={1040} y={420} text="2" color={BLU} start={t(3, 0.52)} out={t(4, 0)} />
      <Mk x={1075} y={385} ok={false} start={t(3, 0.7)} out={t(4, 0)} />
      <Row x={1090} y={690} tex={tR('3 \\nmid 100')} start={t(3, 0.25)} out={t(4, 0)} size={56} />
      <Row x={1090} y={760} tex={tR('8 = 2^3 \\nmid 100')} start={t(3, 0.6)} out={t(4, 0)} size={56} />
      {/* L5-L7: the two choice boxes */}
      <BoxCard y={400} start={t(4, 0.0)} color={BLU} label="choice 1" title="how many 2s?" out={t(7, 0.04)} />
      <BoxCard y={590} start={t(6, 0.0)} color={TEAL} label="choice 2" title="how many 5s?" out={t(7, 0.04)} />
      <Pl cx={1460} y={745} start={t(6, 0.85)} out={t(7, 0.04)} color={GRN} size={44}>3 choices</Pl>
      {[0, 1, 2].map((i) => {
        const bx = 1480 + i * 130;
        const T = t(4, 0.45 + i * 0.17);
        const x = lerp(bx, rowTx(i)[0], slide);
        const y = lerp(470, rowTx(i)[1], slide);
        const glow = i === 0 ? ease(f, t(5, 0.1), 8) * (1 - ease(f, t(5, 0.75), 10)) : 0;
        return <Tile key={`r${i}`} x={x} y={y} text={slide > 0.5 ? String([1, 2, 4][i]) : String(i)} start={T} out={t(7, 0.5)} color={BLU} outline={i === 0 ? AMB : BLU} scale={1 + 0.15 * glow} fill={glow > 0.2 ? '#fff4dc' : '#fff'} />;
      })}
      {[0, 1, 2].map((i) => {
        const bx = 1480 + i * 130;
        const T = t(6, 0.35 + i * 0.15);
        const x = lerp(bx, colTx(i)[0], slide);
        const y = lerp(660, colTx(i)[1], slide);
        return <Tile key={`c${i}`} x={x} y={y} text={slide > 0.5 ? String([1, 5, 25][i]) : String(i)} start={T} out={t(7, 0.5)} color={TEAL} outline={i === 0 ? AMB : TEAL} />;
      })}
      {/* L6: the +1 flies to the formula */}
      {(() => {
        const a = t(5, 0.3);
        const k = Math.min(1, Math.max(0, (f - a) / 26));
        if (f < a || k >= 1) return null;
        const x = lerp(1480, 1600, k);
        const y = lerp(470, 165, k) - 80 * Math.sin(k * Math.PI);
        return (
          <div style={{ position: 'absolute', left: x - 55, top: y - 36, width: 110, height: 72, borderRadius: 36, background: AMB, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(245,159,10,0.5)' }}>
            +1
          </div>
        );
      })()}
      {/* L8-L12: the grid */}
      <Stage>
        <Grid100 ox={GX} oy={GY} lines={gridIn} hdr={hdrIn} vals={vals} rings={rings} tint={tintSample} />
        {/* L12 tree */}
        <g opacity={ease(f, T0, 10)}>
          {mid.map((mx, a) => treeEdge(rootX, 395, mx, 495, BLU, T0 + 6 + a * 8))}
          {mid.map((mx, a) =>
            [-1, 0, 1].map((b) => treeEdge(mx, 495, mx + b * 62, 615, TEAL, T0 + 40 + a * 14 + (b + 1) * 5)),
          )}
          <circle cx={rootX} cy={395} r={22} fill={SLATE} />
          {mid.map((mx, a) => (
            <g key={a} opacity={ease(f, T0 + 10 + a * 8, 8)}>
              <circle cx={mx} cy={495} r={32} fill={BLU} />
              <text x={mx} y={495} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill="#fff">{a}</text>
            </g>
          ))}
          {mid.map((mx, a) =>
            [-1, 0, 1].map((b) => (
              <g key={`${a}${b}`} opacity={ease(f, T0 + 44 + a * 14 + (b + 1) * 5, 8)}>
                <circle cx={mx + b * 62} cy={615} r={28} fill={GRN} />
                <text x={mx + b * 62} y={615} textAnchor="middle" dominantBaseline="central" fontSize={34} fontWeight={900} fill="#fff">{b + 1}</text>
              </g>
            )),
          )}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1080, top: 480, fontSize: 36, fontWeight: 800, color: BLU, opacity: ease(f, T0 + 10, 10) }}>2s:</div>
      <div style={{ position: 'absolute', left: 1080, top: 600, fontSize: 36, fontWeight: 800, color: TEAL, opacity: ease(f, T0 + 40, 10) }}>5s:</div>
      {/* sample cell, pill */}
      <Row x={1080} y={470} tex={`${tB('2')} \\times ${tT('25')} = 50`} start={t(7, 0.7)} out={t(8, 0)} size={80} />
      <Pl cx={1470} y={430} start={t(8, 0.0)} out={t(9, 0)} color={VIO} size={50}>row × column</Pl>
      <Pl cx={1470} y={430} start={t(9, 0.1)} out={t(10, 0)} color={VIO} size={44}>each number has one prime recipe</Pl>
      <div style={{ position: 'absolute', left: GX + cw + 4, width: cw - 8, top: GY + 2 * ch + 92, textAlign: 'center', opacity: ease(f, t(9, 0.7), 8) * (1 - ease(f, t(9, 0.95), 8)), transform: `scale(${0.8 + 0.2 * pop(f, t(9, 0.7))})` }}>
        <Tex tex={`${tB('2^2')} \\times ${tT('5')}`} size={30} />
      </div>
      {/* L11: readout */}
      <div style={{ position: 'absolute', left: GX - 100, width: cw * 3 + 200, top: GY + 3 * ch + 4, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: 1 }}>
        <span style={{ opacity: ease(f, readT[0], 8) }}>
          <Tex tex={tB('3')} size={66} />
        </span>
        <span style={{ opacity: ease(f, readT[1], 8) }}>
          <Tex tex="\times" size={66} />
        </span>
        <span style={{ opacity: ease(f, readT[2], 8) }}>
          <Tex tex={tT('3')} size={66} />
        </span>
        <span style={{ opacity: ease(f, readT[3], 8), transform: `scale(${0.7 + 0.3 * pop(f, readT[3])})` }}>
          <Tex tex={`= ${tG('9')}`} size={66} />
        </span>
      </div>
      <Row x={1080} y={222} tex={`(${tB('2')}${P1})(${tT('2')}${P1}) = ${tG('9')}`} start={t(10, 0.6)} size={74} />
      <Pl cx={1470} y={710} start={t(11, 0.2)} color={GRN} size={46}>one step per prime</Pl>
    </>
  );
};

// ---------------- proof2 ----------------
const MX = 1330;
const MY = 570;
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const wave = t(2, 0.0);
  const win12 = t(2, 0.5);
  const l4 = t(3, 0);
  const rowOut = t(2, 0);
  const panelOut = l4;
  const cell = (i: number, j: number) => {
    const s = wave + (i + j) * 4;
    return ease(f, s, 10) * (1 - ease(f, panelOut, 10));
  };
  const mini = ease(f, t(1, 0.0), 10) * (1 - ease(f, panelOut, 10));
  return (
    <>
      <HookChips a="9" b={f >= win12 ? '12' : '?'} bAt={win12} crown={ease(f, win12, 10)} />
      <Chime at={t(2, 0.95)} />
      <Stage>
        <Grid100 ox={230} oy={440} s={0.62} words={false} vals={ALL(-100)} />
      </Stage>
      <Row x={1000} y={230} tex={`96 = 32 \\times 3`} start={t(0, 0.22)} out={rowOut} size={68} />
      <Row x={1000} y={320} tex={`32 = ${tB('2^5')}`} start={t(0, 0.52)} out={rowOut} size={68} />
      <Row x={1000} y={410} tex={`96 = ${tB('2^5')} \\times ${tV('3')}`} start={t(0, 0.72)} out={rowOut} size={68} />
      {/* mini grid 6 x 2 */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: mini }}>
        {Array.from({ length: 7 }, (_, k) => <line key={`h${k}`} x1={MX} x2={MX + 192} y1={MY + k * 44} y2={MY + k * 44} stroke={SLATE} strokeWidth={3} />)}
        {Array.from({ length: 3 }, (_, k) => <line key={`v${k}`} x1={MX + k * 96} x2={MX + k * 96} y1={MY} y2={MY + 264} stroke={SLATE} strokeWidth={3} />)}
        {Array.from({ length: 6 }, (_, i) =>
          Array.from({ length: 2 }, (_, j) => {
            const c = cell(i, j);
            return c > 0 ? <rect key={`${i}${j}`} x={MX + j * 96 + 2} y={MY + i * 44 + 2} width={92} height={40} fill={GRN} opacity={0.5 * c} /> : null;
          }),
        )}
        {Array.from({ length: 6 }, (_, i) => (
          <text key={i} x={MX - 18} y={MY + i * 44 + 22} textAnchor="end" dominantBaseline="central" fontSize={40} fontWeight={900} fill={i === 0 ? AMB : BLU}>{i}</text>
        ))}
        {Array.from({ length: 2 }, (_, j) => (
          <text key={j} x={MX + j * 96 + 48} y={MY - 26} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={j === 0 ? AMB : VIO}>{j}</text>
        ))}
      </svg>
      <Pl cx={1130} y={650} start={t(1, 0.45)} out={panelOut} color={BLU} size={44}>6 choices</Pl>
      <Pl cx={1680} y={650} start={t(1, 0.8)} out={panelOut} color={VIO} size={44}>2 choices</Pl>
      <Row x={1000} y={370} tex={`${tB('6')} \\times ${tV('2')} = ${tG('12')}`} start={t(2, 0.3)} out={panelOut} size={96} />
      <div style={{ position: 'absolute', left: 1020, width: 840, top: 330, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 66, fontWeight: 900, textAlign: 'center', lineHeight: 1.25, border: `6px solid ${GRN}`, boxShadow: '0 10px 36px rgba(30,40,80,0.10)', opacity: ease(f, l4 + 6, 12), transform: `translateY(${(1 - ease(f, l4 + 6, 12)) * 24}px)` }}>
        Count the ways to build a <span style={{ color: GRN }}>divisor</span>.
      </div>
    </>
  );
};

void [Mk, tG, Tile];
