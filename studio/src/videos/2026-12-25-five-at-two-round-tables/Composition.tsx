import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-five-at-two-round-tables';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INK = C.ink, RED = C.red, OK = C.green, VIO = C.violet, MUT = C.muted;
const NEVER = 1e9;
const T = String.raw;
const CHOICES = ['20', '30', '50', '60', '100'];
const T1: [number, number] = [620, 540];
const T2: [number, number] = [1300, 540];

const win = (f: number, a: number, b = NEVER) => ease(f, a, 10) * (1 - ease(f, b, 10));
const pulse = (f: number, a: number, b: number) => {
  const x = (f - a) / (b - a);
  return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0;
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ------------------------------------------------------------------ people and tables
const TK: Record<string, string> = { A: '#0cc281', B: '#7b61ff', C: '#f59e0b', D: '#0ea5e9', E: '#ec4899', F: '#64748b', '?': '#a3aab8' };
const NAMES: Record<string, string> = { A: 'Ava', B: 'Ben', C: 'Cal', D: 'Dee', E: 'Eve' };
type Dm = { R: number; ring: number; d: number };
const MAIN: Dm = { R: 130, ring: 190, d: 96 };
const MINI: Dm = { R: 34, ring: 50, d: 44 };
const THUMB: Dm = { R: 95, ring: 135, d: 84 };

/** Seat k of n, clockwise from the top; `rot` turns the whole table by that many seats. */
const seat = (n: number, k: number, rot = 0, ring = 190): [number, number] => {
  const a = ((-90 + (360 * (k + rot)) / n) * Math.PI) / 180;
  return [ring * Math.cos(a), ring * Math.sin(a)];
};

const Tok: React.FC<{ x: number; y: number; t: string; d?: number; op?: number; glow?: number; sc?: number }> = ({ x, y, t, d = 96, op = 1, glow = 0, sc = 1 }) => {
  if (op <= 0) return null;
  const col = TK[t] ?? TK['?'];
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: col, color: '#fff', fontSize: d * 0.54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, transform: `scale(${sc * (1 + 0.14 * glow)})`, boxShadow: glow > 0 ? `0 0 ${30 * glow}px ${col}` : '0 3px 8px rgba(30,40,80,0.18)', border: '3px solid rgba(255,255,255,0.7)', boxSizing: 'border-box' }}>
      {t === '?' ? '?' : t}
    </div>
  );
};

const Pin: React.FC<{ x: number; y: number; op?: number }> = ({ x, y, op = 1 }) => (
  <svg style={{ position: 'absolute', left: x - 22, top: y - 62, opacity: op }} width={44} height={62} viewBox="0 0 44 62">
    <path d="M22 60 C22 60 4 36 4 22 A18 18 0 0 1 40 22 C40 36 22 60 22 60 Z" fill={RED} stroke="#fff" strokeWidth={3} />
    <circle cx={22} cy={22} r={7} fill="#fff" />
  </svg>
);

type TblP = { nameOp?: number; cx: number; cy: number; toks?: string; dm?: Dm; s?: number; rot?: number; dashed?: boolean; op?: number; glow?: number; tokOp?: number[]; tsc?: number; hi?: string; plus?: boolean; pin?: boolean; names?: boolean; seats?: number };
/** A plain round table with tokens around it. Both tables of a seating are always drawn exactly alike. */
const Tbl: React.FC<TblP> = ({ nameOp = 1, cx, cy, toks = '', dm = MAIN, s = 1, rot = 0, dashed, op = 1, glow = 0, tokOp, tsc = 1, hi, plus, pin, names }) => {
  if (op <= 0) return null;
  const n = toks.length;
  const R = dm.R * s, ring = dm.ring * s, d = dm.d * s;
  const sp = (k: number) => seat(n, k, rot, ring);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: cx - R, top: cy - R, width: 2 * R, height: 2 * R, borderRadius: '50%', boxSizing: 'border-box', background: dashed ? 'transparent' : '#e6c08a', border: `${Math.max(2, 7 * s)}px ${dashed ? 'dashed #b8bfcd' : 'solid #c4934f'}`, boxShadow: glow > 0 ? `0 0 ${50 * glow}px ${VIO}` : 'none', transform: `scale(${1 + 0.05 * glow})` }} />
      {plus && n > 0 && range(n).map((k) => {
        const a = ((-90 + (360 * (k + 0.5 + rot)) / n) * Math.PI) / 180;
        const px = cx + ring * Math.cos(a), py = cy + ring * Math.sin(a);
        return <div key={k} style={{ position: 'absolute', left: px - 24, top: py - 24, width: 48, height: 48, borderRadius: '50%', background: '#fff', border: `5px solid ${TK[toks[k]]}`, boxSizing: 'border-box', color: TK[toks[k]], fontSize: 40, fontWeight: 900, lineHeight: '36px', textAlign: 'center' }}>+</div>;
      })}
      {range(n).map((k) => {
        const [dx, dy] = sp(k);
        const o = tokOp ? tokOp[k] ?? 1 : 1;
        const g = hi === toks[k] ? 1 : 0;
        return (
          <div key={k}>
            <Tok x={cx + dx} y={cy + dy} t={toks[k]} d={d} op={o} sc={(tokOp ? 0.6 + 0.4 * o : 1) * tsc} glow={g} />
            {names && nameOp > 0 && NAMES[toks[k]] && o > 0.5 && (
              <div style={{ position: 'absolute', left: cx + dx * 1.0 - 80 + (dx > 1 ? 105 : dx < -1 ? -105 : 0), top: cy + dy + (Math.abs(dx) < 2 ? (dy < 0 ? -90 : 70) : 0) - 24, width: 160, textAlign: 'center', fontSize: 40, fontWeight: 800, color: INK, opacity: o * nameOp }}>{NAMES[toks[k]]}</div>
            )}
          </div>
        );
      })}
      {pin && n > 0 && (() => { const [dx, dy] = sp(0); return <Pin x={cx + dx} y={cy + dy - d / 2 + 6} />; })()}
    </div>
  );
};

