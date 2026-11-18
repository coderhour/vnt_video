import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { EMPTY, GOODS, GridP, isBad, lerpPose, badIndex, goodIndex, type Pose } from '../figP';
import { BLU, Chime, GRN, SLUG, VIO } from '../parts';

export { SLUG };

// Formula short: hook (grid, "green = ?") -> proof (count the empty, pull apart, push back, good = all - bad) -> use (Example 1) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 25, 4, 21, 999 - 99 = 900, 8 x 9 x 9 = 648, 252).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = '{\\color{#0cc281}\\text{good}} = {\\color{#3c83f6}\\text{all}} - {\\color{#7b61ff}\\text{bad}}';

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · Core Formula</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 54px 8px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap' }}>green = ?</div>
    </div>
  </>
);

// hook / reveal grid: cells 150 px, centred
const HG = { ox: 165, oy: 560, u: 150 };
const Fig0: React.FC = () => (
  <Stage>
    <GridP ox={HG.ox} oy={HG.oy} u={HG.u} frameStroke={6} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Fig0 />
    </PushIn>
  </>
);

// ---- proof ----
// the grid starts exactly where the hook leaves it (HG) and glides up and in, so the two piles fit below it
const P1 = { ox: 300, oy: 440, u: 96 };
const GP = { x: 60, y: 955, u: 90 };
const BP = { x: 60, y: 1240, u: 90 };
const gridAt = (m: number) => ({ ox: HG.ox + (P1.ox - HG.ox) * m, oy: HG.oy + (P1.oy - HG.oy) * m, u: HG.u + (P1.u - HG.u) * m });
const pileOf = (r: number, c: number): Pose => {
  if (isBad(r, c)) return { x: BP.x + badIndex(r, c) * BP.u, y: BP.y, s: BP.u };
  const k = goodIndex(r, c);
  return { x: GP.x + (k % 7) * GP.u, y: GP.y + Math.floor(k / 7) * GP.u, s: GP.u };
};

const Top: React.FC<{ y?: number; children: React.ReactNode; o?: number; s?: number }> = ({ y = 320, children, o = 1, s = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `scale(${s})`, transformOrigin: '540px 60px' }}>{children}</div>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = scene.lines[1];
  const st = Math.max(10, Math.floor((L1.frames - 14 - 14) / 5.6));
  const d = Math.min(16, st);
  const s0 = at(scene, 1, 0.0) + 2;
  const tOut = (r: number, c: number) => (isBad(r, c) ? s0 + 5 * st + badIndex(r, c) * 3 : s0 + r * st);
  const tBack = at(scene, 2, 0.02);
  const dBack = 26;
  const P = gridAt(F(f, 4, 24));
  const pose = (r: number, c: number): Pose => {
    const home: Pose = { x: P.ox + c * P.u, y: P.oy + r * P.u, s: P.u };
    const t = tOut(r, c);
    const out = ease(f, t, d);
    const back = ease(f, tBack, dBack);
    const moving = (f >= t && f < t + d) || (f >= tBack && f < tBack + dBack);
    return lerpPose(home, pileOf(r, c), out * (1 - back), moving);
  };
  const pt = [0.3, 0.45, 0.6, 0.75].map((t) => at(scene, 0, t));
  const pulseBad = (j: number) => F(f, pt[j], 5) * (1 - F(f, pt[j] + 16, 8));
  const tCard = at(scene, 3, 0.05);
  const zoom = 1 + 0.18 * (F(f, tCard, 8) - F(f, tCard + 26, 14));
  const showBack = F(f, tBack + dBack, 1);
  void showBack;
  const row = F(f, at(scene, 2, 0.55), 10) * (1 - F(f, tCard, 8));
  const cx = (j: number) => P.ox + EMPTY[j][1] * P.u + P.u / 2;
  const cy = (j: number) => P.oy + EMPTY[j][0] * P.u + P.u / 2;
  const glow = F(f, at(scene, 3, 0.85), 8) * (1 - F(f, at(scene, 3, 0.85) + 40, 20));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {pt.map((t, i) => <Sfx key={i} at={t} src={SFX.click} volume={0.22} />)}
      <Sfx at={s0} src={SFX.whoosh} volume={0.25} />
      {[0, 2, 4].map((r) => <Sfx key={r} at={s0 + r * st} src={SFX.click} volume={0.25} />)}
      <Sfx at={tBack} src={SFX.whoosh} volume={0.25} />
      <Sfx at={tCard - 6} src={SFX.whoosh} volume={0.25} />
      <Chime at={at(scene, 3, 0.9)} />
      <Stage>
        {/* pile frames */}
        <rect x={GP.x} y={GP.y} width={7 * GP.u} height={3 * GP.u} fill="none" stroke={GRN} strokeWidth={3} strokeDasharray="12 9" opacity={F(f, s0 - 6, 8) * (1 - F(f, tBack, 8))} />
        <rect x={BP.x} y={BP.y} width={4 * BP.u} height={BP.u} fill="none" stroke={VIO} strokeWidth={3} strokeDasharray="12 9" opacity={F(f, s0 + 3 * st, 8) * (1 - F(f, tBack, 8))} />
        <GridP ox={P.ox} oy={P.oy} u={P.u} pose={pose} pulseBad={pulseBad} glowAll={glow} frameStroke={6} />
        {EMPTY.map((_, j) => (
          <g key={j} opacity={F(f, pt[j] + 2, 5) * (1 - F(f, tOut(...EMPTY[j]), 6))}>
            <circle cx={cx(j)} cy={cy(j)} r={34} fill={VIO} />
            <text x={cx(j)} y={cy(j) + 2} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff" textAnchor="middle" dominantBaseline="central">{j + 1}</text>
          </g>
        ))}
      </Stage>
      {/* top slot: 25 cells, then empty = 4 */}
      <Top y={300} o={F(f, at(scene, 0, 0.0), 8) * (1 - F(f, at(scene, 0, 0.8), 8))}>
        <div style={{ background: BLU, color: '#fff', borderRadius: 999, padding: '4px 54px 8px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>25 cells</div>
      </Top>
      <Top y={300} o={F(f, at(scene, 0, 0.84), 8) * (1 - F(f, at(scene, 1, 0.0), 8))}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 54px 8px', fontSize: 84, fontWeight: 900 }}>empty = 4</div>
      </Top>
      <div style={{ position: 'absolute', left: GP.x + 7 * GP.u + 24, top: GP.y + 100, fontSize: 60, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.1), 10) * (1 - F(f, tBack, 6)) }}>good 21</div>
      <div style={{ position: 'absolute', left: BP.x + 4 * BP.u + 40, top: BP.y + 12, fontSize: 60, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.6), 10) * (1 - F(f, tBack, 6)) }}>bad 4</div>
      <Top y={290} o={row}>
        <Tex tex={`{\\color{#0cc281}\\text{good}} + {\\color{#7b61ff}\\text{bad}} = {\\color{#3c83f6}\\text{all}}`} size={84} />
      </Top>
      <Top y={285} o={F(f, tCard, 8)} s={zoom}>
        <div style={{ background: C.card, borderRadius: 30, padding: '6px 46px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
          <Tex tex={FORM} size={78} />
        </div>
      </Top>
    </>
  );
};

