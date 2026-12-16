// Vantee Learn launch demo for Product Hunt (1920x1080, ~75 s, burned captions: the gallery often plays muted).
// Story: Hook -> set a goal -> assessment -> personalized path -> guided practice -> progress & feedback -> brand + CTA,
// use case "Preparing for AMC 8". Film system: brand-film-90s/film.tsx + the product-page helpers (vantee-learn-intro/products.tsx).
// Every app screen is a real capture, hard-linked into public/<slug>/img (sources + claims: videos/<slug>/asset-audit.md).
// The only drawn card is the weekly parent summary (the Learn page's own sample, tagged "Sample").
import React from 'react';
import { NUNITO } from '../../lib/fonts';
import { Screen, Swap, T, atL, makeFilm } from '../2026-11-18-brand-film-90s/film';
import { IPad } from '../2026-11-23-screen-five-more-minutes/short/Short';
import { Cards, Hero, Mock, MockTitle, ProductEnd, Row, pic, two, type VP } from '../2026-12-11-vantee-learn-intro/products';

export const SLUG = '2026-12-16-vantee-learn-producthunt';
const P = pic(SLUG);
const F = (f: string) => `${SLUG}/img/${f}`; // Screen() takes a public path
const W = 900;

/** The Learn page's goal cards, then the real goal header of the AMC 8 plan (by Jan 22, 2027, target 18+). */
const Goal: React.FC<VP> = ({ s }) => {
  const t = atL(s, 1, 0);
  return (
    <Swap items={[
      { at: 0, node: <Cards w={270} items={[
        { img: P('goal_math.webp'), title: 'Prepare for a math competition', sub: 'AMC 8, AMC 10 and more' },
        { img: P('goal_writing.webp'), title: 'Become a better writer' },
        { img: P('goal_science.webp'), title: 'Get ready for my science test' },
      ]} /> },
      { at: t, node: <Screen src={F('plan-home.png')} texW={2360} crop={[0, 0, 1250, 470]} width={W}
        hl={[{ rect: [270, 180, 540, 60], at: 24 }, { rect: [90, 272, 262, 66], at: 46, pill: true }]} /> },
    ]} />
  );
};

/** Check page (tap Short check) -> a question -> the report's Topics. */
const Assess: React.FC<VP> = ({ s }) => {
  const t1 = atL(s, 0, 0.42), t2 = atL(s, 1, 0);
  return (
    <Swap items={[
      { at: 0, node: <IPad w={W} img={P('check.png')} cam={[{ at: 0, x: 1180, y: 820, z: 1.15 }]} hl={[{ rect: [418, 922, 1550, 206], at: 30, tap: true }]} /> },
      { at: t1, node: <IPad w={W} img={P('skill-check.png')} cam={[{ at: 0, x: 1180, y: 790, z: 1.05 }]} hl={[{ rect: [80, 875, 2110, 125], at: 40, tap: true }]} /> },
      { at: t2, node: <IPad w={W} img={P('topics.png')} cam={[{ at: 0, x: 1166, y: 570, z: 1.45 }, { at: 40, x: 1166, y: 780, z: 1.45 }]} /> },
    ]} />
  );
};

/** The report's "Your personalized AMC 8 preparation path" (tap Build my AMC 8 plan) -> the plan's path. */
const Path: React.FC<VP> = ({ s }) => {
  const t = atL(s, 0, 0.6);
  return (
    <Swap items={[
      { at: 0, node: <IPad w={W} img={P('report.png')} cam={[{ at: 0, x: 1166, y: 780, z: 1.5 }]} hl={[{ rect: [440, 878, 1452, 88], at: 50, tap: true }]} /> },
      { at: t, node: <IPad w={W} img={P('path.png')} cam={[{ at: 0, x: 620, y: 500, z: 1.9 }, { at: 60, x: 620, y: 860, z: 1.9 }]} /> },
    ]} />
  );
};

/** A question, then the review of missed ones (the idea, how to solve it, "Practise the skill · Video"), then "Try the tricky ones again". */
const Practice: React.FC<VP> = ({ s }) => {
  const t1 = atL(s, 0, 0.3), t2 = atL(s, 1, 0);
  return (
    <Swap items={[
      { at: 0, node: <IPad w={W} img={P('explain-a.png')} cam={[{ at: 0, x: 1180, y: 780, z: 1.02 }]} /> },
      { at: t1, node: <IPad w={W} img={P('explain-b.png')} cam={[{ at: 0, x: 1060, y: 560, z: 1.55 }, { at: 70, x: 1060, y: 900, z: 1.55 }]} /> },
      { at: t2, node: <Screen src={F('how.png')} texW={2360} crop={[40, 700, 1200, 560]} width={W} hl={[{ rect: [80, 900, 1110, 130], at: 18 }]} /> },
    ]} />
  );
};

/** The real plan's "How Vantee will know" (short checks on each topic; the 18/18+ score bar above stays out of frame), then the weekly parent card (the Learn page's sample). */
const Progress: React.FC<VP> = ({ s }) => {
  const t = atL(s, 1, 0);
  return (
    <Swap items={[
      { at: 0, node: <IPad w={W} img={P('plan-home.png')} cam={[{ at: 0, x: 740, y: 900, z: 1.6 }, { at: 70, x: 740, y: 1100, z: 1.6 }]} hl={[{ rect: [70, 960, 1400, 110], at: 30 }]} /> },
      { at: t, node: (
        <Mock w={820} tag="Sample">
          <MockTitle>Weekly progress</MockTitle>
          <Row at={18} dot={T.g500} title="5 practice sets" sub="Number theory, fractions, geometry" />
          <Row at={28} dot={T.lilac} title="48 min learning time" sub="Across 4 days this week" />
          <Row at={38} dot="#f59e0b" title="3 skills moved up" />
          <div style={{ fontFamily: NUNITO, fontWeight: 700, fontSize: 22, color: T.sub, marginTop: 14 }}>Through linked family accounts</div>
        </Mock>
      ) },
    ]} />
  );
};

const HEAD = two('From a learning goal', 'to a study plan.');

export const Video = makeFilm({
  hook: { full: () => <Hero img={P('learn.webp')} icon={P('tab_learn.webp')} name="Vantee Learn" pill="Preparing for AMC 8" head={two('A stack of tests', 'isn’t a plan.')} bottom={170} /> },
  goal: { kicker: '01 · SET A GOAL', head: two('Start with', 'a goal.'), sub: 'What to prepare for, by when, and the score to aim for.', view: Goal },
  assess: { kicker: '02 · ASSESSMENT', head: two('Find the', 'starting point.'), sub: 'A short check: 10 questions, 15 minutes. Questions adapt as they answer.', view: Assess },
  path: { kicker: '03 · PERSONALIZED PATH', head: two('A plan built', 'for your child.'), sub: 'One topic at a time, 15 minutes a day, 3 days a week.', view: Path },
  practice: { kicker: '04 · GUIDED PRACTICE', head: two('Practice with', 'guidance.'), sub: 'Step-by-step help when they’re stuck. Missed questions come back.', view: Practice },
  progress: { kicker: '05 · PROGRESS & FEEDBACK', head: two('See them', 'improve.'), sub: 'Short checks adjust the path. Parents get a weekly summary.', view: Progress },
  end: { full: () => <ProductEnd icon={P('tab_learn.webp')} name="Vantee Learn" head={HEAD} cta="Get started free · vantee.ai" line="Web · iPhone · iPad · Mac · Android" /> },
}, false, undefined, undefined, undefined, true);
