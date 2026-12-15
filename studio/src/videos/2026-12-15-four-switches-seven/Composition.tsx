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

export const SLUG = '2026-12-15-four-switches-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const BLUE = C.blue;
const R1 = '#0cc281'; // leaves 1
const R2 = '#7b61ff'; // leaves 2
const R4 = '#f59e0b'; // leaves 4
const RC: Record<number, string> = { 1: R1, 2: R2, 4: R4, 8: MET };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** n frames evenly spaced from a to b (inclusive). */
const lerpN = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => Math.round(a + ((b - a) * k) / (n - 1)));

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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the switch row ----------
const SW = 120, STEP = 190, ROWH = 170, LABH = 62;
const Sw: React.FC<{ x: number; y: number; on: number; col: string | null }> = ({ x, y, on, col }) => {
  const lit = on > 0.05 || !!col;
  const bg = col ?? (on > 0.5 ? BLUE : '#c9cedb');
  const k = col ? 1 : on;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: SW, height: 64, borderRadius: 32, background: bg, boxShadow: lit ? `0 0 ${12 + 14 * k}px ${col ?? BLUE}` : 'inset 0 2px 6px rgba(0,0,0,0.12)' }}>
      <div style={{ position: 'absolute', top: 4, left: 4 + k * 56, width: 56, height: 56, borderRadius: '50%', background: '#fff', boxShadow: '0 2px 8px rgba(30,40,80,0.3)' }} />
    </div>
  );
};
const expTex = (i: number) => (i < 10 ? `2^{${i}}` : `2^{${i}}`);
const Row20: React.FC<{
  cx: number; top: number; scale?: number; n?: number; per?: number;
  onAt?: Record<number, number>; colAt?: (i: number) => [string, number] | null;
  label?: (i: number, f: number) => React.ReactNode; labelOp?: number; start?: number; end?: number; dim?: number;
}> = ({ cx, top, scale = 1, n = 20, per = 10, onAt = {}, colAt, label, labelOp = 1, start = 0, end = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const W = per * STEP - (STEP - SW);
  return (
    <div style={{ position: 'absolute', left: cx - (W * scale) / 2, top, width: W, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {Array.from({ length: n }, (_, i) => {
        const x = (i % per) * STEP, y = Math.floor(i / per) * ROWH;
        const c = colAt?.(i);
        const col = c && f >= c[1] ? c[0] : null;
        const lab = label ? label(i, f) : <Tex tex={expTex(i)} size={48} color={C.muted} />;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - 35, top: y, width: SW + 70, height: LABH, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: labelOp, whiteSpace: 'nowrap' }}>{lab}</div>
            <Sw x={x} y={y + LABH} on={onAt[i] === undefined ? 0 : ease(f, onAt[i], 8)} col={col} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card + choice row ----------
const CHOICES = ['210', '455', '595', '735', '4845'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; v?: boolean }> = ({ x = 60, y = 250, w, sz, m = [], v = false }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {v ? (
        <>Pick {mk(g(0), <>four different powers of <Tex tex="2" size={sz} /></>)} from <Tex tex={T`2^{0}`} size={sz} /> to <Tex tex={T`2^{11}`} size={sz} />. Is the sum {mk(g(1), <>a multiple of 7</>)}? How many sums?</>
      ) : (
        <>How many positive integers {mk(g(0), <>less than <Tex tex={T`2^{20}`} size={sz} /></>)} are a sum of {mk(g(1), <>four different powers of <Tex tex="2" size={sz} /></>)} (from {mk(g(2), <><Tex tex={T`2^{0}`} size={sz} /> to <Tex tex={T`2^{19}`} size={sz} /></>)}) and are {mk(g(3), <>multiples of 7</>)}?</>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; redIdx?: number; redAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, redIdx = -1, redAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = i === redIdx && f >= redAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? R2 : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green || red ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- value chips and pattern cards ----------
const VChip: React.FC<{ x: number; y: number; seq: [number, number][]; dia?: number; end?: number }> = ({ x, y, seq, dia = 84, end = INF }) => {
  const f = useCurrentFrame();
  if (f < seq[0][1] || f >= end) return null;
  let cur = seq[0];
  for (const s of seq) if (f >= s[1]) cur = s;
  const p = pop(f, cur[1]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: dia, height: dia, borderRadius: '50%', background: RC[cur[0]], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1.1, p)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }}>
      {cur[0]}
    </div>
  );
};
const PW = 800, PH = 120, PSTEP = 140;
/** A pattern card: four remainder chips with +, and the total. */
const Pat: React.FC<{ x: number; y: number; vals: number[]; starts: number[]; total: number; totStart: number; dim?: number; glow?: number; glowEnd?: number; start?: number; end?: number }> = ({ x, y, vals, starts, total, totStart, dim = 1, glow = INF, glowEnd = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= glow && f < glowEnd;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: PW, height: PH, opacity: ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', borderRadius: 26, border: `5px solid ${g ? R4 : C.line}`, boxShadow: g ? `0 0 24px ${R4}` : '0 4px 14px rgba(30,40,80,0.06)' }} />
      {vals.map((v, i) => (
        <div key={i}>
          {i > 0 && f >= starts[i] && <div style={{ position: 'absolute', left: 30 + i * PSTEP - 40, top: 26, width: 40, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: ease(f, starts[i], 6) }}>+</div>}
          <VChip x={30 + i * PSTEP + 4} y={18} seq={[[v, starts[i]]]} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 30 + 4 * PSTEP - 20, top: 24, opacity: ease(f, totStart, 8), whiteSpace: 'nowrap' }}>
        <Tex tex={`= ${total}`} size={64} color={C.ink} />
      </div>
    </div>
  );
};
const P1 = [1, 1, 1, 4], P2 = [2, 2, 2, 1], P3 = [4, 4, 4, 2];

// ---------- bins ----------
const BW = 560, BH = 280, BX = [70, 680, 1290];
const BCOL = [R1, R2, R4];
const Bin: React.FC<{ i: number; y: number; head: string; exps: number[]; starts: number[]; count?: [string, number, string?]; start?: number; end?: number }> = ({ i, y, head, exps, starts, count, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: BX[i], top: y, width: BW, height: BH, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${BCOL[i]}`, background: '#fff', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 28, top: 10, fontSize: 52, fontWeight: 900, color: BCOL[i] }}>{head}</div>
      {exps.map((e, k) => {
        if (f < starts[k]) return null;
        const p = pop(f, starts[k]);
        return (
          <div key={k} style={{ position: 'absolute', left: 28 + (k % 4) * 100, top: 90 + Math.floor(k / 4) * 92, width: 80, height: 80, borderRadius: '50%', background: BCOL[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1.1, p)})` }}>{e}</div>
        );
      })}
      {count && f >= count[1] && (
        <div style={{ position: 'absolute', right: 30, bottom: 12, fontSize: 96, fontWeight: 900, color: count[2] ?? BCOL[i], transform: `scale(${pop(f, count[1])})`, transformOrigin: '100% 100%' }}>{count[0]}</div>
      )}
    </div>
  );
};
const GROUPS = [
  [0, 3, 6, 9, 12, 15, 18],
  [1, 4, 7, 10, 13, 16, 19],
  [2, 5, 8, 11, 14, 17],
];
const grpOf = (e: number) => e % 3 === 0 ? 0 : e % 3 === 1 ? 1 : 2;
const REMS = [R1, R2, R4];

/** Three small count pills that stay on screen through solution 1. */
const Heads: React.FC<{ start?: number; end?: number }> = ({ start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 112, display: 'flex', justifyContent: 'center', gap: 40, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {[['leaves 1: 7', R1], ['leaves 2: 7', R2], ['leaves 4: 6', R4]].map(([t, c]) => (
        <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{t}</div>
      ))}
    </div>
  );
};

/** Loop ring 1 -> 2 -> 4 -> 1. */
const RingNode = [[0, -1], [0.866, 0.5], [-0.866, 0.5]];
const Ring: React.FC<{ cx: number; cy: number; r?: number; start: number; end?: number; spin?: [number, number]; marks?: number[]; labels?: string[] }> = ({ cx, cy, r = 170, start, end = INF, spin, marks = [], labels }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rot = spin ? 360 * ease(f, spin[0], spin[1] - spin[0]) : 0;
  const vals = [1, 2, 4];
  return (
    <div style={{ position: 'absolute', left: cx - 360, top: cy - 280, width: 720, height: 560, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 720, height: 560, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%' }}>
        <svg width={720} height={560} viewBox="-360 -280 720 560" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle r={r} fill="none" stroke={MET} strokeWidth={8} strokeDasharray="30 18" />
          {[0, 1, 2].map((k) => {
            const a = ((k * 120 + 60 - 90) * Math.PI) / 180;
            const x = Math.cos(a) * r, y = Math.sin(a) * r;
            const ang = (a * 180) / Math.PI + 90;
            return <path key={k} d="M -22 -20 L 22 0 L -22 20 Z" fill={MET} transform={`translate(${x} ${y}) rotate(${ang})`} />;
          })}
        </svg>
        {RingNode.map(([nx, ny], k) => {
          const pulse = marks[k] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - marks[k]) / 22)));
          const lab = labels?.[k];
          return (
            <div key={k} style={{ position: 'absolute', left: 360 + nx * r - (lab ? 120 : 52), top: 280 + ny * r - 52, width: lab ? 240 : 104, height: 104, transform: `rotate(${-rot}deg) scale(${1 + 0.18 * pulse})`, borderRadius: lab ? 52 : '50%', background: REMS[k], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: lab ? 48 : 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>
              {lab ?? vals[k]}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; ends: [number, number]; marks?: [number, number][]; end?: number }> = ({ x0, x1, y, lo, hi, start, ends, marks = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
      ))}
      {marks.map(([v, s]) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />
          <div style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, s, 8) }}>{v}</div>
        </div>
      ))}
    </div>
  );
};

