import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-first-child-picked';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const GREY = '#8d9ab3';
const CHOICES = [15, 21, 28, 36, 56];
const AMB = '#f5a524';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; kind: 'ok' | 'bad'; size?: number }> = ({ x, y, start, end = INF, kind, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = kind === 'ok' ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, overflow: 'visible' }} width={size} height={size} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={28} fill={col} />
      {kind === 'ok' ? <path d="M15 31 L26 42 L46 19" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M19 19 L41 41 M41 19 L19 41" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />}
    </svg>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; green?: number; greenStart?: number }> = ({ x, y, size = 60, start = 4, pulses = [], green, greenStart = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 30 }}>
      {CHOICES.map((v, i) => {
        const hot = pulses[i] !== undefined ? 1 - ease(f, pulses[i] + 6, 14) : 0;
        const isG = green === i && f >= greenStart;
        return (
          <div key={v} style={{ opacity: ease(f, start + i * 4, 8), transform: `scale(${(0.7 + 0.3 * pop(f, start + i * 4)) * (1 + (pulses[i] !== undefined && f >= pulses[i] ? 0.12 * hot : 0))})`, minWidth: size * 2, textAlign: 'center', boxSizing: 'border-box',
            background: isG ? OK : '#fff', color: isG ? '#fff' : C.ink, border: `4px solid ${isG ? OK : '#d9def0'}`, borderRadius: 24, padding: '8px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><span style={{ color: isG ? '#fff' : C.violet, marginRight: size * 0.3 }}>{'ABCDE'[i]}</span>{v}</div>
        );
      })}
    </div>
  );
};


// ---------- children ----------
type KS = { ring?: string; out?: string; grey?: boolean; cross?: boolean };
const KidSvg: React.FC<{ s?: KS; scale?: number; body?: string }> = ({ s = {}, scale = 1, body = '#7aa7ff' }) => (
  <svg width={120 * scale} height={150 * scale} viewBox="0 0 120 150" style={{ overflow: 'visible' }}>
    {s.out && <circle cx={60} cy={75} r={64} fill="none" stroke={s.out} strokeWidth={6} strokeDasharray="2 0" />}
    {s.ring && <circle cx={60} cy={75} r={68} fill={`${s.ring}22`} stroke={s.ring} strokeWidth={10} />}
    <g opacity={s.grey ? 0.45 : 1}>
      <circle cx={60} cy={44} r={26} fill={s.grey ? GREY : '#ffd9b0'} />
      <path d="M22 118 Q22 76 60 76 Q98 76 98 118 Z" fill={s.grey ? GREY : body} />
    </g>
    {s.cross && <path d="M30 35 L90 115 M90 35 L30 115" stroke={RED} strokeWidth={10} strokeLinecap="round" />}
  </svg>
);

