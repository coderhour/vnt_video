import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-seven-circles-then-forever';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);


type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not said. */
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

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const bump = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pulse?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, pulse = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p * (1 + 0.12 * bump(f, pulse, 24))})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tx: React.FC<{ x: number; y: number; s?: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; it?: boolean; children: React.ReactNode }> = ({ x, y, s = 1, size = 48, fill = C.ink, anchor = 'middle', o = 1, it = false, children }) => (
  <text x={x} y={y} fontSize={size / s} fontWeight={900} fontStyle={it ? 'italic' : 'normal'} fill={fill} textAnchor={anchor} opacity={o} stroke="#fff" strokeWidth={8 / s} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; dash?: string; p?: number; o?: number }> = ({ x1, y1, x2, y2, color = MET, w = 5, dash, p = 1, o = 1 }) => (
  <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />
);
const Fg: React.FC<{ s?: number; tx?: number; ty?: number; o?: number; children: React.ReactNode }> = ({ s = 1, tx = 0, ty = 0, o = 1, children }) => (
  <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={o}>{children}</g>
);
// ---------- geometry (full view, 120 px per unit, y down on screen) ----------
const S3 = Math.sqrt(3);
const P = (x: number, y: number): [number, number] => [80 + 120 * x, 780 - 120 * y];
const [BX, BY] = P(0, 0);
const [CXp] = P(6, 0);
const [AX, AY] = P(3, 3 * S3);
const BIG = { x: AX, y: P(3, S3)[1], r: 120 * S3 }; // (440, 572) r 208
const rk = (k: number) => BIG.r / 3 ** k;
/** Center of little circle k (1..) in chain c (0 top, 1 left, 2 right). */
const cc = (c: number, k: number) => {
  const r = rk(k);
  return c === 0 ? { x: AX, y: AY + 2 * r, r } : c === 1 ? { x: BX + 360 / 3 ** k, y: BY - r, r } : { x: CXp - 360 / 3 ** k, y: BY - r, r };
};
const TRI = `${BX},${BY} ${CXp},${BY} ${AX},${AY}`;
const KW = [5, 3.6, 2, 1.4, 1];

