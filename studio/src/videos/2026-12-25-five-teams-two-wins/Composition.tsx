import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-five-teams-two-wins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const GRN = C.primary;
const TRAP = C.red;
const GREY = '#b4bccf';
const GOLD = '#f5a60b';
const SLATE = '#9aa3b5';

type Pt = [number, number];
/** [winner, loser, start frame, end frame?] */
type Ar = [number, number, number, number?];
type Gl = [number, number, number, number?, string?];
type V = { cx: number; cy: number; s: number };

// Teams, clockwise from the top: Tigers, Sharks, Hawks, Jets, Kings
const TC = ['#7b61ff', '#2f80ed', '#0d9488', '#d9730d', '#be4b8a'];
const LET = ['T', 'S', 'H', 'J', 'K'];
const NAME = ['Tigers', 'Sharks', 'Hawks', 'Jets', 'Kings'];
const [TI, SH, HA, JE, KI] = [0, 1, 2, 3, 4];
const MAIN: V = { cx: 480, cy: 470, s: 1 };
const pos = (i: number, v: V = MAIN): Pt => {
  const a = (i * 72 * Math.PI) / 180;
  return [v.cx + v.s * 300 * Math.sin(a), v.cy - v.s * 300 * Math.cos(a)];
};
const out = (i: number, v: V, k: number): Pt => {
  const a = (i * 72 * Math.PI) / 180;
  return [v.cx + v.s * 300 * k * Math.sin(a), v.cy - v.s * 300 * k * Math.cos(a)];
};

// The finished result R of solution 1
const R_ALL: [number, number][] = [[TI, SH], [TI, HA], [SH, HA], [SH, JE], [HA, JE], [HA, KI], [JE, KI], [JE, TI], [KI, TI], [KI, SH]];
const base = (list: [number, number][], start = -100): Ar[] => list.map(([w, l]) => [w, l, start]);
const BASE_T: [number, number][] = [[TI, SH], [TI, HA], [JE, TI], [KI, TI]];

// ---------- generic building blocks ----------
const useV = (start: number, end: number = INF) => {
  const f = useCurrentFrame();
  const on = f >= start - 1 && f < end;
  const o = ease(f, start, 8) * (1 - ease(f, end - 6, 6));
  return { f, on, o };
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

const Win: React.FC<{ from?: number; to?: number; o?: number; children: React.ReactNode }> = ({ from = 0, to = INF, o = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) * o }}>{children}</div>;
};

const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: o }}>
      {children}
    </div>
  );
};

const Pl: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: o, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Parts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 72, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

const Disc: React.FC<{ p: Pt; r: number; color: string; label: string; start?: number; end?: number; fs?: number; ring?: string }> = ({ p, r, color, label, start = -100, end = INF, fs, ring }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const s = pop(f, start);
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      {ring && <circle r={r + 9} fill="none" stroke={ring} strokeWidth={7} />}
      <circle r={r} fill={color} />
      <text y={2} textAnchor="middle" dominantBaseline="central" fontSize={fs ?? r * 0.95} fontWeight={900} fill="#fff">{label}</text>
    </g>
  );
};

