// Fun Math, long video: iterated function systems, from the chaos game to the Barnsley fern (~10 min).
// The fractal maths (maps, dice, zooms) is in ./ifs.tsx, shared with ./short; every number is recomputed in ./verify.py.
import { cloneElement, createContext, isValidElement, useContext } from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, mulberry32, pop, range } from '../../lib/anim';
import { AI, AIPanel, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SFX, Sfx } from '../../lib/Short';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { ABC, AMBER, BLUE, CARPET, Cv, DRAGON, Die, DieArt, FERN, GREEN, H, KOCH, PINK, SIER, SQ, TRI, ap, banCells, chaos, chaosBan, copies, drawDots, drawSier, fillPath, imageOf, partway, px, swirl, toCorners, view, zoomInto, type Dots, type M, type V2, type View } from './ifs';

export const SLUG = '2026-12-30-dice-drew-a-fern';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mid = (p: V2, q: V2): V2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const FERN_COLORS = [GREEN, AMBER, BLUE, PINK];
const fernColor = (k: number) => FERN_COLORS[k % 4];
const greens = (k: number) => ['#3fe08f', '#8dffb8', '#5dffb0', '#d6ffb0'][k % 4];

// ---------- language: the Chinese cut (../<slug>-zh/Composition.tsx) provides its text table and font, English shows as written ----------
export const Lang = createContext<{ font?: string; text: (t: string) => string }>({ text: (t) => t });
const translate = (n: React.ReactNode, text: (t: string) => string): React.ReactNode => {
  if (typeof n === 'string' || typeof n === 'number') return text(String(n));
  if (Array.isArray(n)) return n.every((x) => typeof x === 'string' || typeof x === 'number') ? text(n.join('')) : n.map((x, i) => { const y = translate(x, text); return isValidElement(y) ? cloneElement(y, { key: i }) : y; });
  if (isValidElement<{ children?: React.ReactNode }>(n) && n.props.children !== undefined && n.type !== Tr) return cloneElement(n, {}, translate(n.props.children, text));
  return n;
};
const Tr: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{translate(children, useContext(Lang).text)}</>;

// ---------- dots (seeded once) ----------
const FERN_DOTS = chaos(FERN, 60000, 7, [0, 0]);
const LEAF = FERN[1]; // the lowest left leaf
const LEAF_DOTS = imageOf(FERN_DOTS, LEAF);
const LEAF2_DOTS = imageOf(LEAF_DOTS, LEAF);
const SIER_DOTS = chaos(SIER, 10000, 5);

const BAN_DOTS = [0, 1, 2].map((ban) => chaosBan(ban, 42000, 9)); // 0 = same corner, 1 = next corner, 2 = opposite corner

