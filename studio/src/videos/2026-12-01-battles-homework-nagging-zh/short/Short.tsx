// Day 5 for Xiaohongshu (brief: videos/2026-11-29-battles-ipad-fight/week1-brief.md): 明明做完作业才能玩，为什么还是天天催？
// The method only, a Chinese family, no product, no domain or link. Layout: Day 1's makeBattles.
import React from 'react';
import { staticFile } from 'remotion';
import { BattlesCover, Bubbles, Three, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { AskEnd } from '../../2026-11-30-battles-bedtime-phone/short/Short';

export const SLUG = '2026-12-01-battles-homework-nagging-zh';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);

export const Short = makeBattles({
  hook: { img: img('nag'), kb: [[1.0, 50, 60], [1.12, 40, 65]], head: '做完作业，\n才能*玩游戏*' },
  nag: { img: img('later'), kb: [[1.0, 40, 60], [1.12, 35, 65]], head: '规则有了，\n还是*天天催*', overlay: ({ s }) => <Bubbles s={s} parent="作业写完了吗？" kid="马上！马上！" lang="zh" /> },
  why: { img: img('later'), dim: 0.15, kb: [[1.12, 35, 65], [1.22, 60, 40]], head: '想要奖励，\n不等于*会开始*' },
  three: { img: img('card'), dim: 0.25, kb: [[1.0, 50, 60], [1.12, 50, 70]], head: '试着改变\n*三件事*', overlay: ({ s }) => <Three s={s} lang="zh" items={[['📝', '任务说具体'], ['✅', '标准和奖励说清楚'], ['🗓️', '孩子参与安排']]} /> },
  help: { img: img('card'), kb: [[1.12, 50, 70], [1.22, 55, 55]], head: '太难了？\n先*帮他一把*' },
  goal: { img: img('done'), kb: [[1.0, 55, 60], [1.12, 60, 65]], head: '自己安排、\n自己开始、\n*自己完成*' },
  end: { img: img('choose'), blur: true, dim: 0.25, full: () => <AskEnd lang="zh" q={'你们家每天\n催得最多的\n是*哪件事*？'} cta="评论区聊聊 👇" /> },
}, 'zh');

const TITLE = '明明做完作业\n才能玩，为什么\n还是*天天催*？', SUB = '有规则，为什么孩子还是不主动？';
export const ShortCover: React.FC = () => <BattlesCover src={img('nag')} lang="zh" title={TITLE} sub={SUB} />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('nag')} lang="zh" title={TITLE} sub={SUB} h={1440} />;
