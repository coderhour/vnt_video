import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-two-pairs-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = '#7b61ff';
const AMB = '#f59e0b';
const GREY = '#9ca3af';
const OK = '#21c45d';
const RED = '#ef4343';
const INK = C.ink;
const DK = '#6b7280';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => w.split('-').map((x) => [x, f] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}: ${ws.map((w) => w[0]).join(' ')}`);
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
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}: ${ws.map((x) => x[0]).join(' ')}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = INK, center = false,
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
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: INK }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A piece of a row with a red strike through it from `start`. */
const Struck: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${p * 100}% + 12px)`, height: 10, marginTop: -5, borderRadius: 5, background: RED, transform: 'rotate(-6deg)' }} />
    </span>
  );
};

// ---------- the round table ----------
type Tf = { cx: number; cy: number; s: number; n: number; rot?: number };
const seatPos = (t: Tf, k: number, rad = 270) => {
  const a = ((-90 + (360 / t.n) * k) + (t.rot ?? 0)) * (Math.PI / 180);
  return { x: t.cx + Math.cos(a) * rad * t.s, y: t.cy + Math.sin(a) * rad * t.s };
};
type Look = { stroke: string; fill: string; sw: number };
const L_EMPTY: Look = { stroke: '#c9cfdd', fill: 'rgba(255,255,255,0.75)', sw: 5 };
const L_RED: Look = { stroke: RED, fill: 'rgba(239,67,67,0.16)', sw: 9 };
const L_GRN: Look = { stroke: OK, fill: 'rgba(33,196,93,0.18)', sw: 9 };
const L_AMB: Look = { stroke: AMB, fill: 'rgba(245,158,11,0.20)', sw: 10 };
const glowLook = (f: number, s: number): Look => ({ stroke: PUR, fill: `rgba(123,97,255,${0.12 + 0.08 * Math.sin((f - s) / 5)})`, sw: 8 + 2 * Math.sin((f - s) / 5) });

type Arc = { a: number; b: number; color: string; start: number; end?: number; w?: number };
type Ln = { a: number; b: number; color: string; start: number; end?: number; dash?: boolean; w?: number };
type SeatFn = (k: number, f: number) => Look | null; // null = the seat circle is not drawn
const Table: React.FC<{ tf: Tf; look?: SeatFn; arcs?: Arc[]; lines?: Ln[]; fade?: number; discFade?: number }> = ({ tf, look, arcs = [], lines = [], fade = 1, discFade = 1 }) => {
  const f = useCurrentFrame();
  const R = 270 * tf.s;
  const sr = 62 * tf.s;
  const pad = (sr + 7) / R;
  const arcPath = (a: number, b: number) => {
    let i = a, j = b;
    if ((j - i + tf.n) % tf.n !== 1) { i = b; j = a; }
    const ai = ((-90 + (360 / tf.n) * i) + (tf.rot ?? 0)) * (Math.PI / 180) + pad;
    const aj = ((-90 + (360 / tf.n) * j) + (tf.rot ?? 0)) * (Math.PI / 180) - pad;
    return `M ${tf.cx + Math.cos(ai) * R} ${tf.cy + Math.sin(ai) * R} A ${R} ${R} 0 0 1 ${tf.cx + Math.cos(aj) * R} ${tf.cy + Math.sin(aj) * R}`;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fade }} width={1920} height={1080}>
      <circle cx={tf.cx} cy={tf.cy} r={170 * tf.s} fill="#f8efe0" stroke="#e6d6b8" strokeWidth={6} opacity={discFade} />
      {lines.map((l, i) => {
        if (f < l.start || f >= (l.end ?? INF)) return null;
        const p = ease(f, l.start, 12);
        const A = seatPos(tf, l.a), B = seatPos(tf, l.b);
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
        const ux = dx / d, uy = dy / d;
        const x1 = A.x + ux * (sr + 6), y1 = A.y + uy * (sr + 6);
        const x2 = x1 + (d - 2 * (sr + 6)) * p * ux, y2 = y1 + (d - 2 * (sr + 6)) * p * uy;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={l.color} strokeWidth={l.w ?? 9} strokeLinecap="round" strokeDasharray={l.dash ? '2 18' : undefined} opacity={1 - ease(f, (l.end ?? INF) - 7, 7)} />;
      })}
      {arcs.map((a, i) => {
        if (f < a.start || f >= (a.end ?? INF)) return null;
        return <path key={i} d={arcPath(a.a, a.b)} pathLength={1} stroke={a.color} strokeWidth={a.w ?? 12} strokeLinecap="round" fill="none" strokeDasharray={1} strokeDashoffset={1 - ease(f, a.start, 14)} opacity={1 - ease(f, (a.end ?? INF) - 7, 7)} />;
      })}
      {Array.from({ length: tf.n }, (_, k) => {
        const lk = look ? look(k, f) : L_EMPTY;
        if (!lk) return null;
        const p = seatPos(tf, k);
        return <circle key={k} cx={p.x} cy={p.y} r={sr} fill={lk.fill} stroke={lk.stroke} strokeWidth={lk.sw} />;
      })}
    </svg>
  );
};

