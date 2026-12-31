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

export const SLUG = '2026-12-24-race-bibs-digits-five';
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
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([x, f]) => x.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if not found. skip = which word of the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let ok = false;
    for (let k = 0; k + t.length <= ws.length && !ok; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; ok = true; }
    }
    if (!ok) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** Frame just after the spoken end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => { const ws = WS(s, i); return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14); };

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX; `{}` after a last + or = keeps its spacing. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t.replace(/[+=]$/, '$&{}')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
/** Confetti that fades out towards the maths: `mask` is a CSS gradient. */
const Burst: React.FC<{ x: number; y: number; start: number; seed: number; mask: string }> = ({ mask, ...c }) => (
  <div style={{ position: 'absolute', inset: 0, maskImage: mask, WebkitMaskImage: mask }}><Confetti {...c} /></div>
);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number cards: every digit in its own cell ----------
const CW = 110, CHT = 150, CG = 8, CP = 14;
const cardW = (n: number) => n * CW + (n - 1) * CG + 2 * CP;
const NumCard: React.FC<{ cx: number; y: number; digits: string; scale?: number; start?: number; end?: number; glow?: number; appear?: number[]; ghost?: number[] }> = ({
  cx, y, digits, scale = 1, start = 0, end = INF, glow = INF, appear = [], ghost = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = digits.length;
  const w = cardW(n);
  const g = f >= glow;
  return (
    <div style={{ position: 'absolute', left: cx - (w * scale) / 2, top: y, width: w, height: CHT + 2 * CP, boxSizing: 'border-box', padding: CP, display: 'flex', gap: CG, transformOrigin: '0 0', transform: `scale(${scale})`,
      background: '#fff', borderRadius: 28, border: `5px solid ${g ? AMB : '#cfd4e2'}`, boxShadow: g ? `0 0 ${14 + 8 * Math.sin(f / 5)}px ${AMB}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {digits.split('').map((d, i) => (
        <div key={i} style={{ width: CW, height: CHT - 10, boxSizing: 'border-box', borderRadius: 18, background: ghost[i] !== undefined ? 'rgba(123,97,255,0.14)' : NEU, color: ghost[i] !== undefined ? VIO : C.ink, border: ghost[i] !== undefined ? `4px dashed ${VIO}` : 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, opacity: ghost[i] !== undefined ? ease(f, ghost[i], 10) : appear[i] === undefined ? 1 : ease(f, appear[i], 8) }}>
          {d}
        </div>
      ))}
    </div>
  );
};

const Marble: React.FC<{ x: number; y: number; r?: number; o?: number; red?: boolean }> = ({ x, y, r = 40, o = 1, red = false }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: o,
    background: red ? 'radial-gradient(circle at 35% 30%, #ffb3b3, #ef4343 55%, #b32525)' : 'radial-gradient(circle at 35% 30%, #8ff2cd, #0cc281 55%, #08966a)', boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
);
const Divider: React.FC<{ x: number; y: number; o?: number; color?: string }> = ({ x, y, o = 1, color = VIO }) => (
  <div style={{ position: 'absolute', left: x - 9, top: y - 70, width: 18, height: 140, borderRadius: 9, background: color, opacity: o, boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
);
/** A chip with one number. */
const NumChip: React.FC<{ x: number; y: number; start: number; end?: number; n: string }> = ({ x, y, start, end = INF, n }) => (
  <Chip x={x} y={y} start={start} end={end} color={GRN} soft size={56}>{n}</Chip>
);

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; total?: string; lim?: string; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, total = '5', lim = '1000', m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers {mk(m1, `from 1 to ${lim}`)}<br />have {mk(m2, `digits that add up to ${total}`)}?
    </div>
  );
};
const CHOICES = ['15', '20', '21', '35', '56'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- jars ----------
const JX = [420, 960, 1500];
const JT = 290, JH = 320, JW = 300;
const Jar: React.FC<{ cx: number; start: number; end?: number; red?: boolean }> = ({ cx, start, end = INF, red = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - JW / 2, top: JT, width: JW, height: JH, boxSizing: 'border-box', border: `8px solid ${red ? RED : '#9ec5ff'}`, borderTop: 'none', borderRadius: '0 0 60px 60px', background: red ? 'rgba(239,67,67,0.08)' : 'rgba(158,197,255,0.16)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }} />
  );
};
const jarPos = (cx: number, j: number) => ({ x: cx - 84 + (j % 4) * 56, y: JT + JH - 8 - 30 - Math.floor(j / 4) * 56 });

// ---------- the staircase chart (hundreds digit: none, 1..5) ----------
const BX = (k: number) => 960 + k * 130;
const BASE = 740, UNIT = 60;
const VAL = (k: number) => 6 - k;
const Chart: React.FC<{ grow: (k: number) => number; label?: (k: number) => number; tick?: (k: number) => number; minus?: (k: number) => number; start?: number }> = ({
  grow, label = () => INF, tick = () => INF, minus = () => INF, start = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 940, top: BASE - 2, width: 880 * ease(f, start, 14), height: 8, borderRadius: 4, background: MET }} />
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const g = f >= grow(k) ? ease(f, grow(k), 16) : 0;
        const h = VAL(k) * UNIT * g;
        return (
          <div key={k}>
            {f >= grow(k) && <div style={{ position: 'absolute', left: BX(k), top: BASE - h, width: 80, height: h, borderRadius: '10px 10px 0 0', background: GRN }} />}
            {f >= minus(k) && (
              <div style={{ position: 'absolute', left: BX(k), top: BASE - VAL(k) * UNIT + 6, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, color: '#fff', opacity: ease(f, minus(k), 8) }}>−1</div>
            )}
            {f >= label(k) && (
              <div style={{ position: 'absolute', left: BX(k) - 20, top: BASE - h - 62, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink, opacity: ease(f, label(k), 8) }}>{VAL(k)}</div>
            )}
            {f >= tick(k) && (
              <div style={{ position: 'absolute', left: BX(k) - 40, top: BASE + 12, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, tick(k), 8) }}>{k === 0 ? 'none' : k}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- runner with a bib (blank unless `bib` is given) ----------
const Runner: React.FC<{ x: number; y: number; scale?: number; bib?: string; color?: string; phase?: number; run?: boolean }> = ({ x, y, scale = 1, bib, color = VIO, phase = 0, run = true }) => {
  const f = useCurrentFrame();
  const sw = run ? Math.sin(f / 4 + phase) : 0;
  const bob = run ? -Math.abs(Math.sin(f / 4 + phase)) * 10 : 0;
  const limb = (left: number, top: number, w: number, h: number, rot: number, bg: string) => (
    <div style={{ position: 'absolute', left, top, width: w, height: h, borderRadius: w / 2, background: bg, transformOrigin: '50% 0', transform: `rotate(${rot}deg)` }} />
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y + bob * scale, width: 160, height: 360, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {limb(40, 215, 32, 135, sw * 28, '#3a4256')}
      {limb(88, 215, 32, 135, -sw * 28, '#3a4256')}
      {limb(0, 90, 26, 110, -sw * 30, color)}
      {limb(134, 90, 26, 110, sw * 30, color)}
      <div style={{ position: 'absolute', left: 45, top: 0, width: 70, height: 70, borderRadius: '50%', background: '#f2c9a0' }} />
      <div style={{ position: 'absolute', left: 15, top: 78, width: 130, height: 150, borderRadius: 30, background: color }} />
      <div style={{ position: 'absolute', left: 30, top: 108, width: 100, height: 84, boxSizing: 'border-box', borderRadius: 10, background: '#fff', border: bib ? '4px solid #cfd4e2' : '4px dashed #cfd4e2',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: bib && bib.length > 2 ? 48 : 56, fontWeight: 900, color: C.ink }}>{bib ?? ''}</div>
    </div>
  );
};
const RUN_COLORS = [VIO, GRN, AMB, '#4f8cff', '#ff7aa8'];

// ---------- intro: runners with blank bibs under a finish banner ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = wf(scene, 0, 'digits make five', 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 160, width: 1400, height: 120, borderRadius: 24, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: ease(f, 0, 10), boxShadow: '0 8px 24px rgba(30,40,80,0.18)' }}>1 … 1000</div>
      <div style={{ position: 'absolute', left: 300, top: 280, width: 14, height: 190, background: MET, borderRadius: 7 }} />
      <div style={{ position: 'absolute', left: 1606, top: 280, width: 14, height: 190, background: MET, borderRadius: 7 }} />
      {RUN_COLORS.map((c, k) => <Runner key={k} x={-250 + k * 380 + f * 14} y={480} color={c} phase={k * 1.7} />)}
      <Chip x={960} y={330} center start={tag} color={VIO} size={64}>digits make 5?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'fifteen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty one'), wf(scene, 3, 'thirty five'), wf(scene, 3, 'fifty six')];
  return (
    <>
      <QCard y={200} w={1800} sz={60} m1={wf(scene, 1, 'from one')} m2={wf(scene, 2, 'add up')} />
      <ChoiceRow x={120} y={560} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked: question + choices stay visible, bibs below ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const [t3, , t2, , t5] = sq(scene, 0, 'three plus two is five');
  const [o1, z, fo] = sq(scene, 0, 'one zero four', 'too');
  const b104 = wf(scene, 0, 'one hundred four');
  const d0 = wf(scene, 1, 'digits'), jj = wf(scene, 1, 'just');
  const [c1, c2, c3] = sq(scene, 2, 'one two three');
  return (
    <>
      <QCard w={1240} sz={48} y={150} />
      <ChoiceRow x={60} y={340} size={48} />
      <Win from={0} to={wf(scene, 1, 'one thousand')}>
        <NumCard cx={520} y={450} scale={0.85} digits="32" start={wf(scene, 0, 'thirty two')} glow={t5} />
        <NumCard cx={1300} y={450} scale={0.85} digits="104" start={b104} glow={fo + 10} />
        <EqSplit x={520} y={625} center size={72} parts={[[T`3 +`, t3], [T`2 =`, t2], [T`5`, t5]]} lastColor={OK} />
        <EqSplit x={1300} y={625} center size={72} parts={[[T`1 +`, o1], [T`0 +`, z], [T`4 =`, fo], [T`5`, fo + 4]]} lastColor={OK} />
      </Win>
      <Win from={L2} to={c1}>
        <NumCard cx={960} y={450} scale={0.85} digits="1000" start={wf(scene, 1, 'one thousand')} />
        <EqSplit x={960} y={625} center size={72} parts={[[T`1 +`, d0], [T`0 +`, d0 + Math.round((jj - d0) * 0.3)], [T`0 +`, d0 + Math.round((jj - d0) * 0.6)], [T`0 =`, d0 + Math.round((jj - d0) * 0.85)], [T`1`, jj]]} />
        <Chip x={1460} y={500} start={wf(scene, 1, 'out')} color={RED} size={64}>✕ out</Chip>
        {/* strike across the card */}
        <div style={{ position: 'absolute', left: 740, top: 521, width: 440, height: 10, borderRadius: 5, background: RED, transformOrigin: '50% 50%', transform: 'rotate(22deg)', opacity: ease(useCurrentFrame(), wf(scene, 1, 'out'), 8) }} />
      </Win>
      <Win from={L3}>
        <Chip x={460} y={520} center start={c1} color={VIO} soft size={64}>1 digit</Chip>
        <Chip x={960} y={520} center start={c2} color={VIO} soft size={64}>2 digits</Chip>
        <Chip x={1460} y={520} center start={c3} color={VIO} soft size={64}>3 digits</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Small: SceneComponent = ({ scene }) => {
  const nums: [string, number][] = [['5', wf(scene, 1, 'five on')], ['14', wf(scene, 1, 'fourteen')], ['23', wf(scene, 1, 'twenty three')], ['32', wf(scene, 1, 'thirty two')], ['41', wf(scene, 1, 'forty one')], ['50', wf(scene, 1, 'fifty')]];
  const six = wf(scene, 2, 'six');
  const ax = wf(scene, 0, 'hundreds digit');
  return (
    <>
      <Chart grow={(k) => (k === 0 ? six : INF)} label={(k) => (k === 0 ? six + 10 : INF)} tick={(k) => (k === 0 ? wf(scene, 1, 'no hundreds') : ax + k * 6)} start={ax} />
      <Label x={1380} y={660} start={ax + 6} size={48} color={MET}>hundreds digit →</Label>
      <Win to={wf(scene, 0, 'sorted')}><QCard w={1240} sz={48} /></Win>
      <Chip x={80} y={150} start={wf(scene, 0, 'sorted')} color={VIO} soft size={52}>sort by hundreds digit</Chip>
      <Label x={80} y={260} center={false} start={wf(scene, 1, 'no hundreds')} size={52} color={AMB}>no hundreds</Label>
      {nums.map(([n, s], i) => (
        <NumChip key={n} x={80 + (i % 3) * 220} y={360 + Math.floor(i / 3) * 110} start={s} n={n} />
      ))}
    </>
  );
};

const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const ways5 = wf(scene, 1, 'five ways');
  const four2 = wf(scene, 2, 'four ways');
  const loses = wf(scene, 2, 'loses');
  const t3 = wf(scene, 3, 'three ways'), t4 = wf(scene, 3, 'four gives'), g2 = wf(scene, 3, 'gives two', 1), t5 = wf(scene, 3, 'five gives'), tj = wf(scene, 3, 'just one');
  const six = wf(scene, 4, 'six'), more = wf(scene, 4, 'more than five');
  const grow = [INF, ways5, four2, t3, g2, tj];
  const minus = [INF, INF, loses, t3 + 16, g2 + 16, INF];
  const states: { tf: number; v: string; xf: number; txt: string }[] = [
    { tf: INF, v: '?', xf: wf(scene, 0, 'share'), txt: "share what's left" },
    { tf: L[1], v: '1', xf: wf(scene, 1, 'add to four'), txt: 'add to 4' },
    { tf: L[2], v: '2', xf: wf(scene, 2, 'add to three'), txt: 'add to 3' },
    { tf: L[3], v: '3', xf: L[3] + 10, txt: 'add to 2' },
    { tf: t4, v: '4', xf: t4 + 8, txt: 'add to 1' },
    { tf: t5, v: '5', xf: t5 + 8, txt: 'add to 0' },
    { tf: six, v: '6', xf: more, txt: 'too much' },
  ];
  const cur = states.filter((s) => s.tf <= f).pop() ?? { tf: 0, v: '?', xf: states[0].xf, txt: states[0].txt };
  const curT = [...states].reverse().find((s) => s.xf <= f && s.tf <= f) ?? states[0];
  const bracket = f < L[1] ? wf(scene, 0, 'last two digits') : cur.tf + 6;
  const bad = cur.v === '6';
  const lst = (arr: string[], fr: number[], e: number) => arr.map((n, i) => (
    <NumChip key={n} x={80 + (i % 3) * 220} y={560 + Math.floor(i / 3) * 115} start={fr[i]} end={e} n={n} />
  ));
  const [a0, a1, a2, a3, a4] = sq(scene, 1, 'zero one two three four', 'first of them');
  const b0 = wf(scene, 2, 'add to three', 2);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 230, display: 'flex', gap: 12, ...fadeUp(f, 0, 10) }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 140, height: 170, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900,
            background: i === 0 ? (bad ? 'rgba(239,67,67,0.12)' : 'rgba(123,97,255,0.16)') : '#fff', color: i === 0 ? (bad ? RED : VIO) : C.ink, border: i === 0 ? `6px solid ${bad ? RED : VIO}` : '6px dashed #b9bfd0',
            transform: i === 0 ? `scale(${0.9 + 0.1 * Math.min(1.2, pop(f, cur.tf))})` : 'none', fontStyle: i === 0 && cur.v === '?' ? 'italic' : 'normal' }}>
            {i === 0 ? cur.v : ''}
          </div>
        ))}
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, bracket, 10) }} width={900} height={500}>
        <path d="M 232 432 L 232 446 L 524 446 L 524 432" fill="none" stroke={bad ? RED : GRN} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={378} y={462} start={curT.xf} size={52} color={bad ? RED : GRN}>{curT.txt}</Label>
      {lst(['104', '113', '122', '131', '140'], [a0, a1, a2, a3, a4], L[2])}
      {lst(['203', '212', '221', '230'], [0, 1, 2, 3].map((i) => b0 + i * 10), L[3])}
      {lst(['302', '311', '320'], [0, 1, 2].map((i) => t3 + i * 9), t4)}
      {lst(['401', '410'], [0, 1].map((i) => t4 + i * 9), t5)}
      <Chart grow={(k) => (k === 0 ? 0 : grow[k])} label={(k) => (k === 0 ? 0 : grow[k])} tick={() => 0} minus={(k) => minus[k]} />
      <NumChip x={BX(5) - 30} y={BASE - UNIT - 62 - 96} start={wf(scene, 3, 'five hundred')} n="500" />
      {/* hundreds digit 6 would be a column too far */}
      <div style={{ position: 'absolute', left: BX(6), top: BASE - UNIT, width: 80, height: UNIT, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: '10px 10px 0 0', opacity: ease(f, six, 10) }} />
      <div style={{ position: 'absolute', left: BX(6) - 40, top: BASE + 12, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 800, color: RED, opacity: ease(f, six, 8) }}>6</div>
      {f >= more && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, more, 8) }} width={1920} height={860}>
          <path d={`M ${BX(6) + 18} ${BASE - UNIT + 14} L ${BX(6) + 62} ${BASE - 14}  M ${BX(6) + 62} ${BASE - UNIT + 14} L ${BX(6) + 18} ${BASE - 14}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
      <Chip x={80} y={560} start={more} color={RED} size={56}>6 is more than 5 ✕</Chip>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const [s6, s5, s4, s3, s2, s1] = sq(scene, 0, 'six five four three two one');
  const mk = wf(scene, 0, 'that makes');
  return (
    <>
      <Chart grow={() => 0} label={(k) => [s6, s5, s4, s3, s2, s1][k]} tick={() => 0} />
      <EqSplit x={80} y={190} size={84} end={L2} parts={[[T`6 +`, s6], [T`5 +`, s5], [T`4 +`, s4], [T`3 +`, s3], [T`2 +`, s2], [T`1`, s1], [T`{}=`, mk], [T`?`, mk]]} />
      <EqSplit x={80} y={190} size={84} parts={[[T`6 + 5 + 4 + 3 + 2 + 1 =`, L2], [T`21`, wf(scene, 1, 'twenty one')]]} lastColor={OK} />
      <Burst x={480} y={620} start={end} seed={3} mask="linear-gradient(to right, #000 780px, transparent 920px)" />
      <ChoiceRow x={40} y={340} size={48} gap={10} start={0} greenAt={end} />
      <Badge x={480} y={620} value="21" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: marbles and jars ----------
const SX = (k: number) => 555 + 135 * k; // 7-slot row
const RY = 440;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const mar: { jar: number; j: number; slot: number }[] = [
    ...[0, 1, 2, 3].map((j) => ({ jar: 1, j, slot: j + 1 })),
    { jar: 2, j: 0, slot: 6 },
  ];
  const drop0 = wf(scene, 2, 'drop five marbles');
  const dropEnd = lineEnd(scene, 2) - 20;
  const pour = wf(scene, 3, 'line up');
  const spots = [0, 1, 2, 3, 4, 5, 6];
  const ring = (i: number) => <div key={i} style={{ position: 'absolute', left: SX(i) - 36, top: RY - 36, width: 72, height: 72, borderRadius: '50%', border: '5px solid #b9bfd0', boxSizing: 'border-box' }} />;
  const num = (i: number, o = 1) => <div key={i} style={{ position: 'absolute', left: SX(i) - 40, top: RY + 80, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: o }}>{i + 1}</div>;
  const [zr, fr, on] = sq(scene, 1, 'zero four one', 'becomes');
  const [e5, e2, e7] = sq(scene, 4, 'five two seven');
  const a0 = wf(scene, 5, 'seven choices'), b0 = wf(scene, 5, 'then six', 1);
  const hop = (s: number, dur: number, n: number, skip: number) => {
    const p = Math.min(1, Math.max(0, (f - s) / dur));
    const idx = Math.min(n - 1, Math.floor(p * n));
    return skip >= 0 && idx >= skip ? idx + 1 : idx;
  };
  const restA = 1, restB = 5;
  const aDone = f >= a0 + 26, bDone = f >= b0 + 22;
  const swap = ease(f, wf(scene, 5, 'order'), 26);
  const ax = aDone ? lerp(SX(6), SX(restA), ease(f, a0 + 26, 12)) : SX(hop(a0, 26, 7, -1));
  const bx = bDone ? lerp(SX(6), SX(restB), ease(f, b0 + 22, 12)) : SX(hop(b0, 22, 6, restA));
  const axs = lerp(ax, SX(restB), swap);
  const bxs = lerp(bx, SX(restA), swap);
  const jar5 = wf(scene, 7, 'five marbles');
  return (
    <>
      <Win from={0} to={L[2]}>
        <div style={{ position: 'absolute', left: 810, top: 190, display: 'flex', gap: 12, opacity: 1 - ease(f, L[1] - 6, 6) }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 100, height: 130, borderRadius: 18, border: '6px dashed #b9bfd0', background: '#fff' }} />)}
        </div>
        <Label x={960} y={350} start={wf(scene, 0, 'zeros in front')} size={56} color={VIO}>zeros in front</Label>
        <NumCard cx={620} y={190} digits="041" scale={0.8} ghost={[zr]} start={wf(scene, 1, 'forty one')} />
        <Chip x={1320} y={230} start={wf(scene, 1, 'forty one')} color={VIO} soft size={56}>41 → 041</Chip>
        <EqSplit x={960} y={480} center size={92} parts={[[T`0 +`, zr], [T`4 +`, fr], [T`1 =`, on], [T`5`, wf(scene, 1, 'add to five', 2)]]} lastColor={GRN} />
      </Win>
      {JX.map((x, i) => <Jar key={i} cx={x} start={wf(scene, 2, 'three jars')} end={L[3] + 60} />)}
      {[['hundreds', 'hundreds'], ['tens', 'tens'], ['ones', 'ones']].map(([t, w], i) => (
        <Label key={t} x={JX[i]} y={JT + JH + 20} start={wf(scene, 2, w)} end={L[3] + 30} size={52}>{t}</Label>
      ))}
      <Win from={drop0} to={L[4]}>
        {mar.map((m, i) => {
          const home = jarPos(JX[m.jar], m.j);
          const ds = drop0 + (i * (dropEnd - drop0)) / 6;
          const dp = ease(f, ds, 14);
          const pp = ease(f, pour + i * 3, 22);
          const x = lerp(home.x, SX(m.slot), pp);
          const y = f < L[3] ? lerp(-60, home.y, dp) : lerp(home.y, RY, pp);
          return <Marble key={i} x={x} y={y} r={f < L[3] ? 28 : 28 + 12 * pp} o={f < ds ? 0 : 1} />;
        })}
      </Win>
      {[0, 1].map((d) => {
        const s = wf(scene, 3, 'two dividers');
        const p = ease(f, s + d * 8, 16);
        return f >= s && f < L[4] ? <Divider key={d} x={SX(d === 0 ? 0 : 5)} y={lerp(120, RY, p)} o={p} /> : null;
      })}
      <Label x={SX(0) - 130} y={RY + 100} start={wf(scene, 3, 'before')} end={L[4]} size={48} color={VIO}>hundreds</Label>
      <Label x={SX(2.5)} y={RY + 100} start={wf(scene, 3, 'between')} end={L[4]} size={48} color={VIO}>tens</Label>
      <Label x={SX(6) + 90} y={RY + 100} start={wf(scene, 3, 'after')} end={L[4]} size={48} color={VIO}>ones</Label>
      {f >= L[4] && f < L[5] && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L[5] - 8, 8) }}>
          {mar.map((m, i) => <Marble key={i} x={SX(m.slot)} y={RY} r={40} />)}
          <Divider x={SX(0)} y={RY} />
          <Divider x={SX(5)} y={RY} />
          {spots.map((i) => num(i, ease(f, wf(scene, 4, 'seven spots') + i * 4, 8)))}
        </div>
      )}
      <EqSplit x={960} y={620} center size={90} end={L[5] + 30} parts={[[T`5 +`, e5], [T`2 =`, e2], [T`7`, e7]]} lastColor={GRN} />
      <Win from={L[5]} to={L[6]}>
        {spots.map((i) => (<div key={i}>{ring(i)}{num(i)}</div>))}
        {f >= a0 && <Divider x={axs} y={RY} color={VIO} />}
        {f >= b0 && <Divider x={bxs} y={RY} color={AMB} />}
        <Chip x={SX(1)} y={610} center start={a0} color={VIO} soft size={56}>7 choices</Chip>
        <Chip x={SX(5)} y={610} center start={b0} color={AMB} soft size={56}>6 choices</Chip>
        <Chip x={960} y={722} center start={wf(scene, 5, 'divide')} color={GRN} size={56}>same row → ÷ 2</Chip>
      </Win>
      <EqSplit x={960} y={330} center size={120} end={jar5} parts={[[T`\dfrac{7 \times 6}{2} =`, wf(scene, 6, 'seven times')], [T`21`, wf(scene, 6, 'twenty one')]]} lastColor={GRN} />
      {/* L8: even all five marbles in one jar stay at most nine */}
      <Jar cx={JX[0]} start={jar5} end={L[8]} />
      {[0, 1, 2, 3, 4].map((j) => {
        const s = jar5 + 6 + j * 5;
        const hp = jarPos(JX[0], j);
        return f >= s && f < L[8] ? <Marble key={j} x={hp.x} y={lerp(-60, hp.y, ease(f, s, 12))} r={28} /> : null;
      })}
      <Label x={JX[0]} y={JT + JH + 20} start={jar5} end={L[8]} size={52}>one jar</Label>
      <Chip x={1200} y={330} center start={wf(scene, 7, 'past nine')} end={L[8]} color={OK} size={96}>5 ≤ 9 ✓</Chip>
      <Card x={300} y={230} w={1320} h={480} start={L[8]} color={VIO} />
      <Chip x={960} y={290} center start={L[8] + 8} color={VIO} size={62}>When to use it</Chip>
      <Label x={960} y={440} start={wf(scene, 8, 'bigger')} size={64} weight={900}>a bigger total</Label>
      <Label x={960} y={560} start={wf(scene, 8, 'rows')} size={64} weight={900} color={VIO}>long rows to list</Label>
    </>
  );
};

