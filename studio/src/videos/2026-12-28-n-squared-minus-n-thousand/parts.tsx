import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import type { Scene } from '../../lib/Explainer';
import WORDS from './words.json';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-n-squared-minus-n-thousand';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const tx = String.raw;

type Words = Record<string, [string, number][]>;
const WS = (sc: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${sc.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json). nth = which occurrence, skip = which word of the phrase. Throws if absent. */
export const WF = (sc: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(sc, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return sc.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${sc.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const WEND = (sc: Scene, i: number) => {
  const ws = WS(sc, i);
  return Math.min(sc.lines[i].from + sc.lines[i].frames - 4, sc.lines[i].from + ws[ws.length - 1][1] + 14);
};
const col = (c: string) => (s: string) => String.raw`\textcolor{${c}}{${s}}`;
export const P = col(C.violet); // tail
export const AM = col(C.amber); // unknown digit
export const GR = col(C.green); // survivors
export const RD = col(C.red);
export const DIM = col('#b4bac8');

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const l = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left: l, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

/** KaTeX row. align 'left': x is the left edge; 'center': x is the centre. */
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Right working panel row (x 1030 to 1860). */
export const PR: React.FC<{ y: number; start: number; end?: number; tex: string; size?: number; x?: number }> = ({ y, start, end, tex, size = 52, x = 1040 }) => (
  <TexAt x={x} y={y} w={830} align="left" start={start} end={end} tex={tex} size={size} />
);

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; size?: number; align?: 'left' | 'center'; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', size = 44, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, textAlign: align, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** A big red cross (SVG-free, inline). */
export const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 110 }) => (
  <Lbl x={x} y={y} w={size * 1.2} start={start} end={end} color={C.red} size={size} weight={900} align="center">✗</Lbl>
);
export const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 90 }) => (
  <Lbl x={x} y={y} w={size * 1.2} start={start} end={end} color={C.green} size={size} weight={900} align="center">✓</Lbl>
);

/** Bracket under the first part of a row, with a label. `left` / `right` are TeX, shown side by side. */
export const Braced: React.FC<{ x: number; y: number; start: number; end?: number; left: string; right: string; label: string; showBrace: number; size?: number; color?: string; rightAt?: number }> = ({ x, y, start, end, left, right, label, showBrace, size = 52, color = C.amber, rightAt = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const b = ease(f, showBrace, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', alignItems: 'flex-start', whiteSpace: 'nowrap' }}>
      <div style={{ position: 'relative' }}>
        <Tex tex={left} size={size} />
        <div style={{ position: 'absolute', left: 6, right: 6, top: size * 1.25, height: 20, opacity: b, borderBottom: `7px solid ${color}`, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderRadius: '0 0 14px 14px' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: size * 1.25 + 30, opacity: b, textAlign: 'center', fontSize: 48, fontWeight: 800, color }}>{label}</div>
      </div>
      <span style={{ opacity: ease(f, rightAt, 8) }}><Tex tex={right} size={size} /></span>
    </div>
  );
};

// ---------------------------------------------------------------- the question card + choices
export const CHOICES = ['625', '1000', '1001', '1376', '2001'];
export const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; show: (i: number) => number; lit?: (i: number) => number }> = ({ x, y, w = 1720, size = 60, show, lit = () => NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const l = ease(f, lit(i), 8);
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.05 * l})`, background: l > 0 ? 'rgba(33,196,93,0.15)' : '#fff', border: `5px solid ${l > 0 ? C.green : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ color: l > 0 ? C.green : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; t: [number, number, number] }> = ({ x, y, w, size = 52, t }) => {
  const f = useCurrentFrame();
  const M: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
    const p = ease(f, on, 18);
    return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
      What is the <M on={t[1]}>sum of all</M> integers <i>n</i> with <M on={t[0]}>2 ≤ <i>n</i> ≤ 999</M> for which <i>n</i>² − <i>n</i> is <M on={t[2]}>divisible by 1000</M>?
    </div>
  );
};

