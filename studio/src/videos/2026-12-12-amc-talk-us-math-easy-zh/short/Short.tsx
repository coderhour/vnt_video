// "AMC 家长话题" #1 for Xiaohongshu (brief: videos/2026-12-12-amc-talk-us-math-easy-zh/script.md, series brief in
// videos/2026-12-12-amc-talk-force-zh/brief.md): "美国数学太简单，补还是不补？" Resonance first (the parent's own dilemma),
// then the two camps, then the twist "简单的是作业，不是数学" proved by 1/2 + 1/6 + … + 1/90 = 9/10 (telescoping, grade-5
// fractions only). No product beat, no domain or link (render.sh renders a -zh slug with cn). Layout: the Battles series'
// makeBattles, restyled navy / soft purple. Family scenes are AI stills (tools/gen_image.py, hook.jpg the reference).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { SFX, Sfx } from '../../../lib/Short';
import { BALOO, T } from '../../2026-11-18-brand-film-90s/film';
import { lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-12-amc-talk-us-math-easy-zh';
/** Series look for every "AMC 家长话题" short: navy shade, soft-purple accent. */
export const AMC_TALK = { series: 'AMC 家长话题', accent: '#c4b5ff', tint: '12,18,42' };
export const ACC = AMC_TALK.accent, NAVY = '#0c122a', GOOD = '#5dffb4';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
export const pop = (fr: number, at: number) => ramp(fr, at, 16, EASE.overshoot);

/** The kid's line as one chat bubble. */
export const KidBubble: React.FC<{ text: string; at: number; top?: number }> = ({ text, at, top = 820 }) => {
  const p = pop(useCurrentFrame(), at);
  return (
    <div style={{ position: 'absolute', left: 50, width: 980, top }}>
      <Sfx at={at} src={SFX.click} volume={0.3} />
      <div style={{ display: 'inline-block', fontFamily: ZH_FONT, fontWeight: 900, fontSize: 52, padding: '24px 36px', borderRadius: 40, borderBottomLeftRadius: 8, whiteSpace: 'nowrap', color: T.ink, background: '#fff', opacity: Math.min(1, p), transform: `scale(${mix(0.8, 1, p)})`, transformOrigin: 'left bottom', boxShadow: softShadow(14, { color: '#000', strength: 0.6 }) }}>{text}</div>
    </div>
  );
};

/** A sticky note with the parent's thought (hand-written feel: paper colour, slight tilt). */
export const Note: React.FC<{ text: React.ReactNode; at: number; tilt: number; bg: string; size?: number; style?: React.CSSProperties }> = ({ text, at, tilt, bg, size = 74, style }) => {
  const p = pop(useCurrentFrame(), at);
  return (
    <div style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: size, lineHeight: 1.25, color: T.ink, background: bg, padding: '30px 44px', borderRadius: 10, boxShadow: softShadow(22, { color: '#000', strength: 0.55 }), opacity: Math.min(1, p), transform: `rotate(${tilt}deg) scale(${mix(0.85, 1, p)})`, ...style }}>
      {text}
    </div>
  );
};

/** The parent's two thoughts as two sticky notes, popping in at frames `at[0]`, `at[1]` of the scene. */
export const Notes: React.FC<{ a: React.ReactNode; b: React.ReactNode; at: [number, number]; top?: number; size?: number }> = ({ a, b, at, top = 640, size }) => (
  <div style={{ position: 'absolute', left: 80, width: 920, top, display: 'flex', flexDirection: 'column', gap: 60, alignItems: 'flex-start' }}>
    <Sfx at={at[0]} src={SFX.click} volume={0.3} />
    <Sfx at={at[1]} src={SFX.click} volume={0.3} />
    <Note at={at[0]} tilt={-2.5} bg="#fff6cf" size={size} text={a} />
    <Note at={at[1]} tilt={2} bg="#ece6ff" size={size} style={{ alignSelf: 'flex-end' }} text={b} />
  </div>
);
export const hl = (t: string) => <span style={{ color: T.lilac }}>{t}</span>;
const Dilemma: React.FC<{ s: Scene }> = ({ s }) => <Notes at={[6, lineAt(s, 1)]} a={<>补，怕把孩子{hl('学烦')}</>} b={<>不补，怕初中{hl('跟不上')}</>} />;

