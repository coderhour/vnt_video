import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ninety-nine-to-itself';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const AMB = C.amber;
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const sceneEnd = (s: Scene) => s.frames;

const W = (t: string, size = 50, color: string = C.ink) => <span style={{ fontSize: size, fontWeight: 900, color }}>{t}</span>;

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

type Part = [string | React.ReactNode, number, string?];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={col ?? (i === parts.length - 1 && lastColor ? lastColor : color)} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group fading in at `from` and out at `to` (absolute, fills the stage). */
const Win: React.FC<{ from?: number; to?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * dim;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Sticky: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 300 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', left: x + (1 - p) * 500, top: y, width: size, height: size * 0.88, background: '#ffe66d', transform: 'rotate(-4deg)', boxShadow: '0 12px 28px rgba(30,40,80,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, color: '#5b4a00', fontFamily: 'Nunito, sans-serif' }}>
      ?
    </div>
  );
};

/** "?" that becomes the answer at `at` (green, pop). */
const QSwap: React.FC<{ at: number; v: string; size?: number }> = ({ at: a, v, size = 62 }) => {
  const f = useCurrentFrame();
  const done = f >= a;
  return <span style={{ display: 'inline-block', fontSize: size, fontWeight: 900, color: done ? OK : C.ink, transform: `scale(${done ? Math.min(1.25, pop(f, a)) : 1})` }}>{done ? v : '?'}</span>;
};

const Struck: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, marginTop: -4, borderRadius: 4, background: RED, transformOrigin: '0 50%', transform: `scaleX(${ease(f, a, 14)})` }} />
    </span>
  );
};

// ---------- the "copies | leaves" table ----------
type TR = { n: string; v: string; ns: number; vs: number; col?: string; colAt?: number; ring?: number };
const Cell: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.12, pop(f, start))})`, whiteSpace: 'nowrap', fontSize: 60, fontWeight: 900, color, opacity: ease(f, start, 8) }}>{children}</div>;
};
const Table: React.FC<{ x: number; y: number; start: number; rows: TR[] }> = ({ x, y, start, rows }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={y} w={620} h={450} start={start} color="#cfd4e2" />
      <Label x={x + 150} y={y + 22} center start={start} size={52} color={C.muted} weight={900}>copies</Label>
      <Label x={x + 420} y={y + 22} center start={start} size={52} color={C.muted} weight={900}>leaves</Label>
      {rows.map((r, k) => {
        const ry = y + 105 + 80 * k;
        const lit = r.colAt !== undefined && f >= r.colAt;
        return (
          <div key={k}>
            <Cell x={x + 150} y={ry} start={r.ns}>{r.n}</Cell>
            <Cell x={x + 420} y={ry} start={r.vs} color={lit ? r.col : C.ink}>{r.v}</Cell>
            {r.ring !== undefined && f >= r.ring && (
              <div style={{ position: 'absolute', left: x + 420 - 70, top: ry - 6, width: 140, height: 82, boxSizing: 'border-box', borderRadius: 20, border: `7px solid ${AMB}`, transform: `scale(${Math.min(1.1, pop(f, r.ring))})` }} />
            )}
          </div>
        );
      })}
    </>
  );
};
const TX = 80;
const TY = 160;
const ROWY = (k: number) => TY + 105 + 80 * k;

// ---------- number cards ----------
const NCard: React.FC<{ x: number; y: number; start: number; color?: string; dim?: number; n?: number }> = ({ x, y, start, color = GRN, dim = 1, n = 99 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 88, height: 58, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `5px solid ${color}`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: dim }}>{n}</div>;
};

/** Pairs of number cards (`n` on each): spread out, then (slideAt) slide into pairs; a chip "1" under each pair. */
const PairRow: React.FC<{ x: number; y: number; pairs: number; start: number; slideAt: number; chipAt: number; n?: number }> = ({ x, y, pairs, start, slideAt, chipAt, n }) => {
  const f = useCurrentFrame();
  const s = ease(f, slideAt, 24);
  return (
    <>
      {Array.from({ length: pairs * 2 }, (_, k) => {
        const p = k >> 1;
        const a = x + k * 130;
        const b = x + p * 290 + (k & 1) * 112;
        return <NCard key={k} x={a + (b - a) * s} y={y} start={start + k * 2} color={k & 1 ? VIO : GRN} n={n} />;
      })}
      {Array.from({ length: pairs }, (_, p) => (
        <Chip key={p} x={x + p * 290 + 101} y={y + 80} center start={chipAt + p * 8} color={AMB} size={50}>1</Chip>
      ))}
    </>
  );
};

const CH = [1, 9, 89, 91, 99];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#fff'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, display: 'flex', gap: 14 }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <span>{c}{green ? ' ✓' : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

const QEXPR = T`99^{99}`;
const POW = 70; // an exponent is 0.7 of its base: 70 px keeps it at 49 px
/** "÷ n" pill beside a giant power. */
const DivPill: React.FC<{ x: number; y: number; start: number; n: number }> = ({ x, y, start, n }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${VIO}`, borderRadius: 999, padding: '4px 36px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }}>÷ {n}</div>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 10);
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      What is the remainder when {mk(m1, <Tex tex={QEXPR} size={POW} />)} is {mk(m2, <>divided by <Tex tex="100" size={sz} /></>)}?
    </div>
  );
};

