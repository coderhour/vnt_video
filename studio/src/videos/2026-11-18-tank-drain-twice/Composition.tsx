import { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Card, ChoiceChip, ChoiceRow, Chime, Eq, ERR, GRN, MarkIcon, OK, Say, SLUG, Tag, TICK, VIO } from './parts';

export { SLUG };

const JC = '#f5a524'; // juice
const WC = '#7cc4f5'; // water
const STAYS = '{\\color{#7b61ff}\\text{stays}}';
const KEEP = '{\\color{#7b61ff}\\text{keep}}';
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const CH = [7, 14, 16, 24, 28];

const Q = (
  <>
    A 64-liter tank is full of pure juice. Some liters are drained, and the tank is refilled with water and stirred. Then the same number of liters is
    drained again, and the tank is refilled with water. Now the tank holds 36 liters of juice. How many liters were drained each time?
  </>
);

// ---------- the 8 x 8 tank (64 one-liter cells) ----------
const P = 66; // cell pitch
const CS = 60; // cell size
const TX = 120;
const TY = 160;
const TP = 34; // tray pitch
const TCS = 30;
const T1 = { x: 700, y: 230 };
const T2 = { x: 700, y: 410 };
const slot = (t: { x: number; y: number }, i: number) => ({ x: t.x + (i % 8) * TP, y: t.y + Math.floor(i / 8) * TP });

/** Stirred layout: every row holds exactly k water cells (seeded, deterministic). */
const stirLayout = (k: number) => {
  const J: [number, number][] = [];
  const W: [number, number][] = [];
  for (let r = 0; r < 8; r++) {
    const rnd = mulberry32(11 + r * 31 + k * 7);
    const cols = range(8);
    for (let i = 7; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [cols[i], cols[j]] = [cols[j], cols[i]];
    }
    const ws = new Set(cols.slice(0, k));
    for (let c = 0; c < 8; c++) (ws.has(c) ? W : J).push([r, c]);
  }
  return { J, W };
};

const Frame: React.FC<{ start?: number; end?: number }> = ({ start = -10, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <div style={{ position: 'absolute', left: TX - 14, top: TY - 14, width: 8 * P - 6 + 28, height: 8 * P - 6 + 28, boxSizing: 'border-box', border: '8px solid #4a5060', borderRadius: 24, background: 'rgba(255,255,255,0.7)', opacity: o }} />;
};

const Cell: React.FC<{ x: number; y: number; s?: number; color: string; o?: number; ring?: number }> = ({ x, y, s = 1, color, o = 1, ring = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: CS, height: CS, borderRadius: 10, background: color, opacity: o, transform: `scale(${s})`, transformOrigin: '0 0', boxShadow: ring > 0.02 ? `0 0 0 ${Math.round(9 * ring)}px #1c5fa8` : undefined }} />
);

