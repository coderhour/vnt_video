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

export const SLUG = '2026-11-29-three-prime-products';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // fixed small pair
const OK = C.green; // correct count
const VIO = C.violet; // the big prime
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.14)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `skip` = which word of the phrase, `nth` = which match. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const BIG = T`\textcolor{#7b61ff}{\text{big}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => <EqSplit x={x} y={y} parts={[[tex, start]]} size={size} color={color} center={center} end={end} />;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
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

/** A trap card group: fades in at `from`, dims to 0.38 at `dimAt` (not voiced any more). */
const Dm: React.FC<{ from: number; dimAt?: number; children: React.ReactNode }> = ({ from, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - 0.62 * ease(f, dimAt, 10)) }}>{children}</div>;
};

/** Round count badge. */
const Cb: React.FC<{ n: number | string; d?: number; color?: string; start?: number; x?: number; y?: number }> = ({ n, d = 96, color = OK, start, x, y }) => {
  const f = useCurrentFrame();
  if (start !== undefined && f < start) return null;
  const s = start === undefined ? 1 : Math.min(1.1, pop(f, start));
  const abs = x !== undefined && y !== undefined;
  return (
    <div style={{ position: abs ? 'absolute' : 'relative', left: abs ? x : undefined, top: abs ? y : undefined, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, d * 0.62), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 4px 12px rgba(30,40,80,0.18)', flex: 'none' }}>
      {n}
    </div>
  );
};

const BigBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A slot tile (small / middle / big, or ? or a prime). */
const Tile: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; size?: number; children: React.ReactNode; glow?: boolean }> = ({ x, y, w, h, start, color, size = 64, children, glow }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.05, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: color === VIO ? VT : color === GRN ? GT : NEU, border: `6px solid ${color}`, color: color === NEU ? C.ink : color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size), fontWeight: 900, transform: `scale(${p})`, boxShadow: glow ? `0 0 ${10 + 8 * Math.sin(f / 6)}px ${color}` : 'none' }}>
      {children}
    </div>
  );
};

// ---------- the range bar ----------
type Dot = { v: number; s: number; lab?: 'up' | 'down'; pre?: number; ring?: number; col?: string };
const Bar: React.FC<{ x0?: number; x1?: number; y?: number; lo?: number; hi?: number; start: number; ends: [number, number]; dots?: Dot[]; end?: number; pulse?: number; q?: [number, number] }> = ({
  x0 = 1100, x1 = 1820, y = 430, lo = 100, hi = 200, start, ends, dots = [], end = INF, pulse, q,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  const nt = 10;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 40)));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 5, width: (x1 - x0) * p, height: 10, borderRadius: 5, background: MET }} />
      {Array.from({ length: nt + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: x0 + (k / nt) * (x1 - x0) - 2, top: y - 15, width: 4, height: 30, borderRadius: 2, background: MET, opacity: k / nt <= p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 70, top: y + 24, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
      ))}
      {q && f >= q[0] && (
        <div style={{ position: 'absolute', left: px((lo + hi) / 2) - 50, top: y - 130 + 10 * Math.sin(f / 8), width: 100, textAlign: 'center', fontSize: 110, fontWeight: 900, color: VIO, opacity: ease(f, q[0], 10) * (1 - ease(f, q[1], 8)) }}>?</div>
      )}
      {dots.map((d) => {
        const faint = d.pre !== undefined && f >= d.pre && f < d.s;
        if (f < d.s && !faint) return null;
        const sc = faint ? 1 : Math.min(1.15, pop(f, d.s)) * (1 + 0.55 * pl);
        const ring = d.ring !== undefined ? Math.min(1, Math.max(0, (f - d.ring) / 28)) : -1;
        return (
          <div key={d.v}>
            {ring >= 0 && ring < 1 && <div style={{ position: 'absolute', left: px(d.v) - 11 - 30 * ring, top: y - 11 - 30 * ring, width: 22 + 60 * ring, height: 22 + 60 * ring, borderRadius: '50%', border: `5px solid ${OK}`, opacity: 1 - ring }} />}
            <div style={{ position: 'absolute', left: px(d.v) - 11, top: y - 11, width: 22, height: 22, borderRadius: '50%', background: d.col ?? OK, opacity: faint ? 0.3 : 1, transform: `scale(${sc})`, boxShadow: faint ? 'none' : '0 3px 8px rgba(33,196,93,0.4)' }} />
            {d.lab && !faint && (
              <div style={{ position: 'absolute', left: px(d.v) - 60, top: d.lab === 'up' ? y - 82 : y + 24, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: d.col ?? OK, opacity: ease(f, d.s, 8) }}>{d.v}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a product row: `left` `res` + a tag ----------
const Rw: React.FC<{ x?: number; y: number; left: string; res: string; t0: number; t1: number; resColor?: string; tag?: string; tagColor?: string; t2?: number; tagX?: number; end?: number; size?: number }> = ({
  x = 100, y, left, res, t0, t1, resColor = C.ink, tag, tagColor = MET, t2, tagX = 600, end = INF, size = 60,
}) => (
  <>
    <EqSplit x={x} y={y} parts={[[left, t0], [res, t1]]} size={size} lastColor={resColor} end={end} />
    {tag && <Label x={tagX} y={y + 10} center={false} size={48} color={tagColor} start={t2 ?? t1 + 4} end={end}>{tag}</Label>}
  </>
);

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const Q1: React.FC<{ m1?: number; m2?: number }> = ({ m1 = INF, m2 = INF }) => (
  <>How many whole numbers {mk(m1, 'from 100 to 200')} are the product of {mk(m2, 'three different prime numbers')}?</>
);
const Q2: React.FC<{ m1?: number; m2?: number }> = ({ m1 = INF, m2 = INF }) => (
  <>How many whole numbers {mk(m1, 'from 50 to 100')} are the product of {mk(m2, 'three different primes')}?</>
);
const CHOICES = ['11', '12', '13', '14', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro art (also shrunk into the question scene) ----------
const TX = [470, 960 - 130, 1190]; // tile left edges (260 wide, 150 gaps)
const IntroArt: React.FC<{ t: { tiles: number; label: number; arrow: number; bar: number; e0: number; e1: number; q: number; dev: number } }> = ({ t }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={960} y={150} start={t.label} size={56} color={C.muted}>3 different primes</Label>
      {[0, 1, 2].map((i) => (
        <Tile key={i} x={TX[i]} y={225} w={260} h={170} start={t.tiles + i * 6} color={i === 2 ? VIO : GRN} size={112}>?</Tile>
      ))}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: TX[i] + 260, top: 262, width: 150, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.muted, opacity: ease(f, t.tiles + 10 + i * 6, 8) }}>×</div>
      ))}
      <Chip x={110} y={275} start={t.dev} color={VIO} soft size={52}>Dev</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, t.arrow, 10) }} width={1920} height={1080}>
        <line x1={960} y1={420} x2={960} y2={(420 + 90 * ease(f, t.arrow, 14))} stroke={MET} strokeWidth={10} strokeLinecap="round" />
        <polygon points="935,495 985,495 960,535" fill={MET} opacity={ease(f, t.arrow + 8, 6)} />
      </svg>
      <Bar x0={360} x1={1560} y={640} start={t.bar} ends={[t.e0, t.e1]} q={[t.q, INF]} />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <IntroArt t={{ dev: 0, tiles: wf(scene, 0, 'three'), label: wf(scene, 0, 'primes'), arrow: wf(scene, 0, 'how many'), q: wf(scene, 0, 'products'), bar: wf(scene, 0, 'from'), e0: wf(scene, 0, 'one hundred'), e1: wf(scene, 0, 'two hundred') }} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['eleven', 'twelve', 'thirteen', 'fourteen', 'sixteen'].map((w) => wf(scene, 2, w));
  const sh = 1 - 0.68 * k;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 0px', transform: `translateY(${60 * k}px) scale(${sh})`, opacity: 1 - ease(f, 46, 16) }}>
        <IntroArt t={{ dev: 0, tiles: 0, label: 0, arrow: 0, q: -999, bar: 0, e0: 0, e1: 0 }} />
      </div>
      <Chip x={60} y={245} start={at(scene, 1)} color={GRN} soft size={52}>AMC 8-style</Chip>
      <QCard y={340} w={1800} sz={54}>
        <Q1 m1={wf(scene, 1, 'from one hundred')} m2={wf(scene, 1, 'three different primes')} />
      </QCard>
      <ChoiceRow x={120} y={620} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const ps: [string, number][] = [['2', P(0, 'two', 0, 0, 1)], ['3', P(0, 'three')], ['5', P(0, 'five')], ['7', P(0, 'seven')], ['11', P(0, 'eleven')]];
  const one = P(0, 'one is not', 0, 0, 0);
  return (
    <>
      <QCard w={1800} sz={48}><Q1 /></QCard>
      <ChoiceRow x={60} y={355} size={48} />
      <Win from={0} to={L2}>
        {ps.map(([t, s], i) => (
          <div key={t} style={{ position: 'absolute', left: 100 + i * 150, top: 520, width: 120, height: 84, borderRadius: 42, background: GRN, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6) }}>{t}</div>
        ))}
        <Label x={880} y={525} center={false} size={64} color={GRN} start={P(0, 'and so on')}>…</Label>
        <div style={{ position: 'absolute', left: 1050, top: 520, width: 100, height: 84, borderRadius: 42, background: NEU, color: C.muted, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, one))})`, opacity: ease(f, one, 6) }}>1</div>
        <Chip x={1180} y={522} start={P(0, 'is not')} color={RED} size={48}>not prime</Chip>
      </Win>
      <Win from={L2}>
        <EqSplit x={100} y={510} size={72} parts={[[T`2 \times`, P(1, 'two times two')], [T`${rc(2)}`, P(1, 'two times two', 2)], [T`\times 29 =`, P(1, 'twenty-nine')], [T`116`, P(1, 'one hundred sixteen')]]} />
        <Label x={880} y={525} center={false} size={52} color={RED} start={P(1, 'twice')}>repeat</Label>
        <Chip x={1180} y={510} start={P(1, "it's out")} color={RED} size={52}>✗ out</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={48} y={170}><Q1 /></QCard>
    <ChoiceRow x={60} y={480} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SLOT_X = [360, 810, 1260];
