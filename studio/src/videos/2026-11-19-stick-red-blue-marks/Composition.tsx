import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-11-19-stick-red-blue-marks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = '#e5484d'; // red marks
const BLUE = '#3b82f6'; // blue marks
const PUR = '#7b61ff'; // shared marks
const GRN = C.primary;
const OK = C.green;
const BAD = C.red;
const INK = C.ink;
const MUTED = C.muted;
const WOOD = '#ecc891';
const WOOD_EDGE = '#c9a063';

// Line timing: scene-relative frame = start of line i + offset (frames at 30 fps, measured on the WAVs).
const L = (s: Scene, i: number, o = 0) => s.lines[i].from + o;
const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Geometric zoom of the visible range from a to b. */
const zoom = (f: number, a: number, b: number, t0: number, dur = 28) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * ease(f, t0, dur));

// ---------- small building blocks ----------
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; w?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = INK, weight = 800, align = 'left', w = 1000, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: align === 'center' ? w : undefined, textAlign: align, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <div style={{ display: 'inline-block', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</div>
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = INK, size = 50, solid = false, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - p) * 24}px)`, background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

/** An equation row of KaTeX (or plain text) pieces that each appear on their own word. */
const Eq: React.FC<{ x: number; y: number; pieces: [string, number, string?][]; size?: number; end?: number; color?: string; tex?: boolean }> = ({ x, y, pieces, size = 64, end, color = INK, tex = true }) => {
  const f = useCurrentFrame();
  const first = Math.min(...pieces.map((p) => p[1]));
  const o = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  if (o <= 0.01 || f < first) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: '0.32em', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.25, alignItems: 'center', opacity: o }}>
      {pieces.map(([t, st, col], i) => (
        <span key={i} style={{ ...fadeUp(f, st, 10), color: col ?? color }}>
          {tex ? <Tex tex={t} size={size} color="inherit" /> : t}
        </span>
      ))}
    </div>
  );
};

const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const AnsPill: React.FC<{ x: number; y: number; start: number; text: string; w?: number }> = ({ x, y, start, text, w = 460 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0.01) return null;
  const sc = 1 + 0.12 * Math.sin(Math.PI * cv((f - start) / 14, 0, 1));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 140, borderRadius: 70, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, opacity: p, transform: `scale(${p * sc})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

// ---------- the stick ----------
const X0 = 160;
const X1 = 1760;
const Y = 520;
const TH = 72;
const TL = 58;
const xo = (v: number, hi: number) => X0 + (v / hi) * (X1 - X0);

const Grain: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => {
  const w = x1 - x0;
  return (
    <>
      <line x1={x0 + w * 0.03} x2={x0 + w * 0.3} y1={y - 16} y2={y - 16} stroke="#d9b076" strokeWidth={3} strokeLinecap="round" />
      <line x1={x0 + w * 0.42} x2={x0 + w * 0.8} y1={y + 2} y2={y + 2} stroke="#d9b076" strokeWidth={3} strokeLinecap="round" />
      <line x1={x0 + w * 0.15} x2={x0 + w * 0.5} y1={y + 20} y2={y + 20} stroke="#d9b076" strokeWidth={3} strokeLinecap="round" />
      <line x1={x0 + w * 0.62} x2={x0 + w * 0.96} y1={y - 18} y2={y - 18} stroke="#d9b076" strokeWidth={3} strokeLinecap="round" />
    </>
  );
};

/** A plain wooden stick: NO marks at all, only a red bracket + label above and a blue bracket + label below. */
const PlainStick: React.FC<{ x0?: number; x1?: number; y?: number; th?: number; red: string; blue: string; redAt?: number; blueAt?: number; end?: number; wood?: boolean; fs?: number }> = ({ x0 = X0, x1 = X1, y = Y, th = TH, red, blue, redAt = 0, blueAt = 0, end, wood = true, fs = 50 }) => {
  const f = useCurrentFrame();
  const eo = end !== undefined ? fadeTo(f, end, 0, 12) : 1;
  const ro = ease(f, redAt, 12) * eo;
  const bo = ease(f, blueAt, 12) * eo;
  const yr = y - th / 2 - 30;
  const yb = y + th / 2 + 30;
  const cx = (x0 + x1) / 2;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {wood && (
          <>
            <rect x={x0} y={y - th / 2} width={x1 - x0} height={th} rx={14} fill={WOOD} stroke={WOOD_EDGE} strokeWidth={5} />
            <Grain x0={x0} x1={x1} y={y} />
          </>
        )}
        <g opacity={ro} stroke={RED} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d={`M${x0} ${yr + 14} V${yr} H${x1} V${yr + 14}`} />
        </g>
        <g opacity={bo} stroke={BLUE} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d={`M${x0} ${yb - 14} V${yb} H${x1} V${yb - 14}`} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: cx - 600, top: yr - 74, width: 1200, textAlign: 'center', fontSize: fs, fontWeight: 900, color: RED, opacity: ro, transform: `translateY(${(1 - ro) * 12}px)` }}>{red}</div>
      <div style={{ position: 'absolute', left: cx - 600, top: yb + 14, width: 1200, textAlign: 'center', fontSize: fs, fontWeight: 900, color: BLUE, opacity: bo, transform: `translateY(${(1 - bo) * -12}px)` }}>{blue}</div>
    </>
  );
};

