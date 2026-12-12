// "Math Practice Without the Daily Struggle" #12: "Ten right answers, or one mistake understood?" A discussion reel for parents
// (no black-and-white answer): repeating what's known has a job (spaced review, automatic facts), one mistake worked through
// teaches a lot, and when to practice more vs slow down. Research on screen as small source lines (Rohrer & Taylor 2006,
// Metcalfe 2017, National Math Advisory Panel 2008). AI family stills (tools/gen_image.py, Reel 01 hook.jpg the reference);
// the Vantee beat = real captures from Reels 01 / 04 (answer review "The idea", "Missed questions come back the next day").
// The -zh cut (Xiaohongshu, method only, Chinese family) imports Versus / Card from here.
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill, SFX, Sfx } from '../../../lib/Short';
import { BALOO, T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Bubbles, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-11-math-ten-right-one-wrong';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
type Lang = 'en' | 'zh';
const zf = (l: Lang) => (l === 'zh' ? ZH_FONT : NUNITO);

/** "10 ✓" vs "1 ✗ → 💡": two cards popping in with the question line, a "?" between them. */
export const Versus: React.FC<{ s: Scene; lang: Lang; a: string; b: string; line?: number }> = ({ s, lang, a, b, line = 0 }) => {
  const fr = useCurrentFrame();
  const t0 = lineAt(s, line);
  const card = (big: React.ReactNode, sub: string, at: number) => {
    const p = Math.min(1, ramp(fr, at, 16, EASE.overshoot));
    return (
      <div style={{ flex: 1, background: 'rgba(255,255,255,0.95)', borderRadius: 36, padding: '28px 20px', textAlign: 'center', opacity: p, transform: `scale(${mix(0.85, 1, p)})`, boxShadow: softShadow(18, { color: '#000', strength: 0.5 }) }}>
        <Sfx at={at} src={SFX.click} volume={0.3} />
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 96, color: T.ink, lineHeight: 1.1 }}>{big}</div>
        <div style={{ fontFamily: zf(lang), fontWeight: 900, fontSize: lang === 'zh' ? 40 : 36, color: T.sub, lineHeight: 1.25, marginTop: 8 }}>{sub}</div>
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 70, width: 940, top: 760, display: 'flex', gap: 24, alignItems: 'center' }}>
      {card(<>10 <span style={{ color: '#22a06b' }}>✓</span></>, a, t0 + 10)}
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 90, color: '#fff', opacity: ramp(fr, t0 + 40, 12, EASE.out), textShadow: '0 4px 16px rgba(0,0,0,0.6)' }}>?</div>
      {card(<>1 <span style={{ color: '#e5484d' }}>✗</span>→💡</>, b, t0 + 50)}
    </div>
  );
};

/** A white card of rows, each appearing with its narration line, and a small source line under them. */
export const Card: React.FC<{ s: Scene; lang: Lang; rows: [string, string, number][]; src?: string; top?: number }> = ({ s, lang, rows, src, top = 720 }) => {
  const fr = useCurrentFrame();
  const first = lineAt(s, Math.min(...rows.map((r) => r[2])));
  return (
    <div style={{ position: 'absolute', left: 80, width: 920, top, background: 'rgba(255,255,255,0.95)', borderRadius: 40, padding: '30px 40px', boxShadow: softShadow(20, { color: '#000', strength: 0.5 }), opacity: ramp(fr, first, 14, EASE.out) }}>
      {rows.map(([icon, t, line], i) => {
        const at = lineAt(s, line) + 8 + 18 * rows.slice(0, i).filter((r) => r[2] === line).length;
        if (fr < at - 2) return null; // ponytail: rows appear as they're said, so the card grows instead of showing blank space
        const p = Math.min(1, ramp(fr, at, 16, EASE.overshoot));
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '12px 0', opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
            <Sfx at={at} src={SFX.click} volume={0.25} />
            <div style={{ fontSize: 56, width: 76, textAlign: 'center' }}>{icon}</div>
            <div style={{ fontFamily: zf(lang), fontWeight: 900, fontSize: lang === 'zh' ? 46 : 44, color: T.ink, lineHeight: 1.22 }}>{t}</div>
          </div>
        );
      })}
      {src && <div style={{ fontFamily: zf(lang), fontWeight: 800, fontSize: 26, color: T.sub, marginTop: 8 }}>{src}</div>}
    </div>
  );
};

/** The answer review's "The idea" box for a missed question, then "Missed questions come back the next day." */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 1);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 700, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={staticFile('2026-12-01-math-got-it-yesterday/img/review.png')} cam={[{ at: 6, x: 545, y: 900, z: 2.2 }]} hl={[{ rect: [42, 934, 2280, 104], at: 30 }]} />
        : <IPad img={staticFile('2026-12-01-math-plan-workbook/img/how.png')} start={a} cam={[{ at: a, x: 700, y: 900, z: 1.6 }]} hl={[{ rect: [80, 890, 1110, 140], at: a + 16 }]} />}
    </div>
  );
};

const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Practice and\nunderstanding do\n*different jobs*.'} lang="en" size={90} accent={MATH.accent} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 800, padding: 40, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(20) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.25 }}>The idea behind every miss.<br />Missed questions come back.<br /><span style={{ color: T.lilac }}>Which does your kid need more?</span></div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
      </div>
      <CtaPill start={40} y={1270} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 60], [1.12, 50, 66]], head: '20 problems.\nAll *correct*.', overlay: ({ s }) => <Bubbles s={s} parent="Done already?" kid="Easy!" lang="en" /> },
  question: { img: img('stuck'), dim: 0.3, kb: [[1.0, 50, 50], [1.1, 55, 50]], head: 'What\'s worth\n*more*?', overlay: ({ s }) => <Versus s={s} lang="en" a="she already knows" b="she truly understands" /> },
  known: { img: img('both'), dim: 0.3, kb: [[1.0, 50, 60], [1.12, 50, 64]], head: 'Review isn\'t\n*wasted*.', overlay: ({ s }) => <Card s={s} lang="en" rows={[['📅', 'Spread over days: skills stay', 1], ['📚', 'Piled into one sitting: little extra gain 4 weeks later', 2]]} src="Rohrer & Taylor (2006), a math practice study with college students" /> },
  mistake: { img: img('aha'), dim: 0.25, kb: [[1.0, 50, 55], [1.12, 45, 55]], head: 'A mistake\ncan *teach more*.', overlay: ({ s }) => <Card s={s} lang="en" rows={[['💡', 'Mistake + working out why', 0], ['✗', 'A red X alone: very little', 1]]} src="Metcalfe (2017), “Learning from Errors”, Annual Review of Psychology" /> },
  when: { img: img('stuck'), dim: 0.35, kb: [[1.1, 55, 50], [1.2, 50, 55]], head: 'More practice,\nor *less*?', overlay: ({ s }) => <Card s={s} lang="en" rows={[['🔁', 'Practice more: a new skill, facts that must be automatic (times tables)', 1], ['🐢', 'Slow down: the same mistake keeps coming back', 2]]} src="Automatic facts: National Mathematics Advisory Panel (2008)" /> },
  vantee: { img: img('aha'), blur: true, dim: 0.2, head: 'Understand it.\nThen *try again*.', overlay: AppBeat },
  end: { img: img('both'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

const TITLE = 'Ten Right\nAnswers, or\nOne Mistake\n*Understood*?';
export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={TITLE} sub="Practice and understanding do different jobs." />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'Ten Right Answers,\nor One Mistake\n*Understood*?'} sub="Practice and understanding do different jobs." />;
