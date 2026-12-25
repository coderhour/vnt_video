import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-one-to-eight-ring';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet;
const GRN = '#0cc281';
const OK = C.green;
const RED = C.red;
const GREY = C.muted;
const AMB = C.amber;

// ---------- the ring figure (brief.md: center (470,440), R = 250, circles r 46, digits 56 px) ----------
const CX = 470, CY = 440, RR = 250;
const rad = (d: number) => (d * Math.PI) / 180;
const pol = (ang: number, r: number, cx = CX, cy = CY): Pt => [cx + r * Math.sin(rad(ang)), cy - r * Math.cos(rad(ang))];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ekey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

type It = { k: number; ang: number; rad?: number; o?: number; pf?: number; col?: string; r?: number; glow?: number; txt?: string; dx?: number };
type Ed = { a: number; b: number; o?: number; color?: string; w?: number; dash?: string; ov?: number; label?: string; lc?: string; lo?: number; ls?: number };

const mk = (nums: number[], r?: (k: number) => number): It[] => nums.map((k, i) => ({ k, ang: (360 * i) / nums.length, r: r ? r(k) : undefined }));
const poly = (nums: number[]): Ed[] => nums.map((k, i) => ({ a: k, b: nums[(i + 1) % nums.length] }));
const ebl = (n: number, ps = (i: number) => i): Ed[] => range(n).map((i) => ({ a: ps(i), b: ps((i + 1) % n) }));
const prodOf = (ring: number[]) => ring.map((k, i) => k * ring[(i + 1) % ring.length]);
const RING8 = [8, 7, 5, 3, 1, 2, 4, 6];
const PLAIN = [1, 2, 3, 4, 5, 6, 7, 8];

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; scale?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, scale = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round" transform={`translate(${p[0]} ${p[1]}) scale(${scale}) translate(${-p[0]} ${-p[1]})`}>
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 200} y={p[1] - 60} width={400} height={120} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 44, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 20;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** The ring: numbers (items, angle in degrees clockwise from the top) + straight edges between them + product/gap labels on the edges. */
const RingFig: React.FC<{ items: It[]; edges: Ed[]; o?: number; R?: number; cx?: number; cy?: number; sw?: number; mid?: React.ReactNode }> = ({ items, edges, o = 1, R = RR, cx = CX, cy = CY, sw = 8, mid }) => {
  if (o <= 0) return null;
  const by = new Map(items.map((it) => [it.k, it]));
  const P = (it: It) => pol(it.ang, it.rad ?? R, cx, cy);
  const sc = R / RR;
  return (
    <g opacity={o}>
      {edges.map((e, i) => {
        const a = by.get(e.a), b = by.get(e.b);
        if (!a || !b || (e.o ?? 1) <= 0 || (a.o ?? 1) <= 0 || (b.o ?? 1) <= 0) return null;
        const pa = P(a), pb = P(b);
        return (
          <g key={i}>
            <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={e.color ?? C.ink} strokeWidth={e.w ?? sw} strokeLinecap="round" strokeDasharray={e.dash} opacity={e.o ?? 1} />
            {(e.ov ?? 0) > 0 && <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={GRN} strokeWidth={(e.w ?? sw) + 2} strokeLinecap="round" opacity={(e.o ?? 1) * (e.ov ?? 0)} />}
          </g>
        );
      })}
      {items.map((it) => {
        if ((it.o ?? 1) <= 0) return null;
        const p = P(it);
        const r = (it.r ?? 46) * sc;
        const pf = it.pf ?? 0;
        return (
          <g key={it.k} opacity={it.o ?? 1} transform={it.dx ? `translate(${it.dx} 0)` : undefined}>
            {(it.glow ?? 0) > 0 && <circle cx={p[0]} cy={p[1]} r={r + 10} fill="none" stroke={it.col ?? AMB} strokeWidth={14} opacity={it.glow} />}
            <circle cx={p[0]} cy={p[1]} r={r} fill="#fff" stroke={it.col ?? C.ink} strokeWidth={6} />
            {pf > 0 && <circle cx={p[0]} cy={p[1]} r={r} fill={PUR} stroke={PUR} strokeWidth={6} opacity={pf} />}
            {it.txt !== '' && (
              <text x={p[0]} y={p[1] + 3} fill={pf > 0.5 ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={56 * (r / (46 * sc)) * sc} textAnchor="middle" dominantBaseline="central">
                {it.txt ?? it.k}
              </text>
            )}
          </g>
        );
      })}
      {edges.map((e, i) => {
        const a = by.get(e.a), b = by.get(e.b);
        if (!a || !b || e.label === undefined || (e.lo ?? 1) <= 0) return null;
        let d = (((b.ang - a.ang) % 360) + 360) % 360;
        let s = a.ang;
        if (d > 180) { d = 360 - d; s = b.ang; }
        const p = pol(s + d / 2, R * Math.cos(rad(d / 2)) + 62 * sc, cx, cy);
        return <Lbl key={i} p={p} text={e.label} color={e.lc ?? C.ink} size={e.ls ?? 48} o={e.lo ?? 1} />;
      })}
      {mid}
    </g>
  );
};

/** Growing ring: stages[0] is the starting ring (t = 0); each later stage inserts one newcomer.
 *  t = frame the slide starts (the newcomer drops in), h = hover starts, b = the old edge breaks. */
type Stage_ = { ring: number[]; t: number; h?: number; b?: number };
const grow = (f: number, stages: Stage_[], opt: { slide?: number; hov?: number; keep?: boolean; r?: (k: number) => number } = {}) => {
  const slide = opt.slide ?? 16, hov = opt.hov ?? RR + 90;
  const angOf = (j: number, k: number) => (360 * stages[j].ring.indexOf(k)) / stages[j].ring.length;
  const e = (j: number) => ease(f, stages[j].t, slide);
  const born = new Map<number, number>();
  stages.forEach((s, j) => s.ring.forEach((k) => { if (!born.has(k)) born.set(k, j); }));
  const items: It[] = [];
  const hoverAng = (j: number, k: number) => {
    const ring = stages[j].ring, n = ring.length, m = ring.indexOf(k);
    const ap = angOf(j - 1, ring[(m - 1 + n) % n]);
    let an = angOf(j - 1, ring[(m + 1) % n]);
    if (an < ap) an += 360;
    return (ap + an) / 2;
  };
  born.forEach((j, k) => {
    let ang = j === 0 ? angOf(0, k) : hoverAng(j, k);
    let rr: number | undefined;
    let o = 1, pf = 0;
    if (j > 0) {
      rr = lerp(hov, RR, e(j));
      const h = stages[j].h ?? stages[j].t - 24;
      o = ease(f, h, 10);
      pf = 1 - ease(f, stages[j].t + slide + 30, 16);
    }
    for (let s = Math.max(j, 1); s < stages.length; s++) ang = lerp(ang, angOf(s, k), e(s));
    items.push({ k, ang, rad: rr, o, pf, r: opt.r ? opt.r(k) : undefined });
  });
  let cur = 0;
  stages.forEach((s, j) => { if (j > 0 && f >= s.t) cur = j; });
  const ring = stages[cur].ring, n = ring.length;
  const edges: Ed[] = [];
  const nextB = cur + 1 < stages.length ? stages[cur + 1] : undefined;
  const nextPair = nextB ? (() => { const m = nextB.ring.findIndex((k) => !stages[cur].ring.includes(k)); return ekey(nextB.ring[(m - 1 + nextB.ring.length) % nextB.ring.length], nextB.ring[(m + 1) % nextB.ring.length]); })() : '';
  ring.forEach((k, i) => {
    const b = ring[(i + 1) % n];
    const ed: Ed = { a: k, b };
    if (cur > 0 && (k === stages[cur].ring.find((x) => !stages[cur - 1].ring.includes(x)) || b === stages[cur].ring.find((x) => !stages[cur - 1].ring.includes(x)))) {
      ed.o = ease(f, stages[cur].t + slide - 2, 8);
      ed.ov = opt.keep ? 1 : 1 - ease(f, stages[cur].t + slide + 40, 20);
      if (opt.keep) ed.color = GRN;
    }
    if (nextB && ekey(k, b) === nextPair) ed.o = 1 - ease(f, nextB.b ?? nextB.t, 8);
    edges.push(ed);
  });
  if (cur > 0) {
    const s = stages[cur];
    const m = s.ring.findIndex((k) => !stages[cur - 1].ring.includes(k));
    const a = s.ring[(m - 1 + n) % n], b = s.ring[(m + 1) % n];
    const o = 1 - ease(f, s.b ?? s.t, 8);
    if (o > 0) edges.push({ a, b, o });
  }
  return { items, edges, cur, ring };
};

/** Put labels (keyed by "a-b") on edges. */
const labelled = (edges: Ed[], map: Record<string, { text: string; lo: number; lc?: string }>): Ed[] =>
  edges.map((e) => {
    const m = map[ekey(e.a, e.b)];
    return m ? { ...e, label: m.text, lo: m.lo, lc: m.lc } : e;
  });

/** 1 outside [t0, t1], so labels vanish while numbers move and come back after. */
const hideWhile = (f: number, t0: number, t1: number) => 1 - ease(f, t0, 6) + ease(f, t1, 8);

/** The running total in the ring's middle. seq = [[frame, text, color?]]. */
const Mid: React.FC<{ f: number; seq: [number, string, string?][]; size?: number; o?: number }> = ({ f, seq, size = 80, o = 1 }) => {
  let cur: [number, string, string?] | undefined;
  seq.forEach((s) => { if (f >= s[0]) cur = s; });
  if (!cur) return null;
  const sc = 1 + 0.18 * (1 - ease(f, cur[0], 8));
  return <Lbl p={[CX, CY]} text={cur[1]} color={cur[2] ?? C.ink} size={size} o={o * ease(f, cur[0], 5)} scale={sc} />;
};

// ---------- html helpers ----------
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const T = (s: string, size = 52) => <Tex tex={s} size={size} />;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 980, y, w = 880, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const StrikeChip: React.FC<{ x: number; y: number; start: number; strike: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, start, strike, children, size = 90, color = RED }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${color}`, background: C.card, color, borderRadius: 28, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s }}>
      {children}
      <div style={{ position: 'absolute', left: -10, top: '50%', height: 10, width: `calc(${p * 100}% + 20px)`, marginTop: -5, background: color, borderRadius: 5, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['176', '189', '190', '191', '192'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; hi?: number; hs?: number; size?: number }> = ({ x, y, start, hi, hs = 0, size = 44 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 130 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const NChips: React.FC<{ nums: number[]; x: number; y: number; start: (i: number) => number }> = ({ nums, x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((k, i) => (
        <div key={k} style={{ position: 'absolute', left: x + i * 90, top: y, width: 76, height: 76, borderRadius: '50%', background: C.card, border: `5px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, ...fadeUp(f, start(i), 10) }}>
          {k}
        </div>
      ))}
    </>
  );
};

