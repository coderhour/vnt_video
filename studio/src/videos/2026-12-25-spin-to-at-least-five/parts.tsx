import { staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-spin-to-at-least-five';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const P = C.violet; // waits / token
export const G = C.primary; // finish / treasure
export const R = C.red; // traps
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'center', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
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
  const c = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '12px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.25, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ------------------------------------------------------------ spinner
export const Spinner: React.FC<{ cx: number; cy: number; r?: number; n?: number; rot?: number; o?: number }> = ({ cx, cy, r = 170, n = 4, rot = 0, o = 1 }) => {
  const a = 360 / n;
  const pt = (deg: number, rr: number) => [cx + rr * Math.cos((deg * Math.PI) / 180), cy + rr * Math.sin((deg * Math.PI) / 180)];
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const s = -90 + i * a + rot, e = s + a;
        const [x1, y1] = pt(s, r), [x2, y2] = pt(e, r), [lx, ly] = pt((s + e) / 2, r * 0.6);
        return (
          <g key={i}>
            <path d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`} fill={i % 2 ? C.primarySoft : C.violetSoft} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <text x={lx} y={ly + 22} textAnchor="middle" fontSize={r > 150 ? 72 : 56} fontWeight={900} fill={C.ink}>{i + 1}</text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={14} fill={C.ink} />
      <path d={`M ${cx - 20} ${cy - r - 26} L ${cx + 20} ${cy - r - 26} L ${cx} ${cy - r + 6} Z`} fill={R} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

// ------------------------------------------------------------ track
export const TX = (t: number) => 240 + 180 * t;
const TY = 640;

/** Token position over time: hops = [startFrame, duration, fromSquare, toSquare][]. */
export const tokAt = (f: number, hops: [number, number, number, number][]) => {
  let t = hops[0][2], lift = 0;
  for (const [s, d, a, b] of hops) {
    if (f < s) continue;
    const p = Math.min(1, (f - s) / d);
    t = a + (b - a) * (p * p * (3 - 2 * p));
    lift = p >= 1 ? 0 : Math.sin(Math.PI * p) * (40 + 14 * Math.abs(b - a));
  }
  return { t, lift };
};

export type Arc = { a: number; b: number; p: number; c?: string };

export const Track: React.FC<{ n?: number; goal?: number; tok?: { t: number; lift: number } | null; green?: number; left?: number; chest?: number; hl?: Record<number, number>; arcs?: Arc[]; fin?: number; o?: number }> = ({ n = 9, goal = 5, tok = { t: 0, lift: 0 }, green = 0, left = 0, chest = 1, hl = {}, arcs = [], fin = 0, o = 1 }) => {
  const total = n - 1;
  return (
    <g opacity={o}>
      {range(n).map((t) => {
        const h = hl[t] ?? 0;
        const isG = t >= goal ? green : 0;
        return (
          <g key={t}>
            <rect x={TX(t) - 75} y={TY - 75} width={150} height={150} rx={18} fill={isG > 0 ? `rgba(12,194,129,${0.06 + 0.2 * isG})` : '#fff'} stroke={h > 0 ? P : isG > 0 ? G : C.line} strokeWidth={h > 0 ? 4 + 5 * h : 5} />
            <text x={TX(t)} y={TY + 24} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink}>{t}</text>
          </g>
        );
      })}
      {chest > 0 && (
        <g opacity={chest} transform={`translate(${TX(goal)} ${TY - 118})`}>
          <rect x={-42} y={-6} width={84} height={50} rx={8} fill="#b8734c" stroke="#7a4a2c" strokeWidth={4} />
          <rect x={-42} y={-6} width={84} height={18} rx={8} fill="#cf8d62" stroke="#7a4a2c" strokeWidth={4} />
          <rect x={-8} y={10} width={16} height={18} rx={3} fill="#f5c542" stroke="#7a4a2c" strokeWidth={3} />
        </g>
      )}
      {left > 0 && (
        <g opacity={left} fontWeight={900} fill={P} textAnchor="middle">
          {range(goal).map((t) => <text key={t} x={TX(t)} y={TY + 135} fontSize={56}>{goal - t}</text>)}
          <text x={TX(0) - 75} y={TY + 195} fontSize={40} fill={C.muted} textAnchor="start">steps left</text>
        </g>
      )}
      {fin > 0 && (
        <g opacity={fin}>
          <path d={`M ${TX(goal) - 75} ${TY + 100} V ${TY + 115} H ${TX(total) + 75} V ${TY + 100}`} stroke={G} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={(TX(goal) + TX(total)) / 2} y={TY + 170} textAnchor="middle" fontSize={52} fontWeight={900} fill={G}>finished</text>
        </g>
      )}
      {arcs.map(({ a, b, p, c = P }, i) => {
        if (p <= 0) return null;
        const x1 = TX(a), x2 = TX(b), top = TY - 115 - 22 * (b - a);
        return (
          <path key={i} d={`M ${x1} ${TY - 95} Q ${(x1 + x2) / 2} ${top} ${x2} ${TY - 95}`} stroke={c} strokeWidth={7} strokeDasharray="1" pathLength={1} strokeDashoffset={1 - p} fill="none" strokeLinecap="round" opacity={0.85} />
        );
      })}
      {tok && (
        <g transform={`translate(${TX(tok.t)} ${TY - 92 - tok.lift})`}>
          <circle r={30} fill={P} stroke="#fff" strokeWidth={6} />
          <circle r={9} cy={-4} fill="#fff" opacity={0.7} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------ wait board
const BX = [1560, 1260, 960, 660, 360];
export const BOX_Y = 125;
export type BoxVal = { tex: string; at: number } | null;

export const Board: React.FC<{ n?: number; vals: BoxVal[]; show?: number; end?: number; hl?: Record<number, number>; q?: number[]; tag?: boolean }> = ({ n = 5, vals, show = 0, end, hl = {}, q = [], tag = true }) => {
  const f = useCurrentFrame();
  const o = win(f, show, end);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      {tag && <div style={{ position: 'absolute', left: 260, top: 56, width: 1660, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 800, color: C.muted }}><Tex tex="E_n" size={44} color={C.muted} /> = average spins from <i>n</i> steps away</div>}
      {range(n).map((i) => {
        const v = vals[i];
        const vo = v ? ease(f, v.at, 12) : 0;
        const h = hl[i] ?? 0;
        return (
          <div key={i} style={{ position: 'absolute', left: BX[i] - 130, top: BOX_Y, width: 260, height: 200, boxSizing: 'border-box', background: '#fff', borderRadius: 22, border: `${5 + 3 * h}px solid ${h > 0 ? C.amber : P}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', textAlign: 'center' }}>
            <div style={{ fontSize: 34, fontWeight: 900, color: P, marginTop: 4, lineHeight: 1.1 }}>{i + 1} away</div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 52, height: 142, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: vo, transform: `scale(${0.8 + 0.2 * vo})` }}>
              {v && <Tex tex={v.tex} size={48} color={C.ink} />}
            </div>
            {q.includes(i) && !v && <div style={{ position: 'absolute', left: 0, right: 0, top: 60, fontSize: 72, fontWeight: 900, color: C.muted }}>?</div>}
          </div>
        );
      })}
    </div>
  );
};

