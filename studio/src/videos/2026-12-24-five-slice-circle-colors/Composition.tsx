import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-five-slice-circle-colors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
type Col = 'R' | 'Y' | 'B' | 'G';
const PAL: Record<Col, string> = { R: '#f2555a', Y: '#f5b82e', B: '#4a7cf6', G: '#2fb36b' };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the spoken word `word` (nth occurrence) in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}"#${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, from = 0) => {
  const ws = WS(s, i);
  let k = 0;
  while (k < ws.length && s.lines[i].from + ws[k][1] < from) k++;
  return words.split(' ').map((w) => {
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k++][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span style={{ marginLeft: 14 }}>{t}</span>;

// ---------- text building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX; the leading {} spaces an operator as in one whole row. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={i ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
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

// ---------- the circle, and the row it unrolls into ----------
type P2 = [number, number];
type Cell = { pts: P2[]; mid: P2 };
type Spec = { col?: Col; at?: number; tag?: string[]; tagAt?: number; tagCol?: string; tagSize?: number; tint?: string; tintAt?: number; tintEnd?: number };

const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: o }} viewBox="0 0 1920 1080">{children}</svg>
);

/** n pieces in a band, each bent by `phi` degrees (360/n closes the circle, ~0 is a straight row). `mid` = middle of the band's lowest piece;
 *  w = piece width along the centre line, h = band height. Pieces run left to right (counterclockwise once closed). `rot` turns it clockwise. */
const band = (n: number, phi: number, w: number, h: number, mid: P2, rot = 0): Cell[] => {
  const rad = Math.PI / 180;
  const ph = Math.max(phi, 0.01) * rad;
  const R = w / ph;
  const p = (a: number, r: number): P2 => [mid[0] + r * Math.sin(a), mid[1] - R + r * Math.cos(a)];
  return Array.from({ length: n }, (_, j) => {
    const a0 = (j - n / 2) * ph - rot * rad;
    const arc = (r: number) => Array.from({ length: 25 }, (_, i) => p(a0 + (ph * i) / 24, r));
    return { pts: [...arc(R + h / 2), ...arc(Math.max(0, R - h / 2)).reverse()], mid: p(a0 + ph / 2, R + 0.12 * h * Math.min(1, phi / 72)) };
  });
};
const pieW = (r: number, n: number) => (Math.PI * r) / n;
/** Equal slices, listed clockwise from the top. */
const pie = (c: P2, r: number, n = 5, rot = 0) => band(n, 360 / n, pieW(r, n), r, [c[0], c[1] + r / 2], rot).reverse();
const row = (n: number, w: number, c: P2, h = w) => band(n, 0, w, h, c);

const STROKE = '#5b6478';
const Fig: React.FC<{ cells: Cell[]; specs?: Spec[]; size?: number; sw?: number; lines?: number; o?: number }> = ({ cells, specs = [], size = 72, sw = 7, lines = 1, o = 1 }) => {
  const f = useCurrentFrame();
  const d = (c: Cell) => c.pts.map((p) => p.map((v) => v.toFixed(2)).join(',')).join(' ');
  return (
    <Svg o={o}>
      {cells.map((c, i) => {
        const s = specs[i] ?? {};
        const co = s.col ? ease(f, s.at ?? -30, 8) : 0;
        const to = s.tint ? ease(f, s.tintAt ?? -30, 8) * (1 - ease(f, (s.tintEnd ?? INF) - 8, 8)) : 0;
        const tg = s.tag ? ease(f, s.tagAt ?? -30, 8) : 0;
        const ts = s.tagSize ?? 48, lh = 50;
        return (
          <g key={i}>
            <polygon points={d(c)} fill="#fff" />
            {to > 0 && <polygon points={d(c)} fill={s.tint} opacity={0.32 * to} />}
            {s.col && co > 0 && <polygon points={d(c)} fill={PAL[s.col]} opacity={co} />}
            <polygon points={d(c)} fill="none" stroke={STROKE} strokeWidth={sw} strokeLinejoin="round" opacity={lines} />
            {s.col && co > 0 && <text x={c.mid[0]} y={c.mid[1] + size * 0.35} textAnchor="middle" fontSize={size} fontWeight={900} fill={s.col === 'Y' ? C.ink : '#fff'} opacity={co}>{s.col}</text>}
            {tg > 0 && s.tag!.map((t, k) => (
              <text key={k} x={c.mid[0]} y={c.mid[1] + ts * 0.35 + (k - (s.tag!.length - 1) / 2) * lh} textAnchor="middle" fontSize={ts} fontWeight={900} fill={s.tagCol ?? C.ink} opacity={tg}>{t}</text>
            ))}
          </g>
        );
      })}
    </Svg>
  );
};
const cols = (s: string, start = -30, step = 0): Spec[] => [...s].map((c, i) => (c === '-' ? {} : { col: c as Col, at: start + i * step }));

