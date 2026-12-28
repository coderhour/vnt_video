import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-five-x-four-o-no-triples';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const TILE_X = '#3b82f6';
const TILE_XB = '#1f5fcc';
const TILE_O = '#f59e0b';
const TILE_OB = '#b86e00';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (words.json); nth = which occurrence. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; alpha?: number }> = ({ x, y, w, h, start, end = INF, color = RED, alpha = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * alpha }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A red cross (✗) drawn stroke by stroke. */
const Cross: React.FC<{ x: number; y: number; size: number; start: number; end?: number; center?: boolean }> = ({ x, y, size, start, end = INF, center = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, 8);
  const b = ease(f, start + 6, 8);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: center ? x - size / 2 : x, top: center ? y - size / 2 : y, opacity: 1 - ease(f, end - 7, 7), overflow: 'visible' }}>
      <line x1={14} y1={14} x2={14 + 72 * a} y2={14 + 72 * a} stroke={RED} strokeWidth={14} strokeLinecap="round" />
      <line x1={86} y1={14} x2={86 - 72 * b} y2={14 + 72 * b} stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};
const MiniCross: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M14 14 L86 86 M86 14 L14 86" stroke={RED} strokeWidth={16} strokeLinecap="round" /></svg>
);

const Arrow: React.FC<{ x: number; y: number; len: number; start: number }> = ({ x, y, len, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a = ease(f, start, 10);
  return (
    <svg width={len} height={40} viewBox={`0 0 ${len} 40`} style={{ position: 'absolute', left: x, top: y - 20, opacity: a, overflow: 'visible' }}>
      <path d={`M0 20 L${len - 6} 20 M${len - 22} 6 L${len - 4} 20 L${len - 22} 34`} stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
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

type PT = [string | React.ReactElement, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX; elements are plain text/tiles (`ns` px). */
const Parts: React.FC<{ x: number; y: number; parts: PT[]; size?: number; ns?: number; center?: boolean; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 62, ns = 50, center = false, lastColor, end = INF, gap = 16,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ns, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} /> : t}
        </span>
      ))}
    </div>
  );
};


// ---------- tiles ----------
// seq chars: X / O letter tiles, _ empty slot, i inside gap slot, e end gap slot, ' ' = gap between blocks.
const place = (seq: string, size: number, gap: number, bgap: number) => {
  const items: { c: string; x: number; i: number }[] = [];
  let x = 0;
  let sp = false;
  for (const ch of seq) {
    if (ch === ' ') { sp = true; continue; }
    if (items.length) x += sp ? bgap : gap;
    items.push({ c: ch, x, i: items.length });
    x += size;
    sp = false;
  }
  return { items, w: x };
};
const seqW = (seq: string, size = 80, gap = 10, bgap = 40) => place(seq, size, gap, bgap).w;
const tcol = (c: string) => (c === 'X' ? TILE_X : TILE_O);
const tbd = (c: string) => (c === 'X' ? TILE_XB : TILE_OB);
const letterStyle = (size: number): React.CSSProperties => ({ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: size * 0.64 });

type TLProps = {
  seq: string; size?: number; gap?: number; bgap?: number; start?: number; stagger?: number; starts?: number[]; end?: number; alpha?: number;
  tx?: (i: number, f: number) => [number, number]; hl?: Record<number, number>; pulse?: Record<number, number>;
};
const TileLine: React.FC<TLProps> = ({ seq, size = 80, gap = 10, bgap = 40, start = -999, stagger = 4, starts, end = INF, alpha = 1, tx, hl = {}, pulse = {} }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const { items, w } = place(seq, size, gap, bgap);
  return (
    <div style={{ position: 'relative', width: w, height: size, opacity: (1 - ease(f, end - 7, 7)) * alpha }}>
      {items.map(({ c, x, i }) => {
        const s0 = starts ? starts[i] : start + i * stagger;
        if (f < s0) return null;
        const p = Math.min(1, pop(f, s0));
        const [dx, dy] = tx ? tx(i, f) : [0, 0];
        const pl = pulse[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 24)));
        const lit = hl[i] !== undefined && f >= hl[i];
        const base: React.CSSProperties = { position: 'absolute', left: x + dx, top: dy, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.14, transform: `scale(${p * (1 + 0.16 * pl)})`, opacity: ease(f, s0, 6) };
        if (c === 'X' || c === 'O') {
          return <div key={i} style={{ ...base, ...letterStyle(size), background: tcol(c), border: `${Math.max(3, size / 16)}px solid ${lit ? AMB : tbd(c)}`, boxShadow: lit ? `0 0 18px ${AMB}` : '0 3px 8px rgba(30,40,80,0.18)' }}>{c}</div>;
        }
        return <div key={i} style={{ ...base, background: 'rgba(138,145,160,0.10)', border: `4px dashed #c5cad8` }} />;
      })}
    </div>
  );
};
const Tiles: React.FC<TLProps & { x: number; y: number; center?: boolean }> = ({ x, y, center = false, ...p }) => {
  const w = seqW(p.seq, p.size ?? 80, p.gap ?? 10, p.bgap ?? 40);
  return <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y }}><TileLine {...p} /></div>;
};

