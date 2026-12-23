import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-21-one-snip-best-spot';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a623';
const RED = C.red;
const MAG = '#e0457b';
const CREAM = '#fdf3dc';
const INK = '#3a3f55';
const GB = '#dfe7f3';
const GBD = '#c3cde0';
const TEAL = '#9fe3d0';
const SKY = '#a8d4ff';
const LILAC = '#cdbcff';
const PEACH = '#ffcfb0';
const MINT = '#b8f0c0';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`] ?? [];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (from words.json). Falls back to the line start, never throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + (ws[k + skip]?.[1] ?? 0) + off;
    }
  }
  console.warn(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  const last = ws.length ? ws[ws.length - 1][1] : 0;
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + last + 14);
};

// ---------- small helpers ----------
type P = [number, number];
type O = { ox: number; oy: number; s: number };
const mp = (o: O) => ([u, v]: P): P => [o.ox + o.s * u, o.oy - o.s * v];
const pts = (o: O, ps: P[]) => ps.map((p) => mp(o)(p).join(',')).join(' ');
const rect = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; right?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, right = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = center ? '-50%' : right ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${tx}) translateY(${(1 - ease(f, start, 10)) * 10}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : right ? 'right' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). */
const Parts: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; color?: string; weight?: number; end?: number; center?: boolean; dim?: number; dimAt?: number }> = ({
  x, y, parts, size = 52, color = C.ink, weight = 800, end = INF, center = false, dim = 0.35, dimAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, fontSize: size, fontWeight: weight, color, opacity: (1 - ease(f, end - 7, 7)) * (1 - (1 - dim) * ease(f, dimAt, 8)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{t}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; textColor?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, textColor, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: textColor ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; dimAt?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, dimAt = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const BigBadge: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, end = INF, children, size = 96 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 999, padding: '2px 52px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 32px rgba(33,196,93,0.35)', opacity: 1 - ease(f, end - 7, 7) }}>
      {children}
    </div>
  );
};

// ---------- paper drawing ----------
const Scissors: React.FC<{ x: number; y: number; angle: number; k?: number; open?: number; o?: number }> = ({ x, y, angle, k = 1, open = 10, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${k}) translate(-34 0)`} opacity={o} fill="none" strokeLinecap="round">
    <g transform={`rotate(${open})`}>
      <line x1={-46} y1={0} x2={36} y2={0} stroke={INK} strokeWidth={9} />
      <circle cx={-62} cy={0} r={15} stroke={MAG} strokeWidth={8} />
    </g>
    <g transform={`rotate(${-open})`}>
      <line x1={-46} y1={0} x2={36} y2={0} stroke={INK} strokeWidth={9} />
      <circle cx={-62} cy={0} r={15} stroke={MAG} strokeWidth={8} />
    </g>
    <circle cx={-12} cy={0} r={6} fill={INK} stroke="none" />
  </g>
);

/** Magenta cut that draws from a to b (unit coords) with the scissors riding its head. */
const CutLine: React.FC<{ o: O; a: P; b: P; start: number; dur?: number; end?: number; width?: number; scis?: boolean; dash?: boolean }> = ({ o, a, b, start, dur = 24, end = INF, width = 6, scis = true, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = ease(f, start, dur);
  const A = mp(o)(a);
  const B = mp(o)(b);
  const X = A[0] + (B[0] - A[0]) * t;
  const Y = A[1] + (B[1] - A[1]) * t;
  const ang = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI;
  const snip = 6 + 8 * Math.abs(Math.sin(f * 0.7));
  return (
    <g opacity={1 - ease(f, end - 6, 6)}>
      <line x1={A[0]} y1={A[1]} x2={X} y2={Y} stroke={MAG} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? '16 10' : undefined} />
      {scis && f < start + dur + 16 && <Scissors x={X} y={Y} angle={ang} open={snip} o={1 - ease(f, start + dur + 4, 12)} />}
    </g>
  );
};

