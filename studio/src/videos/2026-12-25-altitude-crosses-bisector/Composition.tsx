import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  AMBERFILL, AnsChip, ArcAt, BLUE, BLUEFILL, ChoiceRow, Chip, Fig, FULL, GREEN, Lbl, lerp, M, mixView, NEVER, ORANGE, OK, PURP, PURPFILL, PX, Poly,
  pulse, R, RED, RightMark, Seg, SLUG, Tag, Ticks, TICK, ZOOM, type V,
} from './parts';

export { SLUG };

const GT = (s: string) => `\\textcolor{#0cc281}{\\text{${s}}}`;
const PT = (s: string) => `\\textcolor{#7b61ff}{\\text{${s}}}`;

/** Arc at `c` between the rays to p1 and p2 (screen points), the short way round. */
const between = (c: V, p1: V, p2: V) => {
  const ang = (t: V) => (Math.atan2(t[1] - c[1], t[0] - c[0]) * 180) / Math.PI;
  const a0 = ang(p1);
  let a1 = ang(p2);
  if (a1 - a0 > 180) a1 -= 360;
  if (a1 - a0 < -180) a1 += 360;
  return { a0, a1 };
};

const useL = (scene: Parameters<SceneComponent>[0]['scene']) => (i: number, t = 0) => at(scene, i, t);

