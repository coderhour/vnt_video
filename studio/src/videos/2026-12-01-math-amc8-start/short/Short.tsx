// "Math Practice Without the Daily Struggle" #7 (brief: videos/2026-12-01-math-plan-workbook/brief.md, Reel 07):
// "Preparing for AMC 8? Where do you even start?" Parent-to-parent Math Coach short, 1080x1920, EN only.
// Layout: Reel 01's MATH look on makeBattles. AI family stills (tools/gen_image.py, Reel 01 hook.jpg the reference); the
// Vantee beat is real captures: the public AMC 8 check page (no sign-up, vnt math-coach-page spec), then the brand intro's
// AMC 8 demo plan (fictional Leo): the path, then "How it works". No "original questions" claim (no screen shows it).
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-01-math-amc8-start';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);

/** One real screen per line: the free check page -> the plan's path -> how it works (practice + checks). */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1), b = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={img('check', 'png')} hl={[{ rect: [415, 320, 1560, 160], at: 24 }, { rect: [415, 915, 1560, 220], at: 44, pill: true }]} />
        : fr < b
          ? <IPad img={img('path', 'png')} start={a} cam={[{ at: a, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: a + 20 }]} />
          : <IPad img={img('how', 'png')} start={b} cam={[{ at: b, x: 700, y: 820, z: 1.6 }]} hl={[{ rect: [80, 530, 1110, 150], at: b + 18 }, { rect: [80, 1090, 1110, 140], at: b + 34 }]} />}
    </div>
  );
};

/** End: the tagline + what the free check is + CTA. */
const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'A preparation *path*,\nnot a pile of\nproblems.'} lang="en" size={92} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 760, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>Free AMC 8 skill check.<br />A clear report.<br /><span style={{ color: T.lilac }}>No sign-up.</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1220} text="Free AMC 8 check at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 65], [1.14, 45, 70]], head: 'Preparing for\n*AMC 8*?' },
  pile: { img: img('pile'), kb: [[1.02, 55, 60], [1.14, 60, 65]], head: 'Where do you\neven *start*?' },
  vantee: { img: img('pile'), blur: true, dim: 0.2, head: 'Start with a check.\nFollow a *path*.', overlay: AppBeat },
  payoff: { img: img('payoff'), kb: [[1.0, 50, 60], [1.12, 55, 62]], head: 'Small steps.\n*Focused* practice.' },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'Preparing\nfor *AMC 8*?\nWhere Do You\nEven Start?'} sub="A path, not a pile of problems." />;
/** 3:4 cover (1080x1440). */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'Preparing for *AMC 8*?\nWhere Do You Even Start?'} sub="A path, not a pile of problems." />;
