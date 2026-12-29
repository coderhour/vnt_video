import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-sided-in-fan';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = '#333333';
const VIO = '#7b61ff'; // slanted lines
const GRN = '#0cc281'; // flat lines
const AMB = '#f5a524'; // highlighted shapes
const OK = C.green;
const RED = C.red;
const GREY = '#c4c9d6';
const cl = (x: number) => Math.max(0, Math.min(1, x));

// ---------- word timing (words.json: frame of each spoken word, relative to its line start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth occurrence of a spoken word / consecutive words in line i. */
const w = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const Wd = (t: string) => <span>{t}</span>;

// ---------- the figure: slanted lines s0.. from the top corner, flat lines f0.. (the last one is the bottom side) ----------
type Pt = [number, number];
type Fan = { feet: number[]; ys: number[] };
const APEX: Pt = [900, 140];
const MAIN: Fan = { feet: [360, 760, 1080, 1560], ys: [400, 600, 800] };
const VAR: Fan = { feet: [360, 640, 900, 1200, 1560], ys: [350, 500, 650, 800] };
/** Where slanted line i crosses flat line j. */
const X = (g: Fan, i: number, j: number): Pt => {
  const k = (g.ys[j] - APEX[1]) / (800 - APEX[1]);
  return [APEX[0] + k * (g.feet[i] - APEX[0]), g.ys[j]];
};
const quad = (g: Fan, f0: number, f1: number, s0: number, s1: number): Pt[] => [X(g, s0, f0), X(g, s1, f0), X(g, s1, f1), X(g, s0, f1)];
const tri = (g: Fan, j: number, s0: number, s1: number): Pt[] => [APEX, X(g, s1, j), X(g, s0, j)];
const PAIRS4: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]]; // 1 wide ×3, 2 wide ×2, 3 wide ×1

type Paint = { ids: string[]; at: number; color: string; until?: number };
type Pulse = { ids: string[]; at: number; color?: string; gap?: number };
type Shape = { pts: Pt[]; at: number; until?: number; color: string; dash?: boolean; flat?: boolean; op?: number; step?: boolean };
type Arc = { on: 's' | 'f'; a: number; b: number; at: number; until?: number };
type FigProps = { tx: number; ty: number; s: number; g?: Fan; paints?: Paint[]; pulses?: Pulse[]; shapes?: Shape[]; arcs?: Arc[]; extend?: [number, number]; topDot?: [number, number]; shrink?: [number, number, number]; };

const paintAll = (at0 = 0): Paint[] => [
  { ids: ['s0', 's1', 's2', 's3', 's4'], at: at0, color: VIO },
  { ids: ['f0', 'f1', 'f2', 'f3'], at: at0, color: GRN },
];
const PV = 'rgba(123,97,255,0.55)';
const PG = 'rgba(12,194,129,0.55)';

