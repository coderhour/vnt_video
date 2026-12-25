import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-every-digit-to-2026';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const GREY = '#64748b';
const PUR = C.violet;
const GRN = C.primary;
const RED = C.red;
const OK = C.green;
const BLU = C.blue;
const AMB = C.amber;
const NEVER = 1e9;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ---------- primitives ----------
/** Absolutely-filled layer that fades in at s and out at o. */
const A: React.FC<{ s?: number; o?: number; dy?: number; z?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, z, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, zIndex: z, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};

const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; s?: number; o?: number; weight?: number; children: React.ReactNode }> = ({ x, y, w = 1500, size = 64, color = C.ink, s = 0, o, weight = 800, children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} align="center" size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);

const Chip: React.FC<{ cx: number; y: number; color: string; size?: number; s?: number; o?: number; children: React.ReactNode }> = ({ cx, y, color, size = 56, s = 0, o, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

/** Icon (tick or cross) centred at (x, y). */
const Icon: React.FC<{ x: number; y: number; ok: boolean; s?: number; o?: number; d?: number }> = ({ x, y, ok, s = 0, o, d = 84 }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${Math.min(k, 1.15)})` }}>
        <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
    </A>
  );
};

/** Curved line between two x positions at height y; depth > 0 dips downward, < 0 bulges up. Draws itself over 20 frames. */
const Arc: React.FC<{ x1: number; x2: number; y: number; depth: number; color: string; s: number; o?: number; arrow?: boolean; op?: number; width?: number }> = ({ x1, x2, y, depth, color, s, o, arrow, op = 1, width = 7 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 20);
  const mx = (x1 + x2) / 2;
  const cy = y + 2 * depth;
  const ang = Math.atan2(y - cy, x2 - mx);
  const hx = x2;
  const L = 22;
  const pts = [[hx, y], [hx - L * Math.cos(ang - 0.45), y - L * Math.sin(ang - 0.45)], [hx - L * Math.cos(ang + 0.45), y - L * Math.sin(ang + 0.45)]];
  return (
    <A s={s} o={o}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
        <path d={`M ${x1} ${y} Q ${mx} ${cy} ${x2} ${y}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {arrow && p > 0.85 && <polygon points={pts.map((q) => q.join(',')).join(' ')} fill={color} />}
      </svg>
    </A>
  );
};

/** Dashed vertical mirror line at x. */
const Mir: React.FC<{ x: number; y1: number; y2: number; s: number; o?: number; color?: string }> = ({ x, y1, y2, s, o, color = AMB }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x - 3, top: y1, height: y2 - y1, borderLeft: `6px dashed ${color}`, opacity: 0.85 }} />
  </A>
);

/** Bracket over [x1, x2] with a label. */
const Brk: React.FC<{ x1: number; x2: number; y: number; color: string; label: string; s: number; o?: number; size?: number }> = ({ x1, x2, y, color, label, s, o, size = 52 }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, height: 22, borderLeft: `6px solid ${color}`, borderRight: `6px solid ${color}`, borderTop: `6px solid ${color}`, borderRadius: '10px 10px 0 0', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: x1, top: y - size * 1.35, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
  </A>
);

// ---------- digit cells: columns are always thousands / hundreds / tens / ones ----------
const COLS = [AMB, PUR, BLU, GRN];
const HEADS = ['thousands', 'hundreds', 'tens', 'ones'];
const PADC = '#b9c0cd';
type Cfg = { x0: number; pitch: number; w: number; h: number; size: number; rp: number; y0: number; L: number };
const cx = (g: Cfg, i: number) => g.x0 + i * g.pitch;
const cy = (g: Cfg, r: number) => g.y0 + r * g.rp;
const padOf = (s: string) => {
  let k = 0;
  while (k < s.length - 1 && s[k] === '0') k++;
  return k;
};
const Ln: React.FC<{ x: number; y: number; size?: number; color?: string; s?: number; o?: number; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, s = 0, o, weight = 800, w = 840, children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);

