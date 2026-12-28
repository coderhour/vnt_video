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
import WORDS from './words.json';

export const SLUG = '2026-12-28-twice-through-the-machine';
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


type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when the phrase isn't there. skip = word of the phrase, nth = which match. */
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
/** Scene helper: w(i, phrase, skip?, off?, nth?) = frame of that spoken phrase. */
const mk = (s: Scene) => (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);

// ---------- shared figures ----------
const FXX = T`f(x)=x^2-5x+7`;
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
const RULE = T`x^2-5x+7`;
const MARK = '#f6f7fb';
const HX = (v: number) => 360 + 240 * v;
const NumLine: React.FC<{ y: number; ticks?: boolean }> = ({ y, ticks = true }) => (
  <g>
    <line x1={HX(-0.4)} x2={HX(5.4)} y1={y} y2={y} stroke="#b9bfcc" strokeWidth={8} strokeLinecap="round" />
    {ticks && [0, 1, 2, 3, 4, 5].map((v) => (
      <g key={v}>
        <line x1={HX(v)} x2={HX(v)} y1={y - 12} y2={y + 12} stroke="#333" strokeWidth={5} />
        <text x={HX(v)} y={y + 60} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif" stroke={MARK} strokeWidth={14} paintOrder="stroke">{v}</text>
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
/** Purple half-ellipse between 1 (x 600) and 3 (x 1080): upper runs 1 to 3, lower 3 to 1 (below the tick labels). */
const Swap: React.FC<{ y: number; upper: boolean; start: number }> = ({ y, upper, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 26);
  if (p <= 0) return null;
  const d = upper ? `M${HX(1)} ${y - 18} A240 210 0 0 1 ${HX(3)} ${y - 18}` : `M${HX(3)} ${y + 78} A240 150 0 0 1 ${HX(1)} ${y + 78}`;
  const hx = upper ? HX(3) : HX(1), hy = upper ? y - 18 : y + 78, a = upper ? Math.PI / 2 : -Math.PI / 2;
  return (
    <g stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.93 && <polyline points={headPts(hx, hy, a, 28)} />}
    </g>
  );
};
const ORG_DOTS = [HX(3 - Math.SQRT2), HX(3 + Math.SQRT2)]; // the stay-puts 3 -/+ root 2 on the home line
const HomeRoots: React.FC<{ y: number; start: number; op?: number }> = ({ y, start, op = 1 }) => (
  <>
    {ORG_DOTS.map((x, k) => <Loop key={k} x={x} y={y} start={start + 8 * k} op={op} />)}
    {ORG_DOTS.map((x, k) => <NDot key={k} x={x} y={y} color={AMB} start={start + 8 * k - 8} op={op} />)}
  </>
);

// ---------- choices / question cards ----------
const CH = ['4', '6', '8', '10', '12'];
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
  const w = mk(scene);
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
      <E x={BX1} y={265} tex={RULE} start={-10} size={60} center />
      <E x={BX2} y={265} tex={RULE} start={-10} size={60} center />
      <Label x={BX1} y={535} start={S(0, 0.2)} size={50} color={MUT} center>trip 1</Label>
      <Label x={BX2} y={535} start={w(0, 'twice', 0, -14)} size={50} color={MUT} center>trip 2</Label>
      <div style={{ position: 'absolute', left: dx - 24, top: MY - 24, width: 48, height: 48, borderRadius: '50%', background: VIO, border: '5px solid #fff', boxShadow: '0 4px 14px rgba(123,97,255,0.45)', opacity: dop }} />
      <Ov>
        {f >= w(1, 'land') && (() => {
          const p = ease(f, w(1, 'land'), 40);
          return (
            <g stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1480 520 C1480 800 440 800 440 505" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {p > 0.95 && <polyline points={headPts(440, 505, -Math.PI / 2, 30)} />}
            </g>
          );
        })()}
      </Ov>
      <House x={440} y={280} start={w(1, 'started')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const h0 = ease(f, w(0, 'let'), 14);
  const h1 = ease(f, w(1, 'sum'), 14);
  const h2 = ease(f, w(1, 'f of f'), 14);
  const hs = [w(2, 'four'), w(2, 'six'), w(2, 'eight'), w(2, 'ten'), w(2, 'twelve')];
  return (
    <>
      <Card />
      <div style={{ position: 'absolute', left: 960, top: 160, transform: 'translateX(-50%)' }}>
        <div style={{ borderRadius: 22, padding: '2px 34px', background: `rgba(123,97,255,${0.12 * h0})`, border: `5px solid rgba(123,97,255,${h0})`, ...fadeUp(f, -8, 8) }}>
          <Tex tex={FXX} size={88} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 335, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, ...fadeUp(f, -6, 8) }}>
        What is the <span style={{ borderRadius: 16, padding: '0 14px', background: `rgba(123,97,255,${0.14 * h1})`, border: `4px solid rgba(123,97,255,${h1})`, color: h1 > 0.5 ? VIO : C.ink }}>sum of all real numbers</span> <Tex tex="x" size={60} /> with
      </div>
      <div style={{ position: 'absolute', left: 960, top: 440, transform: 'translateX(-50%)' }}>
        <div style={{ borderRadius: 22, padding: '2px 34px', background: `rgba(123,97,255,${0.12 * h2})`, border: `5px solid rgba(123,97,255,${h2})`, ...fadeUp(f, -4, 8) }}>
          <Tex tex={FFX} size={92} />
        </div>
      </div>
      <ChoiceRow cx={960} y={650} show={(i) => -10 + i} hl={(i) => hs[i]} size={68} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const cx = w(1, 'we want');
  return (
    <>
      <E x={960} y={130} tex={T`${FXX},\quad ${FFX}`} start={-30} size={64} center />
      <ChoiceRow cx={960} y={232} show={() => -30} size={52} />
      <MBox x={BX1} start={-20} />
      <MBox x={BX2} start={-20} />
      {[0, 1, 2, 3].map((k) => <MA key={k} k={k} start={-20} />)}
      <Win from={0} to={cx}>
        <Slot i={0} start={w(0, 'five')} color={GRN}>5</Slot>
        <Slot i={1} start={w(0, 'seven')} color={GRN}>7</Slot>
        <Slot i={2} start={w(0, 'twenty-one')} color={GRN}>21</Slot>
        <E x={600} y={520} tex={T`5^2-5\cdot5+7=7`} start={w(0, 'seven')} size={56} center />
        <E x={1250} y={520} tex={T`7^2-5\cdot7+7=21`} start={w(0, 'twenty-one')} size={56} center />
        <MarkDisc x={1600} y={430} ok={false} start={w(1, 'five')} />
        <Chip x={960} y={680} start={w(1, 'five')} color={RED} size={60} center><Tex tex={T`21\ne5`} size={64} color="#fff" /></Chip>
      </Win>
      <Win from={cx} to={INF}>
        <Slot i={0} start={cx} color={VIO}>{Q('x')}</Slot>
        <Slot i={1} start={cx} color={MUT}>?</Slot>
        <Slot i={2} start={cx} color={VIO}>{Q('x')}</Slot>
        <Chip x={960} y={630} start={w(1, 'every')} color={VIO} soft size={52} center>find every <Tex tex="x" size={54} /></Chip>
        <Arrow x1={1170} y1={677} x2={1400} y2={677} start={w(2, 'add')} />
        <Chip x={1560} y={630} start={w(2, 'add')} color={VIO} soft size={52} center>add</Chip>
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
    <Label x={650} y={285} start={-30} size={48} center>sum of all real numbers x with</Label>
    <E x={650} y={375} tex={FFX} start={-30} size={80} center />
    <ChoiceRow cx={650} y={590} show={() => -30} size={52} gap={12} />
  </Pause>
);

// ---------- solution 1: the stay-puts ----------
const LY = 480;
const Sol1Stay: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(2, 0)}>
        <MBox x={BX1} start={-20} />
        <MA k={0} start={-20} />
        <MA k={1} start={-20} />
        <Slot i={0} start={w(0, 'which')}>{Q('x')}</Slot>
        <Slot i={1} start={w(0, 'don\'t')} end={w(1, 'x')} color={VIO}>?</Slot>
        <Chip x={960} y={640} start={w(0, 'move')} end={S(1, 0)} color={VIO} soft size={58} center>same number out?</Chip>
        <MBox x={BX2} start={w(1, 'second')} />
        <MA k={2} start={w(1, 'second')} color={AMB} />
        <MA k={3} start={w(1, 'leaves it')} color={AMB} />
        <Slot i={1} start={w(1, 'x')} color={AMB}>{Q('x')}</Slot>
        <Slot i={2} start={w(1, 'leaves it')} color={AMB}>{Q('x')}</Slot>
        <Chip x={960} y={640} start={w(1, 'free')} color={OK} size={60} center>free solution</Chip>
      </Win>
      <Win from={S(2, 0)} to={S(5, 0)}>
        <E x={960} y={110} stages={[[w(2, 'x squared'), T`x^2-5x+7`], [w(2, 'equals'), T`x^2-5x+7=x`]]} size={72} center />
        <E x={960} y={215} stages={[[w(3, 'move'), T`x^2-5x+7-x=0`], [w(3, 'six'), T`x^2-6x+7=0`]]} size={72} center />
        <E x={960} y={320} stages={[[w(4, 'nine'), T`x^2-6x+9-2=0`]]} size={72} center />
        <E x={960} y={425} tex={T`(x-3)^2=2`} start={w(4, 'x minus')} size={72} center />
      </Win>
      <Win from={S(5, 0)} to={INF}>
        <E x={960} y={110} tex={T`x-3=\pm\sqrt2`} start={w(5, 'x is')} size={72} center />
        <Chip x={700} y={205} start={w(5, 'three plus root two')} end={w(6, 'add')} color={AMB} size={60} center><Tex tex={T`3+\sqrt2`} size={64} color="#fff" /></Chip>
        <Chip x={1220} y={205} start={w(5, 'three minus root two')} end={w(6, 'add')} color={AMB} size={60} center><Tex tex={T`3-\sqrt2`} size={64} color="#fff" /></Chip>
        <E x={960} y={205} stages={[[w(6, 'add'), T`(3+\sqrt2)+(3-\sqrt2)`], [w(6, 'cancel'), T`(3\textcolor{#ef4343}{\cancel{+\sqrt2}})+(3\textcolor{#ef4343}{\cancel{-\sqrt2}})`], [w(6, 'three plus three'), T`(3+\sqrt2)+(3-\sqrt2)=3+3=6`]]} size={68} center />
        <Chip x={960} y={LY + 180} start={w(6, 'six')} color={AMB} size={60} center>stay-puts: 6</Chip>
        <Ov>
          <NumLine y={LY + 60} />
          <HomeRoots y={LY + 60} start={w(5, 'those')} />
        </Ov>
        <Label x={ORG_DOTS[0]} y={LY - 120} start={w(5, 'those')} size={52} color={AMB} center>{Q(T`3-\sqrt2`, 56)}</Label>
        <Label x={ORG_DOTS[1]} y={LY - 120} start={w(5, 'those')} size={52} color={AMB} center>{Q(T`3+\sqrt2`, 56)}</Label>
      </Win>
      <Win from={S(5, 0)} to={INF}>
        <Label x={960} y={LY + 190} start={w(5, 'stay-puts')} end={w(6, 'six')} size={52} color={AMB} center>they stay put</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: factor ----------
const Sol1Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const X0 = 60;
  const P4 = T`x^4-10x^3+34x^2-46x+21`;
  const fac = ORG;
  return (
    <>
      <E x={X0} y={110} tex={T`(${GRE('x^2-5x+7')})^2-5(${GRE('x^2-5x+7')})+7=x`} start={w(0, 'all of')} size={68} />
      <Label x={X0 + 1500} y={116} start={w(0, 'goes back')} size={48} color={GRN}>trip 1 inside</Label>
      <E x={X0} y={200} tex={T`(x^4-10x^3+39x^2-70x+49)-5x^2+25x-35+7-x=0`} start={w(1, 'expand')} size={56} />
      <E x={X0} y={295} stages={[
        [w(1, 'fourth'), T`x^4`], [w(1, 'ten'), T`x^4-10x^3`], [w(1, 'thirty-four'), T`x^4-10x^3+34x^2`],
        [w(2, 'forty-six'), T`x^4-10x^3+34x^2-46x`], [w(2, 'twenty-one'), `${P4}`], [w(2, 'equals'), `${P4}=0`],
      ]} size={68} />
      <E x={X0} y={395} stages={[
        [w(3, 'x squared'), `${fac('(x^2')}`], [w(3, 'six'), `${fac('(x^2-6x')}`], [w(3, 'seven'), `${fac('(x^2-6x+7)')}(\\;?\\;)=0`],
        [w(4, 'x squared'), `${fac('(x^2-6x+7)')}(x^2+\\square x+\\square)=0`], [w(4, 'three'), `${fac('(x^2-6x+7)')}(x^2+\\square x+3)=0`],
        [w(5, 'four', 0, 0), `${fac('(x^2-6x+7)')}(x^2${PUR('-4x')}+3)=0`],
      ]} size={68} />
      <Win from={w(4, 'twenty-one')} to={w(5, 'the')}>
        <Ov>
          <path d="M480 475 Q735 560 990 475" fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, w(4, 'twenty-one'), 24)} />
        </Ov>
        <Chip x={735} y={530} start={w(4, 'twenty-one')} color={AMB} soft size={50} center><Tex tex={T`7\cdot\square=21`} size={54} /></Chip>
      </Win>
      <Win from={w(4, 'three')} to={w(5, 'the')}>
        <Chip x={735} y={530} start={w(4, 'three')} color={AMB} soft size={50} center><Tex tex={T`7\cdot3=21`} size={54} /></Chip>
      </Win>
      <E x={X0} y={515} tex={T`(-6x)\cdot x^2=-6x^3`} start={w(5, 'six')} size={60} />
      <E x={X0} y={600} stages={[[w(5, 'ten'), T`-6x^3+\square\cdot x^3=-10x^3`], [w(5, 'four'), T`-6x^3-4x^3=-10x^3`]]} size={60} />
      <E x={X0 + 780} y={515} tex={T`x^2\cdot(-4x)=-4x^3`} start={w(5, 'four')} size={60} />
      <E x={X0} y={715} stages={[[w(6, 'x squared'), T`${ORG('(x^2-6x+7)')}(x^2`], [w(6, 'four'), T`${ORG('(x^2-6x+7)')}(x^2-4x`], [w(6, 'three'), T`${ORG('(x^2-6x+7)')}${PUR('(x^2-4x+3)')}=0`]]} size={80} />
    </>
  );
};