// ---------- intro: ninety-nine copies of 99 ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'ninety-nine');
  const b = wf(scene, 0, 'together');
  const copies = wf(scene, 0, 'copies');
  const X0 = 196;
  const Y0 = 160;
  return (
    <>
      {Array.from({ length: 99 }, (_, k) => {
        const s = a + Math.round(((b - a) * k) / 99);
        const c = k % 11;
        const r = Math.floor(k / 11);
        return (
          <div key={k}>
            <NCard x={X0 + c * 140} y={Y0 + r * 62} start={s} color={(c + r) % 2 ? VIO : GRN} />
            {k < 98 && <Label x={X0 + c * 140 + 104} y={Y0 + r * 62 + 2} start={s} size={48} color={C.muted} weight={900}>×</Label>}
          </div>
        );
      })}
      <Chip x={X0 + 5 * 140 + 44} y={728} center start={copies} color={AMB} soft size={50}>99 copies</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'one'), wf(scene, 3, 'nine'), wf(scene, 3, 'eighty-nine'), wf(scene, 3, 'ninety-one'), wf(scene, 3, 'ninety-nine')];
  const m1 = wf(scene, 1, 'ninety-nine');
  const m2 = wf(scene, 2, 'divided');
  const big = wf(scene, 1, 'giant');
  return (
    <>
      <QCard w={1800} sz={56} y={150} m1={m1} m2={m2} />
      <ChoiceRow x={140} y={320} size={56} start={8} />
      <Eq x={780} y={540} center start={big} tex={QEXPR} size={124} />
      <DivPill x={990} y={566} start={m2} n={100} />
      <Label x={960} y={715} center start={wf(scene, 2, 'remainder')} size={60} color={VIO} weight={900}>remainder = ?</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const expo = w(0, 'exponent');
  const copies = w(0, 'ninety-nine', 0);
  const take = w(1, 'take');
  const every = w(1, 'every');
  const away = ease(f, every + 6, 30);
  return (
    <>
      <QCard w={1800} sz={52} y={150} />
      <ChoiceRow x={140} y={302} size={48} start={0} />
      {/* the exponent turns green, like the "99 copies" it counts */}
      <Eq x={100} y={400} start={w(0, 'small')} tex={(f >= expo ? T`99^{\textcolor{#0cc281}{99}}` : QEXPR) + T` = 99 \times 99 \times \cdots \times 99`} size={72} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, copies, 10) }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 370 496 Q 370 514 390 514 L 690 514 Q 710 514 710 530 Q 710 514 730 514 L 1031 514 Q 1051 514 1051 496" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
        </svg>
      </div>
      <Label x={710} y={536} center start={copies} size={50} color={GRN} weight={900}>99 copies</Label>
      {/* L1: full hundreds slide away, the leftover "?" stays */}
      {[0, 1, 2, 3].map((k) => {
        if (f < take + k * 5) return null;
        const p = ease(f, take + k * 5, 10);
        return (
          <div key={k} style={{ position: 'absolute', left: 200 + k * 190 + away * 900, top: 680, width: 160, height: 80, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${GRN}`, color: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: p * (1 - away), transform: `scale(${Math.min(1.1, pop(f, take + k * 5))})` }}>100</div>
        );
      })}
      <Sticky x={300} y={632} size={190} start={every + 26} />
      <Chip x={550} y={676} start={w(1, 'smaller')} color={VIO} soft size={52}>smaller than 100</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1560} sz={52} y={150} />
    <ChoiceRow x={80} y={420} size={48} start={0} gap={14} />
    <Eq x={640} y={620} center start={0} tex={T`99^{99} \div 100`} size={96} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const R1 = 780; // right panel x
const SolStart: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const L5 = at(scene, 5);
  const rows: TR[] = [
    { n: '1', v: '99', ns: w(1, 'one'), vs: w(1, 'ninety-nine', 1) },
    { n: '2', v: '1', ns: w(2, 'two'), vs: w(3, 'one', 1), ring: w(5, 'leftover') },
  ];
  return (
    <>
      <Table x={TX} y={TY} start={0} rows={rows} />
      <EqSplit x={R1} y={200} parts={[[T`99 \times 99 =`, w(2, 'times')], [T`9801`, w(2, 'one')]]} />
      <EqSplit x={R1} y={290} parts={[[T`9801 =`, w(3, "that's")], [T`98 \times 100`, w(3, 'ninety-eight')], [T`{}+ 1`, w(3, 'one')]]} lastColor={AMB} />
      {/* L4: the full hundreds stay full hundreds */}
      {[0, 1, 2].map((k) => (
        <Win key={k} from={w(4, 'full') + k * 4} to={L5}>
          <div style={{ position: 'absolute', left: R1 + k * 150, top: 420, width: 130, height: 76, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${GRN}`, color: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>100</div>
        </Win>
      ))}
      <Label x={R1 + 470} y={425} start={w(4, 'full')} end={L5} size={52} color={GRN} weight={900}>⋯ 98 of them</Label>
      <EqSplit x={R1 + 880} y={414} end={L5} parts={[[T`\times 99`, w(4, 'times')]]} />
      <Label x={R1} y={520} start={w(4, 'still')} end={L5} size={52} color={GRN} weight={900}>still full hundreds</Label>
      <Chip x={R1} y={430} start={w(5, 'leftover')} color={AMB} soft size={56}>only the leftover 1 matters</Chip>
    </>
  );
};

const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const six = w(6, 'ninety-nine');
  const end6 = lineEnd(scene, 6);
  const col = w(2, 'ninety-nine');
  const rows: TR[] = [
    { n: '1', v: '99', ns: -100, vs: -100, col: GRN, colAt: col },
    { n: '2', v: '1', ns: -100, vs: -100, col: VIO, colAt: col },
    { n: '3', v: '99', ns: w(0, 'three'), vs: w(0, 'ninety-nine', 1), col: GRN, colAt: col },
    { n: '4', v: '1', ns: w(1, 'four'), vs: w(1, 'one'), col: VIO, colAt: col },
  ];
  const arrow = (k: number) => {
    const s = at(scene, 3, 0.15 + 0.22 * k);
    const y1 = ROWY(k) + 36;
    const y2 = ROWY(k + 1) + 36;
    const p = ease(f, s, 18);
    return (
      <svg key={k} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${TX + 505} ${y1 + 14} C ${TX + 575} ${y1 + 14}, ${TX + 575} ${y2 - 14}, ${TX + 515} ${y2 - 14}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - p)} />
        <polygon points={`${TX + 505},${y2 - 14} ${TX + 531},${y2 - 28} ${TX + 531},${y2}`} fill={AMB} opacity={p > 0.9 ? 1 : 0} />
      </svg>
    );
  };
  return (
    <>
      <Table x={TX} y={TY} start={-100} rows={rows} />
      <EqSplit x={R1} y={200} parts={[[T`1 \times 99 =`, w(0, 'leftover')], [T`99`, w(0, 'ninety-nine', 1)]]} />
      <EqSplit x={R1} y={290} parts={[[T`99 \times 99 =`, w(1, 'times')], [T`9801`, w(1, 'again')]]} />
      {f >= at(scene, 3) && [0, 1, 2].map(arrow)}
      <Chip x={R1} y={400} start={w(4, 'odd')} color={GRN} soft size={52}>odd copies → 99</Chip>
      <Chip x={R1 + 510} y={400} start={w(4, 'even')} color={VIO} soft size={52}>even copies → 1</Chip>
      <Chip x={R1} y={515} start={w(5, 'ninety-nine')} color={AMB} soft size={52}>99 copies: odd</Chip>
      <EqSplit x={R1} y={628} parts={[[T`\text{remainder} =`, w(5, 'remainder')], [<QSwap key="q" at={six} v="99" />, w(5, 'remainder')]]} />
      <ChoiceRow x={110} y={735} size={48} start={w(5, 'remainder')} greenAt={six} gap={14} />
      <Confetti x={1800} y={420} start={end6} seed={7} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2: pairs ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const L6 = at(scene, 6);
  const end5 = lineEnd(scene, 5);
  const fade = w(2, 'hundred');
  const GX = 1360;
  const GY = 458;
  return (
    <>
      <Win from={0} to={L6}>
        <PairRow x={100} y={190} pairs={4} start={0} slideAt={w(0, 'pairs')} chipAt={w(0, 'one')} />
        <EqSplit x={100} y={370} parts={[[T`99 \times 99 =`, w(1, 'pair')], [T`99 \times 100`, w(1, 'hundreds')], [T`{}- 99`, w(1, 'minus')]]} />
        <EqSplit x={100} y={460} parts={[[T`{}= 98 \times 100`, w(2, 'leaves')], [T`{}+ 1`, w(2, 'one')]]} lastColor={AMB} />
        {/* the last hundred: 99 cells empty out, one stays full */}
        <Label x={GX - 30} y={388} start={w(2, 'last')} size={48} color={C.muted} weight={900}>the last hundred</Label>
        {Array.from({ length: 100 }, (_, k) => {
          if (f < w(2, 'taking') + (k % 10)) return null;
          const last = k === 99;
          const o = last ? 1 : 1 - ease(f, fade + (k % 10) * 2, 22);
          const lit = last && f >= w(2, 'leaves');
          return <div key={k} style={{ position: 'absolute', left: GX + (k % 10) * 28, top: GY + Math.floor(k / 10) * 28, width: 22, height: 22, borderRadius: 5, boxSizing: 'border-box', border: `2px solid ${lit ? AMB : '#a9b0c6'}`, background: lit ? AMB : `rgba(207,212,226,${o})`, opacity: ease(f, w(2, 'taking') + (k % 10), 8), transform: lit ? `scale(${1 + 0.9 * Math.sin(Math.PI * Math.min(1, (f - w(2, 'leaves')) / 30))})` : undefined }} />;
        })}
        {/* L3: 49 pairs, one lonely card */}
        <EqSplit x={100} y={560} parts={[[W('49 pairs', 50), w(3, 'forty-nine')], [T`{}= 98`, w(3, 'ninety-eight')], [W('copies', 50), w(3, 'copies')]]} />
        <Label x={1215} y={186} start={w(3, 'copy')} size={64} weight={900} color={C.muted}>⋯</Label>
        <NCard x={1330} y={190} start={w(3, 'copy')} color={AMB} />
        <Chip x={1374} y={270} center start={w(3, 'no')} color={AMB} soft size={48}>no partner</Chip>
        <EqSplit x={100} y={650} parts={[[T`1 \times 1 \times 1 \times \cdots`, w(4, 'one')], [T`{}= 1`, w(4, 'still')]]} lastColor={VIO} />
        <EqSplit x={100} y={740} parts={[[T`1 \times 99 =`, w(5, 'multiplies')], [T`99`, w(5, 'ninety-nine', 1)]]} lastColor={GRN} />
        <Chip x={760} y={734} start={w(5, 'same')} color={OK} size={52}>✓ same answer</Chip>
      </Win>
      <Win from={L6}>
        <Card x={230} y={330} w={1460} h={230} start={L6} color={VIO} />
        <Label x={290} y={350} start={w(6, 'pick')} size={56} color={VIO} weight={900}>When to use it</Label>
        <EqSplit x={290} y={440} size={50} parts={[[W('two copies together leave a remainder of', 58), w(6, 'two')], [W('1', 64, VIO), w(6, 'one', 1)]]} />
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const L = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 4)];
  const vo = (k: number) => 1 - 0.55 * ease(f, (L[k + 1] ?? INF) - 4, 12);
  const head = (x: number, y: number, v: string, val: string, s: number) => (
    <Chip x={x} y={y} start={s} color={RED} size={52}>{v}<span style={{ opacity: 0.85 }}>{val}</span></Chip>
  );
  return (
    <>
      {/* A: 1 */}
      <Win from={w(0, 'choice')} dim={vo(0)}>
        <Card x={60} y={145} w={900} h={320} start={w(0, 'choice')} />
        {head(100, 167, 'A ', '1', w(0, 'one'))}
        <EqSplit x={100} y={280} parts={[[<Struck key="s" at={w(0, 'odd')}><span style={{ fontSize: 50, fontWeight: 900 }}>even number of copies</span></Struck>, w(0, 'exponent')]]} />
        <EqSplit x={100} y={367} parts={[[T`99`, w(0, 'ninety-nine')], [W('is odd', 52, OK), w(0, 'odd')]]} />
      </Win>
      {/* B: 9 */}
      <Win from={w(1, 'choice')} dim={vo(1)}>
        <Card x={980} y={145} w={880} h={320} start={w(1, 'choice')} />
        {head(1020, 167, 'B ', '9', w(1, 'nine'))}
        <EqSplit x={1020} y={267} size={POW} parts={[[T`99^{99} = \cdots \textcolor{#ef4343}{9}`, w(1, 'last')]]} />
        <EqSplit x={1020} y={372} parts={[[W('the remainder for', 48), w(1, 'remainder')], [W('10', 52, RED), w(1, 'ten')]]} />
      </Win>
      {/* C: 89 (9^99 does end in 89: only the wrong base is struck) */}
      <Win from={w(2, 'choice')} dim={vo(2)}>
        <Card x={60} y={485} w={760} h={335} start={w(2, 'choice')} />
        {head(100, 507, 'C ', '89', w(2, 'eighty-nine'))}
        <EqSplit x={340} y={518} parts={[[<Struck key="s" at={w(3, 'different')}><span style={{ fontSize: 50, fontWeight: 900 }}>base 9</span></Struck>, w(2, 'nine')]]} />
        <EqSplit x={100} y={612} size={POW} parts={[[T`9^{99}`, w(2, 'nine', 1)], [W('ends in 89', 50), w(2, 'ends')]]} />
        <EqSplit x={100} y={722} parts={[[W('our base is 99', 50, OK), w(3, 'ninety-nine')]]} />
      </Win>
      {/* D: 91 */}
      <Win from={w(4, 'choice')}>
        <Card x={840} y={485} w={1020} h={335} start={w(4, 'choice')} />
        {head(880, 507, 'D ', '91', w(4, 'ninety-one'))}
        <EqSplit x={880} y={622} parts={[[<Struck key="s" at={w(5, "can't")}><span style={{ fontSize: 50, fontWeight: 900 }}>our number ends in 1</span></Struck>, w(4, 'ends')]]} />
        <EqSplit x={880} y={716} parts={[[W('odd copies leave 99 → last digit', 48, OK), w(5, 'odd')], [W('9', 54, OK), w(5, 'nine')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VEXPR = T`29^{50}`;
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const f = useCurrentFrame();
  const seg = (s: number, children: React.ReactNode, key: string) => (
    <span key={key} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, whiteSpace: 'nowrap', marginRight: 20 }}>{children}</span>
  );
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 110, top: 280, width: 1700, whiteSpace: 'nowrap', boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 50px', fontSize: 64, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, w(1, 'what'), 8) }}>
        {seg(w(1, 'what'), 'What is the remainder when', 'a')}
        {seg(w(1, 'what'), <Tex tex={VEXPR} size={72} />, 'b')}
        {seg(w(1, 'is', 1), 'is', 'd0')}
        {seg(w(1, 'divided'), 'divided by', 'd')}
        {seg(w(1, 'thirty'), <><Tex tex="30" size={72} />?</>, 'e')}
      </div>
      <Eq x={780} y={520} center start={w(0, 'twenty-nine')} tex={VEXPR} size={124} />
      <DivPill x={990} y={546} start={w(1, 'thirty')} n={30} />
      <Label x={960} y={700} center start={w(1, 'remainder')} size={60} color={VIO} weight={900}>remainder = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 300, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 56, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      What is the remainder when <span style={{ whiteSpace: 'nowrap' }}><Tex tex={VEXPR} size={POW} /></span> is <span style={{ whiteSpace: 'nowrap' }}>divided by <Tex tex="30" size={POW} />?</span>
    </div>
    <Eq x={690} y={620} center start={0} tex={T`29^{50} \div 30`} size={96} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const end = lineEnd(scene, 4);
  const one = w(4, 'one');
  return (
    <>
      <EqSplit x={200} y={190} parts={[[T`29 \times 29 =`, w(0, 'twenty-nine')], [T`841`, w(0, 'forty-one')]]} />
      <EqSplit x={200} y={280} parts={[[T`28 \times 30 =`, w(1, 'twenty-eight')], [T`840`, w(1, 'forty')]]} />
      <EqSplit x={200} y={370} parts={[[T`841 = 840`, w(1, 'so')], [T`{}+ 1`, w(1, 'one')]]} lastColor={AMB} />
      <EqSplit x={200} y={470} parts={[[T`50 \text{ copies}`, w(2, 'fifty')], [T`{}= 25 \text{ pairs}`, w(2, 'twenty-five')]]} />
      <PairRow x={200} y={570} pairs={4} start={w(2, 'make')} slideAt={-100} chipAt={w(2, 'partner', 0, -10)} n={29} />
      <Label x={1400} y={560} start={w(2, 'make')} size={64} weight={900} color={C.muted}>⋯</Label>
      <EqSplit x={200} y={755} parts={[[T`\text{remainder} =`, w(3, 'remainder')], [<QSwap key="q" at={one} v="1" />, w(3, 'remainder')]]} />
      <Eq x={1150} y={190} start={0} tex={T`29^{50} \div 30`} size={96} />
      <Chip x={1150} y={360} start={one} color={OK} size={64}>remainder 1</Chip>
      <Confetti x={1820} y={640} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const rows: TR[] = [
    { n: '1', v: '99', ns: -100, vs: -100, col: GRN, colAt: -100 },
    { n: '2', v: '1', ns: -100, vs: -100, col: VIO, colAt: -100 },
    { n: '3', v: '99', ns: -100, vs: -100, col: GRN, colAt: -100 },
    { n: '4', v: '1', ns: -100, vs: -100, col: VIO, colAt: -100 },
  ];
  return (
    <>
      <Eq x={960} y={180} center start={0} end={w(0, 'not')} tex={QEXPR} size={124} />
      <Win from={w(0, 'remainders')}>
        <Table x={560} y={300} start={w(0, 'remainders')} rows={rows} />
      </Win>
      <Chip x={1260} y={430} start={w(1, 'odd')} color={GRN} soft size={52}>odd copies → 99</Chip>
      <Chip x={1260} y={550} start={w(1, 'even')} color={VIO} soft size={52}>even copies → 1</Chip>
      <Label x={960} y={190} center start={w(0, 'not')} size={60} weight={900} color={GRN}>Follow the remainders</Label>
      <SignOff start={w(2, 'see', 0, -6)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': SolStart,
  'sol1-pattern': Pattern,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the giant power over "÷ 100". No answer, no pairs.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can You', <span key="u" style={{ color: RED }}>Tame It?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={QEXPR} size={190} />
      <div style={{ marginTop: 30, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>÷ 100</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
