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

export const SLUG = '2026-12-24-maya-abc-over-abcd';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;
const NAVY = '#1f2a44';
const LCOL: Record<string, string> = { A: GRN, B: VIO, C: C.amber, D: '#9aa3b2' };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

const W = (t: string) => <span>{t}</span>;
// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
// ---------- the two rows of letter tiles ----------
const STEP = 120, TW = 108, TH = 100;
type Rng = [number, number, number?];
type Rw = {
  cols: number[]; x0: number; y: number; tAt?: number[]; bAt?: number[]; tp?: string; bp?: string;
  colorAt?: number; onlyA?: number; dimD?: number; ellT?: number; ellB?: number;
  lit?: Rng[]; frames?: Rng[]; marks?: [number, 'ok' | 'no', number, number?][]; glow?: [number, number, number, number?][];
  groups?: [number, number, number][]; cut?: [number, number]; end?: number;
};
const stag = (n: number, s0: number, d = 3) => Array.from({ length: n }, (_, i) => s0 + i * d);
const Rows: React.FC<Rw> = ({ cols, x0, y, tAt = [], bAt = [], tp = 'ABC', bp = 'ABCD', colorAt = INF, onlyA = INF, dimD = INF, ellT = INF, ellB = INF, lit = [], frames = [], marks = [], glow = [], groups = [], cut, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const topY = y + 60, botY = y + 174;
  const cx = (i: number) => x0 + i * STEP + STEP / 2;
  const ix = (p: number) => cols.indexOf(p);
  const win = (r: Rng) => f >= r[1] && (r[2] === undefined || f < r[2]);
  const tile = (row: 0 | 1, i: number, a: number) => {
    const p = cols[i];
    const L = row === 0 ? tp[(p - 1) % tp.length] : bp[(p - 1) % bp.length];
    const gl = glow.find((g) => g[0] === row && g[1] === p && win([0, g[2], g[3]]));
    const dim = row === 1 && L === 'D' && f >= dimD ? 1 - 0.75 * ease(f, dimD, 10) : 1;
    const co = L === 'A' || f < onlyA ? ease(f, colorAt, 10) : ease(f, colorAt, 10) * (1 - ease(f, onlyA, 10));
    const yy = row === 0 ? topY : botY;
    return (
      <div key={`${row}-${i}`} style={{ position: 'absolute', left: cx(i) - TW / 2, top: yy, width: TW, height: TH, opacity: ease(f, a, 6) * dim, transform: `scale(${Math.min(1.08, pop(f, a))})` }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: MET }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: LCOL[L], opacity: co }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: '#fff' }}>{L}</div>
        {gl && <div style={{ position: 'absolute', inset: -8, borderRadius: 24, border: `8px solid ${NAVY}`, opacity: ease(f, gl[2], 8), boxShadow: '0 0 18px rgba(31,42,68,0.35)' }} />}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      {lit.filter(win).map((r, k) => { const i = ix(r[0]); return i < 0 ? null : <div key={k} style={{ position: 'absolute', left: cx(i) - TW / 2 - 8, top: topY - 12, width: TW + 16, height: botY + TH - topY + 24, borderRadius: 22, background: VT, opacity: ease(f, r[1], 8) }} />; })}
      {cols.map((p, i) => {
        const a = Math.min(tAt[i] ?? INF, bAt[i] ?? INF);
        return a >= INF ? null : <div key={`n${i}`} style={{ position: 'absolute', left: cx(i) - STEP / 2, top: y - 14, width: STEP, textAlign: 'center', fontSize: 50, fontWeight: 800, color: MET, opacity: ease(f, a, 6) }}>{p}</div>;
      })}
      {cols.map((_, i) => (tAt[i] !== undefined ? tile(0, i, tAt[i]) : null))}
      {cols.map((_, i) => (bAt[i] !== undefined ? tile(1, i, bAt[i]) : null))}
      {groups.map(([row, g, s0], k) => Array.from({ length: Math.floor(cols.length / g) }, (_, j) => {
        const a = s0 + j * 5;
        if (f < a) return null;
        return <div key={`${k}-${j}`} style={{ position: 'absolute', left: cx(j * g) - TW / 2 - 7, top: (row === 0 ? topY : botY) - 7, width: (g - 1) * STEP + TW + 14, height: TH + 14, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${INK}`, opacity: 0.55 * ease(f, a, 8) }} />;
      }))}
      {frames.filter(win).map((r, k) => { const i = ix(r[0]); return i < 0 ? null : (
        <div key={k} style={{ position: 'absolute', left: cx(i) - TW / 2 - 8, top: topY - 10, width: TW + 16, height: botY + TH - topY + 20, boxSizing: 'border-box', borderRadius: 24, border: `8px solid ${NAVY}`, opacity: ease(f, r[1], 8), transform: `scale(${1 + 0.06 * (1 - ease(f, r[1], 10))})` }} />
      ); })}
      {marks.filter((m) => win([0, m[2], m[3]])).map((m, k) => { const i = ix(m[0]); return i < 0 ? null : (
        <div key={k} style={{ position: 'absolute', left: cx(i) - STEP / 2, top: botY + TH, width: STEP, textAlign: 'center', fontSize: 60, fontWeight: 900, color: m[1] === 'ok' ? OK : RED, transform: `scale(${Math.min(1.15, pop(f, m[2]))})` }}>{m[1] === 'ok' ? '✓' : '✗'}</div>
      ); })}
      {f >= ellT && <div style={{ position: 'absolute', left: cx(tAt.filter((a) => a < INF).length) - STEP / 2, top: topY, width: STEP, textAlign: 'center', fontSize: 62, fontWeight: 900, color: MET, lineHeight: `${TH}px`, opacity: ease(f, ellT, 8) }}>…</div>}
      {f >= ellB && <div style={{ position: 'absolute', left: cx(bAt.filter((a) => a < INF).length) - STEP / 2, top: botY, width: STEP, textAlign: 'center', fontSize: 62, fontWeight: 900, color: MET, lineHeight: `${TH}px`, opacity: ease(f, ellB, 8) }}>…</div>}
      {cut && f >= cut[1] && <div style={{ position: 'absolute', left: x0 + cut[0] * STEP - 3, top: topY - 24, width: 0, height: (botY + TH + 24 - (topY - 24)) * ease(f, cut[1], 14), borderLeft: `6px dashed ${RED}` }} />}
    </div>
  );
};

/** Eight blocks of twelve cells, three green first. */
const BarGrid: React.FC<{ x: number; y: number; cell: number; pitch: number; start: number[]; end?: number }> = ({ x, y, cell, pitch, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      {start.map((s, b) => {
        const bx = x + Math.floor(b / 4) * (12 * cell + 60), by = y + (b % 4) * pitch;
        return (
          <div key={b} style={{ opacity: ease(f, s, 8), transform: `scale(${Math.min(1.04, pop(f, s))})` }}>
            {Array.from({ length: 12 }, (_, k) => <div key={k} style={{ position: 'absolute', left: bx + k * cell, top: by, width: cell - 4, height: pitch - 14, borderRadius: 8, background: k < 3 ? OK : '#dfe3ee' }} />)}
          </div>
        );
      })}
    </div>
  );
};

const Swap: React.FC<{ a: string; b: string; at: number; size: number }> = ({ a, b, at: t, size }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= t ? b : a} size={size} color={f >= t ? OK : INK} />;
};

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 500, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Maya writes ABCABCABC… in one row. Right under it she writes ABCDABCDABCD…, so each position has one letter in each row. In the {mk(m1, 'first 100 positions')}, how many positions have {mk(m2, 'the same letter in both rows')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['24', '25', '27', '28', '33'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Strk: React.FC<{ at: number; children: React.ReactNode }> = ({ at: t, children }) => {
  const f = useCurrentFrame();
  return <span style={{ textDecoration: f >= t ? 'line-through' : 'none', textDecorationThickness: 7 }}>{children}</span>;
};
/** Header of a trap: the wrong choice, struck when it is shown wrong. */
const Hdr: React.FC<{ l: string; v: string; a: number; strike?: number; end?: number }> = ({ l, v, a, strike = INF, end }) => (
  <Chip x={150} y={150} start={a} end={end} color={RED} size={56}><Strk at={strike}>{l}  {v}</Strk></Chip>
);

const RA = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const R12 = (n = 12) => RA.slice(0, n);
const ALLN = (n: number, s = 0) => Array.from({ length: n }, () => s);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 10) * (1 - ease(f, scene.frames - 22, 20));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, maskImage: 'linear-gradient(to right, #000 82%, transparent 97%)', WebkitMaskImage: 'linear-gradient(to right, #000 82%, transparent 97%)' }}>
      {[0, 1].map((r) => Array.from({ length: 16 }, (_, k) => {
        const L = r === 0 ? 'ABC'[k % 3] : 'ABCD'[k % 4];
        return <div key={`${r}-${k}`} style={{ position: 'absolute', left: -380 + k * STEP + f * 7, top: 330 + r * 140, width: TW, height: TH, borderRadius: 18, background: MET, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>{L}</div>;
      }))}
    </div>
  );
};

// ---------- question ----------
const X0 = 140;
const Question: SceneComponent = ({ scene }) => {
  const tA = sq(scene, 1, 'a b c a b c a b c', 'writes');
  const bA = sq(scene, 2, 'a b c d a b c d', 'writes');
  const pulses = sq(scene, 4, 'four five seven eight three').map((v) => v - 6);
  return (
    <>
      <Rows cols={R12(9)} x0={X0} y={135} tAt={tA} bAt={bA} ellT={tA[8] + 8} ellB={bA[7] + 8} />
      <QCard x={40} y={490} w={1840} sz={48} m1={wf(scene, 3, 'first one hundred positions')} m2={wf(scene, 3, 'same letter')} />
      <ChoiceRow x={60} y={736} size={52} pulses={pulses} />
    </>
  );
};
const STD = (extra: Partial<Rw> = {}): Rw => ({ cols: R12(9), x0: X0, y: 135, tAt: ALLN(9, -99), bAt: ALLN(8, -99), ellT: -99, ellB: -99, ...extra });

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'first position');
  const k1 = wf(scene, 0, 'matches');
  const t4 = wf(scene, 1, 'fourth');
  const k4 = wf(scene, 1, "doesn't");
  return (
    <>
      <Rows {...STD({ lit: [[1, t1], [4, t4]], marks: [[1, 'ok', k1], [4, 'no', k4]] })} />
      <QCard x={40} y={490} w={1840} sz={48} />
      <ChoiceRow x={60} y={736} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Rows {...STD()} />
    <QCard x={60} y={424} w={1400} sz={48} />
    <ChoiceRow x={60} y={738} size={48} />
    <Countdown scene={scene} seconds={5} x={1660} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the block ----------
const Block: SceneComponent = ({ scene }) => {
  const t0 = at(scene, 0);
  const x0 = 140;
  const tb = wf(scene, 5, 'block');
  const tTop = wf(scene, 0, 'three'), tBot = wf(scene, 0, 'every four') + 6;
  const tw = wf(scene, 1, 'twelve');
  const m = sq(scene, 2, 'a a b b c c', 'starts');
  const n3 = sq(scene, 3, 'a d b a c b a c b d', 'next');
  const n4 = sq(scene, 4, 'c a a b b c c d', 'then');
  const lit = [4, 5, 6, 7, 8].map((p, i): Rng => [p, n3[2 * i + 1], n3[2 * i + 1] + 40]).concat([9, 10, 11, 12].map((p, i): Rng => [p, n4[2 * i + 1], n4[2 * i + 1] + 40]));
  const noM = [4, 5, 6, 7, 8].map((p, i) => [p, 'no', n3[2 * i + 1]] as [number, 'no', number]).concat([9, 10, 11, 12].map((p, i) => [p, 'no', n4[2 * i + 1]] as [number, 'no', number]));
  const barS = tb;
  const f = useCurrentFrame();
  return (
    <>
      <Rows cols={R12()} x0={x0} y={135} tAt={stag(12, t0 + 2, 2)} bAt={stag(12, t0 + 2, 2)} colorAt={t0 + 24} ellT={-99} ellB={-99}
        groups={[[0, 3, tTop], [1, 4, tBot]]} cut={[12, tw]}
        frames={[[1, m[1]], [2, m[3]], [3, m[5]]]} marks={[[1, 'ok', m[1]], [2, 'ok', m[3]], [3, 'ok', m[5]], ...noM]} lit={lit} end={tb} />
      <Chip x={140} y={540} start={tTop} end={at(scene, 1)} color={INK} soft size={52}>top repeats every 3</Chip>
      <Chip x={900} y={540} start={tBot} end={at(scene, 1)} color={INK} soft size={52}>bottom repeats every 4</Chip>
      <Chip x={960} y={540} center start={tw} end={tb} color={VIO} size={54}>both start over after 12</Chip>
      <Chip x={960} y={640} center start={wf(scene, 2, 'three matches')} end={tb} color={OK} size={56}>3 matches</Chip>
      {/* the block shrunk to one bar */}
      {Array.from({ length: 12 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: 180 + k * 130, top: 480, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 16, background: k < 3 ? OK : '#dfe3ee', color: k < 3 ? '#fff' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, barS + k, 8) }}>{k + 1}</div>
      ))}
      <Chip x={180} y={360} start={wf(scene, 5, 'three matches')} color={OK} size={56}>3 matches</Chip>
      <Chip x={960} y={640} center start={wf(scene, 5, 'twelve')} color={INK} soft size={56}>every block of 12</Chip>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const e8 = wf(scene, 0, 'eight');
  const e8b = wf(scene, 0, 'eight times');
  const tw = wf(scene, 0, 'twelve');
  const t96 = wf(scene, 0, 'ninety six');
  const a8 = wf(scene, 1, 'eight');
  const a3 = wf(scene, 1, 'three');
  const a24 = wf(scene, 1, 'twenty four');
  const l = sq(scene, 2, 'seven eight nine hundred', 'left');
  const g = sq(scene, 3, 'match match match no', 'go');
  const cols = [97, 98, 99, 100];
  return (
    <>
      <Chip x={960} y={330} center start={4} end={e8} color={INK} soft size={56}>100 positions: how many blocks of 12?</Chip>
      <BarGrid x={100} y={150} cell={40} pitch={64} start={stag(8, e8 + 2, 6)} />
      <EqSplit x={1250} y={160} parts={[[T`8`, e8b], [T`\times\:12`, tw], [T`= 96`, t96]]} size={64} />
      <EqSplit x={1250} y={290} parts={[[T`8`, a8], [T`\times\:3`, a3], [T`= 24`, a24]]} size={64} lastColor={OK} />
      <Rows cols={cols} x0={720} y={440} tAt={l} bAt={l} colorAt={-99} frames={[[97, g[0]], [98, g[1]], [99, g[2]]]} marks={[[97, 'ok', g[0]], [98, 'ok', g[1]], [99, 'ok', g[2]], [100, 'no', g[3]]]} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const t = wf(scene, 1, 'twenty');
  const end = lineEnd(scene, 1);
  return (
    <>
      <EqSplit x={960} y={250} center size={110} parts={[[T`24`, 4], [T`+\:3`, wf(scene, 0, 'three')], [T`=`, wf(scene, 0, 'makes')], [<Swap key="s" a={T`\square`} b="27" at={t} size={110} />, wf(scene, 0, 'makes')]]} />
      <Badge x={1500} y={320} value="27" start={t} />
      <Confetti x={1500} y={320} start={t} seed={4} />
      <ChoiceRow x={420} y={620} size={64} greenAt={wf(scene, 2, 'choice c', 1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one letter at a time ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const tA = wf(scene, 0, 'start with a', 2);
  const top = sq(scene, 1, 'one four seven');
  const bot = sq(scene, 2, 'one five nine');
  const nl = sq(scene, 3, 'one thirteen twenty five ninety seven', 'twelve');
  const t13 = nl[1], t25 = nl[2], t97 = nl[4];
  const p1 = wf(scene, 4, 'one plus'), z = wf(scene, 4, 'zero'), p2 = wf(scene, 4, 'one plus', 0, 0, 1), e = wf(scene, 4, 'eight');
  const sl = sq(scene, 5, 'b c');
  const n99 = wf(scene, 5, 'ninety nine');
  const e5 = wf(scene, 5, 'nine times');
  const t3 = wf(scene, 6, 'three'), t9 = wf(scene, 6, 'nine'), t27 = wf(scene, 6, 'twenty');
  const g = (row: number, ps: number[], ts: number[]) => ps.map((p, i): [number, number, number, number] => [row, p, ts[i], L[row === 0 ? 2 : 3]]);
  const frame1: Rng = [1, L[3] + 4];
  return (
    <>
      <Rows cols={R12()} x0={X0} y={135} tAt={ALLN(12, -99)} bAt={ALLN(12, -99)} colorAt={-99} ellT={-99} ellB={-99} onlyA={tA} dimD={wf(scene, 6, 'no d')}
        glow={[...g(0, [1, 4, 7], top), ...g(1, [1, 5, 9], bot)]}
        frames={[frame1, [2, sl[0] + 14], [3, sl[1] + 14]]} />
      <Chip x={140} y={470} start={wf(scene, 1, 'one more')} end={L[3]} color={GRN} soft size={52}>top A: 1 more than a multiple of 3</Chip>
      <Chip x={140} y={580} start={wf(scene, 2, 'one more')} end={L[3]} color={VIO} soft size={52}>bottom A: 1 more than a multiple of 4</Chip>
      <Seq x={960} y={424} end={L[5]} items={[['1', nl[0]], ['13', t13], ['25', t25], ['…', t25 + 8], ['97', t97]]} size={64} />
      <Chip x={960} y={512} center start={wf(scene, 3, 'one more')} end={L[5]} color={INK} soft size={52}>1 more than a multiple of 12</Chip>
      <EqSplit x={960} y={620} center end={L[5]} parts={[[T`1\:+`, p1], [T`0 \times 12 = 1`, z], [T`\quad\ldots\quad`, wf(scene, 4, 'up to')], [T`1\:+`, p2], [T`8 \times 12 = 97`, e]]} size={60} />
      <Chip x={960} y={728} center start={wf(scene, 4, 'nine positions')} end={L[5]} color={VIO} size={52}>9 positions</Chip>
      <Chip x={960} y={500} center start={n99} color={OK} soft size={52} end={L[6]}>99 fits in 100 ✓</Chip>
      <Chip x={960} y={610} center start={e5} color={VIO} size={52} end={L[6]}>B and C: 9 each</Chip>
      <Chip x={960} y={500} center start={wf(scene, 6, 'no d')} end={L[7]} color={RED} soft size={52}>no D on top</Chip>
      <EqSplit x={960} y={620} center parts={[[T`3`, t3], [T`\times\:9`, t9], [T`= 27`, t27]]} size={80} lastColor={OK} />
      <Chip x={960} y={734} center start={wf(scene, 7, 'when')} color={VIO} size={52}>Pick it for one letter</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const win = (i: number, kids: React.ReactNode) => <Win from={L[i]} to={i + 1 < L.length ? L[i + 1] : INF}>{kids}</Win>;
  const loose = [97, 98, 99, 100];
  const bAt = (s: number) => stag(4, s, 2);
  const w1 = sq(scene, 1, 'twenty five');
  const t4 = sq(scene, 4, 'four six', 'positions');
  return (
    <>
      {win(0, <>
        <Hdr l="A" v="24" a={wf(scene, 0, 'choice a')} strike={wf(scene, 0, 'forgets')} />
        <BarGrid x={100} y={270} cell={40} pitch={64} start={stag(8, L[0] + 4, 4)} />
        <Rows cols={loose} x0={1300} y={230} tAt={bAt(wf(scene, 0, 'last four'))} bAt={bAt(wf(scene, 0, 'last four'))} colorAt={-99} />
        <Chip x={1540} y={600} center start={wf(scene, 0, 'forgets')} color={RED} size={56}>forgotten</Chip>
        <EqSplit x={160} y={640} parts={[[T`8 \times 3 = 24`, wf(scene, 0, 'counts only')]]} size={64} />
      </>)}
      {win(1, <>
        <Hdr l="B" v="25" a={wf(scene, 1, 'choice b')} strike={wf(scene, 1, 'but')} />
        <EqSplit x={160} y={290} parts={[[T`24 + 1 = 25`, w1[0]]]} size={64} />
        <Rows cols={loose} x0={720} y={400} tAt={bAt(L[1])} bAt={bAt(L[1])} colorAt={-99} frames={[[97, wf(scene, 1, 'one match')], [98, wf(scene, 1, 'three of them')], [99, wf(scene, 1, 'three of them') + 8]]} marks={[[97, 'ok', wf(scene, 1, 'one match')], [98, 'ok', wf(scene, 1, 'three of them')], [99, 'ok', wf(scene, 1, 'three of them') + 8]]} />
      </>)}
      {win(2, <>
        <Hdr l="D" v="28" a={wf(scene, 2, 'choice d')} strike={wf(scene, 2, 'but')} />
        <EqSplit x={160} y={290} parts={[[T`24 + 4 = 28`, wf(scene, 2, 'twenty eight')]]} size={64} />
        <Rows cols={loose} x0={720} y={400} tAt={bAt(L[2])} bAt={bAt(L[2])} colorAt={-99} frames={[[97, wf(scene, 2, 'adds all')], [98, wf(scene, 2, 'adds all') + 6], [99, wf(scene, 2, 'adds all') + 12], [100, wf(scene, 2, 'adds all') + 18]]} marks={[[100, 'no', wf(scene, 2, 'a over d')]]} lit={[[100, wf(scene, 2, 'position one hundred')]]} />
      </>)}
      {win(3, <>
        <Hdr l="E" v="33" a={wf(scene, 3, 'choice e')} />
        <EqSplit x={960} y={420} center parts={[[T`\textcolor{${RED}}{33}`, wf(scene, 3, 'thirty')], [T`\:\leftarrow\:100 \div 3`, wf(scene, 3, 'one hundred')], [W('rounded down'), wf(scene, 3, 'rounded')]]} size={80} />
      </>)}
      {win(4, <>
        <Hdr l="E" v="33" a={L[4]} strike={L[4]} />
        <Rows cols={[1, 2, 3, 4, 5, 6]} x0={600} y={260} tAt={stag(6, L[4], 2)} bAt={stag(6, L[4], 2)} colorAt={-99}
          frames={[[1, wf(scene, 4, 'every')], [2, wf(scene, 4, 'every') + 4], [3, wf(scene, 4, 'every') + 8]]}
          marks={[[4, 'no', t4[0]], [5, 'no', t4[0] + 6], [6, 'no', t4[1]]]} />
        <Label x={960} y={650} start={wf(scene, 4, 'gives none')} size={56} color={RED}>positions 4 to 6: no matches</Label>
      </>)}
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz: number; t: number }> = ({ x, y, w, sz, t }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, t, 8) }}>
      Top row: ABABAB… Bottom row: ABCABCABC… In the first 45 positions, how many positions have the same letter in both rows?
    </div>
  );
};
const VSTD = (extra: Partial<Rw> = {}): Rw => ({ cols: R12(9), x0: X0, y: 135, tp: 'AB', bp: 'ABC', tAt: ALLN(9, -99), bAt: ALLN(9, -99), ellT: -99, ellB: -99, ...extra });
const Variant: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'a b a b', 'top');
  const b = sq(scene, 0, 'a b c a b c', 'bottom');
  const tAt = [...t, ...stag(5, t[3] + 14, 4)];
  const bAt = [...b, ...stag(3, b[5] + 14, 4)];
  return (
    <>
      <Rows {...VSTD({ tAt, bAt, ellT: tAt[8] + 8, ellB: bAt[8] + 8 })} />
      <VQ x={60} y={500} w={1800} sz={54} t={at(scene, 1)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Rows {...VSTD({ tAt: ALLN(9, -99), bAt: ALLN(9, -99), ellT: -99, ellB: -99 })} />
    <VQ x={60} y={480} w={1300} sz={50} t={0} />
    <Countdown scene={scene} seconds={5} x={1630} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const six = wf(scene, 0, 'six', 0, 0, 1);
  const f2 = sq(scene, 1, 'first two', 'only');
  const s7 = wf(scene, 2, 'seven'), f42 = wf(scene, 2, 'forty'), w2 = wf(scene, 2, 'with'), f14 = wf(scene, 2, 'fourteen');
  const m3 = sq(scene, 3, 'match match no', 'go');
  const t2 = wf(scene, 3, 'two');
  const t16 = wf(scene, 4, 'sixteen');
  const cols43 = [43, 44, 45];
  return (
    <>
      <Win from={0} to={L[3]}>
        <Rows cols={R12(8)} x0={X0 + 120} y={135} tp="AB" bp="ABC" tAt={stag(8, 4, 2)} bAt={stag(8, 4, 2)} colorAt={-99}
          cut={[6, six]} frames={[[1, f2[0]], [2, f2[1]]]} marks={[[1, 'ok', f2[0]], [2, 'ok', f2[1]], ...[3, 4, 5, 6].map((p, i) => [p, 'no', wf(scene, 1, 'match') + i * 6] as [number, 'no', number])]} />
        <EqSplit x={420} y={520} parts={[[T`7 \times 6`, s7], [T`= 42`, f42]]} size={64} />
        <EqSplit x={420} y={640} parts={[[T`7 \times 2`, w2], [T`= 14`, f14]]} size={64} />
        <Chip x={1150} y={590} start={wf(scene, 2, 'three positions')} color={VIO} size={54}>3 left</Chip>
      </Win>
      <Win from={L[3]} to={INF}>
        <Rows cols={cols43} x0={780} y={135} tp="AB" bp="ABC" tAt={[0, 0, 0].map(() => L[3])} bAt={[0, 0, 0].map(() => L[3])} colorAt={-99}
          frames={[[43, m3[0]], [44, m3[1]]]} marks={[[43, 'ok', m3[0]], [44, 'ok', m3[1]], [45, 'no', m3[2] + 4]]} />
        <EqSplit x={960} y={520} center parts={[[T`14 + 2 =`, t2], [<Swap key="s" a={T`\square`} b="16" at={t16} size={90} />, t2]]} size={90} />
        <Badge x={1500} y={600} value="16" start={t16} />
        <Confetti x={1500} y={600} start={t16} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const e = L[2];
  return (
    <>
      <Win from={0} to={L[1]}>
        <Rows cols={R12()} x0={X0} y={135} tAt={ALLN(12, -99)} bAt={ALLN(12, -99)} colorAt={-99} cut={[12, wf(scene, 0, 'block')]} frames={[[1, 0], [2, 4], [3, 8]]} />
        <Chip x={960} y={500} center start={wf(scene, 0, 'start over')} color={VIO} size={56}>patterns start over together</Chip>
      </Win>
      <Win from={L[1]} to={e}>
        <BarGrid x={100} y={160} cell={40} pitch={64} start={stag(8, L[1] + 4, 5)} />
        <Rows cols={[97, 98, 99, 100]} x0={1300} y={150} tAt={stag(4, wf(scene, 1, 'leftovers'), 4)} bAt={stag(4, wf(scene, 1, 'leftovers'), 4)} colorAt={-99}
          frames={[[97, wf(scene, 1, 'one by one')], [98, wf(scene, 1, 'one by one') + 6], [99, wf(scene, 1, 'one by one') + 12]]} marks={[[100, 'no', wf(scene, 1, 'one by one') + 18]]} />
        <Chip x={960} y={560} center start={wf(scene, 1, 'multiply')} color={INK} soft size={56}>blocks × matches + leftovers</Chip>
      </Win>
      <SignOff start={e} text="Write two patterns of your own. Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-block': Block,
  'sol1-count': Count,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two rows of letters, one magnified spot. No frames, counts or answer.
export const Thumb: React.FC = () => {
  const n = 7, st = 92, tw = 82;
  const mx = 4 * st + tw / 2; // position 5
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'Letter', <span key="u" style={{ color: RED }}>Again?</span>]}>
      <div style={{ position: 'relative', width: n * st, height: 320 }}>
        {[0, 1].map((r) => Array.from({ length: n }, (_, k) => (
          <div key={`${r}-${k}`} style={{ position: 'absolute', left: k * st, top: 60 + r * 110, width: tw, height: 96, borderRadius: 16, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>{r === 0 ? 'ABC'[k % 3] : 'ABCD'[k % 4]}</div>
        )))}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={n * st + 40} height={340} viewBox={`0 0 ${n * st + 40} 340`}>
          <circle cx={mx} cy={165} r={112} fill="rgba(255,255,255,0.12)" stroke={INK} strokeWidth={13} />
          <line x1={mx + 80} y1={245} x2={mx + 140} y2={325} stroke={INK} strokeWidth={22} strokeLinecap="round" />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
