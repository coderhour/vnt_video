import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-adds-own-units-digit';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const BORDER = '#cfd4e2';

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 66, color = C.ink, lastColor, start, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = start ?? parts[0][1];
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(52, size * 0.82), fontWeight: 800, color: C.ink }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** Arc hanging below from x1 to x2 (drawn in from `start`). */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color: string }> = ({ x1, x2, y, h, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 8, 8)}>
        <path d={`M ${x1} ${y} C ${x1} ${y + h * 1.33}, ${x2} ${y + h * 1.33}, ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <circle cx={x1} cy={y} r={11} fill={color} opacity={ease(f, start, 6)} />
        <circle cx={x2} cy={y} r={11} fill={color} opacity={ease(f, start + 10, 6)} />
      </g>
    </Svg>
  );
};

const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <Svg>
      <path d={`M ${x1} ${y - 16} V ${y} H ${x2} V ${y - 16}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={1 - ease(f, end - 8, 8)} />
    </Svg>
  );
};

// ---------- number trail ----------
type TileSpec = {
  v?: string | number; // value inside
  p?: string | number; // grey place label above
  at: number; // frame the tile appears
  val?: number; // frame the value appears (default = at)
  ghost?: boolean;
  tone?: 'norm' | 'red' | 'green' | 'amber' | 'violet';
  dig?: number; // frame the units digit turns purple
  pulse?: number[];
};
const TONE = { norm: BORDER, red: RED, green: OK, amber: AMB, violet: VIO };

const Tile: React.FC<{ x: number; y: number; w: number; h?: number; fs?: number; t: TileSpec }> = ({ x, y, w, h = 110, fs = 64, t }) => {
  const f = useCurrentFrame();
  if (f < t.at) return null;
  const va = t.val ?? t.at;
  const hasV = t.v !== undefined && f >= va;
  const hot = (t.pulse ?? []).reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 24)))), 0);
  const tone = TONE[t.tone ?? 'norm'];
  const s = String(t.v ?? '');
  const lit = t.dig !== undefined && f >= t.dig;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, t.at, 8) * (t.ghost ? 0.55 : 1) }}>
      <div style={{ height: 56, lineHeight: '56px', textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>{t.p}</div>
      <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap',
        background: hasV ? NEU : '#fff', color: t.ghost ? MET : C.ink, border: `6px ${hasV ? 'solid' : 'dashed'} ${hot > 0.1 ? AMB : tone}`, transform: `scale(${(1 + 0.12 * hot) * (hasV ? Math.min(1.12, pop(f, va)) : 1)})` }}>
        {hasV ? (lit ? <span>{s.slice(0, -1)}<span style={{ color: VIO }}>{s.slice(-1)}</span></span> : s) : ''}
      </div>
    </div>
  );
};

/** A row of equal tiles starting at x. */
const Trail: React.FC<{ x: number; y: number; w: number; gap: number; fs?: number; tiles: TileSpec[]; dots?: [number, number] }> = ({ x, y, w, gap, fs, tiles, dots }) => (
  <>
    {tiles.map((t, i) => <Tile key={i} x={x + i * (w + gap)} y={y} w={w} fs={fs} t={t} />)}
    {dots && <Label x={x + dots[0] * (w + gap) - gap / 2} y={y + 56} start={dots[1]} size={64} color={MET}>…</Label>}
  </>
);

/** Arrow with a purple "+d" label above, from x1 to x2 at height y. */
const Hop: React.FC<{ x1: number; x2: number; y: number; text: string; start: number; end?: number; color?: string }> = ({ x1, x2, y, text, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <>
      <Svg>
        <g opacity={p * (1 - ease(f, end - 7, 7))}>
          <line x1={x1} y1={y} x2={x1 + (x2 - x1 - 14) * p} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
          <polygon points={`${x2},${y} ${x2 - 22},${y - 14} ${x2 - 22},${y + 14}`} fill={color} />
        </g>
      </Svg>
      <Label x={(x1 + x2) / 2} y={y - 62} start={start} end={end} size={48} color={color} weight={900}>{text}</Label>
    </>
  );
};