/** Curved arrow under the board from box i toward box i+1 (farther away, to the left). label = tex shown under it. */
export const Arrow: React.FC<{ i: number; label: string; start: number; end?: number; dashed?: boolean; pulse?: number; color?: string; y?: number }> = ({ i, label, start, end, dashed, pulse = 0, color = P, y = BOX_Y + 200 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const a = BX[i] - 70, b = BX[i + 1] + 70, m = (a + b) / 2;
  const glow = pulse > 0 ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24))) : 1;
  return (
    <>
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, opacity: o }} viewBox="0 0 1920 1080">
        <path d={`M ${a} ${y + 6} Q ${m} ${y + 66} ${b + 10} ${y + 10}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={dashed ? '4 14' : undefined} />
        <path d={`M ${b + 6} ${y - 6} L ${b - 6} ${y + 14} L ${b + 26} ${y + 20} Z`} fill={color} stroke={color} strokeWidth={4} strokeLinejoin="round" opacity={dashed ? 0.5 : 1} />
      </svg>
      <div style={{ position: 'absolute', left: m - 120, top: y + 50, width: 240, textAlign: 'center', opacity: o, transform: `scale(${glow})`, whiteSpace: 'nowrap' }}>
        <Tex tex={label} size={48} color={color} />
      </div>
    </>
  );
};

// ------------------------------------------------------------ question card
export const CHOICES = ['\\dfrac{125}{64}', '2', '\\dfrac{625}{256}', '\\dfrac52', '\\dfrac{3125}{1024}'];

export const Choices5: React.FC<{ x: number; y: number; w?: number; size?: number; show?: number; fade?: number }> = ({ x, y, w = 1720, size = 60, show = 0, fade = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22, opacity: o * fade }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: '#fff', border: `5px solid ${C.line}`, borderRadius: 20, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m?: number[] }> = ({ x, y, w, size = 46, m = [NEVER, NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A spinner shows <Mark on={m[0]}>1, 2, 3 or 4</Mark>, each with <Mark on={m[0] + 12}><span style={{ whiteSpace: 'nowrap' }}>probability <Tex tex="\dfrac14" size={size + 6} />.</span></Mark> It is spun again and again, and the <Mark on={m[1]}>numbers are added</Mark>. What is the <Mark on={m[2]}>expected number of spins</Mark> until the total is <Mark on={m[3]}>at least 5</Mark>?
  </div>
);

// ------------------------------------------------------------ 256 games
const GREY = '#cfd3de';
/** 16 × 16 dots. Row r, column c: level 3 = the one 1-1-1-1 game, 2 = first row (3 spins ≤ 4), 1 = first six rows (2 spins ≤ 4). */
export const Dots: React.FC<{ o?: number; appear?: number; s1?: number; s2?: number; s3?: number }> = ({ o = 1, appear = 0, s1 = NEVER, s2 = NEVER, s3 = NEVER }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {range(16).map((r) =>
        range(16).map((c) => {
          const lvl = r === 0 && c === 0 ? 3 : r === 0 ? 2 : r < 6 ? 1 : 0;
          const out = Math.max(lvl < 1 ? ease(f, s1, 10) : 0, lvl < 2 ? ease(f, s2, 10) : 0, lvl < 3 ? ease(f, s3, 10) : 0);
          const a = ease(f, appear + r * 3, 10);
          return <circle key={`${r}-${c}`} cx={140 + 44 * c} cy={130 + 44 * r} r={15} fill={out > 0.5 ? GREY : P} opacity={a * (1 - 0.5 * out)} />;
        }),
      )}
    </g>
  );
};

/** Tally table: row i shows its value from at[i]. */
export const Tally: React.FC<{ x: number; y?: number; vals: string[]; at: number[]; show?: number; end?: number }> = ({ x, y = 100, vals, at, show = 0, end }) => {
  const f = useCurrentFrame();
  const o = win(f, show, end);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 840, fontSize: 44, fontWeight: 900, color: C.muted, textAlign: 'right', paddingRight: 30, boxSizing: 'border-box' }}>games that make it</div>
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y + 70 + i * 88, width: 840, height: 76, boxSizing: 'border-box', background: '#fff', borderRadius: 20, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', fontSize: 48, fontWeight: 800 }}>
          <span style={{ color: P }}>spin {i + 1}</span>
          <span style={{ opacity: ease(f, at[i], 10), fontSize: 56, fontWeight: 900 }}>{v}</span>
        </div>
      ))}
    </div>
  );
};

export const GRN = '#b5bac8';
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
