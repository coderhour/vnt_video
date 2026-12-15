import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-red-three-blue-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TR = '#e5484d'; // Red team (softer than trap red)
const BL = '#3b82f6'; // Blue team
const VIO = C.violet;
const OK = C.green;
const GRN = C.primary;
const TRAP = C.red;
const GREY = '#9aa3b5';

type Pt = [number, number];

// ---------- timing ----------
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- generic building blocks ----------
const useV = (start: number, end: number = INF) => {
  const f = useCurrentFrame();
  const on = f >= start && f < end;
  const o = ease(f, start, 8) * (1 - ease(f, end - 6, 6));
  return { f, on, o };
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: o }}>
      {children}
    </div>
  );
};

const Pl: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: o, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Maths pieces that fade in one by one at their own frames, laid out left to right. */
const Parts: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Cap: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 44, color = C.muted }) => (
  <span style={{ fontSize: size, fontWeight: 800, color, fontFamily: 'inherit' }}>{children}</span>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Disc: React.FC<{ p: Pt; r?: number; color: string; label: string; start?: number; end?: number; fs?: number }> = ({ p, r = 40, color, label, start = -100, end = INF, fs = 40 }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const s = pop(f, start);
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <circle r={r} fill={color} />
      <text y={0} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill="#fff">{label}</text>
    </g>
  );
};

const Arr: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number; pad?: number; dur?: number }> = ({ a, b, start, end = INF, color = GRN, w = 9, pad = 46, dur = 12 }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const p = ease(f, start, dur);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  const p0: Pt = [a[0] + ux * pad, a[1] + uy * pad];
  const p1: Pt = [b[0] - ux * pad, b[1] - uy * pad];
  const h = 34;
  const base: Pt = [p1[0] - ux * h, p1[1] - uy * h];
  const e: Pt = [p0[0] + (base[0] - p0[0]) * p, p0[1] + (base[1] - p0[1]) * p];
  return (
    <g opacity={o}>
      <line x1={p0[0]} y1={p0[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${p1[0]},${p1[1]} ${base[0] - uy * 20},${base[1] + ux * 20} ${base[0] + uy * 20},${base[1] - ux * 20}`} fill={color} opacity={Math.max(0, (p - 0.7) / 0.3)} />
    </g>
  );
};

// ---------- the team network (hexagon of 6 teams, or 3 + 2) ----------
const HEX: Pt[] = [[660, 260], [540, 480], [660, 700], [1260, 260], [1380, 480], [1260, 700]];
type View = { cx: number; cy: number; s: number };
const hexAt = (v: View): Pt[] => HEX.map(([x, y]) => [v.cx + v.s * (x - 960), v.cy + v.s * (y - 480)] as Pt);
const FULL: View = { cx: 960, cy: 480, s: 1 };
const VAR5: Pt[] = [[660, 260], [540, 480], [660, 700], [1300, 330], [1300, 630]];
const varAt = (cx: number, cy: number, s: number): Pt[] => VAR5.map(([x, y]) => [cx + s * (x - 960), cy + s * (y - 480)] as Pt);

const Net: React.FC<{ pts: Pt[]; nR?: number; lineAt?: number; stag?: number; splitAt?: number; crossAt?: number; w?: number }> = ({ pts, nR = 3, lineAt = -100, stag = 2, splitAt = INF, crossAt = INF, w = 7 }) => {
  const f = useCurrentFrame();
  const els: React.ReactNode[] = [];
  let k = 0;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++, k++) {
      const rr = j < nR, bb = i >= nR, cross = !rr && !bb;
      let col = GREY;
      if (f >= splitAt && rr) col = TR;
      if (f >= splitAt && bb) col = BL;
      if (f >= crossAt && cross) col = VIO;
      const p = ease(f, lineAt + k * stag, 10);
      const a = pts[i], b = pts[j];
      els.push(<line key={k} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={col} strokeWidth={col === GREY ? w : w + 2} strokeLinecap="round" opacity={col === GREY ? 0.85 : 1} />);
    }
  }
  return (
    <Svg>
      {els}
      {pts.map((p, i) => <Disc key={i} p={p} color={i < nR ? TR : BL} label={i < nR ? `R${i + 1}` : `B${i - nR + 1}`} />)}
    </Svg>
  );
};

/** "3 W" beside each Red chip (left) and "2 W" beside each Blue chip (right). */
const Tags: React.FC<{ pts: Pt[]; nR?: number; start: number; end?: number; pulse?: number; red?: string; blue?: string; stag?: number }> = ({ pts, nR = 3, start, end = INF, pulse = INF, red = '3 W', blue = '2 W', stag = 3 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {pts.map((p, i) => {
        const isR = i < nR;
        const sc = f >= pulse ? 1 + 0.14 * Math.sin(Math.min(1, (f - pulse) / 36) * Math.PI * 2) * Math.max(0, 1 - (f - pulse) / 40) : 1;
        return (
          <Pl key={i} x={p[0] + (isR ? -112 : 112)} y={p[1] - 34} center start={start + i * stag} end={end} color={isR ? TR : BL} soft size={48}>
            <span style={{ display: 'inline-block', transform: `scale(${sc})` }}>{isR ? red : blue}</span>
          </Pl>
        );
      })}
    </>
  );
};

// ---------- the grid ----------
const GX = 1100, GY = 300, CS = 130;
const colX = (c: number) => GX + CS * c + CS / 2;
const rowY = (r: number) => GY + CS * r + CS / 2;

const Grid: React.FC<{ start?: number; end?: number; cols?: number }> = ({ start = -100, end = INF, cols = 3 }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const s = ease(f, start, 14);
  return (
    <Svg>
      <g opacity={o}>
        {[0, 1, 2].map((r) => [...Array(cols).keys()].map((c) => (
          <rect key={`${r}${c}`} x={GX + CS * c} y={GY + CS * r} width={CS} height={CS} fill="#fff" stroke="#c9cfdd" strokeWidth={4} opacity={s} />
        )))}
        {[0, 1, 2].map((r) => <g key={r} opacity={s}><Disc p={[1030, rowY(r)]} color={TR} label={`R${r + 1}`} /></g>)}
        {[...Array(cols).keys()].map((c) => <g key={c} opacity={s}><Disc p={[colX(c), 235]} color={BL} label={`B${c + 1}`} /></g>)}
      </g>
    </Svg>
  );
};

const GDot: React.FC<{ r: number; c: number; start: number; end?: number; color?: string }> = ({ r, c, start, end = INF, color = BL }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const s = pop(f, start);
  return (
    <Svg>
      <circle cx={colX(c)} cy={rowY(r)} r={35 * s} fill={color} opacity={o} />
    </Svg>
  );
};
const GFlash: React.FC<{ cells: [number, number][]; start: number; end: number }> = ({ cells, start, end }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const pulse = 0.65 + 0.35 * Math.sin((f - start) * 0.5);
  return (
    <Svg>
      {cells.map(([r, c], i) => <circle key={i} cx={colX(c)} cy={rowY(r)} r={46} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="14 10" opacity={o * pulse} />)}
    </Svg>
  );
};
const GShade: React.FC<{ c: number; start: number; end?: number; rows?: number }> = ({ c, start, end = INF, rows = 3 }) => {
  const { on, o } = useV(start, end);
  if (!on) return null;
  return (
    <Svg>
      <rect x={GX + CS * c + 2} y={GY + 2} width={CS - 4} height={CS * rows - 4} fill="#6b7280" opacity={0.28 * o} />
    </Svg>
  );
};
const Badge: React.FC<{ x: number; y: number; v: string | number; color: string; start: number; end?: number }> = ({ x, y, v, color, start, end = INF }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  return (
    <div style={{ position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', background: '#fff', border: `7px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink, opacity: o, transform: `scale(${pop(f, start)})` }}>
      {v}
    </div>
  );
};
const RowBadges: React.FC<{ v: (string | number)[]; start: number; end?: number; cols?: number; stag?: number }> = ({ v, start, end = INF, cols = 3, stag = 5 }) => (
  <>{v.map((n, r) => <Badge key={r} x={GX + CS * cols + 70} y={rowY(r)} v={n} color={TR} start={start + r * stag} end={end} />)}</>
);
const ColBadges: React.FC<{ v: (string | number)[]; start: number; end?: number; stag?: number }> = ({ v, start, end = INF, stag = 5 }) => (
  <>{v.map((n, c) => <Badge key={c} x={colX(c)} y={760} v={n} color={BL} start={start + c * stag} end={end} />)}</>
);

