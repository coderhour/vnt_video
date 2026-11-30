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

export const SLUG = '2026-11-29-zoe-red-blue-tiles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const TILE_R = '#e8604c';
const TILE_RB = '#b83a28';
const TILE_B = '#3b82f6';
const TILE_BB = '#1f5fcc';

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
// seq chars: R red tile, B blue tile, _ empty slot, i inside gap slot, e end gap slot, ' ' = gap between blocks.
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
        if (c === 'R' || c === 'B') {
          const bg = c === 'R' ? TILE_R : TILE_B;
          const bd = c === 'R' ? TILE_RB : TILE_BB;
          return <div key={i} style={{ ...base, background: bg, border: `${Math.max(3, size / 16)}px solid ${lit ? AMB : bd}`, boxShadow: lit ? `0 0 18px ${AMB}` : '0 3px 8px rgba(30,40,80,0.18)' }} />;
        }
        if (c === 'i') return <div key={i} style={{ ...base, background: 'rgba(123,97,255,0.12)', border: `5px solid ${VIO}` }} />;
        if (c === 'e') return <div key={i} style={{ ...base, background: 'rgba(138,145,160,0.08)', border: `5px dashed ${C.muted}` }} />;
        return <div key={i} style={{ ...base, background: 'rgba(138,145,160,0.10)', border: `4px dashed #c5cad8` }} />;
      })}
    </div>
  );
};
const Tiles: React.FC<TLProps & { x: number; y: number; center?: boolean }> = ({ x, y, center = false, ...p }) => {
  const w = seqW(p.seq, p.size ?? 80, p.gap ?? 10, p.bgap ?? 40);
  return <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y }}><TileLine {...p} /></div>;
};

/** Brackets under every same-colour run of a row; labels = the run lengths. */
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
        const col = r.c === 'R' ? TILE_RB : TILE_BB;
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

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      Zoe lines up {mk(m1, '4 identical red tiles')} and {mk(m2, '4 identical blue tiles')}. How many rows have {mk(m3, 'no three tiles of the same color in a row')}?
    </div>
  );
};
const CHOICES = ['22', '32', '34', '36', '70'];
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
const STK = (c: 'R' | 'B', i: number): [number, number] => [(c === 'R' ? 260 : 480) + (i % 2) * 90, 400 + Math.floor(i / 2) * 90];

const SlotRow: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number }> = ({ x, y, size = 80, start = 0, end = INF }) => (
  <div style={{ position: 'absolute', left: x, top: y }}><TileLine seq="________" size={size} gap={size / 8} start={start} stagger={3} end={end} /></div>
);

