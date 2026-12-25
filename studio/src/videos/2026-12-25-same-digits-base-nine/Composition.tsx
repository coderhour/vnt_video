import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-same-digits-base-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // base 10
const OK = C.green; // correct answer
const VIO = C.violet; // base 9 and base 8
const RED = C.red; // traps
const INK = C.ink;
const MUTE = C.muted;
const ORG = '#f59e0b'; // the gap

/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
type Part = [string | React.ReactNode, number];
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; beat?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, beat,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff', dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);



// ---------- building blocks ----------
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const Box: React.FC<{
  x: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; border?: string; fill?: string;
  size?: number; pulse?: number; dim?: number; dashed?: boolean; strike?: boolean; children?: React.ReactNode;
}> = ({ x, y, w = 150, h = 110, start, end = INF, color = INK, border = '#cfd4e2', fill = '#fff', size = 64, pulse = INF, dim = INF, dashed = false, strike = false, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const pl = 1 + 0.12 * Math.sin(Math.PI * clamp01((f - pulse) / 22));
  const d = f >= dim ? 1 - 0.7 * ease(f, dim, 10) : 1;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, whiteSpace: 'nowrap', background: fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${border}`, borderRadius: 22, color, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * d, transform: `scale(${pl}) translateY(${(1 - ease(f, start, 10)) * 10}px)`, textDecoration: strike ? 'line-through' : 'none', textDecorationThickness: 8 }}>
      {children}
    </div>
  );
};
const Hi: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = 'rgba(12,194,129,0.2)', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}>{children}</span>
  );
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string; end?: number }> = ({ x1, y1, x2, y2, start, color = MUTE, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number) => ex - 26 * Math.cos(a + d);
  const hy = (d: number) => ey - 26 * Math.sin(a + d);
  return (
    <Svg>
      <g stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={1 - ease(f, end - 7, 7)}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        <path d={`M${hx(0.5)} ${hy(0.5)} L${ex} ${ey} L${hx(-0.5)} ${hy(-0.5)}`} />
      </g>
    </Svg>
  );
};
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <Svg>
      <path d={`M${x1} ${y - 18} V${y} H${x1 + (x2 - x1) * p} ${p > 0.98 ? `V${y - 18}` : ''}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={1 - ease(f, end - 7, 7)} />
    </Svg>
  );
};
const Bar: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x1, top: y - 14, width: (x2 - x1) * ease(f, start, 20), height: 28, borderRadius: 14, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};

const AB = String.raw`\underline{a}\,\underline{b}\,\underline{c}`;
const ABC10 = T`${AB}_{10}`;
const ABC9 = T`${AB}_{9}`;

// ---------- question card, choices ----------
const CHS = ['180', '189', '198', '207', '216'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; lit?: [number, number][]; greenAt?: number; end?: number; gap?: number }> = ({
  x, y, w, size = 54, lit = [], greenAt = INF, end = INF, gap = 18,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let on = -1;
  for (const [s, i] of lit) if (f >= s) on = i;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: 1 - ease(f, end - 7, 7) }}>
      {CHS.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const red = i === on;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? OK : red ? '#fde8e8' : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: green ? '#fff' : red ? RED : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
          </div>
        );
      })}
    </div>
  );
};
type QM = { three?: number; digit?: number; a10?: number; a9?: number; minus?: number; le?: number; many?: number };
const QCard: React.FC<{ y?: number; h?: number; size?: number; tsize?: number; digit?: number; base?: number; lim?: number; m?: QM }> = ({ y = 140, h = 300, size = 54, tsize = 80, digit = 8, base = 9, lim = 60, m = {} }) => {
  const f = useCurrentFrame();
  const o = (v?: number) => (v === undefined ? INF : v);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, color: INK, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      <div>
        For <Hi on={o(m.many)} color="rgba(245,158,11,0.3)">how many</Hi> <Hi on={o(m.three)}>three-digit numbers</Hi> <Tex tex={AB} size={size + 8} /> with{' '}
        <Hi on={o(m.digit)}>every digit at most {digit}</Hi> is
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, whiteSpace: 'nowrap' }}>
        <Hi on={o(m.a10)} color="rgba(12,194,129,0.25)"><Tex tex={ABC10} size={tsize} /></Hi>
        <Hi on={o(m.minus)} color="rgba(245,158,11,0.35)"><Tex tex={T`-`} size={tsize} /></Hi>
        <Hi on={o(m.a9)} color="rgba(123,97,255,0.22)"><Tex tex={T`${AB}_{${base}}`} size={tsize} /></Hi>
        <Hi on={o(m.le)} color="rgba(245,158,11,0.3)"><Tex tex={T`\le ${lim}`} size={tsize} /></Hi>
        <span style={{ fontSize: tsize }}>?</span>
      </div>
    </div>
  );
};

