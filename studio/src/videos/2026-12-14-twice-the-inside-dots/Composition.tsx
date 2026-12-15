import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Poly, Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-twice-the-inside-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // inside dots / inside part
const OK = C.green;
const VIO = C.violet; // edge dots / edge part
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa1b2';
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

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
const NORA: Pt[] = [[0, 0], [6, 0], [2, 3]];
const LEO: Pt[] = [[0, 0], [6, 0], [2, 5]];
const SQ2: Pt[] = [[0, 0], [2, 0], [2, 2], [0, 2]];
const LSHAPE: Pt[] = [[0, 0], [5, 0], [5, 2], [3, 2], [3, 4], [0, 4]];
const NC = cls(NORA), LC = cls(LEO), QC = cls(SQ2), LS = cls(LSHAPE);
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

// ---------- question card, choices, Leo's card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m2b?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m2b = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Nora and Leo each draw a shape with {mk(m1, 'its corners on dots of dot paper')}. Nora's shape has {mk(m2, '8 dots on its edges')} and {mk(m2b, 'area 9')}.{' '}
      {mk(m3, "Leo's shape also has 8 dots on its edges, but twice as many dots inside as Nora's.")} What is the area of Leo's shape?
    </div>
  );
};
const CH = ['15', '16', '18', '19', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Nora's example triangle (violet edge dots, grey inside dots) with its label, lerping from the big intro layout (k = 0) to the question layout (k = 1). */
const NoraFig: React.FC<{ k: number; areaAt?: number; pulseAt?: number; glow?: number }> = ({ k, areaAt = INF, pulseAt = INF, glow = INF }) => {
  const f = useCurrentFrame();
  const ox = mix(100, 70, k), oy = mix(700, 460, k), u = mix(70, 56, k);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 22)));
  const paint: Paint[] = [...paintAll(NC.edge, VIO, 4), ...paintAll(NC.inside, GRN, glow)].map((q) => ({ ...q }));
  void pulse;
  return (
    <>
      <Fig ox={ox} oy={oy} u={u} cols={7} rows={4} pts={NORA} prog={ease(f, 0, 24)} paint={paint} />
      {pulse > 0.02 && (
        <Stage>
          {NC.edge.map((p, i) => {
            const [cx, cy] = mkP(ox, oy, u)(p);
            return <circle key={i} cx={cx} cy={cy} r={u * 0.2 + 22 * pulse} fill="none" stroke={VIO} strokeWidth={5} opacity={1 - 0.5 * pulse} />;
          })}
        </Stage>
      )}
      <Label x={ox + 3 * u} y={oy - 3 * u - 96} start={0} size={56}>Nora</Label>
      <Label x={ox + 3 * u} y={oy + 28} start={areaAt} size={52} color={VIO}>area = 9</Label>
    </>
  );
};

