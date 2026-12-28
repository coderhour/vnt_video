import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-roots-climb-three-four-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const PU = C.violet; // root 1
const GR = C.primary; // root 2
const OR = '#f97316'; // root 3
const GOLD = C.blue; // straight line / whole path
const RED = C.red;
const COLS = [PU, GR, OR];

const R1 = T`\sqrt{x^2+9}`;
const R2 = T`\sqrt{(x-y)^2+16}`;
const R3 = T`\sqrt{(12-y)^2+25}`;
const ROOTS = [R1, R2, R3];
const V1 = T`\sqrt{x^2+36}`;
const V2 = T`\sqrt{(20-x)^2+81}`;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const WF = (s: Scene) => (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(s, i, phrase, skip, off, nth);

const Tag: React.FC<{ n: 1 | 2 | 3; s?: number }> = ({ n, s = 64 }) => (
  <span style={{ display: 'inline-flex', width: s, height: s, borderRadius: '50%', background: COLS[n - 1], color: '#fff', fontSize: s * 0.62, fontWeight: 900, alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{n}</span>
);
const R: React.FC<{ x: number; y: number; start: number; end?: number; dim?: number; gap?: number; children: React.ReactNode }> = ({ x, y, start, end, dim = 0, gap = 18, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : fadeTo(f, end, dim));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 22}px)` }}>{children}</div>
  );
};
/** One KaTeX row whose parts fade in one by one (a result shows only when it is said). */
const Parts: React.FC<{ x: number; y: number; size?: number; color?: string; parts: [string, number][] }> = ({ x, y, size = 54, color, parts }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 10) }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
const Note: React.FC<{ from: number; to?: number; y: number; x: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, y, x, w = 880, size = 50, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>{children}</div>;
};
const Hl: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; color: string }> = ({ x, y, w, h, from, to, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: color, opacity: o }} />;
};
const Box: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, color = PU, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 30px', textAlign: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center', boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string }> = ({ x, y, w, h, start, end, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 30, opacity: o, boxShadow: '0 10px 30px rgba(30,40,80,0.08)' }} />;
};
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  const p = pop(f, start);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${p})`, transformOrigin: 'left center' }}>{children}</div>;
};
const AnsChip: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center', boxShadow: '0 14px 36px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};
const Sparkle: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 40) return null;
  const rnd = mulberry32(77);
  return (
    <Stage>
      {Array.from({ length: 7 }, (_, i) => {
        const a = rnd() * Math.PI * 2;
        const d = 40 + rnd() * 90;
        const s = Math.sin((t / 40) * Math.PI);
        const px = x + Math.cos(a) * d * (0.4 + t / 40);
        const py = y + Math.sin(a) * d * (0.4 + t / 40) - 10;
        const r = (10 + rnd() * 14) * s;
        return <path key={i} d={`M ${px} ${py - r} L ${px + r * 0.3} ${py - r * 0.3} L ${px + r} ${py} L ${px + r * 0.3} ${py + r * 0.3} L ${px} ${py + r} L ${px - r * 0.3} ${py + r * 0.3} L ${px - r} ${py} L ${px - r * 0.3} ${py - r * 0.3} Z`} fill={C.amber} opacity={s} />;
      })}
    </Stage>
  );
};
const Op: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 60 }) => <span style={{ fontSize: size, fontWeight: 800 }}>{children}</span>;
/** Tex centred on (x, y). */
const TA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; from?: number; to?: number }> = ({ x, y, tex, size = 52, color, from = 0, to }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- the three roots, stacked ----------
const SumStack: React.FC<{ x: number; y: number; size: number; start?: number }> = ({ x, y, size, start = -14 }) => {
  const g = size * 1.85;
  return (
    <>
      {ROOTS.map((r, i) => (
        <R key={i} x={x} y={y + g * i} start={start + i * 3} gap={22}>
          <Tag n={(i + 1) as 1 | 2 | 3} s={size - 6} />
          <Tex tex={r} size={size} color={COLS[i]} />
        </R>
      ))}
      {[0, 1].map((i) => (
        <R key={`p${i}`} x={x + (size - 6) / 2 - size * 0.2} y={y + g * i + size * 1.3} start={start + 6} gap={0}>
          <Op size={size * 0.62}>+</Op>
        </R>
      ))}
    </>
  );
};
const stackY = (y: number, size: number, i: number) => y + size * 1.85 * i;

const CHOICES = [T`10\sqrt2`, T`12\sqrt2`, T`17`, T`14\sqrt2`, T`20`];
/** `lit(i)` = the frame choice i is read out; before it the chip is dimmed (pass a negative number for "always on"). */
const ChoicesRow: React.FC<{ x: number; y: number; size?: number; lit: (i: number) => number; w?: number }> = ({ x, y, size = 54, lit, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: w ? 'wrap' : 'nowrap', gap: w ? 16 : 22 }}>
      {CHOICES.map((c, i) => {
        const L = lit(i);
        const on = ease(f, L, 8);
        const flash = f >= L && f < L + 50;
        return (
          <div key={i} style={{ opacity: 0.4 + 0.6 * on, background: flash ? C.violetSoft : C.card, border: `4px solid ${flash ? PU : 'transparent'}`, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.9), fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- coordinate plane (maths coordinates, y up, equal scales) ----------
type Geo = { K: number; OX: number; OY: number; W: { x: number; y: number; w: number; h: number }; tx: number; ty: number };
// window x, y in [-0.8, 12.8], 55 px per unit
const G1: Geo = { K: 55, OX: 114, OY: 815, W: { x: 70, y: 120, w: 748, h: 726 }, tx: 12, ty: 12 };
// variant: x in [-1, 21], y in [-1, 16], 44 px per unit
const G2: Geo = { K: 44, OX: 114, OY: 815, W: { x: 70, y: 120, w: 968, h: 726 }, tx: 20, ty: 15 };
const pm = (g: Geo, x: number, y: number): Pt => [g.OX + g.K * x, g.OY - g.K * y];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number }> = ({ a, b, color, w = 8, o = 1, dash, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e = lerp(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 13, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

// faint unit grid, no numbers on the axes (the heights and points are labelled where they matter)
const PlaneBase: React.FC<{ g: Geo }> = ({ g }) => {
  const { W, OX, OY, K } = g;
  const xs = Array.from({ length: g.tx }, (_, i) => i + 1);
  const ys = Array.from({ length: g.ty }, (_, i) => i + 1);
  return (
    <g>
      <defs>
        <clipPath id="plc">
          <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={24} />
        </clipPath>
      </defs>
      <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g clipPath="url(#plc)">
        {xs.map((x) => (
          <line key={`x${x}`} x1={OX + K * x} y1={W.y} x2={OX + K * x} y2={W.y + W.h} stroke={C.line} strokeWidth={2} />
        ))}
        {ys.map((y) => (
          <line key={`y${y}`} x1={W.x} y1={OY - K * y} x2={W.x + W.w} y2={OY - K * y} stroke={C.line} strokeWidth={2} />
        ))}
        <line x1={W.x} y1={OY} x2={W.x + W.w} y2={OY} stroke={C.muted} strokeWidth={4} />
        <line x1={OX} y1={W.y} x2={OX} y2={W.y + W.h} stroke={C.muted} strokeWidth={4} />
      </g>
    </g>
  );
};

type PieceProps = {
  g: Geo;
  J: Pt[]; // O, P, Q, T in maths coordinates
  prog?: number[];
  legs?: number | number[]; // opacity of the leg triangles
  dash?: boolean;
  legLbl?: number | number[];
  legTxt?: string[][];
  glow?: number;
  jl?: (string | null)[]; // labels at P, Q, T
  jo?: number;
  w?: number;
  pin?: number;
};
const pk = (v: number | number[], i: number) => (Array.isArray(v) ? v[i] : v);
const Pieces: React.FC<PieceProps> = ({ g, J, prog = [1, 1, 1], legs = 0, dash = false, legLbl = 0, legTxt, glow = 0, jl = [null, null, null], jo = 1, w = 11, pin = 0 }) => {
  const Jp = J.map((p) => pm(g, p[0], p[1]));
  return (
    <>
      {glow > 0 && Jp.slice(0, 3).map((a, i) => <Seg key={`g${i}`} a={a} b={Jp[i + 1]} color={GOLD} w={w + 22} o={0.4 * glow} />)}
      {Jp.slice(0, 3).map((S, i) => {
        const E = Jp[i + 1];
        const K: Pt = [E[0], S[1]];
        const sz = 16;
        return (
          <g key={i}>
            {pk(legs, i) > 0 && (
              <>
                <Seg a={S} b={K} color={COLS[i]} w={5} o={0.55 * pk(legs, i)} dash={dash ? '12 10' : undefined} />
                <Seg a={K} b={E} color={COLS[i]} w={5} o={0.55 * pk(legs, i)} dash={dash ? '12 10' : undefined} />
                {!dash && <path d={`M ${K[0] - sz} ${K[1]} L ${K[0] - sz} ${K[1] - sz} L ${K[0]} ${K[1] - sz}`} fill="none" stroke={COLS[i]} strokeWidth={4} opacity={0.55 * pk(legs, i)} />}
              </>
            )}
            <Seg a={S} b={E} color={COLS[i]} w={w} prog={prog[i]} />
            {pk(legLbl, i) > 0 && legTxt && (
              <>
                <Lbl p={[(S[0] + K[0]) / 2 + (i === 1 ? 20 : 0), S[1] + (i === 0 ? -30 : 36)]} text={legTxt[i][0]} color={COLS[i]} o={pk(legLbl, i)} />
                <Lbl p={[K[0] + (i === 1 ? 16 : -16), (K[1] + E[1]) / 2]} text={legTxt[i][1]} color={COLS[i]} o={pk(legLbl, i)} anchor={i === 1 ? 'start' : 'end'} />
              </>
            )}
          </g>
        );
      })}
      {pin > 0 && [Jp[0], Jp[3]].map((p, i) => <circle key={`pin${i}`} cx={p[0]} cy={p[1]} r={27} fill="none" stroke={C.ink} strokeWidth={6} opacity={pin} />)}
      <Dot p={Jp[0]} color={C.ink} o={jo} />
      <Dot p={Jp[1]} color={C.ink} o={prog[0] >= 1 ? jo : 0} />
      <Dot p={Jp[2]} color={C.ink} o={prog[1] >= 1 ? jo : 0} />
      <Dot p={Jp[3]} color={C.ink} o={prog[2] >= 1 ? jo : 0} />
      {jl[0] && <Lbl p={[Jp[1][0] - 16, Jp[1][1] - 36]} text={jl[0]} anchor="end" />}
      {jl[1] && <Lbl p={[Jp[2][0] - 16, Jp[2][1] - 36]} text={jl[1]} anchor="end" />}
      {jl[2] && <Lbl p={[Jp[3][0] - 44, Jp[3][1] + 4]} text={jl[2]} anchor="end" />}
    </>
  );
};

const O: Pt = [0, 0];
const TT: Pt = [12, 12];
const GEN: Pt[] = [O, [6, 3], [8, 7], TT]; // x = 6, y = 8: runs 6, 2, 4; rises 3, 4, 5
const LEGT = [['x', '3'], ['y − x', '4'], ['12 − y', '5']];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  const g = W(0, 'which');
  const wig = (k: number) => (f > g ? Math.sin((f - g) * 0.9 + k) * 2 * (1 - ease(f, g + 24, 8)) : 0);
  const card = (x: number, y: number, start: number, a: string, k: number) => {
    const p = pop(f, start);
    return (
      p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, width: 740, height: 250, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.10)', transform: `scale(${p}) rotate(${wig(k)}deg)`, transformOrigin: 'left center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <Tex tex={a} size={72} />
          <Op size={60}>total = ?</Op>
        </div>
      )
    );
  };
  return (
    <>
      <SumStack x={110} y={130} size={78} />
      {card(1010, 130, W(0, 'zero'), T`x=0,\ y=0`, 0)}
      {card(1010, 460, W(0, 'eight'), T`x=4,\ y=8`, 2)}
      <Badge x={1010} y={726} start={g} color={C.violet}>
        Guess!
      </Badge>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const W = WF(scene);
  const S = 70;
  const hl: [number, number][] = [
    [1, 2],
    [2, 3],
    [3, 4],
  ];
  const lit = (i: number) => (i === 0 ? W(5, 'a') : i === 1 ? W(5, 'b') : i === 2 ? W(5, 'c') : i === 3 ? W(6, 'd') : W(6, 'e'));
  return (
    <>
      {hl.map(([a, b], i) => (
        <Hl key={i} x={90} y={stackY(120, S, i) - 14} w={900} h={S * 1.35 + 20} from={at(scene, a, 0.05)} to={at(scene, b, 0)} color={i === 0 ? C.violetSoft : i === 1 ? C.primarySoft : 'rgba(249,115,22,0.16)'} />
      ))}
      <SumStack x={130} y={120} size={S} />
      <R x={1080} y={150} start={-14} gap={18}>
        <Op size={54}>minimum value of</Op>
      </R>
      <R x={1080} y={250} start={-14} gap={14}>
        <Tag n={1} s={62} />
        <Op size={56}>+</Op>
        <Tag n={2} s={62} />
        <Op size={56}>+</Op>
        <Tag n={3} s={62} />
      </R>
      <R x={1080} y={350} start={-14}>
        <Op size={54}>over all real x and y</Op>
      </R>
      <Hl x={1060} y={135} w={500} h={92} from={W(4, 'minimum')} color={C.violetSoft} />
      <ChoicesRow x={130} y={650} lit={lit} />
    </>
  );
};

const GuessCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; head: string; rows: [string, number][]; tag?: { from: number; text: string } }> = ({ x, y, w, h, start, color, head, rows, tag }) => (
  <>
    <Card x={x} y={y} w={w} h={h} start={start - 4} color={color} />
    <R x={x + 30} y={y + 18} start={start} gap={14}>
      <Tex tex={head} size={56} />
    </R>
    {rows.map(([t, s], i) => (
      <R key={i} x={x + 30} y={y + 96 + i * 76} start={s}>
        <Tex tex={t} size={54} />
      </R>
    ))}
    {tag && <Badge x={x + w - 360} y={y + 8} start={tag.from} color={C.green}>{tag.text}</Badge>}
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  return (
    <>
      <SumStack x={90} y={120} size={58} />
      <GuessCard x={760} y={100} w={1060} h={350} start={W(0, 'pick')} color={C.violet} head={T`x=0,\ y=0`} rows={[[T`\sqrt9+\sqrt{16}+\sqrt{144+25}`, W(1, 'zero', 0, 20)], [T`=3+4+\sqrt{169}=3+4+13`, W(1, 'three')], [T`=20`, W(1, 'twenty')]]} />
      <GuessCard x={760} y={480} w={1060} h={350} start={W(0, 'pick', 0, 14)} color={f >= W(2, 'wins') ? C.green : C.violet} head={T`x=4,\ y=8`} rows={[[T`\sqrt{16+9}+\sqrt{16+16}+\sqrt{16+25}`, W(2, 'four', 0, 20)], [T`=5+\sqrt{32}+\sqrt{41}`, W(2, 'gives')], [T`\approx 17.06`, W(2, 'seventeen')]]} tag={{ from: W(2, 'wins'), text: 'smaller!' }} />
      <Badge x={70} y={480} start={W(3, 'lowest')} color={C.violet}>
        lowest of ALL = ?
      </Badge>
      <ChoicesRow x={50} y={600} w={700} size={48} lit={() => -100} />
    </>
  );
};

const Try: (a: string, b: string, c?: string) => SceneComponent = (a, b, c) => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {c ? <SumStack x={110} y={120} size={64} start={0} /> : (
        <>
          <R x={130} y={160} start={0} gap={22}><Tag n={1} s={74} /><Tex tex={a} size={80} color={PU} /></R>
          <R x={130} y={360} start={4} gap={22}><Tag n={2} s={74} /><Tex tex={b} size={80} color={GR} /></R>
          <R x={150} y={265} start={4} gap={0}><Op size={60}>+</Op></R>
        </>
      )}
      <Note from={6} x={130} y={560} size={52}>
        <span style={fadeUp(f, 6)}>{c ? 'Minimum value of the sum?' : 'Smallest value of the sum?'}</span>
      </Note>
      {c && <ChoicesRow x={130} y={680} size={50} lit={() => -100} />}
      <Countdown scene={scene} seconds={5} x={1480} y={400} tick={TICK} />
    </>
  );
};

// triangle with legs (w, h) in units of u px, right angle at bottom-right
const Tri: React.FC<{ x0: number; yb: number; w: number; h: number; u: number; color: string; start: number; hyp: string; legs: [string, string]; note: string; hypPos: Pt }> = ({ x0, yb, w, h, u, color, start, hyp, legs, note, hypPos }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const A: Pt = [x0, yb];
  const B: Pt = [x0 + w * u, yb];
  const Cc: Pt = [B[0], yb - h * u];
  const k = ease(f, start, 18);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <Seg a={A} b={B} color={C.muted} w={6} />
          <Seg a={B} b={Cc} color={C.muted} w={6} />
          <path d={`M ${B[0] - 18} ${B[1]} L ${B[0] - 18} ${B[1] - 18} L ${B[0]} ${B[1] - 18}`} fill="none" stroke={C.muted} strokeWidth={4} />
          <Seg a={A} b={Cc} color={color} w={12} prog={k} />
        </g>
      </Stage>
      <TA x={(A[0] + B[0]) / 2} y={yb + 46} tex={legs[0]} size={50} color={C.ink} from={start + 8} />
      <TA x={B[0] + 36} y={(B[1] + Cc[1]) / 2} tex={legs[1]} size={50} color={C.ink} from={start + 8} />
      <TA x={hypPos[0]} y={hypPos[1]} tex={hyp} size={52} color={color} from={start + 12} />
      <TA x={(A[0] + B[0]) / 2} y={yb + 120} tex={note} size={48} color={C.muted} from={start + 40} />
    </>
  );
};

const SolTriangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  const S = 52;
  const u = 64;
  const yb = 620;
  return (
    <>
      <Hl x={1130} y={stackY(120, S, 0) - 12} w={720} h={S * 1.4 + 20} from={W(0, 'two')} to={at(scene, 1, 0)} color={C.violetSoft} />
      <Hl x={1130} y={stackY(120, S, 1) - 12} w={720} h={S * 1.4 + 20} from={W(2, 'second')} to={W(3, 'third')} color={C.primarySoft} />
      <Hl x={1130} y={stackY(120, S, 2) - 12} w={720} h={S * 1.4 + 20} from={W(3, 'third')} color="rgba(249,115,22,0.16)" />
      <SumStack x={1160} y={120} size={S} start={0} />
      <R x={1160} y={440} start={W(0, 'pythagoras')} end={W(2, 'same')}>
        <Tex tex={T`\text{legs }a,\,b\ \to\ \sqrt{a^2+b^2}`} size={52} />
      </R>
      <R x={1160} y={470} start={W(2, 'same', 0, -8)}>
        <Tex tex={T`(x-y)^2=(y-x)^2`} size={56} />
      </R>
      {f < W(1, 'draw') && <Tri x0={90} yb={yb} w={6} h={3} u={u} color={C.ink} start={W(0, 'squares')} hyp={T`\sqrt{a^2+b^2}`} legs={['a', 'b']} note="" hypPos={[210, 395]} />}
      <Tri x0={90} yb={yb} w={6} h={3} u={u} color={PU} start={W(1, 'draw')} hyp={R1} legs={['x', '3']} note={T`9=3^2`} hypPos={[210, 395]} />
      <Tri x0={560} yb={yb} w={2} h={4} u={u} color={GR} start={W(2, 'second', 0, -10)} hyp={R2} legs={[T`y-x`, '4']} note={T`16=4^2`} hypPos={[690, 315]} />
      <Tri x0={770} yb={yb} w={4} h={5} u={u} color={OR} start={W(3, 'third')} hyp={R3} legs={[T`12-y`, '5']} note={T`25=5^2`} hypPos={[880, 205]} />
      <Note from={W(3, 'five')} x={1160} y={620} w={700} size={48} color={C.muted}>
        a negative leg just means:<br />
        go left
      </Note>
    </>
  );
};

const SolChain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  const st = [W(1, 'go'), W(2, 'go'), W(3, 'go')];
  const pr = st.map((s) => ease(f, s, 40));
  const legs = st.map((s) => ease(f, s, 20));
  const fl = 1 - ease(f, at(scene, 4, 0.05), 16);
  const glow = ease(f, at(scene, 4, 0.3), 20);
  const d = ease(f, at(scene, 4, 0.05), 16) > 0;
  const jl = [f >= W(1, 'land') ? '(x, 3)' : null, f >= W(2, 'land') ? '(y, 7)' : null, f >= W(3, 'land') ? '(12, 12)' : null];
  const Jp = GEN.map((p) => pm(G1, p[0], p[1]));
  return (
    <>
      <Stage>
        <PlaneBase g={G1} />
        <Pieces g={G1} J={GEN} prog={pr} legs={legs} dash={d} legLbl={legs.map((v) => v * fl)} legTxt={LEGT} glow={glow} jl={jl} w={11} />
        {f >= W(0, 'start') && f < W(1, 'go') && <Dot p={Jp[0]} color={C.ink} />}
      </Stage>
      <R x={870} y={150} start={W(2, 'land')}>
        <Tex tex={T`x+(y-x)=y`} size={56} />
      </R>
      <R x={870} y={250} start={W(2, 'land', 0, 14)}>
        <Tex tex={T`3+4=7`} size={56} />
      </R>
      <R x={870} y={380} start={W(3, 'land')}>
        <Tex tex={T`y+(12-y)=12`} size={56} />
      </R>
      <R x={870} y={480} start={W(3, 'land', 0, 14)}>
        <Tex tex={T`7+5=12`} size={56} />
      </R>
      <Box x={870} y={620} start={W(4, 'length')} color={GOLD}>
        total = length of this path
      </Box>
      <Note from={W(1, 'we')} x={870} y={780} w={960} size={48} color={C.muted}>
        x and y can be any numbers
      </Note>
    </>
  );
};

