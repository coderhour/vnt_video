import { useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Pg, view, type Map } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const ta = cl('#7b61ff', 'a');
export const tb = cl('#f59f0a', 'b');
export const tc = cl('#3c83f6', 'c');
export const tD = cl('#0cc281', 'D');
export const VIO = C.violet;
export const AMB = C.amber;
export const BLU = C.blue;
export const GRN = C.primary;
export const RAD = `${tb}^2 - 4${ta}${tc}`;
const BOX = '#d8f5eb';

/** The formula card. mode: 'plain' | 'box' (radicand on a green box) | 'D' (box + underbrace D). `k` = how many terms are built (0..6), for the says scene. */
export const formTex = (mode: 'plain' | 'box' | 'D' = 'plain') => {
  const rad = mode === 'plain' ? RAD : `\\colorbox{${BOX}}{$${RAD}$}`;
  const r = mode === 'D' ? `\\underbrace{${rad}}_{${tD}}` : rad;
  return `x = \\dfrac{-${tb} \\pm \\sqrt{${r}}}{2${ta}}`;
};

/** HTML label centred on pixel p (maths drawn with KaTeX). */
export const TL: React.FC<{ p: [number, number]; tex: string; size?: number; color?: string; o?: number; rot?: number; scale?: number }> = ({ p, tex, size = 52, color = C.ink, o = 1, rot = 0, scale = 1 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${scale})`, opacity: o, whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** Plain white card with a formula in it. */
export const Card: React.FC<{ x: number; y: number; tex: string; size?: number; o?: number; w?: number; pad?: number; glow?: number; scale?: number; origin?: string; cx?: number }> = ({ x, y, tex, size = 96, o = 1, w, pad = 36, glow = 0, scale = 1, origin = '0 0', cx }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: cx ?? x, top: y, width: w, opacity: o, background: C.card, borderRadius: 36, padding: `${pad * 0.6}px ${pad}px`, boxShadow: glow > 0 ? `0 0 0 ${6 * glow}px rgba(12,194,129,${0.55 * glow}), 0 8px 30px rgba(30,40,80,0.08)` : '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center', transform: `${cx !== undefined ? 'translateX(-50%) ' : ''}scale(${scale})`, transformOrigin: origin }}>
      <Tex tex={tex} size={size} />
    </div>
  );

/** Small coloured role tag above a number (a / b / c). */
export const Role: React.FC<{ p: [number, number]; text: string; color: string; o?: number; size?: number }> = ({ p, text, color, o = 1, size = 34 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '2px 18px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
  );

/** Rows that stack in a column: the newest sits in the last of 4 slots, older ones slide up and fade. */
export type RowDef = { tex: string; start: number; size?: number; color?: string; x?: number };
export const RowStack: React.FC<{ x: number; y: number; gap: number; rows: RowDef[]; slots?: number; size?: number }> = ({ x, y, gap, rows, slots = 4, size = 52 }) => {
  const f = useCurrentFrame();
  const S = rows.reduce((a, r) => a + ease(f, r.start, 14), 0);
  const shift = Math.max(0, S - slots);
  return (
    <>
      {rows.map((r, i) => {
        const e = ease(f, r.start, 14);
        const s = i - shift;
        const out = Math.max(0, Math.min(1, s + 1));
        const o = e * out;
        if (o <= 0.01) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: r.x ?? x, top: y + gap * s + (1 - e) * 24, opacity: o, whiteSpace: 'nowrap' }}>
            <Tex tex={r.tex} size={r.size ?? size} color={r.color ?? C.ink} />
          </div>
        );
      })}
    </>
  );
};

export const Brk: React.FC<{ a: [number, number]; b: [number, number]; dir: 'up' | 'left'; color?: string; o?: number; w?: number; mid?: [number, number] }> = ({ a, b, dir, color = C.ink, o = 1, w = 5, mid }) => {
  if (o <= 0.01) return null;
  const t = 12;
  const d = dir === 'up' ? `M ${a[0]} ${a[1] + t} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0]} ${b[1] + t}` : `M ${a[0] + t} ${a[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0] + t} ${b[1]}`;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      {mid && (dir === 'up' ? <line x1={mid[0]} y1={mid[1]} x2={mid[0]} y2={mid[1] + t} /> : <line x1={mid[0]} y1={mid[1]} x2={mid[0] + t} y2={mid[1]} />)}
    </g>
  );
};

// ---------------------------------------------------------------------------------
// Figure T: the tiles
// ---------------------------------------------------------------------------------
export const U_T = 62;
export const TM = view(215, 735, U_T);
export const TILE = '#eef0f6';
export const STRIP = 'rgba(245,159,10,0.18)';
export const rect = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export type TP = {
  m?: Map;
  abc?: boolean;
  s?: number; // S tile appears 0..1
  r?: number; // strip appears 0..1
  cut?: number; // cut line / halves 0..1
  leg?: number; // R2 legs 0..5
  corner?: number; // dashed corner appears
  cornerLbl?: 0 | 1 | 2; // 1 = "?", 2 = the area
  fill?: number; // corner filled
  sq?: number; // whole-square outline + total labels
  dim?: number; // overall opacity
  lbl?: number; // labels opacity
  topX?: number; // opacity of the x label on the top slot piece
  rightX?: boolean; // the x label on the strip's right edge (the short has no room)
  left?: boolean; // left total bracket + label (the short has no room)
  rl?: number; // strip labels opacity (proof2 hides them before they are spoken)
};

export const R2pose = (leg: number) => {
  const c = (v: number) => Math.max(0, Math.min(1, v));
  const s1 = c(leg), s2 = c(leg - 1), s3 = c(leg - 2), s4 = c(leg - 3), s5 = c(leg - 4);
  return { cx: 9.5 + 1.5 * s1 - 8.5 * s4, cy: 2.5 + 4.5 * s3 - 0.5 * s5, rot: 90 * s2 };
};

export const TileFig: React.FC<TP> = ({ m = TM, abc = false, s = 1, r = 1, cut = 0, leg = 0, corner = 0, cornerLbl = 0, fill = 0, sq = 0, dim = 1, lbl = 1, topX = 1, rl = 1, left = true, rightX = true }) => {
  const u = m([1, 0])[0] - m([0, 0])[0];
  const P = (x: number, y: number) => m([x, y]);
  const pose = R2pose(leg);
  const [pcx, pcy] = P(pose.cx, pose.cy);
  const moved = leg > 0;
  const landed = leg >= 2; // rotated labels
  const sw = (a: number, b: number) => Math.max(0, Math.min(1, (leg - a) / b));
  const rotatedLbl = sw(1.55, 0.45); // after the rotation is mostly done
  const unrotLbl = 1 - sw(0.95, 0.15);
  const L = lbl * dim;
  const b6 = abc ? '\\dfrac{b}{a}' : '6';
  const h3 = abc ? '\\dfrac{b}{2a}' : '3';
  const sz = abc ? 44 : 52;
  const k3 = abc ? '\\left(\\dfrac{b}{2a}\\right)^2' : '3 \\times 3 = 9';
  return (
    <>
      <Stage>
        <g opacity={dim}>
          {/* S */}
          <Pg p={rect(0, 0, 5, 5)} m={m} fill={TILE} stroke={C.ink} w={4} o={s} />
          {/* strip R: two halves */}
          <Pg p={rect(5, 0, 8, 5)} m={m} fill={STRIP} stroke="none" o={r} />
          <Pg p={rect(5, 0, 8, 5)} m={m} fill="none" stroke={C.amber} w={4} o={r * cut} />
          {!moved && <Pg p={rect(8, 0, 11, 5)} m={m} fill={STRIP} stroke="none" o={r} />}
          {!moved && <Pg p={rect(8, 0, 11, 5)} m={m} fill="none" stroke={C.amber} w={4} o={r * cut} />}
          {!moved && <Pg p={rect(5, 0, 11, 5)} m={m} fill="none" stroke={C.amber} w={4} o={r * (1 - cut)} />}
          {!moved && cut > 0 && cut < 1 && <line x1={P(8, 0)[0]} y1={P(8, 0)[1]} x2={P(8, 5)[0]} y2={P(8, 5)[1]} stroke={C.red} strokeWidth={4} strokeDasharray="10 8" opacity={cut} />}
          {moved && (
            <g transform={`translate(${pcx} ${pcy}) rotate(${pose.rot})`}>
              <rect x={-1.5 * u} y={-2.5 * u} width={3 * u} height={5 * u} fill={STRIP} stroke={C.amber} strokeWidth={4} strokeLinejoin="round" />
            </g>
          )}
          {/* corner */}
          {corner > 0 && (
            <>
              <Pg p={rect(5, 5, 8, 8)} m={m} fill={C.primarySoft} fo={fill > 0 ? 1 : 0} stroke="none" o={fill} />
              <Pg p={rect(5, 5, 8, 8)} m={m} fill="none" stroke={C.primary} w={5} o={corner} dash="14 10" />
            </>
          )}
          {/* whole square */}
          {sq > 0 && <Pg p={rect(0, 0, 8, 8)} m={m} fill="none" stroke={C.primary} w={9} o={sq} />}
          {sq > 0 && <Brk a={P(0, 9.15)} b={P(8, 9.15)} dir="up" color={C.primary} o={sq * lbl} mid={P(5, 9.15)} />}
          {sq > 0 && left && <Brk a={[P(-1.25, 0)[0], P(0, 0)[1]]} b={[P(-1.25, 8)[0], P(0, 8)[1]]} dir="left" color={C.primary} o={sq * lbl} w={5} />}
        </g>
      </Stage>
      {/* labels (HTML over the stage) */}
      <TL p={P(2.5, 2.5)} tex="x^2" size={64} o={L * s} />
      <TL p={P(2.5, -0.55)} tex="x" size={52} o={L * s} />
      <TL p={P(-0.5, 2.5)} tex="x" size={52} o={L * s * (1 - sq)} />
      {/* strip, whole */}
      <TL p={P(8, 2.5)} tex={abc ? '\\dfrac{b}{a}x' : '6x'} size={abc ? 52 : 60} o={L * rl * r * (1 - cut)} />
      <TL p={P(8, -0.55)} tex={b6} size={abc ? 48 : 52} o={L * rl * r * (1 - cut)} />
      <TL p={P(11.5, 2.5)} tex="x" size={52} o={L * rl * r * (1 - cut) * (rightX ? 1 : 0)} />
      {/* halves */}
      <TL p={P(6.5, 2.5)} tex={abc ? '\\dfrac{b}{2a}x' : '3x'} size={abc ? 40 : 56} o={L * rl * r * cut} />
      <TL p={P(6.5, -0.55)} tex={h3} size={sz} o={L * rl * r * cut} />
      {!moved && <TL p={P(9.5, 2.5)} tex={abc ? '\\dfrac{b}{2a}x' : '3x'} size={abc ? 40 : 56} o={L * rl * r * cut} />}
      {!moved && <TL p={P(9.5, -0.55)} tex={h3} size={sz} o={L * rl * r * cut} />}
      {!moved && <TL p={P(11.5, 2.5)} tex="x" size={52} o={L * rl * r * cut * (rightX ? 1 : 0)} />}
      {/* R2 riding labels */}
      {moved && <TL p={[pcx, pcy + (pose.rot > 0 ? 0 : 0)]} tex={abc ? '\\dfrac{b}{2a}x' : '3x'} size={abc ? 40 : 56} o={L * (unrotLbl + rotatedLbl)} />}
      {moved && <TL p={[pcx, pcy + 2.5 * u + 34]} tex={h3} size={sz} o={L * unrotLbl} />}
      {moved && <TL p={[pcx - 2.5 * u - (abc ? 62 : 34), pcy]} tex={h3} size={sz} o={L * rotatedLbl * (1 - sq)} />}
      {moved && <TL p={[pcx, pcy - 1.5 * u - 36]} tex="x" size={52} o={L * rotatedLbl * topX} />}
      {/* corner label */}
      {corner > 0 && cornerLbl === 1 && <TL p={P(6.5, 6.5)} tex="?" size={110} color={C.primary} o={L * corner} />}
      {corner > 0 && cornerLbl === 2 && !abc && <TL p={P(6.5, 6.5)} tex="9" size={96} color={C.primary} o={L} />}
      {corner > 0 && cornerLbl === 2 && !abc && <TL p={P(6.5, 8.5)} tex="3" size={52} color={C.primary} o={L * (1 - sq)} />}
      {corner > 0 && cornerLbl === 2 && !abc && <TL p={P(8.5, 6.5)} tex="3" size={52} color={C.primary} o={L} />}
      {corner > 0 && cornerLbl === 2 && abc && <TL p={P(6.5, 6.5)} tex={k3} size={40} color={C.primary} o={L} />}
      {corner > 0 && cornerLbl === 2 && abc && <TL p={P(10, 6.5)} tex="=\dfrac{b^2}{4a^2}" size={52} color={C.primary} o={L} />}
      {/* whole square labels */}
      <TL p={[P(-1.25, 4)[0] - 44, P(0, 4)[1]]} tex={abc ? 'x + \\dfrac{b}{2a}' : 'x + 3'} size={abc ? 46 : 54} rot={-90} color={C.primary} o={L * sq * (left ? 1 : 0)} />
      <TL p={P(5.2, abc ? 10.45 : 9.95)} tex={abc ? 'x + \\dfrac{b}{2a}' : 'x + 3'} size={abc ? 46 : 54} color={C.primary} o={L * sq} />
    </>
  );
};

void [clamp, fadeUp, ...[]];

/** An equation in separately placed tokens, with an optional coloured role tag above each. */
export type TT = { tex: string; tag?: { text: string; color: string; start: number }; show?: number };
export const TagEq: React.FC<{ x: number; y: number; toks: TT[]; size?: number; tagSize?: number; center?: boolean }> = ({ x, y, toks, size = 96, tagSize = 38, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, width: center ? 1920 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {toks.map((t, i) => {
          const sh = t.show ?? 1;
          return (
            <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '0 6px', opacity: sh, transform: `translateY(${(1 - sh) * 18}px)` }}>
              <Tex tex={t.tex} size={size} />
              {t.tag && (
                <span style={{ position: 'absolute', left: '50%', top: -tagSize * 1.5, transform: `translateX(-50%) scale(${pop(f, t.tag.start)})`, background: t.tag.color, color: '#fff', borderRadius: 999, padding: '0 16px', fontSize: tagSize, fontWeight: 900, lineHeight: 1.4 }}>{t.tag.text}</span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Token row in normal flow (centre it with a flex wrapper). */
export const FlowRow: React.FC<{ toks: { tex: string; show?: number; strike?: number }[]; size?: number }> = ({ toks, size = 88 }) => (
  <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
    {toks.map((t, i) => {
      const sh = t.show ?? 1;
      const st = t.strike ?? 0;
      return (
        <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '2px 10px', opacity: sh * (1 - 0.55 * st), transform: `translateY(${(1 - sh) * 20}px)` }}>
          <Tex tex={t.tex} size={size} />
          {st > 0 && <span style={{ position: 'absolute', left: 4, top: '50%', height: 8, width: `calc(${st * 100}% - 8px)`, background: C.red, borderRadius: 4 }} />}
        </span>
      );
    })}
  </div>
);
