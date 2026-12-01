import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-tent-map-three-folds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const GREY = '#c9cfdd';
const PINK = '#f49ac1';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- the plane (maths coordinates, y up) ----------
const px = (x: number) => 260 + 640 * x;
const py = (y: number) => 780 - 560 * y;
const fOnce = (x: number) => 1 - Math.abs(2 * x - 1);
/** Corner points of f applied n times: 2^n pieces, heights 0 (even k) / 1 (odd k). */
const zigPts = (n: number): [number, number][] => Array.from({ length: 2 ** n + 1 }, (_, k) => [px(k / 2 ** n), py(k % 2 === 0 ? 0 : 1)]);
const toD = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
const ZIG = (n: number) => toD(zigPts(n));
const LINE_HALF: [number, number][] = [[px(0), py(0)], [px(1), py(0.5)]]; // y = x/2
const CROSS_X = [0, 4 / 17, 4 / 15, 8 / 17, 8 / 15, 12 / 17, 12 / 15, 16 / 17];
const CROSS: [number, number][] = CROSS_X.map((x) => [px(x), py(x / 2)]);
const UP = new Set([0, 2, 4, 6]); // indices into CROSS that lie on rising pieces

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Axes: React.FC<{ ticks8?: number }> = ({ ticks8 = INF }) => {
  const f = useCurrentFrame();
  const lab: React.CSSProperties = { position: 'absolute', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1 };
  return (
    <>
      <Ov>
        <line x1={248} y1={780} x2={925} y2={780} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        <line x1={260} y1={792} x2={260} y2={200} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        {[0, 0.5, 1].map((x) => <line key={x} x1={px(x)} y1={780} x2={px(x)} y2={794} stroke={C.muted} strokeWidth={5} />)}
        {[0.5, 1].map((y) => <line key={y} x1={246} y1={py(y)} x2={260} y2={py(y)} stroke={C.muted} strokeWidth={5} />)}
        {Array.from({ length: 9 }, (_, k) => (
          <line key={k} x1={px(k / 8)} y1={766} x2={px(k / 8)} y2={794} stroke={C.ink} strokeWidth={4} opacity={ease(f, ticks8 + k * 2, 8)} />
        ))}
      </Ov>
      <div style={{ ...lab, left: 260 - 20, top: 798 }}>0</div>
      <div style={{ ...lab, left: px(0.5) - 36, top: 798 }}>1/2</div>
      <div style={{ ...lab, left: 900 - 10, top: 798 }}>1</div>
      <div style={{ ...lab, left: 150, top: py(0.5) - 26, width: 90, textAlign: 'right' }}>1/2</div>
      <div style={{ ...lab, left: 150, top: py(1) - 26, width: 90, textAlign: 'right' }}>1</div>
    </>
  );
};

