import React from 'react';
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

export const SLUG = '2026-11-29-straw-two-snips';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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


// ---------- the straw (drawn to scale: 100 px per cm in its own coordinates) ----------
const STRAW = '#fde9a8';
const TEAL = '#0cc281';
const PURP = '#7b61ff';
const ScaleCtx = React.createContext(1);
const useLs = (n = 48) => n / React.useContext(ScaleCtx);

const Scissors: React.FC<{ color?: string; size?: number }> = ({ color = RED, size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <g stroke={color} strokeWidth={5} fill="none" strokeLinecap="round">
      <circle cx={16} cy={14} r={9} />
      <circle cx={48} cy={14} r={9} />
      <path d="M21 21 L44 58" />
      <path d="M43 21 L20 58" />
    </g>
  </svg>
);

type CutT = { k: number; start?: number; color?: string; scissors?: boolean };
type HlT = { seg: number; color: string; start: number };
const Straw: React.FC<{
  cx?: number; y?: number; scale?: number; len?: number; start?: number; end?: number; lit?: number[]; cuts?: CutT[]; sepAt?: number;
  hl?: HlT[]; pulseEnd?: number; endAt?: number; children?: React.ReactNode;
}> = ({ cx = 960, y = 380, scale = 1, len = 12, start = 0, end = INF, lit = [], cuts = [], sepAt = INF, hl = [], pulseEnd = INF, endAt = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ls = 48 / scale;
  const ks = cuts.filter((c) => f >= (c.start ?? 0)).map((c) => c.k).sort((a, b) => a - b);
  const b = [0, ...ks, len];
  const n = b.length - 1;
  const sep = ease(f, sepAt, 20) * 22;
  const pe = Math.sin(Math.PI * clampN((f - pulseEnd) / 28));
  return (
    <ScaleCtx.Provider value={scale}>
      <div style={{ position: 'absolute', left: cx - (len * 50) * scale, top: y, width: len * 100, height: 60, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
        {Array.from({ length: len - 1 }, (_, i) => i + 1).map((k) => {
          const l = lit[k - 1];
          const on = l !== undefined && f >= l;
          const p = on ? 1 + 0.35 * Math.sin(Math.PI * clampN((f - l) / 16)) : 1;
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: k * 100 - 3, top: 48, width: 6, height: 30, borderRadius: 3, background: on ? TEAL : '#55607a' }} />
              <div style={{ position: 'absolute', left: k * 100 - 60, top: 80, width: 120, textAlign: 'center', fontSize: ls, fontWeight: 800, lineHeight: 1.1, color: on ? TEAL : C.muted, transform: `scale(${p})` }}>{k}</div>
            </div>
          );
        })}
        {[0, len].map((v) => (
          <div key={v} style={{ position: 'absolute', left: v * 100 - 100, top: 80, width: 200, textAlign: 'center', fontSize: ls, fontWeight: 900, lineHeight: 1.1, color: C.muted, opacity: ease(f, endAt, 8), transform: `scale(${v === len ? 1 + 0.3 * pe : 1})` }}>{v}</div>
        ))}
        {Array.from({ length: n }, (_, j) => {
          const shift = (j - (n - 1) / 2) * sep;
          const h = hl.find((q) => q.seg === j && f >= q.start);
          const rad = n === 1 ? 30 : j === 0 ? '30px 6px 6px 30px' : j === n - 1 ? '6px 30px 30px 6px' : 6;
          return <div key={j} style={{ position: 'absolute', left: b[j] * 100 + shift + (j > 0 ? 2 : 0), top: 0, width: (b[j + 1] - b[j]) * 100 - (j > 0 && j < n ? 2 : 0), height: 60, boxSizing: 'border-box', borderRadius: rad, background: h ? h.color : STRAW, border: `4px solid ${h ? h.color : '#e6c566'}`, filter: h ? 'none' : undefined }} />;
        })}
        {cuts.map((c, i) => {
          if (f < (c.start ?? 0)) return null;
          const p = pop(f, c.start ?? 0);
          const col = c.color ?? RED;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: c.k * 100 - 3, top: -36, height: 150, width: 0, borderLeft: `6px dashed ${col}`, opacity: Math.min(1, p) }} />
              {c.scissors !== false && <div style={{ position: 'absolute', left: c.k * 100 - 35, top: -110, transform: `scale(${Math.min(1, p)})` }}><Scissors color={col} /></div>}
            </div>
          );
        })}
        {children}
      </div>
    </ScaleCtx.Provider>
  );
};
const clampN = (v: number) => Math.max(0, Math.min(1, v));

