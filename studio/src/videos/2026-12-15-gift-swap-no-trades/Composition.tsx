import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-gift-swap-no-trades';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const HA = '#d8f7ea'; // loop A halo
const HB = '#e9e4ff'; // loop B halo

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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

const fr = (n: number | string, d: number | string) => T`\dfrac{${n}}{${d}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: w && center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const XIcon: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 56 56" style={{ display: 'block' }}>
    <path d="M10 10 L46 46 M46 10 L10 46" stroke={RED} strokeWidth={9} strokeLinecap="round" />
  </svg>
);
const CheckIcon: React.FC<{ s?: number; color?: string }> = ({ s = 56, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 56 56" style={{ display: 'block' }}>
    <path d="M8 30 L22 44 L48 12" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);
/** A red cross placed on the stage, centred on (x, y). */
const XMark: React.FC<{ x: number; y: number; start: number; end?: number; s?: number }> = ({ x, y, start, end = INF, s = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}><XIcon s={s} /></div>;
};

/** Empty answer box that fills with the value (success green) at `fillAt`. */
const AnsBox: React.FC<{ fillAt: number; text: string; w?: number; h?: number }> = ({ fillAt, text, w = 230, h = 110 }) => {
  const f = useCurrentFrame();
  const on = f >= fillAt;
  const p = on ? Math.min(1.12, pop(f, fillAt)) : 1;
  return (
    <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? OK : '#fff', border: on ? `6px solid ${OK}` : '6px dashed #b7bdce',
      color: '#fff', fontSize: 84, fontWeight: 900, transform: `scale(${p})`, boxShadow: on ? '0 10px 30px rgba(33,196,93,0.35)' : 'none' }}>
      {on ? text : ''}
    </div>
  );
};

// ---------- the gift ring (people on a circle, gifts that slide along the arrows) ----------
const COLS = ['#0cc281', '#7b61ff', '#f5a524', '#3b82f6', '#ec4899', '#14b8a6', '#a16207', '#0ea5e9'];
type XY = { x: number; y: number };
const angOf = (k: number, n: number) => ((-90 + ((k - 1) * 360) / n) * Math.PI) / 180;
const ringPos = (k: number, n: number, cx: number, cy: number, R: number): XY => ({ x: cx + R * Math.cos(angOf(k, n)), y: cy + R * Math.sin(angOf(k, n)) });
const giftPos = (k: number, n: number, cx: number, cy: number, R: number, ar: number, side: -1 | 1): XY => {
  const a = angOf(k, n) + side * 0.19;
  const r = R + ar + 34;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};
const lerp = (a: XY, b: XY, t: number): XY => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const qb = (a: XY, c: XY, b: XY, t: number): XY => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});
const geom = (A: XY, B: XY, bend: number, ar: number) => {
  const dx = B.x - A.x, dy = B.y - A.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const c = { x: (A.x + B.x) / 2 - uy * bend * len, y: (A.y + B.y) / 2 + ux * bend * len };
  const sd = Math.hypot(c.x - A.x, c.y - A.y) || 1;
  const ed = Math.hypot(c.x - B.x, c.y - B.y) || 1;
  const S = { x: A.x + ((c.x - A.x) / sd) * (ar + 6), y: A.y + ((c.y - A.y) / sd) * (ar + 6) };
  const E = { x: B.x + ((c.x - B.x) / ed) * (ar + 12), y: B.y + ((c.y - B.y) / ed) * (ar + 12) };
  return { S, E, c };
};

type Arr = { a: number; b: number; t0: number; dur?: number; end?: number; color?: string; bend?: number; w?: number; gift?: boolean; faint?: boolean; fix?: number; recolor?: [number, string] };
type Disc = { m: number[]; color: string; t0: number; end?: number };
type Glw = { p: number; t0: number; end?: number };
type Slf = { p: number; t0: number; end?: number };

const Gift: React.FC<{ x: number; y: number; color: string; s: number }> = ({ x, y, color, s }) => (
  <g transform={`translate(${x},${y}) scale(${s / 44})`}>
    <rect x={-22} y={-14} width={44} height={32} rx={6} fill={color} stroke="#fff" strokeWidth={3} />
    <rect x={-4} y={-14} width={8} height={32} fill="#fff" opacity={0.85} />
    <path d="M0 -14 C -16 -36 -28 -14 0 -14 C 28 -14 16 -36 0 -14 Z" fill={color} stroke="#fff" strokeWidth={3} />
  </g>
);

const Ring: React.FC<{
  cx: number; cy: number; R: number; n?: number; cnt?: number; ar?: number; gs?: number; w?: number; h?: number; start?: number; end?: number;
  gifts?: boolean; labels?: boolean; showAt?: Record<number, number>; arrows?: Arr[]; discs?: Disc[]; glows?: Glw[]; selfs?: Slf[]; vfn?: Record<number, (f: number) => number>;
}> = ({ cx, cy, R, n = 7, cnt, ar = 46, gs = 44, w = 1920, h = 1080, start = 0, end = INF, gifts = true, labels = true, showAt = {}, arrows = [], discs = [], glows = [], selfs = [], vfn = {} }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const N = cnt ?? Math.round(n);
  const ks = Array.from({ length: N }, (_, i) => i + 1);
  const P = (k: number) => ringPos(k, n, cx, cy, R);
  const fade = (s: number) => (s <= 0 ? 1 : ease(f, s, 10));
  const vis = (k: number) => (vfn[k] ? vfn[k](f) : fade(showAt[k] ?? start));
  const hs = Math.max(0.55, ar / 46);
  const o = fade(start) * (1 - ease(f, end - 7, 7));
  const prog = (x: Arr) => x.fix ?? ease(f, x.t0, x.dur ?? 24);
  const active = arrows.filter((x) => f >= x.t0 && f < (x.end ?? INF) && vis(x.a) > 0.5 && vis(x.b) > 0.5);
  const hasG = (x: Arr) => gifts && x.gift !== false && !x.faint;
  const nsw = (v: number) => Math.min(1, Math.max(0, v));
  const fontPx = Math.max(48, Math.round(ar * 1.05));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}>
      <g opacity={o}>
        {discs.filter((d) => f >= d.t0 && f < (d.end ?? INF)).map((d, i) =>
          d.m.map((k) => (
            <circle key={`${i}-${k}`} cx={P(k).x} cy={P(k).y} r={ar + 26} fill={d.color} opacity={0.95 * ease(f, d.t0, 12) * (1 - ease(f, (d.end ?? INF) - 7, 7))} />
          )),
        )}
        {active.map((x, i) => {
          const g = geom(P(x.a), P(x.b), x.bend ?? 0.18, ar);
          const p = prog(x);
          const q = hasG(x) ? nsw((p - 0.18) / 0.64) : p;
          const col = x.recolor && f >= x.recolor[0] ? x.recolor[1] : x.color ?? (x.faint ? '#b4bace' : '#333');
          const sw = x.w ?? (x.faint ? 4 : 6);
          const dd = { x: g.E.x - g.c.x, y: g.E.y - g.c.y };
          const dl = Math.hypot(dd.x, dd.y) || 1;
          const ux = dd.x / dl, uy = dd.y / dl;
          const hl = (x.faint ? 22 : 30) * hs + sw, hw = (x.faint ? 11 : 15) * hs + sw / 2;
          return (
            <g key={i}>
              <path d={`M${g.S.x} ${g.S.y} Q${g.c.x} ${g.c.y} ${g.E.x} ${g.E.y}`} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q} />
              {q > 0.97 && (
                <polygon points={`${g.E.x},${g.E.y} ${g.E.x - ux * hl - uy * hw},${g.E.y - uy * hl + ux * hw} ${g.E.x - ux * hl + uy * hw},${g.E.y - uy * hl - ux * hw}`} fill={col} />
              )}
            </g>
          );
        })}
        {selfs.filter((s) => f >= s.t0 && f < (s.end ?? INF)).map((s, i) => {
          const a = angOf(s.p, n);
          const rr = R + ar + 30;
          const q = ease(f, s.t0, 14);
          return <circle key={i} cx={cx + rr * Math.cos(a)} cy={cy + rr * Math.sin(a)} r={28} fill="none" stroke="#333" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q} />;
        })}
        {ks.map((k) => {
          const v = vis(k);
          if (v <= 0) return null;
          const p = P(k);
          return (
            <g key={k} opacity={v} transform={`translate(${p.x},${p.y}) scale(${0.6 + 0.4 * v})`}>
              <circle r={ar} fill={COLS[k - 1]} stroke="#fff" strokeWidth={5} />
              {labels && <text y={2} fontSize={fontPx} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{k}</text>}
            </g>
          );
        })}
        {gifts && ks.map((k) => {
          const v = vis(k);
          if (v <= 0) return null;
          const gr = active.filter((x) => x.a === k && hasG(x)).pop();
          const H = giftPos(k, n, cx, cy, R, ar, -1);
          let pos = H;
          if (gr) {
            const g = geom(P(gr.a), P(gr.b), gr.bend ?? 0.18, ar);
            const Pk = giftPos(gr.b, n, cx, cy, R, ar, 1);
            const p = prog(gr);
            pos = p < 0.18 ? lerp(H, g.S, p / 0.18) : p > 0.82 ? lerp(g.E, Pk, (p - 0.82) / 0.18) : qb(g.S, g.c, g.E, (p - 0.18) / 0.64);
          }
          return (
            <g key={k} opacity={v}>
              <Gift x={pos.x} y={pos.y} color={COLS[k - 1]} s={gs} />
            </g>
          );
        })}
        {glows.filter((g) => f >= g.t0 && f < (g.end ?? INF)).map((g, i) => {
          const p = P(g.p);
          return <circle key={i} cx={p.x} cy={p.y} r={ar + 12} fill="none" stroke={AMB} strokeWidth={9} opacity={(0.65 + 0.35 * Math.sin(f / 4)) * ease(f, g.t0, 8)} />;
        })}
      </g>
    </svg>
  );
};

/** Arrows around a loop of people, one after another. */
const cyc = (m: number[], t0: number, step: number, o: Partial<Arr> = {}): Arr[] =>
  m.map((a, i) => ({ a, b: m[(i + 1) % m.length], t0: t0 + i * step, dur: 18, ...o }));

const L7 = [1, 3, 6, 2, 5, 7, 4];
const TRIO = [1, 4, 6];
const FOUR = [2, 5, 3, 7];
const RING = { cx: 520, cy: 475, R: 250 };
const NUMS = [1050, 1140, 1190, 1854, 2040];
const LET = ['A', 'B', 'C', 'D', 'E'];

// ---------- question card and the five choices ----------
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number; end?: number; bad?: Record<number, number>; green?: [number, number] }> = ({
  x, y, pulses = [], start = 0, end = INF, bad = {}, green,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {NUMS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isG = !!green && green[0] === i && f >= green[1];
        const isB = bad[i] !== undefined && f >= bad[i];
        const gp = isG ? Math.min(1.12, pop(f, green![1])) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: isG ? OK : isB ? '#fde3e3' : C.card, color: isG ? '#fff' : C.ink,
            border: `5px solid ${isG ? OK : isB ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: isG ? '#fff' : isB ? RED : VIO, fontWeight: 900 }}>{LET[i]}</span>
            <span style={{ color: isG ? '#fff' : isB ? RED : C.ink }}>{v}</span>
            {isG ? <CheckIcon s={44} color="#fff" /> : null}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; d?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 140, w, sz, d = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, d, 8) }}>
      {mk(m1, 'Seven people each bring one gift')}, and then the seven gifts are {mk(m2, 'handed out again, one to each person')}. In how many ways can this be done so that {mk(m3, 'nobody gets their own gift')} and {mk(m4, 'no two people have swapped gifts')} with each other?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = wf(scene, 0, 'over');
  return (
    <>
      <Ring {...RING} arrows={cyc(L7, s, 9, { dur: 12 })} />
      <Label x={1330} y={150} start={0} size={64} color={VIO}>Honor's gift swap</Label>
      <Chip x={1000} y={320} start={wf(scene, 0, 'banned')} color={VIO} soft size={56}>no keeping your own</Chip>
      <Chip x={1000} y={440} start={wf(scene, 0, 'moves')} color={VIO} soft size={56}>no trading back</Chip>
      <Chip x={1000} y={600} start={s} color={GRN} size={68}>over a thousand ways!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 22);
  const pulses = [wf(scene, 3, 'one thousand fifty'), wf(scene, 3, 'one thousand one hundred forty'), wf(scene, 3, 'one thousand one hundred ninety'), wf(scene, 4, 'one thousand eight hundred fifty-four'), wf(scene, 4, 'two thousand forty')];
  return (
    <>
      <Ring cx={520 - 100 * k} cy={475 - 35 * k} R={250 - 85 * k} />
      <QCard x={800} y={130} w={1060} sz={48} d={10} m1={wf(scene, 1, 'seven')} m2={wf(scene, 1, 'handed')} m3={wf(scene, 2, 'nobody')} m4={wf(scene, 2, 'no two')} />
      <ChoiceRow x={40} y={745} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const a1 = wf(scene, 0, 'arrow');
  const rest = wf(scene, 1, 'sends');
  const loopArr = cyc([3, 6, 2, 5, 7, 4, 1], rest, 10, { dur: 18 }).slice(0, 6).map((x) => ({ ...x, end: L3 }));
  const sw = wf(scene, 2, 'swap');
  const s3 = ringPos(3, 7, RING.cx, RING.cy, RING.R + 46 + 105);
  const two = wf(scene, 2, 'loop of two', 2);
  return (
    <>
      <Ring {...RING}
        arrows={[{ a: 1, b: 3, t0: a1, dur: 30, end: L3 }, ...loopArr, { a: 2, b: 5, t0: sw, dur: 20 }, { a: 5, b: 2, t0: sw + 6, dur: 20 }]}
        discs={[{ m: L7, color: HA, t0: wf(scene, 1, 'join'), end: L3 }]}
        selfs={[{ p: 3, t0: wf(scene, 2, 'loop of one', 2) }]}
        glows={[{ p: 1, t0: wf(scene, 1, 'one'), end: L3 }]} />
      <Chip x={1000} y={170} start={wf(scene, 0, 'owner')} end={L3} color={VIO} soft size={56}>owner → receiver</Chip>
      <Chip x={1000} y={290} start={wf(scene, 1, 'sends')} end={L3} color={GRN} soft size={56}>sends 1 · gets 1</Chip>
      <Chip x={1000} y={410} start={wf(scene, 1, 'loops')} end={L3} color={GRN} size={64}>a loop!</Chip>
      <Chip x={1000} y={170} start={wf(scene, 2, 'loop of one', 2)} color={RED} soft size={56}>loop of 1</Chip>
      <XMark x={s3.x} y={s3.y} start={wf(scene, 2, 'loop of one', 2)} />
      <Chip x={1000} y={290} start={two} color={RED} soft size={56}>loop of 2</Chip>
      <XMark x={RING.cx} y={RING.cy} start={two} s={96} />
      <Label x={1000} y={420} start={wf(scene, 2, 'banned')} size={64} color={RED} center={false}>both banned!</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={140} w={920} sz={48} />
    <ChoiceRow x={40} y={655} />
    <Ring cx={1160} cy={340} R={125} gifts={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sizes ----------
const RowCard: React.FC<{ y: number; start: number; end?: number; color: string; tex: string; x?: number; w?: number }> = ({ y, start, end = INF, color, tex, x = 1000, w = 440 }) => (
  <>
    <Card x={x} y={y} w={w} h={104} start={start} end={end} color={color} />
    <Eq x={x + w / 2} y={y + 8} center start={start + 3} end={end} tex={tex} size={68} color={color === RED ? RED : C.ink} />
  </>
);

const Sizes: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const one = wf(scene, 1, 'one');
  const orT = wf(scene, 1, 'or');
  const three = wf(scene, 1, 'three');
  const four = wf(scene, 1, 'four');
  const arr7 = cyc(L7, one, 6, { dur: 14, end: three });
  const arr3 = cyc(TRIO, three, 14, { dur: 16, end: L3 });
  const arr4 = cyc(FOUR, four, 5, { dur: 10, end: L3 });
  return (
    <>
      <Ring {...RING} arrows={[...arr7, ...arr3, ...arr4]}
        discs={[{ m: L7, color: HA, t0: one + 50, end: three }, { m: TRIO, color: HA, t0: three, end: L3 }, { m: FOUR, color: HB, t0: four, end: L3 }]} />
      <Label x={1000} y={150} start={wf(scene, 0, 'at least')} size={50} color={VIO} center={false}>every loop: at least 3 people</Label>
      <Label x={1000} y={235} start={wf(scene, 0, 'add')} size={52} color={VIO} center={false}>sizes add up to 7</Label>
      <RowCard y={330} start={wf(scene, 1, 'seven')} color={GRN} tex="7" />
      <RowCard y={450} start={three} color={GRN} tex={T`3 + 4`} />
      <RowCard y={570} start={wf(scene, 2, 'five')} color={RED} tex={T`5 + 2`} />
      <Chip x={1470} y={585} start={wf(scene, 2, 'two')} color={RED} soft size={48}>2 = swap</Chip>
      <RowCard y={690} start={wf(scene, 2, 'three')} color={RED} tex={T`3 + 3 + 1`} />
      <Chip x={1470} y={705} start={wf(scene, 2, 'one')} color={RED} soft size={48}>1 = own gift</Chip>
      <Strike x={1020} y={620} w={400} start={wf(scene, 2, 'has')} />
      <Strike x={1020} y={740} w={400} start={wf(scene, 2, 'has', 0, 6)} />
    </>
  );
};

// ---------- solution 1: one loop of seven ----------
const Seven: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g1 = wf(scene, 0, 'person one');
  const fan1 = wf(scene, 0, 'any');
  const p13 = L2 + 4;
  const fan3 = wf(scene, 1, 'five');
  const p36 = wf(scene, 1, 'left', 0, 18);
  const fan6 = wf(scene, 1, 'four', 0, -4);
  const p62 = fan6 + 24;
  const fan2 = wf(scene, 1, 'three', 0, -4);
  const p25 = fan2 + 22;
  const fan5 = wf(scene, 1, 'two', 0, -4);
  const p57 = fan5 + 22;
  const fan7 = wf(scene, 1, 'one', 0, -6);
  const p74 = fan7 + 8;
  const p41 = L3 + 8;
  const faint = (a: number, tos: number[], t0: number, end: number): Arr[] => tos.map((b, i) => ({ a, b, t0: t0 + i * 3, dur: 12, end, faint: true, bend: 0.1 }));
  const arrows: Arr[] = [
    ...faint(1, [2, 3, 4, 5, 6, 7], fan1, p13),
    { a: 1, b: 3, t0: p13, dur: 22 },
    ...faint(3, [2, 4, 5, 6, 7], fan3, p36),
    { a: 3, b: 6, t0: p36, dur: 22 },
    ...faint(6, [2, 4, 5, 7], fan6, p62),
    { a: 6, b: 2, t0: p62, dur: 22 },
    ...faint(2, [4, 5, 7], fan2, p25),
    { a: 2, b: 5, t0: p25, dur: 22 },
    ...faint(5, [4, 7], fan5, p57),
    { a: 5, b: 7, t0: p57, dur: 22 },
    ...faint(7, [4], fan7, p74),
    { a: 7, b: 4, t0: p74, dur: 22 },
    { a: 4, b: 1, t0: p41, dur: 22, color: '#9aa1b5', w: 6 },
  ];
  const glows: Glw[] = [
    { p: 1, t0: g1, end: p13 }, { p: 3, t0: p13 + 8, end: p36 }, { p: 6, t0: p36 + 8, end: p62 }, { p: 2, t0: p62 + 8, end: p25 },
    { p: 5, t0: p25 + 8, end: p57 }, { p: 7, t0: p57 + 8, end: p74 }, { p: 4, t0: p74 + 8, end: p41 },
  ];
  return (
    <>
      <Ring {...RING} arrows={arrows} glows={glows} discs={[{ m: L7, color: HA, t0: p41 + 20 }]} />
      <EqSplit x={960} y={330} size={54} lastColor={GRN} parts={[
        ['6', wf(scene, 0, 'six')],
        [T`{}\times 5`, wf(scene, 1, 'five')],
        [T`{}\times 4`, wf(scene, 1, 'four')],
        [T`{}\times 3`, wf(scene, 1, 'three')],
        [T`{}\times 2`, wf(scene, 1, 'two')],
        [T`{}\times 1`, wf(scene, 1, 'one')],
        [T`= 720`, wf(scene, 2, 'seven')],
      ]} />
      <Chip x={1000} y={470} start={p41 + 2} color="#7a8399" soft size={52}>last gift: forced</Chip>
    </>
  );
};

// ---------- solution 1: three plus four ----------
const Split: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const either = wf(scene, 1, 'either');
  const pick = wf(scene, 1, 'and');
  const rest = wf(scene, 1, 'rest');
  const forced = wf(scene, 1, 'forced');
  const two2 = wf(scene, 1, 'two', 0, 0, 1);
  const same = wf(scene, 2, 'same');
  const arrows: Arr[] = [
    { a: 1, b: 4, t0: either, dur: 12, end: pick, faint: true, bend: 0.1 },
    { a: 1, b: 6, t0: either + 4, dur: 12, end: pick, faint: true, bend: 0.1 },
    { a: 1, b: 4, t0: pick, dur: 22 },
    { a: 4, b: 6, t0: rest, dur: 20 },
    { a: 6, b: 1, t0: forced, dur: 20, color: '#9aa1b5' },
    ...cyc(FOUR, same, 16, { dur: 18 }),
  ];
  return (
    <>
      <Ring {...RING} arrows={arrows}
        discs={[{ m: TRIO, color: HA, t0: wf(scene, 0, 'trio') }, { m: FOUR, color: HB, t0: wf(scene, 0, 'seven') }]} />
      <EqSplit x={1000} y={110} size={68} lastColor={GRN} parts={[[T`\dbinom{7}{3} =`, wf(scene, 0, 'seven')], ['35', wf(scene, 0, 'thirty-five')]]} />
      <Ring cx={1700} cy={300} n={3} R={50} ar={22} gs={22} labels={false} gifts={false} start={two2} arrows={cyc([1, 3, 2], two2 + 4, 8, { dur: 12, color: VIO })} />
      <Chip x={1000} y={300} start={wf(scene, 0, 'choose the trio')} color={GRN} soft size={52}>choose the trio</Chip>
      <EqSplit x={1000} y={410} size={68} lastColor={GRN} parts={[[<span key="a">trio loops:</span>, either], ['2', two2]]} />
      <EqSplit x={1000} y={510} size={68} lastColor={GRN} parts={[[<span key="a">the four:</span>, wf(scene, 2, 'other')], ['3', wf(scene, 2, 'three')], [T`{}\times 2`, wf(scene, 2, 'two')], [T`{}\times 1`, wf(scene, 2, 'one')], ['= 6', wf(scene, 2, 'six')]]} />
      <EqSplit x={1000} y={620} size={68} lastColor={GRN} parts={[['35', wf(scene, 3, 'thirty-five')], [T`{}\times 2`, wf(scene, 3, 'two')], [T`{}\times 6`, wf(scene, 3, 'six')], ['= 420', wf(scene, 3, 'four hundred twenty')]]} />
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const rev = wf(scene, 1, 'one thousand');
  const s720 = wf(scene, 0, 'seven');
  const s420 = wf(scene, 0, 'four');
  const isW = wf(scene, 0, 'is');
  return (
    <>
      <Card x={230} y={150} w={700} h={230} start={s720} color={GRN} />
      <Label x={580} y={170} start={s720} size={52}>one loop of 7</Label>
      <Eq x={580} y={250} center start={s720 + 4} tex="720" size={92} color={GRN} />
      <Card x={990} y={150} w={700} h={230} start={s420} color={VIO} />
      <Label x={1340} y={170} start={s420} size={52}>a 3-loop and a 4-loop</Label>
      <Eq x={1340} y={250} center start={s420 + 4} tex="420" size={92} color={VIO} />
      <EqSplit x={960} y={430} size={96} center parts={[['720', s720 + 8], [T`+ 420`, wf(scene, 0, 'plus')], ['=', isW], [<AnsBox key="b" fillAt={rev} text="1140" />, isW]]} />
      <ChoiceRow x={150} y={680} green={[1, rev]} />
      <Confetti x={960} y={480} start={rev} seed={3} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: grow the party ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const t3 = wf(scene, 0, 'guest');
  const t4 = wf(scene, 1, 'four people');
  const t5 = wf(scene, 2, 'new guest');
  const t6 = wf(scene, 5, 'six people');
  const t7 = wf(scene, 6, 'seven people');
  const tn6 = wf(scene, 3, 'newcomer');
  const n = 3 + ease(f, t4, 14) + ease(f, t5, 14) + ease(f, tn6, 14) - ease(f, L5, 10) + ease(f, t6, 14) + ease(f, t7, 14);
  const showAt: Record<number, number> = { 1: t3, 2: t3, 3: t3, 4: t4, 5: t5, 7: t7 };
  const v6 = (g: number) => (g < tn6 ? 0 : g < L5 ? ease(g, tn6, 10) : g < t6 ? 1 - ease(g, L5, 8) : ease(g, t6, 10));
  const slip = wf(scene, 2, 'anyone');
  const w2 = wf(scene, 3, 'with');
  const o2 = wf(scene, 3, 'others');
  const ord = wf(scene, 3, 'order');
  const arrows: Arr[] = [
    // three people: both directions
    ...cyc([1, 2, 3], wf(scene, 1, 'two'), 6, { dur: 14, end: t4 - 2, gift: false }),
    ...cyc([1, 3, 2], wf(scene, 1, 'direction') - 14, 6, { dur: 14, end: t4 - 2, gift: false, color: VIO }),
    // four people: one big loop, kept while the newcomer arrives
    { a: 1, b: 2, t0: wf(scene, 1, 'big'), dur: 12, end: L4 },
    { a: 2, b: 3, t0: wf(scene, 1, 'big', 0, 8), dur: 12, end: slip },
    { a: 3, b: 4, t0: wf(scene, 1, 'big', 0, 16), dur: 12, end: L4 },
    { a: 4, b: 1, t0: wf(scene, 1, 'big', 0, 24), dur: 12, end: L4 },
    // slip in after person 2
    { a: 2, b: 5, t0: slip, dur: 14, end: L4 },
    { a: 5, b: 3, t0: slip + 10, dur: 14, end: L4 },
    // a fresh loop of three: newcomer 5 + two others in order
    { a: 6, b: 2, t0: w2, dur: 14, end: L5 },
    { a: 2, b: 4, t0: o2, dur: 14, end: L5 },
    { a: 4, b: 6, t0: ord, dur: 14, end: L5 },
    // the rest stays a good loop
    ...cyc([1, 3, 5], wf(scene, 3, 'rest'), 10, { dur: 14, end: L5 }),
  ];
  const hideA = L3, hideB = L5;
  const tabO = f < hideA ? 1 : f < hideB ? 1 - ease(f, hideA, 8) : ease(f, hideB, 10);
  const row = (y: number, start: number) => <Card x={985} y={y} w={885} h={84} start={start} color="#e3e6ee" />;
  const RY = [235, 327, 419, 511, 603];
  const rev = wf(scene, 7, 'one thousand');
  return (
    <>
      <Ring cx={470} cy={470} R={215} n={n} cnt={7} gifts={false} showAt={showAt} vfn={{ 6: v6 }} arrows={arrows}
        glows={[{ p: 2, t0: wf(scene, 2, 'right after'), end: slip + 30 }, { p: 5, t0: t5, end: slip + 30 }]}
        discs={[{ m: [1, 3, 5], color: HB, t0: wf(scene, 3, 'rest'), end: L5 }]} />
      <Chip x={470} y={735} center start={wf(scene, 3, 'rest')} end={L5} color={VIO} soft size={52}>the rest: still good</Chip>
      <Chip x={470} y={735} center start={wf(scene, 4, 'zero')} end={at(scene, 5)} color={VIO} soft size={52}>2 people: 0</Chip>
      <Chip x={470} y={735} center start={wf(scene, 8, 'big')} color={GRN} soft size={52}>best for big parties</Chip>
      {/* ladder */}
      <div style={{ position: 'absolute', inset: 0, opacity: tabO }}>
        <Label x={1050} y={150} start={wf(scene, 0, 'grow')} size={48} color={MET}>people</Label>
        <Label x={1420} y={150} start={wf(scene, 0, 'grow')} size={48} color={MET}>working</Label>
        <Label x={1750} y={150} start={wf(scene, 0, 'grow')} size={48} color={MET}>good ways</Label>
        {row(RY[0], wf(scene, 1, 'three'))}
        <Label x={1050} y={RY[0] + 10} start={wf(scene, 1, 'three')} size={60}>3</Label>
        <Eq x={1750} y={RY[0] + 4} center start={wf(scene, 1, 'good')} tex="2" size={68} color={GRN} />
        {row(RY[1], t4)}
        <Label x={1050} y={RY[1] + 10} start={t4} size={60}>4</Label>
        <Eq x={1750} y={RY[1] + 4} center start={wf(scene, 1, 'six')} tex="6" size={68} color={GRN} />
        {row(RY[2], wf(scene, 4, 'five'))}
        <Label x={1050} y={RY[2] + 10} start={wf(scene, 4, 'five')} size={60}>5</Label>
        <EqSplit x={1120} y={RY[2] + 6} size={56} parts={[['4', wf(scene, 4, 'four')], [T`{}\times 6`, wf(scene, 4, 'six')], [T`+ 12`, wf(scene, 4, 'twelve')], [T`{}\times 0`, wf(scene, 4, 'zero')]]} />
        <Eq x={1750} y={RY[2] + 4} center start={wf(scene, 4, 'twenty-four')} tex="24" size={68} color={GRN} />
        {row(RY[3], wf(scene, 5, 'six'))}
        <Label x={1050} y={RY[3] + 10} start={wf(scene, 5, 'six')} size={60}>6</Label>
        <EqSplit x={1120} y={RY[3] + 6} size={56} parts={[['5', wf(scene, 5, 'five')], [T`{}\times 24`, wf(scene, 5, 'twenty-four')], [T`+ 20`, wf(scene, 5, 'twenty')], [T`{}\times 2`, wf(scene, 5, 'two')]]} />
        <Eq x={1750} y={RY[3] + 4} center start={wf(scene, 5, 'hundred')} tex="160" size={68} color={GRN} />
        {row(RY[4], wf(scene, 6, 'seven'))}
        <Label x={1050} y={RY[4] + 10} start={wf(scene, 6, 'seven')} size={60}>7</Label>
        <EqSplit x={1120} y={RY[4] + 6} size={56} parts={[['6', wf(scene, 6, 'six')], [T`{}\times 160`, wf(scene, 6, 'hundred')], [T`+ 30`, wf(scene, 6, 'thirty')], [T`{}\times 6`, wf(scene, 6, 'six', 0, 0, 1)]]} />
        <EqSplit x={1130} y={715} size={68} parts={[['960', wf(scene, 6, 'nine')], [T`+ 180`, wf(scene, 6, 'one', 0, 0, 1)], ['=', wf(scene, 6, 'is')], [<AnsBox key="b" fillAt={rev} text="1140" w={220} h={96} />, wf(scene, 6, 'is')]]} />
        <Win from={rev} to={INF}>
          <div style={{ position: 'absolute', left: 1645, top: RY[4], width: 210, height: 84, borderRadius: 22, background: OK, color: '#fff', fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, rev))})` }}>1140</div>
        </Win>
      </div>
      {/* rule card */}
      <Card x={950} y={130} w={920} h={640} start={L3} end={L5} color={VIO} />
      <Label x={985} y={140} start={wf(scene, 3, 'rest')} end={L5} size={60} center={false}>new count =</Label>
      <Chip x={985} y={215} start={wf(scene, 2, 'slip')} end={L5} color={GRN} size={48}>slip in</Chip>
      <Eq x={985} y={280} start={wf(scene, 2, 'right')} end={L5} size={60} tex={T`(n-1)\times(\text{count for } n-1)`} />
      <EqSplit x={985} y={365} size={56} end={L5} parts={[[<span key="a">after any of</span>, wf(scene, 2, 'after')], ['n-1', wf(scene, 2, 'anyone')], [<span key="b">people</span>, wf(scene, 2, 'already')]]} />
      <Chip x={985} y={440} start={wf(scene, 3, 'fresh')} end={L5} color={AMB} size={48}>+ new loop of 3</Chip>
      <Eq x={985} y={505} start={w2} end={L5} size={60} tex={T`(n-1)(n-2)\times`} />
      <Eq x={985} y={580} start={w2} end={L5} size={60} tex={T`(\text{count for } n-3)`} />
      <Label x={985} y={675} start={ord} end={L5} size={50} center={false} color={MET}>two others, in order</Label>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const ringArr: Arr[] = [
    ...cyc([1, 3, 6, 7, 4], wf(scene, 0, 'counts'), 10, { dur: 16, end: L3 }),
    { a: 2, b: 5, t0: wf(scene, 0, 'nobody'), dur: 18, end: L3, recolor: [wf(scene, 1, 'trade'), RED] },
    { a: 5, b: 2, t0: wf(scene, 0, 'nobody', 0, 10), dur: 18, end: L3, recolor: [wf(scene, 1, 'trade'), RED] },
  ];
  const swapT = wf(scene, 1, 'trade');
  return (
    <>
      <ChoiceRow x={414} y={130} green={[1, 0]} bad={{ 3: 0, 0: L3, 4: at(scene, 4), 2: L6 }} />
      <Ring cx={480} cy={545} R={205} end={L3} arrows={ringArr} discs={[{ m: [2, 5], color: '#fde3e3', t0: swapT, end: L3 }]} />
      <Card x={1000} y={260} w={860} h={520} start={wf(scene, 0, 'one thousand')} end={L3} />
      <Eq x={1430} y={290} center start={wf(scene, 0, 'fifty-four')} end={L3} tex="1854" size={120} color={RED} />
      <Chip x={1430} y={470} center start={wf(scene, 0, 'own')} end={L3} color={OK} soft size={52}>no own gift <CheckIcon s={44} /></Chip>
      <Chip x={800} y={650} center start={swapT} end={L3} color={RED} size={60}>swap!</Chip>
      <Label x={1430} y={620} start={wf(scene, 1, 'second')} end={L3} size={56} color={RED}>second rule forgotten</Label>
      <Card x={300} y={260} w={1320} h={540} start={L3} />
      {/* L3 */}
      <EqSplit x={960} y={290} size={68} center end={L5} parts={[[<span key="a">4 people:</span>, wf(scene, 2, 'four')], [<span key="b" style={{ color: RED }}>3 ways</span>, wf(scene, 2, 'three')], [<XIcon key="c" s={56} />, wf(scene, 2, 'ways')], [<span key="d">really 6</span>, wf(scene, 2, 'ways', 0, 14)]]} />
      {/* L4 */}
      <EqSplit x={960} y={410} size={72} center end={L5} parts={[['30', wf(scene, 3, 'thirty')], [T`{}\times 3`, wf(scene, 3, 'three')], ['= 90', wf(scene, 3, 'ninety', 0, 8)]]} />
      <EqSplit x={960} y={530} size={72} center end={L5} parts={[['960', wf(scene, 3, 'nine')], ['+ 90', wf(scene, 3, 'ninety', 0, 0, 1)], ['= 1050', wf(scene, 3, 'one thousand fifty')]]} lastColor={RED} />
      {/* L5 */}
      <EqSplit x={960} y={320} size={72} center end={L6} parts={[['960', wf(scene, 4, 'nine')], ['+ 6', wf(scene, 4, 'six', 0, 0, 1)], [T`{}\times 180`, wf(scene, 4, 'one', 0, 0, 0)], ['= 2040', wf(scene, 4, 'eighty', 0, 16)]]} lastColor={RED} />
      <Chip x={960} y={470} center start={wf(scene, 4, 'twice')} end={L6} color={RED} soft size={56}>× 6 twice</Chip>
      {/* L6 */}
      <Chip x={960} y={320} center start={wf(scene, 5, 'fifty')} color={RED} size={60}>50 too many</Chip>
      <EqSplit x={960} y={450} size={72} center parts={[['1190', wf(scene, 5, 'one thousand')], ['- 1140', wf(scene, 5, "it's")], ['= 50', wf(scene, 5, 'fifty')]]} />
      <Label x={960} y={620} start={wf(scene, 5, 'no counting')} size={56} color={RED}>no counting step lands there</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ring {...RING} n={8} start={wf(scene, 0, 'eight', 0, -8)} />
    <Label x={1000} y={200} start={wf(scene, 0, 'eight')} size={68} color={VIO} center={false}>8 people</Label>
    <Chip x={1000} y={330} start={wf(scene, 0, 'four')} color={GRN} soft size={48}>every loop: at least 4 people</Chip>
    <Label x={1000} y={520} start={wf(scene, 1, 'how')} size={72} center={false}>How many ways?</Label>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Ring {...RING} n={8} />
    <Label x={1000} y={140} start={0} size={68} color={VIO} center={false}>8 people</Label>
    <Chip x={1000} y={232} start={0} color={GRN} soft size={48}>every loop: at least 4 people</Chip>
    <Label x={980} y={430} start={0} size={64} center={false} w={380}>How many ways?</Label>
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const Chunk: React.FC<{ y: number; cols: [string, string]; a: string; b: string; start: number; end?: number }> = ({ y, cols, a, b, start, end = INF }) => (
  <>
    <Chip x={1000} y={y} start={start} end={end} color={cols[0]} size={48}>{a}</Chip>
    <Chip x={1270} y={y} start={start} end={end} color={cols[1]} size={48}>{b}</Chip>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const g1 = [1, 2, 3, 4], g2 = [5, 6, 7, 8];
  const twice = wf(scene, 2, 'twice');
  const e8 = [1, 4, 7, 2, 5, 8, 3, 6];
  const loopT = wf(scene, 3, 'loops');
  const rev = wf(scene, 5, 'six');
  return (
    <>
      <Ring {...RING} n={8}
        arrows={[...cyc(e8, wf(scene, 1, 'eight'), 8, { dur: 12, end: L3 }), ...cyc([1, 2, 3, 4], loopT, 6, { dur: 14, end: L5 }), ...cyc([5, 6, 7, 8], loopT + 24, 6, { dur: 14, end: L5 })]}
        discs={[
          { m: g1, color: HA, t0: wf(scene, 2, 'plus'), end: twice }, { m: g2, color: HB, t0: wf(scene, 2, 'plus'), end: twice },
          { m: g1, color: HB, t0: twice, end: L4 }, { m: g2, color: HA, t0: twice, end: L4 },
          { m: g1, color: HA, t0: L4, end: L5 }, { m: g2, color: HB, t0: L4, end: L5 },
        ]} />
      {/* L1 */}
      <Label x={1000} y={150} start={wf(scene, 0, 'four')} end={L2} size={50} color={VIO} center={false}>every loop: at least 4 people</Label>
      <RowCard y={250} start={wf(scene, 0, 'eight', 0, 0, 1)} end={L2} color={GRN} tex="8" />
      <RowCard y={370} start={wf(scene, 0, 'four plus four')} end={L2} color={GRN} tex={T`4 + 4`} />
      <RowCard y={490} start={wf(scene, 0, 'five')} end={L2} color={RED} tex={T`5 + 3`} />
      <Chip x={1470} y={505} start={wf(scene, 0, 'three')} end={L2} color={RED} soft size={48}>3 too small</Chip>
      <Strike x={1020} y={540} w={400} start={wf(scene, 0, "won't")} end={L2} />
      {/* L2: one loop of eight */}
      <EqSplit x={960} y={150} size={48} lastColor={GRN} parts={[['7', wf(scene, 1, 'seven')], [T`{}\times 6`, wf(scene, 1, 'six')], [T`{}\times 5`, wf(scene, 1, 'five')], [T`{}\times 4`, wf(scene, 1, 'down')], [T`{}\times 3`, wf(scene, 1, 'down', 0, 8)], [T`{}\times 2`, wf(scene, 1, 'down', 0, 16)], [T`{}\times 1`, wf(scene, 1, 'one')], ['= 5040', wf(scene, 1, 'five', 0, 0, 1)]]} />
      {/* L3: choose the group */}
      <EqSplit x={1000} y={235} size={68} end={L5} parts={[[T`\dbinom{8}{4} =`, wf(scene, 2, 'choose')], ['70', wf(scene, 2, 'seventy')]]} />
      <Win from={wf(scene, 2, 'picks')} to={L5}>
        <Chunk y={445} cols={[GRN, VIO]} a="1 2 3 4" b="5 6 7 8" start={wf(scene, 2, 'picks')} />
        <Chunk y={530} cols={[VIO, GRN]} a="5 6 7 8" b="1 2 3 4" start={twice} />
        <Label x={1560} y={490} start={twice} size={48} color={MET} center={false}>= same split</Label>
      </Win>
      <EqSplit x={1000} y={625} size={68} end={L5} lastColor={GRN} parts={[[T`70 \div 2 =`, wf(scene, 2, 'so')], ['35', wf(scene, 2, 'thirty-five')]]} />
      {/* L4 */}
      <EqSplit x={1000} y={735} size={68} lastColor={GRN} parts={[['35', wf(scene, 3, 'thirty-five')], [T`{}\times 6`, wf(scene, 3, 'six', 0, 0, 1)], [T`{}\times 6`, wf(scene, 3, 'six', 0, 0, 2)], ['= 1260', wf(scene, 3, 'one thousand two hundred sixty')]]} />
      {/* L5 / L6 */}
      <EqSplit x={1000} y={300} size={80} parts={[['5040', wf(scene, 4, 'five')], [T`+ 1260`, wf(scene, 4, 'one thousand two hundred sixty')], ['=', wf(scene, 4, 'is')], [<AnsBox key="b" fillAt={rev} text="6300" w={260} />, wf(scene, 4, 'is')]]} />
      <Confetti x={1400} y={420} start={rev} seed={5} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const c1 = wf(scene, 0, 'handoffs'), c2 = wf(scene, 0, 'they'), c3 = wf(scene, 0, 'count');
  const mini = { R: 95, ar: 24, gs: 24, labels: false };
  return (
    <>
      <Win from={0} to={L2 + 20}>
        <Card x={130} y={140} w={540} h={610} start={c1} color={VIO} />
        <Card x={690} y={140} w={540} h={610} start={c2} color={GRN} />
        <Card x={1250} y={140} w={540} h={610} start={c3} color={AMB} />
        <Label x={400} y={560} start={c1} size={52} w={480}>arrows: owner → receiver</Label>
        <Label x={960} y={560} start={c2} size={52} w={480}>they form loops</Label>
        <Label x={1520} y={560} start={c3} size={52} w={480}>count by loop sizes</Label>
      </Win>
      <Win from={0} to={L2 + 20}>
        <Ring cx={400} cy={350} {...mini} start={c1} arrows={[{ a: 1, b: 3, t0: c1 + 8, dur: 30 }]} />
        <Ring cx={960} cy={350} {...mini} start={c2} gifts={false} arrows={cyc(TRIO, c2 + 8, 10, { dur: 14 })} discs={[{ m: TRIO, color: HA, t0: c2 + 40 }]} />
        <Ring cx={1400} cy={350} {...mini} R={45} n={3} start={c3} gifts={false} arrows={cyc([1, 2, 3], c3 + 8, 8, { dur: 12 })} discs={[{ m: [1, 2, 3], color: HA, t0: c3 + 6 }]} />
        <Ring cx={1645} cy={350} {...mini} R={55} n={4} start={c3} gifts={false} arrows={cyc([1, 2, 3, 4], c3 + 36, 6, { dur: 12 })} discs={[{ m: [1, 2, 3, 4], color: HB, t0: c3 + 30 }]} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Have fun swapping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sizes': Sizes,
  'sol1-seven': Seven,
  'sol1-split': Split,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the gift ring with three gifts mid-flight and a crossed-out swap. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Gets', <span key="u" style={{ color: RED }}>Whose?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 700 }}>
      <Ring cx={350} cy={350} R={212} ar={56} gs={72} w={700} h={700}
        arrows={[
          { a: 1, b: 3, t0: 0, fix: 0.35, w: 9 },
          { a: 3, b: 4, t0: 0, fix: 0.5, w: 9 },
          { a: 6, b: 7, t0: 0, fix: 0.5, w: 9 },
          { a: 2, b: 5, t0: 0, fix: 1, w: 9, color: RED },
          { a: 5, b: 2, t0: 0, fix: 1, w: 9, color: RED },
        ]} />
      <XMark x={380} y={372} start={-30} s={120} />
    </div>
  </ThumbFrame>
);

export type { Scene };
