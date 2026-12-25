import { useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, BAD, BALLOT, BLU, Cards, ChoiceRow, G15, GOOD, GV, Graph, ORG, Q1, RING, Ring, SlideRow, TEAMS, TWIN, gx, gy, leadsOf, lin, shuffles, spotXY, startsOf } from './fig';
import { Card, Chime, Chip, Cross, FB, GRN, MUTED, NUNITO, RED, SLUG, TICK, Tick, Txt, VIO, bump, cue, cues } from './kit';

export { SLUG };

const X0 = 135;
const BAD_LEADS = leadsOf(BAD);
void BAD_LEADS;

/** Three-part Tex row whose parts appear one by one. */
const Seq: React.FC<{ x: number; y: number; parts: { tex: string; at: number }[]; size?: number; color?: string }> = ({ x, y, parts, size = 72, color }) => {
  const f = useCurrentFrame();
  if (f < parts[0].at) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', color: color ?? C.ink }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.at, 10), marginLeft: i ? 14 : 0 }}>
          <Tex tex={p.tex} size={size} />
        </span>
      ))}
    </div>
  );
};

// ---------- intro ----------
const SH = shuffles(11, 4);
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <SlideRow words={SH} times={[s(0, 0.14), s(0, 0.34), s(0, 0.54), s(0, 0.74)]} y={380} />
      </Stage>
      <Chip x={430} y={215} start={s(0, 0.05)} color={C.ink} size={84} strike={s(1, 0.1)}>
        5005 different rows
      </Chip>
      <Txt x={960} w={1920} align="center" y={540} start={s(0, 0.4)} size={52} color={MUTED}>
        15 spots, choose 6 for B
      </Txt>
      <Chip x={600} y={650} start={s(1, 0.35)} color={GRN} solid size={68}>
        no counting needed
      </Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = [s(0, 0.3), cue(scene, 1, 'every order', 0), s(2, 0.3), s(2, 0.62)];
  const cs = cues(scene, 3, ['one over five', 'one over three', 'two over five', 'three over five', 'seven over ten'], 0);
  const up = lin(useCurrentFrame(), s(1, 0.1), s(1, 0.8), 15);
  return (
    <>
      <Stage>
        <Cards word={GOOD} y={450} up={up} size={100} o={ease(useCurrentFrame(), s(0, 0.5), 12)} />
      </Stage>
      <Q1 x={X0} y={100} w={1650} m={m} />
      <Chip x={X0} y={340} start={s(0, 0.5)} color={GRN} solid size={52}>
        A 9
      </Chip>
      <Chip x={X0 + 190} y={340} start={s(0, 0.8)} color={VIO} solid size={52}>
        B 6
      </Chip>
      <ChoiceRow x={X0} y={600} start={s(3, 0)} marks={cs} />
      <Txt x={X0} y={760} start={s(4, 0.1)} size={56} color={GRN}>
        Hi, I'm Vantee!
      </Txt>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const bad = f >= s(2, 0);
  const gp = bad ? lin(f, s(2, 0.02), s(2, 0.46), 15) : lin(f, s(1, 0.12), s(1, 0.8), 15);
  const word = bad ? BAD : GOOD;
  return (
    <>
      <Stage>
        <Cards word={word} show={gp} />
        <Graph word={word} prog={f < s(1, 0) ? 0 : gp} rings={bad ? [{ j: 6, at: s(2, 0.42) }] : [{ j: 1, color: GRN, at: s(1, 0.82) }, { j: 3, color: GRN, at: s(1, 0.82) }]} />
        <g opacity={ease(f, s(0, 0.15), 10) * fadeTo(f, s(1, 0), 0, 10)}>
          <line x1={gx(G15, 0)} y1={gy(G15, 0)} x2={gx(G15, 1)} y2={gy(G15, 1)} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <line x1={gx(G15, 1)} y1={gy(G15, 1)} x2={gx(G15, 2)} y2={gy(G15, 0)} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Stage>
      <Chip x={X0} y={690} start={s(0, 0.3)} end={s(1, 0)} color={GRN} size={50}>
        A: one step up
      </Chip>
      <Chip x={X0 + 520} y={690} start={s(0, 0.6)} end={s(1, 0)} color={VIO} size={50}>
        B: one step down
      </Chip>
      <Txt x={X0 + 90} y={700} start={s(1, 0.82)} end={s(2, 0)} size={50} color={GRN}>
        lowest point: 1, never a tie
      </Txt>
      <Tick x={1000} y={690} start={s(1, 0.84)} end={s(2, 0)} />
      <Txt x={450} y={680} start={s(2, 0.5)} size={56} color={RED}>
        0 = tie
      </Txt>
      <Cross x={720} y={685} start={s(2, 0.78)} />
    </>
  );
};

