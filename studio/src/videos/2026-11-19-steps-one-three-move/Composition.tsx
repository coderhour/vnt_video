import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import SEGS_RAW from './segs.json';

export const SLUG = '2026-11-19-steps-one-three-move';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SEGS = SEGS_RAW as Record<string, number[][]>;
const GRN = C.primary;
const PUR = C.violet;
const AMB = '#f59e0b';
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const MV: Record<number, string> = { 1: GRN, 2: PUR, 3: AMB };

// ---------- timing ----------
/** Frame (scene-relative) where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  const segs = SEGS[`${scene.id}:${i}`] ?? [[0, line.frames]];
  const tot = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let fr = segs[segs.length - 1][1];
  for (const [x, y] of segs) {
    if (rem <= y - x) {
      fr = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(fr) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
const endV = (scene: Scene, i: number, off = 0) => {
  const line = scene.lines[i];
  const segs = SEGS[`${scene.id}:${i}`];
  return line.from + (segs ? segs[segs.length - 1][1] : line.frames) + off;
};

// ---------- generic pieces ----------
const fo = (f: number, b?: number) => (b === undefined ? 1 : 1 - ease(f, b, 10));

const FD: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * fo(f, b);
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Say: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, a, b, size = 52, color = INK, weight = 800, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 16}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o }}>{children}</div>
  );
};

const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color = '#5b6475', size = 46, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 14}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
  );
};

/** Centered equation. `strike` adds a red cross after it. */
const Eq: React.FC<{ x: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string; strike?: number; mark?: string }> = ({ x, y, a, b, tex, size = 64, color = INK, strike, mark }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 16}px)`, whiteSpace: 'nowrap', opacity: o * (1 - 0.5 * sp) }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: '100%', top: '50%', marginLeft: 22, transform: 'translateY(-50%)', fontSize: size * 0.9, fontWeight: 900, color: RED, lineHeight: 1, opacity: sp }}>✗</div>}
        {mark && <div style={{ position: 'absolute', left: '100%', top: '50%', marginLeft: 22, transform: 'translateY(-50%)', fontSize: size * 0.9, fontWeight: 900, color: OK, lineHeight: 1, opacity: p }}>{mark}</div>}
      </div>
    </div>
  );
};

/** Equation in two parts: the result part (e.g. "= 15") appears on its own frame `a2`. */
const Eq2: React.FC<{ x: number; y: number; a: number; a2: number; b?: number; t1: string; t2: string; size?: number; c1?: string; c2?: string }> = ({ x, y, a, a2, b, t1, t2, size = 60, c1 = INK, c2 = INK }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const p2 = ease(f, a2, 10);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 16}px)`, whiteSpace: 'nowrap', opacity: o, display: 'flex', alignItems: 'center', gap: 18 }}>
      <Tex tex={t1} size={size} color={c1} />
      <div style={{ opacity: p2, transform: `translateX(${(1 - p2) * -10}px)` }}>
        <Tex tex={t2} size={size} color={c2} />
      </div>
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; a: number; b?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, a, b, color, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - p) * 24}px)`, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

// ---------- stairs ----------
const GY = 780;
const X0 = 150;
const geo = (n: number) => {
  const w = 840 / (n + 1);
  const h = 574 / n;
  return { n, w, h, cx: (i: number) => X0 + w * i + w / 2, top: (i: number) => GY - h * i };
};

type Badge = { i: number; v: string; a: number; hi?: number };

/** Side-view staircase with the treehouse on the top tread. Tread labels sit under the ground; badges are the ladder counts. */
const Stairs: React.FC<{ n?: number; ground?: boolean; badges?: Badge[]; bc?: string; labelsAt?: number; b?: number; house?: boolean }> = ({ n = 7, ground = false, badges = [], bc = GRN, labelsAt = 0, b, house = true }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  const lo = ease(f, labelsAt, 12);
  const o = fo(f, b);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 110, top: GY, width: g.w * (n + 1) + 80, height: 12, borderRadius: 6, background: '#b9c0d0' }} />
      {Array.from({ length: n }, (_, k) => k + 1).map((i) => (
        <div key={i} style={{ position: 'absolute', left: X0 + g.w * i, top: g.top(i), width: g.w, height: GY - g.top(i), boxSizing: 'border-box', background: '#e8ebf4', borderTop: '9px solid #b9c0d0', borderLeft: '3px solid #d4d9e6', borderRight: '3px solid #d4d9e6' }} />
      ))}
      {house && (
        <>
          <div style={{ position: 'absolute', left: g.cx(n) - 42, top: g.top(n) - 66, width: 84, height: 60, background: '#e9c98b', borderRadius: 6, border: '4px solid #c49a50', boxSizing: 'border-box' }}>
            <div style={{ position: 'absolute', left: 30, top: 18, width: 24, height: 38, background: '#8a5a2b', borderRadius: '12px 12px 0 0' }} />
          </div>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <polygon points={`${g.cx(n) - 58},${g.top(n) - 64} ${g.cx(n)},${g.top(n) - 112} ${g.cx(n) + 58},${g.top(n) - 64}`} fill="#c0563a" />
          </svg>
        </>
      )}
      {Array.from({ length: n + (ground ? 1 : 0) }, (_, k) => k + (ground ? 0 : 1)).map((i) => (
        <div key={i} style={{ position: 'absolute', left: g.cx(i) - 40, width: 80, top: GY + 16, textAlign: 'center', fontSize: 46, lineHeight: 1, fontWeight: 900, color: '#6b7488', opacity: lo }}>{i}</div>
      ))}
      {badges.map((q, k) => {
        const p = pop(f, q.a);
        if (f < q.a) return null;
        const pu = q.hi === undefined ? 0 : ease(f, q.hi, 6) * (1 - ease(f, q.hi + 10, 18));
        const cy = q.i === 0 ? GY - 44 : g.top(q.i) + g.h / 2 + 4;
        return (
          <div key={k} style={{ position: 'absolute', left: g.cx(q.i) - 33, top: cy - 33, width: 66, height: 66, borderRadius: '50%', background: bc, color: '#fff', fontSize: q.v.length > 2 ? 40 : 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p * (1 + 0.28 * pu)})`, boxShadow: pu > 0.05 ? `0 0 0 ${8 * pu}px rgba(245,158,11,${0.6 * pu})` : '0 3px 8px rgba(30,40,80,0.2)' }}>{q.v}</div>
        );
      })}
    </div>
  );
};

