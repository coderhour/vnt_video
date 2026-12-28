import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-radius-three-corner-chains';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); skip = which word of the phrase. Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Dashed: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 22, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};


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

type Hollow = { big?: boolean; chain?: boolean[]; kFrom?: number };
type FigP = {
  s?: number; tx?: number; ty?: number; o?: number;
  n?: number[]; // chain draw progress per chain (0..5, fractional)
  bigO?: number; bigHi?: number; chainHi?: number[]; chainO?: number[];
  hol?: Hollow; red?: number; // red: k >= 2 circles glow red (trap D)
  thick?: number; tint?: number; fillO?: number; topOnly?: boolean; zoom?: boolean;
  children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ s = 1, tx = 0, ty = 0, o = 1, n = [5, 5, 5], bigO = 1, bigHi = 0, chainHi = [0, 0, 0], chainO = [1, 1, 1], hol = {}, red = 0, thick = 1, tint = 0, fillO = 1, children }) => {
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
            const isRed = red > 0 && k >= 2;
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


/** Radius of the big circle: a line from its center straight down to the base, labelled (the given 3, or r = ? in the variant). */
const Rad: React.FC<{ start: number; label: string; s?: number; color?: string }> = ({ start, label, s = 1, color = AMB }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <g opacity={o}>
      <line x1={AX} y1={BIG.y} x2={AX} y2={BY} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <Dot x={AX} y={BIG.y} c={color} r={10} />
      <Tx x={AX + 28} y={(BIG.y + BY) / 2 + 18 / s} s={s} anchor="start" fill={C.ink}>{label}</Tx>
    </g>
  );
};

