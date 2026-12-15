import { Easing, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-seven-cars-one-siding';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const RED = C.red;
const GOOD = C.primary; // small group / success
const BIG = C.violet; // big group
const CAR_COL: Record<number, string> = { 1: '#3c83f6', 2: '#d99a00', 3: '#0f9fa3', 4: '#e5559b', 5: '#a0693b', 6: '#64748b', 7: '#e8590c' };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// ---------- figure geometry (figure coordinates, y grows down) ----------
const J: Pt = [960, 330];
const Q = (i: number): Pt => [1060 + 125 * i, 330]; // arrival queue, next car nearest J
const EX = (i: number, n = 7): Pt => [858 - 118 * (n - 1 - i), 330]; // exit line, first car out furthest left
const SL = (i: number, bottom = 790): Pt => [960, bottom - 72 * i]; // siding slot i from the bottom

// ---------- keyframes ----------
type KF = { f: number; p: Pt };
const ez = Easing.inOut(Easing.quad);
const posAt = (kf: KF[], f: number): Pt => {
  if (f <= kf[0].f) return kf[0].p;
  for (let i = 0; i < kf.length - 1; i++) {
    const a = kf[i];
    const b = kf[i + 1];
    if (f < b.f) {
      const t = ez((f - a.f) / (b.f - a.f));
      return [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t];
    }
  }
  return kf[kf.length - 1].p;
};

type Act = { t: number; d: number; kind: 'in' | 'straight' | 'pop' };
/** Simulates the siding: every car's keyframes from the list of timed IN / straight-out / pop actions. */
const buildPlan = (n: number, order: number[], acts: Act[]): Record<number, KF[]> => {
  const kf: Record<number, KF[]> = {};
  order.forEach((c, i) => (kf[c] = [{ f: 0, p: Q(i) }]));
  const queue = [...order];
  const siding: number[] = [];
  let ex = 0;
  const go = (c: number, t: number, d: number, steps: [number, Pt][]) => {
    const k = kf[c];
    k.push({ f: t, p: k[k.length - 1].p });
    steps.forEach(([fr, p]) => k.push({ f: t + Math.round(fr * d), p }));
  };
  for (const a of acts) {
    if (a.kind === 'pop') {
      const c = siding.pop()!;
      go(c, a.t, a.d, [[0.4, J], [1, EX(ex++, n)]]);
    } else {
      const c = queue.shift()!;
      const dest: Pt = a.kind === 'in' ? SL(siding.length) : EX(ex, n);
      if (a.kind === 'in') siding.push(c);
      else ex++;
      go(c, a.t, a.d, [[0.4, J], [1, dest]]);
      queue.forEach((r, i) => go(r, a.t, a.d, [[0.5, Q(i)]]));
    }
  }
  return kf;
};
/** The forced greedy plan for an order (same rule as verify.py), one action every `d` frames. */
const autoActs = (order: number[], t0: number, d: number): Act[] => {
  const acts: Act[] = [];
  const st: number[] = [];
  let need = 1;
  let t = t0;
  for (const c of order) {
    if (c === need) {
      acts.push({ t, d, kind: 'straight' });
      t += d;
      need++;
      while (st.length && st[st.length - 1] === need) {
        acts.push({ t, d, kind: 'pop' });
        t += d;
        st.pop();
        need++;
      }
    } else {
      acts.push({ t, d, kind: 'in' });
      t += d;
      st.push(c);
    }
  }
  return acts;
};

// ---------- figure pieces ----------
const FigK = createContext(1);
const Fig: React.FC<{ j?: Pt; k?: number; children: React.ReactNode }> = ({ j = [960, 330], k = 1, children }) => (
  <FigK.Provider value={k}>
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g transform={`translate(${j[0] - 960 * k} ${j[1] - 330 * k}) scale(${k})`}>{children}</g>
    </svg>
  </FigK.Provider>
);

/** Text inside a figure; `size` is in screen px. */
const FT: React.FC<{ x: number; y: number; size: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; o?: number; children: React.ReactNode }> = ({
  x, y, size, color = C.ink, anchor = 'start', weight = 800, o = 1, children,
}) => {
  const k = useContext(FigK);
  if (o <= 0) return null;
  return (
    <text x={x} y={y} fontSize={size / k} fontWeight={weight} fill={color} textAnchor={anchor} opacity={o} dominantBaseline="central">
      {children}
    </text>
  );
};

const Rails: React.FC<{ n: number; spur?: number; bottom?: number; labels?: boolean }> = ({ n, spur = 1, bottom = 790, labels = true }) => {
  const left = EX(0, n)[0] - 66;
  const right = Q(n - 1)[0] + 66;
  const end = bottom + 40;
  const len = (end - 292) * spur;
  return (
    <g>
      <rect x={left} y={292} width={right - left} height={76} rx={38} fill="#e6e9f2" />
      {range(Math.floor((right - left - 40) / 38)).map((i) => (
        <line key={i} x1={left + 30 + i * 38} x2={left + 30 + i * 38} y1={300} y2={360} stroke="#d2d7e5" strokeWidth={6} />
      ))}
      {spur > 0 && (
        <>
          <rect x={893} y={292} width={134} height={Math.max(0, len)} rx={26} fill="#e6e9f2" />
          {range(Math.floor((end - 330) / 36)).map((i) => {
            const y = 380 + i * 36;
            return y < 292 + len - 10 ? <line key={i} x1={905} x2={1015} y1={y} y2={y} stroke="#d2d7e5" strokeWidth={6} /> : null;
          })}
          <rect x={876} y={end} width={168} height={22} rx={8} fill="#4b5565" opacity={spur > 0.92 ? 1 : 0} />
        </>
      )}
      {labels && (
        <>
          <FT x={left + 14} y={412} size={34} color={C.muted}>EXIT</FT>
          <FT x={right - 14} y={412} size={34} color={C.muted} anchor="end">ARRIVE</FT>
        </>
      )}
    </g>
  );
};

const ExitSlots: React.FC<{ n: number; o?: (i: number) => number }> = ({ n, o = () => 1 }) => (
  <g>
    {range(n).map((i) => {
      const [x, y] = EX(i, n);
      const op = o(i);
      return op > 0 ? (
        <g key={i} transform={`translate(${x} ${y})`} opacity={op}>
          <rect x={-56} y={-31} width={112} height={62} rx={14} fill="rgba(255,255,255,0.7)" stroke="#b3bacb" strokeWidth={4} strokeDasharray="10 8" />
          <text x={0} y={2} fontSize={48} fontWeight={900} fill="#b3bacb" textAnchor="middle" dominantBaseline="central">{i + 1}</text>
        </g>
      ) : null;
    })}
  </g>
);

const CarShape: React.FC<{ n: number | string; x: number; y: number; o?: number; ring?: string; glow?: number; ghost?: boolean; sc?: number }> = ({ n, x, y, o = 1, ring, glow = 0, ghost, sc = 1 }) => {
  const col = typeof n === 'number' ? CAR_COL[n] : '#aab2c5';
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o}>
      {ring && <rect x={-63} y={-38} width={126} height={76} rx={20} fill="none" stroke={ring} strokeWidth={8} />}
      {glow > 0 && <rect x={-66} y={-41} width={132} height={82} rx={22} fill={RED} opacity={0.4 * glow} />}
      <rect x={-56} y={-31} width={112} height={62} rx={14} fill={col} fillOpacity={ghost ? 0.45 : 1} stroke={ghost ? RED : 'rgba(0,0,0,0.2)'} strokeWidth={ghost ? 4 : 2} strokeDasharray={ghost ? '9 7' : undefined} />
      <text x={0} y={2} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{n}</text>
    </g>
  );
};

