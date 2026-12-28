import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-every-arrow-lands-home';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const EX1 = [1, 1, 1, 1]; // one home
const EX2 = [1, 1, 3, 3]; // two homes (the hook): 1->1, 2->1, 3->3, 4->3
const EX3 = [1, 2, 3, 3];
const EX4 = [1, 2, 3, 4];
const BAD = [2, 3, 3, 4]; // card E: 1->2, 2->3, 3->3, 4->4
const NONE = [0, 0, 0, 0]; // no green: nobody is called a home yet
const CX = 560;
const CY = 430;
const RR = 190 * Math.SQRT2; // node centres (370,240) (750,240) (750,620) (370,620)
const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INF = 1e9;

type WordMap = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as WordMap)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the arrow diagram ----------

const layout = (n: number, cx: number, cy: number, R: number): Pt[] => {
  if (n === 2) return [[cx - R, cy], [cx + R, cy]];
  return range(4).map((k) => { const a = ((-135 + 90 * k) * Math.PI) / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as Pt; });
};

type Dot = { k: number; t: number; color?: string };
type DiagramProps = {
  fn: number[]; // fn[k-1] = f(k)
  cx?: number; cy?: number; R?: number; s?: number;
  arrow?: number[]; // arrow draw progress per node (default 1)
  home?: number[]; // green-ness per node (default: 1 where f(k)=k, scaled by its arrow)
  glow?: number[]; // amber glow per arrow
  dots?: Dot[];
  names?: string[]; // node labels (default 1..n, '' hides)
  houses?: boolean;
  crowns?: number[]; // node numbers (1-based)
  nodeO?: number[]; // node opacity
  o?: number;
  tipGlow?: number;
};