const ENDLESS = [5, 5, 5];
const BANK = [2, 2, 2];
type Hollow = { big?: boolean; chain?: boolean[]; kFrom?: number };
type FigP = {
  s?: number; tx?: number; ty?: number; o?: number;
  n?: number[]; // chain draw progress per chain (0..5, fractional)
  bigO?: number; bigHi?: number; chainHi?: number[]; chainO?: number[];
  hol?: Hollow; red?: number; redFrom?: number; // red: k >= 2 circles glow red (trap D)
  thick?: number; tint?: number; fillO?: number; topOnly?: boolean; zoom?: boolean;
  children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ s = 1, tx = 0, ty = 0, o = 1, n = ENDLESS, bigO = 1, bigHi = 0, chainHi = [0, 0, 0], chainO = [1, 1, 1], hol = {}, red = 0, redFrom = 2, thick = 1, tint = 0, fillO = 1, children }) => {
  const sw = 1 / s;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={o}>
        <polygon points={TRI} fill={VIO} fillOpacity={0.1 * tint} />
        <polygon points={TRI} fill="none" stroke={C.ink} strokeWidth={6 * sw} strokeLinejoin="round" />
        {bigO > 0 && (
          <g opacity={bigO}>
            {bigHi > 0 && <circle cx={BIG.x} cy={BIG.y} r={BIG.r + 9} fill="none" stroke={VIO} strokeOpacity={0.5 * bigHi} strokeWidth={14 * sw} />}
            <circle cx={BIG.x} cy={BIG.y} r={BIG.r} fill={hol.big ? 'none' : VIO} fillOpacity={hol.big ? 0 : 0.16 * fillO} stroke={hol.big ? MET : VIO} strokeWidth={(5 * thick + 3 * bigHi) * sw} strokeDasharray={hol.big ? `${14 * sw} ${10 * sw}` : undefined} />
          </g>
        )}
        {[0, 1, 2].map((c) =>
          [1, 2, 3, 4, 5].map((k) => {
            const p = Math.min(1, Math.max(0, n[c] - (k - 1)));
            if (p <= 0) return null;
            const q = cc(c, k);
            const hole = hol.chain?.[c] || (hol.kFrom !== undefined && k >= hol.kFrom);
            const isRed = red > 0 && k >= redFrom;
            const col = isRed ? RED : GRN;
            const w = KW[k - 1] * (k === 1 ? thick : Math.min(thick, 1.8)) * sw;
            return (
              <g key={`${c}-${k}`} opacity={p * chainO[c]}>
                {(chainHi[c] > 0 || isRed) && <circle cx={q.x} cy={q.y} r={q.r + 6 * sw} fill="none" stroke={col} strokeOpacity={0.55 * Math.max(chainHi[c], red)} strokeWidth={Math.max(10 * sw, 0.3 * q.r)} />}
                <circle cx={q.x} cy={q.y} r={q.r * (0.7 + 0.3 * p)} fill={hole ? 'none' : GRN} fillOpacity={hole ? 0 : 0.28 * fillO} stroke={hole ? MET : col} strokeWidth={w} strokeDasharray={hole ? `${8 * sw} ${6 * sw}` : undefined} />
              </g>
            );
          }),
        )}
        {children}
      </g>
    </svg>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
/** Centered-intro transform for the full figure. */
const BIGV = { s: 1.2, tx: 432, ty: -132 };
const Dot: React.FC<{ x: number; y: number; c?: string; o?: number; r?: number }> = ({ x, y, c = C.ink, o = 1, r = 8 }) => <circle cx={x} cy={y} r={r} fill={c} opacity={o} />;

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x, y, w, sz = 48, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      An equilateral triangle has {mk(g(0), 'side length 6')}. {mk(g(1), 'Its inscribed circle is drawn.')} {mk(g(2), 'In each corner, a chain of circles goes on forever:')} {mk(g(3), 'each touches the two sides at that corner and the circle before it.')} What is the {mk(g(4), 'total area of all the circles, including the inscribed circle')}?
    </div>
  );
};
const CH = [T`3\pi`, T`\dfrac{27\pi}{8}`, T`4\pi`, T`\dfrac{37\pi}{9}`, T`\dfrac{33\pi}{8}`];
const Chip1: React.FC<{ i: number; size?: number; green?: boolean }> = ({ i, size = 48, green = false }) => (
  <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
    <Tex tex={CH[i]} size={size} color={green ? '#fff' : C.ink} />
    {green ? <span>✓</span> : null}
  </div>
);
/** reads[i] = frame choice i is read out (it pulses); greenAt highlights E. */
const ChoiceRow: React.FC<{ x: number; y: number; reads?: number[]; greenAt?: number; size?: number }> = ({ x, y, reads = [], greenAt = INF, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 980, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
      {CH.map((_, i) => (
        <div key={i} style={{ transform: `scale(${1 + 0.09 * bump(f, reads[i] ?? INF, 30)})` }}>
          <Chip1 i={i} size={size} green={i === 4 && f >= greenAt} />
        </div>
      ))}
    </div>
  );
};
const Six: React.FC<{ start: number; s?: number; tx?: number; ty?: number }> = ({ start, s = 1, tx = 0, ty = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={ease(f, start, 8)}>
      <line x1={BX} y1={BY + 14} x2={CXp} y2={BY + 14} stroke={MET} strokeWidth={5} strokeLinecap="round" />
      <Tx x={(BX + CXp) / 2} y={BY + 52} s={s}>6</Tx>
    </g>
  );
};
/** Round zoom lens on the top tip: the top chain at 7x, circles k >= 3 visible as they grow in (n = progress, 0..5). */
const Lens: React.FC<{ id: string; cx: number; cy: number; R?: number; n?: number; start: number; end?: number; glowFrom?: number; glow?: number }> = ({
  id, cx, cy, R = 115, n = 5, start, end = INF, glowFrom = 99, glow = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = 5.5, y0 = AY + 15;
  const X = (x: number) => cx + (x - AX) * sc, Y = (y: number) => cy + (y - y0) * sc;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const yb = AY + 45;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080" opacity={o}>
      <defs><clipPath id={id}><circle cx={cx} cy={cy} r={R - 4} /></clipPath></defs>
      <line x1={AX} y1={AY} x2={cx - R + 6} y2={cy} stroke={AMB} strokeWidth={4} strokeDasharray="10 8" />
      <circle cx={AX} cy={AY} r={20} fill="none" stroke={AMB} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={R} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <path d={`M${X(AX - (yb - AY) * 0.57735)},${Y(yb)} L${X(AX)},${Y(AY)} L${X(AX + (yb - AY) * 0.57735)},${Y(yb)}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {[2, 3, 4, 5].map((k) => {
          const r = rk(k), p = Math.min(1, Math.max(0, n - (k - 1)));
          if (p <= 0) return null;
          const hot = k >= glowFrom;
          const col = hot ? RED : GRN;
          return (
            <g key={k} opacity={p}>
              {hot && <circle cx={X(AX)} cy={Y(AY + 2 * r)} r={r * sc + 4} fill="none" stroke={RED} strokeOpacity={0.5 * glow} strokeWidth={10} />}
              <circle cx={X(AX)} cy={Y(AY + 2 * r)} r={r * sc * (0.7 + 0.3 * p)} fill={col} fillOpacity={0.3} stroke={col} strokeWidth={3} />
            </g>
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.ink} strokeWidth={8} />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t7, , tHere] = [wf(scene, 0, 'seven'), 0, wf(scene, 0, 'here')];
  const lit = Array.from({ length: 7 }, (_, i) => t7 + Math.round((i * (tHere - t7)) / 6));
  const count = lit.filter((t) => f >= t).length;
  const circles = [{ x: BIG.x, y: BIG.y, r: BIG.r }, ...[0, 1, 2].map((c) => cc(c, 1)), ...[0, 1, 2].map((c) => cc(c, 2))];
  const tDots = wf(scene, 0, 'never end');
  const g1 = bump(f, at(scene, 1, 0.1), 50);
  const tips = [{ x: AX, y: AY, dx: 0, dy: 1 }, { x: BX, y: BY, dx: 0.866, dy: -0.5 }, { x: CXp, y: BY, dx: -0.866, dy: -0.5 }];
  return (
    <>
      <Fig {...BIGV} n={BANK} chainHi={[g1, g1, g1]} bigHi={g1}>
        {circles.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.r + 7} fill="none" stroke={AMB} strokeWidth={7} strokeOpacity={bump(f, lit[i], 26)} />)}
        {tips.map((t, c) => [0.78, 0.5, 0.22].map((d, j) => <circle key={`${c}${j}`} cx={t.x + t.dx * d * rk(2)} cy={t.y + t.dy * d * rk(2)} r={4.5 - j} fill={AMB} opacity={ease(f, tDots + 6 * j, 8)} />))}
      </Fig>
      {count > 0 && <Chip x={1620} y={380} start={t7} color={GRN} soft size={56} center>{count} {count === 1 ? 'circle' : 'circles'}</Chip>}
      <Chip x={1620} y={510} start={tDots} color={AMB} soft size={56} center>… and on</Chip>
      <Chip x={290} y={380} start={at(scene, 1, 0.45)} color={VIO} soft size={56} center>total area = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tp = [P(1.5, 1.5 * S3), P(4.5, 1.5 * S3), P(3, 0)];
  const c1 = cc(0, 1);
  const pulseDots = bump(f, wf(scene, 3, 'two sides'), 60);
  const pd = [wf(scene, 3, 'two sides'), wf(scene, 3, 'two sides', 0, 8), wf(scene, 3, 'circle before')];
  const pts = [[c1.x + c1.r * 0.866, c1.y - c1.r * 0.5], [c1.x - c1.r * 0.866, c1.y - c1.r * 0.5], [AX, BIG.y - BIG.r]];
  const tT = wf(scene, 1, 'all three sides');
  const dr = ease(f, L(2, 0.15), 70) * 2;
  return (
    <>
      <Fig n={[dr, dr, dr]} bigHi={f < L(2) ? bump(f, wf(scene, 1, 'inscribed'), 50) : 0}>
        <Six start={wf(scene, 0, 'side length')} />
        {tp.map(([x, y], i) => <Dot key={i} x={x} y={y} c={VIO} o={ease(f, tT, 8) * (f < L(2) ? 1 : 0)} r={11} />)}
        {f >= pd[0] && pts.map(([x, y], i) => (
          <Dot key={i} x={x} y={y} c={AMB} r={9 + 7 * pulseDots} o={ease(f, pd[i], 6) * (1 - ease(f, L(4) - 6, 6))} />
        ))}
      </Fig>
      <QCard x={880} y={100} w={980} m={[wf(scene, 0, 'side length'), wf(scene, 1, 'inscribed circle'), wf(scene, 2, 'endless chain'), wf(scene, 3, 'two sides'), wf(scene, 4, 'total area')]} start={4} />
      <ChoiceRow x={880} y={700} reads={[wf(scene, 5, 'choice a'), wf(scene, 5, 'choice b'), wf(scene, 5, 'choice c'), wf(scene, 6, 'choice d'), wf(scene, 6, 'choice e')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const h = (a: number) => bump(f, a, 40);
  const tGo = wf(scene, 0, 'go on forever');
  const n = 2 + 3 * ease(f, tGo, 80);
  const tw = wf(scene, 0, 'first two');
  return (
    <>
      <Fig n={[n, n, n]} bigHi={h(tw)} chainHi={[h(tw), h(tw + 8), h(tw + 16)]} tint={ease(f, wf(scene, 1, 'fits inside'), 14)}>
        <Six start={-20} />
      </Fig>
      <Lens id="lensAsked" cx={700} cy={290} n={n} start={tGo - 6} />
      <QCard x={880} y={100} w={980} />
      <ChoiceRow x={880} y={700} />
      <Chip x={900} y={590} start={wf(scene, 1, 'inside one triangle')} color={VIO} soft size={48}>all inside one triangle</Chip>
    </>
  );
};

const SmallQ: React.FC = () => (
  <>
    <QCard x={60} y={125} w={1200} />
    <ChoiceRow x={60} y={560} />
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.32} tx={1499} ty={62} n={BANK} />
    <SmallQ />
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);

// ---------- sol1-tip: zoom on the top corner ----------
const SOL = (s: number) => ({ s, tx: AX - s * AX, ty: 150 - s * AY });
const Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const z = ease(f, wf(scene, 0, 'zoom in'), 45);
  const s = 1 + z;
  const tr = SOL(s);
  const sw = 1 / s;
  const c1 = cc(0, 1);
  const T1 = { x: AX + c1.r * 0.866, y: c1.y - c1.r * 0.5 };
  const m1 = AY + c1.r, m3 = AY + 3 * c1.r;
  const o1 = ease(f, wf(scene, 1, 'center'), 10);
  const a = (t: number) => ease(f, t, 10);
  const tRad = wf(scene, 2, 'radius');
  const tLong = wf(scene, 3, 'long side'), tShort = wf(scene, 3, 'short side');
  const tTwo = wf(scene, 4, 'two radii');
  const tOne = wf(scene, 5, 'one radius'), tThree = wf(scene, 5, 'three radii');
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs><clipPath id="clipTip"><rect x={0} y={0} width={1920} height={850} /></clipPath></defs>
        <g clipPath="url(#clipTip)">
          <g transform={`translate(${tr.tx} ${tr.ty}) scale(${s})`}>
            <polygon points={TRI} fill="none" stroke={C.ink} strokeWidth={6 * sw} strokeLinejoin="round" />
            <circle cx={BIG.x} cy={BIG.y} r={BIG.r} fill={VIO} fillOpacity={0.16} stroke={VIO} strokeWidth={5 * sw} />
            {[1, 2].map((c) => [1, 2, 3, 4, 5].map((k) => { const q = cc(c, k); return <circle key={`${c}${k}`} cx={q.x} cy={q.y} r={q.r} fill={GRN} fillOpacity={0.28 * (1 - z)} stroke={GRN} strokeOpacity={1 - z} strokeWidth={KW[k - 1] * sw} />; }))}
            {[2, 3, 4, 5].map((k) => { const q = cc(0, k); return <circle key={k} cx={q.x} cy={q.y} r={q.r} fill={GRN} fillOpacity={0.28 * (1 - z)} stroke={GRN} strokeOpacity={1 - z} strokeWidth={KW[k - 1] * sw} />; })}
            <circle cx={c1.x} cy={c1.y} r={c1.r} fill={GRN} fillOpacity={0.28} stroke={GRN} strokeWidth={5 * sw} />
            {/* center, middle line, 30 degree arc */}
            <line x1={AX} y1={AY} x2={AX} y2={AY + (c1.y - AY) * 1.9 + 60} stroke={MET} strokeWidth={4 * sw} strokeDasharray={`${10 * sw} ${8 * sw}`} opacity={o1} />
            <Dot x={c1.x} y={c1.y} r={6 * sw} o={o1} />
            <path d={`M${AX - 14},${AY + 24} A28,28 0 0 0 ${AX + 14},${AY + 24}`} fill="none" stroke={AMB} strokeWidth={4 * sw} opacity={o1} />
            {/* radius + right angle */}
            <line x1={c1.x} y1={c1.y} x2={T1.x} y2={T1.y} stroke={C.ink} strokeWidth={5 * sw} opacity={a(tRad)} />
            <path d={`M${T1.x - 13 * 0.866},${T1.y + 13 * 0.5} L${T1.x - 13 * 0.866 - 13 * 0.5},${T1.y + 13 * 0.5 - 13 * 0.866} L${T1.x - 13 * 0.5},${T1.y - 13 * 0.866}`} fill="none" stroke={C.ink} strokeWidth={4 * sw} opacity={a(wf(scene, 2, 'right angle'))} />
            {/* triangle tip-center-touch point, its mirror image completes an equilateral triangle */}
            <polygon points={`${AX},${AY} ${c1.x},${c1.y} ${T1.x},${T1.y}`} fill={AMB} fillOpacity={0.35 * a(wf(scene, 3, 'half of'))} stroke={AMB} strokeWidth={5 * sw} strokeOpacity={a(wf(scene, 3, 'half of'))} />
            <polygon points={`${AX},${AY} ${c1.x},${c1.y} ${2 * T1.x - c1.x},${2 * T1.y - c1.y}`} fill="none" stroke={AMB} strokeWidth={4 * sw} strokeDasharray={`${10 * sw} ${8 * sw}`} opacity={a(wf(scene, 3, 'equilateral')) * (1 - ease(f, L(4) - 8, 8))} />
            {/* two equal ticks on tip-center */}
            <line x1={AX - 12 * sw * 1.5} y1={AY + (c1.y - AY) * 0.5} x2={AX + 12 * sw * 1.5} y2={AY + (c1.y - AY) * 0.5} stroke={C.ink} strokeWidth={5 * sw} opacity={a(tTwo) * (1 - ease(f, L(5) - 8, 8))} />
            {/* marks 1 and 3 on the middle line */}
            <Dot x={AX} y={m1} c={OK} r={9 * sw} o={a(tOne)} />
            <Dot x={AX} y={m3} c={RED} r={9 * sw} o={a(tThree)} />
          </g>
        </g>
      </svg>
      <Label x={1040} y={230} center={false} size={56} weight={900} color={AMB} start={tLong}>long side = 2 radii</Label>
      <Label x={1040} y={320} center={false} size={56} weight={900} color={AMB} start={tShort}>short side = 1 radius</Label>
      <Svg>
        <TipLabels s={s} tr={tr} c1={c1} T1={T1} t30={wf(scene, 1, 'thirty')} tR={wf(scene, 2, 'radius')} t2={tTwo} tEnd2={L(5)} t1={tOne} t3={tThree} />
      </Svg>
    </>
  );
};
const TipLabels: React.FC<{ s: number; tr: { tx: number; ty: number }; c1: { x: number; y: number; r: number }; T1: { x: number; y: number }; t30: number; tR: number; t2: number; tEnd2: number; t1: number; t3: number }> = ({ s, tr, c1, t30, tR, t2, tEnd2, t1, t3 }) => {
  const f = useCurrentFrame();
  const X = (x: number) => tr.tx + s * x;
  const Y = (y: number) => tr.ty + s * y;
  const o = (st: number) => (s > 1.9 ? ease(f, st, 10) : 0);
  const m1 = AY + c1.r, m3 = AY + 3 * c1.r;
  return (
    <>
      <Tx x={X(c1.x) + 70} y={Y(c1.y) - 20} anchor="start" fill={C.ink} o={o(tR + 8)}>r</Tx>
      <Tx x={X(AX) - 150} y={Y((c1.y + AY) / 2) + 6} anchor="end" fill={C.ink} o={o(t2) * (1 - ease(f, tEnd2, 8))}>2 radii</Tx>
      <Tx x={530} y={166} anchor="start" fill={AMB} o={o(t30)}>30°</Tx>
      <Seg x1={522} y1={158} x2={458} y2={196} color={AMB} w={4} o={o(t30)} />
      <path d="M440,206 A56,56 0 0 0 468,198.5" fill="none" stroke={AMB} strokeWidth={9} opacity={o(t30)} />
      <Tx x={X(AX) - 150} y={Y(m1) + 14} anchor="end" fill={OK} o={o(t1)}>1 starts</Tx>
      <Tx x={X(AX) + 30} y={Y(m3) + 8} anchor="start" fill={RED} o={o(t3)}>3 ends</Tx>
      <Tx x={X(AX) - 40} y={Y(c1.y) + 16} anchor="end" fill={C.ink} o={o(t1 + 10)}>2</Tx>
    </>
  );
};

// ---------- sol1-ratio ----------
const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const c1 = cc(0, 1);
  const ys = [AY + c1.r, c1.y, AY + 3 * c1.r];
  const by = [AY + BIG.r, BIG.y, BIG.y + BIG.r];
  const o = (st: number) => ease(f, st, 10);
  const tEach = wf(scene, 2, 'each new');
  const hop = [tEach, tEach + 26, tEach + 52];
  const hopY = [AY + 2 * rk(1) - 60, AY + 2 * rk(2) - 60, AY + 2 * rk(3) - 60];
  const hi = f < hop[0] ? 0 : f < hop[1] ? 1 : f < hop[2] ? 2 : 3;
  const hq = cc(0, Math.max(1, hi));
  const tThird = wf(scene, 3, 'one third');
  return (
    <>
      <Fig chainO={[1, 0.35, 0.35]} bigHi={0}>
        <line x1={AX} y1={AY} x2={AX} y2={BY} stroke={MET} strokeWidth={4} strokeDasharray="10 8" opacity={o(L(0, 0.2))} />
        {ys.map((y, i) => <Dot key={i} x={AX} y={y} c={GRN} o={o(L(0, 0.3 + 0.15 * i))} />)}
        {by.map((y, i) => <Dot key={i} x={AX} y={y} c={VIO} o={o(L(0, 0.5 + 0.15 * i))} />)}
        {ys.map((y, i) => <Tx key={i} x={AX - 30} y={y + (i === 2 ? -6 : 14)} anchor="end" fill={GRN} o={o(L(0, 0.3 + 0.15 * i))}>{i + 1}</Tx>)}
        {by.map((y, i) => <Tx key={i} x={AX + 30} y={y + (i === 2 ? -10 : 14)} anchor="start" fill={VIO} o={o(L(0, 0.5 + 0.15 * i))}>{i + 1}</Tx>)}
        <circle cx={AX} cy={AY + 3 * c1.r} r={10 + 8 * bump(f, wf(scene, 1, 'exactly'), 40)} fill="none" stroke={AMB} strokeWidth={6} opacity={o(wf(scene, 1, 'ends'))} />
        {f >= hop[0] && f < L(3) && <circle cx={hq.x} cy={hq.y} r={hq.r + 8} fill="none" stroke={AMB} strokeWidth={4} />}
      </Fig>
      <Win from={L(1)} to={L(3)}>
        <Chip x={900} y={140} start={wf(scene, 1, 'ends')} color={AMB} soft size={52}>little ends = big starts</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Eq x={900} y={270} start={wf(scene, 2, 'three small radii')} tex={T`3\text{ little radii} = 1\text{ big radius}`} size={56} />
        <Eq x={900} y={390} start={wf(scene, 2, 'one third')} tex={T`\text{width}\times\dfrac13`} size={64} color={GRN} />
        <Eq x={AX + 120} y={f < hop[1] ? hopY[0] : f < hop[2] ? hopY[1] : hopY[2]} start={hop[0]} tex={T`\times\dfrac13`} size={52} color={AMB} />
      </Win>
      <Win from={L(3)}>
        <EqSplit x={900} y={110} parts={[[T`\dfrac13\times\dfrac13`, tThird], [T`=\dfrac19\text{ of the area}`, wf(scene, 3, 'ninth')]]} size={56} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={950 + c * 130} y={320 + r * 130} width={130} height={130} fill={r === 0 && c === 1 ? GRN : '#fff'} fillOpacity={r === 0 && c === 1 ? 0.55 * ease(f, wf(scene, 3, 'ninth'), 10) : 1} stroke={C.ink} strokeWidth={4} opacity={ease(f, wf(scene, 3, 'tall'), 10)} />
          )))}
        </svg>
        <Label x={1380} y={400} center={false} size={50} color={GRN} start={wf(scene, 3, 'ninth')} w={500}>one cell of nine</Label>
      </Win>
    </>
  );
};

// ---------- sol1-big ----------
const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (st: number) => ease(f, st, 10);
  const t3 = wf(scene, 0, 'three big radii');
  const [tr1, tr2, tr3] = [t3, wf(scene, 0, 'big radii'), wf(scene, 0, 'radii')];
  return (
    <>
      <Fig chainO={[0.25, 0.25, 0.25]}>
        <polygon points={`${AX},${AY} ${CXp},${BY} ${AX},${BY}`} fill={VIO} fillOpacity={0.12 * o(wf(scene, 1, 'each half'))} />
        <line x1={AX} y1={AY} x2={AX} y2={AY + (BY - AY) * ease(f, wf(scene, 0, 'ends at'), 30)} stroke={AMB} strokeWidth={7} />
        {[AY + BIG.r, BIG.y, BY].map((y, i) => <line key={i} x1={AX - 16} y1={y} x2={AX + 16} y2={y} stroke={AMB} strokeWidth={7} opacity={o([tr1, tr2, tr3][i])} />)}
        <path d={`M${AX},${BY - 26} L${AX + 26},${BY - 26} L${AX + 26},${BY}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o(wf(scene, 1, 'each half'))} />
        <Tx x={(AX + CXp) / 2 + 20} y={BY - 36} fill={C.ink} o={o(wf(scene, 1, 'three'))}>3</Tx>
        <Tx x={(AX + CXp) / 2 + 40} y={(AY + BY) / 2 - 6} fill={C.ink} o={o(wf(scene, 1, 'six'))}>6</Tx>
        <Six start={0} />
      </Fig>
      <EqSplit x={900} y={110} parts={[[T`\text{height}^2 = 6^2 - 3^2`, wf(scene, 1, 'pythagoras')], [T`= 36 - 9`, wf(scene, 1, 'thirty-six')]]} size={56} />
      <Eq x={900} y={215} start={wf(scene, 2, 'twenty-seven')} tex={T`\text{height}^2 = 27`} size={56} />
      <Eq x={900} y={320} start={wf(scene, 2, 'three root three')} tex={T`\text{height} = \sqrt{27} = 3\sqrt{3}`} size={56} />
      <Eq x={900} y={425} start={wf(scene, 2, 'big radius')} tex={T`3\text{ big radii} = 3\sqrt{3}`} size={56} color={AMB} />
      <EqSplit x={900} y={530} parts={[[T`\text{big radius}`, wf(scene, 2, 'big radius')], [T`= \sqrt{3}`, wf(scene, 2, 'root three', 0, 0, 1)]]} size={56} color={VIO} />
      <EqSplit x={900} y={650} parts={[[T`\text{area} = \pi\times(\sqrt{3})^2`, wf(scene, 3, 'pi times')], [T`= 3\pi`, wf(scene, 3, 'three pi')]]} size={56} lastColor={VIO} />
    </>
  );
};

