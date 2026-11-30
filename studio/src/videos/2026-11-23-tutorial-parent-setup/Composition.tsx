// Parent tutorial "Set Up Screen Time Controls in Vantee" (1920x1080 + 1080x1920 portrait, ~105 s, burned captions).
// Spec: "Vantee Screen Time Coach — Parent & Child Tutorial Video Specification", Video 1. As built + open items:
// videos/2026-11-23-tutorial-parent-setup/asset-audit.md.
// Every Vantee screen is a real 2x capture of the fictional `tutorial` demo family (Sarah, Leo) walking the real setup
// wizard on local dev with the iOS app's User-Agent (tools/screen_demo/shots/tutorial.exs + tutorial-parent.mjs; rings and
// taps use the element boxes it writes). Apple's screens and the app's native sign-in are DeviceClip slots: record them
// on an iPad, save as public/<SLUG>/clips/<name>.mp4 and add the name to CLIPS.
import React from 'react';
import { staticFile } from 'remotion';
import { EndCard, Swap, makeFilm, type Seg } from '../2026-11-18-brand-film-90s/film';
import { IPad } from '../2026-11-23-screen-five-more-minutes/short/Short';
import { DeviceClip, W } from './tutorial';

export const SLUG = '2026-11-23-tutorial-parent-setup';
const CLIPS: string[] = []; // nothing left to record: sign-in, authorization, picker and the shield are device screenshots (dev())
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];
const clip = (name: string, what: string) => <DeviceClip slug={SLUG} name={name} have={CLIPS} what={what} />;
const pad = (f: string, ph: number, cam: { at: number; x: number; y: number; z: number }[], hl: { rect: [number, number, number, number]; at: number; pill?: boolean; tap?: boolean }[] = []) =>
  <IPad w={W} img={src(f)} ph={ph} cam={cam} hl={hl} />;
/** Real iPad screenshots (public/<SLUG>/device/img1-5.png, 2360x1640 like the captures): 1 the app's sign-in, 2 Apple's app
 * picker (Games + Entertainment), 3 Apple's "Would Like to Access Screen Time", 4 "Allow Access to Screen Time", 5 the passcode pad, 6 the shield on a managed app ("App time is up"). */
const dev = (n: number, cam: { at: number; x: number; y: number; z: number }[], hl: { rect: [number, number, number, number]; at: number; pill?: boolean; tap?: boolean }[] = []) =>
  <IPad w={W} img={staticFile(`${SLUG}/device/img${n}.png`)} cam={cam} hl={hl} />;
const MENU_ROW = (y: number): [number, number, number, number] => [240, y, 945, 126];

