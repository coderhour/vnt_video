import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Text } from '../../lib/ui';

export const SLUG = '2026-12-24-binary-palindromes-2026';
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
const sub2 = <sub style={{ fontSize: '0.55em' }}>2</sub>;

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
    <div style={{ position: 'absolute', left: x1, top: y - size * 1.35, width: x2 - x1, textAlign: 'center', fontSize: size, fontWeight: 900, color }}>{label}</div>
  </A>
);

// ---------- digit tiles ----------
const pitchOf = (n: number) => (n <= 6 ? 130 : 120);
const txOf = (n: number, cx: number, i: number) => cx + (i - (n - 1) / 2) * pitchOf(n);

type TileP = { cx: number; cy: number; w: number; d: string | null; col?: string; s?: number; o?: number; ring?: string; op?: number; sc?: number; size?: number; dash?: string };
const Tile: React.FC<TileP> = ({ cx, cy, w, d, col, s = 0, o, ring, op = 1, sc = 1, size = 66, dash }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 10);
  const p = a * (1 - ease(f, o ?? NEVER, 10)) * op;
  if (p < 0.01) return null;
  const empty = d === null;
  return (
    <div
      style={{
        position: 'absolute', left: cx - w / 2, top: cy - w / 2, width: w, height: w, boxSizing: 'border-box', borderRadius: 20, zIndex: 1, opacity: p,
        transform: `scale(${(0.8 + 0.2 * a) * sc})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
        background: empty ? 'rgba(255,255,255,0.96)' : col ? col : '#fff', color: empty ? C.muted : col ? '#fff' : C.ink,
        border: empty ? `5px dashed ${dash ?? col ?? '#cbd2e0'}` : col ? 'none' : '4px solid #d5dae6',
        boxShadow: ring ? `0 0 0 8px ${ring}` : '0 4px 12px rgba(30,40,80,0.08)',
      }}
    >
      {d}
    </div>
  );
};

type RowP = {
  digits: string; cx: number; cy: number; col?: (i: number) => string | undefined; s?: (i: number) => number; o?: number;
  dig?: (i: number, f: number) => string | null; ring?: (i: number, f: number) => string | undefined; op?: (i: number, f: number) => number; sc?: (i: number, f: number) => number;
  empty?: (i: number) => boolean; mark?: { val: string; s: number; color?: string; o?: number }; size?: number;
};
const TRow: React.FC<RowP> = ({ digits, cx, cy, col, s, o, dig, ring, op, sc, empty, mark, size }) => {
  const f = useCurrentFrame();
  const n = digits.length;
  const w = pitchOf(n) - 18;
  return (
    <>
      {digits.split('').map((ch, i) => (
        <Tile key={i} cx={txOf(n, cx, i)} cy={cy} w={w} d={dig ? dig(i, f) : empty?.(i) ? null : ch} col={col?.(i)} dash={col?.(i)} s={s ? s(i) : 0} o={o} ring={ring?.(i, f)} op={op?.(i, f)} sc={sc?.(i, f)} size={size} />
      ))}
      {mark && (
        <A s={mark.s} o={mark.o ?? o}>
          <div style={{ position: 'absolute', left: txOf(n, cx, n - 1) + w / 2 + 10, top: cy - 40, fontSize: 56, fontWeight: 900, color: mark.color ?? C.ink, whiteSpace: 'nowrap' }}>{sub2} = {mark.val}</div>
        </A>
      )}
    </>
  );
};

/** Plain-colour scheme of the solution 1 tiles: first grey, free purple, copied green. */
const sol1Col = (n: number) => (i: number) => (i === 0 ? GREY : i < Math.ceil(n / 2) ? PUR : GRN);

// ---------- strips (fronts) ----------
const Strip: React.FC<{ items: string[]; cx: number; y: number; cw?: number; s: number; o?: number; col: (i: number, f: number) => string; ring?: (i: number, f: number) => string | undefined }> = ({ items, cx, y, cw = 150, s, o, col, ring }) => {
  const f = useCurrentFrame();
  return (
    <A s={s} o={o}>
      {items.map((it, i) => {
        const x = cx + (i - (items.length - 1) / 2) * cw;
        if (it === '…') return <div key={i} style={{ position: 'absolute', left: x - cw / 2, top: y, width: cw, height: 90, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: '90px' }}>…</div>;
        const c = col(i, f);
        const r = ring?.(i, f);
        return (
          <div key={i} style={{ position: 'absolute', left: x - (cw - 16) / 2, top: y, width: cw - 16, height: 90, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${c}`, background: '#fff', boxShadow: r ? `0 0 0 8px ${r}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.ink }}>
            {it}
          </div>
        );
      })}
    </A>
  );
};

// ---------- question text + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QCard: React.FC<{ x: number; y: number; w: number; size: number; lim: string; m1?: number; m2?: number; s?: number }> = ({ x, y, w, size, lim, m1 = NEVER, m2 = NEVER, s = 2 }) => {
  const f = useCurrentFrame();
  const a = ease(f, m1, 18);
  const b = ease(f, m2, 18);
  return (
    <Card x={x} y={y} w={w} h={size * 1.45 * (w > 1300 ? 2.4 : 2.9)} s={s}>
      <div style={{ padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
        How many <span style={hl(a)}>positive integers <i>n</i> ≤ {lim}</span> are <span style={hl(b)}>palindromes</span> when written in <span style={hl(b)}>base 2</span>?
      </div>
    </Card>
  );
};
const CH = ['62', '92', '93', '94', '124'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number }> = ({ x, y, start, size = 56, w = 235, gap = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const n = 5;
  const a1 = ease(f, t(0, 0.1), 28);
  const a2 = ease(f, t(0, 0.5), 28);
  const xl = txOf(n, 960, 0) - 20;
  const xr = txOf(n, 960, 4) + 20;
  return (
    <>
      <A s={-30}>
        <div style={{ position: 'absolute', left: 420, top: 120, width: 1080, height: 460, borderRadius: 40, background: '#1e293b', border: '16px solid #cbd2e0', boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 860, top: 580, width: 200, height: 50, background: '#cbd2e0' }} />
        <div style={{ position: 'absolute', left: 700, top: 624, width: 520, height: 26, borderRadius: 13, background: '#cbd2e0' }} />
        <Text x={960} y={140} w={600} align="center" size={110} weight={900} color="#fff">27</Text>
      </A>
      <TRow digits="11011" cx={960} cy={350} s={() => -30} mark={{ val: '27', s: -30, color: '#fff' }} />
      <A s={-30}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={xl} y1={450} x2={xl + (xr - xl) * a1} y2={450} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          {a1 > 0.95 && <polygon points={`${xr + 20},450 ${xr - 6},434 ${xr - 6},466`} fill={GRN} />}
          <line x1={xr} y1={510} x2={xr - (xr - xl) * a2} y2={510} stroke={AMB} strokeWidth={10} strokeLinecap="round" />
          {a2 > 0.95 && <polygon points={`${xl - 20},510 ${xl + 6},494 ${xl + 6},526`} fill={AMB} />}
        </svg>
      </A>
      <Chip cx={960} y={720} color={PUR} size={60} s={t(1, 0.05)}>Numbers up to 2026: how many?</Chip>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <QCard x={160} y={130} w={1600} size={68} lim="2026" m1={t(0, 0.5)} m2={t(1, 0.35)} />
      <Chips x={299} y={600} start={(i) => t(1, 0.55 + i * 0.07)} size={60} w={250} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const n = 5;
  const X = (i: number) => txOf(n, 960, i);
  const PV = ['16', '8', '4', '2', '1'];
  const L = t(2, 0);
  return (
    <>
      {PV.map((v, i) => (
        <Tx key={i} x={X(i)} y={200} w={140} size={60} color={AMB} s={t(0, 0.35 + i * 0.1)} o={L}>{v}</Tx>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <A key={i} s={t(0, 0.55 + i * 0.08)} o={L}>
          <Text x={(X(i) + X(i + 1)) / 2} y={262} w={80} align="center" size={36} weight={900} color={C.muted}>×2</Text>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d={`M ${X(i + 1) - 22} 316 L ${X(i) + 22} 316`} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
            <polygon points={`${X(i) + 10},316 ${X(i) + 30},305 ${X(i) + 30},327`} fill={C.muted} />
          </svg>
        </A>
      ))}
      <TRow digits="11011" cx={960} cy={420} o={L} s={() => 3} op={(i, f) => (i === 2 ? 1 - 0.65 * ease(f, t(1, 0.3), 10) : 1)} mark={{ val: '27', s: t(1, 0.1), o: L }} />
      <Tx x={960} y={560} size={76} s={t(1, 0.1)} o={L}>16 + 8 + 2 + 1 = <span style={{ color: OK }}>27</span></Tx>
      <Tx x={960} y={680} size={44} color={C.muted} s={t(1, 0.35)} o={L} weight={700}>the 4 place has a 0, so it adds nothing</Tx>

      {/* 27 vs 26 */}
      <Tx x={470} y={190} w={500} size={80} s={t(2, 0.05)}>27</Tx>
      <Tx x={1340} y={190} w={500} size={80} s={t(2, 0.05)}>26</Tx>
      <TRow digits="11011" cx={470} cy={380} s={() => t(2, 0.05)} ring={() => undefined} mark={{ val: '27', s: t(2, 0.1) }} />
      <TRow digits="11010" cx={1340} cy={380} s={() => t(2, 0.05)} col={(i) => (i === 0 || i === 4 ? RED : undefined)} mark={{ val: '26', s: t(2, 0.1) }} />
      <Arc x1={X(0) - 490} x2={X(4) - 490} y={456} depth={64} color={OK} s={t(2, 0.3)} />
      <Arc x1={X(1) - 490} x2={X(3) - 490} y={456} depth={30} color={OK} s={t(2, 0.35)} />
      <Arc x1={X(0) + 380} x2={X(4) + 380} y={456} depth={64} color={RED} s={t(2, 0.6)} />
      <Arc x1={X(1) + 380} x2={X(3) + 380} y={456} depth={30} color={OK} s={t(2, 0.65)} />
      <Icon x={470} y={640} ok s={t(2, 0.5)} />
      <Icon x={1340} y={640} ok={false} s={t(2, 0.9)} />
      <Tx x={470} y={700} w={700} size={48} color={OK} s={t(2, 0.5)}>same both ways</Tx>
      <Tx x={1340} y={700} w={700} size={48} color={RED} s={t(2, 0.9)}>1 and 0 don't match</Tx>
    </>
  );
};

// ============================== pause cards ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} size={54} lim="2026" />
    <Chips x={100} y={560} start={() => 0} size={48} w={200} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} size={54} lim="100" />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-build ==============================
const Build: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const n = 5;
  const X = (i: number) => txOf(n, 960, i);
  const f = useCurrentFrame();
  const cyT = 340;
  const fa = t(2, 0.1);
  const fb = t(2, 0.72);
  const flip = (k: number, fin: string) => (f < fa ? null : f < fb ? String((Math.floor((f - fa) / 9) + k) % 2) : fin);
  const zb = t(1, 0.12);
  const zp = ease(f, zb, 5) * (1 - ease(f, zb + 30, 8));
  const D = (i: number, ff: number) => {
    void ff;
    return i === 0 ? (f >= t(1, 0.55) ? '1' : null) : i === 1 ? flip(0, '1') : i === 2 ? flip(1, '0') : i === 3 ? (f >= t(3, 0.5) ? '1' : null) : f >= t(3, 0.82) ? '1' : null;
  };
  const L4 = t(4, 0);
  const grid = [['10001', '17', 600, 580, 0.3], ['10101', '21', 1320, 580, 0.5], ['11011', '27', 600, 690, 0.68], ['11111', '31', 1320, 690, 0.85]] as const;
  return (
    <>
      <Brk x1={X(0) - 56} x2={X(2) + 56} y={252} color={PUR} label="front" s={t(0, 0.5)} />
      <Brk x1={X(3) - 56} x2={X(4) + 56} y={252} color={GRN} label="mirror" s={t(0, 0.8)} />
      <TRow digits="11011" cx={960} cy={cyT} s={() => t(0, 0.05)} col={(i) => sol1Col(5)(i)} dig={D} />
      <Mir x={X(2)} y1={268} y2={470} s={t(0, 0.6)} />
      {/* rejected zero */}
      {zp > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: X(0) - 56, top: cyT - 56 - 130 * ease(f, zb + 14, 16), width: 112, height: 112, borderRadius: 20, border: `5px solid ${RED}`, background: '#fff', opacity: zp, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: RED, transform: `rotate(${ease(f, zb + 14, 16) * -18}deg)` }}>0</div>
          <Icon x={X(0)} y={cyT + 100} ok={false} s={zb + 6} o={zb + 34} d={64} />
        </>
      )}
      <Tx x={960} y={540} size={72} s={t(2, 0.82)} o={L4}>2 × 2 = <span style={{ color: PUR }}>4 ways</span></Tx>
      <Arc x1={X(1)} x2={X(3)} y={cyT + 62} depth={64} color={GRN} s={t(3, 0.15)} arrow />
      <Arc x1={X(0)} x2={X(4)} y={cyT + 62} depth={100} color={GRN} s={t(3, 0.45)} arrow />
      {grid.map(([b, v, x, y, p]) => (
        <Tx key={b} x={x} y={y} w={640} size={60} s={t(4, p)}>{b}{sub2} = <span style={{ color: b === '11011' ? OK : C.ink }}>{v}</span></Tx>
      ))}
    </>
  );
};

// ============================== sol1-lengths ==============================
const CX = (i: number) => 317.5 + 135 * i;
const COUNTS = [1, 1, 2, 2, 4, 4, 8, 8, 16, 16];
const Lengths: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L1 = t(1, 0);
  const fill = [t(1, 0.55), t(2, 0.55), t(3, 0.4), t(3, 0.65), t(4, 0.4), t(4, 0.4), t(4, 0.62), t(4, 0.62), t(4, 0.84), t(4, 0.84)];
  const L4 = t(4, 0);
  const L6 = t(6, 0);
  const pc = (k: number) => (CX(2 * k) + CX(2 * k + 1)) / 2;
  const cell = (x: number, y: number, h: number, txt: React.ReactNode, s: number, color: string, o?: number, dashed?: boolean) => (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: x - 59, top: y, width: 118, height: h, boxSizing: 'border-box', borderRadius: 18, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, background: dashed ? 'transparent' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>{txt}</div>
    </A>
  );
  return (
    <>
      {/* L0: six slots */}
      <TRow digits="110011" cx={960} cy={300} o={L1} s={(i) => t(0, 0.05 + i * 0.05)} col={(i) => (i === 0 ? GREY : i < 3 ? PUR : GRN)} mark={{ val: '51', s: t(0, 0.4), o: L1 }} />
      <Mir x={960} y1={216} y2={410} s={t(0, 0.35)} o={L1} />
      <Arc x1={txOf(6, 960, 2)} x2={txOf(6, 960, 3)} y={372} depth={46} color={GRN} s={t(0, 0.55)} o={L1} arrow />
      <Tx x={960} y={500} size={72} s={t(0, 0.8)} o={L1}>2 × 2 = <span style={{ color: PUR }}>4 ways</span></Tx>
      {/* table */}
      <Tx x={125} y={322} w={230} size={38} color={C.muted} s={L1} o={L6} weight={800}>digits</Tx>
      <Tx x={125} y={448} w={230} size={34} color={C.muted} s={L1} o={L6} weight={800}>palindromes</Tx>
      {Array.from({ length: 11 }, (_, i) =>
        i < 10 ? (
          <div key={i}>
            {cell(CX(i), 300, 90, i + 1, t(1, 0.08), '#cbd2e0', L6)}
            {cell(CX(i), 410, 110, COUNTS[i], fill[i], i < 2 ? OK : i < 4 ? PUR : GRN, L6)}
          </div>
        ) : (
          <div key={i}>
            {cell(CX(i), 300, 90, '', t(1, 0.08), '#cbd2e0', L6, true)}
            {cell(CX(i), 410, 110, '', t(1, 0.08), '#cbd2e0', L6, true)}
          </div>
        ),
      )}
      {/* examples */}
      <Tx x={960} y={590} size={58} s={t(1, 0.6)} o={t(2, 0)}>1{sub2} = 1</Tx>
      <Tx x={960} y={590} size={58} s={t(2, 0.6)} o={t(3, 0)}>11{sub2} = 3</Tx>
      <Tx x={960} y={590} size={58} s={t(3, 0.4)} o={L4}>101{sub2} = 5,  111{sub2} = 7</Tx>
      <Tx x={960} y={670} size={58} s={t(3, 0.7)} o={L4}>1001{sub2} = 9,  1111{sub2} = 15</Tx>
      {/* x2 arrows */}
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          <Arc x1={pc(k)} x2={pc(k + 1)} y={540} depth={34} color={AMB} s={t(4, 0.28 + k * 0.2)} o={L6} arrow />
          <Tx x={(pc(k) + pc(k + 1)) / 2} y={590} w={160} size={52} color={AMB} s={t(4, 0.32 + k * 0.2)} o={L6}>×2</Tx>
        </div>
      ))}
      <Tx x={960} y={720} size={54} s={t(5, 0.35)} o={L6}>1 + 1 + 2 + 2 + 4 + 4 + 8 + 8 + 16 + 16 = <span style={{ color: OK }}>62</span></Tx>
      {/* L6 */}
      <TRow digits="1111111111" cx={960} cy={300} s={() => t(6, 0.1)} col={(i) => (i === 0 ? GREY : i < 5 ? PUR : GRN)} mark={{ val: '1023', s: t(6, 0.35) }} />
      <Mir x={960} y1={216} y2={410} s={t(6, 0.3)} />
      <A s={t(6, 0.65)}>
        <div style={{ position: 'absolute', left: 560, top: 500, display: 'flex', alignItems: 'center', gap: 22, fontSize: 76, fontWeight: 900 }}>
          <svg width={70} height={70} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          1023 &lt; 2026
        </div>
      </A>
    </>
  );
};

// ============================== sol1-eleven ==============================
const Eleven: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const n = 11;
  const X = (i: number) => txOf(n, 960, i);
  const L1 = t(1, 0);
  const L2 = t(2, 0);
  const pulse = 1 + 0.14 * Math.sin((f - t(2, 0.55)) / 5);
  return (
    <>
      <Tx x={X(0)} y={190} w={400} size={72} color={AMB} s={t(0, 0.1)} o={L1}>1024</Tx>
      <Tx x={X(0) + 330} y={205} w={400} size={44} color={C.muted} s={t(0, 0.2)} o={L1} weight={700}>the 11th place</Tx>
      <TRow digits="11111101010" cx={960} cy={340} o={L1} s={(i) => t(0, 0.3 + i * 0.03)} mark={{ val: '2026', s: t(0, 0.8), o: L1 }} />
      {/* L1 */}
      <Brk x1={X(0) - 52} x2={X(5) + 52} y={262} color={PUR} label="front: 1 + five free" s={L1} size={48} />
      <Brk x1={X(6) - 52} x2={X(10) + 52} y={262} color={GRN} label="copy" s={t(1, 0.2)} size={48} />
      <TRow digits="11111111111" cx={960} cy={380} s={() => L1 + 4} col={sol1Col(11)} empty={(i) => i > 0} />
      <Mir x={960} y1={290} y2={470} s={t(1, 0.25)} />
      <Tx x={960} y={530} size={72} s={t(1, 0.5)} o={L2}>2 × 2 × 2 × 2 × 2 = <span style={{ color: PUR }}>32</span></Tx>
      <Card x={560} y={650} w={800} h={110} s={t(1, 0.7)} o={L2} color={PUR}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>11 digits → <span style={{ color: PUR, marginLeft: 16 }}>32 palindromes</span></div>
      </Card>
      {/* L2 */}
      <A s={t(2, 0.05)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap' }}>
          62 + 32 = 94<span style={{ display: 'inline-block', marginLeft: 26, color: AMB, transform: `scale(${pulse})`, opacity: ease(f, t(2, 0.5), 8) }}>?</span>
        </div>
      </A>
    </>
  );
};

// ============================== sol1-limit ==============================
const Limit: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const n = 11;
  const X = (i: number) => txOf(n, 960, i);
  const PV = ['1024', '512', '256', '128', '64', '32', '16', '8', '4', '2', '1'];
  const L4 = t(4, 0);
  const flipAt = t(3, 0.12);
  const glow = 1 + 0.06 * Math.sin((f - t(1, 0.1)) / 4);
  const ringOf = (i: number, ff: number) => {
    void ff;
    if (i === 5 && f >= t(1, 0.1) && f < t(3, 0)) return AMB;
    if ((i === 4 || i === 6) && f >= t(2, 0.35) && f < t(3, 0)) return BLU;
    return undefined;
  };
  return (
    <>
      {PV.map((v, i) => (
        <Tx key={i} x={X(i)} y={250} w={120} size={48} color={i === 5 && f >= t(1, 0.1) ? AMB : C.muted} s={t(0, 0.05 + i * 0.02)} o={L4}>{v}</Tx>
      ))}
      <TRow digits="11111111111" cx={960} cy={400} o={L4} s={(i) => t(0, 0.05 + i * 0.02)} col={sol1Col(11)} dig={(i) => (i === 5 && f >= flipAt ? '0' : '1')} ring={ringOf} sc={(i) => (i === 5 ? (f >= t(1, 0.1) && f < t(2, 0) ? glow : f >= flipAt ? 1 + 0.2 * Math.max(0, 1 - (f - flipAt) / 12) : 1) : 1)} />
      <Mir x={960} y1={320} y2={480} s={t(0, 0.6)} o={L4} />
      {/* pair arcs */}
      <Arc x1={X(4)} x2={X(6)} y={462} depth={30} color={BLU} s={t(2, 0.3)} o={t(3, 0)} />
      {[3, 2, 1, 0].map((i, k) => (
        <Arc key={i} x1={X(i)} x2={X(10 - i)} y={462} depth={48 + k * 16} color="#a8b0c2" s={t(2, 0.55 + k * 0.05)} o={t(3, 0)} op={0.5} width={5} />
      ))}
      <Tx x={960} y={640} size={80} color={RED} s={t(0, 0.6)} o={t(1, 0)}>2047 &gt; 2026</Tx>
      <Tx x={960} y={640} size={80} color={AMB} s={t(1, 0.6)} o={t(2, 0)}>the middle one is worth 32</Tx>
      <Tx x={960} y={640} size={80} color={BLU} s={t(2, 0.45)} o={t(3, 0)}>64 + 16 = 80</Tx>
      <Tx x={1080} y={640} w={1500} size={80} s={t(3, 0.5)} o={L4}>2047 − 32 = 2015 ≤ 2026</Tx>
      <Icon x={160} y={676} ok s={t(3, 0.55)} o={L4} />
      {/* L4 */}
      <Tx x={720} y={360} w={1100} size={120} s={t(4, 0.35)}>94 − 1 = <span style={{ color: OK, opacity: ease(f, t(4, 0.72), 10) }}>93</span></Tx>
      <Tx x={720} y={520} w={1100} size={52} color={C.muted} s={t(4, 0.2)} weight={700}>one palindrome is over the limit</Tx>
      <Answer x={1530} y={430} value="93" start={t(4, 0.82)} chime={CHIME} />
      <Chip cx={1530} y={600} color={OK} size={60} s={t(4, 0.84)}>Choice C</Chip>
    </>
  );
};

// ============================== sol2-fronts ==============================
const Fronts: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X5 = (i: number) => txOf(5, 960, i);
  const X6 = (i: number) => txOf(6, 960, i);
  return (
    <>
      {/* L0 */}
      <Tx x={830} y={120} w={500} size={60} color={PUR} s={t(0, 0.1)} o={t(1, 0)}>front</Tx>
      <TRow digits="111" cx={X5(1)} cy={310} o={t(1, 0)} s={() => t(0, 0.2)} empty={() => true} col={() => PUR} />
      <Mir x={960} y1={210} y2={480} s={t(0, 0.5)} />
      <Chip cx={1300} y={290} color={AMB} size={48} s={t(0, 0.55)} o={t(1, 0)}>mirror</Chip>
      {/* L1: row 1 (odd) */}
      <Tx x={960} y={140} size={60} color={PUR} s={t(1, 0.1)}>front 5 = 101{sub2}</Tx>
      <TRow digits="10101" cx={960} cy={300} col={(i) => (i < 3 ? PUR : GRN)} s={(i) => (i < 3 ? t(1, 0.1) : t(1, 0.45))} mark={{ val: '21', s: t(1, 0.82) }} />
      <Arc x1={X5(1)} x2={X5(3)} y={366} depth={34} color={GRN} s={t(1, 0.4)} arrow />
      <Arc x1={X5(0)} x2={X5(4)} y={366} depth={66} color={GRN} s={t(1, 0.5)} arrow />
      {/* L2: row 2 (even) */}
      <TRow digits="101101" cx={960} cy={560} col={(i) => (i < 3 ? PUR : GRN)} s={(i) => (i < 3 ? t(2, 0.05) : t(2, 0.4))} mark={{ val: '45', s: t(2, 0.85) }} />
      <Mir x={960} y1={470} y2={650} s={t(2, 0.35)} color={AMB} />
      <Arc x1={X6(2)} x2={X6(3)} y={626} depth={30} color={GRN} s={t(2, 0.3)} arrow />
      {/* L3 */}
      <Tx x={190} y={270} w={340} size={52} color={AMB} s={t(3, 0.3)}>odd length</Tx>
      <Tx x={190} y={530} w={340} size={52} color={AMB} s={t(3, 0.45)}>even length</Tx>
      <Chip cx={960} y={730} color={BLU} size={62} s={t(3, 0.65)}>1 front → 2 palindromes</Chip>
    </>
  );
};

// ============================== sol2-small ==============================
const Small: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Strip items={['1', '2', '3', '…', '30', '31']} cx={960} y={200} s={t(0, 0.1)} col={() => PUR} />
      <Tx x={960} y={360} size={60} s={t(0, 0.4)}>front ≤ 5 digits → palindrome ≤ 10 digits</Tx>
      <Tx x={960} y={500} size={64} color={C.muted} s={t(0, 0.8)} weight={700}>all fit under 2026</Tx>
      <Tx x={960} y={620} size={110} s={t(1, 0.35)}>31 × 2 = <span style={{ color: OK }}>62</span></Tx>
    </>
  );
};

// ============================== sol2-big ==============================
const Big: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const cx = 860;
  const X = (i: number) => txOf(11, cx, i);
  const X12 = (i: number) => txOf(12, cx, i);
  const items = ['32', '33', '34', '…', '61', '62', '63'];
  const stripCol = (i: number, ff: number) => (i === 6 ? (ff >= t(4, 0.35) ? RED : PUR) : ff >= t(3, 0.3) ? OK : PUR);
  const ex = '11111011111';
  const L1 = t(1, 0);
  const L2 = t(2, 0);
  const L3 = t(3, 0);
  const L4 = t(4, 0);
  const frontCol = (i: number) => (i < 6 ? PUR : GRN);
  return (
    <>
      <Strip items={items} cx={960} y={150} s={t(0, 0.05)} col={stripCol} ring={(i, ff) => (i === 6 && ff >= t(2, 0.5) && ff < L3 ? PUR : undefined)} />
      {/* L0: 12 slots */}
      <TRow digits="111111111111" cx={cx} cy={370} o={L1} s={() => t(0, 0.4)} empty={() => true} col={(i) => (i < 6 ? PUR : GRN)} />
      <Tx x={cx} y={470} size={64} color={RED} s={t(0, 0.62)} o={L1}>12 digits ≥ 2048</Tx>
      <A s={t(0, 0.7)} o={L1}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={X12(0) - 40} y1={300} x2={X12(11) + 40} y2={440} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          <line x1={X12(0) - 40} y1={440} x2={X12(11) + 40} y2={300} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
      </A>
      {/* L1: 11 slots -> L2 digits of 2026 */}
      <TRow digits="11111101010" cx={cx} cy={370} o={L3} s={() => L1 + 2} empty={() => false} dig={(i) => (f >= L2 ? '11111101010'[i] : null)} col={(i) => (f >= L2 ? undefined : frontCol(i))} />
      <Mir x={cx} y1={290} y2={450} s={t(1, 0.3)} o={L3} />
      <Tx x={cx} y={470} size={52} color={C.muted} s={t(1, 0.45)} o={L2} weight={700}>11 digits: front of 6, shared middle</Tx>
      <A s={t(2, 0.2)} o={L3}>
        <div style={{ position: 'absolute', left: X(0) - 64, top: 296, width: X(5) - X(0) + 128, height: 148, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${PUR}` }} />
      </A>
      <Tx x={cx} y={500} size={72} s={t(2, 0.45)} o={L3}>111111{sub2} = <span style={{ color: PUR }}>63</span></Tx>
      <Tx x={cx} y={600} size={52} color={C.muted} s={t(2, 0.55)} o={L3} weight={700}>first six digits of 2026</Tx>
      {/* L3: example front 62 */}
      <TRow digits={ex} cx={cx} cy={370} o={L4} s={() => L3 + 2} col={frontCol} mark={{ val: '2015', s: t(3, 0.7), o: L4 }} />
      <Mir x={cx} y1={290} y2={450} s={L3 + 6} o={L4} />
      <Tx x={cx} y={244} size={52} color={PUR} s={t(3, 0.45)} o={L4} w={900}>front 62 = 111110{sub2}</Tx>
      <Tx x={cx} y={500} size={72} s={t(3, 0.8)} o={L4}>2015 ≤ 2026</Tx>
      <Icon x={cx - 420} y={535} ok s={t(3, 0.85)} o={L4} d={72} />
      {/* L4: front 63 */}
      <TRow digits="11111111111" cx={cx} cy={370} s={() => L4 + 2} col={() => RED} mark={{ val: '2047', s: t(4, 0.45), color: RED }} />
      <Mir x={cx} y1={290} y2={450} s={L4 + 6} />
      <Tx x={cx} y={244} size={52} color={RED} s={L4 + 4} w={900}>front 63 = 111111{sub2}</Tx>
      <Tx x={cx} y={500} size={72} color={RED} s={t(4, 0.55)}>2047 &gt; 2026</Tx>
      <Icon x={cx - 420} y={535} ok={false} s={t(4, 0.6)} d={72} />
    </>
  );
};