/** Arc between two treads, drawn from frame `a` (fades at `b`). */
const Hop: React.FC<{ n?: number; from: number; to: number; a: number; b?: number; dur?: number; w?: number; color?: string }> = ({ n = 7, from, to, a, b, dur = 16, w, color }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  const d = to - from;
  const x1 = g.cx(from);
  const y1 = g.top(from) - 16;
  const x2 = g.cx(to);
  const y2 = g.top(to) - 16;
  const lift = 40 + 48 * d;
  const p = ease(f, a, dur);
  const o = fo(f, b);
  if (p < 0.01 || o < 0.01) return null;
  const col = color ?? MV[d];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - lift} ${x2} ${y2}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={col} strokeWidth={d === 3 ? 14 : 9} strokeLinecap="round" />
      {p > 0.98 && <circle cx={x2} cy={y2} r={d === 3 ? 11 : 8} fill={col} />}
    </svg>
  );
};

/** Dev: a dot that hops tread to tread along `route` (each entry: tread, frame it arrives). */
const Dev: React.FC<{ n?: number; route: { i: number; t: number }[]; b?: number }> = ({ n = 7, route, b }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  let cur = route[0];
  let prev = route[0];
  for (const r of route) {
    if (f >= r.t - 14) {
      prev = cur;
      cur = r;
    }
  }
  const idx = route.indexOf(cur);
  prev = idx > 0 ? route[idx - 1] : cur;
  const p = idx > 0 ? ease(f, cur.t - 14, 14) : 1;
  const px = g.cx(prev.i);
  const cxp = g.cx(cur.i);
  const py = g.top(prev.i) - 30;
  const cyp = g.top(cur.i) - 30;
  const lift = 60 * Math.abs(cur.i - prev.i);
  const x = px + (cxp - px) * p;
  const y = py + (cyp - py) * p - 4 * lift * p * (1 - p) * 0.5;
  return (
    <div style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: '#2f3445', opacity: fo(f, b), boxShadow: '0 3px 8px rgba(30,40,80,0.3)' }}>
      <div style={{ position: 'absolute', left: 9, top: 12, width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />
      <div style={{ position: 'absolute', left: 26, top: 12, width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />
    </div>
  );
};

// ---------- move chips ----------
const Chip: React.FC<{ d: number; size?: number; bad?: boolean; dim?: number; lift?: number }> = ({ d, size = 76, bad, dim = 1, lift = 0 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, background: MV[d], color: '#fff', fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: dim, boxShadow: bad ? `0 0 0 5px ${RED}` : '0 3px 8px rgba(30,40,80,0.18)', transform: `translateY(${-lift}px)`, flex: '0 0 auto' }}>{d}</div>
);

/** A row of chips at (x, y), left-aligned. `ts[k]` = frame chip k appears. */
const Chips: React.FC<{ x: number; y: number; ds: number[]; size?: number; gap?: number; ts?: number[]; a?: number; b?: number; bad?: boolean; dims?: number[]; liftAt?: number; liftIdx?: number }> = ({ x, y, ds, size = 76, gap = 10, ts, a = -1, b, bad, dims, liftAt, liftIdx }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {ds.map((d, k) => {
        const p = ts ? ease(f, ts[k], 10) : 1;
        const lf = liftAt !== undefined && liftIdx === k ? ease(f, liftAt, 14) * 74 : 0;
        return (
          <div key={k} style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
            <Chip d={d} size={size} bad={bad} dim={dims ? dims[k] : 1} lift={lf} />
          </div>
        );
      })}
    </div>
  );
};

const chipsW = (n: number, size: number, gap = 10) => n * size + (n - 1) * gap;

/** Small amber caret under a row of chips at slot k (0..m). */
const Caret: React.FC<{ x: number; y: number; a: number; b?: number; bad?: boolean; size?: number }> = ({ x, y, a, b, bad, size = 26 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 8);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y, opacity: o }} width={size} height={size} viewBox="0 0 26 26">
      <path d="M13 3 L23 22 L3 22 Z" fill={bad ? 'none' : AMB} stroke={bad ? RED : AMB} strokeWidth={3} strokeDasharray={bad ? '5 4' : undefined} />
    </svg>
  );
};

/** x of slot k for a row of m chips starting at x. */
const slotX = (x: number, m: number, k: number, size: number, gap: number) => (k === 0 ? x - gap / 2 - 2 : k === m ? x + chipsW(m, size, gap) + gap / 2 + 2 : x + k * (size + gap) - gap / 2);

const Carets: React.FC<{ x: number; y: number; m: number; size: number; gap: number; a: number; spread?: number; b?: number }> = ({ x, y, m, size, gap, a, spread = 4, b }) => (
  <>
    {Array.from({ length: m + 1 }, (_, k) => (
      <Caret key={k} x={slotX(x, m, k, size, gap)} y={y + size + 4} a={a + k * spread} b={b} />
    ))}
  </>
);

// ---------- case boxes ----------
const RX = 1060;
const CaseBox: React.FC<{ x: number; title: string; a: number; lit?: number; dim?: number; count?: string; countAt?: number; countColor?: string }> = ({ x, title, a, lit, dim, count, countAt, countColor = OK }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  const l = lit === undefined ? 0 : ease(f, lit, 10);
  const d = dim === undefined ? 0 : ease(f, dim, 12);
  const c = countAt === undefined ? 0 : ease(f, countAt, 10);
  if (p < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 150, width: 385, height: 142, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `6px solid ${l > 0.02 ? GRN : 'transparent'}`, opacity: p * (1 - 0.55 * d), transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{title}</div>
      {count && <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.2, color: countColor, opacity: c, transform: `translateY(${(1 - c) * 10}px)` }}>{count}</div>}
    </div>
  );
};

