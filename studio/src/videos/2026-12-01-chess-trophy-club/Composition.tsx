import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-chess-trophy-club';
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
const GOLD = '#f5b301';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- geometry ----------
type Pt = { x: number; y: number };
const RP = (n: number, cx: number, cy: number, r: number): Pt[] =>
  range(n).map((i) => ({ x: cx + r * Math.cos(((-90 + (360 * i) / n) * Math.PI) / 180), y: cy + r * Math.sin(((-90 + (360 * i) / n) * Math.PI) / 180) }));
const RING10 = RP(10, 560, 470, 270);
const badgePts = (pts: Pt[], cx: number, cy: number): Pt[] => pts.map((p) => { const d = Math.hypot(p.x - cx, p.y - cy); const ux = (p.x - cx) / d, uy = (p.y - cy) / d; if (Math.abs(ux) < 0.1 && uy < 0) return { x: p.x, y: p.y + 108 }; const off = 100 + 60 * Math.abs(ux); return { x: p.x + ux * off, y: p.y + uy * off }; });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- building blocks ----------
const Trophy: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M30 14h40v26a20 20 0 0 1-40 0z" fill={GOLD} />
    <path d="M30 22h-12a13 13 0 0 0 14 20" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
    <path d="M70 22h12a13 13 0 0 1-14 20" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
    <rect x={46} y={58} width={8} height={16} fill={GOLD} />
    <rect x={32} y={74} width={36} height={9} rx={3} fill="#d99a00" />
  </svg>
);

