import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-odds-evens-never-clash';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const RED = C.red;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const ODDC = '#cfe0ff';
const EVENC = '#e2dbff';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- generic bits ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

// ---------- the one SeatRow helper ----------
type TS = { fill?: string; ring?: string; col?: string; op?: number; scale?: number; dashed?: boolean; lock?: boolean; glow?: number; hidden?: boolean };
const Lock: React.FC<{ s: number }> = ({ s }) => (
  <svg style={{ position: 'relative' }} width={44} height={48} viewBox="0 0 44 48">
    <path d="M11 22 V15 a11 11 0 0 1 22 0 V22" stroke="#5b6478" strokeWidth={5} fill="none" strokeLinecap="round" />
    <rect x={5} y={22} width={34} height={24} rx={6} fill="#5b6478" />
  </svg>
);
const SeatRow: React.FC<{
  n: number; s: number; nums: (i: number) => React.ReactNode; pos: (i: number) => { x: number; y: number };
  st?: (i: number) => TS; start?: number;
}> = ({ n, s, nums, pos, st, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const fs = Math.max(48, Math.round(s * 0.5));
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      {Array.from({ length: n }, (_, i) => {
        const t: TS = st ? st(i) : {};
        if (t.hidden) return null;
        const p = pos(i);
        const fill = t.fill ?? NEU;
        const on = fill === OK;
        return (
          <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, width: s, height: s, boxSizing: 'border-box', borderRadius: Math.round(s * 0.2), background: t.dashed ? '#fff' : fill,
            border: t.ring ? `7px solid ${t.ring}` : t.dashed ? '5px dashed #b8bfd0' : 'none', color: t.col ?? (on ? '#fff' : C.ink), fontSize: fs, fontWeight: 900,
            display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: t.op ?? 1, transform: `scale(${t.scale ?? 1})`,
            boxShadow: t.glow ? `0 0 ${Math.round(30 * t.glow)}px ${Math.round(10 * t.glow)}px rgba(12,194,129,${0.55 * t.glow})` : undefined }}>
            {t.lock ? <Lock s={s} /> : nums(i)}
          </div>
        );
      })}
    </div>
  );
};
const SeatLab: React.FC<{ x: number; y: number; start: number; k: React.ReactNode }> = ({ x, y, start, k }) => (
  <Label x={x} y={y} start={start} size={48} weight={700} color={MET} w={SS}>seat<br />{k}</Label>
);
const linePos = (x0: number, y: number, s: number, gap: number) => (i: number) => ({ x: x0 + i * (s + gap), y });

// full 1..16 row: 92 px tiles, 14 px gaps, x 112..1798, y 330
const FY = 330, FS = 92, FP = 106;
const FULL = (i: number) => ({ x: 112 + i * FP, y: FY });
const fcx = (i: number) => 112 + i * FP + FS / 2;
// split rows: 8 tiles of 120 px, 24 px gaps, x 384..1536
const SX = 384, SS = 120, SP = 144;
const ODDP = (j: number) => ({ x: SX + j * SP, y: 300 });
const EVENP = (j: number) => ({ x: SX + j * SP, y: 520 });
const scx = (j: number) => SX + j * SP + SS / 2;
/** 16 tiles sliding from the single row (k=0) to odd/even rows (k=1). Tile i holds number i+1. */
const slidePos = (k: number, stagger = 0) => (i: number) => {
  const j = Math.floor(i / 2);
  const kk = Math.min(1, Math.max(0, k * (1 + stagger) - stagger * (i / 15)));
  const to = i % 2 === 0 ? ODDP(j) : EVENP(j);
  const from = FULL(i);
  return { x: lerp(from.x, to.x, kk), y: lerp(from.y, to.y, kk) };
};

