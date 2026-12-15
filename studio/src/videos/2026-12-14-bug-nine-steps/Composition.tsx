import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-bug-nine-steps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = C.muted;

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset in the phrase, `nth` = which occurrence). */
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
/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => Math.max(s.lines[i].from + 20, s.lines[i].from + s.lines[i].frames - 10);

const W = (t: string, color?: string) => <span style={color ? { color } : undefined}>{t}</span>;

// ---------- colors ----------
type RGB = [number, number, number];
const PLAINV: RGB = [232, 246, 239];
const DARKV: RGB = [12, 194, 129];
const LIGHTV: RGB = [255, 255, 255];
const BGV: RGB = [246, 247, 251];
const mixv = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (v: RGB) => `rgb(${Math.round(v[0])},${Math.round(v[1])},${Math.round(v[2])})`;
const isDark = (r: number, c: number) => (r + c) % 2 === 0;
const checkV = (r: number, c: number): RGB => (isDark(r, c) ? DARKV : LIGHTV);
const bandHue = (d: number) => (150 + d * 40) % 360;
const bandPastel = (d: number): RGB => {
  const h = bandHue(d) / 360, s = 0.7, l = 0.86;
  const a = s * Math.min(l, 1 - l);
  const k = (n: number) => (n + h * 12) % 12;
  const ch = (n: number) => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))));
  return [ch(0), ch(8), ch(4)];
};
const bandStrong = (d: number) => `hsl(${bandHue(d)} 62% 52%)`;

// ---------- grid ----------
type G = { ox: number; oy: number; u: number; n: number };
const gx = (g: G, c: number) => g.ox + (c + 0.5) * g.u;
const gy = (g: G, r: number) => g.oy + (r + 0.5) * g.u;
type Cell = { fill?: string; label?: React.ReactNode; labelColor?: string; ring?: string; size?: number };