// ---------- helpers ----------
/** Heading of the pause cards: which of the four challenges this is. */
const challenge = (n: number) => <span style={{ whiteSpace: 'nowrap', color: AMBER }}><Tr>Challenge {n}/4</Tr></span>;
const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = true, out = true, children }) => {
  const f = useCurrentFrame(), { font } = useContext(Lang);
  return (
    <AIPanel style={font ? { fontFamily: font } : undefined}>
      <AbsoluteFill style={{ opacity: (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 8, 8) : 1) }}>{children}</AbsoluteFill>
    </AIPanel>
  );
};
const Lab: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; left?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start = -20, end = INF, size = 56, color = '#fff', left, style, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? 0 : -50}%, -50%) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1.15, color, ...style }}><Tr>{children}</Tr></div>
  );
};
const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; size?: number; left?: boolean; children: React.ReactNode }> = ({ x, y, start = -20, end = INF, color, size = 54, left, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? 0 : -50}%, -50%) scale(${pop(f, start)})`, transformOrigin: left ? '0 50%' : '50% 50%', opacity: 1 - ease(f, end - 8, 8), whiteSpace: 'nowrap', background: 'rgba(12,14,44,0.82)', border: `4px solid ${color}`, color, borderRadius: 999, padding: '10px 36px', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 18 }}><Tr>{children}</Tr></div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;
const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity, overflow: 'visible' }}>{children}</svg>;
const poly = (ctx: CanvasRenderingContext2D, pts: V2[], stroke: string, width = 5, fill?: string) => {
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.stroke();
};
const NAMES = ['A', 'B', 'C'];
/** Big corner letter just outside a corner. */
const Corners: React.FC<{ v: View; corners?: V2[]; size?: number; hot?: (i: number) => number }> = ({ v, corners = TRI, size = 72, hot = () => 0 }) => {
  const c = px(v, [corners.reduce((a, p) => a + p[0], 0) / corners.length, corners.reduce((a, p) => a + p[1], 0) / corners.length]);
  return (
    <>
      {corners.map((p, i) => {
        const [X, Y] = px(v, p), L = Math.hypot(X - c[0], Y - c[1]);
        return <div key={i} style={{ position: 'absolute', left: X + ((X - c[0]) / L) * 50, top: Y + ((Y - c[1]) / L) * 42, transform: `translate(-50%,-50%) scale(${1 + 0.45 * hot(i)})`, fontSize: size, fontWeight: 900, color: corners.length === 3 ? ABC[i] : '#fff', textShadow: hot(i) ? `0 0 30px ${ABC[i % 3]}` : undefined }}>{corners.length === 3 ? NAMES[i] : ''}</div>;
      })}
    </>
  );
};

// ---------- shapes for the copy machine, in a box 1 wide and H tall ----------
const shape = (build: (p: Path2D) => void) => { let c: Path2D | null = null; return () => { if (!c) { c = new Path2D(); build(c); } return c; }; };
const TRIANGLE = shape((p) => { p.moveTo(0, 0); p.lineTo(1, 0); p.lineTo(0.5, H); p.closePath(); });
const UNIT = shape((p) => p.rect(0, 0, 1, 1));
const CAT = shape((p) => {
  p.moveTo(0.17, 0.84); p.lineTo(0.39, 0.67); p.quadraticCurveTo(0.5, 0.7, 0.61, 0.67); p.lineTo(0.83, 0.84);
  p.quadraticCurveTo(0.9, 0.6, 0.87, 0.4); p.bezierCurveTo(0.84, 0.12, 0.64, 0.05, 0.5, 0.05); p.bezierCurveTo(0.36, 0.05, 0.16, 0.12, 0.13, 0.4); p.quadraticCurveTo(0.1, 0.6, 0.17, 0.84); p.closePath();
  for (const x of [0.34, 0.66]) { p.moveTo(x + 0.055, 0.44); p.ellipse(x, 0.44, 0.055, 0.085, 0, 0, 7); }
  p.moveTo(0.45, 0.29); p.lineTo(0.55, 0.29); p.lineTo(0.5, 0.23); p.closePath();
  p.moveTo(0.36, 0.2); p.quadraticCurveTo(0.43, 0.1, 0.5, 0.19); p.quadraticCurveTo(0.57, 0.1, 0.64, 0.2); p.quadraticCurveTo(0.57, 0.14, 0.5, 0.215); p.quadraticCurveTo(0.43, 0.14, 0.36, 0.2); p.closePath();
});
const STAR = shape((p) => { range(10).forEach((i) => { const r = i % 2 ? 0.25 : 0.47, a = Math.PI / 2 + (i * Math.PI) / 5; p[i ? 'lineTo' : 'moveTo'](0.5 + r * Math.cos(a), 0.4 + r * Math.sin(a)); }); p.closePath(); });
const HEART = shape((p) => { p.moveTo(0.5, 0.04); p.bezierCurveTo(0.05, 0.35, 0.02, 0.6, 0.18, 0.75); p.bezierCurveTo(0.32, 0.88, 0.47, 0.78, 0.5, 0.64); p.bezierCurveTo(0.53, 0.78, 0.68, 0.88, 0.82, 0.75); p.bezierCurveTo(0.98, 0.6, 0.95, 0.35, 0.5, 0.04); p.closePath(); });
const SQUARE = shape((p) => p.rect(0.08, 0.02, 0.83, 0.83));
/** Picture after `n` rounds; `ts` = how far each of the next three copies has moved (0 = still the whole picture). */
const machine = (ctx: CanvasRenderingContext2D, v: View, path: Path2D, n: number, ts: number[] = [0, 0, 0], solo = '#dfe6ff') => {
  const any = Math.max(...ts);
  ctx.globalAlpha = 1 - ease(any, 0.05, 0.25);
  if (ctx.globalAlpha > 0) copies(v, SIER, n, (w, k) => fillPath(ctx, w, path, k < 0 ? solo : ABC[k]));
  ts.forEach((t, i) => {
    if (t <= 0) return;
    ctx.globalAlpha = 0.9 * Math.min(1, t * 4);
    copies(partway(v, SIER[i], t), SIER, n, (w) => fillPath(ctx, w, path, ABC[i]));
  });
  ctx.globalAlpha = 1;
};
/** Same, from a running round number u (2.5 = halfway into round 3). */
const machineAt = (ctx: CanvasRenderingContext2D, v: View, path: Path2D, u: number) => { const n = Math.floor(u), t = u - n; machine(ctx, v, path, n, [t, t, t]); };

// ---------- intro ----------
const BIG_FERN = (f: number) => view([0.35, 5], 960, 455, 143 + f * 0.03, 76 + f * 0.006);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), l1 = at(scene, 1), { font } = useContext(Lang);
  return (
    <AIPanel style={font ? { fontFamily: font } : undefined}>
      <Cv glow={10} draw={(ctx) => drawDots(ctx, FERN_DOTS, BIG_FERN(f), { n: interpolate(f, [0, 150, l1], [5000, 14000, 60000], clamp), size: 2.6, color: greens, alpha: 0.75 })} />
      {range(3).map((i) => <Die key={i} x={130 + i * 130} y={i % 2 ? 235 : 215} size={52} n={[3, 6, 1][i]} start={Math.floor(Math.max(0, f - i * 9) / 36) * 36 + i * 9} dur={24} color={ABC[i]} />)}
      <Lab x={1600} y={215} start={l1 + 4} size={96} color={AMBER}>But how?</Lab>
      <Sfx at={2} src={SFX.whoosh} volume={0.2} />
    </AIPanel>
  );
};

/** The promise that keeps people watching: challenge 4 stays blurred until the end. */
const Tease: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), last = at(scene, 1, 0.02), t = ease(f, last, 22), SZ = 330;
  return (
    <Dark scene={scene}>
      {range(4).map((i) => {
        const star = i === 3, x = star ? lerp(1560, 960, t) : 360 + i * 400, sc = pop(f, 4 + i * 7) * (star ? 1 + 0.75 * t : 1 - 0.3 * t);
        return (
          <div key={i} style={{ position: 'absolute', left: x - SZ / 2, top: lerp(430, star ? 445 : 430, t) - SZ / 2, width: SZ, height: SZ, borderRadius: 34, overflow: 'hidden', scale: String(sc), opacity: star ? 1 : 1 - t, background: 'rgba(12,14,44,0.85)', border: `5px solid ${four(i)}`, boxShadow: star ? `0 0 ${60 * t}px ${PINK}` : undefined }}>
            {star && <Cv w={SZ} h={SZ} draw={(ctx) => drawDots(ctx, BAN_DOTS[0], view([0.5, 0.5], SZ / 2 - 5, SZ / 2 - 5, 290), { size: 3, alpha: 0.8 * t, color: four })} style={{ filter: 'blur(20px)' }} />}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: star ? '#fff' : four(i), textShadow: star ? '0 0 30px rgba(5,8,30,0.9)' : undefined }}>{star && t > 0.5 ? '?' : i + 1}</div>
          </div>
        );
      })}
      <Lab x={960} y={175} size={76} end={last}>4 challenges</Lab>
      <Lab x={1545} y={400} size={76} start={at(scene, 1, 0.35)} color={AMBER}>1 banned move</Lab>
      <Lab x={375} y={400} size={76} start={at(scene, 1, 0.75)} color={PINK}>What is it?</Lab>
      {range(4).map((i) => <Sfx key={i} at={4 + i * 7} src={SFX.click} volume={0.22} />)}
      <Sfx at={last} src={SFX.whoosh} volume={0.25} />
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), l1 = at(scene, 1), w = [0.3, 0.42, 0.52].map((t) => at(scene, 1, t));
  return (
    <Dark scene={scene}>
      {f < l1 + 10 && <div style={{ opacity: 1 - ease(f, l1, 10) }}><Cv glow={10} draw={(ctx) => drawDots(ctx, FERN_DOTS, BIG_FERN(260 + f), { size: 2.6, color: greens, alpha: 0.75 })} /></div>}
      <Cv draw={(ctx) => {
        [0, 1, 2].forEach((i) => {
          const t = ease(f, w[i], 24); if (t <= 0) return;
          const v = view([0.5, 0.5], 380 + i * 580, 430, 380), sq = (w: View, k: number) => fillPath(ctx, w, UNIT(), four(k));
          ctx.globalAlpha = 0.35; poly(ctx, SQ_FRAME.map((p) => px(v, p)), '#8fa8ff', 4); ctx.globalAlpha = 0.95;
          // squares here, not triangles: the chaos-game guess comes later
          if (i === 0) sq(partway(v, CARPET[0], t), 0);
          if (i === 1) CARPET.forEach((m, k) => sq(partway(v, m, t), k));
          if (i === 2) copies(v, CARPET, Math.min(4, 1 + Math.floor((f - w[2]) / 14)), sq);
          ctx.globalAlpha = 1;
        });
      }} />
      {['Shrink', 'Copy', 'Repeat'].map((t, i) => <Lab key={t} x={380 + i * 580} y={735} start={w[i]} size={100} color={ABC[i]}>{t}</Lab>)}
      {w.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.25} />)}
    </Dark>
  );
};

// ---------- the chaos game ----------
const GV = view([0.5, H / 2], 640, 480, 720);
const P0: V2 = [0.47, 0.28];
const ROLLS = [{ n: 3, c: 1 }, { n: 6, c: 2 }, { n: 1, c: 0 }];
const PATH: V2[] = ROLLS.reduce<V2[]>((ps, r) => [...ps, mid(ps[ps.length - 1], TRI[r.c])], [P0]);
const Game: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), roll = [3, 4, 5].map((l) => at(scene, l)), go = [at(scene, 3, 0.5), at(scene, 4, 0.55), at(scene, 5, 0.22)];
  const rows = [['1', '2'], ['3', '4'], ['5', '6']];
  return (
    <Dark scene={scene}>
      <Cv draw={(ctx) => poly(ctx, TRI.map((p) => px(GV, p)), '#c9d2ff', 6, 'rgba(143,168,255,0.10)')} />
      <Svg>
        {ROLLS.map((r, i) => {
          const a = px(GV, PATH[i]), b = px(GV, TRI[r.c]), o = ease(f, go[i] - 10, 10) * (1 - 0.75 * ease(f, go[i + 1] ?? INF, 10));
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={ABC[r.c]} strokeWidth={6} strokeDasharray="6 16" strokeLinecap="round" opacity={o} />;
        })}
        {PATH.map((p, i) => {
          const s = i ? go[i - 1] : at(scene, 1, 0.12), t = i ? ease(f, s, 26) : 1;
          if (f < s) return null;
          const a = px(GV, i ? PATH[i - 1] : p), b = px(GV, p), X = lerp(a[0], b[0], t), Y = lerp(a[1], b[1], t) - 60 * Math.sin(t * Math.PI) * (i ? 1 : 0);
          return <circle key={i} cx={X} cy={Y} r={18 * (i ? 1 : pop(f, s))} fill={i ? ABC[ROLLS[i - 1].c] : '#fff'} style={{ filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.8))' }} />;
        })}
      </Svg>
      {ROLLS.map((r, i) => { const m = px(GV, PATH[i + 1]); return <Lab key={i} x={m[0] + [-125, -135, 125][i]} y={m[1] + [42, 0, 46][i]} start={go[i] + 24} end={go[i + 1] ?? INF} size={48} color={ABC[r.c]}>halfway</Lab>; })}
      <Corners v={GV} hot={(i) => Math.max(...ROLLS.map((r, j) => (r.c === i ? ease(f, roll[j] + 12, 10) * (1 - ease(f, (roll[j + 1] ?? INF) - 10, 10)) : 0)))} />
      {rows.map((ns, i) => {
        const s = at(scene, 2, i / 3 + 0.02); if (f < s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 1220, top: 420 + i * 145, display: 'flex', alignItems: 'center', gap: 26, transform: `scale(${pop(f, s)})`, transformOrigin: '0 50%' }}>
            {ns.map((n) => <svg key={n} width={112} height={112} viewBox="-112 -112 224 224"><DieArt n={+n} color={ABC[i]} /></svg>)}
            <span style={{ fontSize: 72, fontWeight: 900, color: ABC[i], marginLeft: 20 }}>→ {NAMES[i]}</span>
          </div>
        );
      })}
      {f >= at(scene, 1, 0.45) && f < roll[0] && <Die x={1450} y={250} size={105} n={3} start={at(scene, 1, 0.45)} dur={26} />}
      {ROLLS.map((r, i) => f >= roll[i] && f < (roll[i + 1] ?? INF) && <Die key={i} x={1450} y={250} size={105} n={r.n} start={roll[i]} dur={16} color={ABC[r.c]} />)}
      {roll.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.25} />)}
      {go.map((s) => <Sfx key={s} at={s} src={SFX.whoosh} volume={0.16} />)}
    </Dark>
  );
};

// ---------- guess ----------
const scatter = (n: number, seed: number, fn: (r: () => number, i: number) => V2) => { const r = mulberry32(seed); return range(n).map((i) => fn(r, i)); };
export const GUESS: V2[][] = [
  scatter(420, 3, (r) => { const a = r() * 7, q = Math.sqrt(r()) * 95; return [q * 1.5 * Math.cos(a), q * Math.sin(a)]; }),
  scatter(1500, 4, (r) => { let a = r(), b = r(); if (a + b > 1) { a = 1 - a; b = 1 - b; } return [(a + b / 2 - 0.5) * 220, 95 - b * 190]; }),
  scatter(420, 5, (r, i) => { const a = r() * 7, q = r() * 38; return [[-90, 90, 0][i % 3] + q * Math.cos(a), [62, 62, -62][i % 3] + q * Math.sin(a)]; }),
  [],
];
const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Dark scene={scene}>
      <Lab x={610} y={165} size={72}>10,000 jumps later…</Lab>
      {['A random cloud', 'A solid triangle', 'Three clumps', 'Something else?'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 90 + (i % 2) * 540, top: 230 + Math.floor(i / 2) * 310, width: 510, height: 290, borderRadius: 30, background: 'rgba(12,14,44,0.7)', border: `4px solid ${[...ABC, PINK][i]}`, scale: String(pop(f, 4 + i * 5)) }}>
          <svg width={502} height={205} viewBox="-251 -102 502 205">
            {GUESS[i].map(([x, y], j) => <circle key={j} cx={x} cy={y} r={2.6} fill={[...ABC, PINK][i]} />)}
            {i === 3 && <text y={58} textAnchor="middle" fontSize={170} fontWeight={900} fill={PINK}>?</text>}
          </svg>
          <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}><Tr>{t}</Tr></div>
        </div>
      ))}
      <Countdown scene={scene} seconds={5} x={1530} y={500} tick={TICK} label={challenge(1)} />
    </Dark>
  );
};

// ---------- reveal + endless zoom ----------
const CENTER = view([0.5, H / 2], 960, 474, 725);
const TARGET: V2 = range(40).reduce<V2>((p, i) => ap(SIER[[2, 1, 0][i % 3]], p), [0.3, 0.3]);
const glowColor = (X: number, Y: number) => `hsl(${150 + (X / 1920) * 110 + (Y / 1080) * 60}, 95%, 70%)`;
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), l = [0, 1, 2, 3].map((i) => at(scene, i));
  const n = Math.round(f < l[1] ? interpolate(f, [4, 30], [3, 50], clamp) : f < l[2] ? interpolate(f, [l[1], l[1] + 30], [50, 500], clamp) : interpolate(f, [l[2], l[2] + 70], [500, 10000], clamp));
  const size = interpolate(f, [l[1], l[1] + 20, l[2], l[2] + 60], [13, 8, 8, 3.4], clamp);
  const z0 = at(scene, 3, 0.42), z = interpolate(f, [z0, scene.frames], [0, 7], clamp) , fade = ease(f, z0 - 14, 14);
  const from = px(CENTER, TARGET), k = ease(f, z0, 80);
  return (
    <Dark scene={scene}>
      {fade < 1 && <div style={{ opacity: 1 - fade }}><Cv glow={8} draw={(ctx) => { ctx.globalAlpha = 0.5; poly(ctx, TRI.map((p) => px(CENTER, p)), '#8fa8ff', 3); drawDots(ctx, SIER_DOTS, CENTER, { n, size, alpha: 0.95 }); }} /></div>}
      {fade > 0 && <div style={{ opacity: fade }}><Cv draw={(ctx) => drawSier(ctx, view(TARGET, lerp(from[0], 960, k), lerp(from[1], 470, k), 725 * 2 ** z), glowColor, 9)} /></div>}
      <Chip x={1610} y={200} color={AMBER} end={z0}>{n.toLocaleString('en-US')} dots</Chip>
      <Lab x={1590} y={330} start={l[3]} end={z0} size={56} left={false}>Sierpinski<br />triangle</Lab>
      <Chip x={1620} y={200} start={z0 + 10} color={GREEN}>zoom × {Math.round(2 ** z).toLocaleString('en-US')}</Chip>
      <Chime start={l[2] + 70} />
      <Sfx at={z0} src={SFX.whoosh} volume={0.25} />
    </Dark>
  );
};

// ---------- why the holes ----------
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t);
  const solid = a(0, 0.62), tA = ease(f, a(1, 0.42), 45), tB = ease(f, a(2, 0.05), 36), tC = ease(f, a(2, 0.62), 36);
  const again = ease(f, a(4, 0.05), 45), later = [0.3, 0.52, 0.76, 0.84, 0.92].map((t) => ease(f, a(5, t), 22));
  const u = 2 + later.reduce((x, y) => x + y, 0), dice = a(6);
  const hole = TRI.map((p, i) => mid(p, TRI[(i + 1) % 3]));
  const count = f < a(4, 0.5) ? 3 : f < a(5, 0.34) ? 9 : f < a(5, 0.58) ? 27 : 81;
  const nDots = interpolate(f, [dice, a(6, 0.8)], [0, 10000], clamp);
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        ctx.globalAlpha = 0.6; poly(ctx, TRI.map((p) => px(CENTER, p)), '#8fa8ff', 4); ctx.globalAlpha = 1;
        if (f < solid + 12) { ctx.globalAlpha = 1 - ease(f, solid, 12); drawDots(ctx, SIER_DOTS, CENTER, { size: 3.4, alpha: 0.9 * (1 - ease(f, solid, 12)) }); }
        if (f >= solid && f < a(4)) {
          ctx.save(); ctx.globalAlpha = ease(f, solid, 12) * (f < a(1, 0.42) ? 0.9 : 0.22 * (1 - ease(f, a(3), 14))); fillPath(ctx, CENTER, TRIANGLE(), '#dfe6ff'); ctx.restore();
          [tA, tB, tC].forEach((t, i) => { if (t > 0) { ctx.globalAlpha = 0.92 * Math.min(1, t * 5); fillPath(ctx, partway(CENTER, SIER[i], t), TRIANGLE(), ABC[i]); ctx.globalAlpha = 1; } });
        }
        if (f >= a(4) && f < a(5, 0.05)) machine(ctx, CENTER, TRIANGLE(), 1, [again, again, again]);
        if (f >= a(5, 0.05) && f < dice + 14) { ctx.globalAlpha = 1; machineAt(ctx, CENTER, TRIANGLE(), u); }
        if (f >= dice) { ctx.clearRect(0, 0, 1920, 1080); poly(ctx, TRI.map((p) => px(CENTER, p)), 'rgba(143,168,255,0.6)', 4); drawDots(ctx, SIER_DOTS, CENTER, { n: nDots, size: 3.4, alpha: 0.95 }); }
        const pulse = f < solid ? ease(f, 10, 10) : f >= a(3, 0.5) && f < a(4) ? 1 : 0;
        if (pulse) { ctx.setLineDash([16, 12]); ctx.globalAlpha = pulse * (0.7 + 0.3 * Math.sin(f / 5)); poly(ctx, hole.map((p) => px(CENTER, p)), PINK, 8); ctx.setLineDash([]); ctx.globalAlpha = 1; }
      }} />
      <Corners v={CENTER} hot={(i) => (i === 0 ? ease(f, a(1, 0.3), 10) * (1 - ease(f, a(2), 10)) : i === 1 ? ease(f, a(2), 10) * (1 - ease(f, a(2, 0.6), 10)) : ease(f, a(2, 0.6), 10) * (1 - ease(f, a(3), 10)))} />
      {f < solid && <Lab x={960} y={590} start={10} size={150} color={PINK}>?</Lab>}
      <Lab x={960} y={565} start={a(3, 0.5)} end={a(4)} size={52} color={PINK} style={{ textAlign: 'center' }}>nobody<br />here!</Lab>
      <Chip x={330} y={330} start={a(1, 0.45)} end={a(3)} color={GREEN}>½ size</Chip>
      <Chip x={1610} y={250} start={a(3)} end={dice} color={AMBER}>{f >= a(5, 0.88) ? 'and on, and on…' : `${count} triangles`}</Chip>
      <Chip x={1610} y={250} start={dice + 6} color={AMBER}>dice: which copy</Chip>
      <Chip x={1610} y={370} start={a(6, 0.62)} color={GREEN}>rule: the pattern</Chip>
      {f >= dice && <Die x={330} y={330} size={100} n={[3, 6, 1, 5, 2, 4][Math.floor((f - dice) / 24) % 6]} start={dice + Math.floor((f - dice) / 24) * 24} dur={14} />}
      {[a(1, 0.42), a(2, 0.05), a(2, 0.62), a(4, 0.05)].map((s) => <Sfx key={s} at={s} src={SFX.whoosh} volume={0.2} />)}
      {[0.3, 0.52, 0.76].map((t) => <Sfx key={t} at={a(5, t)} src={SFX.click} volume={0.22} />)}
    </Dark>
  );
};

// ---------- the copy machine ----------
const MV = view([0.5, H / 2], 760, 480, 780);
const PANELS = [STAR, HEART, SQUARE];
const BOX: V2[] = [[0, 0], [1, 0], [1, H], [0, H]];
const lerpView = (p: View, q: View, t: number) => p.map((v, i) => lerp(v, q[i], t)) as unknown as View;
const IN = view([0.5, H / 2], 420, 505, 620), OUT = view([0.5, H / 2], 1500, 505, 620), SMALL = view([0.5, H / 2], 960, 505, 310);
const SLOTS = SIER.map((m) => partway(OUT, m));
/** The three steps, slowly: shrink the picture in the middle, paste it three times, then carry the result back to the start. */
const Machine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t);
  // one entry per round: when the picture shrinks, when each copy is pasted, when the result goes back in, frames per move
  const R = [
    { shrink: a(2, 0.25), paste: [a(3, 0.45), a(3, 0.65), a(3, 0.85)], back: a(4, 0.5), d: 30 },
    { shrink: a(5, 0.6), paste: [a(6, 0.15), a(6, 0.27), a(6, 0.39)], back: a(7, 0.02), d: 24 },
    { shrink: a(7, 0.35), paste: [a(7, 0.58), a(7, 0.66), a(7, 0.74)], back: INF, d: 18 },
  ];
  const n = R.findIndex((r) => f < r.back + r.d), r = R[n], back = ease(f, r.back, r.d), s = ease(f, r.shrink, r.d), p = r.paste.map((q) => ease(f, q, r.d));
  const step = f < a(2) ? -1 : f < a(3) ? 0 : f < a(4) ? 1 : f < a(5) ? 2 : f < a(6) ? 0 : f < a(7) ? 1 : f < R[2].shrink ? 2 : f < R[2].paste[0] ? 0 : 1;
  const lit = (i: number) => (f < a(8) ? step === i : f >= a(8, 0.4 + i * 0.18)); // the recap lights all three
  const cats = p[2] === 1 ? 3 ** (n + 1) : 0;
  const pic = (ctx: CanvasRenderingContext2D, v: View, depth: number, alpha: number, color?: string) => {
    if (alpha <= 0) return;
    ctx.globalAlpha = 0.5 * alpha; poly(ctx, BOX.map((q) => px(v, q)), color ?? '#c9d2ff', 4);
    ctx.globalAlpha = alpha; copies(v, SIER, depth, (w, k) => fillPath(ctx, w, CAT(), color ?? (k < 0 ? '#dfe6ff' : ABC[k])));
    ctx.globalAlpha = 1;
  };
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        [IN, OUT].forEach((v) => { ctx.globalAlpha = 0.5; poly(ctx, BOX.map((q) => px(v, q)), '#8fa8ff', 5, 'rgba(12,14,44,0.6)'); });
        ctx.globalAlpha = 1;
        pic(ctx, IN, n, ease(f, a(1, 0.3), 12) * (1 - back) * (s > 0 ? 1 - 0.65 * s : 1));
        if (s > 0 && p[2] < 1) pic(ctx, lerpView(IN, SMALL, s), n, 1);
        if (back > 0) pic(ctx, lerpView(OUT, IN, back), n + 1, 1);
        else p.forEach((t, i) => { if (t > 0) pic(ctx, lerpView(SMALL, SLOTS[i], t), n, 1, ABC[i]); });
      }} />
      <Lab x={960} y={90} size={84} end={a(2)}>Copy Machine</Lab>
      {f >= a(2) && ['Shrink', 'Copy', 'Repeat'].map((w, i) => (
        <div key={w} style={{ position: 'absolute', left: 1090 + (i - 1) * 400, top: 95, transform: `translate(-50%, -50%) scale(${lit(i) ? 1.08 : 0.92})`, opacity: lit(i) ? 1 : 0.4, whiteSpace: 'nowrap', border: `5px solid ${ABC[i]}`, borderRadius: 999, padding: '6px 38px', fontSize: 62, fontWeight: 900, color: lit(i) ? '#1a1640' : ABC[i], background: lit(i) ? ABC[i] : 'rgba(12,14,44,0.82)' }}>{i + 1}. <Tr>{w}</Tr></div>
      ))}
      <Lab x={420} y={200} size={56}>IN</Lab><Lab x={1500} y={200} size={56}>OUT</Lab>
      <Lab x={960} y={300} size={60} start={a(2, 0.45)} end={a(3)} color={GREEN}>½ size</Lab>
      <Lab x={960} y={300} size={60} start={a(4, 0.45)} end={a(5)} color={BLUE}>← back in</Lab>
      <Lab x={960} y={300} size={44} start={a(5, 0.3)} end={a(6)} color={GREEN}>1 whole picture</Lab>
      {cats > 0 && back === 0 && <Lab x={1500} y={815} size={64} color={AMBER}>{cats} cats</Lab>}
      {R.flatMap((q) => [q.shrink, ...q.paste, q.back]).filter((q) => q < INF).map((q) => <Sfx key={q} at={q} src={SFX.whoosh} volume={0.16} />)}
    </Dark>
  );
};
/** The same machine, left running. */
const Run: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), l2 = a(2);
  const u = 3 + range(5).reduce((s, i) => s + ease(f, a(0, 0.12 + i * 0.17), 16), 0), round = Math.round(u);
  const v5 = interpolate(f, [a(2, 0.3), a(2, 0.95)], [0, 6], clamp), vu = Math.floor(v5) + ease(v5 % 1, 0, 0.85);
  return (
    <Dark scene={scene}>
      {f < l2 && (
        <>
          <Cv glow={6} draw={(ctx) => machineAt(ctx, MV, CAT(), u)} />
          <Chip x={1540} y={300} color={AMBER}>round {round}</Chip>
          <Lab x={1540} y={440} size={80}>{(3 ** round).toLocaleString('en-US')} cats</Lab>
          <Lab x={1540} y={580} start={a(1, 0.8)} size={64} color={GREEN}>same triangle!</Lab>
        </>
      )}
      {f >= l2 && (
        <>
          <Cv glow={6} draw={(ctx) => PANELS.forEach((p, i) => machineAt(ctx, view([0.5, H / 2], 360 + i * 600, 480, 540), p(), vu))} />
          <Lab x={960} y={175} start={a(2, 0.55)} end={a(3, 0.45)} size={64}>different start, same triangle</Lab>
          <Lab x={960} y={175} start={a(3, 0.5)} size={72} color={AMBER}>The pattern lives in the rules</Lab>
        </>
      )}
      <Sfx at={a(2, 0.3)} src={SFX.whoosh} volume={0.2} />
      <Chime start={a(1, 0.95)} />
    </Dark>
  );
};

const NameIt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), s = [1, 2, 3].map((i) => at(scene, i, 0.2));
  return (
    <Dark scene={scene}>
      <Cv draw={(ctx) => { ctx.globalAlpha = 0.16; drawSier(ctx, view(TARGET, 960, 500, 1500 * 2 ** ((f / 110) % 3)), glowColor, 8); ctx.globalAlpha = 1; }} />
      {['Iterated', 'Function', 'System'].map((w, i) => (
        <div key={w}>
          <Lab x={150} y={240 + i * 210} left start={6 + i * 14} size={120} color={ABC[i]}>{w}</Lab>
          <Lab x={800} y={246 + i * 210} left start={s[i] + 6} size={64}>{['= again and again', '= a rule that moves every point', '= a team of rules'][i]}</Lab>
        </div>
      ))}
      <Chime start={at(scene, 0, 0.98)} />
    </Dark>
  );
};

// ---------- the rule in numbers ----------
const CELL = 80, GX = 230, GY = 810;
const NV = view([0, 0], GX, GY, CELL);
const COR: V2[] = [[0, 0], [8, 0], [0, 8]];
const COR_DOTS = chaos(toCorners(COR), 9000, 5, [1, 1]);
const Plane: React.FC<{ start?: (i: number) => number }> = ({ start = () => -20 }) => (
  <>
    <Svg>
      {range(9).map((i) => <g key={i} stroke="rgba(170,185,255,0.28)" strokeWidth={2}><line x1={GX + i * CELL} y1={GY} x2={GX + i * CELL} y2={GY - 8 * CELL} /><line x1={GX} y1={GY - i * CELL} x2={GX + 8 * CELL} y2={GY - i * CELL} /></g>)}
      <path d={`M${GX} ${GY - 8 * CELL} V${GY} H${GX + 8 * CELL}`} fill="none" stroke="#fff" strokeWidth={5} />
    </Svg>
    <Cv style={{ opacity: 0.28 }} draw={(ctx) => drawDots(ctx, COR_DOTS, NV, { size: 3 })} />
    {COR.map((c, i) => { const [X, Y] = px(NV, c); return <Lab key={i} x={X + [-96, 104, 118][i]} y={Y + [-36, -36, -14][i]} start={start(i)} size={50} color={ABC[i]}>{NAMES[i]} ({c.join(', ')})</Lab>; })}
  </>
);
const Hop: React.FC<{ from: V2; to: V2; c: number; start: number; show?: number; endLabel?: boolean }> = ({ from, to, c, start, show = -20, endLabel = true }) => {
  const f = useCurrentFrame(); if (f < show) return null;
  const a = px(NV, from), b = px(NV, to), k = px(NV, COR[c]), t = ease(f, start, 30);
  return (
    <>
      <Svg>
        <line x1={a[0]} y1={a[1]} x2={k[0]} y2={k[1]} stroke={ABC[c]} strokeWidth={6} strokeDasharray="6 15" strokeLinecap="round" opacity={ease(f, start - 14, 10)} />
        <circle cx={a[0]} cy={a[1]} r={15} fill="#fff" />
        {t > 0 && <circle cx={lerp(a[0], b[0], t)} cy={lerp(a[1], b[1], t) - 50 * Math.sin(t * Math.PI)} r={17} fill={ABC[c]} style={{ filter: `drop-shadow(0 0 12px ${ABC[c]})` }} />}
      </Svg>
      <Lab x={a[0] + 80} y={a[1] - 36} size={50}>({from.join(', ')})</Lab>
      {endLabel && <Lab x={b[0] + 80} y={b[1] - 36} start={start + 24} size={50} color={ABC[c]}>({to.join(', ')})</Lab>}
    </>
  );
};
const TexRow: React.FC<{ y: number; start: number; end?: number; label?: string; color: string; tex: string; size?: number }> = ({ y, start, end, label, color, tex, size = 57 }) => (
  <Lab x={1080} y={y} left start={start} end={end}><span style={{ display: 'flex', alignItems: 'center', gap: 30, color }}>{label && <span style={{ fontSize: 54 }}>{label}</span>}<Tex tex={tex} size={size} color="#fff" /></span></Lab>
);
const MathScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), go = a(4, 0.45);
  return (
    <Dark scene={scene}>
      <Plane start={(i) => a(0, [0.25, 0.5, 0.75][i])} />
      <TexRow y={230} start={a(1)} label="→ A" color={GREEN} tex={'(x,\\;y)\\to\\left(\\tfrac{x}{2},\\;\\tfrac{y}{2}\\right)'} />
      <TexRow y={380} start={a(2)} label="→ B" color={AMBER} tex={'(x,\\;y)\\to\\left(\\tfrac{x}{2}+4,\\;\\tfrac{y}{2}\\right)'} />
      <Lab x={1240} y={500} left start={a(3, 0.2)} end={a(4)} size={56} color={AMBER}>4 = half of 8</Lab>
      {f >= a(4) && <Hop from={[2, 6]} to={[5, 3]} c={1} start={go} show={a(4, 0.12)} />}
      <TexRow y={560} start={a(4, 0.15)} color={AMBER} tex={'(2,\\;6)\\;\\xrightarrow{\\;\\div 2\\;}\\;(1,\\;3)'} />
      <TexRow y={690} start={go} color={AMBER} tex={'(1,\\;3)\\;\\xrightarrow{\\;+4\\;}\\;(5,\\;3)'} />
      <Sfx at={go} src={SFX.whoosh} volume={0.2} />
    </Dark>
  );
};
const Try: SceneComponent = ({ scene }) => (
  <Dark scene={scene}>
    <Plane />
    <Hop from={[6, 2]} to={[3, 5]} c={2} start={INF} />
    <Lab x={1430} y={175} size={64}>You are at (6, 2)</Lab>
    <Lab x={1430} y={265} size={64} start={at(scene, 0, 0.35)}>Jump halfway to <span style={{ color: BLUE }}>C</span></Lab>
    <Countdown scene={scene} seconds={5} x={1430} y={575} tick={TICK} label={challenge(2)} />
  </Dark>
);
const TryAns: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t), hit = a(1, 0.3);
  return (
    <Dark scene={scene}>
      <Plane />
      <Hop from={[6, 2]} to={[3, 5]} c={2} start={hit} />
      <TexRow y={250} start={a(0)} color={BLUE} tex={'(6,\\;2)\\;\\xrightarrow{\\;\\div 2\\;}\\;(3,\\;1)'} />
      <TexRow y={400} start={a(0, 0.6)} color={BLUE} tex={'(3,\\;1)\\;\\xrightarrow{\\;+4\\;}\\;(3,\\;5)'} />
      <Lab x={1240} y={510} left start={a(0, 0.7)} size={54} color={BLUE}>4 = half of 8, going up</Lab>
      <Chip x={1380} y={680} start={hit + 6} color={GREEN} size={96}>(3, 5) ✓</Chip>
      <Chime start={a(1, 1)} /><Confetti x={1380} y={680} start={a(1, 0.9)} seed={12} />
    </Dark>
  );
};

// ---------- dimension ----------
const Size: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), X = [340, 960, 1580], base = 610, U = 220;
  const g = [ease(f, a(0, 0.4), 36), ease(f, a(1, 0.3), 36), ease(f, a(2, 0.35), 36)], l4 = a(5);
  const lv = Math.min(8, Math.max(0, Math.floor((f - a(5, 0.1)) / 16)));
  const start = [a(0, 0.25), a(1), a(2)];
  return (
    <Dark scene={scene}>
      {f < l4 && <Cv glow={5} draw={(ctx) => {
        const sep = (t: number) => 10 * t;
        if (f >= start[0]) range(2).forEach((i) => { if (i && g[0] <= 0) return; ctx.globalAlpha = i ? g[0] : 1; ctx.fillStyle = ABC[i]; const x = X[0] - U + i * (U * g[0] + sep(g[0])); ctx.fillRect(x, base - 10, U - 4, 16); ctx.globalAlpha = 1; });
        if (f >= start[1]) range(4).forEach((i) => { if (i && g[1] <= 0) return; ctx.globalAlpha = i ? 0.9 * g[1] : 0.9; ctx.fillStyle = [...ABC, PINK][i]; const e = U * g[1] + sep(g[1]); ctx.fillRect(X[1] - U + (i % 2) * e, base - U - Math.floor(i / 2) * e, U, U); ctx.globalAlpha = 1; });
        if (f >= start[2]) range(3).forEach((i) => { if (i && g[2] <= 0) return; ctx.globalAlpha = i ? g[2] : 1; const o = view([0, 0], X[2] - U + SIER[i][4] * 2 * (U + 8) * g[2], base - SIER[i][5] * 2 * (U + 8) * g[2], U); drawSier(ctx, o, () => ABC[i], 9); ctx.globalAlpha = 1; });
      }} />}
      {f < l4 && ['2 copies', '4 copies', '3 copies'].map((t, i) => <Lab key={t} x={X[i]} y={690} start={[a(0, 0.6), a(1, 0.7), a(2, 0.7)][i]} size={72} color={i === 2 ? AMBER : '#fff'}>{t}</Lab>)}
      {f < l4 && ['2 = 2¹', '4 = 2²'].map((t, i) => <Lab key={t} x={X[i]} y={785} start={a(3, [0.25, 0.75][i])} size={64} color={GREEN}>{t} <span style={{ color: '#fff' }}>→ {i + 1}D</span></Lab>)}
      {f < l4 && <Lab x={X[2]} y={785} start={a(4, 0.6)} size={64} color={AMBER}>3 ≈ 2<sup style={{ fontSize: 44 }}>1.58</sup> → 1.58D</Lab>}
      {f >= l4 && (
        <>
          <Cv glow={6} draw={(ctx) => copies(CENTER, SIER, lv, (w, k) => fillPath(ctx, w, TRIANGLE(), k < 0 ? '#dfe6ff' : ABC[k]))} />
          <Chip x={1570} y={260} color={AMBER}>area × ¾ each round</Chip>
          <Lab x={1600} y={390} size={92}>{(100 * 0.75 ** lv).toFixed(0)}% left</Lab>
          <Lab x={1600} y={500} start={a(5, 0.72)} size={64} color={PINK}>forever → 0</Lab>
        </>
      )}
      {[a(0, 0.4), a(1, 0.3), a(2, 0.35)].map((s) => <Sfx key={s} at={s} src={SFX.whoosh} volume={0.18} />)}
      <Chime start={a(4, 0.98)} />
    </Dark>
  );
};

// ---------- new worlds: the same dots fly from one set of rules to the next ----------
const N = 42000, SEED = 9;
export const onScreen = (d: Dots, v: View | ((i: number) => View)): Dots => {
  const o = { x: new Float32Array(d.x.length), y: new Float32Array(d.x.length), k: d.k };
  for (let i = 0; i < d.x.length; i++) [o.x[i], o.y[i]] = px(typeof v === 'function' ? v(i) : v, [d.x[i], d.y[i]]);
  return o;
};
const SW = view([0.5, H / 3 + 0.08], 960, 478, 720);
const W_SIER = onScreen(chaos(SIER, N, SEED), SW), W_SWIRL = onScreen(chaos(swirl(90), N, SEED), SW);
const W_CARPET = onScreen(chaos(CARPET, N, SEED), view([0.5, 0.5], 960, 478, 700));
const W_DRAGON = onScreen(chaos(DRAGON, N, SEED), view([5 / 12, 1 / 6], 960, 470, 720));
// three edges, each turned a third of the way round, close up into the whole snowflake
const FLAKE = range(3).map((i) => view([0.5, -H / 3], 960, 478, 600, i * 120));
const W_KOCH = onScreen(chaos(KOCH, N, SEED), (i) => FLAKE[i % 3]);
const W_FERN = onScreen(chaos(FERN, N, SEED, [0, 0]), view([0.35, 5], 960, 470, 148, 78));
/** Dots partway from one picture to the next; each dot leaves a little earlier or later and swings on an arc. */
export const fly = (a: Dots, b: Dots, t: number): Dots => {
  if (t <= 0) return a; if (t >= 1) return b;
  const o = { x: new Float32Array(a.x.length), y: new Float32Array(a.x.length), k: t < 0.5 ? a.k : b.k };
  for (let i = 0; i < a.x.length; i++) {
    const s = Math.max(0, Math.min(1, t * 1.5 - (((i * 7919) % 1000) / 1000) * 0.5)), e = s * s * (3 - 2 * s), w = Math.sin(e * Math.PI) * 0.35;
    const dx = b.x[i] - a.x[i], dy = b.y[i] - a.y[i];
    o.x[i] = a.x[i] + dx * e - dy * w; o.y[i] = a.y[i] + dy * e + dx * w;
  }
  return o;
};
const ID: View = [1, 0, 0, 1, 0, 0];
const four = (k: number) => [...ABC, PINK][k % 4];
const Worlds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), D = 48;
  const deg = 90 * interpolate(f, [a(1, 0.1), a(2) - 4], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const label = (i: number, end?: number) => ({ x: 1590, y: 190, start: a(i, 0.15), end });
  return (
    <Dark scene={scene}>
      <Cv glow={8} draw={(ctx) => {
        const d = f < a(1) ? W_SIER : f < a(2) ? onScreen(chaos(swirl(deg), N, SEED), SW) : f < a(3) ? fly(W_SWIRL, W_CARPET, (f - a(2)) / D) : f < a(4) ? fly(W_CARPET, W_DRAGON, (f - a(3)) / D) : fly(W_DRAGON, W_KOCH, (f - a(4)) / D);
        drawDots(ctx, d, ID, { size: 2.4, alpha: lerp(0.75, 0.3, ease(f, a(4) + D - 10, 10)), color: four });
      }} />
      <Chip {...label(0, a(1))} color="#fff">3 rules</Chip>
      <Chip {...label(1, a(2))} color={GREEN}>3 rules + turn {Math.round(deg)}°</Chip>
      <Chip {...label(2, a(3))} color={AMBER}>8 rules, 1/3 size</Chip>
      <Chip {...label(3, a(4))} color={BLUE}>2 rules + turns</Chip>
      <Chip {...label(4)} color={PINK}>4 rules per side</Chip>
      {[1, 2, 3, 4].map((i) => <Sfx key={i} at={a(i)} src={SFX.whoosh} volume={0.25} />)}
    </Dark>
  );
};

// ---------- the fern, solved ----------
const FV = view([0.25, 5], 500, 480, 71);
const FMID = view([0.25, 5], 960, 480, 74);
const CARDS = [['shrink a little, tilt, slide up', '85 in 100'], ['shrink a lot, lean left', '7 in 100'], ['shrink a lot, lean right', '7 in 100'], ['squash into the stem', '1 in 100']];
/** The four rules; `on(i)` = how lit card i is, `chance` = from when the dice odds show. */
const Cards: React.FC<{ start?: (i: number) => number; on?: (i: number) => boolean; chance?: number }> = ({ start = () => -20, on = () => true, chance = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CARDS.map(([t, p], i) => f >= start(i) && (
        <div key={i} style={{ position: 'absolute', left: 860, top: 270 + i * 140, width: 1000, height: 122, boxSizing: 'border-box', borderRadius: 26, background: 'rgba(12,14,44,0.8)', border: `4px solid ${FERN_COLORS[i]}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', opacity: on(i) ? 1 : 0.35, transform: `scale(${pop(f, start(i))})`, transformOrigin: '0 50%' }}>
          <span style={{ fontSize: 64, fontWeight: 900, color: FERN_COLORS[i] }}>{i + 1}</span>
          <span style={{ fontSize: 46, fontWeight: 800, flex: 1, whiteSpace: 'nowrap' }}><Tr>{t}</Tr></span>
          <span style={{ fontSize: 40, fontWeight: 900, color: FERN_COLORS[i], whiteSpace: 'nowrap', opacity: ease(f, chance, 12) }}><Tr>{p}</Tr></span>
        </div>
      ))}
    </>
  );
};
const FernScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t);
  const land = [a(2, 0.2), a(3, 0.2), a(4, 0.2), a(5, 0.2)];
  // rule one is shown as three separate moves: shrink, tilt, slide; rules two and three shrink and lean first, then slide
  const [s1, tilt, up] = [a(2, 0.2), a(2, 0.55), a(2, 0.8)].map((s) => ease(f, s, 26));
  const [t2, u2, t3, u3] = [a(3, 0.2), a(3, 0.5), a(4, 0.3), a(4, 0.6)].map((s) => ease(f, s, 34)), t4 = ease(f, land[3], 45);
  const slow = (m: M, t: number, u: number): M => [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t, m[4] * u, m[5] * u, m[6]];
  const now: M[] = [[1 - 0.15 * s1, 0.04 * tilt, -0.04 * tilt, 1 - 0.15 * s1, 0, 1.6 * up, 1], slow(FERN[1], t2, u2), slow(FERN[2], t3, u3), slow(FERN[3], t4, t4)];
  const box: V2[] = [[-2.4, -0.1], [2.8, -0.1], [2.8, 10.1], [-2.4, 10.1]], active = land.filter((s) => f >= s).length - 1;
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        drawDots(ctx, FERN_DOTS, FV, { size: 2.3, alpha: f < a(2) ? 0.8 : 0.2, color: f < a(2) ? greens : () => '#9fb4ff' });
        now.forEach((m, k) => {
          if (f < land[k]) return;
          const v = partway(FV, m), on = k === active;
          drawDots(ctx, FERN_DOTS, v, { size: 2.3, n: k === 0 ? 60000 : 25000, alpha: on ? 0.55 : 0.28, color: () => FERN_COLORS[k] });
          if (on) { ctx.globalAlpha = 0.9; poly(ctx, box.map((p) => px(v, p)), FERN_COLORS[k], 4); ctx.globalAlpha = 1; }
        });
        if (f >= a(2)) { ctx.globalAlpha = 0.45; ctx.setLineDash([14, 12]); poly(ctx, box.map((p) => px(FV, p)), '#c9d2ff', 4); ctx.setLineDash([]); ctx.globalAlpha = 1; }
      }} />
      <Lab x={1370} y={190} size={84}>Only <Glow>4 rules</Glow></Lab>
      <Lab x={1360} y={390} size={64} start={a(1, 0.1)} end={a(2)} color={AMBER}>4 copies</Lab>
      {['own size', 'own tilt', 'own place'].map((w, i) => <Lab key={w} x={1360} y={500 + i * 95} size={64} start={a(1, [0.68, 0.8, 0.9][i])} end={a(2)}>{w}</Lab>)}
      <Cards start={(i) => a(i + 2)} on={(i) => i === active || f < land[0] || f < a(i + 2, 0.2)} />
      {[...land, a(2, 0.55), a(2, 0.8), a(3, 0.5), a(4, 0.6)].map((s) => <Sfx key={s} at={s} src={SFX.whoosh} volume={0.16} />)}
    </Dark>
  );
};