const PICKS: [number, number][] = [
  [6, 8],
  [9, 5],
  [1, 11],
  [6, 8],
];
const smooth = (t: number) => t * t * (3 - 2 * t);

const SolStraight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  const l = (i: number, t = 0) => at(scene, i, t);
  const t0 = l(0, 0.1);
  const t1 = l(0, 0.97);
  const u = Math.max(0, Math.min(3, ((f - t0) / (t1 - t0)) * 3));
  const s = Math.min(2, Math.floor(u));
  const q = smooth(u - s);
  const px = PICKS[s][0] + (PICKS[s + 1][0] - PICKS[s][0]) * q;
  const qx = PICKS[s][1] + (PICKS[s + 1][1] - PICKS[s][1]) * q;
  const J: Pt[] = [O, [px, 3], [qx, 7], TT];
  const dg = ease(f, W(1, 'straight'), 30);
  const tri = ease(f, W(2, 'twelve'), 16);
  const [a, b] = [pm(G1, 0, 0), pm(G1, 12, 12)];
  const c = pm(G1, 12, 0);
  const rail = ease(f, 6, 12);
  return (
    <>
      <Stage>
        <PlaneBase g={G1} />
        <Seg a={pm(G1, -0.7, 3)} b={pm(G1, 12.7, 3)} color={C.muted} w={5} dash="14 12" o={rail} />
        <Seg a={pm(G1, -0.7, 7)} b={pm(G1, 12.7, 7)} color={C.muted} w={5} dash="14 12" o={rail} />
        <Lbl p={pm(G1, 12.6, 3.5)} text="height 3" color={C.muted} anchor="end" o={rail * (1 - tri)} />
        <Lbl p={pm(G1, 0.2, 6.45)} text="height 7" color={C.muted} anchor="start" o={rail * (1 - tri)} />
        {tri > 0 && (
          <>
            <Seg a={a} b={c} color={C.muted} w={7} prog={tri} />
            <Seg a={c} b={b} color={C.muted} w={7} prog={tri} />
          </>
        )}
        <Seg a={a} b={b} color={GOLD} w={9} dash="22 14" prog={dg} />
        <Pieces g={G1} J={J} jl={[null, f < W(1, 'a') ? '(y, 7)' : null, '(12, 12)']} pin={ease(f, 4, 14)} />
        {f < W(1, 'a') && <Lbl p={[pm(G1, px, 3)[0] + 14, pm(G1, px, 3)[1] + 38]} text="(x, 3)" anchor="start" />}
        <Lbl p={pm(G1, 6, 0.6)} text="12" color={C.ink} o={tri} />
        <Lbl p={pm(G1, 11.2, 2.2)} text="12" color={C.ink} o={tri} />
      </Stage>
      <Note from={t0} x={870} y={110} w={980} size={48}>
        x and y change → the joints slide, the ends stay pinned
      </Note>
      <R x={870} y={260} start={W(1, 'never')}>
        <Tex tex={T`\text{bent path}\ \ge\ \text{straight line}`} size={54} />
      </R>
      <R x={870} y={345} start={W(2, 'twelve')}>
        <Tex tex={T`\text{legs }12\text{ and }12`} size={54} />
      </R>
      <Parts x={870} y={430} parts={[[T`12^2+12^2`, W(3, 'their')], [T`{}=144+144`, W(3, 'add')], [T`{}=288`, W(3, 'two')]]} />
      <Parts x={870} y={515} parts={[[T`288=144\cdot2`, W(3, 'forty')]]} />
      <Parts x={870} y={610} parts={[[T`\sqrt{288}`, W(4, 'root')], [T`{}=\sqrt{144\cdot2}`, W(4, 'or')], [T`{}=12\sqrt2`, W(4, 'twelve')]]} />
      <Box x={870} y={725} start={W(4, 'twelve', 0, 10)} color={GOLD}>
        <Tex tex={T`\text{total}\ \ge\ 12\sqrt2`} size={52} />
      </Box>
    </>
  );
};

