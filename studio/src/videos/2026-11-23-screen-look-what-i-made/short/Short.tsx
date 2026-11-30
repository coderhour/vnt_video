// "Screen Time, Planned" short #9 "Look What I Made" (1080x1920, ~28 s), the warm brand piece: "Want to see what I
// learned on the iPad?" -> what Vantee is -> the parent's approved learning source "Origami for Kids" (tagged Learning) ->
// the kid's planner: Entertainment shows 30 min = 6 gems, Learning shows no gem box -> "Origami frog" on today's plan and
// the Home chip still 0/45 -> an illustrated paper frog (no app UI: Vantee does not track the craft) -> end card.
// Every screen is a real 2x iPad-size capture of the fictional demo family "made" (Sarah, Leo) on local dev
// (tools/screen_demo/shots/look-what-i-made.{exs,mjs}). Shared pieces come from the pilot (short #1).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-look-what-i-made';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** A simple drawn origami frog (illustration only, no app UI). Facets in two greens, crease lines lighter. */
const Frog: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={(w * 300) / 400} viewBox="0 0 400 300">
    <polygon points="30,272 105,160 170,272" fill="#0a8f5f" />
    <polygon points="370,272 295,160 230,272" fill="#0a8f5f" />
    <polygon points="105,272 128,138 200,104 272,138 295,272" fill="#16c784" />
    <polygon points="200,104 272,138 295,272 200,272" fill="#10b077" />
    <polyline points="128,138 200,170 272,138" stroke="#c9f7e3" strokeWidth={3} fill="none" />
    <polyline points="200,170 200,272" stroke="#c9f7e3" strokeWidth={2.5} fill="none" strokeDasharray="7 7" />
    <polygon points="160,272 178,196 196,272" fill="#0a8f5f" />
    <polygon points="240,272 222,196 204,272" fill="#0a8f5f" />
    <circle cx={152} cy={116} r={24} fill="#fff" stroke="#0a8f5f" strokeWidth={5} /><circle cx={248} cy={116} r={24} fill="#fff" stroke="#0a8f5f" strokeWidth={5} />
    <circle cx={156} cy={119} r={10} fill="#191936" /><circle cx={244} cy={119} r={10} fill="#191936" />
  </svg>
);

/** The hook: the kid comes running with something to show. */
const SAY = [
  { t: 'Mom! Want to see what I learned on the iPad?', kid: true, at: 0 },
  { t: 'Show me!', kid: false, at: 46 },
];
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 30 }}>
      {SAY.map((b, i) => <Sfx key={i} at={b.at} src={SFX.click} volume={0.35} />)}
      {SAY.map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: 760, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: b.kid ? 'left bottom' : 'right bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: b.kid ? 8 : 38, borderBottomRightRadius: b.kid ? 38 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? 'Kid' : 'Parent'}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Payoff (illustration, not product): a paper square folds into a frog that hops. */
const Made: React.FC = () => {
  const fr = useCurrentFrame();
  const fold = ramp(fr, 4, 26, EASE.smooth);
  const frog = ramp(fr, 26, 16, EASE.overshoot);
  const hop = fr > 60 ? Math.abs(Math.sin(((fr - 60) / 22) * Math.PI)) * Math.max(0, 1 - (fr - 60) / 70) : 0;
  return (
    <div style={{ position: 'relative', width: 760, height: 620, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Sfx at={30} src={SFX.whoosh} volume={0.3} />
      <Sfx at={62} src={SFX.click} volume={0.35} />
      <div style={{ position: 'absolute', width: 380, height: 380, background: '#16c784', borderRadius: 10, boxShadow: softShadow(20, { color: '#05472f' }), transform: `rotate(${45 * fold}deg) scale(${mix(1, 0.4, fold)})`, opacity: 1 - frog }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(45deg, transparent 49.5%, #c9f7e3 49.5%, #c9f7e3 50.5%, transparent 50.5%), linear-gradient(-45deg, transparent 49.5%, #c9f7e3 49.5%, #c9f7e3 50.5%, transparent 50.5%)' }} />
      </div>
      <div style={{ position: 'absolute', opacity: Math.min(1, frog), transform: `translateY(${-140 * hop}px) scale(${mix(0.6, 1, Math.min(1, frog))})` }}>
        <Frog w={640} />
      </div>
      <div style={{ position: 'absolute', bottom: 10, width: 420, height: 34, borderRadius: '50%', background: 'rgba(5,71,47,0.14)', transform: `scaleX(${1 - 0.35 * hop})`, opacity: Math.min(1, frog) }} />
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two('Look what', 'I made!'), view: Bubbles },
  // What Vantee is, on the kid's Home: zoom onto the "0/45 min" fun chip
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-home-before')} cam={[{ at: 50, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: [2030, 30, 240, 72], at: 72, pill: true }]} />
  ) },
  // Parent's Approved videos: "Origami for Kids · Playlist · 1 video · Learning" (thumbnail + its YouTube badge kept out of frame)
  source: { size: 88, head: two('You pick the', 'learning videos.'), view: () => (
    <IPad img={src('parent-videos')} cam={[{ at: 14, x: 1085, y: 950, z: 2.4 }]} hl={[{ rect: [604, 915, 366, 100], at: 34 }, { rect: [843, 962, 100, 46], at: 62, pill: true }]} />
  ) },
  // Planner, same fields: Entertainment shows "30 min Screen Time = 6 gems"; tap Learning and the gem box is gone
  plan: { size: 88, head: two('Learning time.', 'No gems.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 34;
    const cam = { x: 1480, y: 880, z: 1.65 };
    return fr < swap
      ? <IPad img={src('kid-plan-fun')} cam={[{ at: 0, ...cam }]} hl={[{ rect: [1442, 416, 243, 70], at: 2, pill: true }, { rect: [1217, 976, 930, 394], at: 10 }]} />
      : <>
          <Sfx at={swap} src={SFX.click} volume={0.35} />
          <IPad img={src('kid-plan-learning')} start={-100} cam={[{ at: -100, ...cam }]} hl={[{ rect: [1703, 416, 175, 70], at: swap + 2, pill: true }]} />
        </>;
  } },
  // "Origami frog 4:00-4:30 PM" on today's timeline, then Home: the fun chip still reads 0/45 min (card kept out of frame)
  today: { size: 88, head: two("On today's plan.", 'Fun time untouched.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 62;
    return fr < swap
      ? <IPad img={src('kid-plan-timeline')} cam={[{ at: 10, x: 700, y: 570, z: 2.6 }]} hl={[{ rect: [321, 527, 806, 84], at: 26 }]} />
      : <IPad img={src('kid-home-after')} start={swap} cam={[{ at: swap - 100, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: [2030, 30, 240, 72], at: swap + 14, pill: true }]} />;
  } },
  // No app UI here: the kid's craft is shown as a drawing. Vantee doesn't track or check it.
  made: { size: 88, head: two('Screens that end in', 'something real.'), view: Made },
  end: { full: () => <EndCard question={two('What did your kid', 'make this week?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover / thumbnail (1080x1920): the hook, the answer line, the real Learning planner dialog, a drawn frog, the App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 132, lineHeight: 1.02, color: T.g800 }}>
      “Look what<br />I made!”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: T.g500 }}>
      Screens that end in<br />something real.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 860, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-plan-learning')} start={-100} cam={[{ at: -100, x: 1650, y: 470, z: 2.1 }]} hl={[{ rect: [1703, 416, 175, 70], at: -100, pill: true }]} />
    </div>
    <div style={{ position: 'absolute', left: 70, top: 1590, transform: 'rotate(-8deg)' }}><Frog w={230} /></div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1640, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