const Xmark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 70 }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  const p = ease(f, start, 10);
  const h = size / 2;
  return (
    <Svg>
      <g opacity={o}>
        <line x1={x - h} y1={y - h} x2={x - h + size * p} y2={y - h + size * p} stroke={TRAP} strokeWidth={14} strokeLinecap="round" />
        <line x1={x + h} y1={y - h} x2={x + h - size * p} y2={y - h + size * p} stroke={TRAP} strokeWidth={14} strokeLinecap="round" />
      </g>
    </Svg>
  );
};

/** Tiny 3x3 grid with one full row or column of dots; optionally crossed out. */
const Mini: React.FC<{ x: number; y: number; kind: 'row' | 'col'; idx: number; start: number; end?: number; cross?: number; cs?: number }> = ({ x, y, kind, idx, start, end = INF, cross = INF, cs = 40 }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  return (
    <Svg>
      <g opacity={o} transform={`translate(${x} ${y})`}>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => {
          const hit = kind === 'row' ? r === idx : c === idx;
          return (
            <g key={`${r}${c}`}>
              <rect x={c * cs} y={r * cs} width={cs} height={cs} fill="#fff" stroke="#c9cfdd" strokeWidth={3} />
              {hit && <circle cx={c * cs + cs / 2} cy={r * cs + cs / 2} r={cs * 0.3} fill={BL} />}
            </g>
          );
        }))}
        {f >= cross && (
          <g opacity={ease(f, cross, 8)}>
            <line x1={-6} y1={-6} x2={cs * 3 + 6} y2={cs * 3 + 6} stroke={TRAP} strokeWidth={9} strokeLinecap="round" />
            <line x1={cs * 3 + 6} y1={-6} x2={-6} y2={cs * 3 + 6} stroke={TRAP} strokeWidth={9} strokeLinecap="round" />
          </g>
        )}
      </g>
    </Svg>
  );
};

