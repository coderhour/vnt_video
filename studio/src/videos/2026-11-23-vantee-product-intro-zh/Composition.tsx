// Chinese (zh-Hans) cut of ../2026-11-23-vantee-product-intro (copy; on-screen text translated, same English app captures).
// Homepage product video (1920x1080, ~66 s), spec: "Vantee Homepage Product Video — Creative Spec v1.0" (asset-audit.md).
// Limits -> challenge -> gems -> redeem & plan -> time's up -> AI coaches -> brand close. Scenes 2-6 are one continuous
// real run of the fictional `product` demo family on local dev (tools/screen_demo/shots/product-intro.{exs,mjs}):
// Sarah's settings (Leo has 24 gems) -> Leo checks in "Read for 10 minutes" (+1 = 25) -> plans Entertainment Apps
// 4:00 PM for 30 min (6 gems, within the 45 min weekday limit) -> 4:00-4:30 on his plan, chip 30/45 min.
// Scene 7 = real booth captures (math explanation, writing feedback). Layout: the brand film's makeFilm (landscape).
// NOT shown: Apple's Screen Time shield. Rule 2 of the spec needs genuine device footage; drop it in as
// public/<SLUG>/restriction.mp4 and set RESTRICTION = true (scene "timesup" then plays it instead of the app's own end card).
import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, EndCard, Mascot, Screen, Swap, T, atL, makeFilm, useV, type Seg } from '../2026-11-18-brand-film-90s/film';
import type { Scene } from '../../lib/Explainer';
import { Img } from 'remotion';
import { NUNITO } from '../../lib/fonts';
import { SFX, Sfx } from '../../lib/Short';
import { IPad } from '../2026-11-23-screen-five-more-minutes/short/Short';
import { WindowClock } from '../2026-11-23-screen-timer-isnt-the-bad-guy/short/Short';
import { EASE, mix, ramp, softShadow } from '../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-11-23-vantee-product-intro-zh';
const EN = '2026-11-23-vantee-product-intro'; // its captures (English app UI: the screen-time screens are mostly untranslated in zh-Hans)
const RESTRICTION = false; // ponytail: flip once real device footage of the iOS shield exists
const src = (f: string) => staticFile(`${EN}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];
const W = 900; // iPad frame width in the right-hand column
const GEM = staticFile('brand/sfx/fs-817466.mp3'); // "Cliche Magic Spell Sound" (music box), CC0
const END = staticFile('brand/sfx/fs-521643.mp3'); // grand piano note, CC0

/** Parent asks, kid bargains: both on screen from frame 0 (the opening frame shows the whole moment); when the voice
 * quotes the kid, the clock jumps 7:30 -> 7:35 and the kid's bubble pulses. No faces, no blame. */
const TALK = [
  { t: '该把iPad收起来了。', kid: false },
  { t: '就再玩5分钟嘛！', kid: true },
];
const QUOTE = 106; // frame of “就再玩5分钟嘛！” (line 2) in the zh narration
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  const pulse = 1 + 0.07 * Math.sin(Math.PI * ramp(fr, QUOTE, 14, EASE.smooth));
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 30 }}>
      <Sfx at={QUOTE} src={SFX.click} volume={0.3} />
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 44, color: fr >= QUOTE ? '#c62828' : T.sub, background: '#fff', borderRadius: 999, padding: '8px 30px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10 }}>
        🕖 晚上 {fr >= QUOTE ? '7:35' : '7:30'}
      </div>
      {TALK.map((b, i) => (
        <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: 720, transform: b.kid ? `scale(${pulse})` : undefined, transformOrigin: 'left bottom' }}>
          <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 56, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: b.kid ? 8 : 38, borderBottomRightRadius: b.kid ? 38 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>{b.t}</div>
          <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? '孩子' : '家长'}</div>
        </div>
      ))}
    </div>
  );
};

/** Overview before the walkthrough: the three steps as cards (the app's own 3D icons), each popping in on its line.
 * Numbers match the demo family the detail scenes show: 45 min on school days, +1 gem for "Read for 10 minutes",
 * Entertainment Apps 30 min = 6 gems. */
const Overview: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const { v } = useV(); // portrait: the three cards stack
  const lp = ramp(fr, 0, 20, EASE.out);
  const card = (i: number, icon: string, title: string, body: React.ReactNode) => {
    const at = atL(s, i + 1) - 4, p = ramp(fr, at, 18, EASE.overshoot), lit = ramp(fr, at, 10, EASE.out);
    return (
      <div key={i} style={{ width: v ? 860 : 500, height: v ? 360 : 430, borderRadius: 40, background: 'rgba(255,255,255,0.92)', boxShadow: softShadow(30, { color: '#05472f' }), padding: '36px 36px 30px', display: 'flex', flexDirection: 'column', gap: 26, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 50}px) scale(${mix(0.9, 1, p)})`, border: `3px solid rgba(12,194,129,${0.35 * lit})` }}>
        <Sfx at={at} src={SFX.click} volume={0.25} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Img src={src(icon)} style={{ width: 104, height: 104, objectFit: 'contain' }} />
          <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 44, lineHeight: 1.05, color: T.g800 }}>{title}</div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18 }}>{body}</div>
      </div>
    );
  };
  const t1 = atL(s, 1), t2 = atL(s, 2), t3 = atL(s, 3);
  const bar = ramp(fr, t1 + 10, 30, EASE.smooth);
  const row = (label: string, right: string, on: boolean, at: number) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: NUNITO, fontWeight: 800, fontSize: 32, color: T.ink }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, border: `3px solid ${T.g500}`, background: on && fr >= at ? T.g500 : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>{on && fr >= at ? '✓' : ''}</div>
      <span style={{ flex: 1 }}>{label}</span><span style={{ color: T.sub }}>{right}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <Img src={staticFile('2026-11-06-vantee-intro/img/Vantee_Logo_2x.png')} style={{ position: 'absolute', top: v ? 170 : 110, height: 96, opacity: lp, transform: `translateY(${(1 - lp) * 20}px)` }} />
      <div style={{ position: 'absolute', top: v ? 340 : 290, display: 'flex', flexDirection: v ? 'column' : 'row', gap: v ? 34 : 46 }}>
        {card(0, 'step_wrap_up', '设定屏幕时间上限', <>
          <div style={{ height: 30, borderRadius: 15, background: '#e8f7f0', overflow: 'hidden' }}><div style={{ width: `${bar * 62}%`, height: '100%', borderRadius: 15, background: `linear-gradient(90deg, #7fe0b8, ${T.g500})` }} /></div>
          <div style={{ textAlign: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: T.ink }}>45分钟 <span style={{ color: T.sub, fontWeight: 800, fontSize: 32 }}>/ 上学日</span></div>
        </>)}
        {card(1, 'gem_win2x', '完成挑战，赚取宝石', <>
          {row('阅读10分钟', '', true, t2 + 16)}
          <div style={{ alignSelf: 'flex-end', fontFamily: BALOO, fontWeight: 800, fontSize: 52, color: '#fff', background: `linear-gradient(90deg, #a48bff, ${T.lilac})`, borderRadius: 999, padding: '4px 34px', transform: `scale(${mix(0.6, 1, ramp(fr, t2 + 28, 14, EASE.overshoot))})`, opacity: ramp(fr, t2 + 28, 8, EASE.out) }}>+1 💎</div>
        </>)}
        {card(2, 'step_plan', '规划屏幕时间', <>
          {row('娱乐应用', '30分钟', true, t3 + 16)}
          <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: T.sub, textAlign: 'right' }}>下午4:00 · 6颗宝石</div>
        </>)}
      </div>
      <Mascot start={6} size={230} style={{ position: 'absolute', left: 70, bottom: 40 }} />
    </AbsoluteFill>
  );
};

