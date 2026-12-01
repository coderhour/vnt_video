// "Screen Time Without the Daily Battles" #3 (week 1, Day 5; brief: videos/2026-11-29-battles-ipad-fight/week1-brief.md):
// "Homework before gaming. So why are you still nagging?" Light-green homework stills (tools/gen_image.py, Day 1's hook as the
// family reference). EN: the method + one Vantee beat on real app captures (screen-control shorts' captures and their tuned
// cam/hl values, fictional demo family) + the vantee.ai end card. ZH (-zh): the method only, no product, no link.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { CtaPill } from '../../../lib/Short';
import { T } from '../../2026-11-18-brand-film-90s/film';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { BattlesCover, Bubbles, Head, Three, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-01-battles-homework-nagging';
const GEMS = (f: string) => staticFile(`2026-11-23-screen-i-earned-those-gems/img/${f}.png`);
const HW = (f: string) => staticFile(`2026-11-23-screen-can-i-play-before-homework/img/${f}.png`);

/** Real app: parent rules (gem rate) -> kid's Home with today's homework challenge -> the planner spending gems. */
const AppBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a = lineAt(s, 2), b = lineAt(s, 3);
  return (
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 560, display: 'flex', justifyContent: 'center' }}>
      {fr < a
        ? <IPad img={GEMS('parent-rules')} cam={[{ at: 14, x: 1180, y: 680, z: 1.7 }]} hl={[{ rect: [480, 604, 616, 94], at: 30 }, { rect: [1145, 484, 712, 455], at: 50 }]} />
        : fr < b
          ? <IPad img={HW('kid-home-before')} start={a} cam={[{ at: a, x: 1250, y: 1100, z: 1.7 }]} hl={[{ rect: [750, 1086, 990, 70], at: a + 14 }]} />
          : <IPad img={GEMS('kid-plan-gems')} start={b} cam={[{ at: b, x: 1680, y: 1150, z: 1.9 }]} hl={[{ rect: [1215, 975, 930, 230], at: b + 14 }]} />}
    </div>
  );
};

const EnEnd: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (at: number) => ({ opacity: ramp(fr, at, 14, EASE.out), transform: `translateY(${(1 - ramp(fr, at, 14, EASE.out)) * 24}px)` });
  return (
    <AbsoluteFill>
      <Head text={'Which task do\nyou remind your\nkid about *most*?'} lang="en" size={92} />
      <div style={{ position: 'absolute', left: 120, width: 740, top: 730, padding: '40px 40px', borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#000', strength: 0.6 }), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, ...a(16) }}>
        <BrandMark size={80} />
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink, textAlign: 'center', lineHeight: 1.2 }}>Set limits. Kids <span style={{ color: T.g500 }}>earn</span>,<br />then <span style={{ color: T.g500 }}>plan</span> their screen time.</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub }}>iPhone · iPad · Web</div>
        <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 88, ...a(30) }} />
      </div>
      <CtaPill start={40} y={1200} text="Get started free at vantee.ai" />
    </AbsoluteFill>
  );
};

const img = (f: string) => staticFile(`${SLUG}/img/${f}.jpg`);
export const Short = makeBattles({
  hook: { img: img('nag'), kb: [[1.0, 50, 60], [1.12, 40, 65]], head: 'Homework first.\nGaming *after*.' },
  nag: { img: img('later'), kb: [[1.0, 40, 60], [1.12, 35, 65]], head: 'So why are you\nstill *nagging*?', overlay: ({ s }) => <Bubbles s={s} line={0} parent="Homework done?" kid="In a minute!" lang="en" /> },
  why: { img: img('later'), dim: 0.15, kb: [[1.12, 35, 65], [1.22, 60, 40]], head: 'Wanting a reward\n≠ knowing how\nto *start*.' },
  three: { img: img('card'), dim: 0.25, kb: [[1.0, 50, 60], [1.12, 50, 70]], head: 'Try *3 changes*.', overlay: ({ s }) => <Three s={s} lang="en" items={[['📝', 'Specific tasks'], ['✅', 'Clear "done" + reward'], ['🗓️', 'Kid helps plan']]} /> },
  help: { img: img('card'), kb: [[1.12, 50, 70], [1.22, 55, 55]], head: 'Too hard?\nHelp them get\n*unstuck*.' },
  vantee: { img: img('choose'), blur: true, dim: 0.2, head: "That's why we're\nbuilding *Vantee*.", overlay: AppBeat },
  goal: { img: img('done'), kb: [[1.0, 55, 60], [1.12, 60, 65]], head: 'Rewards start it.\n*Ownership*\nis the goal.' },
  end: { img: img('choose'), blur: true, dim: 0.25, full: EnEnd },
}, 'en');

export const ShortCover: React.FC = () => <BattlesCover src={img('nag')} lang="en" title={'Homework First.\nSo Why Are\nYou Still\n*Nagging*?'} sub="Make the routine clear before the reminders begin." />;
