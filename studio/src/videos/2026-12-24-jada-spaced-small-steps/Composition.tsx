import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS_RAW from './words.json';

export const SLUG = '2026-12-24-jada-spaced-small-steps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const WORDS = WORDS_RAW as unknown as Record<string, [string, number][]>;
const GRN = C.primary;
const PUR = C.violet;
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const MV: Record<number, string> = { 1: GRN, 2: PUR };

// ---------- timing ----------
/** Scene-relative frame where `phrase` (its nth occurrence) starts in line i. Throws if it isn't there. */
const w = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WORDS[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame where the last voiced part of line i ends (chimes go here). */
const endV = (s: Scene, i: number) => {
  const segs = WORDS[`${s.id}:${i}:segs`] as unknown as [number, number][];
  return s.lines[i].from + segs[segs.length - 1][1];
};

// ---------- generic pieces ----------
const vis = (f: number, a: number, b?: number, d = 9) => (a < 0 ? 1 : ease(f, a, d)) * (b === undefined ? 1 : 1 - ease(f, b, d));
const bump = (f: number, a: number, hold = 16) => ease(f, a, 6) * (1 - ease(f, a + hold, 14));

/** Shows its children from frame a until frame b, with a hard cut: b of one = a of the next swaps them with no overlap and no blink. */
const FD: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b, children }) => {
  const f = useCurrentFrame();
  return f >= a && (b === undefined || f < b) ? <div style={{ position: 'absolute', inset: 0 }}>{children}</div> : null;
};

/** Text centred on x. `bg` turns it into a pill. */
const Say: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; bg?: string; children: React.ReactNode }> = ({ x, y, a = -1, b, size = 52, color = INK, bg, children }) => {
  const o = vis(useCurrentFrame(), a, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: size, lineHeight: 1.3, fontWeight: 800, color: bg ? '#fff' : color, background: bg, borderRadius: 999, padding: bg ? '4px 32px' : 0, opacity: o }}>{children}</div>
  );
};

