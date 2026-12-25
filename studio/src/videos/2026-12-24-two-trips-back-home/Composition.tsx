import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-two-trips-back-home';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the curves
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const AMB = '#f59e0b'; // crossing dots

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place at the given frames. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number; both?: boolean }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6, both = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (px: number, py: number, a: number) => `${px - 22 * Math.cos(a + 0.5)},${py - 22 * Math.sin(a + 0.5)} ${px},${py} ${px - 22 * Math.cos(a - 0.5)},${py - 22 * Math.sin(a - 0.5)}`;
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={head(ex, ey, ang)} />}
        {both && p > 0.9 && <polyline points={head(x1, y1, ang + Math.PI)} />}
      </g>
    </Ov>
  );
};

/** ✓ / ✗ disc, centred on (x, y). */
const MarkDisc: React.FC<{ x: number; y: number; ok: boolean; start: number; r?: number }> = ({ x, y, ok, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, transform: `scale(${s})` }}>
      <svg width={2 * r} height={2 * r} viewBox="-30 -30 60 60">
        <circle r={29} fill={ok ? OK : RED} />
        {ok ? <path d="M-14 1 L-5 10 L14 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
      </svg>
    </div>
  );
};

/** A red strike through a block (drawn left to right). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: color, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};
const popAt = (f: number, st: number) => (f >= st ? pop(f, st) : 0);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Chip that sits in a flex row (not absolutely placed). */
const Pc: React.FC<{ start: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ start, color, soft = false, size = 48, children }) => {
  const f = useCurrentFrame();
  const p = popAt(f, start);
  return (
    <div style={{ transform: `scale(${p})`, opacity: p > 0 ? 1 : 0, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '2px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const PcRow: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 16, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center' }}>{children}</div>
);

/** Big green answer badge with chime at `start` (the end of its line). */
const Badge: React.FC<{ x: number; y: number; r: number; start: number; size: number; children: React.ReactNode }> = ({ x, y, r, start, size, children }) => {
  const f = useCurrentFrame();
  const s = popAt(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

/** Chip centre y -> top, so chips of different sizes share a baseline. */
const cyTop = (cy: number, size: number) => cy - (0.68 * size + 10);


// ---------- shared figures ----------
const FXX = T`f(x)=x^2-2`;
const FFX = T`f(f(x))=x`;
const ORG = (s: string) => T`\textcolor{#f59e0b}{${s}}`;
const PUR = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const GRE = (s: string) => T`\textcolor{#0cc281}{${s}}`;

const BX1 = 720, BX2 = 1200, MY = 430;
const SX = [440, 960, 1480];

/** The green machine "f". `glow` 0..1 is a little pulse. */
const MBox: React.FC<{ x: number; start: number; glow?: number }> = ({ x, start, glow = 0 }) => {
  const f = useCurrentFrame();
  const p = f < start ? 0 : pop(f, start);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 100, top: MY - 75, width: 200, height: 150, borderRadius: 26, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, fontStyle: 'italic', transform: `scale(${p * (1 + 0.08 * glow)})`, boxShadow: `0 8px 26px rgba(12,194,129,${0.25 + 0.3 * glow})` }}>f</div>
  );
};
const MA: React.FC<{ k: number; start: number; color?: string }> = ({ k, start, color = MUT }) => {
  const seg = [[510, 610], [830, 890], [1030, 1090], [1310, 1410]][k];
  return <Arrow x1={seg[0]} y1={MY} x2={seg[1]} y2={MY} start={start} color={color} />;
};
const Slot: React.FC<{ i: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ i, start, end = INF, color = C.ink, size = 76, children }) => (
  <Label x={SX[i]} y={MY - 0.6 * size} start={start} end={end} size={size} color={color} weight={900} center>{children}</Label>
);

const Q = (s: string, size = 76) => <Tex tex={s} size={size} />;

const MARK = '#f6f7fb';
const NX = (v: number) => 960 + 300 * v;
const NumLine: React.FC<{ y: number; ticks?: boolean }> = ({ y, ticks = true }) => (
  <g>
    <line x1={NX(-2.4)} x2={NX(2.4)} y1={y} y2={y} stroke="#b9bfcc" strokeWidth={8} strokeLinecap="round" />
    {ticks && [-2, -1, 0, 1, 2].map((v) => (
      <g key={v}>
        <line x1={NX(v)} x2={NX(v)} y1={y - 12} y2={y + 12} stroke="#333" strokeWidth={5} />
        <text x={NX(v)} y={y + 60} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif" stroke={MARK} strokeWidth={14} paintOrder="stroke">{v < 0 ? `\u2212${-v}` : v}</text>
      </g>
    ))}
  </g>
);
const NDot: React.FC<{ y: number; x: number; color: string; start: number; r?: number; op?: number; beat?: number }> = ({ y, x, color, start, r = 17, op = 1, beat = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start) * (1 + 0.35 * beat);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
      <circle r={r} fill={color} stroke="#fff" strokeWidth={5} />
    </g>
  );
};
const headPts = (px: number, py: number, a: number, L = 24) => `${px - L * Math.cos(a + 0.5)},${py - L * Math.sin(a + 0.5)} ${px},${py} ${px - L * Math.cos(a - 0.5)},${py - L * Math.sin(a - 0.5)}`;
/** Orange loop above a stay-put dot. */
const Loop: React.FC<{ x: number; y: number; start: number; op?: number }> = ({ x, y, start, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 20);
  if (p <= 0) return null;
  const a = Math.atan2(98, -71);
  return (
    <g opacity={op} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x - 24} ${y - 22} C${x - 95} ${y - 120} ${x + 95} ${y - 120} ${x + 24} ${y - 22}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.92 && <polyline points={headPts(x + 24, y - 22, a, 24)} />}
    </g>
  );
};
/** Purple half-ellipse between q (475) and p (1145): upper runs p to q, lower q to p. */
const Swap: React.FC<{ y: number; upper: boolean; start: number }> = ({ y, upper, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 26);
  if (p <= 0) return null;
  const d = upper ? `M1145 ${y - 18} A335 210 0 0 0 475 ${y - 18}` : `M475 ${y + 18} A335 210 0 0 0 1145 ${y + 18}`;
  const hx = upper ? 475 : 1145, hy = upper ? y - 18 : y + 18, a = upper ? Math.PI / 2 : -Math.PI / 2;
  return (
    <g stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.93 && <polyline points={headPts(hx, hy, a, 28)} />}
    </g>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = VIO, size = 52, end = INF, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} center>{children}</Label>
);

