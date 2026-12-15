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

export const SLUG = '2026-12-14-round-table-knights';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const KNT = '#0cc281'; // knight green
const LIA = '#ef4343'; // liar red
const GREY = '#cfd4da';
const MET = '#8d9ab3';

// ---------- word timing (words.json, hyphenated words split in two) ----------
type Words = Record<string, [string, number][]>;
const WN: Words = {};
for (const [k, v] of Object.entries(WORDS as unknown as Record<string, unknown>)) {
  if (k.endsWith(':segs')) continue;
  const out: [string, number][] = [];
  for (const [w, fr] of v as [string, number][]) w.split('-').forEach((p, i) => out.push([p, fr + i * 8]));
  WN[k] = out;
}
const WS = (s: Scene, i: number) => WN[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i. */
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const K_ = vc('K');

// ---------- text building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: string }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, box,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(box ? { border: `6px solid ${box}`, borderRadius: 24, padding: '4px 26px', background: '#fff' } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

// ---------- the round table ----------
type St = 'K' | 'L' | '?';
type Ring = { c: string; s: number; e?: number; dash?: boolean; pulse?: boolean };
type SeatSpec = {
  st?: [number, St][];
  ring?: Ring | Ring[];
  ok?: number;
  okEnd?: number;
  bubble?: [number, number];
  split?: [number, number];
  glow?: [number, number, string];
};
type Arc = { a: number; b: number; s: number; e?: number; c: string };
type Br = { a: number; b: number; s: number; e?: number; c: string; label?: string };

const stAt = (ev: [number, St][] | undefined, f: number): [St, number] => {
  let s: St = '?';
  let t = -1e6;
  for (const [fr, v] of ev ?? []) {
    if (f >= fr) {
      s = v;
      t = fr;
    }
  }
  return [s, t];
};

const ShieldIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 48">
    <path d="M20 3 L36 9 V24 C36 35 28 42 20 45 C12 42 4 35 4 24 V9 Z" fill="#fff" />
    <path d="M12 23 L18 29 L29 17" stroke={KNT} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const LiarIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M6 8 H42 Q44 8 44 10 V30 Q44 32 42 32 H22 L12 42 V32 H6 Q4 32 4 30 V10 Q4 8 6 8 Z" fill="#fff" />
    <path d="M17 14 L31 26 M31 14 L17 26" stroke={LIA} strokeWidth={5.5} strokeLinecap="round" />
  </svg>
);
const BubbleIcon: React.FC<{ x: number; y: number; rot: number; size: number; o: number }> = ({ x, y, rot, size, o }) => (
  <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * o})` }} width={size} height={size} viewBox="0 0 60 60">
    <path d="M8 6 H52 Q56 6 56 10 V36 Q56 40 52 40 H36 L30 52 L24 40 H8 Q4 40 4 36 V10 Q4 6 8 6 Z" fill="#fff" stroke={MET} strokeWidth={4} />
    <circle cx={18} cy={23} r={4} fill={MET} />
    <circle cx={30} cy={23} r={4} fill={MET} />
    <circle cx={42} cy={23} r={4} fill={MET} />
  </svg>
);

const Tok: React.FC<{ x: number; y: number; r: number; spec?: SeatSpec; fixed?: St }> = ({ x, y, r, spec = {}, fixed }) => {
  const f = useCurrentFrame();
  const [stv, t] = fixed ? [fixed, -1e6] : stAt(spec.st, f);
  const split = spec.split && f >= spec.split[0] && f < spec.split[1];
  const sc = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 14)));
  const bg = split ? `linear-gradient(90deg, ${KNT} 50%, ${LIA} 50%)` : stv === 'K' ? KNT : stv === 'L' ? LIA : GREY;
  const g = spec.glow && f >= spec.glow[0] && f < spec.glow[1];
  const ring = (Array.isArray(spec.ring) ? spec.ring : spec.ring ? [spec.ring] : []).find((q) => f >= q.s && f < (q.e ?? INF)) ?? null;
  const pulse = ring?.pulse ? 1 + 0.09 * Math.sin((f - ring.s) / 3) : 1;
  const ok = spec.ok !== undefined && f >= spec.ok && f < (spec.okEnd ?? INF);
  return (
    <>
      {g && <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxShadow: `0 0 ${r * 0.7}px ${r * 0.3}px ${spec.glow![2]}`, opacity: 0.8 + 0.2 * Math.sin(f / 4) }} />}
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 4px 12px rgba(30,40,80,0.2)', fontSize: Math.max(48, r * 1.1), fontWeight: 900, color: split ? '#fff' : '#6b7280' }}>
        {(stv === '?' || split) && '?'}
        {stv === 'K' && !split && <ShieldIcon size={r * 1.2} />}
        {stv === 'L' && !split && <LiarIcon size={r * 1.25} />}
      </div>
      {ring && <div style={{ position: 'absolute', left: x - r - 14, top: y - r - 14, width: 2 * r + 28, height: 2 * r + 28, boxSizing: 'border-box', borderRadius: '50%', border: `${r > 40 ? 7 : 6}px ${ring.dash ? 'dashed' : 'solid'} ${ring.c}`, transform: `scale(${pulse})`, opacity: ease(f, ring.s, 6) }} />}
      {ok && (
        <svg style={{ position: 'absolute', left: x + r * 0.42, top: y - r * 1.2, transform: `scale(${pop(f, spec.ok!)})` }} width={Math.max(38, r * 0.8)} height={Math.max(38, r * 0.8)} viewBox="0 0 40 40">
          <circle cx={20} cy={20} r={19} fill={OK} stroke="#fff" strokeWidth={3} />
          <path d="M10 21 L17 28 L30 12" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </>
  );
};

const BASE_R = 330;
const BASE_T = 58;
const Table: React.FC<{ cx: number; cy: number; sc: number; n?: number; seats?: Record<number, SeatSpec>; arcs?: Arc[]; brackets?: Br[]; bs?: number; children?: React.ReactNode }> = ({
  cx, cy, sc, n = 9, seats = {}, arcs = [], brackets = [], bs, children,
}) => {
  const f = useCurrentFrame();
  const R = BASE_R * sc;
  const r = BASE_T * sc;
  const th = (i: number) => ((-90 + (360 / n) * i) * Math.PI) / 180;
  const pt = (i: number, rad = R): [number, number] => [cx + rad * Math.cos(th(i)), cy + rad * Math.sin(th(i))];
  const Rb = R + r + 24 * sc;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: cx - 230 * sc, top: cy - 230 * sc, width: 460 * sc, height: 460 * sc, borderRadius: '50%', background: '#f1e3c9', border: `${Math.max(5, 9 * sc)}px solid #dcc7a2`, boxSizing: 'border-box' }} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {arcs.map((a, k) => {
          if (f < a.s || f >= (a.e ?? INF)) return null;
          const p = ease(f, a.s, 12);
          const dir = (a.b - a.a + n) % n === 1 ? 1 : -1;
          const d = (r * 1.15) / R;
          const t1 = th(a.a) + dir * d;
          const tb = th(a.a) + (dir * 2 * Math.PI) / n;
          const t2 = tb - dir * d;
          const [x1, y1] = [cx + R * Math.cos(t1), cy + R * Math.sin(t1)];
          const [x2, y2] = [cx + R * Math.cos(t2), cy + R * Math.sin(t2)];
          const tx = -dir * Math.sin(t2);
          const ty = dir * Math.cos(t2);
          const L = 24;
          const bx = x2 - tx * L;
          const by = y2 - ty * L;
          return (
            <g key={k} opacity={Math.min(1, p * 1.5)}>
              <path d={`M ${x1} ${y1} A ${R} ${R} 0 0 ${dir > 0 ? 1 : 0} ${x2} ${y2}`} stroke={a.c} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {p > 0.85 && <polygon points={`${x2 + tx * 6},${y2 + ty * 6} ${bx - ty * 15},${by + tx * 15} ${bx + ty * 15},${by - tx * 15}`} fill={a.c} />}
            </g>
          );
        })}
        {brackets.map((b, k) => {
          if (f < b.s || f >= (b.e ?? INF)) return null;
          const p = ease(f, b.s, 14);
          const eps = (r * 0.95) / Rb;
          const t1 = th(b.a) - eps;
          const t2 = th(b.b) + eps;
          const [x1, y1] = [cx + Rb * Math.cos(t1), cy + Rb * Math.sin(t1)];
          const [x2, y2] = [cx + Rb * Math.cos(t2), cy + Rb * Math.sin(t2)];
          const tk = 18;
          return (
            <g key={k} opacity={p}>
              <path d={`M ${x1} ${y1} A ${Rb} ${Rb} 0 ${t2 - t1 > Math.PI ? 1 : 0} 1 ${x2} ${y2}`} stroke={b.c} strokeWidth={9} fill="none" strokeLinecap="round" />
              <line x1={x1} y1={y1} x2={x1 - tk * Math.cos(t1)} y2={y1 - tk * Math.sin(t1)} stroke={b.c} strokeWidth={9} strokeLinecap="round" />
              <line x1={x2} y1={y2} x2={x2 - tk * Math.cos(t2)} y2={y2 - tk * Math.sin(t2)} stroke={b.c} strokeWidth={9} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = pt(i);
        const sp = seats[i] ?? {};
        const bub = sp.bubble && f >= sp.bubble[0] && f < sp.bubble[1];
        const [bx, by] = pt(i, R + r + 40 * Math.max(sc, 0.6));
        return (
          <div key={i}>
            <Tok x={x} y={y} r={r} spec={sp} />
            {bub && <BubbleIcon x={bx} y={by} rot={(th(i) * 180) / Math.PI + 90} size={bs ?? Math.max(56, 76 * sc)} o={ease(f, sp.bubble![0], 8) * (1 - ease(f, sp.bubble![1] - 8, 8))} />}
          </div>
        );
      })}
      {brackets.map((b, k) => {
        if (!b.label || f < b.s + 6 || f >= (b.e ?? INF)) return null;
        const mid = (th(b.a) + th(b.b)) / 2;
        const lr = Rb + 46 * Math.max(sc, 0.7);
        return (
          <div key={k} style={{ position: 'absolute', left: cx + lr * Math.cos(mid) - 30, top: cy + lr * Math.sin(mid) - 36, width: 60, textAlign: 'center', fontSize: 60, fontWeight: 900, color: b.c, opacity: ease(f, b.s + 6, 8) }}>{b.label}</div>
        );
      })}
      {children}
    </div>
  );
};