// ---------- place table ----------
const COLS = [560, 900, 1240];
const Table: React.FC<{
  start?: number; end?: number; base?: string; r1?: string[]; r2: string[]; t1?: number[]; t2: number[]; gap?: string[]; tg?: number[];
  tiles: [number, string[]][]; cFade?: number; glow?: [number, number, number]; scale?: number;
}> = ({ start = 0, end = INF, base = '9', r1 = ['100', '10', '1'], r2, t1 = [6, 6, 6], t2, gap, tg, tiles, cFade = INF, glow, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let tx = tiles[0][1];
  for (const [s, v] of tiles) if (f >= s) tx = v;
  const letters = tx[0] === 'a';
  const g = glow ? ease(f, glow[1], 10) * (1 - ease(f, glow[2] - 7, 7)) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: '960px 90px', opacity: 1 - ease(f, end - 7, 7) }}>
      {glow && g > 0.02 && <div style={{ position: 'absolute', left: COLS[glow[0]] - 95, top: 90, width: 190, height: 660, borderRadius: 30, background: `rgba(245,158,11,${0.16 * g})`, border: `5px solid rgba(245,158,11,${g})` }} />}
      {tx.map((t, k) => (
        <Box key={k} x={COLS[k]} y={170} w={140} h={140} start={start} size={88} border={VIO} color={letters ? VIO : INK} dim={k === 2 ? cFade : INF}>{t}</Box>
      ))}
      <Label x={270} y={330} center start={t1[0] - 6} size={50} color={GRN}>base 10</Label>
      <Label x={270} y={470} center start={t2[0] - 6} size={50} color={VIO}>base {base}</Label>
      {r1.map((v, k) => <Box key={k} x={COLS[k]} y={360} start={t1[k]} color={GRN} border={GRN}>{v}</Box>)}
      {r2.map((v, k) => <Box key={k} x={COLS[k]} y={500} start={t2[k]} color={VIO} border={VIO}>{v}</Box>)}
      {gap && tg && <Label x={270} y={620} center start={Math.min(...tg) - 6} size={50} color={ORG}>gap</Label>}
      {gap && tg && gap.map((v, k) => <Box key={k} x={COLS[k]} y={650} start={tg[k]} color={ORG} border={ORG}>{v}</Box>)}
    </div>
  );
};

