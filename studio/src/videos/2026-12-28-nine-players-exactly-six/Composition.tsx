import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-nine-players-exactly-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa3ad';
const PALE = '#cfd6dd';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json); throws when the phrase is missing. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type Pt = { x: number; y: number };
const RP = (n: number, cx: number, cy: number, r: number, a0 = -90): Pt[] =>
  range(n).map((i) => ({ x: cx + r * Math.cos(((a0 + (360 * i) / n) * Math.PI) / 180), y: cy + r * Math.sin(((a0 + (360 * i) / n) * Math.PI) / 180) }));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const morph = (a: Pt[], b: Pt[], k: number): Pt[] => a.map((p, i) => ({ x: lerp(p.x, b[i].x, k), y: lerp(p.y, b[i].y, k) }));
const RING9 = RP(9, 560, 470, 270);
// seats chosen so no arrow to an outsider runs through another player
const SQ: Pt[] = [{ x: 1150, y: 180 }, { x: 1350, y: 310 }, { x: 1350, y: 460 }, { x: 1150, y: 590 }];
const C5 = RP(5, 540, 450, 220, -78);
const C3 = RP(3, 540, 450, 200, -65);
const BUILD5 = [...C5, ...SQ];
const BUILD3 = [...C3, ...SQ];
const R7 = RP(7, 560, 470, 240);

