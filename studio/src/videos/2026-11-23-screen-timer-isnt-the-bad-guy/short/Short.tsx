// "Screen Time, Planned" short #11 "The Timer Isn't the Bad Guy" (1080x1920, ~33 s): the end-of-time standoff -> what
// Vantee is (the kid's planner intro) -> the parent picks the apps Vantee manages on the iPad -> the kid plans
// Entertainment Apps at 4:00 for 30 min -> it sits on the timeline 4:00-4:30 -> a 4:00 -> 4:30 clock, then the app's own
// "When time is up, your planned screen time ends." -> end card + comment question.
// Every screen is a real 2x iPad-size capture of the fictional demo family (Sarah, Leo; seed key `timer`) on local dev,
// taken with the iOS app's User-Agent (tools/screen_demo/shots/timer-isnt-the-bad-guy.mjs): "Entertainment Apps" is only
// listed inside the iOS app. The iPad's own lock/unlock (Apple's Screen Time shield) is not a web screen and is not shown.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-timer-isnt-the-bad-guy';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** The standoff at the end of screen time: the parent has to be the one who says stop. Pops + a tick per bubble. */
const LOOP = [
  { t: "Time's up! Tablet off.", kid: false, clock: '4:31' },
  { t: 'Noooo! One more level!', kid: true, clock: '4:32' },
  { t: 'I said OFF!', kid: false, clock: '4:33' },
];
const EVERY = 38;
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  const n = Math.min(LOOP.length, Math.floor(fr / EVERY) + 1);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {LOOP.map((_, i) => <Sfx key={i} at={i * EVERY} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 46, color: '#c62828', background: '#fff', borderRadius: 999, padding: '8px 32px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10, transform: `scale(${1 + 0.08 * Math.max(0, 1 - (fr % EVERY) / 8)})` }}>
        🕓 {LOOP[n - 1].clock} PM
      </div>
      {LOOP.slice(0, n).map((b, i) => {
        const p = ramp(fr, i * EVERY, 14, EASE.overshoot);
        return (
          <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: 720, opacity: Math.min(1, p) * (1 - Math.min(0.45, (n - 1 - i) * 0.18)), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: b.kid ? 'left bottom' : 'right bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: b.kid ? 8 : 38, borderBottomRightRadius: b.kid ? 38 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? 'Kid' : 'Parent'}</div>
          </div>
        );
      })}
    </div>
  );
};

/** The planned window as a clock: the minute hand sweeps 4:00 -> 4:30 and fills the half hour, then "Wrap it up"
 * (the planner intro's own words for the end). A picture of the plan, not of the iPad's lock. */