const TrayBox: React.FC<{ t: { x: number; y: number }; rows: number; start: number; label: string; end?: number }> = ({ t, rows, start, label, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <>
      <div style={{ position: 'absolute', left: t.x - 10, top: t.y - 10, width: 8 * TP + 14, height: rows * TP + 14, border: `4px dashed ${C.muted}`, borderRadius: 14, boxSizing: 'border-box', opacity: o }} />
      <div style={{ position: 'absolute', left: t.x - 10, top: t.y - 58, fontSize: 36, fontWeight: 800, color: C.muted, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};

/** Drain k rows -> refill with water -> stir (even layout) -> drain k rows again. Frames are scene-relative. */
const Sim: React.FC<{ k: number; d1: number; refill: number; stir: number; d2: number; ring2?: number; rowRing?: { row: number; at: number }; end?: number }> = ({ k, d1, refill, stir, d2, ring2, rowRing, end }) => {
  const f = useCurrentFrame();
  const { J, W } = useMemo(() => stirLayout(k), [k]);
  const cells: React.ReactNode[] = [];
  const ps = ease(f, stir, 34);
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const i = r * 8 + c;
      let x = TX + c * P;
      let y = TY + r * P;
      let s = 1;
      if (r < k) {
        const p = ease(f, d1 + r * 3, 26);
        const t = slot(T1, i);
        x = lerp(x, t.x, p);
        y = lerp(y, t.y, p);
        s = lerp(1, TCS / CS, p);
      } else {
        const [sr, sc] = J[(r - k) * 8 + c];
        x = lerp(x, TX + sc * P, ps);
        y = lerp(y, TY + sr * P, ps);
        if (sr < k) {
          const p2 = ease(f, d2 + sr * 3, 26);
          const t = slot(T2, sr * 8 + sc);
          x = lerp(x, t.x, p2);
          y = lerp(y, t.y, p2);
          s = lerp(1, TCS / CS, p2);
        }
      }
      cells.push(<Cell key={`j${i}`} x={x} y={y} s={s} color={JC} />);
    }
  }
  for (let w = 0; w < 8 * k; w++) {
    const r0 = Math.floor(w / 8);
    const pr = ease(f, refill + r0 * 3, 18);
    const [sr, sc] = W[w];
    let x = lerp(TX + (w % 8) * P, TX + sc * P, ps);
    let y = lerp(TY + r0 * P - (1 - pr) * 220, TY + sr * P, ps);
    let s = 1;
    let ring = 0;
    if (sr < k) {
      const p2 = ease(f, d2 + sr * 3, 26);
      const t = slot(T2, sr * 8 + sc);
      x = lerp(x, t.x, p2);
      y = lerp(y, t.y, p2);
      s = lerp(1, TCS / CS, p2);
      if (ring2 !== undefined) ring = ease(f, ring2, 10);
    }
    cells.push(<Cell key={`w${w}`} x={x} y={y} s={s} color={WC} o={pr} ring={ring} />);
  }
  const rr = rowRing ? ease(f, rowRing.at, 12) : 0;
  const fadeAll = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fadeAll }}>
      <Frame />
      {cells}
      {rowRing && <div style={{ position: 'absolute', left: TX - 8, top: TY + rowRing.row * P - 8, width: 8 * P - 6 + 16, height: CS + 16, border: `6px dashed ${VIO}`, borderRadius: 14, boxSizing: 'border-box', opacity: rr }} />}
      <TrayBox t={T1} rows={k} start={d1 - 6} label="drain 1" />
      <TrayBox t={T2} rows={k} start={d2 - 6} label="drain 2" />
    </div>
  );
};

/** A stirred tank at rest (k water cells in every row). */
const StirredTank: React.FC<{ k: number; start: number; end?: number }> = ({ k, start, end }) => {
  const f = useCurrentFrame();
  const { J, W } = useMemo(() => stirLayout(k), [k]);
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Frame start={-10} />
      {J.map(([r, c]) => <Cell key={`a${r}-${c}`} x={TX + c * P} y={TY + r * P} color={JC} />)}
      {W.map(([r, c]) => <Cell key={`b${r}-${c}`} x={TX + c * P} y={TY + r * P} color={WC} />)}
    </div>
  );
};

const Counter: React.FC<{ x: number; y: number; label: string; color: string; vals: [number, number][]; end?: number }> = ({ x, y, label, color, vals, end }) => {
  const f = useCurrentFrame();
  let v = vals[0][1];
  for (const [t, val] of vals) if (f >= t) v = val;
  const o = ease(f, vals[0][0], 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 46, fontWeight: 800, color, opacity: o, whiteSpace: 'nowrap' }}>
      {label} {v} L
    </div>
  );
};

const Fade: React.FC<{ start: number; end?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, end, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <div style={{ opacity: o, ...style }}>{children}</div>;
};

/** KaTeX row that grows part by part (earlier parts never move). */
const EqSeq: React.FC<{ x: number; y: number; parts: string[]; starts: number[]; end?: number; size?: number; color?: string }> = ({ x, y, parts, starts, end, size = 54, color }) => {
  const f = useCurrentFrame();
  return (
    <>
      {parts.map((_, i) => {
        const tex = parts.slice(0, i + 1).join(' ') + (i < parts.length - 1 ? ` \\phantom{${parts.slice(i + 1).join(' ')}}` : '');
        const o = ease(f, starts[i], 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: i === 0 ? `translateY(${(1 - o) * 16}px)` : undefined }}>
            <Tex tex={tex} size={size} color={color} />
          </div>
        );
      })}
    </>
  );
};

/** Check mark + words. */
const Verdict: React.FC<{ x: number; y: number; start: number; end?: number; text: string; ok?: boolean; size?: number }> = ({ x, y, start, end, text, ok = true, size = 48 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color: ok ? OK : ERR, opacity: o }}>
      <MarkIcon ok={ok} size={size} start={start} />
      {text}
    </div>
  );
};

