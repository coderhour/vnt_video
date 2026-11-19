import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, AM, BOX, F, GR, GRN, L1, L2L, L2R, L3, Pillx, ta, TileT, VI, VIO, fr, tb, tc } from './common';
import { Eq, Mk, Say } from './parts';

/** Centred row of tokens, each fades in at its own frame; `hl` puts a green box behind it. */
const Toks: React.FC<{ y: number; size: number; toks: { tex: string; at: number; hl?: number }[]; x?: number }> = ({ y, size, toks, x }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x ?? 0, width: x === undefined ? 1920 : undefined, top: y, display: 'flex', justifyContent: x === undefined ? 'center' : 'flex-start', alignItems: 'center', whiteSpace: 'nowrap' }}>
      {toks.map((t, i) => {
        const o = ease(f, t.at, 10);
        return (
          <span key={i} style={{ display: 'inline-block', padding: '0 10px', borderRadius: 18, background: `rgba(12,194,129,${0.3 * (t.hl ?? 0)})`, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
            <Tex tex={t.tex} size={size} />
          </span>
        );
      })}
    </div>
  );
};

const ParabolaIcon: React.FC = () => (
  <svg width={110} height={80} viewBox="0 0 110 80">
    <path d="M10 8 Q55 120 100 8" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
    <circle cx={55} cy={64} r={9} fill={C.red} />
  </svg>
);
const CircleIcon: React.FC = () => (
  <svg width={90} height={90} viewBox="0 0 90 90">
    <circle cx={45} cy={45} r={36} fill="none" stroke={GRN} strokeWidth={6} />
    <circle cx={45} cy={45} r={9} fill={C.red} />
  </svg>
);

// ======================================================================= intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = F(f, at(scene, 0, 0.6), 12);
  const whole = F(f, at(scene, 0, 0.66), 18);
  const sq = F(f, at(scene, 0, 0.8), 14);
  const chip = (i: number, label: string, icon: React.ReactNode, x: number) => {
    const o = F(f, at(scene, 2, 0.35 + i * 0.3), 10);
    return (
      <div key={label} style={{ position: 'absolute', left: x, top: 640, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, at(scene, 2, 0.35 + i * 0.3))})`, background: C.card, borderRadius: 30, padding: '12px 30px', display: 'flex', alignItems: 'center', gap: 20, fontSize: 46, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
        {icon}
        {label}
      </div>
    );
  };
  return (
    <>
      <TileT bare corner={1} qm={1} kfill={fill} klbl={fill} whole={whole} f={f} />
      <div style={{ position: 'absolute', left: 840, top: 150, width: 1000, display: 'flex', justifyContent: 'center' }}>
        <Tex tex="x^2 + 10x" size={130} />
      </div>
      <div style={{ position: 'absolute', left: 840, top: 360, width: 1000, display: 'flex', justifyContent: 'center', opacity: sq, transform: `translateY(${(1 - sq) * 20}px)` }}>
        <div style={{ background: C.primarySoft, borderRadius: 30, padding: '4px 40px' }}>
          <Tex tex="(x + 5)^2" size={120} />
        </div>
      </div>
      {chip(0, 'lowest point', <ParabolaIcon />, 880)}
      {chip(1, 'circle center', <CircleIcon />, 1380)}
    </>
  );
};

// ======================================================================= says
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const lastChip = F(f, a(1, 0.83), 10);
  const chips = ['halve b', 'square it', 'add it inside', 'take it back out'];
  const ct = [0.25, 0.43, 0.6, 0.83];
  const pill = (txt: string, x: number, start: number, color: string) => (
    <Pillx x={x} y={365} o={F(f, start, 10)} color={color} size={44} scale={0.85 + 0.15 * pop(f, start)}>
      {txt}
    </Pillx>
  );
  return (
    <>
      <Toks
        y={115}
        size={70}
        toks={[
          { tex: `x^2 + ${tb}x`, at: a(0, 0.12) },
          { tex: '=', at: a(0, 0.3) },
          { tex: `\\left(x + \\dfrac{${tb}}{2}\\right)^2`, at: a(0, 0.45) },
          { tex: '-', at: a(0, 0.72) },
          { tex: GR('\\left(\\dfrac{b}{2}\\right)^2'), at: a(0, 0.78), hl: lastChip },
        ]}
      />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 365, display: 'flex', justifyContent: 'center', gap: 26 }}>
        {chips.map((c, i) => {
          const o = F(f, a(1, ct[i]), 10);
          const last = i === 3;
          return (
            <div key={c} style={{ opacity: o * (1 - ease(f, a(2, 0.0), 10)), transform: `scale(${0.85 + 0.15 * pop(f, a(1, ct[i]))})`, background: last ? C.primary : C.card, color: last ? '#fff' : C.ink, borderRadius: 999, padding: '10px 32px', fontSize: 46, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
              {i + 1}. {c}
            </div>
          );
        })}
      </div>
      {pill('any x', 330, a(2, 0.1), AMB)}
      {pill('any b (+ or −)', 560, a(2, 0.2), AMB)}
      {pill('a ≠ 0', 1010, a(3, 0.4), VIO)}
      <Eq x={200} y={440} start={a(3, 0.7)} tex={`${VI('a')}\\left(x^2 + \\dfrac{${tb}}{${VI('a')}}x\\right) + ${tc}`} size={46} />
      <Pillx x={800} y={455} o={F(f, a(3, 0.74), 10)} color="#9aa0ad" size={38}>factor out a</Pillx>
      <Eq x={200} y={545} start={a(4, 0.05)} tex={`= ${VI('a')}\\left[\\left(x + \\dfrac{${tb}}{2${ta}}\\right)^2 - \\dfrac{${tb}^2}{4${ta}^2}\\right] + ${tc}`} size={42} />
      <Toks
        y={700}
        size={46}
        toks={[
          { tex: L2L, at: a(3, 0.2) },
          { tex: '=', at: a(4, 0.3) },
          { tex: L2R, at: a(4, 0.4) },
        ]}
      />
    </>
  );
};

// ======================================================================= check
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Eq x={300} y={120} start={a(0, 0.2)} tex={`${fr(AM('6'), '2')} = ${AM('3')}`} size={84} />
      <Eq x={900} y={140} start={a(0, 0.4)} tex={`${GR(`${AM('3')}^2 = 9`)}`} size={84} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', justifyContent: 'center', opacity: F(f, a(0, 0.65), 14) }}>
        <Tex tex={`x^2 + ${AM('6')}x = \\colorbox{${BOX}}{$(x + ${AM('3')})^2$} - ${GR('9')}`} size={100} />
      </div>
      <Pillx x={810} y={575} o={F(f, a(1, 0.0), 10)} color={C.ink} size={52}>
        {'x = 1'}
      </Pillx>
      <Eq x={110} y={670} start={a(1, 0.2)} tex={`1^2 + 6 \\cdot 1 = 1 + 6 = 7`} size={50} />
      <Mk x={700} y={680} ok start={a(1, 0.55)} />
      <Eq x={800} y={670} start={a(1, 0.38)} tex={`(1+3)^2 - 9 = 4^2 - 9 = 16 - 9 = 7`} size={50} />
    </>
  );
};

void [Say, GRN, L1, L3];