/** A friend's name chip centred on (x, y). `swap` turns it into another chip (the "?" becoming "Eve"). */
const Friend: React.FC<{ name: string; x: number; y: number; start?: number; end?: number; drop?: boolean; dim?: number; compact?: boolean; swap?: [string, number]; grey?: boolean }> = ({
  name, x, y, start = 0, end = INF, drop = false, dim = 1, compact = false, swap, grey,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const shown = swap && f >= swap[1] ? swap[0] : name;
  const col = grey || shown === 'Eve' || shown === '?' ? GREY : shown === 'Ann' || shown === 'Ben' ? PUR : AMB;
  const sp = swap && f >= swap[1] ? pop(f, swap[1]) : pop(f, start);
  const dy = drop ? (1 - ease(f, start, 14)) * -70 : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, transform: `translate(-50%, -50%) scale(${Math.min(1.1, drop ? 1 : sp)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim, background: col, color: '#fff', borderRadius: 999, padding: compact ? '4px 16px' : '4px 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.20)' }}>
      {shown}
    </div>
  );
};

/** Friends sitting in seats: occupant per seat. */
const Seated: React.FC<{ tf: Tf; occ: { name: string; k: number; start?: number; end?: number; drop?: boolean; swap?: [string, number] }[]; dim?: number }> = ({ tf, occ, dim = 1 }) => (
  <>
    {occ.map((o) => {
      const p = seatPos(tf, o.k);
      return <Friend key={o.name + o.k} name={o.name} x={p.x} y={p.y} start={o.start ?? 0} end={o.end} drop={o.drop} swap={o.swap} dim={dim} />;
    })}
  </>
);

// ---------- intro: the shuffle ----------
const INIT = ['Ann', 'Ben', 'Cal', 'Dee', '?'];
const SWAPS = [[1, 2], [3, 4], [0, 1], [2, 3]];
const STEP0 = 22;
const STEPD = 36;
const STEPL = 20;
const FINAL5 = SWAPS.reduce((arr, [a, b]) => { const n = [...arr]; [n[a], n[b]] = [n[b], n[a]]; return n; }, [...INIT]);

const introPos = (name: string, f: number, tf: Tf) => {
  let arr = [...INIT];
  let from = arr.indexOf(name);
  let to = from;
  let p = 1;
  for (let j = 0; j < SWAPS.length; j++) {
    const sj = STEP0 + STEPD * j;
    if (f < sj) break;
    const nxt = [...arr];
    [nxt[SWAPS[j][0]], nxt[SWAPS[j][1]]] = [nxt[SWAPS[j][1]], nxt[SWAPS[j][0]]];
    from = arr.indexOf(name);
    to = nxt.indexOf(name);
    p = ease(f, sj, STEPL);
    arr = nxt;
  }
  const kk = from + (to - from) * p;
  const a = (-90 + (360 / tf.n) * kk) * (Math.PI / 180);
  const R = 270 * tf.s + (to - from) * Math.sin(Math.PI * p) * 46 * tf.s;
  return { x: tf.cx + Math.cos(a) * R, y: tf.cy + Math.sin(a) * R };
};

// ---------- question card and the choice row ----------
const HI: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}38, ${color}38)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>
  );
};
type QM = { table?: number; eq?: number; ab?: number; cd?: number };
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; six?: boolean; m?: QM }> = ({ x, y, w, sz, six = false, m = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {six ? 'Six' : 'Five'} friends sit at random <HI on={m.table ?? INF} color={C.primary}>around a round table with {six ? 'six' : 'five'} chairs</HI>, with <HI on={m.eq ?? INF} color={C.primary}>every seating equally likely</HI>. What is the probability that <HI on={m.ab ?? INF} color={PUR}>Ann does not sit next to Ben</HI> and <HI on={m.cd ?? INF} color={AMB}>Cal does not sit next to Dee</HI>?
    </div>
  );
};
const CH_TEX = ['\\dfrac{1}{6}', '\\dfrac{1}{5}', '\\dfrac{1}{4}', '\\dfrac{1}{3}', '\\dfrac{1}{2}'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; center?: boolean }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), transform: center ? 'translateX(-50%)' : undefined, ...(center ? { opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) } : fadeUp(f, start, 8)) }}>
      {CH_TEX.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, 0.7 + 0.42 * gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : INK} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** Pause layout: small table left, question card + choices right, countdown below the table. */
const Scaled: React.FC<{ s: number; cx: number; top: number; children: React.ReactNode }> = ({ s, cx, top, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${cx - 230 * s}px, ${top}px) scale(${s})`, transformOrigin: '0 0' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 460, height: 500 }}>{children}</div>
  </div>
);

// ---------- intro ----------
const TF_INTRO: Tf = { cx: 960, cy: 450, s: 1, n: 5 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const names = INIT;
  return (
    <>
      <Table tf={TF_INTRO} />
      {names.map((nm) => {
        const p = introPos(nm, f, TF_INTRO);
        return <Friend key={nm} name={nm} x={p.x} y={p.y} />;
      })}
      <Chip x={140} y={420} start={wf(scene, 0, 'five')} color={C.primary} soft size={52}>5 friends</Chip>
      <Chip x={1330} y={330} start={wf(scene, 0, 'both')} color={RED} soft size={56}>Ann ✕ Ben</Chip>
      <Chip x={1330} y={450} start={wf(scene, 0, 'rival', 0, 6)} color={RED} soft size={56}>Cal ✕ Dee</Chip>
    </>
  );
};

