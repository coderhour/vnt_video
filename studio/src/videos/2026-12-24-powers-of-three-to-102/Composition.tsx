import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-powers-of-three-to-102';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const NEU = '#e8eaf1';
const CYC = [GRN, VIO, AMB, BLU]; // the ones-digit cycle: first, second, third, fourth power of a group of four

// ---------- word timing (words.json: frame of each spoken word, relative to its line); a missing word throws ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!ws) throw new Error(`no words for line ${i} of ${s.id}`);
  return ws;
};
/** Scene-relative frame of the nth occurrence of spoken word `w` in line i (+off). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${w}" (#${nth}) not found in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  const l = s.lines[i];
  return Math.min(l.from + l.frames - 4, l.from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type RP = { t: React.ReactNode; s: number; c?: string };
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, elements are text. */
const Row: React.FC<{ x: number; y: number; parts: RP[]; size?: number; center?: boolean; end?: number; color?: string }> = ({
  x, y, parts, size = 64, center = false, end = INF, color = C.ink,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: p.c ?? color }}>
          {typeof p.t === 'string' ? <Tex tex={p.t} size={size} color={p.c ?? color} /> : p.t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {strike !== undefined && f >= strike && (
        <div style={{ position: 'absolute', left: -8, top: '50%', width: `calc(${ease(f, strike, 10) * 100}% + 16px)`, height: 9, borderRadius: 5, background: soft ? RED : '#fff', border: soft ? 'none' : `2px solid ${RED}`, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />
      )}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

const Frame: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; end?: number }> = ({ x, y, w, h, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** The empty remainder box; it fills with `v` at frame `fill`. */
const AnsBox: React.FC<{ fill: number; v: string }> = ({ fill, v }) => {
  const f = useCurrentFrame();
  const on = f >= fill;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 110, height: 100, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${on ? OK : VIO}`, background: on ? OK : 'transparent', color: '#fff', fontSize: 86, fontWeight: 900, transform: `scale(${on ? Math.min(1.1, pop(f, fill)) : 1})` }}>{on ? v : ''}</span>
  );
};

// ---------- power tiles ----------
const TW = 200, TH = 120, DW = 100, PG = 70;
type TileSt = { border?: string; bg?: string; opacity?: number; strike?: number };
const Tile: React.FC<{ x: number; y: number; base?: number; k?: number | string; txt?: string | ((f: number) => string); start: number; st?: TileSt; w?: number }> = ({ x, y, base = 3, k, txt, start, st = {}, w = TW }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  const text = typeof txt === 'function' ? txt(f) : txt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: TH, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', background: st.bg ?? NEU, border: `6px solid ${st.border ?? '#cfd4e2'}`, opacity: p * (st.opacity ?? 1), transform: `translateY(${(1 - p) * 14}px)`, fontWeight: 900, color: C.ink, fontSize: 80, whiteSpace: 'nowrap' }}>
      {text !== undefined ? <span>{text}</span> : <span>{base}<span style={{ fontSize: 52, verticalAlign: 'super', marginLeft: 2 }}>{k}</span></span>}
      {st.strike !== undefined && f >= st.strike && <div style={{ position: 'absolute', left: -6, right: -6, top: '48%', height: 9, borderRadius: 5, background: RED, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; d: number | string; c: string; start: number; op?: number; size?: number }> = ({ x, y, d, c, start, op = 1, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: '50%', background: c, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, transform: `scale(${pop(f, start)})` }}>{d}</div>
  );
};

type SI = { k?: number | string; dots?: boolean; start: number; val?: [string, number]; badge?: [number | string, number, number]; st?: TileSt | ((f: number) => TileSt | undefined) };
/** A row of power tiles joined by +, each with an optional value under it and a ones-digit badge (digit, start frame, cycle position). */
const Strip: React.FC<{ items: SI[]; cx: number; y: number; base?: number; plus?: boolean }> = ({ items, cx, y, base = 3, plus = true }) => {
  const f = useCurrentFrame();
  const widths = items.map((it) => (it.dots ? DW : TW));
  const total = widths.reduce((a, b) => a + b, 0) + (items.length - 1) * PG;
  let x = cx - total / 2;
  return (
    <>
      {items.map((it, i) => {
        const x0 = x;
        x += widths[i] + PG;
        const st = typeof it.st === 'function' ? it.st(f) : it.st;
        const mid = x0 + widths[i] / 2;
        return (
          <div key={i}>
            {plus && i > 0 && f >= it.start && <div style={{ position: 'absolute', left: x0 - PG / 2, top: y + TH / 2 - 44, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, it.start, 8) }}>+</div>}
            {it.dots ? (
              f >= it.start && <div style={{ position: 'absolute', left: x0, top: y + 6, width: DW, textAlign: 'center', fontSize: 90, fontWeight: 900, color: C.muted, opacity: ease(f, it.start, 8) }}>⋯</div>
            ) : (
              <Tile x={x0} y={y} base={base} k={it.k} start={it.start} st={st} />
            )}
            {it.val && f >= it.val[1] && <Label x={mid} y={y + TH + 10} start={it.val[1]} center size={60} color={C.ink}>{it.val[0]}</Label>}
            {it.badge && <Badge x={mid} y={y + TH + (it.val ? 84 : 14)} d={it.badge[0]} c={CYC[it.badge[2]]} start={it.badge[1]} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- the 102 little bars (one per power) ----------
const BP = 17, BW = 13, BH = 70;
const BARG = '#c3c9d8'; // a bar not grouped yet: darker than NEU, or it vanishes on the light background
const Bars: React.FC<{ n: number; x0: number; y: number; start: number; color: (i: number, f: number) => string; dy?: (i: number, f: number) => number; ring?: (i: number, f: number) => boolean }> = ({ n, x0, y, start, color, dy, ring }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + i * BP, top: y + (dy ? dy(i, f) : 0), width: BW, height: BH, boxSizing: 'border-box', borderRadius: 4, background: color(i, f), border: ring && ring(i, f) ? `4px solid ${AMB}` : 'none', opacity: ease(f, start + i * 0.25, 6) }} />
      ))}
    </>
  );
};
const Brackets: React.FC<{ x0: number; y: number; groups: { i0: number; start: number; color?: string }[]; fade?: number }> = ({ x0, y, groups, fade = INF }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - 0.75 * ease(f, fade, 10) }} width={1920} height={1080}>
      {groups.map((g, k) => {
        if (f < g.start) return null;
        const xa = x0 + g.i0 * BP, xb = x0 + (g.i0 + 3) * BP + BW;
        return <path key={k} d={`M ${xa} ${y} v 14 H ${xb} v -14`} fill="none" stroke={g.color ?? GRN} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, g.start, 10)} />;
      })}
    </svg>
  );
};

// ---------- dots (remainder pictures) ----------
const Dots: React.FC<{ x: number; y: number; rows: number[]; colors: string[]; start: number; dot?: number; gap?: number; litRow?: [number, number] }> = ({ x, y, rows, colors, start, dot = 24, gap = 8, litRow }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pitch = dot + gap;
  let idx = 0;
  return (
    <>
      {rows.map((cnt, r) =>
        Array.from({ length: cnt }, (_, c) => {
          const s = start + idx++ * 0.6;
          const lit = litRow && r === litRow[0] && f >= litRow[1];
          return <div key={`${r}-${c}`} style={{ position: 'absolute', left: x + c * pitch, top: y + r * pitch, width: dot, height: dot, borderRadius: '50%', background: lit ? VIO : colors[r], opacity: ease(f, s, 6), transform: `scale(${0.6 + 0.4 * ease(f, s, 8)})` }} />;
        })
      )}
    </>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ base: number; last: number; m1?: number; m2?: number; m3?: number }> = ({ base, last, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1800, height: 205, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, ...fadeUp(f, 0, 8) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
        <span>What is the remainder when</span>
        {mk(m1, <Tex tex={T`${base}^1 + ${base}^2 + ${base}^3`} size={72} />)}
        {mk(m2, <Tex tex={T`+ \cdots + ${base}^{${last}}`} size={72} />)}
      </div>
      <div style={{ marginTop: 4, whiteSpace: 'nowrap' }}>is {mk(m3, 'divided by 10')}?</div>
    </div>
  );
};
const CH = ['0', '2', '3', '9', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.9, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (t: string, n = 0, o = 0) => wd(scene, 0, t, n, o);
  const items: SI[] = [
    { k: 1, start: w('add') },
    { k: 2, start: w('powers') },
    { k: 3, start: w('powers', 0, 9) },
    { k: 4, start: w('powers', 0, 18) },
    { dots: true, start: w('three') },
    { k: 102, start: w('three', 0, 10) },
  ];
  const slip = w('start');
  return (
    <>
      <Strip items={items} cx={960} y={380} />
      {f >= slip && <div style={{ position: 'absolute', left: 960, top: 560, transform: `translateX(-50%) rotate(${Math.sin((f - slip) / 3.2) * 10}deg)`, fontSize: 150, fontWeight: 900, color: RED, opacity: ease(f, slip, 8) }}>?</div>}
    </>
  );
};

// ---------- question ----------
const SUM = (last: number, s: number[]): SI[] => [{ k: 1, start: s[0] }, { k: 2, start: s[1] }, { k: 3, start: s[2] }, { dots: true, start: s[3] }, { k: last, start: s[4] }];
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['zero', 'two', 'three', 'nine', 'twelve'].map((x) => wd(scene, 4, x));
  return (
    <>
      <QCard base={3} last={102} m1={wd(scene, 1, 'take')} m2={wd(scene, 2, 'keep')} m3={wd(scene, 3, 'divided')} />
      <ChoiceRow x={60} y={385} size={72} pulses={pulses} />
      <Strip items={SUM(102, [wd(scene, 1, 'first'), wd(scene, 1, 'squared'), wd(scene, 1, 'cubed'), wd(scene, 2, 'adding'), wd(scene, 2, 'hundred')])} cx={960} y={620} />
    </>
  );
};

// ---------- asked ----------
const BIG: (s: number) => SI[] = (s) => [
  { k: 1, start: s }, { k: 2, start: s }, { k: 3, start: s }, { k: 4, start: s }, { dots: true, start: s }, { k: 102, start: s },
];
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L1 = at(scene, 1);
  const fs = w(0, 'forty-seven');
  return (
    <>
      <QCard base={3} last={102} />
      <ChoiceRow x={60} y={385} size={64} />
      <Win from={0} to={L1}>
        <Row x={1060} y={375} size={56} parts={[{ t: W("remainder = what's left"), s: w(0, 'remainder') }]} />
        <Row x={1060} y={435} size={56} parts={[{ t: W('after taking out all the 10s'), s: w(0, 'tens') }]} />
        <Dots x={345} y={518} rows={[10, 10, 10, 10, 7]} colors={[GRN, GRN, GRN, GRN, VIO]} start={fs} dot={22} gap={7} litRow={[4, w(0, 'seven')]} />
        <Row x={780} y={550} size={80} parts={[{ t: '47', s: fs }, { t: W('leaves'), s: fs + 6 }, { t: '7', s: w(0, 'seven'), c: VIO }]} />
      </Win>
      <Label x={1060} y={400} start={w(1, 'huge')} size={60} color={C.muted}>so many powers to add!</Label>
      <Chip x={960} y={530} center start={w(1, 'shortcut')} color={AMB} size={80}>shortcut?</Chip>
      <Strip items={BIG(0)} cx={960} y={700} />
    </>
  );
};

/** The countdown, scaled to fit between the question card (y 355) and a two-line caption (y 848). */
const Ring: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1600px 600px' }}>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </div>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard base={3} last={102} />
    <ChoiceRow x={60} y={385} size={64} />
    <Strip items={[{ k: 1, start: 0 }, { k: 2, start: 0 }, { dots: true, start: 0 }, { k: 102, start: 0 }]} cx={515} y={600} />
    <Ring scene={scene} />
  </>
);

// ---------- sol1 ----------
const Boxes: React.FC<{ n: number; lit: number }> = ({ n, lit }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ width: 62, height: 84, borderRadius: 14, background: i === n - 1 && f >= lit ? VIO : '#d9dde8' }} />
      ))}
    </div>
  );
};
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const ones = w(0, 'ones');
  const sum = w(1, 'sum');
  const lit = w(1, 'ones');
  const arrow = (i: number, start: number) => {
    const xa = 460 + i * 320 + 62, xb = 460 + (i + 1) * 320 - 62;
    return (
      <g key={i} opacity={ease(f, start, 8)}>
        <path d={`M ${xa} 540 H ${xb}`} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
        <path d={`M ${xb - 20} 520 L ${xb} 540 L ${xb - 20} 560`} fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  const dg: [number, number][] = [[3, w(4, 'three')], [9, w(4, 'nine')], [7, w(4, 'seven')], [1, w(4, 'one', 1)]];
  const rep = w(4, 'repeating');
  return (
    <>
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 330, top: 200, display: 'flex', alignItems: 'center', gap: 60, whiteSpace: 'nowrap', fontWeight: 900, color: C.ink }}>
          <span style={{ fontSize: 140, opacity: ease(f, w(0, 'divide'), 8) }}>
            4
            <span style={{ position: 'relative', display: 'inline-block' }}>
              7
              <svg style={{ position: 'absolute', left: -18, top: -2 }} width={130} height={190} viewBox="0 0 130 190">
                <ellipse cx={65} cy={96} rx={50} ry={76} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, ones, 16)} transform="rotate(-6 65 96)" />
              </svg>
            </span>
          </span>
          <span style={{ fontSize: 100, opacity: ease(f, w(0, 'ten'), 8) }}>÷ 10</span>
          <span style={{ fontSize: 100, opacity: ease(f, w(0, 'remainder'), 8) }}>leaves <span style={{ color: VIO }}>7</span></span>
        </div>
        <Chip x={960} y={470} center start={w(0, 'digit')} color={GRN} soft size={64}>remainder = ones digit</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: ease(f, sum, 10) }}>
          <Boxes n={4} lit={lit} />
          <span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>+</span>
          <Boxes n={2} lit={lit} />
          <span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>+</span>
          <Boxes n={3} lit={lit} />
          <span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>+ ⋯</span>
        </div>
        <Label x={960} y={440} center start={w(1, 'only')} size={60} color={VIO}>only the ones place counts</Label>
      </Win>
      <Win from={L2}>
        <Strip cx={960} y={170} items={[
          { k: 1, start: L2, val: ['3', w(2, 'three')], badge: [3, w(2, 'three', 1), 0] },
          { k: 2, start: L2, val: ['9', w(2, 'nine')], badge: [9, w(2, 'nine', 1), 1] },
          { k: 3, start: L2, val: ['27', w(2, 'twenty-seven')], badge: [7, w(2, 'seven'), 2] },
          { k: 4, start: L2, val: ['81', w(2, 'eighty-one')], badge: [1, w(2, 'one'), 3] },
          { k: 5, start: w(3, 'next'), val: ['243', w(3, 'forty-three')], badge: [3, w(3, 'three', 1), 0] },
        ]} />
      </Win>
      <Win from={L3} to={L4}>
        <Row x={960} y={490} center size={72} parts={[{ t: '81', s: w(3, 'eighty-one') }, { t: T`\,\times\,3`, s: w(3, 'times') }, { t: '= 243', s: w(3, 'forty-three') }]} />
      </Win>
      <Win from={L4}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1, 2].map((i) => arrow(i, dg[i + 1][1] - 4))}
          <g opacity={ease(f, rep, 10)}>
            <path d="M 1420 598 V 636 Q 1420 672 1384 672 H 496 Q 460 672 460 636 V 608" fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
            <path d="M 440 630 L 460 602 L 484 626" fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
        {dg.map(([d, s], i) => <Badge key={i} x={460 + i * 320} y={492} d={d} c={CYC[i]} start={s} size={96} />)}
        {[0, 1, 2].map((i) => <Label key={i} x={460 + i * 320 + 160} y={470} center start={dg[i + 1][1] - 4} size={50} color={C.muted}>× 3</Label>)}
        <Label x={940} y={596} center start={rep} size={50} color={C.muted}>× 3</Label>
      </Win>
      <Row x={400} y={708} size={72} parts={[{ t: '3 + 9 + 7 + 1', s: w(5, 'three') }, { t: '= 20', s: w(5, 'twenty') }]} end={INF} />
      <Chip x={1140} y={704} start={w(5, 'nothing')} color={OK} soft size={56}>this cycle leaves 0</Chip>
    </>
  );
};

// ---------- sol1-answer ----------
const BX0 = 93;
const SolAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const g0 = w(0, 'four');
  const gs = (g: number) => (g === 0 ? g0 : w(1, 'twenty-five') + g * 2);
  const two = w(1, 'two');
  const end = lineEnd(scene, 4);
  const lastTwo = (i: number) => i >= 100;
  return (
    <>
      <Bars n={102} x0={BX0} y={200} start={w(0, 'hundred')}
        color={(i, f) => (i < 100 && f >= gs(Math.floor(i / 4)) ? CYC[i % 4] : BARG)}
        ring={(i, f) => lastTwo(i) && f >= two} />
      <Brackets x0={BX0} y={282} groups={Array.from({ length: 25 }, (_, g) => ({ i0: 4 * g, start: gs(g) }))} fade={w(2, 'last')} />
      <Label x={BX0 + 31} y={305} center start={g0} end={L1} size={56}>4</Label>
      <Win from={0} to={L1}>
        <Row x={100} y={400} size={72} parts={[{ t: '102', s: w(0, 'hundred') }, { t: W('powers'), s: w(0, 'hundred') }]} />
        <Row x={100} y={500} size={72} parts={[{ t: '4', s: g0 }, { t: W('in each cycle'), s: g0 }]} />
      </Win>
      <Win from={L1} to={L2}>
        <Row x={100} y={380} size={72} parts={[{ t: '25', s: w(1, 'twenty-five') }, { t: T`\times\,4`, s: w(1, 'twenty-five', 0, 10) }, { t: '= 100', s: w(1, 'hundred') }]} />
        <Row x={100} y={480} size={72} parts={[{ t: '2', s: two, c: AMB }, { t: W('powers left over'), s: two }]} />
      </Win>
      <Win from={L2}>
        <Chip x={100} y={380} start={w(2, 'nothing')} color={OK} soft size={56}>25 full cycles leave 0</Chip>
        <Tile x={100} y={500} k={101} start={w(2, 'last')} st={{ border: AMB }} />
        <Tile x={340} y={500} k={102} start={w(2, 'last', 0, 8)} st={{ border: AMB }} />
        <Badge x={200} y={635} d={3} c={CYC[0]} start={w(2, 'three')} />
        <Badge x={440} y={635} d={9} c={CYC[1]} start={w(2, 'nine')} />
      </Win>
      <Row x={680} y={510} size={72} parts={[{ t: '3', s: w(3, 'three') }, { t: T`+\,9`, s: w(3, 'nine') }, { t: '= 12', s: w(3, 'twelve') }]} />
      <Row x={680} y={620} size={72} parts={[{ t: T`12 - 10 =`, s: w(3, 'ten') }, { t: <AnsBox fill={w(4, 'two')} v="2" />, s: w(3, 'remainder') }]} />
      <ChoiceRow x={100} y={740} size={56} start={w(4, "it's")} greenAt={w(4, 'b')} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4), L6 = at(scene, 6);
  const own = w(5, 'but'); // holds the first group's 40P for 2.8 s before the three cards
  const aside = w(0, 'aside');
  const t25 = w(1, 'twenty-five');
  const gs = (g: number) => t25 + g * 2;
  const g0 = w(2, 'first') ;
  const GX = (i: number) => 410 + i * 300;
  const pv = [w(3, 'p', 1), w(3, 'p', 2), w(3, 'p', 3), w(3, 'p', 4)];
  const gtxt = (i: number) => (fr: number) => (fr >= pv[i] ? ['P', '3P', '9P', '27P'][i] : ['27', '81', '243', '729'][i]);
  const gval = [w(2, 'twenty-seven'), w(2, 'eighty-one'), w(2, 'forty-three'), w(2, 'twenty-nine')];
  const cardX = [60, 680, 1300];
  const cardC = [VIO, AMB, BLU];
  const forty = w(5, 'forty');
  return (
    <>
      <Bars n={102} x0={BX0} y={290} start={0}
        color={(i, fr) => (i === 0 ? (fr >= w(0, 'three') ? CYC[0] : BARG) : i === 1 ? (fr >= w(0, 'nine') ? CYC[1] : BARG) : fr >= gs(Math.floor((i - 2) / 4)) ? CYC[i % 4] : BARG)}
        dy={(i, fr) => (i < 2 ? -50 * ease(fr, aside, 10) : 0)} />
      <Row x={BX0} y={160} size={56} parts={[{ t: '3', s: w(0, 'three'), c: CYC[0] }, { t: '9', s: w(0, 'nine'), c: CYC[1] }]} />
      <Brackets x0={BX0} y={372} groups={Array.from({ length: 25 }, (_, g) => ({ i0: 2 + 4 * g, start: gs(g), color: g === 0 && f >= g0 ? AMB : GRN }))} />
      <Win from={L1} to={L2}>
        <Row x={100} y={430} size={72} parts={[{ t: '100', s: w(1, 'hundred') }, { t: W('powers left'), s: w(1, 'hundred') }]} />
        <Row x={100} y={530} size={72} parts={[{ t: '25', s: t25 }, { t: W('groups of 4'), s: t25 }]} />
      </Win>
      <Win from={L2} to={own}>
        {[0, 1, 2, 3].map((i) => <Tile key={i} x={GX(i)} y={420} txt={gtxt(i)} start={gval[i]} st={i === 0 ? { border: AMB } : undefined} />)}
        {[0, 1, 2].map((i) => <Label key={i} x={GX(i) + 250} y={442} center start={w(3, 'times') + i * 6} size={50} color={C.muted}>× 3</Label>)}
        <Chip x={GX(0) + 100} y={555} center start={w(3, 'p', 0)} end={L4} color={VIO} size={56}>P = the first one</Chip>
      </Win>
      <Win from={L4} to={own}>
        <Row x={410} y={580} size={72} parts={[{ t: '1', s: w(4, 'one') }, { t: T`+\,3`, s: w(4, 'three') }, { t: T`+\,9`, s: w(4, 'nine') }, { t: T`+\,27`, s: w(4, 'twenty-seven') }, { t: '= 40', s: w(4, 'forty') }]} />
        <Row x={410} y={690} size={64} parts={[{ t: W('the group adds up to'), s: w(4, 'group') }, { t: '40P', s: w(4, 'forty', 1), c: VIO }]} />
      </Win>
      <Win from={own} to={L6}>
        {cardX.map((x, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: 470, width: 560, height: 140, boxSizing: 'border-box', background: '#fff', border: `5px solid ${cardC[i]}`, borderRadius: 26, opacity: ease(f, own + i * 6, 8) }} />
            <Row x={x + 280} y={500} center size={56} parts={[{ t: T`40\textcolor{${cardC[i]}}{P}`, s: forty }, { t: T`= 10 \times 4\textcolor{${cardC[i]}}{P}`, s: w(5, 'ten') }]} />
          </div>
        ))}
        <Chip x={620} y={680} center start={w(5, 'multiple')} color={VIO} soft size={60}>a multiple of 10</Chip>
        <Chip x={1300} y={680} center start={w(5, 'nothing')} color={OK} size={60}>nothing left</Chip>
      </Win>
      <Win from={L6} to={w(7, 'forty')}>
        <Row x={100} y={470} size={72} parts={[{ t: '3', s: w(6, 'three') }, { t: T`+\,9`, s: w(6, 'nine') }, { t: '= 12', s: w(6, 'twelve') }]} />
        <Row x={100} y={580} size={72} parts={[{ t: '12', s: w(6, 'twelve') }, { t: W('leaves'), s: w(6, 'leaves') }, { t: '2', s: w(6, 'two'), c: OK }]} />
        <Chip x={1000} y={580} start={w(6, 'same')} color={VIO} size={60}>Same answer!</Chip>
      </Win>
      <Win from={w(7, 'forty')}>
        <Chip x={960} y={540} center start={w(7, 'forty')} color={AMB} size={76}>divide by 40? group!</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  // each panel hands over when the next trap's number is spoken, so the card is never empty
  const c = w(1, 'three'), d = w(2, 'nine'), e = w(3, 'twelve');
  const strips: [string, number, number][] = [
    ['A  0', w(0, 'zero'), w(0, 'powers')],
    ['C  3', w(1, 'three'), w(1, 'both')],
    ['D  9', w(2, 'nine'), w(2, 'all')],
    ['E  12', w(3, 'twelve'), w(3, 'out')],
  ];
  return (
    <>
      {strips.map(([t, s, st], i) => (
        <Chip key={t} x={100 + i * 260} y={150} start={s} color={RED} size={52} strike={st}>{t}</Chip>
      ))}
      <div style={{ position: 'absolute', left: 60, top: 262, width: 1800, height: 538, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Win from={0} to={c}>
        <Bars n={102} x0={BX0} y={300} start={0} color={(i) => (i < 100 ? CYC[i % 4] : BARG)} ring={(i) => i >= 100} />
        <Brackets x0={BX0} y={382} groups={Array.from({ length: 25 }, (_, g) => ({ i0: 4 * g, start: 0 }))} />
        <Row x={100} y={435} size={72} parts={[{ t: '25', s: w(0, 'cycles') }, { t: W('cycles leave'), s: w(0, 'cycles') }, { t: '0', s: w(0, 'cycles') }]} />
        <Tile x={100} y={590} k={101} start={0} st={{ border: AMB, strike: w(0, 'dropped') }} />
        <Tile x={340} y={590} k={102} start={0} st={{ border: AMB, strike: w(0, 'dropped', 0, 6) }} />
        <Label x={620} y={612} start={w(0, 'dropped')} size={64} color={RED} weight={900}>left out!</Label>
      </Win>
      <Win from={c} to={d}>
        <Tile x={280} y={400} k={101} start={c} />
        <Badge x={380} y={535} d={3} c={CYC[0]} start={c} />
        <Tile x={520} y={400} k={102} start={c} />
        <Badge x={620} y={535} d={9} c={CYC[1]} start={w(1, 'leftover')} op={f >= w(1, 'need') ? 1 : 0.3} />
        <Label x={860} y={425} start={w(1, 'only')} size={64} color={RED}>only one of the two</Label>
        <Frame x={256} y={378} w={488} h={264} start={w(1, 'need')} color={OK} />
        <Label x={860} y={540} start={w(1, 'need')} size={64} color={OK}>need both</Label>
      </Win>
      <Win from={d} to={e}>
        <Strip items={[1, 2, 0, 102].map((k): SI => (k === 0 ? { dots: true, start: d } : { k, start: d, st: (fr) => (k === 102 ? { border: RED } : fr < w(2, 'all') ? { opacity: 0.35 } : undefined) }))} cx={960} y={340} />
        <Badge x={1315} y={475} d={9} c={CYC[1]} start={d} />
        <Label x={960} y={630} center start={w(2, 'alone')} size={64} color={RED}>the last power alone</Label>
      </Win>
      <Win from={e}>
        <Row x={300} y={310} size={72} parts={[{ t: '3 + 9 = 12', s: e }]} />
        <Dots x={300} y={460} rows={[10]} colors={[VIO]} start={e} dot={34} gap={10} />
        <Dots x={780} y={460} rows={[2]} colors={[GRN]} start={e + 6} dot={34} gap={10} />
        <Frame x={284} y={444} w={466} h={66} start={w(3, 'ten')} color={VIO} />
        <Label x={960} y={443} start={w(3, 'ten')} size={56} color={VIO}>a ten still inside</Label>
        <Chip x={960} y={630} center start={w(3, 'remainder')} color={VIO} soft size={60}>a remainder is less than 10</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const s = [w(0, 'first'), w(0, 'squared'), w(0, 'cubed'), w(1, 'adding'), w(1, 'seventy-five')];
  return (
    <>
      <QCard base={2} last={75} m1={w(0, 'take')} m2={w(1, 'keep')} m3={w(2, 'divided')} />
      <Strip base={2} items={SUM(75, s)} cx={960} y={440} />
      <Chip x={960} y={630} center start={w(2, 'divided')} color={AMB} size={96}>÷ 10</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard base={2} last={75} />
    <Strip base={2} items={[{ k: 1, start: 0 }, { k: 2, start: 0 }, { dots: true, start: 0 }, { k: 75, start: 0 }]} cx={515} y={450} />
    <Chip x={60} y={630} start={0} color={AMB} size={96}>÷ 10</Chip>
    <Ring scene={scene} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const vx0 = 323;
  const eighteen = w(2, 'eighteen');
  const gs = (g: number) => eighteen + g * 2;
  const end = lineEnd(scene, 4);
  const three = w(2, 'three');
  return (
    <>
      <Win from={0} to={L2}>
        <Strip base={2} cx={960} y={170} items={[
          { k: 1, start: w(0, 'two'), val: ['2', w(0, 'two')], badge: [2, w(0, 'two', 1), 0] },
          { k: 2, start: w(0, 'four'), val: ['4', w(0, 'four')], badge: [4, w(0, 'four', 1), 1] },
          { k: 3, start: w(0, 'eight'), val: ['8', w(0, 'eight')], badge: [8, w(0, 'eight', 1), 2] },
          { k: 4, start: w(0, 'sixteen'), val: ['16', w(0, 'sixteen')], badge: [6, w(0, 'six'), 3] },
          { k: 5, start: w(0, 'thirty-two'), val: ['32', w(0, 'thirty-two')], badge: [2, w(0, 'six', 0, 14), 0] },
        ]} />
        <Row x={960} y={550} center size={72} parts={[{ t: '2 + 4 + 8 + 6', s: w(1, 'one') }, { t: '= 20', s: w(1, 'twenty') }]} />
        <Chip x={960} y={680} center start={w(1, 'nothing')} color={OK} soft size={56}>this cycle leaves 0</Chip>
      </Win>
      <Win from={L2}>
        <Bars n={75} x0={vx0} y={200} start={L2}
          color={(i, f) => (i < 72 && f >= gs(Math.floor(i / 4)) ? CYC[i % 4] : BARG)}
          ring={(i, f) => i >= 72 && f >= three} />
        <Brackets x0={vx0} y={282} groups={Array.from({ length: 18 }, (_, g) => ({ i0: 4 * g, start: gs(g) }))} />
        <Row x={100} y={318} size={72} parts={[{ t: '18', s: eighteen }, { t: T`\times\,4`, s: w(2, 'use') }, { t: '= 72', s: w(2, 'seventy-two') }]} />
        <Row x={1000} y={318} size={72} parts={[{ t: '3', s: three, c: AMB }, { t: W('left over'), s: three }]} />
        <Tile base={2} x={560} y={425} k={73} start={three} st={{ border: AMB }} />
        <Tile base={2} x={810} y={425} k={74} start={three} st={{ border: AMB }} />
        <Tile base={2} x={1060} y={425} k={75} start={three} st={{ border: AMB }} />
        <Badge x={660} y={557} d={2} c={CYC[0]} start={w(2, 'two')} />
        <Badge x={910} y={557} d={4} c={CYC[1]} start={w(2, 'four')} />
        <Badge x={1160} y={557} d={8} c={CYC[2]} start={w(2, 'eight')} />
      </Win>
      <Row x={280} y={690} size={72} parts={[{ t: '2 + 4 + 8', s: w(3, 'those') }, { t: '= 14', s: w(3, 'fourteen') }]} />
      <Row x={1000} y={690} size={72} parts={[{ t: T`14 - 10 =`, s: w(3, 'ten') }, { t: <AnsBox fill={w(4, 'four')} v="4" />, s: w(3, 'remainder') }]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  return (
    <>
      <Label x={100} y={190} start={w(0, 'find')} size={52} color={C.muted}>1</Label>
      <Chip x={180} y={175} start={w(0, 'find')} color={GRN} size={58}>find the cycle</Chip>
      {[3, 9, 7, 1].map((d, i) => <Badge key={i} x={780 + i * 110} y={170} d={d} c={CYC[i]} start={w(0, 'cycle') + i * 4} size={90} />)}
      <Label x={100} y={340} start={w(0, 'add')} size={52} color={C.muted}>2</Label>
      <Chip x={180} y={325} start={w(0, 'add')} color={VIO} size={58}>add it up once</Chip>
      <Label x={100} y={490} start={w(0, 'nothing')} size={52} color={C.muted}>3</Label>
      <Chip x={180} y={475} start={w(0, 'nothing')} color={OK} soft size={58}>a full cycle leaves 0</Chip>
      <Chip x={180} y={620} start={w(0, 'leftovers')} color={AMB} size={58}>only the leftovers matter</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Keep hunting for patterns, and I'll see you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the power tiles in a column, "÷ 10". No ones digits, no choices, no answer.
export const Thumb: React.FC = () => {
  const tile = (k: string) => (
    <div key={k} style={{ width: 340, height: 118, boxSizing: 'border-box', borderRadius: 24, border: '6px solid #cfd4e2', background: NEU, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900 }}>
      <span>3<span style={{ fontSize: 52, verticalAlign: 'super' }}>{k}</span></span>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['102', 'Powers', <span key="u" style={{ color: AMB }}>÷ 10</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        {tile('1')}
        {tile('2')}
        {tile('3')}
        <div style={{ fontSize: 90, fontWeight: 900, color: C.muted, lineHeight: 0.8, height: 70 }}>⋮</div>
        {tile('102')}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
