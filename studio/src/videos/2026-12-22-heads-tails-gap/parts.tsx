import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-22-heads-tails-gap';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const HC = C.primary; // heads
export const TC = C.violet; // tails
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const binom = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 || k === n ? 1 : binom(n - 1, k - 1) + binom(n - 1, k));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const Coin: React.FC<{ cx: number; cy: number; r: number; h: boolean; sx?: number; op?: number }> = ({ cx, cy, r, h, sx = 1, op = 1 }) => (
  <g opacity={op} transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>
    <circle r={r} fill={h ? HC : TC} stroke="#fff" strokeWidth={r * 0.1} />
    <circle r={r * 0.78} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={r * 0.06} />
    <text y={r * 0.04} textAnchor="middle" dominantBaseline="central" fontSize={r} fontWeight={900} fill="#fff">{h ? 'H' : 'T'}</text>
  </g>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const CHOICES = ['\\dfrac{315}{256}', '\\dfrac{63}{32}', '\\dfrac{315}{128}', '\\dfrac52', '\\dfrac{315}{64}'];

/** The five choices; each fades in at show(i) and lights up at light(i). `markC` = frame the green mark lands on C. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light: (i: number) => number; markC?: number }> = ({ x, y, size = 64, w = 1700, gap = 22, show, light, markC = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        const col = mk > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ opacity: (0.45 + 0.55 * Math.max(lit, mk)) * o, transform: `scale(${1 + 0.05 * lit + 0.05 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 ? col : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 ? col : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card (text appears line by line). */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; t: [number, number, number] }> = ({ x, y, w, size = 52, t }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={fadeUp(f, t[0])}>Ten fair coins are flipped.</div>
      <div style={fadeUp(f, t[1])}>Let <Tex tex={'D=|\\text{heads}-\\text{tails}|'} size={size + 6} /></div>
      <div style={fadeUp(f, t[2])}>What is the expected value of <Tex tex="D" size={size + 6} />?</div>
    </div>
  );
};

/** Pascal's triangle rows 0..rows-1 centred at cx; `spacing` px between numbers, row height `rh`, number size `fs`. */
export const Pascal: React.FC<{ cx: number; y: number; rows: number; from?: number; spacing: number; rh: number; fs: number; rowT: (r: number) => number; hiRow?: number; hiT?: number; circleMid?: (r: number) => number }> = ({ cx, y, rows, from = 0, spacing, rh, fs, rowT, hiRow, hiT = NEVER, circleMid }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(rows - from).map((r0) => {
        const r = r0 + from;
        const o = ease(f, rowT(r), 10);
        const hi = r === hiRow ? ease(f, hiT, 10) : 0;
        const cm = circleMid ? ease(f, circleMid(r), 10) : 0;
        return (
          <div key={r} style={{ position: 'absolute', left: cx - 650, top: y + r0 * rh, width: 1300, height: rh, opacity: o, textAlign: 'center' }}>
            {hi > 0 && <div style={{ position: 'absolute', left: 650 - (r + 1) * spacing / 2 - 8, top: 2, width: (r + 1) * spacing + 16, height: rh - 4, borderRadius: 14, background: C.violetSoft, border: `3px solid ${C.violet}` }} />}
            {range(r + 1).map((k) => {
              const mid = r % 2 === 0 && k === r / 2;
              return (
                <div key={k} style={{ position: 'absolute', left: 650 + (k - r / 2) * spacing - spacing / 2, width: spacing, top: 0, height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: hi > 0 ? C.violet : C.ink }}>
                  {mid && cm > 0 && (() => { const R = Math.max(16, String(binom(r, k)).length * fs * 0.3 + 6); return <div style={{ position: 'absolute', left: spacing / 2 - R, top: rh / 2 - R, width: 2 * R, height: 2 * R, boxSizing: 'border-box', borderRadius: '50%', border: `4px solid ${C.primary}`, background: C.primarySoft, transform: `scale(${cm})` }} />; })()}
                  <span style={{ position: 'relative' }}>{binom(r, k)}</span>
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

type StripState = { n: number; x0: number; dx: number; boxW: number; boxY: number; boxH: number; grey: number[]; val: (string | null)[]; valT: number[]; hdrT: number[]; showT: number; slotLbl?: boolean };
/** A strip of n flip slots, a "tie before this flip?" chance box over each. */
export const Strip: React.FC<StripState> = ({ n, x0, dx, boxW, boxY, boxH, grey, val, valT, hdrT, showT, slotLbl = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const cx = x0 + dx * i;
        const o = ease(f, showT + i * 2, 10);
        const g = ease(f, grey[i], 10);
        const v = val[i] !== null ? ease(f, valT[i], 10) : 0;
        const h = ease(f, hdrT[i], 10);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx - boxW / 2 - 10, top: boxY - 82, width: boxW + 20, textAlign: 'center', fontSize: 32, fontWeight: 800, color: C.muted, lineHeight: 1.1, opacity: h }}>after {i}<br />flips</div>
            <div style={{ position: 'absolute', left: cx - boxW / 2, top: boxY, width: boxW, height: boxH, boxSizing: 'border-box', borderRadius: 18, border: `5px ${v > 0 ? 'solid' : 'dashed'} ${g > 0.5 ? C.line : v > 0 ? C.primary : C.violet}`, background: g > 0.5 ? '#eceef4' : v > 0 ? C.primarySoft : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, fontWeight: 900 }}>
              {g > 0.5 ? <span style={{ fontSize: 56, color: C.muted }}>0</span> : v > 0.5 && val[i] !== null ? <Tex tex={val[i] as string} size={48} /> : <span style={{ fontSize: 56, color: C.violet }}>?</span>}
            </div>
            {slotLbl && (
              <div style={{ position: 'absolute', left: cx - boxW / 2, top: boxY + boxH + 14, width: boxW, height: 62, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800, color: C.ink, opacity: o }}>
                flip {i + 1}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