// ---------- solution 1: the swapping pair ----------
const LYS = 480;
const Sol1Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const a1 = w(1, 'three'), a2 = w(2, 'one');
  const beat = (t0: number) => interpolate(f, [t0, t0 + 14, t0 + 40], [0, 1, 0], clamp);
  const halo = (x: number, t0: number) => {
    const p = ease(f, t0, 30);
    return p > 0 && p < 1 ? <circle cx={x} cy={LYS} r={20 + 60 * p} fill="none" stroke={VIO} strokeWidth={8} opacity={1 - p} /> : null;
  };
  // the aha: a dot rides 1 -> 3 over the top arc, then 3 -> 1 under the line
  const g1 = w(3, 'swap'), g2 = w(3, 'swap back');
  const t1 = clamp01((f - g1) / 40), t2 = clamp01((f - g2) / 40);
  const ride = f >= g1 && f < g2 + 44;
  const th = f < g2 ? Math.PI * t1 : Math.PI * t2;
  const rx = f < g2 ? HX(2) - 240 * Math.cos(th) : HX(2) + 240 * Math.cos(th);
  const ry = f < g2 ? LYS - 18 - 210 * Math.sin(th) : LYS + 78 + 150 * Math.sin(th);
  return (
    <>
      <E x={110} y={115} stages={[[w(0, 'that'), T`x^2-4x+3`], [w(0, 'one'), T`x^2-4x+3=(x-1)`], [w(0, 'three'), T`x^2-4x+3=(x-1)(x-3)`], [w(0, 'so'), T`x^2-4x+3=(x-1)(x-3)=0`]]} size={64} />
      <Chip x={1270} y={110} start={w(0, 'is one', 1)} color={VIO} size={56}>1</Chip>
      <Chip x={1410} y={110} start={w(0, 'or three', 1)} color={VIO} size={56}>3</Chip>
      <E x={1150} y={585} stages={[[w(1, 'one'), T`f(1)`], [w(1, 'one minus'), T`f(1)=1-5+7`], [w(1, 'three'), T`f(1)=1-5+7=3`]]} size={60} />
      <E x={1150} y={675} stages={[[w(2, 'three'), T`f(3)`], [w(2, 'nine'), T`f(3)=9-15+7`], [w(2, 'one'), T`f(3)=9-15+7=1`]]} size={60} />
      <Ov>
        <NumLine y={LYS} />
        <line x1={ORG_DOTS[0]} x2={ORG_DOTS[0]} y1={LYS + 14} y2={LYS + 255} stroke="#b9bfcc" strokeWidth={4} />
        <HomeRoots y={LYS} start={-20} />
        <NDot y={LYS} x={HX(3)} color={VIO} start={w(0, 'or three', 1)} r={19} beat={beat(a1 + 26)} />
        <NDot y={LYS} x={HX(1)} color={VIO} start={w(0, 'is one', 1)} r={19} beat={beat(a2 + 26)} />
        <Swap y={LYS} upper start={a1} />
        <Swap y={LYS} upper={false} start={a2} />
        {halo(HX(3), a1 + 24)}
        {halo(HX(1), a2 + 24)}
        {ride && <circle cx={rx} cy={ry} r={26} fill={VIO} stroke="#fff" strokeWidth={6} />}
      </Ov>
      <Label x={ORG_DOTS[0]} y={LYS + 258} start={w(0, 'that')} size={52} color={AMB} center>{Q(T`3-\sqrt2`, 56)}</Label>
      <Label x={ORG_DOTS[1]} y={LYS - 195} start={w(0, 'that')} size={52} color={AMB} center>{Q(T`3+\sqrt2`, 56)}</Label>
      <Chip x={330} y={620} start={w(3, 'places')} color={VIO} size={52} center>they swap!</Chip>
    </>
  );
};

