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
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-wet-stair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GRN = C.primary;
const PUR = C.violet;
const AMB = '#f59e0b';
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const BLUE = '#2f7fe0';
const MV: Record<number, string> = { 1: GRN, 2: PUR };

// ---------- timing (words.json: [word, frame in line]) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (`skip` = word of the phrase, `nth` = which occurrence). Throws if the phrase isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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

// ---------- generic pieces ----------
const fo = (f: number, b?: number) => (b === undefined ? 1 : 1 - ease(f, b, 10));

const FD: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * fo(f, b);
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Say: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; weight?: number; left?: boolean; children: React.ReactNode }> = ({ x, y, a, b, size = 52, color = INK, weight = 800, left, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? '0' : '-50%'}, ${(1 - p) * 16}px)`, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: weight, color, opacity: o }}>{children}</div>
  );
};

const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color = '#5b6475', size = 48, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 14}px)`, background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; b?: number; mark?: string }> = ({ x, y, parts, size = 64, color = INK, lastColor, b, mark }) => {
  const f = useCurrentFrame();
  const o = fo(f, b);
  if (f < parts[0][1] || o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
      {mark && f >= parts[parts.length - 1][1] && <span style={{ fontSize: size * 0.9, fontWeight: 900, color: OK, opacity: ease(f, parts[parts.length - 1][1], 8) }}>{mark}</span>}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; a: number; b?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, a, b, color, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - p) * 24}px)`, opacity: o, ...style }}>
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

type Badge = { i: number; v: string; a: number; hi?: number; c?: string };
type Ring = { i: number; a: number; b?: number };

/** Side-view staircase, house on the top tread. `wet` = the wet tread (blue, puddle from `wetAt`, "wet" tag from `tagAt`). Badges = the counts. Treads are NOT to scale. `children` (bands) go behind the puddle, house and tag. */
const Stairs: React.FC<{ n?: number; wet?: number | null; wetAt?: number; tagAt?: number; tagY?: number; pulse?: number; big?: boolean; ground?: boolean; badges?: Badge[]; bc?: string; rings?: Ring[]; a?: number; b?: number; children?: React.ReactNode }> = ({
  n = 10, wet = null, wetAt = -100, tagAt, tagY = 245, pulse, big, ground = false, badges = [], bc = PUR, rings = [], a = -1, b, children,
}) => {
  const f = useCurrentFrame();
  const g = geo(n);
  const o = (a < 0 ? 1 : ease(f, a, 10)) * fo(f, b);
  if (o < 0.01) return null;
  const pu = pulse === undefined ? 0 : ease(f, pulse, 6) * (1 - ease(f, pulse + 8, 22));
  const wp = ease(f, wetAt, 12);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 110, top: GY, width: g.w * (n + 1) + 80, height: 12, borderRadius: 6, background: '#b9c0d0' }} />
      {Array.from({ length: n }, (_, k) => k + 1).map((i) => {
        const isW = wet === i && wp > 0.5;
        return (
          <div key={i} style={{ position: 'absolute', left: X0 + g.w * i, top: g.top(i), width: g.w, height: GY - g.top(i), boxSizing: 'border-box', background: isW ? '#d6e8ff' : '#e8ebf4', borderTop: `9px solid ${isW ? '#7fb6ff' : '#b9c0d0'}`, borderLeft: '3px solid #d4d9e6', borderRight: '3px solid #d4d9e6' }} />
        );
      })}
      {children}
      {wet !== null && wp > 0.01 && (
        <div style={{ position: 'absolute', left: g.cx(wet) - (big ? 66 : 34), top: g.top(wet) - (big ? 26 : 13), width: big ? 132 : 68, height: big ? 34 : 17, borderRadius: '50%', background: '#4a9bff', opacity: wp, transform: `scale(${1 + 0.35 * pu}, ${1 + 0.8 * pu})`, boxShadow: '0 0 0 4px rgba(74,155,255,0.35)' }} />
      )}
      <div style={{ position: 'absolute', left: g.cx(n) - 42, top: g.top(n) - 66, width: 84, height: 60, background: '#e9c98b', borderRadius: 6, border: '4px solid #c49a50', boxSizing: 'border-box' }}>
        <div style={{ position: 'absolute', left: 30, top: 18, width: 24, height: 38, background: '#8a5a2b', borderRadius: '12px 12px 0 0' }} />
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={`${g.cx(n) - 58},${g.top(n) - 64} ${g.cx(n)},${g.top(n) - 112} ${g.cx(n) + 58},${g.top(n) - 64}`} fill="#c0563a" />
      </svg>
      {Array.from({ length: n + (ground ? 1 : 0) }, (_, k) => k + (ground ? 0 : 1)).map((i) => (
        <div key={i} style={{ position: 'absolute', left: g.cx(i) - 40, width: 80, top: GY + 16, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: wet === i && wp > 0.5 ? BLUE : '#6b7488' }}>{i}</div>
      ))}
      {rings.map((r, k) => {
        const p = ease(f, r.a, 8) * fo(f, r.b);
        if (p < 0.01) return null;
        return <div key={k} style={{ position: 'absolute', left: X0 + g.w * r.i - 4, top: g.top(r.i) - 10, width: g.w + 8, height: GY - g.top(r.i) + 10, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: 10, opacity: p }} />;
      })}
      {badges.map((q, k) => {
        if (f < q.a) return null;
        const p = pop(f, q.a);
        const hp = q.hi === undefined ? 0 : ease(f, q.hi, 6) * (1 - ease(f, q.hi + 10, 18));
        const cy = q.i === 0 ? GY - 44 : Math.min(g.top(q.i) + g.h / 2 + 4, GY - 40);
        return (
          <div key={k} style={{ position: 'absolute', left: g.cx(q.i) - 36, top: cy - 36, width: 72, height: 72, borderRadius: '50%', background: q.c ?? bc, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p * (1 + 0.28 * hp)})`, boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }}>{q.v}</div>
        );
      })}
      {wet !== null && tagAt !== undefined && (
        <Tag x={g.cx(wet)} y={tagY} a={tagAt} color={BLUE}>wet</Tag>
      )}
    </div>
  );
};

