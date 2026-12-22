import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, Card, ChoiceRow, Chip, L, Lbl, QuestionCard, RED, TICK, TexRow, XC, YC, ZC, tc, win } from './parts';

const SCORE = 'x + xy + 2xyz';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = L(scene, 1, 0.05);
  const slash = ease(f, s, 10);
  return (
    <>
      <TexRow x={960} y={120} center tex={SCORE} size={92} start={0} />
      <TexRow x={960} y={255} center tex={'x + y + z = 3'} size={62} start={4} color={C.muted} />
      <Bar x={660} y={390} unit={200} states={[{ t: 0, v: [1, 1, 1], lab: ['1', '1', '1'] }]} />
      <TexRow x={850} y={620} center tex={`${tc(XC, '1')} + ${tc(YC, '1')} + ${tc(ZC, '2')} = 4`} size={90} start={L(scene, 0, 0.45)} />
      <div style={{ position: 'absolute', left: 1230, top: 612, width: 220, height: 120, opacity: win(f, L(scene, 0, 0.7)), transform: `scale(${0.8 + 0.2 * win(f, L(scene, 0, 0.7))})` }}>
        <div style={{ width: 200, height: 110, borderRadius: 30, background: '#fff', border: `6px solid ${RED}`, color: RED, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>4?</div>
        <svg style={{ position: 'absolute', left: -10, top: -6 }} width={230} height={125}>
          {slash > 0 && <line x1={10} y1={118} x2={10 + 210 * slash} y2={118 - 112 * slash} stroke={RED} strokeWidth={10} strokeLinecap="round" />}
        </svg>
      </div>
      <Chip x={960} y={775} center start={L(scene, 1, 0.3)} color={RED} solid size={56}>NOT the biggest</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [0.05, 0.25, 0.45, 0.66, 0.8].map((t) => L(scene, 2, t));
  return (
    <>
      <QuestionCard x={110} y={150} w={1700} size={56} hl={[L(scene, 0, 0.5), L(scene, 0, 0.78), L(scene, 1, 0.55)]} />
      <ChoiceRow x={960} y={520} center size={72} start={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, L(scene, 1, 0.2), 70);
  return (
    <>
      <Bar x={630} y={400} unit={220} states={[{ t: 0, v: [1, 1, 1] }]} />
      <Lbl x={960} y={290} w={800} align="center" start={L(scene, 0, 0.1)} size={64} color={C.ink}>share 3</Lbl>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M630 378 H1290" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={win(f, L(scene, 0, 0.1))} />
        <path d="M630 366 V390 M1290 366 V390" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={win(f, L(scene, 0, 0.1))} />
      </svg>
      <TexRow x={960} y={125} center tex={SCORE} size={80} start={L(scene, 1, 0.1)} />
      {f >= L(scene, 1, 0.1) && (
        <>
          <div style={{ position: 'absolute', left: 560, top: 700, width: 800, height: 50, borderRadius: 25, background: C.line, overflow: 'hidden', opacity: win(f, L(scene, 1, 0.1)) }}>
            <div style={{ width: `${(0.18 + 0.78 * m) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${XC}, ${YC})`, borderRadius: 25 }} />
          </div>
          <Lbl x={960} y={625} w={800} align="center" start={L(scene, 1, 0.1)} size={58} color={YC}>make it BIG</Lbl>
          <Lbl x={1380} y={692} w={200} start={L(scene, 1, 0.1)} size={64} color={YC}>{'→'}</Lbl>
        </>
      )}
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={120} w={1180} size={44} />
    <ChoiceRow x={110} y={470} size={52} gap={14} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-tool
export const Tool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 52; // px per unit side of a rectangle
  const rects: [number, number, number, string][] = [[7, 1, 230, '7 \\times 1 = 7'], [6, 2, 740, '6 \\times 2 = 12'], [4, 4, 1250, '4 \\times 4 = 16']];
  const sq = ease(f, L(scene, 2, 0.62), 12);
  return (
    <>
      {/* L0 all ones */}
      <TexRow x={960} y={130} center tex={SCORE} size={80} start={0} end={L(scene, 1, 0)} />
      <Bar x={660} y={300} unit={200} states={[{ t: 0, v: [1, 1, 1], lab: ['1', '1', '1'] }]} end={L(scene, 1, 0)} />
      <TexRow x={960} y={510} center tex={`${tc(XC, '1')} + ${tc(YC, '1\\cdot 1')} + ${tc(ZC, '2\\cdot 1\\cdot 1\\cdot 1')} = 4`} size={72} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)} />
      {/* L1 the tool */}
      <Card x={160} y={150} w={1600} size={66} align="center" start={L(scene, 1, 0.08)} end={L(scene, 2, 0)} color={C.primary}>
        <div>Fixed sum</div>
        <div style={{ color: C.primary, fontSize: 76, margin: '6px 0' }}>{'↓'}</div>
        <div>biggest product when they are <span style={{ color: C.primary }}>equal</span></div>
      </Card>
      <TexRow x={960} y={560} center tex={'a + b \\text{ fixed} \\;\\Rightarrow\\; ab \\text{ is biggest when } a = b'} size={60} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} />
      {/* L2 rectangles, perimeter 16 */}
      <Lbl x={960} y={140} w={1000} align="center" size={60} start={L(scene, 2, 0.05)} end={L(scene, 3, 0)}>Same perimeter: 16</Lbl>
      {rects.map(([a, b, x0, tex], i) => {
        const st = L(scene, 2, 0.15 + i * 0.15);
        const o = win(f, st, L(scene, 3, 0));
        const isSq = i === 2;
        const g = isSq ? sq : 0;
        return o > 0 ? (
          <div key={i} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: x0, top: 640 - b * U, width: a * U, height: b * U, boxSizing: 'border-box', background: isSq && g > 0 ? `${C.green}44` : '#e9ecf5', border: `5px solid ${isSq && g > 0 ? C.green : C.muted}`, borderRadius: 10, boxShadow: isSq ? `0 0 ${36 * g}px ${C.green}` : 'none' }} />
            <div style={{ position: 'absolute', left: x0 - 40, top: 665, width: a * U + 80, textAlign: 'center', whiteSpace: 'nowrap', color: isSq && g > 0 ? C.green : C.ink }}><Tex tex={tex} size={52} /></div>
          </div>
        ) : null;
      })}
      {/* L3 z = 0 */}
      <TexRow x={960} y={130} center tex={SCORE} size={72} start={L(scene, 3, 0.05)} />
      <Bar x={660} y={300} unit={200} states={[{ t: L(scene, 3, 0.05), v: [1, 2, 0] }, { t: L(scene, 4, 0.05), v: [2, 1, 0], lab: ['2', '1', '0'] }]} />
      <TexRow x={960} y={510} center tex={'z = 0:\\quad x + xy + 2xy\\cdot 0 = x(1 + y)'} size={64} start={L(scene, 3, 0.4)} />
      {/* L4 equal factors */}
      <TexRow x={960} y={640} center tex={`${tc(XC, 'x')} + ${tc(YC, '(1 + y)')} = 4`} size={64} start={L(scene, 4, 0.2)} />
      <TexRow x={960} y={750} center tex={'2 \\times 2 = 4'} size={72} start={L(scene, 4, 0.55)} box={C.muted} />
      <Chip x={1340} y={756} start={L(scene, 4, 0.8)} color={RED} solid size={50}>4 again</Chip>
    </>
  );
};

