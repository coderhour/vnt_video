import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-seven-in-a-circle-drops';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const RISE = '#aab1c0';

const nrm = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpPt = (a: Pt, b: Pt, u: number): Pt => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const pulse = (f: number, s: number) => ease(f, s, 6) * (1 - ease(f, s + 10, 10));

// ---------- text helpers ----------

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

/** Fades a whole group out at frame `end`. */
const Gone: React.FC<{ end: number; children: React.ReactNode }> = ({ end, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Letter: React.FC<{ x: number; y: number; start: number; ch: string; color?: string }> = ({ x, y, start, ch, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>
      {ch}
    </div>
  );
};

// ---------- tokens and arrows ----------

type Tk = { n: number; x: number; y: number; o?: number; r?: number; bar?: boolean; stroke?: string; fill?: string; g?: number; s?: number };

const Toks: React.FC<{ tk: Tk[] }> = ({ tk }) => (
  <>
    {tk.map((t) => {
      const r = t.r ?? 44;
      const o = t.o ?? 1;
      if (o <= 0) return null;
      const h = 8 * t.n * (t.g ?? 1);
      return (
        <g key={t.n} opacity={o} transform={`translate(${t.x} ${t.y}) scale(${t.s ?? 1})`}>
          {t.bar !== false && h > 0 && <rect x={-10} y={-r - 6 - h} width={20} height={h} rx={5} fill={VIO} opacity={0.75} />}
          <circle r={r} fill={t.fill ?? '#fff'} stroke={t.stroke ?? VIO} strokeWidth={6} />
          <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={r >= 44 ? 52 : 46} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>
            {t.n}
          </text>
        </g>
      );
    })}
  </>
);

type ArrItem = { key: string; a: number; b: number; A: Pt; B: Pt; ctrl?: Pt; p?: number; color?: string; glow?: number; dash?: boolean; o?: number; lab?: boolean; r?: number };

const Arr: React.FC<ArrItem & { sw?: number; hs?: number }> = ({ A, B, ctrl, p = 1, color = RISE, sw = 7, hs = 22, glow = 0, dash, o = 1, lab, r = 50 }) => {
  if (p <= 0 || o <= 0) return null;
  const c: Pt = ctrl ?? [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const u1 = nrm([c[0] - A[0], c[1] - A[1]]);
  const u2 = nrm([B[0] - c[0], B[1] - c[1]]);
  const S: Pt = [A[0] + u1[0] * r, A[1] + u1[1] * r];
  const tip: Pt = [B[0] - u2[0] * r, B[1] - u2[1] * r];
  const base: Pt = [tip[0] - u2[0] * hs, tip[1] - u2[1] * hs];
  const d = `M ${S[0]} ${S[1]} Q ${c[0]} ${c[1]} ${base[0]} ${base[1]}`;
  const head = `${tip[0]},${tip[1]} ${base[0] - u2[1] * hs * 0.55},${base[1] + u2[0] * hs * 0.55} ${base[0] + u2[1] * hs * 0.55},${base[1] - u2[0] * hs * 0.55}`;
  const ho = Math.max(0, Math.min(1, (p - 0.8) / 0.2));
  const m: Pt = [(A[0] + 2 * c[0] + B[0]) / 4, (A[1] + 2 * c[1] + B[1]) / 4];
  return (
    <g opacity={o}>
      {glow > 0 && <path d={d} fill="none" stroke={AMB} strokeWidth={sw * 2.6} strokeLinecap="round" opacity={0.55 * glow} />}
      {glow > 0 && <polygon points={head} fill={AMB} stroke={AMB} strokeWidth={sw * 1.6} strokeLinejoin="round" opacity={0.55 * glow * ho} />}
      {dash ? (
        <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray="16 12" opacity={p} />
      ) : (
        <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      )}
      <polygon points={head} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" opacity={dash ? p : ho} />
      {lab && p >= 1 && (
        <g transform={`translate(${m[0]} ${m[1]})`}>
          <circle r={20} fill="#fff" stroke={color} strokeWidth={4} />
          <text y={2} textAnchor="middle" dominantBaseline="central" fontSize={30} fontWeight={900} fill={color} fontFamily={NUNITO}>↓</text>
        </g>
      )}
    </g>
  );
};

const Arrows: React.FC<{ items: ArrItem[] }> = ({ items }) => (
  <>
    {items.map((it) => (
      <Arr {...it} key={it.key} />
    ))}
  </>
);

const Scissors: React.FC<{ x: number; y: number; rot?: number; o?: number }> = ({ x, y, rot = 0, o = 1 }) => {
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <line x1={0} y1={0} x2={-46} y2={-74} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={0} x2={46} y2={-74} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <circle cx={-26} cy={26} r={20} fill="none" stroke={RED} strokeWidth={8} />
      <circle cx={26} cy={26} r={20} fill="none" stroke={RED} strokeWidth={8} />
      <line x1={-20} y1={12} x2={14} y2={-20} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <line x1={20} y1={12} x2={-14} y2={-20} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

// ---------- the circle and the unrolled line ----------

const CX = 560;
const CY = 450;
const ORDER7 = [3, 6, 2, 7, 1, 5, 4]; // clockwise from the top
const ROW7 = [1, 5, 4, 3, 6, 2, 7]; // cut right after 7
const ORDERV = [2, 5, 1, 6, 3, 4]; // the variant circle
const ROWV = [3, 4, 2, 5, 1, 6];

const cAng = (k: number, n: number) => -Math.PI / 2 + (k * 2 * Math.PI) / n;
const cpos = (k: number, n: number, R: number): Pt => [CX + R * Math.cos(cAng(k, n)), CY + R * Math.sin(cAng(k, n))];
const cctrl = (k: number, n: number, R: number): Pt => {
  const a = cAng(k + 0.5, n);
  const rr = R / Math.cos(Math.PI / n);
  return [CX + rr * Math.cos(a), CY + rr * Math.sin(a)];
};

const circleFig = (order: number[], R: number) => {
  const n = order.length;
  const pos: Record<number, Pt> = {};
  order.forEach((v, k) => (pos[v] = cpos(k, n, R)));
  const arrows: ArrItem[] = order.map((a, k) => {
    const b = order[(k + 1) % n];
    return { key: `${a}-${b}`, a, b, A: pos[a], B: pos[b], ctrl: cctrl(k, n, R) };
  });
  return { pos, arrows };
};

const dropColor = (a: number, b: number) => (a > b ? RED : RISE);

/** Circle -> line morph (u: 0 circle, 1 line). The wrap-around arrow bends below the line. */
const morph = (order: number[], R: number, row: number[], rowY: number, depth = 260) => {
  const n = order.length;
  const cf = circleFig(order, R);
  const rowX = (s: number) => 200 + 150 * s + (s === n - 1 ? 30 : 0);
  return (u: number) => {
    const pos: Record<number, Pt> = {};
    order.forEach((v) => {
      const s = row.indexOf(v);
      pos[v] = lerpPt(cf.pos[v], [rowX(s), rowY], u);
    });
    const arrows: ArrItem[] = cf.arrows.map((ar) => {
      const A = pos[ar.a];
      const B = pos[ar.b];
      const rowCtrl: Pt = ar.b === row[0] ? [(A[0] + B[0]) / 2, rowY + depth] : [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      return { ...ar, A, B, ctrl: lerpPt(ar.ctrl!, rowCtrl, u) };
    });
    return { pos, arrows };
  };
};
const morph7 = morph(ORDER7, 260, ROW7, 300);
const morphV = morph(ORDERV, 230, ROWV, 300, 170);

const tokensOf = (pos: Record<number, Pt>, extra?: (n: number) => Partial<Tk>): Tk[] =>
  Object.entries(pos).map(([n, p]) => ({ n: +n, x: p[0], y: p[1], ...(extra ? extra(+n) : {}) }));

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cf = circleFig(ORDER7, 260);
  const items = cf.arrows.map((ar, i) => ({ ...ar, glow: pulse(f, at(scene, 0, 0.6) + i * 6) }));
  const strike = ease(f, at(scene, 0, 0.5), 10);
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(cf.pos)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1080, top: 300, width: 600, height: 280, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: `6px solid ${RED}`, ...fadeUp(f, 6) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: RED }}>1/6?</div>
        <div style={{ position: 'absolute', left: 40, top: 150, width: 520 * strike, height: 16, background: C.ink, borderRadius: 8, transform: 'rotate(-8deg)', transformOrigin: 'left center' }} />
      </div>
    </>
  );
};

const CHOICES = ['\\dfrac{19}{240}', '\\dfrac{1}{6}', '\\dfrac{397}{1680}', '\\dfrac{151}{360}', '\\dfrac{151}{315}'];

const Chip: React.FC<{ x: number; y: number; i: number; start: number; hl?: number }> = ({ x, y, i, start, hl = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 270, height: 140, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', background: C.card, borderRadius: 22, border: `5px solid ${hl > 0 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10), transform: `${fadeUp(f, start, 10).transform} scale(${1 + 0.05 * hl})` }}>
      <span style={{ color: hl > 0 ? VIO : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={52} />
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cf = circleFig(ORDER7, 260);
  const flash = ease(f, at(scene, 2, 0.35), 8) * (1 - ease(f, at(scene, 3, 0.1), 12));
  const items = cf.arrows.map((ar, i) => (i === 1 ? { ...ar, color: flash > 0.05 ? RED : RISE, glow: flash, lab: flash > 0.5 } : ar));
  const cs = [4, 6, 8, 10, 12];
  const hlOf = (i: number) => {
    const win: [number, number][] = [[at(scene, 4, 0.05), at(scene, 4, 0.5)], [at(scene, 4, 0.55), at(scene, 5, 0)], [at(scene, 5, 0.05), at(scene, 6, 0)], [at(scene, 6, 0.05), at(scene, 7, 0)], [at(scene, 7, 0.05), at(scene, 7, 0.9)]];
    return f >= win[i][0] && f < win[i][1] ? 1 : 0;
  };
  const P: Pt[] = [[1000, 500], [1295, 500], [1590, 500], [1000, 665], [1295, 665]];
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(cf.pos)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 130, width: 860, background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 42, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div>Seven people of different heights stand in a circle, in random order.</div>
        <div style={{ marginTop: 8 }}>
          A <span style={{ color: RED, fontWeight: 900 }}>drop</span> = a person taller than the next one, going clockwise.
        </div>
        <div style={{ marginTop: 8, color: VIO, fontWeight: 800 }}>P(exactly 3 drops) = ?</div>
      </div>
      {P.map((p, i) => (
        <Chip key={i} x={p[0]} y={p[1]} i={i} start={cs[i]} hl={hlOf(i)} />
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cf = circleFig(ORDER7, 260);
  const l0 = scene.lines[0];
  const rec = (i: number) => at(scene, 0, 0.3) + Math.round((l0.frames * 0.6 * i) / 7);
  const dropsIdx = cf.arrows.map((ar, i) => (ar.a > ar.b ? i : -1)).filter((i) => i >= 0);
  const lit = (i: number) => f >= at(scene, 1, 0.05) + dropsIdx.indexOf(i) * 18;
  let count = 0;
  const items = cf.arrows.map((ar, i) => {
    const on = f >= rec(i);
    const isDrop = ar.a > ar.b;
    if (isDrop && on && lit(i)) count += 1;
    const gl = isDrop && f >= at(scene, 1, 0.05) ? pulse(f, at(scene, 1, 0.05) + dropsIdx.indexOf(i) * 18) : 0;
    return { ...ar, color: on ? dropColor(ar.a, ar.b) : RISE, glow: gl, lab: on && isDrop };
  });
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(cf.pos, (n) => ({ g: ease(f, 4 + n * 5, 18), s: 1 + 0.12 * pulse(f, 4 + n * 5) }))} />
      </Stage>
      <Words x={1040} y={170} start={at(scene, 0, 0.3)} w={800} size={46} color={RISE}>grey arrow = a rise</Words>
      <Words x={1040} y={240} start={at(scene, 0, 0.4)} w={800} size={46} color={RED}>red arrow = a drop</Words>
      <Words x={1040} y={380} start={at(scene, 1, 0.02)} w={800} size={84} color={RED} weight={900}>drops: {count}</Words>
      <Pill x={1040} y={560} color={VIO} style={{ ...fadeUp(f, at(scene, 1, 0.6)), fontSize: 46 }}>P(exactly 3 drops) = ?</Pill>
    </>
  );
};

const Pause = (text: React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 50, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>{text}</div>
      {withChoices && (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <Chip key={i} x={100 + (i % 3) * 295} y={520 + Math.floor(i / 3) * 165} i={i} start={10 + i * 3} />
          ))}
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
    </>
  );
};

const Sol1Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = ease(f, at(scene, 1, 0.05), 40);
  const { pos, arrows } = morph7(u);
  const gr = f >= at(scene, 2, 0.05);
  const wrapRed = f >= at(scene, 2, 0.4);
  const lineRed = f >= at(scene, 3, 0.1);
  const items = arrows.map((ar) => {
    const k = `${ar.a}-${ar.b}`;
    let color = RISE;
    let glow = 0;
    if (k === '2-7' && gr) color = GREEN;
    if (k === '7-1') {
      if (wrapRed) color = RED;
      glow = wrapRed ? pulse(f, at(scene, 2, 0.4)) : 0;
    }
    if (lineRed && ['5-4', '4-3', '6-2'].includes(k)) color = RED;
    return { ...ar, color, glow, dash: k === '7-1' && u > 0.6, p: ease(f, 6, 12) };
  });
  const cutO = ease(f, at(scene, 0, 0.1), 10) * (1 - ease(f, at(scene, 1, 0.02), 10));
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(pos, (n) => (n === 7 ? { stroke: AMB, fill: '#fff6e0' } : {}))} />
        <line x1={560} y1={672} x2={560} y2={748} stroke={RED} strokeWidth={6} strokeDasharray="10 8" opacity={cutO} />
        <Scissors x={560} y={790} rot={0} o={cutO} />
      </Stage>
      <Words x={880} y={120} start={at(scene, 2, 0.1)} w={320} size={42} color={GREEN} align="center">never a drop</Words>
      <Words x={650} y={440} start={at(scene, 2, 0.55)} end={at(scene, 4, 0.0)} w={420} size={44} color={RED} align="center">always a drop</Words>
      <Tx x={200} y={600} start={at(scene, 3, 0.35)} tex={'\\text{circle drops}=\\text{line drops}+1'} size={58} />
      <Tx x={200} y={700} start={at(scene, 3, 0.65)} end={at(scene, 4, 0.0)} tex={'4=3+1'} size={66} color={VIO} />
      <Tx x={200} y={700} start={at(scene, 4, 0.1)} tex={'3=2+1'} size={66} color={VIO} />
      <Pill x={560} y={705} color={VIO} style={{ ...fadeUp(f, at(scene, 4, 0.5)), fontSize: 40 }}>a line of six with exactly 2 drops</Pill>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pos: Record<number, Pt> = {};
  ROW7.forEach((n, s) => (pos[n] = [200 + 150 * s + (s === 6 ? 30 : 0), 300]));
  const gone = 1 - ease(f, at(scene, 1, 0.0), 12);
  const T = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68];
  const counts = [6, 5, 4, 3, 2, 1];
  const arrs: ArrItem[] = ROW7.slice(0, 6).map((a, i) => ({ key: `${a}`, a, b: ROW7[i + 1], A: pos[a], B: pos[ROW7[i + 1]], color: RISE, o: gone }));
  return (
    <>
      <Stage>
        <Arrows items={arrs} />
        <Toks tk={tokensOf(pos, (n) => (n === 7 ? { stroke: AMB, fill: '#fff6e0' } : { o: gone }))} />
        {counts.map((c, i) => {
          const s = pop(f, at(scene, 1, T[i]));
          if (s <= 0) return null;
          return (
            <g key={i} transform={`translate(${200 + 150 * i} 300) scale(${s})`}>
              <circle r={44} fill="#fff" stroke={GREEN} strokeWidth={6} strokeDasharray="12 9" />
              <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={GREEN} fontFamily={NUNITO}>{c}</text>
            </g>
          );
        })}
      </Stage>
      <Words x={200} y={440} start={at(scene, 0, 0.25)} end={at(scene, 1, 0.0)} w={1100} size={48} color={VIO}>any order of these six makes one circle</Words>
      {counts.map((c, i) => (
        <Tx key={i} x={i === 0 ? 200 : 270 + (i - 1) * 115} y={520} start={at(scene, 1, T[i])} tex={i === 0 ? `${c}` : `\\times${c}`} size={80} />
      ))}
      <Tx x={270 + 5 * 115 + 100} y={520} start={at(scene, 1, 0.85)} tex={'=720'} size={80} color={GREEN} />
    </>
  );
};