// ---------- question ----------
const TF_Q: Tf = { cx: 480, cy: 430, s: 0.7, n: 5 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const tf: Tf = { cx: 960 + (480 - 960) * k, cy: 450 + (430 - 450) * k, s: 1 + (0.7 - 1) * k, n: 5 };
  const pulses = [wf(scene, 3, 'one over six', 2), wf(scene, 3, 'one over five', 2), wf(scene, 3, 'one over four', 2), wf(scene, 3, 'one over three', 2), wf(scene, 3, 'one over two', 2)];
  const m: QM = { table: wf(scene, 1, 'around'), eq: wf(scene, 1, 'every'), ab: wf(scene, 2, 'ann'), cd: wf(scene, 2, 'cal') };
  return (
    <>
      <Table tf={tf} />
      <Seated tf={tf} occ={FINAL5.map((name, kk) => ({ name, k: kk }))} />
      <QCard x={860} y={140} w={1020} sz={50} m={m} />
      <ChoiceRow x={860} y={620} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const eve = wf(scene, 1, 'eve');
  const p2 = seatPos(TF_Q, FINAL5.indexOf('?'));
  return (
    <>
      <Table tf={TF_Q} />
      <Seated tf={TF_Q} occ={FINAL5.map((name, kk) => ({ name, k: kk, swap: name === '?' ? (['Eve', eve] as [string, number]) : undefined }))} />
      <Label x={p2.x} y={p2.y + 56} start={wf(scene, 1, 'no rule')} size={48} color={DK}>no rule</Label>
      <Label x={900} y={150} center={false} start={wf(scene, 0, 'two')} size={64} weight={900}>Two rules</Label>
      <Chip x={900} y={270} start={wf(scene, 0, 'ben')} color={PUR} soft size={56}>Ben ✕ next to Ann</Chip>
      <Chip x={900} y={390} start={wf(scene, 0, 'cal')} color={AMB} soft size={56}>Cal ✕ next to Dee</Chip>
      <Chip x={900} y={530} start={wf(scene, 1, 'both')} color={OK} size={56}>AND: both at once</Chip>
    </>
  );
};

// ---------- pause cards ----------
const TF_P5: Tf = { cx: 350, cy: 300, s: 0.5, n: 5 };
const TF_P6: Tf = { cx: 350, cy: 305, s: 0.55, n: 6 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Table tf={TF_P5} />
    <Seated tf={TF_P5} occ={FINAL5.map((name, kk) => ({ name, k: kk }))} />
    <QCard x={720} y={130} w={1160} sz={48} />
    <ChoiceRow x={720} y={520} />
    <Scaled s={0.78} cx={350} top={455}>
      <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
    </Scaled>
  </>
);

// ---------- solution 1 ----------
const TF_S: Tf = { cx: 620, cy: 450, s: 0.85, n: 5 };
const RX = 1100;

const SolBen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spin = 72 * ease(f, 8, 44);
  const tf: Tf = { ...TF_S, rot: spin };
  const tf0: Tf = { ...TF_S, rot: 0 };
  const L2 = at(scene, 1);
  const touchAt = wf(scene, 2, 'two');
  const farAt = wf(scene, 2, 'other');
  const annAt = wf(scene, 0, 'top');
  const look: SeatFn = (k, ff) => {
    if (k === 0) return L_EMPTY;
    if (ff >= farAt) return k === 2 || k === 3 ? L_GRN : L_RED;
    if (ff >= touchAt) return k === 1 || k === 4 ? L_RED : glowLook(ff, L2);
    if (ff >= L2) return glowLook(ff, L2);
    return L_EMPTY;
  };
  return (
    <>
      <Table tf={f < 56 ? tf : tf0} look={look}
        arcs={[{ a: 0, b: 1, color: RED, start: touchAt }, { a: 4, b: 0, color: RED, start: touchAt + 6 }]} />
      <Friend name="Ann" x={seatPos(tf0, 0).x} y={seatPos(tf0, 0).y} start={annAt} drop />
      <Chip x={RX} y={200} start={wf(scene, 1, 'four')} color={PUR} soft size={56}>4 seats</Chip>
      <Chip x={RX} y={310} start={touchAt} color={RED} soft size={56}>2 touch Ann</Chip>
      <Chip x={RX} y={420} start={farAt} color={OK} soft size={56}>2 across</Chip>
      <Label x={RX} y={540} center={false} start={wf(scene, 3, 'ben')} size={52} color={PUR}>Ben not next to Ann</Label>
      <EqSplit x={RX} y={610} size={84} parts={[[T`\dfrac{2}{4}`, sq(scene, 3, 'two over four')[0]], [T`= \dfrac{1}{2}`, wf(scene, 3, 'which')]]} lastColor={OK} />
    </>
  );
};

const TF_G: Tf = { ...TF_S };
const SolCal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const benAt = wf(scene, 0, 'far', 0, 0);
  const mirror = wf(scene, 0, 'mirror', 0, -22);
  const ghostOut = mirror + 56;
  const p2 = seatPos(TF_G, 2), p3 = seatPos(TF_G, 3), p0 = seatPos(TF_G, 0);
  const pairAt = [wf(scene, 2, 'which', 0, 3), wf(scene, 2, 'three', 0, 0), wf(scene, 2, 'only', 0, 0)];
  const redAt = wf(scene, 2, 'only', 2, 0);
  const pairs: [number, number][] = [[1, 3], [1, 4], [3, 4]];
  const cur = f >= L3 && f < L4 ? (f >= pairAt[2] ? 2 : f >= pairAt[1] ? 1 : f >= pairAt[0] ? 0 : -1) : -1;
  const look: SeatFn = (k, ff) => {
    if (k === 0 || k === 2) return L_EMPTY;
    if (ff >= L3 && ff < L4 && cur >= 0 && pairs[cur].includes(k)) return ff >= redAt && cur === 2 ? L_RED : L_AMB;
    if (ff >= L2) return glowLook(ff, L2);
    return L_EMPTY;
  };
  const chord = (a: number, b: number) => ({ x: (seatPos(TF_G, a).x + seatPos(TF_G, b).x) / 2, y: (seatPos(TF_G, a).y + seatPos(TF_G, b).y) / 2 });
  const m13 = chord(1, 3), m14 = chord(1, 4);
  return (
    <>
      <Table tf={TF_G} look={look}
        lines={[
          { a: 1, b: 3, color: f >= pairAt[1] ? OK : AMB, start: pairAt[0], end: f >= pairAt[1] ? L4 : pairAt[1], dash: false },
          { a: 1, b: 4, color: f >= pairAt[2] ? OK : AMB, start: pairAt[1], end: f >= pairAt[2] ? L4 : pairAt[2], dash: false },
        ]}
        arcs={[{ a: 3, b: 4, color: RED, start: redAt }]} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, mirror, 10) * (1 - ease(f, ghostOut - 8, 8)) }} width={1920} height={1080}>
        <line x1={TF_G.cx} y1={p0.y + 62 * 0.85 + 8} x2={TF_G.cx} y2={TF_G.cy + 215} stroke={DK} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" />
      </svg>
      <Friend name="Ann" x={p0.x} y={p0.y} />
      <Friend name="Ben" x={p2.x} y={p2.y} start={benAt} drop />
      <Friend name="Ben" x={p3.x} y={p3.y} start={mirror + 6} end={ghostOut} dim={0.4} />
      <Label x={RX} y={330} center={false} start={mirror} end={ghostOut} size={52} color={DK}>same by mirror</Label>
      {/* L2: who is waiting */}
      <Friend name="Cal" x={RX + 60} y={230} start={wf(scene, 1, 'cal')} />
      <Friend name="Dee" x={RX + 230} y={230} start={wf(scene, 1, 'dee')} />
      <Friend name="Eve" x={RX + 410} y={230} start={wf(scene, 1, 'eve')} />
      <Chip x={RX} y={310} start={wf(scene, 1, 'three')} end={L3} color={PUR} soft size={56}>3 seats left</Chip>
      <Label x={RX + 145} y={400} start={wf(scene, 1, 'two')} end={L3} size={48} color={AMB}>2 seats for them</Label>
      {/* L3 */}
      <Chip x={RX} y={330} start={wf(scene, 2, 'three', 0, 0)} end={L4} color={AMB} soft size={56}>3 pairs of seats</Chip>
      <Label x={m13.x + 85} y={m13.y + 6} start={pairAt[1]} end={L4} size={48} color={OK}>✓ gap</Label>
      <Label x={m14.x} y={m14.y - 78} start={pairAt[2]} end={L4} size={48} color={OK}>✓ gap</Label>
      <Chip x={RX} y={450} start={redAt} end={L4} color={RED} soft size={56}>side by side ✕</Chip>
      {/* L4 */}
      <Label x={RX} y={350} center={false} start={L4} size={56} color={AMB}>Cal and Dee apart</Label>
      <EqSplit x={RX} y={430} size={96} parts={[[T`\dfrac{2}{3}`, wf(scene, 3, 'two')]]} lastColor={OK} />
    </>
  );
};

