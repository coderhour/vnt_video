// "Screen Time Without the Daily Battles" (brief: videos/2026-11-29-battles-ipad-fight/week1-brief.md), Day 1 "Does screen time always end in a fight?"
// Parent-to-parent method short, 1080x1920, ~60 s. Family scenes are AI-generated stills (tools/gen_image.py, Gemini) with a
// slow Ken Burns, a headline per scene, line captions. EN: the method, then one Vantee beat on real app captures (the pilot's,
// fictional demo family) + end card with the App Store badge and vantee.ai. ZH (../../…-zh/short/Short.tsx, Xiaohongshu):
// the same method with a Chinese family, NO product beat, no domain or link, ends on the comment question.
// This file is the series' shared layout: makeBattles(defs, lang); the -zh short imports it.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Scene, Timeline } from '../../../lib/Explainer';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill, SFX, Sfx } from '../../../lib/Short';
import { BALOO, T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-11-29-battles-ipad-fight';
const PIANO = staticFile('brand/music/piano-reflections.mp3');
const PILOT = (f: string) => staticFile(`2026-11-23-screen-five-more-minutes/img/${f}.png`);
type Lang = 'en' | 'zh';
const GREEN = '#5dffb4';
const font = (l: Lang) => (l === 'zh' ? ZH_FONT : BALOO);

/** One scene: a still (Ken Burns from `kb[0]` to `kb[1]` = [scale, x%, y%]), a headline (`\n` breaks, `*word*` = green), an overlay. */
export type Def = { img: string; kb?: [number, number, number][]; dim?: number; blur?: boolean; head?: string; overlay?: React.FC<{ s: Scene }>; full?: React.FC<{ s: Scene }> };

const Photo: React.FC<{ src: string; len: number; kb: [number, number, number][]; dim: number; blur?: boolean; tint: string }> = ({ src, len, kb, dim, blur, tint }) => {
  const fr = useCurrentFrame();
  const p = Math.min(1, fr / Math.max(1, len));
  const [a, b] = kb;
  const z = mix(a[0], b[0], p), x = mix(a[1], b[1], p), y = mix(a[2], b[2], p);
  const inP = ramp(fr, 0, 12, EASE.out);
  return (
    <AbsoluteFill style={{ opacity: inP, overflow: 'hidden' }}>
      <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', transformOrigin: `${x}% ${y}%`, transform: `scale(${z})`, filter: blur ? 'blur(18px) brightness(0.9)' : undefined }} />
      {/* top + bottom shade so white type reads on any still */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(${tint},${0.55 + dim}) 0%, rgba(${tint},${0.15 + dim}) 34%, rgba(${tint},${dim}) 55%, rgba(${tint},${0.6 + dim}) 82%, rgba(${tint},0.85) 100%)` }} />
    </AbsoluteFill>
  );
};

/** Headline: lines rise in one by one; *word* = the accent (Vantee green by default). */
export const Head: React.FC<{ text: string; lang: Lang; size?: number; accent?: string }> = ({ text, lang, size = lang === 'zh' ? 92 : 98, accent = GREEN }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, width: 880, top: 300 }}>
      {text.split('\n').map((ln, i) => {
        const p = ramp(fr, 4 + i * 8, 20, EASE.out);
        return (
          <div key={i} style={{ fontFamily: font(lang), fontWeight: 900, fontSize: size, lineHeight: 1.12, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.55)', opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: p > 0.99 ? undefined : `blur(${(1 - p) * 10}px)` }}>
            {ln.split(/(\*[^*]+\*)/).map((w, k) => (w.startsWith('*') ? <span key={k} style={{ color: accent }}>{w.slice(1, -1)}</span> : w))}
          </div>
        );
      })}
    </div>
  );
};

/** Series header on every frame: the logo (CN render: no ".ai") + the series name. */
const Header: React.FC<{ lang: Lang; series?: string }> = ({ lang, series }) => (
  <div style={{ position: 'absolute', left: 60, top: 200, display: 'flex', alignItems: 'center', gap: 22 }}>
    <div style={{ background: '#fff', borderRadius: 999, padding: '10px 26px 16px 18px', display: 'flex' }}><BrandMark size={34} /></div>
    <span style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, fontSize: 30, fontWeight: 800, color: 'rgba(255,255,255,0.92)', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
      {series ?? (lang === 'zh' ? '屏幕时间 · 不再天天吵' : 'Screen Time Without the Daily Battles')}
    </span>
  </div>
);

/** Whole-line captions (work for Chinese too, which has no spaces to split words on). */
const LineCaptions: React.FC<{ tl: Timeline; lang: Lang }> = ({ tl, lang }) => {
  const f = useCurrentFrame();
  for (const s of tl.scenes)
    for (const l of s.lines) {
      const st = s.from + l.from;
      if (f < st || f >= st + l.frames + 6) continue;
      const o = Math.min(ramp(f, st, 5, EASE.out), 1 - ramp(f, st + l.frames, 6, EASE.smooth));
      return (
        <div style={{ position: 'absolute', left: 60, width: 860, bottom: 360, display: 'flex', justifyContent: 'center', opacity: o }}>
          <div style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, fontWeight: 900, fontSize: lang === 'zh' ? 54 : 52, lineHeight: 1.3, color: '#fff', textAlign: 'center', textWrap: 'balance', WebkitTextStroke: '10px rgba(0,0,0,0.85)', paintOrder: 'stroke fill' }}>
            {l.caption}
          </div>
        </div>
      );
    }
  return null;
};

/** `o` restyles the layout for another series (default = the Battles look): header label, headline accent, photo shade rgb. */
export const makeBattles = (defs: Record<string, Def>, lang: Lang, o: { series?: string; accent?: string; tint?: string } = {}): React.FC<{ timeline: Timeline | null }> => ({ timeline: tl }) => {
  if (!tl) return null;
  return (
    <AbsoluteFill style={{ background: '#140e08', fontFamily: NUNITO }}>
      <Audio src={PIANO} volume={0.13} />
      {tl.scenes.flatMap((s) => s.lines.map((l, k) => (
        <Sequence key={`${s.id}-${k}`} from={s.from + l.from} durationInFrames={l.frames + 15} layout="none"><Audio src={staticFile(l.file)} /></Sequence>
      )))}
      {tl.scenes.map((s, i) => {
        const d = defs[s.id];
        if (!d) return null;
        const Full = d.full, Ov = d.overlay;
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.frames + (i + 1 < tl.scenes.length ? 12 : 0)} layout="none">
            <Photo src={d.img} len={s.frames} kb={d.kb ?? [[1.02, 50, 50], [1.12, 50, 40]]} dim={d.dim ?? 0} blur={d.blur} tint={o.tint ?? '20,14,8'} />
            {i > 0 && <Sfx at={0} src={SFX.whoosh} volume={0.12} />}
            {Full ? <Full s={s} /> : <>
              {d.head && <Head text={d.head} lang={lang} accent={o.accent} />}
              {Ov && <Ov s={s} />}
            </>}
          </Sequence>
        );
      })}
      <Header lang={lang} series={o.series} />
      <LineCaptions tl={tl} lang={lang} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ overlays (shared by both languages)
export const lineAt = (s: Scene, i: number) => s.lines[Math.min(i, s.lines.length - 1)]?.from ?? 0;

/** Two chat bubbles: the parent's "time's up", the kid's "five more minutes". */
export const Bubbles: React.FC<{ s: Scene; parent: string; kid: string; lang: Lang; line?: number }> = ({ s, parent, kid, lang, line = 1 }) => {
  const fr = useCurrentFrame();
  const at = lineAt(s, line);
  const b = (t: string, k: number, isKid: boolean) => {
    const p = ramp(fr, at + k, 14, EASE.overshoot);
    return (
      <div style={{ alignSelf: isKid ? 'flex-start' : 'flex-end', opacity: Math.min(1, p), transform: `scale(${mix(0.8, 1, p)})`, transformOrigin: isKid ? 'left bottom' : 'right bottom', fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, fontWeight: 900, fontSize: 64, padding: '22px 38px', borderRadius: 40, borderBottomLeftRadius: isKid ? 8 : 40, borderBottomRightRadius: isKid ? 40 : 8, color: isKid ? T.ink : '#fff', background: isKid ? '#fff' : T.lilac, boxShadow: softShadow(14, { color: '#000', strength: 0.6 }) }}>{t}</div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 70, width: 860, top: 820, display: 'flex', flexDirection: 'column', gap: 30 }}>
      <Sfx at={at} src={SFX.click} volume={0.3} />
      <Sfx at={at + 22} src={SFX.click} volume={0.3} />
      {b(parent, 0, false)}
      {b(kid, 22, true)}
    </div>
  );
};

/** Clock pill 7:30 -> 7:45 ticking a minute at a time. */
export const Clock: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 10, Math.min(90, s.frames - 30), EASE.smooth);
  const m = 30 + Math.round(15 * p);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 860, display: 'flex', justifyContent: 'center' }}>
      {Array.from({ length: 15 }, (_, i) => <Sfx key={i} at={10 + Math.round((Math.min(90, s.frames - 30) * i) / 15)} src={SFX.click} volume={0.12} />)}
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 150, color: m >= 45 ? '#ff8a7a' : '#fff', background: 'rgba(20,14,8,0.55)', borderRadius: 999, padding: '0 60px', textShadow: '0 4px 20px rgba(0,0,0,0.5)', fontVariantNumeric: 'tabular-nums' }}>
        🕖 7:{String(m).padStart(2, '0')}
      </div>
    </div>
  );
};

/** The three questions as cards, each popping in with its narration line (lines 1..3). */
export const Three: React.FC<{ s: Scene; items: [string, string][]; lang: Lang }> = ({ s, items, lang }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90, width: 900, top: 640, display: 'flex', flexDirection: 'column', gap: 28 }}>
      {items.map(([icon, t], i) => {
        const at = lineAt(s, i + 1);
        const p = ramp(fr, at, 16, EASE.overshoot);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, background: 'rgba(255,255,255,0.95)', borderRadius: 32, padding: '26px 34px', opacity: Math.min(1, p), transform: `translateX(${(1 - p) * 80}px)`, boxShadow: softShadow(18, { color: '#000', strength: 0.5 }) }}>
            <Sfx at={at} src={SFX.click} volume={0.3} />
            <div style={{ width: 92, height: 92, borderRadius: 26, background: 'rgba(12,194,129,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54 }}>{icon}</div>
            <div style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, fontWeight: 900, fontSize: 58, color: T.ink }}>{t}</div>
          </div>
        );
      })}
    </div>
  );
};

/** The evening as a timeline: 7:00 play -> 7:25 heads-up -> 7:30 end -> shower. Steps light up across the scene. */
export const Evening: React.FC<{ s: Scene; steps: [string, string][]; lang: Lang }> = ({ s, steps, lang }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90, width: 900, top: 650, background: 'rgba(255,255,255,0.95)', borderRadius: 40, padding: '34px 40px', boxShadow: softShadow(20, { color: '#000', strength: 0.5 }), opacity: ramp(fr, 0, 14, EASE.out) }}>
      {steps.map(([time, what], i) => {
        // drawn in time order; revealed play, end, next with the first line, the heads-up (row 1) with the heads-up line
        const at = i === 1 ? lineAt(s, 1) : 8 + [0, 0, 22, 44][i];
        const p = ramp(fr, at, 16, EASE.overshoot);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30, padding: '16px 0', opacity: Math.max(0.15, Math.min(1, p)), transform: `scale(${mix(0.92, 1, Math.min(1, p))})`, transformOrigin: 'left center' }}>
            <Sfx at={at} src={SFX.click} volume={0.25} />
            <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 64, color: i === 1 ? T.lilac : T.g500, width: 190 }}>{time}</div>
            <div style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, fontWeight: 900, fontSize: 52, color: T.ink }}>{what}</div>
          </div>
        );
      })}
    </div>
  );
};

/** EN only: the real app (pilot captures): parent limits, then the kid's plan. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const swap = lineAt(s, 2); // parent limits under "You set the rules.", the kid's planner after
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 560, display: 'flex', justifyContent: 'center' }}>
      {fr < swap
        ? <IPad img={PILOT('parent-screen')} cam={[{ at: 10, x: 1800, y: 480, z: 1.9 }]} hl={[{ rect: [1450, 425, 800, 75], at: 26 }, { rect: [1450, 523, 800, 75], at: 40 }]} />
        : <IPad img={PILOT('kid-plan-dialog')} start={swap} cam={[{ at: swap, x: 1660, y: 900, z: 1.8 }]} hl={[{ rect: [1215, 700, 930, 105], at: swap + 20 }, { rect: [1215, 838, 930, 105], at: swap + 36 }]} />}
    </div>
  );
};

/** EN end card: the comment question + what Vantee is + App Store badge + vantee.ai. */
const EnEnd: React.FC<{ s: Scene }> = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={"What's harder:\nthe *limit*,\nor the *stopping*?"} lang="en" size={92} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 730, padding: '40px 40px', borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(16) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.2 }}>You set the rules.<br />Your kid <span style={{ color: T.g500 }}>plans</span> the screen time.</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
        <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 88, ...a(30) }} />
      </div>
      <CtaPill start={40} y={1200} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 70], [1.14, 40, 75]], head: 'Does screen time\nalways end\nin a *fight*?', overlay: ({ s }) => <Bubbles s={s} parent="Time's up!" kid="Just 5 more minutes!" lang="en" /> },
  loop: { img: img('watch'), kb: [[1.05, 60, 60], [1.15, 70, 65]], head: '5 minutes\nbecomes *15*.', overlay: Clock },
  turn: { img: img('plan'), kb: [[1.0, 50, 55], [1.1, 55, 60]], head: "Don't wait until\ntime's up.\nPlan it *before*." },
  three: { img: img('plan'), dim: 0.25, kb: [[1.1, 55, 60], [1.18, 55, 65]], head: 'Agree on\n*3 things*.', overlay: ({ s }) => <Three s={s} lang="en" items={[['▶️', 'When does it start?'], ['⏹️', 'When does it end?'], ['➡️', 'What happens next?']]} /> },
  example: { img: img('stop'), dim: 0.2, kb: [[1.0, 50, 60], [1.1, 45, 65]], head: 'Make the\n*next step* clear.', overlay: ({ s }) => <Evening s={s} lang="en" steps={[['7:00', 'iPad time'], ['7:25', '5-min heads-up'], ['7:30', 'iPad off'], ['7:30', 'Shower 🚿']]} /> },
  honest: { img: img('stop'), kb: [[1.1, 45, 60], [1.2, 50, 50]], head: 'Not a new\nnegotiation\n*every night*.' },
  vantee: { img: img('calm'), blur: true, dim: 0.2, head: "That's why we're\nbuilding *Vantee*.", overlay: AppBeat },
  calm: { img: img('calm'), kb: [[1.0, 50, 55], [1.12, 60, 60]], head: 'Less negotiating.\nMore *peaceful*\nevenings.' },
  end: { img: img('calm'), blur: true, dim: 0.25, full: EnEnd },
}, 'en');

/** Cover (1080x1920): the hook still, the brief's cover title + small line, the brand. */
export const BattlesCover: React.FC<{ src: string; title: string; sub: string; lang: Lang; h?: number; accent?: string; size?: number }> = ({ src, title, sub, lang, h = 1920, accent = GREEN, size = lang === 'zh' ? 124 : 112 }) => (
  <AbsoluteFill style={{ background: '#140e08', fontFamily: NUNITO }}>
    <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 60%' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,14,8,0.75) 0%, rgba(20,14,8,0.25) 45%, rgba(20,14,8,0) 60%, rgba(20,14,8,0.6) 100%)' }} />
    <div style={{ position: 'absolute', left: 60, width: 960, top: h > 1500 ? 260 : 90 }}>
      <div style={{ fontFamily: font(lang), fontWeight: 900, fontSize: size, lineHeight: 1.1, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}>
        {title.split('\n').map((l, i) => <div key={i}>{l.split(/(\*[^*]+\*)/).map((w, k) => (w.startsWith('*') ? <span key={k} style={{ color: accent }}>{w.slice(1, -1)}</span> : w))}</div>)}
      </div>
      <div style={{ marginTop: 30, display: 'inline-block', fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, fontWeight: 900, fontSize: lang === 'zh' ? 54 : 48, color: T.ink, background: '#fff', borderRadius: 20, padding: '12px 28px' }}>{sub}</div>
    </div>
    <div style={{ position: 'absolute', left: 60, bottom: h > 1500 ? 420 : 60, background: '#fff', borderRadius: 999, padding: '12px 30px 18px 22px', display: 'flex' }}><BrandMark size={44} /></div>
  </AbsoluteFill>
);
export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="en" title={'Does Screen Time\nAlways End\nin a *Fight*?'} sub="Try this before screen time starts." />;