// ---------- gap grid ----------
const gx = (b: number) => 500 + 120 * b;
const GCell: React.FC<{ b: number; y: number; v: number; start: number; green?: number; red?: number; ring?: number; ringEnd?: number; end?: number }> = ({ b, y, v, start, green = INF, red = INF, ring = INF, ringEnd = INF, end = INF }) => {
  const f = useCurrentFrame();
  const col = f >= red ? RED : f >= green ? OK : INK;
  const bg = f >= red ? '#fde8e8' : f >= green ? '#e3f8ea' : '#fff';
  return (
    <Box x={gx(b)} y={y} w={110} h={100} start={start} end={end} size={48} color={col} fill={bg} border={f >= ring && f < ringEnd ? ORG : f >= red ? RED : f >= green ? OK : '#cfd4e2'} pulse={ring}>{v}</Box>
  );
};
const Header: React.FC<{ n: number; start: number; end?: number; y?: number }> = ({ n, start, end = INF, y = 160 }) => (
  <>
    {Array.from({ length: n }, (_, b) => <Label key={b} x={gx(b)} y={y} center start={start} end={end} size={48} color={MUTE}>{b}</Label>)}
    <Label x={300} y={y} center start={start} end={end} size={48} color={MUTE}>b →</Label>
  </>
);
const Tally: React.FC<{ y: number; start: number; v: number; end?: number }> = ({ y, start, v, end = INF }) => (
  <Chip x={1640} y={y - 36} center start={start} end={end} color={OK} size={54}>{v}</Chip>
);
const stag = (s: Scene, i: number, n: number, k: number, span = 0.55) => at(s, i) + 8 + Math.round((k * s.lines[i].frames * span) / n);

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const p = wf(scene, 0, 'can mean 100');
  const q = wf(scene, 0, 'or they can');
  const b = wf(scene, 1, 'base');
  return (
    <>
      {['1', '0', '0'].map((t, k) => (
        <Box key={k} x={760 + 200 * k} y={230} w={170} h={170} start={0} size={120} border={VIO}>{t}</Box>
      ))}
      <Arrow x1={800} y1={340} x2={640} y2={520} start={p} color={GRN} />
      <Arrow x1={1120} y1={340} x2={1280} y2={520} start={q} color={VIO} />
      <Box x={640} y={620} w={560} h={190} start={p + 8} size={64} border={GRN} pulse={b}><span style={{ color: GRN }}>base 10</span><span>100</span></Box>
      <Box x={1280} y={620} w={560} h={190} start={q + 8} size={64} border={VIO} pulse={b}><span style={{ color: VIO }}>base 9</span><span>81</span></Box>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const m: QM = {
    three: wf(scene, 1, 'three-digit'), digit: wf(scene, 1, 'every digit'),
    a10: wf(scene, 2, 'base 10'), a9: wf(scene, 2, 'base 9'), minus: wf(scene, 2, 'subtract'),
    le: wf(scene, 3, 'at most 60'), many: wf(scene, 3, 'how many'),
  };
  return (
    <>
      <QCard y={120} h={330} size={50} tsize={84} m={m} />
      <Chip x={60} y={500} start={6} color={VIO} soft size={46}>AMC 10-style number theory</Chip>
      <ChoiceRow x={60} y={620} w={1800} size={66} gap={26} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t1 = [wf(scene, 0, '100'), wf(scene, 0, '10,'), wf(scene, 0, 'and 1')];
  const t2 = [wf(scene, 1, '81'), wf(scene, 1, '9, and'), wf(scene, 1, 'and 1')];
  return (
    <>
      <Table end={L[2]} r2={['81', '9', '1']} t1={t1} t2={t2} tiles={[[0, ['a', 'b', 'c']]]} />
      <Label x={1480} y={450} start={wf(scene, 1, 'digits only')} end={L[2]} size={48} color={MUTE}>digits 0 to 8</Label>
      <Box x={COLS[0]} y={170} w={140} h={140} start={L[2]} size={88} border={VIO}>2</Box>
      <Box x={COLS[1]} y={170} w={140} h={140} start={L[2]} size={88} border={VIO}>5</Box>
      <Box x={COLS[2]} y={170} w={140} h={140} start={L[2]} size={88} border={VIO}>7</Box>
      <EqRow x={960} y={310} size={78} center color={GRN} parts={[[T`257_{10}=257`, wf(scene, 2, 'that\'s 257')]]} />
      <EqRow x={960} y={430} size={78} center color={VIO} parts={[[T`257_{9}=2\cdot81+5\cdot9+7\cdot1`, L[3] + 6]]} />
      <EqRow x={960} y={550} size={78} center color={VIO} parts={[[T`=162+45+7=214`, wf(scene, 3, 'that\'s 214')]]} />
      <EqRow x={640} y={690} size={78} center color={ORG} parts={[[T`257-214=43`, L[4] + 4]]} />
      <EqRow x={1280} y={690} size={78} center color={OK} parts={[[T`43\le60`, wf(scene, 4, 'at most 60')]]} />
      <Label x={1500} y={675} start={wf(scene, 4, 'counts')} size={80} weight={900} color={OK}>✓</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={100} h={240} size={50} tsize={72} />
    <ChoiceRow x={60} y={420} w={1290} size={54} gap={16} />
    <Countdown scene={scene} seconds={5} x={1590} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Gap1: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const cx = wf(scene, 1, 'cancels');
  const bx = wf(scene, 2, 'adds 1');
  const ax = wf(scene, 3, 'adds 19');
  return (
    // shifted down to clear the chapter pill
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(35px)' }}>
      <Table r2={['81', '9', '1']} t1={[L[0] + 8, L[0] + 14, L[0] + 20]} t2={[L[0] + 30, L[0] + 36, L[0] + 42]}
        gap={['19', '1', '0']} tg={[ax, bx, cx]} tiles={[[0, ['a', 'b', 'c']], [L[5], ['2', '5', '7']]]} cFade={cx} />
      {[[1, 2], [2, 3], [3, 4]].map(([col, nx], i) => (
        <Win key={i} from={L[nx - 1 + 0]} to={L[nx]}><div style={{ position: 'absolute', left: COLS[2 - i] - 95, top: 90, width: 190, height: 660, borderRadius: 30, background: 'rgba(245,158,11,0.14)', border: `5px solid ${ORG}` }} /></Win>
      ))}
      <Label x={COLS[0]} y={242} center start={8} size={48} color={MUTE}>first</Label>
      <Label x={COLS[1]} y={242} center start={8} size={48} color={MUTE}>middle</Label>
      <Label x={COLS[2]} y={242} center start={8} end={cx} size={48} color={MUTE}>last</Label>
      <Label x={COLS[2]} y={242} center start={cx} size={48} color={RED}>cancels</Label>
      <Win from={L[1]} to={L[2]}><EqRow x={1650} y={540} size={72} center parts={[[T`1-1=0`, cx]]} /></Win>
      <Win from={L[2]} to={L[3]}><EqRow x={1650} y={540} size={72} center parts={[[T`10-9=1`, bx]]} /></Win>
      <Win from={L[3]} to={L[4]}><EqRow x={1620} y={540} size={58} center parts={[[T`100-81=19`, ax]]} /></Win>
      <Win from={L[4]}><EqRow x={1640} y={540} size={60} center color={ORG} parts={[[T`\text{gap}=19a+b`, wf(scene, 4, 'so the gap')]]} /></Win>
      <Win from={L[5]}>
        <EqRow x={900} y={722} size={60} center parts={[[T`19\times2+5=38+5=43`, wf(scene, 5, 'test it')]]} />
        <Label x={1420} y={712} start={wf(scene, 5, 'it works')} size={70} weight={900} color={OK}>✓</Label>
      </Win>
    </div>
  );
};

const Cases1: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const Y = [300, 430, 560, 690];
  const a1 = (b: number) => stag(scene, 1, 9, b);
  const a2 = (b: number) => stag(scene, 3, 9, b);
  const r1 = wf(scene, 1, 'which is 27');
  const r2 = wf(scene, 3, '46');
  const g1 = wf(scene, 2, 'all nine');
  const g2 = wf(scene, 3, 'all nine');
  const s3 = wf(scene, 4, 'we start');
  const s5 = wf(scene, 5, 'so the middle');
  const red5 = wf(scene, 5, 'four choices');
  return (
    <>
      <EqRow x={960} y={40} size={64} center parts={[[T`19a+b\le60`, 4]]} />
      <Header n={9} start={4} />
      {/* a = 0 */}
      <Win from={L[0]} to={L[1] - 2}>
        <Label x={300} y={Y[0] - 30} center start={wf(scene, 0, 'can\'t be 0')} size={50} weight={900} color={RED}>a = 0</Label>
        <XMark x={gx(0)} y={Y[0]} r={50} start={wf(scene, 0, 'can\'t be 0') + 8} w={10} />
      </Win>
      <Label x={1640} y={160} center start={wf(scene, 0, 'first digit')} size={48} color={MUTE}>a = 1 to 8</Label>
      {/* labels */}
      {[1, 2, 3, 4].map((a, i) => <Label key={a} x={300} y={Y[i] - 30} center start={L[[1, 3, 4, 6][i]]} size={48} color={VIO}>a = {a}</Label>)}
      {/* row 1 */}
      {Array.from({ length: 9 }, (_, b) => <GCell key={b} b={b} y={Y[0]} v={19 + b} start={a1(b)} green={g1} ring={b === 8 ? r1 : INF} />)}
      <Tally y={Y[0]} start={g1 + 6} v={9} />
      {/* row 2 */}
      {Array.from({ length: 9 }, (_, b) => <GCell key={b} b={b} y={Y[1]} v={38 + b} start={a2(b)} green={g2} ring={b === 8 ? r2 : INF} />)}
      <Tally y={Y[1]} start={g2 + 6} v={9} />
      {/* row 3 */}
      <GCell b={0} y={Y[2]} v={57} start={s3} green={L[5]} />
      {[1, 2, 3].map((b) => <GCell key={b} b={b} y={Y[2]} v={57 + b} start={s5 + (b - 1) * 14} green={s5 + (b - 1) * 14 + 10} />)}
      {[4, 5, 6, 7, 8].map((b) => <GCell key={b} b={b} y={Y[2]} v={57 + b} start={red5 + (b - 4) * 6} red={red5 + (b - 4) * 6 + 4} />)}
      <Tally y={Y[2]} start={red5 + 40} v={4} />
      {/* row 4 */}
      <GCell b={0} y={Y[3]} v={76} start={L[6] + 6} red={wf(scene, 6, 'too big')} />
      <Label x={gx(1) + 30} y={Y[3] - 30} start={wf(scene, 6, 'too big')} size={56} color={MUTE}>…</Label>
      <Label x={1200} y={Y[3] - 30} start={wf(scene, 6, 'larger')} size={48} color={RED}><span style={{ textDecoration: 'line-through', textDecorationThickness: 5 }}>a = 5, 6, 7, 8</span></Label>
      {/* equations */}
      <Win from={L[1]} to={L[2] + 40}><EqRow x={960} y={660} size={60} center parts={[[T`19+8=27`, wf(scene, 1, 'biggest gap')]]} /></Win>
      <Win from={L[3]} to={L[4]}><EqRow x={960} y={660} size={60} center parts={[[T`38+8=46`, wf(scene, 3, 'biggest gap')]]} /></Win>
      <Win from={L[4]} to={L[5]}><EqRow x={960} y={660} size={60} center parts={[[T`19\times3=57`, s3]]} /></Win>
      <Win from={L[5]} to={L[6]}><EqRow x={960} y={660} size={60} center parts={[[T`57+b\le60`, s5]]} /></Win>
    </>
  );
};

const Count1: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const endC = lineEnd(scene, 2);
  return (
    <>
      <Win to={L[2] - 2}>
        <EqRow x={960} y={140} size={120} center parts={[[T`9`, wf(scene, 0, '9 +')], [T`+9`, wf(scene, 0, '9 + 4')], [T`+4`, wf(scene, 0, '4 is')], [T`=22`, wf(scene, 0, 'is 22')]]} lastColor={OK} />
        <Label x={960} y={320} center start={wf(scene, 0, 'pairs')} size={56} weight={800} color={MUTE}>22 pairs (a, b)</Label>
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <Box x={330} y={600} w={150} h={150} start={L[1] + 4} size={88} border={VIO}>c</Box>
        {Array.from({ length: 9 }, (_, i) => <Box key={i} x={560 + 112 * i} y={600} w={96} h={110} start={wf(scene, 1, '0 to 8') + i * 4} size={56} color={VIO} border={VIO}>{i}</Box>)}
        <Label x={1640} y={570} center start={wf(scene, 1, 'nine choices')} size={54} weight={900} color={VIO}>9 choices</Label>
      </Win>
      <Win from={L[2]}>
        <EqRow x={760} y={260} size={150} center beat={endC} lastColor={OK} parts={[[T`22\times9`, L[2] + 6], [T`=198`, wf(scene, 2, 'is 198')]]} />
        <Answer x={1560} y={380} value="C" start={endC} chime={CHIME} />
        <Confetti x={1560} y={380} start={endC} seed={5} />
        <Label x={760} y={450} center start={wf(scene, 2, 'is 198')} size={52} weight={800} color={MUTE}>pairs × choices for c</Label>
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const TX = (i: number) => 270 + 150 * i;
const Line2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const items = ['100', '101', '102', '…', '108', '110', '…', '338', '340', '…', '888'];
  const tags: Record<number, string> = { 0: '19', 1: '19', 2: '19', 4: '19', 5: '20' };
  const s3 = wf(scene, 3, '338');
  return (
    <>
      {items.map((t, i) => (
        <Box key={i} x={TX(i)} y={230} w={134} h={100} start={L[0] + 6 + i * 6} size={50} color={t === '…' ? MUTE : INK} border={i === 8 && scene.lines[4] ? '#cfd4e2' : '#cfd4e2'}
          >{t}</Box>
      ))}
      {Object.entries(tags).map(([i, t]) => (
        <Label key={i} x={TX(+i)} y={286} center start={L[1] + 6 + +i * 5} size={48} weight={900} color={ORG}>{t}</Label>
      ))}
      <Label x={135} y={286} center start={L[1] + 6} size={48} weight={900} color={ORG}>gap</Label>
      <Bar x1={TX(0) - 67} x2={TX(7) + 67} y={400} start={s3 - 10} color={OK} />
      <Label x={TX(7)} y={286} center start={s3} size={48} weight={900} color={OK}>60</Label>
      <Win from={L[2]} to={L[3] - 2}>
        <Box x={560} y={540} w={230} h={110} start={L[2] + 4} size={70}>188</Box>
        <Box x={1360} y={540} w={230} h={110} start={L[2] + 4} size={70}>200</Box>
        <Label x={560} y={608} center start={L[2] + 8} size={48} weight={900} color={ORG}>gap 27</Label>
        <Label x={1360} y={608} center start={wf(scene, 2, 'we gain')} size={48} weight={900} color={ORG}>gap 38</Label>
        <Arrow x1={700} y1={540} x2={1220} y2={540} start={L[2] + 10} color={MUTE} />
        <Chip x={960} y={430} center start={wf(scene, 2, 'we gain')} color={OK} size={48}>+19 first digit</Chip>
        <Chip x={960} y={565} center start={wf(scene, 2, 'lose')} color={RED} size={48}>−8 middle digit</Chip>
        <EqRow x={960} y={690} size={64} center color={ORG} parts={[[T`+19-8=+11`, wf(scene, 2, 'at most 8')]]} />
      </Win>
      <Win from={L[4]}>
        <Box x={560} y={540} w={230} h={110} start={L[4] + 4} size={70} border={OK} color={OK}>338</Box>
        <Box x={960} y={540} w={230} h={110} start={wf(scene, 4, 'digit 9')} size={70} dashed strike color={MUTE}>339</Box>
        <Box x={1360} y={540} w={230} h={110} start={wf(scene, 4, 'comes 340')} size={70} border={RED} color={RED} fill="#fde8e8">340</Box>
        <Label x={560} y={608} center start={L[4] + 8} size={48} weight={900} color={OK}>gap 60</Label>
        <Label x={960} y={608} center start={wf(scene, 4, 'digit 9') + 6} size={48} weight={900} color={MUTE}>uses a 9</Label>
        <Label x={1360} y={608} center start={wf(scene, 4, 'fails')} size={48} weight={900} color={RED}>gap 61</Label>
        <Arrow x1={700} y1={540} x2={820} y2={540} start={L[4] + 10} color={MUTE} />
        <Arrow x1={1100} y1={540} x2={1220} y2={540} start={wf(scene, 4, 'comes 340')} color={MUTE} />
      </Win>
    </>
  );
};

const toB9 = (k: number) => k.toString(9);
const Count2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const endA = lineEnd(scene, 4);
  const S = [250, 480, 710, 940, 1170, 1400, 1650];
  const rowItems = ['0', '…', '88', '100', '…', '338', '340'];
  const k = Math.min(30, Math.max(0, Math.floor((f - L[0] - 20) / 5)));
  const slide = ease(f, wf(scene, 3, 'take them'), 22);
  return (
    <>
      <Win to={L[1] - 2}>
        <Box x={960} y={330} w={340} h={220} start={6} size={150} color={VIO} border={VIO}>{toB9(k)}</Box>
        <Label x={960} y={520} center start={wf(scene, 0, 'counting')} size={56} weight={800} color={MUTE}>no digit 9, ever</Label>
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        {['0', '1', '2', '3', '4', '5', '6', '7', '8', '10'].map((t, i) => (
          <div key={i}>
            <Box x={330 + 140 * i} y={280} w={112} h={100} start={L[1] + 4 + i * 5} size={56}>{t}</Box>
            <Label x={330 + 140 * i} y={345} center start={L[1] + 10 + i * 5} size={48} weight={900} color={VIO}>{i}</Label>
          </div>
        ))}
        <Brace x1={270} x2={1510} y={440} start={wf(scene, 1, 'how many')} />
        <Label x={890} y={460} center start={wf(scene, 1, 'how many')} size={50} weight={900} color={VIO}>9 numbers before 10</Label>
        <EqRow x={960} y={600} size={80} center color={VIO} parts={[[T`10_{9}=9`, wf(scene, 1, 'starting')]]} />
      </Win>
      <Win from={L[2]}>
        {rowItems.map((t, i) => (
          <Box key={i} x={S[i]} y={380} w={140} h={90} start={L[2] + 4 + i * 4} size={52} color={t === '…' ? MUTE : INK} border={t === '340' ? RED : '#cfd4e2'}>{t}</Box>
        ))}
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <EqRow x={960} y={140} size={64} center color={VIO} parts={[[T`340_{9}=3\cdot81+4\cdot9`, L[2] + 8], [T`=243+36=279`, wf(scene, 2, 'so 279')]]} />
      </Win>
      <Win from={L[2]} to={L[4]}>
        <Brace x1={S[0] - 70} x2={S[5] + 70} y={520} start={wf(scene, 2, 'so 279')} />
        <Label x={825} y={540} center start={wf(scene, 2, 'so 279')} size={52} weight={900} color={VIO}>279 numbers</Label>
      </Win>
      <Win from={L[3]} to={L[4] - 2}>
        <EqRow x={960} y={140} size={72} center color={VIO} parts={[[T`100_{9}=81`, wf(scene, 3, '81')]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${slide * 90}px)`, opacity: 1 - 0.6 * slide }}>
          <Brace x1={S[0] - 70} x2={S[2] + 70} y={620} start={wf(scene, 3, '81 of')} color={slide > 0.05 ? MUTE : VIO} />
          <Label x={480} y={640} center start={wf(scene, 3, '81 of')} size={52} weight={900} color={slide > 0.05 ? MUTE : VIO}>81 numbers</Label>
        </div>
      </Win>
      <Win from={L[4]}>
        <EqRow x={960} y={140} size={80} center lastColor={OK} parts={[[T`279-81`, L[4] + 6], [T`=198`, wf(scene, 4, '198')]]} />
        <Bar x1={S[3] - 70} x2={S[5] + 70} y={520} start={L[4] + 6} color={OK} />
        <Label x={1170} y={550} center start={wf(scene, 4, '198')} size={52} weight={900} color={OK}>198 numbers ✓</Label>
        <Chime start={endA} />
      </Win>
      <Win from={L[5]}>
        <Chip x={1170} y={650} center start={wf(scene, 5, 'unbroken')} color={OK} size={52}>one unbroken run</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const lit: [number, number][] = [[L[1], 1], [L[3], 0], [L[4], 3], [L[5], 4]];
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <ChoiceRow x={60} y={120} w={1800} size={50} lit={lit} gap={20} />
      <Header n={6} start={L[0] + 6} y={335} />
      <Label x={300} y={420} center start={L[0] + 6} size={48} color={VIO}>a = 3</Label>
      {[0, 1, 2, 3, 4, 5].map((b) => (
        <GCell key={b} b={b} y={450} v={57 + b} start={L[0] + 6 + b * 5} red={b === 4 ? L[4] + 8 : b === 5 ? L[5] + 8 : INF} ring={b === 3 ? w(2, 'exactly') : INF} ringEnd={L[3]} />
      ))}
      <Label x={500} y={265} center start={w(3, 'be 0')} end={L[4]} size={48} weight={800} color={OK}>0 is allowed</Label>
      <Label x={960} y={705} center start={L[0] + 14} size={50} color={MUTE}>rows a = 1, 2: 18 pairs</Label>
      <Win from={L[1]} to={L[3]}>
        <Brace x1={gx(0) - 55} x2={gx(2) + 55} y={540} start={L[1] + 6} />
        <EqRow x={960} y={580} size={76} center color={VIO} parts={[[T`(18+3)\times9=189`, w(1, 'stopped')]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqRow x={1520} y={420} size={64} center color={OK} parts={[[T`60\le60`, w(2, 'exactly')]]} />
        <Label x={1740} y={410} start={w(2, 'includes')} size={64} weight={900} color={OK}>✓</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Brace x1={gx(1) - 55} x2={gx(2) + 55} y={540} start={L[3] + 6} />
        <EqRow x={960} y={580} size={76} center color={VIO} parts={[[T`(18+2)\times9=180`, w(3, 'forgot')]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Brace x1={gx(0) - 55} x2={gx(4) + 55} y={540} start={L[4] + 6} />
        <EqRow x={960} y={580} size={76} center color={VIO} parts={[[T`(18+5)\times9=207`, w(4, 'let 4')]]} />
        <EqRow x={1520} y={420} size={64} center color={RED} parts={[[T`61>60`, w(4, 'gap is 61')]]} />
      </Win>
      <Win from={L[5]}>
        <Brace x1={gx(0) - 55} x2={gx(5) + 55} y={540} start={L[5] + 6} />
        <EqRow x={960} y={580} size={76} center color={VIO} parts={[[T`(18+6)\times9=216`, w(5, 'let 5')]]} />
        <EqRow x={1520} y={420} size={64} center color={RED} parts={[[T`62>60`, w(5, 'gap is 62')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <QCard y={200} h={330} size={50} tsize={84} digit={7} base={8} lim={80} m={{ digit: wf(scene, 0, 'every digit'), a9: wf(scene, 0, 'base 8'), le: wf(scene, 1, 'at most 80') }} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={100} h={240} size={50} tsize={72} digit={7} base={8} lim={80} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const Y = [300, 430, 560];
  const endV = lineEnd(scene, 5);
  const s2 = (b: number) => stag(scene, 2, 8, b);
  const s3 = (b: number) => stag(scene, 3, 8, b, 0.5);
  const g2 = wf(scene, 2, 'all eight');
  const g3 = wf(scene, 3, 'we can add');
  return (
    <>
      <Table end={L[2] - 2} base="8" r2={['64', '8', '1']} t1={[L[0] + 6, L[0] + 6, L[0] + 6]}
        t2={[wf(scene, 0, '64'), wf(scene, 0, '8, and'), wf(scene, 0, 'and 1')]} gap={['36', '2', '0']}
        tg={[wf(scene, 1, '36'), wf(scene, 1, 'plus 2'), wf(scene, 1, 'middle')]} tiles={[[0, ['a', 'b', 'c']]]} />
      <Win from={L[1]} to={L[2] - 2}><EqRow x={1640} y={540} size={54} center color={ORG} parts={[[T`\text{gap}=36a+2b`, L[1] + 6]]} /></Win>
      <Win from={L[2]} to={L[5] - 2}>
        <EqRow x={960} y={40} size={64} center parts={[[T`36a+2b\le80`, L[2] + 4]]} />
        <Header n={8} start={L[2] + 4} />
        {[1, 2, 3].map((a, i) => <Label key={a} x={300} y={Y[i] - 30} center start={L[[2, 3, 4][i]]} size={48} color={VIO}>a = {a}</Label>)}
        {Array.from({ length: 8 }, (_, b) => <GCell key={b} b={b} y={Y[0]} v={36 + 2 * b} start={s2(b)} green={g2} ring={b === 7 ? wf(scene, 2, '50') : INF} />)}
        <Tally y={Y[0]} start={g2 + 6} v={8} />
        {Array.from({ length: 8 }, (_, b) => <GCell key={b} b={b} y={Y[1]} v={72 + 2 * b} start={s3(b)} green={b <= 4 ? g3 : INF} red={b > 4 ? g3 + 8 + (b - 5) * 5 : INF} />)}
        <Tally y={Y[1]} start={wf(scene, 3, 'to 4')} v={5} />
        <GCell b={0} y={Y[2]} v={108} start={L[4] + 6} red={wf(scene, 4, 'too big')} />
        <Win from={L[2]} to={L[3]}><EqRow x={960} y={660} size={60} center parts={[[T`36+14=50`, wf(scene, 2, 'biggest')]]} /></Win>
        <Win from={L[3]} to={L[4]}><EqRow x={960} y={660} size={60} center parts={[[T`72+2b\le80`, g3]]} /></Win>
      </Win>
      <Win from={L[5]}>
        <EqRow x={760} y={250} size={110} center parts={[[T`8+5=13`, L[5] + 6]]} />
        <EqRow x={760} y={450} size={130} center beat={endV} lastColor={OK} parts={[[T`13\times8`, wf(scene, 5, 'times 8')], [T`=104`, wf(scene, 5, "that's 104")]]} />
        <Answer x={1560} y={400} value="104" start={endV} chime={CHIME} />
        <Confetti x={1560} y={400} start={endV} seed={7} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  return (
    <>
      <Win to={L[1] - 2}>
        <Table r2={['81', '9', '1']} t1={[6, 8, 10]} t2={[14, 16, 18]} gap={['19', '1', '0']} tg={[24, 26, 28]} tiles={[[0, ['a', 'b', 'c']]]} scale={0.9} />
      </Win>
      <Win from={L[1]} to={L[2] + 4}>
        <Label x={760} y={250} center start={L[1] + 6} size={150} weight={900} color={OK}>22</Label>
        <Label x={1170} y={250} center start={wf(scene, 1, 'multiply')} size={150} weight={900} color={VIO}>× 9</Label>
        <Label x={760} y={470} center start={L[1] + 12} size={52} weight={800} color={MUTE}>pairs (a, b)</Label>
        <Label x={1170} y={470} center start={wf(scene, 1, 'free digit')} size={52} weight={800} color={MUTE}>choices for c</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gap': Gap1,
  'sol1-cases': Cases1,
  'sol1-count': Count1,
  'sol2-line': Line2,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: three digits read two ways, no values.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['100 =', <span key="t" style={{ color: RED }}>81?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: 640 }}>
      <div style={{ display: 'flex', gap: 22 }}>
        {['1', '0', '0'].map((t, i) => (
          <div key={i} style={{ width: 150, height: 150, borderRadius: 26, border: `7px solid ${VIO}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900 }}>{t}</div>
        ))}
      </div>
      <svg width={560} height={120} viewBox="0 0 560 120">
        <g stroke={MUTE} strokeWidth={10} strokeLinecap="round" fill="none">
          <path d="M240 8 L130 100 M150 62 L128 102 L170 98" />
          <path d="M320 8 L430 100 M410 98 L432 102 L410 62" />
        </g>
      </svg>
      <div style={{ display: 'flex', gap: 28 }}>
        {[['base 10', GRN], ['base 9', VIO]].map(([t, c]) => (
          <div key={t} style={{ width: 290, height: 190, borderRadius: 28, background: '#fff', border: `8px solid ${c}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 50, fontWeight: 900, color: c }}>{t}</div>
            <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1 }}>?</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