const Setup: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const names = ['small', 'middle', 'big'];
  const t = [P(0, 'small'), P(0, 'middle'), P(0, 'big')];
  const fix = P(2, 'fix');
  const hunt = P(2, 'hunt');
  return (
    <>
      <Label x={960} y={150} start={P(0, 'three primes')} size={56} color={C.muted}>3 different primes</Label>
      {[0, 1, 2].map((i) => {
        const fixed = i < 2 && f >= fix;
        const big = i === 2 && f >= hunt;
        return (
          <Tile key={i} x={SLOT_X[i]} y={250} w={300} h={170} start={t[i]} color={i === 2 ? VIO : fixed ? GRN : MET} size={64}>
            {big ? '?' : names[i]}
          </Tile>
        );
      })}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: SLOT_X[i] + 300, top: 285, width: 150, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.muted, opacity: ease(f, t[i + 1] - 6, 8) }}>×</div>
      ))}
      <Label x={960} y={450} start={t[2] + 6} end={L2} size={64} color={C.ink}>small &lt; middle &lt; big</Label>
      {/* L2 */}
      <EqSplit x={960} y={530} center size={72} end={L3} parts={[[T`5 \times 7 \times 11 =`, P(1, 'five times seven times eleven')], [T`385`, P(1, 'three hundred eighty-five')]]} />
      <Chip x={960} y={650} center start={P(1, 'way too big')} end={L3} color={RED} size={60}>385 &gt; 200</Chip>
      {/* L3 */}
      <EqSplit x={960} y={555} center size={72} parts={[[W('small ='), P(2, 'the smallest')], [T`2`, P(2, 'two')], [W('or'), P(2, 'or')], [T`3`, P(2, 'three')]]} />
      <div style={{ position: 'absolute', left: SLOT_X[0], top: 450, width: SLOT_X[1] + 300 - SLOT_X[0], height: 12, borderRadius: 6, background: GRN, opacity: ease(f, fix, 10) }} />
      <Label x={(SLOT_X[0] + SLOT_X[1] + 300) / 2} y={470} start={fix + 4} size={52} color={GRN}>fixed</Label>
    </>
  );
};

