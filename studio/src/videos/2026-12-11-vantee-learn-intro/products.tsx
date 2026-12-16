// Shared scenes for the three product-page videos (vnt /vantee-learn, /vantee-day, /vantee-clubs, the "Play video" button
// on each page's 16:9 hero picture). Each video follows its page's own sections and copy (vnt openspec specs
// vantee-{learn,day,clubs}-landing): hero picture -> the page's steps -> its CTA. Film system: brand-film-90s/film.tsx.
// Opening frame = the page's hero picture, full bleed, so the video starts on what sat under the play button.
// Real app screens: Learn = current Quiz Challenge + skill check report (tools/screen_demo/shots/learn-intro.mjs); Day = fresh Day-host captures (tools/screen_demo/shots/day-intro.*).
// Clubs isn't built: mock cards, each marked "Example" (the page itself says "Examples of activities…").
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { NUNITO } from '../../lib/fonts';
import type { Scene, Timeline } from '../../lib/Explainer';
import { EASE, mix, ramp, softShadow } from '../2026-11-06-vantee-intro/polish';
import { BALOO, T, Words, type Seg } from '../2026-11-18-brand-film-90s/film';

export type VP = { s: Scene };

/** One view per device: the iPad layout, or `phone` in a portrait (iPhone App Store) frame. */
export const byDevice = (pad: React.FC<VP>, phone: React.FC<VP>): React.FC<VP> => (p) => {
  const { width, height } = useVideoConfig();
  const V = height > width ? phone : pad;
  return <V {...p} />;
};

/** App Store preview cut (`APP` export, Root.tsx): no voice, scene lengths in seconds; one silent line per scene so atL() still times the views. */
export const appTimeline = (scenes: [string, number][]): Timeline => {
  let from = 0;
  const out = scenes.map(([id, sec]) => {
    const frames = Math.round(sec * 30);
    const s: Scene = { id, kind: 'film', chapter: null, from, frames, lines: [{ text: '', caption: '', file: '', from: 0, frames }] };
    from += frames;
    return s;
  });
  return { fps: 30, durationInFrames: from, scenes: out };
};
export const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];
export const pic = (slug: string) => (f: string) => staticFile(`${slug}/img/${f}`);
const card = (strength = 0.7): React.CSSProperties => ({ background: '#fff', borderRadius: 28, boxShadow: `${softShadow(30, { color: '#05472f', strength })}, 0 0 0 1px rgba(5,71,47,0.06)` });
const pop = (fr: number, at: number) => ramp(fr, at, 22, EASE.overshoot);

/** The page's hero picture, full bleed with a slow push-in; the product card (icon, name, pill, headline) slides up over it. */
export const Hero: React.FC<{ img: string; icon: string; name: string; pill: string; head: Seg[]; at?: number; bottom?: number }> = ({ img, icon, name, pill, head, at = 20, bottom = 80 }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, at, 26, EASE.out);
  return (
    <AbsoluteFill>
      <Img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + fr * 0.0006})`, transformOrigin: '60% 40%' }} />
      <div style={{ position: 'absolute', left: 80, bottom, padding: '34px 48px 40px', borderRadius: 36, background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(6px)', boxShadow: softShadow(30, { color: '#05472f', strength: 0.6 }), opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 22 }}>
          <Img src={icon} style={{ width: 64, height: 64, borderRadius: 16 }} />
          <span style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 46, color: T.ink }}>{name}</span>
          <span style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 26, color: T.lilac, background: 'rgba(123,97,255,0.12)', padding: '6px 20px', borderRadius: 999 }}>{pill}</span>
        </div>
        <Words segs={head} start={at + 8} size={80} maxWidth={820} />
      </div>
    </AbsoluteFill>
  );
};

/** Picture cards in a row (the page's goal / activity cards), popping in one by one from `at`. */
export const Cards: React.FC<{ items: { img: string; title: string; sub?: string }[]; at?: number; w?: number; gap?: number; ratio?: number }> = ({ items, at = 10, w = 280, gap = 26, ratio = 933 / 760 }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap }}>
      {items.map((it, i) => {
        const p = pop(fr, at + i * 9);
        return (
          <div key={i} style={{ ...card(), width: w, overflow: 'hidden', opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 60}px)` }}>
            <Img src={it.img} style={{ width: w, height: Math.round(w * ratio * 0.72), objectFit: 'cover', display: 'block' }} />
            <div style={{ padding: '18px 22px 22px' }}>
              <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 27, color: T.ink, lineHeight: 1.2 }}>{it.title}</div>
              {it.sub && <div style={{ fontFamily: NUNITO, fontWeight: 700, fontSize: 21, color: T.sub, marginTop: 6, lineHeight: 1.3 }}>{it.sub}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Small "Example" tag: Clubs and sample cards are illustrations, not shipped screens. */
export const Example: React.FC<{ text?: string }> = ({ text = 'Example' }) => (
  <span style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 20, color: T.sub, background: '#f1f2f6', padding: '4px 14px', borderRadius: 999 }}>{text}</span>
);

