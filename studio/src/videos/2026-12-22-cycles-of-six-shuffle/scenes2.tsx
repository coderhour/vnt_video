import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Box, CB, CG, CO, CP, Card, Fig, G6, L, Mark, Pillx, SLATE, T, TICK, type ArrSpec, type Geo, pos, vis } from './parts';

const ar = (a: number, b: number, color: string, start: number, dur = 14): ArrSpec => ({ a, b, color, start, dur });

// ============================================================ sol2-weights
// shuffle 1->4->2->1, 3->3, 5<->6
const col6 = (k: number) => (k === 1 || k === 4 || k === 2 ? CG : k === 3 ? CO : CP);
const tagPos: Record<number, [number, number]> = { 1: [705, 175], 2: [875, 285], 3: [745, 710], 4: [665, 775], 5: [250, 650], 6: [250, 290] };

export const Weights: SceneComponent = ({ scene }) => {
  const w = (k: number) => (k === 3 ? '1' : k === 5 || k === 6 ? '\\dfrac12' : '\\dfrac13');
  const when = (k: number) => (k === 1 || k === 4 || k === 2 ? L(scene, 1, 0.15 + [1, 4, 2].indexOf(k) * 0.12) : k === 3 ? L(scene, 2, 0.05) : L(scene, 2, 0.2 + (k - 5) * 0.1));
  const arrows: ArrSpec[] = [ar(1, 4, CG, 6), ar(4, 2, CG, 12), ar(2, 1, CG, 18), ar(3, 3, CO, 24), ar(5, 6, CP, 30), ar(6, 5, CP, 36)];
  return (
    <>
      <Fig g={G6} arrows={arrows} nodeStart={(k) => k * 2} node={(k) => ({ fill: `${col6(k)}22`, stroke: col6(k) })} />
      {[1, 2, 3, 4, 5, 6].map((k) => (
        <T key={k} x={tagPos[k][0] - 24} y={tagPos[k][1] - 62} start={when(k)} tex={w(k)} size={48} color={col6(k)} />
      ))}
      <Card x={1010} y={120} w={860} start={L(scene, 0, 0.15)} color={C.violet} size={50}>
        <Tex tex={'\\text{weight}=\\dfrac{1}{\\text{length of its cycle}}'} size={50} />
      </Card>
      <T x={1010} y={330} start={L(scene, 1, 0.45)} tex={'\\dfrac13+\\dfrac13+\\dfrac13=1'} size={50} color={CG} />
      <T x={1010} y={480} start={L(scene, 2, 0.3)} tex={'\\{3\\}:\\ 1=1'} size={50} color={CO} />
      <T x={1010} y={575} start={L(scene, 2, 0.45)} tex={'\\dfrac12+\\dfrac12=1'} size={50} color={CP} />
      <Box x={1010} y={735} start={L(scene, 2, 0.6)} style={{ fontSize: 44, fontWeight: 900 }}>
        each cycle weighs 1
      </Box>
      <Box x={1010} y={790} start={L(scene, 2, 0.75)} style={{ fontSize: 46, fontWeight: 900, color: C.green }}>
        total weight = number of cycles
      </Box>
    </>
  );
};

// ============================================================ sol2-length
const factorsTex = (k: number, cancel: boolean) => {
  const parts: string[] = [];
  for (let j = 1; j < k; j++) {
    const n = 6 - j, d = 7 - j;
    parts.push(cancel ? `\\dfrac{\\cancel{${n}}}{${j >= 2 ? `\\cancel{${d}}` : d}}` : `\\dfrac{${n}}{${d}}`);
  }
  const c = 7 - k;
  parts.push(k === 1 ? '\\dfrac{1}{6}' : `\\dfrac{1}{${cancel ? `\\cancel{${c}}` : c}}`);
  return parts.join('\\cdot ');
};

