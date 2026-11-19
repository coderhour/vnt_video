import { useCurrentFrame } from 'remotion';
import { staticFile } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-16-rounded-41-percent';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const VIO = C.violet;
export const GRN = C.primary; // walkers
export const GREY = '#c4c9d6'; // non-walkers
export const RED = C.red;
export const OK = C.green;
export const AMB = C.amber;

// ---------- cards, tags ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; end?: number; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, color = VIO, size = 42, w, end, strike, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, textDecoration: strike ? 'line-through' : undefined, textDecorationThickness: 5 }}>
      {children}
    </div>
  );
};

export const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number }> = ({ ok, size = 54, x = 0, y = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x || y ? 'absolute' : undefined, left: x, top: y }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

// ---------- people ----------
export const Person: React.FC<{ x: number; y: number; s?: number; color: string; o?: number }> = ({ x, y, s = 1, color, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-26} r={17} fill={color} />
    <path d="M-26 36 V14 Q-26 -4 -9 -4 H9 Q26 -4 26 14 V36 Z" fill={color} />
  </g>
);

/** Class strip: `n` icons in `cols` columns, the green ones are walkers; the right end fades out. Origin = top-left. */
export const WALKERS_7 = [1, 4, 6, 9, 11, 14, 16]; // 7 walkers in a class of 17 (or 18)
export const Strip: React.FC<{ x: number; y: number; s?: number; start: number; cols?: number; n?: number; fade?: boolean }> = ({ x, y, s = 1, start, cols = 10, n = 17, fade = false }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {range(n).map((i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const o = !fade ? 1 : c >= cols - 4 ? [0.8, 0.55, 0.3, 0.12][c - (cols - 4)] : 1;
        const p = pop(f, start + (c + r) * 2, 30);
        return <Person key={i} x={x + c * 118 * s + 40 * s} y={y + r * 130 * s + 40 * s} s={s * p * 1.15} color={WALKERS_7.includes(i) ? GRN : GREY} o={o} />;
      })}
    </Stage>
  );
};

export const QBadge: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 130 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.72, fontWeight: 900, transform: `scale(${s})` }}>
      ?
    </div>
  );
};

