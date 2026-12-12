// "数学练习，不靠题海" #12 for Xiaohongshu: 做对10道会的题，还是弄懂1道错题？ The method only (no product, no domain or link),
// a Chinese family (the Battles zh family: boy + dad; tools/gen_image.py, battles-homework-nagging-zh nag.jpg the reference).
// English twin: 2026-12-11-math-ten-right-one-wrong (its Versus / Card overlays are reused here).
import React from 'react';
import { staticFile } from 'remotion';
import { BattlesCover, Bubbles, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { AskEnd } from '../../2026-11-30-battles-bedtime-phone/short/Short';
import { MATH } from '../../2026-12-01-math-plan-workbook/short/Short';
import { Card, Versus } from '../../2026-12-11-math-ten-right-one-wrong/short/Short';

export const SLUG = '2026-12-11-math-ten-right-one-wrong-zh';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
const ZH = { ...MATH, series: '数学练习 · 不靠题海' };

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 60], [1.12, 50, 66]], head: '20道题，\n*全对*。', overlay: ({ s }) => <Bubbles s={s} parent="这么快就做完了？" kid="太简单了！" lang="zh" /> },
  question: { img: img('stuck'), dim: 0.3, kb: [[1.0, 50, 50], [1.1, 55, 50]], head: '哪个\n*更有价值*？', overlay: ({ s }) => <Versus s={s} lang="zh" a="已经会的题" b="真正弄懂的错题" /> },
  known: { img: img('both'), dim: 0.3, kb: [[1.0, 50, 60], [1.12, 50, 64]], head: '会的题，\n*不是白练*', overlay: ({ s }) => <Card s={s} lang="zh" rows={[['📅', '隔几天练一次：记得更久', 1], ['📚', '一次刷太多：4周后几乎没有多带来什么', 2]]} src="Rohrer & Taylor (2006)，大学生数学练习研究" /> },
  mistake: { img: img('aha'), dim: 0.25, kb: [[1.0, 50, 55], [1.12, 45, 55]], head: '一道错题，\n可能*教得更多*', overlay: ({ s }) => <Card s={s} lang="zh" rows={[['💡', '错题 + 弄懂错在哪', 0], ['✗', '只打一个叉：帮助有限', 1]]} src="Metcalfe (2017)，《从错误中学习》，Annual Review of Psychology" /> },
  when: { img: img('stuck'), dim: 0.35, kb: [[1.1, 55, 50], [1.2, 50, 55]], head: '多练，\n还是*少练*？', overlay: ({ s }) => <Card s={s} lang="zh" rows={[['🔁', '多练：刚学会的方法、乘法口诀这样的基本功', 1], ['🐢', '少刷题：同一个错误反复出现', 2]]} src="基本功要熟练到不用想：美国国家数学顾问委员会 (2008)" /> },
  tip: { img: img('aha'), kb: [[1.0, 45, 55], [1.12, 50, 58]], head: '让孩子\n*讲给你听*', overlay: ({ s }) => <Card s={s} lang="zh" rows={[['🗣️', '错题讲给你听', 1], ['📆', '过两天再做一遍', 1]]} /> },
  end: { img: img('both'), blur: true, dim: 0.25, full: () => <AskEnd lang="zh" q={'刷题和理解，\n各有各的用处。\n你家孩子现在\n更需要*哪一个*？'} cta="评论区聊聊 👇" /> },
}, 'zh', ZH);

const TITLE = '做对10道会的题，\n还是弄懂\n*1道错题*？', SUB = '刷题和理解，各有各的用处';
export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="zh" accent={MATH.accent} title={'做对10道\n会的题，\n还是弄懂\n*1道错题*？'} sub={SUB} />;
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="zh" accent={MATH.accent} title={TITLE} sub={SUB} h={1440} size={96} />;