// ---------- sol1-sum ----------
/** Top chain drawn at scale sc with its tip at (tx, ty). */
const ChainG: React.FC<{ tx: number; ty: number; sc: number; first?: number; rest?: number; sides?: boolean }> = ({ tx, ty, sc, first = 1, rest = 1, sides = true }) => {
  const R1 = rk(1) * sc;
  return (
    <g>
      {sides && <path d={`M${tx - 0.5774 * 3 * R1},${ty + 3 * R1} L${tx},${ty} L${tx + 0.5774 * 3 * R1},${ty + 3 * R1}`} fill="none" stroke={C.ink} strokeWidth={Math.max(3, 2 * sc)} strokeLinejoin="round" />}
      {[1, 2, 3, 4, 5].map((k) => {
        const r = R1 / 3 ** (k - 1);
        return <circle key={k} cx={tx} cy={ty + 2 * r} r={r} fill={GRN} fillOpacity={0.28 * (k === 1 ? first : rest)} stroke={GRN} strokeOpacity={k === 1 ? first : rest} strokeWidth={Math.max(1, (5 / k) * (sc > 1 ? 0.8 : 0.6))} />;
      })}
    </g>
  );
};
const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = (st: number) => ease(f, st, 10);
  const TX = 1420, TY = 265, SC = 2.6;
  const R1 = rk(1) * SC, bw = R1 * 0.5774 + 12;
  const tCover = wf(scene, 1, 'cover');
  const tWhole = wf(scene, 1, 'whole chain');
  const cardX = 1420 + (1 - ease(f, tCover, 26)) * 500;
  const cp = ease(f, tWhole, 36);
  const copyTx = 1760 + (TX - 1760) * cp, copyTy = 620 + (TY - 620) * cp;
  const g = (a: number) => bump(f, a, 50);
  const tBar = wf(scene, 2, 'first circle');
  const cell = (i: number) => ease(f, tBar + 5 * i, 8);
  const tE = wf(scene, 5, 'answer is e', 2);
  return (
    <>
      <Fig chainHi={[g(wf(scene, 4, 'three chains')), g(wf(scene, 4, 'three chains', 0, 8)), g(wf(scene, 4, 'three chains', 0, 16))]} bigHi={g(wf(scene, 4, 'big circle'))} />
      <EqSplit x={900} y={112} end={L(2)} parts={[[T`\text{first little circle} = \dfrac19\times 3\pi`, wf(scene, 0, 'one ninth')], [T`= \dfrac{\pi}{3}`, wf(scene, 0, 'pi over three')]]} size={56} />
      <Win from={L(1)} to={L(2)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <ChainG tx={TX} ty={TY} sc={SC} />
          <rect x={cardX - R1 - 6} y={TY + 2 * R1 - R1 - 6} width={2 * R1 + 12} height={2 * R1 + 12} rx={34} fill="#fff" stroke={VIO} strokeWidth={6} opacity={ease(f, tCover, 8)} />
          <text x={cardX} y={TY + 2 * R1 + 16} fontSize={52} fontWeight={900} fill={VIO} textAnchor="middle" opacity={ease(f, tCover + 12, 8)}>cover it</text>
          <rect x={TX - bw} y={TY - 6} width={2 * bw} height={R1 + 16} rx={16} fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={o(wf(scene, 1, 'left'))} />
          <g opacity={ease(f, tWhole, 8)}>
            <rect x={copyTx - bw} y={copyTy - 6} width={2 * bw} height={R1 + 16} rx={16} fill="#fff" fillOpacity={0.6} stroke={AMB} strokeWidth={6} />
            <ChainG tx={copyTx} ty={copyTy} sc={SC / 3} sides={false} />
          </g>
        </svg>
        <Label x={TX + bw + 24} y={TY + 20} center={false} w={300} size={48} color={AMB} start={wf(scene, 1, 'one ninth')}>1/9 of the chain</Label>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={900 + i * 100} y={110} width={100} height={110} fill={i < 8 ? GRN : VIO} fillOpacity={0.45 * cell(i)} stroke={C.ink} strokeWidth={4} opacity={cell(i)} />)}
        </svg>
        <Label x={1300} y={235} size={48} color={GRN} start={wf(scene, 2, 'first circle')}>first circle: 8 cells</Label>
        <Label x={1750} y={235} size={48} color={VIO} start={wf(scene, 2, 'its chain')}>rest: 1</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={900} y={305} start={wf(scene, 3, 'divide')} tex={T`\dfrac89\text{ of the chain} = \dfrac{\pi}{3}`} size={56} />
        <Eq x={900} y={465} start={wf(scene, 3, 'eight')} tex={T`\dfrac19\text{ of the chain} = \dfrac{\pi}{24}`} size={56} />
        <EqSplit x={900} y={632} parts={[[T`\text{chain} = 9\times\dfrac{\pi}{24}`, wf(scene, 3, 'multiply')], [T`=\dfrac{9\pi}{24}`, wf(scene, 3, 'nine')], [T`=\dfrac{3\pi}{8}`, wf(scene, 3, 'three pi')]]} size={56} lastColor={GRN} />
      </Win>
      <Win from={L(4)}>
        <EqSplit x={900} y={115} parts={[[T`3\times\dfrac{3\pi}{8}`, wf(scene, 4, 'three chains')], [T`=\dfrac{9\pi}{8}`, wf(scene, 4, 'nine pi')]]} size={56} color={GRN} />
        <EqSplit x={900} y={290} parts={[[T`3\pi`, wf(scene, 4, 'big circle')], [T`=\dfrac{24\pi}{8}`, wf(scene, 4, 'twenty-four')]]} size={56} color={VIO} />
        <EqSplit x={900} y={465} parts={[[T`\dfrac{9\pi}{8}+\dfrac{24\pi}{8}`, wf(scene, 5, 'together')], [T`=\dfrac{33\pi}{8}`, wf(scene, 5, 'thirty-three')]]} size={56} lastColor={OK} />
        {f >= tE && <Badge x={1700} y={340} value="E" start={tE} />}
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- sol2 ----------
const HW = (y: number) => (y - AY) * 0.57735; // half width of the triangle at screen y
const Strip: React.FC<{ y0: number; y1: number; cx: number; cy: number; r: number; sc: number; px: number; py: number; o: number }> = ({ y0, y1, cx, cy, r, sc, px, py, o }) => {
  const X = (x: number) => px + (x - AX) * sc, Y = (y: number) => py + (y - y0) * sc;
  return (
    <g opacity={o}>
      <polygon points={`${X(AX - HW(y0))},${Y(y0)} ${X(AX + HW(y0))},${Y(y0)} ${X(AX + HW(y1))},${Y(y1)} ${X(AX - HW(y1))},${Y(y1)}`} fill="#fff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={X(cx)} cy={Y(cy)} r={r * sc} fill={r === BIG.r ? VIO : GRN} fillOpacity={0.25} stroke={r === BIG.r ? VIO : GRN} strokeWidth={4} />
    </g>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = (st: number) => ease(f, st, 10);
  const c1 = cc(0, 1);
  const cut1 = AY + BIG.r;
  const y2 = AY + rk(1), y3 = AY + rk(2);
  const tCut = wf(scene, 1, 'right where');
  const slide = ease(f, wf(scene, 2, 'top piece'), 40);
  const cpx = 1250 + (AX - 1250) * slide, cpy = 300 + (AY - 300) * slide;
  const tOther = wf(scene, 8, 'other two');
  const other = ease(f, tOther, 30);
  return (
    <>
      <Fig n={[5, 5 * other, 5 * other]} chainO={[1, other, other]}>
        <line x1={AX - HW(cut1) - 24} y1={cut1} x2={AX + HW(cut1) + 24} y2={cut1} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={o(tCut)} />
        <Dot x={AX} y={cut1} c={AMB} r={10} o={o(tCut)} />
        <polygon points={`${AX},${AY} ${AX + HW(cut1)},${cut1} ${AX - HW(cut1)},${cut1}`} fill={AMB} fillOpacity={0.3 * o(wf(scene, 2, 'top piece'))} />
        <line x1={AX} y1={AY} x2={AX} y2={BY} stroke={AMB} strokeWidth={5} strokeDasharray="12 9" opacity={o(wf(scene, 2, 'one third'))} />
        {[AY + BIG.r, BIG.y, BY].map((y, i) => <line key={i} x1={AX - 18} y1={y} x2={AX + 18} y2={y} stroke={AMB} strokeWidth={7} opacity={o(wf(scene, 2, 'one third', 0, 6 * i))} />)}
        {f >= wf(scene, 2, 'a copy') && f < L(3, 0.4) && (
          <polygon points={`${cpx},${cpy} ${cpx - 120},${cpy + 208} ${cpx + 120},${cpy + 208}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinejoin="round" opacity={o(wf(scene, 2, 'a copy')) * (1 - ease(f, L(3, 0.35), 8))} />
        )}
        <line x1={AX - HW(y2) - 24} y1={y2} x2={AX + HW(y2) + 24} y2={y2} stroke={AMB} strokeWidth={5} strokeDasharray="12 9" opacity={o(wf(scene, 4, 'cut the copy'))} />
        <line x1={AX - HW(y3) - 18} y1={y3} x2={AX + HW(y3) + 18} y2={y3} stroke={AMB} strokeWidth={4} strokeDasharray="8 6" opacity={o(wf(scene, 4, 'again'))} />
      </Fig>
      <Win from={0} to={L(1)}>
        <Chip x={900} y={150} start={wf(scene, 0, 'big circle')} color={VIO} soft size={52}>keep the big circle</Chip>
        <Chip x={900} y={270} start={wf(scene, 0, 'top chain')} color={GRN} soft size={52}>and the top chain</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Chip x={900} y={150} start={tCut} color={AMB} soft size={52}>cut where they touch</Chip>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Label x={900} y={140} center={false} w={940} size={52} start={wf(scene, 2, 'one third of the way')}>cut: 1/3 of the way down</Label>
        <Label x={900} y={215} center={false} w={940} size={52} color={AMB} start={wf(scene, 2, 'a copy')}>top piece: a copy, 1/3 as tall</Label>
        <EqSplit x={900} y={310} parts={[[T`\text{top piece} = \dfrac13\times\dfrac13`, wf(scene, 3, 'copy has')], [T`=\dfrac19`, wf(scene, 3, 'one ninth')]]} size={56} />
        <EqSplit x={900} y={480} parts={[[T`\text{bottom strip}`, wf(scene, 3, 'bottom strip')], [T`=\dfrac89`, wf(scene, 3, 'eight ninths')]]} size={56} lastColor={VIO} />
      </Win>
      <Win from={L(4)} to={L(6)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <Strip y0={cut1} y1={BY} cx={BIG.x} cy={BIG.y} r={BIG.r} sc={0.6} px={1110} py={150} o={o(wf(scene, 4, 'again'))} />
          <Strip y0={y2} y1={cut1} cx={c1.x} cy={c1.y} r={c1.r} sc={1.8} px={1630} py={150} o={o(wf(scene, 4, 'again', 0, 6))} />
        </svg>
        <Chip x={900} y={470} start={wf(scene, 4, 'same share')} color={AMB} soft size={52}>same share in every strip</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Label x={900} y={600} center={false} w={950} size={50} color={VIO} start={wf(scene, 5, 'eight ninths')}>big circle = 8/9 of these circles</Label>
        <Label x={900} y={690} center={false} w={950} size={50} start={wf(scene, 5, 'like its strip')}>big strip = 8/9 of the triangle</Label>
      </Win>
      <Win from={L(6)} to={L(9)}>
        <EqSplit x={900} y={110} parts={[[T`3\pi\div 8\times 9`, wf(scene, 6, 'three pi')], [T`=\dfrac{27\pi}{8}`, wf(scene, 6, 'twenty-seven')]]} size={56} />
        <EqSplit x={900} y={270} parts={[[T`\dfrac{27\pi}{8}-\dfrac{24\pi}{8}`, wf(scene, 7, 'take away')], [T`=\dfrac{3\pi}{8}`, wf(scene, 7, 'three pi')]]} size={56} color={GRN} />
        <EqSplit x={900} y={430} parts={[[T`2\times\dfrac{3\pi}{8}`, tOther], [T`=\dfrac{6\pi}{8}`, wf(scene, 8, 'six pi')]]} size={56} color={GRN} />
        <EqSplit x={900} y={590} parts={[[T`\dfrac{27\pi}{8}+\dfrac{6\pi}{8}`, wf(scene, 8, "that's")], [T`=\dfrac{33\pi}{8}\ \checkmark`, wf(scene, 8, 'thirty-three')]]} size={56} lastColor={OK} />
      </Win>
      <Win from={L(9)}>
        <Chip x={900} y={230} start={wf(scene, 9, 'choose this way')} color={GRN} soft size={48}>Solution 1: add the chain</Chip>
        <Chip x={900} y={380} start={wf(scene, 9, 'smaller copy')} color={VIO} soft size={48}>Solution 2: cut a smaller copy</Chip>
      </Win>
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; h: number; start: number; end?: number; letter: string; note: string; row?: boolean }> = ({ y, h, start, end = INF, letter, note, row = false }) => (
  <>
    <Card x={900} y={y} w={960} h={h} start={start} end={end} />
    <Label x={930} y={y + (row ? 14 : 72)} center={false} size={64} weight={900} color={RED} start={start + 4} end={end}>{letter} ✗</Label>
    <Label x={row ? 1230 : 1090} y={y + (row ? 26 : 158)} center={false} w={600} size={48} weight={700} color={MET} start={start + 8} end={end}>{note}</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tB = wf(scene, 0, 'choice b'), tC = L(1), tD = L(2), tEnd = wf(scene, 4, 'tiny circles');
  const stage = f < tB ? 0 : f < tC ? 1 : f < tD ? 2 : f < tEnd ? 3 : 4;
  const hol: Hollow = stage === 0 ? { chain: [true, true, true] } : stage === 1 ? { chain: [false, true, true] } : stage === 2 ? { kFrom: 2 } : { kFrom: 3 };
  const glow = stage === 4 ? bump(f, tEnd, 60) * 0.8 + 0.2 : 0;
  const tA = wf(scene, 0, 'choice a');
  return (
    <>
      <Fig hol={hol} red={glow} redFrom={3} />
      <Lens id="lensTraps" cx={700} cy={290} start={tEnd} glowFrom={3} glow={glow} />
      <TrapCard y={95} h={235} start={tA} end={tD} letter="A" note="only the big circle" />
      <Eq x={1090} y={150} start={tA + 8} end={tD} tex={T`3\pi`} size={56} />
      <TrapCard y={345} h={235} start={tB} end={tD} letter="B" note="one corner only" />
      <Eq x={1090} y={359} start={tB + 8} end={tD} tex={T`3\pi+\dfrac{3\pi}{8}=\dfrac{27\pi}{8}`} size={56} />
      <TrapCard y={595} h={235} start={tC} end={tD} letter="C" note="first circles only" />
      <Eq x={1090} y={609} start={tC + 8} end={tD} tex={T`3\pi+3\times\dfrac{\pi}{3}=4\pi`} size={56} />
      <TrapCard y={95} h={610} start={tD} end={tEnd} row letter="D" note="only the seven drawn" />
      <Eq x={940} y={195} start={wf(scene, 2, 'second circle')} end={tEnd} tex={T`\text{2nd circle}=\dfrac19\times\dfrac{\pi}{3}=\dfrac{\pi}{27}`} size={56} />
      <Eq x={940} y={365} start={wf(scene, 3, 'three of those')} end={tEnd} tex={T`3\times\dfrac{\pi}{27}=\dfrac{\pi}{9}`} size={56} />
      <Eq x={940} y={535} start={wf(scene, 3, 'four pi plus')} end={tEnd} tex={T`4\pi+\dfrac{\pi}{9}=\dfrac{37\pi}{9}`} size={56} />
      <Label x={900} y={115} center={false} size={50} color={MET} start={tEnd}>all the circles − the seven drawn</Label>
      <Eq x={900} y={205} start={tEnd} tex={T`\dfrac{33\pi}{8}-\dfrac{37\pi}{9}`} size={56} />
      <Eq x={900} y={375} start={wf(scene, 4, 'add just')} tex={T`=\dfrac{297\pi}{72}-\dfrac{296\pi}{72}`} size={56} />
      <Eq x={900} y={550} start={wf(scene, 4, 'seventy-two')} tex={T`=\dfrac{\pi}{72}`} size={64} color={RED} />
    </>
  );
};

// ---------- variant ----------
const VBIG = (k: number) => { const s = 1 + 0.08 * k; return { s, tx: 440 * (1 - s), ty: 468 * (1 - s) }; };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, wf(scene, 0, 'bigger'), 30);
  const v = VBIG(k);
  const t24 = wf(scene, 1, 'twenty-four');
  return (
    <>
      <Fig {...v}>
        <line x1={AX} y1={AY} x2={AX} y2={AY + (BY - AY) * ease(f, t24, 24)} stroke={AMB} strokeWidth={7} />
        <Tx x={AX + 30} y={520} size={64} anchor="start" fill={AMB} s={v.s} o={ease(f, t24 + 10, 8)}>24</Tx>
      </Fig>
      <Card x={900} y={250} w={960} h={230} start={wf(scene, 1, 'what is')} color={GRN} />
      <Label x={940} y={285} center={false} w={880} size={60} weight={900} start={wf(scene, 1, 'total area')}>Total area of all the circles = ?</Label>
      <Label x={940} y={380} center={false} w={880} size={50} weight={700} color={MET} start={wf(scene, 1, 'big one included')}>big circle included</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.32} tx={1499} ty={62} />
    <Card x={60} y={125} w={1180} h={400} start={0} color={GRN} />
    <Label x={100} y={160} center={false} w={1100} size={56} weight={900} start={0}>Equilateral triangle, height 24, same endless chains.</Label>
    <Label x={100} y={330} center={false} w={1100} size={60} weight={900} start={0}>Total area of all the circles = ?</Label>
    <Label x={100} y={430} center={false} w={1100} size={50} weight={700} color={MET} start={0}>big circle included</Label>
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = (st: number) => ease(f, st, 10);
  const g = (a: number) => bump(f, a, 50);
  const tBar = wf(scene, 2, 'eight ninths');
  const cell = (i: number) => ease(f, tBar + 4 * i, 8);
  const [tr1, tr2, tr3] = [wf(scene, 0, 'three big radii'), wf(scene, 0, 'big radii'), wf(scene, 0, 'radii')];
  const tE = wf(scene, 3, 'eighty-eight');
  const v = VBIG(1);
  return (
    <>
      <Fig {...v} chainHi={[g(wf(scene, 3, 'three chains')), g(wf(scene, 3, 'three chains', 0, 8)), g(wf(scene, 3, 'three chains', 0, 16))]} bigHi={g(wf(scene, 3, 'big circle'))}>
        <line x1={AX} y1={AY} x2={AX} y2={BY} stroke={AMB} strokeWidth={7} />
        {[AY + BIG.r, BIG.y, BY].map((y, i) => <line key={i} x1={AX - 16} y1={y} x2={AX + 16} y2={y} stroke={AMB} strokeWidth={7} opacity={o([tr1, tr2, tr3][i])} />)}
        <Tx x={AX + 30} y={520} size={64} anchor="start" fill={AMB} s={v.s}>24</Tx>
      </Fig>
      <Win from={0} to={L(2)}>
        <EqSplit x={900} y={90} parts={[[T`\text{big radius}=24\div 3`, wf(scene, 0, 'so the big radius')], [T`=8`, wf(scene, 0, 'eight')]]} size={56} color={VIO} />
        <EqSplit x={900} y={210} parts={[[T`\text{area}=\pi\times 8^2`, wf(scene, 0, 'its area')], [T`=64\pi`, wf(scene, 0, 'sixty-four')]]} size={56} color={VIO} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={900} y={340} parts={[[T`\text{first circle}=\dfrac19\times 64\pi`, wf(scene, 1, 'one ninth')], [T`=\dfrac{64\pi}{9}`, wf(scene, 1, 'sixty-four')]]} size={56} lastColor={GRN} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={900 + i * 100} y={100} width={100} height={90} fill={i < 8 ? GRN : VIO} fillOpacity={0.45 * cell(i)} stroke={C.ink} strokeWidth={4} opacity={cell(i) * (1 - ease(f, L(3) - 8, 8))} />)}
        </svg>
        <Label x={1300} y={205} size={48} color={GRN} start={tBar} end={L(3)}>first circle: 8 cells</Label>
        <Label x={1750} y={205} size={48} color={VIO} start={wf(scene, 2, 'its chain')} end={L(3)}>rest: 1</Label>
        <EqSplit x={900} y={330} parts={[[T`\dfrac{64\pi}{9}\div 8`, wf(scene, 2, 'divide')], [T`=\dfrac{8\pi}{9}\text{ (one cell)}`, wf(scene, 2, 'then')]]} size={56} />
        <EqSplit x={900} y={510} parts={[[T`9\times\dfrac{8\pi}{9}`, wf(scene, 2, 'multiply')], [T`=8\pi`, wf(scene, 2, 'eight pi')]]} size={56} color={GRN} />
      </Win>
      <Win from={L(3)}>
        <EqSplit x={900} y={150} parts={[[T`3\times 8\pi`, wf(scene, 3, 'three chains')], [T`=24\pi`, wf(scene, 3, 'twenty-four')]]} size={56} color={GRN} />
        <EqSplit x={900} y={290} parts={[[T`24\pi+64\pi`, wf(scene, 3, 'with the big circle')], [T`=88\pi`, tE]]} size={56} lastColor={OK} />
        {f >= tE && <Badge x={1660} y={270} value="88π" start={tE} />}
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hq = [rk(1), rk(2), rk(3)].map((r) => AY + 2 * r);
  const st = f < L(0, 0.45) ? 0 : f < L(0, 0.65) ? 1 : 2;
  return (
    <>
      <Fig chainHi={[bump(f, L(0, 0.3), 40), 0, 0]} />
      <Eq x={AX + 130} y={hq[st] - 76} start={L(0, 0.3)} end={L(1)} tex={T`\times\dfrac13`} size={52} color={AMB} />
      <Win from={0} to={L(1)}>
        <Card x={900} y={190} w={960} h={205} start={wf(scene, 0, 'shrink')} color={GRN} />
        <Label x={940} y={225} center={false} w={880} size={56} weight={900} start={wf(scene, 0, 'shrink')}>same corner, same fraction every time</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={900} y={170} start={wf(scene, 1, 'find that fraction')} tex={T`\text{length}\times\dfrac13`} size={60} color={GRN} />
        <Eq x={900} y={350} start={wf(scene, 1, 'square it')} tex={T`\text{area}\times\left(\dfrac13\right)^2`} size={60} color={VIO} />
      </Win>
      <SignOff start={L(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-tip': Tip, 'sol1-ratio': Ratio, 'sol1-big': Big, 'sol1-sum': Sum,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): filled triangle of circles running into the tips. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['It never', <span key="u" style={{ color: RED }}>stops!</span>]}>
    <svg width={640} height={640} viewBox="40 130 800 700">
      <polygon points={TRI} fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={BIG.x} cy={BIG.y} r={BIG.r} fill={VIO} fillOpacity={0.55} stroke={VIO} strokeWidth={8} />
      {[0, 1, 2].map((c) => [1, 2, 3, 4, 5].map((k) => { const q = cc(c, k); return <circle key={`${c}${k}`} cx={q.x} cy={q.y} r={q.r} fill={GRN} fillOpacity={0.7} stroke={GRN} strokeWidth={Math.max(1.5, 7 / k)} />; }))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