/** A label in the straw's local coordinates (stays 48 px on screen). */
const Lab: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; sz?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, sz = 48, children }) => {
  const f = useCurrentFrame();
  const ls = useLs(sz);
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 300, top: y, width: 600, textAlign: 'center', whiteSpace: 'nowrap', fontSize: ls, fontWeight: 900, lineHeight: 1.1, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.15, pop(f, start))})` }}>{children}</div>;
};
/** A bracket from mark a to mark b (local coords), label under it (or over it when up). */
const Brk: React.FC<{ a: number; b: number; y: number; start: number; end?: number; color?: string; label: string; up?: boolean }> = ({ a, b, y, start, end = INF, color = TEAL, label, up = false }) => {
  const f = useCurrentFrame();
  const ls = useLs(48);
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const w = (b - a) * 100 * ease(f, start, 14);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: a * 100, top: y, width: w, height: 0, borderTop: `8px solid ${color}`, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: a * 100 - 4, top: y + (up ? 0 : -18), width: 8, height: 26, background: color, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: b * 100 - 4, top: y + (up ? 0 : -18), width: 8, height: 26, background: color, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: ((a + b) * 50) - 300, top: up ? y - ls * 1.25 : y + 18, width: 600, textAlign: 'center', whiteSpace: 'nowrap', fontSize: ls, fontWeight: 900, lineHeight: 1.1, color }}>{label}</div>
    </div>
  );
};

/** A flat bar of `len` cm (u px per cm) with a number (shown in the bar). */
const Bar: React.FC<{ x: number; y: number; len: number; u?: number; h?: number; color: string; label?: string; start: number; end?: number; outline?: string; textColor?: string }> = ({ x, y, len, u = 100, h = 64, color, label, start, end = INF, outline, textColor = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: len * u * p, height: h, boxSizing: 'border-box', borderRadius: 14, background: color, border: outline ? `7px solid ${outline}` : 'none', boxShadow: outline ? `0 0 0 6px ${outline}33` : 'none', opacity: (1 - ease(f, end - 7, 7)), overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: textColor, whiteSpace: 'nowrap' }}>{label}</div>
  );
};

// ---------- question card + choices ----------
const CH: [number, number][] = [[1, 11], [2, 11], [1, 5], [1, 4], [1, 3]];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; variant?: boolean; start?: number }> = ({ x = 60, y = 290, w, sz, m = [], variant = false, start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (i: number, children: React.ReactNode) => (m[i] === undefined ? <span>{children}</span> : <Mark on={m[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {variant ? (
        <>A straw is {mk(0, '10 cm')} long, with {mk(1, 'marks at 1, 2, 3, …, 9 cm')}. {mk(2, 'Two different marks are chosen at random, and the straw is cut at both marks.')} What is the {mk(3, 'probability that the three pieces can form a triangle')}?</>
      ) : (
        <>A straw is {mk(0, '12 cm')} long, with {mk(1, 'marks at 1, 2, 3, …, 11 cm')}. {mk(2, 'Two different marks are chosen at random, and the straw is cut at both marks.')} What is the {mk(3, 'probability that the three pieces can form a triangle')}?</>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([a, b], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontSize: Math.max(48, size) }}>{'ABCDE'[i]}</span>
            <Tex tex={T`\dfrac{${a}}{${b}}`} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 55-pair map ----------
const MX = (y: number) => 1100 + 64 * (y - 2);
const MY = (x: number) => 280 + 56 * (x - 1);
const PairMap: React.FC<{ start: number; end?: number; green?: [number, number, number][]; greyRow?: [number, number]; pulse?: number }> = ({ start, end = INF, green = [], greyRow, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const dots: React.ReactNode[] = [];
  for (let x = 1; x <= 10; x++) {
    for (let y = x + 1; y <= 11; y++) {
      const g = green.find(([a, b]) => a === x && b === y);
      const on = g && f >= g[2];
      const grey = greyRow && greyRow[0] === x && f >= greyRow[1];
      const pu = on ? 1 + 0.3 * Math.sin(Math.PI * clampN((f - pulse) / 24)) : 1;
      dots.push(<div key={`${x}-${y}`} style={{ position: 'absolute', left: MX(y) - 15, top: MY(x) - 15, width: 30, height: 30, borderRadius: '50%', background: on ? OK : grey ? '#eceef4' : '#c4cad8', transform: `scale(${on ? Math.min(1.25, pop(f, g![2])) * pu : 1})`, boxShadow: on ? '0 3px 8px rgba(33,196,93,0.4)' : 'none' }} />);
    }
  }
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 880, top: 124, fontSize: 48, fontWeight: 900, color: TEAL, whiteSpace: 'nowrap' }}>left cut ↓</div>
      <div style={{ position: 'absolute', left: 1180, top: 124, fontSize: 48, fontWeight: 900, color: PURP, whiteSpace: 'nowrap' }}>right cut →</div>
      {Array.from({ length: 10 }, (_, i) => (
        <div key={`c${i}`} style={{ position: 'absolute', left: MX(i + 2) - 32, top: 190, width: 64, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1, color: PURP }}>{i + 2}</div>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <div key={`r${i}`} style={{ position: 'absolute', left: 960, top: MY(i + 1) - 24, width: 100, textAlign: 'right', fontSize: 48, fontWeight: 800, lineHeight: 1, color: TEAL }}>{i + 1}</div>
      ))}
      {dots}
      {greyRow && f >= greyRow[1] && <div style={{ position: 'absolute', left: MX(11) + 40, top: MY(greyRow[0]) - 36, fontSize: 64, fontWeight: 900, color: RED, transform: `scale(${pop(f, greyRow[1])})` }}>✗</div>}
    </div>
  );
};
const Tag: React.FC<{ row: number; start: number; text: string }> = ({ row, start, text }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: MX(11) + 40, top: MY(row) - 30, width: 60, height: 60, borderRadius: '50%', background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{text}</div>;
};

// ---------- shape cards (sol2 and variant answer) ----------
const LC: Record<number, string> = { 2: AMB, 3: TEAL, 4: VIO, 5: C.blue };
const Tri: React.FC<{ s: number[]; cx: number; base: number; u?: number; start: number }> = ({ s, cx, base, u = 40, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [p, q, r] = [...s].sort((a, b) => a - b);
  // base r along x, apex at distance q from the left end and p from the right end
  const ax = (q * q - p * p + r * r) / (2 * r);
  const ay = Math.sqrt(Math.max(0, q * q - ax * ax));
  const pts = [[0, 0], [r * u, 0], [ax * u, -ay * u]];
  const W_ = r * u + 20, H_ = ay * u + 20;
  return (
    <svg width={W_} height={H_} style={{ position: 'absolute', left: cx - W_ / 2, top: base - H_ + 10, overflow: 'visible', opacity: ease(f, start, 10), transform: `scale(${0.8 + 0.2 * ease(f, start, 12)})`, transformOrigin: '50% 100%' }}>
      <polygon points={pts.map(([a, b]) => `${a + 10},${b + H_ - 10}`).join(' ')} fill="rgba(33,196,93,0.18)" stroke={OK} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );
};
const Mini: React.FC<{ x: number; y: number; parts: number[]; u?: number; start: number }> = ({ x, y, parts, u = 44, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let acc = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 10}px)` }}>
      {parts.map((v, i) => {
        const l = acc;
        acc += v;
        return <div key={i} style={{ position: 'absolute', left: l * u, top: 0, width: v * u - 4, height: 54, borderRadius: 10, background: LC[v], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{v}</div>;
      })}
    </div>
  );
};
const ShapeCard: React.FC<{ x: number; y: number; w?: number; h?: number; s: number[]; start: number; countAt?: number; count?: string; end?: number }> = ({ x, y, w = 540, h = 290, s, start, countAt = INF, count = '', end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${OK}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), padding: '14px 28px', fontSize: 60, fontWeight: 900 }}>
        {s.join(', ')}
      </div>
      <Tri s={s} cx={x + w / 2} base={y + h - 24} start={start + 4} />
      {f >= countAt && <div style={{ position: 'absolute', left: x + w - 190, top: y + 18, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, countAt)})`, opacity: 1 - ease(f, end - 7, 7) }}>{count}</div>}
    </>
  );
};
const perms = (a: number[]): number[][] => {
  const out: number[][] = [];
  const seen = new Set<string>();
  const go = (cur: number[], rest: number[]) => {
    if (!rest.length) { const k = cur.join(); if (!seen.has(k)) { seen.add(k); out.push(cur); } return; }
    rest.forEach((v, i) => go([...cur, v], [...rest.slice(0, i), ...rest.slice(i + 1)]));
  };
  go([], a);
  return out;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = wf(scene, 0, 'triangle');
  return (
    <>
      <Straw cx={960} y={440} scale={1} cuts={[{ k: 4, start: wf(scene, 0, 'snips') }, { k: 9, start: wf(scene, 0, 'marks') }]} sepAt={wf(scene, 0, 'pieces')} />
      <Chip x={360} y={260} start={0} color={VIO} soft size={52}>Priya</Chip>
      <div style={{ position: 'absolute', left: 960, top: 170, transform: `translateX(-50%) scale(${0.85 + 0.15 * ease(f, tri, 12)})`, opacity: ease(f, tri, 10), background: C.card, border: `5px dashed ${C.line}`, borderRadius: 999, padding: '4px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>△ ?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['one over eleven', 'two over eleven', 'one over five', 'one over four', 'one over three'].map((p) => wf(scene, 5, p));
  const t1 = wf(scene, 2, 'one'), t2 = wf(scene, 2, 'eleven');
  const lit = Array.from({ length: 11 }, (_, i) => Math.round(t1 + ((t2 - t1) * i) / 10));
  return (
    <>
      <Straw cx={960} y={440 - 290 * k} scale={1 - 0.3 * k} lit={lit} pulseEnd={wf(scene, 1, 'twelve')} />
      <QCard y={300} w={1800} sz={50} start={0}
        m={[wf(scene, 1, 'twelve'), wf(scene, 2, 'marks'), wf(scene, 3, 'two'), wf(scene, 4, 'probability')]} />
      <ChoiceRow x={90} y={600} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={130} />
    <ChoiceRow x={60} y={385} size={48} />
    <Chip x={60} y={535} start={wf(scene, 0, 'three pieces')} color={VIO} soft size={48}>3 pieces</Chip>
    <Bar x={400} y={540} len={2.2} color={TEAL} label="a" start={wf(scene, 0, 'pieces')} />
    <Bar x={640} y={540} len={3.2} color={PURP} label="b" start={wf(scene, 0, 'pieces', 0, 6)} />
    <Bar x={980} y={540} len={1.7} color={AMB} label="c" start={wf(scene, 0, 'pieces', 0, 12)} />
    <Label x={60} y={630} center={false} size={52} start={wf(scene, 0, 'any two')}>any two together &gt; the third</Label>
    <EqSplit x={60} y={730} size={66} parts={[[W('probability ='), wf(scene, 1, 'count')], [W('good cut pairs'), wf(scene, 1, 'cut pairs')], [W('÷'), wf(scene, 1, 'out of')], [W('all pairs of marks'), wf(scene, 1, 'all the pairs')]]} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const lg = wf(scene, 0, 'longest');
  return (
    <>
      <Straw cx={960} y={150} scale={0.7} />
      <Win from={0} to={L4}>
        <Bar x={200} y={380} len={3.2} color={TEAL} label="a" start={wf(scene, 0, 'triangle')} />
        <Bar x={560} y={380} len={5.4} color={PURP} label="b" start={wf(scene, 0, 'triangle', 0, 8)} outline={AMB} />
        <Bar x={1140} y={380} len={4.0} color={C.blue} label="c" start={wf(scene, 0, 'triangle', 0, 16)} />
        <Chip x={830} y={290} center start={lg} color={AMB} soft size={48}>the longest piece</Chip>
        <Eq x={200} y={490} start={wf(scene, 1, 'shorter')} tex={T`\text{longest} < \text{other two together}`} size={60} />
        <EqSplit x={200} y={570} size={60} parts={[[T`a + b + c =`, wf(scene, 1, 'all three')], [T`12`, wf(scene, 1, 'twelve')]]} />
        <Eq x={200} y={650} start={wf(scene, 2, 'half')} tex={T`\text{longest} < 12 - \text{longest}`} size={60} />
        <EqSplit x={200} y={730} size={60} parts={[[T`\text{longest} < \text{half of}`, wf(scene, 2, 'half')], [T`12`, wf(scene, 2, 'twelve')]]} />
        <Chip x={1050} y={732} start={wf(scene, 2, 'five')} color={OK} size={52}>every piece ≤ 5 cm</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <Bar x={300} y={380} len={6} color={PURP} label="6" start={wf(scene, 3, 'six')} />
        <Bar x={300} y={490} len={3} color={TEAL} start={wf(scene, 3, 'the other')} />
        <Bar x={600} y={490} len={3} color={C.blue} start={wf(scene, 3, 'the other', 0, 8)} />
        <Brk2 x0={300} x1={900} y={578} start={wf(scene, 3, 'add to six', 2)} label="6 together" color={AMB} />
        <Chip x={1050} y={480} start={wf(scene, 3, 'lies flat')} color={RED} size={52}>flat: no triangle</Chip>
        <Chip x={1050} y={580} start={wf(scene, 3, 'no good')} color={RED} soft size={52}>no good</Chip>
      </Win>
    </>
  );
};
/** A bracket in screen coordinates. */
const Brk2: React.FC<{ x0: number; x1: number; y: number; start: number; label: string; color: string }> = ({ x0, x1, y, start, label, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * ease(f, start, 14), borderTop: `8px solid ${color}`, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: x0, top: y - 16, width: 8, height: 26, background: color }} />
      <div style={{ position: 'absolute', left: x1 - 8, top: y - 16, width: 8, height: 26, background: color }} />
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 300, top: y + 16, width: 600, textAlign: 'center', fontSize: 52, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};

// ---------- solution 1: how many pairs ----------
const Total: SceneComponent = ({ scene }) => (
  <>
    <Straw cx={500} y={240} scale={0.75} />
    <EqSplit x={100} y={430} size={66} parts={[[W('first mark:'), wf(scene, 0, 'first mark')], [T`11`, wf(scene, 0, 'eleven')], [W('choices'), wf(scene, 0, 'choices')]]} lastColor={C.ink} />
    <EqSplit x={100} y={530} size={66} parts={[[W('second mark:'), wf(scene, 0, 'second')], [T`10`, wf(scene, 0, 'ten')], [W('choices'), wf(scene, 0, 'ten', 0, 8)]]} />
    <EqSplit x={100} y={630} size={66} parts={[[T`11`, wf(scene, 1, 'eleven')], [T`\times 10`, wf(scene, 1, 'times')], [T`\div 2`, wf(scene, 1, 'over')], [T`= 55`, wf(scene, 1, 'fifty-five')], [W('pairs'), wf(scene, 1, 'pairs')]]} lastColor={C.ink} />
    <Chip x={100} y={740} start={wf(scene, 1, 'counted twice')} color={VIO} soft size={48}>each pair counted twice</Chip>
    <PairMap start={wf(scene, 1, 'fifty-five')} />
  </>
);

// ---------- solution 1: walk the left cut ----------
const sched = (s: [number, number][], f: number, dflt = -1) => {
  let v = dflt;
  for (const [fr, k] of s) if (f >= fr) v = k;
  return v;
};
const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const lkS: [number, number][] = [[w(0, 'left cut'), 4], [w(2, 'cut at one', 2), 1], [w(3, 'cut at two', 2), 2], [w(4, 'cut at three', 2), 3], [w(4, 'cut at four', 2), 4], [w(5, 'cut at five', 2), 5]];
  const eight5 = sq(scene, 4, 'seven eight', 'cut at three');
  const four5 = sq(scene, 4, 'seven eight nine', 'cut at four');
  const six = sq(scene, 5, 'seven eight nine ten', 'five');
  const rkS: [number, number][] = [[w(1, 'right cut'), 8], [w(3, 'is at seven', 2), 7], [eight5[0], 7], [eight5[1], 8], [four5[0], 7], [four5[1], 8], [four5[2], 9], [six[0], 7], [six[1], 8], [six[2], 9], [six[3], 10]];
  const lk = sched(lkS, f);
  const rk = sched(rkS, f);
  const cuts: CutT[] = [];
  if (lk > 0) cuts.push({ k: lk, color: TEAL, scissors: false });
  if (rk > 0 && f >= rkS[0][0]) cuts.push({ k: rk, color: PURP, scissors: false });
  const goodAt = w(3, 'one pair');
  const base: HlT[] = [{ seg: 0, color: TEAL, start: w(0, 'first piece') }, { seg: 2, color: PURP, start: w(1, 'last piece') }];
  const hl2: HlT[] = f >= goodAt ? [0, 1, 2].map((seg) => ({ seg, color: OK, start: goodAt })) : base;
  const green: [number, number, number][] = [
    [2, 7, goodAt],
    [3, 7, eight5[0]], [3, 8, eight5[1]],
    [4, 7, four5[0]], [4, 8, four5[1]], [4, 9, four5[2]],
    [5, 7, six[0]], [5, 8, six[1]], [5, 9, six[2]], [5, 10, six[3]],
  ];
  const L4 = L(3);
  const t4 = sq(scene, 3, 'two five five', 'one pair');
  const lab = (i: number, x: number) => <Lab key={i} x={x} y={-100} start={t4[i]} end={L(4)} color={OK}>{['2', '5', '5'][i]}</Lab>;
  return (
    <>
      <Straw cx={500} y={240} scale={0.75} cuts={cuts} hl={hl2}>
        {/* L3: the two other pieces add to 11 */}
        <Brk a={1} b={12} y={170} start={w(2, 'add to')} end={L4} color={C.blue} label="11" />
        <Brk a={1} b={8} y={-24} up start={w(2, 'six or more')} end={L4} color={RED} label="≥ 6" />
        {/* L4: 2, 5, 5 */}
        {lab(0, 100)}{lab(1, 450)}{lab(2, 950)}
      </Straw>
      <Chip x={100} y={455} start={w(0, 'five or less')} color={TEAL} soft size={48}>left cut ≤ 5</Chip>
      <Chip x={100} y={540} start={w(1, 'five or less')} color={PURP} soft size={48}>last piece ≤ 5</Chip>
      <Chip x={100} y={625} start={w(1, 'seven or more', 2)} color={PURP} soft size={48}>right cut ≥ 7</Chip>
      <Eq x={480} y={625} start={w(1, 'seven or more', 2)} tex={T`12 - 5 = 7`} size={48} color={PURP} />
      <PairMap start={0} green={green} greyRow={[1, w(2, 'no good')]} pulse={L(6)} />
      <Tag row={2} start={w(3, 'one pair')} text="1" />
      <Tag row={3} start={w(4, 'two pairs')} text="2" />
      <Tag row={4} start={w(4, 'three pairs')} text="3" />
      <Tag row={5} start={w(5, 'four pairs')} text="4" />
      <EqSplit x={100} y={745} size={66} parts={[[T`1`, w(6, 'one')], [T`+ 2`, w(6, 'two')], [T`+ 3`, w(6, 'three')], [T`+ 4`, w(6, 'four')], [T`= 10`, w(6, 'ten')], [W('good pairs'), w(6, 'good pairs')]]} />
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  return (
    <>
      <EqSplit x={100} y={170} size={72} parts={[[T`P =`, at(scene, 0)], [T`\text{10 good}`, wf(scene, 0, 'ten')], [T`\div`, wf(scene, 0, 'out of')], [T`\text{55 pairs}`, wf(scene, 0, 'fifty-five')]]} />
      <EqSplit x={100} y={340} size={68} parts={[[T`\dfrac{10}{55} =`, wf(scene, 1, 'ten')], [T`\dfrac{10 \div 5}{55 \div 5}`, wf(scene, 1, 'by five', 0, -4)]]} />
      <EqSplit x={720} y={340} size={68} parts={[[T`= \dfrac{2}{11}`, wf(scene, 2, 'two')]]} lastColor={OK} />
      <ChoiceRow x={90} y={620} size={52} greenAt={end - 6} />
      <Confetti x={1500} y={330} start={end} seed={5} />
      <Badge x={1500} y={330} value="2/11" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const SX = [100, 680, 1260];
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const shapes = [[2, 5, 5], [3, 4, 5], [4, 4, 4]];
  const cardAt = [w(2, 'two'), w(2, 'three', 0, 0, 1), w(2, 'four four four')];
  const cardAt3 = [sq(scene, 2, 'two', 'one piece')[0], sq(scene, 2, 'three', 'spread them out')[0], sq(scene, 2, 'four four four', 'three four five or')[0]];
  const orderAt = [w(3, 'has three', 1), w(3, 'has six', 1), w(3, 'has one', 1)];
  const counts = ['×3', '×6', '×1'];
  const ordersFor = shapes.map((s) => perms(s));
  const rowStart = (c: number, i: number) => orderAt[c] + i * 7 - 8;
  void cardAt;
  void L4;
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={100} y={170} size={72} parts={[[T`\square + \square + \square =`, w(0, 'three whole')], [T`12`, w(0, 'twelve')]]} />
        <Chip x={1000} y={180} start={w(0, 'three whole numbers')} color={VIO} soft size={52}>3 whole numbers</Chip>
        <Chip x={1000} y={290} start={w(0, 'five or less')} color={OK} size={52}>each ≤ 5</Chip>
        <EqSplit x={100} y={400} size={72} parts={[[T`5 + 5 + 5 =`, w(1, 'five five five')], [T`15`, w(1, 'fifteen')]]} />
        <EqSplit x={100} y={540} size={72} parts={[[T`15 - 12 =`, w(1, 'take three')], [T`3`, w(1, 'three away', 0)]]} />
        <Chip x={1000} y={550} start={w(1, 'take three')} color={RED} soft size={52}>take 3 away</Chip>
      </Win>
      {shapes.map((s, c) => (
        <ShapeCard key={c} x={SX[c]} y={150} s={s} start={cardAt3[c]} countAt={orderAt[c]} count={counts[c]} end={L6} />
      ))}
      {shapes.map((s, c) => ordersFor[c].map((p, i) => (
        <Win key={`${c}-${i}`} from={0} to={L5}>
          <Mini x={SX[c] + 20} y={470 + i * 62} parts={p} start={rowStart(c, i)} />
        </Win>
      )))}
      <Eq x={960} y={520} center start={w(4, 'three plus six')} end={L6} tex={T`3 + 6 + 1 = 10`} size={96} color={OK} />
      <Chip x={960} y={680} center start={w(4, 'good pairs')} end={L6} color={OK} size={56}>10 good pairs</Chip>
      <Chip x={1500} y={690} start={w(4, 'again')} end={L6} color={VIO} soft size={56}>again!</Chip>
      <Win from={L6} to={INF}>
        <Card x={300} y={150} w={1320} h={420} start={L6} color={VIO} />
        <Label x={960} y={200} start={w(5, 'when would')} size={64} color={VIO}>When to use it</Label>
        <Label x={960} y={330} start={w(5, 'when the', 0, 0)} size={68} weight={900}>small total</Label>
        <Label x={960} y={440} start={w(5, 'only a few')} size={68} weight={900} color={OK}>only a few shapes</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; from: number; a0: number; a1: number; children: React.ReactNode }> = ({ x, y, w, h, from, a0, a1, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const act = f >= a0 && f < a1;
  const op = ease(f, from, 8) * (act ? 1 : 0.5);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
};
const HeadChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; strike: number }> = ({ x, y, a, b, start, strike }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', background: C.card, border: `4px solid ${C.line}`, borderRadius: 20, padding: '4px 26px', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>
        <span style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.15 }}>{a}/{b}</span>
      </div>
      <Strike x={x - 6} y={y + 38} w={(b > 9 ? 170 : 140)} start={strike} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const stickEnd = L(1);
  const ticks = Array.from({ length: 11 }, (_, i) => i + 1);
  const tk = w(1, 'only on marks', 2);
  return (
    <>
      {/* 1/4 */}
      <TCard x={60} y={150} w={900} h={270} from={0} a0={0} a1={L(2)}>
        <HeadChip x={90} y={168} a={1} b={4} start={0} strike={w(1, 'happen')} />
        <EqSplit x={90} y={270} size={66} parts={[[T`55 \div 4 =`, w(1, 'fifty-five')], [T`?`, w(1, 'split')]]} />
        <Chip x={560} y={262} start={w(1, 'quarters')} color={RED} soft size={52}>not whole</Chip>
        {/* L1: a tiny stick, any spot; L2: the marks ruler */}
        <div style={{ position: 'absolute', left: 90, top: 360, width: 420, height: 38, borderRadius: 19, background: STRAW, border: '4px solid #e6c566', boxSizing: 'border-box', opacity: ease(f, w(0, 'stick'), 8) }} />
        {f >= w(0, 'anywhere') && <div style={{ position: 'absolute', left: 90 + 420 * 0.62 - 3, top: 345, height: 68, borderLeft: `6px dashed ${RED}`, opacity: ease(f, w(0, 'anywhere'), 6) }} />}
        <Label x={540} y={360} center={false} size={48} color={C.muted} start={w(0, 'anywhere')} end={tk}>any spot</Label>
        {ticks.map((k) => f >= tk && <div key={k} style={{ position: 'absolute', left: 90 + (420 * k) / 12 - 2, top: 360, width: 4, height: 38, background: '#55607a', opacity: ease(f, tk + k, 6) }} />)}
        <Label x={540} y={360} center={false} size={48} color={TEAL} start={tk}>marks only</Label>
      </TCard>
      {/* 1/3 */}
      <TCard x={980} y={150} w={880} h={270} from={L(2)} a0={L(2)} a1={L(3)}>
        <HeadChip x={1010} y={168} a={1} b={3} start={L(2)} strike={w(2, 'thirds')} />
        <EqSplit x={1010} y={270} size={66} parts={[[T`55 \div 3 =`, w(2, 'fifty-five')], [T`?`, w(2, 'split')]]} />
        <Chip x={1480} y={272} start={w(2, 'thirds')} color={RED} soft size={52}>not whole</Chip>
      </TCard>
      {/* 1/11 */}
      <TCard x={60} y={435} w={900} h={395} from={L(3)} a0={L(3)} a1={L(5)}>
        <HeadChip x={90} y={450} a={1} b={11} start={L(3)} strike={w(4, 'one choice', 0, 0)} />
        <EqSplit x={90} y={535} size={66} parts={[[T`11 \times 10 =`, w(3, 'one hundred ten', 0, -30)], [rc('110'), w(3, 'one hundred ten')]]} />
        <Chip x={390} y={455} start={w(4, 'each pair')} color={RED} soft size={48}>1 pair = 1 choice</Chip>
        <EqSplit x={90} y={640} size={62} parts={[[T`\dfrac{10}{110} =`, w(4, 'ten over')], [T`\dfrac{1}{11}`, w(4, 'is one over', 3)]]} />
      </TCard>
      {/* 1/5 */}
      <TCard x={980} y={435} w={880} h={395} from={L(5)} a0={L(5)} a1={INF}>
        <HeadChip x={1010} y={450} a={1} b={5} start={L(5)} strike={w(5, 'too many')} />
        <EqSplit x={1010} y={545} size={62} parts={[[T`\dfrac{1}{5} =`, w(5, 'would need')], [T`\dfrac{11}{55}`, w(5, 'eleven')]]} />
        <Chip x={1010} y={740} start={w(5, 'ten')} color={OK} size={52}>we found 10</Chip>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'one'), t2 = wf(scene, 0, 'nine');
  const lit = Array.from({ length: 9 }, (_, i) => Math.round(t1 + ((t2 - t1) * i) / 8));
  const b = wf(scene, 1, 'form');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Straw cx={960} y={400} scale={1} len={10} lit={lit} pulseEnd={wf(scene, 0, 'ten')} endAt={wf(scene, 0, 'ten')} />
      <div style={{ position: 'absolute', left: 960, top: 215, transform: `translateX(-50%) scale(${0.85 + 0.15 * ease(f, b, 12)})`, opacity: ease(f, b, 10), background: C.card, border: `5px dashed ${C.line}`, borderRadius: 999, padding: '4px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>△ ?</div>
      <Chip x={960} y={680} center start={wf(scene, 1, 'probability')} color={VIO} size={60}>probability?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard variant w={1240} sz={48} y={150} />
    <Straw cx={700} y={620} scale={0.7} len={10} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const shapes = [[2, 4, 4], [3, 3, 4]];
  const VX = [720, 1290];
  const cardAt = [sq(scene, 1, 'two four four', 'away')[0], sq(scene, 1, 'three three four', 'or')[0]];
  const cnt = [w(2, 'has three', 1), w(2, 'has three', 1, 6)];
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={100} y={190} size={66} parts={[[T`10 \div 2 =`, w(0, 'ten')], [T`5`, w(0, 'five')]]} />
        <Chip x={900} y={190} start={w(0, 'four or less', 0)} color={OK} size={52}>each piece ≤ 4</Chip>
        <EqSplit x={100} y={340} size={66} parts={[[T`9`, w(0, 'nine')], [T`\times 8`, w(0, 'eight')], [T`\div 2`, w(0, 'over two', 1)], [T`= 36`, w(0, 'thirty-six')], [W('pairs'), w(0, 'thirty-six', 0, 10)]]} />
      </Win>
      <Win from={L2} to={L4}>
        <EqSplit x={100} y={190} size={66} parts={[[T`4 + 4 + 4 =`, w(1, 'four four four')], [T`12`, w(1, 'twelve')]]} />
        <Chip x={100} y={330} start={w(1, 'take two')} color={RED} soft size={52}>take 2 away</Chip>
        <EqSplit x={100} y={430} size={66} parts={[[T`12 - 10 =`, w(1, 'take two')], [T`2`, w(1, 'two away')]]} />
      </Win>
      {shapes.map((s, c) => (
        <ShapeCard key={c} x={VX[c]} y={150} w={520} s={s} start={cardAt[c]} countAt={cnt[c]} count="×3" end={L4} />
      ))}
      {shapes.map((s, c) => perms(s).map((p, i) => (
        <Win key={`${c}-${i}`} from={0} to={L4}>
          <Mini x={VX[c] + 20} y={470 + i * 62} parts={p} start={cnt[c] + i * 7} />
        </Win>
      )))}
      <EqSplit x={100} y={560} size={66} parts={[[T`3`, w(2, 'three', 0, 0, 1)], [T`+ 3`, w(2, 'three', 0, 0, 2)], [T`= 6`, w(2, 'six')], [W('good pairs'), w(2, 'good pairs')]]} />
      <Win from={L4} to={INF}>
        <Eq x={200} y={230} start={w(3, 'six')} end={w(3, 'thirty-six')} tex={T`\dfrac{6}{\phantom{36}}`} size={110} />
        <Eq x={200} y={230} start={w(3, 'thirty-six')} tex={T`\dfrac{6}{36}`} size={110} />
        <Eq x={620} y={230} start={at(scene, 4)} tex={T`= \dfrac{1}{6}`} size={110} color={OK} />
        <Confetti x={1450} y={400} start={end} seed={3} />
        <Badge x={1450} y={400} value="1/6" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={220} start={wf(scene, 0, 'three pieces')} end={L2} size={72} weight={900}>3 pieces make a triangle</Label>
      <Eq x={960} y={320} center start={wf(scene, 0, 'when')} end={L2} tex={T`\Leftrightarrow`} size={90} color={VIO} />
      <Chip x={960} y={470} center start={wf(scene, 0, 'every piece')} end={L2} color={GRN} size={64}>every piece &lt; half the total</Chip>
      <Eq x={960} y={230} center start={wf(scene, 1, 'count')} end={L3 + 400} tex={T`\dfrac{\text{good cut pairs}}{\text{all pairs}}`} size={84} />
      <Chip x={960} y={500} center start={wf(scene, 1, 'divide')} end={L3 + 400} color={VIO} soft size={60}>count, then divide</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy snipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-total': Total,
  'sol1-walk': Walk,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the straw to scale with two cuts and a dashed triangle. No answer, no choices.
export const Thumb: React.FC = () => {
  const U = 52, X0 = 18, Y0 = 380;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Two', 'Snips.', <span key="u" style={{ color: RED }}>Odds?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={260} style={{ position: 'absolute', left: 0, top: 20, overflow: 'visible' }}>
          <polygon points="330,-30 520,200 140,200" fill="none" stroke={VIO} strokeWidth={10} strokeDasharray="22 16" strokeLinejoin="round" />
          <text x={330} y={150} textAnchor="middle" fontSize={140} fontWeight={900} fill={VIO} fontFamily="Nunito, sans-serif">?</text>
        </svg>
        <div style={{ position: 'absolute', left: X0, top: Y0, width: 12 * U, height: 64, borderRadius: 32, background: STRAW, border: '6px solid #e6c566', boxSizing: 'border-box' }} />
        {Array.from({ length: 11 }, (_, i) => i + 1).map((k) => (
          <div key={k} style={{ position: 'absolute', left: X0 + k * U - 2, top: Y0 + 54, width: 4, height: 24, background: '#55607a', borderRadius: 2 }} />
        ))}
        {[4, 9].map((k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: X0 + k * U - 4, top: Y0 - 56, height: 150, borderLeft: `8px dashed ${RED}` }} />
            <div style={{ position: 'absolute', left: X0 + k * U - 45, top: Y0 - 130 }}><Scissors size={90} /></div>
          </div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void ScaleCtx;