const GROW = {
  P0: [2, 5, 1, 4, 3],
  P2: [2, 5, 6, 1, 4, 3],
  P3: [2, 5, 1, 4, 3, 6],
  P4a: [2, 6, 5, 1, 4, 3],
  P4b: [6, 2, 5, 1, 4, 3],
};

const Sol1Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  type Ph = { t: number; order: number[]; six: 'hidden' | 'hover' | 'in'; drops: number; glow?: boolean };
  const phases: Ph[] = [
    { t: 0, order: GROW.P0, six: 'hidden', drops: 2 },
    { t: at(scene, 1, 0.3), order: GROW.P0, six: 'hover', drops: 2 },
    { t: at(scene, 2, 0.15), order: GROW.P2, six: 'in', drops: 2 },
    { t: at(scene, 3, 0.15), order: GROW.P3, six: 'in', drops: 2 },
    { t: at(scene, 4, 0.1), order: GROW.P4a, six: 'in', drops: 3, glow: true },
    { t: at(scene, 4, 0.55), order: GROW.P4b, six: 'in', drops: 3, glow: true },
    { t: at(scene, 5, 0.05), order: GROW.P0, six: 'hidden', drops: 2 },
  ];
  let ci = 0;
  phases.forEach((p, i) => {
    if (f >= p.t) ci = i;
  });
  const cur = phases[ci];
  const prev = phases[Math.max(0, ci - 1)];
  const e = ci === 0 ? 1 : ease(f, cur.t, 16);
  const place = (ph: Ph, n: number): { x: number; y: number; o: number } => {
    const i = ph.order.indexOf(n);
    if (i >= 0) return { x: 200 + 150 * i, y: 300, o: 1 };
    return { x: 700, y: 150, o: ph.six === 'hover' ? 1 : 0 };
  };
  const pos: Record<number, Pt> = {};
  const tk: Tk[] = [1, 2, 3, 4, 5, 6].map((n) => {
    const a = place(prev, n);
    const b = place(cur, n);
    const o = n === 6 ? lerp(a.o, b.o, e) : 1;
    const sixIn = n === 6 && prev.six === 'in' && cur.six === 'in';
    const x = sixIn ? lerp(a.x, b.x, e) : lerp(a.x, b.x, e);
    const y = lerp(a.y, b.y, e);
    pos[n] = [x, y];
    return { n, x, y, o };
  });
  const prevPairs = prev.order.slice(0, -1).map((a, i) => `${a}-${prev.order[i + 1]}`);
  const items: ArrItem[] = cur.order.slice(0, -1).map((a, i) => {
    const b = cur.order[i + 1];
    const k = `${a}-${b}`;
    const isNew = ci > 0 && !prevPairs.includes(k);
    const drop = a > b;
    return { key: k, a, b, A: pos[a], B: pos[b], color: dropColor(a, b), o: isNew ? ease(f, cur.t + 8, 10) : 1, glow: cur.glow && drop && (a === 6 || b === 6) ? pulse(f, cur.t + 10) : 0, lab: false };
  });
  // slot markers (L1 ..., coloured in L5)
  const keepSlots = [false, false, true, false, true, true]; // front, 2|5, 5|1, 1|4, 4|3, end
  const mk = ease(f, at(scene, 1, 0.1), 12) * (ci >= 2 && ci <= 5 ? 1 - ease(f, phases[2].t, 8) : 1) * (ci === 6 ? 1 : 1);
  const colorSlots = f >= at(scene, 5, 0.3);
  const mkO = ci >= 2 && ci <= 5 ? 0 : ci === 6 ? ease(f, phases[6].t + 10, 10) : mk;
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tk} />
        {range(6).map((i) => {
          const x = 125 + 150 * i;
          const keep = keepSlots[i];
          const col = colorSlots ? (keep ? GREEN : AMB) : RISE;
          return (
            <g key={i} opacity={mkO}>
              <circle cx={x} cy={420} r={26} fill={col} stroke="#fff" strokeWidth={4} />
              {!colorSlots && (
                <text x={x} y={424} textAnchor="middle" dominantBaseline="central" fontSize={34} fontWeight={900} fill="#fff" fontFamily={NUNITO}>{i + 1}</text>
              )}
            </g>
          );
        })}
      </Stage>
      {colorSlots &&
        range(6).map((i) => (
          <Words key={i} x={125 + 150 * i - 60} y={455} start={at(scene, 5, 0.3) + i * 4} w={120} size={40} color={keepSlots[i] ? GREEN : AMB} align="center">
            {keepSlots[i] ? 'keep' : 'add'}
          </Words>
        ))}
      <Words x={1050} y={250} start={0} w={800} size={64} color={cur.drops === 3 ? RED : VIO} weight={900}>
        {ci === 0 || ci === 1 ? '2 drops' : cur.drops === 3 ? '3 drops!' : ci === 6 ? '2 drops' : 'still 2'}
      </Words>
      <Words x={200} y={530} start={at(scene, 1, 0.45)} end={at(scene, 2, 0.1)} w={1200} size={46} color={C.muted}>six spots for the new tallest</Words>
      <Card x={150} y={580} w={1660} h={170} start={at(scene, 5, 0.55)} border={VIO} />
      <Tx x={190} y={610} start={at(scene, 5, 0.6)} tex={'k\\text{ drops}\\quad \\Rightarrow\\quad k+1\\text{ spots keep, the rest add one}'} size={58} />
    </>
  );
};