// ---------- choices / question cards ----------
const CH = ['3', '5', '6', '8', '10'];
const ChoiceRow: React.FC<{ cx: number; y: number; show: (i: number) => number; hl?: (i: number) => number; size?: number; gap?: number }> = ({ cx, y, show, hl = () => INF, size = 64, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap }}>
      {CH.map((c, i) => {
        const h = ease(f, hl(i), 12);
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: h > 0 ? `rgba(123,97,255,${0.1 * h})` : C.card, border: `4px solid rgba(123,97,255,${h})`, borderRadius: 18, padding: '6px 28px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: MUT, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const Card: React.FC<{ w?: number }> = ({ w = 1800 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 60, top: 120, width: w, height: 720, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />;
};

// ---------- intro ----------
const House: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = f < start ? 0 : pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 60, top: y - 55, transform: `scale(${s})` }}>
      <svg width={120} height={110} viewBox="0 0 120 110">
        <rect x={22} y={48} width={76} height={56} rx={6} fill="#fff" stroke={VIO} strokeWidth={7} />
        <polygon points="8,52 60,6 112,52" fill={VIO} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
        <rect x={50} y={72} width={20} height={32} rx={4} fill={VIO} />
      </svg>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const ts = [0.03, 0.14, 0.3, 0.42, 0.62, 0.69, 0.84, 0.97];
  const xs = [520, 615, 830, 960, 960, 1095, 1305, 1480];
  const fr = ts.map((t) => S(0, t));
  const dx = interpolate(f, fr, xs, clamp);
  const hidden = (f > fr[1] && f < fr[2]) || (f > fr[5] && f < fr[6]);
  const dop = hidden || f < fr[0] ? 0 : 1 - ease(f, fr[7], 8);
  const bump = (t0: number) => interpolate(f, [S(0, t0), S(0, t0 + 0.08), S(0, t0 + 0.2)], [0, 1, 0], clamp);
  return (
    <>
      <MBox x={BX1} start={-20} glow={bump(0.14)} />
      <MBox x={BX2} start={-20} glow={bump(0.69)} />
      {[0, 1, 2, 3].map((k) => <MA key={k} k={k} start={-20} />)}
      <Slot i={0} start={-10} color={VIO} size={110}>?</Slot>
      <E x={BX1} y={265} tex={T`x^2-2`} start={-10} size={60} center />
      <E x={BX2} y={265} tex={T`x^2-2`} start={-10} size={60} center />
      <Label x={BX1} y={535} start={S(0, 0.2)} size={50} color={MUT} center>trip 1</Label>
      <Label x={BX2} y={535} start={S(0, 0.66)} size={50} color={MUT} center>trip 2</Label>
      <div style={{ position: 'absolute', left: dx - 24, top: MY - 24, width: 48, height: 48, borderRadius: '50%', background: VIO, border: '5px solid #fff', boxShadow: '0 4px 14px rgba(123,97,255,0.45)', opacity: dop }} />
      <Ov>
        {f >= S(1, 0.05) && (() => {
          const p = ease(f, S(1, 0.05), 40);
          return (
            <g stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1480 520 C1480 800 440 800 440 505" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {p > 0.95 && <polyline points={headPts(440, 505, -Math.PI / 2, 30)} />}
            </g>
          );
        })()}
      </Ov>
      <House x={440} y={280} start={S(1, 0.45)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const h0 = ease(f, S(0, 0.2), 14);
  const h1 = ease(f, S(1, 0.1), 14);
  const h2 = ease(f, S(1, 0.6), 14);
  return (
    <>
      <Card />
      <div style={{ position: 'absolute', left: 960, top: 160, transform: 'translateX(-50%)' }}>
        <div style={{ borderRadius: 22, padding: '2px 34px', background: `rgba(123,97,255,${0.12 * h0})`, border: `5px solid rgba(123,97,255,${h0})`, ...fadeUp(f, 2, 8) }}>
          <Tex tex={FXX} size={88} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 335, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, ...fadeUp(f, 4, 8) }}>
        What is the <span style={{ borderRadius: 16, padding: '0 14px', background: `rgba(123,97,255,${0.14 * h1})`, border: `4px solid rgba(123,97,255,${h1})`, color: h1 > 0.5 ? VIO : C.ink }}>sum of the squares</span> of all real solutions of
      </div>
      <div style={{ position: 'absolute', left: 960, top: 440, transform: 'translateX(-50%)' }}>
        <div style={{ borderRadius: 22, padding: '2px 34px', background: `rgba(123,97,255,${0.12 * h2})`, border: `5px solid rgba(123,97,255,${h2})`, ...fadeUp(f, 6, 8) }}>
          <Tex tex={FFX} size={92} />
        </div>
      </div>
      <ChoiceRow cx={960} y={650} show={(i) => 10 + i * 3} hl={(i) => S(2, 0.1 + i * 0.16)} size={68} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const cx = S(1, 0.5);
  return (
    <>
      <MBox x={BX1} start={-20} />
      <MBox x={BX2} start={-20} />
      {[0, 1, 2, 3].map((k) => <MA key={k} k={k} start={-20} />)}
      <Win from={0} to={cx}>
        <Slot i={0} start={S(0, 0.12)} color={GRN}>3</Slot>
        <Slot i={1} start={S(0, 0.45)} color={GRN}>7</Slot>
        <Slot i={2} start={S(0, 0.78)} color={GRN}>47</Slot>
        <E x={BX1} y={535} tex={T`3^2-2=7`} start={S(0, 0.35)} size={56} center />
        <E x={BX2} y={535} tex={T`7^2-2=47`} start={S(0, 0.68)} size={56} center />
        <MarkDisc x={1480} y={560} ok={false} start={S(1, 0.08)} />
        <Chip x={960} y={680} start={S(1, 0.12)} color={RED} size={60} center><Tex tex={T`47\ne3`} size={64} color="#fff" /></Chip>
      </Win>
      <Win from={cx} to={INF}>
        <Slot i={0} start={cx} color={VIO}>{Q('x')}</Slot>
        <Slot i={1} start={cx} color={MUT}>?</Slot>
        <Slot i={2} start={cx} color={VIO}>{Q('x')}</Slot>
        <Chip x={430} y={630} start={S(2, 0.05)} color={VIO} soft size={52} center>find every <Tex tex="x" size={54} /></Chip>
        <Arrow x1={640} y1={660} x2={790} y2={660} start={S(2, 0.28)} />
        <Chip x={1000} y={630} start={S(2, 0.35)} color={VIO} soft size={52} center>square each</Chip>
        <Arrow x1={1215} y1={660} x2={1400} y2={660} start={S(2, 0.6)} />
        <Chip x={1520} y={630} start={S(2, 0.65)} color={VIO} soft size={52} center>add</Chip>
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <Card w={1180} />
    {children}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={650} y={160} tex={FXX} start={-30} size={72} center />
    <Label x={650} y={285} start={-30} size={48} center>sum of the squares of all</Label>
    <Label x={650} y={345} start={-30} size={48} center>real solutions of</Label>
    <E x={650} y={415} tex={FFX} start={-30} size={80} center />
    <ChoiceRow cx={650} y={590} show={() => -30} size={52} gap={12} />
  </Pause>
);

// ---------- solution 1: the stay-puts ----------
const LY1 = 575;
const Sol1Stay: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(2, 0)}>
        <MBox x={BX1} start={-20} />
        <MA k={0} start={-20} />
        <MA k={1} start={-20} />
        <Slot i={0} start={S(0, 0.2)}>{Q('x')}</Slot>
        <Slot i={1} start={S(0, 0.5)} end={S(1, 0.1)} color={VIO}>?</Slot>
        <Chip x={960} y={640} start={S(0, 0.65)} end={S(1, 0)} color={VIO} soft size={58} center>same number out?</Chip>
        <MBox x={BX2} start={S(1, 0.05)} />
        <MA k={2} start={S(1, 0.08)} color={AMB} />
        <MA k={3} start={S(1, 0.2)} color={AMB} />
        <Slot i={1} start={S(1, 0.1)} color={AMB}>{Q('x')}</Slot>
        <Slot i={2} start={S(1, 0.25)} color={AMB}>{Q('x')}</Slot>
        <Chip x={960} y={640} start={S(1, 0.55)} color={OK} size={60} center>free solution</Chip>
      </Win>
      <Win from={S(2, 0)} to={S(4, 0)}>
        <E x={960} y={150} tex={T`x^2-2=x`} start={S(2, 0.05)} size={84} center />
        <E x={960} y={270} tex={T`x^2-x-2=0`} start={S(2, 0.55)} size={84} center />
        <E x={960} y={400} tex={T`(x-2)(x+1)=0`} start={S(3, 0.1)} size={84} center />
        <Chip x={770} y={540} start={S(3, 0.7)} color={AMB} size={60} center><Tex tex="x=2" size={66} color="#fff" /></Chip>
        <Chip x={1150} y={540} start={S(3, 0.85)} color={AMB} size={60} center><Tex tex="x=-1" size={66} color="#fff" /></Chip>
      </Win>
      <Win from={S(4, 0)} to={INF}>
        <E x={960} y={150} tex={T`2^2-2=4-2=2`} start={S(4, 0.1)} size={76} center />
        <MarkDisc x={1400} y={198} ok start={S(4, 0.8)} />
        <E x={960} y={265} tex={T`(-1)^2-2=1-2=-1`} start={S(5, 0.1)} size={76} center />
        <MarkDisc x={1510} y={313} ok start={S(5, 0.7)} />
      </Win>
      <Win from={S(5, 0.3)} to={INF}>
        <Ov>
          <NumLine y={LY1} />
          <Loop x={NX(-1)} y={LY1} start={S(5, 0.6)} />
          <Loop x={NX(2)} y={LY1} start={S(5, 0.75)} />
          <NDot y={LY1} x={NX(-1)} color={AMB} start={S(5, 0.5)} />
          <NDot y={LY1} x={NX(2)} color={AMB} start={S(5, 0.65)} />
        </Ov>
        <Tag x={NX(0)} y={LY1 - 150} start={S(5, 0.8)} color={AMB} size={52}>they stay put</Tag>
      </Win>
    </>
  );
};

