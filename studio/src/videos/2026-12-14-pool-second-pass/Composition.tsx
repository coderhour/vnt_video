import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-pool-second-pass';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the pool lane ----------
type Geo = { x0: number; y: number; ppm: number; h: number };
const GB: Geo = { x0: 260, y: 300, ppm: 14, h: 120 }; // to scale: x = 260 + 14 m
const gx = (g: Geo, m: number) => g.x0 + m * g.ppm;
const gyA = (g: Geo) => g.y + g.h * 0.3;
const gyB = (g: Geo) => g.y + g.h * 0.7;
const tokR = (g: Geo) => Math.round(g.h * 0.22);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpG = (a: Geo, b: Geo, k: number): Geo => ({ x0: lerp(a.x0, b.x0, k), y: lerp(a.y, b.y, k), ppm: lerp(a.ppm, b.ppm, k), h: lerp(a.h, b.h, k) });
const MARK = 32; // off-scale first-pass mark (% of the lane) before the pause

/** Position (m from Ann's end) of a swimmer who bounces off both walls, after t ticks. */
const swim = (fromBob: boolean, v: number, L: number, t: number) => {
  const r = (v * t) % (2 * L);
  const p = r <= L ? r : 2 * L - r;
  return fromBob ? L - p : p;
};
const aPos = (t: number) => swim(false, 40, 100, t);
const bPos = (t: number) => swim(true, 60, 100, t);

const Lane: React.FC<{ g: Geo; L?: number; walls?: 'below' | 'side'; dim?: string; dimAt?: number; start?: number; end?: number }> = ({ g, L = 100, walls = 'below', dim, dimAt = 0, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const w = L * g.ppm;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const dimO = ease(f, dimAt, 10);
  const lab = (txt: string, x: number, color: string, side: 'l' | 'r' | 'c') => (
    <div style={{ position: 'absolute', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color, lineHeight: '58px',
      ...(walls === 'below' ? { left: x, top: g.y + g.h + 8, transform: 'translateX(-50%)' } : side === 'l' ? { left: x - 20, top: g.y + g.h / 2 - 29, transform: 'translateX(-100%)' } : { left: x + 20, top: g.y + g.h / 2 - 29 }) }}>
      {txt}
    </div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={g.x0} y={g.y} width={w} height={g.h} rx={10} fill="#e6f6fb" stroke="#9ed3e6" strokeWidth={4} />
        <line x1={g.x0 + 12} x2={g.x0 + w - 12} y1={g.y + g.h / 2} y2={g.y + g.h / 2} stroke="#b4dbe8" strokeWidth={4} strokeDasharray="26 18" />
        <rect x={g.x0 - 9} y={g.y - 4} width={12} height={g.h + 8} rx={5} fill={GRN} />
        <rect x={g.x0 + w - 3} y={g.y - 4} width={12} height={g.h + 8} rx={5} fill={VIO} />
        {dim && (
          <g opacity={dimO}>
            <line x1={g.x0} x2={g.x0 + w} y1={g.y - 40} y2={g.y - 40} stroke={MET} strokeWidth={4} />
            <line x1={g.x0} x2={g.x0} y1={g.y - 52} y2={g.y - 28} stroke={MET} strokeWidth={4} />
            <line x1={g.x0 + w} x2={g.x0 + w} y1={g.y - 52} y2={g.y - 28} stroke={MET} strokeWidth={4} />
          </g>
        )}
      </svg>
      {dim && (
        <div style={{ position: 'absolute', left: g.x0 + w / 2, top: g.y - 72, transform: 'translateX(-50%)', background: C.bg, padding: '0 18px', fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: '62px', whiteSpace: 'nowrap', opacity: dimO }}>{dim}</div>
      )}
      {lab("Ann's end", g.x0, GRN, 'l')}
      {lab("Bob's end", g.x0 + w, VIO, 'r')}
    </div>
  );
};

const Tok: React.FC<{ x: number; y: number; r: number; color: string; op?: number }> = ({ x, y, r, color, op = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, border: '4px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.28)', opacity: op }} />
);
/** Ann and Bob at metres mA / mB of lane g. */
const Pair: React.FC<{ g: Geo; mA: number; mB: number; op?: number }> = ({ g, mA, mB, op = 1 }) => (
  <>
    <Tok x={gx(g, mA)} y={gyA(g)} r={tokR(g)} color={GRN} op={op} />
    <Tok x={gx(g, mB)} y={gyB(g)} r={tokR(g)} color={VIO} op={op} />
  </>
);