/** Build per-seat state changes: seat i becomes states[i] at times[i] (a missing time or '-' keeps it out). */
const fill = (seats: Record<number, SeatSpec>, states: (St | '-')[], times: number[]) => {
  states.forEach((s, i) => {
    if (s === '-') return;
    const sp = (seats[i] = seats[i] ?? {});
    sp.st = [...(sp.st ?? []), [times[i], s]];
  });
  return seats;
};
const reset = (seats: Record<number, SeatSpec>, n: number, t: number) => {
  for (let i = 0; i < n; i++) {
    const sp = (seats[i] = seats[i] ?? {});
    sp.st = [...(sp.st ?? []), [t, '?']];
  }
  return seats;
};
const set = (seats: Record<number, SeatSpec>, i: number, p: Partial<SeatSpec>) => {
  seats[i] = { ...(seats[i] ?? {}), ...p };
};

const SEVEN: St[] = ['L', 'K', 'K', 'K', 'L', 'K', 'K', 'K', 'K']; // liars at 0, 4
const SIX: St[] = ['K', 'K', 'L', 'K', 'K', 'L', 'K', 'K', 'L']; // liars at 2, 5, 8
const ALT: St[] = ['K', 'L', 'K', 'L', 'K', 'L', 'K', 'L', 'K'];
const ELEVEN: St[] = ['K', 'K', 'L', 'K', 'K', 'L', 'K', 'K', 'L', 'K', 'L']; // liars at 2, 5, 8, 10
const TX = 600;
const TY = 480;
const TS = 0.86;
const PX = 1000; // right panel x
const PW = 880;

