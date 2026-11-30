// 容斥原理（上）: the single video 2026-11-12-inclusion-exclusion-zh cut in two (that video stays as it is).
// 上集 = intro, a 上/下集 card, the formula, the proof, examples 1–2, then a 下集 teaser (the password puzzle + trap answers).
// Scenes and audio are the single video's (audio hard-linked into public/<this slug>/audio); new scenes: ./extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';

import { ZH_FONT } from '../../lib/fonts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from '../2026-11-12-inclusion-exclusion-zh/s2';
import { Formula, Intro, Proof1, Proof2, Says } from '../2026-11-12-inclusion-exclusion-zh/s1';
import { Thumb as SingleThumb } from '../2026-11-12-inclusion-exclusion-zh/Composition';
import { NextTeaser, Series } from './extra';

export const SLUG = '2026-11-12-inclusion-exclusion-part1-zh';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, series: Series, says: Says, formula: Formula, proof1: Proof1, proof2: Proof2,
  ex1: Ex1, 'ex1-solve': Ex1Solve, ex2: Ex2, try2: Try2, 'ex2-solve': Ex2Solve, next: NextTeaser,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 上集" font={ZH_FONT} /> : null;

// The single video's thumbnail ("被数了两遍？" + the dot Venn) with a 上集 corner tag.
export const Thumb: React.FC = () => (
  <>
    <SingleThumb />
    <PartTag text="上集" />
  </>
);
export const PartTag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', left: 440, top: 50, fontFamily: ZH_FONT, background: '#ff5a5f', color: '#fff', fontSize: 64, fontWeight: 900, borderRadius: 24, padding: '6px 34px', transform: 'rotate(4deg)' }}>{text}</div>
);
