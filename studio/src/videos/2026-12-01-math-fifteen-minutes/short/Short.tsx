// "Math Practice Without the Daily Struggle" #6 (brief: videos/2026-12-01-math-plan-workbook/brief.md, Reel 06):
// "Just 15 minutes of math. Why all the nagging?" Parent-to-parent Math Coach short, 1080x1920, EN only, "Vantee" never spoken.
// Layout: Reel 01's MATH look on the Battles makeBattles. Family scenes are AI stills (tools/gen_image.py, Reel 01's hook the
// reference); the app beat is real captures (brand intro's demo Leo: My plan, Home challenge card; screen pilot's planner).
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Bubbles, Evening, Head, Three, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-01-math-fifteen-minutes';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);

/** One real screen per line: My plan (1 step · 17 min) -> Home challenge (+5 gems) -> kid's screen-time planner. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1), b = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={img('myday', 'png')} cam={[{ at: 10, x: 1850, y: 600, z: 1.5 }]} hl={[{ rect: [1408, 372, 880, 208], at: 26 }]} />
        : fr < b
          ? <IPad img={img('home', 'png')} start={a} cam={[{ at: a, x: 900, y: 780, z: 1.4 }]} hl={[{ rect: [610, 525, 230, 75], at: a + 16, pill: true }, { rect: [408, 1152, 640, 136], at: a + 30, tap: true }]} />
          : <IPad img={img('kidplan', 'png')} start={b} cam={[{ at: b, x: 1660, y: 950, z: 1.6 }]} hl={[{ rect: [1216, 975, 925, 225], at: b + 20 }]} />}
    </div>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Less nagging.\nMore *ownership*.'} lang="en" size={100} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 700, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>Math in the daily plan.<br />Challenges earn gems.<br /><span style={{ color: T.lilac }}>Kids plan their screen time.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1150} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 60], [1.12, 45, 65]], head: 'Just *15 minutes*\nof math.', overlay: ({ s }) => <Bubbles s={s} parent="Did you do your math?" kid="Later!" lang="en" /> },
  real: { img: img('hook'), dim: 0.3, kb: [[1.12, 45, 65], [1.2, 50, 60]], head: "It's not just\nthe *math*.", overlay: ({ s }) => <Three s={s} lang="en" items={[['▶️', 'Getting started'], ['🕒', 'Finding the time'], ['✅', 'Following through']]} /> },
  vantee: { img: img('plan'), blur: true, dim: 0.2, head: 'Give practice\na *place* in the day.', overlay: AppBeat },
  payoff: { img: img('payoff'), dim: 0.2, kb: [[1.0, 50, 55], [1.1, 55, 60]], head: 'Their day.\nTheir *plan*.', overlay: ({ s }) => <Evening s={s} lang="en" steps={[['3:30', 'Homework'], ['4:15', '15-min math'], ['4:30', 'Play outside'], ['5:00', 'Gaming time']]} /> },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'Just 15 Minutes\nof Math.\nWhy All the\n*Nagging*?'} sub="Make math part of the day." />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'Just 15 Minutes of Math.\nWhy All the *Nagging*?'} sub="Make math part of the day." />;