const SolReach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  const sx = W(1, 'x');
  const sy = W(1, 'y');
  const px = 6 - 3 * ease(f, sx, 22);
  const qx = 8 - 1 * ease(f, sy, 22);
  const J: Pt[] = [O, [px, 3], [qx, 7], TT];
  const donePu = f >= sx + 22;
  const doneQ = f >= sy + 22;
  const aha = ease(f, sy + 22, 14) * (1 - ease(f, sy + 60, 20));
  const steps = Array.from({ length: 12 }, (_, k) => k);
  return (
    <>
      <Stage>
        <PlaneBase g={G1} />
        <Seg a={pm(G1, -0.7, 3)} b={pm(G1, 12.7, 3)} color={C.muted} w={4} dash="14 12" o={0.6} />
        <Seg a={pm(G1, -0.7, 7)} b={pm(G1, 12.7, 7)} color={C.muted} w={4} dash="14 12" o={0.6} />
        <Seg a={pm(G1, 0, 0)} b={pm(G1, 12, 12)} color={GOLD} w={9} dash="22 14" />
        {steps.map((k) => {
          const o = ease(f, W(0, 'climbs') + k * 5, 8);
          const [a0, a1, a2] = [pm(G1, k, k), pm(G1, k + 1, k), pm(G1, k + 1, k + 1)];
          return <path key={k} d={`M ${a0[0]} ${a0[1]} L ${a1[0]} ${a1[1]} L ${a2[0]} ${a2[1]}`} fill="none" stroke={GOLD} strokeWidth={6} opacity={o * 0.9} strokeLinejoin="round" />;
        })}
        <Pieces g={G1} J={J} jl={[donePu ? '(3, 3)' : null, doneQ ? '(7, 7)' : null, '(12, 12)']} glow={aha} pin={1} />
        {doneQ && <Sparkle x={pm(G1, 3, 3)[0]} y={pm(G1, 3, 3)[1]} start={sy + 22} />}
      </Stage>
      <Badge x={870} y={130} start={at(scene, 0, 0.1)} end={W(1, 'so')} color={GOLD}>
        = possible?
      </Badge>
      <R x={870} y={140} start={W(1, 'three', 0, 0, 1)}>
        <Tex tex={T`x=3`} size={64} color={PU} />
      </R>
      <R x={1170} y={140} start={W(1, 'seven', 0, 0, 1)}>
        <Tex tex={T`y=7`} size={64} color={GR} />
      </R>
      <R x={870} y={270} start={W(2, 'three')}>
        <Tex tex={T`\sqrt{9+9}=\sqrt{18}=3\sqrt2`} size={56} color={PU} />
      </R>
      <R x={870} y={380} start={W(2, 'four')}>
        <Tex tex={T`\sqrt{16+16}=\sqrt{32}=4\sqrt2`} size={56} color={GR} />
      </R>
      <R x={870} y={490} start={W(2, 'five')}>
        <Tex tex={T`\sqrt{25+25}=\sqrt{50}=5\sqrt2`} size={56} color={OR} />
      </R>
      <Parts x={870} y={610} parts={[[T`3\sqrt2+4\sqrt2+5\sqrt2`, W(3, 'they')], [T`{}=12\sqrt2`, W(3, 'twelve')]]} />
      <AnsChip x={870} y={730} start={lineEnd(scene, 3)} text="12√2 · B" />
      <Confetti x={1150} y={780} start={lineEnd(scene, 3)} seed={5} />
    </>
  );
};