type PairP = { spec: string; c1?: [number, number]; c2?: [number, number]; dm?: Dm; s?: number; dashed?: boolean; op?: number; rot1?: number; glow1?: number; glow2?: number; tokOp1?: number[]; tokOp2?: number[]; hi?: string; plus?: boolean; names?: boolean; pin?: boolean };
/** Two identical tables: "ADC|B" = A, D, C clockwise at table 1, B alone at table 2. */
const Pair: React.FC<PairP> = ({ spec, c1 = T1, c2 = T2, dm, s, dashed, op, rot1, glow1, glow2, tokOp1, tokOp2, hi, plus, names, pin }) => {
  const [a, b = ''] = spec.split('|');
  return (
    <>
      <Tbl cx={c1[0]} cy={c1[1]} toks={a} dm={dm} s={s} rot={rot1} dashed={dashed} op={op} glow={glow1} tokOp={tokOp1} hi={hi} plus={plus} names={names} pin={pin} />
      <Tbl cx={c2[0]} cy={c2[1]} toks={b} dm={dm} s={s} dashed={dashed} op={op} glow={glow2} tokOp={tokOp2} hi={hi} plus={plus} names={names} />
    </>
  );
};

/** Mini picture: rounded card 300 × 170 (one table: 180 wide), centred on (x, y), scaled by s. */
const Mini: React.FC<{ x: number; y: number; spec: string; s?: number; op?: number; hi?: string; glow?: number; border?: string; pin?: boolean; fill?: string }> = ({ x, y, spec, s = 1, op = 1, hi, glow = 0, border = C.line, pin, fill = '#fff' }) => {
  if (op <= 0) return null;
  const two = spec.includes('|');
  const w = two ? 300 : 180;
  return (
    <div style={{ position: 'absolute', left: x - (w * s) / 2, top: y - 85 * s, width: w, height: 170, transform: `scale(${s * (1 + 0.06 * glow)})`, transformOrigin: 'top left', opacity: op, background: fill, borderRadius: 24, border: `5px solid ${glow > 0 ? OK : border}`, boxSizing: 'border-box', boxShadow: glow > 0 ? `0 0 ${24 * glow}px ${OK}` : '0 4px 14px rgba(30,40,80,0.08)' }}>
      {two ? <Pair spec={spec} c1={[80, 85]} c2={[220, 85]} dm={MINI} hi={hi} pin={pin} /> : <Tbl cx={90} cy={85} toks={spec} dm={MINI} hi={hi} pin={pin} />}
    </div>
  );
};

// ------------------------------------------------------------------ text pieces
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = INK, w = 900, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, lineHeight: 1.25 }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 56, color, center = true }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, opacity: o, transform: `translateX(-50%) scale(${0.9 + 0.1 * o})`, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Tile: React.FC<{ x: number; y: number; w: number; h?: number; color?: string; fill?: string; start: number; end?: number; glow?: number; size?: number; textColor?: string; children: React.ReactNode }> = ({ x, y, w, h = 90, color = C.line, fill = '#fff', start, end, glow = 0, size = 48, textColor = INK, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 24, background: fill, color: textColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * glow})`, boxShadow: glow > 0 ? `0 0 ${30 * glow}px ${color}` : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Mark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; bad?: boolean }> = ({ x, y, start, end, size = 64, bad }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const sc = 1 + 0.5 * (1 - ease(f, start, 8));
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `scale(${sc})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /> : <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const Chime: React.FC<{ start: number; vol?: number }> = ({ start, vol = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end, color = VIO }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = (da: number) => `${x2 - 26 * Math.cos(a + da)},${y2 - 26 * Math.sin(a + da)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x2 - 6 * Math.cos(a)} y2={y2 - 6 * Math.sin(a)} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polyline points={`${h(0.5)} ${x2},${y2} ${h(-0.5)}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Clockwise ring arrow around a table. */
const Cw: React.FC<{ x: number; y: number; r: number; start: number; end?: number }> = ({ x, y, r, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const p = ease(f, start, 24);
  const a0 = -60, a1 = -60 + 250 * p;
  const pt = (a: number): [number, number] => [x + r * Math.cos((a * Math.PI) / 180), y + r * Math.sin((a * Math.PI) / 180)];
  const [sx, sy] = pt(a0), [ex, ey] = pt(a1);
  const tip = a1 + 90;
  const hd = (da: number) => [ex + 30 * Math.cos(((tip + 180 + da) * Math.PI) / 180), ey + 30 * Math.sin(((tip + 180 + da) * Math.PI) / 180)];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M${sx} ${sy} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${ex} ${ey}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      <polyline points={`${hd(35)[0]},${hd(35)[1]} ${ex},${ey} ${hd(-35)[0]},${hd(-35)[1]}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Choice chips. dim = before they light; hi = frames each lights; bad = frames of ✗ per index; green = index shown green. */
const Chips: React.FC<{ x: number; y: number; dx: number; dy: number; w?: number; size?: number; show: number; dim?: boolean; hi?: number[]; okAt?: number; green?: boolean; bad?: Record<number, number> }> = ({ x, y, dx, dy, w = 320, size = 54, show, dim, hi = [], okAt, green, bad = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const g = hi[i] != null ? pulse(f, hi[i], hi[i] + 40) : 0;
        const ok = i === 2 && (green || (okAt != null && f >= okAt));
        const bd = bad[i] != null && f >= bad[i];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * dx, top: y + i * dy, width: w, boxSizing: 'border-box', ...fadeUp(f, show + i * 4, 10), opacity: ease(f, show + i * 4, 10) * (bd ? 0.5 : dim && g === 0 ? 0.62 : 1), background: ok ? OK : '#fff', color: ok ? '#fff' : INK, border: `5px solid ${ok ? OK : g > 0 ? VIO : 'transparent'}`, borderRadius: 20, padding: '8px 0', textAlign: 'center', fontSize: size, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.08)${g > 0 ? `, 0 0 ${28 * g}px ${VIO}` : ''}`, transform: `scale(${1 + 0.07 * g})` }}>
              <span style={{ color: ok ? '#fff' : MUT, fontSize: size * 0.68, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
            </div>
            {bad[i] != null && <Mark x={x + i * dx + w - 8} y={y + i * dy + 4} start={bad[i]} bad size={56} />}
          </div>
        );
      })}
    </>
  );
};

const QMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

/** The full question card; marks = frames for [five people, two identical round tables, at least one, rotation, how many]. */
const QCard: React.FC<{ y?: number; size?: number; start?: number; marks?: number[] }> = ({ y = 70, size = 44, start = 0, marks }) => {
  const f = useCurrentFrame();
  const m = (i: number) => (marks ? marks[i] : NEVER);
  return (
    <div style={{ position: 'absolute', left: 110, width: 1700, top: y, boxSizing: 'border-box', padding: '22px 40px', background: '#fff', borderRadius: 28, fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <QMark on={m(0)}>Five people</QMark> sit at <QMark on={m(1)}>two identical round tables</QMark>. Each table must have <QMark on={m(2)}>at least one person</QMark>, and a table can hold any number of people. At each table, two seatings are the same if <QMark on={m(3)}>one is a rotation of the other</QMark>. <QMark on={m(4)}>In how many ways can they sit?</QMark>
    </div>
  );
};

/** Helper strip, top right: the three one-table counts, kept through the case scenes. */
const Strip: React.FC<{ show?: number[]; glow?: number[] }> = ({ show = [0, 0, 0], glow = [] }) => {
  const f = useCurrentFrame();
  const L = ['4 people: 6 seatings', '3 people: 2 seatings', '2 people: 1 seating'];
  return (
    <>
      {L.map((t, i) => {
        const g = glow[i] != null ? pulse(f, glow[i], glow[i] + 40) : 0;
        return <Tile key={i} x={1280} y={96 + 66 * i} w={600} h={60} color={g > 0 ? OK : VIO} start={show[i]} size={42} glow={g}>{t}</Tile>;
      })}
    </>
  );
};

// ------------------------------------------------------------------ scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p1 = pulse(f, L(1, 0.02), L(1, 0.3));
  const pop = pulse(f, L(1, 0.45), L(1, 0.8));
  return (
    <>
      <Pair spec="AB|CDE" glow1={p1} glow2={p1} />
      {/* tokens pop on "five people" */}
      <div style={{ position: 'absolute', inset: 0, opacity: pop > 0 ? 1 : 0 }}>
        {[...'AB'].map((t, k) => { const [dx, dy] = seat(2, k); return <Tok key={t} x={T1[0] + dx} y={T1[1] + dy} t={t} glow={pop} sc={1} />; })}
        {[...'CDE'].map((t, k) => { const [dx, dy] = seat(3, k); return <Tok key={t} x={T2[0] + dx} y={T2[1] + dy} t={t} glow={pop} />; })}
      </div>
      <Tile x={810} y={110} w={300} h={170} color={C.line} start={0} size={110}>100</Tile>
      <Mark x={1075} y={130} start={L(0, 0.5)} bad size={110} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const turn = ease(f, L(2, 0.35), 22) - ease(f, L(2, 0.7), 22);
  return (
    <>
      <QCard y={110} marks={[L(0, 0.05), L(0, 0.45), L(1, 0.5), L(2, 0.55), L(3, 0.2)]} />
      <Pair spec="ABC|DE" c1={[760, 575]} c2={[1160, 575]} s={0.5} rot1={turn} />
      <Chips x={110} y={730} dx={345} dy={0} show={0} dim hi={[L(5, 0.18), L(5, 0.32), L(5, 0.46), L(5, 0.6), L(5, 0.74)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const names = [0.12, 0.28, 0.42, 0.58, 0.72];
  const tokOp = (off: number) => (k: number) => ease(f, L(0, names[k + off]), 12);
  const rot = ease(f, L(1, 0.3), 30);
  const sw = ease(f, L(2, 0.28), 44);
  const arc = Math.sin(sw * Math.PI) * 210;
  const c1: [number, number] = [lerp(T1[0], T2[0], sw), T1[1] - arc];
  const c2: [number, number] = [lerp(T2[0], T1[0], sw), T2[1] + arc];
  const tri = [0, 1, 2].map((k) => seat(3, k, rot, 190));
  return (
    <>
      {/* thin arcs A→B→C→A, turning with the table */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, L(1, 0.05), L(2, 0.0)) }} width={1920} height={1080}>
        {tri.map(([x, y], k) => { const [x2, y2] = tri[(k + 1) % 3]; return <line key={k} x1={T1[0] + x} y1={T1[1] + y} x2={T1[0] + x2} y2={T1[1] + y2} stroke={VIO} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />; })}
      </svg>
      <Tbl cx={c1[0]} cy={c1[1]} toks="ABC" rot={rot} tokOp={[0, 1, 2].map(tokOp(0))} names nameOp={1 - ease(f, L(0, 0.78), 8)} glow={pulse(f, L(0, 0.8), L(0, 1.0))} />
      <Tbl cx={c2[0]} cy={c2[1]} toks="DE" tokOp={[0, 1].map(tokOp(3))} names nameOp={1 - ease(f, L(0, 0.78), 8)} />
      <Cw x={T1[0]} y={T1[1]} r={265} start={L(0, 0.82)} end={L(1, 0.8)} />
      <Pillx x={T1[0]} y={760} start={L(1, 0.7)} end={L(2, 0)} color={OK}>same</Pillx>
      <Pillx x={960} y={760} start={L(2, 0.7)} color={OK}>same</Pillx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={70} size={40} />
    <Chips x={110} y={325} dx={345} dy={0} show={0} size={46} dim />
    <Countdown scene={scene} seconds={5} x={960} y={715} tick={TICK} />
  </>
);

const Splits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, L(1, 0.0), 12);
  // "4 + 1" card flips and lands on "1 + 4"
  const p = ease(f, L(2, 0.35), 34);
  const fx = lerp(960, 620, p), fy = lerp(640, 495, p);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - a }}>
        {range(5).map((i) => <Tok key={i} x={560 + 200 * i} y={240} t={'ABCDE'[i]} op={ease(f, 4 + i * 4, 10)} />)}
        <Pair spec="|" dashed />
      </div>
      <Tile x={360} y={330} w={520} h={330} color={VIO} start={L(1, 0.15)} size={56} textColor={VIO}><div style={{ position: 'absolute', top: 18 }}>1 + 4</div></Tile>
      <Tile x={1040} y={330} w={520} h={330} color={VIO} start={L(1, 0.5)} size={56} textColor={VIO}><div style={{ position: 'absolute', top: 18 }}>2 + 3</div></Tile>
      <Mini x={620} y={545} spec="?|????" s={1.2} op={win(f, L(1, 0.15))} />
      <Mini x={1300} y={545} spec="??|???" s={1.2} op={win(f, L(1, 0.5))} />
      {f >= L(2, 0.05) && (
        <div style={{ position: 'absolute', left: fx - 260, top: fy - 165 + (p < 1 ? 0 : 0), width: 520, height: 330, opacity: ease(f, L(2, 0.05), 10), transform: `rotateY(${p * 180}deg)`, perspective: 800 }}>
          <div style={{ width: 520, height: 330, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 24, background: '#fff', transform: p > 0.5 ? 'scaleX(-1)' : 'none', fontSize: 56, fontWeight: 900, color: VIO, textAlign: 'center', paddingTop: 18 }}>
            {p > 0.5 ? '1 + 4' : '4 + 1'}
            <div style={{ position: 'absolute', left: 0, top: 80, width: 520, height: 230 }}>
              <Mini x={260} y={135} spec={p > 0.5 ? '?|????' : '????|?'} s={1.2} border="transparent" />
            </div>
          </div>
        </div>
      )}
      <Pillx x={960} y={730} start={L(2, 0.85)} color={VIO}>2 cases</Pillx>
    </>
  );
};

const Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX = 560, CY = 440;
  const rot = ease(f, L(1, 0.15), 34);
  const pinOn = ease(f, L(1, 0.62), 10);
  const lift = ease(f, L(2, 0.05), 24);
  const tray = [[360, 770], [560, 770], [760, 770]];
  const orders = ['ABCD', 'ABDC', 'ACBD', 'ACDB', 'ADBC', 'ADCB'];
  const left = f < L(3, 0) ? 'BCDA' : f < L(4, 0) ? 'ABCD' : f < L(5, 0) ? 'ABC' : 'AB';
  const stage1 = f < L(3, 0);
  return (
    <>
      <Tbl cx={CX} cy={CY} toks={stage1 ? 'BCDA' : left} rot={stage1 ? rot : 0} dm={MAIN} op={1}
        tokOp={stage1 ? [1 - lift, 1 - lift, 1 - lift, 1] : undefined} pin={false} s={1} />
      {/* A pinned: after the turn A is the token at seat 3 + rot = 4 ≡ 0 */}
      <Pin x={CX} y={CY - 190 - 42} op={pinOn} />
      {/* tray */}
      <div style={{ position: 'absolute', left: 240, top: 720, width: 640, height: 100, borderRadius: 24, background: '#eef0f6', border: `4px dashed ${C.line}`, opacity: win(f, L(2, 0), L(3, 0)) }} />
      {[...'BCD'].map((t, i) => <Tok key={t} x={lerp(CX + seat(4, i + 1, 0)[0], tray[i][0], lift)} y={lerp(CY + seat(4, i + 1, 0)[1], tray[i][1], lift)} t={t} d={80} op={lift > 0 && f < L(3, 0) ? 1 : 0} />)}
      {/* seats after A glow with 3, 2, 1 */}
      {stage1 && f >= L(2, 0.25) && [1, 2, 3].map((k) => {
        const [dx, dy] = seat(4, k, 0);
        const t0 = L(2, 0.3 + 0.2 * (k - 1));
        const g = pulse(f, t0, t0 + 40);
        return (
          <div key={k} style={{ position: 'absolute', left: CX + dx - 48, top: CY + dy - 48, width: 96, height: 96, borderRadius: '50%', border: `6px dashed ${VIO}`, boxSizing: 'border-box', background: g > 0 ? C.violetSoft : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, t0, 8), transform: `scale(${1 + 0.18 * g})` }}>{4 - k}</div>
        );
      })}
      {/* right panel */}
      <Eq x={1340} y={110} tex={T`3 \times 2 \times 1 = 6`} start={L(3, 0.25)} end={L(4, 0)} size={64} />
      {orders.map((o, i) => <Mini key={o} x={1040 + 200 * (i % 3)} y={300 + 190 * Math.floor(i / 3)} spec={o} op={win(f, L(3, 0.3 + 0.05 * i), L(4, 0))} />)}
      <Lbl x={1340} y={650} w={800} center size={50} color={VIO} start={L(3, 0.6)} end={L(4, 0)}>4 people: 6 seatings</Lbl>

      <Mini x={1200} y={300} spec="ABC" op={win(f, L(4, 0.25), L(5, 0))} />
      <Mini x={1480} y={300} spec="ACB" op={win(f, L(4, 0.45), L(5, 0))} />
      <Lbl x={1340} y={650} w={800} center size={50} color={VIO} start={L(4, 0.6)} end={L(5, 0)}>3 people: 2 seatings</Lbl>

      <Mini x={1340} y={300} spec="AB" op={win(f, L(5, 0.3), L(5, 0.82))} />
      <Lbl x={1340} y={650} w={800} center size={50} color={VIO} start={L(5, 0.6)} end={L(5, 0.82)}>2 people: 1 seating</Lbl>
      <Strip show={[L(5, 0.85), L(5, 0.88), L(5, 0.91)]} />
    </>
  );
};

