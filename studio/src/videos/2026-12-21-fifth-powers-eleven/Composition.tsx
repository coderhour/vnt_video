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

export const SLUG = '2026-12-21-fifth-powers-eleven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const TINT = ['#0cc281', '#7b61ff', '#2fa89e', '#a08bff', '#5fd6a6', '#4f7fe0'];
const BDX5 = [-200, 340, 100, 160, -55];
const BDX6 = [-240, 240, -160, 160, -140, 0];

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []) as [string, number][];
/** Scene-relative frame of the nth occurrence of spoken word `w` in line i (+off). Falls back to the line start. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  return (s.lines[i]?.from ?? 0) + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  const l = s.lines[i];
  return Math.min(l.from + l.frames - 4, l.from + (ws.length ? ws[ws.length - 1][1] : l.frames) + 14);
};

const W = (t: string, color?: string) => <span style={color ? { color } : undefined}>{t}</span>;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type RP = { t: React.ReactNode | ((f: number) => string); s: number; c?: string };
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, elements are text. */
const Row: React.FC<{ x: number; y: number; parts: RP[]; size?: number; center?: boolean; end?: number; strike?: number; color?: string }> = ({
  x, y, parts, size = 56, center = false, end = INF, strike, color = C.ink,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const tex = typeof p.t === 'function' ? p.t(f) : p.t;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: p.c ?? color }}>
            {typeof tex === 'string' ? <Tex tex={tex} size={size} color={p.c ?? color} /> : tex}
          </span>
        );
      })}
      {strike !== undefined && f >= strike && (
        <div style={{ position: 'absolute', left: -6, top: '52%', width: `${ease(f, strike, 12) * 100}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-1.5deg)', transformOrigin: '0 50%' }} />
      )}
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Frame: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; end?: number; fill?: string }> = ({ x, y, w, h, start, color, end = INF, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, background: fill, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the partner tiles + arcs ----------
type TileSt = { border?: string; bg?: string; opacity?: number; strike?: boolean };
type ArcSpec = {
  a: number; b: number; h: number; start: number; color: string; dur?: number;
  bubble?: { text: string; start: number; dx: number };
  glow?: [number, number]; pulse?: number; recolor?: [number, string]; tag?: { text: string; start: number; dx?: number };
};
const TileRow: React.FC<{
  n?: number; exp?: number; cx?: number; y: number; scale?: number; tw?: number; th?: number; gap?: number; fs?: number;
  start?: number; end?: number; appear?: (i: number) => number; arcs?: ArcSpec[]; tile?: (i: number, f: number) => TileSt | undefined;
}> = ({ n = 10, exp = 5, cx = 960, y, scale = 1, tw = 128, th = 110, gap = 14, fs = 72, start = 0, end = INF, appear, arcs = [], tile }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pitch = (tw + gap) * scale;
  const total = n * pitch - gap * scale;
  const left0 = cx - total / 2;
  const xc = (i: number) => left0 + i * pitch + (tw * scale) / 2;
  const yb = y - 4;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const st = tile?.(i, f) ?? {};
        const ap = appear ? appear(i) : start;
        if (f < ap) return null;
        const p = ease(f, ap, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: left0 + i * pitch, top: y, width: tw * scale, height: th * scale, boxSizing: 'border-box', borderRadius: 20 * scale, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: st.bg ?? NEU, border: `${Math.max(4, 6 * scale)}px solid ${st.border ?? '#cfd4e2'}`, opacity: p * (st.opacity ?? 1), transform: `translateY(${(1 - p) * 14}px)`, fontWeight: 900, color: C.ink, fontSize: fs * scale, whiteSpace: 'nowrap' }}>
            <span>{i + 1}<span style={{ fontSize: fs * scale * 0.58, verticalAlign: 'super', marginLeft: 2 }}>{exp}</span></span>
            {st.strike && <div style={{ position: 'absolute', left: -6, right: -6, top: '48%', height: 9, borderRadius: 5, background: RED, transform: 'rotate(-12deg)' }} />}
          </div>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {arcs.map((ar, k) => {
          if (f < ar.start) return null;
          const xa = xc(ar.a), xb = xc(ar.b);
          const rx = (xb - xa) / 2;
          const p = ease(f, ar.start, ar.dur ?? 22);
          const hot = ar.glow && f >= ar.glow[0] && f < ar.glow[1];
          let col = ar.recolor && f >= ar.recolor[0] ? ar.recolor[1] : ar.color;
          if (hot) col = AMB;
          const pl = ar.pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ar.pulse) / 26)));
          return (
            <path key={k} d={`M ${xa} ${yb} A ${rx} ${ar.h} 0 0 1 ${xb} ${yb}`} fill="none" stroke={col} strokeWidth={(hot ? 14 : 8) + 8 * pl} strokeLinecap="butt" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          );
        })}
      </svg>
      {arcs.map((ar, k) => {
        if (!ar.bubble && !ar.tag) return null;
        const xa = xc(ar.a), xb = xc(ar.b);
        const rx = (xb - xa) / 2;
        const tg = ar.tag && f >= ar.tag.start ? ar.tag : undefined;
        const bb = ar.bubble && f >= ar.bubble.start ? ar.bubble : undefined;
        const items: { text: string; start: number; dx: number; isTag: boolean }[] = [];
        if (bb && !(tg && tg.dx === undefined)) items.push({ ...bb, isTag: false });
        if (tg) items.push({ text: tg.text, start: tg.start, dx: tg.dx ?? (ar.bubble ? ar.bubble.dx : 0), isTag: true });
        return items.map((item, j) => {
          const by = yb - ar.h * Math.sqrt(Math.max(0, 1 - (item.dx / rx) * (item.dx / rx)));
          const bx = (xa + xb) / 2 + item.dx;
          const col = item.isTag ? OK : ar.recolor && f >= ar.recolor[0] ? ar.recolor[1] : ar.color;
          return (
            <div key={`${k}-${j}`} style={{ position: 'absolute', left: bx, top: by, transform: `translate(-50%, -50%) scale(${pop(f, item.start)})`, whiteSpace: 'nowrap', background: item.isTag ? OK : '#fff', color: item.isTag ? '#fff' : C.ink, border: `4px solid ${col}`, borderRadius: 999, padding: '0 16px', fontSize: 48, fontWeight: 900, lineHeight: 1.12, boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
              {item.text}
            </div>
          );
        });
      })}
    </div>
  );
};
const arc5 = (a: number, start: number, extra: Partial<ArcSpec> = {}): ArcSpec => ({ a, b: 9 - a, h: 62 * (5 - a), start, color: TINT[a], dur: 22, ...extra });

// ---------- question card and the five value chips ----------
const CH = ['0', '1', '5', '6', '10'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      What is the remainder when <span style={{ whiteSpace: 'nowrap' }}>{mk(m1, <Tex tex={T`1^5 + 2^5 + 3^5 + \cdots`} size={sz} />)} + {mk(m2, <Tex tex="10^5" size={sz} />)}</span> is {mk(m3, 'divided by 11')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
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

// ---------- dots (remainder pictures) ----------
const Dots: React.FC<{ x: number; y: number; rows: number[]; colors: string[]; start: number; dot?: number; gap?: number; litRow?: [number, number] }> = ({ x, y, rows, colors, start, dot = 34, gap = 10, litRow }) => {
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const circ = wd(scene, 0, 'got');
  const ten = wd(scene, 0, 'ten', 1);
  const slip = wd(scene, 0, 'right');
  const p = ease(f, circ, ten - circ + 14);
  return (
    <>
      <TileRow y={230} />
      <div style={{ position: 'absolute', left: 250, top: 470, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 11</div>
      <div style={{ position: 'absolute', left: 860, top: 440, width: 760, height: 250, boxSizing: 'border-box', borderRadius: 26, padding: '48px 52px', background: 'repeating-linear-gradient(#fffdf2 0 62px, #e6e9c8 62px 65px)', boxShadow: '0 8px 28px rgba(30,40,80,0.14)', transform: 'rotate(-1.5deg)', ...fadeUp(f, 0, 8), fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted }}>Felipe: </span>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          <span style={{ opacity: ease(f, ten - 2, 8) }}>10</span>
          <svg style={{ position: 'absolute', left: -26, top: -22 }} width={190} height={150} viewBox="0 0 190 150">
            <ellipse cx={95} cy={76} rx={84} ry={62} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform="rotate(-6 95 76)" />
          </svg>
        </span>
      </div>
      {f >= slip && (
        <div style={{ position: 'absolute', left: 1650, top: 440, fontSize: 130, fontWeight: 900, color: RED, opacity: ease(f, slip, 8), transform: `rotate(${Math.sin((f - slip) / 3.2) * 14}deg)` }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['zero', 'one', 'five', 'six', 'ten'].map((w) => wd(scene, 3, w));
  return (
    <>
      <TileRow y={250 - 100 * k} scale={1 - 0.3 * k} fs={72} />
      <QCard y={270} w={1800} sz={54} m1={wd(scene, 1, 'add')} m2={wd(scene, 2, 'ten')} m3={wd(scene, 2, 'divided')} />
      <ChoiceRow x={120} y={520} size={72} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const five = w(0, 'five');
  const twos = [0, 1, 2, 3, 4].map((k) => w(0, 'five', 0, 4 + k * 10));
  const tw = w(1, 'twenty-five');
  return (
    <>
      <Label x={1000} y={150} start={8} size={56} color={GRN} weight={900}>What we know</Label>
      <Row x={60} y={230} size={60} parts={[
        { t: T`2^5 =`, s: five },
        ...twos.map((s, k) => ({ t: k === 0 ? '2' : T`\,\times\,2`, s, c: VIO })),
      ]} />
      <Row x={60} y={340} size={60} parts={[{ t: T`2^5 =`, s: w(0, 'two') }, { t: '32', s: w(0, 'thirty-two'), c: GRN }]} />
      <Label x={1000} y={225} w={860} size={50} start={w(1, 'remainder')}>
        remainder = what’s left after taking out all the <span style={{ opacity: ease(f, w(1, 'elevens'), 8) }}>11s</span>
      </Label>
      <Dots x={1000} y={410} rows={[11, 11, 3]} colors={[GRN, GRN, VIO]} start={tw} litRow={[2, w(1, 'three')]} />
      <Frame x={994} y={404} w={11 * 44 - 10 + 12} h={34 + 12} start={tw + 8} color={GRN} />
      <Frame x={994} y={448} w={11 * 44 - 10 + 12} h={34 + 12} start={tw + 14} color={GRN} />
      <Row x={1000} y={590} size={64} parts={[{ t: T`25 \text{ leaves}`, s: tw }, { t: '3', s: w(1, 'three'), c: VIO }]} />
      <Row x={60} y={500} size={64} parts={[{ t: T`10^5 =`, s: w(2, 'ten') }, { t: '100000', s: w(2, 'thousand'), c: C.ink }]} />
      <Label x={560} y={500} start={w(2, 'slow')} size={80} color={RED} weight={900} rot={-8}>slow!</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1260} sz={54} />
    <ChoiceRow x={60} y={560} size={64} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-pairs ----------
const SolPairs: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const bub = (a: number) => ({ text: '= 11', start: w(1, 'eleven') + a * 4, dx: BDX5[a] });
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const arcs: ArcSpec[] = [
    arc5(0, w(1, 'one'), { bubble: bub(0), glow: [L2, L4 + 20], tag: { text: 'nothing left', start: w(3, 'nothing'), dx: 200 } }),
    arc5(1, w(1, 'two'), { bubble: bub(1), glow: [w(4, 'two', 0, -8), INF], tag: { text: 'nothing left', start: w(5, 'seventy-one'), dx: -200 } }),
    arc5(2, w(1, 'three'), { bubble: bub(2) }),
    arc5(3, w(1, 'eight', 0, 8), { bubble: bub(3), dur: 16 }),
    arc5(4, w(1, 'eight', 0, 20), { bubble: bub(4), dur: 16 }),
  ];
  return (
    <>
      <Chip x={60} y={125} start={w(0, 'strategy')} end={at(scene, 1)} color={GRN} soft size={52}>Strategy: pair up the terms</Chip>
      <TileRow y={480} arcs={arcs} />
      {/* pair 1 */}
      <Row x={100} y={650} end={L4 + 30} parts={[{ t: T`1^5 + 10^5 =`, s: w(2, 'one') }, { t: '100001', s: w(2, 'one', 2), c: GRN }]} />
      <Row x={100} y={730} end={L4 + 30} parts={[{ t: T`100001 =`, s: w(3, 'one', 1) }, { t: T`11\;\times`, s: w(3, 'eleven') }, { t: '9091', s: w(3, 'ninety-one'), c: GRN }]} />
      {/* pair 2 */}
      <Row x={100} y={650} parts={[{ t: T`2^5 =`, s: w(4, 'two') }, { t: '32', s: w(4, 'thirty-two'), c: GRN }]} />
      <Row x={100} y={730} parts={[{ t: T`9^5 =`, s: w(4, 'nine') }, { t: '59049', s: w(4, 'forty-nine'), c: GRN }]} />
      <Row x={980} y={650} parts={[{ t: T`32 + 59049 =`, s: w(5, 'together') }, { t: '59081', s: w(5, 'eighty-one'), c: GRN }]} />
      <Row x={980} y={730} parts={[{ t: T`59081 =`, s: w(5, "that's") }, { t: T`11\;\times`, s: w(5, 'eleven') }, { t: '5371', s: w(5, 'seventy-one'), c: GRN }]} />
    </>
  );
};

// ---------- sol1-why ----------
const SolWhy: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const small = (a: number, start: number, extra: Partial<ArcSpec> = {}): ArcSpec => ({ a, b: 9 - a, h: 10 * (5 - a), start, color: TINT[a], dur: 18, ...extra });
  const ev = w(5, 'every');
  const arcs: ArcSpec[] = [
    small(0, ev, { pulse: ev }), small(1, w(0, 'nine'), { glow: [w(0, 'nine'), INF], pulse: ev }), small(2, ev, { pulse: ev }), small(3, ev, { pulse: ev }), small(4, ev, { pulse: ev }),
  ];
  const brk = (k: number) => w(1, 'eleven') + k * 9;
  const v = (s: string) => vc(s);
  const sampA = T`${v('11')} \cdot ${v('11')} \cdot (-2) \cdot ${v('11')} \cdot ${v('11')}`;
  const sampB = T`${v('11')} \cdot (-2) \cdot (-2) \cdot ${v('11')} \cdot ${v('11')}`;
  const sampC = T`(-2) \cdot ${v('11')} \cdot ${v('11')} \cdot ${v('11')} \cdot (-2)`;
  const except = w(2, 'except');
  const cancelF = w(4, 'cancels');
  return (
    <>
      <TileRow y={170} scale={0.8} fs={72} arcs={arcs} />
      <Chip x={100} y={310} start={w(0, 'lucky')} end={L3} color={VIO} size={54}>Lucky?</Chip>
      <Row x={430} y={300} end={L3} parts={[{ t: T`9 =`, s: w(0, 'nine') }, { t: '11', s: w(0, 'eleven'), c: VIO }, { t: '-', s: w(0, 'minus') }, { t: '2', s: w(0, 'two'), c: RED }]} size={64} />
      <Row x={100} y={410} end={L3} size={60} parts={[
        { t: T`9^5 =`, s: w(1, 'nine') },
        ...[0, 1, 2, 3, 4].map((k) => ({ t: T`(${vc('11')} - 2)`, s: brk(k) })),
      ]} />
      {/* L3 of the line list: expand */}
      <Win from={L2} to={L3}>
        <Row x={100} y={500} size={56} parts={[{ t: sampA, s: w(2, 'every') }]} />
        <Row x={100} y={570} size={56} parts={[{ t: sampB, s: w(2, 'piece') }]} />
        <Row x={100} y={640} size={56} parts={[{ t: sampC, s: w(2, 'has') }]} />
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={1330} y={560} start={w(2, 'eleven')} color={VIO} soft size={50}>multiple of 11</Chip>
        <Row x={100} y={725} size={60} parts={[
          ...[0, 1, 2, 3, 4].map((k) => ({ t: T`(-2)`, s: w(2, 'minus') + 4 + k * 10, c: RED })),
        ]} />
        <Label x={980} y={740} start={except} size={50} color={RED}>one −2 from every bracket</Label>
      </Win>
      {/* L3 */}
      <Row x={100} y={310} size={60} parts={[
        { t: T`(-2)^5 =`, s: w(3, 'five') }, { t: '-', s: w(3, 'minus', 1), c: RED }, { t: '32', s: w(3, 'thirty-two'), c: RED },
      ]} />
      <Row x={100} y={430} size={60} parts={[
        { t: T`9^5 =`, s: w(3, 'nine') }, { t: T`(\text{multiple of } 11)`, s: w(3, 'multiple'), c: VIO }, { t: T`- 32`, s: w(3, 'thirty-two'), c: RED },
      ]} />
      {/* L4 */}
      <Row x={100} y={570} size={60} parts={[
        { t: T`9^5 + 2^5 =`, s: w(4, 'add') },
        { t: T`(\text{multiple of } 11)`, s: w(4, 'add', 0, 8), c: VIO },
        { t: (f) => (f >= cancelF ? T`\cancel{- 32}` : T`- 32`), s: w(4, 'add', 0, 8), c: RED },
        { t: (f) => (f >= cancelF ? T`\cancel{+ 32}` : T`+ 32`), s: w(4, 'thirty-two'), c: RED },
      ]} />
      <Row x={100} y={690} size={64} parts={[{ t: T`9^5 + 2^5 =`, s: w(4, 'multiple') }, { t: T`\text{multiple of } 11`, s: w(4, 'multiple'), c: OK }]} />
      <Chip x={1000} y={300} start={w(5, 'five')} color={GRN} soft size={52}>works because 5 is odd</Chip>
    </>
  );
};

// ---------- sol1-answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const zero = w(2, 'zero');
  const end = lineEnd(scene, 2);
  const arcs: ArcSpec[] = [0, 1, 2, 3, 4].map((a) => arc5(a, 4 + a * 8, { color: OK, dur: 18 }));
  const pz = pop(f, zero);
  return (
    <>
      <TileRow y={440} arcs={arcs} />
      <Row x={100} y={620} size={60} parts={[{ t: T`5 \text{ pairs}`, s: w(0, 'five') }, { t: T`\times`, s: w(0, 'each') }, { t: T`(\text{multiple of } 11)`, s: w(0, 'multiple'), c: VIO }]} />
      <Row x={100} y={710} size={60} parts={[{ t: T`\text{whole sum} =`, s: w(0, 'whole') }, { t: T`\text{multiple of } 11`, s: w(0, 'multiple', 1), c: VIO }]} />
      <Row x={1000} y={620} size={60} parts={[{ t: T`\text{sum}\;\div`, s: w(1, 'sum') }, { t: '11', s: w(1, 'eleven') }, { t: T`\text{leaves}`, s: w(1, 'remainder') }]} />
      <Frame x={1660} y={600} w={130} h={120} start={w(1, 'is')} color={VIO} />
      {f >= zero && (
        <div style={{ position: 'absolute', left: 1660, top: 600, width: 130, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 22, background: OK, color: '#fff', fontSize: 96, fontWeight: 900, transform: `translateY(${(1 - ease(f, zero, 10)) * -80}px) scale(${Math.min(1.1, pz)})`, opacity: ease(f, zero, 6) }}>0</div>
      )}
      <ChoiceRow x={1000} y={730} size={52} greenAt={w(2, 'choice')} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const BASEC = [1, 2, 3, 4, 5];
const REM_TOP = [1, 10, 1, 1, 1];
const REM_BOT = [10, 1, 10, 10, 10]; // 10^5, 9^5, 8^5, 7^5, 6^5
const CX = (c: number) => 90 + c * 350;
const BY = (r: number) => 200 + r * 135;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const bStart = w(0, 'keep');
  // badge start frames, [col][row]
  const bs: number[][] = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
  bs[1][0] = w(1, 'left');
  bs[2][0] = w(2, 'one', 0, 0);
  const rest: [number, number][] = [[0, 0], [3, 0], [4, 0], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1]]; // 1,4,5,6,7,8,9,10
  const eith = w(3, 'either');
  rest.forEach(([c, r], j) => { bs[c][r] = eith + j * 6; });
  const hlCol = (c: number) => c === 2 && f >= w(4, 'three') - 4;
  const hl2 = f >= w(1, 'two') - 2 && f < w(1, 'left') + 14;
  const hl3 = f >= w(2, 'three') - 2 && f < w(2, 'one') + 14;
  const panelEnd = L3 + 55;
  const dotX = 140, dotY = 570;
  return (
    <>
      <Chip x={960} y={105} center start={w(0, 'keep')} end={at(scene, 1)} color={GRN} soft size={52}>Keep only the remainders</Chip>
      {/* board */}
      {f >= bStart && [0, 1, 2, 3, 4].map((c) =>
        [0, 1].map((r) => {
          const base = r === 0 ? BASEC[c] : 10 - c;
          const val = r === 0 ? REM_TOP[c] : REM_BOT[c];
          const s = bs[c][r];
          const on = s > 0 && f >= s;
          const hl = hlCol(c) || (r === 0 && ((c === 1 && hl2) || (c === 2 && hl3)));
          return (
            <div key={`${c}-${r}`} style={{ position: 'absolute', left: CX(c), top: BY(r), width: 340, height: 120, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `6px solid ${hl ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px 0 30px', opacity: ease(f, bStart + c * 3 + r * 2, 10), boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <Tex tex={`${base}^5`} size={64} />
              {on && <div style={{ width: 92, height: 92, borderRadius: '50%', background: val === 1 ? GRN : VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, s)})` }}>{val}</div>}
            </div>
          );
        })
      )}
      {/* L1: 2^5 */}
      <Win from={at(scene, 1)} to={panelEnd}>
        <Row x={140} y={475} size={60} parts={[{ t: T`2^5 =`, s: w(1, 'two') }, { t: '32', s: w(1, 'thirty-two'), c: GRN }]} />
        <Dots x={dotX} y={dotY} rows={[11, 11, 10]} colors={[GRN, GRN, VIO]} start={w(1, 'take')} litRow={[2, w(1, 'ten')]} />
        <Frame x={dotX - 8} y={dotY - 8} w={11 * 44 - 10 + 16} h={34 + 16} start={w(1, 'two', 1)} color={GRN} />
        <Frame x={dotX - 8} y={dotY + 36} w={11 * 44 - 10 + 16} h={34 + 16} start={w(1, 'elevens')} color={GRN} />
        <Row x={dotX + 500} y={dotY + 2} size={64} parts={[{ t: '22', s: w(1, 'twenty-two'), c: GRN }]} />
        <Row x={dotX + 500} y={dotY + 92} size={64} parts={[{ t: T`10 \text{ left}`, s: w(1, 'ten'), c: VIO }]} />
      </Win>
      {/* L2: 3^5 */}
      <Win from={at(scene, 2)} to={panelEnd}>
        <Row x={1000} y={475} size={60} parts={[{ t: T`3^5 =`, s: w(2, 'three') }, { t: '243', s: w(2, 'forty-three'), c: GRN }]} />
        <Row x={1000} y={565} size={60} parts={[{ t: T`22 \times 11 =`, s: w(2, 'twenty-two') }, { t: '242', s: w(2, 'elevens'), c: GRN }]} />
        <Row x={1000} y={655} size={60} parts={[{ t: T`243 - 242 =`, s: w(2, 'plus') }, { t: '1', s: w(2, 'one'), c: GRN }]} />
      </Win>
      {/* L3 tally */}
      <Win from={w(3, 'five')} to={L5}>
        <Chip x={700} y={560} center start={w(3, 'five')} color={GRN} soft size={60}><Tex tex={T`1 \times 5`} size={60} color={GRN} /></Chip>
        <Chip x={1180} y={560} center start={w(3, 'each')} color={VIO} soft size={60}><Tex tex={T`10 \times 5`} size={60} color={VIO} /></Chip>
      </Win>
      {/* L4 column tags */}
      {[0, 1, 2, 3, 4].map((c) => (
        <Row key={c} x={CX(c) + 170} y={468} size={56} center end={at(scene, 6)} parts={[{ t: T`1 + 10`, s: w(4, 'ten') + (c === 2 ? 0 : 6 + c * 5), c: c === 2 ? AMB : C.ink }]} />
      ))}
      {/* L5 */}
      <Row x={960} y={560} center size={64} parts={[{ t: T`5 \times 1 + 5 \times 10 =`, s: w(5, 'five') }, { t: '55', s: w(5, 'fifty-five'), c: GRN }]} />
      {/* L6 */}
      <Row x={330} y={650} size={64} parts={[{ t: T`55 =`, s: w(6, 'fifty-five') }, { t: T`5 \times 11`, s: w(6, 'five') }]} />
      <Chip x={760} y={650} start={w(6, 'nothing')} color={OK} soft size={56}>leaves 0</Chip>
      <Chip x={1180} y={650} start={w(6, 'same')} color={VIO} size={56}>Same answer!</Chip>
      {/* L7 */}
      <Chip x={100} y={745} start={w(7, 'when')} color={GRN} size={52}>When to use it?</Chip>
      <Label x={610} y={755} start={w(7, 'no')} size={50}>no partners to pair up → list the remainders</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const stopped = w(2, 'stopped');
  const firstFive = w(5, 'first');
  const tile = (i: number, f: number): TileSt | undefined => {
    if (i === 9 && f >= stopped && f < L3 + 30) return { opacity: 0.35, strike: true, border: RED };
    if (i < 5 && f >= firstFive) return { border: AMB, bg: 'rgba(245,159,10,0.16)' };
    return undefined;
  };
  const sm = (a: number, s: number): ArcSpec => ({ a, b: 9 - a, h: 12 * (5 - a), start: s, color: RED, dur: 16 });
  const arcs: ArcSpec[] = [0, 1, 2, 3, 4].map((a) => sm(a, w(4, 'partners') + a * 5));
  const strips: [string, number, number | undefined][] = [
    ['E 10', w(0, 'ten'), w(1, 'one')],
    ['B 1', w(2, 'one'), w(2, 'one', 1)],
    ['C 5', w(3, 'five'), w(3, 'five', 1, 10)],
    ['D 6', w(4, 'six'), w(5, 'six', 0, 10)],
  ];
  const flips = [1, 5, 6, 7, 9];
  return (
    <>
      <TileRow y={120} scale={0.8} fs={72} arcs={arcs} tile={tile} />
      {strips.map(([t, s, st], i) => (
        <Chip key={t} x={100 + i * 200} y={215} start={s} color={RED} size={50} strike={st}>{t}</Chip>
      ))}
      <div style={{ position: 'absolute', left: 60, top: 305, width: 1800, height: 400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {/* E */}
      <Win from={0} to={L2 + 50}>
        <Row x={100} y={350} size={60} strike={w(1, 'not')} parts={[{ t: W('every 5th power leaves'), s: w(0, 'every') }, { t: '1?', s: w(0, 'one') }]} />
        {Array.from({ length: 10 }, (_, k) => (
          <TrapBadge key={k} x={100 + k * 94} y={480} start={w(1, 'ones') + k * 3} flip={flips.includes(k) ? w(1, 'ten', 2) + flips.indexOf(k) * 4 : INF} />
        ))}
        <Row x={1070} y={485} size={64} end={w(1, 'ten', 2)} parts={[{ t: T`= 10`, s: w(1, 'ten', 1) }]} />
        <Label x={1330} y={470} start={w(1, 'not')} size={110} color={RED} weight={900}>✗</Label>
      </Win>
      {/* B */}
      <Win from={L2} to={L3 + 50}>
        <Row x={100} y={350} size={64} parts={[{ t: T`1^5 + \cdots + 9^5`, s: w(2, 'nine') }, { t: T`\text{leaves } 1`, s: w(2, 'leaves'), c: RED }]} />
      </Win>
      {/* C */}
      <Win from={L3} to={L4 + 55}>
        <Chip x={100} y={350} start={w(3, 'ten')} color={VIO} soft size={60}>÷ 10</Chip>
        <Chip x={400} y={350} start={w(3, 'five', 1)} color={RED} soft size={60}>leaves 5</Chip>
        <Row x={100} y={470} size={56} color={C.muted} parts={[{ t: T`1^5 + \cdots + 10^5 =`, s: w(3, 'full') }, { t: '22082', s: w(3, 'ends') }, { t: T`\boxed{5}`, s: w(3, 'five', 1), c: RED }]} />
      </Win>
      {/* D */}
      <Win from={L4} to={INF}>
        <Row x={100} y={350} size={60} color={RED} strike={w(5, 'then')} parts={[{ t: W('same remainder?'), s: w(4, 'same') }]} />
        <Row x={100} y={470} size={56} parts={[{ t: T`2 \times (1^5 + 2^5 + 3^5 + 4^5 + 5^5)`, s: w(5, 'double') }, { t: '= 8850', s: w(5, 'eight') }]} />
        <Row x={100} y={570} size={64} parts={[{ t: '8850', s: w(5, 'leaves') }, { t: T`\text{leaves } 6`, s: w(5, 'six'), c: RED }]} />
      </Win>
    </>
  );
};
const TrapBadge: React.FC<{ x: number; y: number; start: number; flip: number }> = ({ x, y, start, flip }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const fl = f >= flip;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: '50%', boxSizing: 'border-box', background: fl ? VIO : GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, fl ? flip : start)})` }}>{fl ? '10' : '1'}</div>
  );
};

// ---------- variant ----------
const VPITCH = 110;
const VARCS = (starts: number[], bub: number | undefined, recolor?: [number, string]): ArcSpec[] =>
  [0, 1, 2, 3, 4, 5].map((a) => ({ a, b: 11 - a, h: 56 * (6 - a), start: starts[a], color: TINT[a], dur: 18, recolor, bubble: bub === undefined ? undefined : { text: '= 13', start: bub + a * 4, dx: BDX6[a] } }));
const VCard: React.FC<{ s: number[]; q1: number; q2: number }> = ({ s, q1, q2 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 150, width: 1800, height: 210, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />
      <Row x={100} y={175} size={58} parts={[{ t: W('What is the remainder when'), s: 4 }, { t: '1^3', s: s[0] }, { t: T`\,+\,2^3`, s: s[1] }, { t: T`\,+\,3^3 + \cdots`, s: s[2] }, { t: T`\,+\,14^3`, s: s[3] }]} />
      <Row x={100} y={265} size={58} parts={[{ t: W('is divided by'), s: q1 }, { t: T`13\text{?}`, s: q2 }]} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const t3 = w(0, 'all');
  const tiles = (i: number) => (i === 0 ? w(0, 'one') : i === 1 ? w(0, 'two') : i === 2 ? t3 : i === 13 ? w(0, 'fourteen') : t3 + 3 + (i - 3) * 2);
  return (
    <>
      <VCard s={[w(0, 'one'), w(0, 'two'), t3, w(0, 'fourteen')]} q1={w(1, 'divide')} q2={w(1, 'thirteen')} />
      <TileRow n={14} exp={3} y={450} tw={100} th={100} gap={10} fs={56} appear={tiles} />
      <Chip x={960} y={640} center start={w(1, 'thirteen')} color={AMB} size={96}>÷ 13</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s={[0, 0, 0, 0]} q1={0} q2={0} />
    <Chip x={560} y={560} center start={0} color={AMB} size={96}>÷ 13</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const starts = [w(0, 'one'), w(0, 'two'), w(0, 'and') + 0, w(0, 'and') + 8, w(0, 'and') + 16, w(0, 'and') + 24];
  const green = w(1, 'multiple');
  const arcs = VARCS(starts, w(0, 'thirteen'), [green, OK]);
  const t13 = w(1, 'thirteen', 1);
  const t14 = w(2, 'fourteen');
  const one = w(4, 'one');
  const end = lineEnd(scene, 4);
  const tile = (i: number, fr: number): TileSt | undefined => {
    if (i === 12 && fr >= t13) return { border: OK, bg: 'rgba(33,196,93,0.16)' };
    if (i === 13 && fr >= t14) return { border: RED, bg: 'rgba(239,67,67,0.12)' };
    return undefined;
  };
  return (
    <>
      <TileRow n={14} exp={3} y={450} tw={100} th={100} gap={10} fs={56} arcs={arcs} tile={tile} />
      <Win from={0} to={L2 + 50}>
        <Chip x={100} y={620} start={w(1, 'three')} color={VIO} soft size={52}>power 3 is odd</Chip>
        <Chip x={640} y={620} start={green} color={OK} soft size={52}>multiple of 13</Chip>
      </Win>
      <Row x={100} y={620} size={60} parts={[{ t: T`14 =`, s: w(2, 'fourteen', 1) }, { t: T`13\;+`, s: w(2, 'thirteen') }, { t: '1', s: w(2, 'one'), c: GRN }]} />
      <Row x={100} y={720} size={56} parts={[{ t: T`14^3 \text{ leaves what } 1^3 \text{ leaves}`, s: w(2, 'leaves') }]} />
      <Row x={1050} y={620} size={60} parts={[{ t: T`\text{sum} \div 13 \text{ leaves}`, s: w(3, 'remainder') }]} />
      <Frame x={1660} y={600} w={130} h={120} start={w(3, 'is')} color={VIO} />
      {f >= one && L3 < f && (
        <div style={{ position: 'absolute', left: 1660, top: 600, width: 130, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 22, background: OK, color: '#fff', fontSize: 96, fontWeight: 900, transform: `translateY(${(1 - ease(f, one, 10)) * -80}px) scale(${Math.min(1.1, pop(f, one))})`, opacity: ease(f, one, 6) }}>1</div>
      )}
      <Confetti x={1725} y={560} start={end} seed={21} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  return (
    <>
      <Label x={100} y={225} start={w(0, 'with')} size={52} color={C.muted}>If</Label>
      <Chip x={240} y={210} start={w(0, 'odd')} color={VIO} size={58}>an odd power</Chip>
      <Label x={100} y={345} start={w(0, 'if')} size={52} color={C.muted}>and</Label>
      <Chip x={240} y={330} start={w(0, 'two')} color={GRN} soft size={58}>two bases that add to the divisor</Chip>
      <Label x={100} y={465} start={w(0, 'the', 1)} size={52} color={C.muted}>then</Label>
      <Chip x={240} y={450} start={w(0, 'divisor', 1)} color={OK} size={58}>the divisor divides the sum of their powers</Chip>
      <Row x={240} y={620} size={64} parts={[{ t: W('Example:'), s: w(0, 'sum') }, { t: T`1^5 + 10^5 = 11 \times 9091`, s: w(0, 'sum', 0, 6) }]} />
      <SignOff start={at(scene, 1, 0.1)} text="Next time, pair up partners before you multiply. Happy pairing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-pairs': SolPairs,
  'sol1-why': SolWhy,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum as tiles, two partner arcs, "÷ 11". No answer, no choices.
export const Thumb: React.FC = () => {
  const tiles = ['1', '2', '⋯', '9', '10'];
  const TWd = 104, G = 12;
  const left = (i: number) => i * (TWd + G);
  const xc = (i: number) => left(i) + TWd / 2;
  const total = 5 * TWd + 4 * G;
  const arcs: [number, number, number, string][] = [[0, 4, 150, GRN], [1, 3, 90, VIO]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Felipe', 'Says', <span key="u" style={{ color: RED }}>10?</span>]}>
      <div style={{ position: 'relative', width: total, height: 560 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={total} height={560}>
          {arcs.map(([a, b, h, col], k) => (
            <path key={k} d={`M ${xc(a)} 196 A ${(xc(b) - xc(a)) / 2} ${h} 0 0 1 ${xc(b)} 196`} fill="none" stroke={col} strokeWidth={12} />
          ))}
        </svg>
        {tiles.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: left(i), top: 200, width: TWd, height: 130, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${t === '⋯' ? 'transparent' : '#cfd4e2'}`, background: t === '⋯' ? 'transparent' : NEU, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }}>
            {t === '⋯' ? '⋯' : <span>{t}<span style={{ fontSize: 40, verticalAlign: 'super' }}>5</span></span>}
          </div>
        ))}
        <div style={{ position: 'absolute', left: total / 2, top: 370, transform: 'translateX(-50%) rotate(-3deg)', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 120, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>÷ 11</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