const Arr: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color: string; w: number; pad: number; h: number; dur?: number }> = ({ a, b, start, end = INF, color, w, pad, h, dur = 12 }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const p = ease(f, start, dur);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  const p0: Pt = [a[0] + ux * pad, a[1] + uy * pad];
  const p1: Pt = [b[0] - ux * pad, b[1] - uy * pad];
  const base0: Pt = [p1[0] - ux * h, p1[1] - uy * h];
  const e: Pt = [p0[0] + (base0[0] - p0[0]) * p, p0[1] + (base0[1] - p0[1]) * p];
  const hw = h * 0.6;
  return (
    <g opacity={o}>
      <line x1={p0[0]} y1={p0[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${p1[0]},${p1[1]} ${base0[0] - uy * hw},${base0[1] + ux * hw} ${base0[0] + uy * hw},${base0[1] - ux * hw}`} fill={color} opacity={Math.max(0, (p - 0.7) / 0.3)} />
    </g>
  );
};

/** A short glowing highlight on one game line. */
const GlowLine: React.FC<{ a: Pt; b: Pt; start: number; end: number; color?: string; w?: number }> = ({ a, b, start, end, color = GOLD, w = 16 }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const pulse = 0.6 + 0.4 * Math.sin((f - start) * 0.4);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o * pulse} />;
};

// ---------- the pentagon ----------
const Pent: React.FC<{
  v?: V; arrows?: Ar[]; glow?: Gl[]; names?: boolean; dim?: number; bs?: number[]; lineAt?: number; stag?: number; rings?: Record<number, string>; lineOp?: number; ghostSeats?: boolean;
}> = ({ v = MAIN, arrows = [], glow = [], names = false, dim = 1, bs, lineAt = -100, stag = 2, rings = {}, lineOp = 1, ghostSeats = false }) => {
  const f = useCurrentFrame();
  const r = 50 * v.s;
  const els: React.ReactNode[] = [];
  let k = 0;
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++, k++) {
    const a = pos(i, v), b = pos(j, v);
    const p = ease(f, lineAt + k * stag, 10);
    els.push(<line key={k} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={GREY} strokeWidth={7 * Math.max(v.s, 0.6)} strokeLinecap="round" opacity={0.85 * lineOp} />);
  }
  const aw = 13 * Math.max(v.s, 0.55);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
        <Svg>
          {els}
          {glow.map(([a, b, s, e, c], i) => <GlowLine key={i} a={pos(a, v)} b={pos(b, v)} start={s} end={e ?? INF} color={c} w={16 * Math.max(v.s, 0.6)} />)}
          {arrows.map(([w, l, s, e], i) => <Arr key={i} a={pos(w, v)} b={pos(l, v)} start={s} end={e} color={TC[w]} w={aw} pad={r + 6} h={30 * Math.max(v.s, 0.55)} />)}
          {ghostSeats && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={pos(i, v)[0]} cy={pos(i, v)[1]} r={r} fill="#fff" stroke={SLATE} strokeWidth={5} strokeDasharray="12 10" />)}
          {[0, 1, 2, 3, 4].map((i) => <Disc key={i} p={pos(i, v)} r={r} color={TC[i]} label={LET[i]} start={bs ? bs[i] : -100} ring={rings[i]} />)}
        </Svg>
      </div>
      {names && [0, 1, 2, 3, 4].map((i) => {
        const p = pos(i, v);
        const right = i <= 2;
        return (
          <Lab key={i} x={right ? p[0] + r + 14 : p[0] - r - 14} y={p[1] - 26 + (i === 2 ? 30 : 0)} start={-100} size={40} color={TC[i]} weight={900}>
            <span style={{ display: 'inline-block', transform: right ? 'none' : 'translateX(-100%)' }}>{NAME[i]}</span>
          </Lab>
        );
      })}
    </>
  );
};

/** A small pill beside a badge, clear of it and of the frame edge (T and the side teams to the right, the rest below). */
const TAGOFF: Pt[] = [[165, 0], [160, 0], [170, 0], [-170, 0], [-20, -95]];
const Tag: React.FC<{ i: number; v?: V; start: number; end?: number; text: string; color?: string; size?: number; k?: number }> = ({ i, v = MAIN, start, end = INF, text, color, size = 44 }) => {
  const p = pos(i, v);
  const m = Math.max(v.s, 0.75);
  return <Pl x={p[0] + TAGOFF[i][0] * m} y={p[1] + TAGOFF[i][1] * m - 34} center start={start} end={end} color={color ?? TC[i]} soft size={size}>{text}</Pl>;
};

// ---------- the record table ----------
const Table: React.FC<{ arrows: Ar[]; x?: number; y?: number; start?: number; end?: number; pulse?: { t: number; start: number } }> = ({ arrows, x = 1050, y = 130, start = -100, end = INF, pulse }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const cnt = (t: number) => {
    let w = 0, l = 0;
    for (const [aw, al, s, e] of arrows) if (f >= s + 12 && (e === undefined || f < e)) { if (aw === t) w++; if (al === t) l++; }
    return [w, l];
  };
  const RH = 78;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 760, opacity: o }}>
      <div style={{ display: 'flex', fontSize: 40, fontWeight: 800, color: C.muted, height: 56, alignItems: 'center' }}>
        <span style={{ width: 300 }} />
        <span style={{ width: 230 }}>wins</span>
        <span style={{ width: 230 }}>losses</span>
      </div>
      {[0, 1, 2, 3, 4].map((t) => {
        const [w, l] = cnt(t);
        const done = w === 2 && l === 2;
        const ps = pulse && pulse.t === t ? 1 + 0.25 * Math.sin(Math.min(1, Math.max(0, (f - pulse.start) / 40)) * Math.PI * 2) : 1;
        return (
          <div key={t} style={{ display: 'flex', alignItems: 'center', height: RH - 6, marginBottom: 6, borderRadius: 20, background: done ? 'rgba(33,196,93,0.16)' : '#fff', boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
            <div style={{ width: 300, display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 16 }}>
              <svg width={56} height={56}><circle cx={28} cy={28} r={27} fill={TC[t]} /><text x={28} y={30} textAnchor="middle" dominantBaseline="central" fontSize={32} fontWeight={900} fill="#fff">{LET[t]}</text></svg>
              <span style={{ fontSize: 40, fontWeight: 800, color: C.ink }}>{NAME[t]}</span>
            </div>
            {[w, l].map((c, col) => (
              <div key={col} style={{ width: 230, display: 'flex', gap: 14, transform: `scale(${col === 1 ? ps : 1})`, transformOrigin: '0 50%' }}>
                {[0, 1].map((k) => (
                  <svg key={k} width={44} height={44}><circle cx={22} cy={22} r={18} fill={c > k ? (col === 0 ? GRN : SLATE) : 'none'} stroke={c > k ? 'none' : '#d5d9e4'} strokeWidth={4} strokeDasharray={c > k ? undefined : '6 6'} /></svg>
                ))}
              </div>
            ))}
            {done && <svg width={50} height={50} style={{ marginLeft: -40 }}><circle cx={25} cy={25} r={24} fill={OK} /><path d="M14 26 L22 34 L37 16" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- text cards ----------
const Hl: React.FC<{ from: number; color?: string; children: React.ReactNode }> = ({ from, color = 'rgba(245,166,11,0.38)', children }) => {
  const f = useCurrentFrame();
  return <span style={{ background: `linear-gradient(${color}, ${color}) no-repeat 0 85% / ${ease(f, from, 14) * 100}% 55%`, borderRadius: 6 }}>{children}</span>;
};

const QText: React.FC<{ marks?: number[] }> = ({ marks = [INF, INF, INF] }) => (
  <>
    Five different teams play a round-robin: every two teams play exactly one game, and <Hl from={marks[0]}>no game is tied</Hl>. Each team <Hl from={marks[1]}>wins exactly 2 games</Hl>. In <Hl from={marks[2]}>how many ways</Hl> can the results turn out?
  </>
);

const Card: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; end?: number; children: React.ReactNode }> = ({ x, y, w, size = 44, start = 0, end = INF, children }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '20px 32px', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start), opacity: o }}>
      {children}
    </div>
  );
};

const CH = ['12', '20', '24', '30', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; hiAt?: number; wrap?: boolean; gap?: number }> = ({ x, y, size = 54, start = () => -100, hi, hiAt = INF, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap, width: 860 }}>
      {CH.map((c, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? OK : '#fff', color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A tiny "winner beats loser" game card. */
const GameCard: React.FC<{ x: number; y: number; w: number; l: number; start: number; end?: number }> = ({ x, y, w, l, start, end = INF }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const a: Pt = [x + 60, y + 60], b: Pt = [x + 300, y + 60];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ position: 'absolute', left: x - 20, top: y - 20, width: 420, height: 200, borderRadius: 26, background: '#fff', boxShadow: '0 6px 20px rgba(30,40,80,0.09)' }} />
      <Svg>
        <Disc p={a} r={44} color={TC[w]} label={LET[w]} />
        <Disc p={b} r={44} color={TC[l]} label={LET[l]} />
        <Arr a={a} b={b} start={start + 6} color={TC[w]} w={12} pad={52} h={28} />
      </Svg>
      <div style={{ position: 'absolute', left: x - 20, top: y + 120, width: 420, textAlign: 'center', fontSize: 38, fontWeight: 900, color: C.ink }}>{NAME[w]} beat {NAME[l]}</div>
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={130} w={1260} size={48} start={0}><QText /></Card>
    <ChoiceRow x={60} y={620} size={54} gap={26} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// =====================================================================
// intro
// =====================================================================
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pent names />
    <Pl x={1300} y={230} center start={at(scene, 0, 0.05)} color={C.violet} size={66}>10 games · 0 ties</Pl>
    {[0, 1, 2, 3, 4].map((i) => {
      const p = pos(i);
      return <Pl key={i} x={p[0] + 40} y={p[1] - 96} center start={at(scene, 0, 0.62) + i * 3} color={GOLD} size={38}>1st</Pl>;
    })}
    <Lab x={1300} y={440} center start={at(scene, 1, 0.1)} size={104} weight={900} color={C.violet}>How many ways?</Lab>
  </>
);

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => {
  const v: V = { cx: 440, cy: 480, s: 0.85 };
  const l0 = at(scene, 0, 0.35), len = scene.lines[0].frames * 0.55;
  const pairs: [number, number][] = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) pairs.push([i, j]);
  const glow: Gl[] = pairs.map(([a, b], k) => [a, b, l0 + Math.round((k * len) / 10), l0 + Math.round((k * len) / 10) + 20]);
  return (
    <>
      <Pent v={v} glow={glow} names />
      <Card x={960} y={110} w={900} size={44} start={0}>
        <QText marks={[at(scene, 1, 0.1), at(scene, 1, 0.55), at(scene, 2, 0.4)]} />
      </Card>
      <Lab x={1410} y={540} center start={at(scene, 0, 0.5)} end={at(scene, 1, 0)} size={50} color={C.violet}>every two teams: 1 game</Lab>
      <ChoiceRow x={960} y={600} size={54} start={(i) => (i < 3 ? at(scene, 3, 0.05 + i * 0.3) : at(scene, 4, 0.05 + (i - 3) * 0.4))} />
    </>
  );
};

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const v: V = { cx: 480, cy: 470, s: 1 };
  const g0 = at(scene, 0, 0.15);
  return (
    <>
      <Pent v={v} names glow={[[TI, SH, g0, at(scene, 1, 0)], [TI, HA, g0, at(scene, 1, 0)], [TI, JE, g0, at(scene, 1, 0)], [TI, KI, g0, at(scene, 1, 0)]]} />
      <Pl x={1380} y={210} center start={at(scene, 0, 0.2)} end={INF} color={TC[0]} soft size={62}>Tigers: 4 games</Pl>
      <Pl x={1380} y={330} center start={at(scene, 0, 0.55)} color={C.violet} size={62}>2 wins + 2 losses</Pl>
      <GameCard x={1010} y={470} w={0} l={1} start={at(scene, 1, 0.3)} />
      <GameCard x={1450} y={470} w={1} l={0} start={at(scene, 1, 0.45)} />
      <Pl x={1380} y={710} center start={at(scene, 1, 0.6)} color={TRAP} soft size={56}>different results</Pl>
    </>
  );
};

// =====================================================================
// sol1-start
// =====================================================================
const S1_ARROWS = (s: Scene): Ar[] => [[TI, SH, at(s, 3, 0.35)], [TI, HA, at(s, 3, 0.5)], [JE, TI, at(s, 3, 0.7)], [KI, TI, at(s, 3, 0.85)]];
const Sol1Start: SceneComponent = ({ scene }) => {
  const ar = S1_ARROWS(scene);
  const pairs = ['SH', 'SJ', 'SK', 'HJ', 'HK', 'JK'];
  const col = (c: string) => TC[LET.indexOf(c)];
  const t0 = at(scene, 0, 0.1);
  return (
    <>
      <Pent names arrows={ar} rings={{}} glow={[0, 1, 2, 3].map((k): Gl => [TI, [SH, HA, JE, KI][k], t0, at(scene, 1, 0)])} />
      <Table arrows={ar} />
      <Parts x={1425} y={600} center size={78} parts={[[T`4\times3 = 12`, at(scene, 1, 0.35)]]} end={at(scene, 2, 0.4)} />
      <Parts x={1425} y={600} center size={78} parts={[[T`12\div2 = 6\text{ pairs}`, at(scene, 2, 0.5)]]} />
      {/* S,H = H,S merge */}
      <Win from={at(scene, 2, 0.05)} to={at(scene, 2, 0.5)}>
        <Pl x={1215} y={700} center start={at(scene, 2, 0.05)} color={C.violet} soft size={52}>S, H</Pl>
        <Lab x={1425} y={704} center start={at(scene, 2, 0.1)} size={56}>=</Lab>
        <Pl x={1635} y={700} center start={at(scene, 2, 0.15)} color={C.violet} soft size={52}>H, S</Pl>
      </Win>
      {pairs.map((p, i) => (
        <Pl key={p} x={1062 + i * 145} y={740} center start={at(scene, 2, 0.62 + i * 0.05)} color={p === 'SH' ? GOLD : C.muted} soft size={44}>
          <span style={{ color: col(p[0]) }}>{p[0]}</span><span style={{ color: col(p[1]) }}>{p[1]}</span>
        </Pl>
      ))}
    </>
  );
};

// =====================================================================
// sol1-key
// =====================================================================
const Sol1Key: SceneComponent = ({ scene }) => {
  const b = base(BASE_T);
  const ar: Ar[] = [...b, [SH, HA, at(scene, 0, 0.7)], [HA, JE, at(scene, 2, 0.35)], [HA, KI, at(scene, 2, 0.42)]];
  return (
    <>
      <Pent arrows={ar} glow={[[SH, HA, at(scene, 0, 0.05), at(scene, 0, 0.8), GOLD]]} />
      <Table arrows={ar} pulse={{ t: HA, start: at(scene, 1, 0.45) }} />
      <Lab x={1425} y={610} center start={at(scene, 0, 0.1)} end={at(scene, 1, 0)} size={64} color={GOLD} weight={900}>key game: S vs H</Lab>
      <Pl x={1425} y={610} center start={at(scene, 1, 0.45)} end={at(scene, 2, 0)} color={C.ink} soft size={56}>H: 2 losses, full</Pl>
      <Pl x={1425} y={610} center start={at(scene, 2, 0.55)} color={GRN} size={60}>forced: H wins both</Pl>
    </>
  );
};

// =====================================================================
// sol1-finish
// =====================================================================
const Sol1Finish: SceneComponent = ({ scene }) => {
  const b = base([...BASE_T, [SH, HA], [HA, JE], [HA, KI]]);
  const ar: Ar[] = [...b, [SH, JE, at(scene, 1, 0.3)], [KI, SH, at(scene, 1, 0.75)], [JE, KI, at(scene, 3, 0.15)]];
  return (
    <>
      <Pent arrows={ar} glow={[[SH, JE, at(scene, 0, 0.4), at(scene, 1, 0.3)], [SH, KI, at(scene, 0, 0.4), at(scene, 1, 0.75)], [JE, KI, at(scene, 2, 0.15), at(scene, 3, 0.15)]]} />
      <Table arrows={ar} />
      <Lab x={1425} y={610} center start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} size={56} color={TC[1]} weight={900}>S: 1 win, needs 1 more</Lab>
      <Lab x={1425} y={610} center start={at(scene, 2, 0.45)} end={at(scene, 3, 0)} size={56} color={TC[4]} weight={900}>K: 2 wins, full</Lab>
    </>
  );
};

// =====================================================================
// sol1-count
// =====================================================================
const Leaf: React.FC<{ x: number; y: number; start: number; text: string; ok?: number; glow?: number; color: string; w?: number; end?: number }> = ({ x, y, start, text, ok = INF, glow = INF, color, w = 380, end = INF }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const g = f >= glow && f < ok ? 0.6 + 0.4 * Math.sin((f - glow) * 0.45) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '8px 18px', background: '#fff', border: `${f >= glow && f < ok ? 8 : 5}px solid ${f >= ok ? OK : color}`, borderRadius: 20, fontSize: 44, fontWeight: 800, textAlign: 'center', opacity: o * g, transform: `scale(${pop(f, start)})` }}>
      {text} {f >= ok && <span style={{ color: OK }}>✓</span>}
    </div>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const done = base([...BASE_T, [SH, HA], [HA, JE], [HA, KI]]);
  const sw = at(scene, 1, 0.3);
  const ar: Ar[] = [...done, [SH, JE, -100, sw], [KI, SH, -100, sw], [JE, KI, -100, sw], [SH, KI, sw], [JE, SH, sw + 8], [KI, JE, sw + 16]];
  const dimAt = at(scene, 2, 0);
  const treeEnd = at(scene, 3, 0);
  const ptrs = ['SH', 'SJ', 'SK', 'HJ', 'HK', 'JK'];
  return (
    <>
      <Win to={dimAt}><Pent arrows={ar} /></Win>
      <Win from={dimAt} o={0.28}><Pent arrows={ar} /></Win>
      {/* tree 1 */}
      <Win to={treeEnd}>
        <Pl x={1430} y={110} center start={at(scene, 0, 0.1)} color={TC[1]} size={46}>Sharks win the key game</Pl>
        <Leaf x={1000} y={210} start={at(scene, 0, 0.3)} text="S beats J" ok={at(scene, 0, 0.7)} color={C.muted} />
        <Leaf x={1440} y={210} start={at(scene, 0, 0.45)} text="S beats K" glow={at(scene, 0, 0.8)} ok={sw + 20} color={C.muted} />
        <Pl x={1430} y={310} center start={at(scene, 1, 0.5)} color={GRN} size={46}>2 ways</Pl>
        <Pl x={1430} y={410} center start={at(scene, 2, 0.1)} color={TC[2]} size={46}>Hawks win the key game</Pl>
        <Leaf x={1000} y={510} start={at(scene, 2, 0.3)} text="H beats J" ok={at(scene, 2, 0.45)} color={C.muted} />
        <Leaf x={1440} y={510} start={at(scene, 2, 0.45)} text="H beats K" ok={at(scene, 2, 0.6)} color={C.muted} />
        <Pl x={1430} y={660} center start={at(scene, 2, 0.75)} color={GRN} size={72}>4 ways</Pl>
      </Win>
      {/* list of pairs */}
      <Win from={treeEnd}>
        <Lab x={1000} y={120} start={treeEnd + 4} size={52} color={C.violet} weight={900}>6 pairs for the Tigers</Lab>
        {ptrs.map((p, i) => (
          <Pl key={p} x={1000 + (i % 2) * 440} y={210 + Math.floor(i / 2) * 100} start={at(scene, 3, 0.2 + i * 0.1)} color={C.muted} soft size={46}>
            <span style={{ color: TC[LET.indexOf(p[0])] }}>{p[0]}</span><span style={{ color: TC[LET.indexOf(p[1])] }}>{p[1]}</span> · 4 ways
          </Pl>
        ))}
      </Win>
      <Parts x={1430} y={540} center size={104} parts={[[T`6\times4 = 24`, at(scene, 4, 0.1)]]} />
      <ChoiceRow x={1000} y={720} size={46} gap={14} hi={2} hiAt={at(scene, 4, 0.6)} start={() => at(scene, 4, 0.05)} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// =====================================================================
// sol2-circle
// =====================================================================
const Seats: React.FC<{ v: V; start: number; end?: number }> = ({ v, start, end = INF }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  return (
    <Svg>
      <circle cx={v.cx} cy={v.cy} r={170 * v.s} fill="#eef0f8" opacity={o} />
      <circle cx={v.cx} cy={v.cy} r={170 * v.s} fill="none" stroke="#dfe3f0" strokeWidth={6} opacity={o} />
    </Svg>
  );
};
const MiniR: React.FC<{ v: V; arrows: Ar[]; label: string; start: number; end?: number; hl?: [number, number, number, number?][] }> = ({ v, arrows, label, start, end = INF, hl = [] }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      <Svg>
        {hl.map(([a, b, s, e], i) => <GlowLine key={i} a={pos(a, v)} b={pos(b, v)} start={s} end={e ?? INF} color={GOLD} w={22} />)}
      </Svg>
      <Pent v={v} arrows={arrows} />
      <Lab x={v.cx} y={v.cy - 300 * v.s - 120} center start={start} size={46} color={C.muted}>{label}</Lab>
    </div>
  );
};

const Sol2Circle: SceneComponent = ({ scene }) => {
  const sched = [0.08, 0.16, 0.33, 0.41, 0.58, 0.64, 0.72, 0.78, 0.84, 0.9];
  const ar: Ar[] = R_ALL.map(([w, l], i) => [w, l, at(scene, 2, sched[i])]);
  const ar2: Ar[] = base(R_ALL);
  const L1 = at(scene, 1, 0);
  const small: V = { cx: 1460, cy: 520, s: 0.62 };
  const arc = (a0: number, a1: number, r: number, c: V): string => {
    const p = (a: number) => [c.cx + r * Math.sin((a * Math.PI) / 180), c.cy - r * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  return (
    <>
      <Seats v={MAIN} start={at(scene, 0, 0.15)} />
      <Pent arrows={ar} lineOp={0.35} rings={{}} />
      <Win from={at(scene, 0, 0.5)} to={at(scene, 2, 0)}>
        <Svg>
          <path d={arc(26, 62, 372, MAIN)} stroke={C.violet} strokeWidth={10} fill="none" strokeLinecap="round" />
          {(() => {
            const th = (62 * Math.PI) / 180, ex = MAIN.cx + 372 * Math.sin(th), ey = MAIN.cy - 372 * Math.cos(th);
            const tx = Math.cos(th), ty = Math.sin(th); // clockwise tangent
            return <polygon points={`${ex + tx * 26},${ey + ty * 26} ${ex - ty * 18},${ey + tx * 18} ${ex + ty * 18},${ey - tx * 18}`} fill={C.violet} />;
          })()}
        </Svg>
        <Lab x={760} y={110} start={at(scene, 0, 0.55)} size={50} color={C.violet}>clockwise</Lab>
      </Win>
      <Card x={1010} y={110} w={820} size={58} start={at(scene, 1, 0.12)} end={at(scene, 2, 0)}>
        Each team beats the <span style={{ color: C.violet, fontWeight: 900 }}>next 2</span> teams, clockwise.
      </Card>
      <Win from={L1 + 40} to={at(scene, 2, 0)}>
        <Svg>
          <circle cx={pos(TI)[0]} cy={pos(TI)[1]} r={58} fill="none" stroke={GOLD} strokeWidth={9} />
          <circle cx={pos(SH)[0]} cy={pos(SH)[1]} r={66} fill="none" stroke={C.violet} strokeWidth={9} strokeDasharray="14 10" />
          <circle cx={pos(HA)[0]} cy={pos(HA)[1]} r={66} fill="none" stroke={C.violet} strokeWidth={9} strokeDasharray="14 10" />
        </Svg>
      </Win>
      {[0, 1, 2, 3, 4].map((i) => <Tag key={i} i={i} start={at(scene, 3, 0.15) + i * 3} text="2 wins" size={48} />)}
      <MiniR v={small} arrows={ar2} label="Solution 1's result" start={at(scene, 3, 0.4)} />
      <Pl x={1460} y={800 - 70} center start={at(scene, 3, 0.7)} color={GRN} size={56}>same result!</Pl>
    </>
  );
};

// =====================================================================
// sol2-why
// =====================================================================
const Sol2Why: SceneComponent = ({ scene }) => {
  const small: V = { cx: 1440, cy: 470, s: 0.62 };
  const bs = [at(scene, 1, 0.1), at(scene, 1, 0.5), at(scene, 1, 0.75), at(scene, 2, 0.3), at(scene, 2, 0.75)];
  const pulse = (0.6 + 0.4 * Math.sin(useCurrentFrame() * 0.4));
  return (
    <>
      <Seats v={MAIN} start={-100} />
      <Svg>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={pos(i)[0]} cy={pos(i)[1]} r={54} fill="#fff" stroke={SLATE} strokeWidth={6} strokeDasharray="12 10" opacity={useCurrentFrame() < bs[i] ? (useCurrentFrame() < at(scene, 0, 0.9) ? pulse : 1) : 0} />
        ))}
      </Svg>
      <Pent bs={bs} lineOp={0} />
      <MiniR v={small} arrows={base(R_ALL)} label="the result" start={-100}
        hl={[[SH, HA, at(scene, 1, 0.5), at(scene, 2, 0)], [SH, JE, at(scene, 2, 0.15), at(scene, 3, 0)]]} />
      <Lab x={1440} y={680} center start={at(scene, 1, 0.5)} end={at(scene, 2, 0)} size={52} color={GOLD}>S beat H</Lab>
      <Lab x={1440} y={680} center start={at(scene, 2, 0.15)} end={at(scene, 3, 0)} size={52} color={GOLD}>S also beat J</Lab>
      <Pl x={1440} y={740} center start={at(scene, 3, 0.4)} color={C.violet} size={56}><Tex tex={T`1\text{ result}\leftrightarrow1\text{ seating}`} size={50} color="#fff" /></Pl>
    </>
  );
};

// =====================================================================
// sol2-count
// =====================================================================
const Sol2Count: SceneComponent = ({ scene }) => {
  const small: V = { cx: 1440, cy: 440, s: 0.6 };
  const numAt = [0.1, 0.3, 0.5, 0.7].map((t) => at(scene, 1, t));
  const f = useCurrentFrame();
  const ghost = f >= at(scene, 0, 0.5) && f < at(scene, 1, 0);
  const rot = [KI, TI, SH, HA, JE];
  return (
    <>
      <Seats v={MAIN} start={-100} />
      <Svg>
        {[1, 2, 3, 4].map((i) => (
          <circle key={i} cx={pos(i)[0]} cy={pos(i)[1]} r={54} fill="#fff" stroke={SLATE} strokeWidth={6} strokeDasharray="12 10" opacity={f < at(scene, 1, 0) ? 1 : 0} />
        ))}
      </Svg>
      <Pent lineOp={0} bs={[-100, INF, INF, INF, INF]} />
      {[0, 1, 2, 3, 4].map((i) => i > 0 && <Win key={i} from={at(scene, 0, 0.1)} to={at(scene, 1, 0)}><Svg><Disc p={pos(i)} r={50} color={TC[i]} label={LET[i]} start={at(scene, 0, 0.1)} /></Svg></Win>)}
      <Pl x={640} y={150} start={at(scene, 0, 0.2)} end={at(scene, 1, 0)} color={TC[0]} soft size={38}>Tigers stay at the top</Pl>
      {[1, 2, 3, 4].map((i) => (
        <Svg key={i}><Disc p={pos(i)} r={46} color={C.violet} label={String(5 - i)} start={numAt[i - 1]} fs={54} /></Svg>
      ))}
      {ghost && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, at(scene, 0, 0.5), 12) * 0.9 }}>
          <Svg>
            {[0, 1, 2, 3, 4].map((i) => {
              const p = pos(i, small);
              return <Disc key={i} p={p} r={30} color={TC[rot[i]]} label={LET[rot[i]]} start={at(scene, 0, 0.5)} />;
            })}
          </Svg>
          <Lab x={1440} y={140} center start={at(scene, 0, 0.5)} size={46} color={C.muted}>turn the table 1 seat</Lab>
          <Pl x={1440} y={680} center start={at(scene, 0, 0.7)} color={GRN} size={54}>same results</Pl>
        </div>
      )}
      <Parts x={1440} y={250} center size={84} parts={[[T`4`, numAt[0]], [T`\times 3`, numAt[1]], [T`\times 2`, numAt[2]], [T`\times 1`, numAt[3]]]} end={at(scene, 2, 0)} />
      <Parts x={1440} y={420} center size={104} parts={[[T`= 24`, at(scene, 1, 0.82)]]} end={at(scene, 2, 0)} />
      <Card x={1010} y={150} w={820} size={52} start={at(scene, 2, 0.08)}><b style={{ color: C.violet }}>Solution 1:</b> any win totals</Card>
      <Card x={1010} y={330} w={820} size={52} start={at(scene, 2, 0.55)}><b style={{ color: GRN }}>Solution 2:</b> a check when all 5 teams tie</Card>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ letter: string; val: string; eq: string; start: number; end: number }> = ({ letter, val, eq, start, end }) => (
  <>
    <Pl x={1010} y={120} start={start} end={end} color={TRAP} size={64}>Choice {letter} · {val}</Pl>
    <Parts x={1010} y={240} size={96} parts={[[eq, start + 10]]} end={end} color={TRAP} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const v: V = { cx: 470, cy: 470, s: 0.85 };
  const e = (i: number) => at(scene, i, 0);
  const ar: Ar[] = [[TI, SH, at(scene, 4, 0.25), e(5)]];
  return (
    <>
      <Pent v={v} arrows={ar} glow={[[TI, SH, at(scene, 6, 0.25), INF]]} />
      <TrapCard letter="A" val="12" eq={T`6\times2 = 12`} start={e(0)} end={e(1)} />
      <Lab x={1010} y={400} start={at(scene, 0, 0.45)} end={e(1)} size={46} color={C.ink} w={800}>
        <span style={{ border: `5px solid ${OK}`, borderRadius: 18, padding: '6px 16px', display: 'inline-block', marginBottom: 14 }}>Sharks win the key game ✓</span><br />
        <span style={{ border: `5px dashed ${TRAP}`, borderRadius: 18, padding: '6px 16px', display: 'inline-block', color: TRAP, opacity: 0.9 }}>Hawks win it? Left out</span>
      </Lab>
      <TrapCard letter="B" val="20" eq={T`10\times2 = 20`} start={e(1)} end={e(3)} />
      <Lab x={1010} y={400} start={at(scene, 1, 0.5)} end={e(3)} size={46} w={800}>10 games × 2 possible winners</Lab>
      <Pl x={1010} y={500} start={at(scene, 2, 0.2)} end={e(3)} color={TRAP} soft size={54}>2 wins each? never checked</Pl>
      <TrapCard letter="D" val="30" eq={T`5\times6 = 30`} start={e(3)} end={e(5)} />
      <Lab x={1010} y={400} start={at(scene, 3, 0.45)} end={e(5)} size={46} w={800}>5 teams × 6 pairs each</Lab>
      <Pl x={1010} y={500} start={at(scene, 4, 0.5)} end={e(5)} color={TRAP} soft size={54}>S already has 1 loss</Pl>
      <Pl x={1010} y={620} start={at(scene, 4, 0.7)} end={e(5)} color={TRAP} size={54}>S can't pick freely</Pl>
      <TrapCard letter="E" val="36" eq={T`6\times6 = 36`} start={e(5)} end={INF} />
      <Lab x={1010} y={400} start={at(scene, 5, 0.45)} size={46} w={800}>6 pairs for T × 6 pairs for S</Lab>
      <Pl x={1010} y={500} start={at(scene, 6, 0.4)} color={TRAP} soft size={54}>T vs S: already decided</Pl>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const WINS = [3, 3, 2, 1, 1];
const Variant: SceneComponent = ({ scene }) => {
  const tAt = [at(scene, 1, 0.15), at(scene, 1, 0.5), at(scene, 1, 0.82), at(scene, 2, 0.12), at(scene, 2, 0.45)];
  return (
    <>
      <Pent />
      <Card x={1000} y={110} w={860} size={50} start={at(scene, 0, 0.15)}>Same 5 teams: every two play once, no ties.</Card>
      {[0, 1, 2, 3, 4].map((i) => (
        <Pl key={i} x={1010} y={298 + i * 92} start={tAt[i]} color={TC[i]} soft size={46}>{NAME[i]}: {WINS[i]} {WINS[i] === 1 ? 'win' : 'wins'}</Pl>
      ))}
      <Pl x={1010} y={766} start={at(scene, 2, 0.75)} color={C.violet} size={60}>How many ways?</Pl>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Pent v={{ cx: 400, cy: 480, s: 0.75 }} />
    {[0, 1, 2, 3, 4].map((i) => (
      <Pl key={i} x={820} y={150 + i * 92} start={-100} color={TC[i]} soft size={44}>{NAME[i]}: {WINS[i]} {WINS[i] === 1 ? 'win' : 'wins'}</Pl>
    ))}
    <Pl x={820} y={640} start={-100} color={C.violet} size={54}>How many ways?</Pl>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// =====================================================================
// variant-ans
// =====================================================================
const Loop: React.FC<{ x: number; y: number; order: number[]; start: number; end?: number }> = ({ x, y, order, start, end = INF }) => {
  const P: Pt[] = [[x, y - 112], [x - 112, y + 96], [x + 112, y + 96]]; // H, J, K
  const idx = [HA, JE, KI];
  const q = order.map((t) => idx.indexOf(t));
  return (
    <Svg>
      {q.map((a, k) => {
        const b = q[(k + 1) % 3];
        return <Arr key={k} a={P[a]} b={P[b]} start={start + k * 8} end={end} color={TC[order[k]]} w={14} pad={56} h={34} />;
      })}
      {P.map((p, k) => <Disc key={k} p={p} r={48} color={TC[idx[k]]} label={LET[idx[k]]} start={start} end={end} fs={52} />)}
    </Svg>
  );
};
const Later: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => (useCurrentFrame() >= a ? <>{children}</> : null);
const VarAns: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const common: Ar[] = [[TI, SH, l(0, 0.3)], [SH, HA, l(1, 0.1)], [SH, JE, l(1, 0.2)], [SH, KI, l(1, 0.3)]];
  const caseH: Ar[] = [[HA, TI, l(2, 0.05), l(3, 0)], [TI, JE, l(2, 0.2), l(3, 0)], [TI, KI, l(2, 0.3), l(3, 0)]];
  const caseJ: Ar[] = [[JE, TI, l(3, 0.05), l(4, 0)], [TI, HA, l(3, 0.15), l(4, 0)], [TI, KI, l(3, 0.25), l(4, 0)], [HA, JE, l(3, 0.45), l(4, 0)], [HA, KI, l(3, 0.55), l(4, 0)], [KI, JE, l(3, 0.65), l(4, 0)]];
  const caseK: Ar[] = [[KI, TI, l(4, 0.05)], [TI, HA, l(4, 0.15)], [TI, JE, l(4, 0.25)], [HA, JE, l(4, 0.4)], [HA, KI, l(4, 0.5)], [JE, KI, l(4, 0.6)]];
  const ar = [...common, ...caseH, ...caseJ, ...caseK];
  const mid = (a: number, b: number): Pt => [(pos(a)[0] + pos(b)[0]) / 2, (pos(a)[1] + pos(b)[1]) / 2];
  const q0 = l(1, 0.6), q1 = l(2, 0);
  return (
    <>
      <Pent arrows={ar} glow={[[TI, HA, q0, q1], [TI, JE, q0, q1], [TI, KI, q0, q1]]} />
      <Win from={q0} to={q1}>
        <Svg>
          {[HA, JE, KI].map((t) => <Disc key={t} p={mid(TI, t)} r={26} color={GOLD} label="?" start={q0} fs={36} />)}
        </Svg>
      </Win>
      <Pl x={835} y={343} start={l(0, 0.6)} color={TC[1]} soft size={42}>S: full</Pl>
      {/* needs 1 */}
      {[HA, JE, KI].map((t) => <Tag key={t} i={t} start={l(2, 0.45)} end={l(3, 0)} text="needs 1" size={44} />)}
      {([[HA, 'needs 2', 3, 'needs 2', 4], [JE, 'full', 3, 'needs 1', 4], [KI, 'needs 1', 3, 'full', 4]] as [number, string, number, string, number][]).map(([t, a, la, b, lb]) => (
        <Fragment key={t}>
          <Tag i={t} start={l(la, 0.08)} end={l(lb, 0)} text={a} size={44} color={a === 'full' ? GRN : undefined} />
          <Tag i={t} start={l(lb, 0.08)} end={l(5, 0)} text={b} size={44} color={b === 'full' ? GRN : undefined} />
        </Fragment>
      ))}
      <Win from={l(2, 0.5)} to={l(3, 0)}>
        <Loop x={1190} y={500} order={[HA, JE, KI]} start={l(2, 0.55)} />
        <Loop x={1620} y={500} order={[JE, HA, KI]} start={l(2, 0.7)} />
      </Win>
      {/* case ledger */}
      <Pl x={1010} y={110} start={l(2, 0.02)} color={TC[2]} soft size={46}>Hawks beat Tigers<Later at={l(2, 0.88)}>: 2 ways</Later></Pl>
      <Pl x={1010} y={200} start={l(3, 0.02)} color={TC[3]} soft size={46}>Jets beat Tigers<Later at={l(3, 0.88)}>: 1 way</Later></Pl>
      <Pl x={1010} y={290} start={l(4, 0.02)} color={TC[4]} soft size={46}>Kings beat Tigers<Later at={l(4, 0.5)}>: 1 way</Later></Pl>
      <Parts x={1425} y={440} center size={92} parts={[[T`2+1+1 = 4`, l(4, 0.6)]]} end={l(5, 0.5)} />
      <Parts x={1425} y={560} center size={120} parts={[[T`4+4 = 8`, l(5, 0.78)]]} />
      <Lab x={1425} y={440} center start={l(5, 0.1)} size={50} color={C.muted}>Sharks win first: 4 more</Lab>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const forced: [number, number][] = [[SH, HA], [HA, JE], [HA, KI], [SH, JE], [KI, SH], [JE, KI]];
  const ar: Ar[] = [...BASE_T.map(([w, l], i): Ar => [w, l, at(scene, 0, 0.05 + i * 0.07)]), ...forced.map(([w, l], i): Ar => [w, l, at(scene, 0, 0.45 + i * 0.08)])];
  return (
    <>
      <Pent arrows={ar} />
      <Parts x={1425} y={400} center size={130} parts={[[T`6\times4 = 24`, at(scene, 1, 0.3)]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': Sol1Start,
  'sol1-key': Sol1Key,
  'sol1-finish': Sol1Finish,
  'sol1-count': Sol1Count,
  'sol2-circle': Sol2Circle,
  'sol2-why': Sol2Why,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five teams, 10 grey game lines, a small gold trophy on every badge. No arrows, numbers or answer.
export const Thumb: React.FC = () => {
  const c: Pt = [350, 350];
  const P = [0, 1, 2, 3, 4].map((i) => {
    const a = (i * 72 * Math.PI) / 180;
    return [c[0] + 230 * Math.sin(a), c[1] - 230 * Math.cos(a)] as Pt;
  });
  const lines: [number, number][] = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) lines.push([i, j]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who', <span key="w" style={{ color: C.red }}>Won?</span>]}>
      <svg viewBox="0 0 700 700" style={{ width: '100%', height: '100%' }}>
        {lines.map(([i, j], k) => <line key={k} x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} stroke={GREY} strokeWidth={9} strokeLinecap="round" />)}
        {P.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={62} fill={TC[i]} />
            <g transform={`translate(${p[0]} ${p[1]})`}>
              <path d="M-26 -34 H26 V-8 C26 12 12 22 0 22 C-12 22 -26 12 -26 -8 Z" fill={GOLD} stroke="#fff" strokeWidth={4} />
              <path d="M-26 -26 H-40 C-40 -6 -32 2 -22 4 M26 -26 H40 C40 -6 32 2 22 4" fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" />
              <rect x={-6} y={20} width={12} height={14} fill={GOLD} />
              <rect x={-20} y={32} width={40} height={10} rx={4} fill={GOLD} stroke="#fff" strokeWidth={3} />
            </g>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
