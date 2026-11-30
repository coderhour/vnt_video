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

export const SLUG = '2026-11-29-loop-turnaround-runners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // Ann
const OK = C.green;
const VIO = C.violet; // Ben, chase waits
const AMB = C.amber; // head-on waits
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
void vc;
const W = (t: string) => <span>{t}</span>;

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.85, fontWeight: 800, color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the loop ----------
type G = { cx: number; cy: number; r: number; L: number };
const ang = (g: G, m: number) => ((-90 + (360 * m) / g.L) * Math.PI) / 180;
const P = (g: G, m: number, dr = 0): [number, number] => [g.cx + (g.r + dr) * Math.cos(ang(g, m)), g.cy + (g.r + dr) * Math.sin(ang(g, m))];
/** SVG arc along the track from m0, `len` metres in direction dir (+1 clockwise). */
const arcD = (g: G, m0: number, len: number, dir: number, dr = 0) => {
  const l = Math.min(Math.abs(len), g.L * 0.9995);
  if (l < 0.5) return '';
  const [x0, y0] = P(g, m0, dr);
  const [x1, y1] = P(g, m0 + dir * l, dr);
  return `M${x0} ${y0} A ${g.r + dr} ${g.r + dr} 0 ${l > g.L / 2 ? 1 : 0} ${dir > 0 ? 1 : 0} ${x1} ${y1}`;
};

type Leg = { f0: number; f1: number; dur: number; da: 1 | -1; flip?: number };
/** Positions (unwrapped metres) of Ann and Ben after the legs so far; dirF = Ann's direction (+1 cw .. -1 ccw, eased through a flip). */
const run = (f: number, a0: number, b0: number, legs: Leg[], d0: 1 | -1 = 1, va = 5, vb = 3) => {
  let a = a0;
  let b = b0;
  let dirF: number = d0;
  let prev: number = d0;
  for (const L of legs) {
    if (L.da !== prev) {
      const fl = L.flip ?? L.f0 - 10;
      dirF = f >= fl + 10 ? L.da : f > fl ? prev + (L.da - prev) * ease(f, fl, 10) : prev;
      prev = L.da;
    }
  }
  let prog = 0;
  for (const L of legs) {
    if (f >= L.f1) {
      a += L.da * va * L.dur;
      b += vb * L.dur;
      prog = 1;
    } else if (f > L.f0) {
      const p = ease(f, L.f0, Math.max(1, L.f1 - L.f0));
      a += L.da * va * L.dur * p;
      b += vb * L.dur * p;
      prog = p;
      break;
    } else break;
  }
  return { a, b, dirF, prog };
};

const Burst: React.FC<{ g: G; m: number; start: number }> = ({ g, m, start }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + 30) return null;
  const p = ease(f, start, 26);
  const [x, y] = P(g, m);
  return <circle cx={x} cy={y} r={24 + 80 * p} fill="none" stroke={AMB} strokeWidth={10 * (1 - p) + 2} opacity={1 - p} />;
};

