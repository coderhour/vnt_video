// Shared scene library for the three Vantee brand films (90 s brand film, 45 s onboarding, 25 s trailer).
// Brief: /tmp/video_script (01–05); as built + truth notes: videos/2026-11-18-brand-film-90s/asset-audit.md.
// Every product screen is a real 2x capture of the fictional demo family (Sarah, Leo, Mia; friend family Priya, Ava),
// reused from the booth video (public/2026-11-06-vantee-intro/tex). No family footage exists, so family moments are
// type + illustration (speech bubbles, path), never fake people or fake UI.
// Each film = a timeline (tts.py) + a map scene id -> Def. Landscape and portrait are laid out separately (`v`), not cropped.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadBaloo } from '@remotion/google-fonts/Baloo2';
import { loadFont as loadCaveat } from '@remotion/google-fonts/Caveat';
import { NUNITO } from '../../lib/fonts';
import type { Scene, Timeline } from '../../lib/Explainer';
import { CtaPill, WordCaptions } from '../../lib/Short';
import { BrandMark } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { EASE, mix, ramp, softShadow, innerHighlight } from '../2026-11-06-vantee-intro/polish';

export const { fontFamily: BALOO } = loadBaloo('normal', { weights: ['700', '800'], subsets: ['latin'] });
const { fontFamily: CAVEAT } = loadCaveat('normal', { weights: ['600', '700'], subsets: ['latin'] });
const BOOTH = '2026-11-06-vantee-intro';
// card:*.png = UI states rebuilt from the app's own markup + compiled CSS (asset-audit.md); a path with '/' = any public file; else a booth capture
const tex = (p: string) => (p.startsWith('card:') ? staticFile(`2026-11-18-brand-film-90s/img/${p.slice(5)}`) : p.includes('/') ? staticFile(p) : staticFile(`${BOOTH}/tex/${p}`));
const img = (p: string) => staticFile(`${BOOTH}/img/${p}`);
const props = getInputProps() as { bgm?: boolean; captions?: boolean };

// Soft Garden tokens (vnt landing page): Baloo 2 / Nunito, green 500 / 800, ink, sub, lilac
export const T = { g500: '#0cc281', g800: '#05472f', ink: '#191936', sub: '#515469', lilac: '#7b61ff', lilacSoft: 'rgba(123,97,255,0.10)', cream: '#fffaf0' };

// Shorts mode: the platform UI covers the top ~200 px, the right ~160 px and the bottom ~360 px (lib/Short.tsx SAFE)
const ShortCtx = React.createContext(false);
const BadgeCtx = React.createContext(false); // a series header (logo + badge) sits at the top: headlines move down
export const useV = () => {
  const { width, height } = useVideoConfig();
  return { v: height > width, W: width, H: height };
};
/** Frame (scene-relative) where line i starts, plus t of its length. Missing lines clamp to the scene end. */
export const atL = (s: Scene, i: number, t = 0) => {
  const l = s.lines[Math.min(i, s.lines.length - 1)];
  return l ? l.from + Math.round(l.frames * t) : 0;
};

// ------------------------------------------------------------------ primitives
export const Backdrop: React.FC = () => {
  const fr = useCurrentFrame();
  const { W, H } = useV();
  const drift = Math.sin(fr / 240) * 12;
  const st: React.CSSProperties = { position: 'absolute', left: -30, top: -30, width: W + 60, height: H + 60, objectFit: 'cover' };
  return (
    <AbsoluteFill style={{ background: '#fbfaff' }}>
      <Img src={img('page_bg.webp')} style={{ ...st, transform: `translateX(${drift}px)` }} />
      <Img src={img('hero_bg.webp')} style={{ ...st, opacity: 0.9, transform: `translateX(${-drift}px)` }} />
    </AbsoluteFill>
  );
};