const Film = makeFilm({
  intro: { kicker: 'PARENT SETUP', head: two("Let's set up", 'Screen Time.'), view: () => pad('k-home', 1640, []) },
  // Leo's profile menu on his own iPad -> "Switch to parent" -> the app's sign-in (native: device clip) -> Sarah's Home
  signin: { kicker: 'STEP 1 OF 5', head: two('Sign in as', 'a parent.'), sub: 'Tap Switch to parent', view: () => (
    <Swap items={[
      { at: 0, node: pad('k-menu', 1640, [{ at: 10, x: 720, y: 1000, z: 1.5 }], [{ rect: MENU_ROW(1336), at: 60, tap: true }]) },
      { at: 110, node: dev(1, [{ at: 0, x: 1180, y: 1100, z: 1.5 }], [{ rect: [781, 1190, 798, 95], at: 15 }, { rect: [781, 1333, 798, 98], at: 45 }, { rect: [781, 1544, 798, 93], at: 95, tap: true }]) },
      { at: 240, node: pad('p-home', 1640, []) },
    ]} />
  ) },
  open: { kicker: 'STEP 2 OF 5', head: two('Open Manage', 'Screen Time.'), sub: 'Tap Manage screen time', view: () => (
    <Swap items={[
      { at: 0, node: pad('p-home', 1640, [{ at: 20, x: 1600, y: 300, z: 1.9 }], [{ rect: [1340, 22, 400, 90], at: 60, pill: true }, { rect: [1340, 22, 400, 90], at: 170, pill: true, tap: true }]) },
      { at: 225, node: pad('limits', 1800, [{ at: 0, x: 1180, y: 800, z: 1 }]) },
    ]} />
  ) },
  rules: { kicker: 'STEP 3 OF 5', head: two('Set limits &', 'gem rewards.'), sub: 'Set the daily limit, then the gem rule', view: () => (
    <Swap items={[
      { at: 0, node: pad('limits', 1800, [{ at: 20, x: 1165, y: 1100, z: 1.45 }, { at: 205, x: 1500, y: 1500, z: 1.45 }], [{ rect: [425, 925, 1480, 260], at: 115 }, { rect: [425, 1185, 1480, 160], at: 145 }, { rect: [1527, 1576, 362, 96], at: 240, tap: true }]) },
      { at: 280, node: pad('gems', 2056, [{ at: 0, x: 1165, y: 1150, z: 1.45 }, { at: 200, x: 1500, y: 1700, z: 1.45 }], [{ rect: [441, 1040, 652, 96], at: 15 }, { rect: [1270, 1060, 500, 150], at: 40 }, { rect: [1527, 1832, 362, 96], at: 235, tap: true }]) },
    ]} />
  ) },
  // Device check ("Yes, I'm on their device") -> Vantee's permission guidance -> Apple's Screen Time prompt (device clip)
  auth: { kicker: 'STEP 4 OF 5', head: two('Allow Screen', 'Time access.'), sub: 'Continue → Allow with Passcode', view: () => (
    <Swap items={[
      { at: 0, node: pad('device', 1640, [{ at: 10, x: 1165, y: 950, z: 1.4 }], [{ rect: [589, 933, 1152, 192], at: 70, tap: true }]) },
      { at: 110, node: dev(3, [{ at: 40, x: 1000, y: 1200, z: 1.5 }], [{ rect: [891, 946, 279, 90], at: 100, pill: true, tap: true }]) },
      { at: 255, node: dev(4, [{ at: 0, x: 1180, y: 1100, z: 1.3 }], [{ rect: [821, 1275, 718, 105], at: 30, pill: true, tap: true }]) },
      { at: 330, node: dev(5, [{ at: 0, x: 1180, y: 900, z: 1.3 }], [{ rect: [940, 350, 480, 80], at: 20, pill: true }]) },
    ]} />
  ) },
  apps: { kicker: 'STEP 5 OF 5', head: two('Choose apps', 'to manage.'), sub: 'Select apps, then confirm', view: () => (
    <Swap items={[
      { at: 0, node: pad('apps', 2292, [{ at: 0, x: 1165, y: 1400, z: 1.35 }, { at: 90, x: 1500, y: 1900, z: 1.35 }], [{ rect: [1060, 1100, 830, 190], at: 15 }, { rect: [1060, 1340, 830, 190], at: 45 }, { rect: [1723, 2068, 306, 96], at: 115, tap: true }]) },
      { at: 150, node: dev(2, [{ at: 0, x: 1000, y: 600, z: 1.2 }, { at: 125, x: 1500, y: 450, z: 1.2 }], [{ rect: [158, 527, 2038, 121], at: 20, tap: true }, { rect: [158, 648, 2038, 121], at: 50, tap: true }, { rect: [2063, 100, 161, 96], at: 150, pill: true, tap: true }]) },
    ]} />
  ) },
  // Vantee's own passcode step (the wizard's last page); the passcode itself is Apple's, Vantee never sees it
  passcode: { kicker: 'RECOMMENDED', head: two('Protect Screen', 'Time settings.'), view: () => pad('passcode', 2292, [{ at: 0, x: 1165, y: 1400, z: 1.35 }, { at: 170, x: 1500, y: 1900, z: 1.35 }], [{ rect: [1060, 1215, 830, 240], at: 20 }, { rect: [1060, 1470, 830, 200], at: 110 }, { rect: [1495, 2068, 534, 96], at: 215, tap: true }]) },
  // "Screen time is set up." -> Manage screen time (limits, Entertainment app controls) -> a chosen app is locked (device clip)
  done: { head: two('Screen Time controls', 'are ready.'), size: 76, sub: 'A chosen app locks outside planned time', view: () => (
    <Swap items={[
      { at: 0, node: pad('done-home', 1640, [{ at: 0, x: 1800, y: 300, z: 1.8 }], [{ rect: [1590, 30, 620, 100], at: 12, pill: true }]) },
      { at: 60, node: pad('screen', 2020, [{ at: 0, x: 1840, y: 900, z: 1.3 }], [{ rect: [1440, 330, 820, 290], at: 15 }, { rect: [1440, 1270, 800, 200], at: 45 }]) },
      { at: 130, node: dev(6, [{ at: 0, x: 1180, y: 1050, z: 1.6 }], [{ rect: [470, 730, 1420, 150], at: 20 }, { rect: [855, 1470, 650, 100], at: 60, pill: true }]) },
    ]} />
  ) },
  // Sarah's profile menu -> "Switch to Leo's account" -> Leo's Home
  handoff: { head: two('Hand it back to', 'your child.'), size: 80, sub: "Tap Switch to Leo's account", view: () => (
    <Swap items={[
      { at: 0, node: pad('p-menu', 1640, [{ at: 0, x: 720, y: 1000, z: 1.5 }], [{ rect: MENU_ROW(1336), at: 25, tap: true }]) },
      { at: 80, node: pad('k-home-after', 1640, [{ at: 20, x: 1900, y: 200, z: 2.0 }], [{ rect: [2020, 25, 255, 80], at: 40, pill: true }]) },
    ]} />
  ) },
  endcard: { full: () => <EndCard lines={[['You Set the', { t: 'Limits.', accent: true }], ['Your child can earn gems and plan screen time within your rules.']]} /> },
}, false, '', undefined, undefined, true);
export const Video = Film;
export const Portrait = Film;