// ---------- question card + choices ----------
const QS: React.ReactNode[] = ['Dev climbs 7 steps.', ' Each move: up 1, 2 or 3 steps.', <> He makes at most one <span style={{ whiteSpace: 'nowrap' }}>3-step</span> move.</>, ' In how many ways can he reach the top?'];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; lit: number[]; a?: number }> = ({ x, y, w, size, lit, a = -10 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} a={a} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
      {QS.map((s, k) => (
        <span key={k} style={{ opacity: 0.35 + 0.65 * ease(f, lit[k], 10), color: INK }}>
          {s}
        </span>
      ))}
    </Card>
  );
};

const CH = ['21', '36', '41', '44', '47'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; w?: number; pulse?: number; hi?: number; hiAt?: number; gap?: number; a?: number }> = ({ x, y, size, w = 800, pulse, hi, hiAt = 0, gap = 16, a = -10 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiAt, 8);
  const o = a < 0 ? 1 : ease(f, a, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: o }}>
      {CH.map((c, i) => {
        const on = hi === i ? h : 0;
        const pu = pulse !== undefined ? ease(f, pulse + i * 4, 6) * (1 - ease(f, pulse + i * 4 + 8, 14)) : 0;
        return (
          <div key={i} style={{ background: on > 0.02 ? `rgba(33,196,93,${0.22 * on})` : C.card, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${on > 0.02 ? OK : pu > 0.02 ? `rgba(12,194,129,${pu})` : 'transparent'}`, transform: `scale(${1 + 0.07 * pu})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Big green answer badge (spring pop at `a`). The chime is separate so it can land at the end of the line. */
const Ans: React.FC<{ x: number; y: number; a: number; value: string }> = ({ x, y, a, value }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, a, fps);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

/** The wrong-choice card header: red letter pill + the choice's number. */
const TrapHead: React.FC<{ letter: string; v: string; a: number; b?: number }> = ({ letter, v, a, b }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 560, top: 150, width: 800, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, opacity: o, transform: `translateY(${(1 - p) * 18}px)` }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 64, fontWeight: 900 }}>{letter}</div>
      <div style={{ fontSize: 110, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{v}</div>
    </div>
  );
};

// =============== INTRO ===============
const Intro: SceneComponent = ({ scene }) => {
  const tl = W(scene, 0, 'giant');
  const to = W(scene, 0, 'only works');
  return (
    <Bg>
      <Stairs n={7} />
      <Dev route={[{ i: 1, t: 0 }, { i: 4, t: tl + 22 }]} />
      <Hop from={1} to={4} a={tl} />
      <Say x={1450} y={300} a={tl + 6} size={64}>3-step leap</Say>
      <FD a={tl + 6}>
        <div style={{ position: 'absolute', left: 1450 - 100, top: 400, width: 200, height: 200, borderRadius: 44, background: AMB, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(30,40,80,0.2)' }}>3</div>
      </FD>
      <Tag x={1450} y={650} a={to} color={RED} size={56}>only once!</Tag>
    </Bg>
  );
};

// =============== QUESTION ===============
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tUp = W(scene, 0, 'up one');
  const tTwo = W(scene, 0, 'two, or');
  const tThree = W(scene, 0, 'three steps');
  const lit = [W(scene, 0, 'Dev climbs', -4), W(scene, 0, 'Each move'), at(scene, 1, 0), at(scene, 2, 0)];
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const pulse = ease(f, W(scene, 1, 'at most'), 8) * (1 - ease(f, W(scene, 1, 'at most') + 8, 20));
  return (
    <Bg>
      <Stairs n={7} />
      <Dev route={[{ i: 0, t: 0 }]} />
      <Hop from={0} to={1} a={tUp} b={l2} />
      <Hop from={1} to={3} a={tTwo} b={l2} />
      <Hop from={3} to={6} a={tThree} b={l2} />
      <QCard x={RX} y={150} w={800} size={44} lit={lit} />
      <Chips x={RX + 20} y={465} ds={[1, 2, 3]} size={84} gap={26} ts={[tUp, tTwo, tThree]} />
      <FD a={W(scene, 1, 'at most')}>
        <div style={{ position: 'absolute', left: RX + 20 + 2 * 110 - 24, top: 560, fontSize: 40, fontWeight: 900, color: '#fff', background: RED, borderRadius: 999, padding: '2px 22px', whiteSpace: 'nowrap', transform: `scale(${1 + 0.15 * pulse})` }}>×1 max</div>
      </FD>
      <ChoiceRow x={RX} y={640} size={46} gap={14} pulse={W(scene, 2, 'Here are')} a={0} />
    </Bg>
  );
};

// =============== ASKED ===============
const Asked: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  const t0 = W(scene, 0, 'like one');
  const e0 = endV(scene, 0);
  const step = (e0 - t0) / 4;
  const T = [0, 1, 2, 3].map((k) => Math.round(t0 + k * step));
  const tEq = e0 - 24;
  const tPair = W(scene, 1, 'two, one is');
  const tPair2 = W(scene, 1, 'one, two.');
  const tTwoLeaps = W(scene, 1, 'two leaps');
  const tBad = W(scene, 1, 'like three');
  const SZ = 90;
  return (
    <Bg>
      <Stairs n={7} />
      <Dev route={[{ i: 0, t: 0 }, { i: 1, t: T[0] + 14 }, { i: 3, t: T[1] + 14 }, { i: 4, t: T[2] + 14 }, { i: 7, t: T[3] + 14 }]} b={l1} />
      <Hop from={0} to={1} a={T[0]} b={l1} />
      <Hop from={1} to={3} a={T[1]} b={l1} />
      <Hop from={3} to={4} a={T[2]} b={l1} />
      <Hop from={4} to={7} a={T[3]} b={l1} />
      <Dev route={[{ i: 0, t: 0 }]} b={-1} />
      <FD b={l1}>
        <Chips x={RX + 40} y={240} ds={[1, 2, 1, 3]} size={SZ} gap={26} ts={T} />
        <Eq x={1460} y={420} a={tEq} tex={'1 + 2 + 1 + 3 = 7'} size={70} mark="✓" />
      </FD>
      <FD a={l1}>
        <Dev route={[{ i: 0, t: 0 }]} />
        <Chips x={RX + 20} y={230} ds={[2, 1]} size={SZ} gap={22} ts={[tPair, tPair]} b={tTwoLeaps} />
        <Say x={RX + 20 + 2 * SZ + 22 + 70} y={240} a={tPair2} b={tTwoLeaps} size={80} color={C.muted}>≠</Say>
        <Chips x={RX + 20 + 2 * SZ + 22 + 140} y={230} ds={[1, 2]} size={SZ} gap={22} ts={[tPair2, tPair2]} b={tTwoLeaps} />
        <Chips x={RX + 40} y={420} ds={[3, 3, 1]} size={SZ} gap={26} ts={[tBad, tBad + 6, tBad + 12]} bad />
        <Say x={RX + 40 + 3 * SZ + 52 + 60} y={430} a={tBad + 20} size={80} color={RED}>✗</Say>
        <Tag x={1460} y={560} a={tTwoLeaps} color={RED} size={52}>two leaps</Tag>
      </FD>
    </Bg>
  );
};

// =============== TRY 1 / TRY 2 ===============
const ScaledCount: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.65)', transformOrigin: '1460px 650px' }}>
    <Countdown scene={scene} seconds={5} x={1460} y={650} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stairs n={7} />
    <Dev route={[{ i: 0, t: 0 }]} />
    <QCard x={RX} y={140} w={800} size={40} lit={[0, 0, 0, 0]} a={-10} />
    <ChoiceRow x={RX} y={400} size={38} gap={12} a={-10} />
    <ScaledCount scene={scene} />
  </Bg>
);

// =============== SOLUTION 1: NO LEAP ===============
const S1N: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const LD = [
    { i: 1, v: '1', a: W(scene, 4, 'Step one') },
    { i: 2, v: '2', a: W(scene, 4, 'Step two') },
    { i: 3, v: '3', a: W(scene, 5, 'is three') },
    { i: 4, v: '5', a: W(scene, 5, 'is five') },
    { i: 5, v: '8', a: W(scene, 5, 'then eight') },
    { i: 6, v: '13', a: W(scene, 5, 'thirteen') },
    { i: 7, v: '21', a: W(scene, 5, 'twenty-one.') },
  ];
  const g = geo(7);
  void g;
  return (
    <Bg>
      <Stairs n={7} badges={LD} bc={GRN} />
      <Dev route={[{ i: 0, t: 0 }]} />
      <CaseBox x={RX} title="Case 1: no leap" a={W(scene, 0, 'no leap')} lit={e(1)} count="21 routes" countAt={W(scene, 5, 'twenty-one routes')} />
      <CaseBox x={RX + 415} title="Case 2: one leap" a={W(scene, 0, 'exactly one')} dim={e(1)} />
      <Chips x={RX + 20} y={330} ds={[1, 2, 3]} size={76} gap={22} a={e(1)} dims={[1, 1, 0.22]} />
      {/* L2: two arrows into tread 5 */}
      <Hop from={4} to={5} a={W(scene, 2, 'one step below')} b={e(4)} />
      <Hop from={3} to={5} a={W(scene, 2, 'two steps below')} b={e(4)} />
      <Tag x={1230} y={440} a={W(scene, 2, 'one step below')} b={e(4)} color={GRN} size={44}>from 1 below</Tag>
      <Tag x={1230} y={510} a={W(scene, 2, 'two steps below')} b={e(4)} color={PUR} size={44}>from 2 below</Tag>
      {/* L3 rule */}
      <Card x={RX} y={640} w={800} a={e(3)} color={GRN} style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
        this step = <span style={{ color: GRN }}>1 below</span> + <span style={{ color: PUR }}>2 below</span>
      </Card>
      {/* L4 step two ways */}
      <FD a={W(scene, 4, 'Step two')} b={e(5)}>
        <Say x={RX + 90} y={450} a={W(scene, 4, 'Step two')} size={46} color={C.muted}>step 2:</Say>
        <Chips x={RX + 190} y={430} ds={[1, 1]} size={68} gap={14} ts={[W(scene, 4, 'one plus one'), W(scene, 4, 'one plus one') + 5]} />
        <Say x={RX + 430} y={438} a={W(scene, 4, 'a single two')} size={44} color={C.muted}>or</Say>
        <Chips x={RX + 480} y={430} ds={[2]} size={68} ts={[W(scene, 4, 'a single two')]} />
      </FD>
      {/* L5 sums */}
      <Eq x={RX + 300} y={430} a={W(scene, 5, 'one plus two')} tex={'1 + 2 = 3'} size={60} />
      <Eq x={RX + 300} y={520} a={W(scene, 5, 'two plus three')} tex={'2 + 3 = 5'} size={60} />
    </Bg>
  );
};

// =============== SOLUTION 1: ONE LEAP ===============
const LROWS: { ds: number[]; y: number }[] = [
  { ds: [1, 1, 1, 1], y: 390 },
  { ds: [2, 1, 1], y: 480 },
  { ds: [1, 2, 1], y: 570 },
  { ds: [1, 1, 2], y: 660 },
  { ds: [2, 2], y: 750 },
];
const S1L: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0) => at(scene, i, t);
  const SZ = 56;
  const GP = 8;
  const RXL = RX + 30;
  const t0 = W(scene, 1, 'one, one, one, one');
  const t1 = W(scene, 1, 'and two, two');
  const tR2 = [W(scene, 2, 'two, one, one'), W(scene, 2, 'then one, two, one'), W(scene, 2, 'then one, one, two')];
  const tFive = W(scene, 3, 'five spots');
  const sB = W(scene, 3, 'before');
  const sM = W(scene, 3, 'between');
  const sA = W(scene, 3, 'after');
  const slotT = [sB, Math.round((sB + sM) / 2), sM, Math.round((sM + sA) / 2), sA];
  const cur = slotT.reduce((acc, t, k) => (f >= t - 4 ? k : acc), -1);
  const amberX = (k: number) => slotX(RXL, 4, k, SZ, GP) - SZ / 2;
  const tAns = W(scene, 8, 'forty-one');
  const eAns = endV(scene, 8);
  const lstFade = e(6);
  const LD = [
    { i: 1, v: '1', a: -100 },
    { i: 2, v: '2', a: -100 },
    { i: 3, v: '3', a: -100 },
    { i: 4, v: '5', a: -100, hi: W(scene, 1, 'five routes') },
    { i: 5, v: '8', a: -100 },
    { i: 6, v: '13', a: -100 },
    { i: 7, v: '21', a: -100 },
  ];
  return (
    <Bg>
      <Stairs n={7} badges={LD} bc={GRN} />
      <Dev route={[{ i: 0, t: 0 }]} />
      <CaseBox x={RX} title="Case 1: no leap" a={-10} dim={-10} count="21 routes" countAt={-10} />
      <CaseBox x={RX + 415} title="Case 2: one leap" a={-10} lit={e(0)} count="20 routes" countAt={W(scene, 6, 'is twenty')} />
      {/* L0: take the leap out */}
      <FD a={W(scene, 0, 'exactly one leap')} b={e(1)}>
        <Chips x={RX + 30} y={380} ds={[1, 3, 2, 1]} size={80} gap={20} liftAt={W(scene, 0, 'Take it out')} liftIdx={1} />
        <Eq x={RX + 400} y={560} a={W(scene, 0, 'Take it out')} tex={'7 - 3 = 4'} size={70} />
      </FD>
      {/* L1..L2 list */}
      <FD b={lstFade}>
        <Chips x={RXL} y={LROWS[0].y} ds={LROWS[0].ds} size={SZ} gap={GP} a={t0} />
        <Chips x={RXL} y={LROWS[4].y} ds={LROWS[4].ds} size={SZ} gap={GP} a={t1} />
        {[1, 2, 3].map((k) => (
          <Chips key={k} x={RXL} y={LROWS[k].y} ds={LROWS[k].ds} size={SZ} gap={GP} a={tR2[k - 1]} />
        ))}
        {/* L3: five spots for the leap in row A */}
        <Carets x={RXL} y={LROWS[0].y} m={4} size={SZ} gap={GP} a={tFive} />
        {cur >= 0 && (
          <div style={{ position: 'absolute', left: amberX(cur), top: LROWS[0].y - 70, transition: 'none' }}>
            <Chip d={3} size={SZ} />
          </div>
        )}
        {slotT.map((t, k) => (k < cur ? <div key={k} style={{ position: 'absolute', left: amberX(k), top: LROWS[0].y - 70, opacity: 0.25 }}><Chip d={3} size={SZ} /></div> : null))}
        <Say x={RXL + 560} y={LROWS[0].y + 8} a={tFive} size={52} color={AMB}>5 spots</Say>
        {/* L4: four spots each for the three-move rows */}
        {[1, 2, 3].map((k) => (
          <Carets key={k} x={RXL} y={LROWS[k].y} m={3} size={SZ} gap={GP} a={W(scene, 4, 'four spots') + (k - 1) * 6} />
        ))}
        <Eq x={RXL + 560} y={LROWS[2].y - 20} a={W(scene, 4, 'is twelve')} tex={'3 \\times 4 = 12'} size={60} />
        {/* L5: three spots in row E */}
        <Carets x={RXL} y={LROWS[4].y} m={2} size={SZ} gap={GP} a={W(scene, 5, 'three spots')} />
        <Say x={RXL + 560} y={LROWS[4].y + 8} a={W(scene, 5, 'three more')} size={52} color={AMB}>3 routes</Say>
      </FD>
      {/* L6: add up */}
      <Eq2 x={RX + 400} y={450} a={W(scene, 6, 'Five plus')} a2={W(scene, 6, 'is twenty')} b={e(7)} t1={'5 + 12 + 3'} t2={'= 20'} size={66} c2={OK} />
      {/* L7: both cases */}
      <Eq2 x={RX + 300} y={470} a={W(scene, 7, 'twenty-one plus')} a2={e(8)} t1={'21 + 20'} t2={'='} size={74} />
      {/* L8: the answer */}
      <FD a={e(8)}>
        <Confetti x={RX + 640} y={470} start={tAns} seed={41} />
        <Ans x={RX + 640} y={470} a={tAns} value="41" />
        <ChoiceRow x={RX} y={640} size={46} gap={14} hi={2} hiAt={W(scene, 8, 'Choice C')} a={-10} />
      </FD>
      <Chime at={eAns} />
    </Bg>
  );
};

