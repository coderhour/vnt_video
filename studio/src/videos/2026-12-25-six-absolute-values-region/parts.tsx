import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-six-absolute-values-region';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const PUR = '#7b61ff';
export const GRN = '#0cc281';
export const RED = '#ef4343';
export const DARK = '#0a7a52';
export const FILL = 'rgba(12,194,129,0.30)';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 960, align = 'left' }) => {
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

export const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Answer badge "E 16" with a chime; start = the END of the line so the chime never covers the number. */
export const Badge: React.FC<{ x: number; y: number; start: number; letter: string; value: string }> = ({ x, y, start, letter, value }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 190, top: y - 80, width: 380, height: 160, borderRadius: 80, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {letter && <span style={{ background: '#fff', color: C.green, borderRadius: '50%', width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>}
          {value}
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- the inequality
export const P1 = '\\left|\\,|x|-|y|\\,\\right|';
export const P2 = '\\left|\\,|x|+|y|-6\\,\\right|';
export const AM = '\\textcolor{#f59f0a}{\\boldsymbol{';
export const Eq: React.FC<{ x: number; y: number; size?: number; c1?: string; c2?: string; pulse?: number; o?: number; p2?: string; rhs?: string }> = ({ x, y, size = 56, c1 = C.ink, c2 = C.ink, pulse = 0, o = 1, p2 = P2, rhs = '2' }) => {
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.18, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={P1} size={size} color={c1} />
      <Tex tex="+" size={size} />
      <Tex tex={p2} size={size} color={c2} />
      <span style={{ display: 'inline-block', transform: `scale(${1 + pulse * 0.28})`, transformOrigin: 'left center', color: pulse > 0 ? C.amber : C.ink }}>
        <Tex tex={`\\le ${rhs}`} size={size} />
      </span>
    </div>
  );
};

export const CHOICES = ['2', '4', '8', '12', '16'];
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 48 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap' }}>
    {CHOICES.map((c, i) => (
      <div key={i} style={{ background: '#fff', border: `4px solid ${C.line}`, borderRadius: 18, padding: '4px 20px', display: 'flex', gap: 10, alignItems: 'center', fontSize: size, fontWeight: 900 }}>
        <span style={{ color: C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>{c}
      </div>
    ))}
  </div>
);

/** The question card text (right panel); marks = frames when area / piece 1 / piece 2 / ≤ 2 light up. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; choices?: boolean }> = ({ x, y, w, size = 46, marks = [NEVER, NEVER, NEVER, NEVER], choices = true }) => {
  const f = useCurrentFrame();
  const pulse = marks[3] < NEVER ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - marks[3]) / 40)) * Math.PI)) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', height: choices ? size * 8.7 : size * 6.3, fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        What is the <Mark on={marks[0]}>area</Mark> of the region of points <Tex tex="(x,\,y)" size={size} /> with
      </div>
      <Eq x={x + 30} y={y + size * 3.9} size={size + 8} c1={f >= marks[1] ? PUR : C.ink} c2={f >= marks[2] ? GRN : C.ink} pulse={pulse} />
      {choices && <ChoiceRow x={x + 30} y={y + size * 6.6} size={size + 2} />}
    </>
  );
};

// ---------------------------------------------------------------- figures
export type M = (x: number, y: number) => [number, number];
export const F: M = (x, y) => [450 + 58 * x, 492 - 58 * y]; // full plane
export const Q: M = (x, y) => [130 + 112 * x, 790 - 112 * y]; // top right quarter
export const SQ: [number, number, number, number][] = [[2, 2, 4, 4], [-4, 2, -2, 4], [-4, -4, -2, -2], [2, -4, 4, -2]]; // TR, TL, BL, BR

const pts = (m: M, p: number[][]) => p.map((a) => m(a[0], a[1]).join(',')).join(' ');
export const Poly: React.FC<{ m: M; p: number[][]; fill?: string; stroke?: string; sw?: number; o?: number; dash?: string }> = ({ m, p, fill = 'none', stroke = 'none', sw = 5, o = 1, dash }) =>
  o <= 0 ? null : <polygon points={pts(m, p)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;
export const Rect: React.FC<{ m: M; r: number[]; fill?: string; stroke?: string; sw?: number; o?: number; dash?: string }> = ({ m, r, ...rest }) => <Poly m={m} p={[[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]} {...rest} />;
export const Ln: React.FC<{ m: M; a: number[]; b: number[]; color?: string; w?: number; prog?: number; o?: number; dash?: string }> = ({ m, a, b, color = C.ink, w = 8, prog = 1, o = 1, dash }) => {
  if (prog <= 0 || o <= 0) return null;
  const p = m(a[0], a[1]), q = m(a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog);
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
export const Dot: React.FC<{ m: M; x: number; y: number; r?: number; color?: string; o?: number }> = ({ m, x, y, r = 14, color = C.ink, o = 1 }) => {
  const [cx, cy] = m(x, y);
  return o <= 0 ? null : <circle cx={cx} cy={cy} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};
export const Txt: React.FC<{ m: M; x: number; y: number; dx?: number; dy?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode }> = ({ m, x, y, dx = 0, dy = 0, size = 48, color = C.ink, anchor = 'middle', o = 1, children }) => {
  const [cx, cy] = m(x, y);
  return o <= 0 ? null : <text x={cx + dx} y={cy + dy} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={o} stroke="#fff" strokeWidth={6} paintOrder="stroke">{children}</text>;
};

/** Full plane, axes -6..6. `labels` = positive values labelled on both axes (both signs); ±6 always. */
export const Plane: React.FC<{ m?: M; labels?: number[]; fs?: number; o?: number }> = ({ m = F, labels = [], fs = 48, o = 1 }) => {
  const s = m(1, 0)[0] - m(0, 0)[0];
  const [ox, oy] = m(0, 0);
  const L = 6 * s;
  const big = fs > 0;
  const vals = [6, ...labels];
  return (
    <g opacity={o}>
      <line x1={ox - L} y1={oy} x2={ox + L} y2={oy} stroke={C.ink} strokeWidth={big ? 5 : 3} />
      <line x1={ox} y1={oy - L} x2={ox} y2={oy + L} stroke={C.ink} strokeWidth={big ? 5 : 3} />
      <polygon points={`${ox + L + (big ? 16 : 6)},${oy} ${ox + L - 4},${oy - (big ? 9 : 4)} ${ox + L - 4},${oy + (big ? 9 : 4)}`} fill={C.ink} />
      <polygon points={`${ox},${oy - L - (big ? 16 : 6)} ${ox - (big ? 9 : 4)},${oy - L + 4} ${ox + (big ? 9 : 4)},${oy - L + 4}`} fill={C.ink} />
      {big && [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, -6].map((k) => (
        <g key={k} stroke={C.muted} strokeWidth={3}>
          <line x1={ox + k * s} y1={oy - 8} x2={ox + k * s} y2={oy + 8} />
          <line x1={ox - 8} y1={oy - k * s} x2={ox + 8} y2={oy - k * s} />
        </g>
      ))}
      {big && vals.flatMap((v) => [v, -v]).map((v) => (
        <g key={v} fontSize={fs} fontWeight={900} fill={C.muted}>
          <text x={ox + v * s} y={oy + 52} textAnchor="middle" stroke={C.bg} strokeWidth={6} paintOrder="stroke">{v < 0 ? `−${-v}` : v}</text>
          <text x={ox + 18} y={oy - v * s + (v === 6 ? 46 : v === -6 ? -10 : 16)} textAnchor="start" stroke={C.bg} strokeWidth={6} paintOrder="stroke">{v < 0 ? `−${-v}` : v}</text>
        </g>
      ))}
    </g>
  );
};

/** Quarter figure axes (x, y from 0 to 6); xl / yl = [value, start frame] labels (6 is always on). */
export const QAxes: React.FC<{ xl?: [number, number][]; yl?: [number, number][]; o?: number }> = ({ xl = [], yl = [], o = 1 }) => {
  const f = useCurrentFrame();
  const [ox, oy] = Q(0, 0);
  return (
    <g opacity={o}>
      <rect x={ox - 60} y={104} width={800} height={760} fill="none" />
      <line x1={ox} y1={oy} x2={Q(6.3, 0)[0]} y2={oy} stroke={C.ink} strokeWidth={5} />
      <line x1={ox} y1={oy} x2={ox} y2={Q(0, 6)[1] - 6} stroke={C.ink} strokeWidth={5} />
      {[1, 2, 3, 4, 5, 6].map((k) => (
        <g key={k} stroke={C.muted} strokeWidth={3}>
          <line x1={Q(k, 0)[0]} y1={oy - 8} x2={Q(k, 0)[0]} y2={oy + 8} />
          <line x1={ox - 8} y1={Q(0, k)[1]} x2={ox + 8} y2={Q(0, k)[1]} />
        </g>
      ))}
      {([[6, 0], ...xl] as [number, number][]).map(([v, t]) => (
        <text key={'x' + v} x={Q(v, 0)[0]} y={oy + 54} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.muted} opacity={ease(f, t, 8)}>{v}</text>
      ))}
      {([[6, 0], ...yl] as [number, number][]).map(([v, t]) => (
        <text key={'y' + v} x={ox - 18} y={Q(0, v)[1] + (v === 6 ? 40 : 16)} textAnchor="end" fontSize={48} fontWeight={900} fill={C.muted} opacity={ease(f, t, 8)}>{v}</text>
      ))}
    </g>
  );
};

export const WEDGE: Record<string, number[][]> = { right: [[3, 3], [6, 6], [6, 0]], top: [[3, 3], [6, 6], [0, 6]], left: [[3, 3], [0, 6], [0, 0]], bottom: [[3, 3], [0, 0], [6, 0]] };
export const TRI: Record<string, number[][]> = { right: [[3, 3], [4, 4], [4, 2]], top: [[3, 3], [4, 4], [2, 4]], left: [[3, 3], [2, 4], [2, 2]], bottom: [[3, 3], [2, 2], [4, 2]] };
export const WC: Record<string, string> = { right: '#f59f0a', top: '#3c83f6', left: '#e056a0', bottom: '#14b8c4' };
export const WLAB: Record<string, [number, number]> = { right: [5, 3], top: [3, 5], left: [1, 3], bottom: [3, 1] };
