import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import type { ChipState } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const ta = cl('#7b61ff', 'a');
export const tb = cl('#f59f0a', 'b');
export const tc = cl('#3c83f6', 'c');
export const AMB = C.amber;
export const GRN = C.primary;
export const VIO = C.violet;
export const BLU = C.blue;
export const RED = (s: string) => `{\\color{#ef4343}${s}}`;
export const GREEN = (s: string) => `{\\color{#21c45d}${s}}`;
export const AM = (s: string) => cl('#f59f0a', s);
export const GR = (s: string) => cl('#0cc281', s);
export const VI = (s: string) => cl('#7b61ff', s);
export const fr = (n: string, d: string) => `\\dfrac{${n}}{${d}}`;
export const BOX = '#d8f5eb';

/** Formula card lines. */
export const L1 = `x^2 + ${tb}x = \\left(x + \\dfrac{${tb}}{2}\\right)^2 - ${GR('\\left(\\dfrac{b}{2}\\right)^2')}`;
export const L2L = `${ta}x^2 + ${tb}x + ${tc}`;
export const L2R = `${ta}\\left(x + \\dfrac{${tb}}{2${ta}}\\right)^2 + ${tc} - \\dfrac{${tb}^2}{4${ta}}`;
export const L3 = `\\text{vertex at } x = -\\dfrac{${tb}}{2${ta}}`;

