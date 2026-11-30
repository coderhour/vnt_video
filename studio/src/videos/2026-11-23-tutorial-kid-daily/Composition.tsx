// Child tutorial "Earn Gems & Plan Your Screen Time" (1920x1080 + 1080x1920 portrait, ~57 s, burned captions).
// Spec: "Vantee Screen Time Coach — Parent & Child Tutorial Video Specification", Video 2. As built + open items:
// videos/2026-11-23-tutorial-kid-daily/asset-audit.md.
// Real 2x captures of Leo (fictional `product` demo family): the product video's run (check-in +1 gem 24 -> 25, plan
// Entertainment Apps 4:00 PM / 30 min = 6 gems) and, after 4:00 PM, Today's plan with the window started (25 -> 19)
// (tools/screen_demo/shots/tutorial-kid.mjs). The shield after the window is a real iPad screenshot (public/<SLUG>/device/img6.png); no footage of the app itself running.
import React from 'react';
import { staticFile } from 'remotion';
import { EndCard, Swap, makeFilm, type Seg } from '../2026-11-18-brand-film-90s/film';
import { IPad } from '../2026-11-23-screen-five-more-minutes/short/Short';
import { Sfx } from '../../lib/Short';
import { DeviceClip, W } from '../2026-11-23-tutorial-parent-setup/tutorial';

export const SLUG = '2026-11-23-tutorial-kid-daily';
const CLIPS: string[] = []; // nothing left to record (the shield is a device screenshot)
const PROD = '2026-11-23-vantee-product-intro';
const src = (f: string) => staticFile(f === 'kid-myday' ? `${SLUG}/img/${f}.png` : `${PROD}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];
const clip = (name: string, what: string) => <DeviceClip slug={SLUG} name={name} have={CLIPS} what={what} />;
type R = [number, number, number, number];
const pad = (f: string, cam: { at: number; x: number; y: number; z: number }[], hl: { rect: R; at: number; pill?: boolean; tap?: boolean }[] = []) =>
  <IPad w={W} img={src(f)} cam={cam} hl={hl} />;
const CHIP: R = [2024, 28, 248, 76], GEMS: R = [1480, 30, 200, 70];
const GEM = staticFile('brand/sfx/fs-817466.mp3'); // music box, CC0

const Film = makeFilm({
  open: { head: two('Want some', 'screen time?'), size: 96, view: () => pad('kid-card', [{ at: 30, x: 1800, y: 300, z: 1.6 }], [{ rect: GEMS, at: 50, pill: true }, { rect: CHIP, at: 75, pill: true }]) },
  challenge: { kicker: 'STEP 1', head: two('Complete a', 'challenge.'), size: 96, sub: 'Tap Check in when you’re done', view: () => (
    <Swap items={[
      { at: 0, node: pad('kid-card', [{ at: 10, x: 1245, y: 1200, z: 1.7 }], [{ rect: [763, 1090, 360, 60], at: 25 }, { rect: [1518, 1526, 206, 80], at: 75, tap: true }]) },
      { at: 110, node: pad('kid-checkin-form', [{ at: 0, x: 1165, y: 600, z: 1.5 }], [{ rect: [447, 392, 271, 100], at: 20, tap: true }, { rect: [447, 635, 266, 198], at: 60, tap: true }, { rect: [1619, 894, 266, 113], at: 120, tap: true }]) },
    ]} />
  ) },
  gems: { kicker: 'STEP 2', head: two('Earn', 'gems.'), size: 96, view: () => (
    <Swap items={[
      { at: 0, node: <><Sfx at={10} src={GEM} volume={0.22} />{pad('kid-done-1500', [{ at: 6, x: 1165, y: 560, z: 2.0 }], [{ rect: [1090, 505, 160, 75], at: 14, pill: true }])}</> },
      { at: 100, node: pad('kid-home-after', [{ at: 0, x: 1700, y: 300, z: 1.7 }], [{ rect: [1470, 25, 190, 80], at: 15, pill: true }]) },
    ]} />
  ) },
  // The top-right chip (aria "Plan my screen time") -> the planner intro -> 30 min = 6 gems, 45 min left to exchange today
  redeem: { kicker: 'STEP 3', head: two('Redeem for', 'screen time.'), size: 92, sub: 'Tap the screen time button at the top', view: () => (
    <Swap items={[
      { at: 0, node: pad('kid-home-after', [{ at: 0, x: 1800, y: 300, z: 1.7 }], [{ rect: CHIP, at: 40, pill: true, tap: true }]) },
      { at: 75, node: pad('kid-intro', [{ at: 0, x: 1180, y: 820, z: 1 }], [{ rect: [190, 1148, 1958, 96], at: 25, pill: true, tap: true }]) },
      { at: 130, node: pad('kid-plan-dialog', [{ at: 0, x: 1680, y: 1150, z: 1.7 }], [{ rect: [1212, 979, 929, 226], at: 12 }, { rect: [1212, 1217, 929, 140], at: 50 }]) },
    ]} />
  ) },
  plan: { kicker: 'STEP 4', head: two('Make your', 'plan.'), size: 96, sub: 'What · when · how long → Add to plan', view: () => (
    <Swap items={[
      { at: 0, node: pad('kid-plan-dialog', [{ at: 0, x: 1680, y: 760, z: 1.7 }, { at: 120, x: 1680, y: 1300, z: 1.7 }], [{ rect: [1212, 565, 929, 105], at: 15 }, { rect: [1212, 703, 929, 100], at: 50 }, { rect: [1212, 838, 929, 100], at: 85 }, { rect: [1898, 1428, 241, 86], at: 155, pill: true, tap: true }]) },
      { at: 195, node: pad('kid-plan-after', [{ at: 0, x: 900, y: 420, z: 1.9 }], [{ rect: [319, 540, 803, 85], at: 12 }]) },
    ]} />
  ) },
  // Today's plan at 4:00: the app window has started (gems 25 -> 19); the app itself and the shield are device clips
  enjoy: { kicker: 'STEP 5', head: two('Enjoy it.', 'Finish on time.'), size: 88, view: () => (
    <Swap items={[
      { at: 0, node: pad('kid-myday', [{ at: 0, x: 1300, y: 700, z: 1.35 }, { at: 50, x: 900, y: 1100, z: 1.9 }], [{ rect: [628, 1070, 700, 90], at: 12 }, { rect: [1780, 25, 160, 80], at: 40, pill: true }]) },
      // Real iPad screenshot: a managed app after the window, Apple's shield with Vantee's texts
      { at: 105, node: <IPad w={W} img={staticFile(`${SLUG}/device/img6.png`)} cam={[{ at: 0, x: 1180, y: 1050, z: 1.6 }]} hl={[{ rect: [470, 730, 1420, 150], at: 20 }, { rect: [855, 1470, 650, 100], at: 60, pill: true }]} /> },
    ]} />
  ) },
  loop: { head: two('Complete. Earn.', 'Plan. Enjoy.'), size: 88, sub: 'Challenge → Gems → Screen Time → My Plan', view: () => pad('kid-myday', [{ at: 0, x: 1300, y: 700, z: 1.35 }], [{ rect: [628, 905, 700, 50], at: 15 }, { rect: [628, 1070, 700, 90], at: 45 }, { rect: [1420, 950, 700, 160], at: 75 }]) },
  endcard: { full: () => <EndCard lines={[['Earn Gems.', { t: 'Enjoy Screen Time.', accent: true }], ["Follow your family's plan."]]} /> },
}, false, '', undefined, undefined, true);
export const Video = Film;
export const Portrait = Film;
