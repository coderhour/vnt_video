// 因数个数公式（上）: the single video 2026-11-12-divisor-count-zh cut in two (that video stays as it is).
// 上集 = intro, a 上/下集 card, what the formula says, the table proof, examples 1–2, then a 下集 teaser (example 3).
// Scenes and audio are the single video's (same lines, same TTS cache keys); new scenes: ./extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { Thumb as SingleThumb } from '../2026-11-12-divisor-count-zh/Composition';
import { Check, Intro, Says } from '../2026-11-12-divisor-count-zh/s1';
import { Proof, Proof2 } from '../2026-11-12-divisor-count-zh/s1b';
import { Ex1, Ex2, Ex2Solve, Try2 } from '../2026-11-12-divisor-count-zh/s2';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';
import { NextTeaser, Series } from './extra';

export const SLUG = '2026-11-12-divisor-count-part1-zh';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, series: Series, says: Says, check: Check, proof: Proof, proof2: Proof2,
  ex1: Ex1, ex2: Ex2, try2: Try2, 'ex2-solve': Ex2Solve, next: NextTeaser,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 上集" font={ZH_FONT} /> : null;

export const Thumb: React.FC = () => (
  <>
    <SingleThumb />
    <PartTag text="上集" />
  </>
);