const Star: React.FC<{ x: number; y: number; r?: number; start: number; end?: number }> = ({ x, y, r = 30, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const d = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`;
  }).join(' ');
  return <polygon points={d} fill={AMB} stroke="#b9770e" strokeWidth={3} strokeLinejoin="round" transform={`translate(${x} ${y}) scale(${p}) translate(${-x} ${-y})`} />;
};

const Dot: React.FC<{ x: number; y: number; r?: number; start: number; color?: string; pulse?: boolean }> = ({ x, y, r = 18, start, color = VIO, pulse = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = pulse ? 1 + 0.25 * Math.sin((f - start) / 5) : 1;
  return <circle cx={x} cy={y} r={r * Math.min(1, pop(f, start)) * k} fill={color} stroke="#fff" strokeWidth={4} />;
};

/** The folded square F. Sides colour in at their own frames: top/right = violet dashed fold, left/bottom = amber open. */
const FPaper: React.FC<{ o: O; top?: number; right?: number; left?: number; bottom?: number; stack?: number; ghost?: boolean }> = ({ o, top = INF, right = INF, left = INF, bottom = INF, stack = 0, ghost = false }) => {
  const f = useCurrentFrame();
  const m = mp(o);
  const line = (a: P, b: P, st: number, fold: boolean) => {
    if (f < st) return null;
    const A = m(a), B = m(b);
    return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={fold ? VIO : AMB} strokeWidth={7} strokeDasharray={fold ? '16 10' : undefined} strokeLinecap="butt" opacity={ease(f, st, 10)} />;
  };
  return (
    <g opacity={ghost ? 0.5 : 1}>
      {Array.from({ length: stack }, (_, i) => {
        const k = stack - i;
        return <rect key={i} x={o.ox - 7 * k} y={o.oy - o.s + 7 * k} width={o.s} height={o.s} fill={CREAM} stroke={INK} strokeWidth={2.5} />;
      })}
      <rect x={o.ox} y={o.oy - o.s} width={o.s} height={o.s} fill={CREAM} stroke={INK} strokeWidth={3} />
      {line([0, 1], [1, 1], top, true)}
      {line([1, 0], [1, 1], right, true)}
      {line([0, 0], [0, 1], left, false)}
      {line([0, 0], [1, 0], bottom, false)}
    </g>
  );
};

// ---------- the unfolded sheet S ----------
type CaseDef = { pieces: [P[], string][]; cuts: [P, P][] };
const D1: CaseDef = { pieces: [[rect(0, 0, 2, 0.35), TEAL], [rect(0, 1.65, 2, 2), SKY]], cuts: [[[0, 0.35], [2, 0.35]], [[0, 1.65], [2, 1.65]]] };
const D2: CaseDef = { pieces: [[rect(0, 0, 0.35, 2), LILAC], [rect(1.65, 0, 2, 2), MINT]], cuts: [[[0.35, 0], [0.35, 2]], [[1.65, 0], [1.65, 2]]] };
const D3: CaseDef = {
  pieces: [[[[1, 0.7], [1.3, 1], [1, 1.3], [0.7, 1]], PEACH]],
  cuts: [[[1, 0.7], [1.3, 1]], [[1.3, 1], [1, 1.3]], [[1, 1.3], [0.7, 1]], [[0.7, 1], [1, 0.7]]],
};
const D4: CaseDef = {
  pieces: [[[[0, 0.7], [0.3, 1], [0, 1.3]], TEAL], [[[2, 0.7], [1.7, 1], [2, 1.3]], SKY]],
  cuts: [[[0, 0.7], [0.3, 1]], [[0.3, 1], [0, 1.3]], [[2, 0.7], [1.7, 1]], [[1.7, 1], [2, 1.3]]],
};
const D5: CaseDef = {
  pieces: [[[[0.7, 0], [1, 0.3], [1.3, 0]], LILAC], [[[0.7, 2], [1, 1.7], [1.3, 2]], MINT]],
  cuts: [[[0.7, 0], [1, 0.3]], [[1, 0.3], [1.3, 0]], [[0.7, 2], [1, 1.7]], [[1, 1.7], [1.3, 2]]],
};
const D6: CaseDef = {
  pieces: [[[[0, 0], [0.35, 0], [0, 0.35]], TEAL], [[[2, 0], [1.65, 0], [2, 0.35]], SKY], [[[0, 2], [0.35, 2], [0, 1.65]], LILAC], [[[2, 2], [1.65, 2], [2, 1.65]], MINT]],
  cuts: [[[0, 0.35], [0.35, 0]], [[1.65, 0], [2, 0.35]], [[0, 1.65], [0.35, 2]], [[1.65, 2], [2, 1.65]]],
};
const DV: CaseDef = {
  pieces: [[[[0, 0], [0.3, 0], [0.6, 2], [0, 2]], PEACH], [[[2, 0], [1.7, 0], [1.4, 2], [2, 2]], PEACH]],
  cuts: [[[0.3, 0], [0.6, 2]], [[1.7, 0], [1.4, 2]]],
};
const DX: CaseDef = { pieces: [[rect(0, 0, 2, 1), TEAL]], cuts: [[[0, 1], [2, 1]]] };

const SheetBody: React.FC<{ o: O; def: CaseDef; pt: number; bt: number; mono: boolean; bg: string; w: number; h: number }> = ({ o, def, pt, bt, mono, bg, w, h }) => (
  <g>
    <rect x={o.ox} y={o.oy - h * o.s} width={w * o.s} height={h * o.s} fill={CREAM} />
    <rect x={o.ox} y={o.oy - h * o.s} width={w * o.s} height={h * o.s} fill={bg} opacity={bt} />
    {def.pieces.map(([ps, col], i) => (
      <polygon key={i} points={pts(o, ps)} fill={mono ? PEACH : col} opacity={pt} stroke={pt > 0.5 ? '#6a6f85' : 'none'} strokeWidth={2} strokeLinejoin="round" />
    ))}
    {def.cuts.map(([a, b], i) => {
      const A = mp(o)(a), B = mp(o)(b);
      return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={MAG} strokeWidth={5} strokeLinecap="round" />;
    })}
    <rect x={o.ox} y={o.oy - h * o.s} width={w * o.s} height={h * o.s} fill="none" stroke={AMB} strokeWidth={6} />
  </g>
);

/** The sheet S opening up from the folded square: flip over the top fold, then over the right fold (`one`: a single flip). */
const Sheet: React.FC<{
  o: O; def: CaseDef; id: string; appear: number; f1?: number; f2?: number; end?: number; one?: boolean; still?: boolean;
  pieceTint?: number; bgTint?: number; monoUntil?: number; bg?: string; dur?: number; creases?: boolean;
}> = ({ o, def, id, appear, f1 = INF, f2 = INF, end = INF, one = false, still = false, pieceTint = INF, bgTint, monoUntil = 0, bg = GB, dur = 18, creases = true }) => {
  const f = useCurrentFrame();
  if (f < appear || f >= end) return null;
  const s = o.s;
  const pt = ease(f, pieceTint, 14);
  const bt = ease(f, bgTint ?? pieceTint, 14);
  const mono = f < monoUntil;
  const op = ease(f, appear, 8) * (1 - ease(f, end - 8, 8));
  if (still) {
    return (
      <g opacity={op}>
        <SheetBody o={o} def={def} pt={pt} bt={bt} mono={mono} bg={bg} w={2} h={2} />
        {creases && <>
          <line x1={o.ox} y1={o.oy - s} x2={o.ox + 2 * s} y2={o.oy - s} stroke={VIO} strokeWidth={4} strokeDasharray="12 8" />
          <line x1={o.ox + s} y1={o.oy} x2={o.ox + s} y2={o.oy - 2 * s} stroke={VIO} strokeWidth={4} strokeDasharray="12 8" />
        </>}
      </g>
    );
  }
  const x1 = o.ox + s;
  const y1 = o.oy - s;
  const sy = 2 * ease(f, f1, dur) - 1;
  const sx = 2 * ease(f, f2, dur) - 1;
  const body = <SheetBody o={o} def={def} pt={pt} bt={bt} mono={mono} bg={bg} w={2} h={2} />;
  const done1 = f >= f1 + dur;
  const done2 = f >= f2 + dur;
  return (
    <g opacity={op}>
      <defs>
        <clipPath id={`${id}-a`}>{one ? <rect x={o.ox} y={o.oy - 2 * s} width={s} height={2 * s} /> : <rect x={o.ox} y={o.oy - s} width={s} height={s} />}</clipPath>
        <clipPath id={`${id}-b`}><rect x={o.ox} y={o.oy - 2 * s} width={s} height={s} /></clipPath>
        <clipPath id={`${id}-c`}><rect x={x1} y={o.oy - 2 * s} width={s} height={2 * s} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}-a)`}>{body}</g>
      {!one && f >= f1 && (
        <g transform={`translate(0 ${y1}) scale(1 ${sy}) translate(0 ${-y1})`}>
          <g clipPath={`url(#${id}-b)`}>{body}</g>
        </g>
      )}
      {f >= f2 && (
        <g transform={`translate(${x1} 0) scale(${sx} 1) translate(${-x1} 0)`}>
          <g clipPath={`url(#${id}-c)`}>{body}</g>
        </g>
      )}
      {creases && (
        <>
          {!one && <line x1={o.ox} y1={y1} x2={x1 + (done2 ? s : 0)} y2={y1} stroke={VIO} strokeWidth={5} strokeDasharray="14 9" />}
          <line x1={x1} y1={o.oy} x2={x1} y2={one ? o.oy - 2 * s : y1 - (done1 ? s : 0)} stroke={VIO} strokeWidth={5} strokeDasharray="14 9" />
        </>
      )}
    </g>
  );
};

