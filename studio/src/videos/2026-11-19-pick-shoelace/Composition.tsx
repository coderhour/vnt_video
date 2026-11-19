import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Edges, Hello, Intro, SaysPick, SaysShoelace } from './a';
import { ProofPick, ProofShoelace } from './b';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex2Wrong, Ex3, Ex3Solve, Ex3Wrong, Try2, Try3 } from './c';
import { Summary, Thumb, Traps } from './d';
import { SLUG } from './parts';

export { SLUG, Thumb };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  'says-pick': SaysPick,
  'says-shoelace': SaysShoelace,
  edges: Edges,
  'proof-shoelace': ProofShoelace,
  'proof-pick': ProofPick,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-wrong': Ex2Wrong,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-wrong': Ex3Wrong,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;
