import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-21-drifting-token-two-left';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREY = '#9aa1b0';
const AMBER = C.amber; // left-step colour
const RIGHT = C.primary; // right-step colour
void clamp;

// ---------- number line geometry ----------
type G = { x0: number; dx: number; y: number; kmin: number; kmax: number };
const gx = (g: G, k: number) => g.x0 + g.dx * k;
const mk = (y: number, dx = 180, x0 = 760): G => ({ x0, dx, y, kmin: -3, kmax: 5 });
const minus = (k: number) => (k < 0 ? `−${-k}` : `${k}`);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <defs>
      {[['green', C.green], ['red', C.red], ['grey', GREY], ['violet', C.violet], ['amber', AMBER]].map(([id, c]) => (
        <marker key={id} id={`ah-${id}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill={c} />
        </marker>
      ))}
    </defs>
    {children}
  </svg>
);

/** Number line with arrowheads at both ends. `ring` = neutral ring on a waypoint tick. */
const NumLine: React.FC<{ g: G; o?: number; digits?: number; ring?: { k: number; start: number }; labels?: boolean }> = ({ g, o = 1, digits = 56, ring, labels = true }) => {
  const f = useCurrentFrame();
  const xa = gx(g, g.kmin) - 80;
  const xb = gx(g, g.kmax) + 80;
  const rp = ring ? pop(f, ring.start) : 0;
  return (
    <g opacity={o}>
      <line x1={xa} x2={xb} y1={g.y} y2={g.y} stroke="#c8cddb" strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${xa - 18} ${g.y} L ${xa + 14} ${g.y - 20} L ${xa + 14} ${g.y + 20} z`} fill="#c8cddb" />
      <path d={`M ${xb + 18} ${g.y} L ${xb - 14} ${g.y - 20} L ${xb - 14} ${g.y + 20} z`} fill="#c8cddb" />
      {range(g.kmax - g.kmin + 1).map((i) => {
        const k = g.kmin + i;
        return (
          <g key={k}>
            <line x1={gx(g, k)} x2={gx(g, k)} y1={g.y - 12} y2={g.y + 12} stroke="#9aa1b0" strokeWidth={6} />
            {labels && <text x={gx(g, k)} y={g.y + 78} fontSize={digits} fontWeight={800} textAnchor="middle" fill={C.ink}>{minus(k)}</text>}
          </g>
        );
      })}
      {ring && rp > 0 && <circle cx={gx(g, ring.k)} cy={g.y} r={26 * rp} fill="none" stroke={GREY} strokeWidth={7} strokeDasharray="10 8" />}
    </g>
  );
};

/** Red target flag on tick k (optionally with a "?"), pops at `start`, pulses from `pulse`. */
const Flag: React.FC<{ g: G; k: number; start: number; q?: boolean; pulse?: number; o?: number }> = ({ g, k, start, q, pulse, o = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const x = gx(g, k);
  const pr = pulse === undefined || f < pulse ? 0 : (((f - pulse) % 30) + 30) % 30 / 30;
  const pulsing = pulse !== undefined && f >= pulse;
  return (
    <g opacity={o} transform={`translate(${x} ${g.y}) scale(${s}) translate(${-x} ${-g.y})`}>
      <circle cx={x} cy={g.y} r={20} fill={C.red} />
      <line x1={x} y1={g.y} x2={x} y2={g.y - 130} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x},${g.y - 130} ${x + 84},${g.y - 104} ${x},${g.y - 78}`} fill={C.red} />
      {q && <text x={x + 32} y={g.y - 91} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle">?</text>}
      {pulsing && <circle cx={x} cy={g.y} r={40 + pr * 44} fill="none" stroke={C.red} strokeWidth={6} opacity={1 - pr} />}
    </g>
  );
};

/** Curly brace from tick a to tick b, above (or below) the line at offset `off`. */
const Brace: React.FC<{ g: G; a: number; b: number; off: number; color: string; start: number; end?: number; down?: boolean; shift?: number; dash?: boolean; w?: number }> = ({ g, a, b, off, color, start, end, down, shift = 0, dash, w = 9 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0) return null;
  const x1 = Math.min(gx(g, a), gx(g, b)) + 14 + shift;
  const x2 = Math.max(gx(g, a), gx(g, b)) - 14 + shift;
  const y = down ? g.y + off : g.y - off;
  const s = down ? -1 : 1;
  const d = `M ${x1} ${y + 26 * s} v ${-12 * s} q 0 ${-14 * s} 14 ${-14 * s} H ${x2 - 14} q 14 0 14 ${14 * s} v ${12 * s}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={p} strokeDasharray={dash ? '14 10' : undefined} />;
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

const Tok: React.FC<{ g: G; evs: Ev[]; per?: number; o?: number; ghost?: boolean }> = ({ g, evs, per = 10, o = 1, ghost }) => {
  const f = useCurrentFrame();
  const { s, lift } = tokenState(f, evs, per);
  const x = g.x0 + g.dx * s;
  const y = g.y - 42 - lift;
  return (
    <g opacity={o * (ghost ? 0.35 : 1)}>
      <ellipse cx={x} cy={g.y - 8} rx={26} ry={7} fill="#000" opacity={0.1} />
      <circle cx={x} cy={y} r={34} fill={C.violet} stroke="#fff" strokeWidth={6} />
    </g>
  );
};
const still = (k: number): Ev[] => [{ f: 0, seq: [k] }];

/** Step arrows from tick k: thick green to the right (rt), thin amber to the left (lt), labels above. */
const Steps: React.FC<{ g: G; k?: number; rt: string; lt: string; sR: number; sL: number; hR?: number; hL?: number; hr?: number; label?: number; o?: number; ld?: number }> = ({ g, k = 0, rt, lt, sR, sL, hR, hL, hr = 70, label = 56, o = 1, ld = 60 }) => {
  const f = useCurrentFrame();
  const glowR = hR === undefined ? 0 : ease(f, hR, 10);
  const glowL = hL === undefined ? 0 : ease(f, hL, 10);
  const yR = g.y - 100 - hr - 70;
  const xm = (a: number, b: number) => (gx(g, a) + gx(g, b)) / 2;
  return (
    <>
      <Svg><g opacity={o}>
        {glowR > 0 && <ellipse cx={xm(k, k + 1)} cy={g.y - 100 - hr / 2} rx={g.dx / 2 + 30} ry={hr / 2 + 40} fill={C.primarySoft} opacity={glowR} />}
        {glowL > 0 && <ellipse cx={xm(k, k - 1)} cy={g.y - 100 - (hr - 20) / 2} rx={g.dx / 2 + 30} ry={(hr - 20) / 2 + 40} fill="rgba(245,159,10,0.18)" opacity={glowL} />}
        <Arc g={g} a={k} b={k + 1} color={RIGHT} w={22} h={hr} start={sR} head="green" />
        <Arc g={g} a={k} b={k - 1} color={AMBER} w={8} h={hr - 20} start={sL} head="amber" />
      </g></Svg>
      <TexA x={gx(g, k + 1) + 70} y={yR} w={180} align="center" start={sR + 4} o={o} tex={rt} size={label} color={RIGHT} />
      <TexA x={gx(g, k - 1) - ld} y={yR + 10} w={180} align="center" start={sL + 4} o={o} tex={lt} size={label} color={AMBER} />
    </>
  );
};

// ---------- shared pieces ----------
const CH = [T`\dfrac19`, T`\dfrac14`, T`\dfrac13`, T`\dfrac49`, T`\dfrac12`];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; win?: number }> = ({ x, y, start, win }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => {
        const p = ease(f, start(i), 10);
        const h = win !== undefined && i === 1 ? ease(f, win, 10) : 0;
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: h > 0 ? C.green : C.card, outline: h > 0 ? `5px solid ${C.green}` : undefined, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: h > 0 ? '#fff' : C.muted, fontSize: 34, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} color={h > 0 ? '#fff' : undefined} />
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ w: number; size: number; y?: number; mark?: number }> = ({ w, size, y = 100, mark = -100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 300, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, 0, 12) }}>
      A token starts at 0 on a number line. Each second it moves right with chance <Tex tex={T`\dfrac23`} size={size + 8} color={RIGHT} />, or left with chance <Tex tex={T`\dfrac13`} size={size + 8} color={AMBER} />, forever. What is the chance it <Mark on={mark}>ever reaches −2</Mark>?
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w?: number; start?: number; end?: number; outline?: string; children: React.ReactNode }> = ({ x, y, w, start = 0, end, outline, children }) => (
  <Abs x={x} y={y} w={w} start={start} end={end} style={{ background: C.card, borderRadius: 26, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.1)', outline: outline ? `5px solid ${outline}` : undefined, boxSizing: 'border-box' }}>
    {children}
  </Abs>
);
const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 30 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${s})` }} width={2 * r} height={2 * r} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Strike: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number }> = ({ x1, y1, x2, y2, start, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (p <= 0) return null;
  return (
    <Svg>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
    </Svg>
  );
};
const Gust: React.FC<{ x: number; y: number; dir: 1 | -1; color: string; start: number }> = ({ x, y, dir, color, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const line = (dy: number, len: number) => `M ${x} ${y + dy} q 30 -24 60 0 t 60 0 t ${len} 0`;
  return (
    <g opacity={p} transform={`translate(${dir * (1 - p) * -60} 0) ${dir < 0 ? `translate(${2 * x + 300} 0) scale(-1 1)` : ''}`}>
      <path d={line(0, 60)} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" />
      <path d={line(36, 30)} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={0.7} />
      <path d={line(-34, 30)} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={0.7} />
      <path d={`M ${x + 190} ${y - 22} L ${x + 236} ${y} L ${x + 190} ${y + 22}`} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ======================= SCENES =======================

const Intro: SceneComponent = ({ scene }) => {
  const g = mk(610);
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <rect x={0} y={470} width={1920} height={300} fill="#f4e4bd" />
        <rect x={0} y={470} width={1920} height={10} fill="#e7d19a" />
      </svg>
      <Svg>
        <Gust x={260} y={250} dir={1} color={RIGHT} start={l(0, 0.2)} />
        <Gust x={620} y={250} dir={1} color={RIGHT} start={l(0, 0.38)} />
        <Gust x={1000} y={250} dir={-1} color={AMBER} start={l(0, 0.6)} />
        <NumLine g={g} />
        <Flag g={g} k={-2} start={l(1, 0.3)} q />
        <Tok g={g} evs={still(0)} />
      </Svg>
      <Abs x={1450} y={180} start={l(0, 0.8)} style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 92, fontWeight: 900 }}>2 : 1</Abs>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(610);
  return (
    <>
      <QCard w={1500} size={40} mark={l(3, 0.45)} />
      <Svg>
        <NumLine g={g} digits={46} />
        <Flag g={g} k={-2} start={l(3, 0.55)} pulse={l(3, 0.6)} />
        <Tok g={g} evs={still(0)} />
      </Svg>
      <Steps g={g} rt={T`\dfrac23`} lt={T`\dfrac13`} sR={l(1, 0.35)} sL={l(2, 0.1)} hR={l(1, 0.55)} hL={l(2, 0.3)} hr={64} />
      <Chip x={1180} y={420} color={C.violet} start={l(2, 0.7)} size={46}>∞ forever</Chip>
      <ChoiceRow x={300} y={715} start={(i) => l(4, 0.2 + i * 0.22)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(450);
  const seq = [0, 1, 2, 3, 2, 3, 4];
  const per = 14;
  const t0 = l(0, 0.25);
  return (
    <>
      <Card x={210} y={90} w={1500} start={0}>
        <div style={{ fontSize: 46, fontWeight: 600 }}>What is the chance the token <Mark on={l(1, 0.35)}>ever reaches −2</Mark>?</div>
      </Card>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-2} start={0} />
        {seq.slice(0, -1).map((k, i) => (
          <Arc key={`a${i}`} g={g} a={k} b={seq[i + 1]} color={GREY} w={7} h={50} start={t0 + (i + 1) * per - 4} dash />
        ))}
        {[0, 1, 2, 3, 4].map((k) => {
          const first = seq.indexOf(k);
          const p = ease(f, t0 + first * per, 8);
          return p > 0 && k > 0 ? <circle key={k} cx={gx(g, k)} cy={g.y - 42} r={34} fill={C.violet} opacity={0.22 * p} /> : null;
        })}
        <Tok g={g} evs={[{ f: 0, seq: [0] }, { f: t0, seq }]} per={per} />
      </Svg>
      <Chip x={1150} y={190} color={RIGHT} start={l(0, 0.55)} size={46}>leans right</Chip>
      <Abs x={960} y={700} w={1500} align="center" start={l(1, 0.5)} style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 50, fontWeight: 900, display: 'inline-block' }}>
        touch −2 even once, at any time
      </Abs>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const g: G = { x0: 560, dx: 140, y: 560, kmin: -3, kmax: 5 };
  return (
    <>
      <QCard w={1080} size={38} />
      <Svg>
        <NumLine g={g} digits={46} />
        <Flag g={g} k={-2} start={0} />
        <Tok g={g} evs={still(0)} />
      </Svg>
      <ChoiceRow x={300} y={685} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(450);
  const slide = ease(f, l(2, 0.15), 22);
  return (
    <>
      <Svg>
        <NumLine g={g} ring={{ k: -1, start: l(1, 0.1) }} />
        <Flag g={g} k={-2} start={0} />
        <Tok g={g} evs={still(0)} />
        <Brace g={g} a={0} b={-1} off={170} color={C.violet} start={l(0, 0.5)} />
        <Brace g={g} a={-1} b={-2} off={170} color={C.blue} start={l(1, 0.3)} />
        <Brace g={g} a={0} b={-1} off={215} color={AMBER} dash start={l(2, 0.05)} shift={-g.dx * slide} end={l(3, 0.0)} />
      </Svg>
      <Txt x={gx(g, -0.5) - 100} y={g.y - 310} w={200} align="center" size={46} color={C.violet} start={l(0, 0.6)}>trip 1</Txt>
      <Txt x={gx(g, -1.5) - 100} y={g.y - 310} w={200} align="center" size={46} color={C.blue} start={l(1, 0.4)}>trip 2</Txt>
      <Txt x={920} y={g.y - 320} size={46} color={C.muted} start={l(1, 0.5)} end={l(2, 0.0)}>one step left of THAT spot</Txt>
      <Txt x={880} y={g.y - 360} size={46} color={AMBER} start={l(2, 0.4)} end={l(3, 0.0)}>same problem, shifted</Txt>
      <Card x={420} y={650} start={l(3, 0.55)} outline={C.violet}>
        <Tex tex={T`\textcolor{#7b61ff}{x}\;=\;P(\text{ever one step left})`} size={72} />
      </Card>
    </>
  );
};

