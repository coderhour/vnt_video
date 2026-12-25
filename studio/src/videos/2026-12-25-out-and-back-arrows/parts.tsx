import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-out-and-back-arrows';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const GRN = '#0cc281';
export const VIO = C.violet;
export const RED = C.red;
export const ARROW = '#4b5563';
export const GREY = '#b7bfd1';

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------------------------------------------------------------- generic text bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, transformOrigin: 'left center' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

/** A white card; children are laid out inside (text) or it is just a backdrop when `h` is given. */
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; size?: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

export const CHOICES = ['1', '\\dfrac54', '\\dfrac32', '\\dfrac74', '2'];
export const Pills: React.FC<{ x: number; y: number; start: (i: number) => number; always?: boolean; hl?: [number, string, number]; w?: number; gap?: number }> = ({ x, y, start, always, hl, w = 300, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((v, i) => {
        const o = always ? 1 : ease(f, start(i), 10);
        if (o <= 0) return null;
        const h = hl && hl[0] === i ? ease(f, hl[2], 12) : 0;
        const col = h > 0 ? hl![1] : VIO;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 170, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, background: h > 0 ? `${col}28` : '#fff', border: `5px solid ${h > 0 ? col : C.line}`, borderRadius: 22, padding: '0 20px', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.08 * Math.sin(h * Math.PI)})` }}>
            <span style={{ width: 56, height: 56, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={52} />
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- the disc figure
export type P = [number, number];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
const unit = (a: P): P => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };

export const POS4: Record<number, P> = { 1: [260, 240], 2: [700, 240], 3: [700, 660], 4: [260, 660] };
export const CEN4: P = [480, 450];
export const POS5: Record<number, P> = Object.fromEntries(range(5).map((k) => [k + 1, [480 + 250 * Math.cos(((-90 + 72 * k) * Math.PI) / 180), 490 + 250 * Math.sin(((-90 + 72 * k) * Math.PI) / 180)] as P]));
export const CEN5: P = [480, 490];

export type Geom = { path: string; at: (t: number) => P; tip: P; dir: P };
export function geom(a: P, b: P, cen: P, r: number, bow = 0, rb = r): Geom {
  if (a[0] === b[0] && a[1] === b[1]) {
    const d = unit(sub(a, cen));
    const pp: P = [-d[1], d[0]];
    const s0 = add(a, mul(unit(add(d, mul(pp, 0.6))), r));
    const s1 = add(a, mul(unit(sub(d, mul(pp, 0.6))), r + 8));
    const c1 = add(add(a, mul(d, r + 130)), mul(pp, 70));
    const c2 = add(add(a, mul(d, r + 130)), mul(pp, -70));
    const at = (t: number): P => {
      const u = 1 - t;
      return [0, 1].map((k) => u * u * u * s0[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * s1[k]) as P;
    };
    return { path: `M${s0[0]} ${s0[1]} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${s1[0]} ${s1[1]}`, at, tip: s1, dir: unit(sub(s1, c2)) };
  }
  const m = mul(add(a, b), 0.5);
  const dd = unit(sub(b, a));
  const c = add(m, mul([-dd[1], dd[0]], bow * 2));
  const p0 = add(a, mul(unit(sub(c, a)), r));
  const p1 = add(b, mul(unit(sub(c, b)), rb + 8));
  const at = (t: number): P => {
    const u = 1 - t;
    return [0, 1].map((k) => u * u * p0[k] + 2 * u * t * c[k] + t * t * p1[k]) as P;
  };
  return { path: `M${p0[0]} ${p0[1]} Q${c[0]} ${c[1]} ${p1[0]} ${p1[1]}`, at, tip: p1, dir: unit(sub(p1, c)) };
}

export type DiscP = { p: P; n: number | string; r?: number; ring?: string; ringT?: number; ring2?: string; ring2T?: number; dimT?: number; dimEnd?: number; appT?: number; glowT?: number; size?: number };
export const Disc: React.FC<DiscP> = ({ p, n, r = 54, ring, ringT, ring2, ring2T, dimT, dimEnd, appT, glowT, size }) => {
  const f = useCurrentFrame();
  const app = appT === undefined ? 1 : ease(f, appT, 10);
  if (app <= 0) return null;
  const col = ring2T !== undefined && f >= ring2T ? ring2! : ringT !== undefined && f >= ringT ? ring! : undefined;
  const dim = 1 - 0.65 * win(f, dimT ?? NEVER, dimEnd);
  const g = glowT === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glowT) / 30)) * Math.PI);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={dim * app}>
      <g transform={`translate(${p[0]} ${p[1]}) scale(${1 + 0.1 * g})`}>
        {col && g > 0 && <circle r={r + 14} fill="none" stroke={col} strokeWidth={8} opacity={0.4 * g} />}
        <circle r={r} fill={col ? `${col}22` : '#fff'} stroke={col ?? GREY} strokeWidth={col ? 10 : 6} />
        <text y={(size ?? r * 1.1) * 0.35} textAnchor="middle" fontSize={size ?? r * 1.1} fontWeight={900} fill={C.ink}>{n}</text>
      </g>
    </svg>
  );
};

export const Discs: React.FC<{ pos: Record<number, P>; r?: number; st?: Record<number, Partial<DiscP>>; all?: Partial<DiscP>; only?: number[] }> = ({ pos, r = 54, st = {}, all = {}, only }) => (
  <>
    {Object.keys(pos).map(Number).filter((n) => !only || only.includes(n)).map((n) => <Disc key={n} p={pos[n]} n={n} r={r} {...all} {...(st[n] ?? {})} />)}
  </>
);

export const Head: React.FC<{ tip: P; dir: P; color: string; s?: number }> = ({ tip, dir, color, s = 1 }) => (
  <polygon points={`0,0 ${-30 * s},${-16 * s} ${-30 * s},${16 * s}`} fill={color} transform={`translate(${tip[0]} ${tip[1]}) rotate(${(Math.atan2(dir[1], dir[0]) * 180) / Math.PI})`} />
);

export const Arr: React.FC<{ a: P; b: P; cen: P; r?: number; rb?: number; bow?: number; start: number; end?: number; color?: string; w?: number; dashed?: boolean; op?: number }> = ({ a, b, cen, r = 54, rb, bow = 0, start, end, color = ARROW, w = 8, dashed, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const p = ease(f, start, 18);
  const g = geom(a, b, cen, r, bow, rb ?? r);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={o}>
      <path d={g.path} pathLength={1} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={dashed ? '0.035 0.03' : 1} strokeDashoffset={dashed ? 0 : 1 - p} />
      {(dashed || p > 0.9) && <Head tip={g.tip} dir={g.dir} color={color} />}
    </svg>
  );
};

/** A token dot hopping along the arrow a -> b (same curve as Arr). */
export const Tok: React.FC<{ a: P; b: P; cen: P; r?: number; bow?: number; start: number; dur?: number; color: string; end?: number; label?: string }> = ({ a, b, cen, r = 54, bow = 0, start, dur = 14, color, end, label }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const t = Math.min(1, Math.max(0, (f - start) / dur));
  const g = geom(a, b, cen, r, bow);
  const q = g.at(t);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={o}>
      <circle cx={q[0]} cy={q[1]} r={17} fill={color} stroke="#fff" strokeWidth={4} />
      {label && <text x={q[0]} y={q[1] - 30} textAnchor="middle" fontSize={40} fontWeight={900} fill={color}>{label}</text>}
    </svg>
  );
};

export const LinkIcon: React.FC<{ x: number; y: number; start: number; end?: number; ok?: number; size?: number }> = ({ x, y, start, end, ok, size = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ok === undefined ? 0 : ease(f, ok, 10);
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={150 * size} height={90 * size} viewBox="0 0 150 90" opacity={o} overflow="visible">
      <rect x={6} y={20} width={84} height={50} rx={25} fill="none" stroke={VIO} strokeWidth={10} />
      <rect x={60} y={20} width={84} height={50} rx={25} fill="none" stroke={k > 0 ? GRN : VIO} strokeWidth={10} />
      {k > 0 && <g transform={`translate(75 0) scale(${k})`}><circle cx={0} cy={0} r={22} fill={C.green} /><path d="M-10 0 L-3 8 L11 -9" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
    </svg>
  );
};

export const Lock: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x - 28, top: y - 34 }} width={56} height={68} viewBox="0 0 56 68" opacity={o}>
      <path d="M12 30 V20 a16 16 0 0 1 32 0 V30" fill="none" stroke={C.ink} strokeWidth={7} />
      <rect x={4} y={28} width={48} height={36} rx={9} fill={C.amber} stroke={C.ink} strokeWidth={5} />
    </svg>
  );
};