const Slot: React.FC<{ at: number; tex: string; size: number }> = ({ at, tex, size }) => {
  const f = useCurrentFrame();
  if (f < at) return <span style={{ display: 'inline-block', width: 100, height: 100, borderRadius: 18, border: `6px dashed ${GREY}`, textAlign: 'center', lineHeight: '88px', color: GREY, fontSize: 72, fontWeight: 900 }}>?</span>;
  return <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.1, pop(f, at))})` }}><Tex tex={tex} size={size} color={OK} /></span>;
};
const SolMul: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const two = sq(scene, 0, 'one two two three', 'multiply');
  return (
    <>
      <Label x={760} y={140} center={false} start={wf(scene, 0, 'multiply')} size={56} color={PUR}>Ben not next to Ann</Label>
      <Label x={760} y={215} center={false} start={two[2]} size={56} color={AMB}>Cal and Dee apart</Label>
      <EqSplit x={760} y={310} size={104} parts={[
        [T`\textcolor{#7b61ff}{\dfrac{1}{2}}`, two[0]],
        [T`\times`, two[0] + 18],
        [T`\textcolor{#f59e0b}{\dfrac{2}{3}}`, two[2]],
        [T`=`, L2 + 8],
        [<Slot key="s" at={wf(scene, 2, 'one')} tex={T`\dfrac{1}{3}`} size={104} />, L2 + 14],
      ]} />
      <ChoiceRow x={960} y={600} center start={L3} greenAt={end} />
      <Confetti x={1400} y={560} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const BOXX = [1265, 1415, 1565, 1715];
const BOXY = 450;
const BS = 132;
const Box: React.FC<{ i: number; y?: number; look?: Look; start?: number }> = ({ i, y = BOXY, look = L_EMPTY, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: BOXX[i] - BS / 2, top: y - BS / 2, width: BS, height: BS, boxSizing: 'border-box', borderRadius: 24, border: `${look.sw}px solid ${look.stroke}`, background: look.fill, opacity: ease(f, start, 8) }} />;
};

