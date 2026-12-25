import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-eleven-times-digit-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

// Word timing is estimated from the character position inside the line (no word-level timestamps for this video).
const toks = (text: string) => text.replace(/<[^>]*>/g, ' ').split(/\s+/).map((w) => w.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9'-]+$/g, '')).filter(Boolean);
const tok = (p: string) => toks(p);
const WS = (s: Scene, i: number): [string, number][] => {
  const ts = toks(s.lines[i].text);
  const total = ts.reduce((n, w) => n + w.length + 1, 0);
  let cum = 0;
  return ts.map((w) => {
    const r: [string, number] = [w, Math.round((cum / total) * s.lines[i].frames * 0.9)];
    cum += w.length + 1;
    return r;
  });
};
/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const ph = tok(phrase);
  let seen = 0;
  for (let k = 0; k + ph.length <= ws.length; k++) {
    if (ph.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally behind a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const ph = tok(after);
    for (let k = 0; k + ph.length <= ws.length; k++) {
      if (ph.every((t, j) => ws[k + j][0] === t)) { cur = k + ph.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return tok(words).map((w) => {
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
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const a_ = vc('a');
const b_ = vc('b');
const c_ = vc('c');
const W = (t: string) => <span>{t}</span>;
const ds = (n: number) => String(n).split('').reduce((x, d) => x + Number(d), 0);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The digit variables: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** A number result chip (green, soft). */
const Num: React.FC<{ x: number; y: number; start: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, start, color = OK, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 66, boxSizing: 'border-box', padding: '0 18px', display: 'flex', alignItems: 'center', background: '#fff', border: `4px solid ${color}`, borderRadius: 16, color, fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, start, color = OK, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 66, height: 66, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1.12, pop(f, start))})` }}>{children}</div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; n?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, n = 11 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, 'three-digit numbers')} are equal to {mk(m2, <>{n} times the sum of their digits</>)}?
    </div>
  );
};
const CHOICES = ['0', '1', '2', '3', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const DigitTile: React.FC<{ x: number; y: number; start: number; text?: string; color?: string; w?: number }> = ({ x, y, start, text = '', color = VIO, w = 150 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 170, boxSizing: 'border-box', borderRadius: 26, background: 'rgba(123,97,255,0.12)', border: `6px solid ${color}`, color, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.05, pop(f, start))})` }}>{text}</div>
  );
};

// ---------- the check table (Solution 1): 11 × s | number | digit sum | needed | short by ----------
const COLS = [40, 270, 495, 740, 960]; // x of each column
const HY = 160;
const TY = 232;
const RH = 60;
const BARW = 14;
const SHOWN = -999;
type RowT = { s: number; a: number; b: number; c: number; d: number; m: number; grey?: boolean; glow?: number; k?: number };
const TRow: React.FC<RowT> = ({ s, a, b, c, d, m, grey = false, glow, k }) => {
  const f = useCurrentFrame();
  const n = 11 * s;
  const sum = ds(n);
  const short = s - sum;
  const y = TY + (k ?? s - 10) * RH;
  const base: React.CSSProperties = { position: 'absolute', top: 0, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, lineHeight: `${RH}px`, height: RH };
  const ink = grey ? MET : C.ink;
  const g = glow !== undefined ? ease(f, glow, 10) : 0;
  const done = short === 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, height: RH, width: 1300 }}>
      {g > 0 && <div style={{ position: 'absolute', left: 20, top: 2, width: 1140, height: RH - 4, borderRadius: 14, background: `rgba(33,196,93,${0.18 * g})`, border: `4px solid rgba(33,196,93,${g})`, boxSizing: 'border-box' }} />}
      <span style={{ ...base, left: COLS[0], color: ink, opacity: ease(f, a, 8) }}>11 × {s}</span>
      <span style={{ ...base, left: COLS[1], color: ink, opacity: ease(f, b, 8) }}>{n}</span>
      <span style={{ ...base, left: COLS[2], color: MET, opacity: ease(f, c, 8) }}>{sum}</span>
      <span style={{ ...base, left: COLS[3], color: ink, opacity: ease(f, d, 8) }}>{s}</span>
      <span style={{ ...base, left: COLS[4], color: done ? OK : RED, opacity: ease(f, m, 8), transform: `scale(${Math.min(1.12, pop(f, m))})`, transformOrigin: '0 50%' }}>{short}</span>
      <div style={{ position: 'absolute', left: COLS[4] + 80, top: 17, height: 26, width: short * BARW * ease(f, m, 14), borderRadius: 13, background: RED, opacity: 0.75 }} />
    </div>
  );
};
const THead: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const hs = ['multiple', 'number', 'digit sum', 'needed', 'short by'];
  return (
    <>
      {hs.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: COLS[i], top: HY, fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, start, 10) }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: 30, top: HY + 64, width: 1180, height: 5, borderRadius: 3, background: C.line, opacity: ease(f, start, 10) }} />
    </>
  );
};
const rowAll = (s: number, fr: number, grey = true, k?: number) => <TRow key={s} s={s} a={fr} b={fr + 3} c={fr + 6} d={fr + 9} m={fr + 12} grey={grey} k={k} />;
const doneRow = (s: number, grey = false, glow?: number, k?: number) => <TRow key={s} s={s} a={SHOWN} b={SHOWN} c={SHOWN} d={SHOWN} m={SHOWN} grey={grey} glow={glow} k={k} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tiles = sq(scene, 0, 'three digits multiply');
  const plusAt = wf(scene, 0, 'add');
  const timesAt = wf(scene, 0, 'multiply', 0, 6);
  const backAt = wf(scene, 0, 'land');
  const dash = 1 - ease(f, backAt, 22);
  return (
    <>
      {[0, 1, 2].map((i) => <DigitTile key={i} x={150 + i * 190} y={470} start={Math.max(0, tiles[0] - 6 + i * 6)} />)}
      <Chip x={800} y={510} start={plusAt} color={VIO} size={60}>add up</Chip>
      <Chip x={1090} y={510} start={timesAt} color={GRN} size={72}>× 11</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 1300 500 C 1300 300, 360 300, 330 450" stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={1800} strokeDashoffset={dash * 1800} />
        <path d="M 330 450 l -22 -34 M 330 450 l 34 -20" stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" opacity={ease(f, backAt + 18, 6)} />
      </svg>
      <Label x={810} y={190} start={backAt + 12} size={120} weight={900} color={AMB}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 2, 'zero one two three nine');
  return (
    <>
      <QCard y={190} w={1800} sz={58} m1={wf(scene, 1, 'three-digit')} m2={wf(scene, 1, 'eleven times')} />
      <ChoiceRow x={300} y={470} size={66} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flow = [['digits', wf(scene, 0, 'add')], ['add', wf(scene, 0, 'up')], ['× 11', wf(scene, 0, 'multiply')], ['same number?', wf(scene, 0, 'land')]] as const;
  const zero = wf(scene, 2, 'zero');
  const other = wf(scene, 2, 'but');
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={318} size={48} />
      <div style={{ position: 'absolute', left: 60, top: 430, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        {flow.map(([t, s], i) => (
          <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            {i > 0 && <span style={{ fontSize: 56, color: MET, fontWeight: 900 }}>→</span>}
            <span style={{ border: `5px solid ${i === 3 ? GRN : VIO}`, color: i === 3 ? GRN : VIO, background: '#fff', borderRadius: 20, padding: '4px 26px', fontSize: 52, fontWeight: 900 }}>{t}</span>
          </div>
        ))}
      </div>
      <Chip x={60} y={530} start={wf(scene, 1, 'hundred')} color={VIO} size={52}>100</Chip>
      <EqSplit x={310} y={535} parts={[[T`1 + 0 + 0 =`, wf(scene, 1, 'its digits')], [T`1`, wf(scene, 1, 'to one', 1)]]} lastColor={GRN} />
      <EqSplit x={790} y={535} parts={[[T`11 \times 1 =`, wf(scene, 1, 'eleven times')], [T`11`, wf(scene, 1, 'is eleven', 1)]]} />
      <EqSplit x={1240} y={535} parts={[[T`11 \ne 100`, wf(scene, 1, 'no match')]]} color={RED} />
      <Tag x={1640} y={542} start={wf(scene, 1, 'match')} color={RED}>✗</Tag>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 300 + i * 190, top: 650, width: 150, height: 110, boxSizing: 'border-box', border: `6px solid ${i === 0 ? RED : GRN}`, borderRadius: 20, background: '#fff', opacity: ease(f, at(scene, 2), 10) }} />
      ))}
      <Label x={375} y={772} start={zero} color={RED} size={48}>not 0</Label>
      <Label x={565} y={772} start={other} color={GRN} size={48}>0 OK</Label>
      <Label x={755} y={772} start={other + 12} color={GRN} size={48}>0 OK</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: range ----------
