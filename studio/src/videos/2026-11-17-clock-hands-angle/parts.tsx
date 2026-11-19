import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-clock-hands-angle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const G7 = C.primary; // 7:m hour hand
export const V8 = C.violet; // 8:m hour hand
export const INK = C.ink;
export const MIR = C.amber; // mirror line
export const OK = C.green;
export const RED = C.red;
export const FONT = 'Nunito, sans-serif';

// ---------- clock maths: degrees clockwise from 12 ----------
export const M = 90 / 11; // the answer time, minutes after the hour
export const hourAt = (h: number, m: number) => 30 * h + m / 2;
export const minAt = (m: number) => 6 * m;
export const H7 = hourAt(7, M); // 214.09
export const H8 = hourAt(8, M); // 244.09
export const NEAR = (H7 + H8) / 2; // 229.09
export const FAR = NEAR - 180; // 49.09 = the minute hand
export const VM = 30 / 11;
export const V5 = hourAt(5, VM); // 151.36
export const V8h = hourAt(8, VM); // 241.36
export const VNEAR = (V5 + V8h) / 2; // 196.36
export const VFAR = VNEAR - 180; // 16.36
export const GHOST = 110; // a "?" minute hand pointing nowhere in particular (never the true direction)

export const rad = (t: number) => (t * Math.PI) / 180;
export const P = (cx: number, cy: number, r: number, t: number): [number, number] => [cx + r * Math.sin(rad(t)), cy - r * Math.cos(rad(t))];

/** Visibility 0..1: fades in at `start`, optionally out at `end`. */
export const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));

/** Fraction of a line (by characters) at which `word` starts: a rough "when is it said" cue. */
export const wordT = (text: string, word: string) => Math.max(0, text.indexOf(word)) / text.length;

// ---------- svg pieces (use inside <Stage>) ----------
export const arcPath = (cx: number, cy: number, r: number, t0: number, t1: number) => {
  const [x0, y0] = P(cx, cy, r, t0);
  const [x1, y1] = P(cx, cy, r, t1);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(t1 - t0) > 180 ? 1 : 0} ${t1 >= t0 ? 1 : 0} ${x1} ${y1}`;
};
export const wedgePath = (cx: number, cy: number, r: number, t0: number, t1: number) => {
  const [x0, y0] = P(cx, cy, r, t0);
  const [x1, y1] = P(cx, cy, r, t1);
  return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${Math.abs(t1 - t0) > 180 ? 1 : 0} ${t1 >= t0 ? 1 : 0} ${x1} ${y1} Z`;
};

export const Face: React.FC<{ cx: number; cy: number; r: number; ns?: number; nums?: 'all' | 'quad' | 'none'; o?: number }> = ({ cx, cy, r, ns = 52, nums = 'all', o = 1 }) => (
  <g opacity={o}>
    <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={8} />
    {Array.from({ length: 12 }, (_, i) => {
      const [x0, y0] = P(cx, cy, r * 0.93, i * 30);
      const [x1, y1] = P(cx, cy, r * 0.99, i * 30);
      return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />;
    })}
    {nums !== 'none' &&
      Array.from({ length: 12 }, (_, i) => {
        const n = i === 0 ? 12 : i;
        if (nums === 'quad' && i % 3 !== 0) return null;
        const [x, y] = P(cx, cy, r * 0.8, i * 30);
        return (
          <text key={i} x={x} y={y} fontSize={ns} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily={FONT}>
            {n}
          </text>
        );
      })}
  </g>
);

export const Hand: React.FC<{ cx: number; cy: number; len: number; t: number; color: string; w?: number; dashed?: boolean; o?: number; q?: number }> = ({ cx, cy, len, t, color, w = 12, dashed, o = 1, q }) => {
  const [x, y] = P(cx, cy, len, t);
  const [qx, qy] = P(cx, cy, len + 44, t);
  return (
    <g opacity={o}>
      <line x1={cx} y1={cy} x2={x} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? `${w * 1.6} ${w * 1.4}` : undefined} />
      {q !== undefined && (
        <text x={qx} y={qy} fontSize={q} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" fontFamily={FONT}>
          ?
        </text>
      )}
    </g>
  );
};