/** Brackets under every same-letter run of a row; labels = the run lengths. */
const Brackets: React.FC<{ x: number; y: number; seq: string; size?: number; gap?: number; bgap?: number; center?: boolean; starts: number[]; labels?: number[]; end?: number }> = ({
  x, y, seq, size = 80, gap = 10, bgap = 40, center = false, starts, labels, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const { items, w } = place(seq, size, gap, bgap);
  const x0 = center ? x - w / 2 : x;
  const runs: { c: string; a: number; b: number; n: number }[] = [];
  let prev = '';
  let brk = true;
  let idx = 0;
  for (const ch of seq) {
    if (ch === ' ') { brk = true; continue; }
    const it = items[idx++];
    if (brk || ch !== prev) runs.push({ c: ch, a: it.x, b: it.x + size, n: 1 });
    else { runs[runs.length - 1].b = it.x + size; runs[runs.length - 1].n++; }
    prev = ch;
    brk = false;
  }
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {runs.map((r, k) => {
        const col = tbd(r.c);
        const sa = ease(f, starts[k], 10);
        const la = labels ? ease(f, labels[k], 8) : 0;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x0 + r.a, top: y + size + 8, width: (r.b - r.a) * sa, height: 18, boxSizing: 'border-box', borderLeft: `6px solid ${col}`, borderRight: `6px solid ${col}`, borderBottom: `6px solid ${col}`, borderRadius: '0 0 14px 14px', opacity: sa }} />
            {labels && (
              <div style={{ position: 'absolute', left: x0 + r.a, width: r.b - r.a, top: y + size + 30, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: la, transform: `translateY(${(1 - la) * 10}px)` }}>{r.n}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** A red ring around tiles a..b of a centred row (the three O's that touch). */
const Ring: React.FC<{ y: number; seq: string; a: number; b: number; size?: number; gap?: number; start: number; end?: number }> = ({ y, seq, a, b, size = 56, gap = 6, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = seqW(seq, size, gap, gap);
  const l = 960 - w / 2 + a * (size + gap) - 10;
  return <div style={{ position: 'absolute', left: l, top: y - 10, width: (b - a + 1) * size + (b - a) * gap + 20, height: size + 20, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 18, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- ways-to-cut table (right side, x 1330..1870, y 130..430) ----------
type Cell = { v: string; at: number; c?: string };
const TCX = [1560, 1650, 1740, 1830];
const WaysTable: React.FC<{ head?: number; xAt?: number; oAt?: number; xs: (Cell | null)[]; os: (Cell | null)[]; pulse?: [number, number] }> = ({ head = -99, xAt = -99, oAt = -99, xs, os, pulse }) => {
  const f = useCurrentFrame();
  const row = (rows: (Cell | null)[], y: number, col: string, pz?: number) =>
    rows.map((c, k) => {
      if (!c || f < c.at) return null;
      const pl = k === (col === TILE_XB ? 0 : 3) && pz !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pz) / 24))) : 0;
      return (
        <div key={`${y}-${k}`} style={{ position: 'absolute', left: TCX[k] - 40, top: y, width: 80, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: c.c ?? col, transform: `scale(${Math.min(1.1, pop(f, c.at)) * (1 + 0.3 * pl)})` }}>{c.v}</div>
      );
    });
  return (
    <>
      {f >= head && (
        <>
          <div style={{ position: 'absolute', left: 1330, top: 138, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, head, 8) }}>blocks</div>
          {[2, 3, 4, 5].map((n, k) => <div key={n} style={{ position: 'absolute', left: TCX[k] - 40, top: 130, width: 80, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.ink, opacity: ease(f, head, 8) }}>{n}</div>)}
          <div style={{ position: 'absolute', left: 1330, top: 385, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, head, 8) }}>ways to cut</div>
        </>
      )}
      <Tiles x={1330} y={205} seq="X" size={64} start={xAt} />
      <Tiles x={1330} y={295} seq="O" size={64} start={oAt} />
      {row(xs, 205, TILE_XB, pulse?.[0])}
      {row(os, 295, TILE_OB, pulse?.[1])}
    </>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      How many strings of {mk(m1, "five X's")} and {mk(m2, "four O's")} have {mk(m3, 'no three identical letters in a row')}?
    </div>
  );
};
const CHOICES = ['26', '44', '45', '64', '126'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- stacks (intro / question / variant) ----------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const STK = (c: 'X' | 'O', i: number): [number, number] => (c === 'X' ? [60 + (i % 3) * 90, 470 + Math.floor(i / 3) * 90] : [360 + (i % 2) * 90, 470 + Math.floor(i / 2) * 90]);

const SlotRow: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number }> = ({ x, y, size = 80, start = 0, end = INF }) => (
  <div style={{ position: 'absolute', left: x, top: y }}><TileLine seq="_________" size={size} gap={size / 8} start={start} stagger={3} end={end} /></div>
);

const OneTile: React.FC<{ x: number; y: number; size: number; c: 'X' | 'O'; start?: number; end?: number; pulseAt?: number }> = ({ x, y, size, c, start = -99, end = INF, pulseAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulseAt === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 24)));
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.14, ...letterStyle(size), background: tcol(c), border: `5px solid ${tbd(c)}`, boxShadow: '0 3px 8px rgba(30,40,80,0.18)', transform: `scale(${Math.min(1, pop(f, start)) * (1 + 0.16 * pl)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>{c}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three');
  const col = wf(scene, 0, 'alike');
  const gone = wf(scene, 0, 'guess', 0, 4);
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => <OneTile key={`x${i}`} x={STK('X', i)[0]} y={STK('X', i)[1]} size={80} c="X" start={i * 3} />)}
      {[0, 1, 2, 3].map((i) => <OneTile key={`o${i}`} x={STK('O', i)[0]} y={STK('O', i)[1]} size={80} c="O" start={12 + i * 3} />)}
      <Label x={960} y={400} start={wf(scene, 0, 'nine')} size={60} weight={900}>9 letters</Label>
      <SlotRow x={560} y={490} />
      <Tiles x={560} y={490} seq="XXX" start={three} stagger={4} end={gone} />
      <Cross x={690} y={530} size={150} start={col} end={gone} />
      <Chip x={960} y={640} center start={wf(scene, 0, 'guess')} color={VIO} size={58}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'twenty-six'), wf(scene, 3, 'forty-four'), wf(scene, 3, 'forty-five'), wf(scene, 3, 'sixty-four'), wf(scene, 3, 'twenty-six', 0, 0, 1)];
  const xP = wf(scene, 1, 'five');
  const oP = wf(scene, 1, 'four');
  const SZ = 72;
  const sx = 604;
  const sy = 480;
  return (
    <>
      <QCard w={1800} m1={xP} m2={oP} m3={wf(scene, 2, 'no')} />
      {[0, 1, 2, 3, 4].map((i) => {
        const [ax, ay] = STK('X', i);
        return <OneTile key={`x${i}`} x={lerp(ax, sx + i * (SZ + 8), k)} y={lerp(ay, sy, k)} size={lerp(80, SZ, k)} c="X" pulseAt={xP} />;
      })}
      {[0, 1, 2, 3].map((i) => {
        const [ax, ay] = STK('O', i);
        return <OneTile key={`o${i}`} x={lerp(ax, sx + (5 + i) * (SZ + 8), k)} y={lerp(ay, sy, k)} size={lerp(80, SZ, k)} c="O" pulseAt={oP} />;
      })}
      <ChoiceRow x={150} y={720} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const sw = wf(scene, 1, 'every');
  const swap = (i: number, f: number): [number, number] => {
    const p = ease(f, sw, 28);
    const arc = Math.sin(Math.PI * p) * 70;
    if (i === 0) return [p * 180, -arc];
    if (i === 2) return [-p * 180, arc];
    return [0, 0];
  };
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={380} />
      <Win from={0} to={L2}>
        <Tiles x={200} y={560} seq="XX" start={wf(scene, 0, 'two')} />
        <Chip x={400} y={565} start={wf(scene, 0, 'fine')} color={OK} size={54}>OK</Chip>
        <Tiles x={1000} y={560} seq="XXX" start={wf(scene, 0, 'three')} />
        <Cross x={1130} y={600} size={140} start={wf(scene, 0, 'not')} />
      </Win>
      <Win from={L2} to={INF}>
        <Tiles x={600} y={560} seq="XOXOO" start={L2 + 4} tx={swap} />
        <Label x={1130} y={575} start={wf(scene, 1, 'same', 0, 0, 0)} size={58} color={OK} center={false}>same string</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} />
    <ChoiceRow x={60} y={540} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: cut into blocks ----------
const CS = { size: 56, gap: 6, bgap: 22 };
const CX0 = 90;
/** One cut row: tiles at (CX0, y), the sizes written to its right. */
const CutRow: React.FC<{ seq: string; y: number; starts: number[]; label: PT[] }> = ({ seq, y, starts, label }) => (
  <>
    <Tiles x={CX0} y={y} seq={seq} {...CS} starts={starts} />
    <Parts x={CX0 + seqW(seq, CS.size, CS.gap, CS.bgap) + 28} y={y - 2} parts={label} size={56} />
  </>
);
const SolCuts: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ROW = 'XXOXOOXXO';
  const split = w(0, 'splits');
  const bStarts = [0, 1, 2, 3, 4, 5].map((k) => split + k * 9);
  const one = w(1, 'one');
  const sStarts = [0, 1, 2, 3, 4, 5].map((k) => one + k * 7);
  const tbl = (xs: (Cell | null)[], os: (Cell | null)[], oAt: number) => <WaysTable head={L2 + 4} xAt={L2 + 4} oAt={oAt} xs={xs} os={os} />;
  const dash = (at0: number): Cell => ({ v: '–', at: at0, c: C.muted });
  const xs: (Cell | null)[] = [dash(w(2, 'so')), { v: '3', at: w(3, 'three') }, { v: '4', at: w(4, 'four', 0, 0, 2) }, { v: '1', at: w(5, 'way') }];
  const os: (Cell | null)[] = [{ v: '1', at: w(6, 'way') }, { v: '3', at: w(7, 'ways') }, { v: '1', at: w(8, 'way') }, dash(L6 + 8)];
  return (
    <>
      {/* L0-L1: one good string, its blocks */}
      <Win from={0} to={L2}>
        <Tiles x={960} y={190} seq={ROW} size={100} gap={12} center start={4} stagger={3} />
        <Brackets x={960} y={190} seq={ROW} size={100} gap={12} center starts={bStarts} labels={sStarts} />
        <Chip x={1500} y={215} start={w(1, 'never')} color={RED} soft size={56}>3<MiniCross size={52} /></Chip>
        <Label x={960} y={450} start={w(1, 'take')} size={52} color={C.muted}>the blocks take turns</Label>
        <Tiles x={960} y={530} seq="X O X O" size={80} bgap={80} center starts={[w(1, 'x'), w(1, 'o'), w(1, 'x', 0, 0, 1), w(1, 'o', 0, 0, 1)]} />
        <Arrow x={768} y={570} len={60} start={w(1, 'o')} />
        <Arrow x={928} y={570} len={60} start={w(1, 'x', 0, 0, 1)} />
        <Arrow x={1088} y={570} len={60} start={w(1, 'o', 0, 0, 1)} />
      </Win>
      {/* L2: five X, two blocks are not enough, 2+2+1 */}
      <Win from={L2} to={L3}>
        <Parts x={CX0} y={165} size={56} parts={[[<TileLine key="t" seq="XXXXX" size={56} gap={8} start={w(2, 'x')} />, w(2, 'x')], [<span key="a">cut into blocks of 1 or 2</span>, w(2, 'blocks')]]} />
        <Parts x={CX0} y={275} size={56} parts={[[<TileLine key="t" seq="XX XX" {...CS} start={w(2, 'blocks')} />, w(2, 'blocks')], [<span key="b">holds 4 letters at most</span>, w(2, 'four')]]} />
        <Chip x={CX0} y={375} start={w(2, 'so')} color={RED} soft size={52}>5 won't fit<MiniCross size={44} /></Chip>
        <Parts x={CX0} y={500} size={56} parts={[[<span key="c">3 blocks:</span>, w(2, 'three')], [<TileLine key="t" seq="XX XX X" {...CS} starts={[w(2, 'two', 0, 0, 1), w(2, 'two', 0, 0, 1) + 4, w(2, 'two', 0, 0, 2), w(2, 'two', 0, 0, 2) + 4, w(2, 'one')]} />, w(2, 'two', 0, 0, 1)], [T`2`, w(2, 'two', 0, 0, 1)], [T`+\,2`, w(2, 'two', 0, 0, 2)], [T`+\,1`, w(2, 'one')]]} />
      </Win>
      {/* L3: where the single 1 goes */}
      <Win from={L3} to={L4}>
        <Label x={CX0} y={165} start={L3 + 2} center={false} size={56}>3 blocks</Label>
        <CutRow seq="X XX XX" y={260} starts={[0, 1, 2, 3, 4].map((k) => w(3, 'first') + k * 3)} label={[[T`1`, w(3, 'first')], [T`+\,2`, w(3, 'first', 0, 6)], [T`+\,2`, w(3, 'first', 0, 12)]]} />
        <CutRow seq="XX X XX" y={350} starts={[0, 1, 2, 3, 4].map((k) => w(3, 'middle') + k * 3)} label={[[T`2`, w(3, 'middle')], [T`+\,1`, w(3, 'middle', 0, 6)], [T`+\,2`, w(3, 'middle', 0, 12)]]} />
        <CutRow seq="XX XX X" y={440} starts={[0, 1, 2, 3, 4].map((k) => w(3, 'last') + k * 3)} label={[[T`2`, w(3, 'last')], [T`+\,2`, w(3, 'last', 0, 6)], [T`+\,1`, w(3, 'last', 0, 12)]]} />
      </Win>
      {/* L4: four blocks, the 2 steps through four spots */}
      <Win from={L4} to={L5}>
        <Label x={CX0} y={165} start={L4 + 2} center={false} size={56}>4 blocks</Label>
        <CutRow seq="XX X X X" y={260} starts={[0, 1, 2, 3, 4].map((k) => w(4, 'ones') - 24 + k * 6)} label={[[T`2`, w(4, 'two')], [T`+\,1`, w(4, 'ones') - 12], [T`+\,1`, w(4, 'ones')], [T`+\,1`, w(4, 'ones') + 12]]} />
        <CutRow seq="X XX X X" y={350} starts={[0, 1, 2, 3, 4].map((k) => w(4, 'sit') + k * 3)} label={[[T`1`, w(4, 'sit')], [T`+\,2`, w(4, 'sit', 0, 6)], [T`+\,1`, w(4, 'sit', 0, 12)], [T`+\,1`, w(4, 'sit', 0, 18)]]} />
        <CutRow seq="X X XX X" y={440} starts={[0, 1, 2, 3, 4].map((k) => w(4, 'any') + k * 3)} label={[[T`1`, w(4, 'any')], [T`+\,1`, w(4, 'any', 0, 6)], [T`+\,2`, w(4, 'any', 0, 12)], [T`+\,1`, w(4, 'any', 0, 18)]]} />
        <CutRow seq="X X X XX" y={530} starts={[0, 1, 2, 3, 4].map((k) => w(4, 'spots') + k * 3)} label={[[T`1`, w(4, 'spots')], [T`+\,1`, w(4, 'spots', 0, 6)], [T`+\,1`, w(4, 'spots', 0, 12)], [T`+\,2`, w(4, 'spots', 0, 18)]]} />
      </Win>
      {/* L5: five blocks */}
      <Win from={L5} to={L6}>
        <Label x={CX0} y={165} start={L5 + 2} center={false} size={56}>5 blocks</Label>
        <CutRow seq="X X X X X" y={260} starts={[0, 1, 2, 3, 4].map((k) => w(5, 'ones') - 8 + k * 7)} label={[[T`1`, w(5, 'ones') - 8], [T`+\,1`, w(5, 'ones') - 1], [T`+\,1`, w(5, 'ones') + 6], [T`+\,1`, w(5, 'ones') + 13], [T`+\,1`, w(5, 'ones') + 20]]} />
      </Win>
      {/* L6-L8: the four O letters */}
      <Win from={L6} to={INF}>
        <Parts x={CX0} y={165} size={56} parts={[[<TileLine key="t" seq="OOOO" size={56} gap={8} start={w(6, 'four')} />, w(6, 'four')], [<span key="a">cut into blocks of 1 or 2</span>, w(6, 'o')]]} />
        <CutRow seq="OO OO" y={255} starts={[w(6, 'two', 0, 0, 1), w(6, 'two', 0, 0, 1) + 4, w(6, 'two', 0, 0, 2), w(6, 'two', 0, 0, 2) + 4]} label={[[T`2`, w(6, 'two', 0, 0, 1)], [T`+\,2`, w(6, 'two', 0, 0, 2)]]} />
        <CutRow seq="O O OO" y={345} starts={[w(7, 'one'), w(7, 'one', 0, 0, 1), w(7, 'two'), w(7, 'two') + 4]} label={[[T`1`, w(7, 'one')], [T`+\,1`, w(7, 'one', 0, 0, 1)], [T`+\,2`, w(7, 'two')]]} />
        <CutRow seq="O OO O" y={415} starts={[w(7, 'one', 0, 0, 2), w(7, 'two', 0, 0, 1), w(7, 'two', 0, 0, 1) + 4, w(7, 'one', 0, 0, 3)]} label={[[T`1`, w(7, 'one', 0, 0, 2)], [T`+\,2`, w(7, 'two', 0, 0, 1)], [T`+\,1`, w(7, 'one', 0, 0, 3)]]} />
        <CutRow seq="OO O O" y={485} starts={[w(7, 'two', 0, 0, 2), w(7, 'two', 0, 0, 2) + 4, w(7, 'one', 0, 0, 4), w(7, 'one', 0, 0, 5)]} label={[[T`2`, w(7, 'two', 0, 0, 2)], [T`+\,1`, w(7, 'one', 0, 0, 4)], [T`+\,1`, w(7, 'one', 0, 0, 5)]]} />
        <CutRow seq="O O O O" y={575} starts={[0, 1, 2, 3].map((k) => w(8, 'one', 0, 0, k))} label={[[T`1`, w(8, 'one')], [T`+\,1`, w(8, 'one', 0, 0, 1)], [T`+\,1`, w(8, 'one', 0, 0, 2)], [T`+\,1`, w(8, 'one', 0, 0, 3)]]} />
        <Tiles x={CX0} y={665} seq="OOOO" {...CS} start={w(8, 'block')} />
        <Cross x={CX0 + 113} y={693} size={100} start={w(8, "isn't")} />
        <Label x={CX0 + 260} y={668} start={w(8, 'block')} center={false} size={50} color={C.muted}>1 block of 4</Label>
      </Win>
      {tbl(xs, os, L6 + 4)}
    </>
  );
};

const WaysStrip: React.FC<{ pulse?: [number, number] }> = ({ pulse }) => (
  <WaysTable xs={[{ v: '–', at: -99, c: C.muted }, { v: '3', at: -99 }, { v: '4', at: -99 }, { v: '1', at: -99 }]} os={[{ v: '1', at: -99 }, { v: '3', at: -99 }, { v: '1', at: -99 }, { v: '–', at: -99, c: C.muted }]} pulse={pulse} />
);

const SolEqual: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L5 = at(scene, 4);
  return (
    <>
      <Win from={0} to={L5}>
        <WaysStrip pulse={[w(3, 'x'), w(3, 'o')]} />
        <Parts x={60} y={262} size={58} ns={56} parts={[[<span key="a">X and O blocks:</span>, w(0, 'x')], [<span key="b">equal,</span>, w(0, 'equal')], [<span key="c">or differ by</span>, w(0, 'differ')], [<span key="d" style={{ color: VIO }}>1</span>, w(0, 'one')]]} />
        <Parts x={100} y={365} parts={[[T`3 \,\&\, 3:`, w(1, 'three')], [T`3`, w(1, 'three', 0, 0, 2)], [T`\times`, w(1, 'times')], [T`3`, w(1, 'three', 0, 0, 3)], [T`= 9`, w(1, 'nine')]]} />
        <Parts x={100} y={455} parts={[[T`4 \,\&\, 4:`, w(2, 'four')], [T`4`, w(2, 'four', 0, 0, 2)], [T`\times`, w(2, 'times')], [T`1`, w(2, 'one')], [T`= 4`, w(2, 'four', 0, 0, 3)]]} />
        <Parts x={100} y={545} parts={[[T`2 \,\&\, 2`, w(3, 'two')]]} />
        <Strike x={100} y={578} w={190} start={w(3, 'x')} />
        <Parts x={100} y={635} parts={[[T`5 \,\&\, 5`, w(3, 'five')]]} />
        <Strike x={100} y={668} w={190} start={w(3, 'o')} />
      </Win>
      <Win from={L5} to={INF}>
        <Tiles x={100} y={300} seq="XX O X OO XX O" size={64} gap={8} bgap={24} start={w(4, 'either')} stagger={3} />
        <Chip x={880} y={305} start={w(4, 'either')} color={TILE_XB} soft size={50}>X first</Chip>
        <Tiles x={100} y={410} seq="O XX OO X O XX" size={64} gap={8} bgap={24} start={w(4, 'first')} stagger={3} />
        <Chip x={880} y={415} start={w(4, 'first')} color={TILE_OB} soft size={50}>O first</Chip>
        <Chip x={1330} y={355} start={w(4, 'double')} color={VIO} size={56}>× 2</Chip>
        <Parts x={100} y={570} size={78} parts={[[T`9 + 4 = 13`, w(4, 'nine')]]} />
        <Parts x={100} y={690} size={78} lastColor={OK} parts={[[T`13 \times 2 = 26`, w(4, 'times')]]} />
      </Win>
    </>
  );
};

const AnsBox: React.FC<{ at: number; v?: string }> = ({ at: a, v = '45' }) => {
  const f = useCurrentFrame();
  const on = f >= a;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 190, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : C.muted}`, background: on ? OK : 'rgba(138,145,160,0.08)', color: '#fff', fontSize: 96, fontWeight: 900, transform: `scale(${on ? Math.min(1.12, pop(f, a)) : 1})` }}>
      {on ? v : ''}
    </span>
  );
};