const TAB = [[1], [1, 1], [1, 4, 1], [1, 11, 11, 1], [1, 26, 66, 26, 1], [1, 57, 302, 302, 57, 1]];
const TX = (j: number) => 1170 + 120 * j;
const TY = (i: number) => 170 + 66 * i;
const CELLX = (j: number, v: number) => TX(j) - 12 - 13 * `${v}`.length; // centre a 52 px number on TX(j) - 12
const BOX = (j: number) => TX(j) - 12 - 58;

const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowStart = (i: number) => at(scene, 0, 0.1 + 0.14 * i);
  const hl66 = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0.0), 10) * 0.6);
  const hl26 = ease(f, at(scene, 2, 0.1), 10);
  const s302 = at(scene, 3, 0.55);
  const restRow = at(scene, 4, 0.4);
  return (
    <>
      <Words x={1000} y={112} start={4} w={200} size={40} color={C.muted}>drops</Words>
      {range(6).map((j) => (
        <Words key={j} x={TX(j) - 12} y={106} start={4} w={60} size={48} color={C.muted} align="center">{`${j}`}</Words>
      ))}
      {TAB.map((row, i) => {
        if (i === 5) return null;
        return (
          <div key={i}>
            <Tx x={1000} y={TY(i)} start={rowStart(i)} tex={`n=${i + 1}`} size={48} color={C.muted} />
            {row.map((v, j) => (
              <Tx key={j} x={CELLX(j, v)} y={TY(i)} start={rowStart(i) + j * 2} tex={`${v}`} size={52} />
            ))}
          </div>
        );
      })}
      <Tx x={1000} y={TY(5)} start={s302 - 6} tex={'n=6'} size={48} color={C.muted} />
      {TAB[5].map((v, j) => (
        <Tx key={j} x={CELLX(j, v)} y={TY(5)} start={j === 2 ? s302 : restRow + j * 3} tex={`${v}`} size={52} color={j === 2 ? GREEN : C.muted} />
      ))}
      {/* highlight boxes */}
      <div style={{ position: 'absolute', left: BOX(2), top: TY(4) - 6, width: 116, height: 78, borderRadius: 18, border: `6px solid ${GREEN}`, opacity: hl66 }} />
      <div style={{ position: 'absolute', left: BOX(1), top: TY(4) - 6, width: 116, height: 78, borderRadius: 18, border: `6px solid ${AMB}`, opacity: hl26 }} />
      <div style={{ position: 'absolute', left: BOX(2), top: TY(5) - 6, width: 116, height: 78, borderRadius: 18, border: `6px solid ${GREEN}`, opacity: ease(f, s302 + 4, 10) }} />
      {/* working on the left */}
      <Words x={100} y={170} start={at(scene, 1, 0.15)} w={850} size={46} color={C.muted}>66 lines already have 2 drops</Words>
      <Tx x={100} y={235} start={at(scene, 1, 0.4)} tex={'66\\times3\\text{ keep}'} size={60} color={GREEN} />
      <Words x={100} y={345} start={at(scene, 2, 0.1)} w={850} size={46} color={C.muted}>26 lines have 1 drop</Words>
      <Tx x={100} y={405} start={at(scene, 2, 0.4)} tex={'26\\times4\\text{ add}'} size={60} color={AMB} />
      <Tx x={450} y={412} start={at(scene, 2, 0.65)} tex={'(6-2=4)'} size={48} color={C.muted} />
      <Tx x={100} y={510} start={at(scene, 3, 0.2)} tex={'3\\times66+4\\times26=198+104=302'} size={52} />
      <Tx x={100} y={620} start={at(scene, 4, 0.2)} tex={'\\dfrac{302}{720}'} size={72} color={VIO} />
      <Tx x={380} y={620} start={at(scene, 5, 0.15)} tex={'=\\dfrac{151}{360}'} size={72} color={GREEN} />
      <Answer x={1650} y={715} value="D" start={at(scene, 5, 0.95) - 14} chime={CHIME} />
    </>
  );
};

