import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex as TexI } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { CHIME, COL, Eq, FiveRow, KEYS, Lab, NEVER, OK, PillB, RED, RootCard, Show, TICK, rt } from './parts';

// ============================================================ sol2: the 12th power table
const VAL = ['2^{6} = 64', '3^{4} = 81', '5^{3} = 125', '', '7^{2} = 49'];
const DIV = ['12 = 2 \\times 6', '12 = 3 \\times 4', '12 = 4 \\times 3', '', '12 = 6 \\times 2'];
export const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const f = useCurrentFrame();
  const cx = (i: number) => 90 + i * 350;
  return (
    <>
      <Lab x={90} y={125} start={t(0, 0.05)} size={52} color={C.violet} w={600}>12th power</Lab>
      <FiveRow y={215} instant glow={(i) => (i === 3 ? NEVER : t(0, 0.25 + 0.12 * (i > 3 ? 3 : i)))} dim={(i) => (i === 3 ? t(1, 0.1) : NEVER)} />
      {KEYS.map((k, i) => {
        if (i === 3) return null;
        const o = ease(f, t(0, 0.3 + 0.12 * (i > 3 ? 3 : i)), 12);
        return o > 0 ? <div key={k} style={{ position: 'absolute', left: cx(i), top: 455, width: 300, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o * (1 - ease(f, t(1, 0.1), 10)) }}><span style={{ fontSize: 80, fontWeight: 900, color: COL[k] }}><Eq0 tex={DIV[i]} size={42} /></span></div> : null;
      })}
      {KEYS.map((k, i) => {
        if (i === 3) return null;
        const o = ease(f, t(1, 0.15 + 0.12 * (i > 3 ? 3 : i)), 12) * (1 - ease(f, t(2, 0.05), 10));
        return o > 0 ? <div key={k} style={{ position: 'absolute', left: cx(i), top: 455, width: 300, textAlign: 'center', opacity: o }}><Eq0 tex={`${k}^{12}`} color={COL[k]} /></div> : null;
      })}
      {KEYS.map((k, i) => {
        if (i === 3) return null;
        const at = [0.18, 0.4, 0.58, 0, 0.74][i];
        const o = ease(f, t(2, at), 12);
        const g = i === 2 ? ease(f, t(2, 0.92), 14) : 0;
        return o > 0 ? (
          <div key={k} style={{ position: 'absolute', left: cx(i) - 10, top: 455, width: 320, height: 110, boxSizing: 'border-box', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', background: g > 0 ? 'rgba(245,159,10,0.16)' : C.card, border: `6px solid ${g > 0 ? COL.c : C.line}`, borderRadius: 22, transform: `scale(${1 + 0.06 * g})` }}>
            <Eq0 tex={VAL[i]} color={C.ink} size={56} />
          </div>
        ) : null;
      })}
      <RootCard k="d" x={90 + 3 * 350} y={215} start={t(3, 0)} glow={t(3, 0)} />
      <Show from={t(3, 0)}>
        <Eq x={90} y={630} start={t(3, 0.45)} tex="d^{20} = 1296 < 3125 = c^{20}" size={76} color={COL.d} />
        <Lab x={90} y={735} start={t(3, 0.2)} size={52} color={COL.d} w={900}>d needs the 20th power</Lab>
      </Show>
      <PillB x={960} y={740} start={t(4, 0.5)} color={C.violet}>Roots share a small multiple?</PillB>
    </>
  );
};
const Eq0: React.FC<{ tex: string; color?: string; size?: number }> = ({ tex, color, size = 80 }) => <TexI tex={tex} color={color} size={size} />;

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const Trap: React.FC<{ k: string; from: number; to?: number; at: number; children: React.ReactNode }> = ({ k, from, to, at, children }) => (
    <Show from={from} to={to}>
      <RootCard k={k} x={90} y={150} start={from} ring={RED} mark="x" markAt={at} />
      {children}
    </Show>
  );
  return (
    <>
      <Trap k="e" from={t(0, 0)} to={t(1, 0)} at={t(0, 0.7)}>
        <Lab x={520} y={150} start={t(0, 0.1)} size={56} w={1200}>the biggest number under a root: <span style={{ color: RED }}>7</span></Lab>
        <Eq x={520} y={300} start={t(0, 0.65)} tex="e^{12} = 7^{2} = 49" size={90} color={COL.e} />
      </Trap>
      <Trap k="a" from={t(1, 0)} to={t(3, 0)} at={t(2, 0.5)}>
        <PillB x={520} y={160} start={t(1, 0.45)} color={RED}>the gentlest root</PillB>
        <Eq x={520} y={310} start={t(2, 0.25)} tex="a^{12} = 2^{6} = 64" size={90} color={COL.a} />
        <Eq x={520} y={470} start={t(2, 0.6)} tex="64 < 125" size={90} />
      </Trap>
      <Trap k="b" from={t(3, 0)} to={t(4, 0)} at={t(3, 0.7)}>
        <Eq x={520} y={150} start={t(3, 0.3)} tex="b^{6} = 9 > 8 = a^{6}" size={90} color={COL.b} />
        <Eq x={520} y={310} start={t(3, 0.55)} tex="b^{12} = 81 < 125 = c^{12}" size={90} color={RED} />
      </Trap>
      <Trap k="d" from={t(4, 0)} at={t(4, 0.8)}>
        <Eq x={520} y={150} start={t(4, 0.1)} tex="6 > 5" size={90} />
        <Eq x={520} y={310} start={t(4, 0.5)} tex="d^{20} = 1296 < 3125 = c^{20}" size={90} color={RED} />
      </Trap>
    </>
  );
};