// ---------- solution 1: the sum ----------
const LYM = 560;
const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const slide = ease(f, w(2, 'six'), 24);
  const lerp = (a: number, b: number) => a + (b - a) * slide;
  const fourSaid = w(1, 'four'), sixSaid = w(2, 'six');
  const pTex = f < fourSaid ? T`1+3` : f < sixSaid ? T`1+3=4` : T`4`;
  const end = lineEnd(scene, 2);
  return (
    <>
      <Ov>
        <NumLine y={LYM} />
        <HomeRoots y={LYM} start={-20} />
        <NDot y={LYM} x={HX(3)} color={VIO} start={-20} r={19} />
        <NDot y={LYM} x={HX(1)} color={VIO} start={-20} r={19} />
        <Swap y={LYM} upper start={-20} />
        <Swap y={LYM} upper={false} start={-20} />
      </Ov>
      <Chip x={960} y={120} start={w(0, 'four')} end={w(1, 'the')} color={VIO} soft size={64} center>4 different numbers</Chip>
      <Chip x={lerp(560, 700)} y={120} start={w(1, 'six')} color={AMB} size={74} center><Tex tex="6" size={78} color="#fff" /></Chip>
      <Chip x={lerp(1250, 880)} y={120} start={w(1, 'one')} color={VIO} size={74} center><Tex tex={pTex} size={78} color="#fff" /></Chip>
      <Label x={790} y={124} start={w(2, 'plus')} size={80} center>+</Label>
      <E x={960} y={118} tex={T`=\;10`} start={w(2, 'ten')} size={84} />
      <Badge x={1640} y={300} r={115} start={end} size={62}>D · 10</Badge>
      <Confetti x={1640} y={300} start={end} seed={7} />
    </>
  );
};