const SolRow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eveAt = wf(scene, 0, 'eve');
  const nbr = wf(scene, 1, 'neighbors');
  const notEach = wf(scene, 1, 'not');
  const slide = wf(scene, 1, 'four');
  const fade = 1 - ease(f, slide + 30, 20);
  const p0 = seatPos(TF_S, 0);
  const seatLook: SeatFn = (k, ff) => (k === 0 || ff >= slide ? null : L_EMPTY);
  // four seats slide into the row, in order
  const mover = (k: number) => {
    const from = seatPos(TF_S, k);
    const q = ease(f, slide + 8 * (k - 1), 26);
    const x = from.x + (BOXX[k - 1] - from.x) * q;
    const y = from.y + (BOXY - from.y) * q;
    const sz = 2 * 62 * 0.85 + (BS - 2 * 62 * 0.85) * q;
    return { x, y, sz, br: sz / 2 - (sz / 2 - 24) * q };
  };
  const cn = (k: number) => seatPos(TF_S, k);
  const nums = sq(scene, 2, 'four three two one', 'in');
  const labelAt = wf(scene, 3, 'where');
  const pr = sq(scene, 3, 'one three two four one four');
  return (
    <>
      <Table tf={TF_S} look={seatLook} fade={fade}
        arcs={[{ a: 0, b: 1, color: DK, start: nbr }, { a: 4, b: 0, color: DK, start: nbr + 8 }]}
        lines={[{ a: 1, b: 4, color: RED, start: notEach, dash: true }]} discFade={1} />
      {/* seats drawn by Table are replaced by movers once the slide starts */}
      {f >= slide && [1, 2, 3, 4].map((k) => {
        const m = mover(k);
        return <div key={k} style={{ position: 'absolute', left: m.x - m.sz / 2, top: m.y - m.sz / 2, width: m.sz, height: m.sz, boxSizing: 'border-box', borderRadius: m.br, border: '5px solid #c9cfdd', background: 'rgba(255,255,255,0.85)' }} />;
      })}
      <Friend name="Eve" x={p0.x} y={p0.y} start={eveAt} drop end={slide + 40} />
      <Label x={TF_S.cx} y={TF_S.cy - 10} start={notEach} end={slide + 10} size={48} color={RED}>✕ not touching</Label>
      <Label x={cn(1).x + 80} y={cn(0).y - 70} start={wf(scene, 1, 'two')} end={slide + 10} size={48} color={DK} center={false}>2 touch Eve</Label>
      <Label x={1490} y={190} start={slide + 30} size={56} color={PUR}>4 seats</Label>
      {/* L3 */}
      {nums.map((s, i) => (
        <Label key={i} x={BOXX[i]} y={BOXY - 130} start={s} end={labelAt} size={56} color={OK} weight={900}>{[4, 3, 2, 1][i]}</Label>
      ))}
      <EqSplit x={110} y={400} size={72} parts={[[T`4`, nums[0]], [T`\times 3`, nums[1]], [T`\times 2`, nums[2]], [T`\times 1`, nums[3]], [T`= 24`, wf(scene, 2, 'twenty')]]} lastColor={OK} />
      <Friend name="Eve" x={1120} y={BOXY} start={slide + 40} compact />
      <Label x={960} y={BOXY + 75} start={slide + 40} size={48} color={GREY}>touches both ends</Label>
      <Label x={110} y={510} center={false} start={wf(scene, 2, 'twenty')} size={52} color={DK}>ways to fill the row</Label>
      {/* L4 */}
      {[1, 2, 3, 4].map((n, i) => (
        <Label key={n} x={BOXX[i]} y={BOXY + 80} start={labelAt} size={52} color={DK} weight={900}>{n}</Label>
      ))}
      <Bracket a={0} b={2} y={BOXY + 190} start={pr[0]} />
      <Bracket a={1} b={3} y={BOXY + 245} start={pr[2]} />
      <Bracket a={0} b={3} y={BOXY + 300} start={pr[4]} />
    </>
  );
};
const Bracket: React.FC<{ a: number; b: number; y: number; start: number }> = ({ a, b, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const x1 = BOXX[a], x2 = BOXX[b];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y - 30} L ${x1} ${y} L ${x1 + (x2 - x1) * p} ${y} ${p > 0.98 ? `L ${x2} ${y - 30}` : ''}`} stroke={OK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const R2Y = 640;
const PairRow: React.FC<{ y: number; names: string[]; starts: number[]; end?: number }> = ({ y, names, starts, end }) => (
  <>
    {names.map((n, i) => (
      <Friend key={n + i} name={n} x={BOXX[i]} y={y} start={starts[i]} end={end} compact drop />
    ))}
  </>
);
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const fill = sq(scene, 1, 'pair pair pair pair', 'row');
  const ends = wf(scene, 0, 'ends');
  const mid = wf(scene, 0, 'middle');
  const fails = wf(scene, 0, 'fails');
  const pat2 = wf(scene, 2, 'patterns');
  const swapA = wf(scene, 2, 'ann');
  const swapC = wf(scene, 2, 'cal');
  const e = sq(scene, 3, 'two two two eight twenty');
  const end6 = lineEnd(scene, 5);
  const rowAlpha = 1 - ease(f, L7, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: rowAlpha }}>
      {[0, 1, 2, 3].map((i) => <Box key={i} i={i} y={BOXY} />)}
      {/* L1: both pairs' ends and middle */}
      <Win from={0} to={L2}>
        <Friend name="Ann" x={BOXX[0]} y={BOXY} start={ends} compact />
        <Friend name="Ben" x={BOXX[3]} y={BOXY} start={ends + 8} compact />
        <Friend name="Cal" x={BOXX[1]} y={BOXY} start={mid} compact />
        <Friend name="Dee" x={BOXX[2]} y={BOXY} start={mid + 8} compact />
        <div style={{ position: 'absolute', left: (BOXX[1] + BOXX[2]) / 2 - 8, top: BOXY - 56, width: 16, height: 112, borderRadius: 8, background: RED, opacity: ease(f, mid + 16, 8) }} />
        <Label x={1490} y={BOXY - 205} start={ends} size={52} color={PUR}>2 ends</Label>
        <Label x={1490} y={BOXY + 85} start={mid} size={52} color={AMB}>2 middle</Label>
        <Label x={820} y={400} start={fails} size={96} weight={900} color={RED} rot={-6}>fails ✕</Label>
      </Win>
      {/* L2: turns */}
      <PairRow y={BOXY} names={['Ann', 'Cal', 'Ben', 'Dee']} starts={fill} end={INF} />
      <Win from={fill[3] + 14} to={at(scene, 2)}>
        <Bracket a={0} b={2} y={BOXY + 130} start={fill[3] + 14} />
        <Label x={(BOXX[0] + BOXX[2]) / 2} y={BOXY + 180} start={fill[3] + 20} size={48} color={OK} weight={900}>✓</Label>
        <Bracket a={1} b={3} y={BOXY + 130} start={fill[3] + 30} />
        <Label x={(BOXX[1] + BOXX[3]) / 2} y={BOXY + 180} start={fill[3] + 36} size={48} color={OK} weight={900}>✓</Label>
      </Win>
      {/* L3: second pattern + swaps */}
      {[0, 1, 2, 3].map((i) => <Box key={i} i={i} y={R2Y} start={pat2 - 4} />)}
      <PairRow y={R2Y} names={['Cal', 'Ann', 'Dee', 'Ben']} starts={[pat2, pat2 + 5, pat2 + 10, pat2 + 15]} />
      <Label x={640} y={R2Y - 150} start={pat2 + 6} end={L4} size={64} weight={900} color={C.primary}>2 patterns</Label>
      <Swap x1={BOXX[0]} x2={BOXX[2]} y={BOXY - 66} up color={PUR} start={swapA} />
      <Swap x1={BOXX[1]} x2={BOXX[3]} y={BOXY + 66} up={false} color={AMB} start={swapC} />
      {/* L4-L6: counting */}
      <Win from={L4} to={L7}>
        <EqSplit x={110} y={160} size={72} parts={[[T`2`, e[0]], [T`\times 2`, e[1]], [T`\times 2`, e[2]], [T`= 8`, e[3]]]} lastColor={OK} />
        <Label x={110} y={250} center={false} start={e[3]} size={52} color={DK}>good arrangements</Label>
        <Label x={110} y={315} center={false} start={e[4]} size={52} color={DK}>out of 24</Label>
        <EqSplit x={110} y={400} size={88} parts={[[T`\dfrac{8}{24}`, L5 + 10], [T`=`, L5 + 14], [<Slot key="s" at={wf(scene, 5, 'one')} tex={T`\dfrac{1}{3}`} size={88} />, L5 + 18]]} />
        <Chip x={110} y={660} start={wf(scene, 5, 'again')} color={OK} size={56}>same answer!</Chip>
      </Win>
      <Chime start={end6} />
    </div>
  );
};
const SolCountTail: React.FC<{ scene: Scene }> = ({ scene }) => {
  const L7 = at(scene, 6);
  return (
    <>
      <Win from={L7} to={INF}>
        <Card x={260} y={200} w={1400} h={480} start={0} color={C.primary} />
        <Label x={960} y={235} start={L7 + 8} size={56} color={C.primary} weight={900}>When to use it</Label>
        <Label x={960} y={340} start={wf(scene, 6, 'one')} size={72} weight={900}>Someone with no rule?</Label>
        <Label x={960} y={450} start={wf(scene, 6, 'seat')} size={72} weight={900} color={PUR}>Seat them first</Label>
        <Label x={960} y={560} start={wf(scene, 6, 'seat', 0, 12)} size={60} weight={800} color={DK}>the circle becomes a row</Label>
      </Win>
    </>
  );
};
const SolCountAll: SceneComponent = ({ scene }) => (
  <>
    <SolCount scene={scene} />
    <SolCountTail scene={scene} />
  </>
);
const Swap: React.FC<{ x1: number; x2: number; y: number; up: boolean; color: string; start: number }> = ({ x1, x2, y, up, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const dir = up ? -1 : 1;
  const mx = (x1 + x2) / 2;
  const h = 50 * dir;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${mx} ${y + h * 2} ${x2} ${y}`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" />
      <polygon points={`${x2},${y} ${x2 - 22},${y + dir * 6} ${x2 - 6},${y + dir * 26}`} fill={color} />
      <polygon points={`${x1},${y} ${x1 + 22},${y + dir * 6} ${x1 + 6},${y + dir * 26}`} fill={color} />
    </svg>
  );
};