const LRow: React.FC<{ k: number; x: number; y: number; label: number; start: number; cancel: number }> = ({ k, x, y, label, start, cancel }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  const showC = f >= cancel;
  return (
    <>
      <Box x={x} y={y + 40} start={label} style={{ fontSize: 44, fontWeight: 900, color: C.violet }}>length {k}</Box>
      {o > 0 && (
        <div style={{ position: 'absolute', left: x + 190, top: y, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
          <Tex tex={factorsTex(k, showC)} size={50} color={showC ? C.red : k === 1 ? C.green : C.ink} />
          {showC && <Tex tex={'=\\dfrac16'} size={50} color={C.green} />}
        </div>
      )}
    </>
  );
};

export const Length: SceneComponent = ({ scene }) => {
  const starts = [L(scene, 1, 0.25), L(scene, 2, 0.1), L(scene, 3, 0.0), L(scene, 3, 0.12), L(scene, 3, 0.24), L(scene, 3, 0.36)];
  const cancels = [-1, L(scene, 2, 0.6), L(scene, 3, 0.5), L(scene, 3, 0.6), L(scene, 3, 0.7), L(scene, 3, 0.8)];
  return (
    <>
      <Box x={130} y={126} start={L(scene, 0, 0.1)} style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>
        chance that number 1's cycle has length k
      </Box>
      {[1, 2, 3, 4, 5, 6].map((k) => (
        <LRow key={k} k={k} x={k <= 3 ? 70 : 990} y={230 + ((k - 1) % 3) * 190} label={L(scene, 0, 0.3 + k * 0.08)} start={starts[k - 1]} cancel={k === 1 ? 99999 : cancels[k - 1]} />
      ))}
    </>
  );
};

// ============================================================ sol2-total
const H6 = '1+\\dfrac12+\\dfrac13+\\dfrac14+\\dfrac15+\\dfrac16';
export const Total: SceneComponent = ({ scene }) => (
  <>
    <Box x={130} y={135} start={L(scene, 0, 0.1)} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>average weight of number 1</Box>
    <T x={130} y={190} start={L(scene, 0, 0.35)} tex={`\\dfrac16\\left(${H6}\\right)`} size={56} />
    <Box x={130} y={385} start={L(scene, 1, 0.05)} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>all 6 numbers are alike: times 6</Box>
    <T x={130} y={440} start={L(scene, 1, 0.2)} end={L(scene, 1, 0.5)} tex={`6\\cdot\\dfrac16\\left(${H6}\\right)`} size={56} />
    <T x={130} y={440} start={L(scene, 1, 0.5)} tex={`\\textcolor{#dc2626}{\\cancel{6}\\cdot\\dfrac{1}{\\cancel{6}}}\\left(${H6}\\right)`} size={56} />
    <T x={130} y={630} start={L(scene, 1, 0.8)} tex={'=\\dfrac{49}{20}'} size={64} color={C.green} />
    <Card x={780} y={640} w={1080} start={L(scene, 2, 0.15)} color={C.violet} size={50}>
      count groups → follow one member
    </Card>
  </>
);

// ============================================================ traps
const BARS = [120, 274, 225, 85, 15, 1];
const barX = (i: number) => 300 + i * 230;

const Chart: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; s: number; e: number }> = ({ scene, s, e }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  const base = 700;
  const sc = 1.35;
  const mx = barX(0) + 75 + 1.45 * 230;
  const hi = ease(f, L(scene, 2, 0.6), 10);
  const mk = ease(f, L(scene, 3, 0.2), 14);
  return (
    <div style={{ opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={250} y1={base} x2={1560} y2={base} stroke={C.line} strokeWidth={5} />
        {BARS.map((v, i) => {
          const p = ease(f, L(scene, 2, 0.15 + i * 0.07), 18);
          const h = v * sc * p;
          const is2 = i === 1;
          return (
            <g key={i}>
              <rect x={barX(i)} y={base - h} width={150} height={h} rx={10} fill={is2 ? `rgba(239,67,67,${0.45 + 0.4 * hi})` : '#c9cfdd'} stroke={is2 && hi > 0.5 ? C.red : 'none'} strokeWidth={6} />
              {p > 0.6 && <text x={barX(i) + 75} y={base - h - 14} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>{v}</text>}
              <text x={barX(i) + 75} y={base + 52} textAnchor="middle" fontSize={50} fontWeight={800} fill={C.muted}>{i + 1}</text>
            </g>
          );
        })}
        <line x1={mx} y1={170} x2={mx} y2={base} stroke={C.violet} strokeWidth={7} strokeDasharray="14 10" opacity={mk} />
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: base + 70, textAlign: 'center', fontSize: 40, fontWeight: 700, color: C.muted, opacity: 0.9 }}>number of cycles (720 shuffles)</div>
      {hi > 0 && <div style={{ position: 'absolute', left: barX(1) - 50, top: 215, width: 200, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 38, fontWeight: 900, color: C.red, opacity: hi }}>most likely</div>}
      {mk > 0 && (
        <div style={{ position: 'absolute', left: mx + 22, top: 150, width: 420, textAlign: 'left', opacity: mk }}>
          <Tex tex={'\\dfrac{49}{20}'} size={58} color={C.violet} />
          <span style={{ fontSize: 40, fontWeight: 900, color: C.violet, marginLeft: 8 }}>average</span>
        </div>
      )}
    </div>
  );
};

const Dots: React.FC<{ x: number; y: number; n: number; r?: number; color: string; start: number }> = ({ x, y, n, r = 16, color, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const R = n === 1 ? 0 : n === 2 ? 26 : 22 + n * 5;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        return <circle key={i} cx={x + R * Math.cos(a)} cy={y + R * Math.sin(a)} r={r} fill={color} />;
      })}
    </g>
  );
};