// ---------- solution 1: factor ----------
const Sol1Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const X0 = 110;
  const row2: Stages = [[S(1, 0.4), T`x^4-4x^2-x+2=0`]];
  const r2a = T`x^4-4x^2+4-2=x`;
  const fac = [
    [S(2, 0.3), T`x^4-4x^2-x+2=${ORG('(x^2-x-2)')}(\;?\;)`],
    [S(3, 0.1), T`x^4-4x^2-x+2=${ORG('(x^2-x-2)')}(x^2+\square x-1)`],
    [S(4, 0.62), T`x^4-4x^2-x+2=${ORG('(x^2-x-2)')}(x^2+${PUR('1')}x-1)`],
  ] as Stages;
  const strike = (st: number) => ease(f, st, 12);
  return (
    <>
      <E x={X0} y={120} tex={T`(${GRE('x^2-2')})^2-2=x`} start={S(0, 0.1)} size={72} />
      <Label x={X0 + 700} y={128} start={S(0, 0.55)} size={46} color={GRN}>trip 1 inside</Label>
      <E x={X0} y={225} stages={[[S(1, 0.15), r2a], ...row2]} size={72} />
      <E x={X0} y={330} stages={fac} size={72} />
      <Win from={S(3, 0.35)} to={S(4, 0.05)}>
        <Ov>
          <path d="M1254 428 Q1512 520 1770 428" fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, S(3, 0.4), 24)} />
        </Ov>
        <Chip x={1512} y={490} start={S(3, 0.5)} color={AMB} soft size={50} center><Tex tex={T`(-2)(-1)=2`} size={54} /></Chip>
      </Win>
      <Win from={S(4, 0.05)} to={INF}>
        <E x={X0} y={565} tex={T`x^2\cdot(+x)=x^3`} start={S(4, 0.1)} size={64} />
        <E x={X0 + 620} y={565} tex={T`(-x)\cdot x^2=-x^3`} start={S(4, 0.25)} size={64} />
        <div style={{ position: 'absolute', left: X0 - 10, top: 605, width: 1180 * strike(S(4, 0.5)), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-1deg)', transformOrigin: '0 50%' }} />
        <Label x={X0 + 1200} y={568} start={S(4, 0.55)} size={50} color={RED}>cancel</Label>
      </Win>
      <E x={X0} y={705} tex={T`(${ORG('x^2-x-2')})(${PUR('x^2+x-1')})=0`} start={S(5, 0.2)} size={84} />
    </>
  );
};