const OneTile: React.FC<{ x: number; y: number; size: number; c: 'R' | 'B'; start?: number; end?: number; pulseAt?: number }> = ({ x, y, size, c, start = -99, end = INF, pulseAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulseAt === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 24)));
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.14, background: c === 'R' ? TILE_R : TILE_B, border: `5px solid ${c === 'R' ? TILE_RB : TILE_BB}`, boxShadow: '0 3px 8px rgba(30,40,80,0.18)', transform: `scale(${Math.min(1, pop(f, start)) * (1 + 0.16 * pl)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three');
  const col = wf(scene, 0, 'alike');
  const gone = wf(scene, 0, 'guess', 0, 4);
  return (
    <>
      {[0, 1, 2, 3].map((i) => <OneTile key={`r${i}`} x={STK('R', i)[0]} y={STK('R', i)[1]} size={80} c="R" start={i * 3} />)}
      {[0, 1, 2, 3].map((i) => <OneTile key={`b${i}`} x={STK('B', i)[0]} y={STK('B', i)[1]} size={80} c="B" start={8 + i * 3} />)}
      <SlotRow x={800} y={420} />
      <Tiles x={800} y={420} seq="RRR" start={three} stagger={4} end={gone} />
      <Cross x={930} y={460} size={150} start={col} end={gone} />
      <Chip x={1155} y={640} center start={wf(scene, 0, 'guess')} color={VIO} size={58}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'twenty-two'), wf(scene, 3, 'thirty-two'), wf(scene, 3, 'thirty-four'), wf(scene, 3, 'thirty-six'), wf(scene, 3, 'seventy')];
  const redP = wf(scene, 1, 'red');
  const blueP = wf(scene, 1, 'blue');
  const SZ = 72;
  const sx = 644;
  const sy = 470;
  return (
    <>
      <QCard w={1800} m1={wf(scene, 1, 'four')} m2={wf(scene, 1, 'four', 0, 0, 1)} m3={wf(scene, 2, 'no')} />
      {[0, 1, 2, 3].map((i) => {
        const [ax, ay] = STK('R', i);
        return <OneTile key={`r${i}`} x={lerp(ax, sx + i * (SZ + 8), k)} y={lerp(ay + 80, sy, k)} size={lerp(80, SZ, k)} c="R" pulseAt={redP} />;
      })}
      {[0, 1, 2, 3].map((i) => {
        const [ax, ay] = STK('B', i);
        return <OneTile key={`b${i}`} x={lerp(ax, sx + (4 + i) * (SZ + 8), k)} y={lerp(ay + 80, sy, k)} size={lerp(80, SZ, k)} c="B" pulseAt={blueP} />;
      })}
      <ChoiceRow x={150} y={720} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const sw = wf(scene, 1, 'look');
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
        <Tiles x={200} y={560} seq="RR" start={wf(scene, 0, 'two')} />
        <Chip x={420} y={565} start={wf(scene, 0, 'fine')} color={OK} size={54}>OK</Chip>
        <Tiles x={1000} y={560} seq="RRR" start={wf(scene, 0, 'three')} />
        <Cross x={1130} y={600} size={140} start={wf(scene, 0, 'not')} />
      </Win>
      <Win from={L2} to={INF}>
        <Tiles x={640} y={560} seq="RBRBBR" start={L2 + 4} tx={swap} />
        <Label x={960} y={690} start={wf(scene, 1, 'pattern')} size={58} color={OK}>same row</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} />
    <ChoiceRow x={60} y={500} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: cut into blocks ----------
const COLX = [70, 630, 1190];
const ROWY = [350, 440, 530];
const CS = { size: 52, gap: 6, bgap: 22 };
const SolCuts: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ROW = 'RRBRBBRB';
  const ones4 = [w(5, 'one') - 22, w(5, 'one'), w(5, 'one', 0, 0, 1), w(5, 'one', 0, 0, 2)];
  const split = w(0, 'splits');
  const bStarts = [0, 1, 2, 3, 4, 5].map((k) => split + k * 9);
  const one = w(1, 'one');
  const sStarts = [0, 1, 2, 3, 4, 5].map((k) => one + k * 7);
  const cutLabel = (c: number, r: number, parts: PT[]) => <Parts key={`${c}-${r}`} x={COLX[c] + 0} y={ROWY[r] - 4} parts={parts} size={56} />;
  void cutLabel;
  const lab = (seq: string, c: number, r: number, parts: PT[]) => (
    <Parts x={COLX[c] + seqW(seq, CS.size, CS.gap, CS.bgap) + 24} y={ROWY[r] - 2} parts={parts} size={56} />
  );
  const tab = (f0: number, col: string) => ({ f0, col });
  void tab;
  return (
    <>
      {/* L1-L2: one good row, its blocks */}
      <Win from={0} to={L3}>
        <Tiles x={960} y={190} seq={ROW} size={100} gap={12} center start={4} stagger={3} />
        <Brackets x={960} y={190} seq={ROW} size={100} gap={12} center starts={bStarts} labels={sStarts} />
        <Chip x={1480} y={215} start={w(1, 'never')} color={RED} soft size={56}>3<MiniCross size={52} /></Chip>
        <Label x={960} y={450} start={w(1, 'take')} size={52} color={C.muted}>the blocks take turns</Label>
        <Tiles x={960} y={530} seq="R B R B" size={80} bgap={80} center starts={[w(1, 'red'), w(1, 'blue'), w(1, 'red', 0, 0, 1), w(1, 'blue', 0, 0, 1)]} />
        <Arrow x={768} y={570} len={60} start={w(1, 'blue')} />
        <Arrow x={928} y={570} len={60} start={w(1, 'red', 0, 0, 1)} />
        <Arrow x={1088} y={570} len={60} start={w(1, 'blue', 0, 0, 1)} />
      </Win>
      {/* L3-L6: the cuts of four red tiles */}
      <Win from={L3} to={L7}>
        <Parts x={90} y={165} size={56} parts={[[<TileLine key="t" seq="RRRR" size={56} gap={8} />, w(2, 'four')], [<span key="a">cut into blocks of</span>, w(2, 'cut')], [<span key="b" style={{ color: OK, fontWeight: 900 }}>1 or 2</span>, w(2, 'one')]]} />
        <Label x={COLX[0]} y={250} start={w(3, 'blocks')} center={false} size={56}>2 blocks</Label>
        <Label x={COLX[1]} y={250} start={w(4, 'blocks')} center={false} size={56}>3 blocks</Label>
        <Label x={COLX[2]} y={250} start={w(5, 'blocks')} center={false} size={56}>4 blocks</Label>
        {/* 2 blocks */}
        <Tiles x={COLX[0]} y={ROWY[0]} seq="RR RR" {...CS} start={w(3, 'two', 0, 0, 1)} />
        {lab('RR RR', 0, 0, [[T`2`, w(3, 'two', 0, 0, 1)], [T`+`, w(3, 'plus')], [T`2`, w(3, 'two', 0, 0, 2)]])}
        <Chip x={COLX[0]} y={620} start={w(3, 'one')} color={GRN} size={52}>1 way</Chip>
        {/* 3 blocks */}
        <Tiles x={COLX[1]} y={ROWY[0]} seq="R R RR" {...CS} start={w(4, 'one')} />
        {lab('R R RR', 1, 0, [[T`1`, w(4, 'one')], [T`+\,1`, w(4, 'one', 0, 0, 1)], [T`+\,2`, w(4, 'two')]])}
        <Tiles x={COLX[1]} y={ROWY[1]} seq="R RR R" {...CS} start={w(4, 'one', 0, 0, 2)} />
        {lab('R RR R', 1, 1, [[T`1`, w(4, 'one', 0, 0, 2)], [T`+\,2`, w(4, 'two', 0, 0, 1)], [T`+\,1`, w(4, 'one', 0, 0, 3)]])}
        <Tiles x={COLX[1]} y={ROWY[2]} seq="RR R R" {...CS} start={w(4, 'two', 0, 0, 2)} />
        {lab('RR R R', 1, 2, [[T`2`, w(4, 'two', 0, 0, 2)], [T`+\,1`, w(4, 'one', 0, 0, 4)], [T`+\,1`, w(4, 'one', 0, 0, 5)]])}
        <Chip x={COLX[1]} y={620} start={w(4, 'three', 0, 0, 1)} color={GRN} size={52}>3 ways</Chip>
        {/* 4 blocks (words.json drops the first "one" of this line: ones really sit at 37/59/82/104) */}
        <Tiles x={COLX[2]} y={ROWY[0]} seq="R R R R" {...CS} start={ones4[0]} />
        {lab('R R R R', 2, 0, [[T`1`, ones4[0]], [T`+\,1`, ones4[1]], [T`+\,1`, ones4[2]], [T`+\,1`, ones4[3]]])}
        <Chip x={COLX[2]} y={620} start={w(5, 'way')} color={GRN} size={52}>1 way</Chip>
        <Tiles x={COLX[2]} y={ROWY[1] + 20} seq="RRRR" {...CS} start={w(5, 'block')} />
        <Cross x={COLX[2] + 113} y={ROWY[1] + 46} size={100} start={w(5, "isn't")} />
        <Label x={COLX[2]} y={ROWY[1] + 90} start={w(5, 'block')} center={false} size={50} color={C.muted}>1 block of 4</Label>
      </Win>
      {/* L7: blue copy, compact table */}
      <Win from={L7} to={INF}>
        <Label x={400} y={235} start={L7 + 2} center={false} size={56}>blocks</Label>
        {[2, 3, 4].map((n, i) => <Label key={n} x={1000 + i * 250} y={235} start={L7 + 2} size={64} weight={900}>{n}</Label>)}
        <Tiles x={310} y={345} seq="R" size={64} start={L7 + 4} />
        <Label x={400} y={345} start={L7 + 4} center={false} size={56}>ways</Label>
        {[1, 3, 1].map((n, i) => <Label key={i} x={1000 + i * 250} y={345} start={L7 + 6 + i * 3} size={64} weight={900} color={TILE_RB}>{n}</Label>)}
        <Tiles x={310} y={475} seq="B" size={64} start={w(6, 'blue')} />
        <Label x={400} y={475} start={w(6, 'blue')} center={false} size={56}>ways</Label>
        {[1, 3, 1].map((n, i) => <Label key={i} x={1000 + i * 250} y={475} start={w(6, 'same') + i * 4} size={64} weight={900} color={TILE_BB}>{n}</Label>)}
      </Win>
    </>
  );
};

const WaysStrip: React.FC<{ start?: number }> = ({ start = 0 }) => (
  <Label x={60} y={168} start={start} center={false} size={50} color={C.muted} weight={800}>ways to cut: 2 blocks: 1 · 3 blocks: 3 · 4 blocks: 1</Label>
);

const SolEqual: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const dbl = w(3, 'double');
  return (
    <>
      <WaysStrip />
      <Parts x={60} y={262} size={58} ns={56} parts={[[<span key="a">Red blocks and blue blocks:</span>, w(0, 'red')], [<span key="b">equal,</span>, w(0, 'equal')], [<span key="c">or differ by</span>, w(0, 'differ')], [<span key="d" style={{ color: VIO }}>1</span>, w(0, 'one')]]} />
      <Parts x={100} y={365} parts={[[T`2 \,\&\, 2:`, w(1, 'two')], [T`1`, w(1, 'one')], [T`\times`, w(1, 'times')], [T`1`, w(1, 'one', 0, 0, 1)], [T`= 1`, w(1, 'one', 0, 0, 2)]]} />
      <Parts x={100} y={455} parts={[[T`3 \,\&\, 3:`, w(2, 'three')], [T`3`, w(2, 'three', 0, 0, 2)], [T`\times`, w(2, 'times')], [T`3`, w(2, 'three', 0, 0, 3)], [T`= 9`, w(2, 'nine')]]} />
      <Parts x={100} y={545} parts={[[T`4 \,\&\, 4:`, w(2, 'four')], [T`1`, w(2, 'one')]]} />
      <Tiles x={1050} y={380} seq="RR BB RR BB" size={64} gap={8} bgap={24} start={w(1, 'red')} stagger={3} end={dbl} />
      <Brackets x={1050} y={380} seq="RR BB RR BB" size={64} gap={8} bgap={24} starts={[0, 1, 2, 3].map((k) => w(1, 'red') + 14 + k * 6)} end={dbl} />
      <Tiles x={1050} y={380} seq="BB RR BB RR" size={64} gap={8} bgap={24} start={dbl} stagger={2} />
      <Brackets x={1050} y={380} seq="BB RR BB RR" size={64} gap={8} bgap={24} starts={[0, 1, 2, 3].map((k) => dbl + 6 + k * 4)} />
      <Chip x={1050} y={500} start={w(3, 'either')} color={VIO} soft size={50}>red first or blue first</Chip>
      <Chip x={1050} y={585} start={dbl} color={VIO} size={56}>× 2</Chip>
      <Parts x={100} y={665} size={70} lastColor={OK} parts={[[T`1`, w(3, 'one')], [T`{}+ 9`, w(3, 'nine')], [T`{}+ 1`, w(3, 'one', 0, 0, 1)], [T`= 11`, w(3, 'eleven')], [T`\times 2`, w(3, 'times')], [T`= 22`, w(3, 'twenty-two')]]} />
    </>
  );
};

const AnsBox: React.FC<{ at: number; v?: string }> = ({ at: a, v = '34' }) => {
  const f = useCurrentFrame();
  const on = f >= a;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 190, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : C.muted}`, background: on ? OK : 'rgba(138,145,160,0.08)', color: '#fff', fontSize: 96, fontWeight: 900, transform: `scale(${on ? Math.min(1.12, pop(f, a)) : 1})` }}>
      {on ? v : ''}
    </span>
  );
};