// ---------- question card + choices ----------
const CH = ['96', '114', '120', '132', '144'];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number }> = ({ x, y, w, size, start = -100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '20px 32px', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start) }}>
      <span style={{ color: TR, fontWeight: 900 }}>3 Red</span> teams and <span style={{ color: BL, fontWeight: 900 }}>3 Blue</span> teams play a round-robin tournament: every two of the 6 teams play once, no ties. In how many of the 2<sup style={{ fontSize: size * 0.6 }}>15</sup> outcomes does every Red team win 3 games and every Blue team win 2?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; hiAt?: number }> = ({ x, y, size = 54, start = () => -100, hi, hiAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? OK : '#fff', color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const PillRed: React.FC<{ start: number; big?: boolean; y?: number; x?: number }> = ({ start, big = false, y = 128, x = 60 }) => (
  <Pl x={x} y={y} start={start} color={TR} soft size={big ? 56 : 40}>Red: inside wins = losses to Blue</Pl>
);
const PillBlue: React.FC<{ start: number; big?: boolean; y?: number; x?: number }> = ({ start, big = false, y = 128, x = 780 }) => (
  <Pl x={x} y={y} start={start} color={BL} soft size={big ? 56 : 40}>Blue: inside losses = wins over Red</Pl>
);

// =====================================================================
// intro
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const pts = hexAt(FULL);
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 380, top: 140, width: 1160, height: 680, borderRadius: 40, background: 'rgba(12,194,129,0.13)', border: '6px solid rgba(12,194,129,0.35)', opacity: ease(f, 0, 10) }} />
      <div style={{ position: 'absolute', left: 960 - 3, top: 146, width: 6, height: 668, background: 'rgba(12,194,129,0.25)', opacity: ease(f, 0, 10) }} />
      <Net pts={pts} lineAt={at(scene, 0, 0.05)} stag={2} />
      <Lab x={960} y={160} center start={at(scene, 0, 0.05)} size={52} color={GRN} weight={900}>6 teams</Lab>
      <Tags pts={pts} start={at(scene, 0, 0.35)} stag={4} />
      <Pl x={960} y={60} center start={at(scene, 0, 0.8)} color={VIO} size={60}>How many ways?</Pl>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => {
  const pts = hexAt({ cx: 470, cy: 560, s: 0.52 });
  return (
    <>
      <QCard x={60} y={120} w={1800} size={50} start={0} />
      <Net pts={pts} />
      <Tags pts={pts} start={-100} />
      <Parts x={960} y={520} size={86} parts={[[T`15 \text{ games}`, at(scene, 2, 0.25)], [T`\to`, at(scene, 2, 0.55)], [T`2^{15}`, at(scene, 2, 0.7)]]} />
      <ChoiceRow x={60} y={742} size={54}
        start={(i) => (i < 3 ? at(scene, 4, 0.05 + i * 0.33) : at(scene, 5, 0.05 + (i - 3) * 0.45))} />
    </>
  );
};

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const pts = hexAt({ cx: 540, cy: 450, s: 0.72 });
  const L2 = at(scene, 1);
  return (
    <>
      <Net pts={pts} />
      <Tags pts={pts} start={-100} pulse={L2 + 20} />
      <Lab x={1090} y={190} start={at(scene, 0, 0.3)} size={58} w={760}>
        <Mark on={at(scene, 0, 0.45)}>every one of the 15 games gets a winner</Mark>
      </Lab>
      <Parts x={1090} y={430} size={72} parts={[[T`3 \times 3 + 3 \times 2 = 15`, L2 + 30]]} />
      <Pl x={1090} y={580} start={L2 + 100} color={GRN} size={52}>15 wins = 15 games ✓</Pl>
    </>
  );
};

// =====================================================================
// pause scenes
// =====================================================================
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} size={50} />
    <ChoiceRow x={60} y={600} size={54} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const pts = varAt(560, 640, 0.55);
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', padding: '20px 32px', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0) }}>
        <span style={{ color: TR, fontWeight: 900 }}>3 Red</span> and <span style={{ color: BL, fontWeight: 900 }}>2 Blue</span> teams play once each, no ties. Every team wins exactly 2 games. How many outcomes?
      </div>
      <Net pts={pts} nR={3} />
      <Tags pts={pts} start={-100} red="2 W" blue="2 W" />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// =====================================================================
// solution 1
// =====================================================================
const Split: SceneComponent = ({ scene }) => {
  const pts = hexAt(FULL);
  const L1 = at(scene, 1);
  const sp = at(scene, 0, 0.5);
  return (
    <>
      <Net pts={pts} splitAt={sp} crossAt={L1 + 20} />
      <Lab x={600} y={768} center start={sp + 6} size={56} color={TR} weight={900}>inside: 3 games</Lab>
      <Lab x={1320} y={768} center start={sp + 14} size={56} color={BL} weight={900}>inside: 3 games</Lab>
      <Parts x={960} y={105} center size={72} color={VIO} parts={[[T`3 \times 3 = 9`, L1 + 60], [<span key="cg" style={{ fontSize: 64, fontWeight: 900, color: VIO }}>cross games</span>, L1 + 64]]} />
    </>
  );
};

type Row3 = { v: string[]; start: number };
const Tbl: React.FC<{ heads: string[]; rows: Row3[]; hiAt: number; hiColor: string }> = ({ heads, rows, hiAt, hiColor }) => {
  const f = useCurrentFrame();
  const XS = [920, 1270, 1620];
  const YS = [385, 500, 615];
  return (
    <>
      <div style={{ position: 'absolute', left: 740, top: 200, width: 1140, height: 490, opacity: ease(f, 0, 10) * 0, background: 'transparent' }} />
      {heads.map((h, i) => (
        <div key={i} style={{ position: 'absolute', top: 245, width: 400, left: XS[i] - 200, whiteSpace: 'nowrap', textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, ...fadeUp(f, 0) }}>{h}</div>
      ))}
      {[0, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: XS[i] - 140, top: 315, width: 280, height: 370, borderRadius: 28, background: hiColor, opacity: ease(f, hiAt, 12) * 0.16 }} />
      ))}
      {rows.map((r, ri) => r.v.map((v, ci) => (
        <div key={`${ri}${ci}`} style={{ position: 'absolute', left: XS[ci] - 100, top: YS[ri] - 50, width: 200, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.ink, ...fadeUp(f, r.start + ci * 3) }}>{v}</div>
      )))}
    </>
  );
};