// ---------- pause scenes ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Q1 x={X0} y={100} w={1650} m={[]} />
    <ChoiceRow x={X0} y={340} start={4} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '960px 670px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={670} tick={TICK} />
    </div>
  </>
);

// ---------- sol1-first ----------
const Brace: React.FC<{ x: number; y: number; tex: string; start: number; size?: number }> = ({ x, y, tex, start, size = 52 }) => (
  <FB x={x} y={y} start={start}>
    <Tex tex={tex} size={size} />
  </FB>
);
const SolFirst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const aFirst = f >= s(3, 0);
  const word = aFirst ? BAD : TWIN;
  const up = f < s(1, 0.1) ? 0 : 1;
  const gprog = f < s(1, 0.2) ? 0 : lin(f, s(1, 0.2), s(1, 0.5), 1);
  const wk = (j: number) => ({ x: gx(G15, j), y: gy(G15, j === 1 ? 1 : 0) });
  void wk;
  return (
    <>
      <Stage>
        <Cards word={word} up={up} pulse={{ 0: aFirst ? s(3, 0.1) : s(1, 0.1) }} />
        <Graph word={word} prog={gprog} dots={true} grid />
        {/* six purple of fifteen */}
        {Array.from({ length: 15 }, (_, i) => (
          <rect key={i} x={1060 + i * 50} y={636} width={42} height={42} rx={9} fill={i < 6 ? VIO : '#c7cdd8'} opacity={ease(f, s(2, 0.1) + i, 8)} />
        ))}
        {/* hypothetical walker step */}
        <g opacity={ease(f, s(4, 0.1), 10)}>
          <line x1={gx(G15, 1)} y1={gy(G15, 1)} x2={gx(G15, 2)} y2={gy(G15, 0)} stroke={VIO} strokeWidth={11} strokeLinecap="round" strokeDasharray="4 18" />
          <circle cx={gx(G15, 1)} cy={gy(G15, 1)} r={20} fill="#fff" stroke={C.ink} strokeWidth={7} />
          <circle cx={gx(G15, 2)} cy={gy(G15, 0)} r={30 + 6 * bump(f, s(4, 0.35), 20)} fill="none" stroke={RED} strokeWidth={8} opacity={ease(f, s(4, 0.35), 8)} />
        </g>
        <g opacity={ease(f, s(3, 0.4), 10) * fadeTo(f, s(4, 0.1), 1, 10)}>
          <path d={`M${gx(G15, 1) + 18} ${gy(G15, 1) - 70} l36 0 M${gx(G15, 1) + 36} ${gy(G15, 1) - 88} l0 36`} stroke="none" />
        </g>
      </Stage>
      <FB x={X0} y={560} start={s(0, 0.25)}>
        <Tex tex={'P(\\text{always ahead})=1-P(\\text{fail})'} size={54} />
      </FB>
      <Chip x={X0} y={712} start={s(1, 0.55)} color={RED} size={46}>
        Fail 1: B first
      </Chip>
      <Cross x={gx(G15, 1) + 30} y={gy(G15, -1) - 30} start={s(1, 0.5)} end={s(3, 0)} />
      <Brace x={520} y={690} tex={'\\dfrac{6}{15}'} start={s(2, 0.5)} size={52} />
      <Txt x={1060} y={688} start={s(2, 0.1)} end={s(3, 0)} size={44} color={VIO}>
        6 of the 15 ballots
      </Txt>
      <Txt x={380} y={235} start={s(3, 0.4)} end={s(4, 0)} size={46} color={GRN}>
        ±1 per ballot
      </Txt>
      <Chip x={900} y={712} start={s(4, 0.45)} color={RED} size={46}>
        Fail 2: A first, then a tie
      </Chip>
      <Txt x={1700} y={712} start={s(4, 0.8)} size={64} color={C.ink}>
        = ?
      </Txt>
    </>
  );
};

