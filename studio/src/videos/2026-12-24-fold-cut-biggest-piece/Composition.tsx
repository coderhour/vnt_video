import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fold-cut-biggest-piece';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const FOLD = '#9aa0a6';

/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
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
/** "?" that turns into the answer at frame `at`. */
const Sw: React.FC<{ at: number; a: string; b: string; size: number }> = ({ at: t, a, b, size }) => {
  const f = useCurrentFrame();
  return f < t ? <Tex tex={a} size={size} color={C.ink} /> : <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.15, pop(f, t))})` }}><Tex tex={b} size={size * 1.15} color={OK} /></span>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A card (white box, coloured border) that fades in at `start`. */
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080" fontFamily={NUNITO}>{children}</svg>
);
const G: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 10) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};
const Txt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; rot?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 48, fill = C.ink, anchor = 'middle', rot = 0, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const CH: [string, string][] = [['A', '24'], ['B', '28'], ['C', '32'], ['D', '36'], ['E', '48']];
const Choices5: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number; pulses?: number[]; red?: number[]; greenAt?: number }> = ({
  x, y, size = 48, start = 0, end = INF, pulses = [], red = [], greenAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const pl = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isRed = red[i] !== undefined && f >= red[i];
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : isRed ? RED : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * gp})` }}>
            <span style={{ color: green ? '#fff' : isRed ? RED : C.muted, marginRight: 10 }}>{l}</span>{v}{green ? ' ✓' : ''}
            {isRed && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)', opacity: ease(f, red[i], 8) }} />}
          </div>
        );
      })}
    </div>
  );
};


const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const pts = (a: number[][]) => a.map((q) => q.join(',')).join(' ');

