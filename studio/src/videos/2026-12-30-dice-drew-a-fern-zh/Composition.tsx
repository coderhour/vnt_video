// 趣味数学：骰子画出一片蕨叶, Chinese cut of 2026-12-30-dice-drew-a-fern: same scenes (its Composition.tsx), Chinese voice and on-screen text.
import { AIPanel, Glow } from '../../lib/AIView';
import { EnHint } from '../../lib/Brand';
import { Explainer, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { CoverFern, FernThumb, Lang, SCENES } from '../2026-12-30-dice-drew-a-fern/Composition';
import { AMBER, DieArt } from '../2026-12-30-dice-drew-a-fern/ifs';

export const SLUG = '2026-12-30-dice-drew-a-fern-zh';

const ZH: Record<string, string> = {
  'But how?': '怎么做到的？',
  '4 challenges': '4个挑战',
  '1 banned move': '禁止一种跳法',
  'What is it?': '会是什么？',
  'Shrink': '缩小',
  'Copy': '复制',
  'Repeat': '重复',
  'halfway': '一半',
  '10,000 jumps later…': '跳10000次以后…',
  'A random cloud': '一团乱点',
  'A solid triangle': '实心三角形',
  'Three clumps': '三堆点',
  'Something else?': '别的图案？',
  'Sierpinski': '谢尔宾斯基',
  'triangle': '三角形',
  'nobody': '这里',
  'here!': '没有点！',
  '½ size': '缩小一半',
  'and on, and on…': '一直下去…',
  'dice: which copy': '骰子：选哪一份',
  'rule: the pattern': '规则：画出图案',
  'Copy Machine': '复印机',
  'IN': '放进去',
  'OUT': '出来',
  '← back in': '← 放回去',
  '1 whole picture': '一整张图片',
  'same triangle!': '同一个三角形！',
  'start: 1 stick': '开始：1根小木棍',
  'dice: pick the next rule': '骰子：选下一条规则',
  '4 rules: make the shape': '四条规则：画出形状',
  'own size': '各自的大小',
  'own tilt': '各自的方向',
  'own place': '各自的位置',
  '1 pair of leaves': '1对小叶',
  'rule 1: a little smaller': '规则一：小一点',
  'and a little higher': '也高一点',
  'thinner and thinner ↑': '越往上越细 ↑',
  '1 dot at a time': '每次1个点',
  'different start, same triangle': '开头不同，三角形相同',
  'The pattern lives in the rules': '图案藏在规则里',
  'Iterated': '迭代',
  'Function': '函数',
  'System': '系统',
  '= again and again': '= 一遍又一遍地做',
  '= a rule that moves every point': '= 移动每个点的规则',
  '= a team of rules': '= 一组合作的规则',
  '4 = half of 8': '4 = 8的一半',
  '4 = half of 8, going up': '4 = 8的一半，往上',
  'You are at (6, 2)': '你在 (6, 2)',
  'Jump halfway to': '跳一半，朝顶点',
  '2 copies': '2份',
  '4 copies': '4份',
  '3 copies': '3份',
  '→ 1D': '→ 1维',
  '→ 2D': '→ 2维',
  '→ 1.58D': '→ 1.58维',
  'area × ¾ each round': '每轮面积 × ¾',
  'forever → 0': '一直下去 → 0',
  '3 rules': '3条规则',
  '8 rules, 1/3 size': '8条规则，1/3大小',
  '2 rules + turns': '2条规则 + 旋转',
  '4 rules per side': '每条边4条规则',
  'Only': '只有',
  '4 rules': '4条规则',
  'shrink a little, tilt, slide up': '缩小一点，歪一歪，上移',
  'shrink a lot, lean left': '缩小很多，往左歪',
  'shrink a lot, lean right': '缩小很多，往右歪',
  'squash into the stem': '压扁成叶柄',
  'whole fern': '整片蕨叶',
  '1 leaf': '1片小叶',
  'a leaf on that leaf': '小叶上的小叶',
  '4 rules × 7 = 28 numbers': '4条规则 × 7 = 28个数',
  'one number changes': '只改一个数',
  'After 10,000 jumps?': '跳10000次以后？',
  '4 corners': '4个角',
  'jump halfway': '跳一半',
  'No holes!': '没有洞！',
  '4 × ¼ = the whole square': '4 × ¼ = 整个正方形',
  'jump 2/3 of the way': '跳三分之二',
  'copies are 1/3 size': '每份只有1/3大',
  'gaps → pattern!': '有空隙 → 有图案！',
  '1 banned move:': '禁止一种跳法：',
  'same corner twice': '连续选同一个角',
  '◯ last corner': '◯ 上一个角',
  'banned': '禁止',
  'last 2 jumps: 16 squares': '最后2次跳：16格',
  '4 stay empty': '4格一直空着',
  'again and again…': '一次又一次…',
  'ban the opposite': '禁止斜对面的角',
  'ban the next one ↺': '禁止下一个角 ↺',
  'no repeats': '不能重复',
  'no opposite': '不能选斜对面',
  'no next corner': '不能选下一个',
  'Make your own fractal!': '画一个你自己的分形！',
  'Fun Math': '趣味数学',
};
/** Text with a number in it. */
const RULES: [RegExp, string][] = [
  [/^Challenge (\d)\/4$/, '挑战 $1/4'], [/^([\d,]+) dots$/, '$1个点'], [/^zoom × ([\d,]+)$/, '放大 × $1'], [/^(\d+) triangles$/, '$1个三角形'], [/^round (\d+)$/, '第$1轮'],
  [/^(\d+) in 100$/, '100次里$1次'], [/^([\d,]+) cats?$/, '$1只猫'], [/^(\d+) pairs of leaves$/, '$1对小叶'], [/^(\d+)% left$/, '还剩$1%'], [/^3 rules \+ turn (\d+)°$/, '3条规则 + 转$1°'],
];
const text = (t: string) => {
  const k = t.replace(/\u00a0/g, ' ').trim();
  if (ZH[k]) return t.replace(k, ZH[k]).replace(/ $/, k === 'Jump halfway to' ? '' : ' ');
  const r = RULES.find(([re]) => re.test(k));
  if (r) return k.replace(r[0], r[1]);
  if (/[a-z]{2}/.test(k)) throw new Error(`No Chinese text for "${k}"`); // never let English slip into the Chinese cut
  return t;
};
const LANG = { font: ZH_FONT, text };

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Lang.Provider value={LANG}><Explainer timeline={timeline} scenes={SCENES} badge="趣味数学" font={ZH_FONT} /></Lang.Provider> : null;

export const Thumb: React.FC = () => <FernThumb font={ZH_FONT}>骰子<br /><Glow color={AMBER}>画的？</Glow></FernThumb>;

/** WeChat Channels / Xiaohongshu covers of the long video (3:4 and 4:3). No link. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => (
  <AIPanel style={{ fontFamily: ZH_FONT }}>
    {wide ? <CoverFern w={1440} h={1080} x={800} y={590} s={98} deg={62} /> : <CoverFern w={1080} h={1440} x={540} y={840} s={96} deg={35} />}
    <div style={{ position: 'absolute', left: wide ? 70 : 0, right: wide ? undefined : 0, top: 60, textAlign: wide ? 'left' : 'center', fontSize: wide ? 150 : 140, fontWeight: 900, lineHeight: 1.12, textShadow: '0 4px 26px rgba(5,8,30,0.95), 0 0 50px rgba(5,8,30,0.9)' }}>这片叶子<br /><Glow color={AMBER}>是骰子画的？</Glow></div>
    <svg style={{ position: 'absolute', left: wide ? 1130 : 90, top: wide ? 700 : 1010, overflow: 'visible' }} width={190} height={190} viewBox="-130 -130 260 260"><g transform="rotate(14)"><DieArt n={5} color={AMBER} /></g></svg>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center' }}><EnHint size={44} /></div>
  </AIPanel>
);
