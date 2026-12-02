import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-cube-neighbor-colors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const P = ['#3b82f6', '#facc15', '#f472b6', '#fb923c', '#94a3b8']; // paint P1..P5
const TEAL = '#0cc281';
const PUR = '#7b61ff';
const AMBR = '#f59e0b';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (words.json tokens, hyphenated numbers are one token) in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ').filter(Boolean);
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are 52 px text. */
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; beat?: number }> = ({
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

const Dot: React.FC<{ x: number; y: number; r?: number; c: string; start?: number; end?: number }> = ({ x, y, r = 28, c, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c, boxShadow: '0 3px 10px rgba(30,40,80,0.2)', transform: `scale(${Math.min(1, pop(f, start))})` }} />;
};
const InDot: React.FC<{ c: string }> = ({ c }) => <span style={{ display: 'inline-block', width: 44, height: 44, borderRadius: '50%', background: c, boxShadow: '0 2px 6px rgba(30,40,80,0.25)' }} />;

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; glow?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: glow ? `0 0 28px ${color}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number; bg?: boolean }> = ({ x, y, r = 40, start, end = INF, w = 14, bg = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        {bg && <circle r={r * 1.05} fill="#fff" stroke={RED} strokeWidth={5} />}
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

// ---------- the cube (oblique view) ----------
type Face = 'top' | 'front' | 'right' | 'bottom' | 'back' | 'left';
type Paint = Partial<Record<Face, [string, number]>>;
const POLY: Record<Face, [number, number][]> = {
  top: [[660, 420], [960, 420], [1110, 310], [810, 310]],
  front: [[660, 420], [960, 420], [960, 720], [660, 720]],
  right: [[960, 420], [1110, 310], [1110, 610], [960, 720]],
  bottom: [[660, 720], [960, 720], [1110, 610], [810, 610]],
  back: [[810, 310], [1110, 310], [1110, 610], [810, 610]],
  left: [[660, 420], [810, 310], [810, 610], [660, 720]],
};
const CEN: Record<Face, [number, number]> = { top: [885, 365], front: [810, 570], right: [1035, 515], bottom: [885, 665], back: [960, 460], left: [735, 515] };
const TAGP: Record<'bottom' | 'back' | 'left', { t: [number, number]; l: [number, number] }> = {
  bottom: { t: [800, 800], l: [800, 712] },
  back: { t: [1270, 250], l: [1102, 330] },
  left: { t: [545, 530], l: [668, 520] },
};
const cpt = (cx: number, cy: number, s: number, x: number, y: number): [number, number] => [cx + (x - 885) * s, cy + (y - 515) * s];

type TagSpec = { from: number; color?: string; bold?: boolean; to?: number };
const Cube: React.FC<{
  cx: number; cy: number; s: number; start?: number; end?: number; fill?: Paint; ring?: Partial<Record<Face, [string, number]>>;
  tags?: Partial<Record<'bottom' | 'back' | 'left', TagSpec>>; labels?: Partial<Record<'top' | 'front' | 'right', number>>; shade?: Partial<Record<Face, number>>; sw?: number;
}> = ({ cx, cy, s, start = 0, end = INF, fill = {}, ring = {}, tags = {}, labels = {}, shade = {}, sw = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const pts = (face: Face) => POLY[face].map(([x, y]) => cpt(cx, cy, s, x, y).join(',')).join(' ');
  const H = cpt(cx, cy, s, 810, 610);
  const hid: [number, number][] = [[660, 720], [1110, 610], [810, 310]];
  return (
    <Svg>
      <g opacity={o}>
        {hid.map(([x, y], i) => {
          const q = cpt(cx, cy, s, x, y);
          return <line key={i} x1={H[0]} y1={H[1]} x2={q[0]} y2={q[1]} stroke="#9aa3b5" strokeWidth={4} strokeDasharray="12 9" />;
        })}
        {(['top', 'front', 'right'] as Face[]).map((fc) => (
          <g key={fc}>
            <polygon points={pts(fc)} fill="#fff" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
            {fill[fc] && <polygon points={pts(fc)} fill={fill[fc]![0]} opacity={ease(f, fill[fc]![1], 8)} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />}
            {shade[fc] !== undefined && <polygon points={pts(fc)} fill={AMB} opacity={0.35 * ease(f, shade[fc]!, 8)} />}
            {ring[fc] && <polygon points={pts(fc)} fill="none" stroke={ring[fc]![0]} strokeWidth={sw + 7} opacity={ease(f, ring[fc]![1], 8)} strokeLinejoin="round" />}
          </g>
        ))}
        {(Object.keys(labels) as ('top' | 'front' | 'right')[]).map((fc) => {
          const [x, y] = cpt(cx, cy, s, CEN[fc][0], CEN[fc][1]);
          return <text key={fc} x={x} y={y} fontSize={48} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="middle" opacity={ease(f, labels[fc]!, 8)} style={{ paintOrder: 'stroke', stroke: 'rgba(255,255,255,0.8)', strokeWidth: 8 }}>{fc}</text>;
        })}
        {(Object.keys(tags) as ('bottom' | 'back' | 'left')[]).map((fc) => {
          const sp = tags[fc]!;
          if (f < sp.from || f >= (sp.to ?? INF)) return null;
          const [tx, ty] = cpt(cx, cy, s, TAGP[fc].t[0], TAGP[fc].t[1]);
          const [lx, ly] = cpt(cx, cy, s, TAGP[fc].l[0], TAGP[fc].l[1]);
          const col = sp.color ?? '#7d8699';
          const a = ease(f, sp.from, 8);
          return (
            <g key={fc} opacity={a}>
              <line x1={tx + ((lx - tx) / Math.hypot(lx - tx, ly - ty)) * (fc === 'bottom' ? 0 : 64)} y1={ty + ((ly - ty) / Math.hypot(lx - tx, ly - ty)) * (fc === 'bottom' ? 0 : 64)} x2={lx} y2={ly} stroke={col} strokeWidth={sp.bold ? 6 : 4} />
              <circle cx={lx} cy={ly} r={9} fill="#fff" stroke={col} strokeWidth={4} />
              <text x={tx} y={ty + (fc === 'bottom' ? 30 : 0)} fontSize={48} fontWeight={sp.bold ? 900 : 700} fill={col} textAnchor="middle" dominantBaseline="middle">{fc}</text>
            </g>
          );
        })}
      </g>
    </Svg>
  );
};

// ---------- the net (cross) ----------
const NETPOS: Record<Face, [number, number]> = { left: [0, 1], front: [1, 1], right: [2, 1], back: [3, 1], top: [1, 0], bottom: [1, 2] };
const PAIRC: Record<Face, string> = { top: TEAL, bottom: TEAL, front: PUR, back: PUR, left: AMBR, right: AMBR };
const FACES: Face[] = ['top', 'bottom', 'front', 'back', 'left', 'right'];
const pairRing = (tb: number, fb: number, lr: number): Partial<Record<Face, [string, number]>> => ({
  top: [TEAL, tb], bottom: [TEAL, tb], front: [PUR, fb], back: [PUR, fb], left: [AMBR, lr], right: [AMBR, lr],
});
const Net: React.FC<{
  x: number; y: number; u: number; start?: number; end?: number; fill?: Paint; ring?: Partial<Record<Face, [string, number]>>; glow?: Partial<Record<Face, number>>; empty?: Partial<Record<Face, number>>; sw?: number;
}> = ({ x, y, u, start = 0, end = INF, fill = {}, ring = {}, glow = {}, empty = {}, sw = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <Svg>
      <g opacity={o}>
        {FACES.map((fc) => {
          const [c, r] = NETPOS[fc];
          const X = x + c * u, Y = y + r * u;
          return (
            <g key={fc}>
              <rect x={X} y={Y} width={u} height={u} fill="#fff" stroke="#b9bfce" strokeWidth={sw} />
              {fill[fc] && <rect x={X} y={Y} width={u} height={u} fill={fill[fc]![0]} opacity={ease(f, fill[fc]![1], 8)} stroke="#b9bfce" strokeWidth={sw} />}
              {glow[fc] !== undefined && <rect x={X} y={Y} width={u} height={u} fill={AMB} opacity={0.4 * ease(f, glow[fc]!, 8)} />}
              {empty[fc] !== undefined && <rect x={X + 4} y={Y + 4} width={u - 8} height={u - 8} fill="none" stroke={AMBR} strokeWidth={Math.max(6, u / 14)} strokeDasharray="14 8" opacity={ease(f, empty[fc]!, 8)} />}
              {ring[fc] && <rect x={X + 4} y={Y + 4} width={u - 8} height={u - 8} fill="none" stroke={ring[fc]![0]} strokeWidth={Math.max(6, u / 12)} opacity={ease(f, ring[fc]![1], 8)} />}
            </g>
          );
        })}
      </g>
    </Svg>
  );
};
const nc = (x: number, y: number, u: number, fc: Face): [number, number] => [x + NETPOS[fc][0] * u + u / 2, y + NETPOS[fc][1] * u + u / 2];

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 150, w, sz = 50, m = [INF, INF, INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A cube sits on a table and {mk(m[0], 'does not move')}, so each of its {mk(m[1], '6 faces')} has a {mk(m[2], 'fixed place')}. Each face is painted {mk(m[3], 'one of 4 colors')}. {mk(m[4], 'Faces that share an edge must be different colors')}. {mk(m[5], 'Not every color has to be used')}. How many ways can the cube be painted?
    </div>
  );
};
const CHOICES = ['72', '96', '144', '192', '216'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; redAt?: number; redIdx?: number; dimOthers?: boolean; end?: number }> = ({
  x, y, size = 52, pulses = [], greenAt = INF, start = 0, redAt = INF, redIdx = -1, dimOthers = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = i === redIdx && f >= redAt;
        const gp = green ? pop(f, greenAt) : 1;
        const dim = dimOthers && i !== redIdx && !green ? 0.35 : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: dim, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green || red ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Swatches: React.FC<{ x: number; y: number; n: number; start: number; gap?: number; r?: number; horizontal?: boolean }> = ({ x, y, n, start, gap = 120, r = 44, horizontal = false }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Dot key={i} x={horizontal ? x + i * gap : x} y={horizontal ? y : y + i * gap} r={r} c={P[i]} start={start + i * 3} />
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTop = wf(scene, 0, 'no');
  const tTry = wf(scene, 0, 'touching');
  const tFront = wf(scene, 0, 'match');
  const q = wf(scene, 0, 'how');
  const cx = 700, cy = 470, s = 1.15;
  const e = cpt(cx, cy, s, 810, 420);
  return (
    <>
      <Cube cx={cx} cy={cy} s={s} fill={{ top: [P[0], tTop], front: f < tFront ? [P[0], tTry] : [P[1], tFront] }} />
      <XMark x={e[0]} y={e[1]} r={46} start={tTry + 6} end={tFront + 4} />
      <Swatches x={1240} y={280} n={4} start={4} gap={125} r={50} />
      <div style={{ position: 'absolute', left: 1440, top: 400, opacity: ease(f, q, 10), transform: `scale(${0.8 + 0.2 * ease(f, q, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '0 56px', fontSize: 150, fontWeight: 900, color: VIO, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cx = 700 - 280 * k, cy = 470 - 0 * k, s = 1.15 - 0.45 * k;
  const pulses = [wf(scene, 3, 'seventy-two'), wf(scene, 3, 'ninety-six'), wf(scene, 3, 'one', 0, 0, 0), wf(scene, 3, 'one', 0, 0, 1), wf(scene, 3, 'two')];
  const m = [wf(scene, 1, 'sits'), wf(scene, 1, 'six'), wf(scene, 1, 'fixed'), wf(scene, 2, 'one'), wf(scene, 2, 'faces'), wf(scene, 2, 'colors', 0, 0, 1)];
  return (
    <>
      <Cube cx={cx} cy={cy} s={s} />
      <Win from={0}>
        <Swatches x={250} y={720} n={4} start={30} gap={100} r={34} horizontal />
      </Win>
      <QCard x={780} y={150} w={1080} sz={48} m={m} />
      <ChoiceRow x={780} y={690} size={50} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Turn: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x - 90, top: y - 90, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={180} height={180} viewBox="-90 -90 180 180">
      <path d="M 0 -62 A 62 62 0 1 1 -55 28" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M -10 -86 L 14 -62 L -10 -38" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <g stroke={RED} strokeWidth={14} strokeLinecap="round" transform={`scale(${Math.min(1.1, pop(f, start + 8))})`}>
        <line x1={-40} y1={-40} x2={40} y2={40} />
        <line x1={40} y1={-40} x2={-40} y2={40} />
      </g>
    </svg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const two = wf(scene, 0, 'paint');
  const g = [wf(scene, 1, 'touches'), wf(scene, 1, 'touches', 0, 14), wf(scene, 1, 'touches', 0, 28), wf(scene, 1, 'touches', 0, 42)];
  const cx2 = 560, cy2 = 450, s2 = 0.95;
  return (
    <>
      {/* L1 */}
      <Cube cx={960} cy={460} s={0.95} end={two} fill={{ top: [P[0], 0], front: [P[1], 0], right: [P[2], 0] }} />
      <Turn x={1420} y={460} start={wf(scene, 0, 'never')} end={two} />
      <Label x={1420} y={570} center start={wf(scene, 0, 'never')} end={two} size={52} color={RED}>no turning</Label>
      <Cube cx={560} cy={440} s={0.7} start={two} end={L2} fill={{ top: [P[0], 0], front: [P[1], 0], right: [P[2], 0] }} />
      <Cube cx={1360} cy={440} s={0.7} start={two + 6} end={L2} fill={{ top: [P[0], 0], front: [P[1], 0], right: [P[3], two + 10] }} />
      <Label x={960} y={410} center start={wf(scene, 0, 'differ')} end={L2} size={56} color={VIO}>different!</Label>
      <Label x={960} y={720} center start={wf(scene, 0, 'count')} end={L2} size={52} color={C.muted}>one face differs, so it counts</Label>
      {/* L2 */}
      <GlowTags scene={scene} cx={cx2} cy={cy2} s={s2} L2={L2} g={g} />
      <Cube cx={cx2} cy={cy2} s={s2} start={L2}
        ring={{ front: [VIO, L2 + 4] }}
        shade={{ top: g[0], right: g[1] }}
        tags={{ bottom: { from: L2 }, left: { from: L2 }, back: { from: L2 } }} />
      <Chip x={1180} y={230} start={wf(scene, 1, 'four')} color={VIO} soft size={54}>4 neighbors</Chip>
      <Label x={1180} y={470} start={wf(scene, 1, 'opposite')} size={52} color={C.muted} w={640}>the back face is opposite: it doesn't touch</Label>
    </>
  );
};
/** Glow of the two hidden neighbours (bottom, left) and the grey back tag in the asked scene. */
const GlowTags: React.FC<{ scene: Scene; cx: number; cy: number; s: number; L2: number; g: number[] }> = ({ scene, cx, cy, s, L2, g }) => {
  const f = useCurrentFrame();
  if (f < L2) return null;
  const [bx, by] = cpt(cx, cy, s, TAGP.bottom.t[0], TAGP.bottom.t[1]);
  const [lx, ly] = cpt(cx, cy, s, TAGP.left.t[0], TAGP.left.t[1]);
  const [kx, ky] = cpt(cx, cy, s, TAGP.back.t[0], TAGP.back.t[1]);
  const gl = (t: number) => ease(f, t, 8);
  const tb = wf(scene, 1, 'opposite');
  return (
    <Svg>
      <ellipse cx={bx} cy={by + 30} rx={90} ry={34} fill={AMB} opacity={0.45 * gl(g[2])} />
      <ellipse cx={lx} cy={ly} rx={70} ry={34} fill={AMB} opacity={0.45 * gl(g[3])} />
      <ellipse cx={kx} cy={ky} rx={70} ry={34} fill="#9aa3b5" opacity={0.35 * gl(tb)} />
    </Svg>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1010} sz={48} />
    <ChoiceRow x={60} y={730} size={50} />
    <Cube cx={1250} cy={400} s={0.62} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: pairs ----------
const NX = 520, NY = 300, NU = 130;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const tb = wf(scene, 0, 'top'), fb = wf(scene, 0, 'front'), lr = wf(scene, 0, 'left');
  const f1 = nc(NX, NY, NU, 'front');
  const t1 = nc(NX, NY, NU, 'top');
  const b1 = nc(NX, NY, NU, 'bottom');
  void f;
  return (
    <>
      <Net x={NX} y={NY} u={NU} ring={pairRing(tb, fb, lr)} glow={{ front: wf(scene, 1, 'each'), top: wf(scene, 1, 'both'), bottom: wf(scene, 1, 'both') }} />
      <Win from={0} to={L2}>
        <Label x={1100} y={190} start={wf(scene, 0, 'only')} size={54} w={760}>Only opposite faces may match</Label>
        <Chip x={1100} y={400} start={tb} color={TEAL} soft size={52}>top – bottom</Chip>
        <Chip x={1100} y={500} start={fb} color={PUR} soft size={52}>front – back</Chip>
        <Chip x={1100} y={600} start={lr} color={AMBR} soft size={52}>left – right</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={1100} y={190} start={wf(scene, 1, 'never')} size={54} w={760}>Two pairs never share a color</Label>
        <Label x={1100} y={380} start={wf(scene, 1, 'each')} size={52} w={760} color={C.muted}>front touches both top and bottom</Label>
      </Win>
      <Svg>
        <g opacity={ease(f, wf(scene, 1, 'both'), 8) * (1 - ease(f, L3 - 7, 7))}>
          <line x1={f1[0]} y1={f1[1] - 40} x2={t1[0]} y2={t1[1] + 36} stroke={RED} strokeWidth={8} markerEnd="none" />
          <line x1={f1[0]} y1={f1[1] + 40} x2={b1[0]} y2={b1[1] - 36} stroke={RED} strokeWidth={8} />
          <polygon points={`${t1[0] - 14},${t1[1] + 52} ${t1[0] + 14},${t1[1] + 52} ${t1[0]},${t1[1] + 28}`} fill={RED} />
          <polygon points={`${b1[0] - 14},${b1[1] - 52} ${b1[0] + 14},${b1[1] - 52} ${b1[0]},${b1[1] - 28}`} fill={RED} />
        </g>
        <path d="M 1040 565 C 1040 780 520 780 520 565" fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, wf(scene, 1, 'touches'), 10) * (1 - ease(f, L3 - 7, 7))} />
      </Svg>
      <Label x={780} y={745} center start={wf(scene, 1, 'touches')} end={L3} size={48} color={C.muted}>back and left meet when folded</Label>
      <Win from={L3} to={L4}>
        <Chip x={1100} y={190} start={wf(scene, 2, 'matched')} color={TEAL} soft size={50}><InDot c={P[0]} /> matched pair: 1 color</Chip>
        <Chip x={1100} y={310} start={wf(scene, 2, 'split')} color={PUR} soft size={50}><InDot c={P[0]} /><InDot c={P[1]} /> split pair: 2 colors</Chip>
        <Chip x={1100} y={450} start={wf(scene, 2, 'four')} color={VIO} size={54}>4 colors to spend</Chip>
        <Swatches x={1160} y={600} n={4} start={wf(scene, 2, 'four', 0, 8)} gap={120} r={44} horizontal />
      </Win>
      <Win from={L4} to={L5}>
        <Chip x={1100} y={190} start={wf(scene, 3, 'three')} color={VIO} soft size={50}>3 split</Chip>
        <EqRow x={1340} y={185} parts={[[T`2+2+2=`, wf(scene, 3, 'split')], [T`6`, wf(scene, 3, 'six')]]} />
        <Chip x={1340} y={275} start={wf(scene, 3, 'colors')} color={RED} size={52}>{'more than 4 colors'}</Chip>
        <Chip x={1100} y={420} start={wf(scene, 3, 'two', 0, 0, 0)} color={VIO} soft size={50}>2 split</Chip>
        <EqRow x={1340} y={415} parts={[[T`2+2+1=`, wf(scene, 3, 'two', 0, 0, 1)], [T`5`, wf(scene, 3, 'five')]]} />
        <Chip x={1340} y={505} start={wf(scene, 3, 'too')} color={RED} size={52}>{'more than 4 colors'}</Chip>
        <Label x={1100} y={640} start={wf(scene, 3, 'too')} size={56} color={RED}>Too many!</Label>
      </Win>
      <Win from={L5} to={INF}>
        <Card x={1100} y={220} w={760} h={190} start={wf(scene, 4, 'all')} color={TEAL} />
        <Label x={1140} y={238} start={wf(scene, 4, 'all')} size={52} color={TEAL}>Case 1</Label>
        <Label x={1140} y={312} start={wf(scene, 4, 'all')} size={52}>all 3 pairs match</Label>
        <Card x={1100} y={450} w={760} h={190} start={wf(scene, 4, 'exactly')} color={PUR} />
        <Label x={1140} y={468} start={wf(scene, 4, 'exactly')} size={52} color={PUR}>Case 2</Label>
        <Label x={1140} y={542} start={wf(scene, 4, 'exactly')} size={52}>exactly 1 pair splits</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: cases ----------
const CasesCards: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Card x={1090} y={160} w={780} h={230} start={0} color={TEAL} />
    <Label x={1130} y={176} start={0} size={52} color={TEAL}>Case 1: all pairs match</Label>
    <Card x={1090} y={410} w={780} h={420} start={wf(scene, 2, 'case')} color={PUR} />
    <Label x={1130} y={426} start={wf(scene, 2, 'case')} size={52} color={PUR}>Case 2: one pair splits</Label>
  </>
);
const Cases: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const mini = (k: number, c: number) => ({ x: 1130 + k * 230, y: 490, u: 52, start: c });
  const m = [wf(scene, 2, 'three'), wf(scene, 2, 'ways'), wf(scene, 2, 'choose')];
  const rings: Partial<Record<Face, [string, number]>>[] = [
    { top: [TEAL, 0], bottom: [TEAL, 0] },
    { front: [PUR, 0], back: [PUR, 0] },
    { left: [AMBR, 0], right: [AMBR, 0] },
  ];
  const l1 = wf(scene, 0, 'four', 0, 0, 0);
  const caseNet = (start: number, end: number) => ({ start, end });
  void caseNet;
  return (
    <>
      <CasesCards scene={scene} />
      {/* L1-L2: case 1 painted */}
      <Net x={NX} y={NY} u={NU} end={L3}
        ring={pairRing(0, 0, 0)}
        fill={{ top: [P[0], wf(scene, 0, 'top')], bottom: [P[0], wf(scene, 0, 'top')], front: [P[1], wf(scene, 0, 'front')], back: [P[1], wf(scene, 0, 'front')], left: [P[2], wf(scene, 0, 'sides')], right: [P[2], wf(scene, 0, 'sides')] }} />
      <Label x={715} y={230} center start={l1} end={L3} size={50} color={VIO}>4 choices</Label>
      <Label x={975} y={372} center start={wf(scene, 0, 'three')} end={L3} size={56} color={VIO}>3</Label>
      <Label x={585} y={372} center start={wf(scene, 0, 'two')} end={L3} size={56} color={VIO}>2</Label>
      <EqRow x={1130} y={250} parts={[[T`4 \times 3 \times 2 =`, wf(scene, 1, 'four')], [T`24`, wf(scene, 1, 'twenty-four')]]} />
      {/* L3: three mini nets */}
      <Win from={L3} to={L4}>
        {rings.map((r, k) => (
          <Net key={k} {...mini(k, m[k])} ring={Object.fromEntries(Object.entries(r).map(([fc, v]) => [fc, [v![0], m[k] + 6]])) as Partial<Record<Face, [string, number]>>} />
        ))}
        <Label x={1130} y={700} start={m[0]} size={54} color={VIO}>3 ways to pick the pair</Label>
      </Win>
      {/* L4-L6: left/right split */}
      <Net x={NX} y={NY} u={NU} start={L4}
        fill={{ top: [P[0], wf(scene, 3, 'four', 0, 0, 0)], bottom: [P[0], wf(scene, 3, 'four', 0, 0, 0)], front: [P[1], wf(scene, 3, 'three')], back: [P[1], wf(scene, 3, 'three')], left: [P[2], wf(scene, 4, 'one')], right: [P[3], wf(scene, 4, 'last')] }}
        empty={{ left: L4 + 6, right: L4 + 6 }} />
      <Label x={715} y={230} center start={wf(scene, 3, 'four', 0, 0, 0)} end={L5} size={56} color={VIO}>4</Label>
      <Label x={975} y={372} center start={wf(scene, 3, 'three')} end={L5} size={56} color={VIO}>3</Label>
      <Label x={545} y={580} center start={wf(scene, 4, 'two')} end={L6} size={50} color={VIO}>2 left</Label>
      <Label x={790} y={580} start={wf(scene, 4, 'last')} end={L6} size={50} color={VIO}>last one</Label>
      <Label x={780} y={745} center start={wf(scene, 3, 'right')} end={L5} size={50} color={AMBR}>left and right split</Label>
      <EqRow x={1130} y={500} end={INF} parts={[[T`4 \times 3 \times 2 \times 1 =`, wf(scene, 5, 'four')], [T`24`, wf(scene, 5, 'twenty-four')]]} />
      <Label x={1130} y={580} start={wf(scene, 5, 'each')} size={50} color={C.muted}>for each split pair</Label>
      <EqRow x={1130} y={670} parts={[[T`3 \times 24 =`, wf(scene, 5, 'three')], [T`72`, wf(scene, 5, 'seventy-two')]]} />
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <EqRow x={960} y={230} center size={110} parts={[[T`24`, wf(scene, 0, 'twenty-four')], [T`+`, wf(scene, 0, 'plus')], [T`72`, wf(scene, 0, 'seventy-two')], [T`=`, wf(scene, 0, 'makes')], [T`96`, L2 + 2]]} lastColor={OK} beat={end} />
      <ChoiceRow x={560} y={560} size={60} greenAt={wf(scene, 1, 'choice')} start={L2 - 20} />
      <Confetti x={960} y={330} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const S2X = 440, S2Y = 450, S2S = 0.95;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const near = cpt(S2X, S2Y, S2S, 960, 420);
  const far = cpt(S2X, S2Y, S2S, 810, 610);
  const nearOn = wf(scene, 0, 'corner');
  const tOn = wf(scene, 0, 'top'), fOn = wf(scene, 0, 'front'), rOn = wf(scene, 0, 'right');
  const pTop = wf(scene, 1, 'three', 0, 4), pFr = wf(scene, 1, 'touch'), pRt = wf(scene, 1, 'each');
  const farOn = wf(scene, 2, 'corner');
  const hw = ease(f, farOn, 8) * (1 - ease(f, L8 - 7, 7));
  const tg = (c: number): TagSpec => ({ from: c, color: f >= c ? VIO : undefined, bold: f >= c });
  const bT = wf(scene, 2, 'bottom'), kT = wf(scene, 2, 'back'), lT = wf(scene, 2, 'left');
  const cTop = cpt(S2X, S2Y, S2S, CEN.top[0], CEN.top[1]);
  const cFr = cpt(S2X, S2Y, S2S, CEN.front[0], CEN.front[1]);
  const cRt = cpt(S2X, S2Y, S2S, CEN.right[0], CEN.right[1]);
  const bTag = cpt(S2X, S2Y, S2S, TAGP.bottom.t[0], TAGP.bottom.t[1]);
  const arrowOn = wf(scene, 2, 'two', 0, 0, 0);
  const oppOn = wf(scene, 2, 'opposite');
  const netFill = (cls: 'none' | 'bottom' | 'back' | 'left'): Paint => ({
    top: [P[0], 0], front: [P[1], 0], right: [P[2], 0],
    bottom: [cls === 'bottom' ? P[3] : P[0], 0], back: [cls === 'back' ? P[3] : P[1], 0], left: [cls === 'left' ? P[3] : P[2], 0],
  });
  const opts: ['bottom' | 'back' | 'left', number, number, number][] = [['bottom', wf(scene, 3, 'copy'), 0, 0], ['back', wf(scene, 3, 'copy', 0, 14), 1, 0], ['left', wf(scene, 3, 'copy', 0, 28), 2, 0]];
  const kinds: ('none' | 'bottom' | 'back' | 'left')[] = ['none', 'bottom', 'back', 'left'];
  const kW = [wf(scene, 5, 'none'), wf(scene, 5, 'bottom'), wf(scene, 5, 'back'), wf(scene, 5, 'left')];
  return (
    <>
      <Cube cx={S2X} cy={S2Y} s={S2S} end={INF}
        fill={{ top: [P[0], pTop], front: [P[1], pFr], right: [P[2], pRt] }}
        ring={{ top: [INK, tOn], front: [INK, fOn], right: [INK, rOn] }}
        labels={{ top: tOn, front: fOn, right: rOn }}
        tags={{ bottom: tg(bT), back: tg(kT), left: tg(lT) }} />
      <Svg>
        <circle cx={near[0]} cy={near[1]} r={20} fill={AMB} opacity={ease(f, nearOn, 8) * (1 - ease(f, L3 - 7, 7))} stroke="#fff" strokeWidth={4} />
        <polygon points={POLY.front.map(([x, y]) => cpt(S2X, S2Y, S2S, x, y).join(',')).join(' ')} fill="#fff" opacity={0.45 * hw} />
        {[[660, 720], [1110, 610], [810, 310]].map(([x, y], i) => { const q = cpt(S2X, S2Y, S2S, x, y); return <line key={i} x1={far[0]} y1={far[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={5} strokeDasharray="12 8" opacity={0.85 * hw} />; })}
        <circle cx={far[0]} cy={far[1]} r={22} fill={VIO} opacity={ease(f, farOn, 8) * (1 - ease(f, L8 - 7, 7))} stroke="#fff" strokeWidth={4} />
        <g opacity={ease(f, arrowOn, 8) * (1 - ease(f, L4 - 7, 7))} stroke={VIO} strokeWidth={7} fill="none">
          <path d={`M ${bTag[0]} ${bTag[1] - 40} L ${cFr[0]} ${cFr[1] + 50}`} />
          <path d={`M ${bTag[0] + 50} ${bTag[1] - 30} L ${cRt[0] - 20} ${cRt[1] + 60}`} />
        </g>
        <g opacity={ease(f, oppOn, 8) * (1 - ease(f, L4 - 7, 7))}>
          <path d={`M ${bTag[0] + 70} ${bTag[1] + 6} C 800 700 820 420 ${cTop[0]} ${cTop[1]}`} fill="none" stroke="#9aa3b5" strokeWidth={6} strokeDasharray="12 9" />
        </g>
      </Svg>
      <Label x={770} y={640} start={oppOn} end={L4} size={48} color={C.muted}>opposite</Label>
      {/* right column */}
      <Win from={L2} to={L8}>
        <Chip x={1020} y={170} start={wf(scene, 1, 'three', 0, 0, 1)} end={L3} color={VIO} soft size={52}>3 different colors</Chip>
        <EqRow x={1020} y={255} parts={[[T`4 \times 3 \times 2 =`, wf(scene, 1, 'four')], [T`24`, wf(scene, 1, 'twenty-four')]]} />
      </Win>
      <Win from={L3} to={L5}>
        <Chip x={1020} y={380} start={wf(scene, 3, 'two')} color={VIO} soft size={52}>2 options each</Chip>
      </Win>
      <Win from={L4} to={L5}>
        {opts.map(([name, c, k]) => (
          <div key={name}>
            <Label x={1020} y={470 + k * 100} start={c} size={52}>{name}:</Label>
            <Dot x={1290} y={495 + k * 100} r={34} c={P[k]} start={c} />
            <Label x={1350} y={470 + k * 100} start={c} size={52} color={C.muted}>or</Label>
            <Dot x={1470} y={495 + k * 100} r={34} c={P[3]} start={c + 4} />
          </div>
        ))}
        <Label x={1530} y={470} start={wf(scene, 3, 'spare')} size={52} color={AMBR}>spare</Label>
        <Label x={1530} y={570} start={wf(scene, 3, 'spare')} size={52} color={AMBR}>spare</Label>
        <Label x={1530} y={670} start={wf(scene, 3, 'spare')} size={52} color={AMBR}>spare</Label>
      </Win>
      {/* L5: the clash */}
      <Win from={L5} to={L6}>
        <Label x={1020} y={360} start={wf(scene, 4, 'meet')} size={52} color={C.muted}>the far faces touch</Label>
        <div style={{ position: 'absolute', left: 1090, top: 470, width: 150, height: 150, background: P[3], border: `6px solid ${INK}`, boxSizing: 'border-box', borderRadius: 14 }} />
        <div style={{ position: 'absolute', left: 1290, top: 470, width: 150, height: 150, background: P[3], border: `6px solid ${INK}`, boxSizing: 'border-box', borderRadius: 14 }} />
        <Label x={1165} y={630} center start={wf(scene, 4, 'meet')} size={48}>bottom</Label>
        <Label x={1365} y={630} center start={wf(scene, 4, 'meet')} size={48}>back</Label>
        <XMark x={1265} y={545} r={44} start={wf(scene, 4, 'too')} />
        <Chip x={1020} y={710} start={wf(scene, 4, 'at', 0, 0, 1)} color={RED} size={52}>at most one spare</Chip>
      </Win>
      {/* L6: four mini nets */}
      <Win from={L6} to={L8}>
        {kinds.map((k, i) => (
          <div key={k}>
            <Net x={1010 + i * 215} y={390} u={50} start={kW[i]} fill={netFill(k)} sw={3} />
            <Label x={1010 + i * 215 + 100} y={570} center start={kW[i]} size={50}>{k}</Label>
          </div>
        ))}
        <Chip x={1450} y={660} center start={wf(scene, 5, 'four')} color={VIO} size={58}>4 ways</Chip>
        <Label x={1020} y={175} start={wf(scene, 5, 'either')} size={52} color={C.muted}>who takes the spare color?</Label>
      </Win>
      <Win from={L7} to={L8}>
        <EqRow x={1020} y={745} parts={[[T`24 \times 4 =`, wf(scene, 6, 'twenty-four')], [T`96`, wf(scene, 6, 'ninety-six')]]} lastColor={OK} beat={wf(scene, 6, 'ninety-six')} />
      </Win>
      <Win from={L8} to={INF}>
        <Chip x={1020} y={290} start={wf(scene, 7, 'when')} color={VIO} size={58}>When to use it</Chip>
        <Label x={1020} y={420} start={wf(scene, 7, 'faces')} size={56} w={820}>Faces meet at corners</Label>
        <Label x={1020} y={560} start={wf(scene, 7, 'paint')} size={56} w={820} color={GRN}>Paint one corner, then the rest</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L2 = L(1), L3 = L(2), L4 = L(3), L5 = L(4), L6 = L(5), L7 = L(6);
  const idx = f < L2 ? 0 : f < L4 ? 3 : f < L7 ? 2 : 4;
  const redAt = idx === 0 ? 0 : idx === 3 ? L2 : idx === 2 ? L4 : L7;
  const cardAt = wf(scene, 0, 'only');
  const netX = 220, netY = 380, netU = 110;
  const fly = ease(f, wf(scene, 5, 'those'), 24);
  const nX = netX + (1130 - netX) * fly, nY = netY + (435 - netY) * fly, nU = netU - 40 * fly;
  const sameAt = wf(scene, 4, 'same');
  return (
    <>
      <ChoiceRow x={60} y={150} size={54} redIdx={idx} redAt={redAt - 1} dimOthers />
      <XMark x={874} y={162} r={26} w={9} bg start={wf(scene, 2, 'clash') + 8} end={L4} />
      <XMark x={644} y={162} r={26} w={9} bg start={wf(scene, 5, 'again') + 8} end={L7} />
      <XMark x={1090} y={162} r={26} w={9} bg start={wf(scene, 6, 'top')} />
      {/* L1: A 72 */}
      <Win from={0} to={L2}>
        <Card x={140} y={330} w={720} h={330} start={cardAt} color={RED} glow />
        <Label x={180} y={350} start={cardAt} size={52} color={RED}>Case 2: one pair splits</Label>
        <EqRow x={180} y={440} parts={[[T`72`, wf(scene, 0, 'seventy-two')]]} size={110} />
        <Label x={180} y={590} start={wf(scene, 0, 'counts')} size={50} color={C.muted}>only these</Label>
      </Win>
      <SlideCard scene={scene} L2={L2} />
      {/* L2-L3: D 192 */}
      <Win from={L2} to={L4}>
        <EqRow x={140} y={330} parts={[[T`24`, wf(scene, 1, 'twenty-four')], [T`{}\times 2`, wf(scene, 1, 'two', 0, 0, 1)], [T`{}\times 2`, wf(scene, 1, 'two', 0, 0, 2)], [T`{}\times 2 =`, wf(scene, 1, 'two', 0, 0, 3)], [T`192`, wf(scene, 1, 'two', 0, 12, 3)]]} />
        <Label x={140} y={430} start={wf(scene, 1, 'each')} size={50} color={C.muted}>2 options for each far face</Label>
      </Win>
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 300, top: 530, width: 150, height: 150, background: P[3], border: `6px solid ${INK}`, boxSizing: 'border-box', borderRadius: 14 }} />
        <div style={{ position: 'absolute', left: 500, top: 530, width: 150, height: 150, background: P[3], border: `6px solid ${INK}`, boxSizing: 'border-box', borderRadius: 14 }} />
        <Label x={375} y={690} center start={wf(scene, 2, 'two')} size={48}>bottom</Label>
        <Label x={575} y={690} center start={wf(scene, 2, 'two')} size={48}>back</Label>
        <XMark x={475} y={605} r={44} start={wf(scene, 2, 'clash')} />
        <Label x={760} y={575} start={wf(scene, 2, 'both')} size={52} color={RED}>both spare: clash!</Label>
      </Win>
      {/* L4-L6: C 144 */}
      <Win from={L4} to={L7}>
        <Win from={L6} to={INF}>
          <Card x={1050} y={330} w={800} h={430} start={L6} color={TEAL} />
          <Label x={1090} y={344} start={L6} size={52} color={TEAL}>Case 1: all pairs match</Label>
          <Chip x={1090} y={660} start={wf(scene, 5, 'again')} color={RED} size={52}>counted again</Chip>
        </Win>
        <Net x={nX} y={nY} u={nU} start={L4}
          fill={{
            top: [P[0], 0], bottom: [P[0], 0], front: [P[1], 0], back: [P[1], 0],
            left: [P[2], sameAt], right: [P[2], sameAt],
          }}
          empty={{ left: L4 + 4, right: L4 + 4 }} end={INF} />
        <Win from={L4} to={L5}>
          {[0, 1].map((k) => (
            <div key={k}>
              <Dot x={netX + 40 + k * 220} y={netY + 90 - 36} r={22} c={P[2]} start={wf(scene, 3, 'either') + k * 8} />
              <Dot x={netX + 40 + k * 220 + 46} y={netY + 90 - 36} r={22} c={P[3]} start={wf(scene, 3, 'either') + k * 8} />
            </div>
          ))}
          <Chip x={780} y={420} start={wf(scene, 3, 'each')} color={VIO} soft size={52}>left: 2 choices</Chip>
          <Chip x={780} y={530} start={wf(scene, 3, 'picked')} color={VIO} soft size={52}>right: 2 choices</Chip>
          <Label x={780} y={650} start={wf(scene, 3, 'on')} size={50} color={C.muted}>each on its own</Label>
        </Win>
        <Win from={L5} to={L6}>
          <EqRow x={720} y={400} parts={[[T`3 \times 4 \times 3 \times 2 \times 2 =`, wf(scene, 4, 'three')], [T`144`, wf(scene, 4, 'two', 0, 12, 1)]]} size={60} />
          <Label x={720} y={540} start={wf(scene, 4, 'if')} size={50} color={C.muted}>what if left = right?</Label>
          <Label x={720} y={640} start={wf(scene, 4, 'split')} size={54} color={RED}>same color: not split!</Label>
        </Win>
      </Win>
      {/* L7: E 216 */}
      <Win from={L7} to={INF}>
        <EqRow x={960} y={330} center size={110} parts={[[T`216`, wf(scene, 6, 'two', 0, 0, 0)], [T`>`, wf(scene, 6, 'too')], [T`192`, wf(scene, 6, 'one')]]} />
        <Chip x={960} y={500} center start={wf(scene, 6, 'too')} color={RED} size={56}>too many</Chip>
        <Chip x={960} y={620} center start={wf(scene, 6, 'each', 0, 4)} color={RED} soft size={52}>at most 2 options per far face</Chip>
      </Win>
    </>
  );
};
const SlideCard: React.FC<{ scene: Scene; L2: number }> = ({ scene, L2 }) => {
  const f = useCurrentFrame();
  if (f >= L2) return null;
  const a = wf(scene, 0, 'twenty-four');
  const p = ease(f, a - 10, 18);
  const x0 = 1000 + (1 - p) * 700;
  return (
    <>
      <Card x={x0} y={330} w={720} h={330} start={wf(scene, 0, 'leaves')} color={TEAL} />
      <Label x={x0 + 40} y={350} start={wf(scene, 0, 'leaves')} size={52} color={TEAL}>Case 1: all pairs match</Label>
      <EqRow x={x0 + 40} y={440} parts={[[T`24`, a]]} size={110} />
      <Chip x={x0 + 40} y={580} start={wf(scene, 0, 'out')} end={L2} color={RED} size={50}>left out!</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Cube cx={620} cy={480} s={1.0} />
    <Swatches x={1200} y={270} n={5} start={wf(scene, 0, 'five', 0, -20)} gap={110} r={46} />
    <Chip x={1330} y={290} start={wf(scene, 0, 'five')} color={VIO} size={60}>5 colors</Chip>
    <Label x={1330} y={500} start={wf(scene, 1, 'how')} size={64} color={GRN}>How many ways?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.36 }}>
      Same fixed cube, same rule, but each face gets one of <b>5</b> colors. How many ways can the cube be painted?
    </div>
    <Cube cx={1230} cy={400} s={0.62} />
    <Swatches x={120} y={700} n={5} start={0} gap={110} r={38} horizontal />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const BANDY = [165, 345, 525];
const Band: React.FC<{ k: number; start: number; title: string; color: string; sub?: React.ReactNode }> = ({ k, start, title, color, sub }) => (
  <>
    <Card x={60} y={BANDY[k]} w={1800} h={160} start={start} color={color} />
    <Label x={100} y={BANDY[k] + 10} start={start} size={52} color={color}>{title}</Label>
    {sub}
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const rowY = (k: number) => BANDY[k] + 54;
  return (
    <>
      <Chip x={60} y={175} start={0} end={w(1, 'all')} color={VIO} size={56}>5 colors: a new case!</Chip>
      <Band k={0} start={w(1, 'all')} title="All pairs match" color={TEAL} />
      <Band k={1} start={w(2, 'one')} title="One pair splits" color={PUR} />
      <Band k={2} start={w(0, 'two')} title="2 pairs split" color={AMBR}
        sub={<EqRow x={100} y={BANDY[2] + 76} size={60} parts={[[T`2+2+1=`, w(0, 'two', 0, 0, 1)], [T`5`, w(0, 'five', 0, 0, 1)]]} />} />
      <EqRow x={700} y={rowY(0)} parts={[[T`5 \times 4 \times 3 =`, w(1, 'five')], [T`60`, w(1, 'sixty')]]} />
      <EqRow x={700} y={rowY(1)} parts={[[T`3 \times 5 \times 4 \times 3 \times 2 =`, w(2, 'three')], [T`360`, w(2, 'three', 0, 0, 2)]]} />
      <EqRow x={700} y={rowY(2)} parts={[[T`3 \times 5 \times 4 \times 3 \times 2 \times 1 =`, w(3, 'three')], [T`360`, w(3, 'three', 0, 0, 2)]]} />
      <Label x={620} y={BANDY[1] + 3} start={w(2, 'times')} size={48} color={C.muted}>pairs: 5, 4 · split faces: 3, 2</Label>
      <Label x={620} y={BANDY[2] + 3} start={w(3, 'times')} size={48} color={C.muted}>matched pair: 5 · other four faces: 4, 3, 2, 1</Label>
      <EqRow x={560} y={712} size={72} parts={[[T`60`, w(4, 'sixty')], [T`+`, w(4, 'plus')], [T`360`, w(4, 'three')], [T`+`, w(4, 'plus', 0, 0, 1)], [T`360`, w(4, 'three', 0, 0, 1)], [T`=`, w(4, 'makes')]]} />
      <Chip x={1250} y={706} start={at(scene, 5, 0)} color={OK} size={90}>780</Chip>
      <Confetti x={1360} y={760} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Net x={200} y={290} u={130} ring={pairRing(0, 0, 0)} />
      <Label x={900} y={230} start={wf(scene, 0, 'only')} end={L2} size={60} w={900} weight={900}>Only opposite faces can match</Label>
      <Label x={900} y={420} start={wf(scene, 0, 'sort')} end={L2} size={56} w={900} color={GRN}>sort by which pairs match</Label>
      <Label x={900} y={230} start={wf(scene, 1, 'count')} end={L3 + 400} size={60} w={900} weight={900} color={GRN}>Multiply inside each case</Label>
      <Label x={900} y={420} start={wf(scene, 1, 'then')} end={L3 + 400} size={56} w={900}>then add the cases</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Have a colorful day!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-cases': Cases,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the painted cube with "?" on the hidden faces. No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 320, s = 1.0;
  const pts = (face: Face) => POLY[face].map(([x, y]) => cpt(cx, cy, s, x, y).join(',')).join(' ');
  const H = cpt(cx, cy, s, 810, 610);
  const hid: [number, number][] = [[660, 720], [1110, 610], [810, 310]];
  const fills: Record<string, string> = { top: P[0], front: P[1], right: P[2] };
  const qm: Record<string, [number, number]> = { bottom: [250, 590], back: [600, 70], left: [48, 340] };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Touching', 'Faces', <span key="m" style={{ color: RED }}>Differ!</span>]}>
      <div style={{ position: 'relative', width: 700, height: 640 }}>
        <svg width={700} height={640} viewBox="0 0 700 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          {hid.map(([x, y], i) => {
            const qq = cpt(cx, cy, s, x, y);
            return <line key={i} x1={H[0]} y1={H[1]} x2={qq[0]} y2={qq[1]} stroke="#9aa3b5" strokeWidth={6} strokeDasharray="14 10" />;
          })}
          {(['top', 'front', 'right'] as Face[]).map((fc) => (
            <polygon key={fc} points={pts(fc)} fill={fills[fc]} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          ))}
          {(['bottom', 'back', 'left'] as const).map((k) => {
            const [x, y] = qm[k];
            return <text key={k} x={x} y={y + 20} fontSize={96} fontWeight={900} fill={VIO} textAnchor="middle">?</text>;
          })}
        </svg>
        <div style={{ position: 'absolute', right: 4, top: 190, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {P.slice(0, 4).map((c, i) => (
            <div key={i} style={{ width: 84, height: 84, borderRadius: '50%', background: c, border: '5px solid #fff', boxShadow: '0 4px 14px rgba(30,40,80,0.25)' }} />
          ))}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
