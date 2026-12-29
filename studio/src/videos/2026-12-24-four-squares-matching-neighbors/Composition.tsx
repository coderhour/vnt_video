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

export const SLUG = '2026-12-24-four-squares-matching-neighbors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: traps and strikes only, never a square fill
const MET = '#6b7488';
const INK = '#333333';

// puzzle colors (fixed everywhere); the puzzle's red is pinker than the error red, its green duller than the success green
type Col = 'R' | 'B' | 'G' | 'Y' | 'P';
const PC: Record<Col, string> = { R: '#f2555a', B: '#4a7cf6', G: '#2fb36b', Y: '#f5b82e', P: '#7b61ff' };

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
/** Scene-relative frame of a spoken phrase in line i. */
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
/** Frame near the end of line i's audio (answer chimes), for lines whose word timing is a single burst. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the squares ----------
type Fill = [Col, number, number?];
type CellProps = {
  x: number; y: number; s: number; fills?: Fill[]; q?: number; pulse?: number; ring?: string; ringAt?: number; ringEnd?: number; dim?: number;
  dash?: boolean; label?: React.ReactNode; labelAt?: number; labelColor?: string; labelRedAt?: number; start?: number; end?: number;
};
const Cell: React.FC<CellProps> = ({ x, y, s, fills = [], q, pulse, ring, ringAt = 0, ringEnd = INF, dim = 1, dash = false, label, labelAt = 0, labelColor = C.ink, labelRedAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const act = [...fills].reverse().find(([, a, b = INF]) => f >= a && f < b);
  const bg = act ? PC[act[0]] : '#fff';
  const p = act ? 0.8 + 0.2 * Math.min(1.1, pop(f, act[1])) : 1;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  const fs = Math.max(48, Math.round(s * 0.42));
  const showRing = ring && f >= ringAt && f < ringEnd;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s >= 100 ? 16 : 10, background: bg, border: `${s >= 100 ? 5 : 3}px ${dash ? 'dashed' : 'solid'} ${INK}`,
      boxShadow: `${showRing ? `0 0 0 8px ${ring}, ` : ''}${act ? 'inset 0 0 0 3px rgba(255,255,255,0.75)' : 'none'}`.replace(/, none$/, ''),
      opacity: dim * ease(f, start, 8), transform: `scale(${p * (1 + 0.1 * pl)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: act ? (act[0] === 'Y' ? INK : '#fff') : MET }}>
      {act ? act[0] : q !== undefined && f >= q ? '?' : label !== undefined && f >= labelAt ? <span style={{ color: f >= labelRedAt ? RED : labelColor }}>{label}</span> : null}
    </div>
  );
};
/** A colour swatch, optionally struck out by a dark line. */
const Sw: React.FC<{ x: number; y: number; c: Col; start: number; end?: number; s?: number; strike?: number }> = ({ x, y, c, start, end = INF, s = 66, strike }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: (strike !== undefined && f >= strike ? 0.5 : 1) * (1 - ease(f, end - 7, 7)) }}>
      <Cell x={0} y={0} s={s} fills={[[c, start]]} />
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: s / 2 - 5, width: (s + 12) * ease(f, strike, 10), height: 10, borderRadius: 5, background: INK, transform: 'rotate(-35deg)', transformOrigin: '50% 50%' }} />}
    </div>
  );
};
/** A centred run of swatches. */
const SwRow: React.FC<{ cx: number; y: number; items: [Col, number, number?][]; end?: number; s?: number }> = ({ cx, y, items, end = INF, s = 66 }) => {
  const total = items.length * s + (items.length - 1) * 8;
  return <>{items.map(([c, st, sk], i) => <Sw key={i} x={cx - total / 2 + i * (s + 8)} y={y} c={c} start={st} strike={sk} end={end} s={s} />)}</>;
};