// ---------- solution 1: the swapping pair ----------
const LY2 = 575;
const Sol1Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const a1 = S(3, 0.35), a2 = S(3, 0.6);
  const beat = (t0: number) => interpolate(f, [t0, t0 + 14, t0 + 40], [0, 1, 0], clamp);
  const halo = (x: number, t0: number) => {
    const p = ease(f, t0, 30);
    return p > 0 && p < 1 ? <circle cx={x} cy={LY2} r={20 + 60 * p} fill="none" stroke={VIO} strokeWidth={8} opacity={1 - p} /> : null;
  };
  return (
    <>
      <Win from={0} to={S(1, 0)}>
        <E x={960} y={115} tex={T`x^2+x-1=0`} start={S(0, 0.05)} size={64} center />
        <E x={960} y={225} tex={T`x=\dfrac{-1\pm\sqrt5}{2}`} start={S(0, 0.3)} size={64} center />
      </Win>
      <Win from={S(1, 0)} to={S(2, 0)}>
        <E x={960} y={150} tex={T`p+q=-1`} start={S(1, 0.45)} size={72} center />
        <E x={960} y={245} tex={T`pq=-1`} start={S(1, 0.65)} size={72} center />
      </Win>
      <Win from={S(2, 0)} to={S(3, 0)}>
        <E x={960} y={115} tex={T`p^2+p-1=0\ \Rightarrow\ p^2=1-p`} start={S(2, 0.05)} size={64} center />
        <E x={960} y={205} tex={T`f(p)=p^2-2=(1-p)-2=-1-p`} start={S(2, 0.45)} size={64} center />
      </Win>
      <Win from={S(3, 0)} to={INF}>
        <E x={960} y={115} tex={T`p+q=-1\ \Rightarrow\ q=-1-p`} start={S(3, 0.05)} size={64} center />
        <E x={960} y={205} tex={T`f(p)=q`} start={S(3, 0.25)} size={72} center color={VIO} />
        <Chip x={810} y={690} start={a2 + 24} color={VIO} size={52} center>they swap!</Chip>
      </Win>
      <Ov>
        <NumLine y={LY2} />
        <Loop x={NX(-1)} y={LY2} start={-20} />
        <Loop x={NX(2)} y={LY2} start={-20} />
        <NDot y={LY2} x={NX(-1)} color={AMB} start={-20} />
        <NDot y={LY2} x={NX(2)} color={AMB} start={-20} />
        <NDot y={LY2} x={1145} color={VIO} start={S(0, 0.55)} r={19} beat={beat(a2)} />
        <NDot y={LY2} x={475} color={VIO} start={S(0, 0.65)} r={19} beat={beat(a1 + 26)} />
        <Swap y={LY2} upper start={a1} />
        <Swap y={LY2} upper={false} start={a2} />
        {halo(475, a1 + 24)}
        {halo(1145, a2 + 24)}
      </Ov>
      <Win from={S(0, 0.6)} to={S(1, 0.4)}>
        <Tag x={1145} y={LY2 - 100} start={S(0, 0.6)} size={48}>≈ 0.618</Tag>
        <Tag x={475} y={LY2 - 100} start={S(0, 0.7)} size={48}>≈ −1.618</Tag>
      </Win>
      <Win from={S(1, 0.4)} to={INF}>
        <Tag x={1190} y={LY2 - 95} start={S(1, 0.4)} size={64}>p</Tag>
        <Tag x={430} y={LY2 - 95} start={S(1, 0.55)} size={64}>q</Tag>
      </Win>
    </>
  );
};