/** Horizontal bracket that grows from x1 to x2; its label sits under (or above) the middle. */
const Brk: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number; label?: React.ReactNode; labelAt?: number; up?: boolean; size?: number; dx?: number }> = ({
  x1, x2, y, color, start, end = INF, label, labelAt, up = false, size = 48, dx = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const xe = x1 + (x2 - x1) * p;
  const o = 1 - ease(f, end - 7, 7);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x1} x2={xe} y1={y} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <line x1={x1} x2={x1} y1={y - 15} y2={y + 15} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <line x1={xe} x2={xe} y1={y - 15} y2={y + 15} stroke={color} strokeWidth={8} strokeLinecap="round" />
      </svg>
      {label !== undefined && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2 + dx, top: up ? y - 74 : y + 18, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: '58px', opacity: ease(f, labelAt ?? start + 8, 8) }}>{label}</div>
      )}
    </div>
  );
};

/** A polyline drawn up to progress p (0..1 of its total length). */
const PathLine: React.FC<{ pts: [number, number][]; p: number; color: string; width?: number; op?: number }> = ({ pts, p, color, width = 8, op = 0.55 }) => {
  if (p <= 0) return null;
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let left = Math.min(1, p) * total;
  const out: [number, number][] = [pts[0]];
  for (let i = 0; i < segs.length && left > 0; i++) {
    const k = Math.min(1, left / segs[i]);
    out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]);
    left -= segs[i];
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <polyline points={out.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={op} />
    </svg>
  );
};

/** Stopwatch top right; `t` turns the hand (3 ticks = one turn). `reads` = [tex, frame] readouts, the last one reached shows ('' hides). */
const Watch: React.FC<{ t: number; start: number; end?: number; reads?: [string, number][] }> = ({ t, start, end = INF, reads = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cx = 1790, cy = 178, a = (t / 3) * 2 * Math.PI;
  const cur = [...reads].reverse().find(([, s]) => f >= s);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={cx - 11} y={cy - 78} width={22} height={16} rx={4} fill={C.ink} />
        <circle cx={cx} cy={cy} r={56} fill="#fff" stroke={C.ink} strokeWidth={8} />
        <line x1={cx} y1={cy} x2={cx + 38 * Math.sin(a)} y2={cy - 38 * Math.cos(a)} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={7} fill={C.ink} />
      </svg>
      {cur && cur[0] !== '' && (
        <div style={{ position: 'absolute', right: 1920 - (cx - 78), top: cy - 65, height: 130, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, cur[1], 8) }}>
          <Tex tex={cur[0]} size={60} />
        </div>
      )}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={30} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

// ---------- question cards and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; variant?: boolean }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>The pool is now {mk(m1, <><Tex tex="60" size={sz} /> m long</>)}. Ann and Bob start at opposite ends again. They first pass each other {mk(m2, <><Tex tex="25" size={sz} /> m from Ann&apos;s end</>)}. How many meters from Ann&apos;s end do they pass each other the second time?</>
      ) : (
        <>Ann and Bob start at opposite ends of a {mk(m1, <><Tex tex="100" size={sz} /> m pool</>)} at the same time and swim {mk(m2, 'back and forth')} at steady speeds, turning instantly at each end. They first pass each other {mk(m3, <><Tex tex="40" size={sz} /> m from Ann&apos;s end</>)}. How many meters from Ann&apos;s end do they pass each other {mk(m4, 'the second time')}?</>
      )}
    </div>
  );
};
const CH = ['20', '40', '60', '80', '90'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; tickAt?: number; start?: number }> = ({ x, y, size, pulses = [], tickAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const ok = i === 3 && f >= tickAt;
        const gp = ok ? pop(f, tickAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800,
            border: `4px solid ${ok ? OK : p > 0.05 ? GRN : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', transform: `scale(${(1 + 0.12 * p) * Math.min(gp, 1.15)})` }}>
            <span style={{ color: ok ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}
            {ok && <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 54 54"><path d="M10 28 L22 40 L44 14" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </div>
        );
      })}
    </div>
  );
};

const Q: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 150 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)}) rotate(-6deg)`, fontSize: size, fontWeight: 900, color: AMB, lineHeight: 1 }}>?</div>;
};

