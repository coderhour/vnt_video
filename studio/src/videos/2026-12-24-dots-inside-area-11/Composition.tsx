import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Poly, Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-dots-inside-area-11';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // inside dots / inside part
const OK = C.green;
const VIO = C.violet; // edge dots / edge part
const FOG = '#dde1ea';
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa1b2';

type Pt = [number, number];
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the voice clip, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tok(after);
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- lattice geometry (maths units, y up) ----------
const onSeg = (p: Pt, a: Pt, b: Pt) =>
  (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) === 0 &&
  p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
const inPoly = (p: Pt, P: Pt[]) => {
  let c = false;
  for (let i = 0; i < P.length; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length];
    if ((y1 > p[1]) !== (y2 > p[1]) && p[0] < x1 + ((p[1] - y1) * (x2 - x1)) / (y2 - y1)) c = !c;
  }
  return c;
};
/** Edge and inside lattice points of a polygon (sorted by row, then column). */
const cls = (P: Pt[]) => {
  const edge: Pt[] = [], inside: Pt[] = [];
  const mx = Math.max(...P.map((p) => p[0])), my = Math.max(...P.map((p) => p[1]));
  for (let y = 0; y <= my; y++)
    for (let x = 0; x <= mx; x++) {
      const p: Pt = [x, y];
      if (P.some((a, i) => onSeg(p, a, P[(i + 1) % P.length]))) edge.push(p);
      else if (inPoly(p, P)) inside.push(p);
    }
  return { edge, inside };
};
const SQ2: Pt[] = [[0, 0], [2, 0], [2, 2], [0, 2]];
const LSHAPE: Pt[] = [[0, 0], [5, 0], [5, 2], [3, 2], [3, 4], [0, 4]];
const SHAPE: Pt[] = [[0, 0], [4, 0], [4, 2], [2, 3], [0, 3]]; // 4 x 3 rectangle, top right corner cut off
const VARSHAPE: Pt[] = [[0, 0], [6, 0], [6, 2], [1, 2], [1, 4], [0, 4]];
const LS = cls(LSHAPE), SC = cls(SHAPE), VC = cls(VARSHAPE);
const SHAPE_EDGE: Pt[] = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1]];
if (SC.edge.length !== 12 || SHAPE_EDGE.length !== 12 || SC.inside.length !== 6 || VC.edge.length !== 20 || VC.inside.length !== 5) throw new Error('dot counts');
const SQ_EDGE_ORDER: Pt[] = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];

const mkP = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
type Paint = { p: Pt; c: string; s: number; e?: number };
const paintAll = (pts: Pt[], c: string, s: number, e = INF): Paint[] => pts.map((p) => ({ p, c, s, e }));

const Lat: React.FC<{ ox: number; oy: number; u: number; cols: number; rows: number; paint?: Paint[]; dotR?: number }> = ({ ox, oy, u, cols, rows, paint = [], dotR }) => {
  const f = useCurrentFrame();
  const P = mkP(ox, oy, u);
  const act = new Map<string, Paint>();
  paint.forEach((q) => { if (f >= q.s && f < (q.e ?? INF)) act.set(q.p.join(','), q); });
  return (
    <g>
      {range(rows).flatMap((y) =>
        range(cols).map((x) => {
          const q = act.get(`${x},${y}`);
          const [cx, cy] = P([x, y]);
          if (!q) return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={dotR ?? Math.max(5, u * 0.1)} fill={GREY} />;
          return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={(dotR ? u * 0.11 : u * 0.2) * Math.min(1.2, pop(f, q.s))} fill={q.c} />;
        }),
      )}
    </g>
  );
};

const Fig: React.FC<{ ox: number; oy: number; u: number; cols: number; rows: number; pts: Pt[]; prog?: number; paint?: Paint[]; opacity?: number; color?: string; fill?: string; dotR?: number; lineW?: number }> = ({
  ox, oy, u, cols, rows, pts, prog = 1, paint = [], opacity = 1, color = C.ink, fill = VIO, dotR, lineW,
}) => {
  const P = mkP(ox, oy, u);
  return (
    <Stage>
      <g opacity={opacity}>
        <Poly pts={pts.map(P)} progress={prog} color={color} fill={fill} fillOpacity={0.1} width={lineW ?? Math.max(5, u / 10)} />
        <Lat ox={ox} oy={oy} u={u} cols={cols} rows={rows} paint={paint} dotR={dotR} />
      </g>
    </Stage>
  );
};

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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A running tally ("edge dots: 5"): the count is the number of `ticks` frames already passed. */
const Tally: React.FC<{ x: number; y: number; label: string; color: string; ticks: number[]; end?: number }> = ({ x, y, label, color, ticks, end = INF }) => {
  const f = useCurrentFrame();
  const n = ticks.filter((t) => f >= t).length;
  if (n === 0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {label}: <span style={{ display: 'inline-block', minWidth: 60 }}>{n}</span>
    </div>
  );
};

