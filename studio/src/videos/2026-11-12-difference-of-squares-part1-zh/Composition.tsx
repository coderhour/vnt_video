// 平方差公式（上）: the single video 2026-11-12-difference-of-squares-zh cut in two (that video stays as it is).
// 上集 = intro, a 上/下集 card, what the formula says, both proofs, examples 1–2, then a 下集 teaser (example 3).
// Scenes and audio are the single video's (same lines, same TTS cache keys); new scenes: ./extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { Thumb as SingleThumb } from '../2026-11-12-difference-of-squares-zh/Composition';
import { Backwards, Intro, Proof1, Proof2, Says } from '../2026-11-12-difference-of-squares-zh/s1';
import { Ex1, Ex2, Ex2Solve, Try2 } from '../2026-11-12-difference-of-squares-zh/s2';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';
import { NextTeaser, Series } from './extra';

export const SLUG = '2026-11-12-difference-of-squares-part1-zh';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, series: Series, says: Says, backwards: Backwards, proof1: Proof1, proof2: Proof2,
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