// ---------- off-scale pictures (before the pause) ----------
const BlobTank: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; mix?: boolean; text?: string; textColor?: string; fs?: number }> = ({ x, y, w, h, start, end, mix, text, textColor = '#fff', fs = 44 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const id = `bt${x}${y}${w}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <clipPath id={id}>
            <rect x={5} y={5} width={w - 10} height={h - 10} rx={w * 0.12} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>
          <rect width={w} height={h} fill={JC} />
          {mix && (
            <>
              <path d={`M0 ${h * 0.45} Q ${w * 0.25} ${h * 0.3} ${w * 0.5} ${h * 0.45} T ${w} ${h * 0.4} L ${w} ${h} L 0 ${h} Z`} fill={WC} opacity={0.85} />
              <circle cx={w * 0.25} cy={h * 0.2} r={w * 0.09} fill={WC} opacity={0.8} />
              <circle cx={w * 0.7} cy={h * 0.15} r={w * 0.06} fill={WC} opacity={0.8} />
              <circle cx={w * 0.55} cy={h * 0.7} r={w * 0.08} fill={JC} opacity={0.9} />
              <circle cx={w * 0.2} cy={h * 0.78} r={w * 0.06} fill={JC} opacity={0.9} />
            </>
          )}
        </g>
        <rect x={5} y={5} width={w - 10} height={h - 10} rx={w * 0.12} fill="none" stroke="#4a5060" strokeWidth={10} />
        {text && (
          <text x={w / 2} y={h / 2 + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={textColor} stroke={textColor === '#fff' ? '#4a5060' : undefined} strokeWidth={textColor === '#fff' ? 1 : 0} paintOrder="stroke">
            {text}
          </text>
        )}
      </svg>
    </div>
  );
};

/** A tap with a drop and an optional label above and a "? L" tag below. */
const Tap: React.FC<{ x: number; y: number; start: number; end?: number; label?: string; tag?: string; puddle?: boolean }> = ({ x, y, start, end, label, tag = '? L', puddle = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const drip = ((f - start) % 40) / 40;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 190, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, textAlign: 'center' }}>
      {label && <div style={{ fontSize: 38, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', height: 50 }}>{label}</div>}
      <svg width={190} height={150} viewBox="0 0 190 150">
        <rect x={10} y={34} width={120} height={36} rx={12} fill="#9aa3b5" />
        <rect x={104} y={62} width={38} height={30} rx={8} fill="#7c8599" />
        <rect x={36} y={12} width={12} height={24} fill="#7c8599" />
        <rect x={16} y={4} width={52} height={14} rx={7} fill={VIO} />
        <path d={`M123 ${96 + drip * 26} q-9 14 0 20 q9 -6 0 -20 z`} fill={JC} opacity={1 - drip * 0.5} />
        {puddle && <ellipse cx={123} cy={136} rx={44} ry={10} fill={JC} opacity={0.85} />}
      </svg>
      {tag && <div style={{ display: 'inline-block', marginTop: 6, background: C.card, border: `4px solid ${C.line}`, borderRadius: 16, padding: '2px 22px', fontSize: 40, fontWeight: 900 }}>{tag}</div>}
    </div>
  );
};

const Drops: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={120} height={120} viewBox="0 0 120 120">
      {[30, 60, 90].map((cx, i) => <path key={cx} d={`M${cx} ${22 + (i % 2) * 22} q-16 28 0 40 q16 -12 0 -40 z`} fill={WC} />)}
    </svg>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 50, children }) => (
  <Card x={x} y={y} w={0} start={start} end={end} style={{ width: 'auto', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, padding: '12px 30px' }}>{children}</Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  return (
    <Bg>
      <BlobTank x={130} y={260} w={300} h={420} start={-12} />
      <Tap x={510} y={160} start={t(0.2)} label="drain 1" />
      <Tap x={510} y={450} start={t(0.45)} label="drain 2" />
      <Say x={930} y={230} start={t(0.62)} size={84} weight={900}>Which drain</Say>
      <Say x={930} y={335} start={t(0.66)} size={84} weight={900}>takes <span style={{ color: JC }}>more juice?</span></Say>
      {[1, 2].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 1000 + i * 280, top: 520, width: 150, height: 150, borderRadius: 75, border: `10px solid ${GRN}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, ...fadeUp(f, t(0.82 + 0.06 * i), 10) }}>{n}</div>
      ))}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '20px 34px' }}>
      A <Mark on={at(scene, 0, 0.3)}>64-liter tank</Mark> is full of <Mark on={at(scene, 0, 0.6)}>pure juice</Mark>. Some liters are <Mark on={at(scene, 1, 0.1)}>drained</Mark>, and the tank is{' '}
      <Mark on={at(scene, 1, 0.45)}>refilled with water and stirred</Mark>. Then <Mark on={at(scene, 2, 0.12)}>the same number of liters is drained again</Mark>, and the tank is refilled with water. Now the tank holds{' '}
      <Mark on={at(scene, 3, 0.12)}>36 liters of juice</Mark>. <Mark on={at(scene, 3, 0.55)}>How many liters were drained each time?</Mark>
    </Card>
    <ChoiceRow x={330} y={450} items={CH} size={50} start={() => 4} pulse={(i) => (i === 99 ? 0 : -999)} />
    <BlobTank x={150} y={560} w={150} h={190} start={at(scene, 0, 0.1)} text="64 L" fs={40} />
    <Tap x={400} y={570} start={at(scene, 1, 0.1)} tag="? L" />
    <BlobTank x={680} y={560} w={150} h={190} start={at(scene, 1, 0.55)} mix />
    <Tap x={900} y={570} start={at(scene, 2, 0.2)} tag="? L" />
    <BlobTank x={1180} y={560} w={150} h={190} start={at(scene, 2, 0.7)} mix />
    <BlobTank x={1480} y={560} w={150} h={190} start={at(scene, 3, 0.25)} mix text="36 L" textColor="#2c3d55" fs={40} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1680} start={-10} style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
    <ChoiceRow x={470} y={380} items={CH} size={42} start={() => -10} />
    <Chip x={130} y={520} start={at(scene, 1, 0.08)} color={JC}>start: 64 L juice</Chip>
    <Tap x={640} y={470} start={at(scene, 1, 0.3)} tag="?" puddle={false} />
    <Tap x={880} y={470} start={at(scene, 1, 0.45)} tag="?" puddle={false} />
    <Chip x={1230} y={520} start={at(scene, 1, 0.62)} color="#2c3d55">end: 36 L juice</Chip>
    <Chip x={130} y={740} start={at(scene, 2, 0.05)} color={VIO}>size of each drain = ?</Chip>
    <BlobTank x={1230} y={650} w={130} h={170} start={at(scene, 2, 0.45)} mix />
    <Say x={1390} y={705} start={at(scene, 2, 0.6)} size={44} color="#2c3d55">juice AND water</Say>
  </Bg>
);

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1100} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>{Q}</Card>
    <ChoiceRow x={120} y={620} items={CH} size={46} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-big (drain D = 24 = 3 rows) ----------
