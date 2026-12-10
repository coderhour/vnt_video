// "Math Practice Without the Daily Struggle" #9 (Reel 07's layout, brief: videos/2026-12-01-math-plan-workbook/brief.md):
// "Low AMC 8 practice test score?" Parent-to-parent Math Coach short, 1080x1920, EN only. AI family stills (tools/gen_image.py,
// Reel 01 hook.jpg the reference, no text in them: the score and the four miss buckets are drawn in code). The Vantee beat reuses
// Reel 07's real captures (public AMC 8 check page, demo plan path).
import React from 'react';
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-09-math-practice-test-score';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);

/** One real screen per line: the free check page -> the plan's path. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={img('check', 'png')} hl={[{ rect: [415, 320, 1560, 160], at: 24 }, { rect: [415, 915, 1560, 220], at: 44, pill: true }]} />
        : <IPad img={img('path', 'png')} start={a} cam={[{ at: a, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: a + 20 }]} />}
    </div>
  );
};

/** Hook: the score as a chip over the photo, popping in as the line says it. */
const Score: React.FC<{ s: Scene }> = () => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 70, 16, EASE.overshoot);
  return (
    <div style={{ position: 'absolute', left: 60, top: 640, padding: '14px 40px', borderRadius: 40, background: '#fff', fontFamily: NUNITO, fontWeight: 900, fontSize: 84, color: T.ink, opacity: Math.min(1, p), transform: `scale(${0.8 + 0.2 * Math.min(1, p)})`, transformOrigin: 'left center', boxShadow: softShadow(18, { color: '#000', strength: 0.6 }) }}>
      <span style={{ color: '#e5484d' }}>8</span> / 25
    </div>
  );
};

const BUCKETS: [string, string, number][] = [['Didn\'t know it', '#7cc4ff', 0], ['Misread it', '#ffc857', 35], ['Slipped', '#ff8a8a', 64], ['Ran out of time', '#6ee7b7', 84]];
/** Pile: head 1 "Sort every miss", four bucket chips word by word on line 2, line 3 lights the first one only. */
const Buckets: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const l2 = lineAt(s, 1), l3 = lineAt(s, 2);
  const lit = ramp(fr, l3, 14, EASE.out);
  return (
    <AbsoluteFill>
      {fr < l3 ? <Head text={'Sort every *miss*.'} lang="en" size={98} accent={MATH.accent} />
        : <Sequence from={l3} layout="none"><Head text={'Only one needs\n*new* math.'} lang="en" size={98} accent={MATH.accent} /></Sequence>}
      <div style={{ position: 'absolute', left: 80, top: 620, display: 'flex', flexDirection: 'column', gap: 22 }}>
        {BUCKETS.map(([t, c, off], i) => {
          const p = ramp(fr, l2 + off, 14, EASE.overshoot);
          const k = i === 0 ? 1 + 0.08 * lit : 1;
          const o = Math.min(1, p) * (i === 0 ? 1 : 1 - 0.7 * lit);
          return (
            <div key={t} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 22, padding: '16px 38px', borderRadius: 36, background: '#fff', fontFamily: NUNITO, fontWeight: 900, fontSize: 62, color: T.ink, opacity: o, transform: `translateX(${(1 - Math.min(1, p)) * -80}px) scale(${k})`, transformOrigin: 'left center', boxShadow: softShadow(16, { color: '#000', strength: 0.5 }) }}>
              <span style={{ width: 28, height: 28, borderRadius: 14, background: c }} />{t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** End: the tagline + what the free check is + CTA. */
const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'A low score is\na *map*,\nnot a verdict.'} lang="en" size={92} accent={MATH.accent} />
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
  hook: { img: img('hook'), kb: [[1.0, 50, 65], [1.14, 45, 70]], head: "Straight A's.\n*8* out of 25?", overlay: Score },
  pile: { img: img('pile'), kb: [[1.02, 55, 60], [1.14, 60, 65]], dim: 0.25, overlay: Buckets },
  vantee: { img: img('pile'), blur: true, dim: 0.2, head: 'Find the *gaps*.\nFollow a *plan*.', overlay: AppBeat },
  payoff: { img: img('payoff'), kb: [[1.0, 50, 60], [1.12, 55, 62]], head: 'Learn the *gaps*.\nFix the *habits*.' },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'Low AMC 8\nPractice Score?\n*Sort* the Misses'} sub="A map, not a verdict." />;
/** 3:4 cover (1080x1440). */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'Low AMC 8\nPractice Score?\n*Sort* the Misses'} sub="A map, not a verdict." />;