/** A polyline that draws itself (or fades in, when dashed). */
const PathD: React.FC<{ d: string; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number; dimAt?: number; dim?: number }> = ({
  d, start, dur = 22, end = INF, color, w = 9, dash, op = 1, dimAt = INF, dim = 0.3,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  if (p <= 0) return null;
  const o = op * (1 - ease(f, end - 7, 7)) * (1 - (1 - dim) * ease(f, dimAt, 14));
  return (
    <Ov>
      {dash ? (
        <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" opacity={o * p} />
      ) : (
        <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
      )}
    </Ov>
  );
};

/** The bank tent f with its dashed guides. */
const Tent: React.FC<{ start?: number; color?: string; dimAt?: number; dur?: number; guides?: boolean; end?: number }> = ({ start = -99, color = GRN, dimAt = INF, dur = 20, guides = true, end = INF }) => (
  <>
    {guides && (
      <PathD d={`M580,220 L580,780 M580,220 L260,220`} start={start} end={end} dur={1} color={GREY} w={4} dash="12 10" dimAt={dimAt} dim={0.2} />
    )}
    <PathD d={ZIG(1)} start={start} end={end} dur={dur} color={color} w={10} dimAt={dimAt} />
  </>
);

const Dot: React.FC<{ x: number; y: number; r?: number; color: string; start: number; end?: number; hollow?: boolean }> = ({ x, y, r = 7, color, start, end = INF, hollow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <Ov>
      <circle cx={x} cy={y} r={r * s} fill={hollow ? 'none' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 4 : 2.5} opacity={1 - ease(f, end - 7, 7)} />
    </Ov>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Bracket above (up) or below a span, with a label. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color = C.ink, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xe = lerp(x1, x2, ease(f, start, 14));
  return (
    <>
      <Ov>
        <path d={`M${x1},${y + 14} L${x1},${y} L${xe},${y} M${xe},${y + 14} L${xe},${y}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" opacity={fade(f, start, end)} />
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 10, transform: 'translate(-50%, -100%)', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: fade(f, start + 4, end) }}>{label}</div>
    </>
  );
};

/** A magnified window onto the plane (zoom insets for the close pairs of crossings). */
const Inset: React.FC<{ x: number; y: number; w?: number; h?: number; cx: number; cy: number; vw: number; start: number; end?: number; n?: number; dots: { x: number; y: number; color: string; at: number }[] }> = ({
  x, y, w = 360, h = 270, cx, cy, vw, start, end = INF, n = 3, dots,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = w / vw;
  const vh = h / sc;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: fade(f, start, end) }}>
      <div style={{ width: w, height: h, borderRadius: 24, overflow: 'hidden', border: `5px solid ${C.ink}`, boxSizing: 'content-box', background: '#fff' }}>
        <svg width={w} height={h} viewBox={`${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`}>
          <path d={ZIG(n)} fill="none" stroke={GRN} strokeWidth={7 / sc} strokeLinejoin="round" />
          <path d={toD(LINE_HALF)} fill="none" stroke={VIO} strokeWidth={7 / sc} />
          {dots.map((d, i) => (f >= d.at ? <circle key={i} cx={d.x} cy={d.y} r={11 / sc} fill={d.color} stroke="#fff" strokeWidth={2 / sc} /> : null))}
        </svg>
      </div>
      <div style={{ position: 'absolute', right: 10, top: 8, fontSize: 40, fontWeight: 900, color: C.muted }}>×{Math.round(sc)}</div>
    </div>
  );
};

// ---------- the question card and chips ----------
const PCard: React.FC<{ x: number; y: number; w: number; start?: number; children: React.ReactNode }> = ({ x, y, w, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, start, 10) }}>
      {children}
    </div>
  );
};
const TX: React.FC<{ t: string }> = ({ t }) => <Tex tex={t} size={50} />;
const QText: React.FC<{ mark?: number }> = ({ mark = INF }) => (
  <>
    Let <TX t={T`f(x) = 1 - |2x - 1|`} /> for <TX t={T`0 \le x \le 1`} />; its graph is shown. How many numbers <TX t="x" /> with <TX t={T`0 \le x \le 1`} /> satisfy{' '}
    {mark >= INF ? <TX t={T`f(f(f(x))) = \dfrac{x}{2}`} /> : <Mark on={mark}><TX t={T`f(f(f(x))) = \dfrac{x}{2}`} /></Mark>}?
  </>
);
const CH = ['4', '6', '7', '8', '9'];
const Chips: React.FC<{ x: number; y: number; start?: (i: number) => number; greenAt?: number; stagger?: boolean; end?: number }> = ({ x, y, start = () => 0, greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7) }}>
      {CH.map((c, i) => {
        const green = i === 3 && f >= greenAt;
        const gp = green ? Math.min(1.14, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `${fadeUp(f, start(i), 10).transform} scale(${gp})` }}>
            <span style={{ fontSize: 40, fontWeight: 700, color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const PX = 1000; // right panel x

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = ease(f, 22, 40);
  const e2 = ease(f, 78, 48);
  const R = 580 + 320 * e1;
  const M = (260 + R) / 2;
  const my = 780 - 560 * e2;
  const barO = 1 - ease(f, at(scene, 1, 0) - 14, 14);
  const l2 = at(scene, 1, 0);
  return (
    <>
      <Axes />
      <PathD d={ZIG(1)} start={-99} color={GREY} w={8} dash="2 14" />
      {barO > 0 && (
        <Ov>
          <path d={`M260,780 L${M},${my} L${R},780`} fill="none" stroke={PINK} strokeWidth={32} strokeLinecap="round" strokeLinejoin="round" opacity={barO} />
        </Ov>
      )}
      <Label x={PX} y={470} start={20} end={76} color={PINK} size={60}>Stretch to double length</Label>
      <Label x={PX} y={470} start={80} end={150} color={PINK} size={60}>Fold it in half</Label>
      <PathD d={ZIG(1)} start={l2} dur={22} color={GRN} w={12} />
      <PCard x={PX - 20} y={130} w={900} start={at(scene, 1, 0)}><QText /></PCard>
      <Chip x={PX + 20} y={640} start={at(scene, 1, 0.2)} color={GRN} size={110}>×3</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 1, 0.1), b = at(scene, 1, 0.9);
  const u = interpolate(f, [a, b], [0, 1], clamp);
  const dotX = px(u), dotY = py(fOnce(u));
  const m = at(scene, 2, 0.55);
  return (
    <>
      <Axes />
      <Tent />
      {f >= a && f < b + 40 && (
        <Ov>
          <circle cx={dotX} cy={dotY} r={16} fill={AMB} stroke="#fff" strokeWidth={4} opacity={fade(f, a, b + 40)} />
        </Ov>
      )}
      <PCard x={PX - 20} y={130} w={900} start={-99}><QText mark={m} /></PCard>
      <Chips x={PX - 20} y={690} start={(i) => at(scene, 3, 0.05 + i * 0.17)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const box = (i: number, label: React.ReactNode, color: string) => (
    <div key={i} style={{ ...fadeUp(f, at(scene, 0, 0.1 + i * 0.2), 10), width: 96, height: 96, borderRadius: 22, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, fontStyle: 'italic' }}>{label}</div>
  );
  const arrow = (i: number) => <div key={`a${i}`} style={{ ...fadeUp(f, at(scene, 0, 0.1 + i * 0.2), 10), fontSize: 48, fontWeight: 900, color: C.muted }}>→</div>;
  return (
    <>
      <Axes />
      <Tent />
      <div style={{ position: 'absolute', left: PX - 20, top: 240, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
        <div style={{ ...fadeUp(f, 0, 10), fontSize: 64, fontWeight: 900, fontStyle: 'italic' }}>x</div>
        {arrow(0)}{box(0, 'f', GRN)}{arrow(1)}{box(1, 'f', GRN)}{arrow(2)}{box(2, 'f', GRN)}
        <div style={{ ...fadeUp(f, at(scene, 0, 0.75), 10), fontSize: 48, fontWeight: 900, color: C.muted }}>→</div>
        <div style={{ ...fadeUp(f, at(scene, 0, 0.8), 10), fontSize: 52, fontWeight: 900, color: C.ink }}>out</div>
      </div>
      <Label x={PX} y={400} start={at(scene, 0, 0.1)} end={at(scene, 1, 0)} size={52}>x goes in, three times</Label>
      <PathD d={toD(LINE_HALF)} start={at(scene, 1, 0.05)} dur={20} color={VIO} w={8} dash="22 14" />
      <Label x={560} y={700} center start={at(scene, 1, 0.12)} color={VIO} size={52}>y = x/2</Label>
      <Eq x={PX} y={420} tex={T`f(f(f(x))) = \dfrac{x}{2}`} start={at(scene, 1, 0.25)} size={60} />
      <Chip x={PX} y={570} start={at(scene, 1, 0.7)} color={VIO} size={52}>count crossings</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <PCard x={60} y={140} w={1290}><QText /></PCard>
    <Chips x={60} y={640} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: build the zigzag ----------
const Gauge: React.FC<{ v: number; start: number; end: number }> = ({ v, start, end }) => (
  <Win from={start} to={end}>
    <Ov>
      <rect x={950} y={220} width={20} height={560} rx={10} fill={C.line} />
      <rect x={950} y={py(v)} width={20} height={560 * v} rx={10} fill={BLU} />
      <circle cx={960} cy={py(v)} r={17} fill={BLU} stroke="#fff" strokeWidth={4} />
    </Ov>
    <div style={{ position: 'absolute', left: 960, top: 118, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: BLU }}><Tex tex="f(x)" size={52} color={BLU} /></div>
    <div style={{ position: 'absolute', left: 985, top: 190, fontSize: 48, fontWeight: 800, color: C.muted }}>1</div>
    <div style={{ position: 'absolute', left: 985, top: 750, fontSize: 48, fontWeight: 800, color: C.muted }}>0</div>
  </Win>
);

const Sol1Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0), s2 = at(scene, 2, 0), s3 = at(scene, 3, 0), s4 = at(scene, 4, 0), s5 = at(scene, 5, 0), s6 = at(scene, 6, 0), s7 = at(scene, 7, 0);
  // x marker / gauge
  const u2 = interpolate(f, [at(scene, 2, 0.15), at(scene, 2, 0.8)], [0, 1], clamp);
  const u4 = interpolate(f, [at(scene, 4, 0.1), at(scene, 4, 0.55)], [0, 1], clamp);
  const xm = f < s4 ? 0.5 * u2 : 0.5 + 0.5 * u4;
  const fv = fOnce(xm);
  const mk = (
    <Win from={s2} to={s5 - 20}>
      <Ov>
        <line x1={260} y1={780} x2={px(0.5)} y2={780} stroke={BLU} strokeWidth={14} strokeLinecap="round" opacity={f < s4 ? 1 : 0.25} />
        <line x1={px(0.5)} y1={780} x2={900} y2={780} stroke={BLU} strokeWidth={14} strokeLinecap="round" opacity={f < s4 ? 0 : 1} />
        <line x1={px(xm)} y1={py(fv)} x2={960} y2={py(fv)} stroke={BLU} strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />
        <circle cx={px(xm)} cy={780} r={14} fill={BLU} stroke="#fff" strokeWidth={4} />
        <circle cx={px(xm)} cy={py(fv)} r={12} fill={BLU} stroke="#fff" strokeWidth={4} />
      </Ov>
    </Win>
  );
  // pieces highlight (L5): 4-piece zigzag, one piece at a time
  const pz = zigPts(2);
  const stepN = f < at(scene, 6, 0.36) ? 1 : f < at(scene, 6, 0.68) ? 2 : 3;
  const stepAt = [s6, at(scene, 6, 0.36), at(scene, 6, 0.68)][stepN - 1];
  return (
    <>
      <Axes ticks8={s7} />
      {/* L1: the tent with its two sides */}
      <Tent dimAt={at(scene, 3, 0)} end={s6 - 6} />
      <Label x={345} y={430} center start={s1 + 20} end={s2} color={GRN} size={56}><Tex tex="2x" size={56} color={GRN} /></Label>
      <Label x={860} y={430} center start={at(scene, 1, 0.5)} end={s2} color={GRN} size={56}><Tex tex={T`2 - 2x`} size={56} color={GRN} /></Label>
      {/* L0 pills: one f at a time */}
      <Win from={at(scene, 0, 0.4)} to={s1 - 4}>
        <Label x={PX} y={200} start={0} size={50} w={860}>Grow it one f at a time</Label>
        <Eq x={PX} y={340} tex={T`f`} start={at(scene, 0, 0.5)} size={60} color={GRN} />
        <Eq x={PX} y={430} tex={T`f(f(x))`} start={at(scene, 0, 0.65)} size={60} color={GRN} />
        <Eq x={PX} y={520} tex={T`f(f(f(x)))`} start={at(scene, 0, 0.8)} size={60} color={GRN} />
      </Win>
      <Win from={s1} to={s2 - 4}>
        <Eq x={PX} y={210} tex={T`0 \le x \le \tfrac12:\; f(x) = 2x`} start={s1 + 30} />
        <Eq x={PX} y={340} tex={T`\tfrac12 \le x \le 1:\; f(x) = 2 - 2x`} start={at(scene, 1, 0.5)} />
      </Win>
      {/* L2: x slides, f(x) climbs */}
      {mk}
      <Gauge v={fv} start={s2} end={s5 - 20} />
      <Win from={s2} to={s3 - 4}>
        <Eq x={1060} y={300} tex={T`x:\; 0 \to \tfrac12`} start={s2 + 10} color={BLU} />
        <Eq x={1060} y={420} tex={T`f(x):\; 0 \to 1`} start={at(scene, 2, 0.5)} color={BLU} />
      </Win>
      {/* L3, L4: the two tents of f(f(x)) */}
      <PathD d={toD(pz.slice(0, 3))} start={s3 + 4} end={s6 - 6} dur={36} color={GRN} w={11} />
      <PathD d={toD(pz.slice(2, 5))} start={at(scene, 4, 0.6)} end={s6 - 6} dur={36} color={GRN} w={11} />
      <Win from={at(scene, 3, 0.2)} to={s4 - 4}>
        <Label start={0} x={1060} y={340} size={54} color={GRN}>up, then down</Label>
      </Win>
      <Win from={at(scene, 4, 0.55)} to={s5 - 4}>
        <Label start={0} x={1060} y={340} size={54} color={GRN}>another whole tent!</Label>
      </Win>
      {/* L5: each f doubles the pieces */}
      <Win from={s5} to={s6 - 4}>
        {[0, 1, 2, 3].map((k) => (
          <PathD key={k} d={toD(pz.slice(k, k + 2))} start={at(scene, 5, 0.5 + k * 0.1)} end={at(scene, 5, 0.62 + k * 0.1)} dur={6} color={AMB} w={18} />
        ))}
        <Chip x={PX} y={230} start={at(scene, 5, 0.05)} color={VIO} size={54}>each f doubles the pieces</Chip>
        <Label x={PX} y={380} start={at(scene, 5, 0.35)} size={54} w={860}>because every piece runs from <b style={{ color: GRN }}>0</b> all the way to <b style={{ color: GRN }}>1</b></Label>
      </Win>
      {/* L6: 2, 4, 8 */}
      <Win from={s6 - 6} to={s7 - 4}>
        <PathD d={ZIG(stepN)} start={stepAt} dur={6} color={GRN} w={stepN === 3 ? 8 : 10} />
        <Eq x={PX} y={230} tex={T`f:\; 2 \text{ pieces}`} start={s6 + 4} />
        <Eq x={PX} y={350} tex={T`f(f(x)):\; 4 \text{ pieces}`} start={at(scene, 6, 0.36)} />
        <Eq x={PX} y={470} tex={T`f(f(f(x))):\; 8 \text{ pieces}`} start={at(scene, 6, 0.68)} color={GRN} />
      </Win>
      {/* the zigzag stays from L5 on */}
      {f >= s7 - 4 && <PathD d={ZIG(3)} start={-99} color={GRN} w={8} />}
      {/* L7: 1/8 ticks, bracket, peaks at 1 */}
      <Brace x1={px(2 / 8)} x2={px(3 / 8)} y={190} start={at(scene, 7, 0.3)} color={BLU} label="1/8" />
      {[1, 3, 5, 7].map((k, i) => <Dot key={k} x={px(k / 8)} y={py(1)} r={9} color={AMB} start={at(scene, 7, 0.55 + i * 0.07)} />)}
      <Label x={PX} y={260} start={at(scene, 7, 0.1)} size={54} w={860}>8 pieces, each <Tex tex={T`\tfrac18`} size={56} /> wide</Label>
      <Label x={PX} y={400} start={at(scene, 7, 0.55)} size={54} w={860}>each one goes between 0 and 1</Label>
    </>
  );
};

// ---------- solution 1: count crossings ----------
const seg = (k: number): [number, number][] => zigPts(3).slice(k - 1, k + 1);
const Sol1Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const tAt = (i: number) => S(6, 0.04 + i * 0.1);
  const nOther = f < tAt(0) ? 0 : Math.min(7, 1 + Math.floor((f - tAt(0)) / (tAt(1) - tAt(0))));
  return (
    <>
      <Axes ticks8={-99} />
      <PathD d={ZIG(3)} start={-99} color={GRN} w={8} />
      <PathD d={toD(LINE_HALF)} start={S(0, 0.05)} dur={30} color={VIO} w={8} />
      <Label x={915} y={440} start={S(0, 0.4)} color={VIO} size={52}>1/2</Label>
      {/* L1-L2: piece 3 */}
      <PathD d={toD(seg(3))} start={S(1, 0.05)} end={S(3, 0)} dur={10} color={AMB} w={16} />
      <Dot x={420} y={780} r={11} color={RED} start={S(1, 0.35)} end={S(4, 0)} />
      <Label x={420} y={800} center start={S(1, 0.45)} end={S(3, 0)} color={RED} size={48}>below</Label>
      <Dot x={500} y={220} r={11} color={BLU} start={S(2, 0.2)} end={S(4, 0)} />
      <Label x={500} y={150} center start={S(2, 0.3)} end={S(3, 0)} color={BLU} size={48}>above</Label>
      <Dot x={CROSS[2][0]} y={CROSS[2][1]} r={8} color={VIO} start={S(2, 0.62)} end={S(3, 0.4)} />
      {/* L3: two straight lines meet at most once */}
      <Win from={S(3, 0.0)} to={S(4, 0)}>
        <Ov>
          <line x1={PX + 40} y1={430} x2={PX + 420} y2={250} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={PX + 40} y1={300} x2={PX + 420} y2={420} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
          <circle cx={PX + 262} cy={353} r={11} fill={AMB} stroke="#fff" strokeWidth={3} />
        </Ov>
        <Label start={0} x={PX + 500} y={270} size={54} w={380}>meet at most <b style={{ color: AMB }}>once</b></Label>
      </Win>
      {/* L4: piece 1 */}
      <Win from={S(4, 0)} to={S(5, 0.0)}>
        <PathD d={toD(seg(1))} start={S(4, 0.05)} dur={10} color={AMB} w={16} />
      </Win>
      <Dot x={260} y={780} r={11} color={VIO} start={S(4, 0.3)} />
      <Label x={290} y={800} start={S(4, 0.4)} end={S(5, 0.1)} color={OK} size={50}>x = 0 ✓</Label>
      {/* L5: the gap on piece 1 */}
      <Win from={S(5, 0.05)} to={S(6, 0.0)}>
        <Ov>
          <polygon points={`260,780 340,220 340,${py(1 / 16)}`} fill={RED} opacity={0.18} />
          <line x1={340} y1={220} x2={340} y2={py(1 / 16)} stroke={RED} strokeWidth={6} strokeDasharray="10 8" />
        </Ov>
        <Dot x={340} y={220} r={10} color={GRN} start={S(5, 0.2)} />
        <Dot x={340} y={py(1 / 16)} r={10} color={VIO} start={S(5, 0.3)} />
        <Label x={PX} y={300} start={S(5, 0.25)} size={54} color={GRN}>at x = 1/8: zigzag is 1</Label>
        <Label x={PX} y={400} start={S(5, 0.4)} size={54} color={VIO}>the line is only 1/16</Label>
      </Win>
      {/* L6: one crossing per piece */}
      {CROSS.slice(1).map((c, i) => <Dot key={i} x={c[0]} y={c[1]} r={7} color={VIO} start={tAt(i)} />)}
      {Array.from({ length: 8 }, (_, k) => k + 1).map((k) => (
        <Dot key={`c${k}`} x={px(k / 8)} y={py(k % 2 === 0 ? 0 : 1)} r={13} color={AMB} hollow start={S(6, 0.78 + (k % 3) * 0.02)} end={S(7, 0.0) + 60} />
      ))}
      <Inset x={PX + 40} y={150} cx={420} cy={712} vw={60} n={3} start={tAt(2) + 4} end={S(7, 0)} dots={[{ x: CROSS[1][0], y: CROSS[1][1], color: VIO, at: tAt(0) }, { x: CROSS[2][0], y: CROSS[2][1], color: VIO, at: tAt(1) }]} />
      <Chip x={PX + 470} y={200} start={S(6, 0.05)} end={S(7, 0.0) + 60} color={VIO} size={52}>other pieces: {nOther}</Chip>
      <Label x={PX + 470} y={290} start={S(6, 0.78)} end={S(7, 0.0) + 60} size={48} w={400}>never at a corner</Label>
      {/* L7, L8 */}
      <Eq x={PX + 60} y={470} tex={T`1 + 7 =`} start={S(7, 0.1)} size={100} />
      <Badge x={PX + 600} y={540} value="8" start={S(8, 0.05)} r={130} />
      <Chips x={PX - 20} y={720} greenAt={S(8, 0.05)} />
      <Chime start={S(8, 0.9)} />
    </>
  );
};

// ---------- solution 2: solve each piece ----------
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const colAt = (i: number) => S(4, 0.3 + i * 0.08);
  const upIdx = [0, 2, 4, 6];
  const dnIdx = [1, 3, 5, 7];
  const colorOf = (j: number) => (UP.has(j) ? BLU : AMB);
  const orderUp = upIdx.map((j, i) => ({ j, at: colAt(i * 2) }));
  const orderDn = dnIdx.map((j, i) => ({ j, at: colAt(i * 2 + 1) }));
  const all = [...orderUp, ...orderDn];
  const pair = (a: number, b: number) => [a, b].map((j) => ({ x: CROSS[j][0], y: CROSS[j][1], color: colorOf(j), at: 0 }));
  return (
    <>
      <Axes ticks8={-99} />
      <PathD d={ZIG(3)} start={-99} color={GRN} w={8} />
      <PathD d={toD(LINE_HALF)} start={-99} color={VIO} w={8} />
      <Win from={S(1, 0.0)} to={S(2, 0)}><PathD d={toD(seg(1))} start={S(1, 0.0)} dur={10} color={AMB} w={16} /></Win>
      <Win from={S(2, 0.0)} to={S(4, 0)}><PathD d={toD(seg(2))} start={S(2, 0.0)} dur={10} color={AMB} w={16} /></Win>
      <Label x={PX} y={170} start={S(0, 0.3)} end={S(1, 0)} size={56} w={860}>each piece is a straight line, so each piece has a formula</Label>
      {/* L1: piece 1 */}
      <Win from={S(1, 0)} to={S(2, 0)}>
        <Label x={PX} y={170} start={S(1, 0)} size={52} color={AMB}>piece 1</Label>
        <Eq x={PX} y={260} tex={T`f(f(f(x))) = 8x`} start={S(1, 0.1)} />
        <Eq x={PX} y={380} tex={T`8x = \dfrac{x}{2}`} start={S(1, 0.45)} />
        <Eq x={PX} y={510} tex={T`x = 0`} start={S(1, 0.7)} color={GRN} />
      </Win>
      {/* L2: piece 2 */}
      <Win from={S(2, 0)} to={S(3, 0.0) + 40}>
        <Label x={PX} y={150} start={S(2, 0)} end={S(3, 0.0) + 40} size={52} color={AMB}>piece 2</Label>
        <Eq x={PX} y={225} tex={T`f(f(f(x))) = 2 - 8x`} start={S(2, 0.05)} />
        <Eq x={PX} y={330} tex={T`2 - 8x = \dfrac{x}{2}`} start={S(2, 0.35)} />
        <Eq x={PX} y={470} tex={T`2 = \dfrac{17x}{2}`} start={S(2, 0.55)} />
        <Eq x={PX} y={620} tex={T`x = \dfrac{4}{17}`} start={S(2, 0.75)} color={GRN} />
      </Win>
      {/* L3: is it inside the piece? */}
      <Win from={S(3, 0.0)} to={S(4, 0)}>
        <Eq x={PX + 500} y={170} tex={T`x = \dfrac{4}{17}`} start={S(3, 0)} color={GRN} />
        <Ov>
          <line x1={PX + 40} y1={470} x2={PX + 840} y2={470} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <line x1={PX + 40} y1={450} x2={PX + 40} y2={490} stroke={C.ink} strokeWidth={6} />
          <line x1={PX + 840} y1={450} x2={PX + 840} y2={490} stroke={C.ink} strokeWidth={6} />
          <circle cx={PX + 40 + 800 * ((4 / 17 - 1 / 8) / (1 / 8))} cy={470} r={16} fill={GRN} stroke="#fff" strokeWidth={4} />
        </Ov>
        <Eq x={PX + 40} y={510} tex={T`\tfrac18`} start={S(3, 0.2)} center />
        <Eq x={PX + 840} y={510} tex={T`\tfrac28`} start={S(3, 0.2)} center />
        <Label x={PX + 40 + 800 * ((4 / 17 - 1 / 8) / (1 / 8))} y={400} center start={S(3, 0.45)} color={GRN} size={52}>4/17</Label>
        <Label x={PX + 40} y={600} start={S(3, 0.5)} size={50} color={C.muted}>0.125 &lt; 0.235 &lt; 0.25</Label>
        <Eq x={PX} y={700} tex={T`\tfrac18 < \dfrac{4}{17} < \tfrac28`} start={S(3, 0.7)} color={GRN} />
      </Win>
      {/* L4: all eight, two columns */}
      <Win from={S(4, 0.02)} to={S(5, 0.0) + 400}>
        <Eq x={PX} y={115} tex={T`\text{up: } 8x - 2k = \dfrac{x}{2} \Rightarrow x = \dfrac{4k}{15}`} start={S(4, 0.02)} size={50} color={BLU} />
        <Eq x={PX} y={215} tex={T`\text{down: } 2k - 8x = \dfrac{x}{2} \Rightarrow x = \dfrac{4k}{17}`} start={S(4, 0.16)} size={50} color={AMB} />
        <Label x={PX} y={365} start={S(4, 0.25)} size={46} color={BLU}>up: k = 0–3</Label>
        <Label x={PX + 300} y={365} start={S(4, 0.25)} size={46} color={AMB}>down: k = 1–4</Label>
        {['0', '4/15', '8/15', '12/15'].map((t, i) => <Eq key={i} x={PX} y={435 + i * 66} tex={t} start={orderUp[i].at} color={BLU} size={52} />)}
        {['4/17', '8/17', '12/17', '16/17'].map((t, i) => <Eq key={i} x={PX + 300} y={435 + i * 66} tex={t} start={orderDn[i].at} color={AMB} size={52} />)}
      </Win>
      {all.map((d) => <Dot key={d.j} x={CROSS[d.j][0]} y={CROSS[d.j][1]} r={d.j === 0 ? 10 : 7} color={colorOf(d.j)} start={d.at} />)}
      <Inset x={1510} y={440} w={360} h={270} cx={420} cy={712} vw={60} start={S(4, 0.4)} end={S(4, 0.65)} dots={pair(1, 2)} />
      <Inset x={1510} y={440} w={360} h={270} cx={581} cy={640} vw={60} start={S(4, 0.65)} end={S(4, 0.95)} dots={pair(3, 4)} />
      <Inset x={1510} y={440} w={360} h={270} cx={742} cy={569} vw={100} start={S(4, 0.95)} end={S(5, 0.1)} dots={pair(5, 6)} />
      {/* L5 */}
      <Chip x={PX} y={735} start={S(5, 0.2)} end={S(6, 0.0)} color={OK} size={60}>8 different numbers ✓</Chip>
      {/* L6 */}
      <Chip x={PX} y={735} start={S(6, 0.3)} color={VIO} size={50}>exact values, or double-check</Chip>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end = INF }) => (
  <>
    <Card x={PX - 20} y={140} w={900} h={640} start={start} end={end} />
    <Chip x={PX + 20} y={170} start={start + 4} end={end} color={RED} size={68}>
      <span style={{ fontSize: 44, opacity: 0.85 }}>{letter}</span> {value}
    </Chip>
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const one = CROSS_X.map((x, i) => ({ x: px(x), y: py(x / 2), i }));
  const o0 = S(4, 0.5), o1 = S(5, 0.35); // origin dot grey, then back
  return (
    <>
      <Axes ticks8={-99} />
      <PathD d={toD(LINE_HALF)} start={-99} color={VIO} w={8} />
      {/* A: four pieces, then eight */}
      <PathD d={ZIG(2)} start={-99} end={S(1, 0.35)} color={GRN} w={10} />
      <PathD d={ZIG(3)} start={S(1, 0.35)} end={S(2, 0)} dur={10} color={GRN} w={8} />
      <PathD d={ZIG(3)} start={S(2, 0) - 1} dur={1} color={GRN} w={8} />
      <Trap letter="A" value="4" start={S(0, 0)} end={S(2, 0)} />
      <Eq x={PX + 20} y={310} tex={T`f(f(x)):\; 4 \text{ pieces}`} start={S(0, 0.35)} end={S(2, 0)} />
      <Eq x={PX + 20} y={430} tex={T`4 \text{ pieces} \to 4 \text{ crossings}`} start={S(0, 0.6)} end={S(2, 0)} />
      <Eq x={PX + 20} y={600} tex={T`\times 2 \to 8`} start={S(1, 0.4)} end={S(2, 0)} color={GRN} size={72} />
      {/* B: 2+2+2 vs 2x2x2 */}
      <Trap letter="B" value="6" start={S(2, 0)} end={S(4, 0)} />
      <Eq x={PX + 20} y={330} tex={T`2 + 2 + 2 = 2 \times 3 = 6`} start={S(2, 0.45)} end={S(4, 0)} size={72} />
      <Strike x={PX + 10} y={372} w={810} start={S(3, 0.1)} end={S(4, 0)} />
      <Eq x={PX + 20} y={500} tex={T`2 \times 2 \times 2 = 8`} start={S(3, 0.4)} end={S(4, 0)} size={72} color={GRN} />
      {/* C: 7 skips the origin */}
      <Trap letter="C" value="7" start={S(4, 0)} end={S(6, 0)} />
      <Eq x={PX + 20} y={330} tex={T`8 - 1 = 7`} start={S(4, 0.4)} end={S(5, 0.0)} size={72} />
      <div style={{ position: 'absolute', left: PX + 20, top: 320, width: 840, fontSize: 52, fontWeight: 700, lineHeight: 1.4, opacity: fade(useCurrentFrame(), S(5, 0.1), S(6, 0)) }}>
        The question says <Mark on={S(5, 0.25)}><Tex tex={T`0 \le x`} size={54} /></Mark>
      </div>
      <Eq x={PX + 20} y={520} tex={T`f(f(f(0))) = 0 = \dfrac{0}{2}`} start={S(5, 0.45)} end={S(6, 0)} size={64} />
      {/* E: 9 counts the origin twice */}
      <Trap letter="E" value="9" start={S(6, 0)} />
      <Ov>
        <TallyMarks start={S(6, 0.3)} struck={S(7, 0.1)} />
      </Ov>
      <Label x={PX + 20} y={470} start={S(7, 0.3)} size={56} color={C.ink}>x = 0 counts once</Label>
      <Eq x={PX + 20} y={590} tex={T`1 + 7 = 8`} start={S(7, 0.55)} size={72} color={GRN} />
      {/* crossing dots (from C on: the eight solutions) */}
      {one.map((d) => {
        const origin = d.i === 0;
        return <Dot key={d.i} x={d.x} y={d.y} r={origin ? 11 : 7} color={origin ? VIO : VIO} start={origin ? S(4, 0.1) : S(4, 0.05 + d.i * 0.05)} end={origin ? S(4, 0.5) : INF} />;
      })}
      <Dot x={260} y={780} r={11} color={GREY} start={o0} end={o1} />
      <Dot x={260} y={780} r={11} color={VIO} start={o1} end={S(6, 0)} />
      <Dot x={260} y={780} r={11} color={VIO} start={S(6, 0)} />
      <Dot x={260} y={780} r={26} color={RED} hollow start={S(6, 0.35)} />
    </>
  );
};

const TallyMarks: React.FC<{ start: number; struck: number }> = ({ start, struck }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a = ease(f, start, 10), b = ease(f, start + 24, 10), s = ease(f, struck, 12);
  return (
    <g strokeLinecap="round">
      <line x1={PX + 60} y1={300} x2={PX + 60} y2={300 + 120 * a} stroke={C.ink} strokeWidth={14} />
      <line x1={PX + 120} y1={300} x2={PX + 120} y2={300 + 120 * b} stroke={C.ink} strokeWidth={14} />
      <line x1={PX + 90} y1={290} x2={PX + 90 + 70 * s} y2={430} stroke={RED} strokeWidth={10} opacity={s > 0 ? 1 : 0} />
      <text x={PX + 230} y={400} fontSize={50} fontWeight={800} fill={C.muted}>x = 0, twice?</text>
    </g>
  );
};

// ---------- variant ----------
const FALL: [number, number][] = [[px(0), py(1)], [px(1), py(0)]];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Axes ticks8={-99} />
    <Tent />
    <PathD d={toD(FALL)} start={at(scene, 0, 0.55)} dur={20} color={VIO} w={8} dash="22 14" />
    <PCard x={PX - 20} y={200} w={900} start={at(scene, 0, 0.1)}>
      How many <TX t="x" /> with <TX t={T`0 \le x \le 1`} /> satisfy <TX t={T`f(f(x)) = 1 - x`} />?
    </PCard>
    <Label x={800} y={160} start={at(scene, 0, 0.6)} color={VIO} size={52} center>y = 1 − x</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <PCard x={60} y={200} w={1290}>
      Same <TX t="f" />. How many <TX t="x" /> with <TX t={T`0 \le x \le 1`} /> satisfy <TX t={T`f(f(x)) = 1 - x`} />?
    </PCard>
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VCROSS: [number, number][] = [1 / 5, 1 / 3, 3 / 5].map((x) => [px(x), py(1 - x)]);
const VAns: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const z4 = zigPts(2);
  const below = [0, 2], above = [1, 3];
  const endAt = (k: number) => S(1, 0.1 + k * 0.1);
  return (
    <>
      <Axes ticks8={-99} />
      <PathD d={ZIG(2)} start={S(0, 0.08)} dur={40} color={GRN} w={10} />
      <PathD d={toD(FALL)} start={S(0, 0.5)} dur={30} color={VIO} w={8} />
      <Label x={PX} y={190} start={S(0, 0.7)} size={52} color={GRN}><Tex tex={T`f(f(x))`} size={52} color={GRN} />: 4 pieces</Label>
      <Label x={PX} y={290} start={S(0, 0.85)} size={52} color={VIO}>line <Tex tex={T`1 - x`} size={52} color={VIO} /></Label>
      {/* L1: ends above / below, one crossing each */}
      {z4.map((p, k) => k <= 3 && (
        <Dot key={k} x={p[0]} y={p[1]} r={13} color={below.includes(k) ? RED : BLU} start={endAt(k)} end={S(2, 0.0)} />
      ))}
      <Win from={S(1, 0.05)} to={S(2, 0)}>
        <Chip x={PX} y={440} start={S(1, 0.12)} color={BLU} size={50}>above the line</Chip>
        <Chip x={PX} y={540} start={S(1, 0.2)} color={RED} size={50}>below the line</Chip>
      </Win>
      {VCROSS.map((c, i) => <Dot key={i} x={c[0]} y={c[1]} r={8} color={VIO} start={S(1, 0.45 + i * 0.17)} />)}
      {/* L2: piece 4 */}
      <Win from={S(2, 0)} to={S(4, 0)}>
        <PathD d={toD(z4.slice(3, 5))} start={S(2, 0.02)} dur={10} color={AMB} w={16} />
        <Dot x={740} y={220} r={11} color={BLU} start={S(2, 0.1)} />
        <Dot x={740} y={py(0.25)} r={11} color={VIO} start={S(2, 0.2)} />
        <Label x={PX} y={400} start={S(2, 0.1)} size={54}>at x = 3/4:</Label>
        <Label x={PX} y={480} start={S(2, 0.15)} size={54} color={GRN}>zigzag is 1</Label>
        <Label x={PX} y={560} start={S(2, 0.25)} size={54} color={VIO}>line is 1/4</Label>
      </Win>
      <Dot x={900} y={780} r={10} color={VIO} start={S(3, 0.4)} />
      <Label x={916} y={700} start={S(3, 0.5)} size={50} color={OK}>edge ✓</Label>
      {/* L3: the list */}
      {[T`\dfrac15`, T`\dfrac13`, T`\dfrac35`, T`1`].map((t, i) => (
        <Eq key={i} x={PX + 130 + i * 190} y={450} tex={t} start={S(4, 0.1 + i * 0.2)} size={64} />
      ))}
      {/* L4, L5 */}
      <Eq x={PX + 130} y={650} tex={T`3 + 1 =`} start={S(5, 0.15)} size={80} />
      <Badge x={PX + 560} y={775} value="4" start={S(6, 0.1)} r={110} />
      <Chime start={S(6, 0.92)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Axes ticks8={-99} />
      <PathD d={ZIG(3)} start={-99} color={GRN} w={8} />
      <PathD d={toD(LINE_HALF)} start={-99} color={VIO} w={8} />
      <PathD d={toD(seg(3))} start={S(0, 0.3)} dur={10} color={AMB} w={16} />
      <Dot x={420} y={780} r={12} color={RED} start={S(0, 0.4)} />
      <Dot x={500} y={220} r={12} color={BLU} start={S(0, 0.5)} />
      <Label x={PX} y={200} start={S(0, 0.15)} size={56} w={860}>split into straight pieces, check both ends</Label>
      <Win from={S(1, 0)} to={S(2, 0.0)}>
        <div style={{ position: 'absolute', left: PX - 20, top: 420, width: 880, boxSizing: 'border-box', background: '#fff', border: `6px solid ${OK}`, borderRadius: 30, padding: '24px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 800, lineHeight: 1.35 }}>
          one end <span style={{ color: BLU }}>above</span>, one end <span style={{ color: RED }}>below</span>
          <div style={{ color: OK, marginTop: 8 }}>→ exactly one crossing</div>
        </div>
      </Win>
      <Win from={S(2, 0)} to={S(3, 0.1)}>
        <Dot x={260} y={780} r={14} color={VIO} start={S(2, 0.02)} />
        <Label x={PX} y={400} start={S(2, 0.02)} size={60}>check the edges</Label>
      </Win>
      <SignOff start={S(3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-build': Sol1Build,
  'sol1-cross': Sol1Cross,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big tent, the line y = x/2 and a "×3" fold badge. No zigzag, no crossings, no answer.
export const Thumb: React.FC = () => {
  const X0 = 40, Y0 = 560, W = 580, H = 350;
  const tx = (x: number) => X0 + W * x, ty = (y: number) => Y0 - H * y;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Fold It', <span key="u" style={{ color: RED }}>3 Times</span>]}>
      <svg width={660} height={620} viewBox="0 0 660 620">
        <line x1={tx(0) - 10} y1={Y0} x2={tx(1) + 16} y2={Y0} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
        <line x1={tx(0)} y1={Y0 + 12} x2={tx(0)} y2={ty(1) - 20} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
        <line x1={tx(0.5)} y1={ty(1)} x2={tx(0.5)} y2={Y0} stroke={GREY} strokeWidth={6} strokeDasharray="14 12" />
        <path d={`M${tx(0)},${ty(0)} L${tx(0.5)},${ty(1)} L${tx(1)},${ty(0)}`} fill="none" stroke={GRN} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={tx(0)} y1={ty(0)} x2={tx(1)} y2={ty(0.5)} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        <path d={`M${tx(0.5) - 120},${ty(1) + 30} C${tx(0.5) - 100},${ty(1) - 90} ${tx(0.5) + 100},${ty(1) - 90} ${tx(0.5) + 118},${ty(1) + 24}`} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" />
        <polygon points={`${tx(0.5) + 118},${ty(1) + 46} ${tx(0.5) + 84},${ty(1) + 8} ${tx(0.5) + 150},${ty(1) + 8}`} fill={AMB} />
        <circle cx={tx(0.5)} cy={ty(1) - 62} r={62} fill={AMB} stroke="#fff" strokeWidth={6} />
        <text x={tx(0.5)} y={ty(1) - 62} fontSize={78} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito, sans-serif">×3</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
