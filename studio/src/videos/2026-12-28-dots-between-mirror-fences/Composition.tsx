import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Mark, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-dots-between-mirror-fences';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PARK = '#0cc281';
const FENCE = '#7b61ff';
const NEUT = '#c9ced6';
const BLUE = '#3c9cf6';
const ORG = '#f59e0b';
const RED = '#ef4343';
const NEVER = 1e9;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- grids and dot sets ----------
type G = (x: number, y: number) => Pt;
const mk = (X0: number, Y0: number, U: number): G => (x, y) => [X0 + U * x, Y0 - U * y];
const PK = mk(150, 800, 27);
const VK = mk(150, 800, 52);
const CORN: Pt[] = [[0, 0], [6, 18], [18, 6]];
const VCORN: Pt[] = [[0, 0], [4, 8], [8, 4]];
const pts = (n: number, f: (x: number, y: number) => boolean): Pt[] => {
  const o: Pt[] = [];
  for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) if (f(x, y)) o.push([x, y]);
  return o;
};
const FR = pts(24, (x, y) => x >= 1 && y >= 1 && x + y <= 23); // friendly dots
const LEFT = FR.filter(([x, y]) => y >= 3 * x);
const RIGHT = FR.filter(([x, y]) => x >= 3 * y);
const INS = FR.filter(([x, y]) => y < 3 * x && x < 3 * y);
const EDGE = pts(24, (x, y) => y <= 3 * x && x <= 3 * y && x + y <= 24 && !(y < 3 * x && x < 3 * y && x + y < 24));
const VFR = pts(12, (x, y) => x >= 1 && y >= 1 && x + y <= 11);
const VL = VFR.filter(([x, y]) => y >= 2 * x);
const VR = VFR.filter(([x, y]) => x >= 2 * y);
const VIN = VFR.filter(([x, y]) => y < 2 * x && x < 2 * y);
const VEDGE = pts(12, (x, y) => y <= 2 * x && x <= 2 * y && x + y <= 12 && !(y < 2 * x && x < 2 * y && x + y < 12));
const col = (list: Pt[], x: number) => list.filter((p) => p[0] === x);

// ---------- HTML primitives ----------
const A: React.FC<{ s?: number; o?: number; dy?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};
/** Centred text. */
const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; s?: number; o?: number; weight?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 60, color = C.ink, s = 0, o, weight = 800, children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} align="center" size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);
/** A tag on the figure: white pill centred on (x, y). */
const Tg: React.FC<{ x: number; y: number; s?: number; o?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, s = 0, o, color = C.ink, size = 48, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: 'rgba(255,255,255,0.93)', color, borderRadius: 14, padding: '0 12px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.25 }}>{children}</div>
  </A>
);
/** A maths row in the right panel. */
const Rw: React.FC<{ y: number; tex: string; s: number; o?: number; x?: number; size?: number; color?: string }> = ({ y, tex, s, o, x = 900, size = 62, color = C.ink }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>
  </A>
);
const Chip: React.FC<{ x: number; y: number; color: string; s: number; o?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, s, o, size = 48, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);
const Mk: React.FC<{ ok: boolean; d?: number }> = ({ ok, d = 54 }) => (
  <svg width={d} height={d} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const Icon: React.FC<{ x: number; y: number; s: number; o?: number; ok?: boolean; d?: number }> = ({ x, y, s, o, ok = true, d = 64 }) => {
  const f = useCurrentFrame();
  return <A s={s} o={o}><div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${Math.min(pop(f, s), 1.15)})` }}><Mk ok={ok} d={d} /></div></A>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

// ---------- SVG primitives (inside <Stage>) ----------
/** Dots on a grid; `st` staggers their appearance, `hollow` draws rings. */
const Dts: React.FC<{ g: G; list: Pt[]; r: number; fill: string; s?: number; o?: number; op?: number; st?: number; hollow?: boolean }> = ({ g, list, r, fill, s = 0, o = NEVER, op = 1, st = 0, hollow }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {list.map(([x, y], i) => {
        const a = ease(f, s + i * st, 10) * (1 - ease(f, o, 10)) * op;
        if (a < 0.01) return null;
        const [cx, cy] = g(x, y);
        return hollow ? <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={fill} strokeWidth={4} opacity={a} /> : <circle key={i} cx={cx} cy={cy} r={r} fill={fill} opacity={a} />;
      })}
    </g>
  );
};
/** A segment that draws itself on. */
const Ln: React.FC<{ g: G; a: Pt; b: Pt; color: string; w?: number; s?: number; o?: number; dash?: boolean; dur?: number }> = ({ g, a, b, color, w = 4, s = 0, o = NEVER, dash, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  const op = 1 - ease(f, o, 10);
  if (p <= 0 || op <= 0) return null;
  const [x1, y1] = g(a[0], a[1]);
  const [x2, y2] = g(b[0], b[1]);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '10 10' : undefined} opacity={op} />;
};
const Axes: React.FC<{ g: G; n: number; s?: number; o?: number }> = ({ g, n, s = 0, o }) => {
  const f = useCurrentFrame();
  const op = ease(f, s, 12) * (1 - ease(f, o ?? NEVER, 10));
  const [ox, oy] = g(0, 0);
  const [ex] = g(n, 0);
  const [, ey] = g(0, n);
  return (
    <g opacity={op} stroke="#9aa3ad" strokeWidth={3} fill="#9aa3ad">
      <line x1={ox} y1={oy} x2={ex} y2={oy} />
      <line x1={ox} y1={oy} x2={ox} y2={ey} />
      <text x={ex + 34} y={oy + 16} fontSize={48} fontWeight={800} stroke="none" textAnchor="middle">x</text>
      <text x={ox - 34} y={ey + 8} fontSize={48} fontWeight={800} stroke="none" textAnchor="middle">y</text>
    </g>
  );
};
/** The park triangle: fill + three fences. */
const Park: React.FC<{ g: G; c: Pt[]; s?: number; w?: number; fill?: string; fo?: number; op?: number }> = ({ g, c, s = 0, w = 5, fill = PARK, fo = 0.14, op = 1 }) => {
  const f = useCurrentFrame();
  return <Poly pts={c.map((p) => g(p[0], p[1]))} progress={ease(f, s, 20)} color={FENCE} width={w} fill={fill} fillOpacity={fo} opacity={op} />;
};
/** Pulse ring on a point. */
const Ring: React.FC<{ g: G; p: Pt; s: number; o?: number; color?: string; r?: number }> = ({ g, p, s, o = NEVER, color = RED, r = 16 }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 8) * (1 - ease(f, o, 8));
  if (a <= 0) return null;
  const [cx, cy] = g(p[0], p[1]);
  const k = 1 + 0.35 * Math.sin(((f - s) / 30) * Math.PI * 2) ** 2;
  return <circle cx={cx} cy={cy} r={r * k} fill="none" stroke={color} strokeWidth={6} opacity={a} />;
};
/** Rounded box round a run of dots (a column or a row of the slices). */
const Hi: React.FC<{ g: G; a: Pt; b: Pt; color: string; s: number; o?: number; pad?: number }> = ({ g, a, b, color, s, o = NEVER, pad = 11 }) => {
  const f = useCurrentFrame();
  const op = ease(f, s, 10) * (1 - ease(f, o, 10));
  if (op <= 0) return null;
  const [x1, y1] = g(a[0], a[1]);
  const [x2, y2] = g(b[0], b[1]);
  return <rect x={Math.min(x1, x2) - pad} y={Math.min(y1, y2) - pad} width={Math.abs(x2 - x1) + 2 * pad} height={Math.abs(y2 - y1) + 2 * pad} rx={pad} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={4} opacity={op} />;
};
/** Slides its children off (dx, dy) and fades them. */
const Slide: React.FC<{ s: number; dx: number; dy: number; dur?: number; children: React.ReactNode }> = ({ s, dx, dy, dur = 40, children }) => {
  const f = useCurrentFrame();
  const e = ease(f, s, dur);
  return <g transform={`translate(${dx * e} ${dy * e})`} opacity={1 - e}>{children}</g>;
};
const Tree: React.FC<{ cx: number; cy: number; s: number; k?: number }> = ({ cx, cy, s, k = 1 }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0.01) return null;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${p * k})`}>
      <rect x={-4} y={-4} width={8} height={22} fill="#8b5a2b" />
      <circle cx={0} cy={-18} r={17} fill="#0a9d68" />
      <circle cx={-9} cy={-8} r={11} fill="#0cc281" />
      <circle cx={9} cy={-8} r={11} fill="#0cc281" />
    </g>
  );
};


