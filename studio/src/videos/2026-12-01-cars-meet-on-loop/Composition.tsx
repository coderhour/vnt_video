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

export const SLUG = '2026-12-01-cars-meet-on-loop';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of word `w` (exact lowercase token, e.g. "forty-five") in line i. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let c = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w && c++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- html building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; color?: string }> = ({ x, y, value, start, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A bar of equal blocks: `a` green then `b` purple. Blocks pop one by one from their own start frames. */
const Bar: React.FC<{ x: number; y: number; a: number; b: number; aStart: number; bStart: number; bw?: number; dimA?: number; dimB?: number; end?: number }> = ({ x, y, a, b, aStart, bStart, bw = 100, dimA = 1, dimB = 1, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const blocks = [...Array.from({ length: a }, (_, i) => [i, GRN, aStart + i * 3, dimA] as const), ...Array.from({ length: b }, (_, i) => [a + i, VIO, bStart + i * 3, dimB] as const)];
  return (
    <>
      {blocks.map(([i, col, s, d]) => (
        f < s ? null : (
          <div key={i} style={{ position: 'absolute', left: x + i * (bw + 6), top: y, width: bw, height: 80, borderRadius: 14, background: col, opacity: ease(f, s, 6) * d * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, pop(f, s))})` }} />
        )
      ))}
    </>
  );
};

// ---------- the loop (svg) ----------
type G = { cx: number; cy: number; r: number };
const G0: G = { cx: 560, cy: 480, r: 280 };
const GQ: G = { cx: 420, cy: 520, r: 210 };
const GP: G = { cx: 300, cy: 690, r: 150 };
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (g: G, deg: number, dr = 0): [number, number] => [g.cx + (g.r + dr) * Math.sin(rad(deg)), g.cy - (g.r + dr) * Math.cos(rad(deg))];
const sc = (g: G) => Math.max(0.6, g.r / 300);
/** Clockwise arc path from angle a0 to a1 (a1 > a0). */
const arcD = (g: G, a0: number, a1: number, dr = 0) => {
  const span = Math.min(359.9, a1 - a0);
  if (span <= 0.05) return '';
  const [x0, y0] = pt(g, a0, dr);
  const [x1, y1] = pt(g, a0 + span, dr);
  return `M${x0} ${y0} A${g.r + dr} ${g.r + dr} 0 ${span > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>{children}</svg>
);

const Road: React.FC<{ g: G }> = ({ g }) => (
  <g>
    <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke={MET} strokeWidth={38 * sc(g)} />
    <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#d9dde3" strokeWidth={34 * sc(g)} />
  </g>
);

const Flag: React.FC<{ g: G; label?: boolean; start?: number; flash?: number }> = ({ g, label = true, start = 0, flash = INF }) => {
  const f = useCurrentFrame();
  const [x, y] = pt(g, 0, -17 * sc(g) - 4);
  const k = sc(g);
  const fl = f >= flash ? 1 + 0.25 * Math.sin(Math.PI * Math.min(1, (f - flash) / 24)) : 1;
  return (
    <g opacity={ease(f, start, 8)}>
      <line x1={x} y1={y} x2={x} y2={y - 56 * k} stroke={C.ink} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => [0, 1].map((j) => (
        <rect key={`${i}${j}`} x={x + 3 + i * 11 * k} y={y - 56 * k + j * 11 * k} width={11 * k} height={11 * k} fill={(i + j) % 2 ? '#fff' : C.ink} stroke={C.ink} strokeWidth={1} />
      )))}
      {label && (
        <text x={x} y={y + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink} transform={`translate(0 0) scale(${fl})`} style={{ transformOrigin: `${x}px ${y + 52}px` }}>start</text>
      )}
    </g>
  );
};

/** dir +1 = clockwise (slow, green), -1 = counter-clockwise (fast, purple). */
const Car: React.FC<{ g: G; deg: number; dir: 1 | -1; color: string; o?: number; k?: number; start?: number }> = ({ g, deg, dir, color, o = 1, k, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = pt(g, deg);
  const s = k ?? sc(g);
  return (
    <g transform={`translate(${x} ${y}) rotate(${dir > 0 ? deg : deg + 180}) scale(${s})`} opacity={o * ease(f, start, 6)}>
      <rect x={-32} y={-19} width={64} height={38} rx={13} fill={color} stroke="#fff" strokeWidth={4} />
      <rect x={3} y={-13} width={17} height={26} rx={6} fill="#fff" opacity={0.8} />
      <rect x={-23} y={-13} width={9} height={26} rx={4} fill="#fff" opacity={0.45} />
      <circle cx={30} cy={-10} r={3.5} fill="#fff" />
      <circle cx={30} cy={10} r={3.5} fill="#fff" />
    </g>
  );
};

const Arrow: React.FC<{ g: G; deg: number; dir: 1 | -1; color: string; start?: number; glow?: number; end?: number }> = ({ g, deg, dir, color, start = 0, glow = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = sc(g);
  const a0 = deg + dir * 16;
  const a1 = deg + dir * 46;
  const d = dir > 0 ? arcD(g, a0, a1, 40 * k) : arcD(g, a1, a0, 40 * k);
  const [tx, ty] = pt(g, a1, 40 * k);
  const rot = dir > 0 ? a1 : a1 + 180;
  const gl = f >= glow ? 6 + 6 * Math.sin((f - glow) / 5) : 0;
  return (
    <g opacity={ease(f, start, 8)} style={{ filter: gl ? `drop-shadow(0 0 ${gl}px ${color})` : undefined }}>
      <path d={d} fill="none" stroke={color} strokeWidth={9 * Math.max(0.8, k)} strokeLinecap="round" />
      <polygon points="14,0 -8,-14 -8,14" fill={color} transform={`translate(${tx} ${ty}) rotate(${rot})`} />
    </g>
  );
};

const Trail: React.FC<{ g: G; a0: number; a1: number; color: string; w?: number; dr?: number; o?: number; dash?: string }> = ({ g, a0, a1, color, w = 16, dr = 0, o = 0.85, dash }) => {
  const d = arcD(g, a0, a1, dr);
  return d ? <path d={d} fill="none" stroke={color} strokeWidth={w * Math.max(0.7, sc(g))} strokeLinecap="round" opacity={o} strokeDasharray={dash} /> : null;
};

/** A numbered dot on the loop. */
const Dot: React.FC<{ g: G; deg: number; start: number; label?: string; lit?: boolean; hot?: boolean; faint?: boolean; lsz?: number; lcol?: string; end?: number }> = ({ g, deg, start, label, lit = false, hot = false, faint = false, lsz = 48, lcol, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = sc(g);
  const [x, y] = pt(g, deg);
  const [lx, ly] = pt(g, deg, 58);
  const s = Math.min(1.15, pop(f, start)) * (hot ? 1.25 : 1);
  return (
    <g opacity={faint ? 0.3 : 1}>
      <circle cx={x} cy={y} r={17 * Math.max(0.8, k) * s} fill={lit ? OK : hot ? AMB : C.ink} stroke="#fff" strokeWidth={4} />
      {label !== undefined && (
        <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fontSize={lsz} fontWeight={800} fill={lcol ?? (lit ? OK : hot ? AMB : C.ink)} opacity={ease(f, start + 2, 8)}>{label}</text>
      )}
    </g>
  );
};

const Pulse: React.FC<{ g: G; deg: number; start: number; color?: string }> = ({ g, deg, start, color = AMB }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 22;
  if (t < 0 || t > 1) return null;
  const [x, y] = pt(g, deg);
  return <circle cx={x} cy={y} r={20 + 34 * t} fill="none" stroke={color} strokeWidth={6} opacity={1 - t} />;
};

const Spoke: React.FC<{ g: G; deg: number; start: number }> = ({ g, deg, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x0, y0] = pt(g, deg, -28 * sc(g));
  const [x1, y1] = pt(g, deg, 28 * sc(g));
  return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={ease(f, start, 8)} />;
};

/** Tween helper: keyframes [arrive frame, target deg]; each hop takes `dur` frames and ends on the arrive frame. */
const hop = (f: number, init: number, kfs: [number, number][], dur = 14) => {
  let cur = init;
  for (const [t, d] of kfs) {
    if (f < t - dur) return cur;
    if (f < t) return cur + (d - cur) * ease(f, t - dur, dur);
    cur = d;
  }
  return cur;
};

/** Both cars. `o` = offset: +7 back to back at the start (green ahead clockwise), -6 nose to nose at a meeting. */
const Cars: React.FC<{ g: G; deg: number; o?: number; op?: number }> = ({ g, deg, o = 7, op = 1 }) => (
  <>
    <Car g={g} deg={deg + o} dir={1} color={GRN} o={op} />
    <Car g={g} deg={deg - o} dir={-1} color={VIO} o={op} />
  </>
);

/** Centre of the loop: "12 km loop" and the two speed tags, stacked. Each starts at its own frame. */
const Legend: React.FC<{ g: G; label: string; l?: number; t1?: [string, number]; t2?: [string, number]; pulse1?: number; pulse2?: number }> = ({ g, label, l = INF, t1, t2, pulse1 = INF, pulse2 = INF }) => {
  const f = useCurrentFrame();
  const pl = (p: number) => 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 24)));
  return (
    <>
      <Label x={g.cx} y={g.cy - 124} start={l} size={50} weight={900}>{label}</Label>
      {t1 && (
        <div style={{ position: 'absolute', left: g.cx, top: g.cy - 42, transform: `scale(${pl(pulse1)})`, transformOrigin: '0 0' }}>
          <Chip x={0} y={0} center start={t1[1]} color={GRN} size={48}>{t1[0]}</Chip>
        </div>
      )}
      {t2 && (
        <div style={{ position: 'absolute', left: g.cx, top: g.cy + 42, transform: `scale(${pl(pulse2)})`, transformOrigin: '0 0' }}>
          <Chip x={0} y={0} center start={t2[1]} color={VIO} size={48}>{t2[0]}</Chip>
        </div>
      )}
    </>
  );
};

// ---------- question card and the choice row ----------
const VALS = ['2', '3', '5', '8', '12'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const o = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two cars start at the {mk(o(0), 'same spot')} on a {mk(o(1), '12-kilometer loop')} and drive in {mk(o(2), 'opposite directions')}, at {mk(o(3), '45 and 75 kilometers per hour')}. They keep driving without stopping. At {mk(o(4), 'how many different spots')} on the loop do they meet?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two cars start together on a 10-kilometer loop and drive in opposite directions, at 40 and 100 kilometers per hour. At how many different spots do they meet?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 14 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const RX = 1000; // right column

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 9) * 2;
  return (
    <>
      <Svg>
        <Road g={G0} />
        <Flag g={G0} />
        <Arrow g={G0} deg={7} dir={1} color={GRN} />
        <Arrow g={G0} deg={-7} dir={-1} color={VIO} />
        <g transform={`translate(0 ${bob})`}><Cars g={G0} deg={0} /></g>
      </Svg>
      <Label x={1400} y={330} w={760} start={wd(scene, 0, 'how')} size={72} weight={900}>How many meeting spots?</Label>
      <Chip x={1400} y={520} center start={wd(scene, 0, 'spots')} color={VIO} size={64}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { cx: G0.cx + (GQ.cx - G0.cx) * k, cy: G0.cy + (GQ.cy - G0.cy) * k, r: G0.r + (GQ.r - G0.r) * k };
  const pulses = ['two', 'three', 'five', 'eight', 'twelve'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Svg>
        <Road g={g} />
        <Flag g={g} label={false} />
        <Arrow g={g} deg={7} dir={1} color={GRN} />
        <Arrow g={g} deg={-7} dir={-1} color={VIO} />
        <Cars g={g} deg={0} />
      </Svg>
      <Legend g={g} label="12 km loop" l={wd(scene, 1, 'twelve-kilometer')} t1={['45 km/h', wd(scene, 2, 'forty-five')]} t2={['75 km/h', wd(scene, 2, 'seventy-five')]} pulse1={wd(scene, 2, 'forty-five')} pulse2={wd(scene, 2, 'seventy-five')} />
      <QCard x={800} y={170} w={1060} sz={48} m={[wd(scene, 1, 'same'), wd(scene, 1, 'twelve-kilometer'), wd(scene, 1, 'opposite'), wd(scene, 2, 'forty-five'), wd(scene, 3, 'how')]} />
      <ChoiceRow x={800} y={660} size={54} gap={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spin = ease(f, wd(scene, 0, 'meet'), 20);
  return (
    <>
      <Svg>
        <Road g={GQ} />
        <Flag g={GQ} label={false} />
        <Arrow g={GQ} deg={7} dir={1} color={GRN} />
        <Arrow g={GQ} deg={-7} dir={-1} color={VIO} />
        <Cars g={GQ} deg={0} />
      </Svg>
      <Legend g={GQ} label="12 km loop" l={0} t1={['45 km/h', 0]} t2={['75 km/h', 0]} />
      <Label x={RX - 40} y={170} center={false} size={60} weight={900} color={GRN} start={0}>What we know</Label>
      <div style={{ position: 'absolute', left: RX - 40, top: 270, display: 'flex', alignItems: 'center', gap: 28, fontSize: 60, fontWeight: 800, opacity: spin }}>
        <span style={{ fontSize: 110, color: VIO, lineHeight: 1, fontWeight: 900 }}>∞</span>
        <span>They meet again and again</span>
      </div>
      <Label x={RX - 40} y={430} center={false} w={880} size={56} start={wd(scene, 0, 'some')}>Some meetings may land on the same spot</Label>
      <Label x={RX - 40} y={620} center={false} w={880} size={64} weight={900} start={wd(scene, 1, 'we', 1)}>
        Count different <span style={{ color: OK }}>SPOTS</span>, not meetings
      </Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Road g={GP} />
      <Flag g={GP} label={false} />
      <Arrow g={GP} deg={7} dir={1} color={GRN} />
      <Arrow g={GP} deg={-7} dir={-1} color={VIO} />
      <Cars g={GP} deg={0} />
    </Svg>
    <Label x={GP.cx} y={GP.cy - 34} start={0} size={52} weight={900}>12 km</Label>
    <QCard x={60} y={120} w={1300} sz={48} />
    <ChoiceRow x={540} y={580} size={54} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const g: G = GP;
  return (
    <>
      <Svg>
        <Road g={g} />
        <Flag g={g} label={false} />
        <Arrow g={g} deg={7} dir={1} color={GRN} />
        <Arrow g={g} deg={-7} dir={-1} color={VIO} />
        <Cars g={g} deg={0} />
      </Svg>
      <Label x={g.cx} y={g.cy - 34} start={0} size={52} weight={900}>10 km</Label>
      <VCard x={60} y={120} w={1300} sz={48} />
      <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
    </>
  );
};

// ---------- solution 1: the gap closes ----------
const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  // L1 (index 0): gap arc closes
  const gp = ease(f, 8, 112);
  const S = 206;
  // L3: both cars leave and stop just before touching
  const t0 = wd(scene, 2, 'meet');
  const p = 0.965 * ease(f, t0, 113);
  const moving = f >= t0;
  const tg = 7 + 128 * p;
  const tp = 353 - 218 * p;
  const total = wd(scene, 2, 'twelve');
  return (
    <>
      <Svg>
        <Road g={G0} />
        <Flag g={G0} />
        <Arrow g={G0} deg={7} dir={1} color={GRN} glow={wd(scene, 0, 'drive')} end={t0} />
        <Arrow g={G0} deg={-7} dir={-1} color={VIO} glow={wd(scene, 0, 'drive')} end={t0} />
        {f < L1 && <Trail g={G0} a0={7 + 173 * gp} a1={180} color={GRN} dr={44} w={12} dash="22 14" o={ease(f, 6, 8) * (1 - ease(f, L1 - 10, 10))} />}
        {f < L1 && <Trail g={G0} a0={180} a1={353 - 173 * gp} color={VIO} dr={44} w={12} dash="22 14" o={ease(f, 6, 8) * (1 - ease(f, L1 - 10, 10))} />}
        {moving && <Trail g={G0} a0={0} a1={tg} color={GRN} dr={0} w={16} o={0.55} />}
        {moving && <Trail g={G0} a0={tp} a1={360} color={VIO} dr={0} w={16} o={0.55} />}
        {f >= total && <Trail g={G0} a0={0} a1={tg} color={GRN} dr={44} w={12} o={ease(f, total, 14)} />}
        {f >= total && <Trail g={G0} a0={tp} a1={360} color={VIO} dr={44} w={12} o={ease(f, total, 14)} />}
        <Car g={G0} deg={moving ? tg : 7} dir={1} color={GRN} />
        <Car g={G0} deg={moving ? tp : 353} dir={-1} color={VIO} />
      </Svg>
      <Legend g={G0} label="12 km loop" l={0} t1={['45 km/h', 0]} t2={['75 km/h', 0]} />
      <Label x={RX + 360} y={170} start={wd(scene, 0, 'gap')} end={L1} size={60} color={AMB} weight={900}>the gap closes</Label>
      <EqSplit x={RX} y={170} parts={[[T`${gc(45)}\;+`, wd(scene, 1, 'forty-five')], [T`${vc(75)} =`, wd(scene, 1, 'seventy-five')], [T`120`, wd(scene, 1, 'one')], [W('km/h'), wd(scene, 1, 'kilometers')]]} />
      <Label x={RX} y={250} center={false} size={52} color={AMB} start={wd(scene, 1, 'together')}>together</Label>
      <Chip x={RX} y={330} start={wd(scene, 2, 'twelve')} color={AMB} soft size={52}>together: one lap = 12 km</Chip>
      <EqSplit x={RX} y={430} parts={[[T`12\;\div`, wd(scene, 3, 'twelve')], [T`120 =`, wd(scene, 3, 'hundred')], [T`\dfrac{1}{10}`, wd(scene, 3, 'one', 1)], [W('hour'), wd(scene, 3, 'hour', 1)]]} />
      <EqSplit x={RX} y={600} parts={[[T`\dfrac{1}{10}`, wd(scene, 3, 'that\'s')], [W('hour ='), wd(scene, 3, 'that\'s', 0, 4)], [T`6`, wd(scene, 3, 'six')], [W('minutes'), wd(scene, 3, 'minutes')]]} />
    </>
  );
};

// ---------- solution 1: the spots ----------
const DEGS = [135, 270, 45, 180, 315, 90, 225, 0]; // 4.5, 9, 1.5, 6, 10.5, 3, 7.5, start
const KMS = ['4.5', '9', '1.5', '6', '10.5', '3', '7.5', 'start'];
const Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, s: string, n = 0, off = 0) => wd(scene, i, s, n, off);
  // when each spot is placed (dot + list entry), scene frames
  const placed = [w(2, 'four') + 2, w(2, 'nine') + 2, w(3, 'one'), w(4, 'six') + 2, w(4, 'half', 1) + 2, w(4, 'three'), w(5, 'seven') + 2, w(5, 'start')];
  // hot highlight in line 8 (index 7)
  const hotT = [w(7, 'four'), w(7, 'nine'), w(7, 'one'), w(7, 'six'), w(7, 'ten'), w(7, 'three'), w(7, 'seven'), w(7, 'start')];
  const inL8 = f >= L(7) && f < L(8);
  let hotIdx = -1;
  if (inL8) hotT.forEach((t, i) => { if (f >= t) hotIdx = i; });
  // cars: first leave the start and meet at 4.5 (index 2), then step spot to spot
  const kfs: [number, number][] = [
    [w(2, 'is') + 14, 135], [w(2, 'nine') + 4, 270], [w(2, 'thirteen') + 4, 405],
    [w(4, 'six') + 4, 540], [w(4, 'half', 1) + 4, 675], [w(4, 'fifteen') + 4, 810],
    [w(5, 'half') + 4, 945], [w(5, 'twelve') + 4, 1080],
  ];
  const tFirst = w(2, 'first');
  const tArr = w(2, 'is') + 14;
  const p1 = ease(f, tFirst, tArr - tFirst);
  const pairDeg = hop(f, 135, kfs.slice(1));
  const ghostK: [number, number][] = [[w(6, 'meeting') + 4, 135], [w(6, 'same') + 4, 270], [w(6, 'order') + 4, 405]];
  const ghost = hop(f, 0, ghostK);
  const ghostOn = f >= w(6, 'every') && f < L(7);
  const rep = [w(6, 'meeting') + 4, w(6, 'same') + 4, w(6, 'order') + 4];
  const repDeg = [135, 270, 45];
  const hp = (i: number) => (i === hotIdx);
  // layout of the list chips: 2 rows x 4
  const chipX = (i: number) => RX + (i % 4) * 214 + 90;
  const chipY = (i: number) => 410 + Math.floor(i / 4) * 86;
  const labelColor = (i: number) => (hp(i) ? AMB : C.ink);
  return (
    <>
      <Svg>
        <Road g={G0} />
        <Flag g={G0} label={false} flash={w(5, 'back')} />
        {/* L2: green arc of 4.5 km */}
        {f >= w(1, 'four') && <Trail g={G0} a0={0} a1={135 * ease(f, w(1, 'four'), 30)} color={GRN} dr={0} w={18} o={f < w(2, 'first') ? 1 : 1 - ease(f, w(2, 'first'), 20)} />}
        {DEGS.map((d, i) => (
          <Dot key={i} g={G0} deg={d} start={placed[i]} label={i === 7 ? undefined : KMS[i]} hot={hp(i)} lcol={labelColor(i)} />
        ))}
        {f >= w(2, 'thirteen') && f < w(3, 'one') && (
          <text x={pt(G0, 45, 58)[0]} y={pt(G0, 45, 58)[1]} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={MET} fontStyle="italic" opacity={ease(f, w(2, 'thirteen'), 8)}>13.5</text>
        )}
        {f >= w(4, 'fifteen') && f < w(4, 'three') && (
          <text x={pt(G0, 90, 58)[0]} y={pt(G0, 90, 58)[1]} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={MET} fontStyle="italic" opacity={ease(f, w(4, 'fifteen'), 8)}>15</text>
        )}
        {rep.map((t, i) => <Pulse key={i} g={G0} deg={repDeg[i]} start={t} />)}
        {hotIdx >= 0 && <Pulse g={G0} deg={DEGS[hotIdx]} start={hotT[hotIdx]} />}
        {f < tFirst && <Cars g={G0} deg={0} o={7} />}
        {f >= tFirst && f < tArr && (
          <>
            <Car g={G0} deg={7 + 122 * p1} dir={1} color={GRN} />
            <Car g={G0} deg={-7 - 212 * p1} dir={-1} color={VIO} />
          </>
        )}
        {f >= tArr && <Cars g={G0} deg={pairDeg} o={-6} />}
        {ghostOn && <Car g={G0} deg={ghost} dir={1} color={GRN} o={0.4} />}
      </Svg>
      {/* centre text */}
      <Label x={G0.cx} y={G0.cy - 130} start={0} size={52} weight={900}>12 km loop</Label>
      <Label x={G0.cx} y={G0.cy - 60} w={420} start={w(1, 'each')} end={L(2)} size={52} color={GRN}>each meeting: +4.5 km</Label>
      <Label x={G0.cx} y={G0.cy - 20} start={rep[0]} end={rep[0] + 26} size={64} color={AMB} weight={900}>repeat</Label>
      <Label x={G0.cx} y={G0.cy - 20} start={rep[1]} end={rep[1] + 26} size={64} color={AMB} weight={900}>repeat</Label>
      <Label x={G0.cx} y={G0.cy - 20} start={rep[2]} end={rep[2] + 26} size={64} color={AMB} weight={900}>repeat</Label>
      <Label x={G0.cx} y={G0.cy + 30} w={440} start={w(5, 'back')} end={L(6)} size={52} color={OK} weight={900}>back at the start!</Label>
      {/* right column: the working */}
      <Label x={RX} y={150} center={false} start={w(0, 'six')} end={L(2)} size={52} color={C.muted}>in 6 minutes</Label>
      <EqSplit x={RX} y={210} end={L(2)} parts={[[T`${gc(45)} \times`, w(0, 'forty-five')], [T`\dfrac{1}{10} =`, w(0, 'tenth')], [T`4.5`, w(0, 'four')], [W('km'), w(0, 'kilometers')]]} />
      <EqSplit x={RX} y={210} end={L(4)} parts={[[T`13.5\;-`, w(3, 'thirteen')], [T`12 =`, w(3, 'twelve', 1)], [T`1.5`, w(3, 'one')]]} />
      <EqSplit x={RX} y={210} end={L(5)} parts={[[T`15\;-`, w(4, 'fifteen')], [T`12 =`, w(4, 'which')], [T`3`, w(4, 'three')]]} />
      <EqSplit x={RX} y={210} end={L(6)} parts={[[T`7.5 + 4.5 =`, w(5, 'then', 1)], [T`12`, w(5, 'twelve')]]} />
      {/* the list */}
      <Label x={RX} y={335} center={false} start={placed[0]} size={48} color={C.muted} weight={800}>meeting spots (km from start)</Label>
      {KMS.map((k, i) => (
        <Chip key={i} center x={chipX(i)} y={chipY(i)} start={placed[i]} color={hp(i) ? AMB : GRN} soft size={48}>{k}</Chip>
      ))}
      {/* the question mark and the answer */}
      <Chip x={1250} y={640} center start={w(8, 'different')} end={L(9)} color={VIO} size={80}>?</Chip>
      <ChoiceRow x={RX} y={120} size={52} gap={14} start={L(8)} greenAt={w(9, 'eight')} />
      <Label x={1650} y={700} start={w(9, 'eight')} size={56} color={OK} weight={900}>different spots</Label>
      <Badge x={1250} y={730} value="8" start={w(9, 'eight')} />
      <Confetti x={1250} y={730} start={w(9, 'eight')} seed={8} />
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- solution 2: the ratio shortcut ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, n = 0, off = 0) => wd(scene, i, s, n, off);
  const L = (i: number) => at(scene, i);
  const g = G0;
  // L6 hops: marks 3, 6, 1 (9 wraps), 4, 7, 2, 5, 0
  const seq = [3, 6, 9, 12, 15, 18, 21, 24]; // cumulative pieces
  const lit = [w(5, 'three'), w(5, 'six'), w(5, 'one', 1), w(5, 'four'), w(5, 'seven'), w(5, 'two'), w(5, 'five'), w(5, 'zero')];
  const marks = [3, 6, 1, 4, 7, 2, 5, 0];
  const kfs: [number, number][] = seq.map((s, i) => [lit[i] + 2, s * 45]);
  const car = hop(f, 0, kfs);
  const litAt = (m: number) => (f >= L(6) ? f >= w(6, 'every') + 4 * m : f >= lit[marks.indexOf(m)]);
  const markLabelStart = w(4, 'marks');
  return (
    <>
      <Svg>
        <Road g={g} />
        <Flag g={g} label={false} />
        {/* L3: the pieces */}
        {Array.from({ length: 8 }, (_, i) => <Spoke key={i} g={g} deg={i * 45} start={w(2, 'cut') + 2 + i * 3} />)}
        {f >= w(2, 'three') && f < L(7) && <Trail g={g} a0={0} a1={135 * ease(f, w(2, 'three'), 20)} color={GRN} dr={0} w={18} o={0.85} />}
        {f >= w(2, 'five') && f < L(7) && <Trail g={g} a0={360 - 225 * ease(f, w(2, 'five'), 24)} a1={360} color={VIO} dr={0} w={18} o={0.85} />}
        {Array.from({ length: 8 }, (_, m) => (
          <Dot key={m} g={g} deg={m * 45} start={0} faint={f < markLabelStart} lit={f >= L(5) && litAt(m)} label={f >= markLabelStart + m * 4 ? String(m) : undefined} lsz={52} />
        ))}
        {f >= w(4, 'three') && f < L(7) && <Car g={g} deg={car} dir={1} color={GRN} />}
      </Svg>
      {/* right column */}
      <Win from={0} to={L(7)}>
        <EqSplit x={RX} y={180} parts={[[T`45 =`, w(0, 'forty-five')], [T`${gc(3)} \times`, w(0, 'three')], [T`15`, w(0, 'fifteen')]]} />
        <EqSplit x={RX} y={270} parts={[[T`75 =`, w(0, 'seventy-five')], [T`${vc(5)} \times`, w(0, 'five')], [T`15`, w(0, 'fifteen', 1)]]} />
      </Win>
      <Bar x={RX} y={380} a={3} b={5} aStart={w(1, 'three')} bStart={w(1, 'three') + 10} end={w(2, 'cut')} bw={100} />
      <Label x={RX + 400} y={470} start={w(1, 'five') + 8} end={w(2, 'cut')} size={64}><span style={{ color: GRN }}>3</span> : <span style={{ color: VIO }}>5</span></Label>
      <EqSplit x={RX} y={380} end={L(7)} parts={[[T`${gc(3)} + ${vc(5)} =`, w(2, 'three')], [T`8`, w(2, 'eight')]]} />
      <EqSplit x={RX} y={480} end={L(7)} parts={[[T`12 \div 8 =`, w(3, 'twelve')], [T`1.5`, w(3, 'one')], [W('km per piece'), w(3, 'kilometers')]]} />
      <Chip x={RX} y={590} start={w(4, 'three')} end={L(6)} color={GRN} size={56}>slow car: +3 pieces</Chip>
      <EqSplit x={RX} y={700} parts={[[T`9\;-`, w(5, 'nine')], [T`8 =`, w(5, 'eight')], [T`1`, w(5, 'mark', 0, 3)]]} end={L(6)} />
      <Chip x={RX} y={590} start={w(6, 'three')} end={L(7)} color={GRN} soft size={52}>3 and 8 share no common factor</Chip>
      {/* L8: the 120-tick inset */}
      <Win from={L(7)} to={L(8)}>
        <EqSplit x={1420} y={190} center parts={[[T`45\;+`, w(7, 'forty-five')], [T`75`, w(7, 'seventy-five')], [W('pieces'), w(7, 'pieces')]]} size={60} />
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
          {Array.from({ length: 120 }, (_, i) => {
            const on = i % 15 === 0;
            const a = (i * 3 * Math.PI) / 180;
            const r0 = on ? 175 : 190;
            const x0 = 1420 + r0 * Math.sin(a), y0 = 530 - r0 * Math.cos(a);
            const x1 = 1420 + 215 * Math.sin(a), y1 = 530 - 215 * Math.cos(a);
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={on ? OK : '#cfd4e2'} strokeWidth={on ? 8 : 3} strokeLinecap="round" opacity={ease(f, w(7, 'pieces'), 10)} />;
          })}
        </svg>
        <Label x={1420} y={500} start={w(7, 'empty')} size={60} color={C.muted} weight={900}>empty</Label>
      </Win>
      <Chip x={RX} y={250} start={w(8, 'when')} color={VIO} size={60}>When to use it</Chip>
      <Label x={RX} y={380} center={false} w={860} start={w(8, 'reduce')} size={60} weight={900}>Only the count? Reduce the ratio, add the parts</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; value: string; on: number[]; first: number; strikeAt?: number }> = ({ y, letter, value, on, first, strikeAt = INF }) => {
  const f = useCurrentFrame();
  if (f < first) return null;
  const act = on.some((s, i) => i % 2 === 0 && f >= s && f < on[i + 1]);
  const o = 0.35 + 0.65 * (act ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 400, height: 140, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', opacity: o * ease(f, first, 8), boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${act ? 1 : 0.97})` }}>
      <span style={{ fontSize: 64, fontWeight: 900, color: RED }}>{letter}</span>
      <span style={{ position: 'relative', fontSize: 80, fontWeight: 900, color: C.ink }}>
        {value}
        {f >= strikeAt && <span style={{ position: 'absolute', left: -8, top: '48%', width: `${ease(f, strikeAt, 12) * 125}%`, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />}
      </span>
    </div>
  );
};

const GT: G = { cx: 1420, cy: 470, r: 180 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, s: string, n = 0, off = 0) => wd(scene, i, s, n, off);
  const opp = f >= w(2, 'opposite');
  const dir2: 1 | -1 = opp ? -1 : 1;
  const onA = [L(0), L(3)];
  const onB = [L(3), w(3, 'five'), L(4), L(5)];
  const onC = [w(3, 'five'), L(5)];
  const onE = [L(5), INF];
  const p1 = pt(GT, 112, 165);
  const p2 = pt(GT, 265, 165);
  return (
    <>
      <TrapCard y={150} letter="A" value="2" on={onA} first={L(0)} strikeAt={w(2, 'add')} />
      <TrapCard y={320} letter="B" value="3" on={onB} first={L(3)} />
      <TrapCard y={490} letter="C" value="5" on={onC} first={w(3, 'five')} />
      <TrapCard y={660} letter="E" value="12" on={onE} first={L(5)} />
      {/* A: five minus three, same way vs opposite ways */}
      <EqSplit x={540} y={200} end={L(3)} parts={[[T`${vc(5)}\;-`, w(0, 'five')], [T`${gc(3)} =`, w(0, 'three')], [T`2`, w(0, 'two')]]} />
      <EqSplit x={540} y={330} end={L(3)} parts={[[T`${gc(3)} + ${vc(5)}`, w(2, 'add')]]} />
      <Win from={L(1)} to={L(3)}>
        <Svg>
          <Road g={GT} />
          <Flag g={GT} label={false} />
          <Dot g={GT} deg={0} start={w(1, 'count')} end={w(2, 'opposite')} />
          <Dot g={GT} deg={180} start={w(1, 'count') + 8} end={w(2, 'opposite')} />
          <Car g={GT} deg={40} dir={1} color={GRN} k={0.62} />
          <Car g={GT} deg={opp ? 320 : 110} dir={dir2} color={VIO} k={0.62} />
          <Arrow g={GT} deg={40} dir={1} color={GRN} />
          <Arrow g={GT} deg={opp ? 320 : 110} dir={dir2} color={VIO} />
        </Svg>
        <Label x={GT.cx} y={GT.cy + 215} size={56} weight={900} color={opp ? OK : RED} start={w(1, 'same')}>
          {opp ? 'opposite ways' : 'same direction'}
        </Label>
      </Win>
      {/* B and C: the 3 : 5 bar, one half at a time */}
      <Bar x={560} y={250} a={3} b={5} aStart={L(3)} bStart={L(3)} bw={100}
        dimA={f >= w(3, 'five') && f < L(4) ? 0.3 : 1} dimB={f < w(3, 'five') ? 0.25 : 1} end={L(5)} />
      <Label x={960} y={350} size={64} start={L(3)} end={L(5)}><span style={{ color: GRN }}>3</span> : <span style={{ color: VIO }}>5</span></Label>
      <EqSplit x={560} y={450} end={L(5)} parts={[[T`${gc(3)} + ${vc(5)}`, w(4, 'add')]]} />
      <Win from={w(4, 'a')} to={L(5)}>
        <Svg>
          <Car g={{ cx: 620, cy: 640, r: 0 }} deg={0} dir={1} color={GRN} k={1} />
          <Car g={{ cx: 740, cy: 640, r: 0 }} deg={0} dir={-1} color={VIO} k={1} />
        </Svg>
        <Label x={820} y={606} center={false} start={w(4, 'a')} size={56} weight={900}>A meeting needs both cars</Label>
      </Win>
      {/* E: 12 ticks, then the 8 real dots */}
      <Win from={L(5)} to={INF}>
        <Svg>
          <Road g={GT} />
          <Flag g={GT} label={false} />
          {f < L(6) && Array.from({ length: 12 }, (_, i) => {
            const [x, y] = pt(GT, i * 30);
            const s = w(5, 'every') + i * 4;
            return f >= s ? <circle key={i} cx={x} cy={y} r={14 * pop(f, s)} fill={RED} stroke="#fff" strokeWidth={4} /> : null;
          })}
          {Array.from({ length: 8 }, (_, i) => <Dot key={i} g={GT} deg={i * 45} start={w(6, 'spots') + i * 3} />)}
          {f >= w(6, 'one') && <Trail g={GT} a0={90} a1={135} color={OK} dr={46} w={12} o={ease(f, w(6, 'one'), 12)} />}
          {f >= w(6, 'not') && <Trail g={GT} a0={250} a1={280} color={RED} dr={46} w={12} o={ease(f, w(6, 'not'), 10)} />}
        </Svg>
        {f < L(6) && <Label x={GT.cx} y={GT.cy - 30} size={56} color={RED} weight={900} start={w(5, 'twelve')}>12 spots?</Label>}
        <Label x={p1[0]} y={p1[1] - 30} size={52} color={OK} weight={900} start={w(6, 'one')}>1.5 km</Label>
        <Label x={p2[0]} y={p2[1] - 30} size={52} color={RED} weight={900} start={w(6, 'not')}>1 km</Label>
        {f >= w(6, 'not') + 6 && (
          <div style={{ position: 'absolute', left: p2[0] - 62, top: p2[1] - 2, width: 124 * ease(f, w(6, 'not') + 6, 10), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />
        )}
      </Win>
    </>
  );
};

// ---------- the ten-kilometer variant ----------
const G10: G = G0;
const Variant: SceneComponent = ({ scene }) => {
  const g = G10;
  return (
    <>
      <Svg>
        <Road g={g} />
        <Flag g={g} />
        <Arrow g={g} deg={7} dir={1} color={GRN} />
        <Arrow g={g} deg={-7} dir={-1} color={VIO} />
        <Cars g={g} deg={0} />
      </Svg>
      <Legend g={g} label="10 km loop" l={wd(scene, 0, 'ten-kilometer')} t1={['40 km/h', wd(scene, 1, 'forty')]} t2={['100 km/h', wd(scene, 1, 'one')]} pulse1={wd(scene, 1, 'forty')} pulse2={wd(scene, 1, 'one')} />
      <Label x={RX} y={230} center={false} w={860} size={60} weight={900} start={wd(scene, 0, 'your')}>Two cars, same start, 10 km loop, opposite directions</Label>
      <Chip x={RX} y={520} start={wd(scene, 1, 'at')} color={VIO} size={56}>How many different spots?</Chip>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, n = 0, off = 0) => wd(scene, i, s, n, off);
  const L = (i: number) => at(scene, i);
  const g = G10;
  const D = 360 / 7;
  const end = lineEnd(scene, 3);
  const hops = [2, 4, 6, 1, 3, 5, 0];
  const t0 = w(2, 'so');
  return (
    <>
      <Svg>
        <Road g={g} />
        <Flag g={g} label={false} />
        {f >= w(1, 'equal') && Array.from({ length: 7 }, (_, i) => <Spoke key={i} g={g} deg={i * D} start={w(1, 'equal') + i * 3} />)}
        {f >= w(1, 'two') && <Trail g={g} a0={0} a1={2 * D * ease(f, w(1, 'two'), 16)} color={GRN} w={18} o={0.85} />}
        {f >= w(1, 'five') && <Trail g={g} a0={360 - 5 * D * ease(f, w(1, 'five'), 24)} a1={360} color={VIO} w={18} o={0.85} />}
        {hops.map((m, i) => {
          const s = t0 + i * 8;
          return f >= s ? <circle key={i} cx={pt(g, m * D)[0]} cy={pt(g, m * D)[1]} r={17 * pop(f, s)} fill={OK} stroke="#fff" strokeWidth={4} /> : null;
        })}
      </Svg>
      <Label x={g.cx} y={g.cy - 30} start={w(0, 'forty')} end={w(1, 'equal')} size={56} weight={900} color={C.muted}>10 km loop</Label>
      <EqSplit x={RX} y={180} parts={[[T`40 =`, w(0, 'forty')], [T`${gc(2)} \times`, w(0, 'two')], [T`20`, w(0, 'twenty')]]} />
      <EqSplit x={RX} y={270} parts={[[T`100 =`, w(0, 'one')], [T`${vc(5)} \times`, w(0, 'five')], [T`20`, w(0, 'twenty', 1)]]} />
      <Bar x={RX} y={370} a={2} b={5} aStart={w(0, 'ratio')} bStart={w(0, 'ratio') + 10} bw={100} />
      <Label x={RX + 360} y={460} start={w(0, 'five', 1) + 8} size={64}><span style={{ color: GRN }}>2</span> : <span style={{ color: VIO }}>5</span></Label>
      <EqSplit x={RX} y={560} parts={[[T`${gc(2)}\;+`, w(1, 'two')], [T`${vc(5)}`, w(1, 'five')], [T`= 7`, w(3, 'seven')]]} lastColor={OK} />
      <Label x={RX} y={650} center={false} w={560} start={w(2, 'two')} end={L(3)} size={52} color={GRN} weight={900}>2 and 5 share no common factor</Label>
      <Chip x={1700} y={520} center start={w(2, 'so', 1)} end={L(3)} color={VIO} size={80}>?</Chip>
      <Label x={1720} y={745} w={300} start={w(3, 'seven')} size={52} color={OK} weight={900}>different spots</Label>
      <Badge x={1700} y={610} value="7" start={w(3, 'seven')} />
      <Confetti x={1700} y={610} start={w(3, 'seven')} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={260} w={1500} start={wd(scene, 0, 'reduce')} end={L2} size={84} weight={900}>Reduce the speed ratio</Label>
      <Label x={960} y={380} w={1500} start={wd(scene, 0, 'reduce')} end={L2} size={84} weight={900} color={GRN}>to lowest terms</Label>
      <Label x={960} y={260} w={1600} start={wd(scene, 1, 'driving')} end={L3 + 400} size={72} weight={900}>Opposite ways, same start</Label>
      <Chip x={960} y={420} center start={wd(scene, 1, 'meet')} end={L3 + 400} color={GRN} size={66}>spots = sum of the parts</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Count your meeting spots. Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gap': Gap,
  'sol1-spots': Spots,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the unmarked loop, two cars leaving the flag. No answer, no choices.
const GT2: G = { cx: 330, cy: 290, r: 215 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Do', 'They', <span key="u" style={{ color: RED }}>Cross?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Sequence from={-30} layout="none">
      <svg width={660} height={600} viewBox="0 0 660 600" style={{ position: 'absolute', left: 0, top: 0 }}>
        <Road g={{ ...GT2, r: 215 }} />
        <Flag g={GT2} label={false} />
        <Arrow g={GT2} deg={26} dir={1} color={GRN} />
        <Arrow g={GT2} deg={-26} dir={-1} color={VIO} />
        <Car g={GT2} deg={26} dir={1} color={GRN} k={1.3} />
        <Car g={GT2} deg={-26} dir={-1} color={VIO} k={1.3} />
      </svg>
      </Sequence>
      <div style={{ position: 'absolute', left: GT2.cx, top: GT2.cy - 140, transform: 'translateX(-50%)', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>12 km</div>
      <div style={{ position: 'absolute', left: GT2.cx, top: GT2.cy - 40, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>45 km/h</div>
      <div style={{ position: 'absolute', left: GT2.cx, top: GT2.cy + 50, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>75 km/h</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