const Case1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const who = Math.max(0, Math.min(4, Math.floor((f - L(0, 0.08)) / (scene.lines[0].frames * 0.17))));
  const lone = 'ABCDE'[who];
  const rest = [...'ABCDE'].filter((c) => c !== lone).join('');
  return (
    <>
      <Pair spec={`${lone}|${rest}`} />
      <Lbl x={960} y={90} w={300} center size={96} color={VIO} weight={900} start={L(0, 0.08)} end={L(1, 0)}>{who + 1}</Lbl>
      <Eq x={80} y={130} tex="5" start={L(0, 0.88)} end={L(1, 0.1)} size={60} center={false} />
      <Eq x={80} y={130} tex={T`5 \times 6 = 30`} start={L(1, 0.3)} size={60} center={false} />
      <Tile x={80} y={215} w={420} h={84} color={OK} start={L(1, 0.55)} size={50}>1 + 4: 30</Tile>
      <Strip show={[0, 0, 0]} glow={[L(1, 0.15)]} />
    </>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const merge = ease(f, L(1, 0.4), 22);
  return (
    <>
      <Tbl cx={T1[0]} cy={T1[1]} toks="" dashed />
      {[0, 1].map((k) => { const [dx, dy] = seat(2, k); return <Tok key={k} x={T1[0] + dx} y={T1[1] + dy} t={k ? 'B' : 'A'} op={ease(f, L(0, 0.35 + 0.3 * k), 10)} />; })}
      <Tbl cx={T2[0]} cy={T2[1]} toks="" dashed />
      {[0, 1, 2].map((k) => { const [dx, dy] = seat(3, k); return <Tok key={k} x={T2[0] + dx} y={T2[1] + dy} t="?" op={ease(f, L(0, 0.55 + 0.1 * k), 10) * 0.6} />; })}
      <Lbl x={T1[0] + 105} y={T1[1] - 190 - 30} w={90} center size={64} color={VIO} weight={900} start={L(0, 0.35)}>5</Lbl>
      <Lbl x={T1[0] + 105} y={T1[1] + 190 - 30} w={90} center size={64} color={VIO} weight={900} start={L(0, 0.65)}>4</Lbl>
      <Eq x={80} y={125} tex={T`5 \times 4 = 20`} start={L(1, 0.12)} size={56} center={false} />
      {/* "A then B" and "B then A" merge into the pair {A, B} */}
      <Tile x={lerp(660, 800, merge)} y={205} w={220} h={64} color={VIO} start={L(1, 0.2)} end={L(1, 0.66)} size={38}>A then B</Tile>
      <Tile x={lerp(1060, 920, merge)} y={205} w={220} h={64} color={VIO} start={L(1, 0.3)} end={L(1, 0.66)} size={38}>B then A</Tile>
      <Tile x={810} y={205} w={300} h={64} color={OK} start={L(1, 0.68)} size={42}>pair {'{A, B}'}</Tile>
      <Eq x={80} y={195} tex={T`20 \div 2 = 10`} start={L(1, 0.58)} size={56} center={false} />
      <Lbl x={440} y={203} w={260} size={48} color={OK} start={L(1, 0.85)}>10 pairs</Lbl>
      <Eq x={80} y={265} tex={T`10 \times 1 \times 2 = 20`} start={L(2, 0.35)} size={56} center={false} />
      <Tile x={40} y={360} w={340} h={80} color={OK} start={L(2, 0.7)} size={44}>2 + 3: 20</Tile>
      <Eq x={1000} y={750} tex={T`30 + 20 =`} start={L(3, 0.33)} size={64} />
      <Eq x={1215} y={750} tex="50" start={L(3, 0.62)} size={64} color={OK} />
      <Strip show={[0, 0, 0]} glow={[NEVER, L(2, 0.5), L(2, 0.35)]} />
      <Chips x={1720} y={330} dx={0} dy={80} w={170} size={46} show={0} okAt={L(3, 0.97)} />
      <Chime start={L(3, 0.97)} />
    </>
  );
};

