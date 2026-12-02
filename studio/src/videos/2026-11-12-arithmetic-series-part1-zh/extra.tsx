// New scenes for the two-part cut of 2026-11-12-arithmetic-series-zh (上集 / 下集), same pattern as
// 2026-11-12-inclusion-exclusion-part1-zh/extra.tsx. Everything else is the single video's own scenes and audio.
// Series: after the intro, what each part covers (下集 lights up). Teaser: example 3 (multiples of 3 under 500 in 7, 11, 15, …)
// + its two trap answers; part 1 ends on it, part 2 opens on it. Recap: part 2's 上集 recap (both formulas). Back: part 2 → 上集.
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { PINK, VIO } from '../2026-11-12-arithmetic-series-zh/parts';
import { NthCard, SumCard } from '../2026-11-12-arithmetic-series-zh/stair';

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
        <div style={{ fontSize: 50, fontWeight: 800 }}>两个公式</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>为什么成立</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>2 道例题</div>
      </Card>
      <Card x={1030} y={180} w={700} h={600} o={ease(f, L(1), 12)} hot={ease(f, L(1, 0.3), 10)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO }}>下集</div>
        <div style={{ fontSize: 110 }}>🔍</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>藏起来的数列</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>+ 3 个常见陷阱</div>
      </Card>
    </>
  );
};

const TERMS = [7, 11, 15, 19, 23, 27, 31, 35, 39];
/** lines: 0 = the puzzle (multiples of 3 light up), 1 = the traps, 2 = part 1's "下集见" + sign-off. */
const Teaser: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; chip: string; signOff?: boolean }> = ({ scene, chip, signOff }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hot = ease(f, L(0, 0.55), 10);
  return (
    <div style={{ fontFamily: ZH_FONT }}>
      <Pill y={90}>{chip}</Pill>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 225, display: 'flex', justifyContent: 'center', gap: 22 }}>
        {[...TERMS.map(String), '…'].map((d, i) => {
          const three = Number(d) % 3 === 0;
          return (
            <div key={i} style={{ width: 150, height: 150, borderRadius: 28, background: three && hot > 0.5 ? PINK : C.card, color: three && hot > 0.5 ? '#fff' : C.ink, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.12)', transform: `scale(${pop(f, 4 + i * 4) * (three ? 1 + 0.1 * hot : 1)})`, opacity: three ? 1 : 1 - 0.45 * hot }}>
              {d}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 430, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.4, ...fadeUp(f, L(0, 0.35)) }}>
        所有<span style={{ color: PINK }}>小于 500</span>、又是 <span style={{ color: PINK }}>3 的倍数</span>的项
        <br />加起来是多少？
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 650, display: 'flex', justifyContent: 'center', gap: 80 }}>
        {['10200', '20910'].map((n, i) => {
          const s = L(1, 0.2 + i * 0.3);
          return (
            <div key={n} style={{ position: 'relative', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
              <div style={{ fontSize: 90, fontWeight: 900, color: C.ink, background: C.card, borderRadius: 26, padding: '6px 50px' }}>{n}</div>
              <div style={{ position: 'absolute', right: -40, top: -36, fontSize: 46, fontWeight: 900, color: '#fff', background: C.red, borderRadius: 999, padding: '4px 22px', transform: `rotate(12deg) scale(${ease(f, s + 8, 8)})` }}>✗ 陷阱</div>
            </div>
          );
        })}
      </div>
      {signOff && <SignOff start={L(scene.lines.length - 1, 0.4)} text="下集见！" tagline="答案在下集揭晓" />}
    </div>
  );
};
export const NextTeaser: SceneComponent = ({ scene }) => <Teaser scene={scene} chip="下集预告" signOff />;
export const Hook2: SceneComponent = ({ scene }) => <Teaser scene={scene} chip="等差数列 · 下集" />;

export const Recap: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 170, top: 105, width: 1580, height: 730, background: C.card, borderRadius: 44, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }} />
    <Pill y={150}>上集回顾</Pill>
    <NthCard x={560} y={260} size={84} t0={at(scene, 0, 0.5)} dt={8} />
    <SumCard x={600} y={560} size={84} t0={at(scene, 1, 0.05)} dt={8} labels={at(scene, 1, 0.3)} />
  </>
);

export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={460} y={150} w={1000} h={640} o={ease(f, 0, 12)}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>◀ 上集</div>
      <div style={{ fontSize: 76, fontWeight: 900 }}>1加到100，怎么秒算？</div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.4)) }}>台阶证明 + 高斯求和 + 2 道例题</div>
    </Card>
  );
};