/** Folded rectangle, fold on the LEFT (thick grey dashes), cut from the top-left corner to the bottom-right corner. */
const Fig: React.FC<{
  ox: number; oy: number; w: number; h: number; start?: number; end?: number; cutAt?: number; cutDur?: number;
  lab?: [string, string] | null; labAt?: [number, number]; foldWord?: number; tag?: number;
  glowAt?: number; tri?: number; rightAngle?: number;
}> = ({ ox, oy, w, h, start = 0, end = INF, cutAt = INF, cutDur = 30, lab = null, labAt = [0, 0], foldWord = INF, tag = INF, glowAt = INF, tri = INF, rightAngle = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const p = ease(f, cutAt, cutDur);
  const gl = Math.sin(Math.PI * clamp01((f - glowAt) / 34));
  const ex = ox + w, ey = oy - h;
  return (
    <g opacity={o}>
      <rect x={ox} y={ey} width={w} height={h} fill="#fff" />
      {f >= tri && <polygon points={`${ox},${ey} ${ox},${oy} ${ex},${oy}`} fill={VIO} opacity={0.16 * ease(f, tri, 12)} />}
      <path d={`M ${ox} ${ey} L ${ex} ${ey} L ${ex} ${oy} L ${ox} ${oy}`} fill="none" stroke={GRN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <line x1={ox} y1={ey} x2={ox} y2={oy} stroke={FOLD} strokeWidth={12} strokeDasharray="22 14" />
      {gl > 0.02 && <line x1={ox} y1={ey} x2={ex} y2={oy} stroke={VIO} strokeWidth={9 + 16 * gl} opacity={0.35 * gl} strokeLinecap="round" />}
      {p > 0 && <line x1={ox} y1={ey} x2={ox + w * p} y2={ey + h * p} stroke={VIO} strokeWidth={10} strokeLinecap="round" />}
      {p > 0 && <text x={ox + w * p + 4} y={ey + h * p - 6} fontSize={52} fill={VIO} fontWeight={900}>✂</text>}
      {f >= rightAngle && <path d={`M ${ox + 40} ${oy} L ${ox + 40} ${oy - 40} L ${ox} ${oy - 40}`} fill="none" stroke={C.ink} strokeWidth={6} opacity={ease(f, rightAngle, 8)} />}
      {f >= foldWord && <text x={ox - 28} y={oy - h / 2} fontSize={48} fontWeight={800} fill={FOLD} textAnchor="middle" transform={`rotate(-90 ${ox - 28} ${oy - h / 2})`} opacity={ease(f, foldWord, 8)}>fold</text>}
      {lab && <text x={ox + w / 2} y={oy + 58} fontSize={52} fontWeight={900} fill={C.ink} textAnchor="middle" opacity={ease(f, labAt[0], 8)}>{lab[0]}</text>}
      {lab && <text x={ex + 24} y={oy - h / 2 + 18} fontSize={52} fontWeight={900} fill={C.ink} textAnchor="start" opacity={ease(f, labAt[1], 8)}>{lab[1]}</text>}
      {f >= tag && <text x={ox + w / 2} y={oy + (lab ? 118 : 62)} fontSize={42} fontWeight={800} fill={C.muted} textAnchor="middle" opacity={ease(f, tag, 8)}>not to scale</text>}
    </g>
  );
};

const QTEXT = (m: number[]) => [
  ['A ', INF], ['12 by 8', m[0] ?? INF], [' rectangle of paper is ', INF], ['folded in half', m[1] ?? INF], [' to make the ', INF], ['6 by 8', m[2] ?? INF], [' rectangle shown, with ', INF], ['the fold along its left side', m[3] ?? INF],
  ['. A straight cut is made ', INF], ['from the top of the fold to the bottom right corner', m[4] ?? INF], ['. After unfolding, what is ', INF], ['the perimeter of the largest piece', m[5] ?? INF], ['?', INF],
] as [string, number][];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x = 60, y = 150, w, sz = 48, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      {QTEXT(m).map(([t, s], i) => <span key={i}>{s >= INF ? t : <Mark on={s}>{t}</Mark>}</span>)}
    </div>
  );
};
const VTEXT = ['A 24 by 5 rectangle of paper is folded in half, into a 12 by 5 rectangle. ', 'The fold is on the left. A straight cut is made from the top of the fold to the bottom right corner. ', 'What is the perimeter of the largest piece?'];
const VCard: React.FC<{ scene: Scene; x: number; y: number; w: number; sz: number; full?: boolean }> = ({ scene, x, y, w, sz, full = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3 }}>
      {VTEXT.map((t, i) => <span key={i} style={{ opacity: full ? 1 : ease(f, at(scene, i), 8) }}>{t}</span>)}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Svg>
    <Fig ox={780} oy={720} w={360} h={360} start={-10} cutAt={14} cutDur={70} tag={-10} foldWord={-10} />
    <Txt x={1030} y={520} start={-10} size={150} fill={VIO}>?</Txt>
  </Svg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fs = at(scene, 1, 0.3), fe = at(scene, 1, 0.65);
  const k = ease(f, fs, fe - fs);
  const s = 1 - 2 * k;
  const ox = 100, oy = 680, w = 300, h = 300, fx = ox + w;
  const pulses = [0.2, 0.36, 0.52, 0.68, 0.84].map((t) => at(scene, 5, t));
  return (
    <>
      <Svg>
        {f < fe + 10 && (
          <g opacity={1 - ease(f, fe + 2, 8)}>
            <rect x={fx} y={oy - h} width={w} height={h} fill="#fff" stroke={GRN} strokeWidth={9} />
            <g transform={`translate(${fx} 0) scale(${s} 1) translate(${-fx} 0)`}>
              <rect x={ox} y={oy - h} width={w} height={h} fill="#fff" stroke={GRN} strokeWidth={9} />
            </g>
            <line x1={fx} y1={oy - h} x2={fx} y2={oy} stroke={FOLD} strokeWidth={8} strokeDasharray="18 12" />
          </g>
        )}
        <Fig ox={fx} oy={oy} w={w} h={h} start={fe} lab={['6', '8']} labAt={[at(scene, 2, 0.3), at(scene, 2, 0.45)]} foldWord={at(scene, 2, 0.7)} tag={at(scene, 2, 0.3)} cutAt={at(scene, 3, 0.25)} cutDur={40} />
        <Txt x={fx} y={oy - h - 24} start={at(scene, 1, 0.1)} end={fe} size={52}>12 by 8</Txt>
      </Svg>
      <QCard x={830} y={150} w={1050} sz={46} start={at(scene, 0, 0.5)} m={[at(scene, 1, 0.3), at(scene, 1, 0.6), at(scene, 2, 0.3), at(scene, 2, 0.7), at(scene, 3, 0.3), at(scene, 4, 0.5)]} />
      <Choices5 x={830} y={700} start={at(scene, 0, 0.9)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const cut = ease(f, at(scene, 0, 0.3), 30);
  return (
    <>
      <Svg>
        <rect x={300} y={500} width={560} height={44} rx={8} fill="#fff" stroke={GRN} strokeWidth={7} />
        <rect x={318} y={468} width={560} height={44} rx={8} fill="#fff" stroke={GRN} strokeWidth={7} />
        <G from={at(scene, 0, 0.25)}>
          <line x1={600} y1={360} x2={600} y2={360 + 230 * cut} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
          <text x={575} y={352 + 230 * cut} fontSize={64} fill={VIO}>✂</text>
        </G>
      </Svg>
      <Label x={600} y={650} start={at(scene, 0, 0.5)} size={58} weight={900} color={GRN}>2 layers, 1 cut</Label>
      <Label x={1000} y={260} center={false} start={at(scene, 1, 0.38)} size={68} weight={900} color={GRN}>biggest piece</Label>
      <Label x={1000} y={380} center={false} w={840} start={at(scene, 1, 0.62)} size={60} weight={900} color={VIO}>perimeter = all the way around</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={46} />
    <Choices5 x={60} y={600} />
    <Svg><Fig ox={1030} oy={740} w={220} h={220} cutAt={-10} cutDur={1} lab={['6', '8']} labAt={[-10, -10]} foldWord={-10} /></Svg>
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard scene={scene} x={60} y={260} w={1260} sz={48} full />
    <Svg><Fig ox={120} oy={770} w={288} h={120} cutAt={-10} cutDur={1} lab={['12', '5']} labAt={[-10, -10]} foldWord={-10} /></Svg>
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Cut: SceneComponent = ({ scene }) => {
  const ox = 140, oy = 740, w = 330, h = 440;
  return (
    <>
      <Svg>
        <Fig ox={ox} oy={oy} w={w} h={h} cutAt={-10} cutDur={1} glowAt={at(scene, 0, 0.2)} tri={at(scene, 0, 0.25)} rightAngle={at(scene, 0, 0.45)} />
        <Txt x={ox + w / 2} y={oy + 62} start={at(scene, 0, 0.7)} size={56}>6</Txt>
        <Txt x={ox - 24} y={oy - h / 2 + 18} start={at(scene, 0, 0.82)} size={56} anchor="end">8</Txt>
        <Txt x={ox + w / 2 + 70} y={oy - h / 2 - 20} start={at(scene, 2, 0.55)} size={64} fill={VIO}>10</Txt>
      </Svg>
      <EqSplit x={680} y={250} parts={[[T`6^2 + 8^2`, at(scene, 1, 0.08)]]} />
      <EqSplit x={680} y={370} parts={[[T`36`, at(scene, 1, 0.4)], [T`{}+ 64 =`, at(scene, 1, 0.58)], [T`100`, at(scene, 1, 0.85)]]} />
      <EqSplit x={680} y={510} parts={[[T`\sqrt{100} =`, at(scene, 2, 0.1)], [T`10`, at(scene, 2, 0.6)]]} />
      <Label x={680} y={640} center={false} start={at(scene, 2, 0.6)} size={56} color={VIO} weight={900}>the cut is 10 long</Label>
    </>
  );
};

const CX = 470, OY = 740, U = 55;
const P = (x: number, y: number): number[] => [CX + U * x, OY - U * y];
const Open: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fan = ease(f, at(scene, 0, 0.35), 20);
  const k1 = ease(f, at(scene, 1, 0.2), 26);
  const k2 = ease(f, at(scene, 2, 0.1), 26);
  const sl = ease(f, at(scene, 2, 0.62), 26);
  const sh = 40 * sl;
  const o1 = 14 * fan * (1 - k1), o2 = 14 * fan * (1 - k2);
  const s1 = 1 - 2 * k1, s2 = 1 - 2 * k2;
  const A = pts([P(0, 0), P(6, 0), P(0, 8)]);
  const B = pts([P(6, 0), P(6, 8), P(0, 8)]);
  const hyp = [P(6, 0), P(0, 8)];
  const flipT = (s: number, o: number, dx: number) => `translate(${dx + o} ${-o}) translate(${CX} 0) scale(${s} 1) translate(${-CX} 0)`;
  const tr = ease(f, at(scene, 3, 0.15), 14);
  const piece = (poly: string, col: string, tint: number, tf: string, key: string) => (
    <g key={key} transform={tf}>
      <polygon points={poly} fill={col} opacity={tint + 0.1 * tr} stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
      <line x1={hyp[0][0]} y1={hyp[0][1]} x2={hyp[1][0]} y2={hyp[1][1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      {tr > 0.02 && <polygon points={poly} fill="none" stroke={C.ink} strokeWidth={5 * tr} strokeLinejoin="round" />}
    </g>
  );
  const dBig = 0;
  return (
    <>
      <Svg>
        <G from={-10} to={at(scene, 2, 0.62)}><line x1={CX} y1={OY} x2={CX} y2={OY - 8 * U} stroke={FOLD} strokeWidth={8} strokeDasharray="18 12" /></G>
        {piece(B, VIO, 0.14, flipT(s2, o2, s2 < 0 ? -sh : sh), 'b2')}
        {f >= at(scene, 2, 0.1) - 8 && null}
        {piece(B, VIO, 0.14, `translate(${sh} 0)`, 'b1')}
        {piece(A, GRN, 0.22, flipT(s1, o1, dBig), 'a2')}
        {piece(A, GRN, 0.22, 'translate(0 0)', 'a1')}
        <G from={at(scene, 0, 0.1)} to={at(scene, 1, 0.1)}>
          <Txt x={CX + 3 * U} y={OY + 58} size={48} fill={C.muted}>2 layers</Txt>
        </G>
        {tr > 0.5 && <Txt x={CX + 2 * U} y={OY - 2.4 * U} size={64} fill={GRN} start={at(scene, 3, 0.2)}>1</Txt>}
        {tr > 0.5 && <Txt x={CX - 2 * U} y={OY - 2.4 * U} size={64} fill={GRN} start={at(scene, 3, 0.3)}>1</Txt>}
        {tr > 0.5 && <Txt x={CX + 4.3 * U + sh} y={OY - 5.2 * U} size={64} fill={VIO} start={at(scene, 3, 0.4)}>1</Txt>}
        {tr > 0.5 && <Txt x={CX - 4.3 * U - sh} y={OY - 5.2 * U} size={64} fill={VIO} start={at(scene, 3, 0.5)}>1</Txt>}
      </Svg>
      <Label x={950} y={260} center={false} start={at(scene, 3, 0.2)} size={64} weight={900} color={C.ink}>4 equal triangles</Label>
      <Label x={950} y={380} center={false} start={at(scene, 3, 0.55)} size={58} weight={900} color={GRN}>big piece: 2 of them</Label>
      <Label x={950} y={490} center={false} start={at(scene, 3, 0.7)} size={58} weight={900} color={VIO}>each small piece: 1</Label>
      <Label x={950} y={260} center={false} w={900} start={at(scene, 1, 0.5)} end={at(scene, 2, 0)} size={58} weight={900} color={GRN}>they open into one big triangle</Label>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 420, oy = 740;
  const Q = (x: number, y: number): number[] => [cx + U * x, oy - U * y];
  const t = pts([Q(-6, 0), Q(6, 0), Q(0, 8)]);
  const g0 = Math.sin(Math.PI * clamp01((f - at(scene, 0, 0.3)) / 40));
  const g1 = Math.sin(Math.PI * clamp01((f - at(scene, 1, 0.05)) / 40));
  const ans = at(scene, 3, 0.15);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Svg>
        <polygon points={t} fill={GRN} opacity={0.22} stroke={GRN} strokeWidth={9} strokeLinejoin="round" />
        <line x1={Q(-6, 0)[0]} y1={Q(-6, 0)[1]} x2={Q(0, 8)[0]} y2={Q(0, 8)[1]} stroke={VIO} strokeWidth={10 + 12 * g0} strokeLinecap="round" />
        <line x1={Q(6, 0)[0]} y1={Q(6, 0)[1]} x2={Q(0, 8)[0]} y2={Q(0, 8)[1]} stroke={VIO} strokeWidth={10 + 12 * g0} strokeLinecap="round" />
        <line x1={Q(-6, 0)[0]} y1={oy} x2={Q(6, 0)[0]} y2={oy} stroke={AMB} strokeWidth={10 + 14 * g1} strokeLinecap="round" opacity={0.4 + 0.6 * g1} />
        <line x1={cx} y1={oy} x2={cx} y2={oy - 8 * U} stroke={FOLD} strokeWidth={5} strokeDasharray="14 12" opacity={0.5} />
        <Txt x={cx - 3 * U - 30} y={oy - 4 * U - 12} start={at(scene, 0, 0.45)} size={64} fill={VIO} anchor="end">10</Txt>
        <Txt x={cx + 3 * U + 30} y={oy - 4 * U - 12} start={at(scene, 0, 0.75)} size={64} fill={VIO} anchor="start">10</Txt>
        <Txt x={cx - 3 * U} y={oy + 62} start={at(scene, 1, 0.25)} size={56}>6</Txt>
        <Txt x={cx + 3 * U} y={oy + 62} start={at(scene, 1, 0.45)} size={56}>6</Txt>
        <Txt x={cx} y={oy + 62} start={at(scene, 1, 0.72)} size={56} fill={AMB}>12</Txt>
      </Svg>
      <EqSplit x={880} y={250} parts={[[T`6 + 6 =`, at(scene, 1, 0.3)], [T`12`, at(scene, 1, 0.72)]]} />
      <EqSplit x={880} y={400} size={76} parts={[[T`10 + 10 + 12 =`, at(scene, 2, 0.1)], [<Sw key="a" at={ans} a={T`?`} b={T`32`} size={76} />, at(scene, 2, 0.5)]]} />
      <Choices5 x={880} y={600} start={at(scene, 3, 0)} greenAt={ans + 8} />
      <Confetti x={1500} y={450} start={ans} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = 420, oy = 740, w = 330, h = 440, ey = oy - h, ex = ox + w;
  const ans = at(scene, 4, 0.1);
  const L5 = at(scene, 5);
  const gr = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <Svg>
        <rect x={ox} y={ey} width={w} height={h} fill="#fff" />
        <G from={at(scene, 0, 0.55)}><polygon points={`${ox},${ey} ${ox},${oy} ${ex},${oy}`} fill={GRN} opacity={0.3} /></G>
        <path d={`M ${ox} ${ey} L ${ex} ${ey} L ${ex} ${oy} L ${ox} ${oy}`} fill="none" stroke={FOLD} strokeWidth={7} opacity={0.6} />
        <line x1={ox} y1={ey} x2={ox} y2={oy} stroke={FOLD} strokeWidth={12} strokeDasharray="22 14" />
        <line x1={ox} y1={ey} x2={ex} y2={oy} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        <line x1={ox} y1={oy} x2={ex} y2={oy} stroke={GRN} strokeWidth={10 + 8 * Math.sin(Math.PI * clamp01((f - at(scene, 1, 0.5)) / 40))} strokeLinecap="round" />
        {gr > 0 && <line x1={ox - 6} y1={ey} x2={ox - 6} y2={oy} stroke="#fff" strokeWidth={18} opacity={gr * 0.8} />}
        <G from={at(scene, 3, 0.1)}>
          <polygon points={`${ox},${ey} ${ox},${oy} ${ox - w},${oy}`} fill={VIO} opacity={0.2} stroke={VIO} strokeWidth={6} strokeDasharray="14 10" />
          <line x1={ox} y1={ey} x2={ox - w} y2={oy} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        </G>
        <Txt x={ox + w / 2 + 70} y={oy - h / 2 - 20} start={at(scene, 2, 0.15)} size={64} fill={VIO}>10</Txt>
        <Txt x={ox + w / 2} y={oy + 62} start={at(scene, 2, 0.4)} size={56}>6</Txt>
      </Svg>
      <Label x={880} y={250} center={false} w={950} start={at(scene, 1, 0.3)} end={at(scene, 2, 0)} size={56} weight={900} color={FOLD}>skip the fold: it ends up inside</Label>
      <EqSplit x={880} y={250} parts={[[T`10 + 6 =`, at(scene, 2, 0.2)], [T`16`, at(scene, 2, 0.6)]]} />
      <EqSplit x={880} y={400} size={76} parts={[[T`16 + 16 =`, at(scene, 3, 0.55)], [<Sw key="a" at={ans} a={T`?`} b={T`32`} size={76} />, at(scene, 3, 0.8)]]} />
      <Label x={880} y={560} center={false} w={950} start={L5 + 6} size={56} weight={900} color={GRN}>Opened shape hard to draw? Count the cut and the bottom, then double.</Label>
      <Confetti x={1500} y={420} start={ans} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const u = 36;
  const ox = 120, oy = 600;
  const head = (txt: string, start: number) => <Label x={700} y={160} center={false} start={start} size={68} color={RED} weight={900}>{txt}</Label>;
  const cx = 300, y0 = 440, v = 30;
  const R = (x: number, y: number): number[] => [cx + v * x, y0 - v * y];
  const flash = (t: number) => Math.sin(Math.PI * clamp01((f - t) / 22));
  const f1 = flash(at(scene, 5, 0.25)), f2 = flash(at(scene, 5, 0.55));
  const fl = Math.max(f1, f2);
  return (
    <>
      {/* A */}
      <Win from={L[0]} to={L[1]}>
        {head('A · 24', at(scene, 0, 0.2))}
        <Svg>
          <polygon points={pts([[ox, oy - 8 * u], [ox + 6 * u, oy - 8 * u], [ox + 6 * u, oy]])} fill={RED} opacity={0.18} stroke={RED} strokeWidth={8} strokeLinejoin="round" />
          <Txt x={ox + 3 * u} y={oy - 8 * u - 18} start={at(scene, 0, 0.55)} size={52}>6</Txt>
          <Txt x={ox + 6 * u + 24} y={oy - 4 * u + 16} start={at(scene, 0, 0.6)} size={52} anchor="start">8</Txt>
          <Txt x={ox + 3 * u - 30} y={oy - 4 * u + 30} start={at(scene, 0, 0.65)} size={52} anchor="end" fill={VIO}>10</Txt>
        </Svg>
        <EqSplit x={700} y={280} parts={[[T`6 + 8 + 10 =`, at(scene, 0, 0.5)], [T`24`, at(scene, 0, 0.72)]]} />
        <Label x={700} y={420} center={false} w={1000} start={at(scene, 0, 0.8)} size={52} weight={800} color={RED}>one small piece</Label>
      </Win>
      {/* B */}
      <Win from={L[1]} to={L[2]}>
        {head('B · 28', at(scene, 1, 0.1))}
        <Svg>
          <Fig ox={ox} oy={oy} w={6 * u} h={8 * u} start={L[1]} cutAt={L[1] + 2} cutDur={1} lab={['6', '8']} labAt={[at(scene, 1, 0.5), at(scene, 1, 0.5)]} />
        </Svg>
        <EqSplit x={700} y={280} parts={[[T`6 + 8 + 6 + 8 =`, at(scene, 1, 0.5)], [T`28`, at(scene, 1, 0.8)]]} />
        <Label x={700} y={420} center={false} w={1000} start={at(scene, 1, 0.6)} size={52} weight={800} color={RED}>around the folded rectangle</Label>
      </Win>
      {/* D */}
      <Win from={L[2]} to={L[4]}>
        {head('D · 36', at(scene, 2, 0.2))}
        <Svg>
          <polygon points={pts([R(0, 8), R(0, -8), R(6, 0)])} fill={RED} opacity={0.15} />
          <polygon points={pts([R(0, 8), R(0, 0), R(6, 0)])} fill={GRN} opacity={0.3} />
          <G from={at(scene, 2, 0.6)}><polygon points={pts([R(0, 0), R(0, -8), R(6, 0)])} fill={RED} opacity={0.25} /></G>
          <polygon points={pts([R(0, 8), R(0, -8), R(6, 0)])} fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" />
          <G from={at(scene, 2, 0.6)}><line x1={R(0, 0)[0]} y1={R(0, 0)[1]} x2={R(6, 0)[0]} y2={R(6, 0)[1]} stroke={FOLD} strokeWidth={5} strokeDasharray="12 10" /></G>
          <Txt x={cx - 24} y={y0 + 16} start={at(scene, 3, 0.25)} size={56} anchor="end">16</Txt>
          <Txt x={cx + 3 * v + 36} y={y0 - 4 * v - 14} start={at(scene, 3, 0.45)} size={56} anchor="start" fill={VIO}>10</Txt>
          <Txt x={cx + 3 * v + 36} y={y0 + 4 * v + 40} start={at(scene, 3, 0.5)} size={56} anchor="start" fill={VIO}>10</Txt>
          <G from={at(scene, 3, 0.8)}><text x={cx + 90} y={y0 + 40} fontSize={150} fontWeight={900} fill={RED} textAnchor="middle">✗</text></G>
        </Svg>
        <EqSplit x={700} y={270} parts={[[T`8 + 8 =`, at(scene, 3, 0.2)], [T`16`, at(scene, 3, 0.32)]]} />
        <EqSplit x={700} y={390} parts={[[T`10 + 10 + 16 =`, at(scene, 3, 0.5)], [T`36`, at(scene, 3, 0.65)]]} />
        <Label x={700} y={540} center={false} w={1100} start={at(scene, 3, 0.78)} size={56} weight={900} color={RED}>the fold is on the left, not the bottom</Label>
      </Win>
      {/* E */}
      <Win from={L[4]}>
        {head('E · 48', at(scene, 4, 0.15))}
        <Svg>
          <polygon points={pts([R(-6, 0), R(0, 0), R(0, 8)])} fill={GRN} opacity={0.3} />
          <polygon points={pts([R(6, 0), R(0, 0), R(0, 8)])} fill={VIO} opacity={0.3} />
          <polygon points={pts([R(-6, 0), R(6, 0), R(0, 8)])} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
          <Txt x={cx - 2 * v} y={y0 - 1.2 * v} start={at(scene, 4, 0.5)} size={56} fill={GRN}>24</Txt>
          <Txt x={cx + 2 * v} y={y0 - 1.2 * v} start={at(scene, 4, 0.62)} size={56} fill={VIO}>24</Txt>
          {fl > 0.02 && <line x1={cx} y1={y0} x2={cx} y2={y0 - 8 * v} stroke={RED} strokeWidth={8 + 14 * fl} strokeLinecap="round" opacity={0.3 + 0.7 * fl} />}
        </Svg>
        <EqSplit x={700} y={270} parts={[[T`24 + 24 =`, at(scene, 4, 0.55)], [T`48`, at(scene, 4, 0.8)]]} />
        <Label x={700} y={420} center={false} w={1100} start={at(scene, 5, 0.2)} size={58} weight={900} color={RED}>the fold is counted twice</Label>
        <Label x={700} y={520} center={false} w={1100} start={at(scene, 5, 0.6)} size={58} weight={900} color={RED}>and it isn't an edge of the piece</Label>
      </Win>
      <Choices5 x={60} y={730} red={[L[1] - 6, L[2] - 6, INF, L[4] - 6, at(scene, 5, 0.85)]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const ox = 100, oy = 760, w = 480, h = 200;
  return (
    <>
      <Svg>
        <G from={-10} to={at(scene, 1, 0)}>
          <rect x={ox} y={oy - h} width={2 * w} height={h} fill="none" stroke={FOLD} strokeWidth={6} strokeDasharray="18 12" />
          <Txt x={ox + w} y={oy - h - 20} start={at(scene, 0, 0.35)} size={56}>24</Txt>
        </G>
        <Fig ox={ox + w} oy={oy} w={w} h={h} start={-10} lab={['12', '5']} labAt={[at(scene, 0, 0.75), at(scene, 0, 0.9)]} cutAt={at(scene, 1, 0.3)} cutDur={50} />
        <Txt x={ox + 2 * w + 230} y={oy - h / 2 + 14} start={at(scene, 1, 0.1)} size={42} fill={C.muted}>not to scale</Txt>
      </Svg>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard scene={scene} x={60} y={250} w={1800} sz={48} />
      <Label x={1450} y={640} center={false} start={at(scene, 2, 0.45)} size={60} weight={900} color={VIO}>perimeter = ?</Label>
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const ox = 120, oy = 460, w = 300, h = 125;
  const cx = 420, by = 740, v = 25;
  const S = (x: number, y: number): number[] => [cx + v * x, by - v * y];
  const ans = at(scene, 4, 0.1);
  return (
    <>
      <Svg>
        <Fig ox={ox} oy={oy} w={w} h={h} cutAt={-10} cutDur={1} lab={['12', '5']} labAt={[at(scene, 0, 0.3), at(scene, 0, 0.5)]} />
        <Txt x={ox + 110} y={oy - h + 108} start={at(scene, 1, 0.55)} size={60} fill={VIO}>13</Txt>
        <G from={at(scene, 2, 0.05)}>
          <polygon points={pts([S(-12, 0), S(12, 0), S(0, 5)])} fill={GRN} opacity={0.22} stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
          <line x1={S(-12, 0)[0]} y1={S(-12, 0)[1]} x2={S(0, 5)[0]} y2={S(0, 5)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <line x1={S(12, 0)[0]} y1={S(12, 0)[1]} x2={S(0, 5)[0]} y2={S(0, 5)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        </G>
        <Txt x={S(-6, 2.5)[0] - 20} y={S(-6, 2.5)[1] - 18} start={at(scene, 2, 0.35)} size={56} fill={VIO} anchor="end">13</Txt>
        <Txt x={S(6, 2.5)[0] + 20} y={S(6, 2.5)[1] - 18} start={at(scene, 2, 0.45)} size={56} fill={VIO} anchor="start">13</Txt>
        <Txt x={cx} y={by + 62} start={at(scene, 2, 0.7)} size={56}>24</Txt>
      </Svg>
      <EqSplit x={820} y={170} parts={[[T`12^2 + 5^2`, at(scene, 0, 0.05)]]} />
      <EqSplit x={820} y={265} parts={[[T`144`, at(scene, 0, 0.5)], [T`{}+ 25 =`, at(scene, 0, 0.7)], [T`169`, at(scene, 1, 0.1)]]} />
      <EqSplit x={820} y={360} parts={[[T`169 =`, at(scene, 1, 0.12)], [T`13^2`, at(scene, 1, 0.3)]]} />
      <Label x={1320} y={365} center={false} start={at(scene, 1, 0.6)} size={56} weight={900} color={VIO}>cut = 13</Label>
      <EqSplit x={820} y={470} parts={[[T`13 + 13 + 24`, at(scene, 2, 0.4)]]} />
      <EqSplit x={820} y={590} size={80} parts={[[T`26 + 24 =`, at(scene, 3, 0.05)], [<Sw key="a" at={ans} a={T`?`} b={T`50`} size={80} />, at(scene, 3, 0.5)]]} />
      <Confetti x={1450} y={620} start={ans} seed={9} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 420, oy = 740, u = 55;
  const Q = (x: number, y: number): number[] => [cx + u * x, oy - u * y];
  const per = 2 * Math.hypot(6 * u, 8 * u) + 12 * u;
  const tr = ease(f, at(scene, 0, 0.3), 70);
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <Svg>
          <polygon points={pts([Q(-6, 0), Q(6, 0), Q(0, 8)])} fill={GRN} opacity={0.18} />
          <line x1={cx} y1={oy} x2={cx} y2={oy - 8 * u} stroke={FOLD} strokeWidth={5} strokeDasharray="14 12" opacity={0.5} />
          <polygon points={pts([Q(-6, 0), Q(6, 0), Q(0, 8)])} fill="none" stroke={GRN} strokeWidth={14} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - tr)} />
        </Svg>
        <Label x={880} y={300} center={false} w={950} start={at(scene, 0, 0.12)} size={60} weight={900} color={GRN}>unfold the piece across its fold</Label>
        <Label x={880} y={470} center={false} w={950} start={at(scene, 0, 0.55)} size={60} weight={900} color={VIO}>add only the sides around the outside</Label>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Happy snipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cut': Cut,
  'sol1-open': Open,
  'sol1-add': Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale folded rectangle with the cut and scissors. No opened shape, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Biggest', <span key="u" style={{ color: RED }}>Piece?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560" fontFamily={NUNITO}>
      <rect x={90} y={100} width={380} height={380} fill="#fff" />
      <path d="M 90 100 L 470 100 L 470 480 L 90 480" fill="none" stroke={GRN} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      <line x1={90} y1={100} x2={90} y2={480} stroke={FOLD} strokeWidth={16} strokeDasharray="26 16" />
      <line x1={90} y1={100} x2={470} y2={480} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      <text x={456} y={470} fontSize={70} fill={VIO} fontWeight={900}>✂</text>
      <text x={280} y={555} fontSize={72} fontWeight={900} fill={C.ink} textAnchor="middle">6</text>
      <text x={500} y={310} fontSize={72} fontWeight={900} fill={C.ink} textAnchor="start">8</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
