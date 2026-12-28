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

export const SLUG = '2026-12-28-six-zeros-six-ones';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const Z0 = '#7b61ff'; // digit 0
const Z0B = '#5a3fe0';
const Z1 = '#f59e0b'; // digit 1
const Z1B = '#b86e00';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (words.json); nth = which occurrence. Throws when the phrase isn't there. */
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

/** A red cross drawn stroke by stroke. */
const Cross: React.FC<{ x: number; y: number; size: number; start: number; end?: number }> = ({ x, y, size, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, 8);
  const b = ease(f, start + 6, 8);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: 1 - ease(f, end - 7, 7), overflow: 'visible' }}>
      <line x1={14} y1={14} x2={14 + 72 * a} y2={14 + 72 * a} stroke={RED} strokeWidth={14} strokeLinecap="round" />
      <line x1={86} y1={14} x2={86 - 72 * b} y2={14 + 72 * b} stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};
const MiniCross: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M14 14 L86 86 M86 14 L14 86" stroke={RED} strokeWidth={16} strokeLinecap="round" /></svg>
);
/** A green tick circle that pops in. */
const Tick: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 80, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

type PT = [string | React.ReactElement, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX; elements are plain text/tiles. */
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

// ---------- digit tiles ----------
// seq chars: 0 / 1 digit tile, _ empty slot, i inside-gap slot, e end-gap slot, ' ' = gap between blocks.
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

const digitStyle = (d: string, size: number, lit = false): React.CSSProperties => ({
  background: d === '0' ? Z0 : Z1,
  border: `${Math.max(3, size / 16)}px solid ${lit ? '#fff' : d === '0' ? Z0B : Z1B}`,
  boxShadow: lit ? `0 0 20px 6px ${d === '0' ? Z0 : Z1}` : '0 3px 8px rgba(30,40,80,0.18)',
  color: '#fff', fontWeight: 900, fontSize: Math.max(48, size * 0.66), display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
});

type TLProps = {
  seq: string; size?: number; gap?: number; bgap?: number; start?: number; stagger?: number; starts?: number[]; end?: number; alpha?: number;
  hl?: Record<number, number>; pulse?: Record<number, number>;
};
const TileLine: React.FC<TLProps> = ({ seq, size = 80, gap = 10, bgap = 40, start = -999, stagger = 4, starts, end = INF, alpha = 1, hl = {}, pulse = {} }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const { items, w } = place(seq, size, gap, bgap);
  return (
    <div style={{ position: 'relative', width: w, height: size, opacity: (1 - ease(f, end - 7, 7)) * alpha }}>
      {items.map(({ c, x, i }) => {
        const s0 = starts ? starts[i] : start + i * stagger;
        if (f < s0) return null;
        const p = Math.min(1, pop(f, s0));
        const pl = pulse[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 24)));
        const lit = hl[i] !== undefined && f >= hl[i];
        const base: React.CSSProperties = { position: 'absolute', left: x, top: 0, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.14, transform: `scale(${p * (1 + 0.16 * pl)})`, opacity: ease(f, s0, 6) };
        if (c === '0' || c === '1') return <div key={i} style={{ ...base, ...digitStyle(c, size, lit) }}>{c}</div>;
        if (c === 'i') return <div key={i} style={{ ...base, background: 'rgba(123,97,255,0.12)', border: `5px solid ${VIO}` }} />;
        if (c === 'e') return <div key={i} style={{ ...base, background: 'rgba(138,145,160,0.08)', border: `5px dashed ${C.muted}` }} />;
        return <div key={i} style={{ ...base, background: 'rgba(138,145,160,0.10)', border: '4px dashed #c5cad8' }} />;
      })}
    </div>
  );
};
const Tiles: React.FC<TLProps & { x: number; y: number; center?: boolean }> = ({ x, y, center = false, ...p }) => {
  const w = seqW(p.seq, p.size ?? 80, p.gap ?? 10, p.bgap ?? 40);
  return <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y }}><TileLine {...p} /></div>;
};

/** A single digit tile at a fixed spot (pops in at `start`, gone at `end`). */
const OneTile: React.FC<{ x: number; y: number; size: number; d: '0' | '1'; start?: number; end?: number; pulseAt?: number }> = ({ x, y, size, d, start = -99, end = INF, pulseAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulseAt === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 24)));
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.14, ...digitStyle(d, size), transform: `scale(${Math.min(1, pop(f, start)) * (1 + 0.16 * pl)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>{d}</div>;
};

/** Brackets under every block (same-digit run) of a row; labels = the run lengths. */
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
        const col = r.c === '0' ? Z0B : Z1B;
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

/** Small table: header row of block counts, one row of ways; each way cell fades in at its own frame. */
const WaysTable: React.FC<{ blocks: number[]; ways: number[]; starts: number[]; start?: number }> = ({ blocks, ways, starts, start = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 60, top: 160, opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', height: 60, fontSize: 50, fontWeight: 800, color: C.muted }}>
        <span style={{ width: 190 }}>blocks</span>
        {blocks.map((b, i) => <span key={i} style={{ width: 100, textAlign: 'center', color: C.ink, fontWeight: 900 }}>{b}</span>)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', height: 60, fontSize: 50, fontWeight: 800, color: C.muted }}>
        <span style={{ width: 190 }}>ways</span>
        {ways.map((n, i) => <span key={i} style={{ width: 100, textAlign: 'center', color: GRN, fontWeight: 900, opacity: ease(f, starts[i], 8) }}>{n}</span>)}
      </div>
    </div>
  );
};
const MAIN_TABLE = { blocks: [3, 4, 5, 6], ways: [1, 6, 5, 1] };
const MainTable: React.FC = () => <WaysTable {...MAIN_TABLE} starts={[0, 0, 0, 0]} />;

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      A string of {mk(m1, '12 digits')} has {mk(m2, 'six 0s and six 1s')}, and {mk(m3, 'no three digits in a row are equal')}. {mk(m4, 'How many')} such strings are there?
    </div>
  );
};
const CHOICES = ['104', '126', '145', '208', '924'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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

const AnsBox: React.FC<{ at: number; v: string }> = ({ at: a, v }) => {
  const f = useCurrentFrame();
  const on = f >= a;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 250, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : C.muted}`, background: on ? OK : 'rgba(138,145,160,0.08)', color: '#fff', fontSize: 96, fontWeight: 900, transform: `scale(${on ? Math.min(1.12, pop(f, a)) : 1})` }}>
      {on ? v : ''}
    </span>
  );
};

