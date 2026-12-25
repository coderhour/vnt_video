// Vantee Day pre-launch teaser for Xiaohongshu (zh, short-only): "iPad 游戏时间到了，孩子说「再玩5分钟」".
// The method (give the 5 minutes up front: a 5-minute heads-up to finish the round, then stop, no extra time), then ONE
// Vantee Day beat on a real Day-host capture (p-setup-6: daily limit + 5-minute warning, from 2026-12-11-vantee-day-intro)
// and a "即将上线" end card. No domain, link, price, trial or launch date (render.sh renders a -zh slug with cn).
// Same AI family as the Battles zh shorts (stills: tools/gen_image.py, battles-ipad-fight-zh hook.jpg as reference).
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { Sfx, SFX } from '../../../lib/Short';
import { BattlesCover, Bubbles, Three, lineAt, makeBattles } from '../../2026-11-29-battles-ipad-fight/short/Short';
import { IPad } from '../../2026-11-23-screen-five-more-minutes/short/Short';
import { EASE, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';

export const SLUG = '2026-12-23-vantee-day-five-more-minutes-zh';
const img = (f: string, ext = 'jpg') => staticFile(`${SLUG}/img/${f}.${ext}`);
const GREEN = '#5dffb4';

/** The real capture (English UI) with Chinese labels for the two rows the narration names. */
const DayBeat: React.FC<{ s: Scene }> = ({ s }) => {
  const fr = useCurrentFrame();
  const a1 = lineAt(s, 1), a2 = a1 + 40;
  const chip = (t: string, at: number) => {
    const p = ramp(fr, at, 14, EASE.overshoot);
    return (
      <div style={{ opacity: Math.min(1, p), transform: `scale(${0.85 + 0.15 * Math.min(1, p)})`, fontFamily: ZH_FONT, fontWeight: 900, fontSize: 50, color: '#191936', background: GREEN, borderRadius: 999, padding: '12px 36px', boxShadow: softShadow(14, { color: '#000', strength: 0.5 }) }}>
        <Sfx at={at} src={SFX.click} volume={0.3} />{t}
      </div>
    );
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 40, width: 1000, top: 580, display: 'flex', justifyContent: 'center' }}>
        <IPad w={900} img={img('p-setup-6', 'png')} cam={[{ at: 8, x: 1150, y: 480, z: 1.55 }]} hl={[{ rect: [540, 300, 1300, 115], at: a1 }, { rect: [540, 595, 1300, 115], at: a2 }]} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1230, display: 'flex', justifyContent: 'center', gap: 24 }}>
        {chip('每日屏幕时间', a1)}{chip('提前5分钟提醒', a2)}
      </div>
    </>
  );
};

/** End: "Vantee Day 即将上线" + the comment question. */
const ZhEnd: React.FC<{ s: Scene }> = () => {
  const fr = useCurrentFrame();
  const a = ramp(fr, 4, 16, EASE.out), p = ramp(fr, 20, 18, EASE.out), q = ramp(fr, 44, 16, EASE.overshoot);
  return (
    <AbsoluteFill style={{ fontFamily: ZH_FONT, fontWeight: 900 }}>
      <div style={{ position: 'absolute', left: 70, top: 380, fontSize: 52, color: '#191936', background: '#fff', borderRadius: 24, padding: '12px 32px', opacity: a }}>Vantee Day · <span style={{ color: '#0cc281' }}>即将上线</span></div>
      <div style={{ position: 'absolute', left: 70, width: 900, top: 540, fontSize: 92, lineHeight: 1.2, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.6)', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
        你家的<span style={{ color: GREEN }}>“再玩5分钟”</span>，<br />最后会变成<br /><span style={{ color: GREEN }}>几分钟</span>？
      </div>
      <div style={{ position: 'absolute', left: 70, top: 1000, fontSize: 60, color: '#191936', background: '#fff', borderRadius: 999, padding: '18px 44px', opacity: Math.min(1, q), transform: `scale(${0.85 + 0.15 * Math.min(1, q)})` }}>评论区聊聊 👇</div>
    </AbsoluteFill>
  );
};

export const Short = makeBattles({
  hook: { img: img('hook'), kb: [[1.0, 50, 60], [1.12, 40, 70]], head: 'iPad 游戏时间到了\n孩子说\n*「再玩5分钟」*', overlay: ({ s }) => <Bubbles s={s} parent="时间到了！" kid="再玩5分钟！" lang="zh" line={0} /> },
  round: { img: img('round'), kb: [[1.0, 40, 50], [1.12, 45, 55]], head: '他要的不是5分钟，\n是*打完这一局*' },
  stuck: { img: img('round'), dim: 0.15, kb: [[1.12, 45, 55], [1.22, 50, 45]], head: '正打到一半，\n当然*停不下来*' },
  turn: { img: img('agree'), kb: [[1.0, 50, 55], [1.1, 45, 60]], head: '这5分钟，\n不如*提前给*' },
  three: { img: img('agree'), dim: 0.25, kb: [[1.1, 45, 60], [1.18, 50, 65]], head: '开始之前，\n先*说好*', overlay: ({ s }) => <Three s={s} lang="zh" items={[['⏰', '到点前5分钟提醒'], ['🎮', '用来打完这一局'], ['✅', '到点就收，不加时']]} /> },
  deal: { img: img('warn'), kb: [[1.0, 50, 55], [1.12, 45, 60]], head: '从*临时谈判*\n变成*提前约定*' },
  vantee: { img: img('done'), blur: true, dim: 0.2, head: '这正是我们在做的\n*Vantee Day*', overlay: DayBeat },
  end: { img: img('done'), dim: 0.2, kb: [[1.0, 50, 55], [1.1, 50, 60]], full: ZhEnd },
}, 'zh', { series: 'Vantee Day · 即将上线' });

const TITLE = 'iPad 游戏时间到了\n孩子说\n*「再玩5分钟」*', SUB = '这5分钟，不如提前给。';
export const ShortCover: React.FC = () => <BattlesCover src={img('hook')} lang="zh" title={TITLE} sub={SUB} size={104} />;
/** Xiaohongshu cover, 3:4 (1080x1440), registered as `<slug>-cover-3x4`. */
export const ShortCover34: React.FC = () => <BattlesCover src={img('hook')} lang="zh" title={TITLE} sub={SUB} h={1440} size={104} />;
