import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  AMBER, Brace, Card, ChoicePills, Chip, Dt, FULL, Fig, FigSvg, G, GREEN, L, Ln, M, PURPLE, Poly, Pulse, QUART, QuestionCard, RED, Rt, Svg, TICK, Ticks, TexRow, Tx, XY, lerpM, mid,
} from './parts';

/** "9" label position: just inside the circle, off the middle of the long side */
export const nine = (k = 1.9): XY => {
  const m = mid(G.P, G.Q);
  return [m[0] - (G.b / 9) * k, m[1] - (G.a / 9) * k];
};
const touch4: XY[] = [[0, 10], [10, 0], [-10, 0], [0, -10]];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = ease(f, L(scene, 1, 0.05), 18);
  const strike = ease(f, L(scene, 0, 0.78), 10);
  const pulse = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 1, 0.3)) / 40)) * Math.PI);
  return (
    <>
      <FigSvg>
        <Fig m={FULL} tri={0.45 + 0.4 * pulse} />
        <Tx m={FULL} p={[0, -10]} dy={38} start={0}>20</Tx>
        <Tx m={FULL} p={nine()} start={0} size={60}>9</Tx>
      </FigSvg>
      {s < 1 && (
        <div style={{ position: 'absolute', left: 760, top: 200, transform: `scale(${1 - s}) rotate(${-6 * (1 - s)}deg)`, transformOrigin: 'left top', opacity: 1 - s, background: '#fff', border: `8px solid ${RED}`, color: RED, borderRadius: 28, padding: '10px 50px', fontSize: 150, fontWeight: 900, boxShadow: '0 10px 30px rgba(239,67,67,0.25)' }}>
          <span style={{ position: 'relative' }}>
            20?
            <span style={{ position: 'absolute', left: -14, top: '54%', height: 12, width: `${strike * 112}%`, background: C.ink, borderRadius: 6, transform: 'rotate(-4deg)' }} />
          </span>
        </div>
      )}
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = ease(f, 4, L(scene, 0, 0.4) - 4);
  const ci = ease(f, L(scene, 0, 0.4), L(scene, 0, 0.85) - L(scene, 0, 0.4));
  const line = ease(f, L(scene, 1, 0.1), 20);
  const tri = ease(f, L(scene, 1, 0.55), 18);
  const glow = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 2, 0.35)) / 40)) * Math.PI);
  return (
    <>
      <QuestionCard x={900} y={100} w={980} size={40} />
      <FigSvg>
        <Fig m={FULL} sq={sq} ci={ci} tri={tri * 0.45} triStroke={tri} />
        {touch4.map((p, i) => <Dt key={i} m={FULL} p={p} color={C.violet} start={L(scene, 0, 0.88) + i * 5} />)}
        <Ln m={FULL} a={G.P} b={G.Q} color={C.violet} w={7} start={L(scene, 1, 0.1)} dur={20} op={line > 0 && tri < 1 ? 1 : 0} />
        <Ln m={FULL} a={G.P} b={G.Q} color={C.violet} w={7 + 8 * glow} start={L(scene, 2, 0.3)} op={glow > 0 ? 1 : 0} />
        <Tx m={FULL} p={[0, -10]} dy={38} start={L(scene, 0, 0.5)}>20</Tx>
        <Tx m={FULL} p={nine()} start={L(scene, 2, 0.4)} size={60}>9</Tx>
      </FigSvg>
      <Chip x={940} y={560} start={L(scene, 2, 0.75)} color={C.violet} solid size={58}>Area = ?</Chip>
      <ChoicePills x={900} y={470} start={(i) => [L(scene, 3, 0.4), L(scene, 3, 0.62), L(scene, 3, 0.85), L(scene, 4, 0.2), L(scene, 4, 0.6)][i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 1, 0.7)) / 40)) * Math.PI);
  return (
    <>
      <FigSvg>
        <Fig m={FULL} tri={0.4 + 0.35 * pulse} />
        <Ln m={FULL} a={[-10, -10]} b={[10, -10]} color={GREEN} w={12} start={L(scene, 0, 0.1)} dur={20} />
        <Ln m={FULL} a={G.P} b={G.Q} color={C.violet} w={12} start={L(scene, 0, 0.55)} dur={14} />
        <Ln m={FULL} a={G.P} b={G.C} color={RED} w={8} dash="3 14" start={L(scene, 1, 0.1)} />
        <Ln m={FULL} a={G.Q} b={G.C} color={RED} w={8} dash="3 14" start={L(scene, 1, 0.25)} />
        <Tx m={FULL} p={[0, -10]} dy={38} start={0}>20</Tx>
        <Tx m={FULL} p={nine()} start={0} size={60}>9</Tx>
        <Tx m={FULL} p={mid(G.P, G.C)} dy={-48} color={RED} start={L(scene, 1, 0.15)}>?</Tx>
        <Tx m={FULL} p={mid(G.Q, G.C)} dx={50} color={RED} start={L(scene, 1, 0.3)}>?</Tx>
      </FigSvg>
      <Chip x={940} y={200} start={L(scene, 0, 0.1)} color={GREEN} size={56}>square side 20</Chip>
      <Chip x={940} y={330} start={L(scene, 0, 0.55)} color={C.violet} size={56}>long side 9</Chip>
      <Chip x={940} y={460} start={L(scene, 1, 0.2)} color={RED} size={56}>two legs: ? and ?</Chip>
      <Chip x={940} y={600} start={L(scene, 1, 0.65)} color={C.violet} solid size={62}>Area = ?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={760} y={100} w={1110} size={38} />
    <ChoicePills x={760} y={370} start={() => 0} always size={42} />
    <FigSvg>
      <Fig m={FULL} tri={0.4} />
      <Tx m={FULL} p={[0, -10]} dy={38} start={0}>20</Tx>
      <Tx m={FULL} p={nine()} start={0} size={60}>9</Tx>
    </FigSvg>
    <Countdown scene={scene} seconds={5} x={1660} y={605} tick={TICK} />
  </>
);

