// "Math Practice Without the Daily Struggle" #12: "Your child doesn't need more math problems. They need the right ones."
// AMC 8 Coach short for US parents, 1080x1920, EN only (team's script, verbatim). Layout: Reel 07's MATH look on makeBattles.
// Stills: hook.jpg / sort.jpg new (tools/gen_image.py, Reel 01 hook.jpg the reference), payoff.jpg hard-linked from Reel 07.
// App beat = real captures, one per claim: the free AMC 8 check page (Reel 07), the plan path (Reel 01), the review's
// step-by-step explanation (Reel 05). Rects / cams copied from those reels (same PNGs).
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill, SFX, Sfx } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Head, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-15-math-right-problems';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);

/** Too easy / too hard / just right: one card per line (lines 0..2); the first two fade back when the right one lands. */
const LEVELS: [string, string, string][] = [['😴', 'Too easy', '#8a8f98'], ['😵', 'Too hard', '#e0475b'], ['🎯', 'Just right', T.lilac]];
const Levels: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const last = lineAt(s, 2);
  return (
    <div style={{ position: 'absolute', left: 90, width: 900, top: 640, display: 'flex', flexDirection: 'column', gap: 28 }}>
      {LEVELS.map(([icon, t, c], i) => {
        const at = lineAt(s, i);
        const p = ramp(fr, at, 16, EASE.overshoot);
        const right = i === 2;
        const fade = right ? 1 : 1 - 0.45 * ramp(fr, last + 8, 12, EASE.out);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, background: right ? '#fff' : 'rgba(255,255,255,0.92)', borderRadius: 32, padding: '26px 34px', opacity: Math.min(1, p) * fade, transform: `translateX(${(1 - p) * 80}px) scale(${right ? 1 + 0.05 * ramp(fr, at + 6, 10, EASE.out) : 1})`, border: right ? `6px solid ${c}` : '6px solid transparent', boxShadow: softShadow(18, { color: '#000', strength: 0.5 }) }}>
            <Sfx at={at} src={SFX.click} volume={0.3} />
            <div style={{ width: 92, height: 92, borderRadius: 26, background: `${c}29`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54 }}>{icon}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: right ? c : T.ink, flex: 1 }}>{t}</div>
            {right && <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: c, opacity: ramp(fr, at + 10, 10, EASE.out) }}>✓</div>}
          </div>
        );
      })}
    </div>
  );
};

/** One real screen per claim: check page (lines 0-1) -> plan path (line 2) -> step-by-step help (line 3). */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 2), b = lineAt(s, 3);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={img('check', 'png')} hl={[{ rect: [415, 320, 1560, 160], at: lineAt(s, 1) }, { rect: [415, 915, 1560, 220], at: lineAt(s, 1) + 20, pill: true }]} />
        : fr < b
          ? <IPad img={img('path', 'png')} start={a} cam={[{ at: a, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: a + 12 }]} />
          : <IPad img={img('explain-a', 'png')} start={b} cam={[{ at: b, x: 700, y: 1010, z: 1.7 }]} hl={[{ rect: [30, 910, 2320, 160], at: b + 12 }, { rect: [30, 1080, 2320, 110], at: b + 30 }]} />}
    </div>
  );
};

/** End: the team's end screen, "Vantee AMC 8 Coach / Practice smarter." + the free check (what check.png shows) + CTA. */
const End: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 120, width: 840, top: 520, padding: 48, borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, ...a(6) }}>
        <BrandMark size={96} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 76, color: T.ink, textAlign: 'center', lineHeight: 1.1 }}>AMC 8 Coach</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 64, color: T.lilac, ...a(24) }}>Practice smarter.</div>
        <div style={{ height: 3, width: 520, background: '#eee', margin: '6px 0' }} />
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 36, color: T.sub, textAlign: 'center', lineHeight: 1.3, ...a(40) }}>Free AMC 8 skill check. No sign-up.<br />iPhone · iPad · Web</div>
      </div>
      <CtaPill start={50} y={1180} text="Free AMC 8 check at vantee.ai" />
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 60], [1.14, 55, 62]], head: 'Not *more* math\nproblems.' },
  sort: { img: img('sort'), kb: [[1.02, 50, 45], [1.12, 45, 45]], dim: 0.15, head: 'The *right* ones.', overlay: Levels },
  vantee: { img: img('hook'), blur: true, dim: 0.2, head: 'Preparing for\n*AMC 8*?', overlay: AppBeat },
  end: { img: img('payoff'), blur: true, dim: 0.25, full: End },
}, 'en', MATH);

export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" accent={MATH.accent} title={'Your Child Doesn\'t\nNeed *More*\nMath Problems'} sub="They need the right ones." />;
/** 3:4 cover (1080x1440). */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="en" h={1440} size={84} accent={MATH.accent} title={'Your Child Doesn\'t Need\n*More* Math Problems'} sub="They need the right ones." />;