// ---------- question cards ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Prompt: React.FC<{ x: number; y: number; w: number; sz: number; eleven?: boolean; m1?: number; mk_?: number; ml?: number; m3?: number; m4?: number; start?: number }> = ({
  x, y, w, sz, eleven = false, m1 = INF, mk_ = INF, ml = INF, m3 = INF, m4 = INF, start = 0,
}) => {
  const f = useCurrentFrame();
  const kc = f >= mk_ ? KNT : C.ink;
  const lc = f >= ml ? LIA : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      {eleven ? <>{mk(m1, 'Eleven people')} sit around a round table.</> : <>Nine people sit around a {mk(m1, 'round table')}.</>}
      {!eleven && (
        <>
          {' '}Each is either a <span style={{ color: kc, fontWeight: 900 }}>knight</span>, who always tells the truth, or a <span style={{ color: lc, fontWeight: 900 }}>liar</span>, who always lies.
        </>
      )}
      {' '}Each person says, “{mk(m3, 'At least one of my two neighbors is a liar.')}” What is the{' '}
      <span style={{ textDecoration: f >= m4 ? 'underline' : 'none', textDecorationColor: VIO, textDecorationThickness: 6, textUnderlineOffset: 6 }}>largest possible number of knights</span>?
    </div>
  );
};
const CH = ['3', '4', '5', '6', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Big speech bubble with text and a tail toward the seat. */
const SayBubble: React.FC<{ x: number; y: number; w: number; tail: 'left' | 'right'; start: number; children: React.ReactNode }> = ({ x, y, w, tail, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `5px solid ${MET}`, borderRadius: 30, padding: '10px 18px', fontSize: 48, fontWeight: 800, transform: `scale(${p})`, transformOrigin: tail === 'left' ? '0 60%' : '100% 60%', boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
      {children}
      <div style={{ position: 'absolute', top: 36, [tail]: -22, width: 0, height: 0, borderTop: '16px solid transparent', borderBottom: '16px solid transparent', [tail === 'left' ? 'borderRight' : 'borderLeft']: `24px solid ${MET}` }} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const nine = wf(scene, 0, 'nine');
  return (
    <>
      <Table cx={960} cy={475} sc={1}>
        <Label x={960} y={380} center size={150} weight={900} start={nine}>9</Label>
        <Chip x={960} y={555} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>Guess first!</Chip>
      </Table>
      <SayBubble x={1262} y={185} w={540} tail="left" start={wf(scene, 0, 'liar')}>A liar's beside me!</SayBubble>
      <SayBubble x={1168} y={745} w={540} tail="left" start={wf(scene, 0, 'sits')}>A liar's beside me!</SayBubble>
      <SayBubble x={52} y={598} w={540} tail="right" start={wf(scene, 0, 'beside')}>A liar's beside me!</SayBubble>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['three', 'four', 'five', 'six', 'seven'].map((w) => wf(scene, 4, w));
  const seats: Record<number, SeatSpec> = {};
  for (let i = 0; i < 9; i++) seats[i] = { bubble: [wf(scene, 2, 'at'), wf(scene, 2, 'at') + 50] };
  return (
    <>
      <Table cx={960 - (960 - TX) * k} cy={475 + (TY - 475) * k} sc={1 - (1 - TS) * k} seats={seats} />
      <Prompt x={PX} y={130} w={PW} sz={48} m1={wf(scene, 0, 'round table')} mk_={wf(scene, 1, 'knight')} ml={wf(scene, 1, 'liar')} m3={wf(scene, 2, 'at least')} m4={wf(scene, 3, 'largest')} />
      <ChoiceRow x={PX} y={690} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const seats: Record<number, SeatSpec> = {};
  const s0 = wf(scene, 0, 'knight');
  for (let i = 0; i < 9; i++) seats[i] = { split: [s0 + i * 3, s0 + i * 3 + 36] };
  return (
    <>
      <Table cx={TX} cy={TY} sc={TS} seats={seats} />
      <Card x={PX} y={190} w={PW} h={150} start={wf(scene, 0, 'seat')} color={VIO} />
      <Label x={PX + 40} y={230} size={56} weight={900} start={wf(scene, 0, 'seat')}>Each seat: knight or liar</Label>
      <Card x={PX} y={400} w={PW} h={230} start={wf(scene, 0, 'we')} color={KNT} />
      <Label x={PX + 40} y={430} size={56} weight={900} w={PW - 80} start={wf(scene, 0, 'we')}>Goal: as many knights as possible</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Prompt x={60} y={125} w={1290} sz={48} />
    <ChoiceRow x={60} y={505} />
    <Table cx={1010} cy={672} sc={0.45} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Prompt x={60} y={125} w={1290} sz={48} eleven />
    <Table cx={700} cy={640} sc={0.55} n={11} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: decode the sentence ----------
const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const bubStart = wf(scene, 0, 'decode');
  const trueAt = wf(scene, 0, 'truth');
  const falseAt = wf(scene, 2, 'false');
  const verdict = f >= falseAt ? 'FALSE' : f >= trueAt && f < L2 ? 'TRUE' : '';
  const vcol = verdict === 'FALSE' ? LIA : KNT;
  const mid: SeatSpec = { st: [[wf(scene, 0, 'knights'), 'K'], [wf(scene, 2, "liar's"), 'L']] };
  const left: SeatSpec = { st: [[wf(scene, 1, 'liar'), 'L'], [L2, '?'], [wf(scene, 3, 'knights'), 'K']] };
  const right: SeatSpec = { st: [[wf(scene, 3, 'knights'), 'K']] };
  const R = 70;
  const sw = f >= falseAt ? LIA : f >= trueAt && f < L2 ? KNT : MET;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 230 560 Q 480 400 730 560" stroke="#dcc7a2" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.7} />
      </svg>
      {/* the sentence of the middle seat */}
      <div style={{ position: 'absolute', left: 90, top: 170, width: 780, boxSizing: 'border-box', background: '#fff', border: `5px solid ${sw}`, borderRadius: 28, padding: '10px 24px', textAlign: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, bubStart, 10), transform: `translateY(${(1 - ease(f, bubStart, 10)) * 14}px)` }}>
        “At least one neighbor is a liar”
        <div style={{ height: 66, fontSize: 52, fontWeight: 900, color: vcol, opacity: verdict ? 1 : 0 }}>{verdict || '·'}</div>
      </div>
      <Tok x={230} y={560} r={R} spec={left} />
      <Tok x={480} y={470} r={R} spec={mid} />
      <Tok x={730} y={560} r={R} spec={right} />
      <Label x={480} y={620} center size={52} color={LIA} start={wf(scene, 2, 'no')} end={L3}>opposite: no liar next to me</Label>
      {/* rule cards */}
      <Card x={PX} y={170} w={PW} h={170} start={wf(scene, 1, 'every')} color={KNT} />
      <Label x={PX + 36} y={200} w={PW - 72} size={52} weight={900} start={wf(scene, 1, 'every')}>Every knight sits next to a liar</Label>
      <Card x={PX} y={400} w={PW} h={410} start={wf(scene, 3, 'both')} color={LIA} />
      <Label x={PX + 36} y={430} w={PW - 72} size={52} weight={900} start={wf(scene, 3, 'both')}>A liar's neighbors are both knights</Label>
      <Label x={PX + 36} y={580} w={PW - 72} size={56} weight={900} color={LIA} start={wf(scene, 3, 'two')}>Liars never sit together</Label>
      <Win from={wf(scene, 3, 'together')} to={INF}>
        <Tok x={1400} y={740} r={44} fixed="L" />
        <Tok x={1500} y={740} r={44} fixed="L" />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={1340} y1={690} x2={1560} y2={790} stroke={LIA} strokeWidth={12} strokeLinecap="round" />
        </svg>
      </Win>
    </>
  );
};

// ---------- solution 1: seven fails, six works ----------
const Check: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5);
  const end = lineEnd(scene, 6);
  const seats: Record<number, SeatSpec> = {};
  // L0: seven knights, two liars at seats 0 and 4
  fill(seats, SEVEN, SEVEN.map((_, i) => wf(scene, 0, 'two liars') + i * 3));
  // L1 / L2: halos and rings
  const halo = [8, 1, 3, 5];
  halo.forEach((s, k) => set(seats, s, { ...seats[s], ring: { c: AMB, s: wf(scene, 1, 'four') + k * 4, e: L3 } }));
  const lyingAt = wf(scene, 2, 'lying');
  [2, 6, 7].forEach((s, k) => set(seats, s, { ...seats[s], ring: { c: RED, s: wf(scene, 1, 'three') + k * 4, e: L3, dash: true } }));
  // L2: the three rings flash "lying"
  [2, 6, 7].forEach((s) => set(seats, s, { ...seats[s], ring: { ...(seats[s].ring as Ring), pulse: true, e: L3 } }));
  // L3: reset, then 6 knights
  reset(seats, 9, L3);
  const t6 = [wf(scene, 3, 'knight'), wf(scene, 3, 'knight', 0, 0, 1), wf(scene, 3, 'liar'), ...[0, 1, 2, 3, 4, 5].map((k) => wf(scene, 3, 'three', 0, 0, 1) + 4 + k * 4)];
  fill(seats, SIX, t6);
  for (let i = 0; i < 9; i++) set(seats, i, { ...seats[i], ok: wf(scene, 4, 'every') + i * 3 });
  const arcs: Arc[] = [];
  [0, 4].forEach((l, k) => {
    arcs.push({ a: l, b: (l + 1) % 9, s: wf(scene, 0, 'neighbors') + k * 3, e: L1, c: LIA });
    arcs.push({ a: l, b: (l + 8) % 9, s: wf(scene, 0, 'neighbors') + k * 3, e: L1, c: LIA });
  });
  [2, 5, 8].forEach((l, k) => {
    arcs.push({ a: l, b: (l + 1) % 9, s: wf(scene, 4, 'between') + k * 3, e: L5, c: KNT });
    arcs.push({ a: l, b: (l + 8) % 9, s: wf(scene, 4, 'between') + k * 3, e: L5, c: KNT });
  });
  [[0, 8], [1, 2], [3, 2], [4, 5], [6, 5], [7, 8]].forEach(([a, b], k) => arcs.push({ a, b, s: wf(scene, 4, 'touches') + k * 3, e: L5, c: VIO }));
  return (
    <>
      <Table cx={TX} cy={TY} sc={TS} seats={seats} arcs={arcs}>
        <Win from={end} to={INF}>
          <Chip x={TX} y={TY - 52} center start={end} color={OK} size={76}>6 knights</Chip>
        </Win>
      </Table>
      <Confetti x={TX} y={TY} start={end} seed={4} />
      <Chime start={end} />
      {/* the two rules, small */}
      <Card x={PX} y={118} w={PW} h={76} start={0} color={KNT} />
      <Label x={PX + 28} y={128} size={48} start={0}>Knights sit next to a liar</Label>
      <Card x={PX} y={206} w={PW} h={76} start={0} color={LIA} />
      <Label x={PX + 28} y={216} size={48} start={0}>Liars never sit together</Label>
      {/* L0 */}
      <Chip x={PX} y={310} start={wf(scene, 0, 'seven')} end={L3} color={VIO} soft size={58}>Try 7 knights?</Chip>
      <Win from={wf(scene, 0, 'liars')} to={L1}>
        <Chip x={PX} y={410} start={wf(scene, 0, 'liars')} color={LIA} size={56}>9 − 7 = 2 liars</Chip>
        <Label x={PX} y={520} size={52} start={wf(scene, 0, 'neighbors') - 8}>2 neighbors each</Label>
      </Win>
      {/* L1 */}
      <EqSplit x={PX} y={420} end={L2} parts={[[T`2 \times 2 =`, wf(scene, 1, 'at')], [T`4`, wf(scene, 1, 'four')], [W('next to a liar'), wf(scene, 1, 'next')]]} lastColor={C.ink} />
      <EqSplit x={PX} y={520} end={L2} parts={[[T`7 - 4 =`, wf(scene, 1, 'liar') + 12], [T`3`, wf(scene, 1, 'three')], [W('with none'), wf(scene, 1, 'none')]]} lastColor={RED} />
      {/* L2 */}
      <Chip x={1560} y={310} start={wf(scene, 2, 'fails')} end={L3} color={RED} size={58}>7 ✗</Chip>
      <Label x={PX} y={420} size={56} color={RED} weight={900} start={lyingAt} end={L3}>3 knights lying!</Label>
      <Label x={PX} y={520} size={52} start={wf(scene, 2, 'more')} end={L3}>more knights:</Label>
      <Label x={PX} y={595} size={52} color={RED} start={wf(scene, 2, 'fewer')} end={L3}>even fewer liars ✗</Label>
      {/* L3 */}
      <Chip x={PX} y={310} start={wf(scene, 3, 'six')} end={L5} color={VIO} soft size={58}>Try 6 knights</Chip>
      <Chip x={PX} y={410} start={wf(scene, 3, 'three')} end={L5} color={LIA} size={56}>3 liars</Chip>
      <ChoiceRow x={PX} y={730} start={0} greenAt={end} />
      <Label x={PX} y={510} size={52} start={wf(scene, 4, 'every')} end={L5}>Every sentence works!</Label>
    </>
  );
};

// ---------- solution 2: groups between liars ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L7 = at(scene, 7);
  const clear = wf(scene, 1, 'liars');
  const seats: Record<number, SeatSpec> = {};
  SIX.forEach((s, i) => {
    seats[i] = { st: s === 'L' ? [[0, 'L']] : [[0, 'K'], [clear, '?']] };
  });
  const op = 0.4 + 0.6 * ease(f, clear - 4, 12);
  const g = wf(scene, 1, 'groups');
  const brackets: Br[] = [[0, 1], [3, 4], [6, 7]].map(([a, b], k) => ({ a, b, s: [g, wf(scene, 1, 'one'), wf(scene, 1, 'liar')][k], c: VIO }));
  const gt = wf(scene, 2, 'three');
  const row = (i: number) => 1080 + i * 150;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: op }}>
        <Table cx={TX} cy={TY} sc={TS} seats={seats} brackets={brackets} />
      </div>
      <Label x={PX} y={150} size={52} color={VIO} start={wf(scene, 0, 'proves')} end={L2}>Prove nothing beats 6</Label>
      {/* L2: a group of three */}
      <Win from={L2} to={L3}>
        <Label x={PX} y={160} size={56} weight={900} start={gt}>Could a group hold 3?</Label>
        <Tok x={row(0)} y={330} r={48} fixed="L" />
        <Tok x={row(4)} y={330} r={48} fixed="L" />
        {[1, 2, 3].map((i) => (
          <Tok key={i} x={row(i)} y={330} r={48} spec={{ st: [[gt + (i - 1) * 8, 'K']], ring: i === 2 ? { c: RED, s: wf(scene, 2, 'middle'), pulse: true } : undefined }} />
        ))}
        <Label x={row(2)} y={430} center size={52} color={RED} weight={900} start={wf(scene, 2, 'no')}>no liar beside me</Label>
      </Win>
      {/* L3 .. L6: the algebra */}
      <EqSplit x={PX} y={170} end={L7} parts={[[W('each group'), wf(scene, 3, 'each')], [T`\le 2`, wf(scene, 3, 'two')], [W('knights'), wf(scene, 3, 'knights')]]} />
      <EqSplit x={PX} y={255} end={L7} parts={[[W('knights'), wf(scene, 3, 'knights', 0, 0, 1)], [T`\le 2 \times`, wf(scene, 3, 'two', 0, 0, 1)], [W('liars'), wf(scene, 3, 'liars')]]} />
      <EqSplit x={PX} y={350} end={L7} parts={[[W('knights ='), wf(scene, 4, 'knights')], [K_, wf(scene, 4, 'k')]]} />
      <EqSplit x={PX} y={435} end={L7} parts={[[W('liars ='), wf(scene, 4, 'liars')], [T`9\;{-}\;`, wf(scene, 4, 'nine')], [K_, wf(scene, 4, 'k', 0, 0, 1)]]} />
      <EqSplit x={PX} y={520} size={58} end={L7} parts={[[T`${K_} \le`, wf(scene, 5, 'at')], [T`2(9 - ${K_})`, wf(scene, 5, 'twice')], [T`= 18 - 2${K_}`, wf(scene, 5, 'which')]]} />
      <EqSplit x={PX} y={610} end={L7} parts={[[T`3${K_} \le 18`, wf(scene, 6, 'three')]]} />
      <EqSplit x={PX} y={700} end={L7} parts={[[T`${K_} \le 6`, wf(scene, 6, 'six', 0, -12)]]} box={OK} />
      {/* L7: a huge table */}
      <Card x={PX} y={170} w={PW} h={640} start={L7} color={VIO} />
      <Label x={PX + 50} y={210} size={72} weight={900} start={wf(scene, 7, 'ninety')}>99 seats</Label>
      <Label x={PX + 50} y={330} size={64} weight={900} color={KNT} start={wf(scene, 7, 'sixty')}>at most 66 knights</Label>
      <Win from={wf(scene, 7, 'huge')} to={INF}>
        {Array.from({ length: 9 }, (_, i) => (
          <Tok key={i} x={PX + 74 + i * 84} y={560} r={34} spec={{ st: [[wf(scene, 7, 'huge') + i * 4, i % 3 === 2 ? 'L' : 'K']] }} />
        ))}
        <Label x={PX + 74 + 9 * 84 - 40} y={512} size={64} weight={900} color={C.muted} start={wf(scene, 7, 'huge') + 40}>…</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const seats: Record<number, SeatSpec> = {};
  fill(seats, SEVEN, SEVEN.map((_, i) => wf(scene, 0, 'kept') + i * 2));
  reset(seats, 9, L2);
  const alt0 = wf(scene, 2, 'alternated') + 8;
  fill(seats, ALT, ALT.map((_, i) => alt0 + i * 6));
  reset(seats, 9, L5);
  fill(seats, SIX, SIX.map(() => wf(scene, 5, 'liars')));
  reset(seats, 9, L6);
  const pl = [0, 2, 4, 6, 8];
  const p0 = wf(scene, 6, 'nine');
  const times = [p0 + 4, p0 + 15, p0 + 26, p0 + 37, wf(scene, 6, 'liars')];
  pl.forEach((s, k) => set(seats, s, { ...seats[s], st: [...(seats[s].st ?? []), [times[k], 'L']] }));
  // L1: halos + rings
  [8, 1, 3, 5].forEach((s, k) => set(seats, s, { ...seats[s], ring: { c: AMB, s: wf(scene, 1, 'four') + k * 3, e: L2 } }));
  [8, 0].forEach((s) => set(seats, s, { ...seats[s], ring: [...([] as Ring[]).concat(seats[s].ring ?? []), { c: RED, s: wf(scene, 6, 'apart'), pulse: true }] }));
  [2, 6, 7].forEach((s, k) => set(seats, s, { ...seats[s], ring: { c: RED, s: wf(scene, 1, 'three') + k * 3, e: L2, dash: true } }));
  // ticks on the alternating seating
  for (let i = 0; i < 9; i++) set(seats, i, { ...seats[i], ok: wf(scene, 3, 'valid') + i * 3, okEnd: L4 });
  [1, 3, 5, 7].forEach((s) => set(seats, s, { ...seats[s], glow: [wf(scene, 3, 'four'), L4, '#f59f0a'] }));
  [1, 3, 5, 7].forEach((s) => set(seats, s, { ...seats[s], glow: [wf(scene, 4, 'liars'), L5, '#f59f0a'], ok: seats[s].ok, okEnd: seats[s].okEnd }));
  [2, 5, 8].forEach((s) => set(seats, s, { ...seats[s], glow: [wf(scene, 5, 'liars'), L6, '#f59f0a'] }));
  const hdr = (v: string, s: number, e: number) => (
    <Label x={PX + 40} y={150} size={88} weight={900} color={RED} start={s} end={e}>{v}</Label>
  );
  const sub = (v: string, s: number, e: number) => (
    <Label x={PX + 40} y={265} size={54} weight={800} start={s} end={e}>{v}</Label>
  );
  return (
    <>
      <Table cx={TX} cy={TY} sc={TS} seats={seats} />
      <Card x={PX} y={130} w={PW} h={250} start={0} />
      {hdr('E · 7', wf(scene, 0, 'seven'), L2)}
      {sub('only keep liars apart', wf(scene, 0, 'only'), L2)}
      {hdr('C · 5', wf(scene, 2, 'five'), L4)}
      {sub('alternate every seat', wf(scene, 2, 'alternated'), L4)}
      {hdr('B · 4', wf(scene, 4, 'four'), L5)}
      {sub('count the most liars', wf(scene, 4, 'most'), L5)}
      {hdr('A · 3', wf(scene, 5, 'three'), L6)}
      {sub('liars in our best seating', wf(scene, 5, 'liars'), L6)}
      {hdr('3 or 4 knights', wf(scene, 6, 'three'), INF)}
      {sub("can't even happen", wf(scene, 6, 'means'), INF)}
      {/* L1 */}
      <Label x={PX + 40} y={430} size={56} color={AMB} weight={900} start={wf(scene, 1, 'four')} end={L2}>4 next to a liar</Label>
      <Label x={PX + 40} y={520} size={56} color={RED} weight={900} start={wf(scene, 1, 'three')} end={L2}>3 have none</Label>
      {/* L3 */}
      <Label x={PX + 40} y={430} size={56} weight={900} start={wf(scene, 3, 'four')} end={L4}>liars: 4</Label>
      <Chip x={PX + 40} y={520} start={wf(scene, 3, 'three')} end={L4} color={OK} size={56}>3 would do</Chip>
      {/* L6 */}
      <Label x={PX + 40} y={430} size={56} weight={900} start={wf(scene, 6, 'nine')}>9 seats</Label>
      <Label x={PX + 40} y={520} size={56} color={RED} weight={900} start={wf(scene, 6, 'apart')}>5 liars: no room</Label>
      <Label x={PX + 40} y={620} size={52} color={RED} start={wf(scene, 6, 'means')}>9 − 4 = 5, 9 − 3 = 6 liars</Label>
    </>
  );
};

