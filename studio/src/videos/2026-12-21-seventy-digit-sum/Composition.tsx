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

export const SLUG = '2026-12-21-seventy-digit-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // threes (and twos) strip
const VIO = C.violet; // fives strip
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const GOLD = '#f5b400';
const MET = '#8d9ab3';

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

// ---------- the remainder strip ----------
const PITCH = 134;
type StripProps = {
  x: number; y: number; base: string; color: string; vals: number[]; fills: number[];
  build?: number; ring?: number; hot?: [number, number][]; ret?: number; ghost?: [string, number]; hop?: number[];
  d?: number; pitch?: number; fs?: number; labels?: boolean; end?: number;
};
const Strip: React.FC<StripProps> = ({ x, y, base, color, vals, fills, build = -100, ring = INF, hot = [], ret = INF, ghost, hop = [], d = 110, pitch = PITCH, fs = 64, labels = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const bx = (i: number) => x + i * pitch;
  const idxHop = hop.filter((h) => f >= h).length - 1;
  const p = ease(f, ret, 26);
  const x6 = bx(5) + d / 2;
  const x1 = bx(0) + d / 2;
  const yb = y + d;
  const path = `M ${x6} ${yb} C ${x6} ${yb + 75}, ${x1} ${yb + 75}, ${x1} ${yb + 6}`;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: 6 }, (_, i) => {
        const bs = build + i * 3;
        const filled = f >= fills[i];
        const hotAt = hot.find(([k]) => k === i);
        const pul = hotAt && f >= hotAt[1] ? Math.sin(Math.PI * Math.min(1, (f - hotAt[1]) / 26)) : 0;
        const glow = hotAt && f >= hotAt[1];
        if (f < bs) return null;
        const sc = Math.min(1.1, pop(f, bs)) * (filled ? Math.min(1.12, pop(f, fills[i])) : 1) * (1 + 0.16 * pul);
        return (
          <div key={i}>
            {labels && f >= fills[i] && (
              <div style={{ position: 'absolute', left: bx(i) - 10, width: d + 20, textAlign: 'center', top: y - 80, opacity: ease(f, fills[i], 8) }}>
                <Tex tex={`${base}^{${i + 1}}`} size={56} color={color} />
              </div>
            )}
            <div style={{ position: 'absolute', left: bx(i), top: y, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${sc})`,
              background: filled ? color : '#fff', border: filled ? `${glow ? 8 : 0}px solid ${glow ? AMB : color}` : `5px dashed #cfd4e2`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
              boxShadow: filled ? '0 4px 14px rgba(30,40,80,0.18)' : 'none' }}>
              {filled ? vals[i] : ''}
            </div>
            {i === 5 && f >= ring && (
              <div style={{ position: 'absolute', left: bx(5) - 12, top: y - 12, width: d + 24, height: d + 24, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${GOLD}`, transform: `scale(${Math.min(1.1, pop(f, ring))})` }} />
            )}
          </div>
        );
      })}
      {idxHop >= 0 && (
        <div style={{ position: 'absolute', left: bx(idxHop) - 12, top: y - 12, width: d + 24, height: d + 24, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${AMB}`, boxShadow: '0 0 18px rgba(245,159,10,0.6)' }} />
      )}
      {f >= ret && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={path} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - p)} />
          <polygon points={`${x1},${yb + 2} ${x1 - 14},${yb + 28} ${x1 + 14},${yb + 28}`} fill={color} opacity={p > 0.95 ? 1 : 0} />
        </svg>
      )}
      {ghost && f >= ghost[1] && (() => {
        const slide = ease(f, ghost[1] + 14, 22);
        const gx = bx(6) + (bx(0) - bx(6)) * slide;
        return (
          <div style={{ position: 'absolute', left: gx, top: y, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', border: `6px dashed ${color}`, background: 'rgba(255,255,255,0.9)', color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, opacity: ease(f, ghost[1], 8) * (1 - ease(f, ghost[1] + 34, 10) * 0.9), transform: `scale(${pop(f, ghost[1])})` }}>
            {ghost[0]}
          </div>
        );
      })()}
    </div>
  );
};