type TokProps = {
  pts: Pt[];
  size?: number;
  color: (i: number, f: number) => string;
  trophy?: (i: number, f: number) => number | undefined;
  ring?: (i: number, f: number) => string | undefined;
  glow?: (i: number, f: number) => boolean;
  mark?: (i: number, f: number) => string | undefined;
  start?: number;
  end?: number;
};
const Tokens: React.FC<TokProps> = ({ pts, size = 64, color, trophy, ring, glow, mark, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {pts.map((p, i) => {
        const col = color(i, f);
        const rg = ring?.(i, f);
        const tr = trophy?.(i, f);
        const gl = glow?.(i, f);
        const mk = mark?.(i, f);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: p.x - size / 2, top: p.y - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', background: col, border: rg ? `6px solid ${rg}` : '4px solid rgba(255,255,255,0.7)', boxShadow: gl ? `0 0 ${18 + 8 * Math.sin(f / 5)}px ${GOLD}` : '0 3px 10px rgba(30,40,80,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: Math.max(48, size * 0.8), fontWeight: 900 }}>
              {mk}
            </div>
            {tr !== undefined && f >= tr && (
              <div style={{ position: 'absolute', left: p.x + size * 0.18, top: p.y - size * 0.95, transform: `scale(${Math.min(1.1, pop(f, tr))})`, transformOrigin: '50% 100%' }}>
                <Trophy size={size * 0.8} />
              </div>
            )}
          </div>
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
        const hp = it.head === false ? 0 : pad;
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

/** Small pill under/over a token: pieces fade in at their own frames. */
const Bdg: React.FC<{ x: number; y: number; parts: [string, number][]; start?: number; end?: number; color?: string }> = ({ x, y, parts, end = INF, color = C.ink }) => {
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

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 700, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: Math.max(48, sz), fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Ten players each play every other player once')} in a chess tournament, with {mk(m2, 'no ties')}. What is the greatest number of players who could each win {mk(m3, '6 or more games')}?
    </div>
  );
};
const CHOICES = ['5', '6', '7', '8', '9'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{
  x: number; y: number; size: number; gap?: number; start?: number; end?: number; pulses?: number[]; greenAt?: number;
  glow?: [number, number, number]; shake?: [number, number, number][]; tags?: [number, number, string, string][];
}> = ({ x, y, size, gap = 22, start = 0, end = INF, pulses = [], greenAt = INF, glow, shake, tags = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const gl = glow && glow[0] === i && f >= glow[1] && f < glow[2];
        const sh = (shake ?? []).find((q) => q[0] === i && f >= q[1] && f < q[2]);
        const sk = !!sh;
        const dx = sh ? Math.sin((f - sh[1]) * 1.3) * 9 * (1 - ease(f, sh[2] - 14, 14)) : 0;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : sk ? RED : gl ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `translateX(${dx}px) scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span>&nbsp;{c}{green ? ' ✓' : ''}
            {tags.filter((t) => t[0] === i && f >= t[1]).map((t, k) => (
              <div key={k} style={{ position: 'absolute', top: '100%', left: '50%', marginTop: 6, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: t[3], opacity: ease(f, t[1], 8), whiteSpace: 'nowrap' }}>{t[2]}</div>
            ))}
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
const grnFrom = (set: number[], at0: number, gap = 0) => (i: number, f: number) => (set.includes(i) && f >= at0 + set.indexOf(i) * gap ? GRN : GREY);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 0, 'six');
  const q = wf(scene, 0, 'trophies');
  return (
    <>
      <Board />
      <Tokens pts={RING10} color={grey} />
      <div style={{ position: 'absolute', left: 1350 - 140, top: 420 - 150, ...fadeUp(f, 0, 10) }}>
        <Trophy size={280} />
      </div>
      <Label x={1350} y={580} start={six} size={60} weight={900}>6 wins</Label>
      <BigMark x={1500} y={290} start={q} size={130} color={VIO}>?</BigMark>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pts = RP(10, lerp(560, 330, k), lerp(470, 420, k), lerp(270, 162, k));
  const pulses = [wf(scene, 3, 'five'), wf(scene, 3, 'six'), wf(scene, 3, 'seven'), wf(scene, 3, 'eight'), wf(scene, 3, 'nine')];
  return (
    <>
      <Tokens pts={pts} size={lerp(64, 44, k)} color={grey} />
      <QCard w={1160} sz={50} y={150} m1={wf(scene, 1, 'ten players')} m2={wf(scene, 2, 'no ties')} m3={wf(scene, 2, 'six or more games')} />
      <ChoiceRow x={700} y={560} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const RINGQ = RP(10, 330, 420, 162);
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const flash = [0, 2, 3, 5, 7, 8];
  const f1 = wf(scene, 1, 'many');
  const f2 = wf(scene, 1, 'all', 0, 0, 0);
  return (
    <>
      <Tokens
        pts={RINGQ}
        size={44}
        color={(i, f) => {
          if (i === 0 && f < L2) return GRN;
          if (!flash.includes(i)) return GREY;
          const k = flash.indexOf(i);
          const a = f >= f1 + k * 5 && f < f1 + k * 5 + 22;
          const b = f >= f2 && f < f2 + 26;
          return a || b ? GRN : GREY;
        }}
      />
      <Arrows items={RINGQ.slice(1).map((p, k) => ({ a: RINGQ[0], b: p, start: wf(scene, 0, 'nine') + k * 2, color: GREY, w: 3, op: 0.55, head: false, end: L2 }))} pad={22} />
      <Label x={700} y={150} center={false} start={0} size={52} color={C.muted}>What we know</Label>
      <EqSplit x={700} y={250} parts={[[T`9`, wf(scene, 0, 'nine')], [T`\text{games each}`, wf(scene, 0, 'games')]]} />
      <EqSplit x={700} y={360} parts={[[T`6 \text{ wins}`, wf(scene, 0, 'six')], [T`\rightarrow \text{ at most } 3 \text{ losses}`, wf(scene, 0, 'three')]]} />
      <Label x={700} y={520} center={false} start={wf(scene, 1, 'as many')} size={52} color={VIO}>as many players as possible,</Label>
      <Label x={700} y={600} center={false} start={wf(scene, 1, 'all in the same')} size={52} color={VIO}>all at once</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const pts = RP(10, 230, 600, 140);
  return (
    <>
      <Tokens pts={pts} size={40} color={grey} />
      <QCard w={1280} sz={50} x={60} y={110} />
      <ChoiceRow x={470} y={600} size={50} />
      <Countdown scene={scene} seconds={5} x={1620} y={580} tick={TICK} />
    </>
  );
};

// ---------- solution 1: count the losses inside ----------
const G8 = [0, 1, 2, 3, 4, 5, 6, 7];
const PAIRS8: [number, number][] = G8.flatMap((a) => G8.filter((b) => b > a).map((b) => [a, b] as [number, number]));
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${cx + r * Math.cos((a * Math.PI) / 180)} ${cy + r * Math.sin((a * Math.PI) / 180)}`;
  return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`;
};
const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const e = wf(scene, 0, 'eight');
  const gp = wf(scene, 0, 'trophy group');
  const lineStart = wf(scene, 1, 'games inside');
  const flashAt = wf(scene, 2, 'every');
  const lossAt = wf(scene, 2, 'loss');
  const dash = ease(f, gp - 6, 14);
  return (
    <>
      <Tokens pts={RING10} color={grnFrom(G8, e, 6)} trophy={(i) => (i < 8 ? e + i * 6 + 6 : undefined)} ring={(i, ff) => ((i === 0 || i === 4) && ff >= flashAt && ff < flashAt + 30 ? AMB : undefined)} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={arcPath(560, 470, 336, -90 - 24, -90 + 7 * 36 + 24)} fill="none" stroke={GRN} strokeWidth={6} strokeDasharray="22 14" opacity={dash} />
      </svg>
      <Arrows
        items={PAIRS8.map(([a, b], k) => ({ a: RING10[a], b: RING10[b], start: lineStart + k * 2, color: GREY, w: 3, op: 0.45, head: false, end: INF }))}
        pad={30}
      />
      <Arrows items={[{ a: RING10[0], b: RING10[4], start: flashAt, color: AMB, w: 9, head: false, op: (ff) => (ff < flashAt + 30 ? 1 : 0.0) }]} pad={30} />
      <Label x={1050} y={220} center={false} start={e} size={56}>8 players</Label>
      <Label x={1050} y={300} center={false} start={wf(scene, 0, 'six')} size={56}>6 wins each</Label>
      <Chip x={1050} y={390} start={gp} color={GRN} soft size={52}>trophy group</Chip>
      <EqSplit x={1050} y={520} parts={[[T`8 \times 7`, wf(scene, 1, 'eight')], [T`\div 2`, wf(scene, 1, 'over')], [T`= 28`, wf(scene, 1, 'twenty-eight')], [W('games'), wf(scene, 1, 'games', 0, 0, 1)]]} lastColor={C.ink} />
      <LTag x={RING10[4].x + 34} y={RING10[4].y - 52} start={lossAt} />
      <Label x={1050} y={650} center={false} start={wf(scene, 2, 'someone')} size={56} color={RED} weight={900}>losses inside: 28</Label>
      <div style={{ display: 'none' }}>{L2 + L3}</div>
    </>
  );
};

// loss slots (3 per token), radially outside the ring
const slotPts = (toks_: number[]) =>
  toks_.flatMap((t) => {
    const p = RING10[t];
    const ang = ((-90 + 36 * t) * Math.PI) / 180;
    const rx = 560 + 330 * Math.cos(ang), ry = 470 + 330 * Math.sin(ang);
    return range(3).map((k) => ({ x: rx + (k - 1) * 38 * -Math.sin(ang), y: ry + (k - 1) * 38 * Math.cos(ang), t, k, p }));
  });
const Slots: React.FC<{ toks: number[]; start: number; end?: number; fill: (n: number) => number | undefined; outline?: string }> = ({ toks: tk, start, end = INF, fill, outline = GREY }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {slotPts(tk).map((s, n) => {
        const fl = fill(n);
        const filled = fl !== undefined && f >= fl;
        return (
          <div key={n} style={{ position: 'absolute', left: s.x - 15, top: s.y - 15, width: 30, height: 30, boxSizing: 'border-box', borderRadius: 6, border: `4px solid ${outline}`, background: filled ? RED : '#fff', opacity: ease(f, start + s.t * 3, 6), transform: `scale(${filled ? Math.min(1.1, pop(f, fl!)) : 1})` }} />
        );
      })}
    </>
  );
};
const Spots: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const G7 = [0, 1, 2, 3, 4, 5, 6];
  const fill2 = wf(scene, 1, 'losses');
  const fill4 = wf(scene, 3, 'enough');
  return (
    <>
      <Tokens pts={RING10} color={(i, f) => (i < 7 || (i === 7 && f < L3) ? GRN : GREY)} />
      <Slots toks={G8} start={wf(scene, 0, 'three')} end={L3} fill={(n) => (n < 24 ? fill2 + n * 2 : undefined)} />
      <Slots toks={G7} start={L3} fill={(n) => (n < 21 ? fill4 + n * 2 : undefined)} outline={GREY} />
      {/* L1-L2 */}
      <EqSplit x={1050} y={230} end={L3} parts={[[T`8 \times 3`, wf(scene, 0, 'eight')], [T`= 24`, wf(scene, 0, 'twenty-four')], [W('loss spots'), wf(scene, 0, 'loss')]]} />
      <EqSplit x={1050} y={340} end={L3} color={RED} parts={[[T`28`, wf(scene, 1, 'twenty-eight')], [T`> 24`, wf(scene, 1, 'twenty-four')]]} />
      {range(4).map((k) => <LTag key={k} x={1100 + k * 100} y={520} start={wf(scene, 1, 'into') + k * 4} end={L3} bounce />)}
      <BigMark x={560} y={470} start={wf(scene, 1, 'impossible')} end={L3} size={300} color={RED}>✗</BigMark>
      {/* L3 */}
      <EqSplit x={1050} y={230} parts={[[T`21`, wf(scene, 2, 'twenty-one')], [W('games inside'), wf(scene, 2, 'games')]]} end={INF} />
      <EqSplit x={1050} y={340} parts={[[T`7 \times 3`, wf(scene, 2, 'seven times')], [T`= 21`, wf(scene, 2, 'twenty-one', 0, 0, 1)], [W('spots'), wf(scene, 2, 'spots')]]} />
      {/* L4 */}
      <Chip x={1050} y={470} start={wf(scene, 3, 'fits')} color={VIO} soft size={52}>fits on paper</Chip>
      <div style={{ display: 'none' }}>{L2 + L4}</div>
    </>
  );
};

// ---------- solution 1: build the schedule ----------
const R7 = RP(7, 600, 470, 240);
const GT: Pt[] = [{ x: 1350, y: 400 }, { x: 1550, y: 400 }, { x: 1450, y: 570 }];
const BPTS = [...R7, ...GT];
const BADGE7 = badgePts(R7, 600, 470);
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const step0 = wf(scene, 0, 'next');
  const t = (s: number) => step0 + s * 10;
  const cur = (ff: number) => range(7).filter((s) => ff >= t(s)).length - 1;
  const l1: Ar[] = range(7).flatMap((s) =>
    [1, 2, 3].map((d) => ({ a: R7[s], b: R7[(s + d) % 7], start: t(s) + (s === 0 ? d * 4 : 0), color: VIO, w: s === 0 ? 5 : 4, dur: s === 0 ? 10 : 6, end: L2,
      op: (ff: number) => (cur(ff) === s ? 1 : 0.16) })),
  );
  const pair = (a: number, d: number, start: number, label: string): Ar & { lab: string; mid: Pt } => ({ a: R7[a], b: R7[(a + d) % 7], start, color: VIO, w: 6, end: L3, lab: label, mid: { x: (R7[a].x + R7[(a + d) % 7].x) / 2, y: (R7[a].y + R7[(a + d) % 7].y) / 2 } });
  const ps = [pair(0, 1, wf(scene, 1, 'one'), '1'), pair(2, 2, wf(scene, 1, 'two'), '2'), pair(4, 3, wf(scene, 1, 'three'), '3')];
  const all: Ar[] = range(7).flatMap((a) => [1, 2, 3].map((d, k) => ({ a: R7[a], b: R7[(a + d) % 7], start: wf(scene, 1, 'every') + (a * 3 + k) * 1.5, color: VIO, w: 3, op: 0.3, end: L3, dur: 6 })));
  const toG: Ar[] = range(7).flatMap((a) => range(3).map((g) => ({ a: R7[a], b: GT[g], start: a === 0 ? wf(scene, 3, 'all') + g * 5 : wf(scene, 3, 'of the other') + a * 3 + g, color: a === 0 ? VIO : '#7b61ff', w: a === 0 ? 5 : 3, op: a === 0 ? 1 : 0.28, dur: a === 0 ? 10 : 6 })));
  const rps = [0, 1, 2].map((k) => ({ a: GT[k], b: GT[(k + 1) % 3], start: [wf(scene, 4, 'rock'), wf(scene, 4, 'paper'), wf(scene, 4, 'scissors')][k], color: VIO, w: 6 }));
  const nCount = range(7).filter((s) => f >= t(s) && f >= step0).length;
  const glowOn = wf(scene, 5, 'trophy');
  const lastSeven = wf(scene, 6, 'seven');
  return (
    <>
      <Tokens
        pts={BPTS}
        color={(i) => (i < 7 ? GRN : GREY)}
        trophy={(i) => (i < 7 ? 0 : undefined)}
        ring={(i, ff) => (ff < L2 && i < 7 && cur(ff) === i ? AMB : undefined)}
        glow={(i, ff) => i < 7 && ff >= glowOn && ff < L7}
      />
      <Arrows items={l1} />
      <Arrows items={ps} />
      {ps.map((p, k) => <BigMark key={k} x={p.mid.x} y={p.mid.y} start={p.start + 4} end={L3} size={56} color={VIO}>{p.lab}</BigMark>)}
      <Arrows items={all} pad={34} />
      {f >= step0 && f < L2 && <Label x={600} y={440} start={step0} size={96} weight={900} color={VIO}>{`× ${Math.max(1, nCount)}`}</Label>}
      <Arrows items={toG} pad={34} />
      <Arrows items={rps} pad={36} />
      {BADGE7.map((p, i) => (
        <Bdg key={i} x={p.x} y={p.y} start={L3} end={wf(scene, 3, 'three')} parts={[['3 W', wf(scene, 2, 'three')], [' · 3 L', wf(scene, 2, 'three', 0, 0, 1)]]} />
      ))}
      {BADGE7.map((p, i) => (
        <Bdg key={'b' + i} x={p.x} y={p.y} parts={[['3 +', wf(scene, 3, 'three') + i], [' 3', wf(scene, 3, 'three', 0, 4, 1)], [' = 6', wf(scene, 3, 'six')]]} />
      ))}
      {GT.map((p, k) => <Chip key={k} x={p.x} y={k === 2 ? p.y + 60 : 280} center start={wf(scene, 4, 'one')} color={GREY} soft size={48}>1 W</Chip>)}
      <Chip x={1010} y={750} start={wf(scene, 5, 'every game')} end={L7} color={GRN} soft size={52}>every game has a winner ✓</Chip>
      {/* L7 */}
      <ChoiceRow x={930} y={750} size={54} start={L7} greenAt={wf(scene, 6, 'choice')} />
      <Confetti x={1740} y={430} start={L7} seed={7} />
      <Badge x={1740} y={540} value="7" start={L7} />
      <Chime start={lastSeven + 16} />
      <div style={{ display: 'none' }}>{L5 + L6}</div>
    </>
  );
};

// ---------- solution 2: the weakest player ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const wk = RING10[7];
  const mx = interpolate(f, [0, 20, 45, 75, 105, 130, 152], [RING10[0].x, RING10[2].x, RING10[5].x, RING10[7].x, RING10[3].x, RING10[1].x, RING10[6].x], clamp);
  const my = interpolate(f, [0, 20, 45, 75, 105, 130, 152], [RING10[0].y, RING10[2].y, RING10[5].y, RING10[7].y, RING10[3].y, RING10[1].y, RING10[6].y], clamp);
  return (
    <>
      <Win from={0} to={L6}>
        <Tokens
          pts={RING10}
          color={(i, ff) => (ff >= L5 ? (i < 7 ? GRN : GREY) : i < 8 ? (i === 7 && ff >= wf(scene, 2, 'someone') ? '#c5cad2' : GRN) : GREY)}
          trophy={(i, ff) => (ff >= L5 ? (i < 7 ? 0 : undefined) : i < 8 && !(i === 7 && ff >= wf(scene, 2, 'someone')) ? 0 : undefined)}
          ring={(i, ff) => (i === 7 && ff >= wf(scene, 2, 'someone') && ff < L5 ? AMB : undefined)}
        />
        {f < L2 && (
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 0, 10) }} width={1920} height={1080}>
            <circle cx={mx} cy={my} r={52} fill="rgba(255,255,255,0.35)" stroke={VIO} strokeWidth={9} />
            <line x1={mx + 37} y1={my + 37} x2={mx + 85} y2={my + 85} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          </svg>
        )}
        <Label x={1050} y={200} center={false} start={wf(scene, 0, 'weakest')} end={L4} size={56} color={VIO}>weakest player</Label>
        {/* L2 */}
        <EqSplit x={1050} y={320} size={64} end={L4} parts={[[T`28`, wf(scene, 1, 'twenty-eight')], [T`\div 8`, wf(scene, 1, 'spread')], [<span key="h" style={{ fontSize: 62 }}>= 3½</span>, wf(scene, 1, 'three')]]} />
        <Label x={1050} y={430} center={false} start={wf(scene, 1, 'each')} end={L4} size={52} color={C.muted}>inside wins each</Label>
        {/* L3 */}
        <Label x={wk.x - 140} y={wk.y - 30} start={wf(scene, 2, 'someone')} end={L4} size={48} color={AMB} weight={900}>weakest</Label>
        <Chip x={1050} y={540} start={wf(scene, 2, 'three')} end={L4} color={VIO} soft size={52}>≤ 3 inside wins</Chip>
        {/* L4 */}
        <Arrows items={[{ a: wk, b: RING10[8], start: wf(scene, 3, 'two'), color: VIO, w: 6, end: L5 }, { a: wk, b: RING10[9], start: wf(scene, 3, 'two', 0, 8), color: VIO, w: 6, end: L5 }]} />
        <EqSplit x={1050} y={320} size={64} end={L5} parts={[[T`3 +`, wf(scene, 3, 'three')], [T`2`, wf(scene, 3, 'two', 0, 0, 1)], [T`= 5`, wf(scene, 3, 'five')]]} />
        <EqSplit x={1050} y={440} size={64} end={L5} color={RED} parts={[[T`5 <`, wf(scene, 3, 'short')], [T`6`, wf(scene, 3, 'six')]]} />
        {/* L5 */}
        <EqSplit x={1030} y={320} size={64} parts={[[W('7 players:'), wf(scene, 4, 'seven')], [W('average 3 inside'), wf(scene, 4, 'average')]]} />
        <EqSplit x={1030} y={440} size={64} lastColor={OK} parts={[[T`3 +`, wf(scene, 4, 'plus')], [T`3`, wf(scene, 4, 'three', 0, 0, 1)], [T`= 6`, wf(scene, 4, 'six')], [<span key="c" style={{ color: OK }}>✓</span>, wf(scene, 4, 'works')]]} />
      </Win>
      <Card x={300} y={250} w={1320} h={420} start={L6} color={VIO} />
      <Label x={960} y={290} start={L6 + 8} size={62} weight={900}>Pick this when</Label>
      <Label x={960} y={390} start={wf(scene, 5, 'you want')} size={58} color={VIO} weight={900}>you want to point at one player</Label>
      <Label x={960} y={500} start={wf(scene, 5, 'who')} size={58} color={VIO} weight={900}>who falls short</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const half = wf(scene, 0, 'half');
  const pts = RP(10, 360, 590, 180);
  return (
    <>
      <ChoiceRow
        x={270} y={130} size={54} gap={140}
        tags={[[0, wf(scene, 1, 'five'), 'possible', C.muted], [1, wf(scene, 1, 'six'), 'possible', C.muted]]}
        glow={[2, wf(scene, 1, 'we built'), L3]}
        shake={[[0, 0, L1], [3, L2, L5 + 40], [4, L5, L5 + 110]]}
      />
      <Card x={100} y={300} w={1700} h={540} start={0} />
      {/* A */}
      <Win from={0} to={L1}>
        <Tokens pts={pts} size={56} color={(i) => (i < 5 ? GRN : GREY)} />
        <Label x={620} y={530} center={false} start={half} size={56} color={GRN} weight={900}>half</Label>
        <Chip x={780} y={380} start={wf(scene, 0, 'only')} color={RED} soft size={56}>only half above average?</Chip>
      </Win>
      {/* A, B */}
      <Chip x={780} y={420} start={wf(scene, 1, 'we built')} end={L2} color={OK} size={60}>we built 7</Chip>
      <Label x={780} y={560} center={false} start={wf(scene, 1, 'so choices')} end={L2} size={56} color={C.muted}>A and B aren't the most</Label>
      {/* D */}
      <EqSplit x={150} y={350} end={L4} size={64} parts={[[T`10 \times 9`, wf(scene, 2, 'ten', 0, 0, 1)], [T`\div 2`, wf(scene, 2, 'over')], [T`= 45 \text{ games}`, wf(scene, 2, 'forty-five')]]} />
      <EqSplit x={150} y={450} end={L4} size={64} parts={[[T`45`, wf(scene, 3, 'forty-five')], [T`\div 6`, wf(scene, 3, 'six')], [<span key="h" style={{ fontSize: 62 }}>= 7½</span>, wf(scene, 3, 'seven')]]} />
      <EqSplit x={150} y={560} end={L4} size={64} color={RED} parts={[[<span key="h" style={{ fontSize: 62 }}>7½ → 8</span>, wf(scene, 3, 'round')]]} />
      <Label x={150} y={660} center={false} start={wf(scene, 3, 'up')} end={L4} size={52} color={RED}>rounded up</Label>
      <EqSplit x={150} y={350} end={L5} size={64} parts={[[T`8 \times 6`, wf(scene, 4, 'times')], [T`= 48 \text{ wins}`, wf(scene, 4, 'forty-eight')]]} />
      <EqSplit x={150} y={480} end={L5} size={64} color={RED} parts={[[T`\text{only } 45 \text{ games}`, wf(scene, 4, 'only')]]} />
      {/* E */}
      <EqSplit x={150} y={350} size={64} parts={[[T`9 \times 6`, wf(scene, 5, 'times')], [T`= 54 \text{ wins}`, wf(scene, 5, 'fifty-four')]]} />
      <EqSplit x={150} y={480} size={64} color={RED} parts={[[T`\text{only } 45 \text{ games}`, wf(scene, 5, 'forty-five')]]} />
    </>
  );
};
// ---------- variant ----------
const R9 = RP(9, 560, 470, 260);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Tokens pts={R9} color={grey} />
      <div style={{ position: 'absolute', left: 950, top: 230, width: 910, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
        {mk(wf(scene, 0, 'nine'), '9 players')}, each plays every other once, no ties. Greatest number who could each win {mk(wf(scene, 1, 'six'), '6 or more games')}?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={120} start={0} color={GRN} size={50}>Your turn!</Chip>
      <Tokens pts={RP(9, 400, 690, 150)} size={44} color={grey} />
      <div style={{ position: 'absolute', left: 60, top: 240, width: 1280, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
        9 players, each plays every other once, no ties. Greatest number who could each win 6 or more games?
      </div>
      <Countdown scene={scene} seconds={5} x={1620} y={580} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const R5 = RP(5, 600, 470, 220);
const BADGE5 = badgePts(R5, 600, 470);
const G4: Pt[] = [{ x: 1250, y: 330 }, { x: 1450, y: 330 }, { x: 1250, y: 530 }, { x: 1450, y: 530 }];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  // L4 stepping
  const st0 = wf(scene, 3, 'two');
  const t = (s: number) => (s === 0 ? wf(scene, 3, 'next') : st0 + 4 + (s - 1) * 6);
  const cur = (ff: number) => range(5).filter((s) => ff >= t(s)).length - 1;
  const l4: Ar[] = range(5).flatMap((s) => [1, 2].map((d) => ({ a: R5[s], b: R5[(s + d) % 5], start: t(s) + (s === 0 ? (d - 1) * 4 : 0), color: VIO, w: s === 0 ? 5 : 4, dur: 6, op: (ff: number) => (cur(ff) === s ? 1 : 0.2), end: L7 })));
  const allAt = wf(scene, 3, 'beats');
  const toG: Ar[] = range(5).flatMap((a) => range(4).map((g) => ({ a: R5[a], b: G4[g], start: a === 0 ? allAt + g * 4 : wf(scene, 3, 'others') + a * 2 + g, color: VIO, w: a === 0 ? 5 : 3, op: a === 0 ? 1 : 0.28, dur: a === 0 ? 10 : 6, end: L7 })));
  const ans = at(scene, 5);
  const ptsFor = (ff: number): Pt[] => (ff < L4 ? R9 : [...R5, ...G4]);
  return (
    <>
      <Tokens
        pts={ptsFor(f)}
        color={(i, ff) => {
          if (ff >= L4) return i < 5 ? GRN : GREY;
          if (ff >= L3) return i < 5 ? GRN : GREY;
          if (ff >= L2) return i < 6 ? GRN : GREY;
          return GREY;
        }}
        trophy={(i, ff) => (ff >= L4 ? (i < 5 ? 0 : undefined) : ff >= L3 ? (i < 5 ? L3 + i * 3 : undefined) : ff >= L2 ? (i < 6 ? L2 + i * 3 : undefined) : undefined)}
        ring={(i, ff) => (ff >= L4 && ff < L5 && i < 5 && cur(ff) === i ? AMB : undefined)}
        glow={(i, ff) => ff >= L5 && i < 5}
      />
      {/* L1 */}
      <Win from={0} to={L2}>
        <EqSplit x={1050} y={260} parts={[[T`8`, wf(scene, 0, 'eight')], [T`\text{games each}`, wf(scene, 0, 'games')]]} />
        <EqSplit x={1050} y={380} parts={[[T`6 \text{ wins}`, wf(scene, 0, 'six')], [T`\rightarrow 2 \text{ losses}`, wf(scene, 0, 'two')]]} />
      </Win>
      {/* L2 */}
      <EqSplit x={1050} y={260} end={L3} parts={[[T`15`, wf(scene, 1, 'fifteen')], [W('games inside'), wf(scene, 1, 'games')]]} />
      <EqSplit x={1050} y={380} end={L3} parts={[[T`6 \times 2`, wf(scene, 1, 'six', 0, 0, 1)], [T`= 12`, wf(scene, 1, 'twelve')], [W('spots'), wf(scene, 1, 'spots')]]} />
      <BigMark x={1050 + 330} y={530} start={wf(scene, 1, 'too')} end={L3} size={170} color={RED}>✗</BigMark>
      {/* L3 */}
      <EqSplit x={1050} y={260} end={L4} parts={[[T`10`, wf(scene, 2, 'ten')], [W('games inside'), wf(scene, 2, 'games')]]} />
      <EqSplit x={1050} y={380} end={L4} parts={[[T`5 \times 2`, wf(scene, 2, 'five', 0, 0, 1)], [T`= 10`, wf(scene, 2, 'ten', 0, 0, 1)], [W('spots'), wf(scene, 2, 'spots')]]} />
      <Chip x={1050} y={500} end={L4} start={wf(scene, 2, 'fits')} color={GREY} soft size={52}>fits</Chip>
      {/* L4 */}
      <Arrows items={l4} />
      <Arrows items={toG} pad={34} />
      {BADGE5.map((p, i) => (
        <Bdg key={i} x={p.x} y={p.y} parts={[['2 +', wf(scene, 3, 'two', 0, 0, 1)], [' 4', wf(scene, 3, 'four', 0, 0, 1)], [' = 6', wf(scene, 3, 'six')]]} />
      ))}
      {/* L6: reveal */}
      <Badge x={1760} y={400} value="5" start={ans} />
      <Confetti x={1760} y={300} start={ans} seed={11} />
      <Chime start={lineEnd(scene, 5)} />
      {/* L7 */}
      <EqSplit x={940} y={565} size={64} parts={[[T`9 \times 8`, wf(scene, 6, 'times')], [T`\div 2`, wf(scene, 6, 'over')], [T`= 36 \text{ games}`, wf(scene, 6, 'thirty-six')]]} />
      <EqSplit x={940} y={648} size={64} parts={[[T`36`, wf(scene, 7, 'thirty-six')], [T`\div 6`, wf(scene, 7, 'by', 0, 0, 0)], [T`= 6`, wf(scene, 7, 'says')]]} />
      <Chip x={940} y={738} start={wf(scene, 7, 'says')} color={RED} size={52}>too high</Chip>
      <Chip x={1230} y={738} start={wf(scene, 7, 'inside')} color={OK} soft size={52}>inside count</Chip>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      <Card x={260} y={220} w={1400} h={330} start={0} color={VIO} />
      <Label x={960} y={290} start={wf(scene, 0, 'count')} end={L2} size={72} weight={900} color={GRN}>Count the games</Label>
      <Label x={960} y={400} start={wf(scene, 0, 'inside')} end={L2} size={72} weight={900} color={GRN}>inside the group</Label>
      <Label x={960} y={290} start={wf(scene, 1, 'each')} end={L3} size={64} weight={900}>Each inside game = a loss</Label>
      <Label x={960} y={400} start={wf(scene, 1, 'their')} end={L3} size={64} weight={900} color={VIO}>Allowed losses must hold them all</Label>
      <Label x={960} y={340} start={wf(scene, 2, 'then')} end={L4 + 400} size={72} weight={900} color={GRN}>Then build a schedule</Label>
      <Label x={960} y={450} start={wf(scene, 2, 'really')} end={L4 + 400} size={64} weight={800}>that really works</Label>
      <SignOff start={at(scene, 3, 0.1)} text="Count the losses. Checkmate for today!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-inside': Inside,
  'sol1-spots': Spots,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the ten-player ring, 3 trophy tokens, "?" on the rest. No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 280, r = 210, sz = 96;
  const pts = RP(10, cx, cy, r);
  const win = [0, 2, 5, 7];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who Gets', <span key="u" style={{ color: VIO }}>a Trophy?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <div style={{ position: 'absolute', left: -30, top: 30, width: 720, height: 540, opacity: 0.0 }} />
        {pts.map((p, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: p.x - sz / 2, top: p.y - sz / 2 + 50, width: sz, height: sz, borderRadius: '50%', boxSizing: 'border-box', background: win.includes(i) ? '#e6fbf2' : GREY, border: win.includes(i) ? `6px solid ${GRN}` : '5px solid rgba(255,255,255,0.8)', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>
              {win.includes(i) ? '' : '?'}
            </div>
            {win.includes(i) && (
              <div style={{ position: 'absolute', left: p.x - 36, top: p.y - 36 + 50 }}>
                <Trophy size={72} />
              </div>
            )}
          </div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
