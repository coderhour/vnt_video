import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { FigA, FigI, HitChip, Ring, SX, SY } from './fig';
import { Ab, Bins, Card, CHIME, Choices, Chip, EqSplit, GR, Hl, Lbl, NEVER, ON, OK, OR, PU, RD, TexAt, TICK, Tiles, lineEnd, ramp, tc, wf } from './parts';

const PX = 1010; // right-panel left edge
const EQ = String.raw`\sqrt{x}=x-k`;
const RANGE = String.raw`-10\le k\le 10`;

/** Big question card (right panel). hl = frames of the three sweeps. */
const QBig: React.FC<{ hl?: [number, number, number] }> = ({ hl = [NEVER, NEVER, NEVER] }) => (
  <Card x={PX} y={105} w={870} start={ON} style={{ fontSize: 52, fontWeight: 700, padding: '14px 34px' }}>
    <div>For how many integers</div>
    <div><Hl on={hl[1]}><Tex tex={RANGE} size={60} /></Hl></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>does <Hl on={hl[0]}><Tex tex={EQ} size={64} /></Hl></div>
    <div style={{ whiteSpace: 'nowrap' }}>have <Hl on={hl[2]}>exactly one real solution</Hl>?</div>
  </Card>
);
/** Wide two-row question card for the asked / pause scenes (x 640-1880). */
const QWide: React.FC = () => (
  <Card x={640} y={105} w={1240} start={ON} style={{ fontSize: 50, fontWeight: 700, padding: '10px 34px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>For how many integers <Tex tex={RANGE} size={58} /> does</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}><Tex tex={EQ} size={62} /> have exactly one real solution?</div>
  </Card>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'twenty-one');
  return (
    <>
      <FigI s={0.96} oy={110} curve={ease(f, 0, 30)} line={(k) => ease(f, a + 1.6 * (k + 10), 12)} />
      <Chip x={PX} y={200} start={wf(scene, 0, 'one curve', 1)} color={GR} size={56}>1 curve</Chip>
      <Chip x={PX} y={320} start={a} color={PU} size={56}>21 lines</Chip>
      <Lbl x={PX} y={450} start={wf(scene, 0, 'exactly once')} size={60} color={C.ink}>Which hit it exactly once?</Lbl>
      <Chip x={PX} y={590} start={wf(scene, 0, 'guess')} color={OR} solid size={96}>?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <FigI s={0.8} oy={110} />
    <QBig hl={[wf(scene, 0, 'square root'), wf(scene, 1, 'negative'), wf(scene, 2, 'exactly')]} />
    <Chip x={PX} y={485} start={wf(scene, 1, 'twenty-one')} color={PU} size={52}>21 integers</Chip>
    <Choices x={PX} y={620} show={() => ON} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = wf(scene, 0, 'hi'), each = wf(scene, 1, 'each k');
  const bins = wf(scene, 1, 'no solutions');
  return (
    <>
      <FigI s={0.58} oy={95} />
      <QWide />
      <Choices x={640} y={330} w={1240} show={() => ON} />
      <Lbl x={640} y={436} start={hi} end={each - 4} size={56} color={C.violet}>Hi, I'm Vantee.</Lbl>
      <Lbl x={640} y={436} start={each} size={52} color={C.ink}>Each k gives its own equation.</Lbl>
      <Tiles x={80} y={545} per={11} tw={150} th={76} gap={10} show={each} />
      <Bins y={728} from={bins} items={[]} x0={240} w={480} h={105} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <FigI s={0.58} oy={95} />
    <QWide />
    <Choices x={640} y={330} w={1240} show={() => ON} />
    <div style={{ position: 'absolute', left: 1100, top: 440, transform: 'scale(0.75)', transformOrigin: '0 0' }}><Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} /></div>
  </>
);

// ============================================================ solution 1: the graph
export const Sol1Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = wf(scene, 1, 'starts'), p1 = wf(scene, 2, 'is one', 1), p2 = wf(scene, 2, "it's two", 1), pe = wf(scene, 2, 'slower', 0, 0, 1);
  const curve = ramp(f, [[c0, 0], [c0 + 6, 0.02], [p1, 0.39], [p2, 0.78], [pe, 1]]);
  const ln = wf(scene, 3, 'line'), sl = wf(scene, 3, 'slides'), tri = ease(f, wf(scene, 3, 'one across'), 14) * (1 - ease(f, sl, 10));
  const mv = wf(scene, 4, 'moves');
  const k = 1 + 0.45 * Math.sin(Math.min(1, Math.max(0, (f - sl) / 70)) * Math.PI * 2) + ramp(f, [[mv, 0], [mv + 40, 1.2]]);
  const sub = wf(scene, 4, 'subtract');
  const dot = (t: number, x: number, y: number) => f >= t && <circle cx={SX(x)} cy={SY(y)} r={13} fill={OR} stroke="#fff" strokeWidth={3} opacity={ease(f, t, 8)} />;
  return (
    <>
      <FigA k={k} dots={0} line={ease(f, ln, 12)} curve={curve} startDot={ease(f, c0, 8)}
        over={<>
          {dot(wf(scene, 2, 'is one', 1), 1, 1)}{dot(p2, 4, 2)}
          {tri > 0 && (
            <g opacity={tri} fill="none" stroke={PU} strokeWidth={6} strokeDasharray="12 9">
              <path d={`M${SX(3)} ${SY(2)} V${SY(3)} H${SX(4)}`} />
              <text x={SX(3) - 14} y={(SY(2) + SY(3)) / 2 + 16} textAnchor="end" fontSize={48} fontWeight={800} fill={PU} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9} strokeDasharray="none">1 up</text>
              <text x={SX(4) - 20} y={SY(3) - 18} textAnchor="end" fontSize={48} fontWeight={800} fill={PU} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9} strokeDasharray="none">1 across</text>
            </g>
          )}
        </>} />
      <Ab x={PX} y={80} start={wf(scene, 0, 'graph')}><div style={{ border: `6px solid ${GR}`, borderRadius: 24, padding: '4px 26px', background: '#fff' }}><Tex tex={String.raw`y=\sqrt{x}`} size={60} color={GR} /></div></Ab>
      <Ab x={PX} y={200} start={wf(scene, 0, 'two graphs')} style={{ transform: `scale(${f >= sub ? 1 + 0.08 * Math.sin(Math.min(1, (f - sub) / 24) * Math.PI) : 1})` }}>
        <div style={{ border: `6px solid ${PU}`, borderRadius: 24, padding: '4px 26px', background: '#fff' }}><Tex tex={f >= sub ? String.raw`y=x\,\textcolor{${RD}}{-}\,k` : String.raw`y=x-k`} size={60} color={PU} /></div>
      </Ab>
      <TexAt x={PX} y={340} start={wf(scene, 1, 'is zero', 1)} tex={String.raw`x=0:\;\sqrt{0}=0`} />
      <TexAt x={PX} y={440} start={wf(scene, 2, 'is one', 1)} tex={String.raw`x=1:\;\sqrt{1}=1`} />
      <TexAt x={PX} y={540} start={p2} tex={String.raw`x=4:\;\sqrt{4}=2`} />
      <Lbl x={PX} y={680} start={wf(scene, 4, 'bigger k')} size={60} color={PU}>bigger k ↓ line moves down</Lbl>
    </>
  );
};

