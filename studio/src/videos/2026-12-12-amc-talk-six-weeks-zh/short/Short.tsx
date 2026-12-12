// "AMC 家长话题" #4 for Xiaohongshu (brief: videos/2026-12-12-amc-talk-six-weeks-zh/script.md): "离 AMC 8 只剩一个多月，做什么
// 最有用？" The parent's dilemma (多刷怕累 / 少刷怕不够), then the last weeks as four plan cards (timed mock + sort mistakes,
// weak spots only, pacing, stop) and a summary to screenshot. Says "一个多月", not a week count, so it stays true whenever it
// is posted in December. AMC 8: 25 questions, 40 minutes, no penalty for wrong answers. A mom and son (AI stills).
import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { SFX, Sfx } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { AMC_TALK, Cards, EndQ, Notes, TalkCover, acc, hl } from '../../2026-12-12-amc-talk-us-math-easy-zh/short/Short';

export const SLUG = '2026-12-12-amc-talk-six-weeks-zh';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);

const WEEKS: [string, string][] = [['第 1 周', '限时模考'], ['中间 2–3 周', '只练弱项'], ['倒数第 2 周', '练节奏'], ['最后 1 周', '收手']];

/** One plan card: the week chip, the step, its bullets (bullet i appears at `ats[i]`). */
const Week: React.FC<{ i: number; bullets: string[]; ats: number[] }> = ({ i, bullets, ats }) => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 4, 18, EASE.out);
  return (
    <div style={{ position: 'absolute', left: 70, width: 940, top: 330, background: 'rgba(255,255,255,0.96)', borderRadius: 40, padding: '40px 48px', boxShadow: softShadow(24, { color: '#000', strength: 0.55 }), opacity: p, transform: `translateY(${(1 - p) * 40}px)`, fontFamily: ZH_FONT, fontWeight: 900 }}>
      <Sfx at={4} src={SFX.click} volume={0.3} />
      <div style={{ display: 'inline-block', fontSize: 46, color: '#fff', background: T.lilac, borderRadius: 16, padding: '6px 24px' }}>{WEEKS[i][0]}</div>
      <div style={{ fontSize: 100, color: T.ink, margin: '16px 0 10px' }}>{WEEKS[i][1]}</div>
      {bullets.map((b, k) => {
        const q = ramp(fr, ats[k], 14, EASE.out);
        return (
          <div key={k} style={{ display: 'flex', gap: 18, fontSize: 52, lineHeight: 1.35, color: T.ink, opacity: q, transform: `translateX(${(1 - q) * 40}px)`, marginTop: 10 }}>
            <Sfx at={ats[k]} src={SFX.click} volume={0.22} />
            <span style={{ color: T.lilac }}>●</span><span>{b}</span>
          </div>
        );
      })}
    </div>
  );
};

/** End: the comment question, then the four steps as one card to screenshot. */
const End: React.FC<{ s: Scene }> = () => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 40, 16, EASE.out);
  return (
    <>
      <EndQ size={88} pill="先收藏，考前再看 ⭐">现在模考{acc('多少分')}？<br />最想提高{acc('哪一类')}？</EndQ>
      <div style={{ position: 'absolute', left: 70, width: 940, top: 900, background: 'rgba(255,255,255,0.95)', borderRadius: 32, padding: '26px 36px', opacity: p, fontFamily: ZH_FONT, fontWeight: 900, boxShadow: softShadow(20, { color: '#000', strength: 0.5 }) }}>
        {WEEKS.map(([w, t], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '10px 0', fontSize: 46, color: T.ink }}>
            <span style={{ width: 280, color: T.lilac }}>{w}</span><span>{t}</span>
          </div>
        ))}
      </div>
    </>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 45, 60], [1.12, 40, 62]], head: '离 AMC 8\n只剩*一个多月*', overlay: ({ s }) => <Notes at={[lineAt(s, 1), lineAt(s, 1) + 60]} a={<>多刷，怕孩子{hl('累了烦了')}</>} b={<>少刷，又怕{hl('不够')}</>} /> },
  debate: { img: img('mock'), dim: 0.2, kb: [[1.0, 50, 60], [1.1, 55, 62]], head: '最后几周，\n*怎么排*？', overlay: () => <Cards ats={[10, 100]} items={[['📚', '多刷新题'], ['🔁', '回头把错题弄懂']]} /> },
  w1: { img: img('mock'), dim: 0.15, kb: [[1.05, 50, 65], [1.15, 50, 70]], overlay: ({ s }) => <Week i={0} ats={[30, lineAt(s, 1) + 4]} bullets={['40 分钟一套，严格限时', '错题分三类：不会 / 粗心 / 没时间']} /> },
  w2: { img: img('focus'), dim: 0.15, kb: [[1.05, 50, 65], [1.15, 45, 70]], overlay: () => <Week i={1} ats={[20, 110]} bullets={['只练错得最多的 2–3 类题', '每天 30 分钟，胜过周末 3 小时']} /> },
  w3: { img: img('mock'), dim: 0.15, kb: [[1.15, 50, 70], [1.25, 55, 70]], overlay: ({ s }) => <Week i={2} ats={[20, 90, lineAt(s, 1) + 4]} bullets={['再做 2 套限时模考', '基础题不拖，给难题留时间', '答错不扣分：每题都要填']} /> },
  w4: { img: img('rest'), dim: 0.15, kb: [[1.0, 50, 65], [1.1, 55, 65]], overlay: () => <Week i={3} ats={[30, 70, 110]} bullets={['不碰新难题', '只看错题本，保持手感', '睡够觉']} /> },
  end: { img: img('sort'), blur: true, dim: 0.25, full: End },
}, 'zh', AMC_TALK);

const COVER = { src: img('hook'), pos: '50% 55%', lead: '离 AMC 8 只剩一个多月……', a: <>多刷，怕孩子{hl('累了烦了')}</>, b: <>少刷，又怕{hl('不够')}</>, chip: '最后几周这样排（建议收藏）', size: 80 };
export const ShortCover: React.FC = () => <TalkCover h={1920} {...COVER} />;
/** Xiaohongshu cover, 3:4 (1080x1440), registered as `<slug>-cover-3x4`. */
export const ShortCover34: React.FC = () => <TalkCover h={1440} {...COVER} />;
