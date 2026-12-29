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

export const SLUG = '2026-12-24-odd-rising-three-digits';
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
const WSC: Record<string, [string, number][]> = {};
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  // hyphenated words ("fifty-six") count as separate words at the same frame
  return (WSC[key] ??= (WORDS as unknown as Words)[key].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, fr])));
};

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
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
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
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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


const MUT = '#8d9ab3';
const E3 = '#3c83f6';
const E5 = GRN;
const E7 = VIO;
const E9 = AMB;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
const cT = (tex: string, color: string, size = 72) => <Tex tex={tex} size={size} color={color} />;
/** A result that reads "= ?" until `t`, then the value. */
const Swap: React.FC<{ a: string; b: string; t: number; size: number }> = ({ a, b, t, size }) => {
  const f = useCurrentFrame();
  return f >= t ? <Tex tex={b} size={size} color={OK} /> : <Tex tex={a} size={size} color={C.ink} />;
};
const TAG = (f: number, key: string, x: number, y: number, t: number, text: string, color: string) =>
  f < t ? null : (
    <div key={key} style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.08, pop(f, t))})`, opacity: ease(f, t, 6), fontSize: 52, fontWeight: 900, color, background: '#fff', borderRadius: 16, padding: '0 14px', lineHeight: 1.2, boxShadow: '0 2px 8px rgba(30,40,80,0.14)', whiteSpace: 'nowrap' }}>{text}</div>
  );

// ---------- the three doors: first digit, middle digit, last digit (each door a step higher) ----------
const DW = 150, DH = 190, DG = 90, ST = 28;
const dL = (cx: number, i: number) => cx - 315 + i * (DW + DG);
const dT = (y: number, i: number) => y - i * ST;
type Step = { t: number; v: string | number; c?: string };
type DV = { steps?: Step[]; lit?: number; redAt?: number; strikes?: [number, number][] };
const Doors: React.FC<{ cx: number; y: number; vals?: (DV | undefined)[]; signs?: number[]; tag?: [number, string, string]; start?: number; end?: number }> = ({ cx, y, vals = [], signs = [], tag, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      {[0, 1, 2].map((i) => {
        const dv = vals[i] ?? {};
        const cur = (dv.steps ?? []).filter((s) => f >= s.t).pop();
        const shown = cur && cur.v !== '' ? cur : undefined;
        const red = dv.redAt !== undefined && f >= dv.redAt;
        const lit = dv.lit !== undefined ? ease(f, dv.lit, 10) : 0;
        const border = red ? RED : lit > 0.05 ? VIO : shown ? shown.c ?? GRN : '#cfd4e2';
        const struck = (dv.strikes ?? []).some(([a, b]) => f >= a && f < b);
        return (
          <div key={i} style={{ position: 'absolute', left: dL(cx, i), top: dT(y, i), width: DW, height: DH, boxSizing: 'border-box', borderRadius: '75px 75px 16px 16px', background: lit > 0.05 ? 'rgba(123,97,255,0.10)' : '#fff', border: `6px solid ${border}`, boxShadow: lit > 0.05 ? `0 0 ${26 * lit}px ${VIO}` : '0 6px 18px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 20 }}>
            {shown ? (
              <div style={{ fontSize: 110, fontWeight: 900, color: red ? RED : shown.c ?? C.ink, transform: `scale(${Math.min(1.1, pop(f, shown.t))})` }}>{shown.v}</div>
            ) : (
              <div style={{ fontSize: 110, fontWeight: 900, color: '#c3c9da' }}>?</div>
            )}
            {struck && <div style={{ position: 'absolute', left: -14, top: DH / 2 - 5, width: DW + 28, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-38deg)' }} />}
          </div>
        );
      })}
      {signs.map((t, i) => (f < t ? null : (
        <div key={i} style={{ position: 'absolute', left: dL(cx, i) + DW, top: dT(y, i) - ST / 2 + DH / 2 + 10, width: DG, textAlign: 'center', transform: 'translateY(-50%)', fontSize: 80, fontWeight: 900, color: GRN, opacity: ease(f, t, 8) }}>{'<'}</div>
      )))}
      {tag && TAG(f, 'tag', dL(cx, 2) + DW / 2, dT(y, 2) - 76, tag[0], tag[1], tag[2])}
    </div>
  );
};

// ---------- the pool of digits, tiles, pairs, links ----------
const PW = 100, PH = 110, PG = 14;
const pX = (cx: number, n: number, i: number) => cx - (n * PW + (n - 1) * PG) / 2 + i * (PW + PG);
const tileStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({ width: PW, height: PH, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: C.ink, ...extra });
const Pool: React.FC<{ cx: number; y: number; digits: number[]; times: number[]; start?: number; end?: number }> = ({ cx, y, digits, times, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {digits.map((d, i) => (f < times[i] ? null : (
        <div key={i} style={{ position: 'absolute', left: pX(cx, digits.length, i), top: y, ...tileStyle({ transform: `scale(${Math.min(1.08, pop(f, times[i]))})` }) }}>{d}</div>
      )))}
    </div>
  );
};
const Pair: React.FC<{ digits: [number, number]; cx0: number; cx1?: number; y: number; t: number; mt?: number; fadeAt?: number }> = ({ digits, cx0, cx1, y, t, mt = INF, fadeAt = INF }) => {
  const f = useCurrentFrame();
  if (f < t) return null;
  const cx = cx1 === undefined ? cx0 : cx0 + (cx1 - cx0) * ease(f, mt, 18);
  return (
    <div style={{ position: 'absolute', left: cx - (2 * PW + PG) / 2, top: y, display: 'flex', gap: PG, opacity: ease(f, t, 8) * (1 - ease(f, fadeAt, 10)) }}>
      {digits.map((d, i) => <div key={i} style={tileStyle({ background: VT, borderColor: VIO })}>{d}</div>)}
    </div>
  );
};
const Arcs: React.FC<{ cx: number; y: number; n: number; links: [number, number, number, string][] }> = ({ cx, y, n, links }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {links.map(([a, b, t, col], k) => {
        const xa = pX(cx, n, a) + PW / 2, xb = pX(cx, n, b) + PW / 2, h = 40 + 35 * (b - a);
        return f < t ? null : <path key={k} d={`M${xa} ${y - 8} Q${(xa + xb) / 2} ${y - 8 - h} ${xb} ${y - 8}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, t, 12)} />;
      })}
    </Svg>
  );
};
const SlideTile: React.FC<{ v: number; from: [number, number]; to: [number, number]; t: number; s: number; end?: number }> = ({ v, from, to, t, s, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t || f >= end) return null;
  const p = ease(f, s, 22);
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, ...tileStyle({ background: '#fff', borderColor: VIO, transform: `scale(${Math.min(1.08, pop(f, t))})`, opacity: 1 - ease(f, end - 7, 7) }) }}>{v}</div>;
};