const Grid: React.FC<{ g: G; cell: (r: number, c: number) => Cell }> = ({ g, cell }) => (
  <div style={{ position: 'absolute', left: g.ox, top: g.oy, width: g.n * g.u, height: g.n * g.u }}>
    {range(g.n).flatMap((r) =>
      range(g.n).map((c) => {
        const k = cell(r, c);
        const bw = Math.max(1.5, g.u / 50);
        return (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * g.u + 2, top: r * g.u + 2, width: g.u - 4, height: g.u - 4, boxSizing: 'border-box', borderRadius: g.u * 0.09,
            background: k.fill ?? css(PLAINV), border: `${bw}px solid #cdd3dc`,
            boxShadow: k.ring ? `inset 0 0 0 ${Math.max(3, g.u / 20)}px ${k.ring}` : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: k.size ?? 52, fontWeight: 900, color: k.labelColor ?? C.ink }}>
            {k.label}
          </div>
        );
      }),
    )}
  </div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; o?: number }> = ({ x1, y1, x2, y2, color = VIO, w = 10, o = 1 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hl = w * 2.6;
  const bx = x2 - Math.cos(a) * hl * 0.6, by = y2 - Math.sin(a) * hl * 0.6;
  const p = (ang: number) => `${x2 - Math.cos(a + ang) * hl},${y2 - Math.sin(a + ang) * hl}`;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${p(0.5)} ${p(-0.5)}`} fill={color} />
    </g>
  );
};

const Cross: React.FC<{ x: number; y: number; r: number; color?: string; w?: number; o?: number }> = ({ x, y, r, color = RED, w = 10, o = 1 }) => (
  <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round">
    <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
    <line x1={x - r} y1={y + r} x2={x + r} y2={y - r} />
  </g>
);

// ---------- the bug (violet ladybug-style token) ----------
type Trk = [number, number, number][]; // [frame, row, col]
const BugToken: React.FC<{ x: number; y: number; d: number; s?: number; shadow?: number; coin?: boolean }> = ({ x, y, d, s = 1, shadow = 0, coin = false }) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, transform: `scale(${s})` }}>
    <div style={{ position: 'absolute', left: d * 0.12, top: d * 0.86 + shadow, width: d * 0.76, height: d * 0.16, borderRadius: '50%', background: 'rgba(30,40,80,0.16)' }} />
    {coin ? (
      <svg viewBox="0 0 70 70" width={d} height={d} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={35} cy={36} r={31} fill={AMB} stroke="#c77a00" strokeWidth={4} />
        <circle cx={35} cy={36} r={21} fill="none" stroke="#c77a00" strokeWidth={3} />
      </svg>
    ) : (
    <svg viewBox="0 0 70 70" width={d} height={d} style={{ position: 'absolute', left: 0, top: 0 }}>
      <circle cx={35} cy={36} r={31} fill={VIO} stroke="#5a43d9" strokeWidth={3} />
      <path d="M35 10 V66" stroke="#5a43d9" strokeWidth={3} />
      <circle cx={20} cy={48} r={4.5} fill="#d9d1ff" />
      <circle cx={50} cy={48} r={4.5} fill="#d9d1ff" />
      <circle cx={25} cy={60} r={3.5} fill="#d9d1ff" />
      <circle cx={45} cy={60} r={3.5} fill="#d9d1ff" />
      <circle cx={25} cy={25} r={8} fill="#fff" />
      <circle cx={45} cy={25} r={8} fill="#fff" />
      <circle cx={26} cy={26} r={3.6} fill="#222" />
      <circle cx={46} cy={26} r={3.6} fill="#222" />
    </svg>
    )}
  </div>
);
/** The bug moves tile to tile (a hop of 8 frames per side-step, never a diagonal tween); a jump to a far tile pops in. */
const Bug: React.FC<{ g: G; track: Trk; coin?: boolean }> = ({ g, track, coin = false }) => {
  const f = useCurrentFrame();
  let k = -1;
  track.forEach((t, i) => { if (f >= t[0]) k = i; });
  if (k < 0) return null;
  const [t0, r, c] = track[k];
  const prev = k > 0 ? track[k - 1] : null;
  let x = gx(g, c), y = gy(g, r), s = 1, lift = 0;
  if (prev) {
    const dd = Math.abs(prev[1] - r) + Math.abs(prev[2] - c);
    if (dd === 1) {
      const e = ease(f, t0, 8);
      x = gx(g, prev[2]) + (x - gx(g, prev[2])) * e;
      y = gy(g, prev[1]) + (y - gy(g, prev[1])) * e;
      lift = Math.sin(Math.PI * e) * g.u * 0.22;
    } else s = ease(f, t0, 8);
  } else if (t0 > 0) s = ease(f, t0, 8);
  const d = g.u * 0.62;
  return <BugToken x={x} y={y - lift} d={d} s={s} shadow={lift} coin={coin} />;
};

// ---------- generic building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.82), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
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

/** Highlight behind a phrase (background only, so the text never re-wraps). */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return (
    <span style={{ backgroundImage: 'linear-gradient(rgba(12,194,129,0.30), rgba(12,194,129,0.30))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px' }}>{children}</span>
  );
};

const CHOICES = ['9', '12', '13', '24', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MUT, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 140, w, sz = 48, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A bug starts on a <Hl on={m[0]}>corner square</Hl> of a <Hl on={m[1]}>5 × 5</Hl> grid. Each step it moves to a square that <Hl on={m[2]}>shares a side</Hl> with the one it is on. After <Hl on={m[3]}>exactly 9 steps</Hl>, how many different squares could it be on?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; s1: number; s2: number; m6?: number; n8?: number }> = ({ x, y, w, s1, s2, m6 = INF, n8 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, opacity: ease(f, s1, 8) }}>
      <span>A bug starts on a corner of a <Hl on={m6}>6 × 6</Hl> grid. </span>
      <span style={{ opacity: ease(f, s2, 10) }}>After exactly <span style={{ opacity: ease(f, n8, 8) }}>8</span> steps, how many different squares could it be on?</span>
    </div>
  );
};

// ---------- intro ----------
const INTRO_G: G = { ox: 630, oy: 150, u: 132, n: 5 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = INTRO_G;
  const STEP0 = 30, DT = 9;
  const track: Trk = range(10).map((i) => [i === 0 ? 0 : STEP0 + (i - 1) * DT, 0, i % 2]);
  let n = 0;
  track.forEach((t, i) => { if (i > 0 && f >= t[0]) n = i; });
  const nextTo = wf(scene, 0, 'right beside');
  const ringP = ease(f, nextTo, 14);
  const pulse = ease(f, nextTo + 6, 30);
  return (
    <>
      <Grid g={g} cell={() => ({})} />
      <Svg>
        <rect x={gx(g, 0) - g.u / 2 + 6} y={gy(g, 0) - g.u / 2 + 6} width={g.u - 12} height={g.u - 12} rx={12} fill="none" stroke={VIO} strokeWidth={7} strokeDasharray="16 12" opacity={ringP} />
        <circle cx={gx(g, 1)} cy={gy(g, 0)} r={g.u * 0.32 + pulse * 52} fill="none" stroke={VIO} strokeWidth={8} opacity={pulse > 0 ? 1 - pulse : 0} />
      </Svg>
      <Bug g={g} track={track} />
      {n > 0 && (
        <div style={{ position: 'absolute', left: 1390, top: 330, whiteSpace: 'nowrap', opacity: ease(f, STEP0, 6) }}>
          <div style={{ fontSize: 56, fontWeight: 800, color: MUT }}>steps</div>
          <div style={{ fontSize: 190, fontWeight: 900, lineHeight: 1, color: VIO }}>{n}</div>
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { ox: 630 - 530 * k, oy: 150 + 70 * k, u: 132 - 36 * k, n: 5 };
  const track: Trk = [[0, 0, 1], [6, 0, 0]];
  const pulses = [wf(scene, 4, 'nine'), wf(scene, 4, 'twelve'), wf(scene, 4, 'thirteen'), wf(scene, 4, 'twenty-four'), wf(scene, 4, 'twenty-five')];
  const arr = wf(scene, 2, 'shares a side');
  const mid: [number, number] = [2, 2];
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  return (
    <>
      <Grid g={g} cell={() => ({})} />
      <Bug g={g} track={track} />
      <QCard x={700} y={140} w={1160} m={[wf(scene, 1, 'corner square'), wf(scene, 1, 'five by five'), wf(scene, 2, 'shares a side'), wf(scene, 3, 'exactly nine steps')]} />
      <ChoiceRow x={700} y={490} pulses={pulses} />
      <Svg>
        {dirs.map(([dr, dc], i) => {
          const o = ease(f, arr + i * 4, 8) * (1 - ease(f, at(scene, 3), 10));
          const x0 = gx(g, mid[1]) + dc * g.u * 0.3, y0 = gy(g, mid[0]) + dr * g.u * 0.3;
          return <Arrow key={i} x1={x0} y1={y0} x2={x0 + dc * g.u * 0.45} y2={y0 + dr * g.u * 0.45} color={AMB} w={9} o={o} />;
        })}
      </Svg>
    </>
  );
};

// ---------- asked ----------
const ASK_G: G = { ox: 120, oy: 170, u: 120, n: 5 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ASK_G;
  const mid: [number, number] = [2, 2];
  const dirs: [number, number, number][] = [[-1, 0, wf(scene, 0, 'up')], [1, 0, wf(scene, 0, 'down')], [0, -1, wf(scene, 0, 'left')], [0, 1, wf(scene, 0, 'right')]];
  const back = wf(scene, 1, 'turn back');
  const track: Trk = [[0, 0, 0], [back, 0, 1], [back + 16, 0, 0]];
  const L2 = at(scene, 1);
  const row3 = wf(scene, 1, 'we want');
  return (
    <>
      <Grid g={g} cell={() => ({})} />
      <Bug g={g} track={track} />
      <Svg>
        {dirs.map(([dr, dc, t], i) => {
          const x0 = gx(g, mid[1]) + dc * g.u * 0.3, y0 = gy(g, mid[0]) + dr * g.u * 0.3;
          return <Arrow key={i} x1={x0} y1={y0} x2={x0 + dc * g.u * 0.45} y2={y0 + dr * g.u * 0.45} color={AMB} w={9} o={ease(f, t, 8) * (1 - ease(f, L2, 10))} />;
        })}
      </Svg>
      <Label x={860} y={150} start={0} size={56} weight={900} color={VIO}>What we know</Label>
      <Label x={860} y={250} start={wf(scene, 0, 'no diagonal')} size={52}>Moves: ↑ ↓ ← →, one square</Label>
      <Label x={860} y={340} start={wf(scene, 0, 'no diagonal')} size={52} color={MUT}>
        <span style={{ position: 'relative', display: 'inline-block', width: 80, textAlign: 'center' }}>
          <svg width={80} height={80} viewBox="0 0 80 80" style={{ display: 'block' }}>
            <Arrow x1={14} y1={66} x2={64} y2={16} color={C.ink} w={8} />
            <Cross x={40} y={41} r={30} />
          </svg>
        </span>
        <span style={{ marginLeft: 18 }}>diagonal move</span>
      </Label>
      <Label x={860} y={460} start={back} size={52}>Turning back is allowed</Label>
      <Label x={860} y={570} start={row3} size={52} w={1000} weight={800}>
        Count every square where step <span style={{ display: 'inline-block', opacity: ease(f, wf(scene, 1, 'step nine', 1), 8) }}>9</span> could end
      </Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g: G = { ox: 100, oy: 590, u: 48, n: 5 };
  return (
    <>
      <QCard w={1240} y={130} />
      <ChoiceRow x={60} y={500} />
      <Grid g={g} cell={() => ({})} />
      <Bug g={g} track={[[0, 0, 0]]} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g: G = { ox: 100, oy: 420, u: 60, n: 6 };
  return (
    <>
      <VCard x={60} y={130} w={1240} s1={0} s2={0} n8={0} />
      <Grid g={g} cell={() => ({})} />
      <Bug g={g} track={[[0, 0, 0]]} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: color the grid ----------
const S1_G: G = { ox: 160, oy: 170, u: 120, n: 5 };
const PX = 900; // right panel x
const Color1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = S1_G;
  const t0 = wf(scene, 0, 'checkerboard');
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const dimT = wf(scene, 3, 'a light');
  const tally = [wf(scene, 5, 'three'), wf(scene, 5, 'two'), wf(scene, 5, 'three', 0, 0, 1), wf(scene, 5, 'two', 0, 0, 1), wf(scene, 5, 'three', 0, 0, 2)];
  const thirteen = wf(scene, 5, 'thirteen');
  const rowDark = [3, 2, 3, 2, 3];
  const cell = (r: number, c: number): Cell => {
    const p = ease(f, t0 + (r + c) * 7, 8);
    let v = mixv(PLAINV, checkV(r, c), p);
    let ring: string | undefined;
    if (isDark(r, c)) {
      const dim = ease(f, dimT, 12) * 0.7 * (1 - ease(f, tally[r] ?? INF, 10));
      v = mixv(v, BGV, dim);
    }
    // neighbours of the middle tile flash
    const nb = Math.abs(r - 2) + Math.abs(c - 2) === 1;
    if (nb && f >= wf(scene, 1, 'next door') && f < L3) ring = AMB;
    return { fill: css(v), ring };
  };
  // bug: start, middle tile, back and a four-step walk, then home again
  const dots = [wf(scene, 2, 'dark'), wf(scene, 2, 'light'), wf(scene, 2, 'dark', 0, 0, 1), wf(scene, 2, 'light', 0, 0, 1), wf(scene, 2, 'and so')];
  const hops = dots.slice(1).map((t) => t - 4);
  const walk: [number, number][] = [[0, 1], [1, 1], [1, 2], [2, 2]];
  const track: Trk = [[0, 0, 0], [L2 + 6, 2, 2], [L3 + 6, 0, 0], ...walk.map(([r, c], i): [number, number, number] => [hops[i], r, c]), [wf(scene, 3, 'after step') , 0, 0]];
  const stripX = (i: number) => 190 + i * 76;
  return (
    <>
      <Grid g={g} cell={cell} />
      <Bug g={g} track={track} />
      {/* L3: the dots strip */}
      <Win from={L3} to={L4}>
        {dots.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: stripX(i) - 24, top: 794, width: 48, height: 48, boxSizing: 'border-box', borderRadius: '50%', transform: `scale(${pop(f, t)})`, opacity: f >= t ? 1 : 0, background: i % 2 === 0 ? GRN : '#fff', border: `5px solid ${i % 2 === 0 ? GRN : '#9aa3b0'}` }} />
        ))}
        <Label x={stripX(5) - 20} y={786} start={wf(scene, 2, 'so on')} size={56} weight={900} color={MUT}>…</Label>
      </Win>
      {/* L4-L6 rows */}
      <EqSplit x={PX} y={190} parts={[[W('9 is odd'), wf(scene, 3, 'nine')], [W('→ light square', GRN), wf(scene, 3, 'a light')]]} size={60} />
      <Chip x={PX} y={320} start={wf(scene, 4, 'how many')} end={wf(scene, 4, 'twenty-five') - 4} color={VIO} soft size={52}>light squares: ?</Chip>
      <EqSplit x={PX} y={330} parts={[[W('25 squares'), wf(scene, 4, 'twenty-five')]]} size={60} />
      {/* L6: counting the dark squares row by row */}
      <Svg>
        {rowDark.map((_, r) => (
          <rect key={r} x={g.ox - 4} y={g.oy + r * g.u - 2} width={5 * g.u + 8} height={g.u + 4} rx={14} fill="none" stroke={GRN} strokeWidth={6}
            opacity={f >= tally[r] && f < tally[r] + 22 ? 1 - ease(f, tally[r] + 8, 14) : 0} />
        ))}
      </Svg>
      {rowDark.map((n, r) => (
        <Label key={r} x={g.ox + 5 * g.u + 24} y={g.oy + r * g.u + 24} start={tally[r]} size={64} weight={900} color={GRN}>{n}</Label>
      ))}
      <EqSplit x={PX} y={470} size={64} parts={[[T`3`, tally[0]], [T`+\,2`, tally[1]], [T`+\,3`, tally[2]], [T`+\,2`, tally[3]], [T`+\,3`, tally[4]], [T`=\,13`, thirteen]]} lastColor={GRN} />
      <Chip x={PX} y={620} start={thirteen} color={GRN} size={60}>13 dark</Chip>
    </>
  );
};

// ---------- solution 1: can the bug reach them? ----------
const Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = S1_G;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6);
  const lt = wf(scene, 1, 'fewest');
  const hot: Record<number, number> = { 1: wf(scene, 2, 'one'), 3: wf(scene, 2, 'three'), 5: wf(scene, 2, 'five'), 7: wf(scene, 2, 'seven') };
  const glow = wf(scene, 5, 'any light');
  const cell = (r: number, c: number): Cell => {
    const d = r + c;
    let v = checkV(r, c);
    if (isDark(r, c)) v = mixv(v, BGV, ease(f, 0, 20) * 0.7);
    let ring: string | undefined;
    let labelColor: string = isDark(r, c) ? '#7a8394' : C.ink;
    if (!isDark(r, c) && hot[d] !== undefined && f >= hot[d] && f < L4) { ring = AMB; labelColor = '#c77a00'; }
    else if (!isDark(r, c) && f >= glow) ring = OK;
    const show = f >= lt + d * 8;
    return { fill: css(v), ring, label: show ? d : undefined, labelColor };
  };
  const far = wf(scene, 0, 'really');
  const bt: Trk = [[0, 0, 0], [L4 + 2, 3, 4], [wf(scene, 3, 'hop to'), 3, 3], [wf(scene, 3, 'then hop'), 3, 4]];
  const hopOut = wf(scene, 3, 'hop to'), hopBack = wf(scene, 3, 'then hop');
  const tx = (r: number, c: number) => [gx(g, c), gy(g, r)] as const;
  const [ax, ay] = tx(3, 4), [bx, by] = tx(3, 3);
  const chain: [string, number][] = [['1', wf(scene, 4, 'one')], ['3', wf(scene, 4, 'three')], ['5', wf(scene, 4, 'five')], ['7', wf(scene, 4, 'seven')], ['9', wf(scene, 4, 'nine')]];
  const times = [chain[0][1], chain[1][1], chain[2][1], chain[3][1], chain[4][1]];
  return (
    <>
      <Grid g={g} cell={cell} />
      <Bug g={g} track={bt} />
      {/* L1: ? over the far light tiles */}
      <Win from={far} to={L2}>
        <Label x={gx(g, 4)} y={gy(g, 3) - 44} start={far} center size={80} weight={900} color={VIO}>?</Label>
        <Label x={gx(g, 3)} y={gy(g, 4) - 44} start={far + 6} center size={80} weight={900} color={VIO}>?</Label>
      </Win>
      <Label x={PX} y={210} start={wf(scene, 0, 'exactly')} end={L2} size={56} w={940}>
        Reach every light square in exactly <span style={{ opacity: ease(f, wf(scene, 0, 'nine'), 8), color: VIO }}>9</span> steps?
      </Label>
      {/* L2: fewest steps = row + column */}
      <Label x={PX} y={200} start={wf(scene, 1, 'steps right')} end={L3} size={56} w={940}>fewest steps = steps right + steps down</Label>
      {/* L3 */}
      <Chip x={PX} y={250} start={wf(scene, 2, 'more than seven', 2)} end={L5} color={AMB} size={64}>max 7</Chip>
      {/* L4: hop to a neighbour and straight back */}
      <Svg>
        <Arrow x1={ax - 30} y1={ay - 26} x2={bx + 28} y2={by - 26} color={VIO} w={9} o={ease(f, hopOut, 8) * (1 - ease(f, hopBack + 20, 10)) * (f < L5 ? 1 : 0)} />
        <Arrow x1={bx + 30} y1={by + 26} x2={ax - 28} y2={ay + 26} color={AMB} w={9} o={ease(f, hopBack, 8) * (1 - ease(f, L5 + 10, 10))} />
      </Svg>
      {/* L5 */}
      <EqSplit x={PX} y={250} size={64} parts={[[T`7`, wf(scene, 4, 'adds')], [T`+\,2`, wf(scene, 4, 'two')], [T`=\,9`, wf(scene, 4, 'becomes nine', 1)]]} end={INF} lastColor={OK} />
      <div style={{ position: 'absolute', left: PX, top: 360, display: 'flex', alignItems: 'center', gap: 16 }}>
        {chain.map(([t], i) => {
          const tt = times[i];
          const arrow = i > 0 ? Math.max(times[i - 1], tt) : INF;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {i > 0 && <span style={{ fontSize: 52, fontWeight: 900, color: MUT, opacity: ease(f, arrow, 8) }}>→</span>}
              <span style={{ fontSize: 56, fontWeight: 900, color: VIO, background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, padding: '0 22px', opacity: ease(f, tt, 8), transform: `scale(${0.8 + 0.2 * ease(f, tt, 10)})` }}>{t}</span>
            </div>
          );
        })}
      </div>
      {/* L6, L7 */}
      <EqSplit x={PX} y={500} size={64} parts={[[T`25`, wf(scene, 5, 'twenty-five')], [T`-`, wf(scene, 5, 'minus')], [T`13`, wf(scene, 5, 'thirteen')], [T`=\,12`, L7 + 2]]} lastColor={OK} />
      <ChoiceRow x={880} y={700} start={wf(scene, 5, 'twenty-five')} greenAt={L7 + 2} />
      <Confetti x={1280} y={740} start={L7 + 2} seed={12} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: step numbers ----------
const S2_G: G = { ox: 260, oy: 215, u: 120, n: 5 };
const PX2 = 960;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = S2_G;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8), L10 = at(scene, 9);
  const fadeCol = wf(scene, 0, 'instead of');
  const zero = wf(scene, 1, 'zero'), four = wf(scene, 1, 'four');
  const axT = (k: number) => zero + Math.round(((four - zero) * k) / 4);
  const tRow = wf(scene, 1, 'its row'), tCol = wf(scene, 1, 'its column');
  const stripe0 = wf(scene, 2, 'zero'), stripe8 = wf(scene, 2, 'eight');
  const sweep = wf(scene, 2, 'each diagonal');
  const dT = (d: number) => (d === 0 ? stripe0 : d === 8 ? stripe8 : sweep + (d - 1) * 6);
  const odd: Record<number, number> = { 1: wf(scene, 5, 'one'), 3: wf(scene, 5, 'three'), 5: wf(scene, 5, 'five'), 7: wf(scene, 5, 'seven') };
  const oddOn = wf(scene, 5, 'odd stripes');
  const cnt: [number, number][] = [[1, wf(scene, 5, 'two')], [3, wf(scene, 5, 'four')], [5, wf(scene, 5, 'four', 0, 0, 1)], [7, wf(scene, 5, 'two', 0, 0, 1)]];
  const cell = (r: number, c: number): Cell => {
    const d = r + c;
    let v = mixv(checkV(r, c), PLAINV, ease(f, fadeCol, 14));
    if (isDark(r, c)) v = mixv(v, BGV, 0.7 * (1 - ease(f, fadeCol, 14)));
    v = mixv(v, bandPastel(d), ease(f, dT(d), 10));
    // L6: only the odd stripes stay lit
    if (d % 2 === 0) v = mixv(v, PLAINV, ease(f, oddOn, 12));
    let ring: string | undefined;
    if (d === 0 && f >= stripe0 && f < L4) ring = AMB;
    if (d === 8 && f >= stripe8 && f < L4) ring = AMB;
    if (r === 2 && c === 3 && f >= wf(scene, 1, 'each square') && f < sweep) ring = AMB;
    if (d % 2 === 1 && odd[d] !== undefined && f >= odd[d] && f < L7) ring = bandStrong(d);
    let label: React.ReactNode;
    if (f >= dT(d)) label = d;
    else if (r === 2 && c === 3 && f >= tCol + 4) label = <span style={{ fontSize: 48 }}>2+3</span>;
    return { fill: css(v), ring, label, labelColor: d % 2 === 0 && f >= oddOn ? '#9aa3b0' : C.ink };
  };
  const bugT: Trk = [[L4 + 2, 2, 2], [wf(scene, 3, 'the row'), 3, 2], [wf(scene, 3, 'the column'), 3, 3]];
  // L5: a number line with a hopping marker
  const nx0 = 1000, nx1 = 1830, ny = 560;
  const px = (v: number) => nx0 + ((nx1 - nx0) * v) / 9;
  const path = [0, 1, 2, 1, 2, 3, 4, 3, 4, 5];
  const h0 = wf(scene, 4, 'change by') + 4;
  const hopT = (i: number) => h0 + i * 7;
  let mk = 0, mkLift = 0;
  path.forEach((v, i) => {
    if (i === 0) return;
    const t = hopT(i - 1);
    if (f >= t) {
      const e = ease(f, t, 7);
      mk = path[i - 1] + (v - path[i - 1]) * e;
      mkLift = Math.sin(Math.PI * e) * 34;
    }
  });
  const oddW = wf(scene, 4, 'odd');
  const chipsX = (k: number) => PX2 + k * 215;
  return (
    <>
      <Grid g={g} cell={cell} />
      {/* axis numbers */}
      {range(5).map((k) => (
        <div key={k}>
          <Label x={gx(g, k)} y={g.oy - 76} start={axT(k)} center size={56} weight={900} color={f >= tCol && k === 3 && f < sweep ? '#c77a00' : MUT}>{k}</Label>
          <Label x={g.ox - 52} y={gy(g, k) - 34} start={axT(k)} center size={56} weight={900} color={f >= tRow && k === 2 && f < sweep ? '#c77a00' : MUT}>{k}</Label>
        </div>
      ))}
      <Win from={0} to={L4}>
        <Bug g={g} track={[[0, 0, 0]]} />
      </Win>
      <Win from={L4} to={L5}>
        <Bug g={g} track={bugT} />
      </Win>
      {/* L1 */}
      <Chip x={PX2} y={200} start={wf(scene, 0, 'instead of', 1)} end={L3} color={VIO} size={56}>row + column</Chip>
      {/* L3 */}
      <Label x={PX2} y={200} start={wf(scene, 2, 'each diagonal')} end={L4} size={56} w={900}>each diagonal stripe: one number</Label>
      {/* L4 */}
      <Win from={wf(scene, 3, 'up or')} to={L5}>
        <Chip x={PX2} y={230} start={wf(scene, 3, 'up')} color={VIO} soft size={56}>5 → 6</Chip>
        <Chip x={PX2 + 280} y={230} start={wf(scene, 3, 'down')} color={VIO} soft size={56}>5 → 4</Chip>
        <Chip x={PX2} y={350} start={wf(scene, 3, 'by one', 1)} color={AMB} size={64}>±1</Chip>
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <div style={{ position: 'absolute', left: nx0 - 30, top: ny - 4, width: nx1 - nx0 + 60, height: 8, borderRadius: 4, background: '#8d9ab3' }} />
        {range(10).map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: px(v) - 2, top: ny - 16, width: 4, height: 32, borderRadius: 2, background: '#8d9ab3' }} />
            <div style={{ position: 'absolute', left: px(v) - 40, top: ny + 24, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: v % 2 === 1 && f >= oddW ? VIO : MUT }}>{v}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: px(mk) - 28, top: ny - 28 - mkLift, width: 56, height: 56, borderRadius: '50%', background: VIO, boxShadow: '0 4px 12px rgba(123,97,255,0.45)', opacity: ease(f, wf(scene, 4, 'zero'), 8) }} />
      </Win>
      <EqSplit x={PX2} y={690} end={L6} size={60} parts={[[W('9 changes of 1'), wf(scene, 4, 'nine')], [W('→ odd', VIO), oddW]]} />
      {/* L6 */}
      <Win from={L6} to={L10}>
        {cnt.map(([d, t], k) => (
          <div key={d}>
            <Chip x={chipsX(k)} y={220} start={odd[d]} color={bandStrong(d)} size={60}>{d}</Chip>
            <Chip x={chipsX(k) + 6} y={340} start={t} color={bandStrong(d)} soft size={60}>{[2, 4, 4, 2][k]}</Chip>
          </div>
        ))}
      </Win>
      {/* L7 */}
      <EqSplit x={PX2} y={480} end={L10} size={56} parts={[[W('≤ 7', VIO), wf(scene, 6, 'seven')], [W('→ hop back and forth', C.ink), wf(scene, 6, 'back and forth')], [W('→ 9', OK), wf(scene, 6, 'nine')]]} />
      {/* L8, L9 */}
      <EqSplit x={PX2} y={600} end={L10} size={64} parts={[[T`2`, wf(scene, 7, 'two')], [T`+\,4`, wf(scene, 7, 'four')], [T`+\,4`, wf(scene, 7, 'four', 0, 0, 1)], [T`+\,2`, wf(scene, 7, 'two', 0, 0, 1)], [T`=`, wf(scene, 7, 'equals')], [T`12`, L9 + 2]]} lastColor={OK} />
      <Win from={L9 + 2} to={L10}>
        <Confetti x={1700} y={730} start={L9 + 2} seed={7} />
        <Badge x={1700} y={700} value="12" start={L9 + 2} />
      </Win>
      <Chime start={lineEnd(scene, 8)} />
      {/* L10 */}
      <Win from={L10} to={INF}>
        <Chip x={PX2} y={170} start={L10 + 2} color={VIO} size={64}>When to use it</Chip>
        <Label x={PX2} y={310} start={wf(scene, 10, 'when')} size={60} w={880}>Need exact distances</Label>
        <Label x={PX2} y={470} start={wf(scene, 10, 'the numbers')} size={60} w={880} color={GRN}>→ step numbers show them</Label>
      </Win>
          </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; voice: [number, number]; head: string; children: React.ReactNode }> = ({ x, y, start, voice, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a = ease(f, voice[0] - 2, 8) * (1 - ease(f, voice[1] - 2, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (0.5 + 0.5 * a) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 345, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 30, top: y + 14, fontSize: 60, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        {head.split(' ')[0]}<span style={{ color: C.ink, marginLeft: 22 }}>{head.split(' ')[1]}</span>
      </div>
      {children}
    </div>
  );
};
const AMBP: RGB = [255, 233, 184];
const REDP: RGB = [252, 205, 205];
const PATH9: [number, number][] = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [4, 3]];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const xE = 60, yE = 125, xC = 980, yC = 125, xD = 60, yD = 490, xA = 980, yA = 490;
  const gT = (x: number, y: number): G => ({ ox: x + 28, oy: y + 100, u: 44, n: 5 });
  const gE = gT(xE, yE), gC = gT(xC, yC), gD = gT(xD, yD), gA = gT(xA, yA);
  // E: every square lit, then the dark ones crossed out
  const eLit = wf(scene, 0, 'every square'), eX = wf(scene, 0, 'dark ones');
  // C: dark squares lit
  const cLit = wf(scene, 1, 'dark squares');
  // D
  const dStart = wf(scene, 2, 'the start'), dGreen = wf(scene, 3, 'dark squares'), dRed = wf(scene, 3, 'wrong color');
  // A
  const aT0 = wf(scene, 4, 'one square'), aT1 = wf(scene, 4, 'each step') + 12;
  const aDots = wf(scene, 5, 'every square');
  const pathPts = PATH9.map(([r, c]) => `${gx(gA, c)},${gy(gA, r)}`).join(' ');
  const trace = ease(f, aT0, aT1 - aT0);
  const lights: [number, number][] = [];
  range(5).forEach((r) => range(5).forEach((c) => { if (!isDark(r, c)) lights.push([r, c]); }));
  return (
    <>
      <TrapCard x={xE} y={yE} start={0} voice={[0, L2]} head="E 25">
        <Grid g={gE} cell={(r, c) => {
          void r; void c;
          return { fill: css(mixv(PLAINV, AMBP, ease(f, eLit, 10))) };
        }} />
        <Svg>
          {range(5).flatMap((r) => range(5).map((c) => isDark(r, c) ? <Cross key={`${r}${c}`} x={gx(gE, c)} y={gy(gE, r)} r={11} w={6} o={ease(f, eX + (r + c) * 2, 8)} /> : null))}
        </Svg>
        <EqSplit x={xE + 290} y={yE + 100} size={64} parts={[[T`5 \times 5 =`, 4], [T`25`, 8]]} lastColor={RED} />
        <Label x={xE + 290} y={yE + 220} start={wf(scene, 0, 'rules out')} size={52} color={RED}>dark ones are out</Label>
      </TrapCard>
      <TrapCard x={xC} y={yC} start={L2} voice={[L2, L3]} head="C 13">
        <Grid g={gC} cell={(r, c) => ({ fill: css(isDark(r, c) ? mixv(PLAINV, DARKV, ease(f, cLit, 10)) : PLAINV) })} />
        <Label x={xC + 290} y={yC + 110} start={wf(scene, 1, "corner's")} size={52} w={560}>the corner's color</Label>
        <Label x={xC + 290} y={yC + 230} start={wf(scene, 1, 'even number')} size={52} w={560} color={RED}>even steps → dark</Label>
      </TrapCard>
      <TrapCard x={xD} y={yD} start={L3} voice={[L3, L5]} head="D 24">
        <Grid g={gD} cell={(r, c) => {
          let v: RGB = mixv(PLAINV, AMBP, ease(f, wf(scene, 2, 'every square'), 10));
          if (r === 0 && c === 0) v = mixv(v, PLAINV, ease(f, dStart, 8));
          else if (isDark(r, c)) { v = mixv(v, DARKV, ease(f, dGreen, 10)); v = mixv(v, REDP, ease(f, dRed, 8)); }
          return { fill: css(v) };
        }} />
        <Svg><Cross x={gx(gD, 0)} y={gy(gD, 0)} r={14} w={7} o={ease(f, dStart, 8)} /></Svg>
        <Label x={xD + 290} y={yD + 100} start={wf(scene, 2, 'every square')} end={L4} size={52}>all but the start</Label>
        <Eq x={xD + 290} y={yD + 170} start={wf(scene, 2, 'except')} end={L4} tex={T`=\,24`} size={64} color={RED} />
        <Label x={xD + 290} y={yD + 110} start={dRed} size={52} color={RED}>wrong color</Label>
        <EqSplit x={xD + 290} y={yD + 190} size={52} parts={[[W('after'), wf(scene, 3, 'after')], [W('9 steps'), wf(scene, 3, 'after nine', 1)]]} />
      </TrapCard>
      <TrapCard x={xA} y={yA} start={L5} voice={[L5, INF]} head="A 9">
        <Grid g={gA} cell={() => ({})} />
        <Svg>
          <polyline points={pathPts} fill="none" stroke={VIO} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} />
          {lights.map(([r, c], i) => (
            <circle key={i} cx={gx(gA, c)} cy={gy(gA, r)} r={13 * pop(f, aDots + i * 3)} fill={VIO} opacity={f >= aDots + i * 3 ? 1 : 0} />
          ))}
        </Svg>
        <Label x={xA + 290} y={yA + 110} start={wf(scene, 4, 'each step')} end={L6} size={52} w={560}>1 square per step</Label>
        <Label x={xA + 290} y={yA + 110} start={wf(scene, 5, 'some path')} size={52} w={560}>any path could end here</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const G6: G = { ox: 160, oy: 170, u: 100, n: 6 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Grid g={G6} cell={() => ({})} />
    <Bug g={G6} track={[[0, 0, 0]]} />
    <VCard x={880} y={200} w={980} s1={0} s2={at(scene, 1)} m6={wf(scene, 0, 'six by six')} n8={wf(scene, 1, 'eight')} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G6;
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const fill0 = wf(scene, 0, "corner's");
  const tenT = wf(scene, 1, 'ten');
  const okT = wf(scene, 1, 'or fewer', 0, -14);
  const okLabels: [number, number, number][] = [[4, 4, 8], [3, 5, 8], [5, 3, 8]];
  const farT = wf(scene, 2, 'far corner');
  const pill = (txt: number, color: string) => (
    <span style={{ background: '#fff', color, border: `4px solid ${color}`, borderRadius: 16, padding: '0 10px', fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>{txt}</span>
  );
  const cell = (r: number, c: number): Cell => {
    const p = ease(f, fill0 + (r + c) * 5, 8);
    let v = mixv(PLAINV, checkV(r, c), p);
    let label: React.ReactNode;
    if (r === 5 && c === 5 && f >= tenT) label = pill(10, RED);
    okLabels.forEach(([lr, lc, n], i) => { if (r === lr && c === lc && f >= okT + i * 6 && f >= L2) label = pill(n, '#079b64'); });
    if (r === 5 && c === 5 && f >= farT) v = mixv(v, REDP, ease(f, farT, 10));
    return { fill: css(v), label };
  };
  return (
    <>
      <Grid g={g} cell={cell} />
      <Bug g={g} track={[[0, 0, 0]]} />
      <Svg>
        <Cross x={gx(g, 5) + 26} y={gy(g, 5) - 28} r={11} w={6} o={ease(f, tenT + 8, 8) * (1 - ease(f, farT, 8))} />
        <Cross x={gx(g, 5)} y={gy(g, 5)} r={40} w={12} o={ease(f, farT, 10)} />
      </Svg>
      <EqSplit x={880} y={190} size={60} parts={[[W('8 is even'), wf(scene, 0, 'eight')], [W('→ dark', GRN), wf(scene, 0, "corner's")]]} />
      <EqSplit x={880} y={290} size={64} parts={[[T`36 \div 2`, wf(scene, 0, 'thirty-six')], [T`=\,18`, wf(scene, 0, 'eighteen')]]} />
      <EqSplit x={880} y={420} size={64} parts={[[T`18`, wf(scene, 2, 'eighteen')], [T`-\,1`, wf(scene, 2, 'minus')], [T`=\,17`, L4 + 2]]} lastColor={OK} />
      <Chip x={880} y={560} start={L4 + 2} color={OK} size={84}>17 squares</Chip>
      <Confetti x={1560} y={640} start={L4 + 2} seed={17} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const flips = wf(scene, 0, 'other');
  const g2: G = { ox: 740, oy: 330, u: 88, n: 5 };
  const g3: G = { ox: 735, oy: 200, u: 90, n: 5 };
  const march = wf(scene, 2, 'march');
  const coin: Trk = PATH9.map(([r, c], i): [number, number, number] => [i === 0 ? 0 : march + (i - 1) * 8, r, c]);
  const sw = [GRN, '#fff', GRN, '#fff'];
  return (
    <>
      {/* L1 */}
      <Label x={960} y={230} start={wf(scene, 0, 'odd')} end={L2} center size={80} weight={900}>Odd steps → other color</Label>
      <Win from={flips} to={L2}>
        {sw.map((col, k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: 605 + k * 200, top: 400, width: 110, height: 110, borderRadius: 16, boxSizing: 'border-box', background: col, border: `5px solid ${col === '#fff' ? '#9aa3b0' : GRN}`, opacity: ease(f, flips + k * 8, 8) }} />
            {k < 3 && <div style={{ position: 'absolute', left: 605 + k * 200 + 120, top: 416, fontSize: 72, fontWeight: 900, color: VIO, opacity: ease(f, flips + k * 8 + 4, 8) }}>⇄</div>}
          </div>
        ))}
      </Win>
      <Label x={960} y={600} start={wf(scene, 0, 'even')} end={L2} center size={72} weight={900} color={VIO}>Even steps → same color</Label>
      {/* L2 */}
      <Label x={960} y={190} start={wf(scene, 1, 'check')} end={L3} center size={76} weight={900}>Is every square of that color close enough?</Label>
      <Win from={wf(scene, 1, 'every square')} to={L3}>
        <Grid g={g2} cell={(r, c) => {
          const lit = f >= wf(scene, 1, 'close enough');
          return { fill: css(isDark(r, c) ? mixv(PLAINV, BGV, 0.5) : lit ? mixv(LIGHTV, [214, 246, 230], 1) : LIGHTV), ring: !isDark(r, c) && lit ? OK : undefined, label: !isDark(r, c) ? r + c : undefined, labelColor: C.ink };
        }} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={INF}>
        <Grid g={g3} cell={(r, c) => ({ fill: css(checkV(r, c)) })} />
        <Bug g={g3} track={coin} coin />
      </Win>
      <SignOff start={wf(scene, 2, 'have fun') - 14} text="Have fun exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-color': Color1,
  'sol1-reach': Reach,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the plain grid, the bug and a wiggly 9-step path ending near a "?".
export const Thumb: React.FC = () => {
  const g: G = { ox: 0, oy: 0, u: 118, n: 5 };
  const wig: [number, number][] = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2], [3, 3], [3, 4], [2, 4], [2, 3]];
  const pts = wig.map(([r, c]) => `${gx(g, c)},${gy(g, r)}`).join(' ');
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Could It', 'Land', <span key="u" style={{ color: RED }}>Here?</span>]}>
      <div style={{ position: 'relative', width: 590, height: 590 }}>
        <Grid g={g} cell={(r, c) => (r === 4 && c === 3 ? { fill: css(mixv(PLAINV, [255, 226, 160], 1)), label: <span style={{ fontSize: 100, color: RED }}>?</span> } : {})} />
        <svg width={590} height={590} viewBox="0 0 590 590" style={{ position: 'absolute', left: 0, top: 0 }}>
          <polyline points={pts} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 17" />
        </svg>
        <Bug g={g} track={[[0, 0, 0]]} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
