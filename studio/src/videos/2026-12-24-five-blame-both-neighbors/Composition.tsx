import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-blame-both-neighbors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = '#ef4343';
const KV = '#7b61ff'; // knight
const LO = '#f59e0b'; // liar
const GREY = '#cfd4da';
const MET = '#8d9ab3';

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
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

/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- tokens ----------
type St = 'K' | 'L' | '?';
type Ring = { c: string; s: number; e?: number; dash?: boolean; pulse?: boolean };
type SeatSpec = {
  st?: [number, St][];
  ring?: Ring | Ring[];
  ok?: number;
  okEnd?: number;
  bubble?: [number, number];
  glow?: [number, number, string];
};
type Br = { a: number; b: number; s: number; e?: number; c: string; label?: string };
type Arc = { a: number; b: number; s: number; e?: number; c: string };
type Cut = { i: number; s: number; e?: number };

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

const BubbleIcon: React.FC<{ x: number; y: number; rot: number; size: number; o: number }> = ({ x, y, rot, size, o }) => (
  <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * o})` }} width={size} height={size} viewBox="0 0 60 60">
    <path d="M8 6 H52 Q56 6 56 10 V36 Q56 40 52 40 H36 L30 52 L24 40 H8 Q4 40 4 36 V10 Q4 6 8 6 Z" fill="#fff" stroke={MET} strokeWidth={4} />
    <circle cx={18} cy={23} r={4} fill={MET} />
    <circle cx={30} cy={23} r={4} fill={MET} />
    <circle cx={42} cy={23} r={4} fill={MET} />
  </svg>
);

const TickBadge: React.FC<{ x: number; y: number; size: number; start: number; color?: string }> = ({ x, y, size, start, color = OK }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 40 40">
      <circle cx={20} cy={20} r={19} fill={color} stroke="#fff" strokeWidth={3} />
      <path d="M10 21 L17 28 L30 12" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Tok: React.FC<{ x: number; y: number; r: number; spec?: SeatSpec; fixed?: St }> = ({ x, y, r, spec = {}, fixed }) => {
  const f = useCurrentFrame();
  const [stv, t] = fixed ? [fixed, -1e6] : stAt(spec.st, f);
  const sc = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 14)));
  const bg = stv === 'K' ? KV : stv === 'L' ? LO : GREY;
  const g = spec.glow && f >= spec.glow[0] && f < spec.glow[1];
  const ring = (Array.isArray(spec.ring) ? spec.ring : spec.ring ? [spec.ring] : []).find((q) => f >= q.s && f < (q.e ?? INF)) ?? null;
  const pulse = ring?.pulse ? 1 + 0.09 * Math.sin((f - ring.s) / 3) : 1;
  const ok = spec.ok !== undefined && f >= spec.ok && f < (spec.okEnd ?? INF);
  return (
    <>
      {g && <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxShadow: `0 0 ${r * 0.7}px ${r * 0.3}px ${spec.glow![2]}`, opacity: 0.8 + 0.2 * Math.sin(f / 4) }} />}
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 4px 12px rgba(30,40,80,0.2)', fontSize: Math.max(40, r * 1.1), fontWeight: 900, color: stv === '?' ? '#6b7280' : '#fff' }}>
        {stv}
      </div>
      {ring && <div style={{ position: 'absolute', left: x - r - 14, top: y - r - 14, width: 2 * r + 28, height: 2 * r + 28, boxSizing: 'border-box', borderRadius: '50%', border: `${r > 40 ? 7 : 6}px ${ring.dash ? 'dashed' : 'solid'} ${ring.c}`, transform: `scale(${pulse})`, opacity: ease(f, ring.s, 6) }} />}
      {ok && <TickBadge x={x + r * 0.42} y={y - r * 1.2} size={Math.max(38, r * 0.8)} start={spec.ok!} />}
    </>
  );
};

// ---------- the round table ----------
const BASE_R = 330;
const BASE_T = 58;
const Table: React.FC<{ cx: number; cy: number; sc: number; n?: number; seats?: Record<number, SeatSpec>; arcs?: Arc[]; brackets?: Br[]; cuts?: Cut[]; bs?: number; children?: React.ReactNode }> = ({
  cx, cy, sc, n = 5, seats = {}, arcs = [], brackets = [], cuts = [], bs, children,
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
          const t2 = th(b.b >= b.a ? b.b : b.b + n) + eps;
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
        {cuts.map((c, k) => {
          if (f < c.s || f >= (c.e ?? INF)) return null;
          const a = th(c.i) + Math.PI / n;
          const p = ease(f, c.s, 10);
          const r1 = R - r * 1.25;
          const r2 = R + r * 1.25;
          return <line key={k} x1={cx + r1 * Math.cos(a)} y1={cy + r1 * Math.sin(a)} x2={cx + (r1 + (r2 - r1) * p) * Math.cos(a)} y2={cy + (r1 + (r2 - r1) * p) * Math.sin(a)} stroke={RED} strokeWidth={9} strokeLinecap="round" />;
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
        const t2 = th(b.b >= b.a ? b.b : b.b + n);
        const mid = (th(b.a) + t2) / 2;
        const lr = Rb + 46 * Math.max(sc, 0.7);
        return (
          <div key={k} style={{ position: 'absolute', left: cx + lr * Math.cos(mid) - 30, top: cy + lr * Math.sin(mid) - 36, width: 60, textAlign: 'center', fontSize: 60, fontWeight: 900, color: b.c, opacity: ease(f, b.s + 6, 8) }}>{b.label}</div>
        );
      })}
      {children}
    </div>
  );
};

/** seats[i] becomes states[i] at times[i] ('-' skips). */
const fill = (seats: Record<number, SeatSpec>, states: string, times: number[]) => {
  [...states].forEach((s, i) => {
    if (s === '-') return;
    const sp = (seats[i] = seats[i] ?? {});
    sp.st = [...(sp.st ?? []), [times[i], s as St]];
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
const addRing = (seats: Record<number, SeatSpec>, i: number, r: Ring) => {
  const cur = seats[i]?.ring;
  set(seats, i, { ring: [...(Array.isArray(cur) ? cur : cur ? [cur] : []), r] });
};
const ramp = (t0: number, n: number, gap = 5) => Array.from({ length: n }, (_, i) => t0 + i * gap);

/** A row of tokens in a card, e.g. "KLL". */
const Tile: React.FC<{ x: number; y: number; s: string; start: number; end?: number; r?: number; color?: string; cross?: number; tick?: number; ringAt?: [number, number] }> = ({
  x, y, s, start, end = INF, r = 34, color = MET, cross, tick, ringAt,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = r * 2.15;
  const w = gap * s.length + r * 0.5;
  const h = r * 2 + 36;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', border: `5px solid ${color}`, borderRadius: 26, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }} />
      {[...s].map((c, i) => (
        <Tok key={i} x={r * 0.25 + gap * (i + 0.5) + 2} y={h / 2} r={r} fixed={c as St} spec={ringAt && i === 1 ? { ring: { c: RED, s: ringAt[0], e: ringAt[1] } } : {}} />
      ))}
      {cross !== undefined && f >= cross && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}>
          <line x1={10} y1={10} x2={w - 10} y2={h - 10} stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={w * 1.2} strokeDashoffset={(1 - ease(f, cross, 10)) * w * 1.2} />
          <line x1={w - 10} y1={10} x2={10} y2={h - 10} stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={w * 1.2} strokeDashoffset={(1 - ease(f, cross + 4, 10)) * w * 1.2} />
        </svg>
      )}
      {tick !== undefined && f >= tick && <TickBadge x={w - 20} y={-22} size={46} start={tick} />}
    </div>
  );
};
const tileW = (s: string, r = 34) => r * 2.15 * s.length + r * 0.5;

// ---------- layout ----------
const TX = 600;
const TY = 490;
const TS = 0.8;
const PX = 1000;
const PW = 880;

// ---------- question card ----------
// fixed weight 800 in both states so the card never re-wraps when the mark lands
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span style={{ fontWeight: 800, padding: '0 4px' }}>{children}</span> : <Mark on={on}><span style={{ fontWeight: 800 }}>{children}</span></Mark>);
const Prompt: React.FC<{ x: number; y: number; w: number; sz: number; seven?: boolean; m1?: number; mk_?: number; ml?: number; m3?: number; m4?: number; start?: number }> = ({
  x, y, w, sz, seven = false, m1 = INF, mk_ = INF, ml = INF, m3 = INF, m4 = INF, start = 0,
}) => {
  const f = useCurrentFrame();
  const kc = f >= mk_ ? KV : C.ink;
  const lc = f >= ml ? LO : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      {seven ? <>{mk(m1, 'Seven people')} sit around a round table.</> : <>Five people sit around a {mk(m1, 'round table')}.</>}
      {' '}Each is either a <span style={{ color: kc, fontWeight: 900 }}>knight</span>, who always tells the truth, or a <span style={{ color: lc, fontWeight: 900 }}>liar</span>, who always lies.
      {' '}Each person says, “{mk(m3, 'Both of my neighbors are liars.')}” How many{' '}
      <span style={{ textDecoration: f >= m4 ? 'underline' : 'none', textDecorationColor: KV, textDecorationThickness: 6, textUnderlineOffset: 6 }}>knights</span> are at the table?
    </div>
  );
};
const CH = ['0', '1', '2', '3', '4'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? KV : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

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
  const a = (t: number) => at(scene, 0, t);
  const arcs: Arc[] = [];
  for (let i = 0; i < 5; i++) {
    arcs.push({ a: i, b: (i + 1) % 5, s: a(0.3) + i * 4, c: MET });
    arcs.push({ a: i, b: (i + 4) % 5, s: a(0.3) + i * 4 + 2, c: MET });
  }
  const seats: Record<number, SeatSpec> = {};
  for (let i = 0; i < 5; i++) seats[i] = { bubble: [a(0.12) + i * 4, INF] };
  return (
    <>
      <Table cx={960} cy={470} sc={0.88} seats={seats} arcs={arcs} />
      <Chip x={960} y={445} center start={a(0.72)} color={KV} size={60}>Who's honest?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const a = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.16, 0.32, 0.48, 0.64, 0.84].map((t) => a(5, t));
  const seats: Record<number, SeatSpec> = {};
  for (let i = 0; i < 5; i++) seats[i] = { bubble: [a(3, 0.1), a(3, 0.1) + 60] };
  const L4 = a(4);
  return (
    <>
      <Table cx={960 - (960 - TX) * k} cy={470 + (TY - 470) * k} sc={0.88 - (0.88 - TS) * k} seats={seats} />
      <Prompt x={PX} y={110} w={PW} sz={46} start={a(1)} m1={a(1, 0.55)} mk_={a(2, 0.1)} ml={a(2, 0.55)} m3={a(3, 0.3)} m4={a(4, 0.35)} />
      {/* L2: legend */}
      <Win from={a(2)} to={L4}>
        <Tok x={PX + 60} y={650} r={40} fixed="K" />
        <Label x={PX + 120} y={625} size={48} start={a(2, 0.1)}>always truth</Label>
        <Tok x={PX + 520} y={650} r={40} fixed="L" />
        <Label x={PX + 580} y={625} size={48} start={a(2, 0.55)}>always lies</Label>
      </Win>
      <Chip x={PX} y={618} start={L4} color={KV} size={64}>knights = ?</Chip>
      <ChoiceRow x={PX} y={740} start={a(5)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (t: number) => at(scene, 0, t);
  const seats: Record<number, SeatSpec> = {};
  for (let i = 0; i < 5; i++) {
    const s = a(0.05) + i * 20;
    const e = s + 20;
    set(seats, i, { glow: [s, e, KV] });
    addRing(seats, (i + 1) % 5, { c: LO, s, e, dash: true });
    addRing(seats, (i + 4) % 5, { c: LO, s, e, dash: true });
  }
  const f = useCurrentFrame();
  return (
    <>
      <Table cx={TX} cy={TY} sc={TS} seats={seats} />
      <Card x={PX} y={190} w={PW} h={150} start={a(0.05)} color={KV} />
      <Label x={PX + 40} y={228} size={52} weight={900} start={a(0.05)}>Each sentence must fit</Label>
      <Label x={PX} y={400} size={52} start={a(0.62)}>5 sentences to check</Label>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: PX + 10 + i * 130, top: 500, width: 96, height: 96, boxSizing: 'border-box', border: `6px solid ${MET}`, borderRadius: 20, background: '#fff', opacity: ease(f, a(0.68) + i * 4, 8) }} />
      ))}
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
    <Prompt x={60} y={125} w={1290} sz={48} seven />
    <Table cx={700} cy={640} sc={0.55} n={7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: decode the sentence ----------
const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const L1 = a(1), L2 = a(2);
  const trueAt = a(0, 0.78);
  const falseAt = a(2, 0.12);
  const verdict = f >= falseAt ? 'FALSE' : f >= trueAt && f < L2 ? 'TRUE' : '';
  const vcol = verdict === 'FALSE' ? RED : OK;
  const R = 56;
  const mid: SeatSpec = { st: [[a(0, 0.5), 'K'], [a(2, 0.1), 'L']] };
  const left: SeatSpec = { st: [[a(1, 0.1), 'L']] };
  const right: SeatSpec = { st: [[a(1, 0.1), 'L']] };
  // L2: the "L L L" middle liar would tell the truth
  const lll = a(2, 0.25);
  const showTiles = a(2, 0.5);
  const sw = f >= falseAt ? RED : f >= trueAt && f < L2 ? OK : MET;
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 150, width: 780, boxSizing: 'border-box', background: '#fff', border: `5px solid ${sw}`, borderRadius: 28, padding: '10px 24px', textAlign: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, 0, 10) }}>
        “Both of my neighbors are liars”
        <div style={{ height: 66, fontSize: 52, fontWeight: 900, color: vcol, opacity: verdict ? 1 : 0 }}>{verdict || '·'}</div>
      </div>
      <Win from={0} to={showTiles}>
        <Tok x={250} y={470} r={R} spec={left} />
        <Tok x={480} y={470} r={R} spec={mid} />
        <Tok x={710} y={470} r={R} spec={right} />
        {f >= a(1, 0.55) && f < L2 && (
          <>
            <Chip x={480} y={590} center start={a(1, 0.55)} color={KV} soft size={50}>never side by side</Chip>
          </>
        )}
        {f >= lll && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <line x1={160} y1={400} x2={800} y2={540} stroke={RED} strokeWidth={10} strokeLinecap="round" />
            <line x1={800} y1={400} x2={160} y2={540} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          </svg>
        )}
      </Win>
      <Label x={480} y={600} w={780} center size={50} color={RED} weight={900} start={lll} end={showTiles}><div style={{ textAlign: 'center' }}>a liar between liars would tell the truth</div></Label>
      <Label x={480} y={380} center size={50} weight={900} color={MET} start={showTiles}>a liar has a knight beside it</Label>
      <Tile x={60} y={460} s="KLL" start={showTiles} tick={showTiles + 14} />
      <Tile x={360} y={460} s="LLK" start={showTiles + 10} tick={showTiles + 24} />
      <Tile x={660} y={460} s="KLK" start={showTiles + 20} tick={showTiles + 34} />
      {/* rule cards */}
      <Card x={PX} y={170} w={PW} h={170} start={a(0, 0.78)} color={KV} />
      <Label x={PX + 36} y={200} w={PW - 72} size={52} weight={900} start={a(0, 0.78)}>A knight has a liar on each side</Label>
      <Card x={PX} y={400} w={PW} h={230} start={a(2, 0.5)} color={LO} />
      <Label x={PX + 36} y={430} w={PW - 72} size={52} weight={900} start={a(2, 0.5)}>A liar has at least one knight beside it</Label>
      <Win from={a(1, 0.5)} to={L2}>
        <Tok x={PX + 300} y={500} r={44} fixed="K" />
        <Tok x={PX + 400} y={500} r={44} fixed="K" />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={PX + 230} y1={440} x2={PX + 470} y2={560} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
      </Win>
    </>
  );
};

// ---------- solution 1: test each number ----------
const Test: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L1 = a(1), L2 = a(2), L3 = a(3), L4 = a(4), L5 = a(5);
  const seats: Record<number, SeatSpec> = {};
  // L0: zero knights
  fill(seats, 'LLLLL', ramp(a(0, 0.6), 5, 4));
  for (let i = 0; i < 5; i++) addRing(seats, i, { c: RED, s: a(1, 0.12) + i * 5, e: L2 });
  for (let i = 0; i < 5; i++) set(seats, i, { ...seats[i], bubble: [a(1, 0.05) + i * 5, L2] });
  // L2: one knight, liars around
  fill(seats, 'KLLLL', [L2 + 4, ...ramp(a(2, 0.55), 4, 4)]);
  // L3: seats 3 and 4 (index 2, 3) only have liars beside them
  [2, 3].forEach((i, k) => addRing(seats, i, { c: RED, s: a(3, 0.2) + k * 8, e: L4, pulse: true }));
  // L4: reset
  reset(seats, 5, L4);
  const six: [string, number][] = [];
  const sixStr = 'KLKLKL';
  const sixX = (i: number) => PX + 60 + i * 135;
  [...sixStr].forEach((c, i) => six.push([c, a(4, 0.45) + i * 9]));
  return (
    <>
      <Table cx={TX} cy={TY} sc={TS} seats={seats} />
      {/* L0 / L1 */}
      <Chip x={PX} y={170} start={a(0, 0.2)} end={L2} color={KV} soft size={58}>0 knights?</Chip>
      <Label x={PX} y={270} size={52} start={a(0, 0.6)} end={L2}>everyone is a liar</Label>
      <Label x={PX} y={370} size={56} weight={900} color={RED} start={a(1, 0.25)} end={L2}>every sentence is TRUE</Label>
      <Label x={PX} y={460} size={52} weight={900} color={RED} start={a(1, 0.6)} end={L2}>liars can't tell the truth ✗</Label>
      {/* L2 / L3 */}
      <Chip x={PX} y={170} start={L2} end={L4} color={KV} soft size={58}>1 knight</Chip>
      <Label x={PX} y={270} size={52} start={a(2, 0.2)} end={L4}>liars on both sides of it</Label>
      <Label x={PX} y={370} size={56} weight={900} color={RED} start={a(3, 0.25)} end={L4}>2 liars, only liars beside them</Label>
      <Label x={PX} y={460} size={52} weight={900} color={RED} start={a(3, 0.6)} end={L4}>their sentences are true ✗</Label>
      {/* L4 */}
      <Chip x={PX} y={170} start={L4} end={L5} color={KV} soft size={58}>3 knights?</Chip>
      <Label x={PX} y={270} size={52} start={a(4, 0.1)} end={L5}>a gap between each pair</Label>
      {six.map(([c, s], i) => (
        <Win key={i} from={s} to={L5}>
          <Tok x={sixX(i)} y={450} r={44} fixed={c as St} />
        </Win>
      ))}
      <Label x={PX} y={540} size={50} start={a(4, 0.75)} end={L5}>3 knights + 3 liars in the gaps</Label>
      {/* L5 */}
      <Chip x={PX} y={170} start={L5} color={KV} soft size={58}>3 knights?</Chip>
      <Eq x={PX} y={290} start={a(5, 0.12)} tex={T`3 + 3 = 6`} />
      <Eq x={PX + 380} y={290} start={a(5, 0.3)} tex={T`> 5`} color={RED} />
      <Label x={PX} y={420} size={52} color={RED} weight={900} start={a(5, 0.5)}>4 knights: even more ✗</Label>
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const L1 = a(1), L2 = a(2), L3 = a(3), L4 = a(4);
  const end = lineEnd(scene, 3);
  const seats: Record<number, SeatSpec> = {};
  fill(seats, 'KLKLL', ramp(a(0, 0.55), 5, 14));
  for (let i = 0; i < 5; i++) {
    set(seats, i, { ...seats[i] });
    addRing(seats, i, { c: OK, s: a(1, 0.28) + i * 14 });
  }
  const boxT = (i: number) => a(1, 0.28) + i * 14 + 6;
  return (
    <>
      <Table cx={TX} cy={TY} sc={TS} seats={seats}>
        <Win from={a(3, 0.3)} to={INF}>
          <Chip x={TX} y={TY - 50} center start={a(3, 0.3)} color={OK} size={70}>2 knights</Chip>
        </Win>
      </Table>
      <Confetti x={TX} y={TY} start={end} seed={5} />
      <Chime start={end} />
      <Chip x={PX} y={150} start={a(0, 0.5)} end={L2} color={KV} soft size={58}>K L K L L</Chip>
      <Label x={PX} y={260} size={52} start={a(1, 0.1)} end={L2}>each sentence fits ✓</Label>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: PX + 10 + i * 130, top: 350, width: 96, height: 96, boxSizing: 'border-box', border: `6px solid ${f >= boxT(i) ? OK : MET}`, borderRadius: 20, background: f >= boxT(i) ? OK : '#fff', color: '#fff', fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: '78px', opacity: ease(f, a(1, 0.1), 8) }}>
          {f >= boxT(i) ? '✓' : ''}
        </div>
      ))}
      <Win from={L2} to={INF}>
        <Label x={PX} y={200} size={64} weight={900} start={L2}>
          knights = <span style={{ display: 'inline-block', width: 90, height: 78, verticalAlign: 'middle', border: `6px solid ${MET}`, borderRadius: 16, background: '#fff', textAlign: 'center', lineHeight: '66px', color: OK, fontSize: 64 }}>{f >= a(3, 0.3) ? '2' : ''}</span>
        </Label>
      </Win>
      <ChoiceRow x={PX} y={730} start={L2} greenAt={L4 + 4} />
    </>
  );
};

// ---------- solution 2: groups ----------
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L1 = a(1), L2 = a(2), L3 = a(3), L4 = a(4), L5 = a(5);
  const seats: Record<number, SeatSpec> = {};
  fill(seats, 'KLKLL', [0, 0, 0, 0, 0]);
  addRing(seats, 0, { c: KV, s: a(0, 0.5), e: L1, dash: true, pulse: true });
  const cuts: Cut[] = [
    { i: 4, s: a(1, 0.15) },
    { i: 1, s: a(1, 0.3) },
  ];
  const brackets: Br[] = [
    { a: 0, b: 1, s: L5, c: MET, label: '2' },
    { a: 2, b: 4, s: L5 + 18, c: MET, label: '3' },
  ];
  return (
    <>
      <Table cx={TX} cy={TY} sc={TS} seats={seats} cuts={cuts} brackets={brackets}>
        <Win from={L5 + 40} to={INF}>
          <Chip x={TX} y={TY - 50} center start={L5 + 40} color={OK} size={64}>2 groups</Chip>
        </Win>
      </Table>
      {/* L0 */}
      <Tile x={PX} y={170} s="LLLLL" start={a(0, 0.15)} end={L1} cross={a(0, 0.3)} r={42} />
      <Label x={PX} y={320} size={52} start={a(0, 0.3)} end={L1} color={RED} weight={900}>0 knights failed</Label>
      <Label x={PX} y={420} size={52} start={a(0, 0.6)} end={L1}>start at a knight, walk round</Label>
      {/* L1 */}
      <Label x={PX} y={170} size={52} weight={900} start={a(1, 0.12)} end={L2}>a new group at each knight</Label>
      <Tile x={PX} y={290} s="KK" start={a(1, 0.55)} end={L2} cross={a(1, 0.7)} r={40} />
      <Label x={PX} y={430} size={52} start={a(1, 0.6)} end={L2} color={RED} weight={900}>knights never touch</Label>
      {/* L2 */}
      <Tile x={PX} y={200} s="LLL" start={a(2, 0.1)} end={L3} r={46} ringAt={[a(2, 0.55), INF]} />
      <Label x={PX} y={400} size={52} weight={900} start={a(2, 0.55)} end={L3} color={RED}>the middle one would be truthful</Label>
      {/* L3 */}
      <Tile x={PX} y={170} s="KL" start={a(3, 0.2)} r={42} />
      <Eq x={PX + 280} y={180} start={a(3, 0.3)} tex={T`= 2`} />
      <Tile x={PX} y={330} s="KLL" start={a(3, 0.55)} r={42} />
      <Eq x={PX + 390} y={340} start={a(3, 0.65)} tex={T`= 3`} />
      {/* L4 */}
      <Eq x={PX} y={520} start={a(4, 0.2)} tex={T`5 = 2 + 3`} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Win key={i} from={a(4, 0.35) + i * 3} to={INF}>
          <div style={{ position: 'absolute', left: PX + 300 + i * 66 + (i >= 2 ? 24 : 0), top: 640, width: 58, height: 58, borderRadius: 14, background: i === 0 || i === 2 ? KV : LO }} />
        </Win>
      ))}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L1 = a(1), L2 = a(2), L3 = a(3), L4 = a(4), L5 = a(5);
  const seats: Record<number, SeatSpec> = {};
  // A: all liars
  fill(seats, 'LLLLL', ramp(a(0, 0.5), 5, 4));
  // B
  reset(seats, 5, L1);
  fill(seats, 'KL--L', [a(1, 0.5), a(1, 0.5) + 6, 0, 0, a(1, 0.5) + 12]);
  fill(seats, '--LL-', [0, 0, a(2, 0.15), a(2, 0.15) + 6, 0]);
  [2, 3].forEach((i, k) => addRing(seats, i, { c: RED, s: a(2, 0.2) + k * 8, e: L3, pulse: true }));
  // D
  reset(seats, 5, L3);
  fill(seats, 'KLKLK', ramp(a(3, 0.45), 5, 14));
  [4, 0].forEach((i, k) => addRing(seats, i, { c: RED, s: a(4, 0.2) + k * 8, e: L5, pulse: true }));
  // E
  reset(seats, 5, L5);
  fill(seats, 'KKLKK', ramp(a(5, 0.5), 5, 4));
  [[0, 1], [3, 4], [4, 0]].forEach(([i, j], k) => {
    addRing(seats, i, { c: RED, s: a(5, 0.7) + k * 6, pulse: true });
    addRing(seats, j, { c: RED, s: a(5, 0.7) + k * 6, pulse: true });
  });
  const arcs: Arc[] = [{ a: 4, b: 0, s: a(4, 0.35), e: L5, c: RED }];
  return (
    <>
      <Table cx={TX} cy={TY} sc={TS} seats={seats} arcs={arcs} />
      <Chip x={PX} y={170} start={a(0, 0.05)} end={L1} color={RED} size={60}>A · 0 ✗</Chip>
      <Label x={PX} y={290} size={52} start={a(0, 0.5)} end={L1}>everyone a liar</Label>
      <Label x={PX} y={390} size={52} start={a(0, 0.75)} end={L1} color={RED} weight={900}>every sentence true</Label>
      <Chip x={PX} y={170} start={L1} end={L3} color={RED} size={60}>B · 1 ✗</Chip>
      <Label x={PX} y={290} size={52} start={a(1, 0.5)} end={L2}>K between two liars</Label>
      <Label x={PX} y={390} w={PW} size={50} start={a(2, 0.05)} end={L3} color={RED} weight={900}>these 2 have only liars beside them</Label>
      <Chip x={PX} y={170} start={L3} end={L5} color={RED} size={60}>D · 3 ✗</Chip>
      <Label x={PX} y={290} size={52} start={a(3, 0.45)} end={L4}>K L K L K</Label>
      <Label x={PX} y={390} size={52} start={a(4, 0.25)} end={L5} color={RED} weight={900}>first and last knights touch</Label>
      <Chip x={PX} y={170} start={L5} color={RED} size={60}>E · 4 ✗</Chip>
      <Label x={PX} y={290} size={52} start={a(5, 0.35)}>only one liar</Label>
      <Label x={PX} y={390} size={52} start={a(5, 0.7)} color={RED} weight={900}>knights touch</Label>
    </>
  );
};

// ---------- variant ----------
const VTX = 600;
const VTY = 470;
const VTS = 0.8;
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const seats: Record<number, SeatSpec> = {};
  for (let i = 0; i < 7; i++) seats[i] = { bubble: [a(1, 0.3), a(1, 0.3) + 50] };
  return (
    <>
      <Table cx={VTX} cy={VTY} sc={VTS} n={7} seats={seats} />
      <Prompt x={PX} y={140} w={PW} sz={46} seven m1={a(0, 0.3)} m3={a(1, 0.3)} m4={a(2, 0.4)} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L1 = a(1), L2 = a(2), L3 = a(3), L4 = a(4);
  const end = lineEnd(scene, 4);
  const seats: Record<number, SeatSpec> = {};
  fill(seats, 'KLLKLKL', ramp(a(3, 0.15), 7, 9));
  for (let i = 0; i < 7; i++) set(seats, i, { ...seats[i], ok: a(3, 0.55) + i * 3, okEnd: INF });
  const brackets: Br[] = [
    { a: 0, b: 2, s: a(3, 0.3), c: KV },
    { a: 3, b: 4, s: a(3, 0.4), c: KV },
    { a: 5, b: 6, s: a(3, 0.5), c: KV },
  ];
  return (
    <>
      <Table cx={VTX} cy={VTY} sc={VTS} n={7} seats={seats} brackets={brackets}>
        <Win from={end} to={INF}>
          <Chip x={VTX} y={VTY - 48} center start={end} color={OK} size={70}>3 knights</Chip>
        </Win>
      </Table>
      <Confetti x={VTX} y={VTY} start={end} seed={9} />
      <Chime start={end} />
      {/* L0: group tiles */}
      <Tile x={PX} y={150} s="KL" start={a(0, 0.3)} r={42} />
      <Eq x={PX + 215} y={160} start={a(0, 0.4)} tex={T`= 2`} />
      <Tile x={PX + 380} y={150} s="KLL" start={a(0, 0.65)} r={42} />
      <Eq x={PX + 700} y={160} start={a(0, 0.75)} tex={T`= 3`} />
      {/* L1 */}
      <Eq x={PX} y={330} start={a(1, 0.15)} end={L2} tex={T`2 + 2 + 2 = 6`} />
      <Label x={PX} y={440} size={52} color={RED} weight={900} start={a(1, 0.55)} end={L2}>one seat over</Label>
      {/* L2 */}
      <Eq x={PX} y={350} start={a(2, 0.1)} end={L3} tex={T`3 + 3 + 1`} color={MET} />
      <Win from={a(2, 0.35)} to={L3}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={PX - 10} y1={388} x2={PX + 340} y2={388} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </Win>
      <Eq x={PX} y={520} start={a(2, 0.6)} end={L3} tex={T`3 + 2 + 2 = 7`} color={OK} />
      <Label x={PX} y={275} size={52} start={a(2, 0.1)} end={L3}>two 3s: 1 person left</Label>
      <Label x={PX} y={440} size={52} start={a(2, 0.55)} end={L3}>try one 3 and two 2s</Label>
      {/* L3 */}
      <Label x={PX} y={330} size={56} weight={900} start={L3 + 6} end={L4}>3 + 2 + 2: a K in each group</Label>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L1 = a(1);
  const seats: Record<number, SeatSpec> = {};
  fill(seats, 'KLKLL', ramp(a(0, 0.5), 5, 6));
  for (let i = 0; i < 5; i++) addRing(seats, i, { c: OK, s: a(0, 0.72) + i * 10 });
  return (
    <>
      <Win from={0} to={L1}>
        <Label x={960} y={110} center size={60} weight={900} start={a(0, 0.05)}>
          <span style={{ color: KV }}>sentence</span> → <span style={{ color: LO }}>seat rules</span> → <span style={{ color: OK }}>test every seat</span>
        </Label>
        <Card x={100} y={220} w={820} h={230} start={a(0, 0.15)} color={KV} />
        <Tile x={140} y={250} s="LKL" start={a(0, 0.15)} r={34} />
        <Label x={140} y={380} size={48} weight={900} start={a(0, 0.2)}>a knight: liars on both sides</Label>
        <Card x={1000} y={220} w={820} h={230} start={a(0, 0.3)} color={LO} />
        <Tile x={1040} y={250} s="KLL" start={a(0, 0.3)} r={34} />
        <Label x={1040} y={380} size={48} weight={900} start={a(0, 0.35)}>a liar: a knight beside it</Label>
        <Table cx={960} cy={680} sc={0.4} seats={seats} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rules': Rules,
  'sol1-test': Test,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the round table, five grey "?" seats and one bubble. No K or L tokens, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who’s', <span key="u" style={{ color: RED }}>Honest?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <Table cx={330} cy={330} sc={0.7}>
        <div style={{ position: 'absolute', left: 330 - 150, top: 330 - 85, width: 300, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${MET}`, borderRadius: 30, padding: '8px 10px', fontSize: 48, fontWeight: 900, lineHeight: 1.1, color: C.ink, boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
          Both neighbors: <span style={{ color: LO }}>liars!</span>
        </div>
      </Table>
    </div>
  </ThumbFrame>
);

export type { Scene };
