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

export const SLUG = '2026-12-15-five-spot-circle-hop';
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
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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


// ---------- the five-spot circle ----------
type Cfg = { cx: number; cy: number; s: number };
const RR = 260;
const ang = (k: number) => ((-90 + 72 * k) * Math.PI) / 180;
const sp = (c: Cfg, k: number) => ({ x: c.cx + RR * c.s * Math.cos(ang(k)), y: c.cy + RR * c.s * Math.sin(ang(k)) });
const SRAD = (c: Cfg) => Math.max(46 * c.s, 40);
const outPt = (c: Cfg, k: number, dist: number) => {
  const p = sp(c, k);
  return { x: p.x + Math.cos(ang(k)) * dist, y: p.y + Math.sin(ang(k)) * dist };
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpCfg = (a: Cfg, b: Cfg, t: number): Cfg => ({ cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), s: lerp(a.s, b.s, t) });

/** Clockwise hop of d spots from spot a: a circular arc bulging outward, drawn between the two spot rims. */
const arcG = (c: Cfg, a: number, d: number) => {
  const A = sp(c, a);
  const B = sp(c, a + d);
  const R = RR * c.s;
  const mid = ang(a + d / 2);
  const u = { x: Math.cos(mid), y: Math.sin(mid) };
  const half = (Math.PI / 5) * d;
  const peak = R * (1.25 + 0.15 * d);
  const hh = peak - R * Math.cos(half); // sagitta over the chord
  const hc = R * Math.sin(half); // half chord
  const r = (hh * hh + hc * hc) / (2 * hh);
  const k = R * Math.cos(half) + hh - r;
  const O = { x: c.cx + k * u.x, y: c.cy + k * u.y };
  const thA = Math.atan2(A.y - O.y, A.x - O.x);
  let sweep = Math.atan2(B.y - O.y, B.x - O.x) - thA;
  while (sweep <= 0) sweep += 2 * Math.PI;
  const at_ = (t: number) => ({ x: O.x + r * Math.cos(thA + sweep * t), y: O.y + r * Math.sin(thA + sweep * t) });
  // trim both ends until the curve clears the spot disks
  const clr = SRAD(c) + 6;
  let t0 = 0;
  let t1 = 1;
  while (t0 < 0.5 && Math.hypot(at_(t0).x - A.x, at_(t0).y - A.y) < clr) t0 += 0.004;
  while (t1 > 0.5 && Math.hypot(at_(t1).x - B.x, at_(t1).y - B.y) < clr) t1 -= 0.004;
  const P0 = at_(t0);
  const P1 = at_(t1);
  const th1 = thA + sweep * t1;
  const te = Math.atan2(Math.cos(th1), -Math.sin(th1));
  const Q = at_(0.5);
  const large = sweep * (t1 - t0) > Math.PI ? 1 : 0;
  return { A, B, Q, E: P1, te, at: at_, path: `M${P0.x},${P0.y} A${r},${r} 0 ${large} 1 ${P1.x},${P1.y}` };
};

type Stop = { f: number; k: number; mode?: 'hop' | 'put' };
type Hp = { lo?: number; a: number; d: number; from: number; dur?: number; to?: number; color?: string; label?: React.ReactNode; labelFrom?: number; dashed?: boolean };
type Fx = { k: number; kind: 'passed' | 'flash'; color?: string; from: number; to?: number };
type Tg = { k: number; text: React.ReactNode; color: string; from: number; to?: number; pos?: 'out' | 'c'; pulse?: number[]; soft?: boolean; dist?: number };

const NEUT_ARC = '#8d9ab3';