// ---------- sol1-swap ----------
const SolSwap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p0 = lin(f, s(0, 0.05), s(0, 0.6), 15);
  const t5 = s(5, 0.3);
  const fl = (i: number) => {
    if (i > 5) return 0;
    const a = ease(f, s(1, 0.12 + 0.065 * i), 14);
    const b = ease(f, t5 + 2 * i, 14);
    return a * (1 - b);
  };
  const flipP = ease(f, s(1, 0.55), 26) * (1 - ease(f, t5 + 8, 26));
  const swapped = f > s(1, 0.2) && f < t5;
  const frameO = ease(f, s(0, 0.62), 10);
  const showTwin = f >= s(3, 0);
  const alone = f >= s(4, 0) && f < s(5, 0);
  const ghostO = ease(f, s(3, 0.1), 10) * (1 - ease(f, s(4, 0), 8)) + ease(f, s(5, 0.55), 10) * 0;
  void swapped;
  return (
    <>
      <Stage>
        <Cards word={BAD} show={p0} flip={fl} hl={{ a: 0, b: 5, o: frameO }} pulse={{ 0: s(3, 0.15) }} />
        <Graph
          word={BAD}
          prog={p0}
          flipK={6}
          flipP={flipP}
          rings={[
            { j: 6, at: s(0, 0.66) },
            ...(f >= s(5, 0.05) ? [{ j: 6, at: s(5, 0.05), color: AMB }] : []),
          ]}
        />
        {/* faint copy of the row before the swap */}
        <g opacity={ghostO * 0.55}>
          <Cards word={BAD} y={680} size={50} pitch={55} x0={X0} />
        </g>
        {alone && (
          <>
            <circle cx={gx(G15, 1)} cy={gy(G15, -1)} r={28} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, s(4, 0.2), 8)} />
            <circle cx={gx(G15, 15)} cy={gy(G15, 3)} r={30} fill="none" stroke={GRN} strokeWidth={8} opacity={ease(f, s(4, 0.6), 8)} />
          </>
        )}
      </Stage>
      <Txt x={700} y={535} start={s(0, 0.7)} end={s(1, 0.1)} size={44} color={AMB}>
        first tie
      </Txt>
      <Txt x={X0 + 10} y={245} start={s(2, 0.0)} end={s(2, 0.42)} size={46} color={MUTED}>
        before: 3 A, 3 B
      </Txt>
      <Txt x={X0 + 10} y={245} start={s(2, 0.45)} end={s(3, 0)} size={46} color={C.ink}>
        after: 3 B, 3 A
      </Txt>
      <Txt x={700} y={660} start={s(2, 0.3)} end={s(3, 0)} size={46} color={MUTED}>
        whole row: 9 A, 6 B, both times
      </Txt>
      <Chip x={X0 + 10} y={245} start={s(3, 0.1)} end={s(4, 0)} color={VIO} size={44}>
        B first
      </Chip>
      <Txt x={X0 + 60} y={745} start={s(3, 0.1)} end={s(4, 0)} size={40} color={MUTED}>
        before the swap
      </Txt>
      <Txt x={1590} y={345} start={s(4, 0.6)} end={s(5, 0)} size={54} color={GRN}>
        3 ahead
      </Txt>
      <Txt x={X0} y={645} start={s(4, 0.2)} end={s(5, 0)} size={50} color={RED}>
        starts at −1
      </Txt>
      <Chip x={420} y={700} start={s(5, 0.65)} color={C.ink} size={46}>
        A first, then a tie ↔ B first
      </Chip>
      <Txt x={700} y={535} start={s(5, 0.05)} end={s(5, 0.3)} size={44} color={AMB}>
        first zero
      </Txt>
    </>
  );
};