/** One equation centred on x, each part [tex, frame, color] fading in when it is spoken. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; b?: number; size?: number }> = ({ x, y, parts, b, size = 80 }) => {
  const f = useCurrentFrame();
  const o = vis(f, -1, b);
  if (o < 0.01 || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: size * 0.24, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([t, a, c], k) => (
        <span key={k} style={{ opacity: vis(f, a) }}>
          <Tex tex={t} size={size} color={c ?? INK} />
        </span>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; a?: number; b?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w: wd, a = -1, b, color, style, children }) => {
  const o = vis(useCurrentFrame(), a, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wd, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `5px solid ${color ?? 'transparent'}`, fontSize: 48, fontWeight: 800, lineHeight: 1.3, opacity: o, ...style }}>{children}</div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

// ---------- stairs ----------
const GY = 765;
const X0 = 140;
const geo = (n: number, H = 540) => {
  const wd = 850 / (n + 1);
  const h = H / n;
  return { w: wd, h, cx: (i: number) => X0 + wd * i + wd / 2, top: (i: number) => GY - h * i };
};
type Badge = { i: number; v: string; a: number; hi?: number };

/** Side-view staircase, step numbers under the ground. Badges = how many ways reach a step ('' = still empty). */
const Stairs: React.FC<{ n?: number; H?: number; ground?: boolean; badges?: Badge[]; even?: number }> = ({ n = 8, H, ground, badges = [], even }) => {
  const f = useCurrentFrame();
  const g = geo(n, H);
  const ev = even === undefined ? 0 : ease(f, even, 10);
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 110, top: GY, width: 850 + 60, height: 10, borderRadius: 5, background: '#b9c0d0' }} />
      {range(n).map((k) => k + 1).map((i) => (
        <div key={i} style={{ position: 'absolute', left: X0 + g.w * i, top: g.top(i), width: g.w, height: GY - g.top(i), boxSizing: 'border-box', background: '#e8ebf4', borderTop: '9px solid #b9c0d0', borderLeft: '3px solid #d4d9e6', borderRight: '3px solid #d4d9e6' }} />
      ))}
      {range(n + 1).filter((i) => i > 0 || ground).map((i) => (
        <div key={i} style={{ position: 'absolute', left: g.cx(i) - 60, width: 120, top: GY + 18, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: ev > 0.5 && i % 2 === 0 ? PUR : '#6b7488', opacity: i % 2 ? 1 - 0.6 * ev : 1 }}>{i}</div>
      ))}
      {badges.filter((q) => f >= q.a).map((q, k) => {
        const pu = q.hi === undefined ? 0 : bump(f, q.hi);
        const cy = q.i === 0 ? GY - 40 : g.top(q.i) + g.h / 2 + 5;
        const empty = q.v === '';
        return (
          <div key={k} style={{ position: 'absolute', left: g.cx(q.i) - 31, top: cy - 31, width: 62, height: 62, boxSizing: 'border-box', borderRadius: '50%', background: empty ? '#fff' : PUR, border: empty ? `5px dashed ${PUR}` : undefined, color: '#fff', fontSize: 48, lineHeight: 1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, q.a) * (1 + 0.25 * pu)})`, boxShadow: pu > 0.01 ? `0 0 0 ${9 * pu}px rgba(245,159,10,${0.7 * pu})` : undefined }}>{q.v}</div>
        );
      })}
    </Stage>
  );
};

/** Arc from tread to tread, drawn from frame `a`, gone from `b`; it starts `up` px above the tread. `bad` = the move that breaks the rule. */
const Hop: React.FC<{ n?: number; from: number; to: number; a: number; b?: number; bad?: number; up?: number }> = ({ n = 8, from, to, a, b, bad, up = 4 }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  const d = to - from;
  const [x1, y1, x2, y2] = [g.cx(from), g.top(from) - up, g.cx(to), g.top(to) - 4];
  const cy = Math.min(y1, y2) - 52 - 24 * d;
  const p = ease(f, a, 14);
  const o = vis(f, -1, b);
  if (p < 0.01 || o < 0.01) return null;
  const isBad = bad !== undefined && f >= bad;
  const col = isBad ? RED : MV[d];
  const mx = (x1 + x2) / 2;
  const my = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M ${x1} ${y1} Q ${mx} ${cy} ${x2} ${y2}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" />
      {p > 0.98 && <circle cx={x2} cy={y2} r={9} fill={col} />}
      {isBad && <path d={`M ${mx - 24} ${my - 24} l 48 48 m 0 -48 l -48 48`} stroke={RED} strokeWidth={13} strokeLinecap="round" />}
    </svg>
  );
};

/** Jada: a face that hops along `route` ([tread, frame she lands]). */
const Jada: React.FC<{ n?: number; route?: [number, number][] }> = ({ n = 8, route = [[0, 0]] }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  let k = 0;
  route.forEach(([, t], j) => {
    if (j > 0 && f >= t - 14) k = j;
  });
  const [to, t] = route[k];
  const from = k ? route[k - 1][0] : to;
  const p = k ? ease(f, t - 14, 14) : 1;
  const x = g.cx(from) + (g.cx(to) - g.cx(from)) * p;
  const y = g.top(from) + (g.top(to) - g.top(from)) * p - 28 - 120 * p * (1 - p);
  return (
    <svg style={{ position: 'absolute', left: x - 30, top: y - 34 }} width={60} height={64} viewBox="-30 -34 60 64">
      <circle cx={-19} cy={-18} r={10} fill="#4a2f22" />
      <circle cx={19} cy={-18} r={10} fill="#4a2f22" />
      <circle r={25} fill="#4a2f22" />
      <path d="M -21 -2 A 21 21 0 0 0 21 -2 Q 0 -16 -21 -2 Z" fill="#c98d63" />
      <circle cx={-8} cy={3} r={3.4} fill="#222" />
      <circle cx={8} cy={3} r={3.4} fill="#222" />
      <path d="M -6 10 Q 0 15 6 10" stroke="#222" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- move chips ----------
const Chip: React.FC<{ d: number; size?: number; glow?: number }> = ({ d, size = 72, glow = 0 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, background: MV[d], color: '#fff', fontSize: Math.max(48, size * 0.62), lineHeight: 1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto', boxShadow: glow > 0.01 ? `0 0 0 ${10 * glow}px rgba(245,159,10,${0.7 * glow})` : '0 3px 8px rgba(30,40,80,0.18)' }}>{d}</div>
);
/** Row of chips, left edge at x (or centred on x). ts[k] = frame chip k appears. */
const Chips: React.FC<{ x: number; y: number; ds: number[]; size?: number; gap?: number; ts?: number[]; a?: number; b?: number; center?: boolean }> = ({ x, y, ds, size = 72, gap = 8, ts, a = -1, b, center }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {ds.map((d, k) => {
        const p = ts ? ease(f, ts[k], 9) : 1;
        return (
          <div key={k} style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
            <Chip d={d} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- doubles in a row, with gaps ----------
type Green = { k: number; a: number; b?: number };
const S = 124;
const G = 24;
/** Centre x of item j (even j = gap j/2, odd j = a double) in a row with m doubles centred on cx. */
const itemX = (m: number, j: number, cx = 960) => cx + (j - m) * (S + G);
/** m doubles from `da`, their m + 1 gaps (dashed, numbered) from `sa`, singles dropping in; `hot` = pulses on gaps, `glow` = on a double. */
const GapRow: React.FC<{ m: number; y: number; da: number; sa?: number; greens?: Green[]; hot?: { ks: number[]; a: number; hold?: number }[]; glow?: { k: number; a: number }; label?: boolean }> = ({ m, y, da, sa, greens = [], hot = [], glow, label = true }) => {
  const f = useCurrentFrame();
  const s = sa === undefined ? 0 : vis(f, sa);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {range(m).map((k) => {
        const p = da < 0 ? 1 : ease(f, da + k * 6, 10);
        return (
          <div key={k} style={{ position: 'absolute', left: itemX(m, 2 * k + 1) - S / 2, top: y, opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
            <Chip d={2} size={S} glow={glow?.k === k ? bump(f, glow.a, 40) : 0} />
          </div>
        );
      })}
      {range(m + 1).map((k) => {
        const h = Math.max(0, ...hot.filter((q) => q.ks.includes(k)).map((q) => bump(f, q.a, q.hold)));
        return (
          <React.Fragment key={k}>
            <div style={{ position: 'absolute', left: itemX(m, 2 * k) - S / 2, top: y, width: S, height: S, boxSizing: 'border-box', borderRadius: S * 0.22, border: `6px dashed ${h > 0.01 ? C.amber : '#a9b1c3'}`, background: `rgba(245,159,10,${0.3 * h})`, opacity: s }} />
            {label && <Say x={itemX(m, 2 * k)} y={y + S + 6} size={48} color="#5b6475" a={sa ?? 1e6}>gap {k + 1}</Say>}
          </React.Fragment>
        );
      })}
      {greens.map((q, j) => {
        const p = q.a < 0 ? 1 : ease(f, q.a, 12);
        const go = p * vis(f, -1, q.b);
        return go < 0.01 ? null : (
          <div key={j} style={{ position: 'absolute', left: itemX(m, 2 * q.k) - S / 2, top: y - (1 - p) * 90, opacity: go }}>
            <Chip d={1} size={S} />
          </div>
        );
      })}
    </div>
  );
};

/** "[1][1] 2 steps + [2][2][2] 6 steps" strip on top. */
const Makeup: React.FC<{ s: number; d: number; ta: number; tb: number; ts?: number; td?: number; b?: number }> = ({ s, d, ta, tb, ts = ta, td = tb, b }) => {
  const f = useCurrentFrame();
  const part = (n: number, v: number, a: number, a2: number) => (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', opacity: vis(f, a) }}>
      {range(n).map((k) => <Chip key={k} d={v} size={72} />)}
      <span style={{ marginLeft: 14, color: MV[v], opacity: vis(f, a2) }}>= {n * v} steps</span>
    </div>
  );
  return (
    <Card x={160} y={130} w={1600} b={b} style={{ display: 'flex', justifyContent: 'center', gap: 90, height: 114, alignItems: 'center', whiteSpace: 'nowrap', fontSize: 54 }}>
      {part(s, 1, ta, ts)}
      {part(d, 2, tb, td)}
    </Card>
  );
};

/** Number tiles 0..n (how many singles); odd ones fade out at `odd`. */
const Strip: React.FC<{ x: number; y: number; n: number; a: number; odd: number; b?: number; size?: number }> = ({ x, y, n, a, odd, b, size = 76 }) => {
  const f = useCurrentFrame();
  const g = ease(f, odd, 12);
  const o = vis(f, a, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 12, opacity: o }}>
      {range(n + 1).map((i) => (
        <div key={i} style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: 16, background: C.card, border: `5px solid ${i % 2 === 0 && g > 0.01 ? GRN : '#d4d9e6'}`, fontSize: 48, lineHeight: 1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: i % 2 ? 1 - 0.75 * g : 1 }}>{i}</div>
      ))}
    </div>
  );
};

// ---------- question card + choices ----------
const RX = 1060;
const RC = RX + 400;
const nb = (t: string) => <span style={{ whiteSpace: 'nowrap' }}>{t}</span>;
const QCard: React.FC<{ lit?: number[] }> = ({ lit = [-20, -20, -20, -20] }) => {
  const f = useCurrentFrame();
  return (
    <Card x={RX} y={125} w={800} style={{ fontWeight: 700, lineHeight: 1.27 }}>
      {['Jada climbs 8 steps. ', 'Each move, she goes up 1 step or 2 steps, ', <>and she never makes two {nb('1-step')} moves in a row. </>, 'In how many ways can she reach the top?'].map((s, k) => (
        <span key={k} style={{ opacity: 0.4 + 0.6 * ease(f, lit[k], 10) }}>{s}</span>
      ))}
    </Card>
  );
};
const CH = ['5', '6', '7', '13', '34'];
/** The five choices. `hits`: chip i turns `color` from frame a to frame b. */
const Choices: React.FC<{ x?: number; y?: number; pulse?: number; hits?: { i: number; a: number; b?: number; color: string }[] }> = ({ x = RC, y = 535, pulse, hits = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14 }}>
      {CH.map((c, i) => {
        const hit = hits.find((q) => q.i === i && f >= q.a && (q.b === undefined || f < q.b));
        const pu = pulse === undefined ? 0 : bump(f, pulse + i * 4, 6);
        return (
          <div key={i} style={{ background: hit ? `${hit.color}2e` : C.card, borderRadius: 18, padding: '6px 18px', fontSize: 48, lineHeight: 1.3, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${hit ? hit.color : pu > 0.01 ? `rgba(12,194,129,${pu})` : 'transparent'}`, transform: `scale(${1 + 0.06 * pu})` }}>
            <span style={{ color: hit ? hit.color : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Ans: React.FC<{ x: number; y: number; a: number; value: string }> = ({ x, y, a, value }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x - 105, top: y - 105, width: 210, height: 210, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, a, fps)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

/** One line of the tally: how many singles -> how many ways. */
const Tally: React.FC<{ x: number; y: number; w: number; label: React.ReactNode; ways: string; a?: number; wa?: number; b?: number; children?: React.ReactNode }> = ({ x, y, w: wd, label, ways, a, wa = -1, b, children }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={wd} a={a} b={b} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 112, whiteSpace: 'nowrap' }}>
      <span>{label}</span>
      {children}
      <span style={{ color: OK, opacity: vis(f, wa) }}>{ways}</span>
    </Card>
  );
};