// ---------- question card + choices ----------
/** Highlighter sweep at a constant weight, so the card's line breaks never move. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
);
const mk = (on: number, children: React.ReactNode) => <Hl on={on}>{children}</Hl>;
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x, y, w, sz = 48, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      {mk(g(0), 'A circle of radius 3')} {mk(g(1), 'is inscribed in an equilateral triangle.')} {mk(g(2), 'In each corner, a circle is drawn')} {mk(g(3), 'tangent to the two sides and to the first circle;')} {mk(g(5), 'then a smaller circle tangent to the two sides and to that one, and so on forever, as shown.')} {mk(g(4), 'What is the total area of all the circles?')}
    </div>
  );
};
const CH = [T`\dfrac{45\pi}{4}`, T`12\pi`, T`\dfrac{99\pi}{8}`, T`\dfrac{27\pi}{2}`, T`18\pi`];
const RIGHT = 2;
const Chip1: React.FC<{ i: number; size?: number; green?: boolean; k?: number }> = ({ i, size = 52, green = false, k = 0 }) => (
  <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * k})` }}>
    <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
    <Tex tex={CH[i]} size={size} color={green ? '#fff' : C.ink} />
    {green ? <span>✓</span> : null}
  </div>
);
/** All five choices appear at `show`; each pulses once at pulses[i] (the moment it is read); the right one turns green at greenAt. */
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; show?: number; pulses?: number[]; greenAt?: number; size?: number }> = ({ x, y, w = 1040, show = 0, pulses = [], greenAt = INF, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
      {CH.map((_, i) => (
        <div key={i} style={{ opacity: ease(f, show + i * 3, 8), transform: `translateY(${(1 - ease(f, show + i * 3, 10)) * 14}px)` }}>
          <Chip1 i={i} size={size} green={i === RIGHT && f >= greenAt} k={pulses[i] === undefined ? 0 : bump(f, pulses[i], 24)} />
        </div>
      ))}
    </div>
  );
};
/** A row of cells in the explainer bar: first `a` green, next `b` violet (or reverse order via violetFirst). */

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'areas');
  const grow = 1 + 4 * ease(f, 12, 70);
  return (
    <>
      <Fig {...BIGV} o={ease(f, 0, 10)} n={[grow, grow, grow]} chainHi={[bump(f, a, 40), bump(f, a, 40), bump(f, a, 40)]} bigHi={bump(f, a, 40)} />
      <Chip x={1560} y={380} start={a} color={GRN} soft size={52} center pulse={at(scene, 1)}><Tex tex={T`\text{total area}=\,?`} size={56} color={GRN} /></Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tw = wf(scene, 0, 'radius three', 1);
  const g1 = bump(f, wf(scene, 0, 'radius three'), 40);
  const pulseDots = bump(f, L(3, 0.1), 60);
  const tp = [P(1.5, 1.5 * S3), P(4.5, 1.5 * S3), P(3, 0)];
  const nn = Math.min(4, ease(f, wf(scene, 2, 'endless chain'), 100) * 4);
  return (
    <>
      <Fig n={[nn, nn, nn]} bigHi={f < L(2) ? g1 : 0} tint={bump(f, wf(scene, 0, 'equilateral triangle'), 50) * 0.8}>
        <Rad start={tw} label="3" />
        {tp.map(([x, y], i) => <Dot key={i} x={x} y={y} c={VIO} o={ease(f, wf(scene, 1, 'touches all'), 8) * (f < L(2) ? 1 : 0)} r={11} />)}
        {f >= L(3) && [0, 1, 2].map((i) => {
          const pts = [[AX + 60, 259.5], [AX - 60, 259.5], [AX, BIG.y - BIG.r]];
          return <Dot key={i} x={pts[i][0]} y={pts[i][1]} c={AMB} r={9 + 7 * pulseDots} o={ease(f, L(3), 6) * (1 - ease(f, L(4) - 6, 6))} />;
        })}
      </Fig>
      <QCard x={850} y={110} w={1020} m={[tw, wf(scene, 1, 'inscribed'), wf(scene, 2, 'endless chain'), wf(scene, 3, 'touches the two'), wf(scene, 4, 'total area'), wf(scene, 3, 'the circle before')]} start={4} />
      <ChoiceRow x={845} y={690} show={Math.max(10, 200 - scene.from)} pulses={[wf(scene, 5, 'choice a'), wf(scene, 5, 'choice b'), wf(scene, 5, 'choice c'), wf(scene, 6, 'choice d'), wf(scene, 6, 'choice e')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = (a: number) => bump(f, a, 40);
  const t = wf(scene, 1, 'inside one');
  return (
    <>
      <Fig bigHi={h(wf(scene, 0, 'one big'))} chainHi={[h(wf(scene, 0, 'three chains')), h(wf(scene, 0, 'shrink')), h(wf(scene, 0, 'the corners'))]} tint={ease(f, t, 14)}><Rad start={0} label="3" /></Fig>
      <QCard x={850} y={110} w={1020} start={-20} />
      <Chip x={850} y={594} start={t} color={VIO} soft size={48}>all inside one triangle</Chip>
      <ChoiceRow x={845} y={690} show={-30} />
    </>
  );
};

const SmallQ: React.FC = () => (
  <>
    <QCard x={60} y={130} w={1200} />
    <ChoiceRow x={60} y={590} w={1200} />
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.32} tx={1499} ty={62}><Rad start={0} label="3" s={0.32} /></Fig>
    <SmallQ />
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);

// ---------- sol1-tip: zoom on the top corner ----------
const SOL = (s: number) => ({ s, tx: AX - s * AX, ty: 150 - s * AY });
const Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const z = ease(f, 0, 50);
  const s = 1 + z;
  const tr = SOL(s);
  const sw = 1 / s;
  const c1 = cc(0, 1);
  const T1 = { x: AX + c1.r * 0.866, y: c1.y - c1.r * 0.5 };
  const mid = (y: number) => y;
  const m1 = AY + c1.r, m3 = AY + 3 * c1.r;
  const o1 = ease(f, L(1), 10);
  const a = (t: number) => ease(f, t, 10);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs><clipPath id="clipTip"><rect x={0} y={0} width={1920} height={850} /></clipPath></defs>
        <g clipPath="url(#clipTip)">
          <g transform={`translate(${tr.tx} ${tr.ty}) scale(${s})`}>
            <polygon points={TRI} fill="none" stroke={C.ink} strokeWidth={6 * sw} strokeLinejoin="round" />
            <circle cx={BIG.x} cy={BIG.y} r={BIG.r} fill={VIO} fillOpacity={0.16 * (1 - z)} stroke={VIO} strokeOpacity={1 - z} strokeWidth={5 * sw} />
            {[1, 2].map((c) => [1, 2, 3, 4, 5].map((k) => { const q = cc(c, k); return <circle key={`${c}${k}`} cx={q.x} cy={q.y} r={q.r} fill={GRN} fillOpacity={0.28 * (1 - z)} stroke={GRN} strokeOpacity={1 - z} strokeWidth={KW[k - 1] * sw} />; }))}
            {[2, 3, 4, 5].map((k) => { const q = cc(0, k); return <circle key={k} cx={q.x} cy={q.y} r={q.r} fill={GRN} fillOpacity={0.28 * (1 - z)} stroke={GRN} strokeOpacity={1 - z} strokeWidth={KW[k - 1] * sw} />; })}
            <circle cx={c1.x} cy={c1.y} r={c1.r} fill={GRN} fillOpacity={0.28} stroke={GRN} strokeWidth={5 * sw} />
            {/* L1: center, middle line, two 30 degree arcs */}
            <line x1={AX} y1={AY} x2={AX} y2={AY + (c1.y - AY) * 1.9 + 60} stroke={MET} strokeWidth={4 * sw} strokeDasharray={`${10 * sw} ${8 * sw}`} opacity={o1} />
            <Dot x={c1.x} y={c1.y} r={6 * sw} o={o1} />
            <path d={`M${AX - 14},${AY + 24} A28,28 0 0 1 ${AX + 14},${AY + 24}`} fill="none" stroke={AMB} strokeWidth={4 * sw} opacity={o1} />
            {/* L2: radius + right angle */}
            <line x1={c1.x} y1={c1.y} x2={T1.x} y2={T1.y} stroke={C.ink} strokeWidth={5 * sw} opacity={a(L(2))} />
            <path d={`M${T1.x - 13 * 0.866},${T1.y + 13 * 0.5} L${T1.x - 13 * 0.866 - 13 * 0.5},${T1.y + 13 * 0.5 - 13 * 0.866} L${T1.x - 13 * 0.5},${T1.y - 13 * 0.866}`} fill="none" stroke={C.ink} strokeWidth={4 * sw} opacity={a(L(2, 0.5))} />
            {/* L3: triangle tip-center-touch, mirror image */}
            <polygon points={`${AX},${AY} ${c1.x},${c1.y} ${T1.x},${T1.y}`} fill={AMB} fillOpacity={0.35 * a(L(3))} stroke={AMB} strokeWidth={5 * sw} strokeOpacity={a(L(3))} />
            <polygon points={`${AX},${AY} ${c1.x},${c1.y} ${2 * T1.x - c1.x},${2 * T1.y - c1.y}`} fill="none" stroke={AMB} strokeWidth={4 * sw} strokeDasharray={`${10 * sw} ${8 * sw}`} opacity={a(L(3, 0.35)) * (1 - ease(f, L(4) - 8, 8))} />
            {/* L4: two equal ticks on tip-center */}
            {[0.5].map((t) => <line key={t} x1={AX - 12 * sw * 1.5} y1={AY + (c1.y - AY) * t} x2={AX + 12 * sw * 1.5} y2={AY + (c1.y - AY) * t} stroke={C.ink} strokeWidth={5 * sw} opacity={a(L(4, 0.2)) * (1 - ease(f, L(5, 0.2), 8))} />)}
            {/* L5: marks 1 and 3 on the middle line */}
            <Dot x={AX} y={mid(m1)} c={OK} r={9 * sw} o={a(L(5, 0.35))} />
            <Dot x={AX} y={mid(m3)} c={RED} r={9 * sw} o={a(L(5, 0.7))} />
          </g>
        </g>
      </svg>
      <Label x={1040} y={230} center={false} size={56} weight={900} color={AMB} start={L(3, 0.4)}>short side = 1 radius</Label>
      <Label x={1040} y={320} center={false} size={56} weight={900} color={AMB} start={L(3, 0.7)}>long side = 2 radii</Label>
      <Svg>
        <TipLabels s={s} tr={tr} c1={c1} T1={T1} L={L} m1={m1} m3={m3} t30={wf(scene, 1, 'thirty')} />
      </Svg>
    </>
  );
};
const TipLabels: React.FC<{ s: number; tr: { tx: number; ty: number }; c1: { x: number; y: number; r: number }; T1: { x: number; y: number }; L: (i: number, t?: number) => number; m1: number; m3: number; t30: number }> = ({ s, tr, c1, T1, L, m1, m3, t30 }) => {
  const f = useCurrentFrame();
  const X = (x: number) => tr.tx + s * x;
  const Y = (y: number) => tr.ty + s * y;
  const o = (st: number) => (s > 1.9 ? ease(f, st, 10) : 0);
  return (
    <>
      <Tx x={X(c1.x) + 66} y={Y(c1.y) + 24} anchor="start" fill={C.ink} o={o(L(2, 0.2))}>r</Tx>
      <Tx x={X(c1.x) - 150} y={Y((c1.y + AY) / 2) + 6} anchor="end" fill={C.ink} o={o(L(4, 0.3)) * (1 - ease(f, L(5, 0.2), 8))}>2 radii</Tx>
      <Tx x={X(AX) + 84} y={Y(AY) + 36} anchor="start" fill={AMB} o={o(t30)}>30°</Tx>
      <Tx x={X(AX) - 150} y={Y(m1) + 14} anchor="end" fill={OK} o={o(L(5, 0.35))}>1 starts</Tx>
      <Tx x={X(AX) + 30} y={Y(m3) + 8} anchor="start" fill={RED} o={o(L(5, 0.7))}>3 ends</Tx>
      <Tx x={X(AX) - 40} y={Y(c1.y) + 16} anchor="end" fill={C.ink} o={o(L(5, 0.5))}>2</Tx>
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
  const w3 = wf(scene, 2, 'one third');
  const hop = [w3, w3 + 17, w3 + 34];
  const hopY = [AY + 2 * rk(1) - 60, AY + 2 * rk(2) - 60, AY + 2 * rk(3) - 60];
  const hi = f < hop[0] ? 0 : f < hop[1] ? 1 : f < hop[2] ? 2 : 3;
  const hq = cc(0, Math.max(1, hi));
  return (
    <>
      <Fig chainO={[1, 0.35, 0.35]} bigHi={0}>
        <line x1={AX} y1={AY} x2={AX} y2={BY} stroke={MET} strokeWidth={4} strokeDasharray="10 8" opacity={o(L(0, 0.2))} />
        {ys.map((y, i) => <Dot key={i} x={AX} y={y} c={GRN} o={o(L(0, 0.3 + 0.15 * i))} />)}
        {by.map((y, i) => <Dot key={i} x={AX} y={y} c={VIO} o={o(L(0, 0.5 + 0.15 * i))} />)}
        {ys.map((y, i) => <Tx key={i} x={AX - HW(y) - 20} y={y + 14} anchor="end" fill={GRN} o={o(L(0, 0.3 + 0.15 * i))}>{i + 1}</Tx>)}
        {by.map((y, i) => <Tx key={i} x={AX + 30} y={y + [50, 14, -14][i]} anchor="start" fill={VIO} o={o(L(0, 0.5 + 0.15 * i))}>{i + 1}</Tx>)}
        <circle cx={AX} cy={AY + 3 * c1.r} r={10 + 8 * bump(f, L(1, 0.1), 40)} fill="none" stroke={AMB} strokeWidth={6} opacity={o(L(1, 0.1))} />
        {f >= hop[0] && f < L(3) && <circle cx={hq.x} cy={hq.y} r={hq.r + 8} fill="none" stroke={AMB} strokeWidth={4} />}
      </Fig>
      <Win from={L(1)} to={L(3)}>
        <Chip x={900} y={140} start={L(1, 0.3)} color={AMB} soft size={52}>little ends = big starts</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={900} y={140} start={L(2, 0.05)} color={AMB} soft size={52}>3 little radii = 1 big radius</Chip>
        <Eq x={900} y={290} start={w3} tex={T`\text{width}\times\dfrac13`} size={64} color={GRN} />
        <Eq x={AX + 120} y={f < hop[1] ? hopY[0] : f < hop[2] ? hopY[1] : hopY[2]} start={hop[0]} tex={T`\times\dfrac13`} size={52} color={AMB} />
      </Win>
      <Win from={L(3)}>
        <EqSplit x={900} y={110} parts={[[T`\dfrac13\times\dfrac13`, L(3, 0.05)], [T`=\dfrac19\text{ of the area}`, wf(scene, 3, 'a ninth')]]} size={56} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={950 + c * 130} y={320 + r * 130} width={130} height={130} fill={r === 0 && c === 1 ? GRN : '#fff'} fillOpacity={r === 0 && c === 1 ? 0.55 * ease(f, L(3, 0.55), 10) : 1} stroke={C.ink} strokeWidth={4} opacity={ease(f, L(3, 0.2), 10)} />
          )))}
        </svg>
        <Label x={1380} y={400} center={false} size={50} color={GRN} start={L(3, 0.6)} w={500}>one cell of nine</Label>
      </Win>
    </>
  );
};