// =============== SOLUTION 2: COUNT ALL ===============
const S2A: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const LD2: Badge[] = [
    { i: 0, v: '1', a: W(scene, 2, 'The ground') },
    { i: 1, v: '1', a: W(scene, 2, 'Step one') },
    { i: 2, v: '2', a: W(scene, 2, 'step two') },
    { i: 3, v: '4', a: W(scene, 3, 'is four') },
    { i: 4, v: '7', a: W(scene, 3, 'Then seven') },
    { i: 5, v: '13', a: W(scene, 3, 'thirteen') },
    { i: 6, v: '24', a: W(scene, 3, 'twenty-four') },
    { i: 7, v: '44', a: W(scene, 3, 'forty-four') },
  ];
  const feed = (k: number, a: number) => (
    <>
      <Hop from={k - 1} to={k} a={a} b={a + 36} dur={10} />
      <Hop from={k - 2} to={k} a={a + 2} b={a + 36} dur={10} />
      <Hop from={k - 3} to={k} a={a + 4} b={a + 36} dur={10} />
    </>
  );
  const tRule = W(scene, 1, 'So add');
  return (
    <Bg>
      <Stairs n={7} ground badges={LD2} bc={PUR} />
      <Card x={RX} y={150} w={800} a={4} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.35 }}>
        <div><span style={{ color: PUR }}>1.</span> count every route</div>
        <div><span style={{ color: PUR }}>2.</span> remove the bad ones</div>
      </Card>
      <FD a={4} b={e(1)}>
        <Chips x={RX + 30} y={420} ds={[1, 2, 3]} size={80} gap={24} />
        <FD b={W(scene, 0, 'forget the rule')}>
          <div style={{ position: 'absolute', left: RX + 30 + 2 * 104 - 8, top: 515, fontSize: 40, fontWeight: 900, color: '#fff', background: RED, borderRadius: 999, padding: '2px 22px', whiteSpace: 'nowrap' }}>×1 max</div>
        </FD>
      </FD>
      <Hop from={4} to={5} a={W(scene, 1, 'from one')} b={e(2)} />
      <Hop from={3} to={5} a={W(scene, 1, 'two, or')} b={e(2)} />
      <Hop from={2} to={5} a={W(scene, 1, 'three steps')} b={e(2)} />
      <Card x={RX} y={420} w={800} a={tRule} b={e(3)} color={PUR} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
        this step = sum of the <span style={{ color: PUR }}>3 below</span>
      </Card>
      <Tag x={215} y={510} a={W(scene, 2, 'The ground')} color="#5b6475" size={36}>ground: stand still</Tag>
      <Eq x={RX + 400} y={430} a={W(scene, 3, 'one plus one')} tex={'1 + 1 + 2 = 4'} size={66} />
      {feed(3, W(scene, 3, 'is four'))}
      {feed(4, W(scene, 3, 'Then seven'))}
      {feed(5, W(scene, 3, 'thirteen'))}
      {feed(6, W(scene, 3, 'twenty-four'))}
      {feed(7, W(scene, 3, 'forty-four'))}
    </Bg>
  );
};