const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const queue = 1 - ease(f, L(1, 0.0), 12);
  const nx = f < L(1, 0.3) ? 300 : f < L(1, 0.62) ? lerp(300, 810, ease(f, L(1, 0.3), 24)) : lerp(810, 1300, ease(f, L(1, 0.62), 28));
  const ny = f < L(1, 0.3) ? 480 : f < L(1, 0.62) ? 480 : lerp(480, 290, ease(f, L(1, 0.62), 28));
  const lift = ease(f, L(3, 0.15), 22);
  return (
    <>
      {/* door and queue */}
      <div style={{ position: 'absolute', left: 40, top: 100, width: 170, height: 700, borderRadius: 24, background: '#eef0f6', border: `4px solid ${C.line}`, opacity: queue }} />
      {range(5).map((i) => <Tok key={i} x={125} y={170 + 140 * i} t={'ABCDE'[i]} d={88} op={queue * ease(f, 4 + i * 12, 10)} glow={pulse(f, L(0, 0.35 + 0.12 * i), L(0, 0.35 + 0.12 * i) + 30)} />)}
      {f < L(1, 0) ? null : f < L(2, 0) ? (
        <>
          <Tbl cx={T1[0] + 100} cy={480} toks="AB" />
          <Tbl cx={T2[0] + 100} cy={480} toks="" dashed />
          <Tok x={nx + 100} y={ny} t="?" />
          <Pillx x={T1[0] + 100} y={745} start={L(1, 0.3)} end={L(1, 0.62)} color={VIO} size={42}>option 1: squeeze in</Pillx>
          <Pillx x={T2[0] + 100} y={745} start={L(1, 0.65)} color={VIO} size={42}>option 2: start table</Pillx>
        </>
      ) : f < L(3, 0) ? (
        <>
          <Tbl cx={960} cy={500} toks="ABC" plus />
          <Lbl x={960} y={730} w={1200} center size={46} color={VIO} start={L(2, 0.5)}>one "+" after each person: 3 spots</Lbl>
        </>
      ) : (
        <>
          <Tbl cx={560} cy={500} toks="ABC" />
          <Tok x={560 + 190 * Math.cos((-30 * Math.PI) / 180)} y={500 + 190 * Math.sin((-30 * Math.PI) / 180) - lift * 140} t="?" op={1 - ease(f, L(3, 0.35), 14)} sc={1 + 0.2 * lift} />
          <Arrow x1={800} y1={500} x2={1130} y2={500} start={L(3, 0.45)} />
          <Mini x={1400} y={500} spec="ABC|" s={1.3} op={ease(f, L(3, 0.5), 12)} />
          <Lbl x={1400} y={650} w={600} center size={46} color={VIO} start={L(3, 0.6)}>only one earlier picture</Lbl>
        </>
      )}
    </>
  );
};

const SLOT = [460, 960, 1460];
const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const first = win(f, 0, L(1, 0.2));
  return (
    <>
      <Mini x={960} y={330} spec="A|B" s={1.4} op={first} />
      <Mini x={SLOT[0]} y={330} spec="AC|B" s={1.4} hi="C" op={ease(f, L(1, 0.3), 12)} />
      <Mini x={SLOT[1]} y={330} spec="A|BC" s={1.4} hi="C" op={ease(f, L(1, 0.5), 12)} />
      <Mini x={SLOT[2]} y={330} spec="AB|C" s={1.4} op={ease(f, L(2, 0.1), 12)} />
      <Eq x={960} y={560} tex="1" start={L(0, 0.5)} end={L(1, 0.7)} size={90} />
      <Eq x={960} y={560} tex="2" start={L(1, 0.72)} end={L(2, 0.5)} size={90} />
      <Eq x={960} y={560} tex={T`2 + 1 = 3`} start={L(2, 0.55)} size={90} color={OK} />
    </>
  );
};

