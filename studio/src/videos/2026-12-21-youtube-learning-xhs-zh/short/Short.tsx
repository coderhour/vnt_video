// Xiaohongshu short (brief: videos/2026-12-21-youtube-learning-xhs-zh/script.md): YouTube Learning templates, for parents.
// "妈，我在学习呢！" → three rules (a picked playlist, a daily limit, a quiz after each video) → real English screens of the kid's
// side: the Vantee Village "Youtube Learning" tab (quick montage) → a template's "20 min/day · quiz" → the kid picks a video →
// "up to 20 minutes" / "16 minutes left" / "Doesn't fit today" → the quiz, then the next video unlocks → comment question.
// No product name spoken, no link, no domain (Xiaohongshu). Captures: tools/screen_demo/shots/youtube-learning-xhs.{exs,mjs}.
// Mom and son AI stills (hook.jpg the reference). Layout: the Battles makeBattles + the AMC 家长话题 overlays.
import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { SFX, Sfx } from '../../../lib/Short';
import { ZH_FONT } from '../../../lib/fonts';
import { mix } from '../../2026-11-06-vantee-intro/polish';
import { lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { Cards, EndQ, GOOD, KidBubble, NAVY, Notes, TalkCover, acc, hl, pop } from '../../2026-12-12-amc-talk-us-math-easy-zh/short/Short';

export const SLUG = '2026-12-21-youtube-learning-xhs-zh';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);
const cap = (f: string) => img(f, 'png'); // 2360x1640 captures (iPad 1180x820 @2x)
const TOP = 680;

/** One iPad, its screen picked by frame: [from, capture, extra IPad props, Chinese chip for the ringed English proof: [text, at]].
 * Later cuts skip the entrance animation. */
type Cut = [number, string, Partial<React.ComponentProps<typeof IPad>>?, [string, number]?];
const Chip: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const p = pop(useCurrentFrame(), at);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 20, top: -96, fontFamily: ZH_FONT, fontWeight: 900, fontSize: 46, color: NAVY, background: GOOD, borderRadius: 999, padding: '10px 30px', opacity: Math.min(1, p), transform: `scale(${mix(0.8, 1, Math.min(1, p))})`, transformOrigin: 'left center' }}>{text}</div>
  );
};
export const Screens: React.FC<{ cuts: Cut[] }> = ({ cuts }) => {
  const fr = useCurrentFrame();
  let i = 0;
  cuts.forEach((c, k) => { if (fr >= c[0]) i = k; });
  const [from, f, o = {}, chip] = cuts[i];
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: TOP }}>
      {cuts.slice(1).map((c) => <Sfx key={c[0]} at={c[0]} src={SFX.click} volume={0.2} />)}
      <IPad key={i} img={cap(f)} start={i === 0 ? from : -100} {...o} />
      {chip && <Chip key={`c${i}`} text={chip[0]} at={chip[1]} />}
    </div>
  );
};

const Hook: React.FC<{ s: Scene }> = ({ s }) => (
  <>
    <KidBubble text="妈，我在学习呢！" at={6} top={700} />
    <Notes top={960} at={[lineAt(s, 1) + 10, lineAt(s, 2)]} a={<>一看就是{hl('一小时')}</>} b={<>一个接一个，{hl('停不下来')}</>} />
  </>
);

const Rules: React.FC<{ s: Scene }> = ({ s }) => (
  <Cards size={60} top={720} ats={[lineAt(s, 1), lineAt(s, 2), lineAt(s, 3)]} items={[['①', '片单先选好'], ['②', '每天限时'], ['③', '看完要答题']]} />
);

/** The Youtube Learning tab, flicked through fast, then one template's config line ("20 min/day · … · quiz"). */
const Lists: React.FC<{ s: Scene }> = ({ s }) => {
  const b = lineAt(s, 1);
  return <Screens cuts={[
    [4, 'village-1'], [34, 'village-2'], [64, 'village-3'], [94, 'village-4'],
    [b - 4, 'detail', { cam: [{ at: b + 10, x: 1560, y: 930, z: 1.6 }], hl: [{ rect: [1180, 935, 790, 105], at: b + 26 }] }, ['每天 20 分钟 · 看完有测验', b + 30]],
  ]} />;
};

