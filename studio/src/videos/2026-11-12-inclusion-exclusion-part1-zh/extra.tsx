// New scenes for the two-part cut of 2026-11-12-inclusion-exclusion-zh (上集 / 下集). Everything else in both parts is the
// single video's own scenes, audio and timing (../2026-11-12-inclusion-exclusion-zh), which stays as it is.
// Series: right after the intro, what each part covers (下集 = the password puzzle, highlighted).
// Teaser: the password puzzle "2 ? ? 7" + the two trap answers (46, 671 are what the single video's ex3-wrong shows).
//   Part 1 ends on it ("答案在下集"), part 2 opens on it as the hook.
// Recap: part 2's 1-sentence 上集 recap (Venn + formula). Back: part 2 points back to 上集 for the proof.
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FORMULA, Lbl, VIO, view } from '../2026-11-12-inclusion-exclusion-zh/parts';
import { Chip } from '../2026-11-12-inclusion-exclusion-zh/ui2';
import { Venn } from '../2026-11-12-inclusion-exclusion-zh/venn';

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; hot?: number; children: React.ReactNode }> = ({ x, y, w, h, o = 1, hot = 0, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 40, boxShadow: `0 12px 40px rgba(30,40,80,0.10), 0 0 0 ${6 * hot}px ${C.violet}`, opacity: o, fontFamily: ZH_FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${1 + 0.04 * hot})` }}>
    {children}
  </div>
);

/** Part 1, after "你好，我是Vantee！": 上集 / 下集 cards; 下集 lights up on line 1. */
export const Series: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={190} y={180} w={700} h={600} o={fadeUp(f, 4).opacity as number}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.primary }}>上集 · 本集</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>公式说的是什么</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>为什么成立</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>2 道例题</div>
      </Card>
      <Card x={1030} y={180} w={700} h={600} o={ease(f, L(1), 12)} hot={ease(f, L(1, 0.3), 10)}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.violet }}>下集</div>
        <div style={{ fontSize: 110 }}>🔒</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>密码挑战题</div>
        <div style={{ fontSize: 50, fontWeight: 800 }}>+ 3 个常见陷阱</div>
      </Card>
    </>
  );
};

/** The password puzzle: 4 digit boxes "2 ? ? 7", the question, then the trap answers 46 / 671 stamped ✗.
 * lines: 0 = the puzzle, 1 = the traps, 2.. = the outro (part 1: "答案在下集" + sign-off; part 2: none). */
export const Teaser: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; chip: string; signOff?: boolean }> = ({ scene, chip, signOff }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const digits = ['2', '?', '?', '7'];
  const shuffle = (i: number) => (digits[i] === '?' ? String(2 + ((Math.floor(f / 4) * 7 + i * 3) % 6)) : digits[i]); // spins through 2..7 only (the puzzle's digits)
  return (
    <div style={{ fontFamily: ZH_FONT }}>
      <Chip x={960} y={70} start={0} color={C.violet} size={50}>{chip}</Chip>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 180, display: 'flex', justifyContent: 'center', gap: 34 }}>
        {digits.map((d, i) => {
          const fixed = d !== '?';
          const p = pop(f, 6 + i * 6);
          return (
            <div key={i} style={{ width: 170, height: 210, borderRadius: 30, background: fixed ? C.primary : C.card, color: fixed ? '#fff' : C.ink, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.12)', transform: `scale(${p})` }}>
              {fixed ? d : shuffle(i)}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 440, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.4, ...fadeUp(f, L(0, 0.15)) }}>
        4 位密码：最小的数字<span style={{ color: C.primary }}>恰好是 2</span>，最大的<span style={{ color: C.primary }}>恰好是 7</span>
        <br />这样的密码有多少个？
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 650, display: 'flex', justifyContent: 'center', gap: 80 }}>
        {['46', '671'].map((n, i) => {
          const s = L(1, 0.15 + i * 0.25);
          const x = ease(f, s + 8, 8);
          return (
            <div key={n} style={{ position: 'relative', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
              <div style={{ fontSize: 90, fontWeight: 900, color: C.ink, background: C.card, borderRadius: 26, padding: '6px 50px' }}>{n}</div>
              <div style={{ position: 'absolute', right: -40, top: -36, fontSize: 46, fontWeight: 900, color: '#fff', background: C.red, borderRadius: 999, padding: '4px 22px', transform: `rotate(12deg) scale(${x})` }}>✗ 陷阱</div>
            </div>
          );
        })}
      </div>
      {signOff && <SignOff start={L(scene.lines.length - 1, 0.4)} text="下集见！" tagline="答案在下集揭晓" />}
    </div>
  );
};
export const NextTeaser: SceneComponent = ({ scene }) => <Teaser scene={scene} chip="下集预告" signOff />;
export const Hook2: SceneComponent = ({ scene }) => <Teaser scene={scene} chip="容斥原理 · 下集" />;

/** Part 2: the 上集 in one sentence — Venn with the doubled lens + the formula. */
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = view(440, 470, 56);
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 105, width: 1780, height: 730, background: C.card, borderRadius: 44, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }} />
      <Chip x={1290} y={150} start={0} color={C.violet} size={50}>上集回顾</Chip>
      <Stage>
        <Venn m={m} k={56} uid="rc" dots={null} names={1} nameSize={52} circleLabels={['A', 'B']} lens={ease(f, L(1), 12)} />
        <Lbl p={m([0.2, 0])} text="两者都" color={VIO} size={44} o={ease(f, L(1), 12)} />
      </Stage>
      <div style={{ position: 'absolute', left: 820, top: 300, ...fadeUp(f, L(0, 0.4), 14), whiteSpace: 'nowrap' }}>
        <Tex tex={FORMULA} size={74} />
      </div>
      <Chip x={1290} y={480} start={L(1, 0.1)} color={VIO} size={54}>重叠的部分数了两遍</Chip>
    </>
  );
};

/** Part 2, before the summary: where the proof is (上集). */
export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <Card x={460} y={150} w={1000} h={640} o={ease(f, 0, 12)}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.primary }}>◀ 上集</div>
      <div style={{ fontSize: 76, fontWeight: 900 }}>为什么要减去重叠？</div>
      <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, L(0, 0.5)) }}>贴纸证明 + 2 道例题</div>
    </Card>
  );
};