const Loop: React.FC<{
  g: G; a: number; b: number; dirF?: number; nameAt?: number; annTag?: [string, number]; benTag?: [string, number]; startLabel?: boolean; halo?: number; fade?: number; children?: React.ReactNode;
}> = ({ g, a, b, dirF = 1, nameAt = 0, annTag, benTag, startLabel = false, halo = INF, fade = 1, children }) => {
  const f = useCurrentFrame();
  const chev = [25, 75, 125, 175, 225, 275, 325, 375].map((m) => m * (g.L / 400));
  const side = (m: number) => {
    const c = Math.cos(ang(g, m));
    return c > 0.35 ? 1 : c < -0.35 ? -1 : 0;
  };
  const dot = (m: number, dr: number, color: string, dF: number) => {
    const [x, y] = P(g, m, dr);
    const rot = (ang(g, m) * 180) / Math.PI + 90 + 90 * (1 - dF);
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r={22} fill={color} stroke="#fff" strokeWidth={4} />
        <polygon points="-8,-9 10,0 -8,9" fill="#fff" transform={`rotate(${rot})`} />
      </g>
    );
  };
  const hp = f >= halo && f < halo + 28 ? ease(f, halo, 28) : -1;
  const lab = (m: number, inner: boolean, text: string, color: string, show: number) => {
    if (f < show) return null;
    const s = side(m);
    const dr = (s === 0 ? 78 : 54) * (inner ? -1 : 1);
    const [x, y] = P(g, m, dr);
    const anchor = s === 0 ? 'middle' : (s > 0) !== inner ? 'start' : 'end';
    return <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={48} fontWeight={900} fill={color} opacity={ease(f, show, 10)} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">{text}</text>;
  };
  const [sx0, sy0] = P(g, 0, -22);
  const [sx1, sy1] = P(g, 0, 22);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fade }} width={1920} height={1080}>
      <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#e3e6ee" strokeWidth={30} />
      <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#c4cad8" strokeWidth={2} strokeDasharray="10 12" />
      {chev.map((m, i) => {
        const [x, y] = P(g, m);
        return <polyline key={i} points="-7,-9 6,0 -7,9" fill="none" stroke={MET} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${(ang(g, m) * 180) / Math.PI + 90})`} />;
      })}
      <line x1={sx0} y1={sy0} x2={sx1} y2={sy1} stroke={C.ink} strokeWidth={5} />
      {startLabel && <text x={sx0 + 0} y={sy0 + 40} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.muted}>start</text>}
      {children}
      {hp >= 0 && [a, b].map((m, i) => {
        const [x, y] = P(g, m, i === 0 ? 12 : -12);
        return <circle key={i} cx={x} cy={y} r={22 + 40 * hp} fill="none" stroke={i === 0 ? GRN : VIO} strokeWidth={6 * (1 - hp) + 1} opacity={1 - hp} />;
      })}
      {dot(b, -12, VIO, 1)}
      {dot(a, 12, GRN, dirF)}
      {lab(a, false, annTag && f >= annTag[1] ? `Ann ${annTag[0]}` : 'Ann', GRN, nameAt)}
      {lab(b, true, 'Ben', VIO, nameAt)}
      {benTag && lab(b, false, benTag[0], VIO, benTag[1])}
    </svg>
  );
};

// ---------- time axis ----------
type MK = { v: number; kind: 'c' | 'h' | 'g'; at: number; lab?: number; glow?: number; grey?: number };
type AR = { a: number; b: number; kind: 'c' | 'h'; at: number; lab?: string; labAt?: number; end?: number; dashed?: boolean; hh?: number; labDx?: number };
const KC = { c: VIO, h: AMB, g: RED };
const Axis: React.FC<{
  x0: number; x1: number; y: number; max: number; marks?: MK[]; arcs?: AR[]; endLine?: { v: number; lab: string; at: number }; start?: number; endLabelX?: number; endBelow?: boolean; zero?: boolean;
}> = ({ x0, x1, y, max, marks = [], arcs = [], endLine, start = 0, endLabelX = 1870, endBelow = false, zero = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const px = (v: number) => x0 + (v / max) * (x1 - x0);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={ease(f, start, 12)}>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * ease(f, start, 20)} y2={y} stroke={MET} strokeWidth={8} strokeLinecap="round" />
        {zero && <><line x1={x0} y1={y - 14} x2={x0} y2={y + 14} stroke={MET} strokeWidth={4} /><text x={x0} y={y + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>0</text></>}
      </g>
      {endLine && f >= endLine.at && (
        <g opacity={ease(f, endLine.at, 10)}>
          <line x1={px(endLine.v)} y1={y - 150} x2={px(endLine.v)} y2={y + 16} stroke={RED} strokeWidth={5} strokeDasharray="14 10" />
          {endBelow ? <text x={px(endLine.v)} y={y + 108} textAnchor="middle" fontSize={48} fontWeight={900} fill={RED}>{endLine.lab}</text> : <text x={endLabelX} y={y - 168} textAnchor="end" fontSize={48} fontWeight={900} fill={RED}>{endLine.lab}</text>}
        </g>
      )}
      {arcs.map((r, i) => {
        if (f < r.at || f >= (r.end ?? INF)) return null;
        const xa = px(r.a);
        const xb = px(r.b);
        const hh = r.hh ?? 36;
        const base = y - 24;
        const p = r.dashed ? 1 : ease(f, r.at, 14);
        const d = `M${xa} ${base} Q${(xa + xb) / 2} ${base - 2 * hh} ${xb} ${base}`;
        return (
          <g key={i} opacity={ease(f, r.at, 8) * (1 - ease(f, (r.end ?? INF) - 7, 7))}>
            <path d={d} fill="none" stroke={KC[r.kind]} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={r.dashed ? '0.03 0.025' : '1'} strokeDashoffset={r.dashed ? 0 : 1 - p} />
            {r.lab && f >= (r.labAt ?? r.at) && (
              <text x={(xa + xb) / 2 + (r.labDx ?? 0)} y={base - hh - 16} textAnchor="middle" fontSize={48} fontWeight={900} fill={KC[r.kind]} opacity={ease(f, r.labAt ?? r.at, 10)}>{r.lab}</text>
            )}
          </g>
        );
      })}
      {marks.map((m, i) => {
        if (f < m.at) return null;
        const x = px(m.v);
        const col = KC[m.kind];
        const row = m.kind === 'h' ? 1 : 0;
        const pp = Math.min(1, pop(f, m.at));
        const gl = m.glow !== undefined && f >= m.glow && f < m.glow + 26 ? Math.sin((Math.PI * (f - m.glow)) / 26) : 0;
        const grey = m.grey !== undefined && f >= m.grey;
        const gc = grey ? MET : col;
        return (
          <g key={i}>
            {gl > 0 && <circle cx={x} cy={y} r={20 + 22 * gl} fill="none" stroke={OK} strokeWidth={8} opacity={gl} />}
            <circle cx={x} cy={y} r={18 * pp} fill={m.kind === 'g' ? '#fff' : gc} stroke={m.kind === 'g' ? RED : '#fff'} strokeWidth={m.kind === 'g' ? 5 : 3} />
            {m.lab !== undefined && f >= m.lab && (
              <text x={x} y={y + 52 + row * 56} textAnchor="middle" fontSize={48} fontWeight={900} fill={gc} opacity={ease(f, m.lab, 8)}>{m.v}</text>
            )}
            {grey && <line x1={x - 36} y1={y + 52 + row * 56 + 4} x2={x + 36} y2={y + 52 + row * 56 + 4} stroke={RED} strokeWidth={6} transform={`rotate(-8 ${x} ${y + 52 + row * 56})`} />}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question card and choices ----------
const QCARD = (m: number[]) => {
  const mk = (i: number, children: React.ReactNode) => (m[i] >= INF ? <span>{children}</span> : <Mark on={m[i]}>{children}</Mark>);
  return (
    <>
      Ann and Ben run clockwise on a {mk(0, '400 meter loop')}. Ben starts {mk(1, '200 meters ahead')} of Ann. Ann runs {mk(2, '5 meters per second')} and Ben runs {mk(3, '3 meters per second')}, and they start at the same moment. Each time they are at the same spot, {mk(4, 'Ann at once turns around and runs the other way, while Ben keeps running clockwise')}. In the {mk(5, 'first 9 minutes')}, how many times are they at the same spot?
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 140, w, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const mm = [0, 1, 2, 3, 4, 5].map((i) => m[i] ?? INF);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.28, ...fadeUp(f, 0, 8) }}>
      {QCARD(mm)}
    </div>
  );
};
const CHOICES = ['3', '4', '5', '6', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; dimUntil?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, dimUntil = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: (1 - ease(f, end - 7, 7)) * (f < dimUntil ? 0.55 : 1), ...(f < dimUntil ? {} : {}) }}>
      <div style={{ display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 1 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              {'ABCDE'[i]} {c}{green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// geometry used in several scenes
const G_SOL: G = { cx: 500, cy: 490, r: 225, L: 400 };
const AX = { x0: 1000, x1: 1860, y: 700, max: 600 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g: G = { cx: 960, cy: 500, r: 290, L: 400 };
  const f = useCurrentFrame();
  const meet = wf(scene, 0, 'meet');
  const st = run(f, 0, 200, [
    { f0: 4, f1: meet + 4, dur: 100, da: 1 },
    { f0: meet + 14, f1: meet + 74, dur: 50, da: -1, flip: meet + 4 },
  ]);
  return (
    <>
      <Loop g={g} a={st.a} b={st.b} dirF={st.dirF}>
        <Burst g={g} m={100} start={meet + 2} />
      </Loop>
      <Chip x={300} y={470} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>Guess first!</Chip>
      <Chip x={1660} y={470} center start={wf(scene, 0, 'nine')} color={GRN} soft size={60}>9 minutes</Chip>
    </>
  );
};

// ---------- question ----------
const G_Q: G = { cx: 300, cy: 500, r: 165, L: 400 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 3, 'turns');
  const t2 = wf(scene, 3, 'keeps');
  const dirF = 1 - 2 * ease(f, t1, 10) + 2 * ease(f, at(scene, 4), 10);
  const hp = f >= t2 && f < t2 + 26 ? ease(f, t2, 26) : -1;
  const m5 = at(scene, 4);
  const pulses = ['three', 'four', 'five', 'six', 'seven'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Loop g={G_Q} a={0} b={200} dirF={dirF} nameAt={0}
        annTag={['5 m/s', wf(scene, 2, 'five')]} benTag={['3 m/s', wf(scene, 2, 'three')]}>
        <path d={arcD(G_Q, 0, 200 * ease(f, wf(scene, 1, 'two hundred'), 18), 1)} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" />
        {hp >= 0 && <circle cx={P(G_Q, 200, -12)[0]} cy={P(G_Q, 200, -12)[1]} r={22 + 40 * hp} fill="none" stroke={VIO} strokeWidth={6 * (1 - hp) + 1} opacity={1 - hp} />}
      </Loop>
      <Label x={G_Q.cx} y={G_Q.cy - 26} start={wf(scene, 1, 'four hundred')} size={48} weight={900}>400 m</Label>
      <Label x={G_Q.cx + G_Q.r + 56} y={G_Q.cy - 26} center={false} start={wf(scene, 1, 'two hundred')} size={48} weight={900} color={AMB}>200 m</Label>
      <QCard x={700} y={140} w={1160} m={[wf(scene, 1, 'four hundred'), wf(scene, 1, 'two hundred'), wf(scene, 2, 'five'), wf(scene, 2, 'three'), t1, m5]} />
      <ChoiceRow x={700} y={768} pulses={pulses} start={at(scene, 0, 0.3)} dimUntil={m5} />
    </>
  );
};

// ---------- asked ----------
const G_A: G = { cx: 1640, cy: 400, r: 120, L: 400 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const half = wf(scene, 1, 'halfway');
  const [x0, y0] = P(G_A, 0);
  const [x1, y1] = P(G_A, 200);
  return (
    <>
      <QCard w={1300} />
      <ChoiceRow x={60} y={730} />
      <Loop g={G_A} a={0} b={200} nameAt={0}>
        {f >= half && <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * ease(f, half, 16)} y2={y0 + (y1 - y0) * ease(f, half, 16)} stroke={AMB} strokeWidth={8} strokeDasharray="14 10" />}
      </Loop>
      <EqSplit x={1390} y={560} parts={[[T`9 \times 60 =`, wf(scene, 0, 'nine times')], [T`540\text{ s}`, wf(scene, 0, 'five hundred forty')]]} lastColor={OK} />
      <Chip x={1390} y={640} start={wf(scene, 0, 'time limit')} color={GRN} soft size={48}>time limit</Chip>
      <EqSplit x={1390} y={740} parts={[[T`200 =`, wf(scene, 1, 'two hundred')], [T`\text{half of}`, wf(scene, 1, 'half')], [T`400`, wf(scene, 1, 'four hundred')]]} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} />
    <ChoiceRow x={60} y={730} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: follow the gap ----------
const AXMARK = (v: number, kind: 'c' | 'h', at: number, lab = at): MK => ({ v, kind, at, lab });
const Chase: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_SOL;
  const f4 = at(scene, 3);
  const end = wf(scene, 3, 'side');
  const st = run(f, 0, 200, [{ f0: f4 + 4, f1: end, dur: 100, da: 1 }]);
  const n = (v: number) => Math.round((v * st.prog) / 10) * 10;
  return (
    <>
      <Axis {...AX} endLine={{ v: 540, lab: '540 s = 9 min', at: 0 }} marks={[AXMARK(100, 'c', wf(scene, 4, 'one hundred'))]} />
      <Loop g={g} a={st.a} b={st.b} dirF={st.dirF} halo={wf(scene, 0, 'both')} startLabel>
        {f >= wf(scene, 2, 'gap') && f < f4 + 4 && <path d={arcD(g, 0, 200 * ease(f, wf(scene, 2, 'gap'), 16), 1)} fill="none" stroke={AMB} strokeWidth={16} strokeLinecap="round" opacity={0.85} />}
        <Burst g={g} m={100} start={wf(scene, 4, 'meet')} />
      </Loop>
      <Label x={g.cx} y={g.cy - 26} start={wf(scene, 2, 'two hundred')} end={f4} size={48} color={AMB} weight={900}>200 m</Label>
      <EqSplit x={1000} y={150} parts={[[T`5 - 3 =`, wf(scene, 1, 'five minus three')], [T`2\text{ m each second}`, wf(scene, 1, 'two meters')]]} lastColor={OK} />
      <EqSplit x={1000} y={250} parts={[[T`\dfrac{200}{2} =`, wf(scene, 2, 'two hundred', 0, 0, 1)], [T`100\text{ s}`, wf(scene, 2, 'one hundred')]]} lastColor={OK} />
      {f >= f4 + 4 && (
        <>
          <Label x={1000} y={420} center={false} size={52} color={GRN} start={f4 + 4}>Ann: {n(500)} m</Label>
          <Label x={1000} y={490} center={false} size={52} color={VIO} start={f4 + 4}>Ben: {n(300)} m</Label>
        </>
      )}
    </>
  );
};

const HeadOn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_SOL;
  const L4 = at(scene, 3);
  const flip = wf(scene, 0, 'turns');
  const st = run(f, 100, 100, [{ f0: wf(scene, 3, 'fifty seconds'), f1: wf(scene, 3, 'one hundred fifty'), dur: 50, da: -1, flip }], 1);
  const q0 = wf(scene, 2, 'split');
  const q = ease(f, q0, wf(scene, 2, 'four hundred') - q0 - 6);
  return (
    <>
      <Axis {...AX} endLine={{ v: 540, lab: '540 s = 9 min', at: 0 }}
        marks={[AXMARK(100, 'c', 0), AXMARK(150, 'h', wf(scene, 3, 'one hundred fifty'))]}
        arcs={[{ a: 100, b: 150, kind: 'h', at: wf(scene, 3, 'one hundred fifty'), lab: '50 s' }]} />
      <Loop g={g} a={st.a} b={st.b} dirF={st.dirF}>
        {f < L4 && f >= q0 && (
          <>
            <path d={arcD(g, 100, 250 * q, -1)} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" />
            <path d={arcD(g, 100, 150 * q, 1)} fill="none" stroke={VIO} strokeWidth={16} strokeLinecap="round" />
          </>
        )}
        <Burst g={g} m={250} start={wf(scene, 3, 'one hundred fifty') + 2} />
      </Loop>
      <EqSplit x={1000} y={150} parts={[[T`5 + 3 =`, wf(scene, 1, 'five plus three')], [T`8\text{ m each second}`, wf(scene, 1, 'eight')]]} lastColor={OK} />
      <EqSplit x={1000} y={250} parts={[[T`\text{together: }`, wf(scene, 2, 'together')], [T`400\text{ m}`, wf(scene, 2, 'four hundred')]]} />
      <EqSplit x={1000} y={350} parts={[[T`\dfrac{400}{8} =`, wf(scene, 3, 'four hundred')], [T`50\text{ s}`, wf(scene, 3, 'fifty seconds')]]} lastColor={OK} />
    </>
  );
};

const Chase2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_SOL;
  const L2c = wf(scene, 1, 'two hundred seconds');
  const L2m = wf(scene, 1, 'three hundred fifty');
  const L3m = wf(scene, 2, 'four hundred');
  const st = run(f, 250, 250, [
    { f0: L2c, f1: L2m, dur: 200, da: 1, flip: wf(scene, 0, 'turns') },
    { f0: wf(scene, 2, 'fifty'), f1: L3m, dur: 50, da: -1, flip: wf(scene, 2, 'turn') },
  ], -1);
  const full = wf(scene, 0, 'full');
  return (
    <>
      <Axis {...AX} endLine={{ v: 540, lab: '540 s = 9 min', at: 0 }}
        marks={[AXMARK(100, 'c', 0), AXMARK(150, 'h', 0), AXMARK(350, 'c', L2m), AXMARK(400, 'h', L3m)]}
        arcs={[
          { a: 100, b: 150, kind: 'h', at: 0, lab: '50 s' },
          { a: 150, b: 350, kind: 'c', at: L2c, lab: '200 s' },
          { a: 350, b: 400, kind: 'h', at: wf(scene, 2, 'fifty'), lab: '50 s' },
        ]} />
      <Loop g={g} a={st.a} b={st.b} dirF={st.dirF}>
        {f >= full && f < at(scene, 1) && <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke={GRN} strokeWidth={16} opacity={0.8 * ease(f, full, 16)} />}
        <Burst g={g} m={50} start={L2m + 2} />
        <Burst g={g} m={200} start={L3m + 2} />
      </Loop>
      <Label x={g.cx} y={g.cy - 26} start={full} end={at(scene, 1)} size={52} color={GRN} weight={900}>a FULL lap</Label>
      <Label x={g.cx} y={g.cy - 110} start={wf(scene, 0, 'half')} end={wf(scene, 1, 'two hundred seconds')} size={48} color={MET}>half</Label>
      <Strike x={g.cx - 52} y={g.cy - 84} w={104} start={wf(scene, 0, 'half', 0, 6)} end={wf(scene, 1, 'two hundred seconds')} />
      <EqSplit x={1000} y={150} parts={[[T`\dfrac{400}{2} =`, wf(scene, 1, 'four hundred')], [T`200\text{ s}`, L2c]]} lastColor={OK} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_SOL;
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const w1 = [wf(scene, 0, 'fifty'), wf(scene, 0, 'two hundred'), wf(scene, 0, 'fifty', 0, 0, 1)];
  const end = lineEnd(scene, 3);
  const g0 = wf(scene, 2, 'number');
  const glows = [0, 1, 2, 3].map((k) => g0 + k * 16);
  const pulse = (k: number) => (f >= w1[k] && f < w1[k] + 24 ? 1 + 0.25 * Math.sin((Math.PI * (f - w1[k])) / 24) : 1);
  void pulse;
  return (
    <>
      <Axis {...AX} endLine={{ v: 540, lab: '540 s', at: 0 }} endBelow
        marks={[
          { v: 100, kind: 'c', at: 0, lab: 0, glow: glows[0] }, { v: 150, kind: 'h', at: 0, lab: 0, glow: glows[1] },
          { v: 350, kind: 'c', at: 0, lab: 0, glow: glows[2] }, { v: 400, kind: 'h', at: 0, lab: 0, glow: glows[3] },
          { v: 600, kind: 'g', at: wf(scene, 1, 'six hundred'), lab: wf(scene, 1, 'six hundred') },
        ]}
        arcs={[
          { a: 100, b: 150, kind: 'h', at: 0, lab: '50 s', labAt: w1[0] },
          { a: 150, b: 350, kind: 'c', at: 0, lab: '200 s', labAt: w1[1] },
          { a: 350, b: 400, kind: 'h', at: 0, lab: '50 s', labAt: w1[2] },
          { a: 400, b: 600, kind: 'c', at: wf(scene, 0, 'two hundred', 0, 0, 1), lab: '200 s', dashed: true, hh: 90, labDx: -40 },
        ]} />
      <Loop g={g} a={200} b={200} />
      <EqSplit x={1000} y={260} end={L3 + 20} size={52}
        parts={[[T`400\text{ s} + 200\text{ s} =`, wf(scene, 1, 'four hundred')], [T`600\text{ s}`, wf(scene, 1, 'six hundred')], [T`> 540\text{ s}`, wf(scene, 1, 'five hundred forty')]]} />
      <ChoiceRow x={1000} y={140} start={L3} greenAt={wf(scene, 3, 'four')} />
      <Badge x={1500} y={390} value="4" start={wf(scene, 3, 'four')} />
      <Confetti x={1500} y={390} start={end} seed={4} />
      <Chime start={end} />
      <Chip x={1000} y={1000} start={INF} color={GRN}>{''}</Chip>
      <Win from={L2} to={L2}>{null}</Win>
      <Win from={L4} to={L4}>{null}</Win>
    </>
  );
};

// ---------- solution 2: the 250-second cycle ----------
const AX2 = { x0: 160, x1: 1760, y: 690, max: 700 };
const Cycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const aH = wf(scene, 0, 'head-on');
  const aC = wf(scene, 0, 'chase');
  const l3 = [wf(scene, 2, 'one hundred'), wf(scene, 2, 'two hundred fifty'), wf(scene, 2, 'three hundred fifty'), wf(scene, 2, 'six hundred')];
  const l4 = [wf(scene, 3, 'one hundred fifty'), wf(scene, 3, 'four hundred'), wf(scene, 3, 'six hundred fifty')];
  const past = wf(scene, 3, 'five hundred forty');
  const px = (v: number) => AX2.x0 + (v / AX2.max) * (AX2.x1 - AX2.x0);
  const item = (x: number, y: number, v: number, start: number, color: string, greyAt = INF) => (
    <>
      <Chip x={x} y={y} start={start} color={f >= greyAt ? MET : color} soft={f >= greyAt} size={52}>{v}</Chip>
      {f >= greyAt && <Strike x={x + 4} y={y + 40} w={110} start={greyAt} />}
    </>
  );
  const hop = (x: number, y: number, start: number, color: string) => <Label x={x} y={y} center={false} start={start} size={48} color={color}>+250 →</Label>;
  return (
    <>
      <Axis {...AX2}
        endLine={{ v: 540, lab: '540 s', at: 0 }} endBelow
        marks={[
          { v: 100, kind: 'c', at: aH - 4, lab: l3[0] }, { v: 150, kind: 'h', at: aH + 8, lab: l4[0] }, { v: 350, kind: 'c', at: aC + 8, lab: l3[2] },
          { v: 600, kind: 'c', at: l3[3], lab: l3[3], grey: past }, { v: 400, kind: 'h', at: l4[1], lab: l4[1] }, { v: 650, kind: 'h', at: l4[2], lab: l4[2], grey: past },
        ]}
        arcs={[
          { a: 100, b: 150, kind: 'h', at: aH, end: L3 },
          { a: 150, b: 350, kind: 'c', at: aC, end: L3 },
          { a: 100, b: 350, kind: 'c', at: l3[1], lab: '+250', hh: 44 },
          { a: 350, b: 600, kind: 'c', at: l3[2], lab: '+250', hh: 44 },
        ]} />
      {/* L1: the bracket */}
      <Win from={wf(scene, 0, 'one')} to={L3}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M${px(100)} 585 v-14 H${px(350)} v14`} fill="none" stroke={C.ink} strokeWidth={6} />
        </svg>
      </Win>
      <EqSplit x={(px(100) + px(350)) / 2} y={470} center end={L3} parts={[[T`50`, wf(scene, 0, 'fifty')], [T`+\ 200`, wf(scene, 0, 'two hundred')], [T`=\ 250\text{ s}`, wf(scene, 0, 'two hundred fifty')]]} lastColor={OK} />
      <Label x={px(350) + 120} y={478} center={false} start={L2} end={L3} size={90} color={VIO}>↻</Label>
      {/* L2: the two lists */}
      <Label x={100} y={128} center={false} start={wf(scene, 1, 'two')} size={56} color={VIO}>Chase meetings</Label>
      <Label x={100} y={290} center={false} start={wf(scene, 1, 'two', 0, 12)} size={56} color={AMB}>Head-on meetings</Label>
      {/* L3 / L4: the lists */}
      {item(100, 195, 100, l3[0], VIO)}
      {hop(264, 198, l3[1], VIO)}
      {item(450, 195, 350, l3[2], VIO)}
      {hop(614, 198, l3[3] - 8, VIO)}
      {item(800, 195, 600, l3[3], VIO, past)}
      {item(100, 355, 150, l4[0], AMB)}
      {hop(264, 358, l4[1] - 14, AMB)}
      {item(450, 355, 400, l4[1], AMB)}
      {hop(614, 358, l4[2] - 14, AMB)}
      {item(800, 355, 650, l4[2], AMB, past)}
      <Chip x={1010} y={195} start={wf(scene, 3, 'two')} color={OK} size={56}>2</Chip>
      <Chip x={1010} y={355} start={wf(scene, 3, 'two', 0, 6)} color={OK} size={56}>2</Chip>
      {/* L5 */}
      <Chip x={960} y={462} center start={wf(scene, 4, 'long', 0, 0)} color={VIO} soft size={52}>long time limit (like an hour) → use the 250 s cycle</Chip>
      <Win from={L5} to={L5}>{null}</Win>
    </>
  );
};

