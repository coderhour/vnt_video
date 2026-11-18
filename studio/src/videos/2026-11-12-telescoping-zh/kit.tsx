import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, VIO } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const GOLD = 'rgba(250,204,21,0.85)';
export const PALE = '#eef0f6';

// ---------- centred row of separately timed tokens ----------
export type CTok = { tex: string; at?: number; color?: string; strike?: number; hl?: number; pop?: boolean };
export const CRow: React.FC<{ y: number; toks: CTok[]; size?: number; out?: number; cx?: number; w?: number; gap?: number }> = ({ y, toks, size = 64, out, cx = 960, w = 1920, gap = 4 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, width: w, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = t.at === undefined ? 1 : ease(f, t.at, 10);
        const st = t.strike ?? 0;
        const hl = t.hl ?? 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '2px 8px', borderRadius: 14, background: hl > 0 ? `rgba(12,194,129,${0.25 * hl})` : undefined, opacity: sh * (1 - 0.6 * st), transform: `translateY(${(1 - sh) * 18}px)${t.pop ? ` scale(${0.85 + 0.15 * sh})` : ''}` }}>
            <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
            {st > 0 && <span style={{ position: 'absolute', left: 6, top: '50%', height: 7, width: `calc(${st * 100}% - 12px)`, background: C.red, borderRadius: 4 }} />}
          </span>
        );
      })}
    </div>
  );
};

// ---------- horizontal brace (SVG) ----------
export const Brace: React.FC<{ x0: number; x1: number; y: number; dir: 1 | -1; color: string; o?: number; p?: number }> = ({ x0, x1, y, dir, color, o = 1, p = 1 }) => {
  if (o <= 0) return null;
  const xm = (x0 + x1) / 2;
  const xe = x0 + (x1 - x0) * p;
  const r = 16;
  // dir = -1: brace above the thing (tips point down), dir = 1: below (tips point up)
  const t = -dir; // tip direction: tips point toward the thing
  const d = `M ${x0} ${y + t * 14} Q ${x0} ${y} ${x0 + r} ${y} L ${xm - r} ${y} Q ${xm} ${y} ${xm} ${y - t * 14} Q ${xm} ${y} ${xm + r} ${y} L ${x1 - r} ${y} Q ${x1} ${y} ${x1} ${y + t * 14}`;
  void xe;
  return <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

// ---------- domino chain ----------
export type Half = { tex: string; show?: number; cancel?: number; ring?: number; dim?: number; scale?: number; color?: string; cancelFade?: number };
export type TileS = { plus: Half; minus: Half; shell?: number; tilt?: number; tag?: string };
export type Geo = { cx: number; y: number; tw: number; th: number; gaps: number[] };

const hw = (h: Half) => h.scale ?? 1;
/** Left x and width of every tile. */
export const chainPos = (g: Geo, tiles: TileS[]): { x: number; w: number }[] => {
  const ws = tiles.map((t) => (g.tw / 2) * (hw(t.plus) + hw(t.minus)));
  const total = ws.reduce((a, b) => a + b, 0) + g.gaps.reduce((a, b) => a + b, 0);
  let x = g.cx - total / 2;
  return ws.map((w, i) => {
    const r = { x, w };
    x += w + (g.gaps[i] ?? 0);
    return r;
  });
};

const HalfBox: React.FC<{ h: Half; role: 'plus' | 'minus'; tw: number; th: number; size: number; shape: boolean }> = ({ h, role, tw, th, size }) => {
  const f = useCurrentFrame();
  const col = role === 'plus' ? VIO : AMB;
  const w = (tw / 2) * hw(h);
  const vis = h.show === undefined ? 1 : ease(f, h.show, 8);
  const c = h.cancel;
  const flash = c !== undefined && f >= c && f < c + 6;
  const fade = c === undefined ? 1 : 1 - (h.cancelFade ?? 0.75) * ease(f, c + 6, 8);
  const strike = c === undefined ? 0 : ease(f, c, 6);
  const ring = h.ring === undefined ? 0 : ease(f, h.ring, 8);
  const dim = h.dim === undefined ? 0 : ease(f, h.dim, 10);
  return (
    <div style={{ position: 'relative', width: w, height: th, flex: 'none', boxSizing: 'border-box', background: flash ? GOLD : role === 'plus' ? 'rgba(123,97,255,0.2)' : 'rgba(245,159,10,0.2)', borderLeft: role === 'minus' && w > 0 ? '3px solid #333' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ opacity: vis * fade * (1 - 0.8 * dim), whiteSpace: 'nowrap', transform: `scale(${0.9 + 0.1 * vis})` }}>
        <Tex tex={h.tex} size={size * 0.85} color={h.color ?? col} />
      </div>
      {strike > 0 && (
        <svg width={w} height={th} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={0} y1={th} x2={w} y2={0} stroke="#333" strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - strike} />
        </svg>
      )}
      {ring > 0 && <div style={{ position: 'absolute', inset: 3, border: `7px solid ${C.primary}`, borderRadius: 14, opacity: ring, boxShadow: `0 0 ${18 * ring}px rgba(12,194,129,0.5)` }} />}
    </div>
  );
};