// ---------- traps ----------
const Frac3: React.FC<{ x: number; y: number; start: number; end?: number; n: string; d: string }> = ({ x, y, start, end, n, d }) => (
  <EqSplit x={x} y={y} end={end} size={88} parts={[[`\\dfrac{${n}}{${d}}`, start]]} />
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tabs: [string, string, number, number][] = [
    ['E', '\\dfrac{1}{2}', wf(scene, 0, 'one over two', 0, 0), 0],
    ['C', '\\dfrac{1}{4}', wf(scene, 1, 'one over four', 0, 0), 1],
    ['A', '\\dfrac{1}{6}', wf(scene, 2, 'one over six', 0, 0), 2],
    ['B', '\\dfrac{1}{5}', wf(scene, 3, 'one over five', 0, 0), 3],
  ];
  const cur = f >= L[4] ? -1 : f >= L[3] ? 3 : f >= L[2] ? 2 : f >= L[1] ? 1 : 0;
  const CX = 110, CY = 300, CW = 1700, CH = 540;
  const m1 = wf(scene, 1, 'one over two', 0, 0);
  return (
    <>
      {tabs.map(([ltr, tex, s, i]) => {
        if (f < s) return null;
        const p = pop(f, s);
        const on = cur === i;
        return (
          <div key={ltr} style={{ position: 'absolute', left: 110 + i * 420, top: 118, transform: `scale(${Math.min(1.05, p)})`, opacity: on ? 1 : 0.4, background: on ? RED : '#fff', color: on ? '#fff' : RED, border: `5px solid ${RED}`, borderRadius: 22, padding: '2px 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 56, fontWeight: 900 }}>
            {ltr}<Tex tex={tex} size={60} color={on ? '#fff' : RED} />
          </div>
        );
      })}
      <Card x={CX} y={CY} w={CW} h={CH} start={0} />
      {/* E */}
      <Win from={0} to={L[1]}>
        <Chip x={CX + 50} y={CY + 60} start={wf(scene, 0, 'first')} color={PUR} soft size={56}>Ben ✕ next to Ann</Chip>
        <EqSplit x={CX + 700} y={CY + 25} size={88} parts={[[T`\dfrac{1}{2}`, wf(scene, 0, 'one over two', 0, 0)]]} />
        <div style={{ position: 'absolute', left: CX + 50, top: CY + 280, opacity: 0.35 * ease(f, wf(scene, 0, 'second'), 10), fontSize: 56, fontWeight: 900, color: AMB, border: `4px solid ${AMB}`, borderRadius: 999, padding: '6px 30px', whiteSpace: 'nowrap' }}>Cal ✕ next to Dee</div>
        <Label x={CX + 700} y={CY + 285} start={wf(scene, 0, 'forgets')} size={56} color={RED} center={false}>forgotten!</Label>
      </Win>
      {/* C */}
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={CX + 60} y={CY + 230} size={80} color={RED} parts={[
          [T`\dfrac{1}{2}`, m1],
          [T`\times`, m1 + 4],
          [<span key="b" style={{ position: 'relative', display: 'inline-block' }}>
            <Struck start={wf(scene, 1, 'cal')}><Tex tex={T`\dfrac{1}{2}`} size={80} color={RED} /></Struck>
            <span style={{ position: 'absolute', left: -6, top: -200, opacity: ease(f, wf(scene, 1, 'but'), 10) }}><Tex tex={T`\dfrac{2}{3}`} size={72} color={OK} /></span>
          </span>, m1 + 8],
          [T`= \dfrac{1}{4}`, wf(scene, 1, 'one over four', 0, 0)],
        ]} />
        <Label x={CX + 1230} y={CY + 40} start={wf(scene, 1, 'three')} size={52} color={DK}>3 seats left</Label>
        <Mini3 x={CX + 1230} y={CY + 190} start={wf(scene, 1, 'three')} work={wf(scene, 1, 'two', 0, 0, 1)} />
        <Label x={CX + 1230} y={CY + 350} start={wf(scene, 1, 'two', 0, 0, 1)} size={52} color={OK}>2 of 3 pairs work</Label>
      </Win>
      {/* A */}
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={CX + 60} y={CY + 70} size={80} color={RED} parts={[
          [T`\dfrac{1}{2}`, wf(scene, 2, 'multiplied')],
          [T`\times`, wf(scene, 2, 'multiplied', 0, 8)],
          [T`\dfrac{1}{3}`, wf(scene, 2, 'one over three')],
          [T`= \dfrac{1}{6}`, wf(scene, 2, 'chance')],
        ]} />
        <Label x={CX + 270} y={CY + 255} start={wf(scene, 2, 'chance')} size={56} color={RED} weight={900}>↑</Label>
        <Label x={CX + 60} y={CY + 315} center={false} start={wf(scene, 2, 'chance')} size={52} color={RED}>chance they DO touch</Label>
      </Win>
      {/* B */}
      <Win from={L[3]} to={L[4]}>
        <Table tf={{ cx: CX + 320, cy: CY + 270, s: 0.5, n: 5 }} look={(k) => (k === 0 ? null : glowLookStatic(k))} />
        <Friend name="Ann" x={seatPos({ cx: CX + 320, cy: CY + 270, s: 0.5, n: 5 }, 0).x} y={seatPos({ cx: CX + 320, cy: CY + 270, s: 0.5, n: 5 }, 0).y} start={wf(scene, 3, 'ann')} />
        <Label x={CX + 780} y={CY + 80} center={false} start={wf(scene, 3, 'four')} size={56} color={OK}>4 seats left for Ben</Label>
        <Label x={CX + 780} y={CY + 200} center={false} start={wf(scene, 3, 'five', 0, 0, 1)} size={56} color={DK}>5 chairs</Label>
        <Strike x={CX + 770} y={CY + 235} w={260} start={wf(scene, 3, 'not')} />
      </Win>
      {/* L5 */}
      <Win from={L[4]} to={INF}>
        <EqSplit x={CX + 140} y={CY + 50} size={96} parts={[[T`\dfrac{2}{\color{#ef4343}{\boxed{4}}}`, wf(scene, 4, 'four')], [T`\times`, wf(scene, 4, 'three') - 6], [T`\dfrac{2}{\color{#ef4343}{\boxed{3}}}`, wf(scene, 4, 'three')]]} />
        <Chip x={CX + 140} y={CY + 400} start={wf(scene, 4, 'five')} color={RED} soft size={64}>never 5</Chip>
      </Win>
    </>
  );
};
const glowLookStatic = (k: number): Look => (k === 0 ? L_EMPTY : { stroke: PUR, fill: 'rgba(123,97,255,0.12)', sw: 8 });
/** Three empty seats in a triangle: two gaps (green) and one touch (red). */
const Mini3: React.FC<{ x: number; y: number; start: number; work: number }> = ({ x, y, start, work }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pts = [[x - 150, y + 20], [x + 150, y + 20], [x, y + 120]];
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }} width={1920} height={1080}>
      {[[0, 1, OK], [1, 2, OK], [0, 2, RED]].map(([a, b, c], i) => {
        if (f < work) return null;
        const A = pts[a as number], B = pts[b as number];
        return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={c as string} strokeWidth={9} strokeLinecap="round" strokeDasharray={i === 2 ? undefined : '2 16'} />;
      })}
      {pts.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={34 * Math.min(1, p)} fill="rgba(123,97,255,0.15)" stroke={PUR} strokeWidth={8} />)}
    </svg>
  );
};