const Diagram: React.FC<DiagramProps> = ({ fn, cx = CX, cy = CY, R = RR, s = 1, arrow, home, glow, dots = [], names, houses, crowns = [], nodeO, o = 1, tipGlow = 0 }) => {
  const n = fn.length;
  const P = layout(n, cx, cy, R);
  const nr = 48 * s;
  const lr = 36 * s;
  const sw = 7 * Math.max(s, 0.3);
  const hs = 26 * Math.max(s, 0.3);
  const geo = P.map((p, i) => {
    const j = fn[i] - 1;
    if (j === i) {
      const ux = (p[0] - cx) / (Math.hypot(p[0] - cx, p[1] - cy) || 1);
      const uy = (p[1] - cy) / (Math.hypot(p[0] - cx, p[1] - cy) || 1);
      const th = Math.atan2(uy, ux);
      const L: Pt = [p[0] + ux * (nr + lr * 0.8), p[1] + uy * (nr + lr * 0.8)];
      const d = 0.9;
      const a0 = th + Math.PI + d;
      const a1 = th + Math.PI - d + 2 * Math.PI;
      const q = (a: number): Pt => [L[0] + lr * Math.cos(a), L[1] + lr * Math.sin(a)];
      const s0 = q(a0);
      const e1 = q(a1);
      const dir: Pt = [-Math.sin(a1), Math.cos(a1)];
      return {
        loop: true, th, path: `M ${s0[0]} ${s0[1]} A ${lr} ${lr} 0 1 1 ${e1[0]} ${e1[1]}`,
        head: { base: e1, dir }, at: (t: number): Pt => q(a0 + t * (a1 - a0)),
      };
    }
    const A = p;
    const B = P[j];
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const len = Math.hypot(dx, dy);
    const ctrl: Pt = [(A[0] + B[0]) / 2 - (dy / len) * len * 0.16, (A[1] + B[1]) / 2 + (dx / len) * len * 0.16];
    const d1: Pt = [ctrl[0] - A[0], ctrl[1] - A[1]];
    const l1 = Math.hypot(d1[0], d1[1]);
    const d2: Pt = [B[0] - ctrl[0], B[1] - ctrl[1]];
    const l2 = Math.hypot(d2[0], d2[1]);
    const S: Pt = [A[0] + (d1[0] / l1) * (nr + 3 * s), A[1] + (d1[1] / l1) * (nr + 3 * s)];
    const u2: Pt = [d2[0] / l2, d2[1] / l2];
    const tip: Pt = [B[0] - u2[0] * (nr + 3 * s), B[1] - u2[1] * (nr + 3 * s)];
    const base: Pt = [tip[0] - u2[0] * hs, tip[1] - u2[1] * hs];
    return {
      loop: false, th: 0, path: `M ${S[0]} ${S[1]} Q ${ctrl[0]} ${ctrl[1]} ${base[0]} ${base[1]}`,
      head: { base, dir: u2 }, at: (t: number): Pt => [(1 - t) * (1 - t) * S[0] + 2 * (1 - t) * t * ctrl[0] + t * t * base[0], (1 - t) * (1 - t) * S[1] + 2 * (1 - t) * t * ctrl[1] + t * t * base[1]],
    };
  });
  return (
    <g opacity={o}>
      {geo.map((g, i) => {
        const p = arrow ? arrow[i] : 1;
        if (p <= 0) return null;
        const hp = home ? home[i] : g.loop ? p : 0;
        const col = g.loop ? (hp > 0.5 ? GREEN : VIO) : VIO;
        const gl = glow ? glow[i] : 0;
        const hb = g.head.base;
        const hd = g.head.dir;
        const headPts = `${hb[0] + hd[0] * hs},${hb[1] + hd[1] * hs} ${hb[0] - hd[1] * hs * 0.55},${hb[1] + hd[0] * hs * 0.55} ${hb[0] + hd[1] * hs * 0.55},${hb[1] - hd[0] * hs * 0.55}`;
        const ho = clamp01((p - 0.8) / 0.2);
        const tg = tipGlow > 0 && !g.loop ? tipGlow : 0;
        return (
          <g key={i}>
            {gl > 0 && <path d={g.path} fill="none" stroke={AMB} strokeWidth={sw * 2.6} strokeLinecap="round" opacity={0.55 * gl} />}
            {gl > 0 && <polygon points={headPts} fill={AMB} stroke={AMB} strokeWidth={sw * 1.6} strokeLinejoin="round" opacity={0.55 * gl * ho} />}
            <path d={g.path} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {tg > 0 && <circle cx={hb[0] + hd[0] * hs} cy={hb[1] + hd[1] * hs} r={(26 + 20 * tg) * s} fill="none" stroke={AMB} strokeWidth={6 * s} opacity={1 - tg * 0.5} />}
          </g>
        );
      })}
      {P.map((p, i) => {
        const hp = home ? home[i] : fn[i] === i + 1 ? (arrow ? arrow[i] : 1) : 0;
        const no = nodeO ? nodeO[i] : 1;
        const label = names ? names[i] : String(i + 1);
        const th = Math.atan2(p[1] - cy, p[0] - cx);
        const ha = th - 1.05;
        return (
          <g key={`n${i}`} opacity={no}>
            <circle cx={p[0]} cy={p[1]} r={nr} fill={C.card} stroke={C.muted} strokeWidth={sw * 0.7} />
            <circle cx={p[0]} cy={p[1]} r={nr} fill={GREEN} stroke={GREEN} strokeWidth={sw * 0.7} opacity={hp} />
            {label && (
              <text x={p[0]} y={p[1] + 2 * s} fill={hp > 0.5 ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={56 * s} textAnchor="middle" dominantBaseline="central">
                {label}
              </text>
            )}
            {houses && hp > 0 && <House x={p[0] + Math.cos(ha) * (nr + 30 * s)} y={p[1] + Math.sin(ha) * (nr + 30 * s)} size={34 * s} color={GREEN} o={hp} />}
            {crowns.includes(i + 1) && <Crown x={p[0] + Math.cos(ha + 2.25) * (nr + 26 * s)} y={p[1] + Math.sin(ha + 2.25) * (nr + 26 * s)} size={30 * s} />}
          </g>
        );
      })}
      {geo.map((g, i) => {
        const p = arrow ? arrow[i] : 1;
        if (p <= 0) return null;
        const hp = home ? home[i] : g.loop ? p : 0;
        const col = g.loop ? (hp > 0.5 ? GREEN : VIO) : VIO;
        const hb = g.head.base;
        const hd = g.head.dir;
        const headPts = `${hb[0] + hd[0] * hs},${hb[1] + hd[1] * hs} ${hb[0] - hd[1] * hs * 0.55},${hb[1] + hd[0] * hs * 0.55} ${hb[0] + hd[1] * hs * 0.55},${hb[1] - hd[0] * hs * 0.55}`;
        return <polygon key={`h${i}`} points={headPts} fill={col} stroke={col} strokeWidth={2} strokeLinejoin="round" opacity={clamp01((p - 0.8) / 0.2)} />;
      })}
      {dots.map((d, i) => {
        const pt = geo[d.k - 1].at(Math.max(0, Math.min(1, d.t)));
        return <circle key={i} cx={pt[0]} cy={pt[1]} r={14 * Math.max(s, 0.5)} fill={d.color ?? AMB} stroke="#fff" strokeWidth={4 * Math.max(s, 0.5)} />;
      })}
    </g>
  );
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const House: React.FC<{ x: number; y: number; size: number; color: string; o?: number }> = ({ x, y, size, color, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 20})`} opacity={o}>
    <path d="M -17 2 L 0 -15 L 17 2 L 12 2 L 12 16 L -12 16 L -12 2 Z" fill={color} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
    <rect x={-4} y={6} width={8} height={10} fill="#fff" />
  </g>
);

const Crown: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 20})`}>
    <path d="M -16 10 L -18 -8 L -8 0 L 0 -12 L 8 0 L 18 -8 L 16 10 Z" fill={AMB} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);

const hull = (pts: Pt[]): Pt[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: Pt[] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

const Blob: React.FC<{ pts: Pt[]; color: string; o: number; pad?: number }> = ({ pts, color, o, pad = 80 }) => {
  if (o <= 0) return null;
  const h = hull(pts);
  return (
    <g opacity={0.22 * o}>
      {h.length === 1 ? <circle cx={h[0][0]} cy={h[0][1]} r={pad} fill={color} /> : h.length === 2 ? <line x1={h[0][0]} y1={h[0][1]} x2={h[1][0]} y2={h[1][1]} stroke={color} strokeWidth={pad * 2} strokeLinecap="round" /> : <polygon points={h.map((q) => q.join(',')).join(' ')} fill={color} stroke={color} strokeWidth={pad * 2} strokeLinejoin="round" />}
    </g>
  );
};

// ---------- small helpers ----------

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={Math.max(48, size)} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

/** Free-form row (text + inline KaTeX) that fades up at `start`. */
const Fx: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 800, ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

const Letter: React.FC<{ x: number; y: number; start: number; end?: number; ch: string; color?: string }> = ({ x, y, start, end, ch, color = RED }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: o }}>
      {ch}
    </div>
  );
};

