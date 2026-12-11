// "Math Practice Without the Daily Struggle" #11 (a gentle "anti-vision" hook after Dan Koe: the future if nothing changes, then
// the one you want): "Picture 8th grade if nothing changes." Parent-to-parent Math Coach short, 1080x1920, EN only. The stakes are
// one sentence and aimed at the routine, never at the kid. AI family stills (tools/gen_image.py, Reel 01 hook.jpg the reference;
// hook / vision = the same girl at 13). The Vantee beat = real captures hard-linked from Reels 01 / 02 / 06.
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Bubbles, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-11-math-if-nothing-changes';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);

/** One real screen per line: skill check -> the plan's path -> today's short challenge. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1), b = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={img('skill-check', 'png')} hl={[{ rect: [35, 205, 310, 75], at: 24, pill: true }]} />
        : fr < b
          ? <IPad img={img('path', 'png')} start={a} cam={[{ at: a, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: a + 18 }]} />
          : <IPad img={img('home', 'png')} start={b} cam={[{ at: b, x: 900, y: 780, z: 1.4 }]} hl={[{ rect: [408, 1152, 640, 136], at: b + 18, tap: true }]} />}
    </div>
  );
};

/** A "15 min" chip over the payoff still. */
const Fifteen: React.FC<{ s: Scene }> = () => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 12, 16, EASE.overshoot);
  return (
    <div style={{ position: 'absolute', left: 60, top: 600, padding: '14px 40px', borderRadius: 40, background: '#fff', fontFamily: NUNITO, fontWeight: 900, fontSize: 84, color: T.ink, opacity: Math.min(1, p), transform: `scale(${0.8 + 0.2 * Math.min(1, p)})`, transformOrigin: 'left center', boxShadow: softShadow(18, { color: '#000', strength: 0.6 }) }}>
      ⏱ <span style={{ color: T.lilac }}>15</span> min
    </div>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Small steps *now*.\nA different\n8th grade.'} lang="en" size={96} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 780, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>Find the gaps.<br />Follow a plan.<br /><span style={{ color: T.lilac }}>One short step a day.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1240} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 55], [1.12, 50, 60]], head: 'Picture *8th grade*\nif nothing\nchanges.', overlay: ({ s }) => <Bubbles s={s} parent="Did you finish your math?" kid="I just don't get it." lang="en" /> },
  vision: { img: img('vision'), kb: [[1.0, 50, 55], [1.12, 55, 55]], head: 'Now picture\na *different* one.' },
  turn: { img: img('now'), kb: [[1.0, 50, 55], [1.1, 55, 60]], head: 'Not talent.\n*Small steps*,\nstarting now.' },
  vantee: { img: img('now'), blur: true, dim: 0.2, head: 'Find the *gaps*.\nFollow a *plan*.', overlay: AppBeat },
  payoff: { img: img('now'), kb: [[1.1, 55, 60], [1.2, 60, 62]], head: 'Starting\n*today*.', overlay: Fifteen },
  end: { img: img('vision'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'Picture\n8th Grade\nIf Nothing\n*Changes*'} sub="Then picture a different one." />;
/** 3:4 cover (1080x1440). */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'Picture 8th Grade\nIf Nothing *Changes*'} sub="Then picture a different one." />;