const Sol1Eq: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const g = mk(260, 140);
  const root = { x: 1380, y: 440 };
  const nl = { x: 1130, y: 620 };
  const nr = { x: 1630, y: 620 };
  const branch = (to: { x: number; y: number }, color: string, w: number, s: number) => {
    const p = ease(f, s, 14);
    return <line x1={root.x} y1={root.y + 40} x2={root.x + (to.x - root.x) * p} y2={root.y + 40 + (to.y - 52 - root.y - 40) * p} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  };
  const node = (p: { x: number; y: number }, label: string, color: string, s: number) => {
    const q = pop(f, s);
    return q > 0 ? (
      <g transform={`translate(${p.x} ${p.y}) scale(${q})`}>
        <circle r={52} fill={color} stroke="#fff" strokeWidth={6} />
        <text y={16} fontSize={48} fontWeight={900} textAnchor="middle" fill="#fff">{label}</text>
      </g>
    ) : null;
  };
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-2} start={0} />
        <Tok g={g} evs={[{ f: 0, seq: [0] }, { f: l(0, 0.5), seq: [0, -1] }, { f: l(1, 0.3), seq: [-1, 0, 1] }]} />
        <circle cx={root.x} cy={root.y} r={40} fill={C.violet} stroke="#fff" strokeWidth={6} />
        <text x={root.x} y={root.y + 15} fontSize={44} fontWeight={900} textAnchor="middle" fill="#fff">0</text>
        {branch(nl, AMBER, 8, l(0, 0.2))}
        {branch(nr, RIGHT, 20, l(1, 0.1))}
        {node(nl, '−1', C.violet, l(0, 0.45))}
        {node(nr, '+1', C.violet, l(1, 0.35))}
        <Brace g={g} a={1} b={0} off={130} color={C.violet} down start={l(2, 0.15)} />
        <Brace g={g} a={0} b={-1} off={130} color={C.violet} down start={l(2, 0.3)} />
      </Svg>
      <TexA x={1050} y={470} w={200} align="center" start={l(0, 0.25)} tex={T`\dfrac13`} size={60} color={AMBER} />
      <TexA x={1740} y={470} w={200} align="center" start={l(1, 0.15)} tex={T`\dfrac23`} size={60} color={RIGHT} />
      <Tick x={1235} y={610} start={l(0, 0.7)} />
      <Txt x={1085} y={690} size={44} color={C.green} start={l(0, 0.75)}>done!</Txt>
      <TexA x={gx(g, 0.5)} y={g.y + 160} w={120} align="center" start={l(2, 0.25)} tex="x" size={64} color={C.violet} />
      <TexA x={gx(g, -0.5)} y={g.y + 160} w={120} align="center" start={l(2, 0.4)} tex="x" size={64} color={C.violet} />
      <TexA x={300} y={545} start={l(2, 0.6)} tex={T`\text{chance}=\textcolor{#7b61ff}{x}\cdot\textcolor{#7b61ff}{x}`} size={62} />
      <Eq x={300} y={670} size={66} items={[
        { tex: T`\textcolor{#7b61ff}{x}=`, start: l(3, 0.1) },
        { tex: T`\textcolor{#f59f0a}{\dfrac13}`, start: l(3, 0.3) },
        { tex: T`+`, start: l(3, 0.5) },
        { tex: T`\textcolor{#0cc281}{\dfrac23\,x^2}`, start: l(3, 0.55) },
      ]} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(260, 140);
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-2} start={0} />
        <Tok g={g} evs={still(0)} />
      </Svg>
      <Eq x={300} y={400} size={68} items={[{ tex: T`3x=1+2x^2`, start: l(0, 0.45) }]} />
      <Eq x={300} y={520} size={68} items={[{ tex: T`2x^2-3x+1=0`, start: l(1, 0.5) }]} />
      <Eq x={300} y={640} size={68} items={[{ tex: T`(2x-1)(x-1)=0`, start: l(2, 0.25) }]} />
      <Box cx={1250} y={620} tex={T`x=\dfrac12`} start={l(2, 0.62)} w={260} h={130} size={56} />
      <Box cx={1560} y={620} tex={T`x=1`} start={l(2, 0.8)} w={200} h={130} size={56} />
    </>
  );
};