/** The fern machine fed with one stick (0,0)-(0,10), after `depth` rounds; pieces under 3 px are not split further. `solo` = one colour for all. */
const drawTwig = (ctx: CanvasRenderingContext2D, v: View, depth: number, width: number, solo?: string) => {
  const paths = range(5).map(() => new Path2D());
  const line = (w: View, y: number, k: number) => { paths[k + 1].moveTo(...px(w, [0, 0])); paths[k + 1].lineTo(...px(w, [0, y])); };
  const go = (w: View, d: number, first: number) => {
    if (d === 0 || Math.hypot(w[1], w[3]) * 10 < 3) return line(w, 10, first);
    // rule four squashes any picture into the same short stem, so there is nothing left to split
    FERN.forEach((m, k) => (k === 3 ? line(w, 1.6, first < 0 ? 3 : first) : go(partway(w, m), d - 1, first < 0 ? k : first)));
  };
  go(v, depth, -1);
  ctx.lineCap = 'round'; ctx.lineWidth = width;
  paths.forEach((p, k) => { ctx.strokeStyle = solo ?? (k ? FERN_COLORS[k - 1] : '#fff'); ctx.stroke(p); });
};
const GROW_V = view([0.25, 5], 500, 490, 62); // a little smaller, so the stick clears the chapter chip
const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), D = 36;
  const all = (s: number) => [s, s, s, s];
  // when each of the four rules is used, round by round
  const R = [[a(1, 0.4), a(2, 0.25), a(2, 0.5), a(2, 0.8)], [a(4, 0.06), a(4, 0.38), a(4, 0.6), a(4, 0.8)], all(a(5, 0.1)), all(a(5, 0.5)), all(a(6, 0.02))];
  const late = f >= a(6, 0.3), k = R.findIndex((r) => f < Math.max(...r) + D);
  const n = late || k < 0 ? Math.floor(interpolate(f, [a(6, 0.3), a(6, 0.42), a(6, 0.58), a(6, 0.85)], [5, 10, 10, 30], clamp)) : k;
  const ts = late || k < 0 ? [0, 0, 0, 0] : R[k].map((s) => ease(f, s, D)), busy = Math.max(...ts) > 0, w = Math.max(2, 9 - n * 1.4);
  const shown = f < a(1) ? 0 : f < a(3, 0.35) ? 1 : Math.max(2, n + (busy ? 1 : 0));
  const ring = f >= a(3, 0.4) && f < a(4, 0.06);
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        ctx.globalAlpha = busy ? 0.22 * (1 - Math.min(...ts)) : 1;
        if (ctx.globalAlpha > 0) drawTwig(ctx, GROW_V, n, w, busy ? '#9fb4ff' : undefined);
        ts.forEach((t, i) => { if (t > 0) { ctx.globalAlpha = Math.min(1, t * 4); drawTwig(ctx, partway(GROW_V, FERN[i], t), n, w, FERN_COLORS[i]); } });
        ctx.globalAlpha = 0.9;
        if (ring) { ctx.setLineDash([16, 12]); poly(ctx, ([[-3.3, -0.4], [3.6, -0.4], [3.6, 10.4], [-3.3, 10.4]] as V2[]).map((p) => px(GROW_V, p)), '#fff', 5); ctx.setLineDash([]); }
        ctx.globalAlpha = 1;
      }} />
      {shown === 0 ? <Chip x={1360} y={180} color="#fff">start: 1 stick</Chip> : <Chip x={1360} y={180} color={AMBER}>round {shown}</Chip>}
      <Cards on={(i) => !busy || k > 1 || (ts[i] > 0 && (i === 0 ? ts[1] === 0 : true))} />
      {[...new Set(R.flat())].map((s) => <Sfx key={s} at={s} src={SFX.whoosh} volume={0.17} />)}
      <Chime start={a(6, 0.86)} />
    </Dark>
  );
};