// ============================================================ variant
const VT = [rt(2, 3), rt(3, 6), rt(4, 10)];
const VX = [240, 800, 1360];
export const Variant: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  return (
    <>
      {VT.map((tx, i) => (
        <RootCard key={i} tex={tx} letter="" x={VX[i]} y={300} start={t(0, 0.4 + 0.15 * i)} pulse={t(1, 0.2 + 0.3 * i)} />
      ))}
      <Lab x={90} y={110} start={t(0, 0.1)} size={80} color={C.violet} w={1700} align="center">Which is the largest?</Lab>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    {VT.map((tx, i) => <RootCard key={i} tex={tx} letter="" x={VX[i]} y={120} instant />)}
    <Lab x={90} y={480} start={0} size={56} color={C.violet} w={560}>Which is the largest?</Lab>
    <Countdown scene={scene} seconds={5} x={960} y={580} tick={TICK} />
  </>
);
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const f = useCurrentFrame();
  const g = ease(f, t(3, 0.3), 14);
  return (
    <>
      {VT.map((tx, i) => (
        <RootCard key={i} tex={tx} letter="" x={VX[i]} y={120} instant ring={i === 1 && f >= t(4, 0.1) ? OK : undefined} mark={i === 1 ? 'ok' : undefined} markAt={t(4, 0.1)} />
      ))}
      <Eq x={90} y={330} start={t(0, 0.3)} tex="2,\ 3 \text{ and } 4 \text{ go into } 12" size={80} color={C.violet} />
      <Eq x={VX[0] - 40} y={470} start={t(1, 0.4)} tex="3^{6} = 729" size={80} />
      <Eq x={VX[1] - 60} y={470} start={t(2, 0.15)} tex="6^{4} = 1296" size={80} color={g > 0 ? OK : undefined} />
      <Eq x={VX[2] - 50} y={470} start={t(2, 0.55)} tex="10^{3} = 1000" size={80} />
      <Answer x={960} y={720} value="✓" start={t(4, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  return (
    <>
      <Show to={t(1, 0)}>
        <Eq x={200} y={250} start={t(0, 0.3)} tex={`\\left(${rt(4, 5)}\\right)^{12} = 5^{3}`} size={120} color={C.violet} />
        <Lab x={200} y={500} start={t(0, 0.6)} size={60} color={C.muted} w={1500}>a power that clears the root</Lab>
      </Show>
      <Show from={t(1, 0)}>
        <Eq x={200} y={280} start={t(1, 0.2)} tex="64 \quad 81 \quad 125 \quad 49" size={120} />
        <Lab x={200} y={520} start={t(1, 0.5)} size={60} color={C.violet} w={1500}>only whole numbers left</Lab>
      </Show>
      <SignOff start={t(2, 0.1)} text="Happy climbing!" />
    </>
  );
};
