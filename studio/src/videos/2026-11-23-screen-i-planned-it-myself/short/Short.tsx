// "Screen Time, Planned" short #12 "I Planned It Myself" (1080x1920, ~34 s): "Can I play?" -> "I already planned it!" ->
// what Vantee is (the planner's real first-time intro) -> the kid picks a free slot -> names it, 4:00 PM, 30 min ->
// 30 min = 6 gems, charged at start -> "Add to plan": the item on the timeline and on Home (30/45 min) -> end card.
// Every screen is a real 2x iPad-size capture of the fictional demo family "planned" (Sarah, Leo) on local dev
// (tools/screen_demo/shots/i-planned-it-myself.{exs,mjs}). Shared pieces come from the pilot (short #1).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-i-planned-it-myself';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** The hook: the kid starts to ask, stops, and answers with the plan (4:00, 30 min = what the captures show). */
const SAY = [
  { t: 'Can I play?', at: 0 },
  { t: 'No wait…', at: 34 },
  { t: 'I already planned it! 🗓️ 4:00 · 30 min', at: 58 },
];
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  const strike = ramp(fr, 34, 12, EASE.smooth);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 30 }}>
      {SAY.map((b, i) => <Sfx key={i} at={b.at} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 46, color: T.g800, background: '#fff', borderRadius: 999, padding: '8px 32px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10 }}>
        🕓 {fr < 58 ? '3:58' : '3:59'} PM
      </div>
      {SAY.map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        if (p <= 0) return null;
        const last = i === SAY.length - 1;
        return (
          <div key={i} style={{ alignSelf: 'flex-start', maxWidth: 820, opacity: Math.min(1, p) * (i === 0 ? 1 - 0.45 * strike : 1), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: 'left bottom' }}>
            <div style={{ position: 'relative', fontFamily: NUNITO, fontWeight: 900, fontSize: last ? 56 : 58, color: last ? '#fff' : T.ink, background: last ? T.g500 : '#fff', padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: 8, boxShadow: softShadow(14, { color: '#05472f' }) }}>
              {b.t}
              {i === 0 && <div style={{ position: 'absolute', left: 30, right: 30, top: '50%', height: 7, borderRadius: 4, background: '#c62828', transformOrigin: 'left', transform: `scaleX(${strike})` }} />}
            </div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6 }}>Kid</div>
          </div>
        );
      })}
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two('Can I play?', 'I planned it.'), view: Bubbles },
  // What Vantee is: the planner's real first-time intro, "Your screen time, you plan." + its three steps
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-intro')} cam={[{ at: 20, x: 700, y: 520, z: 1.8 }, { at: 80, x: 1180, y: 830, z: 1.15 }]}
      hl={[{ rect: [185, 400, 510, 52], at: 38 }, { rect: [190, 560, 1960, 540], at: 92 }]} />
  ) },
  // Today's timeline: one free slot, "Select"; then the Start he set inside it: 4:00 PM
  slot: { size: 88, head: two('He picks a', 'free slot.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 84;
    return fr < swap
      ? <IPad img={src('kid-plan-open')} cam={[{ at: 14, x: 720, y: 900, z: 1.7 }]}
          hl={[{ rect: [350, 922, 750, 50], at: 30 }, { rect: [1012, 922, 100, 50], at: 56, pill: true }]} />
      : <IPad img={src('kid-plan-filled')} start={swap - 6} cam={[{ at: swap - 6, x: 1660, y: 756, z: 2.2 }]} hl={[{ rect: [1218, 706, 928, 100], at: swap + 8 }]} />;
  } },
  // His own name for it ("Lego build videos"), then the duration: 30 min
  name: { size: 88, head: two('His words,', 'his minutes.'), view: () => (
    <IPad img={src('kid-plan-filled')} cam={[{ at: 14, x: 1660, y: 400, z: 2.0 }, { at: 76, x: 1660, y: 800, z: 2.0 }]}
      hl={[{ rect: [1218, 280, 928, 101], at: 26 }, { rect: [1218, 842, 928, 101], at: 96 }]} />
  ) },
  // The cost before it's added: 30 min = 6 gems, "Starting will consume 6 gems"; then the "Add to plan" button
  gems: { size: 88, head: two('30 min =', '6 gems.'), view: () => (
    <IPad img={src('kid-plan-filled')} cam={[{ at: 0, x: 1660, y: 800, z: 2.0 }, { at: 14, x: 1660, y: 1090, z: 2.0 }, { at: 104, x: 1900, y: 1350, z: 2.0 }]}
      hl={[{ rect: [1218, 978, 928, 229], at: 30 }, { rect: [1918, 1432, 229, 87], at: 116 }]} />
  ) },
  // Payoff: the named item on today's timeline, then Home: the card + the chip now 30/45 min
  added: { size: 88, head: two('On his plan.', 'On Home.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 110;
    return fr < swap
      ? <div style={{ opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}>
          <Sfx at={6} src={SFX.whoosh} volume={0.5} />
          <IPad img={src('kid-plan-after')} cam={[{ at: 4, x: 720, y: 560, z: 1.9 }]} hl={[{ rect: [321, 527, 806, 84], at: 18 }]} />
        </div>
      : <IPad img={src('kid-home-after')} start={swap} cam={[{ at: swap - 20, x: 1500, y: 630, z: 1.3 }]}
          hl={[{ rect: [2008, 31, 263, 69], at: swap + 6, pill: true }, { rect: [750, 1090, 330, 65], at: swap + 18 }]} />;
  } },
  end: { full: () => <EndCard question={two('Do your kids ask,', 'or plan?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): the hook, the answer, the real filled planner (name, 4:00 PM, 30 min, 6 gems), App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 132, lineHeight: 1.02, color: T.g800 }}>
      “Can I play?”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 500, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: T.g500 }}>
      “I already<br />planned it.”
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-plan-filled')} start={-100} cam={[{ at: -100, x: 1660, y: 760, z: 1.55 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