// =============== SCENES ===============
const Intro: SceneComponent = ({ scene }) => {
  const t1 = w(scene, 0, 'two small');
  const t2 = w(scene, 0, 'steps');
  const no = w(scene, 0, 'in a row') - 6;
  return (
    <Stage>
      <Stairs />
      <Hop from={0} to={1} a={t1} />
      <Hop from={1} to={2} a={t2} bad={no} />
      <Jada route={[[0, 0], [1, t1 + 14]]} />
      <Say x={RC} y={210} size={110}>8 stairs</Say>
      <Chips x={RC} y={430} ds={[1, 1]} size={170} gap={24} center ts={[t1, t2]} />
      <Say x={RC} y={640} size={64} bg={RED} a={no}>not allowed!</Say>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const t1 = w(scene, 0, 'one step');
  const t2 = w(scene, 0, 'two steps');
  const s1 = w(scene, 1, 'one-step');
  const s2 = w(scene, 1, 'one-step', 1);
  return (
    <Stage>
      <Stairs />
      <Hop from={0} to={1} a={t1} />
      <Hop from={1} to={3} a={t2} />
      <Hop from={3} to={4} a={s1} />
      <Hop from={4} to={5} a={s2} bad={s2 + 14} />
      <Jada route={[[0, 0], [1, t1 + 14], [3, t2 + 14], [4, s1 + 14]]} />
      <QCard lit={[-20, w(scene, 0, 'each'), at(scene, 1), at(scene, 2)]} />
      <Choices pulse={w(scene, 2, 'here')} />
      <Chips x={RX + 60} y={675} ds={[1, 2]} gap={20} ts={[t1, t2]} />
      <Chips x={RX + 440} y={675} ds={[1, 1]} ts={[s1, s2]} />
      <Say x={RX + 650} y={665} size={68} color={RED} a={s2 + 14}>✗</Say>
    </Stage>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const one = w(scene, 0, 'one-step');
  const two = w(scene, 0, 'two-step');
  const y = 685;
  const Z = 68;
  return (
    <Stage>
      <Stairs />
      <Hop from={0} to={1} a={one} />
      <Hop from={1} to={3} a={two} />
      <Jada route={[[0, 0], [1, one + 14], [3, two + 14]]} />
      <QCard />
      <Choices />
      <Chips x={130} y={160} ds={[1]} size={84} a={one} />
      <Say x={330} y={164} a={w(scene, 0, 'single')} size={60} color={GRN}>single</Say>
      <Chips x={130} y={270} ds={[2]} size={84} a={two} />
      <Say x={343} y={274} a={w(scene, 0, 'double')} size={60} color={PUR}>double</Say>
      <Chips x={RX} y={y} ds={[2, 2]} size={Z} a={w(scene, 1, 'doubles')} />
      <Say x={RX + 178} y={y - 6} size={60} color={OK} a={w(scene, 1, 'fine')}>✓</Say>
      <Chips x={RX + 232} y={y} ds={[1, 1]} size={Z} a={w(scene, 1, 'singles')} />
      <Say x={RX + 408} y={y - 6} size={60} color={RED} a={w(scene, 1, 'not')}>✗</Say>
      <Chips x={RX + 460} y={y} ds={[1, 2]} size={Z} a={w(scene, 1, 'order')} />
      <Say x={RX + 632} y={y - 8} size={60} a={w(scene, 1, 'order')}>≠</Say>
      <Chips x={RX + 660} y={y} ds={[2, 1]} size={Z} a={w(scene, 1, 'order')} />
    </Stage>
  );
};

/** The countdown sits in the empty corner above the low steps. */
const Ring: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: '300px 330px' }}>
    <Countdown scene={scene} seconds={5} x={300} y={330} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <Stage>
    <Stairs />
    <Jada />
    <QCard />
    <Choices />
    <Ring scene={scene} />
  </Stage>
);