export const Chain: React.FC<{ g: Geo; tiles: TileS[]; size?: number; o?: number }> = ({ g, tiles, size = 56, o = 1 }) => {
  const f = useCurrentFrame();
  const pos = chainPos(g, tiles);
  return (
    <>
      {tiles.map((t, i) => {
        const shell = t.shell === undefined ? 1 : ease(f, t.shell, 12);
        if (shell <= 0 || o <= 0) return null;
        const w = pos[i].w;
        let rot = 0;
        if (t.tilt !== undefined) {
          const u = (f - t.tilt) / 14;
          if (u > 0 && u < 1) rot = 6 * Math.sin(u * Math.PI);
        }
        return (
          <div key={i} style={{ position: 'absolute', left: pos[i].x, top: g.y, width: w, height: g.th, boxSizing: 'border-box', border: w > 6 ? '3px solid #333' : 'none', borderRadius: 18, overflow: 'hidden', display: 'flex', background: C.card, opacity: shell * o, transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%' }}>
            <HalfBox h={t.plus} role="plus" tw={g.tw} th={g.th} size={size} shape />
            <HalfBox h={t.minus} role="minus" tw={g.tw} th={g.th} size={size} shape />
          </div>
        );
      })}
    </>
  );
};

/** A small grey "0" that pops at frame `t`, centred on (x, y). */
export const Zero: React.FC<{ x: number; y: number; t: number; size?: number; o?: number }> = ({ x, y, t, size = 54, o = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (f < t || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', opacity: o, left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, background: C.card, border: `3px solid ${C.muted}`, color: C.muted, fontSize: size * 0.8, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>
      0
    </div>
  );
};

/** Spyglass icon: three sections, closing as p goes 0 -> 1. */
export const Spyglass: React.FC<{ x: number; y: number; p: number; o?: number }> = ({ x, y, p, o = 1 }) => {
  if (o <= 0) return null;
  const e = 1 - p; // extension
  const secs = [
    { w: 70, h: 50, off: 0 },
    { w: 62, h: 38, off: 0 },
    { w: 54, h: 28, off: 0 },
  ];
  // section i starts at x_i; each later section slides out by e * 55 * i
  let cx = 0;
  return (
    <svg width={190} height={70} viewBox="0 0 190 70" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {secs.map((s, i) => {
        const x0 = cx + (i > 0 ? 0 : 0);
        const el = (
          <rect key={i} x={x0} y={35 - s.h / 2} width={s.w} height={s.h} rx={8} fill={i === 1 ? C.violet : i === 0 ? C.amber : C.primary} stroke="#333" strokeWidth={4} />
        );
        cx += s.w - 22 + 55 * e;
        return el;
      }).reverse()}
    </svg>
  );
};

/** Pill label. */
export const Chip: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode; center?: boolean; textColor?: string }> = ({ x, y, start, out, color, size = 44, children, center, textColor = '#fff' }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 20}px)`, background: color, color: textColor, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      {children}
    </div>
  );
};

/** Plain centred text/tex label (HTML) at (x, y centre). */
export const Lab: React.FC<{ x: number; y: number; start: number; out?: number; tex?: string; size?: number; color?: string; children?: React.ReactNode; weight?: number }> = ({ x, y, start, out, tex, size = 48, color = C.ink, children, weight = 800 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};

/** Framed card around children (formula, tie-back). */
export const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, out, border = C.primary, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = (f < start ? 0 : Math.min(1, p * 2)) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, width: w, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', background: C.card, borderRadius: 32, border: `6px solid ${border}`, padding: '20px 30px', boxShadow: '0 12px 36px rgba(30,40,80,0.10)', opacity: o, transform: `scale(${0.9 + 0.1 * Math.min(1, p)})`, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

// ---------- answer choices (maths chips) ----------
export type Cho = { tex: string; at: number; right?: number; dim?: number; tag?: { tex?: string; text?: string; at: number; color?: string; above?: boolean } };
export const Choices5: React.FC<{ y: number; items: Cho[]; size?: number; out?: number; cx?: number }> = ({ y, items, size = 44, out, cx = 960 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 960, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 56, opacity: fo }}>
      {items.map((c, i) => {
        const p = ease(f, c.at, 10);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        const sc = right > 0 ? 1 + 0.1 * Math.sin(Math.min(1, (f - c.right!) / 16) * Math.PI) : 1;
        return (
          <div key={i} style={{ position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${sc})`, background: bg, color: fg, borderRadius: 18, padding: '8px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 32, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c.tex} size={size} color={fg} />
            {c.tag && (
              <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', width: 'max-content', ...(c.tag.above ? { bottom: '100%', marginBottom: 4 } : { top: '100%', marginTop: 6 }), textAlign: 'center', opacity: ease(f, c.tag.at, 8), color: c.tag.color ?? C.muted, fontSize: 36, fontWeight: 800, whiteSpace: 'pre-line', lineHeight: 1.15 }}>
                {c.tag.tex ? <Tex tex={c.tag.tex} size={36} color={c.tag.color ?? C.muted} /> : c.tag.text}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Vertical brace to the left of a span (tips point right). */
export const VBrace: React.FC<{ x: number; y0: number; y1: number; color: string; o?: number }> = ({ x, y0, y1, color, o = 1 }) => {
  if (o <= 0) return null;
  const ym = (y0 + y1) / 2;
  const r = 16;
  const d = `M ${x + 14} ${y0} Q ${x} ${y0} ${x} ${y0 + r} L ${x} ${ym - r} Q ${x} ${ym} ${x - 14} ${ym} Q ${x} ${ym} ${x} ${ym + r} L ${x} ${y1 - r} Q ${x} ${y1} ${x + 14} ${y1}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** Arc (quadratic) from (x0,y0) to (x1,y1) bulging up by `h`, with an arrowhead at the end. */
export const Arc2: React.FC<{ x0: number; x1: number; y: number; h: number; color: string; o?: number; arrow?: boolean; w?: number }> = ({ x0, x1, y, h, color, o = 1, arrow = true, w = 5 }) => {
  if (o <= 0) return null;
  const xm = (x0 + x1) / 2;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x0} ${y} Q ${xm} ${y - 2 * h} ${x1} ${y}`} />
      {arrow && <path d={`M ${x1 - 14} ${y - 18} L ${x1} ${y} L ${x1 - 22} ${y - 4}`} />}
    </g>
  );
};
