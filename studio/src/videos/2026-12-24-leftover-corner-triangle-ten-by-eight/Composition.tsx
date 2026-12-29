import { createContext, useContext } from 'react';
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

export const SLUG = '2026-12-24-leftover-corner-triangle-ten-by-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const PNK = '#d6338a';
const TEAL = '#0aa5a5';
const CREAM = '#fff8e8';
const FLAP = '#d9f3e4';
const RX = 1040;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, t]) => w.split('-').map((x): [string, number] => [x, t]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json); throws when the phrase isn't spoken. */
const w = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((x) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== x) k++;
    if (k >= ws.length) throw new Error(`word "${x}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'baseline', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; width?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 56, color = C.ink, width, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, whiteSpace: width ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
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

// ======================= geometry (px; the sheet is drawn OFF-scale on purpose: 1 wide, 0.92 tall, labels say 10 and 8) =======================
type P2 = [number, number];
const SC = 570;
const U = (x: number, y: number): P2 => [270 + SC * x, 714 - SC * y];
const H = 0.92;
const FX = Math.sqrt(1 - H * H); // DF = DC (width 1): exact mirror fold
const EY = (H * H - (1 - FX) * (1 - FX)) / (2 * H); // EF = EC
const A = U(0, 0), B = U(1, 0), Cc = U(1, H), D = U(0, H), E = U(1, EY), F = U(FX, 0);
const mid = (a: P2, b: P2, t = 0.5): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const FigCtx = createContext(1);
const Fig: React.FC<{ s?: number; tx?: number; ty?: number; children?: React.ReactNode }> = ({ s = 1, tx = 0, ty = 0, children }) => (
  <FigCtx.Provider value={s}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
  </FigCtx.Provider>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);
const pl = (pts: P2[]) => pts.map((a) => a.join(',')).join(' ');
const mixc = (a: [number, number, number], b: [number, number, number], t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`;

/** The sheet: quad ABED, the folding flap D-E-C' (C' travels to F), the dashed ghost of the old corner, the crease DE. `p` = fold progress; `crease` = when the crease line appears on the open sheet. */
const Paper: React.FC<{ fold?: number; dur?: number; p?: number; crease?: number }> = ({ fold = -1000, dur = 30, p: pOver, crease = -1000 }) => {
  const f = useCurrentFrame();
  const p = pOver ?? ease(f, fold, dur);
  if (p === 0) {
    return (
      <Svg>
        <polygon points={pl([A, B, Cc, D])} fill={CREAM} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
        <line x1={D[0]} y1={D[1]} x2={E[0]} y2={E[1]} stroke={VIO} strokeWidth={5} strokeDasharray="16 10" opacity={ease(f, crease, 10)} />
      </Svg>
    );
  }
  const dx = E[0] - D[0], dy = E[1] - D[1];
  const t = ((Cc[0] - D[0]) * dx + (Cc[1] - D[1]) * dy) / (dx * dx + dy * dy);
  const foot: P2 = [D[0] + t * dx, D[1] + t * dy];
  const k = Math.cos(Math.PI * p);
  const Cp: P2 = [foot[0] + (Cc[0] - foot[0]) * k, foot[1] + (Cc[1] - foot[1]) * k];
  const b = Math.min(1, Math.max(0, (p - 0.4) / 0.2));
  return (
    <Svg>
      <polygon points={pl([A, B, E, D])} fill={CREAM} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
      <polygon points={pl([D, Cc, E])} fill="none" stroke="#9aa3b8" strokeWidth={3} strokeDasharray="12 10" opacity={Math.min(1, Math.max(0, (p - 0.5) * 4)) * 0.85} />
      <polygon points={pl([D, E, Cp])} fill={mixc([255, 248, 232], [217, 243, 228], b)} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
      <line x1={D[0]} y1={D[1]} x2={E[0]} y2={E[1]} stroke={VIO} strokeWidth={5} strokeDasharray="16 10" opacity={0.4 + 0.6 * p} />
    </Svg>
  );
};

const Poly: React.FC<{ pts: P2[]; fill?: string; fo?: number; stroke?: string; sw?: number; closed?: boolean; start?: number; end?: number }> = ({ pts, fill = 'none', fo = 0.3, stroke = 'none', sw = 5, closed = true, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <Svg>
      {closed ? <polygon points={pl(pts)} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={o} />
        : <polyline points={pl(pts)} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" opacity={o} />}
    </Svg>
  );
};

/** A segment that draws itself (a to b; `b2` = where the far end swings to, from `sw0`, turning about a so the length never changes); optional equal-tick marks. */
const Sg: React.FC<{ a: P2; b: P2; start?: number; end?: number; color?: string; w?: number; dash?: string; ticks?: number; dur?: number; op?: number; b2?: P2; sw0?: number }> = ({
  a, b, start = -100, end = INF, color = VIO, w: sw = 8, dash, ticks = 0, dur = 14, op = 1, b2, sw0 = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a0 = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const a1 = b2 ? Math.atan2(b2[1] - a[1], b2[0] - a[0]) : a0;
  const ang = a0 + (((a1 - a0 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * ease(f, sw0, 26);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const Bp: P2 = [a[0] + len * Math.cos(ang), a[1] + len * Math.sin(ang)];
  const p = ease(f, start, dur);
  const X = mid(a, Bp, p);
  const L = Math.hypot(Bp[0] - a[0], Bp[1] - a[1]) || 1;
  const u: P2 = [(Bp[0] - a[0]) / L, (Bp[1] - a[1]) / L];
  const n: P2 = [-u[1], u[0]];
  const md = mid(a, Bp);
  return (
    <Svg>
      <g opacity={op * ease(f, start, 6) * (1 - ease(f, end - 7, 7))}>
        <line x1={a[0]} y1={a[1]} x2={X[0]} y2={X[1]} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} />
        {p > 0.7 && ticks > 0 && Array.from({ length: ticks }, (_, k) => {
          const off = (k - (ticks - 1) / 2) * 16;
          const cx = md[0] + u[0] * off, cy = md[1] + u[1] * off;
          return <line key={k} x1={cx + n[0] * 17} y1={cy + n[1] * 17} x2={cx - n[0] * 17} y2={cy - n[1] * 17} stroke={color} strokeWidth={6} strokeLinecap="round" />;
        })}
      </g>
    </Svg>
  );
};

const unit = (a: P2, b: P2): P2 => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
/** Square-corner mark at vertex v between the rays toward a and b. */
const RA: React.FC<{ v: P2; a: P2; b: P2; size?: number; color?: string; start?: number; end?: number }> = ({ v, a, b, size = 34, color = VIO, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const u1 = unit(v, a), u2 = unit(v, b);
  const pts: P2[] = [[v[0] + u1[0] * size, v[1] + u1[1] * size], [v[0] + (u1[0] + u2[0]) * size, v[1] + (u1[1] + u2[1]) * size], [v[0] + u2[0] * size, v[1] + u2[1] * size]];
  return <Svg><polyline points={pl(pts)} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="miter" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} /></Svg>;
};

/** A label on the figure: its point plus an offset, always drawn at >= 52 px on screen whatever the zoom. */
const Lbl: React.FC<{ at: P2; dx?: number; dy?: number; start?: number; end?: number; size?: number; color?: string; tex?: string; children?: React.ReactNode }> = ({ at: p, dx = 0, dy = 0, start = -100, end = INF, size = 52, color = C.ink, tex, children }) => {
  const f = useCurrentFrame();
  const s = useContext(FigCtx);
  if (f < start || f >= end) return null;
  const sz = size / s;
  return (
    <div style={{ position: 'absolute', left: p[0] + dx / s, top: p[1] + dy / s, transform: 'translate(-50%, -50%)', fontSize: sz, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {tex ? <Tex tex={tex} size={sz} color={color} /> : children}
    </div>
  );
};

type LetterOpts = { A?: number; B?: number; C?: number; D?: number; E?: number; F?: number; end?: number };
const Letters: React.FC<LetterOpts> = ({ A: a, B: b, C: c, D: d, E: e, F: ff, end = INF }) => {
  const ll = (st: number | undefined, p: P2, dx: number, dy: number, t: string) => (st === undefined ? null : <Lbl at={p} dx={dx} dy={dy} start={st} end={end}>{t}</Lbl>);
  return (
    <>
      {ll(a, A, -40, 34, 'A')}
      {ll(b, B, 40, 34, 'B')}
      {ll(c, Cc, 42, -26, 'C')}
      {ll(d, D, -42, -26, 'D')}
      {ll(e, E, 46, 0, 'E')}
      {ll(ff, F, -24, 34, 'F')}
    </>
  );
};
const NOL = -100;
const ALL: LetterOpts = { A: NOL, B: NOL, C: NOL, D: NOL, E: NOL, F: NOL };
const BEF: P2[] = [B, E, F];
/** The length of the WHOLE side AB: a dimension line under the letters, so the number can't be read as FB. */
const Dim: React.FC<{ start?: number; end?: number; color?: string; children: React.ReactNode }> = ({ start = -100, end = INF, color = C.ink, children }) => {
  const s = useContext(FigCtx);
  const y = A[1] + 88 / s, m = (A[0] + B[0]) / 2, g = 46 / s, t = 12 / s;
  return (
    <>
      {[[A[0], m - g], [B[0], m + g]].map(([a, b]) => (
        <Poly key={a} pts={[[a, y - t], [a, y + t], [a, y], [b, y]]} closed={false} stroke={color} sw={4 / s} start={start} end={end} />
      ))}
      <Lbl at={mid(A, B)} dy={88} start={start} end={end} color={color}>{children}</Lbl>
    </>
  );
};

// ---------- the question card and the five value chips (no letters: A-E are also points of the figure) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: Partial<Record<'sizes' | 'fold' | 'perim', number>> }> = ({ x, y, w: ww, m = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, 0, 8) }}>
      <span style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 48, fontWeight: 800, marginRight: 14 }}>AMC 8-style</span>
      Rectangle ABCD has {mk(m.sizes ?? INF, 'AB = 10 and AD = 8')}. It is folded {mk(m.fold ?? INF, 'along DE, with E on side BC, so that corner C lands on point F on side AB')}, as shown. What is the {mk(m.perim ?? INF, 'perimeter of triangle BEF')}?
    </div>
  );
};

const CH = ['10', '12', '14', '16', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.25, pop(f, greenAt)) : 1)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ======================= scenes =======================
const Intro: SceneComponent = ({ scene }) => {
  const fold = w(scene, 0, 'fold');
  const tri = w(scene, 0, 'triangle');
  return (
    <Fig tx={405}>
      <Paper fold={fold + 6} dur={34} />
      <Poly pts={BEF} fill={AMB} fo={0.4} stroke={AMB} start={tri} />
      <Lbl at={mid(B, F, 0.3)} dy={-42} start={w(scene, 0, 'around')} color="#b86e00" size={72}>?</Lbl>
    </Fig>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const abcd = sq(scene, 1, 'a b c d');
  const ten = w(scene, 1, 'ten');
  const eight = w(scene, 1, 'eight');
  const pulses = ['ten', 'twelve', 'fourteen', 'sixteen', 'eighteen'].map((n) => w(scene, 4, n));
  return (
    <>
      <Fig>
        <Paper fold={w(scene, 2, 'corner c')} dur={34} crease={w(scene, 2, 'd e')} />
        <Poly pts={BEF} fill={AMB} fo={0.35} stroke={AMB} start={w(scene, 3, 'triangle b e f')} />
        <Sg a={D} b={E} start={w(scene, 2, 'd e')} end={w(scene, 2, 'd e') + 46} color={VIO} w={16} op={0.4} />
        <Letters A={abcd[0]} B={abcd[1]} C={abcd[2]} D={abcd[3]} E={w(scene, 2, 'with e', 1)} F={w(scene, 2, 'at f', 1)} />
        <Dim start={ten}>10</Dim>
        <Lbl at={mid(A, D)} dx={-50} start={eight}>8</Lbl>
      </Fig>
      <QCard x={RX} y={110} w={840} m={{ sizes: w(scene, 1, 'equal to ten', 2), fold: w(scene, 2, 'fold along'), perim: w(scene, 3, 'perimeter') }} />
      <ChoiceRow x={RX} y={604} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const sides = sq(scene, 1, 'f b b e e f', 'sides added together');
  return (
    <>
      <Fig>
        <Paper />
        <Poly pts={BEF} fill={AMB} fo={0.35} stroke={AMB} start={w(scene, 0, 'triangle b e f')} />
        <Letters {...ALL} />
        <Dim>10</Dim>
        <Lbl at={mid(A, D)} dx={-50}>8</Lbl>
        <Sg a={F} b={B} start={sides[0]} end={sides[0] + 70} color={AMB} w={16} />
        <Sg a={B} b={E} start={sides[2]} end={sides[2] + 70} color={AMB} w={16} />
        <Sg a={E} b={F} start={sides[4]} end={sides[4] + 70} color={AMB} w={16} />
      </Fig>
      <QCard x={RX} y={110} w={840} />
      <ChoiceRow x={RX} y={604} />
      <Chip x={RX} y={718} start={w(scene, 1, 'three sides')} color={AMB} soft size={52}>FB + BE + EF = ?</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.62} tx={-40} ty={280}>
      <Paper />
      <Poly pts={BEF} fill={AMB} fo={0.35} stroke={AMB} />
      <Letters {...ALL} />
      <Dim>10</Dim>
      <Lbl at={mid(A, D)} dx={-50}>8</Lbl>
    </Fig>
    <QCard x={600} y={90} w={800} />
    <div style={{ position: 'absolute', left: 600, top: 690 }}><ChoiceRowStatic /></div>
    <Countdown scene={scene} seconds={5} x={1650} y={400} tick={TICK} />
  </>
);
const ChoiceRowStatic: React.FC = () => (
  <div style={{ display: 'flex', gap: 16 }}>
    {CH.map((c) => (
      <div key={c} style={{ background: C.card, borderRadius: 18, padding: '8px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{c}</div>
    ))}
  </div>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const open = w(scene, 0, 'folding');
  const shut = w(scene, 0, 'folded');
  const p = 1 - ease(f, open, 22) * (1 - ease(f, shut, 26));
  const dcdf = sq(scene, 1, 'd f d c ten ten', 'landed on');
  const AFt = w(scene, 4, 'f is six', 2);
  return (
    <>
      <Fig>
        <Paper p={p} />
        <Letters {...ALL} />
        {/* L1: DC and DF are the same edge */}
        <Sg a={D} b={Cc} start={w(scene, 1, 'edge d c')} color={TEAL} w={10} ticks={1} op={0.9} />
        <Sg a={D} b={F} start={dcdf[0]} color={TEAL} w={10} ticks={1} op={0.9} />
        <Lbl at={mid(D, Cc)} dx={58} dy={-38} start={dcdf[4]} color={TEAL}>10</Lbl>
        <Lbl at={mid(D, F)} dx={70} dy={-10} start={dcdf[5]} color={TEAL}>10</Lbl>
        {/* L2: triangle ADF */}
        <Poly pts={[A, D, F]} fill={BLU} fo={0.28} stroke={BLU} start={w(scene, 2, 'triangle a d f')} />
        <RA v={A} a={B} b={D} start={w(scene, 2, 'square corner')} color={BLU} />
        <Lbl at={mid(A, D)} dx={-50} start={w(scene, 2, 'eight')} color={BLU}>8</Lbl>
        {/* L4-5 */}
        <Lbl at={mid(A, F)} dy={34} start={AFt} color={BLU}>6</Lbl>
        <Dim start={w(scene, 5, 'ten')}>10</Dim>
        <Lbl at={mid(F, B)} dy={34} start={w(scene, 5, 'four')} color={AMB}>4</Lbl>
        <Sg a={F} b={B} start={w(scene, 5, 'f b is')} color={AMB} w={14} op={0.9} />
      </Fig>
      <EqSplit x={RX} y={170} parts={[[T`DF`, dcdf[0]], [T`= DC`, dcdf[2]], [T`= 10`, dcdf[4]]]} />
      <EqSplit x={RX} y={290} parts={[[T`AF^2`, w(scene, 3, 'theorem')], [T`+\;8^2`, w(scene, 3, 'add')], [T`= 10^2`, w(scene, 3, 'longest')]]} />
      <EqSplit x={RX} y={410} parts={[[T`10^2 - 8^2`, w(scene, 4, 'ten')], [T`= 100`, w(scene, 4, 'one hundred')], [T`-\;64`, w(scene, 4, 'sixty')], [T`= 36`, w(scene, 4, 'thirty')]]} />
      <EqSplit x={RX} y={530} parts={[[T`AF`, w(scene, 4, 'a f')], [T`= 6`, AFt]]} />
      <EqSplit x={RX} y={650} parts={[[T`FB = 10 - 6`, w(scene, 5, 'f b is')], [T`= 4`, w(scene, 5, 'four')]]} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const swap = w(scene, 1, 'for');
  const bc = w(scene, 2, 'whole side');
  const eight = w(scene, 2, 'eight');
  const end = lineEnd(scene, 4);
  const L5 = at(scene, 5);
  return (
    <>
      <Fig>
        <Paper />
        <Letters {...ALL} />
        <Poly pts={BEF} fill={AMB} fo={0.2} />
        <Lbl at={mid(F, B)} dy={34} color={AMB}>4</Lbl>
        {/* L0: EC and EF are the same edge */}
        <Sg a={E} b={Cc} start={w(scene, 0, 'e c')} end={at(scene, 2)} color={PNK} w={10} ticks={2} />
        <Sg a={E} b={F} start={w(scene, 0, 'e f')} end={at(scene, 2)} color={PNK} w={10} ticks={2} b2={Cc} sw0={swap} />
        {/* L2: BE + EC = BC */}
        <Sg a={B} b={E} start={bc - 20} color={AMB} w={14} op={0.85} />
        <Sg a={E} b={Cc} start={bc - 8} color={PNK} w={14} op={0.85} />
        <Lbl at={mid(B, Cc)} dx={60} start={eight}>8</Lbl>
        {/* L5: where E is does not matter */}
        <Lbl at={E} dx={112} start={L5} color={RED} size={84}>?</Lbl>
        <Sg a={[E[0] + 77, E[1] + 30]} b={[E[0] + 147, E[1] - 30]} start={w(scene, 5, 'never')} color={RED} w={10} />
      </Fig>
      <Eq x={RX} y={170} start={0} end={swap} tex={T`FB + BE + EF`} />
      <Eq x={RX} y={170} start={swap} tex={T`FB + BE + EC`} />
      <EqSplit x={RX} y={300} parts={[[T`BE + EC`, w(scene, 2, 'b e')], [T`= BC`, bc]]} />
      <EqSplit x={RX} y={410} parts={[[T`BC = 8`, eight]]} />
      <EqSplit x={RX} y={520} parts={[[T`4`, w(scene, 3, 'four')], [T`+\;8`, w(scene, 3, 'eight')]]} />
      <Badge x={1420} y={728} value="12" start={w(scene, 4, 'twelve')} />
      <Confetti x={1420} y={728} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5), L6 = at(scene, 6);
  const yAt = w(scene, 0, 'let y');
  const cancel = w(scene, 3, 'cancel');
  const three = sq(scene, 5, 'three four five twelve');
  return (
    <>
      <Fig>
        <Paper />
        <Letters {...ALL} />
        <Poly pts={BEF} fill={AMB} fo={0.2} />
        <Lbl at={mid(F, B)} dy={34} color={AMB}>4</Lbl>
        {/* L0: BE = y */}
        <Sg a={B} b={E} start={w(scene, 0, 'of b e')} color={VIO} w={14} op={0.85} />
        <Lbl at={mid(B, E)} dx={-40} start={yAt} end={L5} color={VIO}><span style={{ fontStyle: 'italic' }}>y</span></Lbl>
        {/* L1: EC = EF = 8 - y */}
        <Sg a={E} b={Cc} start={w(scene, 1, 'e c')} end={L5} color={PNK} w={10} ticks={2} />
        <Sg a={E} b={F} start={w(scene, 1, 'e f')} end={L5} color={PNK} w={10} ticks={2} />
        <Lbl at={mid(E, Cc)} dx={-135} start={w(scene, 1, 'eight')} end={L5} color={PNK} tex={T`8 - y`} size={56} />
        <Lbl at={mid(E, F)} dx={-10} dy={-70} start={w(scene, 1, 'e f')} end={L5} color={PNK} tex={T`8 - y`} size={56} />
        {/* L2 */}
        <RA v={B} a={E} b={F} start={w(scene, 2, 'square corner')} color={C.ink} />
        {/* L5: the three sides */}
        <Lbl at={mid(B, E)} dx={-40} start={three[0]} color={VIO}>3</Lbl>
        <Lbl at={mid(E, F)} dx={-10} dy={-62} start={three[2]} color={PNK}>5</Lbl>
      </Fig>
      <Win to={L6}>
        <Eq x={RX} y={170} start={w(scene, 0, 'of b e')} end={INF} tex={T`BE = y`} />
        <EqSplit x={RX} y={280} end={cancel} parts={[[T`y^2`, w(scene, 2, 'so y', 1)], [T`+\;4^2`, w(scene, 2, 'four')], [T`= (8 - y)^2`, w(scene, 2, 'equals')]]} />
        <Eq x={RX} y={280} start={cancel - 7} tex={T`\cancel{y^2} + 4^2 = (8 - y)^2`} />
        <EqSplit x={RX} y={390} parts={[[T`(8 - y)^2 =`, w(scene, 3, 'the square')], [T`64`, w(scene, 3, 'sixty')], [T`-\;16y`, w(scene, 3, 'sixteen')], [T`+\;y^2`, w(scene, 3, 'plus y')]]} end={cancel} />
        <Eq x={RX} y={390} start={cancel - 7} tex={T`(8 - y)^2 = 64 - 16y + \cancel{y^2}`} />
        <EqSplit x={RX} y={500} parts={[[T`16y`, w(scene, 4, 'sixteen y')], [T`= 64`, w(scene, 4, 'sixty')], [T`-\;16`, w(scene, 4, 'minus sixteen', 1)], [T`= 48`, w(scene, 4, 'forty')]]} />
        <EqSplit x={RX} y={610} parts={[[T`y = 3`, w(scene, 4, 'y is three')]]} lastColor={OK} />
        <EqSplit x={RX} y={730} parts={[[T`3`, three[0]], [T`+\;4`, three[1]], [T`+\;5`, three[2]], [T`= 12`, three[3]]]} lastColor={OK} />
      </Win>
      <Label x={RX} y={250} start={L6} width={820} size={64}>Need just one slanted length? Use this way.</Label>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; l1: string; l1b: string; b: number; l2: string; l2At?: number }> = ({ y, start, l1, l1b, b, l2, l2At = start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: RX, top: y, width: 840, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, padding: '10px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: RED, lineHeight: 1.15 }}>{l1}<span style={{ opacity: ease(f, b, 8) }}>{l1b}</span></div>
      <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.15, opacity: ease(f, l2At, 8) }}>{l2}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const tr = w(scene, 4, 'trace');
  return (
    <>
      <Fig>
        <Paper />
        <Letters {...ALL} />
        {/* L0: AF + BC */}
        <Sg a={A} b={F} start={w(scene, 0, 'a f')} end={L1} color={RED} w={14} />
        <Lbl at={mid(A, F)} dy={34} start={w(scene, 0, 'six')} end={L1} color={RED}>6</Lbl>
        <Sg a={B} b={Cc} start={w(scene, 0, 'eight')} end={L1} color={RED} w={14} />
        <Lbl at={mid(B, Cc)} dx={60} start={w(scene, 0, 'eight')} end={L1} color={RED}>8</Lbl>
        {/* L1: AB + BC */}
        <Sg a={A} b={B} start={w(scene, 1, 'side a b', 1)} end={L2} color={RED} w={14} />
        <Dim start={w(scene, 1, 'ten')} end={L2} color={RED}>10</Dim>
        <Sg a={B} b={Cc} start={w(scene, 1, 'plus eight')} end={L2} color={RED} w={14} />
        <Lbl at={mid(B, Cc)} dx={60} start={w(scene, 1, 'plus eight', 1)} end={L2} color={RED}>8</Lbl>
        {/* L2: DF is outside BEF */}
        <Sg a={D} b={F} start={w(scene, 2, 'd f')} end={L3} color={RED} w={14} />
        <Poly pts={BEF} fill={AMB} fo={0.3} stroke={AMB} start={w(scene, 2, 'triangle b e f')} end={L3} />
        {/* L3: FB can't be 8 */}
        <Sg a={F} b={B} start={w(scene, 3, 'f b')} end={L4} color={RED} w={14} />
        <Lbl at={mid(F, B)} dy={34} start={w(scene, 3, 'be eight', 1)} end={w(scene, 3, 'only four')} color={RED}>8?</Lbl>
        <Sg a={A} b={F} start={w(scene, 3, 'a f takes')} end={L4} color={BLU} w={14} />
        <Lbl at={mid(A, F)} dy={34} start={w(scene, 3, 'takes six', 1)} end={L4} color={BLU}>6</Lbl>
        <Lbl at={mid(F, B)} dy={34} start={w(scene, 3, 'only four')} end={L4} color={OK}>4</Lbl>
        {/* L4: trace BEF once */}
        <Sg a={B} b={E} start={tr} end={tr + 150} color={AMB} w={16} dur={24} />
        <Sg a={E} b={F} start={tr + 24} end={tr + 150} color={AMB} w={16} dur={24} />
        <Sg a={F} b={B} start={tr + 48} end={tr + 150} color={AMB} w={16} dur={24} />
      </Fig>
      <TrapCard y={130} start={0} l1="14" l1b=" = 6 + 8" b={w(scene, 0, 'six')} l2="used AF instead of FB" l2At={w(scene, 0, 'used')} />
      <TrapCard y={302} start={L1} l1="18" l1b=" = 10 + 8" b={w(scene, 1, 'ten')} l2="used the whole side AB" l2At={w(scene, 1, 'used')} />
      <TrapCard y={474} start={L2} l1="10" l1b=" = DF" b={w(scene, 2, 'd f')} l2="not a side of triangle BEF" l2At={w(scene, 2, "isn't")} />
      <TrapCard y={646} start={L3} l1="16" l1b=" needs FB = 8" b={w(scene, 3, 'be eight')} l2="but AB = 6 + 4" l2At={w(scene, 3, 'only four')} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig>
      <Paper />
      <Letters {...ALL} />
      <Dim start={w(scene, 0, 'thirteen')}>13</Dim>
      <Lbl at={mid(A, D)} dx={-50} start={w(scene, 0, 'twelve')}>12</Lbl>
      <Poly pts={BEF} fill={AMB} fo={0.3} stroke={AMB} start={w(scene, 1, 'triangle b e f')} />
    </Fig>
    <Label x={RX} y={150} start={0} size={88} color={OK}>Your turn!</Label>
    <Chip x={RX} y={300} start={w(scene, 0, 'thirteen')} color={VIO} soft>AB = 13</Chip>
    <Chip x={RX + 310} y={300} start={w(scene, 0, 'twelve')} color={VIO} soft>AD = 12</Chip>
    <Chip x={RX} y={410} start={w(scene, 1, 'fold')} color={VIO} soft>fold along DE again</Chip>
    <Chip x={RX} y={540} start={w(scene, 1, 'triangle b e f')} color={AMB} size={64}>perimeter of BEF = ?</Chip>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig>
      <Paper />
      <Letters {...ALL} />
      <Dim>13</Dim>
      <Lbl at={mid(A, D)} dx={-50}>12</Lbl>
      <Poly pts={BEF} fill={AMB} fo={0.3} stroke={AMB} />
    </Fig>
    <Label x={RX} y={150} start={0} size={72} color={AMB}>Perimeter of BEF = ?</Label>
    <Label x={RX} y={270} start={0} size={56}>AB = 13, AD = 12</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const d0 = w(scene, 0, 'd f');
  const bcAt = w(scene, 2, 'side b c');
  const L2 = at(scene, 2);
  const sq0 = sq(scene, 0, 'thirteen thirteen twelve one one forty', 'is');
  return (
    <>
      <Fig>
        <Paper />
        <Letters {...ALL} />
        <Poly pts={[A, D, F]} fill={BLU} fo={0.25} stroke={BLU} start={d0} />
        <Sg a={D} b={F} start={d0} color={TEAL} w={10} ticks={1} />
        <Lbl at={mid(D, F)} dx={70} dy={-10} start={sq0[0]} color={TEAL}>13</Lbl>
        <Lbl at={mid(A, D)} dx={-50} color={BLU}>12</Lbl>
        <Lbl at={mid(A, F)} dy={34} start={w(scene, 1, 'a f is five', 3)} color={BLU}>5</Lbl>
        <Lbl at={mid(F, B)} dy={34} start={w(scene, 1, 'thirteen minus five eight', 3)} color={AMB}>8</Lbl>
        <Poly pts={BEF} fill={AMB} fo={0.2} start={w(scene, 1, 'f b is')} />
        <Sg a={B} b={E} start={bcAt - 40} color={AMB} w={14} op={0.85} />
        <Sg a={E} b={Cc} start={bcAt - 28} color={PNK} w={14} op={0.85} />
        <Lbl at={mid(B, Cc)} dx={60} start={w(scene, 2, 'twelve')} color={C.ink}>12</Lbl>
      </Fig>
      <Win to={L2}>
        <EqSplit x={RX} y={170} parts={[[T`13^2`, sq0[1]], [T`-\;12^2`, sq0[2]], [T`= 169`, sq0[3]], [T`-\;144`, sq0[5]]]} />
        <EqSplit x={RX} y={290} parts={[[T`AF^2 = 25`, w(scene, 1, 'twenty')]]} />
        <EqSplit x={RX} y={400} parts={[[T`AF`, w(scene, 1, 'a f is five')], [T`= 5`, w(scene, 1, 'a f is five', 3)]]} />
        <EqSplit x={RX} y={510} parts={[[T`FB = 13 - 5`, w(scene, 1, 'f b is')], [T`= 8`, w(scene, 1, 'thirteen minus five eight', 3)]]} />
      </Win>
      <Win from={L2}>
        <EqSplit x={RX} y={170} parts={[[T`BE + EF`, w(scene, 2, 'other')], [T`= BC`, bcAt], [T`= 12`, w(scene, 2, 'twelve')]]} />
        <EqSplit x={RX} y={290} parts={[[T`8`, w(scene, 2, 'eight')], [T`+\;12`, w(scene, 2, 'plus')]]} />
        <Badge x={1420} y={640} value="20" start={w(scene, 3, 'twenty')} />
        <Confetti x={1420} y={640} start={end} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const swap = w(scene, 0, 'swap');
  return (
    <>
      <Fig>
        <Paper />
        <Letters {...ALL} />
        <Sg a={E} b={Cc} start={2} end={at(scene, 1)} color={PNK} w={10} ticks={2} />
        <Sg a={E} b={F} start={2} end={at(scene, 1)} color={PNK} w={10} ticks={2} b2={Cc} sw0={swap} />
      </Fig>
      <Label x={RX} y={200} start={2} end={at(scene, 1)} size={72} color={VIO} width={820}>Folded edges keep their length</Label>
      <Chip x={RX} y={440} start={w(scene, 0, 'swap')} end={at(scene, 1)} color={PNK} soft>EF = EC</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Now go fold something!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded sheet (off-scale), amber triangle with "?", labels 10 and 8. No answer, no choices.
const THUMB_S = 560;
export const Thumb: React.FC = () => {
  const X = (x: number, y: number): P2 => [105 + THUMB_S * x, 590 - THUMB_S * y];
  const a = X(0, 0), b = X(1, 0), c = X(1, H), d = X(0, H), e = X(1, EY), ff = X(FX, 0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Trace', 'the', <span key="u" style={{ color: AMB }}>Triangle</span>]}>
      <svg width={700} height={680} viewBox="0 0 700 680">
        <polygon points={pl([a, b, e, d])} fill={CREAM} stroke="#333" strokeWidth={6} strokeLinejoin="round" />
        <polygon points={pl([d, c, e])} fill="none" stroke="#9aa3b8" strokeWidth={4} strokeDasharray="12 10" />
        <polygon points={pl([d, e, ff])} fill={FLAP} stroke="#333" strokeWidth={6} strokeLinejoin="round" />
        <polygon points={pl([b, e, ff])} fill={AMB} fillOpacity={0.5} stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
        <line x1={d[0]} y1={d[1]} x2={e[0]} y2={e[1]} stroke={VIO} strokeWidth={6} strokeDasharray="16 10" />
        <text x={b[0] - 90} y={b[1] - 24} fontSize={84} fontWeight={900} fill="#b86e00" textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
        {[[a[0], (a[0] + b[0]) / 2 - 56], [b[0], (a[0] + b[0]) / 2 + 56]].map(([p, q]) => (
          <polyline key={p} points={pl([[p, a[1] + 26], [p, a[1] + 54], [p, a[1] + 40], [q, a[1] + 40]])} fill="none" stroke={C.ink} strokeWidth={5} />
        ))}
        <text x={(a[0] + b[0]) / 2} y={a[1] + 62} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif">10</text>
        <text x={a[0] - 42} y={(a[1] + d[1]) / 2 + 22} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif">8</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
