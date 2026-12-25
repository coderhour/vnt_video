import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';

export const SLUG = '2026-12-25-boys-72-girls-81-mean';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30;
export const PUR = '#7b61ff'; // boys
export const GRN = '#0cc281'; // girls
export const RD = C.red;
export const GREY = '#b9bfcc';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- fade boxes
export const Ab: React.FC<{ x: number; y: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, start, end, tex, size = 60, color = C.ink, align = 'left', style }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}><Tex tex={tex} size={size} color={color} /></Ab>
);
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, style, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...style }}>{children}</Ab>
);
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>;
};
/** Green tick or red cross badge. */
export const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean; size?: number }> = ({ x, y, start, end, ok, size = 56 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const col = ok ? C.green : RD;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------------------------------------------------------------- the balance (number line) figure
export type Cfg = { lo: number; hi: number; u: number };
export const MAIN: Cfg = { lo: 72, hi: 81, u: 160 };
export const VAR: Cfg = { lo: 70, hi: 76, u: 240 };
export const XV = (c: Cfg, v: number) => 240 + c.u * (v - c.lo);
export type Dsc = { s: number; e?: number; i?: number };
/** n discs appearing from `s0`, `step` frames apart (all gone at `e`). */
export const ds = (n: number, s0: number, step = 0, e?: number): Dsc[] => range(n).map((i) => ({ s: s0 + i * step, e, i }));
export type Fx = { v: number; t: number; chip: string; end?: number };
export type Brk = { a: number; b: number; t: string; color: string; start: number; end?: number };

export type BalP = {
  cfg?: Cfg; sc?: number; tx?: number; ty?: number;
  flags?: number; // when the "boys' mean / girls' mean" words appear (default: from frame 0)
  fx?: Fx[]; // fulcrum steps: the last one whose t has passed is shown
  qchip?: number; qend?: number; // floating "?" chip over the middle
  B?: Dsc[]; G?: Dsc[];
  brk?: Brk[];
  ticks?: { v: number; t: number }[]; // labelled ticks between the ends
  pulse?: { v: number; t: number; color?: string }[];
  tint?: { v: number; t: number; end?: number };
  arrow?: { t: number; end?: number };
  ring?: { t: number; end?: number }; // open circle at the girls' end: "needs 0 boys"
  glow?: number; // glow the fulcrum from this frame
};

const DR = 30;
const discs = (list: Dsc[] | undefined, x: number, col: string, letter: string, f: number) => {
  if (!list) return null;
  const pos = (d: Dsc, k: number) => d.i ?? k;
  const ncol = Math.ceil((Math.max(...list.map(pos)) + 1) / 4);
  return list.map((d, k) => {
    const i = pos(d, k);
    const o = win(f, d.s, d.e);
    if (o <= 0) return null;
    const cx = x + (Math.floor(i / 4) - (ncol - 1) / 2) * 68;
    const cy = 463 - DR - (i % 4) * 62 - (1 - o) * -30;
    return (
      <g key={i} opacity={o}>
        <circle cx={cx} cy={cy - (1 - o) * 40} r={DR} fill={col} stroke="#fff" strokeWidth={3} />
        <text x={cx} y={cy - (1 - o) * 40} fontSize={34} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{letter}</text>
      </g>
    );
  });
};

export const Bal: React.FC<BalP> = ({ cfg = MAIN, sc = 1, tx = 0, ty = 0, flags = ON, fx = [], qchip, qend, B, G, brk = [], ticks = [], pulse = [], tint, arrow, ring, glow }) => {
  const f = useCurrentFrame();
  const X = (v: number) => XV(cfg, v);
  const num = 52 / sc; // numbers stay >= 48 px on screen
  const words = Math.max(40, 38 / sc);
  const ch = num * 1.2;
  const cw = (n: number) => Math.max(ch * 2, n * num * 0.62 + num * 1.3);
  const vs = range(cfg.hi - cfg.lo + 1).map((i) => cfg.lo + i);
  const act = [...fx].reverse().find((x) => f >= x.t);
  const ly = 512 + num * 0.85; // number labels, under the plank
  const wy = ly + words * 1.15;
  const fo = act ? ease(f, act.t, 10) * (act.end === undefined ? 1 : 1 - ease(f, act.end, 8)) : 0;
  const gl = glow === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 40)));
  return (
    <Svg>
      <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
        {tint && <rect x={X(tint.v)} y={420} width={X(cfg.hi) - X(tint.v)} height={43} fill={GRN} opacity={0.25 * win(f, tint.t, tint.end)} />}
        <rect x={X(cfg.lo) - 120} y={463} width={X(cfg.hi) - X(cfg.lo) + 240} height={14} rx={7} fill="#4a5163" />
        {vs.map((v) => <line key={v} x1={X(v)} y1={477} x2={X(v)} y2={497} stroke="#9aa1b1" strokeWidth={5} />)}
        {act && (
          <g opacity={fo}>
            <polygon points={`${X(act.v)},480 ${X(act.v) - 56},562 ${X(act.v) + 56},562`} fill="#c3c8d6" stroke="#4a5163" strokeWidth={5} strokeLinejoin="round" />
            {gl > 0 && <circle cx={X(act.v)} cy={520} r={90} fill="none" stroke={C.amber} strokeWidth={10 * gl} opacity={gl} />}
          </g>
        )}
        {[cfg.lo, cfg.hi].map((v, i) => (
          <text key={v} x={X(v)} y={ly} fontSize={num} fontWeight={900} fill={i === 0 ? PUR : GRN} textAnchor="middle">{v}</text>
        ))}
        {ticks.filter((t) => !(act && act.v === t.v)).map((t) => (
          <text key={t.v} x={X(t.v)} y={ly} fontSize={num} fontWeight={900} fill={C.ink} textAnchor="middle" opacity={win(f, t.t)}>{t.v}</text>
        ))}
        <g opacity={win(f, flags)}>
          <text x={X(cfg.lo)} y={wy} fontSize={words} fontWeight={800} fill={PUR} textAnchor="middle">boys' mean</text>
          <text x={X(cfg.hi)} y={wy} fontSize={words} fontWeight={800} fill={GRN} textAnchor="middle">girls' mean</text>
        </g>
        {discs(B, X(cfg.lo), PUR, 'B', f)}
        {discs(G, X(cfg.hi), GRN, 'G', f)}
        {pulse.map((p, i) => {
          const q = Math.min(1, Math.max(0, (f - p.t) / 24));
          return q > 0 && q < 1 ? <circle key={i} cx={X(p.v)} cy={470} r={40 + 50 * q} fill="none" stroke={p.color ?? C.amber} strokeWidth={8} opacity={1 - q} /> : null;
        })}
        {act && (
          <g opacity={fo}>
            <rect x={X(act.v) - cw(act.chip.length) / 2} y={454 - ch} width={cw(act.chip.length)} height={ch} rx={ch / 2} fill="#fff" stroke={C.ink} strokeWidth={5} />
            <text x={X(act.v)} y={454 - ch / 2 + 2} fontSize={num} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{act.chip}</text>
          </g>
        )}
        {qchip !== undefined && (
          <g opacity={win(f, qchip, qend)}>
            <rect x={X((cfg.lo + cfg.hi) / 2) - cw(1) / 2} y={454 - ch} width={cw(1)} height={ch} rx={ch / 2} fill="#fff" stroke={C.violet} strokeWidth={5} />
            <text x={X((cfg.lo + cfg.hi) / 2)} y={454 - ch / 2 + 2} fontSize={num} fontWeight={900} fill={C.violet} textAnchor="middle" dominantBaseline="central">?</text>
          </g>
        )}
        {arrow && (
          <g opacity={win(f, arrow.t, arrow.end)}>
            <line x1={1010} y1={340} x2={1330} y2={340} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
            <polygon points="1360,340 1316,310 1316,370" fill={GRN} />
          </g>
        )}
        {ring && (
          <g opacity={win(f, ring.t, ring.end)}>
            <circle cx={X(cfg.hi)} cy={487} r={15} fill="#fff" stroke={RD} strokeWidth={6} strokeDasharray="10 8" />
          </g>
        )}
        {brk.map((b, i) => {
          const o = win(f, b.start, b.end);
          if (o <= 0) return null;
          const x1 = X(b.a), x2 = X(b.b), tw = b.t.length * 26 + 40;
          return (
            <g key={i} opacity={o}>
              <path d={`M${x1} 650 V680 H${x2} V650`} fill="none" stroke={b.color} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
              <rect x={(x1 + x2) / 2 - tw / 2} y={652} width={tw} height={56} rx={28} fill="#fff" stroke={b.color} strokeWidth={5} />
              <text x={(x1 + x2) / 2} y={681} fontSize={44} fontWeight={900} fill={b.color} textAnchor="middle" dominantBaseline="central">{b.t}</text>
            </g>
          );
        })}
      </g>
    </Svg>
  );
};
/** Compact figure: left 800 px of the frame (the question card sits on the right). */
export const CMP = { sc: 0.44, tx: 50, ty: 130 };