const SolUnequal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end5 = lineEnd(scene, 5);
  const ROW = 'XOOXXOOXX';
  const ROW2 = 'OXXOXXOXO';
  const lbl = (s: string, at0: number): PT => [<span key={s}>{s}</span>, at0];
  return (
    <>
      <Win from={0} to={L4}>
        <WaysStrip />
      </Win>
      <Win from={0} to={L2}>
        <Tiles x={960} y={490} seq={ROW} size={80} center start={4} stagger={3} hl={{ 0: w(0, 'start'), 7: w(0, 'start'), 8: w(0, 'start') }} />
        <Brackets x={960} y={490} seq={ROW} size={80} center starts={[0, 1, 2, 3, 4].map((k) => 40 + k * 8)} />
        <Label x={960} y={690} start={w(0, 'more')} size={56}>more blocks: they start and end the string</Label>
      </Win>
      <Win from={L2} to={L4}>
        <Chip x={1000} y={160} start={w(1, 'no')} color={VIO} size={56}>no × 2</Chip>
        <Parts x={100} y={175} parts={[lbl('X 3, O 2:', w(1, 'three')), [T`3`, w(1, 'three', 0, 0, 1)], [T`\times`, w(1, 'times')], [T`1`, w(1, 'one')], [T`= 3`, w(1, 'three', 0, 0, 2)]]} />
        <Parts x={100} y={265} parts={[lbl('X 4, O 3:', w(2, 'four')), [T`4`, w(2, 'four', 0, 0, 1)], [T`\times`, w(2, 'times')], [T`3`, w(2, 'three', 0, 0, 1)], [T`= 12`, w(2, 'twelve')]]} />
        <Parts x={100} y={355} parts={[lbl('X 5, O 4:', w(2, 'five')), [T`1`, w(2, 'one')], [T`\times`, w(2, 'times', 0, 0, 1)], [T`1`, w(2, 'one', 0, 0, 1)], [T`= 1`, w(2, 'one', 0, 0, 2)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Parts x={100} y={445} parts={[lbl('X 3, O 4:', w(3, 'three')), [T`3`, w(3, 'three', 0, 0, 1)], [T`\times`, w(3, 'times')], [T`1`, w(3, 'one')], [T`= 3`, w(3, 'three', 0, 0, 2)]]} />
        <Tiles x={960} y={590} seq={ROW2} size={80} center start={L3 + 4} stagger={3} hl={{ 0: w(3, 'extra'), 8: w(3, 'extra') }} />
      </Win>
      <Win from={L4} to={INF}>
        <Parts x={100} y={170} size={70} parts={[[T`3`, w(4, 'three')], [T`+\:12`, w(4, 'twelve')], [T`+\:1`, w(4, 'one')], [T`+\:3`, w(4, 'three', 0, 0, 1)], [T`= 19`, w(4, 'nineteen')]]} />
        <Parts x={960} y={340} center size={110} gap={26} parts={[[T`26`, w(4, 'twenty-six')], [T`+`, w(4, 'plus', 0, 0, 2)], [T`19`, w(4, 'nineteen', 0, 0, 1)], [T`=`, w(4, 'makes')], [<AnsBox key="b" at={L5 + 2} />, w(4, 'makes')]]} />
        <ChoiceRow x={150} y={650} start={w(4, 'makes')} greenAt={L5 + 2} />
        <Confetti x={1400} y={500} start={end5} seed={7} />
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- solution 2: O first, X in the gaps ----------
const OX = [480, 740, 1000, 1260];
const GX = [310, 570, 830, 1090, 1350];
const GY = 320;
const GapBoxes: React.FC<{ starts: number[]; end?: number }> = ({ starts, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {GX.map((x, k) => {
        const inside = k > 0 && k < 4;
        if (f < starts[k]) return null;
        return <div key={k} style={{ position: 'absolute', left: x, top: GY, width: 160, height: 100, boxSizing: 'border-box', borderRadius: 16, background: inside ? 'rgba(123,97,255,0.10)' : 'rgba(138,145,160,0.08)', border: `5px dashed ${inside ? VIO : C.muted}`, opacity: ease(f, starts[k], 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, pop(f, starts[k]))})` }} />;
      })}
    </>
  );
};
/** X tiles dropped into the gaps: counts[k] tiles in gap k (also the counts row under the gaps). */
const GapXs: React.FC<{ counts: number[]; start: number; end?: number; stagger?: number; row?: boolean; colors?: string[] }> = ({ counts, start, end = INF, stagger = 4, row = true, colors }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let n = 0;
  return (
    <div style={{ opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {counts.map((c, k) => (
        <div key={k}>
          {Array.from({ length: c }, (_, j) => {
            const s0 = start + (n++) * stagger;
            const x = c === 1 ? GX[k] + 45 : GX[k] + 5 + j * 80;
            return f < s0 ? null : <div key={j} style={{ position: 'absolute', left: x, top: GY + 15, width: 70, height: 70, boxSizing: 'border-box', borderRadius: 10, ...letterStyle(70), background: TILE_X, border: `4px solid ${TILE_XB}`, transform: `scale(${Math.min(1, pop(f, s0))})` }}>X</div>;
          })}
          {row && <div style={{ position: 'absolute', left: GX[k], top: 440, width: 160, textAlign: 'center', fontSize: 64, fontWeight: 900, color: colors ? colors[k] : C.ink }}>{c}</div>}
        </div>
      ))}
    </div>
  );
};
/** The gap boxes in `lit` (by gap index) glow red between `a` and `b`, with a 0 inside. */
const Lit: React.FC<{ gaps: number[]; a: number; b: number }> = ({ gaps, a, b }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return (
    <>
      {gaps.map((k) => <div key={k} style={{ position: 'absolute', left: GX[k], top: GY, width: 160, height: 100, boxSizing: 'border-box', borderRadius: 16, background: 'rgba(239,67,67,0.18)', border: `6px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: RED }}>0</div>)}
    </>
  );
};
const PairBox: React.FC<{ a: number; b: number; start: number; end?: number }> = ({ a, b, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: GX[a] - 8, top: GY - 12, width: GX[b] + 160 - GX[a] + 16, height: 124, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${RED}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const StrRow: React.FC<{ seq: string; start: number; end?: number; y?: number }> = ({ seq, start, end = INF, y = 540 }) => (
  <Tiles x={960} y={y} seq={seq} size={56} gap={6} center start={start} stagger={2} end={end} />
);

const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8), L9 = at(scene, 9), L10 = at(scene, 10), L11 = at(scene, 11);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const oStarts = [w(0, 'o', 0, 0, 0), w(0, 'o', 0, 4), w(0, 'o', 0, 8), w(0, 'letters')];
  const gStarts = [w(0, 'gaps'), w(0, 'gaps', 0, 5), w(0, 'gaps', 0, 10), w(0, 'both'), w(0, 'ends')];
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 4], [1, 2], [1, 4], [2, 4]];
  const pf = w(5, 'pick');
  const steps = [w(9, 'any'), w(9, 'other'), w(9, 'other') + 24];
  const pair2 = w(8, 'two', 0, 0, 1);
  const stepEnd = [steps[1], steps[2], L10];
  const states: { c: number[]; s: string }[] = [
    { c: [1, 0, 0, 2, 2], s: 'XOOOXXOXX' },
    { c: [2, 0, 0, 1, 2], s: 'XXOOOXOXX' },
    { c: [2, 0, 0, 2, 1], s: 'XXOOOXXOX' },
  ];
  return (
    <>
      <Win from={0} to={L10}>
        {OX.map((x, k) => <OneTile key={k} x={x} y={GY + 10} size={80} c="O" start={oStarts[k]} />)}
        <GapBoxes starts={gStarts} />
        <Label x={960} y={222} start={w(0, 'five')} size={56} weight={900} end={L1}>5 gaps</Label>
      </Win>
      {/* L1: five X to place */}
      <Win from={L1} to={L2}>
        <Tiles x={620} y={130} seq="XXXXX" size={70} gap={10} start={w(1, 'five')} stagger={5} />
        <Chip x={1200} y={135} start={w(1, 'zero')} color={VIO} size={56}>0, 1 or 2 in a gap</Chip>
        <Label x={960} y={222} start={L1} size={56} weight={900}>5 gaps</Label>
      </Win>
      {/* L2: 1 1 1 1 1 */}
      <GapXs counts={[1, 1, 1, 1, 1]} start={w(2, 'one', 0, 0, 1)} end={L3} stagger={5} />
      <Win from={L2} to={L3}>
        <StrRow seq="XOXOXOXOX" start={w(2, 'one', 0, 0, 1) + 20} />
        <Chip x={960} y={660} center start={w(2, 'way')} color={GRN} size={56}>1 way</Chip>
      </Win>
      {/* L3: 2 1 0 1 1 */}
      <GapXs counts={[2, 1, 0, 1, 1]} start={w(3, 'gets')} end={L4} stagger={4} colors={[VIO, C.ink, RED, C.ink, C.ink]} />
      <Win from={L3} to={L4}>
        <StrRow seq="XXOXOOXOX" start={w(3, 'gets') + 24} />
        <Parts x={960} y={640} center size={84} lastColor={OK} parts={[[T`5`, w(3, 'five')], [T`\times`, w(3, 'times')], [T`4`, w(3, 'four')], [T`= 20`, w(3, 'twenty')]]} />
        <Label x={960} y={750} start={w(3, 'five')} size={50} color={C.muted}>5 gaps for the 2 · 4 left for the empty one</Label>
      </Win>
      {/* L4: 2 0 2 1 0 */}
      <GapXs counts={[2, 0, 2, 1, 0]} start={w(4, 'two', 0, 0, 1)} end={L5} stagger={4} colors={[VIO, RED, VIO, C.ink, RED]} />
      <Win from={L4} to={L5}>
        <StrRow seq="XXOOXXOXO" start={w(4, 'two', 0, 0, 1) + 30} />
      </Win>
      {/* L5: the gap with one, then the pairs of empty gaps */}
      <GapXs counts={[0, 0, 0, 1, 0]} start={L5 + 2} end={L6} row={false} />
      <Win from={L5} to={L6}>
        <div style={{ position: 'absolute', left: GX[3] - 8, top: GY - 8, width: 176, height: 116, boxSizing: 'border-box', borderRadius: 20, border: `7px solid ${VIO}`, opacity: ease(useCurrentFrame(), w(5, 'one'), 8) }} />
        {pairs.map(([a, b], k) => <Lit key={k} gaps={[a, b]} a={pf + k * 12} b={pf + k * 12 + 12} />)}
        <Chip x={500} y={640} start={w(5, 'five')} color={GRN} size={56}>5 choices</Chip>
        <Chip x={1100} y={640} start={w(5, 'six')} color={VIO} size={56}>6 ways</Chip>
      </Win>
      {/* L6 */}
      <Win from={L6} to={L7}>
        <Parts x={960} y={540} center size={90} lastColor={OK} parts={[[T`5`, w(6, 'five')], [T`\times`, w(6, 'times')], [T`6`, w(6, 'six')], [T`= 30`, w(6, 'thirty')]]} />
        <Parts x={960} y={660} center size={84} parts={[[T`2 + 2 + 2`, w(6, 'each')], [T`= 6`, w(6, 'six', 0, 0, 1)]]} />
        <Label x={960} y={770} start={w(6, 'too')} size={56} color={RED}>6 X letters: too many</Label>
      </Win>
      {/* L7 */}
      <Win from={L7} to={L8}>
        <Parts x={960} y={560} center size={92} lastColor={OK} parts={[[T`1`, w(7, 'one')], [T`+\:20`, w(7, 'twenty')], [T`+\:30`, w(7, 'thirty')], [T`= 51`, w(7, 'fifty-one')]]} />
        <Chip x={960} y={700} center start={w(7, 'but')} color={VIO} size={56}>X is safe, O?</Chip>
      </Win>
      {/* L8: three O in a row */}
      <GapXs counts={[2, 0, 0, 1, 2]} start={w(8, 'two')} end={pair2} stagger={4} colors={[VIO, RED, RED, C.ink, VIO]} />
      <GapXs counts={[2, 1, 0, 0, 2]} start={pair2} end={L9} stagger={2} colors={[VIO, C.ink, RED, RED, VIO]} />
      <Win from={pair2} to={L9}>
        <StrRow seq="XXOXOOOXX" start={pair2} />
        <Ring y={540} seq="XXOXOOOXX" a={4} b={6} start={pair2 + 12} />
        <PairBox a={2} b={3} start={pair2} />
      </Win>
      <Win from={L8} to={pair2}>
        <StrRow seq="XXOOOXOXX" start={w(8, 'two') + 24} />
        <Ring y={540} seq="XXOOOXOXX" a={2} b={4} start={w(8, 'three')} />
        <PairBox a={1} b={2} start={w(8, 'next')} />
      </Win>
      {/* L9: one X steps through the other three gaps */}
      {states.map((st, k) => (
        <Win key={k} from={steps[k]} to={stepEnd[k]}>
          <GapXs counts={st.c} start={steps[k]} stagger={2} colors={[C.ink, RED, RED, C.ink, C.ink].map((c, g) => (st.c[g] === 1 ? VIO : c))} />
          <StrRow seq={st.s} start={steps[k] + 6} />
          <Ring y={540} seq={st.s} a={st.s.indexOf('OOO')} b={st.s.indexOf('OOO') + 2} start={steps[k] + 8} />
        </Win>
      ))}
      <Win from={L9} to={L10}>
        <PairBox a={1} b={2} start={L9} />
        <Parts x={960} y={660} center size={86} lastColor={RED} parts={[[T`2`, w(9, 'two')], [T`\times`, w(9, 'times')], [T`3`, w(9, 'three', 0, 0, 1)], [T`= 6`, w(9, 'six')]]} />
      </Win>
      {/* L10 */}
      <Win from={L10} to={L11}>
        <Parts x={960} y={380} center size={120} lastColor={OK} parts={[[T`51`, w(10, 'fifty-one')], [T`-\,6`, w(10, 'minus')], [T`= 45`, w(10, 'forty-five')]]} />
      </Win>
      {/* L11 */}
      <Label x={960} y={290} start={w(11, 'when')} size={64} weight={900}>When to use it</Label>
      <Chip x={960} y={420} center start={w(11, 'fix', 0, 0)} color={VIO} size={56}>Fix one letter, fit the other around it</Chip>
      <Tiles x={960} y={560} seq="XX O X OO X O X" center start={w(11, 'fit')} stagger={3} />
    </>
  );
};

// ---------- traps ----------
const TW = 880;
const TH = 300;
const TXY: [number, number][] = [[60, 160], [970, 160], [60, 500], [970, 500]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 4);
  const dimA = (i: number) => (i + 1 < 4 ? 1 - 0.62 * ease(f, at(scene, i + 1), 10) : 1);
  const head = (i: number, letter: string, val: string) => {
    const [x, y] = TXY[i];
    return (
      <div style={{ position: 'absolute', left: x + 36, top: y + 14, display: 'flex', alignItems: 'center', gap: 16, fontSize: 60, lineHeight: 1, fontWeight: 900, opacity: ease(f, at(scene, i), 8) * dimA(i) }}>
        <span style={{ background: '#fff', border: `5px solid ${RED}`, borderRadius: 16, padding: '2px 22px', color: RED }}>{letter}</span>
        <span>{val}</span>
      </div>
    );
  };
  return (
    <>
      {TXY.map(([x, y], i) => <Card key={i} x={x} y={y} w={TW} h={TH} start={at(scene, i)} color={RED} alpha={dimA(i)} />)}
      {head(0, 'E', '126')}
      {head(1, 'A', '26')}
      {head(2, 'B', '44')}
      {head(3, 'D', '64')}
      {/* E: 126 */}
      <div style={{ opacity: dimA(0) }}>
        <Parts x={TXY[0][0] + 36} y={TXY[0][1] + 112} size={56} parts={[[T`\dfrac{9\times 8\times 7\times 6}{4\times 3\times 2\times 1} = 126`, w(0, 'pick')]]} />
        <Chip x={TXY[0][0] + 600} y={TXY[0][1] + 24} start={w(0, 'no')} color={RED} size={50}>no rule</Chip>
        <Strike x={TXY[0][0] + 36} y={TXY[0][1] + 47} w={120} start={w(0, 'rule')} />
      </div>
      {/* A: 26 */}
      <div style={{ opacity: dimA(1) }}>
        <Parts x={TXY[1][0] + 36} y={TXY[1][1] + 100} size={60} parts={[[T`(9 + 4) \times 2 = 26`, w(1, 'twenty-six')]]} />
        <Label x={TXY[1][0] + 36} y={TXY[1][1] + 185} start={w(1, 'only')} center={false} size={50}>equal block counts only</Label>
        <Chip x={TXY[1][0] + 550} y={TXY[1][1] + 24} start={w(1, 'nineteen')} color={OK} size={48}>+ 19 more</Chip>
        <Strike x={TXY[1][0] + 36} y={TXY[1][1] + 47} w={120} start={w(1, 'misses')} />
      </div>
      {/* B: 44 */}
      <div style={{ opacity: dimA(2) }}>
        <Parts x={TXY[2][0] + 36} y={TXY[2][1] + 100} size={60} parts={[[T`45 - 1 = 44`, w(2, 'forgot')]]} />
        <Tiles x={TXY[2][0] + 36} y={TXY[2][1] + 200} seq="XOXOXOXOX" size={46} gap={6} start={w(2, 'zigzag')} alpha={0.6} />
        <Label x={TXY[2][0] + 36 + 480} y={TXY[2][1] + 200} start={w(2, 'five')} center={false} size={50}>5 blocks of X</Label>
        <Strike x={TXY[2][0] + 36} y={TXY[2][1] + 47} w={120} start={w(2, 'string')} />
      </div>
      {/* D: 64 */}
      <div style={{ opacity: dimA(3) }}>
        <Parts x={TXY[3][0] + 36} y={TXY[3][1] + 100} size={56} end={L4} parts={[[T`9 + 4 + 3 + 12 + 1 + 3 = 32`, w(3, 'case')]]} />
        <Parts x={TXY[3][0] + 36} y={TXY[3][1] + 185} size={60} end={L4} parts={[[T`32 \times 2 = 64`, w(3, 'thirty-two')]]} />
        <Parts x={TXY[3][0] + 36} y={TXY[3][1] + 100} size={56} parts={[[T`3 + 12 + 1 + 3`, L4 + 2], [T`\color{#ef4343}{\xcancel{\times 2}}`, w(4, 'doubled')]]} />
        <Tiles x={TXY[3][0] + 36} y={TXY[3][1] + 200} seq="XOOXXOOXX" size={46} gap={6} start={w(4, 'extra')} hl={{ 0: w(4, 'first'), 7: w(4, 'first'), 8: w(4, 'first') }} />
        <Label x={TXY[3][0] + 36 + 480} y={TXY[3][1] + 205} start={w(4, 'letter')} center={false} size={48}>X goes first</Label>
        <Strike x={TXY[3][0] + 36} y={TXY[3][1] + 47} w={120} start={w(3, 'times')} />
      </div>
    </>
  );
};