// ---------------------------------------------------------------- figure A: the ending tree
const ROWY = [270, 410, 550, 690];
const COLX = [230, 560, 890];
type NodeSpec = { id: string; c: number; r: number; full: string };
const NODES: NodeSpec[] = [
  { id: 'a0', c: 0, r: 0, full: '0' }, { id: 'a1', c: 0, r: 1, full: '1' }, { id: 'a2', c: 0, r: 2, full: '5' }, { id: 'a3', c: 0, r: 3, full: '6' },
  { id: 'b0', c: 1, r: 0, full: '00' }, { id: 'b1', c: 1, r: 1, full: '01' }, { id: 'b2', c: 1, r: 2, full: '25' }, { id: 'b3', c: 1, r: 3, full: '76' },
  { id: 'c0', c: 2, r: 0, full: '000' }, { id: 'c1', c: 2, r: 1, full: '001' }, { id: 'c2', c: 2, r: 2, full: '625' }, { id: 'c3', c: 2, r: 3, full: '376' },
];
export type TreeTimes = Record<string, [number, number]>; // id -> [open (pending ?), found]
/** node ids already found in earlier scenes */
export const DONE = (ids: string[]): TreeTimes => Object.fromEntries(ids.map((i) => [i, [0, 0] as [number, number]]));
export const Tree: React.FC<{ t: TreeTimes; hi?: [string, number, number][]; heads?: [number, number, number]; scale?: number; ox?: number; oy?: number; end?: number; bare?: boolean; cross?: [string, number][] }> = ({ t, hi = [], heads = [NEVER, NEVER, NEVER], scale = 1, ox = 0, oy = 0, end, bare, cross = [] }) => {
  const f = useCurrentFrame();
  const fade = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (fade <= 0) return null;
  return (
    <Svg>
      <g opacity={fade} transform={`translate(${ox} ${oy}) scale(${scale})`}>
        {[0, 1, 2].map((c) => {
          const o = ease(f, heads[c] === NEVER ? Math.min(...NODES.filter((n) => n.c === c && t[n.id]).map((n) => t[n.id][0]), NEVER) : heads[c], 10);
          return o > 0 && !bare ? <text key={c} x={COLX[c]} y={196} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} opacity={o}>{c + 1} digit{c ? 's' : ''}</text> : null;
        })}
        {NODES.map((n) => {
          const tt = t[n.id];
          if (!tt) return null;
          const [open, found] = tt;
          const cx = COLX[n.c];
          const cy = ROWY[n.r];
          const o = ease(f, open, 10);
          if (o <= 0) return null;
          const grey = n.r < 2;
          const win3 = n.c === 2;
          const pending = f < found;
          const fresh = !pending && f < found + 45;
          const stroke = pending ? C.muted : grey ? '#c9cedb' : win3 ? C.green : C.violet;
          const fill = pending ? '#fff' : grey ? '#f1f2f7' : win3 ? 'rgba(33,196,93,0.14)' : C.violetSoft;
          const inkTail = grey ? '#8a91a0' : win3 ? C.green : C.violet;
          const first = n.full[0];
          const rest = n.full.slice(1);
          const lead = '…';
          const h = hi.find(([id, a, b]) => id === n.id && f >= a && f < b);
          return (
            <g key={n.id} opacity={o}>
              {n.c > 0 && t[NODES.find((m) => m.c === n.c - 1 && m.r === n.r)!.id] && <path d={`M ${COLX[n.c - 1] + 95} ${cy} H ${cx - 95}`} stroke="#c9cedb" strokeWidth={6} markerEnd="" />}
              {n.c > 0 && <path d={`M ${cx - 112} ${cy - 12} L ${cx - 98} ${cy} L ${cx - 112} ${cy + 12}`} stroke="#c9cedb" strokeWidth={6} fill="none" />}
              {h && <rect x={cx - 97} y={cy - 57} width={194} height={114} rx={26} fill="none" stroke={C.amber} strokeWidth={8} />}
              <rect x={cx - 85} y={cy - 45} width={170} height={90} rx={20} fill={fill} stroke={stroke} strokeWidth={5} strokeDasharray={pending ? '12 9' : undefined} />
              <text x={cx} y={cy + 3} textAnchor="middle" dominantBaseline="central" fontSize={win3 ? 52 : 60} fontWeight={900}>
                <tspan fill={C.muted}>{lead}</tspan>
                {pending ? (
                  <>
                    <tspan fill={C.amber}>?</tspan>
                    <tspan fill={C.ink}>{rest}</tspan>
                  </>
                ) : (
                  <>
                    <tspan fill={fresh && !grey ? C.amber : grey ? '#8a91a0' : inkTail}>{first}</tspan>
                    <tspan fill={inkTail}>{rest}</tspan>
                  </>
                )}
              </text>
              {cross.some(([id, a]) => id === n.id && f >= a) && <text x={cx + 112} y={cy + 4} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.red}>✗</text>}
            </g>
          );
        })}
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- figure B: neighbours strip
export type Tag = [string, string, number, number?, number?]; // text, colour, start, end, stack row
export const Tiles: React.FC<{ y: number; start: number; end?: number; left: string; right: string; tagsL?: Tag[]; tagsR?: Tag[]; x?: number }> = ({ y, start, end, left, right, tagsL = [], tagsR = [], x = 960 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const tag = (g: Tag, cx: number, k: number) => {
    const to = win(f, g[2], g[3]);
    return <div key={k} style={{ position: 'absolute', left: cx - 100, top: -78 - (g[4] ?? 0) * 76, width: 200, textAlign: 'center', opacity: to, transform: `translateY(${(1 - to) * 10}px)`, whiteSpace: 'nowrap' }}><span style={{ background: g[1], color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 52, fontWeight: 900 }}>{g[0]}</span></div>;
  };
  return (
    <div style={{ position: 'absolute', left: x - 260, top: y, width: 520, height: 140, opacity: o }}>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: i * 260, top: 0, width: 260, height: 140, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.violet}`, borderRadius: i ? '0 24px 24px 0' : '24px 0 0 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingLeft: i ? 36 : 0, paddingRight: i ? 0 : 36 }}>
          <Tex tex={i ? right : left} size={58} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 260 - 34, top: 70 - 34, width: 68, height: 68, borderRadius: '50%', background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>×</div>
      {tagsL.map((g, k) => tag(g, 130, k))}
      {tagsR.map((g, k) => tag(g, 390, k))}
    </div>
  );
};

export const lerp = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], clamp);
void [range];

/** Several KaTeX parts on one baseline, each fading in at its own frame. */
export const Seq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number; center?: boolean; align?: 'left' | 'center' }> = ({ x, y, parts, size = 56, end, center = true }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: o }}>
      {parts.map(([t, st], i) => {
        const p = ease(f, st, 8);
        return <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}><Tex tex={`{}${t}{}`} size={size} /></span>;
      })}
    </div>
  );
};