// ---------- building blocks ----------
type TokProps = {
  pts: Pt[];
  size?: number;
  color: (i: number, f: number) => string;
  ring?: (i: number, f: number) => string | undefined;
  glow?: (i: number, f: number) => boolean;
  start?: number;
  end?: number;
};
const Tokens: React.FC<TokProps> = ({ pts, size = 64, color, ring, glow, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {pts.map((p, i) => {
        const rg = ring?.(i, f);
        const gl = glow?.(i, f);
        return (
          <div key={i} style={{ position: 'absolute', left: p.x - size / 2, top: p.y - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', background: color(i, f), border: rg ? `6px solid ${rg}` : '4px solid rgba(255,255,255,0.7)', boxShadow: gl ? `0 0 ${18 + 8 * Math.sin(f / 5)}px #f5b301` : '0 3px 10px rgba(30,40,80,0.18)' }} />
        );
      })}
    </div>
  );
};

type Ar = { a: Pt; b: Pt; start: number; color?: string; w?: number; op?: number | ((f: number) => number); end?: number; dur?: number; head?: boolean };
const Arrows: React.FC<{ items: Ar[]; pad?: number }> = ({ items, pad = 36 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {items.map((it, k) => {
        if (f < it.start || f >= (it.end ?? INF)) return null;
        const p = ease(f, it.start, it.dur ?? 10);
        const dx = it.b.x - it.a.x, dy = it.b.y - it.a.y;
        const L = Math.hypot(dx, dy);
        const ux = dx / L, uy = dy / L;
        const w = it.w ?? 4;
        const hp = pad;
        const ax = it.a.x + ux * pad, ay = it.a.y + uy * pad;
        const bx = it.b.x - ux * hp, by = it.b.y - uy * hp;
        const tx = ax + (bx - ax) * p, ty = ay + (by - ay) * p;
        const o = (typeof it.op === 'function' ? it.op(f) : it.op ?? 1) * Math.min(1, p * 2);
        const hs = 12 + w * 2;
        return (
          <g key={k} opacity={o} stroke={it.color ?? VIO} fill={it.color ?? VIO}>
            <line x1={ax} y1={ay} x2={tx} y2={ty} strokeWidth={w} strokeLinecap="round" />
            {it.head !== false && (
              <polygon points={`${tx},${ty} ${tx - ux * hs - uy * hs * 0.6},${ty - uy * hs + ux * hs * 0.6} ${tx - ux * hs + uy * hs * 0.6},${ty - uy * hs - ux * hs * 0.6}`} stroke="none" />
            )}
          </g>
        );
      })}
    </svg>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const BigMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 120, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, start))})`, fontSize: size, fontWeight: 900, color, lineHeight: 1 }}>{children}</div>;
};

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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Small pill beside a token: pieces fade in at their own frames. */
const Bdg: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; color?: string }> = ({ x, y, parts, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', background: '#fff', borderRadius: 999, padding: '4px 20px', border: `4px solid ${GREY}`, fontSize: 48, fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 6) }}>{t}</span>
      ))}
    </div>
  );
};

const LTag: React.FC<{ x: number; y: number; start: number; bounce?: boolean; end?: number }> = ({ x, y, start, bounce = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const drop = (1 - ease(f, start, 10)) * -60;
  const bn = bounce ? -Math.abs(Math.sin((f - start) / 6)) * 26 : 0;
  return (
    <div style={{ position: 'absolute', left: x - 32, top: y - 32 + drop + bn, width: 64, height: 64, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6), boxShadow: '0 3px 10px rgba(30,40,80,0.2)' }}>L</div>
  );
};

/** The 36 win cells (4 rows of 9): `cell` gives a fill colour or undefined for an empty outline. */
const Cells: React.FC<{ x: number; y: number; start: number; end?: number; cell: (i: number, f: number) => string | undefined }> = ({ x, y, start, end = INF, cell }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(36).map((i) => {
        const col = cell(i, f);
        return <div key={i} style={{ position: 'absolute', left: x + (i % 9) * 54, top: y + Math.floor(i / 9) * 54, width: 46, height: 46, borderRadius: 8, boxSizing: 'border-box', border: `3px solid ${col ?? GREY}`, background: col ?? '#fff' }} />;
      })}
    </div>
  );
};

// loss slots (2 per token), radially outside the ring
const slotPts = (tk: number[]) =>
  tk.flatMap((t) => {
    const ang = ((-90 + 40 * t) * Math.PI) / 180;
    const rx = 560 + 335 * Math.cos(ang), ry = 470 + 335 * Math.sin(ang);
    return range(2).map((k) => ({ x: rx + (k - 0.5) * 40 * -Math.sin(ang), y: ry + (k - 0.5) * 40 * Math.cos(ang), t }));
  });
const Slots: React.FC<{ toks: number[]; start: number; end?: number; fill: (n: number) => number | undefined }> = ({ toks: tk, start, end = INF, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {slotPts(tk).map((s, n) => {
        const fl = fill(n);
        const filled = fl !== undefined && f >= fl;
        return (
          <div key={n} style={{ position: 'absolute', left: s.x - 15, top: s.y - 15, width: 30, height: 30, boxSizing: 'border-box', borderRadius: 6, border: `4px solid ${GREY}`, background: filled ? RED : '#fff', opacity: ease(f, start + s.t * 3, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${filled ? Math.min(1.1, pop(f, fl!)) : 1})` }} />
        );
      })}
    </>
  );
};

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 700, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: Math.max(48, sz), fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      In a chess tournament, each of 9 players {mk(m1, 'plays each other player once')}, and {mk(m2, 'no game is a draw')}. What is {mk(m3, 'the largest possible number')} of players who win {mk(m4, 'exactly 6 games')}?
    </div>
  );
};
const CHOICES = ['3', '4', '5', '6', '7'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{
  x: number; y: number; size: number; gap?: number; start?: number; end?: number; pulses?: number[]; greenAt?: number; shake?: [number, number, number][];
}> = ({ x, y, size, gap = 22, start = 0, end = INF, pulses = [], greenAt = INF, shake }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const sh = (shake ?? []).find((q) => q[0] === i && f >= q[1] && f < q[2]);
        const dx = sh ? Math.sin((f - sh[1]) * 1.3) * 9 * (1 - ease(f, sh[2] - 14, 14)) : 0;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : sh ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `translateX(${dx}px) scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span>&nbsp;{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Board: React.FC = () => (
  <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 730, borderRadius: 36, opacity: 0.06, background: 'repeating-conic-gradient(#333 0% 25%, transparent 0% 50%) 0 0 / 120px 120px' }} />
);

const grey = () => GREY;
const grp = (n: number, col: string, from = 0) => (i: number, f: number) => (i < n && f >= from ? col : GREY);
const pairs = (idx: number[]): [number, number][] => idx.flatMap((a) => idx.filter((b) => b > a).map((b) => [a, b] as [number, number]));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Board />
      <Tokens pts={RING9} color={grey} />
      <Label x={1350} y={380} start={wf(scene, 0, 'six')} size={72} weight={900}>6 wins</Label>
      <BigMark x={1350} y={560} start={wf(scene, 0, 'guess')} size={200} color={VIO}>?</BigMark>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pts = RP(9, lerp(560, 330, k), lerp(470, 420, k), lerp(270, 162, k));
  const pulses = ['three', 'four', 'five', 'six', 'seven'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Tokens pts={pts} size={lerp(64, 44, k)} color={grey} />
      <QCard w={1160} sz={50} y={150} m1={wf(scene, 2, 'each other player')} m2={wf(scene, 2, 'no game')} m3={wf(scene, 3, 'largest possible number')} m4={wf(scene, 3, 'exactly six games')} />
      <ChoiceRow x={700} y={600} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const RINGQ = RP(9, 330, 420, 162);
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f1 = wf(scene, 1, 'many');
  return (
    <>
      <Tokens
        pts={RINGQ}
        size={44}
        color={(i, f) => {
          if (i === 0 && f < L2) return GRN;
          // a wave of two or three at a time: no fixed group, so no count is suggested
          const k = (f - f1 - i * 7) % 63;
          return f >= f1 + i * 7 && k < 18 ? GRN : GREY;
        }}
      />
      <Arrows items={RINGQ.slice(1).map((p, k) => ({ a: RINGQ[0], b: p, start: wf(scene, 0, 'eight') + k * 2, color: GREY, w: 3, op: 0.55, head: false, end: L2 }))} pad={22} />
      <QCard w={1160} sz={50} y={150} start={-20} />
      <EqSplit x={700} y={460} parts={[[T`8`, wf(scene, 0, 'eight')], [T`\;\text{games each}`, wf(scene, 0, 'games')]]} />
      <EqSplit x={700} y={543} parts={[[T`6 \text{ wins}`, wf(scene, 0, 'six')], [T`\rightarrow \text{ exactly } 2 \text{ losses}`, wf(scene, 0, 'two')]]} />
      <Label x={700} y={632} center={false} start={wf(scene, 1, 'as many')} size={52} color={VIO}>as many players as possible, all at once</Label>
      <ChoiceRow x={700} y={712} size={54} start={-20} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const pts = RP(9, 230, 620, 140);
  return (
    <>
      <Tokens pts={pts} size={40} color={grey} />
      <QCard w={1280} sz={50} x={60} y={128} />
      <ChoiceRow x={470} y={620} size={50} />
      <Countdown scene={scene} seconds={5} x={1620} y={580} tick={TICK} />
    </>
  );
};

// ---------- solution 1: add up the wins ----------
const Games: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const t0 = wf(scene, 1, 'meets');
  const flash = wf(scene, 2, 'twice');
  const cellAt = wf(scene, 3, 'every');
  return (
    <>
      <Tokens pts={RING9} color={grey} ring={(i, f) => ((i === 0 || i === 4) && f >= flash && f < flash + 34 ? '#333' : undefined)} />
      <Arrows items={RING9.slice(1).map((p, k) => ({ a: RING9[0], b: p, start: t0 + k * 3, color: GREY, w: 3, op: 0.55, head: false, end: L2 }))} pad={30} />
      <Arrows items={[{ a: RING9[0], b: RING9[4], start: flash, color: AMB, w: 9, head: false, op: (f) => (f < flash + 34 ? 1 : 0), end: L3 }]} pad={30} />
      <EqSplit x={1050} y={230} end={L3} parts={[[T`9 \times 8`, wf(scene, 1, 'nine', 0, 0, 1)], [T`= 72`, wf(scene, 1, 'seventy-two')]]} />
      <EqSplit x={1050} y={340} end={L3} parts={[[T`72 \div 2`, wf(scene, 2, 'half')], [T`= 36 \text{ games}`, wf(scene, 2, 'thirty-six')]]} />
      <Cells x={1050} y={330} start={cellAt - 4} cell={(i, f) => (f >= cellAt + i * 1.5 ? VIO : undefined)} />
      <Label x={1050} y={560} center={false} start={wf(scene, 3, 'thirty-six')} size={64} weight={900} color={VIO}>36 wins</Label>
      <div style={{ display: 'none' }}>{L1}</div>
    </>
  );
};

const BarX = 1050, BarY = 250;
const Test: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const sev = wf(scene, 0, 'seven');
  const fill6 = wf(scene, 1, 'every');
  const take = wf(scene, 4, 'take');
  const th30 = wf(scene, 5, 'thirty');
  const leaves = wf(scene, 5, 'leaves');
  const perfect = wf(scene, 6, 'perfect');
  const others = [6, 7, 8], four = [5, 6, 7, 8];
  const cell = (i: number, f: number): string | undefined => {
    if (f >= L6) return i < 30 ? AMB : f >= perfect ? VIO : f >= leaves ? PALE : undefined;
    if (f >= L5) return i < 30 && f >= th30 ? AMB : f >= leaves ? PALE : undefined;
    if (f >= L4) return i >= 33 && f >= take ? VIO : GRN;
    if (f >= fill6) return f >= fill6 + i ? GRN : PALE;
    return PALE;
  };
  return (
    <>
      <Tokens
        pts={RING9}
        color={(i, f) => (f >= L5 ? (i < 5 ? AMB : GREY) : f >= L1 ? (i < 6 ? GRN : GREY) : i < 7 && f >= sev + i * 3 ? GRN : GREY)}
        ring={(i, f) => (f >= take && f < L5 && others.includes(i) ? '#333' : undefined)}
      />
      <Label x={BarX} y={170} center={false} start={0} size={56} color={VIO}>36 wins in total</Label>
      <Cells x={BarX} y={BarY} start={0} cell={cell} />
      {/* L0 */}
      <EqSplit x={1050} y={470} end={L1} parts={[[T`7 \times 6`, wf(scene, 0, 'seven', 0, 0, 1)], [T`= 42`, wf(scene, 0, 'forty-two')]]} />
      <EqSplit x={1050} y={555} end={L1} color={RED} parts={[[T`42 > 36`, wf(scene, 0, 'too')]]} />
      {/* L1 */}
      <EqSplit x={1050} y={470} end={L5} parts={[[T`6 \times 6`, wf(scene, 1, 'times')], [T`= 36`, wf(scene, 1, 'thirty-six')]]} />
      {/* L2, L3 */}
      <Label x={560} y={440} start={wf(scene, 2, 'nothing')} end={L3} size={64} weight={900} color={RED}>0 wins?</Label>
      <Arrows items={pairs(others).map(([a, b], k) => ({ a: RING9[a], b: RING9[b], start: wf(scene, 3, 'play') + k * 6, color: VIO, w: 6, head: false, end: L5 }))} />
      <Label x={560} y={440} start={wf(scene, 3, 'three', 0, 0, 1)} end={L4} size={64} weight={900} color={VIO}>3 games</Label>
      {/* L4 */}
      <EqSplit x={1050} y={555} end={L5} parts={[[T`36 - 3`, wf(scene, 4, 'three', 0, 0, 1)], [T`= 33`, wf(scene, 4, 'thirty-three')]]} />
      <EqSplit x={1050} y={640} end={L5} color={RED} parts={[[T`33 < 36`, wf(scene, 4, 'not thirty-six', 1)]]} />
      <BigMark x={560} y={470} start={wf(scene, 4, 'impossible')} end={L5} size={300} color={RED}>✗</BigMark>
      {/* L5 */}
      <EqSplit x={1050} y={470} end={L6 + 400} parts={[[T`5 \times 6`, wf(scene, 5, 'times')], [T`= 30`, th30]]} />
      <EqSplit x={1050} y={555} end={L6 + 400} parts={[[T`36 - 30`, leaves], [T`= 6`, wf(scene, 5, 'leaves six', 1)]]} />
      {/* L6 */}
      <Arrows items={pairs(four).map(([a, b], k) => ({ a: RING9[a], b: RING9[b], start: wf(scene, 6, 'play') + k * 6, color: VIO, w: 6, head: false }))} />
      <EqSplit x={1050} y={640} parts={[[T`4 \times 3`, wf(scene, 6, 'times')], [T`{}\div 2`, wf(scene, 6, 'over')], [T`= 6`, wf(scene, 6, 'six')]]} />
      <Chip x={1050} y={735} start={wf(scene, 6, 'perfect')} color={VIO} soft size={52}>a perfect fit</Chip>
    </>
  );
};

// ---------- solution 1: build the schedule ----------
const PILL5: Pt[] = [{ x: 645, y: 160 }, { x: 885, y: 510 }, { x: 710, y: 745 }, { x: 300, y: 690 }, { x: 185, y: 340 }];
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L6 = at(scene, 6);
  const k = ease(f, 0, 30);
  const pts = morph(RING9, BUILD5, k);
  const step0 = wf(scene, 1, 'next two');
  const t = (s: number) => step0 + s * 10;
  const cur = (ff: number) => range(5).filter((s) => ff >= t(s)).length - 1;
  const l1: Ar[] = range(5).flatMap((s) =>
    [1, 2].map((d) => ({ a: C5[s], b: C5[(s + d) % 5], start: t(s) + (s === 0 ? (d - 1) * 6 : 0), color: VIO, w: s === 0 ? 5 : 4, dur: 6, end: L2, op: (ff: number) => (cur(ff) === s ? 1 : 0.16) })),
  );
  const away = (m: Pt): Pt => { const L = Math.hypot(m.x - 540, m.y - 450); return { x: m.x + ((m.x - 540) / L) * 42, y: m.y + ((m.y - 450) / L) * 42 }; };
  const pair = (a: number, d: number, start: number, label: string): Ar & { lab: string; mid: Pt } => ({ a: C5[a], b: C5[(a + d) % 5], start, color: VIO, w: 6, end: L3, lab: label, mid: away({ x: (C5[a].x + C5[(a + d) % 5].x) / 2, y: (C5[a].y + C5[(a + d) % 5].y) / 2 }) });
  const ps = [pair(0, 1, wf(scene, 2, 'one'), '1'), pair(2, 2, wf(scene, 2, 'or two', 1), '2')];
  const all: Ar[] = range(5).flatMap((a) => [1, 2].map((d, kk) => ({ a: C5[a], b: C5[(a + d) % 5], start: wf(scene, 2, 'every') + (a * 2 + kk) * 2, color: VIO, w: 3, op: 0.3, dur: 6 })));
  const toG: Ar[] = range(5).flatMap((a) => range(4).map((g) => ({ a: C5[a], b: SQ[g], start: a === 0 ? wf(scene, 3, 'beat') + g * 5 : wf(scene, 3, 'each of') + a * 3 + g, color: VIO, w: a === 0 ? 5 : 3, op: a === 0 ? 1 : 0.28, dur: a === 0 ? 10 : 6 })));
  const sq = pairs([0, 1, 2, 3]).map(([a, b], i) => ({ a: SQ[a], b: SQ[b], start: wf(scene, 4, 'play') + i * 6, color: VIO, w: 6 }));
  const glowOn = wf(scene, 5, 'whole circle');
  return (
    <>
      <Arrows items={l1} />
      <Arrows items={ps} />
      {ps.map((p, i) => <BigMark key={i} x={p.mid.x} y={p.mid.y} start={p.start + 4} end={L3} size={56} color={VIO}>{p.lab}</BigMark>)}
      <Arrows items={all} pad={34} />
      <Arrows items={toG} pad={34} />
      {PILL5.map((p, i) => (
        <Bdg key={i} x={p.x} y={p.y} end={L6} parts={[['2 +', wf(scene, 3, 'two')], [' 4', wf(scene, 3, 'plus four', 1)], [' = 6', wf(scene, 3, 'six')]]} />
      ))}
      <Arrows items={sq} pad={36} />
      <Tokens
        pts={pts}
        color={(i, ff) => (i < 5 ? (ff >= L6 ? GRN : AMB) : GREY)}
        ring={(i, ff) => (ff < L2 && ff >= step0 && i < 5 && cur(ff) === i ? '#333' : undefined)}
        glow={(i, ff) => i < 5 && ff >= glowOn && ff < L6}
      />
      <Label x={1250} y={645} start={wf(scene, 4, 'three games')} end={L6} size={56} color={C.muted}>3 games each</Label>
      <Chip x={1010} y={735} start={wf(scene, 5, 'every game')} end={L6} color={GRN} soft size={52}>every game has a winner ✓</Chip>
      {/* L6 */}
      <ChoiceRow x={930} y={740} size={54} start={L6} greenAt={wf(scene, 6, 'choice')} />
      <Confetti x={1740} y={430} start={L6} seed={7} />
      <Badge x={1740} y={540} value="5" start={wf(scene, 6, 'five')} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: count the losses inside ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const m6 = wf(scene, 6, "that's why");
  const k = ease(f, m6, 30);
  const pts = f >= m6 ? morph(RING9, BUILD5, k) : RING9;
  const six = range(6), sev = range(7), fiv = range(5);
  const g6 = wf(scene, 1, 'six');
  const twelve = wf(scene, 3, 'twelve');
  const only14 = wf(scene, 4, 'only');
  const spots5 = wf(scene, 5, 'spots');
  const lossAt = wf(scene, 2, 'loss');
  const flashAt = wf(scene, 2, 'every');
  const sevAt = wf(scene, 4, 'seven');
  const fivAt = wf(scene, 5, 'five');
  return (
    <>
      <Win from={0} to={L7}>
        <Tokens
          pts={pts}
          color={(i, ff) => (ff >= L5 ? (i < 5 && ff >= fivAt - 2 ? GRN : GREY) : ff >= L4 ? (i < 7 && ff >= sevAt ? GRN : i < 6 ? GRN : GREY) : ff >= L1 ? (i < 6 && ff >= g6 ? GRN : GREY) : GREY)}
          ring={(i, ff) => ((i === 0 || i === 3) && ff >= flashAt && ff < flashAt + 30 ? '#333' : undefined)}
        />
        {/* L0 */}
        <Label x={1050} y={135} center={false} start={wf(scene, 0, 'exactly')} end={m6} size={60} color={RED} weight={900}>exactly 2 losses each</Label>
        {/* L1 */}
        <Arrows items={pairs(six).map(([a, b], i) => ({ a: RING9[a], b: RING9[b], start: wf(scene, 1, 'inside') + i * 2, color: GREY, w: 3, op: 0.45, head: false, end: L2 + 30 }))} pad={30} />
        <Slots toks={six} start={g6 + 8} end={L4} fill={(i) => (f >= L3 ? twelve + i * 2 : undefined)} />
        <EqSplit x={1050} y={230} end={L4} parts={[[T`6 \times 5 \div 2`, wf(scene, 1, 'times')], [T`= 15 \text{ games}`, wf(scene, 1, 'fifteen')]]} />
        {/* L2 */}
        <Arrows items={[{ a: RING9[0], b: RING9[3], start: flashAt, color: AMB, w: 9, head: false, end: flashAt + 30 }]} pad={30} />
        <LTag x={RING9[3].x} y={RING9[3].y - 56} start={lossAt} end={L3} />
        {/* L3 */}
        <EqSplit x={1050} y={340} end={L4} parts={[[T`6 \times 2`, wf(scene, 3, 'two')], [T`= 12`, twelve], [T`\;\text{spots}`, wf(scene, 3, 'spots')]]} />
        <EqSplit x={1050} y={450} end={L4} color={RED} parts={[[T`15 > 12`, wf(scene, 3, 'fifteen')]]} />
        {range(3).map((i) => <LTag key={i} x={1100 + i * 100} y={600} start={wf(scene, 3, 'fifteen') + i * 4} end={L4} bounce />)}
        <BigMark x={560} y={470} start={wf(scene, 3, 'squeeze')} end={L4} size={300} color={RED}>✗</BigMark>
        {/* L4 */}
        <Slots toks={sev} start={sevAt + 8} end={L5} fill={(i) => only14 + i * 2} />
        <EqSplit x={1050} y={230} end={L5} parts={[[T`7 \times 6 \div 2 = 21`, wf(scene, 4, 'twenty-one')], [T`\;\text{games}`, wf(scene, 4, 'games')]]} />
        <EqSplit x={1050} y={340} end={L5} parts={[[T`7 \times 2`, wf(scene, 4, 'only')], [T`= 14`, wf(scene, 4, 'fourteen')], [T`\;\text{spots}`, wf(scene, 4, 'spots')]]} />
        <EqSplit x={1050} y={450} end={L5} color={RED} parts={[[T`21 > 14`, wf(scene, 4, 'fourteen', 0, 4)]]} />
        {/* L5 */}
        <Slots toks={fiv} start={fivAt + 8} end={m6} fill={(i) => spots5 + i * 2} />
        <EqSplit x={1050} y={230} end={m6} parts={[[T`5 \times 4 \div 2 = 10`, wf(scene, 5, 'ten')], [T`\;\text{games}`, wf(scene, 5, 'games')]]} />
        <EqSplit x={1050} y={340} end={m6} parts={[[T`5 \times 2`, wf(scene, 5, 'times')], [T`= 10`, wf(scene, 5, 'ten', 0, 0, 1)], [T`\;\text{spots}`, spots5]]} />
        <Chip x={1050} y={450} start={wf(scene, 5, 'fits')} end={m6} color={OK} soft size={52}>fits ✓</Chip>
        {/* L6 */}
        <Arrows items={range(5).flatMap((a) => range(4).map((g) => ({ a: C5[a], b: SQ[g], start: wf(scene, 6, 'beat') + a * 3 + g * 2, color: VIO, w: 4, op: 0.5, dur: 8 })))} pad={34} />
        <div style={{ display: 'none' }}>{L2}</div>
      </Win>
      <Card x={300} y={270} w={1320} h={290} start={L7} color={VIO} />
      <Label x={960} y={310} start={L7 + 8} size={72} weight={900}>Pick this when</Label>
      <Label x={960} y={430} start={wf(scene, 7, 'losses')} size={72} color={VIO} weight={900}>losses are few</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const pts = RP(9, 360, 590, 180);
  const top3 = [0, 1, 2];
  const bx = (kk: number) => 860 + kk * 115;
  const base = 800, u = 34;
  const barAt = wf(scene, 3, 'five');
  return (
    <>
      <ChoiceRow x={270} y={130} size={54} gap={140} shake={[[0, 0, L1], [1, L2, L3], [3, L4, L5], [4, L6, L7 + 90]]} />
      <Card x={100} y={300} w={1700} h={540} start={0} />
      {/* A, B */}
      <Win from={0} to={L3}>
        <Tokens pts={pts} size={56} color={(i, f) => (f >= L2 ? (i < 4 && f >= wf(scene, 2, 'fewer') ? GRN : GREY) : i < 3 && f >= wf(scene, 0, 'three') ? GRN : GREY)} />
        <Chip x={780} y={340} start={wf(scene, 0, 'only')} end={L1} color={RED} soft size={56}>wins only from outsiders?</Chip>
        <EqSplit x={780} y={340} end={L2} parts={[[T`9 - 3`, wf(scene, 1, 'three')], [T`= 6 \text{ outsiders}`, wf(scene, 1, 'outsiders')]]} />
        <Arrows items={top3.flatMap((a) => range(6).map((g) => ({ a: pts[a], b: pts[3 + g], start: wf(scene, 1, 'six') + a * 4 + g * 2, color: GREY, w: 3, op: 0.5, end: L2 })))} pad={34} />
        <Arrows items={[[0, 1], [1, 2], [2, 0]].map(([a, b], i) => ({ a: pts[a], b: pts[b], start: wf(scene, 1, 'each other') + i * 6, color: VIO, w: 7, end: L2 }))} pad={34} />
        <Chip x={780} y={470} start={wf(scene, 1, 'each other')} end={L2} color={OK} soft size={52}>they beat each other too</Chip>
        <Chip x={780} y={340} start={wf(scene, 2, 'fewer')} end={L3} color={RED} soft size={56}>fewer than half of 9?</Chip>
      </Win>
      {/* B, bars */}
      <EqSplit x={150} y={350} end={L4} parts={[[T`36 \div 9`, wf(scene, 3, 'thirty-six')], [T`= 4`, wf(scene, 3, 'four')]]} />
      <Label x={150} y={470} center={false} start={wf(scene, 3, 'average')} end={L4} size={52} color={C.muted}>average wins per player</Label>
      {range(5).map((kk) => (
        <Win key={kk} from={barAt + kk * 4} to={L4}>
          <div style={{ position: 'absolute', left: bx(kk), top: base - 6 * u, width: 70, height: 6 * u, borderRadius: 10, background: GRN }} />
          <Label x={bx(kk) + 35} y={base - 6 * u - 64} start={0} size={52} weight={900}>6</Label>
        </Win>
      ))}
      <Win from={wf(scene, 3, 'four')} to={L4}>
        <div style={{ position: 'absolute', left: 840, top: base - 4 * u - 2, width: 600, height: 0, borderTop: `5px dashed ${VIO}` }} />
        <Label x={1460} y={base - 4 * u - 32} center={false} start={0} size={52} color={VIO}>average 4</Label>
      </Win>
      {/* D */}
      <EqSplit x={780} y={380} end={L5} parts={[[T`36`, wf(scene, 4, 'thirty-six')], [T`{}\div 6`, wf(scene, 4, 'by')], [T`= 6`, wf(scene, 4, 'stopped')]]} />
      {/* D, left over */}
      <Win from={L4} to={L6}>
        <Tokens pts={pts} size={56} color={(i) => (i < 6 ? GRN : GREY)} />
        <Arrows items={pairs([6, 7, 8]).map(([a, b], i) => ({ a: pts[a], b: pts[b], start: wf(scene, 5, 'each other') + i * 6, color: VIO, w: 7, head: false }))} />
        <Chip x={780} y={380} start={wf(scene, 5, 'three players')} color={VIO} soft size={56}>3 players left over</Chip>
        <Chip x={780} y={500} start={wf(scene, 5, 'wins')} color={RED} soft size={56}>they take 3 wins</Chip>
      </Win>
      {/* E */}
      <Tokens pts={pts} size={56} start={L6} color={grp(7, GRN)} />
      <Chip x={780} y={380} start={wf(scene, 6, 'nine')} end={L7} color={RED} soft size={64}>9 − 2 = 7 ?</Chip>
      <EqSplit x={780} y={380} parts={[[T`7 \times 6`, wf(scene, 7, 'seven')], [T`= 42`, wf(scene, 7, 'forty-two')]]} />
      <EqSplit x={780} y={510} color={RED} parts={[[T`42 > 36`, wf(scene, 7, 'only')]]} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number }> = ({ x, y, w, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {mk(m1, '7 players')} each play every other player once, no draws. Largest possible number who win {mk(m2, 'exactly 5 games')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tokens pts={R7} color={grey} />
    <VCard x={950} y={230} w={910} m1={wf(scene, 0, 'seven')} m2={wf(scene, 1, 'exactly five games')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={134} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Tokens pts={RP(7, 400, 700, 140)} size={44} color={grey} />
    <VCard x={60} y={250} w={1280} />
    <Countdown scene={scene} seconds={5} x={1620} y={580} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const PILL3: Pt[] = [{ x: 645, y: 180 }, { x: 740, y: 700 }, { x: 178, y: 467 }];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const m5 = wf(scene, 5, 'circle');
  const k = ease(f, m5, 30);
  const pts = f >= m5 ? morph(R7, BUILD3, k) : R7;
  const rps = [0, 1, 2].map((i) => ({ a: C3[i], b: C3[(i + 1) % 3], start: wf(scene, 5, 'next one') + i * 8, color: VIO, w: 6 }));
  const toSq = range(3).flatMap((a) => range(4).map((g) => ({ a: C3[a], b: SQ[g], start: wf(scene, 5, 'beats') + a * 5 + g * 2, color: VIO, w: 4, op: 0.55, dur: 8 })));
  const grpN = (ff: number) => (ff >= L4 ? 3 : ff >= L2 ? 4 : ff >= L1 ? 5 : 0);
  return (
    <>
      {/* L0 */}
      <EqSplit x={1050} y={250} end={L1} parts={[[T`7 \times 6`, wf(scene, 0, 'times')], [T`{}\div 2`, wf(scene, 0, 'over')], [T`= 21 \text{ games}`, wf(scene, 0, 'twenty-one')]]} />
      <EqSplit x={1050} y={360} end={m5} parts={[[T`21 \text{ wins}`, wf(scene, 0, 'wins')]]} />
      {/* L1 */}
      <EqSplit x={1050} y={470} end={L2} parts={[[T`5 \times 5`, wf(scene, 1, 'times')], [T`= 25`, wf(scene, 1, 'twenty-five')]]} />
      <EqSplit x={1050} y={580} end={L2} color={RED} parts={[[T`25 > 21`, wf(scene, 1, 'wins')]]} />
      {/* L2 */}
      <EqSplit x={1050} y={470} end={L3} parts={[[T`4 \times 5`, wf(scene, 2, 'four')], [T`= 20`, wf(scene, 2, 'twenty')]]} />
      <EqSplit x={1050} y={580} end={L3} parts={[[T`21 - 20`, wf(scene, 2, 'leaves')], [T`= 1`, wf(scene, 2, 'just one', 1)]]} />
      {/* L3 */}
      <Arrows items={pairs([4, 5, 6]).map(([a, b], i) => ({ a: R7[a], b: R7[b], start: wf(scene, 3, 'play') + i * 6, color: VIO, w: 6, head: false, end: L4 }))} />
      <EqSplit x={1050} y={470} end={L4} parts={[[T`3 \text{ games}`, wf(scene, 3, 'three', 0, 0, 1)], [T`\rightarrow 3 \text{ wins}`, wf(scene, 3, 'three', 0, 0, 2)]]} />
      <BigMark x={560} y={470} start={wf(scene, 3, 'impossible')} end={L4} size={300} color={RED}>✗</BigMark>
      {/* L4 */}
      <EqSplit x={1050} y={470} end={m5} parts={[[T`3 \times 5`, wf(scene, 4, 'three')], [T`= 15`, wf(scene, 4, 'fifteen')]]} />
      <EqSplit x={1050} y={580} end={m5} parts={[[T`21 - 15`, wf(scene, 4, 'leaves')], [T`= 6`, wf(scene, 4, 'six')]]} />
      <Arrows items={pairs([3, 4, 5, 6]).map(([a, b], i) => ({ a: R7[a], b: R7[b], start: wf(scene, 4, 'other four') + i * 6, color: VIO, w: 6, head: false, end: m5 }))} />
      <EqSplit x={1050} y={690} end={m5} parts={[[T`6 \text{ games}`, wf(scene, 4, 'six', 0, 0, 1)]]} />
      {/* L5 */}
      <Arrows items={rps} pad={36} />
      <Arrows items={toSq} pad={34} />
      <Tokens
        pts={pts}
        color={(i, ff) => (ff >= L7 ? (i < 3 ? GRN : GREY) : i < grpN(ff) && ff >= L1 + i * 3 ? AMB : GREY)}
      />
      {/* L6 */}
      {PILL3.map((p, i) => (
        <Bdg key={i} x={p.x} y={p.y} parts={[['1 +', wf(scene, 6, 'one')], [' 4', wf(scene, 6, 'four')], [' = 5', wf(scene, 6, 'five')]]} />
      ))}
      {/* L7 */}
      <Badge x={1730} y={640} value="3" start={wf(scene, 7, 'three')} />
      <Confetti x={1730} y={540} start={wf(scene, 7, 'three')} seed={11} />
      <Chime start={lineEnd(scene, 6)} />
      <div style={{ display: 'none' }}>{L6}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      <Card x={260} y={220} w={1400} h={330} start={0} color={VIO} />
      <Label x={960} y={290} start={wf(scene, 0, 'add up')} end={L2} size={72} weight={900} color={GRN}>Add up the wins</Label>
      <Label x={960} y={400} start={wf(scene, 0, 'it needs')} end={L2} size={72} weight={900} color={GRN}>the group needs</Label>
      <Label x={960} y={290} start={wf(scene, 1, 'check')} end={L3} size={64} weight={900}>Check the games left over</Label>
      <Label x={960} y={400} start={wf(scene, 1, 'someone')} end={L3} size={64} weight={900} color={VIO}>someone must win them</Label>
      <Label x={960} y={290} start={wf(scene, 2, 'build')} end={L4 + 400} size={72} weight={900} color={GRN}>Build a schedule</Label>
      <Label x={960} y={400} start={wf(scene, 2, 'really')} end={L4 + 400} size={64} weight={800}>that really works</Label>
      <SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-games': Games,
  'sol1-test': Test,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the nine-player ring, exactly two players green, a big "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 330, r = 210, sz = 96;
  const pts = RP(9, cx, cy, r);
  const win = [0, 4];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Crowded', <span key="u">at the <span style={{ color: RED }}>Top?</span></span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        {pts.map((p, i) => (
          <div key={i} style={{ position: 'absolute', left: p.x - sz / 2, top: p.y - sz / 2, width: sz, height: sz, borderRadius: '50%', boxSizing: 'border-box', background: win.includes(i) ? GRN : GREY, border: '5px solid rgba(255,255,255,0.85)', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }} />
        ))}
        <div style={{ position: 'absolute', left: cx - 100, top: cy - 125, width: 200, textAlign: 'center', fontSize: 250, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
