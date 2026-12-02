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

export const SLUG = '2026-12-01-tile-and-square-sides';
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

type Words = Record<string, [string, number][]>;
/** Word timing of a line, hyphenated words split ("forty-eight" -> forty, eight). */
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  raw.forEach(([w, t]) => w.split(/[^a-z0-9']+/).filter(Boolean).forEach((p) => out.push([p, t])));
  return out;
};
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). `nth` picks a later occurrence. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const BOX = vc(T`\square`);
const TRI = T`\textcolor{#f59f0a}{\triangle}`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
  x, y, parts, size = 66, center = false, color = C.ink, lastColor, end = INF,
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

/** Dimmed trap card: appears at `from`, dims once `to` has passed. */
const Dim: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - 0.55 * ease(f, to, 12)) }}>{children}</div>;
};

// ---------- the off-scale figure: a rectangle with ONE tile, and a square filled by ONE copy ----------
const FW = 872;
const Fig: React.FC<{ x: number; y: number; k?: number; tile: string; sq: string; at?: number; pT?: number; pS?: number; titles?: boolean; trace?: number; stack?: number; lab?: number; tsz?: number; above?: boolean }> = ({
  x, y, k = 1, tile, sq, at: lt = -100, pT = INF, pS = INF, titles = false, trace = INF, stack, lab, tsz = 40, above = false,
}) => {
  const f = useCurrentFrame();
  const L = lab ?? Math.max(64, 52 / k);
  const TT = Math.max(52, 52 / k);
  const vis = ease(f, lt, 10);
  const pulse = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26)));
  const copyOp = stack === undefined ? 1 : ease(f, stack + 28 + 22, 10);
  const P = 2 * (346 + 154);
  const pt = pulse(pT), ps = pulse(pS);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: FW, height: 600, transformOrigin: '0 0', transform: `scale(${k})` }}>
      <div style={{ position: 'absolute', left: 452, top: 96, width: 420, height: 420, boxSizing: 'border-box', border: '5px solid #cfd4e2', background: '#f4f6fb', borderRadius: 12 }} />
      <div style={{ position: 'absolute', left: 452, top: 316, width: 420, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: '#b9c0d4', opacity: copyOp }}>?</div>
      <div style={{ position: 'absolute', left: 452, top: 96, width: 352, height: 160, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: VT, borderRadius: 8, opacity: copyOp }} />
      {stack !== undefined && [0, 1, 2].map((g) => {
        const s = stack + g * 14;
        if (f < s) return null;
        const p = ease(f, s, 30);
        return <div key={g} style={{ position: 'absolute', left: 452 * p, top: lerp(226, 96, p), width: 352, height: 160, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: VT, borderRadius: 8, opacity: 0.9 * (1 - ease(f, s + 24, 10)) }} />;
      })}
      <div style={{ position: 'absolute', left: 0, top: 226, width: 352, height: 160, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: VT, borderRadius: 8 }} />
      <div style={{ position: 'absolute', left: 3, top: 229, width: tsz, height: tsz, background: GRN, borderRadius: 4, transform: `scale(${1 + 0.4 * pt})`, transformOrigin: '0 0', boxShadow: pt > 0.05 ? `0 0 ${24 * pt}px ${GRN}` : 'none' }} />
      <div style={above ? { position: 'absolute', left: 0, width: 352, textAlign: 'center', top: 226 - L * 1.1 - 4, fontSize: L, lineHeight: 1.1, fontWeight: 900, color: GRN, opacity: vis } : { position: 'absolute', left: 3 + tsz * 1.5 + 8, top: 229 + tsz / 2 - L * 0.55, fontSize: L, lineHeight: 1.1, fontWeight: 900, color: GRN, opacity: vis, transform: `scale(${1 + 0.25 * pt})`, transformOrigin: '0 50%' }}>{tile}</div>
      <div style={{ position: 'absolute', left: 452, width: 420, top: 96 - L * 1.1, height: L * 1.1, textAlign: 'center', fontSize: L, lineHeight: 1.1, fontWeight: 900, color: ps > 0.05 ? VIO : C.ink, opacity: vis, transform: `scale(${1 + 0.25 * ps})` }}>{sq}</div>
      {titles && <div style={{ position: 'absolute', left: 0, width: 352, top: 396, textAlign: 'center', fontSize: TT, fontWeight: 800, color: C.muted }}>rectangle</div>}
      {titles && <div style={{ position: 'absolute', left: 452, width: 420, top: 524, textAlign: 'center', fontSize: TT, fontWeight: 800, color: C.muted }}>square</div>}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={FW} height={600}>
        <rect x={3} y={229} width={346} height={154} rx={6} fill="none" stroke={AMB} strokeWidth={10} strokeDasharray={P} strokeDashoffset={P * (1 - ease(f, trace, 50))} opacity={f < trace ? 0 : 1} />
      </svg>
    </div>
  );
};
const Note: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <Label x={x} y={y} start={0} size={48} color={C.muted} weight={700}>not to scale</Label>
);

