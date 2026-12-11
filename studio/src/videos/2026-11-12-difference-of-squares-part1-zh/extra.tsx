// New scenes for the two-part cut of 2026-11-12-difference-of-squares-zh (上集 / 下集), same pattern as
// 2026-11-12-gcd-lcm-part1-zh/extra.tsx. Everything else is the single video's own scenes and audio.
// Series: after the intro, what each part covers (下集 lights up). Teaser: example 3 (the chain of factors) via the single
// video's Ex3 scene; part 1 ends on it (+ hint + "下集见"), part 2 opens on it. Recap: part 2's 上集 recap (L → rectangle + formula).
// Back: part 2 → 上集.
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { FigP, fin, lshape } from '../2026-11-12-difference-of-squares-zh/figp';
import { VIO, view } from '../2026-11-12-difference-of-squares-zh/parts';
import { FORM } from '../2026-11-12-difference-of-squares-zh/s1';
import { Ex3 } from '../2026-11-12-difference-of-squares-zh/s2';

const Pill: React.FC<{ y: number; o?: number; children: React.ReactNode }> = ({ y, o = 1, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 900, fontFamily: ZH_FONT }}>{children}</div>
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; hot?: number; children: React.ReactNode }> = ({ x, y, w, h, o = 1, hot = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 40, boxShadow: `0 12px 40px rgba(30,40,80,0.10), 0 0 0 ${6 * hot}px ${VIO}`, opacity: o, fontFamily: ZH_FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${1 + 0.04 * hot})` }}>
    {children}
  </div>
);

export const Series: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={190} y={180} w={700} h={600} o={fadeUp(f, 4).opacity as number}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.primary }}>上集 · 本集</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>公式说的是什么</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>拼图证明</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>2 道例题</div>
      </Card>
      <Card x={1030} y={180} w={700} h={600} o={ease(f, L(1), 12)} hot={ease(f, L(1, 0.3), 10)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO }}>下集</div>
        <div style={{ fontSize: 110 }}>🧩</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>一串因数的挑战题</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>+ 陷阱和小技巧</div>
      </Card>
    </>
  );
};

/** The single video's Ex3 (lines 0–4 = puzzle + choices); part 1 adds line 5 = hint + "下集见" sign-off. */
export const NextTeaser: SceneComponent = (p) => {
  const f = useCurrentFrame();
  const h = at(p.scene, 5, 0.0);
  return (
    <>
      <Pill y={40}>下集预告</Pill>
      <Ex3 {...p} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 640, textAlign: 'center', fontFamily: ZH_FONT, fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, h, 10), transform: `scale(${pop(f, h)})` }}>提示：给它找一个搭档</div>
      <SignOff start={at(p.scene, 5, 0.6)} text="下集见！" tagline="答案在下集揭晓" />
    </>
  );
};
export const Hook2: SceneComponent = (p) => (
  <>
    <Pill y={40}>平方差公式 · 下集</Pill>
    <Ex3 {...p} />
  </>
);

export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 105, width: 1700, height: 740, background: C.card, borderRadius: 44, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }} />
      <Pill y={140}>上集回顾</Pill>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', ...fadeUp(f, T(0, 0.4)) }}>
        <Tex tex={FORM} size={96} />
      </div>
      <Stage>
        <g opacity={ease(f, T(1, 0.0), 12)}>
          <FigP m={view(560, 720, 36)} s={{ ...lshape, gridO: 0.8 }} sw={3} />
          <FigP m={view(1100, 720, 36)} s={{ ...fin, gridO: 0.8 }} sw={3} />
          <path d="M 935 600 L 1030 600 M 1006 574 L 1032 600 L 1006 626" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
    </>
  );
};

export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={260} y={150} w={1400} h={640} o={ease(f, 0, 12)}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>◀ 上集</div>
      <div style={{ fontSize: 72, fontWeight: 900, fontFamily: ZH_FONT, whiteSpace: 'nowrap' }}>为什么 a² − b² = (a − b)(a + b)？</div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.4)) }}>拼图证明 + 快速做减法 + 两个正方形</div>
    </Card>
  );
};