const Sort: SceneComponent = ({ scene }) => {
  const h = w(scene, 2, 'four doubles');
  const T = range(4).map((k) => h + k * 10);
  return (
    <Stage>
      <Stairs even={w(scene, 1, 'even number')} />
      {T.map((t, k) => <Hop key={k} from={2 * k} to={2 * k + 2} a={t} />)}
      <Jada route={[[0, 0], ...T.map((t, k): [number, number] => [2 * k + 2, t + 14])]} />
      <Say x={RC} y={150} size={60} a={w(scene, 0, "let's")}>How many <span style={{ color: GRN }}>singles</span>?</Say>
      <Strip x={RC} y={250} n={8} a={w(scene, 0, 'how many')} odd={w(scene, 1, 'even', 2)} />
      <Say x={RC} y={365} size={50} color={PUR} a={w(scene, 1, 'doubles')}>doubles cover 0, 2, 4, 6 or 8</Say>
      <Say x={RC} y={440} size={50} color={GRN} a={w(scene, 1, 'so the')}>so the singles are even too</Say>
      <Tally x={RX - 20} y={560} w={840} label="0 singles" ways="1 way" a={at(scene, 2)} wa={w(scene, 2, "that's")}>
        <Chips4 ts={T} />
      </Tally>
    </Stage>
  );
};
/** Four doubles inside a tally card. */
const Chips4: React.FC<{ ts: number[] }> = ({ ts }) => {
  const f = useCurrentFrame();
  return <div style={{ display: 'flex', gap: 8 }}>{ts.map((t, k) => <div key={k} style={{ opacity: vis(f, t) }}><Chip d={2} size={68} /></div>)}</div>;
};