export type Seg = string | { t: string; accent?: boolean };
/** blur-slide: words rise out of focus one by one. */
export const Words: React.FC<{ segs: Seg[]; start: number; size: number; color?: string; gap?: number; dur?: number; weight?: number; font?: string; align?: 'left' | 'center'; lineHeight?: number; maxWidth?: number }> = ({
  segs, start, size, color = T.g800, gap = 4, dur = 22, weight = 800, font = BALOO, align = 'left', lineHeight = 1.12, maxWidth,
}) => {
  const fr = useCurrentFrame();
  const words: { w: string; accent: boolean; br: boolean }[] = [];
  for (const s of segs) {
    const seg = typeof s === 'string' ? { t: s } : s;
    if (seg.t === '\n') { words.push({ w: '', accent: false, br: true }); continue; }
    for (const w of seg.t.split(' ').filter(Boolean)) words.push({ w, accent: !!seg.accent, br: false });
  }
  let i = 0;
  return (
    <div style={{ fontFamily: font, fontWeight: weight, fontSize: size, lineHeight, color, letterSpacing: font === BALOO ? '-0.01em' : 0, textAlign: align, maxWidth, display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', justifyContent: align === 'center' ? 'center' : 'flex-start' }}>
      {words.map((w, k) => {
        if (w.br) return <div key={k} style={{ flexBasis: '100%', height: 0 }} />;
        const p = ramp(fr, start + i++ * gap, dur, EASE.out);
        return (
          <span key={k} style={{ display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * size * 0.38).toFixed(2)}px)`, filter: p > 0.999 ? undefined : `blur(${((1 - p) * Math.min(18, size * 0.2)).toFixed(2)}px)`, color: w.accent ? T.g500 : undefined }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

const Kicker: React.FC<{ text: string; start: number }> = ({ text, start }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, start, 18, EASE.out);
  return (
    <div style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, fontFamily: NUNITO, fontWeight: 800, fontSize: 30, letterSpacing: '0.04em', color: T.lilac, background: T.lilacSoft, padding: '10px 26px', borderRadius: 999, marginBottom: 26 }}>
      {text}
    </div>
  );
};

/** A crop of a real page capture in a white card. crop = [x, y, w, h] in texture px (3840-wide 2x captures). */
export type Crop = [number, number, number, number];
type Hl = { rect: Crop; at: number; pill?: boolean };
export const Screen: React.FC<{ src: string; crop: Crop; to?: Crop; panFrom?: number; panLen?: number; width: number; start?: number; hl?: Hl[]; out?: number; texW?: number }> = ({
  src, crop, to, panFrom = 40, panLen = 60, width, start = 0, hl = [], out, texW = 3840,
}) => {
  const fr = useCurrentFrame();
  const inP = ramp(fr, start, 26, EASE.out);
  const outP = out === undefined ? 0 : ramp(fr, out, 14, EASE.exit);
  const pan = to ? ramp(fr, panFrom, panLen, EASE.smooth) : 0;
  const c = to ? (crop.map((x, i) => mix(x, to[i], pan)) as Crop) : crop;
  const s = width / crop[2];
  const h = Math.round(crop[3] * s);
  const dy = Math.round((1 - inP) * 50 - outP * 30);
  return (
    <div style={{ width, height: h, opacity: inP * (1 - outP), filter: inP > 0.99 && outP < 0.01 ? undefined : `blur(${((1 - inP) * 10 + outP * 8).toFixed(2)}px)` }}>
      <div style={{ width, height: h, transform: dy ? `translateY(${dy}px)` : undefined, borderRadius: 30, overflow: 'hidden', background: '#fff', boxShadow: `${innerHighlight(0.9)}, ${softShadow(36, { color: '#05472f', strength: 0.9 })}, 0 0 0 1px rgba(5,71,47,0.06)`, position: 'relative' }}>
        <Img src={tex(src)} style={{ position: 'absolute', left: -Math.round(c[0] * s), top: -Math.round(c[1] * s), width: Math.round(texW * s), maxWidth: 'none' }} />
        {hl.map((r, k) => {
          const p = ramp(fr, r.at, 16, EASE.overshoot);
          if (p <= 0) return null;
          const [x, y, w, hh] = r.rect;
          return <div key={k} style={{ position: 'absolute', left: (x - c[0]) * s - 6, top: (y - c[1]) * s - 6, width: w * s + 12, height: hh * s + 12, borderRadius: r.pill ? 999 : 16, border: `4px solid ${T.g500}`, boxShadow: `0 0 0 ${10 * p}px rgba(12,194,129,0.16)`, opacity: Math.min(1, p), transform: `scale(${mix(1.08, 1, p)})` }} />;
        })}
      </div>
    </div>
  );
};

/** Items shown one after another in one slot (each from `at` until the next item's `at`). */
export const Swap: React.FC<{ items: { at: number; node: React.ReactNode }[] }> = ({ items }) => (
  <div style={{ position: 'relative', display: 'grid' }}>
    {items.map((it, k) => (
      <Sequence key={k} from={it.at} durationInFrames={k + 1 < items.length ? items[k + 1].at - it.at : undefined} layout="none">
        <div style={{ gridArea: '1 / 1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{it.node}</div>
      </Sequence>
    ))}
  </div>
);
/** Screen that fades out just before the next Swap item comes in. */
export const outBefore = (next: number) => next - 14;

export const Mascot: React.FC<{ start: number; size: number; style?: React.CSSProperties }> = ({ start, size, style }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, start, 30, EASE.overshoot);
  const bob = Math.sin((fr - start) / 18) * 8;
  return <Img src={img('Vantee_avatar_point2x.png')} style={{ width: size, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60 + bob}px) scale(${mix(0.8, 1, p)})`, filter: 'drop-shadow(0 30px 40px rgba(123,97,255,.25))', ...style }} />;
};

/** Caption (kicker + headline + sub) beside (landscape) or above (portrait) the visual. */
const Layout: React.FC<{ kicker?: string; head: Seg[]; size?: number; sub?: string; children?: React.ReactNode; center?: boolean; at0?: boolean }> = ({ kicker, head, size, sub, children, center, at0 }) => {
  const d = at0 ? -60 : 0; // at0: already on screen at the scene's first frame (a film's opening frame / thumbnail)
  const { v, W, H } = useV();
  const tall = !v && H / W > 0.7; // 4:3 (the iPad App Store preview): text on top, the view big below
  const mid = v || center || tall;
  const short = React.useContext(ShortCtx);
  const badged = React.useContext(BadgeCtx);
  const cap = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: mid ? 'center' : 'flex-start' }}>
      {kicker && <Kicker text={kicker} start={4 + d} />}
      <Words segs={head} start={8 + d} size={size ?? (v ? 104 : 92)} align={mid ? 'center' : 'left'} maxWidth={v ? 960 : center || tall ? 1500 : 720} />
      {sub && <div style={{ marginTop: 24 }}><Words segs={[sub]} start={26 + d} size={v ? 38 : 34} weight={700} font={NUNITO} color={T.sub} gap={2} dur={20} lineHeight={1.36} align={mid ? 'center' : 'left'} maxWidth={v ? 900 : tall ? 1500 : 720} /></div>}
    </div>
  );
  if (!children) return <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>{cap}</AbsoluteFill>;
  if (v && short)
    return (
      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 50, width: 870, top: badged ? 310 : 250, display: 'flex', justifyContent: 'center' }}>{cap}</div>
        <div style={{ position: 'absolute', left: 50, width: 870, top: 600, height: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: 'scale(0.8)' }}>{children}</div>
        </div>
      </AbsoluteFill>
    );
  if (tall)
    return (
      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 100, right: 100, top: 60, display: 'flex', justifyContent: 'center' }}>{cap}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 470, bottom: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: 'scale(1.35)' }}>{children}</div>
        </div>
      </AbsoluteFill>
    );
  if (v)
    return (
      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 60, right: 60, top: 200, display: 'flex', justifyContent: 'center' }}>{cap}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 600, bottom: 230, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 130, top: 0, bottom: 0, width: 740, display: 'flex', alignItems: 'center' }}>{cap}</div>
      <div style={{ position: 'absolute', left: 900, right: 90, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ visuals (each gets its scene for line timing)
type VP = { s: Scene };

/** FamilyReminderLoop: the same two lines, again and again, while the clock moves on. No people, no blame. */
const BUBBLES: { t: string; kid: boolean }[] = [
  { t: 'Time for homework?', kid: false },
  { t: 'Just a minute!', kid: true },
  { t: 'Did you start yet?', kid: false },
  { t: 'In a minute…', kid: true },
  { t: 'Remember your reading?', kid: false },
];
const CLOCK = ['4:00', '4:20', '4:45', '5:10', '5:30'];
export const ReminderLoop: React.FC<VP & { every?: number }> = ({ every = 34 }) => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const n = Math.min(BUBBLES.length, Math.floor(fr / every) + 1);
  const w = v ? 860 : 760;
  return (
    <div style={{ width: w, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 800, fontSize: 34, color: T.sub, background: '#fff', borderRadius: 999, padding: '8px 26px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10 }}>
        🕓 {CLOCK[n - 1]} PM
      </div>
      {BUBBLES.slice(0, n).map((b, i) => {
        const p = ramp(fr, i * every, 18, EASE.overshoot);
        const old = n - 1 - i; // older bubbles fade back
        return (
          <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: w * 0.78, opacity: Math.min(1, p) * (1 - Math.min(0.55, old * 0.14)), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.9, 1, p)})`, transformOrigin: b.kid ? 'left bottom' : 'right bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 700, fontSize: v ? 46 : 42, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '20px 32px', borderRadius: 34, borderBottomLeftRadius: b.kid ? 8 : 34, borderBottomRightRadius: b.kid ? 34 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>
              {b.t}
            </div>
            <div style={{ fontFamily: NUNITO, fontWeight: 700, fontSize: 24, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? 'Kid' : 'Parent'}</div>
          </div>
        );
      })}
    </div>
  );
};

/** BridgeGrowthPath: a to-do list folds into small steps on a path; the mascot walks it with the kid's star. */
const TODO = ['Math practice', 'Reading', 'Screen time'];
export const BridgePath: React.FC<VP & { len?: number }> = ({ len = 150 }) => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const W = v ? 900 : 860, H = v ? 760 : 620;
  const morph = ramp(fr, 8, 30, EASE.smooth);
  const N = 5;
  const pts = Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    return v ? { x: W * (0.2 + 0.6 * (i % 2)), y: H * (0.92 - 0.84 * t) } : { x: W * (0.06 + 0.88 * t), y: H * (0.82 - 0.6 * t) + Math.sin(t * Math.PI) * -30 };
  });
  const d = pts.map((p, i) => (i ? `L ${p.x} ${p.y}` : `M ${p.x} ${p.y}`)).join(' ');
  const draw = ramp(fr, 30, Math.max(40, len - 60), EASE.smooth);
  const lit = draw * (N - 1);
  const cur = Math.min(N - 1, lit);
  const k = Math.floor(cur), u = cur - k;
  const pos = k >= N - 1 ? pts[N - 1] : { x: mix(pts[k].x, pts[k + 1].x, u), y: mix(pts[k].y, pts[k + 1].y, u) };
  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      {/* the list, collapsing into the first nodes */}
      {TODO.map((t, i) => {
        const x = mix(v ? 90 : 60, pts[i].x - 160, morph), y = mix(60 + i * 96, pts[i].y - 130, morph);
        return (
          <div key={t} style={{ position: 'absolute', left: x, top: y, width: 320, opacity: 1 - ramp(fr, 18 + i * 5, 14, EASE.smooth), fontFamily: NUNITO, fontWeight: 700, fontSize: 36, color: T.ink, background: '#fff', borderRadius: 22, padding: '16px 24px', boxShadow: softShadow(12, { color: '#05472f' }) }}>
            ☐ {t}
          </div>
        );
      })}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <path d={d} fill="none" stroke="rgba(5,71,47,0.12)" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={T.g500} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        {pts.map((p, i) => {
          const on = ramp(lit, i - 0.05, 0.25, EASE.overshoot);
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={30} fill="#fff" stroke={on > 0 ? T.g500 : 'rgba(5,71,47,0.18)'} strokeWidth={6} />
              <circle cx={p.x} cy={p.y} r={18 * on} fill={T.g500} />
            </g>
          );
        })}
      </svg>
      <Img src={img('Vantee_avatar_point2x.png')} style={{ position: 'absolute', width: 150, left: pos.x - 75 + (v ? 60 : 0), top: pos.y - 190, opacity: ramp(fr, 40, 16, EASE.out), filter: 'drop-shadow(0 20px 26px rgba(123,97,255,.25))' }} />
      <div style={{ position: 'absolute', left: pts[N - 1].x - 30, top: pts[N - 1].y - 92, fontSize: 56, opacity: ramp(lit, N - 1.2, 0.3, EASE.out) }}>⭐</div>
    </div>
  );
};

/** Goal pills roll through (text only, not UI), then the real goal entry and the real path. */
const GOALS = ['Math competition', 'Reading', 'Writing', 'Piano practice', 'Chores', 'Screen habits'];
export const GoalPills: React.FC<{ start?: number; beat?: number }> = ({ start = 0, beat = 14 }) => {
  const fr = useCurrentFrame();
  const { v } = useV();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 22, justifyContent: 'center', width: v ? 900 : 760 }}>
      {GOALS.map((g, i) => {
        const p = ramp(fr, start + i * beat, 18, EASE.overshoot);
        return (
          <div key={g} style={{ opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 40}px)`, fontFamily: BALOO, fontWeight: 800, fontSize: v ? 58 : 54, color: T.g800, background: '#fff', borderRadius: 999, padding: '12px 38px', boxShadow: `${innerHighlight()}, ${softShadow(14, { color: '#05472f' })}` }}>
            {g}
          </div>
        );
      })}
    </div>
  );
};
export const GoalToPath: React.FC<VP> = ({ s }) => {
  const { v } = useV();
  const w = v ? 940 : 900;
  const t1 = atL(s, 1, 0.15), t2 = atL(s, 1, 0.75);
  return (
    <Swap items={[
      { at: 0, node: <GoalPills /> },
      { at: t1, node: <Screen src="sarah-who-for.jpg" crop={v ? [1150, 860, 1500, 900] : [1150, 640, 1520, 1120]} width={w} hl={[{ rect: [2012, 1300, 386, 90], at: 36, pill: true }]} out={outBefore(t2 - t1)} /> },
      { at: t2, node: <Screen src="leo-kid-goal.jpg" crop={v ? [1010, 1096, 944, 1064] : [1010, 1090, 1790, 1070]} width={w} hl={[{ rect: [1140, 1322, 772, 286], at: 30 }]} /> },
    ]} />
  );
};