const emptyItems = (n: number): It[] => range(n).map((i) => ({ k: 100 + i, ang: (360 * i) / n, txt: '' }));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pr = prodOf(PLAIN);
  const shake = win(f, c(1, 0.1), c(1, 0.5));
  const red = ease(f, c(1, 0.15), 6);
  const dx = shake * 12 * Math.sin(f * 1.4);
  const edges = poly(PLAIN).map((e, i) => ({ ...e, label: String(pr[i]), lo: ease(f, c(0, 0.08 + 0.075 * i), 8) }));
  return (
    <>
      <StrikeChip x={1010} y={380} start={c(1, 0.2)} strike={c(1, 0.5)}>biggest?</StrikeChip>
      <Stage>
        <RingFig items={mk(PLAIN)} edges={edges} />
        <g transform={`translate(${dx} 0)`}>
          <Mid f={f} seq={[[c(0, 0.78), '176', C.ink]]} />
          <Lbl p={[CX, CY]} text="176" color={RED} size={80} o={red} />
        </g>
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const edges = poly(range(8).map((i) => 100 + i)).map((e, i) => {
    const g = win(f, c(1, 0.08 + 0.1 * i), c(1, 0.08 + 0.1 * i + 0.1));
    return { ...e, color: g > 0.05 ? PUR : C.ink, w: 8 + 10 * g };
  });
  return (
    <>
      <Card x={980} y={130} start={4} size={42}>
        The numbers {T('1,2,\\dots,8', 46)} are placed around a circle <Mark on={c(0, 0.5)}>in some order</Mark>. What is <Mark on={c(2, 0.1)}>the largest possible value</Mark> of the <Mark on={c(1, 0.2)}>sum of the products of neighboring numbers</Mark> (eight products in all)?
      </Card>
      <NChips nums={PLAIN} x={990} y={520} start={(i) => c(0, 0.55 + 0.04 * i)} />
      <ChoiceRow x={980} y={650} start={c(3, 0.02)} />
      <Stage>
        <RingFig items={emptyItems(8)} edges={edges} mid={<Lbl p={[CX, CY]} text="?" color={PUR} size={90} o={ease(f, c(0, 0.5), 10)} />} />
        <Lbl p={[CX, 790]} text="largest sum = ?" color={PUR} size={60} o={ease(f, c(2, 0.15), 10)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g1 = win(f, c(1, 0.12), c(1, 0.5));
  const g2 = win(f, c(1, 0.5), c(1, 0.98));
  const items = mk(PLAIN).map((it) => (it.k === 3 ? { ...it, glow: g1, col: PUR } : it));
  const edges = poly(PLAIN).map((e, i) => (i === 1 || i === 2 ? { ...e, color: g1 > 0.05 ? PUR : C.ink, w: 8 + 8 * g1 } : i === 7 ? { ...e, color: g2 > 0.05 ? PUR : C.ink, w: 8 + 10 * g2 } : e));
  return (
    <>
      <div style={{ position: 'absolute', left: 1000, top: 190, fontSize: 96, fontWeight: 900, color: PUR, ...fadeUp(f, c(1, 0.62)) }}>8 products</div>
      <Chip x={1000} y={420} start={c(2, 0.15)} color={PUR} size={56}>biggest total</Chip>
      <Chip x={1000} y={540} start={c(2, 0.5)} color={GRN} size={56}>why nothing beats it</Chip>
      <Stage>
        <RingFig items={items} edges={edges} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 980, top: 120, width: 880, textAlign: 'center', fontSize: 42, fontWeight: 800, ...fadeUp(f, 6) }}>
        8 neighbor products: largest sum?
      </div>
      <ChoiceRow x={980} y={200} start={10} />
      <Countdown scene={scene} seconds={5} x={1420} y={580} tick={TICK} />
      <Stage>
        <RingFig items={emptyItems(8)} edges={poly(range(8).map((i) => 100 + i))} mid={<Lbl p={[CX, CY]} text="?" color={PUR} size={90} />} />
      </Stage>
    </>
  );
};