const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y = 345;
  const three = w(scene, 0, 'three doubles');
  const gaps = w(scene, 1, 'four gaps');
  const one = w(scene, 2, 'single');
  const bounce = w(scene, 2, 'in each gap');
  const move = w(scene, 2, 'then a');
  const p1 = w(scene, 3, 'four choices');
  const p2 = w(scene, 3, 'then three');
  const g1 = w(scene, 4, 'gap one');
  const g2 = w(scene, 4, 'gap two');
  const swap = w(scene, 4, 'gap two', 1);
  const half = w(scene, 4, 'take half');
  // the second single: refused above gap 2 (taken), then into gap 3
  const bx = itemX(3, 2) + (itemX(3, 4) - itemX(3, 2)) * ease(f, move, 14);
  const by = Y - 128 + 128 * ease(f, move + 12, 12);
  const bo = vis(f, bounce, L(3));
  return (
    <Stage>
      <Makeup s={2} d={3} ta={w(scene, 0, 'two singles')} ts={w(scene, 0, 'two steps')} tb={three} td={w(scene, 0, 'six')} />
      <FD a={three}>
        <GapRow
          m={3}
          y={Y + 40}
          da={-1}
          sa={gaps}
          greens={[{ k: 1, a: one, b: L(3) }, { k: 0, a: p2 - 10 }, { k: 1, a: g2 }]}
          hot={[
            { ks: [0, 3], a: w(scene, 1, 'two at'), hold: 24 },
            { ks: [1, 2], a: w(scene, 1, 'two in'), hold: 24 },
            { ks: [0, 1, 2, 3], a: p1, hold: p2 - p1 - 16 },
            { ks: [1, 2, 3], a: p2, hold: 50 },
          ]}
          glow={{ k: 1, a: w(scene, 2, 'keeps') - 8 }}
        />
      </FD>
      {bo > 0.01 && (
        <div style={{ position: 'absolute', left: bx - S / 2, top: by + 40, opacity: bo }}>
          <Chip d={1} size={S} />
          <div style={{ position: 'absolute', left: S + 14, top: 12, fontSize: 90, lineHeight: 1, fontWeight: 900, color: RED, opacity: vis(f, bounce + 12, move) }}>✗</div>
        </div>
      )}
      <FD b={three}>
        <Chips x={960} y={Y + 40} ds={[1, 1]} size={S} gap={G} center />
      </FD>
      <FD b={gaps}>
        <Say x={960} y={620} size={56} a={w(scene, 0, 'six')}>2 + 6 = 8 steps</Say>
      </FD>
      <FD a={gaps} b={L(2)}>
        <Say x={960} y={620} size={56}>3 doubles make <span style={{ color: C.amber }}>4 gaps</span></Say>
      </FD>
      <FD a={L(2)} b={L(3)}>
        <Say x={960} y={620} size={56}>at most <span style={{ color: GRN }}>1 single</span> in each gap</Say>
      </FD>
      <FD a={L(3)} b={L(4)}>
        <Say x={960} y={745} size={56}>pick 2 gaps</Say>
      </FD>
      <Eq x={620} y={600} parts={[['4', p1], ['\\times\\, 3', p2], ['= 12', w(scene, 3, 'twelve')]]} />
      <Eq x={1290} y={600} parts={[['12 \\div 2', half], ['= 6', w(scene, 4, 'six'), OK]]} />
      <Say x={620} y={745} size={54} bg={GRN} a={g1}>gap 1, then gap 2</Say>
      <Say x={960} y={740} size={64} a={w(scene, 4, 'same')}>=</Say>
      <Say x={1300} y={745} size={54} bg={GRN} a={swap}>gap 2, then gap 1</Say>
    </Stage>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const two = w(scene, 0, 'two doubles');
  const four = w(scene, 1, 'four singles');
  const cant = w(scene, 1, "can't");
  const more = w(scene, 1, 'more singles');
  const tA = w(scene, 3, 'seven');
  const RY = 385;
  return (
    <Stage>
      <FD b={L(2)}>
        <Makeup s={4} d={2} ta={-1} ts={w(scene, 0, 'singles')} tb={two} />
        <FD a={two}>
          <GapRow m={2} y={RY} da={-1} sa={w(scene, 0, 'three gaps')} greens={range(3).map((k) => ({ k, a: four + k * 7 }))} />
        </FD>
        <FD b={two}>
          <Chips x={960} y={RY} ds={[1, 1, 1, 1]} size={S} gap={G} center />
        </FD>
        <Chips x={1420} y={RY} ds={[1]} size={S} a={cant} />
        <Say x={1620} y={RY - 6} size={104} color={RED} a={w(scene, 1, 'fit')}>✗</Say>
        <FD b={more}>
          <Say x={960} y={610} size={56} a={w(scene, 0, 'three gaps')}>only <span style={{ color: C.amber }}>3 gaps</span></Say>
        </FD>
        <FD a={more}>
          <Say x={960} y={610} size={56}>6 singles: only 2 gaps <span style={{ color: RED }}>✗</span></Say>
        </FD>
        <Say x={960} y={700} size={56} a={more + 8}>8 singles: only 1 gap <span style={{ color: RED }}>✗</span></Say>
      </FD>
      <FD a={L(2)}>
        <Confetti x={1590} y={320} start={tA} seed={7} />
        <Tally x={130} y={170} w={800} label="0 singles" ways="1 way" />
        <Tally x={130} y={310} w={800} label="2 singles" ways="6 ways" />
        <Tally x={130} y={450} w={800} label="4, 6 or 8 singles" ways="0 ways" />
        <Eq x={1240} y={270} size={100} parts={[['1', w(scene, 2, 'one')], ['+\\, 6', w(scene, 2, 'plus')], ['=', w(scene, 2, 'is')]]} />
        <Ans x={1590} y={325} a={tA} value="7" />
        <Choices x={960} y={680} hits={[{ i: 2, a: w(scene, 3, 'choice'), color: OK }]} />
      </FD>
      <Chime at={endV(scene, 3)} />
    </Stage>
  );
};