type Pair = [number, number]; // squares: 0 1 / 2 3
const SIDES: Pair[] = [[0, 1], [2, 3], [0, 2], [1, 3]];
type Lk = [Pair, number, number?, string?];
type Quad4 = [Col, Col, Col, Col];
/** A 2×2 grid (left, top) with bars across shared sides: a dark bar = a matching pair. */
const Quad: React.FC<{ x: number; y: number; s: number; cells?: (i: number) => Partial<CellProps>; links?: Lk[]; start?: number; end?: number; strike?: number }> = ({ x, y, s, cells = () => ({}), links = [], start = 0, end = INF, strike = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const st = s + 8, W = s + st, len = s * 0.46, th = Math.max(12, s * 0.12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: W, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2, 3].map((i) => <Cell key={i} x={(i % 2) * st} y={Math.floor(i / 2) * st} s={s} {...cells(i)} />)}
      {links.map(([[a, b], on, off = INF, col = INK], k) => {
        if (f < on || f >= off) return null;
        const hor = b - a === 1;
        const cx = hor ? s + 4 : (a % 2) * st + s / 2, cy = hor ? Math.floor(a / 2) * st + s / 2 : s + 4;
        const w = hor ? len : th, h = hor ? th : len;
        return <div key={k} style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: th, background: col, boxShadow: '0 0 0 4px #fff', transform: `scale(${Math.min(1.15, pop(f, on))})` }} />;
      })}
      {f >= strike && (
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={W} height={W}>
          <line x1={-6} y1={W + 6} x2={-6 + (W + 12) * ease(f, strike, 10)} y2={W + 6 - (W + 12) * ease(f, strike, 10)} stroke="#fff" strokeWidth={18} strokeLinecap="round" />
          <line x1={-6} y1={W + 6} x2={-6 + (W + 12) * ease(f, strike, 10)} y2={W + 6 - (W + 12) * ease(f, strike, 10)} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
/** All matching pairs of a finished coloring, as links. */
const linksOf = (c: Quad4, on: number): Lk[] => SIDES.filter(([a, b]) => c[a] === c[b]).map((p): Lk => [p, on]);
const full = (c: Quad4, on = -99) => (i: number): Partial<CellProps> => ({ fills: [[c[i], on]] });

const Can: React.FC<{ x: number; y: number; c: Col; start: number }> = ({ x, y, c, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - 55, top: y, opacity: ease(f, start, 6), transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={110} height={140} viewBox="0 0 110 140">
      <path d="M12 44 C 12 -8, 98 -8, 98 44" fill="none" stroke={MET} strokeWidth={5} />
      <path d="M10 44 V120 C10 136 100 136 100 120 V44 Z" fill={PC[c]} stroke={INK} strokeWidth={5} />
      <ellipse cx={55} cy={44} rx={45} ry={13} fill="#fff" stroke={INK} strokeWidth={5} />
      <ellipse cx={55} cy={45} rx={34} ry={7} fill={PC[c]} />
      <text x={55} y={114} textAnchor="middle" fontSize={52} fontWeight={900} fill={c === 'Y' ? INK : '#fff'}>{c}</text>
    </svg>
  );
};
const RBG: Col[] = ['R', 'B', 'G'];
const FIVE: Col[] = ['R', 'B', 'G', 'Y', 'P'];

/** A neighbour-must-differ badge. */
const Neq: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 54, fontWeight: 900, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})` }}>≠</div>;
};

// ---------- question card and the five choice chips ----------
const CHOICES = [18, 57, 63, 72, 78];
/** Highlight sweep that keeps the font weight, so the card's lines never re-wrap. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; size?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, size = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Each of the four squares in a 2 × 2 grid is colored red, blue or green. How many colorings have <Hl on={m1}>at least one pair</Hl> of squares that <Hl on={m2}>share a side</Hl> and have the <Hl on={m3}>same color</Hl>?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((n, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 14)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <span>{n}</span>
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const paint = wf(scene, 0, 'colorings'), off = wf(scene, 0, 'match') + 16;
  return (
    <>
      <Quad x={766} y={150} s={190} cells={(i) => ({ fills: i < 2 ? [['R', paint, off]] : [], pulse: 4 + i * 5 })} links={[[[0, 1], wf(scene, 0, 'neighbors'), off]]} />
      {RBG.map((c, i) => <Can key={c} x={960 + (i - 1) * 160} y={620} c={c} start={wf(scene, 0, 'three colors') + i * 6} />)}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 26);
  const two = wf(scene, 1, 'two by two');
  const pulses = ['eighteen', 'fifty seven', 'sixty three', 'seventy two', 'seventy eight'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Quad x={766 - 560 * k} y={150 + 10 * k} s={190 - 30 * k} cells={(i) => ({ pulse: two + i * 5 })} />
      <QCard x={700} y={140} w={1170} size={54} m1={wf(scene, 2, 'at least one')} m2={wf(scene, 2, 'share a side')} m3={wf(scene, 2, 'same color')} />
      <ChoiceRow x={700} y={570} pulses={pulses} />
      {RBG.map((c, i) => <Can key={c} x={370 + (i - 1) * 140} y={560} c={c} start={wf(scene, 1, ['red', 'blue', 'green'][i])} />)}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 110, Y = 400, s = 150;
  const side = [wf(scene, 0, 'side by side'), wf(scene, 0, 'side by side') + 14, wf(scene, 0, 'right above'), wf(scene, 0, 'four')];
  const n = side.filter((a) => f >= a).length;
  const dia = wf(scene, 1, 'only at'), p = ease(f, dia, 16);
  const one = wf(scene, 2, 'one matching'), more = wf(scene, 2, 'two or more');
  return (
    <>
      <QCard w={1800} />
      <Quad x={X} y={Y} s={s} links={SIDES.map((q, i): Lk => [q, side[i], INF, VIO])} />
      {f >= dia && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={X + 50} y1={Y + 50} x2={X + 50 + 208 * p} y2={Y + 50 + 208 * p} stroke={MET} strokeWidth={10} strokeDasharray="20 16" strokeLinecap="round" />
          <circle cx={X + s + 4} cy={Y + s + 4} r={13} fill={MET} />
        </svg>
      )}
      {n > 0 && <Chip x={490} y={410} start={side[0]} color={VIO} soft size={52}>{n} touching {n === 1 ? 'pair' : 'pairs'}</Chip>}
      <Label x={490} y={530} w={620} center={false} start={dia} size={52} color={MET}>Meet at a point only:<br />not a touching pair</Label>
      <Quad x={1180} y={400} s={110} start={one} cells={full(['R', 'R', 'B', 'G'])} links={linksOf(['R', 'R', 'B', 'G'], one + 8)} />
      <Label x={1294} y={638} start={one + 8} size={52}>1 pair <span style={{ color: OK }}>✓</span></Label>
      <Quad x={1540} y={400} s={110} start={more} cells={full(['R', 'R', 'B', 'B'])} links={linksOf(['R', 'R', 'B', 'B'], more + 8)} />
      <Label x={1654} y={638} start={more + 8} size={52}>2 pairs <span style={{ color: OK }}>✓</span></Label>
      <ChoiceRow x={490} y={730} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} />
    <ChoiceRow x={60} y={465} />
    <Quad x={110} y={595} s={110} />
    {RBG.map((c, i) => <Can key={c} x={500 + i * 140} y={640} c={c} start={-99} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const GX = 160, GY = 230, GS = 200; // the big grid of solution 1
const Sol1Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const some = wf(scene, 0, 'every kind'), none = wf(scene, 0, 'the opposite'), lit = wf(scene, 0, 'no match');
  const ch = wf(scene, 1, 'three choices'), ne = wf(scene, 2, 'every touching');
  const mid = GX + GS + 4, midY = GY + GS + 4, h = GS / 2;
  return (
    <>
      <Quad x={GX} y={GY} s={GS} cells={(i) => ({ label: '3', labelAt: ch + i * 5, labelColor: VIO, pulse: wf(scene, 1, 'four squares') + i * 4 })} />
      <Win to={L1}>
        <Card x={760} y={200} w={500} h={470} start={some} color={C.line} />
        <Label x={1010} y={230} start={some} size={60} weight={900}>some match</Label>
        <Quad x={892} y={350} s={114} start={some} cells={full(['R', 'R', 'B', 'G'])} links={linksOf(['R', 'R', 'B', 'G'], some + 8)} />
        <Card x={1320} y={200} w={500} h={470} start={none} color={f >= lit ? VIO : C.line} />
        <Label x={1570} y={230} start={none} size={60} weight={900} color={f >= lit ? VIO : C.ink}>no match</Label>
        <Quad x={1452} y={350} s={114} start={none} cells={full(['R', 'B', 'B', 'R'])} />
      </Win>
      <Label x={760} y={220} center={false} start={wf(scene, 1, 'all the')} size={56} color={MET}>All the colorings</Label>
      <EqSplit x={760} y={300} size={80} parts={[[T`3 \times 3 \times 3 \times 3`, wf(scene, 1, 'three to')], [T`{}= 81`, wf(scene, 1, 'eighty')]]} />
      <Eq x={760} y={500} start={wf(scene, 2, 'take away')} size={68} tex={T`\text{some match} = 81 - \text{no match}`} />
      <Neq x={mid} y={GY + h} start={ne} />
      <Neq x={mid} y={midY + 4 + h} start={ne + 5} />
      <Neq x={GX + h} y={midY} start={ne + 10} />
      <Neq x={mid + 4 + h} y={midY} start={ne + 15} />
    </>
  );
};

/** One "which colors, how many choices" row. */
const Row: React.FC<{ y: number; name: string; start: number; items: [Col, number, number?][]; n: string; nAt: number }> = ({ y, name, start, items, n, nAt }) => (
  <>
    <Label x={740} y={y + 8} center={false} start={start} size={54}>{name}</Label>
    <SwRow cx={1390} y={y} s={84} items={items} />
    <Label x={1590} y={y - 4} center={false} start={nAt} size={72} weight={900} color={VIO}>{n}</Label>
  </>
);

const Sol1Same: SceneComponent = ({ scene }) => {
  const tl = wf(scene, 0, 'top left'), br = wf(scene, 0, 'bottom right');
  const red = wf(scene, 1, 'do match'), three = wf(scene, 1, 'three choices');
  const other = wf(scene, 2, 'each of'), avoid = wf(scene, 2, 'avoids'), two = wf(scene, 2, 'two choices');
  const flick = (i: number): Fill[] => {
    const cols: Col[] = i === 1 ? ['G', 'B', 'G', 'B'] : ['B', 'G', 'B', 'G'];
    return cols.map((c, k): Fill => [c, avoid + k * 24, k < 3 ? avoid + (k + 1) * 24 : INF]);
  };
  return (
    <>
      <Quad x={GX} y={GY} s={GS} cells={(i) => (i === 0 || i === 3
        ? { ring: VIO, ringAt: i === 0 ? tl : br, pulse: i === 0 ? tl : br, fills: [['R', red]] }
        : { pulse: other + i * 3, fills: flick(i) })} />
      <Chip x={740} y={190} start={wf(scene, 0, 'share')} end={at(scene, 1)} color={VIO} soft size={56}>no shared side: they may match</Chip>
      <Chip x={740} y={190} start={at(scene, 1)} color={VIO} size={56}>Case 1: they match</Chip>
      <Row y={330} name="Their color" start={three - 8} items={[['R', three], ['B', three + 6], ['G', three + 12]]} n="3" nAt={three} />
      <Row y={460} name="The other squares" start={other} items={[['R', avoid - 14, avoid], ['B', avoid + 8], ['G', avoid + 14]]} n="2 each" nAt={two} />
      <EqSplit x={740} y={620} size={88} parts={[[T`3 \times 2 \times 2`, at(scene, 3)], [T`{}= 12`, wf(scene, 3, 'twelve')]]} />
      <Label x={1460} y={640} center={false} start={wf(scene, 3, 'twelve')} size={56} color={MET}>with no match</Label>
    </>
  );
};

const Sol1Diff: SceneComponent = ({ scene }) => {
  const t3 = wf(scene, 0, 'three choices'), t2 = wf(scene, 0, 'then two');
  const oth = wf(scene, 1, 'other squares'), both = wf(scene, 1, 'both'), only = wf(scene, 1, 'only the third');
  return (
    <>
      <Quad x={GX} y={GY} s={GS} cells={(i) => (i === 0 || i === 3
        ? { ring: VIO, pulse: i === 0 ? t3 : t2, fills: [[i === 0 ? 'R' : 'B', i === 0 ? t3 : t2]] }
        : { pulse: oth + i * 3, fills: [['G', only]] })} />
      <Chip x={740} y={150} start={0} color={VIO} size={56}>Case 2: they’re different</Chip>
      <Row y={280} name="Top left" start={t3 - 8} items={[['R', t3], ['B', t3 + 4], ['G', t3 + 8]]} n="3" nAt={t3} />
      <Row y={400} name="Bottom right" start={t2 - 4} items={[['R', t2, t2 + 10], ['B', t2], ['G', t2]]} n="2" nAt={t2} />
      <Row y={520} name="The other squares" start={oth} items={[['R', oth, both], ['B', oth, both + 8], ['G', oth]]} n="1 each" nAt={only} />
      <EqSplit x={740} y={670} size={88} parts={[[T`3 \times 2 \times 1`, at(scene, 2)], [T`{}= 6`, wf(scene, 2, 'six')]]} />
      <Label x={GX + GS + 4} y={690} start={0} size={52} color={MET}>(Case 1 gave 12)</Label>
      <Label x={1460} y={690} center={false} start={wf(scene, 2, 'six')} size={56} color={MET}>with no match</Label>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), done = f >= L2 + 2;
  const a = wf(scene, 0, 'twelve'), b = wf(scene, 0, 'six'), sub = wf(scene, 1, 'eighteen');
  return (
    <>
      <ChoiceRow x={480} y={130} greenAt={L2 + 2} />
      <Quad x={110} y={320} s={130} cells={full(['R', 'B', 'G', 'R'])} />
      <Label x={244} y={610} start={0} size={56}>Case 1: 12</Label>
      <Quad x={470} y={320} s={130} cells={full(['R', 'G', 'G', 'B'])} />
      <Label x={604} y={610} start={0} size={56}>Case 2: 6</Label>
      <EqSplit x={880} y={320} size={88} parts={[[T`12`, a], [T`{}+ 6`, b], [T`{}= 18`, wf(scene, 0, 'eighteen')]]} />
      <Label x={1490} y={342} center={false} start={wf(scene, 0, 'eighteen')} size={56} color={MET}>no match</Label>
      <EqSplit x={880} y={520} size={104} lastColor={done ? OK : VIO} parts={[[T`81 - 18 ={}`, sub], done ? [T`63`, L2 + 2] : [T`?`, wf(scene, 1, 'you get')]]} />
      <Confetti x={420} y={440} start={L2 + 2} seed={7} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const c = [40, 590, 1290], W = [530, 680, 590], cx = c.map((x, i) => x + W[i] / 2);
  const sort = wf(scene, 0, 'sort the'), hd = wf(scene, 0, 'how many colors');
  const one = wf(scene, 1, 'one color'), all = wf(scene, 1, 'everything');
  const ways = wf(scene, 2, 'three ways'), four = wf(scene, 2, 'two to');
  const mono = wf(scene, 3, 'the two that'), chk = wf(scene, 3, 'two checkerboards');
  const twice = wf(scene, 5, 'used twice'), touch = wf(scene, 5, 'must touch');
  const p4 = wf(scene, 6, 'four touching'), p3 = wf(scene, 6, 'three colors'), p2 = wf(scene, 6, 'two ways');
  const L7 = at(scene, 7);
  const OUT: [Quad4, number][] = [[['R', 'R', 'R', 'R'], mono], [['B', 'B', 'B', 'B'], mono + 6], [['R', 'B', 'B', 'R'], chk], [['B', 'R', 'R', 'B'], chk + 6]];
  return (
    <>
      <Win to={sort}>
        <Label x={960} y={190} start={0} size={72} weight={900}>Is it really 63?</Label>
        <Quad x={792} y={340} s={164} cells={full(['R', 'R', 'B', 'G'])} links={linksOf(['R', 'R', 'B', 'G'], 8)} />
      </Win>
      {c.map((x, i) => <Card key={i} x={x} y={124} w={W[i]} h={626} start={sort + i * 6} color={C.line} />)}
      {['1 color', '2 colors', '3 colors'].map((t, i) => <Label key={t} x={cx[i]} y={132} start={hd + i * 8} size={56} weight={900} color={VIO}>{t}</Label>)}
      {RBG.map((k, i) => <Quad key={k} x={c[0] + 19 + i * 170} y={300} s={72} start={one + i * 5} cells={full([k, k, k, k])} links={linksOf([k, k, k, k], all)} />)}
      <Eq center x={cx[0]} y={644} start={wf(scene, 1, 'three')} tex="3" size={66} />
      {([['R', 'B'], ['R', 'G'], ['B', 'G']] as [Col, Col][]).map((pr, i) => pr.map((k, j) => <Sw key={`${i}${j}`} x={c[1] + 102 + i * 176 + j * 64} y={208} s={60} c={k} start={wf(scene, 2, 'which two') + i * 6} />))}
      <Label x={cx[1]} y={272} start={ways} size={50}>3 pairs of colors</Label>
      <EqSplit center x={cx[1]} y={334} size={58} parts={[[T`2 \times 2 \times 2 \times 2`, four], [T`{}= 16`, wf(scene, 2, 'sixteen')]]} />
      {OUT.map(([q, on], i) => <Quad key={i} x={c[1] + 43 + i * 158} y={432} s={56} start={on} cells={full(q)} strike={on + 20} />)}
      <EqSplit center x={cx[1]} y={556} size={58} parts={[[T`16 - 2`, mono], [T`{}- 2`, chk], [T`{}= 12`, wf(scene, 3, 'twelve')]]} />
      <EqSplit center x={cx[1]} y={644} size={66} parts={[[T`3 \times 12`, wf(scene, 4, 'three times')], [T`{}= 36`, wf(scene, 4, 'thirty six')]]} />
      <Quad x={cx[2] - 104} y={222} s={100} start={twice} cells={full(['R', 'R', 'B', 'G'])} links={linksOf(['R', 'R', 'B', 'G'], touch)} />
      <Label x={cx[2]} y={436} start={p4} size={50}>4 touching pairs</Label>
      <Label x={cx[2]} y={502} start={p3} size={50}>3 colors for the pair</Label>
      <Label x={cx[2]} y={568} start={p2} size={50}>2 ways for the rest</Label>
      <EqSplit center x={cx[2]} y={644} size={66} parts={[[T`4`, p4], [T`{}\times 3`, p3], [T`{}\times 2`, p2], [T`{}= 24`, wf(scene, 6, 'twenty four')]]} />
      <EqSplit center x={960} y={772} size={80} lastColor={OK} parts={[[T`3`, L7], [T`{}+ 36`, wf(scene, 7, 'thirty six')], [T`{}+ 24`, wf(scene, 7, 'twenty four')], [T`{}= 63`, wf(scene, 7, 'sixty three')]]} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const chips: [string, number, number][] = [['A', 18, wf(scene, 0, 'choice a')], ['B', 57, L1], ['E', 78, L3], ['D', 72, L4]];
  const nb = wf(scene, 1, 'three times'), round = wf(scene, 2, 'around'), fg = wf(scene, 2, 'forgets'), last = wf(scene, 2, 'last square');
  const n24 = wf(scene, 2, 'twenty four'), n57 = wf(scene, 1, 'fifty seven');
  // each card stays until the next choice's number is said, so its last label is up for 2 s
  const S1 = n57, S4 = wf(scene, 4, 'seventy two');
  const nine = wf(scene, 4, 'just nine'), c1 = wf(scene, 4, 'case one');
  const WALK: Quad4 = ['R', 'B', 'R', 'G']; // around: R, B, G, then R again next to the first R
  const step = [0, 1, 3, 2]; // order of square i on the walk TL, TR, BR, BL
  const G = { x: 110, y: 170, s: 170 };
  return (
    <>
      {chips.map(([l, n, on], i) => (
        <Chip key={l} x={1500} y={140 + i * 140} start={on} color={RED} soft size={64}><span style={{ color: VIO }}>{l}</span><span style={{ color: C.ink }}>{n}</span><span>✗</span></Chip>
      ))}
      <Win to={S1}>
        <Quad {...G} cells={full(['R', 'B', 'B', 'R'])} />
        <Label x={560} y={210} center={false} start={wf(scene, 0, 'counts')} size={60} weight={900}>18 colorings with NO match</Label>
        <Label x={560} y={330} center={false} start={wf(scene, 0, 'opposite')} size={60} weight={900} color={RED}>That’s the opposite question</Label>
      </Win>
      <Win from={S1} to={L3}>
        <Quad {...G} cells={(i) => ({ label: i === 0 ? '3' : '2', labelAt: nb + step[i] * 12, labelColor: VIO, fills: [[WALK[i], fg + step[i] * 4]] })}
          links={[[[0, 1], round, last, VIO], [[1, 3], round + 8, last, VIO], [[2, 3], round + 16, last, VIO], [[0, 2], last, INF, RED]]} />
        <EqSplit x={560} y={200} size={76} parts={[[T`3 \times 2 \times 2 \times 2`, nb], [T`{}= 24`, n24]]} />
        <Eq x={560} y={320} start={n57 + 8} end={n24 + 14} size={76} tex={T`81 - {?} = 57`} />
        <Eq x={560} y={320} start={n24 + 14} size={76} tex={T`81 - 24 = 57`} />
        <Label x={560} y={450} w={860} center={false} start={last} size={60} weight={900} color={RED}>The last square can match the first one</Label>
      </Win>
      <Win from={L3} to={S4}>
        {RBG.map((k, i) => <Quad key={k} x={110 + i * 330} y={170} s={130} start={wf(scene, 3, 'three grids') + i * 6} cells={full([k, k, k, k])} links={linksOf([k, k, k, k], wf(scene, 3, 'do have'))} />)}
        <Eq x={110} y={500} start={wf(scene, 3, 'three grids')} size={76} tex={T`81 - 3 = 78`} />
        <Label x={110} y={630} center={false} start={wf(scene, 3, 'those do')} size={64} weight={900} color={RED}>But these DO have matches!</Label>
      </Win>
      <Win from={S4}>
        <Eq x={560} y={180} start={S4 + 8} end={nine} size={76} tex={T`81 - {?} = 72`} />
        <Eq x={560} y={180} start={nine} size={76} tex={T`81 - 9 = 72`} />
        <Label x={560} y={290} center={false} start={nine} size={60}>only 9 with no match?</Label>
        <Quad {...G} start={c1} cells={full(['R', 'B', 'G', 'R'])} />
        <Label x={560} y={410} center={false} start={c1 + 10} size={64} weight={900} color={RED}>Case 1 alone has 12</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VBody: React.FC<{ grid: number; cans: number; ask: number }> = ({ grid, cans, ask }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={130} start={-99} color={VIO} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 240, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, ask, 10) }}>
        Each of the four squares in a 2 × 2 grid gets one of five colors. How many colorings have at least one pair of squares that share a side and have the same color?
      </div>
      <Quad x={110} y={596} s={110} start={grid} />
      {FIVE.map((c, i) => <Can key={c} x={500 + i * 150} y={640} c={c} start={cans + i * 6} />)}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VBody grid={wf(scene, 0, 'same two')} cans={wf(scene, 0, 'five colors')} ask={8} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VBody grid={-99} cans={-99} ask={-99} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4), done = f >= L4 + 2;
  const c1 = wf(scene, 1, 'match'), m4 = wf(scene, 1, 'times four'), av = wf(scene, 2, 'avoid two');
  const t4 = wf(scene, 2, 'times four'), x3 = wf(scene, 2, 'times three'), x3b = wf(scene, 2, 'times three', 0, 0, 1);
  const eighty = wf(scene, 3, 'eighty'), sub = wf(scene, 3, 'take that');
  const cell = (i: number): Partial<CellProps> => {
    if (i === 0) return { ring: VIO, ringAt: L1, fills: [['R', c1]] };
    if (i === 3) return { ring: VIO, ringAt: L1, fills: [['R', c1, L2], ['B', t4]] };
    return { fills: [[i === 1 ? 'G' : 'Y', m4 + i * 6, L2], [i === 1 ? 'G' : 'Y', i === 1 ? x3 : x3b]] };
  };
  const row = (y: number, start: number, t: string, color = MET) => <Label x={660} y={y + 6} center={false} start={start} size={52} color={color}>{t}</Label>;
  return (
    <>
      <Quad x={130} y={170} s={190} cells={cell} />
      <Label x={324} y={610} start={m4} end={L2} size={52}>The other squares</Label>
      <Label x={324} y={610} start={wf(scene, 2, 'other squares')} size={52}>The other squares</Label>
      <SwRow cx={324} y={690} s={76} end={L2} items={FIVE.map((k, i): [Col, number, number?] => [k, m4 + i * 3, i === 0 ? m4 + 16 : undefined])} />
      <SwRow cx={324} y={690} s={76} items={FIVE.map((k, i): [Col, number, number?] => [k, av - 6, i < 2 ? av + i * 8 : undefined])} />
      {row(140, 0, 'All')}
      <EqSplit x={1185} y={140} size={60} parts={[[T`5 \times 5 \times 5 \times 5`, wf(scene, 0, 'five to')], [T`{}= 625`, wf(scene, 0, 'six hundred')]]} />
      {row(265, L1, 'Case 1: they match')}
      <EqSplit x={1185} y={265} size={60} parts={[[T`5`, wf(scene, 1, 'five times')], [T`{}\times 4`, m4], [T`{}\times 4`, wf(scene, 1, 'times four', 0, 0, 1)], [T`{}= 80`, wf(scene, 1, 'eighty')]]} />
      {row(390, L2, 'Case 2: they differ')}
      <EqSplit x={1185} y={390} size={60} parts={[[T`5`, wf(scene, 2, 'five times')], [T`{}\times 4`, t4], [T`{}\times 3`, x3], [T`{}\times 3`, x3b], [T`{}= 180`, wf(scene, 2, 'one hundred')]]} />
      {row(515, eighty, 'No match')}
      <EqSplit x={1185} y={515} size={60} parts={[[T`80`, eighty], [T`{}+ 180`, wf(scene, 3, 'one hundred')], [T`{}= 260`, wf(scene, 3, 'two hundred')]]} />
      {row(660, sub, 'Some match', C.ink)}
      <EqSplit x={1185} y={650} size={76} lastColor={done ? OK : VIO} parts={[[T`625 - 260 ={}`, sub], done ? [T`365`, L4 + 2] : [T`?`, sub + 20]]} />
      <Confetti x={324} y={420} start={L4 + 2} seed={11} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), off = at(scene, 1, 0.1);
  const cal = wf(scene, 1, 'each day');
  const al = wf(scene, 0, 'at least one'), none = wf(scene, 0, 'counting none'), sub = wf(scene, 0, 'subtract');
  return (
    <>
      <Win to={off}>
        <Label x={960} y={112} start={0} size={56} weight={900} color={VIO}>Big idea</Label>
        <Card x={260} y={190} w={1400} h={220} start={al} color={VIO} />
        <EqSplit center x={960} y={240} size={100} parts={[[T`\text{at least one}`, al], [T`{}= \text{all}`, sub - 8], [T`{}- \text{none}`, sub]]} />
        <Quad x={470} y={490} s={130} cells={full(['R', 'R', 'B', 'G'])} links={linksOf(['R', 'R', 'B', 'G'], al)} />
        <Quad x={1180} y={490} s={130} start={none} cells={full(['R', 'B', 'G', 'R'])} />
        <Label x={604} y={770} start={al} size={52}>at least one match</Label>
        <Label x={1314} y={770} start={none} size={52}>none</Label>
      </Win>
      <SignOff start={off} text="See you next time!" />
      {f >= cal && (
        <div style={{ position: 'absolute', left: 1480, top: 330, width: 260, height: 280, borderRadius: 28, background: '#fff', border: `6px solid ${INK}`, boxSizing: 'border-box', overflow: 'hidden', textAlign: 'center', transform: `rotate(4deg) scale(${Math.min(1.1, pop(f, cal))})` }}>
          <div style={{ height: 66, background: PC.R }} />
          <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1.15, marginTop: 8 }}>365</div>
          <div style={{ fontSize: 52, fontWeight: 800, color: MET, lineHeight: 1 }}>days</div>
        </div>
      )}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Sol1Flip,
  'sol1-same': Sol1Same,
  'sol1-diff': Sol1Diff,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two matching squares on top, two still open. No number.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', 'Have', <span key="l" style={{ color: RED }}>Twins?</span>]}>
    <div style={{ position: 'relative', width: 568, height: 568 }}>
      <Quad x={0} y={0} s={280} start={-99} cells={(i) => ({ start: -99, ...(i < 2 ? { fills: [['R', -99]] as Fill[] } : { q: -99 }) })} links={[[[0, 1], -99]]} />
    </div>
  </ThumbFrame>
);
