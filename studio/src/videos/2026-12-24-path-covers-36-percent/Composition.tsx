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

export const SLUG = '2026-12-24-path-covers-36-percent';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const SAND = '243,217,164';
const GARDEN = '#ccede5';
const ROW = 920;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). Throws when the phrase is not spoken. */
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
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const pulse = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Small white label centred on (x, y): fits a thin path strip. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: '#fff', border: `3px solid ${color}`, borderRadius: 14, padding: '0 14px', fontSize: size, lineHeight: 1.15, fontWeight: 900, color }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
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

const NotScale: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <Chip x={x} y={y} start={0} color={C.muted} soft size={48}>Not to scale</Chip>
);

// ---------- the garden ----------
type G = { x: number; y: number; S: number; p: number };
const SM = (p = 58): G => ({ x: 70, y: 270, S: 360, p });
const TRUE: G = { x: 80, y: 170, S: 600, p: 60 };

type Lit = { t?: number; b?: number; l?: number; r?: number };
type GProps = {
  g: G; pathOp?: number; lit?: Lit; lawnLit?: number; lawnOp?: number; ringK?: number; ringA?: number[]; grid?: number[]; block?: number; cell?: [number, number, number][]; lawnLine?: boolean;
};
const Garden: React.FC<GProps> = ({ g, pathOp = 1, lit = {}, lawnLit = 0, lawnOp = 1, ringK = 1, ringA, grid, block = 0, cell = [], lawnLine = true }) => {
  const { x, y, S, p } = g;
  const amb = (a: number) => `rgba(246,177,63,${0.75 * a})`;
  const strips: [string, number, number, number, number, number][] = [
    ['t', 0, 0, S, p, lit.t ?? 0], ['b', 0, S - p, S, p, lit.b ?? 0], ['l', 0, p, p, S - 2 * p, lit.l ?? 0], ['r', S - p, p, p, S - 2 * p, lit.r ?? 0],
  ];
  const q = p * ringK;
  const ring: [number, number, number, number][] = [[0, 0, S, q], [S - q, q, q, S - q], [0, S - q, S - q, q], [0, q, q, S - 2 * q]];
  const cs = S / 10;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: S, height: S }}>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(${SAND},${pathOp})` }} />
      <div style={{ position: 'absolute', left: p, top: p, width: S - 2 * p, height: S - 2 * p, background: GARDEN, opacity: lawnOp, border: lawnLine ? '3px solid #5bb89b' : undefined, boxSizing: 'border-box', boxShadow: lawnLit > 0 ? `0 0 0 ${7 * lawnLit}px ${VIO}` : undefined }} />
      {strips.map(([k, a, b, w, h, v]) => (v > 0 ? <div key={k} style={{ position: 'absolute', left: a, top: b, width: w, height: h, background: amb(v) }} /> : null))}
      {ringA && ring.map(([a, b, w, h], i) => (ringA[i] > 0 ? <div key={i} style={{ position: 'absolute', left: a, top: b, width: w, height: h, background: `rgba(246,177,63,${0.7 * ringA[i]})` }} /> : null))}
      {grid && grid.map((o, i) => (
        <div key={i} style={{ position: 'absolute', background: 'rgba(60,70,90,0.55)', opacity: o, ...(i < 9 ? { left: (i + 1) * cs - 1.5, top: 0, width: 3, height: S * o } : { top: (i - 8) * cs - 1.5, left: 0, height: 3, width: S * o }) }} />
      ))}
      {block > 0 && <div style={{ position: 'absolute', left: cs, top: cs, width: 8 * cs, height: 8 * cs, boxSizing: 'border-box', border: `7px solid ${VIO}`, opacity: block }} />}
      {cell.map(([c, r, a], i) => <div key={i} style={{ position: 'absolute', left: c * cs, top: r * cs, width: cs, height: cs, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: `rgba(123,97,255,${0.22 * a})`, opacity: a }} />)}
      <div style={{ position: 'absolute', inset: 0, border: '6px solid #333', boxSizing: 'border-box' }} />
    </div>
  );
};

/** Vertical bracket right of the garden, `a`..`b` = offsets from the garden's top. */
const VB: React.FC<{ g: G; a: number; b: number; color: string; start: number; end?: number; label?: React.ReactNode; size?: number }> = ({ g, a, b, color, start, end = INF, label, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = g.x + g.S + 26;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const h = (b - a) * ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: X - 4, top: g.y + a, width: 8, height: h, background: color, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: X - 16, top: g.y + a - 4, width: 32, height: 8, background: color }} />
      <div style={{ position: 'absolute', left: X - 16, top: g.y + a + h - 4, width: 32, height: 8, background: color }} />
      {label && <div style={{ position: 'absolute', left: X + 30, top: g.y + (a + b) / 2, transform: 'translateY(-50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color }}>{label}</div>}
    </div>
  );
};
/** Tenth marks along the right bracket. */
const Ticks: React.FC<{ g: G; start: number; n?: number; seq?: number }> = ({ g, start, n = 10, seq = 0 }) => {
  const f = useCurrentFrame();
  const X = g.x + g.S + 26;
  return (
    <>
      {Array.from({ length: n + 1 }, (_, i) => {
        const s = start + i * seq;
        return f >= s ? <div key={i} style={{ position: 'absolute', left: X - 14, top: g.y + (i * g.S) / n - 3, width: 28, height: 6, background: C.muted, opacity: ease(f, s, 6) }} /> : null;
      })}
    </>
  );
};

// ---------- question card and the choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number[]; start?: number }> = ({ x = 60, y = 150, w, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (i: number, t: string) => (m[i] === undefined ? <span>{t}</span> : <Mark on={m[i]}>{t}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A {mk(0, 'square garden')} has a {mk(1, 'path along the inside of all four edges')}. The path is {mk(2, '2 meters wide')}, and it covers {mk(3, '36%')} of the garden's area. What is the {mk(4, 'side length')} of the garden, in meters?
    </div>
  );
};
const CHOICES = ['10', '12', '16', '20', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; strikes?: Record<number, number>; end?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF, strikes = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 3 && f >= greenAt;
        const struck = strikes[i] !== undefined && f >= strikes[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : struck ? RED : C.ink, border: `4px solid ${green ? OK : struck ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {struck && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)', width: `${92 * ease(f, strikes[i], 10)}%` }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { x: 680, y: 190, S: 560, p: 90 };
  const u = Math.min(1, Math.max(0, (f - 4) / 100));
  const a = g.S - g.p, m = g.p / 2, per = u * 4 * a;
  const seg = Math.min(3, Math.floor(per / a)), r = per - seg * a;
  const pos: [number, number][] = [[m + r, m], [m + a, m + r], [m + a - r, m + a], [m, m + a - r]];
  const [dx, dy] = pos[seg];
  const hug = pulse(f, wf(scene, 0, 'hugs'), 30);
  return (
    <>
      <Garden g={g} lit={{ t: hug, b: hug, l: hug, r: hug }} />
      {f >= 4 && u < 1 && <div style={{ position: 'absolute', left: g.x + dx - 24, top: g.y + dy - 24, width: 48, height: 48, borderRadius: '50%', background: VIO, border: '5px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.3)' }} />}
      <VB g={g} a={0} b={g.S} color={VIO} start={wf(scene, 0, 'how big')} label="?" size={96} />
      <NotScale x={290} y={430} />
    </>
  );
};

