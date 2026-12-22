import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-fraction-integer-values';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.green;
const RED = C.red;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const PRI = C.primary;

// ---------- the real curve ----------
const F = (x: number) => (x * x + 3 * x + 6) / (x * x + x + 1);
const argmax = (a: number, b: number, sign: number) => {
  let bx = a;
  for (let x = a; x <= b; x += 0.0005) if (sign * F(x) > sign * F(bx)) bx = x;
  return bx;
};
const PEAK_X = argmax(-1, 0, 1);
const MIN_X = argmax(-6.5, -3, -1);
/** x where the rising branch (between -2.5 and the peak) reaches height h */
const crossX = (h: number) => {
  let lo = -2.5, hi = PEAK_X;
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (F(m) < h) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
};

type Geo = { x0: number; px: number; yb: number; py: number };
const G0: Geo = { x0: 125, px: 65, yb: 775, py: 63 }; // main graph (left half)
const GT: Geo = { x0: 215, px: 58, yb: 770, py: 57 }; // trap-card graph
const gx = (g: Geo, x: number) => g.x0 + (x + 8) * g.px;
const gy = (g: Geo, y: number) => g.yb - y * g.py;
const curveD = (g: Geo, a: number, b: number) => {
  const pts: string[] = [];
  const n = Math.max(2, Math.ceil((b - a) / 0.04));
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    pts.push(`${i === 0 ? 'M' : 'L'} ${gx(g, x).toFixed(1)} ${gy(g, F(x)).toFixed(1)}`);
  }
  return pts.join(' ');
};

// ---------- small helpers ----------
const show = (f: number, s: number, out?: number): React.CSSProperties => {
  const p = ease(f, s, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return { opacity: p * o, transform: `translateY(${(1 - p) * 20}px)` };
};

const T: React.FC<{ x: number; y: number; tex: string; s: number; out?: number; size?: number; color?: string; center?: boolean; w?: number }> = ({
  x, y, tex, s, out, size = 64, color = C.ink, center = false, w = 850,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', lineHeight: 1.25, ...show(f, s, out) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; s: number; out?: number; size?: number; color?: string; center?: boolean; w?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, s, out, size = 52, color = C.ink, center = false, w = 900, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...show(f, s, out) }}>
      {children}
    </div>
  );
};

const At: React.FC<{ x: number; y: number; s: number; out?: number; children: React.ReactNode }> = ({ x, y, s, out, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, ...show(f, s, out) }}>{children}</div>;
};