const T3 = [3, 2, 6, 4, 5, 1];
const F5 = [5, 4, 6, 2, 3, 1];
const SX = 200; // strip left x
const Y3 = 300; // threes bead top in the strip scenes (labels sit above)
const Y5 = 650;

const CH = [1, 2, 4, 5, 6];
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

const QEXPR = T`3^{100} + 5^{100}`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; v?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 10);
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      What is the remainder when {mk(m1, <Tex tex={QEXPR} size={sz} />)} is {mk(m2, <>divided by <Tex tex="7" size={sz} /></>)}?
    </div>
  );
};

// ---------- intro ----------
const DIG = '7888609052210118054117801030348594308063100812219995668975491414162626';
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const num = wf(scene, 0, 'number');
  const dig = wf(scene, 0, 'seventy');
  const rem = wf(scene, 0, 'remainder');
  const note = wf(scene, 0, 'on');
  const reveal = ease(f, dig, 40);
  const mono: React.CSSProperties = { fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: 46, letterSpacing: 3, color: '#9aa3b8', whiteSpace: 'nowrap' };
  return (
    <>
      <Eq x={820} y={170} center start={num} tex={QEXPR} size={124} />
      <Chip x={1330} y={196} start={rem} color={VIO} soft size={84}>÷ 7</Chip>
      {f >= dig && (
        <div style={{ position: 'absolute', left: 820 - 540, top: 410, width: 1080, clipPath: `inset(0 ${100 - reveal * 100}% 0 0)` }}>
          <div style={mono}>{DIG.slice(0, 35)}</div>
          <div style={{ ...mono, marginTop: 14 }}>{DIG.slice(35)}</div>
        </div>
      )}
      <Chip x={820} y={560} center start={dig} color={GRN} size={64}>70 digits</Chip>
      <Sticky x={1380} y={510} start={note} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 3, 'one'), wf(scene, 3, 'two'), wf(scene, 3, 'four'), wf(scene, 3, 'five'), wf(scene, 3, 'six')];
  const m1 = wf(scene, 1, 'three');
  const m2 = wf(scene, 2, 'divided');
  const bar = ease(f, m1, 14);
  return (
    <>
      <QCard w={1800} sz={52} y={150} m1={m1} m2={m2} />
      <ChoiceRow x={140} y={320} size={56} start={8} />
      <Eq x={800} y={540} center start={0} tex={QEXPR} size={124} />
      <div style={{ position: 'absolute', left: 800 - 440, top: 700, width: 880 * bar, height: 10, borderRadius: 5, background: VIO, opacity: f >= at(scene, 2) ? 0 : 1 }} />
      <div style={{ position: 'absolute', left: 1330, top: 566, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${f >= m2 ? VIO : C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 7</div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hundred = wf(scene, 0, 'hundred');
  const stamp = wf(scene, 0, 'nobody');
  const dv = wf(scene, 1, 'dividing');
  const zero = wf(scene, 1, 'zero');
  const six = wf(scene, 1, 'six');
  const bx = (v: number) => 340 + v * 150;
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={140} y={290} size={48} start={0} />
      <Eq x={100} y={440} start={wf(scene, 0, 'three')} tex={T`3^{100} = 3 \times 3 \times 3 \times \cdots \times 3`} size={64} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, hundred, 10) }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 320 540 Q 320 560 340 560 L 620 560 Q 640 560 640 580 Q 640 560 660 560 L 940 560 Q 960 560 960 540" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
        </svg>
      </div>
      <Label x={640} y={585} center start={hundred} size={50} color={GRN} weight={900}>100 threes</Label>
      {f >= stamp && (
        <div style={{ position: 'absolute', left: 1230, top: 448, whiteSpace: 'nowrap', border: `8px solid ${RED}`, color: RED, borderRadius: 18, padding: '4px 26px', fontSize: 54, fontWeight: 900, transform: `rotate(-6deg) scale(${Math.min(1.15, pop(f, stamp))})`, opacity: ease(f, stamp, 6) }}>
          Too big to write!
        </div>
      )}
      <Label x={bx(3)} y={662} center start={dv} size={50} color={C.ink} weight={900}>remainder after ÷ 7</Label>
      {Array.from({ length: 7 }, (_, v) => {
        const s = v === 0 ? zero : v === 6 ? six : zero + 2 + (v - 1) * 3;
        return (
          <div key={v} style={{ position: 'absolute', left: bx(v) - 55, top: 735, width: 110, height: 100, boxSizing: 'border-box', borderRadius: 18, background: v === 0 || v === 6 ? '#fff' : '#fff', border: `5px solid ${v === 0 || v === 6 ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, s, 6), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{v}</div>
        );
      })}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1560} sz={48} y={150} />
    <ChoiceRow x={80} y={420} size={48} start={0} gap={14} />
    <Eq x={640} y={620} center start={0} tex={QEXPR} size={96} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the threes strip ----------
const RX = 1200;
const mul = (a: number, b: number, y: number, s1: number, s2: number, leave?: [number, number], col = GRN, prod?: number): React.ReactNode => (
  <EqSplit key={`${a}${b}${y}`} x={RX} y={y} size={60}
    parts={[[`${a} \\times ${b} =`, s1], [`${prod ?? a * b}`, s2], ...(leave ? ([[W(`leaves ${leave[0]}`, 52, col), leave[1]]] as Part[]) : [])]} />
);

const Three: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const fills = [w(1, 'three', 1), w(2, 'two'), w(2, 'six'), w(3, 'four'), w(3, 'five'), w(4, 'one')];
  return (
    <>
      <Chip x={SX} y={125} start={w(0, 'three')} color={GRN} soft size={50}>powers of 3</Chip>
      <Chip x={SX + 400} y={125} start={w(0, 'seven')} color={VIO} soft size={50}>÷ 7</Chip>
      <Strip x={SX} y={Y3} base="3" color={GRN} vals={T3} fills={fills} build={w(0, 'strip')} ring={fills[5] + 8} />
      <Chip x={SX} y={455} start={w(1, 'three', 2)} color={AMB} soft size={50}>next = last × 3</Chip>
      {mul(3, 3, 200, w(2, 'three'), w(2, 'nine'), [2, fills[1]])}
      {mul(2, 3, 290, w(2, 'two', 1), w(2, 'six', 0, 0), undefined)}
      {mul(6, 3, 380, w(3, 'six'), w(3, 'eighteen'), [4, fills[3]])}
      {mul(4, 3, 470, w(3, 'four', 1), w(3, 'twelve'), [5, fills[4]])}
      {mul(5, 3, 560, w(4, 'five'), w(4, 'fifteen'), [1, fills[5]])}
      <Chip x={SX + 760} y={455} center start={w(4, 'three', 1)} color={GOLD} soft size={50}>
        <Tex tex={T`3^{6}`} size={56} color={GOLD} /> leaves 1
      </Chip>
    </>
  );
};

// ---------- solution 1: the fives strip ----------
const Five: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const fills = [w(0, 'five'), w(0, 'four'), w(1, 'six'), w(1, 'two'), w(2, 'three'), w(2, 'one')];
  const rep = w(3, 'repeats');
  const base = w(3, 'base');
  return (
    <>
      <Strip x={SX} y={Y3} base="3" color={GRN} vals={T3} fills={[-100, -100, -100, -100, -100, -100]} ring={-100} ret={rep} ghost={['3', base]} />
      <Strip x={SX} y={Y5} base="5" color={VIO} vals={F5} fills={fills} build={w(0, 'strip')} ring={fills[5] + 8} ret={rep} ghost={['5', base]} />
      {mul(5, 5, 190, w(0, 'five', 1), w(0, 'twenty-five'), [4, fills[1]], VIO)}
      {mul(4, 5, 270, w(1, 'four'), w(1, 'twenty'), [6, fills[2]], VIO)}
      {mul(6, 5, 350, w(1, 'six', 1), w(1, 'thirty'), [2, fills[3]], VIO)}
      {mul(2, 5, 430, w(2, 'two'), w(2, 'ten'), [3, fills[4]], VIO)}
      {mul(3, 5, 510, w(2, 'three', 1), w(2, 'fifteen'), [1, fills[5]], VIO)}
      <EqSplit x={RX} y={620} size={60} parts={[[T`1 \times 3 =`, w(3, 'one')], [T`3`, base]]} />
      <EqSplit x={RX} y={705} size={60} parts={[[T`1 \times 5 =`, w(3, 'one')], [T`5`, base]]} />
      <EqSplit x={SX} y={474} size={56} parts={[[W('repeats', 50, AMB), rep], [W('every', 50, AMB), w(3, 'every')], [W('6', 54, AMB), w(3, 'six')], [W('steps', 50, AMB), w(3, 'steps')]]} />
    </>
  );
};

// ---------- solution 1: laps ----------
const Laps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const L3 = at(scene, 2);
  const six = w(6, 'six');
  const end6 = lineEnd(scene, 6);
  const sx = 240;
  const tok = w(0, 'sixteen');
  const Y3b = 290;
  const Y5b = 560;
  const o = w(1, 'only');
  const hop = [o - 8, o + 1, o + 10, o + 19];
  return (
    <>
      <Strip x={SX} y={Y3b} base="3" color={GRN} vals={T3} fills={Array(6).fill(-100)} ring={-100} ret={-100} hop={hop} hot={[[3, w(2, 'four', 1)]]} />
      <Strip x={SX} y={Y5b} base="5" color={VIO} vals={F5} fills={Array(6).fill(-100)} ring={-100} ret={-100} hop={hop} hot={[[3, w(4, 'leaves')]]} />
      {/* L1: lap tokens and the split */}
      {Array.from({ length: 16 }, (_, i) => {
        const s = tok + i * 3;
        if (f < s) return null;
        const p = ease(f, s, 10);
        return <div key={i} style={{ position: 'absolute', left: sx + i * 54, top: 118 + (1 - p) * -50, width: 44, height: 44, borderRadius: '50%', boxSizing: 'border-box', border: `7px solid ${AMB}`, opacity: p }} />;
      })}
      <Chip x={1150} y={104} start={w(0, 'six')} color={AMB} soft size={50}>laps of 6</Chip>
      <Chip x={1500} y={104} start={w(1, 'one')} color={GRN} soft size={50}>each lap × 1</Chip>
      <EqSplit x={RX} y={285} end={L3} parts={[[T`100`, w(0, 'hundred')], [T`= 96`, w(0, 'ninety-six')], [T`{}+ 4`, w(0, 'four')], [W('steps left', 50, AMB), w(0, 'steps')]]} />
      <EqSplit x={RX} y={200} end={L3} parts={[[T`16 \times 6 =`, tok], [T`96`, w(0, 'ninety-six')]]} />
      {/* L3: threes */}
      <EqSplit x={RX} y={200} parts={[[T`3^{4} =`, w(2, 'fourth')], [T`81`, w(2, 'eighty-one')]]} />
      <EqSplit x={RX} y={285} parts={[[T`81 = 77`, w(2, 'seventy-seven')], [T`{}+ 4`, w(2, 'four')]]} lastColor={GRN} />
      {/* L4-L5: fives */}
      <EqSplit x={RX} y={440} parts={[[T`5^{4} =`, w(3, 'fourth')], [T`625`, w(3, 'six')]]} />
      <EqSplit x={RX} y={525} parts={[[T`625 = 623`, w(4, 'six')], [T`{}+ 2`, w(4, 'two')]]} lastColor={VIO} />
      {/* L6-L8 */}
      <EqSplit x={RX} y={620} parts={[[T`4`, w(5, 'four')], [T`{}+ 2`, w(5, 'two', 1)], [T`=`, w(5, 'is')], [<QSwap key="q" at={six} v="6" />, w(5, 'is')]]} />
      <ChoiceRow x={110} y={750} size={48} start={L3} greenAt={six} gap={14} />
      <Confetti x={1800} y={420} start={end6} seed={7} />
      <EqSplit x={1150} y={715} size={56} parts={[[T`6 < 7`, w(7, 'smaller')], [W('✓ already a remainder', 48, OK), w(7, 'already')]]} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2: one short of seven ----------
const Seg: React.FC<{ y: number; lo: number; hi: number; dot: number; start: number; dotAt: number; label: Part[]; color: string }> = ({ y, lo, hi, dot, start, dotAt, label, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x0 = 880;
  const u = 120;
  const px = (v: number) => x0 + (v - lo) * u;
  const p = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (hi - lo) * u * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => {
        const tall = k === 0 || k === hi - lo;
        return <div key={k} style={{ position: 'absolute', left: px(lo + k) - 3, top: y - (tall ? 28 : 14), width: 6, height: tall ? 56 : 28, borderRadius: 3, background: tall ? C.ink : MET, opacity: k * u <= (hi - lo) * u * p ? 1 : 0 }} />;
      })}
      {f >= dotAt && <div style={{ position: 'absolute', left: px(dot) - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: color, transform: `scale(${pop(f, dotAt)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />}
      <EqSplit x={(px(dot) + px(dot === hi - 1 ? hi : lo)) / 2} y={y - 100} center size={56} parts={label} color={color} />
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const L5 = at(scene, 4);
  const L7a = at(scene, 6);
  const L8 = at(scene, 8);
  const blocks = (
    <>
      <EqSplit x={100} y={190} parts={[[T`3^{3} =`, w(0, 'three')], [T`27`, w(0, 'twenty-seven')]]} />
      <Seg y={235} lo={21} hi={28} dot={27} start={w(0, 'twenty-seven')} dotAt={w(0, 'twenty-seven')} color={GRN} label={[[T`28`, w(0, 'twenty-eight')], [T`{}- 1`, w(0, 'minus')]]} />
      <EqSplit x={100} y={350} parts={[[T`5^{3} =`, w(1, 'five')], [T`125`, w(1, 'one')]]} />
      <Seg y={395} lo={119} hi={126} dot={125} start={w(1, 'one')} dotAt={w(1, 'one')} color={VIO} label={[[T`126`, w(1, 'one', 1)], [T`{}- 1`, w(1, 'one', 2)]]} />
      <EqSplit x={100} y={510} parts={[[T`6 \times 6 =`, w(2, 'six', 1)], [T`36`, w(2, 'thirty-six')]]} />
      <EqSplit x={520} y={512} size={52} color={AMB} parts={[[T`6 = 7 - 1`, w(2, 'six')]]} />
      <Seg y={555} lo={35} hi={42} dot={36} start={w(2, 'thirty-six')} dotAt={w(2, 'thirty-six')} color={AMB} label={[[T`35`, w(2, 'thirty-six', 0, 4)], [T`{}+ 1`, w(2, 'thirty-six', 0, 14)]]} />
      <EqSplit x={100} y={650} size={56} parts={[[W('one short of a multiple of', 50, VIO), w(1, 'one', 3)], [W('7', 54, VIO), w(1, 'seven')]]} />
      <EqSplit x={100} y={735} size={56} parts={[[W('pairs → leave', 50, AMB), w(3, 'pairs')], [W('1', 54, AMB), w(3, 'one')], [W('·', 50, AMB), w(3, 'odd')], [W('odd count → one short', 50, AMB), w(3, 'odd')]]} />
    </>
  );
  const ND = 56;
  return (
    <>
      <Win from={0} to={L5}>{blocks}</Win>
      <Win from={L5}>
        <EqSplit x={100} y={190} parts={[[T`3^{99} =`, w(4, 'three')], [T`27 \times 27 \times \cdots \times 27`, w(4, 'thirty-three')]]} />
        <Label x={565} y={322} center start={w(4, 'thirty-three')} size={50} color={GRN} weight={900}>33 of them</Label>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(4, 'thirty-three'), 10) }}>
          <path d="M 270 275 Q 270 295 290 295 L 545 295 Q 565 295 565 310 Q 565 295 585 295 L 840 295 Q 860 295 860 275" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Chip x={940} y={196} start={w(4, 'odd')} end={L7a} color={AMB} soft size={50}>33 is odd</Chip>
        <EqSplit x={1280} y={350} size={56} end={L7a} parts={[[T`99 = 3 \times 33`, w(4, 'thirty-three')]]} />
        <Chip x={100} y={395} start={w(4, 'six')} color={GRN} size={ND}>leaves 6</Chip>
        <EqSplit x={420} y={395} parts={[[T`6 \times 3 =`, w(5, 'six')], [T`18`, w(5, 'eighteen')]]} />
        <Chip x={800} y={395} start={w(5, 'four')} color={GRN} soft size={ND}>leaves 4</Chip>
        <EqSplit x={1000} y={120} size={56} parts={[[T`5^{99} =`, w(6, 'five')], [T`125 \times 125 \times \cdots \times 125`, w(6, 'thirty-three')]]} />
        <Label x={1485} y={248} center start={w(6, 'thirty-three')} size={50} color={VIO} weight={900}>33 of them</Label>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(6, 'thirty-three'), 10) }}>
          <path d="M 1170 205 Q 1170 225 1190 225 L 1465 225 Q 1485 225 1485 240 Q 1485 225 1505 225 L 1780 225 Q 1800 225 1800 205" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Chip x={1250} y={322} start={w(6, 'six')} color={VIO} size={ND}>leaves 6</Chip>
        <EqSplit x={420} y={490} parts={[[T`6 \times 5 =`, w(7, 'six')], [T`30`, w(7, 'thirty')]]} />
        <Chip x={800} y={490} start={w(7, 'two')} color={VIO} soft size={ND}>leaves 2</Chip>
        <EqSplit x={420} y={585} parts={[[T`4 + 2 =`, w(7, 'four')], [T`6`, w(7, 'six', 1)]]} lastColor={OK} />
      </Win>
      <Win from={L8}>
        <Card x={110} y={690} w={1700} h={150} start={L8} color={VIO} />
        <Label x={160} y={702} start={w(8, 'pick')} size={50} color={VIO} weight={900}>When to use it</Label>
        <EqSplit x={160} y={765} size={50} parts={[[W('a small power lands right next to a multiple of', 48, C.ink), w(8, 'a', 1)], [W('7', 52, VIO), w(8, 'seven')]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const L = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3)];
  // opacity of card k: full while voiced, dimmed afterwards
  const f = useCurrentFrame();
  const vo = (k: number) => {
    const next = k === 0 ? L[1] : k === 1 ? L[2] : k === 2 ? L[3] : INF;
    return 1 - 0.55 * ease(f, next - 4, 12);
  };
  const head = (x: number, y: number, v: string, val: string, s: number) => (
    <Chip x={x} y={y} start={s} color={RED} size={52}>{v}<span style={{ opacity: 0.85 }}>{val}</span></Chip>
  );
  const grey = '#b5bac7';
  return (
    <>
      {/* C: 4 */}
      <Win from={w(0, 'choice')} dim={vo(0)}>
        <Card x={60} y={150} w={900} h={290} start={w(0, 'choice')} />
        {head(100, 170, 'C ', '4', w(0, 'four'))}
        <EqSplit x={100} y={265} parts={[[T`3^{100}`, w(0, 'one')], [T`{}+ 5^{100}`, w(0, 'five'), grey]]} />
        <Chip x={100} y={355} start={w(0, 'part')} color={RED} soft size={48}>left out!</Chip>
        <EqSplit x={440} y={360} size={56} parts={[[T`3^{100} \to \text{leaves } 4`, w(0, 'one')]]} />
      </Win>
      {/* B: 2 */}
      <Win from={w(1, 'choice')} dim={vo(1)}>
        <Card x={980} y={150} w={880} h={290} start={w(1, 'choice')} />
        {head(1020, 170, 'B ', '2', w(1, 'two'))}
        <EqSplit x={1020} y={265} parts={[[T`5^{100}`, w(1, 'only')], [T`{}+ 3^{100}`, w(1, 'only'), grey]]} />
        <EqSplit x={1020} y={360} size={56} parts={[[T`5^{100} \to \text{leaves } 2`, w(1, 'only')]]} />
      </Win>
      {/* A: 1 */}
      <Win from={w(2, 'choice')} dim={vo(2)}>
        <Card x={60} y={460} w={760} h={380} start={w(2, 'choice')} />
        {head(100, 476, 'A ', '1', w(2, 'one'))}
        <Label x={100} y={554} start={w(2, 'added')} size={48} color={VIO} weight={900}>add the bases first</Label>
        <EqSplit x={100} y={604} size={52} parts={[[T`3^{100} + 5^{100}`, w(2, 'added')]]} />
        <Label x={560} y={600} start={w(2, 'eight')} size={64} color={RED} weight={900}>≠</Label>
        <EqSplit x={100} y={688} size={52} parts={[[T`8 \to`, w(2, 'leaves')], [W('leaves 1', 48, RED), w(2, 'leaves')]]} />
        <EqSplit x={100} y={760} size={52} parts={[[T`8^{100}`, w(2, 'every')], [W('leaves 1', 48, RED), w(2, 'every')]]} />
      </Win>
      {/* D: 5 */}
      <Win from={w(3, 'choice')}>
        <Card x={840} y={460} w={1020} h={380} start={w(3, 'choice')} />
        {head(880, 476, 'D ', '5', w(3, 'five'))}
        <Strip x={880} y={580} base="3" color={GRN} vals={T3} fills={Array(6).fill(w(3, 'third'))} build={w(3, 'third')} ring={INF} d={80} pitch={96} fs={52} labels={false} />
        <Strip x={880} y={700} base="5" color={VIO} vals={F5} fills={Array(6).fill(w(3, 'third'))} build={w(3, 'third')} ring={INF} d={80} pitch={96} fs={52} labels={false} />
        {[580, 700].map((yy) => (
          <div key={yy}>
            <Circ x={880 + 2 * 96} y={yy} d={80} color={RED} start={w(3, 'third')} />
            <Circ x={880 + 3 * 96} y={yy} d={80} color={OK} start={w(3, 'fourth')} />
          </div>
        ))}
        <EqSplit x={1470} y={540} size={56} parts={[[T`6`, w(4, 'six')], [T`{}+ 6`, w(4, 'six', 1)], [T`= 12`, w(4, 'twelve')]]} />
        <EqSplit x={1470} y={620} size={56} parts={[[W('12 leaves', 50, RED), w(4, 'leaves')], [W('5', 54, RED), w(4, 'five')]]} />
        <EqSplit x={1470} y={700} size={50} parts={[[W('4 steps left', 48, OK), w(4, 'four')]]} />
        <EqSplit x={1470} y={770} size={50} parts={[[W('→ spot 4', 48, OK), w(4, 'spot')]]} />
      </Win>
    </>
  );
};
const Circ: React.FC<{ x: number; y: number; d: number; color: string; start: number }> = ({ x, y, d, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 9, top: y - 9, width: d + 18, height: d + 18, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${color}`, transform: `scale(${Math.min(1.1, pop(f, start))})` }} />;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const f = useCurrentFrame();
  const seg = (s: number, children: React.ReactNode, key: string) => (
    <span key={key} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, whiteSpace: 'nowrap', marginRight: 20 }}>{children}</span>
  );
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 210, top: 330, width: 1500, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 50px', fontSize: 64, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, w(1, 'what\'s'), 8) }}>
        {seg(w(1, "what's"), 'What is the remainder when', 'a')}
        {seg(w(1, 'two'), <Tex tex={T`2^{100} + 5^{100}`} size={72} />, 'b')}
        {seg(w(1, 'is'), 'is', 'd0')}
        {seg(w(1, 'divided'), 'divided by', 'd')}
        {seg(w(1, 'nine'), <><Tex tex="9" size={72} />?</>, 'e')}
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 300, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 56, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      What is the remainder when <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`2^{100} + 5^{100}`} size={64} /></span> is divided by <Tex tex="9" size={64} />?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const T2 = [2, 4, 8, 7, 5, 1];
const F5b = [5, 7, 8, 4, 2, 1];
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const end = lineEnd(scene, 4);
  const two = w(4, 'two');
  const f2 = [w(0, 'two'), w(0, 'four'), w(0, 'eight'), w(0, 'seven'), w(0, 'five'), w(0, 'one')];
  const f5 = [w(1, 'five'), w(1, 'seven'), w(1, 'eight'), w(1, 'four'), w(1, 'two'), w(1, 'one')];
  const ret = w(1, 'again');
  return (
    <>
      <Chip x={SX} y={125} start={w(0, 'twos')} color={GRN} soft size={50}>powers of 2</Chip>
      <Chip x={SX + 400} y={125} start={w(0, 'nine')} color={AMB} soft size={50}>÷ 9</Chip>
      <Strip x={SX} y={Y3} base="2" color={GRN} vals={T2} fills={f2} build={w(0, 'strips')} ring={f2[5] + 8} ret={ret} hot={[[3, w(2, 'seven')]]} />
      <Strip x={SX} y={Y5} base="5" color={VIO} vals={F5b} fills={f5} build={w(0, 'strips')} ring={f5[5] + 8} ret={ret} hot={[[3, w(2, 'four', 2)]]} />
      <Chip x={SX + 640} y={480} center start={w(1, 'six')} color={AMB} soft size={50}>6 steps</Chip>
      <EqSplit x={1160} y={190} size={56} parts={[[T`100`, w(2, 'hundred')], [T`= 16`, w(2, 'sixteen')], [W('laps', 48), w(2, 'laps')], [T`{}+ 4`, w(2, 'four')], [W('steps', 48), w(2, 'steps')]]} />
      <EqSplit x={1160} y={310} parts={[[T`7`, w(3, 'seven')], [T`{}+ 4`, w(3, 'four')], [T`= 11`, w(3, 'eleven')]]} />
      <EqSplit x={1160} y={400} parts={[[T`11 >`, w(3, 'more')], [T`9`, w(3, 'nine')]]} />
      <EqSplit x={1160} y={490} parts={[[T`11 -{}`, w(3, 'take')], [T`9`, w(3, 'nine', 1)], [T`=`, w(3, 'and')], [<QSwap key="q" at={two} v="2" />, w(3, 'and')]]} />
      <Chip x={1160} y={620} start={two} color={OK} size={64}>remainder 2</Chip>
      <Confetti x={1820} y={640} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const one = w(1, 'one');
  const all = Array(6).fill(-100);
  return (
    <>
      <Label x={960} y={200} center start={w(0, 'remainders')} end={L3} size={64} weight={900}>Remainders of powers go in laps</Label>
      <Strip x={140} y={420} base="3" color={GRN} vals={T3} fills={all} ring={-100} ret={-100} d={84} pitch={104} fs={52} labels={false} end={L3} hot={[[5, one]]} />
      <Strip x={1060} y={420} base="5" color={VIO} vals={F5} fills={all} ring={-100} ret={-100} d={84} pitch={104} fs={52} labels={false} end={L3} hot={[[5, one]]} />
      <Label x={960} y={640} center start={w(1, 'look')} end={L3} size={56} weight={900} color={GOLD}>Look for the power that leaves 1</Label>
      <Label x={960} y={730} center start={w(1, 'strip', 0)} end={L3} size={52} weight={800} color={C.muted}>the strip restarts there</Label>
      <Label x={960} y={220} center start={L3} end={L4} size={64} weight={900} color={GRN}>Skip the full laps</Label>
      <Label x={960} y={340} center start={w(2, 'use')} end={L4} size={64} weight={900} color={VIO}>use the steps left over</Label>
      <Label x={960} y={460} center start={w(2, 'add')} end={L4} size={64} weight={900} color={C.ink}>add the small remainders</Label>
      <Label x={960} y={330} center start={w(3, 'build')} end={w(3, 'catch')} size={64} weight={900} color={GRN}>Giant power? Build its strip.</Label>
      <SignOff start={w(3, 'catch', 0, -6)} text="Catch you on the next lap!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-three': Three,
  'sol1-five': Five,
  'sol1-laps': Laps,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the big expression, a "÷ 7" badge, the 70-digit number as a faint ribbon, a sticky note "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['70 Digits', <span key="u" style={{ color: RED }}>Long!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: '"Courier New", monospace', fontWeight: 900, fontSize: 52, lineHeight: 1.35, letterSpacing: 4, color: 'rgba(123, 97, 255, 0.16)' }}>
        {[0, 1, 2, 3, 4].map((r) => <div key={r}>{DIG.slice(r * 14, r * 14 + 14)}</div>)}
      </div>
      <div style={{ position: 'relative' }}>
        <Tex tex={QEXPR} size={96} />
      </div>
      <div style={{ position: 'relative', marginTop: 26, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>÷ 7</div>
      <div style={{ position: 'absolute', right: -10, bottom: -10, width: 190, height: 168, background: '#ffe66d', transform: 'rotate(6deg)', boxShadow: '0 10px 22px rgba(30,40,80,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: '#5b4a00' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void sceneEnd;
