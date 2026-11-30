// "Screen Time, Planned" short #6 "Can I Play Before Homework?" (1080x1920, ~27.5 s): "Can I play first? I'll do my
// homework later!" -> what Vantee is (kid Home: today's "Math homework" challenge, 0/45 min chip) -> the parent turns on
// "Must-dos first" (off -> on, the switch's own line says "must-do challenges on screen", the note says off-screen ones
// never hold fun back) -> the kid's planner refuses fun YouTube "Now" with Vantee's line, button disabled -> a padlock
// opens, the homework shows Completed, the same plan's "Start screen time" is enabled -> end card + comment question.
// Every screen is a real 2x capture of the fictional `mustdo` demo family on local dev
// (tools/screen_demo/shots/can-i-play-before-homework.{exs,mjs}); the must-do is a real :must_do "Math homework"
// challenge on the on-screen Homework check-in app, completed with Quests.complete_task as Leo.
// Shared pieces (SeriesTag, IPad, EndCard) come from the pilot, short #1.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-can-i-play-before-homework';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

// Capture px rects (2360x1640)
const CHIP: [number, number, number, number] = [2030, 30, 240, 72];
const HW_TITLE: [number, number, number, number] = [750, 1086, 990, 70];
const SWITCH_ROW: [number, number, number, number] = [1452, 1274, 780, 112];
const NOTE: [number, number, number, number] = [1452, 1410, 780, 126];
const START_NOW_LOCKED: [number, number, number, number] = [1215, 660, 930, 105];
const LOCK_LINE: [number, number, number, number] = [1205, 1350, 760, 48];
const SUBMIT: [number, number, number, number] = [1836, 1428, 304, 88];
const COMPLETED: [number, number, number, number] = [758, 1525, 220, 60];

/** The plea: a 3:30 PM clock, a homework badge, two kid bubbles that pop with a click each. */
const LINES = ['Can I play first?', 'I’ll do my homework later!'];
const EVERY = 36;
const Plea: React.FC = () => {
  const fr = useCurrentFrame();
  const badge = ramp(fr, 2, 14, EASE.overshoot);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 30 }}>
      {LINES.map((_, i) => <Sfx key={i} at={i * EVERY + 6} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', display: 'flex', gap: 20, opacity: Math.min(1, badge), transform: `scale(${mix(0.8, 1, badge)})` }}>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 42, whiteSpace: 'nowrap', color: T.ink, background: '#fff', borderRadius: 999, padding: '8px 30px', boxShadow: softShadow(10, { color: '#05472f' }) }}>🕞 3:30 PM</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 42, whiteSpace: 'nowrap', color: '#c62828', background: '#fff', borderRadius: 999, padding: '8px 30px', boxShadow: softShadow(10, { color: '#05472f' }) }}>📚 Homework: not done</div>
      </div>
      {LINES.map((t, i) => {
        const p = ramp(fr, i * EVERY + 6, 14, EASE.overshoot);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: 'flex-start', maxWidth: 800, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: 'left bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 60, color: T.ink, background: '#fff', padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: 8, boxShadow: softShadow(14, { color: '#05472f' }) }}>{t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6 }}>Kid</div>
          </div>
        );
      })}
    </div>
  );
};

