import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SignOff } from '../../lib/Brand';
import { A_B, Arr, Dots, F, GREY, P, PathL, Nums, Ring, Streets, Rect, cnum, wordPts, type G, type Num, L } from './lat';
import { GE1, PASCAL, PATH_CARD, GS, Card } from './figs';
import { AMB, BLU, GRN, Lbl, MAG, Mk, Tag, TEAL, TokRow, VIO, cl } from './parts';

const TINT = '#94a3b8';
const SLATE_TAG = '#475569';

const Marked: React.FC<{ g: G; o: number }> = ({ g, o }) => <Arr p={P(g, 2, 1)} q={P(g, 2, 2)} color={MAG} w={10} gap={0} head={28} o={o} />;

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GE1;
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const hdr = f < T(2, 0) ? 'Trap 1' : f < T(3, 0) ? 'Trap 2' : f < T(5, 0) ? 'Trap 3' : 'Trap 4';
  const hdrStart = f < T(2, 0) ? T(0, 0.1) : f < T(3, 0) ? T(2, 0.02) : f < T(5, 0) ? T(3, 0.02) : T(5, 0.02);
  const gridO = 1 - q(3, 0.0, 8);
  const top = P(g, 0, 3)[1] - 56;
  const x0 = P(g, 0, 3)[0];
  const x1 = P(g, 4, 3)[0];
  // trap 4: a small walled grid
  const gw: G = { a: 4, b: 4, s: 115, X0: 230, Y0: 770 };
  const w4 = q(5, 0.1);
  return (
    <>
      <div style={{ position: 'absolute', left: 1010, top: 130, background: C.red, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 62, fontWeight: 900, opacity: ease(f, hdrStart, 8), transform: `scale(${0.9 + 0.1 * ease(f, hdrStart, 8)})`, transformOrigin: 'left center' }}>{hdr}</div>
      <div style={{ opacity: gridO }}>
        <Stage>
          <Rect g={g} x0={0} y0={0} x1={2} y1={1} fill={TINT} o={0.3 * q(2, 0.1)} />
          <Rect g={g} x0={2} y0={2} x1={4} y1={3} fill={TINT} o={0.3 * q(2, 0.1)} />
          <Streets g={g} />
          <Dots g={g} />
          <A_B g={g} />
          {[0, 1, 2, 3, 4].map((x) => <Ring key={x} p={P(g, x, 0)} color={GREY} r={28} w={7} o={q(0, 0.5 + 0.04 * x, 8) * (1 - q(0, 0.92))} />)}
          <g opacity={q(0, 0.82)}>
            <line x1={x0} y1={top} x2={x1} y2={top} stroke={BLU} strokeWidth={8} strokeLinecap="round" />
            <line x1={x0} y1={top} x2={x0} y2={top + 22} stroke={BLU} strokeWidth={8} strokeLinecap="round" />
            <line x1={x1} y1={top} x2={x1} y2={top + 22} stroke={BLU} strokeWidth={8} strokeLinecap="round" />
          </g>
          <Marked g={g} o={q(2, 0.0)} />
        </Stage>
        <Tag x={1010} y={250} start={T(0, 0.62)} out={T(1, 0.0)} color="#64748b" size={52}>5 corners</Tag>
        <L p={[(x0 + x1) / 2, top - 44]} text="4 blocks" color={BLU} size={52} o={q(0, 0.86)} />
        <Tag x={P(g, 0.55, 0.5)[0] - 30} y={P(g, 1, 0.5)[1] - 28} start={T(2, 0.1)} color={SLATE_TAG} size={46}>3 in</Tag>
        <Tag x={P(g, 2.7, 2.5)[0] - 20} y={P(g, 3, 2.5)[1] - 28} start={T(2, 0.3)} color={SLATE_TAG} size={46}>3 out</Tag>
      </div>
      {/* trap 1 rows */}
      <div style={{ opacity: 1 - q(2, 0.0, 8) }}>
        <TokRow x={1010} y={330} toks={[{ tex: '\\binom{9}{4} = 126', show: q(1, 0.3), color: C.red }]} size={80} />
        <Mk x={1560} y={348} ok={false} start={T(1, 0.45)} />
        <TokRow x={1010} y={470} toks={[{ tex: '\\binom{7}{3} = 35', show: q(1, 0.8), color: C.green }]} size={80} />
        <Mk x={1480} y={488} ok start={T(1, 0.88)} />
      </div>
      {/* trap 2 rows */}
      <div style={{ opacity: 1 - q(3, 0.0, 8) }}>
        <TokRow x={1010} y={330} toks={[{ tex: '3 \\times 3 = 9', show: q(2, 0.62), color: C.green }]} size={80} />
        <Mk x={1420} y={348} ok start={T(2, 0.75)} />
        <TokRow x={1010} y={470} toks={[{ tex: '3 + 3 = 6', show: q(2, 0.85), color: C.red }]} size={80} />
        <Mk x={1440} y={488} ok={false} start={T(2, 0.93)} />
      </div>
      {/* trap 3 */}
      <div style={{ opacity: 1 - q(5, 0.0, 8) }}>
        <TokRow x={250} y={215} toks={[{ tex: '\\binom{6}{2} = 15', show: q(3, 0.18) }]} size={76} />
        <TokRow x={250} y={347} toks={[{ tex: cl(TEAL, '\\binom{5}{1}'), show: q(3, 0.4) }, { tex: '+', show: q(3, 0.52) }, { tex: cl(VIO, '\\binom{5}{2}'), show: q(3, 0.58) }, { tex: '=', show: q(3, 0.72) }, { tex: '5 + 10', show: q(3, 0.8) }, { tex: '=', show: q(3, 0.9) }, { tex: '15', show: q(3, 0.92), color: GRN }]} size={76} />
        <Mk x={1260} y={370} ok start={T(3, 0.95)} />
        <TokRow x={250} y={467} toks={[{ tex: '\\binom{5}{2}', show: q(4, 0.06) }, { tex: '+', show: q(4, 0.16) }, { tex: '\\binom{5}{3}', show: q(4, 0.22) }, { tex: '=', show: q(4, 0.38) }, { tex: '10 + 10', show: q(4, 0.46) }, { tex: '=', show: q(4, 0.55) }, { tex: '20', show: q(4, 0.58), color: C.red }]} size={76} />
        <Mk x={1290} y={492} ok={false} start={T(4, 0.62)} />
        <Card x={250} y={617} tex={`\\binom{n}{k} = ${cl(TEAL, '\\binom{n-1}{\\boxed{k-1}}')} + ${cl(VIO, '\\binom{n-1}{\\boxed{k}}')}`} size={76} start={T(4, 0.7)} pad={20} />
      </div>
      {/* trap 4 */}
      <div style={{ opacity: w4 }}>
        <Stage>
          <defs>
            <pattern id="hatch2" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="16" stroke="#b6bfca" strokeWidth="4" />
            </pattern>
          </defs>
          <polygon points={[P(gw, 0, 0), P(gw, 0, 4), P(gw, 4, 4)].map((p) => p.join(',')).join(' ')} fill="url(#hatch2)" opacity={0.55} />
          <Streets g={gw} w={3} />
          <line x1={P(gw, 0, 0)[0]} y1={P(gw, 0, 0)[1]} x2={P(gw, 4, 4)[0]} y2={P(gw, 4, 4)[1]} stroke="#64748b" strokeWidth={5} strokeDasharray="14 10" />
          <Dots g={gw} r={6} color={(x, y) => (y > x ? GREY : '#64748b')} />
          <A_B g={gw} size={52} dA={[-44, 28]} dB={[44, -30]} />
        </Stage>
        <TokRow x={850} y={320} toks={[{ tex: '\\binom{8}{4} = 70', show: q(5, 0.55), color: C.red }]} size={100} />
        <Mk x={1500} y={355} ok={false} start={T(5, 0.62)} />
        <TokRow x={850} y={520} toks={[{ tex: '14', show: q(5, 0.84), color: C.green }]} size={110} />
        <Mk x={1080} y={555} ok start={T(5, 0.88)} />
        <Tag x={1170} y={550} start={T(5, 0.9)} color={SLATE_TAG} size={46}>add the corners</Tag>
      </div>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const gm: G = { a: 3, b: 2, s: 100, X0: 220, Y0: 575 };
  // mini tilted triangle: rows 0..4
  const gt: G = { a: 4, b: 4, s: 90, X0: 1190, Y0: 780, tilt: 1 };
  const nums: Num[] = [];
  for (let s = 0; s <= 4; s++) for (let x = 0; x <= s; x++) nums.push({ x, y: s - x, v: cnum(x, s - x), at: T(1, 0.5) + s * 3 });
  const at66 = P(gt, 2, 2);
  void at66;
  const rem = ['One step: 3 × 3', 'Up steps: pick 4 of 6 streets', 'Cards: a path with a wall'];
  return (
    <>
      <Card x={110} y={130} tex={PATH_CARD} size={96} start={T(0, 0.45)} />
      <Stage>
        <g opacity={q(0, 0.55)}>
          <Streets g={gm} />
          <Dots g={gm} />
          <A_B g={gm} size={48} />
          <PathL g={gm} pts={wordPts('RURRU')} prog={ease(f, T(0, 0.6), 40)} />
        </g>
        <g opacity={q(1, 0.45)}>
          <Streets g={gt} o={(x1, y1, x2, y2) => (x1 + y1 <= 4 && x2 + y2 <= 4 ? 1 : 0)} w={4} />
          <Dots g={gt} r={6} o={(x, y) => (x + y <= 4 ? 1 : 0)} />
          <Arr p={P(gt, 1, 2)} q={P(gt, 2, 2)} color={VIO} o={q(1, 0.7)} gap={26} w={8} head={20} />
          <Arr p={P(gt, 2, 1)} q={P(gt, 2, 2)} color={TEAL} o={q(1, 0.75)} gap={26} w={8} head={20} />
          <Nums g={gt} items={nums} size={42} />
        </g>
      </Stage>
      <Card x={900} y={130} tex={PASCAL} size={80} start={T(1, 0.3)} />
      <div style={{ position: 'absolute', left: 110, top: 640, display: 'flex', gap: 22, opacity: q(2, 0.2) }}>
        {rem.map((r, i) => (
          <div key={i} style={{ background: C.card, borderRadius: 22, padding: '10px 24px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, T(2, 0.1 + 0.08 * i), 8), whiteSpace: 'nowrap' }}>{r}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 718, display: 'flex', justifyContent: 'center', opacity: q(2, 0.0) }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '10px 48px', fontSize: 50, fontWeight: 900, boxShadow: '0 10px 30px rgba(12,194,129,0.3)', whiteSpace: 'nowrap' }}>full grid → choose · blocked → add corners</div>
      </div>
      <SignOff start={T(2, 0.6)} text="Happy path finding!" />
    </>
  );
};

void [Tex, AMB, Lbl, TokRow, GS];
