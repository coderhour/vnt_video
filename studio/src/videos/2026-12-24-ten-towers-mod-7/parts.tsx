import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ten-towers-mod-7';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const INF = 1e9;
// colours (one meaning each): base and "÷ 7" green, exponents and "÷ 6" violet, cycle length amber, traps red
export const GRN = C.primary;
export const VIO = C.violet;
export const AMB = C.amber;
export const RED = C.red;
export const SUC = C.green;
export const tG = (s: string | number) => `{\\color{#0cc281}${s}}`;
export const tV = (s: string | number) => `{\\color{#7b61ff}${s}}`;
export const tS = (s: string | number) => `{\\color{#21c45d}${s}}`;
/** 10^e with a green base and a violet exponent. */
export const P = (e: string | number) => `${tG(10)}^{${tV(e)}}`;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if not spoken. */
export const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

export const win = (f: number, a: number, b = INF) => ease(f, a, 8) * (b === INF ? 1 : 1 - ease(f, b - 8, 8));

export const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ x, y, tex, size = 64, color = C.ink, start = 0, end }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x - 960, top: y, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const TxtAt: React.FC<{ x: number; y: number; size?: number; color?: string; start?: number; end?: number; children: React.ReactNode }> = ({ x, y, size = 56, color = C.ink, start = 0, end, children }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x - 960, top: y, width: 1920, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      {children}
    </div>
  );
};

export const PillAt: React.FC<{ x: number; y: number; bg: string; color?: string; size?: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, bg, color = '#fff', size = 52, start, end, border, children }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${0.9 + 0.1 * p})`, opacity: p, whiteSpace: 'nowrap', background: bg, color, border: border ? `5px solid ${border}` : undefined, borderRadius: 999, padding: '6px 34px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Cross: React.FC<{ x: number; y: number; size?: number; start: number; end?: number }> = ({ x, y, size = 80, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0 || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

export const QCard: React.FC<{ exps: [number, number, number]; y?: number; size?: number; x?: number; w?: number; start?: number }> = ({ exps, x = 150, y = 135, w = 1620, size = 52, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '14px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start), opacity: ease(f, start, 14) }}>
      What is the remainder when <Tex tex={exps.map(P).join('+')} size={size + 8} /> is divided by <span style={{ color: GRN }}>7</span>?
    </div>
  );
};

const CH = ['1', '3', '4', '5', '6'];
export const ChoiceRow: React.FC<{ y: number; x?: number; start?: number[]; hit?: number; hitT?: number; size?: number }> = ({ x = 960, y, start, hit, hitT = INF, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 24, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const h = hit === i ? ease(f, hitT, 10) : 0;
        const pu = start ? Math.sin(Math.min(1, Math.max(0, (f - start[i]) / 16)) * Math.PI) : 0;
        return (
          <div key={c} style={{ background: h > 0 ? SUC : C.card, color: h > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.14 * pu})` }}>
            <span style={{ color: h > 0 ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the remainder cycle table (10^1 .. 10^6) ----------
export const TX = 500;
export const STEP = 190;
const CW = 170;
export const colX = (i: number) => TX + i * STEP + CW / 2;
export const REMS = [3, 2, 6, 4, 5, 1];

export const Table: React.FC<{ y: number; cards?: number[]; chips?: number[]; lit?: number; litT?: number }> = ({ y, cards, chips, lit, litT = INF }) => {
  const f = useCurrentFrame();
  const labels = win(f, cards ? cards[0] : -30);
  return (
    <>
      <div style={{ position: 'absolute', left: 40, width: TX - 70, top: y + 32, textAlign: 'right', fontSize: 50, fontWeight: 800, color: C.muted, opacity: labels, whiteSpace: 'nowrap' }}>power of 10</div>
      <div style={{ position: 'absolute', left: 40, width: TX - 70, top: y + 166, textAlign: 'right', fontSize: 50, fontWeight: 800, color: GRN, opacity: labels, whiteSpace: 'nowrap' }}>÷ 7 leaves</div>
      {REMS.map((r, i) => {
        const cp = win(f, cards ? cards[i] : -30);
        const pp = pop(f, chips ? chips[i] : -30);
        const h = lit === i ? ease(f, litT, 10) : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: TX + i * STEP, top: y, width: CW, height: 130, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: cp, transform: `translateY(${(1 - cp) * 20}px)` }}>
              <Tex tex={P(i + 1)} size={66} />
            </div>
            {pp > 0 && (
              <div style={{ position: 'absolute', left: TX + i * STEP + 10, top: y + 154, width: CW - 20, height: 90, borderRadius: 20, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, transform: `scale(${pp})` }}>
                {r}
              </div>
            )}
            {h > 0 && <div style={{ position: 'absolute', left: TX + i * STEP - 10, top: y - 10, width: CW + 20, height: 264, boxSizing: 'border-box', border: `8px solid ${VIO}`, borderRadius: 26, opacity: h }} />}
          </div>
        );
      })}
    </>
  );
};

/** Arrow under chips i -> j. */
export const Hop: React.FC<{ y: number; i: number; j: number; t: number; end?: number; deep?: number }> = ({ y, i, j, t, end, deep = 66 }) => {
  const f = useCurrentFrame();
  const p = win(f, t, end);
  if (p <= 0.001) return null;
  const x1 = colX(i) + (j > i ? 24 : -24);
  const x2 = colX(j) + (j > i ? -24 : 24);
  const y0 = y + 252;
  const mx = (x1 + x2) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p, overflow: 'visible' }} width={1920} height={1080}>
        <path d={`M ${x1} ${y0} Q ${mx} ${y0 + deep} ${x2} ${y0 + 4}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={x2} cy={y0 + 4} r={10} fill={C.ink} />
      </svg>
      <div style={{ position: 'absolute', left: mx - 70, width: 140, top: y0 + deep / 2 + 4, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: p }}>×10</div>
    </>
  );
};