const EX = [4, 1, 7, 3, 8, 2, 5, 6];
const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // example ring loses 1..5 in turn and closes up each time
  const tk = (k: number) => c(1, 0.12 + 0.15 * (k - 1));
  const slide = 14;
  const exItems: It[] = EX.map((k, i) => {
    const alive = (s: number) => EX.filter((x) => x > 5 || x > s || x === 0);
    let ang = (360 * i) / 8;
    for (let s = 1; s <= 5; s++) {
      const rem = EX.filter((x) => x > s);
      const idx = rem.indexOf(k);
      if (idx >= 0) ang = lerp(ang, (360 * idx) / rem.length, ease(f, tk(s) + 8, slide));
    }
    void alive;
    return { k, ang, o: k <= 5 ? 1 - ease(f, tk(k), 10) : 1 };
  });
  const remNow = EX.filter((x) => x > 5 || f < tk(x) + 5);
  const aOut = 1 - ease(f, c(2, 0.04), 10);
  const bIn = ease(f, c(2, 0.1), 10);
  const tri = [8, 7, 6];
  const lab = (i: number) => ease(f, c(3, 0.08 + 0.12 * i), 8);
  const triEdges = labelled(poly(tri), { '7-8': { text: '56', lo: lab(0) }, '6-7': { text: '42', lo: lab(1) }, '6-8': { text: '48', lo: lab(2) } });
  return (
    <>
      <Chip x={1000} y={150} start={c(0, 0.2)} color={PUR} size={52}>Grow the ring: big → small</Chip>
      {[1, 2, 3, 4, 5].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 1000 + (k - 1) * 100, top: 300, width: 76, height: 76, borderRadius: '50%', border: `5px solid ${GREY}`, color: GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, ...fadeUp(f, tk(k) + 4, 10) }}>
          {k}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1000, top: 394, fontSize: 40, fontWeight: 800, color: GREY, ...fadeUp(f, tk(1) + 8, 10) }}>taken out one by one</div>
      <Eq x={1000} y={470} start={c(3, 0.4)} size={60} tex={'56+42+48=146'} />
      <Stage>
        <RingFig o={aOut} items={exItems} edges={poly(remNow)} />
        <RingFig o={bIn} items={mk(tri)} edges={triEdges} mid={<Lbl p={[CX, CY]} text="146" size={64} o={ease(f, c(3, 0.5), 8)} />} />
      </Stage>
    </>
  );
};

