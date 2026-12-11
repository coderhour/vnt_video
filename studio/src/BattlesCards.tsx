import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BrandMark } from './lib/Brand';
import { NUNITO, ZH_FONT } from './lib/fonts';

// "Screen Time Without the Daily Battles" week 1 image posts (brief: videos/2026-11-29-battles-ipad-fight/week1-brief.md):
// Day 2 / 4 / 6 carousels. ZH = Xiaohongshu 3:4 (1080×1440, method only, no product, no link); EN = Instagram / Facebook 4:5
// (1080×1350, may end on a real-app product card). Photos are the matching short's AI stills (Day 1 / 3 / 5, same family).
// Registered as `xhs-<note>-NN`; render with `python3 tools/xhs_cards.py <note>` -> xhs/<note>/NN.png (+ note.md = post text).
// `crop` = [width, left, top] of a product capture in the card's top panel (default: the screen-time planner's right panel).
type Card = { img: string; title: string; sub?: string; body?: string[]; product?: boolean; crop?: [number, number, number] };
type Theme = { bg: string; ink: string; muted: string; accent: string; cover?: string };
type Note = { id: string; slug: string; lang: 'en' | 'zh'; chip: string; theme: Theme; cards: Card[] };

const BEIGE: Theme = { bg: '#f6efe4', ink: '#2a2118', muted: '#7a6a58', accent: '#0aa86f' };
const NIGHT: Theme = { bg: '#0f1b33', ink: '#ffffff', muted: '#a9b6d3', accent: '#f2c46b' };
const GREEN: Theme = { bg: '#eef6ee', ink: '#1d2a22', muted: '#5f7366', accent: '#0aa86f' };
const MATH: Theme = { bg: '#f3f1fb', ink: '#1b1f3a', muted: '#5d6285', accent: '#7b61ff', cover: '#c4b5ff' };
const G = '2026-12-11-math-video-game', N = '2026-12-11-math-if-nothing-changes';
const D1 = '2026-11-29-battles-ipad-fight', D3 = '2026-11-30-battles-bedtime-phone', D5 = '2026-12-01-battles-homework-nagging';