// ---------- question card, choices, mystery panel ----------
const card: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' };
const QBox: React.FC<{ x: number; y: number; w: number; children: React.ReactNode }> = ({ x, y, w, children }) => {
  const f = useCurrentFrame();
  return <div style={{ ...card, left: x, top: y, width: w, padding: '16px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>{children}</div>;
};
/** Highlighter sweep that keeps the font weight, so the card never re-wraps (lib Mark changes it). */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), Math.min(on, INF), 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => <Hl on={on}>{children}</Hl>;
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [INF, INF, INF, INF] }) => (
  <QBox x={x} y={y} w={w}>
    A shape has its {mk(m[0], 'corners on dots')} of dot paper, with the dots 1 unit apart. Its {mk(m[1], 'area is 11')}. The number of dots on its edges is{' '}
    {mk(m[2], 'twice the number of dots inside it')}. {mk(m[3], 'How many dots are on its edges?')}
  </QBox>
);
const VCard: React.FC<{ m?: number[] }> = ({ m = [INF, INF, INF] }) => (
  <QBox x={60} y={135} w={1290}>
    Another shape has its corners on dots. Its {mk(m[0], 'area is 14')}. It has {mk(m[1], '4 times as many dots on its edges as inside')}. {mk(m[2], 'How many dots are on its edges?')}
  </QBox>
);
const CH = ['6', '8', '10', '11', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Dot paper with a fog cloud and a "?" over the middle: never an outline. `corner` = fog lifts to show one lone corner. */
const PAD = 45;
const Mystery: React.FC<{ x: number; y: number; u: number; cols: number; rows: number; unitAt?: number; unit?: boolean; corner?: number }> = ({ x, y, u, cols, rows, unitAt = INF, unit = false, corner = INF }) => {
  const f = useCurrentFrame();
  const W = (cols - 1) * u, H = (rows - 1) * u;
  const fog = 1 - ease(f, corner, 12);
  const cx = W / 2, cy = H / 2, rx = W / 2 - 0.45 * u, ry = H / 2 - 0.45 * u;
  const [px, py] = [Math.floor(cols / 2) * u, Math.floor(rows / 2) * u];
  return (
    <div style={{ ...card, left: x, top: y, width: W + 2 * PAD, height: H + 2 * PAD + (unit ? 50 : 0) }}>
      <svg width={W + 2 * PAD} height={H + 2 * PAD + 60} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <defs>
          <linearGradient id="strokeX" gradientUnits="userSpaceOnUse" x1={px} y1={0} x2={px + 1.7 * u} y2={0}><stop offset="0.4" stopColor={C.ink} /><stop offset="1" stopColor={C.ink} stopOpacity={0} /></linearGradient>
          <linearGradient id="strokeY" gradientUnits="userSpaceOnUse" x1={0} y1={py} x2={0} y2={py - 1.7 * u}><stop offset="0.4" stopColor={C.ink} /><stop offset="1" stopColor={C.ink} stopOpacity={0} /></linearGradient>
        </defs>
        <g transform={`translate(${PAD} ${PAD})`}>
          {range(rows).flatMap((r) => range(cols).map((c) => <circle key={`${r}-${c}`} cx={c * u} cy={r * u} r={8} fill={GREY} />))}
          {fog > 0 && (
            <g opacity={fog} fill={FOG}>
              <ellipse cx={cx} cy={cy} rx={rx} ry={ry * 0.86} />
              {[[-0.62, -0.3], [-0.2, -0.45], [0.3, -0.4], [0.66, -0.2], [-0.6, 0.35], [-0.1, 0.45], [0.45, 0.4]].map(([a, b], i) => (
                <ellipse key={i} cx={cx + a * rx} cy={cy + b * ry} rx={0.36 * rx} ry={0.55 * ry} />
              ))}
              <text x={cx} y={cy + 6} fontSize={Math.min(220, H * 0.62)} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.muted}>?</text>
            </g>
          )}
          {f >= corner && (
            <g opacity={1 - fog}>
              <path d={`M ${px} ${py} h ${1.7 * u} v 0.01`} stroke="url(#strokeX)" strokeWidth={9} fill="none" strokeLinecap="round" />
              <path d={`M ${px} ${py} v ${-1.7 * u} h 0.01`} stroke="url(#strokeY)" strokeWidth={9} fill="none" strokeLinecap="round" />
              <circle cx={px} cy={py} r={20 * Math.min(1.25, pop(f, corner + 6))} fill={VIO} />
            </g>
          )}
          {f >= unitAt && (
            <g opacity={ease(f, unitAt, 10)}>
              <path d={`M 0 ${H + 18} v 14 H ${u} v -14`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" />
              <text x={u / 2} y={H + 80} fontSize={52} fontWeight={900} textAnchor="middle" fill={VIO}>1</text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
/** A clue chip that starts as "Clue n" and fills in at `at0`. */
const Clue: React.FC<{ x: number; y: number; n: number; start?: number; fill?: number; center?: boolean; children?: React.ReactNode }> = ({ x, y, n, start = 0, fill = INF, center, children }) => (
  <>
    <Chip x={x} y={y} center={center} start={start} end={fill} color={GREY} soft size={52}>Clue {n}</Chip>
    <Chip x={x} y={y} center={center} start={fill} color={n === 1 ? C.ink : VIO} soft size={52}>{children}</Chip>
  </>
);
const EDGE2 = <span><span style={{ color: VIO }}>edge</span> = 2 × <span style={{ color: GRN }}>inside</span></span>;
const EDGE4 = <span><span style={{ color: VIO }}>edge</span> = 4 × <span style={{ color: GRN }}>inside</span></span>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Mystery x={555} y={170} u={90} cols={9} rows={6} />
    <Clue x={800} y={745} center n={1} start={wf(scene, 0, 'two')} />
    <Clue x={1120} y={745} center n={2} start={wf(scene, 0, 'clues')} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Mystery x={60} y={140} u={80} cols={7} rows={5} unit unitAt={w(0, 'one unit')} />
      <Clue x={60} y={625} n={1} fill={w(1, 'area')}>area = 11</Clue>
      <Clue x={60} y={735} n={2} fill={w(1, 'twice')}>{EDGE2}</Clue>
      <QCard x={740} y={140} w={1140} m={[w(0, 'corners'), w(1, 'area'), w(1, 'twice'), w(2, 'how')]} />
      <ChoiceRow x={740} y={625} start={8} pulses={['six', 'eight', 'ten', 'eleven', 'twelve'].map((n) => w(2, n))} />
      <Chip x={740} y={735} start={w(2, 'edges')} color={VIO} size={52}>Edge dots = ?</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const rows: [number, React.ReactNode, React.ReactNode][] = [
    [w(0, 'area'), 'Area', '11'],
    [w(0, 'two dot counts'), 'Edge dots', <span key="b">2 × <span style={{ color: GRN }}>inside dots</span></span>],
    [w(0, 'goal'), 'Edge dots', '?'],
  ];
  return (
    <>
      <QCard x={60} y={125} w={1800} />
      <ChoiceRow x={60} y={408} />
      {rows.map(([s, name, val], i) => (
        <div key={i} style={{ position: 'absolute', left: 60, top: 520 + i * 104, width: 960, height: 92, boxSizing: 'border-box', borderRadius: 22, padding: '0 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap',
          border: i === 2 ? `6px solid ${VIO}` : `4px solid ${C.line}`, background: '#fff', ...fadeUp(f, s, 10) }}>
          <span style={{ color: i ? VIO : C.ink }}>{name}:</span>
          <span style={{ fontWeight: 900, color: i === 2 ? VIO : C.ink }}>{val}</span>
        </div>
      ))}
      <Mystery x={1200} y={405} u={82} cols={7} rows={5} corner={w(1, 'corners')} />
      <Label x={1491} y={706} start={w(1, 'edge dots')} size={52} color={VIO} weight={900}>corner = edge dot</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1300} />
    <ChoiceRow x={60} y={450} />
    <Mystery x={60} y={556} u={62} cols={9} rows={4} />
    <Clue x={740} y={580} n={1} fill={0}>area = 11</Clue>
    <Clue x={740} y={700} n={2} fill={0}>{EDGE2}</Clue>
    <Countdown scene={scene} seconds={5} x={1625} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: Pick's rule ----------
const PICK = [T`\text{Area} =`, gc(T`\text{inside dots}`), T`+ \dfrac{1}{2} \times`, vc(T`\text{edge dots}`), T`- 1`];
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const pickAt: number[] = [
    wf(scene, 2, 'area'), wf(scene, 2, 'inside'), wf(scene, 2, 'plus'), wf(scene, 2, 'edge'), wf(scene, 2, 'minus'),
  ];
  // L-shape: sits left in L2, slides to the middle in L3
  const lx = 300 + 505 * ease(f, L3, 20);
  const lPaint: Paint[] = [...paintAll(LS.edge, VIO, wf(scene, 2, 'edge')), ...paintAll(LS.inside, GRN, wf(scene, 2, 'inside')), ...paintAll(LSHAPE, VIO, wf(scene, 1, 'corners'), L3)];
  const holeP = mkP(1100, 720, 62);
  const tri = (pts: Pt[]) => `M ${pts.map((p) => holeP(p).join(' ')).join(' L ')} Z`;
  // 2x2 square
  const sqPaint: Paint[] = [
    ...SQ_EDGE_ORDER.map((p, i): Paint => ({ p, c: VIO, s: sq(scene, 3, 'eight', 'and')[0] - 2 + i * 3 })),
    { p: [1, 1], c: GRN, s: wf(scene, 3, 'one') },
  ];
  const sqTicks = SQ_EDGE_ORDER.map((_, i) => sq(scene, 3, 'eight', 'and')[0] - 2 + i * 3);
  const r5 = sq(scene, 4, 'one plus half eight minus one four');
  const r5b = sq(scene, 4, 'two times two is four', 'and');
  return (
    <>
      {/* L1 title */}
      <Win from={0} to={L2}>
        <Label x={960} y={330} start={wf(scene, 0, 'pick\'s')} size={150} weight={900} color={VIO}>Pick's rule</Label>
        <Label x={960} y={520} start={wf(scene, 0, 'dots')} size={64} color={C.muted}>dots and area</Label>
      </Win>
      {/* L2 sample shapes */}
      <Win from={L2} to={L4}>
        <Fig ox={lx} oy={720} u={62} cols={6} rows={5} pts={LSHAPE} prog={ease(f, wf(scene, 1, 'straight-sided'), 26)} paint={lPaint} />
        <Label x={lx + 155} y={385} start={wf(scene, 1, 'straight-sided')} end={L3} size={56}>straight sides</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Stage>
          <path d={`${tri([[0, 0], [4, 0], [4, 4], [0, 4]])} ${tri([[1, 1], [3, 1], [3, 3], [1, 3]])}`} fill={GREY} fillRule="evenodd" opacity={ease(f, wf(scene, 1, 'with', 0, 0), 14) * 0.35} stroke={GREY} strokeWidth={6} />
          {range(5).flatMap((y) => range(5).map((x) => { const [cx, cy] = holeP([x, y]); return <circle key={`${x}${y}`} cx={cx} cy={cy} r={6} fill={GREY} opacity={ease(f, wf(scene, 1, 'with'), 14)} />; }))}
          <g opacity={ease(f, wf(scene, 1, 'holes'), 8)} stroke={RED} strokeWidth={16} strokeLinecap="round">
            <line x1={1100 + 30} y1={720 - 4 * 62 + 20} x2={1100 + 4 * 62 - 30} y2={720 - 20} />
            <line x1={1100 + 4 * 62 - 30} y1={720 - 4 * 62 + 20} x2={1100 + 30} y2={720 - 20} />
          </g>
        </Stage>
        <Label x={1100 + 124} y={385} start={wf(scene, 1, 'no')} size={56} color={RED}>no holes</Label>
        <div style={{ position: 'absolute', left: 660, top: 600, opacity: ease(f, wf(scene, 1, 'straight-sided', 0, 20), 10) }}>
          <svg width={84} height={84} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </Win>
      {/* L3 formula (stays through L5) */}
      <EqSplit x={960} y={150} center size={64} parts={PICK.map((t, i): Part => [t, pickAt[i]])} />
      {/* L4-L5 square */}
      <Win from={L4} to={INF}>
        <Fig ox={300} oy={780} u={110} cols={3} rows={3} pts={SQ2} prog={ease(f, wf(scene, 3, 'two'), 20)} paint={sqPaint} />
        <Label x={410} y={460} start={wf(scene, 3, 'two')} end={L5} size={52}>2 × 2 square</Label>
        <Label x={760} y={540} center={false} start={wf(scene, 3, 'one')} end={L5} size={56} color={GRN} weight={900}>inside: 1</Label>
        <Tally x={760} y={630} label="edge" color={VIO} ticks={sqTicks} end={L5} />
      </Win>
      <EqSplit x={760} y={325} parts={[[T`1 +`, r5[0]], [T`\dfrac{1}{2} \times 8`, r5[2]], [T`- 1`, r5[5]], [T`= 4`, r5[6]]]} />
      <EqSplit x={760} y={480} parts={[[T`2 \times 2`, r5b[0]], [T`= 4`, r5b[3]]]} />
      <Chip x={760} y={600} start={wf(scene, 4, 'checks')} color={OK} size={64}>✓ It checks out!</Chip>
    </>
  );
};

// ---------- group blocks ----------
const BH = 100;
const Blk: React.FC<{ x: number; y: number; w: number; c: string; start: number; end?: number; o?: number; children?: React.ReactNode }> = ({ x, y, w, c, start, end = INF, o = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w - 6, height: BH, boxSizing: 'border-box', background: c, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
      transform: `scale(${Math.min(1, pop(f, start))})`, opacity: o * ease(f, start, 8), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};
/** Horizontal brace under a span, tip pointing down. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string }> = ({ x1, x2, y, start, color = C.ink }) => {
  const f = useCurrentFrame();
  const m = (x1 + x2) / 2;
  return <Stage><path d={`M ${x1} ${y} v 16 H ${m} v 14 v -14 H ${x2} v -16`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 10)} /></Stage>;
};

// ---------- solution 1: two groups ----------
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const X = 480, G = 440, Y1 = 225, Y2 = 365;
  const half = w(0, 'half'), move = w(1, 'another'), merge = w(3, 'exactly');
  const m = ease(f, move, 24);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - merge) / 30)));
  const ans = L5 + 2;
  return (
    <>
      <EqSplit x={960} y={122} center size={60} parts={[[T`\text{Area} =`, 0], [gc(T`\text{inside dots}`), 3], [T`+ \text{ half the}`, 6], [vc(T`\text{edge dots}`), 9], [T`- 1`, 12]]} />
      {/* edge bar, split in two halves */}
      <Label x={X - 30} y={Y1 + 18} start={w(0, 'edge')} color={VIO} center={false} size={52}><span style={{ position: 'absolute', right: 0 }}>edge dots</span></Label>
      <Blk x={X} y={Y1} w={2 * G} c={VIO} start={w(0, 'edge')} end={half}>edge dots</Blk>
      <Blk x={X} y={Y1} w={G} c={VIO} start={half}>half</Blk>
      <Blk x={X + G} y={Y1} w={G} c={VIO} start={half}>half</Blk>
      {/* area row: inside + half the edge dots - 1 */}
      <Label x={X - 30} y={Y2 + 18} start={w(0, 'inside')} end={w(1, 'area')} color={GRN} center={false}><span style={{ position: 'absolute', right: 0 }}>inside dots</span></Label>
      <Label x={X - 30} y={Y2 + 18} start={w(1, 'area')} center={false}><span style={{ position: 'absolute', right: 0 }}>area =</span></Label>
      <Blk x={X} y={Y2} w={G} c={GRN} start={w(0, 'inside')} end={merge + 15}>inside</Blk>
      <Stage>
        {f >= w(0, 'inside', 1) && f < w(1, 'area') && (
          <g stroke={AMB} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, w(0, 'inside', 1), 10)}>
            <line x1={X + 3} x2={X + 3} y1={Y1 - 10} y2={Y2 + BH + 14} /><line x1={X + G - 3} x2={X + G - 3} y1={Y1 - 10} y2={Y2 + BH + 14} />
          </g>
        )}
      </Stage>
      <Blk x={X + G} y={Y1 + (Y2 - Y1) * m} w={G} c={VIO} start={move} end={merge + 15}>half</Blk>
      <Eq x={X + 2 * G + 20} y={Y2 + 10} start={w(1, 'minus')} tex="- 1" size={64} />
      <Eq x={X + 2 * G + 130} y={Y2 + 10} start={w(2, 'eleven')} tex="= 11" size={64} />
      {/* L4: two groups = the whole edge bar */}
      <Blk x={X} y={Y2} w={2 * G} c={VIO} start={merge}>edge dots</Blk>
      {pulse > 0.02 && <Stage><g fill="none" stroke={AMB} strokeWidth={8} opacity={pulse}><rect x={X - 8} y={Y1 - 8} width={2 * G + 10} height={BH + 16} rx={24} /><rect x={X - 8} y={Y2 - 8} width={2 * G + 10} height={BH + 16} rx={24} /></g></Stage>}
      <Brace x1={X + 6} x2={X + 2 * G - 12} y={Y2 + BH + 12} start={w(2, 'two groups')} />
      <Label x={X + G} y={505} start={w(2, 'two groups')} end={ans} size={84} weight={900}>?</Label>
      {f >= ans && <div style={{ position: 'absolute', left: X + G - 150, top: 490, width: 300, textAlign: 'center', fontSize: 118, lineHeight: 1.1, fontWeight: 900, color: OK, transform: `scale(${pop(f, ans)})` }}>12</div>}
      <EqSplit x={X} y={622} end={L6} size={60} parts={[[T`? - 1 = 11`, w(2, 'eleven')]]} />
      <EqSplit x={X + G + 60} y={622} end={L6} size={60} parts={[[T`? = 11 + 1`, w(2, 'one more')]]} />
      <EqSplit x={X - 60} y={622} size={60} parts={[[T`12 \div 2`, w(5, 'half')], [gc(T`= 6`), w(5, 'six')], [<span key="i" style={{ color: GRN }}>inside</span>, w(5, 'six') + 4]]} />
      <EqSplit x={X + G + 60} y={622} size={60} parts={[[gc(6), w(5, 'six', 1)], [T`+`, w(5, 'plus')], [vc(6), w(5, 'six', 2)], [T`- 1`, w(5, 'minus')], [T`= 11`, w(5, 'eleven')]]} />
      <ChoiceRow x={X} y={735} greenAt={w(4, 'choice')} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 1: a real shape ----------
const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const OX = 180, OY = 745, U = 140;
  const G = mkP(OX, OY, U);
  const snip = w(1, 'snip');
  const k = ease(f, snip + 8, 26);
  const dx = 170 * k, dy = -75 * k;
  const t0 = w(3, 'now'), t1 = w(3, 'twelve') + 8;
  const eT = SHAPE_EDGE.map((_, i) => Math.round(t0 + ((t1 - t0) * i) / 11));
  const iT = SC.inside.map((_, i) => w(3, 'six') - 4 + i * 3);
  const paint: Paint[] = [...SHAPE_EDGE.map((p, i): Paint => ({ p, c: VIO, s: eT[i] })), ...SC.inside.map((p, i): Paint => ({ p, c: GRN, s: iT[i] }))];
  const [tx, ty] = G([4, 3]);
  const cut = f >= snip;
  const r1 = sq(scene, 0, 'four three twelve');
  return (
    <>
      <Fig ox={OX} oy={OY} u={U} cols={5} rows={4} pts={cut ? SHAPE : [[0, 0], [4, 0], [4, 3], [0, 3]]} prog={cut ? 1 : ease(f, w(0, 'start'), 34)} paint={paint} dotR={9} lineW={8} />
      {cut && (
        <Stage>
          <g transform={`translate(${dx} ${dy})`}>
            <Poly pts={([[4, 2], [4, 3], [2, 3]] as Pt[]).map(G)} color={AMB} fill={AMB} fillOpacity={0.3} width={8} />
          </g>
        </Stage>
      )}
      <Label x={tx - U + 170} y={ty - 75 - 74} start={w(1, 'two')} color={AMB} weight={900} size={56}>2</Label>
      <Label x={tx + 170 + 40} y={ty - 75 + 34} start={w(1, 'one', 1)} color={AMB} weight={900} size={56}>1</Label>
      <Label x={OX + 2 * U} y={OY + 18} start={r1[0]} size={60}>4</Label>
      <Label x={OX - 56} y={OY - 1.5 * U - 36} start={r1[1]} size={60}>3</Label>
      <EqSplit x={1060} y={125} size={64} parts={[[T`4 \times 3`, r1[0]], [T`= 12`, r1[2]]]} />
      <EqSplit x={1060} y={215} size={64} parts={[[T`\dfrac{1}{2}`, w(1, 'half')], [T`\times 2 \times 1`, w(1, 'two', 1)], [T`= 1`, w(1, 'is')]]} color={AMB} />
      <EqSplit x={1060} y={375} size={64} parts={[[T`12 - 1`, w(2, 'twelve')], [T`= 11`, w(2, 'eleven')], [<span key="a">area ✓</span>, w(2, 'area')]]} lastColor={C.ink} />
      <Tally x={1060} y={470} label="edge dots" color={VIO} ticks={eT} />
      <Tally x={1060} y={548} label="inside dots" color={GRN} ticks={iT} />
      <EqSplit x={1060} y={632} size={64} parts={[[vc(12), w(3, 'twelve', 1)], [T`= 2 \times`, w(3, 'twice')], [gc(6), w(3, 'six', 1)]]} />
      <Chip x={1060} y={735} start={w(3, 'both')} color={OK} size={52}>✓ Both clues fit!</Chip>
    </>
  );
};

// ---------- solution 2: test the choices ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L6 = at(scene, 5);
  const RY = (i: number) => 222 + i * 101;
  const XE = 260, XI = 560, XA = 780, XM = 1360;
  const ch = w(0, 'choices');
  // [edge, inside, area, frames of: inside, area sum, area value]
  const rows: ([number, number, number, number, number] | null)[] = [
    [3, 5, w(2, 'three'), w(2, 'three', 1), w(2, 'five')],
    [4, 7, w(3, 'eight'), w(3, 'eight', 0) + 14, w(3, 'seven')],
    [5, 9, w(3, 'ten'), w(3, 'ten') + 10, w(3, 'nine')],
    null,
    [6, 11, w(4, 'six'), w(4, 'six', 1), w(4, 'eleven')],
  ];
  const win = w(4, "that's");
  return (
    <>
      <Label x={XE} y={142} start={ch} color={VIO} weight={900}>edge dots</Label>
      <Label x={XI} y={142} start={w(0, 'inside')} color={GRN} weight={900}>inside</Label>
      <Label x={XA} y={142} center={false} start={w(0, "pick's")} weight={900}>area (Pick's rule)</Label>
      {rows.map((r, i) => {
        const good = i === 4 && f >= win;
        return (
          <div key={i}>
            <div style={{ ...card, left: 60, top: RY(i), width: 1240, height: 91, borderRadius: 20, border: `5px solid ${good ? OK : 'transparent'}`, background: good ? 'rgba(33,196,93,0.12)' : '#fff', ...fadeUp(f, ch + i * 4, 10) }} />
            <Label x={110} y={RY(i) + 16} start={ch + i * 4} color={C.muted}>{'ABCDE'[i]}</Label>
            <Label x={XE} y={RY(i) + 13} start={ch + i * 4} size={56} weight={900} color={VIO}>{CH[i]}</Label>
            {r && (
              <>
                <Label x={XI} y={RY(i) + 13} start={r[2]} size={56} weight={900} color={GRN}>{r[0]}</Label>
                <EqSplit x={XA} y={RY(i) + 10} size={56} parts={[[T`${gc(r[0])} + ${vc(r[0])} - 1`, r[3]], [T`= ${r[1]}`, r[4]], ...(i === 4 ? [[<span key="c" style={{ color: OK, fontWeight: 900 }}>✓</span>, win] as Part] : [])]} />
                <EqSplit x={XM} y={RY(i) + 10} size={56} parts={[[T`${vc(CH[i])} - 1 = ${r[1]}`, w(5, 'area') + i * 8]]} />
              </>
            )}
          </div>
        );
      })}
      <Strike x={XE - 55} y={RY(3) + 44} w={110} start={w(1, 'out')} />
      <Label x={XI - 60} y={RY(3) + 16} center={false} start={w(1, 'odd')} color={RED} weight={900}>odd: can't be twice</Label>
      {[w(2, 'too'), w(3, 'seven') + 10, w(3, 'nine') + 8].map((s, i) => <Label key={i} x={XM} y={RY(i) + 16} center={false} start={s} end={L6} color={RED} weight={900}>too small</Label>)}
      <Label x={XM} y={142} center={false} start={w(5, 'pattern')} color={VIO} weight={900}>edge dots − 1</Label>
      <Chip x={680} y={742} center start={w(6, 'few')} color={VIO} size={52}>Few choices? Test them!</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; endAt: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, w, h, start, endAt, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ ...card, left: x, top: y, width: w, height: h, border: `6px solid ${RED}`, opacity: ease(f, start, 8) * (1 - 0.6 * ease(f, endAt, 10)) }}>
      <div style={{ position: 'absolute', left: 28, top: 12, fontSize: 60, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{letter} · {val} ✗</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4);
  const g = 175;
  return (
    <>
      <TCard x={60} y={140} w={880} h={300} start={0} endAt={L2} letter="A" val="6">
        <Label x={28} y={108} center={false} start={w(0, 'number')} color={GRN} size={56}>6 = dots inside</Label>
        <Label x={28} y={196} center={false} start={w(0, 'question')} color={VIO} size={56}>asked: dots on the edges</Label>
      </TCard>
      <TCard x={980} y={140} w={880} h={420} start={L2} endAt={L4} letter="B" val="8">
        <Chip x={330} y={12} start={w(1, 'all')} color={RED} soft size={48}>all, not half</Chip>
        <Blk x={28} y={114} w={g} c={GRN} start={w(1, 'added')}>inside</Blk>
        <Blk x={28 + g} y={114} w={g} c={VIO} start={w(1, 'edge')}>half</Blk>
        <Blk x={28 + 2 * g} y={114} w={g} c={VIO} start={w(1, 'edge') + 5}>half</Blk>
        <EqSplit x={28 + 3 * g + 10} y={122} size={60} parts={[[T`- 1`, w(2, 'minus')], [T`= 11`, w(2, 'minus') + 8]]} />
        <Label x={28} y={232} center={false} start={w(2, 'one')} size={52}>3 groups = 12,</Label>
        <Label x={400} y={232} center={false} start={w(2, 'four')} size={52}>1 group = 4</Label>
        <Label x={28} y={314} center={false} start={w(2, 'inside')} color={GRN} size={56}>4 inside,</Label>
        <Label x={300} y={314} center={false} start={w(2, 'eight')} color={VIO} size={56}>8 on the edges</Label>
      </TCard>
      <TCard x={60} y={480} w={880} h={330} start={L4} endAt={L5} letter="C" val="10">
        <EqSplit x={28} y={104} size={64} parts={[[T`11 - 1`, w(3, 'took')], [T`= 10`, w(3, 'eleven')]]} />
        <Chip x={28} y={208} start={w(3, 'adding')} color={OK} soft size={52}>add it back: 11 + 1</Chip>
      </TCard>
      <TCard x={980} y={590} w={880} h={220} start={L5} endAt={INF} letter="D" val="11">
        <Label x={28} y={106} center={false} start={w(4, 'copies')} size={56}>area = 11</Label>
        <Label x={320} y={106} center={false} start={w(4, 'different')} size={56} color={RED} weight={900}>≠</Label>
        <Label x={400} y={106} center={false} start={w(4, 'edge')} size={56} color={VIO}>edge dots</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VarBody: React.FC<{ a?: number; b?: number; g?: number }> = ({ a = 0, b = 0, g = 0 }) => (
  <>
    <Mystery x={60} y={420} u={82} cols={7} rows={5} />
    <Clue x={720} y={440} n={1} fill={a}>area = 14</Clue>
    <Clue x={720} y={560} n={2} fill={b}>{EDGE4}</Clue>
    <Chip x={720} y={690} start={g} color={VIO} size={56}>Edge dots = ?</Chip>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <VCard m={[w(0, 'area'), w(1, 'four times'), w(1, 'how')]} />
      <VarBody a={w(0, 'area')} b={w(1, 'four times')} g={w(1, 'how')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <VarBody />
    <Countdown scene={scene} seconds={5} x={1625} y={570} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const X = 370, G = 170, R = 1200;
  const Y1 = 140, Y2 = 270, Y3 = 430;
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const half = w(0, 'half');
  const lab = (y: number, start: number, color: string, t: string) => <Label x={X - 24} y={y + 18} center={false} start={start} color={color}><span style={{ position: 'absolute', right: 0 }}>{t}</span></Label>;
  const paint: Paint[] = [...paintAll(VC.edge, VIO, w(5, 'twenty')), ...paintAll(VC.inside, GRN, w(5, 'five'))];
  return (
    <>
      {lab(Y1, w(0, 'inside'), GRN, 'inside dots')}
      <Blk x={X} y={Y1} w={G} c={GRN} start={w(0, 'inside')} />
      {lab(Y2, w(0, 'edge'), VIO, 'edge dots')}
      {range(4).map((i) => <Blk key={i} x={X + i * G} y={Y2} w={G} c={VIO} start={w(0, 'four') + i * 4} o={i > 1 ? 1 - 0.75 * ease(f, half, 12) : 1} />)}
      <Brace x1={X + 6} x2={X + 2 * G - 12} y={Y2 + BH + 8} start={half} color={VIO} />
      {lab(Y3, w(1, 'one'), C.ink, 'area =')}
      <Blk x={X} y={Y3} w={G} c={GRN} start={w(1, 'one')} />
      {range(2).map((i) => <Blk key={i} x={X + (i + 1) * G} y={Y3} w={G} c={VIO} start={w(1, 'two') + i * 4} />)}
      <EqSplit x={X + 3 * G + 10} y={Y3 + 12} size={60} parts={[[T`- 1`, w(1, 'minus')], [T`= 14`, w(1, 'fourteen')]]} />
      <EqSplit x={R} y={130} size={60} parts={[[T`3 \text{ groups}`, w(2, 'three groups')], [T`= 15`, w(2, 'fifteen')]]} />
      <EqSplit x={R} y={215} size={60} parts={[[T`1 \text{ group}`, w(2, 'one group')], [T`= 5`, w(2, 'five')]]} />
      <Chip x={R} y={302} start={w(2, 'five', 1)} color={GRN} size={52}>5 dots inside</Chip>
      <EqSplit x={R} y={412} size={80} parts={[[T`4 \times 5 =`, w(3, 'four')]]} />
      {f >= L5 + 2 && <div style={{ position: 'absolute', left: R + 335, top: 390, fontSize: 130, lineHeight: 1.1, fontWeight: 900, color: OK, transform: `scale(${pop(f, L5 + 2)})` }}>20</div>}
      <Chime start={lineEnd(scene, 4)} />
      {f >= L6 && <Fig ox={X} oy={825} u={62} cols={7} rows={5} pts={VARSHAPE} prog={ease(f, L6, 20)} paint={paint} lineW={6} />}
      <Label x={X + 420} y={620} center={false} start={w(5, 'five')} color={GRN} size={50}>5 inside</Label>
      <Label x={X + 420} y={700} center={false} start={w(5, 'twenty')} color={VIO} size={50}>20 on edges</Label>
      <EqSplit x={R} y={522} size={60} parts={[[gc(5), w(5, 'five')], [T`+ \dfrac{1}{2} \times`, w(5, 'half')], [vc(20), w(5, 'twenty')], [T`- 1`, w(5, 'minus')]]} />
      <EqSplit x={R} y={690} size={60} parts={[[gc(5), w(5, 'five', 1)], [T`+`, w(5, 'plus', 1)], [vc(10), w(5, 'ten')], [T`- 1`, w(5, 'minus', 1)], [T`= 14`, w(5, 'fourteen')], [<span key="c" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(5, 'fits')]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const X = 660, G = 300;
  const two = w(1, 'two counts'), grp = w(1, 'smaller');
  return (
    <>
      <EqSplit x={960} y={180} center size={76} parts={PICK.map((t, i): Part => [t, w(0, 'big') + i * 5])} />
      <Label x={X - 30} y={423} center={false} start={two} color={GRN} size={56}><span style={{ position: 'absolute', right: 0 }}>inside dots</span></Label>
      <Label x={X - 30} y={563} center={false} start={two} color={VIO} size={56}><span style={{ position: 'absolute', right: 0 }}>edge dots</span></Label>
      <Blk x={X} y={405} w={G} c={GRN} start={two}><Fade s={grp}>1 group</Fade></Blk>
      {range(2).map((i) => <Blk key={i} x={X + i * G} y={545} w={G} c={VIO} start={two + 4 + i * 4}><Fade s={w(1, 'group')}>1 group</Fade></Blk>)}
      <Chip x={960} y={710} center start={grp} color={GRN} size={56}>Smaller count = 1 group</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy dot counting!" />
    </>
  );
};
const Fade: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => <span style={{ opacity: ease(useCurrentFrame(), s, 8) }}>{children}</span>;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-groups': Groups,
  'sol1-shape': Shape,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the fogged shape and its two clues. No outline, no dot count.
const tag: React.CSSProperties = { position: 'absolute', whiteSpace: 'nowrap', background: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 58, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crack', 'the', <span key="b" style={{ color: RED }}>Shape</span>]}>
    <div style={{ position: 'relative', width: 640, height: 620 }}>
      <Mystery x={5} y={30} u={90} cols={7} rows={6} />
      <div style={{ ...tag, left: 20, top: 0, border: `6px solid ${C.ink}`, transform: 'rotate(-3deg)' }}>area 11</div>
      <div style={{ ...tag, left: 60, top: 480, border: `6px solid ${VIO}` }}>{EDGE2}</div>
    </div>
  </ThumbFrame>
);
