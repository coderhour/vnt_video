// "Screen Time, Planned" short #14 "Homework Isn't Fun Time" (1080x1920, ~32 s): an hour of iPad homework, "did that eat my
// fun time?" -> what Vantee is -> the parent's Allowed websites (khanacademy.org + ixl.com tagged "Homework & Learning",
// coolmathgames.com "Practice & Fun") -> Leo plans "Math homework" as a Learning Vantee Browser item, 1 hr -> the browser home
// of that sitting lists only the two learning sites -> the fun chip stays 0/45 min -> end card.
// Every screen is a real 2x capture of the fictional demo family (Sarah, Leo; seed key `homework`) on local dev, in the iOS
// app's user agent: tools/screen_demo/shots/homework-isnt-fun-time.{mjs,exs}. Shared pieces come from the pilot.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-homework-isnt-fun-time';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

// Capture px (2360x1640).
const CHIP: [number, number, number, number] = [2022, 30, 255, 75]; // Home header "0/45 min"
const KHAN_BADGE: [number, number, number, number] = [670, 1040, 312, 62]; // parent dialog "Homework & Learning"
const IXL_BADGE: [number, number, number, number] = [1680, 918, 312, 62];
const FUN_BADGE: [number, number, number, number] = [765, 918, 216, 62]; // "Practice & Fun"
const LEARNING: [number, number, number, number] = [1705, 413, 180, 74]; // planner purpose pill
const BROWSER: [number, number, number, number] = [1215, 567, 925, 103]; // Activity type: Vantee Browser
const DURATION: [number, number, number, number] = [1215, 840, 925, 101]; // Duration 1 hr
const ROW1: [number, number, number, number] = [560, 49, 1213, 154]; // browser home rows
const ROW2: [number, number, number, number] = [560, 225, 1213, 155];

/** The kid's two worried lines while the clock runs through an hour of homework. */
const LINES = [
  { t: 'I did an hour of homework on the iPad.', at: 0 },
  { t: 'Did that eat my fun time?', at: 66 },
];
const Hook: React.FC = () => {
  const fr = useCurrentFrame();
  const mins = Math.round(mix(0, 60, ramp(fr, 4, 56, EASE.smooth)));
  const clock = mins === 60 ? '5:00' : `4:${String(mins).padStart(2, '0')}`;
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {LINES.map((l, i) => <Sfx key={i} at={l.at} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 52, color: T.ink, background: '#fff', borderRadius: 999, padding: '10px 36px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10 }}>
        📚 {clock} PM
      </div>
      {LINES.map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: 'flex-start', maxWidth: 800, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: 'left bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 60, color: T.ink, background: '#fff', padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: 8, boxShadow: softShadow(14, { color: '#05472f' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6 }}>Kid</div>
          </div>
        );
      })}
    </div>
  );
};

/** The planned learning hour (Learning, 1 hr) next to the fun counter, which stays at 0/45 (the real chip follows). */
const FunStill: React.FC<{ from: number }> = ({ from }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, from, 44, EASE.smooth);
  const done = ramp(fr, from + 44, 14, EASE.overshoot);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'center' }}>
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} at={from + Math.round((44 * i) / 6)} src={SFX.click} volume={0.2} />)}
      <div style={{ width: 820, padding: '30px 36px', borderRadius: 36, background: '#fff', boxShadow: softShadow(20, { color: '#05472f' }) }}>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 44, color: T.ink }}>📚 Math homework</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 32, color: T.sub, marginTop: 4 }}>Learning · 1 hr planned</div>
        <div style={{ height: 30, borderRadius: 15, background: '#e9e3ff', marginTop: 20, overflow: 'hidden' }}>
          <div style={{ width: `${100 * p}%`, height: '100%', background: T.lilac, borderRadius: 15 }} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '26px 48px', borderRadius: 999, background: '#fff', boxShadow: softShadow(20, { color: '#05472f' }), transform: `scale(${1 + 0.08 * Math.sin(done * Math.PI)})` }}>
        <span style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.sub }}>Fun time</span>
        <span style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 110, lineHeight: 1, color: T.g500 }}>0/45</span>
        <span style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.sub }}>min</span>
      </div>
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 92, head: two('Did homework eat', 'my fun time?'), view: Hook },
  // What Vantee is, on the kid's Home: today's fun chip (0/45 min)
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-home-before')} cam={[{ at: 50, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: CHIP, at: 72, pill: true }]} />
  ) },
  // Parent's Allowed websites: two "Homework & Learning" sites, one "Practice & Fun"
  tag: { size: 88, head: two('Parents tag', 'school sites.'), view: () => (
    <IPad img={src('parent-sites')} cam={[{ at: 10, x: 1230, y: 990, z: 1.55 }]} hl={[{ rect: KHAN_BADGE, at: 34, pill: true }, { rect: IXL_BADGE, at: 50, pill: true }]} />
  ) },
  // Real planner: "Math homework", Learning, Vantee Browser, 4:00 PM, 1 hr (no gem box)
  plan: { size: 88, head: two('Planned as', 'Learning.'), view: () => (
    <IPad img={src('kid-plan-learning')} cam={[{ at: 10, x: 1660, y: 650, z: 1.9 }]}
      hl={[{ rect: BROWSER, at: 40 }, { rect: LEARNING, at: 66, pill: true }, { rect: DURATION, at: 104 }]} />
  ) },
  // The running learning sitting's browser home: only ixl.com + Khan Academy (no coolmathgames.com)
  sites: { size: 88, head: two('Only the', 'learning sites.'), view: () => (
    <IPad img={src('kid-browser-home')} cam={[{ at: 8, x: 1166, y: 215, z: 1.8 }]} hl={[{ rect: ROW1, at: 24 }, { rect: ROW2, at: 34 }]} />
  ) },
  // Payoff: the hour fills, fun stays 0/45; then the real Home chip after planning the hour
  fun: { size: 88, head: two('Fun time:', 'untouched.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 78;
    return fr < swap
      ? <div style={{ transform: `scale(${1 - 0.15 * ramp(fr, swap - 10, 10, EASE.smooth)})`, opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}><FunStill from={8} /></div>
      : <IPad img={src('kid-home-after')} start={swap} cam={[{ at: swap, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: CHIP, at: swap + 16, pill: true }]} />;
  } },
  end: { full: () => <EndCard question={two("What's on your kid's", 'homework list?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): series header, the hook, a one-line answer, the real Learning plan, the App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 330, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 104, lineHeight: 1.02, color: T.g800 }}>
      “Did homework eat<br />my fun time?”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 80, lineHeight: 1.05, color: T.g500 }}>
      Learning isn't fun time.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-plan-learning')} start={-100} cam={[{ at: -100, x: 1660, y: 650, z: 1.9 }]} hl={[{ rect: LEARNING, at: -100, pill: true }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