/** A car that follows its keyframes. */
const Car: React.FC<{ n: number; kf: KF[]; o?: number; ring?: string; glow?: number; ghost?: boolean; sc?: number }> = ({ kf, ...rest }) => {
  const f = useCurrentFrame();
  const [x, y] = posAt(kf, f);
  return <CarShape x={x} y={y} {...rest} />;
};

const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; o: number; label: string }> = ({ x1, x2, y, color, o, label }) => {
  if (o <= 0) return null;
  const m = (x1 + x2) / 2;
  const d = `M ${x1} ${y + 26} Q ${x1} ${y} ${x1 + 30} ${y} L ${m - 26} ${y} Q ${m} ${y} ${m} ${y - 26} Q ${m} ${y} ${m + 26} ${y} L ${x2 - 30} ${y} Q ${x2} ${y} ${x2} ${y + 26}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <FT x={m} y={y - 62} size={46} color={color} anchor="middle" weight={900}>{label}</FT>
    </g>
  );
};

const Arrow: React.FC<{ pts: Pt[]; color: string; o?: number; w?: number; dash?: string }> = ({ pts, color, o = 1, w = 8, dash = '16 12' }) => {
  if (o <= 0) return null;
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hx = (r: number, da: number) => b[0] - Math.cos(ang + da) * r;
  const hy = (r: number, da: number) => b[1] - Math.sin(ang + da) * r;
  return (
    <g opacity={o}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />
      <polygon points={`${b[0]},${b[1]} ${hx(34, 0.5)},${hy(34, 0.5)} ${hx(34, -0.5)},${hy(34, -0.5)}`} fill={color} />
    </g>
  );
};

// ---------- html helpers ----------
const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const BigPill: React.FC<{ x: number; y: number; color: string; size?: number; o: number; children: React.ReactNode }> = ({ x, y, color, size = 76, o, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${o})`, background: color, color: '#fff', borderRadius: 999, padding: '14px 46px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>
      {children}
    </div>
  );

const Chip: React.FC<{ kind: 'IN' | 'OUT'; x: number; y: number; o?: number; w?: number; h?: number; size?: number; hl?: boolean }> = ({ kind, x, y, o = 1, w = 112, h = 76, size = 48, hl }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 18, background: kind === 'IN' ? GOOD : BIG, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: hl ? `0 0 0 8px ${C.amber}` : '0 4px 12px rgba(30,40,80,0.15)' }}>
      {kind}
    </div>
  );