const FromCard: React.FC<{ y: number; a: number; ds: number[]; ts: number[]; ta: number; text: string; color: string }> = ({ y, a, ds, ts, ta, text, color }) => {
  const f = useCurrentFrame();
  return (
    <Card x={RX} y={y} w={800} a={a} style={{ height: 128, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', fontSize: 54 }}>
      <span style={{ color: C.muted, width: 70 }}>…</span>
      {ds.map((d, k) => <div key={k} style={{ opacity: vis(f, ts[k]) }}><Chip d={d} size={80} /></div>)}
      <span style={{ marginLeft: 'auto', color, opacity: vis(f, ta) }}>{text}</span>
    </Card>
  );
};
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const write = w(scene, 0, 'write');
  const dbl = w(scene, 1, 'double');
  const sg = w(scene, 2, 'single');
  const d2 = w(scene, 2, 'double');
  const l3 = at(scene, 3);
  const b2 = w(scene, 3, 'two steps');
  const b3 = w(scene, 3, 'three steps');
  return (
    <Stage>
      <Stairs ground badges={range(9).map((i) => ({ i, v: '', a: write + i * 4, hi: i === 4 ? b2 : i === 3 ? b3 : undefined }))} />
      <Hop from={4} to={6} a={dbl} />
      <Hop from={5} to={6} a={sg} />
      <Hop from={3} to={5} a={d2} />
      <FD a={at(scene, 1)}><Jada route={[[4, 0], [6, dbl + 14]]} /></FD>
      <Card x={RX} y={150} w={800} a={-1} style={{ textAlign: 'center', fontSize: 54 }}>Ways to reach each step</Card>
      <FromCard y={290} a={at(scene, 1)} ds={[2]} ts={[dbl]} ta={w(scene, 1, 'two')} text="from 2 below" color={PUR} />
      <FromCard y={440} a={at(scene, 2)} ds={[2, 1]} ts={[d2, sg]} ta={w(scene, 2, 'three')} text="from 3 below" color={GRN} />
      <Card x={RX} y={600} w={800} a={l3} color={PUR} style={{ textAlign: 'center', fontSize: 56, height: 180 }}>
        ways to this step
        <div style={{ whiteSpace: 'nowrap' }}>
          = <span style={{ color: PUR, opacity: vis(f, b2) }}>2 below</span> <span style={{ opacity: vis(f, w(scene, 3, 'and')) }}>+</span> <span style={{ color: GRN, opacity: vis(f, b3) }}>3 below</span>
        </div>
      </Card>
    </Stage>
  );
};

const F = [1, 1, 1, 2, 2, 3, 4, 5, 7];
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // steps 3..8, two per line: [step, "step k", first addend, second addend, result]
  const rows = range(6).map((k) => {
    const n = k + 3;
    const i = 1 + Math.floor(k / 2);
    const [a, b, r] = [NUM[F[n - 2]], NUM[F[n - 3]], NUM[F[n]]];
    const same = i === 1; // steps 3 and 4 use the same words
    const nth = same ? k % 2 : 0;
    return { n, s: w(scene, i, `step ${NUM[n]}`), a: w(scene, i, `${a} plus ${b}`, nth), r: w(scene, i, `is ${r}`, nth) };
  });
  const badges: Badge[] = [
    { i: 0, v: '1', a: w(scene, 0, 'one') },
    { i: 1, v: '1', a: w(scene, 0, 'one way') },
    { i: 2, v: '1', a: w(scene, 0, 'one way', 1) },
    ...rows.map((q) => ({ i: q.n, v: String(F[q.n]), a: q.r + 2, hi: q.n === 8 ? w(scene, 3, 'same') : undefined })),
  ];
  return (
    <Stage>
      <Stairs ground badges={badges} />
      <Hop from={0} to={1} a={w(scene, 0, 'step one')} b={w(scene, 0, 'step two')} up={78} />
      <Hop from={0} to={2} a={w(scene, 0, 'step two')} b={rows[1].s} up={78} />
      {rows.map((q, k) => {
        const end = k < 5 ? rows[k + 1].s : 1e6;
        return (
          <React.Fragment key={k}>
            {/* stays one row longer: it is also the double before the next row's single */}
            <Hop from={q.n - 2} to={q.n} a={q.s} b={k < 4 ? rows[k + 2].s : 1e6} />
            <Hop from={q.n - 1} to={q.n} a={q.s + 14} b={end} />
          </React.Fragment>
        );
      })}
      <Card x={RX} y={130} w={800} style={{ textAlign: 'center', fontSize: 54, whiteSpace: 'nowrap', padding: '8px 20px' }}>
        <span style={{ color: PUR }}>2 below</span> + <span style={{ color: GRN }}>3 below</span>
      </Card>
      {rows.map((q, k) => (
        <div key={k} style={{ position: 'absolute', left: RX + 90, top: 240 + k * 82, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: vis(f, q.s) }}>
          <span style={{ fontSize: 52, fontWeight: 800, color: '#5b6475', width: 200 }}>step {q.n}:</span>
          <span style={{ opacity: vis(f, q.a), display: 'flex', gap: 14 }}>
            <Tex tex={String(F[q.n - 2])} size={64} color={PUR} />
            <Tex tex="+" size={64} />
            <Tex tex={String(F[q.n - 3])} size={64} color={GRN} />
          </span>
          <span style={{ opacity: vis(f, q.r) }}><Tex tex={`= ${F[q.n]}`} size={64} color={q.n === 8 ? OK : INK} /></span>
        </div>
      ))}
      <Say x={RC} y={752} size={54} bg={OK} a={w(scene, 3, 'same')}>same answer!</Say>
    </Stage>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const cut = [L(0), L(1), L(2), L(4)];
  const hit = (i: number, k: number) => ({ i, a: cut[k], b: cut[k + 1], color: RED });
  const twelve = w(scene, 2, 'twelve');
  const half = w(scene, 2, 'take half');
  const ctr = 960;
  return (
    <Stage>
      <Choices x={ctr} y={125} hits={[hit(4, 0), hit(1, 1), hit(3, 2), hit(0, 3)]} />
      {/* E: 34 = no rule */}
      <FD b={L(1)}>
        <Chips x={ctr} y={310} ds={[1, 1, 2, 2, 2]} size={130} gap={18} center />
        <Say x={ctr} y={480} size={60} color={RED} a={w(scene, 0, 'forgets')}>✗ two singles in a row</Say>
        <Say x={ctr} y={620} size={60} a={w(scene, 0, 'counts')}>34 counts climbs like this too</Say>
      </FD>
      {/* B: 6 misses the climb with no singles */}
      <FD a={L(1)} b={L(2)}>
        <Tally x={460} y={270} w={1000} label="2 singles" ways="6 ways" wa={w(scene, 1, 'six')} />
        <Say x={ctr} y={420} size={56} color={RED} a={w(scene, 1, 'leaves')}>left out:</Say>
        <Chips x={ctr} y={510} ds={[2, 2, 2, 2]} size={130} gap={18} center a={w(scene, 1, 'the climb')} />
        <Say x={ctr} y={680} size={60} color={OK} a={w(scene, 1, 'no singles')}>no singles: follows the rule ✓</Say>
      </FD>
      {/* D: 13 forgets to take half */}
      <FD a={L(2)} b={L(3)}>
        <Eq x={ctr} y={290} size={90} parts={[['4 \\times 3 = 12', -1]]} />
        <Say x={ctr} y={430} size={60} color={RED} a={half}>forgot to take half</Say>
      </FD>
      <FD a={w(scene, 2, 'one plus')} b={L(4)}>
        <Eq x={ctr} y={700} size={84} parts={[['1', -1], ['+\\, 12', twelve], ['= 13', twelve + 10, RED]]} />
      </FD>
      <FD a={L(3)} b={L(4)}>
        {[['1st', '2nd'], ['2nd', '1st']].map((q, k) => {
          const x = k ? 1050 : 180;
          const sz = 124;
          return (
            <React.Fragment key={k}>
              <Say x={x + sz / 2} y={270} size={54} color={GRN}>{q[0]}</Say>
              <Say x={x + 2 * (sz + 16) + sz / 2} y={270} size={54} color={GRN}>{q[1]}</Say>
              <Chips x={x} y={350} ds={[1, 2, 1, 2, 2]} size={sz} gap={16} />
            </React.Fragment>
          );
        })}
        <Say x={ctr} y={375} size={80}>=</Say>
        <Say x={ctr} y={540} size={60} color={RED} a={w(scene, 3, 'climb')}>same climb, counted twice</Say>
      </FD>
      {/* A: 5 = stopped on step 7 */}
      <FD a={L(4)}>
        <Stairs H={490} ground badges={F.map((v, i) => ({ i, v: String(v), a: -100, hi: i === 7 ? w(scene, 4, 'step seven') : undefined }))} />
        <Say x={RC} y={330} size={64} color={RED} a={w(scene, 4, 'stopped')}>stopped 1 step early</Say>
        <Card x={RX + 100} y={460} w={600} a={w(scene, 4, 'five')} color={RED} style={{ textAlign: 'center', fontSize: 60 }}>step 7: 5 ways</Card>
        <Card x={RX + 100} y={600} w={600} a={w(scene, 4, 'early')} color={OK} style={{ textAlign: 'center', fontSize: 60 }}>step 8: 7 ways</Card>
      </FD>
    </Stage>
  );
};

const VCard: React.FC = () => (
  <Card x={RX} y={150} w={800} style={{ fontSize: 56, fontWeight: 700 }}>
    Now Jada climbs <span style={{ color: PUR, fontWeight: 900 }}>10 steps</span>. She goes up 1 or 2 steps each move, never two {nb('1-step')} moves in a row. How many ways?
  </Card>
);
const VRule: React.FC<{ a?: number; r?: number }> = ({ a, r }) => (
  <>
    <Chips x={RX + 60} y={660} ds={[1, 2]} size={92} gap={20} a={a} />
    <Chips x={RX + 420} y={660} ds={[1, 1]} size={92} gap={10} a={r} />
    <Say x={RX + 690} y={650} size={84} color={RED} a={r}>✗</Say>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <Stage>
    <Stairs n={10} />
    <Jada n={10} />
    <VCard />
    <VRule a={w(scene, 0, 'same moves')} r={w(scene, 0, 'same rule')} />
  </Stage>
);
const Try2: SceneComponent = ({ scene }) => (
  <Stage>
    <Stairs n={10} />
    <Jada n={10} />
    <VCard />
    <VRule />
    <Ring scene={scene} />
  </Stage>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 345;
  const c1 = w(scene, 1, 'four doubles');
  const c2 = w(scene, 2, 'three doubles');
  const c3 = w(scene, 3, 'two doubles');
  const no = w(scene, 0, 'no');
  const pick = w(scene, 1, 'five gaps');
  const fill = w(scene, 2, 'each gap');
  const tA = w(scene, 4, 'twelve');
  const cards: [string, string, number, number][] = [
    ['0 singles', '1 way', no, w(scene, 0, 'one way')],
    ['2 singles', '10 ways', at(scene, 1), w(scene, 1, 'ten')],
    ['4 singles', '1 way', at(scene, 2), w(scene, 2, 'one way')],
    ['6 or more', '0 ways', at(scene, 3), w(scene, 3, 'not enough')],
  ];
  return (
    <Stage>
      <Confetti x={1230} y={700} start={tA} seed={12} />
      {cards.map(([t, v, a, va], k) => (
        <Card key={k} x={75 + k * 450} y={130} w={420} style={{ textAlign: 'center', fontSize: 54, opacity: 0.45 + 0.55 * ease(f, a, 9), height: 170 }}>
          {t}
          <div style={{ color: OK, opacity: vis(f, va) }}>{v}</div>
        </Card>
      ))}
      {/* no singles */}
      <FD b={c1}>
        <Strip x={960} y={350} n={10} size={88} a={-1} odd={w(scene, 0, 'even', 1)} />
        <Say x={960} y={465} size={54} a={w(scene, 0, 'so')}>even number of <span style={{ color: GRN }}>singles</span></Say>
        <Chips x={960} y={580} ds={[2, 2, 2, 2, 2]} size={S} gap={18} center a={no} />
      </FD>
      {/* two singles, four doubles */}
      <FD a={c1} b={c2}>
        <GapRow m={4} y={Y} da={-1} sa={c1 + 14} greens={[{ k: 1, a: pick }, { k: 3, a: pick + 8 }]} hot={[{ ks: range(5), a: pick, hold: 24 }]} />
        <Eq x={640} y={620} parts={[['5 \\times 4', w(scene, 1, 'five times')], ['= 20', w(scene, 1, 'twenty')]]} />
        <Eq x={1280} y={620} parts={[['20 \\div 2', w(scene, 1, 'half')], ['= 10', w(scene, 1, 'ten'), OK]]} />
      </FD>
      {/* four singles, three doubles */}
      <FD a={c2} b={c3}>
        <GapRow m={3} y={Y} da={-1} sa={w(scene, 2, 'four gaps') - 10} greens={range(4).map((k) => ({ k, a: fill + k * 8 }))} hot={[{ ks: range(4), a: w(scene, 2, 'four gaps'), hold: 20 }]} />
        <Say x={960} y={620} size={56} a={fill}>4 gaps, 4 singles: every gap is full</Say>
      </FD>
      {/* six singles, two doubles */}
      <FD a={c3}>
        <GapRow m={2} y={Y} da={-1} sa={c3 + 12} greens={range(3).map((k) => ({ k, a: w(scene, 3, 'at most') + k * 7 }))} />
      </FD>
      <Chips x={1400} y={Y + 26} ds={[1, 1, 1]} size={72} a={w(scene, 3, 'at most') + 21} />
      <Say x={1690} y={Y + 6} size={84} color={RED} a={w(scene, 3, 'not enough')}>✗</Say>
      <Eq x={780} y={640} size={100} parts={[['1', w(scene, 3, 'one')], ['+\\, 10', w(scene, 3, 'plus ten')], ['+\\, 1', w(scene, 3, 'plus one')], ['=', w(scene, 3, 'is')]]} />
      <Ans x={1230} y={700} a={tA} value="12" />
      <Chime at={endV(scene, 4)} />
    </Stage>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const line = w(scene, 0, 'line up');
  const drop = w(scene, 1, 'drop');
  return (
    <Stage>
      <Say x={960} y={150} size={80}>Keep things apart</Say>
      <Card x={260} y={290} w={1400} a={line} color={PUR} style={{ textAlign: 'center', fontSize: 60 }}>1. Line up the <span style={{ color: PUR }}>other things</span> first</Card>
      <Card x={260} y={420} w={1400} a={drop} color={GRN} style={{ textAlign: 'center', fontSize: 60 }}>2. Drop the rest into <span style={{ color: GRN }}>different gaps</span></Card>
      <GapRow m={3} y={610} da={w(scene, 0, 'big idea')} sa={at(scene, 1)} label={false} greens={[{ k: 0, a: w(scene, 1, 'into') }, { k: 2, a: w(scene, 1, 'different') + 6 }]} />
      <SignOff start={at(scene, 2)} text="Take big steps!" />
    </Stage>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sort': Sort,
  'sol1-gaps': Gaps,
  'sol1-total': Total,
  'sol2-rule': Rule,
  'sol2-climb': Climb,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: two small steps in a row, the second one crossed out ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['1 then 1?', <span key="b" style={{ color: RED }}>Nope!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: -150, top: -330, width: 1920, height: 1080, transform: 'scale(1.18)', transformOrigin: '0 0' }}>
        <Stairs n={4} />
        <Hop n={4} from={0} to={1} a={-100} />
        <Hop n={4} from={1} to={2} a={-100} bad={-100} />
        <Jada n={4} route={[[1, 0]]} />
      </div>
    </div>
  </ThumbFrame>
);