// ---------- fanned layers ----------
const Fan: React.FC<{ o: O; p: number; cut?: number; tint?: number; hiGB?: number; hiPeach?: number; cut6?: boolean }> = ({ o, p, cut = INF, tint = INF, hiGB = INF, hiPeach = INF, cut6 = true }) => {
  const f = useCurrentFrame();
  const m = mp(o);
  const [cx, cy] = m([1, 1]);
  const tp = ease(f, tint, 12);
  const cp = ease(f, cut, 16);
  const A = m([0, 0.35]);
  const B = m([0.35, 0]);
  return (
    <g>
      {[3, 2, 1, 0].map((k) => (
        <g key={k} transform={`rotate(${k * 10 * p} ${cx} ${cy})`}>
          <rect x={o.ox} y={o.oy - o.s} width={o.s} height={o.s} fill={CREAM} stroke={INK} strokeWidth={3} />
          {cut6 && (
            <>
              <polygon points={pts(o, [[0.35, 0], [1, 0], [1, 1], [0, 1], [0, 0.35]])} fill={GB} opacity={tp} stroke={f >= hiGB ? VIO : 'none'} strokeWidth={6} strokeLinejoin="round" />
              <polygon points={pts(o, [[0, 0], [0.35, 0], [0, 0.35]])} fill={PEACH} opacity={tp} stroke={f >= hiPeach ? '#c9742e' : 'none'} strokeWidth={6} strokeLinejoin="round" />
              {cp > 0 && <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * cp} y2={A[1] + (B[1] - A[1]) * cp} stroke={MAG} strokeWidth={5} strokeLinecap="round" />}
            </>
          )}
          <line x1={m([0, 1])[0]} y1={m([0, 1])[1]} x2={m([1, 1])[0]} y2={m([1, 1])[1]} stroke={VIO} strokeWidth={6} strokeDasharray="14 9" />
          <line x1={m([1, 0])[0]} y1={m([1, 0])[1]} x2={m([1, 1])[0]} y2={m([1, 1])[1]} stroke={VIO} strokeWidth={6} strokeDasharray="14 9" />
        </g>
      ))}
    </g>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number; sz?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A square sheet of paper is {mk(m1, 'folded in half, and then in half again')}, to make a smaller square. {mk(m2, 'One straight cut is made through all the layers.')} {mk(m4, 'After unfolding')}, what is the {mk(m3, 'greatest number of pieces')} there can be?
    </div>
  );
};
const CHOICES = ['2', '3', '4', '5', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const pl = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- tally board ----------
type TRow = { label: string; lab: number; vals: [string, number][] };
const BX = 1240;
const BW = 640;
const Tally: React.FC<{ x?: number; y?: number; w?: number; start: number; rows: TRow[]; dimAt?: number; greenAt?: number; greenRow?: number }> = ({ x = BX, y = 130, w = BW, start, rows, dimAt = INF, greenAt = INF, greenRow = 5 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dm = ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, start, 10) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 48, fontWeight: 900, color: C.muted, padding: '0 22px', height: 64, alignItems: 'center' }}>
        <span>the cut crosses</span>
        <span>pieces</span>
      </div>
      {rows.map((r, i) => {
        const shown = f >= r.lab;
        const cur = [...r.vals].reverse().find(([, t]) => f >= t);
        const green = i === greenRow && f >= greenAt;
        const dimmed = i !== greenRow ? dm : 0;
        return (
          <div key={i} style={{ position: 'relative', height: 64, marginBottom: 12, boxSizing: 'border-box', borderRadius: 18, background: green ? 'rgba(33,196,93,0.18)' : '#fff', border: `4px solid ${green ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', opacity: (shown ? ease(f, r.lab, 8) : 0.25) * (1 - 0.5 * dimmed), whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 48, fontWeight: 800, color: dimmed > 0.5 ? C.muted : C.ink, opacity: shown ? 1 : 0 }}>{r.label}</span>
            <span style={{ fontSize: 56, fontWeight: 900, color: green ? OK : dimmed > 0.5 ? C.muted : C.ink, opacity: cur ? ease(f, cur[1], 8) : 0, transform: `scale(${cur ? 0.85 + 0.15 * pop(f, cur[1]) : 1})` }}>{cur ? cur[0] : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- fold animation of a full sheet (question scene) ----------
const FoldDemo: React.FC<{ o: O; start: number; f1: number; f2: number }> = ({ o, start, f1, f2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= f2 + 30) return null;
  const s = o.s;
  const t1 = 1 - 2 * ease(f, f1, 24);
  const t2 = 1 - 2 * ease(f, f2, 24);
  const hx = o.ox + s;
  const hy = o.oy - s;
  const Q = (x: number, y: number) => <rect x={x} y={y} width={s} height={s} fill={CREAM} stroke={INK} strokeWidth={3} />;
  return (
    <g opacity={ease(f, start, 6)}>
      {Q(o.ox, o.oy - s)}
      <g transform={`translate(${hx} 0) scale(${t1} 1) translate(${-hx} 0)`}>{Q(o.ox + s, o.oy - s)}</g>
      <g transform={`translate(0 ${hy}) scale(1 ${t2}) translate(0 ${-hy})`}>
        {Q(o.ox, o.oy - 2 * s)}
        <g transform={`translate(${hx} 0) scale(${t1} 1) translate(${-hx} 0)`}>{Q(o.ox + s, o.oy - 2 * s)}</g>
      </g>
    </g>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o: O = { ox: 765, oy: 695, s: 390 };
  const th = Math.PI / 2 + 1.15 * Math.sin(f * 0.035 - 0.5);
  const cx = 960 + 450 * Math.cos(th);
  const cy = 480 + 285 * Math.sin(th);
  const ang = (Math.atan2(500 - cy, 960 - cx) * 180) / Math.PI;
  const q = wf(scene, 0, 'where would you aim');
  return (
    <>
      <Stage>
        <FPaper o={o} stack={3} />
        <Scissors x={cx} y={cy} angle={ang} k={0.9} open={8 + 6 * Math.sin(f * 0.25)} />
      </Stage>
      <Chip x={960} y={104} center start={0} color={VIO} soft size={56}>Nadia</Chip>
      <Chip x={cx + (cx >= 960 ? 110 : -180)} y={cy - 40} start={q} color={VIO} size={56} textColor="#fff">?</Chip>
    </>
  );
};

// ---------- question ----------
const QF: O = { ox: 110, oy: 640, s: 220 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const o: O = { ox: 765 + (QF.ox - 765) * k, oy: 695 + (QF.oy - 695) * k, s: 390 + (QF.s - 390) * k };
  const sheetAt = wf(scene, 1, 'paper square');
  const f1 = wf(scene, 1, 'folded in half');
  const f2 = wf(scene, 1, 'twice');
  const pulses = ['two', 'three', 'four', 'five', 'eight'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Stage>
        {(f < sheetAt || f >= f2 + 30) && <FPaper o={o} stack={3} />}
        <FoldDemo o={QF} start={sheetAt} f1={f1 + 4} f2={f2 + 4} />
      </Stage>
      <QCard x={700} y={125} w={1180} m1={f1} m2={wf(scene, 2, 'one straight cut')} m4={wf(scene, 2, 'unfolded')} m3={wf(scene, 3, 'greatest')} />
      <ChoiceRow x={720} y={545} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const AF: O = { ox: 190, oy: 660, s: 240 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fanAt = wf(scene, 0, 'four layers');
  const p = ease(f, fanAt, 24);
  const sw = wf(scene, 0, 'anywhere');
  const swEnd = at(scene, 1) + 40;
  const cx = AF.ox + AF.s / 2;
  const cy = AF.oy - AF.s / 2;
  const ang = Math.sin((f - sw) / 14) * 75 + 15;
  const Lh = AF.s;
  return (
    <>
      <Stage>
        <defs><clipPath id="asked-f"><rect x={AF.ox} y={AF.oy - AF.s} width={AF.s} height={AF.s} /></clipPath></defs>
        <Fan o={AF} p={p} cut6={false} />
        {f >= sw && f < swEnd && (
          <g clipPath="url(#asked-f)" opacity={ease(f, sw, 8) * (1 - ease(f, swEnd - 8, 8))}>
            <line x1={cx - Lh} y1={cy} x2={cx + Lh} y2={cy} transform={`rotate(${ang} ${cx} ${cy})`} stroke={MAG} strokeWidth={6} strokeDasharray="18 12" strokeLinecap="round" />
          </g>
        )}
      </Stage>
      <Label x={AF.ox + 120} y={700} center start={fanAt}>4 layers</Label>
      <QCard x={700} y={125} w={1180} />
      <ChoiceRow x={720} y={545} />
      <Chip x={790} y={680} start={wf(scene, 1, 'the most')} color={VIO} size={52}>Most pieces after unfolding?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Stage><FPaper o={{ ox: 110, oy: 820, s: 190 }} stack={3} /></Stage>
    <QCard x={60} y={130} w={1260} />
    <ChoiceRow x={80} y={465} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the sides ----------
const SF: O = { ox: 260, oy: 740, s: 450 };
const Sides: SceneComponent = ({ scene }) => {
  const fr = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const m = mp(SF);
  const foldAt = wf(scene, 0, 'two of its sides');
  const openAt = wf(scene, 1, 'open', 0, -6);
  const cornerAt = wf(scene, 1, 'this corner');
  const fourAt = wf(scene, 1, 'four corners');
  const centerDot = wf(scene, 2, 'folds meet');
  const K = m([0, 0]);
  const Cc = m([1, 1]);
  const inset: O = { ox: 900, oy: 640, s: 100 };
  const e1 = wf(scene, 3, 'in one side');
  const e2 = wf(scene, 3, 'out another');
  const bs = wf(scene, 3, 'depends');
  return (
    <>
      <Stage>
        <FPaper o={SF} top={foldAt} right={foldAt} left={openAt} bottom={openAt} />
        <Star x={K[0] + 34} y={K[1] - 34} r={32} start={cornerAt} />
        <Dot x={Cc[0] - 30} y={Cc[1] + 30} r={20} start={centerDot} pulse />
        {/* L2 inset: the sheet with its four corners blinking */}
        {fr >= fourAt - 12 && fr < L3 + 20 && (
          <g>
            <rect x={inset.ox} y={inset.oy - 2 * inset.s} width={2 * inset.s} height={2 * inset.s} fill={CREAM} stroke={INK} strokeWidth={3} />
            {([[0, 0], [2, 0], [0, 2], [2, 2]] as P[]).map(([u, v], i) => {
              const c = mp(inset)([u, v]);
              return <Star key={i} x={c[0] + (u === 0 ? 24 : -24)} y={c[1] + (v === 0 ? -24 : 24)} r={26} start={fourAt + i * 3} />;
            })}
          </g>
        )}
        <CutLine o={SF} a={[0, 0.25]} b={[1, 0.62]} start={e1} dur={26} end={e2} />
        <CutLine o={SF} a={[0.7, 0]} b={[0.2, 1]} start={e2 + 4} dur={26} />
      </Stage>
      <Label x={SF.ox + SF.s / 2} y={SF.oy - SF.s - 74} center start={wf(scene, 0, 'folds')} color={VIO} size={52}>fold</Label>
      <Label x={SF.ox + SF.s + 24} y={SF.oy - SF.s / 2 - 30} start={wf(scene, 0, 'folds')} color={VIO} size={52}>fold</Label>
      <Label x={SF.ox - 24} y={SF.oy - SF.s / 2 - 30} right start={wf(scene, 1, 'edges')} color="#c9820a" size={52}>open</Label>
      <Label x={SF.ox + SF.s / 2} y={SF.oy + 12} center start={wf(scene, 1, 'edges')} color="#c9820a" size={52}>open</Label>
      <Label x={60} y={SF.oy - 70} start={fourAt} size={48} w={200}>4 paper corners</Label>
      <Label x={Cc[0] + 30} y={Cc[1] - 78} start={wf(scene, 2, 'center')} color={VIO} size={48}>center of the paper</Label>
      <Tally start={bs} rows={ROWS} />
    </>
  );
};

const ROWS: TRow[] = [
  { label: 'open → fold across', lab: INF, vals: [] },
  { label: 'the other pair', lab: INF, vals: [] },
  { label: 'fold → fold', lab: INF, vals: [] },
  { label: 'open → fold beside', lab: INF, vals: [] },
  { label: 'the other one', lab: INF, vals: [] },
  { label: 'open → open', lab: INF, vals: [] },
];

// ---------- solution 1: the cases ----------
const FO: O = { ox: 130, oy: 700, s: 300 };
const SO: O = { ox: 560, oy: 800, s: 300 };
const caseRows = (sc: Scene): TRow[] => [
  { label: 'open → fold across', lab: wf(sc, 0, 'across', 0, 0, 0), vals: [['3', wf(sc, 1, 'three')]] },
  { label: 'the other pair', lab: wf(sc, 1, 'the other'), vals: [['3', wf(sc, 1, 'give three', 1)]] },
  { label: 'fold → fold', lab: wf(sc, 2, 'the folds'), vals: [['2', wf(sc, 2, 'only two')]] },
  { label: 'open → fold beside', lab: wf(sc, 3, 'beside'), vals: [['3', wf(sc, 3, 'three')]] },
  { label: 'the other one', lab: wf(sc, 4, 'neighbor'), vals: [['3', wf(sc, 4, 'three')]] },
  { label: 'open → open', lab: wf(sc, 5, 'two open sides'), vals: [['?', wf(sc, 5, 'the one holding')]] },
];
const Cases: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const rows = caseRows(scene);
  const un = (i: number, w: string, off = 0) => wf(scene, i, w, 0, off);
  // S appear / flips
  const s1 = un(0, 'unfold', -4);
  const s2 = un(1, 'facing', -6);
  const s3 = un(2, 'unfold', -4);
  const s4 = un(3, 'unfold', -4);
  const s5 = L(4) + 40;
  const s6 = L(5) + 28;
  const flips = (a: number) => [a + 8, a + 28] as const;
  const e1 = L(1) + 86, e2 = L(2) + 36, e3 = L(3) + 34, e4 = L(4) + 32, e5 = L(5) + 34;
  const [a1, b1] = flips(s1), [a2, b2] = flips(s2), [a3, b3] = flips(s3), [a4, b4] = flips(s4), [a5, b5] = flips(s5);
  void s6;
  return (
    <>
      <Stage>
        <FPaper o={FO} top={0} right={0} left={0} bottom={0} />
        <CutLine o={FO} a={[0, 0.35]} b={[1, 0.35]} start={L(0) + 4} dur={26} end={L(1) + 50} />
        <CutLine o={FO} a={[0.35, 0]} b={[0.35, 1]} start={L(1) + 56} dur={26} end={L(2)} />
        <CutLine o={FO} a={[1, 0.7]} b={[0.7, 1]} start={L(2) + 2} dur={20} end={L(3)} />
        <CutLine o={FO} a={[0, 0.7]} b={[0.3, 1]} start={L(3) + 2} dur={20} end={L(4)} />
        <CutLine o={FO} a={[0.7, 0]} b={[1, 0.3]} start={L(4) + 2} dur={20} end={L(5)} />
        <CutLine o={FO} a={[0, 0.35]} b={[0.35, 0]} start={wf(scene, 5, 'snip off')} dur={22} />
        <Star x={FO.ox + 30} y={FO.oy - 30} r={26} start={wf(scene, 5, 'one holding')} />
        <Sheet id="c1" o={SO} def={D1} appear={s1} f1={a1} f2={b1} end={e1} pieceTint={INF} />
        <Sheet id="c1t" o={SO} def={D1} appear={s1} f1={a1} f2={b1} end={e1} pieceTint={wf(scene, 1, 'three')} />
        <Sheet id="c2" o={SO} def={D2} appear={s2} f1={a2} f2={b2} end={e2} pieceTint={Math.max(wf(scene, 1, 'give three', 1), b2 + 20)} />
        <Sheet id="c3" o={SO} def={D3} appear={s3} f1={a3} f2={b3} end={e3} pieceTint={Math.max(wf(scene, 2, 'diamond'), b3 + 20)} />
        <Sheet id="c4" o={SO} def={D4} appear={s4} f1={a4} f2={b4} end={e4} pieceTint={Math.max(wf(scene, 3, 'plus'), b4 + 6)} />
        <Sheet id="c5" o={SO} def={D5} appear={s5} f1={a5} f2={b5} end={e5} pieceTint={Math.max(wf(scene, 4, 'do the same'), b5 + 6)} />
      </Stage>
      <Tally start={0} rows={rows} />
    </>
  );
};

// ---------- solution 1: unfolding the corner snip ----------
const Open: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f1 = 6;
  const f2 = L(1) + 4;
  const five = wf(scene, 3, 'five');
  const end4 = lineEnd(scene, 3);
  const dim = wf(scene, 4, 'gave');
  const bigAt = wf(scene, 2, 'big piece');
  const board: TRow[] = [
    { label: 'open → fold across', lab: 0, vals: [['3', 0]] },
    { label: 'the other pair', lab: 0, vals: [['3', 0]] },
    { label: 'fold → fold', lab: 0, vals: [['2', 0]] },
    { label: 'open → fold beside', lab: 0, vals: [['3', 0]] },
    { label: 'the other one', lab: 0, vals: [['3', 0]] },
    { label: 'open → open', lab: 0, vals: [['?', 0], ['5', five]] },
  ];
  return (
    <>
      <Stage>
        <FPaper o={FO} top={0} right={0} left={0} bottom={0} />
        <CutLine o={FO} a={[0, 0.35]} b={[0.35, 0]} start={-100} dur={1} scis={false} />
        <Star x={FO.ox + 30} y={FO.oy - 30} r={26} start={0} />
        <Sheet id="o1" o={SO} def={D6} appear={0} f1={f1} f2={f2} pieceTint={wf(scene, 0, 'two separate')} bgTint={bigAt} monoUntil={f2 + 22} />
      </Stage>
      <Tally start={0} rows={board} dimAt={dim} greenAt={five} />
      <Parts x={SO.ox + 300} y={118} center parts={[[<span key="a" style={{ color: MAG }}>misses the fold</span>, wf(scene, 0, 'touch')], [<span key="b">→ 2 bits</span>, wf(scene, 0, 'two separate')]]} end={L(1) + 150} size={48} />
      <Parts x={SO.ox + 300} y={118} center parts={[[<span key="c">4 corner bits</span>, wf(scene, 1, 'four corner')]]} end={L(2)} size={52} />
      <Chip x={BX + 20} y={680} start={wf(scene, 2, 'four')} end={L(3)} color={VIO} soft size={48}>4 corner bits</Chip>
      <Chip x={BX + 20} y={755} start={bigAt} end={L(3)} color="#5a6a8a" soft size={48}>big middle piece</Chip>
      <BigBadge x={SO.ox + 300} y={96} start={five} size={72}>5 pieces</BigBadge>
      <MiniRow start={five + 30} greenAt={wf(scene, 3, 'd')} />
      <Confetti x={SO.ox + 300} y={330} start={end4} seed={7} />
      <Chime start={end4} />
    </>
  );
};

const MiniRow: React.FC<{ start: number; greenAt: number }> = ({ start, greenAt }) => {
  const f = useCurrentFrame();
  if (f < start - 40) return null;
  return (
    <div style={{ position: 'absolute', left: BX, top: 700, display: 'flex', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, greenAt - 10, 8) }}>
      {CHOICES.map((c, i) => {
        const g = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: g ? OK : '#fff', color: g ? '#fff' : C.muted, borderRadius: 16, padding: '4px 18px', fontSize: 48, fontWeight: 800, border: `4px solid ${g ? OK : C.line}`, transform: `scale(${g ? Math.min(1.12, pop(f, greenAt)) : 1})` }}>
            {g ? 'D ' : ''}{c}{g ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- solution 2: count what stays glued ----------
const S2F: O = { ox: 170, oy: 730, s: 300 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const open1 = wf(scene, 0, 'a way', 0, 0);
  const close = wf(scene, 2, 'open up');
  const reopen = wf(scene, 3, 'stay apart', 0, -20);
  const p = interpolate(f, [open1, open1 + 26, close, close + 22, reopen, reopen + 22], [0, 1, 1, 0.08, 0.08, 1], clamp);
  const cutAt = wf(scene, 0, 'the cut');
  const tintAt = wf(scene, 0, 'splits');
  const m = mp(S2F);
  const Cc = m([1, 1]);
  const ringAt = wf(scene, 1, 'joined');
  const l6 = L(5);
  const c7 = wf(scene, 5, 'center corner');
  const SC: O = { ox: 170, oy: 700, s: 300 };
  const mm = mp(SC);
  return (
    <>
      <Win from={0} to={l6}>
        <Stage>
          <Fan o={S2F} p={p} cut={cutAt} tint={tintAt} hiGB={wf(scene, 2, 'touches', 0, 0)} hiPeach={wf(scene, 3, 'no fold')} />
          {f >= ringAt && f < L(2) && (
            <g opacity={ease(f, ringAt, 8) * (1 - ease(f, L(2) - 8, 8))}>
              <circle cx={Cc[0] - 6} cy={Cc[1] + 110} r={56} fill="none" stroke={VIO} strokeWidth={6} />
              <line x1={Cc[0] + 52} y1={Cc[1] + 112} x2={745} y2={600} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" />
              <circle cx={880} cy={620} r={135} fill="#fff" stroke={VIO} strokeWidth={6} />
              <rect x={795} y={565} width={150} height={44} rx={8} fill={GB} stroke={INK} strokeWidth={3} />
              <rect x={795} y={645} width={150} height={44} rx={8} fill={GB} stroke={INK} strokeWidth={3} />
              <path d="M 945 587 C 1015 587, 1015 667, 945 667" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            </g>
          )}
        </Stage>
        <Label x={S2F.ox + 20} y={S2F.oy + 24} start={wf(scene, 0, 'four layers')} size={52}>4 layers</Label>
        <Parts x={560} y={140} parts={[[<span key="1">4 layers,</span>, wf(scene, 0, 'four layers')], [<span key="2">each cut in 2</span>, wf(scene, 0, 'two parts')]]} size={56} />
        <Parts x={560} y={235} parts={[[<span key="1" style={{ color: VIO }}>touches a fold →</span>, wf(scene, 1, 'along a fold')]]} size={52} />
        <Label x={560} y={300} w={880} start={wf(scene, 1, 'stays joined')} size={50}>stays joined to the layer folded against it</Label>
        <Parts x={560} y={470} parts={[[<span key="1" style={{ color: VIO }}>touches both folds</span>, wf(scene, 2, 'touches both')], [<span key="2">→ 1 piece</span>, wf(scene, 2, 'as one piece')]]} end={l6} dimAt={L(4)} size={52} />
      </Win>
        <Parts x={560} y={555} parts={[[<span key="1" style={{ color: '#c9742e' }}>touches no fold</span>, wf(scene, 3, 'no fold')], [<span key="2">→ 4 pieces</span>, wf(scene, 3, 'four pieces')]]} dimAt={L(4)} size={52} />
        <Parts x={560} y={650} parts={[[<span key="1">touches 1 fold</span>, wf(scene, 4, 'one fold')], [<span key="2">→ pairs join</span>, wf(scene, 4, 'join in pairs')], [<span key="3" style={{ color: OK }}>→ 2</span>, wf(scene, 4, 'two pieces')]]} size={52} />
        <Parts x={560} y={735} parts={[[<span key="1">touches both folds</span>, wf(scene, 4, 'both folds')], [<span key="2" style={{ color: OK }}>→ 1</span>, wf(scene, 4, 'just one')]]} size={52} />
        <Parts x={560} y={555} parts={[[<span key="1" style={{ color: '#c9742e' }}>touches no fold</span>, l6], [<span key="2">→ 4 pieces</span>, l6]]} size={52} />
      <Win from={l6}>
        <Stage>
          <FPaper o={SC} top={0} right={0} left={0} bottom={0} stack={0} />
          <polygon points={`${mm([0, 0])} ${mm([1, 0])} ${mm([1, 1])} ${mm([0, 0.4])}`} fill={LILAC} opacity={0.75 * ease(f, c7 + 20, 10)} />
          <polygon points={`${mm([0, 0.4])} ${mm([1, 1])} ${mm([0, 1])}`} fill={TEAL} opacity={0.75 * ease(f, c7 + 20, 10)} />
          <CutLine o={SC} a={[1, 1]} b={[0, 0.4]} start={c7 - 10} dur={26} />
          <Dot x={mm([1, 1])[0] - 28} y={mm([1, 1])[1] + 28} r={20} start={c7 - 14} />
        </Stage>
        <Parts x={620} y={230} parts={[[<span key="1">2 +</span>, wf(scene, 5, 'two plus two')], [<span key="2">2 =</span>, wf(scene, 5, 'two plus two', 2)], [<span key="3" style={{ color: C.ink }}>4</span>, wf(scene, 5, 'four')]]} size={72} />
        <Parts x={620} y={380} parts={[[<span key="1">1 +</span>, wf(scene, 5, 'one plus four')], [<span key="2">4 =</span>, wf(scene, 5, 'one plus four', 2)], [<span key="3" style={{ color: OK }}>5</span>, wf(scene, 5, 'five')]]} size={72} />
        <Chip x={980} y={392} start={wf(scene, 5, 'the most')} color={OK} size={56}>the most</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const MiniS: React.FC<{ o: O; def: CaseDef; id: string; start: number; tint: number; bg?: string }> = ({ o, def, id, start, tint, bg }) => (
  <Sheet o={o} def={def} id={id} appear={start} still pieceTint={tint} bgTint={tint} bg={bg} creases={false} />
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const CW = 900, CH = 300;
  const xE = 50, xC = 970, yT = 125, yB = 445;
  const tile = (i: number, merge: number, c: string) => {
    const gap = 16 * (1 - ease(f, merge, 18));
    return (
      <div key={i} style={{ position: 'absolute', left: i * (56 + gap), top: 0, width: 56, height: 56, background: c, border: `3px solid #6a6f85`, borderRadius: 6, boxSizing: 'border-box' }} />
    );
  };
  const merge = wf(scene, 1, 'open up');
  const gbX = (i: number) => i * (56 + 16 * (1 - ease(f, merge, 18)));
  void tile; void gbX;
  return (
    <>
      {/* E */}
      <Card x={xE} y={yT} w={CW} h={CH} start={0} dimAt={L(2)}>
        <div style={{ position: 'absolute', left: 30, top: 12, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, wf(scene, 0, 'eight'), 8) }}>E · 8</div>
      </Card>
      <Parts x={xE + 30} y={yT + 92} size={64} color={C.ink} parts={[[<Tex key="1" tex={T`4 \times`} size={64} />, wf(scene, 0, 'four layers')], [<Tex key="2" tex={T`2 =`} size={64} />, wf(scene, 0, 'two pieces')], [<Tex key="3" tex={T`8`} size={64} />, wf(scene, 0, 'pieces each')]]} dimAt={L(2)} />
      <Strike x={xE + 20} y={yT + 135} w={290} start={wf(scene, 1, 'folds')} end={INF} />
      <div style={{ position: 'absolute', left: xE + 30, top: yT + 200, opacity: ease(f, wf(scene, 0, 'pieces each'), 8) * (1 - 0.55 * ease(f, L(2), 10)) }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: i * (56 + 16 * (1 - ease(f, merge, 18))), top: 0, width: 56, height: 56, background: GB, border: '3px solid #6a6f85', borderRadius: 6, boxSizing: 'border-box' }} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 520 + i * 72, top: 0, width: 56, height: 56, background: PEACH, border: '3px solid #6a6f85', borderRadius: 6, boxSizing: 'border-box' }} />
        ))}
      </div>
      <Label x={xE + 270} y={yT + 200} start={wf(scene, 1, 'one piece')} color={VIO} size={48}>1 piece</Label>
      {/* C */}
      <Card x={xC} y={yT} w={CW} h={CH} start={L(2)} dimAt={L(3)}>
        <div style={{ position: 'absolute', left: 30, top: 12, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, wf(scene, 2, 'four'), 8) }}>C · 4</div>
      </Card>
      <Stage>
        <MiniS o={{ ox: xC + 50, oy: yT + 285, s: 95 }} def={D6} id="tc" start={L(2) + 4} tint={wf(scene, 2, 'corner bits')} bg={GBD} />
      </Stage>
      <Label x={xC + 290} y={yT + 150} start={wf(scene, 2, 'leaving')} color={RED} size={52}>forgot me</Label>
      {/* A */}
      <Card x={xE} y={yB} w={CW} h={CH} start={L(3)} dimAt={L(4) + 45}>
        <div style={{ position: 'absolute', left: 30, top: 12, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, wf(scene, 3, 'two'), 8) }}>A · 2</div>
      </Card>
      <Stage>
        <MiniS o={{ ox: xE + 50, oy: yB + 285, s: 95 }} def={D3} id="ta" start={L(3) + 4} tint={wf(scene, 3, 'hole')} />
      </Stage>
      <Parts x={xE + 290} y={yB + 150} size={50} parts={[[<span key="1">hole</span>, wf(scene, 3, 'hole')], [<span key="2">+ frame</span>, wf(scene, 3, 'frame')], [<span key="3" style={{ color: RED }}>= 2 pieces</span>, wf(scene, 3, 'frame', 0, 4)]]} dimAt={L(4) + 45} />
      {/* B */}
      <Card x={xC} y={yB} w={CW} h={CH} start={L(4)} color={RED}>
        <div style={{ position: 'absolute', left: 30, top: 12, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, wf(scene, 4, 'three'), 8) }}>B · 3</div>
      </Card>
      <Stage>
        <MiniS o={{ ox: xC + 50, oy: yB + 285, s: 95 }} def={D1} id="tb" start={L(4) + 4} tint={wf(scene, 4, 'strips')} />
      </Stage>
      <Parts x={xC + 290} y={yB + 90} size={52} parts={[[<span key="1">2 lines</span>, wf(scene, 4, 'two lines')], [<span key="2">→ 3 strips</span>, wf(scene, 4, 'three strips', 0)]]} />
      <Label x={xC + 290} y={yB + 190} start={wf(scene, 5, 'but')} color="#c9742e" size={50}>real, but not the most</Label>
      <ChoiceRow x={540} y={770} start={L(5)} greenAt={wf(scene, 5, 'question')} />
    </>
  );
};

