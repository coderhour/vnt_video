// Every AMC 8 Formula in One Video (+ Cheat Sheet), EN. Scenes: ./scenes.tsx (shared with the -zh cut); text from content.py.
import { AbsoluteFill } from 'remotion';
import { Explainer, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { SheetPage, SHEET_H } from './Sheet';
import { PrintPage, AskImage, PRINT_SIZE } from './Print';
import { buildScenes, SLUG } from './scenes';

export { SLUG };
export { SHEET_H };

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={buildScenes(timeline, 'en')} badge="AMC 8 Formulas" /> : null;

export const Sheet: React.FC<{ page: number }> = ({ page }) => <SheetPage page={page} lang="en" />;

/** The four sheet pages fanned out; shared with the zh thumbnail and covers. */
export const Fan: React.FC<{ lang: 'en' | 'zh'; scale: number; spread: number; pages?: number[] }> = ({ lang, scale, spread, pages = [1, 2, 3, 4] }) => (
  <div style={{ position: 'relative', width: '100%', height: '100%' }}>
    {pages.map((p, i) => {
      const mid = (pages.length - 1) / 2;
      return (
        <div key={p} style={{ position: 'absolute', left: '50%', top: '50%', width: 1080, height: SHEET_H[lang], marginLeft: -540, marginTop: -SHEET_H[lang] / 2, transform: `translateX(${(i - mid) * spread}px) rotate(${(i - mid) * 9}deg) scale(${scale})`, boxShadow: '0 20px 60px rgba(30,40,80,0.35)', borderRadius: 40, overflow: 'hidden', border: '6px solid #fff' }}>
          <SheetPage page={p} lang={lang} />
        </div>
      );
    })}
  </div>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Formulas" lines={[<span key="a" style={{ fontSize: 86 }}>Screenshot</span>, 'This!']}>
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Fan lang="en" scale={0.34} spread={118} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: -26, textAlign: 'center', fontSize: 330, fontWeight: 900, lineHeight: 1, color: C.violet, WebkitTextStroke: '14px #fff', paintOrder: 'stroke fill', textShadow: '0 10px 30px rgba(30,40,80,0.35)' }}>29</div>
    </div>
  </ThumbFrame>
);
void AbsoluteFill;

export { PRINT_SIZE };
export const Print: React.FC<{ page: number }> = ({ page }) => <PrintPage page={page} lang="en" />;
export const Ask: React.FC<{ wide?: boolean }> = ({ wide }) => <AskImage lang="en" wide={wide} />;
