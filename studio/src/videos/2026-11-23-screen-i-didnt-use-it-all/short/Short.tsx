// "Screen Time, Planned" short #13 "I Didn't Use It All" (1080x1920, ~30 s): the kid stops early and asks about his gems ->
// what Vantee is -> fun time costs gems when it starts (20 min = 4 gems, real planner) -> he stopped after 8 min (real
// player "Used today") -> once the item's time is over the unused whole gems come back: 20 -> 22, then the real Home -> end card.
// Every screen is a real 2x capture of the fictional demo family (Sarah, Leo; seed key `refund`) on local dev, at real time:
// tools/screen_demo/shots/i-didnt-use-it-all.{mjs,exs}. Shared pieces (SeriesTag, IPad, EndCard) come from the pilot.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-i-didnt-use-it-all';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

// Capture px (2360x1640): the Home header's gem counter and fun-time chip, the planner's cost box, the player's "Used today".
const GEMS: [number, number, number, number] = [1500, 30, 150, 75];
const CHIP: [number, number, number, number] = [2022, 30, 255, 75];
const GEMS_CHARGED: [number, number, number, number] = [1480, 30, 150, 75]; // header shifts while "20/45 min" is wider
const COST: [number, number, number, number] = [1215, 976, 927, 229];
const USED: [number, number, number, number] = [98, 98, 693, 165];

/** The kid stops early and asks the real question: two bubbles + the gem counter he is worried about. */
const LINES = [
  { t: "I'm done early.", at: 0 },
  { t: 'Do I lose my gems?', at: 34 },
];
const Hook: React.FC = () => {
  const fr = useCurrentFrame();
  const wob = Math.sin(fr / 3) * 4 * ramp(fr, 34, 10, EASE.out);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {LINES.map((l, i) => <Sfx key={i} at={l.at} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 64, color: T.ink, background: '#fff', borderRadius: 999, padding: '10px 40px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 14, transform: `rotate(${wob}deg)` }}>
        💎 20
      </div>
      {LINES.map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: 'flex-start', maxWidth: 760, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: 'left bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 62, color: T.ink, background: '#fff', padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: 8, boxShadow: softShadow(14, { color: '#05472f' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6 }}>Kid</div>
          </div>
        );
      })}
    </div>
  );
};

/** 20 -> 22: the two unused gems fly back into the counter, one tick each. */
const GemsBack: React.FC<{ from: number }> = ({ from }) => {
  const fr = useCurrentFrame();
  const hits = [from + 16, from + 34];
  const n = 20 + hits.filter((h) => fr >= h).length;
  const pop = Math.max(...hits.map((h) => (fr >= h ? Math.max(0, 1 - (fr - h) / 10) : 0)));
  return (
    <div style={{ position: 'relative', width: 700, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {hits.map((h, i) => <Sfx key={i} at={h} src={SFX.click} volume={0.3} />)}
      {hits.map((h, i) => {
        const p = ramp(fr, h - 16, 16, EASE.smooth);
        if (p <= 0 || p >= 1) return null;
        return <div key={i} style={{ position: 'absolute', left: 300 + (i ? 260 : -260) * (1 - p), top: 210 - 220 * Math.sin(p * Math.PI) * 0.6 + (1 - p) * 220, fontSize: 90 }}>💎</div>;
      })}
      <div style={{ width: 520, height: 520, borderRadius: 260, background: '#fff', boxShadow: softShadow(30, { color: '#05472f' }), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.08 * pop})` }}>
        <div style={{ fontSize: 110, lineHeight: 1 }}>💎</div>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 200, lineHeight: 0.95, color: n > 20 ? T.g500 : T.ink }}>{n}</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 44, color: T.sub }}>{n > 20 ? `+${n - 20} back` : 'gems'}</div>
      </div>
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two("I'm done", 'early!'), view: Hook },
  // What Vantee is, on the kid's Home: his gems (24) and today's fun chip (0/45 min)
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-home-before')} cam={[{ at: 50, x: 1880, y: 120, z: 2.4 }]} hl={[{ rect: GEMS, at: 68, pill: true }, { rect: CHIP, at: 84, pill: true }]} />
  ) },
  // Real planner: Vantee YouTube, 20 min = 4 gems, "Starting will consume 4 gems"
  // then the real Home once he left the player (before the item's time was over): 20 gems = 24 - 4
  charge: { size: 88, head: two('Gems are paid', 'when it starts.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 104;
    return fr < swap
      ? <IPad img={src('kid-plan-dialog')} cam={[{ at: 16, x: 1660, y: 1000, z: 2.0 }]} hl={[{ rect: COST, at: 40 }]} />
      : <IPad img={src('kid-home-charged')} start={swap} cam={[{ at: swap, x: 1700, y: 300, z: 1.9 }]} hl={[{ rect: GEMS_CHARGED, at: swap + 14, pill: true }]} />;
  } },
  // Real player when he left: "Used today 08:xx" of a 20 min item
  stop: { size: 88, head: two('He stopped', 'after 8 minutes.'), view: () => (
    <IPad img={src('kid-player-end')} cam={[{ at: 10, x: 540, y: 200, z: 2.1 }]} hl={[{ rect: USED, at: 30 }]} />
  ) },
  // Payoff: 20 -> 22, then the real Home after the refund job ran
  back: { size: 88, head: two('Unused gems', 'come back.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 84;
    return fr < swap
      ? <div style={{ transform: `scale(${1 - 0.15 * ramp(fr, swap - 10, 10, EASE.smooth)})`, opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}><GemsBack from={20} /></div>
      : <IPad img={src('kid-home-after')} start={swap} cam={[{ at: swap, x: 1700, y: 300, z: 1.9 }]} hl={[{ rect: GEMS, at: swap + 16, pill: true }]} />;
  } },
  end: { full: () => <EndCard question={two('Gems back!', 'What would they do?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): series header, the hook, a one-line answer, the real Home after the refund, the App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 132, lineHeight: 1.02, color: T.g800 }}>
      “I didn't<br />use it all.”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: T.g500 }}>
      Unused gems come back.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-home-after')} start={-100} cam={[{ at: -100, x: 1500, y: 400, z: 1.5 }]} hl={[{ rect: GEMS, at: -100, pill: true }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