const PICK = { 0: 0, 2: 0, 3: 0, 6: 0 } as Record<number, number>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const [one, two, four, eight] = sq(scene, 0, 'one two four eight', 'double');
  const flips = sq(scene, 0, 'flip four', 'eight');
  const tagAt = [one, two, four, eight];
  const on: Record<number, number> = { 0: flips[0], 2: flips[0] + 9, 3: flips[0] + 18, 6: flips[0] + 27 };
  return (
    <Row20 cx={960} top={250} onAt={on}
      label={(i, f) => {
        if (i < 4) return <span style={{ color: C.ink, fontSize: 56, opacity: ease(f, tagAt[i], 8) }}>{[1, 2, 4, 8][i]}</span>;
        return <span style={{ opacity: ease(f, eight + 8, 12) }}>…</span>;
      }} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [...sq(scene, 4, 'two four five seven four', 'it')];
  return (
    <>
      <Row20 cx={960} top={250 - 190 * k} scale={1 - 0.5 * k} onAt={PICK} labelOp={1 - k} />
      <QCard w={1800} sz={50} y={250} m={[wf(scene, 2, 'less than'), wf(scene, 2, 'four different'), wf(scene, 3, 'from two'), wf(scene, 3, 'multiples of')]} />
      <ChoiceRow x={120} y={500} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [rowEq, pill] = [wf(scene, 0, 'add their'), wf(scene, 0, 'multiple of')];
  return (
    <>
      <Row20 cx={960} top={120} scale={0.6} onAt={PICK} labelOp={0} />
      <Chip x={60} y={330} start={wf(scene, 0, 'four of')} color={BLUE} size={52}>4 ON</Chip>
      <Chip x={330} y={330} start={wf(scene, 0, 'twenty switches')} color={MET} size={52}>of 20 switches</Chip>
      <EqSplit x={960} y={445} center size={64} parts={[[T`\square + \square + \square + \square`, rowEq], [T`= \text{multiple of } 7`, pill]]} />
      <Win from={at(scene, 1)}>
        <EqSplit x={960} y={575} center size={60} parts={[[T`2^{19} + 2^{18} + 2^{17} + 2^{16} < 2^{20}`, wf(scene, 1, 'below')]]} />
        <Label x={960} y={690} start={wf(scene, 1, 'different picks')} size={56}>different picks → different totals</Label>
      </Win>
    </>
  );
};

const QSmall: React.FC<{ v?: boolean }> = ({ v }) => <QCard w={1300} sz={48} y={300} v={v} />;
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Row20 cx={760} top={108} scale={0.6} onAt={PICK} labelOp={0} />
    <QSmall />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: remainders ----------
const Remainders: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const ex1 = (() => { const [a, b, c, d] = sq(scene, 4, 'zero three six eighteen'); return [a, b, c, ...lerpN(c + 6, d - 6, 3), d]; })();
  const ex2 = (() => { const [a, b, c, d] = sq(scene, 5, 'one four seven nineteen'); return [a, b, c, ...lerpN(c + 6, d - 6, 3), d]; })();
  const ex3 = (() => { const [a, b, c, d] = sq(scene, 6, 'two five eight seventeen'); return [a, b, c, ...lerpN(c + 6, d - 6, 2), d]; })();
  const exStarts = [ex1, ex2, ex3];
  const colAt = (i: number): [string, number] | null => {
    const g = grpOf(i);
    const k = GROUPS[g].indexOf(i);
    return [REMS[g], exStarts[g][k]];
  };
  const [e1, e2, e3, e4] = sq(scene, 1, 'one two four eight');
  const leaves = [wf(scene, 1, 'leaves', 0), wf(scene, 1, 'leaves', 0, 0, 1), wf(scene, 1, 'leaves', 0, 0, 2), wf(scene, 1, 'leaves', 0, 0, 3)];
  const sumEq = sq(scene, 6, 'seven seven six twenty', 'only six');
  return (
    <>
      <Row20 cx={960} top={92} scale={0.45} labelOp={0} colAt={colAt} />
      <Chip x={60} y={250} start={wf(scene, 0, 'remainder')} end={L3} color={C.violet} size={52}>÷ 7 → keep the remainder</Chip>
      <Win to={L3}>
        <EqSplit x={80} y={345} parts={[[T`1`, e1], [T`\to ${'\\textcolor{#0cc281}{\\text{leaves } 1}'}`, leaves[0]]]} />
        <EqSplit x={80} y={425} parts={[[T`2`, e2], [T`\to ${'\\textcolor{#7b61ff}{\\text{leaves } 2}'}`, leaves[1]]]} />
        <EqSplit x={80} y={505} parts={[[T`4`, e3], [T`\to ${'\\textcolor{#f59e0b}{\\text{leaves } 4}'}`, leaves[2]]]} />
        <EqSplit x={80} y={585} parts={[[T`8 = 7 + 1`, e4], [T`\to ${'\\textcolor{#0cc281}{\\text{leaves } 1}'}`, leaves[3]]]} />
        <EqSplit x={80} y={665} parts={[[T`16`, wf(scene, 2, 'sixteen')], [T`\to ${'\\textcolor{#7b61ff}{\\text{leaves } 2}'}`, wf(scene, 2, 'leaves', 0, 0, 0)]]} />
        <EqSplit x={80} y={745} parts={[[T`32`, wf(scene, 2, 'thirty-two')], [T`\to ${'\\textcolor{#f59e0b}{\\text{leaves } 4}'}`, wf(scene, 2, 'leaves', 0, 0, 1)]]} />
        <Chip x={880} y={560} start={wf(scene, 2, 'double')} color={C.violet} size={56}>×2</Chip>
      </Win>
      <Ring cx={960} cy={540} start={L3} end={L4 + 6} spin={[L3 + 20, L4 - 10]} marks={[wf(scene, 3, 'one two four', 0), wf(scene, 3, 'one two four', 1), wf(scene, 3, 'one two four', 2)]} />
      {[0, 1, 2].map((g) => (
        <Bin key={g} i={g} y={290} head={['leaves 1', 'leaves 2', 'leaves 4'][g]} exps={GROUPS[g]} starts={exStarts[g]} start={[L4, L5, L6][g]}
          count={[['7', wf(scene, 4, 'seven of them')], ['7', wf(scene, 5, "that's seven")], ['6', wf(scene, 6, 'only six', 1)]][g] as [string, number]} />
      ))}
      <EqSplit x={960} y={650} center size={72} parts={[[T`7`, sumEq[0]], [T`{}+ 7`, sumEq[1]], [T`{}+ 6`, sumEq[2]], [T`= 20`, sumEq[3]]]} lastColor={C.ink} />
    </>
  );
};

