// 容斥原理（下）: part 2 of the two-part cut of 2026-11-12-inclusion-exclusion-zh (that video stays as it is).
// 下集 = the password puzzle as the hook, a one-sentence 上集 recap, example 3, traps, tips, the challenges, a pointer back
// to 上集, the summary. Scenes and audio are the single video's; new scenes: ../…-part1-zh/extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Ex3, Ex3Bad, Ex3Good, Ex3Setup, Ex3Wrong, Try3 } from '../2026-11-12-inclusion-exclusion-zh/s2';
import { Summary, Tips, Traps } from '../2026-11-12-inclusion-exclusion-zh/s3';
import { Back, Hook2, Recap } from '../2026-11-12-inclusion-exclusion-part1-zh/extra';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';

export const SLUG = '2026-11-12-inclusion-exclusion-part2-zh';

const SCENES: Record<string, SceneComponent> = {
  hook: Hook2, recap: Recap, ex3: Ex3, try3: Try3, 'ex3-setup': Ex3Setup, 'ex3-bad': Ex3Bad, 'ex3-good': Ex3Good,
  'ex3-wrong': Ex3Wrong, traps: Traps, tips: Tips, back: Back, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 下集" font={ZH_FONT} /> : null;

// Thumbnail: the puzzle "2 ? ? 7" (no answer), 下集 tag.
export const Thumb: React.FC = () => (
  <>
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>这个密码</span>, <span key="b" style={{ color: C.violet, fontFamily: ZH_FONT }}>有几个？</span>]}>
      <div style={{ fontFamily: ZH_FONT, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
        <div style={{ display: 'flex', gap: 22 }}>
          {['2', '?', '?', '7'].map((d, i) => (
            <div key={i} style={{ width: 140, height: 180, borderRadius: 26, background: d === '?' ? '#fff' : C.primary, color: d === '?' ? C.ink : '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.14)' }}>{d}</div>
          ))}
        </div>
        <div style={{ fontSize: 46, fontWeight: 900, textAlign: 'center', lineHeight: 1.35 }}>最小恰好是 <span style={{ color: C.primary }}>2</span>，最大恰好是 <span style={{ color: C.primary }}>7</span></div>
      </div>
    </ThumbFrame>
    <PartTag text="下集" />
  </>
);