// ---------- arcs ----------
const Arc: React.FC<{ x1: number; x2: number; y: number; start: number; until?: number; color?: string; label?: React.ReactNode; down?: boolean; cross?: boolean; size?: number; op?: number; hmax?: number; h?: number }> = ({
  x1, x2, y, start, until = INF, color = RED, label, down = false, cross = true, size = 52, op = 1, hmax = 170, h: hOver,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= until) return null;
  const span = Math.abs(x2 - x1);
  const h = hOver ?? Math.min(hmax, 46 + span * 0.2);
  const dir = down ? 1 : -1;
  const mx = (x1 + x2) / 2;
  const apexY = y + dir * h;
  const d = `M ${x1} ${y} Q ${mx} ${y + dir * 2 * h} ${x2} ${y}`;
  const draw = ease(f, start, 14);
  const fade = 1 - ease(f, until - 8, 8);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: op * fade }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={d} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      </svg>
      {cross && <Cross x={mx} y={apexY} start={start + 10} size={58} />}
      {label !== undefined && f > start + 8 && (
        <div style={{ position: 'absolute', left: mx, top: down ? apexY + (cross ? 34 : 8) : apexY - (cross ? 34 : 8) - size * 1.25, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start + 8, 8) }}>{label}</div>
      )}
    </div>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '28'], ['B', '56'], ['C', '729'], ['D', '784'], ['E', '3025']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ cx, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const pi = pulses[i] === undefined ? 0 : f >= pulses[i] ? 1 : 0;
        return (
          <div key={l} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p)})`, opacity: pulses.length && !pi ? 0 : 1 }}>
            <span style={{ color: VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (s: Scene | null, on1 = INF, on2 = INF) => (
  <>
    How many subsets of {'{'}1, 2, 3, …, 16{'}'}, including the empty set, contain no two numbers that <Mark on={on1}>differ by 2</Mark>, and no two numbers that <Mark on={on2}>differ by 4</Mark>?
  </>
);

// ---------- f table (right panel, x 1300-1860) ----------
const FV = [1, 2, 3, 4, 6, 9, 13, 19, 28];
const TXT = (n: number) => (n < 4 ? T`f(${n}) = ${FV[n]}` : T`f(${n}) = ${FV[n - 1]} + ${FV[n - 3]} = ${FV[n]}`);
const TY = (n: number) => 118 + n * 80;
const FTable: React.FC<{ starts: number[]; hi?: number; hiAt?: number }> = ({ starts, hi, hiAt = 0 }) => {
  const f = useCurrentFrame();
  const t0 = Math.min(...starts);
  if (f < t0 - 2) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 1300, top: 96, width: 560, height: 744, boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, t0 - 2, 8) }} />
      {starts.map((s, n) => {
        if (f < s) return null;
        const h = hi === n ? ease(f, hiAt, 10) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: 1316, top: TY(n), width: 528, height: 72, borderRadius: 16, background: h ? `rgba(33,196,93,${0.18 * h})` : 'transparent', display: 'flex', alignItems: 'center', paddingLeft: 14, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)`, fontWeight: 800 }}>
            <Tex tex={TXT(n)} size={50} />
          </div>
        );
      })}
    </>
  );
};
const TArrows: React.FC<{ n: number; start: number; dur?: number }> = ({ n, start, dur = 70 }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + dur) return null;
  const op = ease(f, start, 8) * (1 - ease(f, start + dur - 10, 10));
  const yT = TY(n) + 36;
  const mk = (src: number, cx: number, col: string) => {
    const yS = TY(src) + 36;
    return (
      <g key={src}>
        <path d={`M 1312 ${yS} C ${cx} ${yS} ${cx} ${yT} 1308 ${yT - 2}`} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={`M 1296 ${yT - 14} L 1312 ${yT} L 1294 ${yT + 14}`} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(-2,-2)" />
      </g>
    );
  };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op, pointerEvents: 'none' }}>
      {mk(n - 1, 1200, VIO)}
      {mk(n - 3, 1130, AMB)}
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const a1 = at(scene, 0, 0.3), a2 = at(scene, 0, 0.55);
  const glow = f >= L2 ? 0.55 + 0.45 * Math.sin((f - L2) / 6) : 0;
  const ring = (i: number) => {
    const n = i + 1;
    if ((n === 3 || n === 5) && f >= a1 && f < L2) return RED;
    if ((n === 6 || n === 10) && f >= a2 && f < L2) return RED;
    return undefined;
  };
  const chips: [string, number][] = [['{3, 5}', a1], ['{6, 10}', a2], ['{2, 9, 11}', at(scene, 0, 0.72)], ['{5, 8, 12}', at(scene, 0, 0.88)]];
  return (
    <>
      <Eq x={960} y={52} tex={T`2^{16} = 65{,}536 \text{ subsets}`} start={3} size={92} color={C.ink} />
      <SeatRow n={16} s={FS} nums={(i) => i + 1} pos={FULL} st={(i) => ({ ring: ring(i), glow })} />
      <Arc x1={fcx(2)} x2={fcx(4)} y={FY + FS} start={a1} until={L2} down label="2" />
      <Arc x1={fcx(5)} x2={fcx(9)} y={FY + FS} start={a2} until={L2} down label="4" />
      <Win from={0} to={L2 + 4}>
        {chips.map(([t, s], i) => (
          <div key={i}>
            <Chip x={290 + i * 440} y={720} start={s} color={RED} soft size={56}>{t} ✕</Chip>
          </div>
        ))}
      </Win>
      <Label x={960} y={650} start={L2 + 8} size={72} weight={900} color={RED}>two tiny rules throw out almost all</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.04, 0.2, 0.4, 0.62, 0.84].map((t) => at(scene, 2, t));
  return (
    <>
      <QCard x={60} y={150} w={1800} sz={58}>
        {QTEXT(scene, at(scene, 1, 0.3), at(scene, 1, 0.78))}
      </QCard>
      <ChoiceRow cx={960} y={560} size={76} start={at(scene, 2, 0) - 4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const picks = [1, 4, 10, 15];
  const ps = [0.2, 0.4, 0.6, 0.8].map((t) => at(scene, 0, t));
  const st = (i: number): TS => {
    const n = i + 1;
    const k = picks.indexOf(n);
    if (k >= 0 && f >= ps[k]) return { fill: OK };
    if (f >= L1 + 6 && f < L2 && [5, 7, 9, 13].includes(n)) return { ring: RED };
    return {};
  };
  return (
    <>
      <SeatRow n={16} s={FS} nums={(i) => i + 1} pos={FULL} st={st} />
      <Win from={L1} to={L2 + 400}>
        <Arc x1={fcx(4)} x2={fcx(6)} y={FY + FS} start={at(scene, 1, 0.22)} down label="2" />
        <Arc x1={fcx(8)} x2={fcx(12)} y={FY + FS} start={at(scene, 1, 0.55)} down label="4" />
        <Arc x1={fcx(0)} x2={fcx(3)} y={FY} start={at(scene, 1, 0.78)} color={OK} cross={false} label="3 OK" />
        <Arc x1={fcx(3)} x2={fcx(9)} y={FY} start={at(scene, 1, 0.9)} color={OK} cross={false} label="6 OK" />
      </Win>
      <Chip x={960} y={700} start={L2 + 6} color={VIO} size={56}>count allowed picks (empty set too)</Chip>
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={50}>{QTEXT(null)}</QCard>
    <ChoiceRow cx={680} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const k = ease(f, at(scene, 3, 0.2), 50);
  const e1 = at(scene, 1, 0.15), e2 = at(scene, 1, 0.55);
  const st = (i: number): TS => {
    const n = i + 1;
    let fill: string | undefined;
    if (k > 0.05) fill = n % 2 === 1 ? ODDC : EVENC;
    let ring: string | undefined;
    if (f >= e1 && f < L3 && (n === 3 || n === 7)) ring = RED;
    if (f >= e2 && f < L3 && (n === 6 || n === 8)) ring = RED;
    if (f >= L3 + 20 && f < L4 && (n === 5 || n === 8)) ring = OK;
    return { fill, ring };
  };
  return (
    <>
      <Win from={0} to={L2}>
        <Eq x={960} y={110} tex={T`2 \text{ and } 4\text{: both even}`} start={4} size={96} color={C.ink} />
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={620} y={560} start={e1 + 8} color={RED} soft size={56}>3 &amp; 7: both odd</Chip>
        <Chip x={1330} y={560} start={e2 + 8} color={RED} soft size={56}>6 &amp; 8: both even</Chip>
      </Win>
      <Arc x1={fcx(2)} x2={fcx(6)} y={FY} start={e1} until={L3} label="4" />
      <Arc x1={fcx(5)} x2={fcx(7)} y={FY} start={e2} until={L3} label="2" />
      <Win from={L3} to={L4 + 4}>
        <Eq x={960} y={110} tex={T`\text{odd} - \text{even} = \text{odd gap: never } 2 \text{ or } 4`} start={L3 + 4} size={80} color={C.ink} />
        <Arc x1={fcx(4)} x2={fcx(7)} y={FY + FS} start={L3 + 24} until={L4} down cross={false} color={OK} label="3 OK" />
      </Win>
      <SeatRow n={16} s={k > 0 ? SS * Math.min(1, 0.77 + 0.23 * k) : FS} nums={(i) => i + 1} pos={slidePos(k, 0.5)} st={st} />
      <Win from={L4 + 20}>
        <Label x={190} y={ODDP(0).y + 28} start={at(scene, 3, 0.6)} size={56} color={C.blue} center={false}>odds</Label>
        <Label x={190} y={EVENP(0).y + 28} start={at(scene, 3, 0.7)} size={56} color={VIO} center={false}>evens</Label>
      </Win>
      <Win from={L5}>
        <div style={{ position: 'absolute', left: 340, top: 448, width: 1240, height: 8, borderRadius: 4, background: MET, opacity: ease(f, L5 + 4, 10) }} />
        <Chip x={1700} y={ODDP(0).y + 24} start={L5 + 14} color={C.blue} size={52}>job 1</Chip>
        <Chip x={1700} y={EVENP(0).y + 24} start={L5 + 30} color={VIO} size={52}>job 2</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: seats ----------
const SolSeats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const a1 = at(scene, 0, 0.35), a2 = at(scene, 1, 0.3);
  const odd = (j: number): TS => {
    let t: TS = { fill: ODDC };
    if (f >= L3 + 10 && f < L4) {
      if ([0, 3, 7].includes(j)) t = { fill: OK };
      else if ([1, 2, 4, 5].includes(j)) t = { fill: '#c9cfdc', op: 0.7 };
    } else if (f >= a2 && f < L3 && j === 3) t = { fill: ODDC, ring: AMB };
    return t;
  };
  return (
    <>
      <SeatRow n={8} s={SS} nums={(j) => 2 * j + 1} pos={ODDP} st={odd} />
      <SeatRow n={8} s={SS} nums={(j) => 2 * j + 2} pos={(j) => ({ x: SX + j * SP, y: 610 })} st={() => ({ fill: EVENC, op: 0.3 })} />
      {Array.from({ length: 8 }, (_, j) => (
        <SeatLab key={j} x={scx(j)} y={ODDP(j).y + SS + 6} start={4 + j * 3} k={j + 1} />
      ))}
      <Win from={0} to={L2}>
        <Label x={960} y={765} start={a1 - 8} size={58} color={RED}>gap 2 = next door</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={765} start={a2 - 8} size={58} color={RED}>gap 4 = one seat between</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Label x={960} y={765} start={L3 + 6} size={58} color={OK}>at least 2 empty seats between picks</Label>
      </Win>
      <Arc x1={scx(2)} x2={scx(3)} y={ODDP(0).y} start={a1} until={L2} label="2" />
      <Arc x1={scx(2)} x2={scx(4)} y={ODDP(0).y} start={a2} until={L3} label="4" />
      <Win from={L4}>
        <Eq x={960} y={110} tex={T`f(n) = \text{ways for a row of } n \text{ seats}`} start={L4 + 4} size={80} />
      </Win>
    </>
  );
};

// ---------- solution 1: small cases ----------
const MiniRow: React.FC<{ x: number; y: number; n: number; pick?: number; start: number }> = ({ x, y, n, pick = -1, start }) => (
  <SeatRow n={n} s={64} nums={(i) => i + 1} pos={linePos(x, y, 64, 10)} start={start} st={(i) => (i === pick ? { fill: OK } : { fill: NEU, col: MET })} />
);
const SolSmall: SceneComponent = ({ scene }) => {
  const g = [0, 1, 2, 3].map((i) => at(scene, i));
  const GX = [110, 420, 700, 1000];
  const hdr = ['0 seats', '1 seat', '2 seats', '3 seats'];
  const cnt = ['1 way', '2 ways', '3 ways', '4 ways'];
  return (
    <>
      {hdr.map((h, i) => <Label key={i} x={GX[i]} y={130} start={g[i] + 4} size={52} center={false} color={C.ink}>{h}</Label>)}
      {/* f(0): the empty row */}
      <SeatRow n={1} s={64} nums={() => ''} pos={linePos(GX[0], 230, 64, 10)} start={g[0] + 10} st={() => ({ dashed: true })} />
      <Label x={GX[0] + 80} y={232} start={g[0] + 16} size={48} weight={700} center={false} color={MET}>nothing</Label>
      {/* f(1) */}
      <MiniRow x={GX[1]} y={230} n={1} start={g[1] + 8} />
      <MiniRow x={GX[1]} y={310} n={1} pick={0} start={g[1] + 22} />
      {/* f(2) */}
      <MiniRow x={GX[2]} y={230} n={2} start={g[2] + 8} />
      <MiniRow x={GX[2]} y={310} n={2} pick={0} start={g[2] + 22} />
      <MiniRow x={GX[2]} y={390} n={2} pick={1} start={g[2] + 36} />
      {/* f(3) */}
      <MiniRow x={GX[3]} y={230} n={3} start={g[3] + 8} />
      <MiniRow x={GX[3]} y={310} n={3} pick={0} start={g[3] + 22} />
      <MiniRow x={GX[3]} y={390} n={3} pick={1} start={g[3] + 36} />
      <MiniRow x={GX[3]} y={470} n={3} pick={2} start={g[3] + 50} />
      {cnt.map((c, i) => <Label key={i} x={GX[i]} y={600} start={g[i] + 70} size={56} center={false} color={OK} weight={900}>{c}</Label>)}
      <FTable starts={[g[0] + 60, g[1] + 60, g[2] + 80, g[3] + 90]} />
    </>
  );
};

// ---------- solution 1: the rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = at(scene, 1), B = at(scene, 2);
  const S = 110, G = 20, X0 = 150, Y = 330;
  const labs: React.ReactNode[] = ['1', '2', '3', '', 'n−2', 'n−1', 'n'];
  const px = (i: number) => X0 + i * (S + G);
  const st = (i: number): TS => {
    if (i === 3) return { hidden: true };
    if (i === 6) {
      if (f < A) return { fill: '#fff', dashed: true };
      return { fill: OK };
    }
    if ((i === 4 || i === 5) && f >= A + 16) return { fill: '#c9cfdc', lock: true, col: '#5b6478' };
    if (i === 4 || i === 5) return { fill: NEU };
    return { fill: ODDC };
  };
  const Bracket: React.FC<{ a: number; b: number; start: number; end?: number; text: string; col: string }> = ({ a, b, start, end = INF, text, col }) => {
    if (f < start || f >= end) return null;
    const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
    const x1 = px(a), x2 = px(b) + S;
    return (
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <svg width={1300} height={330} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${x1} ${Y - 30} V ${Y - 50} H ${x2} V ${Y - 30}`} stroke={col} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: Y - 128, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: col }}>{text}</div>
      </div>
    );
  };
  return (
    <>
      <SeatRow n={7} s={S} nums={(i) => labs[i]} pos={linePos(X0, Y, S, G)} st={st} />
      <Label x={px(3) + S / 2} y={Y + 18} start={4} size={84} weight={900} color={MET}>…</Label>
      <Bracket a={0} b={5} start={at(scene, 0, 0.4)} end={A} text="n−1 seats" col={VIO} />
      <Bracket a={0} b={3} start={B} text="n−3 seats" col={AMB} />
      <Label x={px(6) + S / 2} y={Y + S + 16} start={at(scene, 0, 0.3)} size={48} color={MET}>last seat</Label>
      <FTable starts={[-3, -3, -3, -3]} />
      <Win from={at(scene, 3, 0.35)}>
        <div style={{ position: 'absolute', left: 90, top: 575, width: 1120, height: 130, boxSizing: 'border-box', border: `8px solid ${C.primary}`, borderRadius: 28, background: '#fff', opacity: ease(f, at(scene, 3, 0.35), 8) }} />
        <Eq x={650} y={590} tex={T`f(n) = f(n-1) + f(n-3)`} start={at(scene, 3, 0.4)} size={72} />
      </Win>
    </>
  );
};

// ---------- solution 1: build the table ----------
const SolBuild: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const rs = [
    -3, -3, -3, -3,
    at(scene, 0, 0.55),
    at(scene, 1, 0.2), at(scene, 1, 0.65),
    at(scene, 2, 0.15), at(scene, 2, 0.65),
  ];
  const calc: [string, number, number][] = [
    [T`f(4) = f(3) + f(1)`, rs[4], 250],
    [T`f(5) = f(4) + f(2)`, rs[5], 350],
    [T`f(6) = f(5) + f(3)`, rs[6], 450],
    [T`f(7) = f(6) + f(4)`, rs[7], 550],
    [T`f(8) = f(7) + f(5)`, rs[8], 650],
  ];
  const sr = 76, sp = 88;
  const oddp = (j: number) => ({ x: 190 + j * sp, y: 250 });
  const evenp = (j: number) => ({ x: 190 + j * sp, y: 430 });
  const cx = (j: number) => 190 + j * sp + sr / 2;
  return (
    <>
      <FTable starts={rs} />
      {[4, 5, 6, 7, 8].map((n) => <TArrows key={n} n={n} start={rs[n]} />)}
      <Win from={0} to={L[3]}>
        <Eq x={110} y={130} tex={T`f(n) = f(n-1) + f(n-3)`} start={0} size={72} center={false} color={C.primary} />
        {calc.map(([t, s, y], i) => <Eq key={i} x={130} y={y} tex={t} start={s} size={72} center={false} />)}
      </Win>
      <Win from={L[3]}>
        <SeatRow n={8} s={sr} nums={(j) => 2 * j + 1} pos={oddp} start={L[3] + 4} st={() => ({ fill: ODDC })} />
        <SeatRow n={8} s={sr} nums={(j) => 2 * j + 2} pos={evenp} start={L[3] + 4} st={() => ({ fill: EVENC })} />
        <Chip x={930} y={oddp(0).y + 2} start={at(scene, 3, 0.25)} color={C.blue} size={46} center={false}>odd row: 28</Chip>
        <Chip x={930} y={evenp(0).y + 2} start={at(scene, 3, 0.6)} color={VIO} size={46} center={false}>even row: 28</Chip>
        {/* pairing lines between the rows */}
        <svg width={1300} height={700} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L[4] + 4, 10) }}>
          {[[1, 6], [3, 1], [5, 7], [7, 3]].map(([a, b], i) => (
            <line key={i} x1={cx(a)} y1={oddp(0).y + sr + 4} x2={cx(b)} y2={evenp(0).y - 4} stroke={OK} strokeWidth={6} strokeLinecap="round" strokeDasharray={f >= L[4] + 10 + i * 8 ? undefined : '0 1000'} />
          ))}
        </svg>
        <Label x={930} y={340} start={L[4] + 30} size={52} color={OK} weight={900} center={false}>every pair</Label>
        <Win from={L[5] + 4} to={at(scene, 5, 0.5)}><Eq x={470} y={575} tex={T`28 \times 28`} start={L[5] + 4} size={112} /></Win>
        <Eq x={470} y={575} tex={T`28 \times 28 = 784`} start={at(scene, 5, 0.5)} size={112} color={C.ink} />
      </Win>
      <Answer x={1080} y={720} value="D" start={lineEnd(scene, 5)} chime={CHIME} />
      <Confetti x={1080} y={720} start={lineEnd(scene, 5)} seed={11} />
    </>
  );
};

// ---------- solution 2: count by size ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  // demo A: picks at seats 2, 6; spacers seats 3, 4.  demo B: picks 1, 4, 7; spacers 2, 3, 5, 6.
  const inB = f >= L[5] && f < L[6];
  const picks = inB ? [0, 3, 6] : [1, 5];
  const rem = inB ? [1, 2, 4, 5] : [2, 3];
  let lift = 0, close = 0;
  if (!inB) {
    lift = ease(f, at(scene, 2, 0.35), 26);
    close = ease(f, at(scene, 3, 0.05), 26);
    const rev = ease(f, at(scene, 3, 0.55), 26);
    close = close * (1 - rev);
    lift = lift * (1 - ease(f, at(scene, 3, 0.55) + 26, 26));
  } else {
    lift = ease(f, at(scene, 5, 0.25), 26);
    close = ease(f, at(scene, 5, 0.5), 26);
  }
  const showDemo = f >= L[2] && f < L[6];
  const rowY = 250;
  const newIdx = (i: number) => i - rem.filter((r) => r < i).length;
  const shift = (close * rem.length * SP) / 2;
  const pos = (i: number) => {
    if (rem.includes(i)) return { x: SX + i * SP, y: rowY - 130 * lift };
    return { x: lerp(SX + i * SP, SX + newIdx(i) * SP + shift, close), y: rowY };
  };
  const flash = Math.min(7, Math.max(0, Math.floor(((f - at(scene, 1, 0.5)) / (L[2] - at(scene, 1, 0.5))) * 8)));
  const st = (j: number): TS => {
    if (showDemo) {
      if (picks.includes(j)) return { fill: OK };
      if (rem.includes(j) && lift > 0.05) return { fill: '#fff', ring: AMB, op: 1 - 0.35 * lift, col: AMB };
      return { fill: ODDC };
    }
    if (f >= at(scene, 1, 0.5) && f < L[2] && j === flash) return { fill: OK };
    return { fill: ODDC };
  };
  const seatLab = (j: number) => {
    if (!showDemo) return j + 1;
    if (rem.includes(j) && lift > 0.05) return '';
    return close > 0.5 ? newIdx(j) + 1 : j + 1;
  };
  const tallies: [string, number, string][] = [
    ['0 picks: 1', at(scene, 1, 0.2), ''],
    ['1 pick: 8', at(scene, 1, 0.65), ''],
    ['2 picks: 15', at(scene, 4, 0.45), ''],
    ['3 picks: 4', at(scene, 5, 0.85), ''],
  ];
  return (
    <>
      <Win from={0} to={L[8]}>
        <Win from={0} to={L[2]}><Label x={960} y={100} start={4} size={64} color={C.ink}>count one row of 8 by how many we pick</Label></Win>
        <SeatRow n={8} s={SS} nums={(j) => 2 * j + 1} pos={pos} st={st} />
        {Array.from({ length: 8 }, (_, j) => {
          const p = pos(j);
          if (rem.includes(j) && showDemo && lift > 0.05) return null;
          return <SeatLab key={j} x={p.x + SS / 2} y={rowY + SS + 6} start={4 + j * 3} k={seatLab(j)} />;
        })}
        {showDemo && lift > 0.05 && (
          <Label x={SX + rem.reduce((a, b) => a + b, 0) / rem.length * SP + SS / 2} y={rowY - 190} start={L[2] + 40} size={48} weight={800} color={AMB}>spacers</Label>
        )}
        {tallies.map(([t, s], i) => (
          <Chip key={i} x={250 + i * 470} y={730} start={s} color={i === 2 || i === 3 ? OK : VIO} soft size={52}>{t}</Chip>
        ))}
        <Win from={L[3]} to={at(scene, 3, 0.55)}>
          <Label x={960} y={525} start={at(scene, 3, 0.1)} size={56} color={C.ink}>6 seats left</Label>
        </Win>
        <Win from={L[4]} to={L[5]}><Eq x={960} y={540} tex={T`\binom{6}{2} = 15`} start={L[4] + 4} size={92} color={C.ink} /></Win>
        <Win from={L[5]} to={L[6]}>
          <Label x={960} y={525} start={at(scene, 5, 0.6)} size={52} color={C.ink}>4 seats left, picks 1, 2, 3</Label>
        </Win>
        <Win from={at(scene, 5, 0.75)} to={L[6]}>
          <Eq x={960} y={585} tex={T`\binom{4}{3} = 4`} start={at(scene, 5, 0.8)} size={88} />
        </Win>
        <Win from={L[6]} to={L[7]}>
          <Eq x={880} y={540} tex={T`8 - 6 = 2 < 4`} start={at(scene, 6, 0.2)} size={92} color={RED} />
          <Cross x={1500} y={590} start={at(scene, 6, 0.6)} size={120} />
        </Win>
        <Win from={L[7]}>
          <Eq x={840} y={540} tex={T`1 + 8 + 15 + 4 = 28`} start={at(scene, 7, 0.1)} size={96} color={C.ink} />
          <Tick x={1560} y={552} start={at(scene, 7, 0.7)}> </Tick>
        </Win>
      </Win>
      <Win from={L[8]}>
        <Card x={260} y={200} w={1400} h={460} start={L[8] + 2} color={C.primary} />
        <Label x={960} y={250} start={L[8] + 10} size={68} weight={900} color={VIO} w={1300}>short row → count by size</Label>
        <Label x={960} y={400} start={at(scene, 8, 0.45)} size={68} weight={900} color={C.primary} w={1300}>long row → f(n) rule</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; letter: string; value: string; children: React.ReactNode }> = ({ from, to, letter, value, children }) => (
  <Win from={from} to={to}>
    <Card x={120} y={110} w={1680} h={720} start={from + 2} />
    <Chip x={200} y={140} start={from + 4} color={RED} size={72} center={false}>{letter} · {value}</Chip>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = scene.frames + 400;
  return (
    <>
      <TrapCard from={L[0]} to={L[1]} letter="A" value="28">
        <SeatRow n={8} s={80} nums={(j) => 2 * j + 1} pos={linePos(260, 330, 80, 14)} start={L[0] + 10} st={() => ({ fill: ODDC })} />
        <SeatRow n={8} s={80} nums={(j) => 2 * j + 2} pos={linePos(260, 450, 80, 14)} start={L[0] + 10} st={() => ({ fill: EVENC, op: 0.25 })} />
        <Label x={1280} y={330} start={at(scene, 0, 0.4)} size={60} color={RED} center={false}>one row only</Label>
        <Eq x={960} y={640} tex={T`28`} start={at(scene, 0, 0.5)} size={110} color={RED} />
      </TrapCard>
      <TrapCard from={L[1]} to={L[2]} letter="B" value="56">
        <Eq x={960} y={300} tex={T`28 + 28 = 56`} start={at(scene, 1, 0.3)} size={130} color={RED} />
        <Label x={960} y={520} start={at(scene, 1, 0.55)} size={64} color={OK} weight={900} w={1500}>both rows chosen together: multiply</Label>
      </TrapCard>
      <TrapCard from={L[2]} to={L[4]} letter="C" value="729">
        <Eq x={960} y={290} tex={T`27 \times 27 = 729`} start={at(scene, 2, 0.4)} size={130} color={RED} />
        <Label x={960} y={520} start={L[3] + 6} size={64} color={C.ink} weight={900} w={1500}>28 − 1 = 27: empty pick dropped</Label>
      </TrapCard>
      <TrapCard from={L[4]} to={end} letter="E" value="3025">
        <Win from={L[4]} to={L[5]}>
          <Eq x={960} y={330} tex={T`55 \times 55 = 3025`} start={at(scene, 4, 0.4)} size={130} color={RED} />
        </Win>
        <Win from={L[5]}>
          <Eq x={1230} y={150} tex={T`55 \times 55 = 3025`} start={L[5]} size={76} color={RED} />
          <Eq x={960} y={265} tex={T`1,\ 2,\ 3,\ 5,\ 8,\ 13,\ 21,\ 34,\ 55`} start={at(scene, 5, 0.3)} size={82} color={C.ink} />
          <Eq x={960} y={395} tex={T`f(n) = f(n-1) + f(n-2)`} start={at(scene, 5, 0.45)} size={72} color={VIO} />
          <SeatRow n={4} s={80} nums={(j) => j + 1} pos={linePos(960 - 168, 680, 80, 16)} start={at(scene, 5, 0.6)} st={() => ({ fill: NEU })} />
          <Arc x1={960 - 168 + 40} x2={960 - 168 + 40 + 192} y={680} start={at(scene, 5, 0.7)} color={MET} cross={false} label="forgot gap 4" hmax={90} size={52} />
        </Win>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VS = 86, VG = 12, VX = 84, VP = VS + VG;
const VFULL = (i: number) => ({ x: VX + i * VP, y: 440 });
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1800} sz={54}>
      Use the numbers 1 to 18. No two may differ by 3 or by 6. How many subsets (empty set too)?
    </QCard>
    <SeatRow n={18} s={VS} nums={(i) => i + 1} pos={VFULL} start={at(scene, 1, 0.5)} st={() => ({ fill: NEU })} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={C.primary} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={290} w={1240} sz={52}>
      1 to 18, no two differ by 3 or by 6. How many subsets (empty set too)?
    </QCard>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const RY = [300, 470, 640];
const RCOL = [ODDC, EVENC, '#ffe7c2'];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const k = ease(f, at(scene, 1, 0.3), 50);
  // tile i holds number i+1; row r = (i+1)%3 → remainder 1, 2, 0 mapped to rows 0,1,2
  const rowOf = (i: number) => ((i + 1) % 3 === 0 ? 2 : ((i + 1) % 3) - 1);
  const colOf = (i: number) => Math.floor(i / 3);
  const RS = 100, RP = 124, RX = 360;
  const pos = (i: number) => {
    const a = VFULL(i);
    const b = { x: RX + colOf(i) * RP, y: RY[rowOf(i)] };
    const kk = Math.min(1, Math.max(0, k * 1.4 - 0.4 * (i / 17)));
    return { x: lerp(a.x, b.x, kk), y: lerp(a.y, b.y, kk) };
  };
  const st = (i: number): TS => {
    const n = i + 1;
    let fill: string | undefined = NEU;
    if (k > 0.05) fill = RCOL[rowOf(i)];
    let ring: string | undefined;
    if (f >= L3 && f < L4 + 30 && rowOf(i) === 0 && (n === 4 || n === 7 || n === 10) && k > 0.9) ring = RED;
    return { fill, ring };
  };
  const tags = ['remainder 1', 'remainder 2', 'remainder 0'];
  const rowCx = (j: number) => RX + j * RP + RS / 2;
  return (
    <>
      <Win from={0} to={L5}>
        <Win from={0} to={L2}>
          <Eq x={960} y={110} tex={T`3 \text{ and } 6\text{: multiples of } 3`} start={4} size={96} />
        </Win>
        <SeatRow n={18} s={k > 0 ? lerp(VS, RS, k) : VS} nums={(i) => i + 1} pos={pos} st={st} />
        <Win from={at(scene, 1, 0.75)}>
          {tags.map((t, r) => <Label key={r} x={30} y={RY[r] + 24} start={at(scene, 1, 0.75) + r * 8} size={48} color={C.ink} center={false}>{t}</Label>)}
        </Win>
        <Win from={L3} to={L4}>
          <Arc x1={rowCx(0)} x2={rowCx(1)} y={RY[0]} start={at(scene, 2, 0.25)} label="3" h={42} />
          <Arc x1={rowCx(1)} x2={rowCx(3)} y={RY[0]} start={at(scene, 2, 0.6)} label="6" h={150} />
          <Label x={1110} y={RY[0] + 8} start={at(scene, 2, 0.3)} size={48} color={RED} center={false}>gap 3 = next door</Label>
          <Label x={1110} y={RY[0] + 66} start={at(scene, 2, 0.65)} size={48} color={RED} center={false}>gap 6 = one seat between</Label>
        </Win>
        <Win from={L4}>
          {RY.map((y, r) => <Chip key={r} x={RX + 6 * RP + 20} y={y + 6} start={at(scene, 3, 0.55) + r * 10} color={OK} size={56} center={false}>13</Chip>)}
          <FTable starts={[-3, -3, -3, -3, -3, -3, -3, -3, -3]} hi={6} hiAt={at(scene, 3, 0.2)} />
        </Win>
      </Win>
      <Win from={L5}>
        <Eq x={960} y={260} tex={T`13 \times 13 \times 13`} start={at(scene, 4, 0.2)} size={150} />
        <Eq x={960} y={470} tex={T`= 2197`} start={at(scene, 5, 0.3)} size={170} color={OK} />
        <Tick x={960} y={690} start={at(scene, 5, 0.65)}>three rows, multiply</Tick>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const steps: [string, number, string][] = [
    ['forbidden gaps: all multiples of one number', at(scene, 0, 0.1), C.ink],
    ['→ split by remainders', at(scene, 0, 0.55), VIO],
    ['→ count each row, multiply', at(scene, 1, 0.3), C.primary],
  ];
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={150} y={170} w={1620} h={470} start={2} color={C.primary} />
        <Label x={960} y={200} start={4} size={52} color={MET}>key idea</Label>
        {steps.map(([t, s, c], i) => <Label key={i} x={960} y={290 + i * 120} start={s} size={66} weight={900} color={c}>{t}</Label>)}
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
  'sol1-split': SolSplit,
  'sol1-seats': SolSeats,
  'sol1-small': SolSmall,
  'sol1-rule': SolRule,
  'sol1-build': SolBuild,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 16 tiles in plain order (not the odd/even split), green picks {1,4,10,15}, two banned pairs. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 72, gap = 10, p = s + gap;
  const tpos = (r: number) => (i: number) => ({ x: 7 + i * p, y: r === 0 ? 150 : 350 });
  const picks = [1, 4, 10, 15];
  const st = (r: number) => (i: number): TS => {
    const n = r * 8 + i + 1;
    if (picks.includes(n)) return { fill: OK };
    if (n === 6 || n === 14) return { fill: '#fff', ring: RED, col: RED };
    return { fill: NEU };
  };
  const cxr = (i: number) => 7 + i * p + s / 2;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>3025?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <SeatRow n={8} s={s} nums={(i) => i + 1} pos={tpos(0)} start={-30} st={st(0)} />
        <SeatRow n={8} s={s} nums={(i) => i + 9} pos={tpos(1)} start={-30} st={st(1)} />
        <Arc x1={cxr(3)} x2={cxr(5)} y={150} start={-30} label="2" size={56} />
        <Arc x1={cxr(1)} x2={cxr(5)} y={350 + s} start={-30} down label="4" size={56} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