const LeoCard: React.FC<{ k: number; a?: number; b?: number }> = ({ k, a = INF, b = INF }) => {
  const f = useCurrentFrame();
  const x = mix(1160, 60, k), y = mix(460, 560, k), w = mix(520, 700, k), h = mix(240, 250, k);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#eceef4', border: `5px dashed ${GREY}`, borderRadius: 28 }}>
      <div style={{ position: 'absolute', left: 24, top: 8, fontSize: 56, fontWeight: 900, color: C.ink }}>Leo</div>
      <div style={{ position: 'absolute', left: mix(w / 2 - 50, 50, k), top: mix(50, 70, k), fontSize: mix(170, 130, k), fontWeight: 900, color: GREY, lineHeight: 1.1 }}>?</div>
      <div style={{ position: 'absolute', left: 190, top: 92, fontSize: 52, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, a, 8) }}>8 edge dots</div>
      <div style={{ position: 'absolute', left: 190, top: 160, fontSize: 52, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: ease(f, b, 8) }}>inside: 2 × Nora's</div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <NoraFig k={0} />
      <LeoCard k={0} />
      <Chip x={840} y={520} center start={wf(scene, 0, 'inside')} color={GRN} size={52}>inside dots × 2</Chip>
      <Chip x={840} y={630} center start={wf(scene, 0, 'twice', 0, 0, 1)} color={VIO} soft size={52}>area × 2 ?</Chip>
      <Chip x={840} y={770} center start={wf(scene, 0, 'guess')} color={VIO} size={56}>Guess first!</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'fifteen'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'nineteen'), wf(scene, 3, 'twenty-one')];
  return (
    <>
      <NoraFig k={k} areaAt={wf(scene, 1, 'area')} pulseAt={wf(scene, 1, 'eight')} />
      <LeoCard k={k} a={wf(scene, 2, 'eight')} b={wf(scene, 2, 'twice')} />
      <QCard x={800} y={130} w={1080} sz={48} m1={wf(scene, 0, 'corners')} m2={wf(scene, 1, 'eight')} m2b={wf(scene, 1, 'area')} m3={at(scene, 2)} />
      <ChoiceRow x={800} y={690} pulses={pulses} start={8} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [number, string, React.ReactNode, boolean][] = [
    [wf(scene, 0, 'eight'), 'Edge dots', <span key="a"><span style={{ color: VIO }}>8</span> and <span style={{ color: VIO }}>8</span></span>, false],
    [wf(scene, 0, 'area'), "Nora's area", <span key="b">9</span>, false],
    [wf(scene, 0, 'want'), "Leo's area", <span key="c">?</span>, true],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 440, top: 170, width: 1040, height: 560, boxSizing: 'border-box', background: C.card, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 10) }}>
        <div style={{ position: 'absolute', left: 50, top: 28, fontSize: 64, fontWeight: 900 }}>What we know</div>
      </div>
      {rows.map(([s, name, val, green], i) => (
        <div key={i} style={{ position: 'absolute', left: 490, top: 300 + i * 130, width: 940, height: 100, boxSizing: 'border-box', borderRadius: 24, padding: '0 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap',
          border: green ? `6px solid ${GRN}` : `4px solid ${C.line}`, background: green ? 'rgba(12,194,129,0.08)' : '#fff', ...fadeUp(f, s, 10) }}>
          <span>{name}:</span>
          <span style={{ fontWeight: 900, color: green ? GRN : C.ink }}>{val}</span>
        </div>
      ))}
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={48} />
    <ChoiceRow x={60} y={530} />
    <Fig ox={80} oy={805} u={42} cols={7} rows={4} pts={NORA} paint={paintAll(NC.edge, VIO, 0)} />
    <Label x={420} y={705} center={false} start={0} size={48}>Nora: area 9</Label>
    <div style={{ position: 'absolute', left: 830, top: 680, width: 400, height: 120, boxSizing: 'border-box', background: '#eceef4', border: `5px dashed ${GREY}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>Leo: ?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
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
    ...SQ_EDGE_ORDER.map((p, i): Paint => ({ p, c: VIO, s: sq(scene, 3, 'eight', 'and').concat([])[0] - 2 + i * 3 })),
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
          <g opacity={ease(f, wf(scene, 1, 'corners'), 10)}>
            <circle cx={640} cy={640} r={0} />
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
      <EqSplit x={760} y={290} parts={[[T`1 +`, r5[0]], [T`\dfrac{1}{2} \times 8`, r5[2]], [T`- 1`, r5[5]], [T`= 4`, r5[6]]]} />
      <EqSplit x={760} y={450} parts={[[T`2 \times 2`, r5b[0]], [T`= 4`, r5b[3]]]} />
      <Chip x={760} y={600} start={wf(scene, 4, 'checks')} color={OK} size={64}>✓ It checks out!</Chip>
    </>
  );
};

// ---------- solution 1: Nora's numbers ----------
const SolNora: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 900;
  const end6 = lineEnd(scene, 5);
  const glow = w(2, 'six', 0, 0, 1);
  const paint: Paint[] = [...paintAll(NC.edge, VIO, 0), ...NC.inside.map((p, i): Paint => ({ p, c: GRN, s: glow + 3 * i }))];
  const l4 = sq(scene, 3, 'twelve inside eight four');
  return (
    <>
      <EqSplit x={60} y={125} size={56} parts={PICK.map((t, i): Part => [t, 0 + i * 3])} />
      <Fig ox={100} oy={575} u={70} cols={7} rows={4} pts={NORA} paint={paint} />
      <Label x={100 + 3 * 70} y={262} start={0} size={52}>Nora</Label>
      {/* Leo's card: still a "?" */}
      <Win from={L4 - 20} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 650, width: 600, height: 180, boxSizing: 'border-box', background: '#eceef4', border: `5px dashed ${GREY}`, borderRadius: 28 }}>
          <div style={{ position: 'absolute', left: 30, top: 24, fontSize: 56, fontWeight: 900 }}>Leo</div>
          <div style={{ position: 'absolute', left: 250, top: -2, fontSize: 150, fontWeight: 900, color: GREY, lineHeight: 1.2 }}>?</div>
        </div>
      </Win>
      {/* L1 */}
      <EqSplit x={RX} y={250} end={L3} parts={[[T`\text{area} =`, w(0, 'her')], [T`9`, w(0, 'nine')]]} />
      <EqSplit x={RX} y={335} end={L3} parts={[[T`\dfrac{1}{2} \times 8 =`, w(0, 'half')], [vc(4), w(0, 'four')]]} />
      {/* L2 */}
      <EqSplit x={RX} y={470} end={L3} parts={[[T`9 =`, w(1, 'nine')], [gc(T`\text{inside}`), w(1, 'inside')], [T`+ 4`, w(1, 'plus')], [T`- 1`, w(1, 'minus')]]} />
      <EqSplit x={RX} y={560} end={L3} parts={[[T`9 =`, w(1, "that's")], [gc(T`\text{inside}`), w(1, 'inside', 0, 0, 1)], [T`+ 3`, w(1, 'three')]]} />
      {/* L3 */}
      <EqSplit x={RX} y={250} end={L4} parts={[[gc(T`\text{inside}`), L3 + 2], [T`= 9 - 3`, w(2, 'nine')], [T`= 6`, w(2, 'six')]]} />
      <Chip x={RX} y={345} end={L4} start={w(2, 'nora')} color={GRN} size={52}>Nora: 6 inside</Chip>
      {/* L4 */}
      <EqSplit x={RX} y={250} parts={[[W2('Leo:'), w(3, 'leo')], [T`6 \times 2`, w(3, 'twice')], [gc(T`= 12`), l4[0] - 4], [W2('inside'), l4[1] + 2]]} />
      <EqSplit x={RX} y={340} parts={[[T`\dfrac{1}{2} \times 8`, w(3, 'eight')], [vc(T`= 4`), w(3, 'four')]]} />
      {/* L5-L6 */}
      <EqSplit x={RX} y={520} parts={[[T`\text{Leo's area} = 12 + 4 - 1`, w(4, 'leo\'s')], [T`= 15`, L6 + 16]]} lastColor={OK} />
      <ChoiceRow x={RX} y={750} greenAt={L6 + 16} start={0} />
      <Chime start={end6} />
      <div style={{ display: 'none' }}>{f + L2}</div>
    </>
  );
};
const W2 = (t: string) => <span>{t}</span>;

