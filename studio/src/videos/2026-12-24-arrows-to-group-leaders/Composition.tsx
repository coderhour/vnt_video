import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NumLine, SLUG, type Arr, type Disc, type Geo } from './parts';
import { Asked, eArrows, Intro, Question, SolArrows, SolGroups, SolKey, SolList, Try1 } from './scenes1';
import { Recap, Sol2Idea, Sol2Last, Sol2Table, Traps, Try2, Variant, VariantAns } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-arrows': SolArrows,
  'sol1-key': SolKey,
  'sol1-groups': SolGroups,
  'sol1-list': SolList,
  'sol2-idea': Sol2Idea,
  'sol2-table': Sol2Table,
  'sol2-last': Sol2Last,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const TG: Geo = { n: 5, x0: 62, dx: 124, y: 340, r: 48 };

/** Thumb: example E big on the number line (1 and 2 lead), rule 2 underneath. No answer. */
export const Thumb: React.FC = () => {
  const discs: Disc[] = [{ lead: -100 }, { lead: -100 }, {}, {}, {}];
  const arrows: Arr[] = eArrows(() => -100);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: C.red }}>120?</span></span>]}>
      <div style={{ width: 640 }}>
        <svg width={640} height={450} viewBox="-10 0 640 450">
          <NumLine g={TG} discs={discs} arrows={arrows} />
        </svg>
        <div style={{ textAlign: 'center', marginTop: 4 }}><Tex tex={'f(f(x))=f(x)'} size={66} /></div>
      </div>
    </ThumbFrame>
  );
};