const Range: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4s = at(scene, 3);
  const p4 = [wf(scene, 3, 'eleven times'), wf(scene, 3, 'twenty-seven')];
  return (
    <>
      <EqSplit x={60} y={200} parts={[[T`\text{number} = 11 \times (\text{digit sum})`, wf(scene, 0, 'eleven times')]]} />
      <Chip x={60} y={300} start={wf(scene, 0, 'a multiple')} color={GRN} soft size={56}>a multiple of 11</Chip>
      <EqSplit x={60} y={430} parts={[[T`\text{digit sum} \le`, wf(scene, 1, 'at most')], [T`9 + 9 + 9 =`, wf(scene, 1, 'nine plus nine plus nine')], [T`27`, wf(scene, 1, 'twenty-seven')]]} lastColor={GRN} />
      <EqSplit x={60} y={560} parts={[[T`11 \times 9 =`, wf(scene, 2, 'eleven times')], [T`99`, wf(scene, 2, 'ninety-nine')]]} />
      <Chip x={620} y={553} start={wf(scene, 2, 'too small')} color={RED} size={52}>too small: 2 digits</Chip>
      <EqSplit x={60} y={680} parts={[[T`\text{digit sum} \ge`, wf(scene, 2, 'at least')], [T`10`, wf(scene, 2, 'ten')]]} lastColor={GRN} />
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, L4s, 8), background: C.bg, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: ease(f, p4[0], 8), transform: `translateY(${(1 - ease(f, p4[0], 10)) * 14}px)` }}><Tex tex={T`11 \times 10`} size={96} /></span>
        <span style={{ opacity: ease(f, p4[0] + 14, 10), fontSize: 90, fontWeight: 900, color: MET }}>…</span>
        <span style={{ opacity: ease(f, p4[1], 8), transform: `translateY(${(1 - ease(f, p4[1])) * 14}px)` }}><Tex tex={T`11 \times 27`} size={96} /></span>
      </div>
      <Label x={960} y={500} start={wf(scene, 3, 'make a list')} color={VIO} size={60}>a list to check, one by one</Label>
    </>
  );
};

