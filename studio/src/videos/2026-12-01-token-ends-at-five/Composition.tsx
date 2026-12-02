import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-01-token-ends-at-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREY = '#9aa1b0';

// ---------- number line geometry ----------
type G = { x0: number; dx: number; y: number; n: number };
const gx = (g: G, k: number) => g.x0 + g.dx * k;
const G5: G = { x0: 360, dx: 240, y: 420, n: 5 };
const at5 = (y: number, x0 = 360, dx = 240): G => ({ x0, dx, y, n: 5 });

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <defs>
      {[['green', C.green], ['red', C.red], ['grey', GREY], ['violet', C.violet]].map(([id, c]) => (
        <marker key={id} id={`ah-${id}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill={c} />
        </marker>
      ))}
    </defs>
    {children}
  </svg>
);

const NumLine: React.FC<{ g: G; o?: number; pulse?: number; digits?: number }> = ({ g, o = 1, pulse, digits = 56 }) => {
  const f = useCurrentFrame();
  const x5 = gx(g, g.n);
  const x0 = gx(g, 0);
  const pr = pulse === undefined ? 0 : (((f - pulse) % 30) + 30) % 30 / 30;
  const pulsing = pulse !== undefined && f >= pulse;
  return (
    <g opacity={o}>
      <line x1={x0 - 70} x2={x5 + 70} y1={g.y} y2={g.y} stroke="#c8cddb" strokeWidth={8} strokeLinecap="round" />
      {range(g.n + 1).map((k) => (
        <g key={k}>
          <line x1={gx(g, k)} x2={gx(g, k)} y1={g.y - 12} y2={g.y + 12} stroke="#9aa1b0" strokeWidth={6} />
          <text x={gx(g, k)} y={g.y + 78} fontSize={digits} fontWeight={800} textAnchor="middle" fill={C.ink}>{k}</text>
        </g>
      ))}
      {/* stop post at 0 */}
      <rect x={x0 - 22} y={g.y - 54} width={44} height={74} rx={10} fill="#fff" stroke={C.red} strokeWidth={7} />
      <line x1={x0 - 14} y1={g.y + 30} x2={x0 + 14} y2={g.y - 30} stroke={C.red} strokeWidth={0} />
      {/* finish flag at n */}
      <circle cx={x5} cy={g.y} r={24} fill={C.green} />
      <line x1={x5} y1={g.y - 24} x2={x5} y2={g.y - 100} stroke={C.green} strokeWidth={7} strokeLinecap="round" />
      <polygon points={`${x5},${g.y - 100} ${x5 + 56},${g.y - 80} ${x5},${g.y - 60}`} fill={C.green} />
      {pulsing && (
        <>
          <circle cx={x0} cy={g.y} r={40 + pr * 40} fill="none" stroke={C.red} strokeWidth={6} opacity={1 - pr} />
          <circle cx={x5} cy={g.y} r={40 + pr * 40} fill="none" stroke={C.green} strokeWidth={6} opacity={1 - pr} />
        </>
      )}
    </g>
  );
};

// ---------- token + hops ----------
type Ev = { f: number; seq: number[] };
const hopAt = (f: number, start: number, seq: number[], per = 10) => {
  const t = Math.max(0, (f - start) / per);
  const last = seq.length - 1;
  if (t >= last) return { s: seq[last], lift: 0 };
  const i = Math.floor(t);
  const fr = t - i;
  const e = fr < 0.5 ? 2 * fr * fr : 1 - 2 * (1 - fr) * (1 - fr);
  return { s: seq[i] + (seq[i + 1] - seq[i]) * e, lift: Math.sin(Math.PI * fr) * 60 };
};
const tokenState = (f: number, evs: Ev[], per = 10) => {
  let ev = evs[0];
  for (const e of evs) if (f >= e.f) ev = e;
  return hopAt(f, ev.f, ev.seq, per);
};
const Tok: React.FC<{ g: G; evs: Ev[]; per?: number; o?: number }> = ({ g, evs, per = 10, o = 1 }) => {
  const f = useCurrentFrame();
  const { s, lift } = tokenState(f, evs, per);
  const x = g.x0 + g.dx * s;
  const y = g.y - 56 - lift;
  return (
    <g opacity={o}>
      <ellipse cx={x} cy={g.y - 16} rx={26} ry={7} fill="#000" opacity={0.1} />
      <circle cx={x} cy={y} r={34} fill={C.violet} stroke="#fff" strokeWidth={6} />
    </g>
  );
};
const still = (k: number): Ev[] => [{ f: 0, seq: [k] }];

/** A hop arc from spot a to spot b above the line. */
const Arc: React.FC<{ g: G; a: number; b: number; color: string; w?: number; h?: number; start: number; end?: number; head?: string; below?: boolean; dash?: boolean }> = ({
  g, a, b, color, w = 10, h = 80, start, end, head, below, dash,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0) return null;
  const x1 = gx(g, a), x2 = gx(g, b);
  const sgn = Math.sign(x2 - x1);
  const yb = below ? g.y + 100 : g.y - 100;
  const dy = below ? h : -h;
  const d = `M ${x1 + sgn * 24} ${yb} Q ${(x1 + x2) / 2} ${yb + 2 * dy} ${x2 - sgn * 40} ${yb}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={p} strokeDasharray={dash ? '4 16' : undefined} markerEnd={head ? `url(#ah-${head})` : undefined} />;
};
const XMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 34 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={size + 18} fill="#fff" opacity={0.9} />
      <path d={`M${-size} ${-size} L${size} ${size} M${size} ${-size} L${-size} ${size}`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

// ---------- HTML helpers ----------
const Abs: React.FC<{ x: number; y: number; w?: number; start?: number; end?: number; o?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start = 0, end, o = 1, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 20}px)`, ...style }}>
      {children}
    </div>
  );
};
type TP = { x: number; y: number; start?: number; end?: number; o?: number; w?: number; align?: 'left' | 'center' };
const TexA: React.FC<TP & { tex: string; size?: number; color?: string }> = ({ tex, size = 60, color, ...p }) => (
  <Abs {...p}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);
const Txt: React.FC<TP & { size?: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ size = 48, color = C.ink, weight = 800, style, children, ...p }) => (
  <Abs {...p} style={{ fontSize: size, fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);
/** Centered Tex at (cx, y), width 240. */
const TexC: React.FC<{ cx: number; y: number; tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ cx, y, ...r }) => (
  <TexA x={cx} y={y} w={240} align="center" {...r} />
);
const Chip: React.FC<{ x: number; y: number; color: string; start?: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start = 0, end, size = 44, children }) => (
  <Abs x={x} y={y} start={start} end={end} style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900 }}>
    {children}
  </Abs>
);
const Box: React.FC<{ cx: number; y: number; tex: string; start?: number; end?: number; color?: string; ring?: number; w?: number; h?: number; size?: number }> = ({ cx, y, tex, start = 0, end, color, ring, w = 150, h = 150, size = 56 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const rp = ring === undefined ? 0 : pop(f, ring);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, borderRadius: 20, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, outline: rp > 0 ? `${6 * rp}px solid ${C.green}` : undefined, outlineOffset: 4 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** Equation row whose pieces appear one after another. */
const Eq: React.FC<{ x: number; y: number; items: { tex: string; start: number; color?: string }[]; size?: number; end?: number; gap?: number }> = ({ x, y, items, size = 60, end, gap = 36 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>
      {items.map((it, i) => {
        const p = ease(f, it.start, 12);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
            <Tex tex={it.tex} size={size} color={it.color} />
          </div>
        );
      })}
    </div>
  );
};
const Vis: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

// ---------- coin ----------
const Coin: React.FC<{ x: number; y: number; flipUntil: number; tilt?: number }> = ({ x, y, flipUntil, tilt = 0 }) => {
  const f = useCurrentFrame();
  const flipping = f < flipUntil;
  const sx = flipping ? Math.abs(Math.cos(f * 0.55)) : 1;
  const face = flipping ? (Math.floor(f / 5) % 2 ? 'T' : 'H') : 'H';
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: C.amber, border: '6px solid #fff', boxShadow: '0 6px 16px rgba(30,40,80,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#fff', transform: `rotate(${tilt}deg) scaleX(${Math.max(0.12, sx)}) translateY(${flipping ? -Math.abs(Math.sin(f * 0.3)) * 24 : 0}px)` }}>
      {face}
    </div>
  );
};

// ======================= SCENES =======================

const Intro: SceneComponent = ({ scene }) => {
  const g = at5(560);
  const flipEnd = at(scene, 0, 0.5);
  const reveal = at(scene, 0, 0.58);
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Arc g={g} a={1} b={0} color={GREY} w={9} h={80} start={reveal - 8} head="grey" />
        <Arc g={g} a={1} b={2} color={C.green} w={16} h={90} start={reveal + 4} head="green" />
        <XMark x={(gx(g, 1) + gx(g, 0)) / 2 - 6} y={g.y - 148} start={reveal} />
        <Tok g={g} evs={still(1)} />
      </Svg>
      <Coin x={gx(g, 1)} y={g.y - 300} flipUntil={flipEnd} />
      <Chip x={gx(g, 1) + 130} y={g.y - 330} color={C.green} start={reveal + 16} size={52}>certain!</Chip>
      <Chip x={gx(g, 5) - 100} y={g.y - 220} color={C.violet} start={at(scene, 0, 0.8)} size={48}>ends at 5</Chip>
    </>
  );
};

/** The question card text (also used while the pause card shows). */
const QCard: React.FC<{ x?: number; y?: number; w: number; size: number; marks?: [number, number, number] }> = ({ x = 300, y = 120, w, size, marks = [-100, -100, -100] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, 0, 12) }}>
      A token starts at 1 on a number line. Each move, it steps one unit left or right, each with chance <Tex tex={T`\tfrac12`} size={size + 8} />. It stops as soon as it <Mark on={marks[0]}>reaches 0 or 5</Mark>. <Mark on={marks[1]}>Given that it stops at 5</Mark>, what is the <Mark on={marks[2]}>expected number of moves</Mark> it made?
    </div>
  );
};
const CHOICES = ['4', '6', '8', '12', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: (i: number) => number }> = ({ x, y, start, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, start(i), 10);
        const h = hl ? ease(f, hl(i), 8) * (i < 4 ? 1 - ease(f, hl(i + 1), 8) : 1 - ease(f, hl(4) + 30, 8)) : 0;
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: h > 0 ? C.primarySoft : C.card, outline: h > 0 ? `4px solid ${C.primary}` : undefined, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const g = at5(590);
  const ev: Ev[] = [{ f: 0, seq: [1] }, { f: at(scene, 1, 0.55), seq: [1, 2, 1], }];
  return (
    <>
      <QCard w={1560} size={44} marks={[at(scene, 2, 0.45), at(scene, 3, 0.05), at(scene, 3, 0.6)]} />
      <Svg>
        <NumLine g={g} pulse={at(scene, 2, 0.5)} />
        <Tok g={g} evs={ev} />
      </Svg>
      <ChoiceRow x={300} y={730} start={(i) => at(scene, 4, 0.18 + i * 0.16)} hl={(i) => at(scene, 4, 0.2 + i * 0.16)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at5(260, 360, 240);
  const trips = [
    { path: '1→2→3→4→5', n: '4 moves', ok: true },
    { path: '1→2→1→0', n: '3 moves', ok: false },
    { path: '1→2→1→2→3→4→5', n: '6 moves', ok: true },
    { path: '1→0', n: '1 move', ok: false },
  ];
  const t1 = at(scene, 1, 0);
  const drop = at(scene, 1, 0.55);
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Tok g={g} evs={still(1)} />
      </Svg>
      {trips.map((t, i) => {
        const p = ease(f, t1 + i * 8, 12);
        const d = t.ok ? 0 : ease(f, drop, 16);
        return (
          <div key={i} style={{ position: 'absolute', left: 300, top: 380 + i * 110, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', opacity: p * (1 - d * 0.85), transform: `translateY(${(1 - p) * 20 + d * 40}px)`, filter: d > 0 ? `grayscale(${d})` : undefined }}>
            <div style={{ fontSize: 58, fontWeight: 900, color: t.ok ? C.green : C.red, background: C.card, borderRadius: 18, padding: '4px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', minWidth: 470 }}>{t.path}</div>
            <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{t.n}</div>
          </div>
        );
      })}
      <Abs x={1530} y={400} w={480} start={at(scene, 2, 0.05)} align="center" style={{ background: C.card, borderRadius: 28, padding: '28px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.1)', outline: `5px solid ${C.violet}` }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>average</div>
        <div style={{ fontSize: 76, fontWeight: 900, color: C.violet }}>moves = ?</div>
      </Abs>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const g = at5(595, 330, 200);
  return (
    <>
      <QCard w={1080} size={40} />
      <Svg>
        <NumLine g={g} />
        <Tok g={g} evs={still(1)} />
      </Svg>
      <ChoiceRow x={300} y={740} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1: odds ----------
const Sol1Odds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at5(560);
  const baseY = 440;
  const H = 250;
  const bar = (k: number, start: number) => {
    const p = ease(f, start + k * 6, 14);
    return (
      <rect key={k} x={gx(g, k) - 36} y={baseY - (k / 5) * H * p} width={72} height={(k / 5) * H * p} rx={8} fill={C.violetSoft} stroke={C.violet} strokeWidth={4} />
    );
  };
  const bs = at(scene, 4, 0.1);
  const vals = ['0', T`\dfrac15`, T`\dfrac25`, T`\dfrac35`, T`\dfrac45`, '1'];
  const fillStart = (k: number) => at(scene, 5, 0.03 + (k - 1) * 0.1);
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Tok g={g} evs={still(2)} o={ease(f, at(scene, 2, 0), 10) * (1 - ease(f, bs - 2, 8))} />
        {/* staircase */}
        {f >= bs && range(6).map((k) => bar(k, bs))}
        <Arc g={g} a={2} b={1} color={C.ink} w={8} h={70} start={at(scene, 2, 0.25)} end={bs - 4} head="grey" />
        <Arc g={g} a={2} b={3} color={C.ink} w={8} h={70} start={at(scene, 2, 0.3)} end={bs - 4} head="grey" />
      </Svg>
      <TexC cx={gx(g, 1.5)} y={g.y - 255} tex={T`\dfrac12`} size={56} start={at(scene, 2, 0.35)} end={bs - 4} />
      <TexC cx={gx(g, 2.5)} y={g.y - 255} tex={T`\dfrac12`} size={56} start={at(scene, 2, 0.4)} end={bs - 4} />
      {/* chance boxes */}
      <Box cx={gx(g, 0)} y={685} tex={vals[0]} start={at(scene, 1, 0.1)} />
      <Box cx={gx(g, 5)} y={685} tex={vals[5]} start={at(scene, 1, 0.55)} />
      {[1, 2, 3, 4].map((k) => (
        <Box key={k} cx={gx(g, k)} y={685} tex={vals[k]} start={fillStart(k)} ring={k === 1 ? at(scene, 5, 0.62) : undefined} />
      ))}
      <TexA x={1060} y={140} tex={T`P(2)=\dfrac{P(1)+P(3)}{2}`} size={60} start={at(scene, 3, 0.25)} end={bs - 4} />
      <TexA x={300} y={170} tex={T`P(k)=\dfrac{k}{5}`} size={64} color={C.violet} start={at(scene, 5, 0.3)} />
      {[0, 1, 2, 3, 4].map((k) => (
        <TexC key={k} cx={(gx(g, k) + gx(g, k + 1)) / 2} y={baseY - ((k + 0.5) / 5) * H + 6} tex={T`+\dfrac15`} size={48} color={C.violet} start={bs + 20 + k * 8} />
      ))}
    </>
  );
};

// ---------- Solution 1: tilt ----------
const UP = [null, '1', T`\dfrac34`, T`\dfrac23`, T`\dfrac58`];
const Sol1Tilt: SceneComponent = ({ scene }) => {
  const g = at5(430);
  const l = (i: number, t = 0) => at(scene, i, t);
  const rowY = 125;
  const ev: Ev[] = [{ f: 0, seq: [2] }, { f: l(6, 0.05), seq: [2, 1] }, { f: l(7, 0.0), seq: [1, 2, 3] }];
  const arcsOff = l(5, 0.05);
  const fr = useCurrentFrame();
  const f0 = (st: number) => (fr >= st ? 28 : 0);
  return (
    <>
      <Svg>
        <NumLine g={g} />
        {/* spot 2 arcs */}
        <Arc g={g} a={2} b={3} color={C.green} w={10} h={60} start={l(1, 0.15)} end={arcsOff} head="green" />
        <Arc g={g} a={2} b={1} color={C.red} w={10} h={60} start={l(1, 0.2)} end={arcsOff} head="red" />
        {/* spot 1 arcs */}
        <Arc g={g} a={1} b={2} color={C.green} w={18} h={90} start={l(6, 0.2)} end={l(7, 0.0)} head="green" />
        <Arc g={g} a={1} b={0} color={GREY} w={7} h={70} start={l(6, 0.2)} end={l(7, 0.0)} head="grey" />
        <Tok g={g} evs={ev} />
        <XMark x={gx(g, 0.5) - 4} y={g.y - 152} start={l(6, 0.35)} end={l(7, 0)} size={26} />
      </Svg>
      {/* legend */}
      <Abs x={1100} y={285} start={l(0, 0.1)} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 44, fontWeight: 800, color: C.green }}>up = toward 5</span>
        <svg width={90} height={40}><line x1={4} y1={20} x2={72} y2={20} stroke={C.green} strokeWidth={10} strokeLinecap="round" markerEnd="url(#ah-green)" /></svg>
      </Abs>
      {/* half labels */}
      <TexC cx={gx(g, 2.5)} y={g.y - 310} tex={T`\dfrac12`} size={52} start={l(1, 0.3)} end={l(4, 0.05)} />
      <TexC cx={gx(g, 1.5)} y={g.y - 310} tex={T`\dfrac12`} size={52} start={l(1, 0.35)} end={l(4, 0.05)} />
      <TexC cx={gx(g, 2.5)} y={g.y - 290} tex={T`\dfrac34`} size={52} color={C.green} start={l(4, 0.1)} end={arcsOff} />
      <TexC cx={gx(g, 1.5)} y={g.y - 290} tex={T`\dfrac14`} size={52} color={C.red} start={l(4, 0.2)} end={arcsOff} />
      <Vis from={l(1, 0.1)} to={arcsOff}><Coin x={420} y={300} flipUntil={0} tilt={f0(l(4, 0.05))} /></Vis>
      {/* finish chances */}
      <Box cx={gx(g, 3)} y={545} tex={T`\dfrac35`} start={l(2, 0.25)} end={l(5, 0.05)} />
      <Box cx={gx(g, 1)} y={545} tex={T`\dfrac15`} start={l(2, 0.6)} end={l(5, 0.05)} />
      <Txt x={gx(g, 3) + 100} y={590} size={40} color={C.muted} start={l(2, 0.3)} end={l(5, 0.05)}>finish at 5</Txt>
      <Txt x={gx(g, 1) - 330} y={590} size={40} color={C.muted} start={l(2, 0.65)} end={l(5, 0.05)}>finish at 5</Txt>
      {/* equations row */}
      <TexA x={400} y={705} tex={T`\dfrac12\cdot\dfrac35:\dfrac12\cdot\dfrac15=3:1`} size={56} start={l(3, 0.25)} end={l(5, 0.05)} />
      <TexA x={300} y={650} tex={T`(k+1):(k-1)\;\Rightarrow\;\text{up}=\dfrac{k+1}{2k}`} size={56} start={l(5, 0.45)} end={l(6, 0.05)} />
      <TexA x={300} y={650} tex={T`k=1:\;\;2:0\;\Rightarrow\;\text{up}=1`} size={56} color={C.green} start={l(6, 0.45)} end={l(7, 0.0)} />
      <TexA x={300} y={650} tex={T`k=3:\;4:2\to\dfrac23\qquad k=4:\;5:3\to\dfrac58`} size={56} start={l(7, 0.1)} />
      {/* up-chance row */}
      <Txt x={300} y={rowY + 50} size={40} color={C.muted} start={l(6, 0.5)}>up chance</Txt>
      <Box cx={gx(g, 1)} y={rowY} tex={UP[1]!} start={l(6, 0.55)} />
      <Box cx={gx(g, 2)} y={rowY} tex={UP[2]!} start={l(7, 0.0)} />
      <Box cx={gx(g, 3)} y={rowY} tex={UP[3]!} start={l(7, 0.2)} />
      <Box cx={gx(g, 4)} y={rowY} tex={UP[4]!} start={l(7, 0.6)} />
    </>
  );
};

// ---------- Solution 1: climbs (shared figure) ----------
const CG = at5(360);
const Brackets: React.FC<{ g: G; labels: { tex: string; start: number; color?: string; size?: number }[]; labelY?: number; o?: number }> = ({ g, labels, labelY = 530, o = 1 }) => (
  <>
    <Svg>
      {labels.map((_, k) => (
        <path key={k} d={`M ${gx(g, k + 1) + 14} ${g.y + 112} Q ${(gx(g, k + 1) + gx(g, k + 2)) / 2} ${g.y + 168} ${gx(g, k + 2) - 14} ${g.y + 112}`} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={0.7 * o} />
      ))}
    </Svg>
    {labels.map((lb, k) => (
      <TexC key={k} cx={(gx(g, k + 1) + gx(g, k + 2)) / 2} y={labelY} tex={lb.tex} size={lb.size ?? 60} color={lb.color ?? C.violet} start={lb.start} />
    ))}
  </>
);

const Sol1Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = CG;
  const l = (i: number, t = 0) => at(scene, i, t);
  const ev: Ev[] = [
    { f: 0, seq: [1] },
    { f: l(2, 0.45), seq: [1, 2] },
    { f: l(3, 0.45), seq: [2, 3] },
    { f: l(4, 0.05), seq: [2, 1, 2] },
    { f: l(6, 0.05), seq: [2, 3] },
    { f: l(8, 0.05), seq: [3, 4] },
    { f: l(9, 0.2), seq: [4, 5] },
  ];
  const lab = (k: number, solved: string, solveAt: number) => ({ tex: f >= solveAt ? solved : T`C_${k + 1}`, start: l(0, 0.1 + k * 0.2), color: f >= solveAt ? C.green : C.violet });
  const labels = [
    lab(0, '1', l(2, 0.5)),
    lab(1, T`\dfrac53`, l(5, 0.8)),
    lab(2, T`\dfrac73`, l(7, 0.7)),
    lab(3, '3', l(9, 0.5)),
  ];
  const upRow = [1, 2, 3, 4].map((k) => (
    <Box key={k} cx={gx(g, k)} y={112} tex={UP[k]!} w={140} h={140} size={54} start={0} />
  ));
  const ans = l(11, 0.97);
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Arc g={g} a={2} b={3} color={C.green} w={8} h={45} start={l(3, 0.35)} end={l(4, 0.05)} head="green" />
        <Arc g={g} a={2} b={1} color={C.red} w={8} h={45} start={l(4, 0.2)} end={l(5, 0.1)} head="red" />
        <Arc g={g} a={1} b={2} color={C.green} w={8} h={45} start={l(4, 0.55)} end={l(5, 0.1)} head="green" />
        <Tok g={g} evs={ev} />
      </Svg>
      <Vis from={0} to={l(3, 0.15)}>{upRow}</Vis>
      <Vis from={l(5, 0.2)}>{upRow}</Vis>
      <TexC cx={gx(g, 3) + 75} y={g.y - 190} tex={T`\dfrac34`} size={56} color={C.green} start={l(3, 0.4)} end={l(4, 0.05)} />
      <TexC cx={gx(g, 1) - 75} y={g.y - 190} tex={T`\dfrac14`} size={56} color={C.red} start={l(4, 0.25)} end={l(5, 0.1)} />
      <Chip x={gx(g, 2) + 120} y={g.y - 110} color={C.red} start={l(4, 0.7)} end={l(5, 0.1)} size={40}>try again</Chip>
      <Brackets g={g} labels={labels} />
      <Eq x={300} y={678} size={58} end={l(2, 0)} items={[{ tex: T`\text{moves}=C_1+C_2+C_3+C_4`, start: l(1, 0.35) }]} />
      <Eq x={300} y={678} size={58} items={[{ tex: T`C_1=1`, start: l(2, 0.5), color: C.green }]} end={l(3, 0)} />
      <Eq x={300} y={678} size={58} end={l(6, 0)} items={[
        { tex: T`C=1+\dfrac14(1+C)`, start: l(5, 0.05) },
        { tex: T`\Rightarrow\dfrac34C=\dfrac54`, start: l(5, 0.4) },
        { tex: T`\Rightarrow C=\dfrac53`, start: l(5, 0.72), color: C.green },
      ]} />
      <Eq x={300} y={678} size={58} end={l(8, 0)} items={[
        { tex: T`C=1+\dfrac13\left(\dfrac53+C\right)`, start: l(6, 0.1) },
        { tex: T`\Rightarrow\dfrac23C=\dfrac{14}{9}`, start: l(7, 0.1) },
        { tex: T`\Rightarrow C=\dfrac73`, start: l(7, 0.6), color: C.green },
      ]} />
      <Eq x={300} y={678} size={58} end={l(10, 0)} items={[
        { tex: T`C=1+\dfrac38\left(\dfrac73+C\right)`, start: l(8, 0.1) },
        { tex: T`\Rightarrow\dfrac58C=\dfrac{15}{8}`, start: l(9, 0.0) },
        { tex: T`\Rightarrow C=3`, start: l(9, 0.5), color: C.green },
      ]} />
      <Eq x={300} y={678} size={62} items={[
        { tex: T`1+\dfrac53+\dfrac73+3`, start: l(10, 0.15) },
        { tex: T`=8`, start: l(11, 0.35), color: C.green },
      ]} />
      <Vis from={ans}><Confetti x={1680} y={680} start={ans} seed={7} /></Vis>
      <Answer8 start={ans} />
    </>
  );
};

const Answer8: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1560, top: 560, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          C · 8
        </div>
      )}
    </>
  );
};

// ---------- Solution 2 ----------
const DOTCOL = [C.primary, C.violet, C.blue, C.amber, C.red];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = CG;
  const l = (i: number, t = 0) => at(scene, i, t);
  const lineO = 1 - ease(f, l(3, 0.0), 12);
  const tops = [3, 5, 7, 9];
  const labels = tops.map((v, k) => ({
    tex: T`\dfrac{${v}}{3}`,
    start: l(0, 0.1 + k * 0.17),
    color: f >= l(1, 0.1 + k * 0.15) ? [C.primary, C.violet, C.blue, C.amber][k] : C.violet,
  }));
  const sq = 80;
  const sx0 = 290, sy0 = 190;
  const fade1 = ease(f, l(4, 0.15), 14);
  return (
    <>
      <Vis from={0} to={l(3, 0)}>
        <Svg>
          <NumLine g={g} />
          <Tok g={g} evs={still(1)} o={0} />
        </Svg>
        <Brackets g={g} labels={labels} o={lineO} />
        {[0, 1, 2].map((k) => (
          <TexC key={k} cx={gx(g, k + 2)} y={540} tex={T`+\dfrac23`} size={48} color={C.ink} start={l(1, 0.4 + k * 0.15)} />
        ))}
        <Abs x={960} y={680} w={1500} align="center" start={l(2, 0.15)} style={{ fontSize: 52, fontWeight: 800 }}>
          <span style={{ color: C.violet }}>same slip equation</span> <span style={{ color: C.muted }}>⇒</span> <span style={{ color: C.green }}>next climb + <Tex tex={T`\dfrac23`} size={50} /></span>
        </Abs>
      </Vis>
      {/* odd numbers make a square */}
      <Svg>
        {range(5).flatMap((r) =>
          range(5).map((c) => {
            const j = Math.max(r, c);
            const p = ease(f, l(3, 0.1 + j * 0.1), 12);
            const fade = j === 0 ? 1 - fade1 : 1;
            return <circle key={`${r}-${c}`} cx={sx0 + c * sq + 40} cy={sy0 + r * sq + 40} r={28 * p} fill={DOTCOL[j]} opacity={fade} />;
          }),
        )}
      </Svg>
      <Eq x={780} y={190} size={64} items={[
        { tex: T`1+3+5+7+9=5^2=25`, start: l(3, 0.55) },
      ]} />
      <Eq x={780} y={310} size={64} items={[{ tex: T`3+5+7+9=24`, start: l(4, 0.3) }]} />
      <Eq x={780} y={430} size={64} items={[{ tex: T`\dfrac{24}{3}=8`, start: l(5, 0.35), color: C.green }]} />
      <Abs x={780} y={625} start={l(6, 0.2)} style={{ border: `6px solid ${C.green}`, borderRadius: 22, padding: '6px 34px', background: C.card }}>
        <Tex tex={T`\dfrac{5^2-1^2}{3}`} size={64} />
      </Abs>
    </>
  );
};

// ---------- Traps ----------
const TrapHead: React.FC<{ label: string; from: number; to?: number; children: React.ReactNode }> = ({ label, from, to, children }) => (
  <Vis from={from} to={to}>
    <div style={{ position: 'absolute', left: 300, top: 140, background: C.red, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 56, fontWeight: 900 }}>{label}</div>
    {children}
  </Vis>
);
const Bin: React.FC<{ x: number; color: string; title: string; tex: string; start: number }> = ({ x, color, title, tex, start }) => (
  <Abs x={x} y={350} start={start} style={{ width: 720, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '20px 30px', outline: `5px solid ${color}`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
    <div style={{ fontSize: 46, fontWeight: 900, color }}>{title}</div>
    <div style={{ marginTop: 6 }}><Tex tex={tex} size={56} /></div>
  </Abs>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = at5(400, 520, 160);
  const bounce = ease(f, l(5, 0.55), 14);
  return (
    <>
      <TrapHead label="A · 4" from={0} to={l(3, 0)}>
        <Txt x={300} y={250} size={54} color={C.ink} start={l(0, 0.3)}>average over ALL trips, no condition</Txt>
        <Bin x={300} color={C.green} title="ends at 5" tex={T`\text{avg }8,\ \text{chance }\dfrac15`} start={l(1, 0.5)} />
        <Bin x={1060} color={C.red} title="ends at 0" tex={T`\text{avg }3,\ \text{chance }\dfrac45`} start={l(1, 0.75)} />
        <Eq x={300} y={640} size={60} items={[{ tex: T`8\cdot\dfrac15+3\cdot\dfrac45=\dfrac85+\dfrac{12}{5}=4`, start: l(2, 0.35), color: C.red }]} />
      </TrapHead>
      <TrapHead label="B · 6" from={l(3, 0)} to={l(4, 0)}>
        <Eq x={300} y={290} size={68} items={[{ tex: T`4+1\cdot2=6`, start: l(3, 0.2), color: C.red }]} />
        <Txt x={300} y={410} size={46} color={C.muted} start={l(3, 0.3)}>one step back = 2 extra moves</Txt>
        <Eq x={300} y={520} size={64} items={[{ tex: T`8\text{ moves}=6\text{ up}+2\text{ back}`, start: l(3, 0.62), color: C.green }]} />
      </TrapHead>
      <TrapHead label="D · 12" from={l(4, 0)} to={l(5, 0)}>
        {range(4).map((k) => (
          <Abs key={k} x={410 + k * 250} y={290} w={220} align="center" start={l(4, 0.25 + k * 0.1)} style={{ background: C.card, borderRadius: 22, padding: '10px 0', outline: `5px solid ${C.red}`, fontSize: 80, fontWeight: 900, color: C.red }}>
            3
          </Abs>
        ))}
        <Txt x={300} y={420} size={40} color={C.muted} start={l(4, 0.5)}>four climbs, all as slow as the slowest</Txt>
        <Eq x={300} y={520} size={68} items={[{ tex: T`4\times3=12`, start: l(4, 0.7), color: C.red }]} />
      </TrapHead>
      <TrapHead label="E · 24" from={l(5, 0)}>
        <Svg>
          <NumLine g={g} digits={46} o={1} />
          <rect x={gx(g, 0) - 62} y={g.y - 90} width={26} height={180} rx={6} fill={C.red} opacity={0.9} />
          <path d={`M ${gx(g, 1)} ${g.y - 70} Q ${gx(g, 0.5)} ${g.y - 190} ${gx(g, 0) - 40} ${g.y - 70}`} fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" markerEnd="url(#ah-red)" opacity={bounce} />
          <path d={`M ${gx(g, 0) - 40} ${g.y - 70} Q ${gx(g, 0.5)} ${g.y - 20} ${gx(g, 1) - 12} ${g.y - 70}`} fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" markerEnd="url(#ah-red)" opacity={bounce} />
        </Svg>
                        <Txt x={760} y={215} size={44} color={C.red} start={l(5, 0.55)}>a wall: it bounces back</Txt>
        <Eq x={300} y={540} size={64} items={[{ tex: T`5^2-1^2=24`, start: l(5, 0.7), color: C.red }]} />
        <Eq x={300} y={650} size={64} items={[{ tex: T`3+5+7+9=24`, start: l(6, 0.3), color: C.red }]} />
        <Txt x={980} y={655} size={52} color={C.red} start={l(6, 0.6)}>no ÷ 3!</Txt>
      </TrapHead>
    </>
  );
};

// ---------- Variant ----------
const VG: G = { x0: 300, dx: 190, y: 420, n: 7 };
const VarFig: React.FC<{ g: G; o?: number }> = ({ g, o = 1 }) => (
  <Svg>
    <NumLine g={g} o={o} />
    <Tok g={g} evs={still(1)} o={o} />
  </Svg>
);
const VariantScene: SceneComponent = ({ scene }) => {
  const g = { ...VG, y: 500 };
  return (
    <>
      <Abs x={960} y={140} w={1500} align="center" start={at(scene, 0, 0.2)} style={{ background: C.card, borderRadius: 26, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 800 }}>
        starts at 1 · stops at <span style={{ color: C.red }}>0</span> or <span style={{ color: C.green }}>7</span>
      </Abs>
      <Abs x={960} y={260} w={1500} align="center" start={at(scene, 1, 0.1)} style={{ fontSize: 58, fontWeight: 800, color: C.violet }}>
        given it stops at 7 · expected moves = ?
      </Abs>
      <Svg>
        <NumLine g={g} />
        <Tok g={g} evs={still(1)} />
      </Svg>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = { x0: 300, dx: 150, y: 560, n: 7 };
  return (
    <>
      <Abs x={300} y={160} start={0} style={{ background: C.card, borderRadius: 26, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, lineHeight: 1.4 }}>
        starts at 1 · stops at <span style={{ color: C.red }}>0</span> or <span style={{ color: C.green }}>7</span>
        <br />
        <span style={{ color: C.violet }}>given it stops at 7 · expected moves = ?</span>
      </Abs>
      <Svg>
        <NumLine g={g} />
        <Tok g={g} evs={still(1)} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const g: G = { x0: 300, dx: 190, y: 360, n: 7 };
  const l = (i: number, t = 0) => at(scene, i, t);
  const ups = [UP[1]!, UP[2]!, UP[3]!, UP[4]!, T`\dfrac35`, T`\dfrac7{12}`];
  const climbs = ['1', T`\dfrac53`, T`\dfrac73`, '3', T`\dfrac{11}3`, T`\dfrac{13}3`];
  const ans = l(2, 0.97);
  return (
    <>
      <Svg>
        <NumLine g={g} digits={52} />
        <Tok g={g} evs={still(1)} o={0} />
      </Svg>
      {ups.map((u, i) => (
        <Box key={i} cx={gx(g, i + 1)} y={112} tex={u} start={l(0, 0.1 + i * 0.1)} h={140} w={130} size={52} />
      ))}
      <Brackets g={g} labelY={530} labels={climbs.map((c, k) => ({ tex: c, start: k < 4 ? l(0, 0.5 + k * 0.1) : l(1, 0.1 + (k - 4) * 0.4), color: k < 4 ? C.violet : C.blue, size: 56 }))} />
      <Eq x={300} y={660} size={64} items={[
        { tex: T`\dfrac{7^2-1}{3}`, start: l(2, 0.1) },
        { tex: T`=\dfrac{48}{3}`, start: l(2, 0.45) },
        { tex: T`=16`, start: l(2, 0.75), color: C.green },
      ]} />
      <Vis from={ans}>
        <Sequence from={0} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      </Vis>
      <Abs x={1250} y={715} start={ans} style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 56, fontWeight: 900 }}>16 moves</Abs>
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = at5(520, 520, 160);
  return (
    <>
      <Abs x={300} y={140} w={1560} start={l(0, 0.05)} style={{ background: C.card, borderRadius: 28, padding: '24px 0', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
        <div style={{ fontSize: 46, fontWeight: 900 }}>
          Known ending <span style={{ color: C.violet }}>→</span> reweigh each move
        </div>
        <svg width={180} height={110} style={{ flexShrink: 0 }}>
          <line x1={10} y1={90} x2={110} y2={30} stroke={C.green} strokeWidth={14} strokeLinecap="round" markerEnd="url(#ah-green)" />
          <line x1={10} y1={90} x2={70} y2={95} stroke={C.red} strokeWidth={5} strokeLinecap="round" />
          <circle cx={10} cy={90} r={14} fill={C.violet} />
          <defs>
            <marker id="ah-green" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.green} /></marker>
          </defs>
        </svg>
        <Tex tex={T`(k+1):(k-1)`} size={50} color={C.violet} />
      </Abs>
      <Abs x={300} y={300} w={1560} start={l(1, 0.05)} style={{ background: C.card, borderRadius: 28, padding: '24px 0', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 900, textAlign: 'center' }}>
        Cut into one-step climbs, <span style={{ color: C.violet }}>add the averages</span>
      </Abs>
      <Svg>
        <NumLine g={g} digits={46} />
      </Svg>
      <Brackets g={g} labelY={705} labels={[0, 1, 2, 3].map((k) => ({ tex: `C_${k + 1}`, start: l(1, 0.3 + k * 0.12), size: 52 }))} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-odds': Sol1Odds,
  'sol1-tilt': Sol1Tilt,
  'sol1-climb': Sol1Climb,
  sol2: Sol2,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "First Step Certain?", number line 0..5, token on 1, green arrow 1 to 2, crossed arrow 1 to 0. No answer.
export const Thumb: React.FC = () => {
  const X = (k: number) => 50 + 112 * k;
  const Y = 420;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['First', 'Step', <span style={{ color: C.violet }}>Certain?</span>]}>
      <svg width={680} height={640} viewBox="0 0 680 640">
        <defs>
          <marker id="th-green" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.green} /></marker>
          <marker id="th-grey" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={GREY} /></marker>
        </defs>
        <line x1={X(0) - 34} x2={X(5) + 34} y1={Y} y2={Y} stroke="#c8cddb" strokeWidth={10} strokeLinecap="round" />
        {range(6).map((k) => (
          <g key={k}>
            <line x1={X(k)} x2={X(k)} y1={Y - 14} y2={Y + 14} stroke="#9aa1b0" strokeWidth={7} />
            <text x={X(k)} y={Y + 92} fontSize={68} fontWeight={900} textAnchor="middle" fill={C.ink}>{k}</text>
          </g>
        ))}
        <rect x={X(0) - 20} y={Y - 52} width={40} height={72} rx={10} fill="#fff" stroke={C.red} strokeWidth={8} />
        <circle cx={X(5)} cy={Y} r={26} fill={C.green} />
        <line x1={X(5)} y1={Y - 26} x2={X(5)} y2={Y - 120} stroke={C.green} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${X(5)},${Y - 120} ${X(5) + 60},${Y - 96} ${X(5)},${Y - 72}`} fill={C.green} />
        <path d={`M ${X(1) - 30} ${Y - 120} L ${X(0) + 6} ${Y - 214}`} fill="none" stroke={GREY} strokeWidth={9} strokeLinecap="round" markerEnd="url(#th-grey)" />
        <g transform={`translate(${X(0.5) - 12} ${Y - 172})`}>
          <circle r={32} fill="#fff" opacity={0.95} />
          <path d="M-21 -21 L21 21 M21 -21 L-21 21" stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        </g>
        <path d={`M ${X(1) + 30} ${Y - 120} L ${X(2) + 24} ${Y - 214}`} fill="none" stroke={C.green} strokeWidth={20} strokeLinecap="round" markerEnd="url(#th-green)" />
        <circle cx={X(1)} cy={Y - 62} r={38} fill={C.violet} stroke="#fff" strokeWidth={7} />
        <circle cx={X(1)} cy={Y - 330} r={46} fill={C.amber} stroke="#fff" strokeWidth={7} />
        <text x={X(1)} y={Y - 313} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">H</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
