// 等差数列（下）: part 2 of the two-part cut of 2026-11-12-arithmetic-series-zh (that video stays as it is).
// 下集 = example 3 as the hook, a 上集 recap, example 3, traps, the challenges, a pointer back to 上集, the summary.
// Scenes and audio are the single video's; new scenes: ../…-part1-zh/extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { PINK } from '../2026-11-12-arithmetic-series-zh/parts';
import { Ex3, Ex3Solve, Try3 } from '../2026-11-12-arithmetic-series-zh/s2';
import { Summary, Traps } from '../2026-11-12-arithmetic-series-zh/s3';
import { Back, Hook2, Recap } from '../2026-11-12-arithmetic-series-part1-zh/extra';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';

export const SLUG = '2026-11-12-arithmetic-series-part2-zh';

const SCENES: Record<string, SceneComponent> = {
  hook: Hook2, recap: Recap, ex3: Ex3, try3: Try3, 'ex3-solve': Ex3Solve, traps: Traps, back: Back, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 下集" font={ZH_FONT} /> : null;

// Thumbnail: the sequence with its multiples of 3 lit (no answer), 下集 tag.
export const Thumb: React.FC = () => (
  <>
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>藏起来的</span>, <span key="b" style={{ color: PINK, fontFamily: ZH_FONT }}>数列求和</span>]}>
      <div style={{ fontFamily: ZH_FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, width: 560 }}>
          {['7', '11', '15', '19', '23', '27', '31', '35', '39'].map((d) => {
            const hot = Number(d) % 3 === 0;
            return <div key={d} style={{ width: 170, height: 120, borderRadius: 24, background: hot ? PINK : '#fff', color: hot ? '#fff' : C.ink, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.14)' }}>{d}</div>;
          })}
        </div>
        <div style={{ fontSize: 46, fontWeight: 900, textAlign: 'center' }}>小于 <span style={{ color: PINK }}>500</span> 的 <span style={{ color: PINK }}>3 的倍数</span>，和是？</div>
      </div>
    </ThumbFrame>
    <PartTag text="下集" />
  </>
);