/** Translucent column band over treads i0..i1 (ground = column 0). `shift` slides it right by dx px. */
const Band: React.FC<{ n?: number; i0: number; i1: number; col: string; a: number; b?: number; shift?: { a: number; dur: number; dx: number } }> = ({ n = 10, i0, i1, col, a, b, shift }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  const o = ease(f, a, 12) * fo(f, b);
  if (o < 0.01) return null;
  const dx = shift ? shift.dx * ease(f, shift.a, shift.dur) : 0;
  return <div style={{ position: 'absolute', left: X0 + g.w * i0 + dx, top: 190, width: g.w * (i1 - i0 + 1), height: GY - 190 + 6, boxSizing: 'border-box', background: col, borderRadius: 14, opacity: o }} />;
};
const GT = 'rgba(12,194,129,0.22)';
const PT = 'rgba(123,97,255,0.26)';
const AT = 'rgba(245,158,11,0.26)';

/** Arc between two treads, drawn from frame `a` (fades at `b`). `dash` = a move that is not allowed. */
const Hop: React.FC<{ n?: number; from: number; to: number; a: number; b?: number; dur?: number; color?: string; dash?: boolean }> = ({ n = 10, from, to, a, b, dur = 16, color, dash }) => {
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
  const path = `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - lift} ${x2} ${y2}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {dash ? (
        <path d={path} strokeDasharray="20 14" fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" opacity={p} />
      ) : (
        <path d={path} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" />
      )}
      {p > 0.98 && <circle cx={x2} cy={y2} r={8} fill={col} />}
    </svg>
  );
};

/** Eli: a dot that hops tread to tread along `route` (each entry: tread, frame it arrives). */
const Dev: React.FC<{ n?: number; route: { i: number; t: number }[]; a?: number; b?: number }> = ({ n = 10, route, a = -1, b }) => {
  const f = useCurrentFrame();
  const g = geo(n);
  let idx = 0;
  route.forEach((r, k) => {
    if (f >= r.t - 14) idx = k;
  });
  const cur = route[idx];
  const prev = idx > 0 ? route[idx - 1] : cur;
  const p = idx > 0 ? ease(f, cur.t - 14, 14) : 1;
  const px = g.cx(prev.i);
  const cxp = g.cx(cur.i);
  const py = g.top(prev.i) - 30;
  const cyp = g.top(cur.i) - 30;
  const lift = 60 * Math.abs(cur.i - prev.i);
  const x = px + (cxp - px) * p;
  const y = py + (cyp - py) * p - 2 * lift * p * (1 - p);
  const o = (a < 0 ? 1 : ease(f, a, 10)) * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: '#2f3445', opacity: o, boxShadow: '0 3px 8px rgba(30,40,80,0.3)' }}>
      <div style={{ position: 'absolute', left: 9, top: 12, width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />
      <div style={{ position: 'absolute', left: 26, top: 12, width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />
    </div>
  );
};

// ---------- move chips ----------
const Chip: React.FC<{ d: number; size?: number; bad?: boolean }> = ({ d, size = 80, bad }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, background: MV[d], color: '#fff', fontSize: Math.max(50, size * 0.62), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: bad ? `0 0 0 5px ${RED}` : '0 3px 8px rgba(30,40,80,0.18)', flex: '0 0 auto' }}>{d}</div>
);

/** A row of chips at (x, y). `ts[k]` = frame chip k appears (all visible from `a` when no ts). */
const Chips: React.FC<{ x: number; y: number; ds: number[]; size?: number; gap?: number; ts?: number[]; a?: number; b?: number; bad?: boolean }> = ({ x, y, ds, size = 80, gap = 8, ts, a = -1, b, bad }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {ds.map((d, k) => {
        const p = ts ? ease(f, ts[k], 10) : 1;
        return (
          <div key={k} style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
            <Chip d={d} size={size} bad={bad} />
          </div>
        );
      })}
    </div>
  );
};
const chipsW = (n: number, size: number, gap = 8) => n * size + (n - 1) * gap;

// ---------- question card + choices (right panel) ----------
const RX = 1040;
const RW = 840;
const QS: string[] = ['Eli climbs 10 steps.', ' Each move: up 1 or 2 steps.', ' Step 5 is wet: he never stands on it.', ' How many ways to the top?'];
const QCard: React.FC<{ y?: number; lit: number[]; size?: number }> = ({ y = 130, lit, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={RX} y={y} w={RW} a={-10} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
      {QS.map((s, k) => (
        <span key={k} style={{ opacity: 0.6 + 0.4 * ease(f, lit[k], 10), color: INK }}>
          {s}
        </span>
      ))}
    </Card>
  );
};

const CH = ['25', '34', '40', '64', '89'];
const ChoiceRow: React.FC<{ y: number; pulse?: number; hi?: number; hiAt?: number; a?: number }> = ({ y, pulse, hi, hiAt = 0, a = -10 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiAt, 8);
  const o = a < 0 ? 1 : ease(f, a, 10);
  return (
    <div style={{ position: 'absolute', left: RX, top: y, width: RW, display: 'flex', gap: 8, opacity: o }}>
      {CH.map((c, i) => {
        const on = hi === i ? h : 0;
        const pu = pulse !== undefined ? ease(f, pulse + i * 4, 6) * (1 - ease(f, pulse + i * 4 + 8, 14)) : 0;
        return (
          <div key={i} style={{ background: on > 0.02 ? `rgba(33,196,93,${0.22 * on})` : C.card, borderRadius: 18, padding: '6px 14px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${on > 0.02 ? OK : pu > 0.02 ? `rgba(12,194,129,${pu})` : 'transparent'}`, transform: `scale(${1 + 0.07 * pu})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const CHY = 440;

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

/** The wrong-choice header: red letter pill + the choice's number. */
const TrapHead: React.FC<{ letter: string; v: string; a: number; b?: number }> = ({ letter, v, a, b }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * fo(f, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: RX, top: 130, width: RW, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, opacity: o, transform: `translateY(${(1 - p) * 18}px)` }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 64, fontWeight: 900 }}>{letter}</div>
      <div style={{ fontSize: 110, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{v}</div>
    </div>
  );
};

// =============== INTRO ===============
const Intro: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 0, 'wet');
  return (
    <Bg>
      <Stairs wet={5} wetAt={0} tagAt={tw} pulse={tw} />
      <Dev route={[{ i: 0, t: 0 }]} />
      <Say x={1460} y={400} a={wf(scene, 0, 'how many')} size={84} color={PUR}>How many ways?</Say>
    </Bg>
  );
};

// =============== QUESTION ===============
const Question: SceneComponent = ({ scene }) => {
  const tOne = wf(scene, 0, 'one step');
  const tTwo = wf(scene, 0, 'two steps');
  const lit = [wf(scene, 0, 'eli climbs', 0, -4), wf(scene, 0, 'each move'), at(scene, 1, 0), at(scene, 2, 0)];
  const tw = wf(scene, 1, 'wet');
  return (
    <Bg>
      <Stairs wet={5} wetAt={0} tagAt={0} pulse={tw} />
      <Hop from={0} to={1} a={tOne} b={at(scene, 1, 0) + 40} />
      <Hop from={1} to={3} a={tTwo} b={at(scene, 1, 0) + 40} />
      <Dev route={[{ i: 0, t: 0 }]} />
      <QCard lit={lit} />
      <ChoiceRow y={CHY} pulse={wf(scene, 2, 'here are')} a={0} />
      <Chips x={RX + 20} y={580} ds={[1, 2]} size={84} gap={26} ts={[tOne, tTwo]} />
    </Bg>
  );
};

// =============== ASKED ===============
const Asked: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0) + 45; // "= 10" stays 2 s
  const l2 = wf(scene, 2, 'fine') - 10; // the 2-then-1 chips stay 2 s
  const t0 = wf(scene, 0, 'list');
  const tTen = wf(scene, 0, 'to ten', 1);
  const T7 = Array.from({ length: 7 }, (_, k) => Math.round(t0 + (k * (tTen - 10 - t0)) / 6.5));
  const S = [1, 1, 2, 2, 1, 2, 1];
  const stand = [0, 1, 2, 4, 6, 7, 9, 10];
  const tOne = wf(scene, 1, 'one then');
  const tTwoA = wf(scene, 1, 'then two', 2);
  const tNe = wf(scene, 1, 'different');
  const tTwoB = wf(scene, 1, 'two then');
  const tOneB = wf(scene, 1, 'then one', 1);
  const tJump = wf(scene, 2, 'fine');
  const tLand = wf(scene, 2, 'landing');
  const tNot = wf(scene, 2, 'is not');
  return (
    <Bg>
      <Stairs wet={5} wetAt={0} tagAt={0} />
      {S.map((d, k) => (
        <Hop key={k} from={stand[k]} to={stand[k + 1]} a={T7[k]} b={l1} />
      ))}
      <Dev route={stand.map((i, k) => ({ i, t: k === 0 ? 0 : T7[k - 1] + 14 }))} b={l1} />
      <Dev route={[{ i: 0, t: 0 }]} a={l1} />
      <QCard lit={[0, 0, 0, 0]} />
      <ChoiceRow y={CHY} a={-10} />
      <FD b={l1}>
        <Chips x={RX} y={575} ds={S} size={80} gap={8} ts={T7} />
        <EqSplit x={1418} y={685} parts={[['1{+}1{+}2{+}2{+}1{+}2{+}1', wf(scene, 0, 'adds up')], ['{=}\\,10', tTen]]} size={60} />
      </FD>
      <FD a={l1} b={l2}>
        <Chips x={RX + 20} y={590} ds={[1, 2]} size={84} gap={20} ts={[tOne, tTwoA]} />
        <Say x={RX + 20 + 2 * 84 + 20 + 55} y={595} a={tNe} size={80} color={C.muted}>≠</Say>
        <Chips x={RX + 20 + 2 * 84 + 20 + 120} y={590} ds={[2, 1]} size={84} gap={20} ts={[tTwoB, tOneB]} />
        <Say x={RX + 20} y={720} a={l1} size={56} color={PUR} left>order matters</Say>
      </FD>
      <FD a={l2}>
        <Hop from={4} to={6} a={tJump - 10} />
        <Hop from={4} to={5} a={tLand} color={RED} dash />
        <Say x={RX + 20} y={590} a={l2} size={54} left>jump over 5</Say>
        <Say x={RX + 440} y={582} a={tJump} size={72} color={OK}>✓</Say>
        <Say x={RX + 20} y={700} a={tLand} size={54} left>land on 5</Say>
        <Say x={RX + 440} y={692} a={tNot} size={72} color={RED}>✗</Say>
      </FD>
    </Bg>
  );
};

// =============== TRY 1 / TRY 2 ===============
const ScaledCount: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.8)', transformOrigin: '330px 370px' }}>
    <Countdown scene={scene} seconds={5} x={330} y={370} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stairs wet={5} wetAt={0} tagAt={0} />
    <Dev route={[{ i: 0, t: 0 }]} />
    <QCard lit={[0, 0, 0, 0]} />
    <ChoiceRow y={CHY} a={-10} />
    <ScaledCount scene={scene} />
  </Bg>
);

// =============== SOLUTION 1: SPLIT AT THE WET STEP ===============
const S1J: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const tSplash = wf(scene, 1, 'splash');
  const tStand = wf(scene, 2, 'step four');
  const tJump = wf(scene, 2, 'jump to');
  const t3 = wf(scene, 1, 'from step three', 0, 12);
  return (
    <Bg>
      <Stairs wet={5} wetAt={0} tagAt={0} pulse={wf(scene, 0, 'wet step')}>
        <Band i0={0} i1={4} col={GT} a={wf(scene, 3, 'up to')} />
        <Band i0={5} i1={5} col={PT} a={wf(scene, 3, 'the jump')} />
        <Band i0={6} i1={10} col={AT} a={wf(scene, 3, 'then step six')} />
      </Stairs>
      <Hop from={3} to={5} a={wf(scene, 1, 'lands right')} b={wf(scene, 2, 'stand')} color={RED} dash />
      <Hop from={4} to={6} a={tJump} />
      <Dev route={[{ i: 0, t: 0 }, { i: 1, t: t3 - 14 }, { i: 3, t: t3 }, { i: 4, t: tStand + 12 }, { i: 6, t: tJump + 16 }]} />
      <Say x={568} y={150} a={tSplash} b={e(2, 0.35)} size={64} color={BLUE}>Splash!</Say>
      <Card x={RX} y={200} w={RW} a={wf(scene, 0, 'how does')} b={e(1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center' }}>
        How does Eli get past step 5?
      </Card>
      <Chips x={RX + 20} y={170} ds={[2]} size={84} a={wf(scene, 1, 'two steps')} b={e(2)} />
      <Say x={RX + 140} y={182} a={wf(scene, 1, 'two steps')} b={e(2)} size={52} color={PUR} left>biggest move</Say>
      <Say x={RX + 140} y={300} a={wf(scene, 1, 'step three')} b={e(2)} size={52} left>from step 3</Say>
      <Say x={RX + 140} y={380} a={wf(scene, 1, 'lands right')} b={e(2)} size={52} color={RED} left>lands on 5</Say>
      <Say x={RX + 20} y={250} a={tStand} b={e(3, 0.2)} size={58} color={GRN} left>stand on step 4</Say>
      <Say x={RX + 20} y={340} a={tJump} b={e(3, 0.2)} size={58} color={PUR} left>jump to step 6</Say>
      <Say x={RX + 20} y={250} a={wf(scene, 3, 'up to')} size={58} color={GRN} left>1. up to step 4</Say>
      <Say x={RX + 20} y={340} a={wf(scene, 3, 'the jump')} size={58} color={PUR} left>2. the jump</Say>
      <Say x={RX + 20} y={430} a={wf(scene, 3, 'then step six')} size={58} color={AMB} left>3. step 6 to the top</Say>
    </Bg>
  );
};

const LR: number[][] = [[1, 1, 1, 1], [2, 1, 1], [1, 2, 1], [1, 1, 2], [2, 2]];
const LY = [250, 350, 450, 550, 650];
const S1P: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const g = geo(10);
  const gone = e(6) + 40;
  const t0 = wf(scene, 1, 'one steps');
  const t2 = wf(scene, 2, 'two step');
  const t2b = wf(scene, 2, 'two one');
  const tSlide = wf(scene, 6, 'from step six');
  const tArr = tSlide + 50;
  const tAns = wf(scene, 9, 'twenty-five');
  const LX = RX + 30;
  return (
    <Bg>
      <Stairs wet={5} wetAt={0} tagAt={0}>
        <Band i0={0} i1={4} col={GT} a={wf(scene, 0, 'part one')} />
        <Band i0={0} i1={4} col={GT} a={tSlide} b={tArr + 10} shift={{ a: tSlide, dur: 50, dx: 6 * g.w }} />
        <Band i0={6} i1={10} col={AT} a={tArr} />
        <Band i0={5} i1={5} col={PT} a={wf(scene, 7, 'the jump')} />
      </Stairs>
      <Dev route={[{ i: 0, t: 0 }]} />
      {/* L0-L5: part one */}
      <Say x={RX + 20} y={140} a={wf(scene, 0, 'four steps')} b={gone} size={56} color={GRN} left>Part 1: 4 steps</Say>
      <Chips x={LX} y={LY[0]} ds={LR[0]} ts={[t0, t0 + 10, t0 + 20, t0 + 30]} b={gone} />
      <Say x={1640} y={LY[0] + 12} a={wf(scene, 1, 'one way')} b={gone} size={52} color={GRN}>1 way</Say>
      <Chips x={LX} y={LY[1]} ds={LR[1]} ts={[t2, t2b, t2b + 8]} b={gone} />
      <Chips x={LX} y={LY[2]} ds={LR[2]} a={wf(scene, 3, 'middle')} b={gone} />
      <Chips x={LX} y={LY[3]} ds={LR[3]} a={wf(scene, 3, 'last')} b={gone} />
      <FD a={wf(scene, 3, 'three ways')} b={gone}>
        <div style={{ position: 'absolute', left: 1440, top: LY[1], width: 8, height: LY[3] + 80 - LY[1], borderRadius: 4, background: GRN }} />
      </FD>
      <Say x={1640} y={LY[2] + 12} a={wf(scene, 3, 'three ways')} b={gone} size={52} color={GRN}>3 ways</Say>
      <Chips x={LX} y={LY[4]} ds={LR[4]} ts={[wf(scene, 4, 'pair'), wf(scene, 4, 'two steps')]} b={gone} />
      <Say x={1640} y={LY[4] + 12} a={wf(scene, 4, 'one more')} b={gone} size={52} color={GRN}>1 way</Say>
      <EqSplit x={1430} y={750} parts={[['1', wf(scene, 5, 'one plus')], ['+\\;3', wf(scene, 5, 'three')], ['+\\;1', wf(scene, 5, 'plus one', 1)], ['= 5', wf(scene, 5, 'is five', 1)]]} size={66} b={gone} />
      {/* L6-L9: the whole climb */}
      <Say x={RX + 20} y={140} a={gone + 4} size={56} color={GRN} left>First part: 5 ways</Say>
      <Say x={RX + 20} y={218} a={wf(scene, 6, 'so five')} size={56} color={AMB} left>Last part: 5 ways</Say>
      <Say x={RX + 20} y={296} a={wf(scene, 7, 'one way')} size={56} color={PUR} left>Jump: 1 way</Say>
      <EqSplit x={1250} y={410} parts={[['5\\;\\times', wf(scene, 7, 'any first')], ['1\\;\\times', wf(scene, 7, 'go with')], ['5', wf(scene, 7, 'any last')]]} size={66} b={e(8)} />
      <EqSplit x={1250} y={410} parts={[['5 \\times 5 =', wf(scene, 8, 'five times')]]} size={72} />
      <FD a={e(9)}>
        <Confetti x={1620} y={560} start={tAns} seed={25} />
        <Ans x={1620} y={560} a={tAns} value="25" />
        <ChoiceRow y={730} hi={0} hiAt={wf(scene, 9, 'choice')} a={-10} />
      </FD>
      <Chime at={lineEnd(scene, 9)} />
    </Bg>
  );
};

// =============== SOLUTION 2: COUNT STEP BY STEP ===============
const S2: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const LD: Badge[] = [
    { i: 0, v: '1', a: wf(scene, 2, 'gets a one', 2) },
    { i: 1, v: '1', a: wf(scene, 2, 'one way') },
    { i: 2, v: '2', a: wf(scene, 2, 'two ways') },
    { i: 3, v: '3', a: wf(scene, 2, 'three ways') },
    { i: 4, v: '5', a: wf(scene, 2, 'five ways') },
    { i: 5, v: '0', a: wf(scene, 3, 'zero'), c: RED },
    { i: 6, v: '5', a: wf(scene, 4, 'is five', 1) },
    { i: 7, v: '5', a: wf(scene, 4, 'is five', 1, 0, 1) },
    { i: 8, v: '10', a: wf(scene, 5, 'is ten', 1) },
    { i: 9, v: '15', a: wf(scene, 5, 'is fifteen', 1) },
    { i: 10, v: '25', a: wf(scene, 5, 'is twenty-five', 1) },
  ];
  const tOne = wf(scene, 1, 'one step');
  const tTwo = wf(scene, 1, 'two steps');
  const tSum = wf(scene, 1, 'so add');
  // [step, two steps below + one step below, frame, result, frame]
  const rows: [string, string, number, string, number][] = [
    ['step 6', '5 + 0', wf(scene, 4, 'five plus'), '= 5', wf(scene, 4, 'is five', 1)],
    ['step 7', '0 + 5', wf(scene, 4, 'zero plus'), '= 5', wf(scene, 4, 'is five', 1, 0, 1)],
    ['step 8', '5 + 5', wf(scene, 5, 'step eight'), '= 10', wf(scene, 5, 'is ten', 1)],
    ['step 9', '5 + 10', wf(scene, 5, 'step nine'), '= 15', wf(scene, 5, 'is fifteen', 1)],
    ['step 10', '10 + 15', wf(scene, 5, 'ten plus'), '= 25', wf(scene, 5, 'is twenty-five', 1)],
  ];
  const tSame = wf(scene, 5, 'same answer');
  return (
    <Bg>
      <Stairs wet={5} wetAt={0} tagAt={0} pulse={wf(scene, 3, 'wet')} ground badges={LD} />
      <Card x={RX} y={150} w={RW} a={wf(scene, 0, 'write')} b={e(1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Write the number of ways to reach each step
      </Card>
      <Chips x={RX + 30} y={330} ds={[1, 2]} size={84} gap={26} ts={[tOne, tTwo]} b={e(2)} />
      <Hop from={2} to={3} a={tOne} b={e(2)} />
      <Hop from={1} to={3} a={tTwo} b={e(2)} />
      <Card x={RX} y={150} w={RW} a={tSum} color={PUR} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <span style={{ color: PUR }}>2 steps below</span> + <span style={{ color: GRN }}>1 step below</span>
      </Card>
      <Say x={RX + 20} y={500} a={wf(scene, 2, 'gets a one', 2)} b={e(3)} size={52} color={C.muted} left>ground: stand still = 1</Say>
      <Say x={RX + 20} y={300} a={wf(scene, 3, 'zero')} b={e(4)} size={60} color={RED} left>wet: 0 ways</Say>
      {rows.map(([l, sum, a, res, t], k) => (
        <React.Fragment key={l}>
          <Say x={RX + 60} y={294 + 72 * k} a={a} b={k < 4 ? e(6, 0.2) : undefined} size={48} color={C.muted} left>{l}</Say>
          <EqSplit x={1560} y={286 + 72 * k} parts={[[sum, a], [res, t]]} size={60} b={k < 4 ? e(6, 0.2) : undefined} />
        </React.Fragment>
      ))}
      <Tag x={1460} y={672} a={tSame} color={OK}>same answer ✓</Tag>
      <Card x={RX} y={310} w={RW} a={wf(scene, 6, 'when')} color={PUR} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Several steps blocked?<br /><span style={{ color: PUR }}>Each one gets a 0</span>
      </Card>
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// =============== TRAPS ===============
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const g = geo(10);
  const dEnd = e(3) + 30; // 25 stays 2 s
  const cEnd = wf(scene, 4, 'thirty-four'); // 40 stays 2 s
  const tSkip = wf(scene, 5, 'step four');
  return (
    <Bg>
      {/* E: no wet step at all */}
      <Stairs a={-1} b={e(1)} />
      <Stairs wet={5} wetAt={e(1)} tagAt={e(1)} a={e(1)} b={e(4, 0.55)}>
        <Band i0={0} i1={5} col={GT} a={wf(scene, 1, 'eight ways up')} b={e(2)} />
        <Band i0={5} i1={10} col={AT} a={wf(scene, 1, 'times')} b={e(2)} />
        <Band i0={0} i1={4} col={GT} a={wf(scene, 3, 'five times')} b={cEnd} />
        <Band i0={5} i1={10} col={AT} a={wf(scene, 3, 'last part')} b={cEnd} />
        <Band i0={5} i1={6} col="rgba(239,67,67,0.25)" a={wf(scene, 4, 'cut out')} b={e(4, 0.55)} />
      </Stairs>
      <Stairs n={8} a={e(4, 0.55)} rings={[{ i: 4, a: tSkip, b: e(5, 0.95) }]} />
      <Dev route={[{ i: 0, t: 0 }]} b={e(1)} />
      <Dev route={[{ i: 5, t: wf(scene, 2, 'stand on', 0, 12) }]} a={wf(scene, 2, 'stand on')} b={dEnd} />
      <Hop n={8} from={3} to={5} a={tSkip} />
      <Dev n={8} route={[{ i: 3, t: 0 }]} a={e(5)} />
      <Say x={g.cx(4) + 2 * g.w + 80} y={205} a={wf(scene, 5, 'make')} size={110} color={RED}>✗</Say>
      {/* E */}
      <TrapHead letter="E" v="89" a={wf(scene, 0, 'eighty-nine')} b={e(1)} />
      <Tag x={1460} y={330} a={wf(scene, 0, 'forgets')} b={e(1)} color={RED}>forgot the wet step</Tag>
      <Card x={RX} y={450} w={RW} a={wf(scene, 0, 'counts')} b={e(1)} color={RED} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center' }}>every climb of 10 steps</Card>
      {/* D */}
      <TrapHead letter="D" v="64" a={wf(scene, 1, 'sixty-four')} b={dEnd} />
      <Say x={RX + 20} y={290} a={wf(scene, 1, 'eight ways up')} b={dEnd} size={54} color={GRN} left>8 ways up to step 5</Say>
      <Say x={RX + 20} y={370} a={wf(scene, 1, 'times')} b={dEnd} size={54} color={AMB} left>8 ways on from 5</Say>
      <EqSplit x={1460} y={470} parts={[['8 \\times 8', wf(scene, 1, 'times')], ['= 64', wf(scene, 1, 'ways on', 1)]]} size={72} color={RED} b={dEnd} />
      <Tag x={1460} y={600} a={wf(scene, 2, 'do')} b={dEnd} color={RED}>they land on step 5</Tag>
      <EqSplit x={1460} y={720} parts={[['89 - 64', wf(scene, 2, 'eighty-nine')], ['= 25', wf(scene, 2, 'twenty-five')]]} size={72} b={dEnd} />
      {/* C */}
      <TrapHead letter="C" v="40" a={dEnd + 6} b={cEnd} />
      <Say x={RX + 20} y={290} a={wf(scene, 3, 'last part')} b={cEnd} size={54} color={AMB} left>last part starts at 5</Say>
      <EqSplit x={1460} y={420} parts={[['5 \\times 8', wf(scene, 3, 'five times')], ['= 40', wf(scene, 3, 'eight')]]} size={72} color={RED} b={cEnd} />
      {/* B */}
      <TrapHead letter="B" v="34" a={cEnd + 6} />
      <Say x={RX + 20} y={290} a={wf(scene, 4, 'cut out')} size={54} color={RED} left>steps 5 and 6 cut out</Say>
      <Say x={RX + 20} y={370} a={wf(scene, 4, 'eight steps')} size={54} color={INK} left>an 8-step stair</Say>
      <Say x={RX + 20} y={480} a={tSkip} size={54} color={AMB} left>skips step 4</Say>
      <Say x={RX + 20} y={560} a={wf(scene, 5, 'make')} size={54} color={RED} left>Eli can't make his jump</Say>
    </Bg>
  );
};

// =============== VARIANT ===============
const VS: React.ReactNode[] = ['Eli climbs 9 steps.', ' Step 6 is wet.', ' Moves: 1 or 2 steps.', ' How many ways?'];
const VCard: React.FC<{ lit: number[]; y?: number }> = ({ lit, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={RX} y={y} w={RW} a={-10} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
      {VS.map((s, k) => (
        <span key={k} style={{ opacity: 0.6 + 0.4 * ease(f, lit[k], 10), color: INK }}>
          {s}
        </span>
      ))}
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Stairs n={9} wet={6} wetAt={0} tagAt={0} tagY={185} />
    <Dev n={9} route={[{ i: 0, t: 0 }]} />
    <VCard lit={[wf(scene, 0, 'climbs'), wf(scene, 0, 'step six'), wf(scene, 0, 'same moves'), wf(scene, 0, 'how many')]} />
    <Chips x={RX + 30} y={460} ds={[1, 2]} size={84} gap={26} ts={[wf(scene, 0, 'same moves'), wf(scene, 0, 'same moves', 0, 14)]} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stairs n={9} wet={6} wetAt={0} tagAt={0} tagY={185} />
    <Dev n={9} route={[{ i: 0, t: 0 }]} />
    <VCard lit={[0, 0, 0, 0]} />
    <Chips x={RX + 30} y={460} ds={[1, 2]} size={84} gap={26} />
    <ScaledCount scene={scene} />
  </Bg>
);

// =============== VARIANT ANSWER ===============
const VA: SceneComponent = ({ scene }) => {
  const e = (i: number, t = 0) => at(scene, i, t);
  const tAns = wf(scene, 4, 'sixteen');
  const t5 = wf(scene, 0, 'from step five', 2, 12);
  const tUp = wf(scene, 2, 'one plus');
  const tUp2 = wf(scene, 2, 'plus one', 1);
  const tOr = wf(scene, 2, 'or');
  const tTwoMove = wf(scene, 2, 'single two', 1);
  const VB: Badge[] = [
    { i: 3, v: '3', a: wf(scene, 1, 'three plus') },
    { i: 4, v: '5', a: wf(scene, 1, 'plus five', 1) },
    { i: 5, v: '8', a: wf(scene, 1, 'is eight', 1) },
  ];
  return (
    <Bg>
      <Stairs n={9} wet={6} wetAt={0} tagAt={0} tagY={185} ground badges={VB} rings={[{ i: 3, a: wf(scene, 1, 'steps three', 1), b: e(2) }, { i: 4, a: wf(scene, 1, 'and four', 1), b: e(2) }]} />
      <Hop n={9} from={5} to={7} a={wf(scene, 0, 'to step seven')} />
      <Say x={RX + 20} y={150} a={wf(scene, 0, 'must jump')} size={56} color={PUR} left>jump from 5 to 7</Say>
      <EqSplit x={1330} y={260} parts={[['3 + 5', wf(scene, 1, 'three plus')], ['= 8', wf(scene, 1, 'is eight', 1)]]} size={66} />
      <Hop n={9} from={7} to={8} a={tUp} b={tTwoMove - 10} />
      <Hop n={9} from={8} to={9} a={tUp2} b={tTwoMove - 10} />
      <Hop n={9} from={7} to={9} a={tTwoMove} />
      <Dev n={9} route={[{ i: 0, t: 0 }, { i: 1, t: t5 - 28 }, { i: 3, t: t5 - 14 }, { i: 5, t: t5 }, { i: 7, t: wf(scene, 0, 'to step seven', 2, 12) }]} />
      <Say x={RX + 20} y={380} a={wf(scene, 2, 'step seven')} size={52} color={C.muted} left>steps 7 to 9</Say>
      <Chips x={RX + 20} y={450} ds={[1, 1]} size={84} gap={14} ts={[tUp, tUp2]} />
      <Say x={RX + 20 + 2 * 84 + 14 + 55} y={462} a={tOr} size={52} color={C.muted}>or</Say>
      <Chips x={RX + 20 + 2 * 84 + 14 + 120} y={450} ds={[2]} size={84} ts={[tTwoMove]} />
      <Say x={RX + 20} y={555} a={wf(scene, 2, 'two ways')} size={56} color={GRN} left>2 ways</Say>
      <EqSplit x={1250} y={680} parts={[['8 \\times 2 =', wf(scene, 3, 'eight times')]]} size={72} />
      <FD a={e(4)}>
        <Confetti x={1610} y={700} start={tAns} seed={16} />
        <Ans x={1610} y={700} a={tAns} value="16" />
      </FD>
      <Chime at={lineEnd(scene, 4)} />
    </Bg>
  );
};

// =============== RECAP ===============
const Recap: SceneComponent = ({ scene }) => {
  const tSplit = wf(scene, 0, 'split');
  return (
    <Bg>
      <Stairs wet={5} wetAt={0} tagAt={0}>
        <Band i0={0} i1={4} col={GT} a={tSplit} />
        <Band i0={5} i1={5} col={PT} a={tSplit + 6} />
        <Band i0={6} i1={10} col={AT} a={tSplit + 12} />
      </Stairs>
      <Dev route={[{ i: 0, t: 0 }]} />
      <Card x={RX} y={200} w={RW} a={wf(scene, 0, 'find')} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        <span style={{ color: GRN }}>1.</span> Split at must-use steps
      </Card>
      <Card x={RX} y={350} w={RW} a={wf(scene, 1, 'count')} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        <span style={{ color: PUR }}>2.</span> Count each part
      </Card>
      <Card x={RX} y={500} w={RW} a={wf(scene, 1, 'multiply')} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        <span style={{ color: AMB }}>3.</span> Multiply
      </Card>
      <SignOff start={at(scene, 2, 0.35)} text="Watch your step!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-jump': S1J,
  'sol1-parts': S1P,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: the staircase with one big puddle, Eli at the bottom ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Stay</span>, <span key="b" style={{ color: BLUE }}>dry!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, overflow: 'visible' }}>
      <div style={{ position: 'absolute', left: -60, top: -120, width: 1920, height: 1080, transform: 'scale(0.68)', transformOrigin: '0 0' }}>
        <Stairs wet={5} wetAt={-100} big />
        <Dev route={[{ i: 0, t: -100 }]} />
      </div>
    </div>
  </ThumbFrame>
);