// =============== SOLUTION 2: FIX ===============
const S2F: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const LD2: Badge[] = [
    { i: 0, v: '1', a: -100 },
    { i: 1, v: '1', a: -100 },
    { i: 2, v: '2', a: -100 },
    { i: 3, v: '4', a: -100 },
    { i: 4, v: '7', a: -100 },
    { i: 5, v: '13', a: -100 },
    { i: 6, v: '24', a: -100 },
    { i: 7, v: '44', a: -100 },
  ];
  const tL1 = W(scene, 1, 'Two leaps');
  const tHop = W(scene, 1, 'one hop');
  const tFirst = W(scene, 2, 'first');
  const tMid = W(scene, 2, 'in the middle');
  const tLast = W(scene, 2, 'or last');
  const RY = [330, 415, 500];
  const SZ = 80;
  return (
    <Bg>
      <Stairs n={7} ground badges={LD2} bc={PUR} />
      <FD a={tL1 - 10} b={e(2)}>
        <Dev route={[{ i: 0, t: 0 }, { i: 3, t: tL1 + 30 }, { i: 6, t: tL1 + 80 }, { i: 7, t: tHop + 14 }]} />
      </FD>
      <Card x={RX} y={150} w={800} a={4} b={e(2)} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center' }}>
        <span style={{ color: PUR }}>44</span> routes, no rule
      </Card>
      <FD a={W(scene, 0, 'remove')} b={e(2)}>
        <Tag x={RX + 400} y={255} a={W(scene, 0, 'remove')} color={RED} size={46}>remove: 2 or more leaps</Tag>
      </FD>
      {/* L1: two leaps */}
      <Hop from={0} to={3} a={tL1} b={e(2)} />
      <Hop from={3} to={6} a={tL1 + 50} b={e(2)} />
      <Hop from={6} to={7} a={tHop} b={e(2)} />
      <Eq x={RX + 400} y={340} a={tL1 + 20} b={e(2)} tex={'3 + 3 = 6'} size={62} />
      <Eq x={RX + 400} y={430} a={tHop} b={e(2)} tex={'7 - 6 = 1'} size={62} />
      {/* L2: three bad rows */}
      <FD a={e(2)} b={e(4)}>
        <Chips x={RX + 60} y={RY[0] - 20} ds={[1, 3, 3]} size={SZ} gap={20} a={tFirst} bad />
        <Chips x={RX + 60} y={RY[1] - 20} ds={[3, 1, 3]} size={SZ} gap={20} a={tMid} bad />
        <Chips x={RX + 60} y={RY[2] - 20} ds={[3, 3, 1]} size={SZ} gap={20} a={tLast} bad />
        {RY.map((y, k) => (
          <Say key={k} x={RX + 60 + 3 * SZ + 40 + 70} y={y - 14} a={[tFirst, tMid, tLast][k] + 8} size={64} color={RED}>✗</Say>
        ))}
        <Tag x={RX + 630} y={415} a={W(scene, 2, 'three bad')} color={RED} size={52}>3 bad routes</Tag>
      </FD>
      {/* L3: three leaps */}
      <Eq x={RX + 400} y={620} a={W(scene, 3, 'Three leaps')} b={e(4)} tex={'3 \\times 3 = 9 > 7'} size={62} strike={W(scene, 3, 'too many')} />
      {/* L4 */}
      <Eq x={RX + 400} y={300} a={W(scene, 4, 'minus')} tex={'44 - 3 = 41'} size={84} color={OK} mark="✓" />
      <Tag x={RX + 400} y={440} a={W(scene, 4, 'Same answer')} color={OK} size={52}>same answer</Tag>
      {/* L5 */}
      <Card x={RX} y={540} w={800} a={W(scene, 5, 'When the')} color={PUR} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Pick this when the bad ways are <span style={{ color: PUR }}>few and easy to list</span>
      </Card>
    </Bg>
  );
};