/** A line of children, numbered from 1. `fn(i, f)` gives each child's state (i from 0). */
const Kids: React.FC<{ n: number; x0: number; y: number; step?: number; scale?: number; start?: number; numFrom?: number; fn?: (i: number, f: number) => KS }> = ({
  n, x0, y, step = 160, scale = 1, start = 0, numFrom = -1000, fn,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const o = ease(f, start + i * 2, 8);
        const cx = x0 + i * step;
        return (
          <div key={i} style={{ position: 'absolute', left: cx - 60 * scale, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            <KidSvg s={fn ? fn(i, f) : {}} scale={scale} />
            <div style={{ position: 'absolute', left: 0, width: 120 * scale, top: 152 * scale, textAlign: 'center', fontSize: 52 * Math.max(0.85, scale), fontWeight: 900, color: C.ink, opacity: ease(f, numFrom + i * 2, 8), transform: `scale(${pop(f, numFrom + i * 2)})` }}>{i + 1}</div>
          </div>
        );
      })}
    </>
  );
};
const KX = (i: number, x0 = 190, step = 160) => x0 + i * step;
const lowerAt = (br: [number, number][], f: number) => br.reduce((a, [fr, v]) => (f >= fr ? v : a), 0);

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.3, color: C.ink, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, 0, 12) }}>
      Ten children stand in a line. The teacher picks 3 of them, with <Mark on={marks[0] ?? INF}>no two picked children standing next to each other</Mark>. <Mark on={marks[1] ?? INF}>The first child in line must be picked.</Mark> How many ways can the teacher pick?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.45);
  const Q: React.FC<{ x: number; st: number }> = ({ x, st }) => (
    <div style={{ position: 'absolute', left: x - 90, top: 140, width: 180, height: 180, boxSizing: 'border-box', borderRadius: '50%', border: `8px dashed ${C.violet}`, color: C.violet, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, st)}) translateY(${Math.sin((f - st) / 10) * 8}px)`, opacity: ease(f, st, 6) }}>?</div>
  );
  return (
    <>
      <Kids n={10} x0={190} y={430} numFrom={0} fn={(i, ff) => (i === 0 ? { ring: ff > 8 ? GRN : undefined } : {})} />
      <Q x={860} st={s0} /><Q x={1100} st={s0 + 8} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulses = CHOICES.map((_, i) => at(scene, 3, 0.1 + i * 0.16));
  return (
    <>
      <QCard x={60} y={110} w={1800} size={52} marks={[at(scene, 2, 0.05), at(scene, 2, 0.55)]} />
      <Kids n={10} x0={190} y={420} start={at(scene, 1, 0.2)} numFrom={INF} />
      <ChoiceRow x={150} y={700} size={64} start={at(scene, 0, 0.5)} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const bad = f >= at(scene, 1, 0.55) && f < L2;
  const mid = (KX(3) + KX(4)) / 2;
  return (
    <>
      <Kids n={10} x0={190} y={110} numFrom={at(scene, 0, 0.2)} fn={(i, ff) => {
        const pick = bad ? [0, 3, 4] : ff >= L1 + 4 ? [0, 3, 7] : [];
        return pick.includes(i) ? { ring: i === 4 ? RED : GRN } : {};
      }} />
      <Mk x={KX(9) + 110} y={180} start={L1 + 30} end={at(scene, 1, 0.55)} kind="ok" size={70} />
      {bad && <div style={{ position: 'absolute', left: mid - 8, top: 140, width: 16, height: 110, borderRadius: 8, background: RED, opacity: ease(f, at(scene, 1, 0.55), 6) }} />}
      <Label x={960} y={400} start={L1 + 6} end={at(scene, 1, 0.5)} size={60} color={OK}>1, 4, 8: fine</Label>
      <Label x={960} y={400} start={at(scene, 1, 0.55)} end={L2} size={60} color={RED}>1, 4, 5: 4 and 5 are neighbors</Label>
      <Chip x={560} y={600} center start={L2 + 6} color={C.violet} size={64} soft>1, 4, 8</Chip>
      <Chip x={1060} y={600} center start={at(scene, 2, 0.35)} color={C.violet} size={64} soft>8, 1, 4</Chip>
      <Label x={1480} y={606} start={at(scene, 2, 0.6)} size={60} color={OK}>same pick</Label>
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1240} size={48} />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// the table of solution 1: lower child, partners, ways
type Row = { low: number; start: number; red?: boolean };
const TX = { low: 150, part: 330, ways: 880 };
const RY = (r: number) => 392 + r * 58;
const Sol1Table: React.FC<{ rows: Row[]; from: number; extra?: React.ReactNode }> = ({ rows, from, extra }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={TX.low} y={338} start={from} size={38} color={GREY}>lower</Label>
      <Label x={TX.part} y={338} start={from} center={false} size={38} color={GREY}>partners</Label>
      <Label x={TX.ways} y={338} start={from} size={38} color={GREY}>ways</Label>
      {rows.map((r, k) => {
        const parts = Array.from({ length: Math.max(0, 10 - (r.low + 1)) }, (_, i) => r.low + 2 + i);
        const o = ease(f, r.start, 10);
        const col = r.red ? RED : C.ink;
        return (
          <div key={r.low} style={{ position: 'absolute', left: 0, top: RY(k), width: 1000, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: col }}>
            <span style={{ position: 'absolute', left: TX.low - 40, width: 80, textAlign: 'center' }}>{r.low}</span>
            <span style={{ position: 'absolute', left: TX.part, color: r.red ? RED : C.violet }}>{r.red ? '10 is next door' : parts.join(' ')}</span>
            <span style={{ position: 'absolute', left: TX.ways - 120, width: 240, textAlign: 'center' }}>{r.red ? 'none' : `${parts.length} way${parts.length === 1 ? '' : 's'}`}</span>
          </div>
        );
      })}
      {extra}
    </>
  );
};

const sol1Kids = (br: [number, number][], showLow: number) => (i: number, f: number): KS => {
  const low = lowerAt(br, f);
  if (i === 0) return { ring: GRN };
  if (i === 1) return { grey: true, cross: true };
  if (i === 3 && low === 3 && f >= showLow) return { grey: true, cross: true };
  if (i + 1 === low) return { ring: AMB };
  if (low > 0 && i + 1 >= low + 2) return { out: C.violet };
  return {};
};

const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const br: [number, number][] = [[L(2) + 6, 3]];
  const bx1 = KX(2) - 70, bx2 = KX(9) + 70;
  return (
    <>
      <Kids n={10} x0={190} y={118} numFrom={-100} fn={(i, ff) => {
        if (i === 0) return { ring: GRN };
        if (i === 1) return { grey: ff >= L(0) + 12, cross: ff >= L(0) + 12 };
        return sol1Kids(br, at(scene, 3, 0.15))(i, ff);
      }} />
      <Win from={L(1)} to={L(3)}>
        <div style={{ position: 'absolute', left: bx1, top: 342, width: bx2 - bx1, height: 26, boxSizing: 'border-box', borderLeft: `8px solid ${C.violet}`, borderRight: `8px solid ${C.violet}`, borderBottom: `8px solid ${C.violet}`, borderRadius: '0 0 18px 18px', opacity: ease(f, L(1) + 8, 10) }} />
        <Label x={(bx1 + bx2) / 2} y={380} start={at(scene, 1, 0.4)} size={56} color={C.violet}>pick 2, not neighbors</Label>
      </Win>
      <Label x={KX(2)} y={450} start={L(2) + 14} end={L(3)} size={48} color={AMB}>lower number</Label>
      <Sol1Table from={at(scene, 3, 0.3)} rows={[{ low: 3, start: at(scene, 3, 0.45) }]} />
    </>
  );
};

const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const rows: Row[] = [
    { low: 3, start: -100 }, { low: 4, start: L(0) + 10 }, { low: 5, start: at(scene, 1, 0.5) }, { low: 6, start: at(scene, 1, 0.65) },
    { low: 7, start: at(scene, 1, 0.8) }, { low: 8, start: at(scene, 2, 0.4) }, { low: 9, start: at(scene, 3, 0.3), red: true },
  ];
  const br: [number, number][] = [[-100, 3], [L(0) + 6, 4], [at(scene, 1, 0.5), 5], [at(scene, 1, 0.65), 6], [at(scene, 1, 0.8), 7], [at(scene, 2, 0.35), 8], [at(scene, 3, 0.25), 9]];
  const end = at(scene, 5, 0.6);
  const lowK = sol1Kids(br, INF);
  return (
    <>
      <Kids n={10} x0={190} y={118} numFrom={-100} fn={(i, ff) => {
        const low = lowerAt(br, ff);
        if (low === 9 && i === 9) return { ring: RED };
        if (low === 8 && i === 9) return { out: C.violet };
        return lowK(i, ff);
      }} />
      <Sol1Table from={-100} rows={rows} />
      <Label x={1010} y={400} center={false} start={at(scene, 1, 0.2)} size={52} color={AMB}>−1 each time</Label>
      {f >= at(scene, 3, 0.3) && f < L(4) && <div style={{ position: 'absolute', left: KX(8) + 66, top: 135, width: 14, height: 120, borderRadius: 7, background: RED, opacity: ease(f, at(scene, 3, 0.3), 6) }} />}
      <Win from={L(4)} to={end}>
        <Eq x={1440} y={665} start={L(4) + 8} tex={T`6 + 5 + 4 + 3 + 2 + 1 = ?`} size={56} />
      </Win>
      <Win from={end}>
        <Eq x={1410} y={650} start={end} tex={T`6 + 5 + 4 + 3 + 2 + 1 = ${gc(21)}`} size={56} />
      </Win>
      <Badge x={1560} y={500} value="B" start={end} />
      <Confetti x={1560} y={500} start={end} seed={3} />
      <Chime start={at(scene, 5, 0.95)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tip = L(6);
  const links = [3, 4, 5, 6, 7, 8, 9]; // bar between child n and n+1
  return (
    <>
      <Kids n={10} x0={190} y={118} numFrom={-100} fn={(i, ff) => (i === 0 ? { ring: GRN } : i === 1 ? { grey: true, cross: true } : ff >= L(1) ? { out: C.violet } : {})} />
      <Win from={L(0)} to={L(1)}>
        <Chip x={960} y={430} center start={L(0) + 10} color={C.red} size={60} soft>neighbor rule: off for now</Chip>
      </Win>
      <Win to={tip}>
        <Eq x={960} y={365} start={at(scene, 1, 0.6)} tex={T`8 \times 7 = 56`} size={80} />
        <Label x={960} y={470} start={L(2) + 6} size={52} color={GREY}>(3, 7) and (7, 3): the same pair</Label>
        <Eq x={960} y={560} start={at(scene, 2, 0.55)} tex={T`56 \div 2 = 28`} size={80} />
        {links.map((n, k) => {
          const st = at(scene, 3, 0.1 + k * 0.1);
          return <div key={n} style={{ position: 'absolute', left: (KX(n - 1) + KX(n)) / 2 - 8, top: 130, width: 16, height: 130, borderRadius: 8, background: RED, opacity: ease(f, st, 6), transform: `scaleY(${ease(f, st, 8)})` }} />;
        })}
        <Chip x={1480} y={565} center start={L(4) + 8} color={RED} size={56} soft>7 neighbor pairs</Chip>
        <Eq x={960} y={735} start={L(5) + 6} tex={T`28 - 7 = ${gc(21)}`} size={80} />
        <Mk x={1260} y={740} start={at(scene, 5, 0.6)} kind="ok" size={76} />
      </Win>
      <Win from={tip}>
        <Chip x={960} y={450} center start={tip + 8} color={GRN} size={60}>long line? count all, then subtract the neighbors</Chip>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y = [135, 250, 365, 480];
  const val = (i: number, ch: string, v: number) => <Chip x={70} y={Y[i]} start={L(i * 2 - (i > 0 ? 1 : 0)) + 4} color={RED} size={56} soft>{ch} {v}</Chip>;
  return (
    <>
      {val(0, 'C', 28)}
      <Eq x={420} y={Y[0] + 2} center={false} start={at(scene, 0, 0.5)} tex={T`\text{any two of 3 to 10}`} size={54} />
      <div style={{ position: 'absolute', left: 1130, top: Y[0] + 4, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, at(scene, 0, 0.75), 10), fontSize: 56, fontWeight: 900 }}>3<div style={{ width: 16, height: 64, borderRadius: 8, background: RED }} />4</div>
      {val(1, 'D', 36)}
      <Eq x={420} y={Y[1] + 2} center={false} start={at(scene, 2, 0.1)} tex={T`9 \times 8 \div 2 = 36`} size={54} />
      <Label x={1130} y={Y[1] + 6} center={false} start={at(scene, 2, 0.6)} size={48} color={RED}>child 2 is blocked ✗</Label>
      {val(2, 'E', 56)}
      <Label x={420} y={Y[2] + 6} center={false} start={at(scene, 3, 0.5)} size={48} color={GREY}>child 1 not required</Label>
      <Eq x={1000} y={Y[2] + 2} center={false} start={L(4) + 6} tex={T`\{2,\ 4,\ 6\}`} size={54} />
      <Label x={1300} y={Y[2] + 6} center={false} start={at(scene, 4, 0.5)} size={44} color={RED}>no child 1!</Label>
      {val(3, 'A', 15)}
      <Eq x={420} y={Y[3] + 2} center={false} start={at(scene, 5, 0.45)} tex={T`5 + 4 + 3 + 2 + 1 = 15`} size={54} />
      <div style={{ opacity: ease(f, L(6), 10) }}>
        <Kids n={3} x0={620} y={620} step={170} scale={0.8} start={L(6)} numFrom={L(6)} fn={(i) => (i === 1 ? {} : { ring: GRN })} />
      </div>
      <Label x={1110} y={655} center={false} start={at(scene, 6, 0.35)} size={50} color={OK}>2 sits between: fine</Label>
      <Mk x={1640} y={640} start={at(scene, 6, 0.7)} kind="ok" size={76} />
    </>
  );
};

const NV = (i: number) => KX(i, 320);
const VLine: React.FC<{ fn?: (i: number, f: number) => KS; y?: number; x0?: number }> = ({ fn, y = 118, x0 = 320 }) => <Kids n={9} x0={x0} y={y} numFrom={-100} fn={fn} />;

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VLine y={220} fn={(i, f) => (i === 4 && f >= at(scene, 1, 0.3) ? { ring: GRN } : {})} />
    <Label x={960} y={500} start={at(scene, 0, 0.4)} size={56}>9 children · pick 3 · no two neighbors</Label>
    <Label x={960} y={600} start={at(scene, 1, 0.4)} size={64} color={GRN}>child 5 must be picked</Label>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VLine y={130} x0={200} fn={(i) => (i === 4 ? { ring: GRN } : {})} />
    <Label x={680} y={480} start={4} size={52}>9 children · pick 3 · no two neighbors</Label>
    <Label x={680} y={570} start={10} size={60} color={GRN}>child 5 must be picked</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = at(scene, 4, 0.85);
  const pairs: [number, number][] = [];
  [0, 1, 2].forEach((a) => [6, 7, 8].forEach((b) => pairs.push([a, b])));
  const ybot = 118 + 150 + 62;
  const arc = (a: number, b: number, lift: number, col: string, p: number, w = 5, key = '', op = 0.9) => (
    <path key={key} d={`M ${NV(a)} ${ybot} C ${NV(a)} ${ybot + lift}, ${NV(b)} ${ybot + lift}, ${NV(b)} ${ybot}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={op} />
  );
  return (
    <>
      <VLine fn={(i, ff) => (i === 4 ? { ring: GRN } : (i === 3 || i === 5) && ff >= L(0) + 14 ? { grey: true, cross: true } : ff >= L(0) + 24 ? { out: C.violet } : {})} />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
        {pairs.map(([a, b], k) => arc(a, b, 40 + k * 14, C.violet, ease(f, at(scene, 1, 0.1 + k * 0.08), 12), 5, `${a}-${b}`, 0.9 - 0.75 * ease(f, L(2), 10)))}
        {arc(0, 2, 70, OK, ease(f, at(scene, 2, 0.15), 14), 9, 'g1')}
        {arc(6, 8, 70, OK, ease(f, at(scene, 2, 0.5), 14), 9, 'g2')}
      </svg>
      <Eq x={960} y={490} start={at(scene, 1, 0.6)} tex={T`3 \times 3 = 9`} size={80} />
      <Eq x={640} y={600} start={at(scene, 2, 0.15)} tex={T`\{1,\ 3\}`} size={64} color={OK} />
      <Eq x={1280} y={600} start={at(scene, 2, 0.5)} tex={T`\{7,\ 9\}`} size={64} color={OK} />
      <Win from={L(3)} to={end}><Eq x={800} y={715} start={L(3) + 10} tex={T`9 + 1 + 1 = ?`} size={80} /></Win>
      <Win from={end}><Eq x={800} y={715} start={end} tex={T`9 + 1 + 1 = ${gc(11)}`} size={80} /></Win>
      <Badge x={1620} y={700} value="11" start={end} />
      <Confetti x={1620} y={700} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Kids n={10} x0={190} y={150} numFrom={-100} fn={(i, f) => {
        if (i === 0) return { ring: GRN };
        if (i === 1 && f >= L(0) + 20) return { grey: true, cross: true };
        if (f >= L(1) + 10 && (i === 3 || i === 6)) return { ring: C.violet };
        return {};
      }} />
      <Label x={960} y={440} start={L(0) + 20} end={L(1)} size={60}>required pick in, blocked spot crossed out</Label>
      <Label x={960} y={440} start={L(1) + 10} size={60} color={C.violet}>count the rest, keep a gap between picks</Label>
      <SignOff start={at(scene, 2, 0.6)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-setup': Sol1Setup,
  'sol1-list': Sol1List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: a line of ten children, child 1 ringed, two empty "?" rings. No child greyed, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Else', <span key="a" style={{ color: RED }}>Fits?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 90 + k * 250, top: 60, width: 190, height: 190, boxSizing: 'border-box', borderRadius: '50%', border: `10px dashed ${C.violet}`, color: C.violet, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: i * 64 - 4, top: 360 + (i % 2) * 0 }}>
          <KidSvg scale={0.56} s={i === 0 ? { ring: GRN } : {}} />
        </div>
      ))}
    </div>
  </ThumbFrame>
);