// ---------- tally of the endings ----------
type TRow = { d: number; c: string; v: number; t: number };
const TLX = 1500;
const Tally: React.FC<{ rows: TRow[]; y?: number; start?: number; end?: number }> = ({ rows, y = 170, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {rows.map((r, i) => {
        const on = f >= r.t;
        return (
          <div key={r.d}>
            <div style={{ position: 'absolute', left: TLX, top: y + 92 * i, width: 76, height: 68, boxSizing: 'border-box', borderRadius: 20, background: r.c, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{r.d}</div>
            <div style={{ position: 'absolute', left: TLX + 84, top: y + 92 * i, width: 56, height: 68, color: MUT, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'→'}</div>
            <div style={{ position: 'absolute', left: TLX + 150, top: y + 92 * i, width: 120, height: 68, boxSizing: 'border-box', borderRadius: 20, background: on ? '#fff' : 'transparent', border: `4px ${on ? 'solid' : 'dashed'} ${on ? r.c : '#cfd4e2'}`, color: C.ink, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? Math.min(1.1, pop(f, r.t)) : 1})` }}>{on ? r.v : ''}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card and the choices ----------
const QCard: React.FC<{ w: number; sz: number; t0?: number; children: React.ReactNode }> = ({ w, sz, t0 = -100, children }) => {
  const f = useCurrentFrame();
  if (f < t0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, t0, 8) }}>{children}</div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QTXT = (m1: number, m2: number) => <>How many {mk(m2, 'odd three-digit numbers')} have {mk(m1, 'each digit larger than the digit to its left')}?</>;
const VTXT = (m: number) => <>How many {mk(m, 'even three-digit numbers')} have each digit larger than the digit to its left?</>;
const CHS = ['28', '35', '50', '56', '84'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start + 4, 8) }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const ODD: [number, string, string] = [0, 'odd', VIO];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const r = wf(scene, 0, 'rising');
  return <Doors cx={960} y={470} signs={[r, r + 12]} tag={[wf(scene, 0, 'odd'), 'odd', VIO]} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 3, 'twenty thirty fifty fifty eighty');
  return (
    <>
      <QCard w={1800} sz={50}>{QTXT(wf(scene, 1, 'each digit'), wf(scene, 2, 'odd'))}</QCard>
      <ChoiceRow x={120} y={330} size={54} pulses={pulses} />
      <Doors cx={960} y={580} signs={[wf(scene, 1, 'larger'), wf(scene, 1, 'larger', 0, 12)]} tag={[wf(scene, 2, 'odd'), 'odd', VIO]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const a = sq(scene, 0, 'two four seven'), b = sq(scene, 1, 'two four eight');
  const Y = 530;
  const cnt = wf(scene, 0, 'counts');
  const ev = wf(scene, 1, 'even');
  const z = wf(scene, 2, 'zero');
  const st = (ts: number[], vs: number[]): DV[] => ts.map((t, i) => ({ steps: [{ t: t + i * 6, v: vs[i] }] }));
  const d1 = st(a, [2, 4, 7]);
  const d2 = st(b, [2, 4, 8]);
  d2[2] = { steps: [{ t: b[2] + 12, v: 8 }], redAt: ev };
  return (
    <>
      <QCard w={1800} sz={48}>{QTXT(INF, INF)}</QCard>
      <ChoiceRow x={60} y={316} size={48} />
      <Doors cx={960} y={Y} end={L1} vals={d1} signs={[wf(scene, 0, 'beats'), wf(scene, 0, 'beats', 0, 0, 1)]} tag={[wf(scene, 0, 'odd'), 'odd', VIO]} />
      <Doors cx={960} y={Y} start={L1} end={L2} vals={d2} signs={[wf(scene, 1, 'rises'), wf(scene, 1, 'rises', 0, 10)]} tag={[L1 + 4, 'odd', VIO]} />
      <Doors cx={960} y={Y} start={L2} vals={[{ steps: [{ t: z, v: 0, c: RED }, { t: z + 70, v: '' }], strikes: [[z + 22, z + 70]] }]} tag={[L2 + 4, 'odd', VIO]} />
      <Chip x={960} y={760} center start={cnt} end={L1} color={OK}>{'✓'} it counts</Chip>
      <Chip x={960} y={760} center start={ev} end={L2} color={RED}>{'✕'} even: out</Chip>
      <Chip x={960} y={760} center start={wf(scene, 2, 'because')} color={RED} soft>first digit {'≠'} 0</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48}>{QTXT(INF, INF)}</QCard>
    <ChoiceRow x={60} y={330} size={48} />
    <Doors cx={460} y={600} signs={[0, 0]} tag={[0, 'odd', VIO]} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const Y = 500, CX = 760;
  const lc = (i: number) => dL(CX, i) + DW / 2; // door centres
  const ps = sq(scene, 1, 'one three five seven nine');
  const out = wf(scene, 1, 'one is out');
  const pl = [1, 3, 5, 7, 9], pc = [MET, E3, E5, E7, E9];
  const PX = (i: number) => lc(2) + (i - 2) * 140;
  const slide = wf(scene, 2, 'rises');
  const hv = (x: number): [number, number] => [x, 260];
  const tg = (i: number): [number, number] => [lc(i) - PW / 2, dT(Y, i) + 56];
  return (
    <>
      <Doors cx={CX} y={Y} vals={[undefined, undefined, { lit: wf(scene, 0, 'last digit'), steps: [{ t: L2, v: 9, c: E9 }] }]} tag={[wf(scene, 0, 'odd'), 'odd', VIO]} />
      <Label x={1100} y={515} center={false} start={L2} size={52} color={E9} weight={900}>for example, 9</Label>
      <Label x={lc(2)} y={668} start={wf(scene, 0, 'fix')} end={L2} size={52} color={VIO} weight={900}>fix it first</Label>
      {pl.map((d, i) => (f < ps[i] ? null : (
        <div key={d} style={{ position: 'absolute', left: PX(i) - 60, top: 230, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `6px ${d === 1 ? 'dashed' : 'solid'} ${pc[i]}`, color: pc[i], fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, ps[i]))})`, opacity: 1 - ease(f, L2 - 6, 8) }}>{d}</div>
      )))}
      <Win from={out} to={L2 - 4}><Strike x={PX(0) - 60} y={276} w={120} start={out} /></Win>
      <SlideTile v={6} from={hv(lc(0) - 40)} to={tg(1)} t={wf(scene, 2, 'pair')} s={slide} />
      <SlideTile v={3} from={hv(lc(1) + 60)} to={tg(0)} t={wf(scene, 2, 'pair', 0, 6)} s={slide} />
      <Label x={CX} y={715} start={wf(scene, 2, 'each pair')} size={56} color={GRN} weight={900}>1 pair = 1 number</Label>
    </>
  );
};

const SmallEnds: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const Y = 190, PY = 490;
  const three = wf(scene, 0, 'ending in three', 2), five = wf(scene, 1, 'in five', 1), seven = wf(scene, 3, 'in seven', 1);
  const o12 = [wf(scene, 0, 'single number'), wf(scene, 0, 'single number', 0, 6)];
  const d3: Step[] = [{ t: three, v: 3, c: E3 }, { t: five, v: 5, c: E5 }, { t: seven, v: 7, c: E7 }];
  const t4 = sq(scene, 1, 'one two three four');
  const t6 = Array.from({ length: 6 }, (_, i) => wf(scene, 3, 'from one', 1) + i * 4);
  const e5 = sq(scene, 3, 'five four three two one fifteen', "that's");
  const w3 = wf(scene, 2, 'with three'), w2 = wf(scene, 2, 'with two'), w1 = wf(scene, 2, 'with one');
  const cn = [wf(scene, 2, 'with three', 1), wf(scene, 2, 'with two', 1), wf(scene, 2, 'with one', 1), wf(scene, 2, 'six pairs')];
  return (
    <>
      <Doors cx={960} y={Y} tag={[0, 'odd', VIO]} vals={[{ steps: [{ t: o12[0], v: 1 }, { t: five, v: '' }] }, { steps: [{ t: o12[1], v: 2 }, { t: five, v: '' }] }, { steps: d3 }]} />
      <Tally rows={[{ d: 3, c: E3, v: 1, t: wf(scene, 0, 'single number') }, { d: 5, c: E5, v: 6, t: wf(scene, 2, 'six pairs', 0) }, { d: 7, c: E7, v: 15, t: wf(scene, 3, 'fifteen') }, { d: 9, c: E9, v: 28, t: INF }]} />
      <Pool cx={960} y={PY} digits={[1, 2]} times={[wf(scene, 0, 'only one'), wf(scene, 0, 'and two', 1)]} end={L1} />
      <Pool cx={960} y={PY} digits={[1, 2, 3, 4]} times={t4} start={L1} end={L3} />
      <Win from={L2} to={L3}>
        <Arcs cx={960} y={PY} n={4} links={[[0, 1, w3, VIO], [0, 2, w3 + 8, VIO], [0, 3, w3 + 16, VIO], [1, 2, w2, GRN], [1, 3, w2 + 8, GRN], [2, 3, w1, E9]]} />
      </Win>
      <EqSplit x={960} y={640} center size={60} end={L3} parts={[[T`3`, cn[0]], [T`+ 2`, cn[1]], [T`+ 1`, cn[2]], [T`= 6`, cn[3]]]} lastColor={OK} />
      <Pool cx={960} y={PY} digits={[1, 2, 3, 4, 5, 6]} times={[t6[0], t6[1], t6[2], t6[3], t6[4], t6[5]]} start={L3} />
      {[5, 4, 3, 2, 1].map((n, i) => <Label key={i} x={pX(960, 6, i) + PW / 2} y={PY - 70} start={e5[i]} size={52} color={E7} weight={900}>{n}</Label>)}
      <EqSplit x={960} y={640} center size={60} parts={[[T`5`, e5[0]], [T`+ 4`, e5[1]], [T`+ 3`, e5[2]], [T`+ 2`, e5[3]], [T`+ 1`, e5[4]], [T`= 15`, e5[5]]]} lastColor={OK} />
    </>
  );
};

