import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fifteen-apart-lcm-180';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;

/** Frame inside line i of a scene (t = fraction of the line). */
const q = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const okc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc2 = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const G_ = T`\textcolor{#0cc281}{g}`;
const X_ = vc('x');
const Y_ = vc('y');

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * dim }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={/^\s*(\+|-|=|<|>|\\times|\\Rightarrow)/.test(t) && !/^-\d/.test(t) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- factor tiles, hop arcs ----------
const TW = 120, TH = 96;
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; label: React.ReactNode; start: number; color?: string; lit?: number; size?: number; fill?: string }> = ({
  x, y, w = TW, h = TH, label, start, color = '#a3b6d6', lit = INF, size = 56, fill = '#fff',
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  const on = f >= lit;
  const b = on ? pop(f, lit) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: on ? 'rgba(123,97,255,0.12)' : fill, border: `6px solid ${on ? VIO : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 6), transform: `scale(${Math.min(1.15, p) * Math.min(1.1, b)})` }}>
      {label}
    </div>
  );
};

/** Hop arc from (x1,y1) to (x2,y2); same-row arcs bulge up (or down), cross-row ones bend gently. */
const Hop: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; lift?: number; down?: boolean; label?: string; color?: string; size?: number; dx?: number }> = ({
  x1, y1, x2, y2, start, end = INF, lift = 70, down = false, label, color = VIO, size = 48, dx = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 22);
  const same = Math.abs(y1 - y2) < 4;
  const cy = same ? y1 + (down ? 2 : -2) * lift : (y1 + y2) / 2;
  const cx = (x1 + x2) / 2 + (same ? 0 : dx);
  const mx = 0.25 * x1 + 0.5 * cx + 0.25 * x2, my = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
        <path d={`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <circle cx={x2} cy={y2} r={9} fill={color} opacity={p > 0.95 ? 1 : 0} />
      </svg>
      {label && <Label x={mx} y={my + (same ? (down ? 8 : -size - 12) : -size / 2)} start={start + 12} size={size} weight={900} color={color}>{same ? label : <span style={{ background: C.bg, padding: '0 10px', borderRadius: 12 }}>{label}</span>}</Label>}
    </>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two positive integers {mk(m1, <>differ by <Tex tex="15" size={sz} /></>)}, and {mk(m2, 'their least common multiple')} is <Tex tex="180" size={sz} />. <span style={{ whiteSpace: 'nowrap' }}>What is their {mk(m3, 'sum')}?</span>
    </div>
  );
};
const CHOICES = ['75', '90', '105', '165', '195'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {'ABCDE'[i]}  {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes: intro / question / asked / pause ----------
const Intro: SceneComponent = () => (
  <>
    <Tile x={600} y={380} w={240} h={240} size={150} label="?" start={0} />
    <Tile x={1080} y={380} w={240} h={240} size={150} label="?" start={0} />
    <Hop x1={720} y1={370} x2={1200} y2={370} start={80} lift={95} label="15 apart" size={72} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((i) => q(scene, 3, 0.08 + 0.17 * i));
  return (
    <>
      <QCard x={100} y={170} w={1720} sz={62} m1={q(scene, 1, 0.45)} m2={q(scene, 2, 0.05)} m3={q(scene, 2, 0.8)} />
      <ChoiceRow x={110} y={560} size={70} start={4} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Chip x={100} y={170} start={q(scene, 0, 0.05)} color={VIO} size={56}>LCM = smallest positive number both go into</Chip>
    <Chip x={100} y={400} start={q(scene, 1, 0.1)} color={GRN} size={64} soft>15 apart</Chip>
    <Chip x={560} y={400} start={q(scene, 1, 0.5)} color={VIO} size={64} soft>LCM 180</Chip>
    <Chip x={1040} y={400} start={q(scene, 1, 0.8)} color={OK} size={64}>sum = ?</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1280} sz={48} />
    <ChoiceRow x={60} y={470} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list the factors ----------
const F180 = [1, 2, 3, 4, 5, 6, 9, 10, 12, 15, 18, 20, 30, 36, 45, 60, 90, 180];
const bx = (i: number) => 70 + i * 148;
const tpos = (n: number) => { const i = F180.indexOf(n); return i < 12 ? { x: bx(i), y: 300 } : { x: bx(i - 12), y: 480 }; };
const PAIRS1: [number, number][] = [[3, 18], [5, 20], [15, 30], [30, 45], [45, 60]];
const hopPts = (a: number, b: number) => {
  const A = tpos(a), B = tpos(b);
  if (A.y === B.y) return A.y === 300 ? { x1: A.x + 60, y1: 300, x2: B.x + 60, y2: 300, down: false } : { x1: A.x + 60, y1: 576, x2: B.x + 60, y2: 576, down: true };
  return { x1: A.x + 60, y1: A.y + TH, x2: B.x + 60, y2: B.y, down: false };
};

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (n: number) => { const k = PAIRS1.findIndex((p) => p.includes(n)); return k < 0 ? INF : q(scene, 4, 0.08 + 0.16 * k + 0.1); };
  const scan = q(scene, 3, 0.05), scanEnd = q(scene, 3, 0.55);
  const k = Math.min(17, Math.floor(((f - scan) / Math.max(1, scanEnd - scan)) * 18));
  return (
    <>
      <Label x={70} y={160} center={false} size={60} weight={900} start={q(scene, 0, 0.6)}>factors of <Tex tex="180" size={60} /></Label>
      {F180.map((n, i) => {
        const p = tpos(n);
        const st = i < 12 ? q(scene, 1, 0.04 + (0.9 * i) / 12) : q(scene, 2, 0.04 + (0.9 * (i - 12)) / 6);
        return <Tile key={n} x={p.x} y={p.y} label={n} start={st} lit={lit(n)} />;
      })}
      {f >= scan && f < scanEnd && (
        <>
          <div style={{ position: 'absolute', left: tpos(F180[k]).x - 6, top: tpos(F180[k]).y - 6, width: TW + 12, height: TH + 12, borderRadius: 22, border: `7px solid ${VIO}`, boxSizing: 'border-box' }} />
          <Chip x={1420} y={150} start={scan} end={scanEnd} color={VIO} size={56}>+ 15 ?</Chip>
        </>
      )}
      {PAIRS1.map(([a, b], i) => {
        const h = hopPts(a, b);
        const st = q(scene, 4, 0.08 + 0.16 * i);
        return <Hop key={a} {...h} start={st} lift={70} dx={i === 2 ? 120 : 0} label="+15" size={44} />;
      })}
      {PAIRS1.map(([a, b], i) => (
        <Chip key={a} x={110 + i * 340} y={700} start={q(scene, 4, 0.08 + 0.16 * i + 0.1)} color={VIO} soft size={52}>{a} &amp; {b}</Chip>
      ))}
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [100, 230, 360, 490, 620].map((y) => y + 120);
  const lcm: [number, number][] = [[18, q(scene, 0, 0.8)], [20, q(scene, 1, 0.4)], [30, q(scene, 1, 0.9)], [90, q(scene, 2, 0.5)], [180, q(scene, 4, 0.7)]];
  const crossAt = q(scene, 2, 0.95);
  const win = q(scene, 4, 0.05);
  const end = lineEnd(scene, 5);
  return (
    <>
      <Label x={110} y={130} center={false} size={50} weight={800} color={C.muted} start={0}>pair</Label>
      <Label x={560} y={130} center={false} size={50} weight={800} color={C.muted} start={0}>LCM</Label>
      {PAIRS1.map(([a, b], i) => {
        const w = f >= win && i === 4;
        return (
          <div key={a}>
            {w && <div style={{ position: 'absolute', left: 90, top: rows[i] - 14, width: 940, height: 100, borderRadius: 24, background: 'rgba(33,196,93,0.16)', border: `5px solid ${OK}`, opacity: ease(f, win, 8), boxSizing: 'border-box' }} />}
            <Label x={110} y={rows[i]} center={false} size={64} weight={900} start={0} color={w ? OK : C.ink}>{a}, {b}</Label>
            <Label x={560} y={rows[i]} center={false} size={64} weight={900} start={lcm[i][1]} color={i === 4 ? OK : C.ink}>{lcm[i][0]}</Label>
            {i < 4 && <Label x={800} y={rows[i]} center={false} size={64} weight={900} color={RED} start={crossAt + i * 4}>✗</Label>}
          </div>
        );
      })}
      <Label x={1080} y={180} center={false} size={50} weight={800} color={C.muted} start={q(scene, 3, 0.35)}>count by 60s</Label>
      {[60, 120].map((m, i) => (
        <div key={m}>
          <Tile x={1080 + i * 250} y={270} w={210} label={m} start={q(scene, 3, 0.45 + 0.35 * i)} />
          <Label x={1185 + i * 250} y={390} size={56} weight={900} color={RED} start={q(scene, 3, 0.55 + 0.35 * i)}>45 ✗</Label>
        </div>
      ))}
      <Tile x={1580} y={270} w={210} label={180} start={q(scene, 4, 0.4)} color={OK} fill="rgba(33,196,93,0.16)" />
      <Label x={1685} y={390} size={56} weight={900} color={OK} start={q(scene, 4, 0.5)}>45 ✓</Label>
      <EqSplit x={1080} y={560} size={84} parts={[[T`45 + 60 =`, q(scene, 5, 0.02)], [okc('105'), q(scene, 5, 0.12)]]} />
      <Chip x={1080} y={690} start={q(scene, 5, 0.2)} color={OK} size={60}>C ✓</Chip>
      <Confetti x={1600} y={760} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the GCF ----------
const TRow: React.FC<{ y: number; g: string; gap: string; xy: string; t: [number, number, number]; cells: [string, string, boolean, number][]; out?: string; outAt?: number }> = ({ y, g, gap, xy, t, cells, out, outAt = INF }) => (
  <>
    <Label x={110} y={y} center={false} size={60} weight={900} color={GRN} start={t[0]}>{g}</Label>
    <Label x={290} y={y} center={false} size={60} weight={900} start={t[1]}>{gap}</Label>
    <Label x={500} y={y} center={false} size={60} weight={900} color={VIO} start={t[2]}>{xy}</Label>
    {cells.map(([tex, gp, ok, st], i) => (
      <EqSplit key={i} x={(cells.length > 2 ? 700 : 760) + i * (cells.length > 2 ? 380 : 470)} y={y} size={52} parts={[[tex, st], [<span key="g">{gp}</span>, st + 8], [<span key="m" style={{ color: ok ? OK : RED }}>{ok ? '✓' : '✗'}</span>, st + 18]]} />
    ))}
    {out && <Label x={1260} y={y} center={false} size={60} weight={900} color={OK} start={outAt}>{out}</Label>}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => q(scene, i, t);
  const k = ease(f, L(6, 0.15), 150);
  const lw = 340 - 200 * k, rw = 340 + 200 * k;
  const hd = (x: number, c: React.ReactNode) => <Label x={x} y={120} center={false} size={50} weight={800} color={C.muted} start={L(5, 0)}>{c}</Label>;
  return (
    <>
      <Win from={0} to={L(5, 0)}>
        <Chip x={100} y={130} start={L(0, 0.55)} color={GRN} size={60}>GCF = <Tex tex="g" size={60} color="#fff" /></Chip>
        <Tile x={560} y={118} w={240} h={110} label={<Tex tex={T`${G_} \cdot ${X_}`} size={60} />} start={L(1, 0.4)} size={60} />
        <Tile x={840} y={118} w={240} h={110} label={<Tex tex={T`${G_} \cdot ${Y_}`} size={60} />} start={L(1, 0.7)} size={60} />
        <Label x={1130} y={136} center={false} size={60} weight={900} color={VIO} start={L(1, 0.9)}>
          <Tex tex={T`${X_} < ${Y_}`} size={60} />
        </Label>
        <EqSplit x={100} y={290} size={68} parts={[[T`${G_} \cdot (${Y_} - ${X_}) = 15`, L(2, 0.3)]]} />
        {[1, 3, 5, 15].map((n, i) => (
          <Chip key={n} x={100 + i * 270} y={400} start={L(2, 0.68 + 0.09 * i)} color={GRN} soft size={56}>
            <Tex tex={`g = ${n}`} size={56} />
          </Chip>
        ))}
        <EqSplit x={100} y={540} size={68} parts={[[T`${G_} \cdot ${X_} \cdot ${Y_} = 180`, L(3, 0.45)]]} />
        <EqSplit x={1000} y={290} size={64} parts={[[T`\text{gap} = 15 \div ${G_}`, L(4, 0.3)]]} />
        <EqSplit x={1000} y={540} size={64} parts={[[T`${X_}${Y_} = 180 \div ${G_}`, L(4, 0.7)]]} />
      </Win>
      <Win from={L(5, 0)} to={INF}>
        {hd(110, <Tex tex="g" size={50} />)}
        {hd(290, 'gap')}
        {hd(500, <Tex tex="xy" size={50} />)}
        {hd(760, 'splits of xy')}
        <TRow y={210} g="15" gap="1" xy="12" t={[L(5, 0.12), L(5, 0.3), L(5, 0.5)]} cells={[[T`3 \cdot 4`, 'gap 1', true, L(5, 0.7)]]} out="45, 60" outAt={L(5, 0.9)} />
        <TRow y={400} g="5" gap="3" xy="36" t={[L(7, 0.1), L(7, 0.25), L(7, 0.4)]} cells={[[T`6 \cdot 6`, 'gap 0', false, L(7, 0.6)], [T`4 \cdot 9`, 'gap 5', false, L(7, 0.85)]]} />
        <TRow y={540} g="3" gap="5" xy="60" t={[L(8, 0.1), L(8, 0.25), L(8, 0.4)]} cells={[[T`6 \cdot 10`, 'gap 4', false, L(8, 0.6)], [T`5 \cdot 12`, 'gap 7', false, L(8, 0.85)]]} />
        <TRow y={680} g="1" gap="15" xy="180" t={[L(9, 0.08), L(9, 0.2), L(9, 0.33)]} cells={[[T`12 \cdot 15`, 'gap 3', false, L(9, 0.4)], [T`9 \cdot 20`, 'gap 11', false, L(9, 0.62)], [T`6 \cdot 30`, 'gap 24', false, L(9, 0.84)]]} />
        <Win from={L(6, 0)} to={L(7, 0)}>
          <div style={{ position: 'absolute', left: 150, top: 300, width: lw, height: 44, borderRadius: 22, background: VIO }} />
          <div style={{ position: 'absolute', left: 150, top: 380, width: rw, height: 44, borderRadius: 22, background: GRN }} />
          <div style={{ position: 'absolute', left: 150 + lw, top: 352, width: rw - lw, height: 8, background: RED, borderRadius: 4, opacity: ease(f, L(6, 0.3), 10) }} />
          <Label x={150 + rw + 40} y={338} center={false} size={56} color={RED} weight={900} start={L(6, 0.4)}>the gap grows</Label>
        </Win>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ y: number; start: number; a: React.ReactNode; aAt: number; b: React.ReactNode; bAt: number }> = ({ y, start, a, aAt, b, bAt }) => (
  <>
    <Card x={100} y={y} w={1720} h={160} start={start} />
    <EqSplit x={150} y={y + 40} size={60} parts={[[a as string, aAt]]} />
    <EqSplit x={1000} y={y + 40} size={60} parts={[[b as string, bAt]]} color={RED} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => q(scene, i, t);
  return (
    <>
      <TCard y={130} start={L(0, 0.02)} a={T`\text{A}:\ 30 + 45 = 75`} aAt={L(0, 0.2)} b={T`\text{LCM} = 90`} bAt={L(0, 0.7)} />
      <TCard y={310} start={L(1, 0.02)} a={T`\text{B}:\ \text{sum} = 2 \cdot \text{small} + 15`} aAt={L(1, 0.3)} b={T`\text{always odd}`} bAt={L(1, 0.75)} />
      <TCard y={490} start={L(2, 0.02)} a={T`\text{D}:\ 180 - 15 = 165`} aAt={L(2, 0.35)} b={T`\text{LCM} - \text{GCF}`} bAt={L(2, 0.6)} />
      <TCard y={670} start={L(3, 0.02)} a={T`\text{E}:\ 180 + 15 = 195`} aAt={L(3, 0.2)} b={T`\text{LCM} + \text{GCF}`} bAt={L(3, 0.4)} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 250, width: 1220, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 62, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two positive integers differ by <Tex tex="20" size={62} />. Their LCM is <Tex tex="150" size={62} />. What is their sum?
    </div>
  );
};
const Variant: SceneComponent = () => (
  <>
    <Chip x={100} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={100} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const F150 = [1, 2, 3, 5, 6, 10, 15, 25, 30, 50, 75, 150];
const vx = (i: number) => 120 + i * 170;
const vpos = (n: number) => { const i = F150.indexOf(n); return i < 6 ? { x: vx(i), y: 130 } : { x: vx(i - 6), y: 320 }; };
const VPAIRS: [number, number][] = [[5, 25], [10, 30], [30, 50]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => q(scene, i, t);
  const end = lineEnd(scene, 5);
  const lit = (n: number) => { const k = VPAIRS.findIndex((p) => p.includes(n)); return k < 0 ? INF : L(2, 0.1 + 0.28 * k + 0.12); };
  const hp = (a: number, b: number) => {
    const A = vpos(a), B = vpos(b);
    if (A.y === B.y) return { x1: A.x + 65, y1: A.y + TH, x2: B.x + 65, y2: B.y + TH, down: true };
    return { x1: A.x + 65, y1: A.y + TH, x2: B.x + 65, y2: B.y, down: false };
  };
  return (
    <>
      {F150.map((n, i) => {
        const p = vpos(n);
        const st = i < 6 ? L(0, 0.04 + (0.85 * i) / 6) : L(1, 0.04 + (0.85 * (i - 6)) / 6);
        return <Tile key={n} x={p.x} y={p.y} w={130} label={n} start={st} lit={lit(n)} />;
      })}
      {VPAIRS.map(([a, b], i) => <Hop key={a} {...hp(a, b)} start={L(2, 0.1 + 0.28 * i)} lift={60} dx={60} label="+20" size={44} />)}
      <EqSplit x={1160} y={150} size={52} parts={[[T`5, 25 \to \text{LCM } 25`, L(3, 0.3)], [rc2(T`\times`), L(3, 0.45)]]} />
      <EqSplit x={1160} y={250} size={52} parts={[[T`10, 30 \to \text{LCM } 30`, L(3, 0.8)], [rc2(T`\times`), L(3, 0.92)]]} />
      <EqSplit x={1160} y={350} size={52} parts={[[T`30, 50 \to \text{LCM } 150`, L(4, 0.5)], [okc(T`\checkmark`), L(4, 0.85)]]} />
      <EqSplit x={120} y={560} size={110} parts={[[T`30 + 50 =`, L(5, 0.0)], [okc('80'), L(5, 0.3)]]} />
      <Chip x={120} y={720} start={L(6, 0.2)} color={GRN} size={56}>GCF <Tex tex="10" size={56} color="#fff" /></Chip>
      <Chip x={560} y={720} start={L(6, 0.5)} color={VIO} soft size={56}><Tex tex="10" size={56} /> goes into <Tex tex="20" size={56} /></Chip>
      <Confetti x={900} y={680} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Chip x={120} y={200} start={q(scene, 0, 0.3)} color={VIO} size={56}>both go into the LCM</Chip>
    <Chip x={120} y={350} start={q(scene, 0, 0.65)} color={GRN} size={56}>the GCF goes into the difference</Chip>
    <SignOff start={at(scene, 1, 0.5)} text="Catch you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': List,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two "?" tiles, the 15-apart arc and the LCM clue. No factors, no sum, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find the', <span key="u" style={{ color: RED }}>Pair</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Tile x={40} y={190} w={260} h={260} size={160} label="?" start={-100} />
      <Tile x={360} y={190} w={260} h={260} size={160} label="?" start={-100} />
      <Hop x1={170} y1={180} x2={490} y2={180} start={-100} lift={70} label="15 apart" size={64} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center' }}>
        <Chip x={330} y={0} center start={-100} color={VIO} size={64}>LCM 180</Chip>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
