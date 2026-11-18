import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-12-stars-and-bars-zh';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video (figure AND KaTeX).
export const AMB = C.amber; // stars = the identical things, n
export const VIO = C.violet; // bars, k - 1
export const BLU = C.blue; // boxes, k
export const GRN = C.primary; // ways / answers
export const SLATE = '#94a3b8';
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tN = (s = 'n') => cl('#f59f0a', s);
export const tK = (s = 'k') => cl('#3c83f6', s);
export const tB = (s = 'k - 1') => cl('#7b61ff', s);
export const tW = (s: string) => cl('#0cc281', s);
export const FORMULA = `\\dbinom{${tN('n')} + ${tB('k - 1')}}{${tB('k - 1')}}`;

/** Text that is invisible until frame t, then fades in over 6 frames (keeps a row's layout fixed). */
const hx = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/** hex colour `hex` at alpha a over the page background, as a plain 6-digit hex (KaTeX here has no 8-digit colours). */
export const fadeHex = (hex: string, a: number) => {
  if (a <= 0.02) return 'transparent';
  const c = hx(hex);
  const bg = hx('#f6f7fb');
  return '#' + c.map((v, i) => Math.round(bg[i] + (v - bg[i]) * Math.min(1, a)).toString(16).padStart(2, '0')).join('');
};
export const seg = (f: number, t: number, hex: string, s0: string) => {
  const s = s0.startsWith('=') ? `\\;\\mathrel{=}\\;${s0.slice(1)}` : s0.startsWith('+') ? `\\mathbin{+}${s0.slice(1)}` : s0;
  return cl(fadeHex(hex, ease(f, t, 6)), s);
};

// ---------- small HTML helpers ----------