/** Pair p of leaves = the lowest pair after p times rule one: that is how one rule fills the whole stem. */
const PAIR_N = 9000;
const Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), D = 32;
  const go = [a(1, 0.25), a(2, 0.22), a(2, 0.52), a(2, 0.68), ...range(9).map((i) => a(2, 0.8) + i * 8)];
  const up = (v: View, n: number) => range(n).reduce<View>((w) => partway(w, FERN[0]), v);
  const color = (p: number) => [AMBER, PINK, BLUE, GREEN][p % 4], done = go.filter((s, i) => f >= s + (i < 4 ? D : 8)).length;
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        drawDots(ctx, FERN_DOTS, FV, { size: 2.3, alpha: lerp(0.6, 0.14, ease(f, a(0, 0.5), 20)), color: () => '#9fb4ff' });
        const pair = (v: View, p: number, al: number) => [1, 2].forEach((k) => drawDots(ctx, FERN_DOTS, partway(v, FERN[k]), { size: 2.3, n: PAIR_N * 0.78 ** p, alpha: 0.75 * al, color: () => color(p) }));
        pair(FV, 0, ease(f, a(0, 0.6), 16));
        go.forEach((s, i) => { const t = ease(f, s, i < 4 ? D : 8); if (t > 0) pair(partway(up(FV, i), FERN[0], t), i + 1, 1); });
      }} />
      <Chip x={1360} y={300} color={AMBER} start={a(0, 0.6)}>{done === 0 ? '1 pair of leaves' : done === go.length ? 'and on, and on…' : `${done + 1} pairs of leaves`}</Chip>
      <Lab x={1360} y={440} size={64} start={a(1, 0.45)} color={GREEN}>rule 1: a little smaller</Lab>
      <Lab x={1360} y={535} size={64} start={a(1, 0.6)} color={GREEN}>and a little higher</Lab>
      <Lab x={1360} y={680} size={64} start={a(3, 0.5)}>thinner and thinner ↑</Lab>
      {go.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.2} />)}
    </Dark>
  );
};