const Sol1Pick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(260, 140);
  const ghostX = 1770;
  const ring = pop(f, l(4, 0.65));
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-2} start={0} />
        <Tok g={g} evs={still(0)} />
        {f >= l(3, 0.35) && (
          <g opacity={ease(f, l(3, 0.35), 14)}>
            <line x1={gx(g, 5) + 120} x2={ghostX + 90} y1={g.y} y2={g.y} stroke="#c8cddb" strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
            <circle cx={ghostX} cy={g.y - 42} r={34} fill={C.violet} opacity={0.5} stroke="#fff" strokeWidth={6} />
          </g>
        )}
      </Svg>
      <Box cx={360} y={440} tex={T`x=\dfrac12`} start={0} w={260} h={130} size={56} ring={l(4, 0.65)} />
      <Box cx={680} y={440} tex={T`x=1`} start={0} w={200} h={130} size={56} />
      <Chip x={600} y={375} color={AMBER} start={l(0, 0.5)} size={36}>sure?</Chip>
      <Strike x1={600} y1={470} x2={760} y2={545} start={l(4, 0.4)} />
      <Eq x={900} y={470} size={64} items={[
        { tex: T`\dfrac23`, start: l(1, 0.5), color: RIGHT },
        { tex: T`-`, start: l(1, 0.65) },
        { tex: T`\dfrac13`, start: l(1, 0.7), color: AMBER },
        { tex: T`=`, start: l(2, 0.1) },
        { tex: T`\dfrac13`, start: l(2, 0.25), color: C.violet },
      ]} />
      <Txt x={900} y={630} size={44} color={C.ink} start={l(2, 0.4)}>step right per second, on average</Txt>
      <Chip x={900} y={730} color={C.violet} start={l(3, 0.1)} size={50}>300 s</Chip>
      <Txt x={ghostX - 240} y={g.y + 110} w={480} align="center" size={46} color={C.violet} start={l(3, 0.5)} style={{ lineHeight: 1.2 }}>
        on average<br />≈ +100
      </Txt>
      <Txt x={gx(g, 5) + 90} y={g.y - 70} size={52} color={C.muted} start={l(3, 0.35)}>…</Txt>
      {ring > 0 && <Txt x={240} y={620} w={640} size={46} color={C.green} start={l(4, 0.7)}>drifting away: x = 1 is out</Txt>}
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(240, 150);
  const win = l(2, 0.9);
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-2} start={0} />
        <Tok g={g} evs={still(0)} />
        <Brace g={g} a={0} b={-1} off={130} color={C.violet} down start={0} />
        <Brace g={g} a={-1} b={-2} off={130} color={C.blue} down start={0} />
      </Svg>
      <TexA x={gx(g, -0.5)} y={g.y + 146} w={140} align="center" start={l(0, 0.35)} tex={T`\dfrac12`} size={50} color={C.violet} />
      <TexA x={gx(g, -1.5)} y={g.y + 146} w={140} align="center" start={l(0, 0.6)} tex={T`\dfrac12`} size={50} color={C.blue} />
      <Eq x={460} y={518} size={58} items={[
        { tex: T`\dfrac12`, start: l(1, 0.3) },
        { tex: T`\times`, start: l(1, 0.45) },
        { tex: T`\dfrac12`, start: l(1, 0.5) },
        { tex: T`=`, start: l(1, 0.7) },
        { tex: T`\dfrac14`, start: l(1, 0.78), color: C.green },
      ]} />
      <ChoiceRow x={300} y={696} start={() => 0} win={win} />
      <Sequence from={win} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Abs x={1310} y={706} start={win} style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900 }}>B</Abs>
    </>
  );
};