// ---------- variant ----------
const VSTK = (c: 'X' | 'O', i: number, s: number, ox: number, oy: number): [number, number] => {
  const col = c === 'X' ? i % 3 : i % 2;
  const row = c === 'X' ? Math.floor(i / 3) : Math.floor(i / 2);
  return [ox + col * (s + 10), oy + row * (s + 10)];
};
const VariantStacks: React.FC<{ s: number; xAt?: number[]; oAt?: number[]; ox?: number; oy?: number; bx?: number }> = ({ s, xAt, oAt, ox = 120, oy = 400, bx = 470 }) => (
  <>
    {[0, 1, 2, 3, 4, 5].map((i) => <OneTile key={`x${i}`} x={VSTK('X', i, s, ox, oy)[0]} y={VSTK('X', i, s, ox, oy)[1]} size={s} c="X" start={xAt ? xAt[i] : i * 4} />)}
    {[0, 1, 2].map((i) => <OneTile key={`o${i}`} x={VSTK('O', i, s, bx, oy)[0]} y={VSTK('O', i, s, bx, oy)[1]} size={s} c="O" start={oAt ? oAt[i] : 26 + i * 4} />)}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const six = wf(scene, 0, 'six'), three = wf(scene, 0, 'three');
  return (
    <>
      <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VariantStacks s={80} xAt={[0, 1, 2, 3, 4, 5].map((k) => six + k * 4)} oAt={[three, three + 4, three + 8]} />
      <Label x={250} y={310} start={six} size={64} weight={900} color={TILE_XB}>6 X</Label>
      <Label x={555} y={310} start={three} size={64} weight={900} color={TILE_OB}>3 O</Label>
      <SlotRow x={800} y={420} start={wf(scene, 0, 'same')} />
      <Chip x={1200} y={580} center start={wf(scene, 0, 'rule')} color={RED} soft size={54}>no 3 alike in a row</Chip>
      <Chip x={1200} y={710} center start={wf(scene, 0, 'how')} color={GRN} size={58}>How many strings?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VariantStacks s={64} xAt={[0, 0, 0, 0, 0, 0]} oAt={[0, 0, 0]} ox={90} oy={400} bx={400} />
    <Label x={230} y={310} start={0} size={60} weight={900} color={TILE_XB}>6 X</Label>
    <Label x={470} y={310} start={0} size={60} weight={900} color={TILE_OB}>3 O</Label>
    <SlotRow x={680} y={420} size={64} start={0} />
    <Chip x={1000} y={540} center start={0} color={RED} soft size={52}>no 3 alike in a row</Chip>
    <Chip x={1000} y={690} center start={0} color={GRN} size={54}>How many strings?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const RC = { size: 52, gap: 8, bgap: 22 };
  const steps = ['2211', '2121', '2112', '1221', '1212', '1122'];
  const sp = w(1, 'pick');
  const dash = (a: number): Cell => ({ v: '–', at: a, c: C.muted });
  const xs: (Cell | null)[] = [dash(w(0, 'at')), { v: '1', at: w(0, 'way') }, { v: '6', at: w(1, 'ways') }, { v: '✗', at: w(2, 'five', 0, 0, 0), c: RED }];
  const os: (Cell | null)[] = [{ v: '2', at: w(2, 'ways') }, { v: '1', at: w(2, 'way') }, dash(w(2, 'way') + 6), dash(w(2, 'way') + 10)];
  return (
    <>
      <WaysTable head={w(0, 'at')} xAt={w(0, 'at')} oAt={w(2, 'o')} xs={xs} os={os} />
      <Win from={0} to={L2}>
        <Parts x={80} y={190} size={58} gap={20} parts={[[<span key="a">3 blocks:</span>, w(0, 'three')], [<TileLine key="t" seq="XX XX XX" {...RC} starts={[w(0, 'two'), w(0, 'two') + 4, w(0, 'two', 0, 0, 1), w(0, 'two', 0, 0, 1) + 4, w(0, 'two', 0, 0, 2), w(0, 'two', 0, 0, 2) + 4]} />, w(0, 'two')], [<span key="b" style={{ color: OK }}>1 way</span>, w(0, 'way')]]} />
        <Parts x={80} y={290} size={58} gap={20} parts={[[<span key="a">4 blocks:</span>, w(1, 'four')], [<TileLine key="t" seq="XX XX X X" {...RC} starts={[w(1, 'twos'), w(1, 'twos') + 4, w(1, 'twos') + 8, w(1, 'twos') + 12, w(1, 'ones'), w(1, 'ones') + 6]} />, w(1, 'twos')]]} />
        <Label x={80} y={395} start={sp} center={false} size={50} color={C.muted}>block sizes: where do the 2s go?</Label>
        {steps.map((s, k) => (
          <Win key={s} from={sp + k * 12} to={k === 5 ? INF : sp + k * 12 + 12}>
            <Parts x={80} y={470} size={86} gap={28} parts={[[T`${s.split('').join('\\;')}`, sp + k * 12]]} />
          </Win>
        ))}
        <Chip x={640} y={480} start={w(1, 'six')} color={VIO} size={56}>6 ways</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Parts x={80} y={190} size={58} gap={20} parts={[[<span key="a">3 O letters:</span>, w(2, 'o')], [<TileLine key="t" seq="OOO" {...RC} start={w(2, 'o')} />, w(2, 'o')]]} />
        <Parts x={80} y={290} size={58} gap={20} parts={[[<span key="a">2 blocks:</span>, w(2, 'two')], [<TileLine key="t" seq="O OO" {...RC} start={w(2, 'two')} />, w(2, 'two')], [<span key="or" style={{ padding: '0 16px' }}>or</span>, w(2, 'two', 0, 0, 1)], [<TileLine key="u" seq="OO O" {...RC} start={w(2, 'two', 0, 0, 1) + 4} />, w(2, 'two', 0, 0, 1) + 4], [<span key="b" style={{ color: OK }}>2 ways</span>, w(2, 'ways')]]} />
        <Parts x={80} y={390} size={58} gap={20} parts={[[<span key="a">3 blocks:</span>, w(2, 'three', 0, 0, 1)], [<TileLine key="t" seq="O O O" {...RC} start={w(2, 'three', 0, 0, 1)} />, w(2, 'three', 0, 0, 1)], [<span key="b" style={{ color: OK }}>1 way</span>, w(2, 'one')]]} />
        <Parts x={80} y={510} size={58} gap={20} parts={[[<span key="a">5 X blocks:</span>, w(2, 'five')], [<TileLine key="t" seq="XX X X X X" {...RC} start={w(2, 'five')} />, w(2, 'five')], [<span key="c" style={{ color: RED }}>needs 4 O blocks</span>, w(2, 'too')]]} />
        <Strike x={80} y={545} w={690} start={w(2, 'too')} />
      </Win>
      <Win from={L3} to={INF}>
        <Parts x={100} y={190} parts={[[<span key="l">X 3, O 2:</span>, w(3, 'three')], [T`1`, w(3, 'one')], [T`\times`, w(3, 'times')], [T`2`, w(3, 'two', 0, 0, 1)], [T`= 2`, w(3, 'two', 0, 0, 2)]]} />
        <Parts x={100} y={290} parts={[[<span key="l">X 3, O 3:</span>, w(3, 'and')], [T`1`, w(3, 'one', 0, 0, 1)], [T`\times`, w(3, 'times', 0, 0, 1)], [T`1`, w(3, 'one', 0, 0, 2)], [T`\times\:2`, w(3, 'doubled')], [T`= 2`, w(3, 'two', 0, 0, 3)]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Parts x={100} y={390} parts={[[<span key="l">X 4, O 3:</span>, w(4, 'four')], [T`6`, w(4, 'six')], [T`\times`, w(4, 'times')], [T`1`, w(4, 'one')], [T`= 6`, w(4, 'six', 0, 0, 1)]]} />
        <Parts x={100} y={540} size={86} gap={22} parts={[[T`2 + 2 + 6 =`, w(4, 'two')], [<AnsBox key="b" at={L5 + 2} v="10" />, w(4, "that's")]]} />
      </Win>
      <Win from={L5} to={INF}>
        <Chip x={1250} y={640} center start={w(5, 'ten')} color={OK} size={64}>10 strings</Chip>
        <Confetti x={1250} y={640} start={end} seed={11} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Label x={960} y={230} start={w(0, 'cut')} end={L2} size={64} weight={900} w={1500}>Cut each letter into allowed blocks</Label>
      <Label x={960} y={330} start={w(0, 'then')} end={L2} size={64} weight={900} color={VIO} w={1500}>then let the blocks take turns</Label>
      <Tiles x={960} y={470} seq="XX O X OO XX O" size={80} center start={w(0, 'blocks')} stagger={5} end={L2} />
      <Chip x={960} y={300} center start={w(1, 'equal')} end={L3 + 400} color={GRN} soft size={58}>Equal block counts → × 2</Chip>
      <Chip x={960} y={440} center start={w(1, 'off')} end={L3 + 400} color={VIO} soft size={54}>Off by 1 → more blocks on both ends</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cuts': SolCuts,
  'sol1-equal': SolEqual,
  'sol1-unequal': SolUnequal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): nine slots, a few filled, "?" on the rest, plus a crossed-out X X X. No answer, no choices.
export const Thumb: React.FC = () => {
  const row: string[] = ['X', 'O', '?', '?', 'X', 'X', '?', 'O', '?'];
  const box = (c: string, i: number) => {
    const q = c === '?';
    return (
      <div key={i} style={{ width: 64, height: 64, boxSizing: 'border-box', borderRadius: 10, background: q ? 'rgba(138,145,160,0.12)' : tcol(c), border: `5px ${q ? 'dashed' : 'solid'} ${q ? '#aeb5c6' : tbd(c)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: q ? 44 : 42, fontWeight: 900, color: q ? C.muted : '#fff' }}>
        {c}
      </div>
    );
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Never', 'Three', <span key="u" style={{ color: RED }}>Alike</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <div style={{ display: 'flex', gap: 6 }}>{row.map(box)}</div>
        <div style={{ position: 'relative', display: 'flex', gap: 10 }}>
          {['X', 'X', 'X'].map((c, i) => <div key={i} style={{ width: 110, height: 110, boxSizing: 'border-box', borderRadius: 16, background: TILE_X, border: `7px solid ${TILE_XB}`, ...letterStyle(110) }}>{c}</div>)}
          <svg width={200} height={200} viewBox="0 0 100 100" style={{ position: 'absolute', left: 65, top: -45 }}>
            <path d="M14 14 L86 86 M86 14 L14 86" stroke={RED} strokeWidth={13} strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
