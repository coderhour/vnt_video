import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Proof1Fig } from './figs';
import { F, NumBadge, rowToks } from './scenesA';
import { Eq, Mk, Say, Tag, TokRow, VIO, AMB, pulse, tA, tB, view, type Tok } from './parts';

const A = tA();
const B = tB();

// =====================================================================================
// Traps
// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 3, 0.0);
  const page1 = 1 - F(f, l4 - 4, 10);
  const fl = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.5));
  const m = view(1280, 720, 58);
  const X = 110;
  const toks4: Tok[] = [
    { tex: '99^2 =', show: F(f, at(scene, 3, 0.1), 10) },
    { tex: '10000', show: F(f, at(scene, 3, 0.2), 10) },
    { tex: '- 200', show: F(f, at(scene, 3, 0.3), 10) },
    { tex: '- 1', show: F(f, at(scene, 3, 0.5), 10) * (1 - 0.0), strike: F(f, at(scene, 3, 0.62), 12), color: C.red },
    { tex: `+ 1`, show: F(f, at(scene, 3, 0.7), 10), color: C.green, hl: pulse(f, at(scene, 3, 0.7), at(scene, 3, 0.95)) },
  ];
  return (
    <>
      <div style={{ opacity: page1 }}>
        <Eq x={X} y={170} start={at(scene, 0, 0.3)} tex={`(${A}+${B})^2 \\ne ${A}^2 + ${B}^2`} size={76} color={C.red} />
        <Mk x={X + 780} y={186} ok={false} start={at(scene, 0, 0.7)} />
        <Eq x={X} y={310} start={at(scene, 1, 0.1)} tex="(3+4)^2 = 49" size={64} />
        <Eq x={X} y={400} start={at(scene, 1, 0.55)} tex="3^2 + 4^2 = 25" size={64} color={C.red} />
        <Eq x={X} y={520} start={at(scene, 2, 0.3)} tex="2 \times 3 \times 4 = 24" size={64} />
        <Eq x={X} y={610} start={at(scene, 2, 0.7)} tex="25 + 24 = 49" size={64} color={C.green} />
        <Stage>
          <g opacity={ease(f, at(scene, 2, 0.0), 12)}>
            <Proof1Fig m={m} p={{ tint: 1, lab: 1, glow: [0, 0, fl, fl], fs: 44 }} />
          </g>
        </Stage>
      </div>
      <TokRowFix x={X} y={190} toks={toks4} size={76} />
      <Eq x={X} y={340} start={at(scene, 4, 0.2)} tex="5^2 - 3^2 = 16" size={72} />
      <Eq x={X} y={450} start={at(scene, 4, 0.6)} tex="(5-3)^2 = 4" size={72} color={C.red} />
      <Mk x={X + 540} y={468} ok={false} start={at(scene, 4, 0.85)} />
      <Eq x={X} y={570} start={at(scene, 5, 0.3)} tex="(5-3)(5+3) = 2 \times 8 = 16" size={72} color={C.green} />
      <Mk x={X + 1060} y={588} ok start={at(scene, 5, 0.85)} />
    </>
  );
};
const TokRowFix: React.FC<{ x: number; y: number; toks: Tok[]; size: number }> = ({ x, y, toks, size }) => <TokRow x={x} y={y} toks={toks} size={size} />;

// =====================================================================================
// Pro tips
// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => (
  <>
    <Say x={960} y={130} w={1500} align="center" start={at(scene, 0, 0.05)} size={64} weight={900}>
      Pro tip: cubes factor too
    </Say>
    <Eq x={170} y={270} start={at(scene, 0, 0.45)} tex={`${A}^3 - ${B}^3 = (${A}-${B})(${A}^2 + ${A}${B} + ${B}^2)`} size={72} />
    <Eq x={170} y={410} start={at(scene, 1, 0.3)} tex={`${A}^3 + ${B}^3 = (${A}+${B})(${A}^2 - ${A}${B} + ${B}^2)`} size={72} />
    <Tag x={170} y={555} start={at(scene, 2, 0.1)} color={C.muted} size={44}>
      check: a = 2, b = 1
    </Tag>
    <Eq x={170} y={650} start={at(scene, 2, 0.35)} tex="8 - 1 = 7" size={68} />
    <Eq x={640} y={650} start={at(scene, 2, 0.6)} tex="1 \times (4 + 2 + 1) = 7" size={68} />
    <Mk x={1350} y={664} ok start={at(scene, 2, 0.92)} />
  </>
);

// =====================================================================================
// Summary
// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g12 = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.95));
  const g3 = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.95));
  const rows: [1 | 2 | 3, number][] = [[1, g12], [2, g12], [3, g3]];
  const cards = [
    ['Ex 1', 'paired squares → fast sum', VIO],
    ['Ex 2', 'which numbers → parity', AMB],
    ['Ex 3', 'complete the square → factor', C.primary],
  ];
  return (
    <>
      {rows.map(([k, g], i) => (
        <div key={k}>
          <NumBadge n={k} x={110} y={150 + i * 120 + 18} start={4 + i * 6} />
          <div style={{ position: 'absolute', left: 190, top: 150 + i * 120 - 4, width: 1030, height: 100, borderRadius: 24, background: `rgba(12,194,129,${0.16 * g})`, border: `5px solid rgba(12,194,129,${g})` }} />
          <TokRow x={200} y={150 + i * 120} toks={rowToks(k)} size={72} />
        </div>
      ))}
      <Tag x={200} y={520} start={at(scene, 0, 0.1)} color={C.primary} size={46}>
        any numbers a, b
      </Tag>
      <Tag x={1290} y={395} start={at(scene, 1, 0.1)} color={VIO} size={46}>
        difference of squares
      </Tag>
      <Say x={110} y={600} w={1700} start={at(scene, 3, 0.1)} size={56} weight={900} color={C.ink}>
        minus between two squares → <span style={{ color: C.primary }}>factor</span>
      </Say>
      {cards.map(([t, d, c], i) => (
        <div key={t} style={{ position: 'absolute', left: 100 + i * 590, top: 705, width: 560, background: C.card, borderRadius: 26, padding: '14px 26px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', borderLeft: `10px solid ${c}`, ...fadeUp(f, at(scene, 2, 0.15 + i * 0.22)) }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: c }}>{t}</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{d}</div>
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.6)} text="Go factor something, see you soon!" />
    </>
  );
};

void [Tex];
