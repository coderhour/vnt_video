import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-no-lost-values';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLUE = C.blue;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const nrm = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};

// ---------- small helpers ----------

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

const Letter: React.FC<{ x: number; y: number; start: number; ch: string; color?: string }> = ({ x, y, start, ch, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>
      {ch}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 44, fontWeight: 800, ...fadeUp(f, start) }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      {children}
    </div>
  );
};

// ---------- arrows ----------

const Arr: React.FC<{ A: Pt; B: Pt; ctrl?: Pt; r1?: number; r2?: number; p?: number; color: string; sw?: number; hs?: number; glow?: number; dash?: boolean; o?: number }> = ({
  A, B, ctrl, r1 = 44, r2 = 44, p = 1, color, sw = 7, hs = 24, glow = 0, dash, o = 1,
}) => {
  if (p <= 0 || o <= 0) return null;
  const c: Pt = ctrl ?? [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const u1 = nrm([c[0] - A[0], c[1] - A[1]]);
  const u2 = nrm([B[0] - c[0], B[1] - c[1]]);
  const S: Pt = [A[0] + u1[0] * r1, A[1] + u1[1] * r1];
  const tip: Pt = [B[0] - u2[0] * r2, B[1] - u2[1] * r2];
  const base: Pt = [tip[0] - u2[0] * hs, tip[1] - u2[1] * hs];
  const d = `M ${S[0]} ${S[1]} Q ${c[0]} ${c[1]} ${base[0]} ${base[1]}`;
  const head = `${tip[0]},${tip[1]} ${base[0] - u2[1] * hs * 0.55},${base[1] + u2[0] * hs * 0.55} ${base[0] + u2[1] * hs * 0.55},${base[1] - u2[0] * hs * 0.55}`;
  const ho = clamp01((p - 0.8) / 0.2);
  return (
    <g opacity={o}>
      {glow > 0 && <path d={d} fill="none" stroke={AMB} strokeWidth={sw * 2.6} strokeLinecap="round" opacity={0.55 * glow} />}
      {glow > 0 && <polygon points={head} fill={AMB} stroke={AMB} strokeWidth={sw * 1.6} strokeLinejoin="round" opacity={0.55 * glow * ho} />}
      {dash ? (
        <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray="16 12" opacity={p} />
      ) : (
        <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      )}
      <polygon points={head} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={dash ? p : ho} />
    </g>
  );
};

// ---------- the three-row ladder: x -> f(x) -> f(f(x)) ----------

const LY = { A: 190, B: 420, C: 650 };
const lx = (j: number, n: number) => (n === 4 ? 360 + j * 180 : 300 + j * 180);

type LadderProps = {
  fn: number[]; // fn[i] = f(i+1)
  pA?: number[]; // first-step arrow progress per x
  pB?: number[]; // second-step arrow progress per value
  showC?: number; // opacity of row C
  glowA?: number[];
  glowB?: number[];
  ghost?: number; // dashed "a value too" connectors from C back up to B
  lostP?: number; // red flash on the lost value
  labels?: number;
  o?: number;
  s?: number;
  ox?: number;
  oy?: number;
  ringB?: number[]; // amber ring per B disc
  ringA?: number[];
};

const Ladder: React.FC<LadderProps> = ({ fn, pA, pB, showC = 1, glowA, glowB, ghost = 0, lostP = 0, labels = 1, o = 1, s = 1, ox = 0, oy = 0, ringA, ringB }) => {
  const n = fn.length;
  const pa = pA ?? fn.map(() => 1);
  const pb = pB ?? fn.map(() => 0);
  const values = new Set(fn.map((v) => v - 1));
  const img = new Set([...values].map((j) => fn[j] - 1));
  const lost = [...values].filter((j) => !img.has(j));
  const litB = range(n).map((j) => Math.max(0, ...fn.map((v, i) => (v - 1 === j ? clamp01((pa[i] - 0.7) / 0.3) : 0))));
  const hitC = range(n).map((k) => Math.max(0, ...[...values].map((j) => (fn[j] - 1 === k ? clamp01((pb[j] - 0.7) / 0.3) : 0))));
  const P = (row: 'A' | 'B' | 'C', j: number): Pt => [lx(j, n), LY[row]];
  const texts: [string, number, number][] = [['x', 40, LY.A], ['f(x)', 40, LY.B], ['f(f(x))', 40, LY.C]];
  return (
    <g opacity={o} transform={`translate(${ox} ${oy}) scale(${s})`}>
      {labels > 0 && (
        <g opacity={labels}>
          {texts.map(([t, x, y], k) => (
            <text key={k} x={x} y={y} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={50} dominantBaseline="central" opacity={k === 2 ? showC : 1} fontStyle={k > 0 ? 'italic' : 'normal'}>
              {t}
            </text>
          ))}
        </g>
      )}
      {fn.map((v, i) => (
        <Arr key={`a${i}`} A={P('A', i)} B={P('B', v - 1)} p={pa[i]} color={VIO} sw={6} hs={22} glow={glowA ? glowA[i] : 0} />
      ))}
      <g opacity={showC}>
        {[...values].map((j) => (
          <Arr key={`b${j}`} A={P('B', j)} B={P('C', fn[j] - 1)} p={pb[j]} color={BLUE} sw={6} hs={22} glow={glowB ? glowB[j] : 0} />
        ))}
        {ghost > 0 &&
          [...img].map((k) => (
            <Arr key={`g${k}`} A={P('C', k)} B={P('B', k)} dash color={AMB} sw={5} hs={18} p={ghost * hitC[k]} />
          ))}
      </g>
      {range(n).map((j) => {
        const isLost = lost.includes(j);
        const lp = isLost ? lostP : 0;
        const [bx, by] = P('B', j);
        const [cx, cy] = P('C', j);
        return (
          <g key={`d${j}`}>
            <circle cx={P('A', j)[0]} cy={LY.A} r={40} fill={C.card} stroke={C.muted} strokeWidth={5} />
            <text x={P('A', j)[0]} y={LY.A + 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">{j + 1}</text>
            {ringA && ringA[j] > 0 && <circle cx={P('A', j)[0]} cy={LY.A} r={52} fill="none" stroke={AMB} strokeWidth={7} opacity={ringA[j]} />}
            <circle cx={bx} cy={by} r={40} fill={C.card} stroke={C.muted} strokeWidth={5} />
            <circle cx={bx} cy={by} r={40} fill={GREEN} stroke={GREEN} strokeWidth={5} opacity={litB[j] * (1 - lp)} />
            <circle cx={bx} cy={by} r={40} fill={RED} stroke={RED} strokeWidth={5} opacity={lp} />
            <text x={bx} y={by + 2} fill={litB[j] > 0.5 ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">{j + 1}</text>
            {ringB && ringB[j] > 0 && <circle cx={bx} cy={by} r={52} fill="none" stroke={AMB} strokeWidth={7} opacity={ringB[j]} />}
            <g opacity={showC}>
              <circle cx={cx} cy={cy} r={40} fill={C.card} stroke={lp > 0 ? RED : C.muted} strokeWidth={5} strokeDasharray={lp > 0 ? '10 8' : undefined} />
              <circle cx={cx} cy={cy} r={40} fill={GREEN} stroke={GREEN} strokeWidth={5} opacity={hitC[j]} />
              <text x={cx} y={cy + 2} fill={hitC[j] > 0.5 ? '#fff' : lp > 0 ? RED : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">{j + 1}</text>
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** The two counters of the right panel: different values of f(x) and f(f(x)). */
const Counters: React.FC<{ x?: number; y?: number; n1: number; n2: number; s1: number; s2: number; verdict?: 'pass' | 'fail'; sv?: number; end?: number }> = ({ x = 1180, y = 150, n1, n2, s1, s2, verdict, sv = 0, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ opacity: o }}>
      <Words x={x} y={y} start={s1 - 8} w={700} size={42} color={C.muted}>different values</Words>
      <Tx x={x} y={y + 60} start={s1} tex={`f(x)\\ \\to\\ ${n1}`} size={72} color={GREEN} />
      <Tx x={x} y={y + 170} start={s2} tex={`f(f(x))\\ \\to\\ ${n2}`} size={72} color={verdict === 'fail' || n2 < n1 ? RED : GREEN} />
      {verdict === 'pass' && <Check x={x} y={y + 300} start={sv}>passes!</Check>}
      {verdict === 'fail' && <Cross x={x} y={y + 300} start={sv}>fails!</Cross>}
    </div>
  );
};

// ---------- the loops-and-tails graph ----------

const GN: Pt[] = [[520, 260], [780, 260], [650, 480], [300, 170], [900, 560]]; // nodes 1..5
const GF = [2, 3, 1, 1, 3];
const CEN: Pt = [650, 333];
const gCtrl = (i: number): Pt | undefined => {
  if (i >= 3) return undefined;
  const A = GN[i];
  const B = GN[GF[i] - 1];
  const m: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const u = nrm([m[0] - CEN[0], m[1] - CEN[1]]);
  return [m[0] + u[0] * 60, m[1] + u[1] * 60];
};
const qpt = (A: Pt, B: Pt, c: Pt, t: number): Pt => [(1 - t) * (1 - t) * A[0] + 2 * (1 - t) * t * c[0] + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * (1 - t) * t * c[1] + t * t * B[1]];

type GraphProps = { p?: number[]; loopGlow?: number; tailGlow?: number; dot?: number; loopTint?: number; tailTint?: number; redP?: number; redEnd?: number; big?: boolean };
const Graph: React.FC<GraphProps> = ({ p, loopGlow = 0, tailGlow = 0, dot = -1, loopTint = 0, tailTint = 0, redP = 0, redEnd = 0, big }) => {
  const pa = p ?? [1, 1, 1, 1, 1];
  const sw = big ? 11 : 8;
  const ro = redP * (1 - redEnd);
  return (
    <g>
      {range(5).map((i) => (
        <Arr key={i} A={GN[i]} B={GN[GF[i] - 1]} ctrl={gCtrl(i)} p={pa[i]} color={i < 3 ? VIO : '#5fae96'} sw={sw} hs={big ? 34 : 26} glow={i < 3 ? loopGlow : tailGlow} />
      ))}
      <Arr A={GN[3]} B={GN[4]} ctrl={[330, 640]} dash color={RED} sw={sw} hs={26} p={ro} />
      {ro > 0.9 && (
        <g transform="translate(465 502)">
          <circle r={30} fill={RED} stroke="#fff" strokeWidth={4} />
          <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
      {GN.map((n, i) => (
        <g key={i}>
          <circle cx={n[0]} cy={n[1]} r={44} fill={C.card} stroke={C.muted} strokeWidth={6} />
          {i < 3 && <circle cx={n[0]} cy={n[1]} r={44} fill={VIO} opacity={0.16 * loopTint} />}
          {i >= 3 && <circle cx={n[0]} cy={n[1]} r={44} fill={AMB} opacity={0.28 * tailTint} />}
          {i >= 3 && tailGlow > 0 && <circle cx={n[0]} cy={n[1]} r={56} fill="none" stroke={AMB} strokeWidth={7} opacity={tailGlow} />}
          <text x={n[0]} y={n[1] + 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
        </g>
      ))}
      {dot >= 0 &&
        (() => {
          const u = dot * 3;
          const seg = Math.floor(u) % 3;
          const t = u - Math.floor(u);
          const A = GN[seg];
          const B = GN[GF[seg] - 1];
          const pt = qpt(A, B, gCtrl(seg)!, t);
          return <circle cx={pt[0]} cy={pt[1]} r={16} fill={AMB} stroke="#fff" strokeWidth={4} />;
        })()}
    </g>
  );
};

// ---------- scenes ----------

const G0 = [2, 3, 1, 1, 3]; // generic passing function (the loops-and-tails one)
const PASSF = [2, 1, 1, 2, 2];
const FAILF = [2, 3, 3, 3, 3];
const ALL4 = [4, 4, 4, 4, 4];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pa = range(5).map((i) => ease(f, 2 + i * 4, 14));
  const pb = [0, 0, 0, ease(f, 26, 16), 0];
  return (
    <>
      <Stage>
        <Ladder fn={ALL4} pA={pa} pB={pb} showC={ease(f, 20, 8)} />
      </Stage>
      <Counters n1={1} n2={1} s1={at(scene, 0, 0.3)} s2={at(scene, 0, 0.5)} verdict="pass" sv={at(scene, 0, 0.75)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [at(scene, 4, 0.05), at(scene, 4, 0.55), at(scene, 5, 0.05), at(scene, 5, 0.55), at(scene, 6, 0.05)];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, background: C.card, borderRadius: 32, padding: '30px 50px', fontSize: 56, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div>
          How many functions <Tex tex={'f:\\{1,2,3,4,5\\}\\to\\{1,2,3,4,5\\}'} size={56} /> have this property?
        </div>
        <div>
          The list <Mark on={at(scene, 2, 0.1)}><Tex tex={'f(f(1)),\\,f(f(2)),\\,\\ldots,\\,f(f(5))'} size={56} /></Mark>
        </div>
        <div>
          has as many different values as{' '}
          <Mark on={at(scene, 3, 0.4)}><Tex tex={'f(1),\\,f(2),\\,\\ldots,\\,f(5)'} size={56} /></Mark>
        </div>
      </div>
      <Choices x={100} y={580} start={(i) => cs[i]} items={['120', '196', '1185', '1305', '3125']} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pa = range(5).map((i) => ease(f, at(scene, 0, 0.1) + i * 12, 16));
  return (
    <>
      <Stage>
        <Ladder fn={G0} pA={pa} showC={0} />
      </Stage>
      <Words x={1180} y={190} start={at(scene, 0, 0.3)} w={700} size={50} color={C.muted}>each x gets one output</Words>
      <Card x={1160} y={330} w={720} h={130} start={at(scene, 1, 0.05)} border={GREEN} />
      <div style={{ position: 'absolute', left: 1190, top: 352, fontSize: 54, fontWeight: 700, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <Mark on={at(scene, 1, 0.2)}>different values</Mark>
      </div>
      <Pill x={1180} y={520} color={VIO} style={fadeUp(f, at(scene, 1, 0.5))}>second step: lose none</Pill>
    </>
  );
};

const Pause = (n: 4 | 5, text: React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 54, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {text}
      </div>
      {withChoices && (
        <div style={{ position: 'absolute', left: 100, top: 560, width: 1000, display: 'flex', flexWrap: 'wrap', gap: 20, ...fadeUp(f, 10) }}>
          {['120', '196', '1185', '1305', '3125'].map((c, i) => (
            <div key={c} style={{ background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          ))}
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
    </>
  );
};

const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t7 = at(scene, 7, 0);
  const t8 = at(scene, 8, 0);
  const t9 = at(scene, 9, 0);
  const stage = f >= t9 ? 3 : f >= t8 ? 2 : f >= t7 ? 1 : 0;
  const fn = [G0, PASSF, FAILF, PASSF][stage];
  const t0 = [0, t7, t8, t9][stage];
  let pA: number[];
  let pB: number[];
  let showC: number;
  if (stage === 0) {
    pA = range(5).map((i) => ease(f, 4 + i * 6, 16));
    pB = range(5).map((j) => (j === 1 ? ease(f, at(scene, 2, 0.4), 18) : ease(f, at(scene, 4, 0.1) + j * 10, 18)));
    showC = ease(f, at(scene, 2, 0.2), 12);
  } else {
    pA = range(5).map((i) => ease(f, t0 + i * 4, 14));
    pB = range(5).map((j) => ease(f, t0 + 30 + j * 5, 16));
    showC = ease(f, t0 + 24, 10);
  }
  const lostP = stage === 2 ? Math.max(0, Math.sin(clamp01((f - t0 - 70) / 40) * Math.PI * 3)) * 0.4 + 0.6 * ease(f, t0 + 70, 10) : 0;
  const glowA = range(5).map((i) => (stage === 0 && i === 0 ? ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 2, 0.1), 10)) : 0));
  const glowB = range(5).map((j) => (stage === 0 && j === 1 ? ease(f, at(scene, 2, 0.4), 10) * (1 - ease(f, at(scene, 3, 0), 10)) : 0));
  const ghost = stage === 0 ? ease(f, at(scene, 5, 0.3), 14) * (1 - ease(f, t7 - 8, 8)) : stage === 3 ? ease(f, t0 + 40, 14) : 0;
  const ringA = range(5).map((i) => (stage === 0 && i === 0 ? ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 3, 0), 10)) : 0));
  const ringB = range(5).map((j) => (stage === 0 && j === 1 ? ease(f, at(scene, 1, 0.5), 10) * (1 - ease(f, at(scene, 3, 0), 10)) : 0));
  const end6 = t7 - 6;
  const cStart = stage === 3 ? t9 - 100 : t0 + 52;
  return (
    <>
      <Stage>
        <Ladder fn={fn} pA={pA} pB={pB} showC={showC} glowA={glowA} glowB={glowB} ghost={ghost} lostP={lostP} ringA={ringA} ringB={ringB} />
      </Stage>
      {stage === 0 && (
        <>
          <Tx x={1180} y={170} start={at(scene, 0, 0.45)} end={end6} tex={'k\\text{ values}'} size={64} color={GREEN} />
          <Tx x={348} y={118} start={at(scene, 1, 0.3)} end={at(scene, 3, 0)} tex="x" size={52} color={AMB} />
          <Tx x={528} y={346} start={at(scene, 1, 0.55)} end={at(scene, 3, 0)} tex="y" size={52} color={AMB} />
          <Words x={1180} y={300} start={at(scene, 2, 0.5)} end={at(scene, 6, 0)} w={700} size={46} color={BLUE}>second list = f(values)</Words>
          <Tx x={1180} y={420} start={at(scene, 3, 0.2)} end={at(scene, 6, 0)} tex={'k\\ \\text{in}\\ \\Rightarrow\\ \\text{at most}\\ k\\ \\text{out}'} size={50} />
          <Words x={1180} y={540} start={at(scene, 4, 0.25)} end={at(scene, 6, 0)} w={700} size={46} color={GREEN}>k different places</Words>
          <Words x={1180} y={620} start={at(scene, 5, 0.15)} end={at(scene, 6, 0)} w={700} size={46} color={AMB}>and they are values too</Words>
          <Card x={1160} y={300} w={720} h={300} start={at(scene, 6, 0.1)} end={end6} border={GREEN} />
          <Words x={1520} y={350} start={at(scene, 6, 0.2)} end={end6} w={660} size={68} color={GREEN} weight={900} align="center">f shuffles its values!</Words>
        </>
      )}
      {stage > 0 && (
        <Counters n1={2} n2={stage === 2 ? 1 : 2} s1={cStart} s2={cStart + 14} verdict={stage === 2 ? 'fail' : 'pass'} sv={cStart + 30} />
      )}
      {stage === 2 && f > t0 + 70 && <Words x={480} y={700} start={t0 + 70} w={300} size={46} color={RED} align="center">lost!</Words>}
      {stage === 1 && <Words x={1180} y={540} start={t0 + 60} w={700} size={46} color={C.muted}>f swaps the values 1 and 2</Words>}
      {stage === 2 && <Words x={1180} y={540} start={t0 + 60} w={700} size={46} color={C.muted}>both values land on 3</Words>}
      {stage === 3 && <Words x={1180} y={540} start={t0 + 50} w={700} size={46} color={C.muted}>every value comes back</Words>}
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = { lab: 110, pick: 330, shuf: 480, oth: 670, tot: 1030 };
  const RY = (i: number) => 225 + i * 92;
  const rows = [
    { lab: '1 value', pick: '5', shuf: '1', oth: '1', tot: '5\\cdot1\\cdot1=5', c: at(scene, 1, 0.1) },
    { lab: '2 values', pick: '10', shuf: '2', oth: '2\\cdot2\\cdot2=8', tot: '10\\cdot2\\cdot8=160', c: at(scene, 2, 0.1) },
    { lab: '3 values', pick: '10', shuf: '6', oth: '3\\cdot3=9', tot: '10\\cdot6\\cdot9=540', c: at(scene, 5, 0.05) },
    { lab: '4 values', pick: '5', shuf: '24', oth: '4', tot: '5\\cdot24\\cdot4=480', c: at(scene, 7, 0.05) },
    { lab: '5 values', pick: '1', shuf: '120', oth: '\\text{--}', tot: '1\\cdot120=120', c: at(scene, 8, 0.1) },
  ];
  // when each cell of row 2 shows
  const r2 = { pick: at(scene, 2, 0.35), shuf: at(scene, 2, 0.75), oth: at(scene, 4, 0.05), tot: at(scene, 4, 0.6) };
  const cell = (i: number, key: 'pick' | 'shuf' | 'oth' | 'tot') => {
    const r = rows[i];
    if (i === 1) return r2[key];
    if (i === 2) return key === 'pick' ? at(scene, 5, 0.1) : key === 'shuf' ? at(scene, 5, 0.3) : key === 'oth' ? at(scene, 5, 0.55) : at(scene, 6, 0.1);
    return r.c + (key === 'pick' ? 4 : key === 'shuf' ? 14 : key === 'oth' ? 24 : 34);
  };
  const inset = ease(f, at(scene, 3, 0.1), 10) * (1 - ease(f, at(scene, 5, 0), 10));
  const swap = ease(f, at(scene, 3, 0.15), 16);
  const opts = ease(f, at(scene, 3, 0.45), 20);
  const ins: Pt[] = [[1590, 300], [1790, 300]];
  const oth: Pt[] = [[1560, 500], [1690, 500], [1820, 500]];
  return (
    <>
      <Card x={80} y={160} w={1370} h={62} start={at(scene, 0, 0.1)} fill="rgba(123,97,255,0.08)" />
      {[['values', X.lab], ['pick', X.pick], ['shuffle', X.shuf], ['others point', X.oth], ['total', X.tot]].map(([t, x]) => (
        <Words key={t as string} x={x as number} y={166} start={at(scene, 0, 0.2)} w={300} size={40} color={VIO}>{t}</Words>
      ))}
      {rows.map((r, i) => (
        <div key={i}>
          <Card x={80} y={RY(i) - 4} w={1370} h={84} start={r.c - 3} />
          <Words x={X.lab} y={RY(i) + 12} start={r.c} size={44} w={250} color={C.muted}>{r.lab}</Words>
          <Tx x={X.pick} y={RY(i) + 4} start={cell(i, 'pick')} tex={r.pick} size={52} />
          <Tx x={X.shuf} y={RY(i) + 4} start={cell(i, 'shuf')} tex={r.shuf} size={52} color={VIO} />
          <Tx x={X.oth} y={RY(i) + 4} start={cell(i, 'oth')} tex={r.oth} size={52} color={BLUE} />
          <Tx x={X.tot} y={RY(i) + 4} start={cell(i, 'tot')} tex={r.tot} size={52} color={GREEN} />
        </div>
      ))}
      {inset > 0.01 && (
        <div style={{ opacity: inset }}>
          <div style={{ position: 'absolute', left: 1490, top: 170, width: 390, height: 440, background: C.card, borderRadius: 24, boxShadow: '0 6px 22px rgba(30,40,80,0.07)' }} />
          <Stage>
            {oth.flatMap((o, i) => ins.map((v, j) => <Arr key={`${i}${j}`} A={o} B={v} r1={32} r2={36} p={opts} color={VIO} sw={4} hs={16} />))}
            <Arr A={ins[0]} B={ins[1]} ctrl={[1690, 235]} r1={38} r2={38} p={swap} color={GREEN} sw={6} hs={18} />
            <Arr A={ins[1]} B={ins[0]} ctrl={[1690, 365]} r1={38} r2={38} p={swap} color={GREEN} sw={6} hs={18} />
            {ins.map((v, i) => (
              <g key={i}>
                <circle cx={v[0]} cy={v[1]} r={36} fill={GREEN} />
                <text x={v[0]} y={v[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
              </g>
            ))}
            {oth.map((v, i) => (
              <g key={i}>
                <circle cx={v[0]} cy={v[1]} r={32} fill={C.card} stroke={C.muted} strokeWidth={5} />
                <text x={v[0]} y={v[1] + 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">{i + 3}</text>
              </g>
            ))}
          </Stage>
        </div>
      )}
      <Tx x={110} y={700} start={at(scene, 9, 0.35)} tex={'5+160+540+480+120'} size={62} />
      <Tx x={1010} y={696} start={at(scene, 10, 0.1)} tex={'=1305'} size={72} color={GREEN} />
      <Answer x={1660} y={640} value="D" start={at(scene, 10, 0.95) - 14} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = range(5).map((i) => ease(f, at(scene, 0, 0.15) + i * 18, 18));
  const loopGlow = ease(f, at(scene, 1, 0.05), 12) * (1 - ease(f, at(scene, 2, 0.1), 12));
  const tailGlow = ease(f, at(scene, 2, 0.1), 12) * (1 - ease(f, at(scene, 3, 0), 12));
  const loopTint = ease(f, at(scene, 1, 0.05), 12);
  const tailTint = ease(f, at(scene, 2, 0.1), 12);
  const dot = f >= at(scene, 1, 0.1) && f < at(scene, 2, 0) ? (f - at(scene, 1, 0.1)) / 90 : -1;
  const redP = ease(f, at(scene, 3, 0.15), 14);
  const redEnd = ease(f, at(scene, 4, 0), 10);
  const Y = [260, 350, 440, 530, 620];
  const R = [
    { lab: '0 tails', tex: '120=5!', s: at(scene, 5, 0.15) },
    { lab: '1 tail', tex: '5\\times24\\times4', s: at(scene, 6, 0.1), full: '5\\times24\\times4=480', fs: at(scene, 7, 0.05) },
    { lab: '2 tails', tex: '540', s: at(scene, 7, 0.45), faint: true },
    { lab: '3 tails', tex: '160', s: at(scene, 7, 0.55), faint: true },
    { lab: '4 tails', tex: '5', s: at(scene, 7, 0.65), faint: true },
  ];
  return (
    <>
      <Stage>
        <Graph p={p} loopGlow={loopGlow} tailGlow={tailGlow} loopTint={loopTint} tailTint={tailTint} dot={dot} redP={redP} redEnd={redEnd} />
      </Stage>
      <Words x={205} y={225} start={at(scene, 2, 0.15)} end={at(scene, 4, 0)} w={160} size={40} color={AMB}>tail</Words>
      <Words x={965} y={532} start={at(scene, 2, 0.2)} end={at(scene, 4, 0)} w={160} size={40} color={AMB}>tail</Words>
      <Words x={250} y={650} start={at(scene, 3, 0.2)} end={at(scene, 4, 0.0)} w={900} size={46} color={RED}>value 5 lost after two steps</Words>
      <Pill x={150} y={690} color={VIO} style={{ ...fadeUp(f, at(scene, 8, 0.2)), fontSize: 38 }}>use it when f is applied again and again</Pill>
      <Card x={1090} y={165} w={790} h={80} start={at(scene, 4, 0.2)} fill="rgba(123,97,255,0.08)" />
      <Words x={1130} y={180} start={at(scene, 4, 0.3)} w={260} size={42} color={VIO}>tails</Words>
      <Words x={1380} y={180} start={at(scene, 4, 0.3)} w={400} size={42} color={VIO}>pictures</Words>
      {R.map((r, i) => (
        <div key={i}>
          <Words x={1130} y={Y[i] + 6} start={r.s} size={44} w={230} color={r.faint ? C.muted : C.ink}>{r.lab}</Words>
          <Tx x={1380} y={Y[i]} start={r.s} end={r.full ? r.fs : undefined} tex={r.tex} size={54} color={r.faint ? C.muted : GREEN} />
          {r.full && <Tx x={1380} y={Y[i]} start={r.fs!} tex={r.full} size={54} color={GREEN} />}
        </div>
      ))}
      <Tx x={960} y={715} start={at(scene, 7, 0.8)} tex={'120+480+540+160+5=1305'} size={50} color={GREEN} />
    </>
  );
};

const MiniConst: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 340, height: 190, opacity: o }}>
    <svg width={340} height={190} style={{ position: 'absolute', left: 0, top: 0 }}>
      {range(5).map((i) => (
        <line key={i} x1={28 + i * 68} y1={60} x2={170} y2={132} stroke={C.muted} strokeWidth={4} />
      ))}
    </svg>
    {range(5).map((i) => (
      <div key={i} style={{ position: 'absolute', left: i * 68, top: 0, width: 56, height: 56, borderRadius: '50%', background: BLUE, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
    ))}
    <div style={{ position: 'absolute', left: 138, top: 126, width: 64, height: 64, borderRadius: '50%', background: GREEN, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>4</div>
  </div>
);

const TrapCard: React.FC<{ x: number; y: number; start: number; ch: string; value: string; children?: React.ReactNode }> = ({ x, y, start, ch, value, children }) => (
  <>
    <Card x={x} y={y} w={840} h={310} start={start} border={RED} />
    <Letter x={x + 70} y={y + 70} start={start + 4} ch={ch} />
    <Words x={x + 140} y={y + 22} start={start + 6} w={400} size={84} weight={900} color={RED}>{value}</Words>
    {children}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X1 = 100;
  const X2 = 980;
  const Y1 = 150;
  const Y2 = 490;
  const sA = at(scene, 0, 0.05);
  const sB = at(scene, 2, 0.05);
  const sC = at(scene, 4, 0.05);
  const sE = at(scene, 6, 0.05);
  return (
    <>
      <TrapCard x={X1} y={Y1} start={sA} ch="A" value="120">
        <Tx x={X1 + 40} y={Y1 + 125} start={at(scene, 0, 0.3)} tex={'5!=120'} size={60} />
        <Words x={X1 + 40} y={Y1 + 225} start={at(scene, 0, 0.55)} w={500} size={40} color={C.muted}>only one-to-one functions</Words>
        <MiniConst x={X1 + 470} y={Y1 + 60} o={ease(f, at(scene, 1, 0.1), 12)} />
        <Words x={X1 + 580} y={Y1 + 250} start={at(scene, 1, 0.5)} w={260} size={38} color={GREEN}>also passes!</Words>
      </TrapCard>
      <TrapCard x={X2} y={Y1} start={sB} ch="B" value="196">
        <Tx x={X2 + 30} y={Y1 + 115} start={at(scene, 2, 0.4)} tex={'5+80+90+20+1=196'} size={52} />
        <Words x={X2 + 30} y={Y1 + 185} start={at(scene, 2, 0.7)} w={780} size={40} color={C.muted}>same table, shuffle count = 1</Words>
        <Pill x={X2 + 30} y={Y1 + 250} color={GREEN} style={{ ...fadeUp(f, at(scene, 3, 0.55)), fontSize: 36, padding: '4px 22px' }}>shuffle ✓</Pill>
        <Pill x={X2 + 280} y={Y1 + 250} color={RED} style={{ ...fadeUp(f, at(scene, 3, 0.7)), fontSize: 36, padding: '4px 22px' }}>freeze only ✕</Pill>
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={sC} ch="C" value="1185">
        <Tx x={X1 + 40} y={Y2 + 125} start={at(scene, 4, 0.4)} tex={'1305-120=1185'} size={56} />
        <Words x={X1 + 40} y={Y2 + 225} start={at(scene, 5, 0.3)} w={780} size={40} color={C.muted}>forgot the one-to-one ones</Words>
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={sE} ch="E" value="3125">
        <Tx x={X2 + 30} y={Y2 + 125} start={at(scene, 6, 0.35)} tex={'5^5=3125'} size={60} />
        <Words x={X2 + 30} y={Y2 + 225} start={at(scene, 6, 0.6)} w={780} size={40} color={C.muted}>every function, no rule</Words>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Ladder fn={[1, 1, 1, 1]} pA={[0, 0, 0, 0]} showC={0.5} labels={1} />
      </Stage>
      <Words x={1180} y={200} start={4} w={700} size={50} color={VIO}>same rule</Words>
      <Tx x={1180} y={300} start={at(scene, 0, 0.35)} tex={'f:\\{1,2,3,4\\}\\to\\{1,2,3,4\\}'} size={52} />
      <Words x={1180} y={420} start={at(scene, 0, 0.55)} w={700} size={46} color={C.muted}>the second step loses no values</Words>
      <Words x={1180} y={560} start={at(scene, 0, 0.75)} w={700} size={58} color={GREEN} weight={900}>How many functions?</Words>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const rows = [
    { lab: '1 value', tex: '4', c: at(scene, 0, 0.1) },
    { lab: '2 values', tex: '6\\times2\\times(2\\cdot2)=48', c: at(scene, 0, 0.5) },
    { lab: '3 values', tex: '4\\times6\\times3=72', c: at(scene, 1, 0.1) },
    { lab: '4 values', tex: '24', c: at(scene, 2, 0.1) },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i}>
          <Card x={100} y={170 + i * 110} w={1150} h={96} start={r.c - 3} />
          <Words x={130} y={186 + i * 110} start={r.c} size={46} w={260} color={C.muted}>{r.lab}</Words>
          <Tx x={420} y={184 + i * 110} start={r.c} tex={r.tex} size={56} color={VIO} />
        </div>
      ))}
      <Tx x={130} y={640} start={at(scene, 3, 0.15)} tex={'4+48+72+24=148'} size={72} color={GREEN} />
      <Answer x={1600} y={420} value="148" start={at(scene, 3, 0.95) - 14} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const so = at(scene, 2, 0.1);
  return (
    <>
      <Card x={100} y={170} w={1720} h={290} start={4} border={VIO} />
      <Tx x={150} y={200} start={at(scene, 0, 0.1)} tex={'\\text{second step loses no values}'} size={64} />
      <Tx x={150} y={310} start={at(scene, 0, 0.45)} tex={'\\Rightarrow'} size={64} color={VIO} />
      <Words x={270} y={315} start={at(scene, 0, 0.5)} w={1500} size={62} color={GREEN} weight={900}>f shuffles its own values</Words>
      {[
        { t: 'pick the values', x: 100, w: 470, c: GREEN },
        { t: 'pick the shuffle', x: 640, w: 500, c: VIO },
        { t: 'others point to a value', x: 1210, w: 610, c: BLUE },
      ].map((s, i) => (
        <div key={i}>
          <Card x={s.x} y={560} w={s.w} h={150} start={at(scene, 1, 0.1 + i * 0.25)} border={s.c} />
          <Words x={s.x + s.w / 2} y={600} start={at(scene, 1, 0.15 + i * 0.25)} w={s.w - 30} size={46} color={s.c} align="center">{s.t}</Words>
        </div>
      ))}
      <SignOff start={so} text="Keep that pencil moving!" />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(5, <>How many functions on <Tex tex="\{1,2,3,4,5\}" size={54} /> lose no values when f is applied a second time?</>, true),
  'sol1-key': Sol1Key,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause(4, <>Same rule on <Tex tex="\{1,2,3,4\}" size={54} />: how many functions?</>, false),
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the loops-and-tails graph, big. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="n">It's <span style={{ color: RED }}>196</span>?</span>]}>
    <svg viewBox="250 130 700 490" style={{ width: "100%", height: 560 }}>
      <Graph big />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