const MarkIcon: React.FC<{ x: number; y: number; ok: boolean; o: number }> = ({ x, y, ok, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: 60, height: 60, borderRadius: '50%', background: ok ? C.green : RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${o})` }}>
      {ok ? '✓' : '✗'}
    </div>
  );

/** The orders table: row "cars" 0..n, row "orders". */
const OrdersTable: React.FC<{
  x: number; y: number; pitch: number; cw?: number; size?: number; cols: number[]; vals: (number | string)[];
  headO?: (i: number) => number; valO?: (i: number) => number; hl?: Record<number, string>; labels?: boolean;
}> = ({ x, y, pitch, cw = pitch - 12, size = 48, cols, vals, headO = () => 1, valO = () => 1, hl = {}, labels = true }) => (
  <>
    {labels && (
      <>
        <div style={{ position: 'absolute', left: x - 200, top: y, width: 180, textAlign: 'right', fontSize: size * 0.8, fontWeight: 800, color: C.muted, lineHeight: '70px' }}>cars</div>
        <div style={{ position: 'absolute', left: x - 200, top: y + 82, width: 180, textAlign: 'right', fontSize: size * 0.8, fontWeight: 800, color: C.muted, lineHeight: '70px' }}>orders</div>
      </>
    )}
    {cols.map((c, i) => (
      <div key={`h${c}`}>
        <div style={{ position: 'absolute', left: x + i * pitch, top: y, width: cw, height: 70, borderRadius: 16, background: C.violetSoft, fontSize: size, fontWeight: 900, color: C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: headO(i) }}>{c}</div>
        <div style={{ position: 'absolute', left: x + i * pitch, top: y + 82, width: cw, height: 70, borderRadius: 16, background: C.card, border: `4px solid ${hl[i] ?? C.line}`, fontSize: size, fontWeight: 900, color: hl[i] ?? C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: valO(i), transform: `scale(${0.85 + 0.15 * valO(i)})` }}>{vals[i]}</div>
      </div>
    ))}
  </>
);

const TABLE = [1, 1, 2, 5, 14, 42, 132, 429];
const CHOICES = ['132', '429', '572', '1430', '3432'];

// ---------- intro ----------
const ORDER_INTRO = [4, 1, 3, 2, 7, 5, 6];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const plan = buildPlan(7, ORDER_INTRO, []);
  const p2 = at(scene, 1, 0.12);
  return (
    <>
      <Text x={960} y={118} w={1500} size={70} weight={900} align="center" style={fadeUp(f, 0)}>
        7 cars · 1 dead-end track
      </Text>
      <Fig>
        <Rails n={7} spur={ease(f, 14, 44)} />
        {ORDER_INTRO.map((c, i) => (
          <Car key={c} n={c} kf={plan[c]} o={ease(f, 2 + i * 3, 10)} />
        ))}
      </Fig>
      <BigPill x={500} y={620} color={C.green} o={pop(f, p2)}>WORK ✓</BigPill>
      <BigPill x={1420} y={620} color={RED} o={pop(f, p2 + 8)}>JAM ✗</BigPill>
      <div style={{ position: 'absolute', left: 960, top: 640, width: 110, height: 110, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translate(-50%,-50%) scale(${pop(f, p2 + 16)})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const QJ: Pt = [960, 490];
const QK = 0.68;

const QuestionCard: React.FC<{ scene?: Scene; x: number; y: number; w: number; size: number; marks?: boolean }> = ({ scene, x, y, w, size, marks }) => {
  const m = (i: number, t: number) => (scene && marks ? at(scene, i, t) : 0);
  const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (marks ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={x} y={y} w={w} style={{ padding: '26px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.42, boxSizing: 'border-box' }}>
      <Mk on={m(1, 0.3)}>Seven railway cars, numbered 1 to 7,</Mk> <Mk on={m(1, 0.62)}>arrive one at a time</Mk>. Each goes <Mk on={m(2, 0.2)}>straight out</Mk>, or first onto a{' '}
      <Mk on={m(2, 0.6)}>dead-end siding</Mk> (<Mk on={m(3, 0.3)}>last in, first out</Mk>). They must <Mk on={m(4, 0.2)}>leave in the order 1, 2, 3, …, 7</Mk>.{' '}
      <Mk on={m(5, 0.3)}>For how many arrival orders is this possible?</Mk>
    </Card>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const plan = buildPlan(7, ORDER_INTRO, []);
  const g2 = ease(f, at(scene, 2, 0.1), 12) * (1 - ease(f, at(scene, 3, 0.05), 10));
  const l3 = ease(f, at(scene, 3, 0.2), 12);
  const pulse = (i: number) => {
    const t = (f - at(scene, 1, 0.15 + i * 0.07)) / 14;
    return t > 0 && t < 1 ? 1 + 0.16 * Math.sin(t * Math.PI) : 1;
  };
  return (
    <>
      <div style={fadeUp(f, 0)}>
        <QuestionCard scene={scene} x={110} y={108} w={1700} size={42} marks />
      </div>
      <Fig j={QJ} k={QK}>
        <Rails n={7} labels={false} />
        <ExitSlots n={7} o={(i) => ease(f, at(scene, 4, 0.25 + i * 0.09), 10)} />
        {ORDER_INTRO.map((c, i) => (
          <Car key={c} n={c} kf={plan[c]} sc={pulse(i)} />
        ))}
        <Arrow pts={[[1010, 330], [420, 330]]} color={BIG} o={g2} />
        <FT x={700} y={410} size={40} color={BIG} anchor="middle" o={g2}>straight out</FT>
        <Arrow pts={[[960, 372], [960, 700]]} color={GOOD} o={g2} />
        <FT x={1010} y={640} size={40} color={GOOD} o={g2}>onto the siding</FT>
        <FT x={1012} y={560} size={46} color={C.violet} weight={900} o={l3}>last in, first out</FT>
        <Arrow pts={[[1000, 470], [1000, 640]]} color={C.violet} o={l3 * 0} />
      </Fig>
      <Choices x={430} y={362} start={(i) => at(scene, 5, 0.1 + i * 0.12)} items={CHOICES} />
    </>
  );
};

// ---------- asked ----------
const Plates: React.FC<{ x: number; y: number; o: number; hlTop: number }> = ({ x, y, o, hlTop }) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    {range(5).map((i) => {
      const yy = -i * 30;
      const top = i === 4;
      return (
        <g key={i}>
          <ellipse cx={0} cy={yy + 16} rx={120} ry={26} fill="#c9cfdc" />
          <ellipse cx={0} cy={yy} rx={120} ry={26} fill={top ? C.violetSoft : '#fff'} stroke={top ? C.violet : '#c9cfdc'} strokeWidth={top ? 6 : 4} />
          <ellipse cx={0} cy={yy} rx={80} ry={14} fill="none" stroke={top ? C.violet : '#e3e6ee'} strokeWidth={3} opacity={0.8 + 0.2 * hlTop} />
        </g>
      );
    })}
  </g>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stack = [3, 5, 2];
  const p1 = ease(f, at(scene, 0, 0.12), 12);
  const p2 = ease(f, at(scene, 0, 0.55), 12);
  const e2 = at(scene, 1, 0.05);
  return (
    <>
      <Fig>
        <Rails n={7} labels={false} />
        <ExitSlots n={7} o={() => ease(f, e2 + 40, 14)} />
        {stack.map((c, i) => (
          <CarShape key={c} n={c} x={SL(i)[0]} y={SL(i)[1]} o={ease(f, 2 + i * 6, 10)} />
        ))}
        <Plates x={1500} y={750} o={p1} hlTop={p2} />
        <Arrow pts={[[1230, 590], [1050, 640]]} color={C.violet} o={p2} dash="1 0" />
      </Fig>
      <div style={{ position: 'absolute', left: 1250, top: 520, ...fadeUp(f, at(scene, 0, 0.55)), background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
        only the top one
      </div>
      <Text x={1500} y={780} w={400} size={44} weight={800} align="center" color={C.muted} style={fadeUp(f, at(scene, 0, 0.15))}>a stack of plates</Text>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', ...fadeUp(f, e2) }}>
        <Tex tex={'7! = 7 \\times 6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1 = 5040'} size={66} />
      </div>
      <div style={{ position: 'absolute', left: 90, top: 560, background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: 46, fontWeight: 900, color: C.violet, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.5)) }}>
        How many leave as 1, 2, …, 7?
      </div>
    </>
  );
};

// ---------- pause cards ----------
const makePause = (prompt: React.ReactNode, showChoices: boolean, figN: number, variant = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const order = ORDER_INTRO.slice(0, figN).map((c) => c);
  const plan = buildPlan(figN, [...order].slice(0, figN), []);
  return (
    <>
      <Card x={80} y={110} w={1130} style={{ padding: '26px 40px', boxSizing: 'border-box', fontSize: 44, fontWeight: 600, lineHeight: 1.42, ...fadeUp(f, 4) }}>
        {prompt}
      </Card>
      {showChoices && <Choices x={80} y={430} start={(i) => 10 + i * 4} items={CHOICES} />}
      <Fig j={[560, 640]} k={0.4}>
        <Rails n={figN} labels={false} />
        <ExitSlots n={figN} />
        {!variant && order.map((c) => <Car key={c} n={c} kf={plan[c]} />)}
        {variant && [3, 0, 0, 0, 0, 0].map((c, i) => <CarShape key={i} n={c === 0 ? '?' : c} x={Q(i)[0]} y={330} ring={c === 3 ? C.amber : undefined} />)}
      </Fig>
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ---------- sol1-three ----------
const ORDERS3 = ['1 2 3', '1 3 2', '2 1 3', '2 3 1', '3 1 2', '3 2 1'];
const J3: Pt = [1330, 330];

const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const order = [2, 3, 1];
  const plan = buildPlan(3, order, [
    { t: at(scene, 1, 0.3), d: 40, kind: 'in' },
    { t: at(scene, 2, 0.25), d: 40, kind: 'in' },
    { t: at(scene, 3, 0.08), d: 40, kind: 'straight' },
  ]);
  const stuck = ease(f, at(scene, 3, 0.62), 10);
  const wob = stuck > 0 ? 0.5 + 0.5 * Math.sin((f - at(scene, 3, 0.62)) * 0.4) : 0;
  const hi = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      {ORDERS3.map((o, i) => {
        const is231 = i === 3;
        const okAt = at(scene, 4, 0.12 + (i < 3 ? i : i - 1) * 0.1);
        return (
          <div key={o}>
            <div style={{ position: 'absolute', left: 90, top: 130 + i * 108, width: 380, height: 90, borderRadius: 22, background: C.card, border: `6px solid ${is231 ? `rgba(123,97,255,${hi})` : C.line}`, fontSize: 64, fontWeight: 900, letterSpacing: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.3 + i * 0.08), 10) }}>
              {o}
            </div>
            {is231 ? <MarkIcon x={500} y={145 + i * 108} ok={false} o={ease(f, at(scene, 4, 0.02), 8)} /> : <MarkIcon x={500} y={145 + i * 108} ok o={ease(f, okAt, 8)} />}
          </div>
        );
      })}
      <Fig j={J3}>
        <Rails n={3} labels={false} bottom={790} />
        <ExitSlots n={3} />
        {order.map((c, i) => (
          <Car key={c} n={c} kf={plan[c]} o={ease(f, 6 + i * 5, 10)} glow={c === 2 ? wob : 0} />
        ))}
        <FT x={870} y={790} size={64} color={RED} anchor="end" weight={900} o={stuck}>Stuck!</FT>
      </Fig>
      <Card x={1440} y={500} w={440} border={C.primary} style={{ padding: '18px 26px', boxSizing: 'border-box', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: 1.25, opacity: ease(f, at(scene, 4, 0.62), 12), transform: `scale(${0.9 + 0.1 * ease(f, at(scene, 4, 0.62), 12)})` }}>
        3 cars<br />
        <span style={{ color: C.primary }}>→ 5 orders</span>
      </Card>
    </>
  );
};

// ---------- sol1-split ----------
const SPLIT_ORDER = [4, 2, 1, 3, 6, 5, 7];

const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b1 = at(scene, 4, 0.02);
  const b2 = at(scene, 5, 0.02);
  const acts: Act[] = [
    { t: at(scene, 1, 0.3), d: 45, kind: 'in' },
    { t: b1, d: 28, kind: 'in' },
    { t: b1 + 31, d: 28, kind: 'straight' },
    { t: b1 + 62, d: 28, kind: 'pop' },
    { t: b1 + 93, d: 28, kind: 'straight' },
    { t: b2, d: 21, kind: 'pop' },
    { t: b2 + 22, d: 21, kind: 'in' },
    { t: b2 + 44, d: 21, kind: 'straight' },
    { t: b2 + 66, d: 21, kind: 'pop' },
    { t: b2 + 88, d: 21, kind: 'straight' },
  ];
  const plan = buildPlan(7, SPLIT_ORDER, acts);
  const ringOn = at(scene, 2, 0.35);
  const ring = (c: number) => (f < ringOn ? undefined : c < 4 ? GOOD : c > 4 ? BIG : undefined);
  const spot = ease(f, 6, 10) * (1 - ease(f, at(scene, 1, 0.25), 10));
  const braceO = ease(f, at(scene, 2, 0.35), 12) * (1 - ease(f, b1 - 4, 8));
  const pulseG = (() => {
    const t = (f - at(scene, 4, 0.0)) / 20;
    return t > 0 && t < 1 ? 1 + 0.1 * Math.sin(t * Math.PI) : 1;
  })();
  const g0 = at(scene, 3, 0.15);
  const ghostKF: KF[] = [{ f: g0, p: Q(3) }, { f: g0 + 20, p: J }, { f: g0 + 50, p: SL(1) }];
  const ghostO = ease(f, g0 - 4, 6) * (1 - ease(f, at(scene, 3, 0.9), 10));
  const xo = ease(f, g0 + 50, 8) * (1 - ease(f, at(scene, 3, 0.9), 10));
  const e6 = at(scene, 6, 0);
  return (
    <>
      <Fig>
        <Rails n={7} labels={false} />
        <ExitSlots n={7} />
        {SPLIT_ORDER.map((c) => (
          <Car key={c} n={c} kf={plan[c]} ring={ring(c)} sc={c === 2 || c === 1 || c === 3 ? pulseG : 1} />
        ))}
        <circle cx={Q(0)[0]} cy={330} r={74} fill="none" stroke={C.amber} strokeWidth={8} opacity={spot} />
        <FT x={Q(0)[0]} y={238} size={50} color={C.amber} anchor="middle" weight={900} o={spot}>first!</FT>
        <Brace x1={Q(0)[0] - 62} x2={Q(2)[0] + 62} y={262} color={GOOD} o={braceO} label="small {1, 2, 3}" />
        <Brace x1={Q(3)[0] - 62} x2={Q(5)[0] + 62} y={262} color={BIG} o={braceO} label="big {5, 6, 7}" />
        <Car n={6} kf={ghostKF} ghost o={ghostO} />
        <g opacity={xo}>
          <line x1={1090} y1={700} x2={1130} y2={740} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          <line x1={1130} y1={700} x2={1090} y2={740} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </g>
        <FT x={1150} y={720} size={52} color={RED} weight={900} o={xo}>blocks 4</FT>
      </Fig>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <div style={{ background: C.card, border: `6px solid ${GOOD}`, borderRadius: 24, padding: '8px 28px', ...fadeUp(f, e6) }}>3 small cars → <span style={{ color: GOOD }}>5</span></div>
        <div style={{ ...fadeUp(f, e6 + 24), fontSize: 64 }}>×</div>
        <div style={{ background: C.card, border: `6px solid ${BIG}`, borderRadius: 24, padding: '8px 28px', ...fadeUp(f, e6 + 24) }}>3 big cars → <span style={{ color: BIG }}>5</span></div>
      </div>
      <div style={{ position: 'absolute', left: 1090, top: 540, ...fadeUp(f, at(scene, 6, 0.62)) }}>
        <Tex tex={'5 \\times 5 = 25'} size={120} />
      </div>
    </>
  );
};

// ---------- sol1-table ----------
const SumRow: React.FC<{ y: number; terms: { v: number; t: number }[]; res: { v: number; t: number }; color: (i: number) => string; resColor?: string; size?: number; subs?: string[] }> = ({ y, terms, res, color, resColor = C.ink, size = 76, subs }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {terms.map((t, i) => (
        <span key={i} style={{ display: 'inline-flex', gap: 20, alignItems: 'center', opacity: ease(f, t.t, 8), transform: `scale(${0.8 + 0.2 * ease(f, t.t, 8)})` }}>
          {i > 0 && <span style={{ color: C.muted }}>+</span>}
          <span style={{ color: color(i), position: 'relative' }}>
            {t.v}
            {subs && <span style={{ position: 'absolute', left: '50%', top: size + 6, transform: 'translateX(-50%)', fontSize: 30, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{subs[i]}</span>}
          </span>
        </span>
      ))}
      <span style={{ opacity: ease(f, res.t, 8), color: resColor }}>= {res.v}</span>
    </div>
  );
};
const mirrorColor = (n: number) => (i: number) => [BIG, C.blue, C.amber, GOOD][Math.min(i, n - 1 - i)];

const ROWS: Record<number, number[]> = {
  4: [5, 2, 2, 5],
  5: [14, 5, 4, 5, 14],
  6: [42, 14, 10, 10, 14, 42],
  7: [132, 42, 28, 25, 28, 42, 132],
};
const SUBS7 = ['132×1', '42×1', '14×2', '5×5', '2×14', '1×42', '1×132'];
const sumRow = (n: number, y: number, times: number[], resT: number, resColor?: string) => (
  <SumRow y={y} terms={ROWS[n].map((v, i) => ({ v, t: times[i] }))} res={{ v: ROWS[n].reduce((a, b) => a + b, 0), t: resT }} color={mirrorColor(n)} resColor={resColor} subs={n === 7 ? SUBS7 : undefined} />
);

const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const fillT = [a(1, 0.2), a(1, 0.34), a(1, 0.5), a(1, 0.8), a(3, 0.9), a(4, 0.9), a(5, 0.92), a(8, 0.45)];
  const vals: (number | string)[] = TABLE.map((v, i) => (i === 7 && f < fillT[7] ? '?' : v));
  const valO = (i: number) => (i === 7 ? (f >= a(6, 0.0) ? Math.max(ease(f, a(6, 0.0), 10), ease(f, fillT[7], 10)) : 0) : ease(f, fillT[i], 10));
  const fin = ease(f, a(8, 0.45), 10);
  const fade = (i: number) => 1 - ease(f, a(i, 0) - 4, 8); // old rows leave as the next line starts
  const first = [4, 7, 10, 13].map((_, i) => 0.3 + i * 0.14);
  const chipsO = ease(f, a(2, 0.3), 10) * fade(4);
  const prods = ['1 × 5', '1 × 2', '2 × 1', '5 × 1'];
  return (
    <>
      <OrdersTable x={420} y={134} pitch={142} cols={range(8)} vals={vals} headO={(i) => ease(f, a(0, 0.15 + i * 0.07), 10)} valO={valO} hl={{ 7: fin > 0 ? C.green : C.amber }} />
      {/* n = 4: the chips, then the sum */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: chipsO * ease(f, a(2, 0.9), 10) }}>
        small group × big group
      </div>
      {range(4).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 960 - 2 * 290 + i * 290 + 20, top: 385, width: 250, height: 150, background: C.card, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', textAlign: 'center', opacity: ease(f, a(2, first[i]), 10) * fade(4), transform: `translateY(${(1 - ease(f, a(2, first[i]), 10)) * 20}px)` }}>
          <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginTop: 10 }}>first car {i + 1}</div>
          <div style={{ fontSize: 66, fontWeight: 900, color: mirrorColor(4)(i), opacity: ease(f, a(3, 0.05 + i * 0.1), 10) }}>{prods[i]}</div>
        </div>
      ))}
      <div style={{ opacity: fade(4) }}>{sumRow(4, 600, [a(3, 0.15), a(3, 0.3), a(3, 0.45), a(3, 0.6)], a(3, 0.82))}</div>
      <div style={{ opacity: fade(5) * (1 - ease(f, a(4, 0) - 4, 8) * 0) * ease(f, a(4, 0) - 6, 6) }}>
        {f >= a(4, 0) - 6 && sumRow(5, 600, [a(4, 0.28), a(4, 0.4), a(4, 0.52), a(4, 0.62), a(4, 0.72)], a(4, 0.86))}
      </div>
      <div style={{ opacity: fade(6) * ease(f, a(5, 0) - 6, 6) }}>
        {f >= a(5, 0) - 6 && sumRow(6, 600, [a(5, 0.2), a(5, 0.3), a(5, 0.4), a(5, 0.5), a(5, 0.6), a(5, 0.7)], a(5, 0.88))}
      </div>
      <div style={{ opacity: ease(f, a(6, 0) - 6, 6) }}>
        {f >= a(6, 0) - 6 && sumRow(7, 600, [a(6, 0.3), a(6, 0.46), a(6, 0.62), a(6, 0.8), a(7, 0.3), a(7, 0.5), a(7, 0.7)], a(8, 0.42), fin > 0.5 ? C.green : C.ink)}
      </div>
      <Answer x={1730} y={330} value="B" start={a(8, 1)} chime={CHIME} />
      <Confetti x={1730} y={330} start={a(8, 1) + 10} seed={7} />
    </>
  );
};

// ---------- sol2-moves ----------
const W14 = 'IIOIOOIIOOIOIO';
const WORD3 = 'IIOIOO';

const CarIcon: React.FC<{ x: number; y: number; n: number | string; o?: number; scale?: number }> = ({ x, y, n, o = 1, scale = 1 }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
    <CarShape n={n} x={x} y={y} sc={scale} />
  </svg>
);

const Sol2Moves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  // 14-move example (lines 3-5)
  const fillStart = a(4, 0.08);
  const step = 8;
  const shown = (i: number) => f >= fillStart + i * step;
  const cnt = (up: number, ch: string) => W14.slice(0, up).split('').filter((c) => c === ch).length;
  const nShown = Math.max(0, Math.min(14, Math.floor((f - fillStart) / step) + 1));
  const ins = cnt(nShown, 'I');
  const outs = cnt(nShown, 'O');
  const grp1 = 1 - ease(f, a(5, 0) - 4, 8); // 14-slot display leaves when the 3-car example starts
  const heading = ease(f, 2, 10) * (1 - ease(f, a(1, 0) - 2, 8));
  const row1 = ease(f, a(1, 0.15), 10) * grp1;
  // 3-car example (lines 6-8)
  const ex = ease(f, a(5, 0) - 2, 10);
  const cx = (i: number) => 960 + (i - 2.5) * 150;
  const outNum: Record<number, number> = { 2: 1, 4: 2, 5: 3 };
  const inCar: Record<number, number> = { 1: 1, 3: 2, 0: 3 };
  const arcs: [number, number][] = [[2, 1], [4, 3], [5, 0]];
  return (
    <>
      <Text x={960} y={250} w={1500} size={72} weight={900} align="center" style={{ opacity: heading }}>Write down the moves</Text>
      {/* line 2: straight out = IN then OUT */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, fontSize: 48, fontWeight: 800, opacity: row1 }}>
        <span>straight out</span>
        <span style={{ color: C.muted }}>=</span>
        <span style={{ display: 'inline-flex', gap: 16 }}>
          <span style={{ width: 112, height: 70, borderRadius: 18, background: GOOD, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>IN</span>
          <span style={{ width: 112, height: 70, borderRadius: 18, background: BIG, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>OUT</span>
        </span>
        <span style={{ color: C.muted }}>right away</span>
      </div>
      {/* lines 3-5: 14 slots */}
      {range(14).map((i) => {
        const x = 960 + (i - 6.5) * 122;
        const inSlot = ease(f, a(2, 0.2 + i * 0.03), 8);
        return (
          <div key={i} style={{ opacity: grp1 }}>
            <div style={{ position: 'absolute', left: x - 56, top: 342, width: 112, height: 76, borderRadius: 18, border: `4px dashed #b3bacb`, opacity: inSlot, boxSizing: 'border-box' }} />
            {shown(i) && f >= fillStart && <Chip kind={W14[i] === 'I' ? 'IN' : 'OUT'} x={x} y={380} w={108} size={38} o={ease(f, fillStart + i * step, 6)} />}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 460, textAlign: 'center', opacity: ease(f, a(2, 0.55), 10) * (1 - ease(f, a(3, 0) - 2, 8)) }}>
        <span style={{ fontSize: 62, fontWeight: 900 }}><span style={{ color: GOOD }}>7 INs</span> + <span style={{ color: BIG }}>7 OUTs</span> = 14 moves</span>
      </div>
      <Card x={410} y={470} w={1100} border={RED} style={{ padding: '16px 30px', boxSizing: 'border-box', textAlign: 'center', fontSize: 54, fontWeight: 900, color: RED, opacity: ease(f, a(3, 0.15), 10) * (1 - ease(f, a(4, 0) - 2, 8)) * grp1 }}>
        no OUT from an empty siding
      </Card>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: ease(f, a(4, 0.02), 10) * grp1, fontSize: 56, fontWeight: 900 }}>
        <div style={{ background: C.card, borderRadius: 22, padding: '10px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <span style={{ color: BIG }}>OUTs</span> so far <span style={{ fontSize: 80, color: BIG }}>{outs}</span>
        </div>
        <span style={{ fontSize: 84 }}>≤</span>
        <div style={{ background: C.card, borderRadius: 22, padding: '10px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <span style={{ color: GOOD }}>INs</span> so far <span style={{ fontSize: 80, color: GOOD }}>{ins}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 650, textAlign: 'center', opacity: ease(f, a(4, 0.6), 10) * grp1 }}>
        <span style={{ fontSize: 70, fontWeight: 900 }}><span style={{ color: BIG }}>OUTs</span> ≤ <span style={{ color: GOOD }}>INs</span></span>
      </div>
      {/* lines 6-8: IN IN OUT IN OUT OUT */}
      {WORD3.split('').map((ch, i) => {
        const hl = f >= a(7, 0.04 + i * 0.09) && f < a(7, 0.04 + (i + 1) * 0.09);
        return <Chip key={i} kind={ch === 'I' ? 'IN' : 'OUT'} x={cx(i)} y={380} o={ease(f, a(5, 0) - 2 + i * 3, 8) * ex} hl={hl} />;
      })}
      {Object.entries(outNum).map(([i, k]) => (
        <div key={i} style={{ position: 'absolute', left: cx(Number(i)) - 34, top: 238, width: 68, height: 68, borderRadius: '50%', background: C.violetSoft, color: BIG, border: `4px solid ${BIG}`, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a(5, 0.35 + (k - 1) * 0.2), 10), transform: `scale(${pop(f, a(5, 0.35 + (k - 1) * 0.2))})` }}>{k}</div>
      ))}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {arcs.map(([o, i], k) => {
          const p = ease(f, a(6, 0.15 + k * 0.2), 14);
          if (p <= 0) return null;
          const x1 = cx(o);
          const x2 = cx(i);
          const depth = 40 + Math.abs(x1 - x2) * 0.3;
          const d = `M ${x1} 424 C ${x1} ${424 + depth}, ${x2} ${424 + depth}, ${x2} 428`;
          return (
            <g key={k} opacity={p}>
              <path d={d} fill="none" stroke={BIG} strokeWidth={7} strokeLinecap="round" />
              <polygon points={`${x2},422 ${x2 - 14},446 ${x2 + 14},446`} fill={BIG} />
            </g>
          );
        })}
      </svg>
      {Object.entries(inCar).map(([i, c]) => (
        <CarIcon key={i} n={c} x={cx(Number(i))} y={272} o={ease(f, a(6, 0.3 + (c === 2 ? 0 : c === 1 ? 0.2 : 0.4)), 10) * ex} scale={0.9} />
      ))}
      <Text x={960} y={660} w={900} size={46} weight={800} color={C.muted} align="center" style={{ opacity: ease(f, a(7, 0.55), 10) * ex }}>arrival order</Text>
      {[3, 1, 2].map((c, i) => (
        <CarIcon key={c} n={c} x={960 + (i - 1) * 150} y={775} o={ease(f, a(7, 0.66 + i * 0.1), 10) * ex} />
      ))}
    </>
  );
};

// ---------- sol2-grid ----------
const P = (i: number, j: number): Pt => [200 + 96 * i, 830 - 96 * j];
const GV: Record<string, number> = {};
for (let i = 0; i < 8; i++) for (let j = 0; j <= i; j++) GV[`${i},${j}`] = i === 0 && j === 0 ? 1 : (GV[`${i - 1},${j}`] ?? 0) + (GV[`${i},${j - 1}`] ?? 0);

const Sol2Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const path: Pt[] = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [3, 3]].map(([i, j]) => P(i, j));
  const pathP = ease(f, a(1, 0.3), Math.round(0.6 * scene.lines[1].frames));
  const pathLen = 576;
  const shownNum = (i: number, j: number): number => {
    const base = (j * 8 + i) * 0; // placeholder for clarity
    void base;
    const early = (i === 3 && j === 2) || (i === 4 && j === 1) || (i === 4 && j === 2);
    const rule = ease(f, a(2, i === 4 && j === 2 ? 0.55 : 0.25), 10);
    // fill row by row (j ascending, then i) from line 4
    const idx = j * 8 + i;
    const filled = ease(f, a(3, 0.02) + Math.floor(idx * 2.2), 8);
    return Math.max(early ? rule : 0, filled * (i === 7 && j === 7 ? 0 : 1));
  };
  const topO = ease(f, a(3, 0.8), 10);
  const diagO = (i: number) => ease(f, a(4, 0.1 + i * 0.07), 10);
  const grey = ease(f, a(0, 0.2), 14);
  const tbl = ease(f, a(4, 0.3), 14);
  const brk = ease(f, a(5, 0.25), 12);
  const ruleO = ease(f, a(2, 0.35), 10) * (1 - ease(f, a(4, 0.05), 8));
  const pill = ease(f, a(1, 0.1), 10);
  const word = ['IN', 'IN', 'OUT', 'IN', 'OUT', 'OUT'];
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <polygon points={`${P(0, 0)} ${P(0, 7)} ${P(7, 7)}`} fill="rgba(138,145,160,0.2)" opacity={grey} />
        {range(8).map((i) => (
          <g key={i} opacity={ease(f, 2 + i * 2, 14)}>
            <line x1={P(i, 0)[0]} y1={P(i, 0)[1]} x2={P(i, i)[0]} y2={P(i, i)[1]} stroke="#cfd5e3" strokeWidth={4} />
            <line x1={P(i, i)[0]} y1={P(i, i)[1]} x2={P(7, i)[0]} y2={P(7, i)[1]} stroke="#cfd5e3" strokeWidth={4} />
          </g>
        ))}
        <line x1={P(0, 0)[0]} y1={P(0, 0)[1]} x2={P(7, 7)[0]} y2={P(7, 7)[1]} stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, a(0, 0.5), 14)} />
        {range(8).flatMap((i) => range(i + 1).map((j) => <circle key={`${i}-${j}`} cx={P(i, j)[0]} cy={P(i, j)[1]} r={8} fill="#b3bacb" opacity={ease(f, 8 + i * 2, 10) * (1 - Math.min(1, shownNum(i, j)))} />))}
        {/* the example path */}
        <polyline points={path.map((p) => p.join(',')).join(' ')} fill="none" stroke={BIG} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={pathLen} strokeDashoffset={pathLen * (1 - pathP)} opacity={1 - ease(f, a(2, 0.05), 10)} />
        {/* rule arrows at (4,2) */}
        <g opacity={ruleO}>
          <Arrow pts={[[P(3, 2)[0] + 34, P(3, 2)[1]], [P(4, 2)[0] - 34, P(4, 2)[1]]]} color={C.blue} dash="1 0" w={7} />
          <Arrow pts={[[P(4, 1)[0], P(4, 1)[1] - 34], [P(4, 2)[0], P(4, 2)[1] + 34]]} color={C.amber} dash="1 0" w={7} />
          <circle cx={P(4, 2)[0]} cy={P(4, 2)[1]} r={32} fill="none" stroke={GOOD} strokeWidth={6} />
        </g>
        {range(8).flatMap((i) => range(i + 1).map((j) => {
          const o = shownNum(i, j);
          if (o <= 0 || (i === 7 && j === 7)) return null;
          const diag = i === j;
          const col = diag && diagO(i) > 0 ? GOOD : C.ink;
          return (
            <g key={`n${i}-${j}`} opacity={o}>
              {diag && <circle cx={P(i, j)[0]} cy={P(i, j)[1]} r={31} fill="none" stroke={GOOD} strokeWidth={5} opacity={diagO(i)} />}
              <text x={P(i, j)[0]} y={P(i, j)[1]} fontSize={44} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">{GV[`${i},${j}`]}</text>
            </g>
          );
        }))}
        <g opacity={topO} transform={`translate(${P(7, 7)[0]} ${P(7, 7)[1]}) scale(${0.8 + 0.2 * topO})`}>
          <circle r={44} fill="none" stroke={GOOD} strokeWidth={8} />
          <text fontSize={44} fontWeight={900} fill={GOOD} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">429</text>
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 1000, top: 150, display: 'flex', flexDirection: 'column', gap: 16, opacity: pill }}>
        <div style={{ alignSelf: 'flex-start', background: GOOD, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 900 }}>IN = step right →</div>
        <div style={{ alignSelf: 'flex-start', background: BIG, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 900 }}>OUT = step up ↑</div>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 345, opacity: ruleO }}>
        <Tex tex={'9 = 4 + 5'} size={96} />
      </div>
      <div style={{ opacity: tbl }}>
        <OrdersTable x={1130} y={340} pitch={96} cw={88} size={42} cols={range(8)} vals={TABLE} headO={() => 1} valO={() => 1} hl={{ 7: GOOD }} labels={false} />
        <div style={{ position: 'absolute', left: 985, top: 340, width: 140, fontSize: 36, fontWeight: 800, color: C.muted, lineHeight: '70px' }}>cars</div>
        <div style={{ position: 'absolute', left: 985, top: 422, width: 140, fontSize: 36, fontWeight: 800, color: C.muted, lineHeight: '70px' }}>orders</div>
      </div>
      <Card x={1000} y={560} w={860} style={{ padding: '14px 20px', boxSizing: 'border-box', opacity: brk }}>
        <div style={{ position: 'relative', height: 170 }}>
          {word.map((w, i) => (
            <div key={i}>
              <div style={{ position: 'absolute', left: 30 + i * 135, top: 6, width: 118, height: 60, borderRadius: 16, background: w === 'IN' ? GOOD : BIG, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{w}</div>
              <div style={{ position: 'absolute', left: 30 + i * 135, top: 70, width: 118, textAlign: 'center', fontSize: 96, fontWeight: 900, color: w === 'IN' ? GOOD : BIG, lineHeight: 1.1 }}>{w === 'IN' ? '(' : ')'}</div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; letter: string; value: string; note: string; o: number; children?: React.ReactNode }> = ({ x, letter, value, note, o, children }) =>
  o <= 0 ? null : (
    <Card x={x} y={320} w={410} h={440} border={RED} style={{ opacity: o, transform: `translateY(${(1 - o) * 24}px)`, textAlign: 'center' }}>
      <div style={{ position: 'absolute', left: 20, top: 16, width: 56, height: 56, borderRadius: '50%', background: RED, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 96, fontWeight: 900, color: RED, marginTop: 40 }}>{value}</div>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.ink, marginTop: 4, lineHeight: 1.2 }}>{note}</div>
      {children}
    </Card>
  );

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const col8 = ease(f, a(1, 0.25), 12);
  const vals: (number | string)[] = [...TABLE, 1430];
  const hl: Record<number, string> = {};
  if (f >= a(0, 0.3) && f < a(1, 0)) hl[6] = RED;
  if (f >= a(1, 0.25) && f < a(2, 0)) hl[8] = RED;
  const mini = (i: number, j: number): Pt => [60 + i * 50, 180 - j * 50];
  const mp: Pt[] = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3]].map(([i, j]) => mini(i, j));
  return (
    <>
      <OrdersTable x={300} y={134} pitch={128} cw={114} cols={range(9)} vals={vals} headO={(i) => (i === 8 ? col8 : 1)} valO={(i) => (i === 8 ? col8 : 1)} hl={hl} />
      <TrapCard x={60} letter="A" value="132" note="= 6 cars" o={ease(f, a(0, 0.06), 12)}><div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 26 }}>one car short</div></TrapCard>
      <TrapCard x={500} letter="D" value="1430" note="= 8 cars" o={ease(f, a(1, 0.06), 12)}><div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 26 }}>one car too many</div></TrapCard>
      <TrapCard x={940} letter="E" value="3432" note="all grid paths" o={ease(f, a(2, 0.06), 12)}>
        <svg width={260} height={220} viewBox="0 0 260 220" style={{ position: 'absolute', left: 75, top: 215 }}>
          <polygon points={`${mini(0, 0)} ${mini(0, 3)} ${mini(3, 3)}`} fill="rgba(138,145,160,0.25)" />
          <line x1={mini(0, 0)[0]} y1={mini(0, 0)[1]} x2={mini(3, 3)[0]} y2={mini(3, 3)[1]} stroke={RED} strokeWidth={4} strokeDasharray="10 8" />
          {range(4).flatMap((i) => range(4).map((j) => <circle key={`${i}${j}`} cx={mini(i, j)[0]} cy={mini(i, j)[1]} r={5} fill="#b3bacb" />))}
          <polyline points={mp.map((p) => p.join(',')).join(' ')} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </TrapCard>
      <TrapCard x={1380} letter="C" value="572" note="not in the table" o={ease(f, a(3, 0.06), 12)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 255, fontSize: 130, fontWeight: 900, color: RED, opacity: 0.9 }}>✗</div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VQ = [3, 0, 0, 0, 0, 0]; // 3 first; the others are unknown

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const star = pop(f, at(scene, 0, 0.55));
  return (
    <>
      <Text x={960} y={118} w={1600} size={68} weight={900} align="center" style={fadeUp(f, 0)}>6 cars · car 3 arrives first</Text>
      <Fig>
        <Rails n={6} labels={false} />
        <ExitSlots n={6} />
        {VQ.map((c, i) => (
          <CarShape key={i} n={c === 0 ? '?' : c} x={Q(i)[0]} y={330} o={ease(f, 4 + i * 4, 10)} ring={c === 3 ? C.amber : undefined} />
        ))}
        <g transform={`translate(${Q(0)[0] + 44} 282) scale(${star})`}>
          <polygon points="0,-26 8,-8 28,-8 12,5 18,25 0,13 -18,25 -12,5 -28,-8 -8,-8" fill={C.amber} />
        </g>
      </Fig>
      <Text x={960} y={560} w={1500} size={64} weight={900} align="center" color={C.violet} style={fadeUp(f, at(scene, 1, 0.1))}>How many arrival orders work?</Text>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const order = [3, 2, 1, 5, 4, 6];
  const plan = buildPlan(6, order, [{ t: a(0, 0.12), d: 40, kind: 'in' }]);
  return (
    <>
      <Fig>
        <Rails n={6} labels={false} />
        <ExitSlots n={6} />
        {order.map((c) => (
          <Car key={c} n={c} kf={plan[c]} ring={f >= a(0, 0.35) && f >= 0 ? (c <= 2 ? GOOD : c >= 4 ? BIG : undefined) : undefined} />
        ))}
        <Brace x1={Q(0)[0] - 62} x2={Q(1)[0] + 62} y={262} color={GOOD} o={ease(f, a(0, 0.45), 12)} label="2 orders" />
        <Brace x1={Q(2)[0] - 62} x2={Q(4)[0] + 62} y={262} color={BIG} o={ease(f, a(1, 0.15), 12)} label="5 ways" />
      </Fig>
      <div style={{ position: 'absolute', left: 120, top: 470, ...fadeUp(f, a(2, 0.05)) }}>
        <Tex tex={'2 \\times 5 = 10'} size={130} />
      </div>
      <Answer x={1600} y={640} value="10" start={a(2, 0.85)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const s1 = 1 - ease(f, a(1, 0) - 4, 10);
  const barW = 1500;
  const green = (429 / 5040) * barW;
  const bar = ease(f, a(0, 0.3), 24);
  const key = ease(f, a(1, 0.05), 12);
  const tb = ease(f, a(2, 0.05), 12);
  return (
    <>
      <div style={{ opacity: s1 }}>
        <Text x={960} y={120} w={1600} size={76} weight={900} align="center" style={fadeUp(f, a(0, 0.15))}>
          <span style={{ color: C.green }}>429</span> of 5040 orders work
        </Text>
        <div style={{ position: 'absolute', left: 210, top: 300, width: barW, height: 80, borderRadius: 20, background: '#f1c4c4', overflow: 'hidden', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
          <div style={{ position: 'absolute', inset: 0, background: RED, width: `${bar * 100}%` }} />
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: green * bar, background: C.green }} />
        </div>
        <div style={{ position: 'absolute', left: 210, top: 405, fontSize: 56, fontWeight: 900, color: C.green, opacity: ease(f, a(0, 0.4), 10) }}>429 work</div>
        <div style={{ position: 'absolute', left: 210 + barW - 500, top: 405, width: 500, textAlign: 'right', fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, a(0, 0.75), 10) }}>4611 jam</div>
        <BigPill x={560} y={640} color={C.green} size={64} o={pop(f, a(0, 0.5))}>WORK ✓</BigPill>
        <BigPill x={1360} y={640} color={RED} size={104} o={pop(f, a(0, 0.8))}>JAM ✗</BigPill>
      </div>
      <div style={{ opacity: key * (1 - ease(f, a(2, 0.0) - 4, 8) * 0) }}>
        <Card x={140} y={140} w={1640} h={400} style={{ opacity: key }}>
          <div style={{ position: 'absolute', left: 50, top: 60, display: 'flex', alignItems: 'center', gap: 40 }}>
            <svg width={240} height={150} viewBox="-120 -75 240 150">
              <CarShape n="k" x={0} y={0} sc={1.5} />
            </svg>
            <div style={{ fontSize: 64, fontWeight: 900 }}>first car <span style={{ color: C.amber }}>k</span></div>
          </div>
          <div style={{ position: 'absolute', left: 50, top: 250, display: 'flex', alignItems: 'center', gap: 34, fontSize: 54, fontWeight: 900 }}>
            <div style={{ background: C.primarySoft, border: `5px solid ${GOOD}`, borderRadius: 24, padding: '10px 30px', color: GOOD, opacity: ease(f, a(1, 0.45), 12) }}>smaller group</div>
            <div style={{ fontSize: 64, opacity: ease(f, a(1, 0.55), 12) }}>×</div>
            <div style={{ background: C.violetSoft, border: `5px solid ${BIG}`, borderRadius: 24, padding: '10px 30px', color: BIG, opacity: ease(f, a(1, 0.65), 12) }}>bigger group</div>
            <div style={{ fontSize: 44, color: C.muted, opacity: ease(f, a(1, 0.8), 12) }}>same kind of puzzle</div>
          </div>
        </Card>
      </div>
      <div style={{ opacity: tb }}>
        <OrdersTable x={400} y={620} pitch={142} cols={range(8)} vals={TABLE} hl={{ 7: GOOD }} />
      </div>
      <SignOff start={a(3, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    <>
      7 cars arrive one at a time. Each goes straight out or onto the siding (last in, first out). How many arrival orders let them leave as 1, 2, …, 7?
    </>,
    true,
    7,
  ),
  'sol1-three': Sol1Three,
  'sol1-split': Sol1Split,
  'sol1-table': Sol1Table,
  'sol2-moves': Sol2Moves,
  'sol2-grid': Sol2Grid,
  traps: Traps,
  variant: Variant,
  try2: makePause(<>6 cars, same siding, and car 3 arrives first. How many arrival orders work?</>, false, 6, true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a visible jam on the siding, no answer.
export const Thumb: React.FC = () => {
  const bottom = 502;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Work or', <span style={{ color: C.red }}>Jam?</span>, <div style={{ height: 210 }} />]}>
      <svg viewBox="340 290 1300 366" style={{ position: 'absolute', left: 0, top: 380, width: 1280, height: 360 }}>
        <FigK.Provider value={1}>
          <Rails n={5} bottom={bottom} labels={false} />
          <ExitSlots n={3} />
          {[7, 1, 4, 5, 3].map((c, i) => (
            <CarShape key={c} n={c} x={Q(i)[0]} y={330} />
          ))}
          <CarShape n={2} x={SL(0, bottom)[0]} y={SL(0, bottom)[1]} />
          <CarShape n={6} x={SL(1, bottom)[0]} y={SL(1, bottom)[1]} />
          <text x={1150} y={512} fontSize={150} fontWeight={900} fill={C.red} textAnchor="middle" dominantBaseline="central">?</text>
        </FigK.Provider>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
