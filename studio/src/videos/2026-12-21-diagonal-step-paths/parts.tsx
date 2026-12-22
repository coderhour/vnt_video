import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { FB, GRN, MUTED, OK, RED, VIO, pulse, type Pt } from './kit';
import { AMB, stepColor } from './lat';

export const HX = 980; // right panel x
export const TXG = '{\\color{#0cc281}'; // tex colours: left / below / lower-left = step colours
export const TXP = '{\\color{#7b61ff}';
export const TXA = '{\\color{#f59f0a}';
export const TXZ = '{\\color{#9aa5b1}';

/** The 15 points above the line (they get a zero). */
export const ZEROS: Pt[] = (() => {
  const z: Pt[] = [];
  for (let y = 1; y <= 5; y++) for (let x = 0; x < y; x++) z.push([x, y]);
  return z;
})();

/** Inline step-arrow glyph (HTML). */
export const Glyph: React.FC<{ ch: 'R' | 'U' | 'D'; size?: number }> = ({ ch, size = 56 }) => {
  const d = { R: 'M6 20 H50 M38 8 L50 20 L38 32', U: 'M28 36 V4 M16 16 L28 4 L40 16', D: 'M10 34 L44 6 M26 6 H44 V24' }[ch];
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 56 40" style={{ verticalAlign: 'middle', margin: '0 6px' }}>
      <path d={d} stroke={stepColor(ch)} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Row of step letters R / U / D. `show[i]` = frame letter i appears; `hide[i]` = frame it fades out. */
export const StepWord: React.FC<{ x: number; y: number; word: string; show: number[]; hide?: (number | undefined)[]; size?: number; hi?: number[]; hiAt?: number }> = ({ x, y, word, show, hide = [], size = 72, hi = [], hiAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.14, fontSize: size, fontWeight: 900, lineHeight: 1.1 }}>
      {word.split('').map((ch, i) => {
        const h = hide[i] !== undefined ? ease(f, hide[i] as number, 10) : 0;
        const o = ease(f, show[i] ?? 9999, 8) * (1 - h);
        const g = hi.includes(i) ? ease(f, hiAt, 10) : 0;
        return (
          <span key={i} style={{ opacity: o, transform: `scale(${0.6 + 0.4 * o})`, width: size * 0.78, textAlign: 'center', color: stepColor(ch), borderRadius: 14, background: g > 0 ? `rgba(245,159,10,${0.22 * g})` : undefined, boxShadow: g > 0 ? `0 0 0 ${4 * g}px ${AMB}` : undefined }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

const CH = ['42', '197', '325', '394', '1683'];
/** Answer choices row; D (394) turns green at `okAt`. */
export const Choices: React.FC<{ x: number; y: number; start?: number; size?: number; wrapW?: number; okAt?: number; pulseAt?: number; mark?: number; markAt?: number; markColor?: string }> = ({ x, y, start = -20, size = 40, wrapW, okAt, pulseAt, mark, markAt = 0, markColor = RED }) => {
  const f = useCurrentFrame();
  const g = okAt !== undefined ? ease(f, okAt, 10) : 0;
  const m = mark !== undefined ? ease(f, markAt, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wrapW, display: 'flex', flexWrap: wrapW ? 'wrap' : undefined, gap: 16, transform: pulseAt !== undefined ? `scale(${pulse(f, pulseAt)})` : undefined, transformOrigin: 'left center', ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const win = i === 3 && g > 0;
        const mk = i === mark && m > 0;
        return (
          <div key={i} style={{ background: win ? OK : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: mk ? `0 0 0 ${5 * m}px ${markColor}` : '0 4px 14px rgba(30,40,80,0.07)', transform: win ? `scale(${1 + 0.1 * g})` : undefined }}>
            <span style={{ color: win ? '#fff' : MUTED, fontSize: size * 0.72, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** The question card with sweep highlights at frames `m`. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[] }> = ({ x, y, w, size = 38, start = -30, m = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => <Mark on={m[i] ?? -9999}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A path goes {M(0, 'from (0, 0) to (5, 5)')}. {M(1, 'Each step goes 1 unit right, 1 unit up, or diagonally')}: 1 right and 1 up together. It may touch the line y&nbsp;=&nbsp;x, but it {M(2, 'may never go above it')}. {M(3, 'How many paths are there?')}
    </div>
  );
};

/** The strip 1 · 1 · 2 · 5 · 14 · 42; cell i pops at starts[i]; `hi` = ringed cell. */
export const STRIP = [1, 1, 2, 5, 14, 42];
export const Strip: React.FC<{ x: number; y: number; starts: number[]; hi?: number; hiAt?: number; color?: string; vals?: number[]; cw?: number; end?: number; fs?: number }> = ({ x, y, starts, hi, hiAt = 0, color = VIO, vals = STRIP, cw = 120, end, fs = 56 }) => {
  const f = useCurrentFrame();
  const g = hi !== undefined ? ease(f, hiAt, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {vals.map((v, i) => {
        const s = pop(f, starts[i] ?? 9999);
        const on = hi === i && g > 0;
        return (
          <div key={i} style={{ width: cw, textAlign: 'center', padding: '4px 0', borderRadius: 22, background: '#fff', border: `5px solid ${on ? AMB : color}`, color, fontSize: fs, fontWeight: 900, opacity: Math.min(1, s * 2), transform: `scale(${s * (1 + 0.1 * (on ? g : 0))})`, boxShadow: on ? `0 0 0 ${6 * g}px rgba(245,159,10,0.35)` : undefined }}>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** The ledger: one row per number of diagonal steps. */
export const LEDGER: { d: number; steps: number; work?: string; tex: string; val: number }[] = [
  { d: 5, steps: 5, tex: '1', val: 1 },
  { d: 4, steps: 6, work: '\\dfrac{6\\cdot5}{2\\cdot1}', tex: '=15,\\ \\ 15\\times1=15', val: 15 },
  { d: 3, steps: 7, work: '\\dfrac{7\\cdot6\\cdot5}{3\\cdot2\\cdot1}', tex: '=35,\\ \\ 35\\times2=70', val: 70 },
  { d: 2, steps: 8, work: '\\dfrac{8\\cdot7}{2\\cdot1}', tex: '=28,\\ \\ 28\\times5=140', val: 140 },
  { d: 1, steps: 9, tex: '9\\times14=126', val: 126 },
  { d: 0, steps: 10, tex: '42', val: 42 },
];
/** Row heights (px) at scale 1: the fraction rows are taller. */
export const LH = [74, 102, 102, 102, 74, 74];
export const ledgerYs = (y0: number, k = 1): number[] => {
  const out: number[] = [];
  let y = y0;
  for (const h of LH) {
    out.push(y);
    y += h * k;
  }
  out.push(y);
  return out;
};
export const LedgerRow: React.FC<{ x: number; y: number; row: (typeof LEDGER)[number]; h: number; start: number; end?: number; size?: number; hi?: number; hiColor?: string }> = ({ x, y, row, h, start, end, size = 48, hi = 0, hiColor = AMB }) => (
  <FB x={x} y={y} start={start} end={end}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '0 12px', height: h, boxSizing: 'border-box', borderRadius: 22, background: hi > 0 ? 'rgba(239,67,67,0.10)' : undefined, boxShadow: hi > 0 ? `0 0 0 ${5 * hi}px ${hiColor}` : undefined }}>
      <div style={{ width: 60, height: 60, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{row.d}</div>
      <div style={{ width: 128, fontSize: 32, fontWeight: 800, color: MUTED, flex: 'none' }}>{row.steps} steps</div>
      {row.work && <Tex tex={row.work} size={size * 0.78} />}
      <Tex tex={row.tex} size={size} />
    </div>
  </FB>
);

export const TrapCard: React.FC<{ y?: number; start: number; end?: number; letter: string; title: string; sub: string }> = ({ y = 130, start, end, letter, title, sub }) => (
  <FB x={HX} y={y} start={start} end={end}>
    <div style={{ width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '16px 34px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 42, fontWeight: 800, color: C.ink, lineHeight: 1.25 }}>{sub}</div>
      </div>
    </div>
  </FB>
);

export const fadeOut = fadeTo;
export { GRN };
