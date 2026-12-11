import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { ZH_FONT } from '../../../lib/fonts';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AM, BL, GR, Grid, Rc, VI, type G } from '../g';
import { Chime, SLUG, pulse, tb, tg, tv } from '../parts';

export { SLUG };

// Formula short, ~35 s: hook (3x3 grid, "how many rectangles?") -> proof (pick 2 vertical + 2 horizontal lines; 4x3/2 = 6 pairs; 6 x 6 = 36)
// -> use (Example 1: 4 by 2 grid, 10 x 3 = 30) -> reveal (= frame 0, asks Example 3).
// Every number is in the long video's verify.py (36 rectangles in 3x3; 4x2 grid: 10 x 3 = 30).

const G3: G = { cols: 3, rows: 3, cell: 210, x: 225, y: 690 };
const G42: G = { cols: 4, rows: 2, cell: 190, x: 160, y: 700 };

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
  </div>
);

const Title: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 395, textAlign: 'center', fontSize: 92, fontWeight: 900, lineHeight: 1.1, color: C.ink }}>
    3乘3的网格
    <br />
    有多少个<span style={{ color: AM }}>长方形</span>？
  </div>
);

const Fig0: React.FC = () => (
  <>
    <Title />
    <Stage>
      <Grid g={G3} />
    </Stage>
  </>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R: [number, number, number, number, number, number][] = [
    [0, 0, 2, 1, 22, 48],
    [1, 1, 3, 3, 58, 84],
    [0, 2, 3, 3, 94, 120],
  ];
  return (
    <>
      <Header />
      <PushIn frames={scene.frames} origin="540px 900px">
        <Title />
        <Stage>
          <Grid g={G3} />
          {R.map(([c0, r0, c1, r1, a, b], i) => (
            <Rc key={i} g={G3} c0={c0} r0={r0} c1={c1} r1={r1} color={AM} fill={AM} fo={0.28} w={9} o={pulse(f, a, b)} />
          ))}
        </Stage>
      </PushIn>
    </>
  );
};

// centred line of maths / text (HTML), fades up at `start`, out at `out`
const Ctr: React.FC<{ y: number; start: number; out?: number; tex?: string; size?: number; cx?: number; children?: React.ReactNode }> = ({ y, start, out, tex, size = 80, cx = 540, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 540, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...s, opacity: op }}>
      {tex ? <Tex tex={tex} size={size} /> : children}
    </div>
  );
};

const Pill: React.FC<{ y: number; start: number; out?: number; color: string; size?: number; cx?: number; children: React.ReactNode }> = ({ y, start, out, color, size = 54, cx = 490, children }) => (
  <Ctr y={y} start={start} out={out} cx={cx}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Ctr>
);

const Ans: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 180 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};

// ---------------------------------------------------------------------------------
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const g = G3;
  const picks = [
    { t: w(0, 0.3), v: [0, 2], h: [0, 1] },
    { t: w(0, 0.6), v: [1, 3], h: [1, 3] },
    { t: w(0, 0.86), v: [0, 3], h: [2, 3] },
  ];
  const ai = picks.reduce((a, p, i) => (f >= p.t ? i : a), -1);
  const act = ai >= 0 ? picks[ai] : undefined;
  const l1 = w(1, 0);
  const l2 = w(2, 0);
  const pickO = (1 - ease(f, l1, 8)) * (act ? 1 : 0);
  const allO = ease(f, w(1, 0.12), 10);
  const labO = (k: number, s: number) => ease(f, s + k * 4, 8);
  const vst = (i: number) => {
    if (allO > 0) return { c: BL, w: 11, o: allO };
    return act && act.v.includes(i) ? { c: BL, w: 11, o: pickO } : undefined;
  };
  const hst = (j: number) => {
    if (allO > 0) return { c: VI, w: 11, o: allO };
    return act && act.h.includes(j) ? { c: VI, w: 11, o: pickO } : undefined;
  };
  const sc = act ? 0.9 + 0.1 * pop(f, act.t) : 1;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {picks.map((p, i) => (
        <Sfx key={i} at={p.t} src={SFX.click} volume={0.3} />
      ))}
      <Sfx at={w(1, 0.55)} src={SFX.click} volume={0.3} />
      <Stage>
        <Grid g={g} v={vst} h={hst} labV={(i) => labO(i, w(0, 0.05))} labH={(j) => labO(j, w(0, 0.12))} />
        {act && <Rc g={g} c0={act.v[0]} r0={act.h[0]} c1={act.v[1]} r1={act.h[1]} color={GR} fill={GR} fo={0.3} w={9} o={pickO} s={sc} />}
      </Stage>
      <Ctr y={300} start={w(0, 0.05)} out={l1} tex={`${tb('2')}\\text{ 条竖线}\\;+\\;${tv('2')}\\text{ 条横线}`} size={60} />
      <Ctr y={290} start={w(1, 0.2)} out={l2} tex={`${tb('\\dfrac{4\\times3}{2}')} = ${tg('6')}\\text{ 对}`} size={92} />
      <Ctr y={300} start={w(2, 0.05)} tex={`${tb('6')}\\times${tv('6')} = ${tg('36')}`} size={130} />
      <Chime at={w(2, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------------------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const g = G42;
  const hit = w(1, 0.76);
  const d = ease(f, 0, 16);
  const vO = ease(f, w(0, 0.5), 10);
  const hO = ease(f, w(0, 0.85), 10);
  const l1 = w(1, 0);
  const labO = (k: number, s: number) => ease(f, s + k * 4, 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={w(0, 0.5)} src={SFX.click} volume={0.3} />
      <Sfx at={w(0, 0.85)} src={SFX.click} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={w(1, 0.97)} />
      <Stage>
        <Grid g={g} draw={d} v={vO > 0 ? () => ({ c: BL, w: 11, o: vO }) : undefined} h={hO > 0 ? () => ({ c: VI, w: 11, o: hO }) : undefined} labV={(i) => labO(i, w(0, 0.5))} labH={(j) => labO(j, w(0, 0.85))} />
      </Stage>
      <Ctr y={320} start={0} out={l1} tex={'4 \\times 2 \\text{ 网格}'} size={100} />
      <Ctr y={290} start={w(1, 0.08)} tex={`${tb('\\dfrac{5\\times4}{2}')}=${tb('10')}\\quad ${tv('\\dfrac{3\\times2}{2}')}=${tv('3')}`} size={72} />
      <Pill y={1130} start={w(0, 0.5)} out={w(1, 0.5)} color={BL}>5条竖线</Pill>
      <Pill y={1230} start={w(0, 0.85)} out={w(1, 0.5)} color={VI}>3条横线</Pill>
      <Ctr y={1130} start={w(1, 0.3)} out={hit} cx={490} tex={`${tb('10')}\\times${tv('3')}`} size={110} />
      <Ans x={490} y={1225} value="30" start={hit} size={190} />
      <Confetti x={490} y={1225} start={hit + 8} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: 1 - ease(f, scene.frames - 12, 8) }}>
        <CtaPill start={at(scene, 0)} y={1565} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