// ---------- Solution 2 ----------
const SCORES: [number, string][] = [[-2, '4'], [-1, '2'], [0, '1'], [1, T`\dfrac12`], [2, T`\dfrac14`], [3, T`\dfrac18`]];
const Balance: React.FC<{ cx: number; cy: number; start: number; end?: number }> = ({ cx, cy, start, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0) return null;
  return (
    <g opacity={p}>
      <path d={`M ${cx} ${cy + 130} L ${cx - 40} ${cy + 150} H ${cx + 40} z`} fill={C.muted} />
      <line x1={cx} y1={cy - 10} x2={cx} y2={cy + 140} stroke={C.muted} strokeWidth={10} strokeLinecap="round" />
      <line x1={cx - 120} y1={cy - 10} x2={cx + 120} y2={cy - 10} stroke={C.violet} strokeWidth={12} strokeLinecap="round" />
      {[-120, 120].map((d) => (
        <g key={d}>
          <path d={`M ${cx + d} ${cy - 10} L ${cx + d - 40} ${cy + 60} H ${cx + d + 40} z`} fill="none" stroke={C.violet} strokeWidth={5} />
          <path d={`M ${cx + d - 56} ${cy + 60} H ${cx + d + 56} q 0 36 -56 36 q -56 0 -56 -36 z`} fill={C.violetSoft} stroke={C.violet} strokeWidth={6} />
        </g>
      ))}
    </g>
  );
};
const Sol2Score: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(350, 140, 900);
  const when = (k: number) => (k === 0 ? l(0, 0.5) : k > 0 ? l(1, 0.5 + (k - 1) * 0.15) : l(2, 0.4 + (-k - 1) * 0.3));
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-2} start={0} />
        <Tok g={g} evs={still(0)} />
        <Balance cx={1300} cy={610} start={l(3, 0.3)} end={l(4, 0.3)} />
      </Svg>
      <Txt x={330} y={112} size={40} color={C.muted} start={when(0)}>score</Txt>
      {SCORES.map(([k, v]) => (
        <Box key={k} cx={gx(g, k)} y={78} tex={v} start={when(k)} w={140} h={120} size={56} color={k === -2 ? C.red : undefined} />
      ))}
      <Abs x={300} y={475} start={l(1, 0.35)} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: RIGHT }}>step right →</div>
        <Tex tex={T`\div 2`} size={58} color={RIGHT} />
      </Abs>
      <Abs x={900} y={475} start={l(2, 0.1)} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: AMBER }}>← step left</div>
        <Tex tex={T`\times 2`} size={58} color={AMBER} />
      </Abs>
      <Txt x={1300 - 140} y={775} w={280} align="center" size={44} color={C.violet} start={l(3, 0.4)} end={l(4, 0.3)}>fair game</Txt>
      <Eq x={260} y={580} size={62} items={[
        { tex: T`\textcolor{#0cc281}{\dfrac23}\times\dfrac12=\dfrac13`, start: l(4, 0.35) },
      ]} />
      <Eq x={820} y={580} size={62} items={[
        { tex: T`+\;\textcolor{#f59f0a}{\dfrac13}\times2=\dfrac23`, start: l(5, 0.2) },
        { tex: T`\Rightarrow\;\text{total}=1`, start: l(5, 0.65), color: C.green },
      ]} />
      <Tick x={1800} y={660} start={l(5, 0.8)} r={32} />
    </>
  );
};