const Focus: React.FC<{ kind: 'R' | 'B'; start: number }> = ({ kind, start }) => {
  const col = kind === 'R' ? TR : BL;
  const other = kind === 'R' ? BL : TR;
  const ins: Pt[] = [[400, 330], [500, 330]];
  const crs: Pt[] = [[400, 480], [500, 480], [600, 480]];
  const me: Pt = [200, 420];
  const f = useCurrentFrame();
  const nm = (k: 'R' | 'B', n: number) => `${k}${n}`;
  const mine = kind;
  const oth = kind === 'R' ? 'B' : 'R';
  return (
    <>
      <Svg>
        <g opacity={ease(f, start, 10)}>
          {[...ins, ...crs].map((p, i) => <line key={i} x1={me[0]} y1={me[1]} x2={p[0]} y2={p[1]} stroke="#c3c9d8" strokeWidth={5} />)}
        </g>
        <Disc p={me} r={56} fs={52} color={col} label={`${mine}1`} start={start} />
        {ins.map((p, i) => <Disc key={i} p={p} color={col} label={nm(mine, i + 2)} start={start + 6 + i * 3} />)}
        {crs.map((p, i) => <Disc key={i} p={p} color={other} label={nm(oth, i + 1)} start={start + 14 + i * 3} />)}
      </Svg>
      <Lab x={450} y={236} center start={start + 6} size={42} color={col} weight={800}>2 inside games</Lab>
      <Lab x={500} y={558} center start={start + 14} size={42} color={other} weight={800}>3 cross games</Lab>
      <Lab x={200} y={492} center start={start + 20} size={42} color={C.ink} weight={900}>{kind === 'R' ? 'needs 3 wins' : 'needs 2 wins'}</Lab>
    </>
  );
};

const SolRed: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Focus kind="R" start={4} />
      <Tbl heads={['inside wins', 'cross wins needed', 'losses to Blue']} hiAt={at(scene, 2, 0.7)} hiColor={TR}
        rows={[{ v: ['2', '1', '2'], start: L1 + 40 }, { v: ['1', '2', '1'], start: L2 + 10 }, { v: ['0', '3', '0'], start: L2 + 56 }]} />
      <PillRed big x={760} y={715} start={at(scene, 2, 0.72)} />
    </>
  );
};
const SolBlue: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <PillRed start={0} />
      <Focus kind="B" start={4} />
      <Tbl heads={['inside losses', 'inside wins', 'wins over Red']} hiAt={at(scene, 2, 0.7)} hiColor={BL}
        rows={[{ v: ['2', '0', '2'], start: L1 + 40 }, { v: ['1', '1', '1'], start: L2 + 10 }, { v: ['0', '2', '0'], start: L2 + 56 }]} />
      <PillBlue big x={720} y={715} start={at(scene, 2, 0.72)} />
    </>
  );
};

const SolGrid: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <PillRed start={0} />
      <PillBlue start={0} />
      <Grid start={4} />
      <Lab x={80} y={330} start={L1 + 4} size={60} w={880}><span style={{ color: BL }}>●</span> = Blue beat Red</Lab>
      <GDot r={0} c={1} start={L1 + 30} />
      <GDot r={0} c={2} start={L1 + 70} />
      <GDot r={1} c={2} start={L1 + 100} />
      <RowBadges v={[2, 1, 0]} start={L1 + 130} />
      <Lab x={1650} y={215} center start={L1 + 130} size={44} color={TR}>inside wins</Lab>
      <Lab x={80} y={460} start={L1 + 130} size={56} w={880} color={TR}>row dots = inside wins</Lab>
      <ColBadges v={[0, 1, 2]} start={L2 + 12} />
      <Lab x={80} y={580} start={L2 + 12} size={56} w={880} color={BL}>column dots = inside losses</Lab>
    </>
  );
};

// triangles for loops and ladders
const TA: Pt[] = [[300, 290], [180, 500], [420, 500]];
const TB: Pt[] = [[1000, 290], [880, 500], [1120, 500]];
const Tri: React.FC<{ P: Pt[]; start: number; end?: number }> = ({ P, start, end = INF }) => (
  <>{P.map((p, i) => <Disc key={i} p={p} color={TR} label={`R${i + 1}`} start={start + i * 3} end={end} />)}</>
);