// ---------- traps ----------
const G_T: G = { cx: 430, cy: 575, r: 140, L: 400 };
const G_TA: G = { cx: 400, cy: 500, r: 165, L: 400 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const aEnd = lineEnd(scene, 3);
  const full = wf(scene, 5, 'full lap');
  const six = wf(scene, 1, 'six hundred');
  const w3 = (p: string) => wf(scene, 3, p);
  const sa = run(f, 0, 200, [
    { f0: L4 + 4, f1: w3('one hundred'), dur: 100, da: 1 },
    { f0: w3('one hundred') + 6, f1: w3('three hundred'), dur: 200, da: 1 },
    { f0: w3('three hundred') + 6, f1: w3('five hundred'), dur: 200, da: 1 },
  ]);
  return (
    <>
      <Card x={100} y={165} w={1720} h={670} start={0} />
      {hdr('C: 5', wf(scene, 0, 'five'), L3)}
      {hdr('A: 3', wf(scene, 2, 'three'), L5)}
      {hdr('D: 6', wf(scene, 4, 'six'), L7)}
      {hdr('E: 7', wf(scene, 6, 'seven'), INF)}
      {/* C */}
      <Win from={0} to={L3}>
        <Axis x0={200} x1={1700} y={640} max={600} start={wf(scene, 0, 'count')} endLine={{ v: 540, lab: '540 s = 9 min', at: wf(scene, 1, 'nine') }}
          marks={[
            { v: 100, kind: 'c', at: wf(scene, 0, 'count') }, { v: 150, kind: 'h', at: wf(scene, 0, 'count', 0, 6) },
            { v: 350, kind: 'c', at: wf(scene, 0, 'count', 0, 12) }, { v: 400, kind: 'h', at: wf(scene, 0, 'count', 0, 18) },
            { v: 600, kind: 'g', at: wf(scene, 0, 'six hundred'), lab: wf(scene, 0, 'six hundred') },
          ]} endLabelX={1780} />
      </Win>
      <EqSplit x={150} y={330} end={L3} parts={[[T`600\text{ s} =`, six], [T`10\text{ min}`, wf(scene, 1, 'ten')]]} lastColor={RED} />
      {/* A */}
      <Win from={L3} to={L5}>
        <Loop g={G_TA} a={sa.a} b={sa.b}>
          <Burst g={G_TA} m={100} start={w3('one hundred')} />
          <Burst g={G_TA} m={300} start={w3('three hundred')} />
          <Burst g={G_TA} m={100} start={w3('five hundred')} />
        </Loop>
        <Chip x={400} y={705} center start={wf(scene, 2, 'ignore')} color={RED} soft size={52}>no turns</Chip>
        <Axis x0={900} x1={1760} y={600} max={600} start={wf(scene, 3, 'then')} endLine={{ v: 540, lab: '', at: wf(scene, 3, 'then') }} endLabelX={1760}
          marks={[
            { v: 100, kind: 'c', at: wf(scene, 3, 'one hundred'), lab: wf(scene, 3, 'one hundred') },
            { v: 300, kind: 'c', at: wf(scene, 3, 'three hundred'), lab: wf(scene, 3, 'three hundred') },
            { v: 500, kind: 'c', at: wf(scene, 3, 'five hundred'), lab: wf(scene, 3, 'five hundred') },
          ]} />
      </Win>
      <Strike x={140} y={222} w={190} start={aEnd} end={L5} />
      {/* D */}
      <Label x={150} y={320} center={false} size={56} color={RED} start={wf(scene, 4, 'two hundred')} end={INF === 0 ? 0 : L7}>every chase: a 200 m gap?</Label>
      <Strike x={140} y={358} w={740} start={wf(scene, 5, 'but')} end={L7} />
      <Win from={L6} to={L7}>
        <Loop g={G_T} a={200} b={200} />
        {f >= full && <circle cx={G_T.cx} cy={G_T.cy} r={G_T.r} fill="none" stroke={OK} strokeWidth={16} opacity={0.9 * ease(f, full, 24)} />}
        <Label x={G_T.cx} y={G_T.cy - 66} start={full} size={56} color={OK} weight={900}>full lap</Label>
      </Win>
      {/* E */}
      <EqSplit x={150} y={330} parts={[[T`9\text{ min} \to`, wf(scene, 6, 'nine minutes')], [T`900\text{ s}`, wf(scene, 6, 'nine hundred', 0, 0, 1)]]} lastColor={RED} />
      <Label x={640} y={330} center={false} size={64} color={RED} start={wf(scene, 6, 'nine hundred', 0, 8, 1)}>✗</Label>
      <EqSplit x={150} y={470} parts={[[T`9 \times 60 =`, wf(scene, 6, 'not')], [T`540\text{ s}`, wf(scene, 6, 'five hundred forty')]]} lastColor={OK} />
      <Label x={640} y={470} center={false} size={64} color={OK} start={wf(scene, 6, 'five hundred forty', 0, 8)}>✓</Label>
    </>
  );
};

