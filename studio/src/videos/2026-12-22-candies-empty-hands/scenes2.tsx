import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Candy, Chime, Choices5, Chip, Fly, Kid, KIDC, L, Lbl, Mk, NAMES, NEVER, ORANGE, Pinned, PURPLE, ROWC, SBRow, Svg, TRow, TableT, TexRow, lerp, slotPos, tG, win } from './parts';

const TX = 1000, TY = 200;
const KX = [190, 390, 590, 790], KTY = 110, KSC = 0.8;

// ============================================================ sol1-table
export const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const at = (i: number, t = 0) => L(scene, i, t);
  const rows: TRow[] = [
    { lab: '0', color: ROWC[0], ways: '84', tL: at(1, 0), tV: at(2, 0.82), glow: at(9, 0.15) },
    { lab: '1', color: ROWC[1], ways: '144', tL: at(3, 0), tV: at(5, 0.78), glow: at(9, 0.3) },
    { lab: '2', color: ROWC[2], ways: '54', tL: at(6, 0), tV: at(7, 0.88), glow: at(9, 0.45) },
    { lab: '3', color: ROWC[3], ways: '4', tL: at(8, 0), tV: at(8, 0.7), glow: at(9, 0.6) },
  ];
  // ---- kid states
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const pT = (p: number) => at(6, 0.28 + p * 0.1);
  let counts = [0, 0, 0, 0];
  let dashes = [false, false, false, false];
  const l = (i: number) => f >= at(i, 0);
  if (l(1) && !l(3)) counts = range(4).map((i) => (f >= at(1, 0.15) + i * 9 + 16 ? 1 : 0));
  if (l(3) && !l(6)) {
    const t = (f - at(3, 0.12)) / (scene.lines[3].frames * 0.18);
    const d = f < at(4, 0) ? Math.max(0, Math.min(3, Math.floor(t))) : 0;
    dashes = range(4).map((i) => i === d);
    counts = range(4).map((i) => (i === d ? 0 : 1));
  }
  if (l(6) && !l(8)) {
    let p = 0;
    pairs.forEach((_, k) => { if (f >= pT(k)) p = k; });
    const pr = f >= at(7, 0) ? pairs[0] : pairs[p];
    dashes = range(4).map((i) => pr.includes(i));
    counts = range(4).map((i) => (!dashes[i] && f >= at(7, 0) ? 1 : 0));
  }
  if (l(8)) {
    const who = Math.min(3, Math.floor(((f - at(8, 0.05)) / (scene.lines[8].frames * 0.22))));
    const w = Math.max(0, who) % 4;
    dashes = range(4).map((i) => i !== w);
    counts = range(4).map((i) => (i === w ? 10 : 0));
  }
  const kidOp = 1 - (l(9) ? ease(f, at(9, 0), 10) : 0);
  const cycle = Math.max(0, Math.min(3, Math.floor((f - at(3, 0.12)) / (scene.lines[3].frames * 0.18))));
  return (
    <>
      <Pinned start={-999} glow={at(9, 0.85)} />
      <TableT x={TX} y={TY} rows={rows} tH={at(0, 0.5)} />
      <Svg>
        {KX.map((x, i) => <Kid key={i} cx={x} ty={KTY} i={i} n={counts[i]} sc={KSC} dash={dashes[i]} op={kidOp * ease(f, at(0, 0.2), 12)} />)}
        {/* L1: four candies hop on, six left */}
        {range(4).map((i) => <Fly key={i} from={[KX[i], 430]} to={slotPos(KX[i], KTY, 0, KSC)} t0={at(1, 0.15) + i * 9} before r={26} />)}
        {range(6).map((k) => { const o = win(f, at(1, 0.7) + k * 2, at(2, 0.05)); return o > 0.01 ? <Candy key={k} cx={130 + k * 64} cy={500} r={26 * o} /> : null; })}
      </Svg>
      {/* L1-2: 0 empty */}
      <Lbl x={110} y={410} start={at(1, 0.05)} end={at(2, 0.05)} size={44} color={C.muted}>each kid gets 1 first</Lbl>
      <Lbl x={110} y={540} start={at(1, 0.7)} end={at(2, 0.05)} size={56}>6 left</Lbl>
      <SBRow x0={110} y={620} sp={84} items="**|*|***|" start={at(2, 0.05)} stag={3} end={at(3, 0)} />
      <TexRow x={110} y={700} tex={'\\binom{9}{3} = 84'} size={76} start={at(2, 0.5)} end={at(3, 0)} />
      {/* L3-5: 1 empty */}
      <Chip x={110} y={410} start={at(3, 0.15)} end={at(6, 0)} color={ROWC[1]} size={56}>{`× ${cycle + 1}`} · pick the empty kid</Chip>
      <Lbl x={110} y={520} start={at(4, 0.05)} end={at(5, 0)} size={52}>7 left to share</Lbl>
      <SBRow x0={110} y={620} sp={84} items="**|***|**" start={at(4, 0.2)} stag={3} end={at(5, 0.1)} />
      <TexRow x={110} y={700} tex={'\\binom{9}{2} = 36'} size={76} start={at(4, 0.55)} end={at(5, 0.1)} />
      <TexRow x={110} y={560} tex={'4 \\times 36 = 144'} size={84} start={at(5, 0.2)} end={at(6, 0)} />
      {/* L6-7: 2 empty */}
      <TexRow x={110} y={410} tex={'\\binom{4}{2} = 6'} size={72} start={at(6, 0.1)} end={at(7, 0)} />
      {(['BK', 'BL', 'BZ', 'KL', 'KZ', 'LZ'] as const).map((s, k) => (
        <Chip key={s} x={110 + (k % 3) * 200} y={560 + Math.floor(k / 3) * 100} start={pT(k)} end={at(7, 0.05)} color={ROWC[2]} size={48}>{s}</Chip>
      ))}
      {range(9).map((k) => (
        <Chip key={k} x={110 + (k % 3) * 240} y={420 + Math.floor(k / 3) * 88} start={at(7, 0.28 + k * 0.035)} end={at(8, 0)} color={ROWC[2]} size={48}>{`${k}+${8 - k}`}</Chip>
      ))}
      <TexRow x={110} y={720} tex={'6 \\times 9 = 54'} size={76} start={at(7, 0.8)} end={at(8, 0)} />
      {/* L8: 3 empty */}
      <Lbl x={110} y={450} start={at(8, 0.25)} end={at(9, 0)} size={64} color={ORANGE}>4 ways</Lbl>
      <Lbl x={110} y={540} start={at(8, 0.25)} end={at(9, 0)} size={44} color={C.muted}>any one kid can get all 10</Lbl>
      {/* L9: check */}
      <TexRow x={TX} y={720} tex={`84 + 144 + 54 + 4 = ${tG('286')}`} size={56} start={at(9, 0.1)} />
      <Mk x={1790} y={724} ok start={at(9, 0.75)} size={64} />
    </>
  );
};