// =============== TRAPS ===============
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const SZ = 84;
  const rx = 960 - chipsW(4, SZ, 20) / 2;
  const cr = (k: number) => slotX(rx, 4, k, SZ, 20);
  return (
    <Bg>
      {/* A */}
      <TrapHead letter="A" v="21" a={e(0)} b={e(1)} />
      <FD a={e(0)} b={e(1)}>
        <Card x={380} y={330} w={560} a={W(scene, 0, 'that')} color={GRN} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800 }}>Case 1: no leap<div style={{ color: GRN, fontSize: 60 }}>21 routes</div></Card>
        <Card x={980} y={330} w={560} a={W(scene, 0, 'forgot')} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted, opacity: 0.8 }}>Case 2: one leap<div style={{ fontSize: 60 }}>forgot it</div></Card>
        <Tag x={1260} y={650} a={W(scene, 0, 'forgot')} color={RED} size={50}>forgot the leap routes</Tag>
        <Say x={960} y={540} a={W(scene, 0, 'case one alone')} size={56} color={RED}>case 1 alone</Say>
        <Say x={1620} y={350} a={W(scene, 0, 'forgot')} size={100} color={RED}>✗</Say>
      </FD>
      {/* B */}
      <TrapHead letter="B" v="36" a={e(1)} b={e(3)} />
      <FD a={e(1)} b={e(3)}>
        <Chips x={rx} y={380} ds={[1, 1, 1, 1]} size={SZ} gap={20} a={e(1)} />
        {[0, 1, 2, 3].map((k) => (
          <Caret key={k} x={cr(k)} y={380 + SZ + 6} a={W(scene, 1, 'spot') - 10 + k * 3} size={42} />
        ))}
        <Caret x={cr(4)} y={380 + SZ + 6} a={W(scene, 1, 'after the last')} size={42} bad />
        <Tag x={960} y={520} a={W(scene, 1, 'after the last')} color={RED} size={48}>this spot forgotten</Tag>
        <Eq2 x={960} y={630} a={W(scene, 2, "You'd count")} a2={W(scene, 2, "That's fifteen")} b={e(3)} t1={'4 + 3 \\times 3 + 2'} t2={'= 15'} size={62} c2={RED} />
        <Eq2 x={960} y={725} a={W(scene, 2, 'and twenty-one')} a2={W(scene, 2, 'is thirty-six')} b={e(3)} t1={'21 + 15'} t2={'= 36'} size={62} c2={RED} />
      </FD>
      {/* D */}
      <TrapHead letter="D" v="44" a={e(3)} b={e(4)} />
      <FD a={e(3)} b={e(4)}>
        <Card x={460} y={360} w={1000} a={e(3) + 6} color={RED} style={{ textAlign: 'center', fontSize: 58, fontWeight: 800, lineHeight: 1.4 }}>
          counts <span style={{ color: PUR }}>every</span> route
          <div style={{ position: 'relative', display: 'inline-block', marginTop: 6 }}>
            at most one leap
            <div style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 8, background: RED, borderRadius: 4, opacity: ease(useCurrentFrame(), W(scene, 3, 'ignores'), 12) }} />
          </div>
        </Card>
        <Tag x={960} y={620} a={W(scene, 3, 'ignores')} color={RED} size={50}>ignores the rule</Tag>
      </FD>
      {/* E */}
      <TrapHead letter="E" v="47" a={e(4)} />
      <FD a={e(4)}>
        <Eq x={960} y={400} a={W(scene, 4, 'ADDED')} tex={'44 + 3 = 47'} size={90} color={RED} strike={W(scene, 4, 'ADDED') + 20} />
        <Tag x={960} y={540} a={W(scene, 4, 'ADDED')} color={RED} size={50}>added instead of taking away</Tag>
        <Eq x={960} y={650} a={endV(scene, 4, -40)} tex={'44 - 3 = 41'} size={80} color={OK} mark="✓" />
      </FD>
    </Bg>
  );
};