const Sol2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = [1, 5, 4, 3, 6, 2];
  const Rv = [...O].reverse();
  const t1 = at(scene, 1, 0.05);
  const u = ease(f, t1, 30);
  const xOf = (order: number[], n: number) => 200 + 150 * order.indexOf(n);
  const pos: Record<number, Pt> = {};
  O.forEach((n) => (pos[n] = [lerp(xOf(O, n), xOf(Rv, n), u), 280]));
  const mk = (order: number[], o: number): ArrItem[] =>
    order.slice(0, -1).map((a, i) => ({ key: `${a}-${order[i + 1]}-${o > 0}`, a, b: order[i + 1], A: pos[a], B: pos[order[i + 1]], color: dropColor(a, order[i + 1]), o, p: ease(f, 6, 12) }));
  const oldO = 1 - ease(f, t1 - 2, 8);
  const newO = ease(f, t1 + 22, 10);
  const items = [...mk(O, oldO), ...mk(Rv, newO)];
  const cx = (i: number) => 300 + 150 * i;
  const arc = (i: number, j: number, apex: number) => {
    const y = 655;
    const c = 2 * apex - y;
    return `M ${cx(i)} ${y} Q ${(cx(i) + cx(j)) / 2} ${c} ${cx(j)} ${y}`;
  };
  const t2 = at(scene, 2, 0.1);
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(pos)} />
        {[[0, 5, 540], [1, 4, 585], [2, 3, 630]].map(([i, j, a], k) => (
          <g key={k} opacity={ease(f, t2 + k * 14, 14)}>
            <path d={arc(i, j, a)} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
            <circle cx={cx(i)} cy={655} r={9} fill={VIO} />
            <circle cx={cx(j)} cy={655} r={9} fill={VIO} />
          </g>
        ))}
      </Stage>
      <Words x={200} y={380} start={at(scene, 0, 0.5)} end={t1} w={500} size={52} color={RED} weight={900}>3 drops</Words>
      <Words x={200} y={380} start={t1 + 26} end={t2} w={500} size={52} color={RED} weight={900}>2 drops</Words>
      <Tx x={200} y={470} start={at(scene, 1, 0.55)} end={t2 - 4} tex={'5\\text{ steps: }2\\text{ drops}\\leftrightarrow3\\text{ drops}'} size={60} color={VIO} />
      <Words x={100} y={683} start={t2} w={200} size={34} color={C.muted}>drops</Words>
      {TAB[5].map((v, j) => (
        <div key={j}>
          <Card x={cx(j) - 58} y={665} w={116} h={76} start={t2 - 3} border={VIO} />
          <Tx x={cx(j) - 26 - (v > 9 ? 10 : 0) - (v > 99 ? 14 : 0) + (v < 10 ? 6 : 0)} y={673} start={t2} tex={`${v}`} size={50} color={C.ink} />
          <Words x={cx(j)} y={750} start={t2} w={60} size={36} color={C.muted} align="center">{`${j}`}</Words>
        </div>
      ))}
    </>
  );
};