// ---------- solution 1: real shapes ----------
const OX = 250, OY = 750, U = 90;
const GP = mkP(OX, OY, U);
const Shapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // L1
  const draw = ease(f, w(0, 'triangle'), 50);
  // L2: base dots 7, then the top corner
  const base = range(7).map((i) => w(1, 'seven') + i * 6);
  const apexLit = w(1, 'top');
  const edgeTicks = [...base, w(1, 'eight')];
  // L3: inside dots one by one
  const inTicks = NC.inside.map((_, i) => w(2, 'six') - 4 + i * 7);
  // L5: apex steps
  const s1 = w(4, 'up', 0, 6), s2 = w(4, 'rows', 0, 2);
  const apexY = f >= s2 ? 5 : f >= s1 ? 4 : 3;
  const apex: Pt = [2, apexY];
  const moved = f >= s1;
  const cur: Pt[] = [[0, 0], [6, 0], apex];
  const flash = Math.max(0, Math.sin(((f - w(4, 'slanted')) / 14) * Math.PI)) * (f >= w(4, 'slanted') && f < w(4, 'dot') + 8 ? 1 : 0);
  // L6: Leo
  const eTicks6 = range(8).map((i) => L6 + 4 + i * 3);
  const rowStart = (r: number) => w(5, 'now') + r * 9;
  const rows6 = [1, 2, 3, 4].map((y) => LC.inside.filter((p) => p[1] === y));
  const iTicks6 = rows6.flatMap((row, r) => row.map(() => rowStart(r)));
  const paint: Paint[] = [
    ...NC.edge.slice(0, 7).map((p, i): Paint => ({ p, c: VIO, s: base[i], e: s1 })),
    { p: [2, 3], c: VIO, s: apexLit, e: s1 },
    ...NC.inside.map((p, i): Paint => ({ p, c: GRN, s: inTicks[i], e: s1 })),
    ...LC.edge.map((p, i): Paint => ({ p, c: VIO, s: eTicks6[Math.min(7, i)] })),
    ...rows6.flatMap((row, r) => row.map((p): Paint => ({ p, c: GRN, s: rowStart(r) }))),
  ];
  const hX = (x: number, y0: number, y1: number) => [GP([x, y0]), GP([x, y1])];
  const [h3a, h3b] = hX(2, 3, 0);
  const [h5a, h5b] = hX(2, 5, 0);
  const rowAt = (i: number, ph: string[]) => ph.map((p) => w(i, p));
  const r4 = rowAt(3, ['half', 'six', 'three', 'nine']);
  const r7 = rowAt(6, ['half', 'six', 'five', 'fifteen']);
  return (
    <>
      <Stage>
        {/* ghost of Nora's triangle once the corner moves */}
        <Poly pts={NORA.map(GP)} color={GREY} dashed opacity={moved ? 0.6 : 0} width={5} />
      </Stage>
      <Fig ox={OX} oy={OY} u={U} cols={8} rows={7} pts={cur} prog={f < s1 ? draw : 1} paint={paint} fill={f >= L6 ? GRN : VIO} dotR={6} lineW={5} />
      {/* base length */}
      <Label x={OX + 3 * U} y={OY + 28} start={w(0, 'six')} end={L5} size={56}>6</Label>
      {/* the two slanted sides, flashed */}
      <Stage>
        {flash > 0 && (
          <g stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={flash}>
            <line x1={GP([0, 0])[0]} y1={GP([0, 0])[1]} x2={GP(apex)[0]} y2={GP(apex)[1]} />
            <line x1={GP([6, 0])[0]} y1={GP([6, 0])[1]} x2={GP(apex)[0]} y2={GP(apex)[1]} />
          </g>
        )}
        {/* zoom inset: the slanted side misses the dot */}
        {f >= w(4, 'slanted') && f < L6 && (() => {
          const o = ease(f, w(4, 'slanted'), 10) * (1 - ease(f, L6 - 10, 8));
          const [gx, gy] = GP([5, 1]);
          const [ax, ay] = GP([6, 0]);
          const [bx, by] = GP([2, 5]);
          const T3 = (x: number, y: number): [number, number] => [1500 + 3 * (x - gx), 560 + 3 * (y - gy)];
          const [a3x, a3y] = T3(ax, ay), [b3x, b3y] = T3(bx, by);
          return (
            <g opacity={o}>
              <defs><clipPath id="zoomClip"><circle cx={1500} cy={560} r={150} /></clipPath></defs>
              <circle cx={1500} cy={560} r={150} fill="#fff" />
              <g clipPath="url(#zoomClip)">
                <line x1={a3x} y1={a3y} x2={b3x} y2={b3y} stroke={C.ink} strokeWidth={15} />
                <circle cx={1500} cy={560} r={18} fill={GREY} />
              </g>
              <circle cx={1500} cy={560} r={150} fill="none" stroke={AMB} strokeWidth={8} />
              <line x1={1351} y1={579} x2={gx + 14} y2={gy - 2} stroke={AMB} strokeWidth={5} />
            </g>
          );
        })()}
        {/* "+2 rows" arrow */}
        {f >= w(4, 'two') && (
          <g opacity={ease(f, w(4, 'two'), 8) * (1 - ease(f, L6 - 10, 8))} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none">
            <line x1={GP([7.5, 3])[0]} y1={GP([7.5, 3])[1]} x2={GP([7.5, 5])[0]} y2={GP([7.5, 5])[1] + 18} />
            <path d={`M ${GP([7.5, 5])[0] - 14} ${GP([7.5, 5])[1] + 36} L ${GP([7.5, 5])[0]} ${GP([7.5, 5])[1] + 12} L ${GP([7.5, 5])[0] + 14} ${GP([7.5, 5])[1] + 36}`} />
          </g>
        )}
        {/* dashed heights */}
        {f >= w(3, 'three') - 18 && f < L5 && <line x1={h3a[0]} y1={h3a[1]} x2={h3b[0]} y2={h3b[1]} stroke={C.ink} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, w(3, 'height'), 10)} />}
        {f >= w(6, 'half') - 4 && <line x1={h5a[0]} y1={h5a[1]} x2={h5b[0]} y2={h5b[1]} stroke={C.ink} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, L7, 10)} />}
      </Stage>
      <Label x={GP([7.5, 4])[0] + 28} y={GP([4.6, 4])[1] - 30} center={false} start={w(4, 'two')} end={L6 - 6} size={52} color={VIO}>+2 rows</Label>
      <Label x={GP([2, 1.5])[0] + 18} y={GP([2, 1.5])[1] - 30} center={false} start={w(3, 'three')} end={L5} size={52}>3</Label>
      <Label x={GP([2, 1.5])[0] + 18} y={GP([2, 1.5])[1] - 30} center={false} start={w(6, 'five')} size={52}>5</Label>
      <Label x={1500} y={730} start={w(4, 'slanted')} end={L6 - 6} size={52} color={AMB} weight={900}>just misses!</Label>
      {/* tallies */}
      <Tally x={1130} y={250} label="edge dots" color={VIO} ticks={edgeTicks} end={L5} />
      <Tally x={1130} y={340} label="inside dots" color={GRN} ticks={inTicks.map((t, i) => (i === 5 ? w(2, 'six') : t))} end={L5} />
      <Tally x={1130} y={250} label="edge dots" color={VIO} ticks={eTicks6} />
      <Tally x={1130} y={340} label="inside dots" color={GRN} ticks={iTicks6} />
      {/* L4 and L7 rows */}
      <EqSplit x={1130} y={470} end={L5} parts={[[T`\dfrac{1}{2}`, r4[0]], [T`\times 6`, r4[1]], [T`\times 3`, r4[2]], [T`= 9`, r4[3]]]} />
      <Chip x={1130} y={650} end={L5} start={w(3, 'fits')} color={OK} size={56}>✓ It fits!</Chip>
      <EqSplit x={1130} y={470} parts={[[T`\dfrac{1}{2}`, r7[0]], [T`\times 6`, r7[1]], [T`\times 5`, r7[2]], [T`= 15`, r7[3]]]} lastColor={OK} />
      <Chip x={1130} y={650} start={w(6, 'agrees')} color={OK} size={56}>✓ Leo's kind of shape</Chip>
    </>
  );
};