// ---------- question card and choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; marks?: number[] }> = ({ x = 60, y = 150, w, sz = 48, marks = [] }) => {
  const f = useCurrentFrame();
  const m = (i: number) => marks[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A rectangle has {mk(m(0), 'whole-number sides')}. The {mk(m(1), 'largest square tile that covers it exactly has side 6 cm')}. {mk(m(2), 'Copies of the rectangle, all turned the same way, can fill a square')}, and the {mk(m(3), 'smallest such square has side 90 cm')}. {mk(m(4), 'Neither side of the rectangle is 6 cm')}. What is its perimeter, in cm?
    </div>
  );
};
const CHOICES = ['48', '96', '192', '360', '540'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- tile cells ----------
const Cells: React.FC<{ x: number; y: number; cols: number; rows: number; u: number; start: number; step: number }> = ({ x, y, cols, rows, u, start, step }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: cols * rows }, (_, n) => {
        const r = Math.floor(n / cols), c = n % cols, s = start + n * step;
        if (f < s) return null;
        return <div key={n} style={{ position: 'absolute', left: x + c * u, top: y + r * u, width: u, height: u, boxSizing: 'border-box', background: 'rgba(12,194,129,0.30)', border: `4px solid ${GRN}`, borderRadius: 6, transform: `scale(${Math.min(1, pop(f, s))})` }} />;
      })}
    </>
  );
};
const Outline: React.FC<{ x: number; y: number; w: number; h: number; start?: number; color?: string }> = ({ x, y, w, h, start = 0, color = VIO }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, background: VT, borderRadius: 8, opacity: ease(f, start, 8) }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig x={524} y={150} tile="6" sq="90" titles at={60} stack={wf(scene, 0, 'stacks')} trace={wf(scene, 0, 'how far around')} />
    <Note x={960} y={745} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 5, 'forty eight'), wf(scene, 5, 'ninety six'), wf(scene, 5, 'one hundred ninety two'), wf(scene, 5, 'three hundred sixty'), wf(scene, 5, 'five hundred forty')];
  const kk = lerp(1, 0.84, k);
  const fx = lerp(524, 1130, k), fy = lerp(150, 170, k);
  return (
    <>
      <Fig x={fx} y={fy} k={kk} tile="6" sq="90" titles pT={wf(scene, 2, 'six')} pS={wf(scene, 4, 'ninety')} />
      <Note x={fx + (FW * kk) / 2} y={fy + 600 * kk + 6} />
      <QCard w={1040} marks={[wf(scene, 1, 'whole number'), wf(scene, 2, 'largest'), wf(scene, 3, 'all turned'), wf(scene, 4, 'smallest'), wf(scene, 4, 'neither')]} />
      <ChoiceRow x={60} y={720} size={48} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 1, 'we want');
  const P = 2 * (200 + 90);
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={470} size={48} />
      <Chip x={60} y={620} start={wf(scene, 0, 'six centimeter')} color={GRN} soft size={52}>6 cm tiles fit exactly</Chip>
      <Chip x={60} y={730} start={wf(scene, 0, 'no bigger')} color={GRN} soft size={52}>no bigger tile does</Chip>
      <Chip x={900} y={620} start={wf(scene, 1, 'ninety')} color={VIO} soft size={52}>copies first make a square at 90</Chip>
      <Chip x={900} y={730} start={g} color={AMB} soft size={52}>Goal: the perimeter</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={1500} y={725} width={200} height={90} rx={6} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray={P} strokeDashoffset={P * (1 - ease(f, g, 40))} opacity={ease(f, g, 8) * 0.9} />
      </svg>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1000} />
    <ChoiceRow x={60} y={730} size={48} />
    <Fig x={1070} y={470} k={0.45} tile="6" sq="90" above />
    <Note x={1070 + (FW * 0.45) / 2} y={790} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list the possible sides ----------