// ---------- variant ----------
const TF_V: Tf = { cx: 960, cy: 450, s: 1, n: 6 };
const V_NAMES = ['Ann', 'Cal', '?', 'Ben', 'Dee', '?'];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Table tf={TF_V} />
      {V_NAMES.map((n, k) => {
        const p = seatPos(TF_V, k);
        return <Friend key={k} name={n} x={p.x} y={p.y + 8 * Math.sin(f / 9 + k * 1.3)} start={Math.min(k * 3, 12)} />;
      })}
      <Chip x={140} y={420} start={wf(scene, 0, 'six')} color={C.primary} soft size={56}>6 chairs</Chip>
      <Chip x={1330} y={330} start={wf(scene, 1, 'ann')} color={RED} soft size={56}>Ann ✕ Ben</Chip>
      <Chip x={1330} y={450} start={wf(scene, 1, 'cal')} color={RED} soft size={56}>Cal ✕ Dee</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Table tf={TF_P6} />
    {V_NAMES.map((n, k) => {
      const p = seatPos(TF_P6, k);
      return <Friend key={k} name={n} x={p.x} y={p.y} />;
    })}
    <QCard x={720} y={130} w={1160} sz={48} six />
    <Scaled s={0.78} cx={350} top={500}>
      <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
    </Scaled>
  </>
);

