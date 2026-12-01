import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-01-heavy-neighbor-boxes';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const rd = (s: string) => `\\textcolor{${C.red}}{${s}}`;
export const gr = (s: string) => `\\textcolor{${C.green}}{${s}}`;
export const vi = (s: string) => `\\textcolor{${C.violet}}{${s}}`;
export const GREY = '#bcc5d1';

// ---------- the figure: boxes on a circle, neighbour edges ----------
export type Pt = [number, number];
export const POS5: Pt[] = [[520, 190], [758, 363], [667, 642], [373, 642], [282, 363]];
export const POS4: Pt[] = [[520, 200], [760, 440], [520, 680], [280, 440]];
const LAB5: Pt[] = [[-105, -45], [105, -10], [100, 70], [-100, 70], [-105, -10]];
const LAB4: Pt[] = [[-105, -20], [105, -20], [105, 20], [-105, 20]];

export type EdgeS = { c?: string; w?: number; o?: number; tag?: string; tagO?: number; label?: string; labelO?: number; cross?: number; dash?: boolean };
export type BoxS = { n?: number | string | null; nO?: number; ring?: number; ringC?: string; ringGrey?: number; fill?: string; o?: number; text?: string };

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

export const Figure: React.FC<{ pos?: Pt[]; edges?: EdgeS[]; boxes?: BoxS[]; labelO?: number; size?: number; numbers?: boolean }> = ({ pos = POS5, edges = [], boxes = [], labelO = 1, size = 130, numbers = true }) => {
  const n = pos.length;
  const lab = n === 5 ? LAB5 : LAB4;
  const cx = n === 5 ? 520 : 520;
  const cy = n === 5 ? 440 : 440;
  return (
    <g fontFamily={NUNITO} fontWeight={900}>
      {pos.map((p, i) => {
        const q = pos[(i + 1) % n];
        const e = edges[i] ?? {};
        return (
          <g key={`e${i}`}>
            <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.line} strokeWidth={9} strokeLinecap="round" />
            {(e.o ?? 0) > 0.01 && <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={e.c ?? C.red} strokeWidth={e.w ?? 18} strokeLinecap="round" opacity={e.o} strokeDasharray={e.dash ? '16 12' : undefined} />}
          </g>
        );
      })}
      {pos.map((p, i) => {
        const q = pos[(i + 1) % n];
        const e = edges[i] ?? {};
        const m = mid(p, q);
        const ux = m[0] - cx;
        const uy = m[1] - cy;
        const ul = Math.hypot(ux, uy);
        const lx = m[0] + (ux / ul) * 68;
        const ly = m[1] + (uy / ul) * 68;
        return (
          <g key={`t${i}`}>
            {(e.tagO ?? 0) > 0.01 && (
              <g opacity={e.tagO}>
                <rect x={m[0] - 56} y={m[1] - 30} width={112} height={60} rx={30} fill={e.c ?? C.red} />
                <text x={m[0]} y={m[1] + 2} textAnchor="middle" dominantBaseline="middle" fontSize={44} fill="#fff">{e.tag ?? '7+'}</text>
              </g>
            )}
            {(e.labelO ?? 0) > 0.01 && (
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize={50} fill={C.violet} opacity={e.labelO} stroke={C.bg} strokeWidth={8} paintOrder="stroke">
                {e.label}
              </text>
            )}
            {(e.cross ?? 0) > 0.01 && (
              <g opacity={e.cross} stroke={C.red} strokeWidth={16} strokeLinecap="round">
                <line x1={m[0] - 36} y1={m[1] - 36} x2={m[0] + 36} y2={m[1] + 36} />
                <line x1={m[0] + 36} y1={m[1] - 36} x2={m[0] - 36} y2={m[1] + 36} />
              </g>
            )}
          </g>
        );
      })}
      {pos.map((p, i) => {
        const b = boxes[i] ?? {};
        const h = size / 2;
        return (
          <g key={`b${i}`} opacity={b.o ?? 1}>
            <rect x={p[0] - h} y={p[1] - h} width={size} height={size} rx={28} fill={b.fill ?? C.card} stroke={C.line} strokeWidth={6} />
            {(b.ringGrey ?? 0) > 0.01 && (
              <g opacity={b.ringGrey}>
                <rect x={p[0] - h - 14} y={p[1] - h - 14} width={size + 28} height={size + 28} rx={38} fill="none" stroke={GREY} strokeWidth={10} strokeDasharray="14 10" />
                <g stroke={C.red} strokeWidth={14} strokeLinecap="round">
                  <line x1={p[0] - 30} y1={p[1] - 30} x2={p[0] + 30} y2={p[1] + 30} />
                  <line x1={p[0] + 30} y1={p[1] - 30} x2={p[0] - 30} y2={p[1] + 30} />
                </g>
              </g>
            )}
            {(b.ring ?? 0) > 0.01 && <rect x={p[0] - h - 14} y={p[1] - h - 14} width={size + 28} height={size + 28} rx={38} fill="none" stroke={b.ringC ?? C.violet} strokeWidth={12} opacity={b.ring} />}
            {b.n !== null && b.n !== undefined && (
              <text x={p[0]} y={p[1] + 2} textAnchor="middle" dominantBaseline="middle" fontSize={76} fill={C.ink} opacity={b.nO ?? 1}>
                {b.n}
              </text>
            )}
            {b.text && (
              <text x={p[0]} y={p[1] + 2} textAnchor="middle" dominantBaseline="middle" fontSize={48} fill={C.violet}>
                {b.text}
              </text>
            )}
            {numbers && (
              <text x={p[0] + lab[i][0]} y={p[1] + lab[i][1]} textAnchor="middle" dominantBaseline="middle" fontSize={56} fill={C.muted} opacity={labelO}>
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

// ---------- cards, text, maths ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; o?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 46, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) translateY(${(1 - ease(f, start, 14)) * 20}px)`, opacity: ease(f, start, 14) * o, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; o?: number; align?: 'center' | 'left'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, o = 1, align = 'center', children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: align === 'center' ? 'translateX(-50%)' : undefined, opacity: ease(f, start, 14) * o, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

export const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; o?: number; center?: boolean }> = ({ x, y, start, tex, size = 56, color = C.ink, o = 1, center = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)`, opacity: p * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Running-total chip, top right under the badge. */
export const Chip: React.FC<{ start: number; children: React.ReactNode; color?: string }> = ({ start, children, color = C.violet }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', right: 60, top: 112, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** A table row on the right panel: cells at fixed x offsets. */
export const TRow: React.FC<{ x: number; y: number; start: number; cols: { x: number; w: number; node: React.ReactNode }[]; head?: boolean; color?: string; size?: number }> = ({ x, y, start, cols, head, color, size = 54 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 80, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, whiteSpace: 'nowrap' }}>
      {cols.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: c.x, width: c.w, textAlign: 'center', fontSize: head ? 40 : size, fontWeight: head ? 800 : 900, color: head ? C.muted : color ?? C.ink, lineHeight: '80px' }}>
          {c.node}
        </div>
      ))}
    </div>
  );
};

export const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: p }} width={size} height={size} viewBox="0 0 60 60">
      <path d="M8 8 L52 52 M52 8 L8 52" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

export const CHOICES = ['126', '206', '276', '326', '376'];