const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tl = c(2, 0.05);
  const g = grow(f, [{ ring: [8, 7, 6], t: 0 }, { ring: [8, 7, 5, 6], t: tl, h: c(0, 0.45), b: c(1, 0.12) }], { keep: true, hov: RR + 90 });
  const items = g.items.map((it) => (it.k === 5 ? { ...it, pf: 1 } : it));
  const lo = (t: number) => hideWhile(f, tl - 4, tl + 24) * t;
  const lastLo = ease(f, tl + 26, 8);
  const edges = labelled(g.edges, {
    '7-8': { text: '56', lo: lo(1) },
    '6-8': { text: '48', lo: lo(1) },
    '6-7': { text: '42', lo: (1 - ease(f, c(2, 0.0), 8)) * (1 - ease(f, tl - 4, 6)), lc: GREY },
    '5-7': { text: '35', lo: lastLo, lc: GRN },
    '5-6': { text: '30', lo: lastLo, lc: GRN },
  });
  const rowS = 56;
  return (
    <>
      <Eq y={140} start={c(1, 0.45)} size={rowS} color={GREY} tex={'\\text{lose } 7\\times6=42'} />
      <Eq y={220} start={c(2, 0.55)} size={rowS} color={GRN} tex={'\\text{gain } 7\\times5+5\\times6'} />
      <Eq y={295} start={c(2, 0.8)} size={rowS} color={GRN} tex={'=35+30=65'} />
      <Eq y={390} start={c(3, 0.2)} size={64} color={PUR} tex={'65-42=+23'} />
      <Eq y={520} start={c(4, 0.1)} size={52} tex={'\\text{7 and 6: } +23\\ \\checkmark'} color={GRN} />
      <Eq y={600} start={c(4, 0.45)} size={52} tex={'\\text{8 and 6: } 40+30-48=+22'} />
      <Eq y={680} start={c(4, 0.7)} size={52} tex={'\\text{8 and 7: } 40+35-56=+19'} />
      <Stage>
        <RingFig items={items} edges={edges} mid={<>
          <Lbl p={[CX, CY]} text="146" size={g.cur === 0 ? 64 : 80} o={(1 - ease(f, c(1, 0.5), 8)) * ease(f, 0, 6)} />
          <Lbl p={[CX, CY]} text="?" size={80} color={PUR} o={ease(f, c(1, 0.5), 8)} />
        </>} />
      </Stage>
    </>
  );
};

