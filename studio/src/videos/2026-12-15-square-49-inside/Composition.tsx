import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-square-49-inside';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = '#6b7280';
const ORG = '#f59e0b';
const NAVY = '#1e3a8a';
const TEAL = '#06b6d4';
const GREY = '#c9ccd3';
const ST = T`\text{steps}`;

// ---------- word timing (words.json: frame of each spoken word within its line) ----------
type Words = Record<string, [string, number][]>;
const NORM: Words = Object.fromEntries(
  Object.entries(WORDS as unknown as Words).filter(([k]) => !k.endsWith(":segs")).map(([k, v]) => [k, v.flatMap(([w, f]) => w.toLowerCase().split('-').filter(Boolean).map((p): [string, number] => [p, f]))]),
);
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word inside the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = NORM[`${s.id}:${i}`];
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = NORM[`${s.id}:${i}`];
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = NORM[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const G = (t: string) => <span style={{ color: OK }}>{t}</span>;
const X_ = (t = '✗') => <span style={{ color: RED }}>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are 0.78 x size text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: string; gap?: number; h?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, box, gap = 14, h,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', ...(h ? { height: h } : {}), transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(box ? { border: `6px solid ${box}`, borderRadius: 24, padding: '4px 24px', background: '#fff' } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; bg?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, bg, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)),
      ...(bg ? { background: bg, borderRadius: 16, padding: '2px 16px' } : {}) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The pinned result of Pick's theorem, top right. */
const Pinned: React.FC<{ start?: number }> = ({ start = 0 }) => (
  <EqSplit x={1130} y={150} parts={[[T`\text{area} = 48 + 2 \times ${ST}`, start]]} size={56} box={OK} />
);

// ---------- lattice figures (SVG on the full frame; maths y points up) ----------
type P = [number, number];
const sqr = (a: number, b: number, x0 = 0, y0 = 0): P[] => [[x0, y0], [x0 + a, y0 + b], [x0 + a - b, y0 + b + a], [x0 - b, y0 + a]];
const classify = (c: P[]) => {
  const xs = c.map((p) => p[0]);
  const ys = c.map((p) => p[1]);
  const inside: P[] = [];
  const edge: P[] = [];
  for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const cr = c.map((p, i) => {
        const q = c[(i + 1) % 4];
        return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
      });
      if (cr.every((v) => v > 0) || cr.every((v) => v < 0)) inside.push([x, y]);
      else if (cr.every((v) => v >= 0) || cr.every((v) => v <= 0)) edge.push([x, y]);
    }
  }
  return { inside, edge };
};
const SQ71: P[] = [[1, 0], [8, 1], [7, 8], [0, 7]];
const SQ64: P[] = [[4, 0], [10, 4], [6, 10], [0, 6]];
const SQ80: P[] = [[0, 0], [8, 0], [8, 8], [0, 8]];
const MID64: P[] = [[7, 2], [8, 7], [3, 8], [2, 3]];
const V51: P[] = [[1, 0], [6, 1], [5, 6], [0, 5]];
const V44: P[] = [[4, 0], [8, 4], [4, 8], [0, 4]];
const V60: P[] = [[0, 0], [6, 0], [6, 6], [0, 6]];

const S = 56;
type Geo = { ox: number; oy: number; s?: number };
const px = (g: Geo, p: P): P => [g.ox + p[0] * (g.s ?? S), g.oy - p[1] * (g.s ?? S)];
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const GridDots: React.FC<Geo & { n: number; start?: number; end?: number }> = ({ n, start = 0, end = INF, ...g }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  return (
    <Svg>
      <g opacity={o}>
        {Array.from({ length: (n + 1) * (n + 1) }, (_, k) => {
          const [x, y] = px(g, [k % (n + 1), Math.floor(k / (n + 1))]);
          return <circle key={k} cx={x} cy={y} r={5} fill={GREY} />;
        })}
      </g>
    </Svg>
  );
};

const Seg: React.FC<Geo & { a: P; b: P; color: string; from: number; to?: number; dur?: number; width?: number; dash?: boolean }> = ({ a, b, color, from, to = INF, dur = 22, width = 6, dash = false, ...g }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const [x1, y1] = px(g, a);
  const [x2, y2] = px(g, b);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const p = ease(f, from, dur);
  return (
    <Svg>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={1 - ease(f, to - 7, 7)}
        strokeDasharray={dash ? '14 12' : len} strokeDashoffset={dash ? 0 : len * (1 - p)} {...(dash ? { opacity: p * (1 - ease(f, to - 7, 7)) } : {})} />
    </Svg>
  );
};

const Dt: React.FC<Geo & { p: P; color: string; from: number; to?: number; r?: number; ring?: boolean }> = ({ p, color, from, to = INF, r = 9, ring = true, ...g }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const [x, y] = px(g, p);
  return (
    <Svg>
      <circle cx={x} cy={y} r={r * Math.min(1.25, pop(f, from))} fill={color} stroke={ring ? '#fff' : 'none'} strokeWidth={3} opacity={1 - ease(f, to - 7, 7)} />
    </Svg>
  );
};

