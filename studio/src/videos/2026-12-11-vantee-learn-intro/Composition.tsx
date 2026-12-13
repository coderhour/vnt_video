// Vantee Learn page video (vnt /vantee-learn, #learn-play; 1920x1080, ~45 s). Follows the page: hero -> three goals ->
// Discover / Practice / Improve -> the parent view -> "Get started free". Captures: the current Quiz Challenge app and its
// report, from the signed-out AMC 8 short skill check on local dev, 2026-12-11 (tools/screen_demo/shots/learn-intro.mjs):
// a question, Topics, Points within reach + the preparation path. Practice = a signed-in Quiz Challenge run on the
// AMC 8 number theory bank (shots/learn-intro.exs task, demo kid Leo): a question, then the app's review of the missed
// ones with "Show how to solve it" open and the numbered "Practise the skill" step. The weekly parent card
// is the page's own sample (tagged).
import React from 'react';
import { NUNITO } from '../../lib/fonts';
import { Swap, T, atL, makeFilm, outBefore } from '../2026-11-18-brand-film-90s/film';
import { IPad } from '../2026-11-23-screen-five-more-minutes/short/Short';
import { Cards, Hero, Mock, MockTitle, ProductEnd, Row, appTimeline, byDevice, pic, two, type VP } from './products';

export const SLUG = '2026-12-11-vantee-learn-intro';
const P = pic(SLUG);
const W = 900;
const HEAD = two('Learn smarter.', 'Reach your goals.');

const Goals: React.FC<VP> = () => (
  <Cards w={270} items={[
    { img: P('goal_math.webp'), title: 'Prepare for a math competition', sub: 'AMC 8, AMC 10 and more' },
    { img: P('goal_writing.webp'), title: 'Become a better writer', sub: 'Feedback on your writing' },
    { img: P('goal_science.webp'), title: 'Get ready for my science test', sub: 'A focused study plan' },
  ]} />
);

const Discover: React.FC<VP> = ({ s }) => {
  const t = atL(s, 0, 0.5);
  return (
    <Swap items={[
      { at: 0, node: <IPad w={W} img={P('skill-check.png')} cam={[{ at: 0, x: 1180, y: 790, z: 1.05 }]} /> },
      { at: t, node: <IPad w={W} img={P('topics.png')} cam={[{ at: 0, x: 1166, y: 570, z: 1.45 }, { at: 40, x: 1166, y: 780, z: 1.45 }]} /> },
    ]} />
  );
};

const Practice: React.FC<VP> = ({ s }) => {
  const t = atL(s, 0, 0.55);
  return (
    <Swap items={[
      { at: 0, node: <IPad w={W} img={P('explain-a.png')} cam={[{ at: 0, x: 1180, y: 780, z: 1.02 }, { at: 50, x: 1180, y: 840, z: 1.02 }]} /> },
      { at: t, node: <IPad w={W} img={P('explain-b.png')} cam={[{ at: 0, x: 1060, y: 560, z: 1.55 }, { at: 60, x: 1060, y: 900, z: 1.55 }]} /> },
    ]} />
  );
};

const Improve: React.FC<VP> = () => (
  <IPad w={W} img={P('progress.png')} cam={[{ at: 0, x: 1166, y: 470, z: 1.5 }, { at: 70, x: 1166, y: 800, z: 1.5 }]} />
);

/** The page's "For parents" sample: Weekly progress, 5 practice sets, 48 min, 3 skills. */
const Weekly: React.FC<VP> = () => (
  <Mock w={820} tag="Sample">
    <MockTitle>Weekly progress</MockTitle>
    <Row at={18} dot={T.g500} title="5 practice sets" sub="Number theory, fractions, geometry" />
    <Row at={28} dot={T.lilac} title="48 min learning time" sub="Across 4 days this week" />
    <Row at={38} dot="#f59e0b" title="3 skills moved up" />
    <div style={{ fontFamily: NUNITO, fontWeight: 700, fontSize: 22, color: T.sub, marginTop: 14 }}>Through linked family accounts</div>
  </Mock>
);

