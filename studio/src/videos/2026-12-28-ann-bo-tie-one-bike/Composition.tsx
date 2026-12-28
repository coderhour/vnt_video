import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-ann-bo-tie-one-bike';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const GREY = '#8d9ab3';

// ---------- timing: word frames per line (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. A phrase that is not found throws. */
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

// ---------- small building blocks ----------
/** A row built piece by piece: each part (KaTeX) appears at its own frame. */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 58, gap = 20, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bump = pulse === undefined || f < pulse || f >= pulse + 26 ? 0 : Math.max(0, Math.sin(((f - pulse) / 26) * Math.PI));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) scale(${1 + 0.28 * bump})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 30px', fontSize: Math.max(48, size), fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Badge2: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 120, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 52, lineHeight: 1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- figures: the road ----------
type Rd = { L: number; u: number; x0: number; y: number };
const qr = (y: number, L = 18, u = 80): Rd => ({ L, u, x0: 240, y });
const S18 = qr(515);
const S20 = qr(515, 20, 72);
const AY = 290; // Ann's lane (solution scenes)
const BY = 450; // Bo's lane
const kx = (r: Rd, km: number) => r.x0 + r.u * km;
const oo = (f: number, start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end - 7, 7));
const bumpAt = (f: number, p: number) => (f >= p && f < p + 26 ? Math.max(0, Math.sin(((f - p) / 26) * Math.PI)) : 0);
const R1 = 555, R2 = 625, R3 = 695, R4 = 765, X1 = 240, X2 = 900;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const BikeIcon: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, color = '#3b4256', opacity = 1 }) => (
  <svg style={{ position: 'absolute', left: x - 60 * s, top: y - 40 * s, opacity }} width={120 * s} height={80 * s} viewBox="0 0 120 80">
    <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={24} cy={52} r={18} />
      <circle cx={96} cy={52} r={18} />
      <path d="M24 52 L50 52 L40 26 L82 26 L96 52 M50 52 L72 26 M36 24 L48 24 M78 20 L90 20 L82 26" />
    </g>
  </svg>
);

const Tok: React.FC<{ x: number; y: number; letter: string; color: string; r?: number; bump?: number }> = ({ x, y, letter, color, r = 26, bump = 0 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', fontSize: r * 1.15, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.18)', transform: `scale(${1 + 0.3 * bump})` }}>
    {letter}
  </div>
);

/** Trail of one rider (solid = bike, dashed = walk) up to `pos` km. */
const Trail: React.FC<{ r: Rd; yy: number; drop: number; pos: number; bikeFirst: boolean; color: string; w?: number }> = ({ r, yy, drop, pos, bikeFirst, color, w = 12 }) => {
  const seg = (a: number, b: number, solid: boolean, k: string) =>
    b > a ? <line key={k} x1={kx(r, a)} y1={yy} x2={kx(r, b)} y2={yy} stroke={color} strokeWidth={w} strokeLinecap={solid ? 'round' : 'butt'} strokeDasharray={solid ? undefined : '16 12'} /> : null;
  return (
    <>
      {seg(0, Math.min(pos, drop), bikeFirst, 'a')}
      {seg(drop, pos, !bikeFirst, 'b')}
    </>
  );
};

/** Off-scale road (question side): riders at the start, the bike at an unlabelled spot. */
const QRoad: React.FC<{
  r: Rd; drop: number; label?: string; labelStart?: number; labelPulse?: number; tokBump?: number;
  ann?: number; bo?: number; trails?: boolean; bikeX?: number; ghost?: boolean; q?: number; first?: number;
}> = ({ r, drop, label, labelStart = 0, labelPulse, tokBump = 0, ann = 0, bo = 0, trails = false, bikeX, ghost = false, q, first }) => {
  const x1 = kx(r, r.L);
  const bx = bikeX ?? kx(r, drop);
  return (
    <>
      <Stage>
        <line x1={r.x0} y1={r.y} x2={x1} y2={r.y} stroke="#cfd5e3" strokeWidth={16} strokeLinecap="round" />
        {trails && <Trail r={r} yy={r.y - 30} drop={drop} pos={ann} bikeFirst color={GRN} />}
        {trails && <Trail r={r} yy={r.y + 30} drop={drop} pos={bo} bikeFirst={false} color={VIO} />}
        <line x1={r.x0} y1={r.y - 50} x2={r.x0} y2={r.y + 50} stroke="#6b7385" strokeWidth={5} />
        <line x1={x1} y1={r.y - 50} x2={x1} y2={r.y + 50} stroke="#6b7385" strokeWidth={5} />
      </Stage>
      {ghost && <BikeIcon x={kx(r, drop)} y={r.y} s={0.9} opacity={0.22} />}
      <BikeIcon x={bx} y={r.y} s={0.9} />
      <Tok x={kx(r, ann)} y={r.y - 30} letter="A" color={GRN} bump={tokBump} />
      <Tok x={kx(r, bo)} y={r.y + 30} letter="B" color={VIO} bump={tokBump} />
      {q !== undefined && <Label x={bx} y={r.y - 130} start={q} size={70} color={AMB} weight={900}>?</Label>}
      {first !== undefined && <Label x={x1} y={r.y - 120} start={first} size={52} color={GRN} weight={900}>first!</Label>}
      <Label x={r.x0} y={r.y + 62} start={0} size={48} color={C.muted}>Start</Label>
      <Label x={x1} y={r.y + 62} start={0} size={48} color={C.muted}>Finish</Label>
      {label && <Label x={(r.x0 + x1) / 2} y={r.y + 62} start={labelStart} size={50} color={C.ink} pulse={labelPulse} weight={900}>{label}</Label>}
      <Label x={x1 - 400} y={r.y + 62} start={0} size={48} color={GREY} weight={700}>not to scale</Label>
    </>
  );
};