// ---------- solution 1: the run ----------
const Run: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const e4 = lineEnd(scene, 3);
  const rows: React.ReactNode[] = [];
  rows.push(<TRow key={10} s={10} a={wf(scene, 0, 'eleven times')} b={wf(scene, 0, 'is one')} c={wf(scene, 0, 'add to')} d={wf(scene, 0, 'we need')} m={wf(scene, 0, 'eight')} />);
  rows.push(<TRow key={11} s={11} a={wf(scene, 1, 'eleven times')} b={wf(scene, 1, 'is one')} c={wf(scene, 1, 'add to')} d={wf(scene, 1, 'we need')} m={wf(scene, 1, 'seven')} />);
  // L4: rows 132 ... 187 roll past in grey, short by 6 ... 1
  const r0 = wf(scene, 3, 'so the gap') + 6;
  for (let s = 12; s <= 17; s++) rows.push(rowAll(s, r0 + (s - 12) * Math.round((e4 - r0 - 20) / 6)));
  // L5: the answer row
  const a5 = wf(scene, 4, 'eleven times');
  rows.push(<TRow key={18} s={18} a={a5} b={wf(scene, 4, 'one hundred')} c={wf(scene, 4, 'is eighteen')} d={wf(scene, 4, 'times eighteen', 1)} m={wf(scene, 4, 'the gap is')} glow={lineEnd(scene, 4)} />);
  const px = 1290;
  return (
    <>
      <THead start={0} />
      {rows}
      {/* L3: from 110 to 121 */}
      <Win from={L3} to={L4}>
        <EqSplit x={px} y={270} parts={[[T`110 \to 121`, L3 + 6]]} size={64} />
        <Chip x={px} y={380} start={wf(scene, 2, 'two digits')} color={VIO} soft size={52}>tens +1, ones +1</Chip>
        <Chip x={px} y={490} start={wf(scene, 2, 'grows by two')} color={GRN} size={52}>digit sum +2</Chip>
        <Chip x={px} y={600} start={wf(scene, 2, 'nothing carries')} color={AMB} soft size={52}>no carry</Chip>
      </Win>
      {/* L4: target +1, gap shrinks */}
      <Win from={L4} to={L5}>
        <Chip x={px} y={300} start={wf(scene, 3, 'target')} color={VIO} size={52}>needed +1</Chip>
        <Chip x={px} y={420} start={wf(scene, 3, 'gap shrinks')} color={RED} soft size={52}>short by −1</Chip>
        <Label x={px} y={540} center={false} start={wf(scene, 3, 'each step')} color={MET} size={48}>8, 7, 6, 5 …</Label>
      </Win>
      <Chime start={lineEnd(scene, 4)} />
      <Chip x={px} y={300} start={wf(scene, 4, 'gap is gone')} color={OK} size={56}>gap = 0</Chip>
    </>
  );
};