/** A camp's reason card: "A 补课派" chip + the reason. */
export const Camp: React.FC<{ tag: string; color: string; lines: string[] }> = ({ tag, color, lines }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 14, 18, EASE.out);
  return (
    <div style={{ position: 'absolute', left: 80, width: 920, top: 720, background: 'rgba(255,255,255,0.96)', borderRadius: 36, padding: '36px 44px', boxShadow: softShadow(22, { color: '#000', strength: 0.5 }), opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <Sfx at={14} src={SFX.click} volume={0.3} />
      <div style={{ display: 'inline-block', fontFamily: ZH_FONT, fontWeight: 900, fontSize: 46, color: '#fff', background: color, borderRadius: 16, padding: '6px 22px', marginBottom: 22 }}>{tag}</div>
      {lines.map((l, i) => <div key={i} style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.3, color: T.ink }}>{l}</div>)}
    </div>
  );
};

/** Headline-only full scene on a dark card (the twist). */
export const DarkCard: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 112 }) => {
  const fr = useCurrentFrame();
  const a = ramp(fr, 0, 10, EASE.out), b = ramp(fr, 8, 22, EASE.out);
  return (
    <AbsoluteFill style={{ background: `rgba(6,8,20,${0.88 * a})`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: size, lineHeight: 1.3, color: '#fff', textAlign: 'center', opacity: b, transform: `translateY(${(1 - b) * 30}px)`, marginTop: -200 }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};
const Twist: React.FC<{ s: Scene }> = () => <DarkCard>简单的是<span style={{ color: ACC }}>作业</span>，<br />不是<span style={{ color: GOOD }}>数学</span>。</DarkCard>;

/** A stacked fraction. `n` may be a number or text; `dim` greys it out and strikes it through. */
export const Frac: React.FC<{ n: React.ReactNode; d: React.ReactNode; size: number; color?: string; strike?: number }> = ({ n, d, size, color = '#fff', strike = 0 }) => (
  <span style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', margin: '0 6px', color, lineHeight: 1 }}>
    <span style={{ fontSize: size * 0.8, padding: '0 6px' }}>{n}</span>
    <span style={{ alignSelf: 'stretch', height: Math.max(4, size * 0.07), background: color, margin: `${size * 0.06}px 0`, borderRadius: 3 }} />
    <span style={{ fontSize: size * 0.8, padding: '0 6px' }}>{d}</span>
    {strike > 0 && <span style={{ position: 'absolute', left: -8, top: '50%', height: 8, width: `calc(${strike * 100}% + 16px)`, background: '#ff7a7a', borderRadius: 4, transform: 'rotate(-28deg)' }} />}
  </span>
);

export const Op: React.FC<{ c: string; size: number; color?: string }> = ({ c, size, color = '#fff' }) => <span style={{ fontSize: size, margin: '0 10px', color, verticalAlign: 'middle' }}>{c}</span>;

/** 1/2 + 1/6 + 1/12 + … + 1/90: split every term, cancel the middle, 1 − 1/10 = 9/10. */
const Example: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const L1 = lineAt(s, 1), L2 = lineAt(s, 2), L3 = lineAt(s, 3);
  const bg = ramp(fr, 0, 12, EASE.out);
  const terms: [number, number][] = [[1, 2], [1, 6], [1, 12], [1, 90]];
  const termAt = [8, 34, 60, 110];
  // rows: term = a − b (a, b as [n, d]; d = 1 means the whole number 1)
  const rows: { t: [number, number]; a: [number, number]; b: [number, number] }[] = [
    { t: [1, 2], a: [1, 1], b: [1, 2] },
    { t: [1, 6], a: [1, 2], b: [1, 3] },
    { t: [1, 12], a: [1, 3], b: [1, 4] },
    { t: [1, 90], a: [1, 9], b: [1, 10] },
  ];
  // cancellation order across the rows (row, part), each striking 10 frames after the last
  const cancels: [number, 'a' | 'b'][] = [[0, 'b'], [1, 'a'], [1, 'b'], [2, 'a'], [2, 'b'], [3, 'a']];
  const strike = (r: number, part: 'a' | 'b') => {
    const k = cancels.findIndex(([rr, pp]) => rr === r && pp === part);
    return k < 0 ? 0 : ramp(fr, L3 + 6 + k * 9, 8, EASE.out);
  };
  const keep = ramp(fr, L3 + 66, 12, EASE.out); // survivors turn green
  const res = pop(fr, L3 + 80);
  const SZ = 96, RS = 76;
  const part = (v: [number, number], r: number, p: 'a' | 'b') => {
    const sk = strike(r, p), survivor = (r === 0 && p === 'a') || (r === 3 && p === 'b');
    const color = sk > 0.5 ? 'rgba(255,255,255,0.35)' : survivor && keep > 0 ? GOOD : '#fff';
    return v[1] === 1
      ? <span style={{ fontSize: RS, color, verticalAlign: 'middle', margin: '0 8px' }}>1</span>
      : <Frac n={v[0]} d={v[1]} size={RS} color={color} strike={sk} />;
  };
  return (
    <AbsoluteFill style={{ background: `rgba(12,18,42,${0.92 * bg})`, fontFamily: BALOO, fontWeight: 800 }}>
      <Sfx at={L3 + 49} src={SFX.riser} volume={0.3} />
      {cancels.map((_, k) => <Sfx key={k} at={L3 + 6 + k * 9} src={SFX.click} volume={0.2} />)}
      {/* the chip: only grade-5 knowledge */}
      <div style={{ position: 'absolute', top: 300, left: 0, width: 1080, display: 'flex', justifyContent: 'center', opacity: ramp(fr, L1, 12, EASE.out) }}>
        <div style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: 44, color: NAVY, background: ACC, borderRadius: 999, padding: '10px 34px' }}>只用五年级的分数加法</div>
      </div>
      {/* the question */}
      <div style={{ position: 'absolute', top: 380, left: 0, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: SZ, color: '#fff' }}>
        {terms.map(([n, d], i) => {
          const p = pop(fr, termAt[i]);
          return (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', opacity: Math.min(1, p), transform: `scale(${mix(0.7, 1, Math.min(1, p))})` }}>
              <Sfx at={termAt[i]} src={SFX.click} volume={0.22} />
              {i > 0 && <Op c={i === 3 ? '+ … +' : '+'} size={SZ * 0.8} />}
              <Frac n={n} d={d} size={SZ} />
            </span>
          );
        })}
        <span style={{ opacity: ramp(fr, 140, 10, EASE.out), display: 'inline-flex', alignItems: 'center' }}>
          <Op c="=" size={SZ * 0.8} />
          {res > 0 ? <span style={{ opacity: Math.min(1, res) }}><Frac n={9} d={10} size={SZ} color={GOOD} /></span> : <span style={{ fontSize: SZ * 0.9, color: ACC }}>?</span>}
        </span>
      </div>
      {/* split every term */}
      <div style={{ position: 'absolute', top: 610, left: 0, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        {rows.map((r, i) => {
          const at = L2 + 10 + i * 40;
          const p = ramp(fr, at, 14, EASE.out);
          return (
            <React.Fragment key={i}>
              {i === 3 && <div style={{ fontSize: 50, color: 'rgba(255,255,255,0.7)', opacity: p, lineHeight: 0.8 }}>⋮</div>}
              <div style={{ display: 'flex', alignItems: 'center', opacity: p, transform: `translateX(${(1 - p) * 50}px)` }}>
                <Sfx at={at} src={SFX.click} volume={0.2} />
                <Frac n={r.t[0]} d={r.t[1]} size={RS} color={ACC} />
                <Op c="=" size={RS * 0.8} />
                {part(r.a, i, 'a')}
                <Op c="−" size={RS * 0.8} color={strike(i, 'a') > 0.5 && strike(i, 'b') > 0.5 ? 'rgba(255,255,255,0.35)' : '#fff'} />
                {part(r.b, i, 'b')}
              </div>
            </React.Fragment>
          );
        })}
      </div>
      {/* the answer */}
      <div style={{ position: 'absolute', top: 1270, left: 0, width: 1080, display: 'flex', justifyContent: 'center', opacity: Math.min(1, res), transform: `scale(${mix(0.8, 1, Math.min(1, res))})` }}>
        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(93,255,180,0.14)', border: `4px solid ${GOOD}`, borderRadius: 30, padding: '8px 36px', color: '#fff', fontSize: 72 }}>
          <span style={{ color: GOOD }}>1</span><Op c="−" size={60} /><Frac n={1} d={10} size={70} color={GOOD} /><Op c="=" size={60} /><Frac n={9} d={10} size={74} color={GOOD} /><span style={{ marginLeft: 16, color: GOOD }}>✓</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Icon cards popping in at `ats[i]`; from `hiAt` card `hi` lights up and the others dim. */
export const Cards: React.FC<{ items: [string, string][]; ats: number[]; hi?: number; hiAt?: number; top?: number; size?: number }> = ({ items, ats, hi, hiAt = 1e9, top = 700, size = 62 }) => {
  const fr = useCurrentFrame();
  const h = hi === undefined ? 0 : ramp(fr, hiAt, 14, EASE.out);
  return (
    <div style={{ position: 'absolute', left: 90, width: 900, top, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {hi !== undefined && <Sfx at={hiAt} src={SFX.click} volume={0.35} />}
      {items.map(([icon, t], i) => {
        const p = pop(fr, ats[i]);
        const lit = i === hi ? h : 0, dim = hi !== undefined && i !== hi ? h : 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, background: lit > 0 ? `rgba(196,181,255,${0.25 + 0.75 * lit})` : 'rgba(255,255,255,0.95)', border: `5px solid ${lit > 0 ? T.lilac : 'transparent'}`, borderRadius: 32, padding: '24px 34px', opacity: Math.min(1, p) * (1 - 0.45 * dim), transform: `translateX(${(1 - Math.min(1, p)) * 80}px) scale(${1 + 0.05 * lit})`, boxShadow: softShadow(18, { color: '#000', strength: 0.5 }) }}>
            <Sfx at={ats[i]} src={SFX.click} volume={0.25} />
            <div style={{ width: 92, height: 92, flexShrink: 0, borderRadius: 26, background: 'rgba(123,97,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54 }}>{icon}</div>
            <div style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: size, lineHeight: 1.25, color: T.ink }}>{t}</div>
          </div>
        );
      })}
    </div>
  );
};
const Choices: React.FC<{ s: Scene }> = ({ s }) => {
  const at = lineAt(s, 1);
  return <Cards items={[['🙂', '不补'], ['⏩', '补进度'], ['🔍', '补深度']]} ats={[at, at + 12, at + 24]} hi={2} hiAt={at + 70} />;
};

/** The comment question, big, with a pointer down to the comments. */
export const EndQ: React.FC<{ children: React.ReactNode; size?: number; pill?: string }> = ({ children, size = 100, pill = '评论区聊聊 👇' }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 6, 18, EASE.out), q = ramp(fr, 30, 16, EASE.overshoot);
  return (
    <AbsoluteFill style={{ fontFamily: ZH_FONT, fontWeight: 900 }}>
      <div style={{ position: 'absolute', left: 70, width: 920, top: 420, fontSize: size, lineHeight: 1.25, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.6)', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
        {children}
      </div>
      <div style={{ position: 'absolute', left: 70, top: 420 + size * 1.25 * 2 + 90, fontSize: 60, color: T.ink, background: '#fff', borderRadius: 999, padding: '18px 44px', opacity: Math.min(1, q), transform: `scale(${0.85 + 0.15 * Math.min(1, q)})` }}>{pill}</div>
    </AbsoluteFill>
  );
};
export const acc = (t: string) => <span style={{ color: ACC }}>{t}</span>;
const End: React.FC<{ s: Scene }> = () => <EndQ>你家孩子{acc('几年级')}？<br />补，还是{acc('不补')}？</EndQ>;

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 70], [1.12, 45, 72]], head: '十分钟写完\n数学作业，*还全对*', overlay: () => <KidBubble at={6} text="“妈妈，我又是全班第一个做完的！”" /> },
  dilemma: { img: img('dilemma'), dim: 0.15, kb: [[1.05, 50, 60], [1.15, 45, 62]], head: '松了口气，\n又有点*不安*', overlay: Dilemma },
  campA: { img: img('campA'), dim: 0.1, kb: [[1.0, 50, 60], [1.1, 55, 62]], head: '有的家长\n选择*补*', overlay: () => <Camp tag="A 补课派" color="#2f4aa8" lines={['初中可能分快慢班，', '基础要现在打。']} /> },
  campB: { img: img('campB'), dim: 0.1, kb: [[1.0, 50, 65], [1.1, 55, 68]], head: '也有家长\n选择*不补*', overlay: () => <Camp tag="B 不补派" color={T.lilac} lines={['美国数学重理解，', '超前学完，上课只剩无聊。']} /> },
  twist: { img: img('campB'), blur: true, full: Twist },
  example: { img: img('end'), blur: true, full: Example },
  turn: { img: img('end'), dim: 0.2, kb: [[1.0, 50, 60], [1.12, 55, 62]], head: '不是学得*更快*，\n而是学得*更深*', overlay: Choices },
  end: { img: img('end'), blur: true, dim: 0.25, full: End },
}, 'zh', AMC_TALK);