/** The first jumps of the dot, starting at the bottom of the stem: rules 1, 1, 2, 3 (positions checked in verify.py). */
const HOPS = [0, 0, 1, 2], HOP_XY = HOPS.reduce<V2[]>((ps, k) => [...ps, ap(FERN[k], ps[ps.length - 1])], [[0, 0]]);
const FernDots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), go = [a(1, 0.75), a(2, 0.12), a(2, 0.5), a(2, 0.84)], fill = a(4, 0.05);
  const now = go.filter((s) => f >= s - 14).length - 1;
  const n = f < fill ? 0 : 60000 * interpolate(f, [fill, a(4, 0.8)], [0, 1], clamp) ** 3 + 5;
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        drawDots(ctx, FERN_DOTS, FV, { size: 2.3, n: 30000, alpha: 0.16 * (1 - ease(f, fill, 20)), color: () => '#9fb4ff' });
        // rule one's own copy, lit while we say why it is picked so often
        const big = ease(f, a(3, 0.6), 16) * (1 - ease(f, fill, 16));
        if (big > 0) drawDots(ctx, FERN_DOTS, partway(FV, FERN[0]), { size: 2.3, alpha: 0.5 * big, color: () => GREEN });
        drawDots(ctx, FERN_DOTS, FV, { n, size: interpolate(n, [0, 300, 5000], [9, 7, 2.3], clamp), alpha: 0.8, color: fernColor });
      }} />
      <Svg opacity={1 - ease(f, a(4, 0.3), 14)}>
        {HOP_XY.map((p, i) => {
          const s = i ? go[i - 1] : a(1, 0.12); if (f < s) return null;
          const q = px(FV, i ? HOP_XY[i - 1] : p), b = px(FV, p), t = i ? ease(f, s, 24) : 1, c = i ? FERN_COLORS[HOPS[i - 1]] : '#fff';
          return (
            <g key={i}>
              {i > 0 && <line x1={q[0]} y1={q[1]} x2={lerp(q[0], b[0], t)} y2={lerp(q[1], b[1], t)} stroke={c} strokeWidth={6} strokeDasharray="4 13" strokeLinecap="round" />}
              <circle cx={lerp(q[0], b[0], t)} cy={lerp(q[1], b[1], t)} r={i ? 15 : 15 * pop(f, s)} fill={c} stroke="#0c0e2c" strokeWidth={3} />
            </g>
          );
        })}
      </Svg>
      {f < fill ? <Chip x={1360} y={180} color="#fff">1 dot at a time</Chip> : <Chip x={1360} y={180} color={AMBER}>{Math.round(Math.min(n, 60000)).toLocaleString('en-US')} dots</Chip>}
      <Cards chance={a(3, 0.3)} on={(i) => f < go[0] - 14 || f >= fill || (f >= a(3) ? f < a(3, 0.3) || i === 0 : i === HOPS[now])} />
      {go.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.25} />)}
      <Chime start={a(4, 0.82)} />
    </Dark>
  );
};
const FernZoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t);
  const z1 = a(0, 0.68), z2 = a(1, 0.25), t1 = ease(f, z1, 55), t2 = ease(f, z2, 55);
  const base = lerpView(FV, FMID, ease(f, 0, 30)), v = t2 > 0 ? zoomInto(zoomInto(base, LEAF, t2), LEAF, 1) : zoomInto(base, LEAF, t1);
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        drawDots(ctx, FERN_DOTS, v, { size: 2.3, alpha: 0.8, color: fernColor });
        if (t1 > 0) drawDots(ctx, LEAF_DOTS, v, { size: 2.3, alpha: 0.75 * t1, color: fernColor });
        if (t2 > 0) drawDots(ctx, LEAF2_DOTS, v, { size: 2.3, alpha: 0.75 * t2, color: fernColor });
        // frame around the leaf we are about to enter
        const ring = f >= a(0, 0.3) && t1 < 1 ? 1 : f >= a(1, 0.02) && t2 < 1 ? 2 : 0;
        if (ring) {
          const box: V2[] = [[-2.4, -0.1], [2.8, -0.1], [2.8, 10.1], [-2.4, 10.1]];
          let w = partway(v, LEAF); if (ring === 2) w = partway(partway(v, LEAF), LEAF);
          ctx.globalAlpha = 0.9; poly(ctx, box.map((p) => px(w, p)), '#fff', 5); ctx.globalAlpha = 1;
        }
      }} />
      <Chip x={1600} y={200} start={a(0, 0.1)} end={z1 + 30} color="#fff">whole fern</Chip>
      <Chip x={1600} y={200} start={z1 + 32} end={z2 + 30} color={AMBER}>1 leaf</Chip>
      <Chip x={1600} y={200} start={z2 + 32} color={PINK}>a leaf on that leaf</Chip>
      <Sfx at={z1} src={SFX.whoosh} volume={0.28} /><Sfx at={z2} src={SFX.whoosh} volume={0.28} />
    </Dark>
  );
};