const Sol1Big: SceneComponent = ({ scene }) => {
  const e4 = at(scene, 4, 0);
  return (
    <Bg>
      <Sim k={3} d1={at(scene, 1, 0.38)} refill={at(scene, 1, 0.7)} stir={at(scene, 2, 0.02)} d2={at(scene, 3, 0.15)} rowRing={{ row: 4, at: at(scene, 2, 0.78) }} />
      <Counter x={TX} y={705} label="juice" color={JC} vals={[[at(scene, 1, 0.05), 64], [at(scene, 1, 0.34), 40], [at(scene, 4, 0.12), 25]]} />
      <Counter x={TX + 330} y={705} label="water" color="#2f8fd6" vals={[[at(scene, 1, 0.8), 24]]} end={at(scene, 3, 0.1)} />
      <Tag x={1010} y={150} start={at(scene, 0, 0.1)} size={46}>test D: 24 L</Tag>
      <Eq x={1010} y={235} start={at(scene, 1, 0.1)} tex={'64 - 24 = 40'} size={56} />
      <EqSeq x={1010} y={335} parts={['\\dfrac{40}{64}', '= \\dfrac{40 \\div 8}{64 \\div 8}', '= \\dfrac{5}{8}']} starts={[at(scene, 2, 0.18), at(scene, 2, 0.3), at(scene, 2, 0.52)]} size={50} />
      <Eq x={1010} y={490} start={at(scene, 3, 0.3)} tex={'\\dfrac{5}{8} \\times 24 = 15'} size={56} />
      <Eq x={1010} y={645} start={e4 + 4} tex={'40 - 15 = 25'} size={56} />
      <Tag x={1490} y={655} start={at(scene, 4, 0.5)} color={ERR} size={42}>need 36: too big</Tag>
    </Bg>
  );
};