const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  return (
    <>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.3), 14)}>
          <Seg a={[110, 330]} b={[330, 330]} color={C.muted} w={7} />
          <Seg a={[330, 330]} b={[330, 150]} color={C.muted} w={7} />
          <Seg a={[110, 330]} b={[330, 150]} color={C.ink} w={11} />
          <path d="M 310 330 L 310 310 L 330 310" fill="none" stroke={C.muted} strokeWidth={4} />
        </g>
      </Stage>
      <TA x={220} y={385} tex="a" size={52} from={W(0, 'a', 0, 0, 1)} />
      <TA x={375} y={240} tex="b" size={52} from={W(0, 'b')} />
      <R x={480} y={120} start={W(1, 'minus')}>
        <Tex tex={T`(a-b)^2\ \ge\ 0`} size={60} />
      </R>
      <R x={480} y={220} start={W(1, 'negative')}>
        <Tex tex={T`a^2-2ab+b^2\ \ge\ 0`} size={60} />
      </R>
      <R x={480} y={320} start={W(1, 'so')}>
        <Tex tex={T`a^2+b^2\ \ge\ 2ab`} size={60} color={C.green} />
      </R>
      <R x={480} y={430} start={W(2, 'add')}>
        <Tex tex={T`2(a^2+b^2)\ \ge\ a^2+2ab+b^2=(a+b)^2`} size={58} />
      </R>
      <R x={480} y={530} start={W(3, 'take')}>
        <Tex tex={T`\sqrt2\cdot\sqrt{a^2+b^2}\ \ge\ a+b`} size={58} />
      </R>
      <Card x={470} y={620} w={620} h={200} start={W(3, 'divide')} color={C.green} />
      <R x={510} y={642} start={W(3, 'divide', 0, 6)}>
        <Tex tex={T`\sqrt{a^2+b^2}\ \ge\ \dfrac{a+b}{\sqrt2}`} size={54} />
      </R>
      <Note from={W(3, 'each')} x={1140} y={685} w={720} size={48} color={C.muted}>
        still true if a is negative
      </Note>
    </>
  );
};

