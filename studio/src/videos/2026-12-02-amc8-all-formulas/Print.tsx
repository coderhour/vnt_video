// Printable cheat sheet (2 pages: US Letter 2550x3300 for EN, A4 2480x3508 for ZH, 300 dpi) and the "comment to get it" ask images.
// Same data as Sheet.tsx (the video's narration.json). Natural-height cards: nothing shrinks, a row that does not fit its
// card or a page that overflows throws, so a bad layout fails the render instead of printing small.
import { useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, cancelRender, continueRender, delayRender, getInputProps } from 'remotion';
import { BrandMark } from '../../lib/Brand';
import { NUNITO, ZH_FONT } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { sheets } from './Sheet';
import { GC, LangCtx, T, zhTex, type Lang, type SheetData } from './scenes';

export const PRINT_SIZE: Record<Lang, [number, number]> = { en: [2550, 3300], zh: [2480, 3508] };
type Item = SheetData['items'][number];

const FS_NAME = 52, FS_TEX = 64;
// Rows too long for one column are broken in two for print (same maths, no shrinking).
const SPLIT: Record<string, string[]> = {
  '\\text{rectangles in } m\\times n = \\dbinom{m+1}{2}\\dbinom{n+1}{2}': ['\\text{rectangles in } m\\times n =', '\\dbinom{m+1}{2}\\dbinom{n+1}{2}'],
  '\\gcd:\\ \\text{smaller powers}\\quad \\text{lcm}:\\ \\text{bigger powers}': ['\\gcd:\\ \\text{smaller powers}', '\\text{lcm}:\\ \\text{bigger powers}'],
  'n + 1 \\text{ pigeons, } n \\text{ holes} \\Rightarrow \\text{two share}': ['n + 1 \\text{ pigeons, } n \\text{ holes}', '\\Rightarrow \\text{two share}'],
};
const SPLIT_ZH: Record<string, string[]> = {
  [Object.keys(SPLIT)[0]]: ['m\\times n\\text{ 方格里的长方形} =', '\\dbinom{m+1}{2}\\dbinom{n+1}{2}'],
  [Object.keys(SPLIT)[2]]: ['n + 1 \\text{ 只鸽子放进 } n \\text{ 个洞}', '\\Rightarrow \\text{有两只同洞}'],
};
// Extra breaks for the narrow 1080 phone pages (k < 1).
const SPLIT_SMALL: Record<string, string[]> = {
  '\\text{average speed} = \\dfrac{\\text{total distance}}{\\text{total time}}': ['\\text{average speed} =', '\\dfrac{\\text{total distance}}{\\text{total time}}'],
  '\\text{same-looking angles are equal}': ['\\text{same-looking angles}', '\\text{are equal}'],
  '|A\\cup B| = |A| + |B| - |A\\cap B|': ['|A\\cup B| =', '|A| + |B| - |A\\cap B|'],
  '4:\\ \\text{last 2 digits}\\quad 8:\\ \\text{last 3}': ['4:\\ \\text{last 2 digits}', '8:\\ \\text{last 3}'],
  '(3,4,5)\\quad(5,12,13)\\quad(8,15,17)': ['(3,4,5)\\quad(5,12,13)', '(8,15,17)'],
};
const rowsOf = (it: Item, lang: Lang, small = false) =>
  it.tex.flatMap((t) => (lang === 'zh' ? SPLIT_ZH[t] : undefined) ?? SPLIT[t] ?? [t]).flatMap((t) => (small && !(lang === 'zh' && t.includes('same-looking')) ? SPLIT_SMALL[t] : undefined) ?? [t]);

const Row: React.FC<{ tex: string; maxW: number; lang: Lang; k: number }> = ({ tex, maxW, lang, k }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    document.fonts?.ready.then(() => {
      const w = ref.current?.offsetWidth ?? 0;
      if (k < 1 && w > maxW && ref.current) {  // phone pages: a row that is still too wide shrinks to fit
        const f = maxW / w;
        ref.current.style.transform = `scale(${f})`;
        ref.current.style.transformOrigin = '0 0';
        ref.current.parentElement!.style.height = `${ref.current.offsetHeight * f}px`;
        return;
      }
      if (w > maxW + 1) throw new Error(`print row too wide (${Math.round(w)} > ${Math.round(maxW)}): ${tex}`);
    });
  });
  return (
    <div>
      <div ref={ref} style={{ display: 'inline-block', whiteSpace: 'nowrap', lineHeight: 1.1, padding: /dfrac|dbinom/.test(tex) ? `${(k < 1 ? 0.2 : 0.07) * FS_TEX * k}px 0` : undefined, width: 'max-content' }}>
        <Tex tex={lang === 'zh' ? zhTex(tex) : tex} size={FS_TEX * k} />
      </div>
    </div>
  );
};