const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(330, 140);
  const per = 14;
  const tb = l(2, 0.15);
  const idx = Math.max(0, Math.min(5, Math.floor((f - tb) / per)));
  const scoresB = ['1', T`\dfrac12`, T`\dfrac14`, T`\dfrac18`, T`\dfrac1{16}`, T`\approx 0`];
  const { s: sB, lift } = tokenState(f, [{ f: 0, seq: [0] }, { f: tb, seq: [0, 1, 2, 3, 4, 5] }], per);
  const aO = 1 - ease(f, l(2, 0.05), 10);
  const bO = ease(f, l(2, 0.0), 10);
  return (
    <>
      <Txt x={960} y={20} w={1700} align="center" size={50} color={C.ink} start={l(0, 0.2)}>
        average end score = start score = <span style={{ color: C.green }}>1</span>
      </Txt>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-2} start={0} />
        <Tok g={g} evs={[{ f: 0, seq: [0] }, { f: l(1, 0.35), seq: [0, -1, -2] }]} o={f < l(1, 0.0) ? 0 : aO} />
        <Tok g={g} evs={[{ f: 0, seq: [0] }, { f: tb, seq: [0, 1, 2, 3, 4, 5] }]} per={per} o={bO * (f < l(2, 0.0) ? 0 : 1)} />
      </Svg>
      <Box cx={gx(g, -2)} y={95} tex="4" start={l(1, 0.45)} end={l(2, 0.05)} w={140} h={100} size={60} color={C.red} />
      {f >= l(2, 0.0) && (
        <div style={{ position: 'absolute', left: g.x0 + g.dx * sB - 80, top: g.y - 42 - lift - 190, width: 160, height: 110, borderRadius: 20, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: bO }}>
          <Tex tex={scoresB[idx]} size={56} />
        </div>
      )}
      <Eq x={260} y={440} size={64} items={[
        { tex: T`4\cdot P+0=1`, start: l(3, 0.3) },
        { tex: T`\Rightarrow\; P=\dfrac14`, start: l(3, 0.75), color: C.green },
      ]} />
      <Eq x={260} y={585} size={64} items={[
        { tex: T`2\cdot \textcolor{#7b61ff}{x}=1`, start: l(4, 0.4) },
        { tex: T`\Rightarrow\; \textcolor{#7b61ff}{x}=\dfrac12`, start: l(4, 0.7) },
      ]} />
      <Txt x={960} y={645} size={42} color={C.violet} start={l(4, 0.85)}>the same x as Solution 1</Txt>
      <Chip x={260} y={755} color={C.violet} start={l(5, 0.4)} size={42}>pick it when a fair score is easy to find</Chip>
    </>
  );
};

