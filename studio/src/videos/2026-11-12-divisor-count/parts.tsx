import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-divisor-count';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video (figure AND KaTeX).
export const BLU = C.blue; // prime 2, its exponent, p / a
export const VIO = C.violet; // prime 3, q / b
export const TEAL = '#0ea5a4'; // prime 5, r / c
export const AMB = C.amber; // the "+ 1" / zero choice
export const GRN = C.primary; // divisor counts
export const RED = C.red; // wrong moves
export const OK = C.green; // correct answers
export const SLATE = '#64748b';

export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tB = (s: string) => cl(BLU, s);
export const tV = (s: string) => cl(VIO, s);
export const tT = (s: string) => cl(TEAL, s);
export const tA = (s: string) => cl(AMB, s);
export const tG = (s: string) => cl(GRN, s);
export const tR = (s: string) => cl(RED, s);
export const P1 = tA('+1');

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

/** A KaTeX row. center: x is the middle (width w); else x is the left edge. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; out?: number; center?: boolean; w?: number; color?: string; fade?: boolean }> = ({ x, y, tex, start, size = 64, out, center, w = 1600, color, fade = true }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, display: center ? 'flex' : undefined, justifyContent: center ? 'center' : undefined, whiteSpace: 'nowrap', ...(fade ? s : {}), opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

/** A pill centred at (cx, y). */
export const Pl: React.FC<{ cx: number; y: number; start: number; out?: number; color?: string; size?: number; pulseAt?: number; children: React.ReactNode }> = ({ cx, y, start, out, color = VIO, size = 44, pulseAt, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const sc = pulseAt === undefined ? 1 : 1 + 0.08 * Math.sin(Math.min(1, Math.max(0, (f - pulseAt) / 16)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: cx - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center', transform: `${s.transform} scale(${sc})`, opacity: op }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

/** A number tile centred at (x, y): white rounded rect, slate outline, optional ring / badge / strike. */
export const Tile: React.FC<{ x: number; y: number; text: string; start: number; out?: number; w?: number; h?: number; size?: number; ring?: string; ringAt?: number; badge?: string; badgeAt?: number; color?: string; strike?: number; fill?: string; scale?: number; outline?: string }> = ({ x, y, text, start, out, w = 110, h = 90, size = 52, ring, ringAt = 0, badge, badgeAt, color = C.ink, strike = 0, fill = '#fff', scale = 1, outline }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const r = ring ? ease(f, ringAt, 8) : 0;
  const border = ring && r > 0 ? ring : outline ?? SLATE;
  const b = badgeAt === undefined ? 0 : pop(f, badgeAt);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${p * scale})` }}>
      <div style={{ width: w, height: h, boxSizing: 'border-box', background: fill, border: `${r > 0 ? 3 + 4 * r : 3}px solid ${border}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: 1 - 0.55 * strike }}>
        {text}
      </div>
      {strike > 0 && <div style={{ position: 'absolute', left: 8, top: h / 2 - 3, height: 7, width: (w - 16) * strike, background: RED, borderRadius: 4 }} />}
      {badge !== undefined && b > 0 && (
        <div style={{ position: 'absolute', right: -16, top: -22, width: 44, height: 44, borderRadius: 22, background: GRN, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${b})` }}>{badge}</div>
      )}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hook chips `100: ?` / `96: ?` at the top left (y 118). */
export const HookChips: React.FC<{ a: string; b: string; aAt?: number; bAt?: number; crown?: number; o?: number }> = ({ a, b, aAt = 0, bAt = 0, crown = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const chip = (x: number, n: string, v: string, at: number, glow: number) => {
    const sc = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - at) / 14)) * Math.PI) * (at > 0 ? 1 : 0);
    return (
      <div style={{ position: 'absolute', left: x, top: 118, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 26px', background: C.card, borderRadius: 999, fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${sc})`, border: `4px solid ${glow > 0 ? GRN : 'transparent'}`, boxShadow: glow > 0 ? `0 0 ${34 * glow}px rgba(12,194,129,0.7)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
        {glow > 0.5 && <span style={{ fontSize: 40, color: AMB }}>★</span>}
        {n}: <span style={{ color: v === '?' ? AMB : GRN, minWidth: 40 }}>{v}</span>
      </div>
    );
  };
  return (
    <div style={{ opacity: o }}>
      {chip(60, '100', a, aAt, 0)}
      {chip(345, '96', b, bAt, crown)}
    </div>
  );
};

export type ChipState = { label: string; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; size?: number }> = ({ x, y, items, out, size = 46 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? OK : wrong > 0 ? RED : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        const pp = right > 0 ? 1 + 0.12 * Math.sin(Math.min(1, (f - c.right!) / 16) * Math.PI) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), transform: `${fadeUp(f, c.start, 10).transform} scale(${pp})`, background: bg, color: fg, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------
// Figure G: the divisor grid of 100.  Draw inside <Stage>.  s = scale (1 = the 190 x 130 px cells).
// ------------------------------------------------------------------------------------------------
export const GV = [[1, 5, 25], [2, 10, 50], [4, 20, 100]];
const NEVER = 1e9;
export const Grid100: React.FC<{
  ox?: number;
  oy?: number;
  s?: number;
  words?: boolean;
  lines?: number; // 0..1 how far the grid lines are drawn
  hdr?: number; // 0..1 header opacity (row and column)
  rowHdr?: number;
  colHdr?: number;
  vals?: number[][]; // start frame of each cell value
  rings?: number[][]; // start frame of each green outline
  tint?: (i: number, j: number) => number; // 0..1 green tint
  zero?: [number, number]; // amber flash of row 0 and column 0 (start, end)
  amberHdr?: boolean;
  hide?: [number, number]; // cell (i,j) value hidden
}> = ({ ox = 300, oy = 300, s = 1, words = true, lines = 1, hdr = 1, rowHdr, colHdr, vals, rings, tint, zero, amberHdr = true }) => {
  const f = useCurrentFrame();
  const cw = 190 * s;
  const ch = 130 * s;
  const rh = rowHdr ?? hdr;
  const chd = colHdr ?? hdr;
  const big = Math.max(52 * s, 38);
  const small = Math.max(40 * s, 28);
  const rowV = [1, 2, 4];
  const colV = [1, 5, 25];
  const rowW = ['no 2s', 'one 2', 'two 2s'];
  const colW = ['no 5s', 'one 5', 'two 5s'];
  const zf = zero ? pulse(f, zero[0], zero[1]) : 0;
  const L = Math.max(0, Math.min(1, lines));
  return (
    <g>
      {/* tints and rings */}
      {[0, 1, 2].map((i) =>
        [0, 1, 2].map((j) => {
          const t = tint ? tint(i, j) : 0;
          const z = i === 0 || j === 0 ? zf : 0;
          const rg = rings ? ease(f, rings[i][j], 6) : 0;
          return (
            <g key={`${i}${j}`}>
              {(t > 0 || z > 0) && <rect x={ox + cw * j} y={oy + ch * i} width={cw} height={ch} fill={z > 0 ? AMB : GRN} opacity={Math.max(t * 0.28, z * 0.38)} />}
              {rg > 0 && <rect x={ox + cw * j + 5} y={oy + ch * i + 5} width={cw - 10} height={ch - 10} rx={14} fill="none" stroke={GRN} strokeWidth={8 * s + 2} opacity={rg} />}
            </g>
          );
        }),
      )}
      {/* lines */}
      {L > 0 && [0, 1, 2, 3].map((k) => (
        <g key={k} stroke={SLATE} strokeWidth={3} strokeLinecap="round">
          <line x1={ox} y1={oy + ch * k} x2={ox + cw * 3 * L} y2={oy + ch * k} />
          <line x1={ox + cw * k} y1={oy} x2={ox + cw * k} y2={oy + ch * 3 * L} />
        </g>
      ))}
      {/* row headers */}
      {rh > 0 &&
        [0, 1, 2].map((i) => (
          <text key={`r${i}`} x={ox - 20 * s} y={oy + ch * (i + 0.5)} textAnchor="end" dominantBaseline="central" opacity={rh} fontWeight={800}>
            {words && (
              <tspan fontSize={small} fill={i === 0 && amberHdr ? AMB : BLU}>
                {rowW[i]} →{' '}
              </tspan>
            )}
            <tspan fontSize={big} fontWeight={900} fill={BLU}>
              {rowV[i]}
            </tspan>
          </text>
        ))}
      {/* column headers */}
      {chd > 0 &&
        [0, 1, 2].map((j) => (
          <g key={`c${j}`} opacity={chd}>
            {words && (
              <text x={ox + cw * (j + 0.5)} y={oy - 112 * s - 8} textAnchor="middle" dominantBaseline="central" fontSize={small} fontWeight={800} fill={j === 0 && amberHdr ? AMB : TEAL}>
                {colW[j]}
              </text>
            )}
            <text x={ox + cw * (j + 0.5)} y={oy - 46 * s} textAnchor="middle" dominantBaseline="central" fontSize={big} fontWeight={900} fill={TEAL}>
              {colV[j]}
            </text>
          </g>
        ))}
      {/* cell values */}
      {vals &&
        [0, 1, 2].map((i) =>
          [0, 1, 2].map((j) => {
            const p = pop(f, vals[i][j]);
            if (vals[i][j] >= NEVER || p <= 0.01) return null;
            return (
              <text key={`v${i}${j}`} x={ox + cw * (j + 0.5)} y={oy + ch * (i + 0.5)} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(56 * s, 40)} fontWeight={900} fill={C.ink} opacity={Math.min(1, p * 2)} transform={`translate(${ox + cw * (j + 0.5)} ${oy + ch * (i + 0.5)}) scale(${p}) translate(${-(ox + cw * (j + 0.5))} ${-(oy + ch * (i + 0.5))})`}>
                {GV[i][j]}
              </text>
            );
          }),
        )}
    </g>
  );
};

export const ALL = (v: number): number[][] => [[v, v, v], [v, v, v], [v, v, v]];
export const NEVER9 = ALL(NEVER);
export { NEVER };

/** The small formula card (top right in the proof). */
export const FormulaSmall: React.FC<{ x?: number; y?: number; size?: number; o?: number; glow?: number }> = ({ x = 880, y = 122, size = 50, o = 1, glow = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap', background: C.card, borderRadius: 24, padding: '6px 26px', boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(245,159,10,0.8)` : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${glow > 0 ? AMB : 'transparent'}` }}>
    <Tex tex={`n = ${tB('p')}^{${tB('a')}}\\,${tV('q')}^{${tV('b')}} \\Rightarrow \\#\\text{divisors} = (${tB('a')}${P1})(${tV('b')}${P1})`} size={size} />
  </div>
);

/** A formula row built from tokens that appear one by one (left aligned at x). pop = bounce on appearance. */
export type Tok = { tex: string; show: number; pop?: boolean; color?: string };
export const TokRow: React.FC<{ x: number; y: number; toks: Tok[]; size?: number; out?: number }> = ({ x, y, toks, size = 96, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = ease(f, t.show, 10);
        const sc = t.pop ? pop(f, t.show) : 1;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: sh, transform: `translateY(${(1 - sh) * 18}px) scale(${sc})` }}>
            <Tex tex={t.tex} size={size} color={t.color} />
          </span>
        );
      })}
    </div>
  );
};
