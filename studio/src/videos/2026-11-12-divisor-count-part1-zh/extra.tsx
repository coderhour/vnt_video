// New scenes for the two-part cut of 2026-11-12-divisor-count-zh (上集 / 下集), same pattern as
// 2026-11-12-difference-of-squares-part1-zh/extra.tsx. Everything else is the single video's own scenes and audio.
// Series: what each part covers. Teaser: example 3 (倒过来用) via the single video's Ex3; part 1 ends on it (+ hint + "下集见"),
// part 2 opens on it. Recap: formula + the 3×3 table of 100. Back: part 2 → 上集.
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ALL, GRN, Grid100, P1, tB, tG, tT } from '../2026-11-12-divisor-count-zh/parts';
import { Ex3 } from '../2026-11-12-divisor-count-zh/s2';

const Pill: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 900, fontFamily: ZH_FONT }}>{children}</div>
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; hot?: number; children: React.ReactNode }> = ({ x, y, w, h, o = 1, hot = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 40, boxShadow: `0 12px 40px rgba(30,40,80,0.10), 0 0 0 ${6 * hot}px ${GRN}`, opacity: o, fontFamily: ZH_FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${1 + 0.04 * hot})` }}>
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
        <div style={{ fontSize: 50, fontWeight: 800 }}>表格证明</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>2 道例题</div>
      </Card>
      <Card x={1030} y={180} w={700} h={600} o={ease(f, L(1), 12)} hot={ease(f, L(1, 0.3), 10)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.violet }}>下集</div>
        <div style={{ fontSize: 110 }}>🧩</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>倒过来用的挑战题</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>+ 陷阱和小技巧</div>
      </Card>
    </>
  );
};

/** The single video's Ex3 (lines 0–2 = puzzle + choices); part 1 adds line 3 = hint + "下集见" sign-off. */
export const NextTeaser: SceneComponent = (p) => {
  const f = useCurrentFrame();
  const h = at(p.scene, 3, 0.0);
  return (
    <>
      <Pill y={40}>下集预告</Pill>
      <Ex3 {...p} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 790, textAlign: 'center', fontFamily: ZH_FONT, fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, h, 10), transform: `scale(${pop(f, h)})` }}>提示：乘 2，因数表格多一行</div>
      <SignOff start={at(p.scene, 3, 0.6)} text="下集见！" tagline="答案在下集揭晓" />
    </>
  );
};
// The pill waits for the 英文 hint pill (EnHintPill, first 5 s) to leave the same spot.
export const Hook2: SceneComponent = (p) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ opacity: ease(f, 160, 12) }}><Pill y={40}>因数个数公式 · 下集</Pill></div>
      <Ex3 {...p} />
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 105, width: 1700, height: 740, background: C.card, borderRadius: 44, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }} />
      <Pill y={140}>上集回顾</Pill>
      <div style={{ position: 'absolute', left: 200, width: 700, top: 360, display: 'flex', justifyContent: 'center', ...fadeUp(f, T(0, 0.4)) }}>
        <Tex tex={`(${tB('a')}${P1})(${tT('b')}${P1})`} size={96} />
      </div>
      <div style={{ position: 'absolute', left: 200, width: 700, top: 560, display: 'flex', justifyContent: 'center', ...fadeUp(f, T(1, 0.6)) }}>
        <Tex tex={`3 \\times 3 = ${tG('9')}`} size={88} />
      </div>
      <div style={{ position: 'absolute', left: 900, top: 230, width: 820, opacity: ease(f, T(1, 0.0), 12) }}>
        <svg viewBox="0 0 660 470" style={{ width: '100%' }}>
          <Grid100 ox={200} oy={150} s={0.78} words vals={ALL(-100)} />
        </svg>
      </div>
    </>
  );
};

export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={260} y={150} w={1400} h={640} o={ease(f, 0, 12)}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>◀ 上集</div>
      <div style={{ fontSize: 72, fontWeight: 900, fontFamily: ZH_FONT, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16 }}>
        为什么因数个数是 <Tex tex={`(${tB('a')}${P1})(${tT('b')}${P1})`} size={72} />？
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.4)) }}>表格证明 + 6 的 4 次方 + 奇因数</div>
    </Card>
  );
};