// ---------- sol1-answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const c = cues(scene, 2, ['three over fifteen', 'one over five', 'choice a'], 0);
  const end = scene.lines[2].from + scene.lines[2].frames - 4;
  return (
    <>
      <Chip x={150} y={170} start={s(0, 0.1)} color={RED} size={60}>
        A first, then a tie
      </Chip>
      <FB x={820} y={185} start={s(0, 0.3)}>
        <svg width={280} height={70} viewBox="0 0 280 70">
          <path d="M30 35 H250 M62 8 L30 35 L62 62 M218 8 L250 35 L218 62" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </FB>
      <Chip x={1230} y={170} start={s(0, 0.2)} color={VIO} size={60}>
        B first
      </Chip>
      <Txt x={960} w={1920} align="center" y={290} start={s(0, 0.6)} size={52} color={MUTED}>
        same number of rows
      </Txt>
      <Seq x={500} y={370} size={66} parts={[{ tex: '\\dfrac{6}{15}+\\dfrac{6}{15}=\\dfrac{12}{15}', at: s(1, 0.5) }]} />
      <Seq x={420} y={560} size={66} parts={[{ tex: '1-\\dfrac{12}{15}', at: s(2, 0.05) }, { tex: '=\\dfrac{3}{15}', at: c[0] }, { tex: '=\\dfrac{1}{5}', at: end }]} />
      <FB x={1280} y={610} start={end + 6}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 64, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>Choice A · 1/5</div>
      </FB>
      <Confetti x={1300} y={700} start={end} seed={7} />
      <Chime at={end} />
    </>
  );
};

// ---------- sol2-ring ----------
const RC = { cx: 560, cy: 470, R: 270, r: 34 };
const RINGSEQ = RING.slice(6) + RING.slice(0, 6);
const SolRing: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const fly = (k: number) => ({ p: ease(f, s(0, 0.06) + k * 4, 30), from: [X0 + (k - 1) * 110 + 50, 170] as [number, number] });
  const pos = 7 + lin(f, s(1, 0.12), s(1, 0.88), 15);
  const run = f >= s(1, 0) && f < s(2, 0);
  const prog = lin(f, s(1, 0.12), s(1, 0.88), 15);
  const GR = { x0: 1060, pitch: 46, unit: 40, y0: 480, ymin: -1, ymax: 5 };
  return (
    <>
      <Stage>
        <Ring word={RING} {...RC} fly={fly} arrow={s(0, 0.8)} ptr={{ pos: Math.min(22, pos), o: ease(f, s(1, 0.05), 8) * (run ? 1 : 0) }} pulseAt={f >= s(2, 0.45) ? s(2, 0.45) : undefined} />
        <g opacity={ease(f, s(1, 0.05), 10)}>
          <Graph g={GR} word={RINGSEQ} prog={prog} w={7} zeroLabel={false} />
        </g>
      </Stage>
      <Txt x={1000} y={580} start={s(1, 0.1)} size={44} color={MUTED}>
        A's lead, starting at spot 7
      </Txt>
      <Txt x={RC.cx} w={380} align="center" y={RC.cy - 50} start={s(2, 0.5)} size={80} color={C.ink}>
        ? of 15
      </Txt>
    </>
  );
};