// ============================================================ sol1-tangents
export const Tangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, L(scene, 1, 0.12), 45);
  const m: M = lerpM(FULL, QUART, z);
  const { P, Q, S, T, R, O, C: Cn } = G;
  const greenFill = 1 - ease(f, L(scene, 5, 0.85), 14);
  return (
    <>
      <FigSvg>
        <Fig m={m} tri={0.35} />
        {touch4.map((p, i) => <Dt key={i} m={m} p={p} color={C.violet} start={0} />)}
        {touch4.map((p, i) => <Pulse key={`p${i}`} m={m} p={p} color={C.violet} start={L(scene, 0, 0.35) + i * 4} />)}
        <Brace m={m} a={T} b={Cn} off={[0, -34]} color={C.ink} start={L(scene, 1, 0.75)} />
        <Brace m={m} a={Cn} b={R} off={[34, 0]} color={C.ink} start={L(scene, 1, 0.8)} />
        <Tx m={m} p={mid(T, Cn)} dy={-80} start={L(scene, 1, 0.78)}>10</Tx>
        <Tx m={m} p={mid(Cn, R)} dx={90} start={L(scene, 1, 0.82)}>10</Tx>
        {/* left corner P: green pieces */}
        <Pulse m={m} p={P} color={GREEN} start={L(scene, 2, 0.05)} />
        <Ln m={m} a={P} b={T} color={GREEN} w={10} start={L(scene, 2, 0.3)} />
        <Ln m={m} a={P} b={S} color={GREEN} w={10} start={L(scene, 2, 0.45)} />
        <Dt m={m} p={T} color={GREEN} start={L(scene, 2, 0.4)} r={13} />
        <Dt m={m} p={S} color={GREEN} start={L(scene, 2, 0.55)} r={13} />
        <Ticks m={m} a={P} b={T} n={1} color={GREEN} start={L(scene, 3, 0.45)} />
        <Ticks m={m} a={P} b={S} n={1} color={GREEN} start={L(scene, 3, 0.5)} />
        <Dt m={m} p={O} color={C.ink} start={L(scene, 3, 0.7)} />
        <Ln m={m} a={O} b={T} color={C.muted} w={6} start={L(scene, 3, 0.75)} />
        <Ln m={m} a={O} b={S} color={C.muted} w={6} start={L(scene, 3, 0.85)} />
        <Poly m={m} pts={[O, T, P]} fill={GREEN} op={0.3 * greenFill} start={L(scene, 4, 0.1)} />
        <Poly m={m} pts={[O, S, P]} fill={GREEN} op={0.3 * greenFill} start={L(scene, 4, 0.12)} />
        <Rt m={m} p={T} d1={[0, -1]} d2={[1, 0]} start={L(scene, 4, 0.2)} />
        <Rt m={m} p={S} d1={[-G.b, -G.a]} d2={[P[0] - S[0], P[1] - S[1]]} start={L(scene, 4, 0.22)} />
        <Tx m={m} p={mid(O, T)} dx={-48} start={L(scene, 4, 0.3)} size={52}>10</Tx>
        <Tx m={m} p={mid(O, S)} dx={50} dy={10} start={L(scene, 4, 0.33)} size={52}>10</Tx>
        <Ln m={m} a={O} b={P} color={GREEN} w={6} dash="12 10" start={L(scene, 4, 0.5)} />
        {/* lower corner Q: purple pieces */}
        <Pulse m={m} p={Q} color={PURPLE} start={L(scene, 5, 0.05)} />
        <Ln m={m} a={Q} b={R} color={PURPLE} w={10} start={L(scene, 5, 0.12)} />
        <Ln m={m} a={Q} b={S} color={PURPLE} w={10} start={L(scene, 5, 0.22)} />
        <Dt m={m} p={R} color={PURPLE} start={L(scene, 5, 0.2)} r={13} />
        <Ticks m={m} a={Q} b={R} n={2} color={PURPLE} start={L(scene, 5, 0.35)} />
        <Ticks m={m} a={Q} b={S} n={2} color={PURPLE} start={L(scene, 5, 0.38)} />
        <Ln m={m} a={O} b={R} color={C.muted} w={6} start={L(scene, 5, 0.45)} />
        <Ln m={m} a={O} b={Q} color={PURPLE} w={6} dash="12 10" start={L(scene, 5, 0.5)} />
        <Poly m={m} pts={[O, S, Q]} fill={PURPLE} op={0.25 * greenFill} start={L(scene, 5, 0.55)} />
        <Poly m={m} pts={[O, R, Q]} fill={PURPLE} op={0.25 * greenFill} start={L(scene, 5, 0.58)} />
      </FigSvg>
      <Chip x={940} y={240} start={L(scene, 4, 0.15)} color={C.muted} size={48}>radius ⟂ touching line</Chip>
      <TexRow x={940} y={110} tex="20 \div 2 = 10" start={L(scene, 1, 0.1)} />
    </>
  );
};