// ---------- intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const glow = pulse(f, l(0, 0.1), l(0, 0.9));
  const red = ease(f, l(0, 0.55), 12);
  const brk = ease(f, l(1, 0.1), 24);
  return (
    <>
      <Fig v={FULL} ch={1} aq={1} H={1} P={1} Q={1} caOp={1} cpThick={0.35 + 0.65 * glow}
        svg={(p) => {
          const cp = lerp(p(M.C), p(M.P), 0.5), ca = lerp(p(M.C), p(M.A), 0.5);
          const s = brk * 0.45;
          return (
            <g opacity={red * (1 - brk)}>
              <Seg a={cp} b={lerp(cp, ca, 0.5 - s)} color={RED} w={7} dash="10 10" />
              <Seg a={ca} b={lerp(ca, cp, 0.5 - s)} color={RED} w={7} dash="10 10" />
            </g>
          );
        }} />
      <Tag x={PX + 40} y={340} start={0} size={110} color={red > 0.5 ? RED : C.ink}>CP = 7?</Tag>
    </>
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const arrive = ease(f, l(3, 0.3), 30);
  const pAnim = ease(f, l(3, 0.55), 10), qAnim = ease(f, l(3, 0.8), 10);
  const sc = 1 + 0.2 * pulse(f, l(4, 0.2), l(4, 0.5));
  return (
    <>
      <Fig v={FULL} cM={ease(f, l(0, 0.6), 10)} caOp={1} cbOp={ease(f, l(1, 0.65), 12)}
        ch={ease(f, l(2, 0.45), 26)} hM={ease(f, l(2, 0.85), 10)} H={ease(f, l(2, 0.5), 10)}
        aq={arrive} arcs={ease(f, l(3, 0.45), 14)} P={pAnim} Q={qAnim}
        cpThick={ease(f, l(4, 0.3), 12)} cpLbl="?" cpLblOp={ease(f, l(4, 0.3), 12)} scaleTag={0.5 + 0.5 * sc / 1.2 + pulse(f, l(4, 0.1), l(4, 0.4)) * 0.5} />
      <div style={{ position: 'absolute', left: PX - 20, top: 110, width: 890, background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: 38, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>
        Right triangle ABC has its right angle at C, with CA = 7 and CB = 24. Segment CH is the altitude to AB. The bisector of angle A meets CH at P and CB at Q. The figure is not drawn to scale. What is CP?
      </div>
      <ChoiceRow y={470} start={l(4, 0.5)} />
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const hg = pulse(f, l(1, 0.1), l(1, 0.4));
  const cp = pulse(f, l(2, 0.4), l(2, 0.9));
  return (
    <>
      <Fig v={FULL} cM={1} caOp={1} cbOp={1} ch={1} hM={1} H={1} aq={1} arcs={ease(f, l(1, 0.5), 18)} P={1} Q={1}
        phOp={0.3} cpThick={0.5 + 0.5 * cp} cpLbl="?" cpLblOp={1}
        svg={(p) => <RightMark at={p(M.H)} to1={p(M.C)} to2={p(M.A)} size={26 + 14 * hg} color={OK} op={hg} />} />
      <Chip x={PX} y={220} start={l(1, 0.1)} color={BLUE}><Tex tex="\text{right angle at }H" size={50} /></Chip>
      <Chip x={PX} y={350} start={l(1, 0.55)} color={GREEN}><Tex tex={`\\text{two equal ${'\\textcolor{#0cc281}{green}'} parts}`} size={50} /></Chip>
      <Chip x={PX} y={500} start={l(2, 0.1)} color={ORANGE} bg="rgba(249,115,22,0.12)"><Tex tex="CP=\;?" size={60} /></Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={FULL} cM={1} caOp={1} cbOp={1} ch={1} hM={1} H={1} aq={1} arcs={1} P={1} Q={1} cpThick={1} cpLbl="?" cpLblOp={1} />
    <Countdown scene={scene} seconds={5} x={1420} y={410} tick={TICK} />
    <ChoiceRow y={690} start={0} />
  </>
);

// ---------- solution 1 ----------

const Sol1Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const v = ZOOM;
  const z = 1;
  const fig = (p: (q: V) => V) => {
    const C0 = p(M.C), A = p(M.A), Pp = p(M.P), Q = p(M.Q), H = p(M.H);
    const acq = ease(f, l(1, 0.1), 14) * (1 - ease(f, l(3, 0.05), 14));
    const aph = ease(f, l(3, 0.1), 14) * (1 - ease(f, l(6, 0), 14));
    const cpq = ease(f, l(6, 0.1), 14);
    const hl = pulse(f, l(5, 0.05), l(5, 0.8));
    const qa = between(Q, C0, A), pr = between(Pp, A, H), pl = between(Pp, C0, Q);
    const qArc = ease(f, l(2, 0.55), 14);
    const pRight = ease(f, l(4, 0.55), 14) * (1 - ease(f, l(5, 0.45), 18));
    const pLeft = ease(f, l(5, 0.45), 18);
    const tk = ease(f, l(7, 0.35), 12);
    return (
      <>
        <Poly pts={[A, C0, Q]} fill={BLUEFILL} op={acq} />
        <Poly pts={[A, Pp, H]} fill={AMBERFILL} op={aph} />
        <Poly pts={[C0, Pp, Q]} fill={PURPFILL} op={cpq} />
        <Seg a={A} b={Q} color={ORANGE} w={8 + 8 * hl} op={hl} />
        <Seg a={C0} b={H} color={BLUE} w={8 + 8 * hl} op={hl} />
        <RightMark at={C0} to1={A} to2={p(M.B)} op={ease(f, l(1, 0.4), 10)} color={OK} size={30} />
        <RightMark at={H} to1={C0} to2={A} op={ease(f, l(3, 0.4), 10)} color={OK} size={26} />
        <ArcAt c={Q} r={52} {...qa} color={PURP} w={9} dbl op={qArc} />
        <ArcAt c={Pp} r={52} {...pr} color={PURP} w={9} dbl op={pRight} />
        <ArcAt c={Pp} r={52} {...pl} color={PURP} w={9} dbl op={Math.max(pLeft, 0)} />
        <Ticks a={C0} b={Pp} op={tk} color={RED} />
        <Ticks a={C0} b={Q} op={tk} color={RED} />
        <Seg a={Q} b={lerp(Q, Pp, 0)} op={0} />
      </>
    );
  };
  const aha = pulse(f, l(7, 0.3), l(7, 0.95));
  return (
    <>
      <Fig v={v} zoom={z} cM={1} caOp={1} cbOp={0} ch={1} hM={1} H={1} aq={1} arcs={1} P={1} Q={1} cpThick={1} cpLbl="?" cpLblOp={1 - ease(f, l(7, 0.3), 10)} svg={fig} />
      <R y={150} tex={`\\angle Q=90^\\circ-${GT('green')}=${PT('purple')}`} size={52} start={l(2, 0.3)} />
      <R y={290} tex={`\\angle APH=90^\\circ-${GT('green')}=${PT('purple')}`} size={52} start={l(4, 0.3)} />
      <Tag x={PX} y={420} start={l(5, 0.4)} size={48} color={PURP}>straight across P: equal</Tag>
      <R y={540} tex="CP=CQ" size={96 + 20 * aha} start={l(7, 0.25)} color={RED} />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const flip = ease(f, l(6, 0.7), 8);
  const slide = ease(f, l(7, 0.1), 40);
  const glow2 = pulse(f, l(2, 0.1), l(2, 0.9));
  const tOp = ease(f, l(3, 0.4), 14);
  const acq = ease(f, l(4, 0.25), 14), abq = ease(f, l(4, 0.7), 14);
  return (
    <>
      <Fig v={FULL} cM={1} caOp={1} cbOp={1} ch={1} hM={1} H={1} aq={1} arcs={1} P={1} Q={1} cpThick={1} abOp={ease(f, l(1, 0.65), 12)}
        svg={(p) => {
          const C0 = p(M.C), A = p(M.A), B = p(M.B), Q = p(M.Q), T = p(M.T);
          return (
            <>
              <Poly pts={[A, C0, Q]} fill={BLUEFILL} op={acq} />
              <Poly pts={[A, B, Q]} fill={AMBERFILL} op={abq} />
              <Ticks a={C0} b={p(M.P)} op={ease(f, l(0, 0), 4)} color={RED} />
              <Ticks a={C0} b={Q} op={ease(f, l(0, 0), 4)} color={RED} />
              <Seg a={C0} b={A} color={GREEN} w={8 + 8 * glow2} op={glow2} />
              <Seg a={A} b={B} color={GREEN} w={8 + 8 * glow2} op={glow2} />
              <Seg a={A} b={Q} color={ORANGE} w={8 + 8 * glow2} op={glow2} />
              <Seg a={Q} b={T} p={tOp} color={PURP} w={7} />
              <RightMark at={T} to1={Q} to2={A} op={ease(f, l(3, 0.75), 10)} size={22} />
            </>
          );
        }}
        html={(p) => {
          const Q = p(M.Q), P = p(M.P), C0 = p(M.C), T = p(M.T);
          const cq = lerp(C0, Q, 0.5);
          const xAt = lerp([cq[0] - 40, cq[1]], [760, 700], slide);
          const val = flip > 0.5;
          return (
            <>
              <Lbl x={xAt[0]} y={xAt[1]} tex={val ? 'CP=\\dfrac{21}{4}' : 'x'} op={ease(f, l(0, 0.5), 12)} color={val ? OK : RED} size={val ? 52 : 56} />
              <Lbl x={(lerp(Q, T, 0.5))[0] + 30} y={(lerp(Q, T, 0.5))[1] - 34} tex="x" op={tOp} color={PURP} />
            </>
          );
        }} />
      <R y={110} tex="7^2+24^2=49+576=625" size={50} start={l(1, 0.15)} />
      <R y={190} tex="AB=25" size={54} start={l(1, 0.65)} />
      <R y={290} tex={`\\textcolor{#3c83f6}{7x}+\\textcolor{#f59e0b}{25x}=7\\cdot24`} size={56} start={l(5, 0.45)} />
      <R y={390} tex="32x=168" size={56} start={l(6, 0.1)} />
      <R y={470} tex="x=\dfrac{168}{32}=\dfrac{21}{4}" size={56} start={l(6, 0.55)} />
      <Tag x={PX} y={290} start={l(4, 0.3)} end={l(5, 0.4)} size={46} color={BLUE}>base 7, height x</Tag>
      <Tag x={PX} y={360} start={l(4, 0.75)} end={l(5, 0.4)} size={46} color="#d97706">base 25, height x</Tag>
      <AnsChip x={PX + 520} y={400} start={l(7, 0.35)} chime={l(7, 1)} tex="\dfrac{21}{4}" letter="A" />
      <ChoiceRow y={690} start={l(0, 0.1)} hi={0} hiOp={ease(f, l(7, 0.5), 10)} />
    </>
  );
};

// ---------- solution 2 ----------

const Sol2Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const hl = pulse(f, l(0, 0.05), l(0, 0.8));
  const drops = ease(f, l(2, 0.1), 16) * (1 - ease(f, l(3, 0), 12));
  const acp = ease(f, l(1, 0.55), 14);
  const aph = ease(f, l(1, 0.75), 14);
  const thick = ease(f, l(3, 0.1), 12);
  const ahg = pulse(f, l(3, 0.4), l(3, 0.95));
  const side = ease(f, l(5, 0.2), 10);
  const tri = (x: number, y: number, lbl: [string, string, string], op: number, k = 12.5) => {
    const bw = 7 * k, vh = 24 * k;
    const Aa: V = [x, y], Hh: V = [x + bw, y], Cc: V = [x + bw, y - vh];
    const mark = between(Aa, Hh, Cc);
    return (
      <>
        <Stage>
          <g opacity={op}>
            <Poly pts={[Aa, Hh, Cc]} fill="rgba(51,51,51,0.05)" stroke={C.ink} w={7} />
            <RightMark at={Hh} to1={Aa} to2={Cc} size={22} />
            <ArcAt c={Aa} r={60} a0={mark.a1} a1={mark.a0} color={GREEN} w={9} />
          </g>
        </Stage>
        <Lbl x={Aa[0] - 36} y={Aa[1] + 4} tex={lbl[0]} op={op} />
        <Lbl x={Hh[0] + 36} y={Hh[1] + 6} tex={lbl[1]} op={op} />
        <Lbl x={Cc[0] + 36} y={Cc[1] - 22} tex={lbl[2]} op={op} />
        {lbl[2] === 'B' && <Lbl x={lerp(Aa, Cc, 0.5)[0] - 50} y={lerp(Aa, Cc, 0.5)[1] - 20} tex="25" op={op * side} color={OK} />}
        {lbl[2] === 'B' && <Lbl x={lerp(Aa, Hh, 0.5)[0]} y={Aa[1] + 38} tex="7" op={op * side} size={44} />}
      </>
    );
  };
  const mini = ease(f, l(4, 0.3), 14) * 1;
  
  const miniEnd = 1;
  return (
    <>
      <Fig v={ZOOM} zoom={1} cM={1} caOp={1} cbOp={0} ch={1} hM={1} H={1} aq={1} arcs={1} P={1} Q={1} cpThick={1} cpLbl="?" cpLblOp={1}
        svg={(p) => {
          const C0 = p(M.C), A = p(M.A), Pp = p(M.P), H = p(M.H), D = p(M.D);
          return (
            <>
              <Seg a={C0} b={H} color={BLUE} w={8 + 8 * hl} op={hl} />
              <Poly pts={[A, C0, H]} stroke={C.ink} w={10} op={ease(f, l(1, 0.1), 14)} />
              <Poly pts={[A, C0, Pp]} fill={BLUEFILL} op={acp} />
              <Poly pts={[A, Pp, H]} fill={AMBERFILL} op={aph} />
              <Seg a={Pp} b={D} color={PURP} w={7} op={drops} />
              <RightMark at={D} to1={C0} to2={Pp} op={drops} size={22} />
              <Seg a={Pp} b={H} color={PURP} w={7} op={drops} />
              <Seg a={Pp} b={H} color={ORANGE} w={13} op={thick} />
              <Seg a={A} b={H} color={GREEN} w={8 + 12 * ahg} op={ahg} />
            </>
          );
        }} />
      <R y={150} tex="\dfrac{\text{area }ACP}{\text{area }APH}=\dfrac{AC}{AH}" size={50} start={l(2, 0.35)} end={l(3, 0)} />
      <R y={150} tex="\dfrac{CP}{PH}=\dfrac{AC}{AH}" size={54} start={l(3, 0.35)} end={l(4, 0)} />
      <Stage><g /></Stage>
      {mini > 0 && tri(1030, 450, ['A', 'H', 'C'], mini * (1 - ease(f, l(5, 0), 1) * 0), 12.5)}
      {mini > 0 && tri(1400, 450, ['A', 'C', 'B'], ease(f, l(4, 0.6), 14), 12.5)}
      <R y={540} tex="\dfrac{AC}{AH}=\dfrac{AB}{AC}=\dfrac{25}{7}" size={52} start={l(5, 0.2)} />
      <R y={670} tex="CP:PH=25:7" size={64} start={l(5, 0.75)} color={OK} />
      {miniEnd < 0 ? null : null}
    </>
  );
};

const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const bar = ease(f, l(0, 0.1), 30);
  const cancel = ease(f, l(3, 0.5), 14);
  const rowsEnd = l(3, 0);
  const BX = PX, BW = 800, by = 130, part = BW / 32;
  return (
    <>
      <Fig v={FULL} cM={1} caOp={1} cbOp={1} abOp={1} ch={1} hM={1} H={1} aq={1} arcs={1} P={1} Q={1} cpThick={1} cpLbl="?" cpLblOp={1} />
      <Stage>
        <g opacity={bar}>
          <rect x={BX} y={by} width={25 * part * bar} height={64} fill={BLUEFILL} stroke={BLUE} strokeWidth={5} />
          <rect x={BX + 25 * part} y={by} width={7 * part * bar} height={64} fill="rgba(107,114,128,0.30)" stroke="#6b7280" strokeWidth={5} />
          {Array.from({ length: 31 }, (_, i) => <line key={i} x1={BX + (i + 1) * part * bar} y1={by} x2={BX + (i + 1) * part * bar} y2={by + 64} stroke={C.ink} strokeWidth={2} opacity={0.5} />)}
        </g>
      </Stage>
      <Lbl x={BX + 12.5 * part} y={by + 104} tex="CP:\;25" size={48} color={BLUE} op={bar} halo={false} />
      <Lbl x={BX + 28.5 * part} y={by + 104} tex="PH:\;7" size={48} color="#6b7280" op={bar} halo={false} />
      <R y={290} tex="25+7=32" size={56} start={l(0, 0.7)} end={rowsEnd} />
      <R y={390} tex="7\cdot24=25\cdot CH" size={56} start={l(1, 0.5)} end={rowsEnd} />
      <R y={490} tex="CH=\dfrac{168}{25}" size={56} start={l(2, 0.4)} end={rowsEnd} />
      <R y={290} tex="CP=\dfrac{25}{32}\cdot\dfrac{168}{25}" size={56} start={l(3, 0.15)} />
      <Stage>
        <g opacity={cancel} stroke={RED} strokeWidth={6} strokeLinecap="round">
          <line x1={PX + 197} y1={338} x2={PX + 272} y2={290} />
          <line x1={PX + 348} y1={428} x2={PX + 412} y2={382} />
        </g>
      </Stage>
      <R y={440} tex="=\dfrac{168}{32}=\dfrac{21}{4}" size={56} start={l(4, 0.2)} color="#0e8a45" />
      <AnsChip x={PX + 570} y={440} start={l(4, 0.6)} chime={l(4, 1)} tex="\dfrac{21}{4}" letter="A" />
      <Tag x={PX} y={720} start={l(5, 0.3)} size={46} color="#0a6e4a">Know the altitude? Split it 25 : 7.</Tag>
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const g1 = pulse(f, l(1, 0.1), l(1, 0.95));
  const chG = pulse(f, l(2, 0.1), l(2, 0.95));
  const phFade = 1 - ease(f, l(2, 0.55), 14);
  const dG = pulse(f, l(3, 0.1), l(3, 0.95));
  const eG = pulse(f, l(5, 0.2), l(5, 1));
  return (
    <>
      <Fig v={FULL} cM={1} caOp={1} cbOp={1} abOp={1} ch={1} hM={1} H={1} aq={1} arcs={1} P={1} Q={1} cpThick={1} cpLbl="?" cpLblOp={1} phOp={phFade * 0.7 + 0.3 * (1 - chG)}
        svg={(p) => {
          const C0 = p(M.C), A = p(M.A), B = p(M.B), H = p(M.H), Q = p(M.Q), P = p(M.P);
          return (
            <>
              <Seg a={C0} b={A} color={GREEN} w={8 + 10 * g1} op={g1} />
              <Seg a={A} b={B} color={GREEN} w={8 + 10 * g1} op={g1} />
              <Seg a={C0} b={H} color={RED} w={15} op={chG * phFade} />
              <Seg a={C0} b={P} color={RED} w={15} op={chG} />
              <Seg a={C0} b={A} color={RED} w={16} op={dG} />
              <Seg a={C0} b={P} color={RED} w={16} op={dG} />
              <Seg a={Q} b={B} color={RED} w={16} op={eG} />
            </>
          );
        }} />
      <R x={PX} y={100} tex={`\\textcolor{#ef4343}{B}\\;\\dfrac{7}{7+\\textcolor{#ef4343}{\\cancel{24}}}\\cdot24=\\dfrac{168}{31}`} size={46} start={l(0, 0.1)} />
      <R x={PX} y={235} tex={`\\dfrac{7}{7+25}\\cdot24=\\dfrac{21}{4}`} size={46} start={l(0, 0.65)} color="#0e8a45" />
      <R x={PX} y={380} tex={`\\textcolor{#ef4343}{C}\\;\\;CH=\\dfrac{168}{25}`} size={46} start={l(2, 0.15)} />
      <R x={PX} y={500} tex={`\\textcolor{#ef4343}{D}\\;\\;CP=CA=7`} size={46} start={l(3, 0.2)} />
      <R x={PX} y={570} tex={`CP<CH=\\dfrac{168}{25}<\\dfrac{175}{25}=7`} size={46} start={l(4, 0.15)} />
      <R x={PX} y={700} tex={`\\textcolor{#ef4343}{E}\\;\\;QB=24-\\dfrac{21}{4}=\\dfrac{75}{4}`} size={46} start={l(5, 0.1)} />
    </>
  );
};

// ---------- variant ----------

const VFig: React.FC<{ ab?: number; ticks?: number; xOp?: number; swap?: number; pLbl?: number; cpLbl?: string; extra?: React.ReactNode }> = ({ ab = 0, ticks = 0, xOp = 0, swap = 1, pLbl = 0, cpLbl = '?' }) => (
  <Fig v={FULL} cM={1} cbOp={0} caOp={0} abOp={0} ch={1} hM={1} H={1} aq={1} arcs={1} P={1} Q={1} cpThick={1} cpLbl={cpLbl} cpLblOp={pLbl}
    svg={(p) => (
      <>
        <Ticks a={p(M.C)} b={p(M.P)} op={ticks} color={RED} />
        <Ticks a={p(M.C)} b={p(M.Q)} op={ticks} color={RED} />
      </>
    )}
    html={(p) => {
      const C0 = p(M.C), A = p(M.A), B = p(M.B), Q = p(M.Q), P = p(M.P);
      const cq = lerp(C0, Q, 0.5), cp = lerp(C0, P, 0.5);
      return (
        <>
          <Lbl x={(C0[0] + A[0]) / 2} y={C0[1] + 52} tex="7" op={1 - swap} />
          <Lbl x={(C0[0] + A[0]) / 2} y={C0[1] + 52} tex="8" op={swap} />
          <Lbl x={C0[0] - 52} y={p([0, 480])[1]} tex="24" op={1 - swap} />
          <Lbl x={C0[0] - 52} y={p([0, 480])[1]} tex="15" op={swap} />
          <Lbl x={lerp(A, B, 0.5)[0] + 56} y={lerp(A, B, 0.5)[1]} tex="17" op={ab} />
          <Lbl x={cq[0] - 40} y={cq[1]} tex="x" op={xOp} color={RED} />
          <Lbl x={cp[0] - 34} y={cp[1] - 50} tex="x" op={xOp} color={RED} />
        </>
      );
    }} />
);

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  return (
    <>
      <VFig swap={ease(f, l(0, 0.35), 8)} pLbl={ease(f, l(1, 0.2), 10)} />
      <Chip x={PX} y={230} start={l(0, 0.4)} color={GREEN}><Tex tex="CA=8" size={56} /></Chip>
      <Chip x={PX} y={360} start={l(0, 0.7)} color={GREEN}><Tex tex="CB=15" size={56} /></Chip>
      <Chip x={PX} y={510} start={l(1, 0.2)} color={ORANGE} bg="rgba(249,115,22,0.12)"><Tex tex="CP=\;?" size={60} /></Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig swap={1} pLbl={1} />
    <Countdown scene={scene} seconds={5} x={1420} y={470} tick={TICK} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  return (
    <>
      <VFig swap={1} ab={ease(f, l(0, 0.7), 12)} ticks={ease(f, l(1, 0.3), 12)} xOp={ease(f, l(1, 0.5), 12)} pLbl={0} />
      <R y={120} tex="8^2+15^2=64+225=289=17^2" size={50} start={l(0, 0.15)} />
      <R y={250} tex={`\\textcolor{#3c83f6}{8x}+\\textcolor{#f59e0b}{17x}=8\\cdot15`} size={56} start={l(2, 0.35)} />
      <R y={370} tex="25x=120" size={56} start={l(3, 0.1)} />
      <R y={470} tex="x=\dfrac{120}{25}=\dfrac{24}{5}" size={56} start={l(3, 0.5)} />
      <AnsChip x={PX + 440} y={400} start={l(3, 0.8)} chime={l(3, 1)} tex="CP=\dfrac{24}{5}" letter="" />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = useL(scene);
  const pq = pulse(f, l(0, 0.6), l(0, 0.95));
  const tk = ease(f, l(1, 0.3), 12);
  const arr = ease(f, l(1, 0.5), 16);
  return (
    <>
      <Fig v={FULL} cM={1} ch={1} hM={1} H={1} aq={ease(f, l(0, 0.3), 22)} arcs={ease(f, l(0, 0.1), 14)} P={1 + 0.5 * pq} Q={1 + 0.5 * pq}
        cpThick={tk} cpColor={ORANGE}
        svg={(p) => {
          const C0 = p(M.C), P = p(M.P), Q = p(M.Q);
          return (
            <>
              <Seg a={C0} b={Q} color={ORANGE} w={15} op={tk} />
              <Ticks a={C0} b={P} op={tk} color={RED} />
              <Ticks a={C0} b={Q} op={tk} color={RED} />
              <circle cx={P[0]} cy={P[1]} r={9 + 14 * pq} fill="none" stroke={ORANGE} strokeWidth={5} opacity={pq} />
              <circle cx={Q[0]} cy={Q[1]} r={9 + 14 * pq} fill="none" stroke={ORANGE} strokeWidth={5} opacity={pq} />
              <Seg a={lerp(C0, [C0[0] - 90, C0[1] - 60], 0)} b={C0} op={0} />
            </>
          );
        }} />
      <Tag x={PX + 20} y={330} start={l(1, 0.3)} size={90} color={RED}>
        {arr > 0 ? 'CP = CQ' : ''}
      </Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angles': Sol1Angles,
  'sol1-area': Sol1Area,
  'sol2-ratio': Sol2Ratio,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): bottom part of the figure, CA = 7, CH and AQ crossing at P, CP thick with a big "?". No ticks, no answer.
export const Thumb: React.FC = () => {
  const U = 1.3, ox = 60, oy = 410;
  const p = (q: V): V => [ox + q[0] * U, oy - q[1] * U];
  const Cc = p(M.C), A = p(M.A), H = p(M.H), P = p(M.P), Q = p(M.Q), top = p([181, 330]), cb = p([0, 330]);
  const t = (x: number, y: number, s: string, col: string, size = 60) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={10}>{s}</text>
  );
  void mixView; void NEVER; void RED; void PURP; void PURPFILL; void ArcAt; void R; void PX; void Lbl; void Chip; void AnsChip; void ChoiceRow; void FULL; void ZOOM; void GREEN; void Poly;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find This', <span key="w" style={{ color: C.red }}>Piece!</span>]}>
      <svg viewBox="0 0 650 500" style={{ width: '100%', height: '100%' }}>
        <polygon points={`${Cc} ${A} ${top} ${cb}`} fill="rgba(51,51,51,0.05)" />
        <line x1={Cc[0]} y1={Cc[1]} x2={A[0]} y2={A[1]} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={Cc[0]} y1={Cc[1]} x2={cb[0]} y2={cb[1]} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={A[0]} y1={A[1]} x2={top[0]} y2={top[1]} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={Cc[0]} y1={Cc[1]} x2={H[0]} y2={H[1]} stroke={BLUE} strokeWidth={9} strokeLinecap="round" />
        <line x1={A[0]} y1={A[1]} x2={Q[0]} y2={Q[1]} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />
        <line x1={Cc[0]} y1={Cc[1]} x2={P[0]} y2={P[1]} stroke={ORANGE} strokeWidth={20} strokeLinecap="round" />
        <RightMark at={Cc} to1={A} to2={cb} size={34} />
        <RightMark at={H} to1={Cc} to2={A} size={28} />
        <circle cx={P[0]} cy={P[1]} r={11} fill={C.ink} />
        {t((Cc[0] + A[0]) / 2, Cc[1] + 44, '7', C.ink, 64)}
        {t(P[0] - 140, P[1] - 28, '?', RED, 150)}
        {t(P[0] + 4, P[1] - 44, 'P', C.ink, 56)}
      </svg>
    </ThumbFrame>
  );
};
