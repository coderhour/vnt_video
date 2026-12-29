import React from 'react';
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C, RED, SLUG, V } from './parts';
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
  <ThumbFrame chip="AMC 8 Practice" lines={["A day's", <span key="w" style={{ color: RED }}>worth?</span>]}>
    <div style={{ position: 'relative', width: 690, height: 690 }}>
      {Array.from({ length: 24 }, (_, k) => {
        const a = (k / 24) * Math.PI * 2 - Math.PI / 2;
        return (
          <div key={k} style={{ position: 'absolute', left: 345 + Math.cos(a) * 306 - 36, top: 345 + Math.sin(a) * 306 - 36, width: 72, height: 72, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: `4px solid ${V}`, color: V, fontSize: 48, lineHeight: 1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        );
      })}
      <div style={{ position: 'absolute', left: 345 - 160, top: 345 - 115, width: 320, height: 230, boxSizing: 'border-box', borderRadius: 36, background: C.violetSoft, border: `8px solid ${V}`, color: V, fontSize: 115, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>n = ?</div>
    </div>
  </ThumbFrame>
);
