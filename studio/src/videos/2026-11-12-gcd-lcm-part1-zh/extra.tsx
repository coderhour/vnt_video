// New scenes for the two-part cut of 2026-11-12-gcd-lcm-zh (上集 / 下集), same pattern as
// 2026-11-12-arithmetic-series-part1-zh/extra.tsx. Everything else is the single video's own scenes and audio.
// Series: after the intro, what each part covers (下集 lights up). Teaser: example 3 (sum 99, LCM = 10 × GCD, product?)
// + its choices and a Venn hint; part 1 ends on it, part 2 opens on it. Recap: part 2's 上集 recap (12 / 18 Venn + formula).
// Back: part 2 → 上集.
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, Chips, Eq, GRN, VIO, tA, tB, tG, tL } from '../2026-11-12-gcd-lcm-zh/parts';
import { Card as VCard, VGroup, VennBase, VennCards, slotsL, slotsM, slotsR } from '../2026-11-12-gcd-lcm-zh/venn';

const Pill: React.FC<{ y: number; x?: number; w?: number; children: React.ReactNode }> = ({ y, x = 0, w = 1920, children }) => (
  <div style={{ position: 'absolute', left: x, width: w, top: y, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 50, fontWeight: 900, fontFamily: ZH_FONT }}>{children}</div>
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
        <div style={{ fontSize: 50, fontWeight: 800 }}>韦恩图证明</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>2 道例题</div>
      </Card>
      <Card x={1030} y={180} w={700} h={600} o={ease(f, L(1), 12)} hot={ease(f, L(1, 0.3), 10)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO }}>下集</div>
        <div style={{ fontSize: 110 }}>🧩</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>和为 99 的挑战题</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>+ 3 个常见陷阱</div>
      </Card>
    </>
  );
};

const CH3 = ['490', '810', '891', '900', '990'];

/** Venn with g in the middle and x | y on the sides (the hint: no answer). */
const HintVenn: React.FC<{ o: number }> = ({ o }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
    <VGroup cx={1600} cy={565} s={0.62} o={o}>
      <VennBase />
      <VCard x={slotsL(1)[0][0]} y={slotsL(1)[0][1]} t="x" kind="L" />
      <VCard x={slotsM(1)[0][0]} y={slotsM(1)[0][1]} t="g" kind="M" />
      <VCard x={slotsR(1)[0][0]} y={slotsR(1)[0][1]} t="y" kind="R" />
    </VGroup>
  </svg>
);

/** lines: 0 = the puzzle, 1 = the choices, 2 (part 1 only) = the Venn hint + "下集见" sign-off. */
const Teaser: React.FC<{ scene: Scene; chip: string; signOff?: boolean }> = ({ scene, chip, signOff }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hint = signOff ? L(2, 0.0) : L(1, 0.6);
  return (
    <div style={{ fontFamily: ZH_FONT }}>
      <Pill y={70}>{chip}</Pill>
      <div style={{ position: 'absolute', left: 110, top: 190, width: 1180, background: C.card, borderRadius: 34, padding: '28px 44px', fontSize: 62, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ opacity: ease(f, L(0, 0.05), 10) }}>两个正整数的和是 <b>99</b>。</div>
        <div style={{ opacity: ease(f, L(0, 0.3), 10) }}>
          它们的 <span style={{ color: VIO, fontWeight: 900 }}>LCM</span> 是 <span style={{ color: GRN, fontWeight: 900 }}>GCD</span> 的 10 倍。
        </div>
        <div style={{ opacity: ease(f, L(0, 0.65), 10) }}>它们的乘积是多少？</div>
      </div>
      <Chips x={110} y={660} items={CH3.map((label, i) => ({ label, start: L(1, 0.05 + i * 0.12) }))} />
      <HintVenn o={ease(f, hint, 14)} />
      <div style={{ position: 'absolute', left: 1390, width: 500, top: 320, textAlign: 'center', fontSize: 46, fontWeight: 900, color: C.muted, opacity: ease(f, hint + 8, 10), transform: `scale(${pop(f, hint + 8)})` }}>提示：韦恩图</div>
      {signOff && <SignOff start={L(scene.lines.length - 1, 0.55)} text="下集见！" tagline="答案在下集揭晓" />}
    </div>
  );
};
export const NextTeaser: SceneComponent = ({ scene }) => <Teaser scene={scene} chip="下集预告" signOff />;
export const Hook2: SceneComponent = ({ scene }) => <Teaser scene={scene} chip="最大公因数与最小公倍数 · 下集" />;

export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 105, width: 1700, height: 730, background: C.card, borderRadius: 44, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }} />
      <Pill y={140}>上集回顾</Pill>
      <Stage>
        <VGroup cx={560} cy={520} s={0.62} o={ease(f, at(scene, 0, 0.45), 14)}>
          <VennBase labels={['12', '18']} violet={ease(f, at(scene, 1, 0.2), 24)} />
          <VennCards l={['2']} m={['2', '3']} r={['3']} glowM={ease(f, at(scene, 1, 0.02), 10) * (1 - ease(f, at(scene, 1, 0.18), 10))} />
        </VGroup>
      </Stage>
      <Eq x={1000} y={330} start={at(scene, 1, 0.02)} tex={`${tG()} = ${tG('6')}`} size={70} />
      <Eq x={1000} y={450} start={at(scene, 1, 0.2)} tex={`${tL()} = ${tL('36')}`} size={70} />
      <Eq x={1000} y={600} start={at(scene, 1, 0.42)} tex={`${tG()} \\times ${tL()} = ${tA()} \\times ${tB()}`} size={64} />
    </>
  );
};

export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={410} y={150} w={1100} h={640} o={ease(f, 0, 12)}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>◀ 上集</div>
      <div style={{ fontSize: 76, fontWeight: 900 }}>
        为什么 <span style={{ color: GRN }}>GCD</span> × <span style={{ color: VIO }}>LCM</span> = <span style={{ color: BLU }}>a</span> × <span style={{ color: AMB }}>b</span>？
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.4)) }}>韦恩图证明 + 铺瓷砖 + 神秘的数</div>
    </Card>
  );
};
