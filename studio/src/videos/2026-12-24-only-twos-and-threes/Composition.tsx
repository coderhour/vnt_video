import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { interpolate } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-only-twos-and-threes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; 
const OK = C.green;
const VIO = C.violet; 
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const RS = 'rgba(239, 67, 67, 0.13)';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` of line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  let c = 0;
  for (const [t, f] of WS(s, i)) {
    if (t === word && c++ === nth) return s.lines[i].from + f;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; gap?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, gap = 14, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A pill whose text arrives in pieces (a number shows only when said). */
const Tag: React.FC<{ x: number; y: number; parts: [string, number][]; color: string; soft?: boolean; size?: number; end?: number; center?: boolean }> = ({
  x, y, parts, color, soft = true, size = 52, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = parts[0][1];
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, s0)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, s0, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'pre',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: i === 0 ? 1 : ease(f, s, 6) }}>{t}</span>)}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 900, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The puzzle's variables: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

const a_ = vc('a');
const b_ = vc('b');
const E3 = T`2^{${a_}} \times 3^{${b_}}`;
const E5 = T`2^{${a_}} \times 5^{${b_}}`;

// ---------- question cards and the five value chips (no letters: a and b are the puzzle's variables) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(g(0), 'whole numbers from 1 to 1000')} can be written as {mk(g(1), <span style={{ whiteSpace: 'nowrap' }}><Tex tex={E3} size={70} /></span>)}, where <V>a</V> and <V>b</V> are {mk(g(2), 'whole numbers')} and {mk(g(3), '0 is allowed')}?
    </div>
  );
};
const QCardV: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (k: number) => m[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers from {mk(g(0), '1 to 200')} can be written as {mk(g(1), <span style={{ whiteSpace: 'nowrap' }}><Tex tex={E5} size={70} /></span>)}, where <V>a</V> and <V>b</V> are whole numbers and {mk(g(2), '0 is allowed')}?
    </div>
  );
};
const CHOICES = ['36', '39', '40', '41', '45'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; center?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 2 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              {c}{green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- the table: one row per power, chips doubling (or tripling) to the right, a count pill at the end ----------
type Chip = { v: string; at: number; bad?: boolean; glow?: number; blank?: boolean };
type TRow = { label: string; labelAt: number; chips: Chip[]; count?: [string, number]; hi?: [number, number]; dots?: [number, number, number]; prefix?: [string, number] };
const CW = (c: Chip) => (c.blank ? 53 : 22 + 31 * c.v.length);
const GAP = 10;
const Tbl: React.FC<{ rows: TRow[]; y0: number; pitch: number; h: number; x0: number; pillX: number; labelC: string; c0: string; c1: string; dim?: number; pulse?: number; fade?: number }> = ({
  rows, y0, pitch, h, x0, pillX, labelC, c0, c1, dim = 1, pulse = INF, fade = 1,
}) => {
  const f = useCurrentFrame();
  const pp = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim * fade }}>
      {rows.map((r, ri) => {
        const y = y0 + ri * pitch;
        let x = x0;
        const xs = r.chips.map((c) => { const cx = x; x += CW(c) + GAP; return cx; });
        const band = r.hi ? ease(f, r.hi[0], 8) * (1 - ease(f, r.hi[1] - 8, 8)) : 0;
        return (
          <div key={ri}>
            {band > 0.01 && <div style={{ position: 'absolute', left: 30, top: y - 8, width: pillX + 130 - 30, height: h + 16, borderRadius: 22, background: VT, opacity: band }} />}
            {f >= r.labelAt && <div style={{ position: 'absolute', left: 50, top: y, height: h, width: 240, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, color: labelC, whiteSpace: 'nowrap', opacity: ease(f, r.labelAt, 8), transform: `scale(${1 + 0.12 * pp})`, transformOrigin: '0 50%' }}>{r.label}</div>}
            {r.prefix && f >= r.prefix[1] && <div style={{ position: 'absolute', left: x0 - 110, top: y, height: h, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, r.prefix[1], 8) }}>{r.prefix[0]}</div>}
            {r.chips.map((c, ci) => {
              if (f < c.at) return null;
              const gl = c.glow !== undefined && f >= c.glow ? 0.5 + 0.5 * Math.sin((f - c.glow) / 5) : 0;
              const bg = c.bad ? RS : ci === 0 ? c0 : c1;
              return (
                <div key={ci} style={{ position: 'absolute', left: xs[ci], top: y, width: CW(c), height: h, boxSizing: 'border-box', borderRadius: 16, background: bg, border: c.bad ? `4px solid ${RED}` : '4px solid transparent', color: c.bad ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, boxShadow: gl > 0 ? `0 0 0 ${6 * gl}px rgba(33,196,93,0.55)` : '0 3px 10px rgba(30,40,80,0.14)', transform: `scale(${Math.min(1.08, pop(f, c.at)) * (1 + 0.1 * gl)})` }}>
                  {c.blank ? '' : c.v}
                  {c.bad && <div style={{ position: 'absolute', left: 4, top: '50%', width: (CW(c) - 8) * ease(f, c.at + 4, 10), height: 6, marginTop: -3, borderRadius: 3, background: RED, transform: 'rotate(-10deg)', transformOrigin: '0 50%' }} />}
                </div>
              );
            })}
            {r.dots && f >= r.dots[1] && f < r.dots[2] && <div style={{ position: 'absolute', left: xs[r.dots[0]], top: y, height: h, display: 'flex', alignItems: 'center', fontSize: 64, fontWeight: 900, color: MET, opacity: ease(f, r.dots[1], 6) }}>…</div>}
            {r.count && f >= r.count[1] && <div style={{ position: 'absolute', left: pillX, top: y, height: h, boxSizing: 'border-box', borderRadius: 999, padding: '0 30px', background: '#fff', color: OK, border: `4px solid ${OK}`, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, r.count[1])})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{r.count[0]}</div>}
          </div>
        );
      })}
    </div>
  );
};

const geo = (s: number, m: number, N: number) => { const o: number[] = []; for (let v = s; v <= N; v *= m) o.push(v); return o; };
const T3 = [0, 1, 2, 3, 4, 5, 6].map((k) => geo(3 ** k, 2, 1000)); // rows of doubles, one per power of 3
const T2 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => geo(2 ** k, 3, 1000)); // rows of triples, one per power of 2
const T5 = [0, 1, 2, 3].map((k) => geo(5 ** k, 2, 200));
if (T3.map((r) => r.length).join() !== '10,9,7,6,4,3,1' || T2.map((r) => r.length).join() !== '7,6,6,5,4,4,3,2,2,1' || T5.map((r) => r.length).join() !== '8,6,4,1') throw new Error('table rows changed');
const LAB3 = ['no 3s', 'one 3', 'two 3s', 'three 3s', 'four 3s', 'five 3s', 'six 3s'];
const LAB2 = ['no 2s', 'one 2', 'two 2s', 'three 2s', 'four 2s', 'five 2s', 'six 2s', 'seven 2s', 'eight 2s', 'nine 2s'];
const LAB5 = ['no 5s', 'one 5', 'two 5s', 'three 5s'];
const chips = (vals: number[], times: number[], ghost?: [number, number]): Chip[] => {
  if (vals.length !== times.length) throw new Error('chip times');
  const c: Chip[] = vals.map((v, i) => ({ v: String(v), at: times[i] }));
  if (ghost) c.push({ v: String(ghost[0]), at: ghost[1], bad: true });
  return c;
};
const PRE = -50;
const T1 = { y0: 140, pitch: 98, h: 78, x0: 300, pillX: 1385, labelC: VIO, c0: VIO, c1: GRN };
/** The finished doubling table (counts, no total). */
const fullT3 = (): TRow[] => T3.map((r, k) => ({ label: LAB3[k], labelAt: PRE, chips: chips(r, r.map(() => PRE), k === 0 ? [1024, PRE] : k === 6 ? [1458, PRE] : undefined), count: [String(r.length), PRE] }));

// ---------- bits ----------
const Tile: React.FC<{ s: number; fs?: number; c?: string; children?: React.ReactNode; solid?: boolean }> = ({ s, fs = 80, c = VIO, children, solid = false }) => (
  <div style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.18, background: solid ? c : '#fff', border: `6px solid ${c}`, color: solid ? '#fff' : c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900 }}>{children}</div>
);
const Op: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.ink }) => <span style={{ fontSize: 110, fontWeight: 900, color, lineHeight: 1 }}>{children}</span>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (word: string, nth = 0) => wd(scene, 0, word, nth);
  return (
    <>
      <Parts x={960} y={300} center gap={50} parts={[
        [<Tile key="a" s={220} c={GRN} fs={140} solid>2</Tile>, w('twos')],
        [<Op key="m">×</Op>, w('and')],
        [<Tile key="b" s={220} fs={140} solid>3</Tile>, w('threes')],
      ]} />
      <Label x={960} y={640} start={w('numbers')} size={84}>How many numbers?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 4, 'thirty-six'), wd(scene, 4, 'thirty-nine'), wd(scene, 4, 'forty'), wd(scene, 4, 'forty-one'), wd(scene, 4, 'forty-five')];
  return (
    <>
      <QCard x={60} y={160} w={1800} sz={54} m={[wd(scene, 1, 'whole'), wd(scene, 2, 'two'), wd(scene, 3, 'whole'), wd(scene, 3, 'zero')]} />
      <ChoiceRow x={960} y={640} center size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={352} size={48} />
      <Tag x={900} y={352} parts={[['multiply some ', w(0, 'multiply')], ['2s', w(0, 'twos')], [' and some ', w(0, 'some', 1)], ['3s', w(0, 'threes')]]} color={VIO} size={52} />
      <Parts x={100} y={470} size={72} gap={18} parts={[[T`2`, w(0, 'two')], [T`\times`, w(0, 'times', 0) + 4], [T`2`, w(0, 'two', 1)], [T`\times`, w(0, 'times', 1)], [T`3`, w(0, 'three')], [T`= 12`, w(0, 'twelve')]]} />
      <Tag x={1000} y={470} parts={[['12 is in ✓', w(0, 'in')]]} color={OK} soft={false} size={56} />
      <Parts x={100} y={585} size={72} gap={18} parts={[[T`10`, w(1, 'ten')], [T`= 2 \times {}`, w(1, 'ten', 1)], [T`\textcolor{#ef4343}{\cancel{5}}`, w(1, 'five')]]} />
      <Tag x={1000} y={585} parts={[['10 is out ✗', w(1, 'out')]]} color={RED} size={56} />
      <Parts x={100} y={700} size={72} gap={18} parts={[[T`2^{0}`, w(2, 'two')], [T`= 1`, w(2, 'one')], [T`\qquad 3^{0}`, w(2, 'three')], [T`= 1`, w(2, 'three') + 12]]} />
      <Tag x={1000} y={700} parts={[['0 is allowed', w(2, 'zero')]]} color={VIO} size={56} end={w(2, 'two')} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={170} />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1, first two rows ----------
const Sol1Twos: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const d = w(2, 'double');
  const r0 = chips(T3[0], [w(1, 'one', 1), w(1, 'two'), w(1, 'four'), w(1, 'eight'), w(1, 'sixteen'), d, d + 6, d + 12, d + 18, w(2, 'twelve')], [1024, w(2, 'thousand')]);
  const t = w(3, 'twelve');
  const r1 = chips(T3[1], [w(3, 'three', 1), w(3, 'six'), t, t + 4, t + 8, t + 12, t + 16, t + 20, w(3, 'seven')]);
  const rows: TRow[] = LAB3.map((lab, k) => ({
    label: lab, labelAt: w(0, 'rows') + k * 8, chips: k === 0 ? r0 : k === 1 ? r1 : [],
    count: k === 0 ? ['10', w(2, 'ten')] : k === 1 ? ['9', w(4, 'nine')] : undefined,
    hi: k === 0 ? [L(1), L(3)] : k === 1 ? [L(3), INF] : undefined,
    dots: k === 0 ? [5, w(1, 'so'), d] : undefined,
  }));
  return (
    <>
      <Tbl rows={rows} {...T1} />
      <Eq x={640} y={238} start={w(1, 'one', 1)} end={L(2)} tex={T`1 = 2^{0} \times 3^{0}`} />
    </>
  );
};