/** A lattice square: outline (draws on), optional green inside dots, purple corners and teal side dots. */
const SqFig: React.FC<Geo & { corners: P[]; color: string; from: number; to?: number; inside?: number; edge?: number; fill?: boolean; grey?: boolean; flash?: number }> = ({
  corners, color, from, to = INF, inside = INF, edge = INF, fill = true, grey = false, flash = INF, ...g
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const k = (g.s ?? S) / S;
  const { inside: ins, edge: ed } = classify(corners);
  const o = ease(f, from, 8) * (1 - ease(f, to - 7, 7));
  const pts = corners.map((c) => px(g, c));
  const col = grey ? GREY : color;
  const fl = f >= flash ? 1 + 0.5 * Math.sin(Math.PI * Math.min(1, (f - flash) / 30)) : 1;
  return (
    <Svg>
      <g opacity={o}>
        {fill && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={col} fillOpacity={0.12} />}
        <polygon points={pts.map((p) => p.join(',')).join(' ')} pathLength={1} fill="none" stroke={col} strokeWidth={Math.max(3, 5 * k)} strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, from, 22)} />
        {!grey && f >= inside && ins.map((p, i) => {
          const [x, y] = px(g, p);
          return <circle key={i} cx={x} cy={y} r={7 * k * Math.min(1, pop(f, inside + (i % 7)))} fill="#0cc281" />;
        })}
        {!grey && f >= edge && ed.map((p, i) => {
          const [x, y] = px(g, p);
          const corner = corners.some((c) => c[0] === p[0] && c[1] === p[1]);
          return <circle key={i} cx={x} cy={y} r={(corner ? 9 : 10) * k * fl * Math.min(1, pop(f, edge + (i % 5)))} fill={corner ? VIO : TEAL} stroke="#fff" strokeWidth={Math.max(1.5, 3 * k)} />;
        })}
      </g>
    </Svg>
  );
};

const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <Svg>
      <g stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={p}>
        <line x1={x} y1={y} x2={x + w} y2={y + h} />
        <line x1={x + w} y1={y} x2={x} y2={y + h} />
      </g>
    </Svg>
  );
};

