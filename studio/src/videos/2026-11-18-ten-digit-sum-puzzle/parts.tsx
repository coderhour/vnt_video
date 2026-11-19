import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-ten-digit-sum-puzzle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour, one meaning, whole video.
export const BLUE = '#3c83f6';
export const GRN = '#0cc281'; // bottom (answer) tiles
export const AMB = '#f59f0a'; // extra steps / taken away
export const DARK = '#4b5563'; // dividers
export const GREY = '#9aa3ad'; // ruled out
export const ERR = C.red;
export const OK = C.green;
export const VIO = '#7b61ff'; // top tiles


// ---------- fades, positions ----------
export const Fx: React.FC<{ start?: number; end?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ start = -99, end, dy = 16, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <span style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * dy}px)`, whiteSpace: 'nowrap', ...style }}>{children}</span>;
};

/** Show-and-hide window for a block of absolutely positioned things. */
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A flex row; (x, y) is its left-middle, or its centre with `c`. */
export const Rw: React.FC<{ x: number; y: number; c?: boolean; gap?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, c, gap = 26, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', ...style }}>{children}</div>
);

export const X: React.FC<{ tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ tex, size = 52, color, start, end }) => (
  <Fx start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Fx>
);

export const W: React.FC<{ size?: number; color?: string; weight?: number; start?: number; end?: number; children: React.ReactNode }> = ({ size = 46, color = C.ink, weight = 800, start, end, children }) => (
  <Fx start={start} end={end} style={{ fontSize: size, fontWeight: weight, color }}>
    {children}
  </Fx>
);

/** Red line struck through a whole row. */
export const Strike: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at, color = ERR, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 22 }}>
      {children}
      <span style={{ position: 'absolute', left: -10, top: '50%', height: 6, marginTop: -3, width: `calc(${p * 100}% + ${p * 20}px)`, background: color, borderRadius: 3, opacity: 0.9 }} />
    </span>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, flex: 'none' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 42, c, rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px) rotate(${rot}deg)` }}>
      {children}
    </div>
  );
};