const onRim = (c: P2, r: number, deg: number): P2 => [c[0] + r * Math.sin((deg * Math.PI) / 180), c[1] - r * Math.cos((deg * Math.PI) / 180)];
/** Highlight border k (it sits at 72k degrees, clockwise from the top), optionally with a badge on it. */
const Border: React.FC<{ c: P2; r: number; k: number; start: number; end?: number; color?: string; badge?: string }> = ({ c, r, k, start, end = INF, color = C.amber, badge }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = onRim(c, r, 72 * k);
  const p = ease(f, start, 12);
  const [bx, by] = onRim(c, r * 0.62, 72 * k);
  return (
    <Svg o={1 - ease(f, end - 7, 7)}>
      <line x1={c[0]} y1={c[1]} x2={c[0] + (x - c[0]) * p} y2={c[1] + (y - c[1]) * p} stroke={color} strokeWidth={18} strokeLinecap="round" />
      {badge && (
        <g transform={`translate(${bx} ${by}) scale(${pop(f, start + 8)})`}>
          <circle r={40} fill="#fff" stroke={color} strokeWidth={6} />
          <text y={20} textAnchor="middle" fontSize={56} fontWeight={900} fill={RED}>{badge}</text>
        </g>
      )}
    </Svg>
  );
};
const Point: React.FC<{ c: P2; start: number; end?: number }> = ({ c, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg o={1 - ease(f, end - 7, 7)}>
      <circle cx={c[0]} cy={c[1]} r={20 * pop(f, start)} fill={VIO} />
      <circle cx={c[0]} cy={c[1]} r={44 * pop(f, start) + 6 * Math.sin((f - start) / 6)} fill="none" stroke={VIO} strokeWidth={7} />
    </Svg>
  );
};
/** Arc outside the rim, from a0 to a1 degrees clockwise from the top. */
const RimArc: React.FC<{ c: P2; r: number; a0: number; a1: number; start: number; dur?: number; end?: number; color?: string; arrow?: boolean }> = ({ c, r, a0, a1, start, dur = 30, end = INF, color = VIO, arrow }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = a0 + (a1 - a0) * Math.max(0.02, ease(f, start, dur));
  const [x0, y0] = onRim(c, r, a0), [x1, y1] = onRim(c, r, a);
  return (
    <Svg o={1 - ease(f, end - 7, 7)}>
      <path d={`M ${x0} ${y0} A ${r} ${r} 0 ${a - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" />
      {arrow && <polygon points="30,0 -12,-24 -12,24" fill={color} transform={`translate(${x1} ${y1}) rotate(${a})`} />}
    </Svg>
  );
};

const Dots: React.FC<{ x: number; y: number; cols: string; starts: number[]; gap?: number }> = ({ x, y, cols: cs, starts, gap = 110 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {[...cs].map((c, i) => f >= starts[i] && (
        <g key={i} transform={`translate(${x + i * gap} ${y}) scale(${pop(f, starts[i])})`}>
          <circle r={42} fill={PAL[c as Col]} />
          <text y={17} textAnchor="middle" fontSize={48} fontWeight={900} fill={c === 'Y' ? C.ink : '#fff'}>{c}</text>
        </g>
      ))}
    </Svg>
  );
};
/** A crayon, tip up, centred on (x, y): 64 × 260 at scale 1. */
const Crayon: React.FC<{ x: number; y: number; col: Col; rot?: number; k?: number }> = ({ x, y, col, rot = 0, k = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <polygon points="-22,-78 22,-78 9,-126 -9,-126" fill={PAL[col]} />
    <rect x={-32} y={-80} width={64} height={210} rx={10} fill={PAL[col]} />
    <rect x={-32} y={-52} width={64} height={154} fill="rgba(255,255,255,0.35)" />
    <path d="M-32 -40 H32 M-32 90 H32" stroke="rgba(0,0,0,0.35)" strokeWidth={6} />
  </g>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  // lib/ui Mark changes the font weight, which re-wraps this long card
  const mk = (on: number, t: string) => <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${100 * ease(f, on, 18)}% 100%`, backgroundRepeat: 'no-repeat' }}>{t}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, 0, 8) }}>
      A circle is cut into {mk(m[0] ?? INF, '5 equal parts')}, as shown. Each part is colored {mk(m[1] ?? INF, 'red, yellow or blue')}. Regions that {mk(m[2] ?? INF, 'share a border must be different colors')}. Regions that {mk(m[3] ?? INF, 'meet at only one point may be the same color')}. Not every color has to be used. How many colorings are there?
    </div>
  );
};
const CHOICES = ['30', '32', '48', '96', '243'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${(1 + 0.12 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12, fontWeight: 900 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const BIG: { c: P2; r: number } = { c: [440, 440], r: 280 };
const SM: { c: P2; r: number } = { c: [400, 480], r: 240 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = wd(scene, 0, 'five');
  const g = wd(scene, 0, 'how');
  const c: P2 = [560, 480];
  return (
    <>
      <Fig cells={pie(c, 280)} lines={ease(f, cut, 14)} />
      <Svg><circle cx={c[0]} cy={c[1]} r={280} fill="none" stroke={STROKE} strokeWidth={7} /></Svg>
      <Svg>{(['R', 'Y', 'B'] as Col[]).map((k, i) => <Crayon key={k} col={k} x={1180 + i * 190} y={360 + (1 - ease(f, i * 5, 14)) * 60} rot={-8 + i * 8} k={1.35} />)}</Svg>
      <div style={{ position: 'absolute', left: 1370, top: 640, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, g, 12)})`, opacity: ease(f, g, 10), background: VIO, color: '#fff', borderRadius: 999, padding: '10px 48px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.18)' }}>How many ways?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const five = wd(scene, 1, 'five'), share = wd(scene, 2, 'share'), red = wd(scene, 2, 'red'), L3 = at(scene, 3);
  const pulses = [wd(scene, 4, 'thirty'), wd(scene, 4, 'thirty-two'), wd(scene, 4, 'forty-eight'), wd(scene, 4, 'ninety-six'), wd(scene, 4, 'two')];
  return (
    <>
      <Fig cells={pie(BIG.c, BIG.r)} specs={Array.from({ length: 5 }, (_, i) => ({ tint: VIO, tintAt: five + i * 9, tintEnd: five + i * 9 + 22 }))} />
      <Border {...BIG} k={1} start={share} end={L3} badge="≠" />
      <Point c={BIG.c} start={wd(scene, 3, 'one')} end={at(scene, 4)} />
      <Dots x={330} y={785} cols="RYB" starts={[red, wd(scene, 2, 'yellow'), wd(scene, 2, 'blue')]} />
      <QCard x={840} y={130} w={1020} m={[five, red, share, wd(scene, 3, 'meet')]} />
      <ChoiceRow x={840} y={715} size={56} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const oth = wd(scene, 1, 'other'), may = wd(scene, 1, 'may');
  const far = (): Spec => ({ tint: GRN, tintAt: oth, tag: ['may', 'match'], tagAt: may });
  const turn = ease(f, wd(scene, 2, 'turned'), 26);
  return (
    <>
      <Win from={0} to={L3}>
        <Fig cells={pie(BIG.c, BIG.r)} specs={[{ tint: VIO, tintAt: wd(scene, 0, 'part') }, {}, far(), far(), {}]} />
        <Border {...BIG} k={1} start={wd(scene, 0, 'two')} end={at(scene, 1)} badge="≠" />
        <Border {...BIG} k={0} start={wd(scene, 0, 'one')} end={at(scene, 1)} badge="≠" />
        <Point c={BIG.c} start={wd(scene, 1, 'center')} />
      </Win>
      <Win from={L3}>
        <Fig cells={pie([225, 400], 175)} specs={cols('RBYBY')} size={64} />
        <Fig cells={pie([625, 400], 175, 5, 72 * turn)} specs={cols('RBYBY')} size={64} />
        <RimArc c={[625, 400]} r={204} a0={0} a1={66} start={wd(scene, 2, 'turned')} dur={26} arrow />
        <Label x={425} y={640} start={wd(scene, 2, 'new')} size={56} weight={900} color={VIO}>2 different colorings</Label>
      </Win>
      <QCard x={840} y={130} w={1020} />
      <ChoiceRow x={840} y={715} size={56} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig cells={pie([250, 450], 195)} />
    <QCard x={480} y={125} w={900} />
    <ChoiceRow x={480} y={738} size={50} />
    <Countdown scene={scene} seconds={5} x={1630} y={510} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TwiceScene: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const red = wd(scene, 1, 'red'), isnt = wd(scene, 1, "isn't");
  const r3 = wd(scene, 2, 'three'), n3 = wd(scene, 2, 'three', 1);
  const six = wd(scene, 2, 'six'), five = wd(scene, 2, 'five');
  const tw = wd(scene, 3, 'twice');
  return (
    <>
      <Fig cells={pie(SM.c, SM.r)} specs={[{ col: 'R', at: red }, { tag: ['not', 'red'], tagAt: isnt }, { col: 'R', at: tw }]} />
      <RimArc c={SM.c} r={SM.r + 34} a0={6} a1={318} start={wd(scene, 1, 'clockwise')} dur={40} arrow />
      <Label x={820} y={160} start={wd(scene, 0, 'how')} center={false} size={64} weight={900}>How many parts can be <span style={{ color: PAL.R }}>red</span>?</Label>
      <Win from={L3} to={L4}>
        <Fig cells={row(6, 150, [1300, 380])}
          specs={[0, 1, 2, 3, 4, 5].map((i) => (i % 2 ? { tag: ['not', 'red'], tagAt: n3 + (i - 1) * 5 } : { col: 'R' as Col, at: r3 + i * 5 }))} />
        <Label x={850} y={510} start={six} center={false} size={60} weight={900}>needs 6 parts</Label>
        <Label x={850} y={600} start={five} center={false} size={60} weight={900} color={RED}>we only have 5 ✗</Label>
      </Win>
      {(['R', 'Y', 'B'] as Col[]).map((c, i) => {
        const s = [tw, wd(scene, 3, 'yellow'), wd(scene, 3, 'blue')][i];
        return (
          <div key={c}>
            <Dots x={870} y={340 + i * 125} cols={c} starts={[s]} />
            <Label x={950} y={305 + i * 125} start={s} center={false} size={60}>at most 2 times</Label>
          </div>
        );
      })}
    </>
  );
};

const Ringed = (t: string) => <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 100, height: 100, borderRadius: '50%', border: `7px solid ${VIO}`, boxSizing: 'border-box' }}><Tex tex={t} size={72} color={VIO} /></span>;

const SplitScene: SceneComponent = ({ scene }) => {
  const tw = wd(scene, 0, 'twice');
  const s = sq(scene, 1, 'five two two one');
  const app = wd(scene, 1, 'lonely');
  return (
    <>
      <Fig cells={pie(SM.c, SM.r)} specs={[...cols('RYRY', tw, 8), { tag: ['?'], tagAt: wd(scene, 0, 'only'), ...(useCurrentFrame() >= s[3] ? { col: 'B' as Col, at: s[3], tag: undefined } : {}) }]} />
      <EqSplit x={820} y={190} size={72} parts={[[T`2 + 2`, wd(scene, 0, 'each')], [T`= 4`, wd(scene, 0, 'four')]]} />
      <Label x={1225} y={206} start={wd(scene, 0, 'only')} center={false} size={56} color={RED}>only 4 of the 5 parts</Label>
      <Dots x={862} y={375} cols="RYB" starts={[0, 5, 10].map((d) => wd(scene, 0, 'three') + d)} />
      <Label x={1225} y={342} start={wd(scene, 0, 'three')} center={false} size={56}>all 3 colors needed</Label>
      <EqSplit x={820} y={510} size={84} parts={[[T`5 ={}`, s[0]], [T`2`, s[1]], [T`+ 2`, s[2]], [T`+{}`, s[3]], [Ringed('1'), s[3]]]} />
      <Chip x={1130} y={650} start={app} color={VIO} size={56}>the lonely color</Chip>
      <RimArc {...SM} r={SM.r + 26} a0={292} a1={356} start={app} dur={14} />
    </>
  );
};

const BuildScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wd(scene, 0, 'gets');
  const L2 = at(scene, 1);
  const step = Math.floor((f - g) / 13); // the marker visits parts 1..5, then rests on the first
  const mark = f < g ? -1 : step < 5 ? step : 0;
  const t3 = wd(scene, 1, 'three'), red = wd(scene, 1, 'red');
  const cyc = f < t3 ? undefined : f >= red ? 'R' : (['R', 'Y', 'B'] as Col[])[Math.min(2, Math.floor((f - t3) / 14))];
  const y1 = wd(scene, 3, 'yellow', 1), b1 = wd(scene, 3, 'blue', 1);
  const four = wd(scene, 2, 'four');
  const fill = f >= b1 ? cols('BYBY', b1, 7) : cols('YBYB', y1, 7);
  const specs: Spec[] = [0, 1, 2, 3, 4].map((i) => {
    if (i === 0 && f >= L2 && cyc) return { col: cyc };
    if (i === mark) return { tint: VIO, tag: ['lonely'], tagCol: VIO };
    return i > 0 ? fill[i - 1] : {};
  });
  const line = (y: number, txt: string, s: number, n: string, ns: number) => (
    <>
      <Label x={820} y={y} start={s} center={false} size={60}>{txt}</Label>
      <Eq x={1470} y={y - 18} start={ns} tex={n} size={76} color={VIO} />
    </>
  );
  return (
    <>
      <Fig cells={pie(SM.c, SM.r)} specs={specs} />
      <RimArc {...SM} r={SM.r + 26} a0={76} a1={356} start={four} dur={30} />
      {line(170, 'Which part?', wd(scene, 0, 'which'), '5', wd(scene, 0, 'five'))}
      {line(280, 'Which color?', wd(scene, 1, 'which'), '3', t3)}
      {line(390, 'Fill the other four?', four, '2', wd(scene, 3, 'two'))}
      <Dots x={1610} y={426} cols="YB" starts={[wd(scene, 2, 'yellow'), wd(scene, 2, 'blue')]} />
      <Win from={y1}><Fig cells={row(4, 110, [1080, 590])} specs={cols('YBYB', y1, 7)} size={60} /></Win>
      <Win from={b1}><Fig cells={row(4, 110, [1080, 740])} specs={cols('BYBY', b1, 7)} size={60} /></Win>
    </>
  );
};

const TotalScene: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'five three two makes');
  const s = wd(scene, 1, 'thirty');
  return (
    <>
      <Fig cells={pie([330, 420], 200)} specs={cols('RBYBY')} />
      <EqSplit x={640} y={350} size={92} end={s} parts={[[T`5`, t[0]], [T`\times 3`, t[1]], [T`\times 2`, t[2]], [T`= {?}`, t[3]]]} />
      <Eq x={640} y={350} start={s} tex={T`5 \times 3 \times 2 = 30`} size={92} />
      <Confetti x={1600} y={420} start={s} seed={3} />
      <Badge x={1600} y={420} value="30" start={s} />
      <ChoiceRow x={500} y={700} size={60} greenAt={wd(scene, 1, 'a')} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const C2: { c: P2; r: number } = { c: [420, 490], r: 220 };
const ROW: P2 = [900, 320];
const RW = 150;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** The 5-piece circle (k = 0) opening at the top into a straight row (k = 1). */
const unroll = (k: number) => band(5, 72 * (1 - k), mix(pieW(C2.r, 5), RW, k), mix(C2.r, RW, k), [mix(C2.c[0], ROW[0], k), mix(C2.c[1] + C2.r / 2, ROW[1], k)]);
const rowX = (i: number) => ROW[0] + (i - 2) * RW;

const RowScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = wd(scene, 0, 'border'), st = wd(scene, 0, 'straighten');
  const k = ease(f, st, 44);
  const two = wd(scene, 1, 'two');
  const e = sq(scene, 2, 'three times two fourth forty-eight');
  return (
    <>
      <Fig cells={unroll(k)} />
      <Border {...C2} k={0} start={cut} end={st} color={RED} />
      <Label x={C2.c[0]} y={185} start={cut} end={st} size={56} weight={900} color={RED}>cut here</Label>
      {[0, 1, 2, 3, 4].map((i) => (
        <Label key={i} x={rowX(i)} y={415} start={i ? two + (i - 1) * 7 : wd(scene, 1, 'three')} size={72} weight={900} color={i ? GRN : VIO}>{i ? '2' : '3'}</Label>
      ))}
      <EqSplit x={rowX(0) - 60} y={590} size={84} parts={[[T`3`, e[0]], [T`\times 2`, e[2]], [T`\times 2 \times 2 \times 2`, e[3]]]} end={e[4]} />
      <EqSplit x={rowX(0) - 60} y={590} size={84} parts={[[T`3 \times 2^{4} = 48`, e[4]]]} />
      <Label x={1130} y={608} start={wd(scene, 2, 'rows')} center={false} size={60}>rows of 5</Label>
    </>
  );
};

const GlueScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const g = wd(scene, 1, 'glue');
  // Bending five pieces by 90 degrees each lays the last one exactly on the first: a circle of four.
  const k = ease(f, g, 62);
  const r = 220;
  const cells = band(5, 90 * k, mix(RW, pieW(r, 4), k), mix(RW, r, k), [mix(ROW[0], C2.c[0], k), mix(ROW[1], C2.c[1] + r / 2, k) + 80 * Math.sin(Math.PI * k)]); // the sag keeps the ends below the chapter pill
  const first = wd(scene, 0, 'first'), last = wd(scene, 0, 'last'), m = wd(scene, 0, 'matching');
  const touch = wd(scene, 0, 'touch');
  const specs = cols('RBYBR', m - 14).map((s, i) => (i === 0 ? { ...s, tint: VIO, tintAt: first } : i === 4 ? { ...s, tint: VIO, tintAt: last } : s));
  const t = ease(f, touch, 20);
  return (
    <>
      <Fig cells={cells} specs={specs} />
      {f >= touch && f < g && (
        <Svg o={1 - ease(f, g - 8, 8)}>
          <path d={`M ${rowX(0)} 405 C ${rowX(0)} 560, ${rowX(4)} 560, ${rowX(4)} 405`} pathLength={100} fill="none" stroke={VIO} strokeWidth={10} strokeDasharray="100 100" strokeDashoffset={100 * (1 - t)} strokeLinecap="round" />
        </Svg>
      )}
      <Label x={ROW[0]} y={535} start={touch} end={g} size={56} weight={900} color={VIO}>these touch in the circle</Label>
      <Chip x={ROW[0]} y={640} center start={wd(scene, 0, "don't")} end={L2 + 8} color={RED} size={56}>matching ends: don't count ✗</Chip>
      <Chip x={820} y={190} start={wd(scene, 1, 'circle')} color={VIO} soft size={60}>a circle of 4 parts</Chip>
      <Label x={820} y={360} start={wd(scene, 2, 'so')} center={false} size={60} weight={900}>Circle of 5:</Label>
      <EqSplit x={820} y={460} size={72} parts={[[T`\mathrm{row}(5)`, wd(scene, 2, 'rows')], [T`- \mathrm{circle}(4)`, wd(scene, 2, 'subtract')]]} />
    </>
  );
};

const ChainScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const t = sq(scene, 0, 'three two one six', wd(scene, 0, 'touch'));
  const u = sq(scene, 1, 'three two cubed twenty-four minus six eighteen');
  const v = sq(scene, 2, 'forty-eight minus eighteen is');
  const s = wd(scene, 3, 'thirty');
  const [n, txt, from] = f < L[1] ? [3, 'RYB', L[0]] as const : f < L[2] ? [4, 'RBYB', L[1]] as const : [5, 'RYBYB', L[2]] as const;
  const lab = (k: number, y: number, st: number) => <Label x={760} y={y + 8} start={st} center={false} size={60} weight={900} color={VIO}>{`circle(${k})`}</Label>;
  return (
    <>
      <Fig cells={pie([400, 480], 220, n)} specs={cols(txt, from, 5)} />
      {lab(3, 170, L[0])}
      <EqSplit x={1070} y={165} size={68} parts={[[T`3`, t[0]], [T`\times 2`, t[1]], [T`\times 1`, t[2]], [T`= 6`, t[3]]]} />
      {lab(4, 310, L[1])}
      <EqSplit x={1070} y={305} size={68} parts={[[T`\mathrm{row}(4) ={}`, wd(scene, 1, 'row')], [T`3`, u[0]], [T`\times 2^{3}`, u[1]], [T`= 24`, u[3]]]} />
      <EqSplit x={1070} y={410} size={68} parts={[[T`24 - 6`, u[4]], [T`= 18`, u[6]]]} />
      {lab(5, 560, L[2])}
      <EqSplit x={1070} y={550} size={76} end={s} parts={[[T`48`, v[0]], [T`- 18`, v[1]], [T`= {?}`, v[3]]]} />
      <EqSplit x={1070} y={550} size={76} parts={[[T`48 - 18 ={}`, s], [T`30`, s]]} lastColor={OK} />
      <Label x={1070} y={670} start={v[0]} center={false} size={52} color={C.muted}>rows of 5 − circles of 4</Label>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const WhenScene: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={220} center start={wd(scene, 0, 'when')} color={GRN} size={64}>When to cut the circle open</Chip>
    <Chip x={960} y={380} center start={wd(scene, 0, 'parts')} color={VIO} soft size={60}>more parts</Chip>
    <Chip x={960} y={510} center start={wd(scene, 0, 'colors')} color={VIO} soft size={60}>more colors</Chip>
    <Label x={960} y={680} start={wd(scene, 0, 'here')} size={60} weight={900}>Here, the lonely color is faster</Label>
  </>
);

// ---------- traps ----------
const TrapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const pos: P2[] = [[40, 130], [980, 130], [40, 490], [980, 490]];
  const st = [L[0] + wd(scene, 0, 'choice') - at(scene, 0), L[1], L[2], L[4]];
  const card = (k: number, head: string, body: React.ReactNode) => (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.55 * (k < 3 ? ease(f, st[k + 1], 10) : 0) }}>
      <Card x={pos[k][0]} y={pos[k][1]} w={900} h={330} start={st[k]} />
      <Label x={pos[k][0] + 36} y={pos[k][1] + 18} start={st[k] + 2} center={false} size={60} weight={900} color={RED}>{head}</Label>
      {body}
    </div>
  );
  const strip = (k: number, n: number) => row(n, 92, [pos[k][0] + 36 + 46 * n, pos[k][1] + 154]);
  const eq = (k: number, parts: Part[]) => <EqSplit x={pos[k][0] + 400} y={pos[k][1] + 14} size={64} parts={parts} />;
  const note = (k: number, s: number, txt: string, dx = 0, end = INF) => <Label x={pos[k][0] + 36 + dx} y={pos[k][1] + 240} start={s} end={end} center={false} size={50} color={RED}>{txt}</Label>;
  const cr = wd(scene, 0, 'row'), match = wd(scene, 0, 'may');
  const e3 = wd(scene, 1, 'three'), ign = wd(scene, 1, 'ignores');
  const b2 = wd(scene, 2, 'two'), bt = wd(scene, 2, 'two', 1), b3 = wd(scene, 3, 'three'), both = wd(scene, 3, 'both');
  const dr = wd(scene, 4, 'six'), d3 = wd(scene, 4, 'three');
  const twos = Array.from({ length: 5 }, (_, i): Spec => ({ tag: [i === 0 && f >= b3 ? '3' : '2'], tagAt: b2 + i * 4, tagCol: i === 0 && f >= b3 ? RED : C.ink, tint: i === 4 ? C.amber : undefined, tintAt: wd(scene, 3, 'last') }));
  const cs = cols('RBYBR', cr + 6).map((c, i) => ({ ...c, at: i === 0 ? wd(scene, 0, 'first') : i === 4 ? wd(scene, 0, 'last') : c.at }));
  const [bx, by] = [pos[2][0] + 36, pos[2][1] + 154];
  return (
    <>
      {card(0, 'C   48', <>
        {eq(0, [[T`3 \times 2^{4} = 48`, cr]])}
        <Win from={cr}><Fig cells={strip(0, 5)} specs={cs} size={56} sw={5} /></Win>
        {note(0, match, 'the ends may match')}
      </>)}
      {card(1, 'E   243', <>
        {eq(1, [[T`3^{5}`, e3], [T`= 243`, wd(scene, 1, 'power')]])}
        <Win from={ign}><Fig cells={strip(1, 5)} specs={Array.from({ length: 5 }, (_, i) => ({ tag: ['3'], tagAt: e3 + i * 4 }))} sw={5} /></Win>
        {note(1, ign, 'no border rule')}
      </>)}
      {card(2, 'B   32', <>
        {eq(2, [[T`2^{5}`, bt], [T`= 32`, wd(scene, 2, 'fifth')]])}
        <Win from={wd(scene, 2, 'every')}><Fig cells={strip(2, 5)} specs={twos} sw={5} /></Win>
        {note(2, b3, 'first part: 3')}
        {note(2, both, 'last part: 2 sides', 340)}
        {f >= both && (
          <Svg o={ease(f, both, 8)}>
            <path d={`M ${bx + 368} ${by - 46} v 92 M ${bx + 460} ${by - 46} v 92`} stroke={RED} strokeWidth={16} strokeLinecap="round" />
          </Svg>
        )}
      </>)}
      {card(3, 'D   96', <>
        {eq(3, [[T`3 \times 2^{5}`, d3], [T`= 96`, wd(scene, 4, 'fifth')]])}
        <Win from={dr}>
          <Fig cells={strip(3, 6)} specs={Array.from({ length: 6 }, (_, i) => ({ tag: [i ? '2' : '3'], tagAt: d3 + i * 6 }))} sw={5} />
          <Svg o={ease(f, dr + 14, 8)}><path d={`M ${pos[3][0] + 504} ${pos[3][1] + 116} l 72 76 m 0 -76 l -72 76`} stroke={RED} strokeWidth={9} strokeLinecap="round" /></Svg>
        </Win>
        {note(3, dr + 14, 'one part too many: we have 5')}
      </>)}
    </>
  );
};

// ---------- variant ----------
const VarText: React.FC<{ x: number; s: number[] }> = ({ x, s }) => (
  <>
    <Chip x={x} y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
    <Label x={x} y={270} start={s[0]} center={false} size={56}>5 parts, 4 colors</Label>
    <Dots x={x + 42} y={410} cols="RYBG" starts={s.slice(1, 5)} />
    <Label x={x} y={490} start={s[5]} center={false} size={56} w={640}>Parts that share a border: different</Label>
    <Label x={x} y={650} start={s[6]} center={false} size={56} weight={900} color={VIO}>Use all 4 colors</Label>
    <Label x={x} y={740} start={s[7]} center={false} size={56} weight={900}>How many colorings?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const border = wd(scene, 0, 'border');
  return (
    <>
      <Fig cells={pie([520, 470], 280)} />
      <Border c={[520, 470]} r={280} k={1} start={border} end={at(scene, 1)} badge="≠" />
      <VarText x={1010} s={[wd(scene, 0, 'four'), wd(scene, 0, 'red'), wd(scene, 0, 'yellow'), wd(scene, 0, 'blue'), wd(scene, 0, 'green'), border, wd(scene, 1, 'every'), wd(scene, 1, 'how')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig cells={pie([330, 470], 240)} />
    <VarText x={680} s={[0, 0, 0, 0, 0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1630} y={510} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = sq(scene, 0, 'twice once each');
  const s2 = sq(scene, 1, 'has two five two ten');
  const s3 = sq(scene, 2, 'counts twice five');
  const col = wd(scene, 3, 'four');
  const s4 = sq(scene, 3, 'three two one six', wd(scene, 3, 'rest'));
  const s5 = sq(scene, 4, 'five four six is');
  const a = wd(scene, 5, 'one');
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const cells = pie(SM.c, SM.r);
  // the matching pair (parts 1 and 3) tries all four colors, then stays green
  const pc = f < col ? undefined : (['R', 'Y', 'B', 'G'] as Col[])[Math.min(3, Math.floor((f - col) / 9))];
  const tint = (s: number, end = INF): Spec => ({ tint: VIO, tintAt: s, tintEnd: end });
  const specs: Spec[] = [
    pc ? { col: pc } : tint(s2[0]),
    { col: 'R', at: s4[0] },
    pc ? { col: pc } : tint(s2[1]),
    f < s4[1] ? tint(s2[1] + 8, L3) : { col: 'Y', at: s4[1] },
    { col: 'B', at: s4[2] },
  ];
  const link = (i: number, s: number, end: number) => {
    if (f < s || f >= end) return null;
    const [p, q] = [cells[0].mid, cells[i].mid];
    return (
      <g opacity={1 - ease(f, end - 8, 8)}>
        <line x1={p[0]} y1={p[1]} x2={mix(p[0], q[0], ease(f, s, 14))} y2={mix(p[1], q[1], ease(f, s, 14))} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
        <circle cx={p[0]} cy={p[1]} r={20} fill={VIO} />
        <circle cx={q[0]} cy={q[1]} r={20 * ease(f, s + 8, 8)} fill={VIO} />
      </g>
    );
  };
  const X = 1240;
  const lab = (y: number, s: number, t: string) => <Label x={780} y={y + 7} start={s} center={false} size={56}>{t}</Label>;
  return (
    <>
      <Fig cells={cells} specs={specs} />
      <Svg>{link(2, s2[1], col)}{link(3, s2[1] + 8, L3)}</Svg>
      {lab(150, wd(scene, 0, 'one'), 'One color twice:')}
      <EqSplit x={X} y={145} size={64} parts={[[T`2`, s1[0]], [T`+ 1 + 1 + 1`, s1[1]], [T`= 5`, s1[2]]]} />
      {lab(265, s2[0], 'Matching parts:')}
      <EqSplit x={X} y={260} size={64} parts={[[T`5`, s2[2]], [T`\times 2`, s2[3]], [T`= 10`, s2[4]]]} />
      {lab(365, s3[0], 'Counted twice:')}
      <EqSplit x={X} y={360} size={64} parts={[[T`10 \div 2`, s3[1]], [T`= 5`, s3[2]], [W('pairs'), wd(scene, 2, 'pairs')]]} />
      {lab(480, L4, 'Their color:')}
      <Eq x={X} y={475} start={col} tex="4" size={64} />
      {lab(580, wd(scene, 3, 'other'), 'The other three:')}
      <EqSplit x={X} y={575} size={64} parts={[[T`3`, s4[0]], [T`\times 2`, s4[1]], [T`\times 1`, s4[2]], [T`= 6`, s4[3]]]} />
      <EqSplit x={780} y={705} size={84} end={a} parts={[[T`5`, s5[0]], [T`\times 4`, s5[1]], [T`\times 6`, s5[2]], [T`= {?}`, s5[3]]]} />
      <EqSplit x={780} y={705} size={84} parts={[[T`5 \times 4 \times 6 ={}`, a], [T`120`, a]]} lastColor={OK} />
      <Chip x={1505} y={715} start={wd(scene, 5, 'colorings')} color={OK} size={56}>colorings ✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const one = wd(scene, 0, 'one');
  return (
    <>
      <Win from={0} to={L2 + 10}>
        <Fig cells={pie(SM.c, SM.r)} specs={cols('RBYBY')} />
        <RimArc {...SM} r={SM.r + 26} a0={4} a1={68} start={one} dur={14} />
        <Label x={1280} y={210} start={wd(scene, 0, 'how')} size={68} weight={900} w={960}><div style={{ textAlign: 'center', textWrap: 'balance' }}>How often can each color appear?</div></Label>
        <EqSplit x={1280} y={450} size={92} center parts={[[T`2 + 2 +{}`, wd(scene, 0, 'here')], [Ringed('1'), one]]} />
        <Chip x={1280} y={630} center start={one} color={VIO} size={60}>one lonely color</Chip>
      </Win>
      <SignOff start={L2 + 10} text="Enjoy every slice!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-twice': TwiceScene,
  'sol1-split': SplitScene,
  'sol1-build': BuildScene,
  'sol1-total': TotalScene,
  'sol2-row': RowScene,
  'sol2-glue': GlueScene,
  'sol2-chain': ChainScene,
  'sol2-when': WhenScene,
  traps: TrapsScene,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: two touching parts colored, the rest "?", three crayons. No number, no lonely part, no full coloring.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', 'Matching', <span key="n" style={{ color: RED }}>Neighbors</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <Fig cells={pie([240, 310], 232)} specs={[{ col: 'R' }, { col: 'B' }, { tag: ['?'], tagSize: 96 }, { tag: ['?'], tagSize: 96 }, { tag: ['?'], tagSize: 96 }]} size={96} />
        <Svg>{(['R', 'Y', 'B'] as Col[]).map((k, i) => <Crayon key={k} col={k} x={585} y={110 + i * 200} rot={78 + i * 8} k={0.56} />)}</Svg>
      </div>
    </div>
  </ThumbFrame>
);