export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; out?: number; center?: boolean }> = ({ y, tex, start, x = 560, size = 64, out, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const pos: React.CSSProperties = center ? { left: 0, width: 1920, display: 'flex', justifyContent: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', ...pos, ...s, opacity: o }}>
      <Tex tex={tex} size={size} />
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

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const pos: React.CSSProperties = center ? { left: 0, width: 1920, display: 'flex', justifyContent: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', ...pos, ...s, opacity: op }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

/** A white chip with maths in it (not a solid pill). */
export const TexChip: React.FC<{ x?: number; y: number; start: number; out?: number; tex: string; size?: number; center?: boolean; edge?: string }> = ({ x = 0, y, start, out, tex, size = 64, center, edge }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const pos: React.CSSProperties = center ? { left: 0, width: 1920, display: 'flex', justifyContent: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', ...pos, ...s, opacity: op }}>
      <div style={{ background: C.card, borderRadius: 26, padding: '6px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.10)', border: edge ? `4px solid ${edge}` : undefined }}>
        <Tex tex={tex} size={size} />
      </div>
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** SVG text. */
export const T: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; anchor?: 'middle' | 'start' | 'end'; weight?: number; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, o = 1, anchor = 'middle', weight = 900, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={ZH_FONT} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central">
      {children}
    </text>
  );

// ---------- multiple-choice chips ----------

export type ChipSt = { label: string; start: number; right?: number; dim?: number; tag?: { node: React.ReactNode; start: number } };
export const ChipRow: React.FC<{ x: number; y: number; items: ChipSt[]; pitch?: number; w?: number; out?: number }> = ({ x, y, items, pitch = 215, w = 190, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#8a91a0' : C.ink;
        const s = fadeUp(f, c.start, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: w, opacity: (s.opacity as number) * fo, transform: s.transform }}>
            <div style={{ background: bg, color: fg, borderRadius: 18, padding: '10px 0', fontSize: 48, fontWeight: 800, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ opacity: 0.6, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c.label}
            </div>
            {c.tag && (
              <div style={{ position: 'absolute', left: -60, width: w + 120, top: 94, textAlign: 'center', opacity: ease(f, c.tag.start, 8), lineHeight: 1.1 }}>{c.tag.node}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

/** Red tag under a chip: maths line + words. */
export const ChipTag: React.FC<{ tex: string; words: string; color?: string }> = ({ tex, words, color = C.red }) => (
  <div>
    <Tex tex={tex} size={38} color={color} />
    <div style={{ fontSize: 30, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{words}</div>
  </div>
);

// =====================================================================================
// Figure R: the star-and-bar row
// =====================================================================================

export type Lay = { L: number; p: number; cx: number; cy: number };
export const sx = (lay: Lay, i: number) => lay.cx + (i - (lay.L - 1) / 2) * lay.p;

export type Mv = { t: number; d: number; to: number; arc?: number };
export type Pc = {
  k: 's' | 'b';
  s0: number;
  at?: number; // frame it appears
  drop?: number; // px above it falls from
  mv?: Mv[];
  out?: number; // frame it fades out
  px0?: [number, number]; // start from a pixel position instead of slot s0
  morph?: [number, number]; // circle -> star between these frames
  circ?: string; // circle fill while morphing
  hold?: boolean; // always drawn with the "moving" tint
};

const starPath = (R: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? R : R * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
};

export const Star: React.FC<{ x: number; y: number; R: number; o?: number; hl?: boolean; fill?: string }> = ({ x, y, R, o = 1, hl = false, fill }) =>
  o <= 0 ? null : (
    <polygon points={starPath(R)} transform={`translate(${x} ${y})`} fill={fill ?? (hl ? '#ffc247' : AMB)} stroke={hl ? '#333' : '#c77c00'} strokeWidth={hl ? 4 : 3} strokeLinejoin="round" opacity={o} />
  );

export const Bar: React.FC<{ x: number; y: number; p: number; o?: number; hl?: boolean }> = ({ x, y, p, o = 1, hl = false }) => {
  const w = Math.max(0.16 * p, 18);
  return o <= 0 ? null : <rect x={x - w / 2} y={y - p / 2} width={w} height={p} rx={w / 2} fill={hl ? '#a090ff' : VIO} stroke={hl ? '#333' : '#5a42d6'} strokeWidth={hl ? 4 : 3} opacity={o} />;
};

const PieceView: React.FC<{ pc: Pc; lay: Lay }> = ({ pc, lay }) => {
  const f = useCurrentFrame();
  const at = pc.at ?? -999;
  const base: [number, number] = pc.px0 ?? [sx(lay, pc.s0), lay.cy];
  let from = base;
  let x = base[0];
  let y = base[1];
  let moving = false;
  for (const m of pc.mv ?? []) {
    const to: [number, number] = [sx(lay, m.to), lay.cy];
    if (f >= m.t) {
      const q = ease(f, m.t, m.d);
      x = from[0] + (to[0] - from[0]) * q;
      y = from[1] + (to[1] - from[1]) * q - (m.arc ?? 0) * Math.sin(Math.PI * q);
      if (f < m.t + m.d) moving = true;
    }
    from = to;
  }
  const dropQ = ease(f, at, 16);
  if (pc.drop) {
    y -= pc.drop * (1 - dropQ);
    if (dropQ < 1) moving = true;
  }
  const o = ease(f, at, 5) * (pc.out === undefined ? 1 : 1 - ease(f, pc.out, 8));
  if (o <= 0) return null;
  const hl = moving || !!pc.hold;
  if (pc.k === 'b') return <Bar x={x} y={y} p={lay.p} o={o} hl={hl} />;
  const R = 0.38 * lay.p;
  if (pc.morph) {
    const q = ease(f, pc.morph[0], pc.morph[1] - pc.morph[0]);
    return (
      <>
        <circle cx={x} cy={y} r={R * 0.85} fill={pc.circ ?? AMB} stroke="#c77c00" strokeWidth={3} opacity={o * (1 - q)} />
        <Star x={x} y={y} R={R} o={o * q} hl={hl} />
      </>
    );
  }
  return <Star x={x} y={y} R={R} o={o} hl={hl} />;
};

export const Pieces: React.FC<{ pcs: Pc[]; lay: Lay }> = ({ pcs, lay }) => (
  <>
    {pcs.map((pc, i) => (
      <PieceView key={i} pc={pc} lay={lay} />
    ))}
  </>
);

export type SpotHl = { c: string; a: number };
/** Slate dashed slots (and optional numbers 1..L above them). */
export const Spots: React.FC<{ lay: Lay; o?: number; nums?: number; hl?: (i: number) => SpotHl | undefined; only?: number[]; stroke?: string }> = ({ lay, o = 1, nums = 0, hl, only, stroke = SLATE }) => {
  if (o <= 0) return null;
  const w = 0.8 * lay.p;
  return (
    <g opacity={o}>
      {Array.from({ length: lay.L }, (_, i) => {
        if (only && !only.includes(i)) return null;
        const h = hl?.(i);
        return (
          <g key={i}>
            <rect x={sx(lay, i) - w / 2} y={lay.cy - lay.p / 2} width={w} height={lay.p} rx={14} fill={h ? h.c : 'none'} fillOpacity={h ? 0.28 * h.a : 0} stroke={h && h.a > 0.05 ? h.c : stroke} strokeWidth={h && h.a > 0.05 ? 6 : 4} strokeDasharray="12 9" />
            {nums > 0 && <T x={sx(lay, i)} y={lay.cy - lay.p * 0.78} size={40} color={C.muted} o={nums}>{i + 1}</T>}
          </g>
        );
      })}
    </g>
  );
};

export type PartSpec = { b?: number; n?: number; c?: number; cv?: string; col?: string };
/** Under-braces for the parts of a row string, with box names and counts. */
export const Braces: React.FC<{ row: string; lay: Lay; specs: PartSpec[]; names?: string[]; nameSize?: number; countSize?: number; countColor?: string; nameColor?: string; dy?: number; cdy?: number }> = ({
  row, lay, specs, names = [], nameSize = 52, countSize = 64, countColor = AMB, nameColor = BLU, dy = 90, cdy = 128,
}) => {
  const parts: { i0: number; i1: number; len: number; tick: number }[] = [];
  let start = 0;
  const chars = row.split('');
  const barIdx: number[] = [];
  chars.forEach((ch, i) => {
    if (ch === '|') {
      parts.push({ i0: start, i1: i, len: i - start, tick: 0 });
      barIdx.push(i);
      start = i + 1;
    }
  });
  parts.push({ i0: start, i1: chars.length, len: chars.length - start, tick: 0 });
  const by = lay.cy + dy;
  const p = lay.p;
  return (
    <>
      {parts.map((pt, j) => {
        const sp = specs[j] ?? {};
        let xa: number;
        let xb: number;
        let xm: number;
        if (pt.len > 0) {
          xa = sx(lay, pt.i0) - 0.44 * p;
          xb = sx(lay, pt.i1 - 1) + 0.44 * p;
          xm = (xa + xb) / 2;
        } else {
          const left = barIdx[j - 1];
          const right = barIdx[j];
          xm = left !== undefined && right !== undefined ? (sx(lay, left) + sx(lay, right)) / 2 : left !== undefined ? sx(lay, left) + 0.55 * p : sx(lay, right) - 0.55 * p;
          xa = xm - 6;
          xb = xm + 6;
        }
        const d = pt.len > 0
          ? `M ${xa} ${by - 16} Q ${xa} ${by} ${xa + 18} ${by} L ${xm - 18} ${by} Q ${xm} ${by} ${xm} ${by + 16} Q ${xm} ${by} ${xm + 18} ${by} L ${xb - 18} ${by} Q ${xb} ${by} ${xb} ${by - 16}`
          : `M ${xm} ${by - 18} L ${xm} ${by + 12}`;
        return (
          <g key={j}>
            {(sp.b ?? 0) > 0 && <path d={d} fill="none" stroke={BLU} strokeWidth={7} strokeLinecap="round" opacity={sp.b} />}
            <T x={xm} y={by + 58} size={nameSize} color={nameColor} o={sp.n ?? 0}>{names[j] ?? ''}</T>
            <T x={xm} y={by + cdy} size={countSize} color={sp.col ?? countColor} o={sp.c ?? 0}>{sp.cv ?? String(pt.len)}</T>
          </g>
        );
      })}
    </>
  );
};

/** Bars-and-stars pieces for a row string, appearing at times[i] (or all at `t`). */
export const piecesOf = (row: string, t: number | ((i: number) => number), extra?: (k: 's' | 'b', i: number) => Partial<Pc>): Pc[] =>
  row.split('').map((ch, i) => ({ k: ch === '|' ? 'b' : 's', s0: i, at: typeof t === 'number' ? t : t(i), ...(extra ? extra(ch === '|' ? 'b' : 's', i) : {}) }) as Pc);

export const pp = pop;

/** Frame `sec` seconds into line i of a scene (for cues tied to a spoken word, not a line fraction). */
export const ats = (scene: Scene, i: number, sec: number) => {
  const l = scene.lines[i];
  return l ? l.from + Math.round(sec * 30) : scene.frames;
};

/** For a scene that continues an earlier one's figure after a hard cut: the first `skip` lines count as long finished (all their events are in the past), the scene's own lines follow. */
export const shimScene = (scene: Scene, skip: number): Scene => ({
  ...scene,
  lines: [...Array.from({ length: skip }, () => ({ text: '', caption: '', file: '', from: -100000, frames: 0 })), ...scene.lines],
});
