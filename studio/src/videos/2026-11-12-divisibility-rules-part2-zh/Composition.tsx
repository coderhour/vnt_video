// 整除的规律（下）: part 2 of the two-part cut of 2026-11-12-divisibility-rules-zh (that video stays as it is).
// 下集 = example 3 as the hook, a 上集 recap, example 3 (pause + solve), traps, the challenges, a pointer back to 上集, the summary.
// Scenes and audio are the single video's; new scenes: ../…-part1-zh/extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMBER, VIOLET } from '../2026-11-12-divisibility-rules-zh/blocks';
import { Ex3Solve, Try3 } from '../2026-11-12-divisibility-rules-zh/ex';
import { Summary, Traps } from '../2026-11-12-divisibility-rules-zh/s3';
import { Back, Hook2, Recap } from '../2026-11-12-divisibility-rules-part1-zh/extra';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';

export const SLUG = '2026-11-12-divisibility-rules-part2-zh';

const SCENES: Record<string, SceneComponent> = {
  hook: Hook2, recap: Recap, try3: Try3, 'ex3-solve': Ex3Solve, traps: Traps, back: Back, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 下集" font={ZH_FONT} /> : null;

// Thumbnail: a row of 1-tiles fading out, "÷ 99" (no answer), 下集 tag.
export const Thumb: React.FC = () => (
  <>
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[
        <span key="a" style={{ fontFamily: ZH_FONT, fontSize: 84 }}>全是1的数</span>,
        <span key="b" style={{ fontFamily: ZH_FONT, fontSize: 84 }}>能被<span style={{ color: VIOLET }}>99</span>整除</span>,
        <span key="c" style={{ fontFamily: ZH_FONT, fontSize: 84 }}>最少几个<span style={{ color: AMBER }}>1</span>？</span>,
      ]}
    >
      <svg viewBox="0 0 640 720" style={{ width: '100%', height: '100%' }}>
        {Array.from({ length: 15 }, (_, i) => (
          <g key={i} opacity={i < 5 ? 1 : Math.max(0.15, 0.8 - (i - 5) * 0.08)} transform={`translate(${30 + (i % 5) * 120} ${150 + Math.floor(i / 5) * 140})`}>
            <rect width={100} height={120} rx={18} fill={C.card} stroke={AMBER} strokeWidth={6} />
            <text x={50} y={64} fontSize={84} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">1</text>
          </g>
        ))}
        <rect x={170} y={575} width={300} height={110} rx={55} fill={VIOLET} />
        <text x={320} y={631} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">÷ 99</text>
      </svg>
    </ThumbFrame>
    <PartTag text="下集" />
  </>
);