const Shapes: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const a = at(scene, 0, 0.45);
  const cnt = (x: number, y: number, v: string, st: number, end = INF) => <Badge x={x} y={y} v={v} color={TR} start={st} end={end} />;
  return (
    <>
      <Svg>
        <Tri P={TA} start={4} />
        {/* loop A */}
        <Arr a={TA[0]} b={TA[1]} start={a} end={L2} color={GRN} />
        <Arr a={TA[1]} b={TA[2]} start={a + 12} end={L2} color={GRN} />
        <Arr a={TA[2]} b={TA[0]} start={a + 24} end={L2} color={GRN} />
        {/* loop B (reverse) */}
        <Tri P={TB} start={L1 + 70} end={L2} />
        <Arr a={TB[0]} b={TB[2]} start={L1 + 80} end={L2} color={GRN} />
        <Arr a={TB[2]} b={TB[1]} start={L1 + 92} end={L2} color={GRN} />
        <Arr a={TB[1]} b={TB[0]} start={L1 + 104} end={L2} color={GRN} />
        {/* ladder */}
        <Arr a={TA[0]} b={TA[1]} start={L2 + 6} color={GRN} />
        <Arr a={TA[0]} b={TA[2]} start={L2 + 14} color={GRN} />
        <Arr a={TA[1]} b={TA[2]} start={L2 + 30} color={GRN} />
      </Svg>
      <Lab x={300} y={660} center start={a + 40} end={L2} size={64} color={GRN} weight={900}>loop</Lab>
      <Lab x={300} y={740} center start={a + 44} end={L2} size={80}>✊ ✋ ✌️</Lab>
      {cnt(400, 262, '1', L1 + 20, L2)}{cnt(180, 590, '1', L1 + 26, L2)}{cnt(420, 590, '1', L1 + 32, L2)}
      <Lab x={650} y={412} center start={L1 + 100} end={L2} size={70} color={VIO} weight={900}>× 2 loops</Lab>
      {/* ladder labels */}
      {cnt(400, 262, '2', L2 + 40)}{cnt(180, 590, '1', L2 + 48)}{cnt(420, 590, '0', L2 + 56)}
      <Lab x={300} y={150} center start={L2 + 40} size={44} color={C.muted}>top</Lab>
      <Lab x={120} y={662} center start={L2 + 48} size={44} color={C.muted}>middle</Lab>
      <Lab x={480} y={662} center start={L2 + 56} size={44} color={C.muted}>bottom</Lab>
      <Parts x={1000} y={330} size={96} color={VIO} parts={[[T`3 \times 2 = 6`, L2 + 100], [<span key="ld" style={{ fontSize: 80, fontWeight: 900, color: VIO }}>ladders</span>, L2 + 104]]} />
      <Lab x={1000} y={480} start={L2 + 116} size={46} w={780} color={C.muted}>3 choices for the top, 2 for the middle</Lab>
    </>
  );
};