const MiniRow: React.FC<{ y: number; order: number[]; start: number; end?: number; gap?: number; arrows: boolean[] }> = ({ y, order, start, end, gap = 0, arrows }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const xs = order.map((_, i) => 440 + 110 * i + (gap && i >= gap ? 30 : 0));
  const pos: Record<number, Pt> = {};
  order.forEach((n, i) => (pos[n] = [xs[i], y]));
  const items: ArrItem[] = order.slice(0, -1).map((a, i) => ({ key: `${i}`, a, b: order[i + 1], A: pos[a], B: pos[order[i + 1]], r: 44, color: arrows[i] ? RED : RISE, hs: 16 } as ArrItem));
  return (
    <g opacity={o}>
      <Arrows items={items} />
      <Toks tk={order.map((n, i) => ({ n, x: xs[i], y, r: 38, bar: false }))} />
      {gap > 0 && <line x1={(xs[gap - 1] + xs[gap]) / 2} y1={y - 56} x2={(xs[gap - 1] + xs[gap]) / 2} y2={y + 56} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />}
    </g>
  );
};

const Sol2Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g5 = at(scene, 5, 0.0);
  const chips = ['\\{\\}', '\\{1\\}', '\\{1,2\\}', '\\{1,2,3\\}', '\\{1,2,3,4\\}', '\\{1,2,3,4,5\\}', '\\{1,\\dots,6\\}'];
  const chipPos: Pt[] = [[100, 600], [220, 600], [370, 600], [560, 600], [100, 695], [450, 695], [830, 695]];
  return (
    <>
      <Gone end={g5}>
        <Stage>
          <MiniRow y={220} order={[1, 2, 3, 4, 5, 6]} start={at(scene, 0, 0.1)} arrows={[false, false, false, false, false]} />
          <MiniRow y={340} order={[6, 5, 4, 3, 2, 1]} start={at(scene, 0, 0.55)} arrows={[true, true, true, true, true]} />
          <MiniRow y={480} order={[2, 5, 1, 3, 4, 6]} start={at(scene, 1, 0.15)} gap={2} arrows={[false, true, false, false, false]} />
        </Stage>
        <Words x={100} y={198} start={at(scene, 0, 0.1)} w={320} size={42} color={C.muted}>0 drops</Words>
        <Words x={100} y={318} start={at(scene, 0, 0.55)} w={320} size={42} color={RED}>5 drops</Words>
        <Words x={100} y={456} start={at(scene, 1, 0.15)} w={320} size={42} color={AMB}>1 drop</Words>
        <Words x={440} y={540} start={at(scene, 1, 0.5)} w={260} size={34} color={C.muted}>first group</Words>
        <Words x={700} y={540} start={at(scene, 1, 0.55)} w={260} size={34} color={C.muted}>the rest</Words>
        <Tx x={1100} y={330} start={at(scene, 2, 0.3)} end={at(scene, 4, 0.15)} tex={'2^6=64'} size={80} color={VIO} />
        <Words x={1100} y={445} start={at(scene, 2, 0.5)} end={at(scene, 4, 0.0)} w={760} size={40} color={C.muted}>each person: in or out</Words>
        {chips.map((c, i) => (
          <Card key={i} x={chipPos[i][0]} y={chipPos[i][1]} w={[110, 130, 180, 230, 320, 380, 300][i]} h={78} start={at(scene, 3, 0.1 + i * 0.1)} />
        ))}
        {chips.map((c, i) => (
          <Tx key={i} x={chipPos[i][0] + 14} y={chipPos[i][1] + 8} start={at(scene, 3, 0.1 + i * 0.1)} tex={c} size={46} />
        ))}
        <Words x={1100} y={590} start={at(scene, 3, 0.75)} end={at(scene, 4, 0.25)} w={760} size={40} color={AMB}>all seven sort to 1 2 3 4 5 6: no drop</Words>
        <Tx x={1100} y={330} start={at(scene, 4, 0.25)} tex={'64-7=57'} size={80} color={GREEN} />
        <Words x={1100} y={450} start={at(scene, 4, 0.3)} w={760} size={44} color={GREEN}>57 lines with 1 drop</Words>
        <Words x={1100} y={520} start={at(scene, 4, 0.75)} w={760} size={44} color={GREEN}>57 with 4 drops</Words>
      </Gone>
      <Tx x={200} y={170} start={at(scene, 5, 0.25)} tex={'720-1-57-57-1=604'} size={76} />
      <Tx x={200} y={310} start={at(scene, 6, 0.1)} tex={'604\\div2=302'} size={76} color={VIO} />
      <Tx x={200} y={430} start={at(scene, 6, 0.55)} tex={'\\dfrac{302}{720}=\\dfrac{151}{360}'} size={72} color={GREEN} />
      <Tx x={880} y={455} start={at(scene, 6, 0.8)} tex={'\\checkmark'} size={90} color={GREEN} />
      <Card x={200} y={650} w={1500} h={130} start={at(scene, 7, 0.1)} border={VIO} />
      <Words x={240} y={680} start={at(scene, 7, 0.2)} w={1420} size={44} color={C.ink}>Mirror: counts match in pairs, and the ends are easy to count</Words>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; ch: string; value: string; children?: React.ReactNode }> = ({ x, y, start, ch, value, children }) => (
  <>
    <Card x={x} y={y} w={840} h={310} start={start} border={RED} />
    <Letter x={x + 70} y={y + 62} start={start + 4} ch={ch} />
    <Words x={x + 140} y={y + 14} start={start + 6} w={600} size={78} weight={900} color={RED}>{value}</Words>
    {children}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const X1 = 100;
  const X2 = 980;
  const Y1 = 130;
  const Y2 = 470;
  const bars = [1, 57, 302, 302, 57, 1];
  const f = useCurrentFrame();
  return (
    <>
      <TrapCard x={X1} y={Y1} start={at(scene, 0, 0.05)} ch="B" value="1/6">
        <Words x={X1 + 40} y={Y1 + 105} start={at(scene, 0, 0.45)} w={780} size={38} color={C.muted}>drops 1 to 6 equally likely? No</Words>
        {bars.map((b, j) => {
          const h = Math.max(4, (b / 302) * 64) * ease(f, at(scene, 1, 0.1 + j * 0.05), 14);
          return <div key={j} style={{ position: 'absolute', left: X1 + 40 + j * 90, top: Y1 + 228 - h, width: 56, height: h, background: j === 0 ? RED : VIO, borderRadius: 8, opacity: ease(f, at(scene, 1, 0.05), 8) }} />;
        })}
        {bars.map((b, j) => (
          <Words key={j} x={X1 + 68 + j * 90} y={Y1 + 232} start={at(scene, 1, 0.1 + j * 0.05)} w={96} size={48} color={C.muted} align="center">{`${b}`}</Words>
        ))}
        <Words x={X1 + 600} y={Y1 + 150} start={at(scene, 1, 0.5)} w={230} size={48} color={RED}>1 drop: 1 in 720</Words>
      </TrapCard>
      <TrapCard x={X2} y={Y1} start={at(scene, 2, 0.05)} ch="A" value="19/240">
        <Words x={X2 + 30} y={Y1 + 105} start={at(scene, 2, 0.4)} w={780} size={38} color={C.muted}>both steps beside 7 counted as drops</Words>
        <Tx x={X2 + 30} y={Y1 + 165} start={at(scene, 3, 0.35)} tex={'\\dfrac{57}{720}=\\dfrac{19}{240}'} size={50} />
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={at(scene, 4, 0.05)} ch="C" value="397/1680">
        <Words x={X1 + 40} y={Y2 + 105} start={at(scene, 4, 0.4)} w={780} size={38} color={C.muted}>random cut: 2-drop lines of 7, +1 drop</Words>
        <Tx x={X1 + 40} y={Y2 + 165} start={at(scene, 5, 0.3)} tex={'\\dfrac{1191}{5040}=\\dfrac{397}{1680}'} size={50} />
        <Words x={X1 + 470} y={Y2 + 165} start={at(scene, 6, 0.4)} w={350} size={38} color={RED}>+1 is only sure right after the tallest</Words>
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={at(scene, 7, 0.05)} ch="E" value="151/315">
        <Words x={X2 + 30} y={Y2 + 105} start={at(scene, 7, 0.35)} w={780} size={38} color={C.muted}>a line of seven, no step back</Words>
        <Tx x={X2 + 30} y={Y2 + 165} start={at(scene, 7, 0.6)} tex={'\\dfrac{2416}{5040}=\\dfrac{151}{315}'} size={50} />
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cf = circleFig(ORDERV, 230);
  return (
    <>
      <Stage>
        <Arrows items={cf.arrows} />
        <Toks tk={tokensOf(cf.pos)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 170, width: 860, background: C.card, borderRadius: 28, padding: '24px 34px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div>Six people of different heights stand in a circle, in random order.</div>
        <div style={{ opacity: ease(f, at(scene, 1, 0.1), 10), color: VIO, fontWeight: 800, marginTop: 10 }}>P(exactly 3 drops) = ?</div>
      </div>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = ease(f, at(scene, 0, 0.5), 40);
  const { pos, arrows } = morphV(u);
  const items = arrows.map((ar) => ({ ...ar, color: u > 0.95 && ar.a > ar.b && ar.b !== 3 ? RED : RISE, dash: ar.b === 3 && u > 0.6, p: ease(f, 4, 10) }));
  const cutO = ease(f, at(scene, 0, 0.1), 10) * (1 - ease(f, at(scene, 0, 0.5), 10));
  const s4 = at(scene, 4, 0.95) - 14;
  return (
    <>
      <Stage>
        <Arrows items={items} />
        <Toks tk={tokensOf(pos, (n) => (n === 6 ? { stroke: AMB, fill: '#fff6e0' } : {}))} />
        <line x1={445 - 28} y1={649 - 40} x2={445 + 28} y2={649 + 40} stroke={RED} strokeWidth={6} strokeDasharray="10 8" opacity={cutO} />
        <Scissors x={425} y={700} rot={-30} o={cutO} />
      </Stage>
      <Tx x={100} y={440} start={at(scene, 1, 0.1)} tex={'120\\text{ lines: }0\\text{ drops }1,\\quad 4\\text{ drops }1'} size={48} />
      <Tx x={100} y={505} start={at(scene, 2, 0.1)} tex={'1\\text{ drop: }2^5-6=26,\\quad 3\\text{ drops: }26'} size={48} />
      <Tx x={100} y={575} start={at(scene, 3, 0.1)} tex={'120-1-1-26-26=66'} size={54} />
      <Tx x={100} y={665} start={at(scene, 4, 0.1)} tex={'\\dfrac{66}{120}'} size={54} color={GREEN} />
      <Tx x={215} y={665} start={at(scene, 4, 0.55)} tex={'=\\dfrac{11}{20}'} size={54} color={GREEN} />
      {f >= s4 && (
        <>
          <Sequence from={s4} durationInFrames={60} layout="none">
            <Audio src={CHIME} volume={0.3} />
          </Sequence>
          <div style={{ position: 'absolute', left: 1300, top: 400, width: 300, height: 300, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${pop(f, s4)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>11/20</div>
        </>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = ease(f, at(scene, 0, 0.4), 40);
  const { pos, arrows } = morph7(u);
  const items = arrows.map((ar) => ({ ...ar, dash: ar.b === 1 && u > 0.6, p: ease(f, 4, 10) }));
  const cutO = ease(f, at(scene, 0, 0.1), 10) * (1 - ease(f, at(scene, 0, 0.4), 10));
  const so = at(scene, 2, 0.1);
  const cardO = 1 - ease(f, so - 4, 8);
  return (
    <>
      <Gone end={so - 4}>
        <Stage>
          <Arrows items={items} />
          <Toks tk={tokensOf(pos, (n) => (n === 7 ? { stroke: AMB, fill: '#fff6e0' } : {}))} />
          <line x1={560} y1={672} x2={560} y2={748} stroke={RED} strokeWidth={6} strokeDasharray="10 8" opacity={cutO} />
          <Scissors x={560} y={768} o={cutO} />
        </Stage>
        <Words x={650} y={440} start={at(scene, 0, 0.75)} w={420} size={44} color={VIO} align="center">cut after the tallest</Words>
        <Card x={100} y={560} w={820} h={240} start={at(scene, 1, 0.1)} border={GREEN} />
        <Words x={140} y={580} start={at(scene, 1, 0.15)} w={740} size={54} color={GREEN} weight={900}>grow the lines</Words>
        <Tx x={140} y={670} start={at(scene, 1, 0.3)} tex={'1,\\quad 26,\\quad 66,\\quad 26,\\quad 1'} size={62} />
        <Card x={1000} y={560} w={820} h={240} start={at(scene, 1, 0.5)} border={VIO} />
        <Words x={1040} y={580} start={at(scene, 1, 0.55)} w={740} size={54} color={VIO} weight={900}>or flip them in a mirror</Words>
        <Tx x={1040} y={670} start={at(scene, 1, 0.7)} tex={'2\\text{ drops}\\leftrightarrow3\\text{ drops}'} size={54} />
      </Gone>
      <SignOff start={so} text="Keep exploring!" />
      <div style={{ display: 'none' }}>{cardO}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(<>Seven people in a circle, random order. What is the probability of exactly 3 drops?</>, true),
  'sol1-cut': Sol1Cut,
  'sol1-count': Sol1Count,
  'sol1-grow': Sol1Grow,
  'sol1-table': Sol1Table,
  'sol2-mirror': Sol2Mirror,
  'sol2-ends': Sol2Ends,
  traps: Traps,
  variant: Variant,
  try2: Pause(<>Now six people in a circle. What is the probability of exactly 3 drops?</>, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the seven-person circle with one example drop. No answer.
export const Thumb: React.FC = () => {
  const cf = circleFig(ORDER7, 260);
  const items = cf.arrows.map((ar, i) => (i === 1 ? { ...ar, color: RED, lab: true } : ar));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Exactly', '3 Drops?']}>
      <svg viewBox="215 80 690 700" style={{ width: '100%', height: 640 }}>
        <Arrows items={items.map((a) => ({ ...a, p: 1 }))} />
        <Toks tk={tokensOf(cf.pos)} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
