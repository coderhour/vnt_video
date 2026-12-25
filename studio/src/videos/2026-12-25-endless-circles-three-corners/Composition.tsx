import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-endless-circles-three-corners';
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

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x, y, w, sz = 44, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      An equilateral triangle has {mk(g(0), 'side length 6')}. {mk(g(1), 'Its inscribed circle is drawn.')} {mk(g(2), 'Then in each corner an endless chain of circles is drawn:')} {mk(g(3), 'each circle touches the two sides at that corner and the circle before it,')} the first one touching the inscribed circle. What is the {mk(g(4), 'total area of all the circles, including the inscribed circle')}?
    </div>
  );
};
const CH = [T`\dfrac{9\pi}{8}`, T`3\pi`, T`\dfrac{27\pi}{8}`, T`4\pi`, T`\dfrac{33\pi}{8}`];
const Chip1: React.FC<{ i: number; size?: number; green?: boolean }> = ({ i, size = 48, green = false }) => (
  <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
    <Tex tex={CH[i]} size={size} color={green ? '#fff' : C.ink} />
    {green ? <span>✓</span> : null}
  </div>
);
/** starts[i] = frame choice i appears; greenAt highlights E. */
const ChoiceRow: React.FC<{ x: number; y: number; starts?: number[]; greenAt?: number; size?: number }> = ({ x, y, starts = [0, 0, 0, 0, 0], greenAt = INF, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 980, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((_, i) => (
        <div key={i} style={{ opacity: ease(f, starts[i], 8), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 14}px)` }}>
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
const Crown: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 70, transform: `scale(${pop(f, start)})` }}>👑</div>;
};
const Vs: React.FC<{ start: number; end?: number; l: string; r: string; lc: string; rc: string; lx: number; rx: number; y: number; pulse?: number; size?: number }> = ({ start, end = INF, l, r, lc, rc, lx, rx, y, pulse = INF, size = 46 }) => (
  <>
    <Chip x={lx} y={y} start={start} end={end} color={GRN} soft size={size} pulse={pulse}><span style={{ color: lc }}>{l}</span></Chip>
    <Chip x={rx} y={y} start={start} end={end} color={VIO} soft size={size} pulse={pulse}><span style={{ color: rc }}>{r}</span></Chip>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.3);
  const b = at(scene, 0, 0.72);
  return (
    <>
      <Fig {...BIGV} o={ease(f, 0, 10)} chainHi={[bump(f, a, 40), bump(f, a, 40), bump(f, a, 40)]} bigHi={bump(f, b, 40)} />
      <Chip x={290} y={380} start={a} color={GRN} soft size={52} center pulse={at(scene, 1)}>all the little ones ?</Chip>
      <Chip x={1620} y={380} start={b} color={VIO} soft size={52} center pulse={at(scene, 1)}>the big one ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g1 = bump(f, L(0, 0.3), 40);
  const pulseDots = bump(f, L(3, 0.1), 60);
  const tp = [P(1.5, 1.5 * S3), P(4.5, 1.5 * S3), P(3, 0)];
  return (
    <>
      <Fig n={[Math.min(4, ease(f, L(2), 100) * 4), Math.min(4, ease(f, L(2), 100) * 4), Math.min(4, ease(f, L(2), 100) * 4)]} bigHi={f < L(2) ? bump(f, L(1, 0.4), 50) : 0} tint={g1 * 0.0}>
        <Six start={L(0, 0.3)} />
        {tp.map(([x, y], i) => <Dot key={i} x={x} y={y} c={VIO} o={ease(f, L(1, 0.5), 8) * (f < L(2) ? 1 : 0)} r={11} />)}
        {f >= L(3) && [0, 1, 2].map((i) => {
          const pts = [[AX + 60, 259.5], [AX - 60, 259.5], [AX, BIG.y - BIG.r]];
          return <Dot key={i} x={pts[i][0]} y={pts[i][1]} c={AMB} r={9 + 7 * pulseDots} o={ease(f, L(3), 6) * (1 - ease(f, L(4) - 6, 6))} />;
        })}
      </Fig>
      <QCard x={880} y={105} w={980} m={[L(0, 0.4), L(1), L(2), L(3), L(4, 0.35)]} start={4} />
      <ChoiceRow x={880} y={650} starts={[L(5, 0.15), L(5, 0.4), L(5, 0.75), L(6, 0.15), L(6, 0.55)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const h = (a: number) => bump(f, a, 40);
  return (
    <>
      <Fig bigHi={h(L(0, 0.05))} chainHi={[h(L(0, 0.4)), h(L(0, 0.58)), h(L(0, 0.76))]} tint={ease(f, L(1), 14)} />
      <Chip x={900} y={200} start={L(1, 0.05)} color={VIO} soft size={52}>all inside one triangle</Chip>
      <Label x={900} y={330} center={false} w={940} size={56} weight={900} start={L(1, 0.2)}>so the total stays under the triangle’s area</Label>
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
    <Fig s={0.32} tx={1499} ty={62} />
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
        <TipLabels s={s} tr={tr} c1={c1} T1={T1} L={L} m1={m1} m3={m3} />
      </Svg>
    </>
  );
};
const TipLabels: React.FC<{ s: number; tr: { tx: number; ty: number }; c1: { x: number; y: number; r: number }; T1: { x: number; y: number }; L: (i: number, t?: number) => number; m1: number; m3: number }> = ({ s, tr, c1, T1, L, m1, m3 }) => {
  const f = useCurrentFrame();
  const X = (x: number) => tr.tx + s * x;
  const Y = (y: number) => tr.ty + s * y;
  const o = (st: number) => (s > 1.9 ? ease(f, st, 10) : 0);
  return (
    <>
      <Tx x={X(c1.x) + 70} y={Y(c1.y) - 20} anchor="start" fill={C.ink} o={o(L(2, 0.2))}>r</Tx>
      <Tx x={X(c1.x) - 150} y={Y((c1.y + AY) / 2) + 6} anchor="end" fill={C.ink} o={o(L(4, 0.3)) * (1 - ease(f, L(5, 0.2), 8))}>2 radii</Tx>
      <Tx x={X(AX) + 40} y={Y(AY) + 110} anchor="start" fill={AMB} o={o(L(1, 0.4))}>30°</Tx>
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
  const hop = [L(2, 0.55), L(2, 0.72), L(2, 0.88)];
  const hopY = [AY + 2 * rk(1) - 60, AY + 2 * rk(2) - 60, AY + 2 * rk(3) - 60];
  const hi = f < hop[0] ? 0 : f < hop[1] ? 1 : f < hop[2] ? 2 : 3;
  const hq = cc(0, Math.min(3, hi + 1));
  return (
    <>
      <Fig chainO={[1, 0.35, 0.35]} bigHi={0}>
        <line x1={AX} y1={AY} x2={AX} y2={BY} stroke={MET} strokeWidth={4} strokeDasharray="10 8" opacity={o(L(0, 0.2))} />
        {ys.map((y, i) => <Dot key={i} x={AX} y={y} c={GRN} o={o(L(0, 0.3 + 0.15 * i))} />)}
        {by.map((y, i) => <Dot key={i} x={AX} y={y} c={VIO} o={o(L(0, 0.5 + 0.15 * i))} />)}
        {ys.map((y, i) => <Tx key={i} x={AX - 30} y={y + (i === 2 ? -6 : 14)} anchor="end" fill={GRN} o={o(L(0, 0.3 + 0.15 * i))}>{i + 1}</Tx>)}
        {by.map((y, i) => <Tx key={i} x={AX + 30} y={y + (i === 2 ? -10 : 14)} anchor="start" fill={VIO} o={o(L(0, 0.5 + 0.15 * i))}>{i + 1}</Tx>)}
        <circle cx={AX} cy={AY + 3 * c1.r} r={10 + 8 * bump(f, L(1, 0.1), 40)} fill="none" stroke={AMB} strokeWidth={6} opacity={o(L(1, 0.1))} />
        {f >= hop[0] && f < L(3) && <circle cx={hq.x} cy={hq.y} r={hq.r + 8} fill="none" stroke={AMB} strokeWidth={4} />}
      </Fig>
      <Win from={L(1)} to={L(3)}>
        <Chip x={900} y={140} start={L(1, 0.3)} color={AMB} soft size={52}>little ends = big starts</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={900} y={140} start={L(2, 0.05)} color={AMB} soft size={52}>3 little radii = 1 big radius</Chip>
        <Eq x={900} y={260} start={L(2, 0.1)} tex={T`3\text{ little radii} = 1\text{ big radius}`} size={56} />
        <Eq x={900} y={390} start={L(2, 0.35)} tex={T`\text{width}\times\dfrac13`} size={64} color={GRN} />
        <Eq x={AX + 120} y={f < hop[1] ? hopY[0] : f < hop[2] ? hopY[1] : hopY[2]} start={hop[0]} tex={T`\times\dfrac13`} size={52} color={AMB} />
      </Win>
      <Win from={L(3)}>
        <Eq x={900} y={110} start={L(3, 0.05)} tex={T`\dfrac13\times\dfrac13=\dfrac19\text{ of the area}`} size={56} />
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
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = (st: number) => ease(f, st, 10);
  const half = (BX + CXp) / 2;
  return (
    <>
      <Fig chainO={[0.25, 0.25, 0.25]}>
        {/* L1 shaded right half */}
        <polygon points={`${AX},${AY} ${CXp},${BY} ${AX},${BY}`} fill={VIO} fillOpacity={0.12 * o(L(1))} />
        <line x1={AX} y1={AY} x2={AX} y2={AY + (BY - AY) * ease(f, L(0), 30)} stroke={AMB} strokeWidth={7} />
        {[AY + BIG.r, BIG.y, BY].map((y, i) => <line key={i} x1={AX - 16} y1={y} x2={AX + 16} y2={y} stroke={AMB} strokeWidth={7} opacity={o(L(0, 0.3 + 0.2 * i))} />)}
        <path d={`M${AX},${BY - 26} L${AX + 26},${BY - 26} L${AX + 26},${BY}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o(L(1, 0.5))} />
        <Tx x={(AX + CXp) / 2 + 20} y={BY - 36} fill={C.ink} o={o(L(1, 0.2))}>3</Tx>
        <Tx x={(AX + CXp) / 2 + 80} y={(AY + BY) / 2 - 20} fill={C.ink} o={o(L(1, 0.35))}>6</Tx>
        <Six start={0} />
        <Dot x={half} y={BY} o={0} />
      </Fig>
      <EqSplit x={900} y={110} parts={[[T`\text{height}^2 = 6^2 - 3^2`, L(1, 0.5)], [T`= 36 - 9`, L(1, 0.8)]]} size={56} />
      <Eq x={900} y={215} start={L(2)} tex={T`\text{height}^2 = 27`} size={56} />
      <Eq x={900} y={320} start={L(2, 0.3)} tex={T`\text{height} = \sqrt{27} = 3\sqrt{3}`} size={56} />
      <Eq x={900} y={425} start={L(2, 0.6)} tex={T`3\text{ big radii} = 3\sqrt{3}`} size={56} color={AMB} />
      <EqSplit x={900} y={530} parts={[[T`\text{big radius}`, L(2, 0.8)], [T`= \sqrt{3}`, L(2, 0.92)]]} size={56} color={VIO} />
      <EqSplit x={900} y={650} parts={[[T`\text{area} = \pi\times(\sqrt{3})^2`, L(3, 0.4)], [T`= 3\pi`, L(3, 0.8)]]} size={56} lastColor={VIO} />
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
  const cardX = 1420 + (1 - ease(f, L(1, 0.12), 26)) * 500;
  const cp = ease(f, L(1, 0.55), 36);
  const copyTx = 1760 + (TX - 1760) * cp, copyTy = 620 + (TY - 620) * cp;
  const g = (a: number) => bump(f, a, 50);
  const cell = (i: number) => ease(f, L(2, 0.1 + 0.07 * i), 8);
  return (
    <>
      <Fig chainHi={[g(L(4, 0.1)), g(L(4, 0.2)), g(L(4, 0.3))]} bigHi={g(L(4, 0.5))} />
      <EqSplit x={900} y={125} end={L(2)} parts={[[T`\text{first little circle} = \dfrac19\times 3\pi`, L(0, 0.15)], [T`= \dfrac{\pi}{3}`, L(0, 0.7)]]} size={50} />
      <Win from={L(1)} to={L(2)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <ChainG tx={TX} ty={TY} sc={SC} />
          <rect x={cardX - R1 - 6} y={TY + 2 * R1 - R1 - 6} width={2 * R1 + 12} height={2 * R1 + 12} rx={34} fill="#fff" stroke={VIO} strokeWidth={6} opacity={ease(f, L(1, 0.12), 8)} />
          <text x={cardX} y={TY + 2 * R1 + 16} fontSize={52} fontWeight={900} fill={VIO} textAnchor="middle" opacity={ease(f, L(1, 0.25), 8)}>cover it</text>
          <rect x={TX - bw} y={TY - 6} width={2 * bw} height={R1 + 16} rx={16} fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={o(L(1, 0.4))} />
          <g opacity={ease(f, L(1, 0.5), 8)}>
            <rect x={copyTx - bw} y={copyTy - 6} width={2 * bw} height={R1 + 16} rx={16} fill="#fff" fillOpacity={0.6} stroke={AMB} strokeWidth={6} />
            <ChainG tx={copyTx} ty={copyTy} sc={SC / 3} sides={false} />
          </g>
        </svg>
        <Label x={TX + bw + 24} y={TY + 20} center={false} w={300} size={48} color={AMB} start={L(1, 0.85)}>1/9 of the chain</Label>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={900 + i * 100} y={110} width={100} height={110} fill={i < 8 ? GRN : VIO} fillOpacity={0.45 * cell(i)} stroke={C.ink} strokeWidth={4} opacity={cell(i)} />)}
        </svg>
        <Label x={1300} y={235} size={48} color={GRN} start={L(2, 0.5)}>first circle: 8 cells</Label>
        <Label x={1750} y={235} size={48} color={VIO} start={L(2, 0.7)}>rest: 1</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={900} y={330} start={L(3, 0.1)} tex={T`\dfrac89\text{ of the chain} = \dfrac{\pi}{3}`} size={52} />
        <Eq x={900} y={470} start={L(3, 0.35)} tex={T`\dfrac19\text{ of the chain} = \dfrac{\pi}{24}`} size={52} />
        <EqSplit x={900} y={620} parts={[[T`\text{chain} = 9\times\dfrac{\pi}{24}`, L(3, 0.45)], [T`=\dfrac{9\pi}{24}`, L(3, 0.6)], [T`=\dfrac{3\pi}{8}`, L(3, 0.78)]]} size={50} lastColor={GRN} />
      </Win>
      <Win from={L(4)}>
        <EqSplit x={900} y={100} parts={[[T`\text{one chain}=\dfrac{3\pi}{8}`, L(4, 0.02)], [T`\times 3`, L(4, 0.15)], [T`=\dfrac{9\pi}{8}`, L(4, 0.45)]]} size={56} color={GRN} />
        <EqSplit x={900} y={275} parts={[[T`3\pi`, L(4, 0.6)], [T`=\dfrac{24\pi}{8}`, L(4, 0.85)]]} size={56} color={VIO} />
        <EqSplit x={900} y={450} parts={[[T`\dfrac{9\pi}{8}+\dfrac{24\pi}{8}`, L(5, 0.2)], [T`=\dfrac{33\pi}{8}`, L(5, 0.6)]]} size={56} lastColor={OK} />
        {f >= L(5, 0.7) && <Badge x={1700} y={340} value="E" start={L(5, 0.7)} />}
        <Vs start={L(6, 0.05)} lx={890} rx={1330} y={640} l="little ones 9π/8" r="big one 24π/8" lc={GRN} rc={VIO} size={44} />
        <Crown x={1540} y={575} start={L(6, 0.55)} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- sol2 ----------
const HW = (y: number) => (y - AY) * 0.57735; // half width of the triangle at screen y
const CUTS = [AY + BIG.r, AY + 2 * rk(1) + rk(1) - 2 * rk(1) + 0, 0];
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
  const c1 = cc(0, 1), c2 = cc(0, 2);
  const cut1 = AY + BIG.r, cut2 = AY + rk(1), cut3 = AY + rk(2);
  void cut2; void cut3;
  const y2 = AY + 2 * rk(1) - rk(1), y3 = AY + 2 * rk(2) - rk(2);
  const slide = ease(f, L(2, 0.3), 40);
  const cpx = 1250 + (AX - 1250) * slide, cpy = 300 + (AY - 300) * slide;
  const other = ease(f, L(8, 0.05), 30);
  return (
    <>
      <Fig n={[5, 5 * other, 5 * other]} chainO={[1, other, other]}>
        {/* L1 cut through the touching point */}
        <line x1={AX - HW(cut1) - 24} y1={cut1} x2={AX + HW(cut1) + 24} y2={cut1} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={o(L(1, 0.2))} />
        <Dot x={AX} y={cut1} c={AMB} r={10} o={o(L(1, 0.2))} />
        {/* L2 thirds along the height, top piece tinted, copy slides on */}
        <polygon points={`${AX},${AY} ${AX + HW(cut1)},${cut1} ${AX - HW(cut1)},${cut1}`} fill={AMB} fillOpacity={0.3 * o(L(2, 0.1))} />
        <line x1={AX} y1={AY} x2={AX} y2={BY} stroke={AMB} strokeWidth={5} strokeDasharray="12 9" opacity={o(L(2, 0.05))} />
        {[AY + BIG.r, BIG.y, BY].map((y, i) => <line key={i} x1={AX - 18} y1={y} x2={AX + 18} y2={y} stroke={AMB} strokeWidth={7} opacity={o(L(2, 0.05 + 0.1 * i))} />)}
        {f >= L(2, 0.2) && f < L(3, 0.4) && (
          <polygon points={`${cpx},${cpy} ${cpx - 120},${cpy + 208} ${cpx + 120},${cpy + 208}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinejoin="round" opacity={o(L(2, 0.2)) * (1 - ease(f, L(3, 0.35), 8))} />
        )}
        {/* L4 further cuts */}
        <line x1={AX - HW(y2) - 24} y1={y2} x2={AX + HW(y2) + 24} y2={y2} stroke={AMB} strokeWidth={5} strokeDasharray="12 9" opacity={o(L(4, 0.1))} />
        <line x1={AX - HW(y3) - 18} y1={y3} x2={AX + HW(y3) + 18} y2={y3} stroke={AMB} strokeWidth={4} strokeDasharray="8 6" opacity={o(L(4, 0.25))} />
      </Fig>
      <Win from={0} to={L(1)}>
        <Chip x={900} y={150} start={L(0, 0.15)} color={VIO} soft size={52}>keep the big circle</Chip>
        <Chip x={900} y={270} start={L(0, 0.5)} color={GRN} soft size={52}>and the top chain</Chip>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Label x={900} y={140} center={false} w={940} size={52} start={L(2, 0.1)}>1/3 of the way down: a copy, 1/3 as tall</Label>
        <EqSplit x={900} y={300} parts={[[T`\text{top piece} = \dfrac13\times\dfrac13`, L(3, 0.1)], [T`=\dfrac19`, L(3, 0.35)]]} size={56} />
        <EqSplit x={900} y={460} parts={[[T`\text{bottom strip}`, L(3, 0.6)], [T`=\dfrac89`, L(3, 0.75)]]} size={56} lastColor={VIO} />
      </Win>
      <Win from={L(4)} to={L(6)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <Strip y0={cut1} y1={BY} cx={BIG.x} cy={BIG.y} r={BIG.r} sc={0.6} px={1110} py={150} o={o(L(4, 0.45))} />
          <Strip y0={y2} y1={cut1} cx={c1.x} cy={c1.y} r={c1.r} sc={1.8} px={1630} py={150} o={o(L(4, 0.55))} />
          <Strip y0={y3} y1={y2} cx={c2.x} cy={c2.y} r={c2.r} sc={1.8 * 3} px={1630} py={150} o={0} />
        </svg>
        <Chip x={900} y={470} start={L(4, 0.8)} color={AMB} soft size={52}>same share in every strip</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Label x={900} y={600} center={false} w={950} size={50} start={L(5, 0.1)}>big strip = 8/9 of the triangle</Label>
        <Label x={900} y={690} center={false} w={950} size={50} color={VIO} start={L(5, 0.55)}>big circle = 8/9 of the circles in this column</Label>
      </Win>
      <Win from={L(6)} to={L(9)}>
        <EqSplit x={900} y={110} parts={[[T`3\pi\div 8\times 9`, L(6, 0.3)], [T`=\dfrac{27\pi}{8}`, L(6, 0.75)]]} size={56} />
        <EqSplit x={900} y={270} parts={[[T`\dfrac{27\pi}{8}-\dfrac{24\pi}{8}`, L(7, 0.3)], [T`=\dfrac{3\pi}{8}`, L(7, 0.8)]]} size={56} color={GRN} />
        <EqSplit x={900} y={430} parts={[[T`2\times\dfrac{3\pi}{8}`, L(8, 0.2)], [T`=\dfrac{6\pi}{8}`, L(8, 0.45)]]} size={56} color={GRN} />
        <EqSplit x={900} y={590} parts={[[T`\dfrac{27\pi}{8}+\dfrac{6\pi}{8}`, L(8, 0.55)], [T`=\dfrac{33\pi}{8}\ \checkmark`, L(8, 0.8)]]} size={56} lastColor={OK} />
      </Win>
      <Win from={L(9)}>
        <Chip x={900} y={230} start={L(9, 0.1)} color={GRN} soft size={52}>Solution 1: compare the circles</Chip>
        <Chip x={900} y={380} start={L(9, 0.4)} color={VIO} soft size={52}>Solution 2: compare the strips</Chip>
      </Win>
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};
void CUTS;

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; end?: number; letter: string; tex: string; note: string; dy?: number }> = ({ y, start, end = INF, letter, tex, note, dy = 8 }) => (
  <>
    <Card x={900} y={y} w={960} h={150} start={start} end={end} />
    <Label x={930} y={y + 40} center={false} size={64} weight={900} color={RED} start={start + 4} end={end}>{letter}</Label>
    <Eq x={1010} y={y + dy} start={start + 6} end={end} tex={tex} size={52} />
    <Label x={1590} y={y + 48} center={false} w={250} size={36} weight={700} color={MET} start={start + 8} end={end}>{note}</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const stage = f < L(1) ? 0 : f < L(1, 0.55) ? 1 : f < L(2) ? 2 : 3;
  const hol: Hollow = stage === 0 ? { big: true } : stage === 1 ? { chain: [true, true, true] } : stage === 2 ? { chain: [false, true, true] } : { kFrom: 2 };
  return (
    <>
      <Fig hol={hol} red={stage === 3 ? bump(f, L(2, 0.3), 60) * 0.8 + 0.2 : 0} />
      <TrapCard y={110} start={L(0, 0.05)} letter="A" tex={T`3\times\dfrac{3\pi}{8}=\dfrac{9\pi}{8}`} note="leaves out the big circle" />
      <TrapCard y={280} start={L(1, 0.05)} letter="B" dy={40} tex={T`3\pi`} note="only the big circle" />
      <TrapCard y={450} start={L(1, 0.6)} letter="C" tex={T`3\pi+\dfrac{3\pi}{8}=\dfrac{27\pi}{8}`} note="one corner only" />
      <TrapCard y={620} start={L(2, 0.1)} letter="D" tex={T`3\pi+3\times\dfrac{\pi}{3}=4\pi`} note="stops after the first circle" />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const k = ease(f, L(0, 0.3), 30);
  return (
    <>
      <Fig fillO={1 - k} thick={1 + 1.2 * k}><Six start={4} /></Fig>
      <Card x={900} y={250} w={960} h={300} start={L(0, 0.15)} color={GRN} />
      <Label x={940} y={290} center={false} w={880} size={60} weight={900} start={L(0, 0.2)}>Total of all the circumferences = ?</Label>
      <Label x={940} y={440} center={false} w={880} size={46} weight={700} color={MET} start={L(1, 0.2)}>same picture, side 6, big circle included</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.32} tx={1499} ty={62} fillO={0} thick={2.2} />
    <Card x={60} y={125} w={1180} h={260} start={0} color={GRN} />
    <Label x={100} y={165} center={false} w={1100} size={60} weight={900} start={0}>Total of all the circumferences = ?</Label>
    <Label x={100} y={285} center={false} w={1100} size={46} weight={700} color={MET} start={0}>same picture, side 6, big circle included</Label>
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (a: number) => bump(f, a, 50);
  const cell = (i: number) => ease(f, L(2, 0.15 + 0.15 * i), 8);
  return (
    <>
      <Fig fillO={0.25} thick={1.8} chainHi={[g(L(4, 0.1)), g(L(4, 0.25)), g(L(4, 0.4))]} bigHi={g(L(5, 0.1))} />
      <EqSplit x={900} y={90} parts={[[T`2\pi\times\sqrt{3}`, L(0, 0.2)], [T`=2\sqrt{3}\,\pi`, L(0, 0.6)]]} size={56} color={VIO} />
      <Win from={L(1)} to={L(2)}>
        <Eq x={900} y={230} start={L(1, 0.25)} tex={T`\text{area}\times\dfrac19`} size={56} color={MET} />
        <Strike x={890} y={303} w={330} start={L(1, 0.4)} />
        <Eq x={900} y={370} start={L(1, 0.55)} tex={T`\text{length}\times\dfrac13`} size={56} color={GRN} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          {[0, 1, 2].map((i) => <rect key={i} x={900 + i * 150} y={220} width={150} height={100} fill={i < 2 ? GRN : VIO} fillOpacity={0.45 * cell(i)} stroke={C.ink} strokeWidth={4} opacity={cell(i)} />)}
        </svg>
        <Label x={1050} y={335} size={44} color={GRN} start={L(2, 0.5)}>first circle: 2 cells</Label>
        <Label x={1425} y={335} size={44} color={VIO} start={L(2, 0.7)}>rest: 1</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={900} y={400} start={L(3, 0.1)} tex={T`\text{first circle} = \dfrac{2\sqrt{3}\,\pi}{3}`} size={52} />
        <Eq x={900} y={545} start={L(3, 0.4)} tex={T`\div 2\ \to\ \dfrac{\sqrt{3}\,\pi}{3}\text{ (one cell)}`} size={52} />
        <Eq x={900} y={710} start={L(3, 0.7)} tex={T`\times 3\ \to\ \sqrt{3}\,\pi`} size={52} color={GRN} />
      </Win>
      <Win from={L(4)}>
        <EqSplit x={900} y={300} parts={[[T`3\sqrt{3}\,\pi+2\sqrt{3}\,\pi`, L(4, 0.3)], [T`=5\sqrt{3}\,\pi`, L(4, 0.65)]]} size={56} lastColor={OK} />
        <Boxed x={1335} y={285} w={290} h={110} start={L(4, 0.7)} />
        <Vs start={L(5, 0.05)} lx={890} rx={1380} y={520} l="little ones 3√3π" r="big one 2√3π" lc={GRN} rc={VIO} size={44} />
        <Crown x={1480} y={420} start={L(5, 0.15)} end={L(5, 0.5)} />
        <Crown x={1000} y={420} start={L(5, 0.55)} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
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
        <Card x={900} y={190} w={960} h={300} start={L(0, 0.35)} color={GRN} />
        <Label x={940} y={225} center={false} w={880} size={56} weight={900} start={L(0, 0.4)}>same corner, same fraction every time</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={900} y={170} start={L(1, 0.25)} tex={T`\text{length}\times\dfrac13`} size={60} color={GRN} />
        <Eq x={900} y={330} start={L(1, 0.6)} tex={T`\text{area}\times\dfrac{1}{3^2}=\dfrac19`} size={60} color={VIO} />
      </Win>
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-tip': Tip, 'sol1-ratio': Ratio, 'sol1-big': Big, 'sol1-sum': Sum,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): filled triangle of circles, "?" in the big one. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who', <span key="u" style={{ color: RED }}>wins?</span>]}>
    <svg width={640} height={640} viewBox="40 130 800 700">
      <polygon points={TRI} fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={BIG.x} cy={BIG.y} r={BIG.r} fill={VIO} fillOpacity={0.55} stroke={VIO} strokeWidth={8} />
      {[0, 1, 2].map((c) => [1, 2, 3, 4, 5].map((k) => { const q = cc(c, k); return <circle key={`${c}${k}`} cx={q.x} cy={q.y} r={q.r} fill={GRN} fillOpacity={0.7} stroke={GRN} strokeWidth={Math.max(1.5, 7 / k)} />; }))}
      <text x={BIG.x} y={BIG.y + 78} fontSize={230} fontWeight={900} fill="#fff" textAnchor="middle">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
