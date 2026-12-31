import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Laps, layout, Marker, Parts, Place, Tex, Tile, Wheel, divParts, spotAt, type Spot } from './kit';
import { AMB, BLU, Chime, Cross, GRN, RED, Say, VIO, lineEnd, sq, wf } from './parts';
import { LOOP } from './s2';

const Hd: React.FC<{ start: number; end: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 90, top: 150, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: RED, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(239,67,67,0.3)' }}>{children}</div>
  );
};
const Win: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const FormulaChip: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${0.85 + 0.15 * Math.min(1, pop(f, start))})`, opacity: o, background: C.violetSoft, border: `5px solid ${VIO}`, borderRadius: 999, padding: '4px 40px', fontSize: 52, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

// ================================================================= TRAPS
const MATH = ['M', 'A', 'T', 'H'];
const CIRC = { cx: 960, cy: 470, r: 300 };
const ANG = [8, 62, 128, 181, 242, 311];
const PTS: Pt[] = ANG.map((a) => [CIRC.cx + CIRC.r * Math.cos((a * Math.PI) / 180), CIRC.cy - CIRC.r * Math.sin((a * Math.PI) / 180)]);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const L = (i: number) => S.lines[i].from;
  const [a1, a2, a3, a4, end] = [0, L(3), L(4), L(7), S.frames];
  // ---- trap 1
  const WM = { cx: 1450, cy: 630, R: 140, sr: 56 };
  const mt = sq(S, 0, 'm a t h m a t h', 'repeats');
  const mx = (k: number) => 150 + k * 135;
  const tS = wf(S, 1, 'twelve');
  const tE = wf(S, 2, 'means');
  const mpos = 47 * ease(f, tS, tE - tS);
  const tH = wf(S, 2, 'letter is h', 0, 2);
  const tM = wf(S, 2, 'first letter');
  const m1: Spot[] = MATH.map((t, k) => ({ t, fill: k === 3 && f >= tH ? C.green : undefined, ink: k === 3 && f >= tH ? '#fff' : undefined }));
  const s0M = spotAt(WM.cx, WM.cy, WM.R, 4, 0);
  // ---- trap 2
  const lay2 = layout(['2025', '33', '18', '65', '61'], 110, 12, 54);
  const W2 = { cx: 1290, cy: 590, R: 165, sr: 52 };
  const t2 = wf(S, 3, 'trap two');
  const s02 = spotAt(W2.cx, W2.cy, W2.R, 8, 0);
  const spots2: Spot[] = LOOP.map((t, k) => ({ t, fill: k === 0 ? GRN : undefined, ink: k === 0 ? '#fff' : undefined }));
  // ---- trap 3
  const pt = [wf(S, 5, 'two points'), wf(S, 5, 'three make'), wf(S, 5, 'four make'), wf(S, 5, 'five make'), wf(S, 6, 'six points')];
  const cT = (j: number) => pt[j - 1];
  const count = [wf(S, 5, 'make two', 0, 1), wf(S, 5, 'make four', 0, 1), wf(S, 5, 'make eight', 0, 1), wf(S, 5, 'make sixteen', 0, 1)];
  const t31 = wf(S, 6, 'thirty one');
  const t32 = wf(S, 6, 'thirty two');
  // ---- trap 4
  const q = sq(S, 8, 'three seven eleven', 'hundredth');
  const list = wf(S, 7, 'formula'); // the list is up before its +4 steps are spoken
  const px = (k: number) => 555 + k * 270;
  return (
    <>
      {/* ------------ trap 1 */}
      <Win from={a1} to={a2}>
        <Hd start={wf(S, 0, 'trap one')} end={a2}>Trap 1: remainder 0</Hd>
        {MATH.concat(MATH).map((l, k) => (
          <div key={k}>
            <Tile cx={mx(k)} cy={330} w={110} t={l} fs={64} ring={k < 4 ? VIO : C.line} o={ease(f, mt[k], 8)} scale={0.8 + 0.2 * Math.min(1, pop(f, mt[k]))} />
            <Place cx={mx(k)} y={392} t={String(k + 1)} o={ease(f, mt[k], 8)} />
          </div>
        ))}
        <Tile cx={mx(8)} cy={330} w={110} t="…" fs={64} o={ease(f, mt[7] + 8, 8)} />
        <Stage>
          <Wheel {...WM} spots={m1} fs={54} o={ease(f, wf(S, 0, 'and so on'), 12)} />
          <Marker {...WM} n={4} pos={mpos} o={ease(f, tS - 6, 8)} />
          <Cross at={s0M} size={70} o={ease(f, tM, 10)} />
        </Stage>
        <Say x={s0M[0] - 190} y={s0M[1] - 40} w={150} start={tM} size={64} color={RED} weight={900}>M?</Say>
        <Parts x={90} y={540} size={80} parts={divParts(48, 4, 12, 0, { say: wf(S, 1, 'divided'), q: wf(S, 1, 'twelve'), r: wf(S, 1, 'remainder') })} />
        <Laps x={90} y={650} n={Math.floor((mpos + 1) / 4 + 1e-6)} start={tS} />
        <Say x={90} y={770} w={1000} start={wf(S, 2, 'end')} size={56} color={GRN} weight={900}>remainder 0 = the LAST in the block</Say>
      </Win>
      {/* ------------ trap 2 */}
      <Win from={a2} to={a3}>
        <Hd start={t2} end={a3}>Trap 2: a loop that starts late</Hd>
        {['2025', '33', '18', '65', '61'].map((s, k) => <Tile key={k} cx={lay2[k].cx} cy={360} w={lay2[k].w} t={s} fs={54} fill="#e8eaf1" ink="#9aa1b3" ring="#d0d4df" o={ease(f, t2 + 4 + 3 * k, 8)} />)}
        <Stage>
          <Wheel {...W2} spots={spots2} fs={48} o={ease(f, t2 + 8, 14)} />
          <g opacity={ease(f, t2 + 20, 10)} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M ${lay2[4].cx + lay2[4].w / 2 + 14} 364 Q ${lay2[4].cx + 300} 368 ${s02[0] - 82} ${s02[1] - 32}`} />
            <path d={`M ${s02[0] - 106} ${s02[1] - 52} L ${s02[0] - 80} ${s02[1] - 32} L ${s02[0] - 110} ${s02[1] - 18}`} />
          </g>
        </Stage>
        <Say x={110} y={450} w={600} start={t2 + 14} size={52} color={AMB} weight={900}>not in the loop</Say>
        <Say x={90} y={680} w={1000} start={wf(S, 3, 'count')} size={52} color={GRN} weight={900}>count from where the loop begins</Say>
      </Win>
      {/* ------------ trap 3 */}
      <Win from={a3} to={a4}>
        <Hd start={wf(S, 4, 'trap three')} end={a4}>Trap 3: no reason</Hd>
        <Stage>
          <circle cx={CIRC.cx} cy={CIRC.cy} r={CIRC.r} fill="none" stroke={C.ink} strokeWidth={8} opacity={ease(f, wf(S, 4, 'put'), 12)} />
          {PTS.flatMap((p, j) => PTS.slice(0, j).map((pi, i) => {
            const t = j === 1 ? pt[0] : cT(j);
            const o = ease(f, t, 10);
            const latest = j === (f >= pt[4] ? 5 : f >= pt[3] ? 4 : f >= pt[2] ? 3 : f >= pt[1] ? 2 : 1);
            return o <= 0 ? null : <line key={`${i}-${j}`} x1={pi[0]} y1={pi[1]} x2={p[0]} y2={p[1]} stroke={latest ? AMB : BLU} strokeWidth={6} strokeLinecap="round" opacity={0.85 * o} />;
          }))}
          {PTS.map((p, k) => {
            const t = k < 2 ? wf(S, 4, 'points') : pt[k - 1];
            const o = ease(f, t, 8);
            return o <= 0 ? null : <circle key={k} cx={p[0]} cy={p[1]} r={16} fill={VIO} stroke="#fff" strokeWidth={4} opacity={o} />;
          })}
        </Stage>
        <Parts x={1330} y={250} size={56} parts={[['2', count[0]], ['\\to4', count[1]], ['\\to8', count[2]], ['\\to16', count[3]]]} />
        <Say x={1330} y={350} w={500} start={pt[1]} size={64} color={AMB} weight={900}>×2 ?</Say>
        <div style={{ position: 'absolute', left: 1330, top: 470, opacity: ease(f, t31, 8), transform: `scale(${Math.min(1, pop(f, t31))})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 999, padding: '0 44px', fontSize: 84, fontWeight: 900 }}>31</div>
        <Parts x={1330} y={610} size={84} parts={[['\\textcolor{#ef4343}{\\cancel{32}}', t32]]} />
        <Say x={1330} y={740} w={560} start={wf(S, 6, 'guess')} size={52} color={RED} weight={900}>a guess, no reason</Say>
      </Win>
      {/* ------------ trap 4 */}
      <Win from={a4} to={end}>
        <Hd start={wf(S, 7, 'trap four')} end={end}>Trap 4: when NOT to use a pattern</Hd>
        <Say x={1130} y={156} w={760} start={wf(S, 7, 'formula')} size={58} color={C.ink} weight={900}>a formula fits? It's faster.</Say>
        {['3', '7', '11'].map((s, k) => (
          <Tile key={k} cx={px(k)} cy={430} w={140} t={s} fs={64} o={ease(f, list + 8 * k, 10)} scale={0.8 + 0.2 * Math.min(1, pop(f, list + 8 * k))} />
        ))}
        <Tile cx={px(3)} cy={430} w={140} t="…" fs={64} o={ease(f, list + 24, 10)} />
        <Stage>
          {[0, 1, 2].map((k) => {
            const o = ease(f, q[Math.min(2, k + 1)] + (k === 2 ? 10 : 0), 10);
            return o <= 0 ? null : <path key={k} d={`M ${px(k)} 370 Q ${px(k) + 135} 300 ${px(k + 1)} 370`} fill="none" stroke={BLU} strokeWidth={7} strokeLinecap="round" opacity={o} />;
          })}
        </Stage>
        {[0, 1, 2].map((k) => <Say key={k} x={px(k) + 135} y={262} w={140} align="center" start={q[Math.min(2, k + 1)] + (k === 2 ? 10 : 0)} size={56} color={BLU} weight={900}>+4</Say>)}
        <Parts x={960} y={495} center size={80} parts={[['3+{}', wf(S, 8, 'three plus')], ['99\\times4', wf(S, 8, 'ninety nine')], ['={\\color{#21c45d}399}', wf(S, 8, 'three hundred ninety nine')]]} />
        <FormulaChip x={960} y={622} start={wf(S, 9, 'arithmetic sequences')}>Core Formula: Arithmetic Sequences</FormulaChip>
        <FormulaChip x={960} y={730} start={wf(S, 9, 'units digits')}>Core Formula: Units Digits</FormulaChip>
      </Win>
    </>
  );
};

// ================================================================= TIPS
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const tA = wf(S, 0, 'tip');
  const tShrink = wf(S, 0, 'remainder');
  const p = ease(f, tShrink, 30);
  const o1 = 1 - ease(f, scene.lines[1].from, 10);
  const t2 = [wf(S, 1, 'full block'), wf(S, 1, 'multiply'), wf(S, 1, 'leftovers')];
  const C3 = (x: number, tex: string, t: number, lab: string, col: string) => (
    <div style={{ position: 'absolute', left: x, top: 330, transform: `translateX(-50%) translateY(${(1 - ease(f, t, 10)) * 16}px)`, opacity: ease(f, t, 10), textAlign: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={130} />
      <div style={{ fontSize: 54, fontWeight: 900, color: col, marginTop: 14 }}>{lab}</div>
    </div>
  );
  return (
    <>
      <Say x={960} y={165} w={1700} align="center" start={tA} out={scene.lines[1].from} size={60} color={VIO} weight={900}>Pro tip 1: keep only what's asked</Say>
      <div style={{ opacity: o1 }}>
        <Tile cx={960} cy={420} w={900 - 780 * p} h={110 + 0 * p} t={p < 0.5 ? '3,461,452,808,002' : '1'} fs={p < 0.5 ? 68 : 76} ring={p < 0.5 ? AMB : VIO} fill={p < 0.5 ? '#fff' : '#eef0ff'} o={ease(f, tA + 4, 10)} />
        <Say x={960} y={520} w={1400} align="center" start={tShrink} size={56} color={AMB} weight={900}>÷ 3, keep the remainder</Say>
        <Say x={960} y={620} w={1400} align="center" start={wf(S, 0, 'tiny')} size={64} color={GRN} weight={900}>the numbers stay tiny</Say>
      </div>
      <Say x={960} y={165} w={1700} align="center" start={scene.lines[1].from + 2} size={60} color={VIO} weight={900}>Pro tip 2: a total = blocks + leftovers</Say>
      <Say x={960} y={256} w={900} align="center" start={t2[0]} size={50}>like the light in Example 1</Say>
      {C3(540, '3', t2[0], 'one block', GRN)}
      {C3(960, '\\times16', t2[1], 'number of blocks', BLU)}
      {C3(1400, '+3', t2[2], 'leftovers', AMB)}
    </>
  );
};

// ================================================================= SUMMARY
const SUM_SIG = ['A huge position', 'Something repeats', 'A rule builds each one'];
const SUM_STEPS = ['Write the first few', 'Find the repeat', 'Say WHY it repeats', 'Divide: remainder = spot'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const tSig = [wf(S, 0, 'huge'), wf(S, 0, 'something'), wf(S, 0, 'rule')];
  const tStep = [wf(S, 1, 'write'), wf(S, 1, 'find'), wf(S, 1, 'say'), wf(S, 1, 'divide')];
  const mp = (f / 14) % 6;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 690, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '16px 50px' }}>
        <div style={{ fontSize: 90, fontWeight: 900, color: VIO, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Find the Pattern</div>
        <div style={{ display: 'flex', gap: 40, marginTop: 8 }}>
          <div style={{ flex: 1, ...fadeUp(f, wf(S, 0, 'signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: GRN, letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, tSig[i], 10) }}><span style={{ color: GRN }}>● </span>{s}</div>
            ))}
          </div>
          <div style={{ flex: 1, ...fadeUp(f, wf(S, 1, 'steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 3, marginBottom: 4 }}>STEPS</div>
            {SUM_STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, tStep[i], 10) }}><span style={{ color: VIO }}>{i + 1}. </span>{s}</div>
            ))}
          </div>
          <div style={{ width: 260, opacity: ease(f, tStep[1], 12) }}>
            <svg viewBox="0 0 260 260" width={260} height={260}>
              <circle cx={130} cy={130} r={92} fill="none" stroke={C.line} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
              {Array.from({ length: 6 }, (_, k) => {
                const [x, y] = spotAt(130, 130, 92, 6, k);
                return <circle key={k} cx={x} cy={y} r={26} fill={k === 0 ? GRN : '#fff'} stroke={C.line} strokeWidth={5} />;
              })}
              {(() => {
                const [x, y] = spotAt(130, 130, 92, 6, mp);
                return <circle cx={x} cy={y} r={36} fill="none" stroke={GRN} strokeWidth={10} />;
              })()}
            </svg>
          </div>
        </div>
        <div style={{ marginTop: 26, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 56, fontWeight: 900, ...fadeUp(f, wf(S, 2, 'remainder'), 12) }}>remainder 0 = the end of a block</div>
        <div style={{ marginTop: 24, fontSize: 56, fontWeight: 900, color: C.ink, ...fadeUp(f, scene.lines[3].from, 12) }}>A pattern you can explain is a shortcut you can trust.</div>
      </div>
      <SignOff start={wf(S, 3, 'keep')} text="Keep looking!" />
    </>
  );
};

void [Chime, lineEnd, Laps, Marker, divParts];