// ---------- sol1-small (drain C = 16 = 2 rows) ----------
const Ans: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 215, top: y - 105, width: 430, height: 210, borderRadius: 48, background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, opacity: o, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <div style={{ fontSize: 100, lineHeight: 1 }}>16 L</div>
      <div style={{ fontSize: 50, lineHeight: 1.2 }}>choice C</div>
    </div>
  );
};

const Bar: React.FC<{ x: number; y: number; w: number; start: number; color: string; glow?: number }> = ({ x, y, w, start, color, glow }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const g = glow === undefined ? 0 : ease(f, glow, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 64, borderRadius: 14, background: g > 0.5 ? OK : color, boxShadow: g > 0 ? `0 0 0 ${Math.round(8 * g)}px rgba(33,196,93,0.35)` : undefined }} />;
};

const Sol1Small: SceneComponent = ({ scene }) => {
  const e4 = at(scene, 4, 0);
  const rows = e4 + 2;
  return (
    <Bg>
      <Sim k={2} d1={at(scene, 0, 0.62)} refill={at(scene, 0, 0.9)} stir={at(scene, 1, 0.04)} d2={at(scene, 2, 0.1)} ring2={at(scene, 5, 0.3)} />
      <Counter x={TX} y={705} label="juice" color={JC} vals={[[at(scene, 0, 0.36), 64], [at(scene, 0, 0.62), 48], [at(scene, 3, 0.3), 36]]} />
      <Counter x={TX + 330} y={705} label="water" color="#2f8fd6" vals={[[at(scene, 0, 0.92), 16]]} end={at(scene, 2, 0.05)} />
      <Tag x={1010} y={150} start={at(scene, 0, 0.1)} end={rows} size={46}>test C: 16 L</Tag>
      <Eq x={1010} y={235} start={at(scene, 0, 0.6)} end={rows} tex={'64 - 16 = 48'} size={56} />
      <Eq x={1010} y={335} start={at(scene, 1, 0.3)} end={rows} tex={'\\dfrac{48}{64} = \\dfrac{3}{4}'} size={56} />
      <Eq x={1010} y={490} start={at(scene, 2, 0.4)} end={rows} tex={'\\dfrac{3}{4} \\times 16 = 12'} size={56} />
      <Eq x={1010} y={645} start={at(scene, 3, 0.05)} end={rows} tex={'48 - 12 = 36'} size={56} />
      <Verdict x={1460} y={655} start={at(scene, 3, 0.3)} end={rows} text="works" />
      <Confetti x={1640} y={320} start={at(scene, 3, 0.57)} seed={7} />
      <Ans x={1640} y={320} start={at(scene, 3, 0.57)} end={rows} />
      <Chime at={at(scene, 3, 0.57)} />
      {/* drain 1 vs drain 2 */}
      <Say x={1010} y={190} start={at(scene, 4, 0.1)} size={46} weight={800}>drain 1: 16 L of juice</Say>
      <Bar x={1010} y={262} w={448} start={at(scene, 4, 0.2)} color={JC} glow={at(scene, 5, 0.05)} />
      <Say x={1010} y={380} start={at(scene, 4, 0.55)} size={46} weight={800}>drain 2: 12 L of juice</Say>
      <Bar x={1010} y={452} w={336} start={at(scene, 4, 0.65)} color={JC} />
      <Say x={1490} y={266} start={at(scene, 5, 0.1)} size={46} weight={900} color={OK}>more juice!</Say>
      <Say x={T2.x - 10} y={T2.y + 2 * TP + 18} start={at(scene, 5, 0.38)} size={40} weight={800} color="#1c5fa8">part is water</Say>
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e3 = at(scene, 3, 0);
  const ringP = ease(f, at(scene, 2, 0.1), 16);
  const tapX = [330, 1130];
  return (
    <Bg>
      <StirredTank k={2} start={at(scene, 1, 0.1)} end={e3} />
      <div style={{ position: 'absolute', left: TX - 12, top: TY - 10, width: (8 * P - 6 + 24) * ringP, height: 2 * P + 8, overflow: 'hidden', opacity: 1 - ease(f, e3, 10) }}>
        <div style={{ width: 8 * P - 6 + 24, height: 2 * P + 8, border: `7px dashed ${VIO}`, borderRadius: 16, boxSizing: 'border-box' }} />
      </div>
      <Say x={1010} y={170} start={at(scene, 0, 0.15)} end={e3} size={68} weight={900}>What fraction <span style={{ color: VIO }}>STAYS</span>?</Say>
      <Say x={1010} y={330} start={at(scene, 2, 0.4)} end={e3} size={50} weight={800}>a fraction of the <span style={{ color: '#2f8fd6' }}>TANK</span></Say>
      <Say x={1010} y={410} start={at(scene, 2, 0.7)} end={e3} size={50} weight={800}>= the same fraction of the <span style={{ color: JC }}>JUICE</span></Say>
      {/* L3: two equal taps */}
      <Say x={960} y={170} center start={at(scene, 3, 0.05)} end={at(scene, 4, 0)} size={60} weight={900}>same size, full tank each time</Say>
      {tapX.map((x, i) => (
        <Tap key={x} x={x} y={290} start={at(scene, 3, 0.1 + 0.1 * i)} end={at(scene, 4, 0)} label={`drain ${i + 1}`} tag="" puddle={false} />
      ))}
      {tapX.map((x, i) => (
        <Fade key={x} start={at(scene, 3, 0.55 + 0.15 * i)} end={at(scene, 4, 0)} style={{ position: 'absolute', left: x - 30, top: 540, width: 400, display: 'flex', alignItems: 'center', gap: 14, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap' }}>
          the <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 44 }}>keep</span> fraction
        </Fade>
      ))}
      {/* column A */}
      <Eq x={140} y={200} start={at(scene, 4, 0.25)} tex={`64 \\times ${KEEP} \\times ${KEEP} = 36`} size={52} />
      <Eq x={140} y={320} start={at(scene, 5, 0.1)} tex={`${KEEP} \\times ${KEEP} = \\dfrac{36}{64}`} size={52} />
      <Eq x={140} y={470} start={at(scene, 5, 0.5)} tex={'= \\dfrac{36 \\div 4}{64 \\div 4} = \\dfrac{9}{16}'} size={52} />
      {/* column B */}
      <EqSeq x={1000} y={200} parts={['\\dfrac{3}{4} \\times \\dfrac{3}{4}', '= \\dfrac{3 \\times 3}{4 \\times 4}', '= \\dfrac{9}{16}']} starts={[at(scene, 6, 0.4), at(scene, 6, 0.62), at(scene, 6, 0.85)]} size={48} />
      <Eq x={1000} y={400} start={at(scene, 7, 0.02)} tex={`${KEEP}\\ \\dfrac{3}{4} \\Rightarrow \\text{take } \\dfrac{1}{4}`} size={50} />
      <Eq x={1000} y={540} start={at(scene, 7, 0.5)} tex={'\\dfrac{1}{4} \\times 64 = 16'} size={52} />
      <Verdict x={1000} y={700} start={at(scene, 7, 0.85)} text="Same answer!" />
      {/* L8 */}
      <Card x={140} y={620} w={760} start={at(scene, 8, 0.3)} color={VIO} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', padding: '16px 24px', whiteSpace: 'nowrap' }}>same share, again and again</Card>
      <Tag x={230} y={725} start={at(scene, 8, 0.65)} color={ERR} size={42}>discount</Tag>
      <Tag x={530} y={725} start={at(scene, 8, 0.8)} color={ERR} size={42}>discount</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Struck: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -6, top: '50%', height: 8, width: `calc(${p * 100}% + 12px)`, background: ERR, borderRadius: 4, transform: 'rotate(-3deg)' }} />
    </div>
  );
};
const TCard: React.FC<{ x: number; y: number; start: number; chip: React.ReactNode; children?: React.ReactNode }> = ({ x, y, start, chip, children }) => (
  <Card x={x} y={y} w={560} start={start} color={ERR} style={{ padding: '18px 26px' }}>
    <div style={{ display: 'inline-block', background: ERR, color: '#fff', borderRadius: 18, padding: '4px 26px', fontSize: 58, fontWeight: 900, marginBottom: 8 }}>{chip}</div>
    {children}
  </Card>
);
const Small: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{children}</div>;