// ---------- solution 1: the sum ----------
const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const X0 = 100;
  const slide = ease(f, S(3, 0.05), 24);
  const lerp = (a: number, b: number) => a + (b - a) * slide;
  const old = S(3, 0.05);
  return (
    <>
      <Win from={0} to={old}>
        <E x={X0} y={130} tex={T`2^2+(-1)^2=4+1=5`} start={S(0, 0.1)} size={68} />
        <E x={X0} y={255} tex={T`(p+q)^2=p^2+q^2+2pq`} start={S(1, 0.15)} size={68} />
        <E x={X0} y={380} stages={[[S(2, 0.05), T`1=p^2+q^2-2`]]} size={68} />
        <E x={X0 + 760} y={375} tex={T`(-1)^2=1`} start={S(2, 0.15)} size={54} color={MUT} />
        <E x={X0 + 760} y={450} tex={T`2(-1)=-2`} start={S(2, 0.25)} size={54} color={MUT} />
        <E x={X0} y={520} tex={T`p^2+q^2=3`} start={S(2, 0.55)} size={68} color={VIO} />
      </Win>
      <Chip x={lerp(1500, 740)} y={lerp(135, 395)} start={S(0, 0.88)} color={AMB} size={74} center>5</Chip>
      <Chip x={lerp(1500, 1180)} y={lerp(525, 395)} start={S(2, 0.7)} color={VIO} size={74} center>3</Chip>
      <Win from={old + 14} to={INF}>
        <Label x={960} y={380} start={old + 14} size={80} center color={C.ink}>+</Label>
        <E x={1390} y={375} tex={T`=\;8`} start={S(3, 0.45)} size={84} center />
      </Win>
      <Badge x={960} y={650} r={125} start={S(3, 0.9)} size={80}>D · 8</Badge>
      <Confetti x={960} y={650} start={S(3, 0.9)} seed={7} />
    </>
  );
};

