import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ChoiceRow, type Choice } from './ch';
import { ArcS, Chip, Circ, Dt, FIG, INK, Ln, O, Tint, Wedge, fade, pt, polar, wedgeLbl } from './geo';
import { AMB, BLU, Chime, GRN, Lbl, Say, TICK, Ticks, TokRow, VIO, pulse, tG, tV, tX, type Tok } from './parts';
import { F } from './s1';

const g = FIG;
const Op = O(g);
const rowToks = (f: number, parts: [string, number | null][]): Tok[] => parts.map(([tex, t]) => ({ tex, show: t === null ? 1 : F(f, t, 10) }));

// ---------------- Example 1 ----------------
const E1A = 100;
const E1B = 215;
const E1C = 315;
const eA = pt(g, E1A);
const eB = pt(g, E1B);
const eC = pt(g, E1C);

const Ex1Fig: React.FC<{ children?: React.ReactNode; tri?: number; bShow?: boolean }> = ({ children, tri = 1 }) => (
  <>
    <Circ g={g} />
    <Ln a={eA} b={eB} p={tri} />
    <Ln a={eB} b={eC} p={tri} />
    <Ln a={eC} b={eA} p={tri} />
    {children}
    <Dt p={eA} color={INK} o={tri} />
    <Dt p={eB} o={tri} />
    <Dt p={eC} o={tri} />
    <Lbl p={[428, 168]} text="A" o={tri} />
    <Lbl p={polar(Op, E1B, g.R * g.k + 50)} text="B" o={tri} />
    <Lbl p={polar(Op, E1C, g.R * g.k + 50)} text="C" o={tri} />
  </>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = F(f, at(scene, 0, 0.25), 24);
  const oD = F(f, at(scene, 0, 0.5), 8);
  const wA = F(f, at(scene, 0, 0.8), 10);
  const l50 = F(f, at(scene, 0, 0.88), 8);
  const q = F(f, at(scene, 1, 0.1), 10);
  const wB = F(f, at(scene, 1, 0.25), 10);
  return (
    <>
      <Stage>
        <Ex1Fig tri={tri}>
          <Ln a={Op} b={eB} color={VIO} w={4} dash="12 10" o={q} />
          <Wedge v={eA} a={eB} b={eC} color={GRN} r={60} o={wA} />
          <Wedge v={eB} a={Op} b={eC} color={BLU} r={74} o={wB} fo={0.2} />
          <Dt p={Op} color={VIO} r={11} o={oD} />
          <Lbl p={polar(Op, 60, 50)} text="O" color={VIO} o={oD} />
          <Lbl p={[eA[0], eA[1] + 150]} text="50°" size={56} color={GRN} o={l50} />
          <Lbl p={wedgeLbl(eB, Op, eC, 128)} text="?" size={64} color={C.ink} o={q} />
        </Ex1Fig>
      </Stage>
      <TokRow x={1010} y={190} size={72} toks={rowToks(f, [[`${tG('\\angle BAC')} =`, at(scene, 0, 0.78)], [tG('50^\\circ'), at(scene, 0, 0.88)]])} />
      <TokRow x={1010} y={310} size={72} toks={rowToks(f, [[`${tX('\\angle OBC')} = \\,?`, at(scene, 1, 0.3)]])} />
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = pulse(f, at(scene, 0, 0.28), at(scene, 1, 0.0));
  const rad = F(f, at(scene, 0, 0.45), 20);
  const wO = F(f, at(scene, 0, 0.7), 10);
  const t100 = F(f, at(scene, 1, 0.76), 10);
  const tick = F(f, at(scene, 2, 0.15), 8);
  const tint = F(f, at(scene, 2, 0.4), 14);
  const base = F(f, at(scene, 2, 0.6), 10);
  const t80 = F(f, at(scene, 3, 0.3), 8);
  const hit = at(scene, 3, 0.88);
  const t40 = F(f, hit, 8);
  const qO = 1 - t40;
  return (
    <>
      <Stage>
        <Ex1Fig>
          <Tint pts={[Op, eB, eC]} color={VIO} o={tint} fo={0.14} />
          <ArcS g={g} a0={E1B} a1={E1C} w={12 + 10 * arc} o={0.35 + 0.65 * Math.max(arc, F(f, at(scene, 0, 0.28), 8))} />
          <Ln a={Op} b={eB} color={VIO} w={6} p={rad} />
          <Ln a={Op} b={eC} color={VIO} w={6} p={rad} />
          <Wedge v={eA} a={eB} b={eC} color={GRN} r={60} />
          <Lbl p={[eA[0], eA[1] + 150]} text="50°" size={56} color={GRN} />
          <Wedge v={Op} a={eB} b={eC} color={VIO} r={62} o={wO} />
          <Lbl p={polar(Op, 265, 120)} text="100°" size={52} color={VIO} o={t100} />
          <Ticks p={Op} q={eB} n={1} color={VIO} o={tick} />
          <Ticks p={Op} q={eC} n={1} color={VIO} o={tick} />
          <Wedge v={eB} a={Op} b={eC} color={BLU} r={74} fo={0.28} o={Math.max(base, 0.0)} />
          <Wedge v={eC} a={Op} b={eB} color={BLU} r={74} fo={0.28} o={base} />
          <Lbl p={wedgeLbl(eB, Op, eC, 128)} text="?" size={64} color={C.ink} o={qO} />
          <Lbl p={wedgeLbl(eB, Op, eC, 128)} text="40°" size={52} color={C.green} o={t40} />
          <Lbl p={wedgeLbl(eC, Op, eB, 128)} text="40°" size={52} color={BLU} o={F(f, hit + 14, 8)} />
          <Dt p={Op} color={VIO} r={11} />
          <Lbl p={polar(Op, 60, 50)} text="O" color={VIO} />
        </Ex1Fig>
      </Stage>
      <TokRow x={1010} y={170} size={60} toks={[{ tex: `${tG('\\angle BAC')} = ${tG('50^\\circ')}` }]} />
      <TokRow x={1010} y={255} size={60} toks={[{ tex: `${tX('\\angle OBC')} = \\,?` }]} out={hit} />
      <TokRow x={1010} y={255} size={60} toks={[{ tex: `${tX('\\angle OBC')} = ${tX('40^\\circ')}`, show: t40 }]} />
      <TokRow x={1010} y={400} size={64} toks={rowToks(f, [[`2 \\times ${tG('50^\\circ')} =`, at(scene, 1, 0.45)], [tV('100^\\circ'), at(scene, 1, 0.76)]])} />
      <TokRow x={1010} y={500} size={64} toks={rowToks(f, [[`180^\\circ - ${tV('100^\\circ')} =`, at(scene, 3, 0.1)], ['80^\\circ', at(scene, 3, 0.3)]])} />
      <TokRow x={1010} y={600} size={64} toks={rowToks(f, [[`80^\\circ \\div 2 =`, at(scene, 3, 0.55)], [tX('40^\\circ'), at(scene, 3, 0.88)]])} />
      <Chime at={at(scene, 3, 0.97)} />
    </>
  );
};

// ---------------- Example 2: the star ----------------
const POS = [90, 120, 170, 205, 250, 290, 345, 10, 52];
const SP = POS.map((d) => pt(g, d));
const star = (i: number, k: number) => SP[(i + k + 9) % 9];

type StarProps = { chord?: (i: number) => number; chordDim?: (i: number) => number; dots?: (i: number) => number; wedge?: (i: number) => number; dim?: (i: number) => number; children?: React.ReactNode };
const Star: React.FC<StarProps> = ({ chord = () => 1, chordDim, dots = () => 1, wedge = () => 0, dim = () => 1, children }) => (
  <>
    <Circ g={g} />
    {POS.map((_, i) => (
      <g key={`c${i}`} opacity={(chordDim ?? dim)(i)}>
        <Ln a={SP[i]} b={star(i, 2)} p={chord(i)} w={4} />
      </g>
    ))}
    {children}
    {POS.map((_, i) => (
      <g key={`w${i}`} opacity={dim(i)}>
        <Wedge v={SP[i]} a={star(i, -2)} b={star(i, 2)} color={GRN} r={44} o={wedge(i)} fo={0.4} />
      </g>
    ))}
    {POS.map((_, i) => (
      <Dt key={`d${i}`} p={SP[i]} r={11} o={dots(i) * dim(i)} />
    ))}
  </>
);

const CHOICES = ['180^\\circ', '540^\\circ', '720^\\circ', '900^\\circ', '1260^\\circ'];
const choiceItems = (starts: number[], extra: Partial<Choice>[] = []): Choice[] => CHOICES.map((tex, i) => ({ tex, start: starts[i], ...extra[i] }));

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d0 = at(scene, 0, 0.35);
  const c0 = at(scene, 1, 0.12);
  const w0 = at(scene, 2, 0.1);
  const ch = [at(scene, 3, 0.3), at(scene, 3, 0.55), at(scene, 3, 0.8), at(scene, 4, 0.1), at(scene, 4, 0.6)];
  return (
    <>
      <Stage>
        <Star dots={(i) => pop(f, d0 + i * 7)} chord={(i) => F(f, c0 + i * 9, 9)} wedge={(i) => F(f, w0 + i * 7, 8)} />
      </Stage>
      <Chip x={1010} y={600} o={F(f, at(scene, 2, 0.5), 10)} color={GRN} size={56}>sum = ?</Chip>
      <ChoiceRow x={1000} y={700} items={choiceItems(ch)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Star wedge={() => 1} />
      </Stage>
      <Chip x={1010} y={600} o={1} color={GRN} size={56}>sum = ?</Chip>
      <ChoiceRow x={1000} y={700} items={choiceItems([-30, -30, -30, -30, -30])} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1440px 150px' }}>
        <Countdown scene={scene} seconds={5} x={1440} y={410} tick={TICK} />
      </div>
      {f < 0 && null}
    </>
  );
};

const arcMid = (a0: number, a1: number) => (a0 + ((((a1 - a0) % 360) + 360) % 360) / 2) % 360;

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0..L2: only P0 bright (others dim); from L3 all tips are back
  const allBack = F(f, at(scene, 5, 0.0), 10);
  const dimV = (i: number) => (i === 0 ? 1 : 1 - 0.7 * (1 - allBack) * F(f, at(scene, 1, 0.3), 14));
  const p2p7 = pulse(f, at(scene, 2, 0.5), at(scene, 3, 0.1));
  const farArc = F(f, at(scene, 3, 0.2), 22);
  const farKeep = 1 - allBack;
  const t = [0.14, 0.26, 0.38, 0.5, 0.62].map((x) => at(scene, 4, x));
  const lit = t.map((x) => F(f, x, 6));
  const count = t.filter((x) => f >= x).length;
  const tipOrder = [0, 1, 2, 8, 7];
  const tipT = [0.12, 0.25, 0.38, 0.52, 0.66].map((x) => at(scene, 5, x));
  const tipLit = (i: number) => {
    const k = tipOrder.indexOf(i);
    return k < 0 ? 0 : F(f, tipT[k], 8);
  };
  const tipN = tipT.filter((x) => f >= x).length;
  const smallBlue = F(f, at(scene, 5, 0.05), 8);
  const l4 = at(scene, 6, 0.1);
  const lapDur = 30;
  const lapN = Math.min(5, Math.max(0, Math.floor((f - l4) / lapDur) + 1));
  const lapP = ((f - l4) % lapDur) / lapDur;
  const inLaps = f >= l4 && f < l4 + 5 * lapDur + 6;
  const hit = at(scene, 8, 0.82);
  const flash = pulse(f, hit, hit + 22);
  const counterOpacity = (a: number, b: number) => fade(f, a, b);
  return (
    <>
      <Stage>
        <Star
          dim={dimV}
          chordDim={(i) => (i === 7 ? 1 - 0.7 * (1 - allBack) * F(f, at(scene, 1, 0.3), 14) : dimV(i))}
          wedge={() => 1}
          dots={() => 1}
        >
          {/* far arc of tip P0 */}
          <ArcS g={g} a0={POS[2]} a1={POS[2] + 200 * farArc} w={10} o={farKeep * (farArc > 0 ? 1 : 0)} />
          <Ln a={SP[0]} b={SP[2]} color={GRN} w={9} o={p2p7} />
          <Ln a={SP[0]} b={SP[7]} color={GRN} w={9} o={p2p7} />
          {/* the five small arcs, lit one by one */}
          {[2, 3, 4, 5, 6].map((gi, k) => (
            <g key={gi}>
              <ArcS g={g} a0={POS[gi]} a1={POS[(gi + 1) % 9]} w={20} o={lit[k] * farKeep} color={AMB} />
              <Lbl p={polar(Op, arcMid(POS[gi], POS[(gi + 1) % 9]), g.R * g.k - 50)} text={String(k + 1)} size={48} color={AMB} o={lit[k] * farKeep} />
            </g>
          ))}
          {/* one small arc (P4 -> P5) in blue, the tips whose far arc holds it */}
          <ArcS g={g} a0={POS[4]} a1={POS[5]} w={20} color={BLU} o={smallBlue * (f < at(scene, 6, 0.0) ? 1 : 0)} />
          {tipOrder.map((i) => (
            <Dt key={i} p={SP[i]} color={GRN} r={16} o={tipLit(i) * (f < at(scene, 6, 0.0) ? 1 : 0)} ring={tipLit(i) * 0.0} />
          ))}
          {inLaps && <ArcS g={g} a0={90 + lapP * 360} a1={90 + lapP * 360 + 70} w={16} color={AMB} o={1} r={g.R + 0.18} />}
          {inLaps && <Circ g={g} r={g.R + 0.18} o={0.0} />}
        </Star>
        <g opacity={flash}>
          {POS.map((_, i) => (
            <Wedge key={i} v={SP[i]} a={star(i, -2)} b={star(i, 2)} color={GRN} r={52} fo={0.5} w={6} />
          ))}
        </g>
      </Stage>
      <Chip x={1010} y={170} o={fade(f, at(scene, 1, 0.5), at(scene, 4, 0.0))} color={GRN} size={44}>on the circle → inscribed</Chip>
      <Chip x={1010} y={300} o={counterOpacity(at(scene, 4, 0.6), at(scene, 5, 0.0))} color={AMB} size={50}>5 of 9 small arcs</Chip>
      <Say x={1010} y={178} start={t[0]} out={at(scene, 4, 0.6) - 4} size={96} weight={900} color={AMB} w={300}>{String(Math.max(count, 1))}</Say>
      <Chip x={1010} y={300} o={counterOpacity(at(scene, 5, 0.7), at(scene, 6, 0.0))} color={GRN} size={50}>{`${tipN} tips`}</Chip>
      <Chip x={1010} y={300} o={counterOpacity(at(scene, 6, 0.1), at(scene, 8, 0.0))} color={AMB} size={50}>{`${Math.max(lapN, 1)} ${lapN > 1 ? 'copies' : 'lap'} of the circle`}</Chip>
      <TokRow x={1010} y={410} size={62} toks={rowToks(f, [[`5 \\times 360^\\circ =`, at(scene, 7, 0.1)], [tV('1800^\\circ'), at(scene, 7, 0.72)]])} />
      <TokRow x={1010} y={510} size={62} toks={rowToks(f, [[`1800^\\circ \\div 2 =`, at(scene, 8, 0.3)], [`{\\color{#21c45d}900^\\circ}`, at(scene, 8, 0.82)]])} />
      <ChoiceRow
        x={1000}
        y={700}
        items={choiceItems(
          [-30, -30, -30, -30, -30],
          [
            { dim: at(scene, 11, 0.0), tag: { node: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><MiniStar /></span>, start: at(scene, 11, 0.1) } },
            { dim: at(scene, 12, 0.62), tag: { node: '3 arcs', start: at(scene, 12, 0.8) } },
            { dim: at(scene, 12, 0.0), tag: { node: '4 arcs', start: at(scene, 12, 0.35) } },
            { right: hit },
            { dim: at(scene, 9, 0.0), tag: { node: <span>(9 − 2) × 180°</span>, start: at(scene, 9, 0.4) } },
          ],
        )}
      />
      <Chime at={at(scene, 8, 0.97)} />
    </>
  );
};

const MiniStar: React.FC = () => {
  // five-point star (the famous one)
  const pts = [0, 2, 4, 1, 3].map((k) => [30 + 24 * Math.sin((k * 2 * Math.PI) / 5), 30 - 24 * Math.cos((k * 2 * Math.PI) / 5)]);
  return (
    <svg width={52} height={52} viewBox="0 0 60 60">
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.muted} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

void ease;
