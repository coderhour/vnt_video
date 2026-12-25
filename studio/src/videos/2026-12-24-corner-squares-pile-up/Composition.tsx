import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corner-squares-pile-up';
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
const GREY = '#8d9ab3';

// ---------- building blocks ----------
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: w && center ? 'center' : undefined, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


const lineEnd = (s: Scene, i: number) => at(s, i, 0.92);

// ---------- the figure: big square, four corner squares, cuts, pieces, badges ----------
type Geo = { x0: number; y0: number; B: number; s0: number; s1: number };
const GM: Geo = { x0: 160, y0: 126, B: 640, s0: 370, s1: 400 }; // s0 = drawn off-scale before the cuts, s1 = to scale (80 px per unit)
const GV: Geo = { x0: 160, y0: 126, B: 660, s0: 450, s1: 480 }; // variant: 60 px per unit
const geo = (g: Geo, s: number) => ({
  xs: [g.x0, g.x0 + g.B - s, g.x0 + s, g.x0 + g.B],
  ys: [g.y0, g.y0 + g.B - s, g.y0 + s, g.y0 + g.B],
});
const SQ = [
  { n: 'LL', cx: 0, ry: 1, sx: -1, sy: 1 },
  { n: 'LR', cx: 1, ry: 1, sx: 1, sy: 1 },
  { n: 'UL', cx: 0, ry: 0, sx: -1, sy: -1 },
  { n: 'UR', cx: 1, ry: 0, sx: 1, sy: -1 },
];
type PF = { k: string; at: number; color: string; end?: number; a?: number; veil?: boolean };
type Ring = { sq: number; at: number; end?: number; color: string };
const BCOL: Record<number, string> = { 1: GREY, 2: OK, 4: VIO };
const layersOf = (k: string) => (k[0] === '1' ? 2 : 1) * (k[1] === '1' ? 2 : 1);
const CORNERS = ['00', '02', '20', '22'];
const SIDES = ['01', '10', '12', '21'];
const win = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

const Fig: React.FC<{
  g: Geo; morphAt?: number; scaled?: boolean; sqAt?: number[]; flash?: number[]; cuts?: number[]; fills?: PF[]; badges?: Record<string, number>; rings?: Ring[];
}> = ({ g, morphAt = INF, scaled = false, sqAt = [0, 0, 0, 0], flash = [], cuts = [], fills = [], badges = {}, rings = [] }) => {
  const f = useCurrentFrame();
  const m = scaled ? 1 : ease(f, morphAt, 26);
  const s = g.s0 + (g.s1 - g.s0) * m;
  const { xs, ys } = geo(g, s);
  const sqPos = (i: number) => [SQ[i].cx ? xs[1] : xs[0], SQ[i].ry ? ys[1] : ys[0]];
  const cutLines: [number, number, number, number][] = [
    [xs[1], ys[0], xs[1], ys[3]], [xs[2], ys[0], xs[2], ys[3]], [xs[0], ys[1], xs[3], ys[1]], [xs[0], ys[2], xs[3], ys[2]],
  ];
  const rect = (k: string) => ({ x: xs[Number(k[1])], y: ys[Number(k[0])], w: xs[Number(k[1]) + 1] - xs[Number(k[1])], h: ys[Number(k[0]) + 1] - ys[Number(k[0])] });
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <rect x={g.x0} y={g.y0} width={g.B} height={g.B} fill="#fff" stroke={C.ink} strokeWidth={6} />
      {SQ.map((q, i) => {
        if (f < sqAt[i]) return null;
        const p = ease(f, sqAt[i], 18);
        const [x, y] = sqPos(i);
        const fl = flash[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash[i]) / 28)));
        return (
          <g key={q.n} opacity={p} transform={`translate(${q.sx * 240 * (1 - p)} ${q.sy * 240 * (1 - p)})`}>
            <rect x={x} y={y} width={s} height={s} fill={GRN} fillOpacity={0.2} stroke={C.ink} strokeWidth={4} />
            {fl > 0.02 && <rect x={x} y={y} width={s} height={s} fill="none" stroke={VIO} strokeWidth={12 * fl} opacity={fl} />}
          </g>
        );
      })}
      {fills.filter((p) => !p.veil).map((p, i) => {
        if (f < p.at) return null;
        const r = rect(p.k);
        return <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={p.color} fillOpacity={(p.a ?? 0.3) * win(f, p.at, p.end)} />;
      })}
      {cutLines.map(([x1, y1, x2, y2], i) => {
        const t = cuts[i] ?? INF;
        if (f < t) return null;
        const p = ease(f, t, 16);
        return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.ink} strokeWidth={4} strokeDasharray="16 10" />;
      })}
      {Object.entries(badges).map(([k, t]) => {
        if (f < t) return null;
        const r = rect(k);
        const n = layersOf(k);
        return (
          <g key={k} transform={`translate(${r.x + r.w / 2} ${r.y + r.h / 2}) scale(${Math.min(1.1, pop(f, t))})`}>
            <circle r={38} fill={BCOL[n]} stroke="#fff" strokeWidth={5} />
            <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={52} fontWeight={900} fill="#fff" fontFamily={NUNITO}>{n}</text>
          </g>
        );
      })}
      {fills.filter((p) => p.veil).map((p, i) => {
        if (f < p.at) return null;
        const r = rect(p.k);
        return <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={p.color} fillOpacity={(p.a ?? 0.8) * win(f, p.at, p.end)} />;
      })}
      {rings.map((rg, i) => {
        if (f < rg.at) return null;
        const [x, y] = sqPos(rg.sq);
        return <rect key={i} x={x} y={y} width={s} height={s} fill="none" stroke={rg.color} strokeWidth={12} opacity={win(f, rg.at, rg.end)} />;
      })}
    </svg>
  );
};