const Fig: React.FC<FigProps> = ({ tx, ty, s, g = MAIN, paints = [], pulses = [], shapes = [], arcs = [], extend, topDot, shrink }) => {
  const f = useCurrentFrame();
  const tr = (p: Pt): Pt => [tx + s * p[0], ty + s * p[1]];
  const last = g.feet.length - 1;
  const segs: Record<string, [Pt, Pt]> = {};
  g.ys.forEach((_, j) => { segs[`f${j}`] = [X(g, 0, j), X(g, last, j)]; });
  g.feet.forEach((x, i) => { segs[`s${i}`] = [APEX, [x, 800]]; });
  const ids = Object.keys(segs);
  const colorOf = (id: string) => {
    let c = INK;
    for (const p of paints) if (p.ids.includes(id) && f >= p.at && (p.until === undefined || f < p.until)) c = p.color;
    return c;
  };
  const pulseOf = (id: string): [number, string] => {
    let v = 0;
    let col = 'rgba(51,51,51,0.28)';
    for (const p of pulses) {
      const k = p.ids.indexOf(id);
      if (k < 0) continue;
      const q = Math.sin(Math.PI * cl((f - (p.at + k * (p.gap ?? 0))) / 26));
      if (q > v) { v = q; col = p.color ?? col; }
    }
    return [v, col];
  };
  const on = (a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 6, 6));
  // step = one place in a slide: a clean cut, because fading out and in at every place blinks
  const shapeOn = (h: Shape) => (h.step ? (f >= h.at && f < (h.until ?? INF) ? 1 : 0) : on(h.at, h.until));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {shapes.map((h, i) => {
        const o = shapeOn(h);
        if (o <= 0) return null;
        return <polygon key={i} points={h.pts.map((p) => tr(p).join(',')).join(' ')} fill={h.color} fillOpacity={(h.op ?? 0.3) * o} stroke="none" />;
      })}
      {extend && g.ys.map((y, j) => {
        const o = on(extend[0], extend[1]);
        const k = ease(f, extend[0], 26);
        const [a, b] = segs[`f${j}`].map(tr);
        return o > 0 ? (
          <g key={`e${j}`} opacity={o} stroke={GRN} strokeWidth={5} strokeDasharray="14 12">
            <line x1={a[0]} y1={a[1]} x2={a[0] + (24 - a[0]) * k} y2={ty + s * y} />
            <line x1={b[0]} y1={b[1]} x2={b[0] + (876 - b[0]) * k} y2={ty + s * y} />
          </g>
        ) : null;
      })}
      {ids.map((id) => {
        const [a, b] = segs[id].map(tr);
        const [pv, pc] = pulseOf(id);
        return pv > 0.02 ? <line key={`h${id}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={pc} strokeWidth={22 * pv} strokeLinecap="round" opacity={0.55} /> : null;
      })}
      {ids.map((id) => {
        const [a, b] = segs[id].map(tr);
        const [pv] = pulseOf(id);
        return <line key={id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={colorOf(id)} strokeWidth={5 + 4 * pv} strokeLinecap="round" />;
      })}
      {shapes.map((h, i) => {
        const o = shapeOn(h);
        if (o <= 0 || h.flat) return null;
        return <polygon key={`o${i}`} points={h.pts.map((p) => tr(p).join(',')).join(' ')} fill="none" stroke={h.color} strokeOpacity={o} strokeWidth={9} strokeLinejoin="round" strokeDasharray={h.dash ? '20 16' : undefined} />;
      })}
      {arcs.map((r, i) => {
        const o = on(r.at, r.until);
        if (o <= 0) return null;
        const at0 = (k: number) => tr(r.on === 's' ? [g.feet[k], 800] : X(g, 0, k));
        const [p, q] = [at0(r.a), at0(r.b)];
        const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        // slanted pairs hang below the bottom side; flat pairs bulge up-left of the left side
        const n: Pt = r.on === 's' ? [0, 1] : [(q[1] - p[1]) / -len, (q[0] - p[0]) / len];
        const c: Pt = [(p[0] + q[0]) / 2 + n[0] * len * 0.27, (p[1] + q[1]) / 2 + n[1] * len * 0.27];
        const col = r.on === 's' ? VIO : GRN;
        return (
          <g key={`a${i}`} opacity={o}>
            <path d={`M${p} Q${c} ${q}`} fill="none" stroke={col} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, r.at, 12)} />
            <circle cx={p[0]} cy={p[1]} r={11} fill={col} />
            <circle cx={q[0]} cy={q[1]} r={11} fill={col} />
          </g>
        );
      })}
      {shrink && f >= shrink[1] && f < shrink[2] && (() => {
        // the would-be middle side: starts as the whole slanted line, shrinks to the top corner
        const [a, b] = segs.s1.map(tr);
        const k = 1 - ease(f, shrink[1], shrink[0]);
        return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * k} y2={a[1] + (b[1] - a[1]) * k} stroke={RED} strokeWidth={13} strokeLinecap="round" />;
      })()}
      {topDot && f >= topDot[0] && f < topDot[1] && (() => {
        const [x, y] = tr(APEX);
        const p = Math.min(1.1, pop(f, topDot[0]));
        return <><circle cx={x} cy={y} r={32 * p} fill="none" stroke={RED} strokeWidth={5} opacity={0.5} /><circle cx={x} cy={y} r={14 * p} fill={RED} stroke="#fff" strokeWidth={3} /></>;
      })()}
    </svg>
  );
};

const FQ = { s: 0.6, tx: -126, ty: 116 }; // figure on the left half (x 90-810, y 200-596), rows on the right
const FV = { s: 0.72, tx: -219, ty: 119, g: VAR }; // x 40-904, y 220-695

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; pad?: string; minW?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, pad = '8px 28px', minW, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: minW ? 'center' : undefined, minWidth: minW, boxSizing: 'border-box', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, w: ww, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, whiteSpace: ww ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w: ww, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the five choice chips ----------
const CHOICES = [9, 12, 18, 24, 36];
const ChipsRow: React.FC<{ pulses?: number[]; greenAt?: number; start?: number }> = ({ pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - pulses[i]) / 26));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
/** Highlight sweep without a weight change (lib Mark turns bold, which re-wraps the card). */
const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const FOUR = <span style={{ whiteSpace: 'nowrap' }}>four-sided</span>;
const QBlock: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number; pulses?: number[]; still?: boolean; start?: number }> = ({ x, y, w: ww, m1 = INF, m2 = INF, m3 = INF, pulses, still, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35, ...(still ? {} : fadeUp(f, start, 8)) }}>
        In the triangle shown, <Mk on={m1}>two segments go from the top corner to the bottom side</Mk>, and <Mk on={m2}>two segments are drawn parallel to the bottom side</Mk>. <Mk on={m3}>How many {FOUR} shapes are in the figure?</Mk>
      </div>
      <div style={{ marginTop: 22 }}><ChipsRow pulses={pulses} start={still ? -20 : start} /></div>
    </div>
  );
};
const QPOS = { x: 890, y: 130, w: 970 };

// ---------- intro ----------
const INTRO = { s: 1, tx: -160, ty: 10 };
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig {...INTRO} />
    <Chip x={970} y={240} start={w(scene, 0, 'how many')} color={VIO} soft size={56}>How many four-sided shapes?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 14);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const tS = w(scene, 1, 'two');
  const tF = w(scene, 2, 'two');
  return (
    <>
      <Fig s={lerp(INTRO.s, FQ.s)} tx={lerp(INTRO.tx, FQ.tx)} ty={lerp(INTRO.ty, FQ.ty)} pulses={[{ ids: ['s1', 's2'], at: tS, gap: 14 }, { ids: ['f0', 'f1'], at: tF, gap: 14 }]} />
      <QBlock {...QPOS} start={9} m1={tS} m2={tF} m3={w(scene, 3, 'how')} pulses={['nine', 'twelve', 'eighteen', 'twenty-four', 'thirty-six'].map((n) => w(scene, 4, n))} />
    </>
  );
};

// ---------- asked ----------
/** Neutral icon beside the figure: one 4-sided piece, then two pieces sliding together into one 4-sided shape. */
const GlueIcon: React.FC<{ one: number; many: number; glue: number }> = ({ one, many, glue }) => {
  const f = useCurrentFrame();
  const d = 46 * (1 - ease(f, glue, 14));
  const N = '#8d9ab3';
  const st = { fill: '#dfe4ee', stroke: N, strokeWidth: 6, strokeLinejoin: 'round' as const };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g opacity={ease(f, one, 8)}>
        <polygon points="130,680 250,680 250,770 100,770" {...st} />
      </g>
      <g opacity={ease(f, many, 8)}>
        <polygon points="480,680 600,680 600,770 450,770" {...st} transform={`translate(${-d / 2} 0)`} />
        <polygon points="600,680 700,680 740,770 600,770" {...st} transform={`translate(${d / 2} 0)`} />
      </g>
      <text x={350} y={742} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" opacity={ease(f, many, 8)}>or</text>
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FQ} />
    <QBlock {...QPOS} still />
    <Chip x={890} y={716} start={w(scene, 0, 'four')} color={VIO} soft size={48}>4 straight sides, all on drawn lines</Chip>
    <GlueIcon one={w(scene, 1, 'one')} many={w(scene, 1, 'several')} glue={w(scene, 1, 'glued')} />
  </>
);

// ---------- pauses ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.42} tx={312 - 0.42 * 360 + 90} ty={484} />
    <QBlock x={60} y={125} w={1290} />
    <Countdown scene={scene} seconds={5} x={1610} y={450} tick={TICK} />
  </>
);

// ---------- solution 1: sort the lines ----------
const Lines: SceneComponent = ({ scene }) => {
  const paints: Paint[] = [
    { ids: ['f0'], at: w(scene, 0, 'two'), color: GRN },
    { ids: ['f1'], at: w(scene, 0, 'segments'), color: GRN },
    { ids: ['f2'], at: w(scene, 0, 'bottom'), color: GRN },
    { ids: ['s0'], at: w(scene, 1, 'two'), color: VIO },
    { ids: ['s3'], at: w(scene, 1, 'outer'), color: VIO },
    { ids: ['s1'], at: w(scene, 1, 'two', 1), color: VIO },
    { ids: ['s2'], at: w(scene, 1, 'segments'), color: VIO },
  ];
  const pulses: Pulse[] = [
    { ids: ['f0'], at: w(scene, 0, 'two'), color: PG }, { ids: ['f1'], at: w(scene, 0, 'segments'), color: PG }, { ids: ['f2'], at: w(scene, 0, 'bottom'), color: PG },
    { ids: ['s0'], at: w(scene, 1, 'two'), color: PV }, { ids: ['s3'], at: w(scene, 1, 'outer'), color: PV },
    { ids: ['s1'], at: w(scene, 1, 'two', 1), color: PV }, { ids: ['s2'], at: w(scene, 1, 'segments'), color: PV },
    { ids: ['s0', 's1', 's2'], at: w(scene, 3, 'three'), gap: 8, color: PV },
    { ids: ['s0', 's1', 's2'], at: w(scene, 4, 'slanted'), gap: 6, color: PV },
  ];
  return (
    <>
      <Fig {...FQ} paints={paints} pulses={pulses} extend={[w(scene, 2, 'because'), at(scene, 3)]}
        topDot={[w(scene, 4, 'top'), at(scene, 5)]} shrink={[44, w(scene, 4, 'middle'), at(scene, 5)]}
        shapes={[{ pts: quad(MAIN, 0, 2, 1, 2), at: w(scene, 5, 'uses'), color: AMB }]} />
      <EqSplit x={900} y={150} size={70} color={GRN} parts={[[Wd('3 flat lines'), w(scene, 0, 'three')]]} />
      <EqSplit x={900} y={240} size={70} color={VIO} parts={[[Wd('4 slanted lines'), w(scene, 1, 'four')]]} />
      <Label x={900} y={355} start={w(scene, 2, 'flat', 1)} size={52}>flat lines never meet</Label>
      <Label x={900} y={430} start={w(scene, 3, 'at')} size={52}>→ at most 2 flat sides</Label>
      <Label x={900} y={530} start={w(scene, 3, 'three')} size={52} color={RED}>3 slanted sides?</Label>
      <EqSplit x={900} y={605} size={65} color={RED} parts={[[Wd('the middle one has'), w(scene, 4, 'middle')], [Wd('no length'), w(scene, 4, 'no')]]} />
      <EqSplit x={900} y={715} size={76} parts={[[<span style={{ color: GRN }}>2 flat</span>, w(scene, 5, 'two')], [Wd('+'), w(scene, 5, 'and')], [<span style={{ color: VIO }}>2 slanted</span>, w(scene, 5, 'two', 1)]]} />
    </>
  );
};

// ---------- solution 1: count the pairs ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const o0 = w(scene, 0, "that's");
  const out = [2, 1, 0].map((j, i) => ({ j, a: o0 + i * 21, b: o0 + (i + 1) * 21 })); // one flat line left out at a time
  const s0 = w(scene, 3, 'works');
  const steps = PAIRS4.map((p, i) => ({ p, a: s0 + i * 24, b: i === 5 ? L4 : s0 + (i + 1) * 24 }));
  const paints: Paint[] = [
    ...paintAll(0),
    ...out.map((o): Paint => ({ ids: [`f${o.j}`], at: o.a, until: o.b, color: GREY })),
    { ids: ['f2'], at: L3, until: L4, color: GREY },
    ...steps.map(({ p, a, b }): Paint => ({ ids: [0, 1, 2, 3].filter((i) => !p.includes(i)).map((i) => `s${i}`), at: a, until: b, color: GREY })),
  ];
  const t1 = w(scene, 1, 'three');
  const arcs: Arc[] = [
    { on: 's', a: 0, b: 1, at: t1 }, { on: 's', a: 0, b: 2, at: t1 + 8 }, { on: 's', a: 0, b: 3, at: t1 + 16 },
    { on: 's', a: 1, b: 2, at: w(scene, 2, 'two') }, { on: 's', a: 1, b: 3, at: w(scene, 2, 'new') },
    { on: 's', a: 2, b: 3, at: w(scene, 2, 'one') },
  ].map((r) => ({ ...r, on: 's' as const, until: L3 }));
  return (
    <>
      <Fig {...FQ} paints={paints} arcs={arcs}
        pulses={[{ ids: ['f0', 'f1', 'f2'], at: w(scene, 0, 'three'), gap: 8, color: PG }, { ids: ['s0', 's1', 's2', 's3'], at: w(scene, 1, 'four'), gap: 7, color: PV }, { ids: ['f0', 'f1'], at: L3, color: PG }]}
        shapes={steps.map(({ p, a, b }): Shape => ({ pts: quad(MAIN, 0, 1, ...p), at: a, until: b, color: AMB, step: true }))} />
      <div style={{ position: 'absolute', left: 60, top: 735 }}><ChipsRow greenAt={w(scene, 5, 'choice')} /></div>
      <Label x={900} y={140} start={w(scene, 0, 'pick')} size={56} color={GRN} weight={900}>Flat: pick 2 of 3</Label>
      {['top', 'middle', 'bottom'].map((n, j) => {
        const a0 = w(scene, 0, 'three') + j * 8;
        const g = out.some((o) => o.j === j && f >= o.a && f < o.b);
        return f < a0 ? null : (
          <div key={n} style={{ position: 'absolute', left: 900 + [0, 148, 376][j], top: 230, background: g ? GREY : GRN, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, ...fadeUp(f, a0, 8) }}>{n}</div>
        );
      })}
      <EqSplit x={1540} y={222} parts={[[T`{}= 3 \text{ ways}`, w(scene, 0, 'three', 1)]]} />
      <Label x={900} y={350} start={w(scene, 1, 'pick')} size={56} color={VIO} weight={900}>Slanted: pick 2 of 4</Label>
      <EqSplit x={900} y={432} parts={[['3', t1], ['{}+ 2', w(scene, 2, 'two')], ['{}+ 1', w(scene, 2, 'one')], [T`{}= 6 \text{ ways}`, w(scene, 2, 'six')]]} />
      <Label x={900} y={560} start={w(scene, 3, 'any')} size={52}>any flat pair × any slanted pair</Label>
      <EqSplit x={900} y={650} size={92} parts={[['3', w(scene, 4, 'three')], [T`{}\times 6`, w(scene, 4, 'six')], [T`{}= 18`, w(scene, 5, 'eighteen')]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: band by band ----------
/** One shape sliding through its six spots in the band between flat lines f0 and f1. */
const slide = (f0: number, f1: number, starts: number[], end: number, color = AMB): Shape[] =>
  PAIRS4.map((p, i) => ({ pts: quad(MAIN, f0, f1, ...p), at: starts[i], until: starts[i + 1] ?? end, color, step: true }));
const Sol2: SceneComponent = ({ scene }) => {
  const skip = w(scene, 1, 'skip');
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const t3 = w(scene, 4, 'three'), t2 = w(scene, 4, 'two'), t1 = w(scene, 4, 'one', 1);
  const o = w(scene, 5, 'is'), h = w(scene, 6, 'the', 1);
  const strip = tri(MAIN, 0, 0, 3);
  const big = w(scene, 1, 'bigger'), more = w(scene, 1, 'shapes');
  const shapes: Shape[] = [
    { pts: strip, at: w(scene, 0, 'strip'), until: at(scene, 1), color: AMB, flat: true },
    ...[0, 1, 2].map((i): Shape => ({ pts: tri(MAIN, 0, i, i + 1), at: w(scene, 0, 'only') + i * 12, until: at(scene, 1), color: AMB })),
    { pts: tri(MAIN, 1, 0, 2), at: big, until: more, color: AMB },
    { pts: [APEX, X(MAIN, 2, 1), X(MAIN, 0, 1), X(MAIN, 0, 0), X(MAIN, 1, 0)], at: more, until: skip, color: RED, op: 0.2 },
    { pts: strip, at: skip, color: GREY, flat: true, op: 0.55 },
    { pts: quad(MAIN, 0, 1, 0, 3), at: w(scene, 2, 'two'), until: L3, color: AMB, flat: true },
    { pts: quad(MAIN, 1, 2, 0, 3), at: w(scene, 2, 'bands'), until: L3, color: VIO, flat: true, op: 0.2 },
    ...[0, 1, 2].flatMap((i) => [0, 1].map((j): Shape => ({ pts: quad(MAIN, j, j + 1, i, i + 1), at: w(scene, 3, 'three') + i * 14, until: L4, color: [AMB, '#3c83f6', '#e0559b'][i], flat: true }))),
    ...slide(0, 1, [t3, t3 + 17, t3 + 34, t2, t2 + 24, t1], L5),
    ...slide(1, 2, [0, 1, 2, 3, 4, 5].map((i) => o + i * 18), L6),
    { pts: quad(MAIN, 0, 2, 0, 3), at: w(scene, 6, 'join'), until: h, color: AMB, flat: true },
    ...slide(0, 2, [0, 1, 2, 3, 4, 5].map((i) => h + i * 18), L7),
  ];
  return (
    <>
      <Fig {...FQ} paints={paintAll(0)} shapes={shapes} />
      <EqSplit x={900} y={140} parts={[[Wd('Top strip:'), w(scene, 0, 'strip')], [Wd('only triangles'), w(scene, 0, 'only')]]} size={64} />
      <EqSplit x={900} y={220} parts={[[Wd('Add below:'), w(scene, 1, 'pieces')], [Wd('3 sides'), big], [<span style={{ color: RED }}>or 5+ sides</span>, w(scene, 1, 'more')]]} size={64} />
      <Label x={900} y={325} start={w(scene, 4, 'band')} size={52} color={VIO}>Upper band:</Label>
      <EqSplit x={1230} y={319} parts={[['3', t3], ['{}+ 2', t2], ['{}+ 1', t1], ['{}= 6', w(scene, 4, 'six')]]} lastColor={OK} />
      <Label x={900} y={410} start={w(scene, 5, 'band')} size={52} color={VIO}>Lower band:</Label>
      <EqSplit x={1230} y={404} parts={[['6', w(scene, 5, 'six')]]} lastColor={OK} />
      <Label x={900} y={495} start={w(scene, 6, 'join')} size={52} color={VIO}>Both bands:</Label>
      <EqSplit x={1230} y={489} parts={[['6', w(scene, 6, 'six')]]} lastColor={OK} />
      <EqSplit x={900} y={580} size={76} parts={[['6', w(scene, 7, 'six')], ['{}+ 6', w(scene, 7, 'six', 1)], ['{}+ 6', w(scene, 7, 'six', 2)], ['{}= 18', w(scene, 7, 'eighteen')]]} lastColor={OK} />
      <Chip x={900} y={725} start={w(scene, 8, 'just')} color={OK} soft size={48}>Just a few pieces? Point and count.</Chip>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ i: number; letter: string; value: number; start: number; strikeAt: number; dimAt: number; children: React.ReactNode }> = ({ i, letter, value, start, strikeAt, dimAt, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const y = 126 + i * 178;
  return (
    <div style={{ position: 'absolute', left: 890, top: y, width: 980, height: 166, opacity: ease(f, start, 8) * (1 - 0.5 * ease(f, dimAt, 10)) }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 30, top: 44, fontSize: 64, lineHeight: '78px', fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{letter} {value}</div>
      <Strike x={24} y={90} w={value > 9 ? 150 : 112} start={strikeAt} />
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const nb = w(scene, 0, 'slanted');
  const fb = w(scene, 1, 'flat');
  const six = w(scene, 2, 'six');
  const e3 = w(scene, 5, 'three', 1);
  const arcs: Arc[] = [
    ...[0, 1, 2].map((i): Arc => ({ on: 's', a: i, b: i + 1, at: nb + i * 12, until: L(1) })),
    ...[0, 1].map((i): Arc => ({ on: 'f', a: i, b: i + 1, at: fb + i * 14, until: L(2) })),
    { on: 'f', a: 0, b: 1, at: e3 }, { on: 'f', a: 1, b: 2, at: e3 + 10 }, { on: 'f', a: 0, b: 2, at: e3 + 20 },
  ];
  const shapes: Shape[] = [
    { pts: quad(MAIN, 0, 2, 1, 3), at: w(scene, 1, 'tall'), until: L(2), color: RED, dash: true, op: 0.12 },
    ...PAIRS4.map((p, i): Shape => ({ pts: tri(MAIN, 0, ...p), at: six + i * 18, until: i === 5 ? L(4) : six + (i + 1) * 18, color: AMB, step: true })),
  ];
  return (
    <>
      <Fig {...FQ} paints={paintAll(0)} arcs={arcs} shapes={shapes} pulses={[{ ids: ['f0', 'f1', 'f2'], at: w(scene, 5, 'three'), gap: 8, color: PG }, { ids: ['f0', 'f1', 'f2'], at: w(scene, 4, 'flat'), gap: 6, color: PG }]} />
      <Chip x={120} y={670} start={w(scene, 1, 'tall')} end={L(2)} color={RED} size={52}>6 tall shapes missing</Chip>
      <Chip x={120} y={670} start={w(scene, 3, 'three')} end={L(4)} color={RED} size={52}>3 sides, not 4</Chip>
      <Trap i={0} letter="A" value={9} start={w(scene, 0, 'choice')} strikeAt={w(scene, 0, 'instead')} dimAt={L(1)}>
        <Label x={250} y={18} start={nb} size={48} color={RED}>neighbor slanted pairs only</Label>
        <EqSplit x={250} y={78} size={56} parts={[[T`3 \times 3 = 9`, w(scene, 0, 'three')]]} />
      </Trap>
      <Trap i={1} letter="B" value={12} start={w(scene, 1, 'choice')} strikeAt={w(scene, 1, 'missing')} dimAt={L(2)}>
        <Label x={250} y={18} start={fb} size={48} color={RED}>neighbor flat pairs only</Label>
        <EqSplit x={250} y={78} size={56} parts={[[T`2 \times 6 = 12`, w(scene, 1, 'neighbors')]]} />
      </Trap>
      <Trap i={2} letter="D" value={24} start={w(scene, 2, 'choice')} strikeAt={w(scene, 3, 'not')} dimAt={L(4)}>
        <Label x={250} y={18} start={w(scene, 2, 'added')} size={48} color={RED}>counts 6 triangles too</Label>
        <EqSplit x={250} y={78} size={56} parts={[[T`18 + 6 = 24`, six]]} />
      </Trap>
      <Trap i={3} letter="E" value={36} start={w(scene, 4, 'choice')} strikeAt={w(scene, 5, 'not')} dimAt={INF}>
        <EqSplit x={250} y={10} size={56} parts={[[T`6 \times 6 = 36`, w(scene, 4, 'six')]]} />
        <Label x={250} y={84} start={w(scene, 5, 'three')} size={48} color={GRN}>3 flat lines</Label>
        <Label x={520} y={84} start={w(scene, 5, 'three', 2)} size={48} color={GRN}>→ 3 pairs, not 6</Label>
      </Trap>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const a = w(scene, 0, 'three'), b = w(scene, 0, 'three', 1);
  return (
    <>
      <Fig s={0.9} tx={-264} ty={44} g={VAR} pulses={[{ ids: ['s1', 's2', 's3'], at: a, gap: 12 }, { ids: ['f0', 'f1', 'f2'], at: b, gap: 12 }]} />
      <EqSplit x={985} y={240} size={70} parts={[[Wd('3'), a], [Wd('from the top corner'), w(scene, 0, 'from')]]} />
      <EqSplit x={985} y={330} size={70} parts={[[Wd('3'), b], [Wd('parallel to the bottom'), w(scene, 0, 'parallel')]]} />
      <Chip x={985} y={480} start={at(scene, 1)} color={VIO} soft size={56}>How many four-sided shapes?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FV} />
    <div style={{ position: 'absolute', left: 660, top: 120, width: 1210, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
      3 segments go down from the top corner, and 3 run parallel to the bottom side. How many {FOUR} shapes are in the figure?
    </div>
    <Countdown scene={scene} seconds={5} x={1450} y={612} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), end = w(scene, 4, 'sixty');
  const f3 = [w(scene, 1, 'three'), w(scene, 1, 'two'), w(scene, 1, 'one')];
  const s4 = [w(scene, 2, 'four'), w(scene, 2, 'three'), w(scene, 2, 'two'), w(scene, 2, 'one')];
  const arcs: Arc[] = [
    ...f3.flatMap((t, a) => Array.from({ length: 3 - a }, (_, k): Arc => ({ on: 'f', a, b: a + 1 + k, at: t + k * 5, until: L2 }))),
    ...s4.flatMap((t, a) => Array.from({ length: 4 - a }, (_, k): Arc => ({ on: 's', a, b: a + 1 + k, at: t + k * 4, until: L3 }))),
  ];
  return (
    <>
      <Fig {...FV} paints={[{ ids: ['f0', 'f1', 'f2', 'f3'], at: w(scene, 0, 'four'), color: GRN }, { ids: ['s0', 's1', 's2', 's3', 's4'], at: w(scene, 0, 'five'), color: VIO }]} arcs={arcs} pulses={[
        { ids: ['f3'], at: w(scene, 0, 'bottom'), color: PG }, { ids: ['f0', 'f1', 'f2'], at: w(scene, 0, 'four'), gap: 6, color: PG },
        { ids: ['s0', 's4'], at: w(scene, 0, 'outer'), color: PV }, { ids: ['s1', 's2', 's3'], at: w(scene, 0, 'five'), gap: 6, color: PV },
        { ids: ['f0', 'f1', 'f2', 'f3'], at: L1, color: PG },
      ]} />
      <EqSplit x={960} y={140} size={70} color={GRN} parts={[[Wd('4 flat lines'), w(scene, 0, 'four')]]} />
      <EqSplit x={960} y={225} size={70} color={VIO} parts={[[Wd('5 slanted lines'), w(scene, 0, 'five')]]} />
      <Label x={960} y={356} start={w(scene, 1, 'flat')} size={52} color={GRN}>Flat:</Label>
      <EqSplit x={1200} y={350} parts={[['3', f3[0]], ['{}+ 2', f3[1]], ['{}+ 1', f3[2]], ['{}= 6', w(scene, 1, 'six')]]} />
      <Label x={960} y={456} start={w(scene, 2, 'slanted')} size={52} color={VIO}>Slanted:</Label>
      <EqSplit x={1200} y={450} parts={[['4', s4[0]], ['{}+ 3', s4[1]], ['{}+ 2', s4[2]], ['{}+ 1', s4[3]], ['{}= 10', w(scene, 2, 'ten')]]} />
      <EqSplit x={960} y={600} size={100} parts={[['6', w(scene, 3, 'six')], [T`{}\times 10`, w(scene, 3, 'ten')], ['{}= 60', end]]} lastColor={OK} />
      <Confetti x={470} y={500} start={end} seed={60} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FQ} paints={paintAll(0)} shapes={[{ pts: quad(MAIN, 0, 2, 1, 2), at: w(scene, 0, 'shape'), color: AMB }]} />
    <Label x={900} y={220} start={w(scene, 0, 'shape')} size={56} weight={900}>A shape is set by its lines.</Label>
    <Label x={900} y={340} start={w(scene, 0, 'pick')} size={56} color={VIO}>Pick the lines,</Label>
    <Label x={900} y={420} start={w(scene, 0, 'multiply')} size={56} color={VIO}>multiply the choices.</Label>
    <Chip x={900} y={550} start={w(scene, 1, 'count')} color={OK} size={56}>Count its lines first!</Chip>
    <SignOff start={w(scene, 1, 'catch')} text="Catch you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-lines': Lines,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): the plain figure. No answer, no filled shape.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Did You', 'Get Them', <span key="a" style={{ color: RED }}>All?</span>]}>
    <svg width={660} height={560} viewBox="340 120 1240 700">
      {MAIN.feet.map((x) => <line key={x} x1={APEX[0]} y1={APEX[1]} x2={x} y2={800} stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
      {MAIN.ys.map((y, j) => <line key={y} x1={X(MAIN, 0, j)[0]} y1={y} x2={X(MAIN, 3, j)[0]} y2={y} stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
    </svg>
  </ThumbFrame>
);