// ---------- solution 1: the rest of the list ----------
const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const px = 1290;
  const rows: React.ReactNode[] = [];
  rows.push(<TRow key={19} k={1} s={19} a={wf(scene, 0, 'two hundred', 0, -10)} b={wf(scene, 0, 'two hundred')} c={wf(scene, 0, 'add to')} d={wf(scene, 0, 'we need')} m={wf(scene, 0, 'eight')} />);
  rows.push(<TRow key={20} k={2} s={20} a={wf(scene, 1, 'two hundred', 0, -10)} b={wf(scene, 1, 'two hundred')} c={wf(scene, 1, 'adds to')} d={wf(scene, 1, 'we need')} m={wf(scene, 1, 'sixteen')} />);
  const r0 = at(scene, 2, 0.1);
  const step = Math.round((wf(scene, 2, 'two hundred ninety-seven') - r0 - 20) / 6);
  for (let s = 21; s <= 26; s++) rows.push(rowAll(s, r0 + (s - 21) * step, true, s - 18));
  rows.push(<TRow key={27} k={9} s={27} a={wf(scene, 2, 'two hundred ninety-seven', 0, -8)} b={wf(scene, 2, 'two hundred ninety-seven')} c={wf(scene, 2, 'ninety-seven', 0, 10)} d={wf(scene, 2, 'ninety-seven', 0, 14)} m={wf(scene, 2, 'nine short')} grey />);
  return (
    <>
      <THead start={0} />
      {doneRow(18, true, undefined, 0)}
      {rows}
      <Win from={0} to={at(scene, 2)}>
        <Eq x={px} y={270} start={4} tex={T`198 + 11 = 209`} size={60} end={at(scene, 1)} />
        <Chip x={px} y={380} start={wf(scene, 0, 'carries')} end={at(scene, 1)} color={AMB} size={56}>carry!</Chip>
        <Eq x={px} y={270} start={at(scene, 1)} tex={T`209 + 11 = 220`} size={60} />
        <Chip x={px} y={380} start={wf(scene, 1, 'carry')} color={AMB} size={56}>carry again!</Chip>
      </Win>
      <Chip x={px} y={300} start={wf(scene, 2, 'shrinks')} end={L4} color={RED} soft size={52}>short by −1</Chip>
      <Chip x={px} y={660} start={wf(scene, 2, 'list stops')} color={AMB} size={52}>the list ends</Chip>
      {/* L4: the count, hidden; L5: 1 */}
      <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: ease(f, L4, 8) }} />
      <Card x={300} y={230} w={1320} h={520} start={L4} color={OK} />
      <Label x={960} y={265} start={L4 + 4} size={56} color={C.muted}>numbers that work</Label>
      <Label x={960} y={380} start={L4 + 10} size={200} weight={900} color={MET} end={L5}>?</Label>
      <div style={{ position: 'absolute', left: 960, top: 330, transform: 'translateX(-50%)', fontSize: 230, fontWeight: 900, color: OK, opacity: ease(f, L5 + 2, 8), scale: String(Math.min(1.1, pop(f, L5 + 2))), lineHeight: 1 }}>1</div>
      <ChoiceRow x={410} y={610} size={60} start={L4 + 6} greenAt={wf(scene, 4, "that's")} />
      <Confetti x={960} y={330} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: place value ----------
