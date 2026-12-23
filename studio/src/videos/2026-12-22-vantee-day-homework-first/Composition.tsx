// Vantee Day · Time Coach App Store preview, use case "Homework before fun screen" (~28.5 s, music + on-screen text, no voice).
// Story: the parent turns on Homework before screens once -> before must-dos, the kid's Relax menu has no Entertainment Apps ->
// homework done -> Entertainment Apps can be scheduled (45 min) -> the finished day with Game time.
// Every screen is a real capture of the Day host (day.localhost, local dev, 2026-12-21), fictional family Sarah + Leo, from the
// same capture run as 2026-12-20-vantee-day-appstore (tools/screen_demo/shots/day-appstore.{exs,mjs}; iPad 2360x1640, iPhone
// img/phone/ 1290x2796). Animated captures, not screen recordings. Never "unlock", "block" or "lock"; no price or trial.
// APP-only entry: `Video` is the same cut (public/<slug>/timeline.json = APP.timeline) so the site's Player preview works.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { Swap, atL, makeFilm } from '../2026-11-18-brand-film-90s/film';
import { IPad } from '../2026-11-23-screen-five-more-minutes/short/Short';
import { ProductEnd, appTimeline, byDevice, pic, two, type VP } from '../2026-12-11-vantee-learn-intro/products';

export const SLUG = '2026-12-22-vantee-day-homework-first';
const P = pic(SLUG);
const W = 900;
type Cam = { at: number; x: number; y: number; z: number };
type Hl = { rect: [number, number, number, number]; at: number; tap?: boolean };
const pad = (f: string, cam: Cam[] = [], hl?: Hl[], start = 0) => <IPad w={W} img={P(f)} cam={cam} hl={hl} start={start} />;
const PW = 640;
const ph = (f: string, hl?: Hl[], start = 0) => <IPad w={PW} cw={1290} ch={2796} img={P(`phone/${f}`)} hl={hl} start={start} />;
/** Swap through captures at fractions of the scene's length. */
const steps = (s: VP['s'], items: [number, React.ReactNode][]) => <Swap items={items.map(([f, node]) => ({ at: f ? atL(s, 0, f) : 0, node }))} />;

// 1 · Opening = the poster: today's plan with Homework marked "Do first", the coach pointing at Homework.
const Open = byDevice(
  () => pad('k-agenda.png', [{ at: 0, x: 1180, y: 820, z: 1 }, { at: 40, x: 1000, y: 760, z: 1.15 }], [{ rect: [170, 900, 900, 110], at: 46 }], -30),
  () => ph('k-agenda.png', [], -30));
// 2 · Parent, once: pick "Homework before screens" -> "Must-dos before fun: apps open after today's must-dos".
const Parent = byDevice(
  ({ s }) => steps(s, [
    [0, pad('p-picked.png', [{ at: 0, x: 1180, y: 620, z: 1.3 }], [{ rect: [830, 460, 1225, 135], at: 18, tap: true }])],
    [0.5, pad('p-screen.png', [{ at: 0, x: 1840, y: 1050, z: 1.5 }], [{ rect: [1450, 1356, 778, 94], at: 14 }])],
  ]),
  ({ s }) => steps(s, [
    [0, ph('p-picked.png', [{ rect: [111, 663, 1068, 258], at: 18, tap: true }])],
    [0.5, ph('p-setup-3.png', [{ rect: [96, 1056, 1098, 168], at: 14 }])],
  ]));
// 3 · Before the must-dos: the kid's play menu offers Other activity / Vantee YouTube, no Entertainment Apps.
const Before = byDevice(
  () => pad('k-play-before.png', [{ at: 0, x: 1850, y: 700, z: 1.55 }], [{ rect: [1410, 575, 875, 160], at: 24 }]),
  () => ph('k-play-before.png', [{ rect: [48, 870, 1194, 411], at: 24 }]));
// 4 · The coach card points at Homework ("1 done, 4 to go") -> "Homework is done! +1 gem".
const Homework = byDevice(
  ({ s }) => steps(s, [
    [0, pad('k-progress.png', [{ at: 0, x: 1900, y: 600, z: 1.5 }], [{ rect: [1705, 555, 560, 100], at: 22, tap: true }])],
    [0.42, pad('k-done-homework.png', [{ at: 0, x: 1760, y: 820, z: 1.35 }])],
  ]),
  ({ s }) => steps(s, [[0, ph('k-progress.png')], [0.42, ph('k-done-homework.png')]]));
// 5 · Must-dos done: Entertainment Apps is on the menu; 45 min of fun time scheduled.
const After = byDevice(
  () => pad('k-play-form.png', [{ at: 0, x: 1900, y: 900, z: 1.55 }], [{ rect: [1403, 748, 417, 182], at: 16, tap: true }, { rect: [1395, 1120, 480, 60], at: 60 }]),
  () => ph('k-play-form.png', [{ rect: [48, 1311, 1194, 189], at: 16, tap: true }]));
// 6 · The finished day: every task struck through, then Game time (Relax, 45 min).
const Close = byDevice(
  () => pad('k-final.png', [{ at: 0, x: 820, y: 900, z: 1.44 }], [{ rect: [140, 1160, 600, 90], at: 16 }]),
  () => ph('k-final.png'));

const NAME = { icon: P('tab_day.webp'), name: 'Vantee Day' };
const End: React.FC<VP> = () => {
  const { width, height } = useVideoConfig();
  const head = height > width ? ['Homework first.', '\n', { t: 'Fun screen after.', accent: true }] : two('Homework first.', 'Fun screen after.');
  return <ProductEnd {...NAME} head={head} line="On iPhone and iPad" />;
};

export const APP = {
  sizes: ['ipad', 'iphone'] as const,
  timeline: appTimeline([['open', 3.5], ['parent', 5], ['before', 4], ['homework', 4.5], ['after', 5], ['close', 3], ['end', 3.5]]),
  Video: makeFilm({
    open: { kicker: 'VANTEE DAY · TIME COACH', head: two('Homework first.', 'Fun screen after.'), at0: true, view: Open },
    parent: { kicker: 'PARENTS SET IT ONCE', head: two('Homework', 'before screens.'), sub: 'Turn on "Must-dos before fun".', view: Parent },
    before: { kicker: 'BEFORE HOMEWORK', head: two('Games wait', 'their turn.'), sub: 'Entertainment Apps aren\'t on the menu yet.', view: Before },
    homework: { kicker: 'TIME COACH', head: two('Vantee keeps', 'homework on track.'), sub: 'One activity at a time. Done = +1 gem.', view: Homework },
    after: { kicker: 'MUST-DOS DONE', head: two('Now it\'s', 'fun time.'), sub: 'Plan 45 minutes of games and apps.', view: After },
    close: { kicker: 'NO NAGGING', head: two('The plan says', 'what\'s next.'), view: Close },
    end: { full: End },
  }),
};

export const Video = APP.Video;
