// "AMC 家长话题" #5 for Xiaohongshu (brief: videos/2026-12-17-amc-talk-built-my-own-zh/script.md): "中文讲三遍，孩子还是听不懂".
// The parent's own story (real: Chinese-speaking parents, an English-speaking kid): explained in Chinese three times, the kid
// answers "Mom, I still don't get it." → piles of answer-only PDFs → the +20% / −20% trap (100 → 120 → 96) the parent can't
// explain in English → three lessons (diagnose first, understand why, one topic at a time) → "so I built a practice site"
// with three real English screens (no name, no URL) → comment question about the language at home.
// Mom and son AI stills (hook.jpg the reference). Shared pieces live in #1's Short.tsx and the screen-short pilot (IPad).
import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { SFX, Sfx } from '../../../lib/Short';
import { BALOO, Screen, Swap, T, outBefore } from '../../2026-11-18-brand-film-90s/film';
import { Bubbles, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { ACC, AMC_TALK, Cards, EndQ, GOOD, Notes, TalkCover, acc, hl, pop } from '../../2026-12-12-amc-talk-us-math-easy-zh/short/Short';

export const SLUG = '2026-12-17-amc-talk-built-my-own-zh';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);
const RED = '#ff7a7a';

/** 100 → +20% → 120 → −20% → 96: the kid's "it's back to 100" crossed out, then why, in Chinese and in English. */
const Example: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const L1 = lineAt(s, 1), L2 = lineAt(s, 2), L3 = lineAt(s, 3);
  const bg = ramp(fr, 0, 12, EASE.out);
  const step = (at: number) => { const p = ramp(fr, at, 14, EASE.out); return { opacity: p, transform: `translateY(${(1 - p) * 30}px)` }; };
  const kid = pop(fr, L1 + 4), wrong = ramp(fr, L2 + 40, 10, EASE.out), ans = pop(fr, L2 + 30);
  const box = (c: string): React.CSSProperties => ({ minWidth: 230, textAlign: 'center', borderRadius: 28, padding: '14px 26px', fontSize: 96, color: '#fff', background: 'rgba(255,255,255,0.08)', border: `4px solid ${c}` });
  const arrow = (t: string, c: string, at: number) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '0 14px', ...step(at) }}>
      <span style={{ fontSize: 46, color: c }}>{t}</span>
      <span style={{ fontSize: 56, color: 'rgba(255,255,255,0.8)', lineHeight: 0.8 }}>→</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: `rgba(12,18,42,${0.92 * bg})`, fontFamily: BALOO, fontWeight: 800 }}>
      {[10, 40, 64].map((at) => <Sfx key={at} at={at} src={SFX.click} volume={0.22} />)}
      <Sfx at={L1 + 4} src={SFX.click} volume={0.3} />
      <Sfx at={L2 + 30} src={SFX.riser} volume={0.3} />
      <Sfx at={L2 + 40} src={SFX.buzz} volume={0.18} />
      <div style={{ position: 'absolute', top: 310, left: 0, width: 1080, textAlign: 'center', fontFamily: ZH_FONT, fontWeight: 900, fontSize: 64, color: '#fff', ...step(4) }}>
        先涨 <span style={{ color: GOOD }}>20%</span>，再降 <span style={{ color: RED }}>20%</span>
      </div>
      {/* the price chain */}
      <div style={{ position: 'absolute', top: 440, left: 0, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ ...box('rgba(255,255,255,0.4)'), ...step(10) }}>100</div>
        {arrow('+20%', GOOD, 40)}
        <div style={{ ...box('rgba(255,255,255,0.4)'), minWidth: 0, ...step(40) }}>120</div>
        {arrow('−20%', RED, 64)}
        <div style={{ ...box(ans > 0 ? GOOD : ACC), minWidth: 0, ...step(64) }}>
          {ans > 0 ? <span style={{ color: GOOD, display: 'inline-block', transform: `scale(${mix(0.7, 1, Math.min(1, ans))})` }}>96</span> : <span style={{ color: ACC }}>?</span>}
        </div>
      </div>
      {/* the kid's answer, crossed out */}
      <div style={{ position: 'absolute', top: 680, left: 90, opacity: Math.min(1, kid), transform: `scale(${mix(0.8, 1, Math.min(1, kid))})`, transformOrigin: 'left bottom' }}>
        <div style={{ position: 'relative', fontFamily: ZH_FONT, fontWeight: 900, fontSize: 58, color: T.ink, background: '#fff', borderRadius: 40, borderBottomLeftRadius: 8, padding: '20px 36px', opacity: 1 - 0.4 * wrong }}>
          "It's back to 100!"
          <span style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 8, background: RED, borderRadius: 4, transform: `scaleX(${wrong})`, transformOrigin: 'left' }} />
        </div>
      </div>
      {/* why: the 20% off is 20% of 120, said in both languages */}
      <div style={{ position: 'absolute', top: 860, left: 90, width: 900, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: 54, color: '#fff', whiteSpace: 'nowrap', ...step(L2 + 50) }}>降 20% 按 <span style={{ color: ACC }}>120</span> 算：120 × 0.8 = <span style={{ color: GOOD }}>96</span></div>
        <div style={{ fontSize: 50, color: 'rgba(255,255,255,0.55)', marginTop: 30, ...step(L3 + 6) }}>"The 20% off is 20% of 120…"</div>
        <div style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: 60, color: RED, ...step(L3 + 30) }}>🤯 用英文，到底怎么讲？</div>
      </div>
    </AbsoluteFill>
  );
};

const TEX = (f: string) => `${SLUG}/img/${f}.jpg`; // 1854-wide captures from 2026-11-19-amc8-why-vantee (vnt dev demo)
const TW = 1854;

