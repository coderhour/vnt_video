// AMC 8 必背公式：29个一次讲完 — the Chinese cut: the EN video's scenes (../2026-12-02-amc8-all-formulas/scenes.tsx) with lang="zh".
import { AbsoluteFill } from 'remotion';
import { Explainer, type Timeline } from '../../lib/Explainer';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Fan } from '../2026-12-02-amc8-all-formulas/Composition';
import { SheetPage, SHEET_H } from '../2026-12-02-amc8-all-formulas/Sheet';
import { buildScenes } from '../2026-12-02-amc8-all-formulas/scenes';

export const SLUG = '2026-12-02-amc8-all-formulas-zh';
import { PrintPage, AskImage, PRINT_SIZE } from '../2026-12-02-amc8-all-formulas/Print';
export { SHEET_H };

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={buildScenes(timeline, 'zh')} badge="AMC 8 必背公式" font={ZH_FONT} /> : null;

export const Sheet: React.FC<{ page: number }> = ({ page }) => <SheetPage page={page} lang="zh" />;

export const Thumb: React.FC = () => (
  <div style={{ fontFamily: ZH_FONT }}>
    <ThumbFrame chip="AMC 8 公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>建议</span>, <span key="b" style={{ fontFamily: ZH_FONT }}>收藏！</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <Fan lang="zh" scale={0.32} spread={118} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: -26, textAlign: 'center', lineHeight: 1, color: C.violet, WebkitTextStroke: '14px #fff', paintOrder: 'stroke fill', textShadow: '0 10px 30px rgba(30,40,80,0.35)', fontWeight: 900 }}>
          <span style={{ fontSize: 270, fontFamily: NUNITO }}>29</span>
          <span style={{ fontSize: 100, fontFamily: ZH_FONT }}>个公式</span>
        </div>
      </div>
    </ThumbFrame>
  </div>
);

/** WeChat Channels covers (3:4 and 4:3): `wide` = 4:3. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => <CoverCard wide={wide} />;

// Shared with the 上/下集 cuts: `n` formulas, `sub` line, the fan's sheet `pages`, optional `tag` (上集/下集).
export const CoverCard: React.FC<{ wide: boolean; n?: number; sub?: string; pages?: number[]; tag?: string }> = ({ wide, n = 29, sub = '必背速查表', pages = [1, 2, 3, 4], tag }) => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: ZH_FONT, color: C.ink, flexDirection: wide ? 'row' : 'column', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ flex: wide ? '0 0 640px' : '0 0 auto', padding: wide ? '0 0 0 70px' : '70px 0 0', display: 'flex', flexDirection: 'column', alignItems: wide ? 'flex-start' : 'center', gap: 6 }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 54, fontWeight: 900 }}>AMC 8{tag && <span style={{ marginLeft: 20, background: '#ff5a5f', borderRadius: 999, padding: '0 24px' }}>{tag}</span>}</div>
      <div style={{ fontSize: wide ? 190 : 230, fontWeight: 900, color: C.violet, lineHeight: 1.05, fontFamily: NUNITO }}>{n}<span style={{ fontSize: 92, fontFamily: ZH_FONT }}>个公式</span></div>
      <div style={{ fontSize: 84, fontWeight: 900 }}>{sub}</div>
    </div>
    <div style={{ position: 'relative', flex: 1, width: '100%', minHeight: 0 }}>
      <Fan lang="zh" scale={wide ? 0.38 : 0.42} spread={(wide ? 66 : 150) * (pages.length > 2 ? 1 : 2.2)} pages={pages} />
    </div>
  </AbsoluteFill>
);

export { PRINT_SIZE };
export const Print: React.FC<{ page: number }> = ({ page }) => <PrintPage page={page} lang="zh" />;
export const Ask: React.FC<{ wide?: boolean }> = ({ wide }) => <AskImage lang="zh" wide={wide} />;