export const Survey: React.FC<{ x: number; y: number; w?: number; start: number; pct: string; stampAt?: number; approxAt?: number; size?: number }> = ({ x, y, w = 640, start, pct, stampAt, approxAt, size = 150 }) => {
  const f = useCurrentFrame();
  const approx = approxAt !== undefined ? ease(f, approxAt, 12) : 0;
  const st = stampAt !== undefined ? pop(f, stampAt, 30) : 0;
  return (
    <Card x={x} y={y} w={w} start={start} style={{ textAlign: 'center', padding: '16px 20px 22px' }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>Walk to school</div>
      <div style={{ fontSize: size, fontWeight: 900, lineHeight: 1.05, color: C.ink }}>
        <span style={{ color: VIO, opacity: approx, fontSize: size * 0.8, marginRight: 8 }}>≈</span>
        {pct}
      </div>
      {stampAt !== undefined && st > 0 && (
        <div style={{ position: 'absolute', right: -300, top: 24, transform: `rotate(${10 - st * 4}deg) scale(${st})`, border: `7px solid ${VIO}`, color: VIO, background: C.card, borderRadius: 18, padding: '4px 22px', fontSize: 58, fontWeight: 900 }}>rounded!</div>
      )}
    </Card>
  );
};

// ---------- number lines ----------
export type Dot = { v: number; c: string; at: number; label?: string; dx?: number; dy?: number; lift?: number };
export type Band = { lo: number; hi: number; grow: number; solid?: number; hollow?: number; labels?: number; labelsEnd?: number };

const DOT_R = 15;

/** Horizontal percent line (lo..hi) at height y, x0..x1. */
export const HLine: React.FC<{ y: number; lo?: number; hi?: number; x0?: number; x1?: number; start: number; band?: Band; hl?: { v: number; at: number; label?: string }[]; dots?: Dot[]; off?: { at: number; label: string }; labelSize?: number }> = ({
  y, lo = 38, hi = 46, x0 = 210, x1 = 1710, start, band, hl = [], dots = [], off, labelSize = 48,
}) => {
  const f = useCurrentFrame();
  const X = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 24);
  const ticks = range(hi - lo + 1).map((i) => lo + i);
  const bp = band ? ease(f, band.grow, 22) : 0;
  const bc = band ? (band.lo + band.hi) / 2 : 0;
  const bh = band ? ((band.hi - band.lo) / 2) * bp : 0;
  return (
    <>
      <Stage>
        {band && bp > 0 && <rect x={X(bc - bh)} y={y - 62} width={X(bc + bh) - X(bc - bh)} height={90} rx={10} fill={C.violetSoft} stroke={VIO} strokeWidth={3} strokeDasharray={bp < 1 ? '8 6' : undefined} />}
        <line x1={x0} y1={y} x2={X(lo) + (x1 - x0) * p} y2={y} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {ticks.map((t) => (
          <line key={t} x1={X(t)} y1={y - 16} x2={X(t)} y2={y + 16} stroke={C.ink} strokeWidth={4} opacity={p} />
        ))}
        {hl.map((h) => (
          <circle key={h.v} cx={X(h.v)} cy={y} r={22 * ease(f, h.at, 14)} fill="none" stroke={VIO} strokeWidth={5} />
        ))}
        {off && (
          <g opacity={ease(f, off.at, 12)}>
            <path d={`M${x1 + 10} ${y} H${x1 + 100} M${x1 + 70} ${y - 22} L${x1 + 100} ${y} L${x1 + 70} ${y + 22}`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {band && band.solid !== undefined && <circle cx={X(band.lo)} cy={y} r={DOT_R * pop(f, band.solid, 30)} fill={VIO} />}
        {band && band.hollow !== undefined && <circle cx={X(band.hi)} cy={y} r={DOT_R * pop(f, band.hollow, 30)} fill={C.card} stroke={VIO} strokeWidth={6} />}
        {dots.map((d, i) => (
          <circle key={i} cx={X(d.v)} cy={y - (d.lift ?? 0)} r={DOT_R * pop(f, d.at, 30)} fill={d.c} stroke="#fff" strokeWidth={3} />
        ))}
      </Stage>
      {ticks.map((t) => {
        const on = hl.find((h) => h.v === t);
        return (
          <div key={t} style={{ position: 'absolute', left: X(t), top: y + 36, transform: 'translateX(-50%)', opacity: p, whiteSpace: 'nowrap', fontWeight: on ? 900 : 400 }}>
            <Tex tex={`${t}\\%`} size={labelSize} color={on ? VIO : C.ink} />
          </div>
        );
      })}
      {hl.filter((h) => h.label).map((h) => (
        <TexAt key={h.v} x={X(h.v)} y={y - 150} tex={h.label!} start={h.at + 4} center size={52} color={C.muted} />
      ))}
      {band?.labels !== undefined && (
        <>
          <TexAt x={X(band.lo)} y={y - 135} tex={`${band.lo}\\%`} start={band.labels} end={band.labelsEnd} center size={48} color={VIO} />
          <TexAt x={X(band.hi)} y={y - 135} tex={`${band.hi}\\%`} start={band.labels} end={band.labelsEnd} center size={48} color={VIO} />
        </>
      )}
      {off && (
        <div style={{ position: 'absolute', left: x1 + 55, top: y - 98, transform: 'translateX(-50%)', opacity: ease(f, off.at, 12), whiteSpace: 'nowrap' }}>
          <Tex tex={off.label} size={48} color={RED} />
        </div>
      )}
      {dots.filter((d) => d.label).map((d, i) => (
        <TexAt key={i} x={X(d.v) + (d.dx ?? 0)} y={y - (d.lift ?? 0) - 78 + (d.dy ?? 0)} tex={d.label!} start={d.at + 4} center size={48} color={d.c} />
      ))}
    </>
  );
};

/** Vertical percent line (lo..hi, labelled every `step`), bottom = lo. */
export const VLine: React.FC<{ x: number; yTop: number; yBot: number; lo: number; hi: number; step?: number; start: number; band?: Band; hl?: { v: number; at: number; label?: string }[]; dots?: Dot[]; off?: { at: number; label: string }; bandLabelsLeft?: boolean }> = ({
  x, yTop, yBot, lo, hi, step = 1, start, band, hl = [], dots = [], off,
}) => {
  const f = useCurrentFrame();
  const Y = (v: number) => yBot - ((v - lo) / (hi - lo)) * (yBot - yTop);
  const p = ease(f, start, 24);
  const ticks = range(Math.floor((hi - lo) / step) + 1).map((i) => lo + i * step);
  const bp = band ? ease(f, band.grow, 22) : 0;
  const bc = band ? (band.lo + band.hi) / 2 : 0;
  const bh = band ? ((band.hi - band.lo) / 2) * bp : 0;
  return (
    <>
      <Stage>
        {band && bp > 0 && <rect x={x - 30} y={Y(bc + bh)} width={60} height={Y(bc - bh) - Y(bc + bh)} rx={10} fill={C.violetSoft} stroke={VIO} strokeWidth={3} strokeDasharray={bp < 1 ? '8 6' : undefined} />}
        <line x1={x} y1={yBot} x2={x} y2={yBot - (yBot - yTop) * p} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {ticks.map((t) => (
          <line key={t} x1={x - 16} y1={Y(t)} x2={x + 16} y2={Y(t)} stroke={C.ink} strokeWidth={4} opacity={p} />
        ))}
        {hl.map((h) => (
          <circle key={h.v} cx={x} cy={Y(h.v)} r={22 * ease(f, h.at, 14)} fill="none" stroke={VIO} strokeWidth={5} />
        ))}
        {off && (
          <g opacity={ease(f, off.at, 12)}>
            <path d={`M${x} ${yTop - 8} V${yTop - 62} M${x - 22} ${yTop - 34} L${x} ${yTop - 62} L${x + 22} ${yTop - 34}`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {band && band.solid !== undefined && <circle cx={x} cy={Y(band.lo)} r={DOT_R * pop(f, band.solid, 30)} fill={VIO} />}
        {band && band.hollow !== undefined && <circle cx={x} cy={Y(band.hi)} r={DOT_R * pop(f, band.hollow, 30)} fill={C.card} stroke={VIO} strokeWidth={6} />}
        {dots.map((d, i) => (
          <circle key={i} cx={x} cy={Y(d.v)} r={DOT_R * pop(f, d.at, 30)} fill={d.c} stroke="#fff" strokeWidth={3} />
        ))}
      </Stage>
      {ticks.map((t) => {
        const on = hl.find((h) => h.v === t);
        return (
          <div key={t} style={{ position: 'absolute', left: x - 34, top: Y(t), transform: 'translate(-100%, -50%)', opacity: p, whiteSpace: 'nowrap', fontWeight: on ? 900 : 400 }}>
            <Tex tex={`${t}\\%`} size={48} color={on ? VIO : C.ink} />
          </div>
        );
      })}
      {hl.filter((h) => h.label).map((h) => (
        <div key={h.v} style={{ position: 'absolute', left: x + 70, top: Y(h.v), transform: 'translateY(-50%)', opacity: ease(f, h.at + 4, 12), whiteSpace: 'nowrap' }}>
          <Tex tex={h.label!} size={48} color={VIO} />
        </div>
      ))}
      {band?.labels !== undefined && (
        <>
          <div style={{ position: 'absolute', left: x + 70, top: Y(band.lo), transform: 'translateY(-30%)', opacity: ease(f, band.labels, 12) * (band.labelsEnd === undefined ? 1 : 1 - ease(f, band.labelsEnd, 10)), whiteSpace: 'nowrap' }}>
            <Tex tex={`${band.lo}\\%`} size={48} color={VIO} />
          </div>
          <div style={{ position: 'absolute', left: x + 70, top: Y(band.hi), transform: 'translateY(-70%)', opacity: ease(f, band.labels, 12) * (band.labelsEnd === undefined ? 1 : 1 - ease(f, band.labelsEnd, 10)), whiteSpace: 'nowrap' }}>
            <Tex tex={`${band.hi}\\%`} size={48} color={VIO} />
          </div>
        </>
      )}
      {off && (
        <div style={{ position: 'absolute', left: x + 34, top: yTop - 90, opacity: ease(f, off.at, 12), whiteSpace: 'nowrap' }}>
          <Tex tex={off.label} size={48} color={RED} />
        </div>
      )}
      {dots.filter((d) => d.label).map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: x + 34 + (d.dx ?? 0), top: Y(d.v) + (d.dy ?? 0), transform: 'translateY(-50%)', opacity: ease(f, d.at + 4, 12), whiteSpace: 'nowrap', fontSize: 46, fontWeight: 800, color: d.c }}>
          {d.label}
        </div>
      ))}
    </>
  );
};

// ---------- table ----------
export type TRow = { cells: string[]; at: number[]; res: number; ok: boolean | null; flash?: [number, number]; dim?: boolean };
export const Table: React.FC<{ x: number; y: number; heads: string[]; widths: number[]; rowH?: number; start: number; rows: TRow[]; colors?: (string | undefined)[] }> = ({ x, y, heads, widths, rowH = 62, start, rows, colors = [] }) => {
  const f = useCurrentFrame();
  const xs = widths.reduce<number[]>((a, w, i) => [...a, (a[i] ?? 0) + w], [0]);
  const total = xs[widths.length];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: total + 70, display: 'flex', opacity: ease(f, start, 14), borderBottom: `4px solid ${C.line}`, height: 52 }}>
        {heads.map((h, i) => (
          <div key={i} style={{ width: widths[i], fontSize: 34, fontWeight: 800, color: C.muted, textAlign: 'center' }}>{h}</div>
        ))}
      </div>
      {rows.map((r, ri) => {
        const flash = r.flash ? ease(f, r.flash[0], 8) * (1 - ease(f, r.flash[1], 14)) : 0;
        const rowOn = ease(f, Math.min(...r.at), 10);
        return (
          <div key={ri} style={{ position: 'absolute', left: x - 14, top: y + 62 + ri * rowH, width: total + 90, height: rowH - 4, borderRadius: 14, background: flash > 0 ? `rgba(239,67,67,${0.16 * flash})` : r.ok === true && f >= r.res ? 'rgba(33,196,93,0.14)' : 'transparent', opacity: rowOn * (r.dim ? 0.55 : 1) }}>
            {r.cells.map((c, ci) => {
              const o = ease(f, r.at[ci], 10);
              const last = ci === r.cells.length - 1;
              return (
                <div key={ci} style={{ position: 'absolute', left: xs[ci] + 14, top: 0, width: widths[ci], height: rowH - 4, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, whiteSpace: 'nowrap', color: ci === 0 ? colors[0] ?? C.ink : last && r.ok !== null ? (r.ok ? OK : RED) : C.ink }}>
                  <Tex tex={c} size={48} color={ci === 0 ? colors[0] ?? C.ink : last && r.ok !== null ? (r.ok ? OK : RED) : C.ink} />
                </div>
              );
            })}
            {r.ok !== null && (
              <div style={{ position: 'absolute', left: xs[widths.length] + 28, top: 4, opacity: ease(f, r.res, 10) }}>
                <MarkIcon ok={r.ok} size={rowH - 14} />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- group card (mix scene) ----------
export const GroupCard: React.FC<{ x: number; y: number; w?: number; start: number; n: number; k: number; title?: string; tex?: string; tag?: { t: string; c: string; at: number }; texAt?: number; color?: string; o?: number }> = ({
  x, y, w = 520, start, n, k, title, tex, texAt, tag, color, o = 1,
}) => {
  const f = useCurrentFrame();
  const cols = n > 12 ? 6 : 5;
  const sp = cols > 5 ? 76 : 92;
  const sc = 0.7;
  return (
    <Card x={x} y={y} w={w} start={start} color={color} o={o} style={{ height: 470, textAlign: 'center', padding: '10px 14px' }}>
      <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, height: 46 }}>{title}</div>
      <svg width={w - 28} height={190} style={{ display: 'block', margin: '0 auto' }}>
        {range(n).map((i) => (
          <Person key={i} x={(w - 28) / 2 + ((i % cols) - (Math.min(n, cols) - 1) / 2) * sp} y={34 + Math.floor(i / cols) * 62} s={sc * pop(f, start + 6 + i * 2, 30)} color={i < k ? GRN : GREY} />
        ))}
      </svg>
      <div style={{ height: 138, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: texAt === undefined ? 1 : ease(f, texAt, 12) }}>{tex && <Tex tex={tex} size={48} />}</div>
      {tag && <div style={{ display: 'inline-block', background: tag.c, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 36, fontWeight: 800, opacity: ease(f, tag.at, 12) }}>{tag.t}</div>}
    </Card>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; start: number; lit?: number; litAt?: number; size?: number }> = ({ x, y, start, lit, litAt = 0, size = 44 }) => {
  const f = useCurrentFrame();
  const vals = [12, 17, 22, 29, 100];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 10) }}>
      {vals.map((v, i) => {
        const on = lit === i && f >= litAt;
        return (
          <div key={i} style={{ background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: on ? 'scale(1.08)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
