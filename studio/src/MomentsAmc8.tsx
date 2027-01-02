import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BrandMark } from './lib/Brand';
import { ZH_FONT } from './lib/fonts';
import { C } from './lib/theme';

// WeChat Moments (朋友圈) set for AMC 8: `xhs-amc8-moments-00..07` -> xhs/amc8-moments/ (tools/xhs_cards.py amc8-moments);
// picture 9 is the family group's QR code, added by hand.
// Moments crops thumbnails to the middle square, so each headline sits in y 180..1260.
// Card 07's QR (public/xhs/amc8-check-qr.png) = https://vantee.ai/math-coach/amc8: Moments and family groups only, never
// Xiaohongshu / WeChat Channels. Screens: public/xhs/amc8-moments-*.png (crops of the live site, the demo family's app and the e-ink quiz page).
const STEPS = [
  ['现在', '先测一次', '看清哪几块在丢分'],
  ['考前2周', '每周一套计时模考', '25题，40分钟，做完就复盘'],
  ['最后几天', '只看错题', '不学新题，早点睡'],
];
const FEATURES: Record<number, { chip: string; title: string; sub: string; img: string; w: number; h: number }> = {
  2: { chip: '第一步', title: '找出薄弱点', sub: '免费测试，做完有分析报告', img: 'report', w: 640, h: 618 },
  3: { chip: '第二步', title: '专项练习', sub: '错在哪、怎么想，讲清楚', img: 'explain', w: 700, h: 674 },
  4: { chip: '第三步', title: '看讲解视频', sub: '1100多个，每个约5分钟', img: 'videos', w: 790, h: 696 },
  5: { chip: '边玩边学', title: '数学侦探游戏', sub: '26个案件，注册后全部免费', img: 'detective', w: 690, h: 673 },
};
export const MOMENTS_CARDS = 8;

const big: React.CSSProperties = { fontSize: 116, fontWeight: 900, lineHeight: 1.2, textAlign: 'center' };
const card: React.CSSProperties = { background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(0,0,0,0.07)' };
const sub: React.CSSProperties = { fontSize: 50, fontWeight: 800, color: '#5d6473' };
const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 46, fontWeight: 800 }}>{children}</div>
);
const Shot: React.FC<{ img: string; w: number; h: number; bare?: boolean }> = ({ img, w, h, bare }) => (
  <div style={{ width: w, height: h, overflow: 'hidden', ...(bare ? {} : { ...card, boxShadow: '0 10px 30px rgba(0,0,0,0.14)' }) }}>
    <Img src={staticFile(`xhs/amc8-moments-${img}.png`)} style={{ width: '100%', display: 'block' }} />
  </div>
);

export const MomentsAmc8: React.FC<{ card: number }> = ({ card: n }) => {
  const f = FEATURES[n];
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: ZH_FONT, color: C.ink, alignItems: 'center', justifyContent: 'center', gap: n === 0 ? 44 : f || n === 6 ? 20 : 28, padding: '0 64px' }}>
      {n === 0 && <>
        <Chip>AMC 8 · 1月21–27日</Chip>
        <div style={{ ...big, fontSize: 150 }}>最后<span style={{ color: C.primary }}> 3 </span>周<br />先练哪一块？</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, width: 800, marginTop: 16 }}>
          {['算术', '几何', '计数与概率', '数论'].map((t) => <div key={t} style={{ ...card, padding: '30px 0', textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.violet }}>{t}</div>)}
        </div>
      </>}
      {n === 1 && <>
        <div style={{ ...big, fontSize: 112 }}>最后 3 周这样练</div>
        {STEPS.map(([when, what, how]) => (
          <div key={when} style={{ ...card, width: '100%', boxSizing: 'border-box', padding: '20px 40px' }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: C.violet }}>{when}</div>
            <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.3 }}>{what}</div>
            <div style={{ fontSize: 46, fontWeight: 700, color: '#5d6473' }}>{how}</div>
          </div>
        ))}
      </>}
      {f && <>
        <Chip>{f.chip}</Chip>
        <div style={big}>{f.title}</div>
        <div style={sub}>{f.sub}</div>
        <Shot img={f.img} w={f.w} h={f.h} bare={f.img === 'videos'} />
      </>}
      {n === 6 && <>
        <Chip>手机 · 平板 · 墨水屏</Chip>
        <div style={big}>Kindle 也能练</div>
        <div style={{ display: 'flex', gap: 48, alignItems: 'center', margin: '8px 0' }}>
          <div style={{ border: '12px solid #26282e', borderRadius: 44, overflow: 'hidden', width: 284, height: 532, boxSizing: 'border-box' }}>
            <Img src={staticFile('xhs/amc8-moments-app.png')} style={{ width: '100%', display: 'block' }} />
          </div>
          <div style={{ border: '26px solid #3a3c42', borderBottomWidth: 60, borderRadius: 26, width: 450, height: 576, boxSizing: 'border-box', overflow: 'hidden', background: '#fff' }}>
            <Img src={staticFile('xhs/amc8-moments-eink.png')} style={{ width: '100%', display: 'block' }} />
          </div>
        </div>
        <div style={{ ...sub, fontSize: 46 }}>App 搜 <span style={{ color: C.primary }}>Vantee Learn</span></div>
        <div style={{ display: 'flex', gap: 30 }}>
          {['app_store_badge', 'google_play_badge'].map((b) => <Img key={b} src={staticFile(`xhs/${b}.svg`)} style={{ height: 80 }} />)}
        </div>
      </>}
      {n === 7 && <>
        <div style={big}>免费测一次<br /><span style={{ color: C.primary }}>10题 · 15分钟</span></div>
        <div style={{ ...card, padding: 24 }}><Img src={staticFile('xhs/amc8-check-qr.png')} style={{ width: 390, display: 'block', imageRendering: 'pixelated' }} /></div>
        <div style={{ fontSize: 56, fontWeight: 900 }}>长按识别，免费开始</div>
        <div style={{ ...sub, fontSize: 44, fontWeight: 700 }}>不用注册 · 英文题目 · 做完有报告</div>
        <div style={{ fontSize: 42, fontWeight: 800, color: C.violet }}>vantee.ai/math-coach/amc8</div>
      </>}
      <div style={{ position: 'absolute', bottom: 56 }}><BrandMark size={60} /></div>
      {n === 7 && <div style={{ position: 'absolute', bottom: 18, fontSize: 22, color: C.muted }}>AMC 是 MAA 的商标；Vantee 与 MAA 无关联</div>}
    </AbsoluteFill>
  );
};