const EndNine: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const Y = 190, PY = 490;
  const p0 = wf(scene, 0, 'from one', 1);
  const pt = Array.from({ length: 8 }, (_, i) => p0 + i * 3);
  const nine = wf(scene, 0, 'in nine', 1);
  const a = wf(scene, 0, 'eight choices'), s7 = wf(scene, 0, 'then seven', 1), r56 = wf(scene, 0, 'fifty six');
  const th = wf(scene, 1, 'three then six'), sx = wf(scene, 1, 'six then three'), half = wf(scene, 1, 'half');
  const f56 = wf(scene, 1, 'fifty six'), t28 = wf(scene, 1, 'twenty eight');
  const e = sq(scene, 2, 'one six fifteen twenty', 'endings');
  const fifty = wf(scene, 3, 'fifty');
  return (
    <>
      <Doors cx={960} y={Y} tag={[0, 'odd', VIO]} vals={[undefined, undefined, { steps: [{ t: nine, v: 9, c: E9 }] }]} />
      <Tally rows={[{ d: 3, c: E3, v: 1, t: 0 }, { d: 5, c: E5, v: 6, t: 0 }, { d: 7, c: E7, v: 15, t: 0 }, { d: 9, c: E9, v: 28, t: t28 }]} />
      <Pool cx={960} y={PY} digits={[1, 2, 3, 4, 5, 6, 7, 8]} times={pt} end={L1} />
      <EqSplit x={960} y={640} center size={60} end={L2} parts={[[T`8`, a], [T`\times 7`, s7], [T`= 56`, r56]]} lastColor={C.ink} />
      <Pair digits={[3, 6]} cx0={700} cx1={960} y={PY} t={th} mt={half} fadeAt={L2} />
      <Pair digits={[6, 3]} cx0={1220} cx1={960} y={PY} t={sx} mt={half} fadeAt={half + 16} />
      <Label x={960} y={PY - 78} start={wf(scene, 1, 'twice')} end={L2} size={52} color={RED} weight={900}>each pair counted twice</Label>
      <EqSplit x={960} y={735} center size={60} end={L2} parts={[[T`56`, f56], [T`\div 2`, f56 + 8], [T`= 28`, t28]]} lastColor={E9} />
      <EqSplit x={880} y={470} center size={72} end={L3 + 400} parts={[[cT('1', E3), e[0]], [cT('+ 6', E5), e[1]], [cT('+ 15', E7), e[2]], [cT('+ 28', E9), e[3]], [<Swap key="s" a={T`= ?`} b={T`= 50`} t={fifty} size={72} />, e[3] + 14]]} />
      <ChoiceRow x={300} y={700} size={60} start={L3} greenAt={wf(scene, 3, 'choice c', 1)} />
      <Confetti x={880} y={600} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: fix the middle digit ----------
/** Digits 1 to 9 for the current middle digit: the ones below it green, the odd ones above it amber, the rest faded. */
const DigitStrip: React.FC<{ x: number; y: number; mids: [number, number][]; end: number }> = ({ x, y, mids, end }) => {
  const f = useCurrentFrame();
  const m = mids.filter(([t]) => f >= t).pop()?.[1];
  if (m === undefined || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: ease(f, mids[0][0], 8) * (1 - ease(f, end - 7, 7)) }}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
        const c = d === m ? VIO : d < m ? GRN : d % 2 ? AMB : undefined;
        return <div key={d} style={tileStyle({ width: 88, height: 92, fontSize: 60, background: d === m ? VIO : '#fff', borderColor: c ?? '#e3e6ef', color: d === m ? '#fff' : c ?? '#c3c9da' })}>{d}</div>;
      })}
    </div>
  );
};
const RX = 1020, RY = (r: number) => 150 + 90 * r;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 190, CX = 420;
  const mid = wf(scene, 0, 'middle');
  const t1: [number, number, number] = [wf(scene, 1, 'one digit'), wf(scene, 1, 'four odd'), wf(scene, 1, 'is four', 1)];
  const t2: [number, number, number] = [wf(scene, 2, 'two below'), wf(scene, 2, 'five'), wf(scene, 2, 'is six', 1)];
  const t3: [number, number, number] = [wf(scene, 3, 'three below'), wf(scene, 3, 'same three', 1), wf(scene, 3, "that's nine", 1)];
  const [a4, b4, c4] = sq(scene, 4, 'four two eight');
  const [a5, b5, c5] = sq(scene, 4, 'five two ten', 'middle six');
  const o1 = wf(scene, 5, 'only nine'), t8 = wf(scene, 5, 'and then');
  const rows: { m: number; tex: [string, string, string]; t: [number, number, number]; chip: number }[] = [
    { m: 2, tex: ['1', '\\times 4', '= 4'], t: t1, chip: wf(scene, 1, 'middle two') },
    { m: 3, tex: ['2', '\\times 3', '= 6'], t: t2, chip: wf(scene, 2, 'middle three') },
    { m: 4, tex: ['3', '\\times 3', '= 9'], t: t3, chip: wf(scene, 3, 'middle four') },
    { m: 5, tex: ['4', '\\times 2', '= 8'], t: [a4, b4, c4], chip: wf(scene, 4, 'middle five') },
    { m: 6, tex: ['5', '\\times 2', '= 10'], t: [a5, b5, c5], chip: wf(scene, 4, 'middle six') },
    { m: 7, tex: ['6', '\\times 1', '= 6'], t: [o1, o1, wf(scene, 5, 'six numbers')], chip: wf(scene, 5, 'middle seven') },
    { m: 8, tex: ['7', '\\times 1', '= 7'], t: [t8, t8, wf(scene, 5, 'then seven', 1)], chip: wf(scene, 5, 'and eight') },
  ];
  const n1 = wf(scene, 6, 'middle one', 1), n9 = wf(scene, 6, 'middle nine', 1);
  // the middle digit in play; 8 waits for "and then", so 7 stays up while its six numbers are counted
  const mids = rows.map((r): [number, number] => [r.m === 8 ? t8 : r.chip, r.m]);
  const sum = sq(scene, 7, 'four six nine eight ten six seven fifty');
  return (
    <>
      <Doors cx={CX} y={Y} tag={[0, 'odd', VIO]} vals={[undefined, { lit: mid, steps: [...mids.map(([t, v]) => ({ t, v, c: VIO })), { t: n1, v: 1, c: RED }, { t: n1 + 70, v: '' }, { t: n9, v: 9, c: RED }, { t: n9 + 70, v: '' }], strikes: [[n1 + 22, n1 + 70], [n9 + 22, n9 + 70]] }]} />
      <Label x={dL(CX, 0) + DW / 2} y={dT(Y, 0) + DH + 18} start={wf(scene, 0, 'below')} size={52} color={GRN} weight={900}>below</Label>
      <Label x={dL(CX, 2) + DW / 2} y={dT(Y, 2) + DH + 18} start={wf(scene, 0, 'odd', 0, 0, 0)} size={52} color={AMB} weight={900}>odd above</Label>
      <DigitStrip x={60} y={485} mids={[...mids, [n1, 1], [n9, 9]]} end={at(scene, 7)} />
      {rows.map((r, i) => (f < r.chip ? null : (
        <div key={i}>
          <div style={{ position: 'absolute', left: RX, top: RY(i), width: 84, height: 76, boxSizing: 'border-box', borderRadius: 22, background: VT, border: `4px solid ${VIO}`, color: VIO, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, r.chip))})` }}>{r.m}</div>
          <EqSplit x={RX + 120} y={RY(i) - 2} size={60} parts={[[r.tex[0], r.t[0]], [r.tex[1], r.t[1]], [r.tex[2], r.t[2]]]} lastColor={GRN} />
        </div>
      )))}
      <EqSplit x={100} y={600} size={56} parts={[[T`4`, sum[0]], [T`+ 6`, sum[1]], [T`+ 9`, sum[2]], [T`+ 8`, sum[3]], [T`+ 10`, sum[4]], [T`+ 6`, sum[5]], [T`+ 7`, sum[6]], [T`= 50`, sum[7]]]} lastColor={OK} />
      <Chip x={100} y={710} start={wf(scene, 8, 'small products')} color={GRN} size={56}>small products</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; from: number; to?: number; value: string; label: string; children?: React.ReactNode }> = ({ x, y, from, to = INF, value, label, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const o = ease(f, from, 8) * (1 - 0.55 * ease(f, to, 10));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 24, top: y + 18, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>{value}</div>
      <div style={{ position: 'absolute', left: x + 170, top: y + 28, fontSize: 48, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{label}</div>
      {children}
    </div>
  );
};
const Plate: React.FC<{ x: number; y: number; d: number; c: string; t: number; xAt?: number }> = ({ x, y, d, c, t, xAt = INF }) => {
  const f = useCurrentFrame();
  if (f < t) return null;
  const gone = f >= xAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, boxSizing: 'border-box', borderRadius: '50%', background: gone ? '#fff' : c, border: `5px ${gone ? 'dashed' : 'solid'} ${gone ? RED : c}`, color: gone ? RED : '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, t))})` }}>
      {d}
      {gone && <div style={{ position: 'absolute', left: -6, top: 34, width: 84, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-40deg)' }} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const X1 = 60, X2 = 980, Y1 = 130, Y2 = 490;
  const pc = [E3, E5, E7, E9];
  const x0 = wf(scene, 0, 'counts only');
  const lo = wf(scene, 1, 'leaves out');
  const ri = sq(scene, 2, 'every rising'), ev = wf(scene, 2, 'an even', 1);
  const nn = wf(scene, 3, 'endings in nine');
  return (
    <>
      <TrapCard x={X1} y={Y1} from={0} to={L2} value="28" label="only the 9 case">
        {[3, 5, 7, 9].map((d, i) => <Plate key={d} x={X1 + 30 + i * 100} y={Y1 + 140} d={d} c={pc[i]} t={x0 - 10 + i * 4} xAt={d === 9 ? INF : x0 + 14 + i * 8} />)}
        <EqSplit x={X1 + 450} y={Y1 + 136} size={56} parts={[[T`= 28`, wf(scene, 0, 'end in nine')]]} />
      </TrapCard>
      <TrapCard x={X2} y={Y1} from={L2} to={L3} value="35" label="the 7 case missing">
        {[3, 5, 7, 9].map((d, i) => <Plate key={d} x={X2 + 30 + i * 100} y={Y1 + 140} d={d} c={pc[i]} t={L2 + 20 + i * 4} xAt={d === 7 ? lo + 8 : INF} />)}
        <EqSplit x={X2 + 450} y={Y1 + 136} size={56} parts={[[T`50`, lo], [T`- 15`, wf(scene, 1, 'fifteen')], [T`= 35`, wf(scene, 1, 'fifteen', 0, 14)]]} />
      </TrapCard>
      <TrapCard x={X1} y={Y2} from={L3} to={L4} value="84" label="even endings counted too">
        {[3, 4, 5, 6, 7, 8, 9].map((d, i) => <Plate key={d} x={X1 + 30 + i * 90} y={Y2 + 130} d={d} c={d % 2 ? pc[(d - 3) / 2] : MET} t={ri[0] + i * 4} xAt={d % 2 ? INF : ev} />)}
        <EqSplit x={X1 + 680} y={Y2 + 126} size={56} parts={[[T`= 84`, wf(scene, 2, 'every rising', 0, 6)]]} />
        <Label x={X1 + 30} y={Y2 + 240} center={false} start={ev} size={50} color={RED} weight={900}>even ends should be out</Label>
      </TrapCard>
      <TrapCard x={X2} y={Y2} from={L4} value="56" label="no halving">
        <EqSplit x={X2 + 30} y={Y2 + 126} size={56} parts={[[T`8 \times 7`, nn], [T`= 56`, wf(scene, 3, 'fifty six')]]} />
        <Chip x={X2 + 30} y={Y2 + 212} start={wf(scene, 3, 'forgot')} color={RED} soft size={50}>{'÷'} 2 forgotten</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const ev = wf(scene, 0, 'even');
  return (
    <>
      <QCard w={1800} sz={50}>{VTXT(ev)}</QCard>
      <Doors cx={960} y={560} signs={[wf(scene, 0, 'larger'), wf(scene, 0, 'larger', 0, 12)]} tag={[ev, 'even', GRN]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50}>{VTXT(INF)}</QCard>
    <Doors cx={560} y={600} signs={[0, 0]} tag={[0, 'even', GRN]} />
    <Countdown scene={scene} seconds={5} x={1500} y={570} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const Y = 190, PY = 490;
  const c2 = wf(scene, 0, 'ending in two', 2);
  const c4 = wf(scene, 1, 'in four', 1), c6 = wf(scene, 2, 'in six', 1), c8 = wf(scene, 3, 'in eight', 1);
  const p0 = wf(scene, 0, 'only one');
  const p4 = sq(scene, 1, 'one two three', 'from');
  const p6 = Array.from({ length: 5 }, (_, i) => wf(scene, 2, 'from one', 1) + i * 4);
  const p8 = Array.from({ length: 7 }, (_, i) => wf(scene, 3, 'from one', 1) + i * 4);
  const e6 = sq(scene, 2, 'four three two one ten', 'five');
  const e8 = [wf(scene, 3, 'seven times'), wf(scene, 3, 'times'), wf(scene, 3, 'over'), wf(scene, 3, 'twenty one')];
  const s = sq(scene, 4, 'three ten twenty', 'add');
  const th = wf(scene, 5, 'thirty four');
  return (
    <>
      <Doors cx={960} y={Y} tag={[0, 'even', GRN]} vals={[undefined, undefined, { steps: [{ t: c2, v: 2, c: RED }, { t: c4, v: 4, c: E3 }, { t: c6, v: 6, c: E5 }, { t: c8, v: 8, c: E7 }], strikes: [[c2 + 30, L1]] }]} />
      <Tally rows={[{ d: 2, c: MET, v: 0, t: wf(scene, 0, 'two digits') }, { d: 4, c: E3, v: 3, t: wf(scene, 1, "that's three", 1) }, { d: 6, c: E5, v: 10, t: wf(scene, 2, 'is ten', 1) }, { d: 8, c: E7, v: 21, t: e8[3] }]} />
      <Pool cx={960} y={PY} digits={[1]} times={[p0]} end={L1} />
      <Label x={960} y={640} start={wf(scene, 0, 'we need')} end={L1} size={52} color={RED} weight={900}>only 1 digit, we need 2</Label>
      <Pool cx={960} y={PY} digits={[1, 2, 3]} times={p4} start={L1} end={L2} />
      <Win from={L1} to={L2}>
        <Arcs cx={960} y={PY} n={3} links={[[0, 1, p4[2] + 10, VIO], [0, 2, p4[2] + 18, VIO], [1, 2, p4[2] + 26, GRN]]} />
      </Win>
      <Pool cx={960} y={PY} digits={[1, 2, 3, 4, 5]} times={p6} start={L2} end={L3} />
      {[4, 3, 2, 1].map((n, i) => <Label key={n} x={pX(960, 5, i) + PW / 2} y={PY - 70} start={e6[i]} end={L3} size={52} color={E5} weight={900}>{n}</Label>)}
      <Pool cx={960} y={PY} digits={[1, 2, 3, 4, 5, 6, 7]} times={p8} start={L3} end={L4} />
      <EqSplit x={960} y={640} center size={60} end={L3} parts={[[T`4`, e6[0]], [T`+ 3`, e6[1]], [T`+ 2`, e6[2]], [T`+ 1`, e6[3]], [T`= 10`, e6[4]]]} lastColor={OK} />
      <EqSplit x={960} y={640} center size={60} end={L4} parts={[[T`7 \times 6`, e8[0]], [T`\div 2`, e8[2]], [T`= 21`, e8[3]]]} lastColor={OK} />
      <EqSplit x={960} y={520} center size={72} parts={[[cT('3', E3), s[0]], [cT('+ 10', E5), s[1]], [cT('+ 21', E7), s[2]], [<Swap key="s" a={T`= ?`} b={T`= 34`} t={th} size={72} />, s[2] + 14]]} />
      <Confetti x={960} y={700} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const Col: React.FC<{ tex: string; label: string; color?: string; size?: number }> = ({ tex, label, color = C.ink, size = 84 }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Tex tex={tex} size={size} color={color} />
      <div style={{ fontSize: 50, fontWeight: 800, color: MUT, height: 64 }}>{label}</div>
    </div>
  );
  return (
    <>
      <Doors cx={960} y={330} end={L1} tag={[0, 'odd', VIO]} vals={[{ lit: wf(scene, 0, 'pick') }, { lit: wf(scene, 0, 'pick', 0, 8) }, { lit: wf(scene, 0, 'last digit') }]} />
      <Label x={960} y={640} start={wf(scene, 0, 'fix')} end={L1} size={58} weight={900} color={VIO}>Fix the last digit first</Label>
      <Label x={960} y={730} start={wf(scene, 0, 'then pick')} end={L1} size={58} weight={900} color={GRN}>then pick the rest from below it</Label>
      <EqSplit x={960} y={400} center size={84} end={L2} parts={[[<Col key="a" tex="50" label="odd" color={VIO} />, wf(scene, 1, 'fifty')], [<Col key="b" tex="+" label="" />, wf(scene, 1, 'plus')], [<Col key="c" tex="34" label="even" color={GRN} />, wf(scene, 1, 'thirty four')], [<Col key="d" tex="= 84" label="" color={OK} />, wf(scene, 1, 'eighty four')]]} />
      <Label x={960} y={640} start={wf(scene, 1, 'every')} end={L2} size={56} weight={900}>every rising three-digit number</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you on the next climb!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  ends: Ends,
  'small-ends': SmallEnds,
  'end-nine': EndNine,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three rising doors with ? plates and an "odd" tag. No answer, no choices, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Do', 'You', <span key="s" style={{ color: RED }}>Start?</span>]}>
    <svg width={640} height={600} viewBox="0 0 640 600">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M${40 + i * 200} ${560 - i * 70} v-210 a75 75 0 0 1 150 0 v210 z`} fill="#fff" stroke={i === 2 ? VIO : '#cfd4e2'} strokeWidth={8} />
          <text x={115 + i * 200} y={470 - i * 70} textAnchor="middle" dominantBaseline="central" fontSize={120} fontWeight={900} fill={i === 2 ? VIO : '#c3c9da'}>?</text>
        </g>
      ))}
      {[0, 1].map((i) => <text key={i} x={215 + i * 200} y={440 - i * 70} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={GRN}>{'<'}</text>)}
      <rect x={440} y={20} width={150} height={78} rx={18} fill="#fff" stroke={VIO} strokeWidth={6} />
      <text x={515} y={60} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={VIO}>odd</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