const Traps: SceneComponent = ({ scene }) => (
  <Bg>
    <TCard x={110} y={150} start={at(scene, 0, 0.02)} chip="E  28">
      <Fade start={at(scene, 0, 0.3)}><Tex tex={'64 - 36 = 28'} size={50} /></Fade>
      <Fade start={at(scene, 0, 0.6)}><Small>all the juice lost, both drains</Small></Fade>
    </TCard>
    <TCard x={690} y={150} start={at(scene, 1, 0.02)} chip="B  14">
      <Fade start={at(scene, 1, 0.12)}><Struck start={at(scene, 1, 0.4)}><Tex tex={'28 \\div 2 = 14'} size={50} /></Struck></Fade>
      <Fade start={at(scene, 1, 0.62)}><Tex tex={'16 + 12 = 28'} size={50} color={OK} /></Fade>
    </TCard>
    <TCard x={1270} y={150} start={at(scene, 2, 0.02)} chip="A  7">
      <Fade start={at(scene, 2, 0.25)} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}><Tex tex={'\\dfrac{9}{16}'} size={50} /><Small>stays</Small></Fade>
      <Fade start={at(scene, 2, 0.55)} style={{ marginBottom: 22 }}><Tex tex={'16 - 9 = 7'} size={50} /></Fade>
      <Fade start={at(scene, 3, 0.05)} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 40 }}><Tex tex={'\\dfrac{7}{16}'} size={50} /><Small>of the juice, gone</Small></Fade>
      <Fade start={at(scene, 3, 0.5)}><Tex tex={'\\dfrac{7}{16} \\times 64 = 28'} size={46} /></Fade>
    </TCard>
    <TCard x={110} y={520} start={at(scene, 4, 0.02)} chip="D  24">
      <Fade start={at(scene, 4, 0.5)}><Tex tex={'25 \\text{ L juice left}'} size={48} /></Fade>
    </TCard>
    <TCard x={690} y={520} start={at(scene, 5, 0.1)} chip="48 ?">
      <Fade start={at(scene, 5, 0.3)}><Tex tex={'\\dfrac{3}{4} \\times 64 = 48'} size={48} /></Fade>
      <Fade start={at(scene, 5, 0.6)}><Small>what STAYS after one drain</Small></Fade>
    </TCard>
  </Bg>
);