/** Cover: a still, a small lead-in line, the parent's two thoughts as sticky notes, the question chip. `h` 1920 (9:16) or 1440 (3:4). */
export const TalkCover: React.FC<{ h: number; src: string; pos?: string; lead: string; a: React.ReactNode; b: React.ReactNode; chip: string; size?: number; zoomTall?: number }> = ({ h, src, pos = '50% 70%', lead, a, b, chip, size = 92, zoomTall = 1 }) => {
  const tall = h > 1500;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transformOrigin: '50% 0%', transform: tall && zoomTall !== 1 ? `scale(${zoomTall})` : undefined }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(12,18,42,0.78) 0%, rgba(12,18,42,0.45) 50%, rgba(12,18,42,0.1) 68%, rgba(12,18,42,0.55) 100%)' }} />
      <div style={{ position: 'absolute', left: 70, width: 940, top: tall ? 250 : 80, display: 'flex', flexDirection: 'column', gap: tall ? 46 : 34 }}>
        <div style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: 46, color: 'rgba(255,255,255,0.92)', textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>{lead}</div>
        <Note at={-30} tilt={-2.5} bg="#fff6cf" size={size} text={a} style={{ alignSelf: 'flex-start' }} />
        <Note at={-30} tilt={2} bg="#ece6ff" size={size} text={b} style={{ alignSelf: 'flex-end' }} />
        <div style={{ alignSelf: 'flex-start', fontFamily: ZH_FONT, fontWeight: 900, fontSize: 58, color: '#fff', background: T.lilac, borderRadius: 20, padding: '14px 30px', marginTop: 10 }}>{chip}</div>
      </div>
      <div style={{ position: 'absolute', left: 70, bottom: tall ? 420 : 60, background: '#fff', borderRadius: 999, padding: '12px 30px 18px 22px', display: 'flex' }}><BrandMark size={44} /></div>
    </AbsoluteFill>
  );
};
const COVER = { src: img('counter'), lead: '孩子十分钟写完数学作业之后……', a: <>补，怕把孩子{hl('学烦')}</>, b: <>不补，怕初中{hl('跟不上')}</>, chip: '美国数学，到底要不要在家补？' };
export const ShortCover: React.FC = () => <TalkCover h={1920} {...COVER} />;
/** Xiaohongshu cover, 3:4 (1080x1440), registered as `<slug>-cover-3x4`. */
export const ShortCover34: React.FC = () => <TalkCover h={1440} {...COVER} />;