// ---------- Traps ----------
const TrapCard: React.FC<{ letter: string; tex: string; tag: string; start: number; end?: number; tagStart?: number; children?: React.ReactNode }> = ({ letter, tex, tag, start, end, tagStart, children }) => (
  <Card x={260} y={470} w={1400} start={start} end={end} outline={C.red}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <Tex tex={tex} size={66} />
    </div>
    <TagLine start={tagStart ?? start + 14}>{tag}</TagLine>
    {children}
  </Card>
);
const TagLine: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ marginTop: 12, fontSize: 48, fontWeight: 800, color: C.red, opacity: ease(f, start, 12) }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(330, 140);
  const hop = l(1, 0.25);
  const stepsO = ease(f, l(3, 0.0), 8) * (1 - ease(f, l(4, 0.0), 8));
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-2} start={l(1, 0.1)} />
        <Tok g={g} evs={[{ f: 0, seq: [0] }, { f: hop, seq: [0, 1, 0, -1, -2] }]} per={16} o={1 - ease(f, l(2, 0.0), 8)} />
        <Tok g={g} evs={still(0)} o={ease(f, l(3, 0.0), 8)} />
        <Brace g={g} a={0} b={-1} off={170} color={C.violet} start={l(4, 0.3)} end={l(5, 0.0)} />
      </Svg>
      <Steps g={g} rt={T`\dfrac23`} lt={T`\dfrac13`} sR={l(3, 0.1)} sL={l(3, 0.1)} hR={l(3, 0.45)} o={stepsO} hr={60} ld={30} />
      <TrapCard letter="A" tex={T`\dfrac13\times\dfrac13=\dfrac19`} tag="left, left right away" start={l(0, 0.45)} end={l(2, 0.0)} tagStart={l(0, 0.7)}>
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 800, opacity: ease(f, l(1, 0.05), 12) }}>
          {['R', 'L', 'L', 'L'].map((s, i) => (
            <div key={i} style={{ background: s === 'R' ? RIGHT : AMBER, color: '#fff', borderRadius: 14, width: 62, textAlign: 'center' }}>{s}</div>
          ))}
          <span style={{ color: C.ink }}>reaches −2, but this sum doesn't count it</span>
        </div>
      </TrapCard>
      <TrapCard letter="C" tex={T`\dfrac13`} tag="one left step ≠ the whole trip" start={l(2, 0.2)} end={l(3, 0.0)} />
      <TrapCard letter="D" tex={T`\dfrac23\times\dfrac23=\dfrac49`} tag="wrong direction" start={l(3, 0.3)} end={l(4, 0.0)} />
      <TrapCard letter="E" tex={T`\dfrac12`} tag="that is only −1: need two steps" start={l(4, 0.15)} end={l(5, 0.0)} />
      <Card x={260} y={470} w={1400} start={l(5, 0.3)} outline={C.red}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ borderRadius: 999, background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, padding: '10px 30px', flexShrink: 0 }}>root</div>
          <Tex tex={T`x=1\;\Rightarrow\;1^2=1`} size={66} />
        </div>
        <TagLine start={l(5, 0.6)}>sure thing? ignores the drift</TagLine>
      </Card>
    </>
  );
};