// ---------- solution 2: read the coefficients ----------
const TB = { x0: 1350, y0: 200, w: 125, h: 108 };
const LET = ['a', 'b', 'c', 'd'];
const Sol2Roots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const X0 = 100;
  const r0 = T`x^4+0x^3-4x^2-x+2=0`;
  const stagesR0: Stages = [[S(0, 0.1), r0], [S(1, 0.35), T`x^4+0x^3-4x^2-x+2`], [S(2, 0.25), T`x^4+${PUR('0x^3')}-4x^2-x+2`], [S(4, 0.25), T`x^4+0x^3${PUR('{}-4x^2')}-x+2`]];
  const pairs = ['ab', 'ac', 'ad', 'bc', 'bd', 'cd'];
  const pairStages: Stages = pairs.map((_, k) => [S(4, 0.08 + k * 0.1), `${pairs.slice(0, k + 1).join('+')}${k === 5 ? '=-4' : ''}`] as [number, string]);
  pairStages[5] = [S(4, 0.08 + 5 * 0.1), `${pairs.join('+')}=-4`];
  const out = S(6, 0);
  return (
    <>
      <Win from={0} to={out}>
        <E x={X0} y={125} stages={stagesR0} size={62} />
        <E x={X0} y={225} tex={T`=(x-a)(x-b)(x-c)(x-d)`} start={S(1, 0.35)} size={62} />
        <E x={X0} y={325} tex={T`-(a+b+c+d)=0`} start={S(2, 0.5)} size={62} color={VIO} />
        <E x={X0} y={415} tex={T`a+b+c+d=0`} start={S(3, 0.3)} size={62} />
        <E x={X0} y={510} stages={pairStages} size={62} color={VIO} />
      </Win>
      <Win from={S(5, 0)} to={INF}>
        <E x={X0} y={640} tex={T`(a+b+c+d)^2=(${GRE('a^2+b^2+c^2+d^2')})`} start={S(5, 0.1)} size={58} />
        <E x={X0 + 120} y={730} tex={T`+\,2(${PUR('ab+ac+ad+bc+bd+cd')})`} start={S(5, 0.25)} size={58} />
        {LET.map((l, i) => (
          <React.Fragment key={l}>
            <Label x={TB.x0 + i * TB.w + TB.w / 2} y={TB.y0 - 62} start={S(5, 0.08)} size={48} color={MUT} center>{l}</Label>
            <Label x={TB.x0 - 36} y={TB.y0 + i * TB.h + 32} start={S(5, 0.08)} size={48} color={MUT} center>{l}</Label>
          </React.Fragment>
        ))}
        {LET.flatMap((r, i) => LET.map((c, j) => {
          const diag = i === j;
          const st = diag ? S(5, 0.3 + i * 0.05) : S(5, 0.5 + ((Math.min(i, j) * 4 + Math.max(i, j)) % 12) * 0.03);
          const p = f < st ? 0 : pop(f, st);
          if (p <= 0) return null;
          const col = diag ? GRN : VIO;
          const txt = diag ? `${r}^2` : (i < j ? `${r}${c}` : `${c}${r}`);
          return (
            <div key={`${i}${j}`} style={{ position: 'absolute', left: TB.x0 + j * TB.w + 4, top: TB.y0 + i * TB.h + 4, width: TB.w - 8, height: TB.h - 8, boxSizing: 'border-box', borderRadius: 16, background: diag ? 'rgba(12,194,129,0.16)' : 'rgba(123,97,255,0.12)', border: `4px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})` }}>
              <Tex tex={txt} size={56} color={col} />
            </div>
          );
        }))}
      </Win>
      <Win from={out} to={INF}>
        <E x={X0} y={140} tex={T`0=(${GRE('a^2+b^2+c^2+d^2')})+2(-4)`} start={S(6, 0.1)} size={62} />
        <E x={X0} y={255} tex={T`a^2+b^2+c^2+d^2=8`} start={S(6, 0.5)} size={68} color={OK} />
      </Win>
      <Badge x={960} y={470} r={100} start={S(6, 0.88)} size={96}>8</Badge>
    </>
  );
};

// ---------- solution 2: are they real? ----------
const Sol2Real: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const cols = [480, 780, 1080, 1380, 1680];
  const xs = ['-2', '-3/2', '0', '1', '3'];
  const vs = ['4', '-7/16', '2', '-2', '44'];
  const pos = [true, false, true, false, true];
  const sh = (i: number) => S(1, 0.08 + i * 0.08);
  return (
    <>
      <Win from={0} to={S(1, 0)}>
        {LET.map((l, i) => (
          <Chip key={l} x={640 + i * 213} y={230} start={S(0, 0.05 + i * 0.08)} color={GRN} size={84} center><Tex tex={l} size={88} color="#fff" /></Chip>
        ))}
        <div style={{ position: 'absolute', left: 960, top: 450, transform: `translateX(-50%) rotate(-6deg) scale(${f < S(0, 0.5) ? 0 : pop(f, S(0, 0.5))})`, border: `9px solid ${VIO}`, borderRadius: 26, padding: '4px 44px', fontSize: 120, fontWeight: 900, color: VIO, background: '#fff' }}>real?</div>
      </Win>
      <Win from={S(1, 0)} to={INF}>
        <E x={960} y={100} tex={T`x^4-4x^2-x+2`} start={S(1, 0.0)} size={64} center />
        <Label x={190} y={225} start={sh(0)} size={50} color={MUT} center>x</Label>
        <Label x={190} y={340} start={sh(0)} size={50} color={MUT} center>value</Label>
        {cols.map((c, i) => (
          <React.Fragment key={i}>
            <E x={c} y={210} tex={xs[i]} start={sh(i)} size={64} center />
            <E x={c} y={325} tex={vs[i]} start={sh(i) + 4} size={64} center color={pos[i] ? OK : RED} />
            <Chip x={c} y={435} start={sh(i) + 8} color={pos[i] ? OK : RED} size={64} center>{pos[i] ? '+' : '−'}</Chip>
            {i < 4 && (
              <>
                <Chip x={(c + cols[i + 1]) / 2} y={555} start={S(1, 0.52 + i * 0.1)} color={AMB} size={60} center>{i + 1}</Chip>
              </>
            )}
          </React.Fragment>
        ))}
        <Label x={190} y={575} start={S(1, 0.52)} size={46} color={AMB} center>flips</Label>
        <Win from={S(2, 0.3)} to={S(3, 0.3)}><Chip x={960} y={725} start={S(2, 0.3)} color={OK} soft size={54} center>4 flips, 4 real roots</Chip></Win>
      </Win>
      <Chip x={960} y={725} start={S(3, 0.35)} color={VIO} size={54} center>need only the squares? use this</Chip>
    </>
  );
};