// the rectangle picture
const RX = 200, RY = 260, U = 80;
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ringO = 1 - ease(f, c(1, -0.1), 12);
  const nb = win(f, c(0, 0.1), c(1, -0.1));
  const draw = ease(f, c(1, 0.08), 30);
  const per = 2 * (7 * U + 6 * U);
  const bot = ease(f, c(1, 0.45), 18), lef = ease(f, c(1, 0.75), 18);
  const corner = win(f, c(2, 0.08), c(2, 0.4)) + 0.4 * ease(f, c(2, 0.4), 6);
  const ov = win(f, c(2, 0.45), c(2, 0.9));
  const lostO = ease(f, c(1, 0.25), 10) * (1 - ease(f, c(1, 0.45), 8));
  const g = grow(0, [{ ring: [8, 7, 5, 6], t: -100 }]);
  void g;
  const ring = mk([8, 7, 5, 6]).map((it) => (it.k === 7 || it.k === 6 ? { ...it, glow: nb, col: PUR } : it));
  return (
    <>
      <Chip x={1000} y={150} start={c(0, 0.15)} color={GRN} size={48}>+23 ✓ (7 and 6)</Chip>
      <Chip x={1490} y={150} start={c(0, 0.45)} color={GREY} size={48}>+22</Chip>
      <Chip x={1660} y={150} start={c(0, 0.65)} color={GREY} size={48}>+19</Chip>
      <Eq x={1080} y={260} start={c(3, 0.15)} size={52} tex={'\\text{change}=5\\times5-2\\times1'} />
      <Eq x={1080} y={350} start={c(3, 0.6)} size={60} color={GRN} tex={'=25-2=23'} />
      <Eq x={1040} y={625} start={c(5, 0.6)} size={52} tex={'\\text{smallest corner}=2\\times1=2'} />
      <Card x={1000} y={705} w={860} start={c(6, 0.3)} border={GRN} size={48}>
        <div style={{ whiteSpace: 'nowrap' }}>{T('\\text{best change}=\\text{newcomer}^2-2', 50)}</div>
      </Card>
      <Stage>
        <RingFig o={ringO} items={ring} edges={poly([8, 7, 5, 6])} />
        {/* grid */}
        <g opacity={ease(f, c(1, 0.05), 12)}>
          {range(8).map((i) => <line key={`v${i}`} x1={RX + i * U} y1={RY} x2={RX + i * U} y2={RY + 6 * U} stroke={C.line} strokeWidth={3} />)}
          {range(7).map((i) => <line key={`h${i}`} x1={RX} y1={RY + i * U} x2={RX + 7 * U} y2={RY + i * U} stroke={C.line} strokeWidth={3} />)}
        </g>
        {/* strips */}
        <rect x={RX} y={RY + U} width={7 * U} height={5 * U} fill={GRN} opacity={0.4 * bot} />
        <rect x={RX} y={RY} width={5 * U} height={6 * U} fill={PUR} opacity={0.4 * lef} />
        {/* the uncovered corner and the doubly covered square */}
        <rect x={RX + 5 * U} y={RY} width={2 * U} height={U} fill={AMB} opacity={corner * 0.8} />
        <rect x={RX} y={RY + U} width={5 * U} height={5 * U} fill="none" stroke={AMB} strokeWidth={10} opacity={ov} />
        <rect x={RX} y={RY} width={7 * U} height={6 * U} fill="none" stroke={C.ink} strokeWidth={8} strokeDasharray={per} strokeDashoffset={per * (1 - draw)} />
        <Lbl p={[RX + 3.5 * U, RY + 6 * U + 40]} text="7" size={52} o={ease(f, c(1, 0.1), 10)} />
        <Lbl p={[RX - 45, RY + 3 * U]} text="6" size={52} o={ease(f, c(1, 0.1), 10)} />
        <Lbl p={[RX + 3.5 * U, RY + 3 * U]} text="7 × 6 lost" color={C.ink} size={64} o={lostO} />
        <Tag p={[RX + 8.9 * U, RY + 5.2 * U]} text="7 × 5" bg={GRN} o={bot} />
        <Tag p={[RX + 1.6 * U, RY - 1.1 * U]} text="5 × 6" bg={PUR} o={lef} />
        <Lbl p={[RX + 2.5 * U, RY + 3.6 * U]} text="covered twice" color={C.ink} size={52} o={ov} />
        <TexL p={[RX + 6 * U, RY - 0.65 * U]} tex={'2'} o={ease(f, c(4, 0.2), 10)} />
        <TexL p={[RX + 7 * U + 1.95 * U, RY + 0.5 * U]} tex={'1'} o={ease(f, c(4, 0.55), 10)} />
        {/* number line (line 6) */}
        <g opacity={ease(f, c(5, 0.05), 10)}>
          <line x1={1040} y1={495} x2={1800} y2={495} stroke={C.ink} strokeWidth={6} />
          {[5, 6, 7, 8].map((k, i) => {
            const x = 1060 + i * 230;
            const gl = k === 6 || k === 7 ? win(f, c(5, 0.3 + 0.2 * (k - 6)), c(5, 0.98)) : 0;
            return (
              <g key={k}>
                {gl > 0 && <circle cx={x} cy={495} r={50} fill="none" stroke={AMB} strokeWidth={10} opacity={gl} />}
                <circle cx={x} cy={495} r={38} fill={k === 5 ? PUR : '#fff'} stroke={k === 5 ? PUR : C.ink} strokeWidth={5} />
                <text x={x} y={497} fill={k === 5 ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{k}</text>
                {k > 5 && <Lbl p={[x, 580]} text={`${k - 5} away`} size={44} color={GREY} o={ease(f, c(5, 0.15 + 0.12 * (k - 5)), 10)} />}
              </g>
            );
          })}
        </g>
      </Stage>
    </>
  );
};

const FILL_ROWS: [string, string][] = [
  ['\\text{start: } 146', ''],
  ['\\text{5: }25-2=+23\\to169', ''],
  ['\\text{4: }16-2=+14\\to183', ''],
  ['\\text{3: }9-2=+7\\to190', ''],
  ['\\text{2: }4-2=+2\\to192', ''],
  ['\\text{1: }1-2=-1', RED],
];
const Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const SL = 16;
  const stages: Stage_[] = [
    { ring: [8, 7, 5, 6], t: 0 },
    { ring: [8, 7, 5, 4, 6], t: c(1, 0.08), h: c(0, 0.3) },
    { ring: [8, 7, 5, 3, 4, 6], t: c(3, 0.1), h: c(2, 0.55) },
    { ring: [8, 7, 5, 3, 2, 4, 6], t: c(4, 0.1), h: c(3, 0.75) },
    { ring: RING8, t: c(5, 0.12), h: c(4, 0.75) },
  ];
  const g = grow(f, stages, { slide: SL });
  const pr = ['8-7', '5-7', '3-5', '1-3', '1-2', '2-4', '4-6', '6-8'];
  const vals = [56, 35, 15, 3, 2, 8, 24, 48];
  const labs: Record<string, { text: string; lo: number; lc?: string }> = {};
  pr.forEach((k, i) => { labs[k] = { text: String(vals[i]), lo: ease(f, c(6, 0.1 + 0.07 * i), 8) }; });
  const fl = (a: number) => win(f, a, a + 22);
  const items = g.items.map((it) => {
    const pairG = it.k === 5 || it.k === 6 ? fl(c(2, 0.1)) : it.k === 4 ? fl(c(2, 0.4)) : 0;
    const pairG2 = it.k === 5 ? fl(c(2, 0.4)) : 0;
    return { ...it, glow: Math.max(pairG, pairG2), col: pairG + pairG2 > 0 ? PUR : undefined };
  });
  const nextG = win(f, c(2, 0.62), c(2, 0.98));
  const edges = labelled(g.edges, labs).map((e) => (ekey(e.a, e.b) === '4-5' && g.cur === 1 ? { ...e, color: nextG > 0.05 ? AMB : C.ink, w: 8 + 10 * nextG } : e));
  const rowAt = [c(0, 0.15), c(0, 0.2), c(1, 0.5), c(3, 0.6), c(4, 0.6), c(5, 0.5)];
  return (
    <>
      {FILL_ROWS.map(([tex, col], i) => (
        <Eq key={i} y={140 + 70 * i} start={rowAt[i]} size={52} color={col || C.ink} tex={tex} />
      ))}
      <Eq y={600} start={c(6, 0.5)} size={52} tex={'56+35+15+3+2'} />
      <Eq y={675} start={c(6, 0.6)} size={52} tex={'{}+8+24+48=191'} />
      <Badge x={1730} y={640} value="D" start={c(6, 0.62)} />
      <Chime start={c(6, 0.93)} />
      <Stage>
        <RingFig items={items} edges={edges} mid={<Mid f={f} seq={[[0, '?', PUR], [c(0, 0.1), '169'], [c(1, 0.5), '183'], [c(3, 0.6), '190'], [c(4, 0.6), '192'], [c(6, 0.05), '191', GRN]]} />} />
      </Stage>
    </>
  );
};