// ---------- sol2-cancel ----------
const PAIRS: [number, number][] = [[1, 2], [4, 5], [3, 6], [8, 9], [11, 12], [13, 14]];
const SolCancel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const T = [s(3, 0.38), s(4, 0.3), s(4, 0.68), s(5, 0.16), s(5, 0.42), s(5, 0.68)];
  const gone = Array(15).fill(1e9) as number[];
  PAIRS.forEach(([a, b], i) => {
    gone[a - 1] = T[i];
    gone[b - 1] = T[i];
  });
  const xAt = Array(15).fill(1e9) as number[];
  xAt[0] = s(1, 0.4);
  xAt[1] = s(1, 0.75);
  PAIRS.forEach(([a, b], i) => {
    if (i > 0) {
      xAt[a - 1] = T[i] + 6;
      xAt[b - 1] = T[i] + 6;
    }
  });
  const n = T.filter((t) => f >= t).length;
  const final = s(6, 0.15);
  return (
    <>
      <Stage>
        <Ring
          word={RING}
          {...RC}
          arrow={0}
          gone={gone}
          xAt={xAt}
          glow={{ spots: [7, 10, 15], at: final }}
          frames={[
            { a: 1, b: 2, at: s(0, 0.3), end: s(2, 0) },
            { a: 1, b: 2, at: s(2, 0.5), end: T[0] + 8 },
            { a: 4, b: 5, at: s(4, 0.05), end: T[1] + 8 },
            { a: 3, b: 6, at: s(4, 0.45), end: T[2] + 8 },
            { a: 8, b: 9, at: s(5, 0), end: T[3] + 8 },
            { a: 11, b: 12, at: s(5, 0.25), end: T[4] + 8 },
            { a: 13, b: 14, at: s(5, 0.5), end: T[5] + 8 },
          ]}
          bridges={[
            { a: 15, b: 3, at: T[0] + 4 },
            { a: 3, b: 6, at: T[1] + 4 },
            { a: 6, b: 7, at: T[2] + 4 },
            { a: 7, b: 10, at: T[3] + 4 },
            { a: 10, b: 15, at: T[5] + 4 },
          ]}
          ptr={{ pos: 15 + lin(f, s(2, 0.12), s(2, 0.5), 2), o: ease(f, s(2, 0.05), 8) * fadeTo(f, s(3, 0), 0, 8) }}
        />
      </Stage>
      <Txt x={1130} y={150} start={s(1, 0.3)} end={s(2, 0)} size={50} color={C.ink}>
        Start at 1: lead 1, then 0
      </Txt>
      <Txt x={1130} y={215} start={s(1, 0.35)} end={s(2, 0)} size={50} color={RED}>
        a tie, so it fails
      </Txt>
      <Txt x={1130} y={330} start={s(1, 0.68)} end={s(2, 0)} size={50} color={C.ink}>
        Start at 2: lead −1
      </Txt>
      <Txt x={1130} y={395} start={s(1, 0.72)} end={s(2, 0)} size={50} color={RED}>
        A is behind, so it fails
      </Txt>
      <Txt x={1130} y={190} start={s(2, 0.2)} end={s(3, 0)} size={50} color={C.ink}>
        Start at 15, pass 1 and 2:
      </Txt>
      <Txt x={1130} y={260} start={s(2, 0.45)} end={s(3, 0)} size={56} color={GRN}>
        lead 1 → 2 → 1
      </Txt>
      <Txt x={1130} y={340} start={s(2, 0.55)} end={s(3, 0)} size={56} color={C.ink}>
        +1, −1
      </Txt>
      {f >= T[0] - 20 && (
        <>
          <Txt x={1130} y={200} start={T[0] - 20} size={60} color={C.ink}>
            pairs taken out: {n}
          </Txt>
          <Txt x={1130} y={290} start={T[0] - 18} size={60} color={VIO}>
            B left: {6 - n}
          </Txt>
          <Txt x={1130} y={380} start={T[0] - 16} size={60} color={GRN}>
            A left: {9 - n}
          </Txt>
        </>
      )}
      <Chip x={1130} y={500} start={final + 6} color={C.green} solid size={60}>
        3 of 15 starts work
      </Chip>
      <Txt x={1130} y={620} start={final + 14} size={46} color={RED}>
        the other 12 are crossed out
      </Txt>
    </>
  );
};