// ---------- solution-scene lanes ----------
type LL = { lane: 'a' | 'b'; seg: 0 | 1; text: string; start: number; end?: number; color?: string };
const Lanes: React.FC<{ r: Rd; drop: number; start: number; end?: number; labels?: LL[]; guide?: boolean }> = ({ r, drop, start, end = INF, labels = [], guide = true }) => {
  const f = useCurrentFrame();
  const x1 = kx(r, r.L);
  const xd = kx(r, drop);
  const o = oo(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <line x1={r.x0} y1={r.y} x2={x1} y2={r.y} stroke="#cfd5e3" strokeWidth={16} strokeLinecap="round" />
          {guide && <line x1={xd} y1={AY - 20} x2={xd} y2={r.y} stroke="#aab2c3" strokeWidth={3} strokeDasharray="8 8" />}
          <line x1={r.x0} y1={AY} x2={xd} y2={AY} stroke={GRN} strokeWidth={18} strokeLinecap="round" />
          <line x1={xd} y1={AY} x2={x1} y2={AY} stroke={GRN} strokeWidth={14} strokeDasharray="22 16" />
          <line x1={r.x0} y1={BY} x2={xd} y2={BY} stroke={VIO} strokeWidth={14} strokeDasharray="22 16" />
          <line x1={xd} y1={BY} x2={x1} y2={BY} stroke={VIO} strokeWidth={18} strokeLinecap="round" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 40, top: AY - 30, width: 180, textAlign: 'right', fontSize: 48, fontWeight: 900, color: GRN, opacity: o }}>Ann</div>
      <div style={{ position: 'absolute', left: 40, top: BY - 30, width: 180, textAlign: 'right', fontSize: 48, fontWeight: 900, color: VIO, opacity: o }}>Bo</div>
      <div style={{ position: 'absolute', left: 40, top: r.y - 28, width: 180, textAlign: 'right', fontSize: 48, fontWeight: 700, color: C.muted, opacity: o }}>Start</div>
      <div style={{ position: 'absolute', left: x1 + 24, top: r.y - 28, fontSize: 48, fontWeight: 700, color: C.muted, opacity: o }}>Finish</div>
      {labels.map((l, k) => {
        const a = l.seg === 0 ? 0 : drop;
        const b = l.seg === 0 ? drop : r.L;
        const cx = (kx(r, a) + kx(r, b)) / 2;
        const col = l.color ?? (l.lane === 'a' ? GRN : VIO);
        return <Label key={k} x={cx} y={l.lane === 'a' ? AY + 14 : BY - 72} start={l.start} end={l.end ?? INF} size={48} color={col} weight={900}>{l.text}</Label>;
      })}
    </>
  );
};
const SBike: React.FC<{ r: Rd; km: number; start: number; end?: number }> = ({ r, km, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: kx(r, km) - 44, top: r.y - 38, width: 88, height: 76, borderRadius: 20, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.15)', transform: `scale(${0.8 + 0.2 * Math.min(p, 1.1)})` }} />
      <BikeIcon x={kx(r, km)} y={r.y} s={0.62} />
    </div>
  );
};
/** Amber band over a one-kilometre piece. */
const Band: React.FC<{ r: Rd; km: number; start: number; end?: number }> = ({ r, km, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: kx(r, km), top: AY - 46, width: r.u, height: r.y - AY + 70, background: 'rgba(245,159,10,0.28)', border: `4px solid ${AMB}`, borderRadius: 10, boxSizing: 'border-box', opacity: oo(f, start, end) }} />
      <Label x={kx(r, km) + r.u / 2} y={r.y + 28} start={start} end={end} size={48} color={AMB} weight={900}>1 km</Label>
    </>
  );
};
const NotScale: React.FC<{ start?: number; end: number }> = ({ start = 0, end }) => (
  <Label x={960} y={AY - 76} start={start} end={end} size={48} color={GREY} weight={700}>not to scale</Label>
);
/** "first part" / "second part" tags over the lanes, following the bike. */
const Parts: React.FC<{ r: Rd; drop: number; start: number }> = ({ r, drop, start }) => (
  <>
    <Label x={(kx(r, 0) + kx(r, drop)) / 2} y={AY - 76} start={start} size={48} color={C.ink} weight={900}>first part</Label>
    <Label x={(kx(r, drop) + kx(r, r.L)) / 2} y={AY - 76} start={start} size={48} color={C.ink} weight={900}>second part</Label>
  </>
);
/** Blocks showing a ratio: block count per bar, left to right. */
const Blocks: React.FC<{ x: number; y: number; blocks: [number, string, number][]; unit: number; color: string; end?: number }> = ({ x, y, blocks, unit, color, end = INF }) => {
  const f = useCurrentFrame();
  let cx = x;
  return (
    <>
      {blocks.map(([n, t, st], i) => {
        const left = cx;
        cx += n * unit + 24;
        if (f < st || f >= end) return null;
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: n * unit, height: 66, borderRadius: 16, background: i === 0 ? GRN : color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, st, 8), transform: `scale(${pop(f, st)})`, transformOrigin: '0 50%' }}>{t}</div>
        );
      })}
    </>
  );
};
/** Strip above the lanes: minutes for 1 km (values only). */
const Strip: React.FC<{ vals: [string, string, string]; start?: number; end?: number }> = ({ vals, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cell = (c: string, t: string) => (
    <span style={{ border: `4px solid ${c}`, color: c, background: '#fff', borderRadius: 999, padding: '2px 22px', fontWeight: 900 }}>{t}</span>
  );
  return (
    <div style={{ position: 'absolute', left: 240, top: 135, display: 'flex', gap: 16, alignItems: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.ink, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <span>min per km:</span>
      {cell(BLU, `bike ${vals[0]}`)}
      {cell(GRN, `Ann walks ${vals[1]}`)}
      {cell(VIO, `Bo walks ${vals[2]}`)}
    </div>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC = () => (
  <Card x={80} y={140} w={1760} start={0} size={48} color={C.ink}>
    <span style={{ fontWeight: 600 }}>
      Ann and Bo must travel <b>18 km</b> and share one bike. Both bike at <b>15 km/h</b>. Ann walks at <b>5 km/h</b> and Bo walks at <b>3 km/h</b>. Ann bikes part of the way, leaves the bike by the road, and walks the rest; Bo walks until he reaches the bike and then bikes the rest. They leave together and arrive together. How many minutes does the trip take?
    </span>
  </Card>
);
const SHORTQ = (
  <span style={{ fontWeight: 600 }}>
    Ann and Bo share one bike on an <b>18 km</b> trip and arrive together. How many minutes does the trip take?
  </span>
);
const CH = ['144', '156', '168', '180', '216'];
const ChoiceRow: React.FC<{ x: number; y: number; lit?: number[]; win?: number; winAt?: number; size?: number; gap?: number; start?: number }> = ({ x, y, lit = [], win, winAt = INF, size = 48, gap = 18, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const b = lit[i] !== undefined ? bumpAt(f, lit[i]) : 0;
        const w = win === i && f >= winAt;
        return (
          <div key={i} style={{ background: w ? C.green : C.card, color: w ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: w ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${b > 0 ? GRN : 'transparent'}`, transform: `scale(${1 + 0.14 * b + (w ? 0.08 : 0)})` }}>
            <span style={{ color: w ? '#fff' : C.muted, fontSize: size, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'finish') + 14;
  const p = interpolate(f, [8, t1], [0, 18], cl);
  return (
    <>
      <QRoad r={qr(560)} drop={12.6} label="18 km" labelStart={6} ann={p} bo={p} trails q={wf(scene, 0, 'where')} />
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = qr(727);
  const d = 12.6;
  const a0 = wf(scene, 2, 'ann bikes'), a1 = lineEnd(scene, 2), am = a0 + Math.round((a1 - a0) * 0.42);
  const b0 = wf(scene, 3, 'bo walks'), bm = b0 + Math.round((lineEnd(scene, 3) - b0) * 0.5), tFin = wf(scene, 3, 'together');
  const ann = interpolate(f, [a0, am, a1, tFin], [0, d, 12, 18], cl);
  const bo = interpolate(f, [b0, bm, tFin], [0, d, 18], cl);
  const bike = f < a0 ? d : f < am ? ann : f < bm ? d : bo;
  return (
    <>
      <QCard />
      <ChoiceRow x={80} y={486} lit={[0, 1, 2, 3].map((k) => wf(scene, 4, 'one hundred', 0, 0, k)).concat(wf(scene, 4, 'two hundred'))} />
      <Chip x={300} y={579} start={wf(scene, 1, 'both bike')} color={BLU} soft>bike 15 km/h</Chip>
      <Chip x={710} y={579} start={wf(scene, 1, 'ann goes')} color={GRN} soft>Ann walks 5 km/h</Chip>
      <Chip x={1240} y={579} start={wf(scene, 1, 'bo goes')} color={VIO} soft>Bo walks 3 km/h</Chip>
      <QRoad r={r} drop={d} label="18 km" labelPulse={wf(scene, 0, 'eighteen')} tokBump={bumpAt(f, wf(scene, 0, 'riders are'))} ann={ann} bo={bo} trails={f >= a0} bikeX={kx(r, bike)} ghost={f >= a0 && f < am} />
    </>
  );
};

// ---------- Asked ----------
const POS = [12.6, 4.1, 15.2, 2.7, 13.9, 12.6]; // never near 6 km (one third)
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 1, 'anywhere');
  const tr = wf(scene, 1, 'one friend');
  const k = f < t0 ? 0 : Math.min(POS.length - 1, Math.floor((f - t0) / 18));
  const p = interpolate(f, [tr, tr + 80], [0, 1], cl);
  return (
    <>
      <Card x={80} y={150} w={1760} start={0} size={48}>{SHORTQ}</Card>
      <ChoiceRow x={80} y={325} />
      <QRoad r={qr(690)} drop={f < tr ? POS[k] : 12.6} label="18 km" q={wf(scene, 1, 'the bike')} ann={f < tr ? 0 : 18 * p} bo={f < tr ? 0 : 7.6 * p} first={wf(scene, 1, 'first')} />
      <Chip x={80} y={440} start={wf(scene, 2, 'tie')} color={VIO} soft>same finish time</Chip>
      <Chip x={580} y={440} start={wf(scene, 2, 'minutes')} color={AMB} soft>time = ? minutes</Chip>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={150} w={1280} start={0} size={48}>{SHORTQ}</Card>
    <ChoiceRow x={80} y={335} />
    <Chip x={80} y={448} start={0} color={BLU} soft>bike 15 km/h</Chip>
    <Chip x={500} y={448} start={0} color={GRN} soft>Ann walks 5 km/h</Chip>
    <Chip x={80} y={550} start={0} color={VIO} soft>Bo walks 3 km/h</Chip>
    <QRoad r={qr(730)} drop={12.6} label="18 km" />
    <Countdown scene={scene} seconds={5} x={1630} y={425} tick={TICK} />
  </>
);
const VarChips: React.FC<{ s: number[] }> = ({ s }) => (
  <>
    <Chip x={240} y={190} start={s[0]} color={BLU} soft>bike 12 km/h</Chip>
    <Chip x={240} y={280} start={s[1]} color={GRN} soft>Ann walks 3 km/h</Chip>
    <Chip x={240} y={370} start={s[2]} color={VIO} soft>Bo walks 4 km/h</Chip>
    <Chip x={240} y={460} start={s[3]} color={GRN} soft>arrive together</Chip>
    <Chip x={240} y={550} start={s[4]} color={AMB} soft>time = ? minutes</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarChips s={[0, 0, 0, 0, 0]} />
    <QRoad r={qr(720, 20, 72)} drop={7} label="20 km" />
    <Countdown scene={scene} seconds={5} x={1630} y={425} tick={TICK} />
  </>
);

// ---------- Solution 1: minutes for one kilometre ----------
const SolPace: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ys = [320, 450, 580];
  const rows: [string, string, string, number][] = [
    ['bike', T`60 \div 15 = 4\text{ min}`, BLU, w(1, 'fifteen')],
    ['Ann walks', T`60 \div 5 = 12\text{ min}`, GRN, w(1, 'five')],
    ['Bo walks', T`60 \div 3 = 20\text{ min}`, VIO, w(2, 'three')],
  ];
  return (
    <>
      <Label x={240} y={200} start={w(0, 'minutes')} size={64} color={C.ink} weight={900} center={false}>minutes for 1 km</Label>
      {rows.map(([lab, tex, col, st], i) => (
        <div key={i}>
          <Card x={240} y={ys[i]} w={1300} start={w(0, 'each speed')} size={52} border={col}>
            <span style={{ color: col, fontWeight: 900 }}>{lab}</span>
            <span style={{ display: 'inline-block', width: 1 }} />
          </Card>
          <Build x={650} y={ys[i] + 18} parts={[[tex, st]]} color={col} size={60} />
        </div>
      ))}
    </>
  );
};

// ---------- Solution 1: test the halfway spot ----------
const Sol1Try: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.35);
  const xd = kx(S18, 9);
  const arrowO = oo(f, w(3, 'move'), INF);
  return (
    <>
      <Strip vals={['4', '12', '20']} />
      <Lanes r={S18} drop={9} start={t0} labels={[
        { lane: 'a', seg: 0, text: '9 km', start: w(1, 'bikes nine') },
        { lane: 'a', seg: 1, text: '9 km', start: w(1, 'walks nine') },
        { lane: 'b', seg: 0, text: '9 km', start: w(2, 'walks nine') },
        { lane: 'b', seg: 1, text: '9 km', start: w(2, 'bikes nine') },
      ]} />
      <SBike r={S18} km={9} start={t0 + 8} />
      <Build x={X1} y={R1} color={GRN} parts={[[T`\text{Ann: }9 \times 4`, w(1, 'bikes nine')], [T`= 36`, w(1, 'thirty six')]]} />
      <Build x={X1} y={R2} color={GRN} parts={[[T`9 \times 12`, w(1, 'walks nine')], [T`= 108`, w(1, 'one hundred eight')]]} />
      <Build x={X1} y={R3} color={GRN} parts={[[T`36 + 108`, w(1, "that's one")], [T`= 144`, w(1, 'forty four')]]} />
      <Build x={X2} y={R1} color={VIO} parts={[[T`\text{Bo: }9 \times 20`, w(2, 'walks nine')], [T`= 180`, w(2, 'one hundred eighty')]]} />
      <Build x={X2} y={R2} color={VIO} parts={[[T`9 \times 4`, w(2, 'bikes nine')], [T`= 36`, w(2, 'thirty six')]]} />
      <Build x={X2} y={R3} color={VIO} parts={[[T`180 + 36`, w(2, "that's two")], [T`= 216`, w(2, 'sixteen')]]} />
      <Build x={X1} y={R4} color={C.ink} parts={[[T`216 - 144`, w(3, 'seventy two')], [T`= 72\text{ min late}`, w(3, 'minutes late')]]} />
      <Stage>
        <g opacity={arrowO}>
          <line x1={xd - 40} y1={S18.y + 40} x2={xd - 150} y2={S18.y + 40} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
          <path d={`M${xd - 180} ${S18.y + 40} l30 -24 v48 z`} fill={AMB} />
        </g>
      </Stage>
    </>
  );
};

// ---------- Solution 1: move the bike ----------
const Sol1Fix: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const e = (i: number) => at(scene, i) + 4;
  const t7 = w(7, 'one hundred');
  const d = f >= w(3, 'three') ? 6 : f >= w(3, 'minus') ? 7 : f >= w(0, 'back') ? 8 : 9;
  return (
    <>
      <Strip vals={['4', '12', '20']} end={t7} />
      <Lanes r={S18} drop={d} start={0} guide={false} labels={[
        { lane: 'a', seg: 0, text: '6 km', start: w(4, 'bikes six') },
        { lane: 'a', seg: 1, text: '12 km', start: w(4, 'walks twelve') },
        { lane: 'b', seg: 0, text: '6 km', start: w(5, 'walks six') },
        { lane: 'b', seg: 1, text: '12 km', start: w(5, 'bikes twelve') },
      ]} />
      <Band r={S18} km={8} start={w(0, 'one kilometer')} end={e(3)} />
      <SBike r={S18} km={d} start={0} />
      <Build x={X1} y={R2} end={e(3)} color={GRN} parts={[[T`\text{Ann: }4 \to 12`, w(0, 'walks')], [T`(8\text{ min slower})`, w(0, 'eight')]]} />
      <Build x={X1} y={R3} end={e(3)} color={VIO} parts={[[T`\text{Bo: }20 \to 4`, w(1, 'four')], [T`(16\text{ min faster})`, w(1, 'sixteen')]]} />
      <Build x={X1} y={R4} end={e(3)} parts={[[T`8 + 16`, w(2, 'closes')], [T`= 24\text{ per km}`, w(2, 'twenty four')]]} />
      <Build x={X2 + 80} y={R4} end={e(3)} parts={[[T`72 \div 24`, w(2, 'seventy two')], [T`= 3\text{ km}`, w(2, 'three')]]} />
      <Build x={X1} y={R1} end={e(4)} size={66} parts={[[T`9 - 3`, w(3, 'nine')], [T`= 6\text{ km}`, w(3, 'six')]]} />
      <Build x={X1} y={R1} color={GRN} parts={[[T`\text{Ann: }6 \times 4`, w(4, 'bikes six')], [T`= 24`, w(4, 'twenty four')]]} />
      <Build x={X1} y={R2} color={GRN} parts={[[T`12 \times 12`, w(4, 'walks twelve')], [T`= 144`, w(4, 'one hundred')]]} />
      <Build x={X2} y={R1} color={VIO} parts={[[T`\text{Bo: }6 \times 20`, w(5, 'walks six')], [T`= 120`, w(5, 'one hundred')]]} />
      <Build x={X2} y={R2} color={VIO} parts={[[T`12 \times 4`, w(5, 'bikes twelve')], [T`= 48`, w(5, 'forty eight')]]} />
      <Build x={X1} y={R3} end={t7} color={GRN} parts={[[T`24 + 144 =\ ?`, w(6, 'add')]]} />
      <Build x={X2} y={R3} end={t7} color={VIO} parts={[[T`120 + 48 =\ ?`, w(6, 'add')]]} />
      <Build x={X1} y={R3} color={GRN} parts={[[T`24 + 144 = 168`, t7]]} />
      <Build x={X2} y={R3} color={VIO} parts={[[T`120 + 48 = 168`, t7]]} />
      <ChoiceRow x={240} y={140} win={2} winAt={t7} start={t7 - 2} />
      <Confetti x={1745} y={650} start={t7 - 4} seed={17} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- Solution 2: who gains ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const e = (i: number) => at(scene, i) + 4;
  const cuts = w(4, 'three equal');
  const d = f >= cuts ? 6 : 9;
  const six = w(4, 'six');
  return (
    <>
      <Strip vals={['4', '12', '20']} />
      <Lanes r={S18} drop={d} start={0} guide={f < cuts} />
      <Stage>
        <g opacity={oo(f, cuts, INF)}>
          {[6, 12].map((km) => <line key={km} x1={kx(S18, km)} y1={S18.y - 24} x2={kx(S18, km)} y2={S18.y + 24} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />)}
        </g>
      </Stage>
      <SBike r={S18} km={d} start={0} />
      <NotScale end={cuts} />
      <Parts r={S18} drop={d} start={w(0, 'watch')} />
      <Build x={X1} y={R1} end={e(4)} color={GRN} parts={[[T`20 - 4`, w(1, 'ann bikes')], [T`= 16`, w(1, 'sixteen')], [T`\text{ min gained per km}`, w(1, 'every kilometer')]]} />
      <Build x={X1} y={R2} end={e(4)} color={VIO} parts={[[T`12 - 4`, w(2, 'bo bikes')], [T`= 8`, w(2, 'eight')], [T`\text{ min won back per km}`, w(2, 'every kilometer')]]} />
      <Build x={X1} y={R3} end={e(4)} parts={[[T`16`, w(3, 'sixteen')], [T`= 2 \times 8`, w(3, 'twice')]]} />
      <Blocks end={e(4)} x={900} y={R3 + 18} unit={190} color={VIO} blocks={[[1, '1 block', w(3, 'second')], [2, '2 blocks', w(3, 'twice as')]]} />
      {[3, 9, 15].map((km, i) => <Label key={km} x={kx(S18, km)} y={S18.y + 30} start={six + i * 8} size={48} color={C.ink} weight={900}>6 km</Label>)}
      <Build x={X1} y={R2} color={C.ink} parts={[[T`18 \div 3`, w(4, 'eighteen')], [T`= 6\text{ km}`, six]]} />
      <Build x={X1} y={R3} color={GRN} parts={[[T`\text{Ann: }24 + 144`, w(5, 'twenty four')], [T`= 168`, w(5, 'sixty eight')]]} />
      <Chip x={960} y={R3 - 4} start={w(6, 'who gains')} color={VIO} soft>who gains, and by how much?</Chip>
    </>
  );
};

// ---------- Solution 3: one equation ----------
const Sol3: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const e = (i: number) => at(scene, i) + 4;
  return (
    <>
      <Strip vals={['4', '12', '20']} />
      <Lanes r={S18} drop={6} start={0} guide labels={[
        { lane: 'a', seg: 0, text: 'x', start: w(0, 'x') },
        { lane: 'b', seg: 0, text: 'x', start: w(0, 'x') },
        { lane: 'a', seg: 1, text: '18 − x', start: w(1, 'eighteen minus') },
        { lane: 'b', seg: 1, text: '18 − x', start: w(1, 'eighteen minus') },
      ]} />
      <SBike r={S18} km={6} start={0} />
      <Build x={X1} y={R1} end={e(4)} color={GRN} parts={[[T`\text{Ann: }4x`, w(1, 'four x')], [T`+\,12(18 - x)`, w(1, 'twelve')]]} />
      <Build x={X1} y={R2} end={e(4)} color={VIO} parts={[[T`\text{Bo: }20x`, w(2, 'twenty x')], [T`+\,4(18 - x)`, w(2, 'plus')]]} />
      <Build x={X1} y={R3} end={e(4)} parts={[[T`4x + 216 - 12x`, w(3, 'multiply')], [T`= 20x + 72 - 4x`, w(3, 'set')]]} />
      <Build x={X1} y={R4} end={e(4)} parts={[[T`216 - 8x`, w(3, 'two hundred')], [T`= 72 + 16x`, w(3, 'seventy two')]]} />
      <Build x={X1} y={R1} parts={[[T`144 = 24x`, w(4, 'one')]]} />
      <Build x={X1} y={R2} color={C.ink} parts={[[T`x = 6`, w(4, 'six')]]} />
      <Chip x={600} y={R2 - 6} start={w(4, 'six', 0, 20)} color={C.green} soft>168 min</Chip>
    </>
  );
};

// ---------- Common traps ----------
const TrapPill: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 240, top: 125, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: oo(f, start, end) }}>
      {letter}<span style={{ opacity: 0.6, margin: '0 18px' }}>·</span>{val}
    </div>
  );
};
const Bar: React.FC<{ x: number; y: number; w: number; start: number; end?: number; solid: boolean; color: string; h?: number }> = ({ x, y, w, start, end = INF, solid, color, h = 26 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: oo(f, start, end) }} width={w + 4} height={h} viewBox={`0 0 ${w + 4} ${h}`}>
      <line x1={h / 2} y1={h / 2} x2={h / 2 + (w - h) * p} y2={h / 2} stroke={color} strokeWidth={solid ? h : h * 0.6} strokeLinecap={solid ? 'round' : 'butt'} strokeDasharray={solid ? undefined : '20 14'} />
    </svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const e = (i: number) => at(scene, i) + 4;
  return (
    <>
      {/* A: only Ann's walk */}
      <TrapPill letter="A" val="144" start={w(0, 'choice a')} end={e(1)} />
      <Lanes r={S18} drop={6} start={w(0, 'choice a')} end={e(1)} labels={[
        { lane: 'a', seg: 0, text: '6 km ride', start: w(0, 'forgets'), color: GREY },
        { lane: 'a', seg: 1, text: '12 km walk', start: w(0, "ann's walk") },
      ]} />
      <Stage>
        <line x1={kx(S18, 0)} y1={AY} x2={kx(S18, 6)} y2={AY} stroke="#cfd5e3" strokeWidth={22} strokeLinecap="round" opacity={ease(useCurrentFrame(), w(0, 'forgets'), 10) * (1 - ease(useCurrentFrame(), e(1) - 7, 7))} />
      </Stage>
      <SBike r={S18} km={6} start={w(0, 'choice a')} end={e(1)} />
      <Build x={X1} y={R1} end={e(1)} color={GRN} parts={[[T`12 \times 12`, w(0, 'counting')], [T`= 144`, w(0, 'only')]]} />
      <Label x={800} y={R1 + 4} start={w(0, 'forgets')} end={e(1)} size={52} color={RED} weight={900} center={false}>missing: + 24</Label>
      {/* B: bike at 7.5 km */}
      <TrapPill letter="B" val="156" start={w(1, 'choice b')} end={e(3)} />
      <Lanes r={S18} drop={7.5} start={w(1, 'choice b')} end={e(3)} labels={[
        { lane: 'a', seg: 0, text: '7.5 km', start: w(1, 'seven') },
        { lane: 'a', seg: 1, text: '10.5 km', start: w(1, 'half') },
      ]} />
      <SBike r={S18} km={7.5} start={w(1, 'choice b')} end={e(3)} />
      <Build x={X1} y={R1} end={e(3)} color={GRN} size={54} parts={[[T`\text{Ann: }7.5 \times 4 + 10.5 \times 12`, w(1, "ann's time")], [T`= 30 + 126`, w(1, 'seven')], [T`= 156`, w(1, 'half')]]} />
      <Build x={X1} y={R2} end={e(3)} color={VIO} size={54} parts={[[T`\text{Bo: }7.5 \times 20 + 10.5 \times 4`, w(2, 'bo')], [T`= 150 + 42`, w(2, 'needs')], [T`= 192`, w(2, 'one hundred')]]} />
      <Label x={X1} y={R3} start={w(2, 'together')} end={e(3)} size={52} color={RED} weight={900} center={false}>not together</Label>
      {/* D: average of the halfway times */}
      <TrapPill letter="D" val="180" start={w(3, 'choice d')} end={e(5)} />
      <Lanes r={S18} drop={9} start={w(3, 'choice d')} end={e(5)} />
      <SBike r={S18} km={9} start={w(3, 'choice d')} end={e(5)} />
      <Label x={kx(S18, 9)} y={AY - 76} start={w(3, 'halfway')} end={e(4)} size={48} color={AMB} weight={900}>halfway times</Label>
      <Build x={X1} y={R1} end={e(5)} size={58} parts={[[T`(144 + 216) \div 2`, w(3, 'averaging')], [T`= 180`, w(3, 'two halfway')]]} />
      <Build x={X1} y={R2} end={e(5)} color={VIO} parts={[[T`\text{Bo: }{-16}`, w(4, 'helps')], [T`\text{per km}`, w(4, 'twice')]]} />
      <Build x={X2 + 150} y={R2} end={e(5)} color={GRN} parts={[[T`\text{Ann: }{+8}`, w(4, 'slows')], [T`\text{per km}`, w(4, 'slows', 0, 14)]]} />
      <Label x={X1} y={R3} start={w(4, 'tie')} end={e(5)} size={52} color={RED} weight={900} center={false}>the tie is not in the middle</Label>
      {/* E: Ann walks the whole way */}
      <TrapPill letter="E" val="216" start={w(5, 'choice e')} />
      <Build x={240} y={290} size={80} parts={[[T`18 \times 12 = 216`, w(5, 'walked')]]} />
      <Bar x={240} y={450} w={1440} start={w(5, 'choice e')} solid={false} color={GRN} />
      <Label x={240} y={500} start={w(5, 'no bike')} size={52} color={RED} weight={900} center={false}>Ann walks all 18 km, no bike</Label>
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <VarChips s={[w(0, 'twelve'), w(1, 'ann walks'), w(1, 'bo walks'), w(1, 'still tie'), w(1, 'how many')]} />
      <QRoad r={qr(720, 20, 72)} drop={7} label="20 km" labelStart={w(0, 'twenty')} />
    </>
  );
};

// ---------- Variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const e = (i: number) => at(scene, i) + 4;
  const tMove = w(4, 'twelve');
  const cuts = w(4, 'five');
  const d = f >= cuts ? 12 : 10;
  const t8 = w(8, 'two');
  const pieces = w(4, 'each piece');
  return (
    <>
      <Strip vals={['5', '20', '15']} start={e(1)} />
      <Lanes r={S20} drop={d} start={0} guide={f < cuts} labels={[
        { lane: 'a', seg: 0, text: '12 km', start: w(5, 'bikes twelve') },
        { lane: 'a', seg: 1, text: '8 km', start: w(5, 'walks eight') },
        { lane: 'b', seg: 0, text: '12 km', start: w(6, 'walks twelve') },
        { lane: 'b', seg: 1, text: '8 km', start: w(6, 'bikes eight') },
      ]} />
      <Stage>
        <g opacity={oo(f, cuts, INF)}>
          {[4, 8, 12, 16].map((km) => <line key={km} x1={kx(S20, km)} y1={S20.y - 24} x2={kx(S20, km)} y2={S20.y + 24} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />)}
        </g>
      </Stage>
      <SBike r={S20} km={d} start={0} />
      <NotScale end={cuts} />
      <Parts r={S20} drop={d} start={w(1, 'first')} />
      <Build x={X1} y={R1} end={e(1)} color={BLU} parts={[[T`\text{bike: }60 \div 12`, w(0, 'biking')], [T`= 5`, w(0, 'five')]]} />
      <Build x={X1} y={R2} end={e(1)} color={GRN} parts={[[T`\text{Ann walks: }60 \div 3`, w(0, 'ann takes')], [T`= 20`, w(0, 'twenty')]]} />
      <Build x={X1} y={R3} end={e(1)} color={VIO} parts={[[T`\text{Bo walks: }60 \div 4`, w(0, 'bo takes')], [T`= 15`, w(0, 'fifteen')]]} />
      <Build x={X1} y={R1} end={e(4)} color={GRN} parts={[[T`15 - 5`, w(1, 'fifteen')], [T`= 10`, w(1, 'ten')], [T`\text{ min gained per km}`, w(1, 'per kilometer')]]} />
      <Build x={X1} y={R2} end={e(4)} color={VIO} parts={[[T`20 - 5`, w(2, 'twenty')], [T`= 15`, w(2, 'fifteen')], [T`\text{ min won back per km}`, w(2, 'per kilometer')]]} />
      <Build x={X1} y={R3} end={e(4)} parts={[[T`10 \times 3`, w(3, 'ten')], [T`= 15 \times 2`, w(3, 'fifteen')]]} />
      <Blocks end={e(4)} x={900} y={R3 + 18} unit={130} color={VIO} blocks={[[3, '3 blocks', w(3, 'first part')], [2, '2 blocks', w(3, 'second part')]]} />
      {[2, 6, 10, 14, 18].map((km, i) => <Label key={km} x={kx(S20, km)} y={S20.y + 30} start={pieces + i * 6} end={e(5)} size={48} color={C.ink} weight={900}>4 km</Label>)}
      <Build x={X1} y={R2} end={e(5)} color={C.ink} parts={[[T`20 \div 5`, w(4, 'twenty')], [T`= 4\text{ km}`, w(4, 'four')]]} />
      <Build x={X1} y={R3} end={e(5)} color={C.ink} parts={[[T`3 \times 4`, tMove], [T`= 12\text{ km}`, tMove + 10]]} />
      <Build x={X1} y={R1} color={GRN} parts={[[T`\text{Ann: }12 \times 5`, w(5, 'bikes twelve')], [T`= 60`, w(5, 'sixty')]]} />
      <Build x={X1} y={R2} color={GRN} parts={[[T`8 \times 20`, w(5, 'walks eight')], [T`= 160`, w(5, 'one hundred')]]} />
      <Build x={X2} y={R1} color={VIO} parts={[[T`\text{Bo: }12 \times 15`, w(6, 'walks twelve')], [T`= 180`, w(6, 'one hundred')]]} />
      <Build x={X2} y={R2} color={VIO} parts={[[T`8 \times 5`, w(6, 'bikes eight')], [T`= 40`, w(6, 'forty')]]} />
      <Build x={X1} y={R3} end={t8} color={GRN} parts={[[T`60 + 160 =\ ?`, w(7, 'trip')]]} />
      <Build x={X2} y={R3} end={t8} color={VIO} parts={[[T`180 + 40 =\ ?`, w(7, 'trip')]]} />
      <Build x={X1} y={R3} color={GRN} parts={[[T`60 + 160 = 220`, t8]]} />
      <Build x={X2} y={R3} color={VIO} parts={[[T`180 + 40 = 220`, t8]]} />
      <Confetti x={1745} y={700} start={t8 - 6} seed={31} />
      <Badge2 x={1700} y={690} value="220" sub="minutes" start={t8 + 2} />
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Lanes r={S18} drop={6} start={0} labels={[
        { lane: 'a', seg: 0, text: 'gains', start: w(0, 'gains') },
        { lane: 'b', seg: 1, text: 'catches up', start: w(0, 'catches') },
      ]} />
      <SBike r={S18} km={6} start={0} />
      <Chip x={960} y={640} center start={w(1, 'set')} color={GRN} soft size={56}>{"Ann's time = Bo's time"}</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pace': SolPace,
  'sol1-try': Sol1Try,
  'sol1-fix': Sol1Fix,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the bike at Start between Ann and Bo, a "?" over the road, 18 km. No drop spot, no times, no choices, no answer.
export const Thumb: React.FC = () => {
  const x0 = 50, x1 = 550, y = 230;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who Rides', <span key="t" style={{ color: RED }}>Farther?</span>]}>
      <div style={{ position: 'relative', width: 600, height: 440 }}>
        <svg width={600} height={440} viewBox="0 0 600 440" style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={x0} y1={y} x2={x1} y2={y} stroke="#cfd5e3" strokeWidth={24} strokeLinecap="round" />
          <line x1={x1} y1={y - 60} x2={x1} y2={y + 60} stroke="#6b7385" strokeWidth={7} />
          <text x={(x0 + x1) / 2 + 20} y={y - 40} textAnchor="middle" fontSize={110} fontWeight={900} fill={AMB}>?</text>
          <text x={(x0 + x1) / 2} y={y + 130} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>18 km</text>
        </svg>
        <BikeIcon x={x0 + 20} y={y} s={1.1} />
        <Tok x={x0 + 20} y={y - 84} letter="A" color={GRN} r={34} />
        <Tok x={x0 + 20} y={y + 84} letter="B" color={VIO} r={34} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