/** Four units digits on a ring, arrows going round. */
const Wheel: React.FC<{ cx: number; cy: number; digits: number[]; starts: number[]; r?: number; end?: number }> = ({ cx, cy, digits, starts, r = 110, end = INF }) => {
  const f = useCurrentFrame();
  if (f < starts[0] || f >= end) return null;
  const pos = [[0, -r], [r, 0], [0, r], [-r, 0]];
  const n = digits.length;
  return (
    <>
      <Svg>
        <defs>
          <marker id="wa" viewBox="0 0 6 6" markerUnits="userSpaceOnUse" markerWidth="22" markerHeight="22" refX="4" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill={VIO} /></marker>
        </defs>
        <g opacity={1 - ease(f, end - 7, 7)}>
          {digits.map((_, i) => {
            const [ax, ay] = pos[i];
            const [bx, by] = pos[(i + 1) % n];
            const mx = (ax + bx) / 2, my = (ay + by) / 2;
            const k = 1.28;
            const op = ease(f, starts[(i + 1) % n] - 4, 8) * (i + 1 < n || f >= starts[n - 1] + 10 ? 1 : 0);
            return <path key={i} d={`M ${cx + ax * 0.68 + bx * 0.32} ${cy + ay * 0.68 + by * 0.32} Q ${cx + mx * k} ${cy + my * k} ${cx + ax * 0.32 + bx * 0.68} ${cy + ay * 0.32 + by * 0.68}`} fill="none" stroke={VIO} strokeWidth={7} markerEnd="url(#wa)" opacity={op} />;
          })}
        </g>
      </Svg>
      {digits.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: cx + pos[i][0] - 44, top: cy + pos[i][1] - 44, width: 88, height: 88, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
          opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, starts[i])})` }}>{d}</div>
      ))}
    </>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A list starts with 3. Each next number is the number before it plus its own units digit, so the list begins 3, 6, 12, 14, 18, … What is the 100th number in the list?
    </div>
  );
};
const CHOICES = ['492', '494', '496', '498', '500'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// the first twelve numbers of the list and their places
const LIST = [3, 6, 12, 14, 18, 26, 32, 34, 38, 46, 52, 54];
const ord = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, 36, 24);
  return (
    <>
      <Tile x={420} y={300} w={200} h={170} fs={110} t={{ v: 3, p: '1st', at: 0, dig: 30 }} />
      <Hop x1={640} x2={900} y={385} text="+3" start={60} />
      <Tile x={930} y={300} w={200} h={170} fs={110} t={{ v: '?', p: '2nd', at: 66, ghost: true }} />
      <div style={{ position: 'absolute', left: 520 + lift * 260, top: 520 - lift * 150 * Math.sin(Math.PI * lift) - lift * 150, opacity: f < 36 ? 0 : 1 - ease(f, 60, 6), fontSize: 90, fontWeight: 900, color: VIO }}>3</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const T3 = [3, 6, 12, 14, 18].map((v, k) => L(2, 0.28 + k * 0.12));
  const tiles: TileSpec[] = [3, 6, 12, 14, 18].map((v, k) => ({ v, p: ord(k + 1), at: 0, val: T3[k] }));
  const pulses = [0, 1, 2, 3, 4].map((k) => L(4, 0.2 + k * 0.14));
  return (
    <>
      <Trail x={60} y={110} w={120} gap={80} tiles={tiles} />
      {[3, 6, 2, 4].map((d, k) => <Hop key={k} x1={60 + 120 * (k + 1) + 80 * k + 8} x2={60 + 200 * (k + 1) - 6} y={186} text={`+${d}`} start={T3[k + 1] + 4} />)}
      <Label x={1090} y={150} start={L(2, 0.85)} size={64} color={MET}>…</Label>
      <Tile x={1160} y={110} w={260} t={{ v: '?', p: '100th', at: L(3, 0.2), ghost: true }} />
      <QCard y={310} w={1800} sz={48} />
      <Chip x={60} y={590} start={L(1, 0.55)} color={VIO} soft size={52}>+ its own units digit</Chip>
      <ChoiceRow x={60} y={700} size={52} start={L(4, 0.05)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      {f < L(1) && <Tile x={170} y={140} w={190} h={150} fs={96} t={{ v: 12, p: '3rd', at: 0, dig: L(0, 0.3) }} />}
      <Chip x={420} y={175} start={L(0, 0.3)} end={L(1)} color={VIO} soft size={52}>units digit: 2</Chip>
      <EqSplit x={170} y={360} size={88} end={L(1)} parts={[[T`12 + 2`, L(0, 0.55)], [T`= 14`, L(0, 0.8)]]} />
      <Tile x={170} y={140} w={190} h={150} fs={96} t={{ v: 3, p: '1st', at: L(1) }} />
      <Label x={640} y={190} start={L(1, 0.05)} size={64} color={MET}>…</Label>
      <Tile x={760} y={140} w={380} h={150} fs={96} t={{ v: '?', p: '100th', at: L(1, 0.05), ghost: true }} />
      <Chip x={460} y={360} start={L(1, 0.35)} color={RED} size={72}>99 steps</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} sz={48} y={140} />
    <ChoiceRow x={60} y={620} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const X0 = 60, STEP = 148, TW = 116;
const cxOf = (i: number) => X0 + i * STEP + TW / 2;
const Loop: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const shown = [0, 0, 0, 0, 0, L(0, 0.5), L(0, 0.75), L(1, 0.15), L(1, 0.4), L(1, 0.62), L(1, 0.85)];
  const tiles: TileSpec[] = shown.map((s, k) => ({ v: LIST[k], p: ord(k + 1), at: s, val: s, tone: k >= 2 && k <= 10 ? 'norm' : 'norm' }));
  const DIGS = [2, 4, 8, 6, 2, 4, 8, 6];
  const dAt = DIGS.map((_, k) => L(2, 0.38 + k * 0.07));
  const hops = [[2, 6], [6, 10]];
  return (
    <>
      <Trail x={X0} y={110} w={TW} gap={STEP - TW} tiles={tiles} />
      {DIGS.map((d, k) => (
        <Label key={k} x={cxOf(k + 2)} y={300} start={dAt[k]} end={L(5)} size={56} color={VIO} weight={900}>{d}</Label>
      ))}
      <Brace x1={cxOf(2) - 50} x2={cxOf(5) + 50} y={400} start={L(2, 0.8)} end={L(5)} color={GRN} />
      <Brace x1={cxOf(6) - 50} x2={cxOf(9) + 50} y={400} start={L(2, 0.9)} end={L(5)} color={GRN} />
      <Wheel cx={560} cy={640} digits={[2, 4, 8, 6]} starts={[L(3, 0.25), L(3, 0.4), L(3, 0.55), L(3, 0.7)]} end={L(5, 0.0) + 400} />
      <EqSplit x={900} y={560} size={80} end={L(5)} parts={[[T`2 + 4 + 8 + 6`, L(4, 0.45)], [T`= 20`, L(4, 0.85)]]} />
      {hops.map(([a, b], k) => (
        <Arc key={k} x1={cxOf(a)} x2={cxOf(b)} y={330} h={70} start={L(5, 0.35 + k * 0.28)} color={AMB} />
      ))}
      {hops.map(([a, b], k) => (
        <Label key={k} x={(cxOf(a) + cxOf(b)) / 2} y={410} start={L(5, 0.4 + k * 0.28)} size={56} color={AMB} weight={900}>+20</Label>
      ))}
    </>
  );
};

// ---------- jump ----------
const Jump: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(4, 0.55);
  return (
    <>
      <Tile x={100} y={110} w={190} h={150} fs={96} t={{ v: 12, p: '3rd', at: 0 }} />
      <EqSplit x={100} y={330} parts={[[T`100 - 3`, L(0, 0.35)], [T`= 97`, L(0, 0.7)]]} />
      <EqSplit x={100} y={440} parts={[[T`97 = 24 \times 4 + 1`, L(1, 0.4)]]} />
      <EqSplit x={100} y={550} parts={[[T`24 \times 20`, L(2, 0.2)], [T`= 480`, L(2, 0.45)]]} />
      <EqSplit x={100} y={660} parts={[[T`12 + 480`, L(2, 0.6)], [T`= 492`, L(2, 0.85)]]} />
      <Tile x={1000} y={330} w={260} h={150} fs={90} t={{ v: 492, p: '99th', at: L(3, 0.05), dig: L(3, 0.45) }} />
      <Hop x1={1290} x2={1470} y={420} text="+2" start={L(3, 0.55)} />
      <Tile x={1500} y={330} w={260} h={150} fs={90} t={{ v: end >= L(4) ? 494 : '?', p: '100th', at: L(3, 0.65), val: end, ghost: end < L(4), tone: end >= L(4) ? 'green' : 'norm' }} />
      <Chip x={1380} y={540} start={end} color={OK} size={72}>B · 494</Chip>
      <Confetti x={1630} y={440} start={end} seed={3} />
      <Chime start={L(4, 0.95)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lit = [3, 7, 11];
  const tiles: TileSpec[] = LIST.map((v, k) => ({ v, p: ord(k + 1), at: 0, tone: lit.includes(k) && L(0, 0.5) <= 0 ? 'violet' : 'norm', pulse: lit.includes(k) ? [L(0, 0.35 + lit.indexOf(k) * 0.2)] : [] }));
  const end = L(4, 0.8);
  return (
    <>
      <Trail x={X0} y={110} w={TW} gap={STEP - TW} tiles={tiles} />
      <LitFrames at={lit.map((_, j) => L(0, 0.35 + j * 0.2))} />
      <EqSplit x={X0} y={440} parts={[[T`14,\ 34,\ 54`, L(1, 0.45)]]} />
      {[[3, 7], [7, 11]].map(([a, b], k) => (
        <Arc key={k} x1={cxOf(a)} x2={cxOf(b)} y={300} h={60} start={L(2, 0.35 + k * 0.3)} color={AMB} />
      ))}
      {[[3, 7], [7, 11]].map(([a, b], k) => (
        <Label key={k} x={(cxOf(a) + cxOf(b)) / 2} y={360} start={L(2, 0.4 + k * 0.3)} size={56} color={AMB} weight={900}>+20</Label>
      ))}
      <EqSplit x={X0} y={540} parts={[[T`100 = 25 \times 4`, L(3, 0.35)], [T`\rightarrow\ 25 - 1 = 24\ \text{jumps}`, L(3, 0.8)]]} />
      <EqSplit x={X0} y={625} lastColor={OK} parts={[[T`14 + 24 \times 20`, L(4, 0.3)], [T`= 14 + 480`, L(4, 0.5)], [T`= 494`, end]]} />
      <Chip x={1400} y={630} start={end} color={OK} size={64}>B</Chip>
      <Chime start={L(4, 0.95)} />
      <Chip x={X0} y={745} start={L(5, 0.4)} color={VIO} soft size={48}>place is a multiple of the loop length</Chip>
    </>
  );
};
const W = (t: string) => <span>{t}</span>;
const LitFrames: React.FC<{ at: number[] }> = ({ at: a }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[3, 7, 11].map((k, j) => f >= a[j] && (
        <div key={k} style={{ position: 'absolute', left: X0 + k * STEP - 6, top: 166 - 3, width: TW + 12, height: 122, borderRadius: 26, border: `8px solid ${VIO}`, boxSizing: 'border-box', transform: `scale(${pop(f, a[j])})` }} />
      ))}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const TX = [260, 700, 1140];
  return (
    <>
      <Tile x={TX[0]} y={110} w={240} h={140} fs={84} t={{ v: 492, p: '99th', at: 0, tone: L(0, 0.2) <= 0 ? 'red' : 'norm' }} />
      <Hop x1={TX[0] + 260} x2={TX[1] - 20} y={200} text="+2" start={0} />
      <Tile x={TX[1]} y={110} w={240} h={140} fs={84} t={{ v: 494, p: '100th', at: 0, tone: 'green' }} />
      <Hop x1={TX[1] + 260} x2={TX[2] - 20} y={200} text="+4" start={0} />
      <Tile x={TX[2]} y={110} w={240} h={140} fs={84} t={{ v: 498, p: '101st', at: 0 }} />
      <Chip x={TX[0] + 120} y={325} center start={L(0, 0.5)} color={RED} size={56}>A · 492</Chip>
      <Chip x={TX[2] + 120} y={325} center start={L(1, 0.5)} color={RED} size={56}>D · 498</Chip>
      <Chip x={1010} y={330} center start={L(2, 0.3)} color={RED} soft size={38}>C · 496</Chip>
      <Label x={1010} y={425} start={L(2, 0.55)} size={44} color={RED} weight={900}>not in the list</Label>
      <Chip x={640} y={505} start={L(3, 0.05)} color={RED} size={56}>E · 500</Chip>
      <EqSplit x={100} y={505} parts={[[T`5 \times 100`, L(3, 0.45)], [T`= 500`, L(3, 0.75)]]} color={RED} />
      <EqSplit x={1000} y={505} parts={[[T`20 \div 4`, L(3, 0.2)], [T`= 5`, L(3, 0.35)]]} />
      <Wheel cx={1500} cy={680} digits={[2, 4, 8, 6]} starts={[L(4, 0.45), L(4, 0.55), L(4, 0.65), L(4, 0.75)]} r={100} />
      <Chip x={600} y={655} start={L(4, 0.55)} color={RED} size={60}>no 0 on the wheel</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Tile x={300} y={300} w={190} h={150} fs={96} t={{ v: 7, p: '1st', at: L(0, 0.5) }} />
      <Chip x={300} y={690} start={L(0, 0.5)} color={VIO} soft size={52}>+ its own units digit</Chip>
      <Label x={640} y={350} start={L(0, 0.6)} size={64} color={MET}>…</Label>
      <Tile x={780} y={300} w={380} h={150} fs={96} t={{ v: '?', p: '40th', at: L(1, 0.1), ghost: true }} />
      <div style={{ position: 'absolute', left: 300, top: 560, opacity: ease(useCurrentFrame(), L(1, 0.1), 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 48px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>40th number = ?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tile x={300} y={300} w={190} h={150} fs={96} t={{ v: 7, p: '1st', at: 0 }} />
    <Chip x={300} y={690} start={0} color={VIO} soft size={52}>+ its own units digit</Chip>
    <Label x={640} y={350} start={0} size={64} color={MET}>…</Label>
    <Tile x={780} y={300} w={380} h={150} fs={96} t={{ v: '?', p: '40th', at: 0, ghost: true }} />
    <div style={{ position: 'absolute', left: 300, top: 560, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 48px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>40th number = ?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const V = [7, 14, 18, 26, 32, 34];
  const vAt = V.map((_, k) => L(0, 0.08 + k * 0.1));
  const dg = [4, 8, 6, 2];
  const dAt = dg.map((_, k) => L(0, 0.68 + k * 0.08));
  const end = L(5, 0.3);
  return (
    <>
      <Trail x={100} y={110} w={130} gap={50} tiles={V.map((v, k) => ({ v, p: ord(k + 1), at: 0, val: vAt[k] }))} />
      {dg.map((d, k) => <Label key={k} x={100 + (k + 1) * 180 + 65} y={300} start={dAt[k]} size={56} color={VIO} weight={900}>{d}</Label>)}
      <Wheel cx={1560} cy={420} digits={dg} starts={dAt} r={100} end={L(2, 0.0) + 1} />
      <Chip x={1300} y={140} start={L(1, 0.5)} end={L(2)} color={VIO} soft size={52}>+20 per loop</Chip>
      <EqSplit x={100} y={420} parts={[[T`40 - 2 = 38`, L(2, 0.25)]]} />
      <EqSplit x={100} y={530} parts={[[T`38 = 9 \times 4 + 2`, L(2, 0.55)]]} />
      <EqSplit x={100} y={640} parts={[[T`9 \times 20`, L(3, 0.2)], [T`= 180`, L(3, 0.4)]]} />
      <EqSplit x={100} y={750} parts={[[T`14 + 180`, L(3, 0.6)], [T`= 194`, L(3, 0.85)]]} />
      <Tile x={880} y={450} w={190} h={140} fs={72} t={{ v: 194, p: '38th', at: L(4, 0.0) }} />
      <Hop x1={1085} x2={1170} y={535} text="+4" start={L(4, 0.35)} />
      <Tile x={1180} y={450} w={190} h={140} fs={72} t={{ v: 198, p: '39th', at: L(4, 0.35), val: L(4, 0.5) }} />
      <Hop x1={1385} x2={1470} y={535} text="+8" start={L(4, 0.75)} />
      <Tile x={1480} y={450} w={190} h={140} fs={72} t={{ v: end >= L(5) ? 206 : '?', p: '40th', at: L(4, 0.75), val: end, ghost: end < L(5), tone: end >= L(5) ? 'green' : 'norm' }} />
      <Confetti x={1575} y={560} start={end} seed={5} />
      <Chime start={L(5, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={960} y={150} start={L(0, 0.05)} end={L(1) + 400} size={72} weight={900}>Find the loop of units digits</Label>
      <Wheel cx={480} cy={520} digits={[2, 4, 8, 6]} starts={[L(0, 0.2), L(0, 0.28), L(0, 0.36), L(0, 0.44)]} end={L(1) + 400} />
      <Chip x={820} y={380} start={L(0, 0.55)} end={L(1) + 400} color={VIO} size={64}>+20 per loop</Chip>
      <Label x={1280} y={540} start={L(0, 0.8)} end={L(1) + 400} size={64} weight={800} color={GRN}>then jump by whole loops</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Spot the loop!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  loop: Loop,
  jump: Jump,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trail 3, 6, 12, 14, 18 then "?". No loop, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Will', 'It ', <span key="u" style={{ color: RED }}>Land?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      {[[3, 6], [12, 14], [18, '?']].map((row, r) => (
        <div key={r} style={{ display: 'flex', gap: 18 }}>
          {row.map((v, i) => (
            <div key={i} style={{ width: 200, height: 150, boxSizing: 'border-box', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, background: v === '?' ? '#fff' : NEU, color: v === '?' ? VIO : C.ink, border: `7px ${v === '?' ? 'dashed' : 'solid'} ${v === '?' ? VIO : BORDER}` }}>{v}</div>
          ))}
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