/** A coloured bar that draws itself from (x1,y1) to (x2,y2). */
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number }> = ({ x1, y1, x2, y2, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

const InkLabel: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 56, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>
    <span style={{ textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>{children}</span>
  </Label>
);

// the question card and the five choices (right panel)
const PX = 940;
const QTXT = 'Four 5 by 5 squares are placed inside an 8 by 8 square, one in each corner, with their sides along the sides of the large square. The small squares overlap. What is the total area covered by ';
const QCard: React.FC<{ m3?: number }> = ({ m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: 110, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {QTXT}
      {m3 >= INF ? <span>exactly two</span> : <Mark on={m3}>exactly two</Mark>} of the small squares?
    </div>
  );
};
const CH = ['4', '16', '20', '24', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; starts?: number[]; greenAt?: number }> = ({ x, y, size = 48, starts, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CH.map((c, i) => {
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ ...(starts ? fadeUp(f, starts[i], 10) : {}), background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ opacity: 0.55, fontSize: size * 0.8, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// labels for the question figure (off-scale): 5 along the lower left square, 8 along the big side
const Q5 = (t: number) => (
  <>
    <Seg x1={138} y1={396} x2={138} y2={766} color={GRN} start={t} />
    <InkLabel x={94} y={556} start={t} color={GRN}>5</InkLabel>
  </>
);
const Q8 = (t: number) => (
  <>
    <Seg x1={826} y1={126} x2={826} y2={766} color={C.ink} start={t} />
    <InkLabel x={862} y={416} start={t}>8</InkLabel>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GM} />
    {Q5(0)}{Q8(0)}
    <Chip x={PX} y={130} start={0} color={VIO} soft size={52}>exactly 2 squares: total area?</Chip>
    <ChoiceRow x={PX} y={235} />
    <Countdown scene={scene} seconds={5} x={1400} y={605} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GM} sqAt={[0.1, 0.25, 0.4, 0.55].map((t) => at(scene, 0, t))} />
    <Chip x={1350} y={400} center start={at(scene, 0, 0.7)} color={VIO} size={84}>exactly 2?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GM} flash={[0.1, 0.3, 0.5, 0.7].map((t) => at(scene, 2, t))} />
    {Q5(at(scene, 1, 0.45))}{Q8(at(scene, 1, 0.8))}
    <QCard m3={at(scene, 3, 0.5)} />
    <ChoiceRow x={PX} y={600} starts={[0.03, 0.22, 0.42, 0.6, 0.82].map((t) => at(scene, 4, t))} />
  </>
);

// ---------- asked ----------
const Dot: React.FC<{ pts: [number, number, number][] }> = ({ pts }) => {
  const f = useCurrentFrame();
  if (f < pts[0][2]) return null;
  let x = pts[0][0], y = pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const p = ease(f, pts[i][2], 12);
    x += (pts[i][0] - pts[i - 1][0]) * p;
    y += (pts[i][1] - pts[i - 1][1]) * p;
  }
  return (
    <div style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: AMB, border: '6px solid #fff', boxSizing: 'border-box', boxShadow: `0 0 0 ${6 + 4 * Math.sin(f / 5)}px ${AMB}55`, transform: `scale(${pop(f, pts[0][2])})` }} />
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GM} />
    {Q5(0)}{Q8(0)}
    <Dot pts={[[345, 581, at(scene, 0, 0.2)], [480, 581, at(scene, 0, 0.55)], [480, 446, at(scene, 0, 0.85)], [480, 581, at(scene, 1, 0.02)]]} />
    <Chip x={PX} y={250} start={at(scene, 1, 0.08)} color={GRN} size={96}>exactly 2</Chip>
    <Chip x={PX} y={420} start={at(scene, 1, 0.55)} color={VIO} soft size={56}>no more, no fewer</Chip>
  </>
);

// ---------- solution 1: nine pieces ----------
const Split: SceneComponent = ({ scene }) => {
  const g = GM;
  const s = g.s1;
  const { xs, ys } = geo(g, s);
  const R = [774, 790, 806, 822];
  const Cl = [142, 126, 110];
  const e = at(scene, 5, 0.12);
  const t = (i: number, k: number) => at(scene, i, k);
  const m1 = at(scene, 3, 0.1);
  return (
    <>
      <Fig g={g} morphAt={at(scene, 0, 0.15)} cuts={[at(scene, 5, 0.1), at(scene, 5, 0.25), at(scene, 5, 0.4), at(scene, 5, 0.55)]} />
      {/* the bottom side */}
      <Seg x1={xs[0]} y1={R[0]} x2={xs[3]} y2={R[0]} color={C.ink} start={t(0, 0.5)} end={t(1, 0.05)} />
      <InkLabel x={855} y={716} start={t(0, 0.6)} end={t(1, 0.05)}>8</InkLabel>
      <Seg x1={xs[0]} y1={R[1]} x2={xs[2]} y2={R[1]} color={GRN} start={t(1, 0.1)} end={e} />
      <Seg x1={xs[2]} y1={R[1]} x2={xs[3]} y2={R[1]} color={AMB} start={t(1, 0.6)} end={e} />
      <Seg x1={xs[3]} y1={R[2]} x2={xs[1]} y2={R[2]} color={VIO} start={t(2, 0.1)} end={e} />
      <Seg x1={xs[1]} y1={R[2]} x2={xs[0]} y2={R[2]} color={AMB} start={t(2, 0.6)} end={e} />
      <Seg x1={xs[1]} y1={R[3]} x2={xs[2]} y2={R[3]} color={BLU} start={m1} end={e} />
      <InkLabel x={(xs[0] + xs[2]) / 2} y={676} start={t(1, 0.15)} end={t(3, 0.05)} color={GRN}>5</InkLabel>
      <InkLabel x={(xs[1] + xs[3]) / 2} y={676} start={t(2, 0.15)} end={t(3, 0.05)} color={VIO}>5</InkLabel>
      {[3, 2, 3].map((v, i) => (
        <InkLabel key={i} x={(xs[i] + xs[i + 1]) / 2} y={676} start={t(3, 0.1 + i * 0.1 + (i === 1 ? 0.35 : 0))} color={i === 1 ? BLU : '#b87400'}>{v}</InkLabel>
      ))}
      {/* the left side */}
      <Seg x1={Cl[0]} y1={ys[0]} x2={Cl[0]} y2={ys[2]} color={GRN} start={t(4, 0.1)} end={e} />
      <Seg x1={Cl[0]} y1={ys[2]} x2={Cl[0]} y2={ys[3]} color={AMB} start={t(4, 0.3)} end={e} />
      <Seg x1={Cl[1]} y1={ys[3]} x2={Cl[1]} y2={ys[1]} color={VIO} start={t(4, 0.2)} end={e} />
      <Seg x1={Cl[1]} y1={ys[1]} x2={Cl[1]} y2={ys[0]} color={AMB} start={t(4, 0.4)} end={e} />
      <Seg x1={Cl[2]} y1={ys[1]} x2={Cl[2]} y2={ys[2]} color={BLU} start={t(4, 0.5)} end={e} />
      {[3, 2, 3].map((v, i) => (
        <InkLabel key={i} x={62} y={(ys[i] + ys[i + 1]) / 2 - 30} start={t(4, 0.6 + i * 0.1)} color={i === 1 ? BLU : '#b87400'}>{v}</InkLabel>
      ))}
      {/* equations */}
      <EqSplit x={PX} y={140} size={64} parts={[[T`\text{right end: } 8 - 5 =`, t(1, 0.4)], [T`3`, t(1, 0.78)]]} />
      <EqSplit x={PX} y={260} size={64} parts={[[T`\text{left end: } 8 - 5 =`, t(2, 0.45)], [T`3`, t(2, 0.8)]]} />
      <EqSplit x={PX} y={380} size={64} parts={[[T`3 + 3 =`, t(3, 0.1)], [T`6`, t(3, 0.25)]]} />
      <EqSplit x={PX} y={500} size={64} parts={[[T`8 - 6 =`, t(3, 0.42)], [T`2`, t(3, 0.6)]]} lastColor={BLU} />
      <Chip x={PX} y={640} start={t(4, 0.6)} color={VIO} soft size={56}><Tex tex={T`3,\ 2,\ 3`} size={56} color={VIO} /></Chip>
      <Chip x={1280} y={640} start={t(5, 0.72)} color={GRN} size={56}>9 pieces</Chip>
    </>
  );
};

// ---------- solution 1: count the layers ----------
const Count: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const L5 = at(scene, 5), L6 = at(scene, 6);
  const { xs, ys } = geo(GM, GM.s1);
  const end = lineEnd(scene, 6);
  const badges: Record<string, number> = {};
  CORNERS.forEach((k, i) => (badges[k] = t(0, 0.62 + i * 0.07)));
  badges['11'] = t(1, 0.7);
  SIDES.forEach((k, i) => (badges[k] = t(3, 0.55 + i * 0.08)));
  const fills: PF[] = [
    { k: '20', at: t(0, 0.12), end: t(0, 0.9), color: VIO },
    { k: '11', at: t(1, 0.05), end: t(2, 0), color: VIO },
    ...SIDES.map((k, i): PF => ({ k, at: t(2, 0.4 + i * 0.15), end: t(3, 0.9), color: AMB })),
    { k: '21', at: t(4, 0.05), end: L5, color: BLU, a: 0.4 },
    ...SIDES.map((k, i): PF => ({ k, at: L5 + i * 8, color: AMB, a: 0.35 })),
  ];
  return (
    <>
      <Fig g={GM} scaled cuts={[0, 0, 0, 0]} badges={badges} fills={fills}
        rings={[{ sq: 0, at: t(3, 0.12), end: t(4, 0), color: VIO }, { sq: 1, at: t(3, 0.2), end: t(4, 0), color: BLU }]} />
      <Seg x1={xs[1]} y1={ys[3] + 12} x2={xs[2]} y2={ys[3] + 12} color={C.ink} start={t(4, 0.15)} end={L5} />
      <InkLabel x={(xs[1] + xs[2]) / 2} y={ys[3] + 16} start={t(4, 0.2)} end={L5}>2</InkLabel>
      <Seg x1={xs[0] - 16} y1={ys[2]} x2={xs[0] - 16} y2={ys[3]} color={C.ink} start={t(4, 0.3)} end={L5} />
      <InkLabel x={xs[0] - 56} y={(ys[2] + ys[3]) / 2 - 30} start={t(4, 0.35)} end={L5}>3</InkLabel>
      <EqSplit x={PX} y={130} size={64} parts={[[T`3 \times 3`, t(0, 0.2)]]} />
      <EqSplit x={PX} y={230} size={64} parts={[[T`2 \times 2`, t(1, 0.2)]]} />
      <Chip x={PX} y={340} start={t(3, 0.75)} color={OK} soft size={52}>exactly 2 layers</Chip>
      <EqSplit x={PX} y={470} size={64} parts={[[T`2 \times 3 =`, t(4, 0.15)], [T`6`, t(4, 0.6)]]} />
      <EqSplit x={PX} y={590} size={64} parts={[[T`4 \times 6 =\ ?`, L5 + 4]]} end={L6} />
      <EqSplit x={PX} y={590} size={64} parts={[[T`4 \times 6 =`, L6], [T`24`, L6 + 6]]} lastColor={OK} />
      <ChoiceRow x={PX} y={710} greenAt={end} />
      <Badge x={1650} y={500} value="24" sub="area" start={end} />
      <Confetti x={1650} y={500} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: add up the layers ----------
const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const L1 = t(1, 0.04);
  const end5 = lineEnd(scene, 5);
  const badges: Record<string, number> = {};
  CORNERS.forEach((k, i) => (badges[k] = t(1, 0.25 + i * 0.07)));
  SIDES.forEach((k, i) => (badges[k] = t(1, 0.55 + i * 0.07)));
  badges['11'] = t(1, 0.85);
  const fills: PF[] = [
    ...CORNERS.map((k): PF => ({ k, at: t(2, 0.05), end: t(3, 0), color: VIO })),
    { k: '11', at: t(3, 0.05), end: t(4, 0), color: VIO },
    ...SIDES.map((k): PF => ({ k, at: t(4, 0.05), color: AMB })),
  ];
  const sq = [[160, 130], [450, 130], [160, 430], [450, 430]];
  return (
    <>
      <Win from={0} to={L1}>
        {sq.map(([x, y], i) => {
          const st = t(0, 0.08 + i * 0.1);
          return (
            <Card key={i} x={x} y={y} w={270} h={270} start={st} color={C.ink} />
          );
        })}
        {sq.map(([x, y], i) => (
          <InkLabel key={i} x={x + 135} y={y + 100} start={t(0, 0.1 + i * 0.1)} color={GRN} size={72}>25</InkLabel>
        ))}
      </Win>
      <Win from={L1} to={INF}>
        <Fig g={GM} scaled cuts={[0, 0, 0, 0]} badges={badges} fills={fills} />
      </Win>
      <EqSplit x={PX} y={130} size={64} parts={[[T`4 \times 25 =`, t(0, 0.45)], [T`100`, t(0, 0.8)]]} />
      <EqSplit x={PX} y={250} size={64} parts={[[T`4 \times 9 =`, t(2, 0.35)], [T`36`, t(2, 0.7)]]} />
      <EqSplit x={PX} y={370} size={64} parts={[[T`4 \times 4 =`, t(3, 0.45)], [T`16`, t(3, 0.75)]]} />
      <EqSplit x={PX} y={490} size={64} parts={[[T`100 - 36 - 16 =`, t(4, 0.2)], [T`48`, t(4, 0.6)]]} />
      <EqSplit x={PX} y={610} size={64} parts={[[T`48 \div 2 =`, t(5, 0.12)], [T`24`, t(5, 0.8)]]} lastColor={OK} />
      <Chip x={PX} y={740} start={t(6, 0.5)} color={VIO} soft size={52}>layers add up to 100</Chip>
      <Chime start={end5} />
    </>
  );
};

// ---------- traps ----------
const TC: React.FC<{ y: number; start: number; num: string; letter: string; children: React.ReactNode }> = ({ y, start, num, letter, children }) => (
  <>
    <Card x={PX} y={y} w={920} h={104} start={start} color={RED} />
    <Label x={PX + 28} y={y + 14} center={false} size={64} weight={900} start={start}><span style={{ opacity: 0.5, fontSize: 48, marginRight: 10 }}>{letter}</span>{num}</Label>
    <Label x={PX + 250} y={y + 22} center={false} size={50} weight={800} color={RED} start={start + 6}>{children}</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const strip1 = ['01', '11', '21'];
  const strip2 = ['10', '11', '12'];
  const fills: PF[] = [
    ...CORNERS.map((k): PF => ({ k, at: t(0, 0.1), end: t(1, 0), color: RED })),
    { k: '11', at: t(1, 0.1), end: t(2, 0), color: RED },
    ...strip1.map((k): PF => ({ k, at: t(2, 0.3), end: t(4, 0.5), color: BLU })),
    ...strip2.map((k): PF => ({ k, at: t(2, 0.7), end: t(4, 0.5), color: VIO })),
    ...SIDES.map((k): PF => ({ k, at: t(4, 0.8), color: OK })),
  ];
  const badges: Record<string, number> = {};
  CORNERS.forEach((k, i) => (badges[k] = t(0, 0.4 + i * 0.07)));
  badges['11'] = t(1, 0.5);
  return (
    <>
      <Fig g={GM} scaled cuts={[0, 0, 0, 0]} fills={fills} badges={badges} />
      <TC y={110} start={t(0, 0.05)} letter="E" num="36">corner pieces: 1 layer</TC>
      <TC y={224} start={t(1, 0.05)} letter="A" num="4">center: 4 layers</TC>
      <TC y={338} start={t(2, 0.05)} letter="B" num="16"><Tex tex={T`\text{one strip: } 2 \times 8`} size={50} color={RED} /></TC>
      <TC y={452} start={t(3, 0.1)} letter="C" num="20"><Tex tex={T`16 + 16 - 4 - 4 - 4`} size={50} color={RED} /></TC>
      <EqSplit x={PX} y={590} size={64} parts={[[T`16 + 16 =`, t(4, 0.08)], [T`32`, t(4, 0.2)]]} />
      <EqSplit x={PX} y={700} size={64} parts={[[T`32 - 4 - 4 =`, t(4, 0.45)], [T`24`, t(4, 0.88)]]} lastColor={OK} />
    </>
  );
};

// ---------- variant ----------
const vLabels = (t11: number, t8: number) => (
  <>
    <Seg x1={846} y1={126} x2={846} y2={786} color={C.ink} start={t11} />
    <InkLabel x={908} y={426} start={t11}>11</InkLabel>
    <Seg x1={138} y1={336} x2={138} y2={786} color={GRN} start={t8} />
    <InkLabel x={94} y={536} start={t8} color={GRN}>8</InkLabel>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} sqAt={[0.15, 0.3, 0.45, 0.6].map((t) => at(scene, 1, t))} />
    {vLabels(at(scene, 0, 0.5), at(scene, 1, 0.3))}
    <Chip x={PX + 40} y={100} start={0} color={GRN} size={56}>Your turn!</Chip>
    <EqSplit x={PX + 40} y={260} size={64} parts={[[T`11 \times 11`, at(scene, 0, 0.5)]]} />
    <EqSplit x={PX + 40} y={380} size={64} parts={[[T`4 \text{ squares, each } 8 \times 8`, at(scene, 1, 0.3)]]} />
    <Chip x={PX + 40} y={520} start={at(scene, 1, 0.8)} color={VIO} soft size={52}>exactly 2 layers: area?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} />
    {vLabels(0, 0)}
    <Chip x={PX + 40} y={100} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Chip x={PX + 40} y={215} start={0} color={VIO} soft size={52}>exactly 2 layers: area?</Chip>
    <Countdown scene={scene} seconds={5} x={1400} y={605} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const s = GV.s1;
  const { xs, ys } = geo(GV, s);
  const L3 = t(3, 0);
  const end = lineEnd(scene, 3);
  const R = [802, 818, 834];
  const cuts = [t(2, 0.02), t(2, 0.08), t(2, 0.14), t(2, 0.2)];
  return (
    <>
      <Fig g={GV} morphAt={t(0, 0.05)} cuts={cuts} fills={[{ k: '21', at: t(2, 0.25), color: BLU, a: 0.4 }]} />
      <Seg x1={xs[2]} y1={R[0]} x2={xs[3]} y2={R[0]} color={AMB} start={t(0, 0.55)} />
      <Seg x1={xs[1]} y1={R[1]} x2={xs[0]} y2={R[1]} color={AMB} start={t(0, 0.7)} />
      <InkLabel x={(xs[2] + xs[3]) / 2} y={706} start={t(0, 0.6)} color="#b87400">3</InkLabel>
      <InkLabel x={(xs[0] + xs[1]) / 2} y={706} start={t(0, 0.75)} color="#b87400">3</InkLabel>
      <Seg x1={xs[1]} y1={R[2]} x2={xs[2]} y2={R[2]} color={BLU} start={t(1, 0.55)} />
      <InkLabel x={(xs[1] + xs[2]) / 2} y={706} start={t(1, 0.62)} color={BLU}>5</InkLabel>
      <Seg x1={xs[0] - 16} y1={ys[2]} x2={xs[0] - 16} y2={ys[3]} color={C.ink} start={t(2, 0.3)} />
      <InkLabel x={xs[0] - 56} y={(ys[2] + ys[3]) / 2 - 30} start={t(2, 0.32)}>3</InkLabel>
      <EqSplit x={PX} y={130} size={64} parts={[[T`11 - 8 =`, t(0, 0.4)], [T`3`, t(0, 0.6)]]} />
      <EqSplit x={PX} y={240} size={64} parts={[[T`3 + 3 =`, t(1, 0.1)], [T`6`, t(1, 0.28)]]} />
      <EqSplit x={PX} y={350} size={64} parts={[[T`11 - 6 =`, t(1, 0.4)], [T`5`, t(1, 0.62)]]} lastColor={BLU} />
      <EqSplit x={PX} y={480} size={64} parts={[[T`3 \times 5 =`, t(2, 0.25)], [T`15`, t(2, 0.5)]]} />
      <EqSplit x={PX} y={610} size={64} parts={[[T`4 \times 15 =\ ?`, t(2, 0.82)]]} end={L3} />
      <EqSplit x={PX} y={610} size={64} parts={[[T`4 \times 15 =`, L3], [T`60`, L3 + 6]]} lastColor={OK} />
      <Badge x={1650} y={420} value="60" sub="area" start={end} />
      <Confetti x={1650} y={420} start={end} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const badges: Record<string, number> = {};
  [...CORNERS, ...SIDES, '11'].forEach((k, i) => (badges[k] = t(0, 0.1 + i * 0.07)));
  const veil: PF[] = [...CORNERS, '11'].map((k) => ({ k, at: t(1, 0.1), color: '#f6f7fb', a: 0.82, veil: true }));
  return (
    <>
      <Fig g={GM} scaled cuts={[0, 0, 0, 0]} badges={badges} fills={[...veil, ...SIDES.map((k): PF => ({ k, at: t(1, 0.1), color: OK, a: 0.3 }))]} />
      <Chip x={PX} y={200} start={t(0, 0.3)} color={GRN} size={64}>cut into pieces</Chip>
      <Chip x={PX} y={330} start={t(0, 0.68)} color={VIO} size={64}>count the layers</Chip>
      <Chip x={PX} y={480} start={t(1, 0.25)} color={OK} soft size={56}>add only the 2-layer pieces</Chip>
      <SignOff start={t(2, 0.55)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four see-through squares piled in the corners of a big square. Label 8 only, no cuts, no answer.
export const Thumb: React.FC = () => {
  const B = 500, s = 310, x0 = 60, y0 = 40;
  const cols = [GRN, VIO, AMB, BLU];
  const pos = [[x0, y0 + B - s], [x0 + B - s, y0 + B - s], [x0, y0], [x0 + B - s, y0]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Parts', <span key="u" style={{ color: RED }}>Count?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        <rect x={x0} y={y0} width={B} height={B} fill="#fff" stroke={C.ink} strokeWidth={8} />
        {pos.map(([x, y], i) => <rect key={i} x={x} y={y} width={s} height={s} fill={cols[i]} fillOpacity={0.34} stroke={cols[i]} strokeWidth={6} />)}
        <rect x={x0} y={y0} width={B} height={B} fill="none" stroke={C.ink} strokeWidth={8} />
        <text x={x0 + B / 2} y={y0 + B + 70} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>8</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