// ---------- sol1-big ----------
const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = cc(0, 1);
  const hi = bump(f, wf(scene, 1, 'first little'), 40);
  return (
    <>
      <Fig chainO={[1, 0.25, 0.25]} bigHi={bump(f, wf(scene, 0, 'big circle'), 40)}>
        <Rad start={0} label="3" />
        {hi > 0 && <circle cx={c1.x} cy={c1.y} r={c1.r + 8} fill="none" stroke={GRN} strokeOpacity={0.6 * hi} strokeWidth={14} />}
      </Fig>
      <EqSplit x={900} y={110} parts={[[T`\pi\times 3^2`, wf(scene, 0, 'radius three', 1)], [T`=9\pi`, wf(scene, 0, 'nine pi')]]} size={60} lastColor={VIO} />
      <EqSplit x={900} y={260} parts={[[T`\text{radius}=3\times\dfrac13`, wf(scene, 1, 'one third')], [T`=1`, wf(scene, 1, 'radius is one', 2)]]} size={60} color={GRN} />
      <EqSplit x={900} y={440} parts={[[T`\pi\times 1^2`, wf(scene, 1, 'its area')], [T`=\pi`, wf(scene, 1, 'just pi')]]} size={60} lastColor={GRN} />
      <Eq x={900} y={570} start={wf(scene, 1, 'just pi', 1)} tex={T`9\pi\times\dfrac19=\pi\ \checkmark`} size={56} color={MET} />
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
/** Bar of equal cells; cell i appears at starts[i], coloured cols[i]. */
const Bar: React.FC<{ x: number; y: number; w: number; h: number; cols: string[]; starts: number[] }> = ({ x, y, w, h, cols, starts }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {cols.map((c, i) => <rect key={i} x={x + i * w} y={y} width={w} height={h} fill={c} fillOpacity={0.45 * ease(f, starts[i], 8)} stroke={C.ink} strokeWidth={4} opacity={ease(f, starts[i], 8)} />)}
    </svg>
  );
};
const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = (st: number) => ease(f, st, 10);
  const TX = 1420, TY = 265, SC = 2.6;
  const R1 = rk(1) * SC, bw = R1 * 0.5774 + 12;
  const tCover = wf(scene, 0, 'cover');
  const tCopy = wf(scene, 0, 'whole chain');
  const cardX = 1420 + (1 - ease(f, tCover, 26)) * 270;
  const cp = ease(f, tCopy, 36);
  const copyTx = 1760 + (TX - 1760) * cp, copyTy = 620 + (TY - 620) * cp;
  const g = (a: number) => bump(f, a, 50);
  const e = ease(f, L(5), 24);
  const cellT = (i: number) => wf(scene, 1, 'other eight ninths') + i * 4;
  return (
    <>
      <Fig s={1 + 0.2 * e} tx={432 * e} ty={-132 * e} chainHi={[g(wf(scene, 3, 'three chains')), g(wf(scene, 3, 'three chains', 1)), g(wf(scene, 3, 'three chains', 1, 6))]} bigHi={g(wf(scene, 3, 'big circle'))} />
      <Win from={0} to={L(1)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <ChainG tx={TX} ty={TY} sc={SC} />
          <rect x={cardX - R1 - 6} y={TY + 2 * R1 - R1 - 6} width={2 * R1 + 12} height={2 * R1 + 12} rx={34} fill="#fff" stroke={VIO} strokeWidth={6} opacity={ease(f, tCover, 8)} />
          <text x={cardX} y={TY + 2 * R1 + 16} fontSize={52} fontWeight={900} fill={VIO} textAnchor="middle" opacity={ease(f, tCover + 10, 8)}>cover it</text>
          <rect x={TX - bw} y={TY - 6} width={2 * bw} height={R1 + 16} rx={16} fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={o(tCopy - 20)} />
          <g opacity={ease(f, tCopy, 8)}>
            <rect x={copyTx - bw} y={copyTy - 6} width={2 * bw} height={R1 + 16} rx={16} fill="#fff" fillOpacity={0.6} stroke={AMB} strokeWidth={6} />
            <ChainG tx={copyTx} ty={copyTy} sc={SC / 3} sides={false} />
          </g>
        </svg>
        <Label x={TX + bw + 24} y={TY + 20} center={false} w={300} size={48} color={AMB} start={wf(scene, 0, 'one ninth')}>1/9 of the chain</Label>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Bar x={900} y={110} w={100} h={110} cols={Array.from({ length: 9 }, (_, i) => (i < 8 ? GRN : VIO))} starts={Array.from({ length: 9 }, (_, i) => cellT(i))} />
        <Label x={1300} y={235} size={48} color={GRN} start={cellT(7)}>first circle: 8 cells</Label>
        <Label x={1750} y={235} size={48} color={VIO} start={wf(scene, 1, 'eight ninths')}>rest: 1</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Eq x={900} y={330} start={wf(scene, 2, 'divide pi')} tex={T`\dfrac89\text{ of the chain}=\pi`} size={56} />
        <Eq x={900} y={490} start={wf(scene, 2, 'by eight')} tex={T`\dfrac19\text{ of the chain}=\dfrac{\pi}{8}`} size={56} />
        <EqSplit x={900} y={660} parts={[[T`\text{chain}=9\times\dfrac{\pi}{8}`, wf(scene, 2, 'multiply by nine')], [T`=\dfrac{9\pi}{8}`, wf(scene, 2, 'nine pi over eight')]]} size={56} lastColor={GRN} />
      </Win>
      <Win from={L(3)} to={L(5)}>
        <EqSplit x={900} y={100} parts={[[T`3\times\dfrac{9\pi}{8}`, wf(scene, 3, 'three chains')], [T`=\dfrac{27\pi}{8}`, wf(scene, 3, 'twenty seven')]]} size={56} color={GRN} />
        <EqSplit x={900} y={265} parts={[[T`9\pi`, wf(scene, 3, 'big circle')], [T`=\dfrac{72\pi}{8}`, wf(scene, 3, 'seventy two')]]} size={56} color={VIO} />
        <EqSplit x={900} y={440} end={L(5)} parts={[[T`\dfrac{27\pi}{8}+\dfrac{72\pi}{8}`, wf(scene, 4, 'together')], [T`=\dfrac{99\pi}{8}`, wf(scene, 4, 'ninety nine')]]} size={56} lastColor={OK} />
      </Win>
      <Badge x={1560} y={690} value="C" start={wf(scene, 4, 'answer is c', 2)} />
      <Win from={L(5)}>
        <Chip x={1560} y={380} start={L(5, 0.1)} color={OK} soft size={52} center><Tex tex={T`\text{total area}=\dfrac{99\pi}{8}`} size={56} color={OK} /></Chip>
      </Win>
      <Chime start={lineEnd(scene, 4)} />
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
  const cut1 = AY + BIG.r; // 364: one big radius below the tip
  const y2 = AY + rk(1), y3 = AY + rk(2); // 225, 179
  const tCopy = wf(scene, 3, 'copy');
  const slide = ease(f, tCopy, 40);
  const cpx = 1250 + (AX - 1250) * slide, cpy = 300 + (AY - 300) * slide;
  const other = ease(f, wf(scene, 9, 'other two'), 30);
  const t1 = wf(scene, 2, 'one big radius'), t3 = wf(scene, 2, 'three big radii');
  return (
    <>
      <Fig n={[5, 5 * other, 5 * other]} chainO={[1, other, other]}>
        <line x1={AX - HW(cut1) - 24} y1={cut1} x2={AX + HW(cut1) + 24} y2={cut1} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={o(wf(scene, 1, 'cut'))} />
        <Dot x={AX} y={cut1} c={AMB} r={10} o={o(wf(scene, 1, 'right where'))} />
        <line x1={AX} y1={AY} x2={AX} y2={BY} stroke={AMB} strokeWidth={5} strokeDasharray="12 9" opacity={o(L(2, 0.05))} />
        {[AY + BIG.r, BIG.y, BY].map((y, i) => <line key={i} x1={AX - 18} y1={y} x2={AX + 18} y2={y} stroke={AMB} strokeWidth={7} opacity={o(i === 0 ? t1 : i === 1 ? t3 + 8 : t3)} />)}
        <Tx x={AX - HW(cut1) - 40} y={cut1 + 17} anchor="end" fill={AMB} o={o(t1)}>1</Tx>
        <Tx x={AX + 30} y={BY - 24} anchor="start" fill={AMB} o={o(t3)}>3</Tx>
        <polygon points={`${AX},${AY} ${AX + HW(cut1)},${cut1} ${AX - HW(cut1)},${cut1}`} fill={AMB} fillOpacity={0.3 * o(L(3))} />
        {f >= tCopy && f < L(4) && (
          <polygon points={`${cpx},${cpy} ${cpx - 120},${cpy + 208} ${cpx + 120},${cpy + 208}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinejoin="round" opacity={o(tCopy) * (1 - ease(f, L(4) - 8, 8))} />
        )}
        <line x1={AX - HW(y2) - 24} y1={y2} x2={AX + HW(y2) + 24} y2={y2} stroke={AMB} strokeWidth={5} strokeDasharray="12 9" opacity={o(wf(scene, 5, 'cut the copy'))} />
        <line x1={AX - HW(y3) - 18} y1={y3} x2={AX + HW(y3) + 18} y2={y3} stroke={AMB} strokeWidth={4} strokeDasharray="8 6" opacity={o(wf(scene, 5, 'again'))} />
      </Fig>
      <Win from={0} to={L(1)}>
        <Chip x={900} y={150} start={wf(scene, 0, 'big circle')} color={VIO} soft size={52}>keep the big circle</Chip>
        <Chip x={900} y={270} start={wf(scene, 0, 'top chain')} color={GRN} soft size={52}>and the top chain</Chip>
      </Win>
      <Win from={L(3)} to={L(5)}>
        <EqSplit x={900} y={140} parts={[[<>a copy,</>, tCopy], [<>1/3 as tall</>, wf(scene, 3, 'one third')]]} size={67} />
        <EqSplit x={900} y={300} parts={[[T`\text{top piece}=\dfrac13\times\dfrac13`, wf(scene, 4, 'copy has')], [T`=\dfrac19`, wf(scene, 4, 'one ninth')]]} size={56} />
        <EqSplit x={900} y={460} parts={[[T`\text{bottom strip}`, wf(scene, 4, 'bottom strip')], [T`=\dfrac89`, wf(scene, 4, 'eight ninths')]]} size={56} lastColor={VIO} />
      </Win>
      <Win from={L(5)} to={L(7)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <Strip y0={cut1} y1={BY} cx={BIG.x} cy={BIG.y} r={BIG.r} sc={0.6} px={1110} py={150} o={o(wf(scene, 5, 'cut the copy', 0, 20))} />
          <Strip y0={y2} y1={cut1} cx={c1.x} cy={c1.y} r={c1.r} sc={1.8} px={1630} py={150} o={o(wf(scene, 5, 'each circle'))} />
        </svg>
        <Chip x={900} y={470} start={wf(scene, 5, 'same share')} color={AMB} soft size={52}>same share in every strip</Chip>
      </Win>
      <Win from={L(6)} to={L(7)}>
        <Label x={900} y={600} center={false} w={950} size={50} start={wf(scene, 6, 'eight ninths')}>big strip = 8/9 of the triangle</Label>
        <Label x={900} y={690} center={false} w={950} size={50} color={VIO} start={wf(scene, 6, 'of all the circles')}>big circle = 8/9 of the circles in this column</Label>
      </Win>
      <Win from={L(7)} to={L(10)}>
        <EqSplit x={900} y={110} parts={[[T`9\pi\div 8\times 9`, wf(scene, 7, 'nine pi')], [T`=\dfrac{81\pi}{8}`, wf(scene, 7, 'eighty one')]]} size={56} />
        <EqSplit x={900} y={285} parts={[[T`\dfrac{81\pi}{8}-\dfrac{72\pi}{8}`, wf(scene, 8, 'take away')], [T`=\dfrac{9\pi}{8}`, wf(scene, 8, 'nine pi')]]} size={56} color={GRN} />
        <EqSplit x={900} y={460} parts={[[T`2\times\dfrac{9\pi}{8}`, wf(scene, 9, 'other two')], [T`=\dfrac{18\pi}{8}`, wf(scene, 9, 'eighteen')]]} size={56} color={GRN} />
        <EqSplit x={900} y={640} parts={[[T`\dfrac{81\pi}{8}+\dfrac{18\pi}{8}`, wf(scene, 9, "that's")], [T`=\dfrac{99\pi}{8}\ \checkmark`, wf(scene, 9, 'ninety nine')]]} size={56} lastColor={OK} />
      </Win>
      <Win from={L(10)}>
        <Chip x={870} y={230} start={L(10, 0.1)} color={GRN} soft size={52}>Solution 1: add the endless chain</Chip>
        <Chip x={870} y={380} start={L(10, 0.4)} color={VIO} soft size={52}>Solution 2: cut off a smaller copy</Chip>
      </Win>
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- traps ----------
/** One red card per wrong choice: `value` on the card as the letter is said, then the working (rows are [tex, frame, struck?]). */
const TrapCard: React.FC<{ from: number; to?: number; letter: string; value: string; vStart: number; rows: [string, number, number?][]; note?: string; nStart?: number }> = ({ from, to = INF, letter, value, vStart, rows, note, nStart = 0 }) => (
  <Win from={from} to={to}>
    <Card x={900} y={110} w={960} h={710} start={from} color={RED} />
    <Label x={940} y={138} center={false} size={72} weight={900} color={RED} start={from + 4}>{letter}</Label>
    <Eq x={1040} y={136} start={vStart} tex={value} size={64} color={RED} />
    {rows.map(([tex, st, strike], i) => (
      <Fragment key={i}>
        <Eq x={940} y={330 + 150 * i} start={st} tex={tex} size={56} color={strike ? MET : C.ink} />
        {strike && <Strike x={930} y={330 + 150 * i + 75} w={strike} start={st + 14} />}
      </Fragment>
    ))}
    {note && <Label x={940} y={330 + 150 * rows.length} center={false} w={880} size={48} weight={700} color={MET} start={nStart}>{note}</Label>}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const stage = f < L(1) ? 0 : f < L(2) ? 1 : f < L(3) ? 2 : 3;
  const hol: Hollow = stage === 0 ? { kFrom: 2 } : stage === 1 ? { chain: [false, false, true] } : stage === 2 ? {} : { kFrom: 2 };
  const glow = stage === 0 ? bump(f, L(0, 0.55), 60) : stage === 2 ? 0.7 : stage === 3 ? bump(f, L(3, 0.55), 60) : 0;
  return (
    <>
      <Fig hol={hol} red={glow * 0.8 + (glow > 0 ? 0.2 : 0)} />
      <TrapCard from={0} to={L(1)} letter="B" value={T`12\pi`} vStart={wf(scene, 0, 'twelve')}
        rows={[[T`9\pi+3\times\pi=12\pi`, wf(scene, 0, 'stops after')]]} note="the tiny circles count too!" nStart={wf(scene, 0, 'the tiny')} />
      <TrapCard from={L(1)} to={L(2)} letter="A" value={T`\dfrac{45\pi}{4}`} vStart={wf(scene, 1, 'forty five')}
        rows={[[T`9\pi+2\times\dfrac{9\pi}{8}=\dfrac{45\pi}{4}`, wf(scene, 1, 'chains in')]]} note="one corner left out" nStart={wf(scene, 1, 'only two')} />
      <TrapCard from={L(2)} to={L(3)} letter="D" value={T`\dfrac{27\pi}{2}`} vStart={wf(scene, 2, 'choice d')}
        rows={[[T`\text{each area}\times\dfrac13`, wf(scene, 2, 'each new'), 430], [T`\pi+\dfrac{\pi}{3}+\dfrac{\pi}{9}+\cdots=\dfrac{3\pi}{2}`, wf(scene, 2, 'in a chain')], [T`9\pi+3\times\dfrac{3\pi}{2}=\dfrac{27\pi}{2}`, wf(scene, 2, 'a third')]]} />
      <TrapCard from={L(3)} letter="E" value={T`18\pi`} vStart={wf(scene, 3, 'choice e')}
        rows={[[T`\text{first circle}=\dfrac13\times 9\pi=3\pi`, wf(scene, 3, 'a third'), 780], [T`9\pi+3\times 3\pi=18\pi`, wf(scene, 3, 'and stopped')]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, wf(scene, 0, 'same kind'), 30);
  return (
    <>
      <Fig fillO={1 - k} thick={1 + 1.2 * k}><Rad start={wf(scene, 0, 'size')} label="r = ?" /></Fig>
      <Card x={900} y={200} w={960} h={440} start={wf(scene, 0, 'same kind')} color={GRN} />
      <Label x={940} y={240} center={false} w={880} size={60} weight={900} start={wf(scene, 0, 'same kind')}>Same picture, unknown size</Label>
      <Label x={940} y={360} center={false} w={880} size={56} weight={800} start={wf(scene, 1, 'all the')}>Total area of all the circles = 22π</Label>
      <Label x={940} y={520} center={false} w={880} size={56} weight={900} color={VIO} start={wf(scene, 1, 'what is')}>Big circle’s radius = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.32} tx={1499} ty={62} fillO={0} thick={2.2}><Rad start={0} label="?" s={0.32} /></Fig>
    <Card x={60} y={125} w={1180} h={400} start={0} color={GRN} />
    <Label x={100} y={165} center={false} w={1100} size={60} weight={900} start={0}>Same picture, unknown size</Label>
    <Label x={100} y={285} center={false} w={1100} size={56} weight={800} start={0}>Total area of all the circles = 22π</Label>
    <Label x={100} y={405} center={false} w={1100} size={56} weight={900} color={VIO} start={0}>Big circle’s radius = ?</Label>
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (a: number) => bump(f, a, 50);
  const tR = wf(scene, 5, 'radius is four', 2);
  const nine = (i: number) => wf(scene, 1, 'eight ninths') + 4 * i;
  const eleven = (i: number) => (i < 3 ? wf(scene, 3, 'three chains') + 5 * i : wf(scene, 3, 'big circle') + 3 * (i - 3));
  return (
    <>
      <Fig fillO={0.25} thick={1.8} chainHi={[g(wf(scene, 3, 'three chains')), g(wf(scene, 3, 'three chains', 0, 6)), g(wf(scene, 3, 'three chains', 0, 12))]} bigHi={g(wf(scene, 3, 'big circle'))}>
        <Rad start={0} label={f >= tR ? '4' : 'r = ?'} />
      </Fig>
      <EqSplit x={900} y={80} end={L(3)} parts={[[T`\text{first circle}`, wf(scene, 0, 'first little')], [T`=\dfrac19`, wf(scene, 0, 'one ninth')], [T`\text{of the big circle}`, wf(scene, 0, 'of the big')]]} size={56} />
      <Win from={L(1)} to={L(3)}>
        <Bar x={900} y={240} w={100} h={90} cols={Array.from({ length: 9 }, (_, i) => (i < 8 ? GRN : VIO))} starts={Array.from({ length: 9 }, (_, i) => nine(i))} />
        <Label x={1300} y={345} size={48} color={GRN} start={wf(scene, 1, 'eight ninths')}>first circle: 8 cells</Label>
        <Label x={1750} y={345} size={48} color={VIO} start={wf(scene, 1, 'its chain')}>rest: 1</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={900} y={430} parts={[[T`\dfrac19\div 8\times 9`, wf(scene, 2, "that's")], [T`=\dfrac18`, wf(scene, 2, 'one eighth')]]} size={56} />
        <EqSplit x={900} y={590} parts={[[T`\text{one chain}`, wf(scene, 2, 'one chain')], [T`=\dfrac18`, wf(scene, 2, 'one eighth')], [T`\text{of the big circle}`, wf(scene, 2, 'of the big')]]} size={56} color={GRN} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Bar x={900} y={110} w={80} h={100} cols={Array.from({ length: 11 }, (_, i) => (i < 8 ? VIO : GRN))} starts={Array.from({ length: 11 }, (_, i) => eleven(i))} />
        <Label x={1220} y={225} size={48} color={VIO} start={wf(scene, 3, 'big circle')}>big circle: 8</Label>
        <Label x={1700} y={225} size={48} color={GRN} start={wf(scene, 3, 'three chains')}>chains: 3</Label>
        <EqSplit x={900} y={330} parts={[[T`\dfrac{11}{8}\text{ of the big circle}`, wf(scene, 3, 'eleven')], [T`=22\pi`, wf(scene, 3, 'twenty two')]]} size={56} />
      </Win>
      <Win from={L(4)}>
        <EqSplit x={900} y={110} parts={[[T`\text{one eighth}=22\pi\div 11`, wf(scene, 4, 'one eighth')], [T`=2\pi`, wf(scene, 4, 'two pi')]]} size={56} />
        <EqSplit x={900} y={280} parts={[[T`\text{big circle}=8\times 2\pi`, wf(scene, 4, 'whole big')], [T`=16\pi`, wf(scene, 4, 'sixteen')]]} size={56} lastColor={VIO} />
        <EqSplit x={900} y={450} parts={[[T`4^2=16`, wf(scene, 5, 'four times four')]]} size={56} />
        <EqSplit x={900} y={580} parts={[[T`\text{radius}=4`, tR]]} size={56} lastColor={OK} />
        {f >= tR && <Badge x={1700} y={600} value="4" start={tR} />}
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hq = [rk(1), rk(2), rk(3)].map((r) => AY + 2 * r);
  const a = wf(scene, 0, 'they shrink');
  const st = f < a + 30 ? 0 : f < a + 60 ? 1 : 2;
  return (
    <>
      <Fig chainHi={[bump(f, a, 40), 0, 0]} />
      <Eq x={AX + 130} y={hq[st] - 76} start={a} end={L(1)} tex={T`\times\dfrac13`} size={52} color={AMB} />
      <Win from={0} to={L(1)}>
        <Card x={900} y={190} w={960} h={200} start={wf(scene, 0, 'the same corner')} color={GRN} />
        <Label x={940} y={225} center={false} w={880} size={56} weight={900} start={wf(scene, 0, 'the same corner')}>same corner, same fraction every time</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={900} y={150} start={wf(scene, 1, 'find that')} tex={T`\text{length}\times\dfrac13`} size={60} color={GRN} />
        <Eq x={900} y={335} start={wf(scene, 1, 'square it')} tex={T`\dfrac13\times\dfrac13=\dfrac19`} size={60} />
        <Eq x={900} y={520} start={wf(scene, 1, 'for area')} tex={T`\text{area}\times\dfrac19`} size={60} color={VIO} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-tip': Tip, 'sol1-ratio': Ratio, 'sol1-big': Big, 'sol1-sum': Sum,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the filled triangle of circles, the given radius 3. No total, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What’s the', <span key="u" style={{ color: RED }}>Total?</span>]}>
    <svg width={640} height={640} viewBox="40 130 800 700">
      <polygon points={TRI} fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={BIG.x} cy={BIG.y} r={BIG.r} fill={VIO} fillOpacity={0.55} stroke={VIO} strokeWidth={8} />
      {[0, 1, 2].map((c) => [1, 2, 3, 4, 5].map((k) => { const q = cc(c, k); return <circle key={`${c}${k}`} cx={q.x} cy={q.y} r={q.r} fill={GRN} fillOpacity={0.7} stroke={GRN} strokeWidth={Math.max(1.5, 7 / k)} />; }))}
      <line x1={AX} y1={BIG.y} x2={AX} y2={BY} stroke={AMB} strokeWidth={12} strokeLinecap="round" />
      <circle cx={AX} cy={BIG.y} r={14} fill={AMB} />
      <text x={AX + 36} y={BIG.y + 130} fontSize={200} fontWeight={900} fill="#fff" stroke={C.ink} strokeWidth={10} paintOrder="stroke">3</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