const Saw: React.FC<{ x: number; y: number; scale?: number; rot?: number; opacity?: number }> = ({ x, y, scale = 1, rot = 0, opacity = 1 }) => (
  <svg width={240} height={130} viewBox="0 0 240 130" style={{ position: 'absolute', left: x - 120 * scale, top: y - 65 * scale, transform: `scale(${scale}) rotate(${rot}deg)`, transformOrigin: 'center', opacity, overflow: 'visible' }}>
    <path d="M0 24 H160 V70 H0 Z" fill="#c7ced9" stroke="#8d96a6" strokeWidth={4} strokeLinejoin="round" />
    <path d={`M0 70 ${range(10).map((i) => `l8 18 l8 -18`).join(' ')}`} fill="#c7ced9" stroke="#8d96a6" strokeWidth={4} strokeLinejoin="round" />
    <rect x={160} y={14} width={76} height={66} rx={18} fill="#a6713c" stroke="#7a4b24" strokeWidth={4} />
    <rect x={182} y={32} width={34} height={28} rx={10} fill={C.bg} />
  </svg>
);

// ---------- the number-line stick ----------
type Tk = { v: number; k: 'r' | 'b' | 'p'; at?: number; atB?: number; pAt?: number; lab?: string; labAt?: number; pulse?: number[] };
type Sg = { a: number; b: number; at: number; end?: number; col?: string; op?: number; lab?: string; labCol?: string; veil?: boolean; dx?: number };
type Gp = { a: number; b: number; txt: string; at: number };
type Br = { a: number; b: number; at: number; end?: number; txt?: string; txtAt?: number };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

type BuildOpts = {
  at?: (k: 'r' | 'b', v: number, i: number) => number;
  pAt?: (v: number) => number | undefined;
  lab?: (k: 'r' | 'b' | 'p', v: number) => number | undefined;
  pulse?: (k: 'r' | 'b' | 'p', v: number, i: number) => number[] | undefined;
};
/** All inner marks of a stick of `len` units: red every `R`, blue every `B`; shared ones become one 'p' tick. */
const build = (len: number, R: number, B: number, o: BuildOpts = {}): Tk[] => {
  const g = (R * B) / gcd(R, B);
  const out: Tk[] = [];
  const at = o.at ?? (() => -999);
  for (let v = R, i = 0; v < len; v += R, i++) {
    if (v % g === 0) {
      const j = v / B - 1;
      out.push({ v, k: 'p', at: at('r', v, i), atB: at('b', v, j), pAt: o.pAt?.(v), labAt: o.lab?.('p', v), lab: String(v), pulse: o.pulse?.('r', v, i) });
    } else out.push({ v, k: 'r', at: at('r', v, i), labAt: o.lab?.('r', v), lab: String(v), pulse: o.pulse?.('r', v, i) });
  }
  for (let v = B, i = 0; v < len; v += B, i++) {
    if (v % g === 0) continue;
    out.push({ v, k: 'b', at: at('b', v, i), labAt: o.lab?.('b', v), lab: String(v), pulse: o.pulse?.('b', v, i) });
  }
  return out;
};

