import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hexagon-parallel-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // sides AB, DE; angles A, D
const BLU = C.blue; // sides BC, EF; angles B, E
const AMB = '#d97706'; // sides CD, FA; turns
const VIO = C.violet; // x: angles F, C
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;
const INK = '#333333';
const RX = 1020; // right panel left edge

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth occurrence of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(L(s, i) + s.lines[i].frames - 4, L(s, i) + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (verify.py) ----------
type K = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
type Hex = Record<K, Pt>;
const KS: K[] = ['A', 'B', 'C', 'D', 'E', 'F'];
const F1: Hex = { A: [285, 712], B: [655, 712], C: [900, 547], D: [775, 238], E: [405, 238], F: [160, 403] }; // off-scale
const F2: Hex = { A: [239, 729], B: [688, 729], C: [900, 538], D: [821, 221], E: [372, 221], F: [160, 412] }; // true
const F3: Hex = { A: [322, 719], B: [700, 719], C: [900, 512], D: [738, 231], E: [360, 231], F: [160, 438] }; // variant, off-scale
const F4: Hex = { A: [297, 701], B: [658, 701], C: [900, 544], D: [763, 249], E: [402, 249], F: [160, 406] }; // variant, true
const MID: Pt = [530, 475];
const nxt = (k: K, d = 1): K => KS[(KS.indexOf(k) + d + 6) % 6];
const lp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const lerpHex = (a: Hex, b: Hex, t: number) => Object.fromEntries(KS.map((k) => [k, lp(a[k], b[k], t)])) as Hex;
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const along = (a: Pt, b: Pt, d: number): Pt => [a[0] + unit(a, b)[0] * d, a[1] + unit(a, b)[1] * d];
const pulse = (f: number, start: number, dur = 30) => {
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
  return p > 0.01 ? p : 0;
};
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontStyle={text.startsWith('x') ? 'italic' : 'normal'} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: boolean }> = ({ a, b, color, w = 7, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 13' : undefined} opacity={o} />;
/** Arrowhead with its tip at p, pointing from a to p. */
const Head: React.FC<{ a: Pt; p: Pt; color: string; s?: number; o?: number }> = ({ a, p, color, s = 26, o = 1 }) => {
  const [ux, uy] = unit(a, p);
  const q = (k: number): Pt => [p[0] - ux * s - uy * s * 0.62 * k, p[1] - uy * s + ux * s * 0.62 * k];
  return o <= 0 ? null : <polygon points={`${p} ${q(1)} ${q(-1)}`} fill={color} opacity={o} />;
};
/** Arc at v from the ray toward a to the ray toward b, with a label on the bisector. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; text?: string; to?: number; lr?: number; la?: number; size?: number; w?: number; fill?: number }> = ({ v, a, b, r = 62, color, o = 1, text, to = 1, lr = 122, la = 0, size = 50, w = 8, fill = 0.14 }) => {
  if (o <= 0) return null;
  const ua = unit(v, a), ub = unit(v, b);
  const a1 = Math.atan2(ua[1], ua[0]);
  let d = Math.atan2(ub[1], ub[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const m = a1 + d / 2 + la;
  const arc = `M ${v[0] + r * ua[0]} ${v[1] + r * ua[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * ub[0]} ${v[1] + r * ub[1]}`;
  return (
    <g opacity={o}>
      <path d={`${arc} L ${v[0]} ${v[1]} Z`} fill={color} opacity={fill} />
      <path d={arc} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {text && <Lbl p={[v[0] + lr * Math.cos(m), v[1] + lr * Math.sin(m)]} text={text} color={color} size={size} o={to} />}
    </g>
  );
};
/** The inside angle at corner k. */
const Ang: React.FC<{ h: Hex; k: K; color: string; o?: number; text?: string; to?: number; p?: number }> = ({ h, k, color, o = 1, text, to, p = 0 }) => (
  <Arc v={h[k]} a={h[nxt(k, -1)]} b={h[nxt(k)]} color={color} o={o} text={text} to={to} r={62 + 10 * p} lr={((k === 'F' || k === 'C') && (text?.length ?? 0) > 3 ? 144 : 124) + 6 * p} w={8 + 5 * p} size={50 + 8 * p} fill={0.14 + 0.2 * p} />
);

const PAIRS: { s: [K, K][]; c: string }[] = [
  { s: [['A', 'B'], ['E', 'D']], c: GRN },
  { s: [['B', 'C'], ['F', 'E']], c: BLU },
  { s: [['C', 'D'], ['A', 'F']], c: AMB },
];
/** 1, 2 or 3 arrow marks in the middle of a side. */
const Marks: React.FC<{ a: Pt; b: Pt; n: number; color: string; k?: number }> = ({ a, b, n, color, k = 0 }) => {
  const [ux, uy] = unit(a, b);
  const s = 15 + 7 * k;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = (i - (n - 1) / 2) * 21 + s / 2;
        const c: Pt = [(a[0] + b[0]) / 2 + ux * t, (a[1] + b[1]) / 2 + uy * t];
        const q = (j: number): Pt => [c[0] - ux * s - uy * s * j, c[1] - uy * s + ux * s * j];
        return <polyline key={i} points={`${q(1)} ${c} ${q(-1)}`} fill="none" stroke={color} strokeWidth={6 + 3 * k} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};
/** `hot[i]` lights parallel pair i (each side of it separately: [first, second]). */
const HexFig: React.FC<{ h: Hex; hot?: [number, number][]; blink?: number; mo?: number[]; dots?: number[]; off?: Partial<Record<K, Pt>>; under?: React.ReactNode; children?: React.ReactNode }> = ({ h, hot = [], blink = 0, mo = [1, 1, 1], dots = [], off = {}, under, children }) => (
  <g>
    {under}
    <polygon points={KS.map((k) => h[k].join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {PAIRS.map((p, i) =>
      p.s.map(([a, b], j) => {
        const o = hot[i]?.[j] ?? 0;
        return (
          <g key={`${i}${j}`}>
            <Seg a={h[a]} b={h[b]} color={p.c} w={13} o={o} />
            <g opacity={mo[i]}>
              <Marks a={h[a]} b={h[b]} n={i + 1} color={o > 0.5 ? p.c : INK} k={Math.max(o, i === 0 ? blink : 0)} />
            </g>
          </g>
        );
      }),
    )}
    {children}
    {KS.map((k, i) => {
      const u = unit(MID, h[k]);
      const p = off[k] ?? [h[k][0] + u[0] * 46, h[k][1] + u[1] * 46];
      const d = dots[i] ?? 0;
      return (
        <g key={k}>
          <circle cx={h[k][0]} cy={h[k][1]} r={8 + 12 * d} fill={d > 0.05 ? VIO : INK} />
          <Lbl p={p} text={k} size={50 + 12 * d} />
        </g>
      );
    })}
  </g>
);

/** A copy of corner `from`: lifts to the middle, spins half a turn there, slides onto corner `to`. t = [lift, spin start, spin end, slide start, slide end] */
const Flip: React.FC<{ h: Hex; from: K; to: K; t: number[]; end: number; c1: string; c2: string; fill: string; heads?: number; dip?: number }> = ({ h, from, to, t, end, c1, c2, fill, heads = 1, dip = 0 }) => {
  const f = useCurrentFrame();
  if (f < t[0] || f >= end) return null;
  const o = 1 - ease(f, end - 8, 8);
  const lift = ease(f, t[0], Math.max(8, t[1] - t[0]));
  const m = lp(h[from], MID, lift);
  const slide = ease(f, t[3], t[4] - t[3]);
  // dip: pass under a label on the way in, over one on the way out
  const v = lp([m[0], m[1] + dip * (Math.sin(Math.PI * lift) - Math.sin(Math.PI * slide))], h[to], slide);
  const r = ease(f, t[1], t[2] - t[1]) * 180;
  const u1 = unit(h[from], h[nxt(from)]), u2 = unit(h[from], h[nxt(from, -1)]);
  const e = (u: Pt, d: number): Pt => [v[0] + u[0] * d, v[1] + u[1] * d];
  const g0 = ease(f, t[1], 8) * (1 - ease(f, t[3], 10)); // dashed: how it pointed before the spin
  return (
    <g opacity={o}>
      <Seg a={v} b={e(u1, 106)} color={MUTED} w={6} dash o={g0} />
      <Seg a={v} b={e(u2, 106)} color={MUTED} w={6} dash o={g0} />
      <g transform={`rotate(${r} ${v[0]} ${v[1]})`}>
        <polygon points={`${v} ${e(u1, 78)} ${e(u2, 78)}`} fill={fill} opacity={0.22} />
        <Seg a={v} b={e(u1, 80)} color={c1} w={15} />
        <Seg a={v} b={e(u2, 80)} color={c2} w={15} />
        <Head a={v} p={e(u1, 108)} color={c1} s={32} o={heads} />
        <Head a={v} p={e(u2, 108)} color={c2} s={32} o={heads} />
        <circle cx={v[0]} cy={v[1]} r={12} fill={INK} />
      </g>
    </g>
  );
};

// ---------- HTML helpers ----------
type Part = [React.ReactNode, number, string?];
/** One row; every part comes in on its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; end?: number }> = ({ x = RX, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map(([n, s, c = INK], i) => (
        <span key={i} style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, color: c, fontSize: 48, fontWeight: 800 }}>
          {typeof n === 'string' ? <Tex tex={n} size={size} color={c} /> : n}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x = RX, y, start, end, color, size = 52, solid = false, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 92, boxSizing: 'border-box', background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '0 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x?: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; size?: number; children?: React.ReactNode }> = ({ x = RX, y, w = 850, h, start, end, color, size = 50, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, padding: '20px 34px', boxSizing: 'border-box', borderLeft: color ? `14px solid ${color}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, start), opacity: ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1) }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Mk: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const p = ease(useCurrentFrame(), on, 14);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, whiteSpace: 'nowrap' }}>{children}</span>;
};
const NEVER = 1e9;
const QCard: React.FC<{ start?: number; m?: number[] }> = ({ start = -30, m = [NEVER, NEVER, NEVER, NEVER] }) => {
  const z = 48;
  return (
    <Card x={980} y={124} w={900} start={start} size={z}>
      <div style={{ fontWeight: 700, whiteSpace: 'nowrap', lineHeight: 1.42 }}>
        <div>In hexagon <Tex tex="ABCDEF" size={z} />, <Mk on={m[0]} bg="rgba(12,194,129,0.22)"><Tex tex="AB \parallel DE" size={z} />,</Mk></div>
        <div><Mk on={m[1]} bg="rgba(60,131,246,0.2)"><Tex tex="BC \parallel EF" size={z} />,</Mk> and <Mk on={m[2]} bg="rgba(245,159,10,0.25)"><Tex tex="CD \parallel FA" size={z} />.</Mk></div>
        <div><Mk on={m[3]} bg={C.violetSoft}>What is the value of <Tex tex="x" size={z} />?</Mk></div>
      </div>
    </Card>
  );
};
const VALS = [104, 112, 118, 120, 138];
/** The five choices, stacked at the left of the right panel. */
const Choices: React.FC<{ start?: number; pulseAt?: number }> = ({ start = -30, pulseAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const on = pulse(f, pulseAt + 4 * i, 24);
        return (
          <div key={v} style={{ position: 'absolute', left: RX, top: 396 + 86 * i, width: 236, height: 74, boxSizing: 'border-box', background: C.card, borderRadius: 20, padding: '0 26px', display: 'flex', alignItems: 'center', gap: 24, fontSize: 54, fontWeight: 800, boxShadow: on > 0 ? `0 0 0 ${6 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start + 2 * i, 10) }}>
            <span style={{ color: MUTED, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </>
  );
};
const Note: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <div style={{ position: 'absolute', left: 280, top: 782, width: 500, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, lineHeight: 1.2, fontWeight: 700, color: glow > 0 ? AMB : MUTED, transform: `scale(${1 + 0.06 * glow})` }}>Not drawn to scale</div>
);
const PCHIP = ['AB \\parallel DE', 'BC \\parallel EF', 'CD \\parallel FA'];
const PairChips: React.FC<{ starts: number[]; end?: number }> = ({ starts, end }) => (
  <>
    {PCHIP.map((t, i) => (
      <Chip key={t} x={1400} y={396 + 110 * i} start={starts[i]} end={end} color={PAIRS[i].c}>
        <Tex tex={t} size={56} />
      </Chip>
    ))}
  </>
);
const Givens: React.FC<{ h: Hex; o?: number; ta?: number; tb?: number; pa?: number; pb?: number }> = ({ h, o = 1, ta = 1, tb = 1, pa = 0, pb = 0 }) => (
  <>
    <Ang h={h} k="A" color={GRN} o={o} text="104°" to={ta} p={pa} />
    <Ang h={h} k="B" color={BLU} o={o} text="138°" to={tb} p={pb} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tc = wf(scene, 0, 'corners');
  const t2 = wf(scene, 0, 'two');
  const tx = wf(scene, 0, 'is that');
  return (
    <Stage>
      <g transform="translate(960 490) scale(1.12) translate(-530 -475)">
        <HexFig h={F1} dots={KS.map((_, i) => pulse(f, tc + 4 * i, 18))}>
          <Ang h={F1} k="A" color={GRN} o={ease(f, t2, 8)} text="104°" p={pulse(f, t2, 30)} />
          <Ang h={F1} k="B" color={BLU} o={ease(f, t2 + 8, 8)} text="138°" p={pulse(f, t2 + 8, 30)} />
          <Ang h={F1} k="F" color={VIO} o={ease(f, tx - 14, 8)} text="x°" p={pulse(f, tx - 14, 36)} />
        </HexFig>
      </g>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t: [number, number][] = [
    [wf(scene, 2, 'a b'), wf(scene, 2, 'd e')],
    [wf(scene, 2, 'b c'), wf(scene, 2, 'e f')],
    [wf(scene, 2, 'c d'), wf(scene, 2, 'f a')],
  ];
  const stop = [t[1][0], t[2][0], L(scene, 3) + 36];
  const all = pulse(f, wf(scene, 1, 'opposite'), 60);
  const ta = wf(scene, 3, 'one hundred four');
  const tb = wf(scene, 3, 'one hundred thirty eight');
  const tx = wf(scene, 4, 'x');
  return (
    <>
      <Stage>
        <HexFig h={F1} hot={t.map(([a, b], i) => [Math.max(all, win(f, a, stop[i])), Math.max(all, win(f, b, stop[i]))])}>
          <Ang h={F1} k="A" color={GRN} o={ease(f, wf(scene, 3, 'a'), 8)} text="104°" to={ease(f, ta, 8)} p={pulse(f, ta)} />
          <Ang h={F1} k="B" color={BLU} o={ease(f, wf(scene, 3, 'b'), 8)} text="138°" to={ease(f, tb, 8)} p={pulse(f, tb)} />
          <Ang h={F1} k="F" color={VIO} text="x°" p={Math.max(pulse(f, tx, 34), pulse(f, wf(scene, 4, 'f'), 34))} />
        </HexFig>
      </Stage>
      <Note />
      <QCard start={0} m={[t[0][0], t[1][0], t[2][0], wf(scene, 4, 'what')]} />
      <Choices start={4} pulseAt={wf(scene, 4, 'here')} />
      <PairChips starts={t.map((p) => p[1])} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const goal = wf(scene, 1, 'the angle');
  const bl = Math.max(pulse(f, wf(scene, 0, 'arrows'), 30), pulse(f, wf(scene, 0, 'two', 1), 40));
  const hot = win(f, wf(scene, 0, 'two'), L(scene, 1));
  return (
    <>
      <Stage>
        <HexFig h={F1} blink={bl} hot={[[hot, hot]]}>
          <Givens h={F1} />
          <Ang h={F1} k="F" color={VIO} text="x°" p={pulse(f, goal, 50)} />
        </HexFig>
      </Stage>
      <Note glow={pulse(f, wf(scene, 1, 'not drawn'), 50)} />
      <QCard />
      <Choices />
      <PairChips starts={[-30, -30, -30]} />
      <Chip x={1330} y={736} start={goal} color={VIO} solid>
        <span>Goal: angle F = ?</span>
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <HexFig h={F1}>
        <Givens h={F1} />
        <Ang h={F1} k="F" color={VIO} text="x°" />
      </HexFig>
    </Stage>
    <Note />
    <QCard />
    <Choices />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.84)', transformOrigin: '1600px 600px' }}>
      <Countdown scene={scene} seconds={5} x={1600} y={606} tick={TICK} />
    </div>
  </>
);

const SolFlip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = lerpHex(F1, F2, ease(f, 4, 30));
  const at = (i: number, k: number) => L(scene, i) + k;
  const tA = wf(scene, 0, 'corner a'), tD = wf(scene, 0, 'corner d');
  // "A F" and "D C": words.json is off, times read from the waveform (brief.md)
  const sAB = wf(scene, 1, 'a b') + 10, sAF = wf(scene, 1, 'and') + 6, sDE = wf(scene, 1, 'd e') + 9, sDC = wf(scene, 1, 'and', 1);
  const pAB = wf(scene, 2, 'a b'), pDE = wf(scene, 2, 'd e'), pAF = wf(scene, 2, 'a f'), pDC = wf(scene, 2, 'd c');
  const legEnd = at(4, -12);
  const spin = wf(scene, 3, 'spin'), fits = wf(scene, 3, 'fits');
  const t104 = wf(scene, 4, 'one hundred four'), t138 = wf(scene, 5, 'one hundred thirty eight');
  const eAt = wf(scene, 5, 'angle e'), xAt = wf(scene, 6, 'x');
  const leg = (v: K, to: K, s: number, p: number, c: string) => (
    <>
      <Seg a={h[v]} b={along(h[v], h[to], 112)} color={c} w={17 + 9 * pulse(f, p, 40)} o={win(f, s, legEnd)} />
    </>
  );
  return (
    <>
      <Stage>
        <HexFig h={h} dots={KS.map((k) => (k === 'A' ? pulse(f, tA, 40) : k === 'D' ? pulse(f, tD, 60) : 0))}>
          {leg('A', 'B', sAB, pAB, GRN)}
          {leg('D', 'E', sDE, pDE, GRN)}
          {leg('A', 'F', sAF, pAF, AMB)}
          {leg('D', 'C', sDC, pDC, AMB)}
          <Givens h={h} ta={1 - win(f, at(3, -10), spin + 4)} tb={1 - win(f, at(5, -8), at(5, 8))} pa={pulse(f, wf(scene, 4, 'angle a'), 30)} pb={pulse(f, wf(scene, 5, 'angle b'), 30)} />
          <Ang h={h} k="F" color={VIO} text="x°" to={1 - win(f, at(5, 194), at(6, -2))} p={pulse(f, wf(scene, 6, 'angle f'), 30)} />
          <Ang h={h} k="D" color={GRN} o={ease(f, wf(scene, 4, 'angle d'), 8)} text="104°" to={ease(f, t104, 8)} p={pulse(f, t104, 34)} />
          <Ang h={h} k="E" color={BLU} o={ease(f, eAt, 8)} text="138°" to={ease(f, t138, 8)} p={pulse(f, t138, 34)} />
          <Ang h={h} k="C" color={VIO} o={ease(f, wf(scene, 6, 'angle c'), 8)} text="x°" to={ease(f, xAt, 8)} p={pulse(f, xAt, 34)} />
          <Flip h={h} from="A" to="D" t={[at(3, -8), spin + 6, spin + 70, fits - 4, fits + 28]} end={at(4, 26)} c1={GRN} c2={AMB} fill={GRN} />
          <Flip h={h} from="B" to="E" t={[at(5, -6), at(5, 10), at(5, 48), at(5, 58), at(5, 84)]} end={at(5, 122)} c1={BLU} c2={GRN} fill={BLU} />
          <Flip h={h} from="F" to="C" t={[at(5, 196), at(6, 0), at(6, 34), at(6, 42), at(6, 66)]} end={at(6, 104)} c1={AMB} c2={BLU} fill={VIO} dip={45} />
        </HexFig>
      </Stage>
      <Chip y={130} start={wf(scene, 0, 'compare')} end={at(5, -4)} color={INK}>Corner A and corner D</Chip>
      <Chip y={130} start={at(5, 2)} color={INK}>Same half turn, other pairs</Chip>
      <Eq y={260} size={58} end={at(5, -4)} parts={[[<b key="a">Corner A:</b>, wf(scene, 1, 'corner a')], ['AB', sAB, GRN], [<span key="b">and</span>, sAF - 6], ['AF', sAF, AMB]]} />
      <Eq y={350} size={58} end={at(5, -4)} parts={[[<b key="a">Corner D:</b>, wf(scene, 1, 'corner d')], ['DE', sDE, GRN], [<span key="b">and</span>, sDC - 2], ['DC', sDC + 2, AMB]]} />
      <Eq y={470} size={58} end={at(5, -4)} parts={[['AB \\parallel DE', pDE, GRN], ['AF \\parallel DC', pDC, AMB]].map(([n, s, c], i) => [<span key={i} style={{ marginRight: 50 }}><Tex tex={n as string} size={58} color={c as string} /></span>, s as number]) as Part[]} />
      <Chip y={590} start={spin} end={at(5, -4)} color={VIO}>Spin half a turn</Chip>
      <Chip x={RX + 500} y={590} start={fits + 20} end={at(5, -4)} color={VIO} solid>It fits!</Chip>
      <Eq y={720} size={62} end={at(5, -4)} parts={[['\\angle D = \\angle A', wf(scene, 4, 'angle d'), GRN], ['= 104^\\circ', t104, GRN]]} />
      <Eq y={270} size={64} parts={[['\\angle D = \\angle A = 104^\\circ', at(5, 4), GRN]]} />
      <Eq y={400} size={64} parts={[['\\angle E = \\angle B', eAt, BLU], ['= 138^\\circ', t138, BLU]]} />
      <Eq y={530} size={64} parts={[['\\angle C = \\angle F', wf(scene, 6, 'angle c'), VIO], ['= x^\\circ', xAt, VIO]]} />
    </>
  );
};

const TRI: [K, K, K][] = [['A', 'B', 'C'], ['A', 'C', 'D'], ['A', 'D', 'E'], ['A', 'E', 'F']];
const TCOL = [GRN, C.amber, BLU, VIO];
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = F2;
  const draw = wf(scene, 0, 'draw');
  const tk = [wf(scene, 0, 'c'), wf(scene, 0, 'd'), wf(scene, 0, 'e')];
  const t4 = wf(scene, 1, 'four');
  const back = L(scene, 3);
  const dia = 1 - ease(f, back, 12);
  const lab = 1 - win(f, draw, back + 4);
  const pr = [0, 1, 2].map((i) => pulse(f, wf(scene, 3, 'three') + 14 * i, 40));
  const one = [0, 1, 2].map((i) => pulse(f, wf(scene, 3, 'one angle') + 14 * i, 40));
  const rev = wf(scene, 6, 'one hundred eighteen');
  const found = f >= rev;
  const xc = found ? OK : VIO;
  const xt = found ? '118°' : 'x°';
  const six = pulse(f, wf(scene, 0, 'all six'), 50) + pulse(f, wf(scene, 2, 'all six'), 50);
  const end = lineEnd(scene, 6);
  const a3 = (w: string, n = 0) => wf(scene, 4, w, n);
  return (
    <>
      <Confetti x={1660} y={740} start={end} seed={7} />
      <Stage>
        <HexFig
          h={h}
          under={TRI.map((t, i) => <polygon key={i} points={t.map((k) => h[k].join(',')).join(' ')} fill={TCOL[i]} opacity={0.24 * ease(f, t4 - 6 + 7 * i, 10) * dia} />)}
        >
          {(['C', 'D', 'E'] as K[]).map((k, i) => {
            const p = ease(f, tk[i] - 4, 14);
            return p > 0 && <Seg key={k} a={h.A} b={lp(h.A, h[k], p)} color={INK} w={6} o={dia} />;
          })}
          <Ang h={h} k="A" color={GRN} text="104°" o={lab} p={Math.max(six, pr[0], one[0], pulse(f, a3('one hundred four')))} />
          <Ang h={h} k="D" color={GRN} text="104°" o={lab} p={Math.max(six, pr[0])} />
          <Ang h={h} k="B" color={BLU} text="138°" o={lab} p={Math.max(six, pr[1], one[1], pulse(f, a3('one hundred thirty eight')))} />
          <Ang h={h} k="E" color={BLU} text="138°" o={lab} p={Math.max(six, pr[1])} />
          <Ang h={h} k="F" color={xc} text={xt} o={lab} p={Math.max(six, pr[2], one[2], pulse(f, a3('x')), pulse(f, rev, 40))} />
          <Ang h={h} k="C" color={xc} text={xt} o={lab} p={Math.max(six, pr[2], pulse(f, rev, 40))} />
          {TRI.map((t, i) => {
            const c: Pt = [(h[t[0]][0] + h[t[1]][0] + h[t[2]][0]) / 3, (h[t[0]][1] + h[t[1]][1] + h[t[2]][1]) / 3];
            return <Lbl key={i} p={[c[0] + [30, 40, 20, -14][i], c[1] + [10, 0, -30, -14][i]]} text={String(i + 1)} size={60} o={ease(f, t4 + 7 * i, 8) * dia} />;
          })}
        </HexFig>
      </Stage>
      <Chip y={122} start={6} end={L(scene, 2) - 8} color={INK}>All six angles: total = ?</Chip>
      <Eq y={250} end={L(scene, 3) - 10} parts={[[<b key="t">4 triangles</b>, t4]]} />
      <Eq y={340} end={L(scene, 3) - 10} parts={[[<b key="t">each one:</b>, wf(scene, 1, 'each')], ['180', wf(scene, 1, 'one hundred eighty')]]} />
      <Eq y={130} parts={[['4', wf(scene, 2, 'four')], ['\\times\\ 180', wf(scene, 2, 'one hundred eighty')], ['= 720', wf(scene, 2, 'seven hundred twenty')], [<span key="t" style={{ marginLeft: 16 }}>all six angles</span>, wf(scene, 2, 'all six'), MUTED]]} />
      <Eq y={245} parts={[['720 \\div 2', wf(scene, 3, 'half')], ['= 360', wf(scene, 3, 'three hundred sixty')], [<span key="t" style={{ marginLeft: 16 }}>one of each pair</span>, wf(scene, 3, 'three hundred sixty') + 16, MUTED]]} />
      <Eq y={375} parts={[['104', a3('one hundred four'), GRN], ['+\\ 138', a3('plus'), BLU], ['+\\ x', a3('plus x'), VIO], ['= 360', a3('equals')]]} />
      <Eq y={490} parts={[['104 + 138', wf(scene, 5, 'first two')], ['= 242', wf(scene, 5, 'two hundred forty two')]]} />
      <Eq y={605} parts={[['x = 360 - 242', wf(scene, 5, 'three hundred sixty'), VIO]]} />
      <Chip y={730} start={rev} color={OK} size={64} solid>x = 118</Chip>
      <Chip x={RX + 330} y={730} start={wf(scene, 6, 'choice')} color={OK} size={64}>Choice C ✓</Chip>
      <Chime at={end} />
    </>
  );
};

/** Turn at corner k: the old direction dashed past the corner, and the arc from it to the next side. */
const Turn: React.FC<{ h: Hex; k: K; o: number; text: string; to: number; p?: number; lr: number; la?: number }> = ({ h, k, o, text, to, p = 0, lr, la }) => {
  if (o <= 0) return null;
  const prev = h[nxt(k, -1)];
  const len = Math.hypot(h[k][0] - prev[0], h[k][1] - prev[1]);
  const ext = along(prev, h[k], len + 96 * o);
  return (
    <g opacity={o}>
      <Seg a={h[k]} b={ext} color={AMB} w={7} dash />
      <Arc v={h[k]} a={ext} b={h[nxt(k)]} color={AMB} r={56 + 8 * p} lr={lr} la={la} text={text} to={to} w={8 + 4 * p} fill={0.3} />
    </g>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = F2;
  const path: K[] = ['E', 'F', 'A', 'B', 'C'];
  const tp = [wf(scene, 0, 'e'), wf(scene, 0, 'f'), wf(scene, 0, 'a', 1), wf(scene, 0, 'b'), wf(scene, 0, 'c')];
  const last = [0, 1, 2, 3].map((i) => ease(f, tp[i] + 2, tp[i + 1] - tp[i] - 2));
  const leg = last[3] > 0 ? 3 : last[2] > 0 ? 2 : last[1] > 0 ? 1 : 0;
  const pos = lp(h[path[leg]], h[path[leg + 1]], last[leg]);
  const walk = win(f, tp[0] - 14, L(scene, 1));
  const tT = wf(scene, 1, 'you turn');
  const t76 = wf(scene, 2, 'seventy six'), t42 = wf(scene, 3, 'forty two');
  const eEF = wf(scene, 4, 'e f'), eBC = wf(scene, 4, 'b c'), opp = wf(scene, 4, 'opposite');
  const t3 = [wf(scene, 5, 'f'), wf(scene, 5, 'a and'), wf(scene, 5, 'b')];
  const t180 = wf(scene, 5, 'one hundred eighty');
  const t62 = wf(scene, 6, 'sixty two');
  const t118 = wf(scene, 7, 'one hundred eighteen');
  const done = f >= t118;
  const tO = ease(f, tT, 12);
  const hotEF = win(f, eEF, L(scene, 5)), hotBC = win(f, eBC, L(scene, 5));
  const az = 1 - ease(f, L(scene, 6) - 6, 8); // arrows zone
  const inside = pulse(f, wf(scene, 1, 'inside'), 40);
  const card = wf(scene, 8, 'when', 1);
  return (
    <>
      <Stage>
        <HexFig h={h} mo={[1, 1 - Math.max(walk, hotEF, hotBC), 1 - walk]} off={{ F: [112, 394], A: [196, 772], B: [716, 778] }}>
          {[0, 1, 2, 3].map((i) => <Seg key={i} a={h[path[i]]} b={lp(h[path[i]], h[path[i + 1]], last[i])} color={VIO} w={15} o={last[i] > 0 ? walk * 0.7 : 0} />)}
          <Seg a={h.E} b={along(h.E, h.F, 240)} color={VIO} w={15} o={hotEF} />
          <Head a={h.E} p={along(h.E, h.F, 262)} color={VIO} s={46} o={hotEF} />
          <Seg a={h.B} b={along(h.B, h.C, 240)} color={VIO} w={15} o={hotBC} />
          <Head a={h.B} p={along(h.B, h.C, 262)} color={VIO} s={46} o={hotBC} />
          <Givens h={h} pa={Math.max(inside, pulse(f, wf(scene, 2, 'one hundred four')))} pb={Math.max(inside, pulse(f, wf(scene, 3, 'one hundred thirty eight')))} />
          <Ang h={h} k="F" color={done ? OK : VIO} text={done ? '118°' : 'x°'} p={Math.max(inside, pulse(f, t118, 40))} />
          <Turn h={h} k="A" o={tO} text="76°" to={ease(f, t76, 8)} lr={118} p={Math.max(pulse(f, tT, 36), pulse(f, t76), pulse(f, t3[1]))} />
          <Turn h={h} k="B" o={tO} text="42°" to={ease(f, t42, 8)} lr={166} la={0.14} p={Math.max(pulse(f, tT, 36), pulse(f, t42), pulse(f, t3[2]))} />
          <Turn h={h} k="F" o={tO} text="62°" to={ease(f, t62, 8)} lr={118} p={Math.max(pulse(f, tT, 36), pulse(f, t62), pulse(f, t3[0]))} />
          <circle cx={pos[0]} cy={pos[1]} r={24} fill={VIO} stroke="#fff" strokeWidth={6} opacity={walk} />
        </HexFig>
        <g opacity={az}>
          <Seg a={[1300, 560]} b={along([1300, 560], [1300 - 212, 560 + 191], 200)} color={VIO} w={15} o={ease(f, eEF, 8)} />
          <Head a={[1300, 560]} p={along([1300, 560], [1300 - 212, 560 + 191], 228)} color={VIO} s={48} o={ease(f, eEF, 8)} />
          <Lbl p={[1120, 590]} text="E → F" color={VIO} size={54} o={ease(f, eEF, 8)} />
          <Seg a={[1260, 740]} b={along([1260, 740], [1260 + 212, 740 - 191], 200)} color={VIO} w={15} o={ease(f, eBC, 8)} />
          <Head a={[1260, 740]} p={along([1260, 740], [1260 + 212, 740 - 191], 228)} color={VIO} s={48} o={ease(f, eBC, 8)} />
          <Lbl p={[1450, 716]} text="B → C" color={VIO} size={54} o={ease(f, eBC, 8)} />
          <Lbl p={[1690, 570]} text="parallel, but" size={54} o={ease(f, eBC, 8)} />
          <Lbl p={[1690, 640]} text="opposite!" color={AMB} size={60} o={ease(f, opp, 8)} />
        </g>
      </Stage>
      <Chip y={122} start={6} end={wf(scene, 1, 'the turn') - 6} color={VIO}>Walk: E → F → A → B → C</Chip>
      <Eq y={122} end={card - 6} parts={[[<b key="t" style={{ color: AMB }}>turn</b>, wf(scene, 1, 'the turn')], [<b key="t">+ inside angle</b>, wf(scene, 1, 'inside')], ['= 180', wf(scene, 1, 'one hundred eighty')]]} />
      <Eq y={222} end={card - 6} parts={[[<b key="t">At A:</b>, wf(scene, 2, 'at a')], ['180', wf(scene, 2, 'one hundred eighty')], ['-\\ 104', wf(scene, 2, 'minus')], ['= 76', t76, AMB]]} />
      <Eq y={322} end={card - 6} parts={[[<b key="t">At B:</b>, wf(scene, 3, 'at b')], ['180', wf(scene, 3, 'one hundred eighty')], ['-\\ 138', wf(scene, 3, 'minus')], ['= 42', t42, AMB]]} />
      <Eq y={426} end={card - 6} parts={[[<b key="t">Turns at</b>, wf(scene, 5, 'three turns')], [<b key="f">F, </b>, t3[0]], [<b key="a">A, </b>, t3[1]], [<b key="b">B:</b>, t3[2]], ['180', t180, AMB], [<b key="h">in all</b>, t180 + 8]]} />
      <Eq y={530} end={card - 6} parts={[['76', wf(scene, 6, 'seventy six')], ['+\\ 42', wf(scene, 6, 'plus')], ['= 118', wf(scene, 6, 'one hundred eighteen')]]} />
      <Eq y={630} end={card - 6} parts={[[<b key="t">Turn at F:</b>, wf(scene, 6, 'that leaves')], ['180 - 118', wf(scene, 6, 'that leaves')], ['= 62', t62, AMB]]} />
      <Eq y={740} end={card - 6} size={66} parts={[['x = 180', wf(scene, 7, 'one hundred eighty'), VIO], ['-\\ 62', wf(scene, 7, 'minus'), VIO], ['= 118', t118, OK], [<span key="c" style={{ color: OK, fontSize: 62 }}>✓</span>, wf(scene, 7, 'again')]]} />
      <Chime at={lineEnd(scene, 7)} />
      <Card y={300} start={card} color={AMB} size={58}>
        <div>Corners one after another?</div>
        <div style={{ color: AMB }}>Take a walk, add the turns!</div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = F2;
  const T = [L(scene, 0), L(scene, 1) - 4, L(scene, 2) - 4, L(scene, 4) - 4, NEVER];
  const said = [wf(scene, 0, 'one hundred four'), wf(scene, 1, 'one hundred thirty eight'), wf(scene, 2, 'one hundred twenty'), wf(scene, 4, 'one hundred twelve')];
  const cur = f < T[1] ? 0 : f < T[2] ? 1 : f < T[3] ? 2 : 3;
  const heads = [['A', 104], ['E', 138], ['D', 120], ['B', 112]] as const;
  const X = RX + 48;
  const first = [wf(scene, 0, 'at a'), wf(scene, 1, 'at b'), wf(scene, 2, 'what'), wf(scene, 4, 'too small')];
  const eq6 = win(f, wf(scene, 2, 'six equal'), L(scene, 3) - 4);
  const neq = Math.max(pulse(f, wf(scene, 3, 'two angles'), 34), pulse(f, wf(scene, 3, "aren't"), 40));
  const bad = f >= said[3];
  const pf = Math.max(pulse(f, wf(scene, 0, 'f'), 40), pulse(f, wf(scene, 0, 'c'), 40));
  const w0 = (p: string, n = 0) => wf(scene, 0, p, n);
  const w1 = (p: string, n = 0) => wf(scene, 1, p, n);
  return (
    <>
      <Stage>
        <HexFig h={h}>
          <Ang h={h} k="A" color={GRN} text="104°" p={Math.max(pulse(f, w0('at a'), 34), neq, eq6 * 0.8)} />
          <Ang h={h} k="D" color={GRN} text="104°" p={Math.max(pulse(f, w0('at d'), 34), eq6 * 0.8)} />
          <Ang h={h} k="B" color={BLU} text="138°" p={Math.max(pulse(f, w1('at b'), 34), neq, eq6 * 0.8)} />
          <Ang h={h} k="E" color={BLU} text="138°" p={Math.max(pulse(f, w1('at e'), 34), eq6 * 0.8)} />
          <Ang h={h} k="F" color={bad ? RED : VIO} text={bad ? '112°' : 'x°'} p={Math.max(pf, eq6 * 0.8, pulse(f, said[3], 36))} />
          <Ang h={h} k="C" color={bad ? RED : VIO} text={bad ? '112°' : 'x°'} p={Math.max(pf, eq6 * 0.8, pulse(f, said[3], 36))} />
        </HexFig>
      </Stage>
      <Card y={130} h={560} start={-30} color={RED} />
      <div style={{ position: 'absolute', left: X, top: 156, display: 'flex', gap: 24, alignItems: 'center', fontSize: 62, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        <span>Choice {heads[cur][0]}</span>
        <span style={{ opacity: ease(f, said[cur], 8) }}>= {heads[cur][1]} ✗</span>
      </div>
      <div style={{ position: 'absolute', left: X, top: 290, fontSize: 52, fontWeight: 800, color: MUTED, opacity: 1 - ease(f, first[cur] - 8, 8) }}>Could x be this?</div>
      <Eq x={X} y={290} end={T[1] - 10} parts={[['\\angle A', w0('at a'), GRN], ['= \\angle D', w0('at d'), GRN], ['= 104^\\circ', w0('at d') + 8, GRN]]} />
      <Eq x={X} y={410} end={T[1] - 10} parts={[['\\angle F = \\angle C', w0('corner'), VIO]]} />
      <Eq x={X} y={530} end={T[1] - 10} parts={[[<b key="t">F matches C, not D</b>, w0('that matches')]]} />
      <Eq x={X} y={290} end={T[2] - 10} parts={[['\\angle B', w1('at b'), BLU], ['= \\angle E', w1('at e'), BLU], ['= 138^\\circ', w1('at e') + 8, BLU]]} />
      <Eq x={X} y={410} end={T[2] - 10} parts={[[<b key="t">F is in a different pair</b>, w1('at e')]]} />
      <Eq x={X} y={280} end={T[3] - 10} parts={[[<b key="t">If all six were equal:</b>, wf(scene, 2, 'what')]]} />
      <Eq x={X} y={380} end={T[3] - 10} parts={[['720', wf(scene, 2, 'seven hundred twenty')], ['\\div\\ 6', wf(scene, 2, 'six')], ['= 120', wf(scene, 2, 'equal')]]} />
      <Eq x={X} y={490} end={T[3] - 10} parts={[['104 \\ne 138', wf(scene, 3, "aren't")]]} />
      <Eq x={X} y={600} end={T[3] - 10} parts={[[<b key="t">So no equal split</b>, wf(scene, 3, 'so')]]} />
      <Eq x={X} y={290} parts={[[<b key="t">Too small</b>, wf(scene, 4, 'too small')]]} />
      <Eq x={X} y={400} parts={[['2 \\times (104 + 138 + 112)', wf(scene, 4, 'all six')]]} />
      <Eq x={X} y={510} parts={[['= 708', wf(scene, 4, 'seven hundred eight')], [<b key="t" style={{ color: RED, marginLeft: 24 }}>not 720</b>, wf(scene, 4, 'not')]]} />
    </>
  );
};

const VCard: React.FC<{ s: number[] }> = ({ s }) => {
  const f = useCurrentFrame();
  const z = 52;
  return (
    <Card y={130} h={290} start={-30} size={z}>
      <div>Opposite sides are parallel.</div>
      <div style={{ whiteSpace: 'nowrap' }}>
        <span style={{ opacity: ease(f, s[0], 8) }}><Tex tex="\angle C = 98^\circ" size={58} color={VIO} /></span>
        <span style={{ opacity: ease(f, s[1], 8), marginLeft: 60 }}><Tex tex="\angle D = 115^\circ" size={58} color={GRN} /></span>
      </div>
      <div style={{ opacity: ease(f, s[2], 8), marginTop: 10 }}>What is the angle at B?</div>
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t98 = wf(scene, 1, 'ninety eight'), t115 = wf(scene, 1, 'one hundred fifteen'), tq = wf(scene, 1, 'what');
  const tb = wf(scene, 1, 'b');
  const par = [0, 1, 2].map((i): [number, number] => { const p = win(f, wf(scene, 0, 'opposite') + 10 * i, L(scene, 1)); return [p, p]; });
  return (
    <>
      <Stage>
        <HexFig h={F3} hot={par}>
          <Ang h={F3} k="C" color={VIO} o={ease(f, wf(scene, 1, 'c'), 8)} text="98°" to={ease(f, t98, 8)} p={pulse(f, t98)} />
          <Ang h={F3} k="D" color={GRN} o={ease(f, wf(scene, 1, 'd'), 8)} text="115°" to={ease(f, t115, 8)} p={pulse(f, t115)} />
          <Ang h={F3} k="B" color={BLU} o={ease(f, tq, 8)} text="?" p={pulse(f, tb - 8, 36)} />
        </HexFig>
      </Stage>
      <Note />
      <VCard s={[t98, t115, tq]} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <HexFig h={F3}>
        <Ang h={F3} k="C" color={VIO} text="98°" />
        <Ang h={F3} k="D" color={GRN} text="115°" />
        <Ang h={F3} k="B" color={BLU} text="?" />
      </HexFig>
    </Stage>
    <Note />
    <VCard s={[-30, -30, -30]} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '1445px 676px' }}>
      <Countdown scene={scene} seconds={5} x={1445} y={682} tick={TICK} />
    </div>
  </>
);
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = lerpHex(F3, F4, ease(f, 4, 30));
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const rev = w(2, 'one hundred forty seven');
  const end = lineEnd(scene, 2);
  const found = f >= rev;
  const pB = pulse(f, w(0, 'b'), 34), pC = pulse(f, w(0, 'c'), 34), pD = pulse(f, w(0, 'd'), 34);
  // the three pairs, one after another
  const pr = [0, 1, 2].map((i) => win(f, w(0, 'three') + 12 * i, L(scene, 1) + 20));
  return (
    <>
      <Confetti x={1660} y={680} start={end} seed={11} />
      <Stage>
        <HexFig h={h}>
          <Ang h={h} k="E" color={BLU} o={pr[0] * 0.6} />
          <Ang h={h} k="F" color={VIO} o={pr[1] * 0.6} />
          <Ang h={h} k="A" color={GRN} o={pr[2] * 0.6} />
          <Ang h={h} k="C" color={VIO} text="98°" p={Math.max(pC, pulse(f, w(1, 'ninety eight')))} />
          <Ang h={h} k="D" color={GRN} text="115°" p={Math.max(pD, pulse(f, w(1, 'one hundred fifteen')))} />
          <Ang h={h} k="B" color={found ? OK : BLU} text={found ? '147°' : '?'} p={Math.max(pB, pulse(f, w(1, 'at b'), 34), pulse(f, rev, 40))} />
        </HexFig>
      </Stage>
      <Chip y={130} start={2} color={INK}>B, C, D: three different pairs</Chip>
      <Eq y={270} size={62} parts={[['\\angle B + \\angle C + \\angle D', w(0, 'their angles')], ['= 360^\\circ', w(0, 'three hundred sixty')]]} />
      <Eq y={400} size={62} parts={[['98', w(1, 'ninety eight'), VIO], ['+\\ 115', w(1, 'plus'), GRN], ['= 213', w(1, 'two hundred thirteen')]]} />
      <Eq y={530} size={62} parts={[['\\angle B = 360^\\circ - 213^\\circ', w(1, 'take'), BLU]]} />
      <Chip y={670} start={rev} color={OK} size={64} solid>Angle B = 147°</Chip>
      <Chime at={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const par = [0, 1, 2].map((i): [number, number] => { const p = win(f, w(0, 'opposite') + 10 * i, w(0, 'its')); return [p, p]; });
  const m = w(0, 'its');
  const pr = [0, 1, 2].map((i) => pulse(f, m + 12 * i, 44));
  const three = w(1, 'three corners');
  const dim = 1 - 0.75 * ease(f, three, 10);
  const row = [0, 1, 2].map((i) => pulse(f, three + 8 * i, 44));
  return (
    <>
      <Stage>
        <HexFig h={F2} hot={par}>
          <Ang h={F2} k="A" color={GRN} p={Math.max(pr[0], row[0])} />
          <Ang h={F2} k="B" color={BLU} p={Math.max(pr[1], row[1])} />
          <Ang h={F2} k="C" color={VIO} p={Math.max(pr[2], row[2])} />
          <Ang h={F2} k="D" color={GRN} o={dim} p={pr[0]} />
          <Ang h={F2} k="E" color={BLU} o={dim} p={pr[1]} />
          <Ang h={F2} k="F" color={VIO} o={dim} p={pr[2]} />
        </HexFig>
      </Stage>
      <Card y={150} start={2} color={GRN} size={54}>
        <div>Opposite sides parallel</div>
        <div style={{ color: GRN, opacity: ease(f, m, 10) }}>→ opposite angles match</div>
      </Card>
      <Card y={370} start={w(1, 'so')} color={VIO} size={54}>
        <div>Three corners in a row</div>
        <div style={{ color: VIO, opacity: ease(f, w(1, 'half'), 10) }}>= half of 720 <span style={{ opacity: ease(f, w(1, 'three hundred sixty'), 10) }}>= 360</span></div>
      </Card>
      <Card y={590} start={w(2, 'look')} color={AMB} size={54}>
        <div>Pairs first, then add</div>
      </Card>
      <SignOff start={w(2, 'see you') + 4} text="Go find some matching pairs!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-flip': SolFlip,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the off-scale hexagon with the two given angles and a red x at F.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Enough to', <span key="s" style={{ color: RED }}>Solve?</span>]}>
    <svg viewBox="85 160 890 630" style={{ width: '100%', height: '100%' }}>
      <HexFig h={F1}>
        <Givens h={F1} pa={1} pb={1} />
        <Ang h={F1} k="F" color={RED} text="x°" p={1} />
      </HexFig>
    </svg>
  </ThumbFrame>
);