const SolAdd: SceneComponent = ({ scene }) => {
  const W = WF(scene);
  const f = useCurrentFrame();
  const rows = [T`\sqrt{x^2+9}\ge\dfrac{x+3}{\sqrt2}`, T`\sqrt{(x-y)^2+16}\ge\dfrac{y-x+4}{\sqrt2}`, T`\sqrt{(12-y)^2+25}\ge\dfrac{12-y+5}{\sqrt2}`];
  const gone = 1 - ease(f, W(4, 'this', 0, -6), 8);
  return (
    <>
      {rows.map((r, i) => (
        <R key={i} x={70} y={128 + i * 170} start={at(scene, 0, 0.35 + i * 0.2)} gap={18}>
          <Tag n={(i + 1) as 1 | 2 | 3} s={56} />
          <Tex tex={r} size={52} color={COLS[i]} />
        </R>
      ))}
      <R x={1010} y={118} start={W(1, 'letters')}>
        <Tex tex={T`\dfrac{\cancel{x}+3+\cancel{y}-\cancel{x}+4+12-\cancel{y}+5}{\sqrt2}`} size={50} />
      </R>
      <Parts x={1010} y={270} size={50} parts={[[T`=\dfrac{12+3+4+5}{\sqrt2}`, W(1, 'twelve')], [T`{}=\dfrac{24}{\sqrt2}`, W(1, 'twenty')]]} />
      <Parts x={1010} y={420} size={50} parts={[[T`=\dfrac{24\sqrt2}{2}`, W(2, 'over')], [T`{}=12\sqrt2`, W(2, 'twelve')]]} />
      <Box x={1010} y={575} start={W(2, 'twelve', 0, 0, 1)} color={C.green}>
        <Tex tex={T`\text{total}\ \ge\ 12\sqrt2`} size={52} />
      </Box>
      <div style={{ opacity: gone }}>
        <Parts x={110} y={730} size={54} parts={[[T`x=3`, W(3, 'three')], [T`,\quad y-x=4\Rightarrow y=7`, W(3, 'seven')], [T`,\quad 12-y=5\ \checkmark`, W(3, 'seven', 0, 14)]]} />
      </div>
      <Card x={110} y={704} w={1700} h={140} start={W(4, 'this')} color={C.green} />
      <R x={150} y={702} start={W(4, 'twelve')}>
        <Tex tex={T`12\text{ across}=12\text{ up}\ \checkmark\ \text{matching legs work}`} size={52} color={C.green} />
      </R>
      <R x={150} y={764} start={W(4, 'when')}>
        <Tex tex={T`\text{not equal}\ \to\ \text{draw the path}`} size={52} />
      </R>
    </>
  );
};