const Fig: React.FC<{
  cfg: Cfg;
  w?: number;
  h?: number;
  home?: boolean;
  trap?: boolean;
  tags?: Tg[];
  fx?: Fx[];
  arcs?: Hp[];
  stops?: Stop[];
  token?: boolean;
  lap?: number;
  clock?: boolean;
  fill?: { k: number; color: string; from: number }[];
}> = ({ cfg, w = 1920, h = 1080, home = true, trap = true, tags = [], fx = [], arcs = [], stops = [], token = true, lap, clock = true, fill = [] }) => {
  const f = useCurrentFrame();
  const R = RR * cfg.s;
  const sr = SRAD(cfg);
  const tr = Math.max(26 * cfg.s, 20);
  // token state
  let cur: Stop = { f: -1e9, k: 0, mode: 'put' };
  let prevK = 0;
  let last = 0;
  for (const st of stops) {
    if (f >= st.f) { prevK = last; cur = st; }
    last = st.k;
  }
  let tx = sp(cfg, cur.k).x;
  let ty = sp(cfg, cur.k).y;
  let tScale = 1;
  let tOp = 1;
  let lift = 0;
  if (cur.f > -1e8) {
    const t = ease(f, cur.f, 16);
    if (cur.mode === 'hop') {
      const d = (((cur.k - prevK) % 5) + 5) % 5;
      if (d > 0) {
        const g = arcG(cfg, prevK, d);
        const p = g.at(t);
        tx = p.x;
        ty = p.y;
        lift = Math.sin(Math.PI * t);
        tScale = 1 + 0.25 * lift;
      }
    } else {
      tOp = ease(f, cur.f, 6);
      tScale = pop(f, cur.f);
    }
  }
  const arcEls = arcs.map((a, i) => {
    const g = arcG(cfg, a.a, a.d);
    const dur = a.dur ?? 14;
    const p = ease(f, a.from, dur);
    const op = f < a.from ? 0 : 1 - ease(f, (a.to ?? INF) - 8, 8);
    const ta = g.te;
    const col = a.color ?? NEUT_ARC;
    return { g, p, op, col, ta, a, i };
  });
  return (
    <>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={cfg.cx} cy={cfg.cy} r={R} fill="none" stroke="#d6dae6" strokeWidth={4} />
        {lap !== undefined && (
          <circle cx={cfg.cx} cy={cfg.cy} r={R} fill="none" stroke={VIO} strokeWidth={9} pathLength={1}
            opacity={ease(f, lap, 6) * (1 - ease(f, lap + 38, 10))} transform={`rotate(-90 ${cfg.cx} ${cfg.cy})`} style={{ strokeDasharray: `${ease(f, lap, 34) * 0.98} 1` }} />
        )}
        {clock && (() => {
          const r2 = R * 1.14;
          const a0 = (-76 * Math.PI) / 180;
          const a1 = (-50 * Math.PI) / 180;
          const p0 = { x: cfg.cx + r2 * Math.cos(a0), y: cfg.cy + r2 * Math.sin(a0) };
          const p1 = { x: cfg.cx + r2 * Math.cos(a1), y: cfg.cy + r2 * Math.sin(a1) };
          const ta = a1 + Math.PI / 2;
          const hx = (u: number, v: number) => `${p1.x + Math.cos(ta) * u - Math.sin(ta) * v},${p1.y + Math.sin(ta) * u + Math.cos(ta) * v}`;
          return (
            <g opacity={0.55}>
              <path d={`M${p0.x},${p0.y} A${r2},${r2} 0 0 1 ${p1.x},${p1.y}`} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
              <polygon points={`${hx(18, 0)} ${hx(-6, 13)} ${hx(-6, -13)}`} fill={C.muted} />
            </g>
          );
        })()}
        {arcEls.map(({ g, p, op, col, ta, a, i }) => (
          <g key={i} opacity={op}>
            <path d={g.path} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={a.dashed ? '0.03 0.025' : 1} strokeDashoffset={1 - p} />
            {p > 0.97 && <polygon points={`0,0 -20,-12 -20,12`} fill={col} transform={`translate(${g.E.x},${g.E.y}) rotate(${(ta * 180) / Math.PI})`} />}
          </g>
        ))}
        {[0, 1, 2, 3, 4].map((k) => {
          const p = sp(cfg, k);
          const isHome = k === 0 && home;
          const isTrap = k === 4 && trap;
          const fl = fill.find((x) => x.k === k && f >= x.from);
          const stroke = isHome ? OK : isTrap ? RED : '#b9bfd0';
          return (
            <g key={k}>
              <circle cx={p.x} cy={p.y} r={sr} fill={fl ? fl.color : '#fff'} stroke={stroke} strokeWidth={isHome || isTrap ? 9 : 5} />
              <text x={p.x} y={p.y + 2} fontSize={48} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={fl ? '#fff' : C.ink} fontFamily="Nunito, sans-serif">{k}</text>
            </g>
          );
        })}
        {fx.map((x, i) => {
          const p = sp(cfg, x.k);
          if (f < x.from || f >= (x.to ?? INF)) return null;
          if (x.kind === 'passed') {
            const o = ease(f, x.from, 8) * (1 - ease(f, (x.to ?? INF) - 8, 8));
            return <circle key={i} cx={p.x} cy={p.y} r={sr + 9} fill="none" stroke="#6b7385" strokeWidth={6} strokeDasharray="12 10" opacity={o} />;
          }
          const t = Math.min(1, (f - x.from) / 26);
          return <circle key={i} cx={p.x} cy={p.y} r={sr + 6 + 34 * t} fill="none" stroke={x.color ?? OK} strokeWidth={10 * (1 - t) + 2} opacity={1 - t * 0.6} />;
        })}
        {token && (
          <g opacity={tOp} transform={`translate(${tx},${ty - 14 * lift}) scale(${tScale})`}>
            <circle r={tr} fill={VIO} stroke="#fff" strokeWidth={5} />
            <circle r={tr * 0.45} fill="rgba(255,255,255,0.35)" />
          </g>
        )}
      </svg>
      {arcEls.map(({ g, a, i }) => {
        if (a.label === undefined) return null;
        const lf = a.labelFrom ?? a.from;
        if (f < lf || f >= (a.to ?? INF)) return null;
        const m = g.at(0.5);
        const dx = m.x - cfg.cx, dy = m.y - cfg.cy;
        const n = Math.hypot(dx, dy) || 1;
        return (
          <div key={`l${i}`} style={{ position: 'absolute', left: m.x + (dx / n) * (a.lo ?? 44), top: m.y + (dy / n) * (a.lo ?? 44), transform: `translate(-50%, -50%) scale(${pop(f, lf)})`, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${a.color ?? NEUT_ARC}`, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, color: C.ink, opacity: 1 - ease(f, (a.to ?? INF) - 8, 8) }}>
            {a.label}
          </div>
        );
      })}
      {tags.map((t, i) => {
        if (f < t.from || f >= (t.to ?? INF)) return null;
        const pt = t.pos === 'c' ? { x: cfg.cx, y: cfg.cy } : outPt(cfg, t.k, sr + (t.dist ?? 56) + (t.k === 4 && t.text === 'trap' ? 20 : 0));
        const pl = (t.pulse ?? []).reduce((s, pf) => s + Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pf) / 22))), 0);
        return (
          <div key={`t${i}`} style={{ position: 'absolute', left: pt.x, top: pt.y, transform: `translate(-50%, -50%) scale(${pop(f, t.from) * (1 + 0.16 * pl)})`, whiteSpace: 'nowrap', background: t.soft ? '#fff' : t.color, color: t.soft ? t.color : '#fff', border: t.soft ? `4px solid ${t.color}` : 'none', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)', opacity: 1 - ease(f, (t.to ?? INF) - 8, 8) }}>
            {t.text}
          </div>
        );
      })}
    </>
  );
};
const HOMETRAP = (from = 0): Tg[] => [
  { k: 0, text: 'home', color: OK, from },
  { k: 4, text: 'trap', color: RED, from },
];

/** A chip beside a spot (outward), e.g. the P labels. */
const SpotChip: React.FC<{ cfg: Cfg; k: number; dist: number; start: number; end?: number; children: React.ReactNode; color?: string }> = ({ cfg, k, dist, start, end = INF, children, color = VIO }) => {
  const p = outPt(cfg, k, SRAD(cfg) + dist);
  return (
    <Chip x={p.x} y={p.y - 36} center start={start} end={end} color={color} soft size={48}>
      {children}
    </Chip>
  );
};
const Pn = (n: number) => T`\textcolor{#7b61ff}{P_${n}}`;
const dfr = (a: string | number, b: string | number) => T`\dfrac{${a}}{${b}}`;
const PROMPT_TXT = 'Five spots numbered 0, 1, 2, 3, 4 are arranged in clockwise order around a circle. A token starts at spot 0. Each turn, it moves 1, 2, or 3 spots clockwise, each with probability';
const CHOICES = [dfr(28, 81), dfr(28, 69), dfr(10, 23), dfr(11, 23), dfr(44, 81)];

const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; start?: number }> = ({ x, y, w, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const sz = 48;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, start, 8) }}>
      {m1 >= INF ? 'Five spots numbered 0, 1, 2, 3, 4 are arranged in clockwise order around a circle.' : <Mark on={m1}>Five spots numbered 0, 1, 2, 3, 4 are arranged in clockwise order around a circle.</Mark>}
      {' '}A token starts at spot 0. Each turn, it moves 1, 2, or 3 spots clockwise, each with probability 1/3.{' '}
      {m2 >= INF ? 'What is the probability that the token lands on spot 0 again (after at least one turn) before it ever lands on spot 4?' : <Mark on={m2}>What is the probability that the token lands on spot 0 again (after at least one turn) before it ever lands on spot 4?</Mark>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; size?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- layouts ----------
const FIG_INTRO: Cfg = { cx: 960, cy: 500, s: 1.1 };
const FIG_Q: Cfg = { cx: 350, cy: 430, s: 0.65 };
const FIG_L: Cfg = { cx: 430, cy: 470, s: 0.8 };
const FIG_S: Cfg = { cx: 340, cy: 420, s: 0.62 };
const FIG_P: Cfg = { cx: 1620, cy: 250, s: 0.32 };
const gcol = (t: React.ReactNode) => <span style={{ color: OK }}>{t}</span>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const hop = wf(scene, 0, 'token', 0, 8);
  const back = scene.frames - 26;
  return (
    <>
      <Fig cfg={FIG_INTRO} tags={HOMETRAP(0)} arcs={[{ a: 0, d: 2, from: hop, to: back + 6, color: VIO }]} stops={[{ f: hop, k: 2, mode: 'hop' }, { f: back, k: 0, mode: 'put' }]} />
      <Chip x={1650} y={380} center start={wf(scene, 0, 'five')} color={GRN} size={56}>5 spots</Chip>
      <Chip x={1650} y={530} center start={wf(scene, 0, 'one trap', 1, -4)} color={VIO} size={56}>Your answer?</Chip>
    </>
  );
};

// ---------- question / asked ----------
const QStage: React.FC<{ scene: Scene; mode: 'question' | 'asked' }> = ({ scene, mode }) => {
  const f = useCurrentFrame();
  const q = mode === 'question';
  const cfg = q ? lerpCfg(FIG_INTRO, FIG_Q, ease(f, 0, 26)) : FIG_Q;
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const tags: Tg[] = HOMETRAP(0);
  let fx: Fx[] = [];
  let arcs: Hp[] = [];
  let stops: Stop[] = [];
  let pulses: number[] = [];
  if (q) {
    const z = w(1, 'zero'), fo = w(1, 'four');
    fx = [0, 1, 2, 3, 4].map((k) => ({ k, kind: 'flash' as const, color: VIO, from: Math.round(z + ((fo - z) * k) / 4), to: Math.round(z + ((fo - z) * k) / 4) + 28 }));
    const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
    const e3 = at(scene, 5);
    arcs = [1, 2, 3].map((d) => ({
      a: 0, d, from: w(2, d === 1 ? 'moves one' : d === 2 ? 'two' : 'or three', d === 1 ? 1 : 0, d === 1 ? 0 : 0) + (d === 3 ? 2 : 0),
      color: NEUT_ARC, to: e3,
      label: <>{`+${d}`}</>,
      lo: 84,
    }));
    arcs.forEach((a) => { if (f >= L4) { a.label = <Tex tex={dfr(1, 3)} size={48} />; a.lo = 70; } });
    stops = [];
    tags[0].pulse = [L5 + 6]; tags[1].pulse = [L5 + 40];
    void L3;
    pulses = sq(scene, 5, 'twenty-eight twenty-eight ten eleven forty-four');
  } else {
    const hm = w(0, 'home'), tp = w(0, 'trap'), ps = w(0, 'over', 0, 6);
    tags[0].pulse = [hm]; tags[1].pulse = [tp];
    const land = ps + 18;
    stops = [{ f: ps - 14, k: 1, mode: 'put' }, { f: ps, k: 3, mode: 'hop' }, { f: scene.frames - 8, k: 0, mode: 'put' }];
    arcs = [{ a: 1, d: 2, from: ps, color: VIO, to: scene.frames - 6 }];
    fx = [{ k: 2, kind: 'passed', from: ps + 8, to: scene.frames - 6 }];
    tags.push({ k: 2, text: 'passed', color: '#6b7385', soft: true, from: ps + 8, to: scene.frames - 6, dist: 62 });
    tags.push({ k: 3, text: 'landed', color: VIO, from: land, to: scene.frames - 6, dist: 62 });
  }
  return (
    <>
      <Fig cfg={cfg} tags={tags} fx={fx} arcs={arcs} stops={stops} />
      <QCard x={860} y={140} w={1020} m1={q ? w(1, 'five spots') : INF} m2={q ? w(4, 'lands') : INF} />
      <ChoiceRow x={60} y={700} start={q ? 16 : 0} pulses={pulses} />
    </>
  );
};
const Question: SceneComponent = ({ scene }) => <QStage scene={scene} mode="question" />;
const Asked: SceneComponent = ({ scene }) => <QStage scene={scene} mode="asked" />;

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig cfg={FIG_P} tags={[]} />
    <QCard x={60} y={140} w={1260} />
    <ChoiceRow x={60} y={690} />
    <Countdown scene={scene} seconds={5} x={1620} y={620} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const ROWX = 940;
const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const pf = [w(0, 'p one'), w(0, 'p two'), w(0, 'p three')];
  const sf = [w(0, 'spots one', 1), wf(scene, 0, 'two', 0, 0, 1), w(0, 'and three', 1)];
  const a1 = w(1, 'lands on one', 2), a2 = w(1, 'two');
  const ar = (d: number, from: number): Hp => ({ a: 0, d, from, color: NEUT_ARC, label: <Tex tex={dfr(1, 3)} size={48} /> });
  return (
    <>
      <Fig cfg={FIG_L} tags={HOMETRAP(0)} fx={[1, 2, 3].map((k, i) => ({ k, kind: 'flash' as const, color: VIO, from: sf[i], to: sf[i] + 28 }))}
        arcs={[ar(1, a1), ar(2, a2 + 0), ar(3, w(1, 'or three'))]} />
      {[1, 2, 3].map((k, i) => {
        const m = ease(f, at(scene, 1) + 4, 16);
        const dd = k === 1 ? 100 : 78;
        return (
          <div key={k} style={{ opacity: 1 - 0.7 * ease(f, at(scene, 1) + 4, 14) }}>
            <SpotChip cfg={FIG_L} k={k} dist={dd} start={pf[i]}><Tex tex={m > 0.5 ? Pn(k) : T`${Pn(k)} ?`} size={52} /></SpotChip>
          </div>
        );
      })}
      {[1, 2, 3].map((k, i) => (
        <Eq key={k} x={ROWX} y={190 + i * 100} start={pf[i] + 4} tex={T`${Pn(k)} = \text{chance from spot } ${k}`} size={52} />
      ))}
      <EqSplit x={ROWX} y={560} size={64} parts={[[T`\text{answer} =`, wf(scene, 1, 'the answer')], [T`\dfrac{${Pn(1)} + ${Pn(2)} + ${Pn(3)}}{3}`, wf(scene, 1, 'averages')]]} />
      <Label x={ROWX + 260} y={780} center size={48} color={C.muted} start={wf(scene, 1, 'equally')}>each first move: equally likely</Label>
    </>
  );
};

const ROWY = [190, 330, 470];
const Moves: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const ls = (i: number) => at(scene, i);
  const le = (i: number) => at(scene, i) + scene.lines[i].frames + 4;
  const HS = 16;
  // hop helper: arc + stop
  const stops: Stop[] = [
    { f: w(0, 'spot two'), k: 2, mode: 'put' },
    { f: w(0, 'one step', 0, -4), k: 3, mode: 'hop' },
    { f: w(0, 'two steps', 0, -8), k: 2, mode: 'put' },
    { f: w(0, 'land on', 0, -6), k: 4, mode: 'hop' },
    { f: ls(1) + 4, k: 2, mode: 'put' },
    { f: w(1, 'and land', 0, -2), k: 0, mode: 'hop' },
    { f: ls(3) + 6, k: 3, mode: 'put' },
    { f: w(3, 'one step', 0, -2), k: 4, mode: 'hop' },
    { f: w(3, 'and two', 0, -6), k: 3, mode: 'put' },
    { f: w(3, 'steps land', 0, 0), k: 0, mode: 'hop' },
    { f: ls(4) + 4, k: 3, mode: 'put' },
    { f: w(4, 'land on', 0, 0), k: 1, mode: 'hop' },
    { f: ls(6) + 4, k: 1, mode: 'put' },
    { f: w(6, 'two', 0, -14), k: 2, mode: 'hop' },
    { f: w(6, 'two', 0, 4), k: 1, mode: 'put' },
    { f: w(6, 'three', 0, -16), k: 3, mode: 'hop' },
    { f: w(6, 'three', 0, 4), k: 1, mode: 'put' },
    { f: w(6, 'or the', 0, 0), k: 4, mode: 'hop' },
  ];
  const arcs: Hp[] = [
    { a: 2, d: 1, from: stops[1].f, to: le(0) - 40, color: NEUT_ARC },
    { a: 2, d: 2, from: stops[3].f, to: le(0), color: RED },
    { a: 2, d: 3, from: stops[5].f, to: le(1), color: OK },
    { a: 3, d: 1, from: stops[7].f, to: stops[9].f, color: RED },
    { a: 3, d: 2, from: stops[9].f, to: le(3), color: OK },
    { a: 3, d: 3, from: w(4, 'jump'), dur: 90, to: le(4), color: VIO },
    { a: 1, d: 1, from: stops[13].f, to: stops[14].f + 6, color: NEUT_ARC },
    { a: 1, d: 2, from: stops[15].f, to: stops[16].f + 6, color: NEUT_ARC },
    { a: 1, d: 3, from: stops[17].f, to: le(6), color: RED },
  ];
  const fx: Fx[] = [
    { k: 4, kind: 'flash', color: RED, from: stops[3].f + HS - 2 },
    { k: 0, kind: 'flash', color: OK, from: stops[5].f + HS - 2 },
    { k: 4, kind: 'passed', from: w(1, 'four'), to: le(1) },
    { k: 3, kind: 'passed', from: w(1, 'four'), to: le(1) },
    { k: 4, kind: 'flash', color: RED, from: stops[7].f + HS - 2 },
    { k: 0, kind: 'flash', color: OK, from: stops[9].f + HS - 2 },
    { k: 4, kind: 'passed', from: stops[9].f + 4, to: stops[9].f + 22 },
    { k: 4, kind: 'passed', from: w(4, 'four'), to: le(4) },
    { k: 0, kind: 'passed', from: w(4, 'zero'), to: le(4) },
    { k: 1, kind: 'flash', color: VIO, from: stops[11].f + HS - 2 },
    { k: 4, kind: 'flash', color: RED, from: stops[17].f + HS - 2 },
  ];
  const aha = stops[11].f + HS - 2;
  const tags: Tg[] = [
    ...HOMETRAP(0),
    { k: 0, text: 'passed', pos: 'c', color: '#6b7385', soft: true, from: w(4, 'four'), to: le(4) },
    { k: 1, text: 'lands on 1!', color: VIO, from: aha, to: le(4), dist: 130 },
  ];
  tags[0].pulse = [stops[5].f + HS];
  return (
    <>
      <Fig cfg={FIG_L} tags={tags} arcs={arcs} stops={stops} fx={fx} />
      <EqSplit x={ROWX} y={ROWY[0]} size={60} parts={[[T`${Pn(2)} =`, w(2, 'p two')], [T`(${Pn(3)}`, w(2, 'p three')], [T`{}+ ${gc(1)})`, w(2, 'plus')], [T`/ 3`, w(2, 'over three')]]} />
      <EqSplit x={ROWX} y={ROWY[1]} size={60} parts={[[T`${Pn(3)} =`, w(5, 'p three')], [T`(${gc(1)}`, w(5, 'equals one', 1)], [T`{}+ ${Pn(1)})`, w(5, 'plus')], [T`/ 3`, w(5, 'over three')]]} />
      <EqSplit x={ROWX} y={ROWY[2]} size={60} parts={[[T`${Pn(1)} =`, w(6, 'p one')], [T`(${Pn(2)}`, w(6, 'p two')], [T`{}+ ${Pn(3)})`, w(6, 'plus p three')], [T`/ 3`, w(6, 'over three')]]} />
    </>
  );
};

const FIG_S2: Cfg = { cx: 380, cy: 372, s: 0.55 };
const RX2 = 1100;
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L3 = at(scene, 2), L4 = at(scene, 4), L6 = at(scene, 6);
  const end = lineEnd(scene, 7);
  const fl = w(0, 'put p three');
  const flyP = ease(f, fl + 6, 26);
  const chipVals: [number, number, string][] = [[1, w(4, 'seven', 1), '7/23'], [3, w(5, 'ten'), '10/23'], [2, w(5, 'eleven'), '11/23']];
  return (
    <>
      <Fig cfg={FIG_S2} tags={[{ k: 0, text: 'home', color: OK, from: 0, dist: 34 }, { k: 4, text: 'trap', color: RED, from: 0 }]} />
      {[1, 2, 3].map((k) => {
        const v = chipVals.find((c) => c[0] === k)!;
        const on = f >= v[1];
        if (on && k !== 1) {
          // value chips: side by side under spots 3 and 2, clear of each other and of the choice row
          const c = k === 3 ? { x: 215, y: 595 } : { x: 565, y: 575 };
          return (
            <Chip key={k} x={c.x} y={c.y - 36} center start={v[1]} color={VIO} soft size={48}>
              <Tex tex={T`${Pn(k)} = ${v[2]}`} size={48} />
            </Chip>
          );
        }
        return (
          <SpotChip key={k} cfg={FIG_S2} k={k} dist={k === 1 ? (on ? 190 : 70) : k === 2 ? 60 : 90} start={0}>
            <Tex tex={on ? T`${Pn(k)} = ${v[2]}` : Pn(k)} size={48} />
          </SpotChip>
        );
      })}
      <Win from={0} to={L3}>
        <EqSplit x={RX2} y={150} size={56} end={fl + 34} parts={[[T`${Pn(2)} = (${Pn(3)} + ${gc(1)}) / 3`, 0]]} />
        <EqSplit x={RX2} y={150} size={56} parts={[[T`${Pn(2)} = ((1 + ${Pn(1)})/3 + 1) / 3`, fl + 30]]} />
        <div style={{ position: 'absolute', left: RX2 - 14, top: 224, width: 560, height: 92, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${VIO}`, background: VT, opacity: ease(f, w(0, 'p three'), 8) * (1 - ease(f, fl + 34, 8)) }} />
        <EqSplit x={RX2} y={236} size={56} parts={[[T`${Pn(3)} = (1 + ${Pn(1)}) / 3`, 0]]} />
        <div style={{ position: 'absolute', left: RX2 + 270 - 110 * flyP, top: 236 - 86 * flyP, opacity: flyP > 0 && flyP < 1 ? 1 : 0, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>(1 + P₁)/3</div>
        <EqSplit x={RX2} y={322} size={56} parts={[[T`${Pn(1)} = (${Pn(2)} + ${Pn(3)}) / 3`, 0]]} />
        <EqSplit x={RX2} y={420} size={60} parts={[[T`${Pn(2)} = \dfrac{4 + ${Pn(1)}}{9}`, w(1, 'four')]]} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={880} y={330} size={52} parts={[[T`${Pn(1)} = \bigl(${dfr('4 + ' + Pn(1), 9)} + ${dfr('1 + ' + Pn(1), 3)}\bigr) / 3`, w(2, 'put')]]} />
        <EqSplit x={880} y={480} size={56} parts={[[T`27\,${Pn(1)} =`, w(3, 'twenty-seven')], [T`(4 + ${Pn(1)})`, w(3, 'four')], [T`{}+ 3(1 + ${Pn(1)})`, w(3, 'three times')]]} />
        <EqSplit x={880} y={600} size={60} parts={[[T`27\,${Pn(1)} = 7 + 4\,${Pn(1)}`, w(3, 'seven')]]} />
      </Win>
      <Win from={L4} to={L6}>
        <EqSplit x={RX2} y={150} size={64} parts={[[T`23\,${Pn(1)} = 7`, w(4, 'twenty-three')]]} />
        <EqSplit x={RX2} y={250} size={56} parts={[[T`${Pn(1)} =`, w(4, 'and p one')], [dfr(7, 23), w(4, 'seven', 1)]]} />
        <EqSplit x={RX2} y={420} size={56} parts={[[T`${Pn(3)} =`, w(5, 'p three')], [dfr(10, 23), w(5, 'ten')]]} />
        <EqSplit x={RX2} y={580} size={56} parts={[[T`${Pn(2)} =`, w(5, 'p two')], [dfr(11, 23), w(5, 'eleven')]]} />
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={RX2} y={160} size={64} parts={[[T`7 +`, w(6, 'seven')], [T`11 +`, w(6, 'eleven')], [T`10 =`, w(6, 'ten')], [T`28`, w(6, 'is twenty-eight', 1)]]} />
        <EqSplit x={RX2} y={290} size={64} parts={[[dfr(28, 23), w(6, 'divide twenty-eight', 1)], [T`\div 3`, w(6, 'by three')]]} />
        <EqSplit x={RX2} y={480} size={72} lastColor={OK} parts={[[T`=`, w(7, 'twenty-eight')], [dfr(28, 69), w(7, 'sixty-nine')]]} />
      </Win>
      <ChoiceRow x={60} y={700} greenAt={w(7, 'choice b', 0, 2)} />
      <Confetti x={250} y={720} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};


// ---------- solution 2 ----------
const BoxTitle: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => (
  <Chip x={x} y={y} start={start} color={color} size={48}>{children}</Chip>
);
const FIG_2: Cfg = { cx: 340, cy: 430, s: 0.62 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L8 = at(scene, 8);
  const HX = 750, JX = 1375;
  const jumpArr = w(7, 'from spot');
  const sl = (a: number, b: number) => T`${a}/${b}`;
  return (
    <>
      <Fig cfg={FIG_2} lap={w(0, 'lap')}
        tags={[{ k: 0, text: 'start · home', color: OK, from: 0, dist: 58 }, { k: 4, text: 'trap', color: RED, from: 0 }]}
        arcs={[{ a: 3, d: 3, from: w(1, 'from three'), dur: 34, color: VIO, to: L8 }]} />
      <Chip x={585} y={432} center start={w(7, 'seven')} end={L8} color={VIO} soft size={48}><Tex tex={T`${Pn(1)} = 7/23`} size={48} /></Chip>
      <Win from={w(1, 'home')} to={L8}>
        <div style={{ position: 'absolute', left: HX, top: 150, width: 605, height: 690, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 30, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <BoxTitle x={HX + 24} y={166} start={w(1, 'home')} color={OK}>home</BoxTitle>
        {[[2, 3, w(2, 'two', 1), w(2, 'then three')], [3, 2, w(2, 'or three'), w(2, 'then two')]].map((r, i) => (
          <div key={i}>
            <Chip x={HX + 24} y={262 + i * 90} start={r[2]} color={VIO} soft size={48}>{`+${r[0]}`}</Chip>
            <Chip x={HX + 150} y={262 + i * 90} start={r[3]} color={VIO} soft size={48}>{`+${r[1]}`}</Chip>
            <Eq x={HX + 290} y={266 + i * 90} start={w(2, 'one over', 0, 0)} tex={T`\to\ 1/9`} size={52} />
          </div>
        ))}
        <EqSplit x={HX + 24} y={448} size={48} parts={[[T`${vc('{+1}\\,{+1}\\,{+3}')}\;\;\; ${vc('{+1}\\,{+2}\\,{+2}')}`, w(3, 'three-turn')]]} />
        <EqSplit x={HX + 24} y={508} size={48} parts={[[T`${vc('{+2}\\,{+1}\\,{+2}')}`, w(3, 'three-turn', 0, 8)]]} />
        <EqSplit x={HX + 24} y={578} size={48} parts={[[T`3\text{-turn paths: }`, w(3, 'three-turn', 0, 18)], [sl(3, 27), w(3, 'over', 0, 0)]]} />
        <EqSplit x={HX + 24} y={646} size={48} parts={[[T`4\text{-turn path: }`, w(3, 'four-turn')], [sl(1, 81), w(3, 'adds one')]]} />
        <EqSplit x={HX + 24} y={738} size={64} lastColor={OK} parts={[[T`\text{total}`, w(4, 'chance')], [sl(28, 81), w(4, 'twenty-eight')]]} />
        <div style={{ position: 'absolute', left: JX, top: 150, width: 505, height: 100, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 30, background: '#fff', opacity: ease(f, w(1, 'trap'), 8) }} />
        <BoxTitle x={JX + 24} y={166} start={w(1, 'hits the trap', 0, 8)} color={RED}>trap</BoxTitle>
        <div style={{ position: 'absolute', left: JX, top: 270, width: 505, height: 580, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 30, background: '#fff', opacity: ease(f, w(1, 'jumps'), 8) }} />
        <BoxTitle x={JX + 24} y={286} start={w(1, 'jumps')} color={VIO}>jump</BoxTitle>
        <Eq x={JX + 235} y={288} start={w(1, 'from three')} tex={T`3 \to 1`} size={56} />
        {(() => {
          const [nine, t1, t2, one] = sq(scene, 6, 'nine three three one');
          return (
            <>
              <EqSplit x={JX + 24} y={388} size={48} parts={[[vc('+3'), wf(scene, 5, 'of three', 1)], [T`\to 9/27`, nine]]} />
              <EqSplit x={JX + 24} y={446} size={48} parts={[[vc('{+1}\\,{+2}'), w(5, 'one then two')], [T`\to 3/27`, t1]]} />
              <EqSplit x={JX + 24} y={504} size={48} parts={[[vc('{+2}\\,{+1}'), w(5, 'two then one')], [T`\to 3/27`, t2]]} />
              <EqSplit x={JX + 24} y={562} size={48} parts={[[vc('{+1}\\,{+1}\\,{+1}'), w(5, 'one one one')], [T`\to 1/27`, one]]} />
            </>
          );
        })()}
        <EqSplit x={JX + 24} y={634} size={48} parts={[[T`\text{reach } 3\text{: }`, w(6, 'sixteen')], [sl(16, 27), w(6, 'sixteen', 0, 20)]]} />
        <EqSplit x={JX + 24} y={694} size={52} parts={[[T`\times`, w(6, 'jumps')], [sl(1, 3), w(6, 'chance', 0, 6)]]} />
        <EqSplit x={JX + 24} y={752} size={64} lastColor={VIO} parts={[[T`\text{total}`, w(7, 'sixteen')], [sl(16, 81), w(7, 'eighty-one')]]} />
      </Win>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, jumpArr, 10) * (1 - ease(f, L8 - 8, 8)) }}>
        <path d={`M${JX + 230},146 L${JX + 230},116 L745,116 L745,468 L742,468`} fill="none" stroke={VIO} strokeWidth={7} strokeDasharray="16 12" />
        <polygon points="738,468 762,454 762,482" fill={VIO} transform="translate(0,0)" />
      </svg>
      <Win from={L8} to={INF}>
        <EqSplit x={880} y={260} size={64} parts={[[dfr(28, 81), w(8, 'twenty-eight')], [T`+ ${dfr(16, 81)}`, w(8, 'plus')], [T`\times ${dfr(7, 23)}`, w(8, 'times')]]} />
        <EqSplit x={880} y={470} size={72} lastColor={OK} parts={[[T`=`, w(8, 'makes')], [dfr(28, 69), wf(scene, 8, 'twenty-eight', 0, 0, 1)]]} />
        <Chip x={1500} y={560} center start={w(8, 'again')} color={OK} size={52}>same answer!</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; dimAt: number; letter: string; val: string; children?: React.ReactNode }> = ({ x, y, start, dimAt, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = (0.45 + 0.55 * (1 - ease(f, dimAt, 12))) * ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 28, top: y + 14, display: 'flex', alignItems: 'center', gap: 16, fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        {letter}<Tex tex={val} size={56} color={RED} />
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const cardCfg = (x: number, y: number): Cfg => ({ cx: x + 650, cy: y + 176, s: 0.45 });
  const XA = 60, XB = 980, Y1 = 130, Y2 = 490;
  const cA = cardCfg(XA, Y1), cE = cardCfg(XB, Y1), cC = cardCfg(XA, Y2), cD = cardCfg(XB, Y2);
  const s1 = at(scene, 1), s2 = at(scene, 2), s3 = at(scene, 3);
  const jmp = (from: number) => [{ a: 3, d: 3, from, dur: 26, color: VIO } as Hp];
  const mini = { tags: [] as Tg[], clock: false };
  const sl = (a: number, b: number) => T`${a}/${b}`;
  const sv = (c: Cfg, k: number) => sp(c, k);
  return (
    <>
      <TrapCard x={XA} y={Y1} start={0} dimAt={s1} letter="A" val={sl(28, 81)}>
        <Fig cfg={cA} {...mini} arcs={jmp(w(0, 'jump'))} />
        <Chip x={XA + 28} y={Y1 + 100} start={w(0, 'treats')} color={RED} size={48}>counted as a loss</Chip>
        <Chip x={XA + 28} y={Y1 + 190} start={w(0, 'first lap')} color={RED} soft size={48}>first lap only</Chip>
        <div style={{ position: 'absolute', left: sv(cA, 1).x + 44, top: sv(cA, 1).y - 52, fontSize: 72, fontWeight: 900, color: RED, opacity: ease(f, w(0, 'as a loss', 0, 4), 8) }}>✗</div>
      </TrapCard>
      <TrapCard x={XB} y={Y1} start={s1} dimAt={s2} letter="E" val={sl(44, 81)}>
        <Fig cfg={cE} {...mini} arcs={jmp(w(1, 'that jump', 0, -20))} />
        <Chip x={XB + 28} y={Y1 + 130} start={w(1, 'counted')} color={OK} size={48}>win?</Chip>
        <Strike x={XB + 20} y={Y1 + 168} w={150} start={w(1, 'a win', 0, 10)} />
      </TrapCard>
      <TrapCard x={XA} y={Y2} start={s2} dimAt={s3} letter="C" val={sl(10, 23)}>
        <Fig cfg={cC} {...mini} fx={[{ k: 3, kind: 'flash', color: VIO, from: w(2, 'p three') }]} />
        <Chip x={XA + 250} y={Y2 + 236} center start={w(2, 'p three')} color={VIO} soft size={48}><Tex tex={T`${Pn(3)} = 10/23`} size={48} /></Chip>
        <Label x={XA + 28} y={Y2 + 100} center={false} w={420} size={48} start={w(2, 'the chance')} weight={800} color={C.ink}>from spot 3, not from spot 0</Label>
      </TrapCard>
      <TrapCard x={XB} y={Y2} start={s3} dimAt={INF} letter="D" val={sl(11, 23)}>
        <Fig cfg={cD} {...mini} fx={[{ k: 2, kind: 'flash', color: VIO, from: w(3, 'p two') }]} />
        <Chip x={XB + 250} y={Y2 + 236} center start={w(3, 'p two')} color={VIO} soft size={48}><Tex tex={T`${Pn(2)} = 11/23`} size={48} /></Chip>
        <div style={{ position: 'absolute', left: XB + 20, top: Y2 + 100, width: 400, height: 140, borderRadius: 20, border: `5px solid ${GRN}`, background: 'rgba(12,194,129,0.10)', opacity: ease(f, w(3, 'average'), 10) }} />
        <Eq x={XB + 46} y={Y2 + 108} start={w(3, 'average')} tex={T`\dfrac{${Pn(1)} + ${Pn(2)} + ${Pn(3)}}{3}`} size={52} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const cfg: Cfg = { cx: 480, cy: 480, s: 0.95 };
  const h = w(0, 'home'), t = w(0, 'trap');
  const tags = HOMETRAP(0);
  tags[0].pulse = [h]; tags[1].pulse = [t];
  const lab = w(1, 'one over');
  return (
    <>
      <Fig cfg={cfg} tags={tags}
        fx={[{ k: 0, kind: 'flash', color: OK, from: h }, { k: 4, kind: 'flash', color: RED, from: t }]}
        arcs={[
          { a: 0, d: 2, from: w(1, 'two', 0, 2), color: NEUT_ARC, labelFrom: lab, label: <Tex tex={dfr(1, 2)} size={48} /> },
          { a: 0, d: 3, from: w(1, 'or three', 0, 2), color: NEUT_ARC, labelFrom: lab + 8, label: <Tex tex={dfr(1, 2)} size={48} /> },
        ]} />
      <Chip x={1330} y={230} center start={w(0, 'five')} end={at(scene, 1)} color={GRN} size={56}>5 spots</Chip>
      <Label x={1020} y={340} center={false} size={56} weight={800} start={w(1, 'two or')}>Steps of 2 or 3,</Label>
      <Eq x={1020} y={430} start={lab} tex={T`\text{each } \dfrac{1}{2}`} size={64} />
      <Label x={1020} y={620} center={false} size={56} weight={900} color={GRN} start={w(1, 'find')} w={820}>Chance of getting home first?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const cfg: Cfg = { cx: 400, cy: 470, s: 0.8 };
  return (
    <>
      <Fig cfg={cfg} tags={HOMETRAP(0)} arcs={[{ a: 0, d: 2, from: -40, color: NEUT_ARC, label: <Tex tex={dfr(1, 2)} size={48} /> }, { a: 0, d: 3, from: -40, color: NEUT_ARC, label: <Tex tex={dfr(1, 2)} size={48} /> }]} />
      <div style={{ position: 'absolute', left: 860, top: 250, width: 500, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        Each turn: a step of 2 or 3, each <Tex tex={dfr(1, 2)} size={52} />. Chance of getting home first?
      </div>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant solution ----------
const VarSol: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const ls = (i: number) => at(scene, i);
  const le = (i: number) => at(scene, i) + scene.lines[i].frames + 4;
  const HS = 16;
  const end = lineEnd(scene, 5);
  const stops: Stop[] = [
    { f: w(0, 'spot two'), k: 2, mode: 'put' },
    { f: w(0, 'hit', 0, -12), k: 4, mode: 'hop' },
    { f: w(0, 'and three', 0, -6), k: 2, mode: 'put' },
    { f: w(0, 'land', 0, -12), k: 0, mode: 'hop' },
    { f: ls(1) + 4, k: 3, mode: 'put' },
    { f: w(1, 'steps land', 0, -2), k: 0, mode: 'hop' },
    { f: w(1, 'and three', 0, -6), k: 3, mode: 'put' },
    { f: w(1, 'jump', 0, 0), k: 1, mode: 'hop' },
    { f: ls(2) + 4, k: 1, mode: 'put' },
    { f: w(2, 'two steps', 0, -2), k: 3, mode: 'hop' },
    { f: w(2, 'and three', 0, -6), k: 1, mode: 'put' },
    { f: w(2, 'hit', 0, -10), k: 4, mode: 'hop' },
    { f: ls(4) + 4, k: 0, mode: 'put' },
    { f: w(4, 'two', 0, 0), k: 2, mode: 'hop' },
    { f: w(4, 'three', 0, 10), k: 0, mode: 'put' },
    { f: w(4, 'three', 0, 22), k: 3, mode: 'hop' },
  ];
  const arcs: Hp[] = [
    { a: 2, d: 2, from: stops[1].f, to: le(0) - 60, color: RED },
    { a: 2, d: 3, from: stops[3].f, to: le(0), color: OK },
    { a: 3, d: 2, from: stops[5].f, to: stops[7].f, color: OK },
    { a: 3, d: 3, from: stops[7].f, dur: 24, to: le(1), color: VIO },
    { a: 1, d: 2, from: stops[9].f, to: stops[10].f + 6, color: NEUT_ARC },
    { a: 1, d: 3, from: stops[11].f, to: le(2), color: RED },
    { a: 0, d: 2, from: stops[13].f, to: end, color: NEUT_ARC, label: <Tex tex={dfr(1, 2)} size={48} /> },
    { a: 0, d: 3, from: stops[15].f, to: end, color: NEUT_ARC, label: <Tex tex={dfr(2, 3)} size={48} /> },
  ];
  const fx: Fx[] = [
    { k: 4, kind: 'flash', color: RED, from: stops[1].f + HS - 2 },
    { k: 0, kind: 'flash', color: OK, from: stops[3].f + HS - 2 },
    { k: 4, kind: 'passed', from: stops[3].f + 4, to: stops[3].f + 26 },
    { k: 3, kind: 'passed', from: stops[3].f + 4, to: stops[3].f + 26 },
    { k: 0, kind: 'flash', color: OK, from: stops[5].f + HS - 2 },
    { k: 4, kind: 'passed', from: stops[5].f + 4, to: stops[5].f + 26 },
    { k: 4, kind: 'passed', from: stops[7].f + 2, to: le(1) },
    { k: 0, kind: 'passed', from: stops[7].f + 6, to: le(1) },
    { k: 1, kind: 'flash', color: VIO, from: stops[7].f + 22 },
    { k: 4, kind: 'flash', color: RED, from: stops[11].f + HS - 2 },
  ];
  const tg: Tg[] = [...HOMETRAP(0), { k: 0, text: 'passed', pos: 'c', color: '#6b7385', soft: true, from: stops[7].f + 2, to: le(1) }];
  return (
    <>
      <Fig cfg={FIG_L} tags={tg} arcs={arcs} stops={stops} fx={fx} />
      <Win from={0} to={ls(4)}>
        <EqSplit x={ROWX} y={150} size={56} parts={[[T`${Pn(2)} =`, w(0, 'p two')], [dfr(1, 2), w(0, 'one over')]]} />
        <EqSplit x={ROWX} y={275} size={56} parts={[[T`${Pn(3)} =`, w(1, 'p three')], [T`(1`, w(1, 'equals one', 1)], [T`{}+ ${Pn(1)})`, w(1, 'plus')], [T`/ 2`, w(1, 'over two')]]} />
        <EqSplit x={ROWX} y={360} size={56} parts={[[T`${Pn(1)} =`, w(2, 'p one')], [T`${Pn(3)} / 2`, w(2, 'p three')]]} />
        <EqSplit x={ROWX} y={450} size={56} parts={[[T`4\,${Pn(1)} =`, w(3, 'four p')], [T`1 + ${Pn(1)}`, w(3, 'one plus')]]} />
        <EqSplit x={ROWX} y={545} size={56} parts={[[T`${Pn(1)} =`, wf(scene, 3, 'p one', 0, 0, 1)], [dfr(1, 3), w(3, 'one third')]]} />
        <EqSplit x={ROWX} y={690} size={56} parts={[[T`${Pn(3)} =`, w(3, 'p three')], [dfr(2, 3), w(3, 'two thirds')]]} />
      </Win>
      <Win from={ls(4)} to={INF}>
        <EqSplit x={ROWX} y={200} size={64} parts={[[T`\bigl(${dfr(1, 2)}`, w(4, 'one half')], [T`+ ${dfr(2, 3)}\bigr)`, w(4, 'two thirds')], [T`\div 2`, w(4, 'and the', 0, -4)]]} />
        <Confetti x={1500} y={600} start={end} seed={7} />
        <Badge x={1500} y={600} value="7/12" start={w(5, 'seven', 0, 2)} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const cfg: Cfg = { cx: 430, cy: 470, s: 0.8 };
  return (
    <>
      <Fig cfg={cfg} tags={HOMETRAP(0)} arcs={[{ a: 3, d: 3, from: w(0, 'jumps'), dur: 30, color: VIO }]}
        fx={[{ k: 4, kind: 'passed', from: w(0, 'skip'), to: INF }, { k: 0, kind: 'passed', from: w(0, 'past'), to: INF }]} />
      <Label x={940} y={230} center={false} size={64} weight={900} start={w(0, 'name')} color={GRN} w={900}>One chance per spot</Label>
      <Label x={940} y={420} center={false} size={64} weight={900} start={w(0, 'watch')} w={900}>Watch for jumps that skip past both ends</Label>
      <Label x={940} y={650} center={false} size={56} weight={800} start={w(1, 'check')} color={C.muted} w={900}>Check where every jump really lands</Label>
      <SignOff start={w(1, 'happy') - 6} text="Happy hopping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-names': Names,
  'sol1-moves': Moves,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the five-spot circle, three ghost hops from spot 0. No fractions, no choices, no wrap hint.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="s" style={{ color: OK }}>Safe</span>, 'or Trapped?']}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Fig cfg={{ cx: 250, cy: 350, s: 0.68 }} w={660} h={620} clock={false} tags={[{ k: 0, text: 'home', color: OK, from: -50, dist: 50 }, { k: 4, text: 'trap', color: RED, from: -50, dist: 60 }]}
        arcs={[1, 2, 3].map((d) => ({ a: 0, d, from: -50, color: NEUT_ARC, label: <>{`+${d}`}</> }))} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
