import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-fruit-two-rules';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = C.muted;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the aligned WAV, words.json). */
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
/** Frames of a run of spoken words in order, optionally starting behind a phrase. */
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
  return toks(words).map((w) => {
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Cross: React.FC<{ x: number; y: number; s?: number; start: number; end?: number }> = ({ x, y, s = 90, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={s} height={s} viewBox="0 0 90 90">
      <path d="M12 12 L78 78 M78 12 L12 78" stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};

// ---------- fruit ----------
type Kind = 'a' | 'b';
/** One apple or banana centred on (x, y); `r` = half its size. */
const Fruit: React.FC<{ k: Kind; x: number; y: number; r: number; at?: number; o?: number; rot?: number; grey?: boolean }> = ({ k, x, y, r, at: start = -100, o = 1, rot = 0, grey = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - r * 1.35, top: y - r * 1.35, opacity: o, transform: `scale(${Math.min(1.08, pop(f, start))}) rotate(${rot}deg)`, overflow: 'visible' }} width={r * 2.7} height={r * 2.7} viewBox="-46 -46 92 92">
      {grey ? <circle r={34} fill="#aeb5c4" /> : k === 'a' ? (
        <>
          <circle r={34} fill="#e2574c" />
          <circle cx={-12} cy={-12} r={8} fill="#fff" opacity={0.28} />
          <path d="M0 -32 Q3 -42 9 -46" stroke="#7a4a21" strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={17} cy={-39} rx={12} ry={6} fill="#0cc281" transform="rotate(-25 17 -39)" />
        </>
      ) : (
        <>
          <path d="M-34 -26 C-34 14 -4 38 36 22 C42 19 41 11 34 12 C10 14 -14 -2 -22 -30 C-25 -37 -34 -35 -34 -26 Z" fill="#ffd43b" stroke="#d9a20b" strokeWidth={4} strokeLinejoin="round" />
          <path d="M-29 -32 L-32 -42" stroke="#7a4a21" strokeWidth={8} strokeLinecap="round" />
          <circle cx={38} cy={16} r={4} fill="#7a4a21" />
        </>
      )}
    </svg>
  );
};

/** na apples, then nb bananas, in one row centred on cx. */
const FruitRow: React.FC<{ cx: number; y: number; na: number; nb: number; r?: number; pitch?: number; aAt?: number; bAt?: number; swap?: number; aO?: number; bO?: number }> = ({ cx, y, na, nb, r = 42, pitch = 116, aAt = -100, bAt = -100, swap = INF, aO = 1, bO = 1 }) => {
  const f = useCurrentFrame();
  const gap = 50;
  const x0 = cx - ((na + nb - 1) * pitch + gap) / 2;
  const p = ease(f, swap, 28);
  return (
    <>
      {Array.from({ length: na }, (_, i) => {
        const d = i === 1 ? 3 * p : i === 4 ? -3 * p : 0; // apples 2 and 5 trade places, one above and one below the row
        return <Fruit key={i} k="a" x={x0 + (i + d) * pitch} y={y + (d ? Math.sin(Math.PI * p) * (i === 1 ? -80 : 80) : 0)} r={r} at={aAt < 0 ? aAt : aAt + i * 2} o={aO} />;
      })}
      {Array.from({ length: nb }, (_, i) => <Fruit key={`b${i}`} k="b" x={x0 + gap + (na + i) * pitch} y={y} r={r} at={bAt < 0 ? bAt : bAt + i * 3} o={bO} />)}
    </>
  );
};

type State = { at: number; v: (number | '?')[] };
/** Three plates (kids 1, 2, 3) holding v[i] pieces of fruit; each state replaces the one before. */
const Plates: React.FC<{ x: number; y: number; w: number; h: number; gap?: number; k: Kind; states?: State[]; r?: number; zeros?: number; start?: number; label?: boolean }> = ({ x, y, w, h, gap = 20, k, states = [], r = 30, zeros = INF, start = -100, label = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const past = states.filter((s) => f >= s.at);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>
      {[0, 1, 2].map((i) => {
        let v = 0 as number | '?', since = -100;
        past.forEach((s) => { if (s.v[i] !== v) { v = s.v[i]; since = s.at; } });
        const n = v === '?' ? 0 : (v as number);
        const cols = n === 4 ? 2 : 3;
        const rows = Math.ceil(n / cols);
        const cx = x + i * (w + gap) + w / 2, cy = y + h / 2;
        const st = r * 2.3;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: '6px solid #c9d1e2', boxShadow: '0 8px 20px rgba(30,40,80,0.12), inset 0 0 0 12px #f1f3f9' }} />
            {Array.from({ length: n }, (_, j) => {
              const row = Math.floor(j / cols), inRow = Math.min(cols, n - row * cols);
              return <Fruit key={`${since}-${j}`} k={k} x={cx + ((j % cols) - (inRow - 1) / 2) * st} y={cy + (row - (rows - 1) / 2) * st + 3} r={r} at={since - 6 + j} />; // head start: no empty plates at a step
            })}
            {(v === '?' || (n === 0 && f >= zeros)) && <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: C.muted }}>{v}</div>}
            {label && <div style={{ position: 'absolute', left: cx - w / 2, top: y + h + 8, width: w, textAlign: 'center', fontSize: 48, fontWeight: 800, color: VIO, lineHeight: 1.2 }}>kid {i + 1}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** One share, biggest first, as three number boxes. */
const Share: React.FC<{ x: number; y: number; v: number[]; ats: number[]; end?: number; red?: boolean }> = ({ x, y, v, ats, end = INF, red = false }) => {
  const f = useCurrentFrame();
  if (f < ats[0] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: 1 - ease(f, end - 7, 7) }}>
      {v.map((n, i) => (
        <div key={i} style={{ width: 84, height: 84, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${red ? RED : '#c9d1e2'}`, textAlign: 'center', lineHeight: '76px', fontSize: 58, fontWeight: 900, color: red ? RED : C.ink, opacity: ease(f, ats[i], 6), transform: `scale(${Math.min(1.08, pop(f, ats[i]))})` }}>{n}</div>
      ))}
    </div>
  );
};

// ---------- dividers ----------
const Bar: React.FC<{ x: number; y: number; h: number; at: number; end?: number }> = ({ x, y, h, at: s, end = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const p = ease(f, s, 10);
  return <div style={{ position: 'absolute', left: x - 7, top: y - h / 2 - (1 - p) * 50, width: 14, height: h, borderRadius: 7, background: VIO, opacity: p * (1 - ease(f, end - 5, 5)) }} />;
};
const KidTag: React.FC<{ x: number; y: number; i: number; start: number; end: number }> = ({ x, y, i, start, end }) => <Label x={x} y={y} size={48} color={VIO} start={start} end={end}>kid {i + 1}</Label>;

/** n apples in a row with two dividers in the gaps (gap g = after apple g); `gapsAt` numbers the gaps. */
const GapRow: React.FC<{ x: number; y: number; n: number; pitch?: number; start?: number; states: { at: number; g: [number, number] }[]; kidsAt?: number; gapsAt: number }> = ({ x, y, n, pitch = 150, start = 0, states, kidsAt = INF, gapsAt }) => (
  <>
    {Array.from({ length: n }, (_, i) => <Fruit key={i} k="a" x={x + i * pitch} y={y} r={44} at={start + i * 3} />)}
    {states.map(({ at: s, g }, j) => {
      const end = states[j + 1]?.at ?? INF;
      const mids = [(g[0] - 1) / 2, (g[0] + g[1] - 1) / 2, (g[1] + n - 1) / 2];
      return (
        <div key={j}>
          {g.map((q) => <Bar key={q} x={x + (q - 0.5) * pitch} y={y} h={140} at={s} end={end} />)}
          {mids.map((m, i) => <KidTag key={i} i={i} x={x + m * pitch} y={y + 78} start={Math.max(s, kidsAt)} end={Math.min(end, gapsAt)} />)}
        </div>
      );
    })}
    {Array.from({ length: n - 1 }, (_, i) => <Num key={i} x={x + (i + 0.5) * pitch} y={y + 112} start={gapsAt + i * 4}>{i + 1}</Num>)}
  </>
);
const Num: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: VIO, color: '#fff', textAlign: 'center', lineHeight: '68px', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, start))})` }}>{children}</div>;
};

/** Spots filled with fruit and dividers; `arr` e.g. 'b||b'. Fruit lands from `fAt`, dividers from `dAt`. */
const Slots: React.FC<{ x: number; y: number; k: Kind; n: number; pitch: number; start: number; states: { fAt: number; dAt: number; arr: string }[]; numsAt?: number; kids?: [number, number] }> = ({ x, y, k, n, pitch, start, states, numsAt = INF, kids }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pitch * 0.88;
  return (
    <>
      {Array.from({ length: n }, (_, i) => <div key={i} style={{ position: 'absolute', left: x + i * pitch - s / 2, top: y - s / 2, width: s, height: s, boxSizing: 'border-box', borderRadius: 20, border: '4px dashed #b9c1d3', background: '#fff', opacity: ease(f, start, 8) }} />)}
      {states.map(({ fAt, dAt, arr }, j) => {
        const end = states[j + 1]?.fAt ?? INF;
        if (f >= end) return null;
        const bars = arr.split('').flatMap((c, i) => (c === '|' ? [i] : []));
        return (
          <div key={j}>
            {arr.split('').map((c, i) => c === '|' ? <Bar key={i} x={x + i * pitch} y={y} h={s * 0.78} at={dAt} /> : <Fruit key={i} k={k} x={x + i * pitch} y={y} r={s * 0.33} at={fAt} />)}
            {kids && j === 0 && [(bars[0] - 1) / 2, (bars[0] + bars[1]) / 2, (bars[1] + n) / 2].map((m, i) => <KidTag key={i} i={i} x={x + m * pitch} y={y + s / 2 + 8} start={kids[0]} end={kids[1]} />)}
          </div>
        );
      })}
      {Array.from({ length: n }, (_, i) => <Num key={i} x={x + i * pitch} y={y - s / 2 - 42} start={numsAt + i * 4}>{i + 1}</Num>)}
    </>
  );
};

// ---------- question card and the choice row ----------
/** Highlight only: lib Mark also changes the font weight, which re-wraps the card. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => <Hl on={on}>{children}</Hl>;
const QCard: React.FC<{ a?: number; b?: number; y?: number; w: number; sz: number; ma?: number; mb?: number; m1?: number; m2?: number; m3?: number }> = ({ a = 6, b = 2, y = 135, w, sz, ma = INF, mb = INF, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Three kids share {mk(ma, `${a} identical apples`)} and {mk(mb, `${b} identical bananas`)}. Each kid gets {mk(m1, 'at least one apple')}, and a kid {mk(m2, 'may get no bananas')}. In {mk(m3, 'how many ways')} can the fruit be shared?
    </div>
  );
};
const CHOICES = ['30', '45', '60', '84', '168'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number; pad?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 22, pad = 28 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: `6px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro art (also fades out at the start of "question") ----------
const PILE: [number, number][] = [[-96, 0], [0, 0], [96, 0], [-48, -80], [48, -80], [0, -160]];
const Bowl: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <>
    {PILE.map(([dx, dy], i) => <Fruit key={i} k="a" x={x + dx} y={y + dy} r={48} />)}
    <svg style={{ position: 'absolute', left: x - 200, top: y + 16 }} width={400} height={130} viewBox="0 0 400 130">
      <path d="M8 6 H392 C380 88 300 124 200 124 C100 124 20 88 8 6 Z" fill="#7fb4e8" />
      <path d="M8 6 H392" stroke="#5b95cf" strokeWidth={12} strokeLinecap="round" />
    </svg>
  </>
);
const Art: React.FC<{ apple: number; ban: number; fade?: boolean }> = ({ apple, ban, fade = false }) => {
  const f = useCurrentFrame();
  const o = fade ? 1 - ease(f, 0, 8) : 1;
  if (o <= 0) return null;
  const rot = f >= ban && !fade ? 14 * Math.sin((f - ban) / 3.5) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Bowl x={700} y={330} />
      <Fruit k="b" x={1110} y={370} r={78} rot={rot} />
      <Fruit k="b" x={1290} y={370} r={78} rot={-rot} />
      <Chip x={310} y={250} center start={apple} color={GRN} size={56}>at least 1</Chip>
      <Chip x={1500} y={250} center start={ban} color={VIO} size={56}>maybe 0</Chip>
      <Plates x={480} y={540} w={300} h={210} gap={30} k="a" />
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => <Art apple={wf(scene, 0, 'must')} ban={wf(scene, 0, 'bananas')} />;

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Art apple={-100} ban={-100} fade />
    <QCard y={140} w={1800} sz={56} ma={wf(scene, 1, 'six')} mb={wf(scene, 1, 'two')} m1={wf(scene, 2, 'at least')} m2={wf(scene, 2, 'may get')} m3={wf(scene, 3, 'how many')} />
    <ChoiceRow x={403} y={450} size={64} pulses={sq(scene, 4, 'thirty forty-five sixty eighty-four one')} start={4} />
    <FruitRow cx={960} y={700} na={6} nb={2} r={54} pitch={140} aAt={4} bAt={4} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const four = wf(scene, 1, 'four'), four2 = wf(scene, 1, 'four', 0, 0, 1);
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={484} y={385} size={48} />
      <Win from={0} to={L2}>
        <FruitRow cx={960} y={600} na={6} nb={2} swap={wf(scene, 0, 'look')} />
        <Chip x={960} y={715} center start={wf(scene, 0, 'only')} color={VIO} soft size={56}>only HOW MANY matters</Chip>
      </Win>
      <Plates x={110} y={510} w={240} h={200} gap={14} k="a" r={30} start={L2} states={[{ at: L2, v: ['?', '?', '?'] }, { at: four, v: [4, '?', '?'] }]} />
      <Label x={960} y={540} start={wf(scene, 1, 'not')} size={110} weight={900} color={RED}>≠</Label>
      <Plates x={1062} y={510} w={240} h={200} gap={14} k="a" r={30} start={L2} states={[{ at: L2, v: ['?', '?', '?'] }, { at: four2, v: ['?', 4, '?'] }]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={490} size={48} pad={20} gap={16} />
    <FruitRow cx={660} y={710} na={6} nb={2} r={46} pitch={128} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: lists ----------
const ROW = (k: number) => 285 + k * 105;
const PX = 930, PY = 270, PW = 290, PH = 230;
const Ways: React.FC<{ k: number; start: number; children: React.ReactNode }> = ({ k, start, children }) => <Chip x={420} y={ROW(k) + 2} start={start} color={OK} size={52}>{children}</Chip>;

const SolApples: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number) => at(scene, i);
  const m = [w(6, 'three times'), w(6, 'times'), w(6, 'two times'), w(6, 'times', 0, 0, 1), w(6, 'one is'), w(6, 'six')];
  const states: State[] = [
    { at: w(1, 'four'), v: [4, 0, 0] }, { at: w(1, 'one each'), v: [4, 1, 0] }, { at: w(1, 'one each', 1), v: [4, 1, 1] },
    { at: w(2, 'five'), v: [5, 0, 0] }, { at: w(2, 'one apple'), v: [5, 1, 0] },
    { at: w(3, 'share three', 1), v: [3, 0, 0] }, { at: w(3, 'three two one', 1), v: [3, 2, 0] }, { at: w(3, 'three two one', 2), v: [3, 2, 1] },
    { at: w(4, 'share two', 1), v: [2, 0, 0] }, { at: w(4, 'two two two', 1, 0, 1), v: [2, 2, 0] }, { at: w(4, 'two two two', 2, 0, 1), v: [2, 2, 2] },
    { at: w(4, 'share one', 1), v: [1, 1, 1] },
    { at: w(5, 'four one one'), v: [4, 1, 1] }, { at: w(5, 'three kids'), v: [1, 4, 1] }, { at: w(5, 'get the four'), v: [1, 1, 4] },
    { at: w(6, 'three two one'), v: [3, 2, 1] }, { at: w(6, 'two two two'), v: [2, 2, 2] },
  ];
  const small = w(4, 'too small');
  const sum = sq(scene, 7, 'three six one ten');
  return (
    <>
      <FruitRow cx={480} y={195} na={6} nb={2} r={38} pitch={96} bO={1 - 0.78 * ease(f, w(0, 'forget'), 12)} />
      <Share x={90} y={ROW(0)} v={[4, 1, 1]} ats={[0, 1, 2].map((s) => w(1, 'four one one', s))} />
      <Share x={90} y={ROW(1)} v={[3, 2, 1]} ats={[0, 1, 2].map((s) => w(3, 'three two one', s))} />
      <Share x={90} y={ROW(2)} v={[2, 2, 2]} ats={[0, 1, 2].map((s) => w(4, 'two two two', s, 0, 1))} />
      <Share x={90} y={ROW(3)} v={[1, 1, 1]} ats={[0, 0, 0].map(() => w(4, 'share one', 1))} end={w(5, 'four one one')} red />
      <Cross x={390} y={ROW(3) - 2} start={small} end={w(5, 'four one one')} />
      <Plates x={PX} y={PY} w={PW} h={PH} k="a" r={34} states={states} />
      <Cross x={PX + 2 * (PW + 20) + PW / 2 - 60} y={PY + PH / 2 - 60} s={120} start={w(2, "can't")} end={L(3)} />
      <Label x={PX + 455} y={620} start={w(2, 'one apple')} end={L(3)} color={RED} size={56}>1 apple, 2 kids</Label>
      <EqSplit x={PX + 455} y={615} center size={68} end={L(4)} parts={[[T`6 - 3`, w(3, 'split')], [T`{}= 3\text{ left}`, w(3, 'three apples')]]} />
      <Label x={PX + 455} y={620} start={w(4, "that's")} end={w(5, 'four one one')} color={RED} size={56}>only 3 apples</Label>
      <Ways k={0} start={w(5, 'three ways')}>3 ways</Ways>
      <EqSplit x={PX + 455} y={590} center size={68} end={L(7)} parts={[[T`3`, m[0]], [T`\times`, m[1]], [T`2`, m[2]], [T`\times`, m[3]], [T`1`, m[4]], [T`{}= 6`, m[5]]]} />
      {['3 2 1', '3 1 2', '2 3 1', '2 1 3', '1 3 2', '1 2 3'].map((s, i) => (
        <Label key={s} x={PX + 155 + (i % 3) * 300} y={690 + Math.floor(i / 3) * 68} size={54} weight={900} start={m[0] + i * Math.max(3, Math.round((m[5] - m[0]) / 6))} end={L(7)}>{s}</Label>
      ))}
      <Ways k={1} start={w(6, 'six ways')}>6 ways</Ways>
      <Ways k={2} start={w(6, 'one way')}>1 way</Ways>
      <EqSplit x={90} y={650} size={92} parts={[[T`3`, sum[0]], [T`{}+ 6`, sum[1]], [T`{}+ 1`, sum[2]], [gc('{}= 10'), sum[3]]]} />
      <Label x={860} y={672} center={false} size={64} color={GRN} weight={900} start={w(7, 'ten ways', 1)}>apple ways</Label>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

const SolBananas: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const sum = sq(scene, 2, 'three three six');
  const states: State[] = [
    { at: w(0, 'both'), v: [2, 0, 0] }, { at: w(0, 'both') + 21, v: [0, 2, 0] }, { at: w(0, 'ways'), v: [0, 0, 2] },
    { at: w(1, 'one each'), v: [1, 0, 0] }, { at: w(1, 'one each', 1), v: [1, 1, 0] },
    { at: w(1, 'pick'), v: [1, 0, 1] }, { at: w(1, 'with none'), v: [0, 1, 1] },
  ];
  return (
    <>
      <FruitRow cx={480} y={195} na={6} nb={2} r={38} pitch={96} aO={0.22} />
      <Share x={90} y={ROW(0)} v={[2, 0, 0]} ats={[0, 1, 2].map((s) => w(0, 'both') + s * 4)} />
      <Ways k={0} start={w(0, 'three ways')}>3 ways</Ways>
      <Share x={90} y={ROW(1)} v={[1, 1, 0]} ats={[w(1, 'one each'), w(1, 'one each', 1), w(1, 'none')]} />
      <Ways k={1} start={w(1, 'three ways')}>3 ways</Ways>
      <Plates x={PX} y={PY} w={PW} h={PH} k="b" r={44} states={states} zeros={w(0, 'both')} />
      <EqSplit x={90} y={650} size={92} parts={[[T`3`, sum[0]], [T`{}+ 3`, sum[1]], [gc('{}= 6'), sum[2]]]} />
      <Label x={600} y={672} center={false} size={64} color={GRN} weight={900} start={w(2, 'six ways', 1)}>banana ways</Label>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 1: multiply ----------
const RuleCard: React.FC<{ x: number; y: number; w: number; k: Kind; start: number; children: React.ReactNode }> = ({ x, y, w, k, start, children }) => (
  <>
    <Card x={x} y={y} w={w} h={130} start={start} color={k === 'a' ? '#e2574c' : '#e0ac12'} />
    <Fruit k={k} x={x + 80} y={y + 68} r={40} at={start} />
    <Label x={x + 150} y={y + 30} center={false} size={56} start={start}>{children}</Label>
  </>
);
const Multiply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ten = wf(scene, 1, 'ten apple'), six = wf(scene, 1, 'all six');
  const t = sq(scene, 1, 'ten times six', 'banana ways');
  const sixty = wf(scene, 2, 'sixty');
  return (
    <>
      <RuleCard x={200} y={140} w={640} k="a" start={wf(scene, 0, 'apples')}>at least 1 each</RuleCard>
      <RuleCard x={1080} y={140} w={640} k="b" start={wf(scene, 0, 'bananas')}>0 is fine</RuleCard>
      <Chip x={960} y={300} center start={wf(scene, 0, 'the two')} end={at(scene, 1)} color={VIO} size={60}>separate rules</Chip>
      <Label x={665} y={295} size={52} color="#e2574c" start={ten}>10 apple ways</Label>
      <Label x={70} y={500} center={false} size={52} color="#a87900" start={six}><>6 banana<br />ways</></Label>
      {Array.from({ length: 60 }, (_, i) => {
        const c = i % 10, r = Math.floor(i / 10);
        const s = r === 0 ? ten + c * 2 : six + r * 4;
        return f >= s && <div key={i} style={{ position: 'absolute', left: 340 + c * 72 - 20, top: 392 + r * 74 - 20, width: 40, height: 40, borderRadius: '50%', background: GRN, transform: `scale(${Math.min(1.1, pop(f, s))})` }} />;
      })}
      <EqSplit x={1130} y={400} size={100} parts={[[T`10`, t[0]], [T`\times`, t[1]], [T`6`, t[2]], [gc('{}= 60'), sixty]]} />
      <ChoiceRow x={1075} y={620} size={50} start={sixty} greenAt={wf(scene, 2, 'choice')} pad={14} gap={10} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: dividers ----------
const EX = 1080;
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const e1 = sq(scene, 2, 'five times four halved', 'five gaps');
  const e2 = sq(scene, 4, 'four times three halved', 'dividers');
  const e3 = sq(scene, 5, 'ten times six sixty');
  return (
    <>
      <GapRow x={130} y={225} n={6} start={w(0, 'six')} kidsAt={0} gapsAt={w(2, 'five gaps')}
        states={[{ at: w(0, 'two dividers'), g: [3, 5] }, { at: w(1, 'dividers'), g: [1, 3] }, { at: w(1, 'two different'), g: [2, 4] }]} />
      <EqSplit x={EX} y={185} size={76} parts={[[T`5`, e1[0]], [T`\times`, e1[1]], [T`4`, e1[2]], [T`{}\div 2`, e1[3]], [gc('{}= 10'), w(2, 'ten')]]} />
      <Label x={EX} y={290} center={false} size={48} color={MUT} start={e1[0]} end={w(2, 'because')}>5 gaps, then 4 left</Label>
      <Label x={EX} y={290} center={false} size={48} color={MUT} start={w(2, 'because')}>the dividers look alike</Label>
      <Slots x={130} y={570} k="b" n={4} pitch={150} start={w(3, 'anywhere')} numsAt={w(3, 'four spots')} kids={[w(3, 'two dividers', 1), at(scene, 4)]}
        states={[{ fAt: w(3, 'two bananas'), dAt: w(3, 'two dividers'), arr: 'b||b' }, { fAt: w(4, 'pick'), dAt: w(4, 'pick'), arr: '||bb' }, { fAt: w(4, 'spots'), dAt: w(4, 'spots'), arr: 'b|b|' }]} />
      <Label x={790} y={542} size={48} color={VIO} start={w(3, 'two dividers')} end={at(scene, 4)}>kid 2 gets 0</Label>
      <EqSplit x={EX} y={525} size={76} parts={[[T`4`, e2[0]], [T`\times`, e2[1]], [T`3`, e2[2]], [T`{}\div 2`, e2[3]], [gc('{}= 6'), w(4, 'six')]]} />
      <Label x={EX} y={620} center={false} size={48} color={MUT} start={e2[0]}>4 spots, then 3 left</Label>
      <EqSplit x={EX} y={695} size={92} parts={[[T`10`, e3[0]], [T`\times`, e3[1]], [T`6`, e3[2]], [gc('{}= 60'), e3[3]]]} />
      <Chime start={lineEnd(scene, 5)} />
      <Chip x={530} y={725} center start={w(6, 'too much')} color={VIO} size={54}>too much to list? dividers!</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number) => at(scene, i);
  const x1 = 60, x2 = 975, y1 = 130, y2 = 484, W = 885, H = 340;
  const e = sq(scene, 1, 'eight times seven halved twenty-eight times six', 'eight spots');
  const a = sq(scene, 3, 'ten times three', 'both bananas');
  return (
    <>
      <Card x={x1} y={y1} w={W} h={H} start={L(0)} />
      <Chip x={x1 + 30} y={y1 + 22} start={w(0, 'one')} color={RED} size={54}>E · 168</Chip>
      <Label x={x1 + 320} y={y1 + 32} center={false} size={52} color={RED} start={w(0, 'no apples')}>0 apples for a kid</Label>
      <Cross x={x1 + 795} y={y1 + 32} s={62} start={w(0, 'no apples', 1, 8)} />
      <Slots x={x1 + 90} y={y1 + 160} k="a" n={8} pitch={98} start={w(1, 'six apples')} states={[{ fAt: w(1, 'six apples'), dAt: w(1, 'two dividers'), arr: 'aaa||aaa' }]} />
      <EqSplit x={x1 + 30} y={y1 + 245} size={56} parts={[[T`8`, e[0]], [T`\times`, e[1]], [T`7`, e[2]], [T`\div\,2`, e[3]], [T`= 28`, e[4]]]} />
      <EqSplit x={x1 + 490} y={y1 + 245} size={56} parts={[[T`28`, e[5]], [T`\times\,6`, e[6]], [rc('= 168'), w(1, 'choice')]]} />

      <Card x={x2} y={y1} w={W} h={H} start={L(2)} />
      <Chip x={x2 + 30} y={y1 + 22} start={w(2, 'eighty-four')} color={RED} size={54}>D · 84</Chip>
      <EqSplit x={x2 + 30} y={y1 + 130} size={68} parts={[[T`28`, w(2, 'twenty-eight')], [T`\times`, w(2, 'times')], [T`3`, w(2, 'three')], [rc('{}= 84'), w(2, 'banana')]]} />
      <Label x={x2 + 30} y={y1 + 245} center={false} size={52} color={RED} start={w(2, 'only')}>only 3 banana ways</Label>
      <Cross x={x2 + 540} y={y1 + 245} s={62} start={w(2, 'banana')} />

      <Card x={x1} y={y2} w={W} h={H} start={L(3)} />
      <Chip x={x1 + 30} y={y2 + 22} start={w(3, 'thirty')} color={RED} size={54}>A · 30</Chip>
      <Label x={x1 + 30} y={y2 + 130} center={false} size={52} color={RED} start={w(3, 'forgot')}>forgot this:</Label>
      <Win from={w(3, 'one kid')}><Disc x={x1 + 480} y={y2 + 30} /></Win>
      <Fruit k="b" x={x1 + 610} y={y2 + 125} r={50} at={w(3, 'both')} />
      <Fruit k="b" x={x1 + 730} y={y2 + 125} r={50} at={w(3, 'both', 0, 4)} />
      <EqSplit x={x1 + 30} y={y2 + 230} size={68} parts={[[T`10`, a[0]], [T`\times`, a[1]], [T`3`, a[2]], [rc('{}= 30'), a[2] + 10]]} />

      <Card x={x2} y={y2} w={W} h={H} start={L(4)} />
      <Chip x={x2 + 30} y={y2 + 22} start={w(4, 'forty-five')} color={RED} size={54}>B · 45</Chip>
      {Array.from({ length: 8 }, (_, i) => <Fruit key={i} k="a" grey x={x2 + 70 + i * 66} y={y2 + 158} r={34} at={w(4, 'eight') + i * 2} />)}
      <Label x={x2 + 600} y={y2 + 126} center={false} size={52} color={RED} start={w(4, 'alike')}>all alike</Label>
      <Cross x={x2 + 806} y={y2 + 130} s={56} start={w(4, 'alike', 0, 8)} />
      <Label x={x2 + 30} y={y2 + 245} center={false} size={52} color={RED} start={w(4, 'and')}>a kid gets nothing</Label>
      <Cross x={x2 + 500} y={y2 + 245} s={62} start={w(4, 'and', 0, 8)} />
    </>
  );
};
const Disc: React.FC<{ x: number; y: number }> = ({ x, y }) => <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 190, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: '6px solid #c9d1e2', boxShadow: 'inset 0 0 0 12px #f1f3f9' }} />;

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard a={5} b={4} w={1800} sz={60} y={160} ma={wf(scene, 0, 'five')} mb={wf(scene, 0, 'four')} m1={wf(scene, 1, 'at least')} m2={wf(scene, 1, 'may get')} m3={wf(scene, 1, 'how many')} />
    <FruitRow cx={960} y={650} na={5} nb={4} r={58} pitch={150} aAt={wf(scene, 0, 'five')} bAt={wf(scene, 0, 'four')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard a={5} b={4} w={1240} sz={50} y={150} />
    <FruitRow cx={660} y={660} na={5} nb={4} r={46} pitch={124} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAns: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const e1 = sq(scene, 0, 'four times three halved six', 'four gaps');
  const e2 = sq(scene, 1, 'six times five halved fifteen', 'six spots');
  const e3 = sq(scene, 2, 'six times fifteen');
  return (
    <>
      <GapRow x={130} y={225} n={5} start={w(0, 'five')} gapsAt={w(0, 'four gaps')} states={[{ at: w(0, 'four gaps'), g: [2, 3] }]} />
      <EqSplit x={EX} y={185} size={76} parts={[[T`4`, e1[0]], [T`\times`, e1[1]], [T`3`, e1[2]], [T`{}\div 2`, e1[3]], [gc('{}= 6'), e1[4]]]} />
      <Label x={EX} y={290} center={false} size={52} color={GRN} start={w(0, 'apple ways')}>apple ways</Label>
      <Slots x={130} y={570} k="b" n={6} pitch={150} start={w(1, 'four bananas')} numsAt={w(1, 'six spots')} states={[{ fAt: w(1, 'four bananas'), dAt: w(1, 'two dividers'), arr: 'bb|b|b' }]} />
      <EqSplit x={EX} y={480} size={76} parts={[[T`6`, e2[0]], [T`\times`, e2[1]], [T`5`, e2[2]], [T`{}\div 2`, e2[3]], [gc('{}= 15'), e2[4]]]} />
      <Label x={EX} y={585} center={false} size={52} color={GRN} start={w(1, 'banana ways')}>banana ways</Label>
      <EqSplit x={960} y={710} center size={110} parts={[[T`6`, e3[0]], [T`\times`, e3[1]], [T`15`, e3[2]], [gc('{}= 90'), w(3, 'ninety')]]} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const each = wf(scene, 0, 'count');
  return (
    <>
      <RuleCard x={240} y={260} w={520} k="a" start={wf(scene, 0, 'two kinds')}>apple rule</RuleCard>
      <RuleCard x={1160} y={260} w={520} k="b" start={wf(scene, 0, 'two kinds', 1, 6)}>banana rule</RuleCard>
      <Label x={500} y={405} size={72} color={MUT} start={each}>↓</Label>
      <Label x={1420} y={405} size={72} color={MUT} start={each}>↓</Label>
      <Chip x={500} y={520} center start={each} color={GRN} size={64}>apple ways</Chip>
      <Chip x={1420} y={520} center start={wf(scene, 0, 'own')} color={GRN} size={64}>banana ways</Chip>
      <Label x={960} y={480} start={wf(scene, 0, 'then multiply')} size={140} weight={900} color={VIO}>×</Label>
      <SignOff start={at(scene, 1, 0.4)} text="Enjoy your fruit!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-apples': SolApples,
  'sol1-bananas': SolBananas,
  'sol1-multiply': Multiply,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): the fruit over three empty plates. No counts, no dividers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Share', <span key="u" style={{ color: RED }}>the Fruit!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Bowl x={210} y={190} />
      <Fruit k="b" x={500} y={130} r={66} />
      <Fruit k="b" x={550} y={290} r={66} />
      <Plates x={5} y={390} w={206} h={140} gap={16} k="a" label={false} />
    </div>
  </ThumbFrame>
);