// ---------- pre-pause lanes (off-scale on purpose: the first-pass mark sits at 32 %) ----------
const GI: Geo = { x0: 300, y: 300, ppm: 13, h: 120 };
const GQ: Geo = { x0: 505, y: 135, ppm: 9.1, h: 84 };
const markX = (g: Geo) => gx(g, MARK);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'pass');
  const glide = ease(f, a, 28);
  const fortyAt = wf(scene, 0, 'forty');
  return (
    <>
      <Lane g={GI} walls="side" start={-20} />
      <Pair g={GI} mA={MARK * glide} mB={100 - (100 - MARK) * glide} />
      <Brk x1={GI.x0} x2={markX(GI)} y={GI.y + GI.h + 34} color={GRN} start={fortyAt} label="40 m from Ann's end" labelAt={fortyAt + 6} />
      <Q x={950} y={110} start={wf(scene, 0, 'where')} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = lerpG(GI, GQ, k);
  const g1 = ease(f, wf(scene, 1, 'opposite'), 30);
  const g2 = ease(f, wf(scene, 3, 'forty'), 30);
  const mA = MARK * (1 - g1 + g2);
  const mB = MARK + (100 - MARK) * (g1 - g2);
  const pulses = [wf(scene, 5, 'twenty'), wf(scene, 5, 'forty'), wf(scene, 5, 'sixty'), wf(scene, 5, 'eighty'), wf(scene, 5, 'ninety')];
  return (
    <>
      <Lane g={g} walls="side" start={-20} dim="100 m" dimAt={wf(scene, 1, 'one hundred')} />
      <Pair g={g} mA={mA} mB={mB} />
      <Brk x1={g.x0} x2={markX(g)} y={g.y + g.h + 34} color={GRN} start={-30} label="40 m from Ann's end" labelAt={-30} />
      <QCard y={352} w={1800} sz={48} m1={wf(scene, 1, 'one hundred')} m2={wf(scene, 2, 'back')} m3={wf(scene, 3, 'forty')} m4={wf(scene, 4, 'second')} />
      <ChoiceRow x={60} y={672} size={52} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const g = GQ;
  return (
    <>
      <Lane g={g} walls="side" start={-20} dim="100 m" dimAt={-20} />
      <Pair g={g} mA={MARK} mB={MARK} />
      <Brk x1={g.x0} x2={markX(g)} y={g.y + g.h + 34} color={GRN} start={-30} label="40 m from Ann's end" labelAt={-30} />
      <QCard y={352} w={1800} sz={48} />
      <ChoiceRow x={60} y={672} size={48} />
      <Chip x={60} y={752} start={wf(scene, 0, 'one hundred')} end={at(scene, 1)} color={GRN} soft size={48}>100 m pool</Chip>
      <Chip x={520} y={752} start={wf(scene, 0, 'speeds')} end={at(scene, 1)} color={VIO} soft size={48}>speeds never change</Chip>
      <Chip x={60} y={752} start={wf(scene, 1, 'first pass')} color={GRN} soft size={48}>1st pass: 40 m from Ann&apos;s end</Chip>
      <Chip x={970} y={752} start={wf(scene, 1, 'second one')} color={VIO} soft size={48}>2nd pass from Ann&apos;s end = ?</Chip>
    </>
  );
};

const GP: Geo = { x0: 300, y: 728, ppm: 7.5, h: 54 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} y={130} sz={48} />
    <ChoiceRow x={60} y={575} size={48} />
    <Lane g={GP} walls="below" />
    <Pair g={GP} mA={MARK} mB={MARK} />
    <div style={{ position: 'absolute', left: markX(GP), top: 664, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', lineHeight: '58px' }}>40 m</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: tick by tick ----------
const SolTick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const t = interpolate(f, [L2 + 2, L2 + 52], [0, 1], clamp);
  const hold = wf(scene, 2, 'one tick');
  return (
    <>
      <Lane g={GB} dim="100 m" dimAt={0} />
      <Pair g={GB} mA={aPos(t)} mB={bPos(t)} />
      <Watch t={t} start={wf(scene, 0, 'stopwatch') - 20} reads={[['0', wf(scene, 0, 'stopwatch') + 10], ['', L2], [T`1\text{ tick}`, hold]]} />
      <Brk x1={gx(GB, 0)} x2={gx(GB, 40)} y={525} color={GRN} start={wf(scene, 1, 'ann swam')} label="40" labelAt={wf(scene, 1, 'forty')} />
      <Brk x1={gx(GB, 40)} x2={gx(GB, 100)} y={525} color={VIO} start={wf(scene, 1, 'bob swam')} label="60" labelAt={wf(scene, 1, 'sixty')} />
      <EqSplit x={960} y={650} center size={64} end={L3 + 20} parts={[[T`100`, wf(scene, 1, 'one hundred')], [T`{}-`, wf(scene, 1, 'minus')], [T`40`, wf(scene, 1, 'minus forty', 1)], [T`= 60`, wf(scene, 1, 'sixty')]]} lastColor={VIO} />
      <EqSplit x={960} y={650} center size={64} parts={[
        [<span key="a" style={{ color: C.ink }}>1 tick:</span>, hold],
        [<span key="b" style={{ color: GRN }}>Ann 40 m,</span>, wf(scene, 2, 'ann swims')],
        [<span key="c" style={{ color: VIO }}>Bob 60 m</span>, wf(scene, 2, 'bob')],
      ]} />
    </>
  );
};

const SolWalls: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const t2 = interpolate(f, [at(scene, 0, 0.05), wf(scene, 0, 'turns'), L2 + 10, L2 + 95], [1, 5 / 3, 5 / 3, 5 / 2], clamp);
  const yB = gyB(GB), yA = gyA(GB);
  const bobPath: [number, number][] = [[gx(GB, 100), yB + 4], [gx(GB, 0), yB + 4], [gx(GB, 0), yB + 16], [gx(GB, 50), yB + 16]];
  const prog = interpolate(f, [wf(scene, 3, 'one hundred'), wf(scene, 3, 'plus') - 6, wf(scene, 3, 'plus'), wf(scene, 3, 'out')], [0, 1400 / 2112, 1400 / 2112, 1], clamp);
  const turn = wf(scene, 0, 'turns');
  const gapAt = wf(scene, 4, 'fifty');
  return (
    <>
      <Lane g={GB} start={-20} dim="100 m" dimAt={-20} />
      <Watch t={t2} start={-20} reads={[['', 0], [T`2\dfrac{1}{2}\text{ ticks}`, wf(scene, 1, 'two and a half')]]} />
      <Pair g={GB} mA={aPos(t2)} mB={bPos(t2)} />
      {f >= turn && f < turn + 60 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, turn, 8) * (1 - ease(f, turn + 48, 10)) }} width={1920} height={1080}>
          <path d={`M ${gx(GB, 0) + 70} ${yB - 24} H ${gx(GB, 0) + 100} a 24 24 0 0 1 0 48 H ${gx(GB, 0) + 72}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
          <polygon points={`${gx(GB, 0) + 66},${yB + 24} ${gx(GB, 0) + 86},${yB + 10} ${gx(GB, 0) + 86},${yB + 38}`} fill={VIO} />
        </svg>
      )}
      <EqSplit x={960} y={560} center size={64} end={L3 + 40} parts={[[T`100 \div`, wf(scene, 1, 'one hundred', 0, 0, 1)], [T`40 =`, wf(scene, 1, 'by forty', 1)], [T`2\dfrac{1}{2}`, wf(scene, 1, 'two')], [T`\text{ ticks}`, wf(scene, 1, 'ticks')]]} />
      <EqSplit x={960} y={560} center size={64} end={L4} lastColor={VIO} parts={[[T`2\dfrac{1}{2} \times`, wf(scene, 2, 'two')], [T`60`, wf(scene, 2, 'sixty')], [T`= 150`, wf(scene, 2, 'fifty')]]} />
      <Win from={L4 - 2} to={L5}>
        <PathLine pts={bobPath} p={prog} color={VIO} />
        <Brk x1={gx(GB, 0)} x2={gx(GB, 100)} y={540} color={VIO} start={wf(scene, 3, 'one hundred')} label="100" labelAt={wf(scene, 3, 'one hundred') + 10} />
        <Brk x1={gx(GB, 0)} x2={gx(GB, 50)} y={660} color={VIO} start={wf(scene, 3, 'plus')} label="50" labelAt={wf(scene, 3, 'fifty')} />
        <Label x={1020} y={632} center={false} start={wf(scene, 3, "he's")} color={VIO} size={48}>50 m from Ann&apos;s end</Label>
      </Win>
      <Win from={L5 - 2}>
        <PathLine pts={[[gx(GB, 0), yA - 4], [gx(GB, 100), yA - 4]]} p={ease(f, wf(scene, 4, 'bob'), 30)} color={GRN} />
        <PathLine pts={bobPath} p={1} color={VIO} />
        <Chip x={300} y={560} start={at(scene, 4)} color={RED} soft size={52}>No pass yet</Chip>
        <Brk x1={gx(GB, 50)} x2={gx(GB, 100)} y={560} color={C.ink} start={gapAt} label="50 m" labelAt={gapAt + 8} up />
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 4, 'toward'), 10) }} width={1920} height={1080}>
          <line x1={gx(GB, 52)} x2={gx(GB, 66)} y1={650} y2={650} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
          <polygon points={`${gx(GB, 66) + 24},650 ${gx(GB, 66)},630 ${gx(GB, 66)},670`} fill={VIO} />
          <line x1={gx(GB, 98)} x2={gx(GB, 84)} y1={650} y2={650} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <polygon points={`${gx(GB, 84) - 24},650 ${gx(GB, 84)},630 ${gx(GB, 84)},670`} fill={GRN} />
        </svg>
      </Win>
    </>
  );
};

const SolMeet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const eighty = wf(scene, 3, 'eighty');
  const t = interpolate(f, [L2 + 10, L2 + 120, L4 - 8, eighty + 6], [2.5, 2.8, 2.8, 3], clamp);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Lane g={GB} start={-20} dim="100 m" dimAt={-20} />
      <Watch t={t} start={-20} reads={[]} />
      <Pair g={GB} mA={aPos(t)} mB={bPos(t)} />
      <EqSplit x={960} y={560} center size={64} end={L2 + 30} parts={[[T`40 + 60`, wf(scene, 0, 'close')], [T`= 100 \text{ m per tick}`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={960} y={650} center size={64} end={L2 + 30} parts={[[T`50 \div 100 =`, wf(scene, 0, 'fifty')], [T`\dfrac{1}{2}`, wf(scene, 0, 'half')], [T`\text{ tick}`, wf(scene, 0, 'half', 0, 6)]]} />
      <Win from={L2} to={eighty}>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 1, 'ann swims'), 10) }} width={1920} height={1080}>
          <line x1={gx(GB, 88)} x2={gx(GB, 80) + 20} y1={485} y2={485} stroke={GRN} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
          <polygon points={`${gx(GB, 80) + 4},485 ${gx(GB, 80) + 30},469 ${gx(GB, 80) + 30},501`} fill={GRN} />
        </svg>
      </Win>
      <Brk x1={gx(GB, 100)} x2={gx(GB, 80)} y={525} color={GRN} start={wf(scene, 1, 'ann swims')} label="20" labelAt={wf(scene, 1, 'twenty')} />
      <EqSplit x={960} y={620} center size={72} lastColor={OK} parts={[[T`100`, wf(scene, 2, 'one hundred')], [T`{}-`, wf(scene, 2, 'minus')], [T`20`, wf(scene, 2, 'twenty')], [T`= 80`, eighty]]} />
      <Label x={gx(GB, 80)} y={178} start={eighty} size={60} weight={900} color={OK}>80 m</Label>
      <Confetti x={gx(GB, 80)} y={360} start={eighty + 4} seed={5} />
      <ChoiceRow x={300} y={760} size={48} start={L4 - 2} tickAt={wf(scene, 3, 'choice')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: distance-vs-time graph ----------
const GX0 = 330, PXT = 300, GY0 = 680, PYM = 4.9;
const tx = (t: number) => GX0 + PXT * t;
const ym = (m: number) => GY0 - PYM * m;
const ANN_BP: [number, number][] = [[0, 0], [2.5, 100], [3, 80]];
const BOB_BP: [number, number][] = [[0, 100], [5 / 3, 0], [3, 80]];
/** The pieces of a zigzag between times t0 and t1, as pixel points. */
const zig = (bp: [number, number][], t0: number, t1: number): string => {
  const val = (t: number) => {
    for (let i = 0; i < bp.length - 1; i++) if (t <= bp[i + 1][0]) return bp[i][1] + ((bp[i + 1][1] - bp[i][1]) * (t - bp[i][0])) / (bp[i + 1][0] - bp[i][0]);
    return bp[bp.length - 1][1];
  };
  const ts = [t0, ...bp.map((b) => b[0]).filter((t) => t > t0 && t < t1), t1];
  return ts.map((t) => `${tx(t)},${ym(val(t))}`).join(' ');
};
const Zig: React.FC<{ bp: [number, number][]; t0?: number; t1: number; color: string; width?: number; op?: number }> = ({ bp, t0 = 0, t1, color, width = 9, op = 1 }) =>
  t1 <= t0 ? null : (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <polyline points={zig(bp, t0, t1)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={op} />
    </svg>
  );

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const axis = wf(scene, 0, 'add');
  const drawT = interpolate(f, [L(2) + 5, L(2) + 45, L(3) + 10, L(3) + 160], [0, 1, 1, 3], clamp);
  const glow = ease(f, wf(scene, 4, 'trips back'), 14);
  const bar1 = wf(scene, 2, 'one length');
  const grow = interpolate(f, [wf(scene, 4, 'one more'), wf(scene, 4, 'three hundred')], [500, 1500], clamp);
  const lbl3 = wf(scene, 4, 'three hundred');
  const cut = wf(scene, 5, 'sixty');
  const colorAt = wf(scene, 5, 'ann gets');
  const l8 = L(7);
  const dot2 = wf(scene, 6, 'twenty');
  const same = wf(scene, 6, 'same spot');
  const barBox: React.CSSProperties = { position: 'absolute', left: GX0, top: 775, height: 64, boxSizing: 'border-box', borderRadius: 14, background: '#dbe5f7', border: `4px solid ${MET}`, display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden' };
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, axis, 14) }} width={1920} height={1080}>
        <line x1={GX0} y1={GY0} x2={GX0 + 940 * ease(f, axis, 22)} y2={GY0} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <line x1={GX0} y1={GY0} x2={GX0} y2={GY0 - 520 * ease(f, axis, 22)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {[1, 2, 3].map((k) => <line key={k} x1={tx(k)} y1={GY0 - 8} x2={tx(k)} y2={GY0 + 8} stroke={C.ink} strokeWidth={5} />)}
        <line x1={GX0} y1={ym(100)} x2={tx(3)} y2={ym(100)} stroke={C.line} strokeWidth={4} strokeDasharray="14 12" />
      </svg>
      <div style={{ opacity: ease(f, axis + 10, 12) }}>
        {[1, 2, 3].map((k) => <div key={k} style={{ position: 'absolute', left: tx(k), top: GY0 + 14, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: '58px' }}>{k}</div>)}
        <div style={{ position: 'absolute', left: tx(3) + 40, top: GY0 + 14, fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: '58px' }}>ticks</div>
        <div style={{ position: 'absolute', left: 310, top: ym(100) - 29, transform: 'translateX(-100%)', fontSize: 48, fontWeight: 900, color: VIO, lineHeight: '58px', whiteSpace: 'nowrap' }}>Bob&apos;s end</div>
        <div style={{ position: 'absolute', left: 310, top: GY0 - 29, transform: 'translateX(-100%)', fontSize: 48, fontWeight: 900, color: GRN, lineHeight: '58px', whiteSpace: 'nowrap' }}>Ann&apos;s end</div>
        <div style={{ position: 'absolute', left: 1300, top: 170, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 900, color: GRN }}><span style={{ width: 60, height: 10, borderRadius: 5, background: GRN }} />Ann</div>
        <div style={{ position: 'absolute', left: 1300, top: 240, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 900, color: VIO }}><span style={{ width: 60, height: 10, borderRadius: 5, background: VIO }} />Bob</div>
      </div>
      <Zig bp={ANN_BP} t1={3} t0={2.5} color={AMB} width={24} op={0.5 * glow} />
      <Zig bp={BOB_BP} t0={5 / 3} t1={3} color={AMB} width={24} op={0.5 * glow} />
      <Zig bp={ANN_BP} t1={Math.min(drawT, 3)} color={GRN} />
      <Zig bp={BOB_BP} t1={Math.min(drawT, 3)} color={VIO} />
      {f >= L(2) + 48 && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><circle cx={tx(1)} cy={ym(40)} r={16 * Math.min(1, pop(f, L(2) + 48))} fill="#fff" stroke={C.ink} strokeWidth={7} /></svg>}
      <EqSplit x={1290} y={400} size={64} end={L(5)} parts={[[T`40 : 60`, wf(scene, 1, 'forty')], [T`= 2 : 3`, wf(scene, 1, 'two')]]} />
      {/* bar under the graph */}
      <Win from={bar1 - 4} to={cut}>
        <div style={{ ...barBox, width: grow }}>
          <span style={{ opacity: 1 - ease(f, lbl3 - 6, 6) }}>together: 1 length</span>
          <span style={{ position: 'absolute', left: 20, opacity: ease(f, lbl3, 8) }}>together: 3 lengths = 300 m</span>
        </div>
      </Win>
      <Win from={cut} to={l8}>
        {[0, 1, 2, 3, 4].map((i) => {
          const on = f >= colorAt;
          const col = i < 2 ? GRN : VIO;
          const st = cut + i * 5;
          return (
            <div key={i} style={{ position: 'absolute', left: GX0 + i * 300, top: 775, width: 300, height: 64, boxSizing: 'border-box', borderRadius: i === 0 ? '14px 0 0 14px' : i === 4 ? '0 14px 14px 0' : 0, background: on ? (i < 2 ? 'rgba(12,194,129,0.28)' : 'rgba(123,97,255,0.22)') : '#dbe5f7',
              border: `4px solid ${on ? col : MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: on ? col : C.ink, opacity: ease(f, st, 8) }}>60</div>
          );
        })}
      </Win>
      <EqSplit x={1290} y={480} size={64} parts={[[T`2 \times 60 =`, wf(scene, 5, 'two parts')], [T`120`, wf(scene, 5, 'one hundred twenty')]]} lastColor={GRN} />
      <EqSplit x={1290} y={600} size={62} parts={[[<span key="u" style={{ color: GRN }}>100 up</span>, wf(scene, 6, 'one hundred')], [<span key="d" style={{ color: GRN }}>+ 20 down</span>, wf(scene, 6, 'twenty')]]} />
      {f >= dot2 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={tx(3)} cy={ym(80)} r={20 * Math.min(1, pop(f, dot2))} fill={f >= same ? OK : '#fff'} stroke={f >= same ? OK : C.ink} strokeWidth={7} />
          {f >= same && <path d={`M ${tx(3) - 9} ${ym(80)} l 6 7 l 12 -14`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
      )}
      <Label x={tx(3) + 30} y={ym(80) + 26} center={false} start={dot2 + 6} size={48} color={OK}>80</Label>
      <Chip x={960} y={768} center start={l8 + 4} color={GRN} size={48}>Messy steps? Add the lengths.</Chip>
    </>
  );
};