// ---------- intro ----------
const SPOT0 = (i: number): [number, number] => [560 + (i % 3) * 90, 230 + Math.floor(i / 3) * 90];
const SPOT1 = (i: number): [number, number] => [1130 + (i % 3) * 90, 230 + Math.floor(i / 3) * 90];
const Intro: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three');
  const alike = wf(scene, 0, 'alike');
  const guess = wf(scene, 0, 'guess');
  const gone = guess + 4;
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => <OneTile key={`z${i}`} x={SPOT0(i)[0]} y={SPOT0(i)[1]} size={80} d="0" start={i * 3} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <OneTile key={`o${i}`} x={SPOT1(i)[0]} y={SPOT1(i)[1]} size={80} d="1" start={10 + i * 3} />)}
      <Tiles x={425} y={560} seq="____________" start={4} stagger={2} />
      <Tiles x={425} y={560} seq="000" start={three} stagger={4} end={gone} />
      <Cross x={555} y={600} size={150} start={alike} end={gone} />
      <Chip x={960} y={700} center start={guess} color={VIO} size={58}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'four'), wf(scene, 3, 'twenty-six'), wf(scene, 3, 'forty-five'), wf(scene, 3, 'eight'), wf(scene, 3, 'twenty-four')];
  const zP = wf(scene, 1, 'zeros');
  const oP = wf(scene, 1, 'ones');
  return (
    <>
      <QCard w={1800} m1={wf(scene, 1, 'twelve')} m2={wf(scene, 1, 'six')} m3={wf(scene, 1, 'no')} m4={wf(scene, 2, 'how')} />
      {[0, 1, 2, 3, 4, 5].map((i) => <OneTile key={`z${i}`} x={280 + i * 80} y={380} size={72} d="0" pulseAt={zP} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <OneTile key={`o${i}`} x={1170 + i * 80} y={380} size={72} d="1" pulseAt={oP} />)}
      <Tiles x={484} y={540} seq="____________" size={72} gap={8} />
      <ChoiceRow x={150} y={670} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={360} />
      <Win from={0} to={L2}>
        <Tiles x={240} y={560} seq="00" start={wf(scene, 0, 'two')} />
        <Tick x={430} y={560} start={wf(scene, 0, 'fine')} />
        <Tiles x={1000} y={560} seq="000" start={wf(scene, 0, 'three')} />
        <Cross x={1130} y={600} size={140} start={wf(scene, 0, 'not')} />
      </Win>
      <Win from={L2} to={INF}>
        {[520, 640].map((y) => <Tiles key={y} x={240} y={y} seq="____________" size={64} gap={8} start={L2} stagger={2} />)}
        <Tiles x={240} y={520} seq="01" size={64} gap={8} start={wf(scene, 1, 'zero')} />
        <Tick x={1120} y={516} size={72} start={wf(scene, 1, 'zero', 0, 8)} />
        <Tiles x={240} y={640} seq="10" size={64} gap={8} start={wf(scene, 1, 'one')} />
        <Tick x={1120} y={636} size={72} start={wf(scene, 1, 'one', 0, 8)} />
        <Label x={1530} y={580} start={wf(scene, 1, 'start')} size={56} color={VIO}>can start with 0 or 1</Label>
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
const COLX = [70, 510, 962, 1426];
const ROW0 = 330;
const RP = 62;
const CS = { size: 56, gap: 6, bgap: 18 };
const SolCuts: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ROW = '00 1 0 11 00 1 0 11';
  const split = w(0, 'splits');
  const bStarts = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => split + k * 7);
  const one = w(1, 'one');
  const sStarts = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => one + k * 7);
  const tEnd = w(6, 'and');
  const six4 = ['00 00 0 0', '00 0 00 0', '00 0 0 00', '0 00 00 0', '0 00 0 00', '0 0 00 00'];
  const five5 = ['00 0 0 0 0', '0 00 0 0 0', '0 0 00 0 0', '0 0 0 00 0', '0 0 0 0 00'];
  const cx = (c: number) => COLX[c];
  return (
    <>
      {/* L0-L1: one good string, its blocks */}
      <Win from={0} to={L3}>
        <Tiles x={960} y={190} seq={ROW} size={80} gap={10} bgap={40} center start={4} stagger={3} />
        <Brackets x={960} y={190} seq={ROW} size={80} gap={10} bgap={40} center starts={bStarts} labels={sStarts} />
        <Chip x={1620} y={215} start={w(1, 'never')} color={RED} soft size={56}>3<MiniCross size={52} /></Chip>
        <Label x={960} y={450} start={w(1, 'take')} size={52} color={C.muted}>the blocks take turns</Label>
        <Tiles x={960} y={530} seq="0 1 0 1" size={80} bgap={80} center starts={[w(1, 'zeros'), w(1, 'ones'), w(1, 'zeros', 0, 0, 1), w(1, 'ones', 0, 0, 1)]} />
        <Arrow x={768} y={570} len={60} start={w(1, 'ones')} />
        <Arrow x={928} y={570} len={60} start={w(1, 'zeros', 0, 0, 1)} />
        <Arrow x={1088} y={570} len={60} start={w(1, 'ones', 0, 0, 1)} />
      </Win>
      {/* L2-L6: the cuts of six zeros */}
      <Win from={L3} to={tEnd}>
        <Parts x={70} y={165} size={56} parts={[[<TileLine key="t" seq="000000" size={56} gap={8} />, w(2, 'six')], [<span key="a">cut into blocks of</span>, w(2, 'cut')], [<span key="b" style={{ color: OK, fontWeight: 900 }}>1 or 2</span>, w(2, 'one')]]} />
        <Label x={cx(0)} y={250} start={w(3, 'blocks')} center={false} size={52}>3 blocks</Label>
        <Label x={cx(1)} y={250} start={w(4, 'blocks')} center={false} size={52}>4 blocks</Label>
        <Label x={cx(2)} y={250} start={w(5, 'blocks')} center={false} size={52}>5 blocks</Label>
        <Label x={cx(3)} y={250} start={w(6, 'blocks')} center={false} size={52}>6 blocks</Label>
        {/* 3 blocks: 2 + 2 + 2 */}
        <Tiles x={cx(0)} y={ROW0} seq="00 00 00" {...CS} start={w(3, 'two')} />
        <Chip x={cx(0)} y={715} start={w(3, 'one')} color={GRN} size={52}>1 way</Chip>
        {/* 4 blocks: all six orders */}
        {six4.map((s, k) => <Tiles key={s} x={cx(1)} y={ROW0 + k * RP} seq={s} {...CS} start={w(4, 'here') + k * 8} />)}
        <Chip x={cx(1)} y={715} start={w(4, 'six')} color={GRN} size={52}>6 ways</Chip>
        <Label x={1100} y={170} start={w(4, 'doubles')} center={false} size={48} color={C.muted}>double = 2, single = 1</Label>
        {/* 5 blocks: the double steps through five spots */}
        {five5.map((s, k) => <Tiles key={s} x={cx(2)} y={ROW0 + k * RP} seq={s} {...CS} start={w(5, 'sit') + k * 12} />)}
        <Chip x={cx(2)} y={715} start={w(5, 'ways')} color={GRN} size={52}>5 ways</Chip>
        {/* 6 blocks: all singles */}
        <Tiles x={cx(3)} y={ROW0} seq="0 0 0 0 0 0" {...CS} start={w(6, 'six')} />
        <Chip x={cx(3)} y={715} start={w(6, 'one')} color={GRN} size={52}>1 way</Chip>
      </Win>
      {/* L6: the same table for the ones */}
      <Win from={tEnd} to={INF}>
        <Label x={300} y={290} start={tEnd + 2} center={false} size={56}>blocks</Label>
        {[3, 4, 5, 6].map((n, i) => <Label key={n} x={900 + i * 200} y={290} start={tEnd + 2} size={64} weight={900}>{n}</Label>)}
        <Tiles x={300} y={430} seq="0" size={64} start={tEnd + 4} />
        <Label x={390} y={428} start={tEnd + 4} center={false} size={56}>ways</Label>
        {[1, 6, 5, 1].map((n, i) => <Label key={i} x={900 + i * 200} y={425} start={tEnd + 6 + i * 3} size={64} weight={900} color={Z0B}>{n}</Label>)}
        <Tiles x={300} y={560} seq="1" size={64} start={w(6, 'ones')} />
        <Label x={390} y={558} start={w(6, 'ones')} center={false} size={56}>ways</Label>
        {[1, 6, 5, 1].map((n, i) => <Label key={i} x={900 + i * 200} y={555} start={w(6, 'same') + i * 4} size={64} weight={900} color={Z1B}>{n}</Label>)}
      </Win>
    </>
  );
};

