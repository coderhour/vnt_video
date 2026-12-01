// "Screen Time Without the Daily Battles" #2 (week 1, Day 3; brief: videos/2026-11-29-battles-ipad-fight/week1-brief.md):
// "Your child said goodnight. But are they really sleeping?" Bedtime phones, deep-blue night stills (tools/gen_image.py, Day 1's
// hook as the family reference). Per the brief, NO Vantee beat in either language: trust-building, ends on the comment question.
// Layout: Day 1's makeBattles; the -zh short imports the overlays below.
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { SFX, Sfx } from '../../../lib/Short';
import { BALOO, T } from '../../2026-11-18-brand-film-90s/film';
import { BattlesCover, Head, Three, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-11-30-battles-bedtime-phone';
type Lang = 'en' | 'zh';
const zf = (l: Lang) => (l === 'zh' ? ZH_FONT : NUNITO);

/** A clock pill that pops in: "11:30 PM". */
export const Late: React.FC<{ s: Scene; t: string }> = ({ t }) => {
  const p = ramp(useCurrentFrame(), 8, 16, EASE.overshoot);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 860, display: 'flex', justifyContent: 'center' }}>
      <Sfx at={8} src={SFX.click} volume={0.3} />
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 140, color: '#9fc4ff', background: 'rgba(6,12,30,0.6)', borderRadius: 999, padding: '0 60px', opacity: Math.min(1, p), transform: `scale(${0.8 + 0.2 * Math.min(1, p)})`, fontVariantNumeric: 'tabular-nums' }}>🌙 {t}</div>
    </div>
  );
};

/** The AAP advice as two lines on a white card, with the source. */
export const Aap: React.FC<{ s: Scene; rows: [string, string][]; src: string; lang: Lang }> = ({ rows, src, lang }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90, width: 900, top: 700, background: 'rgba(255,255,255,0.95)', borderRadius: 40, padding: '34px 40px', boxShadow: softShadow(20, { color: '#000', strength: 0.5 }), opacity: ramp(fr, 0, 14, EASE.out) }}>
      {rows.map(([icon, t], i) => {
        const p = ramp(fr, 20 + i * 40, 16, EASE.overshoot);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '14px 0', opacity: Math.min(1, p) }}>
            <Sfx at={20 + i * 40} src={SFX.click} volume={0.25} />
            <div style={{ fontSize: 60 }}>{icon}</div>
            <div style={{ fontFamily: zf(lang), fontWeight: 900, fontSize: 50, color: T.ink, lineHeight: 1.2 }}>{t}</div>
          </div>
        );
      })}
      <div style={{ fontFamily: zf(lang), fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 10 }}>{src}</div>
    </div>
  );
};

/** End: the comment question, big, and a pointer to the comments. */
export const AskEnd: React.FC<{ q: string; cta: string; lang: Lang }> = ({ q, cta, lang }) => {
  const p = ramp(useCurrentFrame(), 30, 16, EASE.overshoot);
  return (
    <AbsoluteFill>
      <Head text={q} lang={lang} size={lang === 'zh' ? 96 : 100} />
      <div style={{ position: 'absolute', left: 70, top: 980, fontFamily: zf(lang), fontWeight: 900, fontSize: 60, color: T.ink, background: '#fff', borderRadius: 999, padding: '18px 44px', opacity: Math.min(1, p), transform: `scale(${0.85 + 0.15 * Math.min(1, p)})` }}>{cta}</div>
    </AbsoluteFill>
  );
};

const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
export const Short = makeBattles({
  hook: { img: img('night'), kb: [[1.0, 50, 50], [1.12, 45, 45]], head: 'Your child said\n*goodnight*.' },
  late: { img: img('bed'), kb: [[1.0, 50, 60], [1.15, 55, 65]], head: 'But are they\nreally *sleeping*?', overlay: ({ s }) => <Late s={s} t="11:30 PM" /> },
  morning: { img: img('morning'), kb: [[1.0, 40, 60], [1.1, 35, 60]], head: 'Then the\n*morning* comes.' },
  blame: { img: img('morning'), dim: 0.15, kb: [[1.1, 35, 60], [1.2, 60, 35]], head: 'Is it really about\n*self-control*?' },
  turn: { img: img('charge'), kb: [[1.0, 50, 60], [1.1, 50, 70]], head: 'Change the\n*environment*.' },
  aap: { img: img('charge'), dim: 0.25, kb: [[1.1, 50, 70], [1.18, 45, 70]], head: 'What pediatricians\n*recommend*', overlay: ({ s }) => <Aap s={s} lang="en" src="Source: American Academy of Pediatrics, HealthyChildren.org" rows={[['⏰', 'Screens off 1 hour before bed'], ['🛏️', 'Devices out of the bedroom']]} /> },
  three: { img: img('charge'), dim: 0.3, kb: [[1.18, 45, 70], [1.25, 50, 60]], head: '3 simple\n*family rules*', overlay: ({ s }) => <Three s={s} lang="en" items={[['⏰', 'A regular cutoff time'], ['🔌', 'Charge outside the bedroom'], ['👨‍👦', 'Parents too']]} /> },
  calm: { img: img('read'), kb: [[1.0, 55, 60], [1.12, 60, 65]], head: 'Not more willpower.\nA better\n*environment*.' },
  end: { img: img('read'), blur: true, dim: 0.25, full: () => <AskEnd lang="en" q={"What's your\nfamily's *bedtime*\n*phone rule*?"} cta="Tell us in the comments 👇" /> },
}, 'en');

export const ShortCover: React.FC = () => <BattlesCover src={img('bed')} lang="en" title={'Your Child Said\nGoodnight.\nBut Are They\n*Really Asleep*?'} sub="Should phones stay out of bedrooms?" />;