// ============================== sol2-total ==============================
const Total: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Strip items={['32', '33', '…', '61', '62']} cx={960} y={140} cw={170} s={t(0, 0.05)} col={() => OK} />
      <Tx x={960} y={300} size={90} s={t(0, 0.25)}>62 − 32 + 1 = <span style={{ color: OK }}>31</span></Tx>
      <Tx x={960} y={440} size={100} s={t(0, 0.6)}>62 + 31 = <span style={{ color: OK }}>93</span></Tx>
      <A s={t(0, 0.95)}><Audio src={CHIME} volume={0.3} /></A>
      <Card x={410} y={620} w={1100} h={140} s={t(1, 0.4)} color={BLU}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>Big limit? Compare <span style={{ color: PUR, margin: '0 14px' }}>one</span> front.</div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const Trap: React.FC<{ x: number; y: number; head: string; s: number; children: React.ReactNode }> = ({ x, y, head, s, children }) => (
  <Card x={x} y={y} w={880} h={340} s={s} color={RED}>
    <div style={{ position: 'absolute', left: 26, top: 14, fontSize: 60, fontWeight: 900, color: RED }}>{head}</div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const bx = (x: number, y: number, w: number, h: number, txt: React.ReactNode, color: string, dashed = false) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color, textAlign: 'center', whiteSpace: 'nowrap' }}>{txt}</div>
  );
  return (
    <>
      <Trap x={50} y={120} head="A · 62" s={t(0, 0.05)}>
        {bx(20, 110, 420, 100, <>1–10 digits: 62</>, C.ink)}
        {bx(460, 110, 400, 100, <>+ 11 digits</>, RED, true)}
        <div style={{ position: 'absolute', left: 460, top: 230, width: 400, textAlign: 'center', fontSize: 50, fontWeight: 900, color: RED }}>missing!</div>
      </Trap>
      <Trap x={990} y={120} head="D · 94" s={t(1, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 110, fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>62 + 32 = 94</div>
        <div style={{ position: 'absolute', left: 30, top: 180, fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>11111111111{sub2} = 2047</div>
        <div style={{ position: 'absolute', left: 30, top: 245, fontSize: 44, fontWeight: 700, color: C.muted }}>too big, but still counted</div>
        <Tx x={650} y={110} w={300} size={50} color={RED} s={t(1, 0.55)}>94 − 1 = 93</Tx>
      </Trap>
      <Trap x={50} y={490} head="B · 92" s={t(2, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 110, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>93 − 1 = 92</div>
        <div style={{ position: 'absolute', left: 560, top: 100, width: 100, height: 100, borderRadius: 18, border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: RED }}>1</div>
        <div style={{ position: 'absolute', left: 690, top: 120, fontSize: 44, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>left out</div>
        <div style={{ position: 'absolute', left: 30, top: 210, fontSize: 44, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>if you forget the number 1</div>
      </Trap>
      <Trap x={990} y={490} head="E · 124" s={t(3, 0.05)}>
        <div style={{ position: 'absolute', left: 30, top: 110, fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>62 × 2 = 124</div>
        <Tx x={440} y={180} w={800} size={46} color={RED} s={t(4, 0.2)} weight={900}><span style={{ textDecoration: 'line-through' }}>fronts 32 … 62: 12-digit twins</span></Tx>
        <Tx x={440} y={240} w={800} size={50} color={RED} s={t(4, 0.55)} weight={900}>12 digits: ≥ 2048</Tx>
      </Trap>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return <QCard x={160} y={170} w={1600} size={72} lim="100" m1={t(0, 0.45)} m2={t(1, 0.4)} s={2} />;
};

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const L1 = t(1, 0);
  const L2 = t(2, 0);
  const L3 = t(3, 0);
  const L4 = t(4, 0);
  const cy = 200;
  const items = ['8', '9', '10', '11', '12', '13', '14', '15'];
  const stripCol = (i: number, ff: number) => (ff >= t(3, 0.45) && i >= 5 ? RED : ff >= t(4, 0.1) && i <= 4 ? OK : PUR);
  const small = ['65', '73', '85', '93', '99'];
  const frontCol = (i: number) => (i < 4 ? PUR : GRN);
  return (
    <>
      {/* tiles: 100, then 99, then 107 */}
      <TRow digits="1100100" cx={960} cy={cy} o={L2} s={() => t(0, 0.05)} mark={{ val: '100', s: t(0, 0.1), o: L2 }} ring={(i, ff) => (i < 4 && ff >= L1 + 20 ? PUR : undefined)} />
      <TRow digits="1100011" cx={960} cy={cy} o={L3} s={() => L2 + 2} col={frontCol} mark={{ val: '99', s: t(2, 0.5), o: L3 }} />
      <TRow digits="1101011" cx={960} cy={cy} o={L4} s={() => L3 + 2} col={frontCol} mark={{ val: '107', s: t(3, 0.45), o: L4, color: RED }} />
      <Mir x={960} y1={120} y2={290} s={L2 + 6} o={L4} />
      <Tx x={960} y={480} size={46} color={C.muted} s={t(0, 0.4)} o={L1} weight={700}>fronts 1 to 7: ≤ 3 digits → palindrome ≤ 6 digits</Tx>
      <Tx x={960} y={330} size={84} s={t(0, 0.45)} o={L1}>7 × 2 = <span style={{ color: PUR }}>14</span></Tx>
      <Tx x={960} y={330} size={76} s={L1 + 20} o={L2}>front: 1100{sub2} = <span style={{ color: PUR }}>12</span></Tx>
      <Tx x={960} y={330} size={76} s={t(2, 0.4)} o={L3}>12 → 99 ≤ 100</Tx>
      <Icon x={430} y={364} ok s={t(2, 0.55)} o={L3} d={72} />
      <Tx x={960} y={330} size={76} color={RED} s={t(3, 0.4)} o={L4}>13 → 107 &gt; 100</Tx>
      <Icon x={430} y={364} ok={false} s={t(3, 0.55)} o={L4} d={72} />
      <Tx x={720} y={300} w={1100} size={100} s={t(4, 0.56)}>14 + 5 = <span style={{ color: OK, opacity: ease(f, t(4, 0.75), 10) }}>19</span></Tx>
      <Answer x={1560} y={360} value="19" start={t(4, 0.82)} chime={CHIME} />
      {/* strip of fronts */}
      <Strip items={items} cx={960} y={500} cw={150} s={t(1, 0.45)} col={stripCol} ring={(i, ff) => (i === 4 && ff >= L2 + 10 && ff < L3 ? PUR : undefined)} />
      <A s={t(4, 0.3)}>
        {small.map((v, i) => (
          <Text key={v} x={960 + (i - 3.5) * 150} y={600} w={150} align="center" size={40} weight={700} color={C.muted}>{v}</Text>
        ))}
      </A>
      <Tx x={960} y={680} size={50} color={C.muted} s={t(1, 0.6)} weight={700}>fronts with 4 digits: 8 to 15</Tx>
      <Tx x={960} y={750} size={56} color={OK} s={t(4, 0.32)}>8 to 12 → 5 fronts</Tx>
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = (i: number) => txOf(5, 960, i);
  return (
    <>
      <Brk x1={X(0) - 56} x2={X(2) + 56} y={252} color={PUR} label="front" s={t(0, 0.25)} />
      <Brk x1={X(3) - 56} x2={X(4) + 56} y={252} color={GRN} label="copy" s={t(0, 0.55)} />
      <TRow digits="11011" cx={960} cy={340} s={() => t(0, 0.05)} col={sol1Col(5)} mark={{ val: '27', s: t(0, 0.3) }} />
      <Mir x={X(2)} y1={268} y2={470} s={t(0, 0.4)} />
      <Arc x1={X(1)} x2={X(3)} y={402} depth={60} color={GRN} s={t(0, 0.6)} arrow />
      <Arc x1={X(0)} x2={X(4)} y={402} depth={96} color={GRN} s={t(0, 0.7)} arrow />
      <Tx x={960} y={600} size={76} s={t(1, 0.15)}>Check the biggest: <span style={{ color: RED }}>2047 &gt; 2026</span></Tx>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-build': Build,
  'sol1-lengths': Lengths,
  'sol1-eleven': Eleven,
  'sol1-limit': Limit,
  'sol2-fronts': Fronts,
  'sol2-small': Small,
  'sol2-big': Big,
  'sol2-total': Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const w = 118;
  const p = 128;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "it's", <span key="a" style={{ color: RED }}>94?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <div style={{ position: 'absolute', left: 0, width: 660, top: 30, textAlign: 'center', fontSize: 150, fontWeight: 900, color: C.ink, lineHeight: 1 }}>27</div>
        <div style={{ position: 'absolute', left: 10 + 2 * p + w / 2 - 4, top: 215, height: 210, borderLeft: `8px dashed ${AMB}` }} />
        {'11011'.split('').map((d, i) => (
          <div key={i} style={{ position: 'absolute', left: 10 + i * p, top: 260, width: w, height: w, boxSizing: 'border-box', borderRadius: 22, border: `7px solid ${PUR}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.1)' }}>{d}</div>
        ))}
      </div>
    </ThumbFrame>
  );
};