const windFern = (sway: number, n: number, seed: number) => chaos([[0.85, 0.04 + sway, -0.04, 0.85, 0, 1.6, 0.85], ...FERN.slice(1)], n, seed, [0, 0]);
const FIELD = [{ x: 200, s: 46, q: 0 }, { x: 530, s: 60, q: 0.7 }, { x: 910, s: 68, q: 1.3 }, { x: 1300, s: 58, q: 2 }, { x: 1620, s: 46, q: 2.6 }];
const Wind: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), l2 = a(2), field = ease(f, l2 - 6, 20);
  const amp = 0.05 * ease(f, a(1, 0.25), 30), sway = (q: number) => amp * Math.sin((f - a(1, 0.25)) / 17 - q);
  const b = 0.04 + sway(0);
  return (
    <Dark scene={scene}>
      {field < 1 && <div style={{ opacity: 1 - field }}><Cv glow={7} draw={(ctx) => drawDots(ctx, windFern(sway(0), 45000, 3), FV, { size: 2.3, color: greens })} /></div>}
      {field > 0 && <div style={{ opacity: field }}><Cv glow={7} draw={(ctx) => FIELD.forEach((p, i) => drawDots(ctx, windFern(sway(p.q), 22000, 20 + i), view([0, 0], p.x, 835, p.s), { size: 2.3, color: greens }))} /></div>}
      {field < 1 && (
        <div style={{ position: 'absolute', left: 860, top: 200, width: 1000, opacity: 1 - field, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: 26, fontSize: 45, fontWeight: 800, textAlign: 'center' }}>
          {FERN.flatMap((m: M, r) => m.map((n, c) => {
            const hot = r === 0 && c === 1 && f >= a(1);
            return <div key={`${r}-${c}`} style={{ opacity: ease(f, 6 + (r * 7 + c) * 2, 8), color: hot ? '#1a1640' : FERN_COLORS[r], background: hot ? AMBER : undefined, borderRadius: 16, padding: '12px 0', fontVariantNumeric: 'tabular-nums' }}>{hot ? b.toFixed(2).replace(/^-(?=0\.00$)/, '').replace('-', '−') : String(n).replace('-', '−')}</div>;
          }))}
        </div>
      )}
      <Chip x={1360} y={690} start={a(0, 0.75)} end={a(1)} color="#fff">4 rules × 7 = 28 numbers</Chip>
      <Chip x={1360} y={690} start={a(1, 0.15)} end={l2} color={AMBER}>one number changes</Chip>
      <Sfx at={a(1, 0.25)} src={SFX.whoosh} volume={0.25} />
    </Dark>
  );
};

