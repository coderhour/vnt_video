import React from 'react';
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C, SLUG, V, RED } from './parts';
import { Asked, Build, Intro, Question, Recipe, Shapes, Try1, Try2 } from './s1';
import { Compare, Recap, Sol2, Traps, VAnswer, Variant } from './s2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-recipe': Recipe,
  'sol1-shapes': Shapes,
  'sol1-build': Build,
  'sol1-compare': Compare,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="o" style={{ fontSize: 88 }}>Odd, but</span>, <span key="h" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>how <span style={{ color: RED }}>small?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
        return (
          <div key={k} style={{ position: 'absolute', left: 320 + Math.cos(a) * 270 - 40, top: 320 + Math.sin(a) * 270 - 40, width: 80, height: 80, borderRadius: '50%', background: C.card, border: `5px solid ${V}`, color: V, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        );
      })}
      <div style={{ position: 'absolute', left: 320 - 130, top: 320 - 110, width: 260, height: 220, borderRadius: 36, background: C.violetSoft, border: `8px solid ${V}`, color: V, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
    </div>
  </ThumbFrame>
);