// ============================================================ sol1-avg
export const Avg: SceneComponent = ({ scene }) => {
  const at = (i: number, t = 0) => L(scene, i, t);
  const rows: TRow[] = [
    { lab: '0', color: ROWC[0], ways: '84', tL: -999, tV: -999, ex: '0', tE: at(0, 0.7) },
    { lab: '1', color: ROWC[1], ways: '144', tL: -999, tV: -999, ex: '1 \\times 144', ex2: '144', tE: at(1, 0.15), tE2: at(2, 0.1) },
    { lab: '2', color: ROWC[2], ways: '54', tL: -999, tV: -999, ex: '2 \\times 54', ex2: '108', tE: at(1, 0.45), tE2: at(2, 0.25) },
    { lab: '3', color: ROWC[3], ways: '4', tL: -999, tV: -999, ex: '3 \\times 4', ex2: '12', tE: at(1, 0.75), tE2: at(2, 0.4) },
  ];
  return (
    <>
      <Pinned start={-999} />
      <TableT x={TX} y={TY} rows={rows} tH={-999} tX={at(0, 0.45)} />
      <Lbl x={90} y={120} size={44} color={C.muted} start={at(0, 0.5)}>count every empty kid, every way</Lbl>
      <TexRow x={90} y={200} tex={'144 + 108 + 12 = 264'} size={64} start={at(2, 0.5)} />
      <TexRow x={90} y={340} tex={'\\dfrac{264}{286}'} size={76} start={at(3, 0.05)} />
      <TexRow x={300} y={340} tex={'= \\dfrac{22 \\times 12}{22 \\times 13}'} size={68} start={at(3, 0.55)} />
      <TexRow x={90} y={540} tex={`= ${tG('\\dfrac{12}{13}')}`} size={100} start={at(4, 0.12)} />
      <Choices5 x={TX} y={690} start={() => at(3, 0.7)} size={48} gap={14} green={3} greenT={at(4, 0.9)} />
      <Chime at={scene.lines[4].from + scene.lines[4].frames - 14} />
    </>
  );
};