const SolUnequal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end5 = lineEnd(scene, 4);
  const ROW = 'RBBRBBRR';
  return (
    <>
      <WaysStrip />
      <Win from={0} to={L2}>
        <Tiles x={960} y={290} seq={ROW} size={80} center start={4} stagger={3} hl={{ 0: w(0, 'start'), 7: w(0, 'start') }} />
        <Brackets x={960} y={290} seq={ROW} size={80} center starts={[0, 1, 2, 3, 4].map((k) => 40 + k * 8)} />
        <Label x={960} y={470} start={w(0, 'more')} size={56}>more blocks: they start and end the row</Label>
      </Win>
      <Win from={L2} to={L4}>
        <Chip x={1330} y={290} start={w(1, 'no')} color={VIO} size={56}>no × 2</Chip>
        <Parts x={100} y={280} parts={[[<span key="l">red 2, blue 3:</span>, w(1, 'red')], [T`1`, w(1, 'one')], [T`\times`, w(1, 'times')], [T`3`, w(1, 'three', 0, 0, 1)], [T`= 3`, w(1, 'three', 0, 0, 2)]]} />
        <Parts x={100} y={370} parts={[[<span key="l">red 3, blue 2:</span>, w(1, 'red', 0, 0, 1)], [T`3 \times 1`, w(1, 'three', 0, 0, 4)], [T`= 3`, w(1, 'more')]]} />
        <Parts x={100} y={460} parts={[[<span key="l">red 3, blue 4:</span>, w(2, 'red')], [T`3`, w(2, 'three', 0, 0, 1)], [T`\times`, w(2, 'times')], [T`1`, w(2, 'one')], [T`= 3`, w(2, 'three', 0, 0, 2)]]} />
        <Parts x={100} y={550} parts={[[<span key="l">red 4, blue 3:</span>, w(2, 'red', 0, 0, 1)], [T`1 \times 3`, w(2, 'three', 0, 0, 4)], [T`= 3`, w(2, 'more')]]} />
        <Parts x={100} y={650} size={70} parts={[[T`3 + 3 + 3 + 3`, w(2, "that's")], [T`= 12`, w(2, 'twelve')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Parts x={960} y={330} center size={110} gap={26} parts={[[T`22`, w(3, 'twenty-two')], [T`+`, w(3, 'plus')], [T`12`, w(3, 'twelve')], [T`=`, w(3, 'number')], [<AnsBox key="b" at={L5 + 2} />, w(3, 'number')]]} />
        <ChoiceRow x={150} y={650} start={w(3, 'so')} greenAt={L5 + 2} />
        <Confetti x={1400} y={500} start={end5} seed={7} />
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- solution 2 ----------
const BOARD = 'e BB i B i B e';
const SLOT_X = [515, 845, 1085, 1325]; // slots of BOARD ('e BB i B i B e', 80 px tiles) centered at 960
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L9 = at(scene, 8);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const board0 = [w(0, 'first') + 10 + 0, w(0, 'blue'), w(0, 'blue') + 3, w(0, 'gaps'), w(0, 'blocks') + 4, w(0, 'between'), w(0, 'them'), w(0, 'both')];
  // tile order: e, B, B, i, B, i, B, e
  const starts = [w(0, 'both'), w(0, 'blue'), w(0, 'blue') + 3, w(0, 'gaps'), w(0, 'blue', 0, 12), w(0, 'between'), w(0, 'first'), w(0, 'ends')];
  void board0;
  const resultSeq = 'BB RR B RR B';
  const rStart = w(2, 'fills');
  const drop = (i: number, f: number): [number, number] => ([2, 3, 5, 6].includes(i) ? [0, -(1 - ease(f, w(2, 'inside'), 16)) * 150] : [0, 0]);
  const leftEnd = w(3, 'one');
  const rightEnd = w(3, 'end', 0, 30);
  const fills = [w(3, 'fills'), w(3, 'every'), w(3, 'gap'), w(3, 'gap', 0, 10)];
  const SZ = 64;
  return (
    <>
      <Win from={0} to={L6}>
        <Label x={960} y={168} start={w(2, 'three')} size={60} end={L6}>blue in 3 blocks</Label>
        <Tiles x={960} y={260} seq={BOARD} center starts={starts} />
        <Label x={585} y={350} start={w(1, 'one', 0, 0, 1)} end={L4} size={50} color={C.muted}>0 or 1</Label>
        <Label x={1335} y={350} start={w(1, 'one', 0, 0, 1)} end={L4} size={50} color={C.muted}>0 or 1</Label>
        <Label x={1005} y={350} start={w(1, 'one')} end={L4} size={50} color={VIO}>exactly 1 red block</Label>
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Tiles x={960} y={470} seq={resultSeq} center start={rStart} stagger={3} tx={drop} />
        <Chip x={1420} y={490} start={w(2, 'one')} color={GRN} size={52}>1 way</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <Label x={960} y={380} start={w(3, 'three')} size={52} color={TILE_RB}>red in 3 blocks</Label>
        <Parts x={960} y={450} center size={62} parts={[[T`3`, w(3, 'three', 0, 0, 1)], [<span key="c">cuts</span>, w(3, 'cuts')], [T`\times 2`, w(3, 'two')], [<span key="e">ends</span>, w(3, 'ends')], [T`= 6`, w(3, 'six')]]} />
        <Label x={960} y={560} start={w(3, 'red', 0, 0, 1)} size={52} color={TILE_RB}>red in 4 blocks</Label>
        <Parts x={960} y={625} center size={62} parts={[[<span key="a">fills every gap:</span>, w(3, 'fills')], [T`1`, w(3, 'one', 0, 0, 1)]]} />
      </Win>
      {/* red ghosts on the board (L4) */}
      <OneTile x={SLOT_X[0]} y={260} size={80} c="R" start={leftEnd} end={rightEnd} />
      <OneTile x={SLOT_X[3]} y={260} size={80} c="R" start={rightEnd} end={w(3, 'red', 0, 0, 1)} />
      {[0, 1, 2, 3].map((k) => <OneTile key={k} x={SLOT_X[k]} y={260} size={80} c="R" start={fills[k]} end={L5} />)}
      {/* L5 */}
      <Win from={L5} to={L6}>
        <Parts x={960} y={440} center size={72} parts={[[T`1`, w(4, 'one')], [T`{}+ 6`, w(4, 'six')], [T`{}+ 1`, w(4, 'one', 0, 0, 1)], [T`= 8`, w(4, 'eight')]]} />
        <Label x={960} y={545} start={w(4, 'three')} size={52} color={TILE_BB}>for each of 3 blue cuts</Label>
        <Parts x={960} y={620} center size={78} lastColor={OK} parts={[[T`8`, w(4, 'eight', 0, 0, 1)], [T`\times`, w(4, 'times')], [T`3`, w(4, 'three', 0, 0, 1)], [T`= 24`, w(4, 'twenty-four')]]} />
      </Win>
      {/* L6-L8 cards */}
      <Win from={L6} to={L9}>
        <Card x={60} y={165} w={880} h={470} start={L6} color={VIO} />
        <Label x={500} y={185} start={w(5, 'blue')} size={54}>blue in 2 blocks</Label>
        <Tiles x={500} y={285} seq="e BB i BB e" size={SZ} gap={8} bgap={20} center start={w(5, 'blocks')} stagger={3} />
        <Parts x={110} y={385} size={60} parts={[[<span key="a">red 2 blocks:</span>, w(5, 'red')], [T`2`, w(5, 'two', 0, 0, 2)]]} />
        <Parts x={110} y={460} size={60} parts={[[<span key="a">red 3 blocks:</span>, w(5, 'in', 0, 0, 2)], [T`3`, w(5, 'three', 0, 0, 1)]]} />
        <Parts x={110} y={535} size={64} lastColor={OK} parts={[[T`= 5`, w(5, 'five')]]} />
      </Win>
      <Win from={L7} to={L9}>
        <Card x={980} y={165} w={880} h={470} start={L7} color={VIO} />
        <Label x={1420} y={185} start={w(6, 'blue')} size={54}>blue in 4 blocks</Label>
        <Tiles x={1420} y={285} seq="e B i B i B i B e" size={SZ} gap={8} bgap={20} center start={w(6, 'blocks')} stagger={3} />
        <Parts x={1030} y={385} size={60} parts={[[<span key="a">red 3 blocks:</span>, w(6, 'red')], [T`3`, w(6, 'three', 0, 0, 1)]]} />
        <Parts x={1030} y={460} size={60} parts={[[<span key="a">red 4 blocks:</span>, w(6, 'in', 0, 0, 2)], [T`2`, w(6, 'two')]]} />
        <Parts x={1030} y={535} size={64} lastColor={OK} parts={[[T`= 5`, w(6, 'five')]]} />
      </Win>
      <Win from={at(scene, 7)} to={L9}>
        <Parts x={960} y={700} center size={84} lastColor={OK} parts={[[T`24`, w(7, 'twenty-four')], [T`{}+ 5`, w(7, 'five')], [T`{}+ 5`, w(7, 'five', 0, 0, 1)], [T`= 34`, w(7, 'thirty-four')]]} />
      </Win>
      {/* L9 */}
      <Label x={960} y={290} start={w(8, 'when')} size={64} weight={900}>When to use it</Label>
      <Chip x={960} y={420} center start={w(8, 'fix', 0, 0)} color={VIO} size={56}>Fix one color, slot the other into the gaps</Chip>
      <Tiles x={960} y={560} seq="BB RR B RR B" center start={w(8, 'slot')} stagger={3} />
    </>
  );
};

// ---------- traps ----------
const TW = 900;
const TH = 300;
const TXY: [number, number][] = [[60, 160], [960, 160], [60, 500], [960, 500]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const dimA = (i: number) => (i + 1 < 4 ? 1 - 0.62 * ease(f, at(scene, i + 1), 10) : 1);
  const head = (i: number, letter: string, val: string) => {
    const [x, y] = TXY[i];
    return (
      <div style={{ position: 'absolute', left: x + 36, top: y + 22, display: 'flex', alignItems: 'center', gap: 16, fontSize: 60, fontWeight: 900, opacity: ease(f, at(scene, i), 8) * dimA(i) }}>
        <span style={{ background: '#fff', border: `5px solid ${RED}`, borderRadius: 16, padding: '2px 22px', color: RED }}>{letter}</span>
        <span>{val}</span>
      </div>
    );
  };
  return (
    <>
      {TXY.map(([x, y], i) => <Card key={i} x={x} y={y} w={TW} h={TH} start={at(scene, i)} color={RED} alpha={dimA(i)} />)}
      {head(0, 'E', '70')}
      {head(1, 'A', '22')}
      {head(2, 'B', '32')}
      {head(3, 'D', '36')}
      {/* E: 70 */}
      <div style={{ opacity: dimA(0) }}>
        <Parts x={TXY[0][0] + 36} y={TXY[0][1] + 115} ns={50} parts={[[<span key="a">choose</span>, w(0, 'pick')], [<span key="b">4</span>, w(0, 'four')], [<span key="c">of</span>, w(0, 'of')], [<span key="d">8</span>, w(0, 'eight')], [<span key="e">spots</span>, w(0, 'spots')]]} />
        <Chip x={TXY[0][0] + 36} y={TXY[0][1] + 205} start={w(0, 'ignores')} color={RED} size={50}>ignores the rule</Chip>
        <Strike x={TXY[0][0] + 36} y={TXY[0][1] + 64} w={190} start={w(0, 'rule')} />
      </div>
      {/* A: 22 */}
      <div style={{ opacity: dimA(1) }}>
        <Label x={TXY[1][0] + 36} y={TXY[1][1] + 115} start={w(1, 'only')} center={false} size={50}>equal block counts only</Label>
        <Chip x={TXY[1][0] + 36} y={TXY[1][1] + 205} start={w(1, 'twelve')} color={OK} size={50}>+ 12 more</Chip>
        <Strike x={TXY[1][0] + 36} y={TXY[1][1] + 64} w={190} start={w(1, 'misses')} />
      </div>
      {/* B: 32 */}
      <div style={{ opacity: dimA(2) }}>
        <Parts x={TXY[2][0] + 36} y={TXY[2][1] + 105} size={50} ns={50} gap={0} parts={[[<span key="a">4 blocks each</span>, w(2, 'four')], [<span key="b">: 2 rows</span>, w(2, 'zigzag')]]} />
        <Tiles x={TXY[2][0] + 36} y={TXY[2][1] + 170} seq="RBRBRBRB" size={46} gap={6} start={w(2, 'zigzag')} alpha={0.6} />
        <Tiles x={TXY[2][0] + 36} y={TXY[2][1] + 230} seq="BRBRBRBR" size={46} gap={6} start={w(2, 'zigzag', 0, 6)} alpha={0.6} />
        <Strike x={TXY[2][0] + 36} y={TXY[2][1] + 64} w={190} start={w(2, 'rows')} />
      </div>
      {/* D: 36 */}
      <div style={{ opacity: dimA(3) }}>
        <Label x={TXY[3][0] + 36} y={TXY[3][1] + 105} start={w(3, 'break')} center={false} size={50}>rows that break the rule</Label>
        <Parts x={TXY[3][0] + 36} y={TXY[3][1] + 185} size={60} lastColor={OK} parts={[[T`70`, w(3, 'seventy')], [T`-`, w(3, 'minus')], [T`36`, w(3, 'those')], [T`= 34`, w(3, 'thirty-four')]]} />
        <Strike x={TXY[3][0] + 36} y={TXY[3][1] + 64} w={190} start={w(3, 'leaves')} />
      </div>
    </>
  );
};

// ---------- variant ----------
const VSTK = (c: 'R' | 'B', i: number, s: number, ox: number, oy: number): [number, number] => {
  const col = c === 'R' ? i % 3 : i % 2;
  const row = c === 'R' ? Math.floor(i / 3) : Math.floor(i / 2);
  return [ox + col * (s + 10), oy + row * (s + 10)];
};
const VariantStacks: React.FC<{ s: number; redAt?: number[]; blueAt?: number[]; ox?: number; oy?: number; bx?: number }> = ({ s, redAt, blueAt, ox = 120, oy = 400, bx = 470 }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => <OneTile key={`r${i}`} x={VSTK('R', i, s, ox, oy)[0]} y={VSTK('R', i, s, ox, oy)[1]} size={s} c="R" start={redAt ? redAt[i] : i * 4} />)}
    {[0, 1, 2].map((i) => <OneTile key={`b${i}`} x={VSTK('B', i, s, bx, oy)[0]} y={VSTK('B', i, s, bx, oy)[1]} size={s} c="B" start={blueAt ? blueAt[i] : 20 + i * 4} />)}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const five = wf(scene, 0, 'five'), three = wf(scene, 0, 'three');
  return (
    <>
      <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VariantStacks s={80} redAt={[five, five + 4, five + 8, five + 12, five + 16]} blueAt={[three, three + 4, three + 8]} />
      <Label x={250} y={310} start={five} size={64} weight={900} color={TILE_RB}>5 red</Label>
      <Label x={555} y={310} start={three} size={64} weight={900} color={TILE_BB}>3 blue</Label>
      <SlotRow x={800} y={420} start={wf(scene, 0, 'zoe')} />
      <Chip x={1155} y={600} center start={wf(scene, 1, 'no')} color={RED} soft size={54}>no 3 in a row</Chip>
      <Chip x={1155} y={700} center start={wf(scene, 1, 'how')} color={GRN} size={58}>How many rows?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VariantStacks s={64} redAt={[0, 0, 0, 0, 0]} blueAt={[0, 0, 0]} ox={90} oy={400} bx={400} />
    <Label x={230} y={310} start={0} size={60} weight={900} color={TILE_RB}>5 red</Label>
    <Label x={470} y={310} start={0} size={60} weight={900} color={TILE_BB}>3 blue</Label>
    <SlotRow x={680} y={420} size={64} start={0} />
    <Chip x={940} y={560} center start={0} color={RED} soft size={52}>no 3 in a row</Chip>
    <Chip x={940} y={670} center start={0} color={GRN} size={54}>How many rows?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const RC = { size: 52, gap: 8, bgap: 22 };
  return (
    <>
      <Win from={0} to={L3}>
        <Parts x={80} y={190} size={58} gap={20} parts={[[<span key="a">3 blocks:</span>, w(0, 'three')], [<TileLine key="t" seq="R RR RR" {...RC} starts={[w(0, 'one'), w(0, 'two'), w(0, 'two'), w(0, 'two', 0, 0, 1), w(0, 'two', 0, 0, 1)]} />, w(0, 'one')], [<span key="b">any order:</span>, w(0, 'any')], [T`3`, w(0, 'three', 0, 0, 1)], [<span key="c">ways</span>, w(0, 'ways')]]} />
        <Parts x={80} y={290} size={58} gap={20} parts={[[<span key="a">4 blocks:</span>, w(1, 'four')], [<TileLine key="t" seq="R R R RR" {...RC} start={w(1, 'four')} />, w(1, 'four')], [T`4`, w(1, 'four', 0, 0, 2)], [<span key="c">ways</span>, w(1, 'ways')]]} />
        <Label x={80} y={405} start={w(2, 'blues')} center={false} size={52} color={TILE_BB}>3 blue tiles</Label>
        <Parts x={80} y={480} size={58} gap={20} parts={[[<span key="a">2 blocks:</span>, w(2, 'two')], [<TileLine key="t" seq="B BB" {...RC} start={w(2, 'two')} />, w(2, 'two')], [T`2`, w(2, 'two', 0, 0, 1)], [<span key="c">ways</span>, w(2, 'ways')]]} />
        <Parts x={80} y={575} size={58} gap={20} parts={[[<span key="a">3 blocks:</span>, w(2, 'three', 0, 0, 1)], [<TileLine key="t" seq="B B B" {...RC} start={w(2, 'three', 0, 0, 1)} />, w(2, 'three', 0, 0, 1)], [T`1`, w(2, 'one')], [<span key="c">way</span>, w(2, 'way')]]} />
        <Parts x={80} y={680} size={58} gap={20} parts={[[<span key="a">5 blocks:</span>, w(2, 'five')], [<TileLine key="t" seq="R R R R R" {...RC} start={w(2, 'five')} />, w(2, 'five')], [<span key="c" style={{ color: RED }}>needs 4 blue blocks</span>, w(2, 'need')]]} />
        <Strike x={80} y={715} w={560} start={w(2, 'need')} />
      </Win>
      <Win from={L3} to={INF}>
        <Parts x={100} y={200} parts={[[<span key="l">red 3, blue 2:</span>, w(3, 'red')], [T`3`, w(3, 'three', 0, 0, 1)], [T`\times`, w(3, 'times')], [T`2`, w(3, 'two', 0, 0, 1)], [T`= 6`, w(3, 'six')]]} />
        <Parts x={100} y={300} parts={[[<span key="l">red 3, blue 3:</span>, w(3, 'red', 0, 0, 1)], [T`3`, w(3, 'three', 0, 0, 4)], [T`\times 1`, w(3, 'times', 0, 0, 1)], [T`\times 2`, w(3, 'doubled')], [T`= 6`, w(3, 'six', 0, 0, 1)]]} />
        <Parts x={100} y={400} parts={[[<span key="l">red 4, blue 3:</span>, w(4, 'red')], [T`4`, w(4, 'four', 0, 0, 1)], [T`\times 1`, w(4, 'times')], [T`= 4`, w(4, 'four', 0, 0, 2)]]} />
        <Parts x={100} y={540} size={86} gap={22} parts={[[T`6`, w(4, 'six')], [T`{}+ 6`, w(4, 'six', 0, 0, 1)], [T`{}+ 4`, w(4, 'four', 0, 0, 3)], [T`=`, w(4, "that's")], [<AnsBox key="b" at={L5 + 2} v="16" />, w(4, "that's")]]} />
      </Win>
      <Win from={L5} to={INF}>
        <Chip x={1250} y={560} center start={w(5, 'rows')} color={OK} size={64}>16 rows</Chip>
        <Confetti x={1250} y={600} start={end} seed={11} />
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
      <Label x={960} y={230} start={w(0, 'cut')} end={L2} size={64} weight={900} w={1500}>Cut each color into allowed blocks</Label>
      <Label x={960} y={330} start={w(0, 'then')} end={L2} size={64} weight={900} color={VIO} w={1500}>then let the blocks take turns</Label>
      <Tiles x={960} y={470} seq="RR B R BB R B" size={80} center start={w(0, 'blocks')} stagger={5} end={L2} />
      <Chip x={960} y={300} center start={w(1, 'equal')} end={L3 + 400} color={GRN} soft size={58}>Equal block counts → × 2</Chip>
      <Chip x={960} y={440} center start={w(1, 'off')} end={L3 + 400} color={VIO} soft size={54}>Off by 1 → more blocks on both ends</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy tiling!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a row of eight slots, a few filled, "?" on the rest, plus a crossed-out R R R. No answer, no choices.
export const Thumb: React.FC = () => {
  const row: string[] = ['R', 'B', '?', '?', 'B', 'R', '?', '?'];
  const box = (c: string, i: number) => {
    const t = c === 'R' ? TILE_R : c === 'B' ? TILE_B : 'rgba(138,145,160,0.12)';
    const bd = c === 'R' ? TILE_RB : c === 'B' ? TILE_BB : '#aeb5c6';
    return (
      <div key={i} style={{ width: 70, height: 70, boxSizing: 'border-box', borderRadius: 11, background: t, border: `5px ${c === '?' ? 'dashed' : 'solid'} ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>
        {c === '?' ? '?' : ''}
      </div>
    );
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Count', <span key="u" style={{ color: RED }}>Them All?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <div style={{ display: 'flex', gap: 8 }}>{row.map(box)}</div>
        <div style={{ position: 'relative', display: 'flex', gap: 10 }}>
          {['R', 'R', 'R'].map((c, i) => <div key={i} style={{ width: 110, height: 110, boxSizing: 'border-box', borderRadius: 16, background: TILE_R, border: `7px solid ${TILE_RB}` }} />)}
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