export const Video = makeFilm({
  hook: { full: () => <Hero img={P('learn.webp')} icon={P('tab_learn.webp')} name="Vantee Learn" pill="Study coach" head={HEAD} /> },
  goals: { head: two('What would you like', 'to work on?'), size: 66, sub: 'Choose a learning goal and start with the support you need.', view: Goals },
  discover: { kicker: '01 · DISCOVER', head: two('Know what', 'to learn.'), sub: 'A short check shows their current skills and builds a personalized learning path.', view: Discover },
  practice: { kicker: '02 · PRACTICE', head: two('Practice with', 'guidance.'), sub: 'Work on the skills they need most, with step-by-step help when they’re stuck.', view: Practice },
  improve: { kicker: '03 · IMPROVE', head: two('Improve', 'as you go.'), sub: 'See the progress as the learning path adapts to their needs.', view: Improve },
  parents: { kicker: 'FOR PARENTS', head: two('Stay informed,', 'every week.'), sub: 'A weekly summary of your child’s learning and progress.', view: Weekly },
  end: { full: () => <ProductEnd icon={P('tab_learn.webp')} name="Vantee Learn" head={HEAD} cta="Get started free" line="Web · iPhone · iPad · Mac · Android" /> },
});

// App Store previews (`APP`, Root.tsx; tools/app_preview.sh): ~25 s, music + on-screen text, app screens only: no page
// pictures, no "Sample" card, no price, no other platforms (App Store rules). iPhone: the same screens captured at
// 430x932 @3x (img/phone/, learn-intro*.mjs with PHONE=1).
const PW = 640;
const ph = (f: string, cam: { at: number; x: number; y: number; z: number }[], hl?: { rect: [number, number, number, number]; at: number }[], start = 0) =>
  <IPad w={PW} cw={1290} ch={2796} img={P(`phone/${f}`)} cam={cam} hl={hl} start={start} />;
// Opening = the poster: fully drawn at frame 0 (at0 + start -30), so the preview's first frame is a finished picture.
const Open = byDevice(() => <IPad w={W} img={P('explain-a.png')} start={-30} cam={[{ at: 0, x: 1180, y: 780, z: 1.02 }]} />, () => ph('explain-a.png', [], undefined, -30));
const DiscoverPhone: React.FC<VP> = ({ s }) => (
  <Swap items={[
    { at: 0, node: ph('skill-check.png', []) },
    { at: atL(s, 0, 0.5), node: ph('topics.png', []) },
  ]} />
);
const PracticePhone: React.FC<VP> = ({ s }) => (
  <Swap items={[
    { at: 0, node: ph('explain-a.png', []) },
    { at: atL(s, 0, 0.55), node: ph('explain-b.png', []) },
  ]} />
);
const ImprovePhone: React.FC<VP> = () => ph('progress.png', []);
const NAME = { icon: P('tab_learn.webp'), name: 'Vantee Learn', head: HEAD };

export const APP = {
  sizes: ['ipad', 'iphone'] as const,
  timeline: appTimeline([['open', 2.5], ['discover', 6], ['practice', 6.5], ['improve', 5.5], ['end', 4]]),
  Video: makeFilm({
    open: { kicker: 'VANTEE LEARN', head: HEAD, at0: true, view: Open },
    discover: { kicker: '01 · DISCOVER', head: two('Know what', 'to learn.'), sub: 'A short check shows their current skills and builds a personalized learning path.', view: byDevice(Discover, DiscoverPhone) },
    practice: { kicker: '02 · PRACTICE', head: two('Practice with', 'guidance.'), sub: 'Step-by-step help when they’re stuck.', view: byDevice(Practice, PracticePhone) },
    improve: { kicker: '03 · IMPROVE', head: two('Improve', 'as you go.'), sub: 'The learning path adapts as they improve.', view: byDevice(Improve, ImprovePhone) },
    end: { full: () => <ProductEnd {...NAME} line="On iPhone and iPad" /> },
  }),
};