// ---------- traps ----------
const LY3 = 270;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const pulse = (a: number) => 0.5 + 0.5 * Math.sin(((f - a) / 30) * Math.PI * 2);
  const inL0 = f < S(1, 0);
  const inL1 = f >= S(1, 0) && f < S(2, 0);
  const orgOp = inL0 ? 1 : inL1 ? 0.28 + 0.72 * (ease(f, S(1, 0.55), 6) * (0.4 + 0.6 * pulse(S(1, 0.55)))) : 1;
  const purOp = inL0 ? 0.25 + 0.75 * (ease(f, S(0, 0.55), 6) * (0.4 + 0.6 * pulse(S(0, 0.55)))) : 1;
  const head = (letter: string, n: string, st: number) => <Chip x={110} y={405} start={st} color={RED} size={62}>Choice {letter}: {n}</Chip>;
  return (
    <>
      <Ov>
        <NumLine y={LY3} ticks={false} />
        <Loop x={NX(-1)} y={LY3} start={-20} op={orgOp} />
        <Loop x={NX(2)} y={LY3} start={-20} op={orgOp} />
        <NDot y={LY3} x={NX(-1)} color={AMB} start={-20} op={orgOp} />
        <NDot y={LY3} x={NX(2)} color={AMB} start={-20} op={orgOp} />
        <NDot y={LY3} x={1145} color={VIO} start={-20} r={19} op={purOp} />
        <NDot y={LY3} x={475} color={VIO} start={-20} r={19} op={purOp} />
      </Ov>
      <Tag x={1145} y={LY3 - 95} start={-20} size={52}>p</Tag>
      <Tag x={475} y={LY3 - 95} start={-20} size={52}>q</Tag>
      <Win from={0} to={S(1, 0)}>
        {[475, 1145].map((x) => <Tag key={x} x={x} y={LY3 + 40} start={S(0, 0.55)} size={52}>missed</Tag>)}
        {head('B', '5', S(0, 0.05))}
        <E x={110} y={520} tex={T`4+1=5`} start={S(0, 0.4)} size={84} color={RED} />
        <Label x={110} y={650} start={S(0, 0.7)} size={52} color={MUT}>only the stay-puts</Label>
      </Win>
      <Win from={S(1, 0)} to={S(2, 0)}>
        {[NX(-1), NX(2)].map((x) => <Tag key={x} x={x} y={LY3 + 40} start={S(1, 0.55)} color={AMB} size={52}>missed</Tag>)}
        {head('A', '3', S(1, 0.05))}
        <E x={110} y={520} tex={T`p^2+q^2=3`} start={S(1, 0.3)} size={84} color={RED} />
        <Label x={110} y={650} start={S(1, 0.7)} size={52} color={MUT}>only the swapping pair</Label>
      </Win>
      <Win from={S(2, 0)} to={S(4, 0)}>
        {head('C', '6', S(2, 0.05))}
        <E x={110} y={520} stages={[[S(2, 0.2), T`5+1=6`], [S(2, 0.62), T`5+(p+q)^2=5+1=6`]]} size={84} color={RED} />
      </Win>
      <Win from={S(3, 0)} to={S(4, 0)}>
        <E x={110} y={640} tex={T`(p+q)^2=1`} start={S(3, 0.1)} size={72} />
        <Chip x={640} y={645} start={S(3, 0.35)} color={RED} size={64}>≠</Chip>
        <E x={780} y={640} tex={T`p^2+q^2=3`} start={S(3, 0.5)} size={72} color={VIO} />
      </Win>
      <Win from={S(4, 0)} to={INF}>
        {head('E', '10', S(4, 0.03))}
        <E x={110} y={520} tex={T`5+5=10`} start={S(4, 0.1)} size={84} color={RED} />
        <Strike x={100} y={575} w={490} start={S(4, 0.45)} />
        <E x={110} y={640} tex={T`5+3=8`} start={S(4, 0.62)} size={84} color={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const GX = T`g(x)=x^2-6`;
const GGX = T`g(g(x))=x`;
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card />
      <E x={960} y={190} tex={GX} start={S(0, 0.15)} size={100} center />
      <E x={960} y={400} tex={GGX} start={S(1, 0.1)} size={100} center />
      <Label x={960} y={600} start={S(1, 0.5)} size={56} center>sum of the squares of all real solutions = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={650} y={190} tex={GX} start={-30} size={84} center />
    <E x={650} y={370} tex={GGX} start={-30} size={84} center />
    <Label x={650} y={540} start={-30} size={48} center>sum of the squares of all</Label>
    <Label x={650} y={600} start={-30} size={48} center>real solutions = ?</Label>
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const X0 = 100;
  return (
    <>
      <E x={X0} y={130} tex={T`x^2-x-6=(x-3)(x+2)=0`} start={S(0, 0.15)} size={64} />
      <Chip x={1250} y={125} start={S(0, 0.6)} color={AMB} size={54}><Tex tex="x=3" size={58} color="#fff" /></Chip>
      <Chip x={1510} y={125} start={S(0, 0.8)} color={AMB} size={54}><Tex tex="x=-2" size={58} color="#fff" /></Chip>
      <E x={X0} y={245} tex={T`3^2+(-2)^2=9+4=13`} start={S(1, 0.15)} size={64} />
      <Chip x={1380} y={255} start={S(1, 0.7)} color={AMB} size={74}>13</Chip>
      <E x={X0} y={360} stages={[[S(2, 0.1), T`(x^2-6)^2-6-x=0`], [S(2, 0.55), T`x^4-12x^2-x+30=0`]]} size={64} />
      <E x={X0} y={475} tex={T`(${ORG('x^2-x-6')})(${PUR('x^2+x-5')})=0`} start={S(3, 0.3)} size={64} />
      <E x={X0} y={590} tex={T`p+q=-1,\quad pq=-5`} start={S(4, 0.1)} size={64} />
      <E x={960} y={562} tex={T`x=\dfrac{-1\pm\sqrt{21}}{2}`} start={S(4, 0.45)} size={56} />
      <Chip x={1425} y={595} start={S(4, 0.7)} color={OK} soft size={48}>real</Chip>
      <E x={X0} y={715} tex={T`(-1)^2-2(-5)=1+10=11`} start={S(5, 0.1)} size={64} />
      <Chip x={1680} y={255} start={S(5, 0.7)} color={VIO} size={74}>11</Chip>
      <Label x={1600} y={250} start={S(6, 0.15)} size={80} center>+</Label>
      <E x={1530} y={390} tex={T`13+11=24`} start={S(6, 0.2)} size={76} center />
      <Badge x={1740} y={660} r={115} start={S(6, 0.88)} size={96}>24</Badge>
      <Confetti x={1740} y={660} start={S(6, 0.88)} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(1, 0)}>
        <MBox x={BX1} start={-20} />
        <MBox x={BX2} start={-20} />
        <MA k={0} start={-20} color={AMB} />
        <MA k={1} start={-20} color={AMB} />
        <MA k={2} start={-20} color={AMB} />
        <MA k={3} start={-20} color={AMB} />
        <Slot i={0} start={S(0, 0.2)} color={AMB}>{Q('x')}</Slot>
        <Slot i={1} start={S(0, 0.45)} color={AMB}>{Q('x')}</Slot>
        <Slot i={2} start={S(0, 0.7)} color={AMB}>{Q('x')}</Slot>
        <Chip x={960} y={640} start={S(0, 0.6)} color={AMB} size={60} center>stays put</Chip>
      </Win>
      <Win from={S(1, 0)} to={INF}>
        <Chip x={960} y={150} start={S(1, 0.1)} color={AMB} size={60} center>1 · find the stay-puts</Chip>
        <Arrow x1={960} y1={265} x2={960} y2={325} start={S(1, 0.3)} />
        <Chip x={960} y={340} start={S(1, 0.4)} color={VIO} size={60} center>2 · take out their factor</Chip>
        <Arrow x1={960} y1={455} x2={960} y2={515} start={S(1, 0.6)} />
        <Chip x={960} y={530} start={S(1, 0.7)} color={GRN} size={60} center>3 · solve what's left</Chip>
      </Win>
      <SignOff start={S(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-stay': Sol1Stay,
  'sol1-factor': Sol1Factor,
  'sol1-swap': Sol1Swap,
  'sol1-sum': Sol1Sum,
  'sol2-roots': Sol2Roots,
  'sol2-real': Sol2Real,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): f(x) = x^2 - 2 over "x -> f -> f -> x" with a curved arrow back. Never 8, a solution, the number line or the choices.
export const Thumb: React.FC = () => {
  const box = (x: number) => (
    <g>
      <rect x={x - 62} y={95} width={124} height={100} rx={22} fill={GRN} />
      <text x={x} y={171} fontSize={80} fontWeight={900} fontStyle="italic" fill="#fff" textAnchor="middle" fontFamily="Nunito, sans-serif">f</text>
    </g>
  );
  const arr = (x1: number, x2: number) => (
    <g stroke={MUT} strokeWidth={8} strokeLinecap="round" fill="none">
      <line x1={x1} y1={145} x2={x2} y2={145} />
      <polyline points={headPts(x2, 145, 0, 22)} />
    </g>
  );
  const xl = (x: number) => <text x={x} y={170} fontSize={84} fontWeight={900} fontStyle="italic" fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif">x</text>;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&rsquo;s <span style={{ color: RED }}>5</span>?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <Tex tex={FXX} size={68} />
        <svg width={620} height={360} viewBox="0 0 620 360">
          {xl(50)}{arr(88, 142)}{box(210)}{arr(278, 332)}{box(400)}{arr(468, 520)}{xl(570)}
          <path d="M570 215 C570 355 50 355 50 215" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <polyline points={headPts(50, 215, -Math.PI / 2, 34)} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </ThumbFrame>
  );
};
void Sequence;
void Audio;
void Pc;
void PcRow;
void cyTop;