// ---------- solution 1: patterns ----------
const Patterns: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const s3 = sq(scene, 3, 'one one one four two two two one', 'seven');
  const s4 = sq(scene, 4, 'four four four two', 'fourteen');
  const [c1, c2, c4] = sq(scene, 1, 'one two four', 'remainder is');
  return (
    <>
      <Heads />
      <Win to={L1}>
        <EqSplit x={960} y={330} center size={64} parts={[[T`\square + \square + \square + \square`, wf(scene, 0, 'four switches')], [T`= \text{multiple of } 7`, wf(scene, 0, 'multiple of')]]} />
      </Win>
      <Win from={L1} to={L3}>
        <EqSplit x={160} y={290} size={60} parts={[[<span key="l">each remainder:</span>, wf(scene, 1, 'each', 0, -6)], [<span key="a" style={{ color: R1 }}>1,</span>, c1], [<span key="b" style={{ color: R2 }}>2 or</span>, c2], [<span key="c" style={{ color: R4 }}>4</span>, c4]]} />
        <EqSplit x={160} y={400} size={60} parts={[[<span key="a">smallest:</span>, wf(scene, 1, 'at least', 0, -6)], [T`1 + 1 + 1 + 1`, wf(scene, 1, 'at least')], [T`= 4`, wf(scene, 1, 'least four', 1)]]} />
        <EqSplit x={160} y={500} size={60} parts={[[<span key="a">biggest:</span>, wf(scene, 1, 'at most', 0, -6)], [T`4 + 4 + 4 + 4`, wf(scene, 1, 'at most')], [T`= 16`, wf(scene, 1, 'sixteen')]]} />
        <NumLine x0={200} x1={1700} y={680} lo={4} hi={16} start={at(scene, 2)} ends={[at(scene, 2) + 6, at(scene, 2) + 14]}
          marks={[[7, wf(scene, 2, 'seven', 0, 0, 0)], [14, wf(scene, 2, 'fourteen')]]} />
      </Win>
      <Pat x={120} y={300} vals={P1} starts={[s3[0], s3[1], s3[2], s3[3]]} total={7} totStart={wf(scene, 3, 'seven')} start={L3 - 1} />
      <Pat x={120} y={450} vals={P2} starts={[s3[4], s3[5], s3[6], s3[7]]} total={7} totStart={wf(scene, 3, 'or')} start={wf(scene, 3, 'or') - 4} />
      <Pat x={120} y={600} vals={P3} starts={[s4[0], s4[1], s4[2], s4[3]]} total={14} totStart={wf(scene, 4, 'fourteen')} start={at(scene, 4)} />
      <Label x={1380} y={470} start={wf(scene, 4, 'nothing else')} size={56} color={RED}>Nothing else works</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5), L6 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const RX = 1000;
  const sumF = [wf(scene, 5, 'two hundred'), wf(scene, 5, 'plus', 0, 0, 0), wf(scene, 5, 'plus', 0, 0, 1)];
  return (
    <>
      <Heads end={L5} />
      <Win to={L5}>
        <Pat x={80} y={440} vals={P1} starts={[0, 0, 0, 0]} total={7} totStart={0} glow={0} glowEnd={at(scene, 3)} end={L5} />
        <Pat x={80} y={570} vals={P2} starts={[0, 0, 0, 0]} total={7} totStart={0} glow={at(scene, 3)} glowEnd={at(scene, 4)} end={L5} />
        <Pat x={80} y={700} vals={P3} starts={[0, 0, 0, 0]} total={14} totStart={0} glow={at(scene, 4)} end={L5} />
        <Chip x={80} y={192} end={at(scene, 3)} start={wf(scene, 1, 'three out of seven')} color={R1} size={52}>3 of the 7 switches</Chip>
        <EqSplit x={80} y={292} end={at(scene, 3)} size={56} parts={[[T`\dfrac{7 \times 6 \times 5}{3 \times 2 \times 1}`, wf(scene, 1, 'seven times')], [T`= 35`, wf(scene, 1, 'thirty-five')]]} />
        <EqSplit x={RX} y={455} size={60} parts={[[T`35 \times 6 =`, wf(scene, 2, 'thirty-five')], [T`210`, wf(scene, 2, 'two hundred')]]} />
        <EqSplit x={RX} y={585} size={60} parts={[[T`35 \times 7 =`, wf(scene, 3, 'thirty-five')], [T`245`, wf(scene, 3, 'two hundred')]]} />
        <EqSplit x={80} y={292} size={56} parts={[[T`\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1}`, wf(scene, 4, 'six leaves-four')], [T`= 20`, wf(scene, 4, 'twenty')]]} />
        <EqSplit x={RX} y={715} size={60} parts={[[T`20 \times 7 =`, wf(scene, 4, 'times seven')], [T`140`, wf(scene, 4, 'one hundred')]]} />
      </Win>
      <Win from={L5}>
        <EqSplit x={960} y={290} center size={84} parts={[[T`210`, sumF[0]], [T`{}+ 245`, sumF[1]], [T`{}+ 140`, sumF[2]]]} />
        <EqSplit x={960} y={420} center size={96} parts={[[T`= 595`, L6]]} lastColor={OK} />
        <Confetti x={1560} y={300} start={end} seed={5} />
      </Win>
      <ChoiceRow x={120} y={620} size={56} start={L5 + 4} greenAt={wf(scene, 6, 'choice c')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const s0 = sq(scene, 0, 'one one one four', 'just one');
  const w2 = sq(scene, 2, 'two two two eight', 'becomes');
  const leaves1 = wf(scene, 2, 'leaves one', 1);
  const f4 = sq(scene, 3, 'four four four two', 'double again');
  const once = wf(scene, 3, 'once more');
  const back = wf(scene, 3, 'back where');
  const X = 90;
  // per-chip value sequences [value, frame]
  const seqs: [number, number][][] = [
    [[1, s0[0]], [2, w2[0]], [4, f4[0]], [8, once], [1, back]],
    [[1, s0[1]], [2, w2[1]], [4, f4[1]], [8, once + 8], [1, back + 6]],
    [[1, s0[2]], [2, w2[2]], [4, f4[2]], [8, once + 16], [1, back + 12]],
    [[4, s0[3]], [8, w2[3]], [1, leaves1], [2, f4[3]], [4, once + 24]],
  ];
  const tag = f >= back ? 'pattern 1 again' : f >= wf(scene, 3, 'pattern three') ? 'pattern 3' : f >= wf(scene, 2, "that's pattern") ? 'pattern 2' : 'pattern 1';
  const showRing = f >= back;
  return (
    <>
      <Win from={s0[0] - 8} to={L4}>
        <Card x={X - 30} y={260} w={640} h={160} start={s0[0] - 8} color={C.line} />
        {seqs.map((q, i) => (
          <VChip key={i} x={X + i * 150} y={300} seq={q} dia={100} />
        ))}
        {[1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: X + i * 150 - 48, top: 308, width: 48, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: ease(f, s0[i], 6) }}>,</div>
        ))}
        <Label x={X + 270} y={200} start={s0[0]} size={52} color={C.muted}>{tag}</Label>
        <Chip x={X} y={470} start={wf(scene, 1, 'double')} color={C.violet} size={56}>×2</Chip>
        <Eq x={X + 160} y={460} start={wf(scene, 1, 'the total')} tex={T`\text{total} \times 2`} size={64} />
        <Label x={X} y={590} start={wf(scene, 1, 'stays')} center={false} size={54} color={OK}>still a multiple of 7</Label>
      </Win>
      <Ring cx={1420} cy={470} start={s0[0]} end={L4 + 4} marks={[]} labels={showRing ? ['pattern 1', 'pattern 2', 'pattern 3'] : undefined} />
      <Win from={L4}>
        <Card x={300} y={330} w={1320} h={200} start={wf(scene, 4, 'when')} color={C.primary} />
        <Label x={960} y={350} start={wf(scene, 4, 'when')} size={64} color={C.primary}>When to use it</Label>
        <Label x={960} y={445} start={wf(scene, 4, 'one pattern')} size={60}>one pattern → the rest for free</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const win = (i: number) => ({ from: L[i], to: i < 4 ? L[i + 1] : INF });
  return (
    <>
      <ChoiceRow x={80} y={120} size={52} />
      <Win {...win(0)}>
        <Card x={40} y={230} w={1840} h={590} start={L[0]} />
        <ChoiceRow x={80} y={120} size={52} redIdx={0} redAt={L[0]} />
        {(() => { const s = sq(scene, 0, 'one one one four', 'covers only'); return <Pat x={120} y={300} vals={P1} starts={s} total={7} totStart={s[3]} />; })()}
        <Pat x={120} y={450} vals={P2} starts={[0, 0, 0, 0]} total={7} totStart={0} start={wf(scene, 0, 'two patterns')} dim={0.35} />
        <Pat x={120} y={600} vals={P3} starts={[0, 0, 0, 0]} total={14} totStart={0} start={wf(scene, 0, 'two patterns')} dim={0.35} />
        <Label x={1000} y={520} start={wf(scene, 0, 'missing')} center={false} size={64} color={RED}>missing</Label>
        <Label x={1000} y={650} start={wf(scene, 0, 'missing')} center={false} size={64} color={RED}>missing</Label>
      </Win>
      <Win {...win(1)}>
        <Card x={40} y={230} w={1840} h={590} start={L[1]} />
        <ChoiceRow x={80} y={120} size={52} redIdx={1} redAt={L[1]} />
        <EqSplit x={120} y={270} size={64} parts={[[T`210 + 245`, wf(scene, 1, 'four hundred')], [T`= 455`, wf(scene, 1, 'fifty-five')]]} />
        {(() => { const s = sq(scene, 1, 'four four four two', 'forgets'); return <Pat x={120} y={450} vals={P3} starts={s} total={14} totStart={wf(scene, 1, 'fourteen')} start={wf(scene, 1, 'forgets') - 4} />; })()}
        <Label x={960} y={600} start={wf(scene, 1, 'forgets')} center={false} size={64} color={RED}>forgotten</Label>
      </Win>
      <Win {...win(2)}>
        <Card x={40} y={230} w={1840} h={590} start={L[2]} />
        <ChoiceRow x={80} y={120} size={52} redIdx={4} redAt={L[2]} />
        <Eq x={120} y={290} start={wf(scene, 2, 'four thousand')} tex={T`4845`} size={110} color={RED} />
        <Label x={120} y={460} start={wf(scene, 2, 'every way')} center={false} size={60}>any 4 of the 20 switches</Label>
        <Label x={120} y={570} start={wf(scene, 2, 'never checks')} center={false} size={64} color={RED}>no ÷ 7 check</Label>
      </Win>
      <Win {...win(3)}>
        <Card x={40} y={230} w={1840} h={590} start={L[3]} />
        <ChoiceRow x={80} y={120} size={52} redIdx={3} redAt={L[3]} />
        {[0, 1, 2].map((g) => (
          <div key={g} style={{ position: 'absolute', left: BX[g], top: 380, width: BW, height: 240, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${g === 2 ? RED : BCOL[g]}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: g === 2 ? RED : BCOL[g] }}>
            <span style={{ position: 'absolute', left: 18, top: 8, fontSize: 48, fontWeight: 900, color: BCOL[g] }}>{['leaves 1', 'leaves 2', 'leaves 4'][g]}</span>
            <TrapBin t={g === 2 ? '7?' : '7'} at={wf(scene, 3, 'every group')} />
          </div>
        ))}
      </Win>
      <Win from={L[4]}>
        <Card x={40} y={230} w={1840} h={590} start={L[4]} />
        <ChoiceRow x={80} y={120} size={52} redIdx={3} redAt={L[4]} />
        <EqSplit x={120} y={260} size={60} parts={[[T`35 \times 7`, wf(scene, 4, 'thirty-five')], [T`= 245`, wf(scene, 4, 'times seven', 1)]]} />
        <EqSplit x={120} y={360} size={60} parts={[[T`245 \times 3`, wf(scene, 4, 'three of')], [T`= 735`, wf(scene, 4, 'seven hundred')]]} />
        {[0, 1, 2].map((g) => (
          <div key={g} style={{ position: 'absolute', left: BX[g], top: 520, width: BW, height: 240, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${BCOL[g]}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: g === 2 ? RED : BCOL[g] }}>
            <span style={{ position: 'absolute', left: 18, top: 8, fontSize: 48, fontWeight: 900, color: BCOL[g] }}>{['leaves 1', 'leaves 2', 'leaves 4'][g]}</span>
            <TrapBin t={g === 2 ? '7' : '7'} at={0} alt={g === 2 ? { t: '6', at: wf(scene, 4, 'only six') } : undefined} />
          </div>
        ))}
      </Win>
    </>
  );
};
const TrapBin: React.FC<{ t: string; at: number; alt?: { t: string; at: number } }> = ({ t, at: a, alt }) => {
  const f = useCurrentFrame();
  const shown = alt && f >= alt.at ? alt.t : t;
  return <span style={{ opacity: ease(f, a, 8), transform: `scale(${alt && f >= alt.at ? pop(f, alt.at) : 1})` }}>{shown}</span>;
};

