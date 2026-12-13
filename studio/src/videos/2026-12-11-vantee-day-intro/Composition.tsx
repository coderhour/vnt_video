// Vantee Day page video (vnt /vantee-day, #day-play; 1920x1080, ~40 s). Follows the page: hero "Tasks first. Screen time
// later." -> Set the boundaries / Plan and get things done / Enjoy screen time -> "Less nagging. More independence." ->
// App Store, 14-day free trial, iPhone and iPad. Every app screen is a real capture of the Day host (day.localhost, local
// dev, 2026-12-11), fictional family Sarah + Leo: tools/screen_demo/shots/day-intro.{exs,mjs}. Never "unlock" (page rule).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Swap, Words, atL, makeFilm } from '../2026-11-18-brand-film-90s/film';
import { IPad } from '../2026-11-23-screen-five-more-minutes/short/Short';
import { Cards, Hero, ProductEnd, appTimeline, byDevice, pic, two, type VP } from '../2026-12-11-vantee-learn-intro/products';

export const SLUG = '2026-12-11-vantee-day-intro';
const P = pic(SLUG);
const W = 900;
const HEAD = two('Tasks first.', 'Screen time later.');

/** Parent: "What should Vantee solve first?" -> Homework before screens (must-dos before fun) -> daily limit + warning. */
const Boundaries: React.FC<VP> = ({ s }) => {
  const t1 = atL(s, 0, 0.4), t2 = atL(s, 0, 0.72);
  return (
    <Swap items={[
      { at: 0, node: <IPad w={W} img={P('p-picked.png')} cam={[{ at: 0, x: 1440, y: 820, z: 1.45 }]} hl={[{ rect: [834, 613, 1215, 129], at: 24 }]} /> },
      { at: t1, node: <IPad w={W} img={P('p-setup-3.png')} cam={[{ at: 0, x: 1165, y: 560, z: 1.7 }]} hl={[{ rect: [526, 711, 1279, 102], at: 20 }]} /> },
      { at: t2, node: <IPad w={W} img={P('p-setup-6.png')} cam={[{ at: 0, x: 1165, y: 480, z: 1.7 }]} /> },
    ]} />
  );
};

/** Kid: picks today's activities with Vantee, then the saved agenda with Homework marked "Do first". */
const Plan: React.FC<VP> = ({ s }) => {
  const t = atL(s, 0, 0.45);
  return (
    <Swap items={[
      { at: 0, node: <IPad w={W} img={P('k-pick.png')} cam={[{ at: 0, x: 1167, y: 820, z: 1.3 }]} /> },
      { at: t, node: <IPad w={W} img={P('k-agenda.png')} cam={[{ at: 0, x: 761, y: 650, z: 1.55 }]} hl={[{ rect: [309, 733, 1253, 111], at: 30 }]} /> },
    ]} />
  );
};

/** Kid: "Homework comes first, then your apps", the 5-minute warning, then My screen time (45 min a day). */
const Enjoy: React.FC<VP> = ({ s }) => {
  const t = atL(s, 0, 0.55);
  return (
    <IPad w={W} img={P('k-agenda.png')} cam={[{ at: 0, x: 1965, y: 640, z: 2.7 }, { at: t, x: 1965, y: 1250, z: 2.7 }]}
      hl={[{ rect: [1690, 768, 570, 48], at: 24 }]} />
  );
};

const Close: React.FC<VP> = () => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 56 }}>
    <Words segs={two('Less nagging.', 'More independence.')} start={4} size={96} align="center" maxWidth={1500} />
    <Cards w={400} ratio={504 / 760 / 0.72} at={16} items={[
      { img: P('card_homework.webp'), title: 'Homework before games' },
      { img: P('card_screens.webp'), title: 'Put screens away on time' },
      { img: P('card_afternoon.webp'), title: 'Plan the afternoon' },
    ]} />
  </AbsoluteFill>
);