const DOT_FIRST = [102, 114, 138, 174, 186, 110, 130, 170, 190, 154, 182];
const Twos: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L5 = at(scene, 4), L7 = at(scene, 6), L9 = at(scene, 8);
  const chip = (x: number, y: number, v: string, s: number) => (
    <Chip key={v} x={x} y={y} start={s} color={OK} size={48}>{v}</Chip>
  );
  const dots: Dot[] = [
    { v: 102, s: P(1, 'one hundred two'), lab: 'up', ring: P(2, 'seventeen') },
    { v: 114, s: P(2, 'nineteen') },
    { v: 138, s: P(2, 'twenty-three') },
    { v: 174, s: P(2, 'twenty-nine') },
    { v: 186, s: P(2, 'thirty-one') },
    { v: 110, s: P(5, 'eleven') },
    { v: 130, s: P(5, 'thirteen') },
    { v: 170, s: P(5, 'seventeen') },
    { v: 190, s: P(5, 'nineteen') },
    { v: 154, s: P(6, 'one hundred fifty-four'), lab: 'up' },
    { v: 182, s: P(6, 'one hundred eighty-two'), lab: 'up' },
  ];
  return (
    <>
      <Bar start={P(0, 'from')} ends={[P(0, 'one hundred'), P(0, 'two hundred')]} dots={dots} />
      {/* group 2 x 3 */}
      <Win from={0} to={L5}>
        <EqSplit x={100} y={170} size={68} color={GRN} parts={[[T`2 \times 3 =`, P(0, 'two and three')], [T`6`, P(0, 'six times')]]} />
        <Eq x={100} y={250} start={P(0, 'six times')} tex={T`6 \times ${BIG}`} size={60} />
        <Rw y={340} left={T`6 \times 13 =`} res="78" t0={P(1, 'six times')} t1={P(1, 'seventy-eight')} resColor={MET} tag="too small" t2={P(1, 'only')} />
        <Rw y={420} left={T`6 \times 17 =`} res="102" t0={P(1, 'six times', 0, 0, 1)} t1={P(1, 'one hundred two')} resColor={OK} tag="in!" tagColor={OK} t2={P(1, "we're in")} />
        {chip(100, 510, '17', P(2, 'seventeen'))}
        {chip(235, 510, '19', P(2, 'nineteen'))}
        {chip(370, 510, '23', P(2, 'twenty-three'))}
        {chip(505, 510, '29', P(2, 'twenty-nine'))}
        {chip(640, 510, '31', P(2, 'thirty-one'))}
        <Rw y={600} left={T`6 \times 37 =`} res="222" t0={P(3, 'six times')} t1={P(3, 'two hundred twenty-two')} resColor={RED} tag="too big" tagColor={RED} t2={P(3, 'too big')} />
        <Chip x={100} y={700} start={P(3, 'five')} color={OK} size={56}>5 numbers</Chip>
      </Win>
      {/* group 2 x 5 */}
      <Win from={L5} to={L7}>
        <EqSplit x={100} y={170} size={68} color={GRN} parts={[[T`2 \times 5 =`, P(4, 'two and five')], [T`10`, P(4, 'ten times')]]} />
        <Eq x={100} y={250} start={P(4, 'ten times')} tex={T`10 \times ${BIG}`} size={60} />
        <Rw y={340} left={T`10 \times 7 =`} res="70" t0={P(4, 'seven')} t1={P(4, 'seventy')} resColor={MET} tag="too small" t2={P(4, 'only')} />
        {chip(100, 430, '11', P(5, 'eleven'))}
        {chip(235, 430, '13', P(5, 'thirteen'))}
        {chip(370, 430, '17', P(5, 'seventeen'))}
        {chip(505, 430, '19', P(5, 'nineteen'))}
        <Rw y={520} left={T`10 \times 23 =`} res="230" t0={P(5, 'ten times')} t1={P(5, 'two hundred thirty')} resColor={RED} tag="too big" tagColor={RED} t2={P(5, 'too big')} />
        <Chip x={100} y={620} start={P(5, 'four more')} color={OK} size={56}>4 more</Chip>
      </Win>
      {/* group 2 x 7 */}
      <Win from={L7} to={L9}>
        <EqSplit x={100} y={170} size={68} color={GRN} parts={[[T`2 \times 7 =`, P(6, 'two and seven')], [T`14`, P(6, 'fourteen times')]]} />
        <Eq x={100} y={250} start={P(6, 'fourteen times')} tex={T`14 \times ${BIG}`} size={60} />
        <Rw y={340} left={T`14 \times 11 =`} res="154" t0={P(6, 'fourteen times')} t1={P(6, 'one hundred fifty-four')} resColor={OK} />
        <Rw y={420} left={T`14 \times 13 =`} res="182" t0={P(6, 'fourteen times', 0, 0, 1)} t1={P(6, 'one hundred eighty-two')} resColor={OK} />
        <Rw y={510} left={T`14 \times 17 =`} res="238" t0={P(7, 'fourteen times')} t1={P(7, 'two hundred thirty-eight')} resColor={RED} tag="too big" tagColor={RED} t2={P(7, 'too big')} />
        <Chip x={100} y={610} start={P(7, 'two more')} color={OK} size={56}>2 more</Chip>
      </Win>
      {/* group 2 x 11 */}
      <Win from={L9}>
        <EqSplit x={100} y={170} size={68} color={GRN} parts={[[T`2 \times 11 =`, P(8, 'two and eleven')], [T`22`, P(8, 'twenty-two')]]} />
        <Rw y={260} left={T`22 \times 13 =`} res="286" t0={P(8, 'twenty-two times')} t1={P(8, 'two hundred eighty-six')} resColor={RED} tag="too big" tagColor={RED} t2={P(8, 'too big')} />
        <Chip x={100} y={370} start={P(8, 'the twos')} color={MET} size={52}>small = 2: done</Chip>
      </Win>
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const dots: Dot[] = [
    ...DOT_FIRST.map((v) => ({ v, s: 4 })),
    { v: 105, s: P(0, 'one hundred five'), lab: 'up' },
    { v: 165, s: P(1, 'one hundred sixty-five'), lab: 'up' },
    { v: 195, s: P(1, 'one hundred ninety-five'), lab: 'up' },
  ];
  const [s5, s4, s2, s3] = sq(scene, 3, 'five four two three');
  return (
    <>
      <Bar start={0} ends={[0, 0]} dots={dots} />
      <Win from={0} to={L3}>
        <EqSplit x={100} y={170} size={68} color={GRN} parts={[[T`3 \times 5 =`, P(0, 'three and five')], [T`15`, P(0, 'fifteen')]]} />
        <Eq x={100} y={250} start={P(0, 'fifteen times')} tex={T`15 \times ${BIG}`} size={60} />
        <Rw y={340} left={T`15 \times 7 =`} res="105" t0={P(0, 'fifteen times')} t1={P(0, 'one hundred five')} resColor={OK} />
        <Rw y={420} left={T`15 \times 11 =`} res="165" t0={P(1, 'fifteen times')} t1={P(1, 'one hundred sixty-five')} resColor={OK} />
        <Rw y={500} left={T`15 \times 13 =`} res="195" t0={P(1, 'fifteen times', 0, 0, 1)} t1={P(1, 'one hundred ninety-five')} resColor={OK} />
        <Chip x={100} y={600} start={P(1, "that's three")} color={OK} size={56}>3 numbers</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={100} y={170} size={68} color={GRN} parts={[[T`3 \times 7 =`, P(2, 'three and seven')], [T`21`, P(2, 'twenty-one')]]} />
        <Rw y={260} left={T`21 \times 11 =`} res="231" t0={P(2, 'twenty-one times')} t1={P(2, 'two hundred thirty-one')} resColor={RED} tag="too big" tagColor={RED} t2={P(2, 'too big')} />
        <Chip x={100} y={370} start={P(2, 'the list')} color={MET} size={52}>the list is done</Chip>
      </Win>
      <EqSplit x={100} y={190} size={76} end={INF}
        parts={[
          [<Cb key="a" n={5} start={s5} />, s5],
          [T`+`, s4 - 6],
          [<Cb key="b" n={4} start={s4} />, s4],
          [T`+`, s2 - 6],
          [<Cb key="c" n={2} start={s2} />, s2],
          [T`+`, s3 - 6],
          [<Cb key="d" n={3} start={s3} />, s3],
          [T`=`, P(3, 'makes')],
        ]} />
      <BigBadge x={430} y={520} value="14" start={P(4, 'fourteen')} />
      <Confetti x={430} y={520} start={end} seed={3} />
      <ChoiceRow x={100} y={700} size={56} start={L5} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: biggest prime first ----------
const RYK = (k: number) => 190 + k * 78;
const NC: React.FC<{ x: number; y: number; v: string; start: number; bad?: boolean }> = ({ x, y, v, start, bad }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 66, boxSizing: 'border-box', padding: '0 18px', borderRadius: 18, background: bad ? NEU : '#fff', color: bad ? MET : C.ink, border: `4px solid ${bad ? '#cfd4e2' : OK}`, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) }}>{v}</div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L7 = at(scene, 6), L9 = at(scene, 8);
  const pre = 0;
  const dots: Dot[] = [
    { v: 105, s: P(1, 'one hundred five') },
    { v: 110, s: P(2, 'one hundred ten') },
    { v: 154, s: P(2, 'one hundred fifty-four') },
    { v: 165, s: P(2, 'one hundred sixty-five') },
    { v: 130, s: P(3, 'one hundred thirty') },
    { v: 182, s: P(3, 'one hundred eighty-two') },
    { v: 195, s: P(3, 'one hundred ninety-five') },
    { v: 102, s: P(4, 'one hundred two') },
    { v: 170, s: P(4, 'one hundred seventy') },
    { v: 114, s: P(5, 'one hundred fourteen') },
    { v: 190, s: P(5, 'one hundred ninety') },
    { v: 138, s: P(6, 'one hundred thirty-eight') },
    { v: 174, s: P(6, 'one hundred seventy-four') },
    { v: 186, s: P(6, 'one hundred eighty-six') },
  ].map((d) => ({ ...d, pre }));
  const circ = (k: number, v: number, s: number) => <Cb key={k} n={v} d={70} color={VIO} start={s} x={100} y={RYK(k)} />;
  const bub = (k: number, n: number, s: number) => <Cb key={`b${k}`} n={n} d={66} start={s} x={880} y={RYK(k) + 2} />;
  const x0 = 230, dx = 165;
  const eight = sq(scene, 7, 'one three three two two three');
  const bx = 970;
  return (
    <>
      <Win from={0} to={L9}>
        <Bar start={0} ends={[0, 0]} dots={dots} />
        <Label x={100} y={190} center={false} size={64} start={P(0, 'sort by')} end={L2}>sort by the <span style={{ color: VIO }}>BIGGEST</span> prime</Label>
        {/* L2: expansion for 7 */}
        {circ(0, 7, P(1, 'prime seven', 1))}
        <Win from={L2} to={L3}>
          <Rw x={200} y={190} left={T`2 \times 3 \times 7 =`} res="42" t0={P(1, 'forty-two', 0, -6)} t1={P(1, 'forty-two')} resColor={MET} tag="too small" t2={P(1, 'too small')} tagX={720} />
          <Rw x={200} y={265} left={T`2 \times 5 \times 7 =`} res="70" t0={P(1, 'seventy', 0, -6)} t1={P(1, 'seventy')} resColor={MET} tag="too small" t2={P(1, 'too small')} tagX={720} />
          <Rw x={200} y={340} left={T`3 \times 5 \times 7 =`} res="105" t0={P(1, 'three times five')} t1={P(1, 'one hundred five')} resColor={OK} />
        </Win>
        <NC x={x0} y={RYK(0)} v="42" start={L3} bad />
        <NC x={x0 + dx} y={RYK(0)} v="70" start={L3} bad />
        <NC x={x0 + 2 * dx} y={RYK(0)} v="105" start={L3} />
        {/* L3 11 */}
        {circ(1, 11, P(2, 'biggest eleven', 1))}
        <NC x={x0} y={RYK(1)} v="66" start={P(2, 'sixty-six')} bad />
        <NC x={x0 + dx} y={RYK(1)} v="110" start={P(2, 'one hundred ten')} />
        <NC x={x0 + 2 * dx} y={RYK(1)} v="154" start={P(2, 'one hundred fifty-four')} />
        <NC x={x0 + 3 * dx} y={RYK(1)} v="165" start={P(2, 'one hundred sixty-five')} />
        {/* L4 13 */}
        {circ(2, 13, P(3, 'thirteen on top'))}
        <NC x={x0} y={RYK(2)} v="78" start={P(3, 'seventy-eight')} bad />
        <NC x={x0 + dx} y={RYK(2)} v="130" start={P(3, 'one hundred thirty')} />
        <NC x={x0 + 2 * dx} y={RYK(2)} v="182" start={P(3, 'one hundred eighty-two')} />
        <NC x={x0 + 3 * dx} y={RYK(2)} v="195" start={P(3, 'one hundred ninety-five')} />
        {bub(2, 3, P(3, 'three again'))}
        {/* L5 17 */}
        {circ(3, 17, P(4, 'from seventeen', 1))}
        <Label x={1460} y={600} w={760} start={P(4, 'from seventeen')} end={L7} size={52} color={VIO}>17 and up: only 6 or 10 fit</Label>
        <NC x={x0} y={RYK(3)} v="102" start={P(4, 'one hundred two')} />
        <NC x={x0 + dx} y={RYK(3)} v="170" start={P(4, 'one hundred seventy')} />
        {/* L6 19 */}
        {circ(4, 19, P(5, 'nineteen'))}
        <NC x={x0} y={RYK(4)} v="114" start={P(5, 'one hundred fourteen')} />
        <NC x={x0 + dx} y={RYK(4)} v="190" start={P(5, 'one hundred ninety')} />
        {/* L7 23 29 31 */}
        {circ(5, 23, P(6, 'twenty-three'))}
        {circ(6, 29, P(6, 'twenty-nine'))}
        {circ(7, 31, P(6, 'thirty-one'))}
        <NC x={x0} y={RYK(5)} v="138" start={P(6, 'one hundred thirty-eight')} />
        <NC x={x0} y={RYK(6)} v="174" start={P(6, 'one hundred seventy-four')} />
        <NC x={x0} y={RYK(7)} v="186" start={P(6, 'one hundred eighty-six')} />
        {[5, 6, 7].map((k) => bub(k, 1, P(6, 'one each')))}
        {/* L8 badges */}
        {bub(0, 1, eight[0])}
        {bub(1, 3, eight[1])}
        {bub(3, 2, eight[3])}
        {bub(4, 2, eight[4])}
        <div style={{ position: 'absolute', left: bx, top: RYK(5), width: 10, height: RYK(7) + 66 - RYK(5), borderRadius: 5, background: OK, opacity: ease(f, eight[5] - 8, 10) }} />
        <Cb n={3} d={66} start={eight[5]} x={bx + 30} y={RYK(6) + 2} />
        <BigBadge x={1450} y={700} value="14" start={P(7, 'fourteen')} />
      </Win>
      <Win from={L9}>
        <Card x={300} y={230} w={1320} h={470} start={L9} color={VIO} />
        <Label x={960} y={270} start={L9 + 10} size={62} weight={900}>When to use it</Label>
        <Label x={960} y={380} start={P(8, 'as a check')} size={72} weight={900} color={VIO}>As a check</Label>
        <Label x={960} y={500} w={1160} start={P(8, 'a second sort')} size={56} weight={800} color={C.ink}>a second sort catches anything the first list missed</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CW = 430, CH = 500, CY = 165;
const CX = [55, 510, 965, 1420];
const Traps: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 4), L4 = at(scene, 5);
  const hdr = (i: number, txt: string, s: number) => <Chip x={CX[i] + 20} y={CY + 16} start={s} color={RED} size={56}>{txt}</Chip>;
  const rowY = (i: number, j: number) => CY + 250 + j * 66;
  const left = (i: number, s: number, e = INF) => (
    <Label x={CX[i] + 28} y={CY + 185} center={false} size={48} color={RED} start={s} end={e}>left out:</Label>
  );
  return (
    <>
      {/* A 11 */}
      <Dm from={0} dimAt={L1}>
        <Card x={CX[0]} y={CY} w={CW} h={CH} />
        {hdr(0, 'A  11', P(0, 'eleven'))}
        <Eq x={CX[0] + 28} y={CY + 100} start={lineEnd(scene, 0)} tex={T`14 - 3 = 11`} size={56} />
        {left(0, P(0, 'leaves'))}
        <Eq x={CX[0] + 28} y={rowY(0, 0)} start={P(0, 'fifteen times seven')} tex={rc(T`15 \times 7`)} size={56} />
        <Eq x={CX[0] + 28} y={rowY(0, 1)} start={P(0, 'fifteen times eleven')} tex={rc(T`15 \times 11`)} size={56} />
        <Eq x={CX[0] + 28} y={rowY(0, 2)} start={P(0, 'fifteen times thirteen')} tex={rc(T`15 \times 13`)} size={56} />
      </Dm>
      {/* B 12 */}
      <Dm from={L1} dimAt={L2}>
        <Card x={CX[1]} y={CY} w={CW} h={CH} start={L1} />
        {hdr(1, 'B  12', P(1, 'twelve'))}
        <Eq x={CX[1] + 28} y={CY + 100} start={lineEnd(scene, 1)} tex={T`14 - 2 = 12`} size={56} />
        {left(1, P(1, 'leaves'))}
        <Eq x={CX[1] + 28} y={rowY(1, 0)} start={P(1, 'fourteen times eleven')} tex={rc(T`14 \times 11`)} size={56} />
        <Eq x={CX[1] + 28} y={rowY(1, 1)} start={P(1, 'fourteen times thirteen')} tex={rc(T`14 \times 13`)} size={56} />
      </Dm>
      {/* E 16 */}
      <Dm from={L2} dimAt={L3}>
        <Card x={CX[2]} y={CY} w={CW} h={CH} start={L2} />
        {hdr(2, 'E  16', P(2, 'sixteen'))}
        <Eq x={CX[2] + 28} y={CY + 100} start={lineEnd(scene, 2)} tex={T`14 + 2 = 16`} size={56} />
        <Eq x={CX[2] + 28} y={CY + 180} start={P(2, 'fourteen times eleven')} tex={T`14 \times 11`} size={56} />
        <Eq x={CX[2] + 28} y={CY + 250} start={P(2, 'twenty-two times seven')} tex={rc(T`22 \times 7`)} size={56} />
        <Chip x={CX[2] + 28} y={CY + 325} start={P(2, 'again')} color={RED} soft size={48}>both = 154</Chip>
        <Label x={CX[2] + 28} y={CY + 400} w={380} center={false} size={48} color={OK} start={P(3, 'keep')} end={L3}>each prime once</Label>
      </Dm>
      {/* C 13 */}
      <Dm from={L3} dimAt={L4}>
        <Card x={CX[3]} y={CY} w={CW} h={CH} start={L3} />
        {hdr(3, 'C  13', P(4, 'thirteen'))}
        <Cb n={7} d={76} color={MET} start={P(4, 'biggest-prime')} x={CX[3] + 28} y={CY + 115} />
        <Label x={CX[3] + 120} y={CY + 128} center={false} size={56} color={MET} start={P(4, 'at')}>→</Label>
        <Cb n={11} d={76} color={VIO} start={P(4, 'eleven')} x={CX[3] + 200} y={CY + 115} />
        <Chip x={CX[3] + 28} y={CY + 225} start={P(4, 'one hundred five')} color={RED} soft size={56}>105</Chip>
        <Label x={CX[3] + 210} y={CY + 235} center={false} size={48} color={RED} start={P(4, 'missed')}>missed</Label>
        <Eq x={CX[3] + 28} y={CY + 340} start={lineEnd(scene, 4)} tex={T`14 - 1 = 13`} size={56} />
      </Dm>
      {/* last trap */}
      <Dm from={L4}>
        <Card x={55} y={690} w={1810} h={130} start={L4} />
        <Chip x={85} y={715} start={P(5, "isn't a prime")} color={RED} size={52}>1 isn't prime</Chip>
        <EqSplit x={640} y={705} size={60} parts={[[T`${rc(1)} \times 2 \times 53 =`, P(5, 'one times two times fifty-three')], [T`106`, P(5, 'one hundred six')]]} />
        <Label x={1330} y={718} center={false} size={52} color={RED} start={P(5, "doesn't")}>✗ doesn't count</Label>
      </Dm>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCard y={290} w={1800} sz={56}><Q2 m1={P(0, 'from fifty')} m2={P(0, 'three different primes')} /></QCard>
      <Bar x0={360} x1={1560} y={640} lo={50} hi={100} start={P(0, 'from fifty')} ends={[P(0, 'fifty'), P(0, 'one hundred')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard w={1300} sz={52} y={260}><Q2 /></QCard>
    <Bar x0={160} x1={1100} y={640} lo={50} hi={100} start={0} ends={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2), L4 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const dots: Dot[] = [
    { v: 66, s: P(0, 'sixty-six'), lab: 'up' },
    { v: 78, s: P(0, 'seventy-eight'), lab: 'up' },
    { v: 70, s: P(2, 'seventy'), lab: 'down' },
  ];
  return (
    <>
      <Bar lo={50} hi={100} start={0} ends={[0, 0]} dots={dots} pulse={L4} />
      <Win from={0} to={L3}>
        <EqSplit x={100} y={170} size={68} color={GRN} parts={[[T`2 \times 3 =`, P(0, 'two and three')], [T`6`, P(0, 'six times')]]} />
        <Rw y={260} left={T`6 \times 11 =`} res="66" t0={P(0, 'six times')} t1={P(0, 'sixty-six')} resColor={OK} />
        <Rw y={340} left={T`6 \times 13 =`} res="78" t0={P(0, 'six times', 0, 0, 1)} t1={P(0, 'seventy-eight')} resColor={OK} />
        <Rw y={430} left={T`6 \times 7 =`} res="42" t0={P(1, 'six times')} t1={P(1, 'forty-two')} resColor={MET} tag="too small" t2={P(1, 'only')} />
        <Rw y={510} left={T`6 \times 17 =`} res="102" t0={P(1, 'six times', 0, 0, 1)} t1={P(1, 'one hundred two')} resColor={RED} tag="too big" tagColor={RED} t2={P(1, 'both miss')} />
      </Win>
      <Win from={L3}>
        <EqSplit x={100} y={170} size={68} color={GRN} parts={[[T`2 \times 5 =`, P(2, 'two and five')], [T`10`, P(2, 'ten times')]]} />
        <Rw y={260} left={T`10 \times 7 =`} res="70" t0={P(2, 'ten times')} t1={P(2, 'seventy')} resColor={OK} />
        <Rw y={350} left={T`14 \times 11 =`} res="154" t0={P(3, 'fourteen times')} t1={P(3, 'one hundred fifty-four')} resColor={RED} tag="> 100" tagColor={RED} t2={P(3, 'over')} />
        <Rw y={430} left={T`15 \times 7 =`} res="105" t0={P(3, 'fifteen times')} t1={P(3, 'one hundred five')} resColor={RED} tag="> 100" tagColor={RED} t2={P(3, 'over')} />
      </Win>
      <Chip x={1460} y={640} center start={P(5, 'three')} color={OK} size={96}>3 numbers</Chip>
      <Confetti x={1460} y={690} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const P = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const names = ['small', 'middle', 'big'];
  return (
    <>
      <Win from={0} to={L3 + 400}>
        {[0, 1, 2].map((i) => (
          <Tile key={i} x={SLOT_X[i] + 0} y={520} w={300} h={150} start={P(0, 'three primes') + i * 5} color={i === 2 ? VIO : f >= P(0, 'fix') ? GRN : MET} size={56}>
            {i === 2 && f >= L2 ? '?' : names[i]}
          </Tile>
        ))}
      </Win>
      <Label x={960} y={190} w={1500} start={P(0, 'write')} end={L2} size={64} weight={900}>Write the 3 primes in order. Fix the 2 smallest.</Label>
      <Label x={960} y={190} w={1500} start={L2 + 4} end={L3 + 400} size={64} weight={900} color={GRN}>Count the big primes that land in range. Stop when even the smallest products are too big.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun prime hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-twos': Twos,
  'sol1-threes': Threes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the idea of three different primes over the range bar. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count', <span key="u" style={{ whiteSpace: 'nowrap' }}>Them All?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {[['2', GRN, 150], ['3', GRN, 150], ['17', VIO, 210]].map(([t, c, w], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {i > 0 && <span style={{ fontSize: 70, fontWeight: 900, color: C.muted }}>×</span>}
            <div style={{ width: w as number, height: 190, boxSizing: 'border-box', borderRadius: 28, background: c === VIO ? VT : GT, border: `8px solid ${c}`, color: c as string, fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'relative', width: 600, height: 120 }}>
        <div style={{ position: 'absolute', left: 0, top: 30, width: 600, height: 12, borderRadius: 6, background: MET }} />
        {[0, 600].map((x) => <div key={x} style={{ position: 'absolute', left: x - 3, top: 15, width: 6, height: 42, borderRadius: 3, background: MET }} />)}
        {[110, 240, 350, 480].map((x) => (
          <div key={x} style={{ position: 'absolute', left: x - 28, top: 0, width: 56, height: 56, borderRadius: '50%', background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        ))}
        <div style={{ position: 'absolute', left: -40, top: 62, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>100</div>
        <div style={{ position: 'absolute', left: 520, top: 62, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>200</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
