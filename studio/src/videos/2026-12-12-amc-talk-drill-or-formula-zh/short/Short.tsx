// "AMC 家长话题" #3 for Xiaohongshu (brief: videos/2026-12-12-amc-talk-drill-or-formula-zh/script.md): "刷真题，还是先学公式？"
// The parent grading the fifth practice test, the two camps, 3 + 7 + 11 + … + 99 by hand vs by the arithmetic-series formula
// (25 terms, 1275), "only formulas panic in the exam too", then the real question: the order. No product beat, no link.
// A dad and son (AI stills, hook.jpg the reference). Shared pieces live in #1's Short.tsx.
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { SFX, Sfx } from '../../../lib/Short';
import { BALOO } from '../../2026-11-18-brand-film-90s/film';
import { lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, mix, ramp } from '../../2026-11-06-vantee-intro/polish';
import { ACC, AMC_TALK, Camp, Cards, EndQ, GOOD, Notes, TalkCover, acc, hl, pop } from '../../2026-12-12-amc-talk-us-math-easy-zh/short/Short';

export const SLUG = '2026-12-12-amc-talk-drill-or-formula-zh';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);

/** 3 + 7 + … + 99: adding term by term (24 additions, error-prone) vs the formula: 25 terms, (3 + 99) × 25 ÷ 2 = 1275. */
const Example: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const L1 = lineAt(s, 1), L2 = lineAt(s, 2), L3 = lineAt(s, 3);
  const bg = ramp(fr, 0, 12, EASE.out);
  // the hand count: addition k of 24 gives the sum of the first k+1 terms = (k+1)(2k+3)
  const kP = ramp(fr, L1 + 10, 90, EASE.smooth), k = Math.max(1, Math.round(24 * kP));
  const hand = ramp(fr, L1, 12, EASE.out) * (1 - 0.6 * ramp(fr, L2, 12, EASE.out));
  const wrong = ramp(fr, L1 + 105, 10, EASE.out); // a slip on the way: the red ✗
  const row = (at: number) => { const p = ramp(fr, at, 14, EASE.out); return { opacity: p, transform: `translateX(${(1 - p) * 50}px)` }; };
  const done = pop(fr, L3 + 170);
  const box: React.CSSProperties = { position: 'absolute', left: 70, width: 940, borderRadius: 30, padding: '22px 34px', fontFamily: BALOO, fontWeight: 800, color: '#fff' };
  const label = (t: string, c: string) => <span style={{ fontFamily: ZH_FONT, fontWeight: 900, fontSize: 42, color: c, marginRight: 18 }}>{t}</span>;
  return (
    <AbsoluteFill style={{ background: `rgba(12,18,42,${0.92 * bg})` }}>
      {[8, 30, 52, 90].map((at, i) => <Sfx key={i} at={at} src={SFX.click} volume={0.22} />)}
      <Sfx at={L1 + 105} src={SFX.buzz} volume={0.2} />
      <Sfx at={L2 + 6} src={SFX.click} volume={0.3} />
      <Sfx at={L3 + 6} src={SFX.click} volume={0.3} />
      <Sfx at={L3 + 139} src={SFX.riser} volume={0.3} />
      {/* the question */}
      <div style={{ position: 'absolute', top: 330, left: 0, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'baseline', fontFamily: BALOO, fontWeight: 800, fontSize: 86, color: '#fff' }}>
        {['3', ' + 7', ' + 11', ' + … + 99'].map((t, i) => { const p = pop(fr, [8, 30, 52, 90][i]); return <span key={i} style={{ whiteSpace: 'pre', opacity: Math.min(1, p) }}>{t}</span>; })}
        <span style={{ whiteSpace: 'pre', opacity: ramp(fr, 110, 10, EASE.out) }}> = </span>
        {done > 0 ? <span style={{ color: GOOD, opacity: Math.min(1, done), transform: `scale(${mix(0.7, 1, Math.min(1, done))})`, display: 'inline-block' }}>1275</span> : <span style={{ color: ACC, opacity: ramp(fr, 110, 10, EASE.out) }}>?</span>}
      </div>
      {/* by hand */}
      <div style={{ ...box, top: 520, background: 'rgba(255,255,255,0.08)', border: '3px solid rgba(255,255,255,0.25)', opacity: hand }}>
        <div>{label('一项一项加', '#ffb4b4')}<span style={{ fontSize: 40, color: 'rgba(255,255,255,0.75)' }}>第 {k} / 24 次加法</span></div>
        <div style={{ fontSize: 76, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>
          = {(k + 1) * (2 * k + 3) - (wrong > 0.5 ? 40 : 0)}
          <span style={{ marginLeft: 24, color: '#ff7a7a', opacity: wrong }}>✗ 容易算错</span>
        </div>
      </div>
      {/* the formula */}
      <div style={{ ...box, top: 800, background: 'rgba(196,181,255,0.12)', border: `3px solid ${ACC}`, ...row(L2) }}>
        <div>{label('等差数列公式', ACC)}</div>
        <div style={{ fontSize: 60, marginTop: 8 }}>项数 = (99 − 3) ÷ 4 + 1 = <span style={{ color: GOOD }}>25</span></div>
        <div style={{ fontSize: 60, marginTop: 8, ...row(L3) }}>和 = (3 + 99) × 25 ÷ 2 = <span style={{ color: GOOD }}>1275</span> <span style={{ color: GOOD, opacity: Math.min(1, done) }}>✓</span></div>
      </div>
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 45, 60], [1.12, 40, 58]], head: '刷到*第5套*，\n同一类题*还在错*', overlay: ({ s }) => <Notes top={760} at={[lineAt(s, 1), lineAt(s, 1) + 30]} a={<>题刷得{hl('还不够')}？</>} b={<>还是方法{hl('不对')}？</>} /> },
  campA: { img: img('campA'), dim: 0.1, kb: [[1.0, 50, 60], [1.1, 55, 62]], head: '有的家长说：\n*真题最重要*', overlay: () => <Camp tag="A 真题派" color="#2f4aa8" lines={['真题最像考试，', '题感和速度靠一套套刷。']} /> },
  campB: { img: img('campB'), dim: 0.1, kb: [[1.0, 50, 55], [1.1, 50, 60]], head: '也有家长说：\n*先学方法*', overlay: () => <Camp tag="B 方法派" color="#7b61ff" lines={['刷了十套，', '同一类题换个数字照样错。']} /> },
  example: { img: img('campB'), blur: true, full: Example },
  both: { img: img('campA'), dim: 0.2, kb: [[1.1, 55, 62], [1.2, 60, 60]], head: '只会公式，\n考场上*照样慌*' },
  question: { img: img('question'), dim: 0.2, kb: [[1.0, 50, 60], [1.1, 50, 62]], head: '也许不是二选一，\n而是*顺序*', overlay: ({ s }) => <Cards size={50} ats={[lineAt(s, 1), lineAt(s, 1) + 50]} items={[['①', '先刷题找漏洞 → 再补方法'], ['②', '先学透方法 → 再用真题检验']]} /> },
  end: { img: img('end'), blur: true, dim: 0.25, full: () => <EndQ size={96}>你家是{acc('哪一派')}？<br />现在{acc('怎么练')}？</EndQ> },
}, 'zh', AMC_TALK);

const COVER = { src: img('hook'), pos: '40% 15%', lead: '改到第五套真题，同一类题又错了……', a: <>是题刷得{hl('还不够')}？</>, b: <>还是方法{hl('不对')}？</>, chip: 'AMC 8：刷真题还是先学公式？', size: 76, zoomTall: 1.35 };
export const ShortCover: React.FC = () => <TalkCover h={1920} {...COVER} />;
/** Xiaohongshu cover, 3:4 (1080x1440), registered as `<slug>-cover-3x4`. */
export const ShortCover34: React.FC = () => <TalkCover h={1440} {...COVER} />;