// ---------- variant answer ----------
const TF_H: Tf = { cx: 620, cy: 450, s: 0.85, n: 6 };
const TF_HL: Tf = { cx: 480, cy: 430, s: 0.62, n: 6 };
const TF_HR: Tf = { cx: 1440, cy: 430, s: 0.62, n: 6 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const annAt = wf(scene, 0, 'top');
  const glowAt = wf(scene, 0, 'five');
  const apartAt = wf(scene, 0, 'three', 0, 0, 0);
  const benAt = wf(scene, 1, 'wherever');
  const sixAt = wf(scene, 1, 'six');
  const look: SeatFn = (k, ff) => {
    if (k === 0) return L_EMPTY;
    if (ff >= apartAt) return k === 1 || k === 5 ? L_RED : L_GRN;
    if (ff >= glowAt) return glowLook(ff, glowAt);
    return L_EMPTY;
  };
  const p0 = seatPos(TF_H, 0), p2 = seatPos(TF_H, 2);
  const lookL: SeatFn = (k) => (k === 0 || k === 2 ? null : L_EMPTY);
  const lookR: SeatFn = (k) => (k === 0 || k === 3 ? null : L_EMPTY);
  const tL = wf(scene, 2, 'two', 0, 0, 0);
  const tR = wf(scene, 2, 'straight');
  const redL = wf(scene, 2, 'either');
  const cnt = wf(scene, 2, 'two', 0, 0, 1);
  return (
    <>
      <Win from={0} to={L3}>
        <Table tf={TF_H} look={look}
          arcs={[{ a: 0, b: 1, color: RED, start: apartAt }, { a: 5, b: 0, color: RED, start: apartAt + 6 }, { a: 3, b: 4, color: AMB, start: sixAt + 18 }, { a: 4, b: 5, color: AMB, start: sixAt + 30 }]}
          lines={[{ a: 1, b: 3, color: AMB, start: sixAt }, { a: 1, b: 4, color: AMB, start: sixAt + 6 }, { a: 1, b: 5, color: AMB, start: sixAt + 12 }, { a: 3, b: 5, color: AMB, start: sixAt + 24 }]} />
        <Friend name="Ann" x={p0.x} y={p0.y} start={annAt} drop />
        <Friend name="Ben" x={p2.x} y={p2.y} start={benAt} drop />
        <Chip x={RX} y={190} start={glowAt} color={PUR} soft size={56}>5 seats</Chip>
        <Chip x={RX} y={300} start={apartAt} color={OK} soft size={56}>3 don't touch Ann</Chip>
        <EqSplit x={RX} y={405} size={72} parts={[[T`\dfrac{3}{5}`, wf(scene, 0, 'three over five', 0, 0)]]} lastColor={OK} />
        <Chip x={RX} y={600} start={wf(scene, 1, 'four')} color={PUR} soft size={56}>4 seats left</Chip>
        <Chip x={RX} y={705} start={wf(scene, 1, 'six')} color={AMB} soft size={56}>6 pairs</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Table tf={TF_HL} look={lookL} arcs={[{ a: 3, b: 4, color: RED, start: redL }, { a: 4, b: 5, color: RED, start: redL + 6 }]} />
        <Table tf={TF_HR} look={lookR} arcs={[{ a: 1, b: 2, color: RED, start: redL + 12 }, { a: 4, b: 5, color: RED, start: redL + 18 }]} />
        <Friend name="Ann" x={seatPos(TF_HL, 0).x} y={seatPos(TF_HL, 0).y} />
        <Friend name="Ben" x={seatPos(TF_HL, 2).x} y={seatPos(TF_HL, 2).y} start={tL} />
        <Friend name="Ann" x={seatPos(TF_HR, 0).x} y={seatPos(TF_HR, 0).y} />
        <Friend name="Ben" x={seatPos(TF_HR, 3).x} y={seatPos(TF_HR, 3).y} start={tR} />
        <Label x={480} y={700} start={tL} size={52} color={PUR}>2 seats away</Label>
        <Label x={1440} y={700} start={tR} size={52} color={PUR}>straight across</Label>
        <Label x={480} y={765} start={cnt} size={56} color={RED} weight={900}>2 touch</Label>
        <Label x={1440} y={765} start={cnt + 8} size={56} color={RED} weight={900}>2 touch</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Label x={960} y={230} start={L4 + 4} size={56} color={AMB}>Cal and Dee apart</Label>
        <EqSplit x={960} y={320} center size={104} parts={[[T`\dfrac{4}{6}`, wf(scene, 3, 'four')], [T`= \dfrac{2}{3}`, wf(scene, 3, 'which')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={700} y={260} size={104} parts={[
          [T`\dfrac{3}{5}`, wf(scene, 4, 'three')],
          [T`\times`, wf(scene, 4, 'times')],
          [T`\dfrac{2}{3}`, wf(scene, 4, 'two')],
          [T`=`, wf(scene, 4, 'gives')],
          [<Slot key="s" at={wf(scene, 5, 'two')} tex={T`\dfrac{2}{5}`} size={104} />, wf(scene, 4, 'gives', 0, 6)],
        ]} />
        <Confetti x={1450} y={300} start={end} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={160} y={190} w={1600} h={330} start={wf(scene, 0, 'big')} end={L2 + 400} color={C.primary} />
      <Label x={960} y={225} start={wf(scene, 0, 'one')} end={L2 + 400} size={64} weight={900}>One rule at a time,</Label>
      <Label x={960} y={320} start={wf(scene, 0, 'seats')} end={L2 + 400} size={56} color={DK}>given the seats already filled</Label>
      <Label x={960} y={410} start={wf(scene, 0, 'multiply')} end={L2 + 400} size={72} weight={900} color={PUR}>→ multiply the chances</Label>
      <Card x={160} y={640} w={1600} h={190} start={wf(scene, 1, 'no')} end={L2 + 400} color={AMB} />
      <Label x={960} y={665} start={wf(scene, 1, 'seat')} end={L2 + 400} size={60} weight={900}>No rule? Seat that friend first:</Label>
      <Label x={960} y={745} start={wf(scene, 1, 'circle')} end={L2 + 400} size={60} weight={900} color={AMB}>the circle becomes a row</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the meal!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ben': SolBen,
  'sol1-caldee': SolCal,
  'sol1-multiply': SolMul,
  'sol2-row': SolRow,
  'sol2-count': SolCountAll,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the five-seat table, two rival pairs, one grey "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const tf: Tf = { cx: 330, cy: 285, s: 0.82, n: 5 };
  const who = ['Ann', 'Ben', 'Cal', 'Dee', '?'];
  const mid = (a: number, b: number) => {
    const A = seatPos(tf, a), B = seatPos(tf, b);
    const x = (A.x + B.x) / 2, y = (A.y + B.y) / 2;
    const dx = x - tf.cx, dy = y - tf.cy, d = Math.hypot(dx, dy);
    return { x: x + (dx / d) * 18, y: y + (dy / d) * 18 };
  };
  const m1 = mid(0, 1), m2 = mid(2, 3);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who Sits', <span key="w" style={{ color: RED }}>Where?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <div style={{ position: 'absolute', left: 0, top: 20, width: 660, height: 600 }}>
          <Table tf={tf} look={() => null} />
          {who.map((n, k) => {
            const p = seatPos(tf, k);
            return <ThumbChip key={k} name={n} x={p.x} y={p.y} />;
          })}
          {[m1, m2].map((m, i) => (
            <div key={i} style={{ position: 'absolute', left: m.x, top: m.y, transform: 'translate(-50%, -50%)', width: 68, height: 68, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid #fff' }}>✕</div>
          ))}
        </div>
      </div>
    </ThumbFrame>
  );
};
const ThumbChip: React.FC<{ name: string; x: number; y: number }> = ({ name, x, y }) => {
  const col = name === '?' ? GREY : name === 'Ann' || name === 'Ben' ? PUR : AMB;
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', background: col, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 52, fontWeight: 900 }}>{name}</div>;
};

export type { Scene };
void gc;
void rc;
void W;
void Frac3;
void Eq;
void Struck;