/** Every row "Ready to watch": the kid taps the one they want. */
const Choose: React.FC = () => (
  <Screens cuts={[[2, 'playlist-ready', { cam: [{ at: 8, x: 1180, y: 420, z: 1.2 }], hl: [{ rect: [1528, 92, 620, 345], at: 26, tap: true }, { rect: [870, 525, 200, 40], at: 34 }] }, ['想看哪个，点哪个', 34]]]} />
);

/** "up to 20 minutes" → "You have 16 minutes left" → the 20:35 video "Doesn't fit today". */
const Limit: React.FC<{ s: Scene }> = ({ s }) => {
  const b = lineAt(s, 1);
  return <Screens cuts={[
    [2, 'player', { hl: [{ rect: [28, 44, 760, 72], at: 14 }] }, ['最多看 20 分钟', 16]],
    [56, 'quiz-done', { cam: [{ at: 60, x: 700, y: 790, z: 1.45 }], hl: [{ rect: [58, 750, 900, 60], at: 74 }] }, ['还剩 16 分钟', 76]],
    [b - 4, 'playlist-budget', { cam: [{ at: b + 6, x: 1830, y: 820, z: 1.5 }], hl: [{ rect: [1528, 603, 620, 482], at: b + 20 }] }, ['20 分钟的长视频：今天放不下', b + 22]],
  ]} />;
};

/** The quiz → the right answer tapped → "CORRECT", the next videos "Ready to watch". */
const Quiz: React.FC<{ s: Scene }> = ({ s }) => {
  const b = lineAt(s, 1);
  return <Screens cuts={[
    [2, 'quiz', { cam: [{ at: 8, x: 907, y: 420, z: 1.3 }] }, ['看完先答题', 10]],
    [28, 'quiz-picked', { cam: [{ at: -100, x: 907, y: 420, z: 1.3 }], hl: [{ rect: [100, 437, 1690, 90], at: 30, tap: true }] }, ['看完先答题', -100]],
    [b - 4, 'quiz-done', { cam: [{ at: -100, x: 907, y: 420, z: 1.3 }, { at: b + 30, x: 907, y: 1250, z: 1.3 }], hl: [{ rect: [100, 353, 1690, 90], at: b + 4 }, { rect: [872, 1458, 180, 42], at: b + 46 }] }, ['答对了，下一个解锁', b + 8]],
  ]} />;
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 70], [1.1, 50, 72]], head: '说是在*学习*，\n一看就*停不下来*', overlay: Hook },
  rules: { img: img('plan'), dim: 0.15, kb: [[1.0, 50, 55], [1.1, 45, 58]], head: '我们的办法：\n*三条规矩*', overlay: Rules },
  lists: { img: img('watch'), dim: 0.25, kb: [[1.0, 50, 50], [1.08, 50, 45]], head: '现成的\n*学习片单*', overlay: Lists },
  choose: { img: img('plan'), dim: 0.25, kb: [[1.05, 45, 55], [1.12, 40, 55]], head: '看哪个，\n*孩子自己挑*', overlay: Choose },
  limit: { img: img('watch'), dim: 0.25, kb: [[1.05, 50, 45], [1.12, 55, 45]], head: '每天*限时*\n*20 分钟*', overlay: Limit },
  quiz: { img: img('end'), dim: 0.25, kb: [[1.0, 50, 50], [1.08, 55, 50]], head: '看完一个，\n先*答题*', overlay: Quiz },
  end: { img: img('end'), blur: true, dim: 0.25, full: () => <EndQ size={92}>孩子看 YouTube，<br />是在{acc('学')}，还是在{acc('刷')}？</EndQ> },
}, 'zh', { series: '看 YouTube 也能学', accent: '#c4b5ff', tint: '12,18,42' });

const COVER = { src: img('hook'), pos: '50% 60%', lead: '孩子说：“我在学习呢！”', a: <>一看 YouTube 就{hl('一小时')}</>, b: <>{hl('选片单 · 限时 · 答题')}</>, chip: '看 YouTube，也能真学到东西', size: 76 };
export const ShortCover: React.FC = () => <TalkCover h={1920} {...COVER} />;
/** Xiaohongshu cover, 3:4 (1080x1440), registered as `<slug>-cover-3x4`. */
export const ShortCover34: React.FC = () => <TalkCover h={1440} {...COVER} />;
