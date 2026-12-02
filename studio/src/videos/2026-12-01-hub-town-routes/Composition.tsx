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

export const SLUG = '2026-12-01-hub-town-routes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const TEAL = '#14a3b8';
const GREY = '#9aa3ad';
const USED = '#dfe3ec';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of word `tok` in line i (words.json). */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === tok && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const tc = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dash?: boolean; op?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, dash = false, op = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * op, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px ${dash ? 'dashed' : 'solid'} ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A route as a chip string, e.g. `O → Q → B`. */
const RC: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; dash?: boolean; op?: number; path: string }> = ({ x, y, start, end, color = BLU, dash, op, path }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} soft dash={dash} op={op}>{path.split('').join(' → ')}</Chip>
);

const Pulse: React.FC<{ at: number; to: number; ox: number; oy: number; children: React.ReactNode }> = ({ at: a, to, ox, oy, children }) => {
  const f = useCurrentFrame();
  const k = f >= a && f < to ? 0.05 * Math.abs(Math.sin(((f - a) / 12) * Math.PI)) : 0;
  return <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + k})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</div>;
};

// ---------- the wheel ----------
const RINGS: Record<number, string[]> = { 6: ['A', 'P', 'Q', 'B', 'R', 'S'], 8: ['A', 't1', 't2', 't3', 'B', 'b3', 'b2', 'b1'] };
type Route = { path: string[]; color: string; start: number; dur?: number; end?: number; w?: number; op?: number };
type Mk = { t: string; color: string; start: number; end?: number; glyph?: boolean };
const Wheel: React.FC<{
  cx: number; cy: number; s?: number; n?: 6 | 8; vw?: number; vh?: number;
  routes?: Route[]; marks?: Mk[]; used?: [string, number, number?][]; tags?: Record<string, [string, number, string?]>;
  ringGlow?: number; spokeGlow?: number; spokeAt?: number; dashAt?: number; pulseAB?: boolean; hubGlow?: number;
}> = ({ cx, cy, s = 1, n = 6, vw = 1920, vh = 1080, routes = [], marks = [], used = [], tags = {}, ringGlow = INF, spokeGlow = INF, spokeAt = -100, dashAt = INF, pulseAB = false, hubGlow = INF }) => {
  const f = useCurrentFrame();
  const R = 290 * s;
  const ring = RINGS[n];
  const P = (t: string): [number, number] => {
    if (t === 'O') return [cx, cy];
    const a = Math.PI + (ring.indexOf(t) * 2 * Math.PI) / n;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const TR = 38;
  const sp = ease(f, spokeAt, 30);
  const glow = (st: number) => ease(f, st, 10) * (1 - ease(f, st + 50, 25));
  return (
    <svg width={vw} height={vh} style={{ position: 'absolute', left: 0, top: 0 }}>
      {ring.map((t, i) => {
        const [x1, y1] = P(t);
        const [x2, y2] = P(ring[(i + 1) % n]);
        return (
          <g key={t}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={0.55 * glow(ringGlow)} />
          </g>
        );
      })}
      {sp > 0.01 &&
        ring.map((t) => {
          const [x, y] = P(t);
          return (
            <g key={t}>
              <line x1={cx} y1={cy} x2={cx + (x - cx) * sp} y2={cy + (y - cy) * sp} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={x} y2={y} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={0.5 * glow(spokeGlow)} />
            </g>
          );
        })}
      {f >= dashAt && (() => {
        const [x1, y1] = P('A');
        const [x2, y2] = P('B');
        return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * ease(f, dashAt, 24)} y2={y2} stroke={C.ink} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />;
      })()}
      {routes.map((r, k) => {
        if (f < r.start) return null;
        const pts = r.path.map(P);
        let len = 0;
        for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const p = ease(f, r.start, r.dur ?? 36);
        const op = (r.op ?? 1) * (1 - ease(f, (r.end ?? INF) - 8, 8));
        if (p < 0.01 || op <= 0) return null;
        return (
          <polyline key={k} points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={r.color} strokeWidth={r.w ?? 12} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={`${len + 2} ${len + 2}`} strokeDashoffset={(len + 2) * (1 - p)} opacity={op} />
        );
      })}
      {[...ring, 'O'].map((t) => {
        const [x, y] = P(t);
        const isUsed = used.some(([u, st, en]) => u === t && f >= st && (en === undefined || f < en));
        const act = marks.filter((m) => m.t === t && f >= m.start && f < (m.end ?? INF));
        const m = act[act.length - 1];
        const tag = tags[t];
        const tagOn = tag && f >= tag[1];
        let stroke = t === 'A' || t === 'B' ? GRN : t === 'O' ? VIO : '#b4bccb';
        let sw = t === 'A' || t === 'B' || t === 'O' ? 8 : 6;
        let fill = isUsed ? USED : '#fff';
        if (m) { stroke = m.color; sw = 10; if (!isUsed) fill = `${m.color}2e`; }
        if (tagOn) fill = `${tag[2] ?? VIO}2e`;
        const letter = tagOn ? tag[0] : n === 6 || t === 'A' || t === 'B' || t === 'O' ? t : '';
        const halo = m ? 0.3 * (0.65 + 0.35 * Math.sin((f - m.start) / 4)) : pulseAB && (t === 'A' || t === 'B') ? 0.22 * (0.6 + 0.4 * Math.sin(f / 9)) : t === 'O' && f >= hubGlow ? 0.3 * (0.6 + 0.4 * Math.sin((f - hubGlow) / 6)) : 0;
        const haloC = m ? m.color : t === 'O' ? VIO : GRN;
        return (
          <g key={t}>
            {halo > 0 && <circle cx={x} cy={y} r={TR + 16} fill={haloC} opacity={halo} />}
            <circle cx={x} cy={y} r={TR} fill="#fff" />
            <circle cx={x} cy={y} r={TR} fill={fill} stroke={stroke} strokeWidth={sw} />
            <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={isUsed ? '#9aa3b2' : tagOn ? tag[2] ?? VIO : t === 'O' ? VIO : C.ink} fontFamily="inherit">{letter}</text>
            {m?.glyph && (
              <g>
                <circle cx={x + TR * 0.85} cy={y - TR * 0.85} r={22} fill={RED} />
                <path d={`M${x + TR * 0.85 - 9} ${y - TR * 0.85 - 9} l18 18 m0 -18 l-18 18`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question card and choice row (no letters: A and B are towns) ----------
const O_ = <b style={{ color: VIO }}>O</b>;
const A_ = <b style={{ color: VIO }}>A</b>;
const B_ = <b style={{ color: VIO }}>B</b>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Six towns sit around a ring road')}, with {mk(m2, <>a town {O_} in the middle</>)} joined to each of them, as shown. How many routes go from {A_} to {B_} along the roads {mk(m3, 'if no town is visited twice')}?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; full?: boolean }> = ({ x, y, w, sz, full = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {full && <>Eight towns sit around a ring road, with a hub {O_} in the middle joined to each of them. </>}How many routes go from {A_} to {B_} if no town is visited twice?
    </div>
  );
};
const CHOICES = ['15', '17', '19', '21', '23'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const MiniCountdown: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 1500, top: 480, width: 0, height: 0, transform: 'scale(0.76)', transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Wheel cx={600} cy={470} s={1} pulseAB />
    <Chip x={1180} y={230} start={wd(scene, 0, 'never')} color={VIO} soft size={60}>No town twice!</Chip>
    <Chip x={1180} y={360} start={wd(scene, 0, 'a')} color={GRN} soft size={56}>Start: A</Chip>
    <Chip x={1180} y={470} start={wd(scene, 0, 'b')} color={GRN} soft size={56}>End: B</Chip>
    <Chip x={1180} y={620} start={wd(scene, 0, 'how')} color={GRN} size={60}>How many routes?</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'fifteen'), wd(scene, 3, 'seventeen'), wd(scene, 3, 'nineteen'), wd(scene, 3, 'twenty-one'), wd(scene, 3, 'twenty-three')];
  return (
    <>
      <Wheel cx={420} cy={480} s={0.8} ringGlow={wd(scene, 1, 'ring')} spokeGlow={wd(scene, 1, 'joined')} />
      <QCard x={800} y={150} w={1060} sz={48} m1={wd(scene, 1, 'six')} m2={wd(scene, 1, 'town')} m3={wd(scene, 2, 'no')} />
      <ChoiceRow x={800} y={590} size={54} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const order = ['A', 'P', 'Q', 'B', 'R', 'S'];
  const toks = ['a', 'p', 'q', 'b', 'r', 's'];
  const marks: Mk[] = order.map((t, i) => ({ t, color: AMB, start: wd(scene, 0, toks[i]) }));
  return (
    <>
      <Wheel cx={470} cy={500} s={1} marks={marks} dashAt={wd(scene, 0, 'so')}
        />
      <Chip x={960} y={250} start={wd(scene, 0, 'straight')} color={C.ink} soft size={52}>B is straight across from A</Chip>
      <Chip x={470} y={590} center start={wd(scene, 1, 'hub')} color={VIO} size={52}>hub</Chip>
      <Chip x={960} y={440} start={wd(scene, 1, 'ends')} color={GRN} soft size={52}>Ends at B</Chip>
      <Chip x={960} y={560} start={wd(scene, 1, 'no')} color={RED} soft size={52}>No town twice (the hub too!)</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Wheel cx={330} cy={570} s={0.75} />
    <QCard x={650} y={150} w={1230} sz={48} />
    <ChoiceRow x={650} y={540} size={48} />
    <MiniCountdown scene={scene} />
  </>
);

// ---------- solution 1 ----------
const WH = { cx: 400, cy: 500, s: 0.8 };
const RX = 780;

const Split: SceneComponent = ({ scene }) => {
  const a = wd(scene, 1, 'over'), b = wd(scene, 1, 'under');
  return (
    <>
      <Wheel {...WH} routes={[
        { path: ['A', 'P', 'Q', 'B'], color: TEAL, start: a, dur: 40 },
        { path: ['A', 'S', 'R', 'B'], color: TEAL, start: b, dur: 40 },
      ]} />
      <Chip x={RX} y={180} start={wd(scene, 0, 'skips')} color={TEAL} size={52}>skip the hub</Chip>
      <Chip x={1320} y={180} start={wd(scene, 0, 'passes')} color={VIO} size={52}>through the hub</Chip>
      <RC x={RX} y={300} start={a} color={TEAL} path="APQB" />
      <RC x={RX} y={400} start={b} color={TEAL} path="ASRB" />
      <Label x={RX + 120} y={510} center start={wd(scene, 1, 'two')} size={110} weight={900} color={TEAL}>2</Label>
    </>
  );
};

const Entry: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const a = wd(scene, 1, 'a'), p = wd(scene, 1, 'p'), s = wd(scene, 1, 's'), q = wd(scene, 1, 'q'), r = wd(scene, 1, 'r'), b = wd(scene, 1, 'b');
  return (
    <>
      <Wheel {...WH}
        routes={[{ path: ['A', 'P', 'O'], color: VIO, start: wd(scene, 0, 'turn'), dur: 45, op: 0.35, end: L2 + 10 }]}
        marks={[
          { t: 'A', color: GRN, start: a }, { t: 'P', color: VIO, start: p }, { t: 'S', color: VIO, start: s },
          { t: 'Q', color: AMB, start: q }, { t: 'R', color: AMB, start: r }, { t: 'B', color: RED, start: b, glyph: true },
        ]} />
      <Chip x={RX} y={180} start={wd(scene, 0, 'first')} color={VIO} soft size={52}>ring … → turn in → hub → … → B</Chip>
      <Chip x={RX} y={330} start={a} color={GRN} soft>turn in at A</Chip>
      <Chip x={RX} y={430} start={p} color={VIO} soft>turn in at P or S</Chip>
      <Chip x={RX} y={530} start={q} color={AMB} soft>turn in at Q or R</Chip>
      <Chip x={RX} y={630} start={b} color={RED} soft>never at B: route ends there</Chip>
    </>
  );
};

type Way = { path: string; at: number };
const Ways: React.FC<{ scene: Scene; ways: Way[]; stop: number; y0?: number; color?: string }> = ({ ways, stop, y0 = 250, color = BLU }) => (
  <>
    {ways.map((w, i) => <RC key={i} x={RX} y={y0 + i * 85} start={w.at} path={w.path} color={color} />)}
    {/* wheel routes are drawn by the parent through wayRoutes */}
    <span style={{ display: 'none' }}>{stop}</span>
  </>
);
const wayRoutes = (ways: Way[], stop: number): Route[] =>
  ways.map((w, i) => ({ path: w.path.split(''), color: BLU, start: w.at, dur: 28, end: i + 1 < ways.length ? ways[i + 1].at + 4 : stop }));

const FromA: SceneComponent = ({ scene }) => {
  const ways: Way[] = [
    { path: 'OB', at: wd(scene, 1, 'straight') },
    { path: 'OQB', at: wd(scene, 1, 'q') },
    { path: 'ORB', at: wd(scene, 1, 'r') },
    { path: 'OPQB', at: wd(scene, 1, 'p') },
    { path: 'OSRB', at: wd(scene, 1, 's') },
  ];
  const L3 = at(scene, 2);
  const one = wd(scene, 2, 'one'), t1 = wd(scene, 2, 'two'), t2 = wd(scene, 2, 'two', 1), five = wd(scene, 2, 'five');
  return (
    <>
      <Wheel {...WH}
        routes={[{ path: ['A', 'O'], color: GRN, start: wd(scene, 0, 'right') - 8, dur: 24 }, ...wayRoutes(ways, L3 + 20)]}
        marks={[
          { t: 'P', color: GRN, start: wd(scene, 0, 'p') }, { t: 'Q', color: GRN, start: wd(scene, 0, 'q') },
          { t: 'R', color: GRN, start: wd(scene, 0, 'r') }, { t: 'S', color: GRN, start: wd(scene, 0, 's') },
        ]} />
      <Chip x={RX} y={170} start={wd(scene, 0, 'turn')} color={GRN} soft size={56}>turn in at A</Chip>
      <Ways scene={scene} ways={ways} stop={L3} y0={260} />
      <Chip x={1290} y={522} start={wd(scene, 1, 'two')} color={AMB} soft>2 roads</Chip>
      <EqSplit x={RX} y={710} parts={[[T`1`, one], [T`+ 2`, t1], [T`+ 2`, t2], [T`= 5`, five]]} lastColor={OK} />
      <Chip x={1290} y={715} start={five} color={OK} size={52}>5 ways on</Chip>
    </>
  );
};

const FromP: SceneComponent = ({ scene }) => {
  const ways: Way[] = [
    { path: 'OB', at: wd(scene, 1, 'straight') },
    { path: 'OQB', at: wd(scene, 1, 'q') },
    { path: 'ORB', at: wd(scene, 1, 'r') },
    { path: 'OSRB', at: wd(scene, 1, 's') },
  ];
  const L3 = at(scene, 2);
  return (
    <>
      <Wheel {...WH}
        routes={[
          { path: ['A', 'P', 'O'], color: VIO, start: wd(scene, 0, 'a'), dur: 45, end: wd(scene, 2, 's') },
          ...wayRoutes(ways, L3 + 4),
          { path: ['A', 'S', 'O'], color: VIO, start: wd(scene, 2, 's'), dur: 40 },
        ]}
        used={[['A', wd(scene, 0, 'a', 1), wd(scene, 2, 's')], ['P', wd(scene, 0, 'p', 2), wd(scene, 2, 's')]]}
        marks={[{ t: 'S', color: VIO, start: wd(scene, 2, 's') }]} />
      <Chip x={RX} y={170} start={wd(scene, 0, 'p')} color={VIO} soft size={56}>turn in at P</Chip>
      <Ways scene={scene} ways={ways} stop={L3} y0={260} />
      <Chip x={1290} y={430} start={wd(scene, 1, 'four')} color={OK} size={52}>4 ways on</Chip>
      <EqSplit x={RX} y={640} parts={[[T`2`, wd(scene, 2, 'two')], [T`\times 4`, wd(scene, 2, 'four')], [T`= 8`, wd(scene, 2, 'eight')]]} lastColor={OK} />
      <Chip x={1290} y={645} start={wd(scene, 2, 's')} color={VIO} soft>P or S</Chip>
    </>
  );
};

const FromQ: SceneComponent = ({ scene }) => {
  const ways: Way[] = [
    { path: 'OB', at: wd(scene, 1, 'straight') },
    { path: 'ORB', at: wd(scene, 1, 'r') },
    { path: 'OSRB', at: wd(scene, 1, 's') },
  ];
  const L3 = at(scene, 2);
  return (
    <>
      <Wheel {...WH}
        routes={[
          { path: ['A', 'P', 'Q', 'O'], color: AMB, start: wd(scene, 0, 'turn'), dur: 50, end: wd(scene, 2, 'r') },
          ...wayRoutes(ways, L3 + 4),
          { path: ['A', 'S', 'R', 'O'], color: AMB, start: wd(scene, 2, 'r'), dur: 50 },
        ]}
        used={[['A', wd(scene, 0, 'a'), wd(scene, 2, 'r')], ['P', wd(scene, 0, 'p'), wd(scene, 2, 'r')], ['Q', wd(scene, 0, 'q', 1), wd(scene, 2, 'r')]]}
        marks={[{ t: 'R', color: AMB, start: wd(scene, 2, 'r') }]} />
      <Chip x={RX} y={170} start={wd(scene, 0, 'q')} color={AMB} soft size={56}>turn in at Q</Chip>
      <Ways scene={scene} ways={ways} stop={L3} y0={260} />
      <Chip x={1290} y={345} start={wd(scene, 1, 'three')} color={OK} size={52}>3 ways on</Chip>
      <EqSplit x={RX} y={620} parts={[[T`2`, wd(scene, 2, 'two')], [T`\times 3`, wd(scene, 2, 'three')], [T`= 6`, wd(scene, 2, 'six')]]} lastColor={OK} />
      <Chip x={1290} y={625} start={wd(scene, 2, 'r')} color={AMB} soft>Q or R</Chip>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const t = [wd(scene, 0, 'two'), wd(scene, 0, 'five'), wd(scene, 0, 'eight'), wd(scene, 0, 'six')];
  return (
    <>
      <Wheel {...WH} />
      <Chip x={RX} y={170} start={wd(scene, 0, 'skip')} color={TEAL} soft>skip the hub</Chip>
      <Chip x={RX} y={260} start={t[1]} color={GRN} soft>turn in at A</Chip>
      <Chip x={RX} y={350} start={t[2]} color={VIO} soft>turn in at P or S</Chip>
      <Chip x={RX} y={440} start={t[3]} color={AMB} soft>turn in at Q or R</Chip>
      <Pulse at={L2 + 6} to={L3} ox={1000} oy={620}>
        <EqSplit x={RX} y={570} size={72} parts={[
          [tc(TEAL, 2), t[0]], [T`+` + tc(GRN, ' 5'), t[1]], [T`+` + tc(VIO, ' 8'), t[2]], [T`+` + tc(AMB, ' 6'), t[3]],
          [T`= 21`, L3],
        ]} lastColor={OK} />
      </Pulse>
      <ChoiceRow x={RX} y={730} size={54} greenAt={L3} />
      <Confetti x={1650} y={330} start={end} seed={21} />
      <Badge x={1650} y={330} value="21" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: table ----------
const GX = 900, GY = 240, CW = 100;
const ROWS = ['A', 'P', 'Q', 'S', 'R'];
const COLS = ['B', 'Q', 'P', 'R', 'S'];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const rowAt = ['a', 'p', 'q', 's', 'r'].map((k) => wd(scene, 1, k));
  const colAt = [wd(scene, 1, 'b'), wd(scene, 1, 'q', 1), wd(scene, 1, 'p', 1), wd(scene, 1, 'r', 1), wd(scene, 1, 's', 1)];
  const fill = wd(scene, 1, 'twenty-five');
  const m1 = wd(scene, 3, 'mirrors');
  const L3 = (k: string, nth = 0) => wd(scene, 2, k, nth);
  const crosses: [number, number, number][] = [
    [1, 2, L3('p', 1)], [2, 2, L3('p', 2)], [2, 1, L3('q', 1)],
    [3, 4, m1], [4, 4, m1 + 16], [4, 3, m1 + 32],
  ];
  const flash: Mk[] = [
    { t: 'P', color: RED, start: L3('p', 0), end: L3('p', 0) + 22 }, { t: 'P', color: RED, start: L3('p', 1), end: L3('p', 1) + 22 },
    { t: 'Q', color: RED, start: L3('q', 0), end: L3('q', 0) + 22 }, { t: 'P', color: RED, start: L3('p', 2), end: L3('p', 2) + 22 },
    { t: 'Q', color: RED, start: L3('q', 1), end: L3('q', 1) + 22 },
    { t: 'S', color: RED, start: m1, end: m1 + 22 }, { t: 'S', color: RED, start: m1 + 16, end: m1 + 38 }, { t: 'R', color: RED, start: m1 + 32, end: m1 + 54 },
  ];
  const l1 = wd(scene, 0, 'in', 0);
  const gridOp = 1 - ease(f, L6, 10);
  return (
    <>
      <Wheel cx={310} cy={470} s={0.7} marks={flash}
        routes={[
          { path: ['A', 'P', 'O'], color: VIO, start: wd(scene, 0, 'in'), dur: 40, end: L5 },
          { path: ['O', 'Q', 'B'], color: BLU, start: wd(scene, 0, 'out'), dur: 40, end: L5 },
        ]} />
      <Chip x={190} y={760} center start={l1} color={VIO} soft>way in</Chip>
      <Chip x={470} y={760} center start={wd(scene, 0, 'out')} color={BLU} soft>way out</Chip>
      <div style={{ opacity: gridOp }}>
        <Label x={720} y={GY - 78} start={rowAt[0]} size={48} weight={800} color={C.muted}>in ↓ out →</Label>
        {ROWS.map((r, i) => <Label key={r} x={GX - 50} y={GY + i * CW + 20} start={rowAt[i]} size={52} weight={900} color={VIO}>{r}</Label>)}
        {COLS.map((c, j) => <Label key={c} x={GX + j * CW + CW / 2} y={GY - 78} start={colAt[j]} size={52} weight={900} color={BLU}>{c}</Label>)}
        {ROWS.map((_, i) => COLS.map((__, j) => {
          const cr = crosses.find((c) => c[0] === i && c[1] === j);
          const mix = (i <= 2 && j >= 3) || (i >= 3 && j <= 2 && j >= 1 && i >= 1 && j > 0);
          const never = wd(scene, 3, 'never');
          const top = i >= 1 && i <= 2 && j >= 3;
          const bot = i >= 3 && j >= 1 && j <= 2;
          const green = f >= never && (top || bot) && !cr;
          void mix;
          const crossed = cr && f >= cr[2];
          return (
            <div key={`${i}-${j}`} style={{ position: 'absolute', left: GX + j * CW + 4, top: GY + i * CW + 4, width: CW - 8, height: CW - 8, boxSizing: 'border-box', borderRadius: 14,
              background: crossed ? '#ffe5e5' : green ? 'rgba(33,196,93,0.2)' : '#eceef4', border: `4px solid ${crossed ? RED : green ? OK : '#d5d9e4'}`, opacity: ease(f, fill + (i + j) * 2, 8),
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: RED, transform: crossed ? `scale(${Math.min(1.1, pop(f, cr[2]))})` : 'none' }}>
              {crossed ? '✗' : ''}
            </div>
          );
        }))}
      </div>
      <Win from={wd(scene, 1, 'five')} to={L5}>
        <EqSplit x={1480} y={300} parts={[[T`5 \times 5`, wd(scene, 1, 'five')], [T`= 25`, wd(scene, 1, 'twenty-five')]]} />
      </Win>
      <Chip x={1480} y={470} start={wd(scene, 3, 'six')} end={L5} color={RED} soft>6 crossed out</Chip>
      <Label x={1480} y={560} center={false} start={wd(scene, 3, 'never')} end={L5} size={48} weight={800} color={OK}>never clash</Label>
      <EqSplit x={1480} y={300} start={L5} parts={[[T`25`, wd(scene, 4, 'twenty-five')], [T`- 6`, wd(scene, 4, 'minus')], [T`= 19`, wd(scene, 4, 'nineteen')]]} />
      <EqSplit x={1480} y={410} parts={[[T`19 + 2`, wd(scene, 4, 'two')], [tc(OK, '= 21'), wd(scene, 4, 'twenty-one')]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
      <Win from={wd(scene, 5, 'pick')} to={INF}>
        <div style={{ position: 'absolute', left: 780, top: 300, width: 1060, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 30, padding: '30px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: GRN }}>When to pick it</div>
          <div style={{ fontSize: 54, fontWeight: 800, marginTop: 16 }}>ways in and ways out are easy to list</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TX = 780, TW = 1100;
const TrapHead: React.FC<{ v: string; start: number; end?: number; desc: string; dstart: number }> = ({ v, start, end = INF, desc, dstart }) => (
  <>
    <Card x={TX} y={160} w={TW} h={640} start={start} end={end} />
    <Chip x={TX + 40} y={190} start={start} end={end} color={RED} size={84}>{v}</Chip>
    <Label x={TX + 40} y={330} center={false} start={dstart} end={end} size={50} color={RED}>{desc}</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const x0 = TX + 40;
  const w = (i: number, k: string, n = 0) => wd(scene, i, k, n);
  return (
    <>
      <Wheel cx={310} cy={480} s={0.7}
        routes={[
          { path: ['A', 'P', 'Q', 'B'], color: TEAL, start: w(0, 'two'), dur: 30, end: w(0, 'hub') + 30 },
          { path: ['A', 'S', 'R', 'B'], color: TEAL, start: w(0, 'two') + 6, dur: 30, end: w(0, 'hub') + 30 },
          { path: ['A', 'P', 'Q', 'O'], color: AMB, start: L[5] + 8, dur: 45 },
        ]}
        marks={[{ t: 'Q', color: RED, start: w(1, 'q'), end: L[2], glyph: true }, { t: 'R', color: RED, start: w(1, 'r'), end: L[2], glyph: true }]}
        used={[['P', w(5, 'p')]]} />
      {/* 19 */}
      <TrapHead v="19" start={w(0, 'nineteen')} end={L[1]} desc="forgot the routes that skip the hub" dstart={w(0, 'forgot')} />
      <EqSplit x={x0} y={450} end={L[1]} parts={[[T`21 - 2`, w(0, 'two')], [T`= 19`, w(0, 'two') + 14]]} />
      {/* 15 */}
      <TrapHead v="15" start={w(1, 'fifteen')} end={L[2]} desc="never turned in at Q or R" dstart={w(1, 'never')} />
      <Chip x={x0} y={410} start={w(1, 'fifteen')} end={L[2]} color={GRN} soft>turn in at A</Chip>
      <Chip x={x0} y={490} start={w(1, 'fifteen')} end={L[2]} color={VIO} soft>turn in at P or S</Chip>
      <Chip x={x0} y={570} start={w(1, 'fifteen')} end={L[2]} color={AMB} soft>turn in at Q or R</Chip>
      <Strike x={x0} y={605} w={440} start={w(1, 'q')} end={L[2]} />
      <EqSplit x={x0} y={665} end={L[2]} parts={[[T`21 - 6`, w(1, 'six')], [T`= 15`, w(1, 'six') + 14]]} />
      {/* 17 */}
      <TrapHead v="17" start={w(2, 'seventeen')} end={L[4]} desc="from Q or R, only straight to B" dstart={w(2, 'from')} />
      <RC x={x0} y={420} start={w(2, 'straight')} end={L[4]} color={OK} path="OB" />
      <EqSplit x={x0} y={505} end={L[4]} parts={[[T`2`, w(3, 'two')], [T`+ 5`, w(3, 'five')], [T`+ 8`, w(3, 'eight')], [T`+` + tc(RED, ' 2'), w(3, 'two', 1)], [T`= 17`, w(3, 'seventeen')]]} />
      <RC x={x0} y={600} start={w(3, 'longer')} end={L[4]} color={RED} dash op={0.7} path="ORB" />
      <RC x={x0} y={690} start={w(3, 'longer') + 10} end={L[4]} color={RED} dash op={0.7} path="OSRB" />
      <Label x={x0 + 520} y={645} center={false} start={w(3, 'lost')} end={L[4]} size={52} color={RED}>lost</Label>
      {/* 23 */}
      <TrapHead v="23" start={w(4, 'twenty-three')} end={INF} desc="gave Q and R the same as P and S" dstart={w(4, 'gave')} />
      <Win from={L[4]} to={L[5]}>
        <Chip x={x0} y={430} start={w(4, 'four')} color={RED} soft>Q: 4 ways on</Chip>
        <Chip x={x0} y={520} start={w(4, 'four') + 8} color={RED} soft>R: 4 ways on</Chip>
        <Chip x={x0 + 520} y={430} start={w(4, 'like')} color={OK} soft>P: 4 ways on</Chip>
        <Chip x={x0 + 520} y={520} start={w(4, 'like') + 8} color={OK} soft>S: 4 ways on</Chip>
      </Win>
      <Chip x={x0} y={430} start={w(5, 'p')} color={RED} soft>O → P → Q → B</Chip>
      <Strike x={x0} y={465} w={420} start={w(5, 'p') + 8} />
      <Label x={x0 + 480} y={432} center={false} start={w(5, 'p') + 8} size={48} color={RED}>P is used up</Label>
      <EqSplit x={x0} y={540} parts={[[T`2`, w(5, 'two')], [T`+ 5`, w(5, 'five')], [T`+ 8`, w(5, 'eight')], [T`+` + tc(RED, ' 8'), w(5, 'eight', 1)], [T`= 23`, w(5, 'is', 1)]]} />
      <Chip x={x0} y={660} start={w(5, 'two', 1)} color={RED} size={56}>2 too many</Chip>
    </>
  );
};

// ---------- variant ----------
const V8 = { n: 8 as const };
const Variant: SceneComponent = ({ scene }) => {
  const three = wd(scene, 1, 'three');
  return (
    <>
      <Wheel {...V8} cx={480} cy={480} s={0.85} spokeAt={wd(scene, 0, 'joined')} />
      <Chip x={1050} y={190} start={wd(scene, 0, 'eight')} color={GRN} size={84}>8 towns</Chip>
      <Chip x={1050} y={320} start={wd(scene, 0, 'hub')} color={VIO} soft size={56}>a hub in the middle</Chip>
      <Label x={480} y={130} start={three} size={52} color={GRN}>3 towns</Label>
      <Label x={480} y={778} start={three + 10} size={52} color={GRN}>3 towns</Label>
      <Chip x={1050} y={430} start={wd(scene, 1, 'straight')} color={C.ink} soft size={52}>A and B straight across</Chip>
      <div style={{ position: 'absolute', left: 1000, top: 550, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 800, opacity: ease(useCurrentFrame(), wd(scene, 2, 'how'), 10) }}>
        How many routes from {A_} to {B_}, no town visited twice?
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Wheel {...V8} cx={330} cy={560} s={0.7} />
    <VCard x={680} y={150} w={1200} sz={50} />
    <Chip x={680} y={500} start={0} color={GRN} size={56}>Your turn!</Chip>
    <MiniCountdown scene={scene} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const w = (i: number, k: string, n = 0) => wd(scene, i, k, n);
  const all6 = ['t1', 't2', 't3', 'b1', 'b2', 'b3'];
  const end = lineEnd(scene, 6);
  const tops = w(3, 'six');
  return (
    <>
      <Wheel {...V8} cx={400} cy={500} s={0.8} spokeAt={-100}
        routes={[
          { path: ['A', 't1', 't2', 't3', 'B'], color: TEAL, start: w(0, 'over'), dur: 36, end: L[1] },
          { path: ['A', 'b1', 'b2', 'b3', 'B'], color: TEAL, start: w(0, 'underneath') - 10, dur: 36, end: L[1] },
          { path: ['A', 'O'], color: GRN, start: w(1, 'turn') + 4, dur: 24, end: L[3] },
          { path: ['O', 'B'], color: BLU, start: w(1, 'straight'), dur: 28, end: L[3] },
          { path: ['A', 't1', 'O'], color: VIO, start: L[3] + 4, dur: 30, end: L[4] },
          { path: ['A', 't1', 't2', 'O'], color: AMB, start: L[4] + 4, dur: 36, end: w(4, 'three') },
          { path: ['A', 't1', 't2', 't3', 'O'], color: AMB, start: w(4, 'three'), dur: 40, end: L[5] },
        ]}
        marks={[
          ...all6.map((t) => ({ t, color: GRN, start: w(1, 'six'), end: L[3] })),
          { t: 't2', color: BLU, start: w(3, 'ahead'), end: L[4] }, { t: 't3', color: BLU, start: w(3, 'ahead'), end: L[4] },
          { t: 'b1', color: AMB, start: w(3, 'below', 0), end: L[4] }, { t: 'b2', color: AMB, start: w(3, 'below', 0), end: L[4] }, { t: 'b3', color: AMB, start: w(3, 'below', 0), end: L[4] },
        ]}
        tags={{
          t1: [`6`, tops, VIO], t2: ['5', w(4, 'five'), AMB], t3: ['4', w(4, 'four'), AMB],
          b1: ['6', w(5, 'twin'), VIO], b2: ['5', w(5, 'twin') + 10, AMB], b3: ['4', w(5, 'twin') + 20, AMB],
        }} />
      <Win from={0} to={L[3]}>
        <Chip x={RX} y={190} start={w(0, 'two')} color={TEAL} size={56}>2 skip the hub</Chip>
      </Win>
      <Win from={L[1]} to={L[3]}>
        <EqSplit x={RX} y={310} parts={[[T`1`, w(1, 'straight')], [T`+ 6`, w(1, 'six')], [T`= 7`, w(2, 'seven')]]} lastColor={OK} />
        <Chip x={1290} y={314} start={w(2, 'ways')} color={OK} size={52}>7 ways on</Chip>
      </Win>
      <Win from={L[3]} to={L[5]}>
        <Chip x={RX} y={190} start={w(3, 'straight')} color={VIO} soft size={52}>straight to B: 1</Chip>
        <Chip x={RX} y={290} start={w(3, 'two')} color={BLU} soft size={52}>ahead on top: 2</Chip>
        <Chip x={RX} y={390} start={w(3, 'three')} color={AMB} soft size={52}>below: 3</Chip>
        <EqSplit x={RX} y={510} parts={[[T`1 + 2 + 3`, w(3, 'six') - 14], [T`= 6`, w(3, 'six')]]} lastColor={OK} />
        <EqSplit x={RX} y={620} parts={[[T`6`, w(4, 'six')], [T`+ 5`, w(4, 'five', 1)], [T`+ 4`, w(4, 'four', 1)], [T`= 15`, w(4, 'fifteen')]]} lastColor={OK} />
      </Win>
      <Win from={L[5]} to={INF}>
        <EqSplit x={RX} y={300} size={72} parts={[[T`2`, w(5, 'two')], [T`+ 7`, w(5, 'seven')], [T`+ 2 \times 15`, w(5, 'fifteen')], [T`= 39`, L[6]]]} lastColor={OK} />
      </Win>
      <Confetti x={1620} y={620} start={end} seed={39} />
      <Badge x={1620} y={620} value="39" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Wheel cx={440} cy={500} s={0.9} hubGlow={wd(scene, 0, 'hub')} />
      <Label x={900} y={250} center={false} start={wd(scene, 0, 'split')} end={L2} size={80} weight={900} color={VIO}>Split at the hub.</Label>
      <Label x={900} y={380} center={false} start={wd(scene, 0, 'count')} end={L2} size={56} weight={800}>Count by where you turn in</Label>
      <Label x={900} y={460} center={false} start={wd(scene, 0, 'turn')} end={L2} size={56} weight={800}>and turn out.</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Find the hub, count the routes!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': Split,
  'sol1-entry': Entry,
  'sol1-fromA': FromA,
  'sol1-fromP': FromP,
  'sol1-fromQ': FromQ,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the wheel with one route. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Never', <span key="u" style={{ color: RED }}>Twice?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Wheel cx={330} cy={300} s={0.66} vw={660} vh={600} routes={[{ path: ['A', 'P', 'O', 'R', 'B'], color: AMB, start: -100, dur: 1, w: 20 }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