/** HTML label centred on pixel p. */
export const TL: React.FC<{ p: [number, number]; tex: string; size?: number; color?: string; o?: number; scale?: number }> = ({ p, tex, size = 52, color = C.ink, o = 1, scale = 1 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${scale})`, opacity: o, whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

export const Card: React.FC<{ x: number; y: number; tex: string; size?: number; o?: number; pad?: number; cx?: number; border?: string; glow?: number }> = ({ x, y, tex, size = 96, o = 1, pad = 36, cx, border, glow = 0 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: cx ?? x, top: y, opacity: o, background: C.card, borderRadius: 36, padding: `${pad * 0.6}px ${pad}px`, border: border ? `6px solid ${border}` : undefined, boxShadow: glow > 0 ? `0 0 ${50 * glow}px rgba(12,194,129,${0.45 * glow})` : '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center', transform: cx !== undefined ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} />
    </div>
  );

/** Small pill. */
export const Pillx: React.FC<{ x: number; y: number; o?: number; color: string; size?: number; fg?: string; scale?: number; border?: boolean; children: React.ReactNode }> = ({ x, y, o = 1, color, size = 42, fg = '#fff', scale = 1, border, children }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${scale})`, transformOrigin: '0 0', background: color, color: fg, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...(border && { border: `4px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }) }}>{children}</div>
  );

/** The tile figure T: pixel coordinates from the brief, drawn in an SVG over the stage. */
const partialRect = (x0: number, y0: number, x1: number, y1: number, p: number) => {
  const pts: [number, number][] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
  let left = p * 4 * (x1 - x0 || 1) * 1; // lengths assume squares
  const side = x1 - x0;
  left = p * 4 * side;
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < 4 && left > 0; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const t = Math.min(1, left / side);
    d += ` L ${ax + (bx - ax) * t} ${ay + (by - ay) * t}`;
    left -= side;
  }
  return d;
};

export const TILE = '#eef0f6';
export const STRIP = 'rgba(245,159,10,0.18)';
const cl01 = (v: number) => Math.max(0, Math.min(1, v));

export type TP = {
  bare?: boolean; // intro: only the x labels
  r?: number; // strip appears
  s?: number;
  lbl?: number; // labels opacity (base labels, S and strip)
  rlbl?: number; // strip labels (10, 10x, right x)
  cutLine?: number; // 0..1 the dashed line draws
  sep?: number; // 0..1 halves part
  m1?: number; // R1 slides right of S
  leg?: number; // 0..4 R2 legs
  r2lbl?: number; // R2 labels after landing
  outline?: number; // big dashed outline
  sqLbl?: number; // x+5 labels
  rightShift?: number; // right label moves up
  corner?: number; // dashed K appears
  qm?: number; // ? pulse opacity
  kfill?: number;
  klbl?: number; // 25 and edge labels
  lift?: number; // K lifts out and dims
  minus25?: number; // "- 25" tag
  abc?: number; // labels swap to b, b/2, (b/2)^2
  whole?: number; // solid green outline on the finished square
  f?: number;
};

/** Label that crossfades between the numeric and the b-version. */
const SW: React.FC<{ p: [number, number]; a: string; b: string; abc: number; size?: number; color?: string; o?: number }> = ({ p, a, b, abc, size = 52, color = C.ink, o = 1 }) => (
  <>
    <TL p={p} tex={a} size={size} color={color} o={o * (1 - abc)} />
    <TL p={p} tex={b} size={size} color={color} o={o * abc} />
  </>
);

const TileT0: React.FC<TP> = ({ bare = false, r = 1, s = 1, lbl = 1, rlbl = 1, cutLine = 0, sep = 0, m1 = 0, leg = 0, r2lbl, outline = 0, sqLbl = 0, rightShift = 0, corner = 0, qm = 0, kfill = 0, klbl = 0, lift = 0, minus25 = 0, abc = 0, whole = 0, f = 0 }) => {
  const sg = (a: number, b = 1) => cl01((leg - a) / b);
  const s1 = sg(0), s2 = sg(1), s3 = sg(2), s4 = sg(3);
  const r2x = 727.5 + 20 * sep + 120 * s1 - 517.5 * s4;
  const r2y = 350 + 212.5 * s3;
  const rot = 90 * s2;
  const r1x0 = 540 - 40 * m1;
  const r2l = r2lbl ?? (leg >= 3.99 ? 1 : 0);
  const moving = leg > 0.02 && r2l < 1;
  const L = lbl;
  const kd = 40 * lift;
  const kO = 1 - 0.4 * lift;
  const halves = sep > 0 || bare;
  const leftX = cl01(1 - sg(0.05, 0.1));
  const xBot1 = 1 - cl01(leg * 5);
  const xBot2 = bare ? 1 : r2l;
  const sw = abc;
  const pulse = 1 + 0.12 * Math.sin(f / 5);
  void moving;
  return (
    <>
      <Stage>
        {/* S */}
        <rect x={200} y={200} width={300} height={300} fill={TILE} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" opacity={s} />
        {/* whole strip before the cut */}
        {!bare && sep === 0 && (
          <>
            <rect x={540} y={200} width={250} height={300} fill={STRIP} stroke={C.amber} strokeWidth={5} strokeLinejoin="round" opacity={r} />
          </>
        )}
        {(bare || sep > 0) && (
          <>
            <rect x={r1x0} y={200} width={125} height={300} fill={STRIP} stroke={C.amber} strokeWidth={5} strokeLinejoin="round" opacity={r} />
            <g transform={`translate(${r2x} ${r2y}) rotate(${rot})`} opacity={r}>
              <rect x={-62.5} y={-150} width={125} height={300} fill={STRIP} stroke={C.amber} strokeWidth={5} strokeLinejoin="round" />
            </g>
          </>
        )}
        {cutLine > 0 && sep === 0 && <line x1={665} y1={200} x2={665} y2={200 + 300 * cutLine} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />}
        {/* corner K */}
        {corner > 0 && (
          <g transform={`translate(${kd} ${kd})`} opacity={corner * kO}>
            <rect x={500} y={500} width={125} height={125} fill={C.primarySoft} opacity={kfill} />
            <rect x={500} y={500} width={125} height={125} fill="none" stroke={C.primary} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" />
          </g>
        )}
        {outline > 0 && <path d={partialRect(200, 200, 625, 625, outline)} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="16 10" strokeLinecap="round" />}
        {whole > 0 && <rect x={200} y={200} width={425} height={425} fill="none" stroke={C.primary} strokeWidth={9} strokeLinejoin="round" opacity={whole} />}
      </Stage>
      {/* S labels */}
      <TL p={[350, 350]} tex="x^2" size={72} o={L * s} />
      <TL p={[160, 350]} tex="x" size={56} o={L * s} />
      <TL p={[350, 545]} tex="x" size={56} o={L * s * (bare ? 0 : xBot1)} />
      <TL p={[350, 660]} tex="x" size={56} o={L * s * xBot2} />
      {/* whole strip labels */}
      {!bare && (
        <>
          <TL p={[665, 545]} tex={AM('10')} size={56} o={L * rlbl * r * (1 - sep)} />
          <TL p={[665, 350]} tex={`${AM('10')}x`} size={64} o={L * rlbl * r * (1 - sep)} />
          <TL p={[825 + 20 * sep, 350]} tex="x" size={56} o={L * rlbl * r * (1 - cl01(leg * 6))} />
        </>
      )}
      {/* R1 labels */}
      {!bare && sep > 0 && (
        <>
          <SW p={[r1x0 + 62.5, 350]} a={`${AM('5')}x`} b={`\\dfrac{${tb}}{2}x`} abc={sw} size={52} o={L * sep} />
          <SW p={[r1x0 + 62.5, 545]} a={AM('5')} b={`\\dfrac{${tb}}{2}`} abc={sw} size={56} o={L * sep * (1 - cl01(m1 * 4))} />
          <SW p={[580, 132]} a={AM('5')} b={`\\dfrac{${tb}}{2}`} abc={sw} size={56} o={L * sep * cl01(m1 * 3 - 1.5)} />
        </>
      )}
      {/* R2 labels: with the piece until it moves, then after landing */}
      {!bare && sep > 0 && leg < 0.02 && (
        <>
          <SW p={[r2x, 350]} a={`${AM('5')}x`} b={`\\dfrac{${tb}}{2}x`} abc={sw} size={52} o={L * sep} />
          <SW p={[r2x, 545]} a={AM('5')} b={`\\dfrac{${tb}}{2}`} abc={sw} size={56} o={L * sep} />
          <TL p={[845, 350]} tex="x" size={56} o={L * sep * (1 - cl01(leg * 6))} />
        </>
      )}
      {(bare || r2l > 0) && (
        <>
          <SW p={[350, 562]} a={`${AM('5')}x`} b={`\\dfrac{${tb}}{2}x`} abc={sw} size={52} o={L * (bare ? 0 : r2l)} />
          <SW p={[158, 562]} a={AM('5')} b={`\\dfrac{${tb}}{2}`} abc={sw} size={52} o={L * (bare ? 0 : r2l)} />
        </>
      )}
      {/* big square labels */}
      <TL p={[412, 150]} tex={`x + ${AM('5')}`} size={56} o={sqLbl * (1 - sw)} />
      <TL p={[440, 132]} tex={`x + \\dfrac{${tb}}{2}`} size={56} o={sqLbl * sw} />
      <TL p={[735, 412 - 82 * rightShift]} tex={`x + ${AM('5')}`} size={56} o={sqLbl * (1 - sw)} />
      <TL p={[745, 412 - 82 * rightShift]} tex={`x + \\dfrac{${tb}}{2}`} size={56} o={sqLbl * sw} />
      {/* corner labels */}
      {corner > 0 && (
        <>
          <TL p={[562 + kd, 562 + kd]} tex="?" size={100 * pulse} color={C.primary} o={corner * qm * (1 - kfill)} />
          <SW p={[562 + kd, 562 + kd]} a={GR('25')} b={GR('\\left(\\dfrac{b}{2}\\right)^2')} abc={sw} size={sw > 0 ? 50 : 60} o={klbl * kO} />
          <SW p={[652 + kd, 562 + kd]} a={AM('5')} b={`\\dfrac{${tb}}{2}`} abc={sw} size={52} o={klbl * (1 - lift)} />
          <SW p={[562 + kd, 652 + kd]} a={AM('5')} b={`\\dfrac{${tb}}{2}`} abc={sw} size={52} o={klbl * (1 - lift)} />
        </>
      )}
      {minus25 > 0 && (
        <div style={{ position: 'absolute', left: 735, top: 618, transform: 'translate(0,-50%)', opacity: minus25, fontSize: 64, fontWeight: 900, color: C.primary, whiteSpace: 'nowrap' }}>
          <Tex tex={`-${GR('25')}`} size={68} />
        </div>
      )}
    </>
  );
};

export const TileT: React.FC<TP> = (p) => <TileT0 {...(p.bare ? { ...p, sep: 1, m1: 1, leg: 4 } : p)} />;

/** Finished tile square, small (for summary/vertex tie-back). Draws in a scaled wrapper. */
export const TileMini: React.FC<{ x: number; y: number; k: number; o?: number }> = ({ x, y, k, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0', opacity: o, pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: -200, top: -200, width: 1920, height: 1080 }}>
      <Stage>
        <rect x={200} y={200} width={300} height={300} fill={TILE} stroke={C.ink} strokeWidth={5} />
        <rect x={500} y={200} width={125} height={300} fill={STRIP} stroke={C.amber} strokeWidth={5} />
        <rect x={200} y={500} width={300} height={125} fill={STRIP} stroke={C.amber} strokeWidth={5} />
        <rect x={500} y={500} width={125} height={125} fill={C.primarySoft} stroke={C.primary} strokeWidth={6} strokeDasharray="14 10" />
        <rect x={200} y={200} width={425} height={425} fill="none" stroke={C.primary} strokeWidth={10} />
      </Stage>
    </div>
  </div>
);

/** Rows that stack in a column: newest in the last slot, older ones slide up and fade. */
export type RowDef = { tex: string; start: number; size?: number; color?: string; x?: number; box?: boolean };
export const RowStack: React.FC<{ x: number; y: number; gap: number; rows: RowDef[]; slots?: number; size?: number }> = ({ x, y, gap, rows, slots = 4, size = 52 }) => {
  const f = useCurrentFrame();
  const S = rows.reduce((a, r) => a + ease(f, r.start, 14), 0);
  const shift = Math.max(0, S - slots);
  return (
    <>
      {rows.map((r, i) => {
        const e = ease(f, r.start, 14);
        const sIdx = i - shift;
        const out = Math.max(0, Math.min(1, sIdx + 1));
        const o = e * out;
        if (o <= 0.01) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: r.x ?? x, top: y + gap * sIdx + (1 - e) * 24, opacity: o, whiteSpace: 'nowrap', ...(r.box && { background: C.primarySoft, borderRadius: 22, padding: '2px 22px', marginLeft: -22 }) }}>
            <Tex tex={r.tex} size={r.size ?? size} color={r.color ?? C.ink} />
          </div>
        );
      })}
    </>
  );
};

/** Choices with optional per-choice state. */
export const chipList = (labels: string[], start: (i: number) => number): ChipState[] => labels.map((label, i) => ({ label, start: start(i) }));

/** Question card: a white card with maths. */
export const QCard: React.FC<{ x: number; y: number; tex: string; size?: number; o?: number }> = ({ x, y, tex, size = 84, o = 1 }) => <Card x={x} y={y} tex={tex} size={size} o={o} pad={44} />;
