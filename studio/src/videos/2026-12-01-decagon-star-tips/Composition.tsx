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

export const SLUG = '2026-12-01-decagon-star-tips';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const ORG = '#f97316';
const INK = '#333333';
const GREY = '#eeeeee';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (words.json tokens, split on spaces only: "thirty-six" is one token). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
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
type Pt = [number, number];
const polar = (v: Pt, a: number, d: number): Pt => [v[0] + d * Math.cos(a), v[1] + d * Math.sin(a)];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ang = (v: Pt, p: Pt) => Math.atan2(p[1] - v[1], p[0] - v[0]);
const nrm = (d: number) => {
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return d;
};
const X = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const [x1, y1] = p1, [x2, y2] = p2, [x3, y3] = p3, [x4, y4] = p4;
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const a = x1 * y2 - y1 * x2;
  const b = x3 * y4 - y3 * x4;
  return [(a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d];
};
type Geo = { n: number; P: Pt[]; T: Pt[]; c: Pt; R: number };
/** Regular n-gon (vertex k at 180/n + 360k/n deg, y up) and the n tips of its star. Tip j sits over side P[j]P[j+1]; the right tip is T[n-1]. */
const geom = (n: number, cx: number, cy: number, R: number): Geo => {
  const a0 = 180 / n;
  const P = range(n).map((k): Pt => {
    const a = ((a0 + (360 * k) / n) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy - R * Math.sin(a)];
  });
  const Tp = range(n).map((j) => X(P[(j + n - 1) % n], P[j], P[(j + 1) % n], P[(j + 2) % n]));
  return { n, P, T: Tp, c: [cx, cy], R };
};
/** The reference figure (center (480, 470), R = 200) scaled by s about the point `sel` picks, which then sits at `tgt`. */
const zoomOn = (n: number, sel: (g: Geo) => Pt, tgt: Pt, s: number): Geo => {
  const g0 = geom(n, 480, 470, 200);
  const p0 = sel(g0);
  return geom(n, tgt[0] + s * (480 - p0[0]), tgt[1] + s * (470 - p0[1]), 200 * s);
};
/** Zoom about the right tip, which sits at (tx, 470). */
const view = (n: number, s: number, tx: number) => zoomOn(n, (g) => g.T[n - 1], [tx, 470], s);
const outline = (g: Geo): Pt[] => range(g.n).flatMap((j) => [g.P[j], g.T[j]]);
const pstr = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

type Wg = { v: Pt; a1: number; d: number };
/** Wedge at v from the direction of a to the direction of b, the short way. */
const wg = (v: Pt, a: Pt, b: Pt): Wg => ({ v, a1: ang(v, a), d: nrm(ang(v, b) - ang(v, a)) });
/** The half-plane wedge at v from a to the opposite direction, swept through `via`. */
const wgHalf = (v: Pt, a: Pt, via: Pt): Wg => ({ v, a1: ang(v, a), d: Math.sign(nrm(ang(v, via) - ang(v, a))) * Math.PI });
const wp = (w: Wg, dist: number) => polar(w.v, w.a1 + w.d / 2, dist);
const wedgeD = (w: Wg, r: number, p = 1) => {
  const d = w.d * p;
  const p1 = polar(w.v, w.a1, r);
  const p2 = polar(w.v, w.a1 + d, r);
  return `M ${w.v[0]} ${w.v[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 ${Math.abs(d) > Math.PI ? 1 : 0} ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`;
};

// ---------- svg primitives (everything figure-like lives in one full-frame svg per scene) ----------
const Svg: React.FC<{ clip?: [number, number, number, number]; children: React.ReactNode }> = ({ clip, children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {clip && (
      <defs>
        <clipPath id="clipf">
          <rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} />
        </clipPath>
      </defs>
    )}
    <g clipPath={clip ? 'url(#clipf)' : undefined}>{children}</g>
  </svg>
);

const StarFig: React.FC<{ g: Geo; star?: boolean; dashed?: boolean; op?: number }> = ({ g, star = true, dashed = true, op = 1 }) => (
  <g opacity={op}>
    {star ? (
      <polygon points={pstr(outline(g))} fill={GREY} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    ) : (
      <polygon points={pstr(g.P)} fill={GREY} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    )}
    {dashed && star && <polygon points={pstr(g.P)} fill="none" stroke={MET} strokeWidth={3} strokeDasharray="10 8" />}
  </g>
);