// ---------- variant ----------
const G_V: G = { cx: 500, cy: 490, r: 225, L: 300 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = wf(scene, 0, 'one hundred fifty');
  return (
    <>
      <Chip x={1450} y={260} center start={0} color={GRN} size={56}>Your turn!</Chip>
      <Loop g={G_V} a={0} b={150} nameAt={0} annTag={['4 m/s', wf(scene, 1, 'four')]} benTag={['2 m/s', wf(scene, 1, 'two')]}>
        <path d={arcD(G_V, 0, 150 * ease(f, d, 18), 1)} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" />
      </Loop>
      <Label x={G_V.cx} y={G_V.cy - 26} start={wf(scene, 0, 'three hundred')} size={52} weight={900}>300 m</Label>
      <Label x={G_V.cx + G_V.r + 56} y={G_V.cy - 26} center={false} start={d} size={52} weight={900} color={AMB}>150 m</Label>
      <Chip x={1450} y={400} center start={wf(scene, 1, 'eight')} color={VIO} size={64}>8 minutes</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 80, top: 260, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      Same rules, but the loop is 300 meters. Ben starts 150 meters ahead. Ann runs 4 meters per second, Ben runs 2. In the first 8 minutes, how many times are they at the same spot?
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const m3 = [w(2, 'seventy-five'), w(2, 'one hundred twenty-five'), w(2, 'two hundred seventy-five'), w(2, 'three hundred twenty-five'), w(2, 'four hundred seventy-five')];
  const g5 = w(3, 'five hundred twenty-five');
  return (
    <>
      <EqSplit x={100} y={125} parts={[[T`8 \times 60 =`, w(0, 'eight minutes')], [T`480\text{ s}`, w(0, 'four hundred eighty')]]} lastColor={OK} />
      <EqSplit x={100} y={215} parts={[[T`\dfrac{150}{2} =`, w(0, 'one hundred fifty')], [T`75\text{ s}`, w(0, 'seventy-five')], [T`\;(4 - 2 = 2)`, w(0, 'one hundred fifty')]]} lastColor={OK} />
      <EqSplit x={1000} y={125} parts={[[T`\dfrac{300}{6} =`, w(1, 'three hundred')], [T`50\text{ s}`, w(1, 'fifty')], [T`\;(4 + 2 = 6)`, w(1, 'three hundred')]]} lastColor={OK} />
      <EqSplit x={1000} y={300} parts={[[T`\dfrac{300}{2} =`, w(1, 'three hundred', 0, 0, 1)], [T`150\text{ s}`, w(1, 'one hundred fifty')]]} lastColor={OK} />
      <Axis x0={160} x1={1760} y={700} max={560} start={w(0, 'eight')} endLine={{ v: 480, lab: '480 s = 8 min', at: w(0, 'four hundred eighty') }} endBelow
        marks={[
          { v: 75, kind: 'c', at: m3[0], lab: m3[0] }, { v: 125, kind: 'h', at: m3[1], lab: m3[1] },
          { v: 275, kind: 'c', at: m3[2], lab: m3[2] }, { v: 325, kind: 'h', at: m3[3], lab: m3[3] },
          { v: 475, kind: 'c', at: m3[4], lab: m3[4] },
          { v: 525, kind: 'g', at: g5, lab: g5 },
        ]} />
      <Chip x={620} y={400} center start={w(4, 'five')} color={OK} size={90}>5 meetings</Chip>
      <Confetti x={620} y={450} start={end} seed={5} />
      <Chime start={end} />
      <Win from={L4} to={L4}>{null}</Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const g: G = { cx: 960, cy: 600, r: 120, L: 400 };
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'big')} end={L2} size={74} weight={900}>Follow the gap</Label>
      <Chip x={960} y={330} center start={wf(scene, 0, 'same')} end={L2} color={VIO} size={64}>Same way → subtract the speeds</Chip>
      <Chip x={960} y={470} center start={wf(scene, 0, 'head-on')} end={L2} color={AMB} size={64}>Head-on → add the speeds</Chip>
      <Win from={L2} to={INF}>
        <Label x={960} y={190} start={L2 + 4} size={60} weight={900} color={GRN}>Right after every meeting,</Label>
        <Label x={960} y={270} start={wf(scene, 1, 'gap')} size={60} weight={900}>the gap to close = one whole loop</Label>
        <Loop g={g} a={200} b={200} fade={ease(f, wf(scene, 1, 'one'), 10)}>
          <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke={OK} strokeWidth={16} opacity={0.9 * ease(f, wf(scene, 1, 'whole'), 24)} />
        </Loop>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you around the bend!" />
      <Win from={L3} to={L3}>{null}</Win>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-chase': Chase,
  'sol1-headon': HeadOn,
  'sol1-chase2': Chase2,
  'sol1-count': Count,
  sol2: Cycle,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the loop, Ann's U-turn at the meeting spot. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { cx: 300, cy: 300, r: 220, L: 400 };
  const [mx, my] = P(g, 100);
  const chev = [25, 75, 125, 175, 225, 275, 325, 375];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['She Turns', <span key="u" style={{ color: RED }}>Back!</span>]}>
      <svg width={600} height={600} viewBox="0 0 600 600">
        <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#e3e6ee" strokeWidth={46} />
        <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#c4cad8" strokeWidth={3} strokeDasharray="12 14" />
        {chev.map((m, i) => {
          const [x, y] = P(g, m);
          return <polyline key={i} points="-9,-12 8,0 -9,12" fill="none" stroke={MET} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${(ang(g, m) * 180) / Math.PI + 90})`} />;
        })}
        <text x={g.cx} y={g.cy} textAnchor="middle" dominantBaseline="central" fontSize={84} fontWeight={900} fill={C.ink}>400 m</text>
        <circle cx={mx - 6} cy={my + 22} r={34} fill={VIO} stroke="#fff" strokeWidth={6} />
        <circle cx={mx - 8} cy={my - 24} r={34} fill={GRN} stroke="#fff" strokeWidth={6} />
        <g transform={`translate(${mx - 72} ${my - 110})`} fill="none" stroke={RED} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 70 V28 a30 30 0 0 1 60 0 V50" />
          <polyline points="38,36 60,62 82,36" fill="none" />
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
