// "Screen Time, Planned" short #2 "I Just Wanted One Video" (1080x1920, ~27 s): one drawing video at 4:00, still going at
// 5:00 -> what Vantee is (the kid's "One drawing lesson" on Vantee YouTube) -> the parent's approved YouTube content ->
// paste a link, Add, it's on the list -> the kid's video list holds only the approved playlist's videos -> "1 new video to
// review" + "Only approved videos can be watched. New videos found later wait for your review." -> end card.
// Every screen is a real 2x iPad-size capture of the fictional demo family "onevideo" (Sarah, Leo) on local dev, with two
// real public Art for Kids Hub playlists (tools/screen_demo/shots/i-just-wanted-one-video.{exs,mjs}). The thumbnails carry
// a red play badge (YouTube-logo-like), so every camera frame keeps the thumbnails' left edge out of view.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag, type Cam } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-i-just-wanted-one-video';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** The hook: "just one drawing video" at 4:00, the clock runs to 5:00, "That was an hour ago." */
const T0 = 16 * 60, CLOCK_FROM = 30, CLOCK_LEN = 60;
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  const mins = T0 + Math.round(60 * ramp(fr, CLOCK_FROM, CLOCK_LEN, EASE.smooth));
  const clock = `${Math.floor(mins / 60) - 12}:${String(mins % 60).padStart(2, '0')}`;
  const late = ramp(fr, CLOCK_FROM + CLOCK_LEN - 6, 10, EASE.smooth);
  const SAY = [
    { t: 'Just one drawing video!', kid: true, at: 0 },
    { t: 'That was an hour ago.', kid: false, at: CLOCK_FROM + CLOCK_LEN + 4 },
  ];
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 30 }}>
      {SAY.map((b, i) => <Sfx key={i} at={b.at} src={SFX.click} volume={0.35} />)}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={`t${i}`} at={CLOCK_FROM + i * 10} src={SFX.click} volume={0.18} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 52, color: late > 0.5 ? '#c62828' : T.g800, background: '#fff', borderRadius: 999, padding: '8px 34px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10, transform: `scale(${1 + 0.1 * Math.sin(late * Math.PI)})` }}>
        🕓 {clock} PM
      </div>
      {SAY.map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: 780, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: b.kid ? 'left bottom' : 'right bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: b.kid ? 8 : 38, borderBottomRightRadius: b.kid ? 38 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? 'Kid' : 'Parent'}</div>
          </div>
        );
      })}
    </div>
  );
};

// Camera frames (capture px; a frame shows 2360/z x 1640/z). Each keeps the thumbnails' red play badges and the page's
// purple play-shaped header icon out of view.
const CARD: Cam = { at: 0, x: 1660, y: 1060, z: 2.5 };   // "Add a video or playlist"
const URL: Cam = { at: 0, x: 850, y: 1176, z: 2.5 };     // "Paste a YouTube link" + the pasted URL
const ADD: Cam = { at: 0, x: 1660, y: 1176, z: 2.5 };    // the field's end + Add
const ROWS: Cam = { at: 0, x: 1085, y: 738, z: 2.4 };    // the three approved rows' titles, thumbnails cut at the left
const FOOT_M: Cam = { at: 0, x: 1085, y: 1342, z: 2.75 }; // straight down first (thumbnails stay cut off on the left)
const FOOT_L: Cam = { at: 0, x: 775, y: 1342, z: 2.75 }; // the footer line (below the last thumbnail), panned left to right
const FOOT_R: Cam = { at: 0, x: 981, y: 1342, z: 2.75 };
const at = (c: Cam, f: number): Cam => ({ ...c, at: f });

export const Short = makeFilm({
  hook: { size: 100, head: two('Just one', 'video?'), view: Bubbles },
  // What Vantee is: the kid's own plan, "One drawing lesson" on Vantee YouTube
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-start-filled')} cam={[{ at: 16, x: 1660, y: 470, z: 1.9 }]}
      hl={[{ rect: [1215, 278, 927, 104], at: 34 }, { rect: [1215, 566, 925, 103], at: 72 }]} />
  ) },
  // Parent: the approved YouTube content page, "Add a video or playlist"
  approve: { size: 88, head: two('You pick', 'the playlists.'), view: () => (
    <IPad img={src('parent-link-pasted')} cam={[at(CARD, -18)]} hl={[{ rect: [1263, 886, 861, 165], at: 18 }]} />
  ) },
  // The pasted link + Add, then the list with the new video on it
  add: { size: 88, head: two('Paste a link.', 'Tap Add.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 44;
    return fr < swap
      ? <IPad img={src('parent-link-pasted')} cam={[at(URL, -18), at(ADD, 14)]} hl={[{ rect: [366, 1170, 1576, 92], at: 2 }, { rect: [1966, 1176, 158, 80], at: 28, pill: true }]} />
      : <><Sfx at={swap} src={SFX.whoosh} volume={0.4} />
          <IPad img={src('parent-list')} start={swap - 6} cam={[at(ROWS, swap - 30)]} hl={[{ rect: [609, 925, 385, 80], at: swap + 8 }]} /></>;
  } },
  // Kid: the video list holds only the approved playlist's videos (each one "How To Draw Animals")
  kid: { size: 88, head: two('Only what', 'you approved.'), view: () => (
    <IPad img={src('kid-library')} cam={[{ at: -18, x: 2013, y: 600, z: 3.4 }, { at: 52, x: 2013, y: 1010, z: 3.4 }]}
      hl={[{ rect: [1851, 483, 222, 28], at: 14 }, { rect: [1851, 709, 222, 28], at: 26 }, { rect: [1851, 935, 222, 28], at: 64 }, { rect: [1851, 1161, 222, 28], at: 74 }]} />
  ) },
  // Payoff: "1 new video to review", then the page's own rule line
  review: { size: 88, head: two('New videos', 'wait for you.'), view: () => (
    <IPad img={src('parent-list')} cam={[at(ROWS, -18), at(FOOT_M, 24), at(FOOT_L, 44), at(FOOT_R, 66)]}
      hl={[{ rect: [610, 597, 269, 42], at: 8, pill: true }, { rect: [366, 1072, 1044, 38], at: 50 }]} />
  ) },
  end: { full: () => <EndCard question={two('How long is "one video"', 'at your house?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): the hook, the answer, the kid's real video list (approved playlist only), App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 124, lineHeight: 1.02, color: T.g800 }}>
      “I just wanted<br />one video.”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 610, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: T.g500 }}>
      Only the videos<br />you approved.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 860, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-library')} start={-100} cam={[{ at: -100, x: 2013, y: 790, z: 3.4 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