const KIDS: string[][] = [['ADC|B', 'ACD|B', 'AC|BD'], ['AD|BC', 'A|BDC', 'A|BCD'], ['ADB|C', 'ABD|C', 'AB|CD']];
const PARENT = ['AC|B', 'A|BC', 'AB|C'];
const GC = [350, 960, 1570];
const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {PARENT.map((p, i) => <Mini key={p} x={GC[i]} y={250} spec={p} s={1.1} />)}
      {KIDS.map((ks, i) => ks.map((k, j) => {
        const t0 = L(0, 0.15 + 0.07 * (i * 3 + j));
        return <Mini key={k} x={GC[i] - 192 + 192 * j} y={440 + 20 * (1 - ease(f, t0, 12))} spec={k} s={0.62} hi="D" op={ease(f, t0, 12)} />;
      }))}
      <Eq x={960} y={535} tex={T`3 \times 3 = 9`} start={L(0, 0.75)} size={64} />
      <Lbl x={330} y={650} w={400} center size={44} color={VIO} start={L(1, 0.15)}>Dee alone</Lbl>
      <Mini x={250} y={760} spec="ABC|D" s={0.62} op={ease(f, L(1, 0.25), 12)} />
      <Mini x={470} y={760} spec="ACB|D" s={0.62} op={ease(f, L(1, 0.38), 12)} />
      <Eq x={1100} y={720} tex={T`9 + 2 = 11`} start={L(1, 0.6)} size={72} color={OK} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = ['ABCD', 'ABDC', 'ACBD', 'ACDB', 'ADBC', 'ADCB'];
  return (
    <>
      {/* L0: the 11 pictures in a stack; one shows four + marks */}
      <div style={{ opacity: win(f, 0, L(1, 0)) }}>
        {range(4).map((i) => <Mini key={i} x={230 + 12 * i} y={160 + 10 * i} spec="ABD|C" s={0.6} />)}
        <Lbl x={230} y={250} w={300} center size={52} color={VIO} start={L(0, 0.2)}>11 pictures</Lbl>
      </div>
      <Pair spec="ABD|C" plus op={win(f, L(0, 0.4), L(1, 0))} />
      <Eq x={960} y={730} tex={T`11 \times 4 = 44`} start={L(0, 0.78)} end={L(1, 0)} size={64} />

      {/* L1: Eve alone */}
      <Pair spec="E|ABCD" op={win(f, L(1, 0.05), L(2, 0))} />
      {six.map((o, i) => <Mini key={o} x={560 + 230 * i} y={195} spec={o} s={0.78} op={win(f, L(1, 0.3 + 0.05 * i), L(2, 0))} />)}
      <Eq x={906} y={480} tex="6" start={L(1, 0.7)} end={L(2, 0)} size={96} />

      {/* L2 / L3 */}
      <Eq x={960} y={300} tex={T`44 + 6 = 50`} start={L(2, 0.2)} size={110} color={OK} />
      <Tile x={660} y={470} w={600} h={96} color={OK} start={L(2, 0.5)} size={52}>Solution 1: 50</Tile>
      <Chime start={L(2, 0.95)} vol={0.15} />
      <Pillx x={560} y={680} start={L(3, 0.2)} color={VIO} size={46}>small group: list the splits</Pillx>
      <Pillx x={1360} y={680} start={L(3, 0.55)} color={VIO} size={46}>bigger group: one at a time</Pillx>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = ['CDE', 'CED', 'DCE', 'DEC', 'ECD', 'EDC'];
  const fold = ease(f, L(3, 0.1), 24);
  const tags = ease(f, L(5, 0.0), 14);
  const slide = ease(f, L(5, 0.12), 30);
  const pA = f >= L(1, 0) ? 1 : 0;
  return (
    <>
      <Chips x={300} y={120} dx={300} dy={0} w={280} show={0} size={44} green bad={{ 0: L(0, 0.9), 1: L(1, 0.9), 3: L(3, 0.9), 4: L(5, 0.85) }} />
      {/* A and B */}
      <Tile x={300} y={235} w={600} h={110} color={pA ? C.line : OK} fill={pA ? '#eef0f5' : '#fff'} textColor={pA ? MUT : INK} start={L(0, 0.15)} end={L(2, 0)} size={48} glow={pA ? 0 : 1}>2 + 3: 20</Tile>
      <Tile x={1020} y={235} w={600} h={110} color={pA ? OK : C.line} fill={pA ? '#fff' : '#eef0f5'} textColor={pA ? INK : MUT} start={L(0, 0.15)} end={L(2, 0)} size={48} glow={pA ? 1 : 0}>1 + 4: 30</Tile>
      <Lbl x={1320} y={375} w={600} center size={48} color={RED} start={L(0, 0.55)} end={L(1, 0)}>30 missing</Lbl>
      <Lbl x={600} y={375} w={600} center size={48} color={RED} start={L(1, 0.55)} end={L(2, 0)}>20 missing</Lbl>
      <Pair spec="|" dashed s={0.5} c1={[600, 600]} c2={[1320, 600]} op={win(f, L(0, 0.2), L(2, 0)) * 0.0} />
      {/* D */}
      <Eq x={960} y={210} tex={T`10 \times 6 = 60`} start={L(2, 0.12)} end={L(3, 0)} size={64} color={RED} />
      {six.map((o, i) => (
        <div key={o} style={{ opacity: win(f, L(2, 0.3 + 0.07 * i), L(3, 0.1)) }}>
          {[...o].map((t, k) => <Tok key={k} x={470 + 500 * (i % 3) + 80 * k - 80 + 40} y={400 + 120 * Math.floor(i / 3)} t={t} d={66} />)}
        </div>
      ))}
      <Tbl cx={640} cy={450} toks="CDE" s={0.6} op={fold * win(f, 0, L(4, 0))} />
      <Tbl cx={1280} cy={450} toks="CED" s={0.6} op={fold * win(f, 0, L(4, 0))} />
      <Lbl x={960} y={640} w={1200} center size={50} color={VIO} start={L(3, 0.2)} end={L(4, 0)}>6 orders make only 2 seatings</Lbl>
      <Tile x={560} y={730} w={800} h={84} color={C.line} fill="#eef0f5" textColor={MUT} start={L(3, 0.6)} end={L(4, 0)} size={44}>1 + 4: a whole case missing</Tile>
      {/* E */}
      <Mini x={lerp(500, 960, slide)} y={390} spec="AB|CDE" s={1.6} op={win(f, L(4, 0.1))} />
      <Mini x={lerp(1420, 960, slide)} y={390} spec="CDE|AB" s={1.6} op={win(f, L(4, 0.2))} />
      <div style={{ opacity: 1 - tags, transform: `translateY(${tags * 60}px)` }}>
        <Pillx x={500 - 110} y={540} start={L(4, 0.55)} color={VIO} size={40}>left</Pillx>
        <Pillx x={500 + 110} y={540} start={L(4, 0.55)} color={VIO} size={40}>right</Pillx>
        <Pillx x={1420 - 110} y={540} start={L(4, 0.55)} color={VIO} size={40}>left</Pillx>
        <Pillx x={1420 + 110} y={540} start={L(4, 0.55)} color={VIO} size={40}>right</Pillx>
      </div>
      <Eq x={960} y={610} tex="100" start={L(4, 0.7)} end={L(5, 0.45)} size={96} color={RED} />
      <Eq x={960} y={600} tex={T`100 \div 2 = 50`} start={L(5, 0.45)} size={80} color={OK} />
      <Pillx x={960} y={730} start={L(5, 0.3)} color={OK} size={44}>same seating</Pillx>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tile x={760} y={30} w={400} h={86} color={VIO} start={L(0, 0.2)} size={52} textColor={VIO}>6 people</Tile>
      {range(6).map((i) => <Tok key={i} x={485 + 190 * i} y={240} t={'ABCDEF'[i]} op={ease(f, L(0, 0.2 + 0.1 * i), 10)} />)}
      <Pair spec="|" dashed />
      <Lbl x={960} y={500} w={400} center size={96} color={VIO} weight={900} start={L(1, 0.7)}>= ?</Lbl>
      <Lbl x={960} y={725} w={1600} center size={46} start={L(1, 0.1)}>at least one person at each table</Lbl>
      <Lbl x={960} y={790} w={1600} center size={46} start={L(1, 0.45)}>spins: still the same</Lbl>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={960} y={60} w={1700} center size={56} start={0}>6 people, 2 identical round tables</Lbl>
    <Lbl x={960} y={140} w={1700} center size={52} color={VIO} start={4}>at least one person at each table</Lbl>
    <Pair spec="|" dashed s={0.4} c1={[760, 290]} c2={[1160, 290]} />
    <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = [420, 960, 1500];
  const merge = ease(f, L(4, 0.3), 24);
  const fade = 1 - ease(f, L(7, 0), 12);
  const hd = (c: number, txt: string, a: number) => <Tile x={X[c] - 130} y={120} w={260} h={76} color={VIO} start={a} size={52} textColor={VIO}>{txt}</Tile>;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
        {hd(0, '1 + 5', L(0, 0))}
        <Mini x={X[0]} y={280} spec="ABCDE|F" s={0.85} pin op={win(f, L(0, 0.1))} />
        <Eq x={X[0]} y={365} tex={T`4 \times 3 \times 2 \times 1 = 24`} start={L(0, 0.55)} size={50} />
        <Eq x={X[0]} y={445} tex={T`6 \times 24 = 144`} start={L(1, 0.5)} size={56} color={OK} />

        {hd(1, '2 + 4', L(2, 0))}
        <Mini x={X[1]} y={280} spec="AB|CDEF" s={0.85} op={win(f, L(2, 0.1))} />
        <Eq x={X[1]} y={365} tex={T`6 \times 5 = 30`} start={L(2, 0.3)} size={50} />
        <Eq x={X[1]} y={445} tex={T`30 \div 2 = 15`} start={L(2, 0.55)} size={50} />
        <Eq x={X[1]} y={525} tex={T`15 \times 6 = 90`} start={L(2, 0.82)} size={56} color={OK} />
        <Lbl x={X[1]} y={600} w={500} center size={40} color={MUT} start={L(2, 0.82)}>pair: ×1</Lbl>

        {hd(2, '3 + 3', L(3, 0))}
        <Mini x={X[2]} y={280} spec="ABC|DEF" s={0.85} op={win(f, L(3, 0.1))} />
        <Eq x={X[2]} y={365} tex={T`6 \times 5 \times 4 = 120`} start={L(3, 0.35)} size={50} />
        <Eq x={X[2]} y={445} tex={T`120 \div 6 = 20`} start={L(3, 0.7)} size={50} />
        <Eq x={X[2]} y={535} tex={T`20 \div 2 = 10`} start={L(4, 0.6)} size={50} />
        <Eq x={X[2]} y={610} tex={T`10 \times 2 \times 2 = 40`} start={L(5, 0.3)} size={56} color={OK} />

        <Eq x={600} y={765} tex={T`144 + 90 + 40 =`} start={L(6, 0.2)} size={64} center={false} />
      </div>
      <Mini x={lerp(330, 515, merge)} y={650} spec="ABC|DEF" op={win(f, L(4, 0.0), L(6, 0.1))} />
      <Mini x={lerp(700, 515, merge)} y={650} spec="DEF|ABC" op={win(f, L(4, 0.1), L(6, 0.1))} />
      <Lbl x={1160} y={758} w={400} size={80} color={OK} weight={900} start={L(6, 0.88)} end={L(7, 0)}>274</Lbl>
      <Chime start={L(6, 0.95)} />
      <Eq x={960} y={350} tex={T`50 \times 5 + 24 = 274`} start={L(7, 0.25)} size={96} color={OK} />
      <Lbl x={670} y={460} w={400} center size={44} color={VIO} start={L(7, 0.45)}>squeeze in</Lbl>
      <Lbl x={1025} y={460} w={400} center size={44} color={VIO} start={L(7, 0.6)}>alone</Lbl>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, L(1, 0.7), 36);
  const arc = Math.sin(sw * Math.PI) * 210;
  return (
    <>
      <div style={{ opacity: 1 - ease(f, L(1, 0), 10) }}>
        <Tbl cx={960} cy={480} toks="ABCDE" tokOp={range(5).map((k) => (k === 0 ? 1 : ease(f, L(0, 0.35 + 0.12 * k), 12)))} pin />
      </div>
      <Tile x={470} y={60} w={320} h={86} color={VIO} start={L(1, 0.1)} size={54} textColor={VIO}>1 + 4</Tile>
      <Tile x={1130} y={60} w={320} h={86} color={VIO} start={L(1, 0.25)} size={54} textColor={VIO}>2 + 3</Tile>
      <Tbl cx={lerp(T1[0], T2[0], sw)} cy={T1[1] - arc} toks="AB" op={ease(f, L(1, 0.4), 10)} />
      <Tbl cx={lerp(T2[0], T1[0], sw)} cy={T2[1] + arc} toks="CDE" op={ease(f, L(1, 0.4), 10)} />
      <Pillx x={960} y={740} start={L(1, 0.9)} color={OK}>same</Pillx>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-splits': Splits,
  'sol1-spin': Spin,
  'sol1-case1': Case1,
  'sol1-case2': Case2,
  'sol2-idea': Idea,
  'sol2-three': Three,
  'sol2-four': Four,
  'sol2-five': Five,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: two identical tables placed diagonally (A B at one, C D E at the other), one clockwise arrow around the second. */
export const Thumb: React.FC = () => {
  const c1: [number, number] = [210, 215], c2: [number, number] = [455, 455];
  const r = 195;
  const pt = (a: number): [number, number] => [c2[0] + r * Math.cos((a * Math.PI) / 180), c2[1] + r * Math.sin((a * Math.PI) / 180)];
  const [sx, sy] = pt(-170), [ex, ey] = pt(-20);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="a" style={{ color: RED, whiteSpace: 'nowrap' }}>Ways?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660, marginLeft: -40 }}>
        <Pair spec="AB|CDE" c1={c1} c2={c2} dm={THUMB} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={660}>
          <path d={`M${sx} ${sy} A${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <polyline points={`${ex - 34},${ey - 8} ${ex + 4},${ey + 10} ${ex - 14},${ey + 44}`} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </ThumbFrame>
  );
};
