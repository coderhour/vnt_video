// New scenes for the two-part cut of 2026-11-12-divisibility-rules-zh (上集 / 下集), same pattern as
// 2026-11-12-gcd-lcm-part1-zh/extra.tsx. Everything else is the single video's own scenes and audio.
// Series: after the intro, what each part covers. NextTeaser: example 3 (all-1s number, multiple of 99) + "下集见" sign-off;
// part 2 opens on the same question (Hook2). Recap: the rules card. Back: part 2 → 上集.
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMBER, GREEN, VIOLET } from '../2026-11-12-divisibility-rules-zh/blocks';
import { Ex3 } from '../2026-11-12-divisibility-rules-zh/ex';
import { RulesCard, useShow } from '../2026-11-12-divisibility-rules-zh/rules';

const Pill: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: VIOLET, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 50, fontWeight: 900, fontFamily: ZH_FONT }}>{children}</div>
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; hot?: number; children: React.ReactNode }> = ({ x, y, w, h, o = 1, hot = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 40, boxShadow: `0 12px 40px rgba(30,40,80,0.10), 0 0 0 ${6 * hot}px ${VIOLET}`, opacity: o, fontFamily: ZH_FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${1 + 0.04 * hot})` }}>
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
        <div style={{ fontSize: 50, fontWeight: 800 }}>整除的规律</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>计数积木证明</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>2 道例题</div>
      </Card>
      <Card x={1030} y={180} w={700} h={600} o={ease(f, L(1), 12)} hot={ease(f, L(1, 0.3), 10)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: VIOLET }}>下集</div>
        <div style={{ fontSize: 110 }}>🧩</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>全是 1 的挑战题</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>+ 3 个常见陷阱</div>
      </Card>
    </>
  );
};

/** lines 0–2 = Ex3's (the all-1s question + choices); part 1 adds line 3, the hint + "下集见" sign-off. */
export const NextTeaser: SceneComponent = (p) => (
  <>
    <Pill y={50}>下集预告</Pill>
    <Ex3 {...p} />
    <SignOff start={at(p.scene, 3, 0.55)} text="下集见！" tagline="答案在下集揭晓" />
  </>
);
export const Hook2: SceneComponent = (p) => (
  <>
    <Pill y={50}>整除的规律 · 下集</Pill>
    <Ex3 {...p} />
  </>
);

export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const show = useShow(f, [at(scene, 0, 0.3), at(scene, 0, 0.62), at(scene, 0, 0.8), at(scene, 1, 0.03), at(scene, 1, 0.15)]);
  const merge = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <Pill y={40}>上集回顾</Pill>
      <RulesCard x={330} y={115} scale={0.84} show={show} />
      <div style={{ position: 'absolute', left: 1150, top: 300, width: 520, textAlign: 'center', fontFamily: ZH_FONT, fontWeight: 900, opacity: merge, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 80 }}><span style={{ color: VIOLET }}>36</span> = <span style={{ color: GREEN }}>4</span> × <span style={{ color: AMBER }}>9</span></div>
        <div style={{ fontSize: 44, color: C.muted }}>除了1没有别的公因数</div>
        <div style={{ fontSize: 48 }}>两项检查合在一起 ✓</div>
      </div>
    </>
  );
};

export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={410} y={130} w={1100} h={560} o={ease(f, 0, 12)}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>◀ 上集</div>
      <div style={{ fontSize: 76, fontWeight: 900 }}>
        为什么<span style={{ color: AMBER }}>数字相加</span>就管用？
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.4)) }}>计数积木证明 + 缺的数字 + 4乘9</div>
    </Card>
  );
};