// ---------- question / asked / pause (small figure left) ----------
const SmallFig: React.FC<{ g: G; two?: number; pct?: number; q?: number; lit?: number; lawnLit?: number; tagLawn?: number; note?: boolean }> = ({ g, two = INF, pct = INF, q = INF, lit = 0, lawnLit = 0, tagLawn = INF, note = true }) => (
  <>
    <Garden g={g} lit={{ t: lit, b: lit, l: lit, r: lit }} lawnLit={lawnLit} />
    <Tag x={g.x + g.S / 2} y={g.y + g.p / 2} start={two}>2 m</Tag>
    <Tag x={g.x + g.S / 2} y={g.y + g.S - g.p / 2} start={pct}>36%</Tag>
    <VB g={g} a={0} b={g.S} color={VIO} start={q} label="?" size={72} />
    <Chip x={g.x + g.S / 2} y={g.y + g.S / 2 - 33} center start={tagLawn} color={GRN} soft>lawn</Chip>
    {note && <NotScale x={g.x} y={g.y + g.S + 40} />}
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SM();
  const pulses = [wf(scene, 3, 'ten'), wf(scene, 3, 'twelve'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty five')];
  const m = [wf(scene, 1, 'square garden'), wf(scene, 1, 'along the inside'), wf(scene, 2, 'two meters'), wf(scene, 2, 'thirty six'), wf(scene, 3, 'side length')];
  return (
    <>
      <SmallFig g={g} two={wf(scene, 2, 'two meters')} pct={wf(scene, 2, 'thirty six')} q={wf(scene, 3, 'side length')} lit={pulse(f, wf(scene, 1, 'all four edges'), 40)} />
      <QCard x={600} y={150} w={1260} m={m} />
      <ChoiceRow x={600} y={520} start={14} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SM();
  const know = wf(scene, 1, 'how wide'), share = wf(scene, 1, 'its share'), want = wf(scene, 1, 'we want');
  const panel = (x: number, y: number, w: number, start: number, color: string, text: string) => (
    <Win from={start}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 96, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 26, padding: '0 32px', fontSize: 50, fontWeight: 800, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{text}</div>
    </Win>
  );
  return (
    <>
      <SmallFig g={g} two={0} pct={0} q={0} lit={pulse(f, wf(scene, 0, 'picture frame'), 40)} lawnLit={pulse(f, wf(scene, 0, 'smaller square'), 40)} tagLawn={wf(scene, 0, 'the lawn', 1)} />
      <QCard x={600} y={150} w={1260} />
      <ChoiceRow x={600} y={480} />
      {panel(600, 604, 540, know, AMB, 'Path: 2 m wide')}
      {panel(1160, 604, 700, share, AMB, 'Path: 36% of the area')}
      {panel(600, 720, 1260, want, GRN, 'Goal: the side of the whole garden')}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <SmallFig g={SM()} two={0} pct={0} q={0} />
    <QCard x={600} y={150} w={780} />
    <ChoiceRow x={600} y={720} />
    <Countdown scene={scene} seconds={5} x={1640} y={470} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Lawn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const fade = ease(f, wf(scene, 0, 'look at the lawn'), 16);
  const lawnT = wf(scene, 0, 'look at the lawn', 3);
  const ts = wf(scene, 2, 'side times side');
  const [e1, , , e4] = sq(scene, 3, 'eight tenths times eight tenths');
  const l4 = wf(scene, 4, 'eight tenths');
  const edge = ease(f, ts, 14);
  return (
    <>
      <Garden g={g} pathOp={1 - 0.7 * fade} lawnLit={pulse(f, wf(scene, 0, "it's a square"), 40)} />
      <Chip x={g.x + g.S / 2} y={g.y + 80} center start={lawnT} color={GRN} soft>lawn</Chip>
      <Chip x={ROW} y={730} start={0} color={GRN} soft size={48}>Drawn to scale</Chip>
      {edge > 0 && (
        <>
          <div style={{ position: 'absolute', left: g.x + g.p, top: g.y + g.p - 6, width: (g.S - 2 * g.p) * edge, height: 12, background: VIO, borderRadius: 6 }} />
          <div style={{ position: 'absolute', left: g.x + g.p - 6, top: g.y + g.p, width: 12, height: (g.S - 2 * g.p) * edge, background: VIO, borderRadius: 6 }} />
        </>
      )}
      <Label x={g.x + g.S / 2} y={g.y + g.S / 2 - 40} center start={wf(scene, 1, 'sixty four')} size={96} weight={900} color={GRN}>64%</Label>
      <EqSplit x={ROW} y={190} parts={[[T`100\%`, wf(scene, 1, 'one hundred')], [T`-\,36\%`, wf(scene, 1, 'thirty six')], [T`=\,64\%`, wf(scene, 1, 'sixty four')]]} lastColor={GRN} />
      <EqSplit x={ROW} y={310} parts={[[W('area ='), wf(scene, 2, "square's area")], [T`\text{side}\times\text{side}`, ts]]} />
      <EqSplit x={ROW} y={420} parts={[[T`?\times\,?`, wf(scene, 2, 'what share')], [T`=\,64\%`, wf(scene, 2, 'sixty four')]]} />
      <EqSplit x={ROW} y={560} parts={[[T`\dfrac{8}{10}`, e1], [T`\times\dfrac{8}{10}`, e4], [T`=\dfrac{64}{100}`, wf(scene, 3, 'sixty four')], [T`=64\%`, wf(scene, 3, "that's")]]} lastColor={GRN} />
      <Ticks g={g} start={wf(scene, 4, 'side of the lawn')} seq={2} />
      <VB g={g} a={g.p} b={g.S - g.p} color={GRN} start={l4} label={<Tex tex={T`\dfrac{8}{10}`} size={60} color={GRN} />} />
    </>
  );
};

const Sol1Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const end = lineEnd(scene, 5);
  const L4 = at(scene, 4);
  const two = wf(scene, 0, 'two tenths');
  const walk = (f - wf(scene, 1, 'walk straight across')) / 80;
  const wy = g.y + g.S * Math.min(1, Math.max(0, walk));
  const top = pulse(f, wf(scene, 1, 'cross the path'), 30) + pulse(f, wf(scene, 2, 'two meters'), 30);
  const bot = pulse(f, wf(scene, 1, 'path twice'), 30) + pulse(f, wf(scene, 2, 'two more'), 30);
  return (
    <>
      <Garden g={g} lit={{ t: Math.min(1, ease(f, two, 10) * 0.8 + top), b: Math.min(1, ease(f, two, 10) * 0.8 + bot) }} />
      <Ticks g={g} start={0} />
      <VB g={g} a={g.p} b={g.S - g.p} color={GRN} start={0} end={wf(scene, 5, 'twenty meters')} label={<Tex tex={T`\dfrac{8}{10}`} size={60} color={GRN} />} />
      <VB g={g} a={0} b={g.p} color={AMB} start={two} end={wf(scene, 5, 'twenty meters')} />
      <VB g={g} a={g.S - g.p} b={g.S} color={AMB} start={two} end={wf(scene, 5, 'twenty meters')} />
      {f >= wf(scene, 1, 'walk straight across') && walk < 1.3 && <div style={{ position: 'absolute', left: g.x + g.S / 2 - 22, top: wy - 22, width: 44, height: 44, borderRadius: '50%', background: VIO, border: '5px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.3)' }} />}
      <Tag x={g.x + g.S / 2 - 100} y={g.y + g.p / 2} start={wf(scene, 2, 'two meters')} color={AMB}>2 m</Tag>
      <Tag x={g.x + g.S / 2 - 100} y={g.y + g.S - g.p / 2} start={wf(scene, 2, 'two more')} color={AMB}>2 m</Tag>
      <EqSplit x={ROW} y={190} end={L4} parts={[[W('path ='), wf(scene, 0, 'the rest')], [T`2/10`, two]]} lastColor={AMB} />
      <EqSplit x={ROW} y={300} end={L4} parts={[[T`2\text{ m}`, wf(scene, 2, 'two meters')], [T`+\,2\text{ m}`, wf(scene, 2, 'two more')], [T`=\,4\text{ m}`, wf(scene, 2, 'four meters')]]} />
      <EqSplit x={ROW} y={410} parts={[[T`2/10`, wf(scene, 3, 'two tenths')], [T`=\,4\text{ m}`, wf(scene, 3, 'four meters')]]} />
      <EqSplit x={ROW} y={520} parts={[[T`1/10`, wf(scene, 3, 'one tenth')], [T`=\,2\text{ m}`, wf(scene, 3, 'two meters')]]} />
      <EqSplit x={ROW} y={190} parts={[[T`10/10`, wf(scene, 4, 'ten tenths')], [T`=10\times 2\text{ m}`, wf(scene, 4, 'ten times')], [T`=20\text{ m}`, wf(scene, 5, 'twenty meters')]]} lastColor={OK} />
      <VB g={g} a={0} b={g.S} color={OK} start={wf(scene, 5, 'twenty meters')} label="20 m" />
      <ChoiceRow x={ROW} y={680} start={wf(scene, 5, 'choice')} greenAt={wf(scene, 5, 'choice d', 1)} />
      <Confetti x={1400} y={620} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the grid ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const cut = wf(scene, 0, 'cut the garden');
  const grid = Array.from({ length: 18 }, (_, i) => ease(f, cut + i * 2, 14));
  const col = wf(scene, 2, 'color the ring');
  const ringA = [0, 1, 2, 3].map((i) => ease(f, col + i * 9, 8));
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const [w1, w2, w3] = [wf(scene, 4, 'wider'), wf(scene, 4, 'thinner'), wf(scene, 4, 'this ring')];
  const k = 1 + 0.6 * ease(f, w1, 20) - 1.1 * ease(f, w2, 20) + 0.5 * ease(f, w3, 12);
  const inFour = f >= L4 && f < L5;
  const cellOn = ease(f, wf(scene, 5, 'each little square'), 8);
  const bl = wf(scene, 2, 'eight by eight');
  return (
    <>
      <Garden g={g} grid={grid} ringA={ringA} ringK={inFour ? k : 1} block={f >= bl && f < L4 ? ease(f, bl, 12) : 0} cell={f >= L5 ? [[0, 0, cellOn]] : []} lawnLine={false} />
      <Tag x={g.x + g.S / 2} y={g.y + g.S / 2 - 62} start={bl} end={L4} size={72} color={VIO}>8 × 8</Tag>
      <Tag x={g.x + g.S / 2} y={g.y + g.S / 2 + 56} start={wf(scene, 2, 'sixty four')} end={L4} size={96} color={VIO}>= 64</Tag>
      <EqSplit x={ROW} y={190} end={L4} parts={[[T`10\times10`, wf(scene, 0, 'ten by ten')], [T`=\,100`, wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={ROW} y={310} end={L4} parts={[[T`1\text{ square}=1\%`, wf(scene, 1, 'one percent')]]} />
      <EqSplit x={ROW} y={430} end={L4} parts={[[T`100`, wf(scene, 3, 'one hundred')], [T`-\,64`, wf(scene, 3, 'sixty four')], [T`=\,36`, wf(scene, 3, 'thirty six')]]} />
      <Chip x={ROW} y={560} start={wf(scene, 3, "that's")} end={L5} color={AMB}>ring = 36%</Chip>
      <Chip x={ROW} y={250} start={w1} end={w2} color={AMB} size={56}>wider: more</Chip>
      <Chip x={ROW} y={250} start={w2} end={w3} color={VIO} size={56}>thinner: less</Chip>
      <Chip x={ROW} y={250} start={w3} end={L5} color={OK} size={56}>ring = our path</Chip>
      <VB g={g} a={0} b={g.S / 10} color={VIO} start={wf(scene, 5, 'each little square')} end={wf(scene, 6, 'ten little squares')} label="2 m" />
      <EqSplit x={ROW} y={190} parts={[[T`1\text{ square: }2\text{ m wide}`, wf(scene, 5, 'two meters wide', 0, 0, 1)]]} />
      <Ticks g={g} start={wf(scene, 6, 'ten little squares')} seq={4} />
      <VB g={g} a={0} b={g.S} color={OK} start={wf(scene, 6, 'twenty meters')} label="20 m" />
      <EqSplit x={ROW} y={320} parts={[[T`10\times 2\text{ m}`, wf(scene, 6, 'ten little squares')], [T`=\,20\text{ m}`, wf(scene, 6, 'twenty meters')]]} lastColor={OK} />
      <Chip x={ROW} y={470} start={wf(scene, 7, 'ten by ten')} color={VIO} soft size={52}>ring fits a 10 × 10 grid</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PX = 800;
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const aEnd = L1 + 60, bEnd = L3 + 30;
  const g: G = { x: 70, y: 300, S: 420, p: f < L4 ? 42 : 33.6 }; // to scale: path 2 of 20 m, for choice E 2 of 25 m
  const arrowOn = ease(f, wf(scene, 3, 'sixteen'), 12);
  const lawnW = g.S - 2 * g.p;
  return (
    <>
      <ChoiceRow x={PX} y={170} strikes={{ 0: wf(scene, 0, 'counts only'), 1: wf(scene, 2, "isn't an area"), 2: wf(scene, 3, 'the question'), 4: wf(scene, 4, 'too big') }} />
      <Garden g={g} lit={{ t: pulse(f, wf(scene, 0, 'only two meters'), 40), b: pulse(f, wf(scene, 0, 'both sides'), 40) }} />
      {arrowOn > 0 && f < L4 && f >= wf(scene, 3, 'sixteen') && (
            <>
              <div style={{ position: 'absolute', left: g.x + g.p + 10, top: g.y + g.S / 2 + 20, width: (lawnW - 20) * arrowOn, height: 8, background: VIO, borderRadius: 4 }} />
              <Tag x={g.x + g.S / 2} y={g.y + g.S / 2 - 26} start={wf(scene, 3, 'sixteen')} color={VIO}>16 m</Tag>
            </>
          )}
      <VB g={g} a={0} b={g.S} color={VIO} start={wf(scene, 3, 'whole garden')} end={L4} label="?" size={72} />
      <VB g={g} a={0} b={g.S} color={RED} start={wf(scene, 4, 'twenty five')} label="25 m" />
      {f >= wf(scene, 4, 'twenty one') && <div style={{ position: 'absolute', left: g.x + g.p + 10, top: g.y + g.S / 2 + 20, width: (lawnW - 20) * ease(f, wf(scene, 4, 'twenty one'), 12), height: 8, background: VIO, borderRadius: 4 }} />}
      <Tag x={g.x + g.S / 2} y={g.y + g.S / 2 - 26} start={wf(scene, 4, 'twenty one')} color={VIO}>21 m</Tag>
      {/* A */}
      <Label x={PX} y={300} start={wf(scene, 0, 'only two meters')} end={aEnd} size={56} color={RED}>Counted: 2 m</Label>
      <Strike x={PX} y={332} w={360} start={wf(scene, 0, 'but the path')} end={aEnd} />
      <Label x={PX} y={420} start={wf(scene, 0, 'both sides')} end={aEnd} size={56} color={OK}>Both sides: 2 m + 2 m</Label>
      {/* B */}
      <Label x={PX} y={300} start={wf(scene, 1, 'sixty four')} end={bEnd} size={56} color={RED}>64% = 64 m²</Label>
      <Strike x={PX} y={332} w={350} start={wf(scene, 2, "isn't an area")} end={bEnd} />
      <Label x={PX} y={410} start={wf(scene, 2, 'eight by eight')} end={bEnd} size={56}>lawn: 8 × 8</Label>
      <EqSplit x={PX} y={510} end={bEnd} parts={[[T`8+4`, wf(scene, 2, 'adding four', 1)], [T`=\,12`, wf(scene, 2, 'twelve')]]} />
      {/* C */}
      <Label x={PX} y={300} start={wf(scene, 3, 'side of the lawn')} end={L4 + 30} size={56} color={VIO}>the lawn's side: 16 m</Label>
      <Label x={PX} y={410} start={wf(scene, 3, 'the question')} end={L4 + 30} size={52} w={1000}>We need the whole garden, path included</Label>
      {/* E */}
      <EqSplit x={PX} y={300} parts={[[T`\dfrac{21}{25}`, wf(scene, 4, 'twenty one')], [T`=\,84\%`, wf(scene, 5, 'eighty four')]]} />
      <Label x={PX} y={470} start={wf(scene, 5, 'eighty percent')} size={56} color={OK}>we need 80%</Label>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ three?: number; pct?: number; q?: number }> = ({ three = INF, pct = INF, q = INF }) => {
  const g = SM(45);
  return (
    <>
      <Garden g={g} />
      <Tag x={g.x + g.S / 2} y={g.y + g.p / 2} start={three}>3 m</Tag>
      <Tag x={g.x + g.S / 2} y={g.y + g.S - g.p / 2} start={pct}>64%</Tag>
      <VB g={g} a={0} b={g.S} color={VIO} start={q} label="?" size={72} />
      <NotScale x={g.x} y={g.y + g.S + 40} />
    </>
  );
};
const Fade: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8) }}>{children}</span>;
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 1, 'three meters'), pct = wf(scene, 1, 'sixty four');
  return (
    <>
      <Chip x={60} y={138} start={0} color={GRN} size={52}>Your turn!</Chip>
      <VarFig three={three} pct={pct} q={wf(scene, 2, 'side length')} />
      <div style={{ position: 'absolute', left: 600, top: 150, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        Another square garden has a path along the inside of all four edges.
        <Fade at={wf(scene, 1, 'this path')}> The path is <Fade at={three}>3 meters wide</Fade>, and it covers <Fade at={pct}>64%</Fade> of the area.</Fade>
        <Fade at={wf(scene, 2, 'what is')}> What is the side length of this garden?</Fade>
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig three={0} pct={0} q={0} />
    <div style={{ position: 'absolute', left: 600, top: 150, width: 780, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      A square garden has a path along the inside of all four edges. The path is 3 meters wide, and it covers 64% of the area. What is the side length of this garden?
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={470} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 5);
  const g: G = { x: 80, y: 170, S: 600, p: 120 };
  const [s1, , , s4] = sq(scene, 1, 'six tenths times six tenths');
  const lawnT = wf(scene, 0, 'the lawn');
  const five = wf(scene, 4, 'five of those');
  const ticks5 = [0, 1, 2, 3, 4, 5].map((i) => five + i * 6);
  return (
    <>
      <Garden g={g} pathOp={1 - 0.6 * ease(f, lawnT, 14)} lit={{ t: ease(f, wf(scene, 3, 'two tenths'), 10) * 0.8 * (f < at(scene, 4) ? 1 : 0), b: pulse(f, wf(scene, 2, 'plus three'), 30) }} lawnLit={pulse(f, lawnT, 40)} />
      {f >= five && f < wf(scene, 5, 'fifteen') && ticks5.map((t, i) => (f >= t && i > 0 && i < 5 ? <div key={i} style={{ position: 'absolute', left: g.x, top: g.y + (i * g.S) / 5 - 3, width: g.S, height: 6, background: VIO, opacity: 0.7 * ease(f, t, 6) }} /> : null))}
      <Chip x={g.x + g.S / 2} y={g.y + g.p + 14} center start={lawnT} color={GRN} soft>lawn</Chip>
      <Chip x={1440} y={570} start={0} color={GRN} soft>Drawn to scale</Chip>
      <Label x={g.x + g.S / 2} y={g.y + g.S / 2 - 58} center start={wf(scene, 0, 'thirty six')} size={96} weight={900} color={GRN}>36%</Label>
      <Tag x={g.x + g.S / 2} y={g.y + g.p / 2} start={wf(scene, 2, 'three plus three')} color={AMB}>3 m</Tag>
      <Tag x={g.x + g.S / 2} y={g.y + g.S - g.p / 2} start={wf(scene, 2, 'plus three')} color={AMB}>3 m</Tag>
      <Ticks g={g} start={wf(scene, 1, 'is six tenths', 1)} />
      <VB g={g} a={g.p} b={g.S - g.p} color={GRN} start={wf(scene, 1, 'is six tenths', 1)} end={wf(scene, 5, 'fifteen')} label={<Tex tex={T`\dfrac{6}{10}`} size={60} color={GRN} />} />
      <VB g={g} a={0} b={g.p} color={AMB} start={wf(scene, 2, 'four tenths')} end={wf(scene, 5, 'fifteen')} />
      <VB g={g} a={g.S - g.p} b={g.S} color={AMB} start={wf(scene, 2, 'four tenths')} end={wf(scene, 5, 'fifteen')} />
      <VB g={g} a={0} b={g.S} color={OK} start={wf(scene, 5, 'fifteen')} label="15 m" />
      <EqSplit x={ROW} y={170} parts={[[T`100\%`, wf(scene, 0, 'one hundred')], [T`-\,64\%`, wf(scene, 0, 'sixty four')], [T`=\,36\%`, wf(scene, 0, 'thirty six')]]} lastColor={GRN} />
      <EqSplit x={ROW} y={270} parts={[[T`\dfrac{6}{10}`, s1], [T`\times\dfrac{6}{10}`, s4], [T`=\dfrac{36}{100}`, wf(scene, 1, 'thirty six')]]} />
      <EqSplit x={ROW} y={440} parts={[[T`4/10`, wf(scene, 2, 'four tenths')], [T`=3\text{ m}`, wf(scene, 2, 'three plus three')], [T`+\,3\text{ m}`, wf(scene, 2, 'plus three')], [T`=\,6\text{ m}`, wf(scene, 2, 'six meters')]]} />
      <EqSplit x={ROW} y={540} parts={[[T`\dfrac{2}{10}`, wf(scene, 3, 'two tenths')], [T`=\,3\text{ m}`, wf(scene, 3, 'three meters')]]} />
      <EqSplit x={ROW} y={705} parts={[[T`5\times 3\text{ m}`, wf(scene, 4, 'five times')], [T`=\,15\text{ m}`, wf(scene, 5, 'fifteen')]]} lastColor={OK} />
      <Confetti x={1660} y={770} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { x: 100, y: 200, S: 520, p: 52 };
  const L2 = at(scene, 2);
  const bs = wf(scene, 1, 'both sides');
  return (
    <>
      <Garden g={g} lawnLit={pulse(f, wf(scene, 0, "inner square's"), 50)} lit={{ t: pulse(f, bs, 40), b: pulse(f, bs, 40), l: pulse(f, bs, 40), r: pulse(f, bs, 40) }} />
      <Chip x={760} y={230} start={wf(scene, 0, "inner square's")} end={at(scene, 1)} color={GRN} size={56}>lawn: share of the area</Chip>
      <Chip x={760} y={370} start={wf(scene, 0, 'turn it')} end={at(scene, 1)} color={VIO} size={56}>→ share of the side</Chip>
      <Label x={760} y={230} start={wf(scene, 1, 'a path')} end={L2} size={56} weight={900} w={1060}>A path along the edges takes its width from both sides</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy planting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-lawn': Sol1Lawn,
  'sol1-side': Sol1Side,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): off-scale garden + path with "2 m" and "36%", "?" on the side. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { x: 40, y: 80, S: 440, p: 72 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Big', <span key="u" style={{ color: RED }}>Is It?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <Garden g={g} />
        <div style={{ position: 'absolute', left: g.x + g.S / 2, top: g.y + g.p / 2, transform: 'translate(-50%,-50%)', background: '#fff', borderRadius: 14, padding: '0 14px', fontSize: 52, lineHeight: 1.15, fontWeight: 900 }}>2 m</div>
        <div style={{ position: 'absolute', left: g.x + g.S / 2, top: g.y + g.S - g.p / 2, transform: 'translate(-50%,-50%)', background: '#fff', borderRadius: 14, padding: '0 14px', fontSize: 52, lineHeight: 1.15, fontWeight: 900 }}>36%</div>
        <div style={{ position: 'absolute', left: g.x + g.S + 22, top: g.y, width: 8, height: g.S, background: VIO, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: g.x + g.S + 50, top: g.y + g.S / 2, transform: 'translateY(-50%)', fontSize: 110, fontWeight: 900, color: VIO }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