export const Video = makeFilm({
  hook: { full: () => <Hero img={P('day.webp')} icon={P('tab_day.webp')} name="Vantee Day" pill="Time coach" head={HEAD} /> },
  boundaries: { kicker: '1 · SET THE BOUNDARIES', head: two('You set', 'the boundaries.'), sub: 'Choose daily responsibilities, entertainment apps and screen time limits.', view: Boundaries },
  plan: { kicker: '2 · PLAN AND GET THINGS DONE', head: two('They plan', 'their day.'), sub: 'Your child organizes their time and completes the agreed daily tasks.', view: Plan },
  enjoy: { kicker: '3 · ENJOY SCREEN TIME', head: two('Then,', 'screen time.'), sub: 'Entertainment time opens after agreed tasks are done, within your rules.', view: Enjoy },
  close: { full: Close },
  end: { full: () => <ProductEnd icon={P('tab_day.webp')} name="Vantee Day" head={HEAD} cta="14-day free trial" line="Available on iPhone and iPad" /> },
});

// App Store previews (`APP`, Root.tsx; tools/app_preview.sh): ~26 s, music + on-screen text, app screens only (no page
// pictures, no price). iPhone: the same screens captured at 430x932 @3x (img/phone/, day-intro.mjs with PHONE=1).
const PW = 640;
const ph = (f: string, cam: { at: number; x: number; y: number; z: number }[], hl?: { rect: [number, number, number, number]; at: number }[], start = 0) =>
  <IPad w={PW} cw={1290} ch={2796} img={P(`phone/${f}`)} cam={cam} hl={hl} start={start} />;
// Opening = the poster: fully drawn at frame 0 (at0 + start -30), so the preview's first frame is a finished picture.
const Open = byDevice(() => <IPad w={W} img={P('k-agenda.png')} start={-30} cam={[{ at: 0, x: 1100, y: 700, z: 1.3 }]} />, () => ph('k-agenda.png', [], undefined, -30));
const BoundariesPhone: React.FC<VP> = ({ s }) => (
  <Swap items={[
    { at: 0, node: ph('p-picked.png', []) },
    { at: atL(s, 0, 0.4), node: ph('p-setup-3.png', []) },
    { at: atL(s, 0, 0.72), node: ph('p-setup-6.png', []) },
  ]} />
);
const PlanPhone: React.FC<VP> = ({ s }) => (
  <Swap items={[
    { at: 0, node: ph('k-pick.png', []) },
    { at: atL(s, 0, 0.45), node: ph('k-agenda.png', []) },
  ]} />
);
const EnjoyPhone: React.FC<VP> = () => ph('k-agenda.png', []);
const NAME = { icon: P('tab_day.webp'), name: 'Vantee Day', head: HEAD };

export const APP = {
  sizes: ['ipad', 'iphone'] as const,
  timeline: appTimeline([['open', 2.5], ['boundaries', 7], ['plan', 6.5], ['enjoy', 6], ['end', 4]]),
  Video: makeFilm({
    open: { kicker: 'VANTEE DAY', head: HEAD, at0: true, view: Open },
    boundaries: { kicker: '1 · SET THE BOUNDARIES', head: two('You set', 'the boundaries.'), sub: 'Choose daily responsibilities, entertainment apps and screen time limits.', view: byDevice(Boundaries, BoundariesPhone) },
    plan: { kicker: '2 · PLAN AND GET THINGS DONE', head: two('They plan', 'their day.'), sub: 'Your child organizes their time and completes the agreed daily tasks.', view: byDevice(Plan, PlanPhone) },
    enjoy: { kicker: '3 · ENJOY SCREEN TIME', head: two('Then,', 'screen time.'), sub: 'Entertainment time opens after agreed tasks are done, within your rules.', view: byDevice(Enjoy, EnjoyPhone) },
    end: { full: () => <ProductEnd {...NAME} head={two('Less nagging.', 'More independence.')} line="On iPhone and iPad" /> },
  }),
};