// ---------- solution 2: read the coefficients ----------
const LET = ['a', 'b', 'c', 'd'];
const Sol2Roots: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const X0 = 100;
  const P4 = T`x^4-10x^3+34x^2-46x+21`;
  const BIG = T`(x^2-5x+7)^2`;
  const REST = T`-5(x^2-5x+7)+7-x`;
  const DIM = (s: string) => T`\textcolor{#aab0bf}{${s}}`;
  return (
    <>
      <E x={X0} y={130} stages={[[w(0, 'fourth'), `${P4}=0`], [w(2, 'x cubed'), T`x^4${PUR('-10x^3')}+34x^2-46x+21=0`]]} size={58} />
      {LET.map((l, i) => <Chip key={l} x={1150 + i * 140} y={125} start={w(1, l)} color={GRN} size={52}><Tex tex={l} size={56} color="#fff" /></Chip>)}
      <E x={X0} y={212} tex={T`(x-a)(x-b)(x-c)(x-d)=0`} start={w(1, 'then')} size={58} />
      <E x={X0} y={290} stages={[[w(2, 'opposite'), T`${PUR('-(a+b+c+d)')}`], [w(3, 'ten'), T`${PUR('-(a+b+c+d)')}=-10`]]} size={58} />
      <E x={X0} y={370} stages={[[w(3, 'add'), T`a+b+c+d`], [w(3, 'ten', 0, 0, 1), T`a+b+c+d=10`]]} size={58} />
      <E x={X0} y={462} stages={[[w(4, 'whole'), T`(x^2-5x+7)^2-5(x^2-5x+7)+7-x`], [w(4, 'big square'), `${GRE(BIG)}${DIM(REST)}`]]} size={58} />
      <Label x={1450} y={467} start={w(4, 'only')} size={50} color={MUT}>no x³ here</Label>
      <E x={X0} y={550} stages={[[w(5, 'x squared'), T`(x^2-5x+7)(x^2-5x+7)`], [w(5, 'five'), T`(${PUR('x^2')}-5x+7)(x^2${PUR('-5x')}+7)`], [w(5, 'twice'), T`(x^2${ORG('-5x')}+7)(${ORG('x^2')}-5x+7)`]]} size={58} />
      <E x={X0} y={636} stages={[[w(5, 'five'), `${PUR('x^2\\cdot(-5x)=-5x^3')}`], [w(5, 'twice'), `${PUR('x^2\\cdot(-5x)=-5x^3')}\\quad ${ORG('(-5x)\\cdot x^2=-5x^3')}`]]} size={58} />
      <E x={X0} y={722} tex={T`-5x^3-5x^3=-10x^3`} start={w(5, 'ten')} size={64} color={OK} />
    </>
  );
};