const Fade: React.FC<{ s?: number; out?: number; children: React.ReactNode }> = ({ s = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ opacity: o, position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>{children}</div>;
};

const Tick: React.FC<{ size?: number; color?: string }> = ({ size = 48, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle', flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle', flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Badge: React.FC<{ x: number; y: number; s: number; ok?: boolean; size?: number; out?: number }> = ({ x, y, s, ok, size = 56, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${p})`, opacity: o }}>{ok ? <Tick size={size} /> : <Cross size={size} />}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; w?: number; s: number; out?: number; color?: string; bg?: string; size?: number; children: React.ReactNode }> = ({
  x, y, w = 240, s, out, color = C.ink, bg = C.card, size = 64, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', background: bg, border: `5px solid ${color}`, borderRadius: 24, padding: '4px 0 6px', color: color === C.line ? C.ink : color, fontWeight: 900, fontSize: size, lineHeight: 1.15, opacity: p * o, transform: `scale(${0.8 + 0.2 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; s: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, s, out, color, size = 54, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 34px 6px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...show(f, s, out) }}>
      {children}
    </div>
  );
};

const TrapCard: React.FC<{ s: number; out?: number; title: string; children?: React.ReactNode }> = ({ s, out, title, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 100, width: 1600, height: 700, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 32, boxShadow: '0 10px 34px rgba(239,67,67,0.14)', opacity: o }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};

// ---------- pinned f(x) card ----------
const FTEX = String.raw`f(x)=\dfrac{x^2+3x+6}{x^2+x+1}`;
const Pin: React.FC<{ s?: number }> = ({ s = -100 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <div style={{ position: 'absolute', left: 30, top: 118, boxSizing: 'border-box', padding: '6px 26px', background: C.card, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', opacity: p, whiteSpace: 'nowrap' }}>
      <Tex tex={FTEX} size={48} />
    </div>
  );
};

// ---------- graph ----------
type GPt = { x: number; y: number; s: number; color?: string; label?: string; dx?: number; dy?: number; anchor?: 'start' | 'end' | 'middle'; out?: number; ring?: number; lsize?: number };
type HL = { y: number; s: number; color?: string; label?: string; out?: number; x1?: number; labelX?: number; left?: boolean };
type GProps = {
  g?: Geo; s?: number; out?: number; panel?: boolean; draw?: boolean; labels?: boolean;
  pts?: GPt[]; hl?: HL[]; ticks?: { y: number; s: number }[];
  trace?: { s: number; e: number; from: number; to: number };
  band?: { s: number };
  hot?: { s: number; out?: number; a: number; b: number; color: string }[];
};
const Graph: React.FC<GProps> = ({ g = G0, s = -100, out, panel = true, draw = false, labels = true, pts = [], hl = [], ticks = [], trace, band, hot = [] }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const xL = gx(g, -8), xR = gx(g, 4);
  const drawP = draw ? ease(f, s + 6, 45) : 1;
  const full = curveD(g, -8, 4);
  let traceEl: React.ReactNode = null;
  if (trace) {
    const p = ease(f, trace.s, trace.e - trace.s);
    if (p > 0) {
      const xc = trace.from + (trace.to - trace.from) * p;
      traceEl = (
        <>
          <path d={curveD(g, trace.from, xc)} stroke={OK} strokeWidth={9} fill="none" strokeLinecap="round" />
          <circle cx={gx(g, xc)} cy={gy(g, F(xc))} r={15} fill={AMB} stroke="#fff" strokeWidth={5} />
        </>
      );
    }
  }
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      {panel && <div style={{ position: 'absolute', left: 30, top: 272, width: 900, height: 558, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(8).map((k) => (
          <g key={k}>
            <line x1={xL} x2={xR} y1={gy(g, k)} y2={gy(g, k)} stroke={C.line} strokeWidth={k === 0 ? 4 : 2} />
            {labels && <text x={xL - 14} y={gy(g, k) + 16} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="end">{k}</text>}
          </g>
        ))}
        <line x1={gx(g, 0)} x2={gx(g, 0)} y1={gy(g, 7.5)} y2={gy(g, 0)} stroke={C.line} strokeWidth={3} />
        {band && (
          <rect x={xL} width={xR - xL} y={gy(g, F(PEAK_X))} height={gy(g, F(MIN_X)) - gy(g, F(PEAK_X))} fill={OK} opacity={0.16 * ease(f, band.s, 14)} />
        )}
        {ticks.map((t, i) => {
          const p = ease(f, t.s, 10);
          if (p <= 0) return null;
          const cx = crossX(t.y);
          return (
            <g key={i} opacity={p}>
              <line x1={xL} x2={gx(g, cx)} y1={gy(g, t.y)} y2={gy(g, t.y)} stroke={OK} strokeWidth={5} strokeDasharray="14 10" />
              <circle cx={gx(g, cx)} cy={gy(g, t.y)} r={13} fill={OK} stroke="#fff" strokeWidth={4} />
            </g>
          );
        })}
        {hl.map((h, i) => {
          const p = ease(f, h.s, 12) * (h.out === undefined ? 1 : 1 - ease(f, h.out, 10));
          if (p <= 0) return null;
          const col = h.color ?? C.muted;
          const x2 = h.x1 === undefined ? xR : gx(g, h.x1);
          return (
            <g key={i} opacity={p}>
              <line x1={xL} x2={x2} y1={gy(g, h.y)} y2={gy(g, h.y)} stroke={col} strokeWidth={6} strokeDasharray="16 12" />
              {h.label && (
                <text x={h.left ? xL + 16 : (h.labelX ?? x2 - 10)} y={gy(g, h.y) - 16} fontSize={52} fontWeight={900} fill={col} textAnchor={h.left ? 'start' : 'end'} stroke="#fff" strokeWidth={8} paintOrder="stroke">{h.label}</text>
              )}
            </g>
          );
        })}
        <path d={full} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawP} />
        {hot.map((h, i) => {
          const p = ease(f, h.s, 12) * (h.out === undefined ? 1 : 1 - ease(f, h.out, 10));
          if (p <= 0) return null;
          return <path key={i} d={curveD(g, h.a, h.b)} stroke={h.color} strokeWidth={13} fill="none" strokeLinecap="round" opacity={p} />;
        })}
        {band && ease(f, band.s, 14) > 0 && (
          <g opacity={ease(f, band.s + 6, 12)}>
            <circle cx={gx(g, MIN_X)} cy={gy(g, F(MIN_X))} r={14} fill={OK} stroke="#fff" strokeWidth={4} />
            <circle cx={gx(g, PEAK_X)} cy={gy(g, F(PEAK_X))} r={14} fill={OK} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        {traceEl}
        {pts.map((p, i) => {
          const a = pop(f, p.s);
          const po = p.out === undefined ? 1 : 1 - ease(f, p.out, 10);
          if (a <= 0 || po <= 0) return null;
          const cx = gx(g, p.x), cy = gy(g, p.y);
          const col = p.color ?? OK;
          const ring = p.ring === undefined ? 0 : ease(f, p.ring, 10);
          return (
            <g key={i} opacity={po}>
              {ring > 0 && <circle cx={cx} cy={cy} r={20 + 22 * ring} fill="none" stroke={col} strokeWidth={6} opacity={1 - 0.3 * ring} />}
              <circle cx={cx} cy={cy} r={16 * a} fill={col} stroke="#fff" strokeWidth={5} />
              {p.label && (
                <text x={cx + (p.dx ?? 0)} y={cy + (p.dy ?? 0)} fontSize={p.lsize ?? 48} fontWeight={900} fill={col} textAnchor={p.anchor ?? 'start'} stroke="#fff" strokeWidth={8} paintOrder="stroke">{p.label}</text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ---------- hits list ----------
const Hits: React.FC<{ x: number; y: number; items: { v: number; s: number }[]; s?: number }> = ({ x, y, items, s = -100 }) => {
  const f = useCurrentFrame();
  const present = items.filter((it) => f >= it.s).sort((a, b) => a.v - b.v);
  const lo = ease(f, s, 10);
  if (lo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: lo }}>
      <div style={{ position: 'absolute', left: 0, top: 12, fontSize: 52, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>hits</div>
      {present.map((it, i) => {
        const p = pop(f, it.s);
        return (
          <div key={it.v} style={{ position: 'absolute', left: 140 + i * 104, top: 0, width: 86, height: 86, borderRadius: 24, background: C.card, border: `5px solid ${OK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: OK, transform: `scale(${p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            {it.v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- table ----------
const Cell: React.FC<{ x: number; y: number; w: number; h: number; v: React.ReactNode; s: number; size: number; bg?: string; color?: string; border?: string; out?: number }> = ({
  x, y, w, h, v, s, size, bg = C.card, color = C.ink, border = C.line, out,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 8);
  const o = out === undefined ? 1 : 1 - ease(f, out, 8);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, color, border: `4px solid ${border}`, borderRadius: 16, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: p * o, transform: `scale(${0.7 + 0.3 * p})`, boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
      {v}
    </div>
  );
};
const NEG = (n: number) => (n < 0 ? `−${-n}` : String(n));
type TblP = { x0: number; cw: number; yH: number; yV: number; ys: number[]; vals: number[]; s: number; step: number; colorS: number; bad: number[]; size?: number; labelX: number };
const Tbl: React.FC<TblP> = ({ x0, cw, yH, yV, ys, vals, s, step, colorS, bad, size = 48, labelX }) => {
  const f = useCurrentFrame();
  const colored = f >= colorS;
  return (
    <>
      <Lab x={labelX} y={yH} s={s} size={52} weight={900} color={C.muted}>y</Lab>
      <Lab x={labelX} y={yV + 4} s={s} size={56} weight={900} color={VIO}>Δ</Lab>
      {ys.map((y, i) => {
        const isBad = bad.includes(y);
        return (
          <div key={y}>
            <Lab x={x0 + cw * i} y={yH} s={s + i * step} size={52} weight={900} color={C.muted} center w={cw}>{y}</Lab>
            <Cell
              x={x0 + cw * i + 3}
              y={yV}
              w={cw - 6}
              h={80}
              size={size}
              v={NEG(vals[i])}
              s={s + i * step}
              bg={colored ? (isBad ? 'rgba(239,67,67,0.14)' : 'rgba(33,196,93,0.14)') : C.card}
              color={colored ? (isBad ? RED : OK) : C.ink}
              border={colored ? (isBad ? RED : OK) : C.line}
            />
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (u: number) => at(scene, 0, u);
  const strike = ease(f, l(0.5), 10);
  const circ = ease(f, l(0.86), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 150, width: 1920, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={String.raw`f(x)=\dfrac{x^2+3x+6}{x^2+x+1}`} size={130} />
      </div>
      <Chip x={620} y={640} w={380} s={l(0.2)} color={RED} size={110}>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          20?
          <span style={{ position: 'absolute', left: -14, right: -14, top: '52%', height: 12, borderRadius: 6, background: RED, transform: `scaleX(${strike})`, transformOrigin: 'left center' }} />
        </span>
      </Chip>
      <div style={{ position: 'absolute', left: 1060, top: 640, display: 'flex', alignItems: 'center', gap: 28, opacity: circ }}>
        <div style={{ width: 150, height: 150, borderRadius: '50%', border: `12px solid ${RED}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: C.ink, transform: `scale(${0.7 + 0.3 * circ})` }}>1</div>
        <div style={{ fontSize: 64, fontWeight: 900, color: RED }}>the trap</div>
      </div>
    </>
  );
};

// ---------- question ----------
const CHOICES = ['14', '20', '21', '27', '28'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; start?: (i: number) => number; gap?: number }> = ({ x, y, w, size, start, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap }}>
      {CHOICES.map((c, i) => {
        const p = start ? ease(f, start(i), 10) : 1;
        return (
          <div key={c} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: C.card, borderRadius: 22, padding: '10px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 90, width: 1620, boxSizing: 'border-box', padding: '20px 40px 30px', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', textAlign: 'center' }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={FTEX} size={84} /></div>
        <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.45, marginTop: 14, textAlign: 'left', opacity: ease(f, l(0, 0.08), 12) }}>
          What is the sum of all integers that are values of <Tex tex="f(x)" size={60} /> for some real number <Tex tex="x" size={60} />?
        </div>
      </div>
      <ChoiceRow x={160} y={610} w={1600} size={80} start={(i) => l(0, 0.12 + i * 0.03)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const ins = [
    { t: String.raw`\dfrac{-5}{2}`, y: 285, u: 0.35 },
    { t: '0.3', y: 475, u: 0.5 },
    { t: '7', y: 605, u: 0.65 },
  ];
  const glow = ease(f, l(0, 0.6), 14);
  return (
    <>
      <Pin s={l(0, 0.05)} />
      {ins.map((c, i) => (
        <div key={i}>
          <Chip x={290} y={c.y} w={260} s={l(0, c.u)} color={BLU} size={64}>
            <Tex tex={c.t} size={64} />
          </Chip>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, l(0, c.u + 0.1), 10) }}>
            <path d={`M 440 ${c.y + 42} L 700 ${440 + (i - 1) * 40}`} stroke={BLU} strokeWidth={6} fill="none" strokeLinecap="round" />
          </svg>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 700, top: 300, width: 360, height: 330, boxSizing: 'border-box', borderRadius: 40, background: C.card, border: `8px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: VIO, boxShadow: `0 10px 36px rgba(123,97,255,${0.16 + 0.2 * glow})`, opacity: ease(f, l(0, 0.1), 12) }}>
        <Tex tex="f" size={190} color={VIO} />
      </div>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, l(0, 0.75), 12) }}>
        <path d="M 1060 455 L 1290 455" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M 1270 430 L 1300 455 L 1270 480 Z" fill={VIO} />
      </svg>
      <Chip x={1450} y={395} w={260} s={l(0, 0.8)} color={VIO} size={110}>?</Chip>
      <Lab x={1450} y={525} s={l(0, 0.85)} center w={500} size={52} weight={800} color={C.muted}>a number</Lab>
      <At x={380} y={725} s={l(1, 0.08)}>
        <div style={{ fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
          Which outputs are{' '}
          <span style={{ background: 'rgba(123,97,255,0.22)', borderRadius: 16, padding: '0 16px', color: VIO }}>integers</span>?
        </div>
      </At>
      <At x={380} y={810} s={l(1, 0.55)}>
        <div style={{ fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
          Add them up: the{' '}
          <span style={{ background: 'rgba(12,194,129,0.24)', borderRadius: 16, padding: '0 16px', color: PRI }}>sum</span>
        </div>
      </At>
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Pin />
    <div style={{ position: 'absolute', left: 30, top: 285, width: 1000, boxSizing: 'border-box', padding: '24px 36px', background: C.card, borderRadius: 28, fontSize: 56, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      What is the sum of all integers that are values of <Tex tex="f(x)" size={56} />?
    </div>
    <ChoiceRow x={30} y={590} w={1000} size={60} gap={14} />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- sol1-hits ----------
const Hits1: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <Pin />
      <Graph s={0} draw pts={[
        { x: 0, y: 6, s: l(0, 0.55), label: '(0, 6)', dx: 18, dy: -8 },
        { x: -2.5, y: 1, s: l(4, 0.25), label: '(−5/2, 1)', dx: 26, dy: 50, ring: l(4, 0.25) },
      ]} hl={[{ y: 1, s: l(2, 0.3), color: C.muted, label: 'f = 1', left: true }]} />
      <T x={960} y={78} s={l(0, 0.1)} size={72} tex={String.raw`f(0)=\dfrac{6}{1}=6`} />
      <Badge x={1500} y={135} s={l(0, 0.6)} ok size={64} />
      <Hits x={960} y={275} s={l(1, 0.1)} items={[{ v: 6, s: l(1, 0.15) }, { v: 1, s: l(4, 0.7) }]} />
      <Lab x={960} y={375} s={l(2, 0.1)} size={56} weight={900}>f = 1 when top = bottom</Lab>
      <T x={960} y={450} s={l(2, 0.45)} out={l(3, 0.3)} size={56} tex={String.raw`x^2+3x+6=x^2+x+1`} />
      <T x={960} y={450} s={l(3, 0.3)} size={56} tex={String.raw`\textcolor{#ef4343}{\cancel{x^2}}+3x+6=\textcolor{#ef4343}{\cancel{x^2}}+x+1`} />
      <T x={960} y={535} s={l(3, 0.6)} size={72} tex={String.raw`2x+5=0`} />
      <T x={960} y={625} s={l(4, 0.1)} size={72} tex={String.raw`x=\dfrac{-5}{2}`} />
      <T x={1330} y={650} s={l(4, 0.4)} size={44} tex={String.raw`\text{top}=\dfrac{19}{4}=\text{bottom}`} />
      <Pill x={1500} y={780} s={l(4, 0.7)} color={OK} size={60}>so f = 1</Pill>
    </>
  );
};

// ---------- sol1-between ----------
const Between: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const ptsBase: GPt[] = [
    { x: 0, y: 6, s: -100, label: '(0, 6)', dx: 18, dy: -8 },
    { x: -2.5, y: 1, s: -100, label: '(−5/2, 1)', dx: 26, dy: 50 },
  ];
  return (
    <>
      <Pin />
      <Graph pts={ptsBase} trace={{ s: l(1, 0.08), e: l(1, 0.92), from: -2.5, to: 0 }} ticks={[2, 3, 4, 5].map((y, i) => ({ y, s: l(2, 0.1 + i * 0.2) }))} />
      <T x={960} y={125} s={l(0, 0.1)} size={48} tex={String.raw`x^2+x+1=\left(x+\dfrac12\right)^2+\dfrac34>0`} />
      <Lab x={960} y={275} s={l(0, 0.5)} size={52} weight={800} color={C.muted}>never zero, so no breaks</Lab>
      <Hits x={960} y={375} items={[
        { v: 1, s: -100 }, { v: 6, s: -100 },
        { v: 2, s: l(2, 0.15) }, { v: 3, s: l(2, 0.35) }, { v: 4, s: l(2, 0.55) }, { v: 5, s: l(2, 0.75) },
      ]} />
      <Chip x={1100} y={540} w={260} s={l(3, 0.35)} color={AMB} size={120}>7?</Chip>
    </>
  );
};

// ---------- sol1-fences ----------
const Fences: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const aOut = l(4, 0.05);
  const pts: GPt[] = [
    { x: 0, y: 6, s: -100, label: '(0, 6)', dx: 18, dy: -8 },
    { x: -2.5, y: 1, s: -100, label: '(−5/2, 1)', dx: 26, dy: 50 },
  ];
  const sq = (tex: string, s: number) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Tex tex={tex} size={72} />
      <div style={{ fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, s, 10), marginTop: -4 }}>
        <Tex tex={String.raw`\ge 0`} size={52} color={OK} />
      </div>
    </div>
  );
  return (
    <>
      <Pin />
      <Graph pts={pts}
        hl={[
          { y: 7, s: l(4, 0.3), color: RED, label: 'f < 7', x1: 4 },
        ]}
        hot={[]} />
      <Fade s={l(5, 0.4)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={gx(G0, -8)} x2={gx(G0, 4)} y1={gy(G0, 0)} y2={gy(G0, 0)} stroke={OK} strokeWidth={8} strokeDasharray="16 12" />
          <text x={gx(G0, 4) - 10} y={gy(G0, 0) - 18} fontSize={52} fontWeight={900} fill={OK} textAnchor="end" stroke="#fff" strokeWidth={8} paintOrder="stroke">f &gt; 0</text>
        </svg>
      </Fade>
      {/* A: the fence algebra */}
      <T x={960} y={125} s={l(0, 0.15)} out={aOut} size={56} tex={String.raw`7(x^2+x+1)-(x^2+3x+6)`} />
      <T x={960} y={205} s={l(1, 0.2)} out={aOut} size={64} tex={String.raw`=6x^2+4x+1`} />
      <div style={{ position: 'absolute', left: 960, top: 300, display: 'flex', alignItems: 'flex-start', gap: 14, whiteSpace: 'nowrap', ...show(f, l(2, 0.2), aOut) }}>
        <Tex tex="=" size={72} />
        {sq(String.raw`2x^2`, l(3, 0.15))}
        <Tex tex="+" size={72} />
        {sq(String.raw`(2x+1)^2`, l(3, 0.3))}
      </div>
      <T x={960} y={510} s={l(2, 0.6)} out={aOut} size={48} color={C.muted} tex={String.raw`\text{check: }2x^2+4x^2+4x+1`} />
      <T x={960} y={600} s={l(3, 0.5)} out={aOut} size={56} tex={String.raw`x=0\;\Rightarrow\;(2x+1)^2=1`} />
      <T x={960} y={700} s={l(3, 0.75)} out={aOut} size={64} color={OK} tex={String.raw`\text{total}>0`} />
      {/* B: the fences */}
      <T x={960} y={125} s={l(4, 0.15)} out={l(6, 0)} size={52} tex={String.raw`x^2+3x+6<7(x^2+x+1)`} />
      <T x={960} y={215} s={l(4, 0.4)} out={l(6, 0)} size={120} color={RED} tex={String.raw`f<7`} />
      <T x={960} y={400} s={l(5, 0.15)} out={l(6, 0)} size={48} tex={String.raw`x^2+3x+6=\left(x+\dfrac32\right)^2+\dfrac{15}{4}>0`} />
      <T x={960} y={540} s={l(5, 0.4)} out={l(6, 0)} size={48} tex={String.raw`x^2+x+1=\left(x+\dfrac12\right)^2+\dfrac34>0`} />
      <T x={960} y={670} s={l(5, 0.65)} out={l(6, 0)} size={100} color={OK} tex={String.raw`f>0`} />
      {/* C: the sum */}
      <T x={960} y={230} s={l(6, 0.2)} size={64} tex={String.raw`1+2+3+4+5+6`} />
      <T x={960} y={340} s={l(6, 0.8)} size={110} color={OK} tex={String.raw`=21`} />
      <Answer s={l(7, 0.84)} chime={l(7, 1)} label="C  21" x={1000} y={560} />
      <Confetti x={1400} y={660} start={l(7, 0.84)} seed={5} />
    </>
  );
};
const Answer: React.FC<{ s: number; chime?: number; label: string; x: number; y: number }> = ({ s, chime, label, x, y }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  return (
    <>
      <Chime start={chime ?? s} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, height: 200, padding: '0 56px', borderRadius: 100, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

// ---------- sol2-setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const A = '#7b61ff', B = BLU, Cc = AMB;
  const col = (tex: string, color: string, name: string, s: number) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ease(f, s, 12) }}>
      <Tex tex={tex} size={72} color={color} />
      <div style={{ fontSize: 56, fontWeight: 900, color, marginTop: -2 }}>{name}</div>
    </div>
  );
  return (
    <>
      <Pin />
      <T x={560} y={235} s={l(1, 0.12)} size={76} tex={String.raw`y=\dfrac{x^2+3x+6}{x^2+x+1}`} />
      <T x={560} y={445} s={l(2, 0.15)} size={64} tex={String.raw`y(x^2+x+1)=x^2+3x+6`} />
      <div style={{ position: 'absolute', left: 280, top: 545, display: 'flex', alignItems: 'flex-start', gap: 6, whiteSpace: 'nowrap', opacity: ease(f, l(3, 0.15), 12) }}>
        {col(String.raw`(y-1)x^2`, A, 'a', l(3, 0.25))}
        {col(String.raw`+(y-3)x`, B, 'b', l(3, 0.45))}
        {col(String.raw`+(y-6)`, Cc, 'c', l(3, 0.65))}
        <Tex tex="=0" size={72} />
      </div>
      <Pill x={1060} y={735} s={l(4, 0.1)} out={l(5, 0.05)} color={VIO} size={56}>for a fixed y: a quadratic in x</Pill>
      <T x={1020} y={725} s={l(5, 0.45)} size={84} tex={String.raw`b^2-4ac\ge 0`} />
    </>
  );
};

// ---------- sol2-range ----------
const RangeS: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const ys = range(8);
  const vals = [-15, 4, 17, 24, 25, 20, 9, -8];
  return (
    <>
      <Pin />
      <Graph pts={[
        { x: 0, y: 6, s: -100, label: '(0, 6)', dx: 18, dy: -8 },
        { x: -2.5, y: 1, s: -100, label: '(−5/2, 1)', dx: 26, dy: 50 },
      ]} band={{ s: l(5, 0.3) }} />
      <T x={960} y={125} s={l(0, 0.15)} size={52} tex={String.raw`(y-3)^2-4(y-1)(y-6)\ge 0`} />
      <T x={960} y={190} s={l(1, 0.1)} size={48} tex={String.raw`=y^2-6y+9-4y^2+28y-24`} />
      <T x={960} y={270} s={l(1, 0.6)} size={56} tex={String.raw`=-3y^2+22y-15\ \ge 0`} />
      <Tbl x0={1010} cw={108} yH={360} yV={420} ys={ys} vals={vals} s={l(2, 0.2)} step={5} colorS={l(3, 0.45)} bad={[0, 7]} labelX={940} />
      <T x={960} y={540} s={l(4, 0.15)} size={48} tex={String.raw`\dfrac{11-2\sqrt{19}}{3}\le y\le\dfrac{11+2\sqrt{19}}{3}`} />
      <T x={960} y={710} s={l(5, 0.2)} size={64} color={OK} tex={String.raw`\approx 0.76\le y\le 6.57`} />
    </>
  );
};

// ---------- sol2-catch ----------
const Catch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const card = (x: number, s: number, a: string, b: string, color: string) => (
    <div style={{ position: 'absolute', left: x, top: 650, width: 410, height: 180, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 24, padding: '16px 18px', textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...show(f, s) }}>
      <div style={{ color }}>{a}</div>
      <div style={{ color: C.ink, fontSize: 48, fontWeight: 800 }}>{b}</div>
    </div>
  );
  return (
    <>
      <Pin />
      <Graph pts={[
        { x: 0, y: 6, s: -100, label: '(0, 6)', dx: 18, dy: -8 },
        { x: -2.5, y: 1, s: -100, label: '(−5/2, 1)', dx: 26, dy: 50, ring: l(1, 0.6) },
      ]} band={{ s: -100 }} />
      <T x={960} y={80} s={l(0, 0.1)} size={48} tex={String.raw`\textcolor{#7b61ff}{(y-1)}x^2+(y-3)x+(y-6)=0`} />
      <T x={960} y={165} s={l(0, 0.45)} size={64} tex={String.raw`y-1=0\ \text{when}\ y=1`} />
      <Pill x={960} y={265} s={l(0, 0.7)} color={AMB} size={56}>not a quadratic!</Pill>
      <T x={960} y={375} s={l(1, 0.1)} size={64} tex={String.raw`-2x-5=0`} />
      <T x={960} y={465} s={l(1, 0.5)} size={72} tex={String.raw`x=\dfrac{-5}{2}`} />
      <Badge x={1300} y={535} s={l(1, 0.8)} ok size={72} />
      {card(960, l(2, 0.25), 'Hits + fences', 'a quick picture', OK)}
      {card(1400, l(2, 0.6), 'Discriminant', 'the exact range', VIO)}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const B_out = l(3, 0), E_out = l(5, 0), D_out = l(6, 0);
  return (
    <>
      {/* B */}
      <TrapCard s={l(0, 0.02)} out={B_out} title="B   20" />
      <Fade s={l(0, 0.05)} out={B_out}>
        <T x={940} y={255} s={l(0, 0.25)} size={60} tex={String.raw`2+3+4+5+6=20`} />
        <Lab x={960} y={400} s={l(0, 0.65)} size={64} weight={900} color={RED}>drops the 1</Lab>
        <Lab x={960} y={500} s={l(1, 0.15)} size={56} weight={800} color={C.muted}>far out: f gets close to 1</Lab>
        <T x={960} y={600} s={l(2, 0.35)} size={64} color={OK} tex={String.raw`f\left(\dfrac{-5}{2}\right)=1`} />
      </Fade>
      <Graph g={GT} panel={false} s={l(1, 0)} out={B_out}
        hl={[{ y: 1, s: l(1, 0.1), color: C.muted, x1: 4 }]}
        hot={[{ s: l(1, 0.25), out: l(2, 0), a: -8, b: -6, color: RED }, { s: l(1, 0.25), out: l(2, 0), a: 2, b: 4, color: RED }]}
        pts={[{ x: -2.5, y: 1, s: l(2, 0.3), ring: l(2, 0.3), label: 'f = 1', dx: 28, dy: 56, anchor: 'start' }]} />
      {/* E */}
      <TrapCard s={l(3, 0.02)} out={E_out} title="E   28" />
      <Fade s={l(3, 0.05)} out={E_out}>
        <T x={960} y={250} s={l(3, 0.2)} size={68} tex={String.raw`1+2+\cdots+7=28`} />
        <T x={960} y={380} s={l(3, 0.55)} size={72} color={RED} tex={String.raw`6.57\to 7\ ?`} />
        <T x={960} y={520} s={l(4, 0.35)} size={64} tex={String.raw`f<7\ \text{always}`} />
      </Fade>
      <Graph g={GT} panel={false} s={l(3, 0)} out={E_out}
        hl={[{ y: 7, s: l(4, 0.1), color: RED, label: 'f < 7', x1: 4 }]}
        pts={[{ x: PEAK_X, y: F(PEAK_X), s: l(3, 0.6), color: AMB }]} />
      <Badge x={gx(GT, 1.2)} y={gy(GT, 7) + 6} s={l(4, 0.4)} out={E_out} size={70} />
      {/* D */}
      <TrapCard s={l(5, 0.02)} out={D_out} title="D   27" />
      <Fade s={l(5, 0.05)} out={D_out}>
        <T x={400} y={250} s={l(5, 0.2)} size={88} tex={String.raw`2+3+4+5+6+7=27`} />
        <Lab x={400} y={430} s={l(5, 0.45)} size={64} weight={900} color={RED}>drops the 1</Lab>
        <Lab x={400} y={530} s={l(5, 0.7)} size={64} weight={900} color={RED}>adds the 7</Lab>
      </Fade>
      {/* A */}
      <TrapCard s={l(6, 0.02)} title="A   14" />
      <T x={400} y={250} s={l(6, 0.2)} size={96} tex={String.raw`2+3+4+5=14`} />
      <Lab x={400} y={430} s={l(6, 0.45)} size={64} weight={900} color={RED}>no 1 and no 6</Lab>
      <Lab x={400} y={530} s={l(6, 0.65)} size={56} weight={800} color={C.muted}>neither end is trusted</Lab>
    </>
  );
};

// ---------- variant ----------
const GTEX = String.raw`g(x)=\dfrac{x^2+5x+7}{x^2+x+1}`;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <div style={{ position: 'absolute', left: 190, top: 170, width: 1540, boxSizing: 'border-box', padding: '28px 40px 36px', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', textAlign: 'center' }}>
      <div style={{ whiteSpace: 'nowrap', ...show(f, l(0, 0.15)) }}><Tex tex={GTEX} size={110} /></div>
      <div style={{ fontSize: 64, fontWeight: 800, marginTop: 20, ...show(f, l(1, 0.1)) }}>
        What is the sum of all integers that are values of <Tex tex="g(x)" size={64} />?
      </div>
    </div>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 200, width: 1000, boxSizing: 'border-box', padding: '28px 36px', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', textAlign: 'center' }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={GTEX} size={76} /></div>
      <div style={{ fontSize: 54, fontWeight: 800, marginTop: 18 }}>
        Sum of all integer values of <Tex tex="g(x)" size={54} />?
      </div>
    </div>
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const Parabola: React.FC<{ s: number }> = ({ s }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 16);
  const ox = 130, ow = 880, y0 = 650; // y-axis range -1..9 -> ox..ox+ow
  const X = (y: number) => ox + ((y + 1) / 10) * ow;
  const V = (d: number) => y0 - d * 4.2; // Δ value -> px
  const D = (y: number) => -3 * y * y + 22 * y - 3;
  const r1 = (22 - Math.sqrt(22 * 22 - 36)) / 6, r2 = (22 + Math.sqrt(22 * 22 - 36)) / 6;
  const pts: string[] = [];
  for (let y = -0.4; y <= 7.9; y += 0.05) pts.push(`${pts.length ? 'L' : 'M'} ${X(y).toFixed(1)} ${V(D(y)).toFixed(1)}`);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: p }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={ox - 20} x2={ox + ow + 10} y1={y0} y2={y0} stroke={C.muted} strokeWidth={5} />
        <path d={pts.join(' ')} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
        {[r1, r2].map((r, i) => (
          <g key={i}>
            <circle cx={X(r)} cy={y0} r={14} fill={RED} stroke="#fff" strokeWidth={4} />
            <text x={X(r)} y={y0 + 125} fontSize={48} fontWeight={900} fill={RED} textAnchor="middle">{`≈ ${r.toFixed(2)}`}</text>
          </g>
        ))}
        <text x={X(4)} y={V(20) + 4} fontSize={48} fontWeight={900} fill={OK} textAnchor="middle">Δ ≥ 0</text>
        <text x={ox + ow + 10} y={y0 - 14} fontSize={48} fontWeight={900} fill={C.muted} textAnchor="end">y</text>
      </svg>
    </div>
  );
};
const VarSol: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const ys = range(9);
  const vals = [-3, 16, 29, 36, 37, 32, 21, 4, -19];
  return (
    <>
      <T x={960} y={115} s={l(0, 0.2)} size={64} center w={1500} tex={String.raw`(y-1)x^2+(y-5)x+(y-7)=0`} />
      <T x={960} y={205} s={l(1, 0.25)} size={64} center w={1500} tex={String.raw`\Delta=-3y^2+22y-3`} />
      <Tbl x0={170} cw={112} yH={320} yV={382} ys={ys} vals={vals} s={l(2, 0.15)} step={4} colorS={l(2, 0.62)} bad={[0, 8]} labelX={90} />
      <Parabola s={l(3, 0.05)} />
      <T x={1070} y={500} s={l(4, 0.15)} size={64} tex={String.raw`y=1:\ -4x-6=0`} />
      <T x={1070} y={585} s={l(4, 0.5)} size={72} tex={String.raw`x=\dfrac{-3}{2}`} />
      <Badge x={1420} y={650} s={l(4, 0.8)} ok size={72} />
      <T x={1070} y={775} s={l(5, 0.3)} size={72} tex={String.raw`1+2+\cdots+7=28`} />
      <Chime start={l(5, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const card = (y: number, s: number, color: string, tex: string, size: number) => (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 28, padding: '22px 40px', textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, s, l(2, 0)) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      {card(120, l(0, 0.1), VIO, String.raw`y=f(x)\ \to\ \text{solve for } x`, 80)}
      {card(330, l(1, 0.1), OK, String.raw`\text{real } x \iff b^2-4ac\ge 0`, 80)}
      {card(540, l(1, 0.6), AMB, String.raw`\text{check when the } x^2 \text{ term vanishes}`, 64)}
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-hits': Hits1,
  'sol1-between': Between,
  'sol1-fences': Fences,
  'sol2-setup': Setup,
  'sol2-range': RangeS,
  'sol2-catch': Catch,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the fraction, the curve, the dashed y = 1 line and a red "?" on the point that hits 1.
export const Thumb: React.FC = () => {
  const g: Geo = { x0: 10, px: 45, yb: 300, py: 38 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="n"><span style={{ color: RED }}>20</span>?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 600 }}>
        <div style={{ position: 'absolute', left: 0, top: 10, width: 640, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={String.raw`\dfrac{x^2+3x+6}{x^2+x+1}`} size={96} />
        </div>
        <svg width={640} height={340} style={{ position: 'absolute', left: 0, top: 250 }}>
          <line x1={g.x0} x2={gx(g, 4)} y1={gy(g, 0)} y2={gy(g, 0)} stroke={C.line} strokeWidth={5} />
          <line x1={g.x0} x2={gx(g, 4)} y1={gy(g, 1)} y2={gy(g, 1)} stroke={C.muted} strokeWidth={6} strokeDasharray="16 12" />
          <path d={curveD(g, -8, 4)} stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={gx(g, -2.5)} cy={gy(g, 1)} r={26} fill="none" stroke={RED} strokeWidth={9} />
          <text x={gx(g, -2.5) + 46} y={gy(g, 1) + 70} fontSize={84} fontWeight={900} fill={RED}>?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
