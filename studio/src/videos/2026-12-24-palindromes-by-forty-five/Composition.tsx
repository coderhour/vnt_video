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

export const SLUG = '2026-12-24-palindromes-by-forty-five';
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
const NEU = '#e8eaf1';
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const AT = 'rgba(245, 159, 10, 0.20)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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
const mkw = (s: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);

const W = (t: string) => <span>{t}</span>;
const col = (c: string, t: string) => <span style={{ color: c }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p}) rotate(${rot}deg)`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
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

/** "÷ 9 ✓" pill: green check = divides. */
const DivChip: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; center?: boolean }> = ({ x, y, start, end, size = 56, center }) => (
  <Chip x={x} y={y} start={start} end={end} color={OK} soft size={size} center={center}>÷ 9 ✓</Chip>
);

// ---------- the palindrome tiles: x y z y x ----------
const TILE_W = 140, TILE_H = 170, GAP = 10;
const ROLE = [
  { bg: GT, bd: GRN },
  { bg: VT, bd: VIO },
  { bg: AT, bd: AMB },
  { bg: VT, bd: VIO },
  { bg: GT, bd: GRN },
];
type Seq = [number, string[]][];
const isLetter = (t: string) => /^[xyz?]$/.test(t);
const Strip: React.FC<{ seq: Seq; cx: number; y: number; scale?: number; start?: number; end?: number; hot?: [number, number][]; dim?: number[]; arcs?: number; roles?: number }> = ({
  seq, cx, y, scale = 1, start = 0, end = INF, hot = [], dim = [], arcs = INF, roles = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W5 = 5 * TILE_W + 4 * GAP;
  let k = 0;
  for (let j = 0; j < seq.length; j++) if (seq[j][0] <= f) k = j;
  const cur = seq[k][1];
  const prev = k > 0 ? seq[k - 1][1] : cur;
  const chg = seq[k][0];
  const ap = ease(f, arcs, 24);
  const mid = (i: number) => i * (TILE_W + GAP) + TILE_W / 2;
  return (
    <div style={{ position: 'absolute', left: cx - (W5 * scale) / 2, top: y, width: W5, height: TILE_H, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={W5} height={120} style={{ position: 'absolute', left: 0, top: -112, overflow: 'visible' }} viewBox={`0 0 ${W5} 120`}>
        {[[0, 4, 14], [1, 3, 62]].map(([a, b, top]) => (
          <path key={a} d={`M ${mid(a)} 108 C ${mid(a)} ${top} ${mid(b)} ${top} ${mid(b)} 108`} pathLength={1} fill="none" stroke={ROLE[a].bd} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ap} opacity={ap > 0 ? 1 : 0} />
        ))}
      </svg>
      <div style={{ display: 'flex', gap: GAP }}>
        {cur.map((t, i) => {
          const changed = prev[i] !== t && t !== '';
          const sc = changed && f - chg < 14 ? 1 + 0.14 * Math.sin((Math.PI * (f - chg)) / 14) : 1;
          const role = roles <= f;
          const blank = t === '';
          const h = hot.find(([q, s]) => q === i && f >= s && f < s + 20);
          const dm = dim.includes(i);
          const r = ROLE[i];
          return (
            <div key={i} style={{ width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, transform: `scale(${sc})`, opacity: dm ? 0.4 : 1,
              background: blank ? '#fff' : role ? r.bg : NEU, color: t === 'z' ? '#b87400' : isLetter(t) ? VIO : C.ink, fontStyle: isLetter(t) && t !== '?' ? 'italic' : 'normal',
              border: `6px ${blank ? 'dashed' : 'solid'} ${h ? AMB : role ? r.bd : '#cfd4e2'}`, boxShadow: h ? `0 0 26px ${AMB}` : 'none' }}>
              {t}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['9', '10', '11', '20', '22'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; red?: Record<number, number>; start?: number; end?: number; gap?: number }> = ({
  x, y, size, center = false, pulses = [], greenAt = INF, red = {}, start = 0, end = INF, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(center ? { opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) } : { ...fadeUp(f, start, 8), opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) }) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const rd = red[i] !== undefined && f >= red[i];
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {rd && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-3deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

const Q5 = ['?', '?', '?', '?', '?'];
const FIVE = (y = 'y', z = 'z') => ['5', y, z, y, '5'];

/** Dashed mirror line through the middle tile of a strip. */
const Mirror: React.FC<{ cx: number; y: number; scale?: number; start: number }> = ({ cx, y, scale = 1, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = (TILE_H + 70) * scale * ease(f, start, 14);
  return <div style={{ position: 'absolute', left: cx - 4, top: y - 35 * scale, width: 0, height: h, borderLeft: `8px dashed ${VIO}`, opacity: 0.8 }} />;
};

const ZeroDrop: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 62) return null;
  const drop = ease(f, start, 12);
  const shake = t > 12 && t < 34 ? Math.sin(t * 1.4) * 14 : 0;
  const out = ease(f, start + 36, 18);
  const red = t > 12;
  return (
    <div style={{ position: 'absolute', left: x - 52 + shake, top: y - 140 + drop * 140 + out * 110, width: 104, height: 104, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `7px solid ${red ? RED : MET}`, color: red ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, start - 4, 4) * (1 - out) }}>
      0
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Mirror cx={960} y={380} start={w(0, 'same')} />
      <Strip seq={[[0, Q5]]} cx={960} y={380} arcs={w(0, 'backwards')} roles={INF} />
      <Chip x={1440} y={410} start={w(0, 'forty-five')} color={AMB} soft size={84}>÷ 45</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const k = ease(f, 0, 26);
  const pulses = [w(2, 'nine'), w(2, 'ten'), w(2, 'eleven'), w(2, 'twenty'), w(2, 'twenty-two')];
  return (
    <>
      <Strip seq={[[0, Q5]]} cx={960} y={380 - 230 * k} scale={1 - 0.5 * k} arcs={0} roles={INF} />
      <QCard x={110} y={300} w={1700} sz={58}>
        How many {mk(w(1, 'five-digit'), 'five-digit palindromes')} are {mk(w(1, 'multiples'), 'multiples of 45')}?
      </QCard>
      <ChoiceRow x={960} y={560} center size={64} pulses={pulses} gap={26} />
      <Chip x={960} y={700} center start={w(1, 'amc')} color={VIO} soft size={52}>AMC 8-style</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1);
  const d = sq(scene, 0, 'one two three two one', 'like');
  const full = ['1', '2', '3', '2', '1'];
  const seq: Seq = [[0, ['', '', '', '', '']], ...d.map((fr, i): [number, string[]] => [fr, full.map((t, j) => (j <= i ? t : ''))])];
  return (
    <>
      <QCard x={110} y={150} w={1700} sz={58}>How many five-digit palindromes are multiples of 45?</QCard>
      <ChoiceRow x={960} y={290} center size={52} gap={20} />
      <Strip seq={seq} cx={960} y={500} scale={0.8} arcs={w(1, 'first')} roles={0} hot={[[2, w(1, 'middle')]]} />
      <Win from={0} to={L2}>
        <Label x={960} y={680} center start={w(0, 'reads')} size={84} weight={900} color={VIO}>→ the same ←</Label>
      </Win>
      <Win from={L2}>
        <Chip x={390} y={690} center start={w(1, 'first')} color={GRN} soft size={60}>first = last</Chip>
        <Chip x={960} y={690} center start={w(1, 'second')} color={VIO} soft size={60}>second = fourth</Chip>
        <Chip x={1530} y={690} center start={w(1, 'middle')} color={AMB} soft size={60}>middle: free</Chip>
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const PauseQ: React.FC = () => (
  <QCard x={60} y={160} w={1290} sz={52}>How many five-digit palindromes are multiples of 45?</QCard>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PauseQ />
    <ChoiceRow x={60} y={450} size={52} gap={16} />
    <Strip seq={[[0, Q5]]} cx={700} y={640} scale={0.7} roles={INF} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split into 5 and 9 ----------
const Split: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const seq: Seq = [[0, Q5], [w(3, 'five'), ['5', '?', '?', '?', '5']]];
  return (
    <>
      <Strip seq={seq} cx={960} y={560} roles={w(3, 'five')} />
      <EqSplit x={960} y={170} center end={L4} parts={[[T`45 =`, w(0, 'forty-five')], [T`5`, w(0, 'five')], [T`\times`, w(0, 'times')], [T`9`, w(0, 'nine')]]} size={96} />
      <Win from={0} to={L2}>
        <Label x={960} y={330} center start={w(0, 'share')} size={64} weight={900} color={VIO}>no shared factors</Label>
      </Win>
      <Chip x={700} y={310} center start={w(1, 'five')} end={L3} color={GRN} soft size={84}>÷ 5</Chip>
      <Chip x={1220} y={310} center start={w(1, 'nine')} end={L3} color={VIO} soft size={84}>÷ 9</Chip>
      <Chip x={1260} y={420} center start={w(2, 'zero')} end={L4} color={GRN} soft size={60}>0 or 5</Chip>
      <Chip x={660} y={420} center start={w(2, 'matches')} end={L4} color={GRN} soft size={60}>0 or 5</Chip>
      <ZeroDrop x={660} y={585} start={w(3, 'zero')} />
      <Label x={960} y={330} center start={w(3, 'start')} size={64} weight={900} color={RED}>first digit ≠ 0</Label>
    </>
  );
};

// ---------- the table: second digit | so far | middle ----------
type TRow = { d: number; dAt: number; so?: [number, number]; mid?: [string, number][] };
const TCOL = [1070, 1360, 1690];
const RT0 = 238, RST = 58;
const RTable: React.FC<{ rows: TRow[]; headAt: number; end?: number; lit?: [number, number, number]; focus?: [number, number] }> = ({ rows, headAt, end = INF, lit, focus }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = ease(f, headAt, 10) * (1 - ease(f, end - 7, 7));
  const heads: [string, string][] = [['y', VIO], ['so far', GRN], ['z', AMB]];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 960, top: 150, width: 900, height: 682, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 28 }} />
      {heads.map(([t, c], i) => (
        <div key={t} style={{ position: 'absolute', left: TCOL[i] - 120, width: 240, textAlign: 'center', top: 166, fontSize: 52, fontWeight: 900, color: c, fontStyle: t.length === 1 ? 'italic' : 'normal' }}>{t}</div>
      ))}
      {rows.map((r) => {
        const top = RT0 + r.d * RST;
        const isLit = lit && lit[0] === r.d && f >= lit[1] && f < lit[2];
        const dim = focus && f >= focus[1] && r.d !== focus[0] ? 1 - 0.7 * ease(f, focus[1], 10) : 1;
        const cell = (x: number, c: string, at0: number, node: React.ReactNode) => (
          <div style={{ position: 'absolute', left: x - 110, width: 220, textAlign: 'center', top, lineHeight: `${RST}px`, fontSize: 54, fontWeight: 900, color: c, opacity: ease(f, at0, 8), whiteSpace: 'nowrap' }}>{node}</div>
        );
        return (
          <div key={r.d} style={{ opacity: dim }}>
            {isLit && <div style={{ position: 'absolute', left: 985, top: top - 2, width: 850, height: 62, borderRadius: 16, background: AT, border: `3px solid ${AMB}`, boxSizing: 'border-box' }} />}
            {cell(TCOL[0], VIO, r.dAt, String(r.d))}
            {r.so && cell(TCOL[1], GRN, r.so[1], String(r.so[0]))}
            {r.mid && cell(TCOL[2], '#b87400', r.mid[0][1], r.mid.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}>{i > 0 ? ', ' : ''}{t}</span>))}
          </div>
        );
      })}
    </div>
  );
};
const SO = (d: number) => 10 + 2 * d;
const done = (d: number, mid: string[]): TRow => ({ d, dAt: -100, so: [SO(d), -100], mid: mid.map((m): [string, number] => [m, -100]) });
const FIRST4: TRow[] = [done(0, ['8']), done(1, ['6']), done(2, ['4']), done(3, ['2'])];
const ALL_ROWS: TRow[] = [...FIRST4, done(4, ['0', '9']), done(5, ['7']), done(6, ['5']), done(7, ['3']), done(8, ['1']), done(9, ['8'])];
const LEGEND = 'y: second digit · z: middle';

// ---------- solution 1: the nine test ----------
const Nine: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const seq: Seq = [
    [0, FIVE('?', '?')], [w(1, 'second'), FIVE()],
    [w(2, 'zero'), FIVE('0')], [w(2, 'eight'), FIVE('0', '8')],
    [w(3, 'one'), FIVE('1')], [w(3, 'six'), FIVE('1', '6')],
    [w(3, 'two'), FIVE('2')], [w(3, 'four'), FIVE('2', '4')],
    [w(3, 'three'), FIVE('3')], [w(3, 'two', 0, 0, 1), FIVE('3', '2')],
  ];
  const rows: TRow[] = [
    { d: 0, dAt: w(2, 'zero'), so: [10, w(2, 'ten')], mid: [['8', w(2, 'eight')]] },
    { d: 1, dAt: w(3, 'one'), so: [12, w(3, 'twelve')], mid: [['6', w(3, 'six')]] },
    { d: 2, dAt: w(3, 'two'), so: [14, w(3, 'gives')], mid: [['4', w(3, 'four')]] },
    { d: 3, dAt: w(3, 'three'), so: [16, w(3, 'gives', 0, 0, 1)], mid: [['2', w(3, 'two', 0, 0, 1)]] },
  ];
  return (
    <>
      <Strip seq={seq} cx={480} y={170} scale={0.8} roles={0} />
      <Label x={100} y={330} start={w(1, 'second')} size={48} weight={800} color={C.muted}>{LEGEND}</Label>
      <Win from={0} to={L2}>
        <EqSplit x={100} y={400} parts={[[W('digit sum is a multiple of'), w(0, 'add')], [T`9`, w(0, 'nine')]]} size={64} />
      </Win>
      <Win from={L2}>
        <EqSplit x={100} y={400} parts={[[T`5 + 5 =`, w(1, 'two')], [T`10`, w(1, 'ten')]]} />
        <EqSplit x={100} y={500} parts={[[T`10`, w(1, 'second')], [T`{}+ 2y`, w(1, 'double')], [T`{}+ z`, w(1, 'middle')]]} />
      </Win>
      <Win from={L3}>
        <EqSplit x={100} y={640} parts={[[T`10 + 8 =`, w(2, 'reach')], [T`18`, w(2, 'eighteen')]]} />
      </Win>
      <RTable rows={rows} headAt={w(1, 'second')} />
    </>
  );
};

// ---------- solution 1: four is special ----------
const Four: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const seq: Seq = [
    [0, FIVE('4')], [w(1, 'zero'), FIVE('4', '0')], [w(1, 'nine'), FIVE('4', '9')],
    [w(2, 'five'), FIVE('5')], [w(2, 'seven'), FIVE('5', '7')], [w(2, 'six'), FIVE('6')], [w(2, 'five', 0, 0, 1), FIVE('6', '5')],
    [w(2, 'seven', 0, 0, 1), FIVE('7')], [w(2, 'three'), FIVE('7', '3')], [w(2, 'eight'), FIVE('8')], [w(2, 'one'), FIVE('8', '1')],
    [L4, FIVE('9')], [w(3, 'eight'), FIVE('9', '8')], [L5, FIVE('4')],
  ];
  const rows: TRow[] = [
    ...FIRST4,
    { d: 4, dAt: w(0, 'four'), so: [18, w(0, 'eighteen')], mid: [['0', w(1, 'zero')], ['9', w(1, 'nine')]] },
    { d: 5, dAt: w(2, 'five'), so: [20, w(2, 'twenty')], mid: [['7', w(2, 'seven')]] },
    { d: 6, dAt: w(2, 'six'), so: [22, w(2, 'gives')], mid: [['5', w(2, 'five', 0, 0, 1)]] },
    { d: 7, dAt: w(2, 'seven', 0, 0, 1), so: [24, w(2, 'gives', 0, 0, 1)], mid: [['3', w(2, 'three')]] },
    { d: 8, dAt: w(2, 'eight'), so: [26, w(2, 'gives', 0, 0, 2)], mid: [['1', w(2, 'one')]] },
    { d: 9, dAt: w(3, 'nine'), so: [28, w(3, 'twenty-eight', 0, 6)], mid: [['8', w(3, 'eight')]] },
  ];
  return (
    <>
      <Strip seq={seq} cx={480} y={170} scale={0.8} roles={0} />
      <Label x={100} y={330} start={0} size={48} weight={800} color={C.muted}>{LEGEND}</Label>
      <Win from={0} to={L2}>
        <EqSplit x={100} y={400} parts={[[T`10`, w(0, 'ten')], [T`{}+ 4 + 4`, w(0, 'fours')], [T`= 18`, w(0, 'eighteen')]]} />
        <DivChip x={100} y={510} start={w(0, 'multiple')} size={64} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={400} parts={[[T`18 + 0 =`, w(1, 'zero')], [T`18`, w(1, 'zero', 0, 8)]]} />
        <EqSplit x={600} y={400} parts={[[T`54045`, w(1, 'zero', 0, 14)]]} color={OK} />
        <EqSplit x={100} y={510} parts={[[T`18 + 9 =`, w(1, 'nine')], [T`27`, w(1, 'twenty-seven')]]} />
        <EqSplit x={600} y={510} parts={[[T`54945`, w(1, 'twenty-seven', 0, 10)]]} color={OK} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={400} parts={[[T`28 + 8 =`, w(3, 'eight')], [T`36`, w(3, 'thirty-six')]]} />
      </Win>
      <Win from={L5}>
        <Label x={100} y={400} start={w(4, 'two')} size={64} weight={900} color={C.ink}>middles are 9 apart</Label>
        <Chip x={100} y={510} start={w(4, 'zero')} color={AMB} size={64}>0 and 9</Chip>
      </Win>
      <RTable rows={rows} headAt={-100} lit={[4, w(0, 'four'), L3]} focus={[4, w(4, 'only')]} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const NUMS = ['50805', '51615', '52425', '53235', '54045', '54945', '55755', '56565', '57375', '58185', '59895'];
const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L2 = at(scene, 1);
  const t11 = w(1, 'eleven');
  const tb = w(1, 'palindromes');
  const Swap: React.FC = () => {
    const g = useCurrentFrame();
    return <Tex tex={g >= t11 ? '11' : '?'} size={64} color={g >= t11 ? OK : C.ink} />;
  };
  return (
    <>
      <Strip seq={[[0, FIVE()]]} cx={480} y={170} scale={0.8} roles={0} />
      <Win from={0}>
        <EqSplit x={100} y={340} parts={[[T`10`, w(0, 'ten')], [W('second digits'), w(0, 'second')]]} />
        <EqSplit x={100} y={440} parts={[[T`1`, w(0, 'one')], [W('middle each'), w(0, 'middle')]]} />
        <EqSplit x={100} y={540} parts={[[T`+ 1`, w(0, 'one', 0, 0, 1)], [W('extra, for the 4'), w(0, 'extra')]]} />
        <EqSplit x={100} y={640} parts={[[T`10 + 1 =`, w(0, 'that')], [<Swap key="s" />, w(0, 'that')]]} />
      </Win>
      <RTable rows={ALL_ROWS} headAt={-100} end={L2} lit={[4, -100, INF]} />
      {NUMS.map((n, k) => f >= t11 + k * 3 && (
        <div key={n} style={{ position: 'absolute', left: k < 6 ? 1010 : 1330, top: 200 + (k % 6) * 88, fontSize: 64, fontWeight: 900, letterSpacing: 2, color: n === '54045' || n === '54945' ? '#b87400' : C.ink, transform: `scale(${pop(f, t11 + k * 3)})`, transformOrigin: '0 50%' }}>{n}</div>
      ))}
      <ChoiceRow x={60} y={770} size={48} gap={12} start={L2} greenAt={w(1, 'choice')} />
      <Confetti x={1740} y={680} start={lineEnd(scene, 1)} seed={7} />
      <Badge x={1740} y={680} value="11" start={tb} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: pick the target sum ----------
const BX0 = 140, BX1 = 1780, BY = 560;
const bx = (v: number) => BX0 + (v / 37) * (BX1 - BX0);
const TotalBar: React.FC<{ scene: Scene; end: number }> = ({ scene, end }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const gAt = w(0, 'give'), aAt = w(0, 'three'), l1 = at(scene, 1);
  const gp = ease(f, gAt, 16), ap = ease(f, aAt, 40);
  const mk3 = (v: number, s: number) => f >= s && (
    <div key={v}>
      <div style={{ position: 'absolute', left: bx(v) - 22, top: BY + 8, width: 44, height: 44, borderRadius: '50%', background: OK, border: '5px solid #fff', boxSizing: 'border-box', transform: `scale(${pop(f, s)})` }} />
      <div style={{ position: 'absolute', left: bx(v) - 60, width: 120, textAlign: 'center', top: BY + 80, fontSize: 60, fontWeight: 900, opacity: ease(f, s, 8) }}>{v}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: BX0, top: BY, width: bx(10) - BX0, height: 60, background: GRN, borderRadius: '18px 0 0 18px', transformOrigin: '0 50%', transform: `scaleX(${gp})` }} />
      <div style={{ position: 'absolute', left: bx(10), top: BY, width: bx(37) - bx(10), height: 60, background: AMB, borderRadius: '0 18px 18px 0', transformOrigin: '0 50%', transform: `scaleX(${ap})` }} />
      <Win from={0} to={l1}>
        <Label x={(bx(0) + bx(10)) / 2} y={BY - 90} center start={w(0, 'ten')} size={60} weight={900} color={GRN}>5 + 5 = 10</Label>
        <Label x={(bx(10) + bx(37)) / 2} y={BY - 90} center start={w(0, 'twenty-seven')} size={60} weight={900} color="#b87400">9 + 9 + 9 = 27</Label>
      </Win>
      <Label x={bx(10)} y={BY - 90} center start={w(1, 'ten')} size={60} weight={900}>10</Label>
      <Label x={bx(37)} y={BY - 90} center start={w(1, 'thirty-seven')} size={60} weight={900}>37</Label>
      {mk3(18, w(1, 'eighteen'))}
      {mk3(27, w(1, 'twenty-seven'))}
      {mk3(36, w(1, 'thirty-six'))}
    </div>
  );
};
const CZ = (k: number) => 260 + k * 150;
const Sol2: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L = (i: number) => at(scene, i);
  const zs = sq(scene, 3, 'zero two four six eight', 'must be even');
  const os = sq(scene, 5, 'one three five seven nine', 'odd');
  const seq: Seq = [
    [0, FIVE()],
    [w(6, 'nines'), FIVE('9')], [w(6, 'eight'), FIVE('9', '8')],
  ];
  const ZSET = [0, 2, 4, 6, 8], YSET = [4, 3, 2, 1, 0];
  return (
    <>
      <Strip seq={seq} cx={480} y={150} scale={0.7} roles={0} />
      <TotalBar scene={scene} end={L(2)} />
      <Label x={100} y={285} start={0} size={48} weight={800} color={C.muted}>{LEGEND}</Label>
      {/* 18 and 27 and 36 */}
      <Chip x={1420} y={330} start={w(4, 'five')} color={GRN} size={60}>18 → 5 ways</Chip>
      <Chip x={1420} y={440} start={w(5, 'five', 0, 0, 1)} color={GRN} size={60}>27 → 5 ways</Chip>
      <Chip x={1420} y={550} start={w(6, 'one')} color={GRN} size={60}>36 → 1 way</Chip>
      <Win from={L(2)} to={L(5)}>
        <EqSplit x={100} y={370} parts={[[T`18 - 10 =`, w(2, 'eighteen')], [T`8`, w(2, 'eight')]]} />
        <EqSplit x={100} y={480} parts={[[T`2y`, w(2, 'doubled')], [T`{}+ z`, w(2, 'middle')], [T`= 8`, w(2, 'middle', 0, 14)]]} />
        <Chip x={720} y={486} start={w(3, 'doubling')} color={VIO} soft size={52}>2y is even</Chip>
        <Label x={100} y={600} start={zs[0] - 20} size={60} weight={900} color="#b87400">z</Label>
        {ZSET.map((v, k) => <Chip key={v} x={CZ(k)} y={600} center start={zs[k]} color={AMB} size={56}>{v}</Chip>)}
        <Label x={100} y={720} start={w(4, 'leaves')} size={60} weight={900} color={VIO}>y</Label>
        {YSET.map((v, k) => <Chip key={v} x={CZ(k)} y={720} center start={w(4, 'leaves') + k * 8} color={VIO} size={56}>{v}</Chip>)}
      </Win>
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={100} y={370} parts={[[T`27 - 10 =`, w(5, 'twenty-seven')], [T`17`, w(5, 'seventeen')]]} />
        <EqSplit x={100} y={480} parts={[[T`2y`, w(5, 'more')], [T`{}+ z`, w(5, 'more', 0, 8)], [T`= 17`, w(5, 'more', 0, 16)]]} />
        <Chip x={720} y={486} start={w(5, 'odd')} color={VIO} soft size={52}>z is odd</Chip>
        <Label x={100} y={600} start={w(5, 'odd')} size={60} weight={900} color="#b87400">z</Label>
        {[1, 3, 5, 7, 9].map((v, k) => <Chip key={v} x={CZ(k)} y={600} center start={os[k]} color={AMB} size={56}>{v}</Chip>)}
        <Label x={100} y={720} start={os[0] + 10} size={60} weight={900} color={VIO}>y</Label>
        {[8, 7, 6, 5, 4].map((v, k) => <Chip key={v} x={CZ(k)} y={720} center start={os[k] + 12} color={VIO} size={56}>{v}</Chip>)}
      </Win>
      <Win from={L(6)} to={L(7)}>
        <EqSplit x={100} y={400} parts={[[T`36 - 10 =`, w(6, 'thirty-six')], [T`26`, w(6, 'twenty-six')]]} />
        <EqSplit x={100} y={510} parts={[[T`9 + 9 + 8 =`, w(6, 'nines')], [T`26`, w(6, 'do')]]} lastColor={OK} />
        <EqSplit x={100} y={620} parts={[[T`8 + 8 + 9 = 25`, w(6, 'smaller')]]} />
        <Label x={640} y={626} start={w(6, 'falls')} size={60} weight={900} color={RED}>too small</Label>
      </Win>
      <Win from={L(7)}>
        <EqSplit x={100} y={380} parts={[[T`5 + 5 + 1 =`, w(7, 'five')], [T`11`, w(7, 'eleven')], [T`\checkmark`, w(7, 'again')]]} size={80} lastColor={OK} />
        <Card x={160} y={690} w={1600} h={130} start={w(7, 'pick')} color={GRN} />
        <Label x={960} y={719} center start={w(7, 'pick')} size={60} weight={900} color={GRN}>Only a few totals fit? Pick by sum!</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Num: React.FC<{ cx: number; y: number; start: number; end?: number; text: string; size?: number; color?: string }> = ({ cx, y, start, end = INF, text, size = 84, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, letterSpacing: 3, color, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}>{text}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const N = (i: number) => (i + 1 < scene.lines.length ? at(scene, i + 1) : scene.frames);
  const red: Record<number, number> = { 1: w(0, 'ten'), 0: w(1, 'nine'), 3: w(2, 'twenty'), 4: w(3, 'twenty-two') };
  const mg = w(4, 'but');
  const m = ease(f, mg, 30);
  return (
    <>
      <ChoiceRow x={960} y={150} center size={56} gap={20} red={red} />
      {/* B */}
      <Win from={at(scene, 0)} to={N(0)}>
        <Card x={260} y={330} w={1400} h={330} start={w(0, 'ten')} />
        <EqSplit x={330} y={370} parts={[[T`10`, w(0, 'ten')], [W('second digits,'), w(0, 'second')], [T`1`, w(0, 'one')], [W('middle each'), w(0, 'middle')]]} />
        <EqSplit x={330} y={500} parts={[[T`54945`, w(0, 'middle')]]} size={76} />
        <EqSplit x={660} y={500} parts={[[T`54045`, w(0, 'misses')]]} size={76} color={RED} />
        <Label x={950} y={514} start={w(0, 'misses')} size={56} weight={900} color={RED}>missed!</Label>
      </Win>
      {/* A */}
      <Win from={at(scene, 1)} to={N(1)}>
        <Card x={260} y={330} w={1400} h={330} start={w(1, 'nine')} />
        <EqSplit x={330} y={400} parts={[[T`54045`, w(1, 'both')]]} size={84} color={RED} />
        <EqSplit x={680} y={400} parts={[[T`54945`, w(1, 'palindromes')]]} size={84} color={RED} />
        <Label x={330} y={540} start={w(1, 'with')} size={56} weight={900} color={RED}>both left out: second digit 4</Label>
      </Win>
      {/* D */}
      <Win from={at(scene, 2)} to={N(2)}>
        <Card x={260} y={330} w={1400} h={330} start={w(2, 'twenty')} />
        <EqSplit x={330} y={370} parts={[[T`10 \times 2 =`, w(2, 'twenty')], [T`20`, w(2, 'twenty', 0, 4)]]} />
        <EqSplit x={330} y={500} parts={[[W('second digit 0:'), w(2, 'second')], [T`8`, w(2, 'digit')]]} />
        <Label x={880} y={510} start={w(2, 'middles')} size={56} color={RED}>second middle</Label>
        <Strike x={866} y={548} w={410} start={w(2, 'but')} />
      </Win>
      {/* E */}
      <Win from={at(scene, 3)}>
        <Card x={260} y={330} w={1400} h={400} start={w(3, 'twenty-two')} />
        <EqSplit x={330} y={370} parts={[[T`11 \times 2 =`, w(3, 'counted')], [T`22`, w(3, 'twice')]]} />
        <Num cx={700 + 260 * m} y={500} start={w(3, 'forwards')} text="52425" />
        <Num cx={1220 - 260 * m} y={500} start={w(3, 'backwards')} end={m > 0.98 ? 0 : INF} text="52425" />
        <Win from={0} to={mg}>
          <Label x={700} y={620} center start={w(3, 'forwards')} size={56} color={GRN}>forwards →</Label>
          <Label x={1220} y={620} center start={w(3, 'backwards')} size={56} color={VIO}>← backwards</Label>
        </Win>
        <Label x={960} y={620} center start={w(4, 'same')} size={64} weight={900} color={OK}>same number</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => (
  <QCard x={x} y={y} w={w} sz={sz}>
    How many {mk(m1, 'five-digit palindromes')} are {mk(m2, 'multiples of 15')}?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ x={110} y={280} w={1700} sz={58} m1={w(0, 'five-digit')} m2={w(0, 'multiples')} />
      <Mirror cx={900} y={560} scale={0.9} start={w(0, 'palindromes', 0, 10)} />
      <Strip seq={[[0, Q5]]} cx={900} y={560} scale={0.9} roles={INF} arcs={w(0, 'palindromes')} />
      <Chip x={1370} y={585} start={w(0, 'fifteen')} color={AMB} soft size={84}>÷ 15</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={280} w={1290} sz={52} />
    <Strip seq={[[0, Q5]]} cx={700} y={580} scale={0.8} roles={INF} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const ms = sq(scene, 2, 'zero three six nine', 'can be');
  const o = sq(scene, 3, 'two five eight', 'like');
  const seq: Seq = [[0, Q5], [w(0, 'five', 0, 0, 1), FIVE()]];
  const t33 = w(5, 'thirty-three');
  const Swap33: React.FC = () => {
    const g = useCurrentFrame();
    return <Tex tex={g >= t33 ? '33' : '?'} size={84} color={g >= t33 ? OK : C.ink} />;
  };
  return (
    <>
      <Strip seq={seq} cx={1400} y={150} scale={0.6} roles={w(0, 'five', 0, 0, 1)} />
      <Win from={0} to={L2}>
        <EqSplit x={100} y={300} parts={[[T`15 =`, w(0, 'fifteen')], [T`5`, w(0, 'five')], [T`{}\times 3`, w(0, 'times', 0, 6)]]} />
        <EqSplit x={100} y={410} parts={[[W('digit sum is a multiple of'), w(0, 'digits')], [T`3`, w(0, 'three', 0, 0, 1)]]} size={64} />
      </Win>
      <Win from={L2} to={L4}>
        <Label x={100} y={285} start={L2} size={48} weight={800} color={C.muted}>{LEGEND}</Label>
        <EqSplit x={100} y={360} parts={[[T`10 + 1 + 1 =`, w(1, 'one')], [T`12`, w(1, 'twelve')]]} />
        <EqSplit x={100} y={470} parts={[[T`10 + 4 + 4 =`, w(1, 'four')], [T`18`, w(1, 'eighteen')]]} />
        <EqSplit x={100} y={580} parts={[[T`10 + 7 + 7 =`, w(1, 'seven')], [T`24`, w(1, 'twenty-four')]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Label x={100} y={690} start={w(2, 'middle')} size={60} weight={900} color="#b87400">z</Label>
        {[0, 3, 6, 9].map((v, k) => <Chip key={v} x={250 + k * 140} y={690} center start={ms[k]} color={AMB} size={56}>{v}</Chip>)}
      </Win>
      <Win from={L3}>
        <EqSplit x={1000} y={330} parts={[[T`3 \times 4 =`, w(2, 'three', 0, 0, 1)], [T`12`, w(2, 'twelve')]]} size={76} />
      </Win>
      <Win from={L4}>
        <Label x={100} y={285} start={L4} size={48} weight={800} color={C.muted}>{LEGEND}</Label>
        <EqSplit x={100} y={360} parts={[[T`y =`, w(3, 'other')], [T`0, 2, 3, 5, 6, 8, 9`, w(3, 'seven')]]} size={64} />
        <EqSplit x={100} y={470} parts={[[T`10 + 0 + 0 =`, w(3, 'off')], [T`10`, w(3, 'off', 0, 6)]]} />
        <Label x={660} y={476} start={w(3, 'one')} size={56} weight={900} color={RED}>1 past 9</Label>
        <Label x={100} y={590} start={w(3, 'middles')} size={60} weight={900} color="#b87400">z</Label>
        {[2, 5, 8].map((v, k) => <Chip key={v} x={250 + k * 140} y={590} center start={o[k]} color={AMB} size={56}>{v}</Chip>)}
      </Win>
      <Win from={L5}>
        <EqSplit x={1000} y={450} parts={[[T`7 \times 3 =`, w(4, 'seven')], [T`21`, w(4, 'twenty-one')]]} size={76} />
        <EqSplit x={1000} y={570} parts={[[T`12 + 21 =`, w(4, 'twelve')], [<Swap33 key="s" />, w(4, 'is')]]} size={84} />
      </Win>
      <Confetti x={1740} y={730} start={end} seed={11} />
      <Badge x={1740} y={730} value="33" start={w(5, 'thirty-three', 0, 2)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <Strip seq={[[0, FIVE('?', '?')]]} cx={960} y={170} scale={0.8} roles={0} hot={[[0, w(0, 'five')], [4, w(0, 'five')], [1, w(0, 'nine')], [2, w(0, 'nine')], [3, w(0, 'nine')]]} />
        <Chip x={960} y={420} center start={w(0, 'five')} end={L2} color={GRN} soft size={64}>5 test: locks the outside</Chip>
        <Chip x={960} y={550} center start={w(0, 'nine')} end={L2} color={VIO} soft size={64}>9 test: picks the inside</Chip>
        <Label x={960} y={420} center start={w(1, 'zero')} size={72} weight={900} color={C.ink}>0 works?</Label>
        <Label x={960} y={530} center start={w(1, 'check')} size={84} weight={900} color={VIO}>check 9!</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you later!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-nine': Nine,
  'sol1-four': Four,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): five blank tiles, mirror arcs and line, a ÷ 45 chip. No answer, no digits.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="u">Ones <span style={{ color: RED }}>Fit?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <svg width={600} height={110} viewBox="0 0 600 110" style={{ marginBottom: -26 }}>
        <path d="M 52 104 C 52 6 548 6 548 104" fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
        <path d="M 176 104 C 176 46 424 46 424 104" fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'relative', display: 'flex', gap: 8 }}>
        <div style={{ position: 'absolute', left: 296, top: -14, height: 168, borderLeft: `8px dashed ${VIO}`, opacity: 0.8 }} />
        {['?', '?', '?', '?', '?'].map((t, i) => (
          <div key={i} style={{ width: 112, height: 140, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, position: 'relative', color: VIO, background: `linear-gradient(${ROLE[i].bg}, ${ROLE[i].bg}), #fff`, border: `6px solid ${ROLE[i].bd}` }}>{t}</div>
        ))}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 45</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
