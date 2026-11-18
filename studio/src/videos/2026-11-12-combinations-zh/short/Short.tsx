import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { ZH_FONT } from '../../../lib/fonts';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Chp, SvgText, Tk, lerp, rng } from '../fig';
import { AMB, BLU, Chime, GRN, SLUG, TEAL, VIO, pulse, ta, tg, tk, tn, tt } from '../parts';

export { SLUG };

// Formula short: hook (tokens A-E, the card, empty slots) -> proof (60 lists, 6 per team, rows of six, 60 / 6 = 10) -> use (Example 1) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 5, 4, 3, 60, 6, 10; 8, 7, 6, 336, 56).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const TX = [140, 340, 540, 740, 940];
const TY = 700;
const SX = [240, 540, 840];
const SY = 950;
const CARD = `\\binom{${tn('n')}}{${tk('k')}}`;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={CARD} size={104} />
    </div>
  </>
);

const Slots: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    {SX.map((x, i) => (
      <g key={i}>
        <rect x={x - 90} y={SY - 90} width={180} height={180} rx={30} fill={C.card} stroke={C.line} strokeWidth={5} />
        {i < 2 && <SvgText x={x + 150} y={SY} t="×" size={80} color={C.muted} />}
      </g>
    ))}
  </g>
);

const Fig0: React.FC = () => (
  <Stage>
    {TX.map((x, i) => <Tk key={i} cx={x} cy={TY} l={'ABCDE'[i]} r={65} />)}
    <Slots />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 800px">
      <Fig0 />
    </PushIn>
  </>
);