/** Payoff motion: a padlock whose shackle lifts open as the homework ticks done. */
const Unlock: React.FC<{ from: number }> = ({ from }) => {
  const fr = useCurrentFrame();
  const tick = ramp(fr, from, 12, EASE.overshoot);
  const open = ramp(fr, from + 12, 14, EASE.overshoot);
  const col = open > 0.5 ? T.g500 : '#9a9aa8';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <Sfx at={from} src={SFX.click} volume={0.35} />
      <Sfx at={from + 14} src={SFX.whoosh} volume={0.3} />
      <svg width={340} height={400} viewBox="0 0 340 400">
        <g transform={`translate(${open * 70} ${-open * 40})`}>
          <path d="M90 190 V120 a80 80 0 0 1 160 0 V190" fill="none" stroke={col} strokeWidth={34} strokeLinecap="round" />
        </g>
        <rect x={40} y={180} width={260} height={210} rx={40} fill={col} />
        <circle cx={170} cy={270} r={24} fill="#fff" />
        <rect x={160} y={280} width={20} height={50} rx={8} fill="#fff" />
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 999, padding: '16px 40px', boxShadow: softShadow(12, { color: '#05472f' }), fontFamily: NUNITO, fontWeight: 900, fontSize: 52, color: T.ink }}>
        <span style={{ width: 64, height: 64, borderRadius: 32, background: tick > 0 ? T.g500 : '#e5e5e5', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, transform: `scale(${mix(0.6, 1, Math.min(1, tick))})` }}>{tick > 0 ? '✓' : ''}</span>
        Math homework
      </div>
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 96, head: two('Can I play', 'first?'), view: Plea },
  // What Vantee is, on the kid's Home: the 0/45 min chip, then today's "Math homework" challenge
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-home-before')} cam={[{ at: 30, x: 2000, y: 120, z: 2.6 }, { at: 78, x: 1250, y: 1100, z: 1.7 }]}
      hl={[{ rect: CHIP, at: 50, pill: true }, { rect: HW_TITLE, at: 96 }]} />
  ) },
  // The parent's Screen time page: "Must-dos first" off -> on (real click), then the off-screen note. Zoom 3.0 keeps the
  // YouTube playlist thumbnails (red YouTube badges) above the frame.
  switch: { size: 88, head: two('Must-dos first.', 'On-screen only.'), view: () => {
    const fr = useCurrentFrame();
    const flip = 40;
    const cam = [{ at: -100, x: 1842, y: 1366, z: 3.0 }];
    return (
      <>
        <Sfx at={flip} src={SFX.click} volume={0.4} />
        {fr < flip
          ? <IPad img={src('parent-mustdos-off')} cam={cam} />
          : <IPad img={src('parent-mustdos-on')} start={-100} cam={[{ at: -100, x: 1842, y: 1366, z: 3.0 }]} hl={[{ rect: SWITCH_ROW, at: flip + 6 }, { rect: NOTE, at: flip + 60 }]} />}
      </>
    );
  } },
  // The kid's planner: fun YouTube, Start Now -> Vantee's line, "Start screen time" disabled
  locked: { size: 88, head: two('Fun time', 'waits.'), view: () => (
    <IPad img={src('kid-plan-before')} cam={[{ at: 8, x: 1680, y: 1110, z: 1.75 }]}
      hl={[{ rect: START_NOW_LOCKED, at: 22 }, { rect: LOCK_LINE, at: 40 }, { rect: SUBMIT, at: 58, pill: true }]} />
  ) },
  // Payoff: the lock opens, then the real proof: homework Completed on Home, the same plan now startable
  open: { size: 88, head: two('Homework done?', 'Fun time opens.'), view: () => {
    const fr = useCurrentFrame();
    const a = 34, b = 78;
    if (fr < a) return <div style={{ opacity: 1 - ramp(fr, a - 8, 8, EASE.smooth) }}><Unlock from={2} /></div>;
    if (fr < b) return <IPad img={src('kid-home-after')} start={a} cam={[{ at: a - 18, x: 1250, y: 1350, z: 1.7 }]} hl={[{ rect: COMPLETED, at: a + 10 }]} />;
    return <IPad img={src('kid-plan-after')} start={b - 10} cam={[{ at: b - 18, x: 1680, y: 1110, z: 1.75 }]} hl={[{ rect: SUBMIT, at: b + 8, pill: true }]} />;
  } },
  end: { full: () => <EndCard question={two('Homework first,', 'or play first?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): the series header, the plea, the one-line answer, the real planner refusal, the App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 124, lineHeight: 1.02, color: T.g800 }}>
      “Can I play<br />first?”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 610, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 72, lineHeight: 1.05, color: T.g500 }}>
      Must-dos first. Then fun.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('kid-plan-before')} start={-100} cam={[{ at: -100, x: 1680, y: 1110, z: 1.75 }]}
        hl={[{ rect: LOCK_LINE, at: -100 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