const SIZE_COL = [CG, CP, CO, CB, '#e0529c', '#14b8c4'];

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e0 = L(scene, 2, 0), e2 = L(scene, 4, 0), e4 = L(scene, 5, 0);
  const x = ease(f, L(scene, 4, 0.35), 10);
  return (
    <>
      {/* E */}
      <Pillx x={130} y={150} start={L(scene, 0, 0.1)} end={e0} color={C.red}>Choice E: 7/2</Pillx>
      <Box x={130} y={265} start={L(scene, 0, 0.5)} end={e0} style={{ fontSize: 50, fontWeight: 800 }}>
        = the average <b style={{ color: C.red }}>LENGTH</b> of number 1's cycle
      </Box>
      <T x={130} y={390} start={L(scene, 1, 0.1)} end={e0} tex={'\\dfrac{1+2+3+4+5+6}{6}=\\dfrac{21}{6}=\\dfrac72'} size={66} />
      <Box x={130} y={580} start={L(scene, 1, 0.6)} end={e0} style={{ fontSize: 50, fontWeight: 900, color: C.red }}>
        a different question: not the number of cycles
      </Box>
      {/* A */}
      <Pillx x={130} y={150} start={L(scene, 2, 0.05)} end={e2} color={C.red}>Choice A: 2</Pillx>
      <Chart scene={scene} s={L(scene, 2, 0.05)} e={e2} />
      {/* D */}
      <Pillx x={130} y={150} start={L(scene, 4, 0.05)} end={e4} color={C.red}>Choice D: 3</Pillx>
      <Box x={130} y={260} start={L(scene, 4, 0.1)} end={e4} style={{ fontSize: 48, fontWeight: 800 }}>3 pairs?</Box>
      <Box x={130} y={560} start={L(scene, 4, 0.5)} end={e4} style={{ fontSize: 48, fontWeight: 800 }}>real cycle sizes: 1 up to 6</Box>
      {f >= L(scene, 4, 0) && f < e4 + 10 && (
        <div style={{ opacity: vis(f, L(scene, 4, 0.1), e4) }}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={150 + i * 330} y={340} width={230} height={90} rx={45} fill="none" stroke={SLATE} strokeWidth={6} />
                <circle cx={150 + i * 330 + 70} cy={385} r={22} fill={CYC3[i]} />
                <circle cx={150 + i * 330 + 160} cy={385} r={22} fill={CYC3[i]} />
              </g>
            ))}
            <g opacity={x}>
              <line x1={120} y1={320} x2={1100} y2={450} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
              <line x1={1100} y1={320} x2={120} y2={450} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
            </g>
            {SIZE_COL.map((c, i) => <Dots key={i} x={220 + i * 270} y={700} n={i + 1} color={c} start={L(scene, 4, 0.5 + i * 0.06)} />)}
          </svg>
          {SIZE_COL.map((c, i) => (
            <Box key={i} x={220 + i * 270 - 40} y={760} w={80} align="center" start={L(scene, 4, 0.55 + i * 0.06)} end={e4} style={{ fontSize: 50, fontWeight: 900, color: c }}>{i + 1}</Box>
          ))}
        </div>
      )}
      {/* C */}
      <Pillx x={130} y={150} start={L(scene, 5, 0.05)} color={C.red}>Choice C: 5/2</Pillx>
      <T x={130} y={280} start={L(scene, 5, 0.15)} tex={'\\dfrac52=\\dfrac{50}{20}'} size={64} />
      <T x={130} y={510} start={L(scene, 5, 0.45)} tex={'\\dfrac{50}{20}-\\dfrac{49}{20}=\\dfrac{1}{20}'} size={58} color={C.red} />
      <Box x={130} y={720} start={L(scene, 5, 0.7)} style={{ fontSize: 52, fontWeight: 900, color: C.red }}>
        1/20 too big
      </Box>
    </>
  );
};
const CYC3 = [CG, CP, CO];
void [CB, pos];