// ============================================================ solution 1: k = 0
const gapPoly = (a: number, b: number) => {
  const up = Array.from({ length: 41 }, (_, i) => { const x = a + ((b - a) * i) / 40; return `${x.toFixed(3)},${Math.sqrt(x).toFixed(3)}`; });
  const down = Array.from({ length: 41 }, (_, i) => { const x = b - ((b - a) * i) / 40; return `${x.toFixed(3)},${x.toFixed(3)}`; });
  return [...up, ...down].join(' ');
};
export const Sol1Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = wf(scene, 0, 'k equals zero'), d0 = wf(scene, 1, 'sides are zero', 2), d1 = wf(scene, 1, 'sides are one', 2);
  const g1 = wf(scene, 2, 'higher'), g2 = wf(scene, 2, 'the line is', 1), cut = wf(scene, 2, 'k equals zero', 2);
  const dot = (t: number, x: number, y: number) => f >= t && <circle cx={SX(x)} cy={SY(y)} r={10} fill={OR} stroke="#fff" strokeWidth={3} opacity={ease(f, t, 8)} />;
  return (
    <>
      <FigA k={0} dots={0} line={ease(f, l0, 12)} tag="k = 0" tagOp={ease(f, l0, 12)}
        world={<>
          <polygon points={gapPoly(0, 1)} fill={GR} opacity={0.3 * ease(f, g1, 14)} />
          <polygon points={`${gapPoly(1, 6.4)}`} fill={PU} opacity={0.2 * ease(f, g2, 14)} />
        </>}
        over={<>{dot(d0, 0, 0)}{dot(d1, 1, 1)}</>} />
      <TexAt x={PX} y={110} start={wf(scene, 1, 'at x equals zero')} tex={String.raw`x=0:\;\sqrt{0}=0`} />
      <TexAt x={PX} y={210} start={wf(scene, 1, 'at x equals one')} tex={String.raw`x=1:\;\sqrt{1}=1`} />
      <div style={{ position: 'absolute', left: PX, top: 320 }}><HitChip x={0} y={0} n={2} op={ease(f, wf(scene, 1, 'two hits'), 10)} /></div>
      <Lbl x={PX} y={440} start={g1} size={52} color={GR}>between: curve above</Lbl>
      <Lbl x={PX} y={520} start={g2} size={52} color={PU}>after: line above</Lbl>
      <Bins y={650} from={wf(scene, 2, 'so')} items={[{ bin: 2, text: '0', at: cut, color: C.ink, cross: wf(scene, 2, "doesn't count") }]} />
    </>
  );
};

