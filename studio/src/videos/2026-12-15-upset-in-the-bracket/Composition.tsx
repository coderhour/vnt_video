import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-15-upset-in-the-bracket';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const LINE = '#adb5bd';
const GREY = '#c4cad2';
const ERR = C.red;
const OK = C.green;
const AMB = '#f59e0b';
const MCOL: Record<string, string> = { M1: C.primary, M2: C.violet, M3: '#3b82f6', M4: AMB };

type P2 = [number, number];
const lerp2 = (a: P2, b: P2, p: number): P2 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- bracket geometry ----------
const SX = 160;
const SY = (i: number) => 140 + 82 * i;
const slotPos = (i: number): P2 => [SX, SY(i)];
const J1: P2[] = [[380, 181], [380, 345], [380, 509], [380, 673]];
const J2: P2[] = [[580, 263], [580, 591]];
const J3: P2 = [780, 427];
const CH: P2 = [960, 427];

// ---------- generic helpers ----------
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -99, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o <= 0.002) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.violet, size = 44, c, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const X: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; strike?: number; c?: boolean }> = ({ x, y, tex, size = 60, start, end, color = C.ink, strike, c }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.002) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 16}px)` }}>
      <div style={{ position: 'relative', display: 'inline-block', opacity: sp > 0 ? 1 - 0.55 * sp : 1 }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, width: `calc(${sp * 100}% + 20px)`, background: ERR, borderRadius: 5, transform: 'rotate(-2deg)' }} />}
      </div>
    </div>
  );
};

const W: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; c?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.ink, weight = 800, c, strike, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.002) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o * (sp > 0 ? 0.6 : 1), transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      <span style={{ position: 'relative' }}>
        {children}
        {sp > 0 && <span style={{ position: 'absolute', left: -8, top: '52%', height: 8, width: `calc(${sp * 100}% + 16px)`, background: ERR, borderRadius: 4 }} />}
      </span>
    </div>
  );
};

const Stamp: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p}) rotate(-5deg)`, transformOrigin: 'left center', border: `8px solid ${color}`, color, borderRadius: 24, padding: '4px 30px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.9)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- chips, marks, icons (SVG, full-frame) ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
    {children}
  </svg>
);

const Chip: React.FC<{ x: number; y: number; id: string; o?: number; s?: number; blank?: boolean }> = ({ x, y, id, o = 1, s = 1, blank }) => {
  const m = !blank && id.startsWith('M');
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle r={34} fill={m ? MCOL[id] : GREY} stroke="#fff" strokeWidth={4} />
      {!blank && (
        <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={m ? 48 : 40} fontWeight={900} fill="#fff">
          {m ? id.slice(1) : 'N'}
        </text>
      )}
    </g>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (p <= 0) return null;
  const h = (size / 2) * p;
  return (
    <g stroke={ERR} strokeWidth={13} strokeLinecap="round">
      <line x1={x - h} y1={y - h} x2={x + h} y2={y + h} />
      <line x1={x + h} y1={y - h} x2={x - h} y2={y + h} />
    </g>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const k = size / 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={p}>
      <circle r={30} fill={OK} />
      <path d="M-14 1 L-4 11 L15 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Trophy: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={AMB} stroke={AMB}>
    <path d="M-24 -30 H24 V-6 A24 24 0 0 1 -24 -6 Z" stroke="none" />
    <path d="M-24 -22 H-38 V-14 A16 16 0 0 0 -22 4" fill="none" strokeWidth={6} />
    <path d="M24 -22 H38 V-14 A16 16 0 0 1 22 4" fill="none" strokeWidth={6} />
    <rect x={-5} y={14} width={10} height={16} stroke="none" />
    <rect x={-20} y={30} width={40} height={9} rx={3} stroke="none" />
  </g>
);

const Die: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={-50} y={-50} width={100} height={100} rx={20} fill="#fff" stroke={C.ink} strokeWidth={6} />
    {[[-24, -24], [24, -24], [0, 0], [-24, 24], [24, 24]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={9} fill={C.ink} />)}
  </g>
);

// ---------- the bracket ----------
type ChipSpec = { slot: number; id: string; t?: number; end?: number; from?: P2; dur?: number; blank?: number; glow?: [number, number, string] };
type Play = { w: number; t: number; upset?: boolean } | null;
type Plays = { r1?: Play[]; r2?: Play[]; f?: Play };
type Ring = { slot: number; color: string; t: number; end?: number };
type Rules = 'main' | 'var';

const beats = (a: string, b: string, rules: Rules): boolean => {
  if (rules === 'var') {
    if (a === 'N') return b === 'N';
    if (b === 'N') return true;
    return { M1: 'M2', M2: 'M3', M3: 'M1' }[a] === b;
  }
  if (a === 'N') return b === 'N';
  if (b === 'N') return true;
  if (a === 'M4' && b === 'M1') return true;
  if (a === 'M1' && b === 'M4') return false;
  return Number(a[1]) < Number(b[1]);
};