// ---------- the generic (pre-pause) square: rotated 20 degrees, no lattice, no lengths ----------
const DECO: P[] = [[-0.22, -0.27], [0.17, -0.3], [0.29, 0.13], [-0.31, 0.22], [0.08, 0.31]];
const THUMB_DECO: P[] = [[-0.38, -0.36], [0.37, -0.39], [-0.36, 0.39], [0.39, 0.35], [0.02, -0.42]];
const GenSq: React.FC<{ cx: number; cy: number; L: number; from?: number; corners?: number; badge?: 'full' | 'num' | 'none'; big?: number }> = ({ cx, cy, L, from = 0, corners = INF, badge = 'full', big = 96 }) => {
  const f = useCurrentFrame();
  const a = (20 * Math.PI) / 180;
  const rot = (p: P): P => [cx + p[0] * Math.cos(a) - p[1] * Math.sin(a), cy + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const co = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P[]).map((p) => rot([(p[0] * L) / 2, (p[1] * L) / 2]));
  return (
    <>
      <Svg>
        <g opacity={ease(f, from, 12)}>
          <polygon points={co.map((p) => p.join(',')).join(' ')} fill={ORG} fillOpacity={0.14} stroke={ORG} strokeWidth={7} strokeLinejoin="round" />
          {(badge === 'full' ? DECO : []).map((d, i) => {
            const [x, y] = rot([d[0] * L, d[1] * L]);
            return <circle key={i} cx={x} cy={y} r={11} fill="#0cc281" opacity={0.85} />;
          })}
          {f >= corners && co.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={14 * Math.min(1, pop(f, corners + i * 4))} fill={VIO} stroke="#fff" strokeWidth={4} />)}
        </g>
      </Svg>
      {badge !== 'none' && (
        <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%, -50%)', textAlign: 'center', background: '#fff', borderRadius: 26, padding: badge === 'full' ? '6px 24px 10px' : '4px 20px', boxShadow: '0 6px 20px rgba(30,40,80,0.16)', opacity: ease(f, from, 12), lineHeight: 1.05 }}>
          <div style={{ fontSize: badge === 'full' ? big : 72, fontWeight: 900, color: '#0cc281' }}>49</div>
          <div style={{ fontSize: badge === 'full' ? Math.max(48, big / 2) : 48, fontWeight: 800 }}>{badge === 'full' ? 'dots inside' : 'inside'}</div>
        </div>
      )}
    </>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m2b?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m2b = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A square has {mk(m1, 'all four corners at lattice points')} {mk(m2, '(points whose coordinates are both integers)')}. Its sides {mk(m2b, 'do not have to be parallel to the axes')}. {mk(m3, 'Exactly 49 lattice points lie strictly inside')} the square. What is the {mk(m4, 'sum of all possible areas')} of the square?
    </div>
  );
};
const CHOICES = ['64', '102', '114', '116', '166'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 3px 12px rgba(30,40,80,0.10)',
            transform: `scale(${(1 + 0.08 * p) * Math.min(1.1, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>  {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro / question / asked / pause ----------
const I = { cx: 700, cy: 500, L: 440 };
const Q = { cx: 300, cy: 410, L: 380 };
const Intro: SceneComponent = ({ scene }) => (
  <>
    <GenSq cx={I.cx} cy={I.cy} L={I.L} />
    <Label x={1040} y={260} center={false} size={60} weight={900} start={wf(scene, 0, "rhea's")} color={VIO}>Rhea&apos;s square</Label>
    <Chip x={1040} y={470} start={wf(scene, 0, 'guess')} color={VIO} size={72}>Guess its area!</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'sixty four'), wf(scene, 3, 'one hundred two'), wf(scene, 3, 'one hundred fourteen'), wf(scene, 3, 'one hundred sixteen'), wf(scene, 3, 'one hundred sixty six', 0, 0, 0)];
  return (
    <>
      <GenSq cx={I.cx + (Q.cx - I.cx) * k} cy={I.cy + (Q.cy - I.cy) * k} L={I.L + (Q.L - I.L) * k} />
      <Label x={Q.cx} y={680} size={48} weight={800} color={VIO} start={20}>Rhea&apos;s square</Label>
      <QCard x={600} y={150} w={1280} sz={48} m1={wf(scene, 0, 'all four corners')} m2={wf(scene, 1, 'points whose')} m2b={wf(scene, 1, 'may be tilted')} m3={wf(scene, 2, 'exactly')} m4={wf(scene, 2, 'what is the sum')} />
      <ChoiceRow x={600} y={700} size={48} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const edgeAt = wf(scene, 0, 'edges');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={472} size={48} />
      <GenSq cx={1240} cy={705} L={200} corners={edgeAt} badge="num" />
      <Chip x={1400} y={660} start={edgeAt + 6} color={VIO} soft size={48}>edge: not inside</Chip>
      <EqSplit x={80} y={605} size={56} parts={[[W('inside = strictly inside only:'), wf(scene, 0, 'only')], [<span key="n" style={{ color: OK }}>49</span>, wf(scene, 0, 'forty nine')]]} />
      <EqSplit x={80} y={710} size={56} parts={[[W('Goal: every possible area → add them'), wf(scene, 1, 'we need')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={620} size={48} />
    <GenSq cx={1230} cy={700} L={200} badge="num" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: Pick's theorem ----------
const G0: Geo = { ox: 110, oy: 760 };
const RX = 830;
const Pick: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const s1 = w(3, 'so'), s2 = w(3, 'two', 0, 0, 0);
  const sideT = [L5 + 4, L5 + 28, L5 + 52];
  const b0 = w(4, 'each side'), b1 = w(4, 'so');
  const bt = (k: number) => Math.round(b0 + ((b1 - b0) * k) / 8);
  return (
    <>
      <GridDots n={10} {...G0} />
      <Chip x={RX} y={170} start={w(0, "pick's theorem")} color={VIO} size={56}>Pick&apos;s theorem</Chip>
      <EqSplit x={RX} y={240} size={56} parts={[[T`\text{Area} =`, w(1, 'area')], [T`\text{inside}`, w(1, 'inside')], [T`{}+ \dfrac{1}{2} \cdot \text{edge}`, w(1, 'half')], [T`{}- 1`, w(1, 'minus')]]} />
      {/* L3: one side */}
      <Seg {...G0} a={[4, 0]} b={[10, 4]} color={VIO} from={L3 + 6} />
      <Dt {...G0} p={[4, 0]} color={VIO} from={w(2, 'dots')} />
      <Dt {...G0} p={[10, 4]} color={VIO} from={w(2, 'dots', 0, 8)} />
      {/* L4: across / up, midpoint, two steps */}
      <Label x={RX} y={370} center={false} size={48} weight={700} color={MUT} start={L4 + 4} w={1030}>steps = greatest common factor<br />of across and up</Label>
      <Seg {...G0} a={[4, 0]} b={[10, 0]} color={GREY} from={w(3, 'six')} dash width={5} />
      <Seg {...G0} a={[10, 0]} b={[10, 4]} color={GREY} from={w(3, 'four')} dash width={5} />
      <Label x={px(G0, [7, 0])[0]} y={px(G0, [0, 0])[1] + 18} size={48} start={w(3, 'six')} color={MUT}>6 across</Label>
      <Label x={px(G0, [10, 2])[0] + 22} y={px(G0, [0, 2])[1] - 30} center={false} size={48} start={w(3, 'four')} color={MUT}>4 up</Label>
      <Dt {...G0} p={[7, 2]} color={TEAL} from={w(3, 'halfway')} r={11} />
      <Seg {...G0} a={[4, 0]} b={[7, 2]} color={ORG} from={s1} to={s1 + 26} dur={8} width={11} />
      <Seg {...G0} a={[7, 2]} b={[10, 4]} color={ORG} from={s2 + 4} to={s2 + 30} dur={8} width={11} />
      <Label x={355} y={625} size={48} start={s1} end={s1 + 50} bg="#fff" color={ORG}>step 1</Label>
      <Label x={500} y={515} size={48} start={s2 + 4} end={s2 + 54} bg="#fff" color={ORG}>step 2</Label>
      <Chip x={RX} y={495} start={w(3, 'steps')} color={TEAL} size={48}>2 steps</Chip>
      {/* L5: whole square, beads */}
      <Seg {...G0} a={[10, 4]} b={[6, 10]} color={VIO} from={sideT[0]} />
      <Seg {...G0} a={[6, 10]} b={[0, 6]} color={VIO} from={sideT[1]} />
      <Seg {...G0} a={[0, 6]} b={[4, 0]} color={VIO} from={sideT[2]} />
      {([[[4, 0], 0], [[7, 2], 1], [[10, 4], 2], [[8, 7], 3], [[6, 10], 4], [[3, 8], 5], [[0, 6], 6], [[2, 3], 7]] as [P, number][]).map(([p, k]) => (
        <Dt key={k} {...G0} p={p} color={k % 2 ? TEAL : VIO} from={Math.max(L5 + 6, bt(k))} r={k % 2 ? 11 : 10} />
      ))}
      <EqSplit x={RX} y={580} size={56} parts={[[T`\text{edge dots} = 4 \times ${ST}`, w(4, 'four')]]} />
      {/* L6: the inside dots and the formula */}
      <SqFig {...G0} corners={SQ64} color="rgba(0,0,0,0)" from={w(5, 'forty nine') - 2} inside={w(5, 'forty nine')} fill={false} />
      <EqSplit x={RX} y={655} size={56} parts={[[T`49`, w(5, 'forty nine')], [T`{}+ 2 \times ${ST}`, w(5, 'plus')], [T`{}- 1`, w(5, 'minus')]]} />
      <EqSplit x={RX} y={730} size={56} box={OK} parts={[[T`= 48 + 2 \times ${ST}`, w(5, 'forty eight')]]} />
    </>
  );
};

// ---------- solution 1: bound ----------
const GM: Geo = { ox: 150, oy: 460, s: 56 };
const Bound: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const c1 = 150, c2 = 330, c3 = 800;
  const t0 = w(3, 'fifty'), t1 = w(3, 'sixty four');
  const ev = ['50', '52', '54', '56', '58', '60', '62', '64'];
  const [a8, a48, a16, a64a, a8b, a64b] = [w(1, 'eight'), w(1, 'forty eight'), w(1, 'sixteen'), w(1, 'sixty four'), w(1, 'eight times eight'), w(1, 'sixty four', 0, 0, 1)];
  return (
    <>
      <Pinned />
      {/* L1 */}
      <Win from={0} to={L2}>
        <GridDots n={4} ox={150} oy={460} start={0} />
      </Win>
      <GridMiniClip scene={scene} to={L2} />
      <Label x={150} y={500} center={false} size={48} color={ORG} start={w(0, 'each step')} end={L2}>each step ≥ 1 unit</Label>
      <Eq x={150} y={600} start={w(0, 'area is at least')} end={L2} size={60} tex={T`\text{area} \ge ${ST} \times ${ST}`} />
      {/* L2-L3 table */}
      <Label x={c1} y={250} center={false} size={48} weight={800} color={MUT} start={L2 + 4}>steps</Label>
      <Label x={c2} y={250} center={false} size={48} weight={800} color={MUT} start={L2 + 4}>48 + 2 × steps</Label>
      <Label x={c3} y={250} center={false} size={48} weight={800} color={MUT} start={L2 + 4}>steps × steps</Label>
      <EqSplit x={c1 + 20} y={325} size={56} color={OK} parts={[[T`8`, a8]]} />
      <EqSplit x={c2} y={325} size={56} color={OK} parts={[[T`48 + 16`, a48], [T`= 64`, a64a]]} />
      <EqSplit x={c3} y={325} size={56} color={OK} parts={[[T`8 \times 8`, a8b], [T`= 64`, a64b]]} />
      <Label x={1230} y={335} center={false} size={48} weight={900} color={OK} start={w(1, 'just fits')}>just fits!</Label>
      <EqSplit x={c1 + 20} y={415} size={56} color={RED} parts={[[T`9`, w(2, 'nine')]]} />
      <EqSplit x={c3} y={415} size={56} color={RED} parts={[[T`9 \times 9`, w(2, 'eighty one')], [T`= 81`, w(2, 'eighty one', 1)]]} />
      <EqSplit x={c2} y={415} size={56} color={RED} parts={[[T`48 + 18`, w(2, 'forty eight')], [T`= 66`, w(2, 'sixty six', 1)]]} />
      <Label x={c1} y={500} center={false} size={48} weight={800} color={MUT} start={w(2, 'worse', 0, -20)}>more steps: worse</Label>
      {/* L4 */}
      {ev.map((v, k) => (
        <Chip key={v} x={c1 + k * 125} y={595} start={Math.round(t0 + ((t1 - t0) * k) / 7)} color={VIO} soft size={48}>{v}</Chip>
      ))}
      <EqSplit x={c1} y={690} size={60} parts={[[T`\text{area} =`, w(3, 'pythagoras')], [T`\text{across}^2`, w(3, 'across')], [T`{}+ \text{up}^2`, w(3, 'plus')]]} />
    </>
  );
};
/** The one-side mini figure of line 1: a side with two steps, one of them marked. */
const GridMiniClip: React.FC<{ scene: Scene; to: number }> = ({ scene, to }) => (
  <>
    <Seg {...GM} a={[0, 0]} b={[4, 2]} color={VIO} from={6} to={to} />
    <Dt {...GM} p={[0, 0]} color={VIO} from={6} to={to} />
    <Dt {...GM} p={[2, 1]} color={TEAL} from={14} to={to} r={11} />
    <Dt {...GM} p={[4, 2]} color={VIO} from={14} to={to} />
    <Seg {...GM} a={[0, 0]} b={[2, 1]} color={ORG} from={wf(scene, 0, 'each step')} to={to} width={11} dur={10} />
  </>
);

// ---------- solution 1: the list ----------
const ROWS_Y = [268, 352, 436, 520, 604, 688];
const List: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L3, L4, L6, L7, L8] = [at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 5), at(scene, 6), at(scene, 7)];
  const x = 760;
  const end = lineEnd(scene, 7);
  const OKm = G('✓');
  return (
    <>
      <Pinned />
      <GridDots n={10} {...G0} end={L7} />
      <SqFig {...G0} corners={SQ71} color={ORG} from={4} to={L2} inside={w(0, 'forty eight') } edge={w(0, 'no dots')} />
      <Seg {...G0} a={[0, 0]} b={[5, 5]} color={RED} from={L2 + 4} to={L3} />
      {[[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]].map((p, k) => <Dt key={k} {...G0} p={p as P} color={RED} from={L2 + 10 + k * 8} to={L3} r={11} />)}
      <SqFig {...G0} corners={SQ64} color={VIO} from={L3 + 4} to={L4} edge={w(2, 'two steps')} />
      <SqFig {...G0} corners={SQ80} color={NAVY} from={L6 + 4} to={L7} inside={w(5, 'eight steps')} edge={w(5, 'eight steps')} />
      {/* rows */}
      <EqSplit gap={24} x={x} y={ROWS_Y[0]} size={60} parts={[[T`50 =`, w(0, 'fifty')], [T`7^2 + 1^2`, w(0, 'seven')], [W('1 step'), w(0, 'one step')], [T`48 + 2`, w(0, 'forty eight')], [T`= 50`, w(0, 'fifty', 0, 0, 1)], [OKm, w(0, 'fifty', 0, 6, 1)]]} />
      <EqSplit gap={24} x={x} y={ROWS_Y[1]} size={60} parts={[[T`50 =`, w(1, 'fifty')], [T`5^2 + 5^2`, w(1, 'five')], [W('5 steps'), w(1, 'five steps')], [W('needs 58'), w(1, 'fifty eight')], [X_(), w(1, 'fails')]]} />
      <EqSplit gap={24} x={x} y={ROWS_Y[2]} size={60} parts={[[T`52 =`, w(2, 'fifty two')], [T`6^2 + 4^2`, w(2, 'six')], [W('2 steps'), w(2, 'two steps')], [T`48 + 4`, w(2, 'forty eight')], [T`= 52`, w(2, 'fifty two', 0, 0, 1)], [OKm, w(2, 'fifty two', 0, 6, 1)]]} />
      <EqSplit gap={24} x={x} y={ROWS_Y[3]} size={60} parts={[[T`58 =`, w(3, 'fifty eight')], [T`7^2 + 3^2`, w(3, 'seven')], [W('1 step'), w(3, 'one step')], [W('needs 50'), w(3, 'fifty', 0, 0, 1)], [X_(), w(3, 'out')]]} />
      <EqSplit gap={24} x={x} y={ROWS_Y[4]} size={60} color={MUT} parts={[[T`54`, w(4, 'fifty four')], [T`56`, w(4, 'fifty six')], [T`60`, w(4, 'sixty')], [T`62`, w(4, 'sixty two')], [W('not sums of two squares'), w(4, 'sums')], [X_(), w(4, 'at all')]]} />
      <EqSplit gap={24} x={x} y={ROWS_Y[5]} size={60} parts={[[T`64 =`, w(5, 'sixty four')], [T`8^2 + 0^2`, w(5, 'eight')], [W('8 steps'), w(5, 'with eight steps')], [OKm, w(5, 'works')]]} />
      {/* L7: the three squares side by side */}
      <Win from={L7} to={INF}>
        <SqFig ox={110} oy={470} s={20} corners={SQ71} color={ORG} from={L7 + 2} edge={L7 + 6} />
        <SqFig ox={320} oy={470} s={20} corners={SQ64} color={VIO} from={L7 + 8} edge={L7 + 12} />
        <SqFig ox={560} oy={470} s={20} corners={SQ80} color={NAVY} from={L7 + 14} edge={L7 + 18} />
      </Win>
      <Label x={190} y={490} size={56} weight={900} color={ORG} start={w(6, 'fifty')}>50</Label>
      <Label x={420} y={490} size={56} weight={900} color={VIO} start={w(6, 'fifty two')}>52</Label>
      <Label x={640} y={490} size={56} weight={900} color={NAVY} start={w(6, 'sixty four')}>64</Label>
      <EqSplit x={110} y={585} size={62} parts={[[T`50`, w(6, 'fifty')], [T`{}+ 52`, w(6, 'fifty two')], [T`{}+ 64`, w(6, 'sixty four')]]} />
      <EqSplit x={110} y={665} size={80} color={OK} parts={[[T`= 166`, w(7, 'sixty six', 0, -14)]]} />
      <ChoiceRow x={290} y={775} size={48} start={L8} greenAt={end} />
      <Confetti x={1450} y={560} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const c1 = 110, c2 = 270, c3 = 420, c4 = 880;
  const Y = (k: number) => 322 + k * 64;
  const TS = 60;
  const cell = (k: number, parts: Part[], xx: number, col = C.ink) => <EqSplit x={xx} y={Y(k)} h={64} size={TS} color={col} parts={parts} />;
  const six = sq(scene, 5, 'four five six seven');
  const ar = sq(scene, 6, 'fifty six fifty eight sixty sixty two');
  const don = w(6, "don't");
  const mid = [[3, 8, 7, 2], [2, 3, 8, 7]];
  return (
    <>
      <Pinned />
      <Win from={0} to={L3}>
        <GridDots n={10} {...G0} />
        <SqFig {...G0} corners={SQ64} color={VIO} from={4} edge={w(0, 'step dots')} fill={false} />
        {mid.map((m, k) => <Seg key={k} {...G0} a={[m[0], m[1]]} b={[m[2], m[3]]} color={VIO} from={w(0, 'across') + k * 14} dash width={5} />)}
        <Poly4 pts={[[4, 0], [7, 2], [5, 5], [2, 3]]} g={G0} from={L2 + 2} color={VIO} op={0.34} />
        <Poly4 pts={[[7, 2], [10, 4], [8, 7], [5, 5]]} g={G0} from={L2 + 10} color={VIO} op={0.12} />
        <Poly4 pts={[[5, 5], [8, 7], [6, 10], [3, 8]]} g={G0} from={L2 + 16} color={VIO} op={0.12} />
        <Poly4 pts={[[2, 3], [5, 5], [3, 8], [0, 6]]} g={G0} from={L2 + 22} color={VIO} op={0.12} />
        <Label x={RX} y={300} center={false} size={56} weight={900} color={VIO} start={w(1, 'two steps')}>2 × 2 small squares</Label>
        <EqSplit x={RX} y={400} size={60} parts={[[T`3^2 + 2^2`, w(1, 'three')], [T`= 13`, w(1, 'thirteen')]]} />
      </Win>
      <EqSplit x={1260} y={300} size={56} parts={[[T`\text{area} = ${ST} \times ${ST}`, L3 + 6]]} />
      <EqSplit x={1260} y={380} size={56} parts={[[T`{}\times \text{small square}`, L3 + 14]]} />
      <Label x={c1} y={246} center={false} size={48} weight={800} color={MUT} start={w(2, 'test')}>steps</Label>
      <Label x={c2 + 14} y={246} center={false} size={48} weight={800} color={MUT} start={w(2, 'test')}>area</Label>
      <Label x={c3} y={246} center={false} size={48} weight={800} color={MUT} start={w(2, 'test')}>÷ (steps × steps)</Label>
      <Label x={c4} y={246} center={false} size={48} weight={800} color={MUT} start={w(2, 'test')}>small square?</Label>
      {/* 1 and 2 steps */}
      {cell(0, [[T`1`, w(3, 'one')]], c1 + 14)}
      {cell(0, [[T`50`, w(3, 'fifty')]], c2)}
      {cell(0, [[T`50`, w(3, 'fifty', 0, 8)]], c3)}
      {cell(0, [[W('✓ (7, 1)'), w(3, 'seven')]], c4, OK)}
      {cell(1, [[T`2`, w(3, 'two', 0, 0, 0)]], c1 + 14)}
      {cell(1, [[T`52`, w(3, 'fifty two')]], c2)}
      {cell(1, [[T`52 \div 4`, w(3, 'divided')], [T`= 13`, w(3, 'thirteen')]], c3)}
      {cell(1, [[W('✓'), w(3, 'both')]], c4, OK)}
      {/* 3 steps */}
      {cell(2, [[T`3`, w(4, 'three')]], c1 + 14)}
      {cell(2, [[T`54`, w(4, 'fifty four')]], c2)}
      {cell(2, [[T`54 \div 9`, w(4, 'over')], [T`= 6`, w(4, 'six')]], c3)}
      {cell(2, [[W('✗ no square on dots'), w(4, 'no square')]], c4, RED)}
      {/* 4-7 steps */}
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          {cell(3 + k, [[T`${4 + k}`, six[k]]], c1 + 14)}
          {cell(3 + k, [[T`${[56, 58, 60, 62][k]}`, ar[k]]], c2, MUT)}
          {cell(3 + k, [[W('not whole ✗'), don + k * 8]], c3, MUT)}
        </div>
      ))}
      {/* 8 steps */}
      {cell(7, [[T`8`, w(7, 'eight')]], c1 + 14)}
      {cell(7, [[T`64`, w(7, 'sixty four')]], c2)}
      {cell(7, [[T`64 \div 64`, w(7, 'over')], [T`= 1`, w(7, 'is one')]], c3)}
      {cell(7, [[W('✓ 1 by 1'), w(7, 'one by one')]], c4, OK)}
      {/* tip */}
      <Win from={at(scene, 8)} to={INF}>
        <div style={{ position: 'absolute', left: 1180, top: 600, width: 680, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 28, padding: '16px 28px', fontSize: 52, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
          Long list of areas?<br /><span style={{ color: GRN }}>Test the steps instead.</span>
        </div>
      </Win>
    </>
  );
};
const Poly4: React.FC<{ pts: P[]; g: Geo; from: number; color: string; op: number }> = ({ pts, g, from, color, op }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <Svg>
      <polygon points={pts.map((p) => px(g, p).join(',')).join(' ')} fill={color} fillOpacity={op * ease(f, from, 10)} />
    </Svg>
  );
};

// ---------- traps ----------
const THUMB = [
  { c: SQ71, col: ORG, w: 8, dx: 0 },
  { c: SQ64, col: VIO, w: 10, dx: 0 },
  { c: SQ80, col: NAVY, w: 8, dx: 0 },
] as const;
const TRAP_W = 880, TRAP_H = 320;
const Trap: React.FC<{ x: number; y: number; start: number; letter: string; value: string; valAt: number; present: boolean[]; note?: string; noteAt?: number; labels?: [string | null, number][]; flash?: number; crossAt: number; extra?: React.ReactNode }> = ({
  x, y, start, letter, value, valAt, present, note, noteAt = INF, labels = [], flash = INF, crossAt, extra,
}) => {
  const f = useCurrentFrame();
  const s = 14;
  const xs = [x + 40, x + 40 + 8 * s + 56, x + 40 + 8 * s + 56 + 10 * s + 56];
  const base = y + 220;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: TRAP_W, height: TRAP_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />
      <Label x={x + 36} y={y + 14} center={false} size={60} weight={900} color={RED} start={start}>{letter}</Label>
      <Label x={x + 120} y={y + 14} center={false} size={60} weight={900} color={RED} start={valAt}>{value}</Label>
      {THUMB.map((t, k) => (
        <SqFig key={k} ox={xs[k]} oy={base} s={s} corners={t.c as unknown as P[]} color={t.col} from={start + 6 + k * 3} grey={!present[k]} edge={present[k] ? start + 14 : INF} flash={k === 1 ? flash : INF} />
      ))}
      {present.map((p, k) => !p && <Cross key={k} x={xs[k] + 6} y={base - (k === 1 ? 10 : 8) * s + 6} w={(k === 1 ? 10 : 8) * s - 12} h={(k === 1 ? 10 : 8) * s - 12} start={crossAt} />)}
      {labels.map(([t, at_], k) => t && <Label key={k} x={xs[k] + (k === 1 ? 5 : 4) * s} y={base + 4} size={48} weight={900} color={THUMB[k].col} start={at_}>{t}</Label>)}
      {note && <Label x={x + 600} y={y + 110} center={false} w={250} size={48} weight={800} color={C.ink} start={noteAt}>{note}</Label>}
      {extra}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3)];
  const px1 = 60, px2 = 980, py1 = 150, py2 = 490;
  return (
    <>
      <Trap x={px1} y={py1} start={L[0]} letter="A" value="64" valAt={w(0, 'sixty four')} present={[false, false, true]} note="Upright only" noteAt={w(0, 'upright')} crossAt={w(0, 'only')} labels={[[null, 0], [null, 0], ['64', w(0, 'sixty four', 0, 6)]]} />
      <Trap x={px2} y={py1} start={L[1]} letter="B" value="102" valAt={w(1, 'one hundred two')} present={[true, true, false]} note="no upright square" noteAt={w(1, 'leaves out')} crossAt={w(1, 'leaves out')} labels={[['50', w(1, 'fifty')], ['52', w(1, 'fifty two')], [null, 0]]} />
      <Trap x={px1} y={py2} start={L[2]} letter="C" value="114" valAt={w(2, 'one hundred fourteen')} present={[true, false, true]} note="a side passes a dot" noteAt={w(2, 'passes')} flash={w(2, 'passes')} crossAt={w(2, 'misses')} labels={[[null, 0], ['52', w(2, 'fifty two')], [null, 0]]} />
      <Trap x={px2} y={py2} start={L[3]} letter="D" value="116" valAt={w(3, 'one hundred sixteen')} present={[false, true, true]} crossAt={w(3, 'missed')} labels={[['50', w(3, 'fifty')], ['52', w(3, 'fifty two')], ['64', w(3, 'sixty four')]]} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; y?: number; m?: number }> = ({ w, sz, y = 190, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Same kind of square: all four corners at lattice points, and it may be tilted. {mk(m, 'Exactly 25 lattice points lie strictly inside.')} What is the sum of all possible areas?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={640} start={0} color={GRN} size={64}>Your turn!</Chip>
    <VCard w={1800} sz={56} m={wf(scene, 0, 'twenty five')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={640} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1240} sz={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const GV: Geo = { ox: 1080, oy: 760 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L3, L4, L5] = [at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4)];
  const end = lineEnd(scene, 4);
  const a = sq(scene, 1, 'one step twenty six five plus one');
  const b = sq(scene, 1, 'four steps thirty two four plus four', 'plus one squared');
  const c = sq(scene, 2, 'six steps thirty six');
  const g = sq(scene, 2, 'two three five', 'thirty six');
  return (
    <>
      <GridDots n={8} {...GV} />
      <SqFig {...GV} corners={V51} color={ORG} from={a[0]} to={b[0] - 2} inside={a[2]} edge={a[2]} />
      <SqFig {...GV} corners={V44} color={VIO} from={b[0]} to={c[0] - 2} inside={b[2]} edge={b[2]} />
      <SqFig {...GV} corners={V60} color={NAVY} from={c[0]} inside={c[2]} edge={c[2]} />
      <EqSplit x={100} y={175} size={56} parts={[[T`25`, w(0, 'twenty five')], [T`{}+ 2 \times ${ST}`, w(0, 'plus')], [T`{}- 1`, w(0, 'minus')]]} />
      <EqSplit x={100} y={250} size={56} box={OK} parts={[[T`= 24 + 2 \times ${ST}`, w(0, 'twenty four')]]} />
      <EqSplit x={100} y={345} size={56} parts={[[T`1\ \text{step:}`, a[0]], [T`26`, a[2]], [T`= 5^2 + 1^2`, a[3]], [G('✓'), b[0] - 12]]} />
      <EqSplit x={100} y={420} size={56} parts={[[T`4\ \text{steps:}`, b[0]], [T`32`, b[2]], [T`= 4^2 + 4^2`, b[3]], [G('✓'), L3 - 12]]} />
      <EqSplit x={100} y={495} size={56} parts={[[T`6\ \text{steps:}`, c[0]], [T`36`, c[2]], [G('✓'), c[2] + 14]]} />
      <EqSplit x={100} y={570} size={56} color={MUT} parts={[[T`2, 3, 5\ \text{steps}`, g[0]], [X_(), g[2] + 10]]} />
      <EqSplit x={100} y={635} size={56} color={MUT} parts={[[T`7\ \text{steps: too many}`, w(2, 'seven')], [X_(), w(2, 'seven', 0, 40)]]} />
      <EqSplit x={300} y={722} size={62} parts={[[T`26`, w(3, 'twenty six')], [T`{}+ 32`, w(3, 'thirty two')], [T`{}+ 36`, w(3, 'thirty six')]]} />
      <EqSplit x={300} y={800} size={72} color={OK} parts={[[T`= 94`, w(4, 'ninety four')]]} />
      <Confetti x={1450} y={540} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Eq x={960} y={230} center size={72} start={wf(scene, 0, "pick's theorem")} tex={T`\text{area} = \text{inside} + \dfrac{1}{2}\,\text{edge} - 1`} />
    <EqSplit x={960} y={430} center size={64} parts={[[T`\text{steps} = \text{dots on a side} - 1`, wf(scene, 0, 'dots', 0, 0, 1)]]} />
    <SignOff start={at(scene, 1, 0.1)} text="Draw a tilted square tonight!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pick': Pick,
  'sol1-bound': Bound,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the generic tilted square with its "49 inside" badge. No lattice, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What’s', 'the', <span key="u" style={{ color: RED }}>Total?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        {(() => {
          const a = (20 * Math.PI) / 180, cx = 330, cy = 300, L = 400;
          const rot = (p: P): P => [cx + p[0] * Math.cos(a) - p[1] * Math.sin(a), cy + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
          const co = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P[]).map((p) => rot([(p[0] * L) / 2, (p[1] * L) / 2]));
          return (
            <g>
              <polygon points={co.map((p) => p.join(',')).join(' ')} fill={ORG} fillOpacity={0.16} stroke={ORG} strokeWidth={12} strokeLinejoin="round" />
              {THUMB_DECO.map((d, i) => { const [x, y] = rot([d[0] * L, d[1] * L]); return <circle key={i} cx={x} cy={y} r={14} fill="#0cc281" opacity={0.85} />; })}
            </g>
          );
        })()}
      </svg>
      <div style={{ position: 'absolute', left: 330, top: 300, transform: 'translate(-50%, -50%)', textAlign: 'center', background: '#fff', borderRadius: 32, padding: '4px 34px 10px', boxShadow: '0 8px 24px rgba(30,40,80,0.2)', lineHeight: 1 }}>
        <div style={{ fontSize: 170, fontWeight: 900, color: '#0cc281' }}>49</div>
        <div style={{ fontSize: 80, fontWeight: 900 }}>inside</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