// ---------- digit tiles ----------
/** A rounded tile centred at (x, y). `start` fades it in. */
export const DT: React.FC<{ x: number; y: number; t: React.ReactNode; w?: number; h?: number; size?: number; color?: string; bg?: string; o?: number; start?: number; end?: number; dashed?: boolean; glow?: string; border?: string }> = ({
  x, y, t, w = 150, h = 180, size = 110, color = BLUE, bg = '#fff', o = 1, start, end, dashed, glow, border,
}) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: Math.min(w, h) * 0.2, background: bg, border: dashed ? `5px dashed ${border ?? '#c4cad6'}` : border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 6px ${glow}, 0 6px 20px rgba(30,40,80,0.10)` : dashed ? undefined : '0 4px 16px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1, opacity: a, whiteSpace: 'nowrap' }}>
      {t}
    </div>
  );
};


// ---------- the column-sum figure:  ABC + DEF = GHIJ ----------
const TOP = 'ABCDEF';
const POS: Record<string, [number, number]> = { A: [1, 1], B: [2, 1], C: [3, 1], D: [1, 2], E: [2, 2], F: [3, 2], G: [0, 3], H: [1, 3], I: [2, 3], J: [3, 3] };
const PITCH = 118;
const ROWY = [30, 130, 250, 318, 390]; // carry, ABC, DEF, rule line, GHIJ (centres)
export type DigSpec = { v: string; a: number; b?: number; color?: string };
export type Hl = { ids: string; a: number; b: number; color?: string; kind?: 'glow' | 'ring' | 'dash' };
export type FigProps = {
  cx: number; y0: number; s?: number; start?: number; end?: number;
  dig?: Record<string, DigSpec[]>;
  slots?: Record<number, number>; // carry slot column -> frame its empty slot appears
  carries?: { col: number; v: string; a: number }[];
  hl?: Hl[];
  plus?: boolean;
  o?: number;
};
export const Fig: React.FC<FigProps> = ({ cx, y0, s = 1, start, end, dig = {}, slots = {}, carries = [], hl = [], plus = true, o = 1 }) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 12)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.002) return null;
  const colX = (c: number) => PITCH * (c + 0.5);
  return (
    <div style={{ position: 'absolute', left: cx - PITCH * 2, top: y0, width: PITCH * 4, height: 442, transformOrigin: '50% 0', transform: `scale(${s})`, opacity: a }}>
      {Object.keys(POS).map((L) => {
        const [c, r] = POS[L];
        const top = TOP.includes(L);
        const col = top ? VIO : GRN;
        const specs = dig[L] ?? [];
        const sp = specs.filter((d) => f >= d.a && (d.b === undefined || f < d.b)).pop();
        const marks = hl.filter((h) => h.ids.includes(L) && f >= h.a && f < h.b);
        const m = marks[marks.length - 1];
        const mc = m?.color ?? col;
        const ring = m?.kind === 'ring' || m?.kind === 'dash';
        return (
          <div key={L} style={{ position: 'absolute', left: colX(c) - 52, top: ROWY[r === 3 ? 4 : r] - 52, width: 104, height: 104, boxSizing: 'border-box', borderRadius: 24, background: sp ? (sp.color ? '#fff' : top ? 'rgba(123,97,255,0.12)' : 'rgba(12,194,129,0.14)') : top ? 'rgba(123,97,255,0.12)' : 'rgba(12,194,129,0.14)', border: m ? `6px ${m.kind === 'dash' ? 'dashed' : 'solid'} ${mc}` : `3px solid ${col}55`, boxShadow: m && !ring ? `0 0 0 8px ${mc}44` : '0 3px 12px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sp ? 78 : 70, fontWeight: 900, color: sp?.color ?? col, lineHeight: 1 }}>
            {sp ? sp.v : L}
          </div>
        );
      })}
      {plus && <div style={{ position: 'absolute', left: colX(0) - 40, top: ROWY[2] - 40, width: 80, textAlign: 'center', fontSize: 80, fontWeight: 800, color: C.muted, lineHeight: '80px' }}>+</div>}
      <div style={{ position: 'absolute', left: 10, top: ROWY[3] - 3, width: PITCH * 4 - 20, height: 6, borderRadius: 3, background: '#aeb6c4' }} />
      {[0, 1, 2].map((c) => {
        const sa = slots[c];
        const cs = carries.filter((k) => k.col === c && f >= k.a).pop();
        const p = sa === undefined ? 0 : ease(f, sa, 10);
        if (p < 0.01 && !cs) return null;
        return (
          <div key={c} style={{ position: 'absolute', left: colX(c) - 30, top: ROWY[0] - 30, width: 60, height: 60, boxSizing: 'border-box', borderRadius: 16, border: `3px dashed ${cs ? AMB : '#b5bcc9'}`, background: cs ? 'rgba(245,159,10,0.16)' : 'transparent', opacity: Math.max(p, cs ? 1 : 0), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: AMB, lineHeight: 1 }}>
            {cs?.v}
          </div>
        );
      })}
    </div>
  );
};
/** Centre of a tile in page px for a Fig placed at (cx, y0, s). */
export const tileXY = (L: string, cx: number, y0: number, s: number): [number, number] => {
  const [c, r] = POS[L];
  return [cx + (PITCH * (c + 0.5) - PITCH * 2) * s, y0 + ROWY[r === 3 ? 4 : r] * s];
};
export const rowsXY = (cx: number, y0: number, s: number) => ({ left: cx - PITCH * 2 * s, right: cx + PITCH * 2 * s, top: y0, bottom: y0 + 442 * s, carryY: y0 + 30 * s, abc: y0 + 130 * s, def: y0 + 250 * s, sum: y0 + 390 * s });

// ---------- the digit pool 0..9 ----------
export const Pool: React.FC<{ cx: number; y: number; s?: number; start?: number; pop?: boolean; used?: Record<number, number>; lit?: [number, number]; o?: number }> = ({ cx, y, s = 1, start, pop: popIn, used = {}, lit, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 450 * s, top: y - 39 * s, width: 900, height: 78, transformOrigin: '0 0', transform: `scale(${s})`, display: 'flex', gap: 12, opacity: o }}>
      {range(10).map((d) => {
        const p = start === undefined ? 1 : ease(f, start + (popIn ? d * 6 : 0), 10);
        const u = used[d] !== undefined && f >= used[d];
        const on = lit && f >= lit[0] && f < lit[1];
        return (
          <div key={d} style={{ width: 78, height: 78, boxSizing: 'border-box', borderRadius: 20, background: u ? '#eceef3' : '#fff', border: on ? `5px solid ${AMB}` : '3px solid #d5d9e3', boxShadow: on ? `0 0 0 6px ${AMB}44` : '0 3px 10px rgba(30,40,80,0.08)', color: u ? '#b4bac6' : C.ink, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, textDecoration: u ? 'line-through' : undefined }}>
            {d}
          </div>
        );
      })}
    </div>
  );
};

/** The five answer choices in a row, left edge x. */
export const VALS = ['1023', '1026', '1035', '1062', '1089'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; start?: number; pulse?: number[]; hot?: { i: number; a: number; b?: number }; bad?: { i: number; a: number }[]; o?: number; vals?: string[] }> = ({ x, y, size = 46, start = -99, pulse = [], hot, bad = [], o = 1, vals = VALS }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: o }}>
      {vals.map((v, i) => {
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 24;
        const isHot = hot && hot.i === i && f >= hot.a && (hot.b === undefined || f < hot.b);
        const isBad = bad.some((q) => q.i === i && f >= q.a);
        return (
          <div key={i} style={{ ...fadeUp(f, start, 10), background: isBad ? 'rgba(239,67,67,0.08)' : C.card, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${VIO}` : isHot || isBad ? `4px solid ${ERR}` : undefined, transform: `scale(${pl ? 1.08 : 1})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
