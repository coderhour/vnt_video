// "AMC 家长话题" #2 for Xiaohongshu (brief: videos/2026-12-12-amc-talk-force-zh/script.md, series brief: brief.md there):
// "孩子不想考 AMC，该不该逼？" The parent's dilemma (放手怕退 / 坚持怕讨厌数学), the two camps, then "先问清是哪一种「不想」"
// with the four reasons. No product beat, no domain or link. Same mom and girl as #1 (AI stills, #1's hook the reference).
// Shared pieces live in #1's Short.tsx.
import React from 'react';
import { staticFile } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { AMC_TALK, Camp, Cards, DarkCard, EndQ, KidBubble, Notes, TalkCover, acc, hl } from '../../2026-12-12-amc-talk-us-math-easy-zh/short/Short';

export const SLUG = '2026-12-12-amc-talk-force-zh';
const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
const A = <>放手，怕她遇难事{hl('就退')}</>, B = <>坚持，怕她{hl('讨厌数学')}</>;

const Why: React.FC<{ s: Scene }> = ({ s }) => (
  <Cards top={640} size={50} ats={[0, 1, 2, 3].map((i) => lineAt(s, i) + 4)}
    items={[['😵', '太难：每次都做不出来'], ['😴', '太无聊：天天刷一样的题'], ['🥱', '太累：时间都被占满'], ['😟', '怕考不好，怕爸妈失望']]} />
);

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 65], [1.1, 45, 68]], head: '孩子说\n*不想考 AMC* 了', overlay: () => <KidBubble at={6} text="“妈妈，我不想考 AMC 了。”" /> },
  dilemma: { img: img('hook'), dim: 0.2, kb: [[1.1, 45, 68], [1.2, 55, 50]], head: '心里两个声音\n在*打架*', overlay: ({ s }) => <Notes at={[lineAt(s, 1), lineAt(s, 2)]} a={A} b={B} /> },
  campA: { img: img('campA'), dim: 0.1, kb: [[1.0, 50, 60], [1.1, 50, 62]], head: '有的家长说：\n*必须坚持*', overlay: () => <Camp tag="A 坚持派" color="#2f4aa8" lines={['兴趣是坚持出来的，', '这次放弃，下次还会放弃。']} /> },
  campB: { img: img('campB'), dim: 0.1, kb: [[1.0, 50, 62], [1.1, 45, 64]], head: '也有家长说：\n*别逼了*', overlay: () => <Camp tag="B 兴趣派" color="#7b61ff" lines={['逼出来一个奖，', '换来讨厌数学的孩子？']} /> },
  twist: { img: img('talk'), blur: true, full: () => <DarkCard size={100}>两边都有道理。<br />但先问清楚：<br />是哪一种{acc('「不想」')}？</DarkCard> },
  why: { img: img('talk'), dim: 0.3, kb: [[1.0, 50, 60], [1.1, 50, 64]], head: '是哪一种\n*「不想」*？', overlay: Why },
  turn: { img: img('talk'), dim: 0.1, kb: [[1.1, 50, 64], [1.2, 55, 60]], head: '想放弃的不是数学，\n而是*这种练法*' },
  end: { img: img('end'), blur: true, dim: 0.25, full: () => <EndQ size={96}>你家是{acc('孩子想考')}，<br />还是{acc('家长想考')}？</EndQ> },
}, 'zh', AMC_TALK);

const COVER = { src: img('hook'), pos: '50% 62%', lead: '孩子说：“我不想考 AMC 了。”', a: A, b: B, chip: '孩子不想考，你会逼吗？', size: 80 };
export const ShortCover: React.FC = () => <TalkCover h={1920} {...COVER} />;
/** Xiaohongshu cover, 3:4 (1080x1440), registered as `<slug>-cover-3x4`. */
export const ShortCover34: React.FC = () => <TalkCover h={1440} {...COVER} />;