// ---- use: Example 1 ----
const BXW = 220;
const BXH = 190;
const BX0 = 170;
const BY0 = 560;
const bx = (i: number) => BX0 + i * (BXW + 40);

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.88);
  const pp = pop(f, hit);
  const g = (i: number, t: number, dd = 10) => F(f, at(scene, i, t), dd);
  const row = (y: number, tex: string, s: number, size = 76) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  const cnt = ['8', '9', '9'];
  const ct = [0.22, 0.32, 0.4].map((t) => at(scene, 1, t));
  const sk = [0.06, 0.1, 0.14].map((t) => g(1, t, 8));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Top y={290}>
        <div style={{ background: C.card, borderRadius: 40, padding: '8px 40px', fontSize: 80, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.1)', opacity: g(0, 0.0, 6) }}>at least one 7?</div>
      </Top>
      <Stage>
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={g(0, 0.1 + i * 0.05)}>
            <rect x={bx(i)} y={BY0} width={BXW} height={BXH} rx={20} fill="#fff" stroke={C.ink} strokeWidth={6} />
            <text x={bx(i) + BXW / 2} y={BY0 - 24} fontFamily={NUNITO} fontWeight={800} fontSize={44} fill={C.muted} textAnchor="middle">{['hundreds', 'tens', 'ones'][i]}</text>
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <g key={`s${i}`} opacity={sk[i]}>
            <text x={bx(i) + BXW / 2} y={BY0 + BXH + 42} fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={VIO} textAnchor="middle" dominantBaseline="central">7</text>
            <line x1={bx(i) + BXW / 2 - 26} y1={BY0 + BXH + 72} x2={bx(i) + BXW / 2 + 26} y2={BY0 + BXH + 12} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
          </g>
        ))}
        {cnt.map((c, i) => (
          <text key={`c${i}`} x={bx(i) + BXW / 2} y={BY0 + BXH / 2 + 8} fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={VIO} textAnchor="middle" dominantBaseline="central" opacity={F(f, ct[i], 6)}>{c}</text>
        ))}
      </Stage>
      {row(855, `999 - 99 = {\\color{${f >= at(scene, 0, 0.78) ? '#3c83f6' : 'transparent'}}900}`, at(scene, 0, 0.45))}
      {row(940, `8 \\times 9 \\times 9 = {\\color{${f >= at(scene, 1, 0.55) ? '#7b61ff' : 'transparent'}}648}`, at(scene, 1, 0.2))}
      {row(1025, `{\\color{#3c83f6}900} - {\\color{#7b61ff}648} = {\\color{${f >= hit ? '#21c45d' : 'transparent'}}252}`, at(scene, 1, 0.6))}
      {pp > 0 && (
        <Top y={1140} s={pp} o={Math.min(1, pp * 2)}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 60, padding: '0 80px', fontSize: 150, fontWeight: 900, lineHeight: 1.15, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>252</div>
        </Top>
      )}
      <Confetti x={540} y={1200} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - F(f, scene.frames - 14, 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: out }}>
        <CtaPill start={at(scene, 0)} y={1515} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · Core Formula" captions="words" music={MUSIC} /> : null;

void GOODS;
