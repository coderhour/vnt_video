import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-17-lights-blink-42';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const Stg = Stage;

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 52, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);


// ---------- lights ----------
export const LR = '#ff6a3d'; // red lamp (distinct from the error red)
export const LB = C.blue; // blue lamp
export const GOLD = '#f2b705';

export const Lamp: React.FC<{ x: number; y: number; color: string; r?: number; start?: number; glow?: boolean }> = ({ x, y, color, r = 56, start = 0, glow = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <Stage>
      <g opacity={p}>
        {glow && <circle cx={x} cy={y} r={r * 1.7} fill={color} opacity={0.16} />}
        <circle cx={x} cy={y} r={r} fill={color} />
        <circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.28} fill="#fff" opacity={0.55} />
        <rect x={x - r * 0.55} y={y + r * 0.95} width={r * 1.1} height={r * 0.45} rx={r * 0.12} fill="#8a91a0" />
      </g>
    </Stage>
  );
};

export type Dot = { t: number; a: number; label?: boolean };
export type Bar = { t: number; a: number; color?: string };

/** Blink timeline: axis at axisY, red row above, blue row below, gold "together" bars through both. */
export const TL: React.FC<{
  T: number; axisY: number; x0?: number; x1?: number; gap?: number; barH?: number;
  red?: Dot[]; blue?: Dot[]; gold?: Bar[]; ticks?: { t: number; a: number; text?: string }[]; faintBar?: number[]; r?: number; labelSize?: number;
}> = ({ T, axisY, x0 = 160, x1 = 1760, gap = 80, barH = 250, red = [], blue = [], gold = [], ticks = [], faintBar = [], r = 20, labelSize = 48 }) => {
  const f = useCurrentFrame();
  const X = (t: number) => x0 + (t * (x1 - x0)) / T;
  const ry = axisY - gap;
  const by = axisY + gap;
  return (
    <Stage>
      <line x1={x0 - 30} x2={x1 + 30} y1={axisY} y2={axisY} stroke="#c3c9d4" strokeWidth={6} strokeLinecap="round" />
      {faintBar.map((t) => (
        <rect key={`fb${t}`} x={X(t) - 7} y={axisY - barH / 2} width={14} height={barH} rx={7} fill="#c3c9d4" />
      ))}
      {gold.map((g) => {
        const p = ease(f, g.a, 12);
        return <rect key={`g${g.t}`} x={X(g.t) - 8} y={axisY - (barH / 2) * p} width={16} height={barH * p} rx={8} fill={g.color ?? GOLD} />;
      })}
      {ticks.map((k) => (
        <text key={`k${k.t}`} x={X(k.t)} y={axisY + barH / 2 + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} opacity={ease(f, k.a, 10)}>{k.text ?? k.t}</text>
      ))}
      {red.map((d) => {
        const p = ease(f, d.a, 8);
        return (
          <g key={`r${d.t}`} opacity={p}>
            <circle cx={X(d.t)} cy={ry} r={r * (0.6 + 0.4 * p)} fill={LR} />
            {d.label && <text x={X(d.t)} y={ry - r - 16} textAnchor="middle" fontSize={labelSize} fontWeight={800} fill={LR} stroke={C.bg} strokeWidth={10} paintOrder="stroke">{d.t}</text>}
          </g>
        );
      })}
      {blue.map((d) => {
        const p = ease(f, d.a, 8);
        return (
          <g key={`b${d.t}`} opacity={p}>
            <circle cx={X(d.t)} cy={by} r={r * (0.6 + 0.4 * p)} fill={LB} />
            {d.label && <text x={X(d.t)} y={by + r + labelSize * 0.9} textAnchor="middle" fontSize={labelSize} fontWeight={800} fill={LB} stroke={C.bg} strokeWidth={10} paintOrder="stroke">{d.t}</text>}
          </g>
        );
      })}
    </Stage>
  );
};

/** x position of time t on a timeline (same maths as TL). */
export const tx = (t: number, T: number, x0 = 160, x1 = 1760) => x0 + (t * (x1 - x0)) / T;

/** Count-chip (divisor / count strip) at its value, small so neighbours 70 px apart do not touch. */
export const NChip: React.FC<{ x: number; y: number; start: number; text: string; dimAt?: number; greyed?: boolean; hiAt?: number; hiColor?: string; badAt?: number; size?: number }> = ({ x, y, start, text, dimAt = 1e9, greyed, hiAt = 1e9, hiColor = GRN, badAt = 1e9, size = 48 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const dim = ease(f, dimAt, 10);
  const hi = ease(f, hiAt, 8) > 0.5;
  const bad = ease(f, badAt, 8) > 0.5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 14}px) scale(${0.8 + 0.2 * p})`, boxSizing: 'border-box', textAlign: 'center', background: bad ? 'rgba(239,67,67,0.14)' : hi ? hiColor : '#fff', color: bad ? ERR : hi ? '#fff' : greyed ? C.muted : C.ink, border: `4px solid ${bad ? ERR : hi ? hiColor : greyed ? '#d5d9e2' : '#c3c9d4'}`, borderRadius: 999, padding: '2px 11px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: p * (1 - 0.65 * dim) * (greyed ? 0.7 : 1), textDecoration: greyed || bad ? 'line-through' : undefined }}>
      {text}
    </div>
  );
};

/** Arc over a count strip between x1 and x2 (px) rising `h` above baseY. */
export const Arc: React.FC<{ x1: number; x2: number; baseY: number; h: number; start: number; end?: number; color?: string; label?: string; labelSize?: number }> = ({ x1, x2, baseY, h, start, end, color = VIO, label, labelSize = 48 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  const rx = (x2 - x1) / 2;
  return (
    <Stage>
      <g opacity={o}>
        <path d={`M ${x1} ${baseY} A ${rx} ${h} 0 0 1 ${x2} ${baseY}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {label && (
          <g opacity={ease(f, start + 8, 8)}>
            <rect x={(x1 + x2) / 2 - 120} y={baseY - h - 34} width={240} height={62} rx={14} fill={C.bg} />
            <text x={(x1 + x2) / 2} y={baseY - h + 14} textAnchor="middle" fontSize={labelSize} fontWeight={900} fill={color}>{label}</text>
          </g>
        )}
      </g>
    </Stage>
  );
};
