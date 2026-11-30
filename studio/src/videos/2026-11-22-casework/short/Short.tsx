import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { Poly, Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { CASE } from '../kit';
import { Chime, SLUG, VIO } from '../parts';

export { SLUG };

// Strategy short: hook (the grid) -> steps (staircase built row by row) -> use (Example 1, two lanes) -> reveal (= frame 0).
const OX = 168;
const OY = 520;
const PX = 77;
const PY = 76;
const cellX = (u: number) => OX + u * PX + (PX - 6) / 2;
const cellY = (t: number) => OY + (t - 1) * PY + (PY - 6) / 2;

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Core Strategy</div>
  </div>
);
const Title: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 375, textAlign: 'center', fontSize: 92, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', opacity: o }}>Digits add to 10+?</div>
);

type GridProps = { greenT?: (t: number) => number; countT?: (t: number) => number; hiT?: number };
const Grid: React.FC<GridProps> = ({ greenT, countT, hiT }) => {
  const f = useCurrentFrame();
  const hi = hiT === undefined ? 0 : ease(f, hiT, 8) * (1 - ease(f, hiT + 60, 12));
  return (
    <g>
      {range(10).map((u) => (
        <text key={u} x={cellX(u)} y={OY - 14} fontFamily={NUNITO} fontWeight={800} fontSize={30} fill={C.muted} textAnchor="middle">{u}</text>
      ))}
      {range(9).map((i) => {
        const t = i + 1;
        const gt = greenT?.(t);
        const ct = countT?.(t);
        return (
          <g key={t}>
            {hi > 0 && <rect x={108} y={OY + (t - 1) * PY - 1} width={52} height={PY - 4} rx={12} fill={C.violetSoft} stroke={C.violet} strokeWidth={5} opacity={hi} />}
            <text x={134} y={cellY(t) + 2} fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={VIO} textAnchor="middle" dominantBaseline="central">{t}</text>
            {range(10).map((u) => {
              const ok = t + u >= 10;
              const gp = ok && gt !== undefined ? pop(f, gt + (u - (10 - t)) * 3) : 0;
              const on = gp > 0.05;
              const cx = cellX(u);
              const cy = cellY(t);
              return (
                <g key={u} transform={on ? `translate(${cx} ${cy}) scale(${0.8 + 0.2 * Math.min(1.1, gp)}) translate(${-cx} ${-cy})` : undefined}>
                  <rect x={cx - (PX - 6) / 2} y={cy - (PY - 6) / 2} width={PX - 6} height={PY - 6} rx={12} fill={on ? C.primary : '#fff'} stroke={on ? '#089a66' : C.line} strokeWidth={3} />
                  <text x={cx} y={cy + 2} fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={on ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central">{10 * t + u}</text>
                </g>
              );
            })}
            {ct !== undefined && f >= ct && (
              <g transform={`translate(66 ${cellY(t)}) scale(${pop(f, ct)})`}>
                <circle r={32} fill={C.green} />
                <text y={2} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff" textAnchor="middle" dominantBaseline="central">{t}</text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <Title />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Stage>
        <Grid />
      </Stage>
    </PushIn>
  </>
);

const STEPS4 = ['Pick', 'Split', 'Count', 'Add'];
const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowT = (t: number) => {
    if (t === 1) return L(1, 0.3);
    if (t === 2) return L(1, 0.72);
    return L(2, 0.04 + 0.1 * (t - 3));
  };
  const rowClicks = range(9).map((i) => rowT(i + 1));
  const stepsO = 1 - ease(f, L(3, 0.0), 8);
  const tSum = L(3, 0.18);
  const hit = L(3, 0.75);
  const big = pop(f, hit);
  const parts: [string, number][] = [['1', rowT(1) + 6], ['+2', rowT(2) + 6], ['+\\cdots', rowT(5) + 4], ['+9', rowT(9) + 6]];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {rowClicks.map((t, i) => <Sfx key={i} at={t} src={SFX.click} volume={0.25} />)}
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={L(3, 0.95)} />
      <Header />
      <Title />
      <Stage>
        <Grid greenT={rowT} countT={(t) => rowT(t) + 4} hiT={L(0, 0.3)} />
      </Stage>
      {/* the four steps as a small tag under the grid */}
      <div style={{ position: 'absolute', left: 60, width: 880, top: 1230, display: 'flex', justifyContent: 'space-between', opacity: stepsO }}>
        {STEPS4.map((s, i) => {
          const o = ease(f, L(0, 0.2 + 0.2 * i), 8);
          return (
            <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: '#fff', border: `5px solid ${i === 1 ? CASE[1] : C.primary}`, borderRadius: 999, padding: '0 22px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
              <span style={{ color: i === 1 ? CASE[1] : C.primary }}>{i + 1} </span>
              {s}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1215, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, tSum, 8) }}>
        {parts.map(([tex, s], i) => (
          <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={tex} size={76} /></span>
        ))}
        <span style={{ opacity: ease(f, hit - 8, 6), display: 'inline-block', transform: `scale(${0.7 + 0.3 * big})` }}><Tex tex="=45" size={96} color={C.green} /></span>
      </div>
      <Confetti x={800} y={1180} start={hit + 4} seed={3} />
    </>
  );
};

// ---- use: Example 1 in two lanes ----
const rad = (d: number) => (d * Math.PI) / 180;
const Lab: React.FC<{ p: Pt; t: string; o: number }> = ({ p, t, o }) =>
  o <= 0 ? null : <text x={p[0]} y={p[1]} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={C.ink} opacity={o} textAnchor="middle" dominantBaseline="central" stroke="#fff" strokeWidth={8} paintOrder="stroke">{t}</text>;

const Lane: React.FC<{ y: number; color: string; label: string; apex: number; labels: [string, string]; start: number; polyT: number; labT: number; chipT: number; big: string }> = ({ y, color, label, apex, labels, start, polyT, labT, chipT, big }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const h = 210;
  const aY = y + 130;
  const bY = aY + h;
  const half = h * Math.tan(rad(apex / 2));
  const cx = 390;
  const A: Pt = [cx, aY];
  const B: Pt = [cx - half, bY];
  const D: Pt = [cx + half, bY];
  const lo = ease(f, labT, 8);
  const apexLab: Pt = [cx, aY + (apex === 50 ? 125 : 85)];
  const bl = (dx: number): Pt => [dx, bY - 10];
  const cp = pop(f, chipT);
  return (
    <>
      <div style={{ position: 'absolute', left: 40, top: y, width: 1000, height: 420, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, background: color, borderRadius: '30px 0 0 30px' }} />
        <div style={{ position: 'absolute', left: 44, top: 14, background: color, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 46, fontWeight: 900 }}>{label}</div>
      </div>
      <Stage>
        <g opacity={p}>
          <Poly pts={[A, B, D]} progress={ease(f, polyT, 20)} color={color} width={9} fill={color} fillOpacity={0.1} />
          <Lab p={apexLab} t={labels[0]} o={lo} />
          <Lab p={bl(B[0] - 62)} t={labels[1]} o={lo} />
          <Lab p={bl(D[0] + 62)} t={labels[1]} o={lo} />
        </g>
      </Stage>
      {cp > 0.01 && (
        <div style={{ position: 'absolute', left: 700, top: y + 160, transform: `scale(${cp})`, background: color, color: '#fff', borderRadius: 26, padding: '2px 26px 8px', textAlign: 'center', boxShadow: '0 10px 24px rgba(30,40,80,0.18)' }}>
          <div style={{ fontSize: 40, fontWeight: 800 }}>largest</div>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1 }}>{big}</div>
        </div>
      )}
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hit = L(1, 0.8);
  const pp = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={L(0, 0.5)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={L(1, 0.97)} />
      <div style={{ position: 'absolute', left: 60, width: 960, top: 252, textAlign: 'center', fontSize: 44, fontWeight: 900, lineHeight: 1.15, opacity: ease(f, 4, 8) }}>
        Isosceles, one angle <span style={{ color: VIO }}>50°</span>: add up every possible largest angle
      </div>
      <Lane y={360} color={CASE[0]} label="50° on top" apex={50} labels={['50°', '65°']} start={L(0, 0.45)} polyT={L(0, 0.55)} labT={L(1, 0.0)} chipT={L(1, 0.15)} big="65°" />
      <Lane y={795} color={CASE[1]} label="50° at the base" apex={80} labels={['80°', '50°']} start={L(0, 0.6)} polyT={L(0, 0.7)} labT={L(1, 0.2)} chipT={L(1, 0.4)} big="80°" />
      {pp > 0.01 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1232, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * pp})`, opacity: pp }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '0 36px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="65+80=145" size={88} color="#fff" />
          </div>
        </div>
      )}
      <Confetti x={540} y={1250} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Title />
      <Stage>
        <Grid />
      </Stage>
      <div style={{ opacity: 1 - ease(f, scene.frames - 14, 8) }}>
        <CtaPill start={at(scene, 0)} y={1515} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, steps: Steps, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Core Strategy" captions="words" music={MUSIC} /> : null;