/** Parts of one maths row on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x = 900, y, parts, size = 62, color = C.ink, end = NEVER }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
/** A run of tokens ("20, 16, 12") that each show when spoken. */
const Seq: React.FC<{ x?: number; y: number; items: [string, number][]; color?: string; size?: number; end?: number }> = ({ x = 900, y, items, color = C.ink, size = 62, end = NEVER }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 22, fontSize: size, fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
  );
};
/** A ghost of a dot set flips across y = x onto its mirror image (each dot moves from (x, y) to (y, x)). */
const Flip: React.FC<{ g: G; list: Pt[]; r: number; fill: string; s: number; dur?: number }> = ({ g, list, r, fill, s, dur = 40 }) => {
  const f = useCurrentFrame();
  const e = ease(f, s, dur);
  const a = ease(f, s - 8, 8) * (1 - ease(f, s + dur + 12, 10));
  if (a <= 0) return null;
  return (
    <g opacity={a * 0.85}>
      {list.map(([x, y], i) => {
        const [cx, cy] = g(x + (y - x) * e, y + (x - y) * e);
        return <circle key={i} cx={cx} cy={cy} r={r + 1} fill={fill} />;
      })}
    </g>
  );
};

// ---------- question card ----------
const eq = (tex: string, lit: number) => {
  const f = useCurrentFrame();
  const p = ease(f, lit, 10);
  return (
    <span style={{ background: `rgba(123,97,255,${0.16 * p})`, borderRadius: 10, padding: '8px 8px', whiteSpace: 'nowrap', display: 'inline-block', outline: p > 0.5 ? `3px solid ${FENCE}` : 'none' }}><Tex tex={tex} size={52} /></span>
  );
};
const QText: React.FC<{ variant?: boolean; lits?: number[]; marks?: number[]; size?: number }> = ({ variant, lits = [-9999, -9999, -9999], marks, size = 52 }) => {
  const e1 = variant ? 'y = \\dfrac{1}{2}x' : 'y = \\dfrac{1}{3}x';
  const e2 = variant ? 'y = 2x' : 'y = 3x';
  const e3 = variant ? 'x + y = 12' : 'x + y = 24';
  const m = marks ?? [-9999, -9999];
  const ic = marks ? <Mark on={m[0]}>integer coordinates</Mark> : <>integer coordinates</>;
  const si = marks ? <Mark on={m[1]}>strictly inside</Mark> : <>strictly inside</>;
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5, color: C.ink }}>
      How many points with {ic}{marks ? <br /> : ' '}lie {si} the triangle bounded by {variant ? '' : 'the lines '}
      {eq(e1, lits[0])}, {eq(e2, lits[1])}, and {eq(e3, lits[2])}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; size?: number }> = ({ x, y, start, lit = -1, size = 48 }) => {
  const f = useCurrentFrame();
  const items = ['121', '132', '133', '145', '157'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((c, i) => {
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ transform: `translateY(${(1 - p) * 20}px)`, opacity: p, background: i === lit ? C.violetSoft : C.card, border: `5px solid ${i === lit ? FENCE : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = mk(582, 800, 28);
  const trees: Pt[] = [[8, 10], [10, 12], [12, 7], [6, 9], [14, 8], [9, 6]];
  return (
    <>
      <Stage>
        <Park g={g} c={CORN} s={-30} w={12} fo={0.16} />
        <Dts g={g} list={INS} r={6} fill={NEUT} />
        <Dts g={g} list={INS} r={6.5} fill={PARK} s={t(1, 0.5)} st={0.04} />
        {trees.map(([x, y], i) => {
          const [cx, cy] = g(x, y);
          return <Tree key={i} cx={cx} cy={cy} s={t(1, 0.08 + 0.07 * i)} />;
        })}
      </Stage>
      <Tx x={1560} y={280} w={500} size={420} color={RED} s={t(1, 0.55)} weight={900}>?</Tx>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = mk(1270, 700, 21);
  const f = useCurrentFrame();
  const w = (a: number, b: number) => (f >= a && f < b ? 13 : 6);
  const lits = [wf(scene, 0, 'one third'), wf(scene, 0, 'three x'), wf(scene, 0, 'plus')];
  const said = ['twenty one', 'thirty two', 'thirty three', 'forty five', 'fifty seven'].map((p) => wf(scene, 2, p));
  const lit = f < t(3, 0) ? said.filter((k) => f >= k).length - 1 : -1;
  return (
    <>
      <Stage>
        <Park g={g} c={CORN} s={-30} w={6} />
        <Ln g={g} a={CORN[0]} b={CORN[2]} color={FENCE} w={w(lits[0], lits[1])} />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={w(lits[1], lits[2])} />
        <Ln g={g} a={CORN[1]} b={CORN[2]} color={FENCE} w={w(lits[2], t(1, 0))} />
      </Stage>
      <Card x={60} y={135} w={1130} h={360} s={-20}>
        <div style={{ padding: '26px 36px' }}><QText lits={lits} marks={[wf(scene, 1, 'integer'), wf(scene, 1, 'strictly')]} size={50} /></div>
      </Card>
      <ChoiceRow x={60} y={555} start={() => -20} lit={lit} size={48} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const [px, py] = g(5, 6);
  return (
    <>
      <Stage>
        <Axes g={g} n={24} s={-20} />
        <Park g={g} c={CORN} s={-30} />
        <Dts g={g} list={INS} r={4} fill={NEUT} />
        <Dts g={g} list={EDGE} r={4} fill={NEUT} />
        <Ln g={g} a={[5, 6]} b={[5, 0]} color={C.ink} w={3} dash s={t(0, 0.4)} />
        <Ln g={g} a={[5, 6]} b={[0, 6]} color={C.ink} w={3} dash s={t(0, 0.55)} />
        <Dts g={g} list={[[5, 6]]} r={9} fill={PARK} s={t(0, 0.1)} />
        <Ring g={g} p={[5, 6]} s={t(0, 0.1)} o={t(1, 0)} color={PARK} r={16} />
        <Dts g={g} list={EDGE} r={9} fill={RED} s={t(1, 0.2)} hollow />
        <Dts g={g} list={EDGE} r={4.5} fill="#fff" s={t(1, 0.2)} />
      </Stage>
      <Tg x={px + 120} y={py - 40} s={t(0, 0.2)}>(5, 6)</Tg>
      <Tg x={px} y={824} s={t(0, 0.55)}>5</Tg>
      <Tg x={100} y={py} s={t(0, 0.7)}>6</Tg>
      <Tg x={205} y={330} s={-20} color={FENCE}>y = 3x</Tg>
      <Tg x={530} y={757} s={-20} color={FENCE}>y = (1/3)x</Tg>
      <Tg x={650} y={420} s={-20} color={FENCE}>x + y = 24</Tg>
      <Tx x={1380} y={330} w={900} size={60} s={t(0, 0.3)} o={t(1, 0)}>a grid dot:<br />whole-number x and y</Tx>
      <Tx x={1380} y={430} w={900} size={64} color={RED} s={t(1, 0.3)}>on a fence: not counted</Tx>
    </>
  );
};

// ============================== pause cards ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Park g={mk(330, 835, 17)} c={CORN} s={-30} w={6} />
    </Stage>
    <Card x={60} y={130} w={1800} h={250} s={-20}><div style={{ padding: '10px 36px' }}><QText size={48} /></div></Card>
    <ChoiceRow x={60} y={410} start={() => -20} size={48} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1500px 410px' }}><Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} /></div>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Park g={mk(330, 820, 46)} c={VCORN} s={-30} w={6} />
    </Stage>
    <Card x={60} y={130} w={1800} h={250} s={-20}><div style={{ padding: '10px 36px' }}><QText variant size={48} /></div></Card>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1500px 410px' }}><Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} /></div>
  </>
);

// ============================== sol1-big ==============================
const Big: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const f = useCurrentFrame();
  const s0 = t(3, 0.15);
  const span = t(3, 0.9) - s0;
  const cur = Math.max(1, Math.min(22, Math.floor(((f - s0) / span) * 22) + 1));
  const cols = Array.from({ length: 22 }, (_, i) => i + 1);
  return (
    <>
      <Stage>
        <Axes g={g} n={24} />
        <Park g={g} c={CORN} w={4} fo={0.08} />
        <Poly pts={[g(0, 0), g(24, 0), g(0, 24)]} progress={ease(f, t(0, 0.3), 24)} color="#9aa3ad" width={5} dashed />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={12} s={t(1, 0.1)} o={t(2, 0)} />
        <Ln g={g} a={CORN[0]} b={CORN[2]} color={FENCE} w={12} s={t(1, 0.2)} o={t(2, 0)} />
        <Ln g={g} a={[24, 0]} b={[0, 24]} color={FENCE} w={12} s={t(2, 0.1)} o={t(3, 0)} />
        <Dts g={g} list={FR} r={5} fill={NEUT} s={t(2, 0.45)} st={0.03} />
        {cols.map((x) => <Dts key={x} g={g} list={col(FR, x)} r={6} fill={PARK} s={s0 + ((x - 1) / 22) * span} />)}
      </Stage>
      {f >= s0 && f < t(4, 0) && <Tg x={g(cur, 0)[0] + 24} y={g(0, 23 - cur)[1] - 46} color={PARK}>{23 - cur}</Tg>}
      <Rw y={230} tex="x \ge 1,\ y \ge 1" s={t(1, 0.5)} />
      <Rw y={360} tex="x + y < 24 \Rightarrow x + y \le 23" s={t(2, 0.55)} size={58} />
      <Rw y={520} tex="1 + 2 + \cdots + 22 = \dfrac{22 \times 23}{2}" s={t(4, 0.1)} size={56} />
      <Rw y={660} tex="= 253" s={wf(scene, 4, 'two hundred')} size={62} color={C.green} />
      <Tx x={1310} y={665} w={400} size={56} color={PARK} s={wf(scene, 4, 'dots')}>friendly dots</Tx>
    </>
  );
};

// ============================== sol1-left / mirror ==============================
const BaseDots: React.FC<{ g: G }> = ({ g }) => (
  <>
    <Axes g={g} n={24} />
    <Park g={g} c={CORN} w={3} fo={0.05} op={0.7} />
    <Poly pts={[g(0, 0), g(24, 0), g(0, 24)]} color="#9aa3ad" width={4} dashed />
    <Dts g={g} list={FR} r={5} fill={NEUT} />
  </>
);
const Left: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const f = useCurrentFrame();
  const c = sq(scene, 3, 'twenty sixteen twelve eight four');
  const cc: [number, number, number][] = [[3, 9, 20], [4, 12, 19], [5, 15, 18]];
  return (
    <>
      <Stage>
        <BaseDots g={g} />
        <Ln g={g} a={CORN[0]} b={CORN[1]} color={FENCE} w={9} s={t(0, 0.2)} o={t(1, 0)} />
        <Dts g={g} list={LEFT} r={6} fill={BLUE} s={t(0, 0.45)} st={0.1} />
        <Hi g={g} a={[1, 3]} b={[1, 22]} color={BLUE} s={t(1, 0.15)} />
        <Hi g={g} a={[2, 6]} b={[2, 21]} color={BLUE} s={t(1, 0.62)} />
        {cc.map(([x, lo, hi], i) => <Hi key={x} g={g} a={[x, lo]} b={[x, hi]} color={BLUE} s={c[i + 2] - 10} />)}
      </Stage>
      <Tg x={105} y={g(1, 3)[1]} s={t(1, 0.2)} color={BLUE}>3</Tg>
      <Tg x={105} y={g(1, 22)[1] + 24} s={t(1, 0.3)} color={BLUE}>22</Tg>
      <Tg x={g(2, 6)[0] + 32} y={g(2, 6)[1] + 46} s={t(1, 0.66)} color={BLUE}>6</Tg>
      <Tg x={g(2, 21)[0] + 62} y={g(2, 21)[1] - 40} s={t(1, 0.75)} color={BLUE}>21</Tg>
      <Rw y={200} tex="y \ge 3x" s={wf(scene, 0, 'equals three')} o={t(1, 0)} color={BLUE} />
      <EqSplit y={200} parts={[['22 - 3 + 1', wf(scene, 1, 'twenty two')], ['= 20', wf(scene, 1, 'twenty dots')]]} color={BLUE} end={t(3, 0)} />
      <EqSplit y={310} parts={[['21 - 6 + 1', wf(scene, 1, 'twenty one')], ['= 16', wf(scene, 1, 'sixteen')]]} color={BLUE} end={t(3, 0)} />
      <Rw y={460} tex="\text{bottom: } +3" s={t(2, 0.3)} o={t(3, 0)} size={60} color={RED} />
      <Rw y={570} tex="\text{top: } -1" s={t(2, 0.55)} o={t(3, 0)} size={60} color={RED} />
      <Rw y={680} tex="\text{so } -4 \text{ dots}" s={t(2, 0.8)} o={t(3, 0)} size={60} color={RED} />
      <Seq y={200} items={c.map((s, i) => [['20', '16', '12', '8', '4'][i], s])} color={BLUE} end={t(4, 0)} />
      <Tx x={1380} y={330} w={800} size={54} color={C.muted} s={wf(scene, 3, 'column six')} o={t(4, 0)}>column 6: y from 18 to 17, none</Tx>
      <EqSplit y={200} parts={[['20 + 16 + 12 + 8 + 4', t(4, 0.05)], ['= 60', wf(scene, 4, 'sixty')]]} size={58} color={BLUE} />
    </>
  );
};
const Mirror: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const r = sq(scene, 2, 'twenty sixteen twelve eight four');
  const rr: [Pt, Pt][] = [[[3, 1], [22, 1]], [[6, 2], [21, 2]], [[9, 3], [20, 3]], [[12, 4], [19, 4]], [[15, 5], [18, 5]]];
  return (
    <>
      <Stage>
        <BaseDots g={g} />
        <Ln g={g} a={CORN[0]} b={CORN[2]} color={FENCE} w={9} s={t(0, 0.2)} o={t(1, 0)} />
        <Dts g={g} list={RIGHT} r={6} fill={ORG} s={t(0, 0.45)} st={0.1} />
        <Ln g={g} a={[0, 0]} b={[12, 12]} color="#9aa3ad" w={4} dash s={t(1, 0.5)} />
        <Flip g={g} list={LEFT} r={6} fill={BLUE} s={t(2, 0.05)} />
        {rr.map(([a, b], i) => <Hi key={i} g={g} a={a} b={b} color={ORG} s={r[i] - 6} />)}
      </Stage>
      <Rw y={200} tex="y = \dfrac{1}{3}x \;\Leftrightarrow\; x = 3y" s={t(0, 0.5)} o={t(2, 0)} size={58} color={ORG} />
      <Rw y={360} tex="x = 3y \;\to\; y = 3x" s={wf(scene, 1, 'swap')} o={t(2, 0)} size={58} />
      <Rw y={490} tex="x + y = 24 \;\to\; y + x = 24" s={wf(scene, 1, 'third')} o={t(2, 0)} size={58} />
      <Seq y={200} items={r.map((s, i) => [['20', '16', '12', '8', '4'][i], s])} color={ORG} end={t(3, 0)} />
      <EqSplit y={200} parts={[['20 + 16 + 12 + 8 + 4', t(3, 0.05)], ['= 60', wf(scene, 3, 'sixty')]]} size={58} color={ORG} />
      <Tx x={1380} y={340} w={800} size={56} color={ORG} s={wf(scene, 3, 'sixty')}>mirror image: 60 more</Tx>
    </>
  );
};

// ============================== sol1-answer ==============================
const AnswerS: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  return (
    <>
      <Stage>
        <Axes g={g} n={24} />
        <Park g={g} c={CORN} w={3} fo={0.05} op={0.7} />
        <Poly pts={[g(0, 0), g(24, 0), g(0, 24)]} color="#9aa3ad" width={4} dashed />
        <Dts g={g} list={INS} r={5.5} fill={NEUT} />
        <Dts g={g} list={INS} r={6} fill={PARK} s={t(2, 0.1)} />
        <Slide s={t(1, 0.15)} dx={-120} dy={0}><Dts g={g} list={LEFT} r={6} fill={BLUE} /></Slide>
        <Slide s={t(1, 0.15)} dx={0} dy={40}><Dts g={g} list={RIGHT} r={6} fill={ORG} /></Slide>
        <Ln g={g} a={[0, 0]} b={[12, 12]} color="#9aa3ad" w={4} dash s={t(0, 0.1)} />
      </Stage>
      <Tg x={g(3, 17)[0]} y={g(3, 17)[1]} s={t(0, 0.2)} o={t(1, 0.1)} color={BLUE} size={54}>y {'>'} x</Tg>
      <Tg x={g(17, 3)[0]} y={g(17, 3)[1]} s={wf(scene, 0, 'second')} o={t(1, 0.1)} color={ORG} size={54}>x {'>'} y</Tg>
      <Rw y={230} tex="y \ge 3x > x" s={t(0, 0.2)} o={t(1, 0)} color={BLUE} />
      <Rw y={360} tex="x \ge 3y > y" s={wf(scene, 0, 'second')} o={t(1, 0)} color={ORG} />
      <Rw y={230} tex="253 - 60 - 60 = \,?" s={t(1, 0.3)} o={wf(scene, 2, 'thirty three')} />
      <Rw y={230} tex="253 - 60 - 60 = 133" s={wf(scene, 2, 'thirty three')} />
      <Answer x={1380} y={560} value="133" start={lineEnd(scene, 2)} chime={CHIME} />
      <Chip x={1380} y={720} color={C.green} s={lineEnd(scene, 2)} size={54}>C) 133</Chip>
    </>
  );
};

// ============================== sol2-corners ==============================
const Corners: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const [ax, ay] = g(6, 18);
  const [bx, by] = g(18, 6);
  return (
    <>
      <Stage>
        <Axes g={g} n={24} />
        <Park g={g} c={CORN} w={6} />
        <Dts g={g} list={INS} r={3.5} fill={NEUT} op={0.5} />
        <Dts g={g} list={EDGE} r={3.5} fill={NEUT} op={0.5} />
        <Ln g={g} a={[0, 0]} b={[12, 12]} color="#9aa3ad" w={4} dash s={t(2, 0.1)} />
        {CORN.map((p, i) => <Ring key={i} g={g} p={p} s={t(0, 0.3 + 0.15 * i)} o={t(1, 0)} color={FENCE} r={18} />)}
        <Dts g={g} list={CORN} r={9} fill={FENCE} s={t(0, 0.3)} />
      </Stage>
      <Tg x={ax + 120} y={ay - 30} s={t(0, 0.35)} o={t(1, 0.35)} color={FENCE} size={64}>?</Tg>
      <Tg x={bx + 70} y={by - 10} s={t(0, 0.5)} o={t(2, 0.35)} color={FENCE} size={64}>?</Tg>
      <Tg x={110} y={832} s={t(0, 0.65)} o={t(3, 0.2)} color={FENCE} size={64}>?</Tg>
      <Rw x={960} y={190} tex="x + 3x = 24" s={wf(scene, 1, 'put')} size={58} />
      <Rw x={960} y={285} tex="4x = 24" s={wf(scene, 1, 'four')} size={58} />
      <Rw x={960} y={380} tex="x = 6,\ y = 18" s={wf(scene, 1, 'six')} size={58} />
      <Tg x={ax + 120} y={ay - 30} s={wf(scene, 1, 'six')} color={FENCE}>(6, 18)</Tg>
      <Rw x={960} y={510} tex="(6, 18) \to (18, 6)" s={t(2, 0.2)} size={58} />
      <Rw x={960} y={620} tex="18 + 6 = 24" s={wf(scene, 2, 'eighteen')} size={58} color={C.green} />
      <Tg x={bx + 105} y={by - 10} s={wf(scene, 2, 'eighteen')} color={FENCE}>(18, 6)</Tg>
      <Tg x={105} y={832} s={t(3, 0.1)} color={FENCE}>(0, 0)</Tg>
      <Icon x={ax + 255} y={ay - 30} s={t(3, 0.35)} d={52} />
      <Icon x={bx + 240} y={by - 10} s={t(3, 0.5)} d={52} />
      <Icon x={235} y={832} s={t(3, 0.65)} d={52} />
    </>
  );
};

// ============================== sol2-area ==============================
const Area: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const f = useCurrentFrame();
  const big: Pt[] = [[0, 0], [24, 0], [0, 24]];
  return (
    <>
      <Stage>
        <Axes g={g} n={24} />
        <Poly pts={big.map((p) => g(p[0], p[1]))} progress={ease(f, t(0, 0.1), 20)} color="#9aa3ad" width={5} fill="#9aa3ad" fillOpacity={0.14} />
        <Poly pts={[g(0, 0), g(0, 24), g(6, 18)]} progress={ease(f, t(1, 0.1), 20)} color={BLUE} width={5} fill={BLUE} fillOpacity={0.3} />
        <Poly pts={[g(0, 0), g(24, 0), g(18, 6)]} progress={ease(f, t(2, 0.1), 20)} color={ORG} width={5} fill={ORG} fillOpacity={0.3} />
        <Poly pts={CORN.map((p) => g(p[0], p[1]))} progress={ease(f, t(3, 0.3), 20)} color={FENCE} width={6} fill={PARK} fillOpacity={0.4} />
        <Ln g={g} a={[0, 0]} b={[0, 24]} color={BLUE} w={11} s={t(1, 0.15)} o={t(2, 0)} />
        <Ln g={g} a={[0, 18]} b={[6, 18]} color={C.ink} w={4} dash s={t(1, 0.45)} />
        <Ln g={g} a={[0, 0]} b={[24, 0]} color={ORG} w={11} s={t(2, 0.15)} o={t(3, 0)} />
        <Ln g={g} a={[18, 0]} b={[18, 6]} color={C.ink} w={4} dash s={t(2, 0.45)} />
      </Stage>
      <Tg x={100} y={g(0, 12)[1]} s={t(0, 0.4)}>24</Tg>
      <Tg x={g(12, 0)[0]} y={824} s={t(0, 0.5)}>24</Tg>
      <Tg x={g(3, 18)[0]} y={g(3, 18)[1] - 40} s={t(1, 0.5)} color={BLUE}>6</Tg>
      <Tg x={g(18, 3)[0] + 44} y={g(18, 3)[1]} s={t(2, 0.5)} color={ORG}>6</Tg>
      <Tg x={g(10, 9)[0]} y={g(10, 9)[1]} s={wf(scene, 3, 'forty four')} color={C.green} size={54}>area 144</Tg>
      <EqSplit y={130} parts={[['\\dfrac{24 \\times 24}{2}', t(0, 0.55)], ['= 288', wf(scene, 0, 'two hundred')]]} size={56} />
      <EqSplit y={310} parts={[['\\dfrac{24 \\times 6}{2}', t(1, 0.6)], ['= 72', wf(scene, 1, 'seventy two')]]} size={56} color={BLUE} />
      <EqSplit y={490} parts={[['\\dfrac{24 \\times 6}{2}', t(2, 0.6)], ['= 72', wf(scene, 2, 'seventy two')]]} size={56} color={ORG} />
      <EqSplit y={700} parts={[['288 - 72 - 72', t(3, 0.2)], ['= 144', wf(scene, 3, 'forty four')]]} size={56} color={C.green} />
    </>
  );
};

// ============================== sol2-edge ==============================
const FA: Pt[] = Array.from({ length: 7 }, (_, k) => [k, 3 * k]);
const FB: Pt[] = Array.from({ length: 13 }, (_, j) => [6 + j, 18 - j]);
const FC: Pt[] = Array.from({ length: 7 }, (_, i) => [18 - 3 * i, 6 - i]);
const Stair: React.FC<{ x: number; y: number; dx: number; dy: number; s: number; o?: number; label: string; kind: 'up' | 'down' | 'left' }> = ({ x, y, dx, dy, s, o, label, kind }) => {
  const U = 64;
  const W = 20 + dx * U;
  const path = kind === 'up' ? `M 20 ${20 + dy * U} L ${W} ${20 + dy * U} L ${W} 20` : kind === 'down' ? `M 20 20 L ${W} 20 L ${W} ${20 + dy * U}` : `M ${W} 20 L 20 20 L 20 ${20 + dy * U}`;
  const [sx, sy, ex, ey] = kind === 'up' ? [20, 20 + dy * U, W, 20] : kind === 'down' ? [20, 20, W, 20 + dy * U] : [W, 20, 20, 20 + dy * U];
  return (
    <A s={s} o={o}>
      <svg style={{ position: 'absolute', left: x, top: y }} width={420} height={260} viewBox="0 0 420 260" overflow="visible">
        <path d={path} fill="none" stroke={FENCE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={sx} cy={sy} r={10} fill={FENCE} />
        <circle cx={ex} cy={ey} r={10} fill={FENCE} />
        <text x={W / 2 + 10} y={20 + dy * U + 62} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle">{label}</text>
      </svg>
    </A>
  );
};
const Edge: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const f = useCurrentFrame();
  const leg = (path: Pt[], line: number) => {
    const a = t(line, 0.05);
    const b = t(line, 0.8);
    const n = path.length - 1;
    const hop = Math.round(ease(f, a, b - a) * n);
    return { hop, shown: f >= a ? path.slice(0, hop + 1) : [], cur: path[hop], on: f >= a && f < t(line + 1, 0) };
  };
  const legs = [leg(FA, 0), leg(FB, 1), leg(FC, 2)];
  return (
    <>
      <Stage>
        <Axes g={g} n={24} />
        <Park g={g} c={CORN} w={5} />
        <Dts g={g} list={EDGE} r={4} fill={NEUT} op={0.6} />
        {legs.map((l, i) => <Dts key={i} g={g} list={l.shown} r={7} fill={FENCE} />)}
        {legs.map((l, i) => {
          if (!l.on || f > t(i, 0.85) + 20) return null;
          const [cx, cy] = g(l.cur[0], l.cur[1]);
          return <circle key={i} cx={cx} cy={cy} r={13} fill={ORG} stroke="#fff" strokeWidth={3} />;
        })}
      </Stage>
      <Tg x={g(3, 9)[0] - 55} y={g(3, 9)[1] - 40} s={wf(scene, 0, 'six', 0)} color={FENCE} size={54}>6</Tg>
      <Tg x={g(12, 12)[0] + 70} y={g(12, 12)[1] - 20} s={wf(scene, 1, 'twelve')} color={FENCE} size={54}>12</Tg>
      <Tg x={g(9, 3)[0]} y={g(9, 3)[1] + 50} s={wf(scene, 2, 'six')} color={FENCE} size={54}>6</Tg>
      <Stair x={1000} y={210} dx={1} dy={3} s={t(0, 0.1)} o={t(1, 0)} label="1 across, 3 up" kind="up" />
      <Stair x={1000} y={210} dx={1} dy={1} s={t(1, 0.1)} o={t(2, 0)} label="1 across, 1 down" kind="down" />
      <Stair x={1000} y={210} dx={3} dy={1} s={t(2, 0.1)} o={t(3, 0)} label="3 left, 1 down" kind="left" />
      <EqSplit y={470} parts={[['6 + 12 + 6', wf(scene, 3, 'six plus twelve')], ['= 24', wf(scene, 3, 'twenty four')]]} color={FENCE} />
      <Tx x={1575} y={478} w={400} size={56} color={FENCE} s={wf(scene, 3, 'edge')}>edge dots</Tx>
    </>
  );
};

// ============================== sol2-pick ==============================
const Pick: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  const end = lineEnd(scene, 1);
  const out = t(2, 0.2) - 10; // the 133 row stays 2 s after it is said
  return (
    <>
      <Stage>
        <Axes g={g} n={24} />
        <Park g={g} c={CORN} w={5} />
        <Dts g={g} list={INS} r={5} fill={PARK} />
        <Dts g={g} list={EDGE} r={6} fill={FENCE} />
      </Stage>
      <Rw y={200} tex="\text{inside} = \text{area} - \dfrac{\text{edge}}{2} + 1" s={t(0, 0.35)} o={out} size={58} />
      <Chip x={1380} y={362} color={FENCE} s={t(0, 0.65)} o={out} size={48}>corners on grid dots</Chip>
      <Rw y={450} tex="24 \div 2 = 12" s={t(1, 0.05)} o={out} size={58} />
      <EqSplit y={570} parts={[['144 - 12', wf(scene, 1, 'minus')], ['= 132', wf(scene, 1, 'thirty two')]]} size={58} end={out + 7} />
      <EqSplit y={690} parts={[['132 + 1', wf(scene, 1, 'plus')], ['= 133', wf(scene, 1, 'thirty three')]]} size={58} color={C.green} end={out + 7} />
      <Icon x={1390} y={728} s={end} o={out} />
      <Sequence from={end} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Card x={900} y={190} w={960} h={190} s={t(2, 0.2)} color={FENCE}>
        <div style={{ padding: '24px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>Corners on dots:<br /><span style={{ color: FENCE }}>Pick's theorem</span></div>
      </Card>
      <Card x={900} y={450} w={960} h={190} s={t(2, 0.55)} color={ORG}>
        <div style={{ padding: '24px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>Corner off the dots:<br /><span style={{ color: ORG }}>slice and count</span></div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const Miss: React.FC<{ x: number; y: number; s: number; o?: number; tex: string }> = ({ x, y, s, o, tex }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, border: `5px dashed ${RED}`, borderRadius: 18, padding: '4px 30px' }}><Tex tex={tex} size={80} color={RED} /></div>
  </A>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const lit = f < t(1, 0) ? 1 : f < t(2, 0) ? 0 : f < t(3, 0) ? 3 : 4;
  return (
    <>
      <ChoiceRow x={435} y={150} start={() => -20} lit={lit} size={52} />
      <Rw x={640} y={340} tex="144 - 12 = 132" s={wf(scene, 0, 'thirty two')} o={t(1, 0)} color={RED} size={80} />
      <Miss x={852} y={500} s={t(0, 0.5)} o={t(1, 0)} tex="+\ 1" />
      <Tx x={960} y={680} w={900} size={52} color={RED} s={t(0, 0.6)} o={t(1, 0)}>the + 1 is missing</Tx>
      <Rw x={560} y={340} tex="144 - 24 + 1 = 121" s={wf(scene, 1, 'twenty one')} o={t(2, 0)} color={RED} size={80} />
      <Tx x={960} y={520} w={900} size={56} color={RED} s={t(1, 0.6)} o={t(2, 0)}>24, not 12</Tx>
      <Rw x={668} y={340} tex="144 + 1 = 145" s={wf(scene, 2, 'forty five')} o={t(3, 0)} color={RED} size={80} />
      <Miss x={828} y={500} s={t(2, 0.6)} o={t(3, 0)} tex="-\ 12" />
      <Tx x={960} y={680} w={900} size={52} color={RED} s={t(2, 0.7)} o={t(3, 0)}>the − 12 is missing</Tx>
      <EqSplit x={533} y={340} parts={[['144', wf(scene, 3, 'fifty seven')], ['\\boxed{+}\\ 12 + 1 = 157', wf(scene, 3, 'fifty seven')]]} color={RED} size={80} />
      <Tx x={960} y={560} w={1200} size={54} color={RED} s={wf(scene, 3, 'added')}>it adds half the edge dots</Tx>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = mk(1180, 800, 52);
  return (
    <>
      <Stage>
        <Park g={g} c={VCORN} s={t(0, 0.25)} w={8} />
      </Stage>
      <Card x={60} y={130} w={1060} h={450} s={-20}><div style={{ padding: '30px 40px' }}><QText variant size={50} /></div></Card>
    </>
  );
};

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = VK;
  const f = useCurrentFrame();
  const ans = lineEnd(scene, 4);
  return (
    <>
      <Stage>
        <Axes g={g} n={12} />
        <Park g={g} c={VCORN} w={5} fo={0.08} />
        <Poly pts={[g(0, 0), g(12, 0), g(0, 12)]} progress={ease(f, t(0, 0.2), 20)} color="#9aa3ad" width={4} dashed />
        <Dts g={g} list={VFR} r={9} fill={NEUT} s={t(0, 0.3)} st={0.5} o={t(3, 0.3)} />
        <Dts g={g} list={VIN} r={9} fill={NEUT} s={t(3, 0.3)} />
        <Dts g={g} list={VL} r={10} fill={BLUE} s={t(1, 0.3)} o={t(3, 0.3)} />
        <Dts g={g} list={VR} r={10} fill={ORG} s={t(2, 0.3)} o={t(3, 0.3)} />
        <Slide s={t(3, 0.3)} dx={-80} dy={0}><Dts g={g} list={VL} r={10} fill={BLUE} s={t(1, 0.3)} /></Slide>
        <Slide s={t(3, 0.3)} dx={0} dy={40}><Dts g={g} list={VR} r={10} fill={ORG} s={t(2, 0.3)} /></Slide>
        <Dts g={g} list={VIN} r={10} fill={PARK} s={t(4, 0.1)} />
        <Dts g={g} list={VEDGE} r={9} fill={FENCE} s={t(5, 0.3)} />
        <Hi g={g} a={[1, 2]} b={[1, 10]} color={BLUE} s={t(1, 0.35)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[2, 4]} b={[2, 9]} color={BLUE} s={t(1, 0.6)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[3, 6]} b={[3, 8]} color={BLUE} s={t(1, 0.8)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[2, 1]} b={[10, 1]} color={ORG} s={t(2, 0.15)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[4, 2]} b={[9, 2]} color={ORG} s={t(2, 0.4)} o={t(3, 0.3)} pad={14} />
        <Hi g={g} a={[6, 3]} b={[8, 3]} color={ORG} s={t(2, 0.65)} o={t(3, 0.3)} pad={14} />
      </Stage>
      <EqSplit y={200} parts={[['10 + 9 + \\cdots + 1', t(0, 0.6)], ['= 55', wf(scene, 0, 'fifty five')]]} end={t(5, 0)} size={58} />
      <EqSplit y={310} parts={[['9 + 6 + 3', t(1, 0.7)], ['= 18', wf(scene, 1, 'eighteen')]]} end={t(5, 0)} size={58} color={BLUE} />
      <EqSplit y={420} parts={[['9 + 6 + 3', t(2, 0.75)], ['= 18', wf(scene, 2, 'eighteen')]]} end={t(5, 0)} size={58} color={ORG} />
      <Rw y={540} tex="55 - 18 - 18 = \,?" s={t(3, 0.2)} o={t(4, 0.1)} size={58} />
      <Rw y={540} tex="55 - 18 - 18 = 19" s={wf(scene, 4, 'nineteen')} o={t(5, 0)} size={58} color={C.green} />
      <Answer x={1700} y={700} value="19" start={ans} chime={CHIME} />
      <Tg x={g(0, 0)[0] - 10} y={g(0, 0)[1] + 38} s={t(5, 0.1)} color={FENCE} size={48}>(0, 0)</Tg>
      <Tg x={g(4, 8)[0] - 100} y={g(4, 8)[1] - 10} s={t(5, 0.1)} color={FENCE} size={48}>(4, 8)</Tg>
      <Tg x={g(8, 4)[0] + 105} y={g(8, 4)[1] - 12} s={t(5, 0.1)} color={FENCE} size={48}>(8, 4)</Tg>
      <EqSplit y={200} parts={[['\\text{area} = 72 - 24 - 24', wf(scene, 5, 'area')], ['= 24', wf(scene, 5, 'twenty four')]]} size={56} />
      <EqSplit y={310} parts={[['4 + 4 + 4', wf(scene, 5, 'half')], ['= 12\\ \\text{edge dots}', wf(scene, 5, 'twelve')]]} size={56} color={FENCE} />
      <EqSplit y={420} parts={[['24 - 6 + 1', wf(scene, 5, 'plus')], ['= 19', wf(scene, 5, 'plus') + 25]]} size={56} color={C.green} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g = PK;
  return (
    <>
      <Stage>
        <Axes g={g} n={24} />
        <Park g={g} c={CORN} w={5} fo={0.1} />
        <Poly pts={[g(0, 0), g(24, 0), g(0, 24)]} color="#9aa3ad" width={4} dashed />
        <Dts g={g} list={INS} r={6} fill={PARK} />
        <Slide s={t(0, 0.5)} dx={-120} dy={0}><Dts g={g} list={LEFT} r={6} fill={BLUE} /></Slide>
        <Slide s={t(0, 0.5)} dx={0} dy={40}><Dts g={g} list={RIGHT} r={6} fill={ORG} /></Slide>
      </Stage>
      <Rw y={260} tex="\text{inside} = \text{area} - \dfrac{\text{edge}}{2} + 1" s={t(1, 0.3)} size={58} />
      <Chip x={1380} y={450} color={FENCE} s={t(1, 0.6)} size={48}>corners on grid dots</Chip>
      <SignOff start={t(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-big': Big,
  'sol1-left': Left,
  'sol1-mirror': Mirror,
  'sol1-answer': AnswerS,
  'sol2-corners': Corners,
  'sol2-area': Area,
  'sol2-edge': Edge,
  'sol2-pick': Pick,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const g = mk(30, 520, 20);
  const P = CORN.map((p) => g(p[0], p[1]));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Fenced', <span key="a" style={{ color: RED }}>off?</span>]}>
      <svg width={600} height={560} viewBox="0 0 600 560">
        <path d={`M ${P.map((p) => p.join(' ')).join(' L ')} Z`} fill={PARK} fillOpacity={0.18} stroke={FENCE} strokeWidth={10} strokeLinejoin="round" />
        {INS.filter(([x, y]) => x % 2 === 0 && y % 2 === 0).map(([x, y], i) => /* a quarter of the trees: all of them would be the answer */ <circle key={i} cx={g(x, y)[0]} cy={g(x, y)[1]} r={7} fill={PARK} />)}
      </svg>
    </ThumbFrame>
  );
};
