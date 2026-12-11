import { AbsoluteFill, Audio, Img, Sequence, getInputProps, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from './anim';
import { C } from './theme';

/** China cut (render with --props='{"cn":true}'): no domain anywhere on screen, since Xiaohongshu / WeChat Channels
 * throttle off-platform links. The logo stays, without ".ai". */
export const CN = getInputProps().cn === true;
// YouTube promo cut (render.sh <slug> - short promo -> videos/<slug>/promo/): a parents' coupon card under the CTA pill.
// ponytail: one hard-coded promo; make the text a prop when there's a second one.
export const PROMO = !CN && getInputProps().promo === true;
const TICKET: React.CSSProperties = { position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #ff8a00 0%, #ff5a36 100%)', color: '#fff', borderRadius: 28, boxShadow: '0 14px 36px rgba(255, 90, 54, 0.45)', outline: '4px dashed rgba(255,255,255,0.75)', outlineOffset: -14, fontWeight: 900, whiteSpace: 'nowrap' };
const Shine: React.FC = () => {  // a light sweep every 2 s so the eye goes to the coupon
  const f = useCurrentFrame() % 60;
  return <div style={{ position: 'absolute', top: 0, bottom: 0, width: 140, left: -200 + f * 25, background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.45), transparent)', transform: 'skewX(-20deg)' }} />;
};
const Code: React.FC<{ size: number }> = ({ size }) => (
  <span style={{ background: '#fff', color: '#ff5a36', borderRadius: 16, padding: '4px 18px', fontSize: size, letterSpacing: 2 }}>THANKS50</span>
);
/** Big coupon under the end question (lib/Challenge.tsx ShortQuestion). */
export const PromoCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...TICKET, width: 860, boxSizing: 'border-box', padding: '22px 30px', textAlign: 'center', opacity: ease(f, start, 8), transform: `scale(${pop(f, start)}) rotate(-1.5deg)` }}>
      <Shine />
      <div style={{ fontSize: 34 }}>🦃 Thanksgiving deal · AMC8 Goal Pass</div>
      <div style={{ fontSize: 66, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, margin: '6px 0' }}>
        50% OFF <Code size={54} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 800 }}>$2.50/mo · vantee.ai/math-coach · until Nov 30</div>
    </div>
  );
};
/** Slim coupon banner under the captions, from just after the hook until the end question (most viewers leave around 60%). */
export const PromoStrip: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  if (o <= 0) return null;
  const wiggle = 1 + 0.035 * Math.max(0, Math.sin(((f - from) / 90) * Math.PI * 2)) ** 8;  // a small bump every 3 s
  return (
    <div style={{ position: 'absolute', left: 60, width: 860, top: 1468, display: 'flex', justifyContent: 'center', opacity: o, transform: `scale(${pop(f, from) * wiggle})` }}>
      <div style={{ ...TICKET, padding: '14px 30px', fontSize: 38, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Shine />
        🦃 AMC8 Goal Pass 50% OFF <Code size={36} />
      </div>
    </div>
  );
};

export const GRAD = 'linear-gradient(90deg, #8a4dff 0%, #6a6cff 50%, #3c9cf6 100%)';

/** Chinese videos are watched by Chinese families abroad whose kids may prefer English: the viewer comments the keyword
 * and gets the English version (never a link or a "私信" ask: Xiaohongshu / WeChat Channels treat both as off-platform
 * steering). Shown on the zh covers (Cover.tsx) and for the first seconds of every zh explainer (Explainer.tsx). */
export const EN_HINT = { ask: '孩子想看英文版？', keyword: '英文', tail: '评论' };
export const EnHint: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.3, background: '#fff', border: `${Math.max(3, size / 12)}px solid ${C.violet}`, borderRadius: 999, padding: `${size * 0.22}px ${size * 0.7}px`, fontSize: size, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', ...style }}>
    {EN_HINT.ask}
    <span>{EN_HINT.tail}<span style={{ background: C.violet, color: '#fff', borderRadius: size * 0.3, padding: `0 ${size * 0.25}px`, margin: `0 ${size * 0.1}px` }}>「{EN_HINT.keyword}」</span></span>
  </div>
);

/** The logo lockup on one row: leaf + gradient "Vantee" + green ".ai", with the smile under "nt". Scales with `size` (font px). */
export const BrandMark: React.FC<{ size: number }> = ({ size: s }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: s / 6 }}>
    <Img src={staticFile('brand/logo.svg')} style={{ height: s * 1.55, margin: `${-s * 0.18}px ${-s * 0.24}px ${-s * 0.18}px 0` }} />
    <div style={{ position: 'relative', fontSize: s, fontWeight: 900, lineHeight: 1, letterSpacing: -s / 84 }}>
      <span style={{ background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent' }}>Vantee</span>
      {!CN && <span style={{ color: C.primary }}>.ai</span>}
      <svg width={s * 0.75} height={s * 0.24} viewBox="0 0 150 46" style={{ position: 'absolute', left: s * 1.226, top: s * 1.024 }}>
        <path d="M10 10 Q75 46 140 10" stroke="#6a6cff" strokeWidth={14} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  </div>
);

// Music-box sparkle as the card appears (Freesound CC0, see brand/sfx/FREESOUND-CREDITS.md).
const SIGNOFF_SFX = staticFile('brand/sfx/fs-817466.mp3');

/** End-of-video sign-off: a full-screen card (lockup, tagline, the video's closing words) that fades in over the scene
 * from frame `start`. Captions, chapter pill and watermark stay on top (Explainer draws them later). */
export const SignOff: React.FC<{ start: number; text?: string; tagline?: string; size?: number }> = ({ start, text = 'Keep exploring!', tagline = 'Your family AI Coach', size = 130 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg, opacity: ease(f, start, 14), alignItems: 'center', paddingTop: 250, textAlign: 'center' }}>
      <div style={fadeUp(f, start + 4)}>
        <BrandMark size={size} />
        <div style={{ fontSize: 54, fontWeight: 800, color: C.muted, marginTop: 50 }}>{tagline}</div>
        <div style={{ fontSize: 54, fontWeight: 900, color: C.ink, marginTop: 20 }}>{text}</div>
      </div>
      <Sequence from={start} layout="none">
        <Audio src={SIGNOFF_SFX} volume={0.25} />
      </Sequence>
    </AbsoluteFill>
  );
};
