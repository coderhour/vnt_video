// "Screen Time, Planned" short #8 "Friday Is Different" (1080x1920, ~27 s): "But it's the weekend!" -> what Vantee is (kid
// Home chip 0/45 on a weekday) -> the parent's limits dialog (weekday 45 min, weekend 2 hours) -> a week of bars, then the
// real limit rows -> a family that never set it up gets the same default -> end card + comment question.
// Every screen is a real 2x capture of the fictional demo families on local dev (tools/screen_demo/shots/friday-is-different.mjs).
// No weekend chip: the captures were made on a Monday, so the weekend number is shown only where the app shows it (the
// parent's limits). Shared pieces (SeriesTag, IPad, EndCard) come from the pilot, short #1.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-friday-is-different';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** The weekend plea: a calendar badge flips Fri -> Sat, two kid bubbles pop with a click each. */
const LINES = ['But it’s the weekend!', 'Why do I get the same screen time?'];
const EVERY = 40;
const Plea: React.FC = () => {
  const fr = useCurrentFrame();
  const flip = ramp(fr, 8, 12, EASE.smooth);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 30 }}>
      {LINES.map((_, i) => <Sfx key={i} at={i * EVERY + 4} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', width: 220, borderRadius: 32, overflow: 'hidden', background: '#fff', boxShadow: softShadow(14, { color: '#05472f' }), textAlign: 'center', fontFamily: NUNITO, transform: `rotateX(${(flip < 0.5 ? flip : 1 - flip) * 120}deg)` }}>
        <div style={{ background: flip < 0.5 ? T.sub : T.g500, color: '#fff', fontWeight: 900, fontSize: 40, padding: '8px 0' }}>{flip < 0.5 ? 'FRI' : 'SAT'}</div>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 110, lineHeight: 1.1, color: T.ink }}>{flip < 0.5 ? '27' : '28'}</div>
      </div>
      {LINES.map((t, i) => {
        const p = ramp(fr, i * EVERY + 4, 14, EASE.overshoot);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: 'flex-start', maxWidth: 760, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: 'left bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: T.ink, background: '#fff', padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: 8, boxShadow: softShadow(14, { color: '#05472f' }) }}>{t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6 }}>Kid</div>
          </div>
        );
      })}
    </div>
  );
};

/** A week of fun limits: Mon-Fri bars grow to 45, then Sat/Sun to 120 (the weekday/weekend map the parent's two numbers make). */
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const Week: React.FC<{ from: number }> = ({ from }) => {
  const fr = useCurrentFrame();
  const H = 520;
  return (
    <div style={{ width: 900, padding: '40px 40px 30px', borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#05472f' }), fontFamily: NUNITO }}>
      <Sfx at={from} src={SFX.click} volume={0.25} />
      <Sfx at={from + 26} src={SFX.click} volume={0.35} />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: H }}>
        {DAYS.map((d, i) => {
          const we = i >= 5;
          const p = ramp(fr, from + (we ? 26 : i * 3), 18, EASE.overshoot);
          const h = (H - 80) * (we ? 120 : 45) / 120 * p;
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: 96 }}>
              {(i === 0 || i === 5) && <div style={{ fontWeight: 900, fontSize: 34, color: we ? T.g500 : T.sub, opacity: Math.min(1, p), whiteSpace: 'nowrap', alignSelf: 'flex-start' }}>{we ? '2 hours' : '45 min'}</div>}
              <div style={{ width: 80, height: h, borderRadius: 20, background: we ? T.g500 : '#c9bdfb' }} />
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
        {DAYS.map((d, i) => <div key={i} style={{ width: 96, textAlign: 'center', fontWeight: 900, fontSize: 40, color: i >= 5 ? T.g500 : T.ink }}>{d}</div>)}
      </div>
    </div>
  );
};

// Capture px rects (2360x1640)
const CHIP: [number, number, number, number] = [2030, 30, 240, 72];
const WEEKDAY_PILL: [number, number, number, number] = [366, 755, 152, 70];
const WEEKEND_PILL: [number, number, number, number] = [743, 915, 163, 70];
const WEEKDAY_ROW: [number, number, number, number] = [1450, 425, 800, 75];
const WEEKEND_ROW: [number, number, number, number] = [1450, 523, 800, 75];
const DEFAULT_LINE: [number, number, number, number] = [438, 390, 1135, 40];

export const Short = makeFilm({
  hook: { size: 100, head: two('But it’s the', 'weekend!'), view: Plea },
  // What Vantee is, on the kid's Home (a Monday): zoom onto the "0/45 min" chip
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-home')} cam={[{ at: 50, x: 2000, y: 120, z: 2.6 }]} hl={[{ rect: CHIP, at: 72, pill: true }]} />
  ) },
  // The parent's Edit limits dialog: weekday 45 min, weekend 2 hours
  limit: { size: 88, head: two('Parents set', 'two limits.'), view: () => (
    <IPad img={src('parent-limits-dialog')} cam={[{ at: 14, x: 640, y: 830, z: 1.95 }]}
      hl={[{ rect: WEEKDAY_PILL, at: 34, pill: true }, { rect: WEEKEND_PILL, at: 64, pill: true }]} />
  ) },
  // Payoff: a week of bars (45 x5, 120 x2), then the real limit rows on the parent's Screen time page
  weekend: { size: 84, head: two('Weekdays 45 min.', 'Weekends 2 hours.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 72;
    return fr < swap
      ? <div style={{ transform: `scale(${1 - 0.15 * ramp(fr, swap - 10, 10, EASE.smooth)})`, opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}><Week from={4} /></div>
      : <IPad img={src('parent-screen')} start={swap} cam={[{ at: swap, x: 1800, y: 480, z: 2.1 }]} hl={[{ rect: WEEKDAY_ROW, at: swap + 12 }, { rect: WEEKEND_ROW, at: swap + 26 }]} />;
  } },
  // A family that never set up screen control: the page states the same default
  default: { size: 88, head: two('Not set up yet?', 'Same default.'), view: () => (
    <IPad img={src('default-parent-screen')} cam={[{ at: 14, x: 1005, y: 420, z: 1.95 }]} hl={[{ rect: DEFAULT_LINE, at: 34 }]} />
  ) },
  end: { full: () => <EndCard question={two("What's your family's", 'weekend rule?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): the series header, the plea, the one-line answer, the real limits dialog, the App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 132, lineHeight: 1.02, color: T.g800 }}>
      “But it’s the<br />weekend!”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 64, lineHeight: 1.05, color: T.g500 }}>
      Weekends get their own limit.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('parent-limits-dialog')} start={-100} cam={[{ at: -100, x: 640, y: 830, z: 1.95 }]}
        hl={[{ rect: WEEKDAY_PILL, at: -100, pill: true }, { rect: WEEKEND_PILL, at: -100, pill: true }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