// ---------- Variant ----------
const VariantScene: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(590);
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-3} start={l(1, 0.5)} q />
        <Tok g={g} evs={still(0)} />
      </Svg>
      <Steps g={g} rt={T`\dfrac34`} lt={T`\dfrac14`} sR={l(0, 0.45)} sL={l(0, 0.7)} hr={60} />
      <Card x={960 - 520} y={90} w={1040} start={l(0, 0.1)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 800, justifyContent: 'center' }}>
          right <Tex tex={T`\dfrac34`} size={60} color={RIGHT} /> · left <Tex tex={T`\dfrac14`} size={60} color={AMBER} />
        </div>
      </Card>
      <Txt x={960} y={745} w={1500} align="center" size={56} color={C.red} start={l(1, 0.2)}>ever reaches −3 ?</Txt>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g: G = { x0: 560, dx: 140, y: 560, kmin: -3, kmax: 5 };
  return (
    <>
      <Card x={300} y={110} w={1100} start={0}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 800 }}>
          right <Tex tex={T`\dfrac34`} size={60} color={RIGHT} /> · left <Tex tex={T`\dfrac14`} size={60} color={AMBER} />
        </div>
        <div style={{ marginTop: 8, fontSize: 52, fontWeight: 800, color: C.red }}>ever reaches −3 ?</div>
      </Card>
      <Svg>
        <NumLine g={g} digits={46} />
        <Flag g={g} k={-3} start={0} q />
        <Tok g={g} evs={still(0)} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = mk(260, 140);
  const e3 = l(3, 0.0);
  const e4 = l(4, 0.0);
  const chips: [number, string][] = [[-1, '3'], [-2, '9'], [-3, '27']];
  return (
    <>
      <Svg>
        <NumLine g={g} />
        <Flag g={g} k={-3} start={0} />
        <Tok g={g} evs={still(0)} />
        <Brace g={g} a={0} b={-1} off={140} color={C.violet} down start={l(3, 0.2)} end={e4} />
        <Brace g={g} a={-1} b={-2} off={140} color={C.blue} down start={l(3, 0.3)} end={e4} />
        <Brace g={g} a={-2} b={-3} off={140} color={C.green} down start={l(3, 0.4)} end={e4} />
      </Svg>
      <Eq x={300} y={370} size={66} end={e3} items={[{ tex: T`y=\dfrac14+\dfrac34\,y^2`, start: l(0, 0.5) }]} />
      <Eq x={300} y={540} size={66} end={e3} items={[{ tex: T`3y^2-4y+1=0`, start: l(1, 0.5) }]} />
      <Eq x={300} y={680} size={66} end={e3} items={[{ tex: T`(3y-1)(y-1)=0`, start: l(2, 0.3) }]} />
      <Box cx={1180} y={665} tex={T`y=1`} start={l(2, 0.6)} end={e3} w={200} h={120} size={56} />
      <Strike x1={1110} y1={680} x2={1250} y2={770} start={l(2, 0.8)} end={e3} />
      <Txt x={1330} y={690} size={44} color={C.red} start={l(2, 0.85)} end={e3}>drift!</Txt>
      {[T`\dfrac13`, T`\dfrac13`, T`\dfrac13`].map((t, i) => (
        <TexA key={i} x={gx(g, -0.5 - i)} y={g.y + 158} w={140} align="center" start={l(3, 0.35 + i * 0.1)} end={e4} tex={t} size={56} color={[C.violet, C.blue, C.green][i]} />
      ))}
      <Eq x={300} y={590} size={68} end={e4} items={[{ tex: T`y=\dfrac13`, start: l(3, 0.3) }]} />
      <Eq x={800} y={590} size={68} end={e4} items={[{ tex: T`\left(\dfrac13\right)^3=\dfrac1{27}`, start: l(3, 0.6), color: C.green }]} />
      <Sequence from={l(3, 0.93)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {chips.map(([k, v], i) => (
        <Box key={k} cx={gx(g, k)} y={410} tex={v} start={l(4, 0.25 + i * 0.2)} w={130} h={100} size={56} color={C.red} />
      ))}
      <Txt x={110} y={445} size={40} color={C.muted} start={l(4, 0.2)}>score</Txt>
      <Eq x={420} y={570} size={68} items={[
        { tex: T`27\times\dfrac1{27}=1`, start: l(4, 0.7) },
      ]} />
      <Tick x={1060} y={660} start={l(4, 0.9)} r={34} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g: G = { x0: 960, dx: 170, y: 400, kmin: -3, kmax: 5 };
  return (
    <>
      <Card x={160} y={125} w={1600} start={l(0, 0.1)} outline={C.violet}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`\text{chance of ever going } k \text{ steps}=(\text{chance of one step})^{k}`} size={52} />
        </div>
      </Card>
      <Svg>
        <NumLine g={g} digits={46} />
        <Tok g={g} evs={still(0)} />
        <Brace g={g} a={0} b={-1} off={140} color={C.violet} down start={l(1, 0.15)} />
        <Brace g={g} a={-1} b={-2} off={140} color={C.blue} down start={l(1, 0.3)} />
      </Svg>
      <TexA x={gx(g, -0.5)} y={g.y + 156} w={140} align="center" start={l(1, 0.35)} tex={T`\dfrac12`} size={56} color={C.violet} />
      <TexA x={gx(g, -1.5)} y={g.y + 156} w={140} align="center" start={l(1, 0.5)} tex={T`\dfrac12`} size={56} color={C.blue} />
      <Eq x={1120} y={540} size={64} items={[
        { tex: T`\left(\dfrac12\right)^2=\dfrac14`, start: l(1, 0.65) },
      ]} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': Sol1Split,
  'sol1-eq': Sol1Eq,
  'sol1-solve': Sol1Solve,
  'sol1-pick': Sol1Pick,
  'sol1-answer': Sol1Answer,
  'sol2-score': Sol2Score,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Two Steps Left?", number line -3..3, token on 0, thick right arrow 2/3, thin left arrow 1/3, red flag on -2 with "?". No answer.
export const Thumb: React.FC = () => {
  const X = (k: number) => 340 + 100 * k;
  const Y = 440;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Two', 'Steps', <span style={{ color: C.red }}>Left?</span>]}>
      <svg width={680} height={640} viewBox="0 0 680 640">
        <defs>
          <marker id="th-green" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={RIGHT} /></marker>
          <marker id="th-amber" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={AMBER} /></marker>
        </defs>
        <line x1={X(-3) - 40} x2={X(3) + 40} y1={Y} y2={Y} stroke="#c8cddb" strokeWidth={10} strokeLinecap="round" />
        {range(7).map((i) => {
          const k = i - 3;
          return (
            <g key={k}>
              <line x1={X(k)} x2={X(k)} y1={Y - 14} y2={Y + 14} stroke="#9aa1b0" strokeWidth={7} />
              <text x={X(k)} y={Y + 84} fontSize={56} fontWeight={900} textAnchor="middle" fill={C.ink}>{minus(k)}</text>
            </g>
          );
        })}
        <circle cx={X(-2)} cy={Y} r={18} fill={C.red} />
        <line x1={X(-2)} y1={Y} x2={X(-2)} y2={Y - 190} stroke={C.red} strokeWidth={11} strokeLinecap="round" />
        <polygon points={`${X(-2)},${Y - 190} ${X(-2) + 100},${Y - 158} ${X(-2)},${Y - 126}`} fill={C.red} />
        <text x={X(-2) + 40} y={Y - 148} fontSize={50} fontWeight={900} fill="#fff" textAnchor="middle">?</text>
        <line x1={X(0) - 4} y1={Y - 130} x2={X(1) - 26} y2={Y - 130} stroke={RIGHT} strokeWidth={26} strokeLinecap="round" />
        <polygon points={`${X(1) - 40},${Y - 168} ${X(1) + 24},${Y - 130} ${X(1) - 40},${Y - 92}`} fill={RIGHT} />
        <line x1={X(0) - 30} y1={Y - 130} x2={X(-1) + 24} y2={Y - 130} stroke={AMBER} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${X(-1) + 36},${Y - 148} ${X(-1) - 4},${Y - 130} ${X(-1) + 36},${Y - 112}`} fill={AMBER} />
        <text x={X(0.5) + 20} y={Y - 190} fontSize={68} fontWeight={900} textAnchor="middle" fill={RIGHT}>2/3</text>
        <text x={X(-0.5) + 10} y={Y - 160} fontSize={52} fontWeight={900} textAnchor="middle" fill={AMBER}>1/3</text>
        <circle cx={X(0)} cy={Y - 46} r={42} fill={C.violet} stroke="#fff" strokeWidth={8} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