/** Two real screens in one slot: `a` until frame `swap`, then `b` (which starts its own entrance at `swap`). */
const Two: React.FC<{ swap: number; a: React.ReactNode; b: React.ReactNode }> = ({ swap, a, b }) => {
  const fr = useCurrentFrame();
  return fr < swap ? <div style={{ opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}>{a}</div> : <>{b}</>;
};

const Film = makeFilm({  // also the 9:16 cut: film.tsx lays out each scene for portrait (useV)
  problem: { at0: true, head: two('就再玩', '5分钟？'), view: Bubbles },
  // Parent, iPad app: "Entertainment app controls" (which apps Vantee limits) -> weekday/weekend fun limits -> gem rule
  overview: { full: Overview },
  limits: { kicker: '第1步 · 设定上限', head: two('你来设定', '上限。'), view: () => (
    <Two swap={150}
      a={<IPad w={W} img={src('parent-apps')} cam={[{ at: 20, x: 1840, y: 1300, z: 2.0 }, { at: 92, x: 1840, y: 500, z: 2.0 }]}
        hl={[{ rect: [1440, 1270, 800, 195], at: 40 }, { rect: [1440, 420, 800, 75], at: 108 }, { rect: [1440, 518, 800, 75], at: 120 }]} />}
      b={<IPad w={W} img={src('parent-rules')} start={150} cam={[{ at: 150, x: 1170, y: 900, z: 1.45 }]}
        hl={[{ rect: [1145, 484, 713, 455], at: 168 }, { rect: [479, 1249, 1379, 74], at: 200 }]} />} />
  ) },
  // Kid: the parent-set "Read for 10 minutes" card (Today's Reward 1 gem) -> the real check-in
  challenge: { kicker: '第2步 · 赚取宝石', head: two('完成', '挑战。'), view: () => (
    <Two swap={150}
      a={<IPad w={W} img={src('kid-card')} cam={[{ at: 30, x: 1245, y: 1150, z: 1.8 }]}
        hl={[{ rect: [763, 1090, 360, 60], at: 60 }, { rect: [1518, 1526, 206, 80], at: 110 }]} />}
      b={<IPad w={W} img={src('kid-checkin-form')} start={150} cam={[{ at: 150, x: 1165, y: 600, z: 1.5 }]}
        hl={[{ rect: [447, 392, 271, 100], at: 175 }, { rect: [447, 635, 266, 198], at: 200 }, { rect: [1619, 894, 266, 113], at: 235 }]} />} />
  ) },
  // "Challenge completed! +1", then the header balance 25 (it was 24 on Sarah's screen)
  gems: { kicker: '第2步 · 赚取宝石', head: two('赚取', '宝石。'), view: () => (
    <>
      <Sfx at={14} src={GEM} volume={0.22} />
      <Two swap={110}
        a={<IPad w={W} img={src('kid-done-1500')} cam={[{ at: 8, x: 1165, y: 560, z: 2.2 }]} hl={[{ rect: [1090, 505, 160, 75], at: 16, pill: true }]} />}
        b={<IPad w={W} img={src('kid-home-after')} start={110} cam={[{ at: 110, x: 1700, y: 300, z: 1.7 }]} hl={[{ rect: [1470, 25, 190, 80], at: 130, pill: true }]} />} />
    </>
  ) },
  // Planner: Entertainment Apps, 4:00 PM, 30 min = 6 gems, 45 min left to exchange today -> Add to plan -> 4:00-4:30, 30/45 min
  plan: { kicker: '第3步 · 规划屏幕时间', head: two('兑换', '并规划。'), view: () => (
    <Two swap={150}
      a={<IPad w={W} img={src('kid-plan-dialog')} cam={[{ at: 10, x: 1680, y: 1080, z: 1.7 }, { at: 62, x: 1680, y: 760, z: 1.7 }, { at: 110, x: 1680, y: 1200, z: 1.7 }]}
        hl={[{ rect: [1212, 979, 929, 226], at: 22 }, { rect: [1212, 703, 929, 100], at: 72 }, { rect: [1212, 838, 929, 100], at: 84 }, { rect: [1898, 1428, 241, 86], at: 125, pill: true }]} />}
      b={<IPad w={W} img={src('kid-plan-after')} start={150} cam={[{ at: 150, x: 900, y: 420, z: 1.9 }]}
        hl={[{ rect: [319, 540, 803, 85], at: 168 }]} />} />
  ) },
  // The 4:00-4:30 window as a clock, then the app's own words: "When time is up, your planned screen time ends."
  timesup: { kicker: '第3步 · 规划屏幕时间', head: two('时间', '到了。'), view: () => {
    const fr = useCurrentFrame();
    if (RESTRICTION) return <div style={{ width: W, borderRadius: 40, overflow: 'hidden', boxShadow: softShadow(30, { color: '#05472f' }) }}><OffthreadVideo src={staticFile(`${EN}/restriction.mp4`)} style={{ width: W }} /></div>;
    const swap = 110;
    return (
      <>
        <Sfx at={swap - 30} src={END} volume={0.18} />
        {fr < swap
          ? <div style={{ transform: `scale(${0.85 - 0.12 * ramp(fr, swap - 10, 10, EASE.smooth)})`, opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}><WindowClock from={8} len={70} /></div>
          : <IPad w={W} img={src('kid-intro')} start={swap} cam={[{ at: swap, x: 1640, y: 830, z: 1.6 }]} hl={[{ rect: [1517, 561, 627, 538], at: swap + 20 }]} />}
      </>
    );
  } },
  // Real coach screens (booth captures): a math explanation, then writing feedback
  more: { head: two('屏幕时间', '只是开始。'), size: 80, view: ({ s }) => (
    <Swap items={[
      { at: 0, node: <Screen src="leo-explain.jpg" crop={[60, 1180, 1250, 820]} to={[60, 1500, 1250, 820]} panFrom={20} panLen={70} width={W} out={90} /> },
      { at: 104, node: <Screen src="writing-report.jpg" crop={[1230, 640, 1340, 1060]} to={[1230, 900, 1340, 1060]} panFrom={20} panLen={80} width={W} start={0} /> },
    ]} />
  ) },
  end: { full: () => <EndCard lines={[['你来定规则，', '\n', { t: '孩子把事情做完。', accent: true }], ['少一点催促，多一点成长。']]} /> },
});
 // <SLUG>-portrait, 1080x1920 -> video-portrait.mp4
// lang zh-CN: Baloo/Nunito have no CJK glyphs; the fallback must pick Simplified Chinese shapes (Noto Sans CJK SC)
export const Video: typeof Film = (p) => <div lang="zh-CN" style={{ display: 'contents' }}><Film {...p} /></div>;
export const Portrait = Video; // the China cut is the 9:16 one: <SLUG>-portrait, render with --props='{"cn":true}'