const Block: React.FC<{ g: Cfg; rows: string[]; s: (r: number) => number; cs?: (r: number, i: number) => number; o?: number; ring?: (r: number, i: number, f: number) => string | undefined; op?: (r: number, i: number, f: number) => number }> = ({ g, rows, s, cs, o, ring, op }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((row, r) => {
        const a0 = ease(f, s(r), 10) * (1 - ease(f, o ?? NEVER, 10));
        const a = a0;
        if (a0 < 0.01 && !cs) return null;
        if (row === '⋮') {
          return <div key={r} style={{ position: 'absolute', left: g.x0, top: cy(g, r), width: g.pitch * (g.L - 1) + g.w, height: g.h, textAlign: 'center', fontSize: g.size, fontWeight: 900, color: C.muted, lineHeight: `${g.h}px`, opacity: a }}>⋮</div>;
        }
        const i0 = g.L - row.length;
        const pad = padOf(row);
        return row.split('').map((ch, j) => {
          const i = i0 + j;
          const a = cs ? ease(f, cs(r, i), 10) * (1 - ease(f, o ?? NEVER, 10)) : a0;
          if (a < 0.01) return null;
          const isPad = j < pad;
          const col = COLS[4 - g.L + i];
          const rg = ring?.(r, i, f);
          return (
            <div key={`${r}-${j}`} style={{ position: 'absolute', left: cx(g, i), top: cy(g, r), width: g.w, height: g.h, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `4px solid ${isPad ? '#e1e5ee' : col}`, color: isPad ? PADC : col, fontSize: g.size, fontWeight: 900, fontVariantNumeric: 'tabular-nums', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a * (op?.(r, i, f) ?? 1), boxShadow: rg ? `0 0 0 8px ${rg}` : '0 3px 8px rgba(30,40,80,0.08)' }}>
              {ch}
            </div>
          );
        });
      })}
    </>
  );
};
const Heads: React.FC<{ g: Cfg; from?: number; y: number; s: number; o?: number }> = ({ g, from = 0, y, s, o }) => (
  <A s={s} o={o}>
    {HEADS.map((h, c) => {
      const i = c - (4 - g.L);
      if (i < 0 || c < from) return null;
      return <Text key={c} x={cx(g, i) + g.w / 2} y={y} w={170} align="center" size={32} weight={800} color={COLS[c]} style={{ whiteSpace: 'nowrap', letterSpacing: -0.5 }}>{h}</Text>;
    })}
  </A>
);
const ColBox: React.FC<{ g: Cfg; i: number; r0: number; r1: number; color: string; s: number; o?: number }> = ({ g, i, r0, r1, color, s, o }) => (
  <A s={s} o={o} dy={0}>
    <div style={{ position: 'absolute', left: cx(g, i) - 10, top: cy(g, r0) - 10, width: g.w + 20, height: cy(g, r1) - cy(g, r0) + g.h + 20, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 20, background: `${color}14` }} />
  </A>
);
const ColTot: React.FC<{ g: Cfg; i: number; y: number; children: React.ReactNode; s: number; o?: number; color?: string; size?: number }> = ({ g, i, y, children, s, o, color, size = 50 }) => (
  <A s={s} o={o}>
    <Text x={cx(g, i) + g.w / 2} y={y} w={200} align="center" size={size} weight={900} color={color ?? COLS[4 - g.L + i]} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);

const GI: Cfg = { x0: 120, pitch: 170, w: 84, h: 84, size: 60, rp: 100, y0: 190, L: 4 };
const G3: Cfg = { x0: 260, pitch: 170, w: 84, h: 58, size: 50, rp: 57, y0: 176, L: 3 };
const G4: Cfg = { x0: 120, pitch: 170, w: 84, h: 84, size: 60, rp: 100, y0: 190, L: 4 };
const R3 = ['000', '001', '002', '⋮', '007', '008', '009', '010', '⋮', '999'];
const R4 = ['1000', '1001', '⋮', '1999'];