// ---------- variant ----------
const VTX = 600;
const VTY = 470;
const VTS = 0.8;
const Variant: SceneComponent = ({ scene }) => {
  const seats: Record<number, SeatSpec> = {};
  for (let i = 0; i < 11; i++) seats[i] = { bubble: [wf(scene, 1, 'at'), wf(scene, 1, 'at') + 50] };
  return (
    <>
      <Table cx={VTX} cy={VTY} sc={VTS} n={11} seats={seats} />
      <Prompt x={PX} y={150} w={PW} sz={48} eleven m1={wf(scene, 0, 'eleven')} m3={wf(scene, 1, 'at least')} m4={wf(scene, 2, 'largest')} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const seats: Record<number, SeatSpec> = {};
  [2, 5, 8, 10].forEach((s, k) => { seats[s] = { st: [[wf(scene, 3, 'four') + k * 8, 'L']] }; });
  [0, 1, 3, 4, 6, 7, 9].forEach((s, k) => { seats[s] = { st: [[wf(scene, 3, 'knight') + k * 5, 'K']] }; });
  for (let i = 0; i < 11; i++) set(seats, i, { ...seats[i], ok: wf(scene, 3, 'every') + i * 2 });
  const brackets: Br[] = [
    { a: 0, b: 1, s: wf(scene, 3, 'two'), c: VIO, label: '2' },
    { a: 3, b: 4, s: wf(scene, 3, 'two', 0, 0, 1), c: VIO, label: '2' },
    { a: 6, b: 7, s: wf(scene, 3, 'two', 0, 0, 2), c: VIO, label: '2' },
    { a: 9, b: 9, s: wf(scene, 3, 'one', 0, 0, 0), c: VIO, label: '1' },
  ];
  return (
    <>
      <Table cx={VTX} cy={VTY} sc={VTS} n={11} seats={seats} brackets={brackets}>
        <Win from={end} to={INF}>
          <Chip x={VTX} y={VTY - 50} center start={end} color={OK} size={70}>7 knights</Chip>
        </Win>
      </Table>
      <Confetti x={VTX} y={VTY} start={end} seed={9} />
      <Chime start={end} />
      <EqSplit x={PX} y={150} parts={[[W('knights'), wf(scene, 0, 'knights')], [T`\le 2 \times`, wf(scene, 0, 'two')], [W('liars'), wf(scene, 0, 'liars')]]} />
      <EqSplit x={PX} y={240} parts={[[W('liars ='), wf(scene, 0, 'liars', 0, 0, 1)], [T`11\;{-}\;`, wf(scene, 0, 'eleven')], [K_, wf(scene, 0, 'k')]]} />
      <EqSplit x={PX} y={340} parts={[[T`${K_} \le 22 - 2${K_}`, wf(scene, 1, 'k')]]} />
      <EqSplit x={PX} y={430} parts={[[T`3${K_} \le 22`, wf(scene, 1, 'three')]]} />
      <EqSplit x={PX} y={530} parts={[[T`3 \times 7 = 21`, wf(scene, 2, 'seven')], [T`\le 22`, wf(scene, 2, 'twenty', 0, 0, 0) + 10]]} lastColor={OK} />
      <EqSplit x={PX} y={620} parts={[[T`3 \times 8 = 24`, wf(scene, 2, 'eight')], [T`> 22`, wf(scene, 2, 'twenty', 0, 0, 1) + 6]]} lastColor={RED} />
      <EqSplit x={PX} y={710} parts={[[T`${K_} \le 7`, wf(scene, 2, 'at', 0, 0, 0)]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const seats: Record<number, SeatSpec> = {};
    fill(seats, SIX, SIX.map((_, i) => wf(scene, 0, 'then') + i * 4));
  return (
    <>
      <Win from={0} to={L1}>
        <Label x={960} y={130} center size={60} weight={900} start={wf(scene, 0, 'turn')}>
          <span style={{ color: VIO }}>sentence</span> → <span style={{ color: LIA }}>seating rule</span> → <span style={{ color: KNT }}>biggest pattern</span>
        </Label>
        <Card x={100} y={250} w={820} h={170} start={wf(scene, 0, 'sentence')} color={KNT} />
        <Label x={130} y={280} w={820} size={52} weight={900} start={wf(scene, 0, 'sentence')}>Every knight sits next to a liar</Label>
        <Card x={1000} y={250} w={820} h={170} start={wf(scene, 0, 'rule')} color={LIA} />
        <Label x={1030} y={280} w={760} size={52} weight={900} start={wf(scene, 0, 'rule')}>Liars never sit together</Label>
        <Label x={960} y={440} center size={72} weight={900} color={MET} start={wf(scene, 0, 'then')}>↓</Label>
        <Table cx={960} cy={640} sc={0.42} seats={seats} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Try it at your next family dinner, and see you at the next round table!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rules': Rules,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the round table, every seat "?", speech bubbles. No answer, no choices.
export const Thumb: React.FC = () => {
  const seats: Record<number, SeatSpec> = {};
  [0, 2, 4, 6, 7].forEach((i) => { seats[i] = { bubble: [-30, INF] }; });
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="u" style={{ color: RED }}>Liar</span>, 'Beside', 'Me?']}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <Table cx={330} cy={330} sc={0.7} bs={104} seats={seats} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void AMB;