// ---------- solution 2: are they real? ----------
const Sol2Real: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const cols = [480, 780, 1080, 1380, 1680];
  const xs = ['0', '1.5', '2', '4', '5'];
  const vs = ['21', T`-\dfrac{3}{16}`, '1', '-3', '16'];
  const pos = [true, false, true, false, true];
  const sh = (i: number) => w(1, 'five') + i * 8;
  const flip = (i: number) => w(1, 'flips') + i * 9;
  return (
    <>
      <Win from={0} to={w(1, 'plug')}>
        {LET.map((l, i) => (
          <Chip key={l} x={640 + i * 213} y={230} start={w(0, 'one') + i * 6} color={GRN} size={84} center><Tex tex={l} size={88} color="#fff" /></Chip>
        ))}
        <StampReal start={w(0, 'real')} />
      </Win>
      <Win from={w(1, 'plug')} to={INF}>
        <E x={960} y={122} tex={T`x^4-10x^3+34x^2-46x+21`} start={w(1, 'plug')} size={64} center />
        <Label x={170} y={217} start={sh(0)} size={50} color={MUT} center>x</Label>
        <Label x={170} y={364} start={sh(0)} size={50} color={MUT} center>value</Label>
        {cols.map((c, i) => (
          <React.Fragment key={i}>
            <E x={c} y={208} tex={xs[i]} start={sh(i)} size={64} center />
            <E x={c} y={i === 1 ? 315 : 350} tex={vs[i]} start={sh(i) + 4} size={64} center color={pos[i] ? OK : RED} />
            <Chip x={c} y={510} start={sh(i) + 8} color={pos[i] ? OK : RED} size={64} center>{pos[i] ? '+' : '−'}</Chip>
            {i < 4 && (
              <>
                <Chip x={(c + cols[i + 1]) / 2} y={622} start={flip(i)} end={w(2, 'four')} color={AMB} size={54} center>flip</Chip>
                <Chip x={(c + cols[i + 1]) / 2} y={622} start={w(2, 'four') + i * 7} color={AMB} size={60} center>{i + 1}</Chip>
              </>
            )}
          </React.Fragment>
        ))}
        <Win from={w(2, 'real')} to={w(3, 'pick')}><Chip x={960} y={735} start={w(2, 'real')} color={OK} soft size={54} center>4 flips, 4 real roots</Chip></Win>
      </Win>
      <Chip x={960} y={735} start={w(3, 'pick')} color={VIO} size={54} center>need only the sum? use this</Chip>
    </>
  );
};
const StampReal: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 960, top: 450, transform: `translateX(-50%) rotate(-6deg) scale(${f < start ? 0 : pop(f, start)})`, border: `9px solid ${VIO}`, borderRadius: 26, padding: '4px 44px', fontSize: 120, fontWeight: 900, color: VIO, background: '#fff' }}>real?</div>;
};