const Ruler: React.FC<{ hi: number; ticks: Tk[]; segs?: Sg[]; gaps?: Gp[]; braces?: Br[]; labOp?: number; gapOp?: number; endR?: string; endROp?: number; endL?: boolean; op?: number }> = ({ hi, ticks, segs = [], gaps = [], braces = [], labOp = 1, gapOp = 1, endR, endROp = 1, endL = true, op = 1 }) => {
  const f = useCurrentFrame();
  if (op <= 0.01) return null;
  const top = Y - TH / 2;
  const bot = Y + TH / 2;
  const ok = (v: number) => v <= hi + 0.001;
  const halo = (x: number, y: number, col: string, pulse?: number[]) =>
    (pulse ?? []).map((p, i) => {
      const s = cv((f - p) / 18, 0, 1);
      if (s <= 0 || s >= 1) return null;
      return <circle key={i} cx={x} cy={y} r={10 + 26 * s} fill="none" stroke={col} strokeWidth={5} opacity={0.85 * (1 - s)} />;
    });
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <defs>
        <clipPath id="rc">
          <rect x={X0 - 30} y={0} width={X1 - X0 + 44} height={1080} />
        </clipPath>
      </defs>
      <rect x={X0} y={top} width={X1 - X0} height={TH} rx={14} fill={WOOD} stroke={WOOD_EDGE} strokeWidth={5} />
      <Grain x0={X0} x1={X1} y={Y} />
      <g clipPath="url(#rc)">
        {segs.map((s, i) => {
          const o = ease(f, s.at, 8) * (s.end !== undefined ? fadeTo(f, s.end, 0, 10) : 1);
          if (o <= 0.01) return null;
          const x = xo(s.a, hi);
          const w = xo(s.b, hi) - x;
          if (s.veil) return <rect key={i} x={x} y={top - TL - 80} width={w} height={TH + 2 * TL + 160} fill={C.bg} opacity={0.78 * o} />;
          return <rect key={i} x={x} y={top + 3} width={Math.max(w, 5)} height={TH - 6} rx={3} fill={s.col ?? GRN} opacity={(s.op ?? 0.95) * o} />;
        })}
        {ticks.map((t, i) => {
          if (!ok(t.v)) return null;
          const x = xo(t.v, hi);
          const rOn = ease(f, t.at ?? -999, 6);
          const bOn = ease(f, t.atB ?? t.at ?? -999, 6);
          const pp = t.k === 'p' ? (t.pAt !== undefined ? ease(f, t.pAt, 10) : 0) : 0;
          return (
            <g key={i}>
              {(t.k === 'r' || t.k === 'p') && rOn * (1 - pp) > 0.01 && <line x1={x} x2={x} y1={top} y2={top - TL} stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={rOn * (1 - pp)} />}
              {(t.k === 'b' || t.k === 'p') && bOn * (1 - pp) > 0.01 && <line x1={x} x2={x} y1={bot} y2={bot + TL} stroke={BLUE} strokeWidth={6} strokeLinecap="round" opacity={bOn * (1 - pp)} />}
              {pp > 0.01 && (
                <>
                  <line x1={x} x2={x} y1={top - TL} y2={bot + TL} stroke={PUR} strokeWidth={7} strokeLinecap="round" opacity={pp} />
                  <circle cx={x} cy={Y} r={11} fill={PUR} stroke="#fff" strokeWidth={3} opacity={pp} />
                </>
              )}
              {halo(x, t.k === 'b' ? bot + TL : top - TL, t.k === 'b' ? BLUE : t.k === 'p' && pp > 0.5 ? PUR : RED, t.pulse)}
            </g>
          );
        })}
      </g>
      {ticks.map((t, i) => {
        if (!ok(t.v) || t.labAt === undefined || t.lab === undefined) return null;
        const isP = t.k === 'p' && (t.pAt === undefined ? false : f >= t.pAt);
        const o = ease(f, t.labAt, 8) * (isP ? 1 : labOp);
        if (o <= 0.01) return null;
        const x = xo(t.v, hi);
        const below = t.k === 'b';
        const col = isP ? PUR : below ? BLUE : RED;
        return (
          <text key={i} x={x} y={below ? bot + TL + 48 : top - TL - 14} textAnchor="middle" fontSize={isP ? 44 : 40} fontWeight={900} fill={col} opacity={o} transform={`translate(0 ${(1 - o) * (below ? 8 : -8)})`}>
            {t.lab}
          </text>
        );
      })}
      {segs.map((s, i) => {
        if (!s.lab) return null;
        const o = ease(f, s.at, 8) * (s.end !== undefined ? fadeTo(f, s.end, 0, 10) : 1);
        if (o <= 0.01) return null;
        return (
          <text key={i} x={(xo(s.a, hi) + xo(s.b, hi)) / 2 + (s.dx ?? 0)} y={top - TL - 64} textAnchor="middle" fontSize={36} fontWeight={900} fill={s.labCol ?? '#0a9d68'} opacity={o}>
            {s.lab}
          </text>
        );
      })}
      {gaps.map((g, i) => {
        const o = ease(f, g.at, 8) * gapOp;
        if (o <= 0.01) return null;
        const x1 = xo(g.a, hi) + 3;
        const x2 = xo(g.b, hi) - 3;
        const yy = bot + TL + 92;
        return (
          <g key={i} opacity={o}>
            <path d={`M${x1} ${yy - 12} V${yy} H${x2} V${yy - 12}`} fill="none" stroke={MUTED} strokeWidth={4} strokeLinecap="round" />
            <text x={(x1 + x2) / 2} y={yy + 52} textAnchor="middle" fontSize={50} fontWeight={900} fill={INK} transform={`translate(0 ${(1 - o) * 10})`}>
              {g.txt}
            </text>
          </g>
        );
      })}
      {braces.map((b, i) => {
        const o = ease(f, b.at, 10) * (b.end !== undefined ? fadeTo(f, b.end, 0, 10) : 1);
        if (o <= 0.01) return null;
        const x1 = xo(b.a, hi) + 6;
        const x2 = xo(b.b, hi) - 6;
        const yy = bot + TL + 40;
        const to = b.txt ? ease(f, b.txtAt ?? b.at, 10) * (b.end !== undefined ? fadeTo(f, b.end, 0, 10) : 1) : 0;
        return (
          <g key={i} opacity={o}>
            <path d={`M${x1} ${yy - 16} V${yy} H${x2} V${yy - 16}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            {b.txt && (
              <text x={(x1 + x2) / 2} y={yy + 56} textAnchor="middle" fontSize={48} fontWeight={900} fill={INK} opacity={to}>
                {b.txt}
              </text>
            )}
          </g>
        );
      })}
      {endL && (
        <text x={X0 - 24} y={Y + 15} textAnchor="end" fontSize={44} fontWeight={900} fill={INK}>
          0
        </text>
      )}
      {endR && endROp > 0.01 && (
        <text x={X1 + 24} y={Y + 15} textAnchor="start" fontSize={44} fontWeight={900} fill={INK} opacity={endROp}>
          {endR}
        </text>
      )}
    </svg>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['2', '4', '8', '12', '44'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: (i: number) => number }> = ({ x, y, start, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((v, i) => (
        <div key={v} style={{ ...fadeUp(f, start, 12), transform: `translateY(${(1 - ease(f, start, 12)) * 24}px) scale(${1 + (pulse ? 0.18 * Math.sin(Math.PI * cv((f - pulse(i)) / 16, 0, 1)) : 0)})`, background: C.card, borderRadius: 18, padding: '4px 22px', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontSize: 56, fontWeight: 900 }}>
          <span style={{ color: MUTED, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, size = 46, start = 0, m1 = 99999, m2 = 99999, m3 = 99999 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start, 14) }}>
      <div>
        Red marks split a stick into <ColMark on={m1} bg="rgba(229,72,77,0.18)">20 equal parts</ColMark>.
      </div>
      <div>
        Blue marks split it into <ColMark on={m2} bg="rgba(59,130,246,0.18)">28 equal parts</ColMark>.
      </div>
      <div>
        It is cut at every mark. How many of the pieces have the <ColMark on={m3} bg={C.primarySoft}>shortest</ColMark> length?
      </div>
    </div>
  );
};

// the question layout shared by `question` and `try1`
const QX = 100;
const QY = 150;
const QW = 1180;
const CHY = 490;
const QS = { x0: 160, x1: 1240, y: 715, th: 48, fs: 40 };

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 104);
  const t1 = L(scene, 0, 176);
  const p = ease(f, t0, t1 - t0);
  const sx = 360 + p * 1200;
  const wig = Math.sin(f * 0.9) * 8 * ease(f, t0, 6) * (1 - ease(f, t1 - 8, 8));
  return (
    <>
      <PlainStick red="red: 20 equal parts" blue="blue: 28 equal parts" redAt={4} blueAt={20} />
      <Saw x={sx} y={300 + wig} opacity={ease(f, t0 - 12, 10)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={QX} y={QY} w={QW} m1={L(scene, 0, 135)} m2={L(scene, 1, 82)} m3={L(scene, 2, 128)} />
      <ChoiceRow x={QX} y={CHY} start={0} pulse={(i) => L(scene, 3, [47, 76, 110, 140, 170][i])} />
      <PlainStick {...QS} red="red: 20 equal parts" blue="blue: 28 equal parts" redAt={0} blueAt={0} />
      <Saw x={1560} y={470} scale={1.5} opacity={ease(f, 0, 14)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <PlainStick red="red: 20 equal parts" blue="blue: 28 equal parts" redAt={-999} blueAt={-999} />
      <Chip x={160} y={180} start={L(scene, 0, 10)} end={L(scene, 1, 0)} color={PUR}>
        two different spacings
      </Chip>
      <Chip x={800} y={180} start={L(scene, 0, 108)} end={L(scene, 1, 0)} color={PUR}>
        some pieces longer, some shorter
      </Chip>
      <Win from={L(scene, 1, 6)}>
        <div style={{ position: 'absolute', left: 300, top: 150, width: 1320, background: C.card, borderRadius: 30, padding: '20px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 800, lineHeight: 1.5 }}>
          <Goal start={L(scene, 1, 21)}>find the shortest length</Goal>
          <Goal start={L(scene, 1, 89)}>count how many pieces have it</Goal>
        </div>
      </Win>
    </>
  );
};
const Goal: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, start, 10) }}>
      <span style={{ width: 22, height: 22, borderRadius: 11, background: GRN, display: 'inline-block' }} />
      {children}
    </div>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={QX} y={QY} w={QW} start={-999} />
    <ChoiceRow x={QX} y={CHY} start={-999} />
    <PlainStick {...QS} red="red: 20 equal parts" blue="blue: 28 equal parts" redAt={-999} blueAt={-999} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const SolRuler: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, o = 0) => L(scene, i, o);
  const sw = l(2, 128); // plain labels -> number line
  const ticks = build(140, 7, 5, {
    at: (k, _v, i) => (k === 'r' ? l(3, 81) + Math.round(i * 1.5) : l(4, 86) + Math.round(i * 1.4)),
    pAt: () => undefined,
  });
  const rOn = ease(f, l(0, 156), 12);
  const wob = Math.sin(f * 0.5) * 4 * ease(f, l(0, 48), 8) * (1 - ease(f, l(0, 107), 6));
  return (
    <>
      <Ruler hi={140} ticks={ticks} endR="140" endROp={ease(f, l(2, 149), 10)} endL={f >= sw} />
      <PlainStick wood={false} red="red: 20 equal parts" blue="blue: 28 equal parts" redAt={-999} blueAt={-999} end={sw} />
      {/* L0: messy fractions, then a ruler */}
      <Win from={l(0, 44)} to={l(0, 156)}>
        <div style={{ position: 'absolute', left: 760, top: 170, width: 400, height: 190, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${wob}deg)` }}>
          <Tex tex="\dfrac{1}{20}" size={110} />
          <div style={{ position: 'absolute', left: 30, top: 92, height: 9, width: `${ease(f, l(0, 107), 14) * 340}px`, background: BAD, borderRadius: 5, transform: 'rotate(-8deg)' }} />
        </div>
      </Win>
      {rOn > 0.01 && (
        <svg width={420} height={120} style={{ position: 'absolute', left: 750, top: 215, opacity: rOn * fadeTo(f, l(1, 0), 0, 10), transform: `scale(${0.8 + 0.2 * rOn})` }}>
          <rect x={10} y={20} width={400} height={80} rx={14} fill={WOOD} stroke={WOOD_EDGE} strokeWidth={5} />
          {range(15).map((i) => (
            <line key={i} x1={30 + i * 25} x2={30 + i * 25} y1={20} y2={i % 5 === 0 ? 62 : 46} stroke="#8a6a3a" strokeWidth={4} strokeLinecap="round" />
          ))}
        </svg>
      )}
      {/* L1-L4: the maths rows */}
      <Eq x={200} y={165} size={58} pieces={[['20', l(1, 8)], ['=', l(1, 19)], ['4', l(1, 28)], ['\\times', l(1, 37)], ['5', l(1, 50)]]} />
      <Eq x={200} y={250} size={58} pieces={[['28', l(1, 58)], ['=', l(1, 100)], ['4', l(1, 111)], ['\\times', l(1, 122)], ['7', l(1, 132)]]} />
      <Eq x={1000} y={165} size={58} pieces={[['4', l(2, 53)], ['\\times', l(2, 62)], ['5', l(2, 79)], ['\\times', l(2, 88)], ['7', l(2, 103)], ['=', l(2, 128)], ['140', l(2, 135)]]} />
      <Eq x={1000} y={250} size={58} pieces={[['140', l(3, 49)], ['\\div', l(3, 81)], ['20', l(3, 94)], ['=', l(3, 100)], ['7', l(3, 106)]]} />
      <Eq x={1000} y={335} size={58} pieces={[['140', l(4, 48)], ['\\div', l(4, 86)], ['28', l(4, 94)], ['=', l(4, 120)], ['5', l(4, 132)]]} />
      <Tx x={200} y={346} start={l(3, 106)} size={42} color={RED} w={300} align="center">
        7 units
      </Tx>
      <Tx x={188} y={622} start={l(4, 132)} size={42} color={BLUE} w={300} align="center">
        5 units
      </Tx>
      <Chip x={160} y={720} start={l(5, 52)} color={RED}>
        red: multiples of 7
      </Chip>
      <Chip x={960} y={720} start={l(5, 132)} color={BLUE}>
        blue: multiples of 5
      </Chip>
    </>
  );
};

const SolStretch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, o = 0) => L(scene, i, o);
  const hi = zoom(f, 140, 35, l(1, 165), 30);
  const pT: Record<number, number> = { 35: l(0, 133), 70: l(0, 161), 105: l(0, 188) };
  const bT: Record<number, number> = { 5: 30, 10: 67, 15: 97, 20: 131, 25: 161, 30: 198 };
  const rT: Record<number, number> = { 7: 38, 14: 74, 21: 117, 28: 158 };
  const ticks = build(140, 7, 5, {
    pAt: (v) => pT[v],
    lab: (k, v) => (k === 'p' ? pT[v] + 4 : k === 'b' && v <= 30 ? l(2, bT[v]) : k === 'r' && v <= 28 ? l(3, rT[v]) : undefined),
    pulse: (k, v) => (k === 'b' && v <= 30 ? [l(2, bT[v])] : k === 'r' && v <= 28 ? [l(3, rT[v])] : undefined),
  });
  ticks.push({ v: 0, k: 'p', at: -999, pAt: l(1, 178) });
  const braces: Br[] = [0, 35, 70, 105].map((a, i) => ({ a, b: a + 35, at: l(1, 65 + 12 * i), end: l(1, 160), txt: '35', txtAt: l(1, 108) }));
  return (
    <>
      <Ruler hi={hi} ticks={ticks} braces={braces} endR="140" endROp={1 - ease(f, l(1, 165), 12)} />
      <Eq x={200} y={170} tex={false} size={60} end={l(1, 0)} color={PUR} pieces={[['multiples of both', l(0, 59)], ['7', l(0, 86)], ['and', l(0, 95)], ['5', l(0, 107)]]} />
      <Eq x={200} y={170} tex={false} size={60} end={l(1, 160)} color={PUR} pieces={[['3 shared marks', l(1, 10)], ['→', l(1, 52)], ['4 stretches', l(1, 60)]]} />
    </>
  );
};