/** HumanExpertiseVision: a teacher's handwritten steps become challenge cards (abstract, clearly a vision). */
const NOTES = ['1. Try a small case', '2. Look for the pattern', '3. Explain why it works'];
export const Vision: React.FC<VP> = () => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const flow = ramp(fr, 70, 40, EASE.smooth);
  return (
    <div style={{ display: 'flex', flexDirection: v ? 'column' : 'row', alignItems: 'center', gap: v ? 40 : 50 }}>
      <div style={{ width: v ? 760 : 560, background: T.cream, borderRadius: 26, padding: '34px 38px', boxShadow: softShadow(18, { color: '#5a3d00' }), transform: `rotate(${v ? -1.5 : -3}deg)`, backgroundImage: 'repeating-linear-gradient(transparent 0 62px, rgba(123,97,255,0.18) 62px 64px)' }}>
        {NOTES.map((n, i) => {
          const p = ramp(fr, 6 + i * 16, 22, EASE.out);
          return <div key={n} style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 46, whiteSpace: 'nowrap', lineHeight: '64px', color: '#2b2a6b', clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{n}</div>;
        })}
      </div>
      <div style={{ fontSize: 60, color: T.g500, opacity: flow, transform: v ? 'rotate(90deg)' : undefined }}>➜</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {NOTES.map((n, i) => {
          const p = ramp(fr, 80 + i * 12, 22, EASE.overshoot);
          return (
            <div key={n} style={{ width: v ? 700 : 330, display: 'flex', alignItems: 'center', gap: 18, background: '#fff', borderRadius: 24, padding: '18px 24px', boxShadow: softShadow(14, { color: '#05472f' }), opacity: Math.min(1, p), transform: `translateX(${(1 - p) * 60}px)` }}>
              <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(12,194,129,0.14)', color: T.g800, fontFamily: BALOO, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
              <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: v ? 34 : 28, color: T.ink }}>{n.slice(3)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** DailyPlanner: the kid's real My plan, with "Looks good". */
export const Planner: React.FC<VP> = ({ s }) => {
  const { v } = useV();
  const len = s.frames;
  const hlAt = Math.min(len - 40, 70);
  return v ? (
    <Screen src="leo-myday.jpg" crop={[2130, 20, 780, 860]} width={900} hl={[{ rect: [2160, 290, 710, 560], at: 30 }, { rect: [2580, 48, 290, 90], at: hlAt + 20, pill: true }]} />
  ) : (
    <Screen src="leo-myday.jpg" crop={[1100, 30, 1800, 1640]} width={900} hl={[{ rect: [2160, 290, 710, 560], at: 40 }, { rect: [2580, 48, 290, 90], at: hlAt + 30, pill: true }]} />
  );
};

/** ChallengeAndHint: start, an explained step (the kid still answers), the path day lights up. */
export const Challenge: React.FC<VP & { short?: boolean }> = ({ s, short }) => {
  const { v } = useV();
  const w = v ? 940 : 900;
  if (short) {  // short cuts: the real path (small steps), then the day lighting up
    const t = Math.round(s.frames * 0.5);
    return (
      <Swap items={[
        { at: 0, node: <Screen src="leo-kid-goal.jpg" crop={[1010, 1096, 944, 1064]} width={v ? 860 : 640} hl={[{ rect: [1140, 1322, 772, 286], at: 24 }]} out={outBefore(t)} /> },
        { at: t, node: <Screen src="leo-completed.jpg" crop={[1186, 488, 1440, 1186]} width={v ? 900 : 760} hl={[{ rect: [2006, 1386, 136, 170], at: 20 }]} /> },
      ]} />
    );
  }
  const t1 = atL(s, 1, 0.05), t2 = atL(s, 1, 0.7);
  return (
    <Swap items={[
      { at: 0, node: <Screen src="leo-kid-goal.jpg" crop={[1100, 1300, 900, 340]} width={w} hl={[{ rect: [1614, 1468, 248, 88], at: 26, pill: true }]} out={outBefore(t1)} /> },
      { at: t1, node: <Screen src="leo-explain.jpg" crop={v ? [60, 1150, 1100, 1000] : [60, 1150, 1900, 760]} to={v ? [60, 1500, 1100, 1000] : [60, 1500, 1900, 760]} panFrom={40} panLen={70} width={w} out={outBefore(t2 - t1)} /> },
      { at: t2, node: <Screen src="leo-completed.jpg" crop={[1186, 488, 1440, 1186]} width={v ? 900 : 760} hl={[{ rect: [2006, 1386, 136, 170], at: 20 }]} /> },
    ]} />
  );
};

/** AdaptivePathProgress + ParentSignOff: the plan offers a new aim; the parent sees today, signs off with a cheer; the kid gets it. */
const Signoff: React.FC<{ w: number }> = ({ w }) => <Screen src="card:card-signoff.png" texW={1280} crop={[0, 0, 1280, 772]} width={w} hl={[{ rect: [108, 364, 338, 80], at: 24, pill: true }]} />;
const Cheer: React.FC<{ w: number }> = ({ w }) => <Screen src="card:card-cheer.png" texW={1280} crop={[0, 0, 1280, 760]} width={w} />;
export const Parent: React.FC<VP & { adjust?: boolean; today?: boolean }> = ({ s, adjust = true, today = true }) => {
  const { v } = useV();
  const w = v ? 940 : 900;
  const a = adjust ? atL(s, 1, 0) : 0;
  const rest = s.frames - a;
  const t2 = a + Math.round(rest * (today ? 0.33 : 0)), t3 = a + Math.round(rest * (today ? 0.66 : 0.5));
  const items = [
    ...(adjust ? [{ at: 0, node: <Screen src="leo-myday.jpg" crop={[2132, 1352, 760, 470]} width={v ? 800 : 720} hl={[{ rect: [2194, 1662, 268, 96], at: 30 }]} out={outBefore(a)} /> }] : []),
    ...(today ? [{ at: a, node: <Screen src="sarah-home.jpg" crop={v ? [1110, 600, 1140, 760] : [1090, 594, 1790, 800]} width={w} hl={[{ rect: [1140, 964, v ? 1130 : 1692, 172], at: 24 }]} out={outBefore(t2 - a)} /> }] : []),
    { at: t2, node: <Signoff w={v ? 980 : 860} /> },
    { at: t3, node: <Cheer w={v ? 980 : 860} /> },
  ];
  return <Swap items={items} />;
};

/** GemReward: +1 gem on a finished challenge; then either the parent's gem rule (screen time within the daily limit)
 * or a family-set reward redeemed with gems. */
export const Rewards: React.FC<VP & { screen?: boolean }> = ({ s, screen = true }) => {
  const { v } = useV();
  const t1 = Math.round(s.frames * 0.3);
  return (
    <Swap items={[
      { at: 0, node: <Screen src="leo-completed.jpg" crop={[1500, 600, 840, 300]} width={v ? 820 : 700} hl={[{ rect: [1830, 760, 160, 80], at: 20, pill: true }]} out={outBefore(t1)} /> },
      { at: t1, node: screen
        ? <Screen src="card:card-gem-rule.png" texW={1576} crop={[0, 0, 1576, 1348]} width={v ? 900 : 800} hl={[{ rect: [64, 1040, 1448, 76], at: 50 }]} />
        : <Screen src="leo-redeem-dialog.jpg" crop={[1366, 784, 1080, 594]} width={v ? 900 : 820} hl={[{ rect: [2205, 1245, 185, 92], at: 40 }]} /> },
    ]} />
  );
};

/** The real Team Story chapters (one per kid) and the illustrations Vantee made for them (booth capture data). */
const CHAPTERS = [
  { img: 'ch1.jpg', who: 'Mia', n: 1 },
  { img: 'ch2.jpg', who: 'Friend', n: 2 },
  { img: 'ch3.jpg', who: 'Leo', n: 3 },
];
const ChapterStack: React.FC = () => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const cw = v ? 460 : 330;
  return (
    <div style={{ display: 'flex', flexDirection: v ? 'column' : 'row', gap: v ? 0 : 20, alignItems: 'center' }}>
      {CHAPTERS.map((c, i) => {
        const p = ramp(fr, i * 14, 24, EASE.overshoot);
        return (
          <div key={i} style={{ width: cw, marginTop: v && i ? -40 : 0, marginLeft: v ? (i - 1) * 160 : 0, background: '#fff', borderRadius: 24, padding: 14, boxShadow: softShadow(24, { color: '#05472f' }), opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 80}px) rotate(${(i - 1) * (v ? 3 : 4)}deg)`, zIndex: i }}>
            <Img src={img(c.img)} style={{ width: cw - 28, height: Math.round((cw - 28) * 0.72), objectFit: 'cover', borderRadius: 14, display: 'block' }} />
            <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: v ? 36 : 28, color: '#d6246e', marginTop: 10 }}>Chapter {c.n} · {c.who}</div>
          </div>
        );
      })}
    </div>
  );
};

/** TeamChallenge: Mia shares the Team Story, a friend joins, chapters become one book. */
export const Together: React.FC<VP> = ({ s }) => {
  const { v } = useV();
  const t1 = Math.round(s.frames * 0.3), t2 = Math.round(s.frames * 0.6);
  return (
    <Swap items={[
      { at: 0, node: <Screen src="mia-share.jpg" crop={[1268, 300, 1276, 520]} width={v ? 940 : 880} out={outBefore(t1)} /> },
      { at: t1, node: <Screen src="ava-join-preview.jpg" crop={[1380, 200, 1044, 1240]} width={v ? 640 : 480} out={outBefore(t2 - t1)} /> },
      { at: t2, node: <ChapterStack /> },
    ]} />
  );
};

/** BrandEndCard: logo + mascot + lines. No buttons: CTAs live in the player UI. */
export const EndCard: React.FC<{ lines: Seg[][] }> = ({ lines }) => {
  const fr = useCurrentFrame();
  const { v } = useV();
  const lp = ramp(fr, 0, 24, EASE.out);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}>
      <Mascot start={0} size={v ? 340 : 280} />
      <Img src={img('Vantee_Logo_2x.png')} style={{ height: v ? 120 : 110, margin: '20px 0 34px', opacity: lp, transform: `translateY(${(1 - lp) * 30}px)` }} />
      {lines.map((l, i) => (
        <Words key={i} segs={l} start={14 + i * 26} size={i === 0 ? (v ? 84 : 80) : (v ? 54 : 50)} color={i === 0 ? T.g800 : T.lilac} align="center" maxWidth={v ? 960 : 1600} />
      ))}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ film assembly
export type Def = { kicker?: string; head?: Seg[]; size?: number; sub?: string; center?: boolean; at0?: boolean; view?: React.FC<VP>; full?: React.FC<VP> };
const XF = 12; // cross-dissolve between scenes

const SceneFrame: React.FC<{ s: Scene; first: boolean; last: boolean; children: React.ReactNode }> = ({ s, first, last, children }) => {
  const fr = useCurrentFrame();
  const inP = first ? 1 : ramp(fr, 0, XF, EASE.smooth);
  const outP = last ? 0 : ramp(fr, s.frames, XF, EASE.smooth);
  return <AbsoluteFill style={{ opacity: inP * (1 - outP) }}>{children}</AbsoluteFill>;
};

/** Burned-in captions (muted autoplay cut only: --props='{"captions":true}'); the .srt is the accessible default. */
const Captions: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const fr = useCurrentFrame();
  const { v } = useV();
  for (const s of tl.scenes)
    for (const l of s.lines) {
      const a = s.from + l.from;
      if (fr >= a && fr < a + l.frames + 8) {
        const o = Math.min(ramp(fr, a, 6, EASE.smooth), 1 - ramp(fr, a + l.frames + 2, 6, EASE.smooth));
        return (
          <div style={{ position: 'absolute', left: 60, right: 60, bottom: v ? 150 : 46, display: 'flex', justifyContent: 'center', opacity: o }}>
            <div style={{ maxWidth: v ? 900 : 1400, textAlign: 'center', fontFamily: NUNITO, fontWeight: 800, fontSize: v ? 40 : 38, lineHeight: 1.3, color: '#fff', background: 'rgba(25,25,54,0.78)', borderRadius: 18, padding: '10px 26px' }}>{l.caption}</div>
          </div>
        );
      }
    }
  return null;
};

const BGM = staticFile('brand/music/piano-reflections.mp3'); // Mixkit "Piano Reflections" (Ahjay Stelino), Mixkit Free License (brand/music/CREDITS.md)

/** burn: captions always burned in (tutorials: understandable muted). short: a YouTube Short / Reel cut (Shorts safe zone, word captions, vantee.ai pill over the last scene).
 * badge: a series header at the top left: a string = the AMC shorts' Vantee.ai lockup + that text (lib/Short.tsx ShortFrame), a node = drawn as is.
 * music: a bed instead of the piano ({ src, volume }). */
export const makeFilm = (defs: Record<string, Def>, short = false, cta = 'Get started free at vantee.ai', badge?: React.ReactNode, music?: { src: string; volume: number }, burn = false) => {
  const Film: React.FC<{ timeline: Timeline | null }> = ({ timeline: tl }) => {
    if (!tl) return null;
    const N = tl.durationInFrames;
    return (
      <ShortCtx.Provider value={short}>
      <BadgeCtx.Provider value={!!badge}>
      <AbsoluteFill style={{ fontFamily: NUNITO }}>
        <Backdrop />
        {tl.scenes.map((s, i) => {
          const d = defs[s.id];
          if (!d) throw new Error(`no Def for scene ${s.id}`);
          const last = i === tl.scenes.length - 1;
          const View = d.view, Full = d.full;
          return (
            <Sequence key={s.id} from={s.from} durationInFrames={s.frames + (last ? 0 : XF)} name={s.id}>
              <SceneFrame s={s} first={i === 0} last={last}>
                {Full ? <Full s={s} /> : <Layout kicker={d.kicker} head={d.head ?? []} size={d.size} sub={d.sub} center={d.center} at0={d.at0}>{View && <View s={s} />}</Layout>}
              </SceneFrame>
            </Sequence>
          );
        })}
        {tl.scenes.flatMap((s) => s.lines.filter((l) => l.file).map((l) => (
          <Sequence key={l.file + s.from + l.from} from={s.from + l.from} durationInFrames={l.frames + 15} layout="none">
            <Audio src={staticFile(l.file)} />
          </Sequence>
        )))}
        {props.bgm !== false && <Audio src={music?.src ?? BGM} loop={!!music} volume={(fr) => Math.min(1, fr / 20) * Math.min(1, (N - fr) / 45) * (music?.volume ?? 0.16)} />}
        {(props.captions || burn) && !short && <Captions tl={tl} />}
        {short && <WordCaptions timeline={tl} />}
        {badge && (
          <div style={{ position: 'absolute', left: 50, top: 200, display: 'flex', alignItems: 'center', gap: 24 }}>
            {typeof badge === 'string' ? <><BrandMark size={50} /><span style={{ fontSize: 30, fontWeight: 800, color: C.muted }}>{badge}</span></> : badge}
          </div>
        )}
        {short && cta && <Sequence from={tl.scenes[tl.scenes.length - 1].from} layout="none"><CtaPill start={20} y={1160} text={cta} /></Sequence>}
      </AbsoluteFill>
      </BadgeCtx.Provider>
      </ShortCtx.Provider>
    );
  };
  return Film;
};
