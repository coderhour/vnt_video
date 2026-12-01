// Day 3 for Xiaohongshu (brief: videos/2026-11-29-battles-ipad-fight/week1-brief.md): 孩子说晚安以后，真的睡觉了吗？ The method only,
// a Chinese family, no product, no domain or link. Layout + overlays: the EN short.
import React from 'react';
import { staticFile } from 'remotion';
import { Three, makeBattles, BattlesCover } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { Aap, AskEnd, Late } from '../../2026-11-30-battles-bedtime-phone/short/Short';

export const SLUG = '2026-11-30-battles-bedtime-phone-zh';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);

export const Short = makeBattles({
  hook: { img: img('night'), kb: [[1.0, 50, 50], [1.12, 45, 45]], head: '孩子说完*晚安*，\n关上了房门' },
  late: { img: img('bed'), kb: [[1.0, 50, 60], [1.15, 55, 65]], head: '他真的\n*睡觉*了吗？', overlay: ({ s }) => <Late s={s} t="11:30" /> },
  morning: { img: img('morning'), kb: [[1.0, 40, 60], [1.1, 35, 60]], head: '第二天早上\n*起不来*' },
  blame: { img: img('morning'), dim: 0.15, kb: [[1.1, 35, 60], [1.2, 60, 35]], head: '“你怎么这么\n没有*自控力*？”' },
  mirror: { img: img('bed'), dim: 0.2, kb: [[1.15, 55, 65], [1.25, 50, 45]], head: '大人也未必\n能*忍住不看*' },
  aap: { img: img('charge'), dim: 0.25, kb: [[1.0, 50, 60], [1.12, 45, 70]], head: '儿科医生\n怎么*建议*？', overlay: ({ s }) => <Aap s={s} lang="zh" src="参考：美国儿科学会（AAP）" rows={[['⏰', '睡前1小时不用屏幕'], ['🛏️', '电子设备不进卧室']]} /> },
  three: { img: img('charge'), dim: 0.3, kb: [[1.12, 45, 70], [1.22, 50, 60]], head: '一个*全家*\n都遵守的规则', overlay: ({ s }) => <Three s={s} lang="zh" items={[['⏰', '固定时间结束娱乐'], ['🔌', '手机在客厅充电'], ['👨‍👦', '大人一起遵守']]} /> },
  calm: { img: img('read'), kb: [[1.0, 55, 60], [1.12, 60, 65]], head: '好习惯，\n可以从*改变环境*\n开始' },
  end: { img: img('read'), blur: true, dim: 0.25, full: () => <AskEnd lang="zh" q={'你们家允许孩子\n把手机带进\n*卧室过夜*吗？'} cta="评论区聊聊 👇" /> },
}, 'zh');

const TITLE = '孩子说晚安\n以后，真的\n*睡觉*了吗？', SUB = '手机到底该不该进孩子的卧室？';
export const ShortCover: React.FC = () => <BattlesCover src={img('bed')} lang="zh" title={TITLE} sub={SUB} />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('bed')} lang="zh" title={TITLE} sub={SUB} h={1440} />;