// ============================================================ sol1-perimeter (the aha)
const ang = (p: XY, q: XY) => Math.atan2(q[1] - p[1], q[0] - p[0]);
export const Perimeter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = QUART;
  const { P, Q, S, T, R, C: Cn } = G;
  const lenG = Math.hypot(S[0] - P[0], S[1] - P[1]);
  const lenP = Math.hypot(S[0] - Q[0], S[1] - Q[1]);
  const t = ease(f, L(scene, 1, 0.08), Math.round((L(scene, 1, 0.85) - L(scene, 1, 0.08)) * 0.85));
  // green: pivot P, from angle(P->S) clockwise on screen (maths angle decreases) to angle(P->T) = 180 deg
  const g0 = ang(P, S), g1 = -Math.PI;
  const ga = g0 + (g1 - g0) * t;
  const gEnd: XY = [P[0] + lenG * Math.cos(ga), P[1] + lenG * Math.sin(ga)];
  // purple: pivot Q, from angle(Q->S) counter-clockwise (maths angle increases) to angle(Q->R) = 270 deg
  const p0 = ang(Q, S), p1 = (3 * Math.PI) / 2;
  const pa = p0 + (p1 - p0) * t;
  const pEnd: XY = [Q[0] + lenP * Math.cos(pa), Q[1] + lenP * Math.sin(pa)];
  const split = ease(f, L(scene, 0, 0.35), 14);
  return (
    <>
      <FigSvg>
        <Fig m={m} tri={0.35} />
        <Pulse m={m} p={S} color={AMBER} start={L(scene, 0, 0.1)} />
        {/* long side coloured at S (ghosts after the swing) */}
        <Ln m={m} a={S} b={P} color={GREEN} w={10} start={L(scene, 0, 0.35)} op={1 - 0.65 * t} />
        <Ln m={m} a={S} b={Q} color={PURPLE} w={10} start={L(scene, 0, 0.4)} op={1 - 0.65 * t} />
        <Dt m={m} p={S} color={AMBER} start={L(scene, 0, 0.15)} r={13} />
        {/* the swinging pieces */}
        {split > 0 && (
          <>
            <line x1={m.ox + P[0] * m.s} y1={m.oy - P[1] * m.s} x2={m.ox + gEnd[0] * m.s} y2={m.oy - gEnd[1] * m.s} stroke={GREEN} strokeWidth={12} strokeLinecap="round" />
            <line x1={m.ox + Q[0] * m.s} y1={m.oy - Q[1] * m.s} x2={m.ox + pEnd[0] * m.s} y2={m.oy - pEnd[1] * m.s} stroke={PURPLE} strokeWidth={12} strokeLinecap="round" />
          </>
        )}
        <Brace m={m} a={T} b={Cn} off={[0, -34]} color={C.ink} start={L(scene, 2, 0.15)} />
        <Brace m={m} a={Cn} b={R} off={[34, 0]} color={C.ink} start={L(scene, 2, 0.3)} />
        <Tx m={m} p={mid(T, Cn)} dy={-80} start={L(scene, 2, 0.18)}>10</Tx>
        <Tx m={m} p={mid(Cn, R)} dx={90} start={L(scene, 2, 0.32)}>10</Tx>
        <Tx m={m} p={[mid(P, Q)[0] + 0.5, mid(P, Q)[1] + 0.5]} start={0} size={48}>9</Tx>
      </FigSvg>
      <TexRow x={940} y={150} tex="\text{perimeter} = 10 + 10 = 20" start={L(scene, 2, 0.55)} glow={L(scene, 2, 0.8)} />
      <TexRow x={940} y={290} tex="\text{legs together} = 20 - 9 = 11" start={L(scene, 3, 0.2)} glow={L(scene, 3, 0.7)} />
    </>
  );
};

void Card; void Svg; void QUART;