/** A rounded tag (text >= 48 px). */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 50, fontWeight: 900, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: o }}>{children}</div>
  );
};

/** A tick (green) or cross (red) mark with a line of text. */
const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, ok = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = ok ? GREEN : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800, ...fadeUp(f, start) }}>
      <svg width={60} height={60} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={col} />
        <path d={ok ? 'M15 28 L24 37 L40 19' : 'M16 16 L38 38 M38 16 L16 38'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

/** Maths with a red strike through it from frame `on`. */
const Cn: React.FC<{ tex: string; on: number; size?: number; color?: string }> = ({ tex, on, size = 66, color = RED }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= on ? `\\cancel{${tex}}` : tex} size={size} color={color} />;
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const sz = Math.max(56, size);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            {typeof t === 'string' ? <Tex tex={t} size={sz} color={c} /> : t}
          </span>
        );
      })}
    </div>
  );
};

/** One pulse along every arrow (step 1), then a second one from where each landed (step 2). */
const pulse = (f: number, a: number, fn: number[]): Dot[] => {
  const dots: Dot[] = [];
  fn.forEach((_, k) => {
    if (f >= a && f < a + 28) dots.push({ k: k + 1, t: clamp01((f - a) / 24) });
    if (f >= a + 36 && f < a + 66) dots.push({ k: fn[k], t: clamp01((f - a - 36) / 24), color: VIO });
  });
  return dots;
};

