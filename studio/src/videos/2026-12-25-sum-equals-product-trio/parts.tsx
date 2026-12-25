import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-sum-equals-product-trio';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// a = yz purple, b = zx blue, c = xy orange
export const PA = C.violet, PB = C.blue, PC = C.amber;
export const LC = [PA, PB, PC];
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
export const PAIR = ['#ec4899', '#0ea5e9', '#b45309'];

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 1000, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, w, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, textAlign: 'center', boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const c = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; h?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, h, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap', border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', gap: 24 }}>
      {children}
    </div>
  );
};

/** The rule strip (x + y + z = xyz) kept on screen, top centre. */
export const Strip: React.FC<{ start?: number; end?: number; tex?: string; w?: number }> = ({ start = 0, end, tex = 'x+y+z=xyz', w = 600 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 960 - w / 2, width: w, top: 106, height: 86, boxSizing: 'border-box', opacity: o, background: C.violetSoft, border: `4px solid ${C.violet}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={tex} size={54} />
    </div>
  );
};

const CH = ['3', '6', '9', '12', '27'];
/** The question card, top; the five choices below it. `lit(i)` = frame a chip pulses (neutral violet, never marks the answer). */
export const QBlock: React.FC<{ y?: number; size?: number; marks?: number[]; lit?: (i: number) => number; choicesY?: number; x?: number; w?: number; chipSize?: number }> = ({ y = 215, size = 54, marks = [NEVER, NEVER, NEVER], lit = () => NEVER, choicesY = 560, x = 170, w = 1580, chipSize = 56 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <Mark on={marks[0]}>Positive real numbers</Mark> <Tex tex="x" size={size} />, <Tex tex="y" size={size} /> and <Tex tex="z" size={size} /> satisfy{' '}
        <Mark on={marks[1]}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="x+y+z=xyz" size={size} /></span></Mark>. What is the smallest possible value of{' '}
        <Mark on={marks[2]}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="xy+yz+zx" size={size} /></span></Mark>?
      </div>
      <div style={{ position: 'absolute', left: x, top: choicesY, width: w, flexWrap: 'wrap', display: 'flex', gap: 16, justifyContent: 'center' }}>
        {CH.map((c, i) => {
          const l = win(f, lit(i), lit(i) + 22);
          return (
            <div key={i} style={{ background: l > 0 ? C.violetSoft : '#fff', border: `5px solid ${l > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '8px 28px', display: 'flex', gap: 14, alignItems: 'center', transform: `scale(${1 + 0.08 * l})`, fontSize: chipSize, fontWeight: 900 }}>
              <span style={{ color: C.muted, fontSize: chipSize * 0.7 }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={chipSize} />
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------------------------------------------------------------- the 3 x 3 tile table (internal coordinates 1920 x 1080)
const RY = [455, 605, 755], CX = [760, 1060, 1360];
const PAIRS: [number, number][] = [[0, 1], [0, 2], [1, 2]];
export type TableProps = {
  letters?: [string, string, string];
  colors?: [string, string, string];
  tx?: number; ty?: number; sc?: number; // placement: translate then scale (origin top left)
  headStart?: number;
  tileStart?: (k: number) => number; // k = 3 * row + col
  diag?: number; // frame the diagonal turns green
  pair?: (k: number) => number; // frame mirror pair k glows (0: ab, 1: ac, 2: bc)
  badge?: (k: number) => number; // frame the ">= 2" badge of pair k pops
  only?: number; // -1 none; else dim every tile but this pair
  end?: number;
  plain?: boolean; // small colour grid: no letters (too small to read)
};
export const Table: React.FC<TableProps> = ({ letters = ['a', 'b', 'c'], colors = LC as [string, string, string], tx = 0, ty = 0, sc = 1, headStart = 0, tileStart = () => 0, diag = NEVER, pair = () => NEVER, badge = () => NEVER, only = -1, end, plain }) => {
  const f = useCurrentFrame();
  const fade = 1 - (end === undefined ? 0 : ease(f, end, 8));
  const pk = (i: number, j: number) => PAIRS.findIndex((p) => (p[0] === i && p[1] === j) || (p[0] === j && p[1] === i));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: '0 0', opacity: fade, pointerEvents: 'none' }}>
      {[0, 1, 2].map((i) => (
        <div key={`r${i}`} style={{ position: 'absolute', left: 400, top: RY[i] - 50, width: 160, visibility: plain ? 'hidden' : 'visible', textAlign: 'center', opacity: ease(f, headStart + i * 4, 10), transform: `translateX(${(1 - ease(f, headStart + i * 4, 10)) * -50}px)` }}>
          <Tex tex={col(colors[i], letters[i])} size={80} />
        </div>
      ))}
      {[0, 1, 2].map((j) => (
        <div key={`c${j}`} style={{ position: 'absolute', left: CX[j] - 135, top: 225, width: 270, visibility: plain ? 'hidden' : 'visible', textAlign: 'center', opacity: ease(f, headStart + j * 4, 10), transform: `translateY(${(1 - ease(f, headStart + j * 4, 10)) * -40}px)` }}>
          <Tex tex={`\\times\\,1/${col(colors[j], letters[j])}`} size={56} />
        </div>
      ))}
      {[0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => {
        const k = 3 * i + j;
        const o = ease(f, tileStart(k), 8);
        const dg = i === j ? ease(f, diag, 10) : 0;
        const p = i === j ? -1 : pk(i, j);
        const pg = p >= 0 ? ease(f, pair(p), 10) : 0;
        const dim = only >= 0 && p !== only ? 0.22 : 1;
        const bc = dg > 0 ? C.green : pg > 0 ? PAIR[p] : C.line;
        const bg = dg > 0 ? 'rgba(33,196,93,0.16)' : pg > 0 ? `${PAIR[p]}22` : '#fff';
        const tex = i === j ? '1' : `${col(colors[i], letters[i])}/${col(colors[j], letters[j])}`;
        const bd = p >= 0 && i < j ? ease(f, badge(p), 10) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: CX[j] - 135, top: RY[i] - 68, width: 270, height: 136, boxSizing: 'border-box', borderRadius: 24, background: bg, border: `${dg > 0 || pg > 0 ? 7 : 4}px solid ${bc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * dim, transform: `scale(${0.85 + 0.15 * o})`, boxShadow: '0 4px 14px rgba(30,40,80,0.06)' }}>
            {!plain && <Tex tex={tex} size={i === j ? 64 : 58} color={i === j && dg > 0 ? C.green : C.ink} />}
            {bd > 0 && (
              <div style={{ position: 'absolute', right: -14, top: -34, transform: `scale(${bd})`, background: PAIR[p], color: '#fff', borderRadius: 999, padding: '0 20px', fontSize: 44, fontWeight: 900 }}>≥ 2</div>
            )}
          </div>
        );
      }))}
    </div>
  );
};