// ---------- traps ----------
const LY3 = 270;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mk(scene);
  const pulse = (a: number) => 0.5 + 0.5 * Math.sin(((f - a) / 30) * Math.PI * 2);
  const s1 = w(1, 'choice'), s2 = w(2, 'choice'), s3 = w(3, 'choice');
  const inL0 = f < s1;
  const inL1 = f >= s1 && f < s2;
  const orgOp = inL0 ? 1 : inL1 ? 0.28 + 0.72 * (ease(f, w(1, 'only'), 6) * (0.4 + 0.6 * pulse(w(1, 'only')))) : (f < s3 ? 0.28 + 0.72 * (ease(f, w(2, 'no'), 6) * (0.4 + 0.6 * pulse(w(2, 'no')))) : 1);
  const purOp = inL0 ? 0.25 + 0.75 * (ease(f, w(0, 'misses'), 6) * (0.4 + 0.6 * pulse(w(0, 'misses')))) : 1;
  const head = (letter: string, n: string, st: number) => <Chip x={110} y={405} start={st} color={RED} size={62}>Choice {letter}: {n}</Chip>;
  return (
    <>
      <Ov>
        <NumLine y={LY3} ticks={false} />
        <HomeRoots y={LY3} start={-20} op={orgOp} />
        <NDot y={LY3} x={HX(3)} color={VIO} start={-20} r={19} op={purOp} />
        <NDot y={LY3} x={HX(1)} color={VIO} start={-20} r={19} op={purOp} />
      </Ov>
      <Win from={0} to={s1}>
        {[HX(1), HX(3)].map((x) => <Tag key={x} x={x} y={LY3 + 40} start={w(0, 'misses')} size={52}>missed</Tag>)}
        {head('B', '6', w(0, 'choice'))}
        <E x={110} y={520} tex={T`(3+\sqrt2)+(3-\sqrt2)=6`} start={w(0, 'six')} size={72} color={RED} />
        <Label x={110} y={650} start={w(0, 'only')} size={52} color={MUT} center={false}>only the stay-puts</Label>
      </Win>
      <Win from={s1} to={s2}>
        {ORG_DOTS.map((x) => <Tag key={x} x={x} y={LY3 + 40} start={w(1, 'only')} color={AMB} size={52}>missed</Tag>)}
        {head('A', '4', s1)}
        <E x={110} y={520} tex={T`1+3=4`} start={w(1, 'four')} size={84} color={RED} />
        <Label x={110} y={650} start={w(1, 'swapping')} size={52} color={MUT} center={false}>only the swapping pair</Label>
      </Win>
      <Win from={s2} to={s3}>
        {ORG_DOTS.map((x) => <Tag key={x} x={x} y={LY3 + 40} start={w(2, 'no')} color={AMB} size={52}>missed</Tag>)}
        {head('C', '8', s2)}
        <E x={110} y={520} tex={T`4+4=8`} start={w(2, 'eight')} size={84} color={RED} />
        <Label x={110} y={650} start={w(2, 'twice')} size={52} color={MUT} center={false}>the swapping pair, twice</Label>
      </Win>
      <Win from={s3} to={INF}>
        {head('E', '12', s3)}
        <E x={110} y={520} stages={[[w(3, 'twelve'), T`6+6=12`], [w(3, 'six'), T`6+\textcolor{#ef4343}{\cancel{6}}=12`], [w(3, 'six', 0, 18), T`\textcolor{#21c45d}{6+4=10}`]]} size={84} color={RED} />
        <Label x={110} y={650} start={w(3, 'second')} size={52} color={MUT} center={false}>the second pair is not six</Label>
      </Win>
    </>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = VIO, size = 52, end = INF, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} center>{children}</Label>
);