const Pair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A: Pt = [240, 500], B: Pt = [700, 500];
  const items: It[] = [{ k: 8, ang: 0 }, { k: 6, ang: 0 }];
  void items;
  const dot = (p: Pt, k: number, big = 74) => (
    <g>
      <circle cx={p[0]} cy={p[1]} r={big} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <text x={p[0]} y={p[1] + 3} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={84} textAnchor="middle" dominantBaseline="central">{k}</text>
    </g>
  );
  const by = 400;
  const bo = ease(f, c(0, 0.3), 12);
  const g2 = ease(f, c(2, 0.1), 10);
  const out = c(3, 0.0);
  return (
    <>
      <Eq y={150} start={c(1, 0.12)} tex={'8^2=64'} out={out} />
      <Eq y={235} start={c(1, 0.35)} tex={'6^2=36'} out={out} />
      <Eq y={320} start={c(1, 0.65)} tex={'(64+36)\\div2=50'} color={PUR} out={out} />
      <Eq y={430} start={c(2, 0.12)} tex={'\\text{gap}=2'} out={out} />
      <Eq y={515} start={c(2, 0.4)} tex={'2^2\\div2=2'} out={out} />
      <Eq y={600} start={c(2, 0.68)} tex={'50-2=48=8\\times6\\ \\checkmark'} color={GRN} out={out} />
      <Eq y={200} start={c(3, 0.2)} size={60} tex={'(a-b)^2=a^2+b^2-2ab'} />
      <Eq y={360} start={c(3, 0.6)} size={60} color={PUR} tex={'ab=\\dfrac{a^2+b^2}{2}-\\dfrac{(a-b)^2}{2}'} />
      <Stage>
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={C.ink} strokeWidth={8} />
        {dot(A, 8)}
        {dot(B, 6)}
        <g opacity={bo}>
          <path d={`M ${A[0] + 20} ${by} L ${A[0] + 20} ${by - 22} L ${B[0] - 20} ${by - 22} L ${B[0] - 20} ${by}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <Lbl p={[(A[0] + B[0]) / 2, by - 66]} text="gap" size={56} color={AMB} />
        </g>
        <Lbl p={[(A[0] + B[0]) / 2, 600]} text="8 × 6 = ?" size={56} color={GREY} o={ease(f, c(1, 0.0), 10) * (1 - g2)} />
        <Lbl p={[A[0], 640]} text="64" size={56} color={PUR} o={ease(f, c(1, 0.12), 10)} />
        <Lbl p={[B[0], 640]} text="36" size={56} color={PUR} o={ease(f, c(1, 0.35), 10)} />
      </Stage>
    </>
  );
};

const Ring2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gone = c(4, 0.0);
  const wl = win(f, c(0, 0.15), c(0, 0.9));
  const items = mk(RING8).map((it) => (it.k === 5 ? { ...it, glow: wl, col: PUR } : it));
  const pv = prodOf(RING8);
  const gaps = RING8.map((k, i) => Math.abs(k - RING8[(i + 1) % 8]));
  const lo = (1 - ease(f, c(4, 0.45), 8));
  const edges: Ed[] = poly(RING8).map((e, i) => ({
    ...e,
    label: f < c(4, 0.55) ? String(pv[i]) : String(gaps[i]),
    lo: f < c(4, 0.55) ? 0.9 * lo : ease(f, c(4, 0.6 + 0.04 * i), 8),
    lc: f < c(4, 0.55) ? GREY : AMB,
  }));
  // staircase walk (line 4)
  const stops = [1, 3, 5, 7, 8, 6, 4, 2, 1];
  const SX = (i: number) => 1010 + i * 100, SY = (v: number) => 822 - 24 * v;
  const w0 = c(3, 0.15), w1 = c(3, 0.8);
  const wp = ease(f, w0, w1 - w0) * 8;
  const seg = Math.min(7, Math.floor(wp));
  const fr = wp - seg;
  const dotP: Pt = [lerp(SX(seg), SX(seg + 1), fr), lerp(SY(stops[seg]), SY(stops[seg + 1]), fr)];
  const stairO = ease(f, c(3, 0.0), 10) * (1 - ease(f, gone, 10));
  return (
    <>
      <Chip x={1000} y={140} start={c(0, 0.45)} out={c(1, 0.1)} color={PUR} size={48}>½ + ½ = 1 whole square</Chip>
      <Eq y={215} start={c(1, 0.25)} size={52} tex={'1+4+9+16+25+36'} out={c(3, 0)} />
      <Eq y={285} start={c(1, 0.6)} size={52} tex={'{}+49+64=204'} out={c(3, 0)} />
      <Eq y={365} start={c(2, 0.3)} size={52} color={PUR} tex={'\\text{total}=204'} out={gone} />
      <Eq y={435} start={c(2, 0.6)} size={52} color={PUR} tex={'{}-(\\text{all gap}^2\\text{ added})\\div2'} out={gone} />
      <Eq y={510} start={c(3, 0.82)} size={52} color={GRN} tex={'\\text{at least }7+7=\\text{at least }14'} out={gone} />
      <div style={{ position: 'absolute', left: 1140, top: 735, fontSize: 36, fontWeight: 800, color: GREY, opacity: ease(f, c(3, 0.9), 10) * (1 - ease(f, gone, 10)) }}>longer trips only cost more</div>
      <Eq y={130} start={c(4, 0.1)} size={56} tex={'1^2+3^2=10'} color={RED} />
      <Eq y={210} start={c(4, 0.28)} size={56} tex={'2^2+2^2=8'} color={GRN} />
      <Eq y={340} start={c(5, 0.15)} size={56} tex={'6\\times4+2\\times1=26'} />
      <Eq y={410} start={c(5, 0.55)} size={56} tex={'26\\div2=13'} />
      <Eq y={495} start={c(6, 0.15)} size={64} color={GRN} tex={'204-13=191\\ \\checkmark'} />
      <Card y={590} start={c(7, 0.3)} border={GRN} size={46}>Double-check: count the gaps</Card>
      <Chime start={c(6, 0.9)} />
      <Stage>
        <RingFig items={items} edges={edges} mid={<>
          <Lbl p={[CX, CY]} text="?" color={PUR} size={80} o={1 - ease(f, c(6, 0.1), 8)} />
          <Lbl p={[CX, CY]} text="191" color={GRN} size={80} o={ease(f, c(6, 0.2), 8)} />
        </>} />
        {/* half-square flows (line 1) */}
        {[67.5, 112.5].map((m) => {
          const p5 = pol(90, RR);
          const q = pol(m, RR * Math.cos(rad(22.5)));
          return <Tag key={m} p={[lerp(p5[0], q[0], 0.7), lerp(p5[1], q[1], 0.7)]} text="½" bg={PUR} size={40} o={ease(f, c(0, 0.45), 8) * (1 - ease(f, c(1, 0.05), 8))} />;
        })}
        {/* staircase */}
        <g opacity={stairO}>
          <polyline points={stops.map((v, i) => `${SX(i)},${SY(v)}`).join(' ')} fill="none" stroke={GREY} strokeOpacity={0.45} strokeWidth={8} strokeLinejoin="round" />
          {stops.map((v, i) => <Lbl key={i} p={[SX(i), SY(v) - 30]} text={String(v)} size={44} color={GREY} />)}
          <circle cx={dotP[0]} cy={dotP[1]} r={20} fill={PUR} />
        </g>
      </Stage>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; size?: number }> = ({ y, start, letter, tex, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 910, boxSizing: 'border-box', background: C.card, border: `7px solid ${RED}`, borderRadius: 28, padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 20, ...s }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 18, width: 66, height: 66, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>{letter}</div>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ro = (i: number) => (i === 0 ? 1 : ease(f, c(i, 0.02), 8)) * (i === 3 ? 1 : 1 - ease(f, c(i + 1, 0.0), 8));
  const pA = prodOf(PLAIN);
  const eA = poly(PLAIN).map((e, i) => ({ ...e, label: i === 7 ? undefined : String(pA[i]), lo: ease(f, c(0, 0.1 + 0.05 * i), 8), lc: i === 7 ? RED : C.ink, ls: i === 7 ? 44 : 48, color: i === 7 ? RED : C.ink, w: i === 7 ? 14 : 8 }));
  const eB = poly(RING8).map((e, i) => ({ ...e, ...(i === 4 ? { color: RED, dash: '3 22', w: 14 } : {}) }));
  const RC = [8, 7, 5, 3, 2, 1, 4, 6];
  const iC = mk(RC).map((it) => (it.k === 1 || it.k === 2 ? { ...it, glow: 1, col: RED } : it));
  const RE = [8, 7, 5, 3, 2, 4, 6];
  const iE: It[] = [...mk(RE), { k: 1, ang: 180, rad: RR + 90, pf: 1 }];
  return (
    <>
      <TrapCard y={130} start={c(0, 0.3)} letter="A" tex={'2+6+12+20+30+42+56+8=176'} />
      <TrapCard y={320} start={c(1, 0.35)} letter="B" tex={'191-1\\times2=189'} />
      <TrapCard y={450} start={c(2, 0.35)} letter="C" tex={'56+35+15+6+2+4+24+48=190'} />
      <TrapCard y={635} start={c(3, 0.35)} letter="E" tex={'56+35+15+6+8+24+48=192'} />
      <Stage>
        <RingFig o={ro(0)} items={mk(PLAIN)} edges={eA} mid={<Lbl p={[290, 140]} text="8 × 1 = 8" color={RED} size={48} o={ease(f, c(0, 0.4), 8)} />} />
        <RingFig o={ro(1)} items={mk(RING8)} edges={eB} mid={<Lbl p={[CX, CY]} text="1 × 2 missing" size={52} color={RED} />} />
        <RingFig o={ro(2)} items={iC} edges={poly(RC)} mid={<Lbl p={[CX, CY]} text="swapped" size={64} color={RED} />} />
        <RingFig o={ro(3)} items={iE} edges={poly(RE)} />
        <Tag p={[CX, CY]} text="7 numbers, not 8" bg={PUR} size={34} o={ro(3) * ease(f, c(3, 0.5), 10)} />
      </Stage>
    </>
  );
};

const VTEXT = 'The numbers 1 to 7 are placed around a circle in some order. What is the largest possible sum of the 7 neighbor products?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={130} start={4} size={44} border={PUR}>
        The numbers <Mark on={c(0, 0.5)}>1 to 7</Mark> are placed around a circle in some order. What is the <Mark on={c(1, 0.3)}>largest possible sum</Mark> of the <Mark on={c(1, 0.6)}>7 neighbor products</Mark>?
      </Card>
      <NChips nums={[1, 2, 3, 4, 5, 6, 7]} x={1000} y={450} start={(i) => c(0, 0.5 + 0.05 * i)} />
      <Stage>
        <RingFig items={emptyItems(7)} edges={poly(range(7).map((i) => 100 + i))} mid={<Lbl p={[CX, CY]} text="?" color={PUR} size={90} />} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card y={120} start={4} size={40} border={PUR}>{VTEXT}</Card>
      <Countdown scene={scene} seconds={5} x={1420} y={650} tick={TICK} />
      <Stage>
        <RingFig items={emptyItems(7)} edges={poly(range(7).map((i) => 100 + i))} mid={<Lbl p={[CX, CY]} text="?" color={PUR} size={90} />} />
      </Stage>
    </>
  );
};

const VROWS = ['\\text{start: } 107', '\\text{4: }16-2=+14\\to121', '\\text{3: }9-2=+7\\to128', '\\text{2: }4-2=+2\\to130', '\\text{1: }1-2=-1\\to129'];
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const stages: Stage_[] = [
    { ring: [7, 6, 5], t: 0 },
    { ring: [7, 6, 4, 5], t: c(1, 0.05), h: c(0, 0.75) },
    { ring: [7, 6, 4, 3, 5], t: c(2, 0.08), h: c(1, 0.75) },
    { ring: [7, 6, 4, 2, 3, 5], t: c(2, 0.5), h: c(2, 0.3) },
    { ring: [7, 6, 4, 2, 1, 3, 5], t: c(3, 0.08), h: c(2, 0.8) },
  ];
  const g = grow(f, stages, { slide: 14 });
  const fin = [7, 6, 4, 2, 1, 3, 5];
  const pv = prodOf(fin);
  const labs: Record<string, { text: string; lo: number }> = {};
  fin.forEach((k, i) => { labs[ekey(k, fin[(i + 1) % 7])] = { text: String(pv[i]), lo: i === 0 && false ? 0 : ease(f, c(3, 0.55 + 0.04 * i), 8) }; });
  const tri: Record<string, { text: string; lo: number }> = {
    '6-7': { text: '42', lo: g.cur === 0 ? ease(f, c(0, 0.12), 8) : 0 },
    '5-6': { text: '30', lo: g.cur === 0 ? ease(f, c(0, 0.4), 8) : 0 },
    '5-7': { text: '35', lo: g.cur === 0 ? ease(f, c(0, 0.65), 8) : 0 },
  };
  const edges = labelled(g.edges, g.cur === 4 ? labs : tri).map((e) => (g.cur === 4 ? e : e));
  const rt = [c(0, 0.85), c(1, 0.45), c(2, 0.2), c(2, 0.7), c(3, 0.2)];
  return (
    <>
      {VROWS.map((tex, i) => (
        <Eq key={i} y={140 + 70 * i} start={rt[i]} size={52} tex={tex} color={i === 4 ? GRN : C.ink} />
      ))}
      <Eq y={540} start={c(3, 0.6)} size={52} tex={'42+24+8+2+3'} />
      <Eq y={615} start={c(3, 0.65)} size={52} tex={'{}+15+35=129'} />
      <Badge x={1730} y={740} value="129" start={c(3, 0.55)} size={84} />
      <Chime start={c(3, 0.95)} />
      <Stage>
        <RingFig items={g.items} edges={edges} mid={<Mid f={f} seq={[[c(0, 0.3), '107'], [c(1, 0.4), '121'], [c(2, 0.3), '128'], [c(2, 0.75), '130'], [c(3, 0.45), '129', GRN]]} />} />
      </Stage>
    </>
  );
};

const rOf = (k: number) => 34 + ((k - 1) * 24) / 7;
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const t0 = c(1, 0.05);
  const st: Stage_[] = [
    { ring: [8, 7, 6], t: 0 },
    { ring: [8, 7, 5, 6], t: t0 + 14, h: t0 },
    { ring: [8, 7, 5, 4, 6], t: t0 + 40, h: t0 + 28 },
    { ring: [8, 7, 5, 3, 4, 6], t: t0 + 66, h: t0 + 54 },
    { ring: [8, 7, 5, 3, 2, 4, 6], t: t0 + 92, h: t0 + 80 },
    { ring: RING8, t: t0 + 118, h: t0 + 106 },
  ];
  const g = grow(f, st, { slide: 12, r: rOf });
  const A = 1 - ease(f, c(1, 0.0), 8);
  const B = ease(f, c(1, 0.02), 8);
  return (
    <>
      <Chip x={1000} y={170} start={c(0, 0.2)} color={PUR} size={54}>big next to big</Chip>
      <Card x={1000} y={400} w={820} start={c(1, 0.7)} border={GRN} size={48}>
        {T('\\text{newcomer}^2-2', 60)}
      </Card>
      <Stage>
        <RingFig o={A} items={mk(RING8, rOf)} edges={poly(RING8)} />
        <RingFig o={B} items={g.items} edges={g.edges} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-start': SolStart,
  'sol1-squeeze': Squeeze,
  'sol1-why': Why,
  'sol1-fill': Fill,
  'sol2-pair': Pair,
  'sol2-ring': Ring2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Best seating?", the plain ring 1 to 8 with the 8–1 edge in red and "?" inside. No answer.
export const Thumb: React.FC = () => {
  const items = mk(PLAIN).map((it) => ({ ...it, r: 50 }));
  const edges = poly(PLAIN).map((e, i) => ({ ...e, w: 14 }));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Best', <span style={{ color: RED }}>seating?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <RingFig items={items} edges={edges} R={240} cx={320} cy={320} mid={<Lbl p={[320, 320]} text="?" color={PUR} size={150} />} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
