// New scenes for the two-part cut of 2026-11-12-units-digits-zh (上集 / 下集), same pattern as
// 2026-11-12-divisibility-rules-part1-zh/extra.tsx. Everything else is the single video's own scenes and audio.
// Series: after the intro, what each part covers. NextTeaser: example 3 (tower of sevens) + "下集见" sign-off;
// part 2 opens on the same question (Hook2). Recap: the formula card. Back: part 2 → 上集.
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { BLU, Eq, F, GRN, RED, Ring, Tag, VIO, tB, tE, type RingTag } from '../2026-11-12-units-digits-zh/parts';
import { Ex3 } from '../2026-11-12-units-digits-zh/s4';

const Pill: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center' }}>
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
        <div style={{ fontSize: 50, fontWeight: 800 }}>个位为什么会循环</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>一次乘法的证明</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>2 道例题</div>
      </Card>
      <Card x={1030} y={180} w={700} h={600} o={ease(f, L(1), 12)} hot={ease(f, L(1, 0.3), 10)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO }}>下集</div>
        <div style={{ fontSize: 110 }}>🗼</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>7的塔挑战题</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>+ 3 个陷阱和小技巧</div>
      </Card>
    </>
  );
};

/** lines 0–2 = Ex3's (the tower question + choices); part 1 adds line 3, the hint + "下集见" sign-off. */
export const NextTeaser: SceneComponent = (p) => (
  <>
    <Pill y={752}>下集预告</Pill>
    <Ex3 {...p} />
    <SignOff start={at(p.scene, 3, 0.55)} text="下集见！" tagline="答案在下集揭晓" />
  </>
);
export const Hook2: SceneComponent = (p) => (
  <>
    <Pill y={752}>个位数字的循环 · 下集</Pill>
    <Ex3 {...p} />
  </>
);

// The summary card's formula half (s4 Summary), without the examples row and sign-off.
const RC: [number, number] = [1400, 425];
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const tags: RingTag[] = [
    { text: '余 1', o: g(1, 0.1) },
    { text: '余 2', o: g(1, 0.17) },
    { text: '余 3', o: g(1, 0.24) },
    { text: '余 0', o: g(1, 0.31), red: true },
  ];
  return (
    <>
      <Pill y={22}>上集回顾</Pill>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <Ring cx={RC[0]} cy={RC[1]} k={0.85} digits={[7, 9, 3, 1]} lab={1} tags={tags} o={g(0, 0.25)} />
      </Stage>
      <Eq x={110} y={200} start={at(scene, 0, 0.45)} size={82} tex={`\\text{个位数字：} ${tB('a')}^{${tE('n')} + 4}`} />
      <Eq x={110} y={315} start={at(scene, 0, 0.6)} size={82} tex={`= \\text{个位数字：} ${tB('a')}^{${tE('n')}}`} />
      <Tag x={110} y={480} start={at(scene, 1, 0.05)} color={BLU} size={48}>
        n ÷ 4 → 余数决定位置
      </Tag>
      <Tag x={110} y={590} start={at(scene, 1, 0.3)} color={RED} size={48} outline>
        余 0 = 最后一个位置
      </Tag>
    </>
  );
};

export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={410} y={130} w={1100} h={560} o={ease(f, 0, 12)}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>◀ 上集</div>
      <div style={{ fontSize: 76, fontWeight: 900 }}>
        个位数字为什么会<span style={{ color: GRN }}>循环</span>？
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.4)) }}>343 × 7 的证明 + 2的幂 + 超大的和</div>
    </Card>
  );
};