const GAP_MARKS = [0, 5, 7, 10, 14, 15, 20, 21, 25, 28, 30, 35];
const GAP_T = [120, 146, 180, 205, 222, 236, 18, 58, 91, 125, 155]; // 6 in line 0, 5 in line 1
const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, o = 0) => L(scene, i, o);
  const outT = l(4, 0);
  const hi = zoom(f, 35, 140, outT, 26);
  const small = 1 - ease(f, outT, 12);
  const bT = [5, 10, 15, 20, 25, 30];
  const rT = [7, 14, 21, 28];
  const ticks = build(140, 7, 5, {
    pAt: () => -999,
    lab: (k, v) => (k === 'p' ? -999 : k === 'b' && bT.includes(v) ? -999 : k === 'r' && rT.includes(v) ? -999 : undefined),
  });
  ticks.push({ v: 0, k: 'p', at: -999, pAt: -999 });
  const gaps: Gp[] = GAP_MARKS.slice(0, -1).map((a, i) => ({ a, b: GAP_MARKS[i + 1], txt: String(GAP_MARKS[i + 1] - a), at: i < 6 ? l(0, GAP_T[i]) : l(1, GAP_T[i]) }));
  const zoomed: Sg[] = [
    { a: 14, b: 15, at: l(3, 53) },
    { a: 20, b: 21, at: l(3, 124) },
  ];
  const pairT = [-999, l(4, 44), l(4, 70), l(4, 92)];
  const whole: Sg[] = range(4).flatMap((k) => [
    { a: 14 + 35 * k, b: 15 + 35 * k, at: pairT[k], lab: '1' },
    { a: 20 + 35 * k, b: 21 + 35 * k, at: pairT[k], lab: '1' },
  ]);
  const glowWhole = f >= outT;
  return (
    <>
      <Ruler hi={hi} ticks={ticks} segs={glowWhole ? whole : zoomed} gaps={gaps} labOp={small} gapOp={small} endR="140" endROp={ease(f, outT, 16)} />
      <Eq x={160} y={170} tex={false} size={56} end={l(3, 5)} color={GRN} pieces={[['marks on whole numbers', l(2, 11)], ['→ every piece is at least 1 unit', l(2, 73)]]} />
      <Tx x={xo(14.5, 35) - 150} y={778} start={l(3, 53)} end={outT} size={44} color="#0a9d68" w={300} align="center">
        14 → 15
      </Tx>
      <Tx x={xo(20.5, 35) - 150} y={778} start={l(3, 124)} end={outT} size={44} color="#0a9d68" w={300} align="center">
        20 → 21
      </Tx>
      <Eq x={160} y={170} size={84} pieces={[['2', l(4, 9)], ['\\times', l(4, 75)], ['4', l(4, 93)], ['=', l(6, 3)], ['8', l(6, 3)]]} />
      <Confetti x={1530} y={220} start={l(6, 56)} seed={11} />
      <AnsPill x={1300} y={150} start={l(6, 48)} text="C  8" w={460} />
      <Chime at={l(6, 48)} />
    </>
  );
};