const Row: React.FC<{ y: number; tex: string; start: number; size?: number; out?: number }> = ({ y, tex, start, size = 88, out }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (out === undefined ? 1 : 1 - F(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---- proof ----
const TEAMS = ['ABC', 'ABD', 'ABE', 'ACD', 'ACE', 'ADE', 'BCD', 'BCE', 'BDE', 'CDE'];
const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const GXs = (c: number) => 62 + 156 * c;
const GYs = (r: number) => 540 + 74 * r;

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // line 0: fly into the slots
  const fly = rng(3).map((k) => F(f, L(0, 0.22 + 0.1 * k), 18));
  const cnt = [0.5, 0.6, 0.7].map((t) => pop(f, L(0, t)));
  const stage1 = 1 - F(f, L(1, 0.0), 10);
  // line 1: two chips merge
  const mergeT = L(1, 0.5);
  const m = F(f, mergeT, 14);
  const c1 = F(f, L(1, 0.12), 8);
  const c2 = F(f, L(1, 0.28), 8);
  const stage2 = F(f, L(1, 0.0), 8) * (1 - F(f, L(2, 0.0), 10));
  // line 2-3: grid
  const gridIn = F(f, L(2, 0.0), 10);
  const t0 = L(2, 0.05);
  const rowT = (r: number) => (r === 0 ? t0 : t0 + 40 + (r - 1) * 9);
  const chipT = (r: number, c: number) => (r === 0 ? t0 + c * 6 : rowT(r) + c * 1.2);
  const wave = (r: number) => pulse(f, L(3, 0.35) + 4 * r, L(3, 0.35) + 4 * r + 14);
  const zoom = 1 + 0.1 * (F(f, L(3, 0.6), 12) - F(f, L(3, 0.9), 12));
  const sideOut = F(f, L(3, 0.0), 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {fly.map((_, k) => <Sfx key={k} at={L(0, 0.22 + 0.1 * k)} src={SFX.click} volume={0.25} />)}
      <Sfx at={L(2, 0.0)} src={SFX.whoosh} volume={0.25} />
      {[0, 2, 4, 6, 8].map((r) => <Sfx key={r} at={rowT(r) + 4} src={SFX.click} volume={0.22} />)}
      <Sfx at={L(3, 0.6)} src={SFX.whoosh} volume={0.2} />
      <Chime at={L(3, 0.97)} />
      <div style={{ opacity: stage1 }}>
        <Stage>
          {TX.map((x, i) => {
            const p = i < 3 ? fly[i] : 0;
            return (
              <g key={i}>
                {i < 3 && p > 0.02 && <Tk cx={x} cy={TY} l={'ABCDE'[i]} r={65} o={0.2} />}
                <Tk cx={i < 3 ? lerp(x, SX[i], p) : x} cy={i < 3 ? lerp(TY, SY, p) : TY} l={'ABCDE'[i]} r={65} ring={Math.min(1, p * 2)} />
              </g>
            );
          })}
          <Slots />
          {cnt.map((s, i) => <SvgText key={i} x={SX[i]} y={SY + 4} t={['5', '4', '3'][i]} size={110} color={TEAL} o={Math.min(1, s * 1.5)} />)}
        </Stage>
      </div>
      <Row y={1100} tex={`${tt('5 \\times 4 \\times 3')} = ${tt('60')}`} start={L(0, 0.78)} out={L(1, 0.0)} size={92} />
      <div style={{ opacity: stage2 }}>
        <Stage>
          <Chp cx={lerp(300, 540, m)} cy={640} w={340} h={120} t="A B C" stroke={TEAL} fs={64} o={c1 * (1 - F(f, mergeT + 10, 6))} sw={6} />
          <Chp cx={lerp(780, 540, m)} cy={640} w={340} h={120} t="B A C" stroke={TEAL} fs={64} o={c2 * (1 - F(f, mergeT + 10, 6))} sw={6} />
          {m > 0.5 && <Chp cx={540} cy={640} w={460} h={130} t="{A, B, C}" stroke={GRN} fill="rgba(12,194,129,0.18)" fs={70} o={F(f, mergeT + 8, 8)} sw={8} sc={0.9 + 0.1 * pop(f, mergeT + 8)} />}
          <SvgText x={540} y={760} t="同一个队" size={52} color={GRN} o={F(f, mergeT + 12, 8)} />
        </Stage>
        <Row y={830} tex={`${ta('3 \\times 2 \\times 1')} = ${ta('6')}`} start={L(1, 0.72)} size={92} />
      </div>
      {/* grid */}
      <div style={{ position: 'absolute', inset: 0, opacity: gridIn, transform: `scale(${zoom})`, transformOrigin: `540px ${GYs(5)}px` }}>
        <Stage>
          {TEAMS.map((team, r) => (
            <g key={team}>
              <rect x={GXs(0) - 10} y={GYs(r) - 4} width={GXs(5) + 144 - GXs(0) + 20} height={74} rx={16} fill={`hsl(${r * 36} 80% ${93 - 14 * wave(r)}%)`} opacity={ease(f, rowT(r), 8)} />
              {ORD.map((o, c) => (
                <Chp key={c} cx={GXs(c) + 72} cy={GYs(r) + 33} w={144} h={64} t={o.map((i) => team[i]).join('')} stroke={TEAL} fs={44} sw={3.5} o={ease(f, chipT(r, c), 5)} sc={0.88 + 0.12 * pop(f, chipT(r, c))} />
              ))}
            </g>
          ))}
        </Stage>
      </div>
      <div style={{ opacity: gridIn * (1 - sideOut) }}>
        <Row y={300} tex={`${tt('5 \\times 4 \\times 3')} = ${tt('60')}`} start={L(2, 0.05)} size={76} />
        <Row y={400} tex={`${ta('3 \\times 2 \\times 1')} = ${ta('6')}`} start={L(2, 0.1)} size={76} />
      </div>
      <Row y={330} tex={`${tt('60')} \\div ${ta('6')} = ${tg('10')}`} start={L(3, 0.2)} size={110} />
    </>
  );
};

// ---- use: Example 1 ----
const BXs = (i: number) => 60 + 120 * i;
const SHADES = ['#dfe3ec', '#d6dbe6', '#e6e3d8', '#dcd8cb', '#e2e6e0', '#d4dbd6', '#e5dfe6', '#dad5df'];

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hit = L(1, 0.9);
  const lift = F(f, L(0, 0.32), 10);
  const pp = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={L(0, 0.32)} src={SFX.click} volume={0.25} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={L(1, 0.97)} />
      <Row y={270} tex={`${tn('n')} = ${tn('8')} \\qquad ${tk('k')} = ${tk('3')}`} start={L(0, 0.18)} size={84} />
      <Row y={390} tex={`${tt('8 \\times 7 \\times 6')} = ${tt('336')}`} start={L(0, 0.72)} size={92} />
      <Stage>
        <line x1={40} y1={830} x2={1040} y2={830} stroke="#475569" strokeWidth={7} strokeLinecap="round" />
        {rng(8).map((i) => {
          const up = i < 3 ? lift : 0;
          return (
            <g key={i} opacity={F(f, 4 + i * 3, 8)} transform={`translate(0 ${-up * 50})`}>
              <rect x={BXs(i)} y={560} width={96} height={270} rx={10} fill={SHADES[i]} stroke={i < 3 && up > 0.3 ? VIO : '#a7afbf'} strokeWidth={i < 3 && up > 0.3 ? 9 : 3} />
              <line x1={BXs(i) + 18} y1={610} x2={BXs(i) + 78} y2={610} stroke="#b8bfce" strokeWidth={6} />
              <line x1={BXs(i) + 18} y1={780} x2={BXs(i) + 78} y2={780} stroke="#b8bfce" strokeWidth={6} />
            </g>
          );
        })}
      </Stage>
      <Row y={880} tex={`${ta('3 \\times 2 \\times 1')} = ${ta('6')}`} start={L(1, 0.25)} size={84} />
      <Row y={990} tex={`${tt('336')} \\div ${ta('6')} = ${f >= hit ? tg('56') : '{\\color{transparent}56}'}`} start={L(1, 0.55)} size={92} />
      {pp > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 920, top: 1120, display: 'flex', justifyContent: 'center', transform: `scale(${pp})`, opacity: Math.min(1, pp * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '4px 56px', fontSize: 130, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>56</div>
        </div>
      )}
      <Confetti x={460} y={1290} start={hit + 4} seed={11} />
    </>
  );
};

const FadeOut: React.FC<{ scene: { frames: number }; children: React.ReactNode }> = ({ scene, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - F(f, scene.frames - 16, 10) }}>{children}</div>;
};

const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <Fig0 />
    <FadeOut scene={scene}><CtaPill start={at(scene, 0)} y={1150} text="练习更多题，就在 vantee.ai" /></FadeOut>
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
void [AMB, BLU];
