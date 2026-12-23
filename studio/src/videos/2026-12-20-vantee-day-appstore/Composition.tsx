// Vantee Day · Time Coach App Store preview (~29.5 s, music + on-screen text, no voice). Storyboard: Plan -> Get guidance ->
// Follow through -> Enjoy free time. Every screen is a real capture of the Day host (day.localhost, local dev, 2026-12-21),
// fictional family Sarah + Leo: tools/screen_demo/shots/day-appstore.{exs,mjs} (iPad 2360x1640; iPhone img/phone/ 1290x2796).
// Animated captures, not screen recordings. Never "unlock", no price or trial.
// APP-only entry: `Video` is the same cut (public/<slug>/timeline.json = APP.timeline) so the site's Player preview works.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { Swap, atL, makeFilm } from '../2026-11-18-brand-film-90s/film';
import { IPad } from '../2026-11-23-screen-five-more-minutes/short/Short';
import { ProductEnd, appTimeline, byDevice, pic, two, type VP } from '../2026-12-11-vantee-learn-intro/products';

export const SLUG = '2026-12-20-vantee-day-appstore';
const P = pic(SLUG);
const W = 900;
type Cam = { at: number; x: number; y: number; z: number };
type Hl = { rect: [number, number, number, number]; at: number; tap?: boolean };
const pad = (f: string, cam: Cam[] = [], hl?: Hl[], start = 0) => <IPad w={W} img={P(f)} cam={cam} hl={hl} start={start} />;
const PW = 640;
const ph = (f: string, start = 0) => <IPad w={PW} cw={1290} ch={2796} img={P(`phone/${f}`)} start={start} />;
/** Swap through captures at fractions of the scene's length. */
const steps = (s: VP['s'], items: [number, React.ReactNode][]) => <Swap items={items.map(([f, node]) => ({ at: f ? atL(s, 0, f) : 0, node }))} />;

// 1 · Opening = the poster: today's plan, fully drawn at frame 0, the Time Coach card highlighted.
const Open = byDevice(
  () => pad('k-agenda.png', [{ at: 0, x: 1180, y: 820, z: 1 }, { at: 40, x: 1300, y: 760, z: 1.1 }], [{ rect: [1670, 396, 608, 315], at: 46 }], -30),
  () => ph('k-agenda.png', -30));
// 2 · Plan with Vantee -> the suggested plan -> "Everything fits".
const Plan = byDevice(
  ({ s }) => steps(s, [
    [0, pad('k-choose.png', [{ at: 0, x: 1180, y: 820, z: 1.25 }], [{ rect: [510, 612, 645, 570], at: 22, tap: true }])],
    [0.42, pad('k-confirm.png', [{ at: 0, x: 1250, y: 760, z: 1.2 }], [{ rect: [915, 405, 1065, 80], at: 20 }])],
  ]),
  ({ s }) => steps(s, [[0, ph('k-choose.png')], [0.42, ph('k-confirm.png')]]));
// 3 · Focus timer with steps ticked -> "+1 gem" -> progress (Read for 20 minutes done).
const Follow = byDevice(
  ({ s }) => steps(s, [
    [0, pad('k-focus-checked.png', [], [{ rect: [2088, 1524, 200, 87], at: 30, tap: true }])],
    [0.4, pad('k-done.png', [{ at: 0, x: 1180, y: 900, z: 1.3 }])],
    [0.72, pad('k-progress.png', [{ at: 0, x: 800, y: 700, z: 1.4 }], [{ rect: [140, 650, 700, 110], at: 10 }])],
  ]),
  ({ s }) => steps(s, [[0, ph('k-focus-checked.png')], [0.4, ph('k-done.png')], [0.72, ph('k-progress.png')]]));
// 4 · Routines: reading, practice, homework, soccer, feeding the dog, on their days.
const Routines = byDevice(
  () => pad('p-routines.png', [{ at: 0, x: 1180, y: 720, z: 1.25 }, { at: 50, x: 1180, y: 760, z: 1.35 }]),
  () => ph('p-routines.png'));
// 5 · Parent's rules (limit, must-dos before fun) -> Homework done -> 45 min of Entertainment Apps scheduled.
const Screen = byDevice(
  ({ s }) => steps(s, [
    [0, pad('p-screen.png', [{ at: 0, x: 1840, y: 1050, z: 1.5 }], [{ rect: [1450, 1356, 778, 94], at: 20 }])],
    [0.34, pad('k-done-homework.png', [{ at: 0, x: 1180, y: 820, z: 1.3 }])],
    [0.62, pad('k-play-form.png', [{ at: 0, x: 1900, y: 900, z: 1.55 }], [{ rect: [1403, 748, 417, 182], at: 12, tap: true }, { rect: [1395, 1120, 480, 60], at: 40 }])],
  ]),
  ({ s }) => steps(s, [[0, ph('p-setup-3.png')], [0.34, ph('k-done-homework.png')], [0.62, ph('k-play-form.png')]]));
// 6 · The finished day: everything done, Game time (Relax 45 min) and free time.
const Close = byDevice(
  () => pad('k-final.png', [{ at: 0, x: 820, y: 820, z: 1.44 }], [{ rect: [95, 385, 1190, 80], at: 16 }, { rect: [140, 1160, 600, 90], at: 34 }]),
  () => ph('k-final.png'));

const NAME = { icon: P('tab_day.webp'), name: 'Vantee Day' };
// Portrait (iPhone) breaks the first line in two so "done." doesn't wrap alone.
const End: React.FC<VP> = () => {
  const { width, height } = useVideoConfig();
  const head = height > width ? ['Plan smarter.', '\n', 'Get things done.', '\n', { t: 'Enjoy your free time.', accent: true }] : two('Plan smarter. Get things done.', 'Enjoy your free time.');
  return <ProductEnd {...NAME} head={head} line="On iPhone and iPad" />;
};

export const APP = {
  sizes: ['ipad', 'iphone'] as const,
  timeline: appTimeline([['open', 3.5], ['plan', 5.5], ['follow', 5], ['routines', 3.5], ['screen', 6], ['close', 2.5], ['end', 3.5]]),
  Video: makeFilm({
    open: { kicker: 'VANTEE DAY · TIME COACH', head: two('Your personal', 'Time Coach.'), at0: true, view: Open },
    plan: { kicker: 'PLAN WITH VANTEE', head: two('Build a better', 'daily plan.'), sub: 'Vantee suggests the order. You review and confirm.', view: Plan },
    follow: { kicker: 'FOLLOW THROUGH', head: two('Know what', 'to do next.'), sub: 'One activity at a time, then check it off.', view: Follow },
    routines: { kicker: 'ROUTINES', head: two('Build routines', 'that stick.'), sub: 'Reading, practice, exercise and daily jobs.', view: Routines },
    screen: { kicker: 'SCREEN TIME', head: two('Tasks first.', 'Screen time later.'), sub: 'Optional screen time controls for families.', view: Screen },
    close: { kicker: 'FREE TIME', head: two('Make time for', 'what matters.'), view: Close },
    end: { full: End },
  }),
};

export const Video = APP.Video;