// ---------- your turn: the square ----------
const QV = view([0.5, 0.5], 620, 480, 640);
const SQ_FRAME: V2[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const sqColor = (k: number) => [...ABC, PINK][k % 4];
const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), pick = at(scene, 0, 0.55), go = at(scene, 0, 0.8), p: V2 = [0.3, 0.34], q = mid(p, SQ[3]), a = px(QV, p), b = px(QV, q), c = px(QV, SQ[3]), t = ease(f, go, 24);
  const isTry = scene.id === 'squaretry';
  return (
    <Dark scene={scene} inn={!isTry} out={isTry}>
      <Cv draw={(ctx) => poly(ctx, SQ_FRAME.map((s) => px(QV, s)), '#c9d2ff', 6, 'rgba(143,168,255,0.10)')} />
      <Svg>
        {SQ.map((s, i) => { const [X, Y] = px(QV, s); return <circle key={i} cx={X} cy={Y} r={24 + (i === 3 && !isTry ? 10 * ease(f, pick, 10) : 0)} fill={sqColor(i)} />; })}
        {!isTry && <line x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke={PINK} strokeWidth={6} strokeDasharray="6 15" strokeLinecap="round" opacity={ease(f, pick, 10)} />}
        <circle cx={a[0]} cy={a[1]} r={16} fill="#fff" />
        {(isTry || t > 0) && <circle cx={isTry ? b[0] : lerp(a[0], b[0], t)} cy={isTry ? b[1] : lerp(a[1], b[1], t)} r={16} fill={PINK} />}
      </Svg>
      {isTry
        ? <><Lab x={1430} y={190} size={72}>After 10,000 jumps?</Lab><Countdown scene={scene} seconds={5} x={1430} y={560} tick={TICK} label={challenge(3)} /></>
        : <><Lab x={1430} y={390} size={84}>4 corners</Lab><Lab x={1430} y={510} size={84} start={go} color={AMBER}>jump halfway</Lab></>}
    </Dark>
  );
};
const SquareAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), t = ease(f, a(2, 0.08), 60), apart = ease(f, a(1), 24) * (1 - ease(f, a(2) - 16, 16));
  const n = interpolate(f, [0, a(0, 0.75)], [30, 10000], clamp);
  return (
    <Dark scene={scene}>
      <Cv glow={5} draw={(ctx) => {
        poly(ctx, SQ_FRAME.map((s) => px(QV, s)), 'rgba(201,210,255,0.6)', 4);
        const d = chaos(toCorners(SQ, lerp(0.5, 2 / 3, t)), 10000, 31);
        [0, 1, 2, 3].forEach((k) => {
          const [cx, cy] = SQ[k], w = view([0.5, 0.5], 620 + (cx - 0.5) * 36 * apart, 480 - (cy - 0.5) * 36 * apart, 640);
          drawDots(ctx, { x: d.x.map((x, i) => (d.k[i] === k ? x : 1e6)), y: d.y, k: d.k }, w, { n, size: lerp(4.6, 3.6, t), alpha: 0.85, color: sqColor });
        });
      }} />
      <Lab x={1430} y={300} size={84} end={a(2)}>No holes!</Lab>
      <Lab x={1430} y={430} size={64} start={a(1)} end={a(2)} color={AMBER}>4 × ¼ = the whole square</Lab>
      <Lab x={1430} y={300} size={84} start={a(2)} color={AMBER}>jump 2/3 of the way</Lab>
      <Lab x={1430} y={430} size={64} start={a(2, 0.4)}>copies are 1/3 size</Lab>
      <Lab x={1430} y={540} size={64} start={a(2, 0.75)} color={PINK}>gaps → pattern!</Lab>
      <Chime start={a(0, 0.95)} /><Sfx at={a(2, 0.08)} src={SFX.whoosh} volume={0.22} />
    </Dark>
  );
};