// ---------- traps ----------
const SX8 = (k: number) => 330 + 150 * k;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const fall = ease(f, wf(scene, 4, 'only two'), 24);
  const ringAt = (k: number, o = 1) => <div key={k} style={{ position: 'absolute', left: SX8(k) - 36, top: 380 - 36, width: 72, height: 72, borderRadius: '50%', border: '5px solid #b9bfd0', boxSizing: 'border-box', opacity: o }} />;
  const sp7 = wf(scene, 1, 'seven spots');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('Choice A: 15', wf(scene, 0, 'fifteen'), L[2])}
      {hdr('Choice B: 20', wf(scene, 2, 'twenty'), L[3])}
      {hdr('Choice D: 35', wf(scene, 3, 'thirty five'), L[5])}
      {hdr('Choice E: 56', wf(scene, 5, 'fifty six'), INF)}
      {/* A: six spots, then seven are needed */}
      {f < L[2] && [0, 1, 2, 3, 4, 5].map((k) => ringAt(k, ease(f, wf(scene, 0, 'six spots') + k * 4, 8) * (f < L[1] ? 1 : 0.35)))}
      <EqSplit x={150} y={520} end={L[1]} size={80} parts={[[T`\dfrac{6 \times 5}{2} =`, wf(scene, 0, 'six times five')], [T`15`, wf(scene, 0, 'over two')]]} lastColor={RED} />
      {f >= L[1] && f < L[2] && (
        <>
          {[6].map((k) => ringAt(k, ease(f, sp7, 8)))}
          {[0, 1, 3, 4, 5].map((k, i) => <Marble key={k} x={SX8(k)} y={380} r={40} o={ease(f, wf(scene, 1, 'five marbles') + i * 4, 8)} />)}
          {[2, 6].map((k) => (f >= wf(scene, 1, 'two dividers') ? <Divider key={k} x={SX8(k)} y={380} /> : null))}
          <Chip x={960} y={580} center start={sp7} color={VIO} soft size={64}>5 + 2 = 7 spots</Chip>
        </>
      )}
      {/* B */}
      <Chip x={150} y={340} start={wf(scene, 2, 'missed')} end={L[3]} color={RED} soft size={72}>5 ?</Chip>
      <Label x={150} y={470} center={false} start={wf(scene, 2, 'one number')} end={L[3]} size={54} color={RED}>the number 5 itself: missed</Label>
      <EqSplit x={150} y={600} end={L[3]} size={72} parts={[[T`21 - 1 =`, wf(scene, 2, 'like five')], [T`20`, wf(scene, 2, 'like five')]]} lastColor={RED} />
      {/* D: three dividers among seven spots */}
      {f >= L[3] && f < L[4] && [0, 1, 2, 3, 4, 5, 6].map((k) => {
        const dv = k === 1 || k === 3 || k === 5;
        const s = wf(scene, 3, 'three of');
        return (
          <div key={k} style={{ opacity: ease(f, s + k * 3, 8) * (1 - ease(f, L[4] - 8, 8)) }}>
            {ringAt(k)}
            {dv && f >= wf(scene, 3, 'dividers') && <Divider x={SX8(k)} y={380} color={RED} />}
          </div>
        );
      })}
      <EqSplit x={150} y={560} end={L[4]} size={72} parts={[[T`\dfrac{7 \times 6 \times 5}{3 \times 2 \times 1} =`, wf(scene, 3, 'three of')], [T`35`, wf(scene, 3, 'not two')]]} lastColor={RED} />
      {/* two walls are enough */}
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(24px)' }}>
      {JX.map((x, i) => <Jar key={i} cx={x} start={L[4]} end={L[5]} />)}
      {[690, 1230].map((x, i) => (
        <div key={x} style={{ opacity: ease(f, wf(scene, 4, 'between') + i * 8, 8) * (f < L[5] ? 1 : 0) }}>
          <Divider x={x} y={JT + JH / 2} color={VIO} />
        </div>
      ))}
      {f >= wf(scene, 4, 'only two') && f < L[5] && <Divider x={1730} y={JT + JH / 2 + fall * 200} o={1 - fall * 0.6} color={RED} />}
      <Label x={960} y={700} start={wf(scene, 4, 'only two')} end={L[5]} size={56} color={VIO}>two dividers make three jars</Label>
      </div>
      {/* E: four jars, eight spots */}
      {f >= L[5] && f < L[6] && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const dv = k === 1 || k === 4 || k === 6;
        return (
          <div key={k} style={{ opacity: ease(f, wf(scene, 5, 'eight spots') + k * 3, 8) }}>
            {dv ? <Divider x={SX8(k)} y={380} color={RED} /> : <Marble x={SX8(k)} y={380} r={40} />}
          </div>
        );
      })}
      <Chip x={420} y={480} center start={wf(scene, 5, 'four jars')} end={L[6]} color={VIO} soft size={52}>4 jars</Chip>
      <Chip x={960} y={480} center start={wf(scene, 5, 'eight spots')} end={L[6]} color={VIO} soft size={52}>8 spots</Chip>
      <Chip x={1500} y={480} center start={wf(scene, 5, 'three dividers')} end={L[6]} color={RED} soft size={52}>3 dividers</Chip>
      <EqSplit x={960} y={605} center size={72} end={L[6]} parts={[[T`\dfrac{8 \times 7 \times 6}{3 \times 2 \times 1} =`, wf(scene, 5, 'eight spots')], [T`56`, wf(scene, 5, 'eight spots')]]} lastColor={RED} />
      {/* last bib 1000, then 1004 */}
      <div style={{ position: 'absolute', left: 891, top: 330, width: 18, height: 290, borderRadius: 9, background: RED, opacity: ease(f, L[6], 8) }} />
      <NumCard cx={520} y={380} scale={0.9} digits="1000" start={wf(scene, 6, 'one thousand')} />
      <NumCard cx={1350} y={380} scale={0.9} digits="1004" start={wf(scene, 6, 'one thousand four', 3)} />
      <Label x={520} y={600} start={wf(scene, 6, 'last bib')} size={52} color={C.ink}>last bib</Label>
      <Label x={1350} y={600} start={wf(scene, 6, 'past our')} size={52} color={RED}>too far</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={60} y={330} w={1800} sz={72} total="8" m1={wf(scene, 0, 'from one')} m2={wf(scene, 0, 'add up')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard x={60} y={300} w={1240} sz={56} total="8" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VX = (k: number) => 330 + 140 * k; // 10-slot row
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const end = lineEnd(scene, 3);
  const slots = [0, 1, 3, 4, 5, 7, 8, 9]; // dividers at 2 and 6
  const [m8, m2, m10] = sq(scene, 0, 'eight two ten');
  const jar8 = wf(scene, 1, 'eight marbles');
  return (
    <>
      <Win from={0} to={L[1]}>
        <QCard w={1240} sz={48} total="8" />
        {slots.map((k, i) => <Marble key={k} x={VX(k)} y={RY} r={40} o={ease(f, m8 + i * 3, 8)} />)}
        {[2, 6].map((k, i) => (f >= m2 + i * 8 ? <Divider key={k} x={VX(k)} y={RY} o={ease(f, m2 + i * 8, 10)} /> : null))}
        <EqSplit x={960} y={600} center size={92} parts={[[T`8 +`, m8], [T`2 =`, m2], [T`10`, m10]]} lastColor={GRN} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <NumCard cx={480} y={300} scale={0.9} digits="1000" start={wf(scene, 1, 'one thousand')} />
        <div style={{ position: 'absolute', left: 280, top: 375, width: 400, height: 10, borderRadius: 5, background: RED, transform: 'rotate(22deg)', opacity: ease(f, wf(scene, 1, 'still out'), 8) }} />
        <Jar cx={1400} start={jar8} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => {
          const s = jar8 + 6 + j * 5;
          const hp = jarPos(1400, j);
          return f >= s ? <Marble key={j} x={hp.x} y={lerp(-60, hp.y, ease(f, s, 12))} r={28} /> : null;
        })}
        <Chip x={1400} y={680} center start={wf(scene, 1, 'past nine')} color={OK} size={64}>8 ≤ 9 ✓</Chip>
        <Label x={480} y={560} start={wf(scene, 1, 'nothing to remove')} size={56} weight={900} color={OK}>nothing to remove</Label>
      </Win>
      <EqSplit x={392} y={330} size={120} end={L[3]} parts={[[T`\dfrac{10 \times 9}{2} =`, wf(scene, 2, 'ten times')], [T`?`, wf(scene, 2, 'that makes')]]} />
      <EqSplit x={392} y={330} size={120} parts={[[T`\dfrac{10 \times 9}{2} =`, L[3]], [T`45`, wf(scene, 3, 'forty five')]]} lastColor={OK} />
      <Burst x={1620} y={440} start={end} seed={9} mask="linear-gradient(to right, transparent 1180px, #000 1320px)" />
      <Badge x={1620} y={440} value="45" start={end} />
      <Label x={1620} y={590} start={end} size={56} weight={900} color={OK}>numbers!</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const run0 = wf(scene, 1, 'here', 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 190, display: 'flex', gap: 12, opacity: ease(f, wf(scene, 0, 'big idea'), 10) * (1 - ease(f, L2 - 8, 8)) }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 110, height: 140, borderRadius: 18, border: '6px dashed #b9bfd0', background: '#fff' }} />)}
      </div>
      <Label x={1300} y={215} start={wf(scene, 0, 'three digits')} end={L2} size={72} weight={900}>3 digits, zeros in front</Label>
      <Chip x={960} y={480} center start={wf(scene, 0, 'share out')} end={L2} color={GRN} size={62}>then share out the digit total</Chip>
      <Win from={L2} to={L3 + 400}>
        <NumCard cx={600} y={190} digits="1000" scale={0.9} start={wf(scene, 1, 'last number')} glow={wf(scene, 1, 'on its own')} />
        <EqSplit x={600} y={400} center size={72} parts={[[T`1 + 0 + 0 + 0 =`, wf(scene, 1, 'on its own')], [T`1`, wf(scene, 1, "didn't")]]} lastColor={RED} />
        <Chip x={1280} y={230} start={wf(scene, 1, "didn't fit")} color={RED} size={64}>✕ not 5</Chip>
      </Win>
      {f >= run0 && RUN_COLORS.map((c, k) => <Runner key={k} x={-250 + k * 380 + (f - run0) * 14} y={570} scale={0.7} color={c} phase={k * 1.7} />)}
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the run!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': Small,
  'sol1-rows': Rows,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four runners with unmarked bibs. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Bibs', <span key="u" style={{ color: RED }}>Count?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 640 }}>
      {[['32', 0, 0], ['47', 340, 20], ['104', 10, 320], ['250', 350, 340]].map(([b, x, y], i) => (
        <Runner key={b as string} x={x as number} y={y as number} scale={0.85} bib={b as string} color={RUN_COLORS[i]} phase={i} run={false} />
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