const HITS: [number, number, string, number][] = [
  [14, 15, '14', 30],
  [20, 21, '21', 73],
  [49, 50, '49', 121],
  [55, 56, '56', 161],
  [84, 85, '84', 212],
  [90, 91, '91', 256],
  [119, 120, '119', 303],
  [125, 126, '126', 364],
];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, o = 0) => L(scene, i, o);
  const p2: Record<number, number> = { 7: l(2, 10), 14: l(2, 116), 21: l(2, 182) };
  const pb: Record<number, number> = { 15: l(2, 156), 20: l(2, 216) };
  const ticks = build(140, 7, 5, {
    pAt: () => -999,
    pulse: (k, v, i) => {
      const out: number[] = [];
      if (k === 'r') {
        if (p2[v] !== undefined) out.push(p2[v]);
        out.push(l(3, 64) + i);
      }
      if (k === 'b' && pb[v] !== undefined) out.push(pb[v]);
      return out;
    },
  });
  const segs: Sg[] = HITS.map(([a, b, lab, t]) => ({ a, b, at: l(4, t), lab, dx: a === 119 ? -18 : a === 125 ? 18 : 0 }));
  const segs5: Sg[] = HITS.map(([a, b, lab]) => ({ a, b, at: -999, lab, dx: a === 119 ? -18 : a === 125 ? 18 : 0 }));
  const showInset = ease(f, l(0, 30), 10) * fadeTo(f, l(1, 4), 0, 10);
  return (
    <>
      <Ruler hi={140} ticks={ticks} segs={f < l(5, 0) ? segs : segs5} endR="140" />
      {/* L0: a red tick and a blue tick one unit apart */}
      {showInset > 0.01 && (
        <div style={{ position: 'absolute', left: 1000, top: 150, width: 760, height: 220, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: showInset }}>
          <svg width={760} height={220}>
            <rect x={80} y={90} width={600} height={50} rx={10} fill={WOOD} stroke={WOOD_EDGE} strokeWidth={4} />
            <line x1={330} x2={330} y1={90} y2={30} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            <line x1={440} x2={440} y1={140} y2={200} stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
            <rect x={332} y={92} width={106} height={46} fill={GRN} opacity={0.9} />
            <text x={385} y={72} textAnchor="middle" fontSize={50} fontWeight={900} fill={INK}>
              1
            </text>
          </svg>
        </div>
      )}
      <Chip x={160} y={190} start={l(1, 58)} end={l(2, 0)} color={BLUE}>
        blue = multiples of 5 → ends in 0 or 5
      </Chip>
      {/* L2: neighbors */}
      <Neighbors scene={scene} />
      {/* L3 */}
      <Eq x={160} y={180} tex={false} size={54} end={l(4, 0)} color={RED} pieces={[['20 parts', l(3, 11)], ['→ 19 red marks inside:', l(3, 61)], ['7 … 133', l(3, 126)]]} />
      {/* L5 */}
      <Win from={l(5, 6)} to={l(6, 0)}>
        <div style={{ position: 'absolute', left: 160, top: 138, width: 1100, height: 168, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          <svg width={1100} height={170}>
            <rect x={40} y={78} width={540} height={42} rx={10} fill={WOOD} stroke={WOOD_EDGE} strokeWidth={4} />
            <line x1={120} x2={120} y1={120} y2={158} stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
            <line x1={310} x2={310} y1={78} y2={30} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            <line x1={500} x2={500} y1={120} y2={158} stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
            <g opacity={ease(f, l(5, 64), 10)} stroke={BAD} strokeWidth={14} strokeLinecap="round">
              <line x1={255} y1={50} x2={365} y2={150} />
              <line x1={365} y1={50} x2={255} y2={150} />
            </g>
          </svg>
          <Tx x={640} y={32} start={l(5, 123)} size={46} color={BLUE} w={440}>
            blue marks are
          </Tx>
          <Tx x={640} y={92} start={l(5, 130)} size={46} color={BLUE} w={440}>
            5 apart
          </Tx>
        </div>
      </Win>
      <AnsPill x={1330} y={170} start={l(5, 191)} text="8 pieces" w={430} />
      <Chime at={l(5, 234)} />
      <Chip x={100} y={720} start={l(6, 146)} color={MUTED}>
        Solution 1: read every gap
      </Chip>
      <Chip x={900} y={720} start={l(6, 32)} color={GRN} solid>
        Solution 2: hunt the shortest
      </Chip>
    </>
  );
};

const Neighbors: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (o: number) => L(scene, 2, o);
  const card = (x: number, txt: string, start: number, kind: 'red' | 'blue' | 'no') => {
    const p = ease(f, start, 10);
    if (p <= 0.01) return null;
    const col = kind === 'red' ? RED : kind === 'blue' ? BLUE : MUTED;
    return (
      <div key={x} style={{ position: 'absolute', left: x, top: 185, width: 118, height: 100, borderRadius: 20, background: kind === 'no' ? '#eceef3' : C.card, border: `5px solid ${col}`, color: col, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        {txt}
        {kind === 'no' && <span style={{ position: 'absolute', right: -12, top: -26, fontSize: 56, color: BAD }}>✗</span>}
        {kind === 'blue' && <span style={{ position: 'absolute', right: -12, top: -26, fontSize: 56, color: OK }}>✓</span>}
      </div>
    );
  };
  const end = L(scene, 3, 0);
  const o = fadeTo(f, end, 0, 10);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {card(160, '6', l(32), 'no')}
      {card(300, '7', l(10), 'red')}
      {card(440, '8', l(54), 'no')}
      {card(680, '14', l(116), 'red')}
      {card(820, '15', l(156), 'blue')}
      {card(1160, '20', l(216), 'blue')}
      {card(1300, '21', l(182), 'red')}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, o = 0) => L(scene, i, o);
  const hi = zoom(f, 140, 35, l(4, 0), 24);
  const stickOp = f < l(3, 0) ? fadeTo(f, l(1, 0) - 4, 0, 10) : ease(f, l(3, 0), 10);
  const ticks = build(140, 7, 5, { pAt: () => -999 });
  ticks.push({ v: 0, k: 'p', at: -999, pAt: l(4, 24) });
  const segs: Sg[] =
    f < l(1, 0)
      ? [
          { a: 0, b: 35, at: l(0, 85), col: GRN, op: 0.16 },
          { a: 14, b: 15, at: l(0, 51) },
          { a: 20, b: 21, at: l(0, 51) },
          { a: 35, b: 140, at: l(0, 149), veil: true },
        ]
      : f >= l(4, 0)
        ? [0, 15, 30].map((a, i) => ({ a, b: a + 5, at: l(4, 101), col: BAD, lab: '5' }))
        : [];
  const braces: Br[] = [0, 35, 70, 105].map((a, i) => ({ a, b: a + 35, at: l(3, 104 + 6 * i), end: l(4, 0) }));
  const card = (letter: string, val: string, i: number, startOff: number, endLine = i + 1) => (
    <Win from={l(i, startOff)} to={endLine < 5 ? l(endLine, 0) - 2 : undefined}>
      <div style={{ position: 'absolute', left: 160, top: 150, height: 130, display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `6px solid ${BAD}`, borderRadius: 30, padding: '0 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.15)' }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: BAD, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ fontSize: 88, fontWeight: 900, color: INK }}>{val}</div>
        <div style={{ fontSize: 80, fontWeight: 900, color: BAD }}>✗</div>
      </div>
    </Win>
  );
  return (
    <>
      <Ruler hi={hi} ticks={ticks} segs={segs} braces={braces} op={stickOp} endR="140" endROp={1 - ease(f, l(4, 0), 12)} />
      {card('A', '2', 0, 9)}
      {card('E', '44', 1, 5, 3)}
      {card('B', '4', 3, 8)}
      {card('D', '12', 4, 8)}
      <Tx x={620} y={196} start={l(0, 65)} end={l(1, 0)} size={48} color={BAD}>
        inside just one stretch
      </Tx>
      <Tx x={620} y={196} start={l(1, 74)} end={l(2, 0)} size={48} color={BAD}>
        every piece, short or long
      </Tx>
      <Eq x={160} y={330} size={72} end={l(3, 0)} pieces={[['19', l(2, 11)], ['+', l(2, 40)], ['27', l(2, 52)], ['-', l(2, 80)], ['3', l(2, 111)], ['=', l(2, 134)], ['43', l(2, 140)], ['\\mathrm{marks}', l(2, 168)]]} />
      <Eq x={160} y={450} size={72} end={l(3, 0)} color={BAD} pieces={[['43', l(2, 207)], ['\\mathrm{marks}', l(2, 207)], ['\\to', l(2, 212)], ['44', l(2, 216)], ['\\mathrm{pieces}', l(2, 230)]]} />
      <Tx x={960} y={742} start={l(3, 109)} end={l(4, 0)} size={52} color={BAD} w={600} align="center">
        4 stretches
      </Tx>
      <Tx x={620} y={196} start={l(4, 101)} size={48} color={BAD}>
        longest: <span style={{ opacity: ease(f, l(4, 127), 10) }}>5 units</span>
      </Tx>
      <Eq x={1230} y={170} size={78} color={BAD} pieces={[['3', l(4, 150)], ['\\times', l(4, 193)], ['4', l(4, 209)], ['=', l(4, 217)], ['12', l(4, 217)]]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, o = 0) => L(scene, i, o);
  return (
    <>
      <PlainStick x1={1160} red="red: 15 equal parts" blue="blue: 9 equal parts" redAt={l(0, 76)} blueAt={l(0, 184)} />
      <Saw x={1540} y={470} scale={1.5} opacity={ease(f, 0, 14)} />
      <Tx x={160} y={190} start={l(1, 68)} size={56}>
        How many pieces have the shortest length?
      </Tx>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <PlainStick x1={1160} red="red: 15 equal parts" blue="blue: 9 equal parts" redAt={-999} blueAt={-999} />
    <Tx x={160} y={190} start={-999} size={56}>
      How many pieces have the shortest length?
    </Tx>
    <Countdown scene={scene} seconds={5} x={1540} y={560} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, o = 0) => L(scene, i, o);
  const zIn = zoom(f, 45, 15, l(3, 10), 30);
  const zOut = zoom(f, 15, 45, l(5, 0), 26);
  const hi = f < l(5, 0) ? zIn : zOut;
  const bT: Record<number, number> = { 5: l(3, 86), 10: l(3, 128) };
  const rT: Record<number, number> = { 3: l(3, 182), 6: l(3, 204), 9: l(3, 228), 12: l(3, 250) };
  const sT: Record<number, number> = { 15: l(2, 85), 30: l(2, 124) };
  const ticks = build(45, 3, 5, {
    at: (k, _v, i) => (k === 'r' ? l(1, 63) + Math.round(i * 1.5) : l(1, 144) + i * 2),
    pAt: (v) => sT[v],
    lab: (k, v) => (k === 'p' ? sT[v] + 4 : k === 'b' && bT[v] !== undefined ? bT[v] : k === 'r' && rT[v] !== undefined ? rT[v] : undefined),
    pulse: (k, v) => (k === 'b' && bT[v] !== undefined ? [bT[v]] : k === 'r' && rT[v] !== undefined ? [rT[v]] : undefined),
  });
  ticks.push({ v: 0, k: 'p', at: l(3, 40), pAt: l(3, 40) });
  const marks = [0, 3, 5, 6, 9, 10, 12, 15];
  const gT = [36, 63, 90, 121, 148, 177, 206];
  const gaps: Gp[] = marks.slice(0, -1).map((a, i) => ({ a, b: marks[i + 1], txt: String(marks[i + 1] - a), at: l(4, gT[i]) }));
  const wholeNow = f >= l(5, 0);
  const segs: Sg[] = wholeNow
    ? [0, 15, 30].flatMap((o, k) => [
        { a: 5 + o, b: 6 + o, at: k === 0 ? -999 : l(5, 52 + 14 * (k - 1)), lab: '1' },
        { a: 9 + o, b: 10 + o, at: k === 0 ? -999 : l(5, 52 + 14 * (k - 1)), lab: '1' },
      ])
    : [
        { a: 5, b: 6, at: l(4, 241) },
        { a: 9, b: 10, at: l(4, 241) },
      ];
  const braces: Br[] = [0, 15, 30].map((a, i) => ({ a, b: a + 15, at: l(2, 196 + 7 * i), end: l(3, 0), txt: '15', txtAt: l(2, 208) }));
  const small = f < l(5, 0) ? 1 : 1 - ease(f, l(5, 0), 12);
  const wholeOp = ease(f, l(1, 28), 12);
  return (
    <>
      <Ruler hi={hi} ticks={ticks} segs={segs} gaps={gaps} braces={braces} op={wholeOp} labOp={small} gapOp={small} endR="45" endROp={f < l(3, 0) ? 1 : f >= l(5, 0) ? ease(f, l(5, 12), 12) : 0} />
      {/* L0 rows */}
      <Eq x={160} y={170} end={l(1, 20)} pieces={[['15', l(0, 8)], ['=', l(0, 24)], ['3', l(0, 28)], ['\\times', l(0, 38)], ['5', l(0, 55)]]} />
      <Eq x={160} y={260} end={l(1, 20)} pieces={[['9', l(0, 70)], ['=', l(0, 96)], ['3', l(0, 100)], ['\\times', l(0, 118)], ['3', l(0, 132)]]} />
      <Eq x={160} y={350} end={l(1, 20)} pieces={[['3', l(0, 177)], ['\\times', l(0, 187)], ['5', l(0, 195)], ['\\times', l(0, 205)], ['3', l(0, 215)], ['=', l(0, 237)], ['45', l(0, 241)]]} />
      <Chip x={160} y={190} start={l(1, 100)} end={l(2, 0)} color={RED}>
        red: 3 units
      </Chip>
      <Chip x={700} y={190} start={l(1, 183)} end={l(2, 0)} color={BLUE}>
        blue: 5 units
      </Chip>
      <Eq x={160} y={170} tex={false} size={60} color={PUR} end={l(3, 0)} pieces={[['3 stretches', l(2, 196)]]} />
      <Eq x={160} y={170} size={84} pieces={[['2', l(5, 7)], ['\\times', l(5, 50)], ['3', l(5, 60)], ['=', l(7, 2)], ['6', l(7, 2)]]} />
      <Confetti x={1560} y={225} start={l(7, 29)} seed={5} />
      <AnsPill x={1460} y={150} start={l(7, 21)} text="6" w={300} />
      <Chime at={l(7, 21)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, o = 0) => L(scene, i, o);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 170, width: 1680, background: C.card, borderRadius: 30, padding: '26px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 600, lineHeight: 1.4, whiteSpace: 'nowrap', ...fadeUp(f, l(0, 10), 14) }}>
        <ColMark on={l(0, 99)} bg={C.primarySoft}>One shared unit</ColMark> → every mark lands on <ColMark on={l(0, 188)} bg={C.primarySoft}>a whole number</ColMark>
      </div>
      <Chip x={300} y={500} start={l(1, 11)} color={GRN} size={56}>
        find the repeating stretch
      </Chip>
      <Chip x={300} y={610} start={l(1, 65)} color={PUR} size={56}>
        count the shortest pieces in one stretch
      </Chip>
      <Chip x={300} y={720} start={l(1, 137)} color={RED} size={56}>
        multiply by the number of stretches
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ruler': SolRuler,
  'sol1-stretch': SolStretch,
  'sol1-gaps': SolGaps,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the plain stick with "20 parts" above, "28 parts" below, a saw and a big "?".
// No ticks, no pieces, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Cut at', <span key="e" style={{ color: GRN }}>Every</span>, 'Mark']}>
    <div style={{ position: 'relative', width: 620, height: 600 }}>
      <Saw x={310} y={110} scale={1.4} />
      <div style={{ position: 'absolute', left: 0, top: 190, width: 620, textAlign: 'center', fontSize: 60, fontWeight: 900, color: RED }}>20 parts</div>
      <div style={{ position: 'absolute', left: 0, top: 262, width: 620, height: 24 }}>
        <svg width={620} height={30}>
          <path d="M6 24 V6 H614 V24" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 300, width: 620, height: 130, borderRadius: 26, background: WOOD, border: `8px solid ${WOOD_EDGE}`, boxShadow: '0 10px 26px rgba(30,40,80,0.12)' }}>
        <div style={{ position: 'absolute', left: 200, top: 4, width: 220, height: 110, borderRadius: 55, background: C.card, color: PUR, fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>?</div>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 444, width: 620, height: 30 }}>
        <svg width={620} height={30}>
          <path d="M6 6 V24 H614 V6" fill="none" stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 480, width: 620, textAlign: 'center', fontSize: 60, fontWeight: 900, color: BLUE }}>28 parts</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
