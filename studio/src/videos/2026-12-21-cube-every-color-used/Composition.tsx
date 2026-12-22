import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-cube-every-color-used';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: trap cards and X marks only
const INK = C.ink;
const PR = '#e5484d'; // paint red (distinct from the error red)
const PB = '#3b82f6'; // paint blue
const PUR = '#7b61ff';
const TEAL = '#0cc281';
const ORA = '#f59e0b';
const PAIRC = [PUR, TEAL, ORA]; // top/bottom, front/back, left/right
const MUTE = C.muted;

/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
type Part = [string | React.ReactNode, number];
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; beat?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, beat,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff', dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** A curved purple turn arrow centred at (x, y), width w. */
const TurnArrow: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; flip?: boolean; sw?: number }> = ({ x, y, w = 150, start, end = INF, flip = false, sw = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = w * 0.42;
  const d = flip ? -1 : 1;
  const x1 = x - (d * w) / 2, x2 = x + (d * w) / 2;
  const ex = x2, ey = y + 6;
  const a = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={a}>
      <path d={`M${x1} ${y + 6} Q${x} ${y - h * 2} ${x2} ${y + 6}`} fill="none" stroke={VIO} strokeWidth={sw} strokeLinecap="round" />
      <polygon points={`${ex + d * 4},${ey + 22} ${ex - d * 22},${ey - 10} ${ex + d * 24},${ey - 14}`} fill={VIO} />
    </g>
  );
};

// ---------- the oblique cube ----------
type F6 = 'top' | 'bottom' | 'front' | 'back' | 'left' | 'right';
const ALL6: F6[] = ['top', 'bottom', 'front', 'back', 'left', 'right'];
type Paint = Partial<Record<F6, string | null>>;
const TURN: Record<'x' | 'y' | 'z', Record<F6, F6>> = {
  y: { front: 'right', right: 'back', back: 'left', left: 'front', top: 'top', bottom: 'bottom' },
  z: { top: 'right', right: 'bottom', bottom: 'left', left: 'top', front: 'front', back: 'back' },
  x: { front: 'top', bottom: 'front', back: 'bottom', top: 'back', left: 'left', right: 'right' },
};
type Turn = { ax: 'x' | 'y' | 'z'; at: number };
const turned = (p: Paint, turns: Turn[], f: number): Paint => {
  let cur = p;
  for (const t of turns) {
    if (f < t.at) break;
    const m = TURN[t.ax];
    cur = Object.fromEntries(ALL6.map((k) => [k, cur[m[k]]])) as Paint;
  }
  return cur;
};
const OFX = 0.45, OFY = -0.35;
type Cn = [number, number, number]; // a: 0 left 1 right, b: 0 bottom 1 top, c: 0 front 1 back
const CORNERS: Cn[] = [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0], [0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]];
const EDGES: [Cn, Cn][] = [
  [[0, 1, 0], [1, 1, 0]], [[1, 1, 0], [1, 0, 0]], [[1, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 1, 0]],
  [[0, 1, 1], [1, 1, 1]], [[1, 1, 1], [1, 0, 1]], [[1, 0, 1], [0, 0, 1]], [[0, 0, 1], [0, 1, 1]],
  [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 0, 0], [0, 0, 1]],
];
const cpt = (x: number, y: number, s: number, c: Cn): [number, number] => [x + s * c[0] + OFX * s * c[2], y + s * (1 - c[1]) + OFY * s * c[2]];
const FACEPOLY: Record<'top' | 'front' | 'right', Cn[]> = {
  top: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]],
  front: [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]],
  right: [[1, 1, 0], [1, 1, 1], [1, 0, 1], [1, 0, 0]],
};
/** Oblique cube; (x, y) = top-left of the front face. Hidden faces are never drawn (use a Net for them). */
const CubeG: React.FC<{
  x: number; y: number; s?: number; start?: number; end?: number; paint?: Paint; turns?: Turn[]; sw?: number;
  ring?: Partial<Record<'top' | 'front' | 'right', Ring>>; wire?: boolean; hiEdge?: number; hiCorner?: number; cornerFrom?: number; edgeColor?: string;
  arrows?: boolean;
}> = ({ x, y, s = 150, start = 0, end = INF, paint = {}, turns = [], sw = 5, ring = {}, wire = false, hiEdge, hiCorner, cornerFrom = 0, edgeColor = ORA, arrows = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const p = turned(paint, turns, f);
  const P2 = (c: Cn) => cpt(x, y, s, c);
  const pts = (cs: Cn[]) => cs.map((c) => P2(c).join(',')).join(' ');
  return (
    <g opacity={o}>
      {(['top', 'front', 'right'] as const).map((k) => {
        const col = p[k];
        const rg = ring[k];
        return (
          <g key={k}>
            <polygon points={pts(FACEPOLY[k])} fill={col ?? '#fff'} fillOpacity={wire ? 0.3 : 1} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
            {rg && f >= rg.from && f < (rg.to ?? INF) && <polygon points={pts(FACEPOLY[k])} fill="none" stroke={rg.c} strokeWidth={sw + 9} strokeLinejoin="round" opacity={ease(f, rg.from, 8) * (1 - ease(f, (rg.to ?? INF) - 7, 7))} />}
          </g>
        );
      })}
      {wire && EDGES.map((e, i) => {
        if (!e.some((c) => c[0] === 0 && c[1] === 0 && c[2] === 1)) return null;
        const a = P2(e[0]), b = P2(e[1]);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#7d8699" strokeWidth={4} strokeDasharray="12 9" />;
      })}
      {hiEdge !== undefined && (() => {
        const e = EDGES[hiEdge];
        const a = P2(e[0]), b = P2(e[1]);
        return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={edgeColor} strokeWidth={sw + 10} strokeLinecap="round" />;
      })()}
      {hiCorner !== undefined && f >= cornerFrom && (() => {
        const c = P2(CORNERS[hiCorner]);
        return <circle cx={c[0]} cy={c[1]} r={21} fill={INK} stroke="#fff" strokeWidth={5} />;
      })()}
      {arrows && turns.filter((t) => f >= t.at - 14 && f < t.at + 16).map((t, i) => <TurnArrow key={i} x={x + s * 0.72} y={y - s * 0.38} w={s * 0.9} start={t.at - 14} end={t.at + 16} />)}
    </g>
  );
};
const Cube: React.FC<React.ComponentProps<typeof CubeG>> = (p) => (
  <Svg>
    <CubeG {...p} />
  </Svg>
);

// ---------- the cross net ----------
const NETPOS: Record<F6, [number, number]> = { top: [1, 0], left: [0, 1], front: [1, 1], right: [2, 1], back: [3, 1], bottom: [1, 2] };
const NetG: React.FC<{ x: number; y: number; c?: number; start?: number; end?: number; fills?: Paint; rings?: Partial<Record<F6, Ring | Ring[]>>; sw?: number }> = ({ x, y, c = 100, start = 0, end = INF, fills = {}, rings = {}, sw = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      {ALL6.map((k) => {
        const [col, row] = NETPOS[k];
        const rg = ([] as Ring[]).concat(rings[k] ?? []);
        return (
          <g key={k}>
            <rect x={x + col * c} y={y + row * c} width={c} height={c} fill={fills[k] ?? '#fff'} stroke={INK} strokeWidth={sw} />
            {rg.map((r, i) => f >= r.from && f < (r.to ?? INF) && <rect key={i} x={x + col * c + 5} y={y + row * c + 5} width={c - 10} height={c - 10} fill="none" stroke={r.c} strokeWidth={10} opacity={ease(f, r.from, 8) * (1 - ease(f, (r.to ?? INF) - 7, 7))} />)}
          </g>
        );
      })}
    </g>
  );
};
const Net: React.FC<React.ComponentProps<typeof NetG>> = (p) => (
  <Svg>
    <NetG {...p} />
  </Svg>
);

type Ring = { c: string; from: number; to?: number };

// ---------- paints, bars, arrows, tally ----------
const PW = '#f7f7f8'; // paint white (grey outline comes from the face stroke)
const UNP = '#dfe3ec'; // unpainted face
const CL: Record<string, string> = { R: PR, W: PW, B: PB, '.': UNP };
/** Face string in the order U D F B L R, e.g. 'RBWRWB'. */
const pf = (s: string): Record<F6, string> => ({ top: CL[s[0]], bottom: CL[s[1]], front: CL[s[2]], back: CL[s[3]], left: CL[s[4]], right: CL[s[5]] });
const FAM = { a: PUR, b: TEAL, c: ORA };
const NM = 'sans-serif';
void NM;

const CubeT: React.FC<Omit<React.ComponentProps<typeof CubeG>, 'paint'> & { fn: (f: number) => Paint }> = ({ fn, ...rest }) => {
  const f = useCurrentFrame();
  return <CubeG {...rest} paint={fn(f)} />;
};
const NetT: React.FC<Omit<React.ComponentProps<typeof NetG>, 'fills'> & { fn: (f: number) => Paint }> = ({ fn, ...rest }) => {
  const f = useCurrentFrame();
  return <NetG {...rest} fills={fn(f)} />;
};

/** Double arrow between two opposite squares of a net drawn at (x, y) with square size c. */
const Dbl: React.FC<{ x: number; y: number; c: number; ax: 'ud' | 'fb' | 'lr'; start: number; end?: number; color?: string; sw?: number }> = ({ x, y, c, ax, start, end = INF, color = VIO, sw = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d =
    ax === 'ud' ? `M${x + 1.12 * c} ${y + 0.5 * c} Q${x - 0.9 * c} ${y + 1.5 * c} ${x + 1.12 * c} ${y + 2.5 * c}`
    : ax === 'fb' ? `M${x + 1.75 * c} ${y + 1.18 * c} Q${x + 2.5 * c} ${y + 0.12 * c} ${x + 3.25 * c} ${y + 1.18 * c}`
    : `M${x + 0.5 * c} ${y + 1.82 * c} Q${x + 1.5 * c} ${y + 2.2 * c} ${x + 2.5 * c} ${y + 1.82 * c}`;
  const id = `mk-${ax}-${Math.round(start)}-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill={color} />
        </marker>
      </defs>
      <path d={d} fill="none" stroke="#fff" strokeWidth={sw + 8} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" markerStart={`url(#${id})`} markerEnd={`url(#${id})`} />
    </g>
  );
};

/** Six small squares in a row coloured by a string like 'RRRRWB'. */
const Bars: React.FC<{ x: number; y: number; s: string; sq?: number; start: number; end?: number; frame?: string }> = ({ x, y, s, sq = 70, start, end = INF, frame }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o }} width={s.length * (sq + 8)} height={sq}>
      {s.split('').map((ch, i) => <rect key={i} x={i * (sq + 8)} y={0} width={sq} height={sq} rx={8} fill={CL[ch]} stroke={frame ?? INK} strokeWidth={4} />)}
    </svg>
  );
};

