import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BLUE, ERRC, GRAYW, RED } from './spin';

/** A KaTeX row revealed piece by piece, each piece on its word. Layers are the full row with the other pieces phantom, so nothing shifts. */
export const EqSteps: React.FC<{ x: number; y: number; pieces: { tex: string; at: number; color?: string }[]; size?: number; end?: number; center?: boolean; o?: number }> = ({ x, y, pieces, size = 62, end, center, o = 1 }) => {
  const f = useCurrentFrame();
  const all = pieces.map((p) => p.tex).join('');
  const out = (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (out < 0.01 || f < pieces[0].at - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: out }}>
      <div style={{ visibility: 'hidden' }}>
        <Tex tex={all} size={size} />
      </div>
      {pieces.map((p, k) => {
        const v = ease(f, p.at, 10);
        if (v < 0.01) return null;
        const tex = pieces.map((q, j) => (j === k ? q.tex : `\\phantom{${q.tex}}`)).join('');
        return (
          <div key={k} style={{ position: 'absolute', left: 0, top: 0, opacity: v, transform: `translateY(${(1 - v) * 12}px)` }}>
            <Tex tex={tex} size={size} color={p.color ?? C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** Tally table: reds | colorings. */
export type TallyRow = { label: string; labelAt: number; val?: string; valAt?: number; fade?: number; fadeBack?: number; gray?: number };
export const Tally: React.FC<{ x: number; y: number; rows: TallyRow[]; start: number; end?: number; w?: number; size?: number; pitch?: number; o?: number }> = ({ x, y, rows, start, end, w = 540, size = 54, pitch = 80, o = 1 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
      <div style={{ display: 'flex', fontSize: size * 0.74, fontWeight: 800, color: C.muted, height: pitch * 0.9, alignItems: 'center', borderBottom: `3px solid ${C.line}` }}>
        <div style={{ width: 170 }}>reds</div>
        <div>colorings</div>
      </div>
      {rows.map((r, i) => {
        const l = ease(f, r.labelAt, 10);
        const v = r.valAt === undefined ? 0 : ease(f, r.valAt, 10);
        const fd = r.fade === undefined ? 1 : 1 - 0.85 * ease(f, r.fade, 12) + (r.fadeBack === undefined ? 0 : 0.85 * ease(f, r.fadeBack, 12));
        const g = r.gray === undefined ? 1 : 1 - 0.65 * ease(f, r.gray, 12);
        return (
          <div key={i} style={{ display: 'flex', height: pitch, alignItems: 'center', fontSize: size, fontWeight: 900, opacity: fd * g }}>
            <div style={{ width: 170, opacity: l, color: C.violet }}>{r.label}</div>
            <div style={{ opacity: v, transform: `translateX(${(1 - v) * -10}px)` }}>{r.val ?? ''}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the count chain: row of 1 ... row of 7 ----------
export const BW = 240, BH = 190, BG = 12, BX0 = 60, BY = 520;
export const boxX = (n: number) => BX0 + (n - 1) * (BW + BG);
export type ChainBox = { n: number; labelAt: number; val?: number; valAt?: number; ring?: string; ringAt?: number; ringEnd?: number; minis?: { s: string; at: number }[]; extra?: { s: string; at: number } };
const Mini: React.FC<{ s: string; x: number; y: number; q?: number; o?: number }> = ({ s, x, y, q = 34, o = 1 }) => (
  <g opacity={o}>
    {[...s].map((c, i) => (
      <rect key={i} x={x + i * (q + 3)} y={y} width={q} height={q} rx={6} fill={c === 'R' ? RED : BLUE} />
    ))}
  </g>
);
export const Chain: React.FC<{ boxes: ChainBox[]; start?: number; end?: number }> = ({ boxes, start = -1, end }) => {
  const f = useCurrentFrame();
  const a = (start < 0 ? 1 : ease(f, start, 12)) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (a < 0.01) return null;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: a }}>
      {boxes.map((b) => {
        const x = boxX(b.n);
        const l = b.labelAt < 0 ? 1 : ease(f, b.labelAt, 10);
        if (l < 0.01) return null;
        const v = b.valAt === undefined ? (b.val !== undefined ? 1 : 0) : ease(f, b.valAt, 10);
        const rg = b.ring ? (b.ringAt === undefined ? 1 : ease(f, b.ringAt, 8)) * (b.ringEnd === undefined ? 1 : 1 - ease(f, b.ringEnd, 10)) : 0;
        return (
          <g key={b.n} opacity={l}>
            <rect x={x} y={BY} width={BW} height={BH} rx={26} fill={C.card} stroke={b.val !== undefined && v > 0.5 ? C.violet : C.line} strokeWidth={b.val !== undefined && v > 0.5 ? 4 : 4} strokeDasharray={b.val === undefined ? '12 10' : undefined} />
            <text x={x + BW / 2} y={BY + 48} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>row of {b.n}</text>
            {b.val !== undefined && (
              <text x={x + BW / 2} y={BY + 122} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.ink} opacity={v} style={{ transform: `translateY(${(1 - v) * 10}px)` }}>
                {b.val}
              </text>
            )}
            {b.minis && (() => {
              const q = b.minis.length === 3 ? 28 : 36;
              const pw = (m: string) => m.length * (q + 3);
              const tot = b.minis.reduce((t, m) => t + pw(m.s), 0) + (b.minis.length - 1) * 14;
              let px = x + (BW - tot) / 2;
              return b.minis.map((m, k) => {
                const o = ease(f, m.at, 10);
                const el = <Mini key={k} s={m.s} x={px} y={BY + BH - 52} q={q} o={o} />;
                px += pw(m.s) + 14;
                return el;
              });
            })()}
            {b.extra && (() => {
              const o = ease(f, b.extra.at, 10);
              const ex = x + BW - 100, ey = BY - 46;
              return (
                <g opacity={o}>
                  <Mini s={b.extra.s} x={ex} y={ey} q={34} />
                  <line x1={ex - 8} y1={ey + 17} x2={ex + 78} y2={ey + 17} stroke={ERRC} strokeWidth={7} strokeLinecap="round" />
                </g>
              );
            })()}
            {rg > 0.01 && <rect x={x - 8} y={BY - 8} width={BW + 16} height={BH + 16} rx={32} fill="none" stroke={b.ring} strokeWidth={9} opacity={rg} />}
          </g>
        );
      })}
    </svg>
  );
};

/** Two arcs from the tops of boxes a and b into the top of box c. */
export const SumArcs: React.FC<{ a: number; b: number; c: number; start: number; end?: number }> = ({ a, b, c, start, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p < 0.01) return null;
  const y = BY - 6, cx = boxX(c) + BW / 2;
  const arc = (n: number) => {
    const x = boxX(n) + BW / 2;
    return `M ${x} ${y} C ${x} ${y - 90}, ${cx} ${y - 90}, ${cx} ${y}`;
  };
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <path d={arc(a)} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" />
      <path d={arc(b)} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" />
      <path d={`M ${cx - 16} ${y - 20} L ${cx} ${y} L ${cx + 16} ${y - 20}`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- small drawn props ----------
export const Pot: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g>
    <path d={`M ${x - 80} ${y - 20} L ${x - 66} ${y + 110} Q ${x} ${y + 134} ${x + 66} ${y + 110} L ${x + 80} ${y - 20} Z`} fill="#d7dbe3" />
    <ellipse cx={x} cy={y - 20} rx={80} ry={24} fill="#eef0f4" stroke="#c4cad6" strokeWidth={4} />
    <ellipse cx={x} cy={y - 20} rx={64} ry={17} fill={color} />
  </g>
);

/** Paint brush with its tip at (x, y). */
export const Brush: React.FC<{ x: number; y: number; color: string; o?: number }> = ({ x, y, color, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(38)`} opacity={o}>
    <path d="M 0 0 L -9 -34 L 9 -34 Z" fill={color} />
    <rect x={-10} y={-62} width={20} height={30} rx={3} fill="#b8bec9" />
    <rect x={-8} y={-190} width={16} height={130} rx={8} fill="#c58b4f" />
  </g>
);

export const Scissors: React.FC<{ x: number; y: number; open: number; rot?: number; o?: number }> = ({ x, y, open, rot = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <g transform={`rotate(${-open})`}>
      <path d="M 0 0 L 100 -9 L 100 9 Z" fill="#9aa3b2" />
      <circle cx={-34} cy={-22} r={20} fill="none" stroke={C.violet} strokeWidth={9} />
    </g>
    <g transform={`rotate(${open})`}>
      <path d="M 0 0 L 100 -9 L 100 9 Z" fill="#c4cad6" />
      <circle cx={-34} cy={22} r={20} fill="none" stroke={C.violet} strokeWidth={9} />
    </g>
    <circle r={7} fill={C.ink} />
  </g>
);

/** "does not turn": a curved arrow with a slash. */
export const NoTurn: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={52} fill="#fff" stroke={C.line} strokeWidth={4} />
    <path d="M -26 -8 A 28 28 0 1 1 -8 26" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    <path d="M -38 -12 L -22 -26 L -14 -4 Z" fill={C.ink} />
    <path d="M -40 40 L 40 -40" stroke={ERRC} strokeWidth={10} strokeLinecap="round" />
  </g>
);

/** Strip of tape across a point. */
export const Tape: React.FC<{ x: number; y: number; rot: number; o?: number; len?: number }> = ({ x, y, rot, o = 1, len = 130 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-len / 2} y={-19} width={len} height={38} rx={4} fill="#f3d27a" opacity={0.92} />
    <rect x={-len / 2} y={-19} width={len} height={38} rx={4} fill="none" stroke="#d6a93a" strokeWidth={3} />
  </g>
);

export const Lock: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={36} fill="#fff" />
    <path d="M -13 -4 V -12 a13 13 0 0 1 26 0 V -4" stroke={ERRC} strokeWidth={7} fill="none" />
    <rect x={-20} y={-6} width={40} height={30} rx={7} fill={ERRC} />
  </g>
);

export const CheckDot: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 30, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={C.green} />
    <path d={`M ${x - r * 0.5} ${y + r * 0.02} L ${x - r * 0.12} ${y + r * 0.4} L ${x + r * 0.52} ${y - r * 0.38}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export { range, GRAYW };
