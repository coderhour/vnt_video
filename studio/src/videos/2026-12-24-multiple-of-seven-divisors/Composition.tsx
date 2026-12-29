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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Which One's", <span key="s" style={{ color: V }}>First?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
        return (
          <div key={k} style={{ position: 'absolute', left: 320 + Math.cos(a) * 280 - 42, top: 320 + Math.sin(a) * 280 - 42, width: 84, height: 84, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: `6px dashed ${V}` }} />
        );
      })}
      <div style={{ position: 'absolute', left: 320 - 120, top: 320 - 120, width: 240, height: 240, borderRadius: 48, background: V, color: '#fff', fontSize: 170, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>7</div>
    </div>
  </ThumbFrame>
);