// ---------- variant ----------
const VROW = { cx: 960, per: 6, n: 12 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Row20 {...VROW} top={150} />
    <Eq x={960} y={560} center start={wf(scene, 0, 'only two')} tex={T`2^{0} \text{ up to } 2^{11}`} size={64} />
    <Label x={960} y={670} start={wf(scene, 1, 'four different')} size={56}>four different powers → a multiple of 7?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Row20 cx={640} per={6} n={12} top={150} scale={0.85} />
    <Label x={640} y={560} start={0} size={56}>four different powers</Label>
    <Eq x={640} y={635} center start={0} tex={T`\text{from } 2^{0} \text{ to } 2^{11}, \text{ multiple of } 7?`} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const tw = wf(scene, 0, 'twelve');
  const gx = [[0, 3, 6, 9], [1, 4, 7, 10], [2, 5, 8, 11]];
  const st = (g: number) => [0, 1, 2, 3].map((k) => tw + g * 4 + k * 3 + 6);
  const colAt = (i: number): [string, number] | null => [REMS[i % 3], st(i % 3)[Math.floor(i / 3)]];
  return (
    <>
      <Win to={L1}>
        <Row20 cx={960} per={6} n={12} top={80} scale={0.5} labelOp={0} colAt={colAt} />
        {[0, 1, 2].map((g) => (
          <Bin key={g} i={g} y={290} head={['leaves 1', 'leaves 2', 'leaves 4'][g]} exps={gx[g]} starts={st(g)} start={tw} count={['4', wf(scene, 0, 'four in', 0, 6 + g * 8)]} />
        ))}
        <Eq x={960} y={620} center start={wf(scene, 0, 'zero')} tex={T`2^{0} \text{ to } 2^{11} = 12 \text{ switches}`} size={60} />
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={160} y={300} size={64} parts={[[T`3 \text{ of } 4 \to`, wf(scene, 1, 'three')], [T`4 \text{ ways}`, wf(scene, 1, 'four ways')]]} />
        <EqSplit x={160} y={430} size={64} parts={[[T`1 \text{ of } 4 \to`, wf(scene, 1, 'one from')], [T`4 \text{ ways}`, wf(scene, 1, 'four ways', 0, 0, 1)]]} />
      </Win>
      <Win from={L2}>
        <EqSplit x={160} y={300} size={64} parts={[[T`4 \times 4 =`, wf(scene, 2, "that's")], [T`16 \text{ per pattern}`, wf(scene, 2, 'sixteen')]]} />
        <EqSplit x={160} y={430} size={72} parts={[[T`16 \times 3`, wf(scene, 2, 'sixteen times')], [T`= 48`, L3]]} lastColor={OK} />
        <Confetti x={1450} y={470} start={end} seed={9} />
        <Badge x={1450} y={470} value="48" start={L3} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const steps: [number, string, string][] = [
    [wf(scene, 0, 'swap'), 'swap for remainders', R1],
    [wf(scene, 0, 'list'), 'list patterns hitting 7 or 14', R2],
    [wf(scene, 0, 'count'), 'count each', R4],
  ];
  return (
    <>
      {steps.map(([s, t, col], i) => (
        <Chip key={i} x={160} y={200 + i * 150} start={s} color={col} size={64}>{`${i + 1}.  ${t}`}</Chip>
      ))}
      <EqSplit x={1060} y={225} size={56} parts={[[T`(\textcolor{#0cc281}{1}, \textcolor{#7b61ff}{2}, \textcolor{#f59e0b}{4})`, wf(scene, 0, 'remainders')]]} />
      <SignOff start={at(scene, 1, 0.1)} text="Happy switching!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-remainders': Remainders,
  'sol1-patterns': Patterns,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 20 switches, four ON, a ÷ 7 badge. No answer, no choices, no remainder colors.
export const Thumb: React.FC = () => {
  const on = new Set([1, 6, 11, 17]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Flip Which', <span key="u" style={{ color: RED }}>Ones?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 580, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 104px)', gap: '22px 18px' }}>
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} style={{ position: 'relative', width: 104, height: 54, borderRadius: 27, background: on.has(i) ? BLUE : '#c9cedb', boxShadow: on.has(i) ? `0 0 22px ${BLUE}` : 'inset 0 2px 5px rgba(0,0,0,0.12)' }}>
              <div style={{ position: 'absolute', top: 4, left: on.has(i) ? 54 : 4, width: 46, height: 46, borderRadius: '50%', background: '#fff', boxShadow: '0 2px 6px rgba(30,40,80,0.3)' }} />
            </div>
          ))}
        </div>
        <div style={{ background: R4, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 7 ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
