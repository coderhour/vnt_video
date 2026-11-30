// "Screen Time, Planned" short #10 "Same iPad. One Math Mistake Fixed." (1080x1920, ~33 s), the series finale and a
// cross-sell: "Number theory again?" -> what Vantee is (screen time within your limits: the Home "0/45 min" chip, one beat)
// -> on the same iPad, a math coach: the practice test says "Next, let's practise Number theory" -> the AMC 8 prep plan
// (number theory, 3 days a week, 15 minutes; path "Number theory · Current") -> the quiz review explains every step ->
// "Missed questions come back the next day" -> end card. Math screens are the booth video's real 2x captures of the
// fictional demo kid Leo (studio/public/2026-11-06-vantee-intro/tex/), cropped to the pilot's 2360x1640 iPad by
// tools/screen_demo/shots/one-math-mistake-fixed-crop.py; the Home chip is the pilot's capture. The topic is number theory,
// not percent change: the captures show percent problems as "Got it". No capture shows a later right answer, so no "fixed" claim.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-one-math-mistake-fixed';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** The hook: homework time, the same topic missed again (red marks pile up), the kid's words in bubbles. */
const SAY = [
  { t: 'Number theory again?!', at: 0 },
  { t: 'I keep missing these!', at: 40 },
];
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 30 }}>
      {SAY.map((b, i) => <Sfx key={i} at={b.at} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', display: 'flex', gap: 22, marginBottom: 10 }}>
        {[0, 1, 2].map((i) => {
          const p = ramp(fr, 14 + i * 16, 12, EASE.overshoot);
          return (
            <div key={i} style={{ width: 120, height: 120, borderRadius: 30, background: '#fff', boxShadow: softShadow(10, { color: '#05472f' }), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 92, color: '#c62828', opacity: Math.min(1, p), transform: `scale(${mix(0.5, 1, p)}) rotate(${(i - 1) * 6}deg)` }}>✗</div>
          );
        })}
      </div>
      {SAY.map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: 'flex-start', maxWidth: 820, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: 'left bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 60, color: T.ink, background: '#fff', padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: 8, boxShadow: softShadow(14, { color: '#05472f' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6 }}>Kid</div>
          </div>
        );
      })}
    </div>
  );
};

/** Payoff motion: a missed question card slides from "Today" to "Tomorrow" (the plan's "come back the next day"). */
const ComesBack: React.FC<{ len: number }> = ({ len }) => {
  const fr = useCurrentFrame();
  const move = ramp(fr, 20, 26, EASE.smooth);
  const land = ramp(fr, 46, 14, EASE.overshoot);
  const Day: React.FC<{ label: string; on: boolean }> = ({ label, on }) => (
    <div style={{ width: 360, height: 300, borderRadius: 40, background: '#fff', boxShadow: softShadow(16, { color: '#05472f' }), border: `5px solid ${on ? T.g500 : '#e6e6ee'}`, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 26 }}>
      <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 48, color: on ? T.g500 : T.sub }}>{label}</div>
    </div>
  );
  return (
    <div style={{ position: 'relative', width: 860, height: 420, opacity: 1 - ramp(fr, len - 10, 10, EASE.smooth) }}>
      <Sfx at={20} src={SFX.whoosh} volume={0.5} />
      <Sfx at={46} src={SFX.click} volume={0.4} />
      <div style={{ position: 'absolute', left: 0, top: 60, display: 'flex', gap: 140 }}>
        <Day label="Today" on={false} />
        <Day label="Tomorrow" on={land > 0.5} />
      </div>
      <div style={{ position: 'absolute', left: mix(40, 540, move), top: 200 - 90 * Math.sin(move * Math.PI), width: 280, padding: '18px 22px', borderRadius: 26, background: land > 0.5 ? '#e8fbf3' : '#fdecef', border: `4px solid ${land > 0.5 ? T.g500 : '#e0405e'}`, fontFamily: NUNITO, fontWeight: 900, fontSize: 38, color: T.ink, textAlign: 'center', transform: `rotate(${mix(-4, 0, move)}deg) scale(${1 + 0.08 * Math.sin(land * Math.PI)})` }}>
        {land > 0.5 ? '↻ Try again' : '✗ Not yet'}
      </div>
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two('Same topic,', 'missed again.'), view: Bubbles },
  // What Vantee is, the one screen-control beat: the kid's Home, zoom onto the "0/45 min" fun-time chip (used/limit)
  intro: { size: 88, head: two('Screen time,', 'within your limits.'), view: () => (
    <IPad img={src('kid-home-before')} cam={[{ at: 50, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: [2024, 30, 244, 72], at: 72, pill: true }]} />
  ) },
  // Same iPad, the math coach: "Practice test done ... Next, let's practise Number theory."
  test: { size: 88, head: two('A practice test', 'finds the topic.'), view: () => (
    <IPad img={src('test-done')} cam={[{ at: 60, x: 1170, y: 760, z: 1.9 }]} hl={[{ rect: [608, 748, 1070, 84], at: 92 }]} />
  ) },
  // The AMC 8 prep plan: "number theory: 3 days a week, 15 minutes", then the path's "Number theory · Current"
  practice: { size: 88, head: two('Then practice', 'on that topic.'), view: () => (
    <IPad img={src('kid-goal')} cam={[{ at: 10, x: 790, y: 640, z: 2.5 }, { at: 70, x: 840, y: 1110, z: 1.9 }]}
      hl={[{ rect: [466, 598, 630, 62], at: 28 }, { rect: [546, 1002, 590, 220], at: 88 }]} />
  ) },
  // Quiz review: the missed question, "Hide explanation" open, the numbered steps
  explain: { size: 88, head: two('Every step,', 'explained.'), view: () => (
    <IPad img={src('explain')} cam={[{ at: 10, x: 790, y: 1150, z: 1.5 }, { at: 56, x: 700, y: 1440, z: 1.7 }]}
      hl={[{ rect: [44, 1174, 190, 56], at: 26 }, { rect: [50, 1390, 1400, 170], at: 70 }]} />
  ) },
  // Payoff: the card moves to tomorrow, then the plan's real "Try the tricky ones again · Missed questions come back the next day."
  again: { size: 88, head: two('Missed it?', 'It comes back.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 66;
    return fr < swap
      ? <ComesBack len={swap} />
      : <IPad img={src('how-it-works')} start={swap} cam={[{ at: swap, x: 803, y: 815, z: 2.3 }]} hl={[{ rect: [366, 766, 880, 96], at: swap + 16 }]} />;
  } },
  end: { full: () => <EndCard question={two('Which math topic does', 'your kid keep missing?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover / thumbnail (1080x1920): the series header, the hook, a one-line answer, the real "Number theory · Current" path. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 124, lineHeight: 1.02, color: T.g800 }}>
      “Number theory<br />again?!”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 610, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 80, lineHeight: 1.05, color: T.g500 }}>
      Same iPad. A math coach.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-goal')} start={-100} cam={[{ at: -100, x: 840, y: 1060, z: 1.8 }]} hl={[{ rect: [546, 1002, 590, 220], at: -100 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