// ---------- variant ----------
const VariantFig: React.FC<{ x: number; y: number; scale?: number; t: number[] }> = ({ x, y, scale = 1, t }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 1700, height: 420, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
    <BlobTank x={0} y={0} w={240} h={300} start={t[0]} text="75 L" fs={64} />
    <Say x={30} y={316} start={t[0] + 6} size={46}>pure juice</Say>
    <Tap x={330} y={60} start={t[1]} tag="? L" puddle={false} />
    <Drops x={540} y={100} start={t[1] + 14} />
    <Tap x={760} y={60} start={t[2]} tag="? L" puddle={false} />
    <Drops x={970} y={100} start={t[2] + 14} />
    <Card x={1150} y={90} w={0} start={t[3]} style={{ width: 'auto', whiteSpace: 'nowrap', fontSize: 66, fontWeight: 900, color: '#2c3d55', padding: '14px 36px' }}>48 L juice</Card>
    <Say x={1150} y={250} start={t[3] + 10} size={52} color={VIO}>drained each time = ?</Say>
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={960} y={165} center start={at(scene, 0, 0.02)} size={70} color={GRN}>Your turn!</Tag>
    <VariantFig x={130} y={290} t={[at(scene, 0, 0.3), at(scene, 1, 0.2), at(scene, 1, 0.55), at(scene, 2, 0.45)]} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1100} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>
      A 75-liter tank is full of pure juice. The same number of liters is drained twice, with a water refill and a stir after each. Now it holds 48 liters of juice. How many liters were drained each time?
    </Card>
    <VariantFig x={100} y={520} scale={0.6} t={[-10, -10, -10, -10]} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const e3 = at(scene, 3, 0);
  return (
    <Bg>
      <Eq x={140} y={170} start={at(scene, 0, 0.05)} end={e3} tex={`${STAYS} \\times ${STAYS} = \\dfrac{48}{75}`} size={52} />
      <Eq x={140} y={310} start={at(scene, 0, 0.4)} end={e3} tex={'= \\dfrac{48 \\div 3}{75 \\div 3} = \\dfrac{16}{25}'} size={52} />
      <Eq x={1000} y={170} start={at(scene, 1, 0.05)} end={e3} tex={'4 \\times 4 = 16'} size={52} />
      <Eq x={1000} y={260} start={at(scene, 1, 0.3)} end={e3} tex={'5 \\times 5 = 25'} size={52} />
      <Eq x={1000} y={360} start={at(scene, 1, 0.65)} end={e3} tex={`${KEEP} = \\dfrac{4}{5}`} size={52} />
      <Eq x={140} y={520} start={at(scene, 2, 0.12)} tex={'\\dfrac{1}{5} \\times 75 = 15'} size={56} />
      <Eq x={140} y={170} start={at(scene, 3, 0.08)} tex={'75 - 15 = 60'} size={52} />
      <Eq x={140} y={290} start={at(scene, 3, 0.5)} tex={'\\dfrac{60}{75} = \\dfrac{4}{5}'} size={52} />
      <Eq x={1000} y={170} start={at(scene, 4, 0.08)} tex={'\\dfrac{4}{5} \\times 15 = 12'} size={52} />
      <Eq x={1000} y={330} start={at(scene, 4, 0.55)} tex={'60 - 12 = 48'} size={52} />
      <Verdict x={1000} y={430} start={at(scene, 4, 0.8)} text="matches!" />
      <Confetti x={1560} y={700} start={at(scene, 2, 0.86)} seed={5} />
      <Ans2 x={1560} y={700} start={at(scene, 2, 0.86)} />
      <Chime at={at(scene, 2, 0.86)} />
    </Bg>
  );
};
const Ans2: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 180, top: y - 90, width: 360, height: 180, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>15 L</div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={190} w={1600} start={at(scene, 0, 0.1)} color={VIO} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '24px 40px' }}>
      Same drain, full stirred tank:<br />the same fraction of juice <b style={{ color: VIO }}>stays</b>.
    </Card>
    <BlobTank x={760} y={420} w={120} h={160} start={at(scene, 0, 0.55)} end={at(scene, 1, 0.05)} mix />
    <Tag x={930} y={480} start={at(scene, 0, 0.7)} end={at(scene, 1, 0.05)} size={52} color={VIO}>stays</Tag>
    <Eq x={960} y={450} center start={at(scene, 1, 0.3)} tex={`${STAYS} \\times ${STAYS} = \\dfrac{\\text{end}}{\\text{start}}`} size={76} />
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-big': Sol1Big,
  'sol1-small': Sol1Small,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the tank with two taps, "? L" each ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a">Which</span>, <span key="b">Drain</span>, <span key="c">Takes</span>, <span key="d" style={{ color: ERR }}>More?</span>]}
  >
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <defs>
        <clipPath id="tk"><rect x={20} y={90} width={270} height={420} rx={46} /></clipPath>
      </defs>
      <g clipPath="url(#tk)">
        <rect x={20} y={90} width={270} height={420} fill={JC} />
        <path d="M20 330 Q 90 290 155 330 T 290 310 L 290 510 L 20 510 Z" fill={WC} opacity={0.9} />
        <circle cx={90} cy={190} r={34} fill={WC} opacity={0.85} />
        <circle cx={220} cy={150} r={22} fill={WC} opacity={0.85} />
        <circle cx={200} cy={420} r={28} fill={JC} />
      </g>
      <rect x={20} y={90} width={270} height={420} rx={46} fill="none" stroke="#4a5060" strokeWidth={14} />
      {[0, 1].map((i) => {
        const y = 110 + i * 240;
        return (
          <g key={i}>
            <rect x={330} y={y + 30} width={190} height={50} rx={16} fill="#9aa3b5" />
            <rect x={490} y={y + 72} width={56} height={44} rx={10} fill="#7c8599" />
            <path d={`M518 ${y + 124} q-18 30 0 44 q18 -14 0 -44 z`} fill={JC} />
            <circle cx={380} cy={y - 10} r={38} fill={VIO} />
            <text x={380} y={y + 8} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff">{i + 1}</text>
            <rect x={565} y={y + 66} width={100} height={64} rx={18} fill="#fff" stroke={C.line} strokeWidth={5} />
            <text x={615} y={y + 112} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.ink}>? L</text>
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