export const BATTLES_NOTES: Note[] = [
  { id: 'battles-d2-3-steps-zh', slug: `${D1}-zh`, lang: 'zh', chip: '家庭屏幕时间管理 · 01', theme: BEIGE, cards: [
    { img: 'hook', title: '孩子到点\n不肯关 *iPad*？', sub: '试试这个3步方法' },
    { img: 'plan', title: 'Step 1\n玩之前，先确定\n*结束时间*', body: ['不要：“先玩一会儿吧。”', '试试：“现在7点，玩到7点半。”'] },
    { img: 'stop', title: 'Step 2\n提前安排\n*结束后做什么*', body: ['7:30 结束游戏 → 洗澡 → 读书或自由活动', '让孩子知道下一件事是什么。'] },
    { img: 'watch', title: 'Step 3\n提前提醒，\n*到点执行*', body: ['还剩5分钟时，提醒孩子准备结束。', '时间到了，理解孩子的不舍，但不临时延长约定的时间。'] },
    { img: 'calm', title: '把规则放在\n*开始之前*', body: ['以前：玩 → 催 → 谈判 → 吵架', '现在：先计划 → 提醒 → 结束 → 下一件事'] },
  ] },
  { id: 'battles-d2-3-steps-en', slug: D1, lang: 'en', chip: 'Screen Time Without the Daily Battles', theme: BEIGE, cards: [
    { img: 'hook', title: 'Stop the\nScreen-Time Battle\nin *3 Steps*', sub: 'Try it tonight.' },
    { img: 'plan', title: 'Step 1\nAgree on an *end time*\nbefore starting', body: ['Not: “Play for a bit.”', 'Try: “It’s 7:00. You can play until 7:30.”'] },
    { img: 'stop', title: 'Step 2\nPlan *what*\n*comes next*', body: ['7:30 iPad off → shower → reading or free time', 'Stopping is easier when kids know what’s next.'] },
    { img: 'watch', title: 'Step 3\nGive a heads-up.\n*Follow through* calmly.', body: ['5 minutes left? A heads-up lets them wrap up.', 'Time’s up: name the feeling, keep the agreed time.'] },
    { img: 'calm', title: 'Put the plan\n*before* screen time', body: ['Before: play → nag → negotiate → fight', 'Now: plan → heads-up → stop → move on'] },
    { img: '2026-11-23-screen-five-more-minutes/img/kid-plan-dialog.png', product: true, title: 'We built *Vantee*\nfor this routine', body: ['✓ You set the rules and daily limits', '✓ Your child plans their own screen time', '✓ Limits are enforced on iPhone and iPad', 'Get started free at vantee.ai'] },
  ] },
  { id: 'battles-d4-bedtime-zh', slug: `${D3}-zh`, lang: 'zh', chip: '家庭屏幕时间管理 · 02', theme: NIGHT, cards: [
    { img: 'bed', title: '孩子晚上\n偷偷玩手机？', sub: '试试这套睡前规则' },
    { img: 'night', title: '睡前一小时，\n*结束娱乐屏幕*', body: ['例如：9:30 睡觉，8:30 结束。'] },
    { img: 'charge', title: '给手机一个\n固定的*“睡觉地点”*', body: ['放在客厅充电，而不是枕头旁边。'] },
    { img: 'read', title: '关掉手机以后，\n还有*别的事可做*', body: ['洗澡、聊天、读书、听音乐。', '需要闹钟？准备一个普通闹钟。'] },
    { img: 'charge', title: '不是孩子\n*一个人*的规则', body: ['家长也参与，让它成为家庭习惯。', '参考：美国儿科学会（AAP）'] },
  ] },
  { id: 'battles-d4-bedtime-en', slug: D3, lang: 'en', chip: 'Screen Time Without the Daily Battles', theme: NIGHT, cards: [
    { img: 'bed', title: 'Late-Night\nScreen Time?', sub: 'Try this bedtime routine.' },
    { img: 'night', title: 'Set a *screen-free*\n*hour* before bed', body: ['Bedtime at 9:30? Screens off at 8:30.'] },
    { img: 'charge', title: 'Give devices a\n*bedtime home*', body: ['Charge them outside the bedroom, not next to the pillow.'] },
    { img: 'read', title: 'Replace scrolling with\na *wind-down routine*', body: ['Shower, read, talk, or relax.', 'Need an alarm? Use a simple alarm clock.'] },
    { img: 'charge', title: 'Make it a\n*family routine*', body: ['Parents can model healthy bedtime habits, too.', 'Source: American Academy of Pediatrics'] },
  ] },
  { id: 'battles-d6-motivation-zh', slug: `${D5}-zh`, lang: 'zh', chip: '家庭屏幕时间管理 · 03', theme: GREEN, cards: [
    { img: 'choose', title: '别只限制屏幕时间，\n也可以让它成为\n*行动的动力*', sub: '先定规则，再谈奖励。' },
    { img: 'nag', title: '奖励不是\n*无限兑换*', body: ['家长先设好娱乐时间上限，', '睡眠、运动和自由活动不受挤压。'] },
    { img: 'card', title: '任务越具体，\n*越容易开始*', body: ['例如：完成数学作业、', '练琴15分钟、整理书包。'] },
    { img: 'done', title: '让孩子知道\n*完成后能获得什么*', body: ['提前约定，不临时讨价还价。', '完成后，认可孩子的努力。'] },
    { img: 'choose', title: '获得屏幕时间，\n*不等于马上就玩*', body: ['让孩子在规则内，', '自己决定什么时候用。'] },
    { img: 'card', title: '奖励是起点，\n*不是终点*', body: ['从家长不断提醒，到孩子逐渐自己管理。', '习惯建立后，慢慢减少对奖励的依赖。'] },
  ] },
  { id: 'battles-d6-motivation-en', slug: D5, lang: 'en', chip: 'Screen Time Without the Daily Battles', theme: GREEN, cards: [
    { img: 'choose', title: 'Turn Screen Time\nInto *Motivation*', sub: 'Set the limits first.' },
    { img: 'nag', title: 'Set *limits* first', body: ['Rewards should never mean unlimited screen time.', 'Sleep, exercise and free play come first.'] },
    { img: 'card', title: 'Make tasks *clear*', body: ['Finish math homework.', 'Practice piano for 15 minutes. Pack your school bag.'] },
    { img: 'done', title: 'Make rewards\n*predictable*', body: ['Agree on the rules ahead of time.', 'Recognize the effort, not just the result.'] },
    { img: 'choose', title: 'Earn it.\nThen *plan* it.', body: ['Let kids choose when to use their screen time, within the rules.'] },
    { img: 'card', title: 'Rewards are a start.\n*Ownership* is the goal.', body: ['From constant reminders to kids running their own routines.', 'As habits form, lean on rewards less.'] },
    { img: '2026-11-23-screen-i-earned-those-gems/img/kid-plan-gems.png', product: true, title: 'How it works\nin *Vantee*', body: ['✓ Parents set screen-time rules', '✓ Kids complete daily challenges and earn gems', '✓ They plan screen time within the limits', 'Try it free at vantee.ai'] },
  ] },
  // "The 1-Week Math Reset" (Math Practice series, after Dan Koe's 1-day protocol: questions first, one boss, daily quests, rules,
  // a check): photos = Math Practice #10 / #11 stills (same family). EN ends on the real plan path; ZH = method only.
  { id: 'math-1-week-reset-zh', slug: G, lang: 'zh', chip: '数学练习 · 一周重启', theme: MATH, cards: [
    { img: `${G}/img/map.jpg`, title: '孩子数学\n*一周重启*计划', sub: '每天15分钟，收藏照着做' },
    { img: `${N}/img/now.jpg`, title: '第1天\n先问孩子\n*3个问题*', body: ['「现在哪部分数学最简单？」', '「哪种题最让你想放弃？」', '「如果数学是一个游戏，怎样才算赢？」'] },
    { img: `${N}/img/hook.jpg`, title: '第2天\n只找*一个* Boss', body: ['挑一个最常卡住的知识点：分数、应用题……', '只挑一个。这个月就打它。'] },
    { img: `${G}/img/payoff.jpg`, title: '第3–6天\n每天*15分钟*，\n固定时间', body: ['比如吃完点心、玩平板之前。', '固定位置，桌上放个计时器。', '到15分钟就停，哪怕正顺手。'] },
    { img: `${G}/img/hook.jpg`, title: '规则\n只*定一次*', body: ['完成当天任务，才解锁屏幕时间。', '不用每天讨价还价。', '做错算努力，跳过才不算。'] },
    { img: `${N}/img/vision.jpg`, title: '第7天\n来一场\n*小 Boss 战*', body: ['同一个知识点出5道题，孩子独立完成。', '和第2天比一比：', '哪怕只多对一道，也值得庆祝。'] },
  ] },
  { id: 'math-1-week-reset-en', slug: G, lang: 'en', chip: 'Math Practice Without the Daily Struggle', theme: MATH, cards: [
    { img: `${G}/img/map.jpg`, title: 'The *1-Week*\nMath Reset', sub: '15 minutes a day. Save this.' },
    { img: `${N}/img/now.jpg`, title: 'Day 1\nAsk *3 questions*', body: ['“Which math feels easy right now?”', '“Which kind makes you want to quit?”', '“If math were a game, what would winning look like?”'] },
    { img: `${N}/img/hook.jpg`, title: 'Day 2\nFind *one* boss', body: ['Pick the one topic that keeps tripping them up: fractions, word problems…', 'Just one. That’s this month’s boss fight.'] },
    { img: `${G}/img/payoff.jpg`, title: 'Days 3–6\n*15 minutes*,\nsame time', body: ['After snack, before screens. Same spot, a timer on the table.', 'Stop at 15, even on a roll.'] },
    { img: `${G}/img/hook.jpg`, title: 'Set the *rules*\nonce', body: ['Quest done, then screen time unlocks.', 'No daily negotiating. Mistakes count as effort; skipping doesn’t.'] },
    { img: `${N}/img/vision.jpg`, title: 'Day 7\nA *mini boss fight*', body: ['5 problems on the boss topic, no help.', 'Compare with Day 2. Celebrate what moved, even one problem.'] },
    { img: `${G}/img/path.png`, product: true, crop: [2050, -30, -10], title: 'Want the plan\n*done for you*?', body: ['✓ A skill check finds the boss topic', '✓ One short challenge a day, worth gems', '✓ Kids plan screen time within your limits', 'Get started free at vantee.ai'] },
  ] },
];
/** `\n` = line break, `*text*` = accent (within one line). */
const Rich: React.FC<{ text: string; accent: string }> = ({ text, accent }) => (
  <>{text.split('\n').map((l, i) => <div key={i}>{l.split(/(\*[^*]+\*)/).map((w, k) => (w.startsWith('*') ? <span key={k} style={{ color: accent }}>{w.slice(1, -1)}</span> : w))}</div>)}</>
);