// ---------- sol2-answer ----------
const SolAnswer2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const g2 = startsOf(GOOD);
  const R2 = { r: 26, R: 190 };
  const cA = cue(scene, 1, 'nine minus six', 0);
  return (
    <>
      <Stage>
        <Ring word={RING} cx={400} cy={480} {...R2} nums={false} glow={{ spots: [7, 10, 15], at: s(0, 0.2) }} />
        <Ring word={GOOD} cx={960} cy={480} {...R2} nums={false} glow={{ spots: g2, at: s(0, 0.5) }} o={ease(f, s(0, 0.4), 12)} />
      </Stage>
      <Seq x={1290} y={130} size={68} parts={[{ tex: '\\dfrac{3}{15}=\\dfrac{1}{5}', at: s(0, 0.2) }]} />
      <Seq x={1290} y={370} size={68} parts={[{ tex: '\\dfrac{9-6}{9+6}', at: cA }]} />
      <Txt x={1540} y={362} start={cue(scene, 1, 'winner', 0)} size={40} color={GRN}>
        ← winner's lead
      </Txt>
      <Txt x={1540} y={430} start={cue(scene, 1, 'all the votes', 0)} size={40} color={VIO}>
        ← all votes
      </Txt>
      <Card x={1290} y={580} w={560} start={cue(scene, 2, 'ring when', 0)} color={GRN} size={42}>
        ring: fast
      </Card>
      <Card x={1290} y={700} w={560} start={cue(scene, 2, 'swap when', 0)} color={VIO} size={42}>
        swap: shows the fails
      </Card>
      <Txt x={230} y={730} start={s(0, 0.2)} size={40} color={MUTED}>
        spots 7, 10, 15
      </Txt>
      <Txt x={830} y={730} start={s(0, 0.55)} size={40} color={MUTED}>
        another order, 3 spots
      </Txt>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end?: number; letter: string; title: string; sub: string }> = ({ start, end, letter, title, sub }) => (
  <FB x={X0} y={125} start={start} end={end}>
    <div style={{ width: 1650, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '12px 30px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 76, height: 76, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 42, fontWeight: 800, color: C.ink, lineHeight: 1.2 }}>{sub}</div>
      </div>
    </div>
  </FB>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const barW = 1000;
  return (
    <>
      <Stage>
        {/* C: BAD graph touching zero */}
        <g opacity={ease(f, s(1, 0.1), 10) * fadeTo(f, s(2, 0), 0, 8)}>
          <Graph word={BAD} rings={[{ j: 6, at: s(1, 0.5), color: AMB }, { j: 8, at: s(1, 0.55), color: AMB }]} g={{ ...G15, y0: 560 }} />
        </g>
        {/* D: only the first card lit */}
        <Cards word={GOOD} y={390} o={ease(f, s(2, 0.1), 10) * fadeTo(f, s(3, 0), 0, 8)} dim={(i) => (i === 0 ? 1 : 0.25)} pulse={{ 0: s(2, 0.45) }} />
        {/* E: bars */}
        <g opacity={ease(f, s(3, 0.1), 10)}>
          <rect x={X0} y={400} width={barW * 0.6 * ease(f, s(3, 0.3), 24)} height={80} rx={18} fill={VIO} />
          <rect x={X0} y={560} width={barW * 0.7 * ease(f, s(3, 0.6), 24)} height={80} rx={18} fill={RED} opacity={0.85} />
        </g>
      </Stage>
      <TrapCard start={s(0, 0.02)} end={s(1, 0)} letter="B" title="1/3" sub="the lead, 3, over A's 9 votes only" />
      <TrapCard start={s(1, 0.02)} end={s(2, 0)} letter="C" title="2/5" sub="what you'd get if ties were allowed" />
      <TrapCard start={s(2, 0.02)} end={s(3, 0)} letter="D" title="3/5" sub="only the first ballot is for A" />
      <TrapCard start={s(3, 0.02)} letter="E" title="7/10" sub="more than 3/5, the chance A gets the first ballot" />
      <FB x={X0 + 40} y={340} start={s(0, 0.2)} end={s(1, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Tex tex={'\\dfrac{9-6}{\\color{#ef4343}{\\boxed{9}}}=\\dfrac{1}{3}'} size={96} />
          <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>← should be 15</span>
        </div>
      </FB>
      <Txt x={X0} y={700} start={s(1, 0.45)} end={s(2, 0)} size={48} color={AMB}>
        touches 0 twice: ties are not allowed
      </Txt>
      <FB x={X0 + 40} y={530} start={s(2, 0.3)} end={s(3, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Tex tex={'\\dfrac{9}{15}=\\dfrac{3}{5}'} size={90} />
          <span style={{ fontSize: 48, fontWeight: 900, color: RED }}>only the first ballot</span>
        </div>
      </FB>
      <Txt x={X0 + barW * 0.6 + 30} y={410} start={s(3, 0.5)} size={56} color={VIO}>
        3/5 = first ballot is A
      </Txt>
      <Txt x={X0 + barW * 0.7 + 30} y={570} start={s(3, 0.85)} size={56} color={RED}>
        7/10: too big
      </Txt>
      <Txt x={X0} y={700} start={s(3, 0.9)} size={50} color={C.ink}>
        a bigger chance than the first ballot alone? No.
      </Txt>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const M = (i: number, on: number, c: React.ReactNode) => <Mark on={on}>{c}</Mark>;
  void M;
  return (
    <>
      <Stage>
        <Cards word="AAAAAAABB" skin={TEAMS} x0={300} pitch={140} size={110} y={470} show={lin(f, s(0, 0.45), s(0, 0.95), 9)} />
      </Stage>
      <FB x={X0} y={100} start={4} w={1650} wrap>
        <div style={{ background: C.card, borderRadius: 30, padding: '20px 34px', fontSize: 42, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          In a hockey game, <Mark on={s(0, 0.3)}>the Reds beat the Blues 7 to 2</Mark>. Every order of the 9 goals is equally likely. What is the probability that the score is tied at some point <Mark on={s(2, 0.35)}>after the first goal</Mark>?
        </div>
      </FB>
      <Txt x={X0} y={350} start={s(0, 0.5)} size={52} color={ORG}>
        Reds 7
      </Txt>
      <Txt x={X0 + 260} y={350} start={s(0, 0.7)} size={52} color={BLU}>
        Blues 2
      </Txt>
      <Txt x={X0 + 100} y={650} start={s(2, 0.4)} size={64} color={C.ink}>
        <span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 8 }}>0 – 0</span>
      </Txt>
      <Txt x={X0 + 400} y={660} start={s(2, 0.55)} size={44} color={RED}>
        the start doesn't count
      </Txt>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Cards word="AAAAAAABB" skin={TEAMS} x0={300} pitch={140} size={110} y={340} />
    </Stage>
    <FB x={X0} y={100} start={2} w={1650} wrap>
      <div style={{ background: C.card, borderRadius: 30, padding: '20px 34px', fontSize: 42, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        In a hockey game, the Reds beat the Blues 7 to 2. Every order of the 9 goals is equally likely. What is the probability that the score is tied at some point after the first goal?
      </div>
    </FB>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '960px 690px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={690} tick={TICK} />
    </div>
  </>
);

// ---------- variant-sol ----------
const VBLUE = 'BAABAAAAA';
const VROW = 'AABBAAAAA';
const VTWIN = 'BBAAAAAAA';
const SolVariant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const stage = f < s(2, 0) ? 0 : f < s(3, 0.45) ? 1 : 2; // 0 blue-first, 1 ROW, 2 partner
  const word = stage === 0 ? VBLUE : stage === 1 ? VROW : VTWIN;
  const prog = stage === 0 ? lin(f, s(0, 0.05), s(0, 0.45), 9) : stage === 1 ? lin(f, s(2, 0.05), s(2, 0.4), 9) : 9;
  const t3 = s(2, 0.5);
  const fl = (i: number) => (i < 4 ? ease(f, t3 + i * 5, 14) : 0);
  const flipP = ease(f, t3 + 10, 24);
  const e = cue(scene, 4, 'four over nine', 0);
  const end = scene.lines[4].from + scene.lines[4].frames - 4;
  const showWord = word;
  return (
    <>
      <Stage>
        <Cards word={showWord} skin={TEAMS} show={prog} flip={stage === 1 ? fl : undefined} x0={X0} pitch={110} hl={{ a: 0, b: 3, o: ease(f, s(2, 0.4), 10) * (stage === 2 ? 0 : 1) }} size={100} />
        <Graph g={GV} word={stage === 1 ? VROW : word} skin={TEAMS} prog={prog} flipK={stage === 1 ? 4 : 0} flipP={stage === 1 ? flipP : 0} rings={stage === 0 ? [{ j: 2, at: s(0, 0.5), color: AMB }] : [{ j: 4, at: stage === 1 ? s(2, 0.42) : s(3, 0.5), color: AMB }]} />
      </Stage>
      <Txt x={640} y={600} start={s(0, 0.55)} end={s(1, 0)} size={48} color={RED}>
        always a tie
      </Txt>
      <Seq x={1300} y={230} size={64} parts={[{ tex: '\\dfrac{2}{9}', at: s(1, 0.55) }]} />
      <Txt x={1420} y={270} start={s(1, 0.55)} size={44} color={BLU}>
        Blue first
      </Txt>
      <Chip x={X0} y={730} start={s(3, 0.5)} end={s(4, 0)} color={C.ink} size={44}>
        ↔ partner: Blue first
      </Chip>
      <Seq x={1300} y={420} size={64} parts={[{ tex: '\\dfrac{2}{9}', at: s(3, 0.82) }]} />
      <Txt x={1420} y={460} start={s(3, 0.82)} size={44} color={ORG}>
        Red first, then a tie
      </Txt>
      <Seq x={1230} y={610} size={64} parts={[{ tex: '\\dfrac{2}{9}+\\dfrac{2}{9}', at: s(4, 0.05) }, { tex: '=\\dfrac{4}{9}', at: e }]} />
      <Confetti x={1500} y={650} start={end} seed={9} />
      <Chime at={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const t0 = s(0, 0.3);
  const fl = (i: number) => (i < 6 ? ease(f, t0 + i * 6, 14) : 0);
  const flipP = ease(f, t0 + 20, 26);
  return (
    <>
      <Stage>
        <Cards word={BAD} flip={fl} hl={{ a: 0, b: 5, o: ease(f, s(0, 0.1), 10) }} />
        <Graph word={BAD} flipK={6} flipP={flipP} rings={[{ j: 6, at: s(0, 0.1) }]} />
      </Stage>
      <Chip x={X0} y={700} start={s(1, 0.1)} color={RED} size={50}>
        hard to count: A first, then a tie
      </Chip>
      <Txt x={X0 + 840} y={690} start={s(1, 0.15)} size={56} color={MUTED}>
        →
      </Txt>
      <Chip x={1180} y={700} start={s(1, 0.5)} color={GRN} solid size={50}>
        easy to count: B first
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-first': SolFirst,
  'sol1-swap': SolSwap,
  'sol1-answer': SolAnswer,
  'sol2-ring': SolRing,
  'sol2-cancel': SolCancel,
  'sol2-answer': SolAnswer2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': SolVariant,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: ballot box, tallies, a row with unknowns ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Never</span>, <span key="b">Once</span>, <span key="c" style={{ color: RED }}>Tied?</span>]}>
    <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
      <rect x={60} y={120} width={540} height={300} rx={40} fill="#fff" stroke="#cfd5e2" strokeWidth={10} />
      <rect x={200} y={90} width={260} height={26} rx={13} fill="#cfd5e2" />
      <text x={190} y={290} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={112} fill={GRN}>
        A 9
      </text>
      <text x={440} y={290} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={112} fill={VIO}>
        B 6
      </text>
      {[...'AAB A??'.replace(' ', '')].map((ch, i) => (
        <g key={i} transform={`translate(${28 + i * 100} 470)`}>
          <rect width={88} height={104} rx={18} fill={ch === 'A' ? GRN : ch === 'B' ? VIO : '#c7cdd8'} />
          <text x={44} y={54} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill="#fff">
            {ch}
          </text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
void Cross;
void clamp;
void spotXY;