// ============================================================ sol1-fix
export const Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // y and z slide against each other while x stays frozen (all valid states, sum 3)
  const live = f > L(scene, 0, 0.3) && f < L(scene, 2, 0);
  const yv = live ? 1 + 0.45 * Math.sin((f - L(scene, 0, 0.3)) / 16) : 1;
  const inner = tc(YC, 'y') + ' + ' + tc(ZC, '\\left(z + \\dfrac{1}{2}\\right)');
  const g5 = win(f, L(scene, 5, 0.1), L(scene, 6, 0));
  return (
    <>
      <Bar x={110} y={185} unit={150} h={78} labSize={44} states={[{ t: 0, v: [1, yv, 2 - yv] }]} lock={L(scene, 0, 0.25)} />
      <TexRow x={650} y={160} tex={'y + z = 3 - x'} size={66} start={L(scene, 1, 0.3)} />
      <Chip x={650} y={270} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.25)} color={C.ink} size={44}>x is frozen</Chip>

      <TexRow x={960} y={320} center tex={'x + xy + 2xyz = x + x\\cdot\\boxed{y + 2yz}'} size={64} start={L(scene, 2, 0.3)} end={L(scene, 5, 0.05)} />
      <TexRow x={960} y={445} center tex={`y + 2yz = 2 \\cdot ${tc(YC, 'y')} \\cdot ${tc(ZC, '\\left(z + \\dfrac{1}{2}\\right)')}`} size={64} start={L(scene, 3, 0.45)} end={L(scene, 5, 0.05)} />
      <TexRow x={960} y={640} center tex={`${inner} = (3 - x) + \\dfrac{1}{2} = \\dfrac{7}{2} - x`} size={56} start={L(scene, 4, 0.35)} end={L(scene, 7, 0)} />
      {/* L5: the square card */}
      {g5 > 0 && (
        <div style={{ opacity: g5 }}>
          <div style={{ position: 'absolute', left: 420, top: 330, width: 230, height: 150, boxSizing: 'border-box', border: `6px solid ${C.green}`, borderRadius: 12, background: `${C.green}22` }} />
          <div style={{ position: 'absolute', left: 420, top: 255, width: 230, textAlign: 'center', color: YC }}><Tex tex={'y'} size={56} /></div>
          <div style={{ position: 'absolute', left: 670, top: 355, color: ZC, whiteSpace: 'nowrap' }}><Tex tex={'z + \\dfrac{1}{2}'} size={52} /></div>
          <div style={{ position: 'absolute', left: 1020, top: 365, fontSize: 56, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>fixed sum, so <span style={{ color: C.primary }}>equal</span> wins</div>
        </div>
      )}
      {/* L6: each factor becomes half */}
      <TexRow x={560} y={310} center tex={`${tc(YC, 'y')} = \\dfrac{1}{2}\\left(\\dfrac{7}{2} - x\\right)`} size={56} start={L(scene, 6, 0.2)} end={L(scene, 8, 0)} box={YC} />
      <TexRow x={1380} y={310} center tex={`${tc(ZC, 'z + \\dfrac{1}{2}')} = \\dfrac{1}{2}\\left(\\dfrac{7}{2} - x\\right)`} size={56} start={L(scene, 6, 0.5)} end={L(scene, 8, 0)} box={ZC} />
      <TexRow x={960} y={560} center tex={'2 \\times \\dfrac{1}{2} \\times \\dfrac{1}{2} \\times \\left(\\dfrac{7}{2} - x\\right)^2 = \\dfrac{1}{2}\\left(\\dfrac{7}{2} - x\\right)^2'} size={54} start={L(scene, 7, 0.1)} end={L(scene, 8, 0)} />
      <TexRow x={960} y={430} center tex={'\\text{score} \\le B = x + \\dfrac{x}{2}\\left(\\dfrac{7}{2} - x\\right)^2'} size={72} start={L(scene, 8, 0.15)} box={C.primary} />
    </>
  );
};