const SolEqual: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const flip = w(4, 'go');
  const times = w(4, 'double');
  const SAMPLE = { size: 64, gap: 8, bgap: 24 };
  return (
    <>
      <MainTable />
      <Parts x={60} y={305} size={58} ns={56} parts={[[<span key="a">Block counts of 0s and 1s:</span>, w(0, 'blocks')], [<span key="b">equal,</span>, w(0, 'equal')], [<span key="c">or differ by</span>, w(0, 'differ')], [<span key="d" style={{ color: VIO }}>1</span>, w(0, 'one')]]} />
      <Parts x={100} y={400} parts={[[T`3 \,\&\, 3{:}`, w(1, 'three')], [T`1`, w(1, 'one')], [T`\times`, w(1, 'times')], [T`1`, w(1, 'one', 0, 0, 1)], [T`= 1`, w(1, 'one', 0, 0, 2)]]} />
      <Parts x={100} y={480} parts={[[T`4 \,\&\, 4{:}`, w(2, 'four')], [T`6`, w(2, 'six')], [T`\times`, w(2, 'times')], [T`6`, w(2, 'six', 0, 0, 1)], [T`= 36`, w(2, 'thirty-six')]]} />
      <Parts x={100} y={560} parts={[[T`5 \,\&\, 5{:}`, w(2, 'five')], [T`5`, w(2, 'five', 0, 0, 1)], [T`\times`, w(2, 'times', 0, 0, 1)], [T`5`, w(2, 'five', 0, 0, 2)], [T`= 25`, w(2, 'twenty-five')]]} />
      <Parts x={100} y={640} parts={[[T`6 \,\&\, 6{:}`, w(2, 'six', 0, 0, 2)], [T`1`, w(2, 'one')]]} />
      <Tiles x={900} y={400} seq="00 11 00 11 00 11" {...SAMPLE} start={w(1, 'equal')} stagger={3} end={flip} />
      <Brackets x={900} y={400} seq="00 11 00 11 00 11" {...SAMPLE} starts={[0, 1, 2, 3, 4, 5].map((k) => w(1, 'equal') + 18 + k * 6)} end={flip} />
      <Tiles x={900} y={400} seq="11 00 11 00 11 00" {...SAMPLE} start={flip} stagger={2} />
      <Brackets x={900} y={400} seq="11 00 11 00 11 00" {...SAMPLE} starts={[0, 1, 2, 3, 4, 5].map((k) => flip + 6 + k * 4)} />
      <Chip x={1368} y={530} center start={w(4, 'either')} color={VIO} soft size={50}>0 first or 1 first</Chip>
      <Chip x={1368} y={650} center start={times} color={VIO} size={56}>× 2</Chip>
      <Parts x={100} y={730} size={70} lastColor={OK} end={times} parts={[[T`1`, w(3, 'one')], [T`+\;36`, w(3, 'thirty-six')], [T`+\;25`, w(3, 'twenty-five')], [T`+\;1`, w(3, 'one', 0, 0, 1)], [T`= 63`, w(3, 'sixty-three')]]} />
      <Parts x={100} y={730} size={70} lastColor={OK} parts={[[T`63`, times], [T`\times\;2`, times + 6], [T`= 126`, w(4, 'one')]]} />
    </>
  );
};