// ---------- block bar: 0-999 | 1000-1999 | 2000-2026 ----------
const SEGC = [BLU, PUR, AMB];
const BBar: React.FC<{ x0: number; ws: number[]; labs?: string[]; y: number; size?: number; s: number; o?: number; lit?: (i: number, f: number) => boolean; tots?: ([string, number] | null)[]; tags?: boolean; nts?: boolean }> = ({ x0, ws, labs = ['0–999', '1000–1999', '2000–2026'], y, size = 52, s, o, lit, tots, tags, nts }) => {
  const f = useCurrentFrame();
  let x = x0;
  return (
    <A s={s} o={o}>
      {ws.map((w, i) => {
        const l = x;
        x += w + 20;
        const on = lit?.(i, f);
        const c = SEGC[ws.length === 1 ? 0 : i];
        const tot = tots?.[i];
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: l, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${c}`, background: on ? `${c}33` : '#fff', boxShadow: on ? `0 0 0 9px ${c}44` : '0 4px 12px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{labs[i]}</div>
            {tags && <Text x={l + w / 2} y={y - 56} w={w} align="center" size={40} weight={800} color={c} style={{ whiteSpace: 'nowrap' }}>thousands digit {i}</Text>}
            {tot && f >= tot[1] && <Text x={l + w / 2} y={y + 116} w={w + 40} align="center" size={56} weight={900} color={C.ink} style={{ whiteSpace: 'nowrap', opacity: ease(f, tot[1], 10) }}>{tot[0]}</Text>}
            {nts && i === 2 && <Text x={l + w / 2} y={y + 184} w={w + 40} align="center" size={34} weight={700} color={C.muted}>not to scale</Text>}
          </React.Fragment>
        );
      })}
    </A>
  );
};

// ---------- question card + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const Sn: React.FC = () => <>S(<i>n</i>)</>;
const QCard: React.FC<{ x: number; y: number; w: number; h: number; size: number; m1?: number; m2?: number; s?: number }> = ({ x, y, w, h, size, m1 = NEVER, m2 = NEVER, s = 2 }) => {
  const f = useCurrentFrame();
  const a = ease(f, m1, 18);
  const b = ease(f, m2, 18);
  return (
    <Card x={x} y={y} w={w} h={h} s={s}>
      <div style={{ padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
        Let <span style={hl(a)}><Sn /> be the sum of the digits of <i>n</i></span>. What is <span style={hl(b)}>S(1) + S(2) + S(3) + ⋯ + S(2026)</span>?
      </div>
    </Card>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; h: number; size: number; s?: number }> = ({ x, y, w, h, size, s = 2 }) => (
  <Card x={x} y={y} w={w} h={h} s={s}>
    <div style={{ padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
      What is <b>S(1) + S(2) + ⋯ + S(312)</b>?
      <div style={{ fontSize: size * 0.8, color: C.muted, marginTop: 8 }}><Sn /> = sum of the digits</div>
    </div>
  </Card>
);
const CH = ['28,054', '28,135', '28,189', '28,216', '29,189'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number; hi?: number; hiAt?: number }> = ({ x, y, start, size = 56, w = 300, gap = 24, hi, hiAt = NEVER }) => {
  const f = useCurrentFrame();
  const on = ease(f, hiAt, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const h = i === hi ? on : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: h > 0.5 ? OK : C.card, color: h > 0.5 ? '#fff' : C.ink, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: h > 0.5 ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ============================== intro ==============================
const IR = ['1', '2', '3', '⋮', '2025', '2026'];
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L1 = t(1, 0);
  return (
    <>
      <Heads g={GI} y={130} s={t(0, 0.02)} />
      <Block g={GI} rows={IR} s={(r) => t(0, 0.04 + r * 0.12)} />
      <ColBox g={GI} i={3} r0={0} r1={5} color={GRN} s={L1 + 6} />
      <ColBox g={GI} i={1} r0={0} r1={5} color={PUR} s={t(1, 0.4)} />
      <Chip cx={1330} y={250} color={GRN} size={64} s={L1 + 6}>ones digits</Chip>
      <Tx x={1330} y={390} w={400} size={150} color={C.ink} s={t(1, 0.3)}>?</Tx>
      <Chip cx={1330} y={600} color={PUR} size={64} s={t(1, 0.4)}>hundreds digits</Chip>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <QCard x={160} y={130} w={1600} h={240} size={64} m1={t(0, 0.5)} m2={t(1, 0.35)} />
      <Chips x={162} y={480} start={(i) => t(1, 0.55 + i * 0.07)} size={56} w={300} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g: Cfg = { x0: 850, pitch: 120, w: 100, h: 100, size: 70, rp: 0, y0: 170, L: 2 };
  return (
    <>
      <Block g={g} rows={['58']} s={() => t(0, 0.1)} />
      <Tx x={960} y={330} size={84} s={t(0, 0.45)}>S(58) = <span style={{ color: BLU }}>5</span> + <span style={{ color: GRN }}>8</span> = <span style={{ color: OK }}>13</span></Tx>
      <Chip cx={960} y={540} color={PUR} size={58} s={t(1, 0.15)}>add S(n) for n = 1, 2, 3, …, 2026</Chip>
    </>
  );
};

// ============================== pause cards ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} h={330} size={52} />
    <Chips x={100} y={560} start={() => 0} size={44} w={215} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={130} w={1150} h={200} size={56} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-split ==============================
const Split: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const ts = [t(1, 0.05), t(1, 0.42), t(1, 0.78), t(2, 0)];
  const lit = (i: number, f: number) => f >= ts[i] && f < ts[i + 1];
  return (
    <>
      <BBar x0={160} ws={[1540]} labs={['0 to 2026']} y={340} s={t(0, 0.1)} o={t(0, 0.5)} />
      <BBar x0={160} ws={[600, 600, 300]} y={340} s={t(0, 0.5)} tags nts lit={lit} />
      <Chip cx={960} y={640} color={GREY} size={68} s={t(2, 0.2)}>S(0) = 0</Chip>
    </>
  );
};

// ============================== sol1-ones ==============================
const Ones: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const run = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '1', '…'];
  return (
    <>
      <Heads g={G3} from={1} y={120} s={2} />
      <Block g={G3} rows={R3} s={(r) => t(0, 0.05 + r * 0.04)} ring={(r, i, ff) => (r === 4 && i < 2 && ff >= t(0, 0.45) ? C.violetSoft : undefined)} />
      <Tx x={1300} y={230} w={900} size={92} s={t(0, 0.3)} o={t(1, 0)}>7 → <span style={{ color: PADC }}>00</span>7</Tx>
      <ColBox g={G3} i={2} r0={0} r1={9} color={GRN} s={t(1, 0.05)} />
      {run.map((d, k) => (
        <A key={k} s={t(1, 0.1 + k * 0.06)}>
          <div style={{ position: 'absolute', left: 760 + k * 84, top: 200, width: 74, height: 74, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `4px solid ${GRN}`, color: GRN, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 8px rgba(30,40,80,0.08)' }}>{d}</div>
        </A>
      ))}
      <Ln x={760} y={330} size={64} s={t(2, 0.15)}>1000 ÷ 10 = <span style={{ color: BLU }}>100</span> runs</Ln>
      <Ln x={760} y={430} size={64} s={t(2, 0.55)}>each digit: <span style={{ color: BLU }}>100</span> times</Ln>
      <Ln x={760} y={540} size={64} s={t(3, 0.1)}>0 + 1 + 2 + ⋯ + 9 = <span style={{ color: OK }}>45</span></Ln>
      <Ln x={760} y={640} size={64} s={t(3, 0.5)}>100 × 45 = <span style={{ color: GRN }}>4500</span></Ln>
      <ColTot g={G3} i={2} y={766} s={t(3, 0.6)}>4500</ColTot>
    </>
  );
};

// ============================== sol1-other ==============================
const Bands: React.FC<{ x0: number; y: number; h: number; color: string; s: number; o?: number }> = ({ x0, y, h, color, s, o }) => (
  <A s={s} o={o}>
    {Array.from({ length: 10 }, (_, d) => (
      <div key={d} style={{ position: 'absolute', left: x0 + d * 108, top: y, width: 100, height: h, boxSizing: 'border-box', borderRadius: 16, background: `${color}22`, border: `5px solid ${color}`, color, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
    ))}
  </A>
);
const Other: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L1 = t(1, 0);
  const L2 = t(2, 0);
  return (
    <>
      <Heads g={G3} from={1} y={120} s={2} />
      <Block g={G3} rows={R3} s={() => 2} />
      <ColTot g={G3} i={2} y={766} s={2}>4500</ColTot>
      <ColBox g={G3} i={1} r0={0} r1={9} color={BLU} s={t(0, 0.05)} o={L1} />
      <ColBox g={G3} i={0} r0={0} r1={9} color={PUR} s={L1 + 4} />
      {/* tens: ten bands of ten numbers, then x10 */}
      <Ln x={760} y={140} size={52} color={BLU} s={t(0, 0.1)} o={L1}>tens column of 000–099</Ln>
      <Bands x0={770} y={220} h={100} color={BLU} s={t(0, 0.2)} o={L1} />
      <Brk x1={770} x2={870} y={410} color={BLU} label="10 numbers" s={t(0, 0.3)} o={L1} size={40} />
      <Ln x={760} y={500} size={64} s={t(0, 0.5)} o={L1}>× 10 hundreds</Ln>
      <Ln x={760} y={590} size={64} s={t(0, 0.6)} o={L1}>10 × 10 = <span style={{ color: BLU }}>100</span> times</Ln>
      <ColTot g={G3} i={1} y={766} s={t(0, 0.8)}>4500</ColTot>
      {/* hundreds: ten long bands */}
      <Ln x={760} y={140} size={52} color={PUR} s={L1 + 6} o={L2}>hundreds column of 000–999</Ln>
      <Bands x0={770} y={220} h={230} color={PUR} s={L1 + 10} o={L2} />
      <Brk x1={770} x2={870} y={540} color={PUR} label="100 in a row" s={t(1, 0.3)} o={L2} size={40} />
      <Ln x={760} y={640} size={64} s={t(1, 0.5)} o={L2}>each digit: <span style={{ color: PUR }}>100</span> times</Ln>
      <ColTot g={G3} i={0} y={766} s={t(1, 0.7)}>4500</ColTot>
      {/* three columns */}
      <Ln x={760} y={170} size={80} s={L2 + 6}>3 × 4500 = <span style={{ color: OK }}>13,500</span></Ln>
      <BBar x0={760} ws={[350, 350, 300]} y={400} size={48} s={L2 + 14} tots={[['13,500', t(2, 0.5)], null, null]} />
    </>
  );
};

// ============================== sol1-second ==============================
const Second: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const pulse = (i: number) => (i === 0 && f >= t(0, 0.4) ? `${AMB}55` : undefined);
  return (
    <>
      <Heads g={G4} y={130} s={2} />
      <Block g={G4} rows={R4} s={(r) => 2 + r * 3} ring={(r, i) => pulse(i)} />
      {[1, 2, 3].map((i) => (
        <ColTot key={i} g={G4} i={i} y={620} s={2}>4500</ColTot>
      ))}
      <ColBox g={G4} i={0} r0={0} r1={3} color={AMB} s={t(0, 0.3)} />
      <Ln x={760} y={160} size={64} s={t(0, 0.4)}><span style={{ color: AMB }}>1000 × 1 = 1000</span></Ln>
      <Ln x={760} y={260} size={60} s={t(1, 0.2)}>13,500 + 1,000 = <span style={{ color: OK }}>14,500</span></Ln>
      <Ln x={760} y={360} size={60} s={t(2, 0.2)}>13,500 + 14,500 = <span style={{ color: OK }}>28,000</span></Ln>
      <BBar x0={760} ws={[350, 350, 300]} y={540} size={48} s={2} tots={[['13,500', 2], ['14,500', t(1, 0.5)], null]} />
    </>
  );
};

// ============================== sol1-tail ==============================
const TG = (x0: number): Cfg => ({ x0, pitch: 58, w: 54, h: 54, size: 46, rp: 62, y0: 190, L: 4 });
const Tail: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const gs = [TG(80), TG(390), TG(700)];
  const rowsOf = (k: number) => Array.from({ length: k === 2 ? 7 : 10 }, (_, r) => String(2000 + k * 10 + r));
  const L2 = t(2, 0);
  const L4 = t(4, 0);
  return (
    <>
      {gs.map((g, k) => (
        <React.Fragment key={k}>
          <Tx x={g.x0 + 116} y={126} w={300} size={36} color={C.muted} s={t(0, 0.05 + k * 0.15)} weight={800}>{['2000–2009', '2010–2019', '2020–2026'][k]}</Tx>
          <Block g={g} rows={rowsOf(k)} s={(r) => t(0, 0.1 + (k * 10 + r) * 0.028)} />
          <ColBox g={g} i={0} r0={0} r1={k === 2 ? 6 : 9} color={AMB} s={t(1, 0.1)} o={L2} />
          <ColBox g={g} i={1} r0={0} r1={k === 2 ? 6 : 9} color={PUR} s={t(2, 0.05)} o={t(2, 0.5)} />
          <ColBox g={g} i={3} r0={0} r1={k === 2 ? 6 : 9} color={GRN} s={t(2, 0.55)} o={L4} />
          {k > 0 && <ColBox g={g} i={2} r0={0} r1={k === 2 ? 6 : 9} color={BLU} s={t(4, 0.05)} />}
        </React.Fragment>
      ))}
      <Ln x={1040} y={170} s={t(0, 0.6)}>26 + 1 = <span style={{ color: OK }}>27</span> numbers</Ln>
      <Ln x={1040} y={240} s={t(1, 0.4)}>27 × 2 = <span style={{ color: AMB }}>54</span></Ln>
      <Ln x={1040} y={310} s={t(2, 0.2)} color={PUR}>hundreds: all 0</Ln>
      <Ln x={1040} y={380} s={t(3, 0.1)}>45 + 45 = 90</Ln>
      <Ln x={1040} y={450} s={t(3, 0.4)}>0 + 1 + ⋯ + 6 = 21</Ln>
      <Ln x={1040} y={520} s={t(3, 0.7)}>90 + 21 = <span style={{ color: GRN }}>111</span></Ln>
      <Ln x={1040} y={600} s={t(4, 0.2)}>10 × 1 = 10</Ln>
      <Ln x={1040} y={670} s={t(4, 0.5)}>7 × 2 = 14</Ln>
      <Ln x={1040} y={740} s={t(4, 0.8)}>10 + 14 = <span style={{ color: BLU }}>24</span></Ln>
    </>
  );
};

// ============================== sol1-total ==============================
const Total1: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const L2 = t(2, 0);
  return (
    <>
      <Tx x={960} y={130} size={76} s={t(0, 0.15)} o={L2}><span style={{ color: AMB }}>54</span> + <span style={{ color: GRN }}>111</span> + <span style={{ color: BLU }}>24</span> = 189</Tx>
      <Tx x={960} y={250} size={76} s={t(1, 0.2)} o={L2}>28,000 + 189 = <span style={{ color: OK, opacity: ease(f, t(1, 0.5), 10) }}>28,189</span></Tx>
      <Answer x={1620} y={230} value="C" start={t(1, 0.97)} chime={CHIME} />
      <Chips x={162} y={450} start={() => 0} size={56} w={300} hi={2} hiAt={t(1, 0.95)} />
      {/* race table */}
      <Tx x={640} y={580} w={600} size={50} color={C.muted} s={L2 + 4}>0–1999</Tx>
      <Tx x={1280} y={580} w={500} size={50} color={C.muted} s={L2 + 4}>2000–2026</Tx>
      <Tx x={1640} y={580} w={300} size={50} color={C.muted} s={t(2, 0.6)}>total</Tx>
      <Ln x={120} y={650} size={56} color={GRN} s={L2 + 4} w={260}>ones</Ln>
      <Ln x={120} y={740} size={56} color={PUR} s={L2 + 4} w={260}>hundreds</Ln>
      <Tx x={640} y={650} w={600} size={50} s={t(2, 0.1)}>2 × 4500 = 9000</Tx>
      <Tx x={640} y={740} w={600} size={50} s={t(2, 0.1)}>2 × 4500 = 9000</Tx>
      <Tx x={1280} y={650} w={500} size={52} color={GRN} s={t(2, 0.55)}>+ 111</Tx>
      <Tx x={1280} y={740} w={500} size={52} color={PUR} s={t(2, 0.55)}>+ 0</Tx>
      <Tx x={1640} y={650} w={300} size={52} color={OK} s={t(2, 0.7)}>9,111 ✓</Tx>
      <Tx x={1640} y={740} w={300} size={52} color={C.muted} s={t(2, 0.7)}>9,000</Tx>
    </>
  );
};

// ============================== sol2-pair ==============================
const NL0 = 160;
const NL1 = 1760;
const Pair: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L2 = t(2, 0);
  const g: Cfg = { x0: 120, pitch: 170, w: 84, h: 84, size: 60, rp: 100, y0: 430, L: 4 };
  const f = useCurrentFrame();
  const ny = 230;
  const sums = [['0 + 1 = 1'], ['3 + 6 = 9'], ['5 + 4 = 9'], ['8 + 1 = 9']] as const;
  return (
    <>
      <A s={2}>
        <div style={{ position: 'absolute', left: NL0, top: ny, width: NL1 - NL0, height: 8, borderRadius: 4, background: C.muted }} />
        {[NL0, NL1].map((x, k) => (
          <React.Fragment key={k}>
            <div style={{ position: 'absolute', left: x - 18, top: ny - 14, width: 36, height: 36, borderRadius: 18, background: k ? AMB : GRN, boxShadow: `0 0 0 8px ${k ? AMB : GRN}44`, opacity: ease(f, t(0, k ? 0.55 : 0.2), 10) }} />
            <Text x={x} y={ny + 36} w={180} align="center" size={56} weight={900} color={k ? AMB : GRN} style={{ opacity: ease(f, t(0, k ? 0.55 : 0.2), 10) }}>{k ? '1999' : '0'}</Text>
          </React.Fragment>
        ))}
      </A>
      <Arc x1={NL0} x2={NL1} y={ny} depth={-120} color={GRN} s={t(1, 0.12)} arrow />
      <Arc x1={NL0 + 40} x2={NL1 - 40} y={ny} depth={-80} color={BLU} s={t(1, 0.42)} arrow />
      <Ln x={760} y={440} size={60} s={t(1, 0.2)} o={L2}>0 + 1999 = 1999</Ln>
      <Ln x={760} y={540} size={60} s={t(1, 0.5)} o={L2}>1 + 1998 = 1999</Ln>
      {/* column addition */}
      <Heads g={g} y={350} s={L2 + 4} />
      <Block g={g} rows={['0358']} s={() => L2 + 4} />
      <A s={L2 + 6}><Text x={40} y={g.y0 + 110} w={70} size={64} weight={900} color={C.muted}>+</Text></A>
      <Block g={{ ...g, y0: g.y0 + 100 }} rows={['1641']} s={() => L2 + 8} />
      <A s={L2 + 10}><div style={{ position: 'absolute', left: 110, top: g.y0 + 210, width: 570, height: 6, background: C.ink, borderRadius: 3 }} /></A>
      <Block g={{ ...g, y0: g.y0 + 230 }} rows={['1999']} s={() => 1e9} cs={(r, i) => t(3, 0.2 + i * 0.17)} />
      <Ln x={760} y={470} size={60} s={t(2, 0.3)}>358 + 1641</Ln>
      {sums.map(([txt], k) => (
        <Ln key={k} x={760} y={540 + k * 76} size={56} s={t(3, 0.2 + k * 0.17)}>{txt}</Ln>
      ))}
      <Chip cx={1500} y={560} color={OK} size={52} s={t(3, 0.8)}>no carrying</Chip>
    </>
  );
};

// ============================== sol2-why ==============================
const Why: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const g: Cfg = { x0: 120, pitch: 170, w: 84, h: 84, size: 60, rp: 100, y0: 260, L: 4 };
  const g2 = { ...g, y0: g.y0 + 100 };
  const g3 = { ...g, y0: g.y0 + 230 };
  return (
    <>
      <Heads g={g} y={180} s={2} />
      <Block g={g} rows={['1999']} s={() => 2} />
      <A s={4}><Text x={40} y={g.y0 + 110} w={70} size={64} weight={900} color={C.muted}>−</Text></A>
      <Block g={g2} rows={['0358']} s={() => 6} />
      <A s={8}><div style={{ position: 'absolute', left: 110, top: g.y0 + 210, width: 570, height: 6, background: C.ink, borderRadius: 3 }} /></A>
      <Block g={g3} rows={['1641']} s={() => t(0, 0.3)} cs={(r, i) => t(0, 0.3 + i * 0.1)} />
      <Ln x={760} y={170} size={64} color={RED} s={t(0, 0.5)} o={t(1, 0)}>never borrow</Ln>
      <Ln x={760} y={260} size={52} s={t(0, 0.3)} o={t(1, 0)}>9 − 3 = 6, 9 − 5 = 4, 9 − 8 = 1</Ln>
      <Ln x={760} y={170} size={52} s={t(1, 0.05)}>358: 3 + 5 + 8 = 16</Ln>
      <Ln x={760} y={245} size={52} s={t(1, 0.3)}>1641: 1 + 6 + 4 + 1 = 12</Ln>
      <Ln x={760} y={320} size={52} s={t(1, 0.55)}>16 + 12 = <span style={{ color: OK }}>28</span></Ln>
      <Ln x={760} y={395} size={52} s={t(1, 0.75)}>1 + 9 + 9 + 9 = <span style={{ color: OK }}>28</span></Ln>
      <Ln x={760} y={500} size={56} s={t(2, 0.2)}>2000 numbers ÷ 2 = <span style={{ color: PUR }}>1000</span> pairs</Ln>
      <Ln x={760} y={600} size={64} s={t(3, 0.2)}>1000 × 28 = <span style={{ color: OK }}>28,000</span></Ln>
    </>
  );
};

// ============================== sol2-tail ==============================
const Tail2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const L1 = t(1, 0);
  const L3 = t(3, 0);
  const g: Cfg = { x0: 120, pitch: 170, w: 84, h: 84, size: 60, rp: 100, y0: 230, L: 4 };
  const fade = (r: number, i: number, ff: number) => (i < 2 ? 1 - 0.8 * ease(ff, t(0, 0.6), 14) : 1);
  const tick = (n: number) => 800 + n * (1000 / 19);
  const base = 400;
  return (
    <>
      <Heads g={g} y={150} s={2} o={L3} />
      <Block g={g} rows={['2000', '2001', '⋮', '2026']} s={(r) => 2 + r * 3} o={L3} op={fade} ring={(r, i, ff) => (i === 0 && ff >= t(0, 0.3) && ff < t(0, 0.6) ? `${AMB}66` : undefined)} />
      <Ln x={760} y={130} size={70} s={t(0, 0.25)} o={L3}><span style={{ color: AMB }}>27 × 2 = 54</span></Ln>
      {/* pairs 0-19 */}
      <A s={t(1, 0.05)} o={L3}>
        <div style={{ position: 'absolute', left: 800, top: base, width: 1000, height: 6, borderRadius: 3, background: C.muted }} />
        {[0, 19].map((n) => (
          <Text key={n} x={tick(n)} y={base + 20} w={120} align="center" size={50} weight={900}>{n}</Text>
        ))}
      </A>
      {Array.from({ length: 10 }, (_, k) => (
        <Arc key={k} x1={tick(k)} x2={tick(19 - k)} y={base} depth={-(46 + (9 - k) * 12)} color={k % 2 ? BLU : GRN} s={t(1, 0.1 + k * 0.05)} o={L3} width={5} />
      ))}
      <Ln x={760} y={490} size={52} s={t(1, 0.5)} o={t(2, 0)}>0 + 19 = 19, 1 + 9 = 10</Ln>
      <Ln x={760} y={565} size={52} s={t(1, 0.75)} o={t(2, 0)}>10 pairs × 10 = <span style={{ color: OK }}>100</span></Ln>
      {/* 20..26 */}
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <A key={k} s={t(2, 0.08 + k * 0.05)} o={L3}>
          <div style={{ position: 'absolute', left: 780 + k * 120, top: 500, width: 104, height: 84, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${BLU}`, background: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{20 + k}</div>
          <Text x={832 + k * 120} y={600} w={104} align="center" size={52} weight={900} color={GRN}>{2 + k}</Text>
        </A>
      ))}
      <Ln x={1650} y={520} size={64} color={OK} s={t(2, 0.6)} o={L3} w={220}>= 35</Ln>
      {/* totals */}
      <Tx x={1300} y={330} w={1100} size={72} s={L3 + 6}><span style={{ color: AMB }}>54</span> + 100 + 35 = <span style={{ color: OK }}>189</span></Tx>
      <Tx x={1300} y={440} w={1100} size={72} s={t(3, 0.6)}>28,000 + 189 = <span style={{ color: OK }}>28,189</span></Tx>
      <Answer x={1620} y={680} value="C" start={t(3, 0.97)} chime={CHIME} />
      <Card x={160} y={620} w={1100} h={190} s={t(4, 0.15)} color={GRN}>
        <div style={{ padding: '22px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.35 }}>
          Block ends in 9s → <span style={{ color: PUR }}>pairs</span>.<br />Any block → <span style={{ color: GRN }}>columns</span>.
        </div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const Strike: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = RED }) => <span style={{ textDecoration: 'line-through', textDecorationColor: color, textDecorationThickness: 6, color: C.muted }}>{children}</span>;
const TrapCard: React.FC<{ title: string; s: number; o: number; children: React.ReactNode }> = ({ title, s, o, children }) => (
  <>
    <Card x={160} y={120} w={1600} h={550} s={s} o={o} color={RED} />
    <Tx x={960} y={150} size={84} color={RED} s={s} o={o}>{title}</Tx>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const [a, b, c, d, e] = [0, 1, 2, 3, 4].map((i) => t(i, 0));
  const ok = (y: number, s: number, text: React.ReactNode) => (
    <Tx x={960} y={y} size={68} s={s}>{text}</Tx>
  );
  return (
    <>
      <TrapCard title="Choice B: 28,135" s={a} o={b}>
        <Tx x={960} y={290} size={68} s={t(0, 0.4)} o={b}>28,000 + 135 = 28,135</Tx>
        <Tx x={960} y={410} size={68} s={t(0, 0.65)} o={b}>111 + 24 = 135</Tx>
        <Tx x={960} y={530} size={68} s={t(0, 0.85)} o={b}><Strike>54</Strike> (front 2s) left out</Tx>
      </TrapCard>
      <TrapCard title="Choice A: 28,054" s={b} o={c}>
        <Tx x={960} y={290} size={68} s={t(1, 0.4)} o={c}>28,000 + 54 = 28,054</Tx>
        <Tx x={960} y={410} size={68} s={t(1, 0.65)} o={c}><span style={{ color: C.muted }}>111 and 24 left out</span></Tx>
      </TrapCard>
      <TrapCard title="Choice D: 28,216" s={c} o={d}>
        <Tx x={960} y={290} size={68} s={t(2, 0.35)} o={d}>28,216 = 28,189 + 27</Tx>
        <Tx x={960} y={410} size={68} s={t(2, 0.6)} o={d}>27 × 3 = 81, <span style={{ color: OK }}>not</span> 27 × 2 = 54</Tx>
      </TrapCard>
      <TrapCard title="Choice E: 29,189" s={d} o={e}>
        <Tx x={960} y={290} size={68} s={t(3, 0.35)} o={e}>29,189 = 28,189 + 1,000</Tx>
        <Tx x={960} y={410} size={68} s={t(3, 0.6)} o={e}>+ 1,000 <span style={{ marginLeft: 24 }} /><Strike>+ 1,000</Strike></Tx>
      </TrapCard>
      <Tx x={960} y={150} size={72} s={e} color={OK}>Check each block</Tx>
      {ok(290, t(4, 0.2), <>✓ 0–999: <span style={{ color: GRN }}>3 columns</span></>)}
      {ok(400, t(4, 0.45), <>✓ 1000–1999: 3 columns + <span style={{ color: AMB }}>front 1s</span></>)}
      <Tx x={960} y={510} size={56} s={t(4, 0.7)}>✓ 2000–2026: front 2s + tens + ones <span style={{ color: C.muted }}>(hundreds are 0)</span></Tx>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return <VCard x={260} y={260} w={1400} h={260} size={76} s={t(0, 0.15)} />;
};

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const L5 = t(5, 0);
  const ny = 300;
  const ring = (i: number) => (f >= t(3, 0.5) && f < t(4, 0) ? `${AMB}77` : f >= t(4, 0.1) ? (i < 10 ? `${GRN}66` : `${PUR}66`) : undefined);
  return (
    <>
      <A s={2} o={L5}>
        <div style={{ position: 'absolute', left: 160, top: ny, width: 1340, height: 8, borderRadius: 4, background: GRN }} />
        <div style={{ position: 'absolute', left: 1580, top: ny, width: 200, height: 8, borderRadius: 4, background: AMB }} />
        <Text x={160} y={ny + 24} w={120} align="center" size={48} weight={900}>0</Text>
        <Text x={1500} y={ny + 24} w={120} align="center" size={48} weight={900}>299</Text>
        <Text x={1700} y={ny + 24} w={260} align="center" size={48} weight={900} color={AMB}>300–312</Text>
      </A>
      <Arc x1={160} x2={1500} y={ny} depth={-120} color={GRN} s={t(0, 0.3)} o={L5} arrow />
      <Arc x1={230} x2={1430} y={ny} depth={-75} color={BLU} s={t(0, 0.6)} o={L5} arrow />
      <Tx x={960} y={390} size={70} s={t(1, 0.2)} o={L5}>2 + 9 + 9 = <span style={{ color: OK }}>20</span></Tx>
      <Tx x={960} y={475} size={64} s={t(2, 0.15)} o={L5}>300 ÷ 2 = 150 pairs</Tx>
      <Tx x={960} y={555} size={64} s={t(2, 0.55)} o={L5}>150 × 20 = <span style={{ color: OK }}>3000</span></Tx>
      {Array.from({ length: 13 }, (_, k) => (
        <A key={k} s={t(3, 0.1 + k * 0.03)} o={L5}>
          <div style={{ position: 'absolute', left: 140 + k * 130, top: 670, width: 118, height: 84, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${AMB}`, background: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: ring(k) ? `0 0 0 8px ${ring(k)}` : undefined }}>
            <span style={{ color: AMB, boxShadow: f >= t(3, 0.5) && f < t(4, 0) ? `0 0 0 6px ${AMB}55` : undefined }}>3</span>{300 + k - 300 < 10 ? `0${k}` : `${k}`}
          </div>
        </A>
      ))}
      <Ln x={140} y={775} size={52} s={t(3, 0.6)} o={L5} w={500}>13 × 3 = <span style={{ color: AMB }}>39</span></Ln>
      <Ln x={680} y={775} size={52} s={t(4, 0.2)} o={L5} w={620}><span style={{ color: GRN }}>0 + 1 + ⋯ + 9 = 45</span></Ln>
      <Ln x={1380} y={775} size={52} s={t(4, 0.6)} o={L5} w={500}><span style={{ color: PUR }}>1 + 2 + 3 = 6</span></Ln>
      <Tx x={960} y={330} size={100} s={t(5, 0.2)}>3000 + 39 + 45 + 6 = <span style={{ color: OK, opacity: ease(f, t(5, 0.77), 10) }}>3090</span></Tx>
      <Answer x={960} y={620} value="3090" start={t(5, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const L1 = t(1, 0);
  const lit = (i: number, ff: number) => ff >= L1 + 4 && i === 2;
  const gm: Cfg = { x0: 330, pitch: 80, w: 64, h: 64, size: 44, rp: 72, y0: 520, L: 3 };
  return (
    <>
      <BBar x0={160} ws={[600, 600, 300]} y={190} s={t(0, 0.1)} lit={lit} nts />
      <Tx x={460} y={410} w={700} size={52} color={BLU} s={t(0, 0.4)}>columns</Tx>
      <Block g={gm} rows={['000', '001', '⋮', '999']} s={(r) => t(0, 0.45 + r * 0.08)} />
      <Tx x={1050} y={440} w={700} size={52} color={PUR} s={t(0, 0.6)}>pairs</Tx>
      <A s={t(0, 0.65)}>
        <div style={{ position: 'absolute', left: 800, top: 620, width: 500, height: 6, borderRadius: 3, background: C.muted }} />
        <Text x={800} y={640} w={120} align="center" size={48} weight={900}>0</Text>
        <Text x={1300} y={640} w={120} align="center" size={48} weight={900}>9</Text>
      </A>
      <Arc x1={800} x2={1300} y={620} depth={-70} color={PUR} s={t(0, 0.75)} arrow />
      <Arc x1={880} x2={1220} y={620} depth={-45} color={PUR} s={t(0, 0.85)} arrow />
      <Tx x={1200} y={700} w={900} size={56} color={AMB} s={t(1, 0.3)}>2000–2026: front <span style={{ color: AMB, fontSize: 80 }}>2</span>s count too</Tx>
      <SignOff start={t(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Split,
  'sol1-ones': Ones,
  'sol1-other': Other,
  'sol1-second': Second,
  'sol1-tail': Tail,
  'sol1-total': Total1,
  'sol2-pair': Pair,
  'sol2-why': Why,
  'sol2-tail': Tail2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const p = 150;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'column', <span key="a" style={{ color: PUR }}>wins?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <div style={{ position: 'absolute', left: 4 + 1 * p - 16, top: 20, width: 140 + 16, height: 520, boxSizing: 'border-box', border: `10px solid ${PUR}`, borderRadius: 26, background: `${PUR}14` }} />
        <div style={{ position: 'absolute', left: 4 + 3 * p - 16, top: 20, width: 140 + 16, height: 520, boxSizing: 'border-box', border: `10px solid ${GRN}`, borderRadius: 26, background: `${GRN}14` }} />
        {['1987', '1988', '1989'].map((n, r) =>
          n.split('').map((d, i) => (
            <div key={`${r}${i}`} style={{ position: 'absolute', left: 4 + i * p - 8, top: 40 + r * 165, width: 140, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 124, fontWeight: 900, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>{d}</div>
          )),
        )}
      </div>
    </ThumbFrame>
  );
};