const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chips: [string, number, number][] = [['6', 480, wf(scene, 2, 'six', 0, 0, 1)], ['18', 760, wf(scene, 2, 'eighteen')], ['30', 1040, wf(scene, 2, 'thirty')], ['90', 1320, wf(scene, 2, 'ninety', 0, 0, 1)]];
  const ro = wf(scene, 1, 'rows');
  return (
    <>
      <EqSplit x={100} y={170} parts={[[W('each side is a multiple of'), wf(scene, 0, 'each')], [T`6`, wf(scene, 0, 'six', 0, 0, 1)]]} />
      <EqSplit x={100} y={290} parts={[[W('each side divides'), wf(scene, 1, 'each')], [T`90`, wf(scene, 1, 'ninety', 0, 0, 1)]]} />
      <div style={{ position: 'absolute', left: 1050, top: 255, width: 150, height: 150, opacity: ease(f, ro, 10), border: `5px solid ${VIO}`, borderRadius: 8, background: VT, boxSizing: 'border-box' }}>
        {[1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: i * 50 - 3, top: 0, width: 4, height: 140, background: 'rgba(123,97,255,0.45)', opacity: ease(f, ro + 6 * i, 8) }} />)}
        {[1, 2].map((i) => <div key={i} style={{ position: 'absolute', top: i * 50 - 3, left: 0, width: 140, height: 4, background: 'rgba(123,97,255,0.45)', opacity: ease(f, ro + 14 + 6 * i, 8) }} />)}
      </div>
      <Label x={100} y={445} center={false} size={52} color={C.muted} start={wf(scene, 2, 'multiples')}>both rules:</Label>
      {chips.map(([t, x, s]) => <Chip key={t} x={x} y={425} start={s} color={GRN} size={64}>{t}</Chip>)}
      <Strike x={470} y={470} w={170} start={wf(scene, 3, 'ruled')} />
      <Label x={480} y={545} center={false} size={52} color={RED} start={wf(scene, 3, 'six')}>no side is 6</Label>
      <EqSplit x={100} y={660} parts={[[W('both sides come from'), wf(scene, 3, 'both')], [T`18,`, wf(scene, 3, 'eighteen')], [T`30,`, wf(scene, 3, 'thirty')], [T`90`, wf(scene, 3, 'ninety')]]} />
    </>
  );
};