/** Items of one row appear one by one (plain text, no LaTeX). */
type It = { t: string; c?: string; s: number; z?: number };
const Seq: React.FC<{ x: number; y: number; items: It[]; size?: number; center?: boolean; end?: number; beat?: number; start?: number }> = ({ x, y, items, size = 72, center = false, end = INF, beat }) => {
  const f = useCurrentFrame();
  if (f < items[0].s || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.28, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map((it, i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, it.s, 8), transform: `translateY(${(1 - ease(f, it.s, 10)) * 14}px)`, fontSize: it.z ?? size, fontWeight: 900, color: it.c ?? INK }}>{it.t}</span>
      ))}
    </div>
  );
};

const Check: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 70 }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={OK} center>✓</Label>
);

/** Running tally of the three families (top right). */
const TX0 = 1470;
const Tally: React.FC<{ rows: [string, string, number][]; start: number; end?: number }> = ({ rows, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: TX0, top: 150, width: 410, height: 330, boxSizing: 'border-box', background: '#fff', border: '5px solid #cfd4e2', borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: TX0 + 30, top: 160, fontSize: 40, fontWeight: 800, color: MUTE }}>cubes so far</div>
      {rows.map(([t, c, s], i) => (
        <div key={i} style={{ position: 'absolute', left: TX0 + 30, top: 222 + i * 80, fontSize: 58, fontWeight: 900, color: c, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px) scale(${pop(f, s)})`, transformOrigin: '0 50%' }}>{t}</div>
      ))}
    </div>
  );
};
const T411 = '4-1-1: 6', T321 = '3-2-1: 18', T222 = '2-2-2: 6';

// ---------- question card, choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[]; text?: React.ReactNode; fade?: boolean }> = ({ x = 60, y = 140, w, sz = 44, m = [INF, INF], text, fade = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      {text ?? (
        <>
          Each face of a cube is painted red, white or blue, and each color is used on {mk(m[0], 'at least one face')}. Two cubes count as the same if one can be rotated to look like the other. {mk(m[1], 'How many different cubes are there?')}
        </>
      )}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const CH = ['24', '27', '30', '33', '57'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; greenAt?: number; start?: number; gap?: number }> = ({ x, y, w, size = 54, greenAt = INF, start = 0, gap = 18 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? <span style={{ marginLeft: 10 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the two panels (intro, skip finale) ----------
const PANEL_L: [string, string, string][] = [['R', 'W', 'B'], ['W', 'B', 'R'], ['B', 'R', 'W']]; // top, front, right
const PANEL_R: [string, string, string][] = [['R', 'B', 'B'], ['W', 'W', 'R'], ['B', 'W', 'W']];
const Panels: React.FC<{ start: number; hiL?: number; hiR?: number; hiEnd?: number; showQ?: number; numL?: number; numR?: number; vsEnd?: number; gt?: number }> = ({ start, hiL = INF, hiR = INF, hiEnd = INF, showQ = INF, numL = INF, numR = INF, vsEnd = INF, gt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const cubes = (set: [string, string, string][], x0: number, t0: number) => set.map((p, i) => (
    <CubeG key={i} x={x0 + 55 + i * 250} y={470} s={125} sw={6} start={t0 + i * 6} paint={{ top: CL[p[0]], front: CL[p[1]], right: CL[p[2]] }} />
  ));
  return (
    <>
      <Card x={80} y={170} w={800} h={600} start={start} />
      <Card x={1040} y={170} w={800} h={600} start={start + 4} />
      <Card x={80} y={170} w={800} h={600} start={hiL} end={hiEnd} color={VIO} fill="rgba(123,97,255,0.06)" />
      <Card x={1040} y={170} w={800} h={600} start={hiR} end={hiEnd} color={VIO} fill="rgba(123,97,255,0.06)" />
      <Svg>
        {cubes(PANEL_L, 80, start + 8)}
        {cubes(PANEL_R, 1040, start + 14)}
      </Svg>
      <Label x={480} y={200} center start={start + 6} size={62} weight={900} color={INK}>All three colors</Label>
      <Label x={1440} y={200} center start={start + 10} size={62} weight={900} color={INK}>Skip a color</Label>
      <Label x={960} y={400} center start={start + 16} end={vsEnd} size={110} weight={900} color={VIO}>vs</Label>
      <Label x={960} y={340} center start={showQ} size={200} weight={900} color={VIO}>?</Label>
      <Label x={480} y={640} center start={numL} size={110} weight={900} color={OK}>30</Label>
      <Label x={1440} y={640} center start={numR} size={110} weight={900} color={PUR}>27</Label>
      <Label x={960} y={400} center start={gt} size={190} weight={900} color={VIO}>{'>'}</Label>
    </>
  );
};

// ================= scenes =================
const HID = 'RBWRWB'; // the cube used in the question: U R, D B, F W, B R, L W, R B

const Intro: SceneComponent = ({ scene }) => {
  const L2 = scene.lines[0].from + scene.lines[0].frames; // the 1 s hold after the hook = the guess pause
  return (
    <>
      <Panels start={0} hiL={wf(scene, 0, 'all three colors', -6)} hiR={wf(scene, 0, 'skip one', -6)} hiEnd={L2 - 4} showQ={L2 + 6} vsEnd={L2 + 6} />
      <Chip x={960} y={796} center start={L2 + 14} color={VIO} size={56}>Guess now!</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const tR = wf(scene, 0, 'red', 0), tW = wf(scene, 0, 'white', 0), tB = wf(scene, 0, 'blue', 0);
  const m = [wf(scene, 1, 'at least one face'), wf(scene, 3, 'how many different cubes')];
  const turns: Turn[] = [{ ax: 'y', at: L3 + 50 }, { ax: 'x', at: L3 + 82 }];
  return (
    <>
      <QCard w={1800} sz={42} m={m} />
      <Svg>
        <CubeT x={470} y={500} s={150} sw={7} start={6} fn={(f) => ({ ...pf(HID), top: f >= tR ? PR : UNP, front: f >= tW ? PW : UNP, right: f >= tB ? PB : UNP, bottom: PB, back: PR, left: PW })} />
        <CubeG x={1060} y={500} s={150} sw={7} start={L3 + 20} paint={pf(HID)} turns={turns} arrows />
      </Svg>
      <Label x={880} y={510} center start={L3 + 100} size={130} weight={900} color={VIO}>=</Label>
      <Chip x={1180} y={715} center start={L3 + 110} color={TEAL} size={50}>same cube</Chip>
      <ChoiceRow x={60} y={730} w={1100} size={50} gap={14} start={at(scene, 3)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const sw = [PR, PW, PB];
  const turns: Turn[] = [{ ax: 'y', at: L2 + 40 }, { ax: 'x', at: L2 + 72 }];
  return (
    <>
      <Label x={100} y={190} start={4} size={66} weight={900}>Every color used</Label>
      <Svg>
        {sw.map((c, i) => <rect key={i} x={100 + i * 190} y={310} width={150} height={150} rx={16} fill={c} stroke={INK} strokeWidth={6} opacity={1} />)}
        <CubeG x={1030} y={360} s={130} sw={6} start={L2 + 6} paint={pf(HID)} />
        <CubeG x={1500} y={360} s={130} sw={6} start={L2 + 12} paint={pf(HID)} turns={turns} arrows />
      </Svg>
      {sw.map((_, i) => <Check key={i} x={175 + i * 190} y={480} start={wf(scene, 0, ['red', 'white', 'blue'][i] === 'red' ? 'all three colors' : 'must show up', 6 + i * 16)} size={80} />)}
      <Label x={1000} y={190} start={L2 + 2} size={66} weight={900}>Turned = same cube</Label>
      <Label x={1380} y={380} center start={L2 + 96} size={110} weight={900} color={VIO}>=</Label>
      <Chip x={960} y={730} center start={L2 + 70} color={VIO} size={60}>How many cubes?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1150} sz={40} fade={false} />
    <ChoiceRow x={60} y={560} w={1150} size={46} gap={12} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sort: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const rowsAt = [wf(scene, 1, 'four, one, one'), wf(scene, 1, 'three, two, one'), wf(scene, 1, 'two, two, two')];
  const FR: [string, string, string][] = [['RRRRWB', '4 · 1 · 1', FAM.a], ['RRRWWB', '3 · 2 · 1', FAM.b], ['RRWWBB', '2 · 2 · 2', FAM.c]];
  return (
    <>
      <Win to={L2 - 6}>
        <Svg>
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={585 + i * 125} y={210} width={110} height={110} rx={12} fill="#fff" stroke={INK} strokeWidth={5} opacity={ease(useCurrentFrame(), 6 + i * 4, 6)} />)}
          {[[PR, 'red'], [PW, 'white'], [PB, 'blue']].map(([c], i) => (
            <g key={i} opacity={ease(useCurrentFrame(), wf(scene, 0, 'how many faces'), 10)}>
              <circle cx={660 + i * 300} cy={500} r={70} fill={c} stroke={INK} strokeWidth={6} />
            </g>
          ))}
        </Svg>
        <Label x={960} y={580} center start={wf(scene, 0, 'how many faces')} size={58} weight={800} color={MUTE}>paint each face with one color</Label>
      </Win>
      {FR.map(([b, t, c], i) => (
        <div key={i}>
          <Card x={120} y={180 + i * 175} w={1300} h={150} start={rowsAt[i]} color={c} />
          <Bars x={170} y={220 + i * 175} s={b} sq={86} start={rowsAt[i] + 4} frame={INK} />
          <Label x={900} y={206 + i * 175} start={rowsAt[i] + 8} size={86} weight={900} color={c}>{t}</Label>
        </div>
      ))}
      <Seq x={960} y={725} center size={60} start={L3} items={[{ t: '6 = 4 + 1 + 1', c: FAM.a, s: L3 + 6 }, { t: '= 3 + 2 + 1', c: FAM.b, s: L3 + 26 }, { t: '= 2 + 2 + 2', c: FAM.c, s: L3 + 44 }]} />
    </>
  );
};

const NetTitle: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 50, color = INK, children }) => (
  <Label x={x} y={y} center start={start} size={size} weight={900} color={color}>{children}</Label>
);

const S411: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const a = wf(scene, 1, 'opposite each other', -10), b = wf(scene, 1, 'touching along', -8);
  const swapAt = wf(scene, 2, 'swapping', 4);
  const turns: Turn[] = [{ ax: 'z', at: swapAt + 36 }, { ax: 'z', at: swapAt + 60 }];
  const rows = [['RRRRWB', 'red', PR], ['WWWWRB', 'white', '#9ca3af'], ['BBBBRW', 'blue', PB]] as const;
  const rowT = [wf(scene, 3, 'any of the three', 4), wf(scene, 3, 'any of the three', 28), wf(scene, 3, 'any of the three', 52)];
  const eq = wf(scene, 3, 'three times two', 0);
  return (
    <>
      <Label x={60} y={160} start={4} end={L4 - 6} size={58} weight={900}><span style={{ color: PR }}>red ×4</span>, <span style={{ color: '#6b7280' }}>white ×1</span>, <span style={{ color: PB }}>blue ×1</span></Label>
      <Bars x={960} y={162} s="RRRRWB" sq={62} start={10} end={L4 - 6} />
      <Win from={L2 - 4} to={L4 - 6}>
        <Svg>
          <CubeG x={140} y={400} s={125} sw={6} start={a} paint={{ top: PW, front: PR, right: PR }} />
          <NetG x={110} y={530} c={80} start={a} fills={pf('WBRRRR')} />
          <Dbl x={110} y={530} c={80} ax="ud" start={a + 14} />
          <CubeG x={580} y={400} s={125} sw={6} start={b} paint={{ top: PW, front: PB, right: PR }} />
          <NetG x={550} y={530} c={80} start={b} fills={pf('WRBRRR')} rings={{ top: { c: ORA, from: b + 14 }, front: { c: ORA, from: b + 14 } }} />
          <CubeG x={1030} y={400} s={125} sw={6} start={swapAt} paint={{ ...pf('BWRRRR'), }} turns={turns} arrows />
        </Svg>
        <NetTitle x={250} y={245} start={a}>opposite</NetTitle>
        <Label x={250} y={295} center start={a + 8} size={44} color={MUTE} weight={800}>blue on the bottom</Label>
        <NetTitle x={690} y={245} start={b}>touching</NetTitle>
        <NetTitle x={1130} y={245} start={swapAt}>swap the two</NetTitle>
        <Chip x={1230} y={600} center start={swapAt + 82} color={TEAL} size={42}>same as the first!</Chip>
        <Chip x={1130} y={690} center start={wf(scene, 2, 'two cubes', -6)} color={VIO} size={58}>2 cubes</Chip>
      </Win>
      {rows.map(([b6, nm, c], i) => (
        <div key={i}>
          <Bars x={120} y={250 + i * 125} s={b6} sq={72} start={rowT[i]} />
          <Label x={640} y={252 + i * 125} start={rowT[i] + 4} size={60} weight={900} color={i === 1 ? '#6b7280' : c}>{nm} ×4</Label>
          <Label x={960} y={252 + i * 125} start={rowT[i] + 8} size={60} weight={900} color={VIO}>× 2</Label>
        </div>
      ))}
      <Seq x={120} y={640} start={eq} size={90} items={[{ t: '3 × 2', s: eq }, { t: '= 6', c: FAM.a, s: eq + 24 }]} beat={lineEnd(scene, 3) - 20} />
      <Tally start={eq + 40} rows={[[T411, FAM.a, eq + 40]]} />
    </>
  );
};

const S321: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const slots = [100, 560, 1020], NY = 430, NC = 90;
  const n1 = wf(scene, 2, 'bottom and one side', -20);
  const slide = [wf(scene, 3, 'any side', 0), wf(scene, 3, 'turned', -30), wf(scene, 3, 'turned', 0), wf(scene, 3, 'one cube', -16)];
  // the white that walks: positions in order
  const walk = (f: number): Paint => {
    const order: F6[] = ['front', 'left', 'right', 'back'];
    const k = f < slide[0] ? 0 : f < slide[1] ? 1 : f < slide[2] ? 2 : 3;
    const p = pf('BWRRRR');
    return { ...p, [order[k]]: PW };
  };
  const ghosts = (f: number): Partial<Record<F6, Ring>> => {
    const order: F6[] = ['front', 'left', 'right', 'back'];
    const out: Partial<Record<F6, Ring>> = {};
    [slide[0], slide[1], slide[2]].forEach((t, i) => { if (f >= t) out[order[i]] = { c: '#9ca3af', from: t }; });
    return out;
  };
  const n2 = wf(scene, 4, 'second', -12), n3 = wf(scene, 4, 'third', -12);
  const tag1 = wf(scene, 5, 'only the first', -6), tag3 = wf(scene, 5, 'only the third', -6);
  const six = wf(scene, 7, 'six color choices', 0);
  const WalkNet: React.FC = () => {
    const f = useCurrentFrame();
    const g = ghosts(f);
    return <NetG x={slots[0]} y={NY} c={NC} start={n1} fills={walk(f)} rings={g} />;
  };
  return (
    <>
      <Label x={60} y={160} start={4} size={58} weight={900} w={1300}><span style={{ color: PR }}>red ×3</span>, <span style={{ color: '#6b7280' }}>white ×2</span>, <span style={{ color: PB }}>blue ×1</span></Label>
      <Svg>
        <CubeG x={110} y={300} s={110} sw={6} start={L(1)} paint={{ top: PB, front: UNP, right: UNP }} />
        <WalkNet />
        <NetG x={slots[1]} y={NY} c={NC} start={n2} fills={pf('BRWRRW')} />
        <NetG x={slots[2]} y={NY} c={NC} start={n3} fills={pf('BRWWRR')} />
        <Dbl x={slots[2]} y={NY} c={NC} ax="fb" start={n3 + 14} />
        <Dbl x={slots[0]} y={NY} c={NC} ax="ud" start={tag1 + 8} />
      </Svg>
      <Label x={290} y={350} start={L(1) + 6} size={50} weight={800} color={PB}>blue on top</Label>
      <NetTitle x={slots[0] + 180} y={730} start={n1} size={46}>bottom + side</NetTitle>
      <NetTitle x={slots[1] + 180} y={730} start={n2} size={46}>touching sides</NetTitle>
      <NetTitle x={slots[2] + 180} y={730} start={n3} size={46}>facing sides</NetTitle>
      <Chip x={560} y={330} start={slide[3]} end={n2} color={VIO} size={46}>1 cube</Chip>
      <Label x={slots[0] + 180} y={790} center start={tag1} size={42} weight={900} color={VIO}>white opposite blue</Label>
      <Label x={slots[2] + 180} y={790} center start={tag3} size={42} weight={900} color={ORA}>white opposite white</Label>
      <Chip x={820} y={185} start={wf(scene, 6, 'three cubes', -8)} end={six - 4} color={VIO} size={52}>3 cubes</Chip>
      <Label x={820} y={265} start={wf(scene, 6, 'three color choices', -4)} end={six - 4} size={50} weight={800}><span style={{ color: PUR }}>triple:</span> 3 choices</Label>
      <Label x={820} y={335} start={wf(scene, 6, 'then two', -4)} end={six - 4} size={50} weight={800}><span style={{ color: TEAL }}>pair:</span> 2 choices</Label>
      <Seq x={800} y={196} start={six} size={64} items={[{ t: '3 × 2 = 6', s: six }, { t: 'color choices', c: MUTE, s: six + 10, z: 44 }]} />
      <Seq x={820} y={290} start={wf(scene, 7, 'times three', -10)} size={72} items={[{ t: '6 × 3', s: wf(scene, 7, 'times three', -10) }, { t: '= 18', c: FAM.b, s: lineEnd(scene, 7) - 40 }]} beat={lineEnd(scene, 7) - 10} />
      <Tally start={L(0)} rows={[[T411, FAM.a, 0], [T321, FAM.b, lineEnd(scene, 7) - 30]]} />
    </>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; end?: number; sym?: string; color?: string }> = ({ x, y, start, end = INF, sym = '✓', color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 32, top: y - 32, width: 64, height: 64, borderRadius: 32, background: '#fff', border: `5px solid ${color}`, color, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>{sym}</div>
  );
};

/** Three opposite-pair axes through an oblique cube at (x, y). */
const Axes: React.FC<{ x: number; y: number; s: number; start: number; end?: number }> = ({ x, y, s, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ax: [Cn, Cn, string][] = [[[0.5, 1, 0.5], [0.5, 0, 0.5], PUR], [[0.5, 0.5, 0], [0.5, 0.5, 1], TEAL], [[0, 0.5, 0.5], [1, 0.5, 0.5], ORA]];
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      {ax.map(([a, b, c], i) => {
        const p = cpt(x, y, s, a), q = cpt(x, y, s, b);
        const k = ease(f, start + i * 14, 12);
        return (
          <g key={i}>
            <line x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * k} y2={p[1] + (q[1] - p[1]) * k} stroke="#fff" strokeWidth={18} strokeLinecap="round" />
            <line x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * k} y2={p[1] + (q[1] - p[1]) * k} stroke={c} strokeWidth={10} strokeLinecap="round" />
            <circle cx={p[0]} cy={p[1]} r={13} fill={c} stroke="#fff" strokeWidth={4} />
            <circle cx={p[0] + (q[0] - p[0]) * k} cy={p[1] + (q[1] - p[1]) * k} r={13} fill={c} stroke="#fff" strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

const S222: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const NX = 520, NY = 300, NC = 100;
  const mid = {
    ud: [NX + 0.11 * NC - 40, NY + 1.5 * NC],
    fb: [NX + 2.5 * NC, NY + 0.35 * NC],
    lr: [NX + 1.5 * NC, NY + 2.4 * NC],
  };
  const l2 = L(2), l3 = L(3), l4 = L(4), l5 = L(5), l6 = L(6), l7 = L(7);
  const fillC = wf(scene, 4, 'then two of the other', -8);
  const sideTimes = [wf(scene, 4, 'two of one color', 0), wf(scene, 4, 'two of one color', 16), fillC, fillC + 16];
  const bandFn = (f: number): Paint => {
    const p = pf('RR....');
    return { ...p, front: f >= sideTimes[0] ? PW : UNP, right: f >= sideTimes[1] ? PW : UNP, back: f >= sideTimes[2] ? PB : UNP, left: f >= sideTimes[3] ? PB : UNP };
  };
  const forced = l5 + 70;
  const twoFn = (f: number): Paint => ({ ...pf('RRWW..'), left: f >= forced ? PB : UNP, right: f >= forced ? PB : UNP });
  const MX = 700;
  const mir = (x: number) => 2 * MX - x;
  const rows: [string, string, number][] = [['all three match: 1', PUR, wf(scene, 2, 'one cube', -4)], ['exactly one: 3', TEAL, wf(scene, 3, 'three ways', 0)], ['exactly two: 0', RED, wf(scene, 5, "can't happen", -6)], ['none match: 2', ORA, wf(scene, 6, 'two cubes', -4)]];
  const sum = wf(scene, 7, 'one plus three', 0);
  return (
    <>
      <Label x={60} y={160} start={4} size={58} weight={900} w={1400}><span style={{ color: PR }}>red ×2</span>, <span style={{ color: '#6b7280' }}>white ×2</span>, <span style={{ color: PB }}>blue ×2</span></Label>
      <Bars x={960} y={164} s="RRWWBB" sq={62} start={10} end={l2} />
      {/* line 1: the three axes */}
      <Win from={L(1) - 2} to={l2 - 4}>
        <Svg>
          <CubeG x={240} y={330} s={200} sw={6} start={L(1)} paint={{ top: UNP, front: UNP, right: UNP }} wire />
          <Axes x={240} y={330} s={200} start={L(1) + 10} />
        </Svg>
        {[['top ↔ bottom', PUR], ['front ↔ back', TEAL], ['left ↔ right', ORA]].map(([t, c], i) => (
          <Label key={i} x={780} y={320 + i * 80} start={L(1) + 14 + i * 14} size={54} weight={900} color={c}>{t}</Label>
        ))}
        <Label x={780} y={590} start={wf(scene, 1, 'how many pairs match', -4)} size={56} weight={900} color={VIO}>how many pairs match?</Label>
      </Win>
      {/* results list */}
      <Win from={l2} to={l6 - 6}>
        {rows.map(([t, c, s], i) => <Label key={i} x={60} y={600 + i * 62} start={s} size={46} weight={900} color={c}>{t}</Label>)}
        <XMark x={440} y={600 + 2 * 62 + 28} r={26} start={rows[2][2] + 6} w={9} />
      </Win>
      {/* net scenes */}
      <Win from={l2 - 2} to={l6 - 6}>
        <Svg>
          <CubeT x={100} y={330} s={190} sw={6} start={l2} fn={(f) => (f < l3 + 4 ? pf('RRWWBB') : f < l5 ? { ...pf('RRWWBB'), front: f >= sideTimes[0] ? PW : UNP, right: f >= sideTimes[1] ? PW : UNP, top: PR } : { ...pf('RRWW..'), left: f >= forced ? PB : UNP, right: f >= forced ? PB : UNP, top: PR, front: PW })} />
          <NetT x={NX} y={NY} c={NC} start={l2} fn={(f) => (f < l3 ? pf('RRWWBB') : f < l5 ? bandFn(f) : twoFn(f))} />
          <Dbl x={NX} y={NY} c={NC} ax="ud" start={wf(scene, 2, 'all three pairs', 0)} color={PUR} />
          <Dbl x={NX} y={NY} c={NC} ax="fb" start={wf(scene, 2, 'all three pairs', 14)} color={TEAL} />
          <Dbl x={NX} y={NY} c={NC} ax="lr" start={wf(scene, 2, 'all three pairs', 28)} color={ORA} />
        </Svg>
        <Badge x={mid.ud[0]} y={mid.ud[1]} start={wf(scene, 2, 'one cube', -30)} end={l3} />
        <Badge x={mid.fb[0]} y={mid.fb[1]} start={wf(scene, 2, 'one cube', -20)} end={l3} />
        <Badge x={mid.lr[0]} y={mid.lr[1]} start={wf(scene, 2, 'one cube', -10)} end={l3} />
        <Chip x={720} y={640} center start={wf(scene, 3, 'pick its color', -6)} end={l5} color={VIO} size={50}>× 3 colors</Chip>
        <Badge x={mid.ud[0]} y={mid.ud[1]} start={l3 + 30} end={l5} />
        <Label x={NX + 150} y={NY + 130} center start={l5 + 8} size={72} weight={900} color={MUTE} end={forced}>?</Label>
        <Label x={NX + 150 + 200} y={NY + 130} center start={l5 + 8} size={72} weight={900} color={MUTE} end={forced}>?</Label>
        <Badge x={mid.ud[0]} y={mid.ud[1]} start={l5 + 10} />
        <Badge x={mid.fb[0]} y={mid.fb[1]} start={l5 + 20} />
        <Badge x={mid.lr[0]} y={mid.lr[1]} start={forced + 12} />
      </Win>
      {/* ring diagram on line 4 */}
      <Win from={l4 - 2} to={l5 - 4}>
        <Svg>
          {([['top', 1, 1], ['front', 1, 2], ['right', 2, 1], ['back', 1, 0], ['left', 0, 1]] as const).map(([k, cx, cy]) => <RingSq key={k} k={k} cx={cx} cy={cy} t={sideTimes} />)}
        </Svg>
        <Label x={1200} y={700} center start={l4 + 20} size={46} weight={900} color={MUTE}>around the middle</Label>
      </Win>
      {/* mirror cubes */}
      <Win from={l6 - 2} to={l7 - 6}>
        <Svg>
          <CubeG x={250} y={310} s={150} sw={6} start={l6} paint={pf(HID)} />
          <g transform={`translate(${2 * MX} 0) scale(-1 1)`}>
            <CubeG x={250} y={310} s={150} sw={6} start={l6 + 14} paint={pf(HID)} />
          </g>
          <line x1={MX} y1={250} x2={MX} y2={790} stroke={VIO} strokeWidth={6} strokeDasharray="16 12" opacity={ease(useCurrentFrame(), l6 + 8, 10)} />
          <NetG x={170} y={510} c={68} start={l6 + 20} fills={pf('RBWRWB')} />
          <NetG x={mir(170) - 272} y={510} c={68} start={l6 + 28} fills={pf('RBWRBW')} />
        </Svg>
        <Label x={310} y={735} center start={l6 + 4} size={52} weight={900} color={MUTE}>cube A</Label>
        <Label x={1090} y={735} center start={l6 + 18} size={52} weight={900} color={MUTE}>mirror cube B</Label>
      </Win>
      <Seq x={MX} y={400} center start={sum} size={120} items={[{ t: '1', c: PUR, s: sum }, { t: '+', s: sum + 14 }, { t: '3', c: TEAL, s: sum + 20 }, { t: '+', s: sum + 34 }, { t: '2', c: ORA, s: sum + 40 }, { t: '= 6', c: FAM.c, s: sum + 62 }]} beat={lineEnd(scene, 7) - 14} />
      <Tally start={0} rows={[[T411, FAM.a, 0], [T321, FAM.b, 0], [T222, FAM.c, sum + 70]]} />
    </>
  );
};

const RingSq: React.FC<{ k: string; cx: number; cy: number; t: number[] }> = ({ k, cx, cy, t }) => {
  const f = useCurrentFrame();
  const c = 100, ox = 1050, oy = 330;
  const col = k === 'top' ? PR : k === 'front' ? (f >= t[0] ? PW : UNP) : k === 'right' ? (f >= t[1] ? PW : UNP) : k === 'back' ? (f >= t[2] ? PB : UNP) : f >= t[3] ? PB : UNP;
  return <rect x={ox + cx * c} y={oy + cy * c} width={c} height={c} fill={col} stroke={INK} strokeWidth={4} />;
};

const Sum: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Seq x={960} y={230} center size={140} start={4} items={[
        { t: '6', c: FAM.a, s: 6 }, { t: '+', s: 18 }, { t: '18', c: FAM.b, s: 26 }, { t: '+', s: 40 }, { t: '6', c: FAM.c, s: 48 },
        { t: '= 30', c: OK, s: wf(scene, 1, 'thirty', -4) },
      ]} beat={wf(scene, 1, 'thirty', 6)} />
      <ChoiceRow x={430} y={520} size={74} start={wf(scene, 1, 'the answer is', -8)} greenAt={end - 12} gap={26} />
      <Confetti x={960} y={600} start={end} seed={4} />
      <Chime start={end} />
      {void L1}
    </>
  );
};

// ---------- skip a color ----------
const SK: { f: string[]; tags: string[]; n: number }[] = [
  { f: ['BBBBBB'], tags: [''], n: 1 },
  { f: ['RBBBBB'], tags: [''], n: 1 },
  { f: ['RRBBBB', 'RBRBBB'], tags: ['opposite', 'touching'], n: 2 },
  { f: ['RBRBBR', 'RBRRBB'], tags: ['corner', 'bridge'], n: 2 },
  { f: ['BBRRRR', 'BRBRRR'], tags: ['', ''], n: 2 },
  { f: ['BRRRRR'], tags: [''], n: 1 },
  { f: ['RRRRRR'], tags: [''], n: 1 },
];
const ICON = ['R', 'W', 'B'];
const Skip: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const colT = [L(2) + 4, wf(scene, 2, 'one', 6), wf(scene, 2, 'two reds', 0), L(3) + 4, wf(scene, 4, 'four', 0), wf(scene, 4, 'five', 0), wf(scene, 4, 'six', 0)];
  const cx = (k: number) => 140 + k * 265;
  const gone = L(5) - 4;
  const ten = wf(scene, 4, 'ten red', 0);
  const rowY = [300, 480];
  const l5 = L(5), l6 = L(6), l7 = L(7), l8 = L(8);
  const chips: [string, string[], number][] = [['red & blue: 10', ['R', 'B'], ten], ['red & white: 10', ['R', 'W'], wf(scene, 5, 'red with white', 0)], ['white & blue: 10', ['W', 'B'], wf(scene, 5, 'white with blue', 0)]];
  return (
    <>
      <Chip x={960} y={140} center start={4} end={gone} color={VIO} size={54}>Skip a color</Chip>
      <Win from={L(1) - 2} to={gone}>
        {SK.map((_, k) => <Label key={k} x={cx(k) + 80} y={235} center start={L(1) + k * 7} size={44} weight={900} color={MUTE}>{k} red</Label>)}
        <Svg>
          {SK.map((col, k) => col.f.map((fs, j) => <NetG key={`${k}-${j}`} x={cx(k)} y={rowY[j] + 20} c={40} sw={3} start={colT[k] + j * 8} fills={pf(fs)} />))}
        </Svg>
        {SK.map((col, k) => col.f.map((_, j) => col.tags[j] ? <Label key={`t${k}-${j}`} x={cx(k) + 80} y={rowY[j] + 146} center start={colT[k] + j * 8 + 6} size={40} weight={800} color={MUTE}>{col.tags[j]}</Label> : null))}
        {SK.map((col, k) => <Label key={`n${k}`} x={cx(k) + 80} y={655} center start={colT[k] + 14} size={84} weight={900} color={GRN}>{col.n}</Label>)}
        <Seq x={110} y={745} start={ten} size={60} items={[{ t: '1+1+2+2+2+1+1', s: ten }, { t: '= 10', c: GRN, s: ten + 24 }]} />
        <Label x={1000} y={755} start={ten + 36} size={52} weight={900} color={VIO}>red & blue: 10</Label>
      </Win>
      {/* three chips */}
      <Win from={l5 - 2} to={l8 - 6}>
        {chips.map(([t, ic, s], i) => (
          <div key={i}>
            <Chip x={100} y={190 + i * 110} start={i === 0 ? l5 : s} color={VIO} soft size={52}>{t}</Chip>
            <Svg>
              {ic.map((c, j) => <CubeG key={j} x={780 + j * 220} y={196 + i * 110 + 30} s={52} sw={4} start={(i === 0 ? l5 : s) + 8 + j * 4} paint={{ top: CL[c], front: CL[c], right: CL[c] }} />)}
            </Svg>
          </div>
        ))}
        <Seq x={100} y={540} start={wf(scene, 5, "that's thirty", -6)} size={70} items={[{ t: '10 + 10 + 10', s: wf(scene, 5, "that's thirty", -6) }, { t: '= 30', c: OK, s: wf(scene, 5, "that's thirty", 24) }]} />
      </Win>
      {/* links */}
      <Win from={l6} to={l8 - 6}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {/* red: rows 0-1 col 0; white: row 1 col 1 -> row 2 col 0; blue: row 0 col 1 -> row 2 col 1 */}
          <path d="M770 252 Q735 307 770 362" fill="none" stroke={PR} strokeWidth={8} strokeLinecap="round" opacity={ease(useCurrentFrame(), l6 + 6, 10)} />
          <path d="M1000 372 Q900 460 860 470" fill="none" stroke="#9ca3af" strokeWidth={8} strokeLinecap="round" opacity={ease(useCurrentFrame(), l6 + 30, 10)} />
          <path d="M1085 250 Q1235 360 1085 480" fill="none" stroke={PB} strokeWidth={8} strokeLinecap="round" opacity={ease(useCurrentFrame(), l6 + 54, 10)} />
        </svg>
        <Label x={1260} y={330} start={l6 + 70} size={56} weight={900} color={VIO}>counted twice ×3</Label>
      </Win>
      <Win from={l7} to={l8 - 6}>
        <Seq x={100} y={640} start={l7 + 6} size={90} items={[{ t: '30 − 3', s: l7 + 6 }, { t: '= 27', c: PUR, s: wf(scene, 7, 'twenty-seven', -10) }]} beat={lineEnd(scene, 7) - 12} />
        <Label x={1100} y={662} start={wf(scene, 7, 'skip a color', -8)} size={56} weight={900} color={PUR}>skip a color: 27</Label>
      </Win>
      <Panels start={l8} numL={l8 + 40} numR={l8 + 56} vsEnd={wf(scene, 8, 'beats', -4)} gt={wf(scene, 8, 'beats', -4)} />
      <Confetti x={960} y={300} start={wf(scene, 8, 'wins', -6)} seed={5} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; start: number; end?: number; head: string; children?: React.ReactNode }> = ({ x, start, end = INF, head, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <>
      <Card x={x} y={170} w={870} h={600} start={start} end={end} color={RED} />
      <Chip x={x + 36} y={196} start={start + 4} end={end} color={RED} size={64}>{head}</Chip>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const l4 = L(4);
  const sE = wf(scene, 0, 'choice e', -6), sB = wf(scene, 2, 'choice b', -6);
  const ex = wf(scene, 1, 'thirty plus', -4), bx = wf(scene, 2, 'fifty-seven minus', -4), bt = wf(scene, 3, 'takes away', -4), bf = wf(scene, 3, 'add them back', 0);
  const sA = wf(scene, 4, 'choice a', -6), sD = wf(scene, 5, 'choice d', -6);
  const aT = wf(scene, 4, 'leave out', 0) - 20, dT = wf(scene, 5, 'also counted', 0);
  return (
    <>
      <TrapCard x={60} start={sE} end={l4 - 4} head="E · 57">
        <Label x={100} y={320} w={780} start={sE + 10} end={l4 - 4} size={48} weight={800}>every cube, even ones that skip a color</Label>
        <Seq x={100} y={470} start={ex} end={l4 - 4} size={74} items={[{ t: '30', c: OK, s: ex }, { t: '+', s: ex + 10 }, { t: '27', c: PUR, s: ex + 16 }, { t: '= 57', c: RED, s: ex + 34 }]} />
        <XMark x={780} y={250} start={wf(scene, 1, 'every color shows up', -6)} end={l4 - 4} r={44} />
        <Label x={100} y={620} w={780} start={wf(scene, 1, 'every color shows up', -6)} end={l4 - 4} size={46} weight={800} color={RED}>breaks: every color used</Label>
      </TrapCard>
      <TrapCard x={990} start={sB} end={l4 - 4} head="B · 27">
        <Seq x={1030} y={320} start={bx} end={l4 - 4} size={62} items={[{ t: '57 − 3 × 10', s: bx }, { t: '= 27', c: RED, s: bx + 24 }]} />
        <Label x={1030} y={420} w={800} start={bt} end={l4 - 4} size={42} weight={800}>the 3 one-color cubes were taken away twice</Label>
        <Seq x={1030} y={600} start={bf} end={l4 - 4} size={56} items={[{ t: '57 − 3 × 10 + 3', s: bf }, { t: '= 30', c: OK, s: bf + 22 }]} />
      </TrapCard>
      <TrapCard x={60} start={sA} head="A · 24">
        <Label x={100} y={300} start={aT} size={48} weight={900} color={MUTE} w={780}><s style={{ textDecorationColor: RED, textDecorationThickness: 6 }}>{T411}</s></Label>
        <Label x={100} y={380} start={aT + 6} size={48} weight={900} color={FAM.b}>{T321}</Label>
        <Label x={100} y={460} start={aT + 12} size={48} weight={900} color={FAM.c}>{T222}</Label>
        <XMark x={600} y={322} start={aT + 24} r={34} w={10} />
        <Seq x={100} y={580} start={aT + 30} size={72} items={[{ t: '18 + 6', s: aT + 30 }, { t: '= 24', c: RED, s: aT + 44 }]} />
      </TrapCard>
      <TrapCard x={990} start={sD} head="D · 33">
        <Svg>
          {ICON.map((c, i) => <CubeG key={i} x={1040 + i * 250} y={330} s={100} sw={5} start={dT - 20 + i * 8} paint={{ top: CL[c], front: CL[c], right: CL[c] }} />)}
        </Svg>
        <Label x={1030} y={470} w={800} start={dT} size={44} weight={800}>the three one-color cubes break the rule</Label>
        <Seq x={1030} y={600} start={dT + 10} size={72} items={[{ t: '30 + 3', s: dT + 10 }, { t: '= 33', c: RED, s: dT + 24 }]} />
        <XMark x={1700} y={250} start={dT + 30} r={44} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ m?: number }> = ({ m = INF }) => (
  <QCard x={160} y={160} w={1600} sz={52} fade={false} text={<>Red, white or blue on each face. Every color used. {mk(m, <>Exactly <b style={{ color: VIO }}>ONE</b> face is white.</>)} How many cubes?</>} />
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard m={wf(scene, 0, 'exactly one', 0)} />
    <Svg>
      <CubeG x={780} y={480} s={190} sw={7} start={wf(scene, 0, 'exactly one', 0)} paint={{ top: PW, front: UNP, right: UNP }} />
    </Svg>
    <Label x={1180} y={560} start={wf(scene, 0, 'exactly one', 10)} size={56} weight={900} color={MUTE}>one white face</Label>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Svg>
      <CubeG x={400} y={480} s={190} sw={7} paint={{ top: PW, front: UNP, right: UNP }} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1300} y={600} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const NY = 180, NC = 80;
  const e = lineEnd(scene, 3);
  const r = [wf(scene, 1, 'two cubes', -10), wf(scene, 2, 'three cubes', -10), wf(scene, 3, 'two and three', -8), wf(scene, 3, 'two and three', 30)];
  const sum = wf(scene, 3, 'two plus three', 0);
  const rows: [string, number, string][] = [['4 red, 1 blue: 2', r[0], PR], ['3 red, 2 blue: 3', r[1], PUR], ['2 red, 3 blue: 3', r[2], PB], ['1 red, 4 blue: 2', r[3], PB]];
  const three = [wf(scene, 2, 'same three', -8), wf(scene, 2, 'same three', 14), wf(scene, 2, 'same three', 28)];
  return (
    <>
      <Svg>
        <CubeG x={110} y={300} s={110} sw={6} start={4} paint={{ top: PW, front: UNP, right: UNP }} />
      </Svg>
      <Label x={110} y={190} start={4} size={46} weight={900} color={MUTE} end={L(1)}>white on top</Label>
      <Label x={400} y={320} start={wf(scene, 0, 'five', -8)} end={L(1) - 2} size={52} weight={900}><span style={{ color: PR }}>red</span> / <span style={{ color: PB }}>blue</span>, both used</Label>
      <Win from={L(1) - 2} to={L(2) - 6}>
        <Svg>
          <NetG x={430} y={NY} c={NC} start={wf(scene, 1, 'bottom', -16)} fills={pf('WBRRRR')} />
          <NetG x={900} y={NY} c={NC} start={wf(scene, 1, 'side', -10)} fills={pf('WRBRRR')} />
        </Svg>
      </Win>
      <Win from={L(2) - 2} to={L(3) - 6}>
        <Svg>
          <NetG x={330} y={NY} c={NC} start={three[0]} fills={pf('WBBRRR')} />
          <NetG x={760} y={NY} c={NC} start={three[1]} fills={pf('WRBRRB')} />
          <NetG x={1190} y={NY} c={NC} start={three[2]} fills={pf('WRBBRR')} />
        </Svg>
      </Win>
      {rows.map(([t, s, c], i) => <Label key={i} x={110} y={510 + i * 68} start={s} size={50} weight={900} color={c}>{t}</Label>)}
      <Seq x={900} y={600} start={sum} size={88} items={[{ t: '2 + 3 + 3 + 2', s: sum }, { t: '= 10', c: OK, s: wf(scene, 3, 'is ten', -4) }]} beat={e - 10} />
      <Confetti x={1200} y={560} start={e} seed={6} />
      <Chime start={e} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const FR: [string, string, string, number][] = [['RRRRWB', '4 · 1 · 1', FAM.a, 6], ['RRRWWB', '3 · 2 · 1', FAM.b, 6], ['RRWWBB', '2 · 2 · 2', FAM.c, 6]];
  const n = [6, 18, 6];
  return (
    <>
      <Win to={L2 - 4}>
        {FR.map(([b, t, c], i) => (
          <div key={i}>
            <Card x={80} y={170 + i * 150} w={1100} h={126} start={wf(scene, 0, 'sort', 4) + i * 12} color={c} />
            <Bars x={120} y={196 + i * 150} s={b} sq={72} start={wf(scene, 0, 'sort', 4) + 6 + i * 12} />
            <Label x={650} y={190 + i * 150} start={wf(scene, 0, 'sort', 4) + 10 + i * 12} size={70} weight={900} color={c}>{t}</Label>
            <Label x={1060} y={190 + i * 150} start={wf(scene, 0, 'count each', 0) + i * 14} size={70} weight={900} color={c}>{n[i]}</Label>
          </div>
        ))}
        <Seq x={1500} y={330} center size={80} start={wf(scene, 0, 'count each', 30)} items={[{ t: '6+18+6', s: wf(scene, 0, 'count each', 30) }, { t: '=30', c: OK, s: wf(scene, 0, 'count each', 50) }]} />
      </Win>
      <Win from={L2 - 2} to={L3 + 40}>
        <Svg>
          <CubeG x={760} y={310} s={220} sw={8} start={L2 + 4} paint={{ top: UNP, front: UNP, right: PB }} turns={[{ ax: 'z', at: L2 + 50 }]} arrows />
        </Svg>
        <Label x={960} y={690} center start={wf(scene, 1, 'special face', -4)} size={72} weight={900} color={VIO}>special face on top</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sort': Sort,
  'sol1-411': S411,
  'sol1-321': S321,
  'sol1-222': S222,
  'sol1-sum': Sum,
  skip: Skip,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: one big cube, red top, white front, blue right, and a turn arrow. No answer, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: PR }}>Red +</span>, 'White +', <span key="c" style={{ color: PB }}>Blue = ?</span>]}>
    <svg width={680} height={640} viewBox="0 0 680 640" style={{ overflow: 'visible' }}>
      <CubeG x={0} y={225} s={360} start={-100} paint={{ top: PR, front: PW, right: PB }} sw={9} />
      <path d="M565 570 Q690 430 650 170" fill="none" stroke={VIO} strokeWidth={20} strokeLinecap="round" />
      <polygon points="650,112 604,178 692,178" fill={VIO} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