// ---------- traps ----------
const GT: Geo = { x0: 260, y: 190, ppm: 14, h: 70 };
const TrapCard: React.FC<{ start: number; end?: number }> = ({ start, end }) => <Card x={240} y={520} w={1560} h={260} start={start} end={end} />;
const Title: React.FC<{ s: string; start: number; end?: number; strike?: number }> = ({ s, start, end, strike }) => (
  <>
    <Label x={300} y={540} center={false} start={start} end={end} size={62} weight={900} color={RED}>{s}</Label>
    {strike !== undefined && <Strike x={296} y={582} w={440} start={strike} end={end} />}
  </>
);
const Pin: React.FC<{ g: Geo; m: number; color: string; start: number; end?: number; label?: string }> = ({ g, m, color, start, end = INF, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x = gx(g, m);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x} x2={x} y1={g.y - 8} y2={g.y + g.h + 8} stroke={color} strokeWidth={8} />
        <circle cx={x} cy={g.y + g.h / 2} r={17} fill={color} stroke="#fff" strokeWidth={4} />
      </svg>
      {label && <div style={{ position: 'absolute', left: x, top: g.y + g.h + 10, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: '58px' }}>{label}</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const by = 385;
  return (
    <>
      <Lane g={GT} />
      <Pin g={GT} m={80} color={OK} start={-20} />
      {/* A */}
      <TrapCard start={L(0)} end={L(1)} />
      <Title s="Choice A: 20" start={L(0)} end={L(1)} strike={wf(scene, 0, 'but')} />
      <Brk x1={gx(GT, 80)} x2={gx(GT, 100)} y={by} color={RED} start={wf(scene, 0, 'twenty')} end={L(1)} label="20" />
      <Label x={300} y={640} center={false} start={wf(scene, 0, 'far end')} end={L(1)} size={50} weight={800}>measured from the far end</Label>
      {/* B */}
      <TrapCard start={L(1)} end={L(2)} />
      <Title s="Choice B: 40" start={L(1)} end={L(2)} strike={wf(scene, 1, 'the question')} />
      <Pin g={GT} m={40} color={RED} start={wf(scene, 1, 'first pass')} end={L(3)} label="1st pass" />
      <Brk x1={gx(GT, 0)} x2={gx(GT, 40)} y={by} color={RED} start={wf(scene, 1, 'forty')} end={L(2)} label="40" />
      <Label x={300} y={640} center={false} start={wf(scene, 1, 'first pass')} end={L(2)} size={50} weight={800}>the 1st pass, not the 2nd</Label>
      {/* C */}
      <TrapCard start={L(2)} end={L(3)} />
      <Title s="Choice C: 60" start={L(2)} end={L(3)} strike={wf(scene, 2, 'what')} />
      <Brk x1={gx(GT, 40)} x2={gx(GT, 100)} y={by} color={RED} start={wf(scene, 2, 'sixty')} end={L(3)} label="60" />
      <Label x={300} y={640} center={false} start={wf(scene, 2, 'measured')} end={L(3)} size={50} weight={800}>measured from Bob&apos;s end</Label>
      {/* E */}
      <TrapCard start={L(3)} end={L(5)} />
      <Title s="Choice E: 90" start={L(3)} end={L(5)} strike={wf(scene, 4, 'not')} />
      <EqSplit x={300} y={612} size={64} end={L(5)} parts={[[<span key="a" style={{ color: GRN }}>Ann:</span>, wf(scene, 3, 'ann')], [T`100`, wf(scene, 3, 'one hundred')], [T`{}+ 10`, wf(scene, 3, 'plus')], [T`= 110`, wf(scene, 3, 'one hundred', 0, 0, 1)]]} />
      <EqSplit x={300} y={692} size={64} end={L(5)} parts={[[<span key="b" style={{ color: VIO }}>Bob:</span>, wf(scene, 4, 'bob')], [T`100`, wf(scene, 4, 'one hundred')], [T`{}+ 90`, wf(scene, 4, 'plus')], [T`= 190`, wf(scene, 4, 'one hundred', 0, 0, 1)]]} />
      <Eq x={1000} y={652} tex={T`110 : 190 \neq 2 : 3`} size={64} start={wf(scene, 4, 'not')} end={L(5)} />
      <Cross x={1740} y={690} start={wf(scene, 4, 'three')} end={L(5)} />
      {/* habit */}
      <Chip x={960} y={580} center start={wf(scene, 5, 'which')} color={GRN} soft size={56}>Which end is it measured from?</Chip>
    </>
  );
};

// ---------- the new pool ----------
const GV: Geo = { x0: 540, y: 520, ppm: 14, h: 90 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m25 = sq(scene, 1, 'twenty-five')[0];
  const g = ease(f, m25, 25);
  return (
    <>
      <QCard y={125} w={1800} sz={48} variant m1={wf(scene, 0, 'sixty')} m2={m25} />
      <Lane g={GV} L={60} dim="60 m" dimAt={wf(scene, 0, 'sixty')} />
      <Pair g={GV} mA={25 * g} mB={60 - 35 * g} />
      <Brk x1={gx(GV, 0)} x2={gx(GV, 25)} y={GV.y + GV.h + 100} color={GRN} start={m25} label="25 m from Ann's end" labelAt={m25 + 6} />
      <Q x={960} y={330} start={wf(scene, 1, 'how')} size={110} />
    </>
  );
};

const GP2: Geo = { x0: 300, y: 650, ppm: 10, h: 70 };
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} y={125} sz={48} variant />
    <Lane g={GP2} L={60} walls="below" />
    <Pair g={GP2} mA={25} mB={25} />
    <div style={{ position: 'absolute', left: gx(GP2, 25), top: 585, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', lineHeight: '58px' }}>25 m</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const GV2: Geo = { x0: 540, y: 300, ppm: 14, h: 120 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const t = interpolate(f, [L(2) + 7, L(2) + 61, L(2) + 193, L(3) + 14], [0, 2.4, 2.9, 3], clamp);
  const m45 = sq(scene, 3, 'forty-five')[0];
  const end = lineEnd(scene, 3);
  return (
    <>
      <Lane g={GV2} L={60} dim="60 m" dimAt={-20} start={-20} />
      <Pair g={GV2} mA={swim(false, 25, 60, t)} mB={swim(true, 35, 60, t)} />
      <EqSplit x={960} y={560} center size={66} end={L(1)} parts={[[T`3 \times 60`, wf(scene, 0, 'three')], [T`= 180`, wf(scene, 0, 'eighty')]]} />
      <EqSplit x={960} y={540} center size={66} end={L(2)} parts={[[T`\text{total} \times 3`, wf(scene, 1, 'total')], [T`,\ \text{each share} \times 3`, wf(scene, 1, 'each')]]} />
      <EqSplit x={960} y={650} center size={66} end={L(2)} parts={[[T`3 \times 25`, wf(scene, 1, 'three')], [T`= 75`, sq(scene, 1, 'seventy-five')[0]]]} />
      <Brk x1={gx(GV2, 0)} x2={gx(GV2, 60)} y={520} color={GRN} start={wf(scene, 2, 'sixty')} label="60" labelAt={wf(scene, 2, 'sixty') + 10} />
      <Brk x1={gx(GV2, 60)} x2={gx(GV2, 45)} y={620} color={GRN} start={wf(scene, 2, 'plus')} label="15" labelAt={wf(scene, 2, 'fifteen')} />
      <EqSplit x={960} y={715} center size={72} lastColor={OK} parts={[[T`60`, wf(scene, 2, 'sixty', 0, 0, 1)], [T`{}-`, wf(scene, 2, 'minus')], [T`15`, wf(scene, 2, 'fifteen', 0, 0, 1)], [T`= 45`, m45]]} />
      <Label x={gx(GV2, 45)} y={178} start={m45} size={60} weight={900} color={OK}>45 m</Label>
      <Confetti x={gx(GV2, 45)} y={360} start={m45 + 4} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'add')} end={L2} size={74} weight={900}>Add both swims</Label>
      <Chip x={960} y={380} center start={wf(scene, 0, 'split')} end={L2} color={GRN} size={62}>split by the speed ratio</Chip>
      <Label x={960} y={260} start={wf(scene, 1, 'trace')} end={L3 + 400} size={74} weight={900} color={VIO}>Trace wall by wall</Label>
      <Chip x={960} y={400} center start={wf(scene, 1, 'wall', 0, 0, 1)} end={L3 + 400} color={VIO} soft size={62}>find the spot</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you in the pool!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tick': SolTick,
  'sol1-walls': SolWalls,
  'sol1-meet': SolMeet,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale lane, the 40 m first-pass mark and a floating "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spot #2', <span key="u" style={{ color: RED }}>= ?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 330, top: 10, transform: 'translateX(-50%) rotate(-6deg)', fontSize: 220, fontWeight: 900, color: AMB, lineHeight: 1 }}>?</div>
      <div style={{ position: 'absolute', left: 30, top: 230, fontSize: 56, fontWeight: 900, color: GRN }}>Ann</div>
      <div style={{ position: 'absolute', right: 30, top: 230, fontSize: 56, fontWeight: 900, color: VIO }}>Bob</div>
      <div style={{ position: 'absolute', left: 30, top: 310, width: 600, height: 100, borderRadius: 14, background: '#e6f6fb', border: '5px solid #9ed3e6', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 26, top: 304, width: 14, height: 112, borderRadius: 6, background: GRN }} />
      <div style={{ position: 'absolute', left: 620, top: 304, width: 14, height: 112, borderRadius: 6, background: VIO }} />
      <Tok x={222} y={338} r={24} color={GRN} />
      <Tok x={222} y={388} r={24} color={VIO} />
      <div style={{ position: 'absolute', left: 30, top: 440, width: 192, height: 8, borderRadius: 4, background: GRN }} />
      <div style={{ position: 'absolute', left: 30, top: 428, width: 8, height: 32, borderRadius: 4, background: GRN }} />
      <div style={{ position: 'absolute', left: 214, top: 428, width: 8, height: 32, borderRadius: 4, background: GRN }} />
      <div style={{ position: 'absolute', left: 126, top: 458, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>40 m</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
