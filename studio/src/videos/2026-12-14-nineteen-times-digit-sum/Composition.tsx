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

export const SLUG = '2026-12-14-nineteen-times-digit-sum';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `skip` = which word of the phrase, `nth` = which occurrence. */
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
/** Frames of a run of spoken words in order, optionally behind a phrase. */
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

// ---------- the hotel door ----------
const Door: React.FC<{ x: number; y: number; scale: number; plate?: number }> = ({ x, y, scale, plate = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 300, height: 520, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
    <div style={{ position: 'absolute', inset: 0, background: '#b9855a', border: '12px solid #8a5a36', borderRadius: 24, boxShadow: '0 10px 30px rgba(30,40,80,0.2)' }} />
    <div style={{ position: 'absolute', left: 40, top: 220, width: 220, height: 110, background: '#c99a6e', border: '6px solid #8a5a36', borderRadius: 12 }} />
    <div style={{ position: 'absolute', left: 40, top: 360, width: 220, height: 110, background: '#c99a6e', border: '6px solid #8a5a36', borderRadius: 12 }} />
    <div style={{ position: 'absolute', left: 36, top: 56, width: 228, height: 120, background: '#ecc86a', border: '8px solid #b8892a', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: '#6b4a00', letterSpacing: 2, whiteSpace: 'nowrap' }}>
      <span style={{ opacity: plate }}>? ? ?</span>
    </div>
    <div style={{ position: 'absolute', left: 236, top: 270, width: 34, height: 34, borderRadius: '50%', background: '#ecc86a', border: '5px solid #b8892a' }} />
  </div>
);
const Suitcase: React.FC = () => (
  <div style={{ position: 'relative', width: 56, height: 44, background: AMB, borderRadius: 8, marginTop: 10 }}>
    <div style={{ position: 'absolute', left: 16, top: -14, width: 24, height: 16, border: `5px solid ${AMB}`, borderBottom: 'none', borderRadius: '8px 8px 0 0', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 18, height: 6, background: 'rgba(0,0,0,0.18)' }} />
  </div>
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; n?: number; text?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, n = 19, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {text ?? <>How many {mk(m1, 'three-digit numbers')} are equal to {mk(m2, <>{n} times the sum of their own digits</>)}?</>}
    </div>
  );
};
const CHOICES = ['5', '9', '10', '11', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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

// ---------- the check table (Solution 1) ----------
const TX = [40, 1000];
const TY = 205;
const RH = 56;
type RowT = { s: number; a: number; b: number; c: number; d: number; m: number; tag?: [string, number, string?, number?]; grey?: boolean; glow?: number };
const SHOWN = -999;
const TRow: React.FC<RowT> = ({ s, a, b, c, d, m, tag, grey = false, glow }) => {
  const f = useCurrentFrame();
  const n = 19 * s;
  const sum = ds(n);
  const good = sum === s;
  const col = s <= 16 ? 0 : 1;
  const k = s <= 16 ? s - 6 : s - 17;
  const x = TX[col];
  const y = TY + k * RH;
  const base: React.CSSProperties = { display: 'inline-block', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, lineHeight: `${RH}px`, height: RH };
  const ink = grey ? MET : C.ink;
  const g = glow !== undefined ? ease(f, glow, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: RH, whiteSpace: 'nowrap' }}>
      {g > 0 && <div style={{ position: 'absolute', left: -14, top: 2, width: 770, height: RH - 4, borderRadius: 14, background: `rgba(33,196,93,${0.18 * g})`, border: `4px solid rgba(33,196,93,${g})`, boxSizing: 'border-box' }} />}
      <span style={{ ...base, position: 'relative', width: 185, color: ink, opacity: ease(f, a, 8) }}>19 × {s}</span>
      <span style={{ ...base, position: 'relative', width: 150, color: ink, opacity: ease(f, b, 8) }}>= {n}</span>
      <span style={{ ...base, position: 'relative', width: 235, color: MET, opacity: ease(f, c, 8) }}>{String(n).split('').join(' + ')}</span>
      <span style={{ ...base, position: 'relative', width: 120, color: good ? OK : MET, opacity: ease(f, d, 8) }}>= {sum}</span>
      <span style={{ ...base, position: 'relative', width: 60, color: good ? OK : RED, opacity: ease(f, m, 6), transform: `scale(${Math.min(1.15, pop(f, m))})` }}>{good ? '✓' : '✗'}</span>
      {tag && (
        <span style={{ ...base, position: 'relative', color: tag[2] ?? RED, opacity: ease(f, tag[1], 8) * (tag[3] !== undefined ? 1 - ease(f, tag[3] - 6, 6) : 1), transform: `scale(${Math.min(1.1, pop(f, tag[1]))})`, transformOrigin: '0 50%' }}>
          {tag[0]}
        </span>
      )}
    </div>
  );
};
const rowFrames = (a: number): Pick<RowT, 'a' | 'b' | 'c' | 'd' | 'm'> => ({ a, b: a + 8, c: a + 18, d: a + 28, m: a + 36 });
const doneRows = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => <TRow key={from + i} s={from + i} a={SHOWN} b={SHOWN} c={SHOWN} d={SHOWN} m={SHOWN} />);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipAt = wf(scene, 0, 'nineteen');
  const nameAt = wf(scene, 0, "paloma's");
  return (
    <>
      <Door x={260} y={190} scale={1} />
      <div style={{ position: 'absolute', left: 660, top: 280, opacity: ease(f, chipAt, 10), transform: `scale(${0.92 + 0.08 * ease(f, chipAt, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 28, padding: '10px 36px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        room = <span style={{ color: GRN }}>19</span> × (sum of its digits)
      </div>
      <div style={{ position: 'absolute', left: 660, top: 480, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, nameAt, 10), transform: `translateY(${(1 - ease(f, nameAt, 12)) * 16}px)`, background: '#fff', border: `4px solid ${AMB}`, borderRadius: 999, padding: '6px 34px 6px 28px', fontSize: 54, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
        <Suitcase /> Paloma
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 2, 'five nine ten eleven twelve');
  return (
    <>
      <Door x={260 - 200 * k} y={190 - 70 * k} scale={1 - 0.62 * k} plate={1 - k} />
      <div style={{ position: 'absolute', left: 660 - 440 * k, top: 280 - 110 * k, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.line}`, borderRadius: 28, padding: '6px 30px', fontSize: 64 - 12 * k, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        room = <span style={{ color: GRN }}>19</span> × (sum of its digits)
      </div>
      <QCard y={340} w={1800} sz={54} m1={wf(scene, 1, 'three-digit')} m2={wf(scene, 1, 'nineteen times')} />
      <ChoiceRow x={120} y={600} size={60} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flow = [['digits', wf(scene, 0, 'add')], ['add', wf(scene, 0, 'up')], ['× 19', wf(scene, 0, 'multiply')], ['same number?', wf(scene, 0, 'land')]] as const;
  const zero = wf(scene, 2, 'zero');
  const other = wf(scene, 2, 'but');
  return (
    <>
      <QCard w={1800} sz={48} y={130} m1={INF} m2={INF} />
      <ChoiceRow x={60} y={318} size={48} />
      {/* L1: the flow */}
      <div style={{ position: 'absolute', left: 60, top: 430, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        {flow.map(([t, s], i) => (
          <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            {i > 0 && <span style={{ fontSize: 56, color: MET, fontWeight: 900 }}>→</span>}
            <span style={{ border: `5px solid ${i === 3 ? GRN : VIO}`, color: i === 3 ? GRN : VIO, background: '#fff', borderRadius: 20, padding: '4px 26px', fontSize: 52, fontWeight: 900 }}>{t}</span>
          </div>
        ))}
      </div>
      {/* L2: try 100 */}
      <Chip x={60} y={530} start={wf(scene, 1, 'hundred')} color={VIO} size={52}>100</Chip>
      <EqSplit x={310} y={535} parts={[[T`1 + 0 + 0 =`, wf(scene, 1, 'its digits')], [T`1`, wf(scene, 1, 'to one', 1)]]} lastColor={GRN} />
      <EqSplit x={790} y={535} parts={[[T`19 \times 1 =`, wf(scene, 1, 'nineteen times')], [T`19`, wf(scene, 1, 'is nineteen', 1)]]} />
      <EqSplit x={1240} y={535} parts={[[T`19 \ne 100`, wf(scene, 1, 'no match')]]} color={RED} />
      <Tag x={1640} y={542} start={wf(scene, 1, 'match')} color={RED}>✗</Tag>
      {/* L3: the three slots */}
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
  const p4 = [wf(scene, 3, 'nineteen times'), wf(scene, 3, 'twenty-seven')];
  return (
    <>
      <EqSplit x={60} y={200} parts={[[T`\text{number} = 19 \times (\text{digit sum})`, wf(scene, 0, 'nineteen times')]]} />
      <Chip x={60} y={300} start={wf(scene, 0, 'a multiple')} color={GRN} soft size={56}>a multiple of 19</Chip>
      <EqSplit x={60} y={430} parts={[[T`\text{digit sum} \le`, wf(scene, 1, 'at most')], [T`9 + 9 + 9 =`, wf(scene, 1, 'nine plus nine plus nine')], [T`27`, wf(scene, 1, 'twenty-seven')]]} lastColor={GRN} />
      <EqSplit x={60} y={560} parts={[[T`19 \times 5 =`, wf(scene, 2, 'nineteen times')], [T`95`, wf(scene, 2, 'ninety-five')]]} />
      <Chip x={620} y={553} start={wf(scene, 2, 'too small')} color={RED} size={52}>too small: 2 digits</Chip>
      <EqSplit x={60} y={680} parts={[[T`\text{digit sum} \ge`, wf(scene, 2, 'at least')], [T`6`, wf(scene, 2, 'six')]]} lastColor={GRN} />
      {/* L4: the range */}
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, L4s, 8), background: C.bg, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: ease(f, p4[0], 8), transform: `translateY(${(1 - ease(f, p4[0], 10)) * 14}px)` }}><Tex tex={T`19 \times 6`} size={96} /></span>
        <span style={{ opacity: ease(f, p4[0] + 14, 10), fontSize: 90, fontWeight: 900, color: MET }}>…</span>
        <span style={{ opacity: ease(f, p4[1], 8), transform: `translateY(${(1 - ease(f, p4[1]) ) * 14}px)` }}><Tex tex={T`19 \times 27`} size={96} /></span>
      </div>
      <Label x={960} y={500} start={wf(scene, 3, 'make a list')} color={VIO} size={60}>a list to check, one by one</Label>
    </>
  );
};

// ---------- solution 1: the run ----------
const Run: SceneComponent = ({ scene }) => {
  const L2s = wf(scene, 1, 'match', 0);
  const r1 = rowFrames(0);
  const nums2 = sq(scene, 1, 'thirty-three fifty-two seventy-one ninety');
  const nums3 = sq(scene, 2, 'nine twenty-eight forty-seven sixty-six eighty-five');
  const rows: React.ReactNode[] = [];
  // line 1: s = 6
  rows.push(<TRow key={6} s={6} a={0} b={wf(scene, 0, 'fourteen') - 4} c={wf(scene, 0, 'one plus one')} d={wf(scene, 0, 'is six', 1)} m={wf(scene, 0, 'a match', 0)} />);
  // line 2: s = 7..10, each with its number; check marks on "match"
  nums2.forEach((fr, i) => {
    const s = 7 + i;
    rows.push(<TRow key={s} s={s} a={fr - 22} b={fr - 4} c={fr + 10} d={fr + 22} m={L2s + i * 6} />);
  });
  // line 3: s = 11..15
  nums3.forEach((fr, i) => {
    const s = 11 + i;
    const nxt = nums3[i + 1] ?? fr + 40;
    rows.push(<TRow key={s} s={s} a={fr - 16} b={fr - 2} c={fr + 10} d={Math.min(fr + 22, nxt - 4)} m={Math.min(fr + 30, nxt - 2)} />);
  });
  const ten = wf(scene, 3, 'ten');
  void r1;
  return (
    <>
      {rows}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M 800 ${TY + 6} L 822 ${TY + 6} L 822 ${TY + 10 * RH - 6} L 800 ${TY + 10 * RH - 6}`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(useCurrentFrame(), ten, 14)} />
      </svg>
      <Label x={860} y={TY + 3.5 * RH} center={false} start={wf(scene, 3, 'in a row')} color={GRN} size={72} weight={900} w={640}>10 in a row</Label>
      <Label x={860} y={TY + 6 * RH} center={false} start={wf(scene, 3, 'from nineteen')} color={MET} size={48}>19 × 6 up to 19 × 15</Label>
    </>
  );
};

// ---------- solution 1: the break ----------
const Wave: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = 14;
  let d = `M ${x} ${y}`;
  for (let i = 0; i < n; i++) d += ` q ${w / n / 2} ${i % 2 ? 12 : -12} ${w / n} 0`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={d} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={w * 1.3} strokeDashoffset={(1 - ease(f, start, 18)) * w * 1.3} />
    </svg>
  );
};
const Break: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  // L6: check marks glow one by one
  const base = at(scene, 5);
  const glowRows = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 21];
  const ids = glowRows.map((s, i) => [s, base + 20 + i * 10] as const);
  const rows: React.ReactNode[] = [];
  rows.push(
    <TRow key={16} s={16} a={wf(scene, 0, 'nineteen times')} b={wf(scene, 0, 'three hundred four')} c={wf(scene, 0, 'its digits')} d={wf(scene, 0, 'seven')} m={wf(scene, 0, 'not sixteen')} tag={['needs 16', wf(scene, 0, 'not sixteen', 1), RED, L3]} />,
  );
  const f3 = sq(scene, 2, 'twenty-three forty-two sixty-one eighty');
  const short = wf(scene, 2, 'nine short');
  f3.forEach((fr, i) => {
    rows.push(<TRow key={17 + i} s={17 + i} a={fr - 6} b={fr - 2} c={fr + 8} d={fr + 18} m={short + i * 6} grey tag={['−9', short + i * 6, RED]} />);
  });
  rows.push(
    <TRow key={21} s={21} a={wf(scene, 3, 'nineteen times')} b={wf(scene, 3, 'three hundred ninety-nine')} c={wf(scene, 3, 'three plus nine')} d={wf(scene, 3, 'is twenty-one')} m={wf(scene, 3, 'a match')} glow={ids[10][1]} />,
  );
  const rest = wf(scene, 4, 'the rest');
  for (let s = 22; s <= 27; s++) {
    const i = s - 22;
    rows.push(<TRow key={s} s={s} a={rest + i * 7} b={rest + i * 7 + 4} c={rest + i * 7 + 8} d={rest + i * 7 + 12} m={rest + i * 7 + 14} grey tag={s === 27 ? ['last', wf(scene, 4, 'five hundred thirteen'), AMB] : undefined} />);
  }
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const g = ids.find(([s]) => s === 6 + i);
        return <TRow key={6 + i} s={6 + i} a={SHOWN} b={SHOWN} c={SHOWN} d={SHOWN} m={SHOWN} glow={g ? g[1] : undefined} />;
      })}
      {rows}
      <Wave x={50} y={TY + 11 * RH + 4} w={680} start={wf(scene, 1, 'broken')} />
      <Chip x={1250} y={TY + 140} start={wf(scene, 1, "don't")} end={L3} color={AMB} size={72}>Keep going!</Chip>
      {/* L7: the answer */}
      <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: ease(f, L7, 8) }} />
      <Card x={300} y={230} w={1320} h={520} start={L7} color={OK} />
      <Label x={960} y={265} start={L7 + 4} size={56} color={C.muted}>numbers that work</Label>
      <div style={{ position: 'absolute', left: 960, top: 330, transform: 'translateX(-50%)', fontSize: 230, fontWeight: 900, color: OK, opacity: ease(f, L7 + 2, 8), scale: String(Math.min(1.1, pop(f, L7 + 2))), lineHeight: 1 }}>11</div>
      <ChoiceRow x={410} y={610} size={60} start={L7 + 6} greenAt={wf(scene, 6, "that's")} />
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
  const L6 = at(scene, 5), L11 = at(scene, 10);
  const f = useCurrentFrame();
  const letters = sq(scene, 0, 'a b c', 'digits');
  const X = 740;
  const b9a = wf(scene, 4, 'nine', 0, 0, 1);
  const spot = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const cs = (i: number, fr: number[], x0: number, y: number, vals: string[], col = OK) =>
    vals.map((v, k) => <Num key={i + v} x={x0 + k * 148} y={y} start={fr[k]} color={col} end={L11}>{v}</Num>);
  const c1 = [174, 182, 190, 198, 206].map((x) => scene.lines[6].from + x);
    const y1 = 485, y2 = 600, y3 = 760;
  const [c2a, c2b] = sq(scene, 7, 'five nine', 'runs from');
  const c2f = [0, 1, 2, 3, 4].map((k) => Math.round(c2a + (k * (c2b - c2a)) / 4));
  const brk = wf(scene, 9, 'run of ten');
  return (
    <>
      {/* L1-L5: tiles and equations */}
      <Win from={0} to={L6}>
        <TileRow start={letters} />
        <EqSplit x={X} y={190} parts={[[T`\text{number} =`, spot(1, 'the number')], [T`100${a_}`, wf(scene, 1, 'hundred')], [T`+\,10${b_}`, wf(scene, 1, 'plus ten')], [T`+\,${c_}`, wf(scene, 1, 'plus c', 0, 0, 0)]]} />
        <EqSplit x={X} y={290} parts={[[T`\text{digit sum} =`, wf(scene, 1, 'digit sum')], [T`${a_}`, wf(scene, 1, 'a plus', 0, 0, 1)], [T`+\,${b_}`, wf(scene, 1, 'plus b', 0, 0, 0)], [T`+\,${c_}`, wf(scene, 1, 'plus c', 0, 0, 1)]]} />
        <EqSplit x={X} y={405} parts={[[T`100${a_} + 10${b_} + ${c_} =`, wf(scene, 2, 'one hundred')], [T`19${a_}`, wf(scene, 2, 'nineteen')], [T`+\,19${b_}`, wf(scene, 2, 'plus nineteen', 0, 0, 0)], [T`+\,19${c_}`, wf(scene, 2, 'plus nineteen', 0, 0, 1)]]} size={54} />
        <EqSplit x={X} y={515} parts={[[T`81${a_}`, wf(scene, 3, 'eighty-one')], [T`=`, wf(scene, 3, 'equals')], [T`9${b_}`, wf(scene, 3, 'nine')], [T`+\,18${c_}`, wf(scene, 3, 'eighteen')]]} />
        <EqSplit x={X} y={625} parts={[[T`9${a_} =`, b9a], [T`${b_} + 2${c_}`, wf(scene, 4, 'b plus')]]} lastColor={OK} />
        <div style={{ position: 'absolute', left: X - 24, top: 612, width: 620, height: 98, border: `6px solid ${OK}`, borderRadius: 22, opacity: ease(f, wf(scene, 4, 'b plus'), 12) }} />
        <Chip x={1450} y={522} start={wf(scene, 4, 'divide')} color={VIO} soft size={56}>÷ 9</Chip>
      </Win>
      {/* L6-L10: the case table (the boxed row stays on top) */}
      <Win from={L6} to={INF}>
        <EqSplit x={60} y={175} parts={[[T`9${a_} = ${b_} + 2${c_}`, L6 + 2]]} lastColor={OK} end={INF} />
        <div style={{ position: 'absolute', left: 36, top: 163, width: 500, height: 98, border: `6px solid ${OK}`, borderRadius: 22 }} />
      </Win>
      <Win from={L6} to={L11}>
        <EqSplit x={60} y={290} parts={[[T`${b_} + 2${c_} \le`, wf(scene, 5, 'at most')], [T`9 + 18 =`, wf(scene, 5, 'nine plus eighteen')], [T`27`, wf(scene, 5, 'twenty-seven')]]} />
        <EqSplit x={1130} y={290} parts={[[T`\Rightarrow ${a_} \le 3`, wf(scene, 5, 'a is')]]} />
        {['1', '2', '3'].map((v, i) => (
          <Chip key={v} x={560 + i * 270} y={378} start={wf(scene, 5, ['one', 'two', 'three'][i], 0, 0, 0)} color={VIO} soft size={56}>
            <Tex tex={T`${a_} = ${v}`} size={56} color={VIO} />
          </Chip>
        ))}
        {/* a = 1 */}
        <EqSplit x={60} y={y1} parts={[[T`${a_} = 1:`, spot(6, 'a is one', 2)], [T`${b_} + 2${c_} = 9`, wf(scene, 6, 'b plus')]]} size={54} />
        <EqSplit x={1450} y={y1 + 62} parts={[[T`2${c_} \le 9 \Rightarrow ${c_} \le 4`, wf(scene, 6, 'zero to four')]]} size={48} color={MET} end={at(scene, 7)} />
        {cs(6, c1, 650, y1 - 2, ['190', '171', '152', '133', '114'])}
        <Tag x={1384} y={y1 - 2} start={wf(scene, 6, 'five numbers', 0)} color={OK}>5</Tag>
        {/* a = 2 */}
        <EqSplit x={60} y={y2} parts={[[T`${a_} = 2:`, spot(7, 'a is two', 2)], [T`${b_} + 2${c_} = 18`, wf(scene, 7, 'b plus')]]} size={54} />
        <EqSplit x={100} y={y2 + 78} parts={[[T`${b_} \le 9 \Rightarrow ${c_} \ge 5`, wf(scene, 7, 'since')]]} size={56} color={MET} />
        {cs(7, c2f, 650, y2 - 2, ['285', '266', '247', '228', '209'])}
        <Tag x={1384} y={y2 - 2} start={wf(scene, 7, 'more')} color={OK}>5</Tag>
        {/* a = 3 */}
        <EqSplit x={60} y={y3} parts={[[T`${a_} = 3:`, spot(8, 'a is three', 2)], [T`${b_} + 2${c_} = 27`, wf(scene, 8, 'twenty-seven')]]} size={54} />
        <EqSplit x={700} y={y3} parts={[[T`${b_} = ${c_} = 9`, wf(scene, 8, 'nines')]]} size={56} />
        <Num x={1010} y={y3 - 2} start={wf(scene, 8, 'ninety-nine')} color={OK} end={L11}>399</Num>
        <Tag x={1182} y={y3 - 2} start={wf(scene, 8, 'ninety-nine', 0, 10)} color={OK}>1</Tag>
        {/* L10: the sum and the run of ten */}
        <EqSplit x={1290} y={y3 - 6} parts={[[T`5 + 5 + 1 =`, wf(scene, 9, 'five plus five')], [T`11`, wf(scene, 9, 'eleven')]]} lastColor={OK} size={60} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M 1475 ${y1 + 2} L 1497 ${y1 + 2} L 1497 ${y2 + 70} L 1475 ${y2 + 70}`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, brk, 12)} />
        </svg>
        <Label x={1520} y={y1 + 40} center={false} w={330} start={brk + 6} color={GRN} size={52} weight={900}>the run of 10</Label>
      </Win>
      {/* L11: when to pick it */}
      <Card x={300} y={340} w={1320} h={430} start={L11} color={VIO} />
      <Label x={960} y={380} start={L11 + 8} size={72} weight={900} color={VIO}>When?</Label>
      <Label x={960} y={500} start={wf(scene, 10, 'a list')} size={60} color={C.ink}>a long list…</Label>
      <Label x={960} y={600} start={wf(scene, 10, 'one equation')} size={60} weight={900} color={GRN}>one equation sorts it by the first digit</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const nums = ['114', '133', '152', '171', '190', '209', '228', '247', '266', '285', '399'];
  const allAt = wf(scene, 2, 'skipped');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('C · 10', wf(scene, 0, 'ten'), L1)}
      {hdr('A · 5', wf(scene, 1, 'five'), L2)}
      {hdr('B · 9', wf(scene, 2, 'nine'), L3)}
      {hdr('E · 12', wf(scene, 3, 'twelve'), INF)}
      {/* C: stopped too early */}
      <EqSplit x={150} y={320} end={L1} parts={[[T`${a_} = 1:`, wf(scene, 0, 'stop')], [T`5`, wf(scene, 0, 'stop', 0, 6)]]} lastColor={OK} />
      <EqSplit x={150} y={430} end={L1} parts={[[T`${a_} = 2:`, wf(scene, 0, 'digit two', 1)], [T`5`, wf(scene, 0, 'digit two', 1, 6)]]} lastColor={OK} />
      <Chip x={150} y={560} start={wf(scene, 0, 'miss')} end={L1} color={RED} size={56}>stopped: 399 is missed</Chip>
      {/* A: only first digit one */}
      <EqSplit x={150} y={320} end={L2} parts={[[T`${a_} = 1:`, wf(scene, 1, 'only')], [T`5`, wf(scene, 1, 'first digit', 1, -4)]]} lastColor={OK} />
      <Chip x={150} y={440} start={wf(scene, 1, 'only')} end={L2} color={AMB} soft size={52}>only a = 1 checked</Chip>
      <Label x={150} y={560} center={false} start={wf(scene, 1, 'only')} end={L2} color={RED} size={52}>a = 2 and a = 3 never looked at</Label>
      {/* B: skipped the zeros */}
      <div style={{ position: 'absolute', left: 150, top: 300, width: 1500, display: 'flex', flexWrap: 'wrap', gap: 18, opacity: ease(f, allAt - 10, 10) * (1 - ease(f, L3 - 7, 7)) }}>
        {nums.map((n) => {
          const z = n === '190' || n === '209';
          return (
            <div key={n} style={{ position: 'relative', border: `4px solid ${z ? RED : MET}`, borderRadius: 16, padding: '4px 20px', fontSize: 52, fontWeight: 900, color: z ? RED : C.ink, background: '#fff' }}>
              {n}
            </div>
          );
        })}
      </div>
      <Label x={150} y={560} center={false} start={wf(scene, 2, 'zero')} end={L3} color={RED} size={52}>190 and 209 have a 0 digit</Label>
      {/* E: a = 0 */}
      <EqSplit x={150} y={320} parts={[[T`${a_} = 0 \Rightarrow`, wf(scene, 3, 'a be zero')], [T`${b_} = ${c_} = 0`, wf(scene, 3, 'zero too')], [T`000`, wf(scene, 4, 'zero zero zero', 2)]]} />
      <Chip x={150} y={460} start={wf(scene, 4, 'not')} color={RED} size={56}>not a three-digit number</Chip>
      <Strike x={140} y={357} w={440} start={wf(scene, 4, 'not')} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={60} y={300} w={1800} sz={60} n={16} m1={wf(scene, 0, 'three-digit')} m2={wf(scene, 0, 'sixteen')} text={undefined} />
    <Chip x={960} y={600} center start={wf(scene, 0, 'sixteen')} color={VIO} soft size={80}>16 × (digit sum)</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={290} w={1240} sz={52} n={16} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const X = 700;
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={60} y={190} parts={[[T`100${a_} + 10${b_} + ${c_} =`, w(0, 'one hundred')], [T`16\,(${a_} + ${b_} + ${c_})`, w(0, 'sixteen')]]} size={58} />
        <EqSplit x={60} y={290} parts={[[T`100${a_} + 10${b_} + ${c_} =`, w(1, 'that gives', 0, -8)], [T`16${a_} + 16${b_} + 16${c_}`, w(1, 'that gives', 0, 4)]]} size={58} />
        <EqSplit x={60} y={395} parts={[[T`84${a_}`, w(1, 'eighty-four')], [T`=`, w(1, 'equals')], [T`6${b_}`, w(1, 'six')], [T`+\,15${c_}`, w(1, 'fifteen')]]} />
        <EqSplit x={60} y={495} parts={[[T`28${a_}`, w(1, 'twenty-eight')], [T`=`, w(1, 'equals', 0, 0, 1)], [T`2${b_}`, w(1, 'two')], [T`+\,5${c_}`, w(1, 'five')]]} lastColor={OK} />
        <Chip x={1180} y={410} start={w(1, 'divide')} color={VIO} soft size={56}>÷ 3</Chip>
        <EqSplit x={60} y={615} parts={[[T`2${b_} + 5${c_} \le`, w(2, 'at most')], [T`18 + 45 =`, w(2, 'eighteen')], [T`63`, w(2, 'sixty-three')]]} />
        <EqSplit x={60} y={725} parts={[[T`${a_} = 1 \text{ or } 2`, w(2, 'one or two')]]} lastColor={OK} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={60} y={190} parts={[[T`${a_} = 1:`, w(3, 'a is one', 2)], [T`2${b_} + 5${c_} = 28`, w(3, 'c must')]]} size={54} />
        <Chip x={60} y={305} start={w(3, 'even')} color={AMB} soft size={56}>c must be even</Chip>
        <EqSplit x={60} y={425} parts={[[T`${c_} = 0 \to ${b_} = 14`, w(4, 'equals zero')]]} size={48} color={MET} />
        <div style={{ position: 'absolute', left: 560, top: 425, opacity: ease(f, w(4, 'too big'), 8) }}><Tex tex={T`\times`} size={52} color={RED} /></div>
        <Num x={60} y={520} start={w(4, 'ninety-two')} color={OK}>192</Num>
        <Num x={250} y={520} start={w(4, 'forty-four')} color={OK}>144</Num>
        <EqSplit x={X + 260} y={190} parts={[[T`${a_} = 2:`, w(5, 'a is two', 2)]]} size={54} />
        <EqSplit x={X + 260} y={290} parts={[[T`2${b_} + 5${c_} = 56`, w(5, 'two b')]]} size={54} />
        <EqSplit x={X + 260} y={390} parts={[[T`${c_} = 8,\ ${b_} = 8`, w(5, 'equals eight', 1)]]} size={60} />
        <Num x={X + 260} y={520} start={w(5, 'eighty-eight')} color={OK}>288</Num>
        <Badge x={1500} y={640} value="3" start={at(scene, 6)} />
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
    ['3', 'Count by the first digit', wf(scene, 0, 'count')],
  ];
  return (
    <>
      {steps.map(([n, t, s], i) => (
        <div key={n} style={{ position: 'absolute', left: 300, top: 200 + i * 130, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', opacity: ease(f, s, 8) * (1 - ease(f, L2 + 380, 8)), transform: `translateY(${(1 - ease(f, s, 12)) * 16}px)` }}>
          <div style={{ width: 84, height: 84, borderRadius: '50%', background: [GRN, VIO, AMB][i], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
          <span style={{ fontSize: 72, fontWeight: 900 }}>{t}</span>
        </div>
      ))}
      <Eq x={960} y={640} center start={wf(scene, 0, 'together')} end={L2 + 380} tex={T`9${a_} = ${b_} + 2${c_}`} size={72} />
      <SignOff start={at(scene, 1, 0.1)} text="Next time you check into a hotel, test your room number. Happy counting!" />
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
  'sol1-break': Break,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the hotel door with "? ? ?" and the 19 × digit-sum rule. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spot Them', <span key="u" style={{ color: RED }}>All?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <div style={{ position: 'relative', width: 250, height: 440 }}>
        <Door x={0} y={0} scale={0.84} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>= <span style={{ color: GRN }}>19</span> ×</div>
        <div style={{ background: AMB, color: '#fff', borderRadius: 28, padding: '4px 22px', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', transform: 'rotate(-3deg)' }}>(? + ? + ?)</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