// ============================================================ sol2
const SX = [300, 600, 900, 1200], STY = 110;
const MINI_X = 1430;
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const at = (i: number, t = 0) => L(scene, i, t);
  const dimO = (i: number) => (i === 0 ? 1 : 1 - 0.65 * (1 - ease(f, at(4, 0.05), 12)));
  const ways = f >= at(8, 0) ? [0, 10, 0, 0] : [0, 3, 5, 2];
  const dashes = ways.map((n, i) => (i === 0 ? f >= at(1, 0) : f >= at(8, 0) && n === 0));
  const owner = [1, 1, 1, 2, 2, 2, 2, 2, 3, 3];
  const counts = range(4).map((i) => (f >= at(8, 0) ? ways[i] : owner.filter((o, k) => o === i && f >= at(1, 0.15) + k * 5 + 16).length));
  const tagS = [at(4, 0.05), at(4, 0.25), at(4, 0.45), at(4, 0.65)];
  const swap = ease(f, at(7, 0.25), 12);
  const plus = (i: number) => (i === 1 ? 0 : pop(f, at(8, 0.2 + i * 0.1), 30));
  const pool = [3, 3, 3, 5, 5, 5, 5, 5, 2, 2];
  return (
    <>
      <Svg>
        {SX.map((x, i) => <Kid key={i} cx={x} ty={STY} i={i} n={i === 0 ? 0 : counts[i]} sc={1} dash={dashes[i]} hi={i === 0 && f < at(4, 0.05)} op={dimO(i) * ease(f, 0, 10)} />)}
        {/* L1: ten candies from the pool to the other three */}
        {pool.map((who, k) => {
          const kid = who === 3 ? 1 : who === 5 ? 2 : 3;
          const idx = k < 3 ? k : k < 8 ? k - 3 : k - 8;
          return <Fly key={k} from={[560 + 70 * k, 420]} to={slotPos(SX[kid], STY, idx)} t0={at(1, 0.15) + k * 5} r={28} before={f < at(1, 0.15) + k * 5 && f >= at(1, 0.05)} />;
        })}
      </Svg>
      <SBRow x0={380} y={480} sp={72} items="***|*****|**" start={at(2, 0.1)} stag={3} end={at(4, 0)} glow={at(2, 0.7)} />
      <TexRow x={700} y={530} w={1200} tex={'\\binom{12}{2} = 66'} size={72} start={at(2, 0.5)} end={at(4, 0)} />
      <TexRow x={700} y={660} w={1300} tex={`P(\\text{Ben gets 0}) = \\dfrac{66}{286} = ${tG('\\dfrac{3}{13}')}`} size={64} start={at(3, 0.1)} end={at(5, 0)} />
      {SX.map((x, i) => (
        <div key={i}>
          <TexRow x={x} y={390} w={220} tex={'\\dfrac{3}{13}'} size={56} color={KIDC[i]} start={tagS[i]} end={at(7, 0.25)} />
          <div style={{ position: 'absolute', left: x - 90, top: 412, width: 180, height: 86, borderRadius: 43, background: `${KIDC[i]}22`, border: `5px solid ${KIDC[i]}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: swap, color: KIDC[i] }}>66</div>
          {i !== 1 && f >= at(8, 0.2 + i * 0.1) && <div style={{ position: 'absolute', left: x + 50, top: 380, fontSize: 52, fontWeight: 900, color: C.green, opacity: plus(i), transform: `scale(${plus(i)})` }}>+1</div>}
        </div>
      ))}
      <TexRow x={700} y={580} w={1300} tex={'\\dfrac{3}{13}+\\dfrac{3}{13}+\\dfrac{3}{13}+\\dfrac{3}{13} = 4 \\times \\dfrac{3}{13}'} size={56} start={at(5, 0.35)} end={at(7, 0)} />
      <TexRow x={700} y={730} w={1300} tex={`= ${tG('\\dfrac{12}{13}')}`} size={92} start={at(6, 0.1)} end={at(7, 0)} />
      <TexRow x={700} y={520} w={1200} tex={'4 \\times 66 = 264'} size={84} start={at(7, 0.35)} glow={at(7, 0.7)} />
      {/* mini table card */}
      <MiniTable start={at(7, 0.45)} glow={at(7, 0.75)} plus={at(8, 0.35)} />
      <Chip x={470} y={660} start={at(8, 0.05)} end={at(9, 0)} color={C.red} size={46}>this way has 3 empty kids</Chip>
      <Chip x={460} y={720} start={at(9, 0.15)} color={PURPLE} solid size={54}>expected count → add the chances</Chip>
    </>
  );
};

const MiniTable: React.FC<{ start: number; glow: number; plus: number }> = ({ start, glow, plus }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const g = Math.sin(Math.min(1, Math.max(0, (f - glow) / 40)) * Math.PI);
  const p = pop(f, plus, 30);
  const vals = ['0', '144', '108', '12'];
  return (
    <div style={{ position: 'absolute', left: MINI_X, top: 190, width: 440, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 22, padding: '10px 20px', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 36, fontWeight: 900, color: C.muted, textAlign: 'center' }}>table: empty kids counted</div>
      {vals.map((v, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 48, fontWeight: 900, color: ROWC[i], marginTop: 4 }}>
          <span>{i} empty</span><span>{v}</span>
        </div>
      ))}
      <div style={{ marginTop: 8, borderTop: `4px solid ${C.line}`, paddingTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 64, fontWeight: 900, color: g > 0.05 ? C.green : C.ink, transform: `scale(${1 + 0.08 * g})`, transformOrigin: 'left center', textShadow: g > 0 ? `0 0 ${24 * g}px ${C.green}` : undefined }}>
        <span>total</span><span>264</span>
      </div>
      {f >= plus && <div style={{ position: 'absolute', right: 10, top: -62, fontSize: 64, fontWeight: 900, color: C.green, transform: `scale(${p})` }}>+3</div>}
    </div>
  );
};
void [Tex, NAMES, NEVER];