// ---------- solution 1: test the pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const t0 = wf(scene, 1, 'five');
  const cur = Math.min(14, Math.max(0, Math.floor((f - t0) / 7)));
  const sx = 620, sy = 215;
  const bad = wf(scene, 0, 'no bigger');
  const mini = (from: number, to: number, children: React.ReactNode) => (
    <Win from={from} to={to}>
      <Card x={220} y={175} w={1480} h={660} start={from} end={to} color={VIO} />
      {children}
    </Win>
  );
  const out = (s: number) => <Chip x={760} y={640} start={s} color={RED} size={64}>OUT!</Chip>;
  return (
    <>
      {/* L1-L2 */}
      <Win from={0} to={L3}>
        <Outline x={260} y={275} w={180} h={300} />
        <Cells x={260} y={275} cols={3} rows={5} u={60} start={wf(scene, 0, 'six')} step={4} />
        <Label x={350} y={205} size={60} color={C.ink} start={wf(scene, 0, 'eighteen')}>18</Label>
        <Label x={500} y={400} size={60} color={C.ink} start={wf(scene, 0, 'thirty')} center={false}>30</Label>
        <Win from={bad} to={bad + 50}>
          <div style={{ position: 'absolute', left: 260, top: 275, width: 120, height: 120, boxSizing: 'border-box', border: `6px solid ${RED}`, background: 'rgba(239,67,67,0.22)', borderRadius: 6 }} />
        </Win>
        <EqSplit x={100} y={705} parts={[[W('biggest tile ='), wf(scene, 0, 'six')], [T`6`, wf(scene, 0, 'six', 0, 6)]]} />
        {/* L2: the 90 square, one copy slides through its spots */}
        <Outline x={sx} y={sy} w={450} h={450} start={t0 - 6} color="#cfd4e2" />
        {Array.from({ length: 15 }, (_, n) => {
          const r = Math.floor(n / 5), c = n % 5;
          if (f < t0 || n > cur) return null;
          const now = n === cur;
          return <div key={n} style={{ position: 'absolute', left: sx + c * 90, top: sy + r * 150, width: 90, height: 150, boxSizing: 'border-box', border: `${now ? 6 : 3}px solid ${VIO}`, background: now ? 'rgba(123,97,255,0.30)' : 'rgba(123,97,255,0.10)', borderRadius: 4 }} />;
        })}
        <Label x={sx + 225} y={140} size={60} color={C.ink} start={wf(scene, 1, 'ninety')}>90</Label>
        <Label x={sx + 225} y={680} size={60} color={GRN} start={t0}>5</Label>
        <Label x={sx + 490} y={sy + 190} size={60} color={GRN} start={wf(scene, 1, 'three')} center={false}>3</Label>
        <EqSplit x={1300} y={300} parts={[[T`5 \times 18 =`, wf(scene, 1, 'five')], [T`90`, wf(scene, 1, 'ninety')]]} />
        <EqSplit x={1300} y={420} parts={[[T`3 \times 30 =`, wf(scene, 1, 'three')], [T`90`, wf(scene, 1, 'exactly')]]} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={330} center size={72} parts={[[W('first common multiple of'), wf(scene, 2, 'multiple')], [T`18`, wf(scene, 2, 'eighteen')], [W('and'), wf(scene, 2, 'eighteen', 0, 12)], [T`30`, wf(scene, 2, 'thirty')], [T`= 90`, wf(scene, 2, 'ninety')]]} lastColor={GRN} />
        <Label x={960} y={470} size={52} color={C.muted} start={wf(scene, 2, 'ninety')}>the first square the copies fill</Label>
      </Win>
      {/* L4: 18 by 90 */}
      {mini(L4, L5, (
        <>
          <EqSplit x={270} y={205} parts={[[T`18`, wf(scene, 3, 'eighteen')], [W('by'), wf(scene, 3, 'by')], [T`90`, wf(scene, 3, 'ninety')]]} />
          <Outline x={330} y={330} w={72} h={360} start={wf(scene, 3, 'ninety')} />
          <Cells x={330} y={330} cols={1} rows={5} u={72} start={wf(scene, 3, 'an eighteen')} step={8} />
          <Chip x={760} y={340} start={wf(scene, 3, 'an eighteen')} color={GRN} soft size={52}>an 18 tile fits both sides</Chip>
          <Chip x={760} y={480} start={wf(scene, 3, 'too big')} color={RED} soft size={52}>too big a tile</Chip>
          {out(wf(scene, 3, 'out'))}
        </>
      ))}
      {/* L5: 30 by 90 */}
      {mini(L5, L6, (
        <>
          <EqSplit x={270} y={205} parts={[[T`30`, wf(scene, 4, 'thirty')], [W('by'), wf(scene, 4, 'by')], [T`90`, wf(scene, 4, 'ninety')]]} />
          <Outline x={330} y={330} w={120} h={360} start={wf(scene, 4, 'ninety')} />
          <Cells x={330} y={330} cols={1} rows={3} u={120} start={wf(scene, 4, 'thirty tile')} step={8} />
          <Chip x={760} y={340} start={wf(scene, 4, 'thirty tile')} color={GRN} soft size={52}>a 30 tile fits</Chip>
          {out(wf(scene, 4, 'out'))}
        </>
      ))}
      {/* L6: 30 by 30 */}
      {mini(L6, INF, (
        <>
          <EqSplit x={270} y={205} parts={[[T`30`, wf(scene, 5, 'thirty')], [W('by'), wf(scene, 5, 'by')], [T`30`, wf(scene, 5, 'thirty', 0, 0, 1)]]} />
          <Outline x={330} y={330} w={120} h={120} start={wf(scene, 5, 'thirty', 0, 0, 1)} />
          <Cells x={330} y={330} cols={1} rows={1} u={120} start={wf(scene, 5, 'whole')} step={8} />
          <Chip x={760} y={340} start={wf(scene, 5, 'biggest')} color={GRN} soft size={52}>biggest tile = 30</Chip>
          <Chip x={760} y={480} start={wf(scene, 5, 'not')} color={RED} soft size={52}>not 6</Chip>
          {out(wf(scene, 5, 'out'))}
        </>
      ))}
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const t96 = wf(scene, 1, 'ninety six');
  const tA = wf(scene, 0, 'makes');
  const X = 760;
  return (
    <>
      <Outline x={230} y={260} w={180} h={300} />
      <Label x={320} y={185} size={60} start={wf(scene, 0, 'eighteen')}>18</Label>
      <Label x={450} y={385} size={60} start={wf(scene, 0, 'thirty')} center={false}>30</Label>
      <Label x={320} y={580} size={60} start={wf(scene, 0, 'eighteens')}>18</Label>
      <Label x={120} y={385} size={60} start={wf(scene, 0, 'thirties')}>30</Label>
      <EqSplit x={X} y={230} parts={[[T`2 \times 18 =`, wf(scene, 0, 'two eighteens')], [T`36`, wf(scene, 0, 'thirty six')]]} />
      <EqSplit x={X} y={340} parts={[[T`2 \times 30 =`, wf(scene, 0, 'two thirties')], [T`60`, wf(scene, 0, 'sixty')]]} />
      <Eq x={X} y={450} start={tA} end={t96} tex={T`36 + 60 = ${vc('?')}`} size={72} />
      <Eq x={X} y={450} start={t96} tex={T`36 + 60 = ${gc('96')}`} size={72} />
      <ChoiceRow x={100} y={715} size={56} start={L2} greenAt={wf(scene, 1, 'choice')} />
      <Confetti x={1620} y={440} start={end} seed={3} />
      <Badge x={1620} y={440} value="96" start={t96} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: GCF times LCM ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L8 = at(scene, 7);
  const six = wf(scene, 0, 'six');
  const p = (i: number, ph: string, nth = 0) => wf(scene, i, ph, 0, 0, nth);
  return (
    <>
      <Win from={0} to={L5}>
        <EqSplit x={100} y={175} parts={[[T`\text{GCF} =`, six], [T`6`, six + 6]]} />
        <Label x={520} y={190} size={50} color={C.muted} center={false} start={p(0, 'greatest')}>greatest common factor of the 2 sides</Label>
        <EqSplit x={100} y={285} parts={[[T`\text{LCM} =`, p(1, 'ninety')], [T`90`, p(1, 'ninety', 0)]]} />
        <Label x={520} y={300} size={50} color={C.muted} center={false} start={p(1, 'least')}>least common multiple</Label>
        <Card x={100} y={395} w={1500} h={120} start={p(2, 'gcf')} color={VIO} />
        <Eq x={140} y={408} start={p(2, 'gcf')} tex={T`\text{GCF} \times \text{LCM} = \text{side} \times \text{side}`} size={64} />
        <EqSplit x={100} y={560} parts={[[T`6 \times 90 =`, p(3, 'six')], [T`540`, p(3, 'five')]]} />
        <Chip x={880} y={558} start={p(3, 'area')} color={VIO} soft size={52}>= area</Chip>
      </Win>
      <Win from={L5} to={L8}>
        <EqSplit x={100} y={170} parts={[[T`6 \times ${BOX}`, p(4, 'six')]]} />
        <EqSplit x={560} y={170} parts={[[T`6 \times ${TRI}`, p(4, 'whole')]]} />
        <Label x={1000} y={185} size={50} color={C.muted} center={false} start={p(4, 'whole')}>whole numbers</Label>
        <EqSplit x={100} y={280} parts={[[T`${BOX}`, p(4, 'those')], [W('and'), p(4, 'those', 0, 8)], [T`${TRI}`, p(4, 'two')], [W('share no factor over 1'), p(4, 'share')]]} />
        <EqSplit x={100} y={390} size={56} parts={[[T`(6 \times ${BOX}) \times (6 \times ${TRI})`, at(scene, 5)]]} />
        <Label x={880} y={398} size={56} color={C.muted} start={p(5, 'thirty')}>→</Label>
        <EqSplit x={960} y={390} size={56} parts={[[T`36 \times (${BOX} \times ${TRI}) =`, p(5, 'thirty')], [T`540`, p(5, 'five')]]} />
        <EqSplit x={100} y={495} parts={[[T`${BOX} \times ${TRI} =`, p(5, 'multiply')], [T`15`, p(5, 'fifteen')]]} lastColor={GRN} />
        <Card x={100} y={620} w={860} h={150} start={p(6, 'one')} color={RED} />
        <EqSplit x={140} y={650} size={62} parts={[[T`1 \times`, p(6, 'one')], [T`15 \to`, p(6, 'fifteen')], [T`${rc('6')} \text{ by }`, p(6, 'six')], [T`90`, p(6, 'ninety')]]} />
        <Label x={140} y={785} size={50} color={RED} center={false} start={p(6, 'no side')}>a side of 6: not allowed</Label>
        <Card x={1000} y={620} w={860} h={150} start={p(6, 'three')} color={OK} />
        <EqSplit x={1040} y={650} size={62} parts={[[T`3 \times`, p(6, 'three')], [T`5 \to`, p(6, 'five')], [T`18 \text{ by }`, p(6, 'eighteen')], [T`30`, p(6, 'thirty')]]} lastColor={GRN} />
      </Win>
      <Win from={L8} to={INF}>
        <Card x={300} y={250} w={1320} h={330} start={L8} color={VIO} />
        <Label x={960} y={290} size={64} weight={900} start={p(7, 'when')}>When to pick this way?</Label>
        <Label x={960} y={410} size={58} weight={900} color={VIO} w={1180} start={p(7, 'puzzle')}>the puzzle gives the GCF and the LCM together</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const p = (i: number, ph: string, nth = 0) => wf(scene, i, ph, 0, 0, nth);
  const hdr = (x: number, y: number, v: string, letter: string, s: number) => <Chip x={x} y={y} start={s} color={RED} size={60}>{letter}  {v}</Chip>;
  const sqS = ease(f, p(3, 'big'), 40);
  const PS = 4 * 110;
  return (
    <>
      {/* A: top left */}
      <Dim from={0} to={L(1)}>
        <Card x={60} y={165} w={900} h={390} start={0} />
        {hdr(100, 185, '48', 'A', p(0, 'forty'))}
        <EqSplit x={100} y={300} parts={[[T`18 + 30 =`, p(0, 'eighteen')], [T`48`, p(0, 'thirty', 0)]]} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={780} y={185} width={110} height={180} fill={VT} stroke="#cfd4e2" strokeWidth={6} rx={6} />
          <line x1={780} y1={185} x2={780 + 110 * ease(f, p(0, 'eighteen'), 10)} y2={185} stroke={AMB} strokeWidth={12} />
          <line x1={890} y1={185} x2={890} y2={185 + 180 * ease(f, p(0, 'thirty'), 10)} stroke={AMB} strokeWidth={12} />
        </svg>
        <Label x={100} y={420} size={50} color={RED} center={false} start={p(0, 'halfway')}>only half of the way around</Label>
      </Dim>
      {/* C: top right */}
      <Dim from={L(1)} to={L(3)}>
        <Card x={990} y={165} w={870} h={390} start={L(1)} />
        {hdr(1030, 185, '192', 'C', p(1, 'one hundred ninety two'))}
        <EqSplit x={1030} y={300} parts={[[T`2 \times 96 =`, p(1, 'doubling')], [T`192`, p(1, 'doubling', 0)]]} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={1770} y={330} width={30} height={150} fill={VT} stroke="#cfd4e2" strokeWidth={5} opacity={ease(f, p(2, 'six'), 8)} />
          <line x1={1770} y1={330} x2={1800} y2={330} stroke={RED} strokeWidth={12} opacity={ease(f, p(2, 'six'), 8)} />
          <line x1={1750} y1={335} x2={1750 + 70 * ease(f, p(2, 'no side'), 12)} y2={335 + 160 * ease(f, p(2, 'no side'), 12)} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <Label x={1785} y={255} size={52} color={RED} start={p(2, 'six')}>6</Label>
        <EqSplit x={1030} y={462} size={60} parts={[[T`2 \times (6 + 90) =`, p(2, 'six', 0)], [T`192`, p(2, 'ninety')]]} />
      </Dim>
      {/* D: bottom left */}
      <Dim from={L(3)} to={L(5)}>
        <Card x={60} y={573} w={900} h={265} start={L(3)} />
        {hdr(100, 580, '360', 'D', p(3, 'three hundred sixty'))}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={820} y={608} width={110} height={110} fill="none" stroke="#cfd4e2" strokeWidth={5} />
          <rect x={820} y={608} width={110} height={110} fill="none" stroke={AMB} strokeWidth={9} strokeDasharray={PS} strokeDashoffset={PS * (1 - sqS)} opacity={f < p(3, 'big') ? 0 : 1} />
        </svg>
        <Label x={875} y={638} size={48} start={p(4, 'ninety')}>90</Label>
        <EqSplit x={100} y={676} size={62} parts={[[T`4 \times 90 =`, p(4, 'four')], [T`360`, p(4, 'three')]]} />
        <Label x={100} y={763} size={48} color={RED} center={false} start={p(4, 'not the')}>the square, not the rectangle</Label>
      </Dim>
      {/* E: bottom right */}
      <Dim from={L(5)}>
        <Card x={990} y={573} w={870} h={265} start={L(5)} />
        {hdr(1030, 580, '540', 'E', p(5, 'five'))}
        <EqSplit x={1030} y={676} size={62} parts={[[T`18 \times 30 =`, p(5, 'eighteen')], [T`540`, p(5, 'thirty')]]} />
        <Label x={1030} y={763} size={52} color={RED} center={false} start={p(5, 'area', 1)}>area ≠ perimeter</Label>
      </Dim>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; s: number[] }> = ({ w, s }) => {
  const f = useCurrentFrame();
  const sp = (i: number, t: string) => <span style={{ opacity: ease(f, s[i], 10) }}>{t}</span>;
  return (
    <div style={{ position: 'absolute', left: 60, top: 260, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
      {sp(0, "A rectangle's largest exact square tile has side 4 cm. ")}
      {sp(1, 'Copies of it, all turned the same way, first fill a square of side 84 cm. ')}
      {sp(2, 'Neither side is 4 cm. What is its perimeter?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1000} s={[0, at(scene, 1), at(scene, 2)]} />
    <Fig x={1100} y={190} k={0.84} tile="4" sq="84" titles at={wf(scene, 0, 'four')} pT={wf(scene, 0, 'four')} pS={wf(scene, 1, 'eighty four')} />
    <Note x={1100 + (FW * 0.84) / 2} y={190 + 600 * 0.84 + 6} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1000} s={[-100, -100, -100]} />
    <Fig x={1070} y={470} k={0.45} tile="4" sq="84" above />
    <Note x={1070 + (FW * 0.45) / 2} y={790} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const p = (i: number, ph: string, nth = 0) => wf(scene, i, ph, 0, 0, nth);
  const t80 = p(4, 'eighty');
  const tA = p(3, 'makes');
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={100} y={175} parts={[[T`4 \times 84 =`, p(0, 'four')], [T`336`, p(0, 'three')]]} />
        <Chip x={900} y={172} start={p(0, 'area')} color={VIO} soft size={52}>= area</Chip>
        <EqSplit x={100} y={285} size={60} parts={[[T`(4 \times ${BOX}) \times (4 \times ${TRI}) =`, p(1, 'four')], [T`336`, p(1, 'three')]]} />
        <EqSplit x={100} y={385} parts={[[T`336 \div`, p(1, 'divided')], [T`16 =`, p(1, 'sixteen')], [T`21`, p(1, 'twenty one')]]} />
        <EqSplit x={100} y={485} parts={[[T`${BOX} \times ${TRI} =`, p(1, 'twenty one')], [T`21`, p(1, 'twenty one')]]} lastColor={GRN} />
        <Card x={100} y={610} w={820} h={140} start={p(2, 'one')} color={RED} />
        <EqSplit x={135} y={635} size={62} parts={[[T`1 \times`, p(2, 'one')], [T`21 \to`, p(2, 'twenty one')], [T`${rc('4')}`, p(2, 'four')]]} />
        <Label x={135} y={765} size={50} color={RED} center={false} start={p(2, 'not')}>a side of 4: not allowed</Label>
        <Card x={1000} y={610} w={860} h={140} start={p(2, 'three')} color={OK} />
        <EqSplit x={1035} y={635} size={62} parts={[[T`3 \times`, p(2, 'three')], [T`7 \to`, p(2, 'seven')], [T`12 \text{ by }`, p(2, 'twelve')], [T`28`, p(2, 'twenty eight')]]} lastColor={GRN} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={160} y={230} parts={[[T`2 \times 12 =`, p(3, 'two twelves')], [T`24`, p(3, 'twenty four')]]} />
        <EqSplit x={160} y={340} parts={[[T`2 \times 28 =`, p(3, 'two twenty')], [T`56`, p(3, 'fifty six')]]} />
        <Eq x={160} y={450} start={tA} end={t80} tex={T`24 + 56 = ${vc('?')}`} size={72} />
        <Eq x={160} y={450} start={t80} tex={T`24 + 56 = ${gc('80')}`} size={72} />
        <Confetti x={1450} y={400} start={end} seed={9} />
        <Badge x={1450} y={400} value="80" start={t80} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const p = (i: number, ph: string, nth = 0) => wf(scene, i, ph, 0, 0, nth);
  return (
    <>
      <Label x={960} y={230} start={p(0, 'biggest')} end={L2} size={72} weight={900} color={GRN}>biggest exact tile = GCF</Label>
      <Label x={960} y={370} start={p(0, 'smallest')} end={L2} size={72} weight={900} color={VIO}>smallest square filled = LCM</Label>
      <Label x={960} y={240} start={p(1, 'gcf')} end={L3 + 400} size={72} weight={900}>GCF × LCM = area</Label>
      <Chip x={960} y={400} center start={p(1, 'split')} end={L3 + 400} color={GRN} size={62}>split it into the two sides</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sides': Sides,
  'sol1-pairs': Pairs,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale two-panel figure. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find Both', <span key="r" style={{ color: RED }}>Sides!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 480 }}>
      <Fig x={-40} y={60} k={0.78} tile="6" sq="90" lab={84} tsz={62} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void gc;
void vc;