const PCard: React.FC<{ it: Item; col: string; w: number; lang: Lang; head?: string; k?: number }> = ({ it, col, w, lang, head, k = 1 }) => (
  <div>
    {head && (
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, margin: `${6 * k}px 0 ${14 * k}px` }}>
        <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{head}</div>
        <div style={{ flex: 1, height: 6, background: col, opacity: 0.35, borderRadius: 3 }} />
      </div>
    )}
    <div style={{ boxSizing: 'border-box', background: '#fff', border: `${Math.max(2, 4 * k)}px solid ${col}`, borderTopWidth: 14 * k, borderRadius: 30 * k, padding: `${8 * k}px ${36 * k}px ${14 * k}px`, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 * k }}>
        <div style={{ background: col, color: '#fff', borderRadius: 999, minWidth: 66 * k, height: 66 * k, boxSizing: 'border-box', padding: '0 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 * k, fontWeight: 900 }}>{it.num}</div>
        <div style={{ fontSize: FS_NAME * k, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{it.name}</div>
      </div>
      {rowsOf(it, lang, k < 1).map((t, i) => (
        <Row key={i} tex={t} maxW={w - 80 * k} lang={lang} k={k} />
      ))}
    </div>
  </div>
);

/** Page 1: Numbers & Algebra + Counting & Probability. Page 2: Geometry + Number Theory (balanced, 15 + 14 cards). */
const PAGES = [['alg', 'cnt'], ['geo', 'nt']];

type Blk = { it: Item; col: string; head?: string };
/** Cards of one or more groups in two columns, split where the measured heights balance; fails the render when it overflows `avail`. */
export const TwoCols: React.FC<{ blocks: Blk[]; colW: number; gap: number; k: number; lang: Lang; avail: number; label: string; style: React.CSSProperties }> = ({ blocks, colW, gap, k, lang, avail, label, style }) => {
  const body = useRef<HTMLDivElement>(null);
  const meas = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(Math.ceil(blocks.length / 2));
  const [h] = useState(() => delayRender('print measure'));
  useLayoutEffect(() => {
    document.fonts?.ready.then(() => {
      const hs = Array.from(meas.current!.children).map((c) => (c as HTMLElement).offsetHeight + gap);
      const tot = hs.reduce((a, b) => a + b, 0);
      let best = 1, bd = 1e9, acc = 0;
      hs.forEach((x, i) => { acc += x; const d = Math.max(acc, tot - acc); if (d < bd) { bd = d; best = i + 1; } });
      setSplit(best);
      setTimeout(() => {
        const bh = body.current?.scrollHeight ?? 0;
        if (bh > avail) cancelRender(new Error(`${label} overflows: ${bh} > ${avail}`));
        continueRender(h);
      }, 150);
    });
  }, []);
  return (
    <>
      <div ref={body} style={{ position: 'absolute', display: 'flex', gap, alignItems: 'flex-start', ...style }}>
        {[0, 1].map((ci) => (
          <div key={ci} style={{ width: colW, display: 'flex', flexDirection: 'column', gap }}>
            {blocks.slice(ci ? split : 0, ci ? undefined : split).map((b) => (
              <PCard key={b.it.num} it={b.it} col={b.col} w={colW} lang={lang} head={b.head} k={k} />
            ))}
          </div>
        ))}
      </div>
      {/* hidden pass: every card measured at column width */}
      <div ref={meas} style={{ position: 'absolute', left: -9999, top: 0, width: colW, visibility: 'hidden' }}>
        {blocks.map((b) => (
          <div key={b.it.num} style={{ marginBottom: gap }}>
            <PCard it={b.it} col={b.col} w={colW} lang={lang} head={b.head} k={k} />
          </div>
        ))}
      </div>
    </>
  );
};

export const PrintPage: React.FC<{ page: number; lang: Lang }> = ({ page, lang }) => {
  const [W, H] = PRINT_SIZE[lang];
  const font = lang === 'zh' ? ZH_FONT : NUNITO;
  const PAD = 90, GAP = 24;
  const colW = (W - 2 * PAD - GAP) / 2;
  const groups = PAGES[page - 1].map((g) => sheets(lang).find((s) => s.group === g)!);
  const blocks = groups.flatMap((g) => g.items.map((it, i) => ({ it, col: GC[g.group], head: i === 0 ? g.group_name : undefined })));
  return (
    <LangCtx.Provider value={lang}>
      <AbsoluteFill style={{ background: '#fff', fontFamily: font, color: C.ink }}>
        <div style={{ position: 'absolute', left: PAD, right: PAD, top: 60, height: 130, display: 'flex', alignItems: 'center', gap: 36 }}>
          <div style={{ fontSize: lang === 'zh' ? 104 : 104, fontWeight: 900, whiteSpace: 'nowrap', letterSpacing: -2 }}>{lang === 'zh' ? 'AMC 8 必背公式速查表' : T.en.title}</div>
          <div style={{ flex: 1 }} />
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 56, fontWeight: 900 }}>{page} / 2</div>
        </div>
        <TwoCols blocks={blocks} colW={colW} gap={GAP} k={1} lang={lang} avail={Number(getInputProps().av ?? H - 200 - 130)} label={`print page ${page}`} style={{ left: PAD, top: 200 }} />
        <div style={{ position: 'absolute', bottom: 44, left: PAD, right: PAD, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BrandMark size={56} />
          <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{lang === 'zh' ? 'AMC 8 公式 · 打印版' : 'Free printable · AMC 8 formulas'}</div>
        </div>
      </AbsoluteFill>
    </LangCtx.Provider>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** "Comment to get it" image: the two printed pages, tilted and blurred (real content, not readable in full), a headline and a CTA. */
const Pages: React.FC<{ lang: Lang; scale: number; gap: number; blur: number }> = ({ lang, scale, gap, blur }) => {
  const [W, H] = PRINT_SIZE[lang];
  return (
    <>
      {[1, 2].map((p, i) => (
        <div key={p} style={{ position: 'absolute', left: i * gap, top: i * -40, width: W, height: H, transform: `scale(${scale}) rotate(${i ? 6 : -5}deg)`, transformOrigin: '0 0', boxShadow: '0 40px 140px rgba(30,40,80,0.45)', border: '10px solid #fff', filter: `blur(${blur}px)`, background: '#fff' }}>
          <PrintPage page={p} lang={lang} />
        </div>
      ))}
    </>
  );
};

const Pill: React.FC<{ size: number; children: React.ReactNode }> = ({ size, children }) => (
  <div style={{ display: 'inline-block', background: '#ff4d4f', color: '#fff', borderRadius: 999, padding: `${size * 0.22}px ${size * 0.8}px`, fontSize: size, fontWeight: 900, boxShadow: '0 12px 30px rgba(255,77,79,0.45)', whiteSpace: 'nowrap' }}>{children}</div>
);

export const AskImage: React.FC<{ lang: Lang; wide?: boolean }> = ({ lang, wide }) => {
  const zh = lang === 'zh';
  const font = zh ? ZH_FONT : NUNITO;
  const H = wide ? 720 : zh ? 1440 : 1350;
  const bg = 'linear-gradient(160deg, #efeaff 0%, #e6f6ff 100%)';
  const title = zh ? ['AMC 8 必背29个公式', '高清打印版'] : ['Free printable', 'AMC 8 cheat sheet'];
  const sub = zh ? '2页A4，打印贴墙上' : '29 formulas · 2 pages';
  const cta = zh ? '评论区回复「速查表」领取 👇' : 'Comment "SHEET" 👇';
  if (wide) {
    return (
      <AbsoluteFill style={{ background: bg, fontFamily: font, color: C.ink, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 700, top: 50, width: 0, height: 0 }}>
          <Pages lang={lang} scale={0.25} gap={240} blur={11} />
        </div>
        <div style={{ position: 'absolute', left: 56, top: 110, width: 640 }}>
          <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 34, fontWeight: 900 }}>AMC 8</div>
          <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.08, marginTop: 14, color: C.ink }}>{title[0]}<br /><span style={{ color: C.violet }}>{title[1]}</span></div>
          <div style={{ fontSize: 42, fontWeight: 800, color: '#5a6073', marginTop: 16 }}>{sub}</div>
          <div style={{ marginTop: 34 }}><Pill size={42}>{cta}</Pill></div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: bg, fontFamily: font, color: C.ink, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 150, top: zh ? 560 : 520, width: 0, height: 0 }}>
        <Pages lang={lang} scale={0.3} gap={470} blur={12} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 44, textAlign: 'center', zIndex: 2 }}>
        <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 48, fontWeight: 900 }}>AMC 8</div>
        <div style={{ fontSize: zh ? 96 : 100, fontWeight: 900, lineHeight: 1.08, marginTop: 16 }}>{title[0]}<br /><span style={{ color: C.violet }}>{title[1]}</span></div>
        <div style={{ fontSize: 54, fontWeight: 800, color: '#5a6073', marginTop: 14 }}>{sub}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center' }}>
        <Pill size={zh ? 60 : 68}>{cta}</Pill>
      </div>
      <div style={{ position: 'absolute', left: 40, bottom: 20, opacity: 0 }}>{H}</div>
    </AbsoluteFill>
  );
};