const LADDER = ['200', '288', '289', '392', '400'];
const LX = [110, 470, 790, 1130, 1500]; // ordered, not to scale: B and C almost touch
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  const k = (a: number) => ease(f, a, 10);
  const end = (i: number) => at(scene, i, 0.92);
  const strikes = [end(2), 0, end(1), end(3), end(0)]; // A, B, C, D, E
  const wrong = (a: number, b: number) => ({ x: 100, y: 126, w: 1720, h: 440, start: a, end: b, color: RED });
  const mini = (p: Pt): Pt => [1330 + p[0] * 30, 520 - p[1] * 30];
  const mp: Pt[] = [mini([0, 0]), mini([0, 3]), mini([0, 7]), mini([12, 12])];
  const mo = k(W(0, 'path')) * (1 - k(at(scene, 1, 0)));
  return (
    <>
      {/* ladder, there from the first frame */}
      {LADDER.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: LX[i], top: 650, width: 300, height: 110, boxSizing: 'border-box', background: C.card, border: `6px solid ${i === 1 ? C.green : C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 52, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
          <Tex tex={`\\sqrt{${n}}`} size={56} />
          {strikes[i] > 0 && k(strikes[i]) > 0.15 && <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${k(strikes[i])})`, transformOrigin: 'left' }} />}
        </div>
      ))}
      <TA x={LX[0] + 150} y={605} tex={T`\text{too short}`} size={48} color={RED} from={W(2, 'short')} to={at(scene, 3, 0)} />
      {/* E */}
      <Card {...wrong(0, at(scene, 1, 0))} />
      <Badge x={140} y={150} start={W(0, 'choice')} end={at(scene, 1, 0)} color={RED}>
        Choice E
      </Badge>
      <R x={150} y={255} start={W(0, 'twenty')} end={at(scene, 1, 0)} gap={18}>
        <Op size={56}><span style={{ color: RED }}>✗</span></Op>
        <Tex tex={T`x=0,\ y=0\ \to\ 3+4+13=20`} size={52} color={RED} />
      </R>
      <R x={150} y={370} start={W(0, 'longer')} end={at(scene, 1, 0)} gap={18}>
        <Op size={56}><span style={{ color: C.green }}>✓</span></Op>
        <Tex tex={T`\text{bent}\ >\ \text{straight}`} size={52} color={C.green} />
      </R>
      <Stage>
        <g opacity={mo}>
          <rect x={1300} y={140} width={420} height={410} rx={22} fill={C.card} stroke={C.line} strokeWidth={4} />
          <Seg a={mp[0]} b={mp[3]} color={GOLD} w={7} dash="14 10" prog={k(W(0, 'straight'))} />
          <Seg a={mp[0]} b={mp[1]} color={PU} w={10} />
          <Seg a={mp[1]} b={mp[2]} color={GR} w={10} />
          <Seg a={mp[2]} b={mp[3]} color={OR} w={10} />
          {mp.map((p, i) => <Dot key={i} p={p} color={C.ink} r={10} />)}
        </g>
      </Stage>
      {/* C */}
      <Card {...wrong(at(scene, 1, 0), at(scene, 2, 0))} />
      <Badge x={140} y={150} start={at(scene, 1, 0.05)} end={at(scene, 2, 0)} color={RED}>
        Choice C
      </Badge>
      <R x={150} y={255} start={W(1, 'rounded')} end={at(scene, 2, 0)} gap={18}>
        <Op size={56}><span style={{ color: RED }}>✗</span></Op>
        <Tex tex={T`12\sqrt2\approx16.97\ \to\ 17`} size={54} color={RED} />
      </R>
      <R x={150} y={370} start={W(1, 'exact')} end={at(scene, 2, 0)} gap={18}>
        <Op size={56}><span style={{ color: C.green }}>✓</span></Op>
        <Tex tex={T`17=\sqrt{289}\ >\ \sqrt{288}=12\sqrt2`} size={54} color={C.green} />
      </R>
      {/* A */}
      <Card {...wrong(at(scene, 2, 0), at(scene, 3, 0))} />
      <Badge x={140} y={150} start={at(scene, 2, 0.05)} end={at(scene, 3, 0)} color={RED}>
        Choice A
      </Badge>
      <R x={150} y={255} start={W(2, 'ten')} end={at(scene, 3, 0)} gap={18}>
        <Op size={56}><span style={{ color: RED }}>✗</span></Op>
        <Tex tex={T`\sqrt{10^2+10^2}=\sqrt{200}=10\sqrt2`} size={52} color={RED} />
      </R>
      <R x={150} y={370} start={W(2, 'short')} end={at(scene, 3, 0)} gap={18}>
        <Op size={56}><span style={{ color: C.green }}>✓</span></Op>
        <Tex tex={T`\text{the big legs are }12\text{ and }12`} size={52} color={C.green} />
      </R>
      {/* D */}
      <Card {...wrong(at(scene, 3, 0), 100000)} />
      <Badge x={140} y={150} start={at(scene, 3, 0.05)} color={RED}>
        Choice D
      </Badge>
      <R x={150} y={255} start={W(3, 'fourteen')} gap={18}>
        <Op size={56}><span style={{ color: RED }}>✗</span></Op>
        <Tex tex={T`\sqrt{14^2+14^2}=\sqrt{392}=14\sqrt2\approx19.80`} size={48} color={RED} />
      </R>
      <R x={150} y={370} start={W(3, 'four', 0, 0, 0)} gap={18}>
        <Op size={56}><span style={{ color: C.green }}>✓</span></Op>
        <Tex tex={T`x=4,\ y=8:\ \text{total}\approx17.06<19.80`} size={52} color={C.green} />
      </R>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const W = WF(scene);
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Hl x={90} y={125} w={1100} h={150} from={W(1, 'first')} to={l(2, 0)} color={C.violetSoft} />
      <Hl x={90} y={325} w={1500} h={150} from={W(2, 'second')} color={C.primarySoft} />
      <R x={130} y={150} start={l(0, 0.3)} gap={22}><Tag n={1} s={74} /><Tex tex={V1} size={80} color={PU} /></R>
      <R x={130} y={350} start={l(0, 0.4)} gap={22}><Tag n={2} s={74} /><Tex tex={V2} size={80} color={GR} /></R>
      <R x={150} y={260} start={l(0, 0.4)} gap={0}><Op size={60}>+</Op></R>
      <R x={130} y={560} start={W(2, 'smallest')} gap={18}>
        <Op size={56}>smallest sum =</Op>
        <Op size={56}>?</Op>
      </R>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G2;
  const slide = W(3, 'so');
  const jx = 13 - 5 * smooth(Math.max(0, Math.min(1, (f - slide) / 36)));
  const P = pm(g, jx, 6);
  const T2 = pm(g, 20, 15);
  const O2 = pm(g, 0, 0);
  const dg = ease(f, W(2, 'four'), 24);
  const c = pm(g, 20, 0);
  const landed = f >= W(3, 'eight');
  return (
    <>
      <Stage>
        <PlaneBase g={g} />
        <Seg a={pm(g, -0.8, 6)} b={pm(g, 20.8, 6)} color={C.muted} w={4} dash="14 12" o={ease(f, W(3, 'height'), 12)} />
        {/* legs of the two small triangles */}
        {f < W(2, 'four') && (
          <>
            <Seg a={O2} b={pm(g, jx, 0)} color={PU} w={5} o={0.55} />
            <Seg a={pm(g, jx, 0)} b={P} color={PU} w={5} o={0.55} />
            <Seg a={P} b={pm(g, 20, 6)} color={GR} w={5} o={0.55} />
            <Seg a={pm(g, 20, 6)} b={T2} color={GR} w={5} o={0.55} />
          </>
        )}
        <Seg a={O2} b={T2} color={GOLD} w={9} dash="22 14" prog={dg} />
        <Seg a={O2} b={P} color={PU} w={11} />
        <Seg a={P} b={T2} color={GR} w={11} />
        {f >= W(2, 'four') && (
          <>
            <Seg a={O2} b={c} color={C.muted} w={7} prog={dg} />
            <Seg a={c} b={T2} color={C.muted} w={7} prog={dg} />
          </>
        )}
        {[1, 2, 3, 4, 5].map((k) => {
          const a0 = pm(g, 4 * (k - 1), 3 * (k - 1));
          const a1 = pm(g, 4 * k, 3 * (k - 1));
          const a2 = pm(g, 4 * k, 3 * k);
          return <path key={k} d={`M ${a0[0]} ${a0[1]} L ${a1[0]} ${a1[1]} L ${a2[0]} ${a2[1]}`} fill="none" stroke={GOLD} strokeWidth={5} opacity={ease(f, W(3, 'four') + k * 8, 10) * 0.8} strokeLinejoin="round" />;
        })}
        <Dot p={O2} color={C.ink} />
        <Dot p={P} color={C.ink} />
        <Dot p={T2} color={C.ink} />
        {(landed || f < W(2, 'four')) && <Lbl p={[P[0] - 14, P[1] - 38]} text={landed ? '(8, 6)' : '(x, 6)'} anchor="end" />}
        <Lbl p={[T2[0] - 26, T2[1] + 2]} text="(20, 15)" anchor="end" />
        <Lbl p={pm(g, 10, 0.75)} text="20" o={dg} />
        <Lbl p={pm(g, 19, 7.5)} text="15" o={dg} />
      </Stage>
      <R x={1100} y={120} start={W(0, 'fifteen')}>
        <Tex tex={T`\text{up: }6+9=15`} size={56} />
      </R>
      <R x={1100} y={205} start={W(1, 'across')}>
        <Tex tex={T`\text{across: }x+(20-x)=20`} size={54} />
      </R>
      <Parts x={1100} y={290} size={54} parts={[[T`\sqrt{400+225}`, W(2, 'four')], [T`{}=\sqrt{625}`, W(2, 'six')]]} />
      <R x={1100} y={370} start={W(2, 'twenty', 0, 0, 2)}>
        <Tex tex={T`=25`} size={64} color={C.green} />
      </R>
      <Parts x={1100} y={455} size={54} parts={[[T`20:15=4:3`, W(3, 'four')], [T`{}\;\to\;x=8`, W(3, 'eight')]]} />
      <R x={1100} y={540} start={W(4, 'ten')}>
        <Tex tex={T`\sqrt{8^2+6^2}=\sqrt{100}=10`} size={52} color={PU} />
      </R>
      <R x={1100} y={622} start={W(4, 'fifteen')}>
        <Tex tex={T`\sqrt{12^2+9^2}=\sqrt{225}=15`} size={52} color={GR} />
      </R>
      <AnsChip x={1100} y={715} start={lineEnd(scene, 4)} text="10 + 15 = 25" />
    </>
  );
};

