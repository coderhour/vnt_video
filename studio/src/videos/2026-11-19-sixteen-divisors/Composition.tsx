import React from 'react';
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C, SLUG, V } from './parts';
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

const R = 255;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Smallest Number', 'With ' as React.ReactNode, <span key="d">Divisors?</span>].map((l, i) => (i === 1 ? <span key="w">With <span style={{ color: V }}>16</span></span> : l))}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      {Array.from({ length: 16 }, (_, k) => {
        const a = (k / 16) * Math.PI * 2 - Math.PI / 2;
        return (
          <div key={k} style={{ position: 'absolute', left: 320 + Math.cos(a) * 275 - 38, top: 320 + Math.sin(a) * 275 - 38, width: 76, height: 76, borderRadius: '50%', background: C.card, border: `5px solid ${V}`, color: V, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        );
      })}
      <div style={{ position: 'absolute', left: 320 - 150, top: 320 - 110, width: 300, height: 220, borderRadius: 36, background: C.violetSoft, border: `8px solid ${V}`, color: V, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>n = ?</div>
    </div>
  </ThumbFrame>
);