const Bracket: React.FC<{
  chips: ChipSpec[];
  plays?: Plays;
  rules?: Rules;
  halves?: number;
  rings?: Ring[];
  trophy?: boolean;
  labelsAt?: number;
  /** shift the whole bracket down (screen px): halves need room under the chapter pill */
  dy?: number;
  children?: React.ReactNode;
}> = ({ chips, plays = {}, rules = 'main', halves, rings = [], trophy = true, labelsAt = -99, dy = halves === undefined ? 0 : 40, children }) => {
  const f = useCurrentFrame();
  const occ: Record<number, string> = {};
  chips.filter((c) => c.end === undefined).forEach((c) => (occ[c.slot] = c.id));
  const idOf = (s: number) => occ[s] ?? 'N';

  // build the match tree
  type Node = { round: 1 | 2 | 3; k: number; cont: [number, number]; play: NonNullable<Play>; at: P2 };
  const nodes: Node[] = [];
  const w1: (number | null)[] = [];
  range(4).forEach((k) => {
    const p = plays.r1?.[k];
    w1[k] = p ? p.w : null;
    if (p) nodes.push({ round: 1, k, cont: [2 * k, 2 * k + 1], play: p, at: J1[k] });
  });
  const w2: (number | null)[] = [];
  range(2).forEach((k) => {
    const p = plays.r2?.[k];
    const a = w1[2 * k];
    const b = w1[2 * k + 1];
    w2[k] = null;
    if (p && a !== null && b !== null) {
      w2[k] = p.w;
      nodes.push({ round: 2, k, cont: [a, b], play: p, at: J2[k] });
    }
  });
  if (plays.f && w2[0] !== null && w2[1] !== null) nodes.push({ round: 3, k: 0, cont: [w2[0], w2[1]], play: plays.f, at: CH });
  nodes.forEach((n) => {
    if (!n.cont.includes(n.play.w)) throw new Error(`bad winner ${n.play.w} in round ${n.round} node ${n.k}`);
    const lose = n.cont[0] === n.play.w ? n.cont[1] : n.cont[0];
    if (!beats(idOf(n.play.w), idOf(lose), rules)) throw new Error(`illegal result: ${idOf(n.play.w)} beats ${idOf(lose)} (round ${n.round})`);
  });

  const hp = halves === undefined ? 0 : ease(f, halves, 14);
  const lab = ease(f, labelsAt, 12);
  return (
    <Svg>
      <g transform={`translate(0 ${dy})`}>
      {hp > 0 && (
        <g opacity={hp}>
          <rect x={96} y={99} width={548} height={328} rx={24} fill="rgba(12,194,129,0.09)" />
          <rect x={96} y={427} width={548} height={328} rx={24} fill="rgba(123,97,255,0.09)" />
          <text x={632} y={412} textAnchor="end" fontSize={44} fontWeight={900} fill={C.primary}>Half A</text>
          <text x={632} y={740} textAnchor="end" fontSize={44} fontWeight={900} fill={C.violet}>Half B</text>
        </g>
      )}
      <g fill="none" stroke={LINE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        {range(4).map((k) => (
          <path key={k} d={`M${SX + 36} ${SY(2 * k)} H380 V${SY(2 * k + 1)} H${SX + 36}`} />
        ))}
        {J1.map((j, k) => <path key={k} d={`M380 ${j[1]} H580`} />)}
        {J2.map((j, k) => <path key={k} d={`M580 ${J1[2 * k][1]} V${J1[2 * k + 1][1]} M580 ${j[1]} H780`} />)}
        <path d="M780 263 V591 M780 427 H885" />
      </g>
      <rect x={885} y={377} width={150} height={100} rx={20} fill="#fff" stroke={LINE} strokeWidth={6} />
      {trophy && <Trophy x={960} y={420} s={1.15} o={0.35} />}
      {range(8).map((i) => <circle key={i} cx={SX} cy={SY(i)} r={34} fill="#fff" stroke={GREY} strokeWidth={4} strokeDasharray="8 8" />)}
      {lab > 0 && (
        <g opacity={lab} fontSize={40} fontWeight={800} fill={C.muted} textAnchor="middle">
          <text x={330} y={800}>Quarterfinal</text>
          <text x={605} y={800}>Semifinal</text>
          <text x={780} y={800}>Final</text>
        </g>
      )}
      {rings.map((r, i) => {
        const o = ease(f, r.t, 10) * (r.end === undefined ? 1 : 1 - ease(f, r.end, 10));
        if (o <= 0.01) return null;
        return <circle key={i} cx={SX} cy={SY(r.slot)} r={46} fill="none" stroke={r.color} strokeWidth={7} opacity={o * (0.75 + 0.25 * Math.sin(f / 5))} />;
      })}
      {chips.map((c, i) => {
        const start = slotPos(c.slot);
        const dur = c.dur ?? 18;
        let pos: P2 = start;
        let op = 1;
        let sc = 1;
        if (c.t !== undefined) {
          const p = ease(f, c.t, c.from ? dur : 10);
          if (c.from) {
            pos = lerp2([c.from[0], c.from[1] - dy], start, p);
            op = ease(f, c.t, 6);
          } else {
            op = p;
            sc = 0.7 + 0.3 * p;
          }
        }
        if (c.end !== undefined) op *= 1 - ease(f, c.end, 10);
        let lossT: number | undefined;
        let prev: P2 = start;
        if (c.end === undefined) {
          nodes
            .filter((n) => n.cont.includes(c.slot))
            .sort((a, b) => a.play.t - b.play.t)
            .forEach((n) => {
              if (n.play.w === c.slot) {
                const p = ease(f, n.play.t, 14);
                pos = lerp2(prev, n.at, p);
                if (p >= 1) prev = n.at;
              } else lossT = n.play.t;
            });
        }
        if (lossT !== undefined) op *= 1 - 0.7 * ease(f, lossT, 12);
        if (op <= 0.01) return null;
        const blank = c.blank !== undefined && f < c.blank;
        return (
          <g key={i}>
            {c.glow && (() => {
              const g = ease(f, c.glow[0], 10) * (1 - ease(f, c.glow[1], 10));
              return g > 0.01 ? <circle cx={pos[0]} cy={pos[1]} r={50 + 4 * Math.sin(f / 4)} fill="none" stroke={c.glow[2]} strokeWidth={9} opacity={g * op} /> : null;
            })()}
            <Chip x={pos[0]} y={pos[1]} id={c.id} o={op} s={sc} blank={blank} />
          </g>
        );
      })}
      {nodes.filter((n) => n.play.upset).map((n, i) => {
        const t = f - n.play.t - 8;
        if (t < 0 || t > 40) return null;
        const p = t / 40;
        return (
          <g key={i}>
            <circle cx={n.at[0]} cy={n.at[1]} r={34 + 70 * p} fill="none" stroke={ERR} strokeWidth={10 * (1 - p) + 2} opacity={1 - p} />
            <text x={n.at[0]} y={n.at[1] - 56 - 20 * p} textAnchor="middle" fontSize={44} fontWeight={900} fill={ERR} opacity={1 - p * p}>upset!</text>
          </g>
        );
      })}
      {children}
      </g>
    </Svg>
  );
};

// ---------- beat chart ----------
type Arrow = { a: number; b: number; t: number; red?: boolean; bend?: number; o?: number; th?: number };
type Glow = { n: number; t: number; end?: number; color: string };
type Nodes = Record<number, P2>;
const DIAMOND: Nodes = { 1: [1470, 190], 2: [1760, 450], 3: [1470, 710], 4: [1180, 450] };
const RC = 42.5;

const Chart: React.FC<{ nodes: Nodes; arrows: Arrow[]; glows?: Glow[]; start?: number; label?: { x: number; y: number; t: number }; chipO?: (n: number) => number }> = ({ nodes, arrows, glows = [], start = -99, label, chipO = () => 1 }) => {
  const f = useCurrentFrame();
  const unit = (x: number, y: number): P2 => {
    const m = Math.hypot(x, y) || 1;
    return [x / m, y / m];
  };
  return (
    <Svg>
      {arrows.map((a, i) => {
        const p = ease(f, a.t, 22);
        if (p <= 0) return null;
        const pa = nodes[a.a];
        const pb = nodes[a.b];
        const dx = pb[0] - pa[0];
        const dy = pb[1] - pa[1];
        const len = Math.hypot(dx, dy);
        const bend = a.bend ?? 0;
        const cx = (pa[0] + pb[0]) / 2 + (-dy / len) * bend;
        const cy = (pa[1] + pb[1]) / 2 + (dx / len) * bend;
        const u0 = unit(cx - pa[0], cy - pa[1]);
        const u1 = unit(pb[0] - cx, pb[1] - cy);
        const S: P2 = [pa[0] + u0[0] * (RC + 8), pa[1] + u0[1] * (RC + 8)];
        const T: P2 = [pb[0] - u1[0] * (RC + 8), pb[1] - u1[1] * (RC + 8)];
        const E: P2 = [T[0] - u1[0] * 24, T[1] - u1[1] * 24];
        const n: P2 = [-u1[1], u1[0]];
        const col = a.red ? ERR : '#555b66';
        const th = a.th ?? (a.red ? 11 : 7);
        const o = a.o ?? 1;
        return (
          <g key={i} opacity={o}>
            <path d={`M${S[0]} ${S[1]} Q${cx} ${cy} ${E[0]} ${E[1]}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={col} strokeWidth={th} strokeLinecap="round" />
            {p > 0.85 && <polygon points={`${T[0]},${T[1]} ${E[0] + n[0] * (th + 8)},${E[1] + n[1] * (th + 8)} ${E[0] - n[0] * (th + 8)},${E[1] - n[1] * (th + 8)}`} fill={col} />}
          </g>
        );
      })}
      {glows.map((g, i) => {
        const o = ease(f, g.t, 10) * (g.end === undefined ? 1 : 1 - ease(f, g.end, 10));
        if (o <= 0.01) return null;
        const p = nodes[g.n];
        return <circle key={i} cx={p[0]} cy={p[1]} r={62 + 5 * Math.sin(f / 4)} fill="none" stroke={g.color} strokeWidth={9} opacity={o} />;
      })}
      {Object.entries(nodes).map(([n, p]) => (
        <Chip key={n} x={p[0]} y={p[1]} id={`M${n}`} s={1.25} o={ease(f, start, 12) * chipO(Number(n))} />
      ))}
      {label && (
        <text x={label.x} y={label.y} textAnchor="end" fontSize={44} fontWeight={900} fill={ERR} opacity={ease(f, label.t, 12)}>upset</text>
      )}
    </Svg>
  );
};

const arrowsFull = (t: number[], extra?: Partial<Arrow>): Arrow[] => [
  { a: 1, b: 2, t: t[0], ...extra },
  { a: 1, b: 3, t: t[1], bend: 60, ...extra },
  { a: 2, b: 3, t: t[2], ...extra },
  { a: 2, b: 4, t: t[3], bend: 60, ...extra },
  { a: 3, b: 4, t: t[4], ...extra },
  { a: 4, b: 1, t: t[5], red: true, ...extra },
];

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; start: number; hl?: number[]; cstarts: number[]; cw?: number; cy?: number }> = ({ x, y, w, start, hl, cstarts, cw = 250, cy = 610 }) => {
  const f = useCurrentFrame();
  const lines: [string, string?][] = [
    ['8 players, 3 rounds'],
    ['Spots drawn at random'],
    ['4 masters (1 to 4) + 4 novices'],
    ['A master beats a novice. Of two masters, the smaller wins.'],
    ['Except: master 4 beats master 1', ERR],
    ['P(master 4 wins) = ?', C.violet],
  ];
  const fr = ['\\dfrac{1}{35}', '\\dfrac{2}{35}', '\\dfrac{8}{105}', '\\dfrac{3}{35}', '\\dfrac{4}{35}'];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 18px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: 4, ...fadeUp(f, start, 14) }}>
        {lines.map(([t, col], i) => {
          // highlight the row while its narration line is read (hl[i] .. hl[i + 1])
          const h = hl ? ease(f, hl[i], 8) * (1 - ease(f, hl[i + 1] ?? 1e9, 8)) : 0;
          return (
            <div key={i} style={{ fontSize: 48, fontWeight: i >= 4 ? 900 : 700, color: col ?? C.ink, lineHeight: 1.2, padding: '3px 12px', borderRadius: 14, background: `rgba(12,194,129,${0.16 * h})` }}>{t}</div>
          );
        })}
      </div>
      {fr.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * cw, top: cy, ...fadeUp(f, cstarts[i], 10), background: C.card, borderRadius: 18, padding: '6px 10px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 8, width: cw - 12, boxSizing: 'border-box', justifyContent: 'center' }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={48} />
        </div>
      ))}
    </>
  );
};

// ---------- scenes ----------
const QSLOTS = ['N', 'M3', 'N', 'M1', 'M4', 'N', 'M2', 'N'];

const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bracket chips={[]} labelsAt={0} />
      <Chart nodes={DIAMOND} start={0} arrows={[{ a: 2, b: 4, t: l(0, 0.25), red: true, th: 9 }, { a: 3, b: 4, t: l(0, 0.42), red: true, th: 9 }, { a: 4, b: 1, t: l(1, 0.1), red: true, th: 14 }]} glows={[{ n: 4, t: 4, color: AMB }]} label={{ x: 1330, y: 290, t: l(1, 0.2) }} />
      <Svg>
        <g opacity={ease(f, l(0, 0.7), 12)}>
          <Trophy x={1130} y={580} s={1.5} />
          <text x={1215} y={602} fontSize={96} fontWeight={900} fill={AMB}>?</text>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bracket
        labelsAt={l(0, 0.1)}
        chips={QSLOTS.map((id, i) => ({ slot: i, id, t: l(2, 0.1 + 0.07 * i), blank: l(3, 0.55) }))}
      >
        <g opacity={ease(f, l(2, 0), 10) * (1 - ease(f, l(3, 0), 10))}>
          <Die x={960} y={250} />
          <text x={960} y={345} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>random</text>
        </g>
      </Bracket>
      <QCard x={1060} y={90} w={820} start={l(0, 0.05)} hl={[l(1, 0), l(2, 0), l(3, 0), l(4, 0), l(5, 0), l(6, 0), l(7, 0)]} cstarts={[l(7, 0.15), l(7, 0.55), l(8, 0.15), l(8, 0.55), l(9, 0.2)]} cw={164} cy={700} />
    </AbsoluteFill>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bracket labelsAt={-99} chips={QSLOTS.map((id, i) => ({ slot: i, id }))}>
        <g opacity={ease(f, l(0, 0.55), 10)}>
          <Die x={960} y={250} />
          <text x={960} y={345} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>random draw</text>
        </g>
      </Bracket>
      <Chart nodes={DIAMOND} start={0} arrows={arrowsFull([l(1, 0.08), l(1, 0.2), l(1, 0.38), l(1, 0.52), l(1, 0.66), l(1, 0.84)])} label={{ x: 1330, y: 290, t: l(1, 0.88) }} />
      <Tag x={1470} y={772} c start={l(0, 0.35)} color={C.violet} size={40}>No luck in any game</Tag>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard x={90} y={100} w={900} start={-99} cstarts={[-99, -99, -99, -99, -99]} cw={180} cy={690} />
    <Countdown scene={scene} seconds={5} x={1520} y={560} tick={TICK} />
  </AbsoluteFill>
);

const Cands: React.FC<{ x: number; y: number; items: { id: string; ok?: boolean; t: number }[]; start: number; end?: number }> = ({ x, y, items, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <Svg>
      <g opacity={o}>
        {items.map((it, i) => (
          <g key={i}>
            <Chip x={x + i * 210} y={y} id={it.id} s={1.35} />
            {it.ok ? <Tick x={x + i * 210} y={y + 105} start={it.t} /> : <Cross x={x + i * 210} y={y + 105} start={it.t} />}
          </g>
        ))}
      </g>
    </Svg>
  );
};

const SolWho: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  // opacity per arrow: [1->2, 1->3, 2->3, 2->4, 3->4, 4->1]
  const toLine1 = ease(f, l(1, 0.75), 12);
  const toLine2 = ease(f, l(2, 0), 12);
  const ao = (i: number) => {
    if (i === 5) return 1;
    if (i === 0) return 1 - 0.75 * toLine2;
    return 1 - 0.7 * Math.max(toLine1, toLine2);
  };
  const arrows = arrowsFull([-99, -99, -99, -99, -99, -99]).map((a, i) => ({ ...a, o: ao(i), th: i === 0 && toLine1 > 0 && toLine2 < 0.5 ? 12 : undefined }));
  return (
    <AbsoluteFill>
      <Chart nodes={DIAMOND} start={-99} arrows={arrows} label={{ x: 1330, y: 290, t: -99 }}
        glows={[{ n: 2, t: l(0, 0.2), end: l(2, 0), color: C.violet }, { n: 1, t: l(2, 0), end: l(3, 0), color: C.primary }]} />
      <Vis b={l(2, 0)}>
        <W x={100} y={180} start={l(0, 0.05)} size={56}>Who can knock out master 2?</W>
        <Cands x={190} y={440} start={l(0, 0.4)} items={[{ id: 'N', t: l(1, 0.12) }, { id: 'M3', t: l(1, 0.32) }, { id: 'M4', t: l(1, 0.52) }, { id: 'M1', ok: true, t: l(1, 0.8) }]} />
      </Vis>
      <Vis a={l(2, 0)} b={l(3, 0)}>
        <W x={100} y={180} start={l(2, 0.05)} size={56}>Who can knock out master 1?</W>
        <Cands x={190} y={440} start={l(2, 0.05)} items={[{ id: 'N', t: l(2, 0.15) }, { id: 'M2', t: l(2, 0.3) }, { id: 'M3', t: l(2, 0.45) }, { id: 'M4', ok: true, t: l(2, 0.68) }]} />
      </Vis>
      <Card x={90} y={190} w={900} start={l(3, 0.05)} color={ERR} style={{ padding: '26px 36px' }}>
        <div style={{ fontSize: 64, fontWeight: 900, textAlign: 'center' }}>4 must meet 1. <span style={{ color: C.violet }}>When?</span></div>
      </Card>
      {['Round 1?', 'Round 2?', 'Final?'].map((t, i) => (
        <Tag key={i} x={90 + i * 305} y={470} start={l(3, 0.4 + 0.15 * i)} color={[C.primary, C.violet, AMB][i]} size={46}>{t}</Tag>
      ))}
    </AbsoluteFill>
  );
};

const SolWhen: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  void f;
  const base2 = ['N', 'N', 'N', 'N'];
  void base2;
  return (
    <AbsoluteFill>
      {/* case 1: meet in round 1 */}
      <Vis b={l(1, 0)}>
        <Bracket
          labelsAt={-99}
          dy={40}
          chips={[
            { slot: 0, id: 'M4' }, { slot: 1, id: 'M1' }, { slot: 2, id: 'N' }, { slot: 3, id: 'M3' },
            { slot: 4, id: 'M2', glow: [l(0, 0.62), l(0, 0.95), OK] }, { slot: 5, id: 'N' }, { slot: 6, id: 'N' }, { slot: 7, id: 'N' },
          ]}
          plays={{
            r1: [{ w: 0, t: l(0, 0.2), upset: true }, { w: 3, t: l(0, 0.38) }, { w: 4, t: l(0, 0.46) }, { w: 6, t: l(0, 0.5) }],
            r2: [{ w: 3, t: l(0, 0.66) }, { w: 4, t: l(0, 0.76) }],
            f: { w: 4, t: l(0, 0.88) },
          }}
        />
        <Card x={1090} y={170} w={790} start={l(0, 0.05)} style={{ padding: '22px 34px' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}>4 meets 1 in <span style={{ color: ERR }}>round 1</span></div>
        </Card>
        <W x={1100} y={340} start={l(0, 0.58)} size={46} color={C.violet}>Nobody can beat 2, so 2 wins it all</W>
        <Stamp x={1100} y={470} start={l(0, 0.9)} color={ERR}>Round 1 ✗</Stamp>
      </Vis>
      {/* case 2: meet in round 2 */}
      <Vis a={l(1, 0)} b={l(4, 0)}>
        <Bracket
          labelsAt={-99}
          dy={40}
          chips={[
            { slot: 0, id: 'M4' }, { slot: 1, id: 'N' }, { slot: 2, id: 'M1' }, { slot: 3, id: 'M3' },
            { slot: 4, id: 'N' }, { slot: 5, id: 'N' }, { slot: 6, id: 'M2', glow: [l(3, 0.15), l(3, 0.95), OK] }, { slot: 7, id: 'N' },
          ]}
          plays={{
            r1: [{ w: 0, t: l(1, 0.25) }, { w: 2, t: l(1, 0.55) }, { w: 4, t: l(1, 0.75) }, { w: 6, t: l(1, 0.85) }],
            r2: [{ w: 0, t: l(2, 0.5), upset: true }, { w: 6, t: l(3, 0.4) }],
            f: { w: 6, t: l(3, 0.7) },
          }}
        />
        <Card x={1090} y={170} w={790} start={l(1, 0.05)} style={{ padding: '22px 34px' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}>4 meets 1 in <span style={{ color: ERR }}>round 2</span></div>
        </Card>
        <W x={1100} y={330} start={l(1, 0.6)} size={46}>1 has played only one game</W>
        <W x={1100} y={400} start={l(2, 0.2)} size={46} color={C.blue}>It removed only 3. 2 is still in!</W>
        <W x={1100} y={470} start={l(3, 0.15)} size={46} color={C.violet}>Nobody left can beat 2</W>
        <Stamp x={1100} y={570} start={l(3, 0.8)} color={ERR}>Round 2 ✗</Stamp>
      </Vis>
      {/* case 3: the final */}
      <Vis a={l(4, 0)} b={l(6, 0)}>
        <Bracket
          halves={l(4, 0.1)}
          labelsAt={-99}
          chips={[
            { slot: 0, id: 'M4' }, { slot: 1, id: 'N' }, { slot: 2, id: 'N', end: l(5, 0.15) }, { slot: 3, id: 'N', end: l(5, 0.6) },
            { slot: 2, id: 'M2', t: l(5, 0.15), end: l(5, 0.55), from: [1010, 330] }, { slot: 2, id: 'N', t: l(5, 0.55) },
            { slot: 3, id: 'M3', t: l(5, 0.6), from: [1010, 330] },
            { slot: 4, id: 'M1' }, { slot: 5, id: 'N' }, { slot: 6, id: 'N' }, { slot: 7, id: 'N' },
          ]}
          rings={[{ slot: 2, color: ERR, t: l(5, 0.3), end: l(5, 0.55) }, { slot: 3, color: ERR, t: l(5, 0.78) }, { slot: 0, color: ERR, t: l(5, 0.3), end: l(5, 0.55) }, { slot: 0, color: ERR, t: l(5, 0.78) }]}
        />
        <Card x={1090} y={170} w={790} start={l(4, 0.05)} end={l(5, 0)} style={{ padding: '22px 34px' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}>4 meets 1 in the <span style={{ color: OK }}>final</span></div>
        </Card>
        <W x={1100} y={330} start={l(4, 0.3)} end={l(5, 0)} size={46}>4 and 1 start in opposite halves</W>
        <Stamp x={1100} y={450} start={l(4, 0.55)} end={l(5, 0)} color={OK}>Final ✓</Stamp>
        <Card x={1090} y={190} w={790} start={l(5, 0.05)} color={ERR} style={{ padding: '22px 34px' }}>
          <div style={{ fontSize: 50, fontWeight: 900 }}>If 2 or 3 is in 4&apos;s half, 4 must face it first</div>
        </Card>
        <Tag x={1100} y={450} start={l(5, 0.3)} end={l(5, 0.55)} color={ERR} size={46}>4 faces 2 ✗</Tag>
        <Tag x={1100} y={450} start={l(5, 0.8)} color={ERR} size={46}>4 faces 3 ✗</Tag>
      </Vis>
      {/* case 4: all three in the other half */}
      <Vis a={l(6, 0)}>
        <Bracket
          halves={-99}
          labelsAt={-99}
          chips={[
            { slot: 0, id: 'M4' }, { slot: 1, id: 'N' }, { slot: 2, id: 'N' }, { slot: 3, id: 'N' },
            { slot: 4, id: 'M1' }, { slot: 5, id: 'N' },
            { slot: 6, id: 'M2', t: l(6, 0.25), from: [1010, 330] }, { slot: 7, id: 'M3', t: l(6, 0.5), from: [1010, 330] },
          ]}
          plays={{
            r1: [{ w: 0, t: l(7, 0.3) }, { w: 2, t: l(7, 0.36) }, { w: 4, t: l(7, 0.03) }, { w: 6, t: l(7, 0.08) }],
            r2: [{ w: 0, t: l(7, 0.56) }, { w: 4, t: l(7, 0.15) }],
            f: { w: 0, t: l(7, 0.8), upset: true },
          }}
        />
        <Card x={1090} y={170} w={790} start={l(6, 0.05)} color={OK} style={{ padding: '22px 34px' }}>
          <div style={{ fontSize: 54, fontWeight: 900 }}>1, 2 and 3 <span style={{ color: OK }}>all</span> in the other half</div>
        </Card>
        <W x={1100} y={400} start={l(7, 0.05)} size={46} color={C.primary}>1 wins half B</W>
        <W x={1100} y={470} start={l(7, 0.3)} size={46} color={AMB}>4&apos;s half: 3 novices</W>
        <W x={1100} y={540} start={l(7, 0.56)} size={46} color={AMB}>4 reaches the final</W>
        <W x={1100} y={610} start={l(7, 0.8)} size={46} color={ERR}>4 upsets 1 in the final!</W>
        <Confetti x={960} y={467} start={l(7, 0.86)} seed={7} />
      </Vis>
    </AbsoluteFill>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const good = f < l(2, 0) ? 4 : f < l(3, 0) ? 3 : 2;
  const free = good + 3;
  const pieces: [string, number][] = [['\\dfrac{4}{7}', l(1, 0.45)], ['\\times\\dfrac{3}{6}', l(2, 0.5)], ['\\times\\dfrac{2}{5}', l(3, 0.5)]];
  const rowO = ease(f, l(4, 0.2), 14);
  return (
    <AbsoluteFill>
      <Bracket
        halves={l(0, 0.3)}
        labelsAt={-99}
        chips={[
          { slot: 0, id: 'M4' },
          { slot: 5, id: 'M1', t: l(1, 0.5), from: [SX + 60, 60] },
          { slot: 7, id: 'M2', t: l(2, 0.5), from: [SX + 60, 60] },
          { slot: 4, id: 'M3', t: l(3, 0.5), from: [SX + 60, 60] },
        ]}
        rings={[
          { slot: 4, color: OK, t: l(0, 0.55), end: l(3, 0.5) }, { slot: 5, color: OK, t: l(0, 0.55), end: l(1, 0.5) },
          { slot: 6, color: OK, t: l(0, 0.55) }, { slot: 7, color: OK, t: l(0, 0.55), end: l(2, 0.5) },
          { slot: 1, color: LINE, t: l(0, 0.7) }, { slot: 2, color: LINE, t: l(0, 0.7) }, { slot: 3, color: LINE, t: l(0, 0.7) },
        ]}
      />
      <Card x={1090} y={110} w={790} start={l(0, 0.5)} style={{ padding: '14px 30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 44, fontWeight: 800 }}>
          <span>good spots <span style={{ color: OK, fontSize: 76, fontWeight: 900 }}>{good}</span></span>
          <span>free spots <span style={{ color: C.violet, fontSize: 76, fontWeight: 900 }}>{free}</span></span>
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 1100, top: 270, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', outline: rowO > 0 ? `${6 * rowO}px solid ${C.primarySoft}` : undefined, borderRadius: 16 }}>
        {pieces.map(([t, s], i) => (
          <div key={i} style={{ opacity: ease(f, s, 12), transform: `translateY(${(1 - ease(f, s, 12)) * 16}px)` }}>
            <Tex tex={t} size={64} />
          </div>
        ))}
      </div>
      <X x={1100} y={450} tex="=\dfrac{24}{210}" size={64} start={l(5, 0.1)} end={l(5, 0.55)} />
      <X x={1100} y={450} tex="=\dfrac{24}{210}=\dfrac{4}{35}" size={64} start={l(5, 0.5)} />
      <SolBadge start={l(5, 1)} />
    </AbsoluteFill>
  );
};

const SolBadge: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={start} />
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: 1150, top: 630, display: 'flex', alignItems: 'center', gap: 22, background: OK, color: '#fff', borderRadius: 36, padding: '6px 40px', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <span style={{ fontSize: 80, fontWeight: 900 }}>E:</span>
          <Tex tex="\dfrac{4}{35}" size={80} color="#fff" />
        </div>
      )}
    </>
  );
};

// sol2: pool of 7 players
const POOL: { id: string; p: P2 }[] = [
  { id: 'M1', p: [1180, 235] }, { id: 'M2', p: [1330, 235] }, { id: 'M3', p: [1480, 235] }, { id: 'N', p: [1630, 235] },
  { id: 'N', p: [1180, 325] }, { id: 'N', p: [1330, 325] }, { id: 'N', p: [1480, 325] },
];

const Sol2: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const ex1 = [3, 2, 4]; // pool indices of the first example group (N, M3, N)
  const poolO = (j: number) => {
    const used = ex1.indexOf(j);
    if (used < 0) return 1;
    return 1 - 0.7 * ease(f, l(1, 0.35 + 0.2 * used), 10) * (1 - ease(f, l(3, 0), 10));
  };
  const novO = (j: number) => 1 - 0.65 * (ease(f, l(4, 0.18 + 0.2 * j), 10) * (1 - ease(f, l(4, 0.18 + 0.2 * (j + 1)), 10)));
  const chips: ChipSpec[] = [
    { slot: 0, id: 'M4' },
    ...ex1.map((pj, i) => ({ slot: i + 1, id: POOL[pj].id, t: l(1, 0.35 + 0.2 * i), end: l(3, 0), from: POOL[pj].p, dur: 20 })),
    { slot: 1, id: 'N', t: l(3, 0.02), end: l(3, 0.5), from: POOL[3].p },
    { slot: 2, id: 'N', t: l(3, 0.1), end: l(3, 0.5), from: POOL[4].p },
    { slot: 3, id: 'M2', t: l(3, 0.18), end: l(3, 0.5), from: POOL[1].p },
    { slot: 1, id: 'N', t: l(3, 0.5), from: POOL[3].p },
    { slot: 2, id: 'N', t: l(3, 0.56), from: POOL[4].p },
    { slot: 3, id: 'N', t: l(3, 0.62), from: POOL[5].p },
  ];
  const cnt = Math.min(4, Math.max(0, Math.floor((f - l(4, 0.18)) / Math.max(1, l(4, 0.38) - l(4, 0.18))) + 1));
  return (
    <AbsoluteFill>
      <Bracket halves={-99} labelsAt={-99} chips={chips}
        rings={[{ slot: 1, color: C.primary, t: l(0, 0.5) }, { slot: 2, color: C.primary, t: l(0, 0.55) }, { slot: 3, color: C.primary, t: l(0, 0.6) }]}>
        <Cross x={64} y={SY(2)} start={l(3, 0.3)} end={l(3, 0.5)} size={40} />
        <Tick x={64} y={SY(2)} start={l(3, 0.9)} size={52} />
      </Bracket>
      <Vis a={l(1, 0)} b={l(4, 0)}>
        <W x={1100} y={120} start={l(1, 0.05)} size={46}>The other 7 players</W>
        <Svg>
          {POOL.map((q, j) => <Chip key={j} x={q.p[0]} y={q.p[1]} id={q.id} s={1.15} o={poolO(j)} />)}
        </Svg>
      </Vis>
      <Vis a={l(4, 0)} b={l(6, 0)}>
        <W x={1100} y={120} start={l(4, 0.02)} size={46}>The 4 novices: leave one out</W>
        <Svg>
          {range(4).map((j) => <Chip key={j} x={1190 + 150 * j} y={235} id="N" s={1.15} o={novO(j)} />)}
        </Svg>
        <W x={1100} y={290} start={l(4, 0.18)} size={52} color={C.violet}>groups: {cnt} (×4)</W>
      </Vis>
      <Vis b={l(6, 0)}>
        <X x={1100} y={390} tex="\dbinom{7}{3}=\dfrac{7\cdot6\cdot5}{3\cdot2\cdot1}=35" size={52} start={l(2, 0.1)} />
        <X x={1100} y={560} tex="\dbinom{4}{3}=4" size={56} start={l(4, 0.55)} />
        <X x={1500} y={520} tex="\dfrac{4}{35}" size={72} start={l(5, 0.45)} color={OK} />
        <Tag x={1500} y={725} start={l(5, 0.6)} color={OK} size={44}>same answer ✓</Tag>
      </Vis>
      <Vis a={l(6, 0)}>
        <Card x={1090} y={180} w={790} start={l(6, 0.1)} color={C.violet} style={{ padding: '24px 34px' }}>
          <div style={{ fontSize: 50, fontWeight: 900 }}>Condition about one small group?</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.violet, marginTop: 14 }}>Count the group.</div>
        </Card>
      </Vis>
    </AbsoluteFill>
  );
};

const MiniRow: React.FC<{ x: number; y: number; out: number; start: number; end?: number }> = ({ x, y, out, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      {range(4).map((j) => (
        <Chip key={j} x={x + 78 * j} y={y} id="N" s={0.8} o={j === out ? 0.25 : 1} />
      ))}
    </g>
  );
};

const TrapLeft: React.FC<{ letter: string; tex: string; start: number; end?: number; strike?: number; extra?: string }> = ({ letter, tex, start, end, strike, extra }) => (
  <Card x={80} y={200} w={900} start={start} end={end} color={ERR} style={{ padding: '24px 34px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ width: 90, height: 90, borderRadius: '50%', background: ERR, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <TrapTex tex={tex} start={start} strike={strike} />
    </div>
    {extra && <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 14 }}>{extra}</div>}
  </Card>
);

const TrapTex: React.FC<{ tex: string; start: number; strike?: number }> = ({ tex, strike }) => {
  const f = useCurrentFrame();
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={68} />
      {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, width: `calc(${sp * 100}% + 20px)`, background: ERR, borderRadius: 5, transform: 'rotate(-2deg)' }} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {/* A */}
      <Vis b={l(1, 0)}>
        <TrapLeft letter="A" tex="\dfrac{1}{35}" start={l(0, 0.05)} strike={l(0, 0.5)} extra="counts only 1 good group" />
        <Svg>
          <MiniRow x={1200} y={300} out={3} start={l(0, 0.3)} />
          <MiniRow x={1200} y={410} out={2} start={l(0, 0.6)} />
          <MiniRow x={1200} y={520} out={1} start={l(0, 0.7)} />
          <MiniRow x={1200} y={630} out={0} start={l(0, 0.8)} />
        </Svg>
        <Tag x={1100} y={190} start={l(0, 0.3)} color={C.violet} size={44}>3 of the 4 novices</Tag>
        <W x={1560} y={445} start={l(0, 0.85)} size={56} color={OK}>4 groups</W>
      </Vis>
      {/* B */}
      <Vis a={l(1, 0)} b={l(3, 0)}>
        <TrapLeft letter="B" tex="\dfrac{4}{70}=\dfrac{2}{35}" start={l(1, 0.05)} />
        <Svg>
          {range(8).map((j) => <Chip key={j} x={1160 + 95 * j} y={330} id={j === 0 && f >= l(2, 0.1) ? 'M4' : 'N'} s={0.95} blank={!(j === 0 && f >= l(2, 0.1))} />)}
          {range(4).map((j) => <circle key={j} cx={1160 + 95 * j} cy={330} r={42} fill="none" stroke={ERR} strokeWidth={6} opacity={ease(f, l(1, 0.35), 10) * (1 - ease(f, l(2, 0.1), 10))} />)}
          {range(3).map((j) => <circle key={j} cx={1255 + 95 * j} cy={330} r={42} fill="none" stroke={OK} strokeWidth={6} opacity={ease(f, l(2, 0.3), 10)} />)}
        </Svg>
        <X x={1160} y={400} tex="\dbinom{8}{4}=70" size={56} start={l(1, 0.4)} color={ERR} strike={l(2, 0.15)} />
        <W x={1160} y={560} start={l(2, 0.15)} size={44} color={AMB}>4 is already placed</W>
        <X x={1160} y={625} tex="\dbinom{7}{3}=35" size={60} start={l(2, 0.35)} color={OK} />
      </Vis>
      {/* C */}
      <Vis a={l(3, 0)} b={l(6, 0)}>
        <TrapLeft letter="C" tex="\dfrac{4}{35}\times\dfrac{2}{3}=\dfrac{8}{105}" start={l(3, 0.05)} />
        <X x={1100} y={160} tex="\times\dfrac{2}{3}" size={64} start={l(3, 0.55)} color={ERR} />
        <W x={1100} y={340} start={l(3, 0.7)} end={l(5, 0)} size={44}>if 1 won its half 2 times in 3</W>
        <Svg>
          <g opacity={ease(f, l(4, 0.2), 12) * (1 - ease(f, l(5, 0), 10))}>
            {range(3).map((j) => <circle key={j} cx={1230 + 130 * j} cy={500} r={46} fill={j < 2 ? OK : '#fff'} stroke={j < 2 ? OK : ERR} strokeWidth={7} />)}
            <Cross x={1490} y={500} start={l(4, 0.5)} size={46} />
          </g>
        </Svg>
        <W x={1100} y={580} start={l(4, 0.5)} end={l(5, 0)} size={44} color={ERR}>win, win, lose?</W>
        <Chart nodes={{ 1: [1220, 500], 2: [1560, 410], 3: [1560, 590] }} start={l(5, 0.05)} arrows={[{ a: 1, b: 2, t: l(5, 0.3), th: 9 }, { a: 1, b: 3, t: l(5, 0.4), th: 9 }]} />
        <W x={1100} y={670} start={l(5, 0.45)} size={48} color={OK}>1 always wins its half</W>
        <W x={1640} y={674} start={l(5, 0.65)} size={44} color={C.muted}>no dice</W>
      </Vis>
      {/* D */}
      <Vis a={l(6, 0)}>
        <TrapLeft letter="D" tex="\dfrac{3}{35}" start={l(6, 0.05)} strike={l(6, 0.55)} extra="counts 3 groups, not 4" />
        <Svg>
          <MiniRow x={1200} y={300} out={3} start={l(6, 0.2)} />
          <MiniRow x={1200} y={410} out={2} start={l(6, 0.28)} />
          <MiniRow x={1200} y={520} out={1} start={l(6, 0.36)} />
          <MiniRow x={1200} y={630} out={0} start={l(6, 0.7)} />
        </Svg>
        <W x={1100} y={190} start={l(6, 0.3)} size={50} color={ERR} strike={l(6, 0.6)}>3 groups</W>
        <W x={1400} y={190} start={l(6, 0.7)} size={50} color={OK}>4 groups</W>
      </Vis>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const LOOP: Nodes = { 1: [1480, 230], 2: [1710, 570], 3: [1250, 570] };
const LOOP_S: Nodes = { 1: [1480, 190], 2: [1700, 410], 3: [1260, 410] };
const VSLOTS = ['N', 'M2', 'N', 'N', 'M1', 'N', 'M3', 'N'];

const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Bracket labelsAt={-99} chips={VSLOTS.map((id, i) => ({ slot: i, id, t: l(0, 0.25 + 0.05 * i) }))} rules="var" />
      <Chart nodes={LOOP} start={l(1, 0.02)} arrows={[{ a: 1, b: 2, t: l(1, 0.12) }, { a: 2, b: 3, t: l(1, 0.35) }, { a: 3, b: 1, t: l(1, 0.58), red: true }]} label={{ x: 1340, y: 380, t: l(1, 0.65) }} />
      <Card x={1090} y={680} w={790} start={l(2, 0.1)} color={C.violet} style={{ padding: '16px 30px' }}>
        <div style={{ fontSize: 50, fontWeight: 900, textAlign: 'center' }}>P(master 3 wins) = ?</div>
      </Card>
      <Tag x={1100} y={110} start={l(0, 0.5)} color={C.violet} size={44}>3 masters + 5 novices</Tag>
    </AbsoluteFill>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={90} y={150} w={900} start={-99} style={{ padding: '22px 34px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 46, fontWeight: 700 }}>8 players: 3 masters, 5 novices</div>
      <div style={{ fontSize: 46, fontWeight: 700 }}>1 beats 2, 2 beats 3, <span style={{ color: ERR }}>3 beats 1</span></div>
      <div style={{ fontSize: 46, fontWeight: 700 }}>Masters beat novices</div>
      <div style={{ fontSize: 54, fontWeight: 900, color: C.violet }}>P(master 3 wins) = ?</div>
    </Card>
    <Svg>
      {Object.entries({ 1: [200, 640], 2: [360, 640], 3: [520, 640] } as Nodes).map(([n, p]) => <Chip key={n} x={p[0]} y={p[1]} id={`M${n}`} s={1.2} />)}
    </Svg>
    <Countdown scene={scene} seconds={5} x={1520} y={560} tick={TICK} />
  </AbsoluteFill>
);

const VarSol: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const rowStyle = { fontSize: 44, fontWeight: 800 } as const;
  void rowStyle;
  return (
    <AbsoluteFill>
      {/* case 1 */}
      <Vis b={l(3, 0)}>
        <Bracket halves={l(1, 0.3)} labelsAt={-99} rules="var"
          chips={[
            { slot: 0, id: 'M3' }, { slot: 1, id: 'N' }, { slot: 2, id: 'N' }, { slot: 3, id: 'N' },
            { slot: 4, id: 'M1', t: l(2, 0.44), from: [1010, 330] }, { slot: 5, id: 'N' }, { slot: 6, id: 'M2', t: l(2, 0.62), from: [1010, 330] }, { slot: 7, id: 'N' },
          ]}
          rings={[{ slot: 4, color: OK, t: l(2, 0.1), end: l(2, 0.52) }, { slot: 5, color: OK, t: l(2, 0.1), end: l(2, 0.8) }, { slot: 6, color: OK, t: l(2, 0.1), end: l(2, 0.7) }, { slot: 7, color: OK, t: l(2, 0.1), end: l(2, 0.8) }]}
        />
      </Vis>
      {/* case 2 (and the play-through) */}
      <Vis a={l(3, 0)}>
        <Bracket halves={-99} labelsAt={-99} rules="var"
          chips={[
            { slot: 0, id: 'M3' }, { slot: 1, id: 'N' },
            { slot: 2, id: 'M1' }, { slot: 3, id: 'M2' },
            { slot: 4, id: 'N' }, { slot: 5, id: 'N' }, { slot: 6, id: 'N' }, { slot: 7, id: 'N' },
          ]}
          rings={[{ slot: 2, color: C.primary, t: l(3, 0.3), end: l(4, 0) }, { slot: 3, color: C.violet, t: l(3, 0.3), end: l(4, 0) }]}
          plays={{
            r1: [{ w: 0, t: l(4, 0.3) }, { w: 2, t: l(4, 0.15) }, { w: 4, t: l(4, 0.45) }, { w: 6, t: l(4, 0.5) }],
            r2: [{ w: 0, t: l(4, 0.7), upset: true }, { w: 4, t: l(4, 0.8) }],
            f: { w: 0, t: l(4, 0.97) },
          }}
        />
      </Vis>
      <Chart nodes={LOOP_S} start={-99} arrows={[
        { a: 1, b: 2, t: -99, o: 1 }, { a: 2, b: 3, t: -99, o: 0.3 }, { a: 3, b: 1, t: -99, red: true },
      ]} label={{ x: 1370, y: 270, t: -99 }}
      glows={[{ n: 1, t: l(0, 0.3), end: l(1, 0), color: C.primary }, { n: 3, t: l(0, 0.7), end: l(1, 0), color: AMB }]} />
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <W x={1100} y={470} start={l(1, 0.1)} size={42} color={C.muted}>1 must beat 2 before 3 meets 1</W>
        <W x={1100} y={540} start={l(1, 0.5)} size={42} color={C.muted}>3 never meets 2</W>
      </Vis>
      <Vis a={l(2, 0)} b={l(5, 0)}>
        <W x={1100} y={470} start={l(2, 0.05)} size={42}>Case 1: both in the other half</W>
        <Factors x={1100} y={525} parts={[['4', 'spots for 1', l(2, 0.45)], ['3', 'spots for 2', l(2, 0.62)]]} total={['12', l(2, 0.85)]} />
        <W x={1100} y={645} start={l(3, 0.05)} size={42}>Case 2: the other quarterfinal</W>
        <Factors x={1100} y={700} parts={[['2', 'spots for 1', l(3, 0.6)], ['1', 'spots for 2', l(3, 0.72)]]} total={['2', l(3, 0.86)]} />
      </Vis>
      <Card x={1090} y={490} w={790} start={l(5, 0.02)} style={{ padding: '10px 26px' }}>
        <div style={{ whiteSpace: 'nowrap' }}>
          <FinalRow s={[l(5, 0.1), l(5, 0.42), l(5, 0.7)]} />
        </div>
      </Card>
      <FinalBadge start={l(5, 1)} />
    </AbsoluteFill>
  );
};

// "4 × 3 = 12" with a small "where from" label under each factor
const Factors: React.FC<{ x: number; y: number; parts: [string, string, number][]; total: [string, number] }> = ({ x, y, parts, total }) => {
  const f = useCurrentFrame();
  const fade = (t: number) => ({ opacity: ease(f, t, 10), transform: `translateY(${(1 - ease(f, t, 10)) * 12}px)` });
  const num = { fontSize: 60, fontWeight: 900, lineHeight: 1 } as const;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-start', gap: 22, whiteSpace: 'nowrap' }}>
      {parts.map(([n, lab, t], i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 22, ...fade(t) }}>
          {i > 0 && <div style={{ ...num, color: C.muted }}>×</div>}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={num}>{n}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: C.muted, marginTop: 4 }}>{lab}</div>
          </div>
        </div>
      ))}
      <div style={{ ...num, color: C.violet, ...fade(total[1]) }}>= {total[0]}</div>
    </div>
  );
};

const FinalRow: React.FC<{ s: number[] }> = ({ s }) => {
  const f = useCurrentFrame();
  const parts: [string, number][] = [['\\dfrac{12+2}{7\\times6}', s[0]], ['=\\dfrac{14}{42}', s[1]], ['=\\dfrac{1}{3}', s[2]]];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {parts.map(([t, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 12) }}>
          <Tex tex={t} size={52} />
        </div>
      ))}
    </div>
  );
};

const FinalBadge: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={start} />
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: 1200, top: 640, display: 'flex', alignItems: 'center', gap: 22, background: OK, color: '#fff', borderRadius: 36, padding: '8px 44px', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>P =</span>
          <Tex tex="\dfrac{1}{3}" size={64} color="#fff" />
        </div>
      )}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Card x={160} y={150} w={1600} start={l(0, 0.1)} color={C.violet} style={{ padding: '30px 44px' }}>
        <div style={{ fontSize: 60, fontWeight: 900, textAlign: 'center' }}>Who can knock out each strong player?</div>
      </Card>
      <Card x={160} y={440} w={1600} start={l(1, 0.1)} color={C.primary} style={{ padding: '30px 44px' }}>
        <div style={{ fontSize: 60, fontWeight: 900, textAlign: 'center' }}>Count where they must land:</div>
        <div style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', color: C.primary, marginTop: 10 }}>one at a time, or as a group</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </AbsoluteFill>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-who': SolWho,
  'sol1-when': SolWhen,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const sx = 50;
  const sy = (i: number) => 262 + 48 * i;
  const j1 = range(4).map((k) => (sy(2 * k) + sy(2 * k + 1)) / 2);
  const j2 = [(j1[0] + j1[1]) / 2, (j1[2] + j1[3]) / 2];
  const j3 = (j2[0] + j2[1]) / 2;
  const mx = (n: number) => 110 + (n - 1) * 150;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">One <span style={{ color: ERR }}>Upset</span></span>, <span key="b">Enough?</span>]}>
      <svg width={660} height={660} viewBox="0 -30 660 670" style={{ fontFamily: 'inherit' }}>
        <path d="M560 62 Q335 -50 141 47" fill="none" stroke={ERR} strokeWidth={13} strokeLinecap="round" />
        <polygon points="112,64 131.6,29.6 151.4,64.4" fill={ERR} />
        {[1, 2, 3, 4].map((n) => <Chip key={n} x={mx(n)} y={110} id={`M${n}`} s={1.15} />)}
        <g fill="none" stroke={LINE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          {range(4).map((k) => <path key={k} d={`M${sx + 24} ${sy(2 * k)} H190 V${sy(2 * k + 1)} H${sx + 24} M190 ${j1[k]} H300`} />)}
          <path d={`M300 ${j1[0]} V${j1[1]} M300 ${j2[0]} H410 M300 ${j1[2]} V${j1[3]} M300 ${j2[1]} H410 M410 ${j2[0]} V${j2[1]} M410 ${j3} H480`} />
        </g>
        <rect x={480} y={j3 - 50} width={110} height={100} rx={20} fill="#fff" stroke={LINE} strokeWidth={6} />
        <Trophy x={535} y={j3 + 2} s={1.3} />
        {range(8).map((i) => <circle key={i} cx={sx} cy={sy(i)} r={22} fill={GREY} stroke="#fff" strokeWidth={3} />)}
        <Chip x={535} y={j3 + 128} id="M4" s={1.1} />
        <text x={608} y={j3 + 150} fontSize={70} fontWeight={900} fill={AMB} textAnchor="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};

// keep unused imports referenced for tooling
void fadeUp;