// =============== VARIANT ===============
const VCard: React.FC<{ x: number; y: number; w: number; size: number; a?: number }> = ({ x, y, w, size, a = -10 }) => (
  <Card x={x} y={y} w={w} a={a} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
    <span style={{ color: PUR, fontWeight: 900 }}>8 steps.</span> Moves 1, 2 or 3. At most one 3-step move. How many ways?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Stairs n={8} />
    <Dev n={8} route={[{ i: 0, t: 0 }]} />
    <VCard x={RX} y={200} w={800} size={52} />
    <Chips x={RX + 30} y={500} ds={[1, 2, 3]} size={84} gap={26} a={W(scene, 0, 'Same moves')} />
    <Tag x={RX + 400} y={640} a={W(scene, 0, 'at most one leap')} color={RED} size={46}>at most one leap</Tag>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stairs n={8} />
    <Dev n={8} route={[{ i: 0, t: 0 }]} />
    <VCard x={RX} y={150} w={800} size={42} />
    <ScaledCount scene={scene} />
  </Bg>
);

// =============== VARIANT ANSWER ===============
const VA: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const LD8: Badge[] = [
    { i: 0, v: '1', a: e(0, 0.02) },
    { i: 1, v: '1', a: e(0, 0.04) },
    { i: 2, v: '2', a: e(0, 0.06) },
    { i: 3, v: '4', a: e(0, 0.08) },
    { i: 4, v: '7', a: e(0, 0.1) },
    { i: 5, v: '13', a: e(0, 0.12) },
    { i: 6, v: '24', a: e(0, 0.14) },
    { i: 7, v: '44', a: e(0, 0.16) },
    { i: 8, v: '81', a: W(scene, 0, 'is eighty-one') },
  ];
  const tAns = W(scene, 5, 'Seventy');
  const eAns = endV(scene, 5);
  const SZ = 52;
  const tRows = W(scene, 3, 'List where');
  const SIX = [[1, 1, 3, 3], [1, 3, 1, 3], [1, 3, 3, 1], [3, 1, 1, 3], [3, 1, 3, 1], [3, 3, 1, 1]];
  const tSix = W(scene, 3, 'six routes');
  return (
    <Bg>
      <Stairs n={8} ground badges={LD8} bc={PUR} />
      <Eq2 x={RX + 400} y={170} a={W(scene, 0, 'thirteen plus')} a2={W(scene, 0, 'is eighty-one')} b={e(1)} t1={'13 + 24 + 44'} t2={'= 81'} size={64} />
      {/* L1 */}
      <Eq x={RX + 400} y={170} a={W(scene, 1, 'Two leaps')} b={e(2)} tex={'3 + 3 = 6'} size={60} />
      <Eq x={RX + 400} y={250} a={W(scene, 1, 'so two steps')} b={e(2)} tex={'8 - 6 = 2'} size={60} />
      <FD a={W(scene, 1, 'one move of two')} b={e(2)}>
        <Chips x={RX + 100} y={350} ds={[2]} size={72} ts={[W(scene, 1, 'one move of two')]} />
        <Say x={RX + 270} y={360} a={W(scene, 1, 'or two hops')} size={46} color={C.muted}>or</Say>
        <Chips x={RX + 340} y={350} ds={[1, 1]} size={72} gap={14} ts={[W(scene, 1, 'two hops'), W(scene, 1, 'two hops') + 5]} />
      </FD>
      {/* L2: a two + two leaps */}
      <FD a={e(2)} b={e(4)}>
        <Say x={RX + 140} y={160} a={e(2)} size={42} color={C.muted}>one 2</Say>
        <Chips x={RX + 20} y={220} ds={[2, 3, 3]} size={SZ} gap={10} a={W(scene, 2, 'first')} bad />
        <Chips x={RX + 20} y={290} ds={[3, 2, 3]} size={SZ} gap={10} a={W(scene, 2, 'in the middle')} bad />
        <Chips x={RX + 20} y={360} ds={[3, 3, 2]} size={SZ} gap={10} a={W(scene, 2, 'or last')} bad />
        <Tag x={RX + 110} y={440} a={W(scene, 2, 'Three routes')} color={RED} size={44}>3 routes</Tag>
      </FD>
      {/* L3: two hops */}
      <FD a={e(3)} b={e(4)}>
        <Say x={RX + 560} y={160} a={e(3)} size={42} color={C.muted}>two 1s</Say>
        {SIX.map((ds, k) => (
          <Chips key={k} x={RX + 440} y={215 + k * 62} ds={ds} size={SZ} gap={10} a={tRows + k * 12} bad />
        ))}
        <Tag x={RX + 560} y={600} a={tSix} color={RED} size={44}>6 routes</Tag>
      </FD>
      {/* L4 */}
      <Eq2 x={RX + 300} y={200} a={W(scene, 4, 'So nine')} a2={W(scene, 4, 'nine bad')} t1={'3 + 6'} t2={'= 9'} size={66} />
      <Eq x={RX + 300} y={340} a={W(scene, 4, 'Eighty-one')} tex={'81 - 9 ='} size={76} />
      {/* L5 */}
      <FD a={e(5)}>
        <Confetti x={RX + 660} y={380} start={tAns} seed={72} />
        <Ans x={RX + 660} y={380} a={tAns} value="72" />
      </FD>
      <Chime at={eAns} />
    </Bg>
  );
};