// ---------------------------------------------------------------- case cards (77, 78, 79, 80) along the top
export const Cases: React.FC<{ start: number; end?: number; res?: Record<number, number>; done?: number[]; lit?: number }> = ({ start, end, res = {}, done = [], lit }) => (
  <>
    {range(4).map((i) => {
      const r = res[i] ?? (done.includes(i) ? ON : NEVER);
      return (
        <div key={i}>
          <Card x={420 + i * 290} y={125} w={262} h={140} start={start + i * 4} end={end} border={lit === i ? C.amber : undefined} style={{ padding: '6px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: 44, color: C.muted }}>mean {77 + i}</div>
          </Card>
          <Lbl x={420 + i * 290 + 131} y={192} start={r} end={end} align="center" size={50} color={C.green} weight={900}>{[5, 16, 5, 5][i]} pairs</Lbl>
        </div>
      );
    })}
  </>
);

// ---------------------------------------------------------------- choices
export const CH = ['11', '20', '31', '40', '62'];
export const Ch: React.FC<{ x: number; y: number; hi?: Record<number, { t: number; ok: boolean }>; start?: number; gap?: number; size?: number }> = ({ x, y, hi = {}, start = ON, gap = 18, size = 44 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {CH.map((c, i) => {
        const h = hi[i];
        const p = h ? ease(f, h.t, 10) : 0;
        const col = h?.ok ? C.green : RD;
        return (
          <div key={i} style={{ background: p > 0 ? (h.ok ? 'rgba(33,196,93,0.16)' : 'rgba(239,67,67,0.12)') : C.card, border: `5px solid ${p > 0 ? col : 'transparent'}`, borderRadius: 18, padding: '7px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A small round disc (B or G) as HTML, for rows outside the figure. */
export const Dot: React.FC<{ x: number; y: number; k: 'B' | 'G'; start: number; end?: number; s?: number }> = ({ x, y, k, start, end, s = 56 }) => (
  <Ab x={x} y={y} start={start} end={end} style={{ width: s, height: s, borderRadius: '50%', background: k === 'B' ? PUR : GRN, color: '#fff', fontSize: s * 0.58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</Ab>
);

/** Running tally: `per` x the number of items whose start frame has passed. */
export const Count: React.FC<{ x: number; y: number; starts: number[]; per: number; color: string; end?: number; size?: number }> = ({ x, y, starts, per, color, end, size = 56 }) => {
  const f = useCurrentFrame();
  const n = starts.filter((s) => f >= s).length;
  return n === 0 ? null : <Lbl x={x} y={y} start={starts[0]} end={end} align="center" size={size} color={color} weight={900}>{n * per}</Lbl>;
};
