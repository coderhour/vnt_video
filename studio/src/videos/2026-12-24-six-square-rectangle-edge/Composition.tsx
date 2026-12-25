import { Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-six-square-rectangle-edge';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); nth picks a repeat. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- geometry: the six squares as grid-line indices [x0, x1, y0, y1], y up ----------
type K = 'a' | 'b' | 'c' | 'd' | 'e' | 'f';
const KEYS: K[] = ['a', 'b', 'c', 'd', 'e', 'f'];
const SQ: Record<K, [number, number, number, number]> = {
  a: [0, 1, 0, 1],
  b: [1, 2, 0, 1],
  c: [0, 2, 1, 2],
  d: [2, 3, 0, 2],
  e: [0, 3, 2, 3],
  f: [3, 4, 0, 3],
};
type Lines = { x: number[]; y: number[] };
const TRUE: Lines = { x: [0, 1, 2, 5, 13], y: [0, 1, 3, 8] };
const OFF: Lines = { x: [0, 1.3, 2.6, 5.4, 13], y: [0, 1.3, 3.5, 8.1] }; // before the pauses: not to scale
const mix = (t: number): Lines => ({ x: OFF.x.map((v, i) => v + (TRUE.x[i] - v) * t), y: OFF.y.map((v, i) => v + (TRUE.y[i] - v) * t) });
type View = { ox: number; oy: number; u: number }; // oy = bottom edge in px
const MAIN: View = { ox: 150, oy: 750, u: 60 };
const PANEL = 1050;
const at_ = (v: View, x: number, y: number): Pt => [v.ox + x * v.u, v.oy - y * v.u];
const box = (l: Lines, k: K, v: View) => {
  const [x0, x1, y0, y1] = SQ[k];
  const p = at_(v, l.x[x0], l.y[y1]);
  const w = (l.x[x1] - l.x[x0]) * v.u;
  const h = (l.y[y1] - l.y[y0]) * v.u;
  return { x: p[0], y: p[1], w, h, c: [p[0] + w / 2, p[1] + h / 2] as Pt };
};
const COL: Record<K, string> = { a: C.amber, b: C.amber, c: C.blue, d: C.violet, e: C.primary, f: '#e0449b' };
const SIDE: Record<K, string> = { a: '1', b: '1', c: '2', d: '3', e: '5', f: '8' };
const ONES = { a: '1', b: '1' } as Partial<Record<K, string>>;
const UNKNOWN: Partial<Record<K, string>> = { a: '1', b: '1', c: '?', d: '?', e: '?', f: '?' };
const pls = (f: number, s: number, d = 24) => interpolate(f, [s, s + d / 2, s + d], [0, 1, 0], clamp);

// ---------- drawing ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; op?: number }> = ({ p, text, color = C.ink, size = 50, op = 1 }) =>
  op <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Fig: React.FC<{
  l: Lines;
  v?: View;
  keys?: K[];
  labels?: Partial<Record<K, string>>;
  lop?: Partial<Record<K, number>>;
  hi?: Partial<Record<K, number>>;
  op?: Partial<Record<K, number>>;
  prog?: number;
  stroke?: string;
  children?: React.ReactNode;
}> = ({ l, v = MAIN, keys = KEYS, labels = {}, lop = {}, hi = {}, op = {}, prog = 1, stroke = C.ink, children }) => (
  <g>
    {keys.map((k, i) => {
      const r = box(l, k, v);
      const p = Math.max(0, Math.min(1, prog * 2.2 - i * 0.24));
      if (p <= 0 || (op[k] ?? 1) <= 0) return null;
      const per = 2 * (r.w + r.h);
      return (
        <g key={k} opacity={op[k] ?? 1}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={C.card} opacity={Math.min(1, p * 2)} />
          {(hi[k] ?? 0) > 0 && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={COL[k]} opacity={0.5 * (hi[k] ?? 0)} />}
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={stroke} strokeWidth={5} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
        </g>
      );
    })}
    {children}
    {keys.map((k) => {
      const t = labels[k];
      if (t === undefined) return null;
      const r = box(l, k, v);
      return <Label key={k} p={r.c} text={t} color={t === '?' ? C.muted : C.ink} op={(lop[k] ?? 1) * (op[k] ?? 1) * (prog >= 0.95 ? 1 : 0)} />;
    })}
  </g>
);

const Seg: React.FC<{ a: Pt; b: Pt; color: string; op?: number; w?: number; v?: View }> = ({ a, b, color, op = 1, w = 13, v = MAIN }) => {
  if (op <= 0) return null;
  const p = at_(v, ...a);
  const q = at_(v, ...b);
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};

/** A bracket along a side, offset outwards (dir = outward unit vector in px), with a label. */
const Brace: React.FC<{ a: Pt; b: Pt; dir: Pt; color: string; op: number; text?: string; v?: View; ldx?: number; size?: number }> = ({ a, b, dir, color, op, text, v = MAIN, ldx = 0, size = 52 }) => {
  if (op <= 0) return null;
  const p = at_(v, ...a);
  const q = at_(v, ...b);
  const o = (pt: Pt, d: number): Pt => [pt[0] + dir[0] * d, pt[1] + dir[1] * d];
  const P = o(p, 28);
  const Q = o(q, 28);
  return (
    <g opacity={op}>
      <path d={`M ${o(p, 14)} L ${P} L ${Q} L ${o(q, 14)}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      {text && <Label p={[(P[0] + Q[0]) / 2 + dir[0] * 46 + ldx, (P[1] + Q[1]) / 2 + dir[1] * 40]} text={text} color={color} size={size} />}
    </g>
  );
};
const UP: Pt = [0, -1];
const DOWN: Pt = [0, 1];
const LEFT: Pt = [-1, 0];
const RIGHT: Pt = [1, 0];

/** Coloured trail round the outside edge (clockwise from top-left); t in 0..1. */
const Tracer: React.FC<{ l: Lines; t: number; v?: View; op?: number; color?: string }> = ({ l, t, v = MAIN, op = 1, color = C.red }) => {
  if (t <= 0 || op <= 0) return null;
  const W = l.x[4];
  const H = l.y[3];
  const pts: Pt[] = [at_(v, 0, H), at_(v, W, H), at_(v, W, 0), at_(v, 0, 0)];
  const lens = [W, H, W, H];
  let r = t * 2 * (W + H);
  let head = pts[0];
  for (let i = 0; i < 4; i++) {
    const s = Math.min(1, r / lens[i]);
    head = [pts[i][0] + (pts[(i + 1) % 4][0] - pts[i][0]) * s, pts[i][1] + (pts[(i + 1) % 4][1] - pts[i][1]) * s];
    if (r <= lens[i]) break;
    r -= lens[i];
  }
  return (
    <g opacity={op}>
      <path d={`M ${pts.join(' L ')} Z`} fill="none" stroke={color} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" pathLength={100} strokeDasharray={`${t * 100} 200`} />
      <circle cx={head[0]} cy={head[1]} r={17} fill={color} stroke="#fff" strokeWidth={5} />
    </g>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, x = PANEL, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ y: number; start: number; x?: number; color?: string; size?: number; children: React.ReactNode }> = ({ y, start, x = PANEL, color = C.ink, size = 52, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={830} size={size} weight={900} color={color} style={fadeUp(f, start)}>
      {children}
    </Text>
  );
};
const Tag: React.FC<{ x: number; y: number; color: string; start: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, size = 48, children }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};
const NotScale: React.FC<{ x: number; y: number; op?: number }> = ({ x, y, op = 1 }) => (
  <Text x={x} y={y} w={400} size={48} weight={800} color={C.muted} style={{ opacity: op }}>
    not to scale
  </Text>
);
const Card: React.FC<{ x: number; y: number; w: number; start?: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(start === undefined ? {} : fadeUp(f, start)) }}>
      {children}
    </div>
  );
};

const CHOICES = ['26', '34', '42', '52', '68'];
const Chips: React.FC<{ x: number; y: number; pulse?: (i: number) => number; state?: (i: number) => 'wrong' | 'right' | null }> = ({ x, y, pulse = () => 0, state = () => null }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
    {CHOICES.map((c, i) => {
      const st = state(i);
      const col = st === 'wrong' ? C.red : st === 'right' ? C.green : null;
      return (
        <div key={c} style={{ transform: `scale(${1 + 0.14 * pulse(i)})`, background: C.card, borderRadius: 18, border: `6px solid ${col ?? 'transparent'}`, padding: '6px 16px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: col ?? C.ink }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);

const PROMPT = 'The rectangle is made of six squares. The two smallest squares have side 1. What is the perimeter of the rectangle?';
const PROMPT3 = 'The rectangle is made of six squares. The two smallest squares have side 3. What is the perimeter of the rectangle?';

/** Badge for the reveal. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 115, top: y - 115, width: 230, height: 230, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wf(scene, 0, 'how far');
  return (
    <>
      <Stage>
        <Fig l={OFF} prog={ease(f, -10, 40)} labels={ONES} hi={{ a: ease(f, 36, 8), b: ease(f, 36, 8) }} />
        <Tracer l={OFF} t={ease(f, how, 60)} />
      </Stage>
      <NotScale x={420} y={785} />
      <Note x={PANEL + 40} y={320} start={wf(scene, 0, 'six')} size={80}>
        6 squares
        <br />1 rectangle
      </Note>
      <Tag x={PANEL + 40} y={600} color={C.red} start={how} size={60}>
        How far around?
      </Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 0, 'six');
  const two = wf(scene, 0, 'two smallest');
  const hi: Partial<Record<K, number>> = {};
  KEYS.forEach((k, i) => (hi[k] = pls(f, six + i * 7, 18)));
  hi.a = Math.max(hi.a!, ease(f, two, 10));
  hi.b = Math.max(hi.b!, ease(f, two, 10));
  const words = ['twenty-six', 'thirty-four', 'forty-two', 'fifty-two', 'sixty-eight'];
  return (
    <>
      <Stage>
        <Fig l={OFF} labels={ONES} hi={hi} />
        <Tracer l={OFF} t={ease(f, wf(scene, 1, 'perimeter') - 10, 60)} op={fadeTo(f, at(scene, 2, 0))} />
      </Stage>
      <NotScale x={420} y={785} />
      <Card x={PANEL - 40} y={170} w={870}>
        {PROMPT}
      </Card>
      <Chips x={PANEL - 40} y={610} pulse={(i) => pls(f, wf(scene, 2, words[i]), 24)} />
      <Tag x={PANEL + 180} y={750} color={C.red} start={wf(scene, 1, 'perimeter')}>
        perimeter = ?
      </Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (i: number) => ease(f, wf(scene, 0, 'every') + i * 6, 8);
  const bw = ease(f, wf(scene, 1, 'width'), 10);
  const bh = ease(f, wf(scene, 1, 'height'), 10);
  const known = pls(f, wf(scene, 0, 'two little'), 40);
  return (
    <>
      <Stage>
        <Fig l={OFF} labels={UNKNOWN} lop={{ c: q(0), d: q(1), e: q(2), f: q(3) }} hi={{ a: known, b: known }} />
        <Brace a={[0, OFF.y[3]]} b={[13, OFF.y[3]]} dir={UP} color={C.red} op={bw} text="width = ?" />
        <Brace a={[13, OFF.y[3]]} b={[13, 0]} dir={RIGHT} color={C.red} op={bh} />
      </Stage>
      <Note x={720} y={765} start={wf(scene, 1, 'height')} color={C.red}>
        height = ?
      </Note>
      <NotScale x={180} y={785} />
      <Card x={PANEL - 40} y={170} w={870}>
        {PROMPT}
      </Card>
      <Chips x={PANEL - 40} y={610} />
      <Tag x={PANEL + 180} y={750} color={C.red} start={0}>
        perimeter = ?
      </Tag>
    </>
  );
};

const PV: View = { ox: 190, oy: 830, u: 43 };
const makePause = (variant: boolean): SceneComponent => ({ scene }) => (
  <>
    <Card x={120} y={145} w={1700}>
      {variant ? PROMPT3 : PROMPT}
    </Card>
    {!variant && <Chips x={120} y={335} />}
    <Stage>
      <Fig l={OFF} v={PV} labels={variant ? { a: '3', b: '3' } : ONES} />
    </Stage>
    <NotScale x={800} y={780} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1450px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1450} y={640} tick={TICK} />
    </div>
  </>
);

/** Addition rows that stay on screen through sol1 and sol1b. */
const rowY = [200, 300, 400, 500];
const ROWS = ['1 + 1 = 2', '1 + 2 = 3', '2 + 3 = 5', '3 + 5 = 8'];

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const slide = ease(f, 6, 30);
  const l = mix(slide);
  const lab2 = wf(scene, 2, 'two');
  const lab3 = wf(scene, 4, 'three', 1);
  const under = wf(scene, 1, 'two little');
  const move = ease(f, wf(scene, 2, 'on top'), 24);
  const split = ease(f, wf(scene, 3, 'touches'), 10);
  return (
    <>
      <Stage>
        <Fig
          l={l}
          labels={{ a: '1', b: '1', c: '2', d: '3' }}
          lop={{ c: ease(f, lab2, 8), d: ease(f, lab3, 8) }}
          hi={{ c: pls(f, wf(scene, 2, 'square'), 50), d: ease(f, wf(scene, 3, 'square'), 10) * 0.8 }}
        >
          {/* the 1 + 1 bracket under a and b, which then slides up to be c's bottom edge */}
          {f >= under && f < L(3) && (
            <g transform={`translate(0 ${-move * (MAIN.u + 28)})`} opacity={1 - move * 0.999}>
              <Brace a={[0, 0]} b={[2, 0]} dir={DOWN} color={C.amber} op={ease(f, under, 8)} text="1 + 1" />
            </g>
          )}
          <Seg a={[0, 1]} b={[2, 1]} color={C.amber} op={move * fadeTo(f, L(3))} />
          <Seg a={[2, 0]} b={[2, 1]} color={C.amber} op={split} />
          <Seg a={[2, 1]} b={[2, 3]} color={C.blue} op={split} />
        </Fig>
      </Stage>
      <NotScale x={420} y={785} op={1 - ease(f, 0, 12)} />
      <div style={{ opacity: fadeTo(f, L(1)) }}>
        <Card x={PANEL} y={330} w={820} start={wf(scene, 0, 'start')}>
          <span style={{ color: C.violet, fontWeight: 900, fontSize: 56 }}>Start small,</span>
          <br />
          build the rest from it
        </Card>
      </div>
      <Eq y={rowY[0]} start={wf(scene, 1, 'plus')} tex={ROWS[0]} color={C.blue} />
      <Eq y={rowY[1]} start={wf(scene, 4, 'plus')} tex={ROWS[1]} color={C.violet} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const lab5 = wf(scene, 1, 'five', 1);
  const lab8 = wf(scene, 3, 'eight', 1);
  const eSeg = ease(f, wf(scene, 0, 'bottom'), 10) * fadeTo(f, L(2));
  const fSeg = ease(f, wf(scene, 2, 'left'), 10) * fadeTo(f, L(4));
  const list = ['one', 'one', 'two', 'three', 'five', 'eight'];
  const nth = [0, 1, 0, 0, 0, 0];
  const nums = ['1', '1', '2', '3', '5', '8'];
  const lx = (i: number) => PANEL + 40 + i * 140;
  const arcs = ease(f, wf(scene, 4, 'from two'), 12);
  return (
    <>
      <Stage>
        <Fig
          l={TRUE}
          labels={SIDE}
          lop={{ e: ease(f, lab5, 8), f: ease(f, lab8, 8) }}
          hi={{ e: ease(f, wf(scene, 0, 'square'), 10) * fadeTo(f, L(2)) * 0.8, f: ease(f, wf(scene, 2, 'square'), 10) * fadeTo(f, L(4)) * 0.8 }}
        >
          <Seg a={[0, 3]} b={[2, 3]} color={C.blue} op={eSeg} />
          <Seg a={[2, 3]} b={[5, 3]} color={C.violet} op={eSeg} />
          <Seg a={[5, 0]} b={[5, 3]} color={C.violet} op={fSeg} />
          <Seg a={[5, 3]} b={[5, 8]} color={C.primary} op={fSeg} />
        </Fig>
      </Stage>
      <Eq y={rowY[0]} start={0} tex={ROWS[0]} color={C.blue} />
      <Eq y={rowY[1]} start={0} tex={ROWS[1]} color={C.violet} />
      <Eq y={rowY[2]} start={wf(scene, 1, 'plus')} tex={ROWS[2]} color={C.primary} />
      <Eq y={rowY[3]} start={wf(scene, 3, 'plus')} tex={ROWS[3]} color={'#e0449b'} />
      <Stage>
        {nums.map((n, i) => (
          <Label key={i} p={[lx(i), 690]} text={n} size={72} op={ease(f, wf(scene, 4, list[i], nth[i]), 8)} />
        ))}
        {[2, 3, 4, 5].map((i) => (
          <g key={i} opacity={arcs * (0.35 + 0.65 * pls(f, wf(scene, 4, 'from two') + (i - 2) * 16, 30))}>
            <path d={`M ${lx(i - 2)} 738 Q ${(lx(i - 2) + lx(i)) / 2} ${i % 2 ? 850 : 800} ${lx(i)} 738`} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
      </Stage>
    </>
  );
};

const Sol1c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const top = wf(scene, 0, 'thirteen');
  const bot = wf(scene, 1, 'thirteen');
  const ht = wf(scene, 2, 'eight');
  const t1 = wf(scene, 3, 'thirteen');
  const t2 = wf(scene, 3, 'eight');
  const t3 = wf(scene, 3, 'thirteen', 1);
  const t4 = wf(scene, 3, 'eight', 1);
  const walk = interpolate(f, [wf(scene, 3, 'walk'), t1, t2, t3, t4, t4 + 14], [0, 13 / 42, 21 / 42, 34 / 42, 41 / 42, 1], clamp);
  const done = L(4);
  const gone = fadeTo(f, L(3), 0, 8);
  return (
    <>
      <Stage>
        <Fig l={TRUE} labels={SIDE}>
          <Brace a={[0, 8]} b={[5, 8]} dir={UP} color={C.primary} op={ease(f, wf(scene, 0, 'five'), 8) * gone} />
          <Brace a={[5, 8]} b={[13, 8]} dir={UP} color={'#e0449b'} op={ease(f, wf(scene, 0, 'eight'), 8) * gone} />
          <Brace a={[0, 0]} b={[13, 0]} dir={DOWN} color={C.blue} op={ease(f, L(1), 8) * gone} text={f >= bot ? '13' : undefined} />
          <Brace a={[13, 8]} b={[13, 0]} dir={RIGHT} color={C.violet} op={ease(f, wf(scene, 2, 'reaches'), 8) * gone} />
        </Fig>
        <Tracer l={TRUE} t={walk} />
        <Label p={[540, 182]} text="13" color={C.primary} size={60} op={ease(f, top, 8) * gone} />
        <Label p={[1000, 510]} text="8" color={C.violet} size={60} op={ease(f, ht, 8) * gone} />
        <Label p={[540, 222]} text="13" color={C.red} size={60} op={ease(f, t1, 6)} />
        <Label p={[970, 510]} text="8" color={C.red} size={60} op={ease(f, t2, 6)} />
        <Label p={[540, 800]} text="13" color={C.red} size={60} op={ease(f, t3, 6)} />
        <Label p={[105, 510]} text="8" color={C.red} size={60} op={ease(f, t4, 6)} />
      </Stage>
      <Eq y={200} start={top} tex="5 + 8 = 13" color={C.primary} />
      <Eq y={310} start={bot} tex="1 + 1 + 3 + 8 = 13" color={C.blue} />
      <Tag x={PANEL + 665} y={315} color={C.green} start={wf(scene, 1, 'fits')}>
        fits
      </Tag>
      <Eq y={420} start={ht} tex="\text{height} = 8" color={C.violet} />
      <Eq y={540} start={t4} tex="13 + 8 + 13 + 8" />
      <Eq y={650} start={done} tex="= 42" color={C.green} size={80} />
      <Confetti x={1720} y={725} start={done} seed={7} />
      <Badge x={1720} y={725} value="42" start={done} />
      <Tag x={PANEL} y={770} color={C.violet} start={wf(scene, 4, 'choice')}>
        Choice C
      </Tag>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  // zoomed in on the first two squares, then out for the rest
  const z = ease(f, L(4), 24);
  const v: View = { ox: interpolate(z, [0, 1], [240, MAIN.ox]), oy: interpolate(z, [0, 1], [640, MAIN.oy]), u: interpolate(z, [0, 1], [230, MAIN.u]) };
  const slide = ease(f, wf(scene, 2, 'new square'), 26);
  const lands = [wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'five', 1), wf(scene, 4, 'eight')];
  const later: K[] = ['c', 'd', 'e', 'f'];
  const keys: K[] = ['a', 'b', ...later.filter((_, i) => f >= lands[i])];
  const op: Partial<Record<K, number>> = { a: ease(f, wf(scene, 0, 'one square'), 10), b: ease(f, L(2), 8) };
  later.forEach((k, i) => (op[k] = ease(f, lands[i], 10)));
  const hidden = wf(scene, 2, 'hidden');
  const green = ease(f, wf(scene, 3, 'outside'), 10) * fadeTo(f, L(4));
  const shift = (1 - slide) * 150;
  const rowOp = [wf(scene, 4, 'one'), ...lands];
  const terms = ['1', '2', '3', '5', '8'].map((n, i) => (f >= rowOp[i] ? n : null)).filter(Boolean).join(' + ');
  const gone = fadeTo(f, L(6), 0, 10);
  return (
    <>
      <Stage>
        <Fig l={TRUE} v={v} keys={keys.filter((k) => k !== 'b')} op={op} labels={SIDE} hi={{ c: pls(f, lands[0], 30), d: pls(f, lands[1], 30), e: pls(f, lands[2], 30), f: pls(f, lands[3], 30) }} />
        <g transform={`translate(${shift} 0)`}>
          <Fig l={TRUE} v={v} keys={['b']} op={op} labels={SIDE} />
        </g>
        {/* the shared side: red, then faded away */}
        <Seg v={v} a={[1, 0]} b={[1, 1]} color={C.red} w={16} op={ease(f, wf(scene, 2, 'side'), 8) * (1 - ease(f, hidden + 20, 20))} />
        <Seg v={v} a={[1, 1]} b={[2, 1]} color={C.green} op={green} />
        <Seg v={v} a={[2, 1]} b={[2, 0]} color={C.green} op={green} />
        <Seg v={v} a={[2, 0]} b={[1, 0]} color={C.green} op={green} />
      </Stage>
      <div style={{ opacity: fadeTo(f, L(2), 0, 10) }}>
        <Note y={250} start={wf(scene, 0, 'one square')}>
          Add one square at a time
        </Note>
        <Eq y={420} start={wf(scene, 1, 'four')} tex="\text{perimeter} = 4" color={C.blue} />
      </div>
      <div style={{ opacity: fadeTo(f, L(4), 0, 10) }}>
        <Note y={220} start={hidden} color={C.red}>
          shared side: hidden
        </Note>
        <Note y={360} start={wf(scene, 3, 'lose')} color={C.red}>
          lose 1 side
        </Note>
        <Note y={450} start={wf(scene, 3, 'gain')} color={C.green}>
          gain 3 sides
        </Note>
        <Tag x={PANEL} y={580} color={C.violet} start={wf(scene, 3, 'two extra')}>
          = 2 extra sides
        </Tag>
      </div>
      <div style={{ opacity: gone }}>
        <Note y={200} start={wf(scene, 4, 'five new')}>
          new sides
        </Note>
        {terms && <Eq y={300} start={rowOp[0]} tex={f >= wf(scene, 4, 'nineteen') ? `${terms} = 19` : terms} color={C.violet} />}
        <Eq y={450} start={wf(scene, 5, 'thirty-eight')} tex="2 \times 19 = 38" />
        <Eq y={560} start={wf(scene, 5, 'forty-two')} tex="38 + 4 = 42" color={C.green} />
      </div>
      <Card x={PANEL} y={260} w={820} start={wf(scene, 6, 'shape')}>
        <span style={{ color: C.violet, fontWeight: 900 }}>Grows square by square?</span>
        <br />
        Each new square covers a whole side: add 2 of its sides.
      </Card>
    </>
  );
};

const TV: View = { ox: 190, oy: 820, u: 31 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const n = f >= L(4) ? 4 : f >= L(2) ? 2 : f >= L(1) ? 1 : 0;
  const wrong = [wf(scene, 0, 'missing'), wf(scene, 1, 'thirteen', 1), wf(scene, 3, 'only'), wf(scene, 5, 'stops')];
  const state = (i: number) => (i === 0 ? (f >= wrong[0] ? 'wrong' : null) : i === 1 ? (f >= wrong[1] ? 'wrong' : null) : i === 3 ? (f >= wrong[2] ? 'wrong' : null) : i === 4 ? (f >= wrong[3] ? 'wrong' : null) : null);
  const chipOf = [0, 1, 3, 3, 4];
  const pulse = (i: number) => pls(f, L(n), 24) * (chipOf[n] === i ? 1 : 0);
  // height of the ghost square in trap D: 13, then snaps back to 8
  const gh = interpolate(f, [wf(scene, 3, 'eight'), wf(scene, 3, 'eight') + 18], [13, 8], clamp);
  const ghostD = ease(f, wf(scene, 2, 'used'), 12) * fadeTo(f, L(4), 0, 8);
  const drop = ease(f, wf(scene, 4, 'square'), 30);
  const g5 = ease(f, wf(scene, 5, 'twenty-one'), 12);
  const corner = at_(TV, 0, 21);
  const sideA = n <= 1 ? 1 : 0;
  return (
    <>
      <Stage>
        <Fig l={TRUE} v={TV} labels={{ c: '2', d: '3', e: '5', f: '8' }} />
        {sideA === 1 && (
          <>
            <Seg v={TV} a={[0, 8]} b={[13, 8]} color={C.red} op={ease(f, wf(scene, n, n === 0 ? 'width' : 'thirteen'), 8)} />
            <Seg v={TV} a={[0, 0]} b={[13, 0]} color={C.red} op={ease(f, n === 0 ? wf(scene, 0, 'width') : wrong[1], 8)} />
          </>
        )}
        {n === 1 && <Seg v={TV} a={[13, 0]} b={[13, 8]} color={C.red} op={ease(f, wf(scene, 1, 'eight'), 8)} />}
        <Label p={[at_(TV, 6.5, 8)[0], at_(TV, 6.5, 8)[1] - 40]} text="13" color={C.red} op={n <= 1 ? ease(f, wf(scene, n, 'thirteen'), 8) : 0} />
        <Label p={[at_(TV, 13, 4)[0] + 44, at_(TV, 13, 4)[1]]} text="8" color={C.red} op={n === 1 ? ease(f, wf(scene, 1, 'eight'), 8) : 0} />
        {ghostD > 0 && (
          <g opacity={ghostD}>
            <rect x={TV.ox} y={at_(TV, 0, gh)[1]} width={13 * TV.u} height={gh * TV.u} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="16 12" />
            <Label p={[at_(TV, 6.5, gh)[0], at_(TV, 6.5, gh)[1] - 40]} text="13" color={C.red} />
            <Label p={[at_(TV, 13, gh / 2)[0] + 52, at_(TV, 13, gh / 2)[1]]} text={gh > 8.01 ? '13' : '8'} color={C.red} />
          </g>
        )}
        {n === 4 && (
          <>
            <g transform={`translate(0 ${-(1 - drop) * 40})`} opacity={drop}>
              <rect x={TV.ox} y={corner[1]} width={13 * TV.u} height={13 * TV.u} fill="rgba(239,68,68,0.10)" stroke={C.red} strokeWidth={8} strokeDasharray="16 12" />
              <Label p={[at_(TV, 6.5, 14.5)[0], at_(TV, 6.5, 14.5)[1]]} text="side 13" color={C.red} op={ease(f, wf(scene, 4, 'thirteen'), 8)} />
            </g>
            <g opacity={g5}>
              <rect x={TV.ox - 6} y={corner[1] - 6} width={13 * TV.u + 12} height={21 * TV.u + 12} fill="none" stroke={C.red} strokeWidth={10} />
              <Label p={[TV.ox - 62, at_(TV, 0, 10.5)[1]]} text="21" color={C.red} />
              <Label p={[at_(TV, 13, 10.5)[0] + 52, at_(TV, 0, 10.5)[1]]} text="13" color={C.red} op={ease(f, wf(scene, 5, 'thirteen'), 8)} />
            </g>
          </>
        )}
      </Stage>
      <Chips x={760} y={170} state={state} pulse={pulse} />
      {n === 0 && (
        <>
          <Note x={840} y={340} start={wf(scene, 0, 'doubled')} color={C.red}>
            A: only the width, doubled
          </Note>
          <Eq x={840} y={460} start={wf(scene, 0, 'times')} tex="2 \times 13 = 26" color={C.red} />
          <Note x={840} y={600} start={wrong[0]}>
            The height is missing!
          </Note>
        </>
      )}
      {n === 1 && (
        <>
          <Note x={840} y={340} start={wf(scene, 1, 'three')} color={C.red}>
            B: only three sides
          </Note>
          <Eq x={840} y={460} start={wrong[1]} tex="13 + 8 + 13 = 34" color={C.red} />
          <Note x={840} y={600} start={wrong[1]}>
            The fourth side is missing.
          </Note>
        </>
      )}
      {n === 2 && (
        <>
          <Note x={840} y={340} start={wf(scene, 2, 'used')} color={C.red}>
            D: 13 used as the height
          </Note>
          <Eq x={840} y={460} start={wf(scene, 2, 'four')} tex="4 \times 13 = 52" color={C.red} />
          <Note x={840} y={600} start={wf(scene, 3, 'eight')}>
            Height is only 8: not a square.
          </Note>
        </>
      )}
      {n === 4 && (
        <>
          <Note x={840} y={340} start={wf(scene, 4, 'built')} color={C.red}>
            E: one square too many
          </Note>
          <Eq x={840} y={450} start={wf(scene, 4, 'eight')} tex="5 + 8 = 13" color={C.red} />
          <Eq x={840} y={560} start={wf(scene, 5, 'thirteen')} tex="2 \times (21 + 13) = 68" color={C.red} />
          <Note x={840} y={700} start={wrong[3]}>
            The picture stops at 6 squares.
          </Note>
        </>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = ease(f, wf(scene, 0, 'three'), 10);
  return (
    <>
      <Stage>
        <Fig l={OFF} prog={ease(f, 0, 40)} labels={{ a: '3', b: '3' }} hi={{ a: lit, b: lit }} />
        <Tracer l={OFF} t={ease(f, wf(scene, 1, 'perimeter') - 10, 60)} />
      </Stage>
      <NotScale x={420} y={785} />
      <Tag x={PANEL} y={200} color={C.violet} start={0} size={56}>
        Your turn!
      </Tag>
      <Note y={340} start={wf(scene, 0, 'same six')}>
        Same 6 squares, same picture
      </Note>
      <Note y={450} start={wf(scene, 0, 'three')} color={C.amber}>
        smallest side: 3
      </Note>
      <Tag x={PANEL} y={600} color={C.red} start={wf(scene, 1, 'perimeter')} size={56}>
        perimeter = ?
      </Tag>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const l = mix(ease(f, 4, 30));
  const c = wf(scene, 0, 'six');
  const d = wf(scene, 0, 'nine');
  const e = wf(scene, 1, 'fifteen');
  const ff = wf(scene, 1, 'twenty-four');
  const w = wf(scene, 2, 'thirty-nine');
  const h = wf(scene, 2, 'twenty-four', 1);
  const done = L(4);
  return (
    <>
      <Stage>
        <Fig l={l} labels={{ a: '3', b: '3', c: '6', d: '9', e: '15', f: '24' }} lop={{ c: ease(f, c, 8), d: ease(f, d, 8), e: ease(f, e, 8), f: ease(f, ff, 8) }} hi={{ c: pls(f, c, 30), d: pls(f, d, 30), e: pls(f, e, 30), f: pls(f, ff, 30) }}>
          <Brace a={[0, 8]} b={[13, 8]} dir={UP} color={C.primary} op={ease(f, L(2), 8)} text={f >= w ? '39' : undefined} />
          <Brace a={[13, 8]} b={[13, 0]} dir={RIGHT} color={C.violet} op={ease(f, wf(scene, 2, 'height'), 8)} text={f >= h ? '24' : undefined} ldx={6} />
        </Fig>
      </Stage>
      <NotScale x={420} y={785} op={1 - ease(f, 0, 12)} />
      <div style={{ opacity: fadeTo(f, L(2), 0, 10) }}>
        <Eq y={200} start={c} tex="3 + 3 = 6" color={C.blue} />
        <Eq y={300} start={d} tex="3 + 6 = 9" color={C.violet} />
        <Eq y={400} start={e} tex="6 + 9 = 15" color={C.primary} />
        <Eq y={500} start={ff} tex="9 + 15 = 24" color={'#e0449b'} />
      </div>
      <Eq x={PANEL + 60} y={190} start={w} tex="\text{width} = 15 + 24 = 39" color={C.primary} />
      <Eq x={PANEL + 60} y={300} start={h} tex="\text{height} = 24" color={C.violet} />
      <Eq x={PANEL + 60} y={420} start={wf(scene, 3, 'sixty-three')} tex="39 + 24 = 63" />
      <Eq x={PANEL + 60} y={530} start={wf(scene, 3, 'double')} tex="2 \times 63" />
      <Eq x={PANEL + 290} y={530} start={done} tex="= 126" color={C.green} />
      <Eq x={PANEL + 60} y={720} start={wf(scene, 5, 'three times', 1)} tex="3 \times 42 = 126" color={C.green} />
      <Confetti x={1700} y={620} start={done} seed={11} />
      <Badge x={1700} y={620} value="126" start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const out = fadeTo(f, L(2), 0, 10);
  const edges = ease(f, wf(scene, 1, 'outside'), 12);
  const lands = [0, 8, 16, 26, 38, 52];
  const op: Partial<Record<K, number>> = {};
  KEYS.forEach((k, i) => (op[k] = ease(f, wf(scene, 0, 'start') + lands[i], 10)));
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig l={TRUE} labels={SIDE} op={op} stroke={edges > 0.5 ? C.line : C.ink} />
          <g opacity={edges}>
            <rect x={MAIN.ox} y={MAIN.oy - 8 * MAIN.u} width={13 * MAIN.u} height={8 * MAIN.u} fill="none" stroke={C.ink} strokeWidth={12} />
          </g>
        </Stage>
        <Tag x={PANEL} y={200} color={C.primary} start={4}>
          The big idea
        </Tag>
        <Note y={330} start={wf(scene, 0, 'start')} size={56}>
          Start small. Build each side from the sides it touches.
        </Note>
        <Note y={560} start={wf(scene, 1, 'perimeter')} size={56} color={C.violet}>
          Perimeter: only the outside edges.
        </Note>
      </div>
      <SignOff start={L(2)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={wf(scene, 2, 'see')} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only two', <span style={{ color: C.red }}>1s?</span>]}>
    <svg viewBox="0 0 680 460" style={{ width: '100%', height: '100%' }}>
      <Fig l={OFF} v={{ ox: 21, oy: 429, u: 49 }} labels={UNKNOWN} hi={{ a: 1, b: 1 }} />
    </svg>
  </ThumbFrame>
);