// ============================================================ solution 1: k at least 1
export const Sol1Down: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = wf(scene, 0, 'slides'), s1 = wf(scene, 3, 'and stays'), s2 = wf(scene, 3, 'curve'), s3 = wf(scene, 4, 'equals two');
  const k = ramp(f, [[s0, 0], [s0 + 40, 2], [s1, 2], [s1 + 24, 1], [s2, 1], [s2 + 28, 3], [s3, 3], [s3 + 26, 2]]);
  const hit = wf(scene, 3, 'crosses once');
  const grey = ease(f, wf(scene, 1, 'negative'), 12), mark = ease(f, wf(scene, 1, 'x equals k'), 10);
  const st = wf(scene, 2, 'each step'), cv = wf(scene, 2, 'less than');
  const tg = ease(f, wf(scene, 0, 'one or more'), 10);
  const st1 = ease(f, st, 14) * (1 - ease(f, wf(scene, 3, 'so'), 10)), st2 = ease(f, cv, 14) * (1 - ease(f, wf(scene, 3, 'so'), 10));
  const ring = f >= wf(scene, 4, 'at x');
  const so = wf(scene, 3, 'so');
  return (
    <>
      <FigA k={k} dots={ease(f, hit, 10)} chip={f >= hit} tag={f >= s3 ? 'k = 2' : 'k ≥ 1'} tagOp={tg} line={ease(f, s0 - 20, 12)}
        world={grey > 0 && <line x1={-2} y1={-2 - 2} x2={2} y2={0} stroke={C.muted} strokeWidth={9} opacity={grey * (f < so ? 1 : 0)} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        over={<>
          {mark > 0 && f < so && (
            <g opacity={mark}>
              <circle cx={SX(2)} cy={SY(0)} r={11} fill={PU} stroke="#fff" strokeWidth={3} />
              <text x={SX(2) - 12} y={SY(0) - 52} textAnchor="end" fontSize={48} fontWeight={800} fill={PU} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>x = k</text>
            </g>
          )}
          {st1 > 0 && (
            <g opacity={st1} fill="none" strokeWidth={6} strokeDasharray="12 9">
              <path d={`M${SX(2)} ${SY(0)} H${SX(3)} V${SY(1)}`} stroke={PU} />
              <text x={SX(3) + 14} y={SY(0.5) + 16} fontSize={48} fontWeight={800} fill={PU} stroke="none">+1</text>
              <path d={`M${SX(2)} ${SY(Math.sqrt(2))} H${SX(3)} V${SY(Math.sqrt(3))}`} stroke={GR} />
            </g>
          )}
          {st2 > 0 && <text x={(SX(2) + SX(3)) / 2} y={SY(2.05)} textAnchor="middle" fontSize={48} fontWeight={800} fill={GR} opacity={st2} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>{'< ½'}</text>}
          {ring && <Ring f={f} t={wf(scene, 4, 'at x')} x={4} y={2} color={OK} />}
        </>} />
      <Lbl x={PX} y={110} start={wf(scene, 1, 'negative')} end={st} size={52} color={PU}>line below 0 until x = k</Lbl>
      <Lbl x={PX} y={200} start={wf(scene, 1, "curve's")} end={st} size={52} color={GR}>curve never below 0</Lbl>
      <TexAt x={PX} y={110} start={wf(scene, 2, 'by one')} tex={String.raw`\text{line: }+1`} color={PU} />
      <TexAt x={PX} y={210} start={cv} tex={String.raw`\text{curve: less than }+\dfrac{1}{2}`} color={GR} size={56} />
      <Lbl x={PX} y={385} start={wf(scene, 2, 'half')} size={48} color={C.ink}>true for every step from x = 1 on</Lbl>
      <EqSplit x={PX} y={500} parts={[[String.raw`x=4:\;\sqrt{4}`, wf(scene, 4, 'x equals four', 2)], [String.raw`=2`, wf(scene, 4, 'is two')]]} />
      <EqSplit x={PX} y={600} parts={[['4', wf(scene, 4, 'four minus two')], ['-2', wf(scene, 4, 'minus two')], ['=2', wf(scene, 4, 'is two', 0, 0, 1)], [tc(OK, String.raw`\;\checkmark`), wf(scene, 4, 'yes')]]} />
    </>
  );
};

