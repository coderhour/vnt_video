import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-coins-jammed-box';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const INK = C.ink;
const GOLD = '#f5c542';
const GOLD_D = '#c99a0a';
const TEAL = '#14b8a6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const R = vc('r');
const bump = (f: number, s: number, d = 24) => (f < s || f > s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = INK, center = false,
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
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A label centred on (x, y): KaTeX string or text. */
const Fl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; tex?: string; children?: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, tex, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, background: 'rgba(255,255,255,0.85)', borderRadius: 18, padding: '2px 12px', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const Seg: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, s, 8) }}>{children}</span>;
};

/** Green answer pill with a pop and a ring burst. */
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const ring = ease(f, start, 22);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 20 - 60 * ring, top: y - 20 - 30 * ring, width: 340 + 120 * ring, height: 130 + 60 * ring, borderRadius: 999, border: `6px solid ${OK}`, opacity: 0.6 * (1 - ring) }} />
      <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '50% 50%', background: OK, color: '#fff', borderRadius: 999, padding: '10px 52px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
        {children}
      </div>
    </>
  );
};

// ---------- SVG helpers (absolute px coordinates) ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

/** Dimension / leg line growing from (x1,y1) to (x2,y2); `ticks` adds end ticks. */
const Dim: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number; ticks?: boolean; dash?: string }> = ({
  x1, y1, x2, y2, start, end = INF, color = INK, w = 7, ticks = false, dash,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const L = Math.hypot(x2 - x1, y2 - y1);
  const nx = (-(y2 - y1) / L) * 14;
  const ny = ((x2 - x1) / L) * 14;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {ticks && <line x1={x1 - nx} y1={y1 - ny} x2={x1 + nx} y2={y1 + ny} stroke={color} strokeWidth={w} strokeLinecap="round" />}
      {ticks && p > 0.95 && <line x1={x2 - nx} y1={y2 - ny} x2={x2 + nx} y2={y2 + ny} stroke={color} strokeWidth={w} strokeLinecap="round" />}
    </g>
  );
};
const Dot: React.FC<{ x: number; y: number; start: number; end?: number; r?: number; color?: string }> = ({ x, y, start, end = INF, r = 12, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={x} cy={y} r={r * Math.min(1.2, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} />;
};
/** Right-angle mark whose corner is (x, y); the triangle lies up and to the left. */
const RA: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={`M ${x - size} ${y} L ${x - size} ${y - size} L ${x} ${y - size}`} fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- Figure A: off-scale pre-pause figure ----------
const AX = 260, AY = 170, AW = 500, AH = 580, AR = 159;
const A1: [number, number] = [419, 591];
const A2: [number, number] = [601, 329];
const FigAG: React.FC<{ grow?: boolean; p1?: number; p2?: number; glint?: number; lp?: number; labSize?: number; tag?: boolean; rq?: number; fixed?: number }> = ({
  grow = false, p1 = INF, p2 = INF, glint = INF, lp = INF, labSize = 64, tag = true, rq = 0, fixed = 1,
}) => {
  const f = useCurrentFrame();
  const g = grow ? 0.9 + 0.1 * ease(f, 0, 24) : 1;
  const b1 = bump(f, p1), b2 = bump(f, p2), bl = bump(f, lp), gl = bump(f, glint, 30);
  const ls = labSize * (1 + 0.18 * bl) * fixed;
  return (
    <g>
      <rect x={AX} y={AY} width={AW} height={AH} rx={8} fill="#fff" stroke={INK} strokeWidth={7} />
      <circle cx={A1[0]} cy={A1[1]} r={AR * g} fill={GOLD} fillOpacity={0.35} stroke={b1 > 0.05 ? VIO : GOLD_D} strokeWidth={6 + 12 * b1} />
      <circle cx={A2[0]} cy={A2[1]} r={AR * g} fill={GOLD} fillOpacity={0.35} stroke={b2 > 0.05 ? TEAL : GOLD_D} strokeWidth={6 + 12 * b2} />
      {gl > 0 && <circle cx={510} cy={460} r={14 + 40 * gl} fill="none" stroke={AMB} strokeWidth={7} opacity={gl} />}
      {rq > 0 && <text x={A1[0]} y={A1[1]} fontSize={rq} fontWeight={900} fontStyle="italic" fill={VIO} textAnchor="middle" dominantBaseline="central">r = ?</text>}
      <text x={510} y={806} fontSize={ls} fontWeight={900} fill={bl > 0.05 ? VIO : INK} textAnchor="middle" dominantBaseline="central">18</text>
      <text x={205} y={460} fontSize={ls} fontWeight={900} fill={bl > 0.05 ? VIO : INK} textAnchor="middle" dominantBaseline="central">16</text>
      {tag && <text x={585} y={806} fontSize={48} fontWeight={800} fill={C.muted} dominantBaseline="central">not to scale</text>}
    </g>
  );
};
/** Figure A placed at (tx, ty) with scale s (labels keep a 48 px minimum). */
const FigA: React.FC<{ tx?: number; ty?: number; s?: number; op?: number } & React.ComponentProps<typeof FigAG>> = ({ tx = 0, ty = 0, s = 1, op = 1, ...rest }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: op }}>
    <Svg>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        <FigAG {...rest} labSize={s < 1 ? Math.max(rest.labSize ?? 64, 48 / s) : rest.labSize} tag={s < 1 ? false : rest.tag} />
      </g>
    </Svg>
  </div>
);