// =============== RECAP ===============
const Recap: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const SZ = 70;
  const rx = 960 - chipsW(4, SZ, 14) / 2;
  const tSlot = W(scene, 0, 'slot');
  return (
    <Bg>
      <Card x={160} y={180} w={1600} a={W(scene, 0, 'split')} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Split by the special move → count the rest → <span style={{ color: AMB }}>slot it in</span>
      </Card>
      <FD a={W(scene, 0, 'Count the rest')} b={e(1)}>
        <Chips x={rx} y={480} ds={[1, 1, 1, 1]} size={SZ} gap={14} />
        <Carets x={rx} y={480} m={4} size={SZ} gap={14} a={tSlot} spread={3} />
        <div style={{ position: 'absolute', left: slotX(rx, 4, 2, SZ, 14) - SZ / 2, top: 395, opacity: ease(useCurrentFrame(), tSlot + 10, 10) }}>
          <Chip d={3} size={SZ} />
        </div>
      </FD>
      <Card x={260} y={330} w={1400} a={e(1)} color={PUR} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Or: count all <span style={{ color: PUR }}>−</span> the ones that break the rule
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Count every stair!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-noleap': S1N,
  'sol1-leap': S1L,
  'sol2-all': S2A,
  'sol2-fix': S2F,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the staircase with a hop, a stride and one big leap ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Only <span style={{ color: AMB }}>ONE</span></span>, <span key="b">big leap!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, overflow: 'visible' }}>
      <div style={{ position: 'absolute', left: -52, top: -70, width: 1920, height: 1080, transform: 'scale(0.7)', transformOrigin: '0 0' }}>
        <Stairs n={7} />
        <Hop from={0} to={1} a={-100} dur={1} />
        <Hop from={1} to={3} a={-100} dur={1} />
        <Hop from={3} to={4} a={-100} dur={1} />
        <Hop from={4} to={7} a={-100} dur={1} />
        <Dev route={[{ i: 0, t: -100 }]} />
        <Chips x={160} y={170} ds={[1, 2, 3]} size={110} gap={24} />
        <div style={{ position: 'absolute', left: 160 + 2 * 134 - 6, top: 290, fontSize: 70, fontWeight: 900, color: '#fff', background: RED, borderRadius: 999, padding: '0 28px' }}>×1</div>
      </div>
    </div>
  </ThumbFrame>
);