// ---------- solution 2: compare the bars ----------
const BX = 260, GW = 360, VW = 330, BH = 110;
const Blk: React.FC<{ x: number; y: number; w: number; c: string; start: number; end?: number; glow?: number; dashed?: boolean; children?: React.ReactNode }> = ({ x, y, w, c, start, end = INF, glow = INF, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= glow ? 14 + 10 * Math.sin((f - glow) / 6) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: BH, boxSizing: 'border-box', background: c, borderRadius: 20, border: dashed ? '5px dashed rgba(255,255,255,0.8)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, color: '#fff', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
      transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 8), boxShadow: g ? `0 0 ${g}px ${c}` : '0 4px 14px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};
const Lock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={64} height={80} viewBox="0 0 64 80" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <path d="M16 36 V24 a16 16 0 0 1 32 0 V36" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <rect x={6} y={34} width={52} height={40} rx={10} fill={VIO} />
      <circle cx={32} cy={52} r={6} fill="#fff" />
    </svg>
  );
};
const BarsFig: React.FC<{ ny: number; ly: number; start: number; twoAt?: number; txt?: [number, number]; glow?: number; lockAt?: number; ink?: number; leoQ?: boolean }> = ({
  ny, ly, start, twoAt = INF, txt, glow = INF, lockAt = INF, leoQ = false,
}) => {
  const f = useCurrentFrame();
  const shift = twoAt >= INF ? 0 : GW * ease(f, twoAt, 22);
  const vt = (s: number, t: string) => <span style={{ opacity: ease(f, s, 8) }}>{t}</span>;
  return (
    <>
      <Label x={60} y={ny + 28} center={false} start={start} size={52}>Nora</Label>
      <Label x={60} y={ly + 28} center={false} start={start} size={52}>Leo</Label>
      <Blk x={BX} y={ny} w={GW} c={GRN} start={start} glow={glow}>inside</Blk>
      <Blk x={BX + GW} y={ny} w={VW} c={VIO} start={start + 4}>{txt ? <>{vt(txt[0], '+ 4')}{vt(txt[1], '− 1')}</> : null}</Blk>
      <Blk x={BX} y={ly} w={GW} c={GRN} start={start + 2} glow={glow}>{leoQ && twoAt >= INF ? 'inside ?' : 'inside'}</Blk>
      <Blk x={BX + GW} y={ly} w={GW} c={GRN} start={twoAt} glow={glow} dashed>inside</Blk>
      <Blk x={BX + GW + shift} y={ly} w={VW} c={VIO} start={start + 6}>{txt ? <>{vt(txt[0], '+ 4')}{vt(txt[1], '− 1')}</> : null}</Blk>
      <Lock x={BX + GW + VW + 20} y={ny + 16} start={lockAt} />
      <Lock x={BX + GW + VW + shift + 20} y={ly + 16} start={lockAt} />
    </>
  );
};
const NY = 220, LY = 420;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const txt: [number, number] = [w(1, 'plus'), w(1, 'minus')];
  const hl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - w(1, 'plus')) / 40)));
  const twoAt = w(3, 'doubles');
  const drops = [w(2, 'each'), w(2, 'each', 0, 30), w(2, 'each', 0, 60)];
  return (
    <>
      <BarsFig ny={NY} ly={LY} start={w(0, 'both')} txt={txt} twoAt={twoAt} leoQ />
      {/* L1 */}
      <Label x={BX + GW + VW / 2} y={NY - 70} start={w(0, 'eight')} end={L3} size={48} color={VIO}>8 edge dots</Label>
      <Label x={BX + GW + VW / 2} y={LY - 70} start={w(0, 'eight', 0, 6)} end={L3} size={48} color={VIO}>8 edge dots</Label>
      {/* L2: the same-edge-part bracket */}
      <Stage>
        {hl > 0.02 && f < L3 && (
          <g fill="none" stroke={AMB} strokeWidth={8} opacity={hl}>
            <rect x={BX + GW - 6} y={NY - 6} width={VW + 12} height={BH + 12} rx={24} />
            <rect x={BX + GW - 6} y={LY - 6} width={VW + 12} height={BH + 12} rx={24} />
          </g>
        )}
        {f >= w(1, 'same') && f < L4 && (
          <path d={`M ${BX + GW + VW + 26} ${NY + BH / 2} q 26 0 26 26 V ${LY + BH / 2 - 26} q 0 26 -26 26`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" opacity={ease(f, w(1, 'same'), 10) * (1 - ease(f, L4 - 8, 8))} />
        )}
      </Stage>
      <Label x={BX + GW + VW + 72} y={(NY + LY) / 2 + 20} center={false} start={w(1, 'same')} end={L3} size={52} color={AMB} weight={900}>same</Label>
      {/* L3: each dot adds one unit */}
      <Win from={L3} to={L4}>
        {drops.map((d, i) => {
          const t = ease(f, d, 14);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: 300 + i * 150, top: 640, width: 100, height: 100, boxSizing: 'border-box', border: `5px solid ${GRN}`, borderRadius: 14, background: f >= d + 12 ? 'rgba(12,194,129,0.35)' : '#fff' }} />
              <div style={{ position: 'absolute', left: 300 + i * 150 + 30, top: 560 + t * 100, width: 40, height: 40, borderRadius: '50%', background: GRN, opacity: f < d + 14 ? ease(f, d, 4) : 0 }} />
              <div style={{ position: 'absolute', left: 300 + i * 150 + 4, top: 574, fontSize: 48, fontWeight: 900, color: GRN, opacity: ease(f, d + 12, 8) }}>+1</div>
            </div>
          );
        })}
        <Label x={820} y={650} center={false} start={w(2, 'each', 0, 4)} size={52} color={GRN} weight={900}>+1 dot → +1 unit</Label>
      </Win>
      {/* L4 */}
      <EqSplit x={1000} y={236} end={INF} parts={[[T`9 - 3`, w(3, 'nine')], [gc(T`= 6`), w(3, 'six')]]} />
      <Stage>
        {f >= w(3, 'six', 0, 0, 1) && (
          <g opacity={ease(f, w(3, 'six', 0, 0, 1), 10)} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round">
            <path d={`M ${BX + GW + 6} ${LY + BH + 18} v 16 H ${BX + 2 * GW - 6} v -16`} />
          </g>
        )}
      </Stage>
      <Label x={BX + 1.5 * GW} y={LY + BH + 40} start={w(3, 'six', 0, 0, 1)} size={52} color={GRN} weight={900}>+6 extra</Label>
      {/* L5 */}
      <EqSplit x={960} y={640} center size={72} parts={[[T`9 + 6`, w(4, 'nine')], [T`= 15`, w(4, 'fifteen')]]} lastColor={OK} />
      <Chip x={1330} y={645} start={w(4, 'fifteen', 0, 4)} color={OK} size={56}>✓</Chip>
      {/* L6 */}
      <Chip x={960} y={752} center start={w(5, 'use')} color={VIO} soft size={48}>Same edge dots? Compare only the inside dots.</Chip>
      <div style={{ display: 'none' }}>{L2 + L5 + L6}</div>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; endAt: number; letter: string; val: string; strikeAt?: number; children: React.ReactNode }> = ({
  x, y, w, h, start, endAt, letter, val, strikeAt = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8) * (1 - 0.6 * ease(f, endAt, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 24, top: 14, fontSize: 60, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{letter} · {val}</div>
      <Strike x={20} y={52} w={260} start={strikeAt} color={C.ink} />
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => (
  <Chip x={x} y={y} start={start} color={RED} soft size={48}>{children}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const rowE1 = sq(scene, 5, 'eighteen plus four minus one is twenty-one');
  const bars = (ox: number, oy: number, g: number, two: boolean) => (
    <div style={{ position: 'absolute', left: ox, top: oy, height: 44 }}>
      <div style={{ position: 'absolute', left: 0, width: 110, height: 44, background: GRN, borderRadius: 10 }} />
      {two && <div style={{ position: 'absolute', left: 120, width: 110, height: 44, background: GRN, borderRadius: 10, opacity: g, border: '4px dashed rgba(255,255,255,0.8)', boxSizing: 'border-box' }} />}
      <div style={{ position: 'absolute', left: two ? 240 : 120, width: 100, height: 44, background: VIO, borderRadius: 10 }} />
    </div>
  );
  return (
    <>
      <TCard x={60} y={150} w={880} h={340} start={0} endAt={L3} letter="C" val="18" strikeAt={w(1, 'doesn\'t')}>
        <EqSplit x={24} y={96} parts={[[T`9 \times 2`, w(0, 'doubling')], [T`= 18`, w(0, 'area')]]} />
        <Win from={L2 + 4} to={INF}>
          {bars(24, 200, 1, false)}
          {bars(24, 262, ease(f, w(1, 'only'), 10), true)}
        </Win>
        <Label x={410} y={196} center={false} start={w(1, 'edge')} size={48} color={VIO}>edge part: same</Label>
        <Label x={410} y={258} center={false} start={w(1, 'only')} size={48} color={GRN}>inside dots grow</Label>
      </TCard>
      <TCard x={980} y={150} w={880} h={285} start={L3} endAt={L4} letter="B" val="16">
        <Tag x={24} y={96} start={w(2, 'one', 0, 0, 0)}>− 1 missing</Tag>
        <EqSplit x={24} y={178} parts={[[T`12 + 4`, w(2, 'twelve')], [T`= 16`, w(2, 'four')]]} />
      </TCard>
      <TCard x={60} y={520} w={880} h={290} start={L4} endAt={L5} letter="D" val="19">
        <Tag x={24} y={96} start={w(3, 'all')}>all 8, not half</Tag>
        <EqSplit x={24} y={180} parts={[[T`12 + 8`, w(3, 'twelve')], [T`- 1`, w(3, 'minus')], [T`= 19`, w(3, 'one', 0, 6)]]} />
      </TCard>
      <TCard x={980} y={450} w={880} h={380} start={L5} endAt={INF} letter="E" val="21" strikeAt={rowE1[5]}>
        <Tag x={24} y={96} start={w(4, 'nine')}>Nora: 9 inside?</Tag>
        <EqSplit x={24} y={190} parts={[[T`9 \times 2`, at(scene, 5) + 2], [T`= 18`, w(5, 'eighteen')], [W2('inside'), w(5, 'inside')]]} />
        <EqSplit x={24} y={274} parts={[[T`18 + 4`, rowE1[0]], [T`- 1`, rowE1[3]], [T`= 21`, rowE1[5]]]} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const QMini: React.FC<{ x: number; name: string; edgeAt: number; l2At: number; l2: React.ReactNode; start: number }> = ({ x, name, edgeAt, l2At, l2, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 270, width: 640, height: 340, boxSizing: 'border-box', background: '#eceef4', border: `5px dashed ${GREY}`, borderRadius: 28, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 28, top: 14, fontSize: 56, fontWeight: 900 }}>{name}</div>
      <div style={{ position: 'absolute', left: 36, top: 100, fontSize: 150, fontWeight: 900, color: GREY, lineHeight: 1.1 }}>?</div>
      <div style={{ position: 'absolute', left: 170, top: 120, fontSize: 52, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, edgeAt, 8) }}>10 edge dots</div>
      <div style={{ position: 'absolute', left: 170, top: 200, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, l2At, 8) }}>{l2}</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Label x={60} y={160} center={false} start={w(0, 'fern')} size={72} weight={900}>Fern's shapes</Label>
      <QMini x={60} name="First" start={w(0, 'two')} edgeAt={w(0, 'ten')} l2At={w(1, 'area')} l2={<span>area 12</span>} />
      <QMini x={740} name="Second" start={w(0, 'two', 0, 6)} edgeAt={w(0, 'ten', 0, 8)} l2At={w(1, 'three')} l2={<span style={{ color: GRN }}>inside × 3</span>} />
      <Chip x={1450} y={400} start={w(1, "what's")} color={VIO} size={64}>Area = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={60} y={160} center={false} start={0} size={72} weight={900}>Fern's shapes</Label>
    <QMini x={60} name="First" start={0} edgeAt={0} l2At={0} l2={<span>area 12</span>} />
    <QMini x={740} name="Second" start={0} edgeAt={0} l2At={0} l2={<span style={{ color: GRN }}>inside × 3</span>} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3);
  return (
    <>
      <EqSplit x={100} y={200} parts={[[T`\dfrac{1}{2} \times 10`, w(0, 'half')], [T`= 5`, w(0, 'five')]]} />
      <EqSplit x={100} y={360} parts={[[T`5 - 1`, w(0, 'five', 0, 0, 1)], [T`= 4`, w(0, 'four')]]} />
      <Chip x={100} y={490} start={w(0, 'edge', 0, 0, 1)} color={VIO} size={56}>edge part = 4</Chip>
      <EqSplit x={960} y={200} parts={[[T`12 - 4`, w(1, 'twelve')], [gc(T`= 8`), w(1, 'eight')], [W2('inside'), w(1, 'inside')]]} />
      <EqSplit x={960} y={335} parts={[[T`3 \times 8`, w(1, 'three')], [gc(T`= 24`), w(1, 'twenty-four')], [W2('inside'), w(1, 'twenty-four', 0, 14)]]} />
      <EqSplit x={960} y={470} parts={[[gc(T`24`), w(2, 'twenty-four')], [T`+ 5`, w(2, 'plus')], [T`- 1`, w(2, 'minus')], [T`= 28`, L4 + 2]]} lastColor={OK} />
      <Badge x={1500} y={700} value="28" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <BarsFig ny={230} ly={400} start={0} twoAt={0} txt={[0, 0]} glow={w(0, 'inside')} lockAt={w(0, 'edge', 0, 0, 1)} />
      <Label x={960} y={600} start={w(0, 'same')} size={64} weight={900} color={VIO}>Same edge dots → same edge part.</Label>
      <Label x={960} y={700} start={w(0, 'only')} size={64} weight={900} color={GRN}>Only the inside dots change the area.</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Happy dot counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-nora': SolNora,
  'sol1-shapes': Shapes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Nora's triangle, a green x2 arrow, Leo's grey "?" card. No answer, no choices.
export const Thumb: React.FC = () => {
  const u = 46, ox = 24, oy = 250;
  const P = mkP(ox, oy, u);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Twice as', <span key="b" style={{ color: RED }}>Big?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 420 }}>
        <svg width={660} height={420} viewBox="0 0 660 420" style={{ position: 'absolute', inset: 0 }}>
          <path d={`M ${NORA.map((p) => P(p).join(' ')).join(' L ')} Z`} fill={VIO} fillOpacity={0.12} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          {range(4).flatMap((y) => range(7).map((x) => {
            const [cx, cy] = P([x, y]);
            const e = NC.edge.some((p) => p[0] === x && p[1] === y);
            return <circle key={`${x}${y}`} cx={cx} cy={cy} r={e ? 11 : 5} fill={e ? VIO : GREY} />;
          }))}
        </svg>
        <div style={{ position: 'absolute', left: 370, top: 40, width: 270, height: 270, boxSizing: 'border-box', background: '#eceef4', border: `7px dashed ${GREY}`, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, fontWeight: 900, color: GREY }}>?</div>
        <div style={{ position: 'absolute', left: 215, top: 300, background: GRN, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 92, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>× 2</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