// ============================================================ solution 1: k at most -1
export const Sol1Up: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const neg = wf(scene, 0, 'negative'), band = wf(scene, 1, 'zero to one'), lvl = wf(scene, 1, 'at most one');
  const k = ramp(f, [[neg, 0], [neg + 30, -1]]);
  const rest = f >= neg + 34;
  const noHit = wf(scene, 2, 'no hit');
  const mk = wf(scene, 2, 'x is zero', 2);
  const gh = wf(scene, 4, 'more negative');
  const bandO = ease(f, band, 14), lvlO = ease(f, lvl, 12);
  return (
    <>
      <FigA k={k} dots={0} line={1} tag="k = −1" tagX={560} tagOp={ease(f, neg, 12)} chip={f >= noHit && rest} ghosts={[-2, -3]} ghostOp={ease(f, gh, 14)}
        world={<>
          <rect x={0} y={-3} width={1} height={8} fill={OR} opacity={0.15 * bandO * (f < wf(scene, 3, 'past') ? 1 : 0)} />
          <line x1={0} y1={1} x2={1} y2={1} stroke={C.ink} strokeWidth={5} strokeDasharray="10 8" opacity={lvlO * (f < wf(scene, 3, 'past') ? 1 : 0)} vectorEffect="non-scaling-stroke" />
        </>}
        over={mk <= f && <circle cx={SX(0)} cy={SY(1)} r={16} fill="none" stroke={PU} strokeWidth={7} opacity={ease(f, mk, 10)} />} />
      <EqSplit x={PX} y={110} parts={[[String.raw`x-(-1)`, wf(scene, 0, 'that makes')], [String.raw`=x+1`, wf(scene, 0, 'x plus one')]]} />
      <EqSplit x={PX} y={210} parts={[[String.raw`0\le x\le 1:`, wf(scene, 1, 'from')], [tc(GR, String.raw`\sqrt{x}\le 1`), lvl]]} />
      <EqSplit x={PX} y={310} parts={[[tc(PU, String.raw`x+1\ge 1`), wf(scene, 1, 'at least one')]]} />
      <EqSplit x={PX} y={410} parts={[[String.raw`x=0:`, wf(scene, 2, 'when x')], [tc(PU, String.raw`\text{line }1,\;`), mk], [tc(GR, String.raw`\text{curve }0`), wf(scene, 2, 'still at zero')]]} />
      <EqSplit x={PX} y={510} parts={[[String.raw`x>1:`, wf(scene, 3, 'one')], [tc(GR, String.raw`\sqrt{x}`), wf(scene, 3, 'root')], [String.raw`<x`, wf(scene, 3, 'less')], [tc(PU, String.raw`<x+1`), wf(scene, 3, 'so')]]} />
      <Bins y={650} from={wf(scene, 4, 'so')} items={[{ bin: 0, text: '−10 … −1', at: wf(scene, 4, 'none'), color: C.ink }]} />
    </>
  );
};

// ============================================================ solution 1: answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'from one', 1), b = wf(scene, 0, 'to ten', 1);
  const lit = (k: number) => a + ((k - 1) * (b - a)) / 9;
  return (
    <>
      <FigA k={2} chip />
      <Tiles x={PX} y={110} show={ON} look={(k, f) => (k >= 1 && f >= lit(k) ? { bg: 'rgba(33,196,93,0.2)', bd: OK, fg: OK } : {})} />
      <Chip x={PX} y={410} start={wf(scene, 0, 'ten integers')} color={OK} size={64}>10 integers</Chip>
      <Answer x={1700} y={650} value="B" start={lineEnd(scene, 0)} chime={CHIME} />
    </>
  );
};