// ---------- variant ----------
const GX = T`g(x)=x^2-4x+6`;
const GGX = T`g(g(x))=x`;
const Variant: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  return (
    <>
      <Card />
      <E x={960} y={190} stages={[[w(0, 'x squared'), T`g(x)=x^2`], [w(0, 'four'), T`g(x)=x^2-4x`], [w(0, 'six'), GX]]} size={100} center />
      <E x={960} y={400} tex={GGX} start={w(1, 'g of g')} size={100} center />
      <Label x={960} y={600} start={w(1, 'sum')} size={56} center>sum of all real x = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={650} y={190} tex={GX} start={-30} size={84} center />
    <E x={650} y={370} tex={GGX} start={-30} size={84} center />
    <Label x={650} y={540} start={-30} size={48} center>sum of all real x = ?</Label>
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const w = mk(scene);
  const X0 = 100;
  const F2 = T`x^2-3x+3`;
  const GREY = (s: string) => T`\textcolor{#aab0bf}{${s}}`;
  const end4 = lineEnd(scene, 4);
  return (
    <>
      <E x={X0} y={128} tex={T`x^2-4x+6=x`} start={w(0, 'x squared')} size={60} />
      <E x={X0} y={212} stages={[[w(0, 'five'), T`x^2-5x`], [w(0, 'six'), T`x^2-5x+6`], [w(0, 'zero'), T`x^2-5x+6=0`], [w(0, 'two'), T`x^2-5x+6=(x-2)(x-3)=0`]]} size={60} />
      <Chip x={1190} y={212} start={w(0, 'two')} color={AMB} size={54}><Tex tex="2" size={58} color="#fff" /></Chip>
      <Chip x={1330} y={212} start={w(0, 'three')} color={AMB} size={54}><Tex tex="3" size={58} color="#fff" /></Chip>
      <E x={X0} y={296} stages={[[w(1, 'expand'), T`x^4-8x^3+24x^2-33x+18=0`], [w(1, 'fourth'), T`${PUR('x^4')}-8x^3+24x^2-33x+18=0`], [w(1, 'eight'), T`${PUR('x^4-8x^3')}+24x^2-33x+18=0`], [w(1, 'eighteen'), T`${PUR('x^4-8x^3')}+24x^2-33x${PUR('+18')}=0`]]} size={60} />
      <E x={X0} y={380} stages={[
        [w(2, 'stay-put'), T`${ORG('(x^2-5x+6)')}(\;?\;)=0`], [w(2, 'three'), T`${ORG('(x^2-5x+6)')}${PUR('(x^2-3x')}=0`], [w(2, 'three', 0, 0, 1), T`${ORG('(x^2-5x+6)')}${PUR('(x^2-3x+3)')}=0`],
        [w(3, 'real', 0, 0, 0), T`${ORG('(x^2-5x+6)')}${GREY('(x^2-3x+3)')}=0`],
      ]} size={60} />
      <E x={X0} y={464} stages={[[w(3, 'b squared'), T`b^2-4ac=(-3)^2-4\cdot1\cdot3`], [w(3, 'nine'), T`b^2-4ac=(-3)^2-4\cdot1\cdot3=9-12`], [w(3, 'negative'), T`b^2-4ac=(-3)^2-4\cdot1\cdot3=9-12=-3<0`]]} size={60} />
      <Chip x={1300} y={370} start={w(3, 'no real')} color={RED} soft size={54}>no real roots</Chip>
      <E x={X0} y={550} stages={[[w(4, 'two'), T`2+3`], [w(4, 'five'), T`2+3=5`]]} size={72} />
      <Badge x={1680} y={650} r={105} start={end4} size={96}>5</Badge>
      <Confetti x={1680} y={650} start={end4} seed={11} />
      <E x={X0} y={646} tex={T`-8x^3\ \Rightarrow\ 8`} start={w(5, 'eight')} size={64} color={RED} />
      <Strike x={415} y={692} w={76} start={w(5, 'skipped')} />
      <Label x={X0} y={742} start={w(5, 'read')} size={48} color={MUT} center={false}>counts two roots that aren't real</Label>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = mk(scene);
  return (
    <>
      <Win from={0} to={S(1, 0)}>
        <MBox x={BX1} start={-20} />
        <MBox x={BX2} start={-20} />
        {[0, 1, 2, 3].map((k) => <MA key={k} k={k} start={-20} color={AMB} />)}
        <Slot i={0} start={w(0, 'number')} color={AMB}>{Q('x')}</Slot>
        <Slot i={1} start={w(0, 'one trip')} color={AMB}>{Q('x')}</Slot>
        <Slot i={2} start={w(0, 'also')} color={AMB}>{Q('x')}</Slot>
        <Chip x={960} y={640} start={w(0, 'stays')} color={AMB} size={60} center>stays put</Chip>
      </Win>
      <Win from={S(1, 0)} to={INF}>
        <Chip x={960} y={150} start={w(1, 'find')} color={AMB} size={60} center>1 · find the stay-puts</Chip>
        <Arrow x1={960} y1={265} x2={960} y2={325} start={w(1, 'take')} />
        <Chip x={960} y={340} start={w(1, 'take')} color={VIO} size={60} center>2 · take out their factor</Chip>
        <Arrow x1={960} y1={455} x2={960} y2={515} start={w(1, 'see')} />
        <Chip x={960} y={530} start={w(1, 'see')} color={GRN} size={60} center>3 · solve what's left</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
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

// YouTube thumbnail (`<slug>-thumb`): f(x) = x^2 - 5x + 7 over "? -> f -> f -> ?" with a curved arrow back home. Never 10, a solution, the number line or the choices.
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
  const q = (x: number) => <text x={x} y={175} fontSize={96} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who Gets', <span key="a" style={{ color: RED }}>Home?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <Tex tex={RULE} size={80} />
        <svg width={620} height={360} viewBox="0 0 620 360">
          {q(50)}{arr(88, 142)}{box(210)}{arr(278, 332)}{box(400)}{arr(468, 520)}{q(570)}
          <path d="M570 215 C570 355 50 355 50 215" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <polyline points={headPts(50, 215, -Math.PI / 2, 34)} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(20,5) scale(0.5)">
            <rect x={22} y={48} width={76} height={56} rx={6} fill="#fff" stroke={VIO} strokeWidth={7} />
            <polygon points="8,52 60,6 112,52" fill={VIO} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
            <rect x={50} y={72} width={20} height={32} rx={4} fill={VIO} />
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};