// ---------- sol1-cases ----------
const CaseCell: React.FC<{ n: number; x: number; y: number; sub: string; start: number; children?: React.ReactNode }> = ({ n, x, y, sub, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 415, height: 320, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${C.line}`, padding: '14px 22px', boxShadow: '0 4px 16px rgba(30,40,80,0.06)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: C.ink }}>Case {n}</div>
      <div style={{ fontSize: 32, fontWeight: 800, color: C.muted, marginBottom: 8, whiteSpace: 'nowrap' }}>{sub}</div>
      {children}
    </div>
  );
};
const CL: React.FC<{ start: number; color?: string; children: React.ReactNode; size?: number }> = ({ start, color = C.ink, children, size = 48 }) => {
  const f = useCurrentFrame();
  return <div style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.18, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>{children}</div>;
};

const Cases: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const c2 = L(2), c3 = L(4), c4 = L(5);
  return (
    <>
      {/* case table */}
      <CaseCell n={1} x={50} y={150} sub="loop × loop" start={4}>
        <CL start={L(0, 0.3)}>2 × 2 = 4 inside</CL>
        <CL start={L(1, 0.5)}>3·2·1 = 6 grids</CL>
        <CL start={L(1, 0.8)} color={OK}>4 × 6 = 24</CL>
      </CaseCell>
      <CaseCell n={2} x={485} y={150} sub="Red loop, Blue ladder" start={c2 + 2}>
        <CL start={L(3, 0.3)} size={44}>B3 picks 2 rows</CL>
        <CL start={L(3, 0.8)} color={OK}>2 × 6 × 3 = 36</CL>
      </CaseCell>
      <CaseCell n={3} x={50} y={480} sub="Red ladder, Blue loop" start={c3 + 2}>
        <CL start={c3 + 30} size={44}>mirror of case 2</CL>
        <CL start={L(4, 0.8)} color={OK}>6 × 2 × 3 = 36</CL>
      </CaseCell>
      <CaseCell n={4} x={485} y={480} sub="ladder × ladder" start={c4 + 2}>
        <CL start={L(5, 0.6)} size={44}>6 × 6 = 36 inside</CL>
        <CL start={L(7, 0.6)} size={44} color={VIO}>forced: 1 grid</CL>
        <CL start={L(7, 0.82)} color={OK}>36 × 1 = 36</CL>
      </CaseCell>

      <Grid start={4} />
      {/* case 1 */}
      <RowBadges v={[1, 1, 1]} start={L(0, 0.55)} end={c2} />
      <ColBadges v={[1, 1, 1]} start={L(0, 0.65)} end={c2} />
      <GFlash cells={[[0, 0], [0, 1], [0, 2]]} start={L(1, 0)} end={L(1, 0.2)} />
      <GDot r={0} c={1} start={L(1, 0.2)} end={c2} />
      <GFlash cells={[[1, 0], [1, 2]]} start={L(1, 0.3)} end={L(1, 0.45)} />
      <GDot r={1} c={0} start={L(1, 0.45)} end={c2} />
      <GFlash cells={[[2, 2]]} start={L(1, 0.5)} end={L(1, 0.6)} />
      <GDot r={2} c={2} start={L(1, 0.6)} end={c2} />
      {/* case 2 */}
      <RowBadges v={[1, 1, 1]} start={L(2, 0.45)} end={c3} />
      <ColBadges v={[0, 1, 2]} start={L(2, 0.65)} end={c3} />
      <GFlash cells={[[0, 2], [1, 2]]} start={L(3, 0.05)} end={L(3, 0.22)} />
      <GFlash cells={[[0, 2], [2, 2]]} start={L(3, 0.22)} end={L(3, 0.39)} />
      <GFlash cells={[[1, 2], [2, 2]]} start={L(3, 0.39)} end={L(3, 0.56)} />
      <GDot r={0} c={2} start={L(3, 0.58)} end={c3} />
      <GDot r={2} c={2} start={L(3, 0.6)} end={c3} />
      <GDot r={1} c={1} start={L(3, 0.72)} end={c3} />
      {/* case 3: mirror */}
      <RowBadges v={[0, 1, 2]} start={c3 + 22} end={c4} />
      <ColBadges v={[1, 1, 1]} start={c3 + 26} end={c4} />
      <Lab x={1300} y={130} center start={c3 + 30} end={c4} size={46} color={VIO}>mirror image of case 2</Lab>
      <GDot r={2} c={0} start={c3 + 40} end={c4} />
      <GDot r={2} c={2} start={c3 + 46} end={c4} />
      <GDot r={1} c={1} start={c3 + 54} end={c4} />
      {/* case 4 */}
      <RowBadges v={[2, 1, 0]} start={c4 + 20} />
      <ColBadges v={[0, 1, 2]} start={c4 + 26} />
      <GShade c={0} start={L(6, 0.02)} />
      <Lab x={colX(0)} y={470} center start={L(6, 0.04)} size={38} color={C.muted}>empty</Lab>
      <GDot r={0} c={1} start={L(6, 0.6)} />
      <GDot r={0} c={2} start={L(6, 0.72)} />
      <GFlash cells={[[1, 1]]} start={L(7, 0.1)} end={L(7, 0.3)} />
      <GDot r={1} c={2} start={L(7, 0.45)} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const xs = [300, 600, 900, 1200];
  const end = lineEnd(scene, 1);
  return (
    <>
      <ChoiceRow x={60} y={130} size={50} hi={3} hiAt={end} />
      {['24', '36', '36', '36'].map((v, i) => (
        <Parts key={i} x={xs[i]} y={380} center size={130} color={C.ink} parts={[[v, L(0, 0.15 + i * 0.22)]]} />
      ))}
      {[0, 1, 2].map((i) => <Lab key={i} x={(xs[i] + xs[i + 1]) / 2} y={400} center start={L(0, 0.15 + (i + 1) * 0.22)} size={100} color={C.muted}>+</Lab>)}
      {xs.map((x, i) => <Lab key={i} x={x} y={540} center start={L(0, 0.15 + i * 0.22)} size={42} color={C.muted}>Case {i + 1}</Lab>)}
      <Parts x={1590} y={380} center size={130} color={OK} parts={[[T`=\,132`, L(1, 0.35)]]} />
      <Confetti x={1590} y={450} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// =====================================================================
// solution 2
// =====================================================================
const Eq: React.FC<{ x: number; y: number; label: string; tex: string; start: number; end?: number; color?: string; size?: number }> = ({ x, y, label, tex, start, end = INF, color = C.ink, size = 66 }) => {
  const { f, on, o } = useV(start, end);
  if (!on) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{label}</span>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Sol2Dots: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L3 = L(3), L4 = L(4);
  return (
    <>
      <Grid start={4} />
      <Win from={0} to={L3}>
        <Eq x={80} y={190} label="Red wins:" tex={T`3 \times 3 = 9`} start={L(0, 0.35)} />
        <Eq x={80} y={290} label="inside Red games:" tex={T`3`} start={L(0, 0.75)} />
        <Eq x={80} y={420} label="Red cross wins:" tex={T`9 - 3 = 6`} start={L(1, 0.2)} />
        <Eq x={80} y={520} label="Blue cross wins:" tex={T`9 - 6 = 3`} start={L(1, 0.6)} />
      </Win>
      <Pl x={1700} y={170} center start={L(1, 0.85)} end={L3} color={BL} size={52}>3 dots</Pl>
      <GDot r={0} c={1} start={L(2, 0.05)} end={L3} />
      <GDot r={1} c={0} start={L(2, 0.2)} end={L3} />
      <GDot r={2} c={2} start={L(2, 0.35)} end={L3} />
      <Eq x={80} y={700} label="choose 3 squares of 9:" tex={T`\binom{9}{3} = 84`} size={60} start={L(2, 0.55)} />
      {/* full row / full column */}
      <GDot r={1} c={0} start={L3 + 4} end={L3 + 100} />
      <GDot r={1} c={1} start={L3 + 10} end={L3 + 100} />
      <GDot r={1} c={2} start={L3 + 16} end={L3 + 100} />
      <Lab x={80} y={190} start={L3 + 4} end={L4} size={50} color={TR} w={850}>A full row: this Red team lost all 3 cross games</Lab>
      <Lab x={80} y={330} start={L(3, 0.2)} end={L4} size={46} w={850}>It would need 3 inside wins, but plays only 2 inside games</Lab>
      <Xmark x={1640} y={rowY(1)} start={L(3, 0.28)} end={L3 + 100} />
      <GDot r={0} c={0} start={L3 + 104} end={L4} />
      <GDot r={1} c={0} start={L3 + 110} end={L4} />
      <GDot r={2} c={0} start={L3 + 116} end={L4} />
      <Lab x={80} y={450} start={L3 + 104} end={L4} size={50} color={BL} w={850}>A full column: this Blue team beat all 3 Red teams</Lab>
      <Lab x={80} y={590} start={L3 + 130} end={L4} size={46} w={850}>3 wins is more than the 2 it needs</Lab>
      <Xmark x={colX(0)} y={765} start={L3 + 134} end={L4} />
      {/* thrown out */}
      {[0, 1, 2].map((i) => <Mini key={`r${i}`} x={90 + i * 190} y={190} kind="row" idx={i} start={L4 + i * 6} cross={L4 + 40 + i * 4} />)}
      {[0, 1, 2].map((i) => <Mini key={`c${i}`} x={90 + i * 190} y={360} kind="col" idx={i} start={L4 + 18 + i * 6} cross={L4 + 60 + i * 4} />)}
      <Lab x={640} y={300} start={L4 + 70} size={48} color={TRAP} w={330}>6 full lines</Lab>
      <Parts x={80} y={570} size={72} parts={[[T`84 - 6 =`, L(4, 0.2)], [T`78`, L(4, 0.7)]]} lastColor={OK} />
    </>
  );
};

const Weights: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const card = (x: number, w: number, pat: string, res: string, s0: number, s1: number, col: string) => (
    <>
      <div style={{ position: 'absolute', left: x, top: 130, width: w, height: 245, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${col}`, boxShadow: '0 4px 16px rgba(30,40,80,0.06)', textAlign: 'center', opacity: ease(f, s0, 10) }}>
        <div style={{ marginTop: 10 }}><Tex tex={pat} size={78} color={C.ink} /></div>
        <div style={{ marginTop: 6, fontSize: 50, fontWeight: 900, color: col, opacity: ease(f, s1, 10) }}>{res}</div>
      </div>
    </>
  );
  const L2 = L(2), L3 = L(3), L4 = L(4), L5 = L(5), L6 = L(6);
  return (
    <>
      {card(80, 800, '(1,1,1)', '→ 2 loops (× 2)', L(0, 0.3), L(1, 0.6), VIO)}
      {card(1020, 800, '(0,1,2)', '→ 1 ladder (× 1)', L(0, 0.45), L(1, 0.25), GRN)}
      <Win from={L2} to={L3}>
        <Eq x={80} y={430} label="each row picks a column:" tex={T`3 \times 3 \times 3 = 27`} start={L(2, 0.3)} />
        <Eq x={80} y={560} label="minus 3 full columns:" tex={T`27 - 3 = 24`} start={L(2, 0.65)} color={OK} />
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={80} y={430} label="columns all 1 too:" tex={T`24`} start={L3 + 12} />
        <Eq x={80} y={550} label="both ways:" tex={T`6 \text{ grids}`} start={L(3, 0.35)} />
        <Eq x={80} y={670} label="counted 4 times:" tex={T`6 \times 4 = 24`} start={L(3, 0.65)} color={OK} />
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={80} y={430} label="one way only, twice:" tex={T`(18 + 18) \times 2 = 72`} start={L(4, 0.2)} color={OK} />
        <Eq x={80} y={550} label="the rest:" tex={T`78 - 6 - 36 = 36`} start={L(4, 0.5)} />
        <Eq x={80} y={670} label="counted once:" tex={T`36 \times 1 = 36`} start={L(4, 0.8)} color={OK} />
      </Win>
      <Win from={L5} to={INF}>
        <Parts x={960} y={470} center size={130} color={OK} parts={[[T`24 + 72 + 36 = 132`, L(5, 0.15)]]} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
      <Pl x={960} y={700} center start={L6 + 6} color={VIO} size={56} soft>when? cross games easier to picture</Pl>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ y: number; start: number; letter: string; n: string; sumAt: number; tex: string; note: string; minis?: boolean; miniEnd?: number }> = ({ y, start, letter, n, sumAt, tex, note, minis = false, miniEnd = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: y, width: 1740, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${TRAP}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 20}px)` }} />
      <Lab x={130} y={y + 38} start={start + 4} size={64} color={TRAP} weight={900}>{letter}: {n}</Lab>
      <Parts x={470} y={y + 14} size={54} parts={[[tex, sumAt]]} />
      {minis && [0, 1, 2].map((i) => <Mini key={`r${i}`} x={470 + i * 92} y={y + 22} kind="row" idx={i} start={start + 6} end={miniEnd} cs={34} />)}
      {minis && [0, 1, 2].map((i) => <Mini key={`c${i}`} x={750 + i * 92} y={y + 22} kind="col" idx={i} start={start + 10} end={miniEnd} cs={34} />)}
      <Lab x={minis ? 1250 : 470} y={minis ? y + 50 : y + 92} start={start + 8} size={40} color={C.muted}>{note}</Lab>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard y={150} start={L(0, 0.05)} letter="A" n="96" sumAt={L(0, 0.5)} tex={T`24 + 36 + 36 + \cancel{36} = 96`} note="dropped one 36 case" />
      <TrapCard y={325} start={L(1, 0.05)} letter="B" n="114" sumAt={L(1, 0.6)} tex={T`1 \times 1 \times 6 + 36 + 36 + 36 = 114`} note="one loop per group in case 1" />
      <TrapCard y={500} start={L(2, 0.05)} letter="C" n="120" sumAt={L(2, 0.6)} tex={T`2 \times 6 + 36 + 36 + 36 = 120`} note="2 loop pairs, not 4" />
      <TrapCard y={675} start={L(3, 0.05)} letter="E" n="144" sumAt={L(4, 0.35)} tex={T`84 + 27 + 27 + 6 = 144`} note="kept the six full-line grids" minis miniEnd={L(4, 0.3)} />
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const pts = varAt(960, 470, 1);
  return (
    <>
      <Net pts={pts} lineAt={at(scene, 0, 0.45)} stag={4} />
      <Tags pts={pts} start={L1 + 30} red="2 W" blue="2 W" />
      <Pl x={960} y={150} center start={at(scene, 0, 0.3)} color={VIO} size={56}>3 Red · 2 Blue</Pl>
    </>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(2), L3 = L(3);
  const end = lineEnd(scene, 3);
  const A: Pt = [250, 640], B: Pt = [620, 640];
  return (
    <>
      <Grid start={4} cols={2} />
      <PillRed big x={60} y={150} start={L(0, 0.55)} />
      <Lab x={60} y={250} start={L(0, 0.7)} size={52} w={980}>2 cross games: wins 2 − w, losses w</Lab>
      {/* blue game */}
      <Win from={L(1, 0.05)} to={L3}>
        <Svg>
          <Disc p={A} color={BL} label="B1" start={L(1, 0.05)} />
          <Disc p={B} color={BL} label="B2" start={L(1, 0.1)} />
          <Arr a={A} b={B} start={L(1, 0.15)} color={GRN} />
        </Svg>
        <Lab x={A[0]} y={700} center start={L(1, 0.35)} size={42} color={C.muted}>winner</Lab>
        <Lab x={B[0]} y={700} center start={L(1, 0.5)} size={42} color={C.muted}>loser</Lab>
        <Lab x={440} y={560} center start={L(1, 0.15)} size={44} color={BL}>Blue game</Lab>
      </Win>
      <ColBadges v={[1]} start={L(1, 0.4)} />
      <Badge x={colX(1)} y={760} v={2} color={BL} start={L(1, 0.75)} />
      {/* red loop */}
      <RowBadges v={[1, 1, 1]} start={L2 + 4} end={L3} cols={2} />
      <GFlash cells={[[0, 1], [1, 1]]} start={L(2, 0.25)} end={L(2, 0.38)} />
      <GFlash cells={[[0, 1], [2, 1]]} start={L(2, 0.38)} end={L(2, 0.51)} />
      <GFlash cells={[[1, 1], [2, 1]]} start={L(2, 0.51)} end={L(2, 0.64)} />
      <GDot r={0} c={1} start={L(2, 0.66)} end={L3} />
      <GDot r={1} c={1} start={L(2, 0.68)} end={L3} />
      <GDot r={2} c={0} start={L(2, 0.74)} end={L3} />
      <Parts x={60} y={340} size={74} parts={[[T`2 \times 2 \times 3 = 12`, L(2, 0.8)]]} color={C.ink} />
      <Lab x={60} y={440} start={L(2, 0.8)} size={42} color={C.muted} w={900}>Red loops × which Blue wins × picks</Lab>
      {/* red ladder */}
      <RowBadges v={[2, 1, 0]} start={L3 + 4} cols={2} />
      <GDot r={0} c={0} start={L(3, 0.2)} />
      <GDot r={0} c={1} start={L(3, 0.28)} />
      <GDot r={1} c={1} start={L(3, 0.42)} />
      <Parts x={60} y={500} size={74} parts={[[T`6 \times 2 = 12`, L(3, 0.5)]]} />
      <Lab x={60} y={590} start={L(3, 0.5)} size={42} color={C.muted} w={900}>Red ladders × which Blue wins</Lab>
      <Parts x={60} y={660} size={110} color={OK} parts={[[T`12 + 12 = 24`, L(3, 0.8)]]} />
      <Chime start={end} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  return (
    <>
      <Win from={0} to={L3 + 400}>
        <Pl x={80} y={170} start={at(scene, 0, 0.2)} color={TR} soft size={48}>Red: inside wins = losses to Blue</Pl>
        <Pl x={80} y={280} start={at(scene, 1, 0.2)} color={BL} soft size={48}>Blue: inside losses = wins over Red</Pl>
        <Lab x={80} y={420} start={at(scene, 2, 0.3)} size={62} w={860} color={C.ink}>→ a grid with known row and column counts</Lab>
      </Win>
      <Grid start={at(scene, 2, 0.1)} />
      <GDot r={0} c={1} start={at(scene, 2, 0.2)} />
      <GDot r={0} c={2} start={at(scene, 2, 0.25)} />
      <GDot r={1} c={2} start={at(scene, 2, 0.3)} />
      <RowBadges v={[2, 1, 0]} start={at(scene, 2, 0.4)} />
      <ColBadges v={[0, 1, 2]} start={at(scene, 2, 0.5)} />
      <SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-red': SolRed,
  'sol1-blue': SolBlue,
  'sol1-grid': SolGrid,
  'sol1-shapes': Shapes,
  'sol1-cases': Cases,
  'sol1-total': Total,
  'sol2-dots': Sol2Dots,
  'sol2-weights': Weights,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six teams, 15 grey game lines, "3 W" on Reds, "2 W" on Blues. No arrows, dots, choices or answer.
export const Thumb: React.FC = () => {
  const P: Pt[] = [[150, 140], [90, 350], [150, 560], [550, 140], [610, 350], [550, 560]];
  const lines: [number, number][] = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) lines.push([i, j]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="w" style={{ color: VIO }}>Ways?</span>]}>
      <svg viewBox="0 0 700 700" style={{ width: '100%', height: '100%' }}>
        {lines.map(([i, j], k) => <line key={k} x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} stroke="#b4bccf" strokeWidth={8} strokeLinecap="round" />)}
        {P.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={54} fill={i < 3 ? TR : BL} />
            <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill="#fff">{i < 3 ? `R${i + 1}` : `B${i - 2}`}</text>
            <rect x={p[0] - 52} y={p[1] + 62} width={104} height={56} rx={28} fill="#fff" stroke={i < 3 ? TR : BL} strokeWidth={5} />
            <text x={p[0]} y={p[1] + 91} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={C.ink}>{i < 3 ? '3 W' : '2 W'}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