export const WindowClock: React.FC<{ from: number; len: number }> = ({ from, len }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, from, len, EASE.smooth);
  const min = Math.round(30 * p);
  const done = ramp(fr, from + len, 14, EASE.overshoot);
  const R = 230, C = 280;
  const a = (m: number) => ((m / 60) * 360 - 90) * (Math.PI / 180);
  const pt = (m: number, r: number) => `${C + r * Math.cos(a(m))} ${C + r * Math.sin(a(m))}`;
  const sweep = Math.max(0.01, 30 * p);
  const hourA = ((4 + sweep / 60) / 12) * 360;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} at={from + Math.round((len * i) / 6)} src={SFX.click} volume={0.22} />)}
      <div style={{ position: 'relative', width: 560, height: 560, transform: `scale(${1 + 0.06 * Math.sin(done * Math.PI)})` }}>
        <svg width={560} height={560} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={C} cy={C} r={R + 22} fill="#fff" stroke="#e9e3ff" strokeWidth={14} />
          <path d={`M ${C} ${C} L ${pt(0, R)} A ${R} ${R} 0 0 1 ${pt(sweep, R)} Z`} fill={T.g500} opacity={0.22} />
          <path d={`M ${pt(0, R + 1)} A ${R + 1} ${R + 1} 0 0 1 ${pt(sweep, R + 1)}`} fill="none" stroke={T.g500} strokeWidth={22} strokeLinecap="round" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={C + (R - 34) * Math.cos(a(i * 5))} y1={C + (R - 34) * Math.sin(a(i * 5))} x2={C + (R - 12) * Math.cos(a(i * 5))} y2={C + (R - 12) * Math.sin(a(i * 5))} stroke={T.sub} strokeWidth={i % 3 === 0 ? 10 : 5} strokeLinecap="round" />
          ))}
          <line x1={C} y1={C} x2={C + 120 * Math.cos(((hourA - 90) * Math.PI) / 180)} y2={C + 120 * Math.sin(((hourA - 90) * Math.PI) / 180)} stroke={T.ink} strokeWidth={22} strokeLinecap="round" />
          <line x1={C} y1={C} x2={C + 190 * Math.cos(a(sweep))} y2={C + 190 * Math.sin(a(sweep))} stroke={T.lilac} strokeWidth={14} strokeLinecap="round" />
          <circle cx={C} cy={C} r={18} fill={T.ink} />
        </svg>
      </div>
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 120, lineHeight: 1, color: min >= 30 ? T.g500 : T.ink }}>4:{String(min).padStart(2, '0')}</div>
      <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 52, color: T.g500, opacity: done, transform: `translateY(${(1 - done) * 20}px)` }}>Wrap it up ✓</div>
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two("“Time's up!”", 'Again.'), view: Bubbles },
  // What Vantee is: the kid's planner intro, "Your screen time, you plan."
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-intro')} cam={[{ at: 30, x: 820, y: 700, z: 1.7 }]} hl={[{ rect: [190, 395, 520, 75], at: 50 }]} />
  ) },
  // Parent (iPad app): "Entertainment app controls - Choose which apps Vantee limits on your child's iPhone or iPad."
  apps: { size: 88, head: two('You pick', 'the apps.'), view: () => (
    <IPad img={src('parent-apps')} cam={[{ at: 14, x: 1846, y: 1368, z: 2.0 }]} hl={[{ rect: [1455, 1277, 782, 183], at: 34 }]} />
  ) },
  // Kid: Activity type "Entertainment Apps", then Start 4:00 PM, Duration 30 min
  plan: { size: 88, head: two('Game time:', '4:00, 30 min.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 72;
    return fr < swap
      ? <IPad img={src('kid-type-menu')} cam={[{ at: 10, x: 1680, y: 900, z: 1.8 }]} hl={[{ rect: [1220, 855, 924, 160], at: 30 }]} />
      : <IPad img={src('kid-plan-dialog')} start={swap - 100} cam={[{ at: swap - 100, x: 1680, y: 760, z: 1.8 }]}
          hl={[{ rect: [1218, 568, 927, 102], at: swap + 4 }, { rect: [1218, 705, 927, 102], at: swap + 26 }, { rect: [1218, 841, 927, 102], at: swap + 50 }]} />;
  } },
  // The timeline after "Add to plan": "Screen time: apps 4:00 PM - 4:30 PM" (and the chip 30/45 min)
  onplan: { size: 88, head: two("It's on", 'the plan.'), view: () => (
    <IPad img={src('kid-plan-after')} cam={[{ at: 10, x: 600, y: 560, z: 2.7 }]} hl={[{ rect: [321, 527, 805, 84], at: 30 }]} />
  ) },
  // Payoff: the clock sweeps 4:00 -> 4:30, then the app's own line "When time is up, your planned screen time ends."
  ends: { size: 88, head: two('The plan is', 'the timer.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 72;
    return fr < swap
      ? <div style={{ transform: `scale(${1 - 0.15 * ramp(fr, swap - 10, 10, EASE.smooth)})`, opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}><WindowClock from={4} len={46} /></div>
      : <IPad img={src('kid-intro')} start={swap} cam={[{ at: swap, x: 1830, y: 830, z: 2.0 }]} hl={[{ rect: [1517, 561, 627, 538], at: swap + 16 }]} />;
  } },
  end: { full: () => <EndCard question={two('Who says', '"time\'s up" at your house?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover / thumbnail (1080x1920): the series header, the hook, the real planned app window on the timeline, the App Store
 * badge. Claims = what the app shows. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 140, lineHeight: 1.02, color: T.g800 }}>
      “Time's up!”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 500, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: T.g500 }}>
      Now the plan says it.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 760, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-plan-after')} start={-100} cam={[{ at: -100, x: 600, y: 560, z: 2.7 }]} hl={[{ rect: [321, 527, 805, 84], at: -100 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