const SolUnequal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end6 = lineEnd(scene, 6);
  const swap = w(4, 'swap');
  const another = w(4, 'another');
  const SM = { size: 64, gap: 8, bgap: 24 };
  const A = '11 00 1 00 11 00 1';
  const B = '00 11 0 11 00 11 0';
  return (
    <>
      <Win from={0} to={L6}>
        <MainTable />
        <Chip x={1230} y={180} start={0} color={OK} soft size={50}>equal counts → 126</Chip>
        <Tiles x={960} y={320} seq={A} {...SM} center start={4} stagger={3} end={swap} hl={{ 0: w(0, 'start'), 11: w(0, 'start') }} />
        <Brackets x={960} y={320} seq={A} {...SM} center starts={[0, 1, 2, 3, 4, 5, 6].map((k) => 40 + k * 8)} end={swap} />
        <Tiles x={960} y={320} seq={B} {...SM} center start={swap} stagger={2} />
        <Brackets x={960} y={320} seq={B} {...SM} center starts={[0, 1, 2, 3, 4, 5, 6].map((k) => swap + 6 + k * 4)} />
        <Win from={0} to={L2}>
          <Label x={960} y={430} start={w(0, 'more')} size={52}>the digit with more blocks goes on both ends</Label>
        </Win>
        <Parts x={100} y={450} parts={[[<span key="l">0s in 3, 1s in 4:</span>, w(1, 'three')], [T`1`, w(1, 'one')], [T`\times`, w(1, 'times')], [T`6`, w(1, 'six')], [T`= 6`, w(1, 'six', 0, 0, 1)]]} />
        <Parts x={100} y={530} parts={[[<span key="l">0s in 4, 1s in 5:</span>, w(2, 'four')], [T`6`, w(2, 'six')], [T`\times`, w(2, 'times')], [T`5`, w(2, 'five', 0, 0, 1)], [T`= 30`, w(2, 'thirty')]]} />
        <Parts x={100} y={610} parts={[[<span key="l">0s in 5, 1s in 6:</span>, w(3, 'five')], [T`5`, w(3, 'five', 0, 0, 1)], [T`\times`, w(3, 'times')], [T`1`, w(3, 'one')], [T`= 5`, w(3, 'five', 0, 0, 2)]]} />
        <Parts x={100} y={710} size={70} lastColor={OK} end={another - 4} parts={[[T`6`, w(3, 'add')], [T`+\;30`, w(3, 'them')], [T`+\;5`, w(3, 'up')], [T`= 41`, w(3, 'forty-one')]]} />
        <Parts x={100} y={710} size={70} lastColor={OK} parts={[[T`41`, another], [T`+\;41`, w(4, 'forty-one')], [T`= 82`, w(4, 'eighty-two')]]} />
      </Win>
      <Win from={L6} to={INF}>
        <Parts x={960} y={300} center size={110} gap={26} parts={[[T`126`, w(5, 'one')], [T`+\;82`, L6 + 8], [T`=`, w(5, 'so')], [<AnsBox key="b" at={L7 + 2} v="208" />, w(5, 'so')]]} />
        <ChoiceRow x={150} y={650} start={w(5, 'so')} greenAt={L7 + 2} />
        <Confetti x={1400} y={500} start={end6} seed={7} />
      </Win>
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2 ----------
const GX = [205, 585, 875, 1255, 1545]; // gap slots (170 wide); 0 and 4 are the end slots
const ZX = [395, 775, 1065, 1445]; // blocks of zeros
const ZN = [2, 1, 2, 1];
type Phase = { from: number; to: number; ones: number[] };
const Board: React.FC<{ y: number; zStarts: number[]; sStarts: number[]; phases: Phase[]; end: number }> = ({ y, zStarts, sStarts, phases, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {GX.map((x, k) => {
        if (f < sStarts[k]) return null;
        const end0 = k === 0 || k === 4;
        return <div key={`s${k}`} style={{ position: 'absolute', left: x, top: y, width: 170, height: 80, boxSizing: 'border-box', borderRadius: 14, background: end0 ? 'rgba(138,145,160,0.08)' : 'rgba(123,97,255,0.12)', border: end0 ? `5px dashed ${C.muted}` : `5px solid ${VIO}`, opacity: ease(f, sStarts[k], 8) }} />;
      })}
      {ZX.map((x, j) => Array.from({ length: ZN[j] }, (_, t) => <OneTile key={`z${j}-${t}`} x={x + t * 90} y={y} size={80} d="0" start={zStarts[j] + t * 3} />))}
      {phases.map((ph, pi) =>
        ph.ones.map((n, k) => Array.from({ length: n }, (_, t) => (
          <OneTile key={`o${pi}-${k}-${t}`} x={n === 1 ? GX[k] + 45 : GX[k] + t * 90} y={y} size={80} d="1" start={ph.from + k * 5 + t * 2} end={ph.to} />
        )))
      )}
    </div>
  );
};

/** Small board for one case: blocks of zeros (sizes) with a gap slot between and at both ends. */
const MiniBoard: React.FC<{ x: number; y: number; sizes: number[]; start: number }> = ({ x, y, sizes, start }) => {
  const S = 56;
  const pieces: { t: 'e' | 'i' | 'z'; n: number }[] = [{ t: 'e', n: 1 }];
  sizes.forEach((n, k) => {
    pieces.push({ t: 'z', n });
    pieces.push({ t: k === sizes.length - 1 ? 'e' : 'i', n: 1 });
  });
  let cx = x;
  const out: React.ReactNode[] = [];
  pieces.forEach((p, idx) => {
    const s = start + idx * 3;
    if (p.t === 'z') {
      for (let t = 0; t < p.n; t++) out.push(<OneTile key={`z${idx}-${t}`} x={cx + t * (S + 8)} y={y} size={S} d="0" start={s} />);
      cx += p.n * S + (p.n - 1) * 8 + 10;
    } else {
      out.push(<Tiles key={`g${idx}`} x={cx} y={y} seq={p.t} size={S} start={s} />);
      cx += S + 10;
    }
  });
  return <>{out}</>;
};

const Sol2: SceneComponent = ({ scene }) => {
  const a2 = at(scene, 2), a5 = at(scene, 5), a7 = at(scene, 7), a8 = at(scene, 8), a9 = at(scene, 9), a10 = at(scene, 10);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const BY = 275;
  const zStarts = [w(0, 'blocks') + 4, w(0, 'blocks') + 12, w(0, 'blocks') + 20, w(0, 'blocks') + 28];
  const sStarts = [w(0, 'both'), w(0, 'between'), w(0, 'between', 0, 8), w(0, 'between', 0, 16), w(0, 'ends')];
  const phases: Phase[] = [
    { from: w(2, 'inside'), to: w(3, 'end'), ones: [0, 2, 2, 2, 0] },
    { from: w(3, 'end'), to: w(3, 'times'), ones: [2, 1, 2, 1, 0] },
    { from: w(3, 'times'), to: w(3, 'fill'), ones: [0, 2, 1, 2, 1] },
    { from: w(3, 'fill'), to: a5, ones: [1, 2, 1, 1, 1] },
  ];
  const RX = 300;
  const tag = (k: number, x: number, text: string, from: number) => <Label key={k} x={x} y={385} start={from} end={a2} size={48} color={VIO} w={230}>{text}</Label>;
  return (
    <>
      <Win from={0} to={a5}>
        <Label x={960} y={175} start={w(2, 'four')} size={60}>0s in 4 blocks</Label>
        <Board y={BY} zStarts={zStarts} sStarts={sStarts} phases={phases} end={a5} />
        {[1, 2, 3].map((k) => tag(k, GX[k] + 85, 'exactly 1 block', w(1, 'exactly')))}
        {[0, 4].map((k) => tag(k + 10, GX[k] + 85, '1 block or empty', w(1, 'end')))}
        <Parts x={RX} y={440} size={62} parts={[[<span key="a">1s in 3 blocks:</span>, w(2, 'three')], [T`1`, w(2, 'way')]]} />
        <Parts x={RX} y={510} size={62} parts={[[<span key="a">1s in 4 blocks:</span>, w(3, 'four')], [T`6 \times 2`, w(3, 'six')], [T`= 12`, w(3, 'twelve')]]} />
        <Parts x={RX} y={580} size={62} parts={[[<span key="a">1s in 5 blocks:</span>, w(3, 'five')], [T`5`, w(3, 'five', 0, 0, 1)]]} />
        <Parts x={RX} y={650} size={70} lastColor={OK} parts={[[T`1`, w(4, 'one')], [T`+\;12`, w(4, 'twelve')], [T`+\;5`, w(4, 'five')], [T`= 18`, w(4, 'eighteen')]]} />
        <Parts x={RX} y={745} size={62} parts={[[<span key="a">6 ways to cut the 0s:</span>, w(4, 'six')], [T`6 \times 18`, w(4, 'eighteen', 0, 0, 1)], [T`= 108`, w(4, 'one', 0, 0, 1)]]} />
      </Win>
      {/* L5-L8: one page per case */}
      <Win from={a5} to={a7}>
        <Label x={100} y={170} start={a5 + 2} center={false} size={60}>0s in 5 blocks</Label>
        <MiniBoard x={100} y={260} sizes={[2, 1, 1, 1, 1]} start={a5 + 4} />
        <Parts x={100} y={380} parts={[[<span key="a">1s in 4 blocks:</span>, w(5, 'four')], [T`6`, w(5, 'six')]]} />
        <Parts x={100} y={455} parts={[[<span key="a">1s in 5 blocks:</span>, w(5, 'in', 0, 0, 2)], [T`5`, w(5, 'five', 0, 0, 2)], [T`\times\;2`, w(5, 'two')], [T`= 10`, w(5, 'ten')]]} />
        <Parts x={100} y={530} parts={[[<span key="a">1s in 6 blocks:</span>, w(5, 'in', 0, 0, 3)], [T`1`, w(5, 'one')]]} />
        <Parts x={100} y={620} size={70} lastColor={OK} parts={[[T`6`, w(6, 'six')], [T`+\;10`, w(6, 'ten')], [T`+\;1`, w(6, 'one')], [T`= 17`, w(6, 'seventeen')]]} />
        <Parts x={100} y={710} size={62} parts={[[<span key="a">5 ways to cut the 0s:</span>, w(6, 'five')], [T`5 \times 17`, w(6, 'seventeen', 0, 0, 1)], [T`= 85`, w(6, 'eighty-five')]]} />
      </Win>
      <Win from={a7} to={a8}>
        <Label x={100} y={170} start={a7 + 2} center={false} size={60}>0s in 3 blocks</Label>
        <MiniBoard x={100} y={260} sizes={[2, 2, 2]} start={a7 + 4} />
        <Parts x={100} y={380} parts={[[<span key="a">1s in 3 blocks:</span>, w(7, 'three', 0, 0, 1)], [T`2`, w(7, 'two')], [<span key="b" style={{ color: C.muted }}>either end</span>, w(7, 'either')]]} />
        <Parts x={100} y={455} parts={[[<span key="a">1s in 4 blocks:</span>, w(7, 'four')], [T`6`, w(7, 'six')]]} />
        <Parts x={100} y={545} size={70} lastColor={OK} parts={[[T`2`, w(7, "that's")], [T`+\;6`, w(7, "that's", 0, 10)], [T`= 8`, w(7, 'eight')]]} />
      </Win>
      <Win from={a8} to={a9}>
        <Label x={100} y={170} start={a8 + 2} center={false} size={60}>0s in 6 blocks</Label>
        <MiniBoard x={100} y={260} sizes={[1, 1, 1, 1, 1, 1]} start={a8 + 4} />
        <Parts x={100} y={380} parts={[[<span key="a">1s in 5 blocks:</span>, w(8, 'five')], [T`5`, w(8, 'five', 0, 0, 1)]]} />
        <Parts x={100} y={455} parts={[[<span key="a">1s in 6 blocks:</span>, w(8, 'in', 0, 0, 1)], [T`2`, w(8, 'two')], [<span key="b" style={{ color: C.muted }}>either end</span>, w(8, 'either')]]} />
        <Parts x={100} y={545} size={70} lastColor={OK} parts={[[T`5`, w(8, "that's")], [T`+\;2`, w(8, "that's", 0, 10)], [T`= 7`, w(8, 'seven')]]} />
      </Win>
      {/* totals so far */}
      <Win from={a5} to={a9}>
        <Label x={1380} y={250} start={a5 + 4} center={false} size={50} color={C.muted}>0s in…</Label>
        <Chip x={1380} y={330} start={a5 + 6} color={VIO} soft size={50}>4 blocks → 108</Chip>
        <Chip x={1380} y={440} start={w(6, 'eighty-five')} color={VIO} soft size={50}>5 blocks → 85</Chip>
        <Chip x={1380} y={550} start={w(7, 'eight')} color={VIO} soft size={50}>3 blocks → 8</Chip>
        <Chip x={1380} y={660} start={w(8, 'seven')} color={VIO} soft size={50}>6 blocks → 7</Chip>
      </Win>
      {/* L9: add the four totals */}
      <Win from={a9} to={a10}>
        <Parts x={960} y={290} center size={100} gap={22} parts={[[T`108`, w(9, 'one')], [T`+\;85`, w(9, 'eighty-five')], [T`+\;8`, w(9, 'eight', 0, 0, 1)], [T`+\;7`, w(9, 'seven')], [T`=`, w(9, 'two')], [<AnsBox key="b" at={w(9, 'two') + 4} v="208" />, w(9, 'two')]]} />
        <ChoiceRow x={150} y={600} start={w(9, 'two')} greenAt={w(9, 'two') + 4} />
      </Win>
      {/* L10: when to use it */}
      <Win from={a10} to={INF}>
        <Label x={960} y={260} start={w(10, 'when')} size={64} weight={900}>When to use it</Label>
        <Chip x={960} y={390} center start={w(10, 'fix')} color={VIO} size={56}>Fix one digit, slot the other into the gaps</Chip>
        <Tiles x={960} y={560} seq="00 11 0 11 00 11 0" size={72} gap={8} bgap={24} center start={w(10, 'slot')} stagger={3} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TW = 880;
const TH = 300;
const TXY: [number, number][] = [[60, 160], [980, 160], [60, 500], [980, 500]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const dimA = (i: number) => (i + 1 < 4 ? 1 - 0.62 * ease(f, L[i + 1], 10) : 1);
  const head = (i: number, letter: string, val: string) => {
    const [x, y] = TXY[i];
    return (
      <div style={{ position: 'absolute', left: x + 36, top: y + 22, display: 'flex', alignItems: 'center', gap: 16, fontSize: 60, fontWeight: 900, opacity: ease(f, L[i], 8) * dimA(i) }}>
        <span style={{ background: '#fff', border: `5px solid ${RED}`, borderRadius: 16, padding: '2px 22px', color: RED }}>{letter}</span>
        <span>{val}</span>
      </div>
    );
  };
  return (
    <>
      {TXY.map(([x, y], i) => <Card key={i} x={x} y={y} w={TW} h={TH} start={L[i]} color={RED} alpha={dimA(i)} />)}
      {head(0, 'E', '924')}
      {head(1, 'B', '126')}
      {head(2, 'C', '145')}
      {head(3, 'A', '104')}
      {/* E: 924 */}
      <div style={{ opacity: dimA(0) }}>
        <Parts x={TXY[0][0] + 36} y={TXY[0][1] + 115} ns={50} parts={[[<span key="a">choose</span>, w(0, 'pick')], [<span key="b">6</span>, w(0, 'six')], [<span key="c">of</span>, w(0, 'of')], [<span key="d">12</span>, w(0, 'twelve')], [<span key="e">spots</span>, w(0, 'spots')]]} />
        <Chip x={TXY[0][0] + 36} y={TXY[0][1] + 194} start={w(0, 'ignores')} color={RED} size={50}>ignores the rule</Chip>
        <Strike x={TXY[0][0] + 36} y={TXY[0][1] + 64} w={220} start={w(0, 'rule')} />
      </div>
      {/* B: 126 */}
      <div style={{ opacity: dimA(1) }}>
        <Label x={TXY[1][0] + 36} y={TXY[1][1] + 115} start={w(1, 'only')} center={false} size={50}>equal block counts only</Label>
        <Chip x={TXY[1][0] + 36} y={TXY[1][1] + 194} start={w(1, 'eighty-two')} color={OK} size={50}>+ 82 more</Chip>
        <Strike x={TXY[1][0] + 36} y={TXY[1][1] + 64} w={220} start={w(1, 'misses')} />
      </div>
      {/* C: 145 */}
      <div style={{ opacity: dimA(2) }}>
        <Label x={TXY[2][0] + 36} y={TXY[2][1] + 122} start={w(2, 'forgot')} center={false} size={50}>forgot to double the 63</Label>
        <Parts x={TXY[2][0] + 36} y={TXY[2][1] + 196} size={60} parts={[[T`63`, w(2, 'sixty-three')], [T`+\;82`, w(2, 'eighty-two')], [T`= 145`, w(2, 'eighty-two', 0, 8)]]} />
        <Strike x={TXY[2][0] + 36} y={TXY[2][1] + 64} w={220} start={w(2, 'forgot')} />
      </div>
      {/* A: 104 */}
      <div style={{ opacity: dimA(3) }}>
        <Label x={TXY[3][0] + 36} y={TXY[3][1] + 122} start={w(3, 'only')} center={false} size={50}>only strings that start with 0</Label>
        <Parts x={TXY[3][0] + 36} y={TXY[3][1] + 196} size={60} parts={[[T`104`, w(4, 'as')], [T`+\;104`, w(4, 'one')], [T`= 208`, w(4, 'half')]]} />
        <Strike x={TXY[3][0] + 36} y={TXY[3][1] + 64} w={220} start={w(3, 'counted')} />
      </div>
    </>
  );
};

// ---------- variant ----------
const VS = 56;
const VariantFigure: React.FC<{ z?: number[]; o?: number[]; slots?: number; lab?: number; chips?: [number, number] }> = ({ z, o, slots = 0, lab = 0, chips = [0, 0] }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tiles x={90} y={330} seq="00000" size={VS} gap={8} starts={z ?? [0, 0, 0, 0, 0]} />
    <Label x={430} y={330} start={lab} center={false} size={56} color={Z0B}>5 zeros</Label>
    <Tiles x={90} y={440} seq="11111" size={VS} gap={8} starts={o ?? [0, 0, 0, 0, 0]} />
    <Label x={430} y={440} start={lab} center={false} size={56} color={Z1B}>5 ones</Label>
    <Tiles x={700} y={385} seq="__________" size={VS} gap={8} start={slots} stagger={3} />
    <Chip x={1016} y={540} center start={chips[0]} color={RED} soft size={54}>no 3 equal digits in a row</Chip>
    <Chip x={1016} y={660} center start={chips[1]} color={GRN} size={58}>How many strings?</Chip>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f1 = wf(scene, 0, 'five'), f2 = wf(scene, 0, 'five', 0, 0, 1);
  return <VariantFigure z={[f1, f1 + 4, f1 + 8, f1 + 12, f1 + 16]} o={[f2, f2 + 4, f2 + 8, f2 + 12, f2 + 16]} slots={wf(scene, 0, 'ten')} lab={f1} chips={[wf(scene, 1, 'no'), wf(scene, 1, 'how')]} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantFigure />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 6);
  const RC = { size: 56, gap: 6, bgap: 18 };
  return (
    <>
      <WaysTable blocks={[3, 4, 5]} ways={[3, 4, 1]} starts={[w(0, 'ways'), w(1, 'ways'), w(1, 'way')]} />
      <Win from={0} to={L1}>
        <Tiles x={100} y={340} seq="0 00 00" {...RC} start={w(0, 'one')} />
        <Tiles x={100} y={420} seq="00 0 00" {...RC} start={w(0, 'any')} />
        <Tiles x={100} y={500} seq="00 00 0" {...RC} start={w(0, 'any', 0, 14)} />
        <Chip x={520} y={410} start={w(0, 'ways')} color={GRN} size={52}>3 blocks: 3 ways</Chip>
      </Win>
      <Win from={L1} to={L2}>
        {['00 0 0 0', '0 00 0 0', '0 0 00 0', '0 0 0 00'].map((s, k) => <Tiles key={s} x={100} y={340 + k * 78} seq={s} {...RC} start={w(1, 'any') + k * 10} />)}
        <Chip x={520} y={410} start={w(1, 'ways')} color={GRN} size={52}>4 blocks: 4 ways</Chip>
        <Tiles x={100} y={680} seq="0 0 0 0 0" {...RC} start={w(1, 'five')} />
        <Chip x={520} y={675} start={w(1, 'way')} color={GRN} size={52}>5 blocks: 1 way</Chip>
      </Win>
      <Win from={L2} to={L5}>
        <Label x={80} y={300} start={w(2, 'equal')} center={false} size={50} color={C.muted}>equal counts</Label>
        <Parts x={80} y={380} parts={[[T`3 \,\&\, 3{:}`, w(2, 'equal')], [T`3`, w(2, 'three')], [T`\times`, w(2, 'times')], [T`3`, w(2, 'three', 0, 0, 1)], [T`= 9`, w(2, 'nine')]]} />
        <Parts x={80} y={460} parts={[[T`4 \,\&\, 4{:}`, w(2, 'four')], [T`4`, w(2, 'four')], [T`\times`, w(2, 'times', 0, 0, 1)], [T`4`, w(2, 'four', 0, 0, 1)], [T`= 16`, w(2, 'sixteen')]]} />
        <Parts x={80} y={540} parts={[[T`5 \,\&\, 5{:}`, w(2, 'one')], [T`1`, w(2, 'one')]]} />
        <Parts x={80} y={620} size={70} lastColor={OK} parts={[[T`9`, w(3, "that's")], [T`+\;16`, w(3, "that's", 0, 8)], [T`+\;1`, w(3, "that's", 0, 16)], [T`= 26`, w(3, 'twenty-six')]]} />
        <Parts x={80} y={710} size={70} lastColor={OK} parts={[[T`26`, w(3, 'double')], [T`\times\;2`, w(3, 'double', 0, 6)], [T`= 52`, w(3, 'fifty-two')]]} />
      </Win>
      <Win from={L4} to={L5}>
        <Label x={1000} y={300} start={w(4, 'off')} center={false} size={50} color={C.muted}>counts differ by 1</Label>
        <Parts x={1000} y={380} parts={[[T`3 \,\&\, 4{:}`, w(4, 'three')], [T`3`, w(4, 'three')], [T`\times`, w(4, 'times')], [T`4`, w(4, 'four')], [T`= 12`, w(4, 'twelve')]]} />
        <Parts x={1000} y={460} parts={[[T`4 \,\&\, 5{:}`, w(4, 'and')], [T`4`, w(4, 'four', 0, 0, 1)], [T`\times`, w(4, 'times', 0, 0, 1)], [T`1`, w(4, 'one', 0, 0, 1)], [T`= 4`, w(4, 'four', 0, 0, 2)]]} />
        <Parts x={1000} y={560} size={70} lastColor={OK} parts={[[T`(12 + 4)`, w(4, 'sixteen')], [T`\times\;2`, w(4, 'doubled')], [T`= 32`, w(4, 'thirty-two')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <Parts x={960} y={400} center size={110} gap={26} parts={[[T`52`, w(5, 'fifty-two')], [T`+\;32`, L5 + 8], [T`=`, w(5, "that's")], [<AnsBox key="b" at={L6 + 2} v="84" />, w(5, "that's")]]} />
        <Chip x={960} y={600} center start={w(6, 'strings')} color={OK} size={64}>84 strings</Chip>
        <Confetti x={960} y={560} start={end} seed={11} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ROW = '00 1 0 11 00 1 0 11';
  return (
    <>
      <Label x={960} y={190} start={w(0, 'cut')} end={L2} size={64} weight={900} w={1500}>Cut each digit into allowed blocks</Label>
      <Label x={960} y={290} start={w(0, 'then')} end={L2} size={64} weight={900} color={VIO} w={1500}>then let the blocks take turns</Label>
      <Tiles x={960} y={440} seq={ROW} size={80} center start={w(0, 'cut')} stagger={3} end={L2} />
      <Brackets x={960} y={440} seq={ROW} size={80} center starts={[0, 1, 2, 3, 4, 5, 6, 7].map((k) => w(0, 'blocks') + k * 6)} end={L2} />
      <Chip x={960} y={300} center start={w(1, 'equal')} end={L3 + 400} color={GRN} soft size={58}>Equal block counts → either digit starts</Chip>
      <Chip x={960} y={440} center start={w(1, 'off')} end={L3 + 400} color={VIO} soft size={54}>Off by 1 → digit with more blocks on both ends</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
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

// YouTube thumbnail (`<slug>-thumb`): a row of six slots (0 0 1 then three "?") plus a crossed-out 0 0 0. No answer, no choices.
export const Thumb: React.FC = () => {
  const row: string[] = ['0', '0', '1', '?', '?', '?'];
  const box = (c: string, i: number, s: number) => (
    c === '?' ? (
      <div key={i} style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.15, background: 'rgba(138,145,160,0.12)', border: '5px dashed #aeb5c6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.muted }}>?</div>
    ) : (
      <div key={i} style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.15, ...digitStyle(c, s) }}>{c}</div>
    )
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just', 'Zeros and', <span key="u" style={{ color: RED }}>Ones</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 70 }}>
        <div style={{ display: 'flex', gap: 8 }}>{row.map((c, i) => box(c, i, 92))}</div>
        <div style={{ position: 'relative', display: 'flex', gap: 10 }}>
          {['0', '0', '0'].map((c, i) => box(c, i, 130))}
          <svg width={230} height={230} viewBox="0 0 100 100" style={{ position: 'absolute', left: 80, top: -50 }}>
            <path d="M14 14 L86 86 M86 14 L14 86" stroke={RED} strokeWidth={13} strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