const MiniPath: React.FC<{ x: number; y: number; w: number; h: number; s: number }> = ({ x, y, w, h, s }) => {
  const bent: Pt[] = [[0, 0], [6, 3], [8, 7], [12, 12]];
  const line: Pt[] = [[0, 0], [3, 3], [7, 7], [12, 12]];
  const pts = bent.map(([a, b], i) => [a + (line[i][0] - a) * s, b + (line[i][1] - b) * s] as Pt);
  const p = pts.map(([a, b]) => [x + (a / 12) * w, y + h - (b / 12) * h] as Pt);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Seg key={i} a={p[i]} b={p[i + 1]} color={s > 0.9 ? GOLD : COLS[i]} w={12} />
      ))}
      {p.map((q, i) => <Dot key={i} p={q} color={C.ink} r={11} />)}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = WF(scene);
  const s = ease(f, W(1, 'straight'), 40);
  return (
    <>
      <Card x={110} y={130} w={1700} h={320} start={at(scene, 0, 0.1)} color={PU} />
      <R x={150} y={170} start={W(0, 'roots')} gap={20}>
        <Tex tex={T`\sqrt{\square^2+\triangle^2}+\sqrt{\square^2+\triangle^2}+\cdots`} size={56} />
      </R>
      <R x={150} y={310} start={W(0, 'join')} gap={20}>
        <Tex tex={T`\to\ \text{one path}`} size={64} color={C.green} />
      </R>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.3), 14)}>
          <MiniPath x={1330} y={170} w={400} h={240} s={s} />
        </g>
      </Stage>
      <Card x={110} y={500} w={1700} h={250} start={W(1, 'straight')} color={GOLD} />
      <R x={150} y={530} start={W(1, 'straight', 0, 6)} gap={20}>
        <Tex tex={T`\text{straight}=\text{shortest}\ \checkmark`} size={64} />
      </R>
      <Note from={W(1, 'check')} x={150} y={650} w={1600} size={50} color={C.muted}>
        Then check: can the joints land on the line?
      </Note>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try(R1, R2, R3),
  'sol1-triangle': SolTriangle,
  'sol1-chain': SolChain,
  'sol1-straight': SolStraight,
  'sol1-reach': SolReach,
  'sol2-rule': SolRule,
  'sol2-add': SolAdd,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try(V1, V2),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three roots stacked + "x = 0, y = 0 ?"; no path, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Is Zero</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Best?</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {ROOTS.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: 70 + i * 140, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Tag n={(i + 1) as 1 | 2 | 3} s={52} />
          <Tex tex={r} size={52} color={COLS[i]} />
        </div>
      ))}
      {[0, 1].map((i) => (
        <div key={`p${i}`} style={{ position: 'absolute', left: 0, top: 140 + i * 140, width: 52, textAlign: 'center', lineHeight: '60px' }}><Op size={56}>+</Op></div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 540, background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>x = 0, y = 0 ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