export const Hub: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => <circle cx={cx} cy={cy} r={14} fill={C.ink} />;

export const Arc: React.FC<{ cx: number; cy: number; r: number; t0: number; t1: number; color: string; w?: number; p?: number; dashed?: boolean; o?: number }> = ({ cx, cy, r, t0, t1, color, w = 10, p = 1, dashed, o = 1 }) =>
  p <= 0.01 ? null : <path d={arcPath(cx, cy, r, t0, t0 + (t1 - t0) * p)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '18 14' : undefined} opacity={o} />;

export const Wedge: React.FC<{ cx: number; cy: number; r: number; t0: number; t1: number; fill: string; o?: number }> = ({ cx, cy, r, t0, t1, fill, o = 1 }) => <path d={wedgePath(cx, cy, r, t0, t1)} fill={fill} opacity={o} />;

/** A full diameter through the centre at angle t (both ends on the circle), growing from the centre. */
export const Diameter: React.FC<{ cx: number; cy: number; r: number; t: number; color: string; p?: number; w?: number; dashed?: boolean; o?: number }> = ({ cx, cy, r, t, color, p = 1, w = 9, dashed = true, o = 1 }) => {
  const [x0, y0] = P(cx, cy, r * p, t);
  const [x1, y1] = P(cx, cy, r * p, t + 180);
  return p <= 0.01 ? null : <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '20 14' : undefined} opacity={o} />;
};

export const Dot: React.FC<{ x: number; y: number; r?: number; color: string; o?: number }> = ({ x, y, r = 16, color, o = 1 }) => <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={5} opacity={o} />;

export const Cross: React.FC<{ x: number; y: number; s?: number; color?: string; o?: number }> = ({ x, y, s = 22, color = RED, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={s * 1.5} fill="#fff" stroke={color} strokeWidth={5} />
    <path d={`M${x - s * 0.7} ${y - s * 0.7} L${x + s * 0.7} ${y + s * 0.7} M${x + s * 0.7} ${y - s * 0.7} L${x - s * 0.7} ${y + s * 0.7}`} stroke={color} strokeWidth={8} strokeLinecap="round" />
  </g>
);

export const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode }> = ({ x, y, color = C.ink, size = 48, anchor = 'middle', o = 1, children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} fontFamily={FONT} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
    {children}
  </text>
);

export const Arrowhead: React.FC<{ cx: number; cy: number; r: number; t: number; color: string; o?: number }> = ({ cx, cy, r, t, color, o = 1 }) => {
  const [x, y] = P(cx, cy, r, t);
  const tx = Math.cos(rad(t));
  const ty = Math.sin(rad(t));
  const nx = Math.sin(rad(t));
  const ny = -Math.cos(rad(t));
  const pts = [
    [x + tx * 26, y + ty * 26],
    [x + nx * 17, y + ny * 17],
    [x - nx * 17, y - ny * 17],
  ];
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={o} />;
};

// ---------- html pieces ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color = V8, size = 42, w, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 860, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Coloured dot + label, used as the 7:m / 8:m legend. */
export const Legend: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 54, height: 14, borderRadius: 7, background: color }} />
      {children}
    </div>
  );
};

/** Brief scale pulse around `at`. */
export const Pulse: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const s = 1 + 0.16 * Math.max(0, 1 - Math.abs(f - at - 8) / 10);
  return <span style={{ display: 'inline-block', transform: `scale(${s})`, color: s > 1.02 ? C.primary : undefined }}>{children}</span>;
};

/** Round answer badge (like ui.Answer, but the text size fits "165°"). */
export const AnswerChip: React.FC<{ x: number; y: number; value: string; start: number; chime: string; size?: number }> = ({ x, y, value, start, chime, size = 84 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={chime} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};
