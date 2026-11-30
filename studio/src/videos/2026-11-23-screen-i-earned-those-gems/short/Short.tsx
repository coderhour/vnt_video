// "Screen Time, Planned" short #3 "I Earned Those Gems" (1080x1920, ~26 s): the kid asks to trade gems for game time ->
// what Vantee is (kid Home, 24 gems) -> the parent's gem rule (Balanced, 1 gem = 5 min; "Most challenges earn 1 gem.") ->
// never past the daily limit (24 x 5 = 120 -> 45, then the real "24 = 45 min" card) -> 30 min = 6 gems, "Starting will
// consume 6 gems", and after Start the header really reads 18 gems / 30/45 min -> end card + comment question.
// Every screen is a real 2x iPad-size capture of the fictional demo family (seed key "gems") on local dev
// (tools/screen_demo/shots/i-earned-those-gems.mjs). Shared pieces come from the pilot (short #1).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-i-earned-those-gems';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** The ask: the kid shows off the gems and wants game time; the clock runs on. Pops + a tick per bubble. */
const ASK = [
  { t: 'I earned 24 gems! 💎', kid: true, clock: '4:00' },
  { t: 'Can I use them for game time?', kid: true, clock: '4:01' },
  { t: 'Hmm… how much is a gem worth?', kid: false, clock: '4:02' },
];
const EVERY = 30;
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  const n = Math.min(ASK.length, Math.floor(fr / EVERY) + 1);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {ASK.map((_, i) => <Sfx key={i} at={i * EVERY} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 46, color: T.lilac, background: '#fff', borderRadius: 999, padding: '8px 32px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10, transform: `scale(${1 + 0.08 * Math.max(0, 1 - (fr % EVERY) / 8)})` }}>
        🕓 {ASK[n - 1].clock} PM
      </div>
      {ASK.slice(0, n).map((b, i) => {
        const p = ramp(fr, i * EVERY, 14, EASE.overshoot);
        return (
          <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: 760, opacity: Math.min(1, p) * (1 - Math.min(0.45, (n - 1 - i) * 0.18)), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: b.kid ? 'left bottom' : 'right bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: b.kid ? 8 : 38, borderBottomRightRadius: b.kid ? 38 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? 'Kid' : 'Parent'}</div>
          </div>
        );
      })}
    </div>
  );
};

/** 24 gems x 5 min = 120 min, struck through, then capped at the day's 45 (what the parent card shows next). */
const GemCap: React.FC<{ from: number }> = ({ from }) => {
  const fr = useCurrentFrame();
  const a = ramp(fr, from, 14, EASE.out), strike = ramp(fr, from + 16, 10, EASE.smooth), cap = ramp(fr, from + 24, 14, EASE.overshoot);
  const box = (bg: string): React.CSSProperties => ({ fontFamily: BALOO, fontWeight: 800, borderRadius: 40, background: bg, padding: '18px 44px', boxShadow: softShadow(14, { color: '#05472f' }) });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <Sfx at={from + 16} src={SFX.buzz} volume={0.18} />
      <Sfx at={from + 24} src={SFX.click} volume={0.3} />
      <div style={{ ...box('#e9f9ff'), fontSize: 110, color: T.ink, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>💎 24 × 5 min</div>
      <div style={{ position: 'relative', ...box('#fff'), fontSize: 120, color: T.sub, opacity: a * (1 - 0.5 * strike) }}>
        = 120 min
        <div style={{ position: 'absolute', left: 30, right: 30, top: '50%', height: 12, borderRadius: 6, background: '#c62828', transformOrigin: 'left', transform: `scaleX(${strike})` }} />
      </div>
      <div style={{ ...box('#efe9ff'), fontSize: 110, whiteSpace: 'nowrap', color: '#7652df', opacity: Math.min(1, cap), transform: `scale(${mix(0.7, 1, cap)})` }}>45 min today</div>
    </div>
  );
};

/** 24 -> 18 gem counter under the real header (the before and after balances of the captures), ticking per gem. */
const GemDrop: React.FC<{ from: number }> = ({ from }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, from, 24, EASE.smooth), n = Math.round(mix(24, 18, p)), a = ramp(fr, from - 6, 10, EASE.out);
  return (
    <div style={{ marginTop: 40, display: 'flex', justifyContent: 'center', opacity: a }}>
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} at={from + i * 4} src={SFX.click} volume={0.22} />)}
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 120, color: n === 18 ? '#7652df' : T.ink, background: '#e9f9ff', borderRadius: 40, padding: '10px 48px', boxShadow: softShadow(14, { color: '#05472f' }) }}>💎 24 → {n}</div>
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two('I earned', 'these gems!'), view: Bubbles },
  // What Vantee is, on the kid's Home: zoom onto the gem balance (24) in the header
  intro: { size: 88, head: two('Earn gems,', 'plan screen time.'), view: () => (
    <IPad img={src('kid-home')} cam={[{ at: 50, x: 1800, y: 120, z: 2.4 }]} hl={[{ rect: [1500, 32, 150, 72], at: 72, pill: true }]} />
  ) },
  // Parent: Adjust rules -> Balanced, 1 gem = 5 min Screen Time, "Most challenges earn 1 gem."
  rule: { size: 88, head: two('Parents set', 'the rate once.'), view: () => (
    <IPad img={src('parent-rules')} cam={[{ at: 14, x: 1180, y: 680, z: 1.7 }]}
      hl={[{ rect: [480, 604, 616, 94], at: 30 }, { rect: [1145, 484, 712, 455], at: 50 }, { rect: [1280, 808, 445, 52], at: 80, pill: true }]} />
  ) },
  // The cap: 24 x 5 = 120 -> 45 min, then the real "Remaining redeemable gems: 24 = 45 min" card
  limit: { size: 88, head: two('Never past', 'the daily limit.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 52;
    return fr < swap
      ? <div style={{ opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}><GemCap from={2} /></div>
      : <IPad img={src('parent-screen')} start={swap} cam={[{ at: swap, x: 700, y: 1000, z: 1.9 }]} hl={[{ rect: [98, 995, 1210, 185], at: swap + 14 }]} />;
  } },
  // Payoff: planner "30 min Screen Time = 6 gems / Starting will consume 6 gems" + Start, then Home after Start: 18 gems, 30/45 min
  spend: { size: 88, head: two('6 gems, paid', 'when it starts.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 72;
    return fr < swap
      ? <IPad img={src('kid-plan-gems')} cam={[{ at: 10, x: 1680, y: 1150, z: 1.9 }]} hl={[{ rect: [1215, 975, 930, 230], at: 24 }, { rect: [1840, 1430, 310, 90], at: 50, pill: true }]} />
      : <>
        <Sfx at={swap} src={SFX.whoosh} volume={0.25} />
        <IPad img={src('kid-home-after')} start={swap} cam={[{ at: swap - 20, x: 1850, y: 100, z: 2.4 }]} hl={[{ rect: [1485, 32, 150, 72], at: swap + 14, pill: true }, { rect: [2005, 30, 268, 72], at: swap + 28, pill: true }]} />
        <GemDrop from={swap + 10} />
      </>;
  } },
  end: { full: () => <EndCard question={two('What would your kid', 'trade their gems for?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover / thumbnail (1080x1920): the series header, the hook, the real gem cost in the planner, the App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 132, lineHeight: 1.02, color: T.g800 }}>
      “I earned<br />these gems!”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: T.g500 }}>
      Gems buy screen time.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-plan-gems')} start={-100} cam={[{ at: -100, x: 1680, y: 1090, z: 2.2 }]} hl={[{ rect: [1215, 975, 930, 230], at: -100 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