// ---------- variant ----------
const VO: O = { ox: 420, oy: 760, s: 200 };
const VS: O = { ox: 1100, oy: 760, s: 200 };
const RPaper: React.FC<{ o: O; fold?: number; open?: number }> = ({ o, fold = INF, open = INF }) => {
  const f = useCurrentFrame();
  const m = mp(o);
  const line = (a: P, b: P, st: number, isFold: boolean) => {
    if (f < st) return null;
    const A = m(a), B = m(b);
    return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={isFold ? VIO : AMB} strokeWidth={7} strokeDasharray={isFold ? '16 10' : undefined} opacity={ease(f, st, 10)} />;
  };
  return (
    <g>
      <rect x={o.ox} y={o.oy - 2 * o.s} width={o.s} height={2 * o.s} fill={CREAM} stroke={INK} strokeWidth={3} />
      {line([1, 0], [1, 2], fold, true)}
      {line([0, 0], [0, 2], open, false)}
      {line([0, 0], [1, 0], open, false)}
      {line([0, 2], [1, 2], open, false)}
    </g>
  );
};
const FoldOnce: React.FC<{ o: O; start: number; fl: number; end: number }> = ({ o, start, fl, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = 1 - 2 * ease(f, fl, 24);
  const hx = o.ox + o.s;
  return (
    <g opacity={ease(f, start, 6)}>
      <rect x={o.ox} y={o.oy - 2 * o.s} width={o.s} height={2 * o.s} fill={CREAM} stroke={INK} strokeWidth={3} />
      <g transform={`translate(${hx} 0) scale(${t} 1) translate(${-hx} 0)`}>
        <rect x={hx} y={o.oy - 2 * o.s} width={o.s} height={2 * o.s} fill={CREAM} stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Fold a square in half once. One straight cut through both layers. Greatest number of pieces?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = wf(scene, 0, 'in half', 0, 0);
  const foldEnd = fl + 30;
  const fan = ease(f, wf(scene, 1, 'both layers'), 14) * (1 - ease(f, wf(scene, 1, "what's"), 18));
  const m = mp(VO);
  const tr = m([1, 2]);
  return (
    <>
      <Stage>
        <FoldOnce o={VO} start={wf(scene, 0, 'fold the square') - 12} fl={fl} end={foldEnd} />
        {f >= foldEnd && (
          <g>
            <g transform={`rotate(${fan * 9} ${tr[0]} ${tr[1]})`}><RPaper o={VO} /></g>
            <RPaper o={VO} fold={foldEnd} open={wf(scene, 0, 'rectangle')} />
          </g>
        )}
        {f < foldEnd && f < fl - 2 && <g />}
      </Stage>
      <Chip x={60} y={175} start={0} color={VIO} size={52}>Your turn!</Chip>
      <Label x={VO.ox + VO.s + 24} y={VO.oy - VO.s - 30} start={wf(scene, 0, 'rectangle')} color={VIO} size={52}>fold</Label>
      <Label x={VO.ox - 70} y={VO.oy - VO.s - 30} right start={wf(scene, 0, 'rectangle', 0, 6)} color="#c9820a" size={52}>open</Label>
      <Label x={VO.ox + 130} y={VO.oy + 12} center start={wf(scene, 1, 'both layers')} size={52}>2 layers</Label>
      <VCard x={920} y={150} w={950} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage><RPaper o={{ ox: 140, oy: 830, s: 160 }} fold={0} open={0} /></Stage>
    <Chip x={60} y={165} start={0} color={VIO} size={52}>Your turn!</Chip>
    <VCard x={60} y={270} w={1260} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const mm: O = { ox: 1590, oy: 500, s: 70 };
  const ms: O = { ox: 1720, oy: 500, s: 70 };
  const cutA = wf(scene, 0, 'keep the cut');
  const u0 = L(1) + 2;
  return (
    <>
      <Stage>
        <RPaper o={VO} fold={wf(scene, 0, 'one fold')} open={wf(scene, 0, 'three open')} />
        <CutLine o={VO} a={[0.3, 0]} b={[0.6, 2]} start={cutA} dur={30} />
        <Sheet id="va" o={VS} def={DV} appear={u0} f1={INF} f2={u0 + 14} one end={INF} pieceTint={wf(scene, 1, 'stay apart')} bgTint={wf(scene, 2, 'opens up')} />
        {f >= wf(scene, 2, 'crosses the fold') && (
          <g opacity={ease(f, wf(scene, 2, 'crosses the fold'), 10)}>
            <rect x={mm.ox} y={mm.oy - 2 * mm.s} width={mm.s} height={2 * mm.s} fill={CREAM} stroke={INK} strokeWidth={3} />
            <line x1={mm.ox + mm.s} y1={mm.oy} x2={mm.ox + mm.s} y2={mm.oy - 2 * mm.s} stroke={VIO} strokeWidth={5} strokeDasharray="10 7" />
            <line x1={mm.ox} y1={mm.oy - mm.s} x2={mm.ox + mm.s} y2={mm.oy - mm.s} stroke={MAG} strokeWidth={5} />
            <Sheet id="vi" o={ms} def={DX} appear={0} still creases={false} pieceTint={wf(scene, 2, 'just two', 0, -8)} bgTint={wf(scene, 2, 'just two', 0, -8)} />
          </g>
        )}
      </Stage>
      <Label x={VO.ox + VO.s / 2} y={VO.oy - 2 * VO.s - 74} center start={wf(scene, 0, 'one fold')} color={VIO} size={52}>1 fold</Label>
      <Label x={VO.ox - 24} y={VO.oy - VO.s - 30} right start={wf(scene, 0, 'three open')} color="#c9820a" size={52}>3 open</Label>
      <Label x={VS.ox + VS.s} y={VS.oy - 2 * VS.s - 78} center start={wf(scene, 1, 'two pieces')} size={52}>2 pieces</Label>
      <Label x={VS.ox + VS.s} y={VS.oy - VS.s - 30} center start={wf(scene, 2, 'one piece')} size={52}>1 piece</Label>
      <Label x={1720} y={170} center w={320} start={wf(scene, 2, 'crosses')} size={48}>cut across the fold</Label>
      <Label x={1790} y={522} center start={wf(scene, 2, 'just two')} size={64} color={C.ink}>2</Label>
      <Chip x={880} y={380} center start={wf(scene, 3, 'two pieces')} color={PEACH} textColor={C.ink} size={52}>2 pieces</Chip>
      <Chip x={880} y={470} center start={wf(scene, 3, 'one piece')} color={GB} textColor={C.ink} size={52}>1 piece</Chip>
      <BigBadge x={880} y={600} start={wf(scene, 4, 'three')} size={76}>3 pieces</BigBadge>
      <Confetti x={880} y={750} start={end} seed={11} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L(0)}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const RF: O = { ox: 200, oy: 700, s: 300 };
  const RS: O = { ox: 760, oy: 640, s: 150 };
  return (
    <>
      <Win to={L2}>
        <Card x={60} y={170} w={900} h={470} start={wf(scene, 0, 'along a fold', 0, -8)} color={VIO}>
          <div style={{ position: 'absolute', left: 30, top: 24, width: 840, fontSize: 52, fontWeight: 900, color: VIO, lineHeight: 1.2 }}>runs along a fold →<br />opens up joined</div>
          <svg width={840} height={230} style={{ position: 'absolute', left: 30, top: 200 }}>
            <rect x={200} y={30} width={200} height={150} fill={GB} stroke={INK} strokeWidth={3} />
            <rect x={400} y={30} width={200} height={150} fill={GB} stroke={INK} strokeWidth={3} />
            <line x1={400} y1={20} x2={400} y2={190} stroke={VIO} strokeWidth={6} strokeDasharray="14 9" />
          </svg>
        </Card>
        <Card x={980} y={170} w={880} h={470} start={wf(scene, 0, 'miss every', 0, -8)} color={AMB}>
          <div style={{ position: 'absolute', left: 30, top: 24, width: 820, fontSize: 52, fontWeight: 900, color: '#c9820a', lineHeight: 1.2 }}>misses every fold →<br />opens up apart</div>
          <svg width={820} height={230} style={{ position: 'absolute', left: 30, top: 200 }}>
            <rect x={140} y={30} width={170} height={150} fill={PEACH} stroke={INK} strokeWidth={3} />
            <rect x={460} y={30} width={170} height={150} fill={PEACH} stroke={INK} strokeWidth={3} />
            <line x1={385} y1={20} x2={385} y2={190} stroke={VIO} strokeWidth={6} strokeDasharray="14 9" />
          </svg>
        </Card>
      </Win>
      <Win from={L2} to={L3 + 30}>
        <Stage>
          <FPaper o={RF} top={0} right={0} left={0} bottom={0} />
          <CutLine o={RF} a={[0, 0.35]} b={[0.35, 0]} start={wf(scene, 1, 'snip')} dur={22} />
          <Star x={RF.ox + 30} y={RF.oy - 30} r={26} start={wf(scene, 1, 'corners')} />
          <Sheet id="rs" o={RS} def={D6} appear={wf(scene, 1, 'stack')} still creases={false} pieceTint={wf(scene, 1, 'stack', 0, 10)} bgTint={wf(scene, 1, 'stack', 0, 10)} />
        </Stage>
        <Label x={1150} y={300} w={700} start={wf(scene, 1, 'snip')} size={56} weight={900}>snip where the corners stack up</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Fold a napkin twice and test every kind of cut. Happy snipping!" />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sides': Sides,
  'sol1-cases': Cases,
  'sol1-open': Open,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded square with three faint candidate cuts and scissors with a "?". No answer, no numbers.
export const Thumb: React.FC = () => {
  const o: O = { ox: 150, oy: 530, s: 400 };
  const m = mp(o);
  const cand: [P, P][] = [[[0, 0.55], [1, 0.55]], [[0.4, 0], [0.4, 1]], [[0, 0.25], [1, 0.9]]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Aim the', <span key="u" style={{ color: RED }}>Scissors?</span>]}>
      <svg width={680} height={640} viewBox="0 0 680 640" style={{ overflow: 'visible' }}>
        <g transform="translate(-130 -60)">
          <FPaper o={o} top={-100} right={-100} left={-100} bottom={-100} stack={3} />
          {cand.map(([a, b], i) => {
            const A = m(a), B = m(b);
            return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={MAG} strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" opacity={0.6} />;
          })}
          <Scissors x={585} y={300} angle={192} k={1.7} open={14} />
          <circle cx={700} cy={140} r={56} fill={VIO} />
          <text x={700} y={164} textAnchor="middle" fontSize={80} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">?</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void ease;