/** A white mock card that pops in. */
export const Mock: React.FC<{ w?: number; at?: number; children: React.ReactNode; tag?: string }> = ({ w = 820, at = 6, children, tag = 'Example' }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, at, 24, EASE.out);
  return (
    <div style={{ ...card(0.9), width: w, padding: '34px 40px', position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>
      {tag && <div style={{ position: 'absolute', right: 26, top: 24 }}><Example text={tag} /></div>}
      {children}
    </div>
  );
};

/** One row in a mock list (avatar dot, title, sub, right-side chip), popping in at `at`. */
export const Row: React.FC<{ at: number; dot: string; title: string; sub?: string; chip?: React.ReactNode }> = ({ at, dot, title, sub, chip }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, at, 18, EASE.out);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 0', borderTop: '1px solid #eef0f4', opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>
      <div style={{ width: 56, height: 56, borderRadius: 28, background: dot, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 24, color: '#fff' }}>{title[0]}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 28, color: T.ink }}>{title}</div>
        {sub && <div style={{ fontFamily: NUNITO, fontWeight: 700, fontSize: 23, color: T.sub, marginTop: 2, lineHeight: 1.3 }}>{sub}</div>}
      </div>
      {chip}
    </div>
  );
};
export const Chip: React.FC<{ text: string; color?: string; bg?: string }> = ({ text, color = T.g800, bg = 'rgba(12,194,129,0.14)' }) => (
  <span style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 21, color, background: bg, padding: '6px 16px', borderRadius: 999, whiteSpace: 'nowrap' }}>{text}</span>
);
export const MockTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 40, color: T.ink, marginBottom: 14 }}>{children}</div>
);

/** End card: product icon + name, the page headline, the page's CTA as a pill, and one small line. */
export const ProductEnd: React.FC<{ icon: string; name: string; head: Seg[]; cta?: string; line?: string; ctaBg?: string }> = ({ icon, name, head, cta, line, ctaBg = T.g500 }) => {
  const fr = useCurrentFrame();
  const a = ramp(fr, 0, 24, EASE.out), c = pop(fr, 40), l = ramp(fr, 52, 20, EASE.out);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 30, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
        <Img src={icon} style={{ width: 96, height: 96, borderRadius: 24, boxShadow: softShadow(20, { color: '#05472f', strength: 0.5 }) }} />
        <span style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 72, color: T.ink }}>{name}</span>
      </div>
      <Words segs={head} start={12} size={92} align="center" maxWidth={1500} />
      {cta && <div style={{ marginTop: 50, fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: '#fff', background: ctaBg, padding: '22px 56px', borderRadius: 999, opacity: Math.min(1, c), transform: `scale(${mix(0.85, 1, Math.min(1, c))})`, boxShadow: softShadow(24, { color: '#05472f', strength: 0.6 }) }}>{cta}</div>}
      {line && <div style={{ marginTop: 28, fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub, opacity: l }}>{line}</div>}
    </AbsoluteFill>
  );
};