const TileRow: React.FC<{ start: number[] }> = ({ start }) => {
  const f = useCurrentFrame();
  const L = ['a', 'b', 'c'];
  const P = ['hundreds', 'tens', 'ones'];
  return (
    <>
      {L.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 30 + i * 215, top: 250, width: 180, textAlign: 'center', transform: `scale(${Math.min(1, pop(f, start[i]))})`, opacity: ease(f, start[i], 6) }}>
          <div style={{ width: 180, height: 200, boxSizing: 'border-box', borderRadius: 26, background: 'rgba(123,97,255,0.16)', border: `6px solid ${VIO}`, color: VIO, fontStyle: 'italic', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
          <div style={{ marginTop: 14, fontSize: 48, fontWeight: 800, color: C.muted }}>{P[i]}</div>
        </div>
      ))}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4x = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const letters = sq(scene, 0, 'a b c', 'digits');
  const X = 740;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tiles = (vals: string[], labels: string[], at0: number, y: number, col: string) =>
    vals.map((v, i) => (
      <div key={i}>
        <DigitTile x={500 + i * 230} y={y} start={at0 + i * 8} text={v} color={col} />
        <Label x={575 + i * 230} y={y + 182} start={at0 + i * 8 + 6} size={48} color={VIO}>{labels[i]}</Label>
      </div>
    ));
  return (
    <>
      <Win from={0} to={L7}>
        <TileRow start={letters} />
        <EqSplit x={X} y={190} end={L4x} parts={[[T`\text{number} =`, w(1, 'the number')], [T`100${a_}`, w(1, 'hundred')], [T`+\,10${b_}`, w(1, 'plus ten')], [T`+\,${c_}`, w(1, 'plus c', 0, 0, 0)]]} />
        <EqSplit x={X} y={290} end={L4x} parts={[[T`\text{digit sum} =`, w(1, 'digit sum')], [T`${a_}`, w(1, 'a plus', 0, 0, 1)], [T`+\,${b_}`, w(1, 'plus b', 0, 0, 0)], [T`+\,${c_}`, w(1, 'plus c', 0, 0, 1)]]} />
        <EqSplit x={X} y={400} parts={[[T`100${a_} + 10${b_} + ${c_} =`, w(2, 'one hundred')], [T`11${a_}`, w(2, 'eleven a')], [T`+\,11${b_}`, w(2, 'plus eleven', 0, 0, 0)], [T`+\,11${c_}`, w(2, 'plus eleven', 0, 0, 1)]]} size={54} />
        <EqSplit x={X} y={485} size={46} parts={[[T`100${a_} - 11${a_} =`, w(3, 'move')], [T`(11${b_} - 10${b_}) + (11${c_} - ${c_})`, w(3, 'like')]]} color={MET} />
        <EqSplit x={X} y={570} parts={[[T`89${a_}`, w(3, 'eighty-nine')], [T`=`, w(3, 'equals')], [T`${b_} + 10${c_}`, w(3, 'b plus')]]} lastColor={OK} />
        <div style={{ position: 'absolute', left: X - 24, top: 558, width: 560, height: 98, border: `6px solid ${OK}`, borderRadius: 22, opacity: ease(f, w(3, 'b plus'), 12) }} />
        <EqSplit x={X} y={675} parts={[[T`${b_} + 10${c_} \le`, w(4, 'at most')], [T`9 + 90 =`, w(4, 'nine plus ninety')], [T`99`, w(4, 'ninety-nine', 0, 2)]]} lastColor={OK} />
        <EqSplit x={X} y={765} parts={[[T`89 \times 2 = 178`, w(5, 'one hundred seventy-eight', 0, -4)]]} color={RED} />
        <Tag x={X + 520} y={773} start={w(5, 'too big')} color={RED}>✗</Tag>
        <EqSplit x={X + 650} y={765} parts={[[T`\Rightarrow ${a_} = 1`, w(5, 'a is')]]} lastColor={OK} />
      </Win>
      <Win from={L7} to={L8}>
        <EqSplit x={60} y={190} parts={[[T`10${c_} + ${b_} = 89`, L7 + 4]]} lastColor={OK} />
        {tiles(['8', '9'], ['c', 'b'], w(6, 'tens'), 330, OK)}
      </Win>
      <Win from={L8} to={INF}>
        {tiles(['1', '9', '8'], ['a', 'b', 'c'], L8 + 4, 260, OK)}
        <EqSplit x={1260} y={290} parts={[[T`=\ 198`, w(7, 'one hundred', 0, 0)]]} lastColor={OK} size={80} />
        <Label x={960} y={600} start={w(7, 'long')} size={60} weight={900} color={GRN}>a long list? one equation does it</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const nine = [110, 121, 132, 143, 154, 165, 176, 187, 198];
  const n0 = wf(scene, 4, 'multiples');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A · 0', wf(scene, 0, 'zero'), L1)}
      {hdr('C · 2', wf(scene, 1, 'two'), L3)}
      {hdr('D · 3', wf(scene, 3, 'three'), L4)}
      {hdr('E · 9', wf(scene, 4, 'nine'), INF)}
      {/* A: gave up early */}
      <Num x={150} y={330} start={wf(scene, 0, 'after')} end={L1} color={RED}>110 ✗</Num>
      <Num x={430} y={330} start={wf(scene, 0, 'first')} end={L1} color={RED}>121 ✗</Num>
      <Num x={710} y={330} start={wf(scene, 0, 'few')} end={L1} color={RED}>132 ✗</Num>
      <Chip x={150} y={470} start={wf(scene, 0, 'misses')} end={L1} color={RED} size={56}>stopped here</Chip>
      {/* C: 198 and 297 */}
      <Num x={150} y={310} start={L1} end={L3} color={OK}>198</Num>
      <Num x={750} y={310} start={wf(scene, 1, 'ninety-seven')} end={L3} color={RED}>297</Num>
      <EqSplit x={150} y={420} end={L3} parts={[[T`1 + 9 + 8 =`, wf(scene, 1, 'eighteen', 0, -30)], [T`18`, wf(scene, 1, 'eighteen')]]} lastColor={OK} />
      <EqSplit x={750} y={420} end={L3} parts={[[T`2 + 9 + 7 =`, wf(scene, 1, 'eighteen', 0, -30)], [T`18`, wf(scene, 1, 'eighteen')]]} lastColor={OK} />
      <EqSplit x={150} y={560} end={L3} parts={[[T`11 \times 18 =`, wf(scene, 2, 'eleven times')], [T`198`, wf(scene, 2, 'one hundred ninety-eight')]]} lastColor={OK} />
      <Strike x={740} y={348} w={158} start={wf(scene, 2, 'not')} end={L3} />
      <Chip x={150} y={680} start={wf(scene, 2, 'not')} end={L3} color={RED} size={52}>297 is not 11 × 18</Chip>
      {/* D: one pair */}
      <EqSplit x={150} y={320} end={L4} parts={[[T`${a_} = 1`, wf(scene, 3, 'must be one')]]} />
      <EqSplit x={150} y={430} end={L4} parts={[[T`(${b_}, ${c_}) = (9, 8)`, wf(scene, 3, 'one pair')]]} lastColor={OK} />
      <Chip x={150} y={560} start={wf(scene, 3, 'only one pair')} end={L4} color={AMB} soft size={52}>only 1 pair fits</Chip>
      {/* E: nine multiples, eight fail */}
      <div style={{ position: 'absolute', left: 150, top: 300, width: 1500, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        {nine.map((n, i) => {
          const last = n === 198;
          const s0 = n0 + i * 10;
          const bad = !last && f >= L5 + 6 + i * 6;
          return (
            <div key={n} style={{ border: `4px solid ${bad ? MET : last && f >= L5 + 60 ? OK : VIO}`, borderRadius: 16, padding: '4px 20px', fontSize: 52, fontWeight: 900, color: bad ? MET : C.ink, background: '#fff', opacity: ease(f, s0, 8), whiteSpace: 'nowrap' }}>
              {n}{bad ? ' ✗' : ''}
            </div>
          );
        })}
      </div>
      <Chip x={150} y={560} start={wf(scene, 5, 'eight')} color={RED} size={56}>8 of the 9 fail</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={60} y={300} w={1800} sz={60} n={13} m1={wf(scene, 0, 'three-digit')} m2={wf(scene, 0, 'thirteen')} />
    <Chip x={960} y={600} center start={wf(scene, 0, 'thirteen')} color={VIO} soft size={80}>13 × (digit sum)</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={290} w={1240} sz={52} n={13} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={60} y={190} parts={[[T`100${a_} + 10${b_} + ${c_} =`, w(0, 'one hundred')], [T`13\,(${a_} + ${b_} + ${c_})`, w(0, 'thirteen')]]} size={58} />
        <EqSplit x={60} y={300} size={46} parts={[[T`100${a_} - 13${a_} =`, w(1, 'gives')], [T`(13${b_} - 10${b_}) + (13${c_} - ${c_})`, w(1, 'gives')]]} color={MET} />
        <EqSplit x={60} y={400} parts={[[T`87${a_}`, w(1, 'eighty-seven')], [T`=`, w(1, 'equals')], [T`3${b_}`, w(1, 'three b')], [T`+\,12${c_}`, w(1, 'twelve')]]} />
        <EqSplit x={60} y={500} parts={[[T`29${a_}`, w(1, 'twenty-nine')], [T`=`, w(1, 'equals', 0, 0, 1)], [T`${b_} + 4${c_}`, w(1, 'b plus', 0, 0, 1)]]} lastColor={OK} />
        <Chip x={1180} y={410} start={w(1, 'divide')} color={VIO} soft size={56}>÷ 3</Chip>
        <EqSplit x={60} y={610} parts={[[T`${b_} + 4${c_} \le`, w(2, 'at most')], [T`9 + 36 =`, w(2, 'nine plus')], [T`45`, w(2, 'forty-five')]]} />
        <EqSplit x={60} y={720} parts={[[T`${a_} = 1:\ ${b_} + 4${c_} = 29`, w(2, 'a is one', 2)]]} lastColor={OK} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={60} y={190} parts={[[T`${a_} = 1:\ ${b_} + 4${c_} = 29`, L4 + 2]]} size={54} />
        <EqSplit x={60} y={290} parts={[[T`${c_} \le 4 \Rightarrow ${b_} \ge 13`, w(3, 'four or less')]]} size={54} color={MET} />
        <Tag x={800} y={296} start={w(3, 'thirteen or more')} color={RED}>✗</Tag>
        <EqSplit x={960} y={290} parts={[[T`${c_} \ge 8 \Rightarrow 4${c_} \ge 32`, w(3, 'eight or more')]]} size={54} color={MET} />
        <Tag x={1670} y={296} start={w(3, 'too big')} color={RED}>✗</Tag>
        {[['5', '9', '195', 'five'], ['6', '5', '156', 'six'], ['7', '1', '117', 'seven']].map(([c, b, n], i) => (
          <div key={n}>
            <EqSplit x={60} y={420 + i * 105} parts={[[T`${c_} = ${c},\ ${b_} = ${b}`, w(4, c === '5' ? 'five' : c === '6' ? 'six' : 'seven')]]} size={56} />
            <Num x={640} y={425 + i * 105} start={w(4, ['ninety-five', 'fifty-six', 'seventeen'][i])} color={OK}>{n}</Num>
          </div>
        ))}
        <Badge x={1500} y={640} value="3" start={at(scene, 5)} />
        <Confetti x={1500} y={640} start={end} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const steps: [string, string, number][] = [
    ['1', 'Place value', wf(scene, 0, 'place')],
    ['2', 'Pull like terms together', wf(scene, 0, 'pull')],
    ['3', 'See which digits fit', wf(scene, 0, 'see')],
  ];
  return (
    <>
      {steps.map(([n, t, s], i) => (
        <div key={n} style={{ position: 'absolute', left: 300, top: 200 + i * 130, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', opacity: ease(f, s, 8) * (1 - ease(f, L2 + 380, 8)), transform: `translateY(${(1 - ease(f, s, 12)) * 16}px)` }}>
          <div style={{ width: 84, height: 84, borderRadius: '50%', background: [GRN, VIO, AMB][i], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
          <span style={{ fontSize: 72, fontWeight: 900 }}>{t}</span>
        </div>
      ))}
      <Eq x={960} y={640} center start={wf(scene, 0, 'together')} end={L2 + 380} tex={T`89${a_} = ${b_} + 10${c_}`} size={72} />
      <SignOff start={at(scene, 1, 0.1)} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-range': Range,
  'sol1-run': Run,
  'sol1-rest': Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three "?" tiles, add and × 11 on a loop arrow. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Does It Come', <span key="u" style={{ color: RED }}>Back?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 560 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 30 + i * 215, top: 300, width: 190, height: 220, boxSizing: 'border-box', borderRadius: 28, background: 'rgba(123,97,255,0.14)', border: `8px solid ${VIO}`, color: VIO, fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={700} height={560}>
        <path d="M 110 290 C 110 60, 600 60, 600 290" stroke={AMB} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M 110 290 l -22 -40 M 110 290 l 40 -22" stroke={AMB} strokeWidth={14} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 440, top: 70, background: VIO, color: '#fff', borderRadius: 28, padding: '2px 26px', fontSize: 72, fontWeight: 900 }}>add</div>
      <div style={{ position: 'absolute', left: 120, top: 70, background: GRN, color: '#fff', borderRadius: 28, padding: '2px 26px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap' }}>× 11</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
