// Day 1 for Xiaohongshu (brief: videos/2026-11-29-battles-ipad-fight/week1-brief.md, 小红书): the method only, a Chinese family, no product beat, no domain or link
// (render.sh renders a -zh slug with cn: logo without ".ai"), ends on the comment question. Layout: the EN short's makeBattles.
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { BattlesCover, Bubbles, Clock, Evening, Three, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, ramp } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-11-29-battles-ipad-fight-zh';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);

/** The comment question, big, with a pointer down to the comments. */
const ZhEnd: React.FC<{ s: Scene }> = () => {
  const fr = useCurrentFrame();
  const p = ramp(fr, 6, 18, EASE.out), q = ramp(fr, 30, 16, EASE.overshoot);
  return (
    <AbsoluteFill style={{ fontFamily: ZH_FONT, fontWeight: 900 }}>
      <div style={{ position: 'absolute', left: 70, width: 880, top: 420, fontSize: 96, lineHeight: 1.2, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.6)', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
        你们家更难的是<br /><span style={{ color: '#5dffb4' }}>限制玩多久</span>，<br />还是<span style={{ color: '#5dffb4' }}>到点停下来</span>？
      </div>
      <div style={{ position: 'absolute', left: 70, top: 900, fontSize: 60, color: '#191936', background: '#fff', borderRadius: 999, padding: '18px 44px', opacity: Math.min(1, q), transform: `scale(${0.85 + 0.15 * Math.min(1, q)})` }}>评论区聊聊 👇</div>
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 70], [1.14, 40, 75]], head: '每次关 iPad\n都要*吵一次*？', overlay: ({ s }) => <Bubbles s={s} parent="时间到了！" kid="再玩5分钟！" lang="zh" /> },
  loop: { img: img('watch'), kb: [[1.05, 60, 60], [1.15, 70, 65]], head: '5分钟\n变成了*15分钟*', overlay: Clock },
  reflect: { img: img('watch'), dim: 0.15, kb: [[1.15, 70, 65], [1.25, 60, 40]], head: '是孩子不守规则，\n还是我们*管晚了*？' },
  turn: { img: img('plan'), kb: [[1.0, 50, 55], [1.1, 55, 60]], head: '别等时间到了，\n才开始*管*' },
  three: { img: img('plan'), dim: 0.25, kb: [[1.1, 55, 60], [1.18, 55, 65]], head: '开始之前，\n先定*三件事*', overlay: ({ s }) => <Three s={s} lang="zh" items={[['▶️', '几点开始？'], ['⏹️', '几点结束？'], ['➡️', '结束以后做什么？']]} /> },
  example: { img: img('stop'), dim: 0.2, kb: [[1.0, 50, 60], [1.1, 45, 65]], head: '提前提醒，\n*到点结束*', overlay: ({ s }) => <Evening s={s} lang="zh" steps={[['7:00', '开始玩 iPad'], ['7:25', '提前5分钟提醒'], ['7:30', '结束'], ['7:30', '去洗澡 🚿']]} /> },
  honest: { img: img('stop'), kb: [[1.1, 45, 60], [1.2, 50, 50]], head: '让孩子知道\n*接下来做什么*' },
  calm: { img: img('calm'), kb: [[1.0, 50, 55], [1.12, 60, 60]], head: '改变的是\n*重新谈判*的习惯' },
  end: { img: img('calm'), blur: true, dim: 0.25, full: ZhEnd },
}, 'zh');

const TITLE = '每次关 iPad\n都要*吵一次*？', SUB = '别等时间到了，才开始管。';
export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="zh" title={TITLE} sub={SUB} />;
/** Xiaohongshu cover, 3:4 (1080x1440), registered as `<slug>-cover-3x4`. */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="zh" title={TITLE} sub={SUB} h={1440} />;