export const BattlesCard: React.FC<{ note: number; card: number }> = ({ note, card }) => {
  const n = BATTLES_NOTES[note], c = n.cards[card], t = n.theme;
  const font = n.lang === 'zh' ? ZH_FONT : NUNITO;
  const src = staticFile(c.img.includes('/') ? c.img : `${n.slug}/img/${c.img}.jpg`);
  const [cw, cl, ct] = c.crop ?? [2160, -960, -630];
  const page = <div style={{ position: 'absolute', right: 50, top: 46, fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: '#fff', background: 'rgba(0,0,0,0.35)', borderRadius: 999, padding: '6px 20px' }}>{card + 1}/{n.cards.length}</div>;
  if (card === 0)  // cover: full-bleed photo, big title on top
    return (
      <AbsoluteFill style={{ background: t.bg, fontFamily: font }}>
        <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 65%' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,8,6,0.78) 0%, rgba(10,8,6,0.35) 45%, rgba(10,8,6,0) 62%, rgba(10,8,6,0.55) 100%)' }} />
        <div style={{ position: 'absolute', left: 60, width: 960, top: 70 }}>
          <div style={{ display: 'inline-block', fontSize: 30, fontWeight: 800, color: '#fff', border: '2px solid rgba(255,255,255,0.7)', borderRadius: 999, padding: '6px 22px' }}>{n.chip}</div>
          <div style={{ marginTop: 26, fontWeight: 900, fontSize: n.lang === 'zh' ? 104 : 96, lineHeight: 1.12, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.6)' }}><Rich text={c.title} accent={t.cover ?? '#5dffb4'} /></div>
          {c.sub && <div style={{ marginTop: 28, display: 'inline-block', fontWeight: 900, fontSize: 50, color: '#1d1a16', background: '#fff', borderRadius: 20, padding: '10px 28px' }}>{c.sub}</div>}
        </div>
        <div style={{ position: 'absolute', left: 60, bottom: 50, background: '#fff', borderRadius: 999, padding: '12px 30px 18px 22px', display: 'flex' }}><BrandMark size={44} /></div>
      </AbsoluteFill>
    );
  // content card: photo (or app capture) on top, text panel below
  return (
    <AbsoluteFill style={{ background: t.bg, fontFamily: font, color: t.ink }}>
      <div style={{ height: c.product ? '46%' : '50%', overflow: 'hidden', position: 'relative', background: c.product ? '#dfe7e2' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {c.product
          // default: the planner's right panel (2360×1640 capture: duration + gems box), zoomed to be readable
          ? <Img src={src} style={{ position: 'absolute', width: cw, left: cl, top: ct }} />
          : <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 55%' }} />}
        {page}
      </div>
      <div style={{ padding: '56px 64px 0', display: 'flex', flexDirection: 'column', gap: 30 }}>
        <div style={{ fontWeight: 900, fontSize: n.lang === 'zh' ? 84 : 76, lineHeight: 1.18 }}><Rich text={c.title} accent={t.accent} /></div>
        {c.body?.map((b, i) => <div key={i} style={{ fontWeight: 800, fontSize: n.lang === 'zh' ? 48 : 44, lineHeight: 1.35, color: i === c.body!.length - 1 && c.product ? t.accent : t.muted }}>{b}</div>)}
      </div>
      <div style={{ position: 'absolute', right: 56, bottom: 44, background: '#fff', borderRadius: 999, padding: '8px 22px 12px 16px', display: 'flex' }}><BrandMark size={30} /></div>
    </AbsoluteFill>
  );
};