const Seg: React.FC<{ a: Pt; b: Pt; start: number; end?: number; dur?: number; color: string; w?: number; dash?: string }> = ({ a, b, start, end = INF, dur = 14, color, w = 8, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />;
};

const Wedge: React.FC<{ w: Wg; r: number; start: number; end?: number; color: string; fill?: number; sw?: number; dur?: number }> = ({ w, r, start, end = INF, color, fill = 0.3, sw = 4, dur = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <path d={wedgeD(w, r, p)} fill={color} fillOpacity={fill} stroke={color} strokeWidth={sw} strokeLinejoin="round" opacity={1 - ease(f, end - 7, 7)} />;
};

const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle'; pulse?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, anchor = 'middle', pulse = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = pulse ? 1 + 0.12 * Math.sin((f - start) / 5) : 0.9 + 0.1 * pop(f, start);
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" stroke="#fff" strokeWidth={9} paintOrder="stroke" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${sc})`, fontFamily: 'inherit' }}>
      {children}
    </text>
  );
};

const Dot: React.FC<{ p: Pt; start: number; end?: number; r?: number; color: string }> = ({ p, start, end = INF, r = 13, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end - 7, 7)} />;
};

const Ring: React.FC<{ p: Pt; start: number; end?: number; color: string; r?: number }> = ({ p, start, end = INF, color, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.sin((f - start) / 5);
  return <circle cx={p[0]} cy={p[1]} r={r + 6 * k} fill="none" stroke={color} strokeWidth={8} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

const Poly: React.FC<{ pts: Pt[]; start: number; end?: number; fill: string; stroke?: string; sw?: number; fo?: number }> = ({ pts, start, end = INF, fill, stroke = 'none', sw = 4, fo = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pstr(pts)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * fo} />;
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and choices ----------
const CH = ['36°', '72°', '108°', '144°', '162°'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; text?: boolean }> = ({ x = 60, y = 140, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, text = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {text ? (
        <>Each side of a regular 12-sided polygon is extended until it meets the extension of the side two places along. What is the angle at each tip?</>
      ) : (
        <>
          Each side of a {mk(m1, 'regular polygon with 10 sides')} {mk(m2, 'is extended until it meets the extension of the side two places along')}. This makes the ten-pointed star shown. What is the {mk(m3, 'angle at each tip')}?
        </>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, w, size = 52, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = geom(10, 960, 470, 260);
  const tip = g.T[9];
  return (
    <>
      <Svg>
        <StarFig g={g} />
        <Txt x={tip[0] + 60} y={tip[1]} start={4} size={120} color={VIO} pulse>?</Txt>
      </Svg>
      <Chip x={1590} y={300} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = geom(10, 960 - 480 * k, 470, 260 - 60 * k);
  const P = g.P, tip = g.T[9];
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const pulses = [wf(scene, 4, 'thirty-six'), wf(scene, 4, 'seventy-two'), wf(scene, 4, 'one'), wf(scene, 4, 'one', 1), wf(scene, 4, 'one', 2)];
  return (
    <>
      <Svg>
        <StarFig g={g} />
        <Poly pts={P} start={wf(scene, 1, 'regular')} end={L3} fill="rgba(123,97,255,0.12)" stroke={VIO} sw={8} />
        <Seg a={P[1]} b={P[0]} start={wf(scene, 2, 'each')} end={L5} dur={10} color={VIO} w={10} />
        <Seg a={P[0]} b={tip} start={wf(scene, 2, 'extended')} end={L5} dur={20} color={VIO} w={8} dash="14 10" />
        <Seg a={P[8]} b={P[9]} start={wf(scene, 2, 'side', 1)} end={L5} dur={10} color={GRN} w={10} />
        <Seg a={P[9]} b={tip} start={wf(scene, 2, 'two')} end={L5} dur={20} color={GRN} w={8} dash="14 10" />
        <Ring p={tip} start={wf(scene, 3, 'tip')} end={L5} color={AMB} />
      </Svg>
      <QCard x={860} y={140} w={1020} m1={wf(scene, 1, 'regular')} m2={wf(scene, 2, 'extended')} m3={wf(scene, 3, 'angle')} />
      <Win from={0}>
        <ChoiceRow x={860} y={620} w={1020} pulses={pulses} />
      </Win>
      {void L4}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = geom(10, 480, 470, 200);
  const P = g.P, tip = g.T[9];
  const L2 = at(scene, 1);
  const t0 = wf(scene, 0, 'ten');
  return (
    <>
      <Svg>
        <StarFig g={g} />
        {range(10).map((k) => {
          const a = P[k], b = P[(k + 1) % 10];
          const m = lerp(a, b, 0.5);
          const ag = ang(a, b) + Math.PI / 2;
          const s = t0 + 3 * k;
          return <Seg key={k} a={polar(m, ag, 18)} b={polar(m, ag + Math.PI, 18)} start={s} dur={6} color={GRN} w={7} />;
        })}
        <Poly pts={[g.P[9], tip, g.P[0]]} start={L2 + 60} fill="rgba(245,159,10,0.4)" stroke={AMB} sw={5} />
        <Ring p={tip} start={wf(scene, 1, 'tip')} color={AMB} />
      </Svg>
      <Chip x={900} y={200} start={wf(scene, 0, 'ten')} color={GRN} soft>10 equal sides</Chip>
      <Chip x={900} y={300} start={wf(scene, 0, 'ten', 1)} color={GRN} soft>10 equal corners</Chip>
      <Chip x={900} y={470} start={wf(scene, 1, 'angle')} color={VIO} soft>Goal: the angle at one tip</Chip>
      <Label x={900} y={570} start={wf(scene, 1, 'ten')} color={C.muted}>all 10 tips match</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = geom(10, 400, 715, 100);
  return (
    <>
      <Svg>
        <StarFig g={g} />
      </Svg>
      <QCard w={1300} y={130} />
      <ChoiceRow x={60} y={490} w={1300} />
      <Countdown scene={scene} seconds={5} x={1620} y={400} tick={TICK} />
    </>
  );
};

// ---------- solution 1: corners ----------
const Corner: SceneComponent = ({ scene }) => {
  const g = geom(10, 480, 470, 200);
  const P = g.P, c = g.c;
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const w = wg(P[2], P[1], P[3]);
  const Q = [P[3], P[4], P[5], P[6], P[7], P[8], P[9], P[0], P[1]];
  const dStart = wf(scene, 1, 'draw');
  const tStart = wf(scene, 1, 'that') + 4;
  const tcol = ['rgba(12,194,129,0.28)', 'rgba(123,97,255,0.24)'];
  const f = useCurrentFrame();
  const cnt = Math.max(0, Math.min(8, Math.floor((f - tStart) / 4) + 1));
  const e144 = wf(scene, 3, 'forty-four');
  return (
    <>
      <Svg>
        <StarFig g={g} star={false} />
        <Wedge w={w} r={60} start={wf(scene, 0, 'big')} end={L3} color={AMB} fill={0.35} />
        <Txt x={wp(w, 100)[0]} y={wp(w, 100)[1]} start={wf(scene, 0, 'big') + 6} end={L3} size={64} color={AMB}>?</Txt>
        {range(8).map((k) => (
          <Poly key={k} pts={[P[2], Q[k], Q[k + 1]]} start={tStart + k * 4} end={L4 + 10} fill={tcol[k % 2]} />
        ))}
        {range(7).map((k) => (
          <Seg key={k} a={P[2]} b={Q[k + 1]} start={dStart + k * 14} end={L4 + 10} dur={10} color={MET} w={4} />
        ))}
        {P.map((p, k) => {
          const o = polar(c, ang(c, p), 200 + 64);
          return <Txt key={k} x={o[0]} y={o[1]} start={e144 + k * 2} size={48} color={GRN}>144°</Txt>;
        })}
      </Svg>
      <Win from={tStart} to={L3}>
        <Label x={960} y={230} start={0} size={96} color={VIO} weight={900}>{`×${cnt}`}</Label>
      </Win>
      <EqSplit x={960} y={300} parts={[[T`8 \times`, wf(scene, 2, 'eight', 1)], [T`180^\circ`, wf(scene, 2, 'one')], [T`= 1440^\circ`, wf(scene, 2, 'thousand')]]} />
      <EqSplit x={960} y={430} parts={[[T`1440^\circ`, wf(scene, 3, 'thousand')], [T`\div 10`, wf(scene, 3, 'divided')], [T`= 144^\circ`, wf(scene, 3, 'forty-four')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: the tip (zoomed) ----------
const TX = 800;
const TipZoom = (f: number, start: number) => {
  const e = ease(f, start, 40);
  return view(10, 1 + 0.5 * e, 715.1 + (TX - 715.1) * e);
};
const lab = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

const SolTip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = TipZoom(f, 20);
  const P = g.P, tip = g.T[9];
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const half = wgHalf(P[0], P[1], P[9]);
  const w144 = wg(P[0], P[1], P[9]);
  const a0 = wg(P[0], P[9], tip);
  const a9 = wg(P[9], P[0], tip);
  const l0 = lab(P[0], 95, 5);
  const l9 = lab(P[9], 95, -5);
  return (
    <>
      <Svg clip={[0, 110, 1880, 750]}>
        <StarFig g={g} />
        <Seg a={P[0]} b={P[9]} start={wf(scene, 0, 'side')} dur={14} color={OK} w={14} />
        <Seg a={P[1]} b={P[0]} start={wf(scene, 1, 'above')} dur={12} color={VIO} w={10} />
        <Seg a={P[8]} b={P[9]} start={wf(scene, 1, 'below')} dur={12} color={VIO} w={10} />
        <Seg a={P[0]} b={tip} start={wf(scene, 1, 'extended')} dur={16} color={VIO} w={9} dash="14 10" />
        <Seg a={P[9]} b={tip} start={wf(scene, 1, 'extended') + 6} dur={16} color={VIO} w={9} dash="14 10" />
        <Wedge w={half} r={75} start={wf(scene, 2, 'straight')} end={L4} color={VIO} fill={0.12} />
        <Txt x={wp(half, 130)[0]} y={wp(half, 130)[1]} start={wf(scene, 2, 'one')} end={L4} size={52} color={VIO}>180°</Txt>
        <Wedge w={w144} r={60} start={wf(scene, 3, 'corner')} color={GRN} fill={0.28} />
        <Txt x={wp(w144, 140)[0]} y={wp(w144, 140)[1]} start={wf(scene, 3, 'forty-four')} size={52} color={GRN}>144°</Txt>
        <Wedge w={a0} r={75} start={wf(scene, 3, 'outside')} color={AMB} fill={0.4} />
        <Txt x={l0[0]} y={l0[1]} start={wf(scene, 3, 'thirty-six')} anchor="start" size={52} color={AMB}>36°</Txt>
        <Wedge w={a9} r={75} start={wf(scene, 4, 'bottom')} color={AMB} fill={0.4} />
        <Txt x={l9[0]} y={l9[1]} start={wf(scene, 4, 'thirty-six')} anchor="start" size={52} color={AMB}>36°</Txt>
      </Svg>
      <Chip x={1100} y={200} start={wf(scene, 1, 'two')} color={VIO} soft>its 2 lines</Chip>
      <Chip x={1100} y={310} start={wf(scene, 2, 'straight')} end={L4} color={VIO} soft>straight line</Chip>
      <EqSplit x={1100} y={310} parts={[[T`180^\circ`, wf(scene, 3, 'one', 1)], [T`- 144^\circ`, wf(scene, 3, 'one', 2)], [T`= 36^\circ`, wf(scene, 3, 'thirty-six')]]} lastColor={AMB} />
      <Chip x={1100} y={450} start={wf(scene, 4, 'thirty-six')} color={AMB} soft>both corners: 36°</Chip>
      {void L5}
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = view(10, 1.5, TX);
  const P = g.P, tip = g.T[9];
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const a0 = wg(P[0], P[9], tip);
  const a9 = wg(P[9], P[0], tip);
  const aT = wg(tip, P[0], P[9]);
  const l0 = lab(P[0], 95, 5);
  const l9 = lab(P[9], 95, -5);
  const lt = lab(tip, 45, 0);
  const end = lineEnd(scene, 3);
  const qs = wf(scene, 0, 'three');
  const green = f >= L4;
  return (
    <>
      <Svg clip={[0, 110, 1880, 750]}>
        <StarFig g={g} />
        <Poly pts={[tip, P[0], P[9]]} start={wf(scene, 0, 'triangle')} fill="rgba(33,196,93,0.28)" />
        <Wedge w={a0} r={55} start={qs} color={AMB} fill={0.45} />
        <Wedge w={a9} r={55} start={qs} color={AMB} fill={0.45} />
        <Wedge w={aT} r={62} start={qs} color={green ? OK : VIO} fill={0.4} />
        <Txt x={l0[0]} y={l0[1]} start={qs + 4} anchor="start" size={52} color={AMB}>36°</Txt>
        <Txt x={l9[0]} y={l9[1]} start={qs + 4} anchor="start" size={52} color={AMB}>36°</Txt>
        <Txt x={lt[0]} y={lt[1]} start={qs + 4} end={L4} anchor="start" size={80} color={VIO} pulse={f >= L3}>?</Txt>
        <Txt x={lt[0]} y={lt[1]} start={L4 + 2} anchor="start" size={64} color={OK}>108°</Txt>
      </Svg>
      <Chip x={1000} y={150} start={wf(scene, 0, 'three')} color={VIO} soft>3 angles</Chip>
      <EqSplit x={1000} y={235} parts={[[T`\text{angles add to}`, wf(scene, 0, 'add')], [T`180^\circ`, wf(scene, 0, 'one')]]} />
      <EqSplit x={1000} y={330} parts={[[T`180^\circ`, wf(scene, 1, 'one')], [T`- 36^\circ`, wf(scene, 1, 'thirty-six')], [T`- 36^\circ`, wf(scene, 1, 'thirty-six', 1)], [T`= 108^\circ`, L4 + 4]]} lastColor={OK} />
      <Chip x={1000} y={430} start={L4 + 8} color={OK} size={64}>C  108° ✓</Chip>
      <Confetti x={1300} y={470} start={end} seed={11} />
      <Win from={L5} to={INF}>
        <Card x={1000} y={560} w={860} h={290} start={0} color={VIO} />
        <Label x={1040} y={575} start={wf(scene, 4, 'quick')} color={VIO}>Quick check</Label>
        <EqSplit x={1040} y={645} size={56} parts={[[T`10 \text{ outside angles} \to 360^\circ`, wf(scene, 4, 'outside')]]} />
        <EqSplit x={1040} y={740} size={56} parts={[[T`360^\circ \div 10`, wf(scene, 4, 'over')], [T`= 36^\circ`, wf(scene, 4, 'thirty-six')], [<span key="c" style={{ color: OK, fontSize: 56 }}>✓</span>, wf(scene, 4, 'thirty-six', 0, 10)]]} lastColor={OK} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const along = (pts: Pt[], t: number): { pts: Pt[]; pen: Pt } => {
  const loop = [...pts, pts[0]];
  const lens = loop.slice(1).map((p, i) => Math.hypot(p[0] - loop[i][0], p[1] - loop[i][1]));
  const tot = lens.reduce((a, b) => a + b, 0);
  let d = t * tot;
  const out: Pt[] = [loop[0]];
  for (let i = 0; i < lens.length; i++) {
    if (d >= lens[i]) {
      d -= lens[i];
      out.push(loop[i + 1]);
    } else {
      const p = lerp(loop[i], loop[i + 1], d / lens[i]);
      out.push(p);
      return { pts: out, pen: p };
    }
  }
  return { pts: out, pen: loop[loop.length - 1] };
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const e = ease(f, L3, 26) * (1 - ease(f, L4, 22));
  const g0 = geom(10, 480, 470, 200);
  const g = zoomOn(10, (q) => q.P[0], lerp(g0.P[0], [620, 470], e), 1 + e);
  const P = g.P, Tp = g.T, tip = g.T[9];
  const pr = ease(f, wf(scene, 0, 'trace'), 85);
  const tr = along(outline(g), pr);
  const s = 1 + e;
  const w144 = wg(P[0], P[1], P[9]);
  const wA = wg(P[0], P[9], tip);
  const wB = wg(P[0], P[1], Tp[0]);
  const wd = wf(scene, 2, 'outside');
  const tipsAt = wf(scene, 1, 'tips');
  const dentsAt = wf(scene, 1, 'dents');
  return (
    <>
      <Svg clip={[0, 110, 920, 750]}>
        <StarFig g={g} dashed={f >= dentsAt - 10} />
        <polyline points={pstr(tr.pts)} fill="none" stroke={VIO} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" opacity={1 - ease(f, tipsAt, 10) * 0.6} />
        {pr < 1 && f > wf(scene, 0, 'trace') && <circle cx={tr.pen[0]} cy={tr.pen[1]} r={16} fill={AMB} stroke="#fff" strokeWidth={4} />}
        {Tp.map((p, k) => <Dot key={k} p={p} start={tipsAt + k * 3} color={BLU} />)}
        {P.map((p, k) => <Dot key={k} p={p} start={dentsAt + k * 3} color={ORG} />)}
        <Wedge w={w144} r={38 * s} start={wf(scene, 2, 'corner')} end={L4} color={GRN} fill={0.28} />
        <Wedge w={wA} r={50 * s} start={wd} end={L4} color={AMB} fill={0.45} />
        <Wedge w={wB} r={50 * s} start={wd} end={L4} color={AMB} fill={0.45} />
        <Txt x={wp(wA, 95 * s)[0]} y={wp(wA, 95 * s)[1]} start={wd} end={L4} size={48} color={AMB}>36°</Txt>
        <Txt x={wp(wB, 95 * s)[0]} y={wp(wB, 95 * s)[1]} start={wd} end={L4} size={48} color={AMB}>36°</Txt>
        <Txt x={wp(w144, 135)[0]} y={wp(w144, 135)[1]} start={wf(scene, 2, 'forty-four')} end={L4} size={52} color={GRN}>144°</Txt>
      </Svg>
      <Chip x={960} y={150} start={wf(scene, 0, 'twenty')} end={L3} color={VIO} soft>20 corners</Chip>
      <Chip x={960} y={250} start={tipsAt} end={L3} color={BLU}>10 tips</Chip>
      <Chip x={960} y={350} start={dentsAt} end={L3} color={ORG}>10 dents</Chip>
      <EqSplit x={960} y={200} end={L4} parts={[[T`36^\circ + 36^\circ`, wd], [T`= 72^\circ`, wf(scene, 2, 'seventy-two')]]} lastColor={AMB} />
      <EqSplit x={960} y={320} end={L4} parts={[[T`144^\circ`, wf(scene, 2, 'forty-four')], [T`+ 72^\circ`, wf(scene, 2, 'seventy-two')], [T`= 216^\circ`, wf(scene, 2, 'sixteen')]]} lastColor={OK} />
      <EqSplit x={960} y={170} parts={[[T`(20 - 2)`, wf(scene, 3, 'add')], [T`\times 180^\circ`, wf(scene, 3, 'times')]]} end={L8} />
      <EqSplit x={960} y={260} parts={[[T`18`, wf(scene, 3, 'eighteen')], [T`\times 180^\circ`, wf(scene, 3, 'one')], [T`= 3240^\circ`, wf(scene, 3, 'thousand')]]} end={L8} />
      <Chip x={960} y={350} start={wf(scene, 4, 'dents')} end={L8} color={VIO} soft>works for dented shapes too</Chip>
      <EqSplit x={960} y={450} parts={[[T`10 \times 216^\circ`, wf(scene, 4, 'take')], [T`= 2160^\circ`, wf(scene, 4, 'thousand')]]} end={L8} />
      <EqSplit x={960} y={550} parts={[[T`3240^\circ`, wf(scene, 5, 'thousand')], [T`- 2160^\circ`, wf(scene, 5, 'minus')], [T`= 1080^\circ`, wf(scene, 5, 'is')]]} end={L8} />
      <EqSplit x={960} y={650} parts={[[T`1080^\circ`, wf(scene, 6, 'thousand')], [T`\div 10`, wf(scene, 6, 'over')], [T`= 108^\circ`, wf(scene, 6, 'one', 1)]]} lastColor={OK} end={L8} />
      <Chip x={960} y={760} start={wf(scene, 6, 'same')} end={L8} color={OK}>Same answer!</Chip>
      <Label x={960} y={600} start={wf(scene, 7, 'when')} color={VIO} size={52}>When to use it</Label>
      <Chip x={960} y={690} start={wf(scene, 7, 'dents')} color={VIO} soft>the dents are easy to measure</Chip>
      {void L5}
      {void L6}
      {void L7}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const k = ease(f, L(4), 24);
  const g = view(10, 1.5 - 0.5 * k, 470 + (715.1 - 470) * k);
  const P = g.P, Tp = g.T, tip = g.T[9];
  const a0 = wg(P[0], P[9], tip);
  const a9 = wg(P[9], P[0], tip);
  const thin: Wg = { v: tip, a1: Math.PI - Math.PI / 10, d: Math.PI / 5 };
  const w144 = wg(P[0], P[1], P[9]);
  const l0 = lab(P[0], 95, 5);
  const l9 = lab(P[9], 95, -5);
  const hdr = (i: number, label: string, x: number) => (
    <Chip x={x} y={140} start={L(i)} color={RED} soft size={52}>{label}</Chip>
  );
  const dotsAt = wf(scene, 5, 'tips');
  return (
    <>
      <Svg clip={[0, 110, 840, 750]}>
        <StarFig g={g} />
        <Wedge w={a0} r={75} start={wf(scene, 0, 'thirty-six')} end={L(1)} color={AMB} fill={0.45} />
        <Txt x={l0[0]} y={l0[1]} start={wf(scene, 0, 'thirty-six')} end={L(1)} anchor="start" size={52} color={AMB}>36°</Txt>
        <Wedge w={thin} r={140} start={wf(scene, 0, 'takes')} end={L(1)} color={RED} fill={0.4} />
        <Wedge w={a0} r={75} start={wf(scene, 1, 'adds')} end={L(2)} color={AMB} fill={0.45} />
        <Wedge w={a9} r={75} start={wf(scene, 1, 'adds')} end={L(2)} color={AMB} fill={0.45} />
        <Wedge w={a0} r={75} start={wf(scene, 2, 'away')} end={L(3)} color={AMB} fill={0.45} />
        <Wedge w={w144} r={70} start={wf(scene, 3, 'corner')} end={L(4)} color={GRN} fill={0.35} sw={7} />
        <Txt x={wp(w144, 150)[0]} y={wp(w144, 150)[1]} start={wf(scene, 3, 'real')} end={L(4)} size={52} color={GRN}>144°</Txt>
        {range(10).flatMap((j) => [
          <circle key={`a${j}`} cx={P[j][0]} cy={P[j][1]} r={16} fill="none" stroke={RED} strokeWidth={6} opacity={ease(f, wf(scene, 4, 'treated') + j * 2, 6) * (1 - ease(f, dotsAt, 8))} />,
          <circle key={`b${j}`} cx={Tp[j][0]} cy={Tp[j][1]} r={16} fill="none" stroke={RED} strokeWidth={6} opacity={ease(f, wf(scene, 4, 'treated') + j * 2 + 1, 6) * (1 - ease(f, dotsAt, 8))} />,
        ])}
        {Tp.map((p, j) => <Dot key={`t${j}`} p={p} start={dotsAt + j * 2} color={BLU} />)}
        {P.map((p, j) => <Dot key={`d${j}`} p={p} start={dotsAt + 10 + j * 2} color={ORG} />)}
      </Svg>
      {hdr(0, 'A 36°', 880)}
      {hdr(1, 'B 72°', 1110)}
      {hdr(2, 'D 144°', 1340)}
      {hdr(4, 'E 162°', 1600)}
      <Strike x={870} y={170} w={200} start={wf(scene, 0, 'not')} />
      <Strike x={1100} y={170} w={200} start={wf(scene, 1, 'stops') + 10} />
      <Strike x={1330} y={170} w={230} start={wf(scene, 2, 'thirty-six', 0, 14)} />
      <Strike x={1590} y={170} w={250} start={wf(scene, 5, 'equal')} />
      <Card x={880} y={260} w={980} h={520} start={L(0)} />
      {/* A */}
      <Win from={L(0)} to={L(1)}>
        <Eq x={920} y={300} start={wf(scene, 0, 'thirty-six')} tex={T`36^\circ`} size={110} color={RED} />
        <Label x={920} y={460} w={900} start={wf(scene, 0, 'takes')} size={52}>one outside angle used as the tip</Label>
        <Label x={920} y={600} w={900} start={wf(scene, 0, 'wide')} size={52} color={RED}>but these tips are wide, not needle sharp</Label>
      </Win>
      {/* B */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={920} y={320} parts={[[T`36^\circ + 36^\circ`, wf(scene, 1, 'two')], [T`= 72^\circ`, wf(scene, 1, 'angles')]]} />
        <Label x={920} y={470} w={900} start={wf(scene, 1, 'stops')} size={52} color={RED}>then stops</Label>
        <EqSplit x={920} y={580} parts={[[T`\text{next: } 180^\circ - 72^\circ`, wf(scene, 1, 'one', 0, 6)]]} color={OK} />
      </Win>
      {/* D */}
      <Win from={L(2)} to={L(4)}>
        <EqSplit x={920} y={310} parts={[[T`180^\circ`, wf(scene, 2, 'one', 1)], [T`- 36^\circ`, wf(scene, 2, 'thirty-six')], [T`= 144^\circ`, wf(scene, 2, 'thirty-six', 0, 10)]]} lastColor={RED} />
        <Label x={920} y={450} w={900} start={wf(scene, 3, 'real')} size={52}>a real angle in the picture</Label>
        <Label x={920} y={590} w={900} start={wf(scene, 3, 'just')} size={52} color={RED}>just not the tip</Label>
      </Win>
      {/* E */}
      <Win from={L(4)} to={INF}>
        <Eq x={920} y={300} start={wf(scene, 4, 'one')} tex={T`162^\circ`} size={110} color={RED} />
        <Label x={920} y={440} w={900} start={wf(scene, 4, 'twenty-sided')} size={52}>20 equal corners?</Label>
        <EqSplit x={920} y={560} parts={[[T`3240^\circ`, wf(scene, 5, 'thousand')], [T`\div 20`, wf(scene, 5, 'twenty')], [T`= 162^\circ`, wf(scene, 5, 'sixty-two')]]} lastColor={RED} />
        <Label x={920} y={670} w={900} start={wf(scene, 5, 'but')} size={52} color={RED}>tips and dents are not equal</Label>
      </Win>
    </>
  );
};

// ---------- variant (12 sides) ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = geom(12, 960, 480, 230);
  const tip = g.T[11];
  return (
    <>
      <Svg>
        <StarFig g={g} />
        <Txt x={tip[0] + 55} y={tip[1]} start={wf(scene, 1, 'tip')} size={120} color={VIO} pulse>?</Txt>
      </Svg>
      <Chip x={140} y={250} start={wf(scene, 0, 'twelve')} color={GRN}>12 sides</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = geom(12, 480, 650, 140);
  return (
    <>
      <Svg>
        <StarFig g={g} />
      </Svg>
      <QCard w={1300} y={130} text />
      <Countdown scene={scene} seconds={5} x={1620} y={400} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = view(12, 1.5, 560);
  const P = g.P, tip = g.T[11];
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const a0 = wg(P[0], P[11], tip);
  const a1 = wg(P[11], P[0], tip);
  const aT = wg(tip, P[0], P[11]);
  const l0 = lab(P[0], 95, 5);
  const l1 = lab(P[11], 95, -5);
  const lt = lab(tip, 45, 0);
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  return (
    <>
      <Svg clip={[0, 110, 900, 750]}>
        <StarFig g={g} />
        <Wedge w={a0} r={60} start={wf(scene, 1, 'thirty')} color={AMB} fill={0.45} />
        <Wedge w={a1} r={60} start={wf(scene, 1, 'thirty')} color={AMB} fill={0.45} />
        <Txt x={l0[0]} y={l0[1]} start={wf(scene, 1, 'thirty')} anchor="start" size={52} color={AMB}>30°</Txt>
        <Txt x={l1[0]} y={l1[1]} start={wf(scene, 1, 'thirty')} anchor="start" size={52} color={AMB}>30°</Txt>
        <Wedge w={aT} r={65} start={L3 + 10} color={f >= L4 ? OK : VIO} fill={0.4} />
        <Txt x={lt[0]} y={lt[1]} start={L3 + 12} end={L4} anchor="start" size={80} color={VIO} pulse>?</Txt>
        <Txt x={lt[0]} y={lt[1]} start={L4 + 2} anchor="start" size={64} color={OK}>120°</Txt>
      </Svg>
      <EqSplit x={960} y={170} parts={[[T`(12 - 2)`, wf(scene, 0, 'twelve')], [T`\times 180^\circ`, wf(scene, 0, 'triangles')], [T`= 1800^\circ`, wf(scene, 0, 'thousand')]]} />
      <EqSplit x={960} y={270} parts={[[T`1800^\circ`, wf(scene, 0, 'shared')], [T`\div 12`, wf(scene, 0, 'twelve', 1)], [T`= 150^\circ`, wf(scene, 0, 'fifty')]]} />
      <EqSplit x={960} y={400} parts={[[T`180^\circ`, wf(scene, 1, 'one')], [T`- 150^\circ`, wf(scene, 1, 'one', 1)], [T`= 30^\circ`, wf(scene, 1, 'thirty')]]} lastColor={AMB} />
      <EqSplit x={960} y={500} parts={[[T`360^\circ`, wf(scene, 1, 'three')], [T`\div 12`, wf(scene, 1, 'twelve')], [T`= 30^\circ`, wf(scene, 1, 'agrees')], [<span key="c" style={{ color: OK, fontSize: 56 }}>✓</span>, wf(scene, 1, 'agrees', 0, 6)]]} lastColor={AMB} />
      <EqSplit x={960} y={640} parts={[[T`180^\circ`, wf(scene, 2, 'one')], [T`- 30^\circ`, wf(scene, 2, 'thirty')], [T`- 30^\circ`, wf(scene, 2, 'thirty', 1)], [T`= 120^\circ`, L4 + 4]]} lastColor={OK} />
      <Confetti x={1400} y={400} start={end} seed={12} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = view(10, 1.5, 520);
  const P = g.P, tip = g.T[9];
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const a0 = wg(P[0], P[9], tip);
  const a9 = wg(P[9], P[0], tip);
  const aT = wg(tip, P[0], P[9]);
  return (
    <>
      <Svg clip={[0, 110, 900, 750]}>
        <StarFig g={g} />
        <Seg a={P[0]} b={P[9]} start={wf(scene, 0, 'side')} dur={14} color={OK} w={14} />
        <Wedge w={a0} r={60} start={wf(scene, 1, 'base')} color={AMB} fill={0.45} />
        <Wedge w={a9} r={60} start={wf(scene, 1, 'base')} color={AMB} fill={0.45} />
        <Wedge w={aT} r={65} start={wf(scene, 1, 'tip')} color={OK} fill={0.35} />
      </Svg>
      <Label x={960} y={240} w={900} start={wf(scene, 0, 'each')} end={L2} size={64} weight={900}>Each tip stands on one side of the polygon</Label>
      <EqSplit x={940} y={240} size={52} parts={[[T`\text{tip} =`, wf(scene, 1, 'tip')], [T`180^\circ`, wf(scene, 1, 'one')], [T`- 2 \times`, wf(scene, 1, 'two')], [T`(\text{outside angle})`, wf(scene, 1, 'two', 0, 4)]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Shine on!" />
      {void L3}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corner': Corner,
  'sol1-tip': SolTip,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ten-pointed star with a red "?" arc at the right tip. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = geom(10, 290, 290, 215);
  const tip = g.T[9];
  const w = wg(tip, g.P[0], g.P[9]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How', <span key="p" style={{ color: RED }}>Pointy?</span>]}>
      <svg width={660} height={580} viewBox="0 0 660 580">
        <StarFig g={g} />
        <path d={wedgeD(w, 120)} fill={RED} fillOpacity={0.35} stroke={RED} strokeWidth={8} strokeLinejoin="round" />
        <text x={tip[0] + 18} y={tip[1]} fontSize={150} fontWeight={900} fill={RED} dominantBaseline="central" stroke="#fff" strokeWidth={12} paintOrder="stroke" style={{ fontFamily: 'inherit' }}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