const CH = ['9', '15', '40', '41', '256'];
/** The question card + choices (no highlight); used by the question scene and the first pause card. */
const ChoiceRow: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 62 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, ...fadeUp(f, start, 12) }}>
      {CH.map((c, i) => (
        <div key={c} style={{ background: C.card, borderRadius: 20, padding: '14px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.1);
  const mv = ease(f, wf(scene, 1, 'moves'), 12);
  return (
    <>
      <Stage>
        <Diagram fn={EX2} home={NONE} dots={pulse(f, a, EX2)} glow={[0, mv, 0, mv]} />
      </Stage>
      <Tx x={1050} y={290} start={3} tex="f(f(x)) = f(x)" size={92} />
      <Words x={1050} y={440} start={a} w={700} size={56} color={VIO}>step 1: one jump</Words>
      <Words x={1050} y={520} start={a + 36} w={700} size={56} color={VIO}>step 2: same place!</Words>
      <Tx x={1050} y={650} start={wf(scene, 1, 'moves')} tex={'\\text{moves: }2\\to1,\\ 4\\to3'} size={58} color={AMB} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 160, width: 1720, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 58, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        How many <Mark on={wf(scene, 1, 'functions')}>functions <Tex tex="f" size={60} /></Mark> from <Tex tex="\{1, 2, 3, 4\}" size={60} /> to <Tex tex="\{1, 2, 3, 4\}" size={60} /> satisfy{' '}
        <Mark on={wf(scene, 2, 'f of f')}><Tex tex="f(f(x)) = f(x)" size={60} /></Mark> for every <Tex tex="x" size={60} /> in <Tex tex="\{1, 2, 3, 4\}" size={60} />?
      </div>
      <ChoiceRow x={100} y={560} start={20} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const all = ease(f, wf(scene, 2, 'all four'), 14);
  const q0 = wf(scene, 0, 'gets');
  return (
    <>
      <Tx x={110} y={236} start={2} tex="x" size={64} />
      <Tx x={80} y={396} start={q0} tex="f(x)" size={64} />
      {range(4).map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 300 + i * 150, top: 220, width: 120, height: 110, borderRadius: 20, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, ...fadeUp(f, 4 + i * 3) }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 300 + i * 150, top: 380, width: 120, height: 110, borderRadius: 20, background: C.violetSoft, border: `4px dashed ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: VIO, ...fadeUp(f, q0 + i * 4) }}>?</div>
        </div>
      ))}
      <Words x={300} y={520} start={wf(scene, 0, 'also from')} w={1500} size={50} color={C.muted}>each output is one of 1, 2, 3, 4</Words>
      <div style={{ position: 'absolute', left: 280, top: 200, width: 640, height: 310, borderRadius: 30, border: `6px solid ${VIO}`, opacity: all, boxShadow: `0 0 0 ${all * 10}px rgba(123,97,255,0.12)` }} />
      <Chip x={120} y={610} color={VIO} start={wf(scene, 1, 'twice')}>f twice = f once</Chip>
      <Chip x={120} y={710} color={C.ink} start={wf(scene, 2, 'all four')}>for ALL four x</Chip>
      <Chip x={700} y={710} color={C.blue} start={wf(scene, 2, 'we count')}>Count the functions</Chip>
    </>
  );
};

const makePause = (seconds: number, node: (f: number) => React.ReactNode, w = 1180): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: w, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {node(f)}
      </div>
      <Countdown scene={scene} seconds={seconds} x={1620} y={480} tick={TICK} />
    </>
  );
};
const Try1 = makePause(5, () => <>How many functions <Tex tex="f" size={56} /> from <Tex tex="\{1, 2, 3, 4\}" size={56} /> to <Tex tex="\{1, 2, 3, 4\}" size={56} /> satisfy <Tex tex="f(f(x)) = f(x)" size={56} /> for every <Tex tex="x" size={56} />?</>);
const Try1Choices: SceneComponent = (p) => (
  <>
    <Try1 {...p} />
    <ChoiceRow x={100} y={600} start={4} size={52} />
  </>
);
const Try2Inner = makePause(5, () => <>Same set <Tex tex="\{1, 2, 3, 4\}" size={56} />, <Tex tex="f(f(x)) = f(x)" size={56} />, and <span style={{ whiteSpace: 'nowrap' }}><Tex tex="f(1) = 1" size={56} /></span>. How many functions?</>);
const Try2: SceneComponent = (p) => (
  <>
    <Try2Inner {...p} />
    <Stage>
      <Diagram fn={EX4} cx={560} cy={690} R={150} s={0.9} arrow={[1, 0, 0, 0]} houses />
    </Stage>
  </>
);

const Sol1Arrows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 0, 'every number');
  const arrow = range(4).map((k) => ease(f, a0 + 16 * k, 18));
  return (
    <>
      <Stage>
        <Diagram fn={EX2} arrow={arrow} home={NONE} />
      </Stage>
      <Words x={1050} y={250} start={wf(scene, 0, 'arrows')} size={52} w={800}>one arrow from each number</Words>
      <Words x={1050} y={330} start={wf(scene, 1, 'no rule')} size={52} w={800} color={VIO}>each number: 4 choices</Words>
      <Tx x={1050} y={450} start={wf(scene, 1, 'four to the')} tex={'4\\times4\\times4\\times4 = 4^4'} size={62} />
      <Tx x={1050} y={570} start={wf(scene, 1, 'two hundred fifty six')} tex={'= 256'} size={90} color={VIO} />
    </>
  );
};

const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = wf(scene, 4, 'every output');
  const gen = 1 - ease(f, t4, 10);
  const loopY = ease(f, wf(scene, 2, 'equals'), 18);
  const t3 = wf(scene, 3, 'a home');
  const g3 = ease(f, t3, 14);
  const ring = clamp01((f - t3) / 26);
  const hp = pop(f, t3);
  const tl = wf(scene, 4, 'lands');
  const tip = f >= tl ? clamp01((f - tl) / 40) : 0;
  const pulseA = wf(scene, 6, 'one step');
  const eo = ease(f, t4, 10);
  return (
    <>
      <Stage>
        {gen > 0 && (
          <g opacity={gen}>
            <Diagram fn={[2, 2]} cx={530} cy={440} R={235} s={1.25} names={['x', 'y']} arrow={[ease(f, wf(scene, 0, 'sends'), 18), loopY]} home={[0, g3]} />
            {ring > 0 && ring < 1 && <circle cx={765} cy={440} r={75 + ring * 90} fill="none" stroke={GREEN} strokeWidth={10} opacity={1 - ring} />}
            {f >= t3 && (
              <g transform={`translate(765 262) scale(${hp})`}>
                <House x={0} y={0} size={70} color={GREEN} />
              </g>
            )}
            {f >= t3 && <text x={765} y={160} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={GREEN} opacity={ease(f, t3, 8)} transform={`translate(0 ${(1 - hp) * 30})`}>home</text>}
          </g>
        )}
        {eo > 0 && <Diagram fn={EX2} o={eo} houses tipGlow={tip > 0 && tip < 1 ? tip : 0} dots={pulse(f, pulseA, EX2)} />}
      </Stage>
      <Words x={90} y={600} start={wf(scene, 0, 'sends')} end={t4} size={52} w={900} color={VIO}>f sends x to y</Words>
      <Tx x={1050} y={190} start={wf(scene, 1, 'f of y')} end={t4} tex={'f(y) = f(f(x))'} size={66} />
      <Tx x={1050} y={290} start={wf(scene, 1, 'equals')} end={t4} tex={'\\phantom{f(y)} = f(x)'} size={66} />
      <Words x={1540} y={312} start={wf(scene, 1, 'the rule')} end={t4} size={48} weight={700} color={C.muted} w={340}>the rule</Words>
      <Tx x={1050} y={390} start={wf(scene, 1, 'which is y')} end={t4} tex={'\\phantom{f(y)} = y'} size={66} />
      <Tx x={1050} y={520} start={wf(scene, 2, 'f of y equals')} end={t4} tex={'f(y) = y'} size={84} color={VIO} />
      <Words x={1050} y={650} start={t3} end={t4} size={50} w={820} color={GREEN}>points to itself = home</Words>
      <Words x={1050} y={250} start={wf(scene, 4, 'every arrow')} end={wf(scene, 5, 'so')} size={54} w={820} color={VIO}>every arrow lands on a home</Words>
      <Card x={1030} y={230} w={800} h={300} start={wf(scene, 5, 'so')} end={pulseA - 10} border={GREEN} />
      <Words x={1070} y={255} start={wf(scene, 5, 'each number')} end={pulseA - 10} size={58} w={780}>each number</Words>
      <Words x={1070} y={345} start={wf(scene, 5, 'a home')} end={pulseA - 10} size={58} w={780} color={GREEN}>is a home, or</Words>
      <Words x={1070} y={425} start={wf(scene, 5, 'points straight')} end={pulseA - 10} size={58} w={780} color={VIO}>points to a home</Words>
      <Words x={1050} y={250} start={pulseA} size={54} w={820} color={VIO}>step 1: reach a home</Words>
      <Words x={1050} y={340} start={wf(scene, 6, 'the next step')} size={54} w={820} color={GREEN}>step 2: stay put</Words>
      <Mk x={1050} y={450} start={wf(scene, 6, 'stays put')}>it works every time</Mk>
    </>
  );
};

const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = (i: number) => 190 + i * 104;
  const hdr = ease(f, wf(scene, 0, 'let\'s make'), 12);
  const rows: { fn: number[]; homes: string; hAt: number; pick: Part[]; oth: Part[]; cnt: Part[] }[] = [
    { fn: EX1, homes: '1', hAt: wf(scene, 1, 'one home'), pick: [['4', wf(scene, 1, 'four ways')]], oth: [['1', wf(scene, 1, 'everyone points')]], cnt: [['4', wf(scene, 1, 'that\'s four')]] },
    { fn: EX2, homes: '2', hAt: wf(scene, 2, 'two homes'), pick: [['6', wf(scene, 2, 'six')]], oth: [['2\\times2', wf(scene, 2, 'each pick')], ['= 4', wf(scene, 3, 'which is four')]], cnt: [['6\\times4', wf(scene, 3, 'six times four')], ['= 24', wf(scene, 3, 'twenty four')]] },
    { fn: EX3, homes: '3', hAt: wf(scene, 4, 'three homes'), pick: [['4', wf(scene, 4, 'four ways')]], oth: [['3', wf(scene, 4, 'one of three')]], cnt: [['4\\times3', wf(scene, 4, 'one of three')], ['= 12', wf(scene, 4, 'twelve')]] },
    { fn: EX4, homes: '4', hAt: wf(scene, 5, 'four homes'), pick: [['1', wf(scene, 5, 'just one')]], oth: [['-', wf(scene, 5, 'just one')]], cnt: [['1', wf(scene, 5, 'just one')]] },
  ];
  const sumT = sq(scene, 6, 'four twenty twelve one');
  const sum24 = wf(scene, 6, 'twenty four');
  const eq41 = wf(scene, 7, 'forty one');
  const pairs = wf(scene, 2, 'pick them');
  return (
    <>
      <div style={{ opacity: hdr }}>
        {[['homes', 255], ['pick homes', 440], ['others choose', 740], ['count', 1130]].map(([t, x]) => (
          <div key={t as string} style={{ position: 'absolute', left: x as number, top: 125, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>
      {rows.map((r, i) => {
        const y = top(i);
        return (
          <div key={i}>
            <Card x={100} y={y - 4} w={1400} h={102} start={r.hAt - 4} />
            <Stage>
              <g opacity={ease(f, r.hAt, 10)}>
                <Diagram fn={r.fn} cx={185} cy={y + 47} R={32} s={0.26} names={['', '', '', '']} />
              </g>
            </Stage>
            <Tx x={295} y={y + 8} start={r.hAt} tex={r.homes} size={62} />
            <EqSplit x={450} y={y + 10} parts={r.pick} size={58} />
            <EqSplit x={740} y={y + 10} parts={r.oth} size={58} />
            <EqSplit x={1130} y={y + 10} parts={r.cnt} size={58} color={VIO} />
          </div>
        );
      })}
      <Fx x={1530} y={top(1) - 30} start={pairs}><Tex tex="12\ \ 13\ \ 14" size={56} /></Fx>
      <Fx x={1530} y={top(1) + 40} start={pairs + 8}><Tex tex="23\ \ 24\ \ 34" size={56} /></Fx>
      <EqSplit x={160} y={650} parts={[['4', sumT[0]], ['{}+ 24', sum24], ['{}+ 12', sumT[2]], ['{}+ 1', sumT[3]]]} size={66} />
      <Tx x={820} y={648} start={sumT[3] + 8} end={eq41} tex={'= ?'} size={66} color={C.muted} />
      <Tx x={820} y={640} start={eq41} tex={'= 41'} size={84} color={GREEN} />
      <Answer x={1700} y={560} value="D" start={lineEnd(scene, 7)} chime={CHIME} />
      <Mk x={140} y={770} start={wf(scene, 7, 'the answer')}>each function has exactly one set of homes</Mk>
    </>
  );
};

const Sol2Teams: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = layout(4, CX, CY, RR);
  const bT = wf(scene, 0, 'teams');
  const b1 = ease(f, bT, 20);
  const b2 = ease(f, bT + 14, 20);
  const cr = wf(scene, 1, 'captain');
  const pl = ease(f, wf(scene, 1, 'player'), 14);
  return (
    <>
      <Stage>
        <Blob pts={[P[0], P[1]]} color={AMB} o={b1} pad={78} />
        <Blob pts={[P[2], P[3]]} color={C.blue} o={b2} pad={78} />
        <Diagram fn={EX2} houses crowns={f >= cr ? [1, 3] : []} glow={[0, pl, 0, pl]} />
      </Stage>
      <Words x={1050} y={250} start={bT} size={52} w={820} color={AMB}>team</Words>
      <Tx x={1210} y={246} start={bT} tex={'\\{1, 2\\}'} size={58} />
      <Words x={1050} y={340} start={bT + 14} size={52} w={820} color={C.blue}>team</Words>
      <Tx x={1210} y={336} start={bT + 14} tex={'\\{3, 4\\}'} size={58} />
      <Words x={1050} y={450} start={cr} size={52} w={820} color={GREEN}>home = captain</Words>
      <Words x={1050} y={560} start={wf(scene, 2, 'split')} size={54} w={820}>1. split into teams</Words>
      <Words x={1050} y={650} start={wf(scene, 2, 'pick a captain')} size={54} w={820}>2. pick a captain</Words>
    </>
  );
};

const Sol2List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = (i: number) => 185 + i * 84;
  const out = wf(scene, 7, 'quicker', 0, -6); // keeps the total up for 2 s
  const tot = sq(scene, 6, 'four twelve twelve twelve one forty one');
  const rows: { shape: string; split: Part[]; cap: Part[]; cnt: Part[]; s0: number }[] = [
    { shape: '4', s0: wf(scene, 0, 'one team'), split: [['1', wf(scene, 0, 'one way')]], cap: [['4', wf(scene, 0, 'four possible')]], cnt: [['4', wf(scene, 0, 'that\'s four')]] },
    { shape: '3+1', s0: wf(scene, 1, 'three and one'), split: [['4', wf(scene, 1, 'four ways')]], cap: [['3', wf(scene, 1, 'three captains')]], cnt: [['12', wf(scene, 1, 'twelve')]] },
    { shape: '2+2', s0: wf(scene, 2, 'two and two'), split: [['3', wf(scene, 2, 'three ways')]], cap: [['2\\times2', wf(scene, 3, 'two times two')]], cnt: [['3\\times4', wf(scene, 3, 'three times four')], ['= 12', wf(scene, 3, 'twelve')]] },
    { shape: '2+1+1', s0: wf(scene, 4, 'two one and one'), split: [['6', wf(scene, 4, 'six ways')]], cap: [['2', wf(scene, 4, 'two captains')]], cnt: [['12', wf(scene, 4, 'twelve')]] },
    { shape: '1+1+1+1', s0: wf(scene, 5, 'four teams'), split: [['1', wf(scene, 5, 'one way')]], cap: [['1', wf(scene, 5, 'captains')]], cnt: [['1', wf(scene, 5, 'captains')]] },
  ];
  const pairs: { tex: string; lines: [number, number][] }[] = [
    { tex: '12\\,|\\,34', lines: [[0, 1], [2, 3]] },
    { tex: '13\\,|\\,24', lines: [[0, 2], [1, 3]] },
    { tex: '14\\,|\\,23', lines: [[0, 3], [1, 2]] },
  ];
  const sq4: Pt[] = [[0, 0], [90, 0], [90, 90], [0, 90]]; // same corners as the main diagram
  const pT = wf(scene, 2, 'three possible');
  return (
    <>
      <div style={{ opacity: ease(f, 6, 12) * (1 - ease(f, out, 10)) }}>
        {[['shape', 130], ['splits', 560], ['captains', 860], ['count', 1160]].map(([t, x]) => (
          <div key={t as string} style={{ position: 'absolute', left: x as number, top: 122, fontSize: 48, fontWeight: 800, color: C.muted }}>{t}</div>
        ))}
      </div>
      {rows.map((r, i) => {
        const y = top(i);
        const o = 1 - ease(f, out, 10);
        return (
          <div key={i} style={{ opacity: o }}>
            <Card x={100} y={y - 4} w={1400} h={78} start={r.s0 - 4} />
            <Tx x={130} y={y - 2} start={r.s0} tex={r.shape} size={56} />
            <EqSplit x={560} y={y - 2} parts={r.split} size={56} />
            <EqSplit x={860} y={y - 2} parts={r.cap} size={56} />
            <EqSplit x={1160} y={y - 2} parts={r.cnt} size={56} color={VIO} />
          </div>
        );
      })}
      {pairs.map((p, i) => {
        const y0 = 190 + i * 150;
        const st = pT + i * 14;
        const o = ease(f, st, 10) * (1 - ease(f, wf(scene, 4, 'two one and one', 0, -6), 10));
        return (
          <div key={i}>
            <Stage>
              <g opacity={o} transform={`translate(1560 ${y0})`}>
                {p.lines.map((l, j) => <line key={j} x1={sq4[l[0]][0]} y1={sq4[l[0]][1]} x2={sq4[l[1]][0]} y2={sq4[l[1]][1]} stroke={j ? C.blue : AMB} strokeWidth={9} strokeLinecap="round" />)}
                {sq4.map((q, j) => <circle key={j} cx={q[0]} cy={q[1]} r={j === 0 ? 20 : p.lines[0][1] === j ? 20 : 12} fill={j === 0 ? VIO : p.lines[0][1] === j ? AMB : C.ink} />)}
              </g>
            </Stage>
            <div style={{ opacity: o }}>
              <Tx x={1675} y={y0 + 10} start={st} tex={p.tex} size={56} />
            </div>
          </div>
        );
      })}
      <Words x={1530} y={650} start={pT} end={wf(scene, 4, 'two one and one', 0, -6)} size={48} w={360} color={C.muted}>1's partner is orange</Words>
      <EqSplit x={130} y={650} end={out} parts={[['4', tot[0]], ['{}+ 12', tot[1]], ['{}+ 12', tot[2]], ['{}+ 12', tot[3]], ['{}+ 1', tot[4]]]} size={62} />
      <Tx x={880} y={645} start={tot[5]} end={out} tex={'= 41'} size={84} color={GREEN} />
      <Mk x={1150} y={660} start={tot[5] + 8} end={out}>same answer again!</Mk>
      <Card x={160} y={190} w={1500} h={130} start={out + 6} border={GREEN} />
      <Words x={200} y={206} start={out + 8} size={66} w={1400} color={GREEN} weight={900}>Homes: quicker</Words>
      <Card x={160} y={380} w={1500} h={230} start={wf(scene, 8, 'pick teams') - 4} border={VIO} />
      <Words x={200} y={405} start={wf(scene, 8, 'pick teams')} size={66} w={1400} color={VIO} weight={900}>Teams: groups with leaders</Words>
      <Words x={200} y={500} start={wf(scene, 8, 'groups with leaders')} size={54} w={1400}>when a problem talks about groups</Words>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const outC = scene.lines[2].from - 2;
  const outB = scene.lines[4].from - 2;
  const outA = scene.lines[6].from - 2;
  const itC = wf(scene, 1, 'the same'); // the reason; 'it counts' leaves under a second
  const cB = sq(scene, 2, 'fifteen four six four one');
  const cA = sq(scene, 4, 'nine four four one');
  const fac = wf(scene, 3, 'choose');
  const e = wf(scene, 6, 'two hundred fifty six');
  const t7 = wf(scene, 7, 'one goes');
  const t7b = wf(scene, 7, 'two goes');
  const dots: Dot[] = [];
  if (f >= t7 + 18 && f < t7 + 46) dots.push({ k: 1, t: clamp01((f - t7 - 18) / 24) });
  if (f >= t7b + 18 && f < t7b + 46) dots.push({ k: 2, t: clamp01((f - t7b - 18) / 24), color: VIO });
  return (
    <>
      {/* C */}
      <Letter x={150} y={200} start={wf(scene, 0, 'choice')} end={outC} ch="C" />
      <EqSplit x={250} y={160} end={outC} size={84} color={RED}
        parts={[[<Cn key="c" tex="40" on={itC} size={84} />, wf(scene, 0, 'forty')], ['= 4 + 24 + 12', wf(scene, 0, 'forty') + 6]]} />
      <Stage>
        <g opacity={ease(f, wf(scene, 0, 'where every'), 10) * (1 - ease(f, outC, 10))}>
          <Diagram fn={EX4} cx={560} cy={560} R={180} s={0.9} houses />
        </g>
      </Stage>
      <Chip x={1050} y={520} color={RED} start={wf(scene, 0, 'leaves out')} end={itC}>left out</Chip>
      <Chip x={1050} y={520} color={GREEN} start={itC} end={outC}>counts: +1</Chip>
      {/* B */}
      <Letter x={150} y={200} start={wf(scene, 2, 'choice')} end={outB} ch="B" />
      <EqSplit x={250} y={160} end={outB} size={84} color={RED}
        parts={[[<Cn key="b" tex="15" on={wf(scene, 3, 'but')} size={84} />, cB[0]], ['= 4', cB[1]], ['{}+ 6', cB[2]], ['{}+ 4', cB[3]], ['{}+ 1', cB[4]]]} />
      <Words x={250} y={290} start={wf(scene, 2, 'only picks')} end={outB} size={54} w={1500} color={RED}>only picks the homes</Words>
      {[['4\\times1', 'one'], ['6\\times4', 'two'], ['4\\times3', 'three'], ['1\\times1', 'four']].map(([t], i) => (
        <Tx key={t} x={250 + i * 330} y={440} start={fac + i * 14} end={outB} tex={t} size={72} color={GREEN} />
      ))}
      <Words x={250} y={560} start={wf(scene, 3, 'those choices')} end={outB} size={54} w={1500} color={C.muted}>the other numbers choose too</Words>
      {/* A */}
      <Letter x={150} y={200} start={wf(scene, 4, 'choice')} end={outA} ch="A" />
      <EqSplit x={250} y={160} end={outA} size={84} color={RED}
        parts={[[<Cn key="a" tex="9" on={wf(scene, 5, 'that skips')} size={84} />, cA[0]], ['= 4', cA[1]], ['{}+ 4', cA[2]], ['{}+ 1', cA[3]]]} />
      <Fx x={250} y={330} start={wf(scene, 5, 'that')} end={outA}><span>1 home:</span><Tex tex="4" size={60} /></Fx>
      <Fx x={250} y={420} start={wf(scene, 5, 'skips two homes')} end={outA}><span style={{ color: RED }}>2 homes: missing</span></Fx>
      <Fx x={250} y={510} start={wf(scene, 5, 'forgets')} end={outA}><span>3 homes: 4, should be</span><Tex tex="4\times3 = 12" size={60} color={GREEN} /></Fx>
      <Fx x={250} y={600} start={wf(scene, 5, 'that')} end={outA}><span>4 homes:</span><Tex tex="1" size={60} /></Fx>
      {/* E */}
      <Letter x={150} y={200} start={wf(scene, 6, 'choice')} ch="E" />
      <EqSplit x={250} y={160} size={84} color={RED}
        parts={[[<Cn key="e" tex="256" on={wf(scene, 6, 'even ones')} size={84} />, e], ['= 4^4', e + 2]]} />
      <Stage>
        <g opacity={ease(f, t7 - 10, 10)}>
          <Diagram fn={BAD} cx={560} cy={580} R={185} home={NONE} dots={dots} />
        </g>
      </Stage>
      <Tx x={1050} y={330} start={t7} tex={'f(1) = 2'} size={72} />
      <Tx x={1050} y={450} start={t7b} tex={'f(f(1)) = 3'} size={72} />
      <Mk x={1050} y={590} start={wf(scene, 7, 'twice is not')} ok={false}><Tex tex={'f(f(1)) \\neq f(1)'} size={66} color={RED} /></Mk>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 180, width: 1180, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        Same set <Tex tex="\{1, 2, 3, 4\}" size={56} />, <Tex tex="f(f(x)) = f(x)" size={56} />, and{' '}
        <Mark on={wf(scene, 0, 'number one')}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="f(1) = 1" size={56} /></span></Mark>. How many functions?
      </div>
      <Stage>
        <Diagram fn={EX4} cx={1530} cy={560} R={190} s={0.9} arrow={[ease(f, wf(scene, 0, 'point to'), 16), 0, 0, 0]} houses />
      </Stage>
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = sq(scene, 1, 'three times two times two twelve');
  const r2 = sq(scene, 2, 'times nine');
  const tot = sq(scene, 3, 'one twelve nine one twenty three');
  const rows: { lab: string; at0: number; parts: Part[]; fn: number[]; from?: [string, number] }[] = [
    { lab: '1 home', at0: wf(scene, 0, 'the only home'), parts: [['1', wf(scene, 0, 'just one way')]], fn: EX1 },
    { lab: '2 homes', at0: wf(scene, 1, 'two homes'), parts: [['3', t2[0]], ['{}\\times2', t2[1]], ['{}\\times2', t2[3]], ['= 12', t2[5]]], fn: EX2, from: ['2, 3 or 4', t2[0] + 8] },
    { lab: '3 homes', at0: wf(scene, 2, 'three homes'), parts: [['3', wf(scene, 2, 'three ways')], ['{}\\times3', r2[0]], ['= 9', r2[1]]], fn: [1, 2, 3, 2], from: ['23, 24, 34', wf(scene, 2, 'the other two')] },
    { lab: '4 homes', at0: wf(scene, 2, 'four homes'), parts: [['1', wf(scene, 2, 'just one')]], fn: EX4 },
  ];
  const cur = rows.reduce((a, r, i) => (f >= r.at0 ? i : a), 0);
  return (
    <>
      {rows.map((r, i) => (
        <div key={i}>
          <Card x={100} y={170 + i * 110} w={1050} h={96} start={r.at0 - 3} />
          <Words x={130} y={186 + i * 110} start={r.at0} size={48} w={260} color={C.muted}>{r.lab}</Words>
          <EqSplit x={400} y={176 + i * 110} parts={r.parts} size={58} color={VIO} />
          {r.from && <Words x={905} y={186 + i * 110} start={r.from[1]} size={48} w={245} color={C.muted}>{r.from[0]}</Words>}
        </div>
      ))}
      <Stage>
        {f < rows[0].at0 + 8 && <Diagram fn={EX4} cx={1500} cy={340} R={170} s={0.9} arrow={[1, 0, 0, 0]} houses o={1 - ease(f, rows[0].at0, 8)} />}
        {rows.map((r, i) => (
          <g key={i} opacity={i === cur ? ease(f, r.at0, 8) : 0}>
            <Diagram fn={r.fn} cx={1500} cy={340} R={170} s={0.9} houses />
          </g>
        ))}
      </Stage>
      <EqSplit x={130} y={640} parts={[['1', tot[0]], ['{}+ 12', tot[1]], ['{}+ 9', tot[2]], ['{}+ 1', tot[3]], ['= 23', tot[4]]]} size={72} lastColor={GREEN} />
      <Answer x={1700} y={705} value="23" start={lineEnd(scene, 3)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const so = at(scene, 2, 0.1);
  return (
    <>
      <Stage>
        <Diagram fn={EX2} houses />
      </Stage>
      <Card x={1030} y={200} w={800} h={230} start={4} border={VIO} />
      <Tx x={1070} y={225} start={wf(scene, 0, 'f of f')} tex={'f(f(x)) = f(x)'} size={70} />
      <Tx x={1070} y={330} start={wf(scene, 0, 'every output')} tex={'\\Rightarrow'} size={64} color={VIO} />
      <Words x={1170} y={335} start={wf(scene, 0, 'every output')} size={52} w={700} color={GREEN} weight={900}>every output is a home</Words>
      <Card x={1030} y={560} w={800} h={190} start={wf(scene, 1, 'pick')} border={GREEN} />
      <Words x={1060} y={585} start={wf(scene, 1, 'pick')} size={52} w={800}>pick the homes,</Words>
      <Words x={1060} y={665} start={wf(scene, 1, 'send')} size={52} w={800} color={VIO}>send the rest to a home</Words>
      <SignOff start={so} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1Choices,
  'sol1-arrows': Sol1Arrows,
  'sol1-key': Sol1Key,
  'sol1-list': Sol1List,
  'sol2-teams': Sol2Teams,
  'sol2-list': Sol2List,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the plain diagram (no green, no answer) and the rule.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Twice', 'Equals', <span key="u" style={{ color: RED }}>Once?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: 520 }}>
        <Diagram fn={EX2} cx={340} cy={310} R={212} s={0.88} home={NONE} />
      </svg>
      <Tex tex="f(f(x)) = f(x)" size={64} />
    </div>
  </ThumbFrame>
);

export type { Scene };