/** A hard question's explainer video (real clip from the app). Its corner logo reads "Vantee.ai": masked, no domain on Xiaohongshu. */
const Player: React.FC<{ w: number }> = ({ w }) => {
  const p = ramp(useCurrentFrame(), 0, 20, EASE.out);
  return (
    <div style={{ width: w, background: '#fff', borderRadius: 30, overflow: 'hidden', opacity: p, transform: `translateY(${(1 - p) * 50}px)`, boxShadow: softShadow(36, { color: '#000', strength: 0.6 }) }}>
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 34, color: T.ink, padding: '18px 30px', borderBottom: '1px solid #eceef3' }}>▶ Video explanation</div>
      <div style={{ padding: 20 }}>
        <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden' }}>
          <OffthreadVideo src={staticFile(`${SLUG}/img/explainer.mp4`)} muted style={{ width: '100%', display: 'block' }} />
          {/* logo box in the 960x540 clip: x 25–135, y 432–540 */}
          <div style={{ position: 'absolute', left: '2.6%', top: '80%', width: '11.5%', height: '20%', background: 'rgb(245,246,250)' }} />
        </div>
      </div>
    </div>
  );
};

/** One real English screen per line: the short check → a hard question's video → a core-formula video → the topic path → the review notebook (错题本). */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const [a, b, c, d, e] = [1, 2, 3, 4, 5].map((i) => lineAt(s, i));
  if (fr < a - 6) return null;
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 640, display: 'flex', justifyContent: 'center' }}>
      {fr < b
        ? <IPad img={img('check', 'png')} start={a - 6} hl={[{ rect: [415, 915, 1560, 220], at: a + 20, pill: true }]} />
        : fr < c
          ? <Player w={980} />
          : fr < d
            ? <Screen src={TEX('formula')} texW={TW} crop={[0, 0, 1854, 920]} width={980} />
            : fr < e
              ? <IPad img={img('path', 'png')} start={d} cam={[{ at: d, x: 640, y: 820, z: 1.3 }]} hl={[{ rect: [190, 320, 1000, 335], at: d + 20 }]} />
              : <IPad img={img('notebook', 'png')} start={e} cam={[{ at: e + 45, x: 1180, y: 1300, z: 1.35 }]} hl={[{ rect: [440, 200, 900, 170], at: e + 20 }, { rect: [630, 1580, 112, 52], at: e + 75, pill: true }]} />}
    </div>
  );
};

/** Teach back: the kid explains the question to the AI tutor; "You explained it!" lights up. */
const Teach: React.FC<{ s: Scene }> = ({ s }) => {
  const b = lineAt(s, 1);
  return (
    <div style={{ position: 'absolute', left: 50, width: 980, top: 650 }}>
      <Sfx at={b + 30} src={SFX.riser} volume={0.25} />
      <Swap items={[
        { at: 0, node: <Screen src={TEX('teach')} texW={TW} crop={[0, 0, 1854, 1000]} width={980} start={4} out={outBefore(b)} /> },
        { at: b, node: <Screen src={TEX('teach')} texW={TW} crop={[0, 800, 1854, 946]} width={980} hl={[{ rect: [30, 1400, 1794, 150], at: 30 }]} /> },
      ]} />
    </div>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 70], [1.12, 45, 72]], head: '中文讲了*三遍*，\n孩子还是*听不懂*', overlay: ({ s }) => <Bubbles s={s} line={0} lang="zh" parent="这题妈妈再讲一遍哦……" kid="Mom, I still don't get it." /> },
  pile: { img: img('pile'), dim: 0.1, kb: [[1.02, 40, 50], [1.14, 35, 55]], head: '资料存了一大堆，\n*讲解*却没几份', overlay: ({ s }) => <Notes top={820} at={[10, lineAt(s, 1) + 40]} a={<>卷子只有{hl('答案')}</>} b={<>用英文{hl('讲不清')}</>} /> },
  example: { img: img('hook'), blur: true, full: Example },
  lesson: { img: img('lesson'), dim: 0.15, kb: [[1.0, 50, 60], [1.1, 50, 62]], head: '后来我想明白了\n*三件事*', overlay: ({ s }) => <Cards size={52} top={720} ats={[lineAt(s, 1), lineAt(s, 2), lineAt(s, 3)]} items={[['①', '先诊断，再刷题'], ['②', '错题先弄懂「为什么错」'], ['③', '一次只练一个专题']]} /> },
  build: { img: img('build'), dim: 0.15, kb: [[1.0, 50, 45], [1.1, 50, 40]], head: '所以我干脆\n*自己写了一个*', overlay: AppBeat },
  teach: { img: img('end'), dim: 0.15, kb: [[1.0, 50, 50], [1.1, 55, 50]], head: '现在换他来\n*讲给 AI 听*', overlay: Teach },
  end: { img: img('end'), blur: true, dim: 0.25, full: () => <EndQ size={96}>你家讲题，用{acc('中文')}<br />还是{acc('英文')}？</EndQ> },
}, 'zh', AMC_TALK);

const COVER = { src: img('hook'), pos: '50% 45%', lead: '陪娃刷 AMC 8 的第 N 个晚上……', a: <>中文讲了{hl('三遍')}</>, b: <>他回：{hl("I don't get it")}</>, chip: '中文讲题，英文娃听不懂？', size: 80, zoomTall: 1.2 };
export const ShortCover: React.FC = () => <TalkCover h={1920} {...COVER} />;
/** Xiaohongshu cover, 3:4 (1080x1440), registered as `<slug>-cover-3x4`. */
export const ShortCover34: React.FC = () => <TalkCover h={1440} {...COVER} />;