// ============================================================ variant (1..4)
const G4: Geo = { cx: 520, cy: 470, R: 220, nr: 46, n: 4, a0: -135 };
const v4 = (k: number) => (k === 3 ? CO : CG);
const demo4 = (st: number): ArrSpec[] => [ar(1, 2, CG, st), ar(2, 4, CG, st + 6), ar(4, 1, CG, st + 12), ar(3, 3, CO, st + 18)];

export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G4} arrows={demo4(L(scene, 0, 0.3))} nodeStart={(k) => k * 3} />
    <Card x={1000} y={200} w={860} start={L(scene, 0, 0.1)} color={C.violet} size={58}>
      <div style={{ fontSize: 46 }}>Shuffle just 1, 2, 3, 4 at random</div>
      <div style={{ fontSize: 52, fontWeight: 900, marginTop: 8 }}>expected cycles = <span style={{ color: C.violet }}>?</span></div>
    </Card>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G4} arrows={demo4(0)} />
    <Card x={960} y={120} w={900} start={0} color={C.violet} size={54}>
      Shuffle 1, 2, 3, 4: expected cycles = <span style={{ color: C.violet }}>?</span>
    </Card>
    <Countdown scene={scene} seconds={5} x={1420} y={640} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const counts = [4, 3, 2, 1];
  const fr = ['\\dfrac14', '\\dfrac13', '\\dfrac12', '1'];
  return (
    <>
      <Fig g={G4} arrows={demo4(-999)} node={(k) => ({ fill: `${v4(k)}22`, stroke: v4(k) })} />
      <Box x={1010} y={110} start={L(scene, 0, 0.05)} style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>free targets at each step</Box>
      {counts.map((c, i) => (
        <Box key={c} x={1010 + i * 190} y={165} start={L(scene, 0, 0.15 + i * 0.1)} style={{ width: 160, textAlign: 'center', fontSize: 62, fontWeight: 900 }}>{c}</Box>
      ))}
      {fr.map((t, i) => (
        <Box key={i} x={1010 + i * 190} y={245} start={L(scene, 0, 0.45 + i * 0.12)} style={{ width: 160, textAlign: 'center' }}>
          <Tex tex={t} size={58} color={C.violet} />
        </Box>
      ))}
      <T x={1010} y={430} start={L(scene, 1, 0.1)} tex={'\\dfrac{3+4+6+12}{12}'} size={58} />
      <T x={1010} y={610} start={L(scene, 1, 0.5)} tex={'=\\dfrac{25}{12}'} size={70} color={C.green} />
      <Mark x={1450} y={680} start={L(scene, 1, 0.7)} size={80} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Box x={110} y={170} start={L(scene, 0, 0.05)} end={l1} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>1,000,000 numbers shuffled:</Box>
      <T x={110} y={270} start={L(scene, 0, 0.3)} end={l1} tex={'1+\\dfrac12+\\dfrac13+\\cdots+\\dfrac{1}{1{,}000{,}000}\\approx 14.39'} size={62} />
      <Box x={110} y={470} start={L(scene, 0, 0.7)} end={l1} style={{ fontSize: 58, fontWeight: 900, color: C.green }}>just over 14 loops on average</Box>
      <Card x={160} y={190} w={1600} start={l1 + 6} color={C.violet} size={56}>
        add each step's chance of closing a loop
      </Card>
      <Card x={160} y={400} w={1600} start={l1 + 20} color={CG} size={56}>
        weigh each member <Tex tex={'\\dfrac{1}{\\text{group size}}'} size={60} />
      </Card>
      <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void [G6, CP];
