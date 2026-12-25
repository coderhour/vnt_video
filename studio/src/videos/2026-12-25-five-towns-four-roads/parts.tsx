import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-five-towns-four-roads';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, strike, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, textDecoration: strike ? 'line-through' : undefined, textDecorationThickness: strike ? 6 : undefined }}>{children}</div>;
};
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'left' }) => {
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
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- towns and roads
export type Pos = Record<string, [number, number]>;
export const PENT: Pos = { A: [600, 180], B: [876, 380], C: [770, 705], D: [430, 705], E: [324, 380] };
export const SQ: Pos = { A: [400, 250], B: [800, 250], C: [800, 650], D: [400, 650] };
export const tf = (p: Pos, k: number, ox: number, oy: number): Pos => Object.fromEntries(Object.entries(p).map(([l, [x, y]]) => [l, [x * k + ox, y * k + oy]])) as Pos;
export const WASTE = C.red;

export type R = { ab: string; s: number; e?: number; color?: string; dash?: boolean; w?: number; tag?: string; td?: [number, number] };
const PAL = [C.violet, C.amber, C.blue, '#e056c1', '#14b8a6'];

/** Union-find over the finished, non-wasted roads at frame f: component count and a colour index per town. */
export const comps = (f: number, roads: R[], towns = 'ABCDE') => {
  const par: Record<string, string> = Object.fromEntries([...towns].map((l) => [l, l]));
  const find = (a: string): string => (par[a] === a ? a : (par[a] = find(par[a])));
  for (const r of roads) {
    if (r.color === WASTE || f < r.s + 12 || (r.e !== undefined && f >= r.e)) continue;
    const a = find(r.ab[0]), b = find(r.ab[1]);
    if (a !== b) par[a] = b;
  }
  const roots = [...new Set([...towns].map(find))];
  const idx: Record<string, number> = {};
  for (const l of towns) idx[l] = Math.min(...[...towns].filter((m) => find(m) === find(l)).map((m) => towns.indexOf(m)));
  return { count: roots.length, idx };
};

export const Net: React.FC<{
  pos: Pos; roads: R[]; r?: number; fs?: number; towns?: string;
  op?: Record<string, number>; pulse?: string; bubbles?: boolean; mute?: string;
}> = ({ pos, roads, r = 42, fs = 48, towns = 'ABCDE', op = {}, pulse, bubbles, mute = '' }) => {
  const f = useCurrentFrame();
  const cc = comps(f, roads, towns);
  const prog = (x: R) => ease(f, x.s, 12) * (x.e === undefined ? 1 : 1 - ease(f, x.e, 8));
  return (
    <g>
      {bubbles && (
        <g opacity={0.3}>
          {roads.filter((x) => x.color !== WASTE && prog(x) > 0.99).map((x, i) => {
            const [a, b] = [pos[x.ab[0]], pos[x.ab[1]]];
            return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={PAL[cc.idx[x.ab[0]]]} strokeWidth={2 * r * 1.5} strokeLinecap="round" />;
          })}
          {[...towns].map((l) => <circle key={l} cx={pos[l][0]} cy={pos[l][1]} r={r * 1.5} fill={PAL[cc.idx[l]]} />)}
        </g>
      )}
      {roads.map((x, i) => {
        const p = prog(x);
        if (p <= 0.001) return null;
        const [a, b] = [pos[x.ab[0]], pos[x.ab[1]]];
        const col = x.color ?? C.primary;
        const tp: [number, number] = [(a[0] + b[0]) / 2 + (x.td?.[0] ?? 0), (a[1] + b[1]) / 2 + (x.td?.[1] ?? 0)];
        return (
          <g key={i}>
            <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={col} strokeWidth={x.w ?? 12} strokeLinecap="round" strokeDasharray={x.dash ? '18 14' : undefined} />
            {x.tag && p > 0.95 && <text x={tp[0]} y={tp[1]} textAnchor="middle" fontSize={44} fontWeight={900} fill={col} stroke="#fff" strokeWidth={8} paintOrder="stroke">{x.tag}</text>}
          </g>
        );
      })}
      {[...towns].map((l) => {
        const s = pulse === l ? 1 + 0.12 * Math.sin(f / 4) : 1;
        const o = op[l] ?? 1;
        const m = mute.includes(l);
        return (
          <g key={l} opacity={o} transform={`translate(${pos[l][0]} ${pos[l][1]}) scale(${s})`}>
            <circle r={r} fill={m ? '#eceef3' : '#fff'} stroke={m ? C.muted : '#333'} strokeWidth={Math.max(4, r / 9)} strokeDasharray={m ? '10 8' : undefined} />
            <text y={fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={m ? C.muted : '#333'}>{l}</text>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- shape icons (star / chain / fork)
export type Kind = 'star' | 'chain' | 'fork';
const NODES: Record<Kind, Record<string, [number, number]>> = {
  star: { m: [0, 0], l1: [-150, -110], l2: [150, -110], l3: [150, 110], l4: [-150, 110] },
  chain: { c0: [0, 0], c1: [130, 0], c2: [260, 0], c3: [390, 0], c4: [520, 0] },
  fork: { l1: [-150, -110], l2: [-150, 110], busy: [0, 0], link: [150, 0], far: [300, 0] },
};
const EDGES: Record<Kind, [string, string][]> = {
  star: [['m', 'l1'], ['m', 'l2'], ['m', 'l3'], ['m', 'l4']],
  chain: [['c0', 'c1'], ['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4']],
  fork: [['busy', 'l1'], ['busy', 'l2'], ['busy', 'link'], ['link', 'far']],
};
export const nodePos = (kind: Kind, node: string, ox: number, oy: number, sc: number): [number, number] => [ox + NODES[kind][node][0] * sc, oy + NODES[kind][node][1] * sc];

export const Icon: React.FC<{
  kind: Kind; ox: number; oy: number; sc?: number; r?: number; fs?: number; o?: number; slots?: boolean;
  letters?: Record<string, string | [string, number]>; color?: string; w?: number;
}> = ({ kind, ox, oy, sc = 1, r = 28, fs = 34, o = 1, slots, letters = {}, color = C.primary, w = 10 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {EDGES[kind].map(([a, b], i) => {
        const pa = nodePos(kind, a, ox, oy, sc), pb = nodePos(kind, b, ox, oy, sc);
        return <line key={i} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
      {Object.keys(NODES[kind]).map((n) => {
        const p = nodePos(kind, n, ox, oy, sc);
        const lt = letters[n];
        const [txt, st] = Array.isArray(lt) ? lt : [lt, 0];
        const e = txt ? ease(f, st, 12) : 0;
        return (
          <g key={n}>
            <circle cx={p[0]} cy={p[1]} r={r} fill="#fff" stroke={slots && !txt ? C.muted : '#333'} strokeWidth={Math.max(4, r / 8)} strokeDasharray={slots && !txt ? '9 7' : undefined} />
            {txt && <text x={p[0]} y={p[1] + fs * 0.35 - (1 - e) * 90} textAnchor="middle" fontSize={fs} fontWeight={900} fill="#333" opacity={e}>{txt}</text>}
          </g>
        );
      })}
    </g>
  );
};

export const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['60', '65', '95', '120', '125'];
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; start?: number; tick?: number }> = ({ x, y, size = 50, gap = 14, start = 0, tick = NEVER }) => {
  const f = useCurrentFrame();
  const t = ease(f, tick, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: ease(f, start, 10), whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const hit = i === 4 && t > 0;
        return (
          <div key={i} style={{ background: hit ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${hit ? C.green : C.line}`, borderRadius: 20, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 900 }}>
            <span style={{ color: hit ? C.green : C.violet, fontSize: size * 0.85 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
          </div>
        );
      })}
    </div>
  );
};
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 44, marks = [NEVER, NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Five towns are to be joined by <Mark on={marks[0]}>exactly 4 two-way roads</Mark>, each road <Mark on={marks[1]}>joining two of the towns</Mark>, so that you can <Mark on={marks[2]}>drive from any town to any other</Mark>. <Mark on={marks[3]}>In how many ways</Mark> can the 4 roads be chosen?
  </div>
);
