// Portrait cheat-sheet pages (1080 wide; 1350 EN / 1440 ZH) for the Xiaohongshu / Instagram-style image set, the thumbnail fan
// and the WeChat covers. Data = the video's own narration.json (scene data of the 4 sheet scenes + the 29 cards).
import { AbsoluteFill } from 'remotion';
import { BrandMark, CN } from '../../lib/Brand';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import enNarr from './narration.json';
import zhNarr from '../2026-12-02-amc8-all-formulas-zh/narration.json';
import { TwoCols } from './Print';
import { FitTex, GC, LangCtx, T, type Lang, type SheetData } from './scenes';

type Narr = { scenes: { id: string; data?: unknown }[] };
const NARR: Record<Lang, Narr> = { en: enNarr as Narr, zh: zhNarr as Narr };
export const sheets = (lang: Lang) => NARR[lang].scenes.filter((s) => s.id.startsWith('sheet-')).map((s) => s.data as SheetData);
const cards = (lang: Lang) =>
  NARR[lang].scenes.filter((s) => /^f\d\d$/.test(s.id)).map((s) => s.data as { num: number; group: string; tex: string[]; name: string });

export const SHEET_H = { en: 1350, zh: 1440 };

/** Page 0 = cover (29 formula chips), pages 1–4 = the four groups, two columns. */
export const SheetPage: React.FC<{ page: number; lang: Lang }> = ({ page, lang }) => (
  <LangCtx.Provider value={lang}>
    <SheetInner page={page} lang={lang} />
  </LangCtx.Provider>
);

const SheetInner: React.FC<{ page: number; lang: Lang }> = ({ page, lang }) => {
  const H = SHEET_H[lang];
  const font = lang === 'zh' ? ZH_FONT : NUNITO;
  if (page === 0) {
    const cs = cards(lang);
    return (
      <AbsoluteFill style={{ background: C.bg, fontFamily: font, color: C.ink, alignItems: 'center' }}>
        <div style={{ marginTop: 44, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8</div>
        <div style={{ fontSize: 280, fontWeight: 900, lineHeight: 1, color: C.violet, marginTop: 4 }}>29</div>
        <div style={{ fontSize: lang === 'zh' ? 84 : 62, fontWeight: 900, marginTop: -2, whiteSpace: 'nowrap' }}>{lang === 'zh' ? '必背公式速查表' : 'Every Formula, One Cheat Sheet'}</div>
        <div style={{ marginTop: lang === 'zh' ? 70 : 36, display: 'grid', gridTemplateColumns: 'repeat(5, 190px)', gap: 10 }}>
          {cs.map((c) => (
            <div key={c.num} style={{ height: 108, boxSizing: 'border-box', background: C.card, border: `4px solid ${GC[c.group]}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FitTex tex={c.tex[0]} size={32} maxW={166} maxH={86} align="center" />
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', bottom: 40, display: 'flex', alignItems: 'center', gap: 28 }}>
          <BrandMark size={52} />
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{lang === 'zh' ? '1/5 · 往后翻看全部' : 'Swipe for all 4 pages'}</div>
        </div>
      </AbsoluteFill>
    );
  }
  const d = sheets(lang)[page - 1];
  const col = GC[d.group];
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: font, color: C.ink }}>
      <div style={{ position: 'absolute', left: 40, right: 40, top: 30, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: lang === 'zh' ? 46 : 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{T[lang].title}</div>
      </div>
      <div style={{ position: 'absolute', left: 40, right: 40, top: 92, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 36, fontWeight: 900 }}>{d.group_name}</div>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>{page}/4</div>
      </div>
      <TwoCols blocks={d.items.map((it) => ({ it, col }))} colW={495} gap={16} k={0.58} lang={lang} avail={H - 160 - 40} label={`sheet ${page}`} style={{ left: 40, top: 160 }} />
      <div style={{ position: 'absolute', bottom: 24, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <BrandMark size={40} />
      </div>
    </AbsoluteFill>
  );
};
void CN;