// ---------- the last challenge: ban one corner ----------
const RING_XY: V2[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; // going around the square on screen, from bottom left
/** The rule as a picture: white ring = the last corner, cross = the banned one. */
const RuleIcon: React.FC<{ ban: number; x: number; y: number; size: number; start?: number; end?: number }> = ({ ban, x, y, size, start = -20, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [bx, by] = RING_XY[ban];
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', scale: String(pop(f, start)), opacity: 1 - ease(f, end - 8, 8) }} width={size} height={size} viewBox="-150 -150 300 300">
      <rect x={-100} y={-100} width={200} height={200} fill="none" stroke="rgba(201,210,255,0.45)" strokeWidth={6} />
      {RING_XY.map(([X, Y], i) => <circle key={i} cx={X * 100} cy={Y * 100} r={24} fill={sqColor([0, 1, 3, 2][i])} />)}
      <circle cx={-100} cy={100} r={42} fill="none" stroke="#fff" strokeWidth={8} />
      <path d={`M${bx * 100 - 32} ${by * 100 - 32}l64 64m0 -64l-64 64`} stroke="#ff4d6d" strokeWidth={15} strokeLinecap="round" />
    </svg>
  );
};
const Ban: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), isTry = scene.id === 'bantry', T = (i: number, t: number) => (isTry ? -30 : at(scene, i, t));
  const jump = T(0, 0.6), no = T(1, 0.15), p: V2 = [0.3, 0.34], q = mid(p, SQ[3]), a = px(QV, p), b = px(QV, q), t = ease(f, jump, 22), c = px(QV, SQ[3]), m = mid(b, c);
  return (
    <Dark scene={scene} inn={!isTry} out={isTry}>
      <Cv draw={(ctx) => poly(ctx, SQ_FRAME.map((s) => px(QV, s)), '#c9d2ff', 6, 'rgba(143,168,255,0.10)')} />
      <Svg>
        {[0, 1, 2].map((i) => { const e = px(QV, SQ[i]); return <line key={i} x1={b[0]} y1={b[1]} x2={e[0]} y2={e[1]} stroke={sqColor(i)} strokeWidth={5} strokeDasharray="6 15" strokeLinecap="round" opacity={0.8 * ease(f, no + 20, 12)} />; })}
        <line x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke={PINK} strokeWidth={6} strokeDasharray="6 15" strokeLinecap="round" opacity={ease(f, jump, 10)} />
        {SQ.map((s, i) => { const [X, Y] = px(QV, s); return <circle key={i} cx={X} cy={Y} r={24 + (i === 3 ? 10 * ease(f, jump, 10) : 0)} fill={sqColor(i)} />; })}
        <circle cx={a[0]} cy={a[1]} r={12} fill="#fff" opacity={0.6} />
        {f >= jump && <circle cx={lerp(a[0], b[0], t)} cy={lerp(a[1], b[1], t)} r={17} fill={PINK} />}
        <g transform={`translate(${m[0]} ${m[1]}) scale(${f < no ? 0 : pop(f, no)})`}><path d="M-34 -34L34 34M34 -34L-34 34" stroke="#ff4d6d" strokeWidth={17} strokeLinecap="round" /></g>
      </Svg>
      {isTry
        ? <><Lab x={1430} y={190} size={72}>After 10,000 jumps?</Lab><Countdown scene={scene} seconds={5} x={1430} y={560} tick={TICK} label={challenge(4)} /></>
        : <><Lab x={1430} y={350} size={84}>jump halfway</Lab><Lab x={1430} y={480} size={84} start={no} color={AMBER}>1 banned move:</Lab><Lab x={1430} y={600} size={64} start={at(scene, 1, 0.45)} color={PINK}>same corner twice</Lab><Sfx at={jump} src={SFX.whoosh} volume={0.2} /><Sfx at={no} src={SFX.click} volume={0.3} /></>}
    </Dark>
  );
};
const BanAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), deep = [0.05, 0.25, 0.45, 0.65].map((t) => a(3, t));
  const n = interpolate(f, [0, a(0, 0.3)], [20, 10000], clamp), cellsOn = ease(f, a(1, 0.12), 14), split = a(1, 0.55), empty = a(2, 0.45);
  const depth = f < split ? 1 : 2 + deep.filter((d) => f >= d).length;
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        poly(ctx, SQ_FRAME.map((s) => px(QV, s)), 'rgba(201,210,255,0.5)', 4);
        if (cellsOn < 1) drawDots(ctx, BAN_DOTS[0], QV, { n, size: 4.2, alpha: 0.9 * (1 - cellsOn), color: sqColor });
        if (cellsOn <= 0) return;
        const cell = (w: View, k: number, al: number) => { const g = w[0] * (depth > 4 ? 0 : 0.035); ctx.globalAlpha = al * cellsOn; ctx.fillStyle = sqColor(k); ctx.fillRect(w[4] + g, w[5] + w[3] + g, w[0] - 2 * g, -w[3] - 2 * g); };
        // before the ban every small square is there; then the four "same corner twice" squares go dark
        if (depth <= 2) copies(QV, toCorners(SQ), depth, (w, k) => cell(w, k, 0.85 * (1 - ease(f, empty, 16))));
        if (f >= empty) banCells(QV, 0, depth, (w, k) => cell(w, k, depth <= 2 ? 0.85 * ease(f, empty, 16) : 0.85));
        ctx.globalAlpha = 1;
      }} />
      <Svg opacity={ease(f, empty, 14) * (1 - ease(f, deep[0], 10))}>
        {SQ.map(([X, Y], i) => { const [x, y] = px(QV, [X ? 0.875 : 0.125, Y ? 0.875 : 0.125]); return <path key={i} d={`M${x - 30} ${y - 30}l60 60m0 -60l-60 60`} stroke="#ff4d6d" strokeWidth={13} strokeLinecap="round" />; })}
      </Svg>
      <Lab x={1430} y={250} size={84} color={AMBER} end={a(1)}>{Math.round(n).toLocaleString('en-US')} dots</Lab>
      <RuleIcon ban={0} x={1430} y={490} size={300} end={a(1)} />
      <Lab x={1430} y={700} size={50} end={a(1)}>◯ last corner &nbsp; <span style={{ color: '#ff4d6d' }}>✕</span> banned</Lab>
      <Lab x={1430} y={340} size={76} start={split} end={a(3)}>last 2 jumps: 16 squares</Lab>
      <Lab x={1430} y={470} size={76} start={empty} end={a(3)} color={PINK}>4 stay empty</Lab>
      <Lab x={1430} y={390} size={76} start={a(3, 0.05)} color={GREEN}>again and again…</Lab>
      <Chime start={a(0, 0.3)} /><Sfx at={split} src={SFX.click} volume={0.25} /><Sfx at={empty} src={SFX.whoosh} volume={0.22} />
      {deep.map((d) => <Sfx key={d} at={d} src={SFX.click} volume={0.22} />)}
      <Confetti start={a(0, 0.3)} />
    </Dark>
  );
};
const BAN_S = BAN_DOTS.map((d) => onScreen(d, QV));
const BAN_ROW = [0, 2, 1]; // shown in the order they were banned
const BAN_SMALL = BAN_ROW.map((ban, i) => onScreen(BAN_DOTS[ban], view([0.5, 0.5], 380 + i * 580, 410, 470)));
const BanWorlds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), D = 44, row = f >= a(2);
  return (
    <Dark scene={scene}>
      <Cv glow={6} draw={(ctx) => {
        const o = { size: 2.6, alpha: 0.8, color: sqColor };
        if (!row) return drawDots(ctx, f < a(1) ? fly(BAN_S[0], BAN_S[2], (f - a(0, 0.45)) / D) : fly(BAN_S[2], BAN_S[1], (f - a(1, 0.45)) / D), ID, o);
        BAN_ROW.forEach((ban, i) => drawDots(ctx, fly(BAN_S[1], BAN_SMALL[i], (f - a(2)) / D), ID, { ...o, size: 2.2, alpha: i === 2 ? 0.8 : 0.8 * ease(f, a(2), 16) }));
      }} />
      <Lab x={1430} y={250} size={76} color={AMBER} start={a(0, 0.1)} end={a(1)}>ban the opposite</Lab>
      <RuleIcon ban={2} x={1430} y={490} size={300} start={a(0, 0.1)} end={a(1)} />
      <Lab x={1430} y={250} size={76} color={AMBER} start={a(1, 0.1)} end={a(2)}>ban the next one ↺</Lab>
      <RuleIcon ban={1} x={1430} y={490} size={300} start={a(1, 0.1)} end={a(2)} />
      {!row && <Lab x={1430} y={700} size={50} start={a(0, 0.1)}>◯ last corner &nbsp; <span style={{ color: '#ff4d6d' }}>✕</span> banned</Lab>}
      {BAN_ROW.map((ban, i) => <Lab key={ban} x={380 + i * 580} y={725} size={56} start={a(2, 0.2 + i * 0.12)} color={ABC[i]}>{['no repeats', 'no opposite', 'no next corner'][i]}</Lab>)}
      <Sfx at={a(0, 0.45)} src={SFX.whoosh} volume={0.25} /><Sfx at={a(1, 0.45)} src={SFX.whoosh} volume={0.25} /><Sfx at={a(2)} src={SFX.whoosh} volume={0.25} />
    </Dark>
  );
};

/** The opening question again, with its answer: same fern, same dice as the intro, dots now coloured by the rule that made them. */
const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), l1 = at(scene, 1), rules = at(scene, 1, 0.6);
  return (
    <Dark scene={scene}>
      <Cv glow={10} draw={(ctx) => drawDots(ctx, FERN_DOTS, BIG_FERN(f), { n: interpolate(f, [0, l1, rules], [3000, 20000, 60000], clamp), size: 2.6, color: f < rules ? greens : fernColor, alpha: 0.75 })} />
      {range(3).map((i) => <Die key={i} x={130 + i * 130} y={i % 2 ? 235 : 215} size={52} n={[3, 6, 1][i]} start={Math.floor(Math.max(0, f - i * 9) / 36) * 36 + i * 9} dur={24} color={ABC[i]} />)}
      <Lab x={1600} y={215} end={l1} size={96} color={AMBER}>But how?</Lab>
      <Chip x={1530} y={165} start={l1 + 4} color={AMBER} size={50}>dice: pick the next rule</Chip>
      <Chip x={1530} y={275} start={rules} color={GREEN} size={50}>4 rules: make the shape</Chip>
      <Chime start={rules} />
    </Dark>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), a = (i: number, t = 0) => at(scene, i, t), D = 44, { text } = useContext(Lang);
  return (
    <Dark scene={scene} out={false}>
      <Cv glow={9} draw={(ctx) => drawDots(ctx, f < a(0, 0.5) ? fly(W_SIER, W_DRAGON, (f - a(0, 0.2)) / D) : fly(W_DRAGON, W_FERN, (f - a(0, 0.62)) / D), ID, { size: 2.5, alpha: 0.75, color: four })} />
      {['Shrink', 'Copy', 'Repeat'].map((w, i) => <Lab key={w} x={1680} y={270 + i * 130} end={a(0, 0.62)} size={84} color={[GREEN, AMBER, BLUE][i]}>{w}</Lab>)}
      <Sfx at={a(0, 0.2)} src={SFX.whoosh} volume={0.2} /><Sfx at={a(0, 0.62)} src={SFX.whoosh} volume={0.2} />
      {f >= a(1, 0.55) && <SignOff start={a(1, 0.55)} text={text('Make your own fractal!')} tagline={text('Fun Math')} />}
    </Dark>
  );
};

/** YouTube thumbnail: the fern is this video's own dots. */
export const FernThumb: React.FC<{ font?: string; children: React.ReactNode }> = ({ font, children }) => (
  <AIPanel style={font ? { fontFamily: font } : undefined}>
    <Cv w={1280} h={720} glow={12} draw={(ctx) => { const v = view([0.3, 5], 762, 420, 98, 70); drawDots(ctx, FERN_DOTS, v, { size: 3, color: greens, alpha: 0.95 }); }} />
    <svg style={{ position: 'absolute', left: 1010, top: 470, overflow: 'visible' }} width={220} height={220} viewBox="-130 -130 260 260"><g transform="rotate(14)"><DieArt n={5} color={AMBER} /></g></svg>
    <div style={{ position: 'absolute', left: 50, top: 34, fontSize: 132, fontWeight: 900, lineHeight: 0.98, textShadow: '0 4px 26px rgba(5,8,30,0.95), 0 0 50px rgba(5,8,30,0.9)' }}>{children}</div>
    <div style={{ position: 'absolute', left: 50, bottom: 28, background: 'rgba(255,255,255,0.92)', borderRadius: 18, padding: '8px 18px' }}><BrandMark size={40} /></div>
  </AIPanel>
);

export const Thumb: React.FC = () => <FernThumb>Dice Drew<br /><Glow color={AMBER}>THIS?</Glow></FernThumb>;
/** The fern standing up, for the Chinese covers. */
export const CoverFern: React.FC<{ w: number; h: number; x: number; y: number; s: number; deg: number }> = ({ w, h, x, y, s, deg }) => (
  <Cv w={w} h={h} glow={12} draw={(ctx) => drawDots(ctx, FERN_DOTS, view([0.3, 5], x, y, s, deg), { size: 3, color: greens, alpha: 0.95 })} />
);

export const SCENES: Record<string, SceneComponent> = {
  intro: Intro, tease: Tease, hello: Hello, game: Game, guess: Guess, reveal: Reveal, why: Why, machine: Machine, run: Run, name: NameIt, math: MathScene, try: Try, tryans: TryAns, size: Size,
  worlds: Worlds, fern: FernScene, grow: Grow, climb: Climb, ferndots: FernDots, fernzoom: FernZoom, wind: Wind, square: Square, squaretry: Square, squareans: SquareAns, ban: Ban, bantry: Ban, banans: BanAns, banworlds: BanWorlds, answer: Answer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Fun Math" /> : null);