// ---------- solution 1, the other rows ----------
const Sol1Rows: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const rows = fullT3().map((r) => ({ ...r }));
  const t2 = w(0, 'thirty-six');
  rows[2] = { ...rows[2], chips: chips(T3[2], [w(0, 'nine'), w(0, 'eighteen'), t2, t2 + 8, t2 + 16, t2 + 24, w(0, 'seventy-six')]), count: ['7', w(0, 'seven')], hi: [L(0), L(1)] };
  const k3 = w(1, 'keep');
  rows[3] = { ...rows[3], chips: chips(T3[3], [w(1, 'twenty-seven'), k3 + 5, k3 + 13, k3 + 21, k3 + 29, w(1, 'sixty-four')]), count: ['6', w(1, 'six')], hi: [L(1), L(2)] };
  rows[4] = { ...rows[4], chips: chips(T3[4], [w(2, 'eighty-one'), w(2, 'then'), w(2, 'three'), w(2, 'six')]), count: ['4', w(2, 'four')], hi: [L(2), L(3)] };
  rows[5] = { ...rows[5], chips: chips(T3[5], [w(3, 'forty-three'), w(3, 'eighty-six'), w(3, 'seventy-two')]), count: ['3', w(3, 'three')], hi: [L(3), L(4)] };
  rows[6] = { ...rows[6], chips: chips(T3[6], [w(4, 'twenty-nine')], [1458, w(4, 'doubling')]), count: ['1', w(4, 'one')], hi: [L(4), L(5)] };
  const f = useCurrentFrame();
  const dim = 1 - 0.94 * ease(f, L(7), 12);
  return (
    <>
      <Tbl rows={rows} {...T1} dim={dim} pulse={w(6, 'different')} />
      <Parts x={640} y={724} size={60} gap={20} parts={[[T`3 \times 729 = 2187`, w(5, 'two')], [<span key="x" style={{ fontSize: 64, fontWeight: 900, color: RED }}>✗</span>, w(5, 'too')]]} end={L(6)} />
      <Tag x={900} y={585} parts={[['no repeats', w(6, 'twice')]]} color={GRN} soft={false} size={56} end={L(7)} />
      <Parts x={960} y={380} center size={84} gap={14} parts={[
        [T`10`, w(7, 'ten')], [T`{}+ 9`, w(7, 'nine')], [T`{}+ 7`, w(7, 'seven')], [T`{}+ 6`, w(7, 'six')], [T`{}+ 4`, w(7, 'four')], [T`{}+ 3`, w(7, 'three')], [T`{}+ 1`, w(7, 'one')], [T`{}= {?}`, w(7, 'is')],
      ]} />
      <Badge x={960} y={680} value="40" start={L(8)} />
      <Confetti x={960} y={680} start={L(8)} seed={4} />
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- solution 2: the table turns ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const turn = w(0, 'time');
  const out = interpolate(f, [turn, turn + 18], [0, 90], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const back = w(0, 'sort');
  const inn = interpolate(f, [back, back + 16], [-90, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const c0 = [w(1, 'one'), w(1, 'three'), w(1, 'nine'), w(1, 'twenty-seven'), w(1, 'eighty-one'), w(1, 'forty-three'), w(1, 'twenty-nine')];
  const c1 = [w(2, 'one', 1), w(2, 'one', 1) + 5, w(2, 'one', 1) + 10, w(2, 'one', 1) + 15, w(2, 'one', 1) + 20, w(2, 'forty-three')];
  const cnt: [number, number][] = [[7, w(1, 'seven', 1)], [6, w(2, 'six')], [6, w(3, 'six', 1)], [5, w(3, 'five')], [4, w(3, 'four')], [4, w(3, 'four', 1)], [3, w(3, 'three')], [2, w(3, 'two', 1)], [2, w(3, 'two', 2)], [1, w(3, 'one')]];
  const rows: TRow[] = LAB2.map((lab, k) => ({
    label: lab, labelAt: back + k * 4,
    chips: k === 0 ? chips(T2[0], c0) : k === 1 ? chips([1, 3, 9, 27, 81, 243], c1) : T2[k].map((_, i) => ({ v: '', blank: true, at: cnt[k][1] + i * 2 })),
    count: [String(cnt[k][0]), cnt[k][1]],
    prefix: k === 1 ? [T`2 \times`.replace(/\\times/, '×'), w(2, 'one', 1)] : undefined,
  }));
  const dim = 1 - 0.94 * ease(f, L(4), 12);
  const P = { y0: 150, pitch: 68, h: 60, x0: 400, pillX: 1047, labelC: GRN, c0: GRN, c1: VIO };
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, display: out >= 90 ? 'none' : undefined, transform: `rotateY(${out}deg)` }}>
        <Tbl rows={fullT3()} {...T1} />
      </div>
      <div style={{ position: 'absolute', inset: 0, display: f < back ? 'none' : undefined, transform: `rotateY(${inn}deg)` }}>
        <Tbl rows={rows} {...P} dim={dim} pulse={INF} />
      </div>
      <Parts x={1210} y={300} size={60} parts={[[T`1000 \div 2`, w(2, 'most')], [T`= 500`, w(2, 'five')]]} end={L(4)} />
      <Tag x={1210} y={480} parts={[['limit cut in half', w(3, 'cuts')]]} color={VIO} size={52} end={L(4)} />
      <Eq x={1210} y={600} start={w(3, 'limit')} end={L(4)} tex={T`500,\ 250,\ 125,\ \ldots`} size={56} />
      <Parts x={960} y={380} center size={72} gap={12} parts={[
        [T`7`, w(4, 'add')], [T`{}+ 6`, w(4, 'add') + 3], [T`{}+ 6`, w(4, 'add') + 6], [T`{}+ 5`, w(4, 'add') + 9], [T`{}+ 4`, w(4, 'add') + 12], [T`{}+ 4`, w(4, 'add') + 15], [T`{}+ 3`, w(4, 'add') + 18], [T`{}+ 2`, w(4, 'add') + 21], [T`{}+ 2`, w(4, 'add') + 24], [T`{}+ 1`, w(4, 'add') + 27], [T`{}= {?}`, w(4, 'add') + 30],
      ]} />
      <Badge x={960} y={680} value="40" start={w(4, 'forty')} />
      <Confetti x={960} y={680} start={w(4, 'forty')} seed={6} />
      <Chime start={lineEnd(scene, 4)} />
      <Tag x={1210} y={560} parts={[['first way: 7 rows', w(5, 'seven')]]} color={GRN} soft={false} size={52} />
      <Tag x={1210} y={680} parts={[['this way: 10 rows', w(5, 'ten')]]} color={VIO} soft={false} size={52} />
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ y: number; label: string; start: number; on: [number, number] }> = ({ y, label, start, on }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const act = f >= on[0] && f < on[1];
  return (
    <div style={{ position: 'absolute', left: 70, top: y, width: 190, height: 120, boxSizing: 'border-box', borderRadius: 24, background: act ? RED : '#fff', border: `6px solid ${RED}`, color: act ? '#fff' : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: act ? 1 : 0.4, transform: `scale(${pop(f, start)})` }}>{label}</div>
  );
};
const Bubble: React.FC<{ x: number; y: number; start: number; end?: number; v: string; color?: string; w?: number }> = ({ x, y, start, end = INF, v, color = VIO, w = 130 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 18, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, opacity: ease(f, start, 6), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>{v}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const g1 = [1, 3, 9, 27, 81], gw = [53, 53, 53, 84, 84];
  let gx = 380;
  const gxs = gw.map((x) => { const r = gx; gx += x + 16; return r; });
  const g2 = [243, 486, 972, 729], g2t = [w(3, 'forty-three'), w(3, 'eighty-six'), w(3, 'seventy-two'), w(3, 'twenty-nine')];
  const ends = T3.map((r) => r[r.length - 1]);
  return (
    <>
      <TrapChip y={200} label="39" start={L(0)} on={[L(0), L(1)]} />
      <TrapChip y={340} label="41" start={L(1)} on={[L(1), L(2)]} />
      <TrapChip y={480} label="36" start={L(2)} on={[L(2), L(4)]} />
      <TrapChip y={620} label="45" start={L(4)} on={[L(4), INF]} />
      <Card x={330} y={170} w={1530} h={640} start={L(0)} />
      {/* 39: the 1 was left out */}
      <Win from={L(0)} to={L(1)}>
        <Tag x={400} y={210} parts={[['left out: ', w(0, 'left')], ['1', w(0, 'one')]]} color={RED} size={56} />
      </Win>
      {/* stays for 41: there is one way to write 1, so it counts once */}
      <Parts x={400} y={350} size={96} gap={20} end={L(2)} parts={[[T`1 =`, w(0, 'one', 1)], [T`2^{0}`, w(0, 'two')], [T`\times`, w(0, 'times')], [T`3^{0}`, w(0, 'three')]]} />
      {/* 41: the 1 counted twice */}
      <Win from={L(1)} to={L(2)}>
        <Tag x={400} y={210} parts={[['1 counted ', w(1, 'counted')], ['twice', w(1, 'twice')]]} color={RED} size={56} />
        <Bubble x={560} y={540} start={w(1, 'twice')} v="1" color={GRN} />
        <Label x={625} y={650} start={w(1, 'once')} size={52}>with the twos</Label>
        <Bubble x={1060} y={540} start={w(1, 'twice') + 8} v="1" color={VIO} />
        <Label x={1125} y={650} start={w(1, 'once')} size={52}>with the threes</Label>
        <Strike x={1050} y={580} w={150} start={w(1, 'once', 1)} />
      </Win>
      {/* 36: stopped at the 81 row, four numbers missing */}
      <Win from={L(2)} to={L(4)}>
        {g1.map((v, i) => <Bubble key={v} x={gxs[i]} y={400} start={i < 4 ? w(2, 'what') + i * 5 : w(2, 'eighty-one')} v={String(v)} w={gw[i] + 8} color={VIO} />)}
        <Label x={540} y={510} start={w(2, 'row')} size={52}>row starts</Label>
        <Label x={840} y={260} start={w(2, 'eighty-one') + 8} size={52} color={RED}>stopped here</Label>
        <Win from={w(2, 'eighty-one') + 8}><div style={{ position: 'absolute', left: 840, top: 340, width: 8, height: 190, borderRadius: 4, background: RED, opacity: 0.9 }} /></Win>
        {g2.map((v, i) => <Bubble key={v} x={900 + i * 130} y={400} start={g2t[i]} v={String(v)} w={122} color={GRN} />)}
        <Label x={1161} y={510} start={w(3, 'rows')} size={52}>last two rows</Label>
        <Tag x={1070} y={270} parts={[['4 more', w(3, 'four')]]} color={GRN} soft={false} size={56} />
      </Win>
      {/* 45: every row is already full */}
      <Win from={L(4)} to={INF}>
        <Label x={1090} y={205} start={w(4, 'every')} size={52}>last number in each row</Label>
        {ends.map((v, i) => <Bubble key={v} x={390 + i * 200} y={285} start={w(4, 'row') + i * 4} v={String(v)} w={170} color={GRN} />)}
        <Label x={1090} y={420} start={w(4, 'one')} size={52}>one more double</Label>
        {ends.map((v, i) => <Bubble key={v} x={390 + i * 200} y={500} start={w(4, 'double') + i * 6} v={String(2 * v)} w={170} color={RED} />)}
        <Tag x={1090} y={660} center parts={[['all past ', w(4, 'past')], ['1000', w(4, 'thousand')]]} color={RED} size={56} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Tag x={60} y={145} parts={[['Your turn!', w(0, 'your')]]} color={VIO} soft={false} size={56} />
      <QCardV x={60} y={260} w={1800} sz={54} m={[w(0, 'one'), w(1, 'two'), w(1, 'zero')]} />
      <Parts x={400} y={610} gap={50} parts={[
        [<Tile key="a" s={160} c={GRN} fs={100} solid>2</Tile>, w(0, 'twos')],
        [<Op key="m">×</Op>, w(0, 'and')],
        [<Tile key="b" s={160} fs={100} solid>5</Tile>, w(0, 'fives')],
      ]} />
      <Parts x={1100} y={645} gap={30} parts={[
        [<span key="a" style={{ fontSize: 84, fontWeight: 900 }}>1</span>, w(0, 'one')],
        [<span key="d" style={{ fontSize: 84, fontWeight: 900, color: MET }}>…</span>, w(0, 'to')],
        [<span key="b" style={{ fontSize: 84, fontWeight: 900 }}>200</span>, w(0, 'two')],
      ]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardV w={1240} sz={52} y={200} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const a = w(0, 'four');
  const b = w(1, 'twenty');
  const rows: TRow[] = [
    { label: LAB5[0], labelAt: 2, chips: chips(T5[0], [w(0, 'one'), w(0, 'two'), a, a + 6, a + 12, a + 18, a + 24, w(0, 'twenty-eight')]), count: ['8', w(0, 'eight')], hi: [L(0), L(1)] },
    { label: LAB5[1], labelAt: 2, chips: chips(T5[1], [w(1, 'five', 1), w(1, 'ten'), b, b + 8, b + 16, w(1, 'sixty')]), count: ['6', w(1, 'six')], hi: [L(1), L(2)] },
    { label: LAB5[2], labelAt: 2, chips: [...chips(T5[2], [w(2, 'twenty-five'), w(2, 'fifty'), w(2, 'one'), w(2, 'two', 1)]).map((c) => (c.v === '200' ? { ...c, glow: w(2, 'just') } : c))], count: ['4', w(2, 'four')], hi: [L(2), L(3)] },
    { label: LAB5[3], labelAt: 2, chips: chips(T5[3], [w(3, 'twenty-five')], [625, w(3, 'six')]), count: ['1', w(3, 'twenty-five') + 24], hi: [L(3), L(4)] },
  ];
  const dim = 1 - 0.94 * ease(f, L(4), 12);
  return (
    <>
      <Tbl rows={rows} y0={200} pitch={100} h={80} x0={300} pillX={1000} labelC={VIO} c0={VIO} c1={GRN} dim={dim} />
      <Eq x={1180} y={197} start={w(0, 'one')} end={L(4)} tex={T`1 = 2^{0} \times 5^{0}`} />
      <Tag x={1180} y={398} parts={[['200 just makes it', w(2, 'just')]]} color={OK} size={52} end={L(4)} />
      <Parts x={960} y={380} center size={84} gap={14} parts={[[T`8`, w(4, 'eight')], [T`{}+ 6`, w(4, 'six')], [T`{}+ 4`, w(4, 'four')], [T`{}+ 1`, w(4, 'one')], [T`{}= {?}`, w(4, 'is')]]} />
      <Badge x={960} y={680} value="19" start={L(5)} />
      <Confetti x={960} y={680} start={L(5)} seed={9} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const L = (i: number) => at(scene, i);
  const t0 = w(0, 'hold');
  const sq = LAB3.map((_, k) => w(0, 'big') + k * 4);
  const bands: [number, number][] = [[t0, w(0, 'then')], [w(0, 'then'), w(0, 'next')], [w(0, 'next'), L(1)]];
  const rows: TRow[] = LAB3.map((lab, k) => ({
    label: lab, labelAt: w(0, 'big') + k * 3,
    chips: T3[k].map((_, i) => ({ v: '', blank: true, at: sq[k] + i })),
    count: [String(T3[k].length), sq[k] + 12],
    hi: bands[k],
  }));
  return (
    <>
      <Label x={960} y={165} start={w(0, 'big')} size={64}>The big idea</Label>
      <Tag x={60} y={250} parts={[['hold one power still', w(0, 'hold')]]} color={VIO} size={50} />
      <Tag x={760} y={250} parts={[['count the other', w(0, 'count')]]} color={GRN} soft={false} size={50} />
      <Tag x={1290} y={250} parts={[['next row', w(0, 'move')]]} color={VIO} soft={false} size={50} />
      <Tbl rows={rows} y0={370} pitch={66} h={58} x0={300} pillX={980} labelC={VIO} c0={VIO} c1={GRN} />
      <SignOff start={at(scene, 1, 0.1)} text="Keep building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-twos': Sol1Twos,
  'sol1-rows': Sol1Rows,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tiles 2ᵃ × 3ᵇ over the range 1 … 1000 ("2 × 3 = ?" would read as 6). No table, no counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Just 2s', <span key="u" style={{ color: RED }}>and 3s!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Tile s={190} c={GRN} fs={120} solid><span>2<sup style={{ fontSize: 72 }}>a</sup></span></Tile>
        <span style={{ fontSize: 90, fontWeight: 900 }}>×</span>
        <Tile s={190} fs={120} solid><span>3<sup style={{ fontSize: 72 }}>b</sup></span></Tile>
      </div>
      <span style={{ fontSize: 80, fontWeight: 900 }}>1 … 1000</span>
    </div>
  </ThumbFrame>
);

export type { Scene };