// ---------- Figure B: to scale, 30 px per unit ----------
const BX = 300, BY = 230, BW = 540, BH = 480, BR = 150;
const B1: [number, number] = [450, 560];
const B2: [number, number] = [690, 380];
const BM: [number, number] = [570, 470];
const FigB: React.FC<{ tx?: number; ty?: number; s?: number; op?: number; rot?: number; tint?: number; ghost?: number; labels?: boolean; dots?: boolean; children?: React.ReactNode }> = ({
  tx = 0, ty = 0, s = 1, op = 1, rot = 0, tint = 0, ghost = 0, labels = true, dots = false, children,
}) => {
  const coin = (c: [number, number], col: string, colD: string) => (
    <g>
      <circle cx={c[0]} cy={c[1]} r={BR} fill={GOLD} fillOpacity={0.35 * (1 - tint)} stroke={GOLD_D} strokeWidth={6} strokeOpacity={1 - tint} />
      <circle cx={c[0]} cy={c[1]} r={BR} fill={col} fillOpacity={0.4 * tint} stroke={colD} strokeWidth={6} strokeOpacity={tint} />
    </g>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <Svg>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <g transform={`rotate(${rot} ${BM[0]} ${BM[1]})`}>
            <rect x={BX} y={BY} width={BW} height={BH} rx={8} fill="#fff" stroke={INK} strokeWidth={7} />
            {coin(B1, TEAL, TEAL)}
            {coin(B2, VIO, VIO)}
            {dots && <circle cx={B1[0]} cy={B1[1]} r={9} fill={INK} />}
            {dots && <circle cx={B2[0]} cy={B2[1]} r={9} fill={INK} />}
          </g>
          {ghost > 0 && (
            <g opacity={ghost} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 12">
              <circle cx={B1[0]} cy={B1[1]} r={BR} />
              <circle cx={B2[0]} cy={B2[1]} r={BR} />
            </g>
          )}
          {labels && <text x={570} y={772} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">18</text>}
          {labels && <text x={245} y={470} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">16</text>}
          {children}
        </g>
      </Svg>
    </div>
  );
};

// ---------- Variant figure (to scale, 12 px per unit) ----------
const VX = 240, VY = 250, VW = 600, VH = 432, VR = 156;
const V1: [number, number] = [VX + VR, VY + VH - VR];
const V2: [number, number] = [VX + VW - VR, VY + VR];
const VM: [number, number] = [VX + VW / 2, VY + VH / 2];
const FigV: React.FC<{ l50?: number; l36?: number; rq?: number; children?: React.ReactNode }> = ({ l50 = INF, l36 = INF, rq = INF, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Svg>
        <rect x={VX} y={VY} width={VW} height={VH} rx={8} fill="#fff" stroke={INK} strokeWidth={7} />
        <circle cx={V1[0]} cy={V1[1]} r={VR} fill={GOLD} fillOpacity={0.35} stroke={GOLD_D} strokeWidth={6} />
        <circle cx={V2[0]} cy={V2[1]} r={VR} fill={GOLD} fillOpacity={0.35} stroke={GOLD_D} strokeWidth={6} />
        {f >= l50 && <text x={540} y={742} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central" opacity={ease(f, l50, 8)}>50</text>}
        {f >= l36 && <text x={175} y={466} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central" opacity={ease(f, l36, 8)}>36</text>}
        {f >= rq && <text x={V1[0]} y={V1[1]} fontSize={72} fontWeight={900} fontStyle="italic" fill={VIO} textAnchor="middle" dominantBaseline="central" opacity={ease(f, rq, 8)}>r = ?</text>}
        {children}
      </Svg>
    </div>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ w: number; sz: number; m?: number[] }> = ({ w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      Two coins with the {mk(g(0), 'same radius')} lie in an {mk(g(1), '18 by 16 box')}, as shown. One coin touches the {mk(g(2), 'left and bottom')} sides, the other touches the {mk(g(3), 'right and top')} sides,
      and the coins {mk(g(4), 'touch each other')}. {mk(g(5), 'What is the radius')} of each coin?
    </div>
  );
};
const CHOICES = ['4', '5', '6', '8', '9'];
const ChoiceRow: React.FC<{ size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <FigA grow tx={0} ty={0} />
    <Chip x={1300} y={440} center start={wf(scene, 0, 'guess first')} color={VIO} size={80}>Guess first!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const m = [wf(scene, 1, 'same radius'), wf(scene, 1, 'eighteen by sixteen'), wf(scene, 2, 'left and bottom'), wf(scene, 2, 'right and top'), wf(scene, 3, 'touch each other'), wf(scene, 3, 'what is the radius')];
  const pulses = ['four', 'five', 'six', 'eight', 'nine'].map((w) => wf(scene, 4, w));
  return (
    <>
      <FigA tx={-100 * k} p1={wf(scene, 2, 'left and bottom')} p2={wf(scene, 2, 'right and top')} glint={wf(scene, 3, 'touch each other')} lp={wf(scene, 1, 'eighteen by sixteen')} />
      <div style={{ position: 'absolute', left: 780, top: 150, width: 1080, display: 'flex', flexDirection: 'column', gap: 30 }}>
        <QCard w={1080} sz={48} m={m} />
        <ChoiceRow size={48} pulses={pulses} start={6} />
      </div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t2 = wf(scene, 1, 'two radii');
  return (
    <>
      <FigA tx={-100} />
      <Chip x={800} y={150} start={0} color={VIO} size={56}>What we know</Chip>
      <Label x={800} y={250} w={1060} start={wf(scene, 0, 'center sits')} size={52}>Each center is <V>r</V> from every wall it touches</Label>
      <div style={{ position: 'absolute', left: 800, top: 410, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>
        <Seg s={wf(scene, 1, 'the coins touch')}>Coins touch → centers </Seg>
        <Seg s={t2}><V>2r</V> apart</Seg>
      </div>
      <Chip x={800} y={520} start={wf(scene, 1, 'we want')} color={GRN} size={60}>Find <i>r</i></Chip>
      <div style={{ position: 'absolute', left: 800, top: 680 }}>
        <ChoiceRow size={48} start={4} />
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <FigA tx={9} ty={115} s={0.62} />
    <div style={{ position: 'absolute', left: 520, top: 120, width: 900, display: 'flex', flexDirection: 'column', gap: 26 }}>
      <QCard w={900} sz={48} />
      <ChoiceRow size={48} start={4} />
    </div>
    <Countdown scene={scene} seconds={5} x={1650} y={420} tick={TICK} />
  </>
);

// ---------- solution 1: meet in the middle ----------
const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const rs = wf(scene, 0, 'spin');
  const rot = interpolate(f, [rs, rs + 38], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const exact = wf(scene, 1, 'exactly');
  const tint = ease(f, wf(scene, 0, 'where'), 14) * (1 - ease(f, exact, 14));
  const ghost = ease(f, rs, 8) * (1 - ease(f, at(scene, 2), 10));
  const t9 = wf(scene, 3, 'nine'), t8 = wf(scene, 3, 'eight');
  return (
    <>
      <FigA tx={9} ty={115} s={0.62} op={1 - ease(f, 0, 14)} />
      <FigB op={ease(f, 0, 14)} rot={rot} tint={tint} ghost={ghost}>
        <Dot x={BM[0]} y={BM[1]} start={wf(scene, 2, 'touching point')} r={14} />
        <Dim x1={BM[0] + 20} y1={BM[1]} x2={880} y2={BM[1]} start={wf(scene, 2, 'center of the box')} end={L4} color={C.muted} w={5} dash="10 8" />
        <Dim x1={BX} y1={BM[1]} x2={BM[0]} y2={BM[1]} start={t9} color={VIO} ticks />
        <Dim x1={BM[0]} y1={BY + BH} x2={BM[0]} y2={BM[1]} start={t8} color={AMB} ticks />
      </FigB>
      <Chip x={980} y={190} start={wf(scene, 1, 'swap corners')} end={wf(scene, 2, 'so')} color={TEAL} soft size={56}>same size → swap corners</Chip>
      <Chip x={980} y={300} start={exact} end={wf(scene, 2, 'so')} color={OK} size={56}>same picture!</Chip>
      <Label x={890} y={440} start={wf(scene, 2, 'center of the box')} end={L4} size={56} color={INK}>center of the box</Label>
      <Fl x={435} y={425} start={t9}  size={64} color={VIO}>9</Fl>
      <Fl x={618} y={590} start={t8}  size={64} color={AMB}>8</Fl>
      <EqSplit x={980} y={230} parts={[[T`18 \div 2`, wf(scene, 3, 'half of')], [T`= 9`, wf(scene, 3, 'half of', 0, 8)]]} />
      <EqSplit x={980} y={340} parts={[[T`16 \div 2`, wf(scene, 3, 'half of', 0, 0, 1)], [T`= 8`, wf(scene, 3, 'half of', 0, 8, 1)]]} />
    </>
  );
};

// ---------- solution 1: triangle ----------
const SolTri: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L7 = L(6), L8 = L(7), L9 = L(8), L10 = L(9);
  const tAcross = wf(scene, 6, 'across is four', 2), tUp = wf(scene, 6, 'up is three', 2);
  const tNine = wf(scene, 4, 'leaving nine', 1);
  const tCancel = wf(scene, 4, "r's cancel");
  const [t3, t4] = sq(scene, 6, 'three four', 'pair');
  const ck = sq(scene, 9, 'three four nine sixteen twenty-five five');
  const five = L9;
  return (
    <>
      <FigB dots={false}>
        <Dot x={B1[0]} y={B1[1]} start={wf(scene, 0, 'join')} r={12} />
        <Dot x={BM[0]} y={BM[1]} start={0} r={14} />
        <Dim x1={B1[0]} y1={B1[1]} x2={BM[0]} y2={BM[1]} start={wf(scene, 0, 'that line')} color={VIO} w={9} />
        <Dim x1={B1[0]} y1={B1[1]} x2={570} y2={560} start={wf(scene, 1, 'across')} color={BLU} w={9} />
        <Dim x1={570} y1={560} x2={BM[0]} y2={BM[1]} start={wf(scene, 1, 'up')} color={AMB} w={9} />
        <RA x={570} y={560} start={wf(scene, 1, 'right triangle')} />
        <Dim x1={BX} y1={560} x2={B1[0]} y2={560} start={wf(scene, 2, 'sits r')} end={L7} color={VIO} w={6} ticks dash="10 8" />
        <Dim x1={B1[0]} y1={BY + BH} x2={B1[0]} y2={560} start={wf(scene, 3, 'sits r')} end={L7} color={VIO} w={6} ticks dash="10 8" />
      </FigB>
      <Fl x={478} y={474} start={wf(scene, 0, 'one radius')} end={five} tex={R} size={56} />
      <Fl x={478} y={474} start={five}  size={64} color={OK}>5</Fl>
      <Fl x={375} y={518} start={wf(scene, 2, 'sits r')} end={L7} tex={R} size={56} />
      <Fl x={405} y={640} start={wf(scene, 3, 'sits r')} end={L7} tex={R} size={56} />
      <Fl x={545} y={625} start={wf(scene, 2, 'nine minus')} end={tAcross} tex={T`9 - r`} size={56} color={BLU} />
      <Fl x={520} y={625} start={tAcross} size={64} color={BLU}>4</Fl>
      <Fl x={650} y={515} start={wf(scene, 3, 'eight minus')} end={tUp} tex={T`8 - r`} size={56} color={AMB} />
      <Fl x={615} y={515} start={tUp} size={64} color={AMB}>3</Fl>
      {/* panel */}
      <Eq x={980} y={190} start={wf(scene, 4, 'r plus')} end={tCancel} tex={T`r + (9 - r)`} />
      <EqSplit x={980} y={190} end={L10} parts={[[T`\textcolor{#ef4343}{\cancel{r}} + (9 - \textcolor{#ef4343}{\cancel{r}})`, tCancel], [T`= 9`, tNine]]} />
      <Eq x={980} y={300} start={wf(scene, 5, 'across minus up')} end={L10} tex={T`(9 - r) - (8 - r) = 1`} />
      <Label x={980} y={410} start={wf(scene, 6, 'two short sides')} end={L10} size={52}>short sides differ by 1</Label>
      <EqSplit x={980} y={480} end={L10} parts={[[T`\text{try } 3`, t3], [T`\text{and } 4`, t4]]} size={56} />
      <EqSplit x={980} y={570} parts={[[T`r = 9 - 4`, wf(scene, 7, 'nine minus four')], [T`= 5`, five]]} size={64} lastColor={OK} />
      <Badge x={1480} y={556} start={five}>r = 5</Badge>
      <div style={{ position: 'absolute', left: 980, top: 730 }}>
        <ChoiceRow size={48} start={wf(scene, 7, 'radius')} greenAt={five} />
      </div>
      <Chime start={lineEnd(scene, 8)} />
      <Label x={980} y={170} start={ck[0] - 20} size={52} color={C.muted}>Check it</Label>
      <EqSplit x={980} y={240} size={64} parts={[[T`3^2`, ck[0]], [T`{}+ 4^2`, ck[1]], [T`= 9`, ck[2]], [T`{}+ 16`, ck[3]], [T`= 25`, ck[4]], [T`= 5^2`, ck[5]]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const [tTest] = sq(scene, 2, 'test');
  const [t8, t6, t10] = sq(scene, 2, 'eight six ten', 'test five');
  const [s64, s36, hund, sq10] = sq(scene, 2, 'sixty-four thirty-six hundred ten', 'ten');
  const tTwoR = wf(scene, 0, 'radii two', 1);
  const fin = lineEnd(scene, 2);
  return (
    <>
      <FigB dots={false}>
        <Dot x={B1[0]} y={B1[1]} start={wf(scene, 0, 'join')} />
        <Dot x={B2[0]} y={B2[1]} start={wf(scene, 0, 'join', 0, 6)} />
        <Dim x1={B1[0]} y1={B1[1]} x2={B2[0]} y2={B2[1]} start={wf(scene, 0, 'two centers')} color={VIO} w={9} />
        <Dim x1={B1[0]} y1={560} x2={B2[0]} y2={560} start={wf(scene, 1, 'across')} color={BLU} w={9} />
        <Dim x1={B2[0]} y1={560} x2={B2[0]} y2={B2[1]} start={wf(scene, 1, 'up')} color={AMB} w={9} />
        <Dim x1={B2[0] + 12} y1={470} x2={862} y2={470} start={wf(scene, 1, 'sixteen')} end={tTest} color={C.muted} w={4} dash="8 8" />
        <RA x={B2[0]} y={560} start={wf(scene, 1, 'up')} />
      </FigB>
      <Fl x={470} y={360} start={tTwoR} end={L3} tex={T`2r`} size={56} color={VIO} />
      <Fl x={570} y={612} start={wf(scene, 1, 'eighteen')} end={tTest} tex={T`18 - 2r`} size={56} color={BLU} />
      <Fl x={980} y={470} start={wf(scene, 1, 'sixteen')} end={tTest} tex={T`16 - 2r`} size={56} color={AMB} />
      <Fl x={570} y={612} start={t8}  size={64} color={BLU}>8</Fl>
      <Fl x={730} y={470} start={t6}  size={64} color={AMB}>6</Fl>
      <Fl x={470} y={360} start={t10}  size={64} color={VIO}>10</Fl>
      <Chip x={980} y={200} start={wf(scene, 2, 'test five')} color={VIO} soft size={56}>test r = 5</Chip>
      <EqSplit x={980} y={330} size={56} parts={[[T`8^2 + 6^2`, s64 - 14], [T`= 64`, s64], [T`{}+ 36`, s36], [T`= 100`, hund], [T`= 10^2`, sq10]]} lastColor={OK} />
      <Fl x={1000} y={470} start={fin - 12} tex={T`\checkmark`} size={72} color={OK} />
      <Label x={1060} y={436} start={fin - 12} end={L4} size={56} color={OK}>r = 5 works</Label>
      <Chime start={fin} />
      <Chip x={980} y={560} start={wf(scene, 3, 'when would')} color={VIO} size={52}>When to use it</Chip>
      <Label x={980} y={660} w={880} start={wf(scene, 3, 'choices to test')} size={56}>Choices to test, no trick in sight</Label>
    </>
  );
};

// ---------- traps ----------
const OX = 1260, OY = 300, U = 24;
const px = (x: number) => OX + U * x;
const py = (y: number) => OY + U * y;
const SkBox: React.FC = () => <rect x={OX} y={OY} width={18 * U} height={16 * U} rx={6} fill="#fff" stroke={INK} strokeWidth={6} />;
const SkCoin: React.FC<{ cx: number; cy: number; r: number; color?: string; clip?: string }> = ({ cx, cy, r, color = GOLD, clip }) => (
  <circle cx={px(cx)} cy={py(cy)} r={r * U} fill={color} fillOpacity={0.35} stroke={color === GOLD ? GOLD_D : color} strokeWidth={5} clipPath={clip} />
);
const Tab: React.FC<{ x: number; letter: string; value: string; start: number; on: [number, number] }> = ({ x, letter, value, start, on }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const active = f >= on[0] && f < on[1];
  return (
    <div style={{ position: 'absolute', left: x, top: 118, opacity: ease(f, start, 8) * (active ? 1 : 0.4), transform: `scale(${active ? 1 : 0.94})`, background: active ? '#fff' : C.bg, border: `5px solid ${RED}`, borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
      {letter} <span style={{ color: INK }}>{value}</span>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const Lc = (i: number) => (i >= 8 ? INF : L(i));
  const RX = 150;
  // trap A
  const [aStack] = sq(scene, 0, 'stacked');
  const [aFour, aMake] = [wf(scene, 0, 'four radii'), wf(scene, 0, 'make sixteen', 1)];
  const [bTen, bEight, bSix4] = sq(scene, 1, 'ten eight sixty-four');
  const bTest = wf(scene, 1, 'across ten');
  // trap C
  const [cSix, cFour, c36, c16, c52] = sq(scene, 2, 'six four thirty-six sixteen fifty-two', 'so test it');
  const [d12, d144] = [wf(scene, 3, 'twelve', 0, 0, 1), wf(scene, 3, 'hundred')];
  // trap D
  const eSixteen = wf(scene, 4, 'sixteen across');
  const dTwo = wf(scene, 5, 'two apart', 0);
  // trap E
  const [eHalf] = sq(scene, 6, 'half');
  const fEighteen = wf(scene, 7, 'eighteen');
  const fSixteen = wf(scene, 7, 'only sixteen', 1);
  return (
    <>
      <Card x={100} y={200} w={1700} h={620} start={0} />
      <Tab x={620} letter="A" value="4" start={0} on={[0, L(2)]} />
      <Tab x={820} letter="C" value="6" start={L(2)} on={[L(2), L(4)]} />
      <Tab x={1020} letter="D" value="8" start={L(4)} on={[L(4), L(6)]} />
      <Tab x={1220} letter="E" value="9" start={L(6)} on={[L(6), INF]} />

      {/* ---- A: 4 ---- */}
      <Label x={RX} y={250} start={aStack} end={L(1)} size={52}>stack both coins up the 16 side</Label>
      <EqSplit x={RX} y={350} end={L(1)} size={64} parts={[[T`4 \times 4`, aFour], [T`= 16`, aMake]]} lastColor={RED} />
      <Eq x={RX} y={250} start={bTest} end={L(2)} tex={T`(18 - 8)^2 + (16 - 8)^2`} size={56} />
      <EqSplit x={RX} y={340} end={L(2)} size={56} parts={[[T`= 10^2`, bTen], [T`{}+ 8^2`, bEight], [T`= 164`, bSix4]]} />
      <EqSplit x={RX} y={430} end={L(2)} size={56} parts={[[T`164 >`, wf(scene, 1, 'far more')], [T`(2r)^2 = 8^2 = 64`, wf(scene, 1, 'two radii')]]} />
      <Chip x={RX} y={550} start={wf(scene, 1, 'the coins')} end={L(2)} color={RED} size={56}>the coins don't touch</Chip>
      <Win from={aStack} to={L(1)}>
        <Svg>
          <SkBox />
          <SkCoin cx={4} cy={12} r={4} />
          <SkCoin cx={4} cy={4} r={4} />
          <Dim x1={px(4)} y1={py(16)} x2={px(4)} y2={py(0)} start={aFour} color={VIO} w={6} ticks />
        </Svg>
        <Fl x={px(11.5)} y={py(8)} start={aFour} size={48} color={VIO}>4 radii</Fl>
        <Fl x={px(18) + 48} y={py(8)} start={aMake} size={56}>16</Fl>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Svg>
          <SkBox />
          <SkCoin cx={4} cy={12} r={4} />
          <SkCoin cx={14} cy={4} r={4} />
        </Svg>
      </Win>

      {/* ---- C: 6 ---- */}
      <EqSplit x={RX} y={250} end={Lc(4)} size={56} parts={[[T`6^2`, cSix], [T`{}+ 4^2`, cFour], [T`= 36`, c36], [T`{}+ 16`, c16], [T`= 52`, c52]]} />
      <Label x={RX} y={350} start={wf(scene, 2, 'across')} end={L(3)} size={52} color={C.muted}>across 6, up 4</Label>
      <EqSplit x={RX} y={440} end={Lc(4)} size={56} parts={[[T`12^2`, d12], [T`= 144`, d144]]} />
      <Eq x={RX} y={540} start={wf(scene, 3, 'would overlap', 0, -30)} end={Lc(4)} tex={T`52 < 144`} size={56} />
      <Chip x={RX} y={650} start={wf(scene, 3, 'would overlap')} end={Lc(4)} color={RED} size={56}>the coins overlap</Chip>
      <Win from={L(2)} to={Lc(4)}>
        <Svg>
          <defs>
            <clipPath id="cl1"><circle cx={px(6)} cy={py(10)} r={6 * U} /></clipPath>
          </defs>
          <SkBox />
          <g opacity={ease(f, L(3), 12)}>
            <SkCoin cx={6} cy={10} r={6} />
            <SkCoin cx={12} cy={6} r={6} />
            <OverlapLens start={wf(scene, 3, 'would overlap')} />
          </g>
        </Svg>
      </Win>

      {/* ---- D: 8 ---- */}
      <Label x={RX} y={250} start={wf(scene, 4, 'floor')} end={L(6)} size={52}>floor to ceiling</Label>
      <EqSplit x={RX} y={350} end={L(6)} size={64} parts={[[T`8 + 8 = 16`, eSixteen]]} />
      <Label x={RX} y={470} start={dTwo - 6} end={L(6)} size={52}>same height, only 2 apart</Label>
      <Chip x={RX} y={570} start={wf(scene, 5, 'need sixteen')} end={L(6)} color={RED} size={56}>touching coins need 16</Chip>
      <Win from={L(4)} to={L(6)}>
        <Svg>
          <SkBox />
          <SkCoin cx={8} cy={8} r={8} />
          <SkCoin cx={10} cy={8} r={8} />
          <Dim x1={px(0) - 26} y1={py(0)} x2={px(0) - 26} y2={py(16)} start={wf(scene, 4, 'floor')} color={RED} w={6} ticks />
          <Dot x={px(8)} y={py(8)} start={wf(scene, 5, 'both centers')} r={12} />
          <Dot x={px(10)} y={py(8)} start={wf(scene, 5, 'both centers')} r={12} />
          <Dim x1={px(8)} y1={py(8) - 36} x2={px(10)} y2={py(8) - 36} start={dTwo - 8} color={RED} w={6} ticks />
        </Svg>
        <Fl x={px(0) - 80} y={py(8)} start={eSixteen} size={56}>16</Fl>
        <Fl x={px(9)} y={py(8) - 76} start={dTwo} size={56} color={RED}>2</Fl>
      </Win>

      {/* ---- E: 9 ---- */}
      <EqSplit x={RX} y={250} end={INF} size={64} parts={[[T`18 \div 2 = 9`, eHalf]]} />
      <Label x={RX} y={350} start={wf(scene, 6, 'spanned')} size={52}>one coin spans the width</Label>
      <EqSplit x={RX} y={470} size={64} parts={[[T`18`, fEighteen], [T`> 16`, fSixteen]]} lastColor={RED} />
      <Chip x={RX} y={590} start={wf(scene, 7, 'fit', 0)} color={RED} size={56}>it won't fit</Chip>
      <Win from={L(6)}>
        <Svg>
          <defs>
            <clipPath id="clE"><rect x={OX} y={OY} width={18 * U} height={16 * U} /></clipPath>
            <clipPath id="clTop"><rect x={OX - 10} y={OY - 400} width={18 * U + 20} height={400} /></clipPath>
          </defs>
          <SkBox />
          <CoinE start={fEighteen} />
          <Dim x1={px(0)} y1={py(7)} x2={px(18)} y2={py(7)} start={wf(scene, 6, 'spanned')} color={VIO} w={6} ticks />
        </Svg>
        <Fl x={px(9)} y={py(16) + 46} start={wf(scene, 6, 'eighteen')} size={56}>18</Fl>
        <Fl x={px(18) + 48} y={py(8)} start={fSixteen} size={56}>16</Fl>
      </Win>
    </>
  );
};
/** Red lens where the two overlapping coins (r = 6) cross. */
const OverlapLens: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <circle cx={px(12)} cy={py(6)} r={6 * U} fill={RED} fillOpacity={0.55 * ease(f, start, 10)} clipPath="url(#cl1)" />;
};
/** The r = 9 coin: clipped to the box until `start`, then its overflow above the box is red. */
const CoinE: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <g>
      <circle cx={px(9)} cy={py(7)} r={9 * U} fill={GOLD} fillOpacity={0.35} stroke={GOLD_D} strokeWidth={5} />
      <g opacity={o}>
        <circle cx={px(9)} cy={py(7)} r={9 * U} fill={RED} fillOpacity={0.5} stroke={RED} strokeWidth={6} clipPath="url(#clTop)" />
      </g>
    </g>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s: number[]; y?: number }> = ({ s, y = 118 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 880, top: y, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      <Seg s={s[0]}>Two matching coins lie in a </Seg>
      <Seg s={s[1]}>50</Seg>
      <Seg s={s[0]}> by </Seg>
      <Seg s={s[2]}>36</Seg>
      <Seg s={s[0]}> box, set up the same way. </Seg>
      <Seg s={s[3]}>What is the radius of each coin?</Seg>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const t50 = wf(scene, 0, 'fifty'), t36 = wf(scene, 0, 'thirty-six');
  const rq = wf(scene, 1, 'radius');
  return (
    <>
      <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <FigV l50={t50} l36={t36} rq={rq} />
      <VCard s={[wf(scene, 0, 'two matching'), t50, t36, wf(scene, 1, "what's")]} y={200} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <FigV l50={0} l36={0} rq={0} />
    <VCard s={[0, 0, 0, 0]} y={118} />
    <Countdown scene={scene} seconds={5} x={1380} y={610} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const PX = 920;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const t25 = wf(scene, 0, 'twenty-five'), t18 = wf(scene, 0, 'eighteen');
  const [pLong, p25] = sq(scene, 1, 'long twenty-five');
  const [pAcross, p7] = sq(scene, 1, 'across seven', 'plus across');
  const [q5, q12] = sq(scene, 2, 'five twelve', 'try');
  const [qDiff, q7] = sq(scene, 2, 'differ seven');
  const tAcross12 = wf(scene, 2, 'across is twelve', 2);
  const tR = wf(scene, 2, 'twenty-five minus');
  const th = wf(scene, 3, 'thirteen');
  const ck = sq(scene, 4, 'twenty-five hundred sixty-nine thirteen');
  void pLong; void qDiff;
  return (
    <>
      <FigV l50={0} l36={0}>
        <Dim x1={VX} y1={VM[1]} x2={VM[0]} y2={VM[1]} start={t25} color={TEAL} ticks />
        <Dim x1={VM[0]} y1={VY + VH} x2={VM[0]} y2={VM[1]} start={t18} color={AMB} ticks />
        <Dot x={VM[0]} y={VM[1]} start={wf(scene, 0, 'center')} r={14} />
        <Dim x1={V1[0]} y1={V1[1]} x2={VM[0]} y2={VM[1]} start={wf(scene, 1, 'long')} color={VIO} w={9} />
        <Dim x1={V1[0]} y1={V1[1]} x2={VM[0]} y2={V1[1]} start={wf(scene, 1, 'across')} color={BLU} w={9} />
        <Dim x1={VM[0]} y1={V1[1]} x2={VM[0]} y2={VM[1]} start={wf(scene, 1, 'across', 0, 12)} color={AMB} w={9} />
        <RA x={VM[0]} y={V1[1]} start={wf(scene, 1, 'across', 0, 20)} size={22} />
      </FigV>
      <Fl x={330} y={418} start={t25} size={64} color={TEAL}>25</Fl>
      <Fl x={595} y={620} start={t18}  size={64} color={AMB}>18</Fl>
      <Fl x={440} y={425} start={wf(scene, 1, 'long')} tex={R} size={56} />
      <Fl x={395} y={592} start={wf(scene, 1, 'across')} end={tAcross12} tex={T`25 - r`} size={56} color={BLU} />
      <Fl x={395} y={592} start={tAcross12}  size={64} color={BLU}>12</Fl>
      <Fl x={668} y={510} start={wf(scene, 1, 'across', 0, 12)} end={q5} tex={T`18 - r`} size={56} color={AMB} />
      <Fl x={588} y={500} start={q5}  size={64} color={AMB}>5</Fl>
      <EqSplit x={PX} y={190} end={L5} parts={[[T`r + (25 - r)`, pLong], [T`= 25`, p25]]} />
      <EqSplit x={PX} y={290} end={L5} parts={[[T`(25 - r) - (18 - r)`, pAcross], [T`= 7`, p7]]} />
      <EqSplit x={PX} y={400} end={L5} size={60} parts={[[T`\text{try } 5`, q5], [T`\text{and } 12`, q12]]} />
      <EqSplit x={PX} y={490} end={L5} size={60} parts={[[T`12 - 5`, q7 - 14], [T`= 7`, q7]]} />
      <EqSplit x={PX} y={600} size={64} parts={[[T`r = 25 - 12`, tR], [T`= 13`, th]]} lastColor={OK} />
      <Badge x={920} y={700} start={th}>r = 13</Badge>
      <Chime start={lineEnd(scene, 3)} />
      <Label x={PX} y={190} start={ck[0] - 20} size={52} color={C.muted}>Check</Label>
      <EqSplit x={900} y={260} size={56} parts={[[T`5^2 + 12^2`, ck[0] - 6], [T`= 25 + 144`, ck[1] - 10], [T`= 169`, ck[2]], [T`= 13^2`, ck[3]]]} lastColor={OK} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <FigB tx={-90} ty={16} s={0.8} labels={false} op={1 - ease(useCurrentFrame(), L3 - 6, 10)}>
        <Dot x={B1[0]} y={B1[1]} start={0} />
        <Dot x={B2[0]} y={B2[1]} start={0} />
        <Dim x1={B1[0]} y1={B1[1]} x2={B2[0]} y2={B2[1]} start={wf(scene, 0, 'right triangle')} color={VIO} w={9} />
        <Dim x1={B1[0]} y1={560} x2={B2[0]} y2={560} start={wf(scene, 0, 'right triangle', 0, 8)} color={BLU} w={9} />
        <Dim x1={B2[0]} y1={560} x2={B2[0]} y2={B2[1]} start={wf(scene, 0, 'right triangle', 0, 14)} color={AMB} w={9} />
        <RA x={B2[0]} y={560} start={wf(scene, 0, 'right triangle', 0, 20)} />
      </FigB>
      <Win from={wf(scene, 0, 'touching coins')} to={L2}>
        <Label x={820} y={250} w={1000} start={0} size={64} weight={900}>Touching coins → a right triangle between their centers</Label>
      </Win>
      <Win from={wf(scene, 1, 'write each')} to={L3 - 4}>
        <Chip x={820} y={250} start={0} color={VIO} size={64}>Write each side with <i>r</i></Chip>
        <Chip x={820} y={400} start={wf(scene, 1, 'pythagoras') - wf(scene, 1, 'write each')} color={GRN} size={64}>then Pythagoras</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Stay sharp!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-center': SolCenter,
  'sol1-triangle': SolTri,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale box with two coins. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Wedged', <span key="u" style={{ color: RED }}>Tight?</span>]}>
    <svg width={577} height={640} viewBox="140 150 640 710">
      <FigAG labSize={88} tag={false} rq={84} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
